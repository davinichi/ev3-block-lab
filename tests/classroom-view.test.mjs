import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createInitialView} from '../dist/initial-view.js';
test('layout is allowed to settle and both sample and restored work focus on the same start',()=>{
 const queue=[],views=[];let bounds='loading',blocks=[{type:'procedures_defnoreturn',id:'definition'},{type:'ev3_start',id:'start'}];
 const workspace={getTopBlocks:()=>blocks,setScale:s=>views.push(s),centerOnBlock:id=>views.push([bounds,id]),zoomToFit:()=>views.push('fit')};
 const focus=createInitialView({workspace,resize:()=>{bounds='ready';},schedule:f=>queue.push(f)});
 focus();assert.deepEqual(views,[]);queue.shift()();assert.deepEqual(views,[]);queue.shift()();assert.deepEqual(views,[.85,['ready','start']]);
 views.length=0;blocks=structuredClone(blocks);focus();while(queue.length)queue.shift()();assert.deepEqual(views,[.85,['ready','start']]);assert.deepEqual(blocks,[{type:'procedures_defnoreturn',id:'definition'},{type:'ev3_start',id:'start'}]);
});
test('only the newest pending load is focused and definitions-only works remain visible',()=>{
 const queue=[],views=[];const focus=createInitialView({workspace:{getTopBlocks:()=>[{type:'procedures_defnoreturn'}],zoomToFit:()=>views.push('fit')},resize:()=>{},schedule:f=>queue.push(f)});
 focus();focus();while(queue.length)queue.shift()();assert.deepEqual(views,['fit']);
});

import {JSDOM} from 'jsdom';
import {installStartViewControl} from '../dist/initial-view.js';
test('reset pointer and keyboard activate start view without the native generic centering; plus is untouched',()=>{
 const dom=new JSDOM('<div id="editor"><svg><g class="blocklyZoomReset" tabindex="0"><image/></g><g class="blocklyZoomIn"/></svg></div>');
 const root=dom.window.document.querySelector('#editor'),reset=root.querySelector('.blocklyZoomReset'),child=reset.firstElementChild,plus=root.querySelector('.blocklyZoomIn');
 let focused=0,native=0,zoomed=0;
 reset.addEventListener('pointerdown',()=>native++);reset.addEventListener('mousedown',()=>native++);reset.addEventListener('click',()=>native++);reset.addEventListener('keydown',()=>native++);plus.addEventListener('pointerdown',()=>zoomed++);
 installStartViewControl({container:root,showStart:()=>focused++});
 const fire=(el,type,init={})=>el.dispatchEvent(new dom.window[type==='keydown'?'KeyboardEvent':'MouseEvent'](type,{bubbles:true,cancelable:true,...init}));
 assert.equal(reset.getAttribute('aria-label'),'スタートを中央に表示');
 assert.equal(fire(child,'pointerdown'),false);assert.equal(focused,1);assert.equal(native,0);
 fire(reset,'keydown',{key:'Enter'});fire(reset,'keydown',{key:' '});assert.equal(focused,3);assert.equal(native,0);
 fire(plus,'pointerdown');assert.equal(zoomed,1);assert.equal(focused,3);
 fire(reset,'keydown',{key:'Tab'});assert.equal(native,1);assert.equal(focused,3);
 dom.window.close();
});

test('the reset view centers the start block alone rather than its long stack',()=>{
 const queue=[],calls=[];const focus=createInitialView({workspace:{getTopBlocks:()=>[{type:'ev3_start',id:'start'}],setScale:s=>calls.push(s),centerOnBlock:(id,blockOnly)=>calls.push([id,blockOnly])},resize:()=>{},schedule:f=>queue.push(f)});
 focus(true);while(queue.length)queue.shift()();assert.deepEqual(calls,[.85,['start',true]]);
});

test('mouse compatibility events cannot run native zoom reset after pointer handling',()=>{const dom=new JSDOM('<div><svg><g class="blocklyZoomReset"/></svg></div>'),root=dom.window.document.querySelector('div'),control=root.querySelector('g');let custom=0,native=0;for(const type of ['pointerdown','mousedown','click'])control.addEventListener(type,()=>native++);installStartViewControl({container:root,showStart:()=>custom++});for(const type of ['pointerdown','mousedown','click'])control.dispatchEvent(new dom.window.MouseEvent(type,{bubbles:true,cancelable:true}));assert.equal(custom,3);assert.equal(native,0);dom.window.close();});
