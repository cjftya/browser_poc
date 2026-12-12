'use strict';

const $ = (id) => document.getElementById(id);
const demo = $('demo');
const screen = demo.querySelector('.screen');
const viewport = $('viewport');
const article = $('article');
const drawing = $('drawing');
const stroke = $('stroke');
const drawZone = $('draw-zone');
const drawGuide = $('draw-guide');
const markers = $('markers');
const pinchZone = $('pinch-zone');
const motionLayer = $('motion-layer');
const collection = $('collection');
const tipToggle = $('tip-toggle');
const nextGuide = $('next-guide');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const svgNS = 'http://www.w3.org/2000/svg';

const pageContent = $('page-content');
const originalContent = pageContent.cloneNode(true);
const exampleSelect = $('example-select');
const examples = {
  sleep: {
    address: 'paper',
    next: '그래프로 이동',
    tips: [
      {
        id: 'rhythm',
        title: '생체 리듬',
        summary: '몸이 약 24시간 주기로\n움직이는 패턴이에요.',
        more: '아침에 받은 빛은 몸에 하루가 시작됐다는 신호를 보내요. 저녁에는 빛이 줄면서 몸이 잠들 준비를 해요.',
      },
      {
        id: 'graph',
        title: '빛 노출 그래프',
        chart: 'curve',
        summary: '빛 노출이 오후에 가장 높고 저녁으로 갈수록 낮아지는 예시예요.',
        more: '가로축은 하루의 시간, 세로 방향은 상대적인 빛 노출량이에요.',
      },
    ],
  },
  museum: {
    address: 'museum',
    next: '지도로 이동',
    tips: [
      {
        id: 'reentry',
        title: '당일 재입장',
        summary: '전시장을 나갔다가 같은 날 다시 들어올 수 있어요.',
        more: '다시 들어갈 때 입장권이 필요해요. 관람을 마칠 때까지 입장권을 보관하세요.',
      },
      {
        id: 'route',
        title: '전시관 지도',
        summary: '입구에서 오른쪽으로 가면 상설전, 그다음이 기획전이에요.',
        more: '기획전으로 가려면 입구에서 상설전 구역을 지나 복도를 따라가세요.',
      },
    ],
  },
  size: {
    address: 'shirt',
    next: '사이즈표로 이동',
    tips: [
      {
        id: 'fit',
        title: '릴랙스드 핏',
        summary: '몸통에 여유가 있어 넉넉하게 입는 실루엣이에요.',
        more: '평소 입는 사이즈 이름에 더해, 잘 맞는 셔츠의 가슴 단면과 총장을 비교해 보세요.',
      },
      {
        id: 'size-table',
        title: '사이즈표',
        summary: 'M은 가슴 단면 55cm, 총장 69cm예요. S와 L은 각각 2cm씩 차이가 나요.',
        more: '가슴 단면은 겨드랑이 아래를 한쪽 끝에서 반대쪽 끝까지 수평으로 재요. 총장은 셔츠 위쪽에서 밑단까지의 길이예요.',
      },
    ],
  },
  kotlin: {
    address: 'kotlin',
    next: '코드로 이동',
    tips: [
      {
        id: 'filter',
        title: 'filter',
        summary: '조건을 만족하는 항목만 새 목록에 남겨요.',
        more: '여기서는 isFavorite가 true인 사진만 남아요. 원래 사진 목록은 그대로예요.',
      },
      {
        id: 'code',
        title: '즐겨찾기 사진 이름',
        summary: 'filter로 즐겨찾기를 고르고 map으로 이름만 꺼내요.',
        more: 'names에는 사진 객체 대신 이름이 담겨요. 즐겨찾기한 사진이 없으면 names는 빈 목록이에요.',
      },
    ],
  },
  shop: {
    address: 'shop/oxford-shirt',
    next: '실측표로 이동',
    tips: [
      {
        id: 'fabric',
        title: '옥스퍼드 원단',
        guideLabel: '코튼 100% 옥스퍼드',
        summary: '면 100%를 옥스퍼드 방식으로 짠 원단이에요. 표면에서 작은 격자 같은 짜임이 보여요.',
        more: '코튼 100%는 섬유의 구성이고 옥스퍼드는 짜는 방식이에요. 이 상품의 세탁 방법은 상품 안쪽의 관리 라벨을 확인하면 돼요.',
      },
      {
        id: 'measurements',
        title: '셔츠 실측표',
        guideLabel: '실측표',
        summary: 'M은 어깨 50cm, 가슴 단면 58cm, 총장 72cm예요.',
        more: '가슴 단면은 셔츠를 평평하게 놓고 겨드랑이 아래를 한쪽 끝에서 다른 쪽 끝까지 잰 값이에요. 지금 입는 셔츠의 단면과 비교해 보세요.',
      },
    ],
  },
};
const instructions = {
  draw: ['1. 영역 그리기', (tip) => `‘${tip.guideLabel ?? tip.title}’ 주변 점선을 따라 그려보세요.`],
  analyzing: ['2. 그 자리에서 이해', '선택한 영역을 분석하고 있어요.'],
  detail: ['2. 그 자리에서 이해', '말풍선을 다시 탭하거나 ×를 눌러 닫아보세요.'],
  visual: ['2. 그 자리에서 이해', (tip) => `‘${tip.guideLabel ?? tip.title}’도 둘러 그려보세요.`],
  pinch: ['3. 오므려 모아보기', '화살표 아래에 두 손가락을 대고 오므려보세요.'],
  collected: ['3. 오므려 모아보기', '카드를 탭해 자세히 보고, 메뉴에서 다시 체험할 수 있어요.'],
};

