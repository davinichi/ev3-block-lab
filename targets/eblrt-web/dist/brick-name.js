// EV3RTは標準EV3のCOM_SETではなく、SD上の起動設定からBluetooth名を取得する。
// [Bluetooth] LocalNameだけを変更し、PINやネットワーク設定・コメントを保持する。
const configFile='rc.conf.ini';
const maxBytes=65536;
export function validateBrickName(name){
 if(typeof name!=='string'||!/^[A-Za-z0-9_-]{1,12}$/.test(name))throw Error('本体の名前は半角英数字・「-」「_」で1〜12文字にしてください。');
 return name;
}
function parse(text){
 if(typeof text!=='string'||text.includes('\0'))throw Error('EV3RTの設定ファイルを確認してください。');
 const bom=text.startsWith('\ufeff')?'\ufeff':'',body=text.slice(bom.length);
 const lines=[...body.matchAll(/[^\r\n]*(?:\r\n|\n|\r|$)/g)].map(m=>m[0]).filter(Boolean);
 let section=false,sections=0,key=-1,end=lines.length,value=null;
 for(let i=0;i<lines.length;i++){
  const line=lines[i].replace(/[\r\n]+$/,'');
  const header=line.match(/^\s*\[([^\]]+)\]\s*(?:[;#].*)?$/);
  if(header){
   if(section)end=i;
   section=header[1].trim().toLowerCase()==='bluetooth';
   if(section&&++sections>1)throw Error('Bluetooth設定が重複しています。設定ファイルを確認してください。');
  }else if(section){
   const match=line.match(/^\s*LocalName\s*=(.*)$/i);
   if(match){
    if(key!==-1)throw Error('LocalNameが重複しています。設定ファイルを確認してください。');
    key=i;value=match[1].replace(/[ \t]+[;#].*$/,'').trim();
    if(value.length>1&&/^(["']).*\1$/.test(value))value=value.slice(1,-1);
   }
  }
 }
 return {bom,lines,key,end,sections,name:value??'Mindstorms EV3',explicit:value!==null};
}
export function readBrickName(text){const {name,explicit}=parse(text);return {name,explicit};}
export function changeBrickName(text,name){
 validateBrickName(name);
 const p=parse(text),newline=text.match(/\r\n|\n|\r/)?.[0]??'\r\n';
 if(p.key>=0){
  const line=p.lines[p.key],eol=line.match(/[\r\n]+$/)?.[0]??'';
  const match=line.slice(0,line.length-eol.length).match(/^(\s*LocalName\s*=\s*)(.*)$/i);
  const suffix=match[2].match(/[ \t]+[;#].*$/)?.[0]??match[2].match(/[ \t]*$/)[0];
  p.lines[p.key]=match[1]+name+suffix+eol;
 }else if(p.sections){
  if(p.end>0&&!/[\r\n]$/.test(p.lines[p.end-1]))p.lines[p.end-1]+=newline;
  p.lines.splice(p.end,0,'LocalName='+name+newline);
 }else{
  if(p.lines.length&&!/[\r\n]$/.test(p.lines.at(-1)))p.lines[p.lines.length-1]+=newline;
  p.lines.push('[Bluetooth]'+newline,'LocalName='+name+newline);
 }
 return p.bom+p.lines.join('');
}
async function readConfig(handle){
 const file=await handle.getFile();if(file.size>maxBytes)throw Error('設定ファイルが大きすぎます。ev3rt/etc/rc.conf.iniを選んでください。');
 const bytes=new Uint8Array(await file.arrayBuffer());
 // BOMも保持するため、デコーダーによる自動削除を無効化する。
 let text;try{text=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes);}
 catch{throw Error('設定ファイルをUTF-8として読み取れません。元の設定を確認してください。');}
 return {bytes,text,...readBrickName(text)};
}
export async function openBrickConfig(directory){
 let ev3rt;
 try{ev3rt=directory.name==='ev3rt'?directory:await directory.getDirectoryHandle('ev3rt');}
 catch{throw Error('microSDのルート、またはev3rtフォルダーを選んでください。');}
 let folder,handle;
 try{folder=await ev3rt.getDirectoryHandle('etc');handle=await folder.getFileHandle(configFile);}
 catch{throw Error('ev3rt/etc/rc.conf.iniが見つかりません。EV3RTのmicroSDを選んでください。');}
 return {folder,handle,...await readConfig(handle)};
}
const equal=(a,b)=>a.length===b.length&&a.every((n,i)=>n===b[i]);
async function writeFile(handle,bytes){
 const writer=await handle.createWritable();
 try{await writer.write(bytes);await writer.close();}catch(error){try{await writer.abort();}catch{}throw error;}
}
export async function saveBrickName(config,name){
 validateBrickName(name);
 const original=await readConfig(config.handle);
 if(!equal(original.bytes,config.bytes))throw Error('設定ファイルが変更されています。microSDを選び直してください。');
 if(original.name===name)return {name,unchanged:true,backup:null};
 const updated=changeBrickName(original.text,name),bytes=new TextEncoder().encode(updated);
 if(bytes.length>maxBytes)throw Error('変更後の設定ファイルが大きすぎます。');
 // 既存バックアップを上書きしない名前を探し、原本を保存・照合してから変更する。
 let backup,backupHandle;
 for(let i=1;i<=1000;i++){
  const candidate=configFile+'.eblrt-backup-'+i;
  try{await config.folder.getFileHandle(candidate);continue;}
  catch(error){if(error.name!=='NotFoundError')throw error;}
  backup=candidate;backupHandle=await config.folder.getFileHandle(candidate,{create:true});break;
 }
 if(!backupHandle)throw Error('バックアップの保存先を確保できませんでした。');
 await writeFile(backupHandle,original.bytes);
 const backupBytes=new Uint8Array(await (await backupHandle.getFile()).arrayBuffer());
 if(!equal(original.bytes,backupBytes))throw Error('バックアップの照合に失敗したため、名前は変更していません。');
 // バックアップ保存中の外部編集も上書きしない。
 if(!equal((await readConfig(config.handle)).bytes,original.bytes))throw Error('設定ファイルが変更されています。microSDを選び直してください。');
 try{
  await writeFile(config.handle,bytes);
  const result=await readConfig(config.handle);
  if(!equal(result.bytes,bytes)||result.name!==name)throw Error('保存した内容が一致しません。');
  Object.assign(config,result);
 }catch(error){throw Error('保存後の確認に失敗しました。バックアップを残しています。設定ファイルを確認してください。'+error.message);}
 return {name,unchanged:false,backup};
}
