import * as THREE from './vendor/three.module.min.js';

const worlds = {
  observe: {
    code: '[9미01-01] 미적 체험', title: '비 온 뒤의 골목',
    task: '골목을 걸으며 두 장소에 남은 빛의 단서를 찾아 기록하세요.',
    fog: 0x171b3c, floor: 0x242842, accent: 0x63deff,
    spots: [
      { x: -3.5, z: 0, name: '물웅덩이', clue: '물웅덩이에 가로등의 빛이 길게 비쳐요. 작은 표면도 골목의 밝기를 바꿔요.' },
      { x: 3.5, z: -4, name: '빛나는 창문', clue: '창문의 노란빛이 주변의 푸른빛과 대비돼 눈에 띄어요.' }
    ],
    question: '두 곳을 본 뒤, 골목의 인상을 바꾼 단서는 무엇이었나요?',
    options: ['물에 반사된 빛과 창문의 색 대비', '골목 어디에서나 같은 빛과 색'],
    correct: 0,
    explanation: '물의 반사와 창문의 따뜻한 색이 서로 다른 곳으로 눈길을 이끌어요.'
  },
  create: {
    code: '[9미02-02] 표현', title: '빛과 형태의 무대',
    task: '받침대의 도형을 바꾸며 배치를 비교하세요. 가운데 원뿔과 같은 모양의 양옆 작품으로 균형을 만드세요.',
    fog: 0x261833, floor: 0x39253c, accent: 0xffb472,
    spots: [
      { x: -3.6, z: -2, name: '왼쪽 받침대' },
      { x: 0, z: -3.4, name: '가운데 받침대' },
      { x: 3.6, z: -2, name: '오른쪽 받침대' }
    ],
    question: '무대의 균형을 잡는 데 어떤 변화가 도움이 되었나요?',
    options: ['가운데에 원뿔을 두고 서로 다른 도형을 한쪽에 모으기', '가운데 원뿔을 중심으로 양옆 모양을 맞추기'],
    correct: 1,
    explanation: '양옆이 중심을 기준으로 비슷하면 한쪽에만 무게가 쏠려 보이지 않아요.'
  },
  interpret: {
    code: '[9미03-03] 감상', title: '두 시선의 전시실',
    task: '같은 설치작품을 정면과 옆에서 보고, 두 시점의 인상을 비교하세요.',
    fog: 0x211b40, floor: 0x302653, accent: 0xcab1ff,
    spots: [
      { x: 0, z: 1, name: '정면 감상 지점', clue: '정면에서 보면 가운데 기둥을 중심으로 양옆이 대칭을 이뤄요.' },
      { x: 6, z: -5.2, name: '옆면 감상 지점', clue: '옆면에서는 기둥들이 앞뒤로 벌어져 계단처럼 깊어 보여요.' }
    ],
    question: '전시 제목은 「서로 다른 자리」예요. 어떤 감상이 두 시점을 모두 설명할까요?',
    options: ['보는 위치가 달라도 기둥 사이의 간격은 언제나 같게 보인다.', '한 자리에서는 균형이, 다른 자리에서는 기둥 사이의 깊이가 두드러진다.'],
    correct: 1,
    explanation: '같은 작품도 어느 자리에 서서 보느냐에 따라 다른 특징을 발견할 수 있어요.'
  }
};
const dialog = document.querySelector('#gallery');
const canvas = document.querySelector('#gallery-canvas');
const help = dialog.querySelector('.gallery-help');
const controls = dialog.querySelector('.gallery-controls');
const nearLabel = document.querySelector('#gallery-near');
const task = document.querySelector('#gallery-task');
const actions = document.querySelector('#gallery-actions');
const feedback = document.querySelector('#gallery-feedback');
const movement = { KeyW: 'forward', ArrowUp: 'forward', KeyS: 'backward', ArrowDown: 'backward', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right' };
const pieceLabels = ['정육면체', '구', '원뿔'];
const heldKeys = new Set();
const heldPointers = new Map();
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let renderer;
let state;
let frame;
let viewDrag;

function addButton(label, action, primary = false) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  if (primary) button.dataset.primary = '';
  button.addEventListener('click', action);
  actions.append(button);
  return button;
}