let stage = 'draw';
let exampleKey;
let tips = [];
let activeTip;
let enabled = true;
let detail = null;
let busy = null;
let analysisTimer = 0;
let drawingGesture = null;
let drawFrame = 0;
let pinch = null;
let pinchFrame = 0;
let motion = [];
let motionAnimations = [];
let motionGeneration = 0;
let motionFinishing = false;
const touches = new Map();
const bubbles = new Map();

function svgIcon(name, className = '') {
  const svg = document.createElementNS(svgNS, 'svg');
  const use = document.createElementNS(svgNS, 'use');
  svg.setAttribute('aria-hidden', 'true');
  if (className) svg.setAttribute('class', className);
  use.setAttribute('href', '#' + name);
  svg.append(use);
  return svg;
}

function setStage(next) {
  stage = next;
  demo.dataset.stage = next;
  $('stage-title').textContent = instructions[next][0];
  updateHint();
  showCurrentView();
}

function updateHint(message) {
  const instruction = instructions[stage][1];
  const text = typeof instruction === 'function' ? instruction(activeTip) : instruction;
  $('hint').textContent = message ?? (enabled ? text : 'AI 팁을 켜면 체험을 이어갈 수 있어요.');
  nextGuide.hidden = !enabled || stage !== 'visual';
  nextGuide.textContent = examples[exampleKey].next;
}

function showCurrentView() {
  const collected = enabled && stage === 'collected';
  article.hidden = collected;
  collection.hidden = !collected;
  pinchZone.hidden = !enabled || stage !== 'pinch';
  demo.classList.toggle('tips-off', !enabled);
  layout();
}

function articleBox(element) {
  const rect = element.getBoundingClientRect();
  const base = article.getBoundingClientRect();
  return { x: rect.left - base.left, y: rect.top - base.top, w: rect.width, h: rect.height };
}

function place(element, x, y, width, height) {
  element.style.left = x + 'px';
  element.style.top = y + 'px';
  if (width !== undefined) element.style.width = width + 'px';
  if (height !== undefined) element.style.height = height + 'px';
}

function layout() {
  demo.style.setProperty('--viewport-height', viewport.clientHeight + 'px');
  if (article.hidden) return;

  const target = articleBox(activeTip.target);
  const isBlock = activeTip.target.classList.contains('block-target');
  const guideX = target.x - (isBlock ? 8 : 10);
  const guideY = target.y + (isBlock ? -8 : -3);
  const guideW = target.w + (isBlock ? 16 : 20);
  const guideH = target.h + (isBlock ? 16 : 6);
  place(drawGuide, guideX, guideY, guideW, guideH);
  const hitX = Math.max(0, guideX - 20);
  place(drawZone, hitX, guideY - 20, Math.min(article.clientWidth - hitX, guideW + 40), guideH + 40);

  for (const [tip, button] of bubbles) placeAtTip(button, tip, 43);
  if (busy) placeAtTip(busy, activeTip, 40);
  if (detail) placeDetail();
}

