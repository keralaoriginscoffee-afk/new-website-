/* Kerala Origins field guide. The district profiles and both processes remain readable without scripts. */
(() => {
  'use strict';
  const root = document.querySelector('.xp');
  if (!root) return;
  const all = selector => Array.from(root.querySelectorAll(selector));
  const controls = all('[data-district]');
  const areas = all('[data-zone]');
  const profiles = all('.xp-place');
  function chooseDistrict(id) {
    controls.forEach(link => {
      if (link.dataset.district === id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    areas.forEach(area => area.classList.toggle('xp-active', area.dataset.zone === id));
    all('[data-pin]').forEach(pin => pin.classList.toggle('xp-active', pin.dataset.pin === id));
    profiles.forEach(profile => { profile.hidden = profile.id !== id; });
  }
  function districtFromHash() {
    const name = location.hash.slice(1);
    return profiles.some(profile => profile.id === name) ? name : null;
  }
  chooseDistrict(districtFromHash() || 'wayanad');
  function openDistrict(link) {
    const key = link.dataset.district;
    chooseDistrict(key);
    if (location.hash !== '#' + key) history.replaceState(history.state, '', '#' + key);
    if (window.matchMedia('(max-width:780px)').matches) {
      document.getElementById(key).scrollIntoView({block:'nearest'});
    }
  }
  controls.forEach(link => link.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    openDistrict(link);
  }));
  areas.forEach(area => area.addEventListener('click', () => {
    openDistrict(controls.find(link => link.dataset.district === area.dataset.zone));
  }));
  window.addEventListener('hashchange', () => {
    const district = districtFromHash();
    if (!district) return;
    chooseDistrict(district);
    document.getElementById(district).scrollIntoView({block:'nearest'});
  });
  const credits = document.getElementById('guide-credits');
  all('[href="#guide-credits"]').forEach(link => link.addEventListener('click', () => { credits.open = true; }));
  if (location.hash === '#guide-credits') credits.open = true;

  const methods = all('[data-method]');
  function selectMethod(id) {
    methods.forEach(control => {
      const isCurrent = id === control.dataset.method;
      control.setAttribute('aria-pressed', String(isCurrent));
      document.getElementById(control.getAttribute('aria-controls')).hidden = !isCurrent;
    });
    root.querySelector('.xp-demo').classList.toggle('xp-sticky', id === 'honey');
  }
  selectMethod('washed');
  root.querySelector('.xp-methods').hidden = false;
  methods.forEach(button => button.addEventListener('click', () => selectMethod(button.dataset.method)));

  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const monthControls = root.querySelector('.xp-months');
  // Typical seasonal windows. Actual dates vary from farm to farm.
  const arabicaNotes = [
    "Many farms finish their last rounds of picking this month.",
    "The harvest is usually over. This is a good time to compare the picking dates for each plot.",
    "A spell of rain after a dry stretch can bring the coffee trees into flower.",
    "Some trees are still flowering while others have already begun to set fruit.",
    "Showers after flowering help the young cherries develop.",
    "Look for tiny green fruit where the flowers were.",
    "Young cherries are still green. Even neighbouring plots can be at different stages.",
    "The green cherries are filling out. The branches in deep shade may look different from those in the sun.",
    "The cherries can look full while the seeds inside are still developing.",
    "Some cherries begin to change colour as the picking season approaches.",
    "The first round of picking often starts in November. A branch can carry both ripe and green cherries.",
    "Picking is usually under way. Growers may return to the same trees several times."
];
  const robustaNotes = [
    "January is often a busy picking month in Wayanad.",
    "The final picking rounds can overlap with the first blossom rains for the next crop.",
    "White blossoms may open after the first showers.",
    "Rain soon after flowering helps the tree set fruit.",
    "The gap between flowering and the next rain can vary from one farm to the next.",
    "The fruit is setting. A grower might check how many flowers have turned into cherries.",
    "Look at the branches that flowered first to find the earliest clusters of fruit.",
    "Cherries on different parts of the same tree can vary in size.",
    "Robusta cherries are usually still green at this time of year.",
    "The Robusta harvest generally comes later than the Arabica harvest.",
    "Many farms are still waiting for their first ripe Robusta cherries.",
    "Picking often begins in December. Timing depends on the farm and when the trees flowered."
];
  const seasonalArt = root.querySelector('.xp-season');
  const stages = {
    harvest:'Picking',
    blossom:'Blossom rains',
    rain:'After flowering',
    growing:'Green cherries',
    ripening:'Ripening'
  };
  function pickMonth(index) {
    const stage = ['harvest','blossom','blossom','blossom','rain','rain','growing','growing','growing','ripening','ripening','harvest'][index];
    seasonalArt.dataset.season = stage;
    seasonalArt.classList.remove('xp-turn');
    // Restart the brief botanical transition only in response to a selection.
    if (!seasonalArt.closest('[hidden]')) {
      void seasonalArt.offsetWidth;
      seasonalArt.classList.add('xp-turn');
    }
    document.getElementById('xp-stage').textContent = stages[stage];
    Array.from(monthControls.children).forEach((node,i) => node.setAttribute('aria-pressed', String(i === index)));
    document.getElementById('xp-month').textContent = months[index];
    document.getElementById('xp-arabica').textContent = arabicaNotes[index];
    document.getElementById('xp-robusta').textContent = robustaNotes[index];
  }
  months.forEach((name,index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = name.slice(0,3);
    button.setAttribute('aria-label', name);
    button.setAttribute('aria-controls', 'xp-month-detail');
    button.addEventListener('keydown', e => {
      const target = {ArrowLeft:(index+11)%12, ArrowRight:(index+1)%12, Home:0, End:11}[e.key];
      if (typeof target !== 'number') return;
      e.preventDefault();
      monthControls.children[target].focus();
      pickMonth(target);
    });
    button.addEventListener('click', () => pickMonth(index));
    monthControls.appendChild(button);
  });
  const month = new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata', month:'numeric'}).format(new Date());
  pickMonth(Number(month)-1);
  root.querySelector('.xp-almanac').hidden = false;
  document.getElementById('xp-calendar-hint').hidden = false;
})();