function mesh(geometry, color, x, y, z, options = {}) {
  const model = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, ...options }));
  model.position.set(x, y, z);
  return model;
}

function box(w, h, d, color, x, y, z, options) {
  return mesh(new THREE.BoxGeometry(w, h, d), color, x, y, z, options);
}

function marker(spot, color, order) {
  const model = new THREE.Group();
  model.add(mesh(new THREE.RingGeometry(0.64, 0.74, 40), color, spot.x, 0.025, spot.z, { emissive: color, emissiveIntensity: 0.45 }));
  model.children[0].rotation.x = -Math.PI / 2;
  const badge = document.createElement('canvas');
  badge.width = badge.height = 128;
  const ctx = badge.getContext('2d');
  ctx.fillStyle = '#181626';
  ctx.beginPath();
  ctx.arc(64, 64, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff1b5';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.font = 'bold 60px system-ui';
  ctx.fillStyle = '#fff1b5';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(order), 64, 65);
  const texture = new THREE.CanvasTexture(badge);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture }));
  sprite.position.set(spot.x, 2.05, spot.z);
  sprite.scale.set(0.64, 0.64, 1);
  model.add(sprite);
  return model;
}

function stageScene(type, world) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(world.fog);
  scene.fog = new THREE.Fog(world.fog, 14, 32);
  scene.add(new THREE.HemisphereLight(0xe0d9ff, 0x666099, 2.1));
  const mainLight = new THREE.DirectionalLight(world.accent, 2.5);
  mainLight.position.set(-6, 12, 4);
  scene.add(mainLight);
  scene.add(box(22, 0.2, 24, world.floor, 0, -0.12, -1));
  const grid = new THREE.GridHelper(22, 22, world.accent, 0x625d80);
  grid.position.y = 0;
  grid.material.transparent = true;
  grid.material.opacity = 0.26;
  scene.add(grid);
  scene.add(box(22, 8, 0.3, world.floor, 0, 4, -12));
  for (let x = -10; x <= 10; x += 4) {
    scene.add(box(1.2, 6, 0.55, 0x2a243e, x, 3, -11.5));
    scene.add(box(0.08, 3, 0.08, world.accent, x, 3, -11.15, { emissive: world.accent, emissiveIntensity: 0.7 }));
  }
  const pieces = [];
  if (type === 'observe') {
    const water = mesh(new THREE.CircleGeometry(1.2, 48), 0x477bb9, -3.5, 0.035, -0.85, { emissive: 0x294282, emissiveIntensity: 0.6 });
    water.rotation.x = -Math.PI / 2;
    water.scale.y = 0.72;
    scene.add(water, box(0.14, 3.8, 0.14, 0x77799c, -3.5, 1.9, -2.05));
    scene.add(box(0.7, 0.14, 0.42, 0xffe6ae, -3.5, 3.75, -1.87, { emissive: 0xfac078, emissiveIntensity: 1 }));
    for (let i = 0; i < 4; i += 1) {
      scene.add(box(0.17 + i * 0.12, 0.012, 0.22, 0xffcf84, -3.5, 0.04, -1.25 + i * 0.25, { emissive: 0xe9a153, emissiveIntensity: 0.9 }));
    }
    scene.add(box(3.4, 4.5, 1.35, 0x353d67, 3.5, 2.25, -6.5));
    scene.add(box(1.85, 1.9, 0.12, 0xffcb62, 3.5, 2.3, -5.76, { emissive: 0xf2a54d, emissiveIntensity: 0.92 }));
    scene.add(box(0.10, 1.9, 0.13, 0x3c3152, 3.5, 2.3, -5.68));
    scene.add(box(1.85, 0.10, 0.13, 0x3c3152, 3.5, 2.3, -5.68));
  }
  if (type === 'create') {
    world.spots.forEach(spot => {
      scene.add(box(2.1, 0.65, 2.1, 0x916689, spot.x, 0.33, spot.z - 1.2));
      scene.add(box(2.12, 0.05, 2.12, 0xffbe9a, spot.x, 0.68, spot.z - 1.2));
      const group = new THREE.Group();
      group.position.set(spot.x, 1.34, spot.z - 1.2);
      group.add(mesh(new THREE.BoxGeometry(1.04, 1.04, 1.04), 0x67dadd, 0, 0, 0));
      group.add(mesh(new THREE.SphereGeometry(0.66, 20, 16), 0xb59bff, 0, 0, 0));
      group.add(mesh(new THREE.ConeGeometry(0.66, 1.28, 26), 0xffc247, 0, 0, 0));
      pieces.push(group);
      scene.add(group);
    });
  }
  if (type === 'interpret') {
    scene.add(box(6.2, 0.34, 4, 0x524177, 0, 0.17, -5.3));
    const columns = [
      { x: -2, z: -5.1, h: 1.7 }, { x: -1, z: -6, h: 2.55 },
      { x: 0, z: -7, h: 3.45 }, { x: 1, z: -6, h: 2.55 }, { x: 2, z: -5.1, h: 1.7 }
    ];
    columns.forEach(({ x, z, h }, i) => {
      scene.add(box(0.56, h, 0.61, i === 2 ? 0xffcc76 : 0xad96f8, x, 0.34 + h / 2, z));
      scene.add(box(0.57, 0.045, 0.62, 0xffdab1, x, h + 0.36, z, { emissive: 0xe8ad76, emissiveIntensity: 0.3 }));
    });
  }
  world.spots.forEach((spot, index) => scene.add(marker(spot, world.accent, index + 1)));
  return { scene, pieces };
}

