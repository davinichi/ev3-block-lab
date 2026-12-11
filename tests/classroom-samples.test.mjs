import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {SAMPLE_DRAFT_KEY,SAMPLE_APPLIED_KEY,validateSampleEntries,parseSampleCatalog,loadSampleCatalog,buildSampleZip,installSampleManager,configureBuiltinNames} from '../dist/sample-manager.js';
import {setProjectTypes} from '../dist/project-validation.js';
setProjectTypes(['ev3_start']);configureBuiltinNames(['first']);
const project={format:'ev3-block-lab',version:1,name:'授業の作品',language:'standard',workspace:{blocks:{languageVersion:0,blocks:[{type:'ev3_start',id:'start',x:50,y:40}]},pythonNames:{variables:{}}}};
const item=(id='s-first')=>({id,title:'はじめのサンプル',description:'授業用',project:structuredClone(project)});
const builtins={first:{title:'標準',project}};
function filesInZip(bytes){const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),files={};let at=0;const dec=new TextDecoder();while(v.getUint32(at,true)===0x04034b50){const size=v.getUint32(at+18,true),len=v.getUint16(at+26,true),extra=v.getUint16(at+28,true),name=dec.decode(bytes.slice(at+30,at+30+len)),start=at+30+len+extra;files[name]=dec.decode(bytes.slice(start,start+size));at=start+size;}return files;}
const response=(data,url='https://school.example/sbl/samples/catalog.json')=>new Response(JSON.stringify(data),{status:200});
test('sample ZIP round trip retains order, titles, projects and an intentionally empty catalog',async()=>{
 for(const entries of [[item(),{...item('s-second'),title:'次の作品'}],[]]){
  const files=filesInZip(buildSampleZip(entries));assert.ok(files['README.txt']);const catalog=JSON.parse(files['catalog.json']);assert.equal(catalog.entries.length,entries.length);assert.ok(catalog.entries.every(e=>!e.builtin));
  const actual=await loadSampleCatalog({baseURL:'https://school.example/sbl/samples/',builtins:{},fetcher:async url=>{assert.ok(url.href.startsWith('https://school.example/sbl/samples/'));return new Response(files[url.pathname.split('/').pop()],{status:200});}});assert.deepEqual(actual,entries);
 }
});
test('catalog rejects traversal, remote URLs, unknown references, duplicate ids and oversized content',async()=>{
 const entry={id:'s-first',title:'学校の作品',description:'',file:'sample-first.ev3lab'},catalog=entries=>({format:'ebl-sample-catalog',version:1,entries});
 for(const file of ['../a.ev3lab','https://other.test/a.ev3lab','/sample-a.ev3lab','sample-a.ev3lab?x','sample-a\\b.ev3lab'])assert.throws(()=>parseSampleCatalog(catalog([{...entry,file}]),{}));
 assert.throws(()=>parseSampleCatalog(catalog([{...entry,builtin:'unknown'}]),builtins));assert.throws(()=>parseSampleCatalog(catalog([entry,entry]),{}));assert.throws(()=>validateSampleEntries([{...item(),description:'x'.repeat(301)}]));assert.throws(()=>validateSampleEntries([{...item(),project:{...project,workspace:{blocks:{blocks:[{type:'unrecognized'}]}}}}]));
 await assert.rejects(()=>loadSampleCatalog({baseURL:'https://school.example/samples/',builtins,fetcher:async()=>new Response('x'.repeat(270000))}));
});
test('built-in catalog is cloned and broken school files fail atomically',async()=>{
 const c={format:'ebl-sample-catalog',version:1,entries:[{id:'s-first',title:'表示名',description:'説明',builtin:'first'}]};const loaded=await loadSampleCatalog({baseURL:'https://school.example/samples/',builtins,fetcher:async()=>response(c)});assert.equal(loaded[0].builtin,'first');loaded[0].title='changed';assert.equal(c.entries[0].title,'表示名');
 c.entries.push({id:'s-broken',title:'壊れた作品',description:'',file:'sample-broken.ev3lab'});await assert.rejects(()=>loadSampleCatalog({baseURL:'https://school.example/samples/',builtins,fetcher:async url=>url.pathname.endsWith('catalog.json')?response(c):new Response('not json')}));
});
function fixture({fetcher=async()=>response({format:'ebl-sample-catalog',version:1,entries:[{id:'s-first',title:'標準',description:'',builtin:'first'}]}),storage}={}){
 const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8'),dom=new JSDOM(html,{url:'https://school.example/sbl/'}),d=dom.window.document;d.getElementById('sampleManagerDialog').showModal=function(){this.open=true;};d.getElementById('sampleManagerDialog').close=function(){this.open=false;};let exports=[],opened=[];const map=new Map([['ev3-block-lab-v1','current-student-work'],['ev3-block-lab-history-v1','student-history']]);const st=storage??{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 const api=installSampleManager({document:d,storage:st,select:d.getElementById('sampleSelect'),trigger:d.getElementById('manageSamples'),builtins,download:(...args)=>exports.push(args),onOpen:p=>opened.push(p),fetcher,baseURL:'https://school.example/sbl/samples/'});return {dom,d,api,map,exports,opened,st};
}
test('manager registers, edits, reorders, confirms deletion, persists drafts and preserves student storage',async()=>{
 const f=fixture();try{await f.api.ready;f.api.open();const input=f.d.getElementById('sampleRegisterFiles');Object.defineProperty(input,'files',{configurable:true,value:[{size:100,text:async()=>JSON.stringify(project)}]});await input.onchange({target:input});assert.equal(f.api.getDraft().length,2);
 const names=f.d.querySelectorAll('#sampleManagerList input');names[2].value='<img src=x onerror=alert(1)>';names[2].onchange();assert.equal(f.d.querySelectorAll('#sampleManagerList img').length,0);
 f.d.querySelectorAll('#sampleManagerList li')[1].querySelector('button').click();assert.equal(f.api.getDraft()[0].title,'<img src=x onerror=alert(1)>');
 f.d.querySelectorAll('#sampleManagerList li')[0].querySelectorAll('button')[2].click();assert.equal(f.api.getDraft().length,2);f.d.getElementById('sampleRemoveNo').click();assert.equal(f.api.getDraft().length,2);
 f.d.querySelectorAll('#sampleManagerList li')[0].querySelectorAll('button')[2].click();f.d.getElementById('sampleRemoveYes').click();assert.equal(f.api.getDraft().length,1);
 revealServerTools(f);f.d.getElementById('sampleExportZip').click();assert.equal(f.exports.length,1);assert.equal(JSON.parse(filesInZip(f.exports[0][0])['catalog.json']).entries.length,1);
 assert.equal(f.map.get('ev3-block-lab-v1'),'current-student-work');assert.equal(f.map.get('ev3-block-lab-history-v1'),'student-history');assert.equal(f.opened.length,0);assert.equal(f.api.getServer().length,1);
 const again=fixture({storage:f.st});try{await again.api.ready;again.api.open();assert.deepEqual(again.api.getDraft(),f.api.getDraft());}finally{again.dom.window.close();}
 }finally{f.dom.window.close();}
});
test('invalid file registration and storage failure retain the entire original draft',async()=>{
 const f=fixture();try{await f.api.ready;f.api.open();const before=f.api.getDraft(),input=f.d.getElementById('sampleRegisterFiles');Object.defineProperty(input,'files',{value:[{size:100,text:async()=>JSON.stringify(project)},{size:100,text:async()=>'bad json'}]});await input.onchange({target:input});assert.deepEqual(f.api.getDraft(),before);}finally{f.dom.window.close();}
 const denied=fixture({storage:{getItem:()=>null,setItem:()=>{throw Error('QuotaExceededError');}}});try{await denied.api.ready;denied.api.open();denied.d.querySelector('#sampleManagerList li').querySelectorAll('button')[2].click();denied.d.getElementById('sampleRemoveYes').click();assert.equal(denied.api.getDraft().length,1);assert.match(denied.d.getElementById('sampleManagerStatus').textContent,/保存できません/);}finally{denied.dom.window.close();}
});
test('failed loads retain built-in samples, while an empty server catalog remains empty',async()=>{
 for(const empty of [false,true]){const f=fixture({fetcher:async()=>empty?response({format:'ebl-sample-catalog',version:1,entries:[]}):new Response('',{status:404})});try{await f.api.ready;assert.equal(f.api.getServer().length,empty?0:1);assert.equal(f.d.getElementById('sampleSelect').options.length,empty?1:2);f.api.open();if(!empty)assert.match(f.d.getElementById('sampleManagerStatus').textContent,/読み込めません/);}finally{f.dom.window.close();}}
});
test('server samples open through the supplied history-aware callback and do not mutate originals',async()=>{
 const f=fixture();try{await f.api.ready;const s=f.d.getElementById('sampleSelect');s.value='s-first';s.onchange();await Promise.resolve();await Promise.resolve();assert.equal(f.opened.length,1);assert.deepEqual(f.opened[0],{builtin:'first'});assert.equal(project.workspace.blocks.blocks.length,1);}finally{f.dom.window.close();}
});

