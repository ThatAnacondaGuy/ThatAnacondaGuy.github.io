// The things on the desk answer when you touch them. Without this file they simply lie there.

// Keyboard: press a skill, or type it on your own keyboard, and the projects it went into light up under the keys.
{
  const board = $('.keyboard'), strip = document.createElement('div');
  const places = [['delhi-bus', 'Delhi Bus'], ['oceanwatch', 'OceanWatch'], ['aegis', 'A.E.G.I.S.'], ['prism', 'P.R.I.S.M.'], ['nova', 'N.O.V.A.'], ['hissper', 'Hissper AI', 'https://github.com/ThatAnacondaGuy/Hissper-AI']];
  const hint = matchMedia('(hover:hover)').matches ? 'Press a skill, or type it, to see where I used it' : 'Tap a skill to see where I used it';
  strip.className = 'lights';
  strip.innerHTML = '<p></p><ul></ul>';
  strip.setAttribute('role', 'status');
  const says = $('p', strip), lights = places.map(([id, name, href = '#' + id]) => {
    const light = document.createElement('li');
    light.innerHTML = `<a href="${href}">${name}</a>`;
    $('ul', strip).append(light);
    return light;
  });
  board.append(strip);
  says.textContent = hint;

  // each skill becomes a real button; Tab reaches the keyboard once, and the arrow keys walk along it
  const keys = all('.key').map((li, i) => {
    const key = document.createElement('button'), { used = '', short = '' } = li.dataset;
    key.type = 'button';
    key.className = li.className;
    key.style.cssText = li.style.cssText;
    key.tabIndex = i ? -1 : 0;
    key.setAttribute('aria-pressed', false);
    key.append(...li.childNodes);
    li.replaceChildren(key);
    li.removeAttribute('class');
    li.removeAttribute('style');
    return Object.assign(key, { skill: key.textContent.trim(), used: used.split(' '), short });
  });
  let on = null;
  const pick = key => {
    on = key === on ? null : key;
    keys.forEach(k => k.setAttribute('aria-pressed', k === on));
    const used = on ? places.map(([id]) => on.used.includes(id)) : [];
    let n = 0;
    lights.forEach((light, i) => { if (light.classList.toggle('on', !!used[i])) light.style.setProperty('--n', n++); });
    says.textContent = !on ? hint : used.some(Boolean) ? 'Where I used ' + on.skill : on.skill;
  };
  board.addEventListener('mousedown', e => { if (e.detail > 1) e.preventDefault(); });  // quick presses should not select the words
  board.addEventListener('click', e => {
    const key = e.target.closest('.key');
    if (!key) return;
    pick(key);
    const under = key.getBoundingClientRect().bottom + 8 - innerHeight + strip.offsetHeight;
    if (on && under > 0) scrollBy(0, under);  // on a small screen the names must not cover the key you just pressed
  });
  board.addEventListener('keydown', e => {
    const at = keys.indexOf(e.target), to = { ArrowRight: at + 1, ArrowDown: at + 1, ArrowLeft: at - 1, ArrowUp: at - 1, Home: 0, End: keys.length - 1 }[e.key];
    if (at < 0 || !keys[to]) return;
    e.preventDefault();
    keys[at].tabIndex = -1;
    keys[to].tabIndex = 0;
    keys[to].focus();
  });

  // typing: every key that starts with what you typed goes down, and once it is clear which skill you mean its projects light up
  let typed = '', since = 0, near = false;
  const lift = () => keys.forEach(k => k.classList.remove('down'));
  const begins = word => keys.filter(k => k.skill.toLowerCase().startsWith(word) || k.short && k.short.startsWith(word));
  new IntersectionObserver(([e]) => near = e.isIntersecting, { rootMargin: '-20% 0px' }).observe(board);
  addEventListener('keydown', e => {
    if (!near || e.key.length > 1 || e.ctrlKey || e.metaKey || e.altKey || e.repeat || $('dialog[open]')) return;
    if (performance.now() - since > 1200) typed = '';
    if (e.key === ' ' && (!typed || e.target.closest('button, a'))) return;
    since = performance.now();
    typed += e.key.toLowerCase();
    let hit = begins(typed);
    if (!hit.length) hit = begins(typed = e.key.toLowerCase().trim());
    if (!typed || !hit.length) return typed = '';
    if (e.key === ' ') e.preventDefault();
    lift();
    hit.forEach(k => k.classList.add('down'));
    const found = hit.find(k => typed === k.short || typed === k.skill.toLowerCase()) || hit.length === 1 && hit[0];
    if (found && found !== on) pick(found);
  });
  addEventListener('keyup', () => setTimeout(lift, 90));
  addEventListener('blur', lift);
}

// ID cards: each hangs from its strap, so a touch sets it swinging
if (moves) all('.pass, .hang').forEach(pass => {
  let angle = 0, speed = 0, x, last, swinging = false;
  const swing = now => {
    const dt = Math.min(.032, Math.max(0, now - last) / 1000);
    last = now;
    speed -= (34 * angle + 2.2 * speed) * dt;
    angle += speed * dt;
    swinging = Math.abs(angle) > .03 || Math.abs(speed) > .3;
    pass.style.rotate = swinging ? angle.toFixed(2) + 'deg' : '';
    if (swinging) requestAnimationFrame(swing);
  };
  const push = by => {
    speed = Math.min(26, Math.max(-26, speed + by));
    if (!swinging) { swinging = true; last = performance.now(); requestAnimationFrame(swing); }
  };
  pass.addEventListener('pointerenter', e => { x = e.clientX; });
  pass.addEventListener('pointermove', e => { const by = e.clientX - x; x = e.clientX; if (by) push(-by * .3); });
  pass.addEventListener('pointerdown', e => {
    const { left, width } = pass.getBoundingClientRect();
    push(e.clientX > left + width / 2 ? 24 : -24);
  });
});

