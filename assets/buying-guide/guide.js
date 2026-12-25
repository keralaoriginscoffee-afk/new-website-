(() => {
  "use strict";
  const one = (s, scope = document) => scope.querySelector(s);
  const many = (s, scope = document) => Array.from(scope.querySelectorAll(s));
  const display = (s, text) => { one(s).textContent = text; };
  const menu = one(".mobile-menu");
  document.addEventListener("click", e => {
    if (!menu.contains(e.target) || e.target.closest("a")) menu.open = false;
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && menu.open) {
      menu.open = false;
      one("summary", menu).focus();
    }
  });

  const shots = one(".shots");
  const photos = many("img", shots);
  const dots = many(".dots button");
  let current = 0;
  function showPhoto(i) {
    current = (i + photos.length) % photos.length;
    photos.forEach((img, j) => {
      img.hidden = j !== current;
      img.classList.toggle("change", j === current);
      dots[j].setAttribute("aria-pressed", String(current === j));
    });
    display("#photo-n", String(current + 1).padStart(2, "0"));
    display("#photo-caption", photos[current].dataset.caption);
  }
  dots.forEach((dot, i) => {
    dot.addEventListener("click", () => showPhoto(i));
    dot.addEventListener("keydown", e => {
      if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
      e.preventDefault();
      showPhoto(current + (e.key === "ArrowLeft" ? -1 : 1));
      dots[current].focus();
    });
  });
  one(".dots").hidden = false;
  let touch;
  shots.addEventListener("touchstart", e => {
    touch = e.touches.length === 1 ? e.touches[0] : null;
  }, {passive:true});
  shots.addEventListener("touchend", e => {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX - touch.clientX;
    const dy = e.changedTouches[0].clientY - touch.clientY;
    if (Math.abs(dx) > 42 && Math.abs(dx) > 1.6 * Math.abs(dy)) showPhoto(current + (dx > 0 ? -1 : 1));
    touch = null;
  }, {passive:true});
  shots.addEventListener("touchcancel", () => {touch = null;});

  const profiles = {
    body: {
      from:"Rose Garden · Meppadi, Wayanad", coffee:"Wayanad Robusta",
      ask:"a full-bodied Wayanad Robusta like Rose Garden’s", taste:"a rich cup with milk",
      why:"The Rose Garden growers prepared both washed and honey lots. If you usually add milk, ask which current lot will hold its flavour in your cup."
    },
    clear: {
      from:"Pampadumpara Estate · Idukki", coffee:"Washed Arabica",
      ask:"a washed Arabica like Pampadumpara’s SLN 9", taste:"a clean, lighter cup",
      why:"Start with the washed SLN 9 we tasted from Idukki. Ask for a current lot that tastes clear and delicate as the coffee cools."
    },
    fruit: {
      from:"Windermere Estate · Near Munnar", coffee:"Natural Arabica",
      ask:"a natural Arabica like Windermere’s", taste:"a fruity, sweet cup",
      why:"Windermere dried these cherries whole. Ask which current lot has the fruit notes you enjoy, from fresh berries to dried fruit."
    },
    unusual: {
      from:"Terra Vagamon Conservancy · Vagamon", coffee:"Vagamon Excelsa",
      ask:"an Excelsa like the one from Terra Vagamon Conservancy", taste:"trying something unusual",
      why:"A previous lot fermented in a cave for five days. Ask what’s distinctive about this harvest and how it compares with the last one."
    }
  };
  const brews = {
    filter:["a South Indian filter","Taste a spoonful of the decoction before adding milk. Ask for a grind that suits the holes in your filter."],
    pour:["a pour-over dripper","Brew a small cup first. Taste it warm, then leave a few sips to cool and compare the sweetness."],
    press:["a French press","Let the grounds settle before pouring. Try the first sip without milk to judge the texture."],
    machine:["an espresso machine","Ask for the roaster’s starting dose, espresso yield and resting time for this batch."],
    moka:["a moka pot","Use gentle heat, fill the basket loosely and take the pot off the heat before it sputters."],
    aero:["an AeroPress","Brew a short concentrate. Dilute a little at a time until you find the strength you like."],
    cold:["a cold brew setup","Taste the chilled brew before adding ice. Ask whether the roaster has tested this coffee cold."],
    new:["","Tell us if you have a grinder at home. We can suggest a starting method for this coffee."]
  };
  const draft = one("#draft");
  const method = one("#method");
  const email = one("#email");
  const wa = one("#whatsapp");
  const personalise = one("#personalise");
  let message = "";
  let edited = false;
  let matched = false;
  function refreshLinks() {
    const text = encodeURIComponent(draft.value.trim());
    wa.href = "https://wa.me/919847599828?text=" + text;
    email.href = "mailto:keralaoriginscoffee@gmail.com?subject=Kerala%20coffee%20enquiry&body=" + text;
  }
  function useResult() {
    matched = true;
    draft.value = message;
    edited = false;
    refreshLinks();
    one(".personalise").hidden = true;
  }
  function suggest() {
    const p = profiles[one('input[name="taste"]:checked').value];
    const [brewer, tip] = brews[method.value];
    display("#profile-from", p.from);
    display("#profile-coffee", p.coffee);
    display("#profile-why", p.why);
    display("#profile-tip", tip);
    const equipment = brewer ? "I use " + brewer + "." : "I’m choosing a brewing method.";
    message = "Hello Kerala Origins, I enjoy " + p.taste + ". " + equipment + " Does Bermito have " + p.ask + " available or coming soon? Could you share the farm, process, roast date and brewing advice for the closest match?";
    if (edited) {
      one(".personalise").hidden = false;
    } else if (matched) {
      useResult();
    }
  }
  draft.readOnly = false;
  draft.addEventListener("input", () => {
    edited = true;
    one(".personalise").hidden = false;
    refreshLinks();
  });
  const apply = () => {
    if (!edited || !draft.value.trim() || draft.value === draft.defaultValue) {
      useResult();
    } else {
      one(".personalise").hidden = false;
    }
  };
  one("#use-choice").addEventListener("click", apply);
  personalise.addEventListener("click", () => {
    useResult();
    draft.focus();
  });
  one(".picker").addEventListener("change", () => {
    matched = true;
    suggest();
  });
  one(".match-ui").hidden = false;
  suggest();
  refreshLinks();
  const checks = many("#agreement input");
  function checkProgress() {
    const n = checks.filter(c => c.checked).length;
    display("#count", n === checks.length ? "All four details checked." : n + " of " + checks.length + " details checked");
  }
  checks.forEach(c => c.addEventListener("change", checkProgress));
  one("#count").hidden = false;
  checkProgress();
  const sections = many(".jump a").map(a => [a, document.getElementById(a.hash.slice(1))]);
  const progress = one("#progress");
  let active, frame;
  function onScroll() {
    frame = 0;
    const bound = document.documentElement.scrollHeight - window.innerHeight;
    const frac = Math.min(1, Math.max(0, window.scrollY / (bound || 1)));
    progress.style.transform = "scaleX(" + frac + ")";
    let currentLink = null;
    sections.forEach(([link, section]) => {
      if (section.getBoundingClientRect().top < Math.max(120, window.innerHeight * .3)) currentLink = link;
    });
    if (frac > .99) currentLink = sections[sections.length - 1][0];
    if (currentLink === active) return;
    if (active) active.removeAttribute("aria-current");
    active = currentLink;
    if (active) {
      active.setAttribute("aria-current","location");
    }
  }
  function update() { if (!frame) frame = requestAnimationFrame(onScroll); }
  window.addEventListener("scroll", update, {passive:true});
  window.addEventListener("resize", update);
  window.addEventListener("load", update);
  document.addEventListener("toggle", update, true);
  function openDestination() {
    const anchor = document.getElementById(location.hash.slice(1));
    const details = anchor && anchor.closest("details");
    if (details && !details.open) {
      details.open = true;
      requestAnimationFrame(() => anchor.scrollIntoView());
    }
  }
  window.addEventListener("hashchange", openDestination);
  openDestination();
  update();
})();
