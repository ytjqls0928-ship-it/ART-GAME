# 미의 부활템 그림 10장 안내문

GPT가 그림을 그릴 때 보는 글이다. 특별한 아이템 "미의 부활템" 10개는 지금 금색 칸에 글자 하나로 나온다. 이 글대로 그림을 그려 `main`에 올리면 게임의 모든 화면에 바로 나온다. 게임 규칙과 숫자는 바꾸지 않는다.

## 1. 열 장이 모두 지킬 것

| 항목 | 정한 것 |
|---|---|
| 크기 | 정사각형. 크게(1024×1024) 그린 뒤 **160×160 webp**로 줄인다. 한 장 12KB 안쪽 |
| 작품 | 한 장에 작품 하나. 칸의 85~90%를 채운다 |
| 그림체 | 지금 쓰는 아이템 그림 `sprites/studio-v2.webp`와 한 벌로 보이게. 굵고 어두운 테두리선, 또렷한 명암, 약한 윤기 |
| 바탕 | 열 장이 모두 같다. 작품 뒤는 보라(`#5a4390`), 가장자리로 갈수록 짙은 남색(`#171029`). 투명한 곳 없이 네 모서리까지 칠한다 |
| 금색 테두리 | **그리지 않는다.** 게임이 열 장에 똑같은 굵기로 그려 준다 |
| 넣지 않을 것 | 글자, 이름표, 둥근 모서리, 반짝이, 무지개 빛, 배경 풍경 |

**작게 보아도 알아볼 수 있어야 한다.** 게임에서는 대부분 20~35픽셀로 나오고, 화가 머리 위에서는 8픽셀까지 작아진다. 가장 클 때가 58픽셀이다. 작은 무늬를 늘리지 말고 아래 표의 "먼저 보일 모양" 하나를 크고 또렷하게 그린다.

## 2. 작품 열 점

작품의 모습은 미술사 자료와 맞아야 한다. 아이들이 이 그림으로 작품을 기억한다.

| 번호 | 작품 | 파일 이름 | 먼저 보일 모양 | 꼭 맞출 것 | 하지 말 것 |
|---|---|---|---|---|---|
| 44 | 사모트라케의 니케 | `relic-nike-v1.webp` | 활짝 편 두 날개 | 흰 대리석. 머리와 두 팔이 없다. 회색 돌 뱃머리 위에 서 있고, 옷이 바람에 날려 몸에 붙는다 | 머리나 팔을 그려 넣기, 천사처럼 그리기 |
| 45 | 라오콘 군상 | `relic-laocoon-v1.webp` | 뱀에 감긴 수염 난 남자 | 가운데 아버지를 크게, 양옆에 두 아들을 작게. 오른팔은 머리 뒤로 **굽혀** 있다. 흰 대리석이고 뱀만 조금 더 어둡게 | 팔을 위로 곧게 뻗기, 온몸 그리기(허리 위만 그리고 뱀과 천으로 가린다) |
| 46 | 라스코 동굴벽화 | `relic-lascaux-v1.webp` | 검은 윤곽의 큰 황소와 휜 뿔 | 밝고 울퉁불퉁한 바위벽에 그린 그림이다. 색은 빨강, 노랑, 검정만 쓴다. 바위벽은 가장자리에서 남색으로 어두워진다 | 초록이나 파랑 쓰기, 살아 있는 소처럼 그리기 |
| 47 | 투탕카멘의 황금 가면 | `relic-tutankhamun-v1.webp` | 금빛 얼굴과 파란 줄무늬 두건 | 정면. 이마에 독수리와 코브라, 턱에 가늘고 땋은 수염, 가슴에 넓은 목걸이. 파란 줄은 바탕과 섞이지 않게 밝은 파랑으로 | 파란 줄무늬 빼기, 미라 그리기 |
| 48 | 로제타석 | `relic-rosetta-v1.webp` | 모서리가 깨진 돌판 | 짙은 회색 돌. 새긴 글이 세 층이고 위층이 가장 좁다. 맨 위는 그림 같은 상형 문자, 가운데는 흘려 쓴 글자, 아래는 그리스 글자다. 작은 점과 가는 줄로 차이만 나타낸다 | 반듯한 네모로 그리기, 읽을 수 있는 글자 넣기 |
| 49 | 밀로의 비너스 | `relic-venus-v1.webp` | 머리를 묶은 대리석 얼굴과 어깨 | 물결치는 머리를 뒤로 묶고 머리띠를 했다. 두 팔이 없으니 어깨에서 끊긴 자리가 보이게 | 온몸 그리기(가슴 위에서 자른다), 팔을 그려 넣기, 눈동자 칠하기 |
| 50 | 병마용 | `relic-terracotta-v1.webp` | 상투를 튼 흙빛 병사 | 회갈색 흙. 상투는 머리 한쪽으로 치우쳐 있다. 네모난 조각을 이은 갑옷에 둥근 징이 박혀 있다. 가슴 위만 | 투구나 서양 기사 갑옷, 번쩍이는 쇠 |
| 51 | 백제금동대향로 | `relic-censer-v1.webp` | 날개 편 봉황이 선 길쭉한 향로 | 금빛. 위에서부터 봉황, 산봉우리가 겹친 뚜껑, 연꽃잎 몸통, 고개를 들어 받치는 용 한 마리 | 손잡이 달린 솥, 세 발 솥, 주전자 모양 |
| 52 | 네페르티티 흉상 | `relic-nefertiti-v1.webp` | 위가 평평한 높은 파란 관과 긴 목 | 옆모습이나 살짝 돌린 얼굴. 관에는 색 띠가 둘려 있고, 이마의 코브라는 부러진 자리만 남았다. 색색의 넓은 목걸이. 조각상의 왼쪽 눈에는 눈동자가 없다 | 머리카락 그리기, 투탕카멘의 줄무늬 두건 씌우기 |
| 53 | 천마총 금관 | `relic-silla-crown-v1.webp` | 나뭇가지처럼 솟은 금빛 세움 장식 | '날 출(出)' 모양이 네 층 겹친 장식 세 개, 뒤에 사슴뿔 모양 두 개. 초록 곱은옥과 둥근 금 조각이 달려 있다 | 둥근 서양 왕관. 이미 있는 43번 "나폴레옹의 왕관"과 확실히 달라야 한다 |

