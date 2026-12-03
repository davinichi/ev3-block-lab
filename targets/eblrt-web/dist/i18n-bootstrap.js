import {installI18n} from './i18n.js?v=rt-c-view-20261202';
import {catalog} from './locale-en.js?v=wait-guide1';
let storage;try{storage=globalThis.localStorage;}catch{storage={getItem:()=>null,setItem:()=>{}};}
globalThis.EBLi18n=installI18n({Blockly,jaMessages:globalThis.EBLJapaneseMessages,enMessages:{...Blockly.Msg},catalog,document,storage,search:location.search});
await import('./app.js?v=wait-guide1');

await new Promise(resolve=>setTimeout(resolve,0));
globalThis.EBLStartup?.mark('app');