function updatePieces() {
  state.pieces.forEach((group, index) => {
    group.children.forEach((piece, shape) => { piece.visible = state.composition[index] === shape; });
  });
}

function closeWorld() {
  cancelAnimationFrame(frame);
  heldKeys.clear();
  heldPointers.clear();
  viewDrag = null;
  if (!state) return;
  state.scene.traverse(object => {
    object.geometry?.dispose();
    if (object.material) {
      object.material.map?.dispose();
      object.material.dispose();
    }
  });
  renderer?.renderLists.dispose();
  state = null;
}

function startWorld(type) {
  if (state) closeWorld();
  const world = worlds[type];
  document.querySelector('#gallery-title').textContent = world.title;
  document.querySelector('#gallery-code').textContent = world.code;
  task.textContent = world.task;
  actions.replaceChildren();
  feedback.textContent = '';
  canvas.hidden = false;
  canvas.parentElement.hidden = false;
  controls.hidden = false;
  help.hidden = false;
  nearLabel.hidden = true;
  if (!dialog.open) dialog.showModal();
  try {
    renderer ??= new THREE.WebGLRenderer({ canvas, antialias: true });
  } catch {
    canvas.parentElement.hidden = true;
    controls.hidden = true;
    help.hidden = true;
    feedback.textContent = '이 브라우저에서 3D 화면을 열 수 없어요. 포스터 미션을 플레이할 수 있어요.';
    addButton('포스터 미션 열기', () => {
      dialog.close();
      document.querySelector('#start-mission').click();
    }, true);
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  state = {
    type, world, ...stageScene(type, world),
    camera: new THREE.PerspectiveCamera(63, 1, 0.1, 55),
    x: 0, z: 6.5, yaw: 0, pitch: 0,
    visited: new Set(), composition: [0, 1, 2], attempts: 0,
    nearest: -1, phase: 'explore', previousFrame: null
  };
  updatePieces();
  renderActions();
  frame = requestAnimationFrame(draw);
}

function lookAtWork() {
  const target = state.type === 'interpret' ? { x: 0, z: -5.5 } : state.world.spots[state.nearest];
  const zOffset = state.type === 'interpret' ? 0 : -1.25;
  state.yaw = Math.atan2(state.x - target.x, state.z - target.z - zOffset);
  state.pitch = 0;
}

function approach(index) {
  const spot = state.world.spots[index];
  state.x = spot.x;
  state.z = spot.z;
  state.nearest = index;
  lookAtWork();
  renderActions();
  actions.querySelector('[data-primary]')?.focus();
}

function interact() {
  if (!state || state.phase !== 'explore' || state.nearest < 0) return;
  const index = state.nearest;
  const spot = state.world.spots[index];
  lookAtWork();
  if (state.type === 'create') {
    state.composition[index] = (state.composition[index] + 1) % pieceLabels.length;
    state.attempts += 1;
    updatePieces();
    feedback.textContent = `${spot.name}의 작품을 ${pieceLabels[state.composition[index]]}(으)로 바꿨어요.`;
  } else {
    state.visited.add(index);
    feedback.textContent = spot.clue;
    renderActions();
  }
}

function review() {
  if (state.type === 'create') {
    const [left, middle, right] = state.composition;
    if (middle !== 2 || left !== right || state.attempts < 2) {
      feedback.textContent = '가운데는 원뿔, 양옆은 같은 모양으로 맞춰 보세요. 도형을 두 번 이상 바꿔 배치의 차이를 살펴봐요.';
      return;
    }
    state.x = 0;
    state.z = 6.5;
    state.yaw = 0;
    state.pitch = 0;
  }
  state.phase = 'review';
  task.textContent = state.world.question;
  feedback.textContent = '';
  renderActions();
  actions.querySelector('button')?.focus();
}

function finish(correct) {
  state.phase = 'complete';
  task.textContent = '미션 완료';
  feedback.textContent = `${correct ? '좋아요.' : '이 관점도 살펴봐요.'} ${state.world.explanation}`;
  renderActions();
  actions.querySelector('textarea')?.focus();
}

function renderActions() {
  const focused = actions.contains(document.activeElement) ? document.activeElement.textContent : '';
  actions.replaceChildren();
  if (state.phase === 'review') {
    state.world.options.forEach((option, index) => addButton(option, () => finish(index === state.world.correct)));
    return;
  }
  if (state.phase === 'complete') {
    const reflection = document.createElement('label');
    reflection.className = 'gallery-reflection';
    reflection.textContent = '어떤 단서나 배치를 보고 그렇게 생각했나요?';
    const note = document.createElement('textarea');
    note.rows = 2;
    reflection.append(note);
    actions.append(reflection);
    addButton('다시 하기', () => {
      startWorld(state.type);
      dialog.querySelector('.dialog-top button').focus();
    });
    addButton('성취기준 목록으로', () => dialog.close(), true);
    return;
  }
  const closeSpot = state.world.spots[state.nearest];
  if (closeSpot) {
    const labels = { observe: '단서 기록', create: '도형 바꾸기', interpret: '이 위치에서 감상' };
    addButton(labels[state.type], interact, true);
  }
  state.world.spots.forEach((spot, index) => {
    if (index !== state.nearest) addButton(`이동 · ${spot.name}`, () => approach(index));
  });
  if (state.type === 'create' || state.visited.size === state.world.spots.length) {
    addButton(state.type === 'create' ? '배치 확인' : '두 지점 비교', review);
  }
  if (focused) [...actions.children].find(button => button.textContent === focused)?.focus();
}

function advance(activeDirections, delta) {
  const turn = Number(activeDirections.has('left')) - Number(activeDirections.has('right'));
  state.yaw += turn * 1.9 * delta;
  const pace = (Number(activeDirections.has('forward')) - Number(activeDirections.has('backward'))) * 3.8 * delta;
  state.x = THREE.MathUtils.clamp(state.x - Math.sin(state.yaw) * pace, -9.6, 9.6);
  state.z = THREE.MathUtils.clamp(state.z - Math.cos(state.yaw) * pace, -10.5, 9);
}

function draw(time) {
  if (!state) return;
  const delta = state.previousFrame === null ? 0 : Math.min(0.05, (time - state.previousFrame) / 1000);
  state.previousFrame = time;
  advance(new Set([...heldKeys].map(key => movement[key]).concat([...heldPointers.values()])), delta);
  const index = state.world.spots.findIndex(spot => Math.hypot(state.x - spot.x, state.z - spot.z) < 1.25);
  if (index !== state.nearest) {
    state.nearest = index;
    if (state.phase === 'explore') renderActions();
  }
  nearLabel.hidden = index < 0 || state.phase !== 'explore';
  if (!nearLabel.hidden) nearLabel.textContent = state.world.spots[index].name;

  const viewWidth = canvas.clientWidth;
  const viewHeight = canvas.clientHeight;
  const deviceScale = renderer.getPixelRatio();
  if (canvas.width !== Math.floor(viewWidth * deviceScale) || canvas.height !== Math.floor(viewHeight * deviceScale)) {
    renderer.setSize(viewWidth, viewHeight, false);
  }
  const aspect = viewWidth / Math.max(1, viewHeight);
  if (state.camera.aspect !== aspect) {
    state.camera.aspect = aspect;
    state.camera.updateProjectionMatrix();
  }
  state.camera.position.set(state.x, 1.66, state.z);
  state.camera.rotation.set(state.pitch, state.yaw, 0, 'YXZ');
  if (!reducedMotion.matches && state.type === 'create') {
    state.pieces.forEach(group => { group.rotation.y += delta * 0.26; });
  }
  renderer.render(state.scene, state.camera);
  frame = requestAnimationFrame(draw);
}

document.querySelectorAll('[data-gallery]').forEach(button => button.addEventListener('click', () => startWorld(button.dataset.gallery)));
dialog.addEventListener('close', closeWorld);
window.addEventListener('blur', () => {
  heldKeys.clear();
  heldPointers.clear();
  viewDrag = null;
});
document.addEventListener('keydown', event => {
  if (!state || !dialog.open || event.target.closest('input,textarea')) return;
  if (event.code in movement) {
    event.preventDefault();
    heldKeys.add(event.code);
  } else if (event.code === 'KeyE' && !event.repeat) {
    event.preventDefault();
    interact();
  }
});
document.addEventListener('keyup', event => heldKeys.delete(event.code));
dialog.querySelectorAll('[data-move]').forEach(button => {
  const direction = button.dataset.move;
  button.addEventListener('pointerdown', event => {
    if (!state || event.button !== 0) return;
    button.setPointerCapture(event.pointerId);
    heldPointers.set(event.pointerId, direction);
    advance(new Set([direction]), 0.065);
  });
  for (const eventName of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    button.addEventListener(eventName, event => heldPointers.delete(event.pointerId));
  }
  button.addEventListener('click', event => {
    if (state && event.detail === 0) advance(new Set([direction]), 0.12);
  });
});
canvas.addEventListener('pointerdown', event => {
  if (!state || event.button !== 0) return;
  viewDrag = { id: event.pointerId, x: event.clientX, y: event.clientY };
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener('pointermove', event => {
  if (!state || viewDrag?.id !== event.pointerId) return;
  state.yaw -= (event.clientX - viewDrag.x) * 0.008;
  state.pitch = THREE.MathUtils.clamp(state.pitch - (event.clientY - viewDrag.y) * 0.005, -0.65, 0.65);
  viewDrag.x = event.clientX;
  viewDrag.y = event.clientY;
});
for (const eventName of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  canvas.addEventListener(eventName, event => {
    if (viewDrag?.id === event.pointerId) viewDrag = null;
  });
}