박물관 사진을 그대로 쓰거나 따라 베끼지 말고 새로 그린다. 작품은 오래되었어도 사진에는 이용 조건이 따로 있을 수 있고, 이 저장소는 공개다.

## 3. 그림을 만들 때 쓸 문장

`[작품]` 자리에 위 표의 "먼저 보일 모양"과 "꼭 맞출 것"을 넣고, "하지 말 것"을 끝에 붙인다.

```
정사각형 게임 아이템 그림. 한가운데에 [작품]을 하나만 크게 그린다.
굵고 어두운 테두리선, 또렷한 명암, 약한 윤기가 있는 손그림 느낌의 게임 아이콘.
바탕은 작품 뒤가 보라색 #5a4390이고 가장자리로 갈수록 짙은 남색 #171029이다.
네 모서리까지 꽉 채워 칠한다. 24픽셀로 줄여도 무엇인지 알 수 있어야 한다.
글자, 금색 테두리, 둥근 모서리, 투명한 곳, 반짝이는 넣지 않는다.
```

## 4. 게임에 잇기

2027-01-02에 게임 복사본에서 임시 그림으로 연습했고, 가방, 오른쪽 창, 머리 위, 도감, 특별전, 퀴즈 보상에 모두 나왔다.

1. 그림을 `games/mitochess/sprites/`에 넣는다.
2. `games/mitochess/size.css` **맨 끝**에 붙인다. 몇 장만 되었으면 그 줄만 넣는다. 나머지는 지금처럼 글자로 나온다.

