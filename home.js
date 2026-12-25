// Mavoo's front page. The lights in the halls come on. On a phone the street is swiped sideways by the phone itself, and nothing here runs
// while a finger moves; with a mouse, scrolling down walks along it. Nothing is sent or kept.
(() => {
  const $ = id => document.getElementById(id), root = document.documentElement, street = $('street'), world = $('world'), rooms = $('rooms');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, mouse = matchMedia('(pointer:fine)');
  const stops = [...document.querySelectorAll('.stop')], walking = () => root.classList.contains('walk');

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
  // slow: it fades. The ones nobody's looking at are just on or off.
  const light = (w, on, slow = true) => { w.on = on; w.el.classList.toggle('slow', slow); w.el.classList.toggle('on', on); };
  rooms.addEventListener('click', e => { const w = list.find(w => w.el === e.target); if (w) light(w, !w.on, !calm); });
  // Most of what you can see comes on over three seconds, outwards from its middle.
  const seen = innerWidth / (Math.max(innerHeight, 560) * .1119), mid = Math.min(seen, 8) / 2 - .5;
  const order = list.map(w => ({ w, d: Math.hypot(w.c - mid, (w.r - 2) * 1.1) + Math.random() * 1.6 })).sort((a, b) => a.d - b.d).map(o => o.w).filter((w, i) => i < 2 || Math.random() < .8);
  const near = calm ? [] : order.filter(w => w.c < seen + .5); order.filter(w => !near.includes(w)).forEach(w => light(w, true, false));
  near.forEach((w, i) => setTimeout(() => light(w, true), 500 + 3000 * Math.pow(i / near.length, .8)));
  // Then, only where a mouse walks it, one changes now and again. On a phone they stay as they are, so nothing's redrawn under a finger.
  if (!calm) setInterval(() => { if (document.hidden || !walking() || scrollY > innerHeight * 2) return; const w = list[Math.floor(Math.random() * list.length)]; if (w.on && list.filter(q => q.on).length < 34) return; light(w, !w.on); }, 2600);

  // ---------- the pins and faces: each stop's come up as it's reached ----------
  if (!calm && 'IntersectionObserver' in window) {
    root.classList.add('js');
    const io = new IntersectionObserver(all => all.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }), { threshold: .5 });
    stops.forEach(s => io.observe(s));
  }

  // ---------- the dots: which stop is in the middle, for the sideways way ----------
  if ('IntersectionObserver' in window) {
    const places = [document.querySelector('.hero'), ...stops], dots = document.createElement('div'); dots.className = 'dots'; dots.setAttribute('aria-hidden', 'true');
    places.forEach((_, i) => { const d = document.createElement('i'); if (!i) d.className = 'on'; dots.append(d); }); street.after(dots);
    const io = new IntersectionObserver(all => { const at = all.filter(e => e.isIntersecting).pop(); if (at) [...dots.children].forEach((d, i) => d.classList.toggle('on', places[i] === at.target)); }, { root: street, rootMargin: '0px -50%' });
    places.forEach(p => io.observe(p));
  }

  // ---------- the walk, with a mouse ----------
  let walk = 0, due = false;
  const move = () => { due = false; world.style.transform = `translate3d(${-Math.min(walk, Math.max(0, scrollY - street.offsetTop))}px,0,0)`; };
  const size = () => { walk = Math.max(0, world.offsetWidth - root.clientWidth); street.style.setProperty('--walk', walk + 'px'); move(); };
  const scrolled = () => { if (!due) { due = true; requestAnimationFrame(move); } };
  const way = () => {
    const on = mouse.matches && !calm; if (on === walking()) return;
    root.classList.toggle('walk', on); street.scrollLeft = 0; street.tabIndex = on ? -1 : 0;
    if (on) { addEventListener('scroll', scrolled, { passive: true }); addEventListener('resize', size); size(); }
    else { removeEventListener('scroll', scrolled); removeEventListener('resize', size); world.style.transform = ''; street.style.removeProperty('--walk'); }
  };
  mouse.addEventListener('change', way); way();

  // "Have a look round": on to the next stop.
  $('down').addEventListener('click', () => {
    const wide = root.clientWidth, to = stops.map(s => s.offsetLeft + s.offsetWidth / 2 - wide / 2).find(x => x > wide * .25) || 0, behavior = calm ? 'auto' : 'smooth';
    if (walking()) scrollTo({ top: street.offsetTop + Math.min(walk, to), behavior }); else street.scrollTo({ left: to, behavior });
  });
})();
