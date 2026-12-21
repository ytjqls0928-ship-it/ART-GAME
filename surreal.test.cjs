const assert=require('node:assert/strict'), fs=require('node:fs');
const src=['artists.js','combat.js','stock.js','surreal.js'].map(n=>fs.readFileSync(__dirname+'/'+n,'utf8')).join('\n');
const {A,C,D,pool}=Function(src+';return {A:Atelier,C:Combat,D:Dream,pool:poolTools(Atelier.painters,Atelier.unit)}')();
const ids=A.members('초현실주의');
assert.deepEqual(ids.map(i=>[A.names[i],A.cost(i)]),[['마송',1],['미로',2],['에른스트',3],['마그리트',4],['달리',5]]);
const owner={technique:'shift',units:Array(37).fill(null)};
const make=(id,star=1,gear=-1)=>({id,star,gear});
owner.units[0]=make(53,2,0);owner.units[1]=make(54,1,1);owner.units[2]=make(53,3);
owner.units[28]=make(55,2,0);owner.units[29]=make(56,2,1);owner.units[36]=make(57,1,2);
assert.deepEqual(D.status(owner.units),{n:2,stars:1,ready:false,active:false});
owner.units[27]=make(55);
assert(!D.status(owner.units).ready);
owner.units[27].star=2;
owner.units[19]={...make(0,1,2),seal:true};
assert(D.status(owner.units).ready);
const quest={gear:[4,3,2]};
let rolls=0;
assert(D.change(owner,quest,10,()=>{rolls++;return .9}));
assert.equal(rolls,6);
assert.deepEqual(quest.gear,[1,2,6]);
assert.deepEqual([0,1,19,28,29,36].map(i=>owner.units[i].gear),[2,2,1,0,1,2]);
assert.equal(owner.units[19].seal,true);
assert(!D.change(owner,quest,10,()=>assert.fail('duplicate roll')));
const hold=owner.units[27];owner.units[27]=null;
assert(!D.change(owner,quest,11));
owner.units[27]=hold;
for(let r=11;r<=30;r++){
 const before=owner.units.map(u=>u?.gear);
 assert(D.change(owner,quest,r));
 assert(!D.change(owner,quest,r));
 assert.equal(quest.gear.reduce((a,b)=>a+b),9);
 for(let i=0;i<37;i++)if(before[i]>=0)assert.equal(owner.units[i].gear===before[i],i>=28);
 for(let i=0;i<3;i++)assert(quest.gear[i]>=owner.units.filter(u=>u?.gear===i).length)
}
assert.equal(A.stats(make(54,1,2),[make(54)],owner,0).max,125);
assert.equal(A.stats(make(54,1,2),[make(54)],owner,0).atk,26);
const hooks={move(){},heal(){},effect(){},attack:A.strike};
const unit=(id,pos,side=0,g=ids.map(id=>make(id)))=>({id,side,pos,role:A.roles[id],...A.stats(make(id),g,owner,0)});
const enemy=pos=>({side:1,pos,hp:1500,max:1500,role:'명사수',atk:0,res:0,first:0,crit:0,heal:0,extra:0});
{
 const u=unit(56,31),front=enemy(24),rear=enemy(3),hits=[];
 const tick=C.create([[u],[front,rear]],{...hooks,portal(a,t){hits.push(t.pos)}});
 tick();assert.equal(rear.hp,1500-Math.round(u.atk*1.3));
 assert.deepEqual(hits,[3]);
 u.pos=32;
 for(let i=0;i<3;i++){u.ready=0;tick()}
 assert.deepEqual(hits,[3,3]);
 assert.equal(rear.hp,1500-Math.round(u.atk*1.3)-Math.round(u.atk*.65));
 const other=enemy(25),caster=unit(56,31);
 C.create([[caster],[other]],hooks)();
 assert.equal(other.hp,1500-Math.round(caster.atk)-Math.round(caster.atk*.65))
}
{
 const u=unit(55,31),f=enemy(24),m=unit(53,32),d=unit(57,38);
 const tick=C.create([[u,m,d],[f]],hooks);
 assert.equal(u.shield,64);d.mana=40;tick();
 assert.equal(m.strokes,1);assert(f.slowUntil>0);
 for(let i=0;i<8;i++){m.ready=0;tick()}
 assert.equal(m.strokes,5)
}
{
 owner.technique='auto';const g=[unit(55,31),unit(53,30),unit(54,34)];
 let ph;const tick=C.create([g,[enemy(24)]],{...hooks,phantom(u){assert(!ph);ph=u}});
 assert(ph.illusion&&ph.hp===40&&ph.pos>=28&&ph.pos<=34&&!g.some(u=>u.pos===ph.pos));
 for(let i=0;i<79;i++)tick();
 assert(ph.hp>0&&!ph.draws);
 tick();assert.equal(ph.hp,0);
 assert.equal(g.length,3);
 const a=unit(55,31),b=enemy(24);
 const finish=C.create([[a],[b]],hooks);a.hp=0;assert.equal(finish(),'패배')
}
for(const row of D.questions){assert.equal(row.length,4);assert.equal(new Set(row.slice(1)).size,3)}
for(const r of [6,12,18,24,30]){
 for(const outcome of ['correct','wrong','timeout']){
  const show=D.exhibition(r,pool.availableStock([]));
  assert.equal(new Set(show.offers.map(c=>c.id)).size,4);
  assert(show.offers.every(c=>!D.exclusions.includes(c.id)));
  D.soloStart(show,1,0);
  D.soloAnswer(show,show.order.indexOf(outcome==='wrong'?1:0),outcome==='timeout'?15000:100,3,()=>.1);
  assert.equal(show.result,outcome);assert.equal(show.rank,outcome==='correct'?1:4);
  assert.equal(show.offers.filter(c=>c.taken).length,show.rank-1);
  D.soloAnswer(show,-1,30000,3);assert.equal(show.result,outcome)
 }
}
console.log('Surrealism, bench protection, gear, both paths of dream attacks, phantom lifetime and exhibition passed');
