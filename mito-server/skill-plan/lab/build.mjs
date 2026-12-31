// Builds a measuring copy of the game's rules here (lab.gen.mjs, skills.gen.mjs). The game itself is not touched.
//   node build.mjs   then run league.mjs, artists.mjs, combos.mjs or revival.mjs
// Every must(file, old, new) below is one place in the game that the approved plan would change.
import fs from 'node:fs';
const G=new URL('../../../games/mitochess/',import.meta.url),S=new URL('./',import.meta.url);
const src=Object.fromEntries(['artists','combat','stock','match','surreal'].map(n=>[n,fs.readFileSync(new URL(n+'.js',G),'utf8')]));
const must=(f,a,b,n=1)=>{const k=src[f].split(a).length-1;if(k!==n)throw Error(f+' '+k+' '+a.slice(0,80));src[f]=src[f].split(a).join(b)};
// 1. A switch that keeps one artist from casting: LAB.mute(id,side)
must('combat','    if(a.cap&&a.mana>=a.cap){\n','    if(a.cap&&a.mana>=a.cap&&!LAB.mute?.(a)){\n');
must('combat','if(time>=u.ready||u.cap&&u.mana>=u.cap)attacks.push(u);','if(time>=u.ready||u.cap&&u.mana>=u.cap&&!LAB.mute?.(u))attacks.push(u);');
must('combat','if(inReach(t)&&(time>=u.ready||u.cap&&u.mana>=u.cap))attacks.push(u);','if(inReach(t)&&(time>=u.ready||u.cap&&u.mana>=u.cap&&!LAB.mute?.(u)))attacks.push(u);');
// 2. Who did what: damage by skill or by basic hit, shields soaked, casts and when.
must('combat','   b.shield=Math.max(0,b.shield-hit);\n','   LAB.hit?.(a,b,before-b.hp,Math.min(b.shield,hit),time);\n   b.shield=Math.max(0,b.shield-hit);\n');
must('combat','   a.mana=0;a.casts++;\n','   a.mana=0;a.casts++;LAB.cast?.(a,time);\n');
must('combat','      hooks.attack(a,b,friends,damage);\n','      a.basic=true;hooks.attack(a,b,friends,damage);a.basic=false;\n');
must('combat','     const recipient=cast(a,b,friends,foes);\n','     const had=LAB.shield&&friends.map(t=>t.shield);const recipient=cast(a,b,friends,foes);if(had)friends.forEach((t,i)=>{if(t.shield>had[i])LAB.shield(a,t,t.shield-had[i])});\n');
must('match','const tick=Combat.create(teams,{move(){},effect(){},heal(){},','LAB.start?.(teams);const tick=Combat.create(teams,{move(){},effect(){},heal(a,n,t){LAB.heal?.(a,n,t)},');
must('match','return {winner,alive:teams[winner].filter(u=>u.hp>0).length,time:(i+1)*50}','LAB.end?.(teams,winner,(i+1)*50);return {winner,alive:teams[winner].filter(u=>u.hp>0).length,time:(i+1)*50}');

