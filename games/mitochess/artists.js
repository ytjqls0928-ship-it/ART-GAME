// Shared by the live board, AI battles, deck guide and balance tests.
const Atelier=(()=>{
// A change in shop tier need not raise a defender's damage.
const baseAttackOverrides={미켈란젤로:21};
// Base strength by cost (1 to 5), applied at every star level: expensive artists start stronger.
const costPower=[{hp:1,atk:1},{hp:1.05,atk:1},{hp:1.2,atk:1.1},{hp:1.35,atk:1.2},{hp:1.6,atk:1.4}];
// Three-star base growth by cost. Flat equipment bonuses are applied afterwards.
const threeStarScale=[0,2.35,3,3.4,5.5,8];
const painters=[
'모네 1 마법사 인상주의 회화가 빛의표현|〈수련〉에서 수면에 비친 빛과 색을 살펴보세요.',
'르누아르 2 수호요정 인상주의 회화가 빛의표현|〈물랭 드 라 갈레트의 무도회〉에서 나뭇잎 사이로 떨어지는 햇빛을 찾아보세요.',
'모리조 1 명사수 인상주의 회화가 빛의표현|〈요람〉에서 얇은 천에 스며드는 빛을 살펴보세요.',
'고흐 5 마법사 후기인상주의 회화가 질감|〈별이 빛나는 밤〉의 노랑과 파랑이 만드는 대비를 보세요.',
'세잔 3 탱커 후기인상주의 회화가 형태력|생트빅투아르산을 그린 작품에서 색면으로 쌓은 덩어리를 찾아보세요.',
'고갱 4 전사 후기인상주의 회화가 색면|〈설교 후의 환영〉에서 땅을 붉게 칠한 이유를 생각해 보세요.',
'다빈치 5 마법사 르네상스 회화가 명암대조|〈모나리자〉의 부드러운 명암 변화와 인체 연구에 주목하세요.',
'라파엘로 3 수호요정 르네상스 회화가 원근법|〈아테네 학당〉에서 건축물과 인물의 균형을 찾아보세요.',
'미켈란젤로 3 탱커 르네상스 조각가 해부학|〈다비드〉의 근육과 무게중심을 살펴보세요.',
'도나텔로 1 탱커 르네상스 조각가 형태력|청동 〈다비드〉에서 한쪽 다리에 체중을 실은 자세를 보세요.',
'보티첼리 1 마법사 르네상스 회화가 장식성|〈비너스의 탄생〉에서 머리카락을 따라 흐르는 곡선을 찾아보세요.',
'티치아노 2 명사수 르네상스 회화가 색채감각|〈성모 승천〉의 붉은색이 시선을 어디로 이끄는지 보세요.',
'뒤러 3 전사 르네상스 판화가 해부학|〈아담과 이브〉의 촘촘한 판화 선과 인체 비례를 살펴보세요.',
'브루넬레스키 4 탱커 르네상스 원근법 공간구성|피렌체 대성당의 돔을 설계하고 선원근법을 실험했어요.',
'앵그르 3 명사수 신고전주의 회화가 선의표현|앵그르는 선을 가장 중요하게 여겼어요. 〈그랑드 오달리스크〉에서 등을 따라 길게 이어지는 윤곽선을 찾아보세요.',
'카라바조 1 마법사 바로크 회화가 명암대조|〈성 마태오의 소명〉에서 어둠을 가르는 빛을 찾아보세요.',
'베르니니 2 탱커 바로크 조각가 역동성|〈아폴론과 다프네〉에서 단단한 대리석이 잎으로 변하는 모습을 보세요.',
'다비드 2 전사 신고전주의 회화가 선의표현|〈호라티우스 형제의 맹세〉에서 세 아치와 인물 무리의 관계를 살펴보세요.',
'벨라스케스 2 명사수 바로크 회화가 공간구성|〈시녀들〉의 거울과 열린 문이 공간에 깊이를 더하는 방식을 살펴보세요.',
'렘브란트 3 마법사 바로크 판화가 명암대조|판화 〈세 개의 십자가〉에서 촘촘한 선이 만든 빛과 어둠을 찾아보세요.',
'루벤스 4 전사 바로크 회화가 역동성|〈십자가를 세움〉의 대각선 구도와 인물의 움직임을 따라가 보세요.',
'와토 1 명사수 로코코 회화가 빛의표현|〈키테라섬의 순례〉에서 옷과 풍경에 번지는 부드러운 빛을 찾아보세요.',
'부셰 2 수호요정 로코코 회화가 장식성|〈퐁파두르 부인〉의 드레스와 실내 장식에 쓰인 색을 비교해 보세요.',
'프라고나르 3 마법사 로코코 회화가 역동성|〈그네〉에서 드레스와 날아가는 신발이 만드는 흐름을 살펴보세요.'
,
'베로키오 4 탱커 르네상스 조각가 형태력|다빈치가 수학한 공방의 스승이에요. 〈다비드〉의 자세를 보세요.',
'피사로 2 탱커 인상주의 회화가 점묘법|인상주의 전시에 쇠라와 시냐크를 소개했고, 한동안 작은 색점을 나란히 찍는 점묘법으로 작업했어요.',
'시슬레 3 마법사 인상주의 회화가 빛의표현|〈포르마를리의 홍수〉에서 물에 비친 하늘을 보세요.',
'드가 3 명사수 인상주의 회화가 역동성|발레 수업 장면의 비대칭 구도를 살펴보세요.',
'카사트 4 수호요정 인상주의 판화가 선의표현|〈아이의 목욕〉에서 내려다보는 구도를 보세요.',
'마네 5 명사수 인상주의 사실주의 회화가 사실성|〈피리 부는 소년〉의 평평한 배경에 주목하세요. 게임에서는 두 사조에 속해요.',
'페기구겐하임 2 수호요정 예술후원가|현대 미술을 후원한 수집가예요. 출전 1~2라운드마다 물감, 카드, 무료 새로고침, XP 또는 장비를 선물해요. 3성은 보상이 커져요.',
'카노바 1 탱커 신고전주의 조각가 형태력|〈아모르의 입맞춤으로 되살아난 프시케〉에서 두 팔이 그리는 원을 찾아보세요.',
'카우프만 4 수호요정 신고전주의 회화가 공간구성|〈자녀를 보물로 소개하는 코르넬리아〉에서 손짓과 시선을 따라가 보세요.',
'프리드리히 1 수호요정 낭만주의 회화가 공간구성|〈안개 바다 위의 방랑자〉에서 등을 보인 인물과 먼 산의 거리를 느껴 보세요.',
'제리코 2 전사 낭만주의 회화가 해부학|〈메두사호의 뗏목〉에서 구조 신호를 보내는 사람까지 이어지는 대각선을 찾아보세요.',
'들라크루아 3 전사 낭만주의 회화가 색채감각|〈민중을 이끄는 자유의 여신〉에서 깃발의 세 색이 반복되는 곳을 찾아보세요.',
'터너 4 마법사 낭만주의 회화가 빛의표현|〈비, 증기, 속도〉에서 빛과 안개에 녹아드는 기차를 찾아보세요.',
'밀레 1 수호요정 사실주의 회화가 사실성|〈이삭 줍는 여인들〉에서 허리를 굽힌 세 사람과 먼 들판의 빛을 비교해 보세요.',
'도미에 2 명사수 사실주의 판화가 사실성|석판화 〈입법부의 배〉에서 인물의 표정을 강조한 선을 살펴보세요.',
'쿠르베 3 탱커 사실주의 회화가 질감|〈돌 깨는 사람들〉에서 돌과 해진 옷의 질감을 비교해 보세요.',
'로트레크 1 명사수 판화가 선의표현 역동성|툴루즈로트레크의 석판 포스터 〈물랭 루주, 라 굴뤼〉에서 선과 실루엣으로 춤을 표현한 방식을 살펴보세요.',
'시냐크 3 수호요정 신인상주의 회화가 점묘법|시냐크는 신인상주의 화가예요. 항구 풍경을 멀리서 보고 가까이서 보면 물빛을 이룬 색점들이 보여요.',
'쇠라 4 명사수 신인상주의 회화가 점묘법|신인상주의 화가 쇠라의 〈그랑드자트섬의 일요일 오후〉에서 색점들이 멀리서 어떻게 섞여 보이는지 살펴보세요.',
'브라크·초기 1 탱커 야수주의 회화가 형태력|브라크는 입체주의 이전에 야수파와 함께했어요. 이 카드는 초기의 브라크예요. 피카소 해금에는 4코 입체주의 브라크가 필요해요.',
'뒤피 1 수호요정 야수주의 판화가 선의표현|라울 뒤피는 야수파의 밝은 색으로 풍경을 그리고, 아폴리네르의 시집에 목판화도 남겼어요.',
'블라맹크 2 전사 야수주의 회화가 질감|샤투의 풍경을 그린 그림에서 물감이 두껍게 쌓인 곳과 붓이 움직인 방향을 따라가 보세요.',
'드랭 4 탱커 야수주의 회화가 색면|1905년 마티스와 함께 콜리우르에서 그림을 그렸어요. 바다와 길에 칠한 실제와 다른 색을 찾아보세요.',
'마티스 5 마법사 야수주의 회화가 색채감각|〈모자를 쓴 여인〉 속 얼굴에는 초록과 주황도 있어요. 피부색을 자유롭게 바꾸면 어떤 느낌이 드나요?',
'칸딘스키 5 마법사 즉흥 추상|칸딘스키의 〈즉흥〉 연작에는 선과 색의 리듬이 있어요. 음악을 떠올리며 따뜻한 추상을 감상해 보세요.',
'몬드리안 5 마법사 차가움 추상|몬드리안의 차가운 추상에서 수평선과 수직선이 만든 칸을 찾아보세요. 빨강·파랑·노랑의 크기가 어떻게 다른가요?',
'브라크 4 탱커 입체주의 추상 콜라주|피카소와 함께 여러 시점으로 사물을 그렸어요. 〈바이올린과 촛대〉에서 잘게 나뉜 형태를 찾아보세요.',
'피카소 5 명사수 입체주의 추상 콜라주|〈만돌린을 든 소녀〉에서 여러 방향으로 본 모습을 한 화면에 담은 흔적을 찾아보세요. 추상은 이 게임에서 공유하는 표현 특성이에요.',
'뒤샹 3 명사수 다다이즘 반예술 레디메이드|마르셀 뒤샹은 이미 만들어진 물건을 골라 작품으로 제시했어요. 〈샘〉은 무엇이 예술이 될 수 있는지 묻는 작품이에요.',
'마송 1 전사 초현실주의 회화가 선의표현|앙드레 마송은 자동기술법으로 손이 먼저 움직이도록 했어요. 선이 어떤 모습으로 변하는지 살펴보세요.',
'미로 2 수호요정 초현실주의 판화가 색채감각|호안 미로는 회화와 판화를 모두 남겼어요. 판화 속에서 별이나 새처럼 보이는 색과 기호를 찾아보세요.',
'에른스트 3 탱커 초현실주의 다다이즘 회화가 질감|막스 에른스트는 쾰른에서 다다를 이끈 뒤 초현실주의로 나아갔어요. 종이 밑에 물건을 놓고 문질러 무늬를 얻는 프로타주를 활용했어요.',
'마그리트 4 명사수 초현실주의 회화가 공간구성|르네 마그리트의 〈피레네의 성〉에서 커다란 바위가 어디에 떠 있는지 살펴보세요.',
'달리 5 마법사 초현실주의 회화가 사실성|살바도르 달리의 〈기억의 지속〉은 꿈 같은 장면을 정밀하게 그렸어요. 늘어진 시계를 찾아보세요.',
'올덴버그 1 탱커 팝아트 조각가 형태력|클라스 올덴버그는 평범한 물건을 거대한 조각으로 만들었어요. 거리의 〈빨래집게〉 옆에 사람이 서면 얼마나 작아 보일까요?',
'인디애나 2 수호요정 팝아트 조각가 색면|로버트 인디애나의 〈LOVE〉는 네 글자를 두 줄로 쌓았어요. 살짝 기울어진 글자를 찾아보세요.',
'워홀 3 마법사 팝아트 판화가 색면|앤디 워홀은 실크스크린으로 같은 얼굴을 여러 번 찍었어요. 색만 바꿔도 얼굴의 느낌이 달라지나요?',
'리히텐슈타인 4 명사수 팝아트 회화가 선의표현|로이 리히텐슈타인은 만화의 한 장면처럼 굵은 윤곽선과 규칙적인 인쇄 망점을 크게 그렸어요. 신인상주의의 점묘법과 비교해 보세요.',
'키스해링 5 전사 팝아트 회화가 선의표현|키스 해링은 뉴욕 지하철역의 검은 광고판에 분필로 그림을 그렸어요. 인물 주변의 짧은 선은 어떤 움직임을 보여 주나요?',
'우동 5 전사 신고전주의 조각가 형태력|장앙투안 우동은 눈동자를 깊게 파 빛이 맺힌 듯한 눈을 조각했어요. 〈볼테르〉의 눈과 입가에서 어떤 성격이 느껴지나요?',
'컨스터블 5 수호요정 낭만주의 회화가 빛의표현|존 컨스터블은 들판에 나가 구름을 여러 번 관찰하고 그렸어요. 〈건초 마차〉의 하늘은 어떤 날씨로 보이나요?',
'팔코네 4 탱커 로코코 조각가 장식성|에티엔모리스 팔코네의 〈위협하는 큐피드〉는 손가락을 입에 대고 비밀이라고 속삭이는 듯해요. 프라고나르의 〈그네〉에서도 이 조각을 찾아보세요.',
'할스 3 명사수 바로크 회화가 질감|프란스 할스는 빠르고 대담한 붓질로 살아 있는 듯한 표정을 그렸어요. 〈말레 바베〉에서 붓 자국이 그대로 보이는 곳을 찾아보세요.',
'페르메이르 1 수호요정 바로크 회화가 빛의표현|요하네스 페르메이르는 바로크 시대 네덜란드의 화가예요. 〈우유를 따르는 여인〉에서 창으로 들어온 빛이 빵과 그릇에 만든 밝은 점을 찾아보세요.',
'고야 1 탱커 낭만주의 판화가 명암대조|프란시스코 고야의 〈1808년 5월 3일〉에서 등불은 누구를 가장 밝게 비추나요? 총을 든 사람들의 얼굴은 보이나요?',
'에이킨스 1 전사 사실주의 회화가 해부학|토머스 에이킨스는 해부학을 공부하고 노 젓는 사람의 몸을 자세히 그렸어요. 〈싱글 스컬을 탄 맥스 슈미트〉의 물에는 무엇이 비치나요?',
'아르프 1 탱커 다다이즘 조각가 추상|장 아르프는 종이 조각을 떨어뜨리는 우연을 이용해 콜라주를 만들었어요. 조각들의 간격과 방향을 살펴보세요. 완전히 우연처럼 보이나요?',
'만레이 2 마법사 다다이즘 빛의표현|만 레이는 카메라 없이 인화지 위에 물건을 올리고 빛을 비춰 〈레이오그래프〉를 만들었어요. 하얗게 남은 모양은 어떤 물건일까요?',
'피카비아 2 전사 다다이즘 회화가 추상|프랑시스 피카비아는 1912년 〈샘〉처럼 큰 추상화를 그렸고, 다다 시기에는 기계 부품 같은 그림도 그렸어요. 화면의 조각에서 어떤 움직임이 느껴지나요?',
'하우스만 4 마법사 다다이즘 조각가 콜라주|라울 하우스만은 뜻 없는 글자를 소리 내어 읽는 소리시를 발표했어요. 〈기계 머리〉에 붙은 자와 부품을 찾아보세요.',
'하트필드 5 명사수 다다이즘 콜라주|존 하트필드는 신문과 책에 실린 사진을 오려 붙여 독재와 전쟁을 비판했어요. 서로 다른 사진이 만나면 뜻이 어떻게 달라지나요?',
'샤갈 2 마법사 초현실주의 회화가 색채감각|마르크 샤갈은 초현실주의 모임에 들어가지는 않았지만, 꿈같은 그림으로 초현실주의자들의 관심을 받았어요. 〈나와 마을〉에서 크기가 이상한 것을 찾아보세요.',
'해밀턴 2 전사 팝아트 회화가 콜라주|리처드 해밀턴은 1956년에 잡지 광고를 오려 붙인 콜라주를 만들었어요. 팝아트 초기의 대표작으로 꼽혀요. 방 안에서 광고에 나올 법한 물건을 찾아보세요.',
'루오 1 탱커 야수주의 회화가 선의표현|조르주 루오는 마티스와 같은 스승에게 배웠어요. 야수파와 함께 전시했지만 자기만의 길을 걸었어요. 〈늙은 왕〉의 굵고 검은 선을 따라가 보세요. 스테인드글라스의 검은 테두리와 닮았나요?'
].map(line=>{
 const spaced={페기구겐하임:'페기 구겐하임',키스해링:'키스 해링',만레이:'만 레이'};
 const [info,note]=line.split('|'),[name,c,role,...tags]=info.split(' ');
 const power=costPower[c-1];
 const baseHp=Math.round((role==='탱커'?(name==='브라크'?200:160):100)*power.hp);
 const baseAtk=Math.round((baseAttackOverrides[name]??(17+2*Number(c)))*power.atk);
 return {name:spaced[name]||name,c:+c,baseAtk,baseHp,role,tags,note}
});
// Retired artists keep their index so saved boards stay readable, but never appear again.
// Braque appears only as a Cubist (the teacher's choice). Rouault took the place of his early Fauvist card.
const retired=new Set(['로트레크','브라크·초기'].map(name=>painters.findIndex(p=>p.name===name)));
painters.forEach((p,i)=>p.retired=retired.has(i));
const names=painters.map(p=>p.name),roles=painters.map(p=>p.role),cost=i=>painters[i].c;
const pop={royPower:210,haringPower:280,power:[0,50,75,100],oldenburg:names.indexOf('올덴버그'),indiana:names.indexOf('인디애나'),warhol:names.indexOf('워홀'),roy:names.indexOf('리히텐슈타인'),haring:names.indexOf('키스 해링')};
const matisse=names.indexOf('마티스'),rouault=names.indexOf('루오');
// Five ways of fighting. Attack, speed and skill are set together, so that a fitting item makes the skill work.
// atk, speed and skill are factors, cap is the mana one skill takes, mana a head start.
// pure: the skill keeps the artist's own strength, whatever the attack and the attack items are.
// quick: the skill grows with the attack speed, this many times as fast. fits: these stats of an item count `fit` times.
const fit=1.3,ways={
 '한 방':{atk:1.1,speed:.75,skill:1.75,cap:40,fits:['atk','crit'],tip:'느리지만 한 번이 아주 세요.',
  who:'모리조 와토 다비드 벨라스케스 제리코 도미에 해밀턴 뒤러 앵그르 고갱 루벤스 마네 우동 하트필드'},
 '연타':{atk:.8,speed:1.2,skill:.95,quick:2,cap:30,fits:['speed'],tip:'빠르게 여러 번 때리고 스킬을 자주 써요. 공격 속도가 오르면 스킬도 세져요.',
  who:'마송 에이킨스 드가 들라크루아 뒤샹 할스 쇠라'},
 '기술':{atk:.8,speed:1,skill:1.45,pure:true,fits:['spell','mana'],tip:'기본 공격은 약하고 스킬이 세요. 공격력 아이템은 스킬에 도움이 되지 않아요.',role:'마법사',
  who:'블라맹크 피카비아 키스해링 티치아노 마그리트 리히텐슈타인 피카소'},
 '회복':{atk:.75,speed:1,skill:1.2,pure:true,fits:['spell','mana'],tip:'스킬로 아군을 돌봐요. 기술 위력이 오르면 더 많이 회복해요.',role:'수호요정'},
 '버팀':{atk:.9,speed:1,skill:.95,mana:10,fits:['hp','armor','magic'],tip:'앞에서 오래 버티고 보호막을 일찍 써요. 체력이 오르면 보호막도 두꺼워져요.',role:'탱커'}
};
const wayNames=painters.map(p=>Object.keys(ways).find(k=>ways[k].who?.split(' ').includes(p.name.replace(' ','')))||
 Object.keys(ways).find(k=>ways[k].role===p.role)||'한 방');
const wayOf=id=>ways[wayNames[id]];
// The skills of a whole movement a little stronger or weaker, so that the movements stay even. Boucher keeps his own strength.
const skillRates={르네상스:1.16,낭만주의:1.1,로코코:1.06,다다이즘:1.04,후기인상주의:1.03,신인상주의:1.03,인상주의:.94,팝아트:.92,신고전주의:.9};
const skillRate=id=>wayOf(id).skill*(painters[id].name==='부셰'?1:skillRates[painters[id].tags[0]]??1);
const manaCost=id=>wayOf(id).cap||Combat.roles[roles[id]][3];
const modern={
 kandinsky:names.indexOf('칸딘스키'),mondrian:names.indexOf('몬드리안'),
 braque:names.indexOf('브라크'),picasso:names.indexOf('피카소'),
 note:800,grid:600,gridPower:135,shotPower:320
};
function picassoGoal(stars){
 return [stars.has(modern.braque),'브라크 2성 달성']
}
// Van Gogh joins once his two colleagues are ready, so nobody has to find him among twelve expensive artists.
const vanGogh={id:names.indexOf('고흐'),cezanne:names.indexOf('세잔'),gauguin:names.indexOf('고갱')};
function vanGoghGoal(units,stars){
 const two=stars.has(vanGogh.cezanne),near=units.slice(0,28).some(u=>u?.id===vanGogh.gauguin);
 return [two&&near,(two?'✓ ':'')+'세잔 2성 · '+(near?'✓ ':'')+'고갱 출전']
}
// Only local HP damage counts. An interrupted battle discards this tally.
function tallyDamage(tally,from,hpLost){
 if(from.side!==0||hpLost<=0)return;
 const key=from.id===modern.kandinsky?'note':from.id===modern.mondrian?'grid':null;
 if(!key)return false;
 tally[key]+=hpLost;
 return true
}
function rewardProgress(saved,round,key){
 const total=saved[key]+(round?.[key]||0),step=modern[key];
 const earned=Math.floor((total+1e-8)/step);
 return {earned,remainder:Math.max(0,total-step*earned)}
}
function settleArt(quest,damage,random=Math.random){
 const notes=rewardProgress(quest.art,damage,'note'),grids=rewardProgress(quest.art,damage,'grid');
 quest.art={note:notes.remainder,grid:grids.remainder};
 const items=[0,0];
 for(let i=0;i<notes.earned;i++)items[random()<.5?0:1]++;
 items.forEach((n,i)=>quest.gear[i]+=n);
 quest.free+=grids.earned;
 return {items,free:grids.earned}
}
const impressionRules={cap:45,power:65,manetHits:40,manetRealism:30};
const workshop={share:25,guardAt:9,growth:32,healthLimit:35};
const healthNote=`활력과 형태력의 합이 ${workshop.healthLimit}%를 넘으면 넘는 부분은 절반만 더해요.`;
const guardNote='조각가와 공간구성을 함께 받으면 조각가로 줄인 뒤 남은 피해의 10%를 더 줄여요.';
const surreal={
 masson:names.indexOf('마송'),miro:names.indexOf('미로'),ernst:names.indexOf('에른스트'),
 magritte:names.indexOf('마그리트'),dali:names.indexOf('달리')
};
const effects={
 르네상스:['활력',[5,7,10,15,25],'활력만큼 최대 체력이 늘어요. 기본 공격 후 3명부터 최대 체력의 1%, 5명부터 1.5%, 7명부터 2%, 9명부터 3%를 회복해요. '+healthNote],
 인상주의:['추가 타격 확률',[15,25,35],`6명이면 최고 단계예요. 다른 특성을 합쳐 최대 ${impressionRules.cap}%, 기본 공격당 한 번만 발동해요. 추가 피해는 별 등급에 따른 기본 공격력의 ${impressionRules.power}%예요. 적의 피해 감소율을 무시하고 장비·공격력 보너스·치명타의 영향을 받지 않아요.`],
 후기인상주의:['공격력',[15,20],'세잔·고갱·고흐 중 두 명이 있으면 징표 1개, 세 명이 모두 있으면 최대 4개까지 받아요. 왼쪽 화해 버튼을 누른 뒤 인상주의·신인상주의 화가를 눌러 장착하거나 회수해요. 원래 사조를 유지하며 후기인상주의 화가와 같은 공격력 보너스를 받아요.'],
 바로크:['공격력',[10,17,24,32,45],'미술가마다 가장 높은 별만 더해요. 일곱 명 모두 2성이면 ★14로 금색이에요.'],신고전주의:['피해 감소',[12,15,19],'전투 시작 때 같은 줄에 다른 신고전주의 미술가가 있으면 본인의 피해 감소가 6%p 더 올라요. 금빛 저울이 뜨면 균형이 완성된 거예요. 전투 중 이동해도 유지돼요.'],
 회화가:['공격력',[10,20,35]],조각가:['피해 감소',[15,22],guardNote],판화가:['추가 타격 확률',[20]],건축가:['체력',[18]],
 형태력:['체력',[10,20,30],healthNote],해부학:['약한 적에게 추가 피해',[20,40],'체력이 30% 이하인 적에게 적용'],명암대조:['치명타 확률',[15,30],'치명타는 피해 2배'],
 빛의표현:['추가 타격 확률',[12]],색채감각:['공격력',[12,22]],선의표현:['치명타 확률',[12]],공간구성:['피해 감소',[10],guardNote],원근법:['첫 공격 피해',[35]],
 로코코:['물감 10개당 치명타 확률',[2,3,5,8],'전투 시작 시 최대 50물감까지만 계산해요. 4명이면 다른 아군도 10물감당 치명타 확률이 2%p 올라요. 치명타는 피해 2배예요.'],
 역동성:['추가 타격 확률',[12,20]],사실성:['첫 공격 피해',[30]],질감:['공격력',[15]],장식성:['체력',[15]],사실주의:['피해 감소 무시',[20,40,60],`적의 피해 감소율 중 일부를 무시해요. 3명부터 각자 세 번째 기본 공격마다 공격력의 30%, 5명이면 50%를 추가해요. 4명부터 사실주의 화가의 최대 체력도 10% 늘어요. 이 추가 타격을 ${impressionRules.manetRealism}회 쌓으면 마네가 열려요.`],예술후원가:['선물',[1],'출전 1~2라운드마다 선물 1회 · 3성 강화'],
 낭만주의:['최대 피해 증가',[25,42,55],'체력을 잃을수록 피해가 커지고 절반 이하에서 최대가 돼요. 5명이 모이면 낭만주의 화가가 받는 피해도 15% 줄어요.'],
 야수주의:['최대 체력 비례 피해',[10,20,22],'야수주의 화가들이 같은 적에게 기본 공격을 합쳐 3번 맞히면 적 최대 체력의 일부를 추가 피해로 주는 원색 폭발이 일어나요. 점 두 개가 보이면 다음 기본 공격에 터져요. 기술과 추가 타격은 횟수에서 빼고, 피해 감소와 보호막은 적용해요.'],
 점묘법:['시작 마나',[10,20],'작은 색점을 모으듯 마나를 미리 채워 첫 기술을 앞당겨요.'],
 색면:['체력',[12,22],'넓은 색면을 쓰는 화가끼리 만나면 최대 체력이 늘어요.'],
 신인상주의:['화해 연계',[5],'쇠라·시냐크는 점묘법으로 첫 기술을 앞당겨요. 두 화가 모두 징표를 받으면 화해에 참여한 화가들의 공격력 보너스가 5%p 올라요.'],
 즉흥:['장비 1개',[modern.note],'칸딘스키가 적 체력을 누적 800 깎을 때마다 나이프 또는 붓을 같은 확률로 얻어요. 전투가 끝나면 지급하고 남은 피해량은 다음 라운드에 이월해요.'],
 차가움:['무료 새로고침 1회',[modern.grid],'몬드리안이 적 체력을 누적 600 깎을 때마다 무료 새로고침을 1회 얻어요. 전투 후 지급하며 남은 피해량은 이월해요. 새로고침을 누르면 무료권부터 사용해요.'],
 입체주의:['적 피해 감소율 약화',[40],'두 화가의 기본 공격이 적의 피해 감소율을 3초간 40% 낮춰요. 예를 들어 25%가 15%로 줄어요. 모든 아군이 혜택을 받고, 다시 맞히면 시간만 늘어나요.'],
 추상:['시작 마나',[10,15],'추상은 게임에서 화가들을 이어 주는 특성이에요. 서로 다른 화가 두 명부터 첫 기술을 빨리 써요.'],
 다다이즘:['우연의 추가 피해',[30,55,90],'다다이스트들은 우연과 장난으로 예술의 규칙에 질문을 던졌어요. 다다이즘 화가가 기본 공격을 할 때마다 셋 중 하나가 무작위로 나와요. ① 콜라주: 피해가 30·55·90% 커져요. ② 소음시: 맞은 적의 마나를 4·6·9 줄여요. ③ 레디메이드: 자기 최대 체력의 2·4·5%만큼 보호막을 얻어요. 수치는 2·4·6명 순서예요.'],
 반예술:['라운드당 퀴즈 1회',[1],'반예술은 예술에 대한 고정관념을 깨려는 태도예요. 뒤샹 한 명을 배치하면 매 라운드 상점 자리에 퀴즈가 열려요. 여러 명이어도 한 문제만 나와요. 대기석으로 옮기면 작품과 기록이 유지되고, 마지막 뒤샹을 팔면 사라져요. 정답을 맞히면 관련 작품을 한 점 소장해요. 틀려도 이미 모은 작품은 남아요.'],
 초현실주의:['꿈의 통로',[50,150,220],'각 화가의 첫 기본 공격부터 3회마다 처음 배치한 세로줄 맨 뒤의 적에게 공격력에 비례한 피해를 더 줘요. 줄이 비면 원래 적에게 절반만 줘요. 같은 적이 2초 안에 다시 받는 통로 피해는 절반이에요. 치명타와 추가 타격은 적용되지 않아요.'],
 레디메이드:['5점 또는 8점 교환',[1],'레디메이드는 이미 만들어진 물건을 골라 작품으로 제시하는 방식이에요. 게임에서는 작품 5점은 물감 3개, 8점은 물감 8개로 바꿀 수 있어요.'],
 팝아트:['반복 인쇄',[1,2,3],'팝아트 작가가 기술을 쓰면 첫 대상에서 두 칸 이내에 있는 다른 대상에게도 같은 효과를 찍어요. 공격은 가까운 적에게, 보호막과 회복은 체력 비율이 낮은 아군에게 퍼져요. 한 대상에 한 번만 찍어요. 인쇄 효과는 더 퍼지지 않아요.'],
 콜라주:['추가 타격 확률',[12,22],'신문, 광고, 사진을 오려 붙이는 기법이에요. 입체주의에서 시작해 다다이즘의 포토몽타주를 거쳐 팝아트까지 이어졌어요.']
};
const milestones={팝아트:[2,3,5],초현실주의:[1,3,5],다다이즘:[2,4,6],콜라주:[2,4],반예술:[1],레디메이드:[1],즉흥:[1],차가움:[1],입체주의:[2],추상:[2,4],인상주의:[2,4,6],후기인상주의:[2,3],야수주의:[2,3,5],점묘법:[2,3],색면:[2,3],예술후원가:[1],사실주의:[1,3,5],신고전주의:[2,3,5],낭만주의:[2,3,5],'르네상스':[1,3,5,7,9],'바로크':[1,4,10,13,18],'로코코':[1,2,3,4],'역동성':[2,3],명암대조:[2,3]};
// Toulouse-Lautrec contributes printmaking traits without a movement in this set.
const schools=new Set(painters.map(p=>p.tags[0]).filter(tag=>tag!=='판화가'));
function rococo(g,amount,member){
 const n=count(g,'로코코'),steps=Math.min(5,Math.floor(Math.max(0,amount||0)/10));
 return steps*(member?value('로코코',n):n>=4?2:0)
}
const thresholds=t=>milestones[t]||effects[t][1].map((_,i)=>['조각가','해부학'].includes(t)?2+i:2+i*2);
const members=t=>painters.flatMap((p,i)=>!p.retired&&p.tags.includes(t)?[i]:[]);
function count(g,t){
 const best=new Map();
 for(const u of g){
  if(!u||u.monster||!painters[u.id].tags.includes(t))continue;
  const key=u.id;
  best.set(key,Math.max(best.get(key)||0,u.star));
 }
 return t==='바로크'?[...best.values()].reduce((a,b)=>a+b,0):best.size;
}
const measure=(t,n)=>t==='바로크'?'★'+n:n+'명';
const recovery=g=>[0,0,.01,.015,.02,.03][milestones.르네상스.filter(k=>count(g,'르네상스')>=k).length];
const value=(t,n)=>effects[t][1][thresholds(t).filter(k=>n>=k).length-1]||0;
// Dada's three chance cards, by tier: a stronger hit, drained mana, or a shield of the attacker's maximum health.
const dada={mana:[4,6,9],shield:[.02,.04,.05]};
function dadaCards(g){
 const n=count(g,'다다이즘'),tier=thresholds('다다이즘').filter(k=>n>=k).length-1;
 return {power:value('다다이즘',n)/100,mana:dada.mana[tier],shield:dada.shield[tier]}
}
// Only these pairs overlap. Equipment, inspirations and personal bonuses keep full value.
function defense(id,g){
 const bonus=t=>painters[id].tags.includes(t)?value(t,count(g,t)):0;
 const life=bonus('르네상스')+bonus('형태력'),armor=bonus('조각가'),space=bonus('공간구성');
 const excess=Math.max(0,life-workshop.healthLimit)/2,overlap=armor*space/100;
 return {excess,overlap,life:life-excess,reduction:armor+space-overlap}
}
function workshopGoal(units){
 const g=units.slice(0,28).filter(u=>u&&!u.monster);
 const roles=['조각가','회화가'].map(t=>{
  const n=Math.min(2,count(g,t));
  const promoted=g.some(u=>u.star>=2&&painters[u.id].tags.includes(t));
  return {ready:n===2&&promoted,text:t+' '+n+'/2 (2성↑ '+(promoted?'✓':'0/1')+')'}
 });
 return [roles.every(r=>r.ready),'출전 '+roles.map(r=>r.text).join(' · ')]
}
const list=(n,f)=>Array.from({length:n},(_,i)=>f(i)),unit=id=>({id,star:1,gear:-1});
const trio=members('후기인상주의'),pointillists=members('신인상주의');
const canSeal=id=>['인상주의','신인상주의'].includes(painters[id]?.tags[0]);
// Seals travel with pieces, independently of equipment. Guests retain only
// their original movement for counting, even during full harmony.
function pact(group){
 const g=group.slice(0,28).filter(u=>u&&!u.monster);
 // Two of the three founders already share one seal. The pair and harmony bonuses need all three.
 const n=count(g,'후기인상주의'),ready=n>=2,full=n===trio.length;
 const stars=trio.filter(id=>g.some(u=>u.id===id&&u.star>=2)).length;
 const earned=full?[1,3,4,4][stars]:Number(ready);
 const marked=new Set(g.filter(u=>u.seal&&canSeal(u.id)).map(u=>u.id));
 const pair=full&&pointillists.every(id=>marked.has(id));
 const harmony=full&&stars===3&&marked.size===4;
 const attack=value('후기인상주의',n)+(pair?value('신인상주의',2):0)+(harmony?5:0);
 return {n,ready,full,stars,earned,marked,pair,harmony,attack}
}
function awardSeals(owner){
 const before=owner.seals||0;
 owner.seals=Math.max(before,pact(owner.units).earned);
 return owner.seals-before
}
function toggleSeal(owner,index){
 const u=owner.units[index],state=pact(owner.units);
 if(index>=28||!u||!canSeal(u.id))return '출전한 인상주의·신인상주의 화가를 골라요';
 if(u.seal){delete u.seal;return ''}
 if(!state.ready)return '세잔·고갱·고흐 중 두 명을 출전시켜요';
 if(state.marked.has(u.id))return '같은 화가에게는 한 개만 줄 수 있어요';
 if(state.marked.size>=(owner.seals||0))return '징표를 받은 화가를 눌러 먼저 회수하세요';
 u.seal=true;
 return ''
}
function planGroup(plan,spots){
 return spots.map(([,id])=>{
  const u=unit(id);
  if(plan===plans.후기인상주의&&spots.length>=6){
   if(trio.includes(id)&&(spots.length>=7||id===4))u.star=2;
   if(id===42||canSeal(id)&&spots.length>=7)u.seal=true
  }
  return u
 })
}
// The short labels are also used when inspecting a piece on the board.
// Only the combat snapshot receives the active bonus. Never store it on a card.
const tankSkills={
 [surreal.ernst]:{
  name:'프로타주',bonus:{texture:.4},active:(_,g)=>count(g,'초현실주의')>=3,
  text:'초현실주의 세 명을 출전시키면 전투 시작 때 자신의 최대 체력 40%만큼 보호막을 얻어요.',
  brief:'시작 보호막 40%',waiting:'초현실주의 3명에 발동'
 },
 8:{
  name:'대리석을 깨우는 망치',bonus:{res:.10},active:star=>star===3,
  text:'3성이 되면 피해 감소율이 10%p 올라요. 조각가 3명의 효과와 합치면 32%예요.',
  brief:'피해 감소 +10%p',waiting:'3성에 발동'
 },
 9:{
  name:'성 게오르기우스의 방패',bonus:{startShield:30},active:(_,g,level)=>level<=4,
  text:'플레이어 레벨이 4 이하면 보호막 30을 갖고 전투를 시작해요. 5레벨부터는 기본 보호막 기술만 사용해요.',
  brief:'시작 보호막 30',waiting:'4레벨까지 발동'
 },
 13:{
  name:'피렌체 돔 설계도',bonus:{dome:.12},
  text:'보호막 기술을 쓸 때 주변 1칸 안의 아군도 각자 최대 체력의 12%만큼 보호막을 얻어요. 보호막이 겹치면 더 큰 쪽을 유지해요.',
  brief:'인접 아군 보호막 12%'
 },
 24:{
  name:'청동 공방의 스승',bonus:{res:.05},active:(_,g)=>count(g,'르네상스')>=workshop.guardAt,
  text:`살아 있는 동안 르네상스 아군의 남는 자가 회복량 중 ${workshop.share}%를 다친 르네상스 아군에게 전달해요. 서로 다른 르네상스 미술가가 ${workshop.guardAt}명 출전하면 베로키오의 피해 감소율이 5%p 올라요.`,
  brief:`공유 ${workshop.share}% · 피해 감소 +5%p`,waiting:`공유 ${workshop.share}% · ${workshop.guardAt}명에 강화`
 },
 25:{
  name:'스승의 풍경화 방패',bonus:{mentor:.12},active:(_,g)=>count(g,'인상주의')>=2,
  text:'자신이 보호막을 얻을 때 체력 비율이 가장 낮은 다른 인상주의 아군 한 명에게 그 아군 최대 체력의 12%만큼 보호막을 줘요. 보호막은 더 큰 쪽만 남아요.',
  brief:'인상주의 아군 1명 보호막 12%',waiting:'인상주의 2명에 발동'
 },
 46:{
  name:'타오르는 원색',bonus:{rage:.06,limit:5},
  text:'공격을 받아 체력이 줄 때마다 공격력이 6%씩, 최대 30%까지 올라요. 전투가 끝나면 초기화돼요. 원색 폭발의 피해 비율은 그대로예요.',
  brief:'피격 시 공격력 +6% · 최대 5회'
 }
};
function tankBonus(id,star,g,level){
 const skill=tankSkills[id];
 if(!skill||skill.active&&!skill.active(star,g,level))return null;
 return skill.bonus
}
function extraChance(id,g){
 const tags=painters[id].tags;
 let chance=0;
 for(const t of tags)if(effects[t][0]==='추가 타격 확률')chance+=value(t,count(g,t));
 const active=tags.includes('인상주의')&&value('인상주의',count(g,'인상주의'));
 return Math.min(active?impressionRules.cap:100,chance)/100
}
function strike(from,to,allies,damage,random=Math.random){
 from.turns=(from.turns||0)+1;
 const precision=from.id===2&&from.double ? .1 : 0;
 const crit=random()<Math.min(1,from.crit+precision+(from.id===23&&from.turns%2===0 ? .2 : 0));
 let scale=1;
 if(from.id===15&&from.turns===1)scale=2;
 if(from.id===19&&from.turns%3===0)scale=2;
 if(from.id===20&&from.hp<=from.max/2)scale=1.4;
 if(from.id===21&&from.glow)scale=1.25;
 from.glow=crit;
 from.double=random()<Math.min(from.extra,from.impression?impressionRules.cap/100:1);
 if(from.id===29&&from.double)from.mana=Math.min(from.cap,from.mana+5);
 // The counter lives on a combat target, not on an artist or a persistent card.
 from.burst=false;
 if(from.fauve){
  to.pigment=((to.pigment||0)+1)%3;
  from.burst=to.pigment===0
 }
 // from.card: 0 collage, 1 sound poem, 2 readymade. The screen may show it.
 if(from.dada){
  from.card=Math.floor(random()*3);
  if(from.card===0)scale*=1+from.dada.power;
  else if(from.card===1)to.mana=Math.max(0,to.mana-from.dada.mana);
  else from.shield=(from.shield||0)+from.max*from.dada.shield
 }
 const hit=from.atk*scale*(1+from.first)*(crit?2+(from.equip?.liberty ? .3 : 0):1)*(to.hp<=.3*to.max?1+from.execute:1);
 // A single damage event keeps this bonus from triggering on-hit effects twice.
 const repeat=from.double ? (from.echoPower??hit) : 0;
 from.first=0;
 const before=from.hp,heal=from.heal*from.max*(from.recovery??1);
 from.hp=Math.min(from.max,from.hp+heal);
 const overflow=heal-(from.hp-before);
 from.shared=0;
 if(overflow>0&&from.heal&&allies.some(u=>u.id===24&&u.hp>0)){
  const ally=allies.find(u=>u.heal&&u.hp>0&&u.hp<u.max);
  if(ally){from.shared=Math.min(overflow*workshop.share/100*(ally.recovery??1),ally.max-ally.hp);ally.hp+=from.shared}
 }
 let healed;
 if(from.id===22){
  healed=Combat.patronTarget(allies);
  healed.hp=Math.min(healed.max,healed.hp+healed.max*.04*(healed.recovery??1))
 }
 const burst=from.burst?to.max*from.fauve:0;
 damage(from,to,hit+repeat+burst+(from.turns%3===0 ? from.atk*(from.third||0) : 0),from.impression?repeat:0);
 return healed
}
function balanced(units,i){
 const neo=u=>u&&!u.monster&&painters[u.id].tags.includes('신고전주의');
 const start=i-i%7;
 return i<28&&neo(units[i])&&units.slice(start,start+7).some(v=>neo(v)&&v.id!==units[i].id)
}
function synergyGrade(t,g,n=count(g,t)){
 if(t==='신인상주의'&&!pact(g).pair)return '';
 const steps=thresholds(t),tier=steps.filter(k=>n>=k).length;
 if(!tier||!value(t,n))return '';
 if(steps.length===1)return steps[0]===1?'활성':'금';
 if(tier===steps.length)return steps.length>=4&&t!=='로코코'?'프리즘':'금';
 if(steps[0]===1&&tier===1)return '활성';
 return ['동','은','금'][Math.min(2,tier-1-Number(steps[0]===1))];
}

// Only the strongest qualifying main movement applies to a multi-school artist.
const mainRates={'동':12,'은':22,'금':45,'프리즘':50};
// Gold differs by movement so that no single one wins on numbers alone.
const goldRates={르네상스:38,바로크:32,로코코:24,신고전주의:26,낭만주의:40,사실주의:40,인상주의:38,후기인상주의:38,야수주의:38,초현실주의:38,팝아트:40,다다이즘:40};
// Five Romantics take less damage on top of hitting harder at low health.
const romantic={full:5,guard:15};
// Realism cannot field a fifth artist before Manet, so three and four already earn more.
const realism={rates:{3:mainRates['은'],4:32},full:4,life:10};
function gradeRate(t,grade,n){
 // Nine Renaissance artists all share the bonus, so their prism stays at the common gold rate.
 if(t==='르네상스'&&grade==='프리즘')return mainRates['금'];
 if(t==='사실주의'&&realism.rates[n])return realism.rates[n];
 return grade==='금'&&goldRates[t]||mainRates[grade]||0
}
function mainRate(t,g){
 if(!schools.has(t))return 0;
 const grade=synergyGrade(t,g);
 if(!grade)return 0;
 return gradeRate(t,grade,count(g,t))
}
function mainBonus(id,g){
 return Math.max(0,...painters[id].tags.map(t=>mainRate(t,g)))
}
function stats(u,g,owner,slot,amount=owner.paint){
 if(u.monster)return {hp:u.hp||48,max:u.hp||48,atk:u.atk||11,crit:0,first:0,extra:0,res:0,heal:0,execute:0};
 const p=painters[u.id],bonus=t=>p.tags.includes(t)?value(t,count(g,t)):0,buff=t=>bonus(t)/100;
 const sum=label=>p.tags.reduce((s,t)=>s+(effects[t][0]===label?buff(t):0),0);
 const muse=Muse.bonuses(owner,slot);
 const paired=balanced(owner.units,slot);
 const prints=bonus('팝아트');
 const tank=tankBonus(u.id,u.star,g,owner.level);
 const pierce=buff('사실주의'),impression=buff('인상주의');
 const alliance=pact(g);
 // Only the founders already have the base bonus included in sum('공격력').
 const shared=trio.includes(u.id)?alliance.attack-bonus('후기인상주의'):
  alliance.ready&&u.seal&&alliance.marked.has(u.id)?alliance.attack:0;
 const {excess,overlap}=defense(u.id,g);
 const equip=Studio.bonuses(u),way=wayOf(u.id);
 for(const k of way.fits)equip[k]*=fit;
 equip.speed+=muse.speed/100;
 const factor=1+mainBonus(u.id,g)/100;
 const scale=u.star===3?threeStarScale[p.c]:u.star;
 const baseAtk=Math.round(p.baseAtk+(scale-1)*(u.id===6?workshop.growth:p.baseAtk));
 const vigor=p.tags.includes('사실주의')&&count(g,'사실주의')>=realism.full?1+realism.life/100:1;
 const strength=1+sum('공격력')+shared/100+muse.atk/100;
 const max=Math.round(vigor*factor*(p.baseHp*scale+equip.hp+(u.gear===1?50:u.gear===2?25:0))*(1+sum('체력')+buff('르네상스')+muse.hp/100-excess/100));
 return {
  star:u.star,pinnacle:p.c===5&&u.star===3,prints,printRatio:pop.power[prints]/100,
  dream:buff('초현실주의'),flow:u.id===surreal.masson,markDream:u.id===surreal.magritte,
  phantom:owner.technique==='auto'&&p.tags.includes('초현실주의')&&count(g,'초현실주의')>=3,
  equip,max,hp:max,atk:factor*(Math.round(baseAtk*way.atk)+equip.atk+(u.gear===0?10:u.gear===2?5:0))*strength,
  power:way.pure?factor*baseAtk*strength:undefined,skillRate:skillRate(u.id),quick:way.quick||0,speedRate:way.speed,castAt:way.cap,pure:!!way.pure,
  first:sum('첫 공격 피해')+(equip.opening||0),crit:Math.min(1,equip.crit+sum('치명타 확률')+rococo(g,amount,p.tags[0]==='로코코')/100),
  extra:extraChance(u.id,g),
  echoPower:impression?factor*p.baseAtk*way.atk*scale*impressionRules.power/100:undefined,
  tank,res:sum('피해 감소')-overlap/100+(paired ? .06 : 0)+(buff('낭만주의')&&count(g,'낭만주의')>=romantic.full ? romantic.guard/100 : 0)+(tank?.res||0),
  dada:buff('다다이즘')?dadaCards(g):undefined,passion:buff('낭만주의'),pierce,third:u.id===42 ? .4 : pierce>=.6 ? .5 : pierce>=.4 ? .3 : 0,
  execute:buff('해부학'),heal:buff('르네상스')?recovery(g):0,
  fracture:buff('입체주의'),
  gridPower:u.id===modern.mondrian?modern.gridPower/100:0,
  shotPower:u.id===modern.picasso?modern.shotPower/100:u.id===pop.roy?pop.royPower/100:u.id===pop.haring?pop.haringPower/100:0,
  startMana:(way.mana||0)+Math.round(equip.mana)+muse.mana+bonus('점묘법')+bonus('추상')+(u.id===matisse?15:u.id===Combat.patron.id?Combat.patron.mana:u.id===28||u.id===pop.haring?20:u.id===pop.warhol?10:0),fauve:buff('야수주의'),impression
 }
}

const builds=[

 ['대리석의 제왕',[8,9,16,24,10,7,11,6],'도나텔로의 방패로 초반을 버티고 미켈란젤로에게 붓을 주세요. 조각가와 회화가를 2명씩 출전시키고 각각 한 명을 2성으로 키우면 베로키오가 열려요. 베로키오를 2성으로 키우고 르네상스 회복을 2000 쌓으면 다빈치도 만날 수 있어요. 그전에는 다빈치 자리에 브루넬레스키를 두세요. 르네상스 7명이 모이면 금색이 켜지고, 미켈란젤로를 3성으로 키우면 조각가 효과에 고유 스킬까지 더해 피해 감소율이 32%가 돼요.',
  {learn:'도나텔로, 베로키오, 미켈란젤로, 베르니니는 모두 〈다비드〉를 조각했어요. 도나텔로와 베로키오는 승리한 뒤를, 미켈란젤로는 싸움을 앞둔 긴장을, 베르니니는 돌을 던지려는 순간을 담았어요. 베로키오는 다빈치의 스승이기도 해요. 르네상스의 균형 잡힌 자세가 바로크의 큰 움직임으로 이어져요.',
   look:'네 〈다비드〉의 자세를 따라 해 보세요. 어느 쪽이 가장 많이 움직이나요?'}],
 ['황금빛 정원',[65,21,22,23,25,27,1,29],`로코코는 화가가 4명이라 다른 사조와 합쳐야 힘을 내요. 팔코네·와토·부셰·프라고나르로 금색을 켜고, 인상주의 4명을 더해 은색까지 켜세요. 팔코네와 피사로가 앞줄을 지키고 부셰와 르누아르가 뒤에서 도와요. 인상주의 추가 타격 ${impressionRules.manetHits}회를 쌓으면 마네가 열려요. 그전에는 마네 자리에 모리조를 두세요. 50물감을 남기면 로코코의 치명타 확률이 40%p, 다른 아군은 10%p 올라요.`,
  {learn:'프라고나르의 〈그네〉 왼쪽에는 손가락을 입에 댄 큐피드 조각이 있어요. 팔코네가 만든 〈위협하는 큐피드〉예요. 르누아르는 젊을 때 도자기에 그림을 그리는 일을 하며 와토, 부셰, 프라고나르의 그림을 가까이했어요. 로코코의 밝은 색과 자유로운 붓질을 좋아했고, 와토의 〈키테라섬의 순례〉에서 영감을 받기도 했어요. 로코코의 즐거운 분위기가 100여 년 뒤 인상주의에서 다시 살아나는 모습을 만나 보세요.',
   look:'프라고나르의 〈그네〉와 르누아르의 〈물랭 드 라 갈레트의 무도회〉에서 나뭇잎 사이로 드는 빛을 비교해 보세요.'}],
 ['빛과 그림자',[67,15,16,18,66,19,20,39],'베르니니와 쿠르베를 앞줄에 세우고, 렘브란트와 카라바조는 뒤에서 명암대조를 함께 받아요. 바로크는 화가마다 가장 높은 별을 더해요. 별 13개부터 금색, 18개부터 프리즘이에요. 일곱 명을 모두 2성으로 키우면 별 14개예요. 비싼 화가가 아직 1성이라면 구하기 쉬운 카라바조와 페르메이르부터 3성으로 키우세요. 쿠르베는 할스와 질감을 공유해요. 베르니니에게 붓을, 렘브란트나 할스에게 나이프를 주세요.',
  {learn:'카라바조는 어둠을 가르는 강한 빛을, 렘브란트는 인물의 마음을 비추는 빛을, 페르메이르는 창으로 들어오는 부드러운 빛을 보여 줬어요. 루벤스는 풍부한 색과 큰 움직임으로 바로크를 이끌었어요. 할스는 빠르고 대담한 붓질로 살아 있는 듯한 표정을 그렸어요. 약 200년 뒤 쿠르베는 할스의 〈말레 바베〉를 직접 따라 그렸어요.',
   look:'카라바조의 〈성 마태오의 소명〉과 페르메이르의 〈우유를 따르는 여인〉에서 빛은 어디에서 들어오나요? 어느 쪽의 어둠이 더 짙은가요?'}],
 ['신고전주의',[31,17,14,32,63,21,22,23],'신고전주의는 다섯 명이면 금색이에요. 카노바와 다비드를 앞줄에, 앵그르와 카우프만을 뒷줄에 짝지으면 네 명일 때도 피해 감소가 21%가 돼요. 7레벨부터 만나는 우동까지 모이면 25%로 오르고 금색이 켜져요. 우동은 카노바와 조각가·형태력도 함께 받아요. 그전에는 우동 자리에 베르니니를 두세요. 로코코 3명은 은색이고, 50물감을 남기면 로코코의 치명타 확률이 25%p 올라요.',
  {learn:'로코코는 우아하고 장식적인 그림으로 사랑받았어요. 신고전주의는 이런 장식성에 반발해 고대 그리스·로마처럼 단정한 형태와 질서를 추구했어요. 조각가 우동은 사람을 가까이에서 관찰해 눈빛까지 살아 있는 듯한 초상 조각을 만들었어요. 서로 다른 두 사조를 한 덱에서 비교해 보세요.',
   look:'다비드의 〈호라티우스 형제의 맹세〉와 프라고나르의 〈그네〉에서 인물의 자세와 배경은 어떻게 다른가요?'}],
 ['낭만주의',[68,33,34,35,36,64,31,17],'고야를 앞줄 가운데에 세우고 카노바와 다비드를 양옆에 두세요. 두 사람은 신고전주의 효과로 피해를 덜 받아요. 낭만주의는 다섯 명이면 금색이라 컨스터블이 없어도 완성할 수 있어요. 체력이 줄수록 강해지니 제리코와 들라크루아를 바로 뒤에 두고, 터너는 뒷줄에서 광역 기술을 써요. 7레벨부터 만나는 컨스터블은 다친 아군에게 보호막을 줘요.',
  {learn:'낭만주의 화가들은 규칙보다 감정과 상상을 중요하게 여겼어요. 고야는 전쟁의 참혹함을, 프리드리히는 자연 앞의 고요함을, 제리코와 들라크루아는 격렬한 감정을 그렸어요. 영국의 터너와 컨스터블은 날씨와 빛을 그렸어요. 컨스터블의 〈건초 마차〉는 1824년 파리 살롱에서 금메달을 받았어요.',
   look:'프리드리히의 〈안개 바다 위의 방랑자〉와 컨스터블의 〈건초 마차〉에서 하늘은 각각 어떤 느낌을 주나요?'}],
 ['사실주의',[69,37,38,39,29,25,1,27],`마네가 이 덱의 열쇠예요. 사실주의 5명 금색을 완성하고 인상주의 4명 은색까지 이어 줘요. 사실주의 추가 타격 ${impressionRules.manetRealism}회 또는 인상주의 추가 타격 ${impressionRules.manetHits}회를 쌓으면 열리니 먼저 노려 보세요. 에이킨스·밀레·도미에는 1~2코라 초반부터 사실주의 3명을 켤 수 있어요. 마네를 만나기 전에는 그 자리에 모리조를 두세요. 쿠르베와 피사로를 앞줄에 세우세요. 밀레·도미에·마네는 사실성을 공유해요.`,
  {learn:'쿠르베, 밀레, 도미에는 영웅이나 신 대신 평범한 사람들의 삶을 그렸어요. 미국의 에이킨스는 해부학을 공부하고 노 젓는 사람과 의사처럼 가까이에서 본 사람들을 그렸어요. 마네는 당대의 도시 생활을 그려 사실주의와 인상주의를 잇는 화가로 불려요. 드가는 도미에의 판화를 많이 모았어요. 두 사조의 화가들은 모두 자기 시대의 모습을 그림에 담았어요.',
   look:'〈돌 깨는 사람들〉과 〈이삭 줍는 여인들〉에서는 얼굴이 잘 보이지 않아요. 화가는 왜 이렇게 그렸을까요?'}],
 ['다다이즘',[70,71,72,52,55,73,74,50],'다다이즘은 여섯 명이면 금색이라 하트필드가 없어도 완성할 수 있어요. 아르프와 에른스트를 앞줄에 세우고 브라크가 함께 버텨요. 아르프·만 레이·피카비아로 초반을 시작하고, 뒤샹이 나오면 매 라운드 퀴즈로 물감도 모으세요. 브라크·하우스만·하트필드는 콜라주를, 아르프·피카비아·브라크는 추상을 함께 받아요. 만 레이나 하우스만에게 파랑 물감을 주면 기술을 더 자주 써요.',
  {learn:'다다이즘은 제1차 세계대전 때 시작됐어요. 다다이스트들은 전쟁을 부른 낡은 생각에 반대하며 우연과 장난, 이미 만들어진 물건을 예술로 끌어들였어요. 아르프는 우연을 이용해 종이 조각을 배치했고, 하우스만은 뜻 없는 글자로 소리시를 읊었어요. 하트필드는 사진을 오려 붙여 독재와 전쟁을 비판했어요. 에른스트는 쾰른에서 다다를 이끈 뒤 초현실주의로 나아갔어요.',
   look:'아르프의 콜라주와 하트필드의 포토몽타주는 모두 조각을 붙여 만들었어요. 어느 쪽이 전하려는 말이 더 또렷한가요?'}]
];
// Each spot uses the home half of the 7-column board, starting in the front row.
// Keep the movement roster separate from the extra positions in mixed teams.
const fauveCore=[[1,46],[2,rouault],[7,45],[15,matisse],[17,44]];
// Cézanne, Gauguin, then Van Gogh: the Post-Impressionists the Fauves learned from.
const fauveSupport=[[3,4],[8,5]];
const fauveQuest={id:matisse,min:milestones.야수주의[1],bursts:8};
const plans={
 인상주의:{
  title:'추가 타격',alt:[41],
  early:[[3,25],[15,0],[19,1],[24,2]],
  middle:[[3,25],[14,26],[17,0],[20,1],[22,2],[26,27]],
  spots:[[1,8],[3,25],[5,16],[15,0],[19,1],[21,2],[24,29],[27,27]],brush:29,shield:25,
  core:'피사로를 앞에 세우고 모네와 모리조가 뒤에서 공격해요. 서로 다른 인상주의 화가 6명이면 최고 단계예요. 남은 두 자리는 상대에 맞춰 고르세요.',
  learn:'짧은 붓질로 순간의 빛을 담은 사조예요. 게임에서는 기본 공격에 짧은 붓질이 한 번 더해져요.',
  steps:[
   '피사로가 앞을 지키고 르누아르가 회복을 맡아요. 모네를 2성으로 키우면 드가가 열려요.',
   '시슬레와 드가를 더하면 최고 단계예요. 앞줄이 빨리 무너지면 시슬레 대신 미켈란젤로를 넣고 4명 효과로 버텨요.',
   '마네가 나오면 시슬레와 교대해요. 미켈란젤로와 베르니니는 조각가를, 베르니니와 드가는 역동성을 함께 받아요.'
  ],
  finish:`인상주의 추가 타격 ${impressionRules.manetHits}회로 마네를 열어요. 사실주의 추가 타격으로도 열 수 있지만 두 횟수는 합치지 않아요. 마네의 기술은 피해 감소율을 무시해요. 마네를 기다리는 동안 시슬레로 뭉친 적을 노리세요.`,
  counter:'회복이 부족하면 드가를 2성으로 키워 카사트를 열고 르누아르와 교대해요. 오래 버티는 상대에게는 베르니니 대신 베로키오를 넣어 미켈란젤로와 르네상스 활력을 켜세요.',
  locks:[27,28,29]
 },
 후기인상주의:{
  title:'화해의 징표',alt:[46,1],
  sevenStep:'세 명 모두 2성으로 만들고 모네에게 네 번째 징표를 주세요. 대화합으로 공격력 보너스가 30%가 돼요.',
  early:[[2,4],[17,41],[3,25],[18,0]],
  middle:[[2,4],[8,5],[17,41],[3,25],[24,42],[18,0]],
  seven:[[2,4],[8,5],[15,3],[17,41],[3,25],[24,42],[18,0]],
  spots:[[2,4],[4,39],[8,5],[15,3],[17,41],[3,25],[24,42],[18,0]],brush:3,shield:4,
  core:'세잔·고갱·고흐 중 두 명이 출전하면 징표 1개를 받아요. 세잔을 2성으로 키우고 고갱을 출전시키면 고흐가 열려요. 세 명이 모두 모이고 그중 한 명이 2성이면 징표가 3개, 두 명이 2성이면 4개가 돼요.',
  learn:'세잔은 형태, 고흐는 붓질과 감정, 고갱은 색면을 탐구했어요. 쇠라와 시냐크는 신인상주의예요. 화해는 서로 다른 사조를 잇는 게임 규칙이에요.',
  steps:[
   '시냐크와 피사로를 함께 출전시켜 쇠라를 해금해요. 피사로와 세잔이 앞을 지키고 모네가 뒤에서 도와요. 세잔을 먼저 2성으로 키우세요.',
   '고갱은 5레벨부터 만나요. 세잔과 고갱이 함께 있으면 첫 징표가 생기니 왼쪽 화해 버튼으로 쇠라에게 주세요. 세잔이 2성이면 고흐도 열려요.',
   '세 화가를 모두 2성으로 키우고 모네까지 징표를 주면 대화합이 돼요. 쿠르베로 앞줄과 고흐의 질감을 보강해요.'
  ],
  finish:'쇠라와 시냐크 모두 징표를 받으면 공격력 보너스가 5%p 올라요. 세잔·고갱·고흐 모두 2성 이상에 징표 4개를 쓰면 5%p 더 올라 최대 30%가 돼요.',
  counter:'상대가 모네를 모으면 르누아르나 모리조를 써 보세요. 화해 버튼을 누르고 징표를 받은 화가를 다시 누르면 회수해요.',
  locks:[vanGogh.id,42]
 },
 야수주의:{
  title:'원색 폭발',defaultSize:5,
  early:[[2,rouault],[7,45],[17,44]],
  middle:fauveCore,
  seven:[...fauveCore,...fauveSupport],
  spots:[...fauveCore,...fauveSupport,[19,3]],brush:matisse,shield:46,
  core:'1코 루오와 뒤피, 블라맹크로 시작해요. 야수주의 '+fauveQuest.min+'명 이상 출전한 전투에서 원색 폭발을 총 '+fauveQuest.bursts+'회 일으키면 마티스가 열려요.',
  learn:'야수파는 실제 색과 달라도 강렬한 색을 선택했어요. 마티스와 드랭은 1905년 콜리우르에서 함께 작업했어요. 두 사람은 고흐의 자유로운 붓질과 고갱의 넓은 색면에서 영향을 받았어요. 마티스는 1899년에 산 세잔의 〈세 명의 목욕하는 여인들〉을 1936년 미술관에 기증할 때까지 간직했어요. 루오의 굵고 검은 선과 뒤피의 가볍고 빠른 선을 비교해 보세요.',
  sevenStep:'고갱과 세잔을 더하면 회화가가 6명이 되어 공격력이 35% 올라요. 고갱은 드랭과 색면을 공유해요. 세잔을 2성으로 키우고 고갱을 출전시키면 고흐가 열려요. 고흐까지 모이면 후기인상주의도 금색이 돼요.',
  steps:[
   '1코 루오를 앞줄에 세우고 뒤피를 뒤에 둬요. 두 사람은 선의표현을 함께 받아 치명타 확률이 12% 올라요. 블라맹크를 더하면 원색 폭발 피해가 20%로 올라요.',
   '드랭은 5레벨부터, 해금한 마티스는 7레벨부터 만나요. 다섯 명을 모으면 원색 폭발로 적 최대 체력의 22%만큼 피해를 줘요. 드랭과 블라맹크로 같은 적을 노려요.',
   '야수파에 영감을 준 고흐·고갱·세잔이 지원해요. 세 명이 모두 모이면 후기인상주의도 금색이라 메인 사조 두 개가 최고 단계예요. 세잔은 앞줄을 지키고 고흐는 뒤에서 광역 기술을 써요.'
  ],
  finish:'드랭을 구하고 7레벨을 준비해요. 해금한 마티스는 레벨과 재고 조건을 만족하는 다음 라운드 첫 상점에 나와요. 구매할 물감 5개를 남겨 두세요.',
  counter:'적 한 명에게 점이 두 개 쌓이면 다음 야수주의 기본 공격에 폭발해요. 앞줄은 한쪽에 모으고 상대 마법사가 강하면 뒤피와 마티스 사이를 한 칸 띄워요.',
  locks:[matisse,vanGogh.id]
 }
};
plans.초현실주의={
 title:'꿈의 통로',alt:[19,38,39,matisse],defaultSize:8,
 early:[[3,55],[9,53],[18,54]],
 middle:[[1,70],[3,55],[9,53],[18,54],[22,75]],
 seven:[[1,70],[3,55],[8,53],[15,54],[17,56],[19,75],[24,52]],
 spots:[[1,70],[3,55],[15,54],[17,56],[19,75],[22,52],[24,57],[26,73]],
 brush:57,shield:55,locks:[],
 core:'마송·미로·샤갈을 먼저 2성으로 만들고 에른스트에게 붓을 주세요. 서로 다른 세 명을 배치하고 두 명이 2성 이상이면 기법 하나를 골라요. 에른스트는 다다이즘에도 속해서 다다이즘 화가와 함께 쓰기 좋아요.',
 learn:'초현실주의 화가들은 꿈과 무의식을 탐구했어요. 에른스트는 쾰른에서 다다를 이끌며 아르프와 함께 활동했고, 뒤에 초현실주의로 나아갔어요. 샤갈은 모임에 들어가지 않았지만 꿈같은 그림으로 초현실주의자들의 관심을 받았어요. 미로의 기호, 마그리트의 낯선 배치, 달리의 늘어진 시계를 비교해 보세요.',
 sevenStep:'마그리트까지 다섯 명이면 달리가 없어도 금색이에요. 뒤샹은 다다이즘을 잇고 매 라운드 퀴즈도 열어요. 마그리트를 상대 원거리 공격수와 같은 세로줄에 배치하세요.',
 steps:[
  '마송과 미로를 2성으로 키워요. 에른스트가 앞줄에서 프로타주 보호막을 얻어요.',
  '샤갈과 아르프를 더해요. 미로와 샤갈은 색채감각을 함께 받고, 에른스트와 아르프가 만나면 다다이즘도 켜져요.',
  '달리를 얻으면 마송과 교대하고, 하우스만을 더해 다다이즘 4명을 채워요. 하우스만의 ‘기계 머리’는 적의 마나를 줄여요. 상대 후열에 맞춰 마그리트와 달리의 세로줄을 정하세요.'
 ],
 finish:'마그리트는 5레벨, 달리는 7레벨부터 상점에서 만날 수 있어요. 다섯 명을 갖추면 꿈의 통로 피해가 공격력의 220%로 올라요.',
 counter:'상대가 한 줄에 모이면 달리의 광역 기술로 노려요. 초현실주의를 상대할 땐 주력 화가의 줄을 바꾸거나 더 뒤에 보호할 아군을 두세요.'
};
plans.팝아트={
 title:'반복 인쇄',alt:[31,19,46,54],defaultSize:8,
 early:[[3,58],[16,59],[18,60]],
 middle:[[2,16],[4,58],[9,76],[15,59],[19,60]],
 seven:[[2,16],[4,58],[9,76],[15,59],[19,60],[22,73],[25,61]],
 spots:[[3,58],[9,76],[11,62],[15,59],[19,60],[22,73],[24,52],[26,61]],
 brush:61,shield:58,locks:[],
 core:'올덴버그와 인디애나로 조각가 효과를 받으세요. 워홀까지 모으면 보호막·회복·공격을 각각 두 곳에 더 찍어요. 앞줄은 서로 두 칸 안에 두세요.',
 learn:'팝아트는 광고, 만화, 상품처럼 자주 보는 이미지를 작품에 끌어왔어요. 해밀턴은 1956년에 잡지 광고를 오려 붙인 콜라주를 만들었고, 뒤샹의 〈큰 유리〉를 다시 만들기도 했어요. 워홀은 같은 이미지를 여러 장 찍었고, 리히텐슈타인은 인쇄 망점을 크게 그렸어요.',
 sevenStep:'다섯 명이면 해링이 없어도 금색이에요. 하우스만은 해밀턴과 콜라주를, 올덴버그·인디애나와 조각가를 공유해요. 베르니니가 앞줄에서 버티는 동안 해링을 찾아요.',
 steps:[
  '올덴버그를 앞에 세우고 인디애나와 워홀을 뒤에 두세요. 조각가는 피해를 줄이고 색면은 체력을 늘려요.',
  '해밀턴을 더해 네 명을 만들고, 베르니니로 조각가 3명을 완성해요. 리히텐슈타인을 얻으면 적이 모인 쪽 뒤에 세워요.',
  '키스 해링을 두 번째 줄에 배치해 탱커의 보호막을 받게 하세요. 뒤샹과 하우스만이 만나면 다다이즘도 켜져요.'
 ],
 finish:'리히텐슈타인에게 나이프를 주고 적이 모인 쪽을 노려요. 다섯 명이 모이면 기술 한 번에 최대 세 곳으로 더 퍼져요. 키스 해링은 7레벨부터 만날 수 있어요.',
 counter:'상대가 흩어져 있으면 인쇄할 대상이 줄어요. 팝아트를 상대할 때는 주력 공격수를 전열에서 세 칸 이상 떨어뜨리세요.'
};
for(const [name,plan] of Object.entries(plans))builds.push([name,plan.spots.map(([,id])=>id),plan.core]);
return {fit,ways,wayNames,wayOf,manaCost,synergyGrade,gradeRate,mainRate,mainBonus,mainRates,pop,surreal,modern,picassoGoal,vanGogh,vanGoghGoal,dada,dadaCards,realism,romantic,goldRates,tallyDamage,rewardProgress,settleArt,impressionRules,extraChance,fauveQuest,rouault,workshopGoal,defense,painters,names,roles,cost,effects,milestones,schools,rococo,thresholds,members,count,measure,value,list,unit,tankSkills,tankBonus,strike,balanced,stats,builds,plans,pact,canSeal,awardSeals,toggleSeal,planGroup}
})();

