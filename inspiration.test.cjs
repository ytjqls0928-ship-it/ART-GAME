const assert=require('node:assert/strict');
const {Muse:M,Atelier:A,Studio:S}=Function(require('node:fs').readFileSync(__dirname+'/artists.js','utf8')+';return {Muse,Atelier,Studio}')();
assert.equal(M.cards.length,72);
const variants=new Set();
for(let n=0;n<1000;n++){
 const seats=Array.from({length:n%4+1},(_,i)=>n+'-'+i);
 const plan=M.deal(seats);
 assert.deepEqual(plan,M.deal(seats.toReversed()));
 const seen=[new Set(),new Set(),new Set(),new Set()];
 for(const [turn,all] of plan.entries()){
  const tiers=all[0].map(a=>M.cards[a[0]].t).join('');
  if(turn===0)assert.equal(tiers,'000');
  else {assert(['012','112'].includes(tiers));variants.add(tiers)}
  const common=new Set();
  for(const [seat,pairs] of all.entries()){
   const slots=M.hand(pairs);
   assert.equal(slots.length,3);
   assert.equal(slots.map(s=>M.cards[s.id].t).join(''),tiers);
   assert.equal(new Set(slots.map(s=>M.cards[s.id].kind)).size,3);
   for(const [i,[a,b]] of pairs.entries()){
    const rest=slots.map(s=>s.id);
    assert.equal(M.cards[a].t,M.cards[b].t);
    assert(!M.change(slots,i,b));
    assert(M.change(slots,i,a));
    rest[i]=b;
    assert.deepEqual(slots.map(s=>s.id),rest);
    assert(!slots.some(s=>s.id===a));
    assert(!M.change(slots,i,b));
    for(const id of [a,b]){
     seen[seat].add(M.cards[id].base);
     common.add(M.cards[id].base)
    }
   }
  }
  assert.equal(common.size,24)
 }
 for(const s of seen)assert.equal(s.size,18)
}
assert.equal(variants.size,2);
const card=base=>M.cards[base];
for(const c of M.cards){
 const g=M.reward(c.effect);
 assert(g.items.every(i=>S.base.includes(i)));
 assert(c.text&&c.learn&&c.name);
 if(c.effect.event){
  const progress={};
  assert.equal(M.trigger(c,progress,'other'),undefined);
  const payouts=Array.from({length:20},()=>M.trigger(c,progress,c.effect.event)).filter(Boolean);
  assert.equal(payouts.length,c.effect.each?c.effect.uses:1);
  assert.equal(progress[c.id],c.effect.uses)
 }
}
assert.equal(M.reward(card(48).effect).paint,18);
assert.deepEqual(M.reward(card(11).effect).items,[4,5]);
assert.deepEqual(M.reward(card(13).effect,()=>0).items,[1,1]);
const craft=card(34),progress={};
for(let n=0;n<3;n++)assert.deepEqual(M.trigger(craft,progress,'craft'),{free:2});
assert(!M.trigger(craft,progress,'craft'));
const board=Array(37).fill(null);
board[0]=A.unit(9);board[6]=A.unit(8);board[3]=A.unit(1);
board[21]=A.unit(0);board[28]=A.unit(0);
function boost(ids,slot){return M.bonuses({units:board,gifts:ids},slot)}
assert.equal(boost([19],0).hp,10);
assert.equal(boost([19],3).hp,0);
assert.equal(boost([66],3).atk,35);
assert.equal(boost([66],10).hp,0);
assert.equal(boost([20],21).atk,9);
assert.equal(boost([21],21).speed,14);
assert.equal(boost([22],21).atk,0);
board[22]=A.unit(0);
assert.equal(boost([22],21).atk,12);
assert.equal(boost([21],21).speed,0);
board[23]=A.unit(0);
assert.equal(boost([22],21).atk,0);
assert.equal(boost([16],21).hp,5);
board[21].items=[1,1];
assert.equal(boost([14,15,16],21).hp,10);
board[21].items.push(12);
assert.deepEqual(boost([14,15,17],21),{hp:25,atk:10,mana:0,speed:12});
const value=ids=>A.stats(board[3],board.slice(0,28).filter(Boolean),{units:board,gifts:ids},3);
assert(value([66]).max>value([]).max);
assert(value([66]).atk>value([]).atk);
assert.equal(value([23]).equip.speed,.06);
assert.equal(value([11]).startMana-value([]).startMana,3);
console.log('1000 shared drafts, selection, 72 reward variants and battle conditions passed')