test('apply uses the ordered draft immediately and keeps an independent snapshot after further edits and reload',async()=>{
 const f=fixture();try{await f.api.ready;f.map.set(SAMPLE_DRAFT_KEY,JSON.stringify({version:1,entries:[{...item('s-second'),title:'先頭'},item()]}));f.api.open();assert.equal(f.api.getActive().length,1);f.d.getElementById('sampleApplyLocal').click();assert.deepEqual(f.api.getActive().map(e=>e.id),['s-second','s-first']);assert.deepEqual([...f.d.getElementById('sampleSelect').options].map(o=>o.text),['選ぶ','先頭','はじめのサンプル']);
 const input=f.d.querySelector('#sampleManagerList input');input.value='編集のみ';input.onchange();assert.equal(f.api.getDraft()[0].title,'編集のみ');assert.equal(f.api.getActive()[0].title,'先頭');
 const again=fixture({storage:f.st});try{assert.equal(again.api.getActive()[0].title,'先頭');await again.api.ready;assert.equal(again.api.getActive()[0].title,'先頭');again.api.open();assert.equal(again.api.getDraft()[0].title,'編集のみ');const s=again.d.getElementById('sampleSelect');s.value='s-second';s.onchange();await Promise.resolve();await Promise.resolve();assert.equal(again.opened[0].name,'授業の作品');}finally{again.dom.window.close();}
 assert.equal(f.map.get('ev3-block-lab-v1'),'current-student-work');assert.equal(f.map.get('ev3-block-lab-history-v1'),'student-history');assert.equal(f.api.getServer().length,1);
 }finally{f.dom.window.close();}
});
test('releasing device application restores the server catalog, retaining the draft for ZIP export',async()=>{
 const f=fixture();try{await f.api.ready;f.map.set(SAMPLE_DRAFT_KEY,JSON.stringify({version:1,entries:[item('s-device')]}));f.api.open();f.d.getElementById('sampleApplyLocal').click();assert.equal(f.api.getActive()[0].id,'s-device');f.d.getElementById('sampleUseServer').click();assert.equal(f.api.getActive()[0].id,'s-first');assert.equal(f.map.has(SAMPLE_APPLIED_KEY),false);assert.equal(f.api.getDraft()[0].id,'s-device');revealServerTools(f);f.d.getElementById('sampleExportZip').click();assert.equal(JSON.parse(filesInZip(f.exports[0][0])['catalog.json']).entries[0].id,'s-device');
 }finally{f.dom.window.close();}
});
test('empty applied list remains empty even when the server catalog loads',async()=>{
 const f=fixture();try{await f.api.ready;f.map.set(SAMPLE_DRAFT_KEY,JSON.stringify({version:1,entries:[]}));f.api.open();f.d.getElementById('sampleApplyLocal').click();assert.equal(f.api.getActive().length,0);const again=fixture({storage:f.st});try{await again.api.ready;assert.equal(again.api.getActive().length,0);assert.equal(again.d.getElementById('sampleSelect').options.length,1);}finally{again.dom.window.close();}
 }finally{f.dom.window.close();}
});
test('failed application storage and invalid saved application do not replace the catalog or overwrite recovery data',async()=>{
 const f=fixture({storage:{getItem:()=>null,setItem:()=>{throw Error('quota');}}});try{await f.api.ready;f.api.open();f.d.getElementById('sampleApplyLocal').click();assert.equal(f.api.getActive()[0].id,'s-first');assert.match(f.d.getElementById('sampleManagerStatus').textContent,/適用を保存できません/);}finally{f.dom.window.close();}
 const map=new Map([[SAMPLE_APPLIED_KEY,'broken application']]);const broken=fixture({storage:{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)}});try{await broken.api.ready;broken.api.open();assert.equal(broken.api.getActive()[0].id,'s-first');assert.equal(map.get(SAMPLE_APPLIED_KEY),'broken application');assert.match(broken.d.getElementById('sampleManagerStatus').textContent,/適用済み一覧を読み込めない/);}finally{broken.dom.window.close();}
});

