// Four-screen browser check with a FAKE API: never touches real students, ranks or the live server.
// node mito-server/tools/ui.cjs <screenshot folder>   (exit code 0 = passed)
// `extra` is the part to rewrite for the feature you changed. window.__t is injected by this fake server only.
const out=process.argv[2]||require('os').tmpdir();
const extra=async(p,w,errs)=>{
 await p.evaluate(()=>__t.end(100000)); // The clock starts fights by itself; keep it away from these checks.
 // Item cells are square and big enough to see; five-letter names fit with the count right behind them.
 {const s=await p.evaluate(()=>{const A=Atelier,m=__t.me(),q=__t.q(),by=t=>A.painters.findIndex(p=>!p.retired&&p.tags.includes(t));m.level=9;m.units.fill(null);
   ['신고전주의','초현실주의','인상주의','후기인상주의'].forEach((t,i)=>m.units[8+i]=A.unit(by(t)));q.gear.fill(0);[0,1,3,8,12].forEach(i=>q.gear[i]=1);__t.draw();
   const box=e=>e.getBoundingClientRect(),chips=[...document.querySelectorAll('.itemGrid .toolChip')].map(box),list=box(document.querySelector('#traitList'));
   const out={size:Math.round(chips[0].width),square:chips.every(r=>Math.abs(r.width-r.height)<1.5),bad:[...document.querySelectorAll('.traitRow')].filter(r=>{const b=r.querySelector('b'),n=r.querySelector('em');if(!n)return false;const g=document.createRange();g.selectNodeContents(b);const gap=box(n).left-g.getBoundingClientRect().right;return gap<0||gap>8||box(n).right>list.right}).map(r=>r.textContent),font:parseFloat(getComputedStyle(document.querySelector('.traitRow b')).fontSize)};
   q.gear.fill(0);m.units.fill(null);m.units[10]=A.unit(0);m.level=1;__t.draw();return out});
  if(!s.square||s.size<(w<900?24:30)||s.bad.length||s.font<9)errs.push('아이템·시너지 창 '+JSON.stringify(s));console.log(w,'아이템 칸',s.size,'글자',s.font)}
 // Boucher's card explains the favorite rule and fits the dialog on every screen.
 const card=await p.evaluate(()=>{document.querySelector('#library').click();const d=[...document.querySelectorAll('dialog[open]')].pop();d.querySelector('[data-info="22"]').click();
  return {text:d.innerText,wide:d.scrollWidth>d.clientWidth+1,reach:d.scrollHeight<=d.clientHeight+1||/auto|scroll/.test(getComputedStyle(d).overflowY)||[...d.querySelectorAll('*')].some(e=>/auto|scroll/.test(getComputedStyle(e).overflowY))}});
 for(const t of ['장미 장식','시작 마나','70% 아래의 주력부터','추천 아이템'])if(!card.text.includes(t))errs.push('부셰 설명 '+t);
 if(card.wide||!card.reach)errs.push('부셰 설명 넘침');
 await p.screenshot({path:out+'/boucher_'+w+'.png'});await p.evaluate(()=>[...document.querySelectorAll('dialog[open]')].pop().close());
 // Tuned artists: the cards show the live numbers.
 for(const [id,t] of [[3,'별 피해'],[63,'−25%'],[64,'체력의 15%'],[65,'−15'],[66,'+40%'],[73,'−10'],[74,'보호막을 없앤 뒤'],[48,'800'],[49,'600'],[28,'체력의 25%'],[46,'최대 +30%'],[24,'청동 공방의 스승'],[52,'퀴즈'],[77,'색유리의 빛']]){
  const text=await p.evaluate(id=>{document.querySelector('#library').click();const d=[...document.querySelectorAll('dialog[open]')].pop();d.querySelector('[data-info="'+id+'"]').click();const x=d.innerText;d.close();return x},id);
  if(!text.includes(t))errs.push('도감 '+id+' '+t);
 }
 // The Fauvism plan shows its new supporters at seven and eight.
 for(const n of [7,8]){
  const d=await p.evaluate(n=>{document.querySelector('#library').click();const d=()=>[...document.querySelectorAll('dialog[open]')].pop();d().querySelector('[data-style="야수주의"]').click();d().querySelector('[data-size="'+n+'"]').click();return {text:d().innerText,wide:d().scrollWidth>d().clientWidth+1}},n);
  if(d.wide||['와토','부셰','로코코','브라크'].some(x=>d.text.includes(x))||!['루오','고갱','세잔',...(n===8?['고흐']:[])].every(x=>d.text.includes(x)))errs.push('야수주의 추천 덱 '+n);
  if(n===8)await p.screenshot({path:out+'/fauve_'+w+'.png'});
  await p.evaluate(()=>[...document.querySelectorAll('dialog[open]')].pop().close());
 }
 // Duchamp's quiz marks its answer for a moment: green round a right choice, red round the right answer after a wrong one.
 {const at=await p.evaluate(()=>Atelier.names.indexOf('뒤샹')),kept=await p.evaluate(()=>{const m=__t.me();return {units:m.units.slice(),level:m.level,round:__t.round()}});
  for(const [kind,color] of [['right','rgb(75, 226, 138)'],['truth','rgb(255, 90, 82)']]){
   const i=await p.evaluate(([id,good])=>{const m=__t.me();m.level=9;m.units.fill(null);m.units[10]=Atelier.unit(id);__t.round(good?10:11);__t.draw();const s=__t.q().dada,t=Dada.questions[s.question][3];return s.choices.findIndex(c=>(c===t)===good)},[at,kind==='right']);
   await p.click('[data-answer="'+i+'"]');
   const r=await p.evaluate(kind=>{const b=[...document.querySelectorAll('[data-answer]')],s=__t.q().dada,t=Dada.questions[s.question][3],lit=b.filter(x=>/right|truth/.test(x.dataset.mark));return {marks:b.map(x=>x.dataset.mark).join(),n:lit.length,truth:!!lit[0]?.textContent.includes(t),line:lit[0]&&getComputedStyle(lit[0]).borderTopColor,wide:b.some(x=>x.scrollWidth>x.clientWidth+1)}},kind);
   if(r.n!==1||!r.truth||!r.marks.includes(kind)||r.line!==color||r.wide)errs.push('뒤샹 정답 표시 '+JSON.stringify(r));
   await p.screenshot({path:out+'/quiz_'+kind+'_'+w+'.png'});
   const t0=Date.now();await p.waitForFunction(()=>!document.querySelector('#dadaQuiz')&&document.querySelectorAll('#dock .offer').length>2,null,{timeout:6000}).catch(()=>errs.push('퀴즈 뒤 상점'));
   if(Date.now()-t0>3500)errs.push('정답 표시가 길다 '+(Date.now()-t0))
  }
  await p.evaluate(k=>{const m=__t.me();m.units.splice(0,m.units.length,...k.units);m.level=k.level;__t.round(k.round);__t.draw()},kept)}
 // "로비로" asks first. A double tap neither leaves nor closes the question, and the clock goes on behind it.
 {const b=await p.locator('#home').boundingBox(),seen=()=>p.evaluate(()=>({ask:document.querySelector('#leaveAsk').open,gone:board.hidden}));
  await p.mouse.dblclick(b.x+b.width/2,b.y+b.height/2);let s=await seen();if(!s.ask||s.gone)errs.push('로비로 확인 '+JSON.stringify(s));
  await p.waitForTimeout(400);await p.screenshot({path:out+'/leave_'+w+'.png'});
  const fit=await p.evaluate(()=>{const r=document.querySelector('#leaveAsk').getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&document.querySelector('#leaveAsk').innerText.includes('게임에서 정말 나가시겠습니까?')});if(!fit)errs.push('로비로 창');
  await p.click('#stayHere');s=await seen();if(s.ask||s.gone)errs.push('계속하기 '+JSON.stringify(s));}
 // Oldenburg is no larger than the other tanks.
 {const kept=await p.evaluate(()=>{const m=__t.me();return {units:m.units.slice(),level:m.level,round:__t.round()}});
  const size=await p.evaluate(()=>{const A=Atelier,m=__t.me(),ids=['올덴버그','루오'].map(n=>A.names.indexOf(n));m.units.fill(null);ids.forEach((id,i)=>{m.units[8+i]=A.unit(id);m.units[30+i]=A.unit(id)});__t.draw();const h=s=>document.querySelector(s+' .sculptor').offsetHeight;return [h('[data-slot="8"]')/h('[data-slot="9"]'),h('[data-slot="30"]')/h('[data-slot="31"]')]});
  if(size.some(r=>r<.78||r>.9))errs.push('올덴버그 크기 '+size);
  await p.evaluate(k=>{const m=__t.me();m.units.splice(0,m.units.length,...k.units);m.level=k.level;__t.round(k.round);__t.draw()},kept)}
 // The phone page: on an iPhone held sideways the game reaches the bottom, clear of the notch.
 if(w===844){const q=await p.context().browser().newPage({viewport:{width:852,height:393}}),c=await q.context().newCDPSession(q);await c.send('Emulation.setSafeAreaInsetsOverride',{insets:{top:0,left:59,right:59,bottom:21}});
  await q.goto(new URL('mobile.html',p.url()).href);const r=await q.evaluate(()=>{const b=document.body,f=document.querySelector('iframe').getBoundingClientRect();b.classList.add('arena');b.dataset.cutout='left';const g=document.querySelector('iframe').getBoundingClientRect();return {left:g.left,right:innerWidth-g.right,bottom:innerHeight-g.bottom,foot:document.querySelector('.rim.foot').getBoundingClientRect().height,lobby:innerHeight-f.bottom}});
  if(r.left<44||r.right<20||r.right>24||r.bottom<4||r.bottom>8||r.foot<r.bottom)errs.push('휴대폰 아래 빈칸 '+JSON.stringify(r));await q.close()}
 // The redesign: the Dada deck, the unlock rule for Van Gogh, two founders for one seal, and the new sub synergy.
 {const r=await p.evaluate(()=>{const d=()=>[...document.querySelectorAll('dialog[open]')].pop(),out=[],see=(what,...words)=>{const t=d().innerText;for(const x of words)if(!t.includes(x))out.push(what+' '+x);if(/undefined|NaN|null/.test(t))out.push(what+' 빈 값');if(d().scrollWidth>d().clientWidth+1)out.push(what+' 넘침')};
   const A=Atelier;for(const [name,ids] of A.builds){document.querySelector('#library').click();const at=[...d().querySelectorAll('button')].find(b=>b.innerText.includes(name)&&(b.dataset.build!=null||b.dataset.style));if(!at){out.push('덱 없음 '+name);d().close();continue}at.click();[...d().querySelectorAll('[data-size]')].pop()?.click();see('덱 '+name,...ids.map(i=>A.names[i]));d().close()}
   const m=__t.me();m.level=9;m.units.fill(null);[4,5,70,71,72,73,74,76].forEach((id,i)=>m.units[7+i]={id,star:id===4?2:1,gear:-1,items:[]});__t.unlock();__t.draw();
   if(!__t.q().open.has(3))out.push('고흐 해금');if(m.seals!==1)out.push('징표 '+m.seals);
   // The item column, with the seal button below it, never covers the player's own panel.
   const low=Math.max(...[...document.querySelectorAll('.itemGrid>*,#tools .token')].filter(e=>e.offsetWidth).map(e=>e.getBoundingClientRect().bottom)),home=document.querySelector('#homePlayer').getBoundingClientRect();if(low>home.top)out.push('아이템 칸이 내 정보를 가림 '+Math.round(low-home.top));
   const row=t=>[...document.querySelectorAll('.traitRow')].find(r=>r.querySelector('b').textContent===t);
   for(const [t,g] of [['다다이즘','은'],['콜라주',null],['후기인상주의','동']]){const x=row(t);if(!x||g&&x.dataset.rank!==g){out.push(t+' 줄 '+x?.dataset.rank);continue}x.click();see(t,...(t==='다다이즘'?['소음시','레디메이드']:t==='콜라주'?['포토몽타주']:['징표']));d().close()}
   return out});
  errs.push(...r);await p.evaluate(()=>[...document.querySelectorAll('.traitRow')].find(r=>r.querySelector('b').textContent==='다다이즘').click());await p.waitForTimeout(150);await p.screenshot({path:out+'/dada_'+w+'.png'});await p.evaluate(()=>[...document.querySelectorAll('dialog[open]')].pop().close());
  await p.screenshot({path:out+'/redesign_'+w+'.png'});await p.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());__t.me().units.fill(null)});await p.waitForTimeout(2600)}
 // No start button: the clock alone starts a fight. The button returns only to reopen a closed choice.
 {const r=await p.evaluate(async()=>{const out=[],m=__t.me(),b=document.querySelector('#fight'),seen=()=>b.offsetWidth>0,rest=ms=>new Promise(r=>setTimeout(r,ms)),A=Atelier,close=()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close());
   m.level=5;m.technique=null;m.units.fill(null);m.units[10]=A.unit(0);__t.draw();if(seen())out.push('시작 버튼이 보임 '+b.textContent);b.click();await rest(150);if(__t.busy())out.push('버튼으로 시작됨');
   ['마송','미로','에른스트'].forEach((n,i)=>m.units[11+i]={...A.unit(A.names.indexOf(n)),star:2});__t.draw();close();__t.draw();if(!seen()||!b.textContent.includes('기법'))out.push('기법 버튼 '+b.textContent);b.click();if(!document.querySelector('dialog[open]'))out.push('기법 창');close();
   m.units.fill(null);__t.draw();return out});errs.push(...r)}
 // Above the heads: one cell per 100 health, more with a star or a health item, mana and items; nothing on the bench. The skill card stays until tapped.
 {const r=await p.evaluate(async()=>{const out=[],m=__t.me(),q=__t.q(),A=Atelier,C=document.querySelector('#sideCard'),at=s=>document.querySelector('#board [data-slot="'+s+'"]'),cells=s=>+at(s).querySelector('.vitals').style.getPropertyValue('--cells'),box=e=>e.getBoundingClientRect(),rest=ms=>new Promise(r=>setTimeout(r,ms));
   m.level=9;m.units.fill(null);[[0,8,3],[3,57,2],[10,24,1],[13,4,2],[21,14,1],[27,6,3]].forEach(([i,id,star])=>m.units[i]={id,star,gear:-1,items:i%2?[8,26,14]:[]});m.units[30]={id:24,star:2,gear:-1,items:[26]};__t.unlock();__t.draw();
   if(document.querySelector('#bench .vitals')||!at(30).querySelector('.wornLine'))out.push('대기석 막대');if(document.querySelectorAll('#field .vitals').length!==document.querySelectorAll('#field .unit').length)out.push('막대 수');
   const g=m.units.slice(0,28).filter(Boolean),want=A.stats(m.units[10],g,m,10,__t.paint()).max/100;if(Math.abs(cells(10)-want)>.01)out.push('체력 칸 '+cells(10)+'/'+want);
   const before=cells(10);m.units[10].star=2;__t.draw();const star=cells(10);q.gear.fill(0);q.gear[25]=1;__t.draw();document.querySelector('.itemGrid [data-item="25"]').click();at(10).click();const item=cells(10);
   if(!(star>before*1.7&&item>star))out.push('칸이 안 늘어남 '+[before,star,item]);if(!/❤ \+\d/.test(at(10).querySelector('.gain')?.textContent||''))out.push('늘어난 체력 글자');if(!/체력 \d+ → \d+/.test(document.querySelector('#tip').textContent))out.push('장착 안내 '+document.querySelector('#tip').textContent);
   if(!at(3).querySelector('.vitals .mana span').style.width.match(/[1-9]/)||at(3).querySelectorAll('.vitals .workIcon').length!==3)out.push('마나·아이템');
   const stage=box(document.querySelector('#stage')),rack=box(document.querySelector('#rival'));for(const v of document.querySelectorAll('#field .vitals .hp')){const b=box(v);if(b.top<rack.bottom-6||b.left<stage.left||b.right>stage.right||b.width<20||b.height<2.9||b.height>Math.max(3.2,b.width*.075))out.push('막대 자리 '+[b.top,b.width,b.height].map(Math.round))}
   document.querySelectorAll('dialog[open]').forEach(d=>d.close());
   // One tap opens the card beside my tiles, a second tap closes it. On screens of 700 px and more the whole skill shows without scrolling.
   const wide=innerWidth/innerHeight>1.301,mine=[...document.querySelectorAll('#field [data-slot]')].map(box),people=box(document.querySelector('#people')),over=(a,b)=>a.right>b.left+1&&a.left<b.right-1&&a.bottom>b.top+1&&a.top<b.bottom-1;
   for(const [id,p] of A.painters.entries()){if(p.retired)continue;m.units[24]={id,star:2,gear:-1,items:[8,14,20]};__t.draw();at(24).click();const b=box(C),B=C.querySelector('.cardBody');
    if(C.hidden||C.scrollWidth>C.clientWidth+2||b.top<stage.top||b.bottom>stage.bottom+1||b.right>stage.right+1||mine.some(t=>over(t,b))||innerHeight>=700&&wide&&(over(b,people)||box(C.querySelector('.skillCard')).bottom>box(B).bottom)||!C.innerText.includes(Skills.cards[id][0])||!C.innerText.includes(p.name)||C.querySelectorAll('.peekRecommendations .workIcon').length!==5||C.querySelectorAll('.wornCells .workIcon').length!==3||C.querySelectorAll('.cardTraits>div').length<p.tags.length||/undefined|NaN/.test(C.innerText))out.push('선택 창 '+p.name);at(24).click();if(!C.hidden)out.push('창 안 닫힘 '+p.name)}
   at(24).click();const opened=performance.now();while(performance.now()-opened<4300){await rest(200);__t.draw()}if(C.hidden)out.push('창이 5초 전에 닫힘');await rest(1000);if(!C.hidden)out.push('5초 뒤에도 창이 열림');at(24).click();at(24).click();if(!C.hidden)out.push('두 번째 눌러도 안 닫힘');
   at(24).click();at(25).click();if(!m.units[25]||!C.hidden)out.push('옮겨도 창이 남음');at(25).click();at(24).click();if(!m.units[24]||!C.hidden)out.push('되돌려도 창이 남음');at(24).click();m.units[24].star=3;__t.draw();if(!C.innerText.includes('★★★'))out.push('별이 창에 안 바뀜');for(const q of ['.wornCells','.peekRecommendations']){const l=C.querySelector(q+' .itemLink'),d=()=>document.querySelector('dialog[open]');l.click();if(d()?.querySelector('.workshop')?.dataset.showing!==l.dataset.look||!d().innerText.includes(Studio.all[l.dataset.look].effect))out.push('아이템 도감 '+q);d()?.close();if(C.hidden)out.push('도감 뒤 창 닫힘')}
   C.querySelector('.shutCard').click();if(!C.hidden)out.push('× 로 안 닫힘');
   __t.draw();at(24).click();if(C.hidden)out.push('다시 안 열림');return out});
  errs.push(...r);await p.screenshot({path:out+'/vitals_'+w+'.png'});await p.evaluate(()=>{const m=__t.me();document.querySelector('#sell').click();if(m.units[24]||!document.querySelector('#sideCard').hidden)throw Error('판매한 화가의 창이 남음');m.units.fill(null);__t.draw()})}
 // Three stars at cost 4 and 5: a larger figure with circling lights, on the board and the bench. Every other piece keeps its size.
 {const r=await p.evaluate(()=>{const out=[],m=__t.me(),A=Atelier,at=i=>document.querySelector('#board [data-slot="'+i+'"]'),size=i=>at(i).querySelector('.art').getBoundingClientRect().width;
   m.level=9;m.units.fill(null);[[14,8,3],[15,6,2],[16,6,3],[17,24,2],[18,24,3],[30,28,3],[31,28,2]].forEach(([i,id,star])=>m.units[i]={id,star,gear:-1,items:[]});__t.unlock();__t.draw();
   const big=[...document.querySelectorAll('#board [data-grand]')].map(b=>b.dataset.slot+':'+b.dataset.grand+':'+b.querySelectorAll('.aura').length).join(' ');if(big!=='16:5:1 18:4:1 30:4:1')out.push('큰 3성 '+big);
   for(const [a,b,k] of [[16,15,1.3],[18,17,1.22],[30,31,1.1]])if(size(a)<size(b)*k)out.push('3성 크기 '+[a,size(a),size(b)].map(Math.round));
   for(const i of [16,18])if(getComputedStyle(at(i).querySelector('.aura')).pointerEvents!=='none')out.push('도는 빛이 누르기를 막음');
   return out});
  errs.push(...r);await p.screenshot({path:out+'/grand_'+w+'.png'})}
 // Revived masterpieces: first in the item window, all ten in the book, one per artist, no reforging, and in place of a material at 4-6.
 {const r=await p.evaluate(()=>{const out=[],m=__t.me(),q=__t.q(),A=Atelier,S=Studio,d=()=>document.querySelector('#book'),tip=()=>document.querySelector('#tip').textContent,at=i=>document.querySelector('#board [data-slot="'+i+'"]'),press=i=>document.querySelector('.itemGrid [data-item="'+i+'"]').click();
   m.level=9;m.units.fill(null);m.units[8]=A.unit(29);m.units[9]=A.unit(22);__t.unlock();q.gear.fill(0);for(const i of [...S.revived,8,2])q.gear[i]=1;const tongs=q.tongs;q.tongs=q.reforge=1;__t.draw();
   const chips=[...document.querySelectorAll('.itemGrid [data-item]')];if(chips.slice(0,10).map(c=>+c.dataset.item).join()!==S.revived.join())out.push('부활템 차례');
   for(const c of chips.slice(0,10)){const b=c.getBoundingClientRect(),i=c.querySelector('.workIcon');if(Math.abs(b.width-b.height)>1.5||!getComputedStyle(i,'::before').backgroundImage.includes('svg'))out.push('부활템 칸 '+c.dataset.item)}
   document.querySelector('#tools [data-studio]').click();if(d().querySelectorAll('.relicGrid [data-studio]').length!==10)out.push('도감의 부활템');
   for(const i of S.revived){d().querySelector('.relicGrid [data-studio="'+i+'"]').click();const v=d().querySelector('.pieceView'),t=v.innerText;
    if(!t.includes(S.all[i].name)||!t.includes(S.all[i].gist)||!t.includes(S.all[i].story)||!t.includes('4-6 · 5-6')||v.querySelector('[data-craft]')||/undefined|null|NaN/.test(t)||[...v.querySelectorAll('li,p,dd,h3,strong')].some(e=>e.scrollWidth>e.clientWidth+1)||d().scrollWidth>d().clientWidth+1)out.push('부활템 도감 '+S.all[i].name)}
   d().close();press(44);at(8).click();if(m.units[8].items.join()!=='44')out.push('부활템 장착 '+m.units[8].items+' '+tip());
   press(45);at(8).click();if(m.units[8].items.length!==1||!q.gear[45]||!/한 개만/.test(tip()))out.push('부활템 두 개 '+tip());
   __t.draw();document.querySelector('[data-tool=reforge]').click();press(46);if(!q.gear[46]||q.reforge!==1||!/바꿀 수 없어요/.test(tip()))out.push('부활템 재조합 '+tip());
   q.gear.fill(0);q.tongs=tongs;q.reforge=0;const kept=__t.round();__t.round(24);q.exhibition={round:24,phase:'turn',rank:1,question:0,result:'correct',until:performance.now()+9000,offers:[1,2,4,5].map((id,i)=>({id,gear:[47,51,44,52][i],taken:i===3}))};__t.draw();document.querySelector('#fight').click();
   const grid=d().querySelector('.exhibitGrid');if(!grid||![47,51,44,52].every(i=>grid.innerText.includes(S.all[i].name)&&grid.innerText.includes(S.all[i].gist))||!d().innerText.includes('미의 부활템 1개')||d().scrollWidth>d().clientWidth+1||[...grid.querySelectorAll('span,em,strong')].some(e=>e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline'))out.push('4-6 특별전');
   window.__kept=kept;return out});
  errs.push(...r);await p.screenshot({path:out+'/relics_'+w+'.png'});
  await p.evaluate(()=>{const q=__t.q();q.exhibition=null;document.querySelectorAll('dialog[open]').forEach(d=>d.close());__t.round(__kept);__t.me().units.fill(null);__t.draw()})}
 // The prism quiz: every question and every prize fits; right, wrong and no answer all end with one prize and a running clock.
 {await p.evaluate(()=>{const m=__t.me(),q=__t.q();window.__kept=__t.round();m.gifts.length=0;q.hand=q.trial=null;__t.round(7);m.level=7;[[1,8],[2,24],[8,12],[10,20],[15,22],[22,0],[24,29]].forEach(([i,id])=>m.units[i]=Atelier.unit(id));__t.unlock();__t.draw()});
  const fit=await p.evaluate(()=>{const q=__t.q(),d=document.querySelector('#book'),out=[],most=Quiz.questions.map((x,i)=>[x[2].length+x[5].length,i]).sort((a,b)=>b[0]-a[0])[0][1];
   const see=(t,name)=>{q.trial={order:[0,1,2],since:0,end:0,...t};__t.draft();if(!d.querySelector('.trialPage')||/undefined|null|NaN/.test(d.innerText)||d.scrollHeight>d.clientHeight+1||d.scrollWidth>d.clientWidth+1||[...d.querySelectorAll('h2,h3,button,b,em,i,u,small,strong,p,span')].some(e=>getComputedStyle(e).display!=='inline'&&e.scrollWidth>e.clientWidth+1))out.push(name)};
   __t.draft();q.hand=null;Quiz.questions.forEach((_,i)=>see({question:i,phase:'ask'},'퀴즈 문제 '+(i+1)));
   for(const [list,size] of [[[...Studio.revived,44,45],3],[[...Studio.finished],4]])for(let i=0;i<list.length;i+=size){const prizes=list.slice(i,i+size);see({question:most,phase:'prize',right:size===3,prizes},'퀴즈 보상 '+prizes)}
   return out});errs.push(...fit);
  const start=async()=>{await p.evaluate(()=>{const q=__t.q();__t.me().gifts.length=0;q.hand=q.trial=null;__t.draft();q.hand[1]={id:72,next:60};__t.draft()});await p.click('[data-gift="72"]');await p.waitForTimeout(400)};
  const look=()=>p.evaluate(()=>{const q=__t.q(),d=document.querySelector('#book');return {open:d.open,page:d.querySelector('.trialPage')?.innerText||'',gifts:__t.me().gifts.join(),paint:__t.paint(),gear:q.gear.flatMap((n,i)=>n?[i]:[]).join(),prizes:q.trial?.prizes,answer:Quiz.questions[(q.trial||q.solved).question][2],cards:d.querySelectorAll('[data-prize]').length,clock:d.querySelector('[data-draft-clock]')?.textContent,prep:!document.querySelector('#prepClock').hidden,mark:[...d.querySelectorAll('[data-mark]')].map(b=>b.dataset.mark+getComputedStyle(b).borderColor+(b.innerText.includes(Quiz.questions[q.trial.question][2])?'답':'')).sort().join(' ')}});
  const answer=async right=>{const i=await p.evaluate(r=>__t.q().trial.order.findIndex(o=>(o===0)===r),right);await p.click('[data-answer-trial="'+i+'"]');const o=await look();await p.waitForSelector('#book .prizeGrid');await p.waitForTimeout(400);return o};
  const expect=(ok,text,o)=>{if(!ok)errs.push('퀴즈 '+text+' '+JSON.stringify(o).slice(0,260))};
  await p.evaluate(()=>__t.q().gear.fill(0));await start();let o=await look(),was;const first=o.page.split('\n').slice(4).join();
  expect(o.open&&!o.gifts&&/^1[45]초$/.test(o.clock)&&o.page.includes('미술사 퀴즈'),'시작',o);
  // Neither Escape nor a stray close loses the question.
  await p.keyboard.press('Escape');await p.evaluate(()=>document.querySelector('#book').close());await p.waitForTimeout(150);o=await look();expect(o.open&&o.page.split('\n').slice(4).join()===first&&/^1\d초$/.test(o.clock),'닫았다 다시',o);
  await p.screenshot({path:out+'/quiz_ask_'+w+'.png'});was=o.paint;
  o=await answer(true);expect(o.mark.includes('rightrgb(75, 226, 138)답')&&!/truth|miss/.test(o.mark),'정답 초록 선',o);
  o=await look();expect(o.cards===3&&o.page.includes('맞았어요')&&o.page.includes(o.answer)&&/^10초$|^9초$/.test(o.clock)&&new Set(o.prizes).size===3&&o.prizes.every(i=>i>43),'부활템 셋',o);
  await p.screenshot({path:out+'/quiz_prize_'+w+'.png'});const mine=o.prizes[1];await p.click('[data-prize="1"]');o=await look();
  expect(!o.open&&o.gifts==='72'&&o.gear===''+mine&&o.paint===was&&o.prep,'맞힘',o);
  // The question and its answer can be read again beside the other inspirations, and the guide knows the card.
  {const r=await p.evaluate(()=>{const d=document.querySelector('#book');document.querySelector('#homePlayer .inspect').click();const a=d.innerText,q=Quiz.questions[__t.q().solved.question];d.querySelector('[data-grade="0"]').click();d.querySelector('[data-grade="2"]').click();const g=d.innerText,n=d.querySelectorAll('.museEntry').length;d.close();return a.includes(q[1])&&a.includes(q[2])&&a.includes(q[5])&&n===25&&g.includes('영감 25종')&&g.includes('미의 부활 퀴즈')});if(!r)errs.push('푼 문제 다시 보기')}
  await p.evaluate(()=>__t.q().gear.fill(0));await start();o=await answer(false);expect(o.mark.includes('truthrgb(255, 90, 82)답')&&o.mark.includes('miss')&&!o.mark.includes('right'),'오답 빨간 선',o);
  o=await look();expect(o.cards===4&&o.page.includes('아쉬워요')&&o.page.includes('물감 5개')&&new Set(o.prizes).size===4&&o.prizes.every(i=>i>7&&i<44),'완성 장비 넷',o);
  const last=o.prizes[3];await p.click('[data-prize="3"]');o=await look();expect(!o.open&&o.gifts==='72'&&o.gear===''+last&&o.paint===was+5&&o.prep,'틀림',o);
  // Somebody who is away: no answer, no choice, and the game goes on with the first piece.
  await p.evaluate(()=>__t.q().gear.fill(0));await start();await p.evaluate(()=>__t.end(0));await p.waitForSelector('#book .prizeGrid.four');o=await look();expect(o.page.includes('시간이 끝났어요'),'답하지 않음',o);
  const [away]=o.prizes;await p.evaluate(()=>__t.end(0));await p.waitForFunction(()=>!document.querySelector('#book').open);o=await look();expect(o.gifts==='72'&&o.gear===''+away&&o.paint===was+10&&o.prep,'고르지 않음',o);
  await p.evaluate(()=>{const q=__t.q(),m=__t.me();q.gear.fill(0);q.solved=q.hand=q.trial=null;m.gifts.length=0;m.units.fill(null);__t.round(__kept);__t.draw()})}
 // The lobby's stars rest behind the board and come back with the lobby.
 {const back=await p.evaluate(async()=>{const b=document.querySelector('#board'),sky=document.querySelector('#scene'),turn=()=>new Promise(r=>setTimeout(r));if(!sky.hidden||!document.body.hasAttribute('data-gaming'))return false;b.hidden=true;await turn();const a=!sky.hidden&&!document.body.hasAttribute('data-gaming');b.hidden=false;await turn();return a&&sky.hidden});if(!back)errs.push('게임과 로비의 별')}
 // A picture of a revived masterpiece is square and big enough: a tile stretches whatever it gets.
 errs.push(...(await p.evaluate(()=>Promise.all((Studio.revived||[]).map(async id=>{const i=document.createElement('i');i.className='workIcon relic wi'+id;document.body.append(i);const u=getComputedStyle(i,'::before').backgroundImage.match(/"([^"]*relic-[^"]*)"/)?.[1];i.remove();if(!u)return '';
  const m=new Image();m.src=u;try{await m.decode()}catch{return '부활템 그림이 열리지 않음 '+id}return m.naturalWidth===m.naturalHeight&&m.naturalWidth>=120?'':'부활템 그림은 정사각형 160픽셀 '+id+' '+m.naturalWidth+'×'+m.naturalHeight})))).filter(Boolean));
 // One practice battle: her skill appears and nothing breaks. The board tells skillfx.js about each cast.
 await p.evaluate(()=>{const c=SkillFx.cast;window.__casts=[];SkillFx.cast=(a,b,s,f,light,mine)=>{__casts.push([a.id,light,s.hits.size+s.healed.size+s.covered.length,mine]);return c(a,b,s,f,light,mine)}});
 await p.evaluate(()=>{const m=__t.me();m.level=5;m.units.fill(null);[[13,8],[21,24],[22,23],[23,25]].forEach(([id,j])=>m.units[j]={id,star:1,gear:-1,items:[]});__t.draw()});
 const cast=p.waitForSelector('.boucherHeal',{state:'attached',timeout:14000}).then(()=>true,()=>false);
 await p.evaluate(()=>__t.end(0));
 const seen=await cast;if(!seen)errs.push('부셰 기술이 나오지 않음');
 await p.screenshot({path:out+'/boucher_battle_'+w+'.png'});
 // Every artist's light can be drawn at every star, on one canvas; "효과 간소화" switches it off.
 {const r=await p.evaluate(async()=>{const out=[],f=__t.fight(),rest=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<40&&!SkillFx.state().ready;i++)await rest(100);if(!f)return ['전투가 끝남'];
   const a=f.fighters.find(u=>u.hp>0&&u.side===0),b=f.fighters.find(u=>u.hp>0&&u.side===1),field=document.querySelector('#field'),friends=f.fighters.filter(u=>u.hp>0&&u.side===0&&u!==a);if(!a||!b)return ['겨루는 말이 없음'];
   for(const id of Object.keys(SkillFx.recipes).map(Number))for(const star of [1,2,3])for(const range of [1,4]){const from={...a,id,star,range,casts:2};
    for(const to of [b,from])SkillFx.cast(from,to,{hits:new Map([[b,2]]),healed:new Set(friends),covered:[from],held:b,near:[b],friends,close:()=>true,far:()=>false,row:[5,95]},field,true,true);
    if(!SkillFx.state().alive)out.push('빛이 없음 '+id+' '+star)}
   await rest(400);if(document.querySelectorAll('.skillFx').length!==1)out.push('빛 그림판 '+document.querySelectorAll('.skillFx').length);
   const real=__casts.filter(c=>!c[3]||friends.some(u=>u.id===c[0])||c[0]===a.id);if(!real.length||real.some(c=>!c[1]||!c[2]))out.push('스킬 알림 '+JSON.stringify(real));
   const s=document.querySelector('#simpleEffects'),n=__casts.length;s.checked=true;s.onchange?.();for(let i=0;i<60&&__casts.length===n&&__t.fight();i++)await rest(100);if(__casts.slice(n).some(c=>c[1]))out.push('간소화에서도 빛');s.checked=false;s.onchange?.();return out});
  errs.push(...r);console.log(w,'스킬 빛',await p.evaluate(()=>JSON.stringify([SkillFx.state(),__casts.length])))}
 console.log(w,'부셰 설명·전투',seen,errs);
};
// Dragging pieces by mouse and by finger: every visible part grabs, text is never selected, no piece is lost.
const dragging=async(p,w,errs)=>{
 const cdp=await p.context().newCDPSession(p);await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true});
 // The clock starts fights by itself, so wind it up again each time. More than a full clock would cover tiles.
 const reset=()=>p.evaluate(()=>{const m=__t.me();__t.end(34000);m.level=5;m.units.fill(null);[[13,9],[23,19],[8,24],[2,30]].forEach(([id,j])=>m.units[j]={id,star:1,gear:-1,items:[]});__t.draw();
  const s=document.querySelector('#stage');getSelection().removeAllRanges();s.scrollIntoView()});
 const spots=s=>p.evaluate(s=>{const c=(b,x=.5,y=.5)=>{const r=b.getBoundingClientRect();return [r.x+r.width*x,r.y+r.height*y]},b=document.querySelector('[data-slot="'+s+'"]');
  return {body:c(b),head:c(b.querySelector('.art'),.5,.22),name:c(b.querySelector('em')),nameEdge:c(b.querySelector('em'),.04),free:c(document.querySelector('[data-slot="12"]')),swap:c(document.querySelector('[data-slot="24"]'))}},s);
 const pull=async(finger,[x,y],[a,b],steps=4)=>{
  const at=(type,x,y)=>finger?cdp.send('Input.dispatchTouchEvent',{type:{down:'touchStart',move:'touchMove',up:'touchEnd'}[type],touchPoints:type==='up'?[]:[{x,y}]}):type==='move'?p.mouse.move(x,y):type==='down'?p.mouse.move(x,y).then(()=>p.mouse.down()):p.mouse.up();
  await at('down',x,y);for(let i=1;i<=steps;i++)await at('move',x+(a-x)*i/steps,y+(b-y)*i/steps);
  const text=await p.evaluate(()=>getSelection().toString().trim());await at('up',a,b);await p.waitForTimeout(20);return text};
 const ids=()=>p.evaluate(()=>__t.me().units.map(u=>u?u.id:-1));
 for(const finger of [false,true])for(const s of [9,19,30])for(const part of ['body','head']){
  await reset();const q=await spots(s),was=(await ids())[s],text=await pull(finger,q[part],q.free),now=await ids();
  if(now[12]!==was||now[s]!==-1||text)errs.push('끌기 '+(finger?'손가락 ':'마우스 ')+s+' '+part+' '+text)
 }
 await reset();let q=await spots(9);await pull(false,q.body,q.swap);let now=await ids();if(now[24]!==13||now[9]!==8)errs.push('자리 교환');
 // Tap a piece, then an empty tile, also works.
 // A click right after a drop (80 ms) is ignored on purpose, so wait a moment.
 await reset();await p.waitForTimeout(120);q=await spots(9);await p.mouse.click(...q.body);await p.waitForTimeout(100);await p.mouse.click(...q.free);if((await ids())[12]!==13)errs.push('눌러서 배치');
 // A tapped piece shows its card; dragging that piece away takes the card with it.
 {const card=()=>p.evaluate(()=>!document.querySelector('#sideCard').hidden);await reset();await p.waitForTimeout(120);q=await spots(9);await p.mouse.click(...q.body);const open=await card();await pull(false,q.body,q.free);if(!open||await card()||(await ids())[12]!==13)errs.push('끌면 창 닫기 '+open);await p.waitForTimeout(120)}
 // Holding a piece by the head and dropping it on the tile behind that head is so short that the browser also sends a tap there.
 // A slow tablet handles that tap long after the release. It must still not pick the piece that was just dropped.
 {await reset();const hop=await p.evaluate(()=>{const units=__t.me().units,on=(x,y)=>+(document.elementFromPoint(x,y)?.closest('#board button[data-slot]')?.dataset.slot??-1);
   for(const from of [19,9]){const r=document.querySelector('[data-slot="'+from+'"] .sculptor').getBoundingClientRect();
    for(let v=.12;v<.6;v+=.04)for(let h=.3;h<.71;h+=.05){const x=r.left+r.width*h,y=r.top+r.height*v,to=on(x,y);if(to<0||to>27||units[to])continue;
     for(let k=0;k<12;k++){const a=x+12*Math.cos(k*Math.PI/6),b=y+12*Math.sin(k*Math.PI/6);if(on(a,b)===to)return {from,to,down:[x,y],up:[a,b]}}}}});
  if(hop){await p.evaluate(()=>{window.taps=0;addEventListener('click',e=>{if(e.detail)taps++},{once:true,capture:true});addEventListener('pointerup',()=>{for(const t=performance.now();performance.now()-t<160;);},{once:true})});
  const id=(await ids())[hop.from];await pull(true,hop.down,hop.up,3);await p.waitForTimeout(150);const [taps,picked]=await p.evaluate(()=>[window.taps,!!document.querySelector('#board [data-slot].on')||!document.querySelector('#sideCard').hidden]);
  if((await ids())[hop.to]!==id||!taps||picked)errs.push('늦게 온 누르기 '+JSON.stringify([hop,taps,picked]))}else if(w===844)errs.push('늦게 온 누르기 자리')}
 // Too few pieces: a large faint 4/5 on my half, away from the timer, never blocking a tile. Gone when full.
 await reset();const count=()=>p.evaluate(()=>{const f=document.querySelector('#field'),c=getComputedStyle(f,'::after'),h=f.clientHeight,t=parseFloat(c.top),half=parseFloat(c.fontSize)/2,k=document.querySelector('#prepClock');
  return {text:c.content,shown:c.display!=='none',size:parseFloat(c.fontSize)/document.querySelector('#stage').clientWidth,faint:+c.opacity<.6,free:c.pointerEvents==='none',clear:t-half>k.offsetTop+k.offsetHeight/2&&t+half<=h+2,timer:getComputedStyle(k.lastChild,'::before').content}});
 const few=await count();if(!few.text.includes('3/5')||!few.shown||few.size<.1||!few.faint||!few.free||!few.clear||few.timer.includes('/'))errs.push('배치 숫자 '+JSON.stringify(few));
 await p.screenshot({path:out+'/count_'+w+'.png'});
 await p.evaluate(()=>{__t.me().level=3;__t.draw()});const full=await count();if(full.text.includes('/'))errs.push('배치 숫자 남음 '+full.text);
 // On the bench a tap looks and a drag moves: tapping two artists in turn must not swap them, and the card shows the one tapped last.
 const taps=await p.evaluate(async()=>{const m=__t.me();m.level=5;m.units.fill(null);[[3,7],[28,8],[30,17]].forEach(([i,id])=>m.units[i]={id,star:1,gear:-1,items:[]});__t.draw();
  const at=()=>m.units.flatMap((u,i)=>u?[i+':'+u.id]:[]).join(' '),tap=i=>document.querySelector('#board [data-slot="'+i+'"]').click(),before=at();
  tap(28);tap(30);const card=document.querySelector('#sideCard header b')?.textContent===Atelier.names[17],same=__t.me().units.flatMap((u,i)=>u?[i+':'+u.id]:[]).join(' ')===before;
  tap(30);tap(28);tap(32);const stays=!!__t.me().units[28]&&!__t.me().units[32];tap(28);tap(10);return [same,card,stays,!!__t.me().units[10]&&!__t.me().units[28]].join()});
 if(taps!=='true,true,true,true')errs.push('대기석 누르기 '+taps);
 // Star rank at a glance: 1 star unchanged, 2 stars yellow, 3 stars soft teal; larger on the bench. (Cost 4 and 5 grow more at three stars: see `extra`.)
 const rims=await p.evaluate(()=>{const m=__t.me();m.level=5;m.units.fill(null);[1,2,3].forEach((star,k)=>{m.units[k*2+7]={id:8,star,gear:-1,items:[]};m.units[28+k]={id:8,star,gear:-1,items:[]}});__t.draw();
  const art=s=>getComputedStyle(document.querySelector('[data-slot="'+s+'"] .art'));return [7,9,11].map(s=>(id=>id?document.getElementById(id[1])?.querySelector('feFlood')?.getAttribute('flood-color'):'-')(art(s).filter.match(/#(star\d)/))).join('|')+' '+[29,30].map(s=>(parseFloat(art(s).width)/parseFloat(art(28).width)).toFixed(2)).join()+' '+(Math.abs(parseFloat(art(28).width)/parseFloat((()=>{m.units[21]={id:8,star:1,gear:-1,items:[]};__t.draw();return art(21).width})())-1)<.12)});
 if(rims!=='-|#edf4ff|#50e4d5 1.07,1.13 true')errs.push('별 등급 구분 '+rims);
 // Random drags anywhere on the board never lose, copy or strand a piece.
 await reset();const start=(await ids()).filter(x=>x>=0).sort().join(),area=await p.evaluate(()=>{const a=document.querySelector('[data-slot="0"]').getBoundingClientRect(),b=document.querySelector('[data-slot="36"]').getBoundingClientRect();return [a.x,a.y,b.right-a.x,b.bottom-a.y]});
 let seed=w;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,any=()=>[area[0]+rnd()*area[2],area[1]+rnd()*area[3]];let texts=0;
 for(let i=0;i<60;i++)if(await pull(i%2,any(),any(),3))texts++;
 const left=await p.evaluate(()=>!!document.querySelector('#unitCarry,.lifted,.carrying'));
 if((await ids()).filter(x=>x>=0).sort().join()!==start||texts||left)errs.push('무작위 끌기 '+texts+left);
 await p.mouse.click(1,1);await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:false});
 console.log(w,'기물 끌기',errs)
};
// Tongs, reforger, and the monsters that break in after a fifth round. One screen size is enough; it takes about 25 s.
const raid=async(p,errs)=>{
 const snap=()=>p.evaluate(()=>({r:__t.round(),paint:__t.paint(),tongs:__t.q().tongs,reforge:__t.q().reforge,bag:__t.q().gear.slice(),worn:__t.me().units[2]?.items?.length||0}));
 const total=b=>b.reduce((x,y)=>x+y),mid=s=>p.evaluate(s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]},s);
 const drag=async(from,to)=>{const a=await mid(from),b=await mid(to);await p.mouse.move(...a);await p.mouse.down();await p.mouse.move(a[0]+15,a[1]+4,{steps:3});await p.mouse.move(...b,{steps:5});await p.waitForTimeout(80);await p.mouse.up();await p.waitForTimeout(80)};
 await p.evaluate(()=>{__t.end(34000);document.querySelectorAll('dialog[open]').forEach(d=>d.close());const m=__t.me(),q=__t.q();m.units.fill(null);for(const [i,id] of [[0,7],[2,17],[4,22],[6,29],[9,14],[22,8]])m.units[i]={id,star:3,gear:-1,items:i===2?[8,1]:[]};m.level=9;m.life=100;q.gear.fill(0);q.gear[3]=1;q.reforge=1;__t.round(5);__t.draw()});
 await drag('[data-tool=tongs]','[data-slot="2"]');let s=await snap();if(s.tongs!==2||s.worn||total(s.bag)!==3)errs.push('집게 '+JSON.stringify(s));
 await drag('[data-tool=reforge]','[data-item="3"]');s=await snap();if(s.reforge||s.bag[3]||total(s.bag)!==3||s.bag[8]!==1)errs.push('재조합기 '+JSON.stringify(s));
 await p.evaluate(()=>__t.end(0));
 await p.waitForSelector('#raidBanner',{timeout:70000});
 await p.evaluate(()=>document.querySelector('#library').click());
 const now=await p.evaluate(()=>document.querySelector('.roadBar .now')?.textContent);if(now!=='난입')errs.push('스테이지 표시 '+now);
 await p.evaluate(()=>document.querySelector('#shut').click());
 await p.waitForFunction(()=>!/난입/.test(document.querySelector('#raidBanner b').textContent),null,{timeout:15000});
 const before=(await snap()).paint;await p.evaluate(()=>document.querySelector('.loot.paint').click());if((await snap()).paint!==before+1)errs.push('물감 줍기');
 // Nobody touches the rest: it is in the paint and the items a few seconds later, on screen too, and the round moves on at once.
 const won=Date.now();
 await p.waitForFunction(()=>/저절로/.test(document.querySelector('#raidBanner span')?.textContent),null,{timeout:6000});
 const got=await p.evaluate(()=>({paint:__t.paint(),bag:__t.q().gear.reduce((a,b)=>a+b),shown:+document.querySelector('#dock .col b').textContent.replace(/\D/g,''),chips:[...document.querySelectorAll('.itemGrid [data-item]')].reduce((n,e)=>n+(+e.querySelector('b')?.textContent||1),0)}));
 if(got.paint!==before+3||got.shown!==got.paint||got.bag!==4||got.chips!==4)errs.push('난입 자동 줍기 '+JSON.stringify([before,got]));
 await p.waitForFunction(()=>!document.querySelector('#raidBanner'),null,{timeout:20000});
 if(Date.now()-won>6500)errs.push('난입 뒤 기다림 '+(Date.now()-won));
 const e=await snap();if(e.r!==6||total(e.bag)!==4||e.paint<before+3+7)errs.push('난입 보상 '+JSON.stringify([before,e]));
 // Back to the opening round for the checks that follow.
 await p.waitForTimeout(400);await p.evaluate(()=>{__t.round(1);document.querySelectorAll('dialog[open]').forEach(d=>d.close());__t.draw()});
 console.log('난입과 도구',errs.length?errs:'정상')
};
// Lobby atlas: the old badge is gone; every active artist appears with portrait and role, and nothing overflows.
const atlas=async(p,w,errs)=>{
 await p.screenshot({path:out+'/lobby_'+w+'.png'});
 const phone=w<500;await p.locator(phone?'#shortcuts button:text-is("사조별 도감")':'#atlasOpen').click();await p.waitForTimeout(400);
 const r=await p.evaluate(()=>{const A=Atelier,d=document.querySelector('#atlas'),b=[...d.querySelectorAll('.artists button')],text=b.map(x=>x.innerText);
  return {old:document.body.innerText.includes('수업 입장 완료'),braque:[...d.querySelectorAll('article')].filter(a=>a.innerText.includes('브라크')).map(a=>a.querySelector('h3').firstChild.data).join(),missing:A.painters.filter(q=>!q.retired&&!text.some(t=>t.includes(q.name)&&t.includes(q.role))).map(q=>q.name),first:[...d.querySelectorAll('h3')].slice(0,3).map(h=>h.firstChild.data).join(),blank:b.filter(x=>{const s=x.querySelector('span'),c=getComputedStyle(s);return s.offsetWidth<40||c.backgroundImage==='none'}).length,wide:document.querySelector('#atlasList').scrollWidth>document.querySelector('#atlasList').clientWidth+1,room:document.querySelector('#atlasList').clientHeight,narrow:d.querySelector('article').offsetWidth<document.querySelector('#atlasList').clientWidth-2}});
 if(r.old||r.missing.length||r.blank||r.wide||r.narrow||r.room<130||r.first!=='르네상스,바로크,로코코'||r.braque!=='입체주의')errs.push('사조별 도감 '+JSON.stringify(r));
 await p.locator('#atlas .artists button').first().click();await p.screenshot({path:out+'/atlas_'+w+'.png'});
 if(!await p.locator('#atlas .note').first().isVisible())errs.push('감상 포인트');
 await p.locator('#atlasNav button:text-is("팝아트")').click();await p.waitForTimeout(100);await p.screenshot({path:out+'/atlas2_'+w+'.png'});
 await p.locator('#closeAtlas').click();console.log(w,'사조별 도감',r.room,errs)
};
// All ten revived masterpieces in one fight, on a page of its own at the tablet's size: each of them shows itself and the crown pays.
const relicFight=async(b,base,errs)=>{const p=await b.newPage({viewport:{width:1333,height:750}});p.setDefaultTimeout(20000);p.on('pageerror',e=>errs.push('부활템 전투 '+e.message));await login(p,base);
 await p.evaluate(()=>document.querySelector('#practice').click());await p.waitForFunction(()=>!board.hidden);await p.waitForTimeout(1200);
 await p.evaluate(()=>{const put=rows=>{const F=Array(37).fill(null);for(const [at,id,star,items] of rows)F[at]={id,star,gear:-1,items:items||[]};return F},m=__t.me(),seen=window.__seen={};m.level=10;
  m.units=put([[2,58,2,[50]],[3,2,1,[47]],[4,31,3,[45]],[0,8,3,[52]],[5,17,2,[46]],[22,10,3,[48]],[24,22,3,[49]],[18,61,3,[53,20,21]],[26,52,3,[44,20,21]],[16,13,3,[51]]]);
  window.__foe=put([[2,9,3],[3,39,3],[4,45,3],[9,27,3],[10,17,2],[16,7,2],[22,14,2],[24,18,2]]);const mark=SkillFx.mark;SkillFx.mark=(kind,...a)=>{seen[kind]=1;return mark(kind,...a)};
  new MutationObserver(l=>{for(const r of l)for(const e of r.addedNodes)if(e.classList)for(const [k,is] of [['병사',e.matches('.claySoldier')],['묶임',e.matches('.coiled')],['부활!',e.matches('.gain')&&/부활!/.test(e.textContent)],['물감 +1',e.matches('.gain')&&/물감 \+1/.test(e.textContent)]])if(is)seen[k]=1}).observe(document.querySelector('#field'),{childList:true,subtree:true});
  __t.round(9);__t.draw();__t.end(100)});
 await p.waitForFunction(()=>__t.busy());let coins=0;for(const t=Date.now();Date.now()-t<40000&&await p.evaluate(()=>__t.busy());await p.waitForTimeout(80))coins=await p.evaluate(()=>__t.fight()?.coins)??coins;
 const r=await p.evaluate(()=>({seen:__seen,log:__t.q().log.join(),left:document.querySelectorAll('.claySoldier,.idol,.coiled').length,round:__t.round()}));
 for(const k of ['병사','묶임','부활!','물감 +1','leap','idol','rise','coil','gaze','scent'])if(!r.seen[k])errs.push('부활템 전투에 안 보임 '+k);
 if(!(coins>0&&coins<4)||!r.log.includes('천마총 금관 · 물감 +'+coins)||r.left||r.round!==10)errs.push('부활템 전투 '+JSON.stringify([coins,r]));
 console.log('부활템 전투 물감 +'+coins,errs);await p.close()};
