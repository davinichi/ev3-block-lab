// Embedded before imports. Recovery and startup never mutate saved project data.
(()=>{
 const config=__LAB_STARTUP_CONFIG__;
 let en=document.documentElement.lang==='en'||new URL(location.href).searchParams.get('lang')==='en';
 if(config.languageKey)try{en ||=localStorage.getItem(config.languageKey)==='en';}catch{}
 const $=id=>document.getElementById(id),panel=$('startupNotice'),status=$('startupText'),actions=$('startupActions'),title=$('startupTitle');
 const targets=[...document.querySelectorAll('header,.projectbar,.editor-toolbar,.toolbar,#blocklyDiv,#connectionPanel,footer,dialog')],oldInert=targets.map(n=>n.inert);targets.forEach(n=>n.inert=true);
 let failed=false,complete=false,loaded=false,stage=en?'Preparing the screen':'画面の準備',timeout,slow;
 const marks=new Set(),clearTimers=()=>{clearTimeout(timeout);clearTimeout(slow);};
 const phase=(ja,english)=>{if(failed||complete)return;stage=en?english:ja;status.textContent=stage+'…';};
 const fail=error=>{
  if(failed||complete)return;failed=true;clearTimers();panel.dataset.state='error';panel.setAttribute('role','alert');title.textContent=config.label+(en?' could not start':'を起動できませんでした');
  status.textContent=(en?'Stopped at: '+stage+'. ':'止まった段階：'+stage+'。')+(config.desktop?(en?'Reload the app. If needed, close it and apply the complete update again. Your original autosave has not been overwritten.':'再読み込みしてください。直らない場合はアプリを閉じ、更新用ファイル一式を適用し直してください。元の自動保存は上書きしていません。'):(en?'Check Wi-Fi and reload. If needed, press Ctrl + Shift + R. Your original autosave has not been overwritten.':'Wi-Fiを確認して再読み込みしてください。直らない場合は Ctrl＋Shift＋R。元の自動保存は上書きしていません。'));
  actions.hidden=false;console.error(config.label+' startup failed',stage,error);
 };
 async function checkUpdate(){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),5000);
  try{const response=await fetch(config.manifest,{cache:'no-store',signal:controller.signal});if(!response.ok)throw Error('Update check unavailable');const manifest=await response.json();if(typeof manifest.release!=='string')throw Error('Invalid update manifest');
   if(manifest.release!==config.release){panel.hidden=false;panel.dataset.state='update';title.textContent=config.label+(en?' update':'の更新');status.textContent=config.desktop?(en?'The bundled files have changed. Save your work and reload the app.':'同梱ファイルが更新されています。作品を保存してから再読み込みしてください。'):(en?'A newer version is available. Save your work, then reload.':'新しい版があります。作品を保存してから再読み込みしてください。');actions.hidden=false;$('startupBackup').hidden=true;}
  }catch(error){console.warn(config.label+' update check unavailable; the loaded version remains usable.',error);}finally{clearTimeout(timer);}
 }
 const finish=()=>{if(failed||complete||!loaded||!config.required.every(name=>marks.has(name)))return;complete=true;clearTimers();targets.forEach((n,i)=>n.inert=oldInert[i]);panel.hidden=true;void checkUpdate();};
 const mark=name=>{marks.add(name);finish();};
 window[config.api]={ready:()=>mark('app'),mark,fail,phase,get failed(){return failed;},get complete(){return complete;},media:config.media};
 title.textContent=config.label+(en?' is preparing':'を準備しています');$('startupReload').textContent=en?'Reload':'再読み込み';$('startupBackup').textContent=en?'Download autosave':'自動保存の作品を取り出す';
 $('startupReload').onclick=()=>{const url=new URL(location.href);url.searchParams.set(config.reloadKey,String(Date.now()));location.replace(url.href);};
 $('startupBackup').onclick=()=>{try{const raw=localStorage.getItem(config.storageKey);if(raw===null){alert(en?'No autosaved project was found.':'自動保存された作品がありません。');return;}const url=URL.createObjectURL(new Blob([raw],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=config.recoveryFile;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch{alert(en?'Could not read the autosave. Do not clear browser data.':'自動保存を読み取れません。ブラウザーの保存データは消さないでください。');}};
 window.addEventListener('error',event=>{if(!complete)fail(event.error??Error(event.message??'Resource failed'));},true);
 window.addEventListener('unhandledrejection',event=>{if(!complete)fail(event.reason);});
 slow=setTimeout(()=>{if(!failed&&!complete)status.textContent=(en?'Taking longer than usual: ':'準備に時間がかかっています：')+stage;},15000);
 timeout=setTimeout(()=>fail(Error('Startup timeout')),60000);
 const load=entry=>new Promise((resolve,reject)=>{
  const element=document.createElement(entry.kind==='style'?'link':'script');
  if(entry.kind==='style'){element.rel='stylesheet';element.href=entry.url;}else{element.src=entry.url;if(entry.kind==='module')element.type='module';else element.async=false;}
  element.integrity=entry.integrity;element.crossOrigin='anonymous';element.onload=resolve;element.onerror=()=>reject(Error('Could not load '+entry.url));document.head.append(element);
 });
 (async()=>{for(const entry of config.entries){if(failed)return;phase(entry.label,entry.labelEn);await load(entry);}loaded=true;if(config.desktop&&!marks.has('desktop'))phase('Windows用の初期設定','Preparing Windows integration');finish();})().catch(fail);
})();
