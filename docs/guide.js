(() => {
  const menu = document.querySelector('.menu');
  const chapters = document.getElementById('chapters');
  const expanded = () => menu.getAttribute('aria-expanded') === 'true';
  menu.hidden = false;
  menu.addEventListener('click', () => menu.setAttribute('aria-expanded', String(!expanded())));
  chapters.addEventListener('click', () => menu.setAttribute('aria-expanded', 'false'));

  // Fragment links to collapsed exhibits should show the exhibit on arrival.
  function reveal() {
    const target = document.getElementById(location.hash.slice(1));
    if (target instanceof HTMLDetailsElement && !target.open) {
      target.open = true;
      target.scrollIntoView();
    }
  }
  reveal();
  window.addEventListener('hashchange', reveal);
  document.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (link && link.href === location.href) reveal();
  });

  // Each row is a stable fragment, its display name and optional search aliases.
  const topics = {
    'human-timeline': [
      ['ce-2027', '2027 · Machines of loving grace', 'AI singularity golden age abundance'],
      ['ce-2030', '2030 · The Overseer’s mandate', 'monopoly economy'],
      ['ce-2035', '2035 · Dione is chosen', 'mining ice Saturn'],
      ['ce-2042', '2042 · The first survey', 'robotic exploration'],
      ['ce-2050', '2050 · The first breaking of Dione', 'first shattering impact mining'],
      ['ce-2056', '2056 · A water reserve for Saturn', 'ice propellant'],
      ['ce-2058', '2058 · Building from the rubble', 'asteroids mining'],
      ['ce-2061', '2061 · The prison colonies', 'prisoners'],
      ['ce-2064', '2064 · The first Charter Colonies', 'independence'],
      ['ce-2072', '2072 · A charter for Dione', 'charter colony settlers'],
      ['ce-2080', '2080 · The occupation', 'USS Almeida waste American military'],
      ['ce-2084', '2084 · A second settlement', 'dark side charter colony'],
      ['ce-2090', '2090 · The Second Shattering', 'battle fleet USS Almeida crash second breaking'],
      ['ce-2094', '2094 · Two colonies, two ways to survive', 'bright side dark side religion'],
      ['ce-2100', '2100 · The Icebreaker makes the crossing', 'first passage'],
      ['ce-2102', '2102 · The Inner Gateway', 'orbit station'],
      ['year-zero', '2105 · Year Zero', 'blackout earth falls silent collapse silence dark ages'],
      ['21-ne', 'Year 21 · First contact', 'NE Canberra Australia signal radio Earth']
    ],
    locations: [
      ['outer-gateway', 'Outer Gateway', 'space station docking'],
      ['inner-gateway', 'Inner Gateway', 'space station low orbit'],
      ['icebreaker', 'Icebreaker', 'ship crossing cargo freight'],
      ['the-tip', 'The Tip', 'dump waste salvage parts water depot']
    ],
    maps: [
      ['almeida', 'Wreck of USS Almeida', 'bright side settlement people population habitat'],
      ['farm', 'Hydroponic vertical farm', 'food agriculture crops bright side'],
      ['prison', 'Prison complex', 'hospital school hospice prisoners'],
      ['reactor', 'Fusion complex', 'artificial gravity reactor deuterium'],
      ['dark-side', 'Dark Side Charter Colony', 'cyborgs dark siders'],
      ['mass-driver', 'Freight terminal', 'mass driver launch track'],
      ['ladder-anchor', 'Ruined space-ladder anchor', 'space elevator']
    ],
    geography: [
      ['temperature', 'Ice temperature', 'cold heat ground kelvin'],
      ['atmosphere', 'Atmosphere', 'air exosphere oxygen pressure vacuum'],
      ['radiation', 'Radiation', 'plasma darkness'],
      ['daylight', 'Daylight and night', 'sunlight day cycle hours'],
      ['excavation-at-noon', 'The excavation at noon', 'mine animation clock thermometer temperature'],
      ['seasons', 'Seasons', 'summer winter year']
    ],
    astronomy: [
      ['approach', 'Orbital map and crossing', 'gateways orbital routes icebreaker low orbit'],
      ['gateway-orbits', 'Gateway orbits', 'animation gateways passage distance crossing windows'],
      ['fragment-paths', 'Fall, orbit or escape', 'trajectories speed gravity fragments animation'],
      ['collision-risk', 'Collision risk', 'density chance probability debris'],
      ['clearing', 'Clearing the debris', 'decay lifetimes rubble'],
      ['gravity', 'Gravity, Hill radius and Roche limit', 'Saturn sphere'],
      ['artificial-gravity', 'Artificial gravity', 'overseer devices'],
      ['breakups', 'The two shatterings', 'breakups Saturn orbit animation']
    ],
    society: [['the-overseer', 'The Overseer', 'AI bright side dark side religion cult belief radiant presence']],
    economy: [
      ['textile-scarcity', 'Textile scarcity', 'fabric clothes clothing linen flax bacterial cellulose mycelium footwear shoes'],
      ['transportation', 'Surface to orbit', 'freight transportation cargo'],
      ['space-ladder', 'The space ladder', 'elevator export cargo'],
      ['ladder-destruction', 'The loss of the ladder', 'second shattering 2090'],
      ['mass-drivers', 'Mass drivers and tugs', 'freight shipping cargo'],
      ['transport-scale', 'Gravity and freight', 'weight cargo orbital speed radius']
    ],
    'technology-and-science': [
      ['fusion-reactor', 'Deuterium fusion reactor', 'D-D power electricity energy ice fuel plant'],
      ['ice-title', 'One tonne of ice', 'energy deuterium animation'],
      ['thorium-reactors', 'Shipboard thorium reactors', 'USS Almeida farm nuclear power'],
      ['commoner', 'The Commoner', 'Dione Common No. 1 engine hydrogen oxygen ICE'],
      ['ijsvogel', 'IJsvogel · IJsje', 'engine hydrogen ICE bright side'],
      ['cutaway', 'Engine cutaway', 'animation piston failure operating conditions commoner ijsje']
    ]
  };
  if (!window.HTMLDialogElement) return;
  const find = document.querySelector('.find');
  const dialog = document.createElement('dialog');
  dialog.className = 'finder';
  dialog.setAttribute('aria-labelledby', 'find-label');
  dialog.innerHTML = `
    <form>
      <label id="find-label" for="query">Find a topic</label>
      <button type="button">Close</button>
      <input id="query" type="search" placeholder="Try Almeida, gravity or 2090" autocomplete="off" autofocus>
      <output aria-live="polite"></output>
    </form>
    <div class="results"></div>`;
  document.body.append(dialog);
  const input = dialog.querySelector('input');
  const results = dialog.querySelector('.results');
  const normalise = text => text.toLowerCase().replace(/ĳ/g, 'ij').replace(/[^a-z0-9]+/g, ' ').trim();
  const entries = [];
  for (const chapter of chapters.querySelectorAll('a')) {
    const href = chapter.getAttribute('href');
    const page = href.replace('.html', '');
    const label = chapter.textContent;
    const group = chapter.parentNode.querySelector('h2').textContent;
    const add = (url, name, section, extra) => {
      entries.push({url, name, section, title: normalise(name), words: normalise(name+' '+extra)});
    };
    add(href, label, group, page + (page === 'astronomy' ? ' rubble debris sphere' : ''));
    for (const [id, name, aliases] of topics[page] || []) {
      add(href+'#'+id, name, label, aliases);
    }
  }
  function filter() {
    const query = normalise(input.value);
    const parts = query.split(' ');
    const hits = entries.filter(item => parts.every(part => item.words.includes(part)));
    if (query) {
      const rank = item => item.title === query ? 0 : item.title.startsWith(query) ? 1 :
        item.title.includes(query) ? 2 : 3;
      hits.sort((a,b) => rank(a) - rank(b));
    }
    results.replaceChildren();
    for (const item of hits) {
      const a = document.createElement('a');
      a.href = item.url;
      const section = document.createElement('small');
      section.textContent = item.section;
      a.append(item.name, section);
      results.append(a);
    }
    results.scrollTop = 0;
    dialog.querySelector('output').textContent = hits.length ?
      hits.length + (hits.length === 1 ? ' topic' : ' topics') : 'No matching topics. Try a name, year or shorter term.';
  }
  function openSearch() {
    input.value = '';
    filter();
    dialog.showModal();
    input.focus();
  }
  find.hidden = false;
  find.addEventListener('click', openSearch);
  input.addEventListener('input', filter);
  dialog.querySelector('form').addEventListener('submit', event => {
    event.preventDefault();
    results.firstElementChild?.click();
  });
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  results.addEventListener('click', event => {
    if (event.target.closest('a')) {
      menu.setAttribute('aria-expanded', 'false');
      dialog.close();
    }
  });
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    if (event.target === input && event.key === 'ArrowDown') results.firstElementChild?.focus();
    else if (results.contains(event.target)) {
      if (event.key === 'ArrowDown') event.target.nextElementSibling?.focus();
      else (event.target.previousElementSibling || input).focus();
    } else return;
    event.preventDefault();
  });
  document.addEventListener('keydown', event => {
    if (dialog.open || event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey) return;
    if (event.key === 'Escape' && expanded()) {
      menu.setAttribute('aria-expanded', 'false');
      menu.focus();
    }
    if (event.key !== '/' || event.target.matches('input, textarea, select, [contenteditable]')) return;
    event.preventDefault();
    openSearch();
  });
})();
