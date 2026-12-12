import {test} from 'node:test';import assert from 'node:assert/strict';
import {runtimeImports} from '../tools/runtime-imports.mjs';
test('published import checks include real static/dynamic imports and re-exports while excluding JSDoc, comments and strings',()=>{
 const source=`/** @type {import('../types/only.js').Project} */
// import('./comment.js')
const label="from './text.js'";
import {x} from './actual.js';
export {y} from '../shared.js';
const next=import('./lazy.js');`;
 assert.deepEqual(runtimeImports(source),['./actual.js','../shared.js','./lazy.js']);
});