// Counts in the workshop are loose copies. A worn copy lives only on its artist.
const Studio=(()=>{
 const materials=[
  ['🔪','나이프','공격력 +8',{atk:8}],
  ['🖌️','붓','최대 체력 +40',{hp:40}],
  ['🎨','팔레트','물리 피해 감소 9%',{armor:.09}],
  ['🥼','앞치마','마법 피해 감소 12%',{magic:.12}],
  ['🔴','핑크 물감','기술 위력 +18%',{spell:.18}],
  ['💧','파랑 물감','시작 마나 +10',{mana:10}],
  ['✏️','4B 연필','공격 속도 +10%',{speed:.10}],
  ['🧢','화가 모자','치명타 확률 +12%p',{crit:.12}]
 ];
 const works=[
  ['🦪','진주 귀걸이를 한 갑옷',[2,1],'베르메르','진주 귀걸이를 한 소녀','체력 +60 · 물리 피해 감소 12%. 두 칸 이내 적의 회복량 30% 감소.',{hp:60,armor:.12,wound:1}],
  ['🌌','별이 빛나는 갑옷',[2,5],'반 고흐','별이 빛나는 밤','물리 피해 감소 12% · 시작 마나 +20. 체력 40% 이하에서 한 번, 최대 체력 20%의 보호막.',{armor:.12,mana:20,stars:1}],
  ['🌻','해바라기의 심장',[1,1],'반 고흐','해바라기','최대 체력 +100.',{hp:100}],
  ['🪷','수련의 망토',[3,3],'모네','수련','마법 피해 감소 25%. 2초마다 최대 체력의 3% 회복.',{magic:.25,lily:1}],
  ['🪄','모나리자의 지팡이',[4,5],'다빈치','모나리자','시작 마나 +12 · 기술 위력 +25%. 5초마다 위력 +15%p, 최대 5회. 기술형과 회복형은 기본 공격마다 마나 +4.',{mana:12,spell:.25,mona:1.5,muse:4}],
  ['📕','붉은 방의 마법서',[4,4],'마티스','붉은 방','기술 위력 +50%. 회복과 보호막에도 적용. 기술형과 회복형은 기본 공격마다 마나 +4.',{spell:.5,muse:4}],
  ['🕰️','기억의 지속을 새긴 검',[5,0],'달리','기억의 지속','공격력 +10 · 시작 마나 +10. 기본 공격마다 마나 +5.',{atk:10,mana:10,clock:1}],
  ['🧤','아담의 창조를 담은 장갑',[4,7],'미켈란젤로','아담의 창조','기술 위력 +25% · 치명타 확률 +20%p. 공격 기술도 치명타로 1.5배 피해. 기술형과 회복형은 기본 공격마다 마나 +3.',{spell:.25,crit:.20,adam:1,muse:3}],
  ['⚔️','다비드의 거인 학살검',[0,6],'미켈란젤로','다비드','공격력 +7 · 공격 속도 +12%. 탱커에게 피해 +20%.',{atk:7,speed:.12,giant:1}],
  ['🗡️','자유의 여신의 검',[0,7],'들라크루아','민중을 이끄는 자유의 여신','공격력 +10 · 치명타 확률 +20%p. 치명타 피해 배율 +0.3.',{atk:10,crit:.20,liberty:1}],
  ['💃','춤의 격노검',[6,4],'마티스','춤','기술 위력 +20% · 공격 속도 +12%. 매초 공격 속도 +4%p, 최대 10회. 기술형과 회복형은 기본 공격마다 마나 +2.',{spell:.2,speed:.12,dance:1,muse:2}],
  ['😱','절규의 흡혈검',[0,3],'뭉크','절규','공격력 +10 · 마법 피해 감소 15%. 가한 피해의 12% 회복. 체력 40% 이하에서 한 번, 최대 체력 15%의 보호막.',{atk:10,magic:.15,scream:1}],
  ['⚜️','호라티우스의 맹세검',[0,0],'다비드','호라티우스 형제의 맹세','공격력 +17.',{atk:17}],
  ['🌾','이삭 줍는 자의 낫',[0,1],'밀레','이삭 줍는 여인들','공격력 +9 · 최대 체력 +55.',{atk:9,hp:55}],
  ['🛡️','야경의 방패',[0,2],'렘브란트','야경','공격력 +10 · 물리 피해 감소 14%.',{atk:10,armor:.14}],
  ['🐂','게르니카의 황소 뿔',[0,4],'피카소','게르니카','공격력 +9 · 기술 위력 +25%. 기술형과 회복형은 기본 공격마다 마나 +2.',{atk:9,spell:.25,muse:2}],
  ['☂️','햇살을 가리는 양산',[1,3],'모네','양산을 쓴 여인','최대 체력 +60 · 마법 피해 감소 18%.',{hp:60,magic:.18}],
  ['🌺','꽃무늬 블라우스',[1,4],'마티스','루마니아풍 블라우스','최대 체력 +55 · 기술 위력 +30%. 기술형과 회복형은 기본 공격마다 마나 +3.',{hp:55,spell:.3,muse:3}],
  ['🌅','해돋이의 물결',[1,5],'모네','인상, 해돋이','최대 체력 +50 · 시작 마나 +15. 기술 사용 후 자기 최대 체력의 6% 회복.',{hp:50,mana:15,sunrise:.06}],
  ['🚲','자전거 바퀴의 가속기',[1,6],'뒤샹','자전거 바퀴','최대 체력 +55 · 공격 속도 +20%.',{hp:55,speed:.2}],
  ['🍎','세잔의 과일 바구니',[1,7],'세잔','사과와 오렌지','최대 체력 +55 · 치명타 확률 +22%p.',{hp:55,crit:.22}],
  ['🏰','루앙 대성당의 성벽',[2,2],'모네','루앙 대성당','물리 피해 감소 25%. 전투 시작 시 최대 체력 12%의 보호막.',{armor:.25,cathedral:.12}],
  ['🧱','삼원색의 방벽',[2,3],'몬드리안','빨강, 파랑, 노랑의 구성','물리 피해 감소 15% · 마법 피해 감소 18%.',{armor:.15,magic:.18}],
  ['🪞','시녀들의 거울',[2,4],'벨라스케스','시녀들','물리 피해 감소 14% · 기술 위력 +30%. 기술형과 회복형은 기본 공격마다 마나 +3.',{armor:.14,spell:.3,muse:3}],
  ['🩰','발레 수업의 토슈즈',[2,6],'드가','발레 수업','물리 피해 감소 14% · 공격 속도 +20%.',{armor:.14,speed:.2}],
  ['🦁','사자 사냥의 투구',[2,7],'들라크루아','사자 사냥','물리 피해 감소 14% · 치명타 확률 +22%p.',{armor:.14,crit:.22}],
  ['🏮','밤의 카페 등불',[3,4],'반 고흐','밤의 카페 테라스','마법 피해 감소 18% · 기술 위력 +30%. 기술형과 회복형은 기본 공격마다 마나 +3.',{magic:.18,spell:.3,muse:3}],
  ['🌂','비를 막는 우산',[3,5],'르누아르','우산','마법 피해 감소 18% · 시작 마나 +20.',{magic:.18,mana:20}],
  ['🚂','증기 기관의 망토',[3,6],'터너','비, 증기, 속도','마법 피해 감소 18% · 공격 속도 +20%.',{magic:.18,speed:.2}],
  ['🎩','사과 뒤의 중절모',[3,7],'마그리트','인간의 아들','마법 피해 감소 18% · 치명타 확률 +22%p.',{magic:.18,crit:.22}],
  ['💎','푸른 마나의 샘',[5,5],'호안 미로','파랑 II','시작 마나 +20. 기술 사용 후 마나 18 회복.',{mana:20,refund:18}],
  ['🎵','구성 8의 지휘봉',[5,6],'칸딘스키','구성 8','시작 마나 +15 · 공격 속도 +20%.',{mana:15,speed:.2}],
  ['💫','론강의 별빛',[5,7],'반 고흐','론강의 별이 빛나는 밤','시작 마나 +15 · 치명타 확률 +20%p. 첫 기본 공격 피해 +30%.',{mana:15,crit:.2,opening:.3}],
  ['🎹','브로드웨이의 건반',[6,6],'몬드리안','브로드웨이 부기우기','공격 속도 +32%.',{speed:.32}],
  ['🎪','서커스의 곡예 모자',[6,7],'쇠라','서커스','공격 속도 +18% · 치명타 확률 +20%p.',{speed:.18,crit:.20}],
  ['👑','나폴레옹의 왕관',[7,7],'다비드','나폴레옹의 대관식','치명타 확률 +35%p.',{crit:.35}]
 ];
 // Ten revived masterpieces (미의 부활템, items 44-53): letter on the tile, name, the gist, what it does, a line for students, who it suits, plain stats.
 // The numbers of the special rules are in combat.js (`revival`). They cannot be crafted or rerolled, and an artist wears one at most.
 const revivals=[
  ['니','사모트라케의 니케','사거리 +2','공격력 +12 · 공격 속도 +15% · 사거리 +2. 적을 쓰러뜨릴 때마다 사거리 +1, 공격 속도 +20%p(세 번까지).','승리의 여신이 뱃머리에 내려앉는 순간이에요. 바람에 날리는 옷으로 움직임을 나타냈어요.','전사 · 명사수',{atk:12,speed:.15,wing:1}],
  ['라','라오콘 군상','멀리서 쏘는 적 묶기','최대 체력 +50 · 물리 피해 감소 8%. 5초마다 멀리서 공격하는 적 2명을 3초 동안 묶어 사거리를 1칸으로 줄이고 피해를 10% 낮춰요.','뱀에 감긴 고통을 온몸으로 드러낸 조각이에요. 미켈란젤로가 큰 영향을 받았어요.','탱커 · 전사',{hp:50,armor:.08,coil:1}],
  ['굴','라스코 동굴벽화','적의 뒷줄로 뛰어들기','공격력 +8 · 치명타 확률 +10%p. 전투가 시작되면 적의 맨 뒷줄로 뛰어들고, 1.5초 동안 피해를 20% 덜 받아요.','글자가 없던 시대의 그림이에요. 사냥과 풍요를 빌었다고 짐작해요.','전사',{atk:8,crit:.1,leap:1}],
  ['투','투탕카멘의 황금 가면','한 번 되살아나기','최대 체력 +40. 쓰러져도 한 번, 1.5초 뒤에 체력 70%로 되살아나요.','왕이 죽은 뒤 저세상의 신 오시리스처럼 되기를 바라며 씌운 가면이에요.','탱커 · 전사',{hp:40,rise:1}],
  ['석','로제타석','스킬을 두 번씩','기술 위력 +15% · 시작 마나 +15. 스킬을 쓸 때마다 70% 세기로 한 번 더 써요.','같은 글이 세 가지 글자로 새겨져 있어, 이집트 상형 문자를 읽는 열쇠가 되었어요.','명사수 · 마법사 · 수호요정',{spell:.15,mana:15,stone:1}],
  ['비','밀로의 비너스','공격 대신 빠른 마나','기술 위력 +20%. 기본 공격을 하지 않는 대신 마나가 1초에 26씩 저절로 차요.','그리스 사람들이 생각한 이상적인 아름다움을 보여 주는 조각이에요.','수호요정 · 마법사',{spell:.2,milo:1}],
  ['병','병마용','흙 병사와 함께','최대 체력 +70 · 물리 피해 감소 12%. 체력과 공격력이 이 화가와 같은 흙 병사 1명이 함께 싸워요.','죽은 뒤에도 황제를 지키라고 흙으로 빚은 군대예요. 얼굴이 저마다 달라요.','탱커 · 전사',{hp:70,armor:.12,army:1}],
  ['향','백제금동대향로','주변 아군 체력과 마나','최대 체력 +50 · 시작 마나 +10. 2초마다 3칸 안에 있는 아군의 체력 5%와 마나 6을 채워요.','신선이 사는 산과 연꽃, 용과 봉황으로 백제 사람이 꿈꾼 이상 세계를 나타냈어요.','탱커 · 수호요정',{hp:50,mana:10,censer:1}],
  ['네','네페르티티 흉상','적의 공격 끌어오기','최대 체력 +60 · 물리 피해 감소 12% · 마법 피해 감소 8%. 5초마다 3칸 안의 적이 4초 동안 이 화가만 공격하고, 그동안 피해가 15% 줄어요.','앞에서 보면 얼굴의 좌우가 똑같아요. 이집트의 새로운 아름다움을 보여 줘요.','탱커',{hp:60,armor:.12,magic:.08,gaze:1}],
  ['관','천마총 금관','쓰러뜨리면 물감','공격력 +10 · 기술 위력 +35% · 치명타 확률 +10%p. 적을 쓰러뜨릴 때마다 물감 1개를 얻어요(한 전투에 3개까지).','나뭇가지 모양은 하늘과 땅을 잇는 나무를 나타낸다고 보아요.','명사수 · 마법사',{atk:10,spell:.35,crit:.1,crown:1}]
 ];
 const all=materials.map(([icon,name,effect,mods])=>({icon,name,effect,mods})).concat(works.map(([icon,name,parts,artist,title,effect,mods])=>({icon,name,parts,artist,title,effect,mods})),
  revivals.map(([letter,name,gist,effect,story,suits,mods])=>({letter,name,gist,effect,story,suits,mods})));
 const ids=all.map((_,i)=>i),base=ids.slice(0,8),finished=ids.slice(8,44),revived=ids.slice(44);
 const pick=(pool=base,rng=Math.random)=>pool[Math.floor(rng()*pool.length)];
 function open(rng=Math.random){
  const bag=ids.map(()=>0);
  for(const part of all[pick(finished,rng)].parts)bag[part]++;
  return bag
 }
 const recipe=(a,b)=>finished.find(id=>{
  const [x,y]=all[id].parts;
  return a===x&&b===y||a===y&&b===x
 });
 const can=(bag,id)=>all[id]?.parts?.every((p,i,arr)=>bag[p]>=(arr[0]===arr[1]?2:1))||false;
 function craft(bag,id){
  if(!can(bag,id))return false;
  for(const part of all[id].parts)bag[part]--;
  bag[id]++;return true
 }
 // Why an artist cannot put this piece on; empty when nothing stands in the way.
 function refuse(u,id){
  const worn=u.items||[],special=i=>revived.includes(i);
  if(worn.length>=3)return '장착 칸이 가득 찼어요';
  if(id>=8&&worn.includes(id))return '같은 완성 장비는 한 개만 착용해요';
  return special(id)&&worn.some(special)?'미의 부활템은 화가 한 명에게 한 개만 끼워요':''
 }
 function equip(bag,u,id){
  if(!u||!all[id]||!(bag[id]>0))return '보유한 장비를 골라 주세요';
  const no=refuse(u,id);
  if(no)return no;
  (u.items??=[]).push(id);bag[id]--;return ''
 }
 // What an exhibition lays beside each artist: a material, or in the two late ones (4-6 and 5-6) a revived masterpiece, all of them different.
 const revivalRound=24;
 const prize=(round,table,rng=Math.random)=>pick(round<revivalRound?base:revived.filter(i=>!table.includes(i)),rng);
 // A reforger turns one stored piece into another of the same class. Revived masterpieces stay what they are.
 function reforge(bag,id,rng=Math.random){
  if(!(bag[id]>0)||revived.includes(id))return -1;
  const next=pick((id<8?base:finished).filter(i=>i!==id),rng);
  bag[id]--;bag[next]++;return next
 }
 function transfer(bag,from,to){
  for(const id of from.items||[]){
   bag[id]++;
   if(to)equip(bag,to,id)
  }
  from.items=[]
 }
 function shift(bag,units,rng){
  const swap=(old,blocked=[])=>revived.includes(old)?old:pick((old<8?base:finished).filter(i=>i!==old&&!blocked.includes(i)),rng);
  const next=bag.map(()=>0);
  bag.forEach((n,i)=>{for(let j=0;j<n;j++)next[swap(i)]++});
  for(const u of units.slice(0,28))if(u?.items){
   const seen=[];
   u.items=u.items.map(id=>{const v=swap(id,seen);if(v>=8)seen.push(v);return v})
  }
  return next
 }
 function bonuses(u){
  const e={atk:0,hp:0,armor:0,magic:0,crit:0,speed:0,spell:0,mana:0};
  for(const id of u.items||[])for(const [key,val] of Object.entries(all[id].mods))e[key]=(e[key]||0)+val;
  return e
 }
 return {all,ids,base,finished,revived,revivalRound,pick,open,recipe,can,craft,refuse,equip,prize,reforge,transfer,shift,bonuses}
})();