must('artists',' if(from.id===29&&from.double)',' if(from.double)LAB.extra?.(from);\n if(from.id===29&&from.double)');
// 3. Ways of fighting. LAB.v={way:id=>({atk,skill,speed,mana,cap,pure,quick,love})}; empty means today's rules.
//    pure: the skill uses the full attack and ignores attack items. quick: the skill grows with attack speed. love: fitting items count more.
must('artists',' const equip=Studio.bonuses(u);\n',' const equip=Studio.bonuses(u),way=(owner.v===undefined?LAB.v:owner.v)?.way(u.id);\n if(way?.love)for(const k in way.love)if(equip[k])equip[k]*=way.love[k];\n');
must('artists',' const vigor=p.tags',' const rawAtk=baseAtk,cutAtk=Math.round(baseAtk*(way?.atk??1));\n const vigor=p.tags');
must('artists','atk:factor*(baseAtk+equip.atk+(u.gear===0?10:u.gear===2?5:0))*(1+sum(\'공격력\')+shared/100+muse.atk/100),','atk:factor*(cutAtk+equip.atk+(u.gear===0?10:u.gear===2?5:0))*(1+sum(\'공격력\')+shared/100+muse.atk/100),\n  power:way?.pure?factor*rawAtk*(1+sum(\'공격력\')+shared/100+muse.atk/100):undefined,skillMul:way?.skill??1,pace:way?.speed??1,pure:!!way?.pure,quick:way?.quick||0,capWay:way?.cap,');
must('artists','echoPower:impression?factor*p.baseAtk*scale','echoPower:impression?factor*p.baseAtk*(way?.atk??1)*scale');
must('artists','  startMana:equip.mana+','  startMana:(way?.mana??0)+equip.mana+');
must('combat','period:1000/speed','period:1000/(speed*(u.pace||1))');
must('combat','const [range,step,speed,cap]=roles[u.role];','const [range,step,speed,cap0]=roles[u.role],cap=cap0&&u.capWay||cap0;');
must('combat','const force=(a,m)=>a.atk*m*skillBoost(a);','const force=(a,m)=>(a.power??a.atk)*m*skillBoost(a);');
must('combat','   return 1+(a.equip.spell||0)+(a.equip.mona?Math.min(5,Math.floor(time/5000))*.1*a.equip.mona:0)\n','   return (1+(a.equip.spell||0)+(a.equip.mona?Math.min(5,Math.floor(time/5000))*.1*a.equip.mona:0))*(a.skillMul||1)*(a.quick?1+a.quick*(a.tempo+.04*(a.strokes||0)+(a.equip.speed||0)+(a.equip.dance ? .04*Math.min(10,Math.floor(time/1000)):0)):1)\n');
must('combat',"   if(a.role==='수호요정')return a.atk*(a.id===1?craft.renoir:1.8);","   const w=a.power??a.atk;\n   if(a.role==='수호요정')return w*(a.id===1?craft.renoir:1.8);");
must('combat',"   if(a.role==='마법사')return a.atk*(","   if(a.role==='마법사')return w*(");
must('combat',"   return a.atk*(a.shotPower||","   return w*(a.shotPower||");
must('combat','damage(a,t,a.atk*a.gridPower*skillBoost(a))','damage(a,t,force(a,a.gridPower))');
must('combat',"(a.role==='마법사'||a.role==='수호요정'?a.equip.muse||0:0)","(a.role==='마법사'||a.role==='수호요정'||a.pure?a.equip.muse||0:0)");
// 4. Ten revived masterpieces (items 44 to 53). Their numbers are in plan.mjs.
must('artists',' const ids=all.map((_,i)=>i),base=ids.slice(0,8),finished=ids.slice(8);',` const plain=all.length;
 const relics=[['사모트라케의 니케',{atk:8,speed:.15,wing:1}],['라오콘 군상',{hp:50,armor:.08,coil:1}],['라스코 동굴벽화',{atk:10,crit:.15,leap:1}],['투탕카멘의 황금 가면',{hp:40,rise:1}],['로제타석',{spell:.15,mana:15,stone:1}],['밀로의 비너스',{spell:.2,milo:1}],['병마용',{hp:50,army:1}],['백제금동대향로',{hp:50,mana:10,censer:1}],['네페르티티 흉상',{hp:60,magic:.08,gaze:1}],['천마총 금관',{atk:8,spell:.15,crown:1}]];
 LAB.relics=relics;for(const [name,mods] of relics)all.push({name,mods,effect:''});
 const ids=all.map((_,i)=>i),base=ids.slice(0,8),finished=ids.slice(8,plain);`);
