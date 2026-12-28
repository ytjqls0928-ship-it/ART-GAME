const animals=['곰','다람쥐','고슴도치','사슴','호랑이','두루미','사자','고양이','부엉이','토끼','여우'];
const picker=$('#picker'), choices=$('#choices'), confirmBtn=$('#confirm');
let chosen=7, nickname='';
function showCurator(img,id,large=false){
 const file=String(id).padStart(2,'0');
 const thumb='photos/thumbs/'+file+'.webp',original='photos/'+file+'.png';
 img.alt=animals[id];
 img.classList.remove('ready');
 img.onload=()=>img.classList.add('ready');
 const fallback=[original,thumb+'?retry=1'];
 img.onerror=()=>{if(fallback.length)img.src=fallback.shift()};
 img.src=thumb;
 if(large){
  // A delayed full-size portrait must not replace a newer selection.
  const full=new Image();
  full.onload=()=>{
   if(chosen!==id)return;
   img.onerror=()=>{img.onerror=null;img.src=thumb};
   img.src=original
  };
  full.src=original
 }
}
function select(id){
 chosen=id;
 showCurator($('#portrait'),id,true);
 $('#name').textContent='✦　'+animals[id]+'　✦';
 for(const btn of choices.children)btn.setAttribute('aria-pressed',btn.dataset.id==id);
}
for(const id of [7,8,9,10,0,1,2,3,4,5,6]){
 const btn=document.createElement('button');
 btn.dataset.id=id;btn.title=animals[id];
 btn.setAttribute('aria-label',animals[id]);
 const img=new Image(),label=document.createElement('span');
 label.textContent=animals[id];label.setAttribute('aria-hidden','true');
 btn.append(img,label);showCurator(img,id);
 btn.onclick=()=>select(id);
 choices.append(btn);
}
function displayPicker(done){
 choices.hidden=done;
 $('#heading').textContent=done?nickname+'님의 큐레이터':'나의 큐레이터 선택';
 confirmBtn.textContent=done?'캐릭터 변경':'선택 완료';
 select(chosen);
 (done?confirmBtn:choices.querySelector('[aria-pressed=true]')).focus({preventScroll:true});
 window.scrollTo(0,0);
}