// Art inspirations. A card's numeric id is its motif plus 24 times its tier.
// Reward timing, descriptions, and combat numbers all come from this table.
const Muse=(()=>{
 const grades=['실버','골드','프리즘'],types=['운영','화구','기법'];
 const themes=[
  ['메디치 가문의 후원',0,'르네상스의 후원자들은 예술가의 작업을 지원했어요.',
   n=>['지금 물감 '+n+'개를 받아요.',{paint:n}],[8,12,18]],
  ['청동 주조',2,'녹인 청동을 틀에 부어 단단한 형태를 떠내요.',
   n=>['모든 아군의 최대 체력이 '+n+'% 늘어요.',{hp:n}],[6,9,13]],
  ['강렬한 붓질',2,'붓을 움직이는 힘과 방향이 화면에 생동감을 더해요.',
   n=>['모든 아군의 공격력이 '+n+'% 올라요.',{atk:n}],[5,8,11]],
  ['크로키 수업',0,'크로키는 짧은 시간에 동작과 특징을 그리는 연습이에요.',
   n=>['지금 경험치 '+n+'를 받아요.',{xp:n}],[8,12,16]],
  ['순회 전시',0,'같은 전시가 여러 지역을 찾아가는 방식이에요.',
   n=>['지금부터 '+n+'라운드 동안 매 라운드 상점 새로고침 1회를 받아요.',{free:1,event:'round',uses:n-1,each:{free:1}}],[5,7,10]],
  ['다시 그린 습작',0,'습작은 완성작을 준비하며 여러 번 그려 본 그림이에요.',
   n=>['물감 '+n+'개를 받아요. 패배할 때마다 물감 '+n+'개와 상점 새로고침 1회를 받아요. 최대 3번이에요.',{paint:n,event:'loss',uses:3,each:{paint:n,free:1}}],[1,2,4]],
  ['살롱 입선',0,'프랑스의 살롱은 심사를 거쳐 작품을 선보인 전시회였어요.',
   n=>['물감 2개를 받아요. 다음 5번의 승리마다 물감 '+n+'개를 더 받아요.',{paint:2,event:'win',uses:5,each:{paint:n}}],[2,3,4]],
  ['판화 시장',0,'판을 새겨 여러 장 찍은 작품은 더 많은 관객과 만날 수 있어요.',
   n=>['무료 상점 새로고침 '+n+'회를 받아요.',{free:n}],[4,6,9]],
  ['벽화 의뢰',0,'벽화는 건물의 벽이나 천장에 그리는 그림이에요.',
   ([a,b])=>['지금 물감 '+a+'개, 전투를 3번 마치면 물감 '+b+'개를 더 받아요.',{paint:a,event:'round',uses:3,final:{paint:b}}],[[3,7],[5,10],[8,14]]],
  ['아카데미 장학금',0,'미술 아카데미에서는 소묘와 인체 비례 등을 익혔어요.',
   n=>['물감 '+n+'개와 경험치 '+n+'를 받아요.',{paint:n,xp:n}],[4,6,8]],
  ['콜라주 공방',1,'콜라주는 서로 다른 재료를 한 화면에 붙이는 기법이에요.',
   n=>['재료 1개를 받아요. 이후 장비를 직접 조합할 때마다 상점 새로고침 '+n+'회를 받아요. 최대 3번이에요.',{parts:1,event:'craft',uses:3,each:{free:n}}],[1,2,3]],
  ['색채 연구',1,'물감의 배합과 나란히 놓인 색의 차이를 관찰해 보세요.',
   n=>['핑크 물감과 파랑 물감을 1개씩 받아요. 아군의 시작 마나가 '+n+' 늘어요.',{items:[4,5],mana:n}],[3,6,10]],
  ['야외 화구함',1,'인상주의 화가들은 휴대용 물감을 들고 야외에서 빛을 관찰했어요.',
   n=>['무작위 일반 재료 '+n+'개를 받아요.',{parts:n}],[2,3,4]],
  ['모네의 연작',1,'모네는 같은 대상을 다른 시간과 날씨에 거듭 그렸어요.',
   n=>['붓·앞치마·핑크 물감 중 한 종류를 2개 받아요. 물감도 '+n+'개 받아요.',{pair:true,paint:n}],[1,5,9]],
  ['혼합 매체',1,'혼합 매체 작품은 여러 재료의 성질을 함께 활용해요.',
   n=>['서로 다른 아이템을 2개 이상 착용한 아군의 공격력과 최대 체력이 각각 '+n+'% 늘어요.',{when:'mix',hp:n,atk:n}],[10,15,20]],
  ['임파스토',1,'물감을 두껍게 쌓아 표면의 질감을 살리는 기법이에요.',
   n=>['장착한 아이템 1개마다 그 화가의 최대 체력이 '+n+'% 늘어요. 최대 3개까지 적용돼요.',{when:'layers',hp:n}],[5,7,10]],
  ['목탄 밑그림',1,'밑그림은 채색 전에 구도와 형태를 잡는 그림이에요.',
   n=>['장비가 없는 아군의 최대 체력과 공격력이 각각 '+n+'% 늘어요.',{when:'bare',hp:n,atk:n}],[5,8,11]],
  ['마지막 터치',1,'작은 붓질 하나로 그림의 중심을 또렷하게 만들 수 있어요.',
   n=>['완성 장비를 착용한 아군의 공격 속도가 '+n+'% 빨라져요.',{when:'finished',speed:n}],[12,18,25]],
  ['소실점',2,'원근법에서 평행한 선들이 멀리 한 점으로 모여 보이는 지점이에요.',
   n=>['맨 앞줄 가운데 한 칸에 놓은 화가의 최대 체력과 공격력이 각각 '+n+'% 늘어요.',{when:'center',hp:n,atk:n}],[18,26,35]],
  ['좌우 대칭',2,'가운데 축을 기준으로 양쪽이 거울처럼 대응하는 구도예요.',
   n=>['같은 줄에서 중앙을 기준으로 좌우 대칭인 두 화가의 최대 체력이 '+n+'% 늘어요. 모든 쌍에 적용돼요.',{when:'mirror',hp:n}],[10,15,21]],
  ['공간의 깊이',2,'전경과 배경의 크기와 색을 달리하면 거리감이 생겨요.',
   n=>['앞 두 줄에 아군이 2명 이상이면 뒤 두 줄 아군의 공격력이 '+n+'% 올라요.',{when:'depth',atk:n}],[9,14,20]],
  ['여백의 미',2,'비워 둔 공간으로 주제를 더 선명하게 보여 줄 수 있어요.',
   n=>['가로 한 줄에 혼자 배치한 아군의 공격 속도가 '+n+'% 빨라져요.',{when:'alone',speed:n}],[14,21,30]],
  ['두 폭 그림',2,'두 화면이 한 쌍을 이루는 작품을 딥티크라고 해요.',
   n=>['같은 화가를 정확히 2명 출전시키면 둘의 공격력과 최대 체력이 각각 '+n+'% 늘어요. 시너지는 1명으로 세요.',{when:'duo',atk:n,hp:n}],[12,18,24]],
  ['점묘의 리듬',2,'쇠라는 작은 색점을 나란히 놓아 멀리서 색이 섞여 보이게 했어요.',
   n=>['모든 아군의 공격 속도가 '+n+'% 빨라져요.',{speed:n}],[6,9,13]]
 ];
 const count=themes.length;
 const cards=grades.flatMap((grade,t)=>themes.map(([name,kind,learn,make,amounts],base)=>{
  const [text,effect]=make(amounts[t]);
  return {id:base+count*t,base,t,grade,kind,type:types[kind],name,learn,text,effect}
 }));
 // A prism card beside the 24 themes: one question about art history, then a choice of prizes (questions in quiz.js, windows in board.js).
 // It comes after the 72 above, because a card's number there is its grade * 24 + its theme.
 const trial=cards.length;
 cards.push({id:trial,base:count,t:2,grade:grades[2],kind:1,type:types[1],name:'미의 부활 퀴즈',
  learn:'작품이 만들어진 까닭을 알면 미술의 역사가 이어져 보여요.',
  text:'미술사 문제를 하나 풀어요. 맞히면 미의 부활템 3개 중 1개, 틀리면 완성 장비 4개 중 1개와 물감 5개를 받아요.',effect:{quiz:true}});
 function bonuses(owner,slot){
  const b={atk:0,hp:0,speed:0,mana:0};
  if(!owner.gifts?.length)return b;
  const field=owner.units.slice(0,28),u=field[slot];
  if(!u)return b;
  const row=slot-slot%7,col=slot%7,items=u.items||[];
  const active={
   mix:new Set(items).size>=2,layers:items.length,bare:!items.length,
   finished:items.some(i=>i>=8),center:slot===3,mirror:col!==3&&!!field[row+6-col],
   depth:slot>=14&&field.slice(0,14).filter(Boolean).length>=2,
   alone:field.slice(row,row+7).filter(Boolean).length===1,
   duo:field.filter(v=>v?.id===u.id).length===2
  };
  for(const id of owner.gifts){
   const effect=cards[id]?.effect;
   if(!effect)continue;
   const factor=effect.when?Number(active[effect.when]):1;
   for(const key in b)b[key]+=(effect[key]||0)*factor
  }
  return b
 }
 function reward(effect,random=Math.random){
  const items=(effect.items||[]).slice();
  if(effect.pair)items.push(...Array(2).fill(Studio.pick([1,3,4],random)));
  for(let i=0;i<(effect.parts||0);i++)items.push(Studio.pick(Studio.base,random));
  return {paint:effect.paint||0,xp:effect.xp||0,free:effect.free||0,items}
 }
 function trigger(card,progress,event){
  const e=card.effect;
  const used=progress[card.id]||0;
  if(e.event!==event||used>=e.uses)return;
  progress[card.id]=used+1;
  return e.each||(used+1===e.uses?e.final:null)
 }
 // All clients have the same sorted roster by 2-1. Shuffling once from the
 // match seats keeps grades and hands stable when peers redraw the board.
 function deal(seats,legacy=false){
  let seed=17;
  for(const c of seats.slice().sort().join('/'))seed=(Math.imul(seed,31)+c.charCodeAt(0))>>>0;
  function rand(){
   seed=(seed+0x6D2B79F5)|0;
   let z=Math.imul(seed^(seed>>>15),1|seed);
   z^=z+Math.imul(z^(z>>>7),61|z);
   return ((z^(z>>>14))>>>0)/4294967296
  }
  function shuffle(a){
   for(let i=a.length-1;i>0;i--){
    const j=Math.floor(rand()*(i+1));
    [a[i],a[j]]=[a[j],a[i]]
   }
   return a
  }
  // Four disjoint pairs per category. Change the owner of each pair between
  // rounds, so even a discarded or unseen card won't repeat for that player.
  const pools=types.map((_,k)=>shuffle(themes.flatMap((a,i)=>a[1]===k?[i]:[])));
  const rotation=types.map(()=>shuffle([0,1,2,3]));
  return [0,1,2].map(turn=>{
   // Preserve the original random sequence only for rooms open before the update.
   const tiers=legacy?(turn===0?[0,0,0]:rand()<.5?[0,1,2]:[1,1,2])
    :Array(3).fill(Math.floor(rand()*grades.length));
   const order=shuffle([0,1,2]);
   return [0,1,2,3].map(seat=>order.map((kind,j)=>{
    const at=2*((rotation[kind][turn]+seat)%4);
    return shuffle(pools[kind].slice(at,at+2)).map(i=>i+count*tiers[j])
   }))
  })
 }
 // Once a game, at its first prism turn, the quiz lies on top of this seat's 화구 pair. One swap shows the card under it.
 // Never in the first place: whoever lets the time run out gets that card, and a room should not wait for an empty chair.
 function withQuiz(table,seat=0){
  const at=table.findIndex(hands=>cards[hands[seat][0][0]].t===2);
  return table.map((hands,turn)=>turn!==at?hands:hands.map((pairs,i)=>{
   if(i!==seat)return pairs;
   const [a,b,c]=pairs.map(pair=>cards[pair[0]].kind===1?[trial,...pair]:pair);
   return a[0]===trial?[b,a,c]:[a,b,c]
  }))
 }
 function hand(pairs){
  return pairs.map(([id,next])=>({id,next}))
 }
 function change(slots,index,oldId){
  const slot=slots[index];
  if(!slot||slot.id!==oldId||slot.next==null)return false;
  slot.id=slot.next;slot.next=null;
  return true
 }
 return {grades,types,cards,trial,bonuses,trigger,reward,deal,withQuiz,hand,change}
})();
