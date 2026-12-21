const expand=document.createElement('button');
expand.id='expand';expand.textContent='⛶ 전체화면';document.body.append(expand);
expand.onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{if(window.top!==window.self)window.open(location.href,'_blank','noopener');else{expand.textContent='전체화면 미지원';setTimeout(()=>expand.textContent='⛶ 전체화면',2200)}}
};
document.onfullscreenchange=()=>expand.textContent=document.fullscreenElement?'화면 축소':'⛶ 전체화면';
const shortcuts=document.createElement('div');shortcuts.id='shortcuts';
for(const id of ['practice','ranked','visit','ranking','avatar','help']){
 const btn=document.createElement('button');btn.textContent=document.getElementById(id).ariaLabel||document.getElementById(id).textContent;btn.onclick=()=>document.getElementById(id).click();shortcuts.append(btn)
}
hall.append(shortcuts);

if(window.frameElement?.getAttribute('title')==='미토체스'){
 const frame=window.frameElement;
 const portrait=parent.matchMedia('(orientation:portrait)');
 function updateOrientation(){
   const wide=frame.classList.contains('wide');
   expand.textContent=portrait.matches?(wide?'↺ 세로':'↻ 가로 모드'):(parent.document.fullscreenElement?'축소':'⛶ 전체화면');
 }
 expand.onclick=async()=>{
   if(portrait.matches){
     frame.classList.toggle('wide');
     updateOrientation();
   }else{
     try{
       if(parent.document.fullscreenElement)await parent.document.exitFullscreen();
       else await parent.document.documentElement.requestFullscreen();
     }catch{expand.textContent='전체화면 미지원';setTimeout(updateOrientation,1800)}
   }
 };
 portrait.addEventListener('change',updateOrientation);
 parent.document.addEventListener('fullscreenchange',updateOrientation);
 updateOrientation();
}
