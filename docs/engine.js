(() => {
  const part = id => document.getElementById(id);
  const select = part('condition'), toggle = part('playback');
  const scenes = [
    ['Pressurised workshop', 'Cylinder and crank', 'The feeds admit hydrogen and oxygen above the piston. Combustion produces steam that pushes the piston down. The connecting rod turns the flywheel.'],
    ['Exposed surface', 'Coolant jacket', 'The engine carries its own oxygen. In vacuum, coolant takes heat from the cylinder to the host machine’s radiator, which radiates it into space.'],
    ['Cold-soaked engine', 'Preheat before starting', 'After a long shutdown in the cold, the engine holds the shaft still while the head and fluid passages warm. Once ready, the piston begins cycling.'],
    ['Oxygen supply lost', 'Oxygen feed interrupted', 'The oxygen feed cuts out. Combustion stops, the fuel supply closes and the flywheel coasts to a halt. A full hydrogen tank alone cannot keep it running.'],
    ['Cooling loop lost', 'Cylinder overheats', 'Coolant circulation stops while combustion continues. The head heats up until the protective cut-out closes the gas feeds and the shaft runs down.']
  ];
  scenes.forEach(([label], i) => select.add(new Option(label, i)));
  const duration = 8500;
  let scene = 0, elapsed = 0, angle = 0, previous = null, frame = 0, visible = false;
  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function describe() {
    select.value = String(scene);
    part('stage').textContent = scenes[scene][1];
    part('explanation').textContent = scenes[scene][2];
    toggle.textContent = paused ? 'Play' : 'Pause';
  }
  function draw(delta) {
    const t = elapsed / duration;
    const cold = scene === 2 && t < .55;
    const starved = scene === 3 && t > .22;
    const hot = scene === 4 && t > .22;
    const trip = scene === 4 && t > .62;
    const firing = !(cold || starved || trip);
    const coast = start => Math.max(0, 1 - (t-start)/.24);
    const speed = cold ? 0 : starved ? coast(.22) : trip ? coast(.62) : 1;
    angle += delta * .004 * speed;
    const crankX = 232 + 28*Math.sin(angle), crankY = 239 - 28*Math.cos(angle);
    const wristY = crankY - Math.sqrt(97**2 - (crankX-232)**2);
    part('piston').setAttribute('transform','translate(0 '+(wristY-7)+')');
    part('wheel').setAttribute('transform','rotate('+(angle*180/Math.PI)+' 232 239)');
    const rod = part('rod');
    for (const [k,v] of Object.entries({x1:232,y1:wristY,x2:crankX,y2:crankY})) rod.setAttribute(k,v);
    part('pin').setAttribute('cx',crankX);
    part('pin').setAttribute('cy',crankY);
    part('piston-guide').setAttribute('d','M75 208H128L199 '+(wristY-5));
    const charge = part('charge');
    charge.setAttribute('height',Math.max(1,wristY-108));
    charge.setAttribute('fill',cold?'#87c6fa':hot?'#ff7755':'#ffd18d');
    charge.setAttribute('opacity',firing ? .12+.6*Math.max(0,Math.sin(angle)) : cold?.25:.07);
    part('piston').firstElementChild.setAttribute('fill',scene===0?'#ead6a9':'#b2bdbc');
    part('oxygen').setAttribute('stroke',starved?'#ff8268':trip?'#536065':'#91bdf1');
    part('hydrogen').setAttribute('stroke',starved||trip?'#536065':'#85cbb0');
    part('jacket').setAttribute('stroke',hot?'#ff8268':cold?'#a1cffa':scene===1?'#79e5e8':'#609fb1');
    part('jacket').setAttribute('stroke-dasharray',scene===1?'8 3':'none');
    part('jacket').setAttribute('stroke-dashoffset',-elapsed/70);
    part('exhaust').setAttribute('opacity',firing?.65+.35*Math.cos(angle):.35);
  }
  function tick(now) {
    const delta = previous === null ? 0 : Math.min(now-previous,100);
    previous = now;
    elapsed += delta;
    if (elapsed >= duration) {
      scene = (scene+1)%scenes.length;
      elapsed = 0;
      describe();
    }
    draw(delta);
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    previous = null;
    if (visible && !paused && !document.hidden) frame = requestAnimationFrame(tick);
  }
  select.addEventListener('change',() => {
    scene = Number(select.value);
    elapsed = paused ? duration*.7 : 0;
    describe(); draw(0);
  });
  toggle.addEventListener('click',() => { paused = !paused; describe(); sync(); });
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); })
    .observe(document.querySelector('.drawing'));
  document.addEventListener('visibilitychange',sync);
  describe(); draw(0);
})();
