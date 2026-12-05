(() => {
  const panel = document.querySelector('.ice-panel');
  const scenes = [...panel.querySelectorAll('[data-ice-scene]')];
  const select = panel.querySelector('#ice-step');
  const play = panel.querySelector('#ice-play');
  const meter = panel.querySelector('#ice-meter');
  const load = panel.querySelector('#ice-load');
  const molecule = panel.querySelector('#ice-molecule');
  const event = panel.querySelector('#ice-event');
  const flow = panel.querySelector('#ice-grid-flow');
  const chapters = [
    ['Ice enters the fuel plant', panel.querySelector('#ice-caption').textContent, 6500],
    ['Heavy hydrogen in meltwater', 'Magnified view of a rare HDO molecule. Its deuterium atom (D) is bonded to oxygen. The plant concentrates heavy hydrogen, then releases it as gas by electrolysis.', 8500],
    ['Fusion in the plasma', 'Each pair of deuterium nuclei follows one of two main paths, with roughly equal chances. It yields helium-3 and a neutron (n), or tritium (T) and a proton (p). The moving dot marks one reaction at a time.', 9500],
    ['One reactor, two sides', 'Both sides draw from the same 1 GW supply. The accelerated clock tracks the energy from one tonne. Fresh ice keeps the reactor running as this share is used up.', 11500]
  ];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !motion.matches;
  let visible = false;
  let chapter = 0;
  let elapsed = 0;
  let frame = 0;
  let previous = null;

  function draw() {
    const fraction = Math.min(1, elapsed / chapters[chapter][2]);
    if (chapter === 0) load.setAttribute('transform', 'translate(' + 134 * fraction + ' 0)');
    if (chapter === 1) {
      const zoom = 1 + .18 * fraction;
      molecule.setAttribute('transform', 'translate(187 145) scale(' + zoom + ') translate(-187 -145)');
    }
    if (chapter === 2) {
      event.setAttribute('cx', 153 + (elapsed % 1600) / 1600 * 68);
      event.setAttribute('cy', Math.floor(elapsed / 1600) % 2 ? 211 : 117);
    }
    if (chapter === 3) {
      const energy = 488.6 * Math.min(1, fraction / .85);
      const seconds = Math.round(energy * 3.6);
      meter.textContent = Math.floor(seconds / 60) + ' min ' + String(seconds % 60).padStart(2, '0') + ' s · ' + Math.round(energy) + ' MWh delivered';
      flow.setAttribute('stroke-dashoffset', -elapsed / 70);
    }
  }

  function show(index) {
    chapter = index;
    elapsed = 0;
    scenes.forEach((scene, i) => { scene.style.display = i === index ? '' : 'none'; });
    select.selectedIndex = index;
    const [heading, caption] = chapters[index];
    panel.querySelector('#ice-scene-title').textContent = heading;
    panel.querySelector('#ice-heading').textContent = heading;
    panel.querySelector('#ice-caption').textContent = caption;
    meter.hidden = index !== 3;
    draw();
  }

  function tick(now) {
    if (previous !== null) elapsed += now - previous;
    previous = now;
    if (elapsed >= chapters[chapter][2]) show((chapter + 1) % scenes.length);
    draw();
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    previous = null;
    play.textContent = playing ? 'Pause' : 'Play';
    if (playing && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }

  select.addEventListener('change', () => {
    show(select.selectedIndex);
    sync();
  });
  play.addEventListener('click', () => { playing = !playing; sync(); });
  motion.addEventListener('change', () => { playing = !motion.matches; sync(); });
  document.addEventListener('visibilitychange', sync);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(panel);
  panel.querySelector('.ice-controls').hidden = false;
  show(0);
  sync();
})();
