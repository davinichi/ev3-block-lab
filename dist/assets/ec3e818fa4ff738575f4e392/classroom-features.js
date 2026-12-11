import {installProjectHistory} from './project-history.js';
import {createInitialView,installStartViewControl} from './initial-view.js';
import {installSampleManager} from './sample-manager.js';
import {installProjectMerge} from './project-merge.js';
import {setProjectTypes,validateProject} from './project-validation.js';
import {FORMAT,EXTENSION,STORAGE_PREFIX} from './classroom-config.js';
export function installCollapsedDefinitionProtection(Blockly){
 const original=Blockly.Block.prototype.isDeletable;
 if(original.classroomDefinitionGuard)return;
 const guarded=function(){for(let b=this;b;b=b.getParent())if(['procedures_defnoreturn','procedures_defreturn'].includes(b.type)&&b.isCollapsed())return false;return original.call(this);};
 guarded.classroomDefinitionGuard=true;Blockly.Block.prototype.isDeletable=guarded;
}
export function installClassroomFeatures({Blockly,workspace,document,storage,getProject,restoreRaw,download,notify,save,clearPending=()=>{},builtins,openBuiltin,isBusy=()=>false,translate=s=>s}){
 setProjectTypes(Object.keys(Blockly.Blocks));installCollapsedDefinitionProtection(Blockly);
 const focus=createInitialView({workspace,resize:()=>Blockly.svgResize(workspace)});
 installStartViewControl({container:document.getElementById('blocklyDiv'),showStart:()=>{workspace.markFocused();focus(true);}});
 let replacing=false,mergeUI,history;
 const sync=()=>mergeUI?.update();
 function replace(action,reason='作品を開く前',{template=false,permission,target={operation:crypto.randomUUID()}}={}){
  if(isBusy())throw Error('接続・転送が終わってから作品を開いてください。');
  if(replacing)return action();
  const previous=structuredClone(getProject());
  try{history.beforeReplace(previous,reason,{target,permission,retry:token=>replace(action,reason,{template,permission:token,target})});}catch(e){notify(e.message,true,'save');throw e;}
  clearPending();replacing=true;
  const finish=value=>{replacing=false;history.baseline(getProject(),template);save();sync();focus();return value;};
  const rollback=error=>{try{restoreRaw(previous);save();}finally{replacing=false;sync();}throw error;};
  try{const result=action();return result?.then?result.then(finish,rollback):finish(result);}catch(error){return rollback(error);}
 }
 function applyProject(p){validateProject(p);return replace(()=>restoreRaw(structuredClone(p)),'作品を復元・集約する前');}
 history=installProjectHistory({document,storage,getProject,applyProject,download,notify});
 mergeUI=installProjectMerge({document,getProject,applyProject,download,notify});
 const sampleUI=installSampleManager({document,storage,select:document.getElementById('sampleSelect'),trigger:document.getElementById('manageSamples'),builtins,download,onOpen:entry=>entry.builtin!==undefined?openBuiltin(entry.builtin):replace(()=>restoreRaw(entry),'サンプルを開く前',{template:true}),baseURL:new URL('./samples/',document.baseURI)});
 // Match the initial view after samples, files, history and startup restoration.
 history.baseline(getProject(),storage.getItem(STORAGE_PREFIX+'-v1')===null);sync();focus();
 document.getElementById('blocklyDiv').querySelector('.blocklyZoomReset')?.setAttribute('aria-label',translate('スタートを中央に表示'));
 return {replace,applyProject,focus,get replacing(){return replacing;},sampleUI,
  onSave(){if(!replacing){history.checkpoint(getProject());sync();}},
  update:sync};
}