must('combat','  const units=teams.flat();\n',`  const R=LAB.r;
  for(const [side,group] of rosters.entries())for(const u of group)if(u.equip?.army){
   const slots=cells.slice(0,28).map(i=>side?27-i:28+i),free=slots.filter(pos=>!teams[side].some(v=>v.pos===pos));
   const pos=free.sort((p,q)=>distance(p,u.pos)-distance(q,u.pos)||(side?row(q)-row(p):row(p)-row(q)))[0];if(pos===undefined)continue;
   const hp=Math.round(u.max*R.army.hp),man={side,pos,id:-2,star:1,role:'괴물',hp,max:hp,atk:u.atk*R.army.atk,crit:0,first:0,extra:0,res:.1,heal:0,execute:0,equip:{},soldier:true};
   teams[side]=[...teams[side],man]}
  const units=teams.flat();
`);
must('combat','   u.equip??={};\n',`   u.equip??={};u.baseRange=u.range=u.range+(u.equip.wing?R.wing.range:0);u.bindUntil=0;u.tauntUntil=0;u.tauntBy=null;u.idolUntil=0;u.riseAt=0;u.risen=false;u.wins=0;u.shyUntil=0;u.echo=0;
`);
must('combat','   if(time<b.facetUntil)hit=','   if(time<b.idolUntil)hit=0;if(time<b.shyUntil)hit=Math.round(hit*(1-R.leap.guard));\n   if(time<b.facetUntil)hit=');
must('combat','   b.shield=Math.max(0,b.shield-hit);\n',`   b.shield=Math.max(0,b.shield-hit);
   if(b.equip.rise&&!b.risen&&b.hp<=0){b.risen=true;b.hp=1;b.idolUntil=time+R.rise.wait;b.stunUntil=Math.max(b.stunUntil,time+R.rise.wait);b.riseAt=time+R.rise.wait}
   if(before>0&&b.hp<=0&&!b.illusion){if(a.equip.wing&&a.wins<R.wing.most){a.wins++;a.range++;a.baseRange++;a.tempo+=R.wing.speed}if(a.equip.crown)LAB.crown?.(a)}
`);
must('combat','   return (1+(a.equip.spell||0)','   return (a.echo||1)*(1+(a.equip.spell||0)');
must('combat','    u.stunned=time<u.stunUntil;\n',`    u.stunned=time<u.stunUntil;
    u.range=time<u.bindUntil?Math.min(u.baseRange,R.coil.range):u.baseRange;
    if(u.riseAt&&time>=u.riseAt){u.riseAt=0;u.hp=u.max*R.rise.hp}
    if(u.equip.coil&&time%R.coil.every===R.coil.first){const g=teams[1-u.side].filter(t=>alive(t)&&!t.illusion&&t.baseRange>1&&time>=t.bindUntil).sort((p,q)=>q.baseRange-p.baseRange||q.atk-p.atk);for(const t of g.slice(0,R.coil.men)){t.bindUntil=time+R.coil.time;if(R.coil.slow)t.weakRate=time<t.weakUntil?Math.max(t.weakRate,R.coil.slow):R.coil.slow,t.weakUntil=Math.max(t.weakUntil,time+R.coil.time)}}
    if(u.equip.gaze&&time%R.gaze.every===R.gaze.first)for(const t of teams[1-u.side])if(alive(t)&&distance(t.pos,u.pos)<=R.gaze.near){t.tauntBy=u;t.tauntUntil=time+R.gaze.time;if(R.gaze.weak)t.weakRate=time<t.weakUntil?Math.max(t.weakRate,R.gaze.weak):R.gaze.weak,t.weakUntil=Math.max(t.weakUntil,time+R.gaze.time)}
    if(u.equip.censer&&time%R.censer.every===0)for(const t of rosters[u.side])if(alive(t)&&distance(t.pos,u.pos)<=(R.censer.near||2)){t.hp=Math.min(t.max,t.hp+t.max*R.censer.heal*t.recovery);t.mana=Math.min(t.cap,t.mana+R.censer.mana)}
    if(u.equip.milo&&time%500===0)u.mana=Math.min(u.cap,u.mana+R.milo.mana/2);
`);
must('combat','   const attacks=[];\n',`   const attacks=[];
   if(time===50)for(const u of live)if(u.equip.leap){
    const foes=teams[1-u.side].filter(t=>alive(t)&&!t.illusion).sort((p,q)=>(u.side?row(q.pos)-row(p.pos):row(p.pos)-row(q.pos))||p.max-q.max),t=foes[0],spot=t&&near[t.pos].filter(n=>!occupied.has(n)).sort((p,q)=>distance(p,u.pos)-distance(q,u.pos))[0];
    if(spot!==undefined){occupied.add(spot);u.target=t;u.move={dest:spot,end:time+R.leap.fly};hooks.move(u,spot);u.shyUntil=time+R.leap.fly+R.leap.time;u.stunUntil=Math.max(u.stunUntil,time+R.leap.fly)}}
`);
must('combat','    const foes=teams[1-u.side].filter(alive);\n    const dist=','    const boss=time<u.tauntUntil&&alive(u.tauntBy)?u.tauntBy:null,foes=boss?[boss]:teams[1-u.side].filter(alive);\n    const dist=');
must('combat','     if(a.equip.sunrise)',`     if(a.equip.stone){const t=alive(b)?b:foes.filter(alive).sort((p,q)=>distance(a.pos,p.pos)-distance(a.pos,q.pos))[0],m=a.mana,c=a.casts;if(t){a.echo=R.stone.power;cast(a,t,friends.filter(alive),foes.filter(alive));a.echo=0}a.mana=m;a.casts=c}
     if(a.equip.sunrise)`);
must('combat','    }else{\n     const missed=sidestep(a,b,occupied);','    }else if(!a.equip.milo){\n     const missed=sidestep(a,b,occupied);');
fs.writeFileSync(new URL('lab.gen.mjs',S),'export const LAB={r:{}};\n'+['artists','combat','stock','match','surreal'].map(n=>src[n]).join('\n;\n')+'\n;export {Atelier,Combat,Studio,Muse,Match};\n');
fs.writeFileSync(new URL('skills.gen.mjs',S),"import {Atelier,Combat} from './lab.gen.mjs';\n"+fs.readFileSync(new URL('skills.js',G),'utf8')+'\nexport {Skills};\n');
