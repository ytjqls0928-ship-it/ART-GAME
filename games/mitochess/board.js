(()=>{
const {synergyGrade,mainRate,mainBonus,modern,impressionRules,painters,names,roles,cost,effects,milestones,schools,rococo,thresholds,members,count,measure,value,list,unit,strike,balanced,stats,builds,plans,pact,canSeal,awardSeals,toggleSeal,planGroup}=Atelier;
const sculptor=names.indexOf('미켈란젤로');
const figures=new Map([[sculptor,'michelangelo'],[names.indexOf('라파엘로'),'raphael'],[names.indexOf('티치아노'),'titian'],[names.indexOf('다빈치'),'davinci'],[names.indexOf('뒤러'),'durer'],[names.indexOf('도나텔로'),'donatello'],[names.indexOf('보티첼리'),'botticelli'],[names.indexOf('브루넬레스키'),'brunelleschi'],[names.indexOf('베로키오'),'verrocchio'],[names.indexOf('카라바조'),'caravaggio'],[names.indexOf('베르니니'),'bernini'],[names.indexOf('벨라스케스'),'velazquez'],[names.indexOf('렘브란트'),'rembrandt'],[names.indexOf('페르메이르'),'vermeer'],[names.indexOf('할스'),'hals'],[names.indexOf('루벤스'),'rubens'],[names.indexOf('와토'),'watteau'],[names.indexOf('부셰'),'boucher'],[names.indexOf('프라고나르'),'fragonard'],[names.indexOf('카노바'),'canova'],[names.indexOf('다비드'),'david'],[names.indexOf('앵그르'),'ingres'],[names.indexOf('카우프만'),'kauffman'],[names.indexOf('프리드리히'),'friedrich'],[names.indexOf('제리코'),'gericault'],[names.indexOf('들라크루아'),'delacroix'],[names.indexOf('터너'),'turner'],[names.indexOf('밀레'),'millet'],[names.indexOf('도미에'),'daumier'],[names.indexOf('쿠르베'),'courbet'],[names.indexOf('모네'),'monet'],[names.indexOf('모리조'),'morisot'],[names.indexOf('르누아르'),'renoir'],[names.indexOf('카사트'),'cassatt'],[names.indexOf('고야'),'goya'],[names.indexOf('컨스터블'),'constable'],[names.indexOf('팔코네'),'falconet'],[names.indexOf('우동'),'houdon'],[names.indexOf('에이킨스'),'eakins'],[names.indexOf('마네'),'manet'],[names.indexOf('피사로'),'pissarro'],[names.indexOf('시냐크'),'signac'],[names.indexOf('시슬레'),'sisley'],[names.indexOf('드가'),'degas'],[names.indexOf('쇠라'),'seurat'],[names.indexOf('아르프'),'arp'],[names.indexOf('만 레이'),'manray'],[names.indexOf('피카비아'),'picabia'],[names.indexOf('하우스만'),'hausmann'],[names.indexOf('하트필드'),'heartfield'],[names.indexOf('에른스트'),'ernst'],[names.indexOf('뒤피'),'dufy'],[names.indexOf('루오'),'rouault'],[names.indexOf('블라맹크'),'vlaminck'],[names.indexOf('드랭'),'derain'],[names.indexOf('마티스'),'matisse'],[names.indexOf('브라크'),'braque'],[names.indexOf('피카소'),'picasso'],[names.indexOf('칸딘스키'),'kandinsky'],[names.indexOf('몬드리안'),'mondrian'],[names.indexOf('뒤샹'),'duchamp'],[names.indexOf('마송'),'masson'],[names.indexOf('미로'),'miro'],[names.indexOf('샤갈'),'chagall'],[names.indexOf('마그리트'),'magritte'],[names.indexOf('달리'),'dali'],[names.indexOf('올덴버그'),'oldenburg'],[names.indexOf('인디애나'),'indiana'],[names.indexOf('해밀턴'),'hamilton'],[names.indexOf('워홀'),'warhol'],[names.indexOf('리히텐슈타인'),'lichtenstein'],[names.indexOf('키스 해링'),'haring'],[names.indexOf('페기 구겐하임'),'peggy']]);
// Sound is optional: the game runs the same when it is off or fails to load.
const sfx=(name,options)=>window.Sound?.play(name,options);
const simpleEffects=$('#simpleEffects');
const motionKey='mitochess.simpleEffects';
simpleEffects.checked=matchMedia('(prefers-reduced-motion: reduce)').matches;
try{
 const saved=localStorage.getItem(motionKey);
 if(saved!==null)simpleEffects.checked=saved==='1'
}catch{}
function applyEffects(){
 document.documentElement.classList.toggle('simpleEffects',simpleEffects.checked)
}
simpleEffects.onchange=()=>{
 applyEffects();
 try{localStorage.setItem(motionKey,simpleEffects.checked?'1':'0')}catch{}
};
applyEffects();
// Stage coordinates also work when the tablet layout scales the board.
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
function renaissanceEffect(from,to,kind){
 if(reducedMotion.matches||simpleEffects.checked)return;
 const dome=kind==='brunelleschi';
 if(dome&&!from.casting)return;
 const fx=document.createElement('span');
 fx.className='renaissanceFx '+kind;
 const self=dome||kind==='verrocchio';
 const host=self?from.el:to.el;
 if(kind==='verrocchio'){
  const left=from===to?from.el.classList.contains('enemy'):to.el.getBoundingClientRect().left<from.el.getBoundingClientRect().left;
  fx.style.left=left?'21%':'79%';
 }
 host.append(fx);
 const frames=dome?[
  {transform:'translateY(-55%)',opacity:0},
  {transform:'translateY(0)',opacity:1,offset:.28},
  {opacity:1,offset:.7},{transform:'translateY(0)',opacity:0}
 ]:[
  {transform:'scale(.15)',opacity:0},
  {transform:'scale(.9)',opacity:1,offset:.32},
  {transform:'scale(1.35)',opacity:0}
 ];
 const anim=fx.animate(frames,{delay:140,duration:dome?850:310});
 anim.onfinish=anim.oncancel=()=>fx.remove();
}
function rangedEffect(kind,a,b,r,casting=false){
 const stage=$('#stage'), sx=stage.offsetWidth/r.width, sy=stage.offsetHeight/r.height;
 const shot=kind==='titian', bow=kind==='duchamp'||kind==='mondrian'||kind==='picasso'||kind==='heartfield'||kind==='seurat'||kind==='degas'||kind==='morisot'||kind==='velazquez'||kind==='ingres';
 let x=(a.left+a.width*.5-r.left)*sx, y=(a.top+a.height*(shot ? .02 : ['degas','morisot','fragonard','turner','manet'].includes(kind) ? .15 : ['renoir','sisley','monet','daumier','millet','boucher','kauffman','friedrich'].includes(kind) ? .25 : kind==='watteau' ? .18 : bow ? .31 : ['caravaggio','rembrandt','signac'].includes(kind) ? .29 : .78)-r.top)*sy;
 if(kind==='dufy'||kind==='matisse'||kind==='kandinsky')y=(a.top+a.height*(kind==='dufy' ? .33 : .08)-r.top)*sy;
 if(kind==='duchamp'||kind==='mondrian'||kind==='heartfield'||kind==='picasso')y=(a.top+a.height*.23-r.top)*sy;
 if(kind==="hausmann"){
  x+=(b.left<a.left?-1:1)*a.width*.29*sx;
  y=(a.top+a.height*.31-r.top)*sy;
 }
 const dx=(b.left+b.width*.5-r.left)*sx-x, dy=(b.top+b.height*.36-r.top)*sy-y;
 const distance=Math.hypot(dx,dy), size=a.width*sx;
 if(!distance||!size)return;
 const start=kind==='hausmann'?0:Math.min(distance*.43,size*(shot ? .55 : .36));
 const angle=Math.atan2(dy,dx), path=document.createElement('span');
 path.className='paintCast '+kind;
 if(casting)path.classList.add('bloom');
 path.style.cssText='left:'+x+'px;top:'+y+'px;width:'+distance+'px;font-size:'+size+'px;transform:rotate('+angle+'rad);--start:'+start+'px';
 if(kind==='mondrian')path.style.setProperty('--upright',(-angle)+'rad');
 path.innerHTML='<i></i><b></b><u></u>';
 stage.append(path);
 const flight=shot?85:bow?160:kind==='daumier'?360:220;
 const trail=path.querySelector('b');
 if(kind==='heartfield')path.querySelector('u').innerHTML='<span></span>'.repeat(4);
 if(kind==='degas')trail.innerHTML='<span></span>'.repeat(4);
 if(shot)trail.style.width=(distance-start)+"px";
 const arc=bow||kind==='hausmann'?0:Math.min(size*(kind==='signac' ? .15 : .48),distance*.25)*(dx<0?1:-1);
 const positions=shot?[[start,0],[distance,0]]:[[start,0],[(start+distance)*.5,arc],[distance,0]];
 trail.animate(positions.map(([x,y],i)=>({
  transform:'translate('+x+'px,'+y+'px) rotate('+(shot?0:Math.atan2(arc*3*(1-i),distance-start))+'rad)'+(shot?' scaleX('+i+')':'')
 })),{delay:140,duration:flight});
 const impact=path.querySelector('u').animate([
  {transform:'scale(.18)',opacity:1},{transform:'scale(1)',opacity:1,offset:.26},
  {transform:'scale(1.4)',opacity:0}
 ],{delay:140+flight,duration:210});
 impact.onfinish=impact.oncancel=()=>path.remove();
}
function figureStrike(from,to){
 const figure=from.el.querySelector('.sculptor');
 if(figure?.classList.contains('peggy')){
  if(simpleEffects.checked||reducedMotion.matches)return;
  const motes=from.casting?['heart','mana']:['spark'];
  for(const type of motes){
   const mote=document.createElement('span');
   mote.className='patronLight '+type;
   figure.append(mote);
   const rise=type==='heart'?-1.55:type==='mana'?-.25:-.8;
   const flight=mote.animate([
    {opacity:0,transform:'scale(.25)'},
    {opacity:1,transform:'scale(1)',offset:.3},
    {opacity:1,transform:'translate(135%,'+rise*75+'%)',offset:.75},
    {opacity:0,transform:'translate(185%,'+rise*100+'%) scale(.7)'}
   ],from.casting?520:350);
   flight.onfinish=flight.oncancel=()=>mote.remove();
  }
  return;
 }
 if(!figure||simpleEffects.checked||(['rubens','watteau','boucher','fragonard','canova','david','ingres','kauffman','friedrich','gericault','delacroix','turner','millet','daumier','courbet','monet','morisot','renoir','pissarro','sisley','degas','cassatt','vermeer','hals','goya','constable','falconet','houdon','eakins','manet','signac','seurat','arp','manray','picabia','hausmann','heartfield','ernst','dufy','rouault','vlaminck','derain','matisse','braque','picasso','kandinsky','mondrian','duchamp','masson','miro','chagall','magritte','dali','oldenburg','indiana','hamilton','warhol','lichtenstein','haring'].includes(figures.get(from.id))&&reducedMotion.matches))return;
 const a=from.el.getBoundingClientRect(),b=to.el.getBoundingClientRect();
 if(from!==to)figure.style.scale=b.left<a.left?'-1 1':'1 1';
 // Single packed image. Hold each pose until the next one, without sliding.
 figure.animate([
  {backgroundPosition:'50% 0',offset:0,easing:'steps(1,end)'},
  {backgroundPosition:from.casting&&['canova','courbet','pissarro'].includes(figures.get(from.id))?'50% 0':'100% 0',offset:.4,easing:'steps(1,end)'},
  {backgroundPosition:'0% 0',offset:1}
 ],350);
 // Hide the painted plane once the moving projectile takes over.
 if(figures.get(from.id)==='heartfield')figure.animate([{clipPath:'inset(0 23% 0 0)'},{clipPath:'inset(0 23% 0 0)'}],{delay:140,duration:210});
 if(from.id!==sculptor)return;
 const ring=document.createElement('span');
 ring.className='hammerRing';
 if(from.casting)ring.classList.add('guardRing');
 to.el.append(ring);
 ring.addEventListener('animationend',()=>ring.remove(),{once:true});
 to.el.animate([{filter:'brightness(1.9)'},{filter:'brightness(1)'}],{delay:140,duration:160})
}
const art=id=>figures.has(id)?'<span class="art sculptor '+figures.get(id)+'"></span>':id>=9?'<span class="monogram" data-artist="'+id+'" style="--h:'+id*53+'">'+names[id][0]+'</span>':'<span class="art" style="background-position:'+id%3*50+'% '+Math.floor(id/3)*50+'%"></span>';
window.portraitOf=art; // The lobby atlas in picker.js shows the same portraits.
const board=document.createElement('div');board.id='board';board.hidden=true;document.body.append(board);
// size.css asks about these marks. In :has() name only an id or a class there: :not(), an attribute or a * after it makes a tablet restyle the page at every hit.
const marks=(node,change)=>{new MutationObserver(change).observe(node,{attributes:true,attributeFilter:['hidden']})};
// The lobby's sky lies behind the board and cannot be seen: its stars rest during a game.
marks(board,()=>{$('#scene').hidden=!board.hidden;document.body.toggleAttribute('data-gaming',!board.hidden)});
board.innerHTML='<div id="stage"><div id="title">MITOCHESS</div><button id="home">로비로</button><div id="ink"></div><div id="awayInk"></div><div id="tools" class="panel"></div><div id="people" class="panel"></div><div id="field"></div><div id="tip" role="status"></div><div id="rival" class="rack"></div><div id="bench" class="rack"></div><button id="sell">판매</button><button id="dadaAction" hidden aria-live="polite"></button><button id="refill">연습 물감 +10</button><div id="dock" class="panel"></div></div>';
let me,peers=[],view=0,selected=-1,gear=-1,paint,xp,shop,timer,key,channel;
// Only plain, JSON-compatible game state is sent to the classroom server.
const snapshotState=value=>typeof structuredClone==='function'?structuredClone(value):JSON.parse(JSON.stringify(value));
function players(){
 const humans=[me,...peers];
 const bots=channel.ranked?[]:botRoster(humans);
 const r=Math.max(round,...peers.map(p=>p.round||1));
 for(const bot of bots)bot.gifts=botGifts(bot,r);
 return humans.concat(bots)
}
const stock=()=>availableStock(players());
const living=p=>p?.life>0&&!p.ended;
async function postPractice(body,exit){
 const timeout=new AbortController();
 const limit=setTimeout(()=>timeout.abort(),12000);
 try{
  const res=await fetch('/api/mitochess/student/sync',{method:'POST',headers:{'Content-Type':'application/json','X-Mito-Class':'1'},body,keepalive:exit,signal:timeout.signal});
  if(!res.ok)throw Object.assign(Error((await res.json().catch(()=>({}))).error||'서버 응답 지연'),{status:res.status});
  return await res.json()
 }finally{clearTimeout(limit)}
}
function sync(exit=false,claim=null,commit=null){
 const session=key,owner=me,link=channel;
 const active=()=>session===key&&owner===me&&!board.hidden;
 const refresh=!exit&&claim==null;
 // Only claims need a place in line. A waiting refresh sends the newest state.
 if(refresh&&(link.solo||link.refresh))return link.tail;
 if(refresh)link.refresh=true;
 link.waiting++;
 const run=async()=>{
  if(refresh)link.refresh=false;
  if(!exit&&!active())return;
  if(link.solo){if(commit&&!owner.ended)commit(stock()[claim]>0);return}
  const state=exit?null:{...owner,paint,round,seat:session.slice(0,10)};
  const order=Number.isInteger(claim)?++link.order:undefined;
  const body=JSON.stringify({key:session,state,claim,order,done:link.done});
  let data;
  try{
   data=await postPractice(body,exit)
  }catch(error){
   if(!active()||exit)return;
   if(!commit||owner.ended||error.status<500)throw error;
   // The server replaces this seat's reservation on a retry. Commit just once.
   data=await postPractice(body,false)
  }
  if(exit||!active())return;
  if(data.closed){if(!me.ended&&!battle&&!link.starting)endRun('랭크게임 종료',round-1);return}
  link.connected=true;heed(data.clock);link.together=!!data.together;
  const next=data.peers;
  const changed=JSON.stringify(next)!==JSON.stringify(peers);
  const departed=peers.filter(p=>living(p)&&next.some(q=>q.seat===p.seat&&!living(q))).length;
  peers=next;
  if(commit)commit(data.ok);
  updateExhibit(data.exhibition);
  if(changed&&!me.ended){
   if(!living(players()[view]))view=0;
   if(!battle&&!link.starting&&round>2&&!players().slice(1).some(living))endRun('마지막 생존',round-1);
   draw(departed?'상대 탈락 · 보유 카드 반환':'');
   if(book.open&&book.querySelector('[data-inventory]')){
    const top=book.scrollTop;inventoryPage();book.scrollTop=top
   }
  }
 };
 link.tail=link.tail.then(run).catch(error=>{
  if(commit&&active())say(error.status===400?error.message:'연결이 지연돼 구매하지 못했어요. 물감은 그대로예요.');
  if(!exit&&active()){
   if([401,403,409].includes(error.status))return disconnect();
   if(!commit)say('서버 재연결 중 · 연결 후 전투할 수 있어요');
   link.connected=false
  }
 }).finally(()=>{link.waiting--});
 return link.tail
}
let round=1,gifts=[],wins=0;
const giftsList=Muse.cards.map(c=>[c.grade+' · '+c.name,c.text]);
function seatPlan(){
 // The server closes admission after round 2 and keeps eliminated seats.
 const mine=key.slice(0,10),seats=[mine,...peers.map(p=>p.seat)].sort();
 const token=seats.join('/');
 if(quest.seats!==token){
  quest.seats=token;
  quest.seat=channel.ranked?0:seats.indexOf(mine);
  quest.deal=channel.ranked?Match.monthlyDraft(channel.draftSeed??channel.season,mine,!channel.draftSeed):Muse.withQuiz(Muse.deal(seats),quest.seat)
 }
 return quest.deal
}
function botGifts(bot,r){return Match.giftsFor(bot,r,seatPlan())}
function giveSupplies(card,effect){
 const grant=Muse.reward(effect),text=[];
 if(grant.paint){paint+=grant.paint;text.push('물감 +'+grant.paint)}
 if(grant.free){quest.free+=grant.free;text.push('상점 새로고침 +'+grant.free)}
 if(grant.xp){
  if(me.level===10){paint+=grant.xp;text.push('최고 레벨 · 물감 +'+grant.xp)}
  else{gain(grant.xp);text.push('경험치 +'+grant.xp)}
 }
 for(const i of grant.items){quest.gear[i]++;text.push(Studio.all[i].name)}
 const message=card.name+' · '+(text.join(' / ')||card.text);
 logEvent(message);
 return message
}
function museEvent(event){
 const lines=[];
 for(const id of gifts){
  const c=Muse.cards[id],effect=Muse.trigger(c,quest.progress,event);
  if(effect)lines.push(giveSupplies(c,effect))
 }
 return lines.join(' · ')
}
function craftItem(id){
 if(!Studio.craft(quest.gear,id))return false;
 museEvent('craft');
 return true
}
const illustrations=[
 'M6 38h36M9 35h30M7 17h34L24 7 7 17M12 21v10m8-10v10m8-10v10m8-10v10',
 'M17 9h14l-2 7c0 4 8 5 8 12s-8 8-8 10h-10c0-2-8-3-8-10s8-8 8-12zM16 39h16M16 23h16M14 29h20',
 'M10 32q-4 4-4 8 15 0 16-9l-7-6q-5 1-5 7M16 25 36 6l5 5-19 20M12 37l4-4',
 'M29 10a4 4 0 1 1-8 0 4 4 0 0 1 8 0M14 18l11 2 9-6M25 20l-5 10-12 5M20 30l11 1 6 10M12 40h12',
 'M6 13h26v20H6zM10 29l7-9 5 5 4-3 3 7M35 19q11 5 4 14l-5 4m0-7v7h7',
 'M30 14a10 10 0 1 0 5 13M30 7v8h-8M19 36l2-6 17-17 4 4-17 17-6 2M12 40h24',
 'M24 6a12 12 0 1 0 .1 0M15 27l-3 14 12-6 12 6-3-14M18 18l4 4 8-8',
 'M9 10h30v9H9zM24 19v6m-7 1h14M7 32l17-4 17 4-17 5zM8 37l16 5 16-5',
 'M6 11h36v26H6zM7 20h34M7 29h34M16 11v9m16-9v9M23 20v9m-9 0v8m18-8v8',
 'M5 15l19-8 19 8-19 8-19-8M12 19v11q12 9 24 0V19M42 16v16M9 39h30',
 'M7 14l18-6 4 10M7 14l7 22 9-4M18 19h22v21H18zM21 36l7-9 4 5 5-4M31 23h3',
 'M24 5C17 15 10 20 10 28a14 14 0 0 0 28 0C38 20 31 15 24 5zM11 28q9-7 14 0t13 0M16 33q2 4 7 4',
 'M6 17h36v21H6zM17 17v-6h14v6M6 24h36M21 22h6v6h-6zM13 29v5m22-5v5',
 'M5 12h29v22H5zM9 30l9-11 5 6 4-4 4 5M38 16h4v25H14v-3',
 'M6 14h22v22H6zM31 13a12 12 0 1 0 .1 0M14 40l12-23 13 23z',
 'M6 30q7-9 15-4T42 16M7 22q6-8 15-4T40 9M8 38q8-8 15-5T42 25',
 'M8 40l3-12L33 6l9 9-22 22-12 3M11 28l9 9M29 10l9 9M26 40h15',
 'M26 5q1 17 16 18-15 2-16 19-2-17-17-19Q24 22 26 5M10 6v9M6 10h9M38 33v7m-4-4h8',
 'M5 9h38v30H5zM5 9l38 30M5 39 43 9M5 24h38M27 24a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 'M24 5v38M19 24C-2-10 2 46 19 24M29 24c21-34 17 22 0 0M19 29c-19 6-3 19 0 0M29 29c19 6 3 19 0 0',
 'M4 38l13-20 14 20H4M21 24l9-14 14 22H28M31 38h12M9 12h7',
 'M15 8H7v32h8M33 8h8v32h-8M30 24a6 6 0 1 1-12 0 6 6 0 1 1 12 0',
 'M4 11h18v26H4zM26 11h18v26H26zM8 31l8-9 3 4M29 28l5-6 7 9',
 'M12 12h1m10 0h1m10 0h1M7 20h1m10 0h1m10 0h1m10 0h1M12 28h1m10 0h1m10 0h1M17 36h1m10 0h1',
 'M8 7h32v34H8zM13 12h22v24H13zM20 20a4 4 0 1 1 5.6 3.7c-1.2.6-1.6 1.3-1.6 2.8M24 30.5v.1'
];
const museIcon=c=>'<svg aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="'+(c.base===23?4:2.3)+'"><path d="'+illustrations[c.base]+'"/></svg>';
// All play timings are in seconds. The quiz and server disconnect limits are separate.
const timing={combine:1.5,draft:25,quiz:15,prize:10,prepare:35};
for(const el of document.querySelectorAll('[data-seconds]'))el.textContent=timing[el.dataset.seconds]+'초';

const prepClock=document.createElement('div');
prepClock.id='prepClock';
prepClock.setAttribute('role','timer');
prepClock.setAttribute('aria-label','남은 준비 시간');
prepClock.innerHTML='<i></i><b></b>';
prepClock.hidden=true;
marks(prepClock,()=>prepClock.classList.toggle('running',!prepClock.hidden));
let countdown;
function stopCountdown(){
 clearInterval(countdown?.timer);
 countdown=null;
 prepClock.hidden=true;
 delete book.dataset.remaining
}
function startCountdown(phase){
 stopCountdown();
 const duration=timing[phase]*1000;
 countdown={phase,duration,end:Date.now()+duration,retry:0,timer:setInterval(tickCountdown,100)};
 tickCountdown()
}
// In a ranked room the server keeps one clock, so everyone's preparation ends together.
// The earliest estimate is the best one: a slow reply only makes the end look later.
function heed(clock){
 if(!clock)return;
 const old=channel.clock?.round===clock.round?channel.clock.end:0,end=Date.now()+clock.ms;
 channel.clock={round:clock.round,busy:clock.busy,end:clock.busy?0:old?Math.min(old,end):end}
}
const roomClock=()=>channel.ranked&&channel.clock?.round===round?channel.clock:null;
function startPreparation(){
 if(!needsExhibition()&&choices[gifts.length]!==round)startCountdown('prepare')
}
function tickCountdown(){
 const clock=countdown;
 if(!clock)return;
 if(board.hidden||me.ended||battle)return stopCountdown();
 const now=Date.now(),room=clock.phase==='prepare'?roomClock():null;
 // Someone is still choosing or fighting. Go on arranging; the time starts when everybody is back.
 if(room?.busy)clock.end=now+clock.duration;
 else if(room&&clock.end!==room.end){clock.duration=Math.max(1000,room.end-now);clock.end=room.end}
 const ms=Math.max(0,clock.end-now),seconds=Math.ceil(ms/1000);
 const text=room?.busy?'다른 참가자 '+room.busy+'명 진행 중':seconds+'초';
 if(clock.phase!=='prepare'){
  const badge=book.querySelector('[data-draft-clock]');
  if(badge){
   if(badge.textContent!==text){
    badge.textContent=text;
    const bar=book.querySelector('progress');
    if(bar)bar.value=ms/clock.duration
   }
   badge.classList.toggle('urgent',seconds<=5)
  }
  // Read the current slot so a rerolled card can never come back.
  if(!ms&&quest.hand)draftAction({turn:gifts.length,place:0,gift:quest.hand[0].id});
  else if(!ms&&quest.trial)trialTimeUp();
  return
 }
 if(channel.starting)return;
 prepClock.hidden=false;
 prepClock.style.setProperty('--left-time',ms/clock.duration);
 if(prepClock.lastChild.textContent!==text){
  prepClock.lastChild.textContent=text;
  prepClock.dataset.tone=seconds<=5?'red':seconds<=10?'gold':'jade'
 }
 if(book.open)book.dataset.remaining=text;
 else delete book.dataset.remaining;
 if(ms||channel.orders.size||now<clock.retry)return;
 // Retry a failed synchronization without giving a fresh preparation period.
 clock.retry=now+2000;
 if(book.open)book.close();
 view=0;
 startBattle()
}

function showDraft(){
 const stage=gifts.length;
 if(choices[stage]!==round||me.ended)return;
 if(quest.trial)return showTrial();
 if(!quest.hand){
  const table=seatPlan();
  quest.hand=Muse.hand(table[stage][quest.seat]);
  startCountdown('draft')
 }
 const slots=quest.hand;
 const cards=slots.map(({id,next},i)=>{
  const c=Muse.cards[id],used=next==null;
  const text=me.level===10&&c.effect.xp?c.text+' 최고 레벨이라 경험치만큼 물감으로 받아요.':c.text;
  return '<div class="museSlot tier'+c.t+'">'+
   '<button class="gift" data-gift="'+id+'" data-place="'+i+'" data-turn="'+stage+'">'+
    '<span class="museMeta"><b>'+c.grade+'</b>'+c.type+'</span>'+
    '<span class="museStamp">'+museIcon(c)+'</span><strong>'+c.name+'</strong>'+
    '<span class="museText">'+text+'</span><span class="museLearn">'+c.learn+'</span><span class="musePick">선택하기</span></button>'+
   '<button class="museSwap" data-swap="'+i+'" data-old="'+id+'" data-turn="'+stage+'" aria-label="'+c.name+(used?' 교체 완료':' 무료 교체')+'" '+(used?'disabled':'')+'>'+(used?'✓ 교체 완료':'↻　무료 교체')+'</button></div>'
 }).join('');
 book.innerHTML='<article class="museDraft" aria-labelledby="museTitle"><header><span>'+label(round)+' 라운드</span><h2 id="museTitle">예술적 영감</h2><span data-draft-clock role="timer"></span></header>'+
  '<p>각 칸은 같은 등급으로 한 번만 교체할 수 있어요. 시간이 끝나면 첫 번째 카드를 선택해요.</p>'+
  '<div class="museGrid">'+cards+'</div><div class="museFoot" role="status">교체 전 카드는 다시 고를 수 없어요.　·　확인한 영감 '+(3+slots.filter(s=>s.next==null).length)+'/6</div></article>';
 if(!book.open)book.showModal();
 tickCountdown();book.scrollTop=0
}
function draftAction(d){
 const slots=quest.hand,stage=gifts.length;
 if(!slots||!book.open||me.ended||choices[stage]!==round||+d.turn!==stage)return;
 if(d.swap!=null){
  if(Muse.change(slots,+d.swap,+d.old)){
   showDraft();
   book.querySelector('[data-place="'+d.swap+'"]').focus({preventScroll:true})
  }
  return
 }
 const id=+d.gift;
 if(slots[+d.place]?.id!==id)return;
 quest.hand=null;
 if(id===Muse.trial)return startTrial();
 gifts.push(id);
 const c=Muse.cards[id],notice=giveSupplies(c,c.effect);
 guardShop();book.close();startPreparation();draw(notice);sync()
}
// The prism quiz: one question, its marks, then a prize. The card counts as taken only with the prize in the bag,
// so the room's clock waits for it like for any other choice. Whoever does nothing gets the first finished piece.
const consolation=5;
function shuffled(list){
 const a=list.slice();
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function startTrial(){
 const t=quest.trial={question:Math.floor(Math.random()*Quiz.questions.length),order:shuffled([0,1,2]),phase:'ask',since:performance.now()};
 startCountdown('quiz');t.end=countdown.end;
 showTrial()
}
function answerTrial(pick){
 const t=quest.trial;
 if(t?.phase!=='ask')return;
 const right=t.order[pick]===0;
 Object.assign(t,{phase:'mark',pick,right,late:pick<0,prizes:right?shuffled(Studio.revived).slice(0,3):shuffled(Studio.finished).slice(0,4)});
 if(t.late)return openPrizes(t);
 showTrial();
 setTimeout(()=>openPrizes(t),right?markTime.right:markTime.wrong)
}
function openPrizes(t){
 if(quest.trial!==t||t.phase!=='mark'||me.ended||board.hidden)return;
 t.phase='prize';t.since=performance.now();
 startCountdown('prize');
 // However late the answer came, question and choice together keep their time.
 countdown.end=Math.min(countdown.end,t.end+timing.prize*1000);
 showTrial()
}
function takePrize(i){
 const t=quest.trial,id=t?.prizes?.[i];
 if(t?.phase!=='prize'||id==null||me.ended)return;
 quest.trial=null;quest.solved={...t,prize:id};
 quest.gear[id]++;if(!t.right)paint+=consolation;
 gifts.push(Muse.trial);
 const note=Muse.cards[Muse.trial].name+' · '+Studio.all[id].name+(t.right?'':' · 물감 +'+consolation);
 logEvent(note);if(t.right)sfx('unlock');
 guardShop();book.close();startPreparation();draw(note);sync()
}
function trialTimeUp(){
 const t=quest.trial;
 if(t.phase==='ask')answerTrial(-1);
 else if(t.phase==='mark')openPrizes(t);
 else takePrize(0)
}
// A tap meant for the window before must not choose anything in the next one.
function trialAction(d){
 if(performance.now()<quest.trial?.since+350)return;
 if(d.answerTrial!=null)answerTrial(+d.answerTrial);
 else takePrize(+d.prize)
}
function showTrial(){
 const t=quest.trial,[,prompt,...rest]=Quiz.questions[t.question];
 const head=title=>'<small>프리즘 영감　/　'+Muse.cards[Muse.trial].name+'</small><div class="quizHead"><h2>'+title+'</h2><b data-draft-clock role="timer"></b></div>';
 if(t.phase!=='prize'){
  const mark=(option,i)=>option===0?(t.right?'right':'truth'):i===t.pick?'miss':'rest';
  book.innerHTML='<article class="trialPage quizPanel">'+head('미술사 퀴즈')+'<progress max="1" value="1" aria-label="남은 시간"></progress><h3>'+prompt+'</h3><div class="quizAnswers">'+t.order.map((option,i)=>
   '<button data-answer-trial="'+i+'"'+(t.phase==='mark'?' data-mark="'+mark(option,i)+'"':'')+'><b>'+(i+1)+'</b><span>'+rest[option]+'</span></button>').join('')+'</div>'+
   '<p class="footnote">맞히면 미의 부활템 1개를 골라요. 틀려도 완성 장비 1개와 물감 '+consolation+'개를 받아요.</p></article>'
 }else{
  const title=t.right?'맞았어요! 되살릴 작품을 고르세요':(t.late?'시간이 끝났어요.':'아쉬워요.')+' 완성 장비를 고르세요';
  const mine=me.units.filter(Boolean).sort((a,b)=>b.star-a.star||cost(b.id)-cost(a.id));
  const cards=t.prizes.map((id,i)=>{
   const item=Studio.all[id],fans=[...new Set(mine.filter(u=>Skills.suits(u.id,id)).map(u=>names[u.id]))].slice(0,2).join(' · ');
   return '<button data-prize="'+i+'">'+iconOf(id)+'<b>'+item.name+'</b>'+(item.gist?'<em>'+item.gist+'</em>':'')+
    '<span>'+item.effect.split(/(?<=\.) /).map(line=>'<i>'+line+'</i>').join('')+'</span>'+
    (fans?'<small>잘 맞는 내 화가 <u>'+fans+'</u></small>':'')+'<strong>'+(t.right?'되살리기':'받기')+'</strong></button>'
  }).join('');
  book.innerHTML='<article class="trialPage">'+head(title)+
   '<p class="trialAnswer'+(t.right?'':' missed')+'" role="status"><b>정답 · '+rest[0]+'</b><span>'+rest[3]+'</span></p>'+
   '<div class="prizeGrid'+(t.right?'':' four')+'">'+cards+'</div>'+
   '<p class="footnote">'+(t.right?'':'물감 '+consolation+'개도 함께 받아요. ')+'시간이 끝나면 첫 번째 것을 받아요.</p></article>'
 }
 if(!book.open)book.showModal();
 tickCountdown();book.scrollTop=0
}
function museRecord(id,own){
 const c=Muse.cards[id],e=c.effect,t=own&&e.quiz&&quest.solved;
 const meter=e.uses&&own?' · '+(quest.progress[id]||0)+'/'+e.uses:'';
 return '<span class="tier'+c.t+' museName">'+c.grade+' · '+c.name+meter+'</span><br>'+(t?trialRecord(t):c.text)
}
// The question stays readable for the rest of the game.
function trialRecord(t){
 const [,prompt,answer,,,why]=Quiz.questions[t.question];
 return (t.right?'맞혔어요':'놓쳤어요')+' · '+Studio.all[t.prize].name+'<br>'+prompt+'<br><b>정답 · '+answer+'</b><br>'+why
}
function museGuide(t=0){
 if(!Muse.grades[t])return;
 const sections=Muse.types.map((type,k)=>'<h4>'+type+'</h4>'+Muse.cards.filter(c=>c.t===t&&c.kind===k).map(c=>
  '<div class="museEntry">'+museIcon(c)+'<div><b>'+c.name+'</b><br>'+c.text+'<small>'+c.learn+'</small></div></div>').join('')).join('');
 page('<article class="museGuide tier'+t+'"><small>MITOCHESS　 /　 영감 '+Muse.cards.filter(c=>c.t===t).length+'종</small><h2>예술적 영감 도감</h2>'+
  '<p>2-1, 3-2, 4-2마다 실버·골드·프리즘 중 한 등급을 무작위로 뽑아요. 같은 방은 모두 같은 등급을 받고 교체해도 등급이 유지돼요. 경험치 보상은 이미 최고 레벨이면 같은 수의 물감으로 받아요.</p>'+
  '<div class="museTabs">'+Muse.grades.map((s,i)=>'<button class="tier'+i+'" data-grade="'+i+'" aria-pressed="'+(i===t)+'">'+s+'</button>').join('')+'</div>'+
  sections+'<footer><button data-close>닫기</button></footer></article>')
}

const book=document.createElement('dialog');book.id='book';document.body.append(book);
$('#stage').insertAdjacentHTML('beforeend','<button id="library">덱 도감</button>');
function page(html){
 book.innerHTML='<button id="shut" aria-label="닫기">×</button>'+html;
 refreshMeters();
 if(book.querySelector('[data-restart]'))book.querySelector('#shut')?.remove();
 if(!book.open)book.showModal();book.scrollTop=0;
 clearInterval(quizTimer);
 if(book.querySelector('.exhibitPage')){
  quizTimer=setInterval(setClock,100);
  if(!channel.solo||!canPick(quest.exhibition))book.querySelector('#shut')?.remove()
 }
}
const groupNow=()=>battle?.formation??players()[view].units.slice(0,28).filter(Boolean);
function allianceSummary(g){
 const s=pact(g);
 const pair=s.pair?'✓ 쇠라·시냐크':'쇠라·시냐크';
 const guests=[...s.marked].map(id=>names[id]).join(' · ');
 return '<div class="accord"><header><strong>'+ (s.harmony?'대화합':'화해의 징표')+'</strong><b>사용 '+s.marked.size+'/4</b></header>'+
  '<div>두 명 출전 1개　·　세 명 중 2성 하나 3개　·　2성 둘 4개</div>'+
  '<div class="accordGoals"><span class="'+(s.pair?'done':'')+'">'+pair+' 모두 장착<br><b>공격력 +5%p</b></span>'+
  '<span class="'+(s.harmony?'done':'')+'">'+(s.harmony?'✓ ':'')+'2성 이상 '+s.stars+'/3명 · 징표 4개<br><b>대화합 +5%p</b></span></div>'+
  (guests?'<div class="guestList">징표　'+guests+(s.ready?'':' · 효과 대기')+'</div>':'')+'</div>'
}
function neoEffect(g){
 const s=pact(g);
 return s.pair?'화해 +5%p':'점묘법 +'+value('점묘법',count(g,'점묘법'))
}
// Three-step main traits use the same palette regardless of their first threshold.
// Combat rates still use Atelier.synergyGrade and the original thresholds.
function displayGrade(t,g,n=count(g,t)){
 const steps=thresholds(t);
 if(schools.has(t)&&steps.length===3)return ['','동','은','금'][steps.filter(k=>n>=k).length];
 return synergyGrade(t,g,n)
}
// What a movement gives on top of its main number.
function extraEffect(t,n){
 if(t==='낭만주의'&&n>=Atelier.romantic.full)return ' · 피해 감소 '+Atelier.romantic.guard+'%';
 if(t==='사실주의'&&n>=Atelier.realism.full)return ' · 최대 체력 +'+Atelier.realism.life+'%';
 const tier=thresholds('다다이즘').filter(k=>n>=k).length-1;
 return t==='다다이즘'&&tier>=0?' · 마나 −'+Atelier.dada.mana[tier]+' · 보호막 '+Math.round(100*Atelier.dada.shield[tier])+'%':''
}
function badge(t,g){
 const n=count(g,t),[label,rates]=effects[t],rank=displayGrade(t,g,n);
 const header='<button class="tagline" data-rank="'+rank+'" data-tag="'+t+'"><b>'+t+' · '+measure(t,n)+' · '+(rank||'대기')+'</b>';
 if(Dada.traits.includes(t))return header+'<span>'+label+'</span></button>';
 if(t==='후기인상주의'){
  const s=pact(g);
  return header+'<em>'+(s.attack?'공격력 +'+s.attack+'%':'대기')+'</em><span>세잔 · 고갱 · 고흐　|　'+(s.harmony?'대화합':'징표 '+s.marked.size+'/4')+'</span></button>'
 }
 if(t==='신인상주의')return header+'<em>'+(n===2?neoEffect(g):'대기')+'</em><span>쇠라와 시냐크 모두 징표 장착 시 화해 공격력 +5%p</span></button>';
 if(t==='예술후원가')return header+'<span>1명 · 출전 1~2라운드마다 선물</span></button>';
 if(t==='로코코'){
 const amount=view?players()[view].paint:(battle?.paint??paint);
 return header+'<span>10물감당 치명타 확률　'+thresholds(t).map((k,i)=>k+'명 +'+rates[i]+'%p').join(' / ')+'</span><span>'+(battle?'전투 시작 시 ':'현재 ')+amount+'물감 · 로코코 +'+rococo(g,amount,true)+'%p · 다른 아군 +'+rococo(g,amount,false)+'%p</span></button>'
 }
 return header+'<em>'+effectAmount(t,value(t,n))+'</em><span>'+label+' · '+thresholds(t).map((k,i)=>measure(t,k)+' '+effectAmount(t,rates[i])).join(' / ')+extraEffect(t,n)+'</span></button>'
}
function cards(ids,formation,showRoles=false,showMovement=false){
 const fielded=formation && new Set(formation.map(u=>u.id));
 return '<div class="roster">'+ids.map(i=>{
  const locked=!availableCard(i);
  const active=fielded?.has(i);
  const status=active?'출전 중':'미출전';
  const attrs=fielded?' data-fielded="'+active+'" aria-label="'+names[i]+' · '+status+(locked?' · 잠김':'')+'"':'';
  const caption=showRoles&&showMovement?cost(i)+'코 · '+painters[i].tags[0]:showRoles?roles[i]:showMovement?painters[i].tags.filter(t=>schools.has(t)).join(' · '):'';
  return '<button data-info="'+i+'"'+attrs+'>'+art(i)+(locked?'🔒':'')+names[i]+(caption?'<small>'+caption+'</small>':'')+'</button>'
 }).join('')+'</div>'
}
const perSecond=n=>n.toFixed(2).replace(/0$/,'');
function signatureInfo(i){
 const [range,,speed]=Combat.roles[roles[i]],s=Skills.base(i,1),way=Skills.way(i);
 return Skills.card(i)+Skills.key(i)+
  '<p class="fightWay"><b>'+way.name+'</b>'+way.tip+' 아이템의 <strong>'+way.fits+'</strong> 효과가 '+Atelier.fit+'배예요.</p>'+
  '<p>1성 체력 '+s.max+' · 공격력 '+Math.round(s.atk)+' · 사거리 '+range+'칸 · 초당 '+perSecond(speed*s.speedRate)+'회</p>'+
  '<h4>추천 아이템</h4><ul class="skillItems">'+Skills.items(i).map(k=>'<li>'+iconOf(k)+'<span><b>'+Studio.all[k].name+'</b>'+Studio.all[k].effect+'</span></li>').join('')+'</ul>'
}
// The live synergy panel and sample formations share the combat thresholds.
const effectAmount=(t,v)=>t==='팝아트'?'+'+v+'장 · '+Atelier.pop.power[v]+'%':t==='즉흥'||t==='차가움'?'피해 '+v.toLocaleString('ko-KR')+'마다':'+'+v+(['점묘법','추상'].includes(t)?'':'%');
function mainSummary(t,g){
 if(!schools.has(t)||thresholds(t).length===1&&thresholds(t)[0]===1)return '';
 const rate=mainRate(t,g);
 const list=thresholds(t).flatMap(n=>{
  const grade=t==='신인상주의'?'금':synergyGrade(t,g,n);
  const bonus=Atelier.gradeRate(t,grade,n);
  return [measure(t,n)+' '+(t==='신인상주의'?grade:displayGrade(t,g,n))+(bonus?' +'+bonus+'%':' 고유 효과')]
 });
 return '<p class="mainBonus"><b>메인 · 공격력과 최대 체력 '+(rate?'+'+rate+'%':displayGrade(t,g)?'추가 없음':'대기')+'</b><br>'+list.join('　')+'</p>'
}
function progress(t,g){
 const n=count(g,t),[label,rates]=effects[t],steps=thresholds(t);
 const rank=steps.filter(k=>n>=k).length-1;
 const meter=steps.map((k,i)=>'<span class="'+(rank===i?'current':rank>i?'met':'')+'"><b>'+measure(t,k)+'</b>'+effectAmount(t,rates[i])+'</span>').join('');
 const actual=t==='후기인상주의'?pact(g).attack:value(t,n);
 const grade=displayGrade(t,g,n);
 return '<div class="progress" data-rank="'+grade+'"><div><b>'+label+(t==='후기인상주의'&&actual>20?' 합계':'')+'</b><strong>'+(grade?grade+' · ':'')+measure(t,n)+' · '+(rank<0?'대기':effectAmount(t,actual))+'</strong></div><div class="steps">'+meter+'</div></div>'+mainSummary(t,g)
}
function deckLinks(){
 const recent=builds.map(([t],i)=>plans[t]?'<button class="deckLink" data-build="'+i+'" data-style="'+t+'"><b>'+t+'</b><span>'+plans[t].title+'</span></button>':'').join('');
 const other=builds.map(([t],i)=>plans[t]?'':'<button data-build="'+i+'">'+t+'</button>').join('');
 return '<div class="deckLinks">'+recent+other+'<button class="modernLink" data-tag="추상"><b>입체주의 · 추상</b><span>보상과 피카소 해금　›</span></button><button class="modernLink dadaLink" data-collection><b>뒤샹의 보관함</b><span>퀴즈와 작품 교환　›</span></button>'+Bonds.link()+'</div>'
}
function bondAlbum(){page(Bonds.album(view?[]:groupNow(),quest))}
function diagram(spots,g,t){
 const units=new Map(spots);
 const tiles=list(28,k=>{
  if(!units.has(k))return '<i aria-hidden="true"></i>';
  const id=units.get(k),u=g.find(u=>u.id===id),support=showSupport(t)&&!painters[id].tags.includes(t);
  const label=names[id]+' · '+painters[id].tags[0]+(support?' 지원':'')+' · '+roles[id]+' · '+cost(id)+'코'+(u.seal?' · 화해의 징표':'');
  return '<button data-info="'+id+'" title="'+label+'" aria-label="'+label+'" data-role="'+roles[id]+'"'+(support?' data-support="true"':'')+(u.seal?' data-marked="true"':'')+'>'+art(id)+'<b>'+names[id]+(u.star>1?' ★2':'')+'</b></button>'
 });
 return '<div class="diagram" aria-label="추천 배치"><span>전열 · 상대 방향</span>'+
  list(4,r=>'<div>'+tiles.slice(7*r,7*r+7).join('')+'</div>').join('')+'<span>후열</span></div>'
}
const planChoices=plan=>[plan.early,plan.middle,plan.seven,plan.spots].filter(Boolean);
const planSpots=(plan,size)=>planChoices(plan).find(spots=>spots.length===size)||plan.spots;
const showSupport=t=>t==='팝아트'||t==='초현실주의'||t==='야수주의'||t==='인상주의';
function supportLine(t,g){
 if(!showSupport(t))return '';
 const groups=new Map();
 for(const {id} of g){
  const movement=painters[id].tags[0];
  if(movement===t)continue;
  if(!groups.has(movement))groups.set(movement,[]);
  groups.get(movement).push(names[id])
 }
 return groups.size?'<div class="supportLine"><b>'+(t==='인상주의'?'지원 탱커':'지원')+'</b>'+[...groups].map(([s,n])=>'<span>'+s+' · '+n.join('·')+'</span>').join('')+'</div>':''
}
function printGuide(){
 return '<h4>반복 인쇄는 어떻게 퍼질까요?</h4><div class="popGuide">'+
  thresholds('팝아트').map((n,i)=>'<div><b>'+n+'명</b><span aria-hidden="true"><i>원본</i>'+'<i>인쇄</i>'.repeat(i+1)+'</span><strong>각 '+Atelier.pop.power[i+1]+'%</strong></div>').join('')+
  '</div><p>'+effects.팝아트[2]+'</p>'
}
function combatPlan(t,tab=0,size=plans[t].defaultSize||8){
 const plan=plans[t],spots=planSpots(plan,size);
 const g=planGroup(plan,spots),active=Object.keys(effects).filter(k=>value(k,count(g,k)));
 const tabs=['추천 배치','운영 전략','시너지'].map((s,i)=>'<button data-tab="'+i+'" aria-pressed="'+(i===tab)+'">'+s+'</button>').join('');
 const nav='<nav>'+tabs+'</nav>';
 const levels='<div class="lineup"><b>편성 예시</b>'+planChoices(plan).map(({length:k})=>'<button data-size="'+k+'" aria-pressed="'+(k===size)+'">'+k+'인</button>').join('')+'</div>';
 const summary=progress(t,g)+supportLine(t,g);
 let body;
 if(tab===0){
  const idSet=new Set(spots.map(([,i])=>i));
  const brush=idSet.has(plan.brush)?plan.brush:t==='팝아트'?Atelier.pop.warhol:t==='초현실주의'?(idSet.has(19)?19:53):t==='인상주의'?0:t==='후기인상주의'?5:45;
  const shield=idSet.has(plan.shield)?plan.shield:Atelier.rouault;
  const tip=spots===plan.seven?plan.sevenStep:plan.steps[[plan.early,plan.middle,plan.spots].indexOf(spots)];
  body=levels+'<div>'+summary+'</div>'+diagram(spots,g,t)+'<div class="loadout"><b>나이프　'+names[brush]+'</b><b>붓　'+names[shield]+'</b></div><p>'+tip+'</p>'
 }else if(tab===1){
  body=(t==='후기인상주의'?allianceSummary(g):'')+'<h4>핵심 전략</h4><p>'+plan.core+'</p><h4>승부수</h4><p>'+plan.finish+'</p><h4>상대와 상점에 맞추기</h4><p>'+plan.counter+'</p>'+
    (t==='팝아트'?printGuide():t==='초현실주의'?dreamGuide():'<h4>해금 조건</h4>')+plan.locks.map(id=>'<button class="tagline" data-info="'+id+'"><b>'+names[id]+' · '+cost(id)+'코</b><em>'+(availableCard(id)?unlockStatus(id):'Lv. '+minLevel(id)+'부터')+'</em><span>'+goals()[id][1]+'</span></button>').join('')
 }else{
  const sub=active.filter(k=>k!==t);
  const activated=sub.map(k=>'<button data-tag="'+k+'">'+k+' '+measure(k,count(g,k))+'</button>').join('');
  body=levels+summary+(t==='후기인상주의'?allianceSummary(g):'')+'<p>'+effects[t][2]+'</p><h4>이 편성에서 함께 켜지는 효과</h4><div class="partners">'+activated+'</div>'+partners(t)+'<h4>작품 속 단서</h4><p>'+plan.learn+'</p>'
 }
 page('<article class="guide" data-style="'+t+'" data-part="'+tab+'" data-level="'+size+'"><small>덱 도감　/　'+plan.title+'</small><h2>'+t+'</h2>'+nav+body+
  '<footer><button data-list>덱 도감</button><button data-close>닫기</button></footer></article>')
}
// Show only shared secondary traits, grouped by the link between artists.
function partners(t){
 const build=builds.find(([name])=>name===t);
 if(!build)return '';
 const ids=members(t),links=[];
 for(const id of [...build[1],...(plans[t]?.alt||[])]){
  if(ids.includes(id))continue;
  const p=painters[id];
  const common=p.tags.filter(tag=>!schools.has(tag)&&tag!=='회화가'&&ids.some(k=>painters[k].tags.includes(tag)));
  if(!common.length)continue;
  const lines=common.map(tag=>tag+' · '+ids.filter(k=>painters[k].tags.includes(tag)).map(k=>names[k]).join(', '));
  links.push('<button class="tagline" data-info="'+id+'"><b>'+p.name+' · '+p.tags[0]+'</b><span>'+lines.join('<br>')+'</span></button>')
 }
 return '<h4>다른 사조와 공유하는 서브 시너지</h4>'+links.join('')
}
function example(i){
 const [name,ids,desc,story]=builds[i],g=ids.map(unit);
 if(plans[name])return combatPlan(name);
 const tags=Object.keys(effects).filter(t=>value(t,count(g,t)));
 page('<small>8인 편성 예시 · 모두 1성 기준</small><h2>'+name+'</h2><h4>미술사 이야기</h4><p>'+story.learn+'</p><p>🔍 '+story.look+'</p><h4>운영 방법</h4><p>'+desc+'</p>'+(i>=3?badge(name,g)+'<p>'+effects[name][2]+'</p>'+partners(name):'')+'<h4>활성 조합</h4>'+tags.map(t=>t+' '+measure(t,count(g,t))).join('　')+'<h4>추천 미술가</h4>'+cards(ids)+'<footer><button data-list>덱 도감</button><button data-close>닫기</button></footer>')
}
// Where this round sits in the stage, and when the monsters come.
// The break-in mark of the stage tracker. The banner over the board shows the monster itself.
const raidMark='<svg class="raidMark" viewBox="0 0 80 72" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M12 41Q2 23 10 9L26 22Q40 16 54 22L70 9Q78 23 68 41Q78 68 40 68Q2 68 12 41ZM19 33Q29 55 34 39ZM61 33Q51 55 46 39Z"/></svg>';
const roadIcons={
 monster:'<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M16 5C24 5 27 12 27 18V27L23 24L19.5 27L16 24L12.5 27L9 24L5 27V18C5 12 8 5 16 5ZM12 13A2.3 2.7 0 1 0 12 18.4A2.3 2.7 0 1 0 12 13ZM20 13A2.3 2.7 0 1 0 20 18.4A2.3 2.7 0 1 0 20 13Z"/></svg>',
 duel:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 5 22 21M26 5 10 21M17 24l7-7M15 24l-7-7M22 22l5 5M10 22l-5 5"/></svg>',
 muse:'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="m12 7 13-3 4 19-13 3Z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M10 9 4 11l5 18 9-2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><path d="m20 9 1.8 3.9 4 .4-2.7 3 .9 4-3.7-1.7-3.4 2.3.3-4.1-3.2-2.6 4-1Z" fill="currentColor"/></svg>',
 quiz:'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 5h22v17H16l-6 6v-6H5Z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M12.5 11.5q.5-3 3.7-3 3.5 0 3.5 2.9 0 1.9-2 2.7-1.5.7-1.5 2" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/><circle cx="16.2" cy="19" r="1.5" fill="currentColor"/></svg>'
};
const roadNames={monster:'괴물 전투',duel:'대결',muse:'영감 선택 후 대결',quiz:'퀴즈 특별전 후 대결'};
const roadKind=r=>r<=2?'monster':choices.includes(r)?'muse':r%perStage===0?'quiz':'duel';
function roadStage(s){
 const raiding=!!battle?.raid;
 const cell=(kind,name,text,done,here)=>'<li class="'+kind+(done?' past':here?' now':'')+'"'+(here?' aria-current="step"':'')+' title="'+text+' · '+name+'"><i>'+(kind==='raid'?raidMark:roadIcons[kind])+'</i><b>'+text+'</b></li>';
 return '<ol class="roadBar'+(s===Math.ceil(round/perStage)?' here':'')+'" aria-label="'+s+'스테이지">'+list(perStage,i=>{
  const r=(s-1)*perStage+i+1,here=r===round;
  return cell(roadKind(r),roadNames[roadKind(r)],label(r),r<round||here&&raiding,here)+(Match.raidDue(r)?cell('raid','먹물 괴물 난입','난입',r<round,here&&raiding):'')
 }).join('')+'</ol>'
}
function roadmap(open){
 const stage=Math.ceil(round/perStage),raiding=!!battle?.raid,next=list(last,i=>i+1).find(r=>r>=round&&Match.raidDue(r));
 const loot=next&&Match.spoils(next),n=kind=>loot.filter(k=>k===kind).length;
 const gifts=loot&&[n('base')?'재료 '+n('base'):'',n('work')?'완성 장비 '+n('work'):'',n('kit')?'집게나 재조합기 '+n('kit'):'','물감 '+n('paint')].filter(Boolean).join(' · ');
 return '<div class="roadmap" data-at="'+round+raiding+'"><div class="roadNow"><strong>'+(raiding?'난입':label(round))+'</strong>'+roadStage(stage)+'</div>'+
  '<p>지금 <b>'+(raiding?'먹물 괴물 난입':label(round)+' '+roadNames[roadKind(round)])+'</b>'+(next?'<br>'+(raiding?'이번':'다음')+' 난입 · '+(raiding?'':next===round?'이번 대결 바로 뒤 · ':label(next)+' 대결 뒤 · ')+'보상 '+gifts:'')+'</p>'+
  '<details'+(open?' open':'')+'><summary>전체 '+stages+'스테이지 보기</summary>'+list(stages,i=>roadStage(i+1)).join('')+
  '<p class="roadKey">'+Object.keys(roadIcons).map(k=>'<span><i>'+roadIcons[k]+'</i>'+{monster:'괴물',duel:'대결',muse:'영감',quiz:'퀴즈 특별전'}[k]+'</span>').join('')+'<span class="raid"><i>'+raidMark+'</i>괴물 난입</span></p></details></div>'
}
function refreshRoad(){
 const old=book.open&&book.querySelector('.roadmap');
 // Ranked games redraw every second; leave an unchanged tracker alone so a tap on it is not lost.
 if(old&&old.dataset.at!==round+String(!!battle?.raid))old.outerHTML=roadmap(old.querySelector('details').open);
 if(battle?.raid)$('#library').textContent='덱 도감 · 난입'
}
function library(){
 const g=groupNow();
 page('<small>MITOCHESS　/　'+label(round)+'라운드 · '+wins+'승</small>'+roadmap()+'<h2>덱과 특성</h2>'+deckLinks()+'<p>상점 표시 · 초록 + 새 특성 활성화 / 금색 ↑ 단계 상승 / ★ 구매 시 합성. 배치 효과는 기존 미술가를 유지할 때 기준이에요.</p><h4>예술적 영감</h4><button data-grade="0">영감 도감 · 24종</button>'+(gifts.length?'<br>'+gifts.map(i=>giftsList[i].join(' · ')).join('<br>'):'2-1 · 3-2 · 4-2에 선택해요.')+'<h4>현재 배치 · '+g.length+'명</h4>'+cards(g.map(u=>u.id))+'<h4>보유 특성</h4>'+[...new Set(g.flatMap(u=>painters[u.id].tags))].map(t=>badge(t,g)).join('')+'<h4>전체 미술가</h4>'+cards(painters.flatMap((p,i)=>p.retired?[]:[i])))
}
function info(i,back=false){
 const p=painters[i],g=groupNow();
 const requirement=availableCard(i)?'':i===24?'조각가와 회화가를 2명씩 함께 출전시켜요. 각 분야에 2성 이상이 한 명씩 있어야 해요.':goals()[i][1];
 page('<small>ARTIST　/　미술가 수첩</small><div class="bio">'+art(i)+'<div><h2>'+p.name+'</h2>'+p.role+' · '+p.c+'물감</div></div><p>'+(requirement?'🔒 '+requirement+'<br>':'')+p.note+'</p>'+signatureInfo(i)+'<h4>미술사조 · 분야 · 표현 특성</h4>'+p.tags.map(t=>'<button class="tagline" data-tag="'+t+'"><b>'+t+'</b><em>'+(value(t,count(g,t))?'활성':'대기')+'</em></button>').join('')+'<footer>'+(back?'<button id="prev">돌아가기</button>':'<button data-list>덱 도감</button>')+'<button data-close>확인</button></footer>')
}
const modernTracks=[
 ['note',modern.kandinsky,'♪ 음표','나이프 또는 붓'],
 ['grid',modern.mondrian,'▦ 격자','무료 새로고침']
];
function artTrack(key){
 return Atelier.rewardProgress(quest.art,battle?.damage,key)
}
function artMeters(only){
 if(view)return '';
 return '<div class="artMeters">'+modernTracks.filter(([key])=>!only||only===key).map(([key,id,title,prize])=>
  '<button data-info="'+id+'" data-meter="'+key+'"><b>'+title+' · '+names[id]+'</b><strong></strong><progress max="'+modern[key]+'" aria-label="'+title+' 누적 피해"></progress><span>'+prize+'</span><em></em></button>'
 ).join('')+'</div>'
}
function refreshMeters(){
 for(const meter of book.querySelectorAll('[data-meter]')){
  const key=meter.dataset.meter,{earned,remainder}=artTrack(key);
  meter.querySelector('strong').textContent=Math.floor(remainder).toLocaleString('ko-KR')+' / '+modern[key].toLocaleString('ko-KR');
  meter.querySelector('progress').value=remainder;
  meter.querySelector('em').textContent=earned?'전투 후 ×'+earned:''
 }
}
function artGuide(g){
 const pic=modern.picasso;
 page('<article class="guide modern" data-style="추상"><small>서브 시너지　/　현재 출전</small><h2>입체주의 · 추상</h2>'+
  progress('추상',g)+'<p>'+effects.추상[2]+'</p>'+cards(members('추상'),g,true,true)+
  '<h4>두 자리를 활용하는 법</h4><p>1코 아르프와 2코 피카비아로 일찍 시작할 수 있어요. 5코 칸딘스키는 장비를, 몬드리안은 무료 새로고침을 줘요. 한 명만 출전해도 보상을 쌓아요.</p>'+
  artMeters()+'<p>각자 깎은 적 체력만 세요. 전투 후 보상을 받고 남은 피해량은 다음 라운드로 넘겨요.</p>'+
  '<button data-info="'+pic+'" class="tagline"><b>피카소 · 5코</b><em>'+unlockStatus(pic)+'</em><span>'+goals()[pic][1]+'<br>해금 후 7레벨 이상이고 재고가 있는 다음 라운드 상점에 나와요.</span></button>'+
  '<h4>입체주의 2명 · 적 방어 약화</h4><p>4코 브라크를 앞에, 피카소를 뒤에 두세요. '+effects.입체주의[2]+'</p>'+
  '<footer><button data-list>덱 도감</button><button id="prev">돌아가기</button></footer></article>')
}
function tagPage(t,sample=null){
 const ids=members(t),formation=sample||groupNow();
 const context=sample?sample.length+'인 편성 예시':'현재 출전';
 if(t==='추상')return artGuide(formation);
 if(Dada.traits.includes(t)){
  page('<small>'+context+'　/　뒤샹</small><h2>'+t+'</h2>'+badge(t,formation)+'<p>'+effects[t][2]+'</p>'+
   cards(ids,formation,true)+(!view?'<button class="dadaLink" data-collection>작품 보관함　·　'+quest.dada.collection.length+'점　›</button>':'')+
   '<footer><button data-list>덱 도감</button><button id="prev">돌아가기</button></footer>');return
 }
 if(plans[t]){
  const index=builds.findIndex(([name])=>t===name);
  const basis='같은 화가는 한 번만 세요.';
  page('<article class="guide" data-style="'+t+'"><small>'+context+'　/　'+plans[t].title+'</small><h2>'+t+'</h2>'+
   progress(t,formation)+(t==='초현실주의'&&!sample?dreamReport(players()[view],formation):'')+(t==='후기인상주의'?allianceSummary(formation):'')+'<p>'+effects[t][2]+'</p><button class="toPlan" data-build="'+index+'">추천 배치와 운영 전략　›</button>'+
   '<h4>사조에 속한 화가</h4><p>'+basis+' 편성에 없는 화가는 흑백이에요.</p>'+cards(ids,formation,true)+
   partners(t)+'<footer><button data-list>덱 도감</button><button id="prev">돌아가기</button></footer></article>');
  return
 }
 page('<small>'+context+'　/　공유 특성</small><h2>'+t+'</h2>'+badge(t,formation)+mainSummary(t,formation)+'<p>해당 특성을 가진 출전 미술가에게 적용돼요. 같은 미술가는 한 명만 계산해요.</p><p>'+(effects[t][2]||'')+(ids.length<thresholds(t)[0]?'현재 한 명뿐이라 추가 카드가 필요해요.':'')+'</p>'+(t==='즉흥'||t==='차가움'?artMeters(t==='즉흥'?'note':'grid'):'')+cards(ids,formation,false,!schools.has(t))+partners(t)+'<footer><button data-list>전체 도감</button><button id="prev">돌아가기</button></footer>')
}
// The quiz uses the five offer columns. The shop, reservations and free rerolls stay intact.
const fieldNow=()=>battle?.formation??me.units.slice(0,28);
// Once answered, the quiz stays a moment longer: a green line round a right choice, or a red line round the right answer after a wrong one.
const markTime={right:900,wrong:1500};
let marked=null,shopBack=-1e9;
function dadaQuiz(){
 const state=quest.dada,seen=marked?.state===state&&marked.round===round&&state.answered&&state.question!=null&&performance.now()<marked.until?marked:null;
 if(view||me.ended||!seen&&(!Dada.prepare(state,round,fieldNow())||state.folded))return '';
 const [,,prompt,truth]=Dada.questions[state.question];
 const mark=(text,i)=>!seen?'':text===truth?seen.correct?'right':'truth':i===seen.pick?'miss':'rest';
 const choice=(text,i)=>{const m=mark(text,i);return '<button data-answer="'+i+'" data-round="'+round+'"'+(m?' data-mark="'+m+'"':'')+'><i>'+({right:'✓',truth:'✓',miss:'✕'}[m]||i+1)+'</i>'+text+'</button>'};
 return '<section id="dadaQuiz"'+(seen?' class="'+(seen.correct?'solved':'missed')+'"':'')+' aria-label="뒤샹의 미술 퀴즈">'+
  '<div class="dadaStamp" aria-hidden="true"><span>D<span>A</span><span>D</span>A</span></div>'+
  '<div class="dadaBody"><header role="status"><b>'+(!seen?'뒤샹의 퀴즈':seen.correct?'정답이에요!':'아쉬워요')+'</b><span>'+(!seen?'작품 '+state.collection.length+'점':seen.correct?'작품 +1':'정답은 '+truth)+'</span><button data-show-shop>상점 보기　›</button></header>'+
  '<h4 id="dadaPrompt">'+prompt+'</h4><div role="group" aria-labelledby="dadaPrompt">'+
  state.choices.map(choice).join('')+'</div></div></section>'
}
function updateDadaAction(){
 const s=quest.dada,btn=$('#dadaAction'),n=s.collection.length,fewest=Math.min(...Dada.trades.keys());
 const active=Dada.active(fieldNow());
 const visible=!view&&!me.ended&&selected<0&&(active||n||s.records.length);
 btn.hidden=!visible;$('#sell').hidden=visible;
 if(!visible)return;
 const resume=active&&s.round===round&&s.folded&&!s.answered;
 const record=s.records[0];
 const result=record?.round===round?(record.correct?'정답 · 작품 +1':'정답은 '+Dada.questions[record.question][3]):'';
 btn.classList.toggle('tradeReady',n>=fewest);
 btn.dataset.resume=resume?'yes':'no';
 btn.innerHTML='<strong>'+(resume?'퀴즈 열기':'작품 '+n+'점 · '+(n>=fewest?'교환':'보관함'))+'</strong>'+
  '<small>'+(resume?'소장 작품 '+n+'점':result||[...Dada.trades].map(t=>t.join('점 → ')).join('　·　'))+'</small>'
}
function collectionPage(notice=''){
 const s=quest.dada,n=s.collection.length;
 const owned=s.collection.map(id=>{
  const [artist,title]=Dada.questions[id];
  return '<li><b>〈'+title+'〉</b> '+artist+'</li>'
 }).join('');
 const records=s.records.map(({round:r,question,correct})=>{
  const [,title,prompt,answer]=Dada.questions[question];
  return '<li><b>'+label(r)+'　'+(correct?'정답':'오답')+'</b> '+prompt+'<small>정답　'+answer+' · 〈'+title+'〉</small></li>'
 }).join('');
 const trade=[...Dada.trades].map(([size,amount])=>
  '<button data-trade="'+size+'" '+(n<size||view||me.ended?'disabled':'')+'><span>작품 '+size+'점</span><strong>물감 +'+amount+'</strong></button>').join('');
 page('<article class="dadaBook"><small>다다이즘　/　반예술 · 레디메이드</small><h2>뒤샹의 작품 보관함</h2>'+
  '<button class="tagline" data-info="'+Dada.id+'"><b>뒤샹 · 3코 공격수</b><em>4레벨부터</em><span>출전하면 매 라운드 한 문제를 풀어요. 대기석에서도 작품과 기록은 유지돼요. 마지막 뒤샹을 팔면 둘 다 사라져요.</span></button>'+
  '<h4>내 작품 '+n+'점　·　물감 '+paint+'개</h4><div class="dadaTrades">'+trade+'</div>'+
  '<p class="dadaNote" role="status">'+(notice||'원할 때 교환하세요. 먼저 얻은 작품부터 사용해요.')+'</p>'+
  (owned?'<ul>'+owned+'</ul>':'')+
  (records?'<details><summary>지난 문제와 정답 · '+s.records.length+'개</summary><ol>'+records+'</ol></details>':'')+
  '<footer><button data-list>덱 도감</button><button data-close>닫기</button></footer></article>')
}
function exchangeWorks(size){
 if(view||me.ended||!book.open||!book.querySelector('.dadaBook'))return;
 const gain=Dada.exchange(quest.dada,size);
 if(!gain)return;
 paint+=gain;
 const message='작품 '+size+'점 교환 · 물감 +'+gain;
 logEvent(message);clear();draw();sync();collectionPage(message)
}
function giveAnswer(button){
 if(+button.dataset.round!==round||me.ended||!button.isConnected)return;
 const state=quest.dada,pick=+button.dataset.answer,result=Dada.answer(state,round,fieldNow(),pick);
 if(!result)return;
 const {correct,artist,work,answer}=result,wait=correct?markTime.right:markTime.wrong;
 logEvent(correct?'뒤샹 · '+artist+' 〈'+work+'〉 소장':'뒤샹 · 오답 · 정답은 '+answer);
 const mine=marked={state,round,pick,correct,until:performance.now()+wait};
 clear();draw();
 setTimeout(()=>{
  if(marked!==mine)return;
  marked=null;
  if(board.hidden||view||me.ended)return;
  // The cards come back under the finger, so a late tap on the quiz must not buy one.
  draw();guardShop();shopBack=performance.now()
 },wait)
}
let guardUntil=0;
function guardShop(){guardUntil=performance.now()+330}

// Technique selection is independent of inspirations. It waits for the current
// fight and any earlier dialog, and is rechecked after auto-deployment.
const styleOf=q=>Object.hasOwn(Dream.styles,q?.technique)?Dream.styles[q.technique]:null;
function dreamReport(q,formation){
 const s=Dream.status(formation),style=styleOf(q);
 if(!style&&!s.n)return '';
 const caption=style?style.name+' · '+(s.active?'활성':'3명부터 활성'):'기법 선택 · 출전 '+s.n+'/3명　2성 이상 '+s.stars+'/2명';
 return '<div class="dreamReport"><b>✧ '+caption+'</b>'+(style?'<span>'+style.rule+'</span>':'')+'</div>'
}
const focusIcons={
 shift:'M8 17H35L28 10M40 31H13L20 38M12 10V6M10 8H14M36 38V42M34 40H38',
 copy:'M24 7V41M21 16C6 0 1 21 12 24C0 34 17 45 21 29ZM27 16C42 0 47 21 36 24C48 34 31 45 27 29Z',
 auto:'M5 34C9 12 27 5 22 20S-1 43 18 31S45 8 36 10S19 39 32 36Q40 34 43 22'
};
function styleCards(choose){
 return '<div class="techChoices">'+Object.entries(Dream.styles).map(([key,d])=>{
  const tag=choose?'button':'div';
  return '<'+tag+' class="techChoice '+key+'" '+(choose?'data-tech="'+key+'"':'')+'>'+
   '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="'+focusIcons[key]+'"/></svg><small>'+d.type+'</small><b>'+d.name+'</b>'+
   '<span>'+d.rule+'</span>'+(choose?'<strong>선택하기</strong>':'<i>'+d.art+'</i>')+'</'+tag+'>'
 }).join('')+'</div>'
}
function dreamGuide(){
 return '<h4>기법 선택 · 게임당 한 번</h4><p>서로 다른 3명 이상을 출전시키고 그중 2명을 2성 이상으로 올리세요. 선택은 유지되고, 3명 미만이면 효과가 쉬어요.</p>'+styleCards(false)+
  '<p>재료는 다른 재료로, 완성 장비는 다른 완성 장비로 변해요. 화해의 징표는 변하지 않아요.</p>'+
  '<p>환영은 최대 체력이 가장 큰 초현실주의 화가의 체력 25%를 얻어요. 시너지와 패배 피해에 포함되지 않아요.</p>'
}
function transformItems(){
 if(!Dream.change(me,quest,round))return '';
 clear();
 const text='데페이즈망 · 전장과 보관함 장비 변환 완료 · 대기석 유지';
 logEvent(text);return text
}
function stylePrompt(){
 quest.prompted=true;
 page('<article class="techPage"><small>초현실주의　 /　 '+label(round)+'</small><h2>꿈을 그리는 방법</h2><p>이번 게임에서 쓸 기법 하나를 고르세요. 초현실주의 3명부터 효과가 켜져요.</p>'+
 styleCards(true)+'<p class="footnote">재료와 완성 장비는 미리보기 없이 자동 변환돼요. 화해의 징표는 바뀌지 않아요.</p></article>')
}
function chooseStyle(id){
 if(!Object.hasOwn(Dream.styles,id)||battle||view||me.ended||me.technique||!Dream.status(me.units).ready)return;
 me.technique=id;
 const note='초현실주의 · '+styleOf(me).name;
 logEvent(note);book.close();clear();draw(note);sync()
}
const needsExhibition=()=>round%perStage===0&&me.collected!==round;
const isShowOpen=()=>book.open&&book.querySelector('.exhibitPage');
const canPick=show=>show.phase==='turn';
function enterQuiz(){
 const show=quest.exhibition;
 if(channel.solo){
  quest.questionOrder??=Dream.quizOrder();
  Dream.soloStart(show,quest.questionOrder.pop(),performance.now())
 }else if(!quest.entering){
  const current=quest;
  current.entering=true;
  sync(false,{round,enter:true},()=>{}).finally(()=>{current.entering=false})
 }
}
function submitQuiz(answer){
 const show=quest.exhibition;
 if(!show||!needsExhibition()||show.phase!=='question'||quest.answering||me.ended)return;
 if(channel.solo){
  Dream.soloAnswer(show,answer,performance.now(),players().filter(q=>q.bot&&living(q)).length);
  show.phase='review';show.until=performance.now()+Dream.reviewMs;
  exhibitPopup();return
 }
 const current=quest;
 current.answering=true;
 for(const b of book.querySelectorAll('[data-speed]'))b.disabled=true;
 sync(false,{answer,round},()=>{}).finally(()=>{
  current.answering=false;
  if(current===quest&&isShowOpen()&&current.exhibition.phase==='question')quizPanel(current.exhibition)
 })
}
function quizPanel(show){
 const phase=show.phase,play=phase==='question',row=Dream.questions[show.question];
 const title=play?'미술 퀴즈':phase==='answered'?'답을 제출했어요':phase==='start'?'잠시 후 시작해요':'참가자를 기다려요';
 const body=play?'<h3>'+row[0]+'</h3><div class="quizAnswers">'+show.order.map((option,i)=>
  '<button data-speed="'+i+'" '+(quest.answering?'disabled':'')+'><b>'+(i+1)+'</b>'+row[option+1]+'</button>').join('')+'</div>':
  '<p>'+(phase==='join'?show.count+'명 입장 · 시간이 되면 모인 인원으로 시작해요.':phase==='answered'?'다른 참가자가 답을 제출하면 선택 순서가 나와요.':'같은 문제에 한 번만 답할 수 있어요.')+'</p>';
 page('<article class="exhibitPage quizPanel"><small>스테이지 '+round/perStage+'　 /　 특별전'+(channel.solo?' · AI 연습':'')+'</small>'+
  '<div class="quizHead"><h2>'+title+'</h2><b data-clock></b></div><progress max="1" value="1"></progress>'+body+
  '<p class="footnote">정답자는 빠른 순으로, 오답자는 그 뒤에 추첨 순으로 골라요. 시간 초과는 마지막이에요.</p></article>');
 setClock()
}
function setClock(){
 if(!isShowOpen())return;
 const s=quest.exhibition;
 if(!s||s.round!==round)return;
 const ms=s.until-performance.now(),start=s.phase==='start';
 if(s.phase==='review'&&ms<=0&&channel.solo){s.phase='turn';s.until=Infinity;exhibitPopup();return}
 if(start&&ms<=15000){s.phase='question';quizPanel(s);return}
 if(channel.solo&&s.phase==='question'&&ms<=0){submitQuiz(-1);return}
 const remaining=start?ms-15000:ms;
 const clock=book.querySelector('[data-clock]');
 if(clock)clock.textContent=Number.isFinite(remaining)?Math.max(0,Math.ceil(remaining/1000))+'초':'';
 const bar=book.querySelector('progress');
 if(bar)bar.value=Number.isFinite(remaining)?Math.max(0,remaining/(start?2000:s.phase==='join'?12000:15000)):1
}
function exhibitPopup(note=''){
 const show=quest.exhibition;
 if(!show||show.round!==round)return;
 quest.shown=round;
 if(!show.phase||show.phase==='entry')enterQuiz();
 if(show.phase==='review'){
  const [prompt,answer]=Dream.questions[show.question];
  const label=show.result==='correct'?'맞았어요!':show.result==='wrong'?'오답이에요':'시간이 끝났어요';
  page('<article class="exhibitPage answerReview" role="status"><small>'+label+'</small><h3>'+prompt+'</h3>'+
   '<strong>정답 · '+answer+'</strong><p>잠시 후 미술가를 선택해요 · <b data-clock></b></p></article>');
  setClock();return
 }
 if(!['turn','queue'].includes(show.phase))return quizPanel(show);
 const turn=canPick(show);
 const copy=me.technique==='copy'&&Dream.status(me.units).active;
 const cards=show.offers.map(({id,gear,taken},i)=>
  '<button data-pick="'+i+'" data-cost="'+cost(id)+'" '+(!turn||taken||quest.picking?'disabled':'')+'>'+
  '<small>'+cost(id)+'코 · '+roles[id]+'</small>'+art(id)+'<b>'+names[id]+'</b>'+
  '<span>'+iconOf(gear)+Studio.all[gear].name+'</span>'+(Studio.all[gear].gist?'<em>'+Studio.all[gear].gist+'</em>':'')+'<strong>'+(taken?'선택 완료':turn?'받기':'대기')+'</strong></button>'
 ).join('');
 const gift=round<Studio.revivalRound?'장비 1개':'미의 부활템 1개';
 const answer=Dream.questions[show.question][1];
 const result=show.result==='correct'?'정답 · '+answer:(show.result==='wrong'?'오답':'시간 초과')+' · 정답은 '+answer;
 const caption=turn?(copy?'데칼코마니 · 같은 화가 2장과 '+gift+'를 받아요.':'한 세트를 골라 화가 1장과 '+gift+'를 받으세요.'):'앞 순서 참가자가 선택 중이에요.';
 page('<article class="exhibitPage"><small>스테이지 '+round/perStage+'　 /　 특별전 · '+result+'</small>'+
  '<div class="quizHead"><h2>'+show.rank+'순위 · '+(turn?'지금 고르세요':'내 차례를 기다려요')+'</h2>'+(channel.solo?'':'<b data-clock></b>')+'</div>'+
  '<p>'+caption+'</p><div class="exhibitGrid">'+cards+'</div><p class="footnote" role="status">'+
  (note||(!channel.solo&&turn?'시간이 지나면 왼쪽부터 자동 선택해요. ':'')+'대기석이 꽉 차면 전장에 임시 배치해요. 재고 부족 시 물감으로 지급해요.')+'</p>'+
  (channel.solo?'<button class="postpone" data-close>먼저 배치하기</button>':'')+'</article>');
 setClock()
}
function deliverExhibit({id,gear,count,amount}){
 if(!needsExhibition()||me.ended)return;
 me.collected=round;
 let got=0;
 for(let i=0;i<count;i++){
  if(!receive(id)){
   // Keep normal instant merges, even with a full bench.
   const pos=me.units.lastIndexOf(null,27);
   if(pos<0)break;
   const fits=me.units.slice(0,28).filter(Boolean).length<me.level;
   me.units[pos]={...unit(id),temporary:fits?'open':'excess'}
  }
  got++
 }
 const extra=(amount-got)*cost(id);
 paint+=extra;quest.gear[gear]++;
 const text='특별전 · '+names[id]+' '+got+'장 + '+Studio.all[gear].name+(extra?' · 대체 물감 +'+extra:'');
 if(book.querySelector('.exhibitPage')&&book.open)book.close();
 logEvent(text);clear();startPreparation();draw(text);sync()
}
function takeExhibit(i){
 const show=quest.exhibition,card=show?.offers[i];
 if(!needsExhibition()||!card||!canPick(show)||card.taken||quest.picking||battle||view||me.ended||show.round!==round)return;
 if(channel.solo){
  const amount=me.technique==='copy'&&Dream.status(me.units).active?2:1;
  return deliverExhibit({...card,amount,count:Math.min(amount,stock()[card.id])})
 }
 const current=quest;
 current.picking=true;exhibitPopup('공동 재고 확인 중…');
 sync(false,{slot:i,round},()=>{}).finally(()=>{
  current.picking=false;
  if(current===quest&&!board.hidden&&needsExhibition()&&book.open&&book.querySelector('.exhibitPage')){
   exhibitPopup(current.exhibition.offers[i].taken?'다른 참가자가 먼저 골랐어요. 남은 세트를 선택하세요.':'다시 선택해 주세요.')
  }
 })
}
function updateExhibit(show){
 if(!show||!needsExhibition()||show.round!==round||me.ended)return;
 if(channel.solo)return;
 const prev=quest.exhibition;
 const changed=prev?.round!==round||prev.phase!==show.phase||prev.count!==show.count||JSON.stringify(prev.offers)!==JSON.stringify(show.offers);
 show.until=performance.now()+show.ms;
 quest.exhibition=show;
 if(show.receipt)return deliverExhibit(show.receipt);
 if((changed||show.phase==='entry'&&!quest.entering)&&isShowOpen())exhibitPopup();
 else promptRewards()
}
function promptRewards(force=false){
 if(board.hidden||me.ended||battle||view||book.open)return false;
 if((quest.hand||quest.trial)&&choices[gifts.length]===round){showDraft();return true}
 if(!me.technique&&Dream.status(me.units).ready&&(force||!quest.prompted)){
  stylePrompt();return true
 }
 if(needsExhibition()&&(force||quest.shown!==round)){
  if(quest.exhibition?.round!==round){
   if(channel.solo)quest.exhibition=Dream.exhibition(round,stock());
   else{
    if(force){say('특별전 준비 중이에요');sync()}
    return true
   }
  }
  exhibitPopup();return true
 }
 return false
}

const historyPages=[];
let quizTimer;
book.addEventListener('close',()=>{if(!isShowOpen())clearInterval(quizTimer)});
book.addEventListener('close',()=>{historyPages.length=0;promptRewards()});
function rememberPage(){historyPages.push({html:book.innerHTML,top:book.scrollTop})}
book.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(d.studio!=null||d.craft!=null||d.equip!=null||d.remove!=null)return workAction(d);
 if(d.speed!=null){guardShop();return submitQuiz(+d.speed)}
 if(d.answerTrial!=null||d.prize!=null)return trialAction(d);
 if(d.tech!=null)return chooseStyle(d.tech);
 if(d.pick!=null){if(e.detail>1&&performance.now()<guardUntil)return;return takeExhibit(+d.pick)}
 if(d.collection!=null)return collectionPage();
 if(d.bonds!=null){historyPages.length=0;return bondAlbum()}
 if(d.bond!=null){
  const top=book.scrollTop,html=Bonds.card(+d.bond,quest,ids=>cards(ids));
  bondAlbum();book.scrollTop=top;rememberPage();page(html);return draw()
 }
 if(d.trade!=null)return exchangeWorks(+d.trade);
 if(d.stock!=null)return inventoryPage();
 if(d.practice!=null&&!channel.ranked){paint+=10;book.close();draw();return}
 if(d.restart!=null){book.close();begin(channel.ranked);return}
 if(d.quit!=null&&me.ended){
  book.close();clearInterval(timer);board.hidden=true;key=null;
  $('#leave').click();return
 }
 if(d.leave!=null){book.close();$('#home').click();return}
 if(d.gift!=null||d.swap!=null)return draftAction(d);
 if(d.grade!=null)return museGuide(+d.grade);

 if(d.tab!=null||d.size!=null){
  const plan=b.closest('.guide').dataset;
  return combatPlan(plan.style,Number(d.tab??plan.part),Number(d.size??plan.level))
 }
 if(d.build!=null){historyPages.length=0;return example(+d.build)}
 if(d.list!=null){historyPages.length=0;return library()}
 if(d.info!=null){rememberPage();return info(+d.info,true)}
 if(d.tag){
  if(b.closest('.partners')){
   const sample=b.closest('.guide').dataset;
   const spots=planSpots(plans[sample.style],Number(sample.level));
   rememberPage();return tagPage(d.tag,planGroup(plans[sample.style],spots))
  }
  if(!book.querySelector('#prev')||book.querySelector('.bio')){
   rememberPage();return tagPage(d.tag)
  }
  return
 }
 if(b.id==='prev'){
  const prior=historyPages.pop();
  if(!prior)return library();
  book.innerHTML=prior.html;refreshMeters();book.scrollTop=prior.top;return
 }
 book.close()
};
window.addEventListener('keydown',e=>{if(!board.hidden&&e.key==='Escape'){stopDrag();e.stopImmediatePropagation()}},true);
$('#library').onclick=library;
const stages=5,perStage=6,last=stages*perStage,choices=[perStage+1,2*perStage+2,3*perStage+2];
const {starter,drawArtist,shares,stockRules,odds,copies,availableStock,botRoster}=poolTools(painters,unit,choices,()=>round);
const label=r=>Math.ceil(r/perStage)+'-'+((r-1)%perStage+1);
const minLevel=id=>odds.findIndex(row=>row[cost(id)-1]>0)+1;
const req=[0,2,2,4,6,20,30,46,62,90,0];
const maxLife=100;
function defeatDamage(r,survivors){
 const stage=Math.ceil(r/perStage);
 return stage+survivors*(stage>=3?2:1)
}
const pools=list(5,i=>painters.flatMap((p,j)=>p.c===i+1&&!p.retired?[j]:[]));
let quest;
const income=n=>7+[10,20,30,40,50].filter(k=>n>=k).length;
const fauveQuest=Atelier.fauveQuest;
const locks=[24,6,27,28,29,30,42,fauveQuest.id,modern.picasso,Atelier.vanGogh.id];
function resetQuest(){
 quest={progress:{},hand:null,dada:Dada.start(),open:new Set(),queue:[],completed:new Set(),stars:new Set(),heal:0,hits:0,realism:0,bursts:0,rolls:0,free:0,wait:0,gear:Studio.open(),tongs:3,reforge:0,transformed:0,art:{note:0,grid:0},log:[]}
}
function logEvent(text){quest.log.unshift(label(round)+' · '+text);quest.log.length=Math.min(12,quest.log.length)}
function goals(){
 const g=me.units.slice(0,28),star=i=>quest.stars.has(i);
 return {
 24:Atelier.workshopGoal(g),
 [modern.picasso]:Atelier.picassoGoal(quest.stars),
 [Atelier.vanGogh.id]:Atelier.vanGoghGoal(g,quest.stars),
 6:[star(24)&&quest.heal>=2000,(star(24)?'✓ ':'')+'베로키오 2성 · 르네상스 회복 '+Math.floor(quest.heal)+'/2000'],
 27:[star(0),'모네 2성 달성'],
 28:[star(27),'드가 2성 달성'],
 42:[g.some(u=>u?.id===41)&&g.some(u=>u?.id===25),'시냐크와 피사로 함께 출전 · '+[41,25].filter(id=>g.some(u=>u?.id===id)).length+'/2명'],
 [fauveQuest.id]:[quest.bursts>=fauveQuest.bursts,'야수주의 '+fauveQuest.min+'명 이상 출전 시 원색 폭발 '+Math.min(quest.bursts,fauveQuest.bursts)+'/'+fauveQuest.bursts+'회'],
 // Either movement can open Manet, but the two tallies are never added together.
 29:[quest.hits>=impressionRules.manetHits||quest.realism>=impressionRules.manetRealism,'인상주의 추가 타격 '+Math.min(quest.hits,impressionRules.manetHits)+'/'+impressionRules.manetHits+'회 또는 사실주의 추가 타격 '+Math.min(quest.realism,impressionRules.manetRealism)+'/'+impressionRules.manetRealism+'회 (합산 안 됨)'],
 30:[quest.rolls>=4,'Lv.4 이하 직접 새로고침 '+quest.rolls+'/4'+(me.level>4&&quest.rolls<4?' · 기회 종료':'')]
 }
}
function unlock(){
 for(const u of me.units)if(u?.star>=2)quest.stars.add(u.id);
 const checks=goals(),news=[];
 const gain=awardSeals(me);
 if(gain)logEvent('화해의 징표 +'+gain+'개 · 총 '+me.seals+'개');
 for(const i of locks)if(!quest.open.has(i)&&checks[i][0]){
  quest.open.add(i);quest.queue.push(i);unveiled.push(i);news.push(names[i]+(me.level<minLevel(i)?' (Lv. '+minLevel(i)+')':''));logEvent(names[i]+' 해금')
 }
 return [gain?'화해의 징표 +'+gain+'개 · 왼쪽 화해 버튼을 눌러요':'',news.length?news.join(' · ')+' 해금 · 조건 충족 시 다음 라운드 보장':''].filter(Boolean).join('　')
}
const availableCard=i=>!locks.includes(i)||quest.open.has(i);
const shopEligible=id=>availableCard(id)&&!quest.completed.has(id);
// Who can fill a slot of this tier. Locked artists never appear. A tier that is sold out leaves the slot undefined ("품절"),
// because raising the other tiers would change the odds. A bought slot is null.
const shopPool=(tier,left)=>pools[tier].filter(id=>left[id]>0&&shopEligible(id));
function inventoryPage(){
 const left=stock(),row=odds[me.level-1];
 const groups=pools.map((ids,t)=>{
  const share=shares(shopPool(t,left),left);
  return '<h4>'+ (t+1)+'포인트 · 미술가당 '+stockRules.limits[t]+'장</h4>'+ids.map(id=>{
   const chance=row[t]*(share.get(id)||0);
   return '<button class="tagline" data-info="'+id+'"><b>'+names[id]+' · '+left[id]+'장 남음</b><em>'+(quest.completed.has(id)?'3성 완성':availableCard(id)?chance.toFixed(2)+'%':'잠김')+'</em></button>'
  }).join('')
 }).join('');
 page('<small data-inventory>공동 카드 재고</small><h2>생존 '+players().filter(living).length+' / '+players().length+'</h2><p>전장과 대기석의 1·2·3성은 각각 1·3·9장을 사용해요. 판매하거나 탈락하면 바로 상점으로 돌아가요. 확률은 상점 한 칸 기준이에요. 같은 코스트에서는 모든 사조가 같은 확률로 나오고, 한 사조에 화가가 여럿이면 그 안에서 똑같이 나눠요.</p>'+groups+'<footer><button data-close>닫기</button></footer>')
}
function unlockStatus(id){
 if(!availableCard(id))return '🔒';
 if(!quest.queue.includes(id))return '해금 완료';
 if(me.level<minLevel(id))return 'Lv. '+minLevel(id)+'부터 보장';
 return stock()[id]>0?'다음 라운드 보장':'재입고 대기'
}
function ledger(){
 const checks=goals();
 page('<small>MITOCHESS　/　이번 게임</small><h2>해금과 수입</h2>'+dreamReport(me,fieldNow())+'<button class="dadaLink" data-collection>뒤샹 · 보관함 '+quest.dada.collection.length+'점　›</button><button data-stock>공동 카드 재고</button><br><b>물감 '+paint+' · 예상 수입 +'+income(paint)+'</b><p>라운드 종료 잔액 기준 · 기본 7<br>10마다 +1 · 50 이상이면 최대 +5</p><h4>내 누적 피해 · 전투 종료 시 지급</h4>'+artMeters()+'<h4>미술가 해금 · '+quest.open.size+'/'+locks.length+'</h4>'+locks.map(i=>'<button class="tagline" data-info="'+i+'"><b>'+names[i]+' · '+cost(i)+'물감</b><em>'+(unlockStatus(i))+'</em><span>'+checks[i][1]+'</span></button>').join('')+'<h4>최근 정산과 선물</h4>'+quest.log.join('<br>')+'<footer>'+(channel.ranked?'':'<button data-practice>연습 물감 +10</button>')+'<button data-close>닫기</button></footer>')
}
function patron(g){
 const star=Math.max(0,...g.filter(u=>u.id===30).map(u=>u.star));
 if(!star)return '';
 if(quest.wait>0){quest.wait--;return ''}
 quest.wait=Math.random()<.5?0:1;
 const r=Math.random(),bonus=star===3?1:0;
 let text;
 if(r<.45){const n=(r<.3?3:5)+bonus*2;paint+=n;text='물감 +'+n}
 else if(r<.70){
  const left=stock(),pool=pools[bonus+Math.floor(Math.random()*2)].filter(availableCard);
  const id=drawArtist(pool,left);
  if(id==null){paint+=2;text='물감 +2'}
  else{
   text='카드 선물 추첨';
   sync(false,id,ok=>{
    if(me.ended)return;
    const msg=ok&&receive(id);
    if(!msg)paint+=cost(id);
    const note=msg?names[id]+' 카드':'대체 물감 +'+cost(id);
    logEvent('페기의 선물 · '+note);draw(note);sync()
   })
  }
 }else if(r<.85){quest.free+=2+bonus;text='무료 새로고침 +'+(2+bonus)}
 else if(r<.95&&me.level<10){gain(4+bonus*4);text='경험치 +'+(4+bonus*4)}
 else {const i=Studio.pick();quest.gear[i]+=1+bonus;text=Studio.all[i].name+' ×'+(1+bonus)}
 logEvent('페기의 선물 · '+text);return text
}

const oddsPercent=w=>Number(w.toFixed(1))+'%';
function levelPanel(){
 const rates=odds[me.level-1].map((w,i)=>'<span class="rollRate" data-cost="'+(i+1)+'"><span>'+(i+1)+'코</span> <strong>'+oddsPercent(w)+'</strong></span>').join('');
 const exp=me.level===10?'최고 레벨':'XP '+xp+' / '+req[me.level];
 return '<div class="col levelCol">'+
  '<button id="prob" aria-haspopup="dialog" aria-label="레벨 '+me.level+' · 전체 확률표">Lv. '+me.level+'</button><small>'+exp+'</small>'+
  '<progress aria-label="경험치" max="'+(req[me.level]||1)+'" value="'+(me.level===10?1:xp)+'"></progress>'+
  '<button id="shopOdds" aria-haspopup="dialog" title="현재 상점 한 칸의 등장 확률 · 레벨별 확률표 보기">'+rates+'</button>'+
  '<button class="gold" id="xp"></button></div>'
}
function showOdds(){
 const cells=row=>row.map(w=>'<td>'+oddsPercent(w)+'</td>').join('');
 const header=['레벨','1코','2코','3코','4코','5코'].map(t=>'<th scope="col">'+t+'</th>').join('');
 const rows=odds.map((row,i)=>'<tr'+(i+1===me.level?' class="effective" aria-current="true"':'')+'><th scope="row">Lv. '+(i+1)+'</th>'+cells(row)+'</tr>').join('');
 page('<small>Lv. '+me.level+'</small><h2>상점 등장 확률</h2>'+
  '<table class="odds" aria-label="코스트별 상점 등장 확률"><thead><tr>'+header+'</tr></thead>'+
  '<tbody>'+rows+'</tbody></table>'+
  '<p>상점 한 칸 기준이에요. 같은 코스트에서는 모든 사조가 같은 확률로 나와요. 이 표는 레벨에 따라서만 달라지고, 남은 카드 수나 다른 참가자 때문에 바뀌지 않아요. 잠긴 화가는 나오지 않고, 한 코스트가 모두 팔리면 그 칸은 품절로 비어요. 해금 보장 카드는 별도예요.</p>'+
  '<footer><button data-stock>공동 카드 재고</button><button data-close>닫기</button></footer>')
}
function roll(nextRound=false){
 unlock();
 const left=stock();
 return list(5,()=>{
  let id;
  if(nextRound){
   // Keep a guaranteed unlock queued if this level cannot roll its cost yet.
   const index=quest.queue.findIndex(k=>shopEligible(k)&&me.level>=minLevel(k)&&left[k]>0);
   if(index>=0)id=quest.queue.splice(index,1)[0]
  }
  if(id==null){
   let n=Math.random()*100;
   const tier=odds[me.level-1].findIndex(w=>(n-=w)<0);
   id=drawArtist(shopPool(tier,left),left);
   if(id==null)return
  }
  left[id]--;return id
 })
}
function gain(n){
 xp+=n;
 while(me.level<10&&xp>=req[me.level]){xp-=req[me.level];me.level++}
 if(me.level===10)xp=0;
}
function startRun(ranked,first,season,draftSeed){
 channel={tail:Promise.resolve(),waiting:0,refresh:false,connected:false,order:0,solo:false,ranked,season,draftSeed,orders:new Set()};
 resetQuest();unveiled=[];hideUnlocked();
 me={seat:key.slice(0,10),technique:null,collected:0,seals:0,botDamage:[0,0,0],life:maxLife,name:nickname,pic:chosen,level:1,units:Array(37).fill(null)};
 me.units[10]=unit(first);round=1;wins=0;gifts=[];me.gifts=gifts;paint=4;xp=view=0;clear();shop=roll();draw();startPreparation()
}
// Visual pairs only. Match owns the formation, boss flag and battle stats.
const monsterPairs=[
 ['snail','slime'],['cat','mouse'],['brush','quill'],['turtle','hatchling'],['pen','bee'],['easel','canvas']
];
function monsterArt(lead,cls='blob'){
 const pair=monsterPairs[round<=2?0:Math.ceil(round/perStage)];
 return '<img class="'+cls+'" src="sprites/mob-'+pair[lead?0:1]+'-v1.webp" draggable="false" alt="">'
}
function opponent(all,focus=all[view]){
 const r=focus===me?round:(Number.isInteger(focus.round)&&focus.round>0?focus.round:round);
 if(r<=2)return Match.monster(r);
 if(channel.ranked){
  const live=Match.order(all.filter(living).sort((a,b)=>a.seat<b.seat?-1:1),r);
  if(live.length>1){
   const at=live.indexOf(focus);
   if(at>=0)return live[at^1]||live[0]
  }
 }
 const rivals=all.filter(q=>q!==focus&&living(q));
 return rivals[(r-3)%rivals.length]||{name:'대결 종료',units:Array(37).fill(null),monster:true,paint:0}
}
function inspirations(q){
 return (Array.isArray(q.gifts)?q.gifts:[]).filter(i=>Number.isInteger(i)&&giftsList[i]).slice(0,3)
}
function giftPage(q){
 const selected=inspirations(q);
 page('<small>MITOCHESS</small><h2>예술적 영감</h2><h4 id="who"></h4>'+dreamReport(q,q.units||[])+(q.monster?'괴물은 영감을 선택하지 않아요.':choices.map((r,i)=>'<p><b>'+label(r)+'</b>　'+(i<selected.length?museRecord(selected[i],q===me):'미선택')+'</p>').join(''))+'<footer><button data-grade="0">영감 도감</button><button data-close>닫기</button></footer>');
 $('#who').textContent=q.name+' · '+selected.length+'/3'
}
function endRun(result,played){
 stopCountdown();me.ended=true;view=0;sync();leaveAsk.close();
 if(book.open)book.close();
 page('<small>'+label(round)+(channel.ranked?' · 랭크게임':' · 연습')+' 종료</small><h2>'+(!me.life?'체력 소진':!players().slice(1).some(living)?'최후의 1인':'30라운드 완주')+'</h2><p>'+result+'</p><p>'+played+'전 '+wins+'승 '+(played-wins)+'패 · Lv. '+me.level+' · 체력 '+me.life+'/'+maxLife+'</p><p>선택한 영감 · '+(gifts.map(i=>giftsList[i][0]).join(' / ')||'없음')+'</p><footer class="quits"><button data-restart>새 게임</button><button data-leave>로비로</button><button data-quit>나가기</button></footer>')
}
function otherTable(rival){
 // In solo practice, resolve the second pairing without rendering it.
 if(peers.length||!rival?.bot)return;
 const pair=players().filter(p=>p.bot&&living(p)&&p.botId!==rival.botId);
 if(pair.length!==2)return;
 const teams=pair.map((p,side)=>{
  const g=p.units.slice(0,28).filter(Boolean);
  return p.units.slice(0,28).flatMap((u,j)=>u?[{id:u.id,side,pos:side?27-j:28+j,role:roles[u.id],...stats(u,g,p,j)}]:[])
 });
 const tick=Combat.create(teams,{move(){},effect(){},heal(){},attack:strike});
 let result;
 do{result=tick()}while(!result);
 const winner=result==='승리'?0:1;
 const id=pair[1-winner].botId;
 me.botDamage[id]=Math.min(100,me.botDamage[id]+defeatDamage(round,teams[winner].filter(u=>u.hp>0).length))
}
function collectArt(damage){
 const {items,free}=Atelier.settleArt(quest,damage),lines=[];
 if(items.some(Boolean))lines.push('♪ '+items.map((n,i)=>n?Studio.all[i].name+' +'+n:'').filter(Boolean).join(' · '));
 if(free)lines.push('격자 · 무료 새로고침 +'+free);
 for(const line of lines)logEvent(line);
 return lines.length?' · '+lines.join(' · '):''
}
// Life, eliminations and art prizes from the duel itself.
function settle(result,state){
 const before=players().filter(p=>p.bot&&living(p));
 if(!state.verdict)otherTable(state.rival);
 if(result.includes('승리')&&state.rival?.bot){
  const i=state.rival.botId;
  me.botDamage[i]=Math.min(100,me.botDamage[i]+defeatDamage(round,state.allies));
 }

 for(const p of before)if(!players().some(q=>q.seat===p.seat&&living(q))){
  const note=p.name+' 탈락 · 카드 반환';
  logEvent(note);result+=' · '+note
 }
 if(result.includes('패배')){
  const loss=Math.min(me.life,defeatDamage(round,state.survivors));
  me.life-=loss;
  result+=' · 적 '+state.survivors+'명 생존 · 체력 −'+loss;
  logEvent(result+' · 남은 체력 '+me.life)
 }
 if(state.verdict){me.life=state.verdict.life;me.botDamage=state.verdict.botDamage}
 result+=collectArt(state.damage);
 if(round<=2||round%6===3){
  const id=Studio.pick();
  quest.gear[id]++;
  const note='재료 획득 · '+Studio.all[id].name;
  logEvent(note);result+=' · '+note
 }
 return result
}
const runOver=state=>!!(state.verdict?.ended||!me.life||round===last||!players().slice(1).some(living));
function nextRound(result,state){
 quest.heal+=state.heal;quest.hits+=state.hits;quest.realism+=state.realism;quest.bursts+=state.bursts||0;
 const n=income(paint);paint+=n;logEvent('기본 7 · 이자 '+(n-7)+' · 총 +'+n);
 const winBonus=museEvent(result.includes('승리')?'win':result.includes('패배')?'loss':'draw');
 const ongoing=museEvent('round');
 if(winBonus)result+=' · '+winBonus;
 if(ongoing)result+=' · '+ongoing;
 const gift=patron(state.formation),news=unlock();
 const summary=result+' · 물감 +'+n+(gift?' · 선물 '+gift:'')+(news?' · '+news:'');
 round++;view=0;
 if(book.open&&(choices.includes(round)||needsExhibition()||book.querySelector('.workshop')))book.close();
 gain(2);shop=roll(true);const shift=transformItems();sync();
 if(book.open&&book.querySelector('.dadaBook'))collectionPage();
 if(book.open&&book.querySelector('[data-meter]')){
  const top=book.scrollTop;
  if(book.querySelector('[data-stock]'))ledger();
  else if(book.querySelector('.modern'))artGuide(groupNow());
  else refreshMeters();
  book.scrollTop=top
 }
 if(choices[gifts.length]===round)showDraft();
 else startPreparation();
 return shift?shift+'　·　'+summary:summary
}
book.oncancel=e=>{if(book.querySelector('.gift,.trialPage,[data-restart]')||isShowOpen()&&!book.querySelector('#shut'))e.preventDefault()};
function markBalance(field,home,away){
 const title='신고전주의 균형 · 피해 감소 +6%p';
 field.querySelectorAll('.row button').forEach((el,n)=>{
  if(!balanced(n<28?away:home,n<28?27-n:n-28))return;
  el.classList.add('balanced');
  el.title=title;
  el.setAttribute('aria-label',el.getAttribute('aria-label')+' · '+title);
  el.insertAdjacentHTML('beforeend','<span class="balanceSeal" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M16 4v22m-6 0h12M4 10l12-3 12 3M8 10l-5 9h10zM24 10l-5 9h10z"/><path fill="currentColor" d="M3 19q5 6 10 0M19 19q5 6 10 0"/></svg></span>')
 })
}
function clear(){gear=selected=-1}
let starting=false;
const queue=$('#queue');
let changeMode=null,offerId=null,decision=null;
function showQueue(info){
 offerId=info.offer||null;
 $('#ghostOffer').hidden=!offerId;
 $('#queueHint').hidden=!!offerId;
 $('#countdown').textContent=offerId?'우리 조 3명 · 동의 '+info.agreed+'/3':
  !info.waiting?'참가 인원을 확인하고 있어요.':'현재 '+info.waiting+'명 · '+(info.seconds?'배정까지 '+info.seconds+'초':'학생을 더 기다리고 있어요');
 if(!offerId)return;
 const voted=!!info.vote;
 $('#ghostYes').hidden=$('#ghostNo').hidden=voted;
 $('#ghostReset').hidden=!voted;
 $('#ghostReset').textContent=info.vote==='no'?'거절 철회':'동의 철회';
 $('#ghostStatus').textContent=info.vote==='no'?'거절했어요. 철회하면 다시 선택할 수 있어요.':
  info.declined?'다른 학생이 더 오기를 기다리고 있어요.':voted?'동의했어요. 다른 학생의 선택을 기다려요.':'';
 for(const b of queue.querySelectorAll('#ghostOffer button'))b.disabled=false
}
for(const [id,vote] of [['ghostYes','yes'],['ghostNo','no'],['ghostReset','reset']]){
 $('#'+id).onclick=()=>{
  if(!offerId)return;
  decision={offer:offerId,vote};
  for(const b of queue.querySelectorAll('#ghostOffer button'))b.disabled=true
 }
}
function stopQueue(next){
 changeMode=next;queue.close()
}
$('#switchAI').onclick=()=>stopQueue('practice');
$('#cancelQueue').onclick=()=>stopQueue('cancel');
queue.oncancel=e=>{e.preventDefault();stopQueue('cancel')};
function disconnect(message='접속이 종료됐어요. 선생님께 입장코드를 확인하세요.'){
 leaveAsk.close();stopCountdown();clearInterval(timer);stopDrag();finish();board.hidden=true;lockFormation(false);key=null;expired(message)
}
async function begin(ranked){
 if(starting)return;
 starting=true;
 try{
  let info;
  changeMode=null;
  if(ranked){
   if(!board.hidden){clearInterval(timer);board.hidden=true;hall.hidden=false;loadRanks()}
   decision=null;showQueue({});queue.showModal();
   while(!changeMode&&queue.open){
    const choice=decision;decision=null;
    info=await classroom('start',{ranked:true,...choice});
    if(info.key)break;
    if(!decision)showQueue(info);
    await new Promise(resolve=>setTimeout(resolve,850))
   }
   if(changeMode||!queue.open){
    if(info?.key)await classroom('sync',{key:info.key,state:null});
    else await classroom('cancel');
    if(changeMode!=='practice')return;
    ranked=false
   }
   queue.close()
  }
  if(!ranked)info=await classroom('start',{ranked:false});
  clearInterval(timer);hall.hidden=true;board.hidden=false;window.SkillFx?.load();key=info.key;peers=[];view=xp=0;paint=4;clear();
  $('#title').textContent=ranked?(info.ghostAI?'유령 AI 랭크':'랭크게임'):'AI 연습게임';
  startRun(ranked,info.first,info.season,info.draftSeed);sync();
  // Prepare the arrival ring early, so the first fight does not stutter.
  setTimeout(()=>{if(!simpleEffects.checked)ringStage()},1200);
  timer=setInterval(()=>{if(!channel.waiting&&!me.ended)sync()},900)
 }catch(err){
  if(queue.open){queue.close();classroom('cancel').catch(()=>{})}
  if(err.status===401)return disconnect();
  if(!board.hidden){board.hidden=true;hall.hidden=false;clearInterval(timer)}
  alert(err.status?err.message:'수업 서버에 연결할 수 없어요. 잠시 후 다시 시도하세요.')
 }finally{starting=false}
}
$('#practice').onclick=()=>begin(false);
$('#ranked').onclick=()=>begin(true);
// Leaving a game takes a second tap in the middle of the screen. The clock and the fights go on behind the question.
const leaveAsk=$('#leaveAsk');
let askedAt=-1e9;
function leaveGame(){
 leaveAsk.close();
 stopCountdown();stopDrag();finish();clearInterval(timer);board.hidden=true;hall.hidden=false;sync(true);loadRanks()
}
$('#home').onclick=()=>{
 if(me.ended)return leaveGame();
 stopDrag();
 $('#leaveNote').textContent=channel.ranked?'나가면 이번 도전이 끝나요. 이미 시작한 전투의 기록은 남아요.':'나가면 이 연습게임은 끝나고 이어서 할 수 없어요.';
 leaveAsk.showModal();askedAt=performance.now()
};
leaveAsk.onclick=e=>{
 if(performance.now()-askedAt<350)return; // The second tap of a double tap on the button.
 if(e.target.id==='goLobby')leaveGame();
 else if(e.target.id==='stayHere'||e.target===leaveAsk)leaveAsk.close()
};
window.addEventListener('pagehide',()=>{if(!board.hidden)sync(true)});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
let hideTip;
function say(t){
 clearTimeout(hideTip);
 $('#tip').textContent=t||'';
 hideTip=setTimeout(()=>$('#tip').textContent='',2200);
}
const shapes=[
'M6 25Q16 8 26 25Q16 31 6 25ZM16 20Q5 15 4 9Q13 9 16 20Q19 9 28 9Q27 15 16 20ZM16 20Q9 10 16 3Q23 10 16 20M3 27H29',
'M20 5L22 10L28 11L23 15L24 20L20 17L15 20L16 15L12 11L18 10ZM3 17Q8 12 11 18T22 23T29 23M3 23Q7 19 11 24T23 28',
'M3 11L16 4L29 11ZM5 14H27M7 14V24M13 14V24M19 14V24M25 14V24M5 25H27M3 28H29',
'M11 18L23 5Q30 0 27 8L15 21ZM10 19Q6 18 5 24L3 28Q16 29 14 22ZM15 14L19 17',
'M16 4L27 8Q28 22 16 29Q4 22 5 8ZM16 9V23M11 14H21',
'M16 2L21 6L27 7L26 14L28 19L22 22L20 29L16 26L12 29L10 22L4 19L6 14L5 7L11 6ZM16 7L18 12L23 14L18 16L16 21L14 16L9 14L14 12Z',
'M8 7H24V21H8ZM16 3V7M12 21L8 29M20 21L24 29M5 21H27M11 17L15 12L18 15L21 11'
];
const glyph=i=>'<svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+shapes[i]+'"/></svg>';
function shopCard(id,i){
 if(stock()[id]<=0)return '<button data-buy="'+i+'" class="sold">마지막 장 판매됨 · 무료 교체</button>';
 const p=painters[id],g=me.units.slice(0,28).filter(Boolean);
 // Manet belongs to two movements, so check every main synergy, not just the first tag.
 const kin=p.tags.some(t=>schools.has(t)&&g.filter(u=>painters[u.id].tags.includes(t)).length>=2);
 const merge=me.units.filter(u=>u?.id===id&&u.star===1).length===2;
 const upgraded=merge&&me.units.filter(u=>u?.id===id&&u.star===2).length===2;
 const after=[...g,{id,star:upgraded?3:merge?2:1}];
 const tags=p.tags.map(t=>{
  const before=value(t,count(g,t)),next=value(t,count(after,t));
  const sign=next<=before?'':before?'↑':'+';
  return '<span class="'+(!sign?'':before?'raise':'unlock')+'">'+t+sign+'</span>'
 }).join('');
 // The dock is rebuilt on every draw; the clock-based delay keeps the glow from restarting.
 return '<button class="offer'+(kin?' kin" style="--phase:-'+Date.now()%3200+'ms':'')+'" data-cost="'+p.c+'" data-buy="'+i+'" title="'+p.name+' · '+p.role+' · '+p.c+'물감"><span class="picture">'+art(id)+'</span><span class="labels">'+tags+'</span><b>'+p.name+'</b><strong>'+p.c+'</strong>'+(merge?'<span class="combine" aria-label="구매 시 합성">★</span>':'')+'</button>'
}
function synergy(){
 const g=groupNow(),tags=[...new Set(g.flatMap(u=>painters[u.id].tags))];
 page('<small>MITOCHESS</small><h2>시너지와 예술적 영감</h2><h4>선택한 영감</h4>'+(view?'내 전투판에서 확인할 수 있어요.':gifts.length?gifts.map(i=>giftsList[i].join(' · ')).join('<br>'):'2-1 · 3-2 · 4-2에 선택해요.')+dreamReport(players()[view],g)+(players()[view].seals?allianceSummary(g):'')+['활성 특성','대기 특성'].map((title,i)=>'<h4>'+title+'</h4>'+(tags.filter(t=>!!value(t,count(g,t))===!i).map(t=>badge(t,g)).join('')||'없음')).join('')+'<footer><button data-list>덱 도감</button><button data-close>닫기</button></footer>')
}
function sealBadge(){
 return '<span class="pactSeal" aria-hidden="true">'+glyph(5)+'</span>'
}
// The reconciliation token cannot share an id with wearable equipment.
const sealTool=Studio.all.length;
function sealControls(g,owner){
 const total=owner.seals||0;
 if(!total)return '';
 const s=pact(g),free=total-s.marked.size,locked=battle||view;
 const label='화해의 징표 · 남은 '+free+'개 / 획득 '+total+'개';
 return '<button class="sigil token '+(gear===sealTool?'on':'')+'" data-gear="'+sealTool+'" aria-label="'+label+'" title="'+label+'" aria-pressed="'+(gear===sealTool)+'" '+(locked?'disabled':'')+'>'+glyph(5)+'<small>화해</small><small>'+free+'/'+total+'</small></button>'
}
function sealRow(g){
 const s=pact(g);
 return '<button class="traitRow accordRow '+(s.ready?'lit':'')+'" data-accord aria-haspopup="dialog" aria-label="화해의 징표 '+s.marked.size+'/4"><span aria-hidden="true">'+glyph(5)+'</span><b>'+(s.harmony?'대화합':'화해 징표')+'</b><em>'+s.marked.size+'/4</em></button>'
}
// Studio.all order, four 96px cells per row.
const isRelic=id=>Studio.revived.includes(id);
const iconOf=id=>isRelic(id)?`<i class="workIcon relic wi${id}" data-piece="${id}" aria-hidden="true"></i>`:
 `<i class="workIcon wi${id}" data-piece="${id}" aria-hidden="true" style="--piece:${id%4*100/3}% ${Math.floor(id/4)*10}%"></i>`;
// The ten revived masterpieces show a letter on a gold tile until their pictures are drawn. A picture goes into --tile.
document.head.insertAdjacentHTML('beforeend','<style>'+Studio.revived.map(id=>'.wi'+id+'{--tile:url("data:image/svg+xml,'+encodeURIComponent(
 '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><defs><radialGradient id="g" cx=".5" cy=".32" r=".8"><stop stop-color="#5a4390"/><stop offset="1" stop-color="#171029"/></radialGradient></defs>'+
 '<rect width="40" height="40" rx="6" fill="#f3cb6c"/><rect x="2.6" y="2.6" width="34.8" height="34.8" rx="4.4" fill="url(#g)"/>'+
 '<text x="20" y="28.4" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="23" fill="#ffe9a6">'+Studio.all[id].letter+'</text></svg>')+'")}').join('')+'</style>');
const amountHeld=()=>quest.gear.reduce((a,n)=>a+n,0);
const readyWorks=()=>Studio.finished.filter(i=>Studio.can(quest.gear,i));
// Identical ingredients need separate hit targets, even when the others stack.
function studioRail(){
 const bag=quest.gear,cells=[];
 for(const id of [...Studio.revived,...Studio.finished,...Studio.base]){
  if(!bag[id])continue;
  const item=Studio.all[id],pair=bag[id]>1&&Studio.recipe(id,id)!=null;
  const chip=(copy,n)=>{
   const label=item.name+' '+n+'개 · '+item.effect;
   return '<button class="toolChip'+(isRelic(id)?' finished relic':item.parts?' finished':'')+(gear===id?' on':'')+'" data-item="'+id+'" data-cell="'+id+'-'+copy+'" title="'+label+'" aria-label="'+label+'" aria-pressed="'+(gear===id)+'">'+iconOf(id)+(n>1?'<b>'+n+'</b>':'')+'</button>'
  };
  cells.push(chip(0,bag[id]-(pair?1:0)));
  if(pair)cells.push(chip(1,1))
 }
 cells.unshift(kitChips());
 const used=cells.length+Object.keys(kits).length-1,rows=Math.max(8,Math.ceil(used/2));
 const title='아이템 도감 · 조합법과 장착';
 return '<button id="studioOpen" data-studio="-1" title="'+title+'" aria-label="'+title+'">아이템<svg viewBox="0 0 24 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 4Q7 1 2 3v14q5-2 10 1 5-3 10-1V3q-5-2-10 1v14"/></svg></button>'+
  '<div class="itemGrid'+(used>16?' many':'')+'" style="--half:'+Math.ceil(used/2)+';--third:'+Math.ceil(used/3)+'">'+cells.join('')+'<i aria-hidden="true"></i>'.repeat(2*rows-used)+'</div>'
}
// Two tools beside the items. Tongs take everything off one artist; a reforger rerolls one stored piece.
const kits={
 tongs:{gear:sealTool+1,name:'집게',use:'장비를 뺄 화가',icon:'<img class="kitIcon" alt="" draggable="false" src="sprites/tongs-v2.webp">'},
 reforge:{gear:sealTool+2,name:'재조합기',use:'바꿀 재료나 완성 장비',icon:'<img class="kitIcon" alt="" draggable="false" src="sprites/reforge-v2.webp">'}
};
const kitChips=()=>Object.entries(kits).map(([key,{gear:id,name,use,icon}])=>{
 const n=quest[key],label=name+' '+n+'개 · '+(key==='tongs'?'한 화가의 장비를 모두 빼요':'보관함의 재료나 완성 장비 하나를 다른 것으로 바꿔요');
 return '<button class="toolChip kit'+(n?'':' spent')+(gear===id?' on':'')+'" data-tool="'+key+'" data-cell="'+key+'" title="'+label+'" aria-label="'+label+'" aria-pressed="'+(gear===id)+'">'+icon+'<b>'+n+'</b></button>'
}).join('');
const toolPanel=$('#tools'),combineTime=timing.combine*1000;
let drag=null;
// Crafting changes only the bag. Equipment belongs to the committed formation.
const equipmentLocked=()=>!!(channel.starting||battle);
function selectKit(key){
 if(view||me.ended)return;
 const kit=kits[key],toggle=gear!==kit.gear;
 if(!quest[key])return say(kit.name+'가 없어요 · 매 스테이지 5라운드 뒤 괴물을 물리치면 나와요');
 if(key==='tongs'&&equipmentLocked())return say('집게는 전투가 끝나면 쓸 수 있어요');
 clear();if(toggle)gear=kit.gear;
 draw(toggle?kit.name+' '+quest[key]+'개 · '+kit.use+'를 누르세요':'')
}
function useTongs(i){
 const u=me.units[i],n=u?.items?.length;
 if(equipmentLocked()||!quest.tongs)return;
 if(!n)return say(u?names[u.id]+' · 착용한 장비가 없어요':'장비를 뺄 화가를 누르세요');
 Studio.transfer(quest.gear,u);quest.tongs--;
 clear();sfx('place');draw(names[u.id]+' · 장비 '+n+'개를 뺐어요 · 남은 집게 '+quest.tongs+'개');sync()
}
function reforge(id){
 if(view||me.ended||!quest.reforge)return;
 if(isRelic(id)){clear();return draw('미의 부활템은 재조합기로 바꿀 수 없어요')}
 const next=Studio.reforge(quest.gear,id);
 if(next<0)return;
 quest.reforge--;
 const text='재조합 · '+Studio.all[id].name+' → '+Studio.all[next].name;
 clear();logEvent(text);sfx('roll');draw(text)
}
function selectItem(id){
 if(view||me.ended||!quest.gear[id])return;
 if(gear===kits.reforge.gear)return reforge(id);
 if(equipmentLocked())return workshop(id);
 const toggle=gear!==id;
 clear();
 if(toggle)gear=id;
 const item=Studio.all[id];
 draw(toggle?item.name+' · '+(id>=8?'장착할 화가를 누르세요':'화가를 누르거나 다른 재료 위로 끌어 '+timing.combine+'초간 기다리세요'):'')
}
function stopDrag(){
 if(!drag)return;
 const d=drag;
 drag=null;
 cancelAnimationFrame(d.frame);
 if(toolPanel.hasPointerCapture(d.pointer))toolPanel.releasePointerCapture(d.pointer);
 d.hud?.remove();
 board.classList.remove('carrying');
 board.querySelectorAll('.lifted,.pairable,.dropHere').forEach(el=>el.classList.remove('lifted','pairable','dropHere'))
}
function allowDrag(d){
 return !board.hidden&&!book.open&&!view&&!me.ended&&d.round===round&&
  d.bag===quest.gear&&(d.tool?quest[d.tool]>0:d.bag[d.id]>0)
}
function markChoices(d){
 for(const cell of toolPanel.querySelectorAll('[data-item]')){
  const source=cell.dataset.cell===d.source;
  cell.classList.toggle('lifted',source);
  cell.classList.toggle('pairable',d.tool?d.tool==='reforge'&&!isRelic(+cell.dataset.item):!source&&Studio.recipe(d.id,+cell.dataset.item)!=null)
 }
 if(d.tool)toolPanel.querySelector('[data-tool="'+d.tool+'"]')?.classList.add('lifted')
}
function showCarry(d){
 board.classList.add('carrying');
 const hud=d.hud=document.createElement('div');
 hud.id='itemCarry';
 hud.innerHTML='<div class="carried"></div><div class="carryInfo"><b></b><span></span><i></i></div>';
 document.body.append(hud);
 d.icon=hud.querySelector('.carried');
 d.label=hud.querySelector('b');
 d.hint=hud.querySelector('span');
 d.bar=hud.querySelector('i');
 markChoices(d);
 d.frame=requestAnimationFrame(trackDrag)
}
// The panel persists through peer updates. Use the cell key, never a transient DOM node,
// to decide whether the pointer has stayed over one ingredient for the full interval.
function trackDrag(){
 if(!drag)return;
 updateDrag(performance.now());
 if(drag)drag.frame=requestAnimationFrame(trackDrag)
}
function updateDrag(now){
 const d=drag;
 if(!allowDrag(d))return stopDrag();
 const hit=document.elementFromPoint(d.x,d.y);
 const cell=hit?.closest('[data-item]'),slot=hit?.closest('button[data-slot]');
 if(d.tool)return aimKit(d,cell,slot);
 const hero=!equipmentLocked()&&slot&&me.units[+slot.dataset.slot];
 const other=cell&&cell.dataset.cell!==d.source&&!d.crafted;
 const result=other?Studio.recipe(d.id,+cell.dataset.item):null;
 const can=result!=null&&Studio.can(d.bag,result);
 const key=can?cell.dataset.cell:null;
 if(d.target!==key){d.target=key;d.since=now}
 const progress=can?Math.min(1,(now-d.since)/combineTime):0;
 if(progress===1&&craftItem(result)){
  d.id=result;d.crafted=true;d.source=null;d.target=null;
  clear();draw();
  return updateDrag(now)
 }
 const aim=can?cell:hero?slot:null;
 if(d.aim!==aim){
  d.aim?.classList.remove('dropHere');
  aim?.classList.add('dropHere');
  d.aim=aim
 }
 d.slot=hero?+slot.dataset.slot:null;
 const ready=d.id>=8,displayId=can?result:d.id;
 if(d.shown!==displayId){
  d.shown=displayId;
  d.icon.innerHTML=iconOf(displayId);
  d.label.textContent=Studio.all[displayId].name
 }
 const hint=can?'조합까지 '+(Math.ceil((combineTime-now+d.since)/100)/10).toFixed(1)+'초':
  hero?Studio.refuse(hero,d.id)||names[hero.id]+' · 놓으면 장착':
  d.crafted?(equipmentLocked()?'조합 완료 · 보관함에 저장했어요':'조합 완료 · 화가에게 끌어 놓으세요'):
  other&&!ready?'조합할 수 없는 재료예요':
  equipmentLocked()?(ready?'전투 후 장착할 수 있어요':'다른 재료 위에 '+timing.combine+'초 동안 겹치세요'):
  ready?'화가에게 끌어 놓으세요':'재료 위에 '+timing.combine+'초 · 화가에게 놓아 장착';
 if(d.hint.textContent!==hint)d.hint.textContent=hint;
 d.hud.classList.toggle('combining',can);
 d.hud.classList.toggle('complete',!!d.crafted);
 d.bar.style.transform='scaleX('+progress+')';
 placeCarry(d,hero?slot:null)
}
function aimKit(d,cell,slot){
 const kit=kits[d.tool],tongs=d.tool==='tongs',unit=slot&&me.units[+slot.dataset.slot],worn=unit?.items?.length;
 const ready=tongs&&!equipmentLocked(),fixed=!tongs&&cell&&isRelic(+cell.dataset.item),aim=tongs?(ready&&worn?slot:null):fixed?null:cell;
 if(d.aim!==aim){d.aim?.classList.remove('dropHere');aim?.classList.add('dropHere');d.aim=aim}
 d.slot=tongs&&aim?+slot.dataset.slot:null;d.item=!tongs&&cell?+cell.dataset.item:null;
 if(d.shown!==d.tool){d.shown=d.tool;d.icon.innerHTML=kit.icon;d.label.textContent=kit.name}
 const hint=tongs?!ready?'전투가 끝나면 쓸 수 있어요':worn?names[unit.id]+' · 놓으면 장비 '+worn+'개를 모두 빼요':unit?names[unit.id]+' · 착용한 장비가 없어요':'장비를 뺄 화가에게 놓으세요':
  fixed?'미의 부활템은 바꿀 수 없어요':d.item!=null?Studio.all[d.item].name+' · 놓으면 다른 '+(d.item<8?'재료':'완성 장비')+'로 바뀌어요':unit?'보관함에 있는 장비에만 쓸 수 있어요':'재료나 완성 장비 위에 놓으세요';
 if(d.hint.textContent!==hint)d.hint.textContent=hint;
 placeCarry(d,tongs&&unit?slot:null)
}
function placeCarry(d,slot){
 const gap=d.touch?36:16,w=d.hud.offsetWidth,h=d.hud.offsetHeight;
 let x=d.x+gap+w<innerWidth?d.x+gap:d.x-gap-w;
 let y=d.y-h/2-(d.touch?25:0);
 if(slot){
  const rect=slot.getBoundingClientRect();
  x=rect.left+(rect.width-w)/2;
  y=rect.top-h-(d.touch?22:8)
 }
 x=Math.max(2,Math.min(innerWidth-w-2,x));
 y=Math.max(2,Math.min(innerHeight-h-2,y));
 d.hud.style.transform='translate('+x+'px,'+y+'px)'
}
toolPanel.addEventListener('pointerdown',e=>{
 const cell=e.target.closest('[data-item],[data-tool]'),tool=cell?.dataset.tool;
 if(!cell||drag||!e.isPrimary||e.button!==0||view||me.ended||book.open)return;
 e.preventDefault();
 if(tool&&!quest[tool])return selectKit(tool);
 toolPanel.setPointerCapture(e.pointerId);
 drag={pointer:e.pointerId,touch:e.pointerType==='touch',round,bag:quest.gear,tool,id:tool?-1:+cell.dataset.item,
  source:cell.dataset.cell,x:e.clientX,y:e.clientY}
});
function pointItem(e){
 const d=drag;
 if(!d||d.pointer!==e.pointerId)return;
 if(!allowDrag(d))return stopDrag();
 if(!d.hud){
  if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<4)return;
  showCarry(d)
 }
 d.x=e.clientX;d.y=e.clientY;
 updateDrag(performance.now())
}
toolPanel.addEventListener('pointermove',pointItem);
toolPanel.addEventListener('pointerup',e=>{
 if(!drag||drag.pointer!==e.pointerId)return;
 pointItem(e);
 if(!drag)return;
 const d=drag;
 stopDrag();
 if(!d.hud)return d.tool?selectKit(d.tool):selectItem(d.id);
 if(d.tool)return d.slot!=null?useTongs(d.slot):d.item!=null?reforge(d.item):undefined;
 if(d.slot!=null&&!equipmentLocked()){
  gear=d.id;
  return move(d.slot)
 }
 if(d.crafted)say(Studio.all[d.id].name+' 조합 완료');
 else if(d.target)say('조합 취소 · 재료 위에 '+timing.combine+'초 동안 머물러 주세요')
});
for(const type of ['pointercancel','lostpointercapture'])toolPanel.addEventListener(type,e=>{
 if(e.pointerId===drag?.pointer)stopDrag()
});
toolPanel.addEventListener('contextmenu',e=>{if(drag||e.target.closest('[data-item],[data-tool]'))e.preventDefault()});
window.addEventListener('blur',stopDrag);
window.addEventListener('pagehide',stopDrag);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopDrag()});
function wornLine(u){
 return u?.items?.length?'<span class="wornLine">'+u.items.map(iconOf).join('')+'</span>':''
}
// Health, mana and items above a piece on the board, never on the bench. One health cell is 100 points, one mana cell is 10.
function vitals(u,s,gain=''){
 const cap=u.monster||u.soldier?0:Atelier.manaCost(u.id);
 return '<span class="vitals'+(u.monster?' beast':figures.has(u.id)?'':' low')+(s.max>1000?' many':'')+'" style="--cells:'+s.max/100+';--sips:'+cap/10+'">'+gain+'<span class="hp"><span></span><i></i></span>'+
  (cap?'<span class="mana"><span style="width:'+Math.min(100,100*(s.startMana||0)/cap)+'%"></span></span>':'')+wornLine(u)+'</span>'
}
// What a new star or item just added to my piece, shown for a moment even if the board is drawn again.
const vitalLog=new WeakMap(),gainTime=1500;
function gained(u,s){
 const was=vitalLog.get(u),now={max:s.max,mana:s.startMana||0,kit:u.star+'/'+(u.items||[]).join(),gain:was?.gain};
 if(was&&was.kit!==now.kit){
  const text=[[now.max-was.max,'❤ +'],[now.mana-was.mana,'💧 +']].filter(([n])=>n>0).map(([n,t])=>t+n).join(' ');
  if(text)now.gain={text,at:performance.now()}
 }
 vitalLog.set(u,now);
 const age=now.gain?performance.now()-now.gain.at:gainTime;
 return age<gainTime?'<b class="gain" style="animation-delay:-'+Math.round(age)+'ms">'+now.gain.text+'</b>':''
}
function workshop(id=-1,notice=''){
 const bag=quest.gear,ready=readyWorks();
 if(id<0)id=ready[0]??Studio.revived.find(i=>bag[i])??Studio.finished.find(i=>bag[i])??Studio.base.find(i=>bag[i])??me.units[selected]?.items?.[0]??8;
 const item=Studio.all[id],parts=item.parts,relic=isRelic(id),can=ready.includes(id),have=bag[id]>0;
 const artist=selected>=0?me.units[selected]:null;
 const worn=artist?.items||[];
 const readOnly=view||me.ended,blocked=readOnly||equipmentLocked();
 const linked=i=>parts?parts.includes(i):Studio.all[i].parts?.includes(id);
 const tile=i=>{
  const a=Studio.all[i],n=bag[i],craftable=ready.includes(i);
  const tip=a.name+' · '+(a.gist?a.gist+' · ':'')+a.effect+(a.parts?' / '+a.parts.map(v=>Studio.all[v].name).join(' + '):'');
  return '<button data-studio="'+i+'" title="'+tip+'" aria-label="'+a.name+' '+n+'개" aria-pressed="'+(i===id)+'" class="workTile '+(n?'owned ':'')+(linked(i)?'linked ':'')+(craftable?'possible':'')+'">'+iconOf(i)+(n?'<b>'+n+'</b>':craftable?'<b>✓</b>':'')+(i<8?'<span>'+a.name+'</span>':'')+'</button>'
 };
// What a revived masterpiece does, sentence by sentence; then what it is, who it suits and where it comes from.
 const about=relic&&'<div class="relicView"><strong>'+item.gist+'</strong><ul>'+item.effect.split(/(?<=\.) /).map(t=>'<li>'+t+'</li>').join('')+'</ul>'+
  '<p class="relicStory">🎨 '+item.story+'</p><dl><dt>잘 맞는 역할</dt><dd>'+item.suits+'</dd><dt>얻는 곳</dt><dd>4-6 · 5-6 특별전, 미의 부활 퀴즈</dd></dl></div>';
 const recipe=parts?parts.map((v,j)=>'<button data-studio="'+v+'" class="need '+(bag[v]>(j&&v===parts[0]?1:0)?'enough':'')+'">'+iconOf(v)+Studio.all[v].name+'</button>').join('<span>＋</span>'):
  Studio.finished.filter(linked).map(i=>'<button data-studio="'+i+'" class="need '+(ready.includes(i)?'enough':'')+'" title="'+Studio.all[i].name+'">＋'+iconOf(Studio.all[i].parts.find(v=>v!==id)??id)+' → '+iconOf(i)+'</button>').join('');
 const action=artist?names[artist.id]+' 장착':'장착할 화가 선택';
 const card='<div class="pieceView"><header>'+iconOf(id)+'<div><h3>'+item.name+'</h3><span>'+(parts?item.artist+' 〈'+item.title+'〉':(relic?'미의 부활템':'기본 재료')+' · 보유 '+bag[id]+'개')+'</span></div></header>'+
  (about||'<p>'+item.effect+'</p><div class="workRecipe">'+recipe+'</div>')+
  '<div class="actions">'+(parts?'<button data-craft="'+id+'" '+(readOnly||!can?'disabled':'')+'>'+(can?'조합하기':'재료 부족')+'</button>':'')+
  '<button data-equip="'+id+'" '+(blocked||!have?'disabled':'')+'>'+action+'</button></div></div>';
 const slots=artist?'<div class="workSlots"><strong>'+names[artist.id]+' · '+worn.length+'/3</strong>'+list(3,k=>worn[k]==null?'<i>＋</i>':'<button data-studio="'+worn[k]+'" title="'+Studio.all[worn[k]].name+'">'+iconOf(worn[k])+'</button>').join('')+
  '<button class="pullAll" data-remove="all" '+(blocked||!worn.length||!quest.tongs?'disabled':'')+'>'+kits.tongs.icon+'모두 빼기<small>집게 '+quest.tongs+'개</small></button></div>':'';
 const hint=notice||(equipmentLocked()?'지금 조합할 수 있어요. 장착과 해제는 전투 후에 가능해요.':'')||(artist?quest.tongs?'집게 하나로 이 화가의 장비를 모두 뺄 수 있어요. 빼고 나면 되돌릴 수 없으니 확인하고 누르세요.':'집게를 다 썼어요. 5라운드 뒤 난입하는 괴물을 물리치면 얻을 수 있어요.':can?'두 재료를 조합하면 한 칸에 착용할 수 있어요.':relic?'화가 한 명에게 한 개만 끼울 수 있어요. 조합하거나 다른 것으로 바꿀 수는 없어요.':parts?'장착을 누른 뒤 전장이나 대기석의 화가를 고르세요.':'두 번째 재료를 누르면 완성 장비를 볼 수 있어요. 같은 재료도 가능해요.');
 page('<article class="workshop" data-showing="'+id+'"><header><h2>미술 도구함</h2><span>보관 중 '+amountHeld()+'개　·　조합 가능 '+ready.length+'종</span></header>'+
  '<div class="workBody"><div class="workShelf"><h4>기본 재료 <small>'+Studio.base.length+'종</small></h4><div class="supplyGrid">'+Studio.base.map(tile).join('')+'</div>'+
  '<h4>완성 장비 <small>'+Studio.finished.length+'종</small><em>✓ 조합 가능</em></h4><div class="pieceGrid">'+Studio.finished.map(tile).join('')+'</div>'+
  '<h4>미의 부활템 <small>'+Studio.revived.length+'종</small></h4><div class="pieceGrid relicGrid">'+Studio.revived.map(tile).join('')+'</div></div>'+
  '<div class="workDetail">'+card+slots+'<div class="workHint" role="status">'+hint+'</div></div></div></article>')
}
function workAction(d){
 if(d.studio!=null){
  const first=Number(book.open?book.querySelector('.workshop')?.dataset.showing:undefined),next=+d.studio;
  const combo=first<8&&next>=0&&next<8?Studio.recipe(first,next):null;
  gear=-1;
  workshop(combo??next);
  return
 }
 if(me.ended||view)return;
 if(d.craft!=null){
  const id=+d.craft;
  if(!craftItem(id))return workshop(id,'재료가 부족해요.');
  draw();return workshop(id,equipmentLocked()?'조합 완료! 보관함에 저장했어요. 전투 후 장착하세요.':'조합 완료! 이제 화가에게 장착할 수 있어요.')
 }
 if(equipmentLocked())return;
 const u=me.units[selected],bag=quest.gear;
 if(d.remove!=null){
  const id=u?.items?.[0],i=selected;
  if(id==null||!quest.tongs)return;
  useTongs(i);selected=i;draw();return workshop(id,'장비를 모두 보관함으로 돌려보냈어요. 남은 집게 '+quest.tongs+'개')
 }
 const id=+d.equip;
 if(!bag[id])return workshop(id);
 if(u){
  const message=Studio.equip(bag,u,id);
  draw();sync();return workshop(id,message||'장착 완료 · 빼려면 집게가 필요해요.')
 }
 gear=id;book.close();draw(Studio.all[id].name+' · 장착할 화가를 누르세요')
}

