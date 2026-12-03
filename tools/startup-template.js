// This dependency-free script is embedded in index.html, before loading the app.
// It never writes or clears project storage, including on retry or failure.
(()=>{
 const config=__SBL_STARTUP_CONFIG__, en=document.documentElement.lang==='en'||new URL(location.href).searchParams.get('lang')==='en';
 const panel=document.getElementById('startupNotice'),text=document.getElementById('startupText'),actions=document.getElementById('startupActions');
 const content=[...document.body.children].filter(n=>!['SCRIPT','STYLE'].includes(n.tagName)&&n!==panel);
 const inertBefore=content.map(n=>n.inert);content.forEach(n=>n.inert=true);
 let settled=false,failed=false,timer,complete=false,loaded=false;const marks=new Set();
 const fail=error=>{
  if(settled)return;settled=true;failed=true;clearTimeout(timer);
  console.error('Block Lab startup failed',error);
  document.getElementById('startupTitle').textContent=en?config.label+' could not start':config.label+'を起動できませんでした';
  panel.setAttribute('role','alert');panel.dataset.state='error';
  text.textContent=(config.desktop?(en?'Reload the app. If this continues, close it and apply the complete update again. Saved projects have not been replaced.':'再読み込みしてください。直らない場合はアプリを閉じ、更新用ファイル一式を適用し直してください。保存済みの作品は上書きしていません。'):(en?'Check Wi-Fi and reload. If this continues, press Ctrl + Shift + R. Saved projects have not been replaced.':'Wi-Fiを確認して再読み込みしてください。直らない場合は Ctrl＋Shift＋R を押してください。保存済みの作品は上書きしていません。'))+(error?.message?.includes('作品を復元')?(en?' The saved project could not be restored.':' 保存した作品を復元できませんでした。'):'');
  actions.hidden=false;
 };
 const ready=()=>{if(settled||!loaded||!config.required.every(n=>marks.has(n)))return;settled=true;complete=true;clearTimeout(timer);content.forEach((n,i)=>n.inert=inertBefore[i]);panel.hidden=true;};
 window.EBLStartup={mark(name){marks.add(name);ready();},fail,get failed(){return failed;},get complete(){return complete;}};
 document.getElementById('startupReload').onclick=()=>{const url=new URL(location.href);url.searchParams.set('_sbl_reload',String(Date.now()));location.replace(url.href);};
 document.getElementById('startupBackup').onclick=()=>{
  try{const raw=localStorage.getItem('ev3-block-lab-v1');if(raw===null){alert(en?'No autosaved project was found.':'自動保存された作品がありません。');return;}
   const url=URL.createObjectURL(new Blob([raw],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='EBL-recovery.ev3lab';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }catch{alert(en?'The autosaved project could not be read. Do not clear browser data.':'自動保存を読み取れませんでした。ブラウザーの保存データを消さないでください。');}
 };
 window.addEventListener('error',e=>{if(!settled)fail(e.error??Error(e.message??'Resource loading failed'));},true);
 window.addEventListener('unhandledrejection',e=>{if(!settled)fail(e.reason);});
 timer=setTimeout(()=>fail(Error('Startup timeout')),30000);
 const load=entry=>new Promise((resolve,reject)=>{
  const element=document.createElement(entry.kind==='style'?'link':'script');
  if(entry.kind==='style'){element.rel='stylesheet';element.href=entry.url;}else{element.src=entry.url;if(entry.kind==='module')element.type='module';else element.async=false;}
  element.integrity=entry.integrity;element.crossOrigin='anonymous';element.onload=resolve;element.onerror=()=>reject(Error('Could not load '+entry.url));document.head.append(element);
 });
 (async()=>{
  const manifest=await fetch(config.manifest,{cache:'no-store'});
  if(!manifest.ok||(await manifest.json()).release!==config.release)throw Error('Release check failed. Reload for the latest version.');
  // On an explicit retry refresh every module URL before starting, so imports
  // cannot reuse a failed cached response. This does not touch localStorage.
  if(new URL(location.href).searchParams.has('_sbl_reload')){
   await Promise.all(config.refresh.map(async entry=>{const response=await fetch(entry.url,{cache:'reload',integrity:entry.integrity});if(!response.ok)throw Error('Refresh failed '+entry.url);await response.arrayBuffer();}));
  }
  for(const entry of config.entries){if(failed)return;await load(entry);}
  loaded=true;ready();
  // Module load can precede completion of top-level await. The ready handshake
  // or watchdog, rather than the load event, decides startup completion.
 })().catch(fail);
})();
