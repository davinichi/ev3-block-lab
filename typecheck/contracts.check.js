// @ts-check
// Compile-time contract cases only. Never executed or included in the public app.
import {createProjectHistory,installProjectHistory} from '../dist/project-history.js';
/** @type {import('../types/project-contracts.js').Project} */
const project={format:"ev3-block-lab",version:1,name:'Legacy work',workspace:{blocks:{languageVersion:0,blocks:[{type:'ev3_start'}]}},appVersion:'legacy'};
const history=createProjectHistory({storage:localStorage,now:()=>123});
history.beforeReplace(project,'Before opening another work');history.baseline(project,false);history.checkpoint(project);history.clear(null);
// Optional provenance and existing extension data are preserved by the contract.
history.checkpoint({...project,importedFrom:{format:'legacy'},mergedFrom:['other'],customExtension:{retained:true}});
// @ts-expect-error A project version is a numeric literal, never a string.
history.checkpoint({...project,version:'1'});
// @ts-expect-error Blockly's block collection must remain an array.
history.checkpoint({...project,workspace:{blocks:{blocks:'lost blocks'}}});
// @ts-expect-error A project from a different app is not this app's saved format.
history.checkpoint({...project,format:'another-app'});
// @ts-expect-error History removal requires an entry identifier.
history.remove(123);
// @ts-expect-error Clearing history requires its stored text or null, not a checkbox value.
history.clear(true);
// @ts-expect-error Storage reads must return saved text or null.
createProjectHistory({storage:{getItem:()=>false,setItem(){},removeItem(){}}});
// @ts-expect-error The history clock is expressed in numeric milliseconds.
createProjectHistory({storage:localStorage,now:()=>new Date()});
// @ts-expect-error UI restoration must receive a project, not a filename callback.
installProjectHistory({document,storage:localStorage,getProject:()=>project,applyProject:(filename)=>filename.toUpperCase(),download(){},notify(){}});
/** @type {import('../types/project-contracts.js').ConnectionState} */
const state={connected:true,busy:false,displayName:'Hub'};
// @ts-expect-error The connected state must be a boolean.
state.connected='connected';
import {EV3Connection} from '../dist/ev3.js';
const connection=new EV3Connection((text,detail)=>text.toUpperCase(),connected=>connected.valueOf());
connection.connect('usb');connection.request(1,[2,3],1000);connection.transfer(new Uint8Array(),'Test.rbf',n=>n.toFixed(0));
// @ts-expect-error Only supported transport names are accepted.
connection.connect('wifi');
// @ts-expect-error Command types are numeric.
connection.request('direct',[]);
// @ts-expect-error Payload elements must be numeric bytes.
connection.request(1,['bad byte']);
// @ts-expect-error Transfer data must be a binary buffer.
connection.transfer('program','Test.rbf',()=>{});
// @ts-expect-error Progress callbacks receive a number.
connection.transfer(new Uint8Array(),'Test.rbf',progress=>progress.toUpperCase());
// @ts-expect-error Connected callbacks receive a boolean.
new EV3Connection(()=>{},connected=>connected.toUpperCase());