function placeAtTip(element, tip, width) {
  const box = articleBox(tip.target);
  const isInline = tip.target.classList.contains('inline-target');
  const gap = isInline ? 24 : 8;
  const x = Math.min(article.clientWidth - width - 9, box.x + box.w + gap);
  const y = isInline ? box.y + box.h / 2 - 21 : box.y + box.h - 20;
  place(element, x, y);
}

function goToSecondTarget(behavior = reducedMotion.matches ? 'instant' : 'smooth') {
  const box = articleBox(tips[1].target);
  const centerOffset = Math.max(12, (viewport.clientHeight - box.h) / 2);
  viewport.scrollTo({ top: Math.max(0, box.y - centerOffset), behavior });
}

function placeDetail() {
  const { tip, panel, button } = detail;
  const anchor = articleBox(button);
  const width = panel.offsetWidth;
  const height = panel.offsetHeight;
  const tailHeight = tip.id === 'rhythm' ? 46 : 25;
  const x = article.clientWidth - width - 13;
  const above = anchor.y - height - tailHeight - 3;
  const below = above < 4;
  panel.classList.toggle('below', below);
  panel.style.setProperty('--tail-x', anchor.x + anchor.w / 2 - x + 5 + 'px');
  panel.style.setProperty('--tail-height', tailHeight + 'px');
  place(panel, x, below ? anchor.y + anchor.h + tailHeight : above);
}

function showDetail(tip, keyboard = false) {
  hideDetail();
  const button = bubbles.get(tip);
  const panel = document.createElement('section');
  panel.className = 'detail';
  panel.id = tip.id + '-detail';
  panel.setAttribute('aria-labelledby', tip.id + '-detail-title');

  const heading = document.createElement('h3');
  heading.id = tip.id + '-detail-title';
  heading.textContent = tip.title;
  const summary = document.createElement('p');
  summary.textContent = tip.summary;
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'close-button';
  close.setAttribute('aria-label', '팁 닫기');
  close.append(svgIcon('close'));
  close.addEventListener('click', (event) => dismissDetail(event.detail === 0));
  const tail = document.createElementNS(svgNS, 'svg');
  tail.setAttribute('viewBox', '0 0 20 40');
  tail.setAttribute('preserveAspectRatio', 'none');
  tail.setAttribute('class', 'tail');
  tail.setAttribute('aria-hidden', 'true');
  const triangle = document.createElementNS(svgNS, 'path');
  triangle.setAttribute('d', 'M0 0h20L5 39Z');
  triangle.setAttribute('fill', '#faf6ff');
  const outline = document.createElementNS(svgNS, 'path');
  outline.setAttribute('d', 'M0 0 5 39 20 0');
  outline.setAttribute('fill', 'none');
  outline.setAttribute('stroke', '#9b5bf2');
  outline.setAttribute('vector-effect', 'non-scaling-stroke');
  outline.setAttribute('stroke-width', '1.5');
  tail.append(triangle, outline);
  panel.append(heading, summary, close, tail);
  markers.append(panel);
  button.setAttribute('aria-expanded', 'true');
  button.setAttribute('aria-controls', panel.id);
  detail = { tip, panel, button };
  placeDetail();

  const panelBox = articleBox(panel);
  const anchor = articleBox(button);
  const top = Math.min(panelBox.y, anchor.y);
  const bottom = Math.max(panelBox.y + panelBox.h, anchor.y + anchor.h);
  if (top < viewport.scrollTop + 8) viewport.scrollTo({ top: top - 12, behavior: 'instant' });
  else if (bottom > viewport.scrollTop + viewport.clientHeight - 8) {
    viewport.scrollTo({ top: bottom - viewport.clientHeight + 12, behavior: 'instant' });
  }
  if (keyboard) close.focus({ preventScroll: true });
}

