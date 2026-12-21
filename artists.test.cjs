const assert=require('node:assert/strict');
const fs=require('node:fs');
const load=file=>fs.readFileSync(__dirname+'/'+file,'utf8');
const {Combat,Atelier:A}=Function(load('combat.js')+'\n'+load('artists.js')+';return {Combat,Atelier}')();
const {unit,painters,roles,members,count,thresholds,value,stats,strike,plans}=A;
const group=ids=>ids.map(unit);
const actual=(id,ids)=>{
 const g=group(ids);
 return stats(unit(id),g,{units:g,gifts:[]},ids.indexOf(id))
};
const traits={
 팝아트:[[58,59,60,61,62],[2,3,5],[1,2,3]],
 초현실주의:[[53,54,55,56,57],[1,3,5],[40,100,130]],
 즉흥:[[48],[1],[2000]],차가움:[[49],[1],[1500]],
 입체주의:[[50,51],[2],[40]],추상:[[48,49,50,51],[2,4],[10,15]],
 인상주의:[[0,1,2,25,26,27,28,29],[2,4,6],[15,25,35]],
 후기인상주의:[[4,5,3],[2,3],[15,20]],
 신인상주의:[[41,42],[2],[5]],
 르네상스:[[8,9,24,13,7,6,11,12,10],[1,3,5,7,9],[15,20,25,27,35]],
 낭만주의:[[33,34,35,36],[2,4],[25,55]],
 야수주의:[[43,44,45,46,47],[2,3,5],[6,15,20]],
 조각가:[[9,8,16],[2,3],[15,22]],
 신고전주의:[[31,17,14,32],[2,4],[12,19]],
 점묘법:[[25,41,42],[2,3],[10,20]],
 색면:[[5,46,47],[2,3],[12,22]]
};
for(const [key,[ids,steps,amounts]] of Object.entries(traits)){
 assert.deepEqual(thresholds(key),steps);
 for(let i=0;i<=ids.length;i++){
  const g=group(ids.slice(0,i));
  const n=count([...g,...g.map(u=>({...u,star:3})),null,{monster:true}],key);
  assert.equal(n,i,key);
  assert.equal(value(key,n),amounts[steps.filter(k=>k<=i).length-1]||0,key);
 }
}
assert.equal(painters.length,63);
assert.equal(count(group([40,42]),'후기인상주의'),0);
assert.equal(count(group([4,5,3,40,41,42]),'후기인상주의'),3);
assert.equal(count(group([40,42,0,16]),'후기인상주의'),0);
assert.equal(count([{id:15,star:1},{id:15,star:2},{id:19,star:3}],'바로크'),5);
for(const p of painters)for(const t of p.tags)assert(A.effects[t],p.name+' '+t);
// Check every trait on a member of these schools, including crossover traits.
const used=new Set(Object.keys(plans).flatMap(t=>members(t).flatMap(id=>painters[id].tags)));
for(const t of used){
 const rates=A.effects[t][1];
 assert.equal(rates.length,thresholds(t).length);
 const limit=t==='바로크'?3*members(t).length:count(group(members(t)),t);
 assert.ok(thresholds(t).at(-1)<=limit,t+' has an unreachable last tier');
}
for(const [name,plan] of Object.entries(plans)){
 for(const [index,spots] of [plan.early,plan.middle,plan.spots].entries()){
  const ids=spots.map(s=>s[1]);
  assert.equal(new Set(ids).size,['야수주의','초현실주의','팝아트'].includes(name)?[3,5,8][index]:4+2*index);
  assert.equal(new Set(spots.map(s=>s[0])).size,ids.length);
  assert(spots.every(([pos,id])=>pos>=0&&pos<28&&painters[id]));
  const expected={팝아트:[3,4,5],초현실주의:[3,3,5],인상주의:[4,6,6],후기인상주의:[2,3,3],야수주의:[3,5,5]};
  assert.equal(count(group(ids),name),expected[name][index]);
 }
 const ids=plan.spots.map(s=>s[1]);
 assert(ids.includes(plan.brush)&&ids.includes(plan.shield));
}
assert.equal(actual(0,[0]).extra,0);
assert.equal(actual(0,[0,2]).extra,.27);
assert.equal(actual(0,[0,2,25,1,26,27,28,29]).extra,.45);
assert.equal(actual(8,[8,0,2]).extra,0);
assert.equal(actual(3,[3,40]).atk,25);
assert.equal(actual(40,[40,42]).atk,19);
assert.equal(actual(43,[43,44]).fauve,.06);
assert.equal(actual(4,[4,43,44]).fauve,0);
assert.equal(actual(46,[46,5]).max,179);
assert.equal(actual(25,[25,41]).startMana,10);
assert.deepEqual(members('후기인상주의'),[3,4,5]);
assert.deepEqual(members('야수주의').map(id=>A.names[id]),['브라크·초기','뒤피','블라맹크','드랭','마티스']);
{
 const plan=plans.야수주의;
 assert.equal(plan.defaultSize,5);
 assert.deepEqual(A.fauveQuest,{id:47,min:3,bursts:8});
 assert.deepEqual(plan.locks,[47]);
 assert.equal(A.cost(46),4);
 assert.equal(A.cost(47),5);
 assert.equal(actual(47,[47]).startMana,15);
 assert.equal(A.signature[47][0],'강렬한 색');
 for(const [size,spots] of [[3,plan.early],[5,plan.middle],[7,plan.seven],[8,plan.spots]]){
  const ids=spots.map(([,id])=>id);
  assert.equal(new Set(ids).size,size);
  assert.equal(new Set(spots.map(([pos])=>pos)).size,size);
  assert.equal(count(group(ids),'야수주의'),Math.min(size,5));
  assert.equal(count(group(ids),'후기인상주의'),0);
  assert.equal(count(group(ids),'로코코'),Math.max(0,size-5));
 }
 const full=plan.spots.map(([,id])=>id);
 assert.equal(count(group(full),'색채감각'),3);
 for(const id of [3,5,21,22,23])assert.equal(actual(id,[...full,3,5]).fauve,0);
 assert.equal(actual(47,[...full,3,5]).fauve,.20);
 assert.equal(actual(43,[43,44,45,46,46,3,5]).fauve,.15);
 assert.equal(count(group([43,44,45,46,3,5]),'야수주의'),4);
}
assert.deepEqual(members('신인상주의'),[41,42]);
assert.deepEqual([4,5,3].map(A.cost),[3,3,4]);
assert(!A.schools.has('판화가'));
const near=(v,w)=>assert(Math.abs(v-w)<1e-9,v+' vs '+w);
{
 const {pact,awardSeals,toggleSeal}=A;
 const u=group([4,5,3,41,42,25,0,41,39,4]);
 const o={units:u,gifts:[],paint:50};
 const stat=i=>stats(u[i],u.slice(0,28).filter(Boolean),o,i);
 u[28]=u[2];u[2]=null;
 assert.equal(awardSeals(o),0);
 assert.equal(pact(u).attack,15);
 assert(toggleSeal(o,3));
 u[2]=u[28];u[28]=null;
 assert.equal(awardSeals(o),1);
 assert.equal(awardSeals(o),0);
 for(const i of [0,8,28])assert(toggleSeal(o,i));
 u[3].gear=0;
 const base=stat(3).atk,withoutMark=stat(7).atk,founder=stat(2).atk;
 assert.equal(toggleSeal(o,3),'');
 near(stat(3).atk-base,(23+10)*.2);
 assert.equal(stat(7).atk,withoutMark);
 assert.equal(u[3].gear,0);
 assert(toggleSeal(o,4)); // No remaining seals.
 u[0].star=2;u[9].star=3;
 assert.equal(awardSeals(o),2);
 assert.equal(awardSeals(o),0);
 assert(toggleSeal(o,7)); // Same guest cannot be marked twice.
 assert.equal(toggleSeal(o,4),'');
 assert.equal(pact(u).pair,true);
 assert.equal(pact(u).attack,25);
 near(stat(2).atk-founder,25*.05);
 assert.equal(toggleSeal(o,5),'');
 u[1].star=2;
 assert.equal(awardSeals(o),1);
 assert.equal(toggleSeal(o,6),'');
 assert.equal(pact(u).attack,25);
 u[2].star=3;
 assert.equal(pact(u).attack,30);
 assert.equal(awardSeals(o),0);
 near(stat(3).atk-base,33*.3);
 near(stat(2).atk/3-founder,25*.1);
 assert.equal(count(u,'후기인상주의'),3);
 assert.equal(count(u,'신인상주의'),2);
 assert.equal(count(u,'인상주의'),2);
 assert.equal(toggleSeal(o,4),'');
 assert.equal(pact(u).attack,20);
 u[4]=unit(1);
 assert.equal(toggleSeal(o,4),'');
 assert.equal(pact(u).attack,25); // Harmony without the Neo-Impressionist pair.
 u[28]=u[2];u[2]=null;
 assert.equal(pact(u).ready,false);
 assert.equal(pact(u).attack,15);
 const paused=stat(3).atk;
 assert.equal(toggleSeal(o,3),'');
 assert.equal(stat(3).atk,paused);
 u[2]=u[28];u[28]=null;
 assert.equal(awardSeals(o),0);
 assert.equal(o.seals,4);
 const plan=plans.후기인상주의;
 for(const [spots,attack] of [[plan.early,15],[plan.middle,25],[plan.seven,30],[plan.spots,30]]){
  const sample=A.planGroup(plan,spots);
  assert.equal(pact(sample).attack,attack);
  assert(pact(sample).marked.size<=pact(sample).earned);
  assert.equal(new Set(spots.map(s=>s[0])).size,spots.length);
 }
}
{
 const [,ids,guide]=A.builds.find(([name])=>name==='빛과 그림자');
 const g=group(ids);
 assert.equal(new Set(ids).size,8);
 assert.equal(count(g,'바로크'),5);
 assert.equal(count(g,'조각가'),2);
 assert.equal(count(g,'형태력'),4);
 assert(guide.includes('쿠르베')&&guide.includes('앵그르'));
 for(const i of [15,16,19])g.find(u=>u.id===i).star=2;
 assert.equal(count(g,'바로크'),8);
 assert.deepEqual(A.effects.바로크[1],[10,20,30,45,65]);
 assert.equal(value('바로크',count(g,'바로크')),30);
 const neo=[31,17,14,32,8,7,15,16];
 near(actual(31,neo).res,.47);
 near(actual(14,neo).res,.25);
 const split=[31,8,16,null,null,null,null,17,14,32].map(id=>id===null?null:unit(id));
 near(stats(split[0],split,{units:split},0).res,.41);
 assert(A.signature[8][1].includes('32%'));
}
const renaissance=traits.르네상스[0];
for(const [i,heal] of [0,.01,.015,.02,.03].entries()){
 assert.equal(actual(8,renaissance.slice(0,1+2*i)).heal,heal);
}
assert.equal(actual(34,[33,34,35]).res,0);
assert.equal(actual(34,[33,34,35,36]).res,.2);
assert.equal(actual(0,[33,34,35,36,0]).res,0);
assert.equal(A.rococo(group([21,22,23,0,1,2]),50,true),40);
assert.equal(A.rococo(group([21,22,23,0,1,2]),50,false),10);
const fighter=(id,ids,side=0,pos=28)=>({id,role:roles[id],side,pos,...actual(id,ids)});
const quiet={heal(){},move(){},effect(){},attack:strike};
// Tank passives are set on combatants, never on shop/bench units.
function frontliner(id,{ids=[id],star=2,level=8,side=0,pos=31,gear=-1}={}){
 const g=group(ids),slot=ids.indexOf(id);
 Object.assign(g[slot],{star,gear});
 const before=structuredClone(g);
 const result=stats(g[slot],g,{units:g,level},slot);
 assert.deepEqual(g,before);
 return {id,side,pos,role:roles[id],...result}
}
const dummy=()=>({id:-1,side:1,pos:24,role:'괴물',...stats({monster:true},[],{},0)});
{
 const id=A.names.indexOf('미켈란젤로');
 assert.equal(id,8);
 assert.equal(A.cost(id),3);
 assert.equal(painters[id].baseAtk,21);
 for(const star of [1,2,3]){
  assert.equal(frontliner(id,{star}).atk,21*star);
  assert.equal(frontliner(id,{star,gear:0}).atk,21*star+10)
 }
 for(const [i,p] of painters.entries())if(i!==id)assert.equal(p.baseAtk,17+2*p.c);
 const team=plans.인상주의.spots.map(([,i])=>i);
 assert.equal(count(group(team),'인상주의'),6);
 assert.deepEqual(team.filter(i=>roles[i]==='탱커'),[8,25,16]);
 for(const i of [8,16])near(actual(i,team).res,.15);
 near(frontliner(id,{ids:team,star:3}).res,.25);
 near(actual(27,team).extra,.45);
 near(actual(29,team).extra,.35);
}
{
 const ids=[8,9,24,16,7,6,10,11];
 for(const id of [8,9,13,24,25,46])assert.equal(A.signature[id][0],A.tankSkills[id].name);
 for(const star of [1,2,3]){
  const m=frontliner(8,{ids,star,gear:1});
  near(m.res,star===3 ? .32 : .22);
  near(frontliner(9,{ids,star}).res,.22);
  near(frontliner(8,{star}).res,star===3 ? .10 : 0);
  if(star===3)assert.equal(m.max,747)
 }
 // Verify both physical damage reduction and mitigation of a Fauvist burst.
 const tank=frontliner(8,{ids,star:3}),foe=dummy();
 const step=Combat.create([[tank],[foe]],{...quiet,attack(a,b,g,hit){
  if(a===foe)hit(a,b,100+b.max*.2)
 }});
 step();
 assert.equal(tank.max-tank.hp,Math.round((100+tank.max*.2)*.68));
 near(frontliner(24,{ids}).res,.298);
 near(frontliner(24,{ids:[...ids.slice(0,-1),8]}).res,.298);
 near(frontliner(24,{ids:[...ids,13,13]}).res,.298);
 near(frontliner(24,{ids:[...ids,13,12]}).res,.348);
 near(actual(24,[24,8,7]).res,.235);
 near(actual(24,[24,8]).res,.15);
 near(actual(24,[24,7]).res,.1);
 assert.equal(A.defense(24,group(ids)).life,41);
 assert.equal(A.defense(24,group(ids)).reduction,29.8);
 assert.equal(A.defense(8,group([8,7,9])).life,30);
 assert.equal(A.defense(8,group([8,7,9,11,6])).life,35);
 assert.equal(A.defense(8,group(renaissance)).life,45);
 for(const [i,atk] of [27,50,73].entries()){
  assert.equal(frontliner(6,{star:i+1}).atk,atk);
  near(frontliner(6,{star:i+1,gear:0,ids}).atk,(atk+10)*1.2)
 }
}
{
 assert.equal(A.cost(24),4);
 const g=group([9,8,10,11]);
 const unlocked=()=>A.workshopGoal(g)[0];
 assert(!unlocked());
 g[0].star=2;g[28]={...unit(10),star:2};
 assert(!unlocked()); // A promotion on the bench does not count.
 g[2].star=3;
 assert(unlocked());
 g[1]=unit(9);assert(!unlocked());
 g[1]=unit(16);assert(unlocked()); // Other movements can supply either profession.
 g[0].star=1;assert(!unlocked());
 g[0].star=2;g[3]=unit(10);assert(!unlocked());
}
{
 for(const level of [1,4,5,10]){
  const d=frontliner(9,{level,star:1});
  const step=Combat.create([[d],[dummy()]],quiet);
  assert.equal(d.shield,level<=4?30:0);
  step();
  assert.equal(d.hp,d.max-(level<=4?0:11));
  assert.equal(d.shield,level<=4?19:0);
  d.mana=d.cap;step();
  near(d.shield,d.max*.25)
 }
}
{
 const dome=frontliner(13),nearby=frontliner(7,{pos:30}),guarded=frontliner(8,{pos:32});
 const far=frontliner(6,{pos:39}),down=frontliner(9,{pos:38}),foe=dummy();
 down.hp=0;
 const friends=[dome,nearby,guarded,far,down];
 dome.startMana=50;
 assert.equal(Combat.distance(dome.pos,nearby.pos),1);
 assert.equal(Combat.distance(dome.pos,guarded.pos),1);
 assert.equal(Combat.distance(dome.pos,down.pos),1);
 assert.equal(Combat.distance(dome.pos,far.pos),2);
 const step=Combat.create([friends,[foe]],{...quiet,attack(){}});
 guarded.shield=100;
 step();
 near(dome.shield,dome.max*.25);
 near(nearby.shield,nearby.max*.12);
 assert.equal(guarded.shield,100);
 for(const other of [far,down,foe])assert.equal(other.shield,0);
 // Refresh rather than stack. A recipient outside the radius on the next cast is skipped.
 dome.mana=dome.cap;step();
 near(nearby.shield,nearby.max*.12);
 nearby.shield=0;nearby.pos=45;dome.mana=dome.cap;step();
 assert.equal(nearby.shield,0)
}
{
 const drang=frontliner(46,{ids:[43,44,45,46,47],side:1,pos:24}),base=drang.atk;
 const attacker={...frontliner(0),role:'괴물'};
 const teams=[[attacker],[drang]];
 const step=Combat.create(teams,{...quiet,attack(a,b,g,hit){if(a===attacker)hit(a,b,10)}});
 attacker.period=0;
 drang.shield=12;
 step();assert.equal(drang.atk,base);
 for(let n=1;n<=6;n++){
  step();
  assert.equal(drang.rageStacks,Math.min(5,n));
  near(drang.atk,base*(1+Math.min(5,n)*.1))
 }
 const target={hp:1000,max:1000,pigment:2};
 strike(drang,target,[drang],(a,b,d)=>near(d,base*1.5+200));
 Combat.create(teams,quiet);
 assert.equal(drang.atk,base);
 assert.equal(drang.rageStacks,0)
}
const party=[25,41,42].map((id,i)=>fighter(id,[25,41,42],0,30+i));
Combat.create([party,[fighter(8,[8],1,24)]],quiet);
assert.deepEqual(party.map(u=>u.mana),[20,20,20]);
const saved=Math.random;
try{
 Math.random=()=>.99;
 const renTeam=renaissance.slice(0,7).map(id=>fighter(id,renaissance.slice(0,7)));
 const [source,recipient]=renTeam;
 recipient.hp-=50;
 strike(source,{hp:100,max:100},renTeam,()=>{});
 near(recipient.hp,recipient.max-50+source.max*.005);
 near(source.shared,source.max*.005);
 source.hp=source.max-1;
 strike(source,{hp:100,max:100},renTeam,()=>{});
 near(source.shared,(source.max*.02-1)*.25);
 recipient.hp=recipient.max-.1;
 strike(source,{hp:100,max:100},renTeam,()=>{});
 near(source.shared,.1);
 renTeam.find(u=>u.id===24).hp=0;
 recipient.hp-=10;
 strike(source,{hp:100,max:100},renTeam,()=>{});
 near(source.shared,0);
 const roster=[43,44,45,46,47];
 const [a,b,c]=roster.map(id=>fighter(id,roster));
 const targets=[{hp:400,max:400},{hp:600,max:600}];
 let dealt;
 const hit=(u,target)=>strike(u,targets[target],[u],(_,__,d)=>dealt=d);
 hit(a,0);hit(b,1);hit(c,0);
 assert.equal(targets[0].pigment,2);
 assert.equal(targets[1].pigment,1);
 assert.equal(dealt,c.atk);
 hit(b,0);
 assert.equal(dealt,b.atk+80);assert(b.burst);
 assert.equal(targets[0].pigment,0);
 hit(a,1);hit(c,1);assert.equal(dealt,c.atk+120);
 a.extra=1;a.crit=1;
 hit(a,0);hit(a,0);hit(a,0);
 assert.equal(dealt,a.atk*4+80);
 const seurat=fighter(42,[42]);
 for(let i=0;i<3;i++)hit(seurat,0);
 assert.equal(dealt,seurat.atk+seurat.atk*.4);
 const manet=fighter(29,[29,0]);
 manet.mana=0;manet.cap=50;manet.extra=1;hit(manet,0);
 assert.equal(manet.mana,0); // Even an equipment bonus cannot exceed the 45% cap.
 Math.random=()=>.44;hit(manet,0);
 assert.equal(manet.mana,5)
}finally{Math.random=saved}

