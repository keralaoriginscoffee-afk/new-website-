/* The entire archive remains readable when scripts are disabled. */
(function () {
  'use strict';
  const grid = document.getElementById('producer-grid');
  if (!grid) return;
  const find = document.getElementById('ko-find');
  const species = document.getElementById('ko-species');
  const count = document.getElementById('producer-count');
  const controls = document.querySelector('.pd-filters');
  const clear = document.getElementById('ko-reset');
  const buttons = Array.from(controls.querySelectorAll('button[data-edition-filter]'));
  const words = str => str.toLowerCase().normalize('NFC').replace(/[\u200c\u200d]/g,'').replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim();
  const aliases = {wayanad:'വയനാട്',idukki:'ഇടുക്കി',palakkad:'പാലക്കാട്',kollam:'കൊല്ലം',kochi:'കൊച്ചി',kozhikode:'കോഴിക്കോട്',meppadi:'മേപ്പാടി',vagamon:'വാഗമൺ',munnar:'മൂന്നാർ',arabica:'അറബിക്ക',robusta:'റോബസ്റ്റ റോബസ്റ്റാ',excelsa:'എക്സൽസ എക്സെൽസ',washed:'വാഷ്ഡ്',honey:'ഹണി',natural:'നാച്വറൽ'};
  const cards = Array.from(grid.querySelectorAll('[data-producer-editions]')).map(el => {
    const kinds = el.dataset.species;
    const synonyms = (kinds.includes('A') ? ' arabica ' : '') +
      (kinds.includes('R') ? ' robusta canephora canefora ' : '') +
      (kinds.includes('E') ? ' excelsa ' : '');
    const text = Array.from(el.querySelectorAll('.pd-card-top span:first-child,h3,.pd-description,.pd-coffees li,.pd-place')).map(node => node.textContent).join(' ');
    const city = el.dataset.producerEditions.split(' ');
    const venues = (city.includes('kochi') ? ' Fort Kochi Cochin Club tasting' : '') +
      (city.includes('kozhikode') ? ' Kozhikode Calicut Sukoru tasting' : '');
    const original = words(text+' '+el.dataset.region+synonyms+venues);
    const local = Object.keys(aliases).filter(k=>original.includes(k)).map(k=>aliases[k]).join(' ');
    return {el, kinds, city, text:original+' '+words(local)};
  });
  let edition = 'all';
  const source = new URL(location.href);
  const district = source.searchParams.get('district');
  if (district && ['idukki','wayanad','palakkad','kollam'].includes(district.toLowerCase())) {
    find.value = district[0].toUpperCase() + district.slice(1).toLowerCase();
  }
  function update() {
    let shown = 0;
    const tokens = words(find.value).split(' ');
    for (const {el, kinds, city, text} of cards) {
      el.hidden = !(tokens.every(t => text.includes(t) || text.replaceAll(' ','').includes(t)) && kinds.includes(species.value) &&
        (edition === 'all' || city.includes(edition)));
      if (!el.hidden) shown++;
    }
    buttons.forEach(b => b.setAttribute('aria-pressed', String(edition === b.dataset.editionFilter)));
    count.textContent = shown ? shown+' of '+cards.length+' profiles' : 'No profiles match. Try another name or clear the filters.';
  }
  function clearDistrict() {
    const url = new URL(location.href);
    if (!url.searchParams.has('district')) return;
    url.searchParams.delete('district');
    history.replaceState(history.state,'',url);
  }
  function reset() {
    edition = 'all';
    find.value = '';
    species.value = '';
    update();
    clearDistrict();
  }
  function reveal() {
    const match = cards.find(({el}) => el.id === location.hash.slice(1));
    if (!match || !match.el.hidden) return;
    reset();
    requestAnimationFrame(() => match.el.scrollIntoView({block:'start'}));
  }
  find.addEventListener('input', () => { update(); clearDistrict(); });
  species.addEventListener('change',update);
  clear.addEventListener('click', () => { reset(); find.focus(); });
  buttons.forEach(b => b.addEventListener('click', () => { edition = b.dataset.editionFilter; update(); }));
  addEventListener('hashchange',reveal);
  addEventListener('pageshow',() => {update(); reveal();});
  controls.hidden = false;
  document.querySelector('.ko-search').hidden = false;
  update();
  reveal();
}());
