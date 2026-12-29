// Positions use the board's odd rows shifted to the right.
const Combat=(()=>{
 // Boucher watches over the ally with the highest attack, healers aside.
 const patron={id:22,mana:10,below:.7,shield:.15};
 // Personal skill strengths: Van Gogh's area damage, Cassatt's shield.
 const gogh={id:3,power:1.35},cassatt={id:28,shield:.25};
 // Houdon's gaze weakens the enemy he hits. Constable's clouds shield the two weakest allies.
 // Falconet hushes the enemies next to him. Hals paints faster after a skill.
 // Hausmann's sound poem drains mana. Heartfield's photo tears the shield off first.
 const houdon={id:63,power:1.6,weaken:.25,time:3000},constable={id:64,shield:.15,allies:2};
 const falconet={id:65,mana:15},hals={id:66,power:1.8,haste:.4,time:3000};
 const hausmann={id:73,mana:10},heartfield={id:74,power:2};
 const drain=(u,n)=>{u.mana=Math.max(0,u.mana-n)};
 const weakest=g=>g.reduce((p,q)=>p.hp/p.max<=q.hp/q.max?p:q);
 function favorite(allies){
  const group=allies.filter(u=>u.role!=='수호요정'&&!u.illusion);
  return group.length?group.reduce((p,q)=>q.atk>p.atk?q:p):null
 }
 // Heal the favorite first once in danger, otherwise the weakest ally.
 function patronTarget(allies){
  const star=favorite(allies);
  return star&&star.hp<star.max*patron.below?star:weakest(allies)
 }
 const roles={
  탱커:[1,450,.6,50,'최대 체력 25% 보호막'],
  전사:[1,350,.8,50,'공격력 160% 추가 타격'],
  명사수:[4,400,.9,50,'공격력 180% 추가 타격'],
  마법사:[3,450,.65,40,'대상과 주변 1칸에 공격력 135% 피해'],
  수호요정:[3,450,.7,40,'체력 비율이 가장 낮은 아군을 공격력 180%만큼 회복'],
  괴물:[1,450,.6,0,'']
 };
 // Fuller boards hit softer so battles last; after 15 s damage climbs until one side falls.
 const pace={by:[1,1,.9,.9,.825,.75,.6833,.6167,.55],calm:15000,climb:.08};
 const paceAt=(size,time)=>pace.by[Math.min(8,size)]*(1+pace.climb*Math.max(0,time-pace.calm)/1000);
 const row=i=>Math.floor(i/7),x=i=>i%7-Math.floor(row(i)/2);
 function distance(a,b){
  const dx=x(a)-x(b),dy=row(a)-row(b);
  return Math.max(Math.abs(dx),Math.abs(dy),Math.abs(dx+dy))
 }
 const cells=Array.from({length:56},(_,i)=>i);
 const near=cells.map(a=>cells.filter(b=>distance(a,b)===1));
 function route(u,target,occupied){
  const queue=[u.pos],first=new Map([[u.pos,null]]);
  for(const pos of queue){
   if(distance(pos,target.pos)<=u.range)return first.get(pos);
   for(const n of near[pos]){
    if(occupied.has(n)||first.has(n))continue;
    first.set(n,first.get(pos)??n);queue.push(n)
   }
  }
 }
 // A phantom lives only inside this battle. Keep the real roster for scoring and healing.
 function create(rosters,hooks,random=()=>Math.random()){
  const teams=rosters.map((group,side)=>{
   const source=group.filter(u=>u.phantom).sort((a,b)=>b.max-a.max)[0];
   if(!source)return group;
   const slots=cells.slice(0,28).map(i=>side?27-i:28+i);
   const free=slots.filter(pos=>!group.some(u=>u.pos===pos));
   if(!free.length)return group;
   const front=free.filter(pos=>row(pos)===row(free[0]));
   const pos=front[Math.floor(random()*front.length)],hp=Math.round(source.max*.25);
   const image={side,pos,id:-1,role:'괴물',hp,max:hp,atk:0,res:0,illusion:true};
   hooks.phantom?.(image,source);
   return [...group,image]
  });
  // Only fielded originals qualify. When both sides qualify, use normal combat.
  const crowns=rosters.map(group=>group.some(u=>u.pinnacle));
  const guaranteed=crowns[0]===crowns[1]?-1:crowns.indexOf(true);
  const units=teams.flat();
  const size=Math.max(...rosters.map(g=>g.length));
  let time=0,reverse=false;
  for(const u of units){
   const [range,step,speed,cap]=roles[u.role];
   Object.assign(u,{range,step,period:1000/speed,cap,mana:Math.min(cap,u.startMana||0),shield:u.tank?.texture?Math.round(u.max*u.tank.texture):u.tank?.startShield||0,ready:0,pigment:0,
    lane:u.pos%7,draws:0,guardUntil:0,fracturedUntil:0,weakness:0,slowUntil:0,hasteUntil:0,weakUntil:0,briskUntil:0,evaded:false,double:false})
   u.equip??={};
   if(u.equip.cathedral)u.shield+=Math.round(u.max*u.equip.cathedral);
   u.recovery=1;u.saved=false;u.casting=false;
   if(u.tank?.rage){
    u.baseAtk??=u.atk;u.atk=u.baseAtk;u.rageStacks=0
   }
  }
  const alive=u=>u.hp>0;
  const pearls=units.filter(u=>u.equip.wound);
  // Piercing damage bypasses resistance, but still meets the first-hit guard and shields.
  function damage(a,b,amount,piercing=0){
   const guard=b.id===16&&!b.struck;
   b.struck=true;
   const res=b.res*(time<b.fracturedUntil?1-b.weakness:1)*(a.id===18 ? .5 : 1-(a.pierce||0));
   const tempo=paceAt(size,time);
   if(time<a.weakUntil){amount*=1-houdon.weaken;piercing*=1-houdon.weaken}
   piercing*=tempo;
   amount*=tempo*(1+(a.passion||0)*Math.min(1,2*(1-a.hp/a.max)));
   // Skills and basic hits keep separate resistances. True damage bypasses both.
   const magic=a.role==='마법사'||a.role==='수호요정';
   const block=(magic?b.equip.magic:b.equip.armor)||0;
   const boost=(a.equip.giant&&b.role==='탱커'?1.2:1)*(a.casting?a.skillCrit:1);
   const hit=Math.max(0,Math.round(((amount-piercing)*(1-res)*(1-block)+piercing)*(guard ? .6 : 1)*boost));
   const before=b.hp;
   b.hp=Math.max(b.pinnacle&&b.side===guaranteed?1:0,b.hp-Math.max(0,hit-b.shield));
   b.shield=Math.max(0,b.shield-hit);
   if(!b.illusion&&before>b.hp){
    hooks.damage?.(a,b,before-b.hp);
    if(a.equip.scream&&alive(a))a.hp=Math.min(a.max,a.hp+(before-b.hp)*.12*a.recovery);
    if(!b.saved&&alive(b)&&b.hp<=b.max*.4&&(b.equip.stars||b.equip.scream)){
     b.saved=true;
     b.shield+=b.max*((b.equip.stars ? .2:0)+(b.equip.scream ? .15:0))
    }
   }
   // One stack per damaging hit, regardless of how many effects contributed.
   if(b.tank?.rage&&b.hp<before&&b.hp>0&&b.rageStacks<b.tank.limit){
    b.rageStacks++;
    b.atk=b.baseAtk*(1+b.rageStacks*b.tank.rage)
   }
   b.mana=Math.min(b.cap,b.mana+5)
  }
  function portal(a,b){
   if(!a.dream||a.draws%3!==1)return;
   let target;
   for(const u of teams[1-a.side]){
    if(!alive(u)||u.pos%7!==a.lane)continue;
    if(!target||(a.side?u.pos>target.pos:u.pos<target.pos))target=u
   }
   let amount=a.dream*a.atk;
   if(!target){target=b;amount*=.5}
   if(!alive(target))return;
   if(time<target.guardUntil)amount*=.5;
   target.guardUntil=time+2000;
   damage(a,target,amount);
   hooks.portal?.(a,target)
  }
  function skillBoost(a){
   return 1+(a.equip.spell||0)+(a.equip.mona?Math.min(5,Math.floor(time/5000))*.1:0)
  }
  function skillPower(a){return basePower(a)*skillBoost(a)}
  function basePower(a){
   if(a.role==='탱커')return a.max*.25;
   if(a.role==='수호요정')return a.atk*1.8;
   if(a.role==='마법사')return a.atk*(a.id===gogh.id?gogh.power:1.35);
   return a.atk*(a.shotPower||(a.id===heartfield.id?heartfield.power:a.role==='전사'?1.6:1.8))
  }
  // A print is a single effect. Never recast the skill or copy its area.
  function imprint(a,original,friends,foes){
   if(!a.prints)return;
   const tank=a.role==='탱커',heal=a.role==='수호요정',support=tank||heal;
   const dist=t=>distance(t.pos,original.pos);
   const amount=skillPower(a)*a.printRatio;
   const targets=(support?friends:foes).filter(t=>
    t!==original&&alive(t)&&dist(t)<=2&&(!heal||t.hp<t.max)&&(!tank||t.shield<amount)
   );
   targets.sort((x,y)=>(support?x.hp/x.max-y.hp/y.max:0)||dist(x)-dist(y));
   for(const t of targets.slice(0,a.prints)){
    if(tank)t.shield=amount;
    else if(heal){
     const before=t.hp;
     t.hp=Math.min(t.max,t.hp+amount*t.recovery);
     hooks.heal(a,t.hp-before)
    }else damage(a,t,amount);
    hooks.print?.(a,t)
   }
  }
  function cast(a,b,friends,foes){
   a.mana=0;
   if(a.role==='탱커'){
    a.shield=Math.max(a.shield,skillPower(a));
    if(a.id===falconet.id)for(const t of foes)if(distance(a.pos,t.pos)===1)drain(t,falconet.mana);
    if(a.tank?.dome)for(const ally of friends){
     if(distance(a.pos,ally.pos)===1)ally.shield=Math.max(ally.shield,ally.max*a.tank.dome)
    }
    if(a.tank?.mentor){
     const artists=friends.filter(t=>t!==a&&t.impression);
     if(artists.length){
      const t=weakest(artists);
      t.shield=Math.max(t.shield,t.max*a.tank.mentor)
     }
    }
    return a
   }
   else if(a.role==='수호요정'){
    const t=a.id===patron.id?patronTarget(friends):weakest(friends);
    if(a.id===patron.id){
     const star=favorite(friends);
     if(star)star.shield=Math.max(star.shield,star.max*patron.shield)
    }
    const before=t.hp;
    t.hp=Math.min(t.max,t.hp+skillPower(a)*t.recovery);
    if(a.id===1&&t.hp>before)t.hasteUntil=time+2000;
    if(a.id===cassatt.id&&before<t.max)t.shield=Math.max(t.shield,t.max*cassatt.shield);
    if(a.id===constable.id)for(const q of [...friends].sort((p,q)=>p.hp/p.max-q.hp/q.max).slice(0,constable.allies))
     q.shield=Math.max(q.shield,q.max*constable.shield);
    hooks.heal(a,t.hp-before);return t
   }else if(a.gridPower){
    // Use the logical 7 × 8 board even though odd rows are offset on screen.
    const targets=foes.filter(t=>row(t.pos)===row(b.pos)||t.pos%7===b.pos%7);
    for(const t of targets)damage(a,t,a.atk*a.gridPower*skillBoost(a));
    hooks.grid?.(a,b,targets)
   }else if(a.role==='마법사'){
    for(const t of foes)if(distance(t.pos,b.pos)<=1){
     const power=skillPower(a);
     damage(a,t,power);
     if(a.id===hausmann.id)drain(t,hausmann.mana);
     if(a.id===0||a.melting)t.slowUntil=time+2000;
     if(a.id===26&&alive(t))damage(a,t,power*.35)
    }
   }else{
    const power=skillPower(a);
    if(a.id===heartfield.id)b.shield=0;
    damage(a,b,power,a.id===29?power:0);
    if(a.id===houdon.id)b.weakUntil=time+houdon.time;
    if(a.id===hals.id)a.briskUntil=time+hals.time
   }
  }
  function sidestep(a,b,occupied){
   if(b.id!==27||b.move||b.evaded||a.range!==1)return false;
   const dest=near[b.pos].find(n=>!occupied.has(n)&&distance(n,a.pos)>1);
   if(dest===undefined||random()>=.25)return false;
   b.evaded=true;
   b.move={dest,end:time+b.step};occupied.add(dest);hooks.move(b,dest);
   return true
  }
  function tick(){
   time+=50;
   if(time===4000)for(const u of units)if(u.illusion)u.hp=0;
   const live=units.filter(alive),occupied=new Set();
   for(const u of live){
    // Change cooldown progress by 10% of a 50 ms step. Recasts refresh duration.
    if(u.ready>time-50){
     if(time<=u.slowUntil)u.ready+=5;
     if(time<=u.hasteUntil)u.ready-=5;
     if(time<=u.briskUntil)u.ready-=50*hals.haste
    }
    if(u.move&&time>=u.move.end){u.pos=u.move.dest;u.move=null}
    occupied.add(u.pos);
    if(u.move)occupied.add(u.move.dest)
   }
   for(const u of live){
    u.recovery=pearls.some(p=>p.side!==u.side&&alive(p)&&distance(u.pos,p.pos)<=2) ? .7 : 1;
    if(u.equip.lily&&time%2000===0)u.hp=Math.min(u.max,u.hp+u.max*.03*u.recovery)
   }
   // Alternate priority for contested tiles. Keep both cells reserved in transit.
   reverse=!reverse;
   const attacks=[];
   for(const u of reverse?live:live.reverse()){
    if(u.illusion)continue;
    const foes=teams[1-u.side].filter(alive);
    const dist=t=>distance(u.pos,t.pos);
    // A step reserves both endpoints. Strike as soon as either enters range,
    // without resetting the attack timer or waiting for the movement to finish.
    const inReach=t=>dist(t)<=u.range||
     (u.move&&distance(u.move.dest,t.pos)<=u.range)||
     (t.move&&distance(u.pos,t.move.dest)<=u.range)||
     (u.move&&t.move&&distance(u.move.dest,t.move.dest)<=u.range);
    const lure=t=>t.illusion&&dist(t)<=2;
    foes.sort((a,b)=>Number(!!inReach(b))-Number(!!inReach(a))||lure(b)-lure(a)||(b===u.target)-(a===u.target)||dist(a)-dist(b));
    for(const t of foes){
     if(inReach(t)){
      u.target=t;
      if(time>=u.ready||u.cap&&u.mana>=u.cap)attacks.push(u);
      break
     }
     if(u.move)break;
     const dest=route(u,t,occupied);
     if(dest===undefined)continue;
     u.target=t;occupied.add(dest);
     u.move={dest,end:time+u.step};hooks.move(u,dest);
     if(inReach(t)&&(time>=u.ready||u.cap&&u.mana>=u.cap))attacks.push(u);
     break
    }
   }
   for(const a of attacks){
    const b=a.target;
    if(!alive(a)||!alive(b))continue;
    const friends=rosters[a.side].filter(alive),foes=teams[1-a.side].filter(alive);
    if(a.cap&&a.mana>=a.cap){
     a.casting=true;
     a.skillCrit=a.equip.adam&&random()<a.crit?1.5+(a.equip.liberty ? .3 : 0):1;
     const recipient=cast(a,b,friends,foes);
     hooks.effect(a,recipient||b);
     imprint(a,recipient||b,friends,foes);
     // Each cast pays once, regardless of the number of targets or prints.
     if(a.equip.sunrise)a.hp=Math.min(a.max,a.hp+a.max*a.equip.sunrise*a.recovery);
     if(a.equip.refund)a.mana=Math.min(a.cap,a.mana+a.equip.refund);
     a.casting=false;
     a.ready=Math.max(a.ready,time+300)
    }else{
     const missed=sidestep(a,b,occupied);
     a.draws++;
     if(!missed){
      if(a.fracture){b.weakness=a.fracture;b.fracturedUntil=time+3000}
      hooks.attack(a,b,friends,damage);
      portal(a,b);
      if(a.flow)a.strokes=Math.min(5,(a.strokes||0)+1)
     }
     a.mana=Math.min(a.cap,a.mana+10+(a.equip.clock?5:0));
     a.ready=time+a.period/(1+.04*(a.strokes||0)+(a.equip.speed||0)+(a.equip.dance ? .04*Math.min(10,Math.floor(time/1000)):0));
     if(!missed)hooks.effect(a,b)
    }
   }
   if(!rosters[1].some(alive))return '승리';
   if(!rosters[0].some(alive))return '패배';
   if(time>=60000){
    if(guaranteed!==-1)return guaranteed===0?'승리':'패배';
    const score=g=>g.reduce((s,u)=>s+u.hp/u.max,0);
    return score(rosters[0])>score(rosters[1])?'승리':'패배'
   }
  }
  return tick
 }
 return {create,roles,distance,pace,paceAt,gogh,cassatt,houdon,constable,falconet,hals,hausmann,heartfield,patron,patronTarget}
})();