function hideDetail(animate = false) {
  if (!detail) return;
  detail.button.setAttribute('aria-expanded', 'false');
  detail.button.removeAttribute('aria-controls');
  const panel = detail.panel;
  detail = null;
  if (!animate || reducedMotion.matches) {
    panel.remove();
    return;
  }
  panel.removeAttribute('id');
  panel.querySelector('h3').removeAttribute('id');
  panel.removeAttribute('aria-labelledby');
  panel.inert = true;
  panel.style.pointerEvents = 'none';
  const fade = panel.animate(
    [{ opacity: getComputedStyle(panel).opacity }, { opacity: 0, transform: 'translateY(3px) scale(.97)' }],
    { duration: 150, easing: 'ease-out', fill: 'forwards' },
  );
  fade.finished.then(() => panel.remove(), () => panel.remove());
}

function dismissDetail(keyboard = false) {
  if (!detail) return;
  const { button, tip } = detail;
  hideDetail(stage !== 'detail' || tip === tips[0]);
  if (stage === 'detail' && tip === tips[0]) {
    activeTip = tips[1];
    setStage('visual');
    if (keyboard) nextGuide.focus({ preventScroll: true });
  } else if (stage === 'detail' && tip === tips[1]) {
    setStage('pinch');
    viewport.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    if (keyboard) viewport.focus({ preventScroll: true });
  } else if (keyboard) {
    button.focus({ preventScroll: true });
  }
}

function createBubble(tip) {
  const button = document.createElement('button');
  button.className = 'marker';
  button.type = 'button';
  button.setAttribute('aria-label', tip.title + ' 팁');
  button.setAttribute('aria-expanded', 'false');
  button.append(svgIcon('bubble'));
  button.addEventListener('click', (event) => {
    if (motionFinishing || stage === 'analyzing') return;
    if (detail?.tip === tip) dismissDetail(event.detail === 0);
    else if (stage !== 'detail') showDetail(tip, event.detail === 0);
  });
  markers.append(button);
  bubbles.set(tip, button);
  tip.target.classList.add('selected');
  placeAtTip(button, tip, 43);
}

function analyze() {
  setStage('analyzing');
  drawing.classList.add('is-confirmed');
  busy = document.createElement('div');
  busy.className = 'analyzing';
  busy.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 3; i += 1) busy.append(document.createElement('i'));
  markers.append(busy);
  placeAtTip(busy, activeTip, 40);
  analysisTimer = window.setTimeout(() => {
    clearAnalysis();
    createBubble(activeTip);
    setStage('detail');
    showDetail(activeTip);
  }, 650);
}

function clearAnalysis() {
  window.clearTimeout(analysisTimer);
  busy?.remove();
  busy = null;
  drawing.classList.remove('is-confirmed');
  stroke.removeAttribute('d');
}

function pointOnArticle(event) {
  const base = article.getBoundingClientRect();
  return { x: event.clientX - base.left, y: event.clientY - base.top };
}

function distance(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
function clamp(value, low, high) { return Math.min(high, Math.max(low, value)); }
const midpoint = (a, b) => (a + b) / 2;

function trace(points, closed = false) {
  const segments = ['M', points[0].x, points[0].y];
  for (let i = 1; i < points.length - 1; i += 1) {
    const point = points[i];
    const next = points[i + 1];
    segments.push('Q', point.x, point.y, midpoint(point.x, next.x), midpoint(point.y, next.y));
  }
  const end = points.at(-1);
  segments.push('L', end.x, end.y);
  if (closed) segments.push('Z');
  stroke.setAttribute('d', segments.join(' '));
}

function matchesTarget(points) {
  const box = articleBox(activeTip.target);
  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);
  const left = Math.min(...xs);
  const right = Math.max(...xs);
  const top = Math.min(...ys);
  const bottom = Math.max(...ys);
  const minWidth = Math.min(105, box.w * .42);
  const minHeight = Math.min(42, box.h * .40);
  const centerX = box.x + box.w / 2;
  const centerY = box.y + box.h / 2;
  const length = points.slice(1).reduce((sum, point, i) => sum + distance(point, points[i]), 0);
  return right - left >= minWidth && bottom - top >= minHeight
    && centerX >= left - 17 && centerX <= right + 17 && centerY >= top - 14 && centerY <= bottom + 14
    && length >= (minWidth + minHeight) * 1.6;
}

