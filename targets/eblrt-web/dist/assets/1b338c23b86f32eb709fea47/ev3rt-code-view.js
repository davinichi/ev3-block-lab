// A read-only view of the exact source bundle used by EV3RT compilation.
export function installCCodeView({document=globalThis.document,workspace,getSource,resize=()=>{}}){
 if(document.body.dataset.target!=='ev3rt')return null;
 const $=id=>document.getElementById(id),editor=document.querySelector('.editor'),blockly=$('blocklyDiv');
 if(!editor||!blockly)return null;
 const button=document.createElement('button');button.id='toggleCCode';button.type='button';button.setAttribute('aria-controls','cCodePanel');button.setAttribute('aria-expanded','false');
 document.querySelector('.header-right').insertBefore(button,$('toggleConnectionPanel'));
 const layout=document.createElement('div');layout.className='c-view-layout';
 const blocks=document.createElement('div');blocks.className='c-view-blocks';
 blockly.before(layout);blocks.append(blockly);layout.append(blocks);
 const divider=document.createElement('div');divider.className='c-view-divider';divider.tabIndex=0;divider.setAttribute('role','separator');divider.setAttribute('aria-orientation','vertical');divider.setAttribute('aria-valuemin','35');divider.setAttribute('aria-valuemax','75');divider.hidden=true;
 const panel=document.createElement('section');panel.id='cCodePanel';panel.hidden=true;panel.className='c-view-panel';panel.setAttribute('aria-labelledby','cCodeTitle');
 panel.innerHTML='<div class="c-view-heading"><strong id="cCodeTitle"></strong><button id="closeCCode" type="button"></button></div><div class="c-view-files"><label for="cCodeFile" id="cCodeFileLabel"></label><select id="cCodeFile" data-user-content></select></div><p id="cCodeStatus" class="c-view-status" role="status"></p><pre id="cCodePre" tabindex="0" data-user-content><code id="cCodeText"></code></pre>';
 layout.append(divider,panel);
 let opened=false,bundle=null,selected='app.c',timer=0,share=45,dragging=null;
 const english=()=>document.documentElement.lang==='en';
 const text=(ja,en)=>english()?en:ja;
 function labels(){
  button.textContent=opened?text('Cコードを隠す','Hide C code'):text('Cコードを見る','View C code');
  $('cCodeTitle').textContent=text('生成されたCコード','Generated C code');
  $('closeCCode').textContent=text('閉じる','Close');
  $('cCodeFileLabel').textContent=text('ファイル','File');
  divider.setAttribute('aria-label',text('ブロックとCコードの表示幅','Width of blocks and C code'));
  $('cCodePre').setAttribute('aria-label',text('Cコード（読み取り専用）','C code (read only)'));
 }
 function setShare(value){share=Math.max(25,Math.min(65,value));layout.style.setProperty('--c-code-share',share+'%');divider.setAttribute('aria-valuenow',String(Math.round(100-share)));resize();}
 function responsive(){layout.classList.toggle('is-stacked',layout.clientWidth<760);resize();}
 function renderFile(){
  if(!bundle)return;
  const source=bundle.files[bundle.name+'/'+selected]??'';
  $('cCodeText').textContent=source;
  $('cCodeStatus').classList.remove('error');
  const lines=source.trimEnd().split('\n').length;
  $('cCodeStatus').textContent=text(`${lines}行 · ブロックの変更を自動反映 · 表示のみ`,`${lines} lines · Updates automatically · Read only`);
 }
 function refresh(){
  clearTimeout(timer);labels();if(!opened)return;
  try{
   bundle=getSource();
   const preferred=['app.c','ebl_myblocks.c','ebl_rt_runtime.c','ebl_myblocks.h','ebl_rt_runtime.h','app.h','app.cfg','Makefile.inc','CODE_GUIDE.txt'];
   const files=preferred.filter(f=>Object.hasOwn(bundle.files,bundle.name+'/'+f));
   if(!files.includes(selected))selected='app.c';
   $('cCodeFile').replaceChildren(...files.map(file=>{const option=document.createElement('option');option.value=file;option.textContent=file;return option;}));
   $('cCodeFile').value=selected;$('cCodeFile').disabled=false;renderFile();
  }catch(error){
   bundle=null;$('cCodeText').textContent='';$('cCodeFile').disabled=true;
   $('cCodeStatus').classList.add('error');
   $('cCodeStatus').textContent=text('Cコードを生成できません：','Cannot generate C code: ')+(globalThis.EBLi18n?.t(error.message)??error.message);
  }
 }
 function schedule(event){if(event?.isUiEvent)return;clearTimeout(timer);if(opened)timer=setTimeout(refresh,150);}
 function show(value){opened=value;panel.hidden=divider.hidden=!opened;layout.classList.toggle('has-code',opened);button.setAttribute('aria-expanded',String(opened));labels();if(opened)refresh();responsive();}
 button.addEventListener('click',()=>show(!opened));$('closeCCode').addEventListener('click',()=>{show(false);button.focus();});
 $('cCodeFile').addEventListener('change',()=>{selected=$('cCodeFile').value;renderFile();$('cCodePre').scrollTop=$('cCodePre').scrollLeft=0;});
 divider.addEventListener('keydown',event=>{
  const values={ArrowLeft:share+3,ArrowRight:share-3,Home:65,End:25};
  if(Object.hasOwn(values,event.key)){event.preventDefault();setShare(values[event.key]);}
 });
 divider.addEventListener('pointerdown',event=>{if(layout.clientWidth<760)return;event.preventDefault();dragging=event.pointerId;divider.setPointerCapture(event.pointerId);layout.classList.add('is-resizing');});
 divider.addEventListener('pointermove',event=>{if(dragging!==event.pointerId)return;const rect=layout.getBoundingClientRect();setShare((rect.right-event.clientX)/rect.width*100);});
 const release=()=>{dragging=null;layout.classList.remove('is-resizing');};
 divider.addEventListener('pointerup',release);divider.addEventListener('pointercancel',release);divider.addEventListener('lostpointercapture',release);
 workspace.addChangeListener(schedule);
 for(const id of ['programName',...'ABCD'].map(x=>x.length===1?'ev3rtMotor'+x:x))$(id)?.addEventListener('input',schedule);
 $('uiLanguage')?.addEventListener('change',()=>setTimeout(refresh,0));
 new ResizeObserver(responsive).observe(layout);
 setShare(45);labels();return {refresh,show};
}
