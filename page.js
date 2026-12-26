const $ = (q, el = document) => el.querySelector(q), all = q => [...document.querySelectorAll(q)];
const moves = document.documentElement.classList.contains('moves');

$('#save').addEventListener('click', () => print());

// Wide screens: one laptop stays in view, and its screen scrolls to the project you are reading.
{
  const section = $('#projects'), articles = all('#projects article');
  const laptop = document.createElement('div');
  laptop.className = 'laptop';
  laptop.innerHTML = '<div class="panel"></div><div class="base"></div>';
  const screens = articles.map(article => {
    const link = $('.shot', article).cloneNode(true);
    link.className = 'after';
    $('img', link).loading = 'eager';
    if (/prism|nova/.test($('img', link).src)) link.classList.add('fill');
    laptop.firstChild.append(link);
    return link;
  });
  $('h2', section).after(laptop);
  section.classList.add('live');
  const show = now => screens.forEach((link, i) => {
    link.classList.toggle('before', i < now);
    link.classList.toggle('after', i > now);
  });
  show(0);
  const reading = new IntersectionObserver(list => list.forEach(e => e.isIntersecting && show(articles.indexOf(e.target))), { rootMargin: '-50% 0px -50% 0px' });
  articles.forEach(article => reading.observe(article));
}

// Things arrive when they come into view: prints get pinned, screenshots open, the big number counts up.
if (moves) {
  const seen = new IntersectionObserver(list => {
    list.filter(e => e.isIntersecting || e.boundingClientRect.top < 0)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
      .forEach((e, i) => {
        seen.unobserve(e.target);
        e.target.style.setProperty('--d', Math.min(i, 5) * .13 + 's');
        e.target.classList.add('in');
        if (e.target.matches('.count')) count(e.target);
      });
  }, { rootMargin: '0px 0px -12% 0px' });
  all('.print, .shot, .count, mark, .keyboard, .pass, .laptop, footer').forEach(el => seen.observe(el));

  // the gentle sway only runs while the board is on screen
  new IntersectionObserver(([e]) => $('.board').classList.toggle('still', !e.isIntersecting)).observe($('.board'));
}

function count(el) {
  const end = 1500, start = performance.now(), time = 1300;
  (function step(now) {
    const t = Math.min((now - start) / time, 1);
    el.textContent = Math.round(end * (1 - (1 - t) ** 4)).toLocaleString('en-US');
    if (t < 1) requestAnimationFrame(step);
  })(start);
}

// Click a print: the photo grows out of the board, and shrinks back when closed.
const big = $('.big'), pic = $('img', big), text = $('p', big);
let from;
const morph = change => moves && document.startViewTransition ? document.startViewTransition(change) : (change(), null);

all('.open').forEach(button => button.addEventListener('click', () => {
  from = $('img', button);
  from.style.viewTransitionName = 'photo';
  morph(() => {
    from.style.viewTransitionName = '';
    pic.src = from.src; pic.alt = from.alt;
    pic.width = from.getAttribute('width'); pic.height = from.getAttribute('height');
    const cap = button.nextElementSibling;
    text.textContent = $('h3', cap).textContent + '. ' + $('p', cap).textContent;
    pic.style.viewTransitionName = 'photo';
    big.showModal();
  });
}));

function close() {
  if (!big.open) return;
  const done = morph(() => {
    pic.style.viewTransitionName = '';
    big.close();
    from.style.viewTransitionName = 'photo';
  });
  if (done) done.finished.finally(() => from.style.viewTransitionName = ''); else from.style.viewTransitionName = '';
}
big.addEventListener('cancel', e => { e.preventDefault(); close(); });
big.addEventListener('click', e => { if (e.target !== pic && e.target !== text) close(); });