function stopDrawing() {
  window.cancelAnimationFrame(drawFrame);
  drawFrame = 0;
  const id = drawingGesture?.id;
  drawingGesture = null;
  if (id !== undefined && drawZone.hasPointerCapture(id)) drawZone.releasePointerCapture(id);
  demo.classList.remove('is-drawing');
}

drawZone.addEventListener('pointerdown', (event) => {
  if (!enabled || drawingGesture || event.button !== 0 || !['draw', 'visual'].includes(stage)) return;
  event.preventDefault();
  hideDetail();
  drawingGesture = { id: event.pointerId, points: [pointOnArticle(event)] };
  drawZone.setPointerCapture(event.pointerId);
  demo.classList.add('is-drawing');
  updateHint();
});

drawZone.addEventListener('pointermove', (event) => {
  if (event.pointerId !== drawingGesture?.id) return;
  const samples = event.getCoalescedEvents?.();
  const points = drawingGesture.points;
  for (const sample of samples?.length ? samples : [event]) {
    const point = pointOnArticle(sample);
    if (distance(point, points.at(-1)) >= 2 && points.length < 1800) points.push(point);
  }
  if (!drawFrame) drawFrame = requestAnimationFrame(() => {
    drawFrame = 0;
    if (drawingGesture) trace(drawingGesture.points);
  });
});

drawZone.addEventListener('pointerup', (event) => {
  if (event.pointerId !== drawingGesture?.id) return;
  const points = drawingGesture.points;
  points.push(pointOnArticle(event));
  stopDrawing();
  if (matchesTarget(points)) {
    trace(points, true);
    analyze();
  } else {
    stroke.removeAttribute('d');
    updateHint('조금 더 크게 둘러 그려보세요.');
  }
});

function cancelDrawing(event) {
  if (event.pointerId !== drawingGesture?.id) return;
  stopDrawing();
  stroke.removeAttribute('d');
  updateHint('점선 주변을 다시 그려보세요.');
}

drawZone.addEventListener('pointercancel', cancelDrawing);
drawZone.addEventListener('lostpointercapture', cancelDrawing);

function prepareMotion() {
  const frame = screen.getBoundingClientRect();
  const view = viewport.getBoundingClientRect();
  const zone = pinchZone.getBoundingClientRect();
  const destination = {
    x: view.left - frame.left + view.width / 2 - 18,
    y: clamp(zone.top - frame.top + 35, view.top - frame.top + 10, view.bottom - frame.top - 55),
  };
  motion = Array.from(bubbles, ([tip, button], index) => {
    const rect = button.getBoundingClientRect();
    const bubble = svgIcon('bubble', 'motion-bubble');
    const visible = rect.bottom > view.top && rect.top < view.bottom;
    const origin = {
      x: clamp(rect.left - frame.left + 4, 6, frame.width - 42),
      y: clamp(rect.top - frame.top + 3, view.top - frame.top + 6, view.bottom - frame.top - 39),
    };
    motionLayer.append(bubble);
    button.style.visibility = 'hidden';
    return { tip, button, bubble, visible, origin, destination, index };
  });
  demo.classList.add('is-pinching');
  drawMotion(0);
}

function motionAppearance(item, progress) {
  const { origin, destination, index, visible } = item;
  const arc = Math.sin(progress * Math.PI);
  const x = origin.x + (destination.x - origin.x) * progress + arc * (index ? -22 : 22);
  const y = origin.y + (destination.y - origin.y) * progress - arc * 15;
  return {
    transform: `translate3d(${x}px,${y}px,0) scale(${1 - .27 * progress})`,
    opacity: (visible ? 1 : Math.min(1, progress * 3)) * (1 - .55 * progress),
  };
}