async function classroom(action,data={}){
 // Older Samsung Internet releases support AbortController but lack AbortSignal.timeout.
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),12000);
 try{
  const res=await fetch('/api/mitochess/student/'+action,{
   method:'POST',headers:{'Content-Type':'application/json','X-Mito-Class':'1'},
   body:JSON.stringify(data),signal:controller.signal
  });
  const out=await res.json().catch(()=>null);
  if(!res.ok)throw Object.assign(Error(out?.error||'수업 서버 응답 오류 ('+res.status+'). 잠시 후 다시 시도해 주세요.'),{status:res.status});
  if(!out||action==='login'&&!out.nick)throw Object.assign(Error('수업 서버의 응답을 확인할 수 없어요. 브라우저에서 수업 링크를 다시 열어 주세요.'),{status:res.status});
  return out
 }catch(err){
  if(controller.signal.aborted)throw Object.assign(Error('수업 서버 응답이 12초 이상 걸렸어요. 잠시 후 다시 시도해 주세요.'),{status:408});
  throw err
 }finally{clearTimeout(timer)}
}
function loginError(text){
 $('#authError').hidden=!text;$('#authError').textContent=text
}
function expired(text){
 for(const el of document.querySelectorAll('dialog[open]'))el.close();
 hall.hidden=picker.hidden=true;chosen=7;saved=null;nickname='';
 $('#exit').textContent='시작 화면으로';show(true);loginError(text)
}
form.onsubmit=async e=>{
 e.preventDefault();
 const [number,name,nick,code]=Array.from(form.querySelectorAll('input'),n=>n.value.trim());
 const button=form.querySelector('button');button.disabled=true;loginError('');
 try{
  const reply=await classroom('login',{number,name,nick,code});
  if($('#panel').hidden)return;
  nickname=reply.nick;form.reset();$('#panel').hidden=true;picker.hidden=false;displayPicker(false)
 }catch(err){loginError(err.status?err.message:!navigator.onLine?'인터넷 연결이 끊겼어요. Wi-Fi를 확인해 주세요.':'연결에 실패했어요. Wi-Fi를 확인하고 계속되면 최신 Chrome에서 열어 주세요.')}
 finally{button.disabled=false}
};
const pigmentTiers=[
 ['번트 시에나','#97452c'],['옐로 오커','#cd921b'],['샙그린','#49762b'],['코발트 블루','#215db9'],
 ['울트라마린','#3628ac'],['미네랄 바이올렛','#803d98'],['카민','#bd1640'],['골드','#efb827']
];
function accountBadge(level){
 const step=Math.min(level-1,pigmentTiers.length*3-1);
 const [name,color]=pigmentTiers[Math.floor(step/3)];
 return {label:name+' '+['Ⅲ','Ⅱ','Ⅰ'][step%3],color}
}
async function loadRanks(open=false){
 try{
  const {month,rows,accountLevel,xp}=await classroom('ranks');
  if(hall.hidden)return;
  const {label,color}=accountBadge(accountLevel);
  const remaining=10-xp%100/10;
  const tier=$('#tier'),record=$('#record'),badge=document.createElement('strong');
  tier.textContent='Lv. '+accountLevel;
  badge.textContent=label;
  badge.style.setProperty('--pigment',color);
  record.replaceChildren(badge,'다음 레벨까지 '+remaining+'승');
  const top=rows.filter(r=>r.place).slice(0,4);
  $('#podium').replaceChildren(...top.map(row=>{
   const place=document.createElement('em');
   place.textContent=row.place+'위 '+row.nick;
   return place
  }));
  if(!open)return;
  $('#monthTitle').textContent=month+' 우리 반 랭크';
  const progress=document.createElement('p');progress.textContent='내 계정 레벨 '+accountLevel+' · '+label+' · 누적 '+xp+' XP · 다음 레벨까지 '+remaining+'승';
  const list=$('#leaderList');list.replaceChildren();
  list.append(progress);
  if(!rows.length)list.append('이번 달 첫 도전을 기다려요.');
  else{
   const table=document.createElement('table');
   for(const [i,r] of [null,...rows].entries()){
    const tr=table.insertRow();
    if(r?.mine)tr.className='mine';
    for(const v of i?[r.place?r.place+'위':'—',r.nick+(r.mine?' (나)':''),r.best+'승',r.wins+'/'+r.n,(100*r.wins/r.n).toFixed(1)+'%']:['순위','별명','최고','승/전투','승률'])tr.insertCell().textContent=v
   }
   list.append(table)
  }
  $('#leaders').showModal()
 }catch(err){
  if(hall.hidden)return;
  if(err.status===401)expired(err.message);else $('#record').textContent='서버 연결을 확인하세요'
 }
}
$('#podium').onclick=$('#ranking').onclick=()=>loadRanks(true);
$('#closeLeaders').onclick=()=>$('#leaders').close();
setInterval(()=>{if(!hall.hidden)loadRanks()},15000);
const hall=$('#hall'),rules=$('#rules');
let saved=null;
function openHall(){
 saved=chosen;
 picker.hidden=true;
 showCurator($('#animal'),chosen);
 $('#user').textContent=nickname;
 $('#user').title=nickname;
 $('#tier').textContent='Lv. …';
 $('#record').textContent='레벨 확인 중';
 hall.hidden=false;loadRanks();
 $('#avatar').focus({preventScroll:true});
}
confirmBtn.onclick=openHall;
$('#avatar').onclick=()=>{
 hall.hidden=true;picker.hidden=false;$('#exit').textContent='변경 취소';displayPicker(false);
};
function leave(){
 if(nickname)classroom('logout').catch(()=>{});loginError('');
 saved=null;hall.hidden=true;picker.hidden=true;nickname='';chosen=7;
 $('#exit').textContent='시작 화면으로';show(false);
}
$('#exit').onclick=()=>{if(saved===null)return leave();select(saved);openHall()};
$('#leave').onclick=leave;
$('#help').onclick=()=>{rules.showModal();rules.scrollTop=0};
$('#closeRules').onclick=()=>rules.close();
onkeydown=e=>{if(e.key==='Escape'&&!rules.open&&!picker.hidden)$('#exit').click()};

