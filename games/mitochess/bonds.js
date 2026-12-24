// Influence cards: art history only. They never change stats, combat, saves or the server.
// Set `on` to false to hide the whole feature; no other file needs to change.
const Bonds=(()=>{
 const on=true;
 const both='서로 영향을 준 사이';
 // [kind, artist, artist, title, story, first work, second work, question]
 const rows=[
  ['스승과 제자','베로키오','다빈치','공방에서 함께 그린 그림','다빈치는 어릴 때 베로키오의 공방에서 그림과 조각을 배웠어요. 〈그리스도의 세례〉는 두 사람이 함께 그린 작품이고, 왼쪽 천사는 젊은 다빈치가 그린 것으로 알려져 있어요.','그리스도의 세례','모나리자','〈그리스도의 세례〉의 두 천사는 표정과 머리카락이 어떻게 다른가요?'],
  ['스승과 제자','부셰','프라고나르','로코코를 이어 가다','프라고나르는 부셰의 화실에서 그림을 배웠어요. 화사한 색과 즐거운 분위기를 이어받고, 더 빠르고 자유로운 붓질을 보여 줬어요.','퐁파두르 부인','그네','두 그림에서 옷의 주름과 장식은 어떻게 다르게 그려졌나요?'],
  ['스승과 제자','다비드','앵그르','또렷한 선을 배우다','앵그르는 파리로 가서 다비드의 화실에서 공부했어요. 다비드처럼 형태를 또렷하게 그리면서도, 아름다운 선을 위해 몸을 실제보다 길게 늘이기도 했어요.','호라티우스 형제의 맹세','그랑드 오달리스크','다비드의 선은 곧은가요, 휘었나요? 앵그르의 선은 어떤가요?'],
  ['따라 그리며 배운 사이','티치아노','루벤스','거장의 그림을 다시 그리다','루벤스는 마드리드의 궁정에서 티치아노의 그림을 여러 점 따라 그렸어요. 이미 유명한 화가였지만 앞선 화가의 그림을 직접 그려 보며 계속 공부했어요.','에우로페의 납치','에우로페의 납치 (따라 그린 그림)','원래 그림과 따라 그린 그림에서 같은 점과 다른 점을 하나씩 찾아보세요.'],
  ['따라 그리며 배운 사이','루벤스','와토','정원으로 간 색채','와토는 파리에서 루벤스의 큰 연작을 보고 따라 그렸어요. 루벤스의 풍부한 색을 바탕으로, 정원에서 즐기는 사람들을 부드럽고 꿈처럼 그렸어요.','사랑의 정원','키테라섬의 순례','두 그림의 사람들은 야외에서 무엇을 하고 있나요? 분위기는 어떻게 다른가요?'],
  ['따라 그리며 배운 사이','루벤스','들라크루아','이어받은 색과 움직임','들라크루아는 약 200년 앞선 루벤스의 그림을 여러 번 따라 그리며 생생한 색과 큰 움직임을 배웠어요.','마르세유에 도착한 마리 드 메디시스','민중을 이끄는 자유의 여신','두 그림에서 인물들이 움직이는 방향을 손가락으로 따라가 보세요.'],
  ['따라 그리며 배운 사이','밀레','고흐','흑백을 색으로 옮기다','고흐는 농부의 삶을 그린 밀레를 존경했어요. 밀레 작품의 흑백 판화를 보고 자기만의 색으로 다시 그렸어요. 똑같이 베낀 것이 아니라 색으로 번역한 셈이에요.','씨 뿌리는 사람','씨 뿌리는 사람','같은 주제인데 색과 붓질이 바뀌면 느낌이 어떻게 달라지나요?'],
  ['앞선 화가의 발견','벨라스케스','마네','화가들의 화가','마네는 1865년 프라도 미술관에서 벨라스케스의 그림을 보고 그를 ‘화가들의 화가’라고 불렀어요. 배경을 거의 비워 인물에 집중하게 하는 방식에 감탄했어요.','파블로 데 바야돌리드','피리 부는 소년','두 그림에서 바닥과 벽이 만나는 선을 찾을 수 있나요?'],
  ['앞선 화가의 발견','제리코','들라크루아','뗏목의 모델이 된 화가','들라크루아는 친구 제리코가 〈메두사호의 뗏목〉을 그릴 때 모델이 되어 줬어요. 이 그림에 큰 감동을 받아 〈단테의 배〉를 그렸어요.','메두사호의 뗏목','단테의 배','물 위의 사람들은 어떤 자세를 하고 있나요? 어떤 감정이 느껴지나요?'],
  ['앞선 화가의 발견','쇠라','시냐크','색을 나누어 찍다','두 사람은 1884년에 만났어요. 시냐크는 쇠라에게 영향을 받아 물감을 섞는 대신 순수한 색의 작은 점을 나란히 찍었고, 이 방법을 널리 알렸어요.','그랑드자트섬의 일요일 오후','우물가의 여인들','가까이에서 볼 때와 멀리서 볼 때 색이 어떻게 달라 보이나요?'],
  ['앞선 화가의 발견','세잔','피카소','형태를 새롭게 보다','1907년 파리에서 세잔을 기리는 큰 전시가 열렸어요. 세잔이 자연의 형태를 면으로 쌓아 그린 방식은 피카소와 브라크가 입체주의를 만드는 데 큰 영향을 줬어요.','생트빅투아르산','만돌린을 든 소녀','두 그림에서 네모난 면처럼 보이는 부분을 찾아보세요.'],
  ['시간을 건너 이어진 발견','브루넬레스키','라파엘로','원근법이 만든 깊이','브루넬레스키는 1420년 무렵 건물을 실제처럼 깊이 있게 그리는 선원근법을 실험했어요. 두 사람은 직접 만난 적이 없지만, 약 90년 뒤 라파엘로의 그림에서도 발전한 원근법을 볼 수 있어요.','피렌체 세례당을 그린 원근법 실험','아테네 학당','〈아테네 학당〉의 바닥 선을 따라가면 어느 곳에서 만나나요?'],
  [both,'피사로','세잔','나란히 그린 풍경','두 사람은 퐁투아즈에서 함께 풍경을 그렸어요. 피사로는 ‘세잔은 나에게, 나는 세잔에게 영향을 받았다’는 뜻의 편지를 남겼어요.','붉은 지붕','생트빅투아르산','두 화가는 집과 나무를 어떤 붓질로 그렸나요?'],
  [both,'드가','카사트','서로의 그림을 응원하다','드가는 카사트를 인상주의 전시에 초대했어요. 카사트는 〈파란 안락의자의 어린 소녀〉를 그릴 때 드가가 조언하고 배경 일부도 손봐 줬다고 했어요.','발레 수업','파란 안락의자의 어린 소녀','그림 가장자리에서 잘린 사람이나 물건을 찾아보세요. 왜 잘라서 그렸을까요?'],
  [both,'마티스','드랭','콜리우르의 여름','1905년 여름, 두 사람은 바닷가 마을 콜리우르에서 함께 그림을 그렸어요. 보이는 색 대신 느낀 색을 과감하게 칠했고, 그해 가을 전시에서 ‘야수들’이라는 별명을 얻었어요.','앙드레 드랭의 초상','앙리 마티스의 초상','서로를 그린 두 초상화의 얼굴에서 실제 피부색과 다른 색을 찾아보세요.'],
  [both,'워홀','키스 해링','친구에게 바친 그림','키스 해링은 친한 친구 워홀을 만화 주인공처럼 바꾼 〈앤디 마우스〉를 만들었고, 판화에는 두 사람이 함께 서명했어요. 두 화가 모두 미술을 누구나 즐길 수 있는 그림으로 넓혔어요.','매릴린 먼로','앤디 마우스','친구를 캐릭터로 그린다면 어떤 특징을 살리고 싶나요?']
 ];
 const id=n=>Atelier.names.indexOf(n);
 const list=rows.map(([kind,a,b,title,story,workA,workB,look])=>({kind,a,b,title,story,workA,workB,look,ids:[id(a),id(b)]}));
 const arrow=x=>x.kind===both?' ↔ ':' → ';
 // Found and read cards live only as long as this match's quest object.
 const logs=new WeakMap();
 const log=quest=>logs.get(quest)||(logs.set(quest,{found:new Set(),read:new Set()}),logs.get(quest));
 const active=units=>{
  const here=new Set(units.map(u=>u.id));
  return list.flatMap((x,i)=>x.ids.every(k=>here.has(k))?[i]:[])
 };
 function row(units,quest){
  if(!on)return '';
  const l=log(quest),now=active(units);now.forEach(i=>l.found.add(i));
  if(!now.length)return '';
  const fresh=now.some(i=>!l.read.has(i));
  return '<button class="traitRow '+(fresh?'lit':'')+'" data-bonds aria-haspopup="dialog" aria-label="영향 관계 '+now.length+'개'+(fresh?' · 새 카드':'')+'"><span aria-hidden="true">🔗</span><b>영향 관계</b><em>'+(fresh?'새':now.length)+'</em></button>'
 }
 const link=()=>on?'<button class="modernLink" data-bonds><b>🔗 영향 관계</b><span>화가와 화가를 잇는 이야기　›</span></button>':'';
 function album(units,quest){
  const l=log(quest),now=new Set(active(units));
  const entry=(x,i)=>l.found.has(i)
   ?'<button class="tagline" data-bond="'+i+'"><b>'+x.a+arrow(x)+x.b+'</b><em>'+(now.has(i)?'배치 중':'모음')+'</em><span>'+x.title+(l.read.has(i)?'':' · 새 카드')+'</span></button>'
   :'<button class="tagline" data-info="'+x.ids[0]+'"><b>'+x.a+arrow(x)+'?</b><em>미발견</em><span>힌트 · '+x.title+'</span></button>';
  const order=(p,q)=>(l.found.has(q)-l.found.has(p))||p-q;
  return '<small>미술사 카드</small><h2>영향 관계 '+l.found.size+'/'+list.length+'</h2><p>영향을 주고받은 두 화가를 함께 전장에 배치하면 이야기가 열려요. 능력치는 바뀌지 않고, 모은 카드는 이번 게임 동안 볼 수 있어요.</p>'+
   list.map((x,i)=>i).sort(order).map(i=>entry(list[i],i)).join('')+
   '<footer><button data-list>덱 도감</button><button data-close>닫기</button></footer>'
 }
 function card(i,quest,portraits){
  const x=list[i],l=log(quest);l.read.add(i);
  return '<small>영향 관계　/　'+x.kind+'</small><h2>'+x.a+arrow(x)+x.b+'</h2><p><b>'+x.title+'</b></p>'+portraits(x.ids)+
   '<h4>미술사 이야기</h4><p>'+x.story+'</p><h4>비교할 작품</h4><p>'+x.a+' 〈'+x.workA+'〉<br>'+x.b+' 〈'+x.workB+'〉</p><p>🔍 '+x.look+'</p>'+
   '<footer><button data-bonds>모은 카드 '+l.found.size+'/'+list.length+'</button><button id="prev">돌아가기</button></footer>'
 }
 return {on,list,active,row,link,album,card}
})();
