// Every time the page loads: the resume lies on the desk in its envelope. A click picks it up, the thread unwinds,
// the flap opens and the page slides out. The paper is a live copy of the top of this page, so once it
// fills the screen it can be taken away: the page itself lies underneath and looks exactly the same.
// The first lines of index.html decide whether this file is fetched. Without it the page simply opens.
{
  const root = document.documentElement, RAD = Math.PI / 180;
  // places on the envelope, in the pixels of its picture
  const WIDE = 648, TALL = 934, FOLD = 4, FLAP = 202, MOUTH = 41, PAPER = 606, LEAN = 5;
  // when each part begins and ends, in seconds
  const LIFT = [0, .62], THREAD = [.38, 1.18], MOVE = [.9, 1.5], OPEN = [1.16, 1.7], RISE = [1.52, 2.12], DROP = 1.78, GROW = [2.02, 2.8], END = 2.8;

  const part = (t, [from, to]) => Math.min(Math.max((t - from) / (to - from), 0), 1);
  const mix = (a, b, x) => a + (b - a) * x;
  const soft = x => x * x * (3 - 2 * x);                                // slow, fast, slow
  const swift = (x, a = 1.35, b = 3) => 1 - (1 - x ** a) ** b;          // off quickly, arrives gently

  const theme = document.querySelector('meta[name=theme-color]'), gold = theme.content, stop = new AbortController();
  let scene;
  const leave = () => {
    stop.abort();
    root.classList.remove('sealed', 'arriving');
    scene?.remove();
    theme.content = gold;
    history.scrollRestoration = 'auto';
  };

  const picture = name => new Promise((done, failed) => {
    const p = new Image();
    p.onload = () => p.decode().catch(() => {}).then(() => done(p));
    p.onerror = failed;
    p.alt = '';
    p.src = name;
  });
  const parsed = new Promise(done => document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', done) : done());
  // if this takes too long, index.html has shown the page by now and the envelope stays away
  Promise.all([picture('desk.avif'), picture('envelope.webp'), picture('flap.webp'), picture('tag.svg').catch(() => {}), document.fonts.load('800 60px "Hanken Grotesk"'), parsed])
    .then(([desk, envelope]) => root.classList.contains('sealed') ? arrive(desk, envelope) : leave())
    .catch(() => leave());

  function arrive(desk, envelope) {
    scene = document.createElement('div');
    scene.className = 'env';
    scene.setAttribute('aria-hidden', true);
    scene.innerHTML = `<canvas class="env-haze" width="540" height="342"></canvas><i class="env-cast"></i><i class="env-contact"></i>
      <div class="env-back"><div class="env-inner"></div></div>
      <div class="env-letter" inert></div>
      <div class="env-front"><div class="env-lip"><div class="env-pocket"></div></div><i class="env-shade"></i><i class="env-under"></i><div class="env-flap"></div><i class="env-tag"></i><i class="env-tag"></i><canvas></canvas></div>`;
    const [haze, cast, contact, back, letter, front] = scene.children, inner = back.firstChild, flap = front.querySelector('.env-flap'), shade = front.querySelector('.env-shade'), under = front.querySelector('.env-under');
    desk.className = 'env-wood';
    scene.prepend(desk);
    back.prepend(envelope);
    front.querySelector('.env-pocket').append(envelope.cloneNode());

    // the desk out of focus and darker, for when the envelope is close to the eye
    const h = haze.getContext('2d'), tiny = document.createElement('canvas'), s = tiny.getContext('2d');
    tiny.width = 90; tiny.height = 57;
    h.imageSmoothingQuality = s.imageSmoothingQuality = 'high';
    s.drawImage(desk, 0, 0, tiny.width, tiny.height);
    h.drawImage(tiny, 0, 0, haze.width, haze.height);
    h.fillStyle = 'rgba(10,4,0,.5)';
    h.fillRect(0, 0, haze.width, haze.height);

    scrollTo({ top: 0, behavior: 'instant' });
    // the paper: a copy of the top of the page, as long as an A4 sheet
    const hero = document.querySelector('.hero'), main = document.querySelector('main'), body = main.cloneNode();
    for (const section of [...main.children].slice(0, 2)) body.append(section.cloneNode(true));
    letter.append(hero.cloneNode(true), body);
    letter.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
    // its highlights are drawn as on the page behind it, and those below the first screen too
    const marks = main.querySelectorAll('mark'), copies = letter.querySelectorAll('mark');
    const match = () => copies.forEach((el, i) => el.classList.toggle('in', marks[i].classList.contains('in') || marks[i].getBoundingClientRect().top > innerHeight));

    document.body.append(scene);
    theme.content = '#2c190e';
    root.classList.replace('sealed', 'arriving');

    // while the page cannot scroll there is no scrollbar; the paper already leaves room for it
    const probe = document.createElement('div');
    probe.style.cssText = 'position:absolute;width:99px;height:99px;overflow:scroll;visibility:hidden';
    scene.append(probe);
    const bar = probe.offsetWidth - probe.clientWidth;
    probe.remove();

    let vw, vh, near, held, x, rest, open, sheet, a4;
    const measure = () => {
      const wide = scene.clientWidth;
      vw = wide - bar; vh = scene.clientHeight;
      near = Math.min(vh * .76 / TALL, wide * .78 / WIDE);                // its size on the desk
      held = Math.min(near * 1.13, wide * .92 / WIDE);                    // and in the hand
      x = wide / 2; rest = vh * .505;
      // opened, the flap stands above it: together they sit in the middle, or as high as the flap allows
      open = Math.max(FLAP * held + vh * .045, (vh - (TALL + FLAP) * held) / 2 + FLAP * held) + (TALL / 2 - FOLD) * held;
      a4 = vw * Math.SQRT2; sheet = Math.max(a4, vh);
      letter.style.width = vw + 'px'; letter.style.height = sheet + 'px';
      rope.fit(held * Math.min(devicePixelRatio, 3));
    };
    const pose = (x, y, turn, tilt, yaw, k, then = '') => `translate(${x}px,${y}px) rotateX(${tilt}deg) rotateY(${yaw}deg) rotate(${turn}deg) scale(${k}) translate(${-WIDE / 2}px,${-TALL / 2}px)${then}`;

    // lying there it can be stirred: each part of the movement is a spring that is pushed, or pulled to another place
    const spring = (pull, drag) => {
      let at = 0, speed = 0;
      return {
        to: 0,
        get at() { return at; },
        push(by) { speed += by; },
        step(s) {                                                         // tells whether it moved
          if (Math.abs(this.to - at) + Math.abs(speed) < .004) { const moved = at !== this.to; at = this.to; speed = 0; return moved; }
          speed += ((this.to - at) * pull - speed * drag) * s;
          at += speed * s;
          return true;
        }
      };
    };
    const paper = { lift: spring(120, 16), nod: spring(110, 14), yaw: spring(110, 14), turn: spring(130, 7), tail: spring(75, 3) };

    const rope = thread(front.lastChild, front.querySelectorAll('.env-tag'));
    const draw = t => {
      const up = swift(part(t, LIFT)), pull = part(t, THREAD), busy = Math.sin(Math.PI * pull);
      const loose = 1 - up, raise = paper.lift.at * loose, nod = paper.nod.at * loose, yaw = paper.yaw.at * loose;   // the stirring ends as it is picked up
      const k = mix(near, held, up) * (1 + .05 * raise);
      const turn = mix(-LEAN, 0, up) + 1.1 * Math.sin(Math.PI * up) + Math.sin(pull * 17) * .35 * busy + 1.8 * raise + paper.turn.at * loose;
      const tilt = 15 * Math.sin(Math.PI * part(t, LIFT) ** .75) + nod;
      const y = mix(mix(rest, vh * .5, up), open, soft(part(t, MOVE))) - 8 * raise;
      // the envelope is pulled off the paper, and falls away
      const s = Math.max(t - DROP, 0), fall = s * s * vh * 3.3, lean = s * s * 14;
      back.style.transform = front.style.transform = pose(x - s * s * vw * .12, y + fall, turn + lean, tilt, yaw, k);
      const high = up * (1 - part(t, [DROP, DROP + .4]) * .3);
      contact.style.transform = pose(x + 4 + 20 * up + 9 * raise - yaw * .6, y + 5 + 26 * up + 20 * raise + nod * .8 + fall, turn + lean, 0, 0, k);
      contact.style.opacity = .78 * loose * (1 - .35 * raise);
      cast.style.transform = pose(x + 8 + 46 * high + 17 * raise - yaw * 1.2, y + 12 + 74 * high + 36 * raise + nod * 1.4 + fall, turn + lean, 0, 0, k);
      cast.style.opacity = mix(.42, .5, up) + .06 * raise;
      haze.style.opacity = up;

      // the flap turns over its fold: first its outside is seen, past the upright its inside
      const angle = 180 * soft(part(t, OPEN)), sin = Math.sin(angle * RAD);
      flap.style.visibility = angle < 90 ? 'visible' : 'hidden';
      inner.style.visibility = angle > 90 ? 'visible' : 'hidden';
      flap.style.transform = `perspective(1500px) rotateX(${angle}deg)`;
      inner.style.transform = `perspective(1500px) rotateX(${angle - 180}deg)`;
      flap.style.filter = `brightness(${1 - .26 * sin}) sepia(${.4 * sin})`;   // paper in the shade stays warm
      inner.style.filter = `brightness(${1 - .3 * sin}) sepia(${.4 * sin})`;
      shade.style.opacity = 1 - part(angle, [2, 24]);
      under.style.opacity = angle < 90 ? sin * (1.35 - sin) : .35 * (1 - part(angle, [90, 150]));

      // the paper: inside it moves with the envelope, then it is held still, and comes closer until it is the page
      const rise = swift(part(t, RISE), 1.5, 2.4), grow = soft(part(t, GROW)), small = PAPER * k / vw;
      if (!rise) {
        letter.style.transform = pose(x, y, turn, tilt, yaw, k, ` translate(${(WIDE - PAPER) / 2}px,${MOUTH + 9}px) scale(${PAPER / vw})`);
      } else {
        const left = x - PAPER / 2 * k, top = mix(y + (MOUTH + 9 - TALL / 2) * k, vh * .05, rise), size = small ** (1 - grow), far = (1 - size) / (1 - small);
        letter.style.transform = `translate(${left * far}px,${top * far}px) scale(${size})`;
      }
      if (sheet > a4) letter.style.clipPath = `inset(-9rem -9rem ${(sheet - a4) * (1 - grow)}px)`;  // on a tall screen the paper is longer than A4 in the end
      rope.draw(t - THREAD[0], THREAD[1] - THREAD[0], paper.tail.at * loose);
    };

    // Only a click or tap on the envelope opens it, or the Enter key. Under the cursor it rises and leans towards it, and the
    // end of its thread swings. When nothing happens for a while, or someone clicks the desk or scrolls, it stirs by itself.
    let clock = 0, seen = 0, last, going = false, wanted = false, speed = 1;
    let over = false, raised = 0, quiet = 4, side = 1, pressed = null, px = 0, py = 0, wheel = 0;
    const listen = (name, act, passive = true) => addEventListener(name, act, { capture: true, passive, signal: stop.signal });

    // where on the lying envelope something points, from -1 to 1 each way; nothing if it points at the desk
    const spot = ({ clientX, clientY }) => {
      const sin = Math.sin(LEAN * RAD), cos = Math.cos(LEAN * RAD), dx = clientX - x, dy = clientY - rest;
      const u = (dx * cos - dy * sin) / near / WIDE * 2, v = (dx * sin + dy * cos) / near / TALL * 2;
      return Math.abs(u) <= 1 && Math.abs(v) <= 1 ? [u, v] : null;
    };
    const stir = way => { paper.turn.push(way * 26); paper.tail.push(way * -170); };
    const settle = () => { over = false; paper.lift.to = paper.nod.to = paper.yaw.to = 0; scene.style.cursor = ''; };
    const nudge = () => { if (!going && !over && raised <= 0) { raised = .4; quiet = 0; paper.lift.to = 1; stir(side = -side); } };
    const hurry = () => { if (clock > .6) speed = 3; };                   // one more click, key or scroll while it plays
    const follow = e => {
      const at = spot(e), dx = e.clientX - px, dy = e.clientY - py;
      px = e.clientX; py = e.clientY;
      if (!at || going) { quiet = Math.min(quiet, 4); if (over) settle(); return; }  // a cursor moving over the desk moves nothing
      const [u, v] = at, push = u * dy - v * dx;                          // which way the cursor would turn the paper
      if (over) { paper.turn.push(push * .08); paper.tail.push(push * -.6); } else stir(push < 0 ? -1 : 1);
      over = true;
      scene.style.cursor = 'pointer';
      paper.lift.to = 1; paper.yaw.to = -10 * u; paper.nod.to = 7 * v;
    };
    listen('pointermove', follow);
    listen('pointerout', e => { if (!e.relatedTarget) settle(); });       // the cursor left the window, or the finger the screen
    listen('pointerdown', e => {
      if (going) return hurry();
      if (e.button) return;
      pressed = [e.clientX, e.clientY];
      follow(e);
    });
    listen('pointerup', e => {
      if (going || !pressed) return;
      const swipe = e.pointerType !== 'mouse' && Math.hypot(e.clientX - pressed[0], e.clientY - pressed[1]) > 14, on = spot({ clientX: pressed[0], clientY: pressed[1] }) && spot(e);
      pressed = null;
      if (on && !swipe) wanted = true; else { settle(); nudge(); }
    });
    listen('keydown', e => {
      const enter = ['Enter', ' ', 'Escape'].includes(e.key);
      if (enter) e.preventDefault();                                      // the links of the page behind it are not meant
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.key === 'Shift') return;
      if (going) hurry(); else if (enter) wanted = true; else nudge();
    }, false);
    listen('wheel', e => { if (e.timeStamp - wheel > 250) going ? hurry() : nudge(); wheel = e.timeStamp; });
    listen('resize', () => { measure(); draw(clock); });

    measure();
    draw(0);
    requestAnimationFrame(function tick(now) {
      const step = Math.min((now - (last ?? now)) / 1000, .05);          // time stands still while the tab is hidden
      last = now;
      seen += step;
      try {
        if (going) clock = Math.min(clock + step * speed, END);
        else {
          if (raised > 0 && (raised -= step) <= 0 && !over) paper.lift.to = 0;
          quiet = over ? 0 : quiet + step;
          if (quiet > 7) nudge();                                         // after three still seconds, then every seven
          if (wanted && seen > .6) { going = true; scene.style.cursor = ''; match(); }
        }
        const stirred = Object.values(paper).map(spring => spring.step(step)).includes(true);
        if (going || stirred) draw(clock);
      } catch (error) {                                                   // never keep the page behind a stuck envelope
        leave();
        throw error;
      }
      if (clock < END) requestAnimationFrame(tick); else leave();
    });
  }

  // The thread. It is wound round the two buttons in a loop and a figure eight; its loose end is led round
  // them the other way, so one strand after the other comes off, and then hangs down. A small tag is tied to that end:
  // it lies on the envelope, and is swung round with the thread. It comes twice, first as its own shadow.
  function thread(canvas, [tagShade, tag]) {
    const LEFT = -170, TOP = -270, WIDE = 910, TALL = 960, TIED = [15.8, 46.8], SLACK = 62, A = [323.5, 139], B = [323.5, 287.5], POST = 27, DISC = 39.4, c = canvas.getContext('2d');
    const STRANDS = [[300.5, 287, 300.5, 139], [347.6, 139, 347.6, 287], [295.5, 288, 350, 146], [297, 146, 352, 288]];
    // for each turn: the button it swings round, the direction it starts from and ends at (90 is down), the side it leaves the button, its length before and after
    const TURNS = [[B, 31.8, 68.8, 0, 102, 90], [A, 68.8, 291.1, 90, 231, 150], [B, 291.1, 90, -90, 291, 210], [A, 90, -90, -90, 358, 280], [B, -90, -270, -90, 428, 290]];
    const KNOT = [304.5, 316], HANG = [[306.4, 331], [310.1, 355], [314, 379], [317.1, 403], [319.4, 427], [319.1, 451], [316.8, 475], [314.4, 499], [312.6, 523], [312, 547], [312.9, 571], [313.8, 595], [314.3, 619], [314.8, 643], [314.9, 666]];
    const bends = HANG.map(([x, y], i) => { const [a, b] = HANG[i - 1] || KNOT; return Math.atan2(y - b, x - a) / RAD - 90; });
    const way = TURNS.map(([, from, to]) => Math.abs(to - from)), all = way.reduce((a, b) => a + b), LAST = .22, LAG = .075;
    const starts = way.map((_, i) => way.slice(0, i).reduce((a, b) => a + b, 0));
    const gone = q => all * ((LAST - 2) * q ** 3 + (3 - LAST) * q * q);   // how far it has turned; it still moves a little at the end, and swings out
    const turnAt = d => Math.max(starts.findLastIndex(s => d >= s), 0);
    let scale = 1, done, swung;

    const direction = (t, time) => {
      if (t <= 0) return 31.8;
      if (t >= time) { const s = t - time, w = 9; return -270 - all * LAST / time / w * Math.exp(-4.5 * s) * Math.sin(w * s); }
      const d = gone(t / time), i = turnAt(d), [, from, to] = TURNS[i];
      return from + Math.sign(to - from) * (d - starts[i]);
    };
    const line = points => {
      c.beginPath();
      c.moveTo(...points[0]);
      for (let i = 1; i < points.length - 1; i++) c.quadraticCurveTo(...points[i], (points[i][0] + points[i + 1][0]) / 2, (points[i][1] + points[i + 1][1]) / 2);
      c.lineTo(...points.at(-1));
    };
    const stroke = lift => {
      c.shadowColor = `rgba(62,38,10,${.6 - .3 * lift})`;
      c.shadowBlur = (2.4 + 7 * lift) * scale;
      c.shadowOffsetX = (1.3 + 9 * lift) * scale;
      c.shadowOffsetY = (2 + 15 * lift) * scale;
      c.strokeStyle = '#1c1b18'; c.lineWidth = 4.2; c.setLineDash([]);
      c.stroke();
      c.shadowColor = 'transparent';
      c.strokeStyle = 'rgba(190,180,160,.13)'; c.lineWidth = 1.5; c.setLineDash([2, 2.6]);  // the twist of the yarn
      c.stroke();
    };

    return {
      fit(k) {
        scale = Math.min(k, 2.4);
        canvas.width = WIDE * scale; canvas.height = TALL * scale;
        done = false;
      },
      draw(t, time, sway = 0) {
        const q = Math.min(Math.max(t / time, 0), 1), over = t > time + 1.1;
        if (done && sway === swung && (over || t <= 0)) return;           // nothing moves
        done = over || t <= 0; swung = sway;
        const d = q < 1 ? gone(q) : all, i = q < 1 ? turnAt(d) : TURNS.length - 1, [button, , , side, long, short] = TURNS[i];
        const p = q < 1 ? (d - starts[i]) / way[i] : 1, now = direction(t, time), tight = mix(long, short, p), hang = i === 4 ? soft(p) : 0;
        const lying = 1 - soft(Math.min(Math.max(t / .3, 0), 1));          // the thread droops with the tag until it is pulled
        c.setTransform(scale, 0, 0, scale, -LEFT * scale, -TOP * scale);
        c.clearRect(LEFT, TOP, WIDE, TALL);
        c.lineCap = 'round'; c.lineJoin = 'round';

        STRANDS.slice(0, 4 - i).forEach(([x0, y0, x1, y1]) => { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); stroke(0); });
        c.globalCompositeOperation = 'destination-out';                   // they run under the buttons
        c.setLineDash([]);
        for (const [x, y] of [A, B]) { c.beginPath(); c.arc(x, y, DISC, 0, 7); c.fill(); }
        c.globalCompositeOperation = 'source-over';

        // the loose end: it leaves the button, and its far end follows a moment later
        const at = (now + side) * RAD;
        let x = i ? button[0] + POST * Math.cos(at) : mix(330, 349, p), y = i ? button[1] + POST * Math.sin(at) : mix(280, 281, p);
        if (i === 4) { const w = soft(Math.min(Math.max((-90 - now) / 56, 0), 1)); x = mix(x, KNOT[0], w); y = mix(y, KNOT[1], w); }
        const points = [[x, y]], n = HANG.length, length = tight + SLACK * (1 - hang);
        for (let j = 0; j < n; j++) {
          const a = (direction(t - LAG * j / n, time) + hang * bends[j] + lying * 54 * (j + 1) / n + sway * (j + 1) / n) * RAD;
          points.push([x += Math.cos(a) * length / n, y += Math.sin(a) * length / n]);
        }
        c.save();
        c.beginPath();
        c.rect(LEFT, TOP, WIDE, TALL);
        c.arc(...button, DISC, 0, 7);
        c.clip('evenodd');
        line(points);
        stroke(t > 0 ? Math.sin(Math.PI * Math.min(t / (time + .35), 1)) : 0);
        c.restore();
        // the tag follows the end of the thread, later still, and the thread is tied round the snake's tongue
        const [ex, ey] = points.at(-1), turn = direction(t - LAG * 1.6, time) + hang * bends[n - 1] + lying * 43 + sway * 1.5;
        const ux = Math.cos(turn * RAD), uy = Math.sin(turn * RAD), up = t > 0 ? Math.sin(Math.PI * Math.min(t / (time + .35), 1)) : 0;
        const lay = (el, dx, dy) => { el.style.transform = `translate(${ex + dx - TIED[0]}px,${ey + dy - TIED[1]}px) rotate(${turn}deg)`; };
        lay(tag, 0, 0);
        lay(tagShade, 3 + 11 * up, 5 + 20 * up);
        tagShade.style.opacity = .5 - .2 * up;
        c.strokeStyle = '#1c1b18'; c.lineWidth = 4.2; c.setLineDash([]);
        c.beginPath();
        c.moveTo(ex, ey); c.lineTo(ex + ux * 6, ey + uy * 6);
        c.moveTo(ex + ux * 6 - uy * 4.6, ey + uy * 6 + ux * 4.6); c.lineTo(ex + ux * 6 + uy * 4.6, ey + uy * 6 - ux * 4.6);
        c.stroke();
        c.fillStyle = '#1c1b18';
        c.beginPath();
        c.arc(ex, ey, 4.4, 0, 7);
        c.fill();
      }
    };
  }
}
