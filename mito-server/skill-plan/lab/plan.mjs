// The numbers waiting for the teacher's approval (2026-12-31).
import {LAB,P,live,opt} from './base.mjs';
// Ways of fighting: B one heavy blow, S many quick blows, M skill, H healing, T holding the line.
const ways={
 T:live.filter(i=>P[i].role==='탱커'),H:live.filter(i=>P[i].role==='수호요정'),
 B:[12,17,20,34,5,63,76, 2,14,18,21,29,38,74],
 S:[35,53,69, 27,42,66,52],
 M:[...live.filter(i=>P[i].role==='마법사'), 45,62,72, 11,51,56,61]
};
export const type={};for(const w in ways)for(const i of ways[w])type[i]=w;
// Fitting stats count 1.3 times.
const love={B:{atk:1.3,crit:1.3},S:{speed:1.3},M:{spell:1.3,mana:1.3},H:{spell:1.3,mana:1.3},T:{hp:1.3,armor:1.3,magic:1.3}};
export const way={
 B:{atk:1.1,speed:.75,skill:1.75,cap:40,love:love.B},
 S:{atk:.8,speed:1.2,skill:.95,quick:2,cap:30,love:love.S},
 M:{atk:.8,skill:1.45,pure:1,love:love.M},
 H:{atk:.75,skill:1.2,pure:1,love:love.H},
 T:{atk:.9,mana:10,skill:.95,love:love.T}
};
// Extra factor on the skill, so that the movements stay even.
const own={};const give=(k,names)=>{for(const n of names.split(' ')){const i=P.findIndex(p=>p.name.replace(' ','')===n);if(i<0)throw Error(n);own[i]=k}};
give(1.16,'미켈란젤로 도나텔로 베로키오 보티첼리 라파엘로 티치아노 다빈치 브루넬레스키 뒤러');
give(1.1,'고야 프리드리히 제리코 들라크루아 터너 컨스터블');
give(1.06,'와토 프라고나르 팔코네');
give(1.04,'아르프 만레이 피카비아 뒤샹 하우스만 하트필드');
give(1.03,'세잔 고갱 고흐 시냐크 쇠라');
give(.94,'드가 르누아르 모리조 피사로 카사트 모네 시슬레 마네');
give(.92,'올덴버그 인디애나 해밀턴 워홀 리히텐슈타인 키스해링');
give(.9,'카노바 다비드 앵그르 카우프만 우동');
export {own};
// Recommended items per way, best first. Measured with random sets of three.
export const kits={B:[20,14,17,16,19],S:[41,18,42,16,14],M:[13,15,12,18,25],H:[38,13,12,18,31],T:[8,29,24,10,26]};
// Ten revived masterpieces: plain stats (items 44 to 53) and the numbers of their special rules.
const stats=[
 ['사모트라케의 니케',{atk:12,speed:.15,wing:1}],
 ['라오콘 군상',{hp:50,armor:.08,coil:1}],
 ['라스코 동굴벽화',{atk:8,crit:.1,leap:1}],
 ['투탕카멘의 황금 가면',{hp:40,rise:1}],
 ['로제타석',{spell:.15,mana:15,stone:1}],
 ['밀로의 비너스',{spell:.2,milo:1}],
 ['병마용',{hp:70,armor:.12,army:1}],
 ['백제금동대향로',{hp:50,mana:10,censer:1}],
 ['네페르티티 흉상',{hp:60,armor:.12,magic:.08,gaze:1}],
 ['천마총 금관',{atk:10,spell:.35,crit:.1,crown:1}]
];
for(const [k,[name,mods]] of stats.entries())Object.assign(LAB.relics[k][1],mods);
Object.assign(LAB.r,{
 wing:{range:2,most:3,speed:.2},          // range +2, and +1 with attack speed +20%p per kill, three times
 coil:{range:1,men:2,every:5000,first:1000,time:3000,slow:.1}, // two far-reaching enemies must come close
 leap:{fly:500,time:1500,guard:.2},       // jumps to the last row, 20% less damage for 1.5 s
 rise:{wait:1500,hp:.7},                  // once: back after 1.5 s with 70% health
 stone:{power:.7},                        // every skill once more at 70%
 milo:{mana:26},                          // no basic attacks, 26 mana a second
 army:{hp:1,atk:1},                       // a clay soldier with the wearer's health and attack
 censer:{every:2000,heal:.05,mana:6,near:3},
 gaze:{every:5000,first:1000,near:3,time:4000,weak:.15} // enemies within three cells attack only the wearer
});
export const use=name=>{
 if(name==='now'){LAB.v=null;opt.kit=null;return}
 const made={};for(const i of live){const w=way[type[i]];made[i]={...w,skill:w.skill*(own[i]??1)}}
 LAB.v={way:id=>made[id]};opt.kit=Object.fromEntries(live.map(i=>[i,kits[type[i]]]))
};
