import {validateProject} from './project-validation.js';
import {zipFiles} from './zip.js';
export const SAMPLE_APPLIED_KEY='ev3-block-lab-sample-applied-v1';
export const SAMPLE_DRAFT_KEY='ev3-block-lab-sample-draft-v1';
export const SAMPLE_LIMITS={count:100,file:2*1024*1024,total:10*1024*1024};
let builtinNames=new Set();
export function configureBuiltinNames(names){builtinNames=new Set(names);}
const bytes=s=>new TextEncoder().encode(s).length,clone=x=>structuredClone(x);
const fail=()=>{throw Error('サンプル一覧の形式・件数・ファイル名を確認してください。');};
const title=s=>typeof s==='string'&&s.trim().length>0&&s.length<=80;
export function validateSampleProject(project){validateProject(project);if(bytes(JSON.stringify(project))>SAMPLE_LIMITS.file)throw Error('作品ファイルは2MB以内にしてください。');return project;}
export function validateSampleEntries(entries){
 if(!Array.isArray(entries)||entries.length>SAMPLE_LIMITS.count)fail();const ids=new Set();let total=0;
 for(const e of entries){if(!e||!/^s-[a-zA-Z0-9-]{1,80}$/.test(e.id)||ids.has(e.id)||!title(e.title)||typeof e.description!=='string'||e.description.length>300)fail();ids.add(e.id);if(e.builtin!==undefined){if(!builtinNames.has(e.builtin)||e.project!==undefined)fail();}else{validateSampleProject(e.project);total+=bytes(JSON.stringify(e.project));}}
 if(total>SAMPLE_LIMITS.total)throw Error('サンプル全体を10MB以内にしてください。');return entries;
}
export function parseSampleCatalog(value,builtins){
 if(value?.format!=='ebl-sample-catalog'||value.version!==1||!Array.isArray(value.entries)||value.entries.length>SAMPLE_LIMITS.count)fail();const ids=new Set();
 return value.entries.map(e=>{if(!e||!/^s-[a-zA-Z0-9-]{1,80}$/.test(e.id)||ids.has(e.id)||!title(e.title)||typeof e.description!=='string'||e.description.length>300)fail();ids.add(e.id);
  if(e.builtin!==undefined){if(e.file!==undefined||!Object.hasOwn(builtins,e.builtin))fail();}
  else if(typeof e.file!=='string'||!/^sample-[a-zA-Z0-9-]{1,80}\.ev3lab$/.test(e.file))fail();
  return {id:e.id,title:e.title,description:e.description,...(e.builtin!==undefined?{builtin:e.builtin}:{file:e.file})};
 });
}
export async function loadSampleCatalog({baseURL,builtins,fetcher=fetch,timeout=8000}){
 const abort=new AbortController();const timer=setTimeout(()=>abort.abort(),timeout);
 async function read(file,limit){const url=new URL(file,baseURL),response=await fetcher(url,{cache:'no-store',signal:abort.signal});if(!response.ok)throw Error('サンプルの読み込みに失敗しました。');if(response.url&&new URL(response.url).origin!==url.origin)fail();let data;
  if(response.body?.getReader){const reader=response.body.getReader(),parts=[];let size=0;try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>limit)throw Error('サンプルファイルが大きすぎます。');parts.push(value);}}catch(e){await reader.cancel();throw e;}const joined=new Uint8Array(size);let at=0;for(const p of parts){joined.set(p,at);at+=p.length;}data=new TextDecoder().decode(joined);}
  else{data=await response.text();if(bytes(data)>limit)throw Error('サンプルファイルが大きすぎます。');}return JSON.parse(data);
 }
 try{const manifest=parseSampleCatalog(await read('catalog.json',256*1024),builtins),out=new Array(manifest.length);let next=0;
  await Promise.all(Array.from({length:Math.min(4,manifest.length)},async()=>{while(next<manifest.length){const i=next++,e=manifest[i];if(e.builtin!==undefined)out[i]={id:e.id,title:e.title,description:e.description,builtin:e.builtin};else{const project=await read(e.file,SAMPLE_LIMITS.file);validateSampleProject(project);out[i]={id:e.id,title:e.title,description:e.description,project};}}}));return validateSampleEntries(out);
 }finally{clearTimeout(timer);abort.abort();}
}
export function buildSampleZip(entries){
 validateSampleEntries(entries);const files={};const catalog={format:'ebl-sample-catalog',version:1,entries:entries.map(e=>{if(e.builtin!==undefined)return {id:e.id,title:e.title,description:e.description,builtin:e.builtin};const file='sample-'+e.id.slice(2)+'.ev3lab';files[file]=JSON.stringify(e.project,null,2);return {id:e.id,title:e.title,description:e.description,file};})};
 files['catalog.json']=JSON.stringify(catalog,null,2);files['README.txt']='EBLのサンプル配置用ファイル\nZIPを展開し、catalog.jsonと全てのsample-*.ev3labを、EBLのindex.htmlと同じ階層にあるsamplesフォルダーへ配置してください。\nZIPそのものや外側のフォルダーを置くだけでは反映されません。catalog.jsonは新しい作品ファイルを置いた後に差し替えます。\n既存のsamplesフォルダーは先にコピーしてバックアップしてください。index.htmlやアプリ本体を上書きする必要はありません。\n児童の端末で再読み込みし、サンプルから選び直してください。現在の作品・自動保存・履歴は変更しません。\n全件削除した空の一覧も配置できます。0件と読み込み失敗は別の状態です。\n';return zipFiles(files);
}
export function installSampleManager({document,storage,select,trigger,builtins,download,onOpen,fetcher=fetch,baseURL}){
 configureBuiltinNames(Object.keys(builtins));
 const $=id=>document.getElementById(id),defaults=Object.entries(builtins).map(([key,e])=>({id:'s-'+key,title:e.title,description:'',builtin:key}));
 let applied=null,appliedError=false;try{const raw=storage.getItem(SAMPLE_APPLIED_KEY);if(raw){const saved=JSON.parse(raw);if(saved.version!==1)fail();applied=clone(validateSampleEntries(saved.entries));}}catch{appliedError=true;}
 let server=defaults,draft=null,busy=false,catalogLoading=true,loadMessage='サンプル一覧を読み込んでいます。',loadFailed=false;
 const dialog=$('sampleManagerDialog'),list=$('sampleManagerList'),status=$('sampleManagerStatus');
 function message(text,error=false){status.textContent=text;status.classList.toggle('error',error);}
 const active=()=>applied??server;
 function palette(){select.replaceChildren(new document.defaultView.Option('選ぶ',''));for(const e of active()){const o=new document.defaultView.Option(e.title,e.id);o.title=e.description;select.add(o);}$('sampleLocalState').textContent=applied!==null?'現在のサンプル欄：この端末に適用した一覧':'現在のサンプル欄：サーバーの一覧';$('sampleUseServer').disabled=applied===null;select.title=applied!==null?'この端末に適用したサンプル一覧です。':loadFailed?'サーバーの一覧を読み込めないため、標準サンプルを表示しています。':'';}
 function commit(next){validateSampleEntries(next);try{storage.setItem(SAMPLE_DRAFT_KEY,JSON.stringify({version:1,entries:next}));}catch{throw Error('編集案を保存できません。現在の一覧は変更していません。');}draft=next;render();message('編集案を保存しました。この端末で使うには「この端末のサンプル欄に適用」を押してください。');}
 const run=fn=>{try{fn();}catch(e){if(draft)render();message(e.message,true);}};
 function render(){list.replaceChildren();$('sampleManagerCount').textContent=draft.length+' / '+SAMPLE_LIMITS.count+' 件';
  draft.forEach((e,i)=>{const li=document.createElement('li');li.className='sample-manager-row';const fields=document.createElement('div');fields.className='sample-manager-fields';const label=document.createElement('label');label.textContent='表示名';const name=document.createElement('input');name.value=e.title;name.maxLength=80;name.setAttribute('aria-label',(i+1)+'番目の表示名');label.append(name);const descLabel=document.createElement('label');descLabel.textContent='説明';const desc=document.createElement('input');desc.value=e.description;desc.maxLength=300;desc.setAttribute('aria-label',(i+1)+'番目の説明');descLabel.append(desc);fields.append(label,descLabel);
   name.onchange=()=>run(()=>{const next=clone(draft);next[i].title=name.value.trim();commit(next);});desc.onchange=()=>run(()=>{const next=clone(draft);next[i].description=desc.value;commit(next);});const actions=document.createElement('div');actions.className='sample-manager-actions';
   for(const [text,delta]of [['上へ',-1],['下へ',1]]){const b=document.createElement('button');b.type='button';b.textContent=text;b.disabled=i+delta<0||i+delta>=draft.length;b.setAttribute('aria-label',e.title+'を'+text);b.onclick=()=>run(()=>{const next=clone(draft);[next[i],next[i+delta]]=[next[i+delta],next[i]];commit(next);});actions.append(b);}
   const remove=document.createElement('button');remove.type='button';remove.textContent='削除';remove.setAttribute('aria-label',e.title+'を削除');remove.onclick=()=>{const box=$('sampleRemoveConfirm');box.hidden=false;$('sampleRemoveText').textContent='「'+e.title+'」を編集案から削除しますか。元の作品ファイルと編集中の作品は残ります。';$('sampleRemoveYes').onclick=()=>{run(()=>commit(draft.filter(x=>x.id!==e.id)));box.hidden=true;};$('sampleRemoveNo').onclick=()=>{box.hidden=true;};$('sampleRemoveNo').focus();};actions.append(remove);li.append(fields,actions);list.append(li);});
  $('sampleManagerEmpty').hidden=!!draft.length;
 }
 function open(){$('sampleServerTools').hidden=true;document.getElementById('fileMenu')?.removeAttribute('open');if(catalogLoading){for(const id of ['sampleRegister','sampleExportZip','sampleResetDraft','sampleApplyLocal'])$(id).disabled=true;message(loadMessage);if(!dialog.open)dialog.showModal();return;}if(draft===null){try{const raw=storage.getItem(SAMPLE_DRAFT_KEY);if(raw){const saved=JSON.parse(raw);if(saved.version!==1)fail();draft=clone(validateSampleEntries(saved.entries));}else draft=clone(active());}catch{draft=clone(server);message('保存済みの編集案を読み込めません。サーバーの一覧を表示します。元の保存データは上書きしていません。',true);}}
  render();if(appliedError)message('この端末の適用済み一覧を読み込めないため、サーバーの一覧を使っています。保存データは上書きしていません。',true);else if(!status.textContent)message(applied!==null&&!loadFailed?'この端末に適用した一覧を利用しています。学校全体の一覧は変更していません。':loadMessage,loadFailed);if(!dialog.open)dialog.showModal();
 }
 // Temporary discovery barrier, not authentication. Never persist this state.
 document.addEventListener('keydown',event=>{if(!dialog.open||catalogLoading||event.repeat||event.metaKey||!event.ctrlKey||!event.altKey||!event.shiftKey||event.key.toLowerCase()!=='s')return;event.preventDefault();$('sampleServerTools').hidden=!$('sampleServerTools').hidden;});
 dialog.addEventListener('close',()=>{$('sampleServerTools').hidden=true;});
 trigger.onclick=open;$('sampleManagerClose').onclick=()=>{$('sampleServerTools').hidden=true;dialog.close();trigger.focus();};$('sampleRegister').onclick=()=>$('sampleRegisterFiles').click();
 $('sampleRegisterFiles').onchange=async e=>{if(busy)return;busy=true;$('sampleRegister').disabled=true;const files=[...e.target.files];e.target.value='';try{if(!files.length)return;if(draft.length+files.length>SAMPLE_LIMITS.count)fail();const previous=draft,next=clone(draft);for(const f of files){if(f.size>SAMPLE_LIMITS.file)throw Error('作品ファイルは2MB以内にしてください。');const project=validateSampleProject(JSON.parse(await f.text()));let name=project.name||f.name.replace(/\.ev3lab$/i,'');name=name.slice(0,80);next.push({id:'s-'+crypto.randomUUID(),title:name,description:'',project:clone(project)});}if(draft!==previous)throw Error('登録中に編集案が変わりました。もう一度登録してください。');commit(next);}catch(error){message(error.message,true);}finally{busy=false;$('sampleRegister').disabled=false;}};
 $('sampleApplyLocal').onclick=()=>run(()=>{const next=clone(validateSampleEntries(draft));try{storage.setItem(SAMPLE_APPLIED_KEY,JSON.stringify({version:1,entries:next}));}catch{throw Error('この端末への適用を保存できません。今のサンプル欄は変更していません。');}applied=next;appliedError=false;palette();message('この端末のサンプル欄に適用しました。閉じてサンプルを選べます。学校全体の一覧は変更していません。');});
 $('sampleUseServer').onclick=()=>run(()=>{try{storage.removeItem(SAMPLE_APPLIED_KEY);}catch{throw Error('適用を解除できません。今のサンプル欄は変更していません。');}applied=null;appliedError=false;palette();message('この端末への適用を解除し、サーバーの一覧に戻しました。編集案は残ります。');});
 $('sampleExportZip').onclick=()=>run(()=>{if(!dialog.open||$('sampleServerTools').hidden)return;download(buildSampleZip(draft),'EBL-samples.zip','application/zip');message('ZIPを書き出しました。展開したファイルをサーバーのsamplesフォルダーへ配置してください。');});
 $('sampleResetDraft').onclick=()=>{$('sampleResetConfirm').hidden=false;};$('sampleResetNo').onclick=()=>{$('sampleResetConfirm').hidden=true;};$('sampleResetYes').onclick=()=>{run(()=>commit(clone(server)));$('sampleResetConfirm').hidden=true;};
 select.onchange=()=>{const id=select.value;select.value='';if(!id)return;const entry=active().find(e=>e.id===id);if(entry)Promise.resolve().then(()=>onOpen(entry.builtin!==undefined?{builtin:entry.builtin}:clone(entry.project))).catch(e=>message(e.message,true));};
 palette();const ready=loadSampleCatalog({baseURL,builtins,fetcher}).then(entries=>{server=entries;loadMessage='サーバーのサンプル一覧を読み込みました。';loadFailed=false;palette();}).catch(()=>{loadFailed=true;loadMessage=applied!==null?'サーバーの一覧を読み込めません。この端末に適用したサンプル一覧を利用できます。':'サーバーのサンプル一覧を読み込めません。標準サンプルを利用できます。通信やsamples/catalog.jsonを確認して再読み込みしてください。';palette();}).finally(()=>{catalogLoading=false;for(const id of ['sampleRegister','sampleExportZip','sampleResetDraft','sampleApplyLocal'])$(id).disabled=false;if(dialog.open){open();if(!appliedError)message(applied!==null&&!loadFailed?'この端末に適用した一覧を利用しています。学校全体の一覧は変更していません。':loadMessage,loadFailed);}});
 return {ready,getServer:()=>clone(server),getActive:()=>clone(active()),getDraft:()=>clone(draft),open};
}