function exhibit(){
 const wall=$('#exhibits');wall.replaceChildren();
 for(const painter of Atelier.painters.filter(p=>!p.retired&&p.tags[0]===$('#movement').value)){
  const card=document.createElement('article'),name=document.createElement('strong'),note=document.createElement('p');
  name.textContent=painter.name;note.textContent=painter.note;
  card.append(name,note);wall.append(card)
 }
 wall.scrollTop=0
}
$('#visit').onclick=()=>{
 const menu=$('#movement');
 if(!menu.length)for(const tag of new Set(Atelier.painters.filter(p=>!p.retired).map(p=>p.tags[0])))menu.add(new Option(tag,tag));
 exhibit();$('#collection').showModal()
};
$('#movement').onchange=exhibit;
$('#closeCollection').onclick=()=>$('#collection').close();

// The atlas reads the live rules, so new artists, roles and portraits appear by themselves.
const atlasOrder=['르네상스','바로크','로코코','신고전주의','낭만주의','사실주의','인상주의','신인상주의','후기인상주의','야수주의','입체주의','즉흥','차가움','다다이즘','초현실주의','팝아트','예술후원가'];
const atlasDecks={르네상스:'대리석의 제왕',바로크:'빛과 그림자',로코코:'황금빛 정원'};
function atlasSection(t){
 const A=Atelier,make=(tag,text)=>{const el=document.createElement(tag);if(text)el.textContent=text;return el};
 const box=make('article'),title=make('h3',t),row=make('div'),note=make('p');
 title.append(make('small',A.effects[t][0]+' · '+A.thresholds(t).map(n=>A.measure(t,n)).join(' / ')));
 row.className='artists';note.className='note';note.hidden=true;note.setAttribute('aria-live','polite');
 for(const id of [...A.members(t)].sort((a,b)=>A.cost(a)-A.cost(b))){
  const p=A.painters[id],btn=make('button');
  btn.innerHTML=portraitOf(id);
  btn.append(p.name,make('small',p.role+' · '+p.c+'코'));
  btn.setAttribute('aria-expanded',false);
  btn.onclick=()=>{
   const open=btn.getAttribute('aria-expanded')==='true';
   for(const b of row.children)b.setAttribute('aria-expanded',false);
   btn.setAttribute('aria-expanded',!open);
   note.hidden=open;note.textContent=p.name+' · '+p.note
  };
  row.append(btn)
 }
 box.append(title,row,note);
 const deck=A.builds.find(([name])=>name===(atlasDecks[t]||t));
 if(deck){
  const more=make('details');
  more.append(make('summary','추천 덱 8명'+(deck[0]===t?'':' · '+deck[0])),deck[1].map(id=>A.names[id]+'('+A.painters[id].role+')').join(', '));
  box.append(more)
 }
 return box
}
$('#atlasOpen').onclick=()=>{
 const list=$('#atlasList'),nav=$('#atlasNav');
 if(!list.children.length)for(const t of [...atlasOrder,...[...Atelier.schools].filter(t=>!atlasOrder.includes(t))]){
  const box=atlasSection(t),jump=document.createElement('button');
  jump.textContent=t;jump.onclick=()=>{list.scrollTop=box.offsetTop};
  list.append(box);nav.append(jump)
 }
 $('#atlas').showModal();list.scrollTop=nav.scrollLeft=0
};
$('#closeAtlas').onclick=()=>$('#atlas').close();
