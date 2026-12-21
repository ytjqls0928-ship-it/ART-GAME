const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=['artists.js','combat.js','stock.js','surreal.js'].map(file=>fs.readFileSync(__dirname+'/'+file,'utf8')).join('\n');
const {A,C,S,D,pool}=Function(source+';return {A:Atelier,C:Combat,S:Studio,D:Dream,pool:poolTools(Atelier.painters, Atelier.unit,[7,14,20],()=>1)}')();
const one=A.painters.flatMap((p,i)=>p.c===1?[i]:[]);
assert.equal(one.length,14);
assert.deepEqual(one,one.map((_,i)=>pool.starter(()=>(i+.5)/14)));
const left=pool.availableStock([]);
const size=Object.groupBy(one,id=>A.painters[id].tags[0]);
const grouped={};
for(let n=0;n<1100;n++){
 const id=pool.drawArtist(one,left,1,()=>(n+.5)/1100);
 const school=A.painters[id].tags[0];grouped[school]=(grouped[school]||0)+1
}
assert.equal(Object.keys(grouped).length,Object.keys(size).length);
assert(Object.values(grouped).every(n=>n===100));
left[9]=0;assert.equal(pool.drawArtist([9,10],left,1,()=>0),10);
assert.equal(pool.drawArtist([9],left,3),undefined);
assert.equal(S.all.length,44);
assert.equal(S.finished.length,36);
for(const a of S.base)for(const b of S.base){
 const out=S.recipe(a,b);
 assert(S.finished.includes(out));
 assert.equal(out,S.recipe(b,a));
 const bag=S.ids.map(()=>0);
 bag[a]++;bag[b]++;
 assert(S.craft(bag,out));assert.equal(bag[out],1);
 assert.equal(bag[a]+bag[b],0);
 assert(!S.craft(bag,out));assert.equal(bag[out],1);
 for(const other of S.ids)assert.equal(S.recipe(out,other),undefined)
}
assert.equal(new Set(S.finished.map(i=>S.all[i].parts.slice().sort().join())).size,36);
for(const [i,id] of S.finished.entries()){
 const parts=S.all[id].parts;
 assert.equal(S.recipe(...parts),id);assert.equal(S.recipe(parts[1],parts[0]),id);
 const bag=S.open(()=>(i+.5)/S.finished.length);
 assert.deepEqual(S.finished.filter(k=>S.can(bag,k)),[id]);
 assert(S.craft(bag,id));assert(!S.craft(bag,id));assert.equal(bag.reduce((a,b)=>a+b),1);
 const u=A.unit(8);
 assert.equal(S.equip(bag,u,id),'');
 bag[id]++;
 assert(S.equip(bag,u,id));assert.equal(bag[id],1);
 S.remove(bag,u,0);assert.equal(bag[id],2);
}
{
 const bag=S.ids.map(()=>0),u={items:[1,9]},v={items:[9,13,0]};
 S.transfer(bag,v,u);assert.deepEqual(u.items,[1,9,13]);assert.equal(bag[9],1);assert.equal(bag[0],1);
 assert(S.equip(bag,u,0));
 S.transfer(bag,u);assert.equal(bag.reduce((a,b)=>a+b),5);
 const owner={technique:'shift',units:Array(37).fill(null)},q={gear:bag,transformed:0};
 [53,54,55].forEach((id,i)=>owner.units[i]={...A.unit(id),items:[0,9,13]});
 owner.units[28]={...A.unit(60),items:[3,10,12]};
 for(let r=1;r<=30;r++){
  const old=owner.units[0].items.slice();
  assert(D.change(owner,q,r));assert(!D.change(owner,q,r));
  assert.deepEqual(owner.units[28].items,[3,10,12]);
  const curr=owner.units[0].items;
  assert(curr.every((id,i)=>id!==old[i]&&(id<8)===(i===0)));
  assert.notEqual(curr[1],curr[2]);assert.equal(q.gear.reduce((a,b)=>a+b),5)
 }
}
const hooks={attack:A.strike,move(){},effect(){},heal(){}};
function piece(id,side,items=[]){
 const u={...A.unit(id),items},g=[u];
 return {id,side,role:A.roles[id],pos:side?24:31,...A.stats(u,g,{units:g},0)}
}
function duel(item,foe=8){
 const a=piece(61,0,[item]),b=piece(foe,1);a.crit=0;
 const tick=C.create([[a],[b]],hooks);b.ready=Infinity;
 return {a,b,tick}
}
for(const id of one){
 const a=piece(id,0),b={id:undefined,side:1,role:'괴물',pos:17,...A.stats({monster:true},[],{})};a.pos=38;
 const tick=C.create([[a],[b]],hooks);let result;while(!result)result=tick();
 assert.equal(result,'승리',A.names[id]);
}
{
 const {a,b,tick}=duel(8);assert.equal(a.max,160);tick();assert.equal(b.recovery,.7);
 assert.equal(duel(10).a.max,200);
 const m=duel(11);m.a.hp=50;for(let n=0;n<40;n++)m.tick();assert.equal(m.a.hp,53);
 const w=duel(9);w.a.hp=45;w.a.ready=Infinity;w.b.ready=0;w.tick();assert(w.a.shield===20&&w.a.saved);
 const c=duel(14);c.tick();assert.equal(c.a.mana,25);
 const l=duel(19);l.a.hp=20;l.tick();assert(l.a.hp>20);
 const x=duel(16);x.tick();assert.equal(x.b.max-x.b.hp,42);
 const glove=duel(15);glove.a.crit=1;glove.a.mana=50;glove.tick();assert.equal(glove.b.max-glove.b.hp,91);
 const h=duel(13);h.a.mana=50;h.tick();assert.equal(h.b.max-h.b.hp,71);
 const j=duel(12);j.a.ready=Infinity;for(let i=0;i<100;i++)j.tick();
 j.a.mana=50;j.tick();assert.equal(j.b.max-j.b.hp,66);
 const t=duel(17);t.a.crit=1;t.tick();assert.equal(t.b.max-t.b.hp,81);
 const d=duel(18);d.tick();assert(d.a.ready<1050)
}
{
 for(const id of S.finished){
  const {a,b,tick}=duel(id);
  for(let j=0;j<1200&&!tick();j++){}
  for(const fighter of [a,b])for(const k of ['hp','atk','mana','shield','ready']){
   if(k==='ready'&&fighter===b)continue;
   assert(Number.isFinite(fighter[k]),S.all[id].name+' '+k)
  }
 }
 const blue=duel(38);
 assert.equal(blue.a.mana,20);blue.a.mana=blue.a.cap;blue.tick();
 assert.equal(blue.a.mana,10);
 const dawn=duel(26);dawn.a.hp=50;dawn.a.mana=dawn.a.cap;dawn.tick();
 assert.equal(dawn.a.hp,59);
 const armor=duel(29);assert.equal(armor.a.shield,12);assert.equal(armor.a.equip.armor,.25);
 const wall=duel(30);assert.equal(wall.a.equip.armor,.15);assert.equal(wall.a.equip.magic,.18);
 const stars=duel(40);assert.equal(stars.a.first,.3);stars.tick();assert.equal(stars.a.first,0);
 const art=piece(61,0,[43]);assert.equal(art.crit,.35);
 const unit=A.unit(0),bag=S.ids.map(()=>0);
 for(const id of [30,42,43]){
  bag[id]++;assert.equal(S.equip(bag,unit,id),'');
  assert.equal(A.stats(unit,[unit],{units:[unit],gifts:[15]},0).max,Math.round(100*(1+unit.items.length*.05)))
 }
 S.transfer(bag,unit);assert.deepEqual([bag[30],bag[42],bag[43]],[1,1,1])
}
console.log('64 ingredient pairs, 36 recipes, gear slots, sale, shifts, Impasto and combat passed.');
