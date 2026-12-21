// One prompt per player per round. Only this player's deployed cards may activate it.
// Each answer awards a named work. The review history survives a trade.
const Dada=(()=>{
 const id=Atelier.names.indexOf('뒤샹'),trades=new Map([[3,5],[5,10]]);
 const traits=['다다이즘','반예술','레디메이드'];
 // [artist, work, prompt, answer, distractor, distractor]
 const questions=[
  ['뒤샹','샘','뒤샹이 〈샘〉으로 출품한 물건은?','소변기','자전거 바퀴','병걸이'],
  ['뒤샹','병걸이','뒤샹이 기성품을 골라 작품으로 삼은 방식은?','레디메이드','점묘법','원근법'],
  ['뒤샹','자전거 바퀴','뒤샹이 바퀴를 거꾸로 고정한 물건은?','둥근 의자','옷걸이','책상'],
  ['뒤샹','부러진 팔에 앞서','눈삽을 작품으로 선보인 다다이즘 작가는?','뒤샹','몬드리안','모네'],
  ['다빈치','모나리자','〈모나리자〉를 그린 르네상스 화가는?','다빈치','고갱','모네'],
  ['미켈란젤로','다비드','미켈란젤로가 〈다비드〉를 깎은 재료는?','대리석','청동','나무'],
  ['라파엘로','아테네 학당','〈아테네 학당〉에서 깊이를 만든 기법은?','선원근법','점묘법','콜라주'],
  ['보티첼리','비너스의 탄생','〈비너스의 탄생〉에서 비너스가 서 있는 곳은?','조개껍데기','배','바위'],
  ['도나텔로','다비드','청동 〈다비드〉로 유명한 조각가는?','도나텔로','보티첼리','뒤러'],
  ['브루넬레스키','피렌체 대성당의 돔','피렌체 대성당의 거대한 돔을 설계한 사람은?','브루넬레스키','앵그르','카라바조'],
  ['베르니니','아폴론과 다프네','베르니니의 〈아폴론과 다프네〉는 어떤 작품일까요?','조각','판화','벽화'],
  ['벨라스케스','시녀들','스페인 궁정을 그린 〈시녀들〉의 화가는?','벨라스케스','라파엘로','고흐'],
  ['카라바조','성 마태오의 소명','카라바조가 빛과 어둠을 강조한 기법은?','명암대조','색점의 혼합','좌우 대칭'],
  ['프라고나르','그네','프라고나르의 〈그네〉와 관련 깊은 사조는?','로코코','사실주의','입체주의'],
  ['다비드','호라티우스 형제의 맹세','〈호라티우스 형제의 맹세〉의 사조는?','신고전주의','야수주의','인상주의'],
  ['앵그르','그랑드 오달리스크','〈그랑드 오달리스크〉를 그린 화가는?','앵그르','쿠르베','드가'],
  ['제리코','메두사호의 뗏목','난파 사건을 다룬 〈메두사호의 뗏목〉의 화가는?','제리코','쇠라','보티첼리'],
  ['들라크루아','민중을 이끄는 자유의 여신','〈민중을 이끄는 자유의 여신〉의 사조는?','낭만주의','다다이즘','신인상주의'],
  ['밀레','이삭 줍는 여인들','밀레가 가을 들판의 여인들을 그린 작품의 주제는?','이삭 줍기','무용 연습','배 만들기'],
  ['쿠르베','돌 깨는 사람들','노동자의 삶을 그린 〈돌 깨는 사람들〉의 사조는?','사실주의','입체주의','바로크'],
  ['모네','수련','연못의 빛과 물결을 담은 〈수련〉 연작의 화가는?','모네','마네','마티스'],
  ['마네','피리 부는 소년','마네가 붉은 바지의 소년과 함께 그린 악기는?','피리','바이올린','피아노'],
  ['드가','발레 수업','발레 연습실과 무용수를 즐겨 그린 화가는?','드가','고갱','뒤샹'],
  ['르누아르','물랭 드 라 갈레트의 무도회','르누아르가 물랭 드 라 갈레트에서 그린 장면은?','춤추는 사람들','산과 바다','왕의 대관식'],
  ['모리조','요람','아기를 바라보는 여성을 그린 〈요람〉의 화가는?','모리조','뒤러','브라크'],
  ['쇠라','그랑드자트섬의 일요일 오후','쇠라가 작은 색점을 나란히 찍은 기법은?','점묘법','콜라주','목판화'],
  ['시냐크','우물가의 여인들','쇠라와 시냐크를 함께 묶는 사조는?','신인상주의','르네상스','후기인상주의'],
  ['세잔','생트빅투아르산','생트빅투아르산을 여러 번 그린 화가는?','세잔','렘브란트','몬드리안'],
  ['고흐','별이 빛나는 밤','고흐의 〈별이 빛나는 밤〉과 관련 깊은 사조는?','후기인상주의','신인상주의','야수주의'],
  ['고갱','설교 후의 환영','고갱이 〈설교 후의 환영〉의 땅에 칠한 색은?','빨강','파랑','보라'],
  ['마티스','모자를 쓴 여인','〈모자를 쓴 여인〉을 그린 야수파 화가는?','마티스','고흐','고갱'],
  ['피카소','아비뇽의 처녀들','〈아비뇽의 처녀들〉을 그린 화가는?','피카소','카라바조','모네'],
  ['브라크','바이올린과 촛대','브라크와 피카소가 여러 시점을 한 화면에 담은 사조는?','입체주의','낭만주의','로코코'],
  ['칸딘스키','구성 8','음악에서 영감을 받은 〈구성 8〉의 화가는?','칸딘스키','마네','밀레'],
  ['몬드리안','브로드웨이 부기우기','몬드리안이 격자에 사용한 두 방향의 선은?','수평선과 수직선','곡선과 나선','물결과 소용돌이'],
  ['터너','비, 증기, 속도','터너가 〈비, 증기, 속도〉에 그린 교통수단은?','기차','비행기','자동차']
 ];
 function shuffle(items){
  for(let i=items.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));
   [items[i],items[j]]=[items[j],items[i]]
  }
  return items
 }
 function start(){
  return {round:0,question:null,choices:[],deck:[],answered:false,folded:false,collection:[],records:[]}
 }
 function active(formation){
  return formation.slice(0,28).some(u=>u&&!u.monster&&u.id===id)
 }
 // Shuffle lazily so players who never field Duchamp keep the normal random sequence.
 function prepare(s,round,formation){
  if(!active(formation))return false;
  if(s.round!==round){
   if(!s.round){
    // Introduce Duchamp first, then interleave Dada with the other movements.
    const queue=shuffle(questions.map((_,i)=>i).slice(4));
    const intro=shuffle([0,1,2,3]);
    for(let i=0;i<intro.length;i++)queue.splice(4*i,0,intro[i]);
    s.deck=queue
   }
   s.round=round;s.question=s.deck.shift();
   s.choices=shuffle(questions[s.question].slice(3));
   s.answered=false;s.folded=false
  }
  return !s.answered
 }
 function answer(s,round,formation,index){
  if(s.round!==round||s.answered||s.folded||!active(formation)||!Number.isInteger(index)||!s.choices[index])return;
  const q=questions[s.question],correct=s.choices[index]===q[3];
  s.answered=true;
  if(correct)s.collection.push(s.question);
  s.records.unshift({round,question:s.question,correct});
  return {correct,answer:q[3],work:q[1],artist:q[0]}
 }
 // Keep the per-round lock and unseen question deck across a sale. Rebuying
 // Duchamp can't be used to answer twice or to fish for a different prompt.
 function lastCopy(units,index){
  return units[index]?.id===id&&!units.some((u,i)=>i!==index&&u?.id===id)
 }
 function sold(s,units,soldId){
  if(soldId!==id||units.some(u=>u?.id===id))return false;
  s.collection.length=0;
  s.records.length=0;
  if(s.answered){s.question=null;s.choices=[]}
  s.folded=false;
  return true
 }
 function exchange(s,bundle){
  if(!trades.has(bundle)||s.collection.length<bundle)return 0;
  s.collection.splice(0,bundle);
  return trades.get(bundle)
 }
 return {id,trades,traits,questions,start,active,prepare,answer,exchange,lastCopy,sold}
})();
