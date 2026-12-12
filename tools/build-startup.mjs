// Type checking is a development check; no JavaScript is emitted.
await import('./typecheck.mjs');
import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(fileURLToPath(new URL('..',import.meta.url))),dist=path.join(root,'dist');
const desktop=process.argv.includes('--desktop'),label=desktop||JSON.parse(await readFile(path.join(root,'package.json'),'utf8')).version.includes('ev3rt')?'EBL-RT':'EBL';
const htmlSource=await readFile(path.join(root,'tools/index.template.html'),'utf8'),template=await readFile(path.join(root,'tools/startup-template.js'),'utf8');
const entries=[];
for(const m of htmlSource.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g))entries.push({kind:'style',name:m[1].split('?')[0]});
for(const m of htmlSource.matchAll(/<script\b([^>]*?)src="([^"]+)"[^>]*><\/script>/g))entries.push({kind:m[1].includes('module')?'module':'script',name:m[2].split('?')[0]});
if(!entries.some(e=>e.name==='i18n-bootstrap.js'))throw Error('Missing app bootstrap');
const content=new Map();
async function collect(dir,prefix=''){for(const e of (await readdir(dir,{withFileTypes:true})).sort((a,b)=>a.name<b.name?-1:1)){
 const name=prefix+e.name;if(e.isDirectory()){if(name==='vendor'||prefix.startsWith('vendor/'))await collect(path.join(dir,e.name),name+'/');}
 else if(name.endsWith('.js')||name.endsWith('.css')||name.startsWith('vendor/')){
  let data=await readFile(path.join(dir,e.name));if(name.endsWith('.js')&&!name.startsWith('vendor/'))data=Buffer.from(data.toString().replace(/((?:from\s*|import\s*|import\(\s*)['"]\.\.?\/[^'"?]+)\?[^'"]+(['"])/g,'$1$2'));
  content.set(name,data);
 }
}}
await collect(dist);
const h=createHash('sha256').update(template);for(const [name,data] of content)h.update(name+'\0').update(data);const release=h.digest('hex').slice(0,24),base='assets/'+release+'/';
for(const [name,data] of content){await mkdir(path.dirname(path.join(dist,base,name)),{recursive:true});await writeFile(path.join(dist,base,name),data);}
const integrity=data=>'sha384-'+createHash('sha384').update(data).digest('base64');
const config={release,label,desktop,api:'EBLStartup',storageKey:'ev3-block-lab-v1',recoveryFile:'EBL-recovery.ev3lab',reloadKey:'_ebl_reload',manifest:'release.json',required:desktop?['app','desktop']:['app'],entries:entries.map(e=>({kind:e.kind,url:base+e.name,integrity:integrity(content.get(e.name)),label:e.kind==='style'?'画面の準備':e.kind==='module'?'プログラムの読み込み':'ブロックの準備（'+e.name.split('/').pop()+'）',labelEn:e.kind==='style'?'Preparing the screen':e.kind==='module'?'Loading the program':'Preparing blocks ('+e.name.split('/').pop()+')'}))};
const bootstrap=template.replace('__LAB_STARTUP_CONFIG__',JSON.stringify(config));
const notice=`<section id="startupNotice" role="status" aria-live="polite"><strong id="startupTitle">${label}を準備しています</strong><p id="startupText">プログラムを読み込んでいます。少し待ってください。</p><div id="startupActions" hidden><button id="startupReload" type="button">再読み込み</button> <button id="startupBackup" type="button">自動保存の作品を取り出す</button></div><noscript>JavaScriptを有効にしてください。</noscript></section>`;
let html=htmlSource.replace(/<link\b[^>]*rel="stylesheet"[^>]*>/g,'').replace(/<script\b[^>]*src=[\s\S]*?<\/script>/g,'');
html=html.replace('<div class="editor-toolbar">',notice+'<div class="editor-toolbar">').replace('</head>',`<style>#startupNotice{flex:none;padding:.6rem 1rem;background:#eef8f7;color:#243b47;border-bottom:2px solid #126c67;font:600 16px/1.6 sans-serif}#startupNotice p{margin:.15rem 0}#startupNotice[hidden],#startupActions[hidden]{display:none}#startupNotice[data-state=error]{border-color:#b32929;background:#fff4f3}#startupNotice button{font:inherit;padding:.35rem .75rem;background:white;color:#126c67;border:2px solid #126c67;border-radius:6px;cursor:pointer}</style></head>`).replace('</body>','<script>'+bootstrap+'</script></body>');
await writeFile(path.join(dist,'index.html'),html);
await writeFile(path.join(dist,'release.json'),JSON.stringify({release,files:[...content.keys()]},null,2)+'\n');
if(desktop){const mainFile=path.join(root,'main.mjs');let main=await readFile(mainFile,'utf8');const hash=createHash('sha256').update(bootstrap).digest('base64');main=main.replace(/script-src 'self'(?: 'sha256-[^']+')?/g,"script-src 'self' 'sha256-"+hash+"'");await writeFile(mainFile,main);}
console.log(label+(desktop?' Windows':' Web')+' startup release '+release);
