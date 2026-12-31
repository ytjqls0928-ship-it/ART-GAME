// Music and effects. Everything here was synthesised for this game by mito-server/tools/score.py, effects.py and skillsound.py.
// The game never waits for sound: board.js calls Sound.play(name) and any failure stays silent.
window.Sound=(()=>{
 const files={music:'sound/music-v1.mp3',effects:'sound/fx-v2.mp3',skills:'sound/skill-v1.mp3'};
 // Start and length of each effect inside the single effects file, in seconds.
 const clips={arrive:[.15,2.3],step:[2.6,.2],place:[2.95,.42],kill:[3.5,1.5],star2:[5.15,1.6],star3:[6.9,1.55],xp:[8.6,.8],roll:[9.55,.62],cheer:[10.3,1.7],unlock:[12.15,1.35]};
 // The same for the personal skills. skillfx.js says which artist sounds how.
 const skillClips={shield:[.1,.85],slash:[1.05,.62],bell:[1.75,.98],wind:[2.85,.85],steam:[3.8,.95],hush:[4.85,.62],boom:[5.55,.95],slam:[6.6,.85],bang:[7.55,.62],pistol:[8.25,.5],rifle:[8.85,.68],bow:[9.65,.6],chime:[10.35,.98],choir:[11.45,1],stone:[12.55,.8],stairs:[13.45,.7],grain:[14.25,.72],water:[15.05,.8],wave:[15.95,.98],paint:[17.05,.55],fire:[17.7,.95],paper:[18.75,.55],brush:[19.4,.62],stamp:[20.1,.62],snip:[20.8,.5],shutter:[21.4,.52],machine:[22,.75],clock:[22.85,.98],glass:[23.95,.85],grid:[24.9,.62],note:[25.6,.85],dots:[26.55,.72],star:[27.35,1],zap:[28.45,.62],light:[29.15,.95],drop:[30.2,.78],drum:[31.1,.85],grand:[32.05,1.35]};
 const gain={arrive:.9,step:.3,place:.7,kill:.75,star2:.8,star3:.95,xp:.75,roll:.7,cheer:.75,unlock:.8};
 const apart={step:.1,kill:.07,skill:.09,grand:1.2}; // Shortest pause between two of the same effect.
 const loop={from:.1,length:80}; // The file repeats its edges, so any point works as the joint.
 const names=['끔','작게','보통','크게'],levels={music:[0,.16,.32,.55],effects:[0,.3,.6,1]};
 const store='mitochess.sound',choice={music:2,effects:2};
 try{
  const saved=JSON.parse(localStorage.getItem(store));
  for(const k in choice)if(names[saved?.[k]])choice[k]=saved[k]
 }catch{}
 const board=document.querySelector('#board'),last={};
 let ctx=null,out={},song=null,voices=0,skills=0;
 const buffers={},loading={};
 const playing=()=>!board.hidden&&!document.hidden;
 function decode(data){
  const run=c=>new Promise((ok,no)=>{const p=c.decodeAudioData(data.slice(0),ok,no);p?.catch?.(no)});
  // The music is stored at 24 kHz. Decoding at that rate halves its memory on student tablets.
  try{return run(new (window.OfflineAudioContext||webkitOfflineAudioContext)(2,1,24000)).catch(()=>run(ctx))}catch{return run(ctx)}
 }
 function load(kind){
  if(buffers[kind]||loading[kind]||!choice[kind==='music'?kind:'effects'])return loading[kind];
  return loading[kind]=fetch(files[kind]).then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()})
   .then(data=>kind==='music'?decode(data):new Promise((ok,no)=>{const p=ctx.decodeAudioData(data,ok,no);p?.catch?.(no)}))
   .then(b=>{buffers[kind]=b;if(kind==='music')music()}).catch(()=>{}).finally(()=>{loading[kind]=null})
 }
 function music(){
  const on=ctx&&choice.music&&!board.hidden;
  if(!on){
   if(!song)return;
   const old=song;song=null;
   out.music.gain.cancelScheduledValues(ctx.currentTime);out.music.gain.setTargetAtTime(0,ctx.currentTime,.12);
   old.stop(ctx.currentTime+.7);return
  }
  if(!buffers.music)return load('music');
  const now=ctx.currentTime,level=levels.music[choice.music];
  out.music.gain.cancelScheduledValues(now);
  if(!song){
   song=ctx.createBufferSource();song.buffer=buffers.music;song.loop=true;
   song.loopStart=loop.from;song.loopEnd=loop.from+loop.length;
   song.connect(out.music);song.start(now,loop.from);
   out.music.gain.setValueAtTime(0,now);out.music.gain.setTargetAtTime(level,now,.8)
  }else out.music.gain.setTargetAtTime(level,now,.08)
 }
 function wake(){
  if(!ctx){
   if(!choice.music&&!choice.effects)return;
   const Context=window.AudioContext||window.webkitAudioContext;
   if(!Context)return;
   ctx=new Context();
   const limit=ctx.createDynamicsCompressor();
   limit.threshold.value=-9;limit.ratio.value=8;limit.connect(ctx.destination);
   for(const k in choice){out[k]=ctx.createGain();out[k].gain.value=k==='effects'?levels.effects[choice.effects]:0;out[k].connect(limit)}
  }
  if(ctx.state!=='running')ctx.resume()?.catch?.(()=>{});
  Promise.resolve(load('effects')).then(()=>load('skills'));if(!song)music()
 }
 // Browsers allow sound only after a tap. The tap that starts a game is enough.
 const starters='#practice,#ranked,#switchAI,#ghostYes';
 function tap(e){
  if(ctx?.state==='running'&&song)return;
  if(!board.hidden||e.target.closest?.(starters))try{wake()}catch{}
 }
 for(const type of ['touchend','click','keydown'])document.addEventListener(type,tap,{capture:true,passive:true});
 let rest=0;
 function follow(){
  clearTimeout(rest);
  if(!ctx)return;
  if(playing()){wake();return}
  music();
  // Leaving the game or the tab stops all audio work.
  if(document.hidden)ctx.suspend()?.catch?.(()=>{});
  else rest=setTimeout(()=>{if(board.hidden&&!document.querySelector('#queue')?.open)ctx.suspend()?.catch?.(()=>{})},900)
 }
 document.addEventListener('visibilitychange',follow);
 new MutationObserver(follow).observe(board,{attributes:true,attributeFilter:['hidden']});

 // skill: 1 for a quiet skill in the background, 2 for one with its own picture; only a few sound at a time.
 function play(name,{rate=1,skip=0,level=1,wait=0,skill=0}={}){
  try{
   const file=skill?'skills':'effects',clip=(skill?skillClips:clips)[name],key=skill&&name!=='grand'?'skill':name;
   if(!clip||!ctx||ctx.state!=='running'||!choice.effects||!buffers[file]||!playing())return false;
   const now=ctx.currentTime;
   if(now-(last[key]??-9)<(apart[key]??.04)||(skill?skills>=(skill>1?4:2):voices>=(name==='step'?6:12)))return false;
   last[key]=now;
   const [at,length]=clip,source=ctx.createBufferSource(),volume=ctx.createGain();
   source.buffer=buffers[file];source.playbackRate.value=rate;volume.gain.value=skill?level:gain[name]*level;
   source.connect(volume);volume.connect(out.effects);
   if(skill)skills++;else voices++;
   source.onended=()=>{if(skill)skills--;else voices--;volume.disconnect()};
   source.start(now+wait,at+skip,length-skip);
   return true
  }catch{return false}
 }

 // One button on the board opens the two volume rows.
 const stage=document.querySelector('#stage');
 stage.insertAdjacentHTML('beforeend','<button id="sound" type="button" aria-haspopup="true" aria-expanded="false" aria-controls="soundPanel"></button><div id="soundPanel" role="group" aria-label="소리 크기" hidden></div>');
 const button=stage.querySelector('#sound'),panel=stage.querySelector('#soundPanel');
 function show(){
  const on=choice.music||choice.effects;
  button.textContent=on?'🔊':'🔇';button.setAttribute('aria-label',on?'소리 켜짐 · 소리 설정':'소리 꺼짐 · 소리 설정');
  panel.innerHTML=Object.entries({music:'배경음악',effects:'효과음'}).map(([k,title])=>
   '<b>'+title+'</b><span role="group" aria-label="'+title+'">'+names.map((n,i)=>'<button type="button" data-volume="'+k+'" data-level="'+i+'" aria-pressed="'+(choice[k]===i)+'">'+n+'</button>').join('')+'</span>').join('')+
   '<button type="button" data-volume="all">'+(on?'모두 끄기':'모두 켜기')+'</button>'
 }
 function set(kind,level){
  if(kind==='all'){const to=choice.music||choice.effects?0:2;choice.music=choice.effects=to}
  else choice[kind]=level;
  try{localStorage.setItem(store,JSON.stringify(choice))}catch{}
  if(ctx)out.effects.gain.setTargetAtTime(levels.effects[choice.effects],ctx.currentTime,.03);
  wake();music();show();
  if(kind==='effects')play('place')
 }
 function open(on){panel.hidden=!on;button.setAttribute('aria-expanded',on)}
 button.onclick=e=>{e.stopPropagation();open(panel.hidden)};
 panel.onclick=e=>{
  e.stopPropagation();
  const b=e.target.closest('button');if(!b)return;
  const {volume,level}=b.dataset;set(volume,+level);
  panel.querySelector('[data-volume="'+volume+'"]'+(level==null?'':'[data-level="'+level+'"]')).focus()
 };
 document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!e.target.closest('#sound,#soundPanel'))open(false)},true);
 show();
 return {play,skillClips,state:()=>({choice:{...choice},context:ctx?.state,song:!!song,voices,skills,loaded:Object.keys(buffers)})}
})();
