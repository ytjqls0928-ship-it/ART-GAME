const lessons = [
  { id: 'color', title: '색의 실험', summary: '빛의 색을 섞으면 어떤 색이 될까요?', intro: '빨강, 초록, 파랑은 빛의 삼원색이에요. 색을 두 개 이상 선택해 빛을 섞어 보세요.' },
  { id: 'shape', title: '형태의 발견', summary: '기본 도형을 조합해 새로운 모양을 만들어요.', intro: '원은 부드러운 느낌을 주고, 삼각형은 뾰족한 방향을 만들어요. 도형을 차례로 놓아 나만의 패턴을 만들어 보세요.' },
  { id: 'layout', title: '구도의 기술', summary: '화면 속 위치를 바꾸며 균형을 살펴봐요.', intro: '같은 모양도 어디에 놓느냐에 따라 시선의 흐름이 달라져요. 세 가지 배치를 비교해 보세요.' }
];
const questions = [
  { prompt: '빨간 빛과 초록 빛을 섞으면 어떤 색이 될까요?', choices: ['노랑', '파랑', '보라'], correct: 0, note: '빨간 빛과 초록 빛을 합치면 노란 빛이 돼요.' },
  { prompt: '세 꼭짓점이 있는 도형은 무엇일까요?', choices: ['원', '사각형', '삼각형'], correct: 2, note: '삼각형은 세 변과 세 꼭짓점이 있어요.' },
  { prompt: '좌우가 거울처럼 배치된 구도를 무엇이라고 할까요?', choices: ['비대칭', '대칭', '무작위'], correct: 1, note: '기준선을 사이에 두고 거울처럼 놓이면 대칭이에요.' }
];
const cards = document.querySelector('#cards');
const search = document.querySelector('#search');
const empty = document.querySelector('#empty');
const dialog = document.querySelector('#activity');
const title = document.querySelector('#activity-title');
const body = document.querySelector('#activity-body');

function renderCards() {
  const query = search.value.trim().toLowerCase();
  const results = lessons.filter(lesson => (lesson.title + lesson.summary + lesson.intro).toLowerCase().includes(query));
  cards.innerHTML = results.map(lesson => `
    <article class="card">
      <div class="card-art art-${lesson.id}" aria-hidden="true"><i></i></div>
      <div class="card-copy">
        <h3>${lesson.title}</h3><p>${lesson.summary}</p>
        <button type="button" data-lesson="${lesson.id}" aria-label="${lesson.title} 수업 열기">수업 열기 ↗</button>
      </div>
    </article>
  `).join('');
  empty.hidden = results.length > 0;
}

function addButton(container, label, onClick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.addEventListener('click', onClick);
  container.append(button);
  return button;
}

function showColor(controls, sample, feedback) {
  const names = ['검정', '빨강', '초록', '노랑', '파랑', '마젠타', '시안', '하양'];
  const colors = ['#111', '#f00', '#0f0', '#ff0', '#00f', '#f0f', '#0ff', '#fff'];
  let mix = 0;
  function update() {
    sample.style.background = colors[mix];
    feedback.textContent = mix ? `섞은 빛 · ${names[mix]}` : '빛을 선택해 보세요.';
  }
  ['빨간 빛', '초록 빛', '파란 빛'].forEach((label, index) => {
    const flag = 1 << index;
    const button = addButton(controls, label, () => {
      mix ^= flag;
      button.setAttribute('aria-pressed', String(Boolean(mix & flag)));
      update();
    });
    button.setAttribute('aria-pressed', 'false');
  });
  update();
}

function showShapes(controls, sample, feedback) {
  sample.classList.add('studio');
  const limit = 24;
  const shapeButtons = [['원', 'circle'], ['사각형', 'square-tile'], ['삼각형', 'triangle']].map(([label, kind]) =>
    addButton(controls, label, () => {
      const tile = document.createElement('i');
      tile.className = kind;
      sample.append(tile);
      const count = sample.childElementCount;
      feedback.textContent = count === limit ? '도형을 24개 놓았어요. 지우고 새 패턴을 만들 수 있어요.' : `${label} 추가 · 도형 ${count}개`;
      shapeButtons.forEach(button => { button.disabled = count === limit; });
    })
  );
  addButton(controls, '모두 지우기', () => {
    sample.replaceChildren();
    shapeButtons.forEach(button => { button.disabled = false; });
    feedback.textContent = '작업판을 비웠어요.';
  });
}

function showLayout(controls, sample, feedback) {
  sample.classList.add('studio');
  sample.innerHTML = '<i class="circle"></i><i></i><i class="circle"></i>';
  const placements = [
    ['가운데', 'center', '화면 중앙에 시선이 모여요.'],
    ['왼쪽', 'flex-start', '모양이 모인 왼쪽에 시선이 먼저 가요.'],
    ['고르게', 'space-evenly', '사이 간격이 고르면 시선이 화면 전체로 퍼져요.']
  ];
  const buttons = [];
  function select(index) {
    sample.style.justifyContent = placements[index][1];
    feedback.textContent = placements[index][2];
    buttons.forEach((button, position) => button.setAttribute('aria-pressed', String(position === index)));
  }
  placements.forEach(([label], index) => buttons.push(addButton(controls, label, () => select(index))));
  select(0);
}

function openLesson(id) {
  const lesson = lessons.find(item => item.id === id);
  title.textContent = lesson.title;
  body.innerHTML = `<p>${lesson.intro}</p><div class="sample" aria-hidden="true"></div><div class="controls"></div><p class="feedback" role="status"></p>`;
  const sample = body.querySelector('.sample');
  const controls = body.querySelector('.controls');
  const feedback = body.querySelector('.feedback');
  const activities = { color: showColor, shape: showShapes, layout: showLayout };
  activities[id](controls, sample, feedback);
  dialog.showModal();
}

function openQuiz() {
  title.textContent = '미술 퀴즈';
  let index = 0;
  let score = 0;
  function renderQuestion() {
    if (index === questions.length) {
      body.innerHTML = `<p role="status">총 ${questions.length}문제 중 ${score}문제를 맞혔어요.</p><div class="controls"></div>`;
      addButton(body.querySelector('.controls'), '다시 풀기', () => {
        index = 0;
        score = 0;
        renderQuestion();
      }).focus();
      return;
    }
    const question = questions[index];
    body.innerHTML = `<p tabindex="-1">${index + 1} / ${questions.length} · ${question.prompt}</p><div class="controls"></div><p class="feedback" role="status"></p><div class="controls next"></div>`;
    const options = body.querySelector('.controls');
    question.choices.forEach((choice, choiceIndex) => {
      addButton(options, choice, () => {
        const correct = choiceIndex === question.correct;
        if (correct) score += 1;
        for (const option of options.children) option.disabled = true;
        body.querySelector('.feedback').textContent = `${correct ? '정답이에요!' : '정답은 ' + question.choices[question.correct] + '이에요.'} ${question.note}`;
        addButton(body.querySelector('.next'), index + 1 === questions.length ? '결과 보기' : '다음 문제', () => {
          index += 1;
          renderQuestion();
        }).focus();
      });
    });
    if (dialog.open) body.querySelector('p').focus();
  }
  renderQuestion();
  dialog.showModal();
}

search.addEventListener('input', renderCards);
document.addEventListener('click', event => {
  const lesson = event.target.closest('button[data-lesson]');
  if (lesson) openLesson(lesson.dataset.lesson);
  if (event.target.closest('button[data-quiz]')) openQuiz();
});
renderCards();
