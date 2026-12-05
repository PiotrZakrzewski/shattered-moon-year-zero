const orbitDebris = '#e7b87d';
const boundDebris = '#a6e3e0';

function randomValues(seed, count, make) {
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  return Array.from({ length: count }, () => make(random));
}

function dot(ctx, x, y, radius, color) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function line(ctx, color, points, width = 1) {
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function ellipse(ctx, x, y, rx, ry, color, rotation = 0, start = 0, end = Math.PI * 2) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, start, end);
  ctx.strokeStyle = color;
  ctx.stroke();
}

const stars = randomValues(71, 120, (random) => ({
  x: random() * 720,
  y: random() * 400,
  radius: 0.45 + random(),
  alpha: .14 + random() * .42,
}));

function space(ctx, height) {
  const gradient = ctx.createLinearGradient(0, 0, 720, height);
  gradient.addColorStop(0, '#172831');
  gradient.addColorStop(.55, '#0e171e');
  gradient.addColorStop(1, '#080d12');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 720, height);
  for (const star of stars) {
    ctx.globalAlpha = star.alpha;
    dot(ctx, star.x, star.y, star.radius, '#bacbd5');
  }
  ctx.globalAlpha = 1;
}

function saturn(ctx, x, y) {
  ctx.lineWidth = 1.5;
  for (let radius = 69; radius < 111; radius += 3) {
    ellipse(ctx, x, y, radius, radius * .33, '#706557', -.26, Math.PI, 2 * Math.PI);
  }

  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, 53, 0, 2 * Math.PI);
  ctx.clip();
  const globe = ctx.createLinearGradient(x - 42, y - 38, x + 39, y + 42);
  globe.addColorStop(0, '#e1c8a4');
  globe.addColorStop(.46, '#b79b7f');
  globe.addColorStop(.76, '#686156');
  globe.addColorStop(1, '#24292c');
  ctx.fillStyle = globe;
  ctx.fillRect(x - 55, y - 55, 110, 110);
  for (let band = -41; band <= 45; band += 7) {
    ctx.beginPath();
    ctx.ellipse(x, y + band, 68, 11, -.12, 0, Math.PI);
    ctx.strokeStyle = band % 3 ? '#6d63564d' : '#eee1c053';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();

  ctx.lineWidth = 1.6;
  for (let radius = 69; radius < 111; radius += 3) {
    ellipse(ctx, x, y, radius, radius * .33, '#a29075', -.26, 0, Math.PI);
  }
}

const release = randomValues(88, 98, (random) => ({
  radius: 196 + random() * 77,
  offset: (random() - .5) * .12,
  size: 1.15 + random() * 2,
  alpha: .35 + random() * .6,
}));

const bound = randomValues(208, 9, (random) => ({
  radius: 7 + random() * 17,
  phase: random() * Math.PI * 2,
  size: 1.4 + random() * 1.1,
}));

function drawOrbits(ctx, time) {
  const x = 315;
  const y = 203;
  const orbit = 230;
  const remnant = x + orbit;
  const flatten = .56;
  space(ctx, 400);
  ctx.lineWidth = 1;
  for (const radius of [197, 211, 249, 270]) {
    ellipse(ctx, x, y, radius, radius * flatten, '#314550');
  }
  ctx.setLineDash([6, 6]);
  ellipse(ctx, x, y, orbit, orbit * flatten, '#7eacb4');
  ctx.setLineDash([]);
  saturn(ctx, x, y);

  // Near-circular paths, drawn in the frame that follows Dione.
  const separation = Math.min(time * 8, 1);
  for (const fragment of release) {
    const radius = orbit + (fragment.radius - orbit) * separation;
    const relativeRate = (orbit / fragment.radius) ** 1.5 - 1;
    const angle = relativeRate * time * 19 + fragment.offset;
    ctx.globalAlpha = fragment.alpha;
    dot(ctx, x + radius * Math.cos(angle), y - radius * flatten * Math.sin(angle), fragment.size, orbitDebris);
  }
  ctx.globalAlpha = 1;

  ctx.lineWidth = 1;
  ellipse(ctx, remnant, y, 25, 18, '#7eacb4');
  for (const fragment of bound) {
    const angle = fragment.phase + time * 9;
    dot(ctx, remnant + fragment.radius * Math.cos(angle), y + fragment.radius * .66 * Math.sin(angle), fragment.size, boundDebris);
  }
  dot(ctx, remnant, y, 5, '#eef6f4');

  line(ctx, '#91b8bf', [[remnant + 6, y - 23], [remnant + 21, y - 52], [remnant + 38, y - 52]]);
  ctx.fillStyle = '#e1eeef';
  ctx.font = '600 24px system-ui, sans-serif';
  ctx.fillText('Dione remnant', 510, y - 65);
  ctx.textAlign = 'center';
  ctx.fillText('Saturn', x, y + 92);
  ctx.textAlign = 'start';
}

