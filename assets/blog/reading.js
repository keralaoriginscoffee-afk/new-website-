(function () {
  'use strict';
  const one = (selector, box = document) => box.querySelector(selector);
  const many = (selector, box = document) => [...box.querySelectorAll(selector)];
  const grid = one('#ko-guides');
  if (grid) {
    const cards = many('article',grid), query = one('#ko-query'), clear = one('#ko-clear');
    const more = one('.ko-more'), button = one('button',more), count = one('#ko-results');
    const clean = s => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,' ').trim();
    const index = cards.map(c => clean([c.dataset.search||'',one('h3',c).textContent,
      one('h3+p',c).textContent,one('img',c).alt].join(' ')));
    const state = history.state?.koGuideList || {};
    let limit = state.limit || 6;
    query.value = state.q || '';
    function update() {
      const q=clean(query.value), words=q.split(' ');
      let total=0,shown=0;
      cards.forEach((c,i)=>{
        const match=words.every(w=>index[i].includes(w));
        if (match) total++;
        c.hidden = !match || (!q && total>limit);
        if (!c.hidden) shown++;
      });
      count.textContent = !total ? 'No matches. Try a different word.' : q ?
        total+(total===1?' guide found':' guides found') : shown+' of '+total+' guides';
      clear.hidden=!query.value;
      more.hidden=shown>=total;
      button.textContent='Show '+Math.min(6,total-shown)+' more guides';
      try {history.replaceState({...history.state,koGuideList:{q:query.value,limit}},'');} catch(e) {}
    }
    function reset(){query.value='';query.focus();update();}
    query.addEventListener('input',update);
    query.addEventListener('keydown',ev=>{if(ev.key==='Escape')reset();});
    clear.addEventListener('click',reset);
    button.addEventListener('click',()=>{
      const next=cards[limit];
      limit+=6;
      update();
      if(next){
        one('h3 a',next).focus({preventScroll:true});
        next.scrollIntoView({block:'start'});
      }
    });
    one('.ko-find').hidden=false;
    update();
  }
  const dialog=one('.ko-zoom');
  if (dialog && dialog.showModal) {
    many('.ko-enlarge').forEach(a=>a.addEventListener('click',ev=>{
      if (ev.metaKey||ev.ctrlKey||ev.shiftKey) return;
      ev.preventDefault();
      const im=one('img',a).cloneNode(false);
      im.loading='eager';
      one('figure div',dialog).replaceChildren(im);
      one('figcaption',dialog).replaceWith(one('figcaption',a.parentElement).cloneNode(true));
      dialog.showModal();
    }));
    dialog.addEventListener('click',ev=>{if(ev.target===dialog)dialog.close();});
  }
  const toc=one('.ko-story .j-toc');
  if(toc) {
    if(window.matchMedia('(max-width:760px)').matches)one('details',toc).open=false;
    const items=many('a',toc).map(a=>[a,document.getElementById(a.hash.slice(1))]);
    let current,scheduled=false;
    function mark(){
      let active=items[0][0];
      for (const [link,section] of items) if(section.getBoundingClientRect().top<Math.max(135,window.innerHeight*.27)) active=link;
      if(current!==active){
        if(current)current.removeAttribute('aria-current');
        active.setAttribute('aria-current','location');current=active;
      }
      scheduled=false;
    }
    window.addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(mark);}},{passive:true});
    mark();
  }
})();

(function () {
  "use strict";
  const format = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 3 });
  function number(x) {
    return x !== 0 && Math.abs(x) < 0.001 ? x.toPrecision(2) : format.format(x);
  }
  function share(a, b) { return number(a / b * 100) + "%"; }
  function start(tool) {
    if (tool.dataset.koReady) return;
    const kind = tool.dataset.koTool;
    const reveal = tool.querySelector("[hidden]");
    if (!reveal) return;
    const reset = tool.querySelector("[data-reset]");
    const output = tool.querySelector("output");
    const inputs = Array.from(tool.querySelectorAll("input"));
    let update;
    if (kind === "list") {
      update = function () {
        const count = inputs.filter(el => el.checked).length;
        output.textContent = count === inputs.length ? output.dataset.done : count + " of " + inputs.length + " checked";
      };
    } else if (kind === "enquiry") {
      const choices = [
        "I have a question about plant health. Which photographs or field notes would help you assess the issue?",
        "I would like to arrange a soil test. Which laboratory should I contact, and how should I collect and label the samples?",
        "I am looking for planting material suited to my farm. Who can advise on suitable selections and reliable nursery sources?",
        "I would like to attend a grower training session. Are any dates available, and how can I register?"
      ];
      const textarea = tool.querySelector("textarea");
      const topic = tool.querySelector("select");
      const status = tool.querySelector('[role="status"]');
      update = function () {
        const area = inputs[0].value.trim();
        const coffee = inputs[1].value.trim();
        textarea.value = "Hello, I grow " + (coffee || "coffee") + (area ? " near " + area : "") + ". " + choices[topic.selectedIndex] + " Please let me know which office can help. Thank you.";
        status.textContent = "";
      };
      tool.querySelector("[data-copy]").addEventListener("click", async function () {
        try {
          await navigator.clipboard.writeText(textarea.value);
          status.textContent = "Enquiry copied.";
        } catch (err) {
          textarea.focus();
          textarea.select();
          status.textContent = "Text selected. Choose Copy on your device.";
        }
      });
    } else {
      update = function () {
        const [a, b] = inputs.map(el => el.valueAsNumber);
        const bad = inputs.find(el => !el.validity.valid || !Number.isFinite(el.valueAsNumber));
        inputs.forEach(el => el.removeAttribute("aria-invalid"));
        if (bad) {
          bad.setAttribute("aria-invalid", "true");
          output.textContent = bad.validity.stepMismatch ? "Enter a whole number for each count." :
            bad.validity.rangeUnderflow ? "Enter at least " + bad.min + " in the highlighted field." :
            bad.validity.rangeOverflow ? "Enter up to " + format.format(+bad.max) + " in the highlighted field." : "Enter both numbers to calculate.";
          return;
        }
        if (kind === "pool" && a + b === 0) {
          output.textContent = "Enter at least one delivery above zero.";
          return;
        }
        if (["fruit", "berry", "curing"].includes(kind) && b > a) {
          inputs[1].setAttribute("aria-invalid", "true");
          output.textContent = kind === "fruit" ? "Check the counts. There are more fruits than flowers." :
            kind === "berry" ? "The affected count exceeds the sample size." :
            "Check that the returned and delivered weights cover the same lot.";
          return;
        }
        const results = {
          fruit: () => share(b, a) + " fruit set",
          berry: () => share(b, a) + " showed holes",
          curing: () => share(b, a) + " recovery",
          moisture: () => number(a * b / 100) + " g of water",
          pool: () => share(a, a + b) + " of " + number(a + b) + " kg"
        };
        output.textContent = results[kind]();
      };
    }
    tool.addEventListener("input", update);
    tool.addEventListener("change", update);
    if (reset) reset.addEventListener("click", function () {
      inputs.forEach(el => {
        if (el.type === "checkbox") el.checked = false;
        else el.value = el.defaultValue;
      });
      update();
    });
    update();
    reveal.hidden = false;
    tool.dataset.koReady = "1";
  }
  function init() { document.querySelectorAll(".ko-lab[data-ko-tool]").forEach(start); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
}());
