const $ = (q, el = document) => el.querySelector(q), all = q => [...document.querySelectorAll(q)];
const moves = document.documentElement.classList.contains('moves');

// Mobiles and tablets: one thing stays in view while the texts belonging to it pass. Each text fades in from below and fades out
// before it gets away, and halfway up the free space the next one takes over.
const small = matchMedia('(max-width:62.5em)');
const follow = (still, texts, turn) => {
  let on, edge, room, asked, current = 0;
  const part = v => Math.min(1, Math.max(0, v));
  const place = () => {
    asked = 0;
    const boxes = texts.map(text => text.getBoundingClientRect());
    let now = 0;
    boxes.forEach(({ top, bottom }, i) => {
      if (i && top < edge + room * .5) now = i;
      const come = i ? part((edge + room * .98 - top) / (room * .2)) : 1;
      const go = texts[i + 1] ? part((bottom - edge - room * .06) / (room * .2)) : 1;
      texts[i].style.setProperty('--seen', Math.min(come, go).toFixed(2));
    });
    if (now !== current) turn(current = now);
  };
  const measure = () => {
    on = small.matches && still.offsetHeight > 0;
    if (!on) return texts.forEach(text => text.style.removeProperty('--seen'));
    const beside = still.getBoundingClientRect().right <= texts[0].getBoundingClientRect().left;
    edge = (parseFloat(getComputedStyle(still).top) || 0) + (beside ? 0 : still.offsetHeight);
    room = innerHeight - edge;
    place();
  };
  new ResizeObserver(measure).observe(still);
  addEventListener('resize', measure);
  addEventListener('scroll', () => { if (on) asked ||= requestAnimationFrame(place); }, { passive: true });
};

// One laptop stays in view, and its screen scrolls to the project you are reading.
{
  const section = $('#projects'), articles = all('#projects article');
  const laptop = document.createElement('div');
  laptop.className = 'laptop';
  laptop.innerHTML = '<div class="panel"></div><div class="base"></div>';
  const screens = articles.map(article => {
    const link = $('.shot', article).cloneNode(), picture = new Image(), { src, alt } = $('.shot img', article), { film } = link.dataset;
    link.className = film ? 'after fill' : 'after';
    picture.alt = film ? $('h3', article).textContent + ' in use' : alt;
    picture.dataset.src = film ? film + '.webp' : src;  // with a film, the picture is its first moment
    link.append(picture);
    if (film && moves && !navigator.connection?.saveData) {
      const video = document.createElement('video');
      Object.assign(video, { muted: true, playsInline: true, preload: 'none' });
      video.setAttribute('aria-hidden', true);
      link.append(video);
    }
    laptop.firstChild.append(link);
    return link;
  });
  $('h2', section).after(laptop);
  section.classList.add('live');
  // its pictures are fetched together shortly before it comes into view, so none slides in empty
  const near = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    near.disconnect();
    screens.forEach(link => { const picture = $('img', link); picture.src = picture.dataset.src; });
  }, { rootMargin: '150% 0px' });
  near.observe(laptop);
  // a film is fetched when you reach its project, plays through once and rests; pointing at the laptop plays it again
  let current = 0, watching = false, fresh = true;
  const roll = () => screens.forEach((link, i) => {
    const video = $('video', link);
    if (!video) return;
    if (i !== current || !watching) return video.pause();
    if (!video.src) video.src = link.dataset.film + '.mp4';
    if (fresh) video.currentTime = 0;
    // a phone that saves battery plays nothing by itself: then the picture stays
    if (fresh || !video.ended) video.play().catch(e => { if (e.name === 'NotAllowedError') video.remove(); });
    fresh = false;
  });
  const show = now => {
    screens.forEach((link, i) => {
      link.classList.toggle('before', i < now);
      link.classList.toggle('after', i > now);
    });
    if (now !== current) { current = now; fresh = true; roll(); }
  };
  show(0);
  new IntersectionObserver(([e]) => {
    watching = e.intersectionRatio > .4;
    fresh ||= !watching;
    roll();
  }, { threshold: [0, .4, .41] }).observe(laptop);
  laptop.addEventListener('pointerenter', () => { const video = $('video', screens[current]); if (video?.ended) { fresh = true; roll(); } });
  const reading = new IntersectionObserver(list => list.forEach(e => e.isIntersecting && !small.matches && show(articles.indexOf(e.target))), { rootMargin: '-50% 0px -50% 0px' });
  const read = () => articles.forEach(article => { reading.unobserve(article); reading.observe(article); });
  read();
  small.addEventListener('change', read);
  if (moves) follow(laptop, articles, show);
}

// Mobiles and tablets: one ID card for both roles. It arrives blank, gets printed, and turns over to its other side for the second role.
if (moves) {
  const roles = all('.roles .role'), badge = document.createElement('div');
  badge.className = 'badge';
  badge.setAttribute('aria-hidden', true);  // the cards in the text stay there for screen readers
  badge.innerHTML = `<div class="hang"><div class="turn">${roles.map(role => `<div class="face">${$('.pass', role).innerHTML}</div>`).join('')}</div></div>`;
  $('.roles').prepend(badge);
  follow(badge, roles, now => badge.classList.toggle('over', now > 0));
  const arrival = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    arrival.disconnect();
    badge.classList.add('in');
  }, { threshold: .6 });
  arrival.observe(badge);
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
  // it holds its final width meanwhile, so the heading never jumps to another line
  el.style.cssText = `display:inline-block;text-align:right;min-width:${el.getBoundingClientRect().width}px`;
  (function step(now) {
    const t = Math.min((now - start) / time, 1);
    el.textContent = Math.round(end * (1 - (1 - t) ** 4)).toLocaleString('en-US');
    if (t < 1) requestAnimationFrame(step); else el.style.cssText = '';
  })(start);
}

// A mail link needs a mail app. Many computers have none set up, and then a click does nothing at all: there the message
// is written in Gmail, in a new tab. Phones and tablets always have an app.
if (matchMedia('(hover:hover)').matches) all('a[href^="mailto:"]').forEach(link => link.addEventListener('click', e => {
  e.preventDefault();
  open('https://mail.google.com/mail/?view=cm&fs=1&to=' + link.pathname, '_blank', 'noopener');
}));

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
