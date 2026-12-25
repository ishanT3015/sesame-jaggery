// The sweet box: the lid is a short run of pictures, and food you add lifts out and flies to the cart
(() => {
  const box = document.getElementById('box'), cv = box?.querySelector('canvas'), g = cv?.getContext('2d');
  if (!g) return;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, N = 17, P = '/public/box/', cart = document.getElementById('cartButton');
  // where each piece sits in the picture: left, top, width, height as shares of it
  const PIECE = { laddu: [.3228, .4947, .1314, .1536], 'dryfruit-sukhdi': [.5694, .5224, .0842, .1226], thepla: [.2622, .6603, .2244, .2074], 'pure-roots-chips': [.5524, .6534, .1087, .1114] };
  const FILE = { laddu: 'laddu', 'dryfruit-sukhdi': 'sukhdi', thepla: 'thepla', 'pure-roots-chips': 'chips' };
  const load = n => new Promise(r => { const i = new Image; i.onload = () => r(i); i.onerror = () => r(null); i.src = P + n + '.webp'; });
  let f = [], at = 0, raf = 0, touched = false;
  const names = ['closed', ...Array.from({ length: N - 1 }, (_, i) => 'f' + String(i + 1).padStart(2, '0')), 'open'];
  function draw(p) {
    at = p; const a = Math.floor(p), k = Math.max(0, Math.min(1, (p - a - .32) / .36)), t = k * k * (3 - 2 * k), w = cv.width, h = cv.height; g.clearRect(0, 0, w, h);
    if (f[a]) g.drawImage(f[a], 0, 0, w, h);
    if (t > .01 && f[a + 1]) { g.globalAlpha = t; g.drawImage(f[a + 1], 0, 0, w, h); g.globalAlpha = 1; }
  }
  function go(open) {
    box.classList.toggle('open', open); cancelAnimationFrame(raf);
    const from = at, to = open ? N : 0, t0 = performance.now(), ms = calm ? 1 : 200 + Math.abs(to - from) * 42;
    return new Promise(done => (function step(n) { const t = Math.min(1, Math.max(0, (n - t0) / ms)), e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; draw(from + (to - from) * e); t < 1 ? raf = requestAnimationFrame(step) : done(); })(t0));
  }
  load('closed').then(async i => {
    f[0] = i; draw(0);
    const rest = await Promise.all(names.slice(1).map(load)); f = [i, ...rest];
    if (!touched) setTimeout(() => touched || go(true), calm ? 0 : 450);
  });

  async function lift(id, btn) {
    const q = PIECE[id]; if (!q || calm) return;
    touched = true; if (!box.classList.contains('open')) { go(true); await new Promise(r => setTimeout(r, 420)); }
    const b = box.getBoundingClientRect(), c = cart.getBoundingClientRect(), im = new Image; im.src = P + FILE[id] + '.webp'; im.className = 'fly'; im.alt = '';
    let x = b.left + q[0] * b.width, y = b.top + q[1] * b.height, w = q[2] * b.width, h = q[3] * b.height;
    if (y < 60 || y > innerHeight) { const r = btn.getBoundingClientRect(), k = 74 / Math.max(w, h); w *= k; h *= k; x = r.left + r.width / 2 - w / 2; y = r.top - h / 2; }
    im.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; document.body.append(im);
    const dx = c.left + c.width / 2 - x - w / 2, dy = c.top + c.height / 2 - y - h / 2, up = Math.min(150, h * 1.1 + 40), k = 20 / Math.max(w, h);
    im.animate([{ transform: 'none', easing: 'cubic-bezier(.2,.8,.3,1)' }, { transform: `translate(0,${-up}px) rotate(-9deg) scale(1.16)`, offset: .42, easing: 'cubic-bezier(.6,0,.8,.5)' }, { transform: `translate(${dx}px,${dy}px) rotate(40deg) scale(${k})`, opacity: 1, offset: .97 }, { transform: `translate(${dx}px,${dy}px) rotate(40deg) scale(${k})`, opacity: 0 }], { duration: 920 }).finished.finally(() => im.remove());
  }

  const goods = [...document.querySelectorAll('.good')], cells = [...box.querySelectorAll('.cell')], cell = id => cells.find(c => c.dataset.for === id);
  goods.forEach(o => {
    const id = o.dataset.id;
    o.addEventListener('pointerenter', e => e.pointerType === 'mouse' && cell(id).classList.add('on')); o.addEventListener('pointerleave', () => cell(id).classList.remove('on'));
    o.querySelector('.btn').addEventListener('click', e => lift(id, e.currentTarget));
  });
  cells.forEach(c => {
    c.addEventListener('pointerenter', e => e.pointerType === 'mouse' && c.classList.add('on')); c.addEventListener('pointerleave', () => c.classList.remove('on'));
    c.addEventListener('click', () => goods.find(o => o.dataset.id === c.dataset.for).querySelector('.btn').click());
  });
  const lid = document.getElementById('lid'), flip = () => { touched = true; go(!box.classList.contains('open')); };
  lid.addEventListener('click', flip); lid.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
})();
