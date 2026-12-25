/* Personal tasting notes stay in this page. */
(function () {
  'use strict';
  const card = document.getElementById('two-cups');
  if (!card) return;
  const output = card.querySelector('output');
  card.addEventListener('change', () => {
    const data = new FormData(card);
    const body = data.get('body');
    const finish = data.get('finish');
    if (!body || !finish) return;
    const voice = choice => 'the ' + choice.toLowerCase() + ' cup';
    let result;
    if (body === 'Similar' && finish === 'Similar') {
      result = 'A close pair. Smell the cups again as they cool. Can you tell them apart by aroma?';
    } else if (body === 'Similar') {
      result = 'Similar body, with a longer finish in ' + voice(finish) + '. What lingers?';
    } else if (finish === 'Similar') {
      result = 'Both finishes last about as long, but ' + voice(body) + ' feels fuller. Try each with a little milk.';
    } else if (body === finish) {
      result = 'You chose ' + voice(body) + ' for both body and finish. Will you pick it again when it cools?';
    } else {
      result = 'You found more body in ' + voice(body) + ' and a longer finish in ' + voice(finish) + '. Which would you make again?';
    }
    output.hidden = false;
    output.textContent = result;
  });
  card.addEventListener('reset', () => {
    output.hidden = true;
    output.textContent = '';
  });
}());
