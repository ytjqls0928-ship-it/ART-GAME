(() => {
  const rounds = [
    {
      title: '축제 방송실', word: '축제', mark: '✦', markName: '별',
      brief: '친구들이 복도 끝에서 한눈에 알아볼 수 있는 축제 포스터를 부탁했어요.',
      clue: '멀리서 지나가는 친구에게 가장 먼저 보여야 하는 것은?',
      answers: ['장식의 개수', '행사 제목', '만든 사람의 이름'], correct: 1,
      reason: '누가 어디서 볼지 생각하면 무엇을 강조할지 정하기 쉬워요.',
      checks: [
        { text: '제목을 화면 중앙에 배치해 시선을 모으세요.', test: board => board[4] === 'title' },
        { text: '제목 주변에 장식을 1~3개 배치해 여백을 남기세요.', test: board => countMarks(board) >= 1 && countMarks(board) <= 3 }
      ],
      review: '친구가 제목을 빨리 읽게 하려면 어떤 선택이 도움이 될까요?',
      readings: ['제목을 가운데에 두고 주변에 여백을 둔다.', '모든 칸을 같은 크기의 장식으로 채운다.'], interpretation: 0,
      takeaway: '중앙 배치와 여백은 제목을 주변 요소와 구분해 줘요.'
    },
    {
      title: '물 절약 캠페인', word: '물 절약', mark: '●', markName: '물방울',
      brief: '과학실 앞에 붙일 물 절약 포스터예요. 물방울과 시원한 색으로 주제를 전달해 보세요.',
      clue: '이 의뢰에서 색과 형태를 고를 기준은 무엇일까요?',
      answers: ['내가 최근에 산 옷의 색', '주제와 어울리는 연상', '가장 복잡한 장식'], correct: 1,
      reason: '색과 형태는 보는 사람이 주제를 연상하도록 도와줘요.',
      checks: [
        { text: '제목은 위쪽 줄에 한 번만 배치하세요.', test: board => board.slice(0, 3).includes('title') && board.filter(tile => tile === 'title').length === 1 },
        { text: '파랑 물방울을 2개 이상 넣어 색의 반복을 만들어 보세요.', test: board => board.filter(tile => tile === 'blue').length >= 2 }
      ],
      review: '여러 번 등장하는 파랑 물방울은 무엇을 전달할까요?',
      readings: ['물과 연결되는 단서를 반복해 주제를 알아보기 쉽게 한다.', '색이 반복되면 모든 관람객이 똑같은 감정을 느낀다.'], interpretation: 0,
      takeaway: '같은 색과 모양을 반복하면 요소들이 서로 관련 있어 보이고 주제가 드러나요.'
    },
    {
      title: '야간 전시 초대장', word: '야간 전시', mark: '◆', markName: '마름모',
      brief: '어두운 갤러리 입구에 야간 전시 초대장을 붙여요. 양옆 장식에 균형을 주고, 제목 주변은 비워 두세요.',
      clue: '양옆을 균형 있게 보이게 할 방법은?',
      answers: ['장식을 모두 왼쪽에 몰아넣는다.', '양쪽에 서로 다른 크기의 제목을 겹친다.', '중심선을 기준으로 같은 요소를 마주 보게 한다.'], correct: 2,
      reason: '중심선을 기준으로 같은 요소를 배치하면 좌우 대칭이 생겨요.',
      checks: [
        { text: '제목을 중앙에 두고 제목 바로 위나 아래 한 칸 이상을 비우세요.', test: board => board[4] === 'title' && (!board[1] || !board[7]) },
        { text: '같은 색 마름모를 한 줄의 왼쪽 끝과 오른쪽 끝에 배치하세요.', test: board => [0, 3, 6].some(i => ['blue', 'orange'].includes(board[i]) && board[i] === board[i + 2]) }
      ],
      review: '서로 마주 보는 같은 색 장식은 어떤 효과를 줄까요?',
      readings: ['장식의 위치가 달라도 항상 비대칭이 된다.', '중심축 양쪽의 무게가 비슷한 느낌을 준다.'], interpretation: 1,
      takeaway: '좌우 대칭은 중심을 또렷하게 보이게 하고 안정감을 줄 수 있어요.'
    }
  ];
  const colors = { blue: '#245ed0', orange: '#bc4d24' };
  const dialog = document.querySelector('#mission');
  const content = document.querySelector('#mission-body');
  let roundIndex = 0;
  let results = [];

  function countMarks(board) {
    return board.filter(tile => tile in colors).length;
  }

  function button(parent, label, handler, className) {
    const item = document.createElement('button');
    item.type = 'button';
    item.textContent = label;
    if (className) item.className = className;
    item.addEventListener('click', handler);
    parent.append(item);
    return item;
  }

  function screen(round, role, html) {
    content.innerHTML = `
      <p class="mission-round">라운드 ${roundIndex + 1} / ${rounds.length} · ${role}</p>
      <h3 tabindex="-1">${round.title}</h3>
      <p class="mission-brief">${round.brief}</p>${html}`;
    if (dialog.open) content.querySelector('h3').focus();
  }

  function choiceRound(round, role, question, options, correct, explanation, next) {
    screen(round, role, `<p>${question}</p><div class="mission-choices"></div><p class="feedback" role="status"></p><div class="mission-actions"></div>`);
    const choices = content.querySelector('.mission-choices');
    options.forEach((option, index) => {
      button(choices, option, () => {
        const correctChoice = index === correct;
        for (const optionButton of choices.children) optionButton.disabled = true;
        content.querySelector('.feedback').textContent = `${correctChoice ? '좋아요.' : '다른 선택도 살펴봐요.'} ${explanation}`;
        button(content.querySelector('.mission-actions'), role === '의뢰 분석' ? '포스터 제작' : '라운드 결과', () => next(correctChoice), 'primary').focus();
      });
    });
  }

  function design(round, observed) {
    const board = Array(9).fill('');
    let selected = 'title';
    screen(round, '디자이너', `
      <ul class="mission-result">${round.checks.map(check => `<li>${check.text}</li>`).join('')}</ul>
      <div class="poster-editor">
        <div class="mission-canvas" role="group" aria-label="포스터 작업판"></div>
        <div class="editor-tools">
          <p class="mission-hint">도구를 고른 뒤 원하는 칸을 누르세요.</p>
          <div class="controls palette" role="group" aria-label="포스터 도구"></div>
          <button type="button" class="primary review-board">의뢰 조건 확인</button>
        </div>
      </div>
      <p class="feedback" role="status"></p>
      <div class="mission-actions"></div>`);
    const canvas = content.querySelector('.mission-canvas');
    const palette = content.querySelector('.palette');
    const feedback = content.querySelector('.feedback');
    const actions = content.querySelector('.mission-actions');
    const tools = { title: '제목', blue: `파랑 ${round.markName}`, orange: `주황 ${round.markName}`, '': '지우개' };
    const toolButtons = Object.entries(tools).map(([token, label]) => {
      const tool = button(palette, label, () => {
        selected = token;
        toolButtons.forEach(([value, control]) => control.setAttribute('aria-pressed', String(value === token)));
      });
      tool.setAttribute('aria-pressed', String(token === selected));
      return [token, tool];
    });
    const cells = board.map((_, index) => {
      const cell = button(canvas, '', () => {
        board[index] = selected;
        renderCell(cell, index);
        feedback.textContent = '';
        actions.replaceChildren();
      }, 'mission-cell');
      renderCell(cell, index);
      return cell;
    });

    function renderCell(cell, index) {
      const token = board[index];
      const tile = document.createElement('span');
      tile.setAttribute('aria-hidden', 'true');
      tile.textContent = token === 'title' ? round.word : token ? round.mark : '';
      if (token === 'title') tile.className = 'tile-text';
      if (token in colors) tile.style.setProperty('--tile-color', colors[token]);
      cell.replaceChildren(tile);
      cell.setAttribute('aria-label', `${Math.floor(index / 3) + 1}행 ${index % 3 + 1}열: ${token ? tools[token] : '빈 칸'}`);
    }

    content.querySelector('.review-board').addEventListener('click', () => {
      const completed = round.checks.filter(check => check.test(board));
      const missing = round.checks.filter(check => !completed.includes(check));
      feedback.textContent = missing.length ? `충족 ${completed.length}/2 · 수정할 조건: ${missing.map(check => check.text).join(' ')}` : '의뢰 조건 2개를 모두 충족했어요.';
      actions.replaceChildren();
      if (!missing.length) {
        button(actions, '감상 라운드', () => interpret(round, observed, board), 'primary').focus();
      }
    });
  }

  function interpret(round, observed, board) {
    choiceRound(round, '감상자', round.review, round.readings, round.interpretation, round.takeaway, interpreted => {
      results.push({ observed, interpreted });
      screen(round, '완료', `
        <ul class="mission-result"><li>의뢰 분석 · ${observed ? '정답' : '해설 확인'}</li>
        <li>포스터 제작 · 조건 2개 충족</li><li>감상 · ${interpreted ? '정답' : '해설 확인'}</li></ul>
        <div class="mission-actions"></div>`);
      button(content.querySelector('.mission-actions'), roundIndex + 1 < rounds.length ? '다음 라운드' : '전체 결과', () => {
        roundIndex += 1;
        if (roundIndex < rounds.length) beginRound();
        else summary();
      }, 'primary');
    });
    const preview = document.createElement('div');
    preview.className = 'mission-canvas mission-preview';
    preview.setAttribute('role', 'img');
    const placements = board.flatMap((token, index) => token
      ? [`${Math.floor(index / 3) + 1}행 ${index % 3 + 1}열 ${token === 'title' ? round.word : `${token === 'blue' ? '파랑' : '주황'} ${round.markName}`}`]
      : []);
    preview.setAttribute('aria-label', `내 포스터 · ${placements.join(', ')}`);
    for (const token of board) {
      const cell = document.createElement('div');
      cell.className = 'mission-cell';
      const tile = document.createElement('span');
      tile.textContent = token === 'title' ? round.word : token ? round.mark : '';
      if (token === 'title') tile.className = 'tile-text';
      if (token in colors) tile.style.setProperty('--tile-color', colors[token]);
      cell.append(tile);
      preview.append(cell);
    }
    content.querySelector('.mission-brief').after(preview);
  }

  function beginRound() {
    const round = rounds[roundIndex];
    choiceRound(round, '의뢰 분석', round.clue, round.answers, round.correct, round.reason, observed => design(round, observed));
  }

  function summary() {
    const observed = results.filter(result => result.observed).length;
    const interpreted = results.filter(result => result.interpreted).length;
    content.innerHTML = `<h3 tabindex="-1">포스터 3개 완성!</h3>
      <ul class="mission-result"><li>의뢰 분석 정답 ${observed} / 3</li><li>제작 조건 충족 ${results.length * 2} / 6</li><li>감상 정답 ${interpreted} / 3</li></ul>
      <p>친구의 포스터를 보고 가장 눈에 띈 요소와 그 이유를 이야기해 보세요.</p>
      <div class="mission-actions"></div>`;
    content.querySelector('h3').focus();
    button(content.querySelector('.mission-actions'), '처음부터 다시 하기', start, 'primary');
  }

  function start() {
    roundIndex = 0;
    results = [];
    beginRound();
    if (!dialog.open) dialog.showModal();
  }

  document.querySelector('#start-mission').addEventListener('click', start);

  const mascot = document.querySelector('#mascot');
  const ghost = mascot.querySelector('.mascot-ghost');
  const line = document.querySelector('#mascot-line');
  const dialogues = [
    '조용히해라 죽고싶냐?',
    '으스스한 그림자가 보이냐? 그건 내가 만든 거다.',
    '불 좀 꺼 봐. 어둠에서 더 잘 보이는 색도 있거든.',
    '옆으로 돌아가 봐. 그림자 뒤에 내가 숨어 있다.',
    '붓이 저절로 움직이면 나인 줄 알아.',
    '검정만 쓰는 줄 알았지? 오늘은 보라색이다.',
    '이 전시실은 자정 이후에 내가 지킨다.'
  ];
  let nextDialogue = 0;
  let hideLine;
  mascot.addEventListener('click', () => {
    const dialogue = dialogues[nextDialogue];
    nextDialogue = (nextDialogue + 1) % dialogues.length;
    line.hidden = false;
    line.textContent = dialogue;
    mascot.setAttribute('aria-expanded', 'true');
    for (const animation of ghost.getAnimations()) animation.currentTime = 0;
    clearTimeout(hideLine);
    hideLine = setTimeout(() => {
      line.hidden = true;
      mascot.setAttribute('aria-expanded', 'false');
    }, 4200);
    if ('speechSynthesis' in window && 'SpeechSynthesisUtterance' in window) {
      window.speechSynthesis.cancel();
      const voice = new SpeechSynthesisUtterance(dialogue);
      voice.lang = 'ko-KR';
      voice.pitch = 0.65;
      voice.rate = 0.85;
      window.speechSynthesis.speak(voice);
    }
  });
})();