// Impressionists reach the final tier at six. An eighth artist never restores the old tier.
{
 const ids=members('인상주의');
 assert.equal(A.impressionRules.manetHits,65);
 for(const i of ids)assert.ok(A.signature[i]);
 assert.equal(roles[25],'탱커');
 assert.equal(actual(25,[25]).max,160);
 assert.equal(actual(25,[25,25]).tank,null);
 assert.equal(actual(25,[25,0]).tank.mentor,.08);
 assert.equal(actual(28,[28]).startMana,20);
 for(const plan of [plans.인상주의,plans.후기인상주의]){
  for(const arr of [plan.early,plan.middle,plan.spots])assert.ok(arr.find(([k,i])=>i===25&&k<7))
 }
 for(const n of [6,7,8]){
  const active=ids.slice(0,n);
  near(actual(0,active).extra,.45);
  near(actual(27,active).extra,.35);
  near(actual(0,active).impression,.35)
 }
 near(actual(21,[21,0,2]).extra,.12);
 assert.equal(actual(21,[21,0,2]).echoPower,undefined);
 // One event. The extra part ignores damage reduction, but is neither a second crit
 // nor an equipment proc. Scale only with the native attack and star level.
 for(const star of [1,2,3])for(const gear of [-1,0]){
  const s=frontliner(0,{star,gear,ids}),t=frontliner(8,{side:1,pos:24});
  s.atk*=1.3;s.crit=1;s.extra=1;t.res=.5;
  near(s.echoPower,19*star*.65);
  const step=Combat.create([[s],[t]],quiet);
  t.ready=2000;
  try{
   Math.random=()=>.44;step();
   assert.equal(t.max-t.hp,Math.round(s.atk+s.echoPower));
   assert.equal(t.mana,5);
   assert.equal(s.mana,10)
  }finally{Math.random=saved}
 }
}
{
 const m=fighter(2,[2,0]),t=dummy(),damage=[];
 const attack=()=>strike(m,t,[m],(a,b,n)=>damage.push(n));
 try{
  Math.random=()=>.05;attack();m.extra=0;attack();attack();
  near(damage[0],m.atk+m.echoPower);
  near(damage[1],m.atk*2);
  near(damage[2],m.atk)
 }finally{Math.random=saved}
}
{
 const ids=[25,0,2,3],friends=ids.map((id,i)=>frontliner(id,{ids,pos:31+i}));
 const [p,monet,morisot,guest]=friends;
 p.startMana=50;monet.hp*=.7;morisot.hp*=.4;guest.hp*=.2;
 const step=Combat.create([friends,[dummy()]],{...quiet,attack(){}});
 step();
 near(p.shield,p.max*.25);
 near(morisot.shield,morisot.max*.08);
 assert.equal(guest.shield+monet.shield,0);
 morisot.shield=80;p.mana=p.cap;step();
 assert.equal(morisot.shield,80)
}
{
 const silent={...quiet,attack(){}};
 for(const id of [1,28]){
  const healer=frontliner(id),target=frontliner(25,{pos:30});
  target.hp*=.35;healer.startMana=40;
  const step=Combat.create([[healer,target],[dummy()]],silent);
  target.ready=3000;step();
  near(target.hp,target.max*.35+healer.atk*1.8);
  near(target.shield,id===28?target.max*.15:0);
  for(let j=0;j<41;j++)step();
  assert.equal(target.ready,id===1?2800:3000)
 }
 for(const id of [0,6,26,29]){
  const caster=frontliner(id),t=frontliner(8,{side:1,pos:24}),nearby=frontliner(8,{side:1,pos:23});
  t.res=.4;caster.startMana=50;
  const step=Combat.create([[caster],[t,nearby]],silent);
  t.ready=3000;step();
  const power=caster.atk*1.35;
  const loss=mult=>Math.round(power*mult)+(id===26?Math.round(power*.35*mult):0);
  assert.equal(t.max-t.hp,id===29?Math.round(caster.atk*1.8):loss(.6));
  assert.equal(nearby.max-nearby.hp,id===29?0:loss(1));
  for(let j=0;j<41;j++)step();
  assert.equal(t.ready,id===0?3200:3000)
 }
}
{
 // Degas must move into an unreserved cell and can only evade once.
 const d=frontliner(27),e=dummy(),moves=[];
 const step=Combat.create([[d],[e]],{...quiet,move(a,n){if(a===d)moves.push(n)}});
 d.ready=20000;
 try{
  Math.random=()=>0;step();
  assert.equal(moves.length,1);
  assert.equal(Combat.distance(d.pos,moves[0]),1);
  assert(Combat.distance(e.pos,moves[0])>1);
  assert.equal(d.hp,d.max);
  for(let j=0;j<50;j++)step();
  assert(d.hp<d.max);
  assert.equal(moves.length,1)
 }finally{Math.random=saved}
}
console.log('Roster, activation, duplicate, formation and combat checks passed.');