function drawMotion(progress) {
  for (const item of motion) Object.assign(item.bubble.style, motionAppearance(item, progress));
}

function clearMotion() {
  motionGeneration += 1;
  window.cancelAnimationFrame(pinchFrame);
  pinchFrame = 0;
  for (const animation of motionAnimations) animation.cancel();
  motionAnimations = [];
  for (const { bubble, button } of motion) {
    bubble.remove();
    button.style.removeProperty('visibility');
  }
  motion = [];
  motionFinishing = false;
  demo.classList.remove('is-pinching');
}

async function finishMotion(progress, collect, keyboard = false) {
  motionFinishing = true;
  drawMotion(progress);
  const generation = motionGeneration;
  if (!reducedMotion.matches) {
    motionAnimations = motion.map((item) => item.bubble.animate(
      [motionAppearance(item, progress), motionAppearance(item, collect ? 1 : 0)],
      { duration: collect ? 245 : 220, easing: 'cubic-bezier(.18,.72,.28,1)', fill: 'forwards' },
    ));
    await Promise.allSettled(motionAnimations.map((animation) => animation.finished));
  }
  if (generation !== motionGeneration) return;
  clearMotion();
  if (collect) {
    renderCollection();
    setStage('collected');
    viewport.scrollTop = 0;
    if (keyboard) $('collection-title').focus({ preventScroll: true });
  } else {
    updateHint('두 손가락을 조금 더 가까이 오므려보세요.');
  }
}

function touchPoint(event) { return { x: event.clientX, y: event.clientY }; }

pinchZone.addEventListener('pointerdown', (event) => {
  if (event.pointerType !== 'touch' || motionFinishing || touches.size >= 2) return;
  touches.set(event.pointerId, touchPoint(event));
  pinchZone.setPointerCapture(event.pointerId);
  if (touches.size === 2) {
    const [first, second] = touches.values();
    pinch = { initial: Math.max(32, distance(first, second)), progress: 0 };
    hideDetail();
    updateHint();
    prepareMotion();
  }
});

pinchZone.addEventListener('pointermove', (event) => {
  if (!touches.has(event.pointerId)) return;
  touches.set(event.pointerId, touchPoint(event));
  if (!pinch || touches.size !== 2) return;
  const [first, second] = touches.values();
  pinch.progress = clamp((pinch.initial - distance(first, second)) / Math.max(32, pinch.initial * .58), 0, 1);
  if (!pinchFrame) pinchFrame = requestAnimationFrame(() => {
    pinchFrame = 0;
    if (pinch) drawMotion(pinch.progress);
  });
});

function endPinch(event) {
  if (!touches.delete(event.pointerId) || !pinch) return;
  const { progress } = pinch;
  pinch = null;
  const collect = event.type === 'pointerup' && progress >= .68;
  finishMotion(progress, collect);
}

pinchZone.addEventListener('pointerup', endPinch);
pinchZone.addEventListener('pointercancel', endPinch);
pinchZone.addEventListener('lostpointercapture', endPinch);

function clearPinch() {
  const ids = Array.from(touches.keys());
  touches.clear();
  pinch = null;
  for (const id of ids) if (pinchZone.hasPointerCapture(id)) pinchZone.releasePointerCapture(id);
  clearMotion();
}

$('desktop-pinch').addEventListener('click', (event) => {
  if (motionFinishing || pinch || stage !== 'pinch') return;
  hideDetail();
  prepareMotion();
  finishMotion(0, true, event.detail === 0);
});

