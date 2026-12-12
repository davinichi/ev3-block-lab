// @ts-check
import {FORMAT} from './classroom-config.js';
/** @type {Set<string>|null} */ let knownTypes=null;
/** @param {Iterable<string>} types */
export function setProjectTypes(types){knownTypes=new Set(types);}
/** @param {import('../types/project-contracts.js').Project} p */
export function validateProject(p){
 if(p?.format!==FORMAT||p.version!==1||!Array.isArray(p.workspace?.blocks?.blocks))throw Error('このアプリで保存した作品ファイルを選んでください。');
 let count=0;const ids=new Set();
 /** @param {import('../types/project-contracts.js').SerializedBlock} b @param {number} depth */
 function visit(b,depth=0){
  if(!b||typeof b!=='object'||typeof b.type!=='string'||(knownTypes&&!knownTypes.has(b.type)))throw Error('未対応のブロックがあります。元の作品は変更していません。');
  if(++count>1000||depth>200)throw Error('作品のブロック数・入れ子を確認してください。');
  if(b.id){if(ids.has(b.id))throw Error('ブロックのIDが重複しています。');ids.add(b.id);}
  for(const input of Object.values(b.inputs??{}))for(const kind of ['block','shadow'])if(input[kind])visit(input[kind],depth+1);
  if(b.next?.block)visit(b.next.block,depth);
 }
 for(const b of p.workspace.blocks.blocks)visit(b);
 if(new TextEncoder().encode(JSON.stringify(p)).length>2*1024*1024)throw Error('作品は2MiB以内にしてください。');
 return p;
}
