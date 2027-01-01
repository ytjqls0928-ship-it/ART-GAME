// The board owns the inventory and round number. These rules work on the same
// state in shared practice, solo play and the self-contained offline build.
const Dream=(()=>{
 const styles={
  shift:{name:'데페이즈망',type:'장비 변환',art:'익숙한 사물을 낯선 맥락에 배치해요.',rule:'선택 즉시, 이후 매 라운드 전장과 보관함의 일반 장비가 무작위로 바뀌어요. 대기석에 장착한 장비는 그대로예요.'},
  copy:{name:'데칼코마니',type:'화가 복제',art:'물감을 누른 뒤 떼어 우연한 무늬를 얻어요.',rule:'매 스테이지 6라운드 특별전에서 고른 화가를 1성으로 한 장 더 받아요. 장비는 한 개예요.'},
  auto:{name:'자동기술법',type:'환영 소환',art:'의식의 통제를 내려놓고 손이 가는 대로 그려요.',rule:'전투 시작 시 앞줄에 공격하지 않는 환영 하나를 그려요. 가까운 적을 최대 4초간 유인해요.'}
 };
 const gearNames=['붓','방패','이젤'];
 const gearEffects=['공격력 +10','체력 +50','공격력 +5 · 체력 +25'];
 function status(units){
  const field=units.slice(0,28).filter(u=>u&&!u.monster&&Atelier.painters[u.id]?.tags.includes('초현실주의'));
  const n=new Set(field.map(u=>u.id)).size;
  const stars=new Set(field.filter(u=>u.star>=2).map(u=>u.id)).size;
  return {n,stars,active:n>=3,ready:n>=3&&stars>=2}
 }
 function change(owner,quest,round,random=Math.random){
  if(owner.technique!=='shift'||quest.transformed===round||!status(owner.units).active)return false;
  if(quest.gear.length===Studio.all.length){
   quest.gear=Studio.shift(quest.gear,owner.units,random);
   quest.transformed=round;return true
  }
  // Subtract every equipped copy from totals, then keep benched gear and
  // transform field and bag copies once each. Special seals never enter the pool.
  const bag=quest.gear.slice(),next=gearNames.map(()=>0);
  const roll=old=>{
   const r=Math.floor(random()*(gearNames.length-1)),id=r>=old?r+1:r;
   next[id]++;return id
  };
  for(const [slot,u] of owner.units.entries()){
   if(!u||!gearNames[u.gear])continue;
   bag[u.gear]--;
   if(slot>=28)next[u.gear]++;
   else u.gear=roll(u.gear)
  }
  bag.forEach((n,i)=>{for(let j=0;j<n;j++)roll(i)});
  quest.gear=next;quest.transformed=round;
  return true
 }
 function exhibition(round,left,random=Math.random){
  const pool=Atelier.painters.flatMap((p,id)=>left[id]>0&&p.c<=Math.min(5,1+round/6)&&!exclusions.includes(id)?[id]:[]);
  const offers=[];
  while(offers.length<4&&pool.length){
   const [id]=pool.splice(Math.floor(random()*pool.length),1);
   offers.push({id,gear:Studio.prize(round,offers.map(o=>o.gear),random),taken:false})
  }
  return {round,offers}
 }
 // Keep locked artists out of the communal exhibition, even if one player has unlocked one.
 const exclusions=[24,6,27,28,29,30,42,47,51,3];
 // Special-round question bank. The three choices are shuffled for each game.
 // Each row contains the question, the correct answer and two alternatives.
 const questions=[
  ["늘어진 시계가 등장하는 〈기억의 지속〉을 그린 화가는?","달리","고흐","모네"],
  ["의식적인 통제를 내려놓고 손이 움직이는 대로 그리는 기법은?","자동기술법","점묘법","원근법"],
  ["물감을 바른 면을 눌렀다가 떼어 우연한 무늬를 얻는 기법은?","데칼코마니","프로타주","콜라주"],
  ["익숙한 물건을 낯선 곳에 놓아 새롭게 보이게 하는 기법은?","데페이즈망","원근법","점묘법"],
  ["나뭇결 위에 종이를 놓고 연필로 문질러 무늬를 얻는 기법은?","프로타주","데칼코마니","모자이크"],
  ["〈피레네의 성〉에서 거대한 바위를 공중에 띄운 화가는?","마그리트","피카소","뒤샹"],
  ["자동기술법으로 자유로운 선을 탐구한 초현실주의 화가는?","마송","다비드","쇠라"],
  ["프로타주를 활용해 다양한 질감을 탐구한 초현실주의 화가는?","에른스트","도나텔로","몬드리안"],
  ["별과 새를 닮은 기호를 그린 스페인 초현실주의 화가는?","미로","마네","카라바조"],
  ["달리와 마그리트가 꿈과 무의식을 탐구한 미술 사조는?","초현실주의","사실주의","바로크"],
  ["작은 색점을 나란히 찍은 쇠라와 시냐크의 사조는?","신인상주의","인상주의","후기인상주의"],
  ["세잔, 고갱, 고흐를 함께 묶는 미술 사조는?","후기인상주의","야수주의","신인상주의"],
  ["빛에 따라 달라지는 수면을 〈수련〉에 그린 화가는?","모네","미로","마네"],
  ["피카소와 브라크가 여러 시점을 한 화면에 담은 사조는?","입체주의","로코코","르네상스"],
  ["마티스와 드랭이 강렬한 색을 자유롭게 사용한 사조는?","야수주의","사실주의","신고전주의"],
  ["기성품을 작품으로 제시한 뒤샹의 방식은?","레디메이드","점묘법","명암대조"],
  ["바로크 회화에서 강한 빛과 어둠의 대비로 유명한 화가는?","카라바조","모네","마티스"],
  ["미켈란젤로의 조각 〈다비드〉에 사용한 재료는?","대리석","청동","나무"],
  ["〈아테네 학당〉의 공간에 깊이감을 준 표현 방법은?","선원근법","자동기술법","점묘법"],
  ["쿠르베가 노동자의 일상을 그려 보여 준 사조는?","사실주의","야수주의","입체주의"],
  ["수평선과 수직선으로 화면을 나눈 추상 화가는?","몬드리안","르누아르","고갱"],
  ["〈그네〉에서 화려하고 우아한 로코코 양식을 보여 준 화가는?","프라고나르","다빈치","피사로"],
  ["〈민중을 이끄는 자유의 여신〉을 그린 낭만주의 화가는?","들라크루아","뒤샹","마그리트"],
  ["자크 루이 다비드의 〈호라티우스 형제의 맹세〉에 해당하는 사조는?","신고전주의","인상주의","야수주의"]
 ];
 function shuffle(values,random){
  for(let end=values.length-1;end>0;end--){
   const i=Math.floor(random()*(end+1));
   [values[i],values[end]]=[values[end],values[i]]
  }
  return values
 }
 function quizOrder(random=Math.random){return shuffle(questions.map((_,i)=>i),random)}
 function soloStart(show,question,now,random=Math.random){
  const order=shuffle([0,1,2],random);
  Object.assign(show,{question,order,phase:'question',until:now+15000})
 }
 function soloAnswer(show,answer,now,bots,random=Math.random){
  if(show.phase!=='question')return;
  const late=now>=show.until,elapsed=15000+now-show.until;
  // Randomize ties for incorrect answers. The speed of an incorrect tap never helps.
  const correct=!late&&show.order[answer]===0;
  const scores=[{me:true,score:late?40000:correct?elapsed:20000+random()*10000}];
  for(let i=0;i<bots;i++)scores.push({score:random()<.75?4000+random()*9000:20000+random()*10000});
  scores.sort((a,b)=>a.score-b.score);
  show.rank=scores.findIndex(x=>x.me)+1;
  show.result=late?'timeout':correct?'correct':'wrong';
  show.phase='turn';
  for(let i=1;i<show.rank;i++){
   const left=show.offers.filter(c=>!c.taken);
   left[Math.floor(random()*left.length)].taken=true
  }
 }
 return {reviewMs:3500,questions,quizOrder,soloStart,soloAnswer,styles,gearNames,gearEffects,status,change,exhibition,exclusions}
})();