// the phone shows what time it is where I am
{
  const bar = document.createElement('p'), time = document.createElement('span');
  const clock = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' });
  const show = () => { time.textContent = clock.format().toLowerCase(); };
  const tick = () => { show(); setTimeout(tick, 60050 - Date.now() % 60000); };
  bar.className = 'status';
  bar.append(time, ' India');
  $('.phone').prepend(bar);
  tick();
  document.addEventListener('visibilitychange', show);  // a sleeping computer forgets to tick
}

// the tiny me beside the phone points at the mail address, wherever that is on this screen
{
  const mini = $('.mini'), footer = $('footer'), mail = $('.mail a'), straight = 24.3;   // how steep the arm is in the picture
  const aim = () => {
    const x = mini.offsetLeft + mini.offsetWidth * .38, y = mini.offsetTop + mini.offsetHeight * .481;   // the shoulder
    const across = x - (mail.offsetLeft + mail.offsetWidth * .6), up = y - (mail.offsetTop + mail.offsetHeight / 2);
    mini.style.setProperty('--aim', Math.min(16, Math.max(-26, Math.atan2(up, across) * 180 / Math.PI - straight)).toFixed(1) + 'deg');
  };
  new ResizeObserver(aim).observe(footer);
  new IntersectionObserver(([e]) => mini.classList.toggle('still', !e.isIntersecting)).observe(footer);
}

// photo board: a print can be picked up and pinned somewhere else. On a touch screen, hold it for a moment first
{
  const board = $('.board'), prints = all('.print', board), within = (v, a, b) => Math.min(b, Math.max(a, v));
  let top = 3, carried = false;
  board.classList.add('loose');
  board.addEventListener('dragstart', e => e.preventDefault());
  prints.forEach(print => {
    let x = 0, y = 0, grip, calm;
    const lift = () => {
      const b = board.getBoundingClientRect(), p = print.getBoundingClientRect(), edge = 6;
      grip.up = true;
      grip.from = [x, y];
      grip.across = [Math.min(0, b.left + edge - p.left), Math.max(0, b.right - edge - p.right)];
      grip.down = [Math.min(0, b.top + edge - p.top), Math.max(0, b.bottom - edge - p.bottom)];
      print.classList.add('held');
      print.style.zIndex = ++top;
      if (!grip.touch) print.setPointerCapture(grip.id);
    };
    const drop = () => {
      if (!grip) return;
      clearTimeout(grip.wait);
      grip = null;
      for (const [name, act] of follow) removeEventListener(name, act);
      print.classList.remove('held');
      print.style.rotate = '';
      setTimeout(() => { carried = false; }, 60);   // the click that ends a move must not enlarge the photo
    };
    const carry = e => {
      if (e.pointerId !== grip.id) return;
      if (!grip.touch && !e.buttons) return drop();  // let go outside the window
      const dx = e.pageX - grip.x, dy = e.pageY - grip.y;
      if (!grip.up) {
        if (Math.hypot(dx, dy) < 6) return;
        if (grip.touch) return drop();               // a swipe: the page scrolls as usual
        lift();
      }
      carried = true;
      x = grip.from[0] + within(dx, ...grip.across);
      y = grip.from[1] + within(dy, ...grip.down);
      print.style.translate = `${x}px ${y}px`;
      if (moves) {                                   // the paper trails a little behind the hand
        print.style.rotate = within((e.pageX - grip.last) * .5, -7, 7) + 'deg';
        clearTimeout(calm);
        calm = setTimeout(() => { print.style.rotate = ''; }, 80);
      }
      grip.last = e.pageX;
    };
    const follow = [['pointermove', carry], ['pointerup', drop], ['pointercancel', drop]];
    print.addEventListener('pointerdown', e => {
      if (e.button || !e.isPrimary) return;
      drop();
      for (const [name, act] of follow) addEventListener(name, act);
      grip = { id: e.pointerId, x: e.pageX, y: e.pageY, last: e.pageX, touch: e.pointerType === 'touch' };
      if (grip.touch) grip.wait = setTimeout(() => { lift(); if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(12); }, 380);
    });
    print.addEventListener('touchmove', e => { if (grip?.up) e.preventDefault(); }, { passive: false });
    print.addEventListener('contextmenu', e => { if (grip?.touch) e.preventDefault(); });
    print.addEventListener('selectstart', e => { if (grip) e.preventDefault(); });
    print.addEventListener('click', e => { if (carried) e.stopPropagation(); }, true);
    print.back = () => { x = y = 0; print.style.translate = print.style.zIndex = ''; };
  });
  // a new width is a new arrangement, so everything goes back to its own place
  let width = board.offsetWidth;
  new ResizeObserver(() => {
    if (board.offsetWidth === width) return;
    width = board.offsetWidth;
    prints.forEach(print => print.back());
  }).observe(board);
}
