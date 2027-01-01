// Same AI formations, perks, opponent selection and combat rolls on server and screen.
const Match=(()=>{
 function rng(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 }
 function giftsFor(bot,r,plan){
  return [7,14,20].flatMap((at,i)=>{
   if(r<at)return [];
   const cards=plan[i][3-bot.botId].flat().map(id=>Muse.cards[id]);
   const tactics=cards.filter(c=>c.kind===2);
   return [(tactics.find(c=>!['duo','mirror'].includes(c.effect.when))||tactics[0]).id]
  })
 }
 function monster(r){
  const units=Array(37).fill(null);
  for(const i of r===1?[10]:[9,11])units[i]={monster:true};
  return {name:'먹물 괴물 ×'+r,units,monster:true,gifts:[],paint:0}
 }
 // Ink monsters break in right after the duel of every fifth round. The round number does not move,
 // so the ranked server never sees them. One entry per stage: [slot, health, attack] and the spoils.
 const raids=[
  {pack:[[10,100,20],[12,100,20]],base:1,works:0,kit:0,paint:3},
  {pack:[[3,260,40],[8,140,28],[12,140,28]],base:1,works:0,kit:1,paint:4},
  {pack:[[3,440,62],[8,215,42],[12,215,42]],base:2,works:0,kit:1,paint:5},
  {pack:[[3,600,85],[8,240,58],[10,240,58],[12,240,58]],base:0,works:1,kit:1,paint:6},
  {pack:[[3,660,115],[1,225,75],[5,225,75],[9,225,75],[11,225,75]],base:1,works:1,kit:2,paint:8}
 ];
 const raidDue=r=>r%6===5;
 // Entrance, fight and pick-up together. The same length for everyone; the server allows this much extra time.
 const raidTime=14000,raidIntro=1200,raidTicks=180;
 // A long fight speeds up on screen, so the rest of the room is not kept waiting. The outcome is untouched.
 // Even the longest one, a minute of blows, ends within thirty seconds. Set every rate to 1 for normal speed.
 // Each step: [seconds on screen where it starts, speed from there on].
 const hurry=[[0,1],[12,2],[24,4]];
 const steps=hurry.map(([at,rate],i)=>({at:at*1000,rate,game:1000*hurry.slice(0,i).reduce((sum,[t,r],k)=>sum+(hurry[k+1][0]-t)*r,0)}));
 const stepAt=(key,ms)=>steps.filter(s=>ms>=s[key]).pop()||steps[0];
 const gameTime=ms=>{const s=stepAt('at',ms);return s.game+(ms-s.at)*s.rate};
 const screenTime=ms=>{const s=stepAt('game',ms);return s.at+(ms-s.game)/s.rate};
 // From the server's verdict to the walk home and back: arrival, the fight, cheering, the return. A break-in comes after it.
 const stageTime=3800;
 const fightTime=ms=>stageTime+screenTime(ms);
 function raid(r){
  const {pack}=raids[Math.ceil(r/6)-1],units=Array(37).fill(null);
  pack.forEach(([slot,hp,atk],i)=>{units[slot]={monster:true,hp,atk,boss:i===0&&r>6}});
  return {name:'먹물 괴물 난입',units,monster:true,raid:true,gifts:[],paint:0}
 }
 // Everything a pack carries, in the order it falls. Tools come last, so they drop with the last monster.
 function spoils(r){
  const {base,works,kit,paint}=raids[Math.ceil(r/6)-1];
  return ['base','work','paint','kit'].flatMap((kind,i)=>Array([base,works,paint,kit][i]).fill(kind))
 }
 // If time runs out, one tool stays behind; the first stage has no tool, so its undropped paint does.
 function salvage(rest){
  const n=rest.lastIndexOf('kit');
  return n<0?rest.filter(kind=>kind!=='paint'):rest.filter((_,i)=>i!==n)
 }
 function loss(r,count){
  const stage=Math.ceil(r/6);
  return stage+count*(stage>=3?2:1)
 }
 // Neighbours in the returned list fight each other; a last odd player fights a copy of the first.
 // The server and the "next opponent" mark both use this, so they cannot disagree.
 function order(players,r){
  const line=[...players],n=line.length;
  if(n<2)return line;
  if(n===3)line.push(...line.splice(0,(r-3)%3));
  else if(n<=4)line.splice(1,0,line.splice(1+(r-3)%(n-1),1)[0]);
  else{
   // Round robin: everyone meets everyone else once before anybody meets twice.
   if(n%2)line.push(null);
   const [first,...rest]=line;rest.push(...rest.splice(0,(r-3)%rest.length));
   const ring=[first,...rest],pairs=ring.slice(0,ring.length/2).map((p,i)=>[p,ring[ring.length-1-i]]);
   return pairs.sort((a,b)=>a.includes(null)-b.includes(null)).flat().filter(Boolean)
  }
  return line
 }
 function duel(a,b,random){
  const teams=[a,b].map((p,side)=>{
   const g=p.units.slice(0,28).filter(Boolean);
   return p.units.slice(0,28).flatMap((u,j)=>u?[{side,id:u.id,pos:side?27-j:28+j,
    role:u.monster?'괴물':Atelier.roles[u.id],...Atelier.stats(u,g,p,j)}]:[])
  });
  const tick=Combat.create(teams,{move(){},effect(){},heal(){},attack:(...args)=>Atelier.strike(...args,random)},random);
  for(let i=0;i<=1200;i++){
   const result=tick();
   if(result){
    const winner=+(result==='패배');
    return {winner,alive:teams[winner].filter(u=>u.hp>0).length,time:(i+1)*50}
   }
  }
  throw Error('simulation timeout')
 }
 // Share grades across the room while keeping individual draws stable.
 // A room made since the prism quiz says so in its seed; an older one keeps the cards it was dealt.
 const quizSeed='quiz-';
 function monthlyDraft(roomSeed,seat,legacy=false){
  const common=Muse.deal([roomSeed],legacy);
  const individual=Muse.deal([seat],legacy);
  const plan=common.map((table,turn)=>{
   const cards=individual[turn][0].map((pair,j)=>{
    const tier=Math.floor(table[0][j][0]/24);
    return pair.map(id=>tier*24+id%24)
   });
   return [cards,...table.slice(1)]
  });
  return String(roomSeed).startsWith(quizSeed)?Muse.withQuiz(plan):plan
 }
 function validDraft(p,roomSeed=p.season,legacy=false){
  const plan=monthlyDraft(roomSeed,p.seat,legacy);
  return p.gifts.length===[7,14,20].filter(x=>p.round>=x).length &&
    p.gifts.every((id,i)=>plan[i][0].flat().includes(id))
 }
 function pairing([a,b],seed){
  const {winner,alive,time}=duel(a,b,rng(seed));
  return {winner,loss:loss(a.round,alive),seed,time}
 }
 function score(p,seed){
  const r=p.round,plan=monthlyDraft(p.season,p.seat);
  if(p.gifts.length!==[7,14,20].filter(x=>r>=x).length||p.gifts.some((id,i)=>!plan[i][0].flat().includes(id)))throw Error('invalid gift');
  const bots=poolTools(Atelier.painters,Atelier.unit,[7,14,20],()=>r).botRoster([p]).filter(bot=>bot.life);
  for(const bot of bots)bot.gifts=giftsFor(bot,r,plan);
  const rival=r<=2?monster(r):bots[(r-3)%bots.length];
  const result=duel(p,rival,rng(seed));
  let life=p.life;
  const botDamage=p.botDamage.slice();
  const hurt=(id,count)=>botDamage[id]=Math.min(100,botDamage[id]+loss(r,count));
  if(result.winner)life=Math.max(0,life-loss(r,result.alive));
  else if(rival.bot)hurt(rival.botId,result.alive);
  if(rival.bot&&bots.length===3){
   const pair=bots.filter(b=>b!==rival);
   const other=duel(...pair,rng(seed^0xa3e601));
   hurt(pair[1-other.winner].botId,other.alive)
  }
  return {seed,time:result.time,won:!result.winner,life,botDamage,ended:life===0||r===30||botDamage.every(d=>d===100)}
 }
 return {order,pairing,validDraft,rng,quizSeed,monthlyDraft,giftsFor,monster,raids,raidDue,raidTime,raidIntro,raidTicks,gameTime,screenTime,stageTime,fightTime,raid,spoils,salvage,loss,duel,score}
})();
