// A laddu drawn from sesame seeds: they gather when you scroll to it and move out of the way of your finger
(() => {
  const cv = document.getElementById('seeds'), g = cv?.getContext('2d');
  if (!g) return;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, N = 460, S = [], tones = ['#ffffff', '#f1eee8', '#e4e0d8', '#d2cdc3', '#fbfaf7'];
  let W, H, R, on = false, raf = 0, t0 = 0, mx = 1e4, my = 1e4;
  for (let i = 0; i < N; i++) { const a = i * 2.399963, r = Math.sqrt((i + .6) / N); S.push({ a, r, c: tones[(i * 7) % 5], dx: 0, dy: 0, out: 1.5 + ((i * 37) % 100) / 60, turn: ((i * 53) % 100) / 100 * 5 - 2.5, late: ((i * 71) % 100) / 100 }); }
  function size() { const d = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); R = Math.min(W, H) * .4; }
  function draw(now) {
    raf = 0; const t = calm ? 9 : (now - t0) / 1000, spin = calm ? 0 : t * .035; g.clearRect(0, 0, W, H);
    for (const s of S) {
      const p = Math.max(0, Math.min(1, (t - s.late * .7) / 1.5)), e = 1 - Math.pow(1 - p, 4), a = s.a + spin + (1 - e) * 1.2, r = R * (s.r + (1 - e) * s.out);
      const x = W / 2 + Math.cos(a) * r, y = H / 2 + Math.sin(a) * r, X = x + s.dx - mx, Y = y + s.dy - my, d = Math.hypot(X, Y) || 1, near = R * .36;
      const f = d < near ? (near - d) * .2 : 0; s.dx += X / d * f - s.dx * .07; s.dy += Y / d * f - s.dy * .07;
      const k = R * (.036 + .014 * s.r);
      g.save(); g.translate(x + s.dx, y + s.dy); g.rotate(a + Math.PI / 2 + (1 - e) * s.turn + s.dx * .02);
      g.beginPath(); g.moveTo(0, -k * 1.45); g.bezierCurveTo(k * .62, -k * .9, k * .95, k * .1, k * .72, k * .72); g.bezierCurveTo(k * .45, k * 1.25, -k * .45, k * 1.25, -k * .72, k * .72); g.bezierCurveTo(-k * .95, k * .1, -k * .62, -k * .9, 0, -k * 1.45);
      g.fillStyle = s.c; g.fill(); g.lineWidth = Math.max(.7, k * .13); g.strokeStyle = '#1a1a1d'; g.stroke(); g.restore();
    }
    if (on && !calm) raf = requestAnimationFrame(draw);
  }
  size(); new ResizeObserver(() => { size(); if (calm || !on) draw(performance.now()); }).observe(cv);
  new IntersectionObserver(([v]) => { on = v.isIntersecting; if (on && !t0) t0 = performance.now(); if (on && !raf) raf = requestAnimationFrame(draw); }, { threshold: .15 }).observe(cv);
  cv.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; });
  for (const e of ['pointerleave', 'pointerup', 'pointercancel']) cv.addEventListener(e, () => mx = my = 1e4);
})();
