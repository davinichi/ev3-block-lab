import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readBrickName,changeBrickName,validateBrickName,openBrickConfig,saveBrickName} from '../dist/brick-name.js';
import {installBrickNameUI} from '../dist/brick-name-ui.js';

const original='\ufeff; Keep this comment\r\n[Bluetooth]\r\nLocalName = "E-07" ; classroom\r\nPinCode=1234\r\nIPAddress=10.0.10.1\r\n[USB]\r\nAutoTerminateApp=1\r\n';
function file(text,{failWrite=false,corrupt=false}={}){
 let bytes=typeof text==='string'?new TextEncoder().encode(text):text,writes=0;
 return {get bytes(){return bytes;},get writes(){return writes;},replace(text){bytes=new TextEncoder().encode(text);},async getFile(){return {size:bytes.length,arrayBuffer:async()=>bytes.slice().buffer};},async createWritable(){
  return {async write(value){if(failWrite)throw Error('disk full');bytes=Uint8Array.from(value);if(corrupt)bytes[0]^=1;writes++;},async close(){},async abort(){}};
 }};
}
function folder(name,entries={}){
 return {name,entries,async getDirectoryHandle(key){if(!entries[key]){const e=Error('missing');e.name='NotFoundError';throw e;}return entries[key];},async getFileHandle(key,{create=false}={}){
  if(!entries[key]){if(create)entries[key]=file('');else{const e=Error('missing');e.name='NotFoundError';throw e;}}return entries[key];
 }};
}
function card(options={}){
 const config=file(original,options),etc=folder('etc',{'rc.conf.ini':config}),ev3rt=folder('ev3rt',{etc}),root=folder('SDCARD',{ev3rt});return {config,etc,ev3rt,root};
}
test('only LocalName changes; BOM, line endings, comments, PIN and IP remain byte-equivalent',()=>{
 assert.deepEqual(readBrickName(original),{name:'E-07',explicit:true});
 assert.equal(changeBrickName(original,'Class_1'),original.replace('"E-07"','Class_1'));
 for(const ending of ['\n','\r\n','\r']){
  const text='[Bluetooth]'+ending+'LocalName=Old'+ending+'PinCode=4321';
  assert.equal(changeBrickName(text,'New'),text.replace('Old','New'));
 }
});
test('missing name or section is added without dropping neighboring sections',()=>{
 const text='[Bluetooth]\nPinCode=1234\n[USB]\nAutoTerminateApp=1';
 assert.equal(readBrickName(text).explicit,false);assert.equal(readBrickName(text).name,'Mindstorms EV3');
 assert.equal(changeBrickName(text,'E-08'),'[Bluetooth]\nPinCode=1234\nLocalName=E-08\n[USB]\nAutoTerminateApp=1');
 assert.equal(changeBrickName('[USB]\nAutoTerminateApp=1','E-08'),'[USB]\nAutoTerminateApp=1\n[Bluetooth]\nLocalName=E-08\n');
 assert.equal(readBrickName(changeBrickName('','E-08')).name,'E-08');
});
test('invalid names and ambiguous or malformed settings are rejected',()=>{
 for(const name of ['',null,'日本語','two words','A\nLocalName=B','A\0','1234567890123','../E'])assert.throws(()=>validateBrickName(name));
 for(const text of ['[Bluetooth]\nLocalName=A\nlocalname=B','[Bluetooth]\n[bluetooth]','[Bluetooth]\n\0'])assert.throws(()=>changeBrickName(text,'New'));
});
test('SD root or ev3rt folder reads the same existing config; unrelated directories create nothing',async()=>{
 const c=card();assert.equal((await openBrickConfig(c.root)).name,'E-07');assert.equal((await openBrickConfig(c.ev3rt)).name,'E-07');
 const wrong=folder('Documents');await assert.rejects(openBrickConfig(wrong),/ルート/);assert.deepEqual(wrong.entries,{});
 await assert.rejects(openBrickConfig(folder('ev3rt',{etc:folder('etc')})),/見つかりません/);
});
test('save creates a verified exact backup and verifies the complete edited config',async()=>{
 const c=card(),loaded=await openBrickConfig(c.root);c.etc.entries['rc.conf.ini.eblrt-backup-1']=file('older backup');
 const result=await saveBrickName(loaded,'E-08');assert.equal(result.backup,'rc.conf.ini.eblrt-backup-2');
 assert.deepEqual(c.etc.entries[result.backup].bytes,new TextEncoder().encode(original));
 assert.equal(new TextDecoder('utf8',{ignoreBOM:true}).decode(c.config.bytes),original.replace('"E-07"','E-08'));
 assert.equal(loaded.name,'E-08');assert.deepEqual(await saveBrickName(loaded,'E-08'),{name:'E-08',unchanged:true,backup:null});assert.equal(c.config.writes,1);
});
test('external edits, failed backups and failed writes never report completion',async()=>{
 const changed=card(),loaded=await openBrickConfig(changed.root);changed.config.replace('[Bluetooth]\nLocalName=Other');await assert.rejects(saveBrickName(loaded,'E-08'),/変更されています/);assert.equal(changed.config.writes,0);
 const bad=card(),badConfig=await openBrickConfig(bad.root);const get=bad.etc.getFileHandle.bind(bad.etc);bad.etc.getFileHandle=async(name,options)=>options?.create?file('',{corrupt:true}):get(name,options);
 await assert.rejects(saveBrickName(badConfig,'E-08'),/バックアップの照合/);assert.equal(bad.config.writes,0);
 for(const options of [{failWrite:true},{corrupt:true}]){const c=card(options);await assert.rejects(saveBrickName(await openBrickConfig(c.root),'E-08'),/確認に失敗/);assert.ok(c.etc.entries['rc.conf.ini.eblrt-backup-1']);}
});
test('teacher UI requires SD selection, serializes operations and reports restart rather than live rename',async()=>{
 const nodes=new Map(),node=id=>{if(!nodes.has(id))nodes.set(id,{value:'',classList:{toggle(){}},addEventListener(){},showModal(){this.open=true;},close(){this.open=false;}});return nodes.get(id);};
 const c=card();let busy=false,selects=0,ui;
 ui=installBrickNameUI({document:{getElementById:node},platform:{showDirectoryPicker:async options=>{assert.equal(options.mode,'readwrite');selects++;return c.root;}},isBusy:()=>busy,setBusy:value=>{busy=value;}});
 node('openBrickName').onclick();assert.equal(node('saveBrickName').disabled,true);
 await node('chooseBrickSD').onclick();assert.equal(selects,1);assert.equal(node('currentBrickName').textContent,'E-07');
 node('newBrickName').value='E-08';node('newBrickName').oninput();assert.equal(node('saveBrickName').disabled,false);
 await node('brickNameForm').onsubmit({preventDefault(){}});assert.equal(node('currentBrickName').textContent,'E-08');assert.match(node('brickNameStatus').textContent,/再起動すると反映/);assert.equal(busy,false);
 busy=true;ui.refresh();await node('chooseBrickSD').onclick();assert.equal(selects,1);assert.equal(node('saveBrickName').disabled,true);
});
test('unsupported browsers show a clear message and cannot write',()=>{
 const nodes=new Map(),node=id=>{if(!nodes.has(id))nodes.set(id,{classList:{toggle(){}},addEventListener(){},showModal(){}});return nodes.get(id);};
 installBrickNameUI({document:{getElementById:node},platform:{},isBusy:()=>false,setBusy(){}});
 node('openBrickName').onclick();assert.equal(node('chooseBrickSD').disabled,true);assert.match(node('brickNameStatus').textContent,/Chrome/);
});
test('entry and translations ship with an explicit RT SD workflow',()=>{
 const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');assert.ok(html.indexOf('id="openBrickName"')<html.indexOf('</header>'));assert.match(html,/ev3rt\/etc\/rc.conf.ini/);
 const app=readFileSync(new URL('../dist/app.js',import.meta.url),'utf8');assert.match(app,/brickNameUI\?\.refresh/);
});
