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
    return {winner,alive:teams[winner].filter(u=>u.hp>0).length}
   }
  }
  throw Error('simulation timeout')
 }
 // Share grades across the room while keeping individual draws stable.
 function monthlyDraft(roomSeed,seat,legacy=false){
  const common=Muse.deal([roomSeed],legacy);
  const individual=Muse.deal([seat],legacy);
  return common.map((table,turn)=>{
   const cards=individual[turn][0].map((pair,j)=>{
    const tier=Math.floor(table[0][j][0]/24);
    return pair.map(id=>tier*24+id%24)
   });
   return [cards,...table.slice(1)]
  })
 }
 function validDraft(p,roomSeed=p.season,legacy=false){
  const plan=monthlyDraft(roomSeed,p.seat,legacy);
  return p.gifts.length===[7,14,20].filter(x=>p.round>=x).length &&
    p.gifts.every((id,i)=>plan[i][0].flat().includes(id))
 }
 function pairing([a,b],seed){
  const {winner,alive}=duel(a,b,rng(seed));
  return {winner,loss:loss(a.round,alive),seed}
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
  return {seed,won:!result.winner,life,botDamage,ended:life===0||r===30||botDamage.every(d=>d===100)}
 }
 return {order,pairing,validDraft,rng,monthlyDraft,giftsFor,monster,loss,duel,score}
})();
