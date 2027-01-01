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
 // Strengths of the personal skills in create(). Numbers multiply attack; shares of max health and seconds are named.
 const craft={
  monet:1.6,renoir:2.2,
  cezanne:{grow:.1,most:.4},canova:{heal:.03},courbet:{hit:.07,crack:.25},rouault:{speed:.15},goya:{weaken:.1},
  arp:{low:.15,high:.45},braque:{limit:.15},oldenburg:{stun:800},
  gauguin:{power:2,drink:.35},durer:{pierce:1},david:{shield:.06},gericault:{rage:.6},delacroix:{speed:.1},
  vlaminck:{power:1.5,drip:.9},eakins:{speed:.2,most:.8},picabia:{mana:40},hamilton:{paste:.4},haring:{around:.8},
  gogh:{star:.5,stars:3},botticelli:{heal:.35},turner:1.2,manRay:{expose:.1},matisse:{speed:.06,allies:4},
  kandinsky:{dot:2.6,line:1.5,plane:1.1},dali:{stun:[800,800,1500]},warhol:{again:.95},
  titian:{layer:.4,most:3},ingres:{line:.7},daumier:2.1,duchamp:[.26,.34,.42,.5,.58],magritte:{power:.45,men:6},lichtenstein:{around:.6},
  raphael:2.5,guggenheim:{mana:10},kauffman:{heal:.8,children:3},friedrich:{calm:.15},millet:{now:1,later:1.6},
  signac:{speed:.05,most:.25},vermeer:{beside:.6},miro:{star:.6},indiana:{heal:1.6,all:.35},dufy:2
 };
 // Special rules of the ten revived masterpieces (items 44-53). Their plain stats and texts are in artists.js; check.mjs compares the texts with these.
 const revival={
  wing:{range:2,most:3,speed:.2},                     // 니케: longer reach, and more of it with every enemy she brings down
  coil:{range:1,men:2,every:5000,first:1000,time:3000,slow:.1}, // 라오콘: far-reaching enemies must come close
  leap:{fly:500,time:1500,guard:.2},                  // 라스코: jumps into the last row
  rise:{wait:1500,hp:.7},                             // 투탕카멘: stands up again, once
  stone:{power:.7},                                   // 로제타석: every skill a second time
  milo:{mana:26},                                     // 밀로의 비너스: mana a second in place of basic attacks
  army:{hp:1,atk:1},                                  // 병마용: a clay soldier with this share of the wearer
  censer:{every:2000,heal:.05,mana:6,near:3},         // 백제금동대향로
  gaze:{every:5000,first:1000,near:3,time:4000,weak:.15}, // 네페르티티: enemies close by see only her
  crown:{coins:3}                                     // 천마총 금관: paint for each enemy brought down (board.js pays)
 };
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
  // A clay soldier stands on the nearest free tile of the own half. Like the phantom it belongs to this battle only:
  // it does not count for the result or the length of the fight, and allies do not heal it.
  for(const [side,group] of rosters.entries())for(const u of group)if(u.equip?.army){
   const free=cells.slice(0,28).map(i=>side?27-i:28+i).filter(pos=>!teams[side].some(v=>v.pos===pos));
   const pos=free.sort((p,q)=>distance(p,u.pos)-distance(q,u.pos)||(side?row(q)-row(p):row(p)-row(q)))[0];
   if(pos===undefined)continue;
   const hp=Math.round(u.max*revival.army.hp);
   const man={side,pos,id:-2,star:1,role:'괴물',hp,max:hp,atk:u.atk*revival.army.atk,crit:0,first:0,extra:0,res:.1,heal:0,execute:0,equip:{},soldier:true};
   teams[side]=[...teams[side],man];
   hooks.soldier?.(man,u)
  }
  const units=teams.flat();
  const size=Math.max(...rosters.map(g=>g.length));
  let time=0,reverse=false;
  for(const u of units){
   const [range,step,speed,full]=roles[u.role],cap=full&&u.castAt||full;
   u.equip??={};
   const reach=range+(u.equip.wing?revival.wing.range:0);
   Object.assign(u,{range:reach,reach,step,period:1000/(speed*(u.speedRate||1)),cap,mana:Math.min(cap,u.startMana||0),shield:u.tank?.texture?Math.round(u.max*u.tank.texture):u.tank?.startShield||0,ready:0,pigment:0,
    lane:u.pos%7,draws:0,guardUntil:0,fracturedUntil:0,weakness:0,slowUntil:0,hasteUntil:0,weakUntil:0,weakRate:0,briskUntil:0,exposedUntil:0,calmUntil:0,stunUntil:0,facetUntil:0,paceUntil:0,paceRate:0,tempo:0,casts:0,drips:[],evaded:false,double:false,
    flyUntil:0,shyUntil:0,boundUntil:0,gazeUntil:0,gazeBy:null,idolUntil:0,riseAt:0,risen:false,wins:0,echo:0});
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
   if(time<a.weakUntil){amount*=1-a.weakRate;piercing*=1-a.weakRate}
   piercing*=tempo;
   amount*=tempo*(1+(a.passion||0)*Math.min(1,2*(1-a.hp/a.max)));
   // Skills and basic hits keep separate resistances. True damage bypasses both.
   const magic=a.role==='마법사'||a.role==='수호요정';
   const block=(magic?b.equip.magic:b.equip.armor)||0;
   const boost=(a.equip.giant&&b.role==='탱커'?1.2:1)*(a.casting?a.skillCrit:1)*(time<b.exposedUntil?1+craft.manRay.expose:1)*(time<b.calmUntil?1-craft.friedrich.calm:1);
   let hit=Math.max(0,Math.round(((amount-piercing)*(1-res)*(1-block)+piercing)*(guard ? .6 : 1)*boost));
   if(time<b.idolUntil)hit=0;
   if(time<b.shyUntil)hit=Math.round(hit*(1-revival.leap.guard));
   if(time<b.facetUntil)hit=Math.min(hit,Math.round(b.max*craft.braque.limit));
   const before=b.hp;
   b.hp=Math.max(b.pinnacle&&b.side===guaranteed?1:0,b.hp-Math.max(0,hit-b.shield));
   b.shield=Math.max(0,b.shield-hit);
   // Under the gold mask the fallen stand still, out of reach, and rise once.
   if(b.equip.rise&&!b.risen&&b.hp<=0){
    b.risen=true;b.hp=1;b.riseAt=b.idolUntil=time+revival.rise.wait;stun(b,revival.rise.wait);
    hooks.idol?.(b,revival.rise.wait)
   }
   if(before>0&&b.hp<=0&&!b.illusion)triumph(a);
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
  // a has brought an enemy down.
  function triumph(a){
   const w=revival.wing;
   if(a.equip.wing&&a.wins<w.most){a.wins++;a.reach++;a.range++;a.tempo+=w.speed;hooks.reach?.(a)}
   if(a.equip.crown)hooks.crown?.(a)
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
  // Attack speed gained so far, from items, synergies and skills.
  const haste=a=>a.tempo+.04*(a.strokes||0)+(a.equip.speed||0)+(a.equip.dance ? .04*Math.min(10,Math.floor(time/1000)):0);
  // Skill power: items, then the artist's way of fighting (`ways` in artists.js). For quick hands the attack speed counts too.
  function skillBoost(a){
   return (a.echo||1)*(1+(a.equip.spell||0)+(a.equip.mona?Math.min(5,Math.floor(time/5000))*.1*a.equip.mona:0))*(a.skillRate||1)*(a.quick?1+a.quick*haste(a):1)
  }
  // What a skill multiplies: the attack, or the artist's own strength when attack items do not count.
  const might=a=>a.power??a.atk;
  function skillPower(a){return basePower(a)*skillBoost(a)}
  function basePower(a){
   if(a.role==='탱커')return a.max*.25;
   if(a.role==='수호요정')return might(a)*(a.id===1?craft.renoir:1.8);
   if(a.role==='마법사')return might(a)*(a.id===gogh.id?gogh.power:a.id===0?craft.monet:1.35);
   return might(a)*(a.shotPower||(a.id===heartfield.id?heartfield.power:a.role==='전사'?1.6:1.8))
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
     hooks.heal(a,t.hp-before,t)
    }else damage(a,t,amount);
    hooks.print?.(a,t)
   }
  }
  // Building blocks for the personal skills below.
  const force=(a,m)=>might(a)*m*skillBoost(a);
  const quiet=(a,t,n)=>{const m=t.mana;damage(a,t,n);t.mana=m}; // Repeated hits give mana only once.
  const guard=(t,n)=>{t.shield=Math.max(t.shield,n)};
  const wall=(a,k=1)=>guard(a,a.max*.25*k*skillBoost(a));
  function mend(a,t,n){
   const before=t.hp,full=before+n*t.recovery;
   t.hp=Math.min(t.max,full);hooks.heal(a,t.hp-before,t);
   return Math.max(0,full-t.max)
  }
  const quicken=(t,rate,ms)=>{t.paceRate=time<t.paceUntil?Math.max(t.paceRate,rate):rate;t.paceUntil=time+ms};
  const weaken=(t,rate,ms)=>{t.weakRate=time<t.weakUntil?Math.max(t.weakRate,rate):rate;t.weakUntil=Math.max(t.weakUntil,time+ms)};
  const stun=(t,ms)=>{t.stunUntil=Math.max(t.stunUntil,time+ms)};
  const byHurt=g=>g.filter(u=>!u.illusion).sort((p,q)=>p.hp/p.max-q.hp/q.max);
  const nearest=(a,g)=>g.filter(u=>u!==a&&!u.illusion).sort((p,q)=>distance(a.pos,p.pos)-distance(a.pos,q.pos));
  const around=(c,g,r=1)=>g.filter(t=>alive(t)&&distance(t.pos,c.pos)<=r);
  const sameRow=(c,g)=>g.filter(t=>row(t.pos)===row(c.pos));
  const strikeAll=(a,g,m)=>{for(const t of g)damage(a,t,force(a,m))};
  // Health and shield taken from t by hit().
  const taken=(t,hit)=>{const before=t.hp+t.shield;hit();return Math.max(0,before-t.hp-t.shield)};
  // Personal skills by artist id: caster, target, living allies, living enemies.
  // They return whoever the effect should point at when that is not the target.
  const arts={
   // Tanks
   4(a){wall(a,1+Math.min(craft.cezanne.most,craft.cezanne.grow*(a.casts-1)));return a},
   31(a,b,friends){wall(a);mend(a,byHurt(friends)[0],a.max*craft.canova.heal*skillBoost(a));return a},
   39(a,b){
    wall(a);damage(a,b,a.max*craft.courbet.hit*skillBoost(a));
    b.weakness=Math.max(time<b.fracturedUntil?b.weakness:0,craft.courbet.crack);b.fracturedUntil=time+3000;return a
   },
   77(a,b,friends){wall(a);for(const t of friends)if(distance(a.pos,t.pos)===1)quicken(t,craft.rouault.speed,3000);return a},
   68(a,b,friends,foes){wall(a);for(const t of nearest(a,foes).slice(0,2))weaken(t,craft.goya.weaken,3000);return a},
   70(a){const {low,high}=craft.arp;guard(a,a.max*(low+(high-low)*random())*skillBoost(a));return a},
   50(a){wall(a);a.facetUntil=time+3000;return a},
   58(a,b){wall(a);stun(b,craft.oldenburg.stun);return a},
   // Warriors
   5(a,b){mend(a,a,craft.gauguin.drink*taken(b,()=>damage(a,b,force(a,craft.gauguin.power))))},
   12(a,b,friends,foes){
    damage(a,b,force(a,1.6));
    const behind=foes.filter(t=>t!==b&&alive(t)&&distance(t.pos,b.pos)===1&&distance(t.pos,a.pos)===2).sort((p,q)=>(a.side?1:-1)*(p.pos-q.pos))[0];
    if(behind)damage(a,behind,force(a,craft.durer.pierce))
   },
   17(a,b,friends){damage(a,b,force(a,1.6));for(const t of [a,...nearest(a,friends).slice(0,2)])guard(t,t.max*craft.david.shield*skillBoost(a))},
   34(a,b){damage(a,b,force(a,1.6+craft.gericault.rage*(1-a.hp/a.max)))},
   35(a,b,friends){damage(a,b,force(a,1.6));for(const t of [a,...nearest(a,friends).slice(0,2)])quicken(t,craft.delacroix.speed,3000)},
   45(a,b){damage(a,b,force(a,craft.vlaminck.power));b.drips.push({from:a,amount:force(a,craft.vlaminck.drip)/6,left:6})},
   69(a,b){damage(a,b,force(a,1.6));a.tempo=Math.min(craft.eakins.most,a.tempo+craft.eakins.speed)},
   72(a,b){damage(a,b,force(a,1.6));a.mana=Math.floor(random()*(craft.picabia.mana+1))},
   76(a,b){guard(a,craft.hamilton.paste*taken(b,()=>damage(a,b,force(a,1.6))))},
   62(a,b,friends,foes){damage(a,b,force(a,a.shotPower));strikeAll(a,around(b,foes).filter(t=>t!==b),craft.haring.around)},
   // Mages
   3(a,b,friends,foes){
    const hit=around(b,foes),far=foes.filter(t=>!hit.includes(t));
    strikeAll(a,hit,gogh.power);
    for(let i=0;i<craft.gogh.stars&&far.length;i++)damage(a,far.splice(Math.floor(random()*far.length),1)[0],force(a,craft.gogh.star))
   },
   10(a,b,friends,foes){strikeAll(a,around(b,foes),1.35);mend(a,byHurt(friends)[0],force(a,craft.botticelli.heal))},
   36(a,b,friends,foes){strikeAll(a,sameRow(b,foes),craft.turner)},
   71(a,b,friends,foes){for(const t of around(b,foes)){damage(a,t,force(a,1.35));t.exposedUntil=time+3000}},
   75(a,b,friends,foes){
    let best=b,most=around(b,foes).length;
    for(const t of foes){const n=around(t,foes).length;if(n>most){most=n;best=t}}
    strikeAll(a,around(best,foes),1.35);return best
   },
   47(a,b,friends,foes){strikeAll(a,around(b,foes),1.35);for(const t of [a,...nearest(a,friends).slice(0,craft.matisse.allies)])quicken(t,craft.matisse.speed,3000)},
   48(a,b,friends,foes){
    const {dot,line,plane}=craft.kandinsky,turn=(a.casts-1)%3;
    if(!turn)damage(a,b,force(a,dot));
    else if(turn===1)strikeAll(a,sameRow(b,foes),line);
    else strikeAll(a,around(b,foes,2),plane)
   },
   57(a,b,friends,foes){for(const t of around(b,foes)){damage(a,t,force(a,1.35));stun(t,craft.dali.stun[a.star-1])}},
   60(a,b,friends,foes){
    const hit=around(b,foes);strikeAll(a,hit,1.35);
    const next=hit.some(t=>!alive(t))&&nearest(b,foes.filter(alive))[0];
    if(next)strikeAll(a,around(next,foes),craft.warhol.again)
   },
   // Marksmen
   11(a,b){damage(a,b,force(a,1.8+craft.titian.layer*Math.min(craft.titian.most,a.casts-1)))},
   14(a,b,friends,foes){
    damage(a,b,force(a,1.8));
    const far=foes.filter(t=>t!==b&&alive(t)).sort((p,q)=>distance(a.pos,q.pos)-distance(a.pos,p.pos))[0];
    if(far)damage(a,far,force(a,craft.ingres.line))
   },
   38(a,b,friends,foes){const t=foes.filter(t=>!t.illusion).sort((p,q)=>q.atk-p.atk)[0]||b;damage(a,t,force(a,craft.daumier));return t},
   52(a,b,friends,foes){combo(a,b,foes,craft.duchamp)},
   51(a,b,friends,foes){combo(a,b,foes,Array(3).fill(a.shotPower/3))},
   56(a,b,friends,foes){
    for(let i=0;i<craft.magritte.men;i++){
     const g=foes.filter(alive);if(!g.length)return;
     quiet(a,g[Math.floor(random()*g.length)],force(a,craft.magritte.power))
    }
   },
   61(a,b,friends,foes){damage(a,b,force(a,a.shotPower));strikeAll(a,around(b,foes).filter(t=>t!==b),craft.lichtenstein.around)},
   // Guardians
   7(a,b,friends){
    const g=byHurt(friends),lost=g.reduce((n,t)=>n+t.max-t.hp,0),n=Math.min(lost,force(a,craft.raphael));
    if(lost)for(const t of g)mend(a,t,n*(t.max-t.hp)/lost);
    return g[0]
   },
   30(a,b,friends){
    const t=byHurt(friends)[0],star=favorite(friends);mend(a,t,force(a,1.8));
    if(star)star.mana=Math.min(star.cap,star.mana+craft.guggenheim.mana);
    return t
   },
   32(a,b,friends){const g=byHurt(friends).slice(0,craft.kauffman.children);for(const t of g)mend(a,t,force(a,craft.kauffman.heal));return g[0]},
   33(a,b,friends){const t=byHurt(friends)[0];mend(a,t,force(a,1.8));t.calmUntil=time+2000;return t},
   37(a,b,friends){
    const t=byHurt(friends)[0];mend(a,t,force(a,craft.millet.now));
    t.drips.push({from:a,amount:force(a,craft.millet.later)/6,left:6,heal:true});return t
   },
   41(a,b,friends){const t=byHurt(friends)[0];mend(a,t,force(a,1.8));t.tempo=Math.min(craft.signac.most,t.tempo+craft.signac.speed);return t},
   44(a,b,friends){const t=byHurt(friends)[0],over=mend(a,t,force(a,craft.dufy));if(over)guard(t,over);return t},
   67(a,b,friends){const t=byHurt(friends)[0];mend(a,t,force(a,1.8));for(const u of friends)if(distance(u.pos,t.pos)===1)mend(a,u,force(a,craft.vermeer.beside));return t},
   54(a,b,friends){
    const t=byHurt(friends)[0];mend(a,t,force(a,1.8));
    const far=nearest(t,friends).filter(u=>u.hp<u.max).pop();if(far)mend(a,far,force(a,craft.miro.star));
    return t
   },
   59(a,b,friends){const [t,...rest]=byHurt(friends);mend(a,t,force(a,craft.indiana.heal));for(const u of rest)mend(a,u,force(a,craft.indiana.all));return t}
  };
  arts[43]=arts[77]; // The retired early Braque, for games already under way.
  // Several blows in a row. When the target falls, the rest go to the nearest enemy.
  function combo(a,t,foes,blows){
   for(const [i,m] of blows.entries()){
    if(!alive(t))t=nearest(a,foes.filter(alive))[0];
    if(!t)return;
    (i?quiet:damage)(a,t,force(a,m))
   }
  }
  function cast(a,b,friends,foes){
   a.mana=0;a.casts++;
   if(arts[a.id])return arts[a.id](a,b,friends,foes);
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
    hooks.heal(a,t.hp-before,t);return t
   }else if(a.gridPower){
    // Use the logical 7 × 8 board even though odd rows are offset on screen.
    const targets=foes.filter(t=>row(t.pos)===row(b.pos)||t.pos%7===b.pos%7);
    for(const t of targets)damage(a,t,force(a,a.gridPower));
    hooks.grid?.(a,b,targets)
   }else if(a.role==='마법사'){
    for(const t of foes)if(distance(t.pos,b.pos)<=1){
     const power=skillPower(a);
     damage(a,t,power);
     if(a.id===hausmann.id)drain(t,hausmann.mana);
     if(a.id===0)t.slowUntil=time+2000;
     if(a.id===26&&alive(t))damage(a,t,power*.35)
    }
   }else{
    const power=skillPower(a);
    if(a.id===heartfield.id)b.shield=0;
    damage(a,b,power,a.id===29?power:0);
    if(a.id===houdon.id)weaken(b,houdon.weaken,houdon.time);
    if(a.id===hals.id)a.briskUntil=time+hals.time
   }
  }
  // The Rosetta Stone says it once more: the same skill, weaker, with nothing counted twice. On b, or the nearest enemy left.
  function again(a,b,friends,foes){
   const t=alive(b)?b:foes.filter(alive).sort((p,q)=>distance(a.pos,p.pos)-distance(a.pos,q.pos))[0];
   if(!t)return;
   const {mana,casts}=a;
   a.echo=revival.stone.power;a.casts=casts-1;
   const recipient=cast(a,t,friends.filter(alive),foes.filter(alive))||t;
   a.echo=0;a.casts=casts;a.mana=mana;
   hooks.echo?.(a,recipient)
  }
  // What revived masterpieces do by the clock.
  function watch(u){
   const {coil,gaze,censer,milo,rise}=revival,due=r=>time%r.every===(r.first||0);
   u.range=time<u.boundUntil?Math.min(u.reach,coil.range):u.reach;
   if(u.riseAt&&time>=u.riseAt){u.riseAt=0;u.hp=Math.max(u.hp,u.max*rise.hp);hooks.rise?.(u)}
   if(u.equip.coil&&due(coil)){
    const men=teams[1-u.side].filter(t=>alive(t)&&!t.illusion&&t.reach>1&&time>=t.boundUntil)
     .sort((p,q)=>q.reach-p.reach||q.atk-p.atk).slice(0,coil.men);
    for(const t of men){t.boundUntil=time+coil.time;weaken(t,coil.slow,coil.time)}
    if(men.length)hooks.coil?.(u,men,coil.time)
   }
   if(u.equip.gaze&&due(gaze)){
    const men=teams[1-u.side].filter(t=>alive(t)&&distance(t.pos,u.pos)<=gaze.near);
    for(const t of men){t.gazeBy=u;t.gazeUntil=time+gaze.time;weaken(t,gaze.weak,gaze.time)}
    if(men.length)hooks.gaze?.(u,men,gaze.time)
   }
   if(u.equip.censer&&due(censer)){
    const men=rosters[u.side].filter(t=>alive(t)&&distance(t.pos,u.pos)<=censer.near);
    for(const t of men){t.hp=Math.min(t.max,t.hp+t.max*censer.heal*t.recovery);t.mana=Math.min(t.cap,t.mana+censer.mana)}
    hooks.scent?.(u,men)
   }
   if(u.equip.milo&&time%500===0)u.mana=Math.min(u.cap,u.mana+milo.mana/2)
  }
  // The hunt of Lascaux: over all heads to the enemy farthest back, before anyone else has moved.
  function leap(u,occupied){
   const {fly,time:shy}=revival.leap;
   const t=teams[1-u.side].filter(t=>alive(t)&&!t.illusion).sort((p,q)=>(u.side?row(q.pos)-row(p.pos):row(p.pos)-row(q.pos))||p.max-q.max)[0];
   const dest=t&&near[t.pos].filter(n=>!occupied.has(n)).sort((p,q)=>distance(p,u.pos)-distance(q,u.pos))[0];
   if(dest===undefined)return;
   occupied.add(dest);u.target=t;u.move={dest,end:time+fly};u.flyUntil=time+fly;u.shyUntil=time+fly+shy;
   hooks.move(u,dest,fly)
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
     if(time<=u.briskUntil)u.ready-=50*hals.haste;
     if(time<=u.paceUntil)u.ready-=50*u.paceRate
    }
    if(u.move&&time>=u.move.end){u.pos=u.move.dest;u.move=null}
    occupied.add(u.pos);
    if(u.move)occupied.add(u.move.dest)
   }
   // Paint still running and seeds still growing: one step every half second.
   if(time%500===0)for(const u of live){
    for(const d of u.drips){
     if(!alive(u))break;
     if(d.heal)mend(d.from,u,d.amount);else quiet(d.from,u,d.amount);
     d.left--
    }
    u.drips=u.drips.filter(d=>d.left)
   }
   for(const u of live){
    u.stunned=time<u.stunUntil;
    watch(u);
    u.recovery=pearls.some(p=>p.side!==u.side&&alive(p)&&distance(u.pos,p.pos)<=2) ? .7 : 1;
    if(u.equip.lily&&time%2000===0)u.hp=Math.min(u.max,u.hp+u.max*.03*u.recovery)
   }
   if(time===50)for(const u of live)if(u.equip.leap)leap(u,occupied);
   // Alternate priority for contested tiles. Keep both cells reserved in transit.
   reverse=!reverse;
   const attacks=[];
   for(const u of reverse?live:live.reverse()){
    if(u.illusion||u.stunned||!alive(u)||time<u.flyUntil)continue;
    const foes=time<u.gazeUntil&&alive(u.gazeBy)?[u.gazeBy]:teams[1-u.side].filter(alive);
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
     if(a.equip.stone)again(a,b,friends,foes);
     // Each cast pays once, regardless of the number of targets or prints.
     if(a.equip.sunrise)a.hp=Math.min(a.max,a.hp+a.max*a.equip.sunrise*a.recovery);
     if(a.equip.refund)a.mana=Math.min(a.cap,a.mana+a.equip.refund);
     a.casting=false;
     a.ready=Math.max(a.ready,time+300)
    }else if(!a.equip.milo){
     const missed=sidestep(a,b,occupied);
     a.draws++;
     if(!missed){
      if(a.fracture){b.weakness=a.fracture;b.fracturedUntil=time+3000}
      hooks.attack(a,b,friends,damage);
      portal(a,b);
      if(a.flow)a.strokes=Math.min(5,(a.strokes||0)+1)
     }
     a.mana=Math.min(a.cap,a.mana+10+(a.equip.clock?5:0)+(a.pure?a.equip.muse||0:0));
     a.ready=time+a.period/(1+haste(a));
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
 return {create,roles,distance,pace,paceAt,craft,revival,gogh,cassatt,houdon,constable,falconet,hals,hausmann,heartfield,patron,patronTarget}
})();
