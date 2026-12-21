const assert=require('node:assert/strict');
const factory=Function(require('fs').readFileSync(__dirname+'/stock.js','utf8')+';return poolTools')();
const {availableStock,weightedArtist}=factory([1,2,3,4,5,5].map(c=>({c})));
const group=Array.from({length:4},()=>({life:100,units:[{id:0,star:3}]}));
assert.deepEqual(availableStock(group),[12,30,21,15,10,10]);
group[1].units[28]={id:4,star:3};
const before=availableStock(group);
assert.equal(before[4],1);
const saved=Math.random;
Math.random=()=>.25;
assert.equal(weightedArtist([4,5],before),5);
group[1].life=0;
assert.equal(weightedArtist([4,5],availableStock(group)),4);
group[2].units.push({id:4,star:2});
assert.equal(availableStock(group)[4],7);
group[2].units.pop();
assert.equal(availableStock(group)[4],10);
Math.random=saved;
console.log('Stock, release and weighted draws passed')

const {shopWeights,odds}=factory([]);
const byLevel=[
 [100,0,0,0,0],[100,0,0,0,0],[75,25,0,0,0],[55,30,15,0,0],
 [45,33,20,2,0],[30,40,25,5,0],[16,30,43,10,1],[15,20,32,30,3],
 [10,17,25,33,15],[1,4,15,30,50]
];
assert.deepEqual(odds,byLevel);
{
 const A=Function(require('fs').readFileSync(__dirname+'/artists.js','utf8')+';return Atelier')();
 const pool=factory(A.painters,A.unit);
 const id=A.names.indexOf('미켈란젤로');
 assert.equal(pool.odds.findIndex(row=>row[A.cost(id)-1]>0)+1,4);
 assert.equal(pool.availableStock([])[id],21);
 const team=[{life:100,units:[{id,star:3},{id,star:2}]}];
 assert.equal(pool.availableStock(team)[id],9);
 team[0].life=0;
 assert.equal(pool.availableStock(team)[id],21)
}
for(const [i,base] of byLevel.entries()){
 assert.deepEqual(shopWeights(i+1,[true,true,true,true,true]),base);
 for(let mask=0;mask<32;mask++){
  const available=base.map((_,j)=>Boolean(mask&(1<<j)));
  const row=shopWeights(i+1,available);
  const total=row.reduce((a,b)=>a+b);
  const hasStock=base.some((w,j)=>w&&available[j]);
  assert.ok(Math.abs(total-(hasStock?100:0))<1e-9);
  for(let j=0;j<5;j++){
   if(!available[j]||!base[j])assert.equal(row[j],0);
   if(j>=3&&available[j]&&row.slice(0,3).some(Boolean))assert.equal(row[j],base[j])
  }
 }
}
console.log('Shop odds passed for all 10 levels and 32 availability combinations')

{
 const A=Function(require('fs').readFileSync(__dirname+'/artists.js','utf8')+';return Atelier')();
 let round=3;
 const pool=factory(A.painters,A.unit,[7,14,20],()=>round);
 const before=[[9,8,7,16,20,6,15,11],[21,22,23,0,16,20,1,2],[15,16,18,19,20,12,6,7]];
 const group=[{life:100,units:Array(37).fill(null),botDamage:[0,0,0]}];
 const lineup=bot=>[3,9,18,4,13,21,23,24].slice(0,bot.level).map(i=>bot.units[i]?.id);
 assert.deepEqual(pool.botRoster(group).map(lineup),[[9,15,8],[16,2,21],[16,15,19]]);
 for(round=3;round<=30;round++){
  const bots=pool.botRoster(group);
  assert(pool.availableStock([...group,...bots]).every(n=>n>=0));
  if(round<28)for(const bot of bots)assert(!lineup(bot).includes(6));
  else for(const [i,bot] of bots.entries())assert.deepEqual(lineup(bot).sort(),before[i].sort());
 }
 assert.equal(pool.availableStock([])[24],15);
 assert.equal(pool.odds.findIndex(row=>row[A.cost(24)-1]>0)+1,5)
}
console.log('Practice AI deployment, stock and Verrocchio tier passed')
