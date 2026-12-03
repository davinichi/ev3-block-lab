import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {EV3Connection,packet,constant} from '../dist/ev3.js';

function brick(transport,options={}){
 const c=new EV3Connection(),calls=[];let name='E-07';
 if(transport==='usb'){c.device={};c.transport='usb';c.usbReports={inputSize:64,outputSize:64};}else c.port={};
 c.request=async(type,payload)=>{
  calls.push([...payload]);assert.equal(type,0);assert.ok(payload.length+5<=64);
  const code=payload.slice(2),size=payload[0]+256*payload[1];
  if(code[0]===0xd3){assert.deepEqual(code,[0xd3,13,...constant(32),0x60]);const bytes=new Uint8Array(size);bytes.set(new TextEncoder().encode(name));return packet(1,2,bytes);}
  if(code[0]===0x0c)return packet(1,2,[options.running?0x10:0x40,0]);
  assert.deepEqual(code.slice(0,3),[0xd4,8,0x84]);assert.equal(code.at(-1),0);
  if(options.failWrite)return packet(1,4,[]);
  if(!options.ignoreWrite)name=new TextDecoder().decode(Uint8Array.from(code.slice(3,-1)));
  return packet(1,2,[]);
 };
 return {c,calls};
}
for(const transport of ['bluetooth','usb'])test(transport+' brick rename uses standard commands and verifies readback',async()=>{
 const {c,calls}=brick(transport);assert.equal(await c.getBrickName(),'E-07');
 assert.equal(await c.setBrickName('Class_1'),'Class_1');assert.equal(await c.getBrickName(),'Class_1');
 assert.equal(calls.filter(p=>p[2]===0xd4).length,1);
 calls.length=0;await c.setBrickName('Class_1');assert.equal(calls.length,1);assert.equal(calls[0][2],0xd3);
});
test('invalid, disconnected and running bricks never receive a rename command',async()=>{
 const {c,calls}=brick('usb');
 for(const name of ['',null,'日本語','two words','E\0X','1234567890123','../EV3'])await assert.rejects(c.setBrickName(name),/1〜12/);
 assert.equal(calls.length,0);
 await assert.rejects(new EV3Connection().setBrickName('E-08'),/接続/);
 const running=brick('bluetooth',{running:true});await assert.rejects(running.c.setBrickName('E-08'),/実行中/);assert.equal(running.calls.some(p=>p[2]===0xd4),false);
});
test('write rejection and unchanged readback cannot report rename success',async()=>{
 for(const options of [{failWrite:true},{ignoreWrite:true}]){const {c}=brick('usb',options);await assert.rejects(c.setBrickName('E-08'),/変更を確認できません/);}
 const c=new EV3Connection();c.port={};c.request=async()=>packet(1,2,new Uint8Array(32).fill(65));await assert.rejects(c.getBrickName(),/最後まで/);
});
test('teacher dialog gates writes on current-name read and serializes communication',async()=>{
 const nodes=new Map(),node=id=>{if(!nodes.has(id))nodes.set(id,{value:'',textContent:'',classList:{toggle(){}},addEventListener(){},showModal(){this.open=true;},close(){this.open=false;}});return nodes.get(id);};
 let reads=0,writes=0;
 const connection={connected:false,getBrickName:async()=>{reads++;return 'E-07';},setBrickName:async name=>{writes++;return name;}};
 const context=vm.createContext({$:node,connection,uiText:x=>x,stopSensorMonitor(){}});
 vm.runInContext('let busy=false,currentBrickName=null;function updateButtons(){updateBrickNameButtons();}',context);
 const app=readFileSync(new URL('../dist/app.js',import.meta.url),'utf8');
 vm.runInContext(app.slice(app.indexOf('function updateBrickNameButtons(){'),app.indexOf("$('help').onclick=")),context);
 node('openBrickName').onclick();assert.equal(node('saveBrickName').disabled,true);assert.equal(node('readBrickName').disabled,true);
 connection.connected=true;node('openBrickName').onclick();assert.equal(node('saveBrickName').disabled,true);
 await node('readBrickName').onclick();assert.equal(reads,1);assert.equal(node('newBrickName').value,'E-07');assert.equal(node('saveBrickName').disabled,false);
 node('newBrickName').value='E-08';await node('brickNameForm').onsubmit({preventDefault(){}});assert.equal(writes,1);assert.equal(node('currentBrickName').textContent,'E-08');
 vm.runInContext('busy=true;updateButtons();',context);await node('readBrickName').onclick();await node('brickNameForm').onsubmit({preventDefault(){}});assert.equal(reads,1);assert.equal(writes,1);assert.equal(node('closeBrickName').disabled,true);
});