```css
/* Pictures of the ten revived masterpieces (items 44-53). */
.workIcon.wi44::before{background-image:url(sprites/relic-nike-v1.webp),var(--tile)}
.workIcon.wi45::before{background-image:url(sprites/relic-laocoon-v1.webp),var(--tile)}
.workIcon.wi46::before{background-image:url(sprites/relic-lascaux-v1.webp),var(--tile)}
.workIcon.wi47::before{background-image:url(sprites/relic-tutankhamun-v1.webp),var(--tile)}
.workIcon.wi48::before{background-image:url(sprites/relic-rosetta-v1.webp),var(--tile)}
.workIcon.wi49::before{background-image:url(sprites/relic-venus-v1.webp),var(--tile)}
.workIcon.wi50::before{background-image:url(sprites/relic-terracotta-v1.webp),var(--tile)}
.workIcon.wi51::before{background-image:url(sprites/relic-censer-v1.webp),var(--tile)}
.workIcon.wi52::before{background-image:url(sprites/relic-nefertiti-v1.webp),var(--tile)}
.workIcon.wi53::before{background-image:url(sprites/relic-silla-crown-v1.webp),var(--tile)}
.workIcon.relic::before{box-shadow:inset 0 0 0 max(1px,.07em) #f3cb6c}
```

   뒤의 `,var(--tile)`는 지우지 않는다. 그림이 늦게 뜨거나 열리지 않을 때 글자가 대신 보인다. 마지막 줄은 금색 테두리다.

3. `index.html`에서 `size.css?v=` 숫자를 지금보다 1 올린다.
4. 검사한다. 파일 이름이 틀리거나 줄의 모양이 다르면 `check.mjs`가 알려 준다.

```bash
node mito-server/prepare.mjs
```
```bash
node mito-server/tools/check.mjs
```
```bash
node mito-server/tools/ui.cjs /tmp
```

5. 그림 10장, `size.css`, `index.html`만 커밋해 `main`에 올린다. 시작할 때와 올리기 직전에 `git fetch origin main`을 하고, 새 커밋이 있으면 합친다. 강제로 올리지 않는다.

`board.js`, `artists.js`, `sprites/studio-v2.webp`는 고치지 않는다. 나중에 그림을 바꿀 때는 같은 이름에 덮어쓰지 말고 `-v2`로 새 이름을 쓴다(그림 파일은 기기에 1년 동안 저장된다).

## 5. 올리기 전에 눈으로 볼 것

- 열 장을 24픽셀로 줄여 한 줄로 늘어놓았을 때 무엇인지 알아볼 수 있는가
- 금빛인 세 장(47 가면, 51 향로, 53 금관)이 서로 다르게 보이는가
- 53 금관이 43 "나폴레옹의 왕관"과 다르게 보이는가
- 흰 대리석 세 장(44, 45, 49)이 서로 다르게 보이는가
- 열 장의 바탕색이 같은가

## 6. 작품 모습의 자료

2027-01-02에 검색 결과로 확인했고, 원문 전체를 열어 본 것은 아니다.

| 작품 | 자료 |
|---|---|
| 니케 | [루브르 박물관](https://collections.louvre.fr/en/ark:/53355/cl010252531) |
| 라오콘 | [위키백과(영어)](https://en.wikipedia.org/wiki/Laoco%C3%B6n_and_His_Sons) |
| 라스코 | [World History Encyclopedia](https://www.worldhistory.org/Lascaux_Cave/), [위키백과(영어)](https://en.wikipedia.org/wiki/Lascaux) |
| 투탕카멘 | [위키백과(영어)](https://en.wikipedia.org/wiki/Mask_of_Tutankhamun) |
| 로제타석 | [영국박물관](https://www.britishmuseum.org/collection/object/Y_EA24) |
| 비너스 | [위키백과(영어)](https://en.wikipedia.org/wiki/Venus_de_Milo) |
| 병마용 | [칸 아카데미](https://www.khanacademy.org/humanities/ap-art-history/south-east-se-asia/china-art/a/terracotta-warriors-from-the-mausoleum-of-the-first-qin-emperor-of-china), [LibreTexts](https://human.libretexts.org/Courses/Arkansas_State_University-Beebe/ARHS10003_Fine_Arts-Visual/05:_Appendix/5.02:_Understanding_Art_-_Supporting_Images/5.2.02:_Terracotta_Warriors) |
| 백제금동대향로 | [한국민족문화대백과](https://encykorea.aks.ac.kr/Article/E0024394) |
| 네페르티티 | [위키백과(영어)](https://en.wikipedia.org/wiki/Nefertiti_Bust) |
| 천마총 금관 | [한국민족문화대백과](https://encykorea.aks.ac.kr/Article/E0055858) |
