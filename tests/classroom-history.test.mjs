import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createProjectHistory,HISTORY_KEY,installProjectHistory} from '../dist/project-history.js';
import {JSDOM} from 'jsdom';
const work=(name='児童作品',value=1)=>({format:'ev3-block-lab',version:1,name,language:'standard',workspace:{blocks:{languageVersion:0,blocks:[{type:'spike_start',fields:{value}}]},pythonNames:{variables:{v:'distance'}}}});
function fixture(){const map=new Map();let time=1000;const storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};return {map,storage,history:createProjectHistory({storage,now:()=>time}),tick:()=>time+=61000};}
test('legacy autosave is untouched, replacement copies and English names survive a restart',()=>{
 const f=fixture(),p=work();f.map.set('ev3-block-lab-v1',JSON.stringify(p));f.history.beforeReplace(p,'サンプルを開く前');
 p.workspace.blocks.blocks.length=0;
 const again=createProjectHistory({storage:f.storage});assert.equal(again.previous().project.name,'児童作品');assert.equal(again.previous().project.workspace.blocks.blocks.length,1);assert.equal(again.previous().project.workspace.pythonNames.variables.v,'distance');assert.equal(JSON.parse(f.map.get('ev3-block-lab-v1')).name,'児童作品');
});
test('repeated unedited samples do not evict the pupil work, including after restart',()=>{
 const f=fixture();f.history.beforeReplace(work(),'sample');
 for(let i=0;i<40;i++){const sample=work('sample'+i);f.history.baseline(sample,true);const h=createProjectHistory({storage:f.storage});h.checkpoint(sample);h.beforeReplace(sample,'sample');}
 assert.equal(f.history.previous().project.name,'児童作品');assert.equal(f.history.list().length,1);
 const changed=work('sample39',9);f.history.beforeReplace(changed,'edited sample');assert.equal(f.history.previous().project.workspace.blocks.blocks[0].fields.value,9);
});
test('checkpoints are throttled and cannot evict replacement copies',()=>{
 const f=fixture();f.history.beforeReplace(work(),'replace');
 for(let i=0;i<30;i++){f.history.checkpoint(work('edit'+i));f.tick();}
 assert.equal(f.history.list().filter(e=>e.kind==='checkpoint').length,10);assert.equal(f.history.list().filter(e=>e.kind==='replacement').length,1);assert.equal(f.history.previous().project.name,'児童作品');
 f.history.checkpoint(work('latest'));f.history.checkpoint(work('too soon'));assert.ok(!f.history.list().some(e=>e.project.name==='too soon'));
});
test('corrupt history and full storage never overwrite old recovery data',()=>{
 const f=fixture();f.map.set(HISTORY_KEY,'broken');assert.throws(()=>f.history.beforeReplace(work(),'replace'));assert.equal(f.map.get(HISTORY_KEY),'broken');
 const h=createProjectHistory({storage:{getItem:()=>null,setItem:()=>{throw Error('quota');}}});assert.throws(()=>h.beforeReplace(work(),'replace'),/quota/);
});
test('history dialog restores a selected copy and exports it without changing it',()=>{
 const dom=new JSDOM('<button id="restorePrevious"></button><button id="openHistory"></button><dialog id="historyDialog"><p id="historyMessage"></p><ul id="historyList"></ul></dialog><button id="closeHistory"></button>');
 const d=dom.window.document;d.getElementById('historyDialog').showModal=()=>{};d.getElementById('historyDialog').close=()=>{};
 let restored,exported;const f=fixture();f.history.beforeReplace(work(),'sample');
 installProjectHistory({document:d,storage:f.storage,getProject:()=>work(),applyProject:p=>restored=p,download:s=>exported=JSON.parse(s),notify:()=>{}});
 d.getElementById('restorePrevious').click();assert.equal(restored.name,'児童作品');d.getElementById('openHistory').click();const buttons=d.querySelectorAll('#historyList button');buttons[1].click();assert.equal(exported.name,'児童作品');buttons[0].click();assert.equal(restored.workspace.pythonNames.variables.v,'distance');dom.window.close();
});

