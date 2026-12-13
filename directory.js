(function () {
  'use strict';
  const byId = id => document.getElementById(id);
  const directory = byId('producer-directory');
  const cards = Array.from(directory.querySelectorAll('.pd-card'));
  const groups = Array.from(directory.querySelectorAll('.pd-group'));
  const buttons = Array.from(directory.querySelectorAll('[data-edition-filter]'));
  const selects = Array.from(directory.querySelectorAll('[data-filter]'));
  const search = byId('pd-search');
  const farm = byId('pd-farm');
  const message = byId('pd-message');
  const draft = byId('pd-mailto');
  const sourcing = byId('sourcing');
  const guide = sourcing.querySelector('.pd-guide');
  const searchIndex = cards.map(card =>
    Array.from(card.querySelectorAll('h3, .pd-place, .pd-description, .pd-coffees li'))
      .map(el => el.textContent).join(' ').toLowerCase());
  let city = 'all';

  const panel = byId('pd-panel');
  const open = byId('pd-open');
  const views = directory.querySelectorAll('[data-view]');
  let postcard = true;
  const tracks = groups.map(group => {
    const rail = group.querySelector('.pd-grid');
    const pager = group.querySelector('.pd-pager');
    const [prev, next] = pager.querySelectorAll('button');
    const position = pager.querySelector('.pd-position');
    const shown = () => Array.from(rail.querySelectorAll('.pd-card:not([hidden])'));
    const leftOf = card => card.offsetLeft;
    function refresh() {
      const cardsHere = shown();
      const scrollable = postcard && !group.hidden && rail.scrollWidth - rail.clientWidth > 3;
      pager.hidden = !scrollable;
      if (!scrollable) { rail.removeAttribute('tabindex'); return; }
      rail.tabIndex = 0;
      prev.disabled = rail.scrollLeft < 3;
      next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 3;
      const inFrame = cardsHere.filter(card => {
        const center = leftOf(card) + card.offsetWidth / 2 - rail.scrollLeft;
        return center > 0 && center < rail.clientWidth;
      });
      if (!inFrame.length) return;
      const first = cardsHere.indexOf(inFrame[0]) + 1;
      const range = inFrame.length < 2 ? first : first + '–' + (first + inFrame.length - 1);
      const label = range + ' / ' + cardsHere.length;
      if (position.textContent !== label) position.textContent = label;
    }
    function move(step) {
      const first = shown()[0];
      if (!first) return;
      rail.scrollBy({
        left: step * (first.offsetWidth + parseFloat(getComputedStyle(rail).columnGap)),
        behavior: window.matchMedia('(prefers-reduced-motion:reduce)').matches ||
          document.documentElement.classList.contains('ko-motion-paused') ? 'instant' : 'smooth'
      });
    }
    prev.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    rail.addEventListener('scroll', refresh, {passive:true});
    rail.addEventListener('keydown', event => {
      if (!postcard || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      move(event.key === 'ArrowRight' ? 1 : -1);
    });
    if ('ResizeObserver' in window) new ResizeObserver(refresh).observe(rail);
    return {rail, refresh};
  });
  function positionTracks(reset) {
    tracks.forEach(({rail, refresh}) => {
      if (reset) rail.scrollLeft = 0;
      refresh();
    });
  }
  function switchMode(mode) {
    postcard = mode === 'postcards';
    directory.classList.toggle('is-postcards', postcard);
    directory.classList.toggle('is-list', !postcard);
    views.forEach(view => view.setAttribute('aria-pressed', String(view.dataset.view === mode)));
    positionTracks(false);
  }
  views.forEach(view => view.addEventListener('click', () => switchMode(view.dataset.view)));
  open.addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    filter();
    open.setAttribute('aria-expanded', String(!panel.hidden));
  });
  panel.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    panel.hidden = true;
    filter();
    open.setAttribute('aria-expanded', 'false');
    open.focus();
  });
  window.addEventListener('resize', () => positionTracks(false));
  switchMode('postcards');

  function selectKnown(select, slug) {
    select.value = Array.from(select.options).some(opt => opt.value === slug) ? slug : '';
  }

  function updateAddress(push, hash) {
    const url = new URL(location.href);
    // Only the directory choices are shareable. Never save typed text in the URL.
    const choices = {city: city === 'all' ? '' : city, farm: farm.value};
    selects.forEach(select => { choices[select.dataset.filter] = select.value; });
    Object.entries(choices).forEach(([key, value]) => {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    });
    if (hash) url.hash = hash;
    if (url.href !== location.href) {
      if (push) history.pushState(null, '', url.href);
      else history.replaceState(null, '', url.href);
    }
  }

  function filter(reset = false) {
    const query = search.value.toLowerCase().trim().split(/\s+/);
    let visible = 0;
    cards.forEach((card, i) => {
      const matchCity = city === 'all' || card.dataset.producerEditions.split(' ').includes(city);
      const matchDetails = selects.every(select => !select.value ||
        card.dataset[select.dataset.filter].split(' ').includes(select.value));
      card.hidden = !(matchCity && matchDetails && query.every(word => searchIndex[i].includes(word)));
      if (!card.hidden) visible++;
    });
    groups.forEach(group => { group.hidden = !group.querySelector('.pd-card:not([hidden])'); });
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.editionFilter === city)));
    const total = selects.filter(select => select.value).length + Number(city !== 'all');
    open.querySelector('span').textContent = total ? 'Filters (' + total + ')' : 'Filters';
    byId('producer-count').closest('.pd-summary').hidden = !(total || query[0] || !panel.hidden);
    positionTracks(reset === true);
    byId('pd-empty').hidden = visible !== 0;
    byId('producer-count').textContent = visible === 0 ? 'No matching entries' :
      visible + ' of ' + cards.length + ' entries';
  }
  function clear() {
    city = 'all';
    selects.forEach(select => { select.value = ''; });
    search.value = '';
    filter(true);
  }
  function applyFilters() {
    filter(true);
    updateAddress(false, 'producer-directory');
  }
  buttons.forEach(button => button.addEventListener('click', () => {
    city = button.dataset.editionFilter;
    applyFilters();
  }));
  selects.forEach(select => select.addEventListener('change', applyFilters));
  search.addEventListener('input', () => filter(true));
  byId('pd-reset').addEventListener('click', () => {
    clear();
    updateAddress(false, 'producer-directory');
  });

  // Build a draft in the visitor’s own mail client. No request is sent here.
  function prepareDraft() {
    const name = farm.value ? farm.selectedOptions[0].textContent : 'Kerala coffee';
    const subject = 'Sourcing enquiry — ' + name;
    const intro = farm.value ? 'I’m interested in coffee from ' + name + '.\r\n' : '';
    const body = 'Hello Kerala Origins,\r\n\r\n' + intro + message.value.replace(/\r?\n/g, '\r\n');
    draft.href = 'mailto:keralaoriginscoffee@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    guide.href = '/buy-kerala-specialty-coffee' + (farm.value ? '?farm=' + encodeURIComponent(farm.value) : '');
  }
  message.addEventListener('input', prepareDraft);
  farm.addEventListener('change', () => {
    prepareDraft();
    updateAddress(false, 'sourcing');
  });
  directory.querySelectorAll('.pd-ask').forEach(link => link.addEventListener('click', event => {
    if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    selectKnown(farm, link.dataset.farm);
    prepareDraft();
    updateAddress(true, 'sourcing');
    sourcing.open = true;
    sourcing.querySelector('summary').focus({preventScroll:true});
    sourcing.scrollIntoView({block:'start'});
  }));
  function restore() {
    const params = new URLSearchParams(location.search);
    city = buttons.some(button => button.dataset.editionFilter === params.get('city')) ? params.get('city') : 'all';
    selects.forEach(select => selectKnown(select, params.get(select.dataset.filter)));
    selectKnown(farm, params.get('farm'));
    sourcing.open = ['#sourcing', '#source'].includes(location.hash) || (!location.hash && !!farm.value);
    prepareDraft();
    filter();
    const target = cards.find(card => card.id === location.hash.slice(1));
    if (target) {
      if (target.hidden) {
        clear();
        updateAddress(false);
      }
      const alignLinkedCard = () => {
        const rail = target.closest('.pd-grid');
        if (postcard) rail.scrollTo({left: target.offsetLeft - 12, behavior:'instant'});
        const top = (postcard ? target.closest('.pd-group').querySelector('.pd-row-head') : target).getBoundingClientRect().top;
        const nav = document.querySelector('.nav');
        window.scrollBy({top: top - (nav ? nav.offsetHeight : 75) - 12, behavior:'instant'});
      };
      requestAnimationFrame(alignLinkedCard);
      if (document.readyState !== 'complete') window.addEventListener('load', () => {
        if (location.hash.slice(1) === target.id) requestAnimationFrame(alignLinkedCard);
      }, {once:true});
    }
  }
  // Keep pasted links, browser history and the native disclosure in sync.
  sourcing.addEventListener('toggle', () => {
    if (!sourcing.open && ['#sourcing','#source'].includes(location.hash)) {
      const url = new URL(location.href);
      url.hash = 'producer-directory';
      url.searchParams.delete('farm');
      history.replaceState(null, '', url.href);
    }
  });
  window.addEventListener('popstate', restore);
  window.addEventListener('hashchange', restore);
  directory.querySelector('.pd-toolbar').hidden = false;
  byId('pd-draft-fields').hidden = false;
  restore();

  // Retain native validation as a fallback, and display a persistent bilingual explanation.
  const form = byId('prForm');
  const phone = byId('phone');
  const warning = byId('pd-phone-error');
  function validatePhone(showWarning) {
    const value = phone.value.trim().replace(/[\s()\-]/g, '');
    const local = /^(?:0|91)?[1-9]\d{9}$/.test(value);
    const abroad = /^\+[1-9]\d{6,14}$/.test(value);
    const valid = value.startsWith('+91') ? /^\+91[1-9]\d{9}$/.test(value) : local || abroad;
    phone.setCustomValidity(valid ? '' : 'Enter a valid phone number. ശരിയായ ഫോൺ നമ്പർ നൽകുക.');
    const show = !valid && showWarning;
    warning.hidden = !show;
    if (show) phone.setAttribute('aria-invalid', 'true');
    else phone.removeAttribute('aria-invalid');
  }
  phone.addEventListener('invalid', () => validatePhone(true));
  phone.addEventListener('input', () => validatePhone(!warning.hidden));
  phone.addEventListener('change', () => validatePhone(true));
  phone.addEventListener('blur', () => validatePhone(!!phone.value));
  form.addEventListener('reset', () => {
    phone.setCustomValidity('');
    phone.removeAttribute('aria-invalid');
    warning.hidden = true;
  });
  form.addEventListener('keydown', event => {
    if (event.key === 'Enter' && event.target.tagName === 'INPUT' && !event.isComposing) event.preventDefault();
  });
  form.addEventListener('submit', event => {
    validatePhone(true);
    if (!phone.reportValidity()) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);
})();
