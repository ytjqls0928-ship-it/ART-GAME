const assert=require('node:assert/strict'),fs=require('node:fs');
const src=['artists.js','combat.js','stock.js'].map(n=>fs.readFileSync(__dirname+'/'+n,'utf8')).join('\n');
const {A,C,stock}=Function(src+';return {A:Atelier,C:Combat,stock:poolTools(Atelier.painters,Atelier.unit)}')();
const ids=A.members('팝아트');
assert.deepEqual(ids.map(id=>A.names[id]),['올덴버그','인디애나','워홀','리히텐슈타인','키스 해링']);
assert.deepEqual(ids.map(A.cost),[1,2,3,4,5]);
assert.deepEqual(stock.availableStock([]).slice(58),[48,30,21,15,10]);
for(const [i,n] of [0,1,2,2,3].entries()){
 const units=ids.slice(0,i+1).concat([58,0]).map(A.unit);
 const stats=A.stats(units[0],units,{units},0);
 assert.equal(stats.prints,n);
 assert.equal(stats.printRatio,[0,.5,.75,1][n]);
 assert.equal(A.stats(units.at(-1),units,{units},units.length-1).prints,0)
}
// Force one cast, suppress ordinary attacks and isolate printed effects.
function run(id,team,allies,enemies){
 const units=team.map(A.unit),u=units.find(u=>u.id===id);
 const a={id,role:A.roles[id],pos:31,side:0,...A.stats(u,units,{units},0),startMana:100,atk:100};
 const targets=(poses,side)=>poses.map((pos,i)=>({id:-1,pos,side,role:'명사수',hp:side?1000:100+i*20,max:1000,res:0,atk:0}));
 const friends=targets(allies,0),foes=targets(enemies,1),printed=[];
 const tick=C.create([[a,...friends],foes],{attack(){},move(){},effect(){},heal(){},print:(src,t)=>printed.push(t.pos)});
 tick();
 assert.equal(printed.length,new Set(printed).size);
 return {a,friends,foes,printed}
}
{
 const {a,friends,printed}=run(58,ids,[30,32,38,39,55],[24]);
 assert.equal(a.shield,a.max/4);
 assert.equal(printed.length,3);
 assert.deepEqual(friends.map(t=>t.shield),[a.shield,a.shield,a.shield,0,0])
}
{
 const {friends,printed}=run(59,ids.slice(0,3),[30,32,38,55],[24]);
 assert.equal(printed.length,2);
 assert.deepEqual(friends.map(t=>t.hp),[280,255,275,160])
}
{
 const {foes,printed}=run(61,[58,61],[],[24,23,25,0]);
 assert.equal(printed.length,1);
 assert.deepEqual(foes.map(t=>1000-t.hp).sort((a,b)=>b-a),[210,105,0,0]);
 assert.equal(run(61,ids,[],[24,0]).printed.length,0)
}
{
 const {foes,printed}=run(60,ids,[],[24,23,25,17,0]);
 assert.equal(printed.length,3);
 assert.deepEqual(foes.map(t=>1000-t.hp),[135,270,270,270,0]);
 const h=run(62,ids,[],[24,23,25,17,0]);
 assert.equal(h.printed.length,3);
 assert.deepEqual(h.foes.map(t=>1000-t.hp),[280,280,280,280,0])
}
console.log('Pop Art cost, stock, distinct artists, radius, shields, healing and non-recursive prints passed.');
