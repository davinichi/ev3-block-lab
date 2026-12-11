import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {JSDOM} from 'jsdom';import {installClassroomFeatures} from '../dist/classroom-features.js';import {HISTORY_KEY} from '../dist/project-history.js';
function fixture({denyHistory=false}={}){
 const dom=new JSDOM(readFileSync(new URL('../dist/index.html',import.meta.url),'utf8'),{url:'https://school.test/'}),d=dom.window.document;for(const el of d.querySelectorAll('dialog')){el.showModal=function(){this.open=true;};el.close=function(){this.open=false;};}const create=d.createElement.bind(d);d.createElement=(...a)=>{const el=create(...a);if(a[0]==='dialog'){el.showModal=function(){this.open=true;};el.close=function(){this.open=false;};}return el;};
 d.querySelector('#blocklyDiv').innerHTML='<svg><g class="blocklyZoomReset"/></svg>';let p={format:'ev3-block-lab',version:1,name:'Original',workspace:{blocks:{blocks:[{type:'ev3_start',id:'old'}]}}},writes=0,restores=0,downloaded=0;const map=new Map([['ev3-block-lab-v1',JSON.stringify(p)]]),storage={getItem:k=>map.get(k)??null,setItem(k,v){if(denyHistory&&k===HISTORY_KEY)throw Error('quota');map.set(k,v);},removeItem:k=>map.delete(k)};function Block(){}Block.prototype.isDeletable=()=>true;
 globalThis.requestAnimationFrame=f=>f();const B={Block,Blocks:{ev3_start:{}},svgResize(){}};const api=installClassroomFeatures({Blockly:B,workspace:{getTopBlocks:()=>[],zoomToFit(){},markFocused(){}},document:d,storage,getProject:()=>p,restoreRaw:x=>{p=x;restores++;},download:()=>downloaded++,notify(){},save:()=>{writes++;storage.setItem('ev3-block-lab-v1',JSON.stringify(p));},builtins:{},openBuiltin(){}});
 return {api,d,dom,map,get:()=>p,set:x=>p=x,counters:()=>({writes,restores,downloaded})};
}
const fetchOriginal=globalThis.fetch;globalThis.fetch=async()=>new Response('',{status:404});
test('replacement saves prior native work; failed asynchronous replacement rolls back content and autosave',async()=>{
 const f=fixture();try{const old=structuredClone(f.get());await assert.rejects(()=>f.api.replace(async()=>{f.set({...old,name:'Partial'});throw Error('broken');}),/broken/);assert.deepEqual(f.get(),old);assert.deepEqual(JSON.parse(f.map.get('ev3-block-lab-v1')),old);assert.equal(f.api.replacing,false);
 await f.api.replace(async()=>f.set({...old,name:'New'}),'sample');assert.equal(f.get().name,'New');assert.deepEqual(JSON.parse(f.map.get(HISTORY_KEY)).previous.project,old);
 }finally{f.dom.window.close();}
});
test('quota blocks new work until download and explicit confirmation, then grants only one replacement',async()=>{
 const f=fixture({denyHistory:true});try{const old=structuredClone(f.get());let runs=0;const action=()=>{runs++;f.set({...old,name:'New'});};assert.throws(()=>f.api.replace(action));assert.equal(runs,0);assert.deepEqual(f.get(),old);assert(f.d.querySelector('#replacementRecoveryDialog').open);assert(f.d.querySelector('#replacementContinue').disabled);
 f.d.querySelector('#replacementSave').click();assert.equal(f.counters().downloaded,1);const check=f.d.querySelector('#replacementSaved');check.checked=true;check.onchange();assert.equal(f.d.querySelector('#replacementContinue').disabled,false);await f.d.querySelector('#replacementContinue').onclick();assert.equal(runs,1);assert.equal(f.get().name,'New');assert.throws(()=>f.api.replace(action));assert.equal(runs,1);
 }finally{f.dom.window.close();}
});