const firstOutline = [
  [-101, 22], [-95, -38], [-71, -79], [-36, -97], [4, -102], [42, -91],
  [74, -69], [44, -42], [61, -22], [35, 3], [48, 36], [67, 54],
  [40, 85], [1, 100], [-41, 91], [-74, 68],
];
const secondOutline = [
  [-95, -38], [-71, -79], [-36, -97], [4, -102], [32, -83],
  [7, -52], [21, -36], [-9, -17], [0, 18], [-30, 18],
  [-41, 49], [-61, 38], [-77, 49], [-101, 22],
];
const craters = randomValues(345, 64, (random) => ({
  x: random() * 204 - 102,
  y: random() * 204 - 102,
  radius: 2.5 + random() ** 2 * 18,
}));

function polygon(ctx, points) {
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.closePath();
}

function moon(ctx, x, y, outline, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;
  if (outline) {
    polygon(ctx, outline);
  } else {
    ctx.beginPath();
    ctx.arc(0, 0, 102, 0, 2 * Math.PI);
  }

  ctx.strokeStyle = '#aabec9';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.clip();
  const surface = ctx.createLinearGradient(-70, -95, 88, 100);
  surface.addColorStop(0, '#e2e9e9');
  surface.addColorStop(.38, '#a9bbc2');
  surface.addColorStop(.72, '#5e7582');
  surface.addColorStop(1, '#2f434e');
  ctx.fillStyle = surface;
  ctx.fillRect(-105, -105, 210, 210);
  for (const crater of craters) {
    dot(ctx, crater.x, crater.y, crater.radius, '#263f4b29');
    ctx.lineWidth = 1;
    ellipse(ctx, crater.x, crater.y, crater.radius, crater.radius * .8, '#eff6f54d', -.38, .1, 2.55);
  }
  if (outline) {
    line(ctx, '#324b59', outline.slice(6, 13), 11);
    line(ctx, '#a0b1b7', outline.slice(6, 13), 2.5);
  }
  ctx.restore();
}

function shards(seed, count, side) {
  return randomValues(seed, count, (random) => {
    const direction = (random() - .5) * Math.PI * .86 + side;
    const distance = 100 + random() ** .8 * 144;
    const size = 2 + random() ** 2 * 17;
    return {
      direction, distance, size,
      turn: (random() - .5) * 2,
      points: Array.from({ length: 6 }, (_, index) => {
        const angle = index * Math.PI / 3;
        const radius = .55 + random() * .56;
        return [Math.cos(angle) * radius, Math.sin(angle) * radius];
      }),
    };
  });
}

const firstShards = shards(52, 35, -.18);
const secondShards = shards(93, 55, 1.28);
const stageDetails = [
  'Before mining, Dione’s ice covered a rocky interior.',
  'A controlled collision exposed buried rock for mining. A large remnant survived.',
  'During the later battle, the remnant fractured again. Fresh debris made the colony’s approaches harder to navigate.',
];

function drawShards(ctx, fragments, progress) {
  for (const fragment of fragments) {
    const distance = 58 + (fragment.distance - 58) * progress;
    ctx.save();
    ctx.translate(360 + distance * Math.cos(fragment.direction), 175 + distance * .66 * Math.sin(fragment.direction));
    ctx.rotate(fragment.turn * progress);
    ctx.scale(fragment.size, fragment.size);
    ctx.globalAlpha = Math.min(progress * 4, 1);
    polygon(ctx, fragment.points);
    ctx.fillStyle = '#677e8a';
    ctx.fill();
    polygon(ctx, [fragment.points[3], fragment.points[4], fragment.points[5], [0, .21]]);
    ctx.fillStyle = '#bfcfd4';
    ctx.fill();
    ctx.restore();
  }
}