// Abstract is a shared trait. The Fauve and Cubist cards never advance one another.
{
 const ids=[48,49,50,51];
 assert.deepEqual(ids.map(i=>[A.names[i],A.cost(i),roles[i],...painters[i].tags]),[
  ['칸딘스키',3,'마법사','즉흥','추상'],['몬드리안',3,'마법사','차가움','추상'],
  ['브라크',4,'탱커','입체주의','추상'],['피카소',5,'명사수','입체주의','추상']
 ]);
 assert.deepEqual(members('추상'),ids);
 assert.deepEqual(members('입체주의'),[50,51]);
 assert(!A.schools.has('추상')&&['즉흥','차가움','입체주의'].every(t=>A.schools.has(t)));
 assert(!A.picassoGoal(new Set([43,51]))[0]);
 for(const id of ids.slice(0,3))assert(A.picassoGoal(new Set([id]))[0]);
 assert.equal(actual(48,[48,48,43]).startMana,0);
 assert.equal(actual(50,[50,49]).startMana,10);
 for(const id of ids)assert.equal(actual(id,ids).startMana,15);
 assert.equal(actual(43,[43,...ids]).startMana,0);
 assert.equal(actual(51,[43,51]).fracture,0);
 assert.equal(actual(50,ids).max,200);
 assert.equal(actual(51,ids).atk,27);
 assert.equal(actual(50,ids).fracture,.4);
 assert.equal(actual(43,[43,50]).max,160);
}
// Each target in the union is hit once, even at the intersection. Count only lost HP.
{
 const a=fighter(49,[49],0,31),tally={note:0,grid:0};
 const targets=[24,21,3,16].map(pos=>({...dummy(),pos,max:200,hp:200}));
 const seen=[],grid=[];
 a.startMana=40;
 const tick=Combat.create([[a],targets],{...quiet,
  damage(from,to,lost){if(from===a)seen.push([to.pos,lost]);A.tallyDamage(tally,from,lost)},
  grid(from,target,hit){grid.push(...hit.map(u=>u.pos))}
 });
 targets[0].shield=11;targets[1].hp=3;targets[2].res=.5;
 tick();
 assert.deepEqual(grid,[24,21,3]);
 assert.deepEqual(seen,[[24,20],[21,3],[3,16]]);
 assert.equal(targets[3].hp,200);
 assert.deepEqual(tally,{note:0,grid:39});
}
{
 const a=fighter(48,[48],0,31),b={...dummy(),hp:100,max:100},tally={note:0,grid:0};
 const tick=Combat.create([[a],[b]],{...quiet,damage(from,to,hp){A.tallyDamage(tally,from,hp)}});
 b.shield=25;
 tick();assert.equal(tally.note,0);
 a.mana=a.cap;tick();assert.equal(tally.note,29);
 a.ready=0;tick();assert.equal(tally.note,52);
 A.tallyDamage(tally,{id:48,side:1},1000);A.tallyDamage(tally,{id:50,side:0},1000);
 assert.deepEqual(tally,{note:52,grid:0});
 const q={art:{note:0,grid:0},gear:[1,2],free:1};
 A.settleArt(q,{note:1999,grid:1499.5});
 assert.deepEqual(q.gear,[1,2]);assert.equal(q.free,1);
 const draws=[.49,.50];
 assert.deepEqual(A.settleArt(q,{note:2004,grid:1500.5},()=>draws.shift()),{items:[1,1],free:2});
 assert.deepEqual(q,{art:{note:3,grid:0},gear:[2,3],free:3});
 assert.deepEqual(A.settleArt(q,{note:1997,grid:1500},()=>0),{items:[1,0],free:1});
 assert.deepEqual(q.art,{note:0,grid:0});
}
// Both painters refresh the same debuff. A third ally benefits until expiry.
{
 const ids=[50,51,48],tank=fighter(50,ids,0,31),shot=fighter(51,ids,0,32),ally=fighter(48,ids,0,30);
 const b={...dummy(),res:.25,max:2000,hp:2000},hits=[];
 const tick=Combat.create([[tank,shot,ally],[b]],{...quiet,damage(from,to,amount){if(to===b)hits.push(amount)}});
 ally.atk=100;ally.ready=20000;b.ready=20000;
 tick();
 assert.deepEqual(hits,[21,23]);
 shot.mana=shot.cap;tank.ready=20000;ally.ready=0;tick();
 assert.deepEqual(hits.slice(2).sort((a,b)=>a-b),[73,85]);
 shot.ready=ally.ready=20000;
 for(let n=0;n<59;n++)tick();
 ally.ready=0;tick();
 assert.equal(hits.at(-1),75)
}
console.log('Cubist armor, Picasso, grid, exact cumulative rewards, reserves and duplicate guards passed.');
