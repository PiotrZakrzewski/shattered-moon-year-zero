(() => {
  const panel = document.querySelector('#excavation-at-noon');
  const get = id => panel.querySelector('#pit-' + id);
  const day = 65.7;
  const noon = day / 4;
  const eclipseHalf = 1.65;
  const rim = Array.from(get('profile').points).slice(0, -2);
  const probe = { x: 425, y: 289 };
  const timeControl = get('time');
  const play = get('play');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const skyAngle = hour => 2 * Math.PI * hour / day;

  // Minimum solar elevation required to see past each rim from the probe.
  function horizon(east) {
    return Math.max(...rim.filter(p => east ? p.x < probe.x : p.x > probe.x)
      .map(p => Math.atan2(probe.y - p.y, Math.abs(probe.x - p.x))));
  }
  const sunriseAtProbe = horizon(true) * day / (2 * Math.PI);
  const sunsetAtProbe = day / 2 - horizon(false) * day / (2 * Math.PI);
  const eclipsed = hour => Math.abs(hour - noon) <= eclipseHalf;
  const sunOnProbe = hour => hour > sunriseAtProbe && hour < sunsetAtProbe && !eclipsed(hour);

  // Carry the model around several days so the loop joins at thermal equilibrium.
  const steps = 1314;
  const delta = day / steps;
  const samples = [];
  let kelvin = 60;
  for (let cycle = 0; cycle < 4; cycle++) {
    for (let i = 0; i < steps; i++) {
      if (cycle === 3) samples.push(kelvin);
      const hour = (i + 0.5) * delta;
      const lit = sunOnProbe(hour);
      const target = lit ? 60 + 38 * Math.pow(Math.sin(skyAngle(hour)), 0.25) : 60;
      const responseHours = lit ? 3.5 : 8;
      kelvin += (target - kelvin) * (1 - Math.exp(-delta / responseHours));
    }
  }
  samples.push(samples[0]);
  const chartX = hour => 36 + 728 * hour / day;
  const chartY = temp => 55 - 1.2 * (temp - 60);
  get('curve').setAttribute('d', samples.filter((_, i) => i % 6 === 0)
    .map((t, i) => (i ? 'L' : 'M') + chartX(i * 6 * delta).toFixed(1) + ' ' + chartY(t).toFixed(1)).join(' '));

  let hour = Number(timeControl.value);
  let wantsPlay = !motion.matches;
  let visible = false;
  let frame = null;
  let previous = null;
  const litFace = get('lit');
  const cast = get('cast');
  const sun = get('sun');

  function render() {
    const angle = skyAngle(hour);
    const altitude = Math.sin(angle);
    const daylight = hour > 0 && hour < day / 2;
    const eclipse = eclipsed(hour);
    sun.setAttribute('cx', (400 - 330 * Math.cos(angle)).toFixed(2));
    sun.setAttribute('cy', (172 - 104 * altitude).toFixed(2));
    sun.style.display = daylight ? '' : 'none';
    litFace.style.display = daylight && !eclipse ? '' : 'none';
    if (daylight && !eclipse) {
      // Carry the shadow of each high point down the slope. At each change
      // of gradient the projected shadow either meets the ice or continues.
      const fromEast = hour < noon;
      const slope = altitude / Math.max(0.00001, Math.abs(Math.cos(angle)));
      const points = fromEast ? rim : [...rim].reverse();
      const edge = [];
      let surfaceY = points[0].y;
      edge.push([points[0].x, surfaceY + 13]);
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1], b = points[i];
        const projectedY = surfaceY + Math.abs(b.x - a.x) * slope;
        if (surfaceY < a.y && projectedY > b.y) {
          const fraction = (a.y - surfaceY) / (a.y - surfaceY + projectedY - b.y);
          edge.push([a.x + (b.x - a.x) * fraction, a.y + (b.y - a.y) * fraction + 13]);
        }
        surfaceY = Math.min(b.y, projectedY);
        edge.push([b.x, surfaceY + 13]);
      }
      const line = edge.map(([x, y]) => x.toFixed(1) + ' ' + y.toFixed(1)).join('L');
      cast.setAttribute('d', 'M' + line + 'V355H' + points[0].x + 'Z');
    }

    const position = hour / delta;
    const i = Math.min(steps - 1, Math.floor(position));
    const temp = samples[i] + (samples[i + 1] - samples[i]) * (position - i);
    get('cursor').setAttribute('transform', 'translate(' + chartX(hour) + ' 0)');
    get('reading').setAttribute('cx', chartX(hour));
    get('reading').setAttribute('cy', chartY(temp));
    get('temperature').textContent = Math.round(temp) + ' K / ' + Math.round(temp - 273.15) + ' °C';
    get('clock').textContent = hour.toFixed(1) + ' h';
    timeControl.value = hour.toFixed(1);
    timeControl.setAttribute('aria-valuetext', hour.toFixed(1) + ' Earth hours after sunrise');

    let phase, note;
    if (eclipse) {
      phase = 'Saturn eclipses the Sun.';
      note = 'Both rims lose direct light. The probe cools as the ice releases stored heat.';
    } else if (hour < sunriseAtProbe || hour === day) {
      phase = 'Sunrise at the east rim.';
      note = 'The eastern wall still casts a shadow over the probe.';
    } else if (hour >= day / 2) {
      phase = 'Night in the excavation.';
      note = 'The Sun is below the western horizon. The ice continues to cool.';
    } else if (hour >= sunsetAtProbe) {
      phase = 'Shadow reaches the floor.';
      note = 'The western rim hides the Sun from the probe while the opposite wall still catches light.';
    } else {
      phase = hour > noon ? 'Afternoon light returns.' : 'Sun on the pit floor.';
      note = 'Direct sunlight warms the ice around the probe.';
    }
    get('phase').textContent = phase;
    get('note').textContent = note;
  }

  function tick(now) {
    if (previous !== null) hour = (hour + (now - previous) * day / 38000) % day;
    previous = now;
    render();
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    const run = wantsPlay && visible && !document.hidden;
    if (run && frame === null) frame = requestAnimationFrame(tick);
    if (!run && frame !== null) {
      cancelAnimationFrame(frame);
      frame = null;
      previous = null;
    }
    play.textContent = wantsPlay ? 'Pause day' : 'Play day';
  }

  function seek(value) {
    hour = value;
    wantsPlay = false;
    sync();
    render();
  }
  timeControl.addEventListener('input', () => seek(Number(timeControl.value)));
  panel.querySelectorAll('[data-hour]').forEach(button => {
    button.addEventListener('click', () => seek(Number(button.dataset.hour)));
  });
  play.addEventListener('click', () => { wantsPlay = !wantsPlay; sync(); });
  motion.addEventListener('change', () => { wantsPlay = !motion.matches; sync(); });
  document.addEventListener('visibilitychange', sync);
  panel.querySelector('.pit-controls').hidden = false;
  panel.querySelector('.pit-trace').removeAttribute('hidden');
  render();
  sync();
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(panel.querySelector('.pit-plate'));
})();
