/* PhysicsHaven — Optik tezgâhı: lazer, ışık kutusu, beyaz ışık, mercekler, ayna, prizma, cam blok, ekran (2B ışın izleme, Snell yasası, tam yansıma, renk ayrışması) */
(function () {
  'use strict';
  const IV = window.IV, U = IV.U, C = IV.C, D = IV.D, L = IV.L, A = IV.ART;
  const T = (tr, en, de) => [tr, en, de];
  const f = (v, d = 2) => U.fmt(v, d);
  const W = 960, H = 540, SHELF = 482, PXCM = 10; // 10 px = 1 cm
  const KIND = {
    laser: { n: T('Lazer', 'Laser', 'Laser'), src: 1 },
    box: { n: T('Işık kutusu', 'Ray box', 'Strahlenbox'), src: 3 },
    white: { n: T('Beyaz ışık', 'White light', 'Weißlicht'), src: 1, white: 1 },
    conv: { n: T('İnce kenarlı mercek', 'Converging lens', 'Sammellinse'), len: 120, f: 120 },
    div: { n: T('Kalın kenarlı mercek', 'Diverging lens', 'Zerstreuungslinse'), len: 120, f: -120 },
    mirror: { n: T('Düz ayna', 'Plane mirror', 'Spiegel'), len: 130 },
    prism: { n: T('Prizma', 'Prism', 'Prisma'), size: 110, nn: 1.5 },
    block: { n: T('Cam blok', 'Glass block', 'Glasblock'), w: 130, h: 80, nn: 1.5 },
    screen: { n: T('Ekran', 'Screen', 'Schirm'), len: 200 },
  };
  const SHELF_ORDER = ['laser', 'box', 'white', 'conv', 'div', 'mirror', 'prism', 'block', 'screen'];
  const COLORS = [{ nm: 650, c: '#FF3B3B' }, { nm: 532, c: '#2EE66B' }, { nm: 450, c: '#4B7BFF' }];
  const SPECTRUM = [{ nm: 680, c: '#FF2A2A' }, { nm: 610, c: '#FF8C1A' }, { nm: 580, c: '#FFE14D' }, { nm: 530, c: '#38E06A' }, { nm: 470, c: '#3D7BFF' }, { nm: 420, c: '#9B5CFF' }];
  const nOf = (base, nm) => base + 0.012 * (1e6 / (nm * nm) - 1e6 / (589 * 589)) * 1; // Cauchy benzeri dağılım
  const GOALS = [
    { id: 'o1', n: T('Lazeri aynayla ekrana yansıt', 'Bounce the laser off a mirror onto the screen', 'Laser über Spiegel auf den Schirm'), ok: (st) => st.hits.some((h) => h.path.includes('mirror') && h.kind === 'screen') },
    { id: 'o2', n: T('Beyaz ışığı prizmayla renklere ayır', 'Split white light with a prism', 'Weißlicht mit Prisma zerlegen'), ok: (st) => st.hits.filter((h) => h.white && h.path.includes('prism') && h.kind === 'screen').length >= 4 },
    { id: 'o3', n: T('Işık kutusunun ışınlarını mercekle ekranda bir noktada topla', 'Focus the ray box beams to one point on the screen', 'Strahlen der Box auf dem Schirm bündeln'), ok: (st) => { const hs = st.hits.filter((h) => h.box && h.kind === 'screen' && h.path.includes('conv')); if (hs.length < 3) return false; const ys = hs.map((h) => h.x + h.y); return Math.max(...ys) - Math.min(...ys) < 8; } },
    { id: 'o4', n: T('Cam blokta tam yansıma oluştur', 'Make total internal reflection in glass', 'Totalreflexion im Glas erzeugen'), ok: (st) => st.tir },
  ];

  /* ---------- geometri ---------- */
  const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  function shapeSegs(e) { // [x1,y1,x2,y2,type]
    const K = KIND[e.kind];
    if (['conv', 'div', 'mirror', 'screen'].includes(e.kind)) { const len = e.len || K.len; const [dx, dy] = rot(0, len / 2, e.ang); return [[e.x - dx, e.y - dy, e.x + dx, e.y + dy]]; }
    let pts = [];
    if (e.kind === 'prism') { const s = K.size; pts = [[0, -s * 0.577], [s / 2, s * 0.289], [-s / 2, s * 0.289]]; }
    if (e.kind === 'block') { const w = K.w / 2, h = K.h / 2; pts = [[-w, -h], [w, -h], [w, h], [-w, h]]; }
    pts = pts.map(([x, y]) => { const [a, b] = rot(x, y, e.ang); return [e.x + a, e.y + b]; });
    return pts.map((p, i) => { const q = pts[(i + 1) % pts.length]; return [p[0], p[1], q[0], q[1]]; });
  }
  function inside(e, x, y) { const segs = shapeSegs(e); let c = false; for (const [x1, y1, x2, y2] of segs) if ((y1 > y) !== (y2 > y) && x < (x2 - x1) * (y - y1) / (y2 - y1) + x1) c = !c; return c; }
  function hitSeg(ox, oy, dx, dy, s) { const [x1, y1, x2, y2] = s; const ex = x2 - x1, ey = y2 - y1; const den = dx * ey - dy * ex; if (Math.abs(den) < 1e-9) return null; const tt = ((x1 - ox) * ey - (y1 - oy) * ex) / den; const u = ((x1 - ox) * dy - (y1 - oy) * dx) / den; if (tt > 1e-4 && u >= 0 && u <= 1) return { t: tt, u }; return null; }

  function trace(elems) {
    const rays = [], hits = []; let tir = false; const notes = [];
    for (const e of elems) { const K = KIND[e.kind]; if (!K.src) continue;
      const cols = K.white ? SPECTRUM : [COLORS[e.col || 0]]; const offs = e.kind === 'box' ? [-30, 0, 30] : [0];
      for (const off of offs) for (const cc of cols) { const [px, py] = rot(30, off, e.ang); let ox = e.x + px, oy = e.y + py, dx = Math.cos(e.ang), dy = Math.sin(e.ang); const pts = [[ox, oy]]; const path = []; let inGlass = null;
        for (let b = 0; b < 40; b++) {
          let best = null;
          for (const el of elems) { if (el === e || KIND[el.kind].src) continue; const segs = shapeSegs(el); segs.forEach((s) => { const h = hitSeg(ox, oy, dx, dy, s); if (h && (!best || h.t < best.t)) best = { t: h.t, u: h.u, el, s }; }); }
          if (!best) { pts.push([ox + dx * 2000, oy + dy * 2000]); break; }
          const hx = ox + dx * best.t, hy = oy + dy * best.t; pts.push([hx, hy]); const el = best.el; path.push(el.kind);
          const [x1, y1, x2, y2] = best.s; let nx = -(y2 - y1), ny = x2 - x1; const nl = Math.hypot(nx, ny); nx /= nl; ny /= nl; if (nx * dx + ny * dy > 0) { nx = -nx; ny = -ny; } // n gelen ışına karşı
          if (el.kind === 'screen') { hits.push({ x: hx, y: hy, c: cc.c, kind: 'screen', path, white: !!KIND[e.kind].white, box: e.kind === 'box' }); break; }
          if (el.kind === 'mirror') { const dn = dx * nx + dy * ny; dx -= 2 * dn * nx; dy -= 2 * dn * ny; if (path.length === 1 && b === 0) notes.push({ x: hx, y: hy, a: Math.acos(Math.min(1, Math.abs(dn))) }); ox = hx; oy = hy; continue; }
          if (el.kind === 'conv' || el.kind === 'div') { // ince mercek: ax = mercek ekseni (normal), h = merkezden yükseklik
            const fl = (el.f || KIND[el.kind].f); const axx = Math.cos(el.ang), axy = Math.sin(el.ang); const sgn = dx * axx + dy * axy >= 0 ? 1 : -1; const ax = axx * sgn, ay = axy * sgn; const tx = -ay, ty = ax; const h = (hx - el.x) * tx + (hy - el.y) * ty; const along = dx * ax + dy * ay, side = dx * tx + dy * ty; const slope = side / along - h / fl; const nl2 = Math.hypot(1, slope); dx = (ax + tx * slope) / nl2; dy = (ay + ty * slope) / nl2; ox = hx; oy = hy; continue; }
          // kırılma (prizma, blok)
          const nb = nOf(KIND[el.kind].nn, cc.nm); const entering = !inGlass; const n1 = entering ? 1 : nb, n2 = entering ? nb : 1; const eta = n1 / n2; const ci = -(dx * nx + dy * ny); const k = 1 - eta * eta * (1 - ci * ci);
          if (k < 0) { dx += 2 * ci * nx; dy += 2 * ci * ny; tir = true; notes.push({ x: hx, y: hy, tir: 1 }); }
          else { const ct = Math.sqrt(k); const ndx = eta * dx + (eta * ci - ct) * nx, ndy = eta * dy + (eta * ci - ct) * ny; if (notes.length < 6 && !KIND[e.kind].white) notes.push({ x: hx, y: hy, a1: Math.acos(Math.min(1, ci)), a2: Math.acos(Math.min(1, ct)), n1, n2 }); dx = ndx; dy = ndy; inGlass = entering ? el : null; }
          ox = hx; oy = hy;
        }
        rays.push({ pts, c: cc.c, w: K.white ? 2 : 3 }); }
    }
    return { rays, hits, tir, notes };
  }

  IV.Bench = IV.Bench || {};
  IV.Bench.optic = function (host, o) {
    host.innerHTML = `<div class="sandbox optic"><div class="sbar"><span class="btitle">🔦 ${IV.L(T('Optik tezgâhı', 'Optics bench', 'Optik-Werkbank'))}</span>
      <button class="btn sm" data-clear>🧹</button><button class="btn sm" data-demo>🌈 ${IV.L(T('Örnek', 'Sample', 'Beispiel'))}</button><label class="tog"><input type="checkbox" data-ang checked> ${IV.L(T('Açıları göster', 'Show angles', 'Winkel zeigen'))}</label><button class="btn sm primary" data-chal>🎯 ${IV.L(T('Görevler', 'Challenges', 'Aufgaben'))}</button></div>
      <div class="sstage"><canvas></canvas><div class="sinfo"></div><div class="schal" hidden></div></div></div>`;
    const stage = host.querySelector('.sstage'), canvas = host.querySelector('canvas'), g = canvas.getContext('2d'), info = host.querySelector('.sinfo'), chalEl = host.querySelector('.schal');
    let dpr = 1, sc = 1, ox = 0, oy = 0, Wc = 960, Hc = 540;
    function resize() { const r = stage.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1); Wc = Math.max(320, r.width); Hc = Math.max(240, r.height); canvas.width = Math.round(Wc * dpr); canvas.height = Math.round(Hc * dpr); canvas.style.width = Wc + 'px'; canvas.style.height = Hc + 'px'; sc = Math.min(Wc / W, Hc / H); ox = (Wc - W * sc) / 2; oy = (Hc - H * sc) / 2; }
    const ro = new ResizeObserver(resize); ro.observe(stage); resize();
    const prof = IV.Store.profile(); prof.workshop = prof.workshop || { c: {} };
    const elems = []; let id = 1, t = 0, running = true, raf = 0, last = 0, sel = null, hand = { x: 480, y: 300, grab: null, off: { x: 0, y: 0 }, inside: false, hover: null }, showAng = true, toast = null, st = { rays: [], hits: [], notes: [] };
    const add = (kind, x, y, ang = 0, extra) => { const e = Object.assign({ id: id++, kind, x, y, ang, f: KIND[kind].f, len: KIND[kind].len, col: 0 }, extra || {}); elems.push(e); return e; };
    function demo() { elems.length = 0; add('white', 90, 330, -0.3); add('prism', 330, 250, 0); add('screen', 820, 330, 0, { len: 300 }); add('laser', 90, 440, 0); add('mirror', 600, 440, 0.6); }
    demo();
    const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left - ox) / sc, y: (e.clientY - r.top - oy) / sc }; };
    const pick = (p) => { for (let i = elems.length - 1; i >= 0; i--) { const e = elems[i]; if (KIND[e.kind].src) { if (Math.hypot(p.x - e.x, p.y - e.y) < 32) return e; continue; } if (e.kind === 'prism' || e.kind === 'block') { if (inside(e, p.x, p.y)) return e; continue; } const [x1, y1, x2, y2] = shapeSegs(e)[0]; const ex = x2 - x1, ey = y2 - y1; const tt = U.clamp(((p.x - x1) * ex + (p.y - y1) * ey) / (ex * ex + ey * ey), 0, 1); if (Math.hypot(p.x - x1 - tt * ex, p.y - y1 - tt * ey) < 16) return e; } return null; };
    let downAt = null;
    canvas.addEventListener('pointerdown', (e) => { IV.Sfx.ensure(); canvas.setPointerCapture(e.pointerId); const p = toWorld(e); Object.assign(hand, p, { inside: true }); downAt = p;
      if (p.y > SHELF) { const i = Math.floor((p.x - 20) / 96); const k = SHELF_ORDER[i]; if (k && p.x > 20) { const el = add(k, p.x, p.y - 60, k === 'conv' || k === 'div' || k === 'mirror' || k === 'screen' || KIND[k].src ? 0 : 0); hand.grab = el; hand.off = { x: 0, y: 0 }; sel = el; IV.Sfx.play('click'); } return; }
      const el = pick(p); if (el) { hand.grab = el; hand.off = { x: el.x - p.x, y: el.y - p.y }; sel = el; IV.Sfx.play('click'); } });
    canvas.addEventListener('pointermove', (e) => { const p = toWorld(e); Object.assign(hand, p, { inside: true }); if (hand.grab) { hand.grab.x = U.clamp(p.x + hand.off.x, 10, W - 10); hand.grab.y = U.clamp(p.y + hand.off.y, 10, SHELF - 10); } else hand.hover = pick(p); });
    canvas.addEventListener('pointerup', () => { const el = hand.grab; hand.grab = null; if (!el) return; if (hand.x > W - 70 && hand.y > SHELF - 30) { elems.splice(elems.indexOf(el), 1); sel = null; IV.Sfx.play('crash'); } else if (downAt && Math.hypot(hand.x - downAt.x, hand.y - downAt.y) < 4 && KIND[el.kind].src && !KIND[el.kind].white) { el.col = (el.col + 1) % 3; IV.Sfx.play('tick'); } });
    canvas.addEventListener('pointerleave', () => (hand.inside = false));
    canvas.addEventListener('wheel', (e) => { const el = hand.grab || sel; if (!el) return; e.preventDefault(); if (e.shiftKey && (el.kind === 'conv' || el.kind === 'div')) { el.f = Math.sign(el.f) * U.clamp(Math.abs(el.f) - Math.sign(e.deltaY) * 10, 40, 300); } else el.ang += Math.sign(e.deltaY) * Math.PI / 72; }, { passive: false });
    const onKey = (e) => { const tag = (e.target && e.target.tagName) || ''; if (tag === 'INPUT' || tag === 'SELECT') return; const k = e.key.toLowerCase(); if (k === 'escape') return o.onExit && o.onExit(); const el = sel; if (!el) return; if (k === 'q') el.ang -= Math.PI / 72; if (k === 'e') el.ang += Math.PI / 72; if ((k === '+' || k === '=') && el.f) el.f = Math.sign(el.f) * Math.min(300, Math.abs(el.f) + 10); if (k === '-' && el.f) el.f = Math.sign(el.f) * Math.max(40, Math.abs(el.f) - 10); if (k === 'c' && KIND[el.kind].src) el.col = (el.col + 1) % 3; if (k === 'delete' || k === 'backspace') { elems.splice(elems.indexOf(el), 1); sel = null; } };
    window.addEventListener('keydown', onKey);
    const $ = (q) => host.querySelector(q);
    $('[data-clear]').addEventListener('click', () => { elems.length = 0; sel = null; }); $('[data-demo]').addEventListener('click', demo); $('[data-ang]').addEventListener('change', (e) => (showAng = e.target.checked));
    $('[data-chal]').addEventListener('click', () => { chalEl.hidden = !chalEl.hidden; renderChal(); });
    function renderChal() { chalEl.innerHTML = `<b>🎯 ${IV.L(T('Optik görevleri', 'Optics challenges', 'Optik-Aufgaben'))}</b>` + GOALS.map((q) => `<div class="chip">${prof.workshop.c[q.id] ? '✅' : '⬜'} ${U.esc(L(q.n))}</div>`).join(''); }
    function update(dt) {
      t += dt; st = trace(elems);
      for (const q of GOALS) if (!prof.workshop.c[q.id] && q.ok(st)) { prof.workshop.c[q.id] = 1; prof.coins += 15; IV.Store.save(); IV.Sfx.play('win'); toast = { text: `🎉 ${L(q.n)} · +15 🪙`, t: 3 }; renderChal(); }
      if (toast) { toast.t -= dt; if (toast.t <= 0) toast = null; }
      if (Math.floor(t * 6) !== Math.floor((t - dt) * 6)) renderInfo();
    }
    function renderInfo() { const e = sel && elems.includes(sel) ? sel : null; if (!e) { info.innerHTML = `<small>${IV.L(T('🖐️ Raftan parça sürükle. Döndürmek için tekerlek ya da Q/E; merceğin odağını Shift+tekerlek ya da +/− ile değiştir. Lazere dokun: renk değişir.', '🖐️ Drag parts from the shelf. Rotate with the wheel or Q/E; change lens focus with Shift+wheel or +/−. Tap the laser to change colour.', '🖐️ Ziehe Teile aus dem Regal. Drehen: Mausrad oder Q/E; Brennweite: Shift+Mausrad oder +/−. Laser antippen: Farbe.'))}</small>`; return; }
      const K = KIND[e.kind]; let h = `<b>${U.esc(L(K.n))}</b> · ${IV.L(T('açı', 'angle', 'Winkel'))} ${f(((e.ang * 180 / Math.PI) % 360 + 360) % 360, 0)}°`;
      if (e.f) h += ` · f = ${f(e.f / PXCM, 1)} cm · 1/f = 1/d₀ + 1/dᵢ`;
      if (e.kind === 'prism' || e.kind === 'block') h += ` · n ≈ ${f(K.nn, 2)} ${IV.L(T('(mor ışık için daha büyük)', '(larger for violet)', '(für Violett größer)'))} · n₁·sinθ₁ = n₂·sinθ₂`;
      if (e.kind === 'mirror') h += ` · ${IV.L(T('gelme açısı = yansıma açısı', 'angle of incidence = angle of reflection', 'Einfallswinkel = Reflexionswinkel'))}`;
      if (K.src && !K.white) h += ` · λ = ${COLORS[e.col].nm} nm`;
      info.innerHTML = h;
    }
    function drawElem(e, hot) {
      const K = KIND[e.kind]; g.save();
      if (K.src) { g.translate(e.x, e.y); g.rotate(e.ang); g.fillStyle = '#1F2937'; D.rrect(g, -30, -16 - (e.kind === 'box' ? 26 : 0), 60, 32 + (e.kind === 'box' ? 52 : 0), 8); g.fill(); g.fillStyle = K.white ? '#fff' : COLORS[e.col || 0].c; if (e.kind === 'box') [-30, 0, 30].forEach((o2) => g.fillRect(26, o2 - 4, 6, 8)); else g.fillRect(26, -5, 6, 10); g.fillStyle = '#9CA3AF'; g.fillRect(-26, -4, 18, 8); }
      else if (e.kind === 'prism' || e.kind === 'block') { const segs = shapeSegs(e); g.beginPath(); segs.forEach(([x1, y1], i) => (i ? g.lineTo(x1, y1) : g.moveTo(x1, y1))); g.closePath(); g.fillStyle = 'rgba(170,215,255,.35)'; g.fill(); g.strokeStyle = 'rgba(200,235,255,.95)'; g.lineWidth = 2; g.stroke(); }
      else { const [x1, y1, x2, y2] = shapeSegs(e)[0]; if (e.kind === 'mirror') { g.strokeStyle = '#E5E7EB'; g.lineWidth = 6; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.strokeStyle = '#6B7280'; g.lineWidth = 2; const nx = Math.cos(e.ang) * 5, ny = Math.sin(e.ang) * 5; for (let k = 0; k <= 8; k++) { const px = x1 + (x2 - x1) * k / 8, py = y1 + (y2 - y1) * k / 8; g.beginPath(); g.moveTo(px - nx, py - ny); g.lineTo(px - nx * 2.4 + (x2 - x1) / 30, py - ny * 2.4 + (y2 - y1) / 30); g.stroke(); } }
        else if (e.kind === 'screen') { g.strokeStyle = '#F8FAFC'; g.lineWidth = 8; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
        else { g.translate(e.x, e.y); g.rotate(e.ang); const hl = (e.len || K.len) / 2, bulge = e.kind === 'conv' ? 12 : -8; g.fillStyle = 'rgba(170,215,255,.45)'; g.strokeStyle = 'rgba(210,240,255,.95)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -hl); g.quadraticCurveTo(bulge * 2, 0, 0, hl); g.quadraticCurveTo(-bulge * 2, 0, 0, -hl); if (e.kind === 'div') { g.moveTo(-10, -hl); g.lineTo(10, -hl); g.quadraticCurveTo(-6, 0, 10, hl); g.lineTo(-10, hl); g.quadraticCurveTo(6, 0, -10, -hl); } g.fill(); g.stroke(); g.setTransform(g.getTransform()); const fpx = e.f || K.f; g.fillStyle = '#FDE047'; [fpx, -fpx].forEach((fx) => { g.beginPath(); g.arc(fx, 0, 3, 0, 7); g.fill(); }); g.strokeStyle = 'rgba(255,255,255,.15)'; g.setLineDash([4, 6]); g.beginPath(); g.moveTo(-Math.abs(fpx) * 1.4, 0); g.lineTo(Math.abs(fpx) * 1.4, 0); g.stroke(); g.setLineDash([]); } }
      g.restore();
      if (hot) { g.strokeStyle = C.yellow; g.lineWidth = 2; g.setLineDash([5, 4]); g.beginPath(); g.arc(e.x, e.y, 44, 0, 7); g.stroke(); g.setLineDash([]); }
    }
    function draw() {
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#0B1020'; g.fillRect(0, 0, Wc, Hc); g.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * ox, dpr * oy);
      g.fillStyle = A.lin(g, 0, 0, 0, SHELF, [[0, '#121A2E'], [1, '#0E1424']]); g.fillRect(0, 0, W, SHELF); g.fillStyle = 'rgba(255,255,255,.04)'; for (let x = 0; x < W; x += 20) for (let y = 0; y < SHELF; y += 20) g.fillRect(x, y, 1.5, 1.5);
      for (let x = 0; x <= W; x += 100) D.text(g, `${x / PXCM} cm`, x + 2, SHELF - 6, { size: 9, color: 'rgba(255,255,255,.35)', font: 'mono' });
      g.globalCompositeOperation = 'lighter';
      for (const r of st.rays) { g.strokeStyle = A.alpha(r.c, 0.25); g.lineWidth = r.w * 3; g.beginPath(); r.pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.strokeStyle = r.c; g.lineWidth = r.w * 0.7; g.stroke(); }
      for (const h of st.hits) A.glow(g, h.x, h.y, 14, h.c, 0.9);
      g.globalCompositeOperation = 'source-over';
      for (const e of elems) drawElem(e, sel === e || hand.hover === e);
      if (showAng) for (const nt of st.notes.slice(0, 6)) { let txt; if (nt.tir) txt = IV.L(T('Tam yansıma!', 'Total internal reflection!', 'Totalreflexion!')); else if (nt.a1 != null) txt = `θ₁ ${f(nt.a1 * 180 / Math.PI, 0)}° → θ₂ ${f(nt.a2 * 180 / Math.PI, 0)}°`; else txt = `θ ${f(nt.a * 180 / Math.PI, 0)}° = θ' ${f(nt.a * 180 / Math.PI, 0)}°`; g.font = '700 11px monospace'; const w = g.measureText(txt).width + 10; g.fillStyle = 'rgba(0,0,0,.65)'; D.rrect(g, nt.x + 8, nt.y - 22, w, 16, 5); g.fill(); D.text(g, txt, nt.x + 13, nt.y - 14, { size: 11, color: nt.tir ? '#FCA5A5' : '#FDE68A', font: 'mono', weight: 700 }); }
      g.fillStyle = '#2B2F3A'; g.fillRect(0, SHELF, W, H - SHELF);
      SHELF_ORDER.forEach((k, i) => { const x = 20 + i * 96 + 48; D.panel(g, x - 44, SHELF + 4, 88, 50, { r: 10, flat: true }); g.save(); g.translate(x, SHELF + 24); g.scale(0.32, 0.32); drawElem({ kind: k, x: 0, y: 0, ang: 0, f: KIND[k].f, len: KIND[k].len, col: 0 }, false); g.restore(); D.text(g, L(KIND[k].n), x, SHELF + 46, { size: 9, align: 'center', weight: 700, color: C.dim }); });
      D.text(g, '🗑️', W - 36, SHELF + 28, { size: 30, align: 'center' });
      if (toast) { g.globalAlpha = Math.min(1, toast.t); D.panel(g, W / 2 - 230, SHELF - 44, 460, 34, { r: 17 }); D.text(g, toast.text, W / 2, SHELF - 27, { size: 14, weight: 700, align: 'center', color: C.green }); g.globalAlpha = 1; }
      if (hand.inside) { const em = hand.grab ? '✊' : hand.hover ? '🫳' : '🖐️'; g.save(); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 8; D.text(g, em, hand.x + 6, hand.y + 10, { size: 38, align: 'center' }); g.restore(); }
    }
    function frame(ts) { if (!running) return; const dt = Math.min(0.033, (ts - (last || ts)) / 1000); last = ts; update(dt); draw(); raf = requestAnimationFrame(frame); }
    raf = requestAnimationFrame(frame); renderInfo();
    return { destroy() { running = false; cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('keydown', onKey); }, elems, add, trace: () => trace(elems) };
  };
  IV.Bench.trace = trace;
})();
