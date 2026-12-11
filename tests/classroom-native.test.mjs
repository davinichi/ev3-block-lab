import test from 'node:test';import assert from 'node:assert/strict';
import {mergeProjects} from '../dist/project-merge.js';
import {installCollapsedDefinitionProtection} from '../dist/classroom-features.js';
import {setProjectTypes,validateProject} from '../dist/project-validation.js';
import {configureBuiltinNames,buildSampleZip,loadSampleCatalog,validateSampleEntries} from '../dist/sample-manager.js';
import vm from 'node:vm';import {editor} from './helpers/interop-editor.mjs';import {compile} from '../dist/ev3.js';
const ctx=editor(),B=vm.runInContext('Blockly',ctx);
function program(p){ctx.data=JSON.stringify(p.workspace);return JSON.parse(vm.runInContext('workspace.clear();Blockly.serialization.workspaces.load(JSON.parse(data),workspace);ensureArgumentInputs();JSON.stringify(program())',ctx));}
const argument={type:'ev3_argument',fields:{ARG_NAME:'鬮倥＆'},extraState:{name:'鬮倥＆'}},tone={type:'ev3_tone',fields:{VOLUME:20},inputs:{FREQUENCY:{block:argument},MS:{shadow:{type:'math_number',fields:{NUM:100}}}}};
setProjectTypes(Object.keys(B.Blocks));
function fixture(name='Lesson'){
 const w=new B.Workspace();B.Events.disable();try{B.serialization.workspaces.load({blocks:{languageVersion:0,blocks:[{type:'ev3_start',id:'start',next:{block:{type:'procedures_callnoreturn',extraState:{name:'髻ｳ',params:['鬮倥＆']},inputs:{ARG0:{shadow:{type:'math_number',fields:{NUM:660}}}}}}},{type:'procedures_defnoreturn',id:'def',fields:{NAME:'髻ｳ'},extraState:{params:[{name:'鬮倥＆'}]},inputs:{STACK:{block:structuredClone(tone)}}}]}},w);return {format:'ev3-block-lab',version:1,name,programName:name,projectName:'Classroom',ev3ProjectName:'Classroom',pairMode:'independent',workspace:JSON.parse(JSON.stringify(B.serialization.workspaces.save(w)))};}finally{w.dispose();B.Events.enable();}}
for(const mode of ['sequence','parallel'])test('native '+mode+' merge keeps parameter meaning, compiles and round-trips',()=>{
 const a=fixture('First'),b=fixture('Second'),before=JSON.stringify([a,b]);const m=mergeProjects(a,[{filename:'Second.ev3lab',project:b}],{mode}).project;
 assert.equal(JSON.stringify([a,b]),before);assert.deepEqual(m.mergedFrom.map(s=>s.original),[a,b]);validateProject(m);
 const p=program(m);assert(compile(p).data.length>30);const w=new B.Workspace();B.serialization.workspaces.load(m.workspace,w);const saved={...m,workspace:JSON.parse(JSON.stringify(B.serialization.workspaces.save(w)))};assert.deepEqual(compile(program(saved)).data,compile(p).data);w.dispose();
 const names=m.workspace.blocks.blocks.filter(b=>b.type==='procedures_defnoreturn').map(b=>b.fields.NAME);assert.equal(new Set(names).size,names.length);
});
test('folded definitions and descendants resist UI deletion without changing stored flags',()=>{
 installCollapsedDefinitionProtection(B);const p=fixture(),w=new B.Workspace();B.serialization.workspaces.load(p.workspace,w);const d=w.getBlockById('def'),child=d.getInputTargetBlock('STACK');
 assert(d.isDeletable());d.setCollapsed(true);assert.equal(d.isDeletable(),false);assert.equal(child.isDeletable(),false);const state=JSON.parse(JSON.stringify(B.serialization.workspaces.save(w)));assert.equal(state.blocks.blocks.find(b=>b.id==='def').deletable,undefined);
 d.setCollapsed(false);assert(d.isDeletable());assert(child.isDeletable());d.setDeletable(false);d.setCollapsed(true);d.setCollapsed(false);assert.equal(d.isDeletable(),false);
 const copy=new B.Workspace();B.serialization.workspaces.load(state,copy);assert.equal(copy.getBlockById('def').isDeletable(),false);copy.getBlockById('def').setCollapsed(false);assert(copy.getBlockById('def').isDeletable());w.dispose();copy.dispose();
});
test('catalog ZIP combines immutable built-in references and native files, including empty catalogs',async()=>{
 configureBuiltinNames(['tone']);const p=fixture(),entries=[{id:'s-tone',title:'Built-in',description:'',builtin:'tone'},{id:'s-custom',title:'Custom',description:'',project:p}],before=JSON.stringify(entries);
 const bytes=buildSampleZip(entries);assert(bytes instanceof Uint8Array);const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),files=new Map();let i=0;while(view.getUint32(i,true)===0x04034b50){const size=view.getUint32(i+18,true),n=view.getUint16(i+26,true),extra=view.getUint16(i+28,true),name=new TextDecoder().decode(bytes.slice(i+30,i+30+n)),start=i+30+n+extra;files.set(name,new TextDecoder().decode(bytes.slice(start,start+size)));i=start+size;}
 assert.deepEqual(JSON.parse(files.get('sample-custom.ev3lab')),p);const fetcher=async url=>({ok:files.has(url.pathname.split('/').at(-1)),text:async()=>files.get(url.pathname.split('/').at(-1))});const loaded=await loadSampleCatalog({baseURL:new URL('https://school.example/samples/'),builtins:{tone:{}},fetcher});assert.deepEqual(loaded,entries);assert.equal(JSON.stringify(entries),before);assert(buildSampleZip([]).length>0);assert.throws(()=>validateSampleEntries([{...entries[0],builtin:'unknown'}]));
});
