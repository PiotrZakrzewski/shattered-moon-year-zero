// Equal swept areas take equal times in a two-body orbit. Sample each drawn
// track once so the fragments slow down and speed up along their own paths.
function measureFlight(panel) {
  const track = panel.querySelector('[data-track]');
  const length = track.getTotalLength();
  const marker = panel.querySelector('[data-fragment]');
  const segments = 100;
  const swept = [0];
  let previous = track.getPointAtLength(0);
  for (let i = 1; i <= segments; i++) {
    const next = track.getPointAtLength(length * i / segments);
    const area = (previous.x - 82) * (next.y - 91) - (previous.y - 91) * (next.x - 82);
    swept.push(swept[i - 1] + Math.abs(area));
    previous = next;
  }
  return progress => {
    const area = swept[segments] * progress;
    let i = 1;
    while (i < segments && swept[i] < area) i++;
    const fraction = (area - swept[i - 1]) / (swept[i] - swept[i - 1]);
    const point = track.getPointAtLength(length * (i - 1 + fraction) / segments);
    marker.setAttribute('transform', 'translate(' + point.x + ' ' + point.y + ')');
  };
}

const plate = document.querySelector('[data-flight]');
const button = plate.querySelector('[data-flight-toggle]');
const paths = [...plate.querySelectorAll('.flight-case')].map(measureFlight);
const preference = matchMedia('(prefers-reduced-motion: reduce)');
let enabled = !preference.matches;
let visible = false;
let frame = null;
let previousTime = null;
let elapsed = 0;
const travel = 6400;
const cycle = travel + 1600;

function advance(now) {
  if (previousTime !== null) elapsed = (elapsed + now - previousTime) % cycle;
  previousTime = now;
  const progress = Math.min(elapsed / travel, 1);
  paths.forEach(draw => draw(progress));
  frame = requestAnimationFrame(advance);
}

function syncPlayback() {
  const playing = enabled && visible && !document.hidden;
  if (playing && frame === null) frame = requestAnimationFrame(advance);
  if (!playing && frame !== null) {
    cancelAnimationFrame(frame);
    frame = null;
    previousTime = null;
  }
  button.textContent = enabled ? 'Pause paths' : 'Play paths';
}

button.hidden = false;
button.addEventListener('click', () => { enabled = !enabled; syncPlayback(); });
preference.addEventListener('change', () => { enabled = !preference.matches; syncPlayback(); });
document.addEventListener('visibilitychange', syncPlayback);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  syncPlayback();
}, { threshold: 0 }).observe(plate);
syncPlayback();