function drawBreakups(ctx, time) {
  space(ctx, 350);
  const opening = Math.min(time * 2.8, 1);
  const later = Math.min(Math.max((time - 1) * 2.8, 0), 1);
  ctx.lineWidth = 1;
  ellipse(ctx, 360, 175, 117, 117, '#516873');
  if (opening < 1) moon(ctx, 360, 175, null, 1 - opening);
  if (opening > 0 && later < 1) moon(ctx, 360 - opening * 20, 175, firstOutline, opening * (1 - later));
  if (later > 0) moon(ctx, 340 - later * 18, 175 - later * 24, secondOutline, later);
  if (opening > 0) drawShards(ctx, firstShards, opening);
  if (later > 0) drawShards(ctx, secondShards, later);
}

function makePlayer(panel, description, end, duration, draw) {
  const canvas = panel.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width *= pixelRatio;
  canvas.height *= pixelRatio;
  ctx.scale(pixelRatio, pixelRatio);

  const button = panel.querySelector('[data-play]');
  const controls = panel.querySelector('.orbit-controls');
  let value = 0;
  let frame = null;
  let started;
  let origin;
  const update = (time) => draw(ctx, time);

  function stop() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    button.textContent = value === end ? 'Replay' : 'Play';
    button.setAttribute('aria-label', button.textContent + ' ' + description);
  }

  function tick(now) {
    started ??= now;
    const elapsed = now - started + origin * duration / end;
    const loopDuration = duration + 1500; // Hold the final frame before restarting.
    const cycleTime = elapsed % loopDuration;
    value = Math.min(end, cycleTime * end / duration);
    update(value);
    frame = requestAnimationFrame(tick);
  }

  function play() {
    if (value === end) value = 0;
    origin = value;
    started = undefined;
    button.textContent = 'Pause';
    button.setAttribute('aria-label', 'Pause ' + description);
    frame = requestAnimationFrame(tick);
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function stopListeningForScroll() {
    window.removeEventListener('scroll', playOnScroll);
  }

  function playOnScroll() {
    if (reducedMotion.matches) return;
    const bounds = canvas.getBoundingClientRect();
    const visibleHeight = Math.min(bounds.bottom, window.innerHeight) - Math.max(bounds.top, 0);
    if (bounds.height === 0 || visibleHeight < Math.min(bounds.height, window.innerHeight) / 2) return;
    stopListeningForScroll();
    play();
  }

  window.addEventListener('scroll', playOnScroll, { passive: true });

  button.addEventListener('click', () => {
    stopListeningForScroll();
    if (frame === null) play();
    else stop();
  });

  controls.hidden = false;
  update(value);
  return (time) => {
    stopListeningForScroll();
    value = time;
    stop();
    update(value);
  };
}

const orbitalPanel = document.querySelector('[data-orbit-demo]');
const slider = orbitalPanel.querySelector('input[type="range"]');
const scrub = makePlayer(orbitalPanel, 'orbital animation', 1, 12500, (ctx, time) => {
  drawOrbits(ctx, time);
  slider.value = Math.round(time * 1000);
  slider.setAttribute('aria-valuetext', time === 0 ? 'Release' : time === 1 ? 'Debris spread' : Math.round(time * 100) + '% of the sequence');
});
if (scrub) slider.addEventListener('input', () => scrub(Number(slider.value) / 1000));

const breakupPanel = document.querySelector('[data-breakup-demo]');
const stages = [...breakupPanel.querySelectorAll('[data-stage]')];
const detail = breakupPanel.querySelector('[data-detail]');
let shownStage = -1;
const selectStage = makePlayer(breakupPanel, 'breakup sequence', 2, 10500, (ctx, time) => {
  // Hold the intact moon briefly and give each breakup time to settle.
  const scene = time < .27 ? 0 : time < 1 ? (time - .27) / .73 : time < 1.24 ? 1 : 1 + (time - 1.24) / .76;
  drawBreakups(ctx, scene);
  const stage = scene === 0 ? 0 : scene <= 1 ? 1 : 2;
  if (shownStage === stage) return;
  shownStage = stage;
  detail.textContent = stageDetails[stage];
  for (const button of stages) button.setAttribute('aria-pressed', String(Number(button.dataset.stage) === stage));
});
if (selectStage) {
  for (const button of stages) button.addEventListener('click', () => selectStage(Number(button.dataset.stage)));
}
