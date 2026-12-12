// @ts-check
/** @typedef {import('../types/project-contracts.js').Project} Project */
/** @typedef {import('../types/project-contracts.js').HistoryState} HistoryState */
/** @typedef {import('../types/project-contracts.js').HistoryEntry} HistoryEntry */
/** @typedef {import('../types/project-contracts.js').HistoryOptions} HistoryOptions */
/** @typedef {import('../types/project-contracts.js').HistoryUIOptions} HistoryUIOptions */
/** @typedef {import('../types/project-contracts.js').ReplacementOptions} ReplacementOptions */
/** @typedef {import('../types/project-contracts.js').Permission} Permission */
/** @typedef {import('../types/project-contracts.js').PendingReplacement} PendingReplacement */
/** @typedef {import('../types/project-contracts.js').HistoryElements} HistoryElements */
// Local recovery copies use a separate key; the existing autosave is unchanged.
export const HISTORY_KEY='ev3-block-lab-history-v1';
/** @template T @param {T} value @returns {T} */
const clone=value=>JSON.parse(JSON.stringify(value));
/** @param {Partial<Project>} p @returns {string} */
const signature=p=>JSON.stringify({name:p.name,programName:p.programName,ev3ProjectName:p.ev3ProjectName,projectName:p.projectName,pairMode:p.pairMode,workspace:p.workspace,importedFrom:p.importedFrom,mergedFrom:p.mergedFrom});
/** @param {HistoryOptions} options */
export function createProjectHistory({storage,now=()=>Date.now()}){
 /** @returns {HistoryState} */
 function read(){
  const raw=storage.getItem(HISTORY_KEY);if(!raw)return {version:1,entries:[],previous:null,baseline:null};
  /** @type {HistoryState} */
  const state=JSON.parse(raw);
  if(state.version!==1||!Array.isArray(state.entries)||state.entries.some(e=>!e.project||typeof e.id!=='string'))throw Error('作品の履歴を読み取れません。「保存」で今の作品をファイルに残してください。');
  return state;
 }
 /** @param {HistoryState} s */
 const write=s=>storage.setItem(HISTORY_KEY,JSON.stringify(s));
 /** @param {Project} project @param {string} reason @param {HistoryEntry['kind']} kind @returns {HistoryEntry} */
 function entry(project,reason,kind){return {id:String(now())+'-'+Math.random().toString(36).slice(2),at:now(),reason,kind,project:clone(project)};}
 /** @param {HistoryState} s @param {HistoryEntry} e */
 function add(s,e){
  const sig=signature(e.project);s.entries=s.entries.filter(x=>x.kind!==e.kind||signature(x.project)!==sig);
  s.entries.unshift(e);
  // Sample browsing cannot push out recovery copies of pupils' work.
  for(const kind of ['replacement','checkpoint']){let n=0;s.entries=s.entries.filter(x=>x.kind!==kind||++n<=10);}
 }
 return {
  list(){return clone(read().entries);},
  previous(){return clone(read().previous);},
  /** @param {string} id */
  remove(id){
   const s=read();if(!s.entries.some(e=>e.id===id))throw Error('この履歴は既に変更されています。履歴を開き直してください。');
   s.entries=s.entries.filter(e=>e.id!==id);
   if(s.previous?.id===id)s.previous=s.entries.find(e=>e.kind==='replacement')??null;
   write(s);
  },
  /** @param {string|null} expected */
  clear(expected){
   if(storage.getItem(HISTORY_KEY)!==expected)throw Error('履歴が変わりました。もう一度確認してください。');
   storage.removeItem(HISTORY_KEY);
  },
  /** @param {Project} project @param {string} reason */
  beforeReplace(project,reason){
   const s=read();if(signature(project)===s.baseline)return;
   const e=entry(project,reason,'replacement');s.previous=e;add(s,e);write(s);
  },
  /** @param {Project} project @param {boolean} isTemplate */
  baseline(project,isTemplate){const s=read();s.baseline=isTemplate?signature(project):null;write(s);},
  /** @param {Project} project */
  checkpoint(project){
   const s=read();if(signature(project)===s.baseline)return;
   const last=s.entries.find(e=>e.kind==='checkpoint');
   if(last&&(now()-last.at<60000||signature(last.project)===signature(project)))return;
   add(s,entry(project,'編集中の自動退避','checkpoint'));write(s);
  }
 };
}

