const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {Match:M,Atelier:A}=Function(['artists.js','combat.js','stock.js','match.js'].map(x=>fs.readFileSync(x,'utf8')).join('\n')+';return {Match,Atelier}')()
test('Same monthly AI perks and grade schedule for 30 seats, with independent student draws',()=>{
 const plans=Array.from({length:30},(_,i)=>M.monthlyDraft('2027-03','student'+i));
 for(let t=0;t<3;t++){
  const grade=p=>p[t][0].map(([x])=>Math.floor(x/24));
  assert.ok(t?['0,1,2','1,1,2'].includes(grade(plans[0]).join()):grade(plans[0]).every(v=>v===0));
  assert.ok(new Set(plans.map(p=>p[t][0].flat().join())).size>1);
  for(const p of plans){
   assert.deepEqual(grade(p),grade(plans[0]));
   assert.deepEqual(p[t].slice(1),plans[0][t].slice(1))
  }
 }
});
test('Identical replays and depletion for all 30 rounds against the classroom AI',()=>{
 const seat='123456abcd',season='2027-03',plan=M.monthlyDraft(season,seat);
 for(let r=1;r<=30;r++){
  const units=Array(37).fill(null);
  const ids=A.builds[r%A.builds.length][1];
  ids.forEach((id,i)=>units[i*3]={...A.unit(id),star:2,items:[8,19,20]});
  const p={round:r,units,gifts:[7,14,20].flatMap((at,i)=>r>=at?[plan[i][0][0][1]]:[]),level:8,
    seat,season,life:100,paint:35,botDamage:[0,0,0]};
  const result=M.score(p,r);
  assert.deepEqual(M.score(p,r),result);
  assert.ok(result.life>=0&&result.life<=100);
  assert.equal(result.won,result.life===100);
  assert.ok(result.botDamage.every(x=>x>=0&&x<=100))
 }
});