function revealServerTools(f){f.d.dispatchEvent(new f.dom.window.KeyboardEvent('keydown',{key:'s',ctrlKey:true,altKey:true,shiftKey:true,bubbles:true,cancelable:true}));}
test('school deployment controls stay hidden by default and only a temporary hidden command reveals them',async()=>{
 const f=fixture();try{await f.api.ready;revealServerTools(f);assert.equal(f.d.getElementById('sampleServerTools').hidden,true);f.api.open();assert.equal(f.d.getElementById('sampleServerTools').hidden,true);f.d.getElementById('sampleExportZip').click();assert.equal(f.exports.length,0);
 f.d.dispatchEvent(new f.dom.window.KeyboardEvent('keydown',{key:'s',ctrlKey:true,shiftKey:true,bubbles:true}));assert.equal(f.d.getElementById('sampleServerTools').hidden,true);
 revealServerTools(f);assert.equal(f.d.getElementById('sampleServerTools').hidden,false);f.d.getElementById('sampleExportZip').click();assert.equal(f.exports.length,1);f.d.getElementById('sampleManagerClose').click();assert.equal(f.d.getElementById('sampleServerTools').hidden,true);f.api.open();assert.equal(f.d.getElementById('sampleServerTools').hidden,true);assert.equal(f.d.getElementById('sampleApplyLocal').disabled,false);
 }finally{f.dom.window.close();}
});
test('hidden deployment command can conceal the controls again without changing the draft or student work',async()=>{
 const f=fixture();try{await f.api.ready;f.api.open();const before=f.api.getDraft();revealServerTools(f);revealServerTools(f);assert.equal(f.d.getElementById('sampleServerTools').hidden,true);assert.deepEqual(f.api.getDraft(),before);assert.equal(f.map.get('ev3-block-lab-v1'),'current-student-work');assert.equal(f.map.get('ev3-block-lab-history-v1'),'student-history');assert.equal(f.d.getElementById('sampleServerTools').contains(f.d.getElementById('sampleServerGuide')),true);
 }finally{f.dom.window.close();}
});
