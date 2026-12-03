import {openBrickConfig,saveBrickName,validateBrickName} from './brick-name.js';

// RT用の名前はSDの起動設定。標準EV3のシリアル接続やPAN転送命令を送らない。
export function installBrickNameUI({document,platform=globalThis,isBusy,setBusy,translate=x=>x}){
 const $=id=>document.getElementById(id);let config=null,active=false;
 const message=(text,error=false)=>{$('brickNameStatus').textContent=translate(text);$('brickNameStatus').classList.toggle('error',error);};
 function refresh(){
  const blocked=active||isBusy(),supported=!!platform.showDirectoryPicker;
  let valid=false;try{validateBrickName($('newBrickName').value);valid=true;}catch{}
  $('chooseBrickSD').disabled=blocked||!supported;
  $('newBrickName').disabled=blocked||!config;
  $('saveBrickName').disabled=blocked||!config||!valid;
  $('closeBrickName').disabled=blocked;
 }
 async function operation(fn){
  if(active||isBusy())return;
  active=true;setBusy(true);refresh();
  try{await fn();}
  catch(error){
   config=null;$('currentBrickName').textContent='—';
   message(error.name==='AbortError'?'フォルダーの選択をキャンセルしました。':error.message,true);
  }finally{active=false;setBusy(false);refresh();}
 }
 $('openBrickName').onclick=()=>{
  $('fileMenu').open=false;
  if(!platform.showDirectoryPicker)message('このブラウザーではmicroSDの設定を保存できません。PCのChromeまたはEdgeで開いてください。',true);
  else if(!config)message('microSDをPCにつなぎ、フォルダーを選んでください。');
  refresh();$('brickNameDialog').showModal();
 };
 $('closeBrickName').onclick=()=>$('brickNameDialog').close();
 $('brickNameDialog').addEventListener('cancel',event=>{if(active||isBusy())event.preventDefault();});
 $('newBrickName').oninput=refresh;
 $('chooseBrickSD').onclick=()=>operation(async()=>{
  config=null;$('currentBrickName').textContent='—';$('newBrickName').value='';
  const directory=await platform.showDirectoryPicker({mode:'readwrite',id:'eblrt-brick-name'});
  config=await openBrickConfig(directory);
  $('currentBrickName').textContent=config.name;$('newBrickName').value=config.name;
  message(config.explicit?'設定ファイルの名前を読み取りました。新しい名前を入力してください。':'LocalNameがないため既定の名前を表示しています。新しい名前を入力してください。');
 });
 $('brickNameForm').onsubmit=event=>{
  event.preventDefault();if(!config)return;
  return operation(async()=>{
   message('バックアップを保存し、本体の名前を変更しています…');
   const result=await saveBrickName(config,$('newBrickName').value);
   $('currentBrickName').textContent=result.name;
   message(result.unchanged?'同じ名前のため設定は変更していません。反映済みかは本体を再起動して確認してください。':'設定を保存し、読み直して確認しました。microSDを安全に取り外し、EV3RTを再起動すると反映されます。');
  });
 };
 refresh();return {refresh};
}
