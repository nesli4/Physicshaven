/* PhysicsHaven — Serbest Atölye: elinle tut, koy, fırlat (2B fizik kum havuzu) */
(function () {
  'use strict';
  const IV = window.IV, U = IV.U, C = IV.C, D = IV.D, L = IV.L;
  const T = (tr, en, de) => [tr, en, de];
  const f = (v, d = 2) => U.fmt(v, d);
  const W = 960, H = 540, PXM = 100, FLOOR = 470, SHELF = 482;

  const KINDS = {
    ball: { e: '⚽', n: T('Top', 'Ball', 'Ball'), r: 18, m: 0.45, e2: 0.75, mu: 0.05, dyn: true },
    bowl: { e: '🎳', n: T('Demir gülle', 'Iron ball', 'Eisenkugel'), r: 22, m: 6, e2: 0.25, mu: 0.05, dyn: true, metal: true, draw: 'iron' },
    box: { e: '📦', n: T('Kutu', 'Box', 'Kiste'), r: 22, m: 2, e2: 0.15, mu: 0.55, dyn: true, box: true },
    balloon: { e: '🎈', n: T('Balon', 'Balloon', 'Ballon'), r: 20, m: 0.01, e2: 0.5, mu: 0.1, dyn: true, lift: 1.3 },
    feather: { e: '🪶', n: T('Tüy', 'Feather', 'Feder'), r: 14, m: 0.005, e2: 0.1, mu: 0.3, dyn: true, drag: 6 },
    ramp: { e: '📐', n: T('Rampa', 'Ramp', 'Rampe'), len: 220, ang: -0.35, stat: 'seg' },
    plank: { e: '🪵', n: T('Raf', 'Shelf', 'Brett'), len: 160, ang: 0, stat: 'seg' },
    spring: { e: '🌀', n: T('Yay', 'Spring', 'Feder'), w: 70, stat: 'spring', k: 900 },
    magnet: { e: '🧲', n: T('Mıknatıs', 'Magnet', 'Magnet'), stat: 'magnet' },
    fan: { e: '🌬️', n: T('Vantilatör', 'Fan', 'Ventilator'), stat: 'fan', dir: 1 },
    pend: { e: '🕰️', n: T('Sarkaç', 'Pendulum', 'Pendel'), stat: 'pend', len: 160 },
    gate: { e: '⛩️', n: T('Fotokapı', 'Photogate', 'Lichtschranke'), stat: 'gate' },
  };
  const SHELF_ORDER = ['ball', 'bowl', 'box', 'balloon', 'feather', 'ramp', 'plank', 'spring', 'magnet', 'fan', 'pend', 'gate'];
  const GRAV = [['earth', 9.8], ['moon', 1.62], ['mars', 3.71], ['jupiter', 24.79], ['zero', 0]];
  const CHAL = [
    { id: 'basket', n: T('Topu sepete at', 'Get a ball into the basket', 'Ball in den Korb') },
    { id: 'star', n: T('Balonu yıldıza ulaştır', 'Get the balloon to the star', 'Ballon zum Stern') },
    { id: 'high', n: T('Bir topu 4 m’den yükseğe fırlat (yay ile)', 'Launch a ball above 4 m (with a spring)', 'Ball über 4 m schleudern (mit Feder)') },
    { id: 'slide', n: T('Kutu rampada dursun, top yuvarlansın', 'Box stays on the ramp, ball rolls', 'Kiste bleibt, Ball rollt') },
  ];

  IV.Sandbox = function (host, o) {
    host.innerHTML = `<div class="sandbox"><div class="sbar">
        <button class="btn sm" data-out>🚪 ${IV.t('i_exit')}</button>
        <label>🌍 <select data-g>${GRAV.map(([k, g]) => `<option value="${g}">${k === 'zero' ? IV.L(T('Sıfır çekim', 'Zero-g', 'Schwerelos')) : L(IV.PLANETS[k].n)} · ${f(g, 2)}</option>`).join('')}</select></label>
        <label class="tog"><input type="checkbox" data-air checked> ${IV.L(T('Hava direnci', 'Air drag', 'Luftwiderstand'))}</label>
        <label class="tog"><input type="checkbox" data-trail> ${IV.L(T('İz', 'Trail', 'Spur'))}</label>
        <label class="tog"><input type="checkbox" data-vec checked> ${IV.L(T('Hız oku', 'Velocity', 'Geschw.'))}</label>
        <button class="btn sm" data-slow>🐢 ×1</button><button class="btn sm" data-pause>⏸</button><button class="btn sm" data-watch>⏱ 0,00 s</button><button class="btn sm" data-clear>🧹</button>
        <button class="btn sm primary" data-chal>🎯 ${IV.L(T('Görevler', 'Challenges', 'Aufgaben'))}</button></div>
      <div class="sstage"><canvas></canvas><div class="sinfo"></div><div class="schal" hidden></div></div></div>`;
    const stage = host.querySelector('.sstage'), canvas = host.querySelector('canvas'), g = canvas.getContext('2d'), info = host.querySelector('.sinfo'), chalEl = host.querySelector('.schal');
    let dpr = 1, sc = 1, ox = 0, oy = 0, Wc = 960, Hc = 540;
    function resize() { const r = stage.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1); Wc = Math.max(320, r.width); Hc = Math.max(240, r.height); canvas.width = Math.round(Wc * dpr); canvas.height = Math.round(Hc * dpr); canvas.style.width = Wc + 'px'; canvas.style.height = Hc + 'px'; sc = Math.min(Wc / W, Hc / H); ox = (Wc - W * sc) / 2; oy = (Hc - H * sc) / 2; }
    const ro = new ResizeObserver(resize); ro.observe(stage); resize();
    const prof = IV.Store.profile(); prof.workshop = prof.workshop || { c: {} };
    let grav = 9.8, air = true, trail = false, vec = true, slow = 1, paused = false, running = true, raf = 0, last = 0, t = 0, watch = { on: false, t: 0 };
    const objs = []; let id = 1, hand = { x: 480, y: 250, down: false, grab: null, off: { x: 0, y: 0 }, hist: [], hover: null, inside: false }, sel = null, toast = null;

    function make(kind, x, y) { const K = KINDS[kind]; const ob = Object.assign({ id: id++, kind, K, x, y, vx: 0, vy: 0, trail: [], maxH: 0 }, K.stat ? { stat: K.stat, ang: K.ang || 0, len: K.len || 0, k: K.k, dir: K.dir || 1 } : {}); if (K.stat === 'pend') { ob.bob = { x: x, y: y + K.len, vx: 0, vy: 0, r: 16, m: 1, K: { m: 1, r: 16, e2: 0.5, mu: 0 }, pend: ob }; } objs.push(ob); return ob; }
    // başlangıç sahnesi
    make('ramp', 300, 360); make('ball', 220, 260); make('box', 360, 300); make('spring', 700, FLOOR - 10);

    // ---------- giriş: el ----------
    const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left - ox) / sc, y: (e.clientY - r.top - oy) / sc }; };
    function pick(p) {
      for (let i = objs.length - 1; i >= 0; i--) { const ob = objs[i];
        if (ob.stat === 'pend' && Math.hypot(ob.bob.x - p.x, ob.bob.y - p.y) < 24) return { ob: ob.bob, pendBob: true };
        if (ob.K.dyn && Math.hypot(ob.x - p.x, ob.y - p.y) < ob.K.r + 10) return { ob };
        if (ob.stat === 'seg') { const d = segDist(p.x, p.y, ob); if (d.d < 16) return { ob }; }
        if (ob.stat === 'spring' && Math.abs(p.x - ob.x) < 40 && p.y > ob.y - 40 && p.y < ob.y + 14) return { ob };
        if ((ob.stat === 'magnet' || ob.stat === 'fan' || ob.stat === 'pend') && Math.hypot(ob.x - p.x, ob.y - p.y) < 30) return { ob };
        if (ob.stat === 'gate' && Math.abs(p.x - ob.x) < 28 && p.y > ob.y - 104 && p.y < ob.y + 4) return { ob };
      } return null;
    }
    canvas.addEventListener('pointerdown', (e) => {
      IV.Sfx.ensure(); canvas.setPointerCapture(e.pointerId); const p = toWorld(e); Object.assign(hand, p, { down: true, inside: true }); hand.hist = [{ x: p.x, y: p.y, t: performance.now() }];
      if (p.y > SHELF) { const i = Math.floor((p.x - 20) / 72); const k = SHELF_ORDER[i]; if (k && p.x > 20) { const ob = make(k, p.x, p.y - 40); hand.grab = ob; hand.off = { x: 0, y: 0 }; sel = ob; IV.Sfx.play('click'); } return; }
      const hit = pick(p); if (hit) { hand.grab = hit.ob; hand.off = { x: hit.ob.x - p.x, y: hit.ob.y - p.y }; sel = hit.pendBob ? hit.ob.pend : hit.ob; IV.Sfx.play('click'); }
    });
    canvas.addEventListener('pointermove', (e) => { const p = toWorld(e); Object.assign(hand, p, { inside: true }); hand.hist.push({ x: p.x, y: p.y, t: performance.now() }); if (hand.hist.length > 6) hand.hist.shift(); if (!hand.grab) { const h2 = pick(p); hand.hover = h2 ? h2.ob : null; } });
    const release = () => {
      const ob = hand.grab; hand.down = false; hand.grab = null; if (!ob) return;
      if (hand.x > W - 70 && hand.y > SHELF - 10) { const i = objs.findIndex((q) => q === ob || q.bob === ob); if (i >= 0) objs.splice(i, 1); if (sel === ob || (sel && sel.bob === ob)) sel = null; IV.Sfx.play('crash'); return; }
      if (ob.K && ob.K.dyn || ob.pend) { const hst = hand.hist; if (hst.length >= 2) { const a = hst[0], b = hst[hst.length - 1], dt = Math.max(16, b.t - a.t) / 1000; ob.vx = U.clamp((b.x - a.x) / dt / PXM, -15, 15); ob.vy = U.clamp((b.y - a.y) / dt / PXM, -15, 15); } ob.maxH = 0; ob.trail = []; }
    };
    canvas.addEventListener('pointerup', release); canvas.addEventListener('pointercancel', release);
    canvas.addEventListener('pointerleave', () => { hand.inside = false; });
    canvas.addEventListener('wheel', (e) => { const ob = hand.grab || sel; if (ob && ob.stat === 'seg') { e.preventDefault(); ob.ang += Math.sign(e.deltaY) * 0.05; } else if (ob && ob.stat === 'spring') { e.preventDefault(); ob.k = U.clamp(ob.k - Math.sign(e.deltaY) * 100, 200, 3000); } else if (ob && ob.stat === 'pend') { e.preventDefault(); ob.len = U.clamp(ob.len - Math.sign(e.deltaY) * 10, 60, 300); } }, { passive: false });
    const onKey = (e) => { const tag = (e.target && e.target.tagName) || ''; if (tag === 'INPUT' || tag === 'SELECT') return; const ob = hand.grab || sel; const k = e.key.toLowerCase();
      if (k === 'escape') return o.onExit(); if (k === 'p' || k === ' ') { e.preventDefault(); togglePause(); }
      if (!ob) return; if (k === 'q' && ob.stat === 'seg') ob.ang -= 0.05; if (k === 'e' && ob.stat === 'seg') ob.ang += 0.05; if (k === 'q' && ob.stat === 'fan') ob.dir = -ob.dir; if (k === 'e' && ob.stat === 'fan') ob.dir = -ob.dir; if ((k === '+' || k === '=') && ob.stat === 'spring') ob.k = Math.min(3000, ob.k + 100); if (k === '-' && ob.stat === 'spring') ob.k = Math.max(200, ob.k - 100); if (k === 'delete' || k === 'backspace') { const i = objs.indexOf(ob); if (i >= 0) objs.splice(i, 1); sel = null; } };
    window.addEventListener('keydown', onKey);
    // araç çubuğu
    const $ = (s) => host.querySelector(s);
    $('[data-out]').addEventListener('click', () => o.onExit());
    $('[data-g]').addEventListener('change', (e) => { grav = parseFloat(e.target.value); });
    $('[data-air]').addEventListener('change', (e) => (air = e.target.checked)); $('[data-trail]').addEventListener('change', (e) => (trail = e.target.checked)); $('[data-vec]').addEventListener('change', (e) => (vec = e.target.checked));
    $('[data-slow]').addEventListener('click', (e) => { slow = slow === 1 ? 0.25 : 1; e.currentTarget.textContent = `🐢 ×${slow === 1 ? '1' : '¼'}`; });
    function togglePause() { paused = !paused; $('[data-pause]').textContent = paused ? '▶' : '⏸'; }
    $('[data-pause]').addEventListener('click', togglePause);
    $('[data-watch]').addEventListener('click', () => { if (watch.on) watch.on = false; else { watch.on = true; watch.t = 0; } });
    $('[data-clear]').addEventListener('click', () => { objs.length = 0; sel = null; });
    let chal = null;
    $('[data-chal]').addEventListener('click', () => { chalEl.hidden = !chalEl.hidden; renderChal(); });
    function renderChal() { chalEl.innerHTML = `<b>🎯 ${IV.L(T('Görevler', 'Challenges', 'Aufgaben'))}</b>` + CHAL.map((c) => `<button class="chip ${chal === c.id ? 'on' : ''}" data-c="${c.id}">${prof.workshop.c[c.id] ? '✅' : '⬜'} ${U.esc(L(c.n))}</button>`).join('') + `<button class="chip" data-c="">✖ ${IV.L(T('Serbest mod', 'Free play', 'Freies Spiel'))}</button>`; chalEl.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => { chal = b.dataset.c || null; setupChal(); renderChal(); })); }
    const basket = { x: 860, y: 330, w: 70, h: 40 }, star = { x: 120, y: 90 };
    function setupChal() { if (chal === 'slide') { objs.length = 0; make('ramp', 480, 330).ang = -0.4; } }
    function win(cid) { if (!prof.workshop.c[cid]) { prof.workshop.c[cid] = 1; prof.coins += 15; IV.Store.save(); IV.Sfx.play('win'); toast = { text: `🎉 ${IV.L(T('Görev tamam! +15 🪙', 'Challenge done! +15 🪙', 'Aufgabe geschafft! +15 🪙'))}`, t: 3 }; renderChal(); } }

    // ---------- fizik ----------
    function segEnds(s) { const hx = Math.cos(s.ang) * s.len / 2, hy = Math.sin(s.ang) * s.len / 2; return [s.x - hx, s.y - hy, s.x + hx, s.y + hy]; }
    function segDist(px, py, s) { const [x1, y1, x2, y2] = segEnds(s); const dx = x2 - x1, dy = y2 - y1; const tt = U.clamp(((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy), 0, 1); const cx = x1 + tt * dx, cy = y1 + tt * dy; return { d: Math.hypot(px - cx, py - cy), cx, cy }; }
    function collideSeg(b, s, R) { const q = segDist(b.x, b.y, s); if (q.d >= R || q.d === 0) return false; const nx = (b.x - q.cx) / q.d, ny = (b.y - q.cy) / q.d; b.x = q.cx + nx * R; b.y = q.cy + ny * R; contact(b, nx, ny); return true; }
    function contact(b, nx, ny) { // nx,ny: yüzeyden cisme doğru birim normal (piksel ekseninde)
      const vn = b.vx * nx + b.vy * ny; if (vn >= 0) return; const K = b.K; const tx = -ny, ty = nx; let vt = b.vx * tx + b.vy * ty; const e2 = Math.abs(vn) < 0.6 ? 0 : K.e2; const vn2 = -vn * e2;
      // sürtünme: statik (kutu) ya da kinetik
      const gn = grav * Math.max(0, -ny); const gt = grav * ty; // yerçekiminin normal ve teğet bileşenleri (y aşağı)
      if (K.box && Math.abs(vt) < 0.25 && Math.abs(gt) <= K.mu * gn + 1e-6) vt = 0; else { const dv = K.mu * Math.abs(vn) * 1.0 + K.mu * gn * curDt; vt = Math.sign(vt) * Math.max(0, Math.abs(vt) - dv); }
      b.vx = vn2 * nx + vt * tx; b.vy = vn2 * ny + vt * ty; b.rest = true; b.restN = [nx, ny];
    }
    function bodies() { const list = []; for (const ob of objs) { if (ob.K.dyn) list.push(ob); if (ob.stat === 'pend') list.push(ob.bob); } return list; }
    function step(dt) {
      curDt = dt;
      const list = bodies();
      for (const b of list) {
        if (b === hand.grab) { b.x = hand.x + hand.off.x; b.y = hand.y + hand.off.y; b.vx = b.vy = 0; if (b.pend) { const pv = b.pend, dx = b.x - pv.x, dy = b.y - pv.y, d = Math.hypot(dx, dy) || 1; b.x = pv.x + dx / d * pv.len; b.y = pv.y + dy / d * pv.len; } continue; }
        const K = b.K; let ax = 0, ay = grav; // m/s², y aşağı
        if (K.lift) ay = -grav * (K.lift - 1); // kaldırma: (ρV/m − 1)·g yukarı
        if (air) { const v = Math.hypot(b.vx, b.vy); const kd = (K.drag || 0.02) * (K.lift ? 2.5 : 1) / Math.max(0.05, K.m * 20); ax -= kd * b.vx * v; ay -= kd * b.vy * v; if (K.drag) { ax -= K.drag * b.vx; ay -= K.drag * b.vy; } }
        for (const ob of objs) {
          if (ob.stat === 'magnet' && K.metal) { const dx = ob.x - b.x, dy = ob.y - b.y, r = Math.max(30, Math.hypot(dx, dy)); const F = 9e5 / (r * r); ax += F * dx / r / K.m; ay += F * dy / r / K.m; }
          if (ob.stat === 'fan') { const dx = (b.x - ob.x) * ob.dir; if (dx > 0 && dx < 420 && Math.abs(b.y - ob.y) < 70) { const F = 6 * (1 - dx / 420); ax += ob.dir * F / Math.max(0.3, K.m * 2) * (K.lift || K.drag ? 3 : 1); } }
          if (ob.stat === 'spring') { const top = ob.y - 26 + 0; const R = K.r || 16; if (Math.abs(b.x - ob.x) < ob.K.w / 2 + R * 0.4 && b.y + R > top && b.y < ob.y + 10) { const x = (b.y + R - top) / PXM; ay -= ob.k * x / K.m; ob.comp = Math.max(ob.comp || 0, x); } }
        }
        b.vx += ax * dt; b.vy += ay * dt; b.x += b.vx * PXM * dt; b.y += b.vy * PXM * dt; b.rest = false;
        if (b.pend) { const pv = b.pend, dx = b.x - pv.x, dy = b.y - pv.y, d = Math.hypot(dx, dy) || 1; b.x = pv.x + dx / d * pv.len; b.y = pv.y + dy / d * pv.len; const nx = dx / d, ny = dy / d, vr = b.vx * nx + b.vy * ny; b.vx -= vr * nx; b.vy -= vr * ny; }
        const R = K.r || 16;
        if (b.y + R > FLOOR) { b.y = FLOOR - R; contact(b, 0, -1); }
        if (b.y - R < 0) { b.y = R; if (b.vy < 0) b.vy = -b.vy * K.e2; }
        if (b.x - R < 0) { b.x = R; if (b.vx < 0) b.vx = -b.vx * K.e2; } if (b.x + R > W) { b.x = W - R; if (b.vx > 0) b.vx = -b.vx * K.e2; }
        for (const s of objs) if (s.stat === 'seg') collideSeg(b, s, R + 4);
        if (chal === 'basket') { if (b.x > basket.x - basket.w / 2 && b.x < basket.x + basket.w / 2) { if (b.y > basket.y - basket.h && b.y < basket.y && b.vy > 0 && K.dyn && !K.lift) win('basket'); collideSeg(b, { x: basket.x, y: basket.y, ang: 0, len: basket.w }, R); } }
      }
      // cisim–cisim çarpışmaları
      for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const a = list[i], b = list[j]; const ra = a.K.r || 16, rb = b.K.r || 16; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d === 0 || d >= ra + rb) continue; const nx = dx / d, ny = dy / d, ov = ra + rb - d; const ma = a === hand.grab ? 1e9 : a.K.m, mb = b === hand.grab ? 1e9 : b.K.m; const wa = mb / (ma + mb), wb = ma / (ma + mb); a.x -= nx * ov * wa; a.y -= ny * ov * wa; b.x += nx * ov * wb; b.y += ny * ov * wb; const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv < 0) { const e2 = Math.min(a.K.e2, b.K.e2); const jj = -(1 + e2) * rv / (1 / ma + 1 / mb); a.vx -= jj * nx / ma; a.vy -= jj * ny / ma; b.vx += jj * nx / mb; b.vy += jj * ny / mb; if (Math.abs(rv) > 1.5) IV.Sfx.play('tick'); } }
      simT += dt;
      for (const gt of objs) if (gt.stat === 'gate') for (const b of list) { const R = b.K.r || 16; const inG = Math.abs(b.x - gt.x) < R && b.y > gt.y - 90 && b.y < gt.y; const k = gt.id; b.gIn = b.gIn || {}; if (inG && b.gIn[k] == null) b.gIn[k] = simT; else if (!inG && b.gIn[k] != null) { const dtg = simT - b.gIn[k]; b.gIn[k] = null; if (dtg > 1e-3) { gt.last = { v: 2 * R / PXM / dtg, dt: dtg, at: simT, who: b.K.e }; const others = objs.filter((q) => q.stat === 'gate' && q !== gt && q.last && q.last.who === b.K.e); if (others.length) { const o2 = others.sort((a2, b2) => b2.last.at - a2.last.at)[0]; gt.between = { dt: simT - o2.last.at, d: Math.abs(gt.x - o2.x) / PXM }; } IV.Sfx.play('tick'); } } }
      for (const b of list) { const hgt = (FLOOR - (b.y + (b.K.r || 16))) / PXM; b.maxH = Math.max(b.maxH || 0, hgt); if (chal === 'high' && hgt > 4 && b.kind === 'ball' && b !== hand.grab) win('high'); if (chal === 'star' && b.kind === 'balloon' && Math.hypot(b.x - star.x, b.y - star.y) < 40) win('star'); }
      if (chal === 'slide') { const box = objs.find((q) => q.kind === 'box'), ball = objs.find((q) => q.kind === 'ball'), ramp = objs.find((q) => q.kind === 'ramp'); if (box && ball && ramp && box !== hand.grab && ball !== hand.grab) { const onR = segDist(box.x, box.y, ramp).d < (box.K.r + 8) && Math.hypot(box.vx, box.vy) < 0.05 && Math.abs(Math.tan(ramp.ang)) > 0.2; if (onR) { box.still = (box.still || 0) + dt; } else box.still = 0; if (box.still > 1.5 && Math.hypot(ball.vx, ball.vy) > 0.5 && segDist(ball.x, ball.y, ramp).d < ball.K.r + 8) win('slide'); } }
    }
    function update(dt) {
      t += dt; if (watch.on) watch.t += dt * slow; $('[data-watch]').textContent = `⏱ ${f(watch.t, 2)} s`;
      for (const ob of objs) if (ob.stat === 'spring') ob.comp = 0;
      if (hand.grab && !hand.grab.K.dyn && !hand.grab.pend) { const ob = hand.grab; ob.x = U.clamp(hand.x + hand.off.x, 10, W - 10); ob.y = U.clamp(hand.y + hand.off.y, 20, ob.stat === 'spring' ? FLOOR - 10 : FLOOR - 4); if (ob.stat === 'spring') ob.y = Math.min(ob.y, FLOOR - 10); if (ob.stat === 'pend') { ob.bob.x += 0; } }
      if (!paused) { const n = 6, st = dt * slow / n; for (let i = 0; i < n; i++) step(st); const sb = sel && (sel.K.dyn ? sel : sel.bob); if (sb) { hist.push([simT, Math.max(0, (FLOOR - (sb.y + (sb.K.r || 16))) / PXM), -sb.vy, Math.hypot(sb.vx, sb.vy), sb]); } while (hist.length && (hist[0][0] < simT - 6 || hist[0][4] !== (sel && (sel.K.dyn ? sel : sel.bob)))) hist.shift(); }
      if (trail && !paused) for (const b of bodies()) { if (b === hand.grab) continue; b.tAcc = (b.tAcc || 0) + dt * slow; if (b.tAcc > 0.08) { b.tAcc = 0; b.trail.push([b.x, b.y]); if (b.trail.length > 60) b.trail.shift(); } }
      if (toast) { toast.t -= dt; if (toast.t <= 0) toast = null; }
      renderInfo();
    }
    let infoT = 0, curDt = 1 / 240, simT = 0; const hist = [];
    function renderInfo() { infoT++; if (infoT % 6) return; const ob = sel && objs.includes(sel) ? sel : null; if (!ob) { info.innerHTML = `<small>${IV.L(T('🖐️ Raftan bir nesne sürükle. Tut, taşı, fırlat! Rampayı tekerlek ya da Q/E ile döndür.', '🖐️ Drag an item from the shelf. Grab, move, throw! Rotate ramps with the wheel or Q/E.', '🖐️ Ziehe etwas aus dem Regal. Greifen, tragen, werfen! Rampen mit Mausrad oder Q/E drehen.'))}</small>`; return; }
      const b = ob.stat === 'pend' ? ob.bob : ob; let html = `<b>${ob.K.e} ${U.esc(L(ob.K.n))}</b>`;
      if (b.K && (b.K.dyn || ob.stat === 'pend')) { const m = b.K.m, v = Math.hypot(b.vx, b.vy), h = Math.max(0, (FLOOR - (b.y + (b.K.r || 16))) / PXM); html += ` · m = ${f(m, m < 0.1 ? 3 : 2)} kg · v = ${f(v)} m/s · h = ${f(h)} m<br><span>E<sub>k</sub> = ½mv² = ${f(0.5 * m * v * v)} J</span> · <span>E<sub>p</sub> = mgh = ${f(m * grav * h)} J</span> · <span>${IV.L(T('Ağırlık', 'Weight', 'Gewicht'))} = ${f(m * grav)} N</span>`; if (ob.stat === 'pend') html += `<br>T = 2π√(L/g) = ${grav > 0 ? f(2 * Math.PI * Math.sqrt(ob.len / PXM / grav)) + ' s' : '∞'} (L = ${f(ob.len / PXM)} m)`; if (b.K.lift) html += `<br><small>${IV.L(T('Kaldırma kuvveti ağırlığından büyük → yükselir. Sıfır çekimde kaldırma kuvveti de yok olur!', 'Buoyancy beats weight → it rises. In zero-g buoyancy vanishes too!', 'Auftrieb > Gewicht → steigt. In Schwerelosigkeit verschwindet auch der Auftrieb!'))}</small>`; if (b.K.box) html += `<br><small>${IV.L(T('Kutu yuvarlanmaz, kayar: statik sürtünme katsayısı μ = 0,55. Rampa eğimi tanθ < μ ise durur.', 'A box slides instead of rolling: static friction μ = 0.55. It stays if tanθ < μ.', 'Eine Kiste rutscht statt zu rollen: μ = 0,55. Bei tanθ < μ bleibt sie liegen.'))}</small>`; html += ` <small>${IV.L(T('en yüksek', 'max', 'max.'))} ${f(b.maxH || 0)} m</small>`; }
      else if (ob.stat === 'seg') html += ` · ${IV.L(T('eğim', 'angle', 'Neigung'))} θ = ${f(Math.abs(ob.ang * 180 / Math.PI), 0)}° · tanθ = ${f(Math.abs(Math.tan(ob.ang)))} <small>(${IV.L(T('tekerlek / Q E ile döndür', 'rotate with wheel / Q E', 'drehen: Mausrad / Q E'))})</small>`;
      else if (ob.stat === 'spring') html += ` · k = ${f(ob.k, 0)} N/m <small>(${IV.L(T('tekerlek ya da + / − ile değiştir', 'change with wheel or + / −', 'ändern: Mausrad oder + / −'))})</small> · F = k·x, E = ½kx²`;
      else if (ob.stat === 'magnet') html += ` · ${IV.L(T('Sadece demir gülleyi çeker (F ∝ 1/r²)', 'Attracts only the iron ball (F ∝ 1/r²)', 'Zieht nur die Eisenkugel an (F ∝ 1/r²)'))}`;
      else if (ob.stat === 'gate') html += ` · ${IV.L(T('Işık demeti kesildiği sürece sayar: v = çap / Δt. İki fotokapı koyarsan aradaki ortalama hızı da ölçer.', 'Times how long the beam is blocked: v = diameter / Δt. Two gates also give the average speed between them.', 'Misst die Unterbrechungszeit: v = Durchmesser / Δt. Zwei Schranken messen auch die Durchschnittsgeschwindigkeit.'))}`;
      else if (ob.stat === 'fan') html += ` · ${IV.L(T('Hafif cisimleri daha çok iter: a = F / m. Yön: Q/E', 'Pushes light things harder: a = F / m. Flip: Q/E', 'Schiebt Leichtes stärker: a = F / m. Richtung: Q/E'))}`;
      info.innerHTML = html;
    }
    // ---------- çizim ----------
    function draw() {
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#2B2219'; g.fillRect(0, 0, Wc, Hc); g.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * ox, dpr * oy);
      g.fillStyle = '#FFF8EC'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(181,101,29,.12)'; g.lineWidth = 1; for (let x = 0; x <= W; x += 50) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, FLOOR); g.stroke(); } for (let y = FLOOR; y >= 0; y -= 50) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      for (let m = 0; m <= 4.5; m += 0.5) { const y = FLOOR - m * PXM; D.text(g, `${f(m, 1)} m`, 6, y - 6, { size: 10, color: '#B5651D', font: 'mono' }); }
      g.fillStyle = '#C98B4B'; g.fillRect(0, FLOOR, W, H - FLOOR); g.fillStyle = '#A9743E'; g.fillRect(0, SHELF - 4, W, 4);
      // raf (envanter)
      SHELF_ORDER.forEach((k, i) => { const x = 20 + i * 72 + 36; D.panel(g, x - 32, SHELF + 4, 64, 50, { r: 10, flat: true }); D.text(g, KINDS[k].e, x, SHELF + 24, { size: 24, align: 'center' }); D.text(g, L(KINDS[k].n), x, SHELF + 46, { size: 9, align: 'center', weight: 700, color: C.dim }); });
      D.text(g, '🗑️', W - 36, SHELF + 28, { size: 30, align: 'center' });
      // görev öğeleri
      if (chal === 'basket') { g.strokeStyle = C.orange; g.lineWidth = 4; g.beginPath(); g.moveTo(basket.x - basket.w / 2, basket.y - basket.h); g.lineTo(basket.x - basket.w / 2 + 6, basket.y); g.lineTo(basket.x + basket.w / 2 - 6, basket.y); g.lineTo(basket.x + basket.w / 2, basket.y - basket.h); g.stroke(); D.text(g, '🧺', basket.x, basket.y + 20, { size: 18, align: 'center' }); }
      if (chal === 'star') D.text(g, '⭐', star.x, star.y, { size: 40, align: 'center' });
      if (chal === 'high') { g.strokeStyle = C.green; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(0, FLOOR - 400); g.lineTo(W, FLOOR - 400); g.stroke(); g.setLineDash([]); }
      // nesneler
      for (const ob of objs) {
        const hov = hand.hover === ob || sel === ob;
        if (ob.stat === 'seg') { const [x1, y1, x2, y2] = segEnds(ob); g.strokeStyle = ob.kind === 'ramp' ? '#8B5A2B' : '#A0703E'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); if (hov) { g.strokeStyle = 'rgba(244,196,48,.6)'; g.lineWidth = 16; g.globalAlpha = 0.5; g.stroke(); g.globalAlpha = 1; } if (ob.kind === 'ramp') { g.fillStyle = 'rgba(139,90,43,.25)'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(Math.max(x1, x2) === x2 ? x2 : x1, Math.max(y1, y2)); g.fill(); } g.lineCap = 'butt'; }
        else if (ob.stat === 'spring') { const c = Math.min(22, (ob.comp || 0) * PXM); const top = ob.y - 26 + c; g.fillStyle = '#5B6B76'; g.fillRect(ob.x - 36, ob.y, 72, 10); g.strokeStyle = '#7C8B94'; g.lineWidth = 3; g.beginPath(); for (let k = 0; k <= 8; k++) g.lineTo(ob.x + (k % 2 ? -22 : 22), ob.y - (ob.y - top) * k / 8); g.stroke(); g.fillStyle = hov ? C.yellow : C.red; g.fillRect(ob.x - 36, top - 5, 72, 6); D.text(g, `k=${ob.k}`, ob.x, ob.y + 22, { size: 10, align: 'center', font: 'mono', color: C.dim }); }
        else if (ob.stat === 'magnet') { if (hov) { g.strokeStyle = 'rgba(106,75,214,.3)'; for (let r = 40; r < 160; r += 40) { g.beginPath(); g.arc(ob.x, ob.y, r, 0, 7); g.stroke(); } } D.text(g, '🧲', ob.x, ob.y, { size: 40, align: 'center' }); }
        else if (ob.stat === 'fan') { g.save(); g.translate(ob.x, ob.y); g.scale(-ob.dir, 1); D.text(g, '🌬️', 0, 0, { size: 40, align: 'center' }); g.restore(); g.strokeStyle = 'rgba(47,123,214,.25)'; for (let k = 0; k < 4; k++) { const off = ((t * 120 + k * 100) % 400); g.beginPath(); g.moveTo(ob.x + ob.dir * (30 + off), ob.y - 20); g.lineTo(ob.x + ob.dir * (60 + off), ob.y - 20); g.moveTo(ob.x + ob.dir * (30 + off), ob.y + 20); g.lineTo(ob.x + ob.dir * (60 + off), ob.y + 20); g.stroke(); } }
        else if (ob.stat === 'gate') { g.fillStyle = '#374151'; g.fillRect(ob.x - 22, ob.y - 96, 8, 96); g.fillRect(ob.x + 14, ob.y - 96, 8, 96); g.fillRect(ob.x - 22, ob.y - 100, 44, 8); g.strokeStyle = 'rgba(239,68,68,.6)'; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(ob.x - 14, ob.y - 50); g.lineTo(ob.x + 14, ob.y - 50); g.stroke(); g.setLineDash([]); if (hov) { g.strokeStyle = C.yellow; g.strokeRect(ob.x - 26, ob.y - 104, 52, 106); } if (ob.last) { const txt = `v = ${f(ob.last.v)} m/s · Δt = ${f(ob.last.dt * 1000, 0)} ms`; g.font = '700 11px monospace'; const w = g.measureText(txt).width + 12; g.fillStyle = '#111827'; D.rrect(g, ob.x - w / 2, ob.y - 128, w, 20, 6); g.fill(); D.text(g, txt, ob.x, ob.y - 118, { size: 11, align: 'center', color: '#4ADE80', font: 'mono', weight: 700 }); if (ob.between) D.text(g, `↔ ${f(ob.between.d)} m / ${f(ob.between.dt)} s = ${f(ob.between.d / ob.between.dt)} m/s`, ob.x, ob.y - 140, { size: 11, align: 'center', color: '#B45309', font: 'mono', weight: 700 }); } }
        else if (ob.stat === 'pend') { const b = ob.bob; g.strokeStyle = '#555'; g.lineWidth = 2; g.beginPath(); g.moveTo(ob.x, ob.y); g.lineTo(b.x, b.y); g.stroke(); g.fillStyle = '#5B6B76'; g.fillRect(ob.x - 16, ob.y - 6, 32, 8); g.fillStyle = hov ? C.yellow : '#C9A227'; g.beginPath(); g.arc(b.x, b.y, 16, 0, 7); g.fill(); g.strokeStyle = '#7A5A00'; g.stroke(); }
        else if (ob.K.dyn) {
          if (trail && ob.trail.length) { g.fillStyle = 'rgba(232,118,10,.6)'; for (const [x, y] of ob.trail) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); } }
          if (hov) { g.strokeStyle = C.yellow; g.lineWidth = 3; g.beginPath(); g.arc(ob.x, ob.y, ob.K.r + 6, 0, 7); g.stroke(); }
          if (ob.K.box) { g.fillStyle = '#C8955A'; g.fillRect(ob.x - ob.K.r, ob.y - ob.K.r, ob.K.r * 2, ob.K.r * 2); g.strokeStyle = '#8B5A2B'; g.lineWidth = 2; g.strokeRect(ob.x - ob.K.r, ob.y - ob.K.r, ob.K.r * 2, ob.K.r * 2); g.beginPath(); g.moveTo(ob.x - ob.K.r, ob.y - 4); g.lineTo(ob.x + ob.K.r, ob.y - 4); g.stroke(); }
          else if (ob.K.draw === 'iron') { const gr = g.createRadialGradient(ob.x - 6, ob.y - 6, 2, ob.x, ob.y, ob.K.r); gr.addColorStop(0, '#9AA4AD'); gr.addColorStop(1, '#3A434B'); g.fillStyle = gr; g.beginPath(); g.arc(ob.x, ob.y, ob.K.r, 0, 7); g.fill(); }
          else if (ob.kind === 'balloon') { g.strokeStyle = '#888'; g.lineWidth = 1; g.beginPath(); g.moveTo(ob.x, ob.y + 20); g.quadraticCurveTo(ob.x + 6, ob.y + 36, ob.x, ob.y + 50); g.stroke(); D.text(g, '🎈', ob.x, ob.y, { size: 40, align: 'center' }); }
          else D.text(g, ob.K.e, ob.x, ob.y, { size: ob.K.r * 2, align: 'center' });
          if (vec && Math.hypot(ob.vx, ob.vy) > 0.3 && ob !== hand.grab) D.arrow(g, ob.x, ob.y, ob.x + ob.vx * 12, ob.y + ob.vy * 12, C.green, 2.5, 8);
        }
      }
      if (toast) { g.globalAlpha = Math.min(1, toast.t); D.panel(g, W / 2 - 170, FLOOR - 50, 340, 40, { r: 20 }); D.text(g, toast.text, W / 2, FLOOR - 30, { size: 16, weight: 700, align: 'center', color: C.green }); g.globalAlpha = 1; }
      if (paused) D.text(g, '⏸', W - 30, 30, { size: 26, align: 'center' });
      if (hist.length > 3) { const gx = W - 290, gy = 60, gw = 270, gh = 130, t0 = hist[hist.length - 1][0] - 6; D.panel(g, gx - 8, gy - 24, gw + 16, gh * 2 + 50, { r: 12 }); const plot = (idx, y0, col, label, sym) => { const vals = hist.map((h) => h[idx]); let mx = Math.max(0.5, ...vals.map(Math.abs)); const mn = sym ? -mx : 0; g.strokeStyle = 'rgba(0,0,0,.12)'; g.strokeRect(gx, y0, gw, gh); if (sym) { g.beginPath(); g.moveTo(gx, y0 + gh / 2); g.lineTo(gx + gw, y0 + gh / 2); g.stroke(); } g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); hist.forEach((h, i) => { const x = gx + (h[0] - t0) / 6 * gw, y = y0 + gh - (h[idx] - mn) / (mx - mn) * gh; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); D.text(g, label, gx + 4, y0 + 10, { size: 11, color: col, weight: 700 }); D.text(g, f(mx, 1), gx + gw - 2, y0 + 10, { size: 9, color: C.dim, align: 'right', font: 'mono' }); }; D.text(g, IV.L(T('📈 Veri kaydedici (son 6 s)', '📈 Data logger (last 6 s)', '📈 Datenlogger (6 s)')), gx, gy - 10, { size: 12, weight: 700 }); plot(1, gy, C.blue, 'h (m) – t', false); plot(2, gy + gh + 14, C.red, 'vᵧ (m/s) – t', true); }
      // el
      if (hand.inside) { const em = hand.grab ? '✊' : hand.hover ? '🫳' : '🖐️'; g.save(); g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 8; D.text(g, em, hand.x + 6, hand.y + 10, { size: 40, align: 'center' }); g.restore(); }
    }
    function frame(ts) { if (!running) return; const dt = Math.min(0.033, (ts - (last || ts)) / 1000); last = ts; update(dt); draw(); raf = requestAnimationFrame(frame); }
    raf = requestAnimationFrame(frame);
    return { destroy() { running = false; cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('keydown', onKey); }, _objs: objs, _make: make, _set: (o2) => { if (o2.grav != null) grav = o2.grav; } };
  };
})();
