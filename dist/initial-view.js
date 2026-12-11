// Use the same initial view for samples, files, history and startup restoration.
// Run after layout settles; never move blocks or write project data.
export function createInitialView({workspace,resize,schedule=callback=>requestAnimationFrame(callback)}){
 let generation=0;
 return (blockOnly=true)=>{
  const request=++generation;
  schedule(()=>schedule(()=>{
   if(request!==generation||workspace.isDisposed?.())return;
   resize();
   const start=workspace.getTopBlocks(true).find(block=>block.type==='ev3_start');
   if(start){workspace.setScale(.85);workspace.centerOnBlock(start.id,blockOnly);}
   else workspace.zoomToFit();
  }));
 };
}

// Intercept the rendered reset control rather than Blockly private fields.
// Keep plus/minus and the separate zoom-to-fit button unchanged.
export function installStartViewControl({container,showStart}){
 const control=container.querySelector('.blocklyZoomReset');
 if(!control)throw Error('Start view control is missing');
 const label='スタートを中央に表示';
 control.setAttribute('aria-label',label);
 const title=container.ownerDocument.createElementNS('http://www.w3.org/2000/svg','title');
 title.textContent=label;control.append(title);
 function activate(event){
  if(!control.contains(event.target))return;
  if(event.type==='keydown'&&event.key!=='Enter'&&event.key!==' ')return;
  if(event.type!=='keydown'&&event.button>0)return;
  event.preventDefault();event.stopImmediatePropagation();
  showStart();
 }
 for(const type of ['pointerdown','mousedown','click'])container.addEventListener(type,activate,true);
 container.addEventListener('keydown',activate,true);
}
