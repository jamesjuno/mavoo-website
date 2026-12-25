// Mavoo's front page: scrolling down walks along the street, and the lights in the halls come on. Nothing is sent or kept.
(() => {
  const $ = id => document.getElementById(id), root = document.documentElement, street = $('street'), world = $('world'), rooms = $('rooms');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  // ---------- the lights ----------
  // Every window of the building in the picture, as hundredths of its height: ten across, six down.
  const GLOW = ['rgba(255,176,92,.42)', 'rgba(255,110,180,.40)', 'rgba(140,110,255,.42)', 'rgba(90,180,255,.38)', 'rgba(70,220,180,.34)'], list = [];
  const U = 32.1067, H = 1434, W = 3.9 * U, T = 4.1 * U;
  for (let r = 0; r < 6; r++) for (let c = 0; c < 10; c++) {
    const x = 2366 + (-22.5 + c * 5 - 48.7) * U - W / 2, y = (1 - ((2 + (17 - r) * 5.2 + 2.6 - 80) / 22.3318 - .3)) / 2 * H - T / 2;
    const el = document.createElement('div'); el.className = 'room';
    const u = v => `calc(var(--u) * ${(v / H * 100).toFixed(3)})`;
    el.style.left = u(x); el.style.top = u(y); el.style.width = u(W); el.style.height = u(T);
    el.style.backgroundSize = `auto ${u(H)}`; el.style.backgroundPosition = `${u(-x)} ${u(-y)}`;
    el.style.setProperty('--g', GLOW[(r * 7 + c * 3) % 5]);
    rooms.append(el); list.push({ el, r, c, on: false });
  }
  const light = (w, on) => { w.on = on; w.el.classList.toggle('on', on); };
  rooms.addEventListener('click', e => { const w = list.find(w => w.el === e.target); if (w) light(w, !w.on); });
  // Most of them come on over three seconds, outwards from the middle of what you can see; then now and again one changes.
  const seen = innerWidth / (Math.max(innerHeight, 560) * .1119), mid = Math.min(seen, 8) / 2 - .5;
  const order = list.map(w => ({ w, d: Math.hypot(w.c - mid, (w.r - 2) * 1.1) + Math.random() * 1.6 })).sort((a, b) => a.d - b.d).map(o => o.w), lit = order.filter((w, i) => i < 2 || Math.random() < .8);
  if (calm.matches) lit.forEach(w => light(w, true));
  else {
    lit.forEach((w, i) => setTimeout(() => light(w, true), 500 + 3000 * Math.pow(i / lit.length, .8)));
    setInterval(() => { if (document.hidden || scrollY > innerHeight * 2) return; const w = list[Math.floor(Math.random() * list.length)]; if (w.on && list.filter(q => q.on).length < 34) return; light(w, !w.on); }, 2600);
  }

  // ---------- the walk ----------
  if (calm.matches) { document.querySelectorAll('.stop').forEach(s => s.classList.add('seen')); return; }
  root.classList.add('js');
  const stops = [...document.querySelectorAll('.stop')], marks = stops.map(() => { const m = document.createElement('i'); m.className = 'mark'; street.append(m); return m; });
  let walk = 0, due = false, wide = 0, tall = 0;
  const size = () => {
    if (innerWidth === wide && Math.abs(innerHeight - tall) < 140) return move();   // the phone's own bars coming and going
    wide = innerWidth; tall = innerHeight; walk = Math.max(0, world.offsetWidth - wide); street.style.setProperty('--walk', walk + 'px');
    stops.forEach((s, i) => { marks[i].style.top = Math.min(walk, Math.max(0, s.offsetLeft + s.offsetWidth / 2 - wide / 2)) + 'px'; }); move();
  };
  const move = () => {
    due = false; const y = Math.min(walk, Math.max(0, scrollY - street.offsetTop)); world.style.transform = `translate3d(${-y}px,0,0)`;
    for (const s of stops) if (!s.classList.contains('seen') && s.offsetLeft + s.offsetWidth * .55 < y + wide) s.classList.add('seen');
  };
  addEventListener('scroll', () => { if (!due) { due = true; requestAnimationFrame(move); } }, { passive: true });
  addEventListener('resize', size); size();
})();