const login=async(p,base)=>{await p.goto(base+'/games/mitochess/?embedded=1');
 await p.evaluate(()=>show(true));const n=await p.locator('form input').count();for(let i=0;i<n;i++)await p.locator('form input').nth(i).fill('1');
 await p.evaluate(()=>form.requestSubmit());await p.waitForFunction(()=>!picker.hidden);await p.evaluate(()=>{confirmBtn.click()});await p.waitForFunction(()=>!hall.hidden)};
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const root=path.join(__dirname,'../..'),mt={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{const u=new URL(q.url,'http://x').pathname;
 if(u.startsWith('/api/')){const a=u.split('/').pop();r.setHeader('content-type','application/json');
  return r.end(JSON.stringify(a==='login'?{nick:'테스트'}:a==='ranks'?{month:'2026-12',rows:[],accountLevel:1,xp:0}:a==='start'?{key:'testkey1234567',first:0,season:'2026-12'}:{peers:[]}))}
 const f=path.join(root,u.endsWith('/')?u+'index.html':u);fs.readFile(f,(e,b)=>{if(e){r.statusCode=404;return r.end()}r.setHeader('content-type',mt[path.extname(f)]||'application/octet-stream');if(u.endsWith('board.js'))b=Buffer.from(b.toString().replace('if(!rival.monster){\n   // The opponent','if(window.__foe)rival={...rival,monster:false,level:9,units:window.__foe};if(!rival.monster){\n   // The opponent').replace('function unlock(){','window.__t={q:()=>quest,me:()=>me,goals:()=>goals(),draw:()=>draw(),unlock:()=>unlock(),round:n=>n?round=n:round,paint:()=>paint,end:ms=>{if(!countdown)startPreparation();countdown.end=Date.now()+ms},busy:()=>!!battle,fight:()=>battle,draft:()=>showDraft()};\nfunction unlock(){'));if(u.endsWith('artists.js'))b=Buffer.from(b.toString().replace('{hp:u.hp||48,max:u.hp||48,atk:u.atk||11','{hp:u.hp||1500,max:u.hp||1500,atk:u.atk||3'));r.end(b)})}).listen(0,async()=>{
 const base='http://127.0.0.1:'+srv.address().port,b=await chromium.launch();let bad=0;
 await Promise.all([[1280,800],[1024,768],[844,390],[390,844]].map(async([w,h])=>{const p=await b.newPage({viewport:{width:w,height:h}});p.setDefaultTimeout(15000);const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>{errs.push('dialog '+d.message());d.dismiss()});
  const beside=w===1280?relicFight(b,base,errs).catch(e=>errs.push('부활템 전투 '+e.message.slice(0,200))):0;
  try{await login(p,base);
  const menu=await p.evaluate(()=>{document.querySelector('#visit').click();const v=[...document.querySelector('#movement').options].map(o=>o.value);document.querySelector('#collection').close();return v.includes('판화가')});
  await atlas(p,w,errs);
  await p.evaluate(()=>document.querySelector('#practice').click());await p.waitForFunction(()=>!board.hidden);await p.waitForTimeout(1500);
  const r=await p.evaluate(()=>{const $=q=>document.querySelector(q),dlg=()=>[...document.querySelectorAll('dialog[open]')].pop();
   const offers=[...document.querySelectorAll('.offer')].map(o=>[...o.querySelectorAll('.labels span')].map(x=>x.textContent).join('/'));
   $('#library').click();const lib=dlg().innerText.includes('로트레크'),count=dlg().querySelectorAll('.roster:last-of-type [data-info]').length;
   const tag=id=>{dlg().querySelector('[data-info="'+id+'"]').click();const t=[...dlg().querySelectorAll('[data-tag]')].map(x=>x.dataset.tag).join('/');$('#prev,[data-list]').click();if(!dlg().querySelector('[data-info="6"]'))$('#library').click();return t};
   const out={다빈치:tag(6),라파엘로:tag(7),브루넬레스키:tag(13),마네:tag(29)};dlg().close();return {offers,lib,count,out}});
  const before=await p.evaluate(()=>document.querySelectorAll('.fighter,.unit,[data-unit]').length);await p.screenshot({path:`${out}/ui_${w}.png`});
  console.log(w+'x'+h,JSON.stringify(r),'도감에 판화가 사조',menu,'오류',errs);await dragging(p,w,errs);if(w===1280)await raid(p,errs);await extra(p,w,errs);await beside;if(errs.length)bad++}catch(e){bad++;console.log(w,'FAIL',e.message.slice(0,300),errs)}}));
 await b.close();srv.close();process.exit(bad)});