function renderCollection() {
  const container = $('collection-cards');
  container.replaceChildren();
  for (const tip of tips) {
    const card = document.createElement('section');
    card.className = 'card';
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', tip.id + '-card-more');
    const title = document.createElement('strong');
    title.textContent = tip.title;
    button.append(title);
    if (tip.chart) {
      const chart = svgIcon(tip.chart, 'chart');
      button.append(chart);
    } else {
      const quote = document.createElement('span');
      quote.className = 'quote';
      quote.textContent = '“' + tip.summary + '”';
      button.append(quote);
    }
    button.append(svgIcon('chevron', 'chevron'));

    const more = document.createElement('p');
    more.id = tip.id + '-card-more';
    more.className = 'card-more';
    more.textContent = tip.chart ? tip.summary + ' ' + tip.more : tip.more;
    more.hidden = true;
    button.addEventListener('click', () => {
      container.querySelectorAll('button[aria-expanded="true"]').forEach((open) => {
        if (open === button) return;
        open.setAttribute('aria-expanded', 'false');
        $(open.getAttribute('aria-controls')).hidden = true;
      });
      more.hidden = !more.hidden;
      button.setAttribute('aria-expanded', String(!more.hidden));
      if (!more.hidden) {
        const bottom = more.getBoundingClientRect().bottom;
        const edge = viewport.getBoundingClientRect().bottom;
        if (bottom > edge) viewport.scrollBy({ top: bottom - edge + 12, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
      }
    });
    card.append(button, more);
    container.append(card);
  }
}

function toggleMenu(open) {
  $('menu').hidden = !open;
  $('menu-button').setAttribute('aria-expanded', String(open));
}

$('menu-button').addEventListener('click', () => toggleMenu($('menu').hidden));
document.addEventListener('click', (event) => {
  if (!event.target.closest('#menu, #menu-button')) toggleMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (!$('menu').hidden) {
    toggleMenu(false);
    $('menu-button').focus();
  } else if (detail) dismissDetail(true);
});

$('home-button').addEventListener('click', () => {
  viewport.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
});
nextGuide.addEventListener('click', () => goToSecondTarget());

function interruptAnalysis() {
  if (stage !== 'analyzing') return;
  clearAnalysis();
  setStage(activeTip === tips[0] ? 'draw' : 'visual');
}

tipToggle.addEventListener('click', () => {
  enabled = !enabled;
  tipToggle.setAttribute('aria-checked', String(enabled));
  stopDrawing();
  interruptAnalysis();
  stroke.removeAttribute('d');
  clearPinch();
  if (!enabled && detail) hideDetail();
  showCurrentView();
  if (enabled && stage === 'detail') showDetail(activeTip);
  updateHint();
});

function clearExperience() {
  stopDrawing();
  clearAnalysis();
  clearPinch();
  hideDetail();
  markers.replaceChildren();
  bubbles.clear();
  for (const tip of tips) tip.target.classList.remove('selected');
  $('collection-cards').replaceChildren();
  enabled = true;
  tipToggle.setAttribute('aria-checked', 'true');
  toggleMenu(false);
}

function startExperience() {
  activeTip = tips[0];
  setStage('draw');
  viewport.scrollTo({ top: 0, behavior: 'instant' });
}

const resize = new ResizeObserver(layout);
resize.observe(viewport);
resize.observe(article);

function loadExample(key) {
  if (key === exampleKey) return;
  clearExperience();
  for (const tip of tips) resize.unobserve(tip.target);

  if (key === 'sleep') {
    pageContent.replaceChildren(...Array.from(originalContent.children, (section) => section.cloneNode(true)));
  } else {
    pageContent.replaceChildren($(key + '-page').content.cloneNode(true));
  }

  const example = examples[key];
  exampleKey = key;
  exampleSelect.value = key;
  tips = example.tips.map((tip) => ({ ...tip, target: $(tip.id + '-target') }));
  for (const tip of tips) resize.observe(tip.target);

  const title = $('article-title').textContent;
  viewport.setAttribute('aria-label', title + ' 페이지');
  document.title = 'AI Bubble Tip — ' + title;
  $('page-address').textContent = 'example.org/' + example.address;
  startExperience();
}

exampleSelect.addEventListener('change', () => {
  const key = exampleSelect.value;
  loadExample(key);
  window.location.hash = key;
});

function loadFromHash() {
  const key = window.location.hash.slice(1);
  loadExample(Object.hasOwn(examples, key) ? key : 'sleep');
}

$('reset').addEventListener('click', (event) => {
  clearExperience();
  startExperience();
  if (event.detail === 0) $('menu-button').focus({ preventScroll: true });
});

window.addEventListener('hashchange', loadFromHash);
loadFromHash();