function failedReplacement({saveFails=false,corrupt=false}={}){
 const dom=new JSDOM('<button id="restorePrevious"></button><button id="openHistory"></button><dialog id="historyDialog"><p id="historyMessage"></p><ul id="historyList"></ul></dialog><button id="closeHistory"></button>');
 const d=dom.window.document;dom.window.HTMLDialogElement.prototype.showModal=function(){this.open=true;};dom.window.HTMLDialogElement.prototype.close=function(){this.open=false;};
 let current=work(),exports=[],applied=0,token;
 const storage={getItem:()=>corrupt?'broken':null,setItem:()=>{throw Error('quota');}};
 const ui=installProjectHistory({document:d,storage,getProject:()=>current,applyProject:()=>{},download:s=>{if(saveFails)throw Error('download');exports.push(JSON.parse(s));},notify:()=>{}});
 const target=work('sample');
 const request=()=>ui.beforeReplace(current,'sample',{target,retry:permission=>{token=permission;ui.beforeReplace(current,'sample',{target,permission});current=target;applied++;}});
 return {dom,d,ui,request,target,exports,get applied(){return applied;},get current(){return current;},set current(p){current=p;},get token(){return token;}};
}
test('quota failure requires a fresh download and explicit saved-file confirmation before one replacement',()=>{
 const f=failedReplacement();assert.throws(f.request);assert.equal(f.current.name,'児童作品');assert.ok(f.d.getElementById('replacementRecoveryDialog').open);
 const next=f.d.getElementById('replacementContinue'),saved=f.d.getElementById('replacementSaved');
 next.onclick();assert.equal(f.applied,0);assert.ok(saved.disabled);
 f.d.getElementById('replacementSave').click();assert.equal(f.exports[0].name,'児童作品');assert.ok(next.disabled);
 saved.checked=true;saved.dispatchEvent(new f.dom.window.Event('change'));assert.ok(!next.disabled);next.click();assert.equal(f.applied,1);assert.equal(f.current.name,'sample');
 assert.throws(()=>f.ui.beforeReplace(f.current,'other',{target:f.target,permission:f.token}));assert.throws(()=>f.ui.beforeReplace(f.current,'other',{target:f.target}));f.dom.window.close();
});
test('cancellation, download failure, or a changed current project never allow replacement',()=>{
 for(const mode of ['cancel','escape','download','changed']){
  const f=failedReplacement({saveFails:mode==='download'});assert.throws(f.request);f.d.getElementById('replacementSave').click();
  if(mode==='cancel')f.d.getElementById('replacementCancel').click();
  if(mode==='escape')f.d.getElementById('replacementRecoveryDialog').dispatchEvent(new f.dom.window.Event('cancel'));
  if(mode==='changed')f.current=work('changed');
  const saved=f.d.getElementById('replacementSaved');saved.checked=true;saved.dispatchEvent(new f.dom.window.Event('change'));f.d.getElementById('replacementContinue').onclick();assert.equal(f.applied,0,mode);f.dom.window.close();
 }
});
test('a corrupt history can be bypassed with confirmation without clearing existing history',()=>{
 const f=failedReplacement({corrupt:true});assert.throws(f.request);f.d.getElementById('replacementSave').click();const saved=f.d.getElementById('replacementSaved');saved.checked=true;saved.dispatchEvent(new f.dom.window.Event('change'));f.d.getElementById('replacementContinue').click();assert.equal(f.applied,1);f.dom.window.close();
});
test('individual deletion repairs the previous-work pointer and never touches the latest autosave',()=>{
 const f=fixture();f.map.set('ev3-block-lab-v1',JSON.stringify(work('current')));f.history.beforeReplace(work('older'),'replace');f.tick();f.history.beforeReplace(work('newer'),'replace');const id=f.history.previous().id;
 f.history.remove(id);assert.equal(f.history.previous().project.name,'older');assert.equal(f.history.list().length,1);assert.equal(JSON.parse(f.map.get('ev3-block-lab-v1')).name,'current');
 assert.throws(()=>f.history.remove(id));f.history.clear(f.map.get(HISTORY_KEY));assert.equal(f.history.list().length,0);assert.equal(JSON.parse(f.map.get('ev3-block-lab-v1')).name,'current');
});
test('clearing stale or corrupted history is explicit and failed deletion keeps the old data',()=>{
 const f=fixture();f.map.set(HISTORY_KEY,'broken');assert.throws(()=>f.history.clear('different'));assert.equal(f.map.get(HISTORY_KEY),'broken');f.history.clear('broken');assert.equal(f.map.has(HISTORY_KEY),false);
 f.history.beforeReplace(work(),'replace');const raw=f.map.get(HISTORY_KEY),id=f.history.previous().id;
 const h=createProjectHistory({storage:{getItem:k=>f.storage.getItem(k),setItem:()=>{throw Error('quota');}}});assert.throws(()=>h.remove(id));assert.equal(f.map.get(HISTORY_KEY),raw);
});
test('history deletion buttons require confirmation and cancel leaves all copies intact',()=>{
 const dom=new JSDOM('<button id="restorePrevious"></button><button id="openHistory"></button><dialog id="historyDialog"><p id="historyMessage"></p><ul id="historyList"></ul><button id="closeHistory"></button></dialog>'),d=dom.window.document;
 dom.window.HTMLDialogElement.prototype.showModal=function(){this.open=true;};dom.window.HTMLDialogElement.prototype.close=function(){this.open=false;};
 const f=fixture();f.history.beforeReplace(work(),'replace');f.map.set('ev3-block-lab-v1','keep');installProjectHistory({document:d,storage:f.storage,getProject:()=>work(),applyProject:()=>{},download:()=>{},notify:()=>{}});
 d.getElementById('openHistory').click();d.querySelectorAll('#historyList button')[2].click();assert.equal(f.history.list().length,1);d.getElementById('historyDeleteCancel').click();assert.equal(f.history.list().length,1);
 d.querySelectorAll('#historyList button')[2].click();d.getElementById('historyDeleteConfirm').click();assert.equal(f.history.list().length,0);assert.equal(f.map.get('ev3-block-lab-v1'),'keep');dom.window.close();
});
