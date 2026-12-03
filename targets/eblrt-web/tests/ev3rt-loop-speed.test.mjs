import {test} from 'node:test';
import assert from 'node:assert/strict';
import {exportEV3RT} from '../dist/ev3rt.js';
import {validate} from '../dist/ev3.js';
import {expandedSource} from './ev3rt-source.mjs';
const add={type:'set',var:'count',value:{op:'add',left:{var:'count'},right:1}};
const p=body=>({main:[{type:'set',var:'count',value:0},...body],procedures:[]});
test('RT validates large, nested and conditional loops without simulating every iteration',()=>{
 for(const body of [[{type:'repeat',count:100000,body:[add]}],[{type:'repeat',count:100,body:[{type:'repeat',count:1000,body:[add]}]}],[{type:'while',until:true,condition:{op:'gte',left:{var:'count'},right:100000},body:[add]}]]){
  const program=p(body);assert.ok(validate(program,{rtLoops:true}).visits<20);assert.doesNotThrow(()=>exportEV3RT(program));
 }
 assert.throws(()=>validate(p([{type:'repeat',count:100000,body:[add]}])),/繰り返し回数/);
});
test('RT loop bounds and invalid operands still fail, including unknown iterations',()=>{
 assert.throws(()=>exportEV3RT(p([{type:'repeat',count:1000001,body:[add]}])),/繰り返し回数/);
 assert.throws(()=>exportEV3RT(p([{type:'repeat',count:100000,body:[{type:'motor',ports:2,speed:0,degrees:90}]}])),/速度/);
 const b=expandedSource(exportEV3RT(p([{type:'repeat',count:100000,body:[add]}])));
 assert.match(b,/lab_integer\([^\n]+0, 1000000\)/);assert.match(b,/if \(!isfinite\(n\)\) lab_fail/);
});
test('block dispatch uses time-budgeted cooperation, while waits retain their poll',()=>{
 const b=exportEV3RT(p([{type:'repeat',count:100000,body:[add]},{type:'waitSeconds',seconds:1}]));
 const app=b.files['EV3Lab/app.c'],rt=b.files['EV3Lab/ebl_rt_runtime.c'];
 assert.match(app,/lab_step\(\)/);assert.doesNotMatch(app,/lab_poll\(\)/);
 assert.match(rt,/now-\*last\)>=10000\.0/);assert.match(rt,/ev3_button_is_pressed\(BACK_BUTTON\)/);
 assert.match(rt,/tslp_tsk\(1000\)/);assert.match(rt,/while \(lab_elapsed\(start\)[^\n]+lab_poll\(\)/);
});
test('parallel workers keep independent scheduling budgets and global stop checks',()=>{
 const b=expandedSource(exportEV3RT({...p([{type:'repeat',count:100000,body:[add]}]),threads:[{kind:'start',body:[{type:'wait',ms:1}]}]}));
 assert.match(b,/SYSTIM step_yield/);assert.match(b,/lab_contexts\[lab_self\(\)\]\.step_yield/);assert.match(b,/if \(lab_stopping\) lab_fail\(\)/);
});
