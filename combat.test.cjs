const assert=require('node:assert/strict');
const Combat=Function(require('fs').readFileSync(__dirname+'/combat.js','utf8')+';return Combat')();
const {distance}=Combat;
function unit(side,pos,role){
 return {side,pos,role,hp:150,max:150,atk:25,res:0}
}
const events=new Set();
function run(teams){
 const tick=Combat.create(teams,{
  move(a,n){assert.equal(distance(a.pos,n),1)},
  attack(a,b,group,hit){
   assert(!a.move && a.hp && b.hp && a.side!==b.side);
   assert(distance(a.pos,b.pos)<=a.range);
   hit(a,b,a.atk)
  },
  effect(a){if(a.cap&&!a.mana)events.add(a.role)},
  heal(a,n){assert(n>=0)}
 });
 for(let i=0;i<1200;i++){
  const result=tick(),taken=new Set();
  for(const u of teams.flat().filter(u=>u.hp)){
   for(const n of u.move?[u.pos,u.move.dest]:[u.pos]){
    assert(!taken.has(n));taken.add(n)
   }
  }
  if(result)return result
 }
 assert.fail('timeout')
}
const shooter=unit(0,38,'명사수');
run([[shooter],[unit(1,17,'괴물')]]);
assert.equal(shooter.pos,38);
const roles=Object.keys(Combat.roles);
for(let i=0;i<60;i++){
 const teams=[0,1].map(side=>Array.from({length:1+i%9},(_,j)=>{
  const p=(j*5+i)%28;
  return unit(side,side?27-p:28+p,roles[(i+j+side)%6])
 }));
 run(teams)
}
assert.equal(events.size,5);
console.log('61 battles passed',events)
