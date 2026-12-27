# 미토체스 그래픽 작업 안내 (GPT용)

이 저장소는 두 도구가 나눠서 고친다. **그래픽은 GPT, 구조와 코딩은 Claude Code**가 맡는다. 게임 전체 설명과 사용자 규칙은 `CLAUDE.md`에 있다.

## 맡은 범위
- `games/mitochess/sprites/`의 화가 그림
- `games/mitochess/size.css`의 `.sculptor.*`, `.paintCast*`, `.renaissanceFx*`처럼 화가 그림과 공격 효과에 쓰는 부분
- `games/mitochess/board.js`의 `figures`, `art`, `renaissanceEffect`, `rangedEffect`, `figureStrike`, 전투의 `effect(from,to)`

다음은 사용자가 따로 요청하지 않으면 고치지 않는다: `artists.js`, `match.js`, `combat.js`, `stock.js`, `mito-server/`, 상점·랭크·관전·참가자 목록 화면. 공격력, 체력, 공격 속도 같은 전투 수치도 바꾸지 않는다.

## 지킬 것
1. 시작할 때와 푸시 직전에 `main`의 최신 내용을 받는다. 강제 푸시는 하지 않는다. 충돌하면 양쪽 내용을 모두 남긴다.
2. `board.js`나 `size.css`를 고치면 `games/mitochess/index.html`의 해당 `?v=` 숫자를 지금 `main`보다 1 크게 올린다.
3. 그림을 바꿀 때는 같은 이름에 덮어쓰지 말고 `-v2`, `-v3`처럼 새 이름을 쓴다. 학생 기기에 1년 동안 저장되기 때문이다.
4. "효과 간소화"를 켜거나 기기에서 움직임 줄이기를 쓰면 새 효과가 나오지 않게 한다.
5. 화가 번호와 이름의 순서는 바꾸지 않는다.
6. 화가 한 명이나 한 묶음마다 커밋을 나눈다.
7. 이 저장소는 공개다. 학생 정보와 비밀번호를 적지 않는다.

## 올리기 전 검사
```bash
node mito-server/prepare.mjs
node mito-server/tools/check.mjs
node mito-server/tools/ui.cjs /tmp
```
`check.mjs`는 마지막 줄이 OK, `ui.cjs`는 오류 없이 끝나야 한다(`ui.cjs`는 Playwright가 필요하다).
