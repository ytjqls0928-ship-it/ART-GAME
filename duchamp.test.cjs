const assert=require('node:assert/strict'),fs=require('node:fs');
const source=['artists.js','duchamp.js','stock.js'].map(n=>fs.readFileSync(__dirname+'/'+n,'utf8')).join('\n');
const {Atelier:A,Dada:D,poolTools}=Function(source+';return {Atelier,Dada,poolTools}')();
const card=A.painters[D.id],u=A.unit(D.id),team=[u,{...u,star:3}],bench=Array(28).fill(null).concat(u);
assert.equal(D.id,52);
assert.deepEqual([card.name,card.c,card.role,card.baseAtk,...card.tags],['뒤샹',3,'명사수',23,...D.traits]);
assert.ok(A.schools.has(D.traits[0])&&!A.schools.has(D.traits[1])&&!A.schools.has(D.traits[2]));
for(const t of D.traits){
 assert.equal(A.count(team,t),1);
 assert.equal(A.value(t,1),1)
}
const pool=poolTools(A.painters,A.unit,[7,14,20],()=>1);
assert.equal(pool.availableStock([])[52],21);
assert.equal(pool.odds.findIndex(row=>row[2]>0)+1,4);
assert(!D.active(bench));assert(!D.active([{monster:true,id:D.id}]));
assert(D.questions.length>=30);
for(const q of D.questions){
 assert.equal(q.length,6);assert(A.names.includes(q[0]),q[0]);assert.equal(new Set(q.slice(3)).size,3)
}
assert.equal(new Set(D.questions.map(q=>q[0]+q[1])).size,D.questions.length);
const quiz=D.start(),seen=new Set();
for(let r=1;r<=30;r++){
 assert(!D.prepare(quiz,r,bench));
 assert(D.prepare(quiz,r,team));
 const q=quiz.question,options=quiz.choices.slice();
 assert(!seen.has(q));seen.add(q);
 assert.equal(D.answer(quiz,r,bench,0),undefined);
 assert.equal(D.answer(quiz,r-1,team,0),undefined);
 assert.equal(D.answer(quiz,r,team,3),undefined);
 quiz.folded=true;
 assert.equal(D.answer(quiz,r,team,0),undefined);
 assert(!D.prepare(quiz,r,[]));
 assert(D.prepare(quiz,r,[u])&&quiz.folded);
 quiz.folded=false;
 assert.equal(quiz.question,q);assert.deepEqual(quiz.choices,options);
 const correct=options.indexOf(D.questions[q][3]);
 assert(correct>=0);
 const result=D.answer(quiz,r,team,r===2?(correct+1)%3:correct);
 assert.equal(result.correct,r!==2);
 assert(!D.prepare(quiz,r,team));
 assert.equal(D.answer(quiz,r,team,correct),undefined);
 if(r===3){assert.equal(quiz.collection.length,2);assert.equal(D.exchange(quiz,3),0)}
 if(r===4){assert.equal(quiz.collection.length,3);assert.equal(D.exchange(quiz,5),0)}
}
assert.equal(seen.size,30);assert.equal(quiz.records.length,30);assert.equal(quiz.collection.length,29);
assert.equal(D.exchange(quiz,4),0);assert.equal(D.exchange(quiz,'5'),0);
for(let i=0;i<5;i++)assert.equal(D.exchange(quiz,5),10);
assert.equal(D.exchange(quiz,3),5);assert.equal(quiz.collection.length,1);
assert.equal(D.exchange(quiz,3),0);assert.equal(quiz.records.length,30);
assert.deepEqual(D.start().collection,[]);
console.log('Duchamp deck, 30 unique rounds, one attempt, folding, duplicates, roster, trading, reset passed.');
{
 const s=D.start(),slots=Array(37).fill(null);
 slots[0]=A.unit(D.id);
 for(let r=1;r<=2;r++){
  assert(D.prepare(s,r,slots));
  assert(D.answer(s,r,slots,s.choices.indexOf(D.questions[s.question][3])).correct)
 }
 slots[28]=slots[0];slots[0]=null;
 assert(!D.prepare(s,3,slots));assert.equal(s.collection.length,2);
 assert.equal(s.records.length,2);assert.equal(D.exchange(s,3),0);
 slots[1]={...A.unit(D.id),star:2};
 assert(!D.lastCopy(slots,1));assert(!D.lastCopy(slots,28));
 slots[1]=null;
 assert(!D.sold(s,slots,D.id));assert.equal(s.collection.length,2);
 assert(D.lastCopy(slots,28));slots[28]=null;
 assert(!D.sold(s,slots,21));assert.equal(s.records.length,2);
 assert(D.sold(s,slots,D.id));assert.equal(s.collection.length,0);
 assert.equal(s.records.length,0);assert.equal(D.exchange(s,3),0);
 slots[0]=A.unit(D.id);
 assert(!D.prepare(s,2,slots));assert(D.prepare(s,3,slots));
}
