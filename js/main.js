/* Yalynky Shop — site logic */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const canHover = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const isPhone = innerWidth < 640;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T = (k, v) => window.I18N ? I18N.t(k, v) : k;

  /* ================= PRODUCTS (замініть ціни на свої) ================= */
  const IMG = n => `img/w/${n}.webp`;
  const P = [
    { c: 'green', f: 'kov-green', d: 32, s: { '1.50': 10487, '1.80': 11863, '2.10': 13249, '2.30': 14718, '2.50': 16394, '2.80': 18957, '3.00': 21486, '3.50': 27839, '4.00': 36517, '5.00': 58943 } },
    { c: 'green', f: 'fin-green', d: 20, s: { '1.50': 11274, '1.80': 12896, '2.10': 14538, '2.30': 16427, '2.50': 18693 } },
    { c: 'green', f: 'vid-green', d: 33, s: { '1.50': 10763, '1.80': 12184, '2.10': 13957, '2.30': 15436, '2.50': 17289, '3.00': 22674 } },
    { c: 'green', f: 'santa', d: 12, nw: 1, s: { '1.80': 14386, '2.20': 17643, '2.50': 20917 } },
    { c: 'blue', f: 'kov-blue', d: 30, s: { '1.50': 10694, '1.80': 12137, '2.10': 13586, '2.30': 15243, '2.50': 16879, '3.00': 22316, '4.00': 34762, '5.00': 54389 } },
    { c: 'blue', f: 'fin-blue', d: 20, s: { '1.50': 11538, '1.80': 13167, '2.10': 14893, '2.30': 16754, '2.50': 18976 } },
    { c: 'blue', f: 'lap-blue', d: 24, s: { '1.50': 11847, '1.80': 13362, '2.10': 15128, '2.30': 16937, '2.50': 18574, '3.00': 24683 } },
    { c: 'blue', f: 'kov2-blue', d: 25, s: { '1.50': 10917, '1.80': 12468, '2.10': 14039, '2.30': 15672, '2.50': 17386, '3.00': 23147 } },
    { c: 'snow', f: 'ver-snow', d: 22, s: { '1.50': 12376, '1.80': 14587, '2.20': 17294, '2.50': 19863 } },
    { c: 'snow', f: 'kov-snow', d: 37, s: { '1.50': 12649, '1.80': 14238, '2.10': 16117, '2.30': 17956, '2.50': 19784, '3.00': 25937 } },
    { c: 'snow', f: 'bel-snow', d: 28, s: { '1.50': 13184, '1.80': 15027, '2.10': 17263, '2.30': 19438, '2.50': 21776 } },
    { c: 'snow', f: 'pot-snow', d: 42, s: { '0.70': 10146, '1.10': 11873 } }
  ];
  const fmt = n => n.toLocaleString('uk-UA').replace(/\s|,/g, '\u202f') + ' ' + T('cur');
  const name = p => T('pn_' + p.f), clr = p => T('cl_' + p.c);
  const old = (v, d) => { let o = Math.round(v / (1 - d / 100)); if (o % 10 === 0) o += 7; return o; };
  const box = $('#products');
  function renderProducts() {
    const prev = {};
    $$('.p', box).forEach(c => { const on = $('.sizes .on', c); prev[c.dataset.i] = { s: on && on.dataset.s, fav: $('.fav', c).classList.contains('on'), hide: c.classList.contains('hide') }; });
    const again = Object.keys(prev).length > 0;
    const hint = T(canHover ? 'hint_hover' : 'hint_touch');
    box.innerHTML = P.map((p, i) => {
      const k = Object.keys(p.s), st = prev[i] || {};
      const sel = st.s && p.s[st.s] ? st.s : k[Math.min(1, k.length - 1)];
      return `<div class="p rv${again ? ' in' : ''}${st.hide ? ' hide' : ''}" data-c="${p.c}" data-i="${i}">
 <div class="p-img"><span class="badge">−${p.d}%</span>${p.nw ? `<span class="badge new">${T('new')}</span>` : ''}<button class="fav${st.fav ? ' on' : ''}" aria-label="${T('fav')}">${st.fav ? '♥' : '♡'}</button>
  <img src="${IMG(p.f)}" alt="${T('alt')} ${name(p)}" loading="lazy" decoding="async" width="600" height="600"><img class="alt" src="${IMG(p.f + '2')}" alt="" loading="lazy" decoding="async"><span class="hint">${hint}</span></div>
 <div class="p-body"><small>${T('cast')} · ${clr(p)}</small><h3>${name(p)}</h3>
  <div class="sizes">${k.map(z => `<button class="${z === sel ? 'on' : ''}" data-s="${z}">${z} ${T('m')}</button>`).join('')}</div>
  <div class="price"><b>${fmt(p.s[sel])}</b><s>${fmt(old(p.s[sel], p.d))}</s></div>
  <button class="btn btn-red buy">${T('buy')}</button></div></div>`;
    }).join('');
  }
  renderProducts();

  box.addEventListener('click', e => {
    const card = e.target.closest('.p'); if (!card) return;
    const p = P[card.dataset.i], t = e.target;
    if (t.dataset.s) {
      $$('.sizes button', card).forEach(b => b.classList.toggle('on', b === t));
      const v = p.s[t.dataset.s];
      $('.price b', card).textContent = fmt(v); $('.price s', card).textContent = fmt(old(v, p.d));
    } else if (t.classList.contains('fav')) {
      t.classList.toggle('on'); t.textContent = t.classList.contains('on') ? '♥' : '♡';
      burst(e.clientX, e.clientY, 18, true);
    } else if (t.closest('.buy')) {
      window.YS && YS.buy && YS.buy(card, e);
    } else if (!canHover && t.closest('.p-img')) {
      card.classList.toggle('alt-on');
    }
  });

  /* filter */
  function filt(f) {
    $$('.tab').forEach(t => t.classList.toggle('on', t.dataset.f === f));
    $$('.p').forEach(p => p.classList.toggle('hide', f !== 'all' && p.dataset.c !== f));
  }
  $$('.tab').forEach(t => t.addEventListener('click', () => filt(t.dataset.f)));
  $$('.color,.cat').forEach(c => c.addEventListener('click', e => { e.preventDefault(); filt(c.dataset.f); $('#shop').scrollIntoView({ behavior: 'smooth' }); }));

  /* ================= MENU ================= */
  const burger = $('#burger'), menu = $('#menu');
  burger.addEventListener('click', () => { menu.classList.toggle('open'); burger.classList.toggle('open'); });
  $$('#menu a').forEach(a => a.addEventListener('click', () => { menu.classList.remove('open'); burger.classList.remove('open'); }));

  /* ================= MARQUEE ================= */
  const marquee = () => { $('#mq').innerHTML = T('mq').split('|').map(x => `<span>${x}</span>`).join('').repeat(2); };
  marquee();

  /* ================= FAQ / FORM ================= */
  $$('.q button').forEach(b => b.addEventListener('click', () => {
    const q = b.parentElement, a = b.nextElementSibling; q.classList.toggle('open');
    a.style.maxHeight = q.classList.contains('open') ? a.scrollHeight + 'px' : 0;
  }));
  $('#form').addEventListener('submit', e => { e.preventDefault(); e.target.style.display = 'none'; $('#ok').style.display = 'block'; const r = $('#ok').getBoundingClientRect(); burst(r.left + r.width / 2, r.top + 20, 60); });

  /* ================= COUNTDOWN ================= */
  const cd = ['cdD', 'cdH', 'cdM', 'cdS'].map(id => document.getElementById(id));
  const z = n => String(n).padStart(2, '0');
  function tick() {
    const now = new Date(), d = new Date(now.getFullYear() + 1, 0, 1) - now;
    const v = [Math.floor(d / 864e5), Math.floor(d / 36e5) % 24, Math.floor(d / 6e4) % 60, Math.floor(d / 1e3) % 60];
    v.forEach((x, i) => { const s = z(x); if (cd[i].textContent !== s) cd[i].textContent = s; });
  }
  tick(); setInterval(tick, 1000);

  /* ================= GARLAND ================= */
  function garland() {
    const step = isPhone ? 54 : 70, n = Math.ceil(innerWidth / step) + 1, cols = ['#ffd45e', '#ff4d5e', '#5ee08a', '#6ab7ff', '#fff4dc'];
    let path = 'M0,6 ', b = '';
    for (let i = 0; i < n; i++) {
      const x = i * step; path += `Q${x + step / 2},30 ${x + step},6 `;
      const c = cols[i % 5];
      b += `<rect x="${x + step / 2 - 2}" y="17" width="4" height="5" fill="#2c4a33"/><ellipse class="bulb" cx="${x + step / 2}" cy="28" rx="5" ry="7.5" fill="${c}" style="animation-delay:${(i % 3) * .6}s"/>`;
    }
    $('#garland').innerHTML = `<svg viewBox="0 0 ${n * step} 44" preserveAspectRatio="xMinYMin slice"><path d="${path}" fill="none" stroke="#1f3a27" stroke-width="2"/>${b}</svg>`;
  }
  garland();

  /* ================= REVEAL + COUNTERS ================= */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .1, rootMargin: '0px 0px -30px 0px' });
  $$('.rv').forEach((el, i) => { el.style.transitionDelay = (i % 4) * .07 + 's'; io.observe(el); });
  function counters() {
    $$('[data-count]').forEach(el => {
      const to = +el.dataset.count; let t0;
      const step = ts => { t0 = t0 || ts; const k = Math.min((ts - t0) / 1800, 1); el.textContent = Math.floor(to * (1 - Math.pow(1 - k, 3))).toLocaleString('uk-UA').replace(/\s|,/g, ' ') + (to > 1000 ? '+' : ''); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  }

  /* ================= HEADLINE SPLIT + PRELOADER ================= */
  let splitH1 = () => { };
  (function () {
    const h = $('#h1'); let k = 0;
    const walk = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const frag = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(w => {
          if (!w) return; if (/^\s+$/.test(w)) { frag.append(' '); return; }
          const ws = document.createElement('span'); ws.className = 'w';
          [...w].forEach(ch => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = ch; s.style.animationDelay = (.1 + k++ * .03) + 's'; ws.append(s); });
          frag.append(ws);
        });
        c.replaceWith(frag);
      } else if (c.nodeType === 1) walk(c);
    });
    walk(h);
    splitH1 = () => { k = 0; walk(h); };
    let done = false;
    const go = () => {
      if (done) return; done = true;
      $('#pre').classList.add('out'); document.body.classList.add('loaded');
      setTimeout(counters, 500);
      const st = $('#stage').getBoundingClientRect();
      setTimeout(() => burst(st.left + st.width / 2, st.top + st.height * .15, isPhone ? 40 : 80), 900);
    };
    const start = performance.now();
    const ready = () => setTimeout(go, Math.max(0, 900 - (performance.now() - start)));
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(ready);
    setTimeout(go, 2500);
  })();

  /* ================= FX: sparks + cursor trail ================= */
  const fx = $('#fx'), fc = fx.getContext('2d');
  let FP = [], fxRun = false;
  const fxSize = () => { fx.width = innerWidth; fx.height = innerHeight; };
  fxSize(); addEventListener('resize', fxSize);
  // pre-rendered glow sprites = cheap drawing
  const SPR = ['255,226,160', '255,250,240', '236,75,94', '90,230,140', '120,190,255'].map(c => {
    const s = document.createElement('canvas'); s.width = s.height = 32; const g = s.getContext('2d');
    const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, `rgba(${c},1)`); gr.addColorStop(.25, `rgba(${c},.8)`); gr.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = gr; g.fillRect(0, 0, 32, 32); return s;
  });
  function burst(x, y, n = 40, small) {
    if (reduce) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, v = (small ? 2 : 3) + Math.random() * (small ? 3 : 6);
      FP.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, l: 1, d: .014 + Math.random() * .014, s: (small ? 10 : 14) + Math.random() * 12, k: Math.random() < .55 ? (Math.random() < .5 ? 0 : 1) : 2 + (Math.random() * 3 | 0), g: .1 });
    }
    if (FP.length > 600) FP.splice(0, FP.length - 600);
    if (!fxRun) { fxRun = true; requestAnimationFrame(fxLoop); }
  }
  window.burst = burst;
  // short-lived sparks left behind the flying product
  function trail(x, y, rad) {
    if (reduce) return;
    for (let i = 0; i < 2; i++) {
      const a = Math.random() * 6.283, o = Math.random() * (rad || 10) * .6;
      FP.push({ x: x + Math.cos(a) * o, y: y + Math.sin(a) * o, vx: (Math.random() - .5) * 1.2, vy: Math.random() * 1.2, l: 1, d: .03 + Math.random() * .02, s: 10 + Math.random() * 12, k: Math.random() < .6 ? (Math.random() < .5 ? 0 : 1) : 2, g: .04 });
    }
    if (!fxRun) { fxRun = true; requestAnimationFrame(fxLoop); }
  }
  function fxLoop() {
    fc.clearRect(0, 0, fx.width, fx.height);
    fc.globalCompositeOperation = 'lighter';
    let alive = 0;
    for (const p of FP) {
      p.l -= p.d; if (p.l <= 0) continue; alive++;
      p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= .97;
      const s = p.s * p.l; fc.globalAlpha = p.l; fc.drawImage(SPR[p.k], p.x - s / 2, p.y - s / 2, s, s);
    }
    fc.globalAlpha = 1;
    if (alive) { if (FP.length > alive * 2) FP = FP.filter(p => p.l > 0); requestAnimationFrame(fxLoop); }
    else { FP = []; fxRun = false; fc.clearRect(0, 0, fx.width, fx.height); }
  }
  addEventListener('click', e => { if (e.target.closest('input,select,textarea,label,.sizes,.fav,.buy,#music,.light-btn,#burger,#cartBtn,.drawer,.cart-ov,.toast,.lang,.wa')) return; burst(e.clientX, e.clientY, isPhone ? 18 : 32); });
  if (canHover && !reduce) {
    let last = 0;
    addEventListener('mousemove', e => {
      const now = performance.now(); if (now - last < 24) return; last = now;
      FP.push({ x: e.clientX, y: e.clientY, vx: (Math.random() - .5), vy: Math.random() * .8 + .2, l: 1, d: .035, s: 8 + Math.random() * 8, k: Math.random() < .5 ? 0 : 1, g: .02 });
      if (!fxRun) { fxRun = true; requestAnimationFrame(fxLoop); }
    }, { passive: true });
  }

  /* ================= SNOW ================= */
  (function () {
    if (reduce) return;
    const c = $('#snow'), x = c.getContext('2d');
    let W, H, MX = -999, MY = -999, run = false;
    const rs = () => { W = c.width = innerWidth; H = c.height = innerHeight; };
    rs(); addEventListener('resize', rs);
    const flake = document.createElement('canvas'); flake.width = flake.height = 16;
    const fg = flake.getContext('2d'), gr = fg.createRadialGradient(8, 8, 0, 8, 8, 8);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.45, 'rgba(255,255,255,.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    fg.fillStyle = gr; fg.fillRect(0, 0, 16, 16);
    const N = isPhone ? 45 : 110, F = [];
    for (let i = 0; i < N; i++) F.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 3.5 + 2, s: Math.random() * .7 + .35, w: Math.random() * 6.28, o: Math.random() * .5 + .4 });
    if (canHover) addEventListener('mousemove', e => { MX = e.clientX; MY = e.clientY; }, { passive: true });
    function loop() {
      if (document.hidden) { run = false; return; }
      x.clearRect(0, 0, W, H);
      for (const p of F) {
        p.y += p.s; p.w += .012; p.x += Math.sin(p.w) * .45;
        const dx = p.x - MX, dy = p.y - MY, d2 = dx * dx + dy * dy;
        if (d2 < 9000) { const d = Math.sqrt(d2) || 1; p.x += dx / d * 2.5; p.y += dy / d * 1.5; }
        if (p.y > H + 5) { p.y = -5; p.x = Math.random() * W; }
        x.globalAlpha = p.o; x.drawImage(flake, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
      }
      requestAnimationFrame(loop);
    }
    const kick = () => { if (!run && !document.hidden) { run = true; requestAnimationFrame(loop); } };
    document.addEventListener('visibilitychange', kick); kick();
  })();

  /* ================= LIGHT BUTTON ================= */
  const lb = $('#lightBtn'); let lit = false;
  const lightTxt = () => { lb.textContent = T(lit ? 'light_off' : 'light_on'); };
  lightTxt();
  lb.addEventListener('click', () => {
    lit = !lit; window.YTree && window.YTree.setLit(lit);
    lb.classList.toggle('on', lit); lightTxt();
    const r = $('#stage').getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height * .12, isPhone ? 50 : 100);
  });

  /* ================= SCROLL PROGRESS ================= */
  const prog = $('#progress'); let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => { prog.style.transform = `scaleX(${scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)})`; ticking = false; });
  }, { passive: true });

  /* ================= MAGNETIC BUTTONS (desktop) ================= */
  if (canHover && !reduce) $$('.hero .btn,.banner .btn').forEach(b => {
    b.addEventListener('mousemove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .2}px,${(e.clientY - r.top - r.height / 2) * .3}px)`; });
    b.addEventListener('mouseleave', () => b.style.transform = '');
  });

  /* ================= JINGLE BELLS (public domain), synthesized ================= */
  (function () {
    const b = $('#music'); let ac = null, playing = false, timer;
    const F = { C: 523.25, D: 587.33, E: 659.25, F: 698.46, G: 783.99 };
    const song = 'E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 E1 D1 D1 E1 D2 G2 E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 G1 G1 F1 D1 C4'.split(' ');
    function bell(fr, t, d) {
      const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o2.type = 'triangle'; o.frequency.value = fr; o2.frequency.value = fr * 2.01;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + Math.max(d, .35) * 1.6);
      o.connect(g); o2.connect(g); g.connect(ac.destination); o.start(t); o2.start(t); o.stop(t + 2); o2.stop(t + 2);
    }
    function play() {
      let t = ac.currentTime + .1; const q = .26;
      for (const n of song) { const d = parseFloat(n.slice(1)) * q; bell(F[n[0]], t, d); t += d; }
      timer = setTimeout(() => { if (playing) play(); }, (t - ac.currentTime) * 1000 + 400);
    }
    b.addEventListener('click', () => {
      playing = !playing; b.classList.toggle('on', playing);
      if (playing) { ac = new (window.AudioContext || window.webkitAudioContext)(); play(); const r = b.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 30); }
      else { clearTimeout(timer); ac && ac.close(); ac = null; }
    });
  })();
  /* ================= WHATSAPP ================= */
  const WA = '380681139262';
  const waLinks = () => $$('#wa,.wa-link').forEach(a => { a.href = `https://wa.me/${WA}?text=${encodeURIComponent(T('wa_msg'))}`; });
  waLinks();

  /* ================= LANGUAGE CHANGE ================= */
  if (window.I18N) I18N.on(() => {
    renderProducts(); marquee(); lightTxt(); waLinks(); splitH1();
    menu.classList.remove('open'); burger.classList.remove('open');
  });

  /* shared with cart.js */
  window.YS = { P, IMG, fmt, old, burst, trail, isPhone, reduce, name, clr, T };
})();
