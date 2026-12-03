import {test} from 'node:test';
import assert from 'node:assert/strict';
import {exportEV3RT} from '../dist/ev3rt.js';
import {existingBridgeMessage} from '../bridge/startup-info.mjs';
const read=(kind,port)=>({type:'set',var:'v'+port,value:{sensor:{kind,port}}});
test('UART startup waits before a user motor command and before parallel worker activation',()=>{
 for(const threads of [[],[{kind:'start',body:[read('distance',2)]}]]){
  const built=exportEV3RT({main:[{type:'motorRun',ports:2,speed:20},read('distance',2)],threads,procedures:[]},{name:'Ready'});
  const c=built.files['Ready/app.c'],rt=built.files['Ready/ebl_rt_runtime.c'];
  const main=c.slice(c.indexOf('void main_task('));
  assert.ok(main.indexOf('lab_stop(15,true)')<main.indexOf('ev3_sensor_config('));
  assert.ok(main.indexOf('ev3_sensor_config(')<main.indexOf('lab_prepare_uart(2)'));
  assert.ok(main.indexOf('lab_prepare_uart(2)')<main.indexOf(threads.length?'act_tsk(':'lab_run_extended('));
  assert.match(rt,/UART_DATA_READY/);assert.match(rt,/UART_PORT_CHANGED/);assert.match(rt,/actual!=previous\[p\]/);
  assert.match(rt,/SENSOR TIMEOUT/);assert.match(rt,/10000000\.0/);
 }
});
test('all referenced UART ports, including sensors in My Blocks, are required before starting',()=>{
 const built=exportEV3RT({main:[read('distance',1),read('reflected',2),read('gyroAngle',3),{type:'call',name:'sense',args:[]}],procedures:[{name:'sense',params:[],body:[read('infrared',4)]}]},{name:'Ready'});
 assert.match(built.files['Ready/app.c'],/lab_prepare_uart\(15\)/);
});
test('motor-only and touch-only lessons avoid the UART driver dependency',()=>{
 for(const main of [[{type:'motorRun',ports:2,speed:20}],[read('touch',1)]]){
 const b=exportEV3RT({main,procedures:[]},{name:'Ready'});assert.doesNotMatch(Object.values(b.files).join('\n'),/#include <platform_interface_layer.h>/);
 }
});
test('an old helper cannot be mistaken for the sensor readiness build',()=>{
 assert.equal(existingBridgeMessage({service:'ev3-block-lab-bridge',ready:true,version:13,features:['bounded-motor-speed']}).compatible,false);
});

