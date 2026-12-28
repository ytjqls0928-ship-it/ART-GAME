const expand=document.createElement('button');
expand.id='expand';expand.textContent='⛶ 전체화면';document.body.append(expand);
const shortcuts=document.createElement('div');shortcuts.id='shortcuts';
for(const id of ['practice','ranked','visit','atlasOpen','ranking','avatar','help']){
 const btn=document.createElement('button');btn.textContent=document.getElementById(id).ariaLabel||document.getElementById(id).textContent;btn.onclick=()=>document.getElementById(id).click();shortcuts.append(btn)
}
hall.append(shortcuts);

// The mobile shell owns the viewport, including when the game is rotated in CSS.
(()=>{
 const frame=window.frameElement?.title==='미토체스'?window.frameElement:null;
 const host=frame?parent:window;
 const doc=host.document;
 const portrait=host.matchMedia('(orientation:portrait)');
 const installed=host.navigator.standalone||host.matchMedia('(display-mode:standalone)').matches||
   host.matchMedia('(display-mode:fullscreen)').matches&&!doc.fullscreenElement;
 const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||
   (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const help=$('#screenHelp');
 const full=()=>doc.fullscreenElement||doc.webkitFullscreenElement;
 const canEnter=doc.fullscreenEnabled||doc.webkitFullscreenEnabled;
 const orientation=host.screen.orientation;
 let locked=false;

 if(frame){
  const board=$('#board');
  function layout(){
   const angle=host.orientation??orientation?.angle;
   const active=!board.hidden&&!portrait.matches;
   doc.body.dataset.cutout=angle===90?'left':(angle===-90||angle===270)?'right':'unknown';
   doc.body.classList.toggle('arena',active);
   document.body.classList.toggle('mobileArena',active);
  }
  new MutationObserver(layout).observe(board,{attributes:true,attributeFilter:['hidden']});
  portrait.addEventListener('change',layout);
  host.addEventListener('orientationchange',layout);
  orientation?.addEventListener('change',layout);
  layout();
 }
 function update(){
  const vertical=frame&&portrait.matches;
  expand.hidden=installed&&!vertical;
  if(full())expand.textContent='화면 축소';
  else if(vertical&&frame.classList.contains('wide'))expand.textContent='↺ 세로';
  else if(vertical&&(installed||(!canEnter&&$('#intro').hidden)))expand.textContent='↻ 가로 모드';
  else expand.textContent='⛶ 전체화면';
 }
 function rotate(){
  frame.classList.toggle('wide');
  update();
 }
 function explain(){
  $('#appleSteps').hidden=!apple;
  $('#otherSteps').hidden=apple;
  $('#rotateOnly').hidden=!frame||!portrait.matches;
  help.showModal();
 }
 function release(){
  if(locked){orientation.unlock();locked=false}
  frame?.classList.remove('wide');
  update();
 }
 function exit(){
  if(full()){
   const close=doc.exitFullscreen||doc.webkitExitFullscreen;
   Promise.resolve(close.call(doc)).catch(update);
  }
  release();
 }
 async function enter(){
  const root=doc.documentElement;
  try{
   if(root.requestFullscreen)await root.requestFullscreen({navigationUI:'hide'});
   else if(root.webkitRequestFullscreen)await root.webkitRequestFullscreen();
   else return explain();
  }catch{return explain()}
  if(frame){
   frame.classList.add('wide');
   try{
    await orientation.lock('landscape');
    locked=true;
    if(!full())release();
   }catch{/* The portrait shell can still rotate the game. */}
  }
  update();
 }
 expand.onclick=()=>{
  if(full())exit();
  else if(frame&&portrait.matches&&(installed||frame.classList.contains('wide')||(!canEnter&&$('#intro').hidden)))rotate();
  else enter();
 };
 $('#rotateOnly').onclick=()=>{help.close();rotate()};
 $('#dismissScreen').onclick=()=>help.close();
 $('#leave').addEventListener('click',exit);
 $('#exit').addEventListener('click',()=>{if(saved===null)exit()},true);
 portrait.addEventListener('change',update);
 for(const event of ['fullscreenchange','webkitfullscreenchange']){
  doc.addEventListener(event,()=>full()?update():release());
 }
 if(installed)frame?.classList.add('wide');
 new MutationObserver(update).observe($('#intro'),{attributes:true,attributeFilter:['hidden']});
 update();
})();