function tools(active,a){
 const symbols=['','','','♛','⚖','✎','◆','▧','△','⬡','♡','◐','☀','✿','〽','▤','◎','❀','➤','◉','▥','❖','◎','✦','♨','✹','⠿','◩','⠶','♪','▦','◇','◫','D','✧','▣','✧','✹','❏'];
 const keys=Object.keys(effects);
 const row=t=>{
  const i=keys.indexOf(t),n=count(active,t),grade=displayGrade(t,active,n),lit=!!grade;
  return '<button class="traitRow '+(lit?'lit':'')+(t.length>5?' long':'')+'" data-rank="'+grade+'" data-school="'+i+'" aria-label="'+t+' '+measure(t,n)+' '+(grade||'대기')+'" aria-haspopup="dialog"><span aria-hidden="true">'+(i<3?glyph([2,0,1][i]):t==='초현실주의'?'☾':t==='팝아트'?'✹':symbols[i]||'✧')+'</span><b>'+t+'</b><em>'+(t==='바로크'?'★':'')+n+'</em></button>'
 };
 const available=keys.filter(t=>count(active,t)).sort((x,y)=>count(active,y)-count(active,x));
 const main=available.filter(t=>schools.has(t)),sub=available.filter(t=>!schools.has(t));
 const owner=players()[view];
 const style=styleOf(owner);
 const dreamRow=style?'<button class="traitRow dreamRow '+(Dream.status(active).active?'lit':'')+'" data-school="'+keys.indexOf('초현실주의')+'"><span>✧</span><b>'+style.name+'</b></button>':'';
 const traits=main.map(row).join('')+dreamRow+((owner.seals||pact(active).marked.size)?sealRow(active):'')+(view?'':Bonds.row(active,quest))+(sub.length?'<small class="divider">서브 시너지</small>'+sub.map(row).join(''):'');
 const offset=$('#traitList')?.scrollTop||0;
 const items=view?'':studioRail();
 $('#tools').innerHTML='<div><button id="synergy">'+(view?'상대 시너지':'시너지')+'</button><div id="traitList">'+traits+'</div></div><div class="studioRail">'+items+sealControls(active,owner)+'</div>';
 $('#traitList').scrollTop=offset;
 if(channel.starting)lockNonItemTools(true);
 if(drag?.hud&&allowDrag(drag))markChoices(drag);
}
$('#tools').addEventListener('click',e=>{
 if(e.target.closest('[data-bonds]'))return bondAlbum();
 const btn=e.target.closest('[data-school],[data-accord]');
 if(!btn&&!e.target.closest('#synergy'))return;
 synergy();
 if(btn){rememberPage();tagPage(btn.hasAttribute('data-accord')?'후기인상주의':Object.keys(effects)[+btn.dataset.school])}
});
$('#stage').insertAdjacentHTML('beforeend','<button id="fight" hidden></button>');
let battle=null;
$('#stage').insertAdjacentHTML('beforeend','<div id="homePlayer" class="duelist"></div><div id="awayPlayer" class="duelist"></div>');
function showSide(side,q){
 const rail=side==='home'?$('#ink'):$('#awayInk');
 const amount=q===me?paint:Number.isSafeInteger(q.paint)?q.paint:null;
 const n=Math.min(5,Math.floor(amount/10));
 rail.innerHTML=list(5,i=>'<span class="'+(i<n?'full':'')+'" title="'+(i+1)*10+'"><svg viewBox="0 0 32 36"><path d="M16 2C14 9 4 16 4 23a12 12 0 0 0 24 0C28 16 18 9 16 2Z" fill="currentColor"/><path d="M10 24q-1-4 4-9" stroke="white" stroke-width="3" stroke-linecap="round" fill="none"/></svg></span>').join('');

 const player=$('#'+side+'Player');
 player.innerHTML='<img alt=""><div><b></b><small></small></div>';
 if(!q.monster)showCurator(player.querySelector('img'),q.pic);
 if(q.monster)player.querySelector('img').outerHTML=monsterArt(round!==1);
 const inspect=document.createElement('button');inspect.className='inspect';inspect.innerHTML='✦ <i>영감 </i>'+inspirations(q).length+'/3';
 inspect.onclick=()=>giftPage(q);player.querySelector('div').append(inspect);
 player.querySelector('b').textContent=q.name;
 if(side==='away'&&q.life!=null){const life=document.createElement('i');life.textContent=' ♥'+q.life;player.querySelector('b').append(life)}
 player.querySelector('small').textContent='물감 '+(amount??'—');
 player.title=q.name+' · '+player.querySelector('small').textContent;
 if(side==='home'&&Number.isInteger(q.life)){
  const life=Math.max(0,Math.min(maxLife,q.life));
  const bar=document.createElement('span');
  bar.className='lifeBar';
  bar.style.setProperty('--life',100*life/maxLife+'%');
  bar.style.setProperty('--fill',life<=25?'#bd283d':life<=50?'#ad5a12':'#05775e');
  bar.textContent='♥ '+life+'/'+maxLife;
  bar.title='남은 체력 · 패배 시 스테이지 번호 + 살아남은 적당 1 (3스테이지부터 2)';
  player.append(bar)
 }
 rail.title=player.title+' · 10개마다 한 칸 (최대 5칸)';
 rail.setAttribute('aria-label',rail.title);
}
function meter(p,enemy,scout){
 showSide('home',p);showSide('away',enemy);
 // Before the fight only the name is shown; tapping it opens that player's board.
 const plate=$('#awayPlayer'),next=scout>0&&!view;
 $('#awayInk').hidden=!Number.isSafeInteger(enemy.paint);
 plate.classList.toggle('next',next);
 plate.onclick=next?e=>{if(!e.target.closest('button'))scoutBoard(scout)}:null;
 if(next){plate.querySelector('small').innerHTML='⚔ 다음<i> 상대</i>';plate.title=enemy.name+' · 눌러서 전투판 보기'}
}
function scoutBoard(i){view=i;clear();draw()}
function finish(result){
 if(!battle)return;
 clear();const state=battle,raid=state.raid;clearInterval(battle.timer);battle=null;$('#field').classList.remove('curtain');
 $('#raidBanner')?.remove();
 $('#stage').classList.remove('playing');
 $('#stage').querySelectorAll('[inert]').forEach(el=>el.inert=false);
 if(result&&state.coins){paint+=state.coins;logEvent(Studio.all[53].name+' · 물감 +'+state.coins)}
 if(result&&raid)result=nextRound(raid.text+' · '+raidReport(raid),raid.from);
 else if(result){
  if(result.includes('승리'))wins++;
  result=settle(result,state);
  if(runOver(state))result=endRun(result,round);
  else if(Match.raidDue(round))return startRaid(result,state);
  else result=nextRound(result,state)
 }
 draw(result)
}
const resale=u=>cost(u.id)*copies(u);
function sellUnit(i){
 const sold=me.units[i];
 Studio.transfer(quest.gear,sold);paint+=resale(sold);me.units[i]=null;
 const lost=Dada.sold(quest.dada,me.units,sold.id);
 if(lost){
  quest.log=quest.log.filter(text=>!text.includes(' · 뒤샹 · '));
  historyPages.length=0
 }
 return lost
}
function temporarySlots(){
 const a=me.units,field=a.slice(0,28);
 const slots=field.flatMap((u,i)=>u?.temporary==='excess'?[i]:[]);
 const excess=Math.max(0,field.filter(Boolean).length-me.level);
 // A sale, merge or level-up can make a temporary artist a legal starter.

 for(const i of slots.slice(excess))delete a[i].temporary;
 return slots.slice(0,excess)
}
function settleExhibit(){
 const a=me.units;
 const slots=temporarySlots();
 const bench=a.flatMap((u,i)=>i>=28&&u?[i]:[]);
 const needed=slots.length-(9-bench.length);
 for(const u of a)if(u?.temporary==='open')delete u.temporary;
 const sold=[];
 for(let n=0;n<needed;n++){
  const [i]=bench.splice(Math.floor(Math.random()*bench.length),1);
  sold.push(names[a[i].id]+' +'+resale(a[i]));sellUnit(i)
 }
 for(const i of slots){
  const u=a[i];delete u.temporary;delete u.seal;
  a[a.indexOf(null,28)]=u;a[i]=null
 }
 if(sold.length){
  const text='대기석 자동 판매 · '+sold.join(', ');
  logEvent(text);say(text)
 }
}
function fillFormation(){
 const a=me.units;
 let spaces=me.level-a.slice(0,28).filter(Boolean).length;
 const front=[0,7,14,21].flatMap(row=>[3,2,4,1,5,0,6].map(col=>row+col));
 const back=front.map(i=>21-7*Math.floor(i/7)+i%7);
 let added=0;
 for(let i=28;i<a.length&&spaces>0;i++){
  if(!a[i])continue;
  const order=['탱커','전사'].includes(painters[a[i].id].role)?front:back;
  const pos=order.find(j=>!a[j]);
  a[pos]=a[i];a[i]=null;spaces--;added++;
 }
 return added
}
// Waiting for other players locks the board except the item rail and the shop.
function lockNonItemTools(locked){
 for(const el of toolPanel.querySelectorAll(':scope > div:first-child,[data-gear]'))el.inert=locked
}
function lockFormation(locked){
 for(const el of $('#stage').children)if(el!==toolPanel&&el.id!=='dock')el.inert=locked;
 lockNonItemTools(locked)
}
// There is no start button: the clock starts every fight, so in a ranked room everyone begins together.
// This button is only there to reopen a choice that was closed.
function offerChoice(){
 const text=battle||view||me.ended||channel.starting?'':!me.technique&&Dream.status(me.units).ready?'✧ 기법 선택':needsExhibition()?'✦ 특별전':'';
 $('#fight').textContent=text;$('#fight').hidden=!text
}
$('#fight').onclick=()=>promptRewards(true);
async function startBattle(){
 if(board.hidden||battle||!me.life||me.ended||channel.starting||view)return;
 let rival=opponent(players());
 if(!me.units.some(Boolean))return say('출전할 미술가가 없어요');
 if(!channel.ranked&&!rival.units.slice(0,28).some(Boolean))return say('상대가 배치 중이에요');
 if(book.open)return;
 if(channel.orders.size)return;
 settleExhibit();
 clear();
 const added=fillFormation();
 if(!me.technique&&Dream.status(me.units).ready)chooseStyle('auto');
 draw(added?'대기석에서 '+added+'명 자동 배치':'');
 if(book.open||promptRewards(true))return;
 const current=channel;
 if(current.starting||current.orders.size)return;
 current.starting=true;lockFormation(true);
 offerChoice();
 prepClock.lastChild.textContent='곧 시작해요';
 let verdict=null,locked=null;
 try{
  await sync();
  if(!current.connected||current!==channel||board.hidden||me.ended)return;
  if(book.open&&!book.querySelector('.workshop'))return;
  if(current.ranked){
   const packet={key,state:snapshotState({...me,paint,round})};
   // Anything bought from now on goes to the bench and counts from the next fight.
   current.locked=packet.state;
   do{
    verdict=await classroom('fight',packet);
    if(current!==channel||board.hidden)return;
    if(verdict.closed)return endRun('대전 종료',round-1);
    if(!verdict.waiting)break;
    await new Promise(resolve=>setTimeout(resolve,400))
   }while(!board.hidden&&current===channel);
   heed(verdict.clock);verdict.home=performance.now()+(verdict.back||0);
   if(verdict.rival)rival=verdict.rival
  }
  if(current!==channel||board.hidden)return;
  if(!rival.monster){
   // The opponent's pieces appear on this board only now.
   current.opponent=rival;
   draw(verdict?.ghost?'홀수 인원 · 상대 복사본과 대전':rival.name+' 도착 · 전투 시작'+(added?' · 대기석에서 '+added+'명 자동 배치':''));
   current.opponent=null
  }
 }catch(e){
  if(e.status===401||e.status===409)return disconnect();
  return say(e.status?e.message:'결과 확인이 지연되고 있어요. 잠시 뒤 다시 시도해요.')
 }finally{
  current.starting=false;locked=current.locked;current.locked=null;
  if(current===channel)lockFormation(false)
 }
 // Show the formation the server fought with: the one confirmed here, or its last known one if this came too late.
 const mine=verdict?.mine||locked;
 if(!mine)return clash(rival,verdict);
 const own={units:me.units,gifts:me.gifts,technique:me.technique,level:me.level,seals:me.seals},money=paint;
 try{
  for(const k in own)me[k]=mine[k];
  paint=mine.paint;
  if(verdict.mine){if(!rival.monster)current.opponent=rival;draw()}
  clash(rival,verdict)
 }finally{current.opponent=null;Object.assign(me,own);paint=money}
};
// Plays one fight on the board as it is drawn now. `raid` marks the monsters that break in after a duel.
function clash(rival,verdict,raid){
 const random=verdict?Match.rng(verdict.seed):Math.random;
 stopCountdown();hideUnlocked();
 $('#stage').classList.add('playing');

 const field=$('#field'),cells=[...field.querySelectorAll('button')];
 const rect=field.getBoundingClientRect();
 // Sort by screen row before reversing team coordinates, including moves and phantoms.
 const layout=cells.map((cell,index)=>{
  const r=cell.getBoundingClientRect();
  return {zIndex:3+Math.floor(index/7),left:100*(r.left-rect.left)/rect.width+'%',top:100*(r.top-rect.top)/rect.height+'%',width:100*r.width/rect.width+'%',height:100*r.height/rect.height+'%'}
 });
 const mine=verdict?.reverse?1:0;
 if(mine){cells.reverse();layout.reverse()}
 // The two far rows have little room above the heads; the style sheet needs to know who stands there.
 const place=(el,pos)=>{Object.assign(el.style,layout[pos]);const far=layout[pos].zIndex-3;if(far<2)el.dataset.far=far;else delete el.dataset.far};
 const teams=(mine?[rival,me]:[me,rival]).map((p,side)=>{
  const group=p.units.slice(0,28).filter(Boolean);
  return p.units.slice(0,28).map((u,j)=>{
   if(!u)return null;
   const pos=side?27-j:28+j,el=cells[pos];
   el.replaceWith(document.createElement('span'));
   field.append(el);
   el.classList.add('fighter');
   place(el,pos);
   const s=stats(u,group,p,j,p===me?paint:p.paint);
   el.querySelector('.vitals')?.remove();
   el.insertAdjacentHTML('beforeend',vitals(u,s)+'<span class="pigment" aria-hidden="true"></span>');
   return {el,side,pos,home:pos,id:u.id,role:u.monster?'괴물':roles[u.id],...s}
  }).filter(Boolean)
 });
 const state=battle={falls:0,coins:0,steps:0,rush:false,verdict,fighters:teams.flat(),hits:0,realism:0,heal:0,bursts:0,fauveCount:count(groupNow(),'야수주의'),seat:rival.seat,rivalIndex:players().findIndex(p=>p.seat&&p.seat===rival.seat),rival,raid,paint,damage:raid?raid.from.damage:{note:0,grid:0},formation:snapshotState(groupNow())};
 tools(state.formation,me.units);
 // Whom the personal skill being cast has reached so far, for its light and sound (skillfx.js).
 let reached={hits:new Map(),healed:new Set()};
 const showSkill=(from,to,late)=>{
  const seen=reached;reached={hits:new Map(),healed:new Set()};
  if(state.rush||!window.SkillFx)return;
  if(late)setTimeout(()=>{if(state===battle&&from.hp>0){if(figures.has(from.id))figureStrike(from,to);light(from,to,seen)}},late);
  else light(from,to,seen)
 };
 const light=(from,to,seen)=>{
  const living=state.fighters.filter(u=>u.hp>0&&u!==from),gap=(a,b)=>Combat.distance(a.pos,b.pos),row=to.pos-to.pos%7,ends=[layout[row],layout[row+6]].map(c=>parseFloat(c.left)).sort((a,b)=>a-b);
  SkillFx.cast(from,to,Object.assign(seen,{
   covered:[from,...living].filter(u=>u.side===from.side&&100*u.shield/u.max>(u.bar?.at[1]||0)+1),
   held:living.find(u=>u.side!==from.side&&u.stunned&&!u.lastStun),
   near:living.filter(u=>u.side!==from.side&&gap(u,from)<2),friends:living.filter(u=>u.side===from.side),
   close:u=>gap(u,from)<2,far:u=>gap(u,to)>1,row:[ends[0],ends[1]+parseFloat(layout[row].width)]
  }),field,!simpleEffects.checked&&!reducedMotion.matches,from.side===mine)
 };
 // Revived masterpieces: a word over the head, a little light, a mark at the feet for a while.
 const plain=()=>state.rush||simpleEffects.checked||reducedMotion.matches;
 const word=(u,text)=>{
  const bar=u.el.querySelector('.vitals');
  if(state.rush||!bar)return;
  bar.querySelector('.gain')?.remove();bar.insertAdjacentHTML('afterbegin','<b class="gain">'+text+'</b>')
 };
 const glint=(kind,u,others=[])=>{if(!plain())window.SkillFx?.mark(kind,[u,...others],field,u.side===mine)};
 const tag=(u,name,ms)=>{
  const mark=document.createElement('i');mark.className=name;mark.setAttribute('aria-hidden','true');
  u.el.append(mark);setTimeout(()=>mark.remove(),ms)
 };
 const tick=Combat.create(teams,{
 phantom(u,source){
  const el=u.el=document.createElement('button');
  el.className='fighter dreamPhantom'+(u.side!==mine?' enemy':'');
  el.tabIndex=-1;el.setAttribute('aria-label','자동기술법 환영');
  el.innerHTML='<span class="unit">'+art(source.id)+'<em>환영</em></span>'+vitals({id:source.id},u)+'<span class="pigment"></span>';
  place(el,u.pos);field.append(el);state.fighters.push(u)
 },
 // A clay soldier has the figure of the artist it guards.
 soldier(man,u){
  const el=man.el=document.createElement('button');
  man.figure=u.id;
  el.className='fighter claySoldier'+(man.side!==mine?' enemy':'');
  el.tabIndex=-1;el.setAttribute('aria-label',names[u.id]+'의 흙 병사');
  el.innerHTML='<span class="unit">'+art(u.id)+'</span>'+vitals({id:u.id,soldier:true},man)+'<span class="pigment"></span>';
  place(el,man.pos);field.append(el);state.fighters.push(man);
  if(!plain())el.animate([{opacity:0,translate:'0 34%'},{opacity:1,translate:'0 0'}],{duration:450,delay:750,fill:'backwards',easing:'ease-out'})
 },
 idol(u,ms){u.el.classList.add('idol');glint('idol',u)},
 rise(u){u.el.classList.remove('idol');word(u,'부활!');glint('rise',u)},
 reach(a){word(a,'사거리 +1')},
 crown(a){if(a.side===mine&&state.coins<Combat.revival.crown.coins){state.coins++;word(a,'물감 +1')}},
 echo(a,to){showSkill(a,to,340)},
 coil(u,men,ms){glint('coil',u,men);for(const t of men)tag(t,'coiled',ms)},
 gaze(u){glint('gaze',u)},
 scent(u,men){glint('scent',u,men.filter(t=>t!==u))},
 print(from,to){
  const stamp=document.createElement('span');
  stamp.className='popHit';
  stamp.setAttribute('aria-hidden','true');
  stamp.textContent=from.role==='수호요정'?'♥':from.role==='탱커'?'◆':'POP!';
  to.el.append(stamp);
  setTimeout(()=>stamp.remove(),520)
 },
 portal(from,to){
  const ring=document.createElement('span');
  ring.className='dreamHit'+(from.markDream?' eye':'');
  ring.setAttribute('aria-hidden','true');
  to.el.append(ring);
  setTimeout(()=>ring.remove(),from.markDream?2000:520)
 },
 damage(from,to,amount){
  if(from.casting)reached.hits.set(to,(reached.hits.get(to)||0)+1);
  if(!raid&&Atelier.tallyDamage(state.damage,{id:from.id,side:from.side^mine},amount)&&book.open)refreshMeters()
 },
 grid(from,target,targets){
  const layer=document.createElement('div'),pos=target.pos;
  layer.className='gridStrike';layer.setAttribute('aria-hidden','true');
  const box=layout[pos];
  layer.style.setProperty('--gx',parseFloat(box.left)+parseFloat(box.width)/2+'%');
  layer.style.setProperty('--gy',parseFloat(box.top)+parseFloat(box.height)/2+'%');
  for(const hit of targets){
   const mark=document.createElement('i');
   Object.assign(mark.style,layout[hit.pos]);layer.append(mark)
  }
  field.append(layer);
  layer.animate([{opacity:0},{opacity:1,offset:.16},{opacity:.84,offset:.55},{opacity:0}],550).onfinish=()=>layer.remove()
 },
 // leap: over the heads of everyone, in this many milliseconds.
 move(u,dest,leap){
  sfx('step',{rate:.9+.2*Math.random()});
  u.el.style.transition=['left','top'].map(k=>k+' '+(leap||u.step)+'ms '+(leap?'ease-in-out':'linear')).join();
  place(u.el,dest);
  if(!leap||plain())return;
  u.el.animate([{translate:'0 0',scale:'1'},{translate:'0 -75%',scale:'1.14'},{translate:'0 0',scale:'1'}],{duration:leap,easing:'ease-in-out'});
  glint('leap',u)
 },
 heal(from,amount,to){if(from.casting&&to)reached.healed.add(to);if(from.side===mine&&from.heal)state.heal+=amount},
 effect(from,to){
 if(from.casting)showSkill(from,to);
 if(state.rush)return; // Blows nobody saw need no sparks.
 if(from.soldier){figureStrike({el:from.el,id:from.figure},to);return void to.el.animate([{filter:'brightness(1.7)'},{filter:'brightness(1)'}],{delay:140,duration:160})}
 if(figures.has(from.id))figureStrike(from,to);
 if(from.id===sculptor)return;
 const side=from.side^mine;
 const a=from.el.getBoundingClientRect(),b=to.el.getBoundingClientRect(),r=$('#stage').getBoundingClientRect();
 if(figures.get(from.id)==='bernini'&&!simpleEffects.checked&&!reducedMotion.matches){
  const rays=document.createElement('span');
  rays.className=from.casting?'gildedRays':'marbleHit';
  (from.casting?from:to).el.append(rays);
  const light=rays.animate(from.casting?[
   {opacity:0,transform:'translateY(-24%) scaleY(.3)'},
   {opacity:1,transform:'none',offset:.22},
   {opacity:.88,offset:.64},{opacity:0,transform:'translateY(5%)'}
  ]:[
   {opacity:0,transform:'scale(.2)'},{opacity:1,offset:.28},{opacity:0,transform:'scale(1.3)'}
  ],{delay:140,duration:from.casting?900:250});
  light.onfinish=light.oncancel=()=>rays.remove();
  return;
 }
 const kind=figures.get(from.id);
 if(kind==='picabia'){
  if(simpleEffects.checked||reducedMotion.matches)return;
  const stage=$('#stage'),sx=stage.offsetWidth/r.width,sy=stage.offsetHeight/r.height;
  const dx=(b.left+b.width/2-a.left-a.width/2)*sx,dy=(b.top+b.height*.33-a.top-a.height*.33)*sy;
  const size=a.width*sx;
  [...'DADA'].forEach((letter,i)=>{
   const glyph=document.createElement('span');
   glyph.className='dadaGlyph';
   glyph.textContent=letter;
   glyph.style.cssText='left:'+(a.left+a.width/2-r.left)*sx+'px;top:'+(a.top+a.height*.33-r.top)*sy+'px;font-size:'+size*.29+'px';
   stage.append(glyph);
   const arc=(i-1.5)*size*.32;
   const pose=(t,h,s)=>'translate(-50%,-50%) translate('+dx*t+'px,'+(dy*t+arc*h)+'px) rotate('+((i%2?1:-1)*(1-t)*55)+'deg) scale('+s+')';
   const flight=glyph.animate([
    {transform:pose(.17,.45,.35),opacity:0},
    {transform:pose(.55,1,1),opacity:1,offset:.38},
    {transform:pose(1,.12,1.18),opacity:1,offset:.78},
    {transform:pose(1.05,.35,1.45),opacity:0}
   ],{delay:140+i*22,duration:245});
   flight.onfinish=flight.oncancel=()=>glyph.remove();
  });
  return;
 }
 if(kind==='manray'){
  if(simpleEffects.checked||reducedMotion.matches)return;
  const flash=document.createElement('span');
  flash.className='cameraGlint';
  flash.style.left=b.left<a.left?'8%':'92%';
  from.el.append(flash);
  const shutter=flash.animate([
   {opacity:0,transform:'scale(.2)'},{opacity:1,offset:.28},{opacity:0,transform:'scale(1.2)'}
  ],{delay:140,duration:180});
  shutter.onfinish=shutter.oncancel=()=>flash.remove();
  const subjects=from.casting?state.fighters.filter(t=>t.side===to.side&&t.hp>0&&Combat.distance(t.pos,to.pos)<=1):[to];
  for(const t of subjects){
   const art=t.el.querySelector('.unit .art,.unit .monogram,.unit > :first-child');
   if(!art)continue;
   const negative=from.casting?'grayscale(1) invert(1) contrast(1.45) drop-shadow(0 0 3px #fff)':'grayscale(.75) contrast(1.4) brightness(1.35)';
   art.animate([{filter:'none'},{filter:negative,offset:.16},{filter:negative,offset:.58},{filter:'none'}],
    {delay:175,duration:from.casting?480:205});
  }
  return;
 }
 if(kind==='duchamp'||kind==='mondrian'||kind==='picasso'||kind==='kandinsky'){
  if(!from.casting&&from!==to&&!simpleEffects.checked&&!reducedMotion.matches)rangedEffect(kind,a,b,r);
  return;
 }
 if(['dufy','rouault','vlaminck','derain','matisse','braque'].includes(kind)){
  if(from.casting||simpleEffects.checked||reducedMotion.matches||from===to)return;
  if(kind==='dufy'||kind==='matisse')rangedEffect(kind,a,b,r);
  else{
   const mark=document.createElement('span');
   mark.className=kind==='braque'?'braqueHit':'fauveHit '+kind;
   to.el.append(mark);
   const burst=mark.animate([{opacity:0,transform:'scale(.2)'},{opacity:1,offset:.3},{opacity:0,transform:'rotate(25deg) scale(1.25)'}],{delay:140,duration:220});
   burst.onfinish=burst.oncancel=()=>mark.remove();
  }
  return;
 }
 if(kind==='arp'||kind==='ernst'){
  if(simpleEffects.checked||reducedMotion.matches)return;
  const paint=document.createElement('span');
  paint.className=kind+(from.casting?'Shield':'Splash');
  (from.casting?from:to).el.append(paint);
  const wash=paint.animate(from.casting?[
   {opacity:0,transform:'translateY(30%) scale(.3)'},
   {opacity:1,transform:'scale(1.05)',offset:.24},
   {opacity:.95,transform:'scale(1) rotate(-6deg)',offset:.72},
   {opacity:0,transform:'scale(1.09)'}
  ]:[
   {opacity:0,transform:'scale(.12)'},{opacity:1,offset:.28},
   {opacity:0,transform:'scale(1.2) rotate(18deg)'}
  ],{delay:140,duration:from.casting?850:255});
  wash.onfinish=wash.oncancel=()=>paint.remove();
  return;
 }
 if(kind==='seurat'||kind==='signac'){
  if(simpleEffects.checked||reducedMotion.matches)return;
  if(from!==to)rangedEffect(kind,a,b,r,from.casting);
  if(kind==='signac'&&from.casting){
   const dots=document.createElement('span');
   dots.className='signacHeal';
   to.el.append(dots);
   const lift=dots.animate([
    {opacity:0,transform:'translateY(30%) scale(.6)'},
    {opacity:1,offset:.3},
    {opacity:0,transform:'translateY(-35%) scale(1.1)'}
   ],{delay:from===to?140:355,duration:470});
   lift.onfinish=lift.oncancel=()=>dots.remove();
  }
  return;
 }
 if(kind==='delacroix'){
  if(simpleEffects.checked||reducedMotion.matches)return;
  const swipe=document.createElement('span');
  swipe.className='delacroixSweep'+(from.casting?' double':'');
  swipe.style.scale=b.left<a.left?'-1 1':'1 1';
  to.el.append(swipe);
  const swing=swipe.animate([
   {opacity:0,transform:'translateY(-30%) rotate(-80deg)'},
   {opacity:1,transform:'rotate(-10deg)',offset:.32},
   {opacity:0,transform:'translateY(18%) rotate(35deg)'}
  ],{delay:115,duration:from.casting?310:210});
  swing.onfinish=swing.oncancel=()=>swipe.remove();
  return;
 }
 if(kind==='gericault'){
  if(simpleEffects.checked||reducedMotion.matches)return;
  const surf=document.createElement('span');
  surf.className='gericaultSurf'+(from.casting?' surge':'');
  surf.style.scale=b.left<a.left?'-1 1':'1 1';
  to.el.append(surf);
  const crash=surf.animate([
   {opacity:0,transform:'translate(-38%,22%) scale(.45)'},
   {opacity:1,transform:'translate(0,-8%) scale(1)',offset:.34},
   {opacity:0,transform:'translate(25%,14%) scale(1.2,.45)'}
  ],{delay:140,duration:from.casting?380:230});
  crash.onfinish=crash.oncancel=()=>surf.remove();
  return;
 }
 if(kind==='kauffman'||kind==='friedrich'){
  if(simpleEffects.checked||reducedMotion.matches)return;
  if(!from.casting){
   if(from!==to)rangedEffect(kind,a,b,r);
   return;
  }
  const orb=document.createElement('span');
  orb.className=kind+'Heal';
  to.el.append(orb);
  const lift=orb.animate([
   {opacity:0,transform:'translateY(55%) scale(.4)'},
   {opacity:1,transform:'scale(1)',offset:.35},
   {opacity:0,transform:'translateY(-95%) scale(.85)'}
  ],{delay:140,duration:640});
  lift.onfinish=lift.oncancel=()=>orb.remove();
  return;
 }
 if(kind==='david'){
  if(simpleEffects.checked||reducedMotion.matches)return;
  const cut=document.createElement('span');
  cut.className='davidCut'+(from.casting?' marble':'');
  cut.style.scale=b.left<a.left?'-1 1':'1 1';
  to.el.append(cut);
  const hit=cut.animate([
   {opacity:0,transform:'translateY(-28%) scale(.55)'},
   {opacity:1,transform:'scale(1)',offset:.3},
   {opacity:0,transform:'translateY(8%) scale(1.18)'}
  ],{delay:140,duration:from.casting?350:200});
  hit.onfinish=hit.oncancel=()=>cut.remove();
  return;
 }
 if(kind==='canova'||kind==='courbet'||kind==='pissarro'){
  if(simpleEffects.checked||reducedMotion.matches)return;
  const guard=from.casting;
  const pulse=document.createElement('span');
  pulse.className=(kind==='pissarro'?'pissarroDots':kind==='courbet'?'courbetStone':'canovaSun')+(guard?' guard':'');
  (guard?from:to).el.append(pulse);
  const flash=pulse.animate([
   {opacity:0,transform:'scale(.35)'},
   {opacity:1,transform:'scale(1)',offset:.26},
   {opacity:0,transform:guard?'scale(1.12)':'scale(1.45)'}
  ],{delay:140,duration:guard?580:210});
  flash.onfinish=flash.oncancel=()=>pulse.remove();
  return;
 }
 if(kind==='boucher'||kind==='millet'||kind==='renoir'){
  if(simpleEffects.checked||reducedMotion.matches)return;
  if(!from.casting){
   if(from!==to)rangedEffect(kind,a,b,r);
   return;
  }
  const wreath=document.createElement('span');
  wreath.className=kind+'Heal';
  to.el.append(wreath);
  const rise=wreath.animate([
   {opacity:0,transform:'translateY(26%) scale(.45) rotate(-40deg)'},
   {opacity:1,transform:'scale(1) rotate(0deg)',offset:.42},
   {opacity:0,transform:'translateY(-24%) scale(1.15) rotate(35deg)'}
  ],{delay:140,duration:520});
  rise.onfinish=rise.oncancel=()=>wreath.remove();
  return;
 }
 if(kind==='heartfield'||kind==='hausmann'||kind==='degas'||kind==='sisley'||kind==='morisot'||kind==='monet'||kind==='daumier'||kind==='turner'||kind==='watteau'||kind==='fragonard'||kind==='ingres'){
  if(from!==to&&!simpleEffects.checked&&!reducedMotion.matches)rangedEffect(kind,a,b,r,from.casting);
  return;
 }
 if(kind==='rubens'){
  if(simpleEffects.checked||reducedMotion.matches)return;
  const arc=document.createElement('span');
  arc.className='rubensArc'+(from.casting?' special':'');
  arc.style.scale=b.left<a.left?'-1 1':'1 1';
  to.el.append(arc);
  const swing=arc.animate([
   {opacity:0,transform:'rotate(-85deg) scale(.55)'},
   {opacity:1,transform:'rotate(-20deg) scale(1)',offset:.32},
   {opacity:0,transform:'rotate(35deg) scale(1.15)'}
  ],{delay:105,duration:from.casting?360:215});
  swing.onfinish=swing.oncancel=()=>arc.remove();
  return;
 }
 if(['durer','donatello','brunelleschi','verrocchio'].includes(kind)){
  renaissanceEffect(from,to,kind);
  if(!simpleEffects.checked&&!reducedMotion.matches&&(kind!=='brunelleschi'||from.casting))return;
 }
 if((kind==="raphael"||kind==="titian"||kind==="botticelli"||kind==="caravaggio"||kind==="velazquez"||kind==="rembrandt"||kind==="manet")&&from!==to&&!simpleEffects.checked&&!reducedMotion.matches){
  rangedEffect(kind,a,b,r);
  return;
 }
 const dot=document.createElement('span');dot.className='spark';dot.style.cssText='left:'+(a.left+a.width/2-r.left)+'px;top:'+(a.top+a.height/2-r.top)+'px;color:'+(side?'#ff658a':'#46fff0');
 $('#stage').append(dot);
 dot.animate([{transform:'translate(-50%,-50%)'},{transform:'translate(calc(-50% + '+(b.left+b.width/2-a.left-a.width/2)+'px),calc(-50% + '+(b.top-a.top)+'px))'}],260).onfinish=()=>dot.remove();
 to.el.animate([{filter:'brightness(2.5)'},{filter:'brightness(1)'}],220)
 },
 attack(from,to,attackers,damage){
 const side=from.side^mine;
 const hp=from.hp;
 strike(from,to,attackers,damage,random);
 if(!side&&!from.soldier){
 const tags=painters[from.id].tags;
 if(tags.includes('르네상스'))state.heal+=from.hp-hp+from.shared;
 if(from.impression&&from.double)state.hits++;
 if(from.pierce&&from.third&&from.turns%3===0)state.realism++;
 if(from.burst&&state.fauveCount>=fauveQuest.min)state.bursts++;
 }
 }
 },random);
 state.entry=raid?raid.start+Match.raidIntro:performance.now()+(rival.monster?0:arrive(teams[1-mine]));
 if(raid)breakIn(teams[1-mine]);refreshRoad();if(looking)showCard();
 state.timer=setInterval(()=>{
  // The fight follows the clock, not the screen: a slow or hidden tablet catches up and ends on time with everyone else.
  const due=Match.gameTime(performance.now()-state.entry)/50,late=due-state.steps>20;
  let result;
  for(;!result&&state.steps<=due;){
   state.rush=late&&due-state.steps>8;
   result=tick();state.steps++;
   if(!result&&raid&&state.steps>=Match.raidTicks)result='시간 종료'
  }
  for(const u of state.fighters){
   if(!u.hp){
    if(!u.fallen){
     u.fallen=true;
     // Each defeated opponent rings a little higher than the one before.
     if(u.side^mine){
      sfx('kill',{rate:2**(Math.min(7,state.falls++)/12)});
      if(raid)dropLoot(raid,Math.floor(raid.loot.length*state.falls/teams[1-mine].length),layout[u.pos])
     }
    }
    u.el.hidden=true;continue
   }
   if(u===watched)watchFight();
   // The shield follows the health that is left, or covers the end of a full bar. Unchanged bars are not touched.
   const bar=u.bar||=Object.assign(['.hp span','.hp i','.mana span'].map(q=>u.el.querySelector(q)),{at:[]});
   const life=100*u.hp/u.max,cover=Math.min(100,100*u.shield/u.max),show=[life,cover,u.cap?100*u.mana/u.cap:0].map(v=>Math.round(v*5)/5);
   if(show[0]!==bar.at[0]||show[1]!==bar.at[1])bar[1].style.left=Math.min(life,100-cover)+'%';
   show.forEach((v,k)=>{if(v!==bar.at[k]&&bar[k])bar[k].style.width=v+'%'});bar.at=show;
   if(u.stunned!==u.lastStun)u.el.classList.toggle('stunned',u.lastStun=u.stunned);
   if(u.pigment!==u.lastPigment){
    u.el.querySelector('.pigment').dataset.hits=u.pigment;u.lastPigment=u.pigment
   }
  }
  if(result){
   state.allies=teams[mine].filter(u=>u.hp>0).length;
   state.survivors=teams[1-mine].filter(u=>u.hp>0).length;
   clearInterval(state.timer);
   if(raid)return endRaid(state,result==='승리',layout,mine);
   const title=verdict?'랭크게임 '+(verdict.won?'승리':'패배'):'연습 전투 '+result;
   setTimeout(()=>{if(state===battle)curtainCall(state,title,layout,mine)},simpleEffects.checked||reducedMotion.matches?750:350)
  }
 },50)

};