/** @param {HistoryUIOptions} options */
export function installProjectHistory({document,storage,getProject,applyProject,download,notify}){
 const history=createProjectHistory({storage}),back=/** @type {HTMLButtonElement} */ (document.getElementById('restorePrevious')),open=/** @type {HTMLButtonElement} */ (document.getElementById('openHistory')),dialog=/** @type {HTMLDialogElement} */ (document.getElementById('historyDialog')),list=/** @type {HTMLElement} */ (document.getElementById('historyList')),message=/** @type {HTMLElement} */ (document.getElementById('historyMessage'));
 const fail=e=>notify(e.message||'作品を退避できません。「保存」でファイルに残してからやり直してください。',true,'save');
 // A download request alone does not prove that a file was saved. Require the
 // user to confirm it, and bind the exception to this exact replacement only.
 const recovery=document.createElement('dialog');recovery.id='replacementRecoveryDialog';recovery.setAttribute('aria-labelledby','replacementRecoveryTitle');
 recovery.innerHTML='<h2 id="replacementRecoveryTitle">作品を自動退避できませんでした</h2><p>現在の作品は置き換えていません。まず作品ファイルを保存し、端末に保存できたことを確認してください。</p><button id="replacementSave" type="button">現在の作品をファイルに保存</button><p id="replacementSaveStatus" role="status"></p><label><input id="replacementSaved" type="checkbox" disabled>ダウンロードした作品ファイルが端末に保存されていることを確認しました</label><p>ダウンロードの開始だけでは保存完了を確認できません。保存先でファイルを確認してください。履歴や自動保存が残らない場合があります。</p><div class="replacement-actions"><button id="replacementCancel" type="button">キャンセル</button><button id="replacementContinue" type="button" disabled>退避せずに置き換える</button></div>';
 document.body.append(recovery);
 /** @type {<K extends keyof HistoryElements>(id: K) => HistoryElements[K]} */
 const q=id=>/** @type {HistoryElements[typeof id]} */ (document.getElementById(id)),saved=q('replacementSaved'),next=q('replacementContinue'),status=q('replacementSaveStatus');
 let pending=/** @type {PendingReplacement|null} */ (null),permit=/** @type {Permission|null} */ (null);
 function reset(){pending=null;permit=null;saved.checked=false;saved.disabled=true;next.disabled=true;}
 function unchanged(){return pending&&signature(getProject())===/** @type {PendingReplacement} */ (pending).currentSignature;}
 function stale(){status.textContent='現在の作品が変わりました。キャンセルして、置き換え操作をやり直してください。';saved.checked=false;saved.disabled=true;next.disabled=true;}
 q('replacementCancel').onclick=()=>{reset();recovery.close();};recovery.addEventListener('cancel',reset);
 q('replacementSave').onclick=()=>{
  if(!unchanged()){stale();return;}
  saved.checked=false;saved.disabled=true;next.disabled=true;
  try{download(JSON.stringify(/** @type {PendingReplacement} */ (pending).current,null,2),(/** @type {PendingReplacement} */ (pending).current.name||'作品').replace(/[<>:"/\\|?*\x00-\x1f]/g,'_')+'-before-replace.ev3lab');/** @type {PendingReplacement} */ (pending).downloaded=true;saved.disabled=false;status.textContent='ダウンロードを開始しました。保存先で作品ファイルを確認してください。';}
  catch(e){/** @type {PendingReplacement} */ (pending).downloaded=false;status.textContent='ファイルの保存を開始できませんでした。置き換えは行っていません。';}
 };
 saved.onchange=()=>{if(!unchanged()){stale();return;}next.disabled=!(/** @type {PendingReplacement} */ (pending).downloaded&&saved.checked);};
 next.onclick=async()=>{
  if(!unchanged()){stale();return;}
  if(!/** @type {PendingReplacement} */ (pending).downloaded||!saved.checked)return;
  const request=/** @type {PendingReplacement} */ (pending),token={currentSignature:request.currentSignature,targetSignature:request.targetSignature};permit=token;pending=null;recovery.close();
  try{await request.retry(token);if(dialog.open)dialog.close();notify('ファイル保存の確認後、退避せずに作品を置き換えました。');}
  catch(e){fail(e);}finally{reset();}
 };
 function sync(){try{back.disabled=!history.previous();}catch{back.disabled=true;}}
 const manage=document.createElement('button');manage.type='button';manage.textContent='作品の履歴を整理';manage.onclick=()=>{reset();recovery.close();open.click();};recovery.insertBefore(manage,q('replacementSave'));
 const deleteDialog=document.createElement('dialog');deleteDialog.id='historyDeleteDialog';deleteDialog.setAttribute('aria-labelledby','historyDeleteTitle');
 deleteDialog.innerHTML='<h2 id="historyDeleteTitle">履歴を削除しますか</h2><p id="historyDeleteTarget"></p><p>削除した履歴は元に戻せません。必要な作品は先に「ファイルに保存」で残してください。現在編集中の作品と最新の自動保存は削除しません。</p><button id="historyDeleteCancel" type="button">キャンセル</button><button id="historyDeleteConfirm" type="button">削除する</button>';
 document.body.append(deleteDialog);/** @type {{id?:string,raw?:string|null}|null} */ let deletion=null;
 const clearButton=document.createElement('button');clearButton.type='button';clearButton.id='clearHistory';clearButton.textContent='すべての履歴を削除';dialog.append(clearButton);
 /** @param {HistoryEntry|null} e */
 function askDelete(e){
  deletion=e?{id:e.id}:{raw:storage.getItem(HISTORY_KEY)};
  q('historyDeleteTarget').textContent=e?(e.project.name||'名前のない作品')+' · '+new Date(e.at).toLocaleString():'すべての退避履歴を削除します。';deleteDialog.showModal();
 }
 clearButton.onclick=()=>{try{askDelete(null);}catch(e){fail(e);}};
 q('historyDeleteCancel').onclick=()=>{deletion=null;deleteDialog.close();};deleteDialog.addEventListener('cancel',()=>{deletion=null;});
 q('historyDeleteConfirm').onclick=()=>{
  if(!deletion)return;const request=deletion;deletion=null;
  try{if(request.id)history.remove(request.id);else history.clear(request.raw);deleteDialog.close();renderHistory();sync();notify('履歴を削除しました。現在の作品と自動保存は残しています。');}
  catch(e){deleteDialog.close();fail(e);}
 };
 /** @param {HistoryEntry} e */
 function restore(e){try{applyProject(clone(e.project));dialog.close();notify('前の作品を復元しました。');sync();}catch(error){fail(error);}}
 back.onclick=()=>{try{const e=history.previous();if(e)restore(e);}catch(e){fail(e);}};
 function renderHistory(){
  list.replaceChildren();message.textContent='履歴はこの端末・ブラウザー・サイト内に保存されます。大切な作品は「保存」でファイルにも残してください。';
  try{
   const entries=history.list();if(!entries.length)message.textContent='作品の履歴はまだありません。';
   for(const e of entries){
    const row=document.createElement('li'),title=document.createElement('strong'),detail=document.createElement('p'),buttons=document.createElement('div'),load=document.createElement('button'),save=document.createElement('button'),remove=document.createElement('button');
    title.textContent=e.project.name||'名前のない作品';detail.textContent=new Date(e.at).toLocaleString(document.documentElement.lang==='en'?'en-GB':'ja-JP')+' · '+e.reason;
    load.textContent='この作品に戻す';load.onclick=()=>restore(e);save.textContent='ファイルに保存';save.onclick=()=>download(JSON.stringify(e.project,null,2),(e.project.name||'作品').replace(/[<>:"/\\|?*\x00-\x1f]/g,'_')+'-recovery.ev3lab');
    remove.textContent='この履歴を削除';remove.onclick=()=>{try{askDelete(e);}catch(error){fail(error);}};
    buttons.append(load,save,remove);row.append(title,detail,buttons);list.append(row);
   }
  }catch(e){message.textContent=e.message;}
  try{clearButton.disabled=storage.getItem(HISTORY_KEY)===null;}catch{clearButton.disabled=true;}
 }
 open.onclick=()=>{renderHistory();dialog.showModal();};
 /** @type {HTMLButtonElement} */ (document.getElementById('closeHistory')).onclick=()=>dialog.close();sync();
 return {
  /** @param {Project} p @param {string} reason @param {ReplacementOptions} options */
  beforeReplace(p,reason,{target,retry,permission}={}){
   if(permission){
    if(permission!==permit||permission.currentSignature!==signature(p)||permission.targetSignature!==signature(/** @type {Partial<Project>} */ (target)))throw Error('作品の確認が無効になりました。置き換え操作をやり直してください。');
    permit=null;return;
   }
   try{history.beforeReplace(p,reason);sync();}catch(e){
    if(target&&retry){reset();pending={current:clone(p),currentSignature:signature(p),targetSignature:signature(/** @type {Partial<Project>} */ (target)),retry,downloaded:false};status.textContent='';recovery.showModal();}
    throw Error('作品を退避できないため、置き換えを中止しました。「保存」でファイルに残してください。',{cause:e});
   }
  },
  /** @param {Project} p @param {boolean} template */
  baseline(p,template){try{history.baseline(p,template);}catch(e){fail(e);}sync();},
  /** @param {Project} p */
  checkpoint(p){try{history.checkpoint(p);sync();}catch(e){fail(e);}}
 };
}