// A burning ring turning on the darkened floor. All light is computed; no image files.
const ringShader=`precision highp float;
uniform vec2 size;uniform float t;
float hash(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){
 vec2 p=(gl_FragCoord.xy/size-.5)*2.;p.y*=size.y/size.x/.42;
 float open=1.-pow(1.-clamp(t/.32,0.,1.),3.),out_=smoothstep(.82,1.45,t);
 float R=.5*open+.05*sin(clamp((t-.12)/.34,0.,1.)*3.1416)+.16*out_;
 float r=length(p),d=r/max(R,.001);
 float turn=t*2.6+1.5/(d+.35);vec2 dir=mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*(p/max(r,.001));
 // Low frequency around the circle and high across it stretches the noise into torn arcs.
 float torn=noise(vec3(dir*1.9,d*4.6-t*2.2))*.62+noise(vec3(dir*4.6+7.,d*9.-t*3.))*.28+noise(vec3(dir*10.,d*17.))*.1;
 float outer=torn-.505-4.5*(d-.95)*(d-.95)+.05*(1.-smoothstep(0.,.3,abs(d-.95)));
 float thin=noise(vec3(dir*1.2+3.,d*24.-t*1.6))-.62-3.2*(d-.46)*(d-.46)-1.5*max(0.,.2-d);
 float cut=out_*.42+(1.-open)*.25;outer-=cut;thin-=cut;
 float aa=.018;
 float core=max(smoothstep(-aa,aa,outer),smoothstep(-aa,aa*2.,thin)*.9);
 float halo=exp(min(outer,0.)*8.5)*.72+exp(min(thin,0.)*10.)*.26;
 float life=open*(1.-smoothstep(1.2,1.5,t));
 vec3 light=vec3(1.,.36,.07)*halo+vec3(1.,.62,.2)*pow(halo,3.)*.8;
 light+=vec3(1.,.42,.1)*exp(-d*d*1.5)*.2;
 light=mix(light,vec3(1.,.9,.6),core)*life;
 float shade=.86*(1.-smoothstep(.7,2.1,r/.5))*smoothstep(0.,.2,t)*(1.-smoothstep(.95,1.5,t));
 shade=max(shade,core*life);
 vec3 floor_=vec3(.055,.03,.09)*shade*(1.-core);
 float edge=smoothstep(1.,.86,abs(gl_FragCoord.x/size.x-.5)*2.)*smoothstep(1.,.8,abs(gl_FragCoord.y/size.y-.5)*2.);
 gl_FragColor=vec4(min(floor_+light,1.),clamp(max(shade,max(light.r,light.g)*.75),0.,1.))*edge;
}`;
let ring=null;
function ringStage(){
 if(ring&&!ring.gl.isContextLost())return ring;
 const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false});
 if(!gl)return null;
 const program=gl.createProgram();
 for(const [kind,code] of [[gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'],[gl.FRAGMENT_SHADER,ringShader]]){
  const part=gl.createShader(kind);gl.shaderSource(part,code);gl.compileShader(part);gl.attachShader(program,part)
 }
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;
 gl.useProgram(program);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const spot=gl.getAttribLocation(program,'a');gl.enableVertexAttribArray(spot);gl.vertexAttribPointer(spot,2,gl.FLOAT,false,0,0);
 canvas.className='fireRing';canvas.setAttribute('aria-hidden','true');
 return ring={canvas,gl,size:gl.getUniformLocation(program,'size'),t:gl.getUniformLocation(program,'t')}
}
const ringTime=1500;
function burnRing(field){
 const stage=ringStage();
 if(!stage)return;
 const {canvas,gl}=stage;
 field.append(canvas);
 const sharp=Math.min(devicePixelRatio||1,1.5,900/Math.max(1,canvas.clientWidth));
 canvas.width=Math.round(canvas.clientWidth*sharp);canvas.height=Math.round(canvas.clientHeight*sharp);
 gl.viewport(0,0,canvas.width,canvas.height);gl.uniform2f(stage.size,canvas.width,canvas.height);
 // This animation is only the clock, so the ring and the pieces keep the same time.
 const clock=canvas.animate([{opacity:1},{opacity:1}],{duration:ringTime,fill:'both'});
 const run=()=>{
  if(!canvas.isConnected||gl.isContextLost())return;
  const now=clock.currentTime??ringTime;
  if(now>=ringTime)return canvas.remove();
  gl.uniform1f(stage.t,now/1000);gl.drawArrays(gl.TRIANGLES,0,3);
  requestAnimationFrame(run)
 };
 run()
}
// The ring ignites on the far half and the pieces leap out of it. Returns the wait before the fight (ms).
function arrive(guests){
 const field=$('#field');
 // The last drum hit of the clip is timed to the landing.
 sfx('arrive',{skip:simpleEffects.checked?.6:0});
 if(simpleEffects.checked){
  for(const u of guests)u.el.animate([{opacity:0},{opacity:1}],{duration:350,fill:'backwards'});
  return 450
 }
 burnRing(field);
 const area=field.getBoundingClientRect(),x=area.left+area.width/2,y=area.top+area.height*.26;
 for(const u of guests){
  const box=u.el.getBoundingClientRect(),ox=x-box.left-box.width/2,oy=y-box.top-box.height/2;
  const lift=-area.height*.12;
  u.el.animate([
   {translate:ox+'px '+oy+'px',scale:'.2',opacity:0,filter:'brightness(3) sepia(.6)',easing:'cubic-bezier(.2,.7,.5,1)'},
   {opacity:1,offset:.2},
   {translate:ox*.4+'px '+(oy*.4+lift)+'px',scale:'1.06',filter:'brightness(1.7) sepia(.3)',offset:.5,easing:'cubic-bezier(.5,0,.8,.5)'},
   {translate:'0 0',scale:'1.08 .9',filter:'brightness(1.15)',offset:.86,easing:'ease-out'},
   {translate:'0 0',scale:'1',opacity:1,filter:'brightness(1)'}
  ],{duration:540,delay:400+130*Math.min(1,Math.hypot(ox,oy)/area.width*2),fill:'backwards'})
 }
 return 1170
}
// After the last blow: the survivors cheer, then everyone goes home before the next round is set up.
const cheerTime=1500,returnTime=700;
function curtainCall(state,title,layout,mine){
 const calm=simpleEffects.checked||reducedMotion.matches;
 const end=()=>{if(state===battle)finish(title)},home=()=>{if(state===battle)calm?end():walkHome(state,layout,mine,end)};
 if(calm)return awaitRoom(state,title,home);
 const won=title.includes('승리'),lost=title.includes('패배');
 $('#field').classList.add('curtain');
 const winners=state.fighters.filter(u=>u.hp>0&&(u.side===mine?won:lost));
 cheer(winners);
 if(won)sfx('cheer');
 setTimeout(()=>awaitRoom(state,title,home),winners.length?cheerTime:250)
}
// In a ranked room everybody walks home together, once the longest duel is over. The shop stays open meanwhile.
function awaitRoom(state,title,home){
 const at=(state.verdict?.home||0)-returnTime-60,from=performance.now();
 if(state.rival.monster||state.verdict?.ended||at-from<250)return home();
 say(title.replace('랭크게임 ','')+'! 다른 결투가 끝나면 함께 돌아가요');
 clearInterval(state.timer);
 state.timer=setInterval(()=>{
  const left=at-performance.now();
  if(left<=0){clearInterval(state.timer);prepClock.hidden=true;return home()}
  prepClock.hidden=false;prepClock.dataset.tone='jade';
  prepClock.style.setProperty('--left-time',left/(at-from));
  const text='다른 결투 진행 중 · '+Math.ceil(left/1000)+'초';
  if(prepClock.lastChild.textContent!==text)prepClock.lastChild.textContent=text
 },100)
}
function cheer(winners){
 winners.forEach((u,i)=>{
  const figure=u.el.querySelector('.sculptor'),delay=i*70%210;
  u.el.style.transition='none';
  u.el.animate([
   {translate:'0 0',scale:'1',easing:'ease-out'},
   {translate:'0 0',scale:'1.07 .9',offset:.2,easing:'cubic-bezier(.2,.7,.4,1)'},
   {translate:'0 -24%',scale:'.96 1.06',rotate:(i%2?5:-5)+'deg',offset:.55,easing:'cubic-bezier(.6,0,.8,.4)'},
   {translate:'0 0',scale:'1.05 .93',offset:.88},
   {translate:'0 0',scale:'1'}
  ],{delay,duration:430,iterations:3});
  // Raise the brush on the way up and lower it on landing.
  figure?.animate([
   {backgroundPosition:'0% 0',easing:'steps(1,end)'},
   {backgroundPosition:'50% 0',offset:.3,easing:'steps(1,end)'},
   {backgroundPosition:'0% 0',offset:.88},{backgroundPosition:'0% 0'}
  ],{delay,duration:430,iterations:3});
  const spark=document.createElement('span');
  spark.className='cheerSpark';spark.setAttribute('aria-hidden','true');spark.textContent=i%2?'♪':'✦';
  u.el.append(spark)
 });
}
function walkHome(state,layout,mine,end){
 for(const u of state.fighters){
  if(u.side!==mine||u.illusion||u.soldier){
   // The visitors leave the way they came.
   if(u.hp>0)u.el.animate([{translate:'0 0',opacity:1},{translate:'0 -70%',scale:'.7',opacity:0}],{duration:returnTime*.6,fill:'forwards',easing:'ease-in'});
   continue
  }
  const spot=layout[u.home],figure=u.el.querySelector('.sculptor');
  if(figure)figure.style.scale='';
  if(u.hp>0){
   u.el.style.transition='left '+returnTime+'ms cubic-bezier(.4,0,.3,1), top '+returnTime+'ms cubic-bezier(.4,0,.3,1)';
   if(u.pos!==u.home)u.el.animate([{translate:'0 0'},{translate:'0 -18%'},{translate:'0 0'}],{duration:returnTime,easing:'ease-in-out'})
  }else{
   // A fallen artist steps back onto the starting tile.
   u.el.style.transition='none';u.el.hidden=false;
   u.el.animate([{translate:'0 -45%',opacity:0},{translate:'0 0',opacity:1}],{duration:returnTime*.75,delay:returnTime*.2,fill:'backwards',easing:'cubic-bezier(.3,.7,.4,1)'})
  }
  Object.assign(u.el.style,spot)
 }
 setTimeout(()=>{if(state===battle)sfx('place');end()},returnTime+60)
}
// Right after the duel of every fifth round, ink monsters break in on everyone at once.
// The round number stays, so the server and the ranking never see this fight.

const paintDrop='<svg viewBox="0 0 32 40" aria-hidden="true"><path d="M16 2Q30 20 28 28A12 12 0 0 1 4 28Q2 20 16 2Z" fill="var(--ink)" stroke="#fff8" stroke-width="1.6"/><path d="M10 25q0 6 5 8" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".8"/></svg>';
function startRaid(text,from){
 const tools=Math.random()<.5?['tongs','reforge']:['reforge','tongs'];
 const loot=Match.spoils(round).map(kind=>kind==='paint'?{kind}:kind==='kit'?{kind,tool:tools.shift()}:{kind,id:Studio.pick(kind==='work'?Studio.finished:Studio.base)});
 const rival=Match.raid(round);
 channel.opponent=rival;draw(text);channel.opponent=null;
 prepClock.hidden=true;
 clash(rival,null,{text,from,loot,dropped:0,start:performance.now()})
}
function raidBanner(title,note){
 let box=$('#raidBanner');
 if(!box){
  box=document.createElement('div');box.id='raidBanner';
  box.innerHTML=monsterArt(true,'raidMark')+'<b role="status"></b><span></span>';$('#stage').append(box)
 }
 for(const [part,text] of [['b',title],['span',note]]){const el=box.querySelector(part);if(el.textContent!==text)el.textContent=text}
}
function breakIn(monsters){
 raidBanner('먹물 괴물 난입!','쓰러뜨리면 보상을 떨어뜨려요');
 sfx('arrive',{skip:.6});
 const calm=simpleEffects.checked||reducedMotion.matches;
 monsters.forEach((u,i)=>{
  const side=parseFloat(u.el.style.left)<43?-1:1;
  u.el.animate(calm?[{opacity:0},{opacity:1}]:[
   {translate:side*160+'% -120%',scale:'.7',opacity:0,easing:'cubic-bezier(.3,.6,.5,1)'},
   {translate:side*40+'% -70%',opacity:1,offset:.5,easing:'cubic-bezier(.5,0,.9,.6)'},
   {translate:'0 0',scale:'1.18 .78',offset:.82,easing:'ease-out'},
   {translate:'0 0',scale:'1'}
  ],{duration:calm?350:560,delay:calm?0:260+90*i,fill:'backwards'})
 })
}
// Prizes roll out of a fallen monster and wait on the floor. Tapping picks one up; the rest follow by themselves.
function dropLoot(raid,upto,from){
 const field=$('#field'),calm=simpleEffects.checked||reducedMotion.matches;
 const cx=parseFloat(from.left)+parseFloat(from.width)/2,cy=parseFloat(from.top)+parseFloat(from.height)/2;
 for(;raid.dropped<upto;raid.dropped++){
  const d=raid.loot[raid.dropped],el=d.el=document.createElement('button');
  // The freest of a few random spots, so prizes do not cover each other.
  const others=raid.loot.filter(o=>o.at).map(o=>o.at);
  const room=([x,y])=>Math.min(99,...others.map(([a,b])=>Math.hypot(a-x,(b-y)*.8)));
  d.at=list(12,()=>[Math.min(80,Math.max(20,cx+(Math.random()-.5)*52)),Math.min(64,Math.max(12,cy+(Math.random()-.35)*40))]).reduce((a,b)=>room(b)>room(a)?b:a);
  const name=d.kind==='paint'?'물감 1':d.tool?kits[d.tool].name:Studio.all[d.id].name;
  el.className='loot '+d.kind;el.title=name;el.setAttribute('aria-label',name+' 줍기');
  el.style.left=d.at[0]+'%';el.style.top=d.at[1]+'%';
  if(d.kind==='paint')el.style.setProperty('--ink',['#ff5d7d','#ffc744','#3fd6b4','#5b9dff','#b67cff'][raid.dropped%5]);
  el.innerHTML=d.kind==='paint'?paintDrop:d.tool?kits[d.tool].icon:iconOf(d.id);
  el.onclick=e=>{e.stopPropagation();pickLoot(d,true)};
  field.append(el);
  if(calm)continue;
  const w=field.clientWidth/100,h=field.clientHeight/100,dx=(cx-d.at[0])*w,dy=(cy-d.at[1])*h;
  el.animate([
   {translate:dx+'px '+dy+'px',scale:'.3',easing:'cubic-bezier(.2,.7,.5,1)'},
   {translate:dx*.45+'px '+(dy*.45-11*h)+'px',scale:'1.1',offset:.5,easing:'cubic-bezier(.5,0,.8,.5)'},
   {translate:'0 0',scale:'1.12 .8',offset:.85,easing:'ease-out'},
   {translate:'0 0',scale:'1'}
  ],{duration:520,delay:60*(upto-raid.dropped-1),fill:'backwards'})
 }
}
function pickLoot(d,byHand){
 if(d.got)return;
 d.got=true;
 if(d.kind==='paint')paint++;
 else if(d.tool)quest[d.tool]++;
 else quest.gear[d.id]++;
 if(!d.el?.isConnected)return;
 sfx(d.kind==='paint'?'xp':'place',{rate:d.kind==='paint'?1.15+.3*Math.random():1});
 if(byHand)draw();
 d.el.disabled=true;
 if(simpleEffects.checked||reducedMotion.matches)return d.el.remove();
 const goal=(d.kind==='paint'?$('#dock .col b'):$('.itemGrid'))?.getBoundingClientRect(),here=d.el.getBoundingClientRect();
 if(!goal)return d.el.remove();
 d.el.animate([{translate:'0 0',scale:'1.15'},{translate:(goal.left+goal.width/2-here.left-here.width/2)+'px '+(goal.top+goal.height*.4-here.top-here.height/2)+'px',scale:'.45',opacity:.7}],
  {duration:420,easing:'cubic-bezier(.5,0,.7,1)',fill:'forwards'}).onfinish=()=>d.el.remove()
}
function endRaid(state,cleared,layout,mine){
 const raid=state.raid,rest=raid.loot.slice(raid.dropped);
 if(!cleared){
  const kept=Match.salvage(rest.map(d=>d.kind));
  // Same kinds in the same order, so matching from the front keeps the right ones.
  raid.loot=[...raid.loot.slice(0,raid.dropped),...rest.filter(d=>kept[0]===d.kind&&kept.shift())];
  for(const u of state.fighters)if(u.side!==mine&&u.hp>0){
   u.el.disabled=true;
   u.el.animate([{translate:'0 0',opacity:1},{translate:'0 -120%',scale:'.7',opacity:0}],{duration:450,easing:'ease-in'}).onfinish=()=>u.el.hidden=true
  }
 }
 dropLoot(raid,raid.loot.length,layout[mine?38:17]);
 raid.cleared=cleared;
 if(cleared){
  sfx('cheer');
  if(!simpleEffects.checked&&!reducedMotion.matches){$('#field').classList.add('curtain');cheer(state.fighters.filter(u=>u.hp>0&&u.side===mine))}
 }
 const still=simpleEffects.checked||reducedMotion.matches,close=raid.start+Match.raidTime-(still?0:returnTime+60),auto=performance.now()+cheerTime+2500;
 let rested=performance.now()+cheerTime;
 state.timer=setInterval(()=>{
  // Prizes left on the floor fly into the paint and the items by themselves after a few seconds. Move on once
  // everything is picked up; in a ranked room, once everybody has.
  const ranked=!!raid.from.verdict,now=performance.now(),left=close-now,pick=Math.min(left,auto-now),rest=raid.loot.filter(d=>!d.got);
  if(pick<=0&&rest.length){rest.forEach(d=>pickLoot(d));raid.auto=rest.length;rested=now+500;draw()}
  const waiting=raid.loot.some(d=>!d.got);
  if(!waiting)channel.done=round;
  const others=ranked&&!(channel.done===round&&channel.together);
  if(raid.auto&&now<rested)return void raidBanner('보상을 모두 챙겼어요!','남은 '+raid.auto+'개는 저절로 들어왔어요');
  if(now<rested||left>0&&(waiting||others))return void raidBanner(cleared?'먹물 괴물을 물리쳤어요!':'괴물이 달아났어요',(waiting?'보상을 눌러 주워요 · ':others?'모두 끝나면 다음 라운드 · ':'다음 라운드까지 ')+Math.max(0,Math.ceil((waiting?pick:left)/1000))+'초'+(cleared?'':' · 보상 일부를 놓쳤어요'));
  clearInterval(state.timer);
  const end=()=>{if(state===battle)finish('난입 종료')};
  still?end():walkHome(state,layout,mine,end)
 },100)
}
function raidReport(raid){
 raid.loot.forEach(d=>pickLoot(d));
 const n=raid.loot.filter(d=>d.kind==='paint').length,names=raid.loot.filter(d=>d.id!=null).map(d=>Studio.all[d.id].name);
 const tools=Object.keys(kits).map(k=>[kits[k].name,raid.loot.filter(d=>d.tool===k).length]).filter(([,n])=>n).map(([name,n])=>name+' +'+n);
 const text='난입 보상 · '+[...names,...tools,n?'주운 물감 +'+n:''].filter(Boolean).join(' · ');
 logEvent(text);return text
}
// Newly unlocked artists appear as cards over the middle of the board, once no window covers it.
let unveiled=[],unveilTimer=0;
function unveil(){
 if(!unveiled.length||unveilTimer||battle||book.open||board.hidden||me.ended)return;
 const ids=unveiled.splice(0,3),box=document.createElement('div');
 box.id='unlocked';box.setAttribute('role','status');
 box.innerHTML=ids.map((id,i)=>'<div class="unlockCard" data-cost="'+cost(id)+'" style="--turn:'+i+'"><div>'+art(id)+'<span><small>해금했어요!</small><b>'+names[id]+'</b><em>'+painters[id].tags[0]+' · '+cost(id)+'코</em></span></div></div>').join('');
 $('#stage').append(box);sfx('unlock');
 unveilTimer=setTimeout(()=>{hideUnlocked();unveil()},2300)
}
function hideUnlocked(){
 clearTimeout(unveilTimer);unveilTimer=0;$('#unlocked')?.remove()
}
book.addEventListener('close',()=>setTimeout(unveil,120));
function peekRecommendations(id){
 const ids=Skills.items(id),way=Skills.way(id);
 if(!ids.length)return '';
 return '<div class="fightWay" title="'+way.tip+'"><b>'+way.name+'</b>'+way.fits+' '+Atelier.fit+'배</div><div class="peekRecommendations"><b>추천</b>'+ids.map(k=>itemLink(k)).join('')+'</div>'
}
// Health and attack as they are now, with what synergies, items and inspirations add to the bare artist.
function peekStats(b,id,g,owner,reserve){
 const slot=+(b.dataset.slot??b.dataset.at),worn=owner.units[slot],fighter=battle?.fighters.find(u=>u.el===b);
 const now=fighter||(worn?.id===id?stats(worn,reserve?[]:g,owner,slot,owner===me?paint:owner.paint):Skills.base(id,+b.dataset.star)),bare=Skills.base(id,+b.dataset.star);
 const [range,,speed]=Combat.roles[roles[id]],add=(a,b)=>{const n=Math.round(a)-Math.round(b);return Math.round(a)+(n?'<em>('+(n>0?'+':'')+n+')</em>':'')};
 return '<p class="peekStats"><span title="체력">❤ <b>'+(fighter?'<i class="nowLife"></i>':add(now.max,bare.max))+'</b></span>'+'<span title="공격력">⚔ <b>'+add(now.atk,bare.atk)+'</b></span><span>사거리 <b>'+(fighter?.range??range+(now.equip?.wing?Combat.revival.wing.range:0))+'</b></span>'+
  (now.equip?.milo?'<span>초당 마나 <b>'+Combat.revival.milo.mana+'</b></span>':'<span>초당 <b>'+perSecond(speed*now.speedRate*(1+(now.equip?.speed||0)))+'</b>회</span>')+'</p>'
}
// One tap on any piece, mine or theirs, shows it beside the board: skill, items, synergies and recommended items.
// It closes after five seconds, on a second tap, or when that piece moves. It covers none of my tiles.
const sideCard=document.createElement('aside');
sideCard.id='sideCard';sideCard.hidden=true;sideCard.setAttribute('aria-label','선택한 미술가');
$('#stage').append(sideCard);
const cardTime=5000;
let looking=null,watched=null,cardSource='',cardTimer;
function hideCard(){clearTimeout(cardTimer);looking=watched=null;cardSource='';sideCard.hidden=true}
function keepCard(){clearTimeout(cardTimer);cardTimer=setTimeout(hideCard,cardTime)}
function lookAt(next){looking=next;keepCard();showCard()}
sideCard.addEventListener('pointerdown',e=>{e.stopPropagation();keepCard()}); // Someone is still reading it.
sideCard.addEventListener('scroll',keepCard,{capture:true,passive:true});
// The tile of the piece on the card. A merged artist keeps the card when the copy on it was used up.
function lookedTile(){
 const l=looking;
 if(!l)return null;
 if(l.at!=null)return l.view===view?board.querySelector((l.rack?'#rival':'#field')+' .enemy[data-at="'+l.at+'"][data-peek="'+l.id+'"]'):null;
 let i=me.units.indexOf(l.unit);
 if(i<0)i=me.units.findIndex(u=>u?.id===l.unit.id&&u.star>l.star);
 if(i<0||view)return null;
 l.unit=me.units[i];l.star=l.unit.star;
 return board.querySelector('[data-slot="'+i+'"][data-peek]')
}
function showCard(){
 const b=lookedTile();
 if(!b)return hideCard();
 watched=battle?.fighters.find(u=>u.el===b)||null;
 const html=cardOf(b),top=sideCard.querySelector('.cardBody')?.scrollTop||0,same=sideCard.dataset.at===(b.dataset.slot??'x'+b.dataset.at)+b.dataset.peek;
 sideCard.dataset.cost=cost(+b.dataset.peek);sideCard.dataset.at=(b.dataset.slot??'x'+b.dataset.at)+b.dataset.peek;
 sideCard.hidden=false;
 if(html!==cardSource){sideCard.innerHTML=cardSource=html;sideCard.querySelector('.cardBody').scrollTop=same?top:0}
 if(watched)watchFight()
}
// During a fight the card counts along.
function watchFight(){
 const put=(q,text)=>{const el=sideCard.querySelector(q);if(el&&el.textContent!==text)el.textContent=text},u=watched;
 put('.nowLife',Math.max(0,Math.ceil(u.hp))+'/'+u.max+(u.shield>0?' +'+Math.ceil(u.shield):''));
 if(u.cap)put('.skillCard h4 span','💧 '+Math.floor(u.mana)+'/'+u.cap);
 if(u.tank?.rage)put('.tankSkill strong','공격력 +'+Math.round(100*u.tank.rage*u.rageStacks)+'% · '+u.rageStacks+'/'+u.tank.limit)
}
function tankLine(b,id,g,owner,reserve){
 const skill=Atelier.tankSkills[id];
 if(!skill?.waiting&&!skill?.bonus.rage)return ''; // The skill text already says it; this row shows whether it is on.
 // During combat use the original fighter, even when the player levels or merges cards.
 const bonus=watched?watched.tank:Atelier.tankBonus(id,+b.dataset.star,g,owner.level);
 return '<div class="tankSkill"><span>'+skill.name+'</span><strong class="'+(bonus&&!reserve?'active':'')+'">'+(bonus?skill.bonus.rage?skill.brief:'켜짐':skill.waiting.replace(/^공유 \d+% · /,''))+'</strong></div>'
}
const wornIds=b=>Array.from(b.querySelectorAll('.wornLine .workIcon'),x=>+x.dataset.piece);
// Pictures only: a tap opens the item book, where the item is explained.
const itemLink=(id,suits)=>'<button type="button" class="itemLink'+(suits===true?' suits':'')+'" data-look="'+id+'" title="'+Studio.all[id].name+(suits===true?' · 잘 맞는 아이템':'')+' · 아이템 도감에서 보기" aria-label="'+Studio.all[id].name+' 설명 보기">'+iconOf(id)+'</button>';
// A gold frame marks an item whose stats count more on this artist.
const wornCells=(ids,artist)=>'<div class="wornCells"><b>장착<br>아이템</b>'+list(3,k=>ids[k]==null?'<i class="none"></i>':itemLink(ids[k],Skills.suits(artist,ids[k]))).join('')+'</div>';
function traitLines(b,id,g,enemy,rival,reserve){
 const s=pact(g),stack=Atelier.defense(id,g);
 return painters[id].tags.map(t=>{
  const n=count(g,t),v=t==='후기인상주의'?s.attack:value(t,n),next=thresholds(t).find(k=>k>n);
  let effect=effects[t][0]+' '+effectAmount(t,v);
  if(t==='입체주의')effect='적 피해 감소율 −'+v+'%';
  if(t==='즉흥'||t==='차가움'){
   const key=t==='즉흥'?'note':'grid',track=artTrack(key);
   const prize=t==='즉흥'?'♪ 장비':'▦ 무료권';
   effect=enemy?prize:prize+(track.earned?' ×'+track.earned:'')+' · '+Math.floor(track.remainder)+'/'+modern[key]
  }
  if(t==='인상주의'&&v)effect='추가 타격 합계 '+Math.round(Atelier.extraChance(id,g)*100)+'%';
  if(t==='형태력'&&stack.excess)effect='활력 포함 체력 +'+stack.life+'%';
  if(t==='공간구성'&&stack.overlap)effect='조각가 포함 피해 감소 '+stack.reduction+'%';
  if(t==='신인상주의')effect=neoEffect(g);
  if(t==='다다이즘')effect='우연 +'+v+'%';
  effect+=extraEffect(t,n);
  if(t==='예술후원가')effect='선물 지급';
  if(Dada.traits.includes(t))effect=effects[t][0];
  if(t==='로코코')effect='치명타 +'+rococo(g,enemy?rival.paint:battle?.paint??paint,true)+'%p';
  return '<div><span>'+t+'</span><strong class="'+(v?'active':'')+'">'+(v?effect:'대기 · '+n+'/'+next)+'</strong></div>'
 }).join('')+(!reserve&&mainBonus(id,g)?'<div><span>메인</span><strong class="active">공격력·최대 체력 +'+mainBonus(id,g)+'%</strong></div>':'')+
 (b.querySelector('.pactSeal')?'<div><span>'+(s.harmony?'대화합':'화해의 징표')+'</span><strong class="active">'+(s.ready?'공격력 +'+s.attack+'%':'대기')+'</strong></div>':'')
}
function cardOf(b){
 const id=+b.dataset.peek,star=+b.dataset.star,p=painters[id],enemy=b.classList.contains('enemy'),reserve=!!b.closest('.rack'),ids=wornIds(b);
 const rival=battle?.rival??(view?players()[view]:opponent(players())),owner=enemy?rival:me;
 const g=enemy?rival.units.slice(0,28).filter(Boolean):battle?.formation??me.units.slice(0,28).filter(Boolean);
 return '<header>'+art(id)+'<div><b>'+p.name+'</b><span>'+'★'.repeat(star)+' '+p.role+'</span><small>'+p.c+'코 · '+(reserve?'대기석':'출전')+(enemy?' · 상대':'')+'</small></div><button type="button" class="shutCard" aria-label="닫기">×</button></header>'+
  '<div class="cardBody">'+peekStats(b,id,g,owner,reserve)+Skills.card(id,star)+peekRecommendations(id)+'<div class="cardTraits">'+traitLines(b,id,g,enemy,rival,reserve)+tankLine(b,id,g,owner,reserve)+'</div></div>'+wornCells(ids,id)
}
board.addEventListener('click',e=>{
 if(e.target.closest('.shutCard'))return hideCard();
 const item=e.target.closest('#sideCard .itemLink');
 if(item)return workshop(+item.dataset.look);
 if(e.target.closest('#sideCard,dialog'))return;
 const b=e.target.closest('[data-peek]'),i=b?.dataset.slot;
 if(!b){
  // Buttons and an empty tile that receives the picked piece leave the card alone; anywhere else closes it.
  const other=e.target.closest('button');
  if(!other||other.dataset.slot!=null&&selected<0&&gear<0)hideCard();
  return
 }
 if(i==null){
  const next={at:+b.dataset.at,rack:!!b.closest('#rival'),id:+b.dataset.peek,view};
  if(looking&&looking.at===next.at&&looking.rack===next.rack)return hideCard();
  return lookAt(next)
 }
 if(looking&&looking.unit===me.units[i]&&(gear<0&&selected===+i||battle))return hideCard(); // A second tap lets go.
 if(gear<0&&selected===+i&&!looking&&!battle&&me.units[i]){e.stopPropagation();return lookAt({unit:me.units[i],star:me.units[i].star})} // Still picked, but its card had timed out.
 if(gear<0&&selected>=0&&selected!==+i&&!(selected>=28&&i>=28)&&!battle)return; // Trading places, not looking.
 if(me.units[i])lookAt({unit:me.units[i],star:me.units[i].star})
},true);
// Inside the bench a tap only looks: it picks the tapped artist.
// Artists change places there by dragging.
function tapSlot(i){
 if(view||gear>=0||selected<28||i<28||i===selected)return move(i);
 const other=me.units[i];
 clear();if(other)selected=i;
 draw(other?'':'대기석 안에서는 끌어서 옮겨요')
}
function move(i){
 if(view)return;
 let a=me.units;
 if(gear===kits.tongs.gear)return useTongs(i);
 if(gear===kits.reforge.gear)return say('재조합기는 보관함의 재료나 완성 장비에 쓰세요');
 if(gear===sealTool){
  const error=toggleSeal(me,i);
  if(error)return say(error);
  const s=pact(a),who=names[a[i].id];
  clear();draw(a[i].seal?(s.harmony?'대화합! ':who+' · 화해! ')+'공격력 +'+s.attack+'%':who+' · 징표 회수');sync();return
 }
 if(gear>=0){
 if(equipmentLocked())return;
 if(!a[i])return say('빈칸에는 장착할 수 없어요');
 const now=()=>stats(a[i],i<28?a.slice(0,28).filter(Boolean):[],me,i,paint).max;
 const was=now(),id=gear,msg=Studio.equip(quest.gear,a[i],id),name=Studio.all[id].name,max=now();
 clear();draw((msg||names[a[i].id]+' · '+name+(Skills.suits(a[i].id,id)?' 장착 · 잘 맞아요!':' 장착'))+(max>was?' · 체력 '+was+' → '+max:''));sync();return
 }
 if(selected<0){if(!a[i])return say('먼저 미술가를 선택하세요');selected=i;return draw()}
 const copy=a.slice();[copy[i],copy[selected]]=[copy[selected],copy[i]];
 const field=copy.slice(0,28).filter(Boolean);
 if(field.length>Math.max(me.level,a.slice(0,28).filter(Boolean).length))return say('배치 한도에 도달했어요. 경험치를 구매하세요');

 if(field.length>me.level&&field.filter(u=>u.temporary==='excess').length<field.length-me.level)
  return say('빈 대기석으로 옮겨 주세요');
 if(i!==selected&&looking&&[a[i],a[selected]].includes(looking.unit))hideCard(); // The piece on the card moves away.
 let returned=false;
 for(const j of [selected,i])if(copy[j]&&(j>=28||copy[j].temporary==='open'))delete copy[j].temporary;
 for(const j of [selected,i])if(j>=28&&copy[j]?.seal){delete copy[j].seal;returned=true}
 // Tidying the bench is silent; setting a piece on the board is not.
 if(selected!==i&&Math.min(selected,i)<28)sfx('place');me.units=copy;clear();draw(returned?'대기석으로 이동 · 징표 회수':'');sync()
}
// Dragging is a second way to call move(). Tapping a piece and then a tile still works.
let carry=null,ignoreClick=0,dropped=-1e9;
const sameUnit=(u,d)=>!!u&&u.id===d.id&&u.star===d.star;
const canCarry=d=>!board.hidden&&!book.open&&!view&&!me.ended&&!channel.starting&&d.round===round&&
 !(battle&&d.from<28)&&sameUnit(me.units[d.from],d);
function stopCarry(){
 const d=carry;
 if(!d)return;
 carry=null;
 cancelAnimationFrame(d.frame);
 if(!d.ghost)return;
 if(board.hasPointerCapture(d.pointer))board.releasePointerCapture(d.pointer);
 d.ghost.remove();
 board.classList.remove('carrying');
 board.querySelectorAll('.lifted,.dropHere').forEach(el=>el.classList.remove('lifted','dropHere'))
}
function liftUnit(d){
 board.setPointerCapture(d.pointer);
 if(selected>=0||gear>=0){clear();draw()}
 board.classList.add('carrying');
 const r=board.querySelector('[data-slot="'+d.from+'"]').getBoundingClientRect();
 d.size=Math.max(40,Math.min(76,Math.min(r.width,r.height)));
 const ghost=d.ghost=document.createElement('div');
 ghost.id='unitCarry';ghost.setAttribute('aria-hidden','true');
 ghost.innerHTML='<span class="unit">'+art(d.id)+'</span><b></b>';
 ghost.style.width=ghost.style.height=d.size+'px';
 $('#stage').append(ghost);
 d.frame=requestAnimationFrame(trackCarry)
}
function trackCarry(){
 if(!carry)return;
 aimUnit();
 if(carry)carry.frame=requestAnimationFrame(trackCarry)
}
// Another player's update can redraw every tile, so look the tiles up again on each frame.
function aimUnit(){
 const d=carry;
 if(!canCarry(d))return stopCarry();
 const slot=document.elementFromPoint(d.x,d.y)?.closest('#board button[data-slot]');
 let to=slot?+slot.dataset.slot:null;
 if(to===d.from||battle&&to<28)to=null;
 const other=to==null?null:me.units[to];
 const full=to!=null&&to<28&&d.from>=28&&!other&&me.units.slice(0,28).filter(Boolean).length>=me.level;
 d.to=to;
 const source=board.querySelector('[data-slot="'+d.from+'"]'),aim=to==null||full?null:slot;
 for(const el of board.querySelectorAll('button.lifted,button.dropHere')){
  if(el!==source)el.classList.remove('lifted');
  if(el!==aim)el.classList.remove('dropHere')
 }
 source.classList.add('lifted');aim?.classList.add('dropHere');
 const hint=full?'배치 한도 '+me.level+'명':other?names[other.id]+' ↔ 자리 바꾸기':to==null?'':to<28?'여기에 배치':'대기석으로';
 const label=d.ghost.lastChild;
 if(label.textContent!==hint)label.textContent=hint;
 d.ghost.classList.toggle('blocked',full);
 // Keep the piece above a fingertip. The tile under the finger is still the target.
 const stage=$('#stage').getBoundingClientRect();
 d.ghost.style.transform='translate('+(d.x-stage.left-d.size/2)+'px,'+(d.y-stage.top-d.size*(d.touch?1.15:.5))+'px)'
}
// Figures are taller than their tile. A head or nameplate over an empty tile or a gap still grabs its piece.
function grabbedSlot(e){
 const tile=e.target.closest('button[data-slot]');
 if(tile&&me.units[+tile.dataset.slot])return +tile.dataset.slot;
 if(!e.target.closest('#stage')||e.target.closest('button:not([data-slot]):not(.enemy)'))return -1;
 const within=(el,side,top)=>{
  if(!el)return false;
  const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  return x>=side&&x<=1-side&&y>=top&&y<=1
 };
 const pieces=[...board.querySelectorAll('button[data-slot][data-peek]')].reverse(); // Lower rows are painted in front.
 const hit=pieces.find(b=>within(b.querySelector('.unit>em'),0,0))||pieces.find(b=>within(b.querySelector('.sculptor'),.24,.08));
 return hit?+hit.dataset.slot:-1
}
board.addEventListener('pointerdown',e=>{
 if(carry||drag||!e.isPrimary||e.button!==0)return;
 const from=grabbedSlot(e),u=me.units[from];
 if(!u)return;
 const d={pointer:e.pointerId,touch:e.pointerType==='touch',round,from,id:u.id,star:u.star,to:null,x:e.clientX,y:e.clientY};
 if(canCarry(d))carry=d
});
board.addEventListener('pointermove',e=>{
 const d=carry;
 if(!d||d.pointer!==e.pointerId)return;
 if(!canCarry(d))return stopCarry();
 if(!d.ghost){
  // A slightly shaky tap must stay a tap.
  if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<(d.touch?9:5))return;
  liftUnit(d)
 }
 d.x=e.clientX;d.y=e.clientY;
 aimUnit()
});
window.addEventListener('pointerup',e=>{
 const d=carry;
 if(!d||d.pointer!==e.pointerId)return;
 if(d.ghost){d.x=e.clientX;d.y=e.clientY;aimUnit();dropped=e.timeStamp;ignoreClick=Infinity;queueMicrotask(()=>{ignoreClick=performance.now()+80})} // counted from the end of this drop, however long a slow tablet takes to draw it
 const ready=carry===d&&d.ghost&&d.to!=null;
 stopCarry();
 if(!ready)return;
 const before=me.units;
 clear();selected=d.from;move(d.to);
 // move() explains a refusal and leaves the piece selected. A failed drop should not.
 if(me.units===before){clear();draw()}
});
window.addEventListener('pointercancel',e=>{if(e.pointerId===carry?.pointer)stopCarry()});
// The browser must not start its own text or picture drag, or scroll away from a held piece.
board.addEventListener('dragstart',e=>{if(e.target.nodeType!==1||!e.target.closest('dialog'))e.preventDefault()});
board.addEventListener('touchmove',e=>{if(carry&&e.cancelable)e.preventDefault()},{passive:false});
// A touch is first captured by the tile itself. Losing that one is part of a normal lift.
board.addEventListener('lostpointercapture',e=>{if(e.target===board&&e.pointerId===carry?.pointer)stopCarry()});
// Releasing a drag can also produce a click. It must not select the piece underneath.
// A slow tablet may deliver that click late, but it still carries the moment of the release.
window.addEventListener('click',e=>{
 if(e.detail&&(performance.now()<ignoreClick||Math.abs(e.timeStamp-dropped)<80)){ignoreClick=0;dropped=-1e9;e.stopPropagation();e.preventDefault()}
},true);
board.addEventListener('contextmenu',e=>{if(carry||e.pointerType==='touch'&&e.target.closest('[data-slot][data-peek]'))e.preventDefault()});
window.addEventListener('blur',stopCarry);
window.addEventListener('pagehide',stopCarry);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopCarry()});
const orderPending=i=>[...channel.orders].some(o=>o.shop===shop&&o.i===i);
const spendable=()=>paint-[...channel.orders].reduce((sum,o)=>sum+cost(o.id),0);
function showOrders(){
 for(const btn of board.querySelectorAll('#dock [data-buy]')){
  const i=+btn.dataset.buy,waiting=orderPending(i);
  btn.disabled=waiting;
  btn.setAttribute('aria-busy',String(waiting));
  const title=btn.querySelector('b');if(title)title.textContent=waiting?'구매 중…':names[shop[i]]
 }
}
function replaceSold(i){
 const left=stock(),id=shop[i];
 if(id==null)return;
 left[id]=0;
 const alt=drawArtist(shopPool(cost(id)-1,left),left);
 if(alt==null)return say('이 등급의 카드가 모두 소진됐어요. 물감은 그대로예요.');
 shop[i]=alt;
 draw('마지막 장이 팔려 같은 등급 카드로 교체했어요. 물감은 그대로예요.')
}
async function buy(i){
 const id=shop[i],link=channel;
 if(id==null||quest.completed.has(id)||orderPending(i)||me.ended)return;
 if(stock()[id]<=0)return replaceSold(i);
 if(spendable()<cost(id))return say('물감이 부족해요');
 const order={shop,i,id};
 link.orders.add(order);showOrders();
 try{
  await sync(false,id,ok=>{
   if(me.ended)return;
   if(!ok)return order.shop===shop?replaceSold(i):say('마지막 장을 다른 참가자가 구입했어요.');
   if(quest.completed.has(id))return;
   if(paint<cost(id))return say('물감이 부족해요');
   const msg=receive(id,order);
   if(!msg)return say('대기석이 가득 찼어요');
   // A reroll or the next round can replace the shop while the claim is in flight.
   paint-=cost(id);order.shop[i]=null;clear();draw(msg)
  })
 }finally{
  link.orders.delete(order);
  if(channel===link&&!board.hidden){
   showOrders();
   if(!link.waiting&&!link.solo)sync()
  }
 }
}
let crowned={}; // The artist that has just earned the third star.
function receive(id,purchase=null){
 const a=me.units,slot=a.indexOf(null,28);
 if(slot<0&&a.filter(u=>u?.id===id&&u.star===1).length<2)return '';
 a[slot<0?37:slot]=unit(id);
 let msg=names[id]+' · 대기석에 추가했어요',top=0;
 for(let star=1;star<=2;star++){
 const ids=a.map((u,j)=>u?.id===id&&u.star===star?j:-1).filter(j=>j>=0);
 if(ids.length<3)break;
 const first=a[ids[0]];top=++first.star;for(const j of ids.slice(1,3)){Studio.transfer(quest.gear,a[j],first);if(a[j].seal)first.seal=true;a[j]=null}
 msg=names[id]+' ★'.repeat(1)+' '+first.star+'레벨 합성 완료'+(battle||channel.starting?' · 다음 전투부터 적용':'')
 }
 a.length=37;
 if(top)sfx('star'+top);
 if(top===3)crowned={unit:a.find(u=>u?.id===id&&u.star===3),at:performance.now()};
 if(a.some(u=>u?.id===id&&u.star===3)&&!quest.completed.has(id)){
  quest.completed.add(id);
  quest.queue=quest.queue.filter(k=>k!==id);
  // Replace remaining copies immediately, including a roll made during a purchase.
  const left=stock();
  shop.forEach((k,i)=>{
   if(k!==id||purchase?.shop===shop&&purchase.i===i)return;
   const next=drawArtist(shopPool(cost(id)-1,left),left);
   shop[i]=next;
   if(next!=null)left[next]--;
  })
 }
 if(selected>=0&&!a[selected])clear();
 return msg
}
// Row widths of the slanted board. Each side is one straight line in perspective; row heights are in size.css.
const rowWidth=[.72,.7546,.7929,.8352,.8821,.934,.9914,1.055];
function draw(msg){
 const pending=temporarySlots();
 const news=unlock();if(news)msg=news;
 if(!battle&&!me.ended&&!channel.starting)msg=transformItems()||msg;
 $('#refill').textContent='해금 '+quest.open.size+'/'+locks.length+' · 수입 +'+income(paint);
 const all=players(),p=all[view],// Scouting shows only the other player, across from me as in the real fight. My own pieces stay on my board.
  enemy=battle?.rival??channel.opponent??(view?p:opponent(all)),revealed=!!(battle||channel.opponent||view||enemy.monster),guests=revealed?enemy.units:Array(37).fill(null),a=view?Array(37).fill(null):channel.locked?[...channel.locked.units.slice(0,28),...me.units.slice(28)]:me.units,active=a.slice(0,28).filter(Boolean);
 if(selected>=0&&!a[selected])selected=-1; // Nothing there any more.
 const seals=gear===sealTool?pact(active):null;
 const pulling=gear===kits.tongs.gear;
 const highlight=u=>pulling?u?.items?.length:seals&&u&&(u.seal||(seals.ready&&seals.marked.size<me.seals&&canSeal(u.id)&&!seals.marked.has(u.id)));
 const away=guests.slice(0,28).filter(Boolean),host=channel.locked&&!view?{...me,units:a}:me;
 // Above the heads: my pieces and, once shown, theirs.
 const above=(u,i,other)=>{
  if(battle||i>=28)return '';
  const s=other?stats(u,away,enemy,i,enemy.paint):stats(u,active,host,i,paint);
  return vitals(u,s,other?'':gained(u,s))
 };
 // Artists of cost 4 and 5 with three stars stand larger, over a ring of light (size.css).
 const grand=u=>u.star===3&&cost(u.id)>3;
 const aura=u=>{
  const age=u===crowned.unit?performance.now()-crowned.at:9999;
  return '<span class="aura'+(age<1400?' crowned" style="--age:-'+Math.round(age)+'ms':'')+'" aria-hidden="true"><b><i></i></b></span>'
 };
 const slot=(u,i,other=false)=>u?.monster?'<button class="enemy'+(u.boss?' boss':'')+'" disabled aria-label="먹물 괴물"><span class="unit">'+monsterArt(u.boss||round===2&&i===9||round===5&&i===10)+'</span>'+above(u,i,true)+'</button>':'<button '+(u?'data-peek="'+u.id+'" data-star="'+u.star+'" '+(grand(u)?'data-grand="'+cost(u.id)+'" ':''):'')+'aria-label="'+(u?names[u.id]+(u.seal?' · 화해의 징표':''):i<28?'배치':'대기석')+'" class="'+(other?'enemy':selected===i?view?'on':'on picked':(i<28||pulling)&&highlight(u)?'canSeal':'')+'" '+(other||view?'aria-disabled="true" data-at="'+i+'"':'data-slot="'+i+'"')+'>'+(u?'<span class="unit">'+art(u.id)+(u.seal?sealBadge():'')+'<em><span>'+names[u.id]+'</span>★'+u.star+'</em>'+(i<28?'':wornLine(u))+'</span>'+(grand(u)?aura(u):'')+above(u,i,other):'')+'</button>';
 const field=$('#field');
 if(!battle&&!view&&!channel.starting&&active.length<me.level)field.dataset.vacancy=active.length+'/'+me.level;
 else delete field.dataset.vacancy;
 if(!battle)$('#field').innerHTML=list(8,r=>'<div class="row" style="--shift:'+(r%2?1:-1)+';--s:'+rowWidth[r]+'">'+list(7,c=>r<4?slot(guests[27-r*7-c],27-r*7-c,true):slot(a[(r-4)*7+c],(r-4)*7+c)).join('')+'</div>').join('');
 if(!battle){
  markBalance(field,a,guests);
  const warning=!view&&active.some(u=>u.temporary);
  if(warning){
   for(const [i,u] of a.entries())if(u?.temporary)field.querySelector('[data-slot="'+i+'"]').classList.add('temporary');
   const sales=pending.length-a.slice(28).filter(u=>!u).length;
   field.dataset.vacancy=!pending.length?'특별전 · 빈 전장 칸에 배치됨':sales>0?'빨간 칸 정리 · 시간 종료 시 대기석 무작위 '+sales+'명 자동 판매':'빨간 칸 → 대기석 이동'
  }
  field.classList.toggle('overLimit',!!warning);
  prepClock.lastChild.dataset.slots=field.dataset.vacancy||'';
  field.append(prepClock)
 }
 $('#bench').innerHTML=a.slice(28).map((u,i)=>slot(u,i+28)).join('');
 $('#rival').innerHTML=guests.slice(28).map((u,i)=>slot(u,i+28,true)).join('');
 $('#people').classList.toggle('crowd',all.length>4);
 $('#people').innerHTML='<h3>참가자</h3>'+all.map((q,i)=>'<button data-person="'+i+'" class="'+(i===view?'on':'')+'"><img alt=""><span></span></button>').join('')+'<small>캐릭터를 눌러 관전</small>';
 const foe=battle?.rival??channel.opponent??opponent(all,me),fighting=!!(battle||channel.opponent);
 all.forEach((q,i)=>{
  const btn=$('#people [data-person="'+i+'"]'),s=btn.querySelector('span'),sub=document.createElement('small');
  showCurator(btn.querySelector('img'),q.pic);
  s.textContent=q.name;btn.disabled=!living(q);
  const here=q===me&&me.life>0||living(q),level=document.createElement('i');
  sub.textContent=here?'♥ '+q.life:'탈락';if(here){level.textContent=' · Lv.'+q.level;sub.append(level);btn.dataset.level=q.level}s.append(sub);btn.title=q.name+(here?' · 레벨 '+q.level:'')+' · 눌러서 전투판 보기';
  if(q!==me&&living(q)&&q.seat&&q.seat===foe.seat){
   btn.classList.add('foe');btn.dataset.foe=fighting?'⚔ 대전':'⚔ 다음';
   btn.title=(fighting?'대전 중':'다음 상대')+' · '+q.name;btn.setAttribute('aria-label',btn.title+' · 눌러서 전투판 보기')
  }
 });
 tools(battle?.formation??(view?p.units.slice(0,28).filter(Boolean):active),p.units);
 updateDadaAction();
 $('#sell').disabled=!!view||selected<0;$('#refill').disabled=!!view;
 const loseWorks=!view&&selected>=0&&Dada.lastCopy(a,selected)&&quest.dada.records.length>0;
 const sale=$('#sell');
 sale.classList.toggle('lastDuchamp',loseWorks);
 sale.textContent=selected<0?'선택 후 판매':'판매 +'+resale(a[selected]);
 sale.title=loseWorks?'마지막 뒤샹을 팔면 작품과 퀴즈 기록이 사라져요.':'';
 if(loseWorks){
  const warning=document.createElement('small');
  warning.textContent=(quest.dada.collection.length?'작품 '+quest.dada.collection.length+'점과 ':'')+'기록 삭제';
  sale.append(warning)
 }
 $('#dock').innerHTML=view?'<div style="grid-column:1/-1;align-self:center">관전 중 · <b></b>의 전투판이에요<button class="gold" data-person="0" style="display:block;width:25%;margin:1cqw auto">내 전투판으로</button></div>':
 levelPanel()+(dadaQuiz()||shop.map((id,i)=>id==null?'<button disabled>'+(id===null?'구매 완료':'품절')+'</button>':shopCard(id,i)).join(''))+'<div class="col"><b>🎨 물감 '+paint+'</b>배치 '+active.length+' / '+me.level+'<button class="gold" id="roll">새로고침 · 2</button></div>';
 $('#library').textContent='덱 도감 · '+label(p.round||round);refreshRoad();
 if(!view){
 if(channel.orders.size)showOrders();
 if(quest.free)$('#roll').textContent='무료 새로고침 ×'+quest.free;
 $('#xp').disabled=me.level===10||round===1;
 $('#xp').textContent=round===1?'종료 후 Lv.2':me.level===10?'최고 레벨':'XP +4 · 물감 4';
 $('#prob').onclick=showOdds;
 $('#shopOdds').onclick=showOdds;
 }
 if(view)$('#dock b').textContent=p.name;
 meter(me,enemy,revealed?0:all.indexOf(enemy));if(msg)say(msg);
 offerChoice();if(looking)showCard();
 if(!battle&&!me.ended){
  promptRewards();
  if(unveiled.length)setTimeout(unveil,150)
 }
}
board.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(battle&&d.person!=null){
 const target=players()[+d.person],q=+d.person===battle.rivalIndex?battle.rival:target,g=+d.person?q.units.slice(0,28).filter(Boolean):battle.formation;
 page('<small>전투 중 · 편성 보기</small><h2 id="scout"></h2><p>Lv. '+q.level+' · 물감 '+(q===me?paint:q.paint)+'</p><h4>출전 미술가</h4>'+g.map(u=>names[u.id]+' ★'+u.star+(u.seal?' (징표)':'')).join(' · ')+(pact(g).marked.size?allianceSummary(g):'')+'<h4>예술적 영감</h4>'+(inspirations(q).map(i=>giftsList[i].join(' · ')).join('<br>')||'없음'));
 $('#scout').textContent=q.name;return
 }
 if(d.person!=null)return scoutBoard(+d.person);
 if(view)return;
 if(d.item!=null&&e.detail===0)return selectItem(+d.item);
 if(d.tool&&e.detail===0)return selectKit(d.tool);
 if(d.studio!=null)return workAction(d);
 if(battle&&(d.gear!=null||+d.slot<28))return;
 if(d.slot!=null)return tapSlot(+d.slot);
 if(d.gear!=null){
  const active=gear===+d.gear;
  clear();if(!active)gear=+d.gear;
  if(gear!==sealTool)return draw();
  const s=pact(me.units);
  return draw(!s.ready?'세잔·고갱·고흐 중 두 명이 있어야 징표가 활성화돼요':s.marked.size===me.seals?'징표를 받은 화가를 누르면 회수해요':'빛나는 아군을 누르면 징표를 주거나 회수해요')
 }
 if(d.answer!=null)return giveAnswer(b);
 if(d.showShop!=null){marked=null;quest.dada.folded=true;clear();draw();guardShop();return}
 if(b.id==='dadaAction'){
  if(b.dataset.resume==='yes'){quest.dada.folded=false;clear();draw();return}
  return collectionPage()
 }
 if(d.buy!=null){
  if(e.detail>1&&performance.now()<guardUntil||performance.now()<shopBack+250)return;
  return buy(+d.buy)
 }
 switch(b.id){
 case 'roll':if(quest.free)quest.free--;else if(spendable()>=2)paint-=2;else return say('물감이 부족해요');if(me.level<=4)quest.rolls++;if($('#dadaQuiz')){marked=null;quest.dada.folded=true}shop=roll();sfx('roll');break;
 case 'xp':if(me.level===10)return say('최고 레벨입니다');if(spendable()<4)return say('물감이 부족해요');paint-=4;gain(4);sfx('xp');break;
 case 'sell':{
  const sold=me.units[selected];
  if(!sold||battle&&selected<28)return;
  if(me.units.filter(Boolean).length===1)return say('자동 출전을 위해 다른 화가를 먼저 구매하세요.');
  const lost=sellUnit(selected);
  clear();draw(lost?'마지막 뒤샹 판매 · 작품과 퀴즈 기록 초기화':sold.seal?'판매 완료 · 징표 회수':'');sync();return
 }
 case 'refill':return ledger();
 default:return
 }
 clear();draw()
});
})();
