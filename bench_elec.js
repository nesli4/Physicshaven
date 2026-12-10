/* PhysicsHaven — Elektrik tezgâhı: devre tahtası, güç kaynağı, direnç, ampul, anahtar, ampermetre, voltmetre (düğüm gerilimi yöntemiyle gerçek çözüm) */
(function () {
  'use strict';
  const IV = window.IV, U = IV.U, C = IV.C, D = IV.D, L = IV.L, A = IV.ART;
  const T = (tr, en, de) => [tr, en, de];
  const f = (v, d = 2) => U.fmt(v, d);
  const W = 960, H = 540, GX = 120, GY = 70, SP = 70, NC = 11, NR = 6, SHELF = 482;
  const KIND = {
    wire: { n: T('Kablo', 'Wire', 'Kabel'), R: 0.005 },
    batt: { n: T('Güç kaynağı', 'Power supply', 'Netzgerät'), V: 12, r: 0.1, min: 0, max: 24, step: 0.5, unit: 'V' },
    res: { n: T('Direnç', 'Resistor', 'Widerstand'), R: 10, min: 1, max: 100, step: 1, unit: 'Ω' },
    bulb: { n: T('Ampul', 'Bulb', 'Lampe'), R: 12, Pn: 12 },
    sw: { n: T('Anahtar', 'Switch', 'Schalter'), on: true, R: 0.005 },
    amm: { n: T('Ampermetre', 'Ammeter', 'Amperemeter'), R: 0.01 },
    volt: { n: T('Voltmetre', 'Voltmeter', 'Voltmeter'), R: 1e7 },
    fuse: { n: T('Sigorta (2 A)', 'Fuse (2 A)', 'Sicherung (2 A)'), R: 0.02, Imax: 2 },
  };
  const SHELF_ORDER = ['wire', 'batt', 'res', 'bulb', 'sw', 'amm', 'volt', 'fuse'];
  const GOALS = [
    { id: 'e1', n: T('Bir ampulü yak', 'Light a bulb', 'Bringe eine Lampe zum Leuchten'), ok: (S) => S.comps.some((c) => c.kind === 'bulb' && c.P > 2) },
    { id: 'e2', n: T('Ampermetre 0,5 A göstersin', 'Ammeter reads 0.5 A', 'Amperemeter zeigt 0,5 A'), ok: (S) => S.comps.some((c) => c.kind === 'amm' && Math.abs(Math.abs(c.I) - 0.5) < 0.02) },
    { id: 'e3', n: T('İki ampul paralel, ikisi de tam parlak (≈12 W)', 'Two bulbs in parallel, both full (≈12 W)', 'Zwei Lampen parallel, beide hell (≈12 W)'), ok: (S) => S.comps.filter((c) => c.kind === 'bulb' && c.P > 10.5 && c.P < 13.5).length >= 2 },
    { id: 'e4', n: T('Voltmetre ile 6 V ölç', 'Measure 6 V with the voltmeter', 'Miss 6 V mit dem Voltmeter'), ok: (S) => S.comps.some((c) => c.kind === 'volt' && Math.abs(Math.abs(c.V) - 6) < 0.1) },
  ];

  /* ---------- çözücü ---------- */
  function solve(comps) {
    const ids = new Map(); const nid = (k) => { if (!ids.has(k)) ids.set(k, ids.size); return ids.get(k); };
    const act = comps.filter((c) => !(c.kind === 'sw' && !c.on) && !(c.kind === 'fuse' && c.blown));
    act.forEach((c) => { c._a = nid(c.a); c._b = nid(c.b); });
    const n = ids.size; if (!n) return;
    const G = Array.from({ length: n }, () => new Float64Array(n + 1));
    const addG = (i, j, g) => { G[i][i] += g; G[j][j] += g; G[i][j] -= g; G[j][i] -= g; };
    for (let i = 0; i < n; i++) G[i][i] += 1e-9;
    let ground = -1;
    for (const c of act) {
      if (c.kind === 'batt') { const g = 1 / c.r; addG(c._a, c._b, g); const Is = c.V0 / c.r; G[c._a][n] += Is; G[c._b][n] -= Is; if (ground < 0) ground = c._b; } // a = + uç
      else addG(c._a, c._b, 1 / Math.max(1e-4, c.R));
    }
    if (ground >= 0) { for (let j = 0; j <= n; j++) G[ground][j] = 0; G[ground][ground] = 1; }
    // Gauss eliminasyonu
    for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(G[r][i]) > Math.abs(G[p][i])) p = r; [G[i], G[p]] = [G[p], G[i]]; const d = G[i][i]; if (Math.abs(d) < 1e-15) continue; for (let r = 0; r < n; r++) if (r !== i) { const k = G[r][i] / d; if (k) for (let cc = i; cc <= n; cc++) G[r][cc] -= k * G[i][cc]; } }
    const V = new Float64Array(n); for (let i = 0; i < n; i++) V[i] = Math.abs(G[i][i]) > 1e-15 ? G[i][n] / G[i][i] : 0;
    for (const c of comps) { c.V = 0; c.I = 0; c.P = 0; }
    for (const c of act) { const dv = V[c._a] - V[c._b]; c.V = dv; c.I = c.kind === 'batt' ? (c.V0 - dv) / c.r : dv / Math.max(1e-4, c.R); c.P = Math.abs(c.V * c.I); }
  }

  IV.Bench = IV.Bench || {};
  IV.Bench.elec = function (host, o) {
    host.innerHTML = `<div class="sandbox elec"><div class="sbar"><span class="btitle">⚡ ${IV.L(T('Elektrik tezgâhı', 'Electric bench', 'Elektro-Werkbank'))}</span>
      <button class="btn sm" data-clear>🧹</button><button class="btn sm" data-demo>💡 ${IV.L(T('Örnek devre', 'Sample circuit', 'Beispielschaltung'))}</button><label class="tog"><input type="checkbox" data-flow checked> ${IV.L(T('Akım akışı', 'Current flow', 'Stromfluss'))}</label><button class="btn sm primary" data-chal>🎯 ${IV.L(T('Görevler', 'Challenges', 'Aufgaben'))}</button></div>
      <div class="sstage"><canvas></canvas><div class="sinfo"></div><div class="schal" hidden></div></div></div>`;
    const stage = host.querySelector('.sstage'), canvas = host.querySelector('canvas'), g = canvas.getContext('2d'), info = host.querySelector('.sinfo'), chalEl = host.querySelector('.schal');
    let dpr = 1, sc = 1, ox = 0, oy = 0, Wc = 960, Hc = 540;
    function resize() { const r = stage.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1); Wc = Math.max(320, r.width); Hc = Math.max(240, r.height); canvas.width = Math.round(Wc * dpr); canvas.height = Math.round(Hc * dpr); canvas.style.width = Wc + 'px'; canvas.style.height = Hc + 'px'; sc = Math.min(Wc / W, Hc / H); ox = (Wc - W * sc) / 2; oy = (Hc - H * sc) / 2; }
    const ro = new ResizeObserver(resize); ro.observe(stage); resize();
    const prof = IV.Store.profile(); prof.workshop = prof.workshop || { c: {} };
    const S = { comps: [] }; let id = 1, t = 0, running = true, raf = 0, last = 0, sel = null, hand = { x: 480, y: 300, grab: null, inside: false, hover: null }, flow = true, toast = null;
    const nodeXY = (k) => { const [c, r] = k.split(',').map(Number); return [GX + c * SP, GY + r * SP]; };
    function add(kind, a, b, extra) { const K = KIND[kind]; const c = Object.assign({ id: id++, kind, a, b, R: K.R, V0: K.V, V: 0, I: 0, P: 0, on: K.on, r: K.r, ph: 0 }, extra || {}); if (kind === 'batt') c.V0 = (extra && extra.V0) || K.V; S.comps.push(c); return c; }
    function edgeAt(x, y) { // en yakın kenar (iki komşu düğüm)
      const cx = (x - GX) / SP, cy = (y - GY) / SP; const c0 = Math.round(cx), r0 = Math.round(cy); const fx = cx - Math.floor(cx), fy = cy - Math.floor(cy);
      let a, b; if (Math.abs(cx - c0) > Math.abs(cy - r0)) { const c1 = Math.floor(cx); a = [c1, r0]; b = [c1 + 1, r0]; } else { const r1 = Math.floor(cy); a = [c0, r1]; b = [c0, r1 + 1]; } void fx; void fy;
      if (a[0] < 0 || b[0] >= NC || a[1] < 0 || b[1] >= NR || b[0] < 0 || b[1] < 0) return null; return [a.join(','), b.join(',')];
    }
    const occupied = (a, b, except) => S.comps.find((c) => c !== except && ((c.a === a && c.b === b) || (c.a === b && c.b === a)));
    function demo() { S.comps.length = 0; add('batt', '1,2', '1,3', { V0: 12 }); add('wire', '1,2', '2,2'); add('sw', '2,2', '3,2'); add('amm', '3,2', '4,2'); add('bulb', '4,2', '4,3'); add('wire', '4,2', '5,2'); add('bulb', '5,2', '5,3'); add('wire', '5,3', '4,3'); add('wire', '4,3', '3,3'); add('res', '3,3', '2,3', { R: 2 }); add('wire', '2,3', '1,3'); add('wire', '5,2', '6,2'); add('volt', '6,2', '6,3'); add('wire', '6,3', '5,3'); }
    demo();
    // giriş
    const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left - ox) / sc, y: (e.clientY - r.top - oy) / sc }; };
    const compAt = (p) => { let best = null, bd = 22; for (const c of S.comps) { const [x1, y1] = nodeXY(c.a), [x2, y2] = nodeXY(c.b); const mx = (x1 + x2) / 2, my = (y1 + y2) / 2; const d = Math.hypot(p.x - mx, p.y - my); if (d < bd) { bd = d; best = c; } } return best; };
    let downAt = null;
    canvas.addEventListener('pointerdown', (e) => { IV.Sfx.ensure(); canvas.setPointerCapture(e.pointerId); const p = toWorld(e); Object.assign(hand, p, { inside: true }); downAt = { x: p.x, y: p.y, t: performance.now() };
      if (p.y > SHELF) { const i = Math.floor((p.x - 20) / 96); const k = SHELF_ORDER[i]; if (k && p.x > 20) { hand.grab = { kind: k, fresh: true }; IV.Sfx.play('click'); } return; }
      const c = compAt(p); if (c) { hand.grab = { comp: c }; sel = c; IV.Sfx.play('click'); } });
    canvas.addEventListener('pointermove', (e) => { const p = toWorld(e); Object.assign(hand, p, { inside: true }); if (!hand.grab) hand.hover = compAt(p); });
    canvas.addEventListener('pointerup', () => { const gr = hand.grab; hand.grab = null; if (!gr) return; const moved = downAt && Math.hypot(hand.x - downAt.x, hand.y - downAt.y) > 8;
      if (gr.comp && !moved) { if (gr.comp.kind === 'sw') { gr.comp.on = !gr.comp.on; IV.Sfx.play('tick'); } return; }
      if (hand.x > W - 70 && hand.y > SHELF - 10) { if (gr.comp) { S.comps.splice(S.comps.indexOf(gr.comp), 1); sel = null; IV.Sfx.play('crash'); } return; }
      const e2 = edgeAt(hand.x, hand.y); if (!e2) return; const other = occupied(e2[0], e2[1], gr.comp); if (other) { toast = { text: IV.L(T('Orası dolu', 'Spot taken', 'Platz belegt')), t: 1.5 }; return; }
      if (gr.comp) { gr.comp.a = e2[0]; gr.comp.b = e2[1]; } else sel = add(gr.kind, e2[0], e2[1]); IV.Sfx.play('click'); });
    canvas.addEventListener('pointerleave', () => (hand.inside = false));
    function tweak(d) { const c = sel; if (!c) return; const K = KIND[c.kind]; if (c.kind === 'batt') c.V0 = U.clamp(U.round(c.V0 + d * K.step, 2), K.min, K.max); else if (c.kind === 'res') c.R = U.clamp(c.R + d * (c.R >= 20 ? 5 : 1), K.min, K.max); else if (c.kind === 'fuse' && d > 0) c.blown = false; }
    canvas.addEventListener('wheel', (e) => { if (!sel) return; e.preventDefault(); tweak(-Math.sign(e.deltaY)); }, { passive: false });
    const onKey = (e) => { const tag = (e.target && e.target.tagName) || ''; if (tag === 'INPUT' || tag === 'SELECT') return; const k = e.key; if (k === 'Escape') return o.onExit && o.onExit(); if (!sel) return; if (k === '+' || k === '=' || k === 'ArrowUp') { e.preventDefault(); tweak(1); } if (k === '-' || k === 'ArrowDown') { e.preventDefault(); tweak(-1); } if (k === 'r' || k === 'R') { [sel.a, sel.b] = [sel.b, sel.a]; } if (k === ' ' && sel.kind === 'sw') { e.preventDefault(); sel.on = !sel.on; } if (k === 'Delete' || k === 'Backspace') { S.comps.splice(S.comps.indexOf(sel), 1); sel = null; } };
    window.addEventListener('keydown', onKey);
    const $ = (q) => host.querySelector(q);
    $('[data-clear]').addEventListener('click', () => { S.comps.length = 0; sel = null; });
    $('[data-demo]').addEventListener('click', () => demo());
    $('[data-flow]').addEventListener('change', (e) => (flow = e.target.checked));
    $('[data-chal]').addEventListener('click', () => { chalEl.hidden = !chalEl.hidden; renderChal(); });
    function renderChal() { chalEl.innerHTML = `<b>🎯 ${IV.L(T('Devre görevleri', 'Circuit challenges', 'Schaltungsaufgaben'))}</b>` + GOALS.map((q) => `<div class="chip">${prof.workshop.c[q.id] ? '✅' : '⬜'} ${U.esc(L(q.n))}</div>`).join(''); }
    function win(q) { if (prof.workshop.c[q.id]) return; prof.workshop.c[q.id] = 1; prof.coins += 15; IV.Store.save(); IV.Sfx.play('win'); toast = { text: `🎉 ${L(q.n)} · +15 🪙`, t: 3 }; renderChal(); }

    function update(dt) {
      t += dt; solve(S.comps);
      for (const c of S.comps) { c.ph = (c.ph + c.I * dt * 1.2) % 1; if (c.kind === 'fuse' && Math.abs(c.I) > KIND.fuse.Imax && !c.blown) { c.blown = true; IV.Sfx.play('zap'); toast = { text: IV.L(T('Sigorta attı! (I > 2 A) Seçip ↑ ile yenile.', 'Fuse blown! (I > 2 A) Select it and press ↑.', 'Sicherung durch! (I > 2 A) Auswählen, ↑ drücken.')), t: 3 }; } }
      const batt = S.comps.find((c) => c.kind === 'batt' && Math.abs(c.I) > 20); if (batt && !(toast && toast.short)) { toast = { text: IV.L(T('⚠️ Kısa devre! Akım çok büyük.', '⚠️ Short circuit! Huge current.', '⚠️ Kurzschluss! Riesiger Strom.')), t: 1.2, short: true }; }
      for (const q of GOALS) if (!prof.workshop.c[q.id] && q.ok(S)) win(q);
      if (toast) { toast.t -= dt; if (toast.t <= 0) toast = null; }
      if (Math.floor(t * 8) !== Math.floor((t - dt) * 8)) renderInfo();
    }
    function renderInfo() { const c = sel && S.comps.includes(sel) ? sel : null; if (!c) { info.innerHTML = `<small>${IV.L(T('🖐️ Raftan parça sürükle, iki nokta arasına bırak. Seçip ↑/↓ ya da tekerlekle değer değiştir, R ile kutupları çevir. Anahtara dokun: aç/kapa.', '🖐️ Drag parts from the shelf onto the board between two dots. Select and use ↑/↓ or the wheel to change values, R flips polarity. Tap a switch to toggle.', '🖐️ Ziehe Bauteile zwischen zwei Punkte. Auswählen und ↑/↓ oder Mausrad ändert Werte, R dreht die Polung. Schalter antippen.'))}</small>`; return; }
      const K = KIND[c.kind]; let h = `<b>${U.esc(L(K.n))}</b>`;
      if (c.kind === 'batt') h += ` · ε = ${f(c.V0, 1)} V · ${IV.L(T('uç gerilimi', 'terminal', 'Klemmen'))} ${f(c.V, 2)} V · I = ${f(c.I, 3)} A · P = ${f(c.V * c.I, 2)} W`;
      else if (c.kind === 'volt') h += ` · <span>${f(Math.abs(c.V), 2)} V</span> <small>(${IV.L(T('paralel bağlanır, çok büyük direnç', 'connect in parallel, huge resistance', 'parallel, sehr großer Widerstand'))})</small>`;
      else if (c.kind === 'amm') h += ` · <span>${f(Math.abs(c.I), 3)} A</span> <small>(${IV.L(T('seri bağlanır, çok küçük direnç', 'connect in series, tiny resistance', 'in Reihe, winziger Widerstand'))})</small>`;
      else h += ` · R = ${f(c.R, c.R < 1 ? 3 : 1)} Ω · V = ${f(Math.abs(c.V), 2)} V · I = ${f(Math.abs(c.I), 3)} A · P = ${f(c.P, 2)} W` + (c.kind === 'bulb' ? ` · ${IV.L(T('parlaklık', 'brightness', 'Helligkeit'))} %${f(Math.min(100, c.P / KIND.bulb.Pn * 100), 0)}` : '') + (c.kind === 'sw' ? ` · ${c.on ? IV.L(T('kapalı (akım geçer)', 'closed (conducts)', 'geschlossen')) : IV.L(T('açık', 'open', 'offen'))}` : '');
      info.innerHTML = h + `<br><small>V = I·R · P = V·I</small>`;
    }
    function drawComp(c, ghost) {
      const [x1, y1] = nodeXY(c.a), [x2, y2] = nodeXY(c.b); const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, ang = Math.atan2(y2 - y1, x2 - x1);
      const hot = sel === c || hand.hover === c; const cur = Math.abs(c.I);
      g.save(); g.translate(mx, my); g.rotate(ang); if (ghost === true) g.globalAlpha = 0.5;
      const wire = (a, b) => { g.strokeStyle = cur > 0.001 ? '#D97706' : '#6B7280'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(a, 0); g.lineTo(b, 0); g.stroke(); };
      if (c.kind === 'wire') wire(-SP / 2, SP / 2);
      else {
        wire(-SP / 2, -20); wire(20, SP / 2);
        if (c.kind === 'res') { g.fillStyle = '#E8D9B5'; D.rrect(g, -22, -10, 44, 20, 8); g.fill(); ['#8B4513', '#000', '#D93F45', '#C9A227'].forEach((cc, i) => { g.fillStyle = cc; g.fillRect(-14 + i * 8, -10, 4, 20); }); }
        if (c.kind === 'batt') { g.fillStyle = '#1F2937'; D.rrect(g, -24, -18, 48, 36, 6); g.fill(); g.fillStyle = '#D93F45'; g.fillRect(14, -18, 10, 36); g.save(); g.rotate(-ang); D.text(g, `${f(c.V0, 1)}V`, 0, 0, { size: 12, weight: 700, align: 'center', color: '#fff', font: 'mono' }); g.restore(); D.text(g, '+', 30, -14, { size: 14, weight: 700, color: C.red, align: 'center' }); }
        if (c.kind === 'bulb') { const br = Math.min(1, c.P / KIND.bulb.Pn); if (br > 0.02) A.glow(g, 0, 0, 30 + 60 * br, '#FFE066', 0.25 + 0.5 * br); g.fillStyle = br > 0.02 ? `rgb(255,${Math.round(230 + 25 * br)},${Math.round(120 + 100 * br)})` : '#E5E7EB'; g.beginPath(); g.arc(0, 0, 18, 0, 7); g.fill(); g.strokeStyle = '#6B7280'; g.lineWidth = 2; g.stroke(); g.strokeStyle = br > 0.02 ? '#B45309' : '#9CA3AF'; g.beginPath(); for (let k = 0; k < 5; k++) g.lineTo(-8 + k * 4, k % 2 ? -5 : 5); g.stroke(); }
        if (c.kind === 'sw') { g.fillStyle = '#374151'; g.beginPath(); g.arc(-20, 0, 4, 0, 7); g.arc(20, 0, 4, 0, 7); g.fill(); g.strokeStyle = '#374151'; g.lineWidth = 4; g.beginPath(); g.moveTo(-20, 0); g.lineTo(18, c.on ? 0 : -18); g.stroke(); }
        if (c.kind === 'amm' || c.kind === 'volt') { g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 20, 0, 7); g.fill(); g.strokeStyle = c.kind === 'amm' ? C.blue : C.violet; g.lineWidth = 3; g.stroke(); g.save(); g.rotate(-ang); D.text(g, c.kind === 'amm' ? 'A' : 'V', 0, 1, { size: 16, weight: 700, align: 'center', color: c.kind === 'amm' ? C.blue : C.violet }); g.restore(); }
        if (c.kind === 'fuse') { g.fillStyle = 'rgba(220,235,245,.9)'; D.rrect(g, -22, -8, 44, 16, 6); g.fill(); g.strokeStyle = '#9CA3AF'; g.stroke(); g.strokeStyle = c.blown ? '#111' : '#9CA3AF'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-20, 0); if (c.blown) { g.lineTo(-4, 0); g.moveTo(4, 0); } g.lineTo(20, 0); g.stroke(); }
      }
      if (flow && cur > 0.002 && !(c.kind === 'sw' && !c.on)) { const n = 3, dir = Math.sign(c.I); g.fillStyle = '#FDE047'; for (let k = 0; k < n; k++) { const ph = (((c.ph * dir) % 1) + 1 + k / n) % 1; const x = -SP / 2 + ph * SP; if (c.kind !== 'wire' && Math.abs(x) < 22) continue; g.beginPath(); g.arc(x, 0, 3, 0, 7); g.fill(); } }
      if (hot) { g.strokeStyle = C.yellow; g.lineWidth = 2; g.setLineDash([5, 4]); g.strokeRect(-SP / 2 + 4, -24, SP - 8, 48); g.setLineDash([]); }
      g.restore();
      if (!ghost && (c.kind === 'amm' || c.kind === 'volt')) { const val = c.kind === 'amm' ? `${f(Math.abs(c.I), 3)} A` : `${f(Math.abs(c.V), 2)} V`; g.font = `700 13px ${IV.FONT.mono || 'monospace'}`; const w = g.measureText(val).width + 14; g.fillStyle = '#111827'; D.rrect(g, mx - w / 2, my - 46, w, 22, 6); g.fill(); D.text(g, val, mx, my - 35, { size: 13, weight: 700, align: 'center', color: '#4ADE80', font: 'mono' }); }
    }
    function draw() {
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#1B2430'; g.fillRect(0, 0, Wc, Hc); g.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * ox, dpr * oy);
      // tahta
      g.fillStyle = A.lin(g, 0, 0, 0, SHELF, [[0, '#F4F1E8'], [1, '#E9E3D3']]); g.fillRect(0, 0, W, SHELF);
      g.fillStyle = '#2E7D5B'; D.rrect(g, GX - 40, GY - 40, (NC - 1) * SP + 80, (NR - 1) * SP + 80, 18); g.fill(); g.fillStyle = 'rgba(255,255,255,.06)'; for (let x = GX - 30; x < GX + (NC - 1) * SP + 40; x += 14) g.fillRect(x, GY - 36, 1, (NR - 1) * SP + 72);
      for (let c = 0; c < NC; c++) for (let r = 0; r < NR; r++) { const [x, y] = [GX + c * SP, GY + r * SP]; g.fillStyle = '#C9A227'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); g.fillStyle = '#7A5A00'; g.beginPath(); g.arc(x, y, 2.5, 0, 7); g.fill(); }
      for (const c of S.comps) drawComp(c);
      // raf
      g.fillStyle = '#3B2F25'; g.fillRect(0, SHELF, W, H - SHELF);
      SHELF_ORDER.forEach((k, i) => { const x = 20 + i * 96 + 48; D.panel(g, x - 44, SHELF + 4, 88, 50, { r: 10, flat: true }); const fake = { kind: k, a: '0,0', b: '1,0', I: 0, V0: KIND[k].V || 0, R: KIND[k].R, on: true, P: 0, ph: 0 }; g.save(); g.translate(x - GX - SP / 2, SHELF + 22 - GY); g.scale(1, 1); drawComp(fake, 'shelf'); g.restore(); D.text(g, L(KIND[k].n), x, SHELF + 46, { size: 10, align: 'center', weight: 700, color: C.dim }); });
      D.text(g, '🗑️', W - 36, SHELF + 28, { size: 30, align: 'center' });
      if (hand.grab) { const e2 = edgeAt(hand.x, hand.y); if (e2 && hand.y < SHELF) { const k = hand.grab.comp ? hand.grab.comp : { kind: hand.grab.kind, a: e2[0], b: e2[1], I: 0, V0: KIND[hand.grab.kind].V || 0, R: KIND[hand.grab.kind].R, on: true, P: 0, ph: 0 }; const save = [k.a, k.b]; k.a = e2[0]; k.b = e2[1]; drawComp(k, true); if (hand.grab.comp) { k.a = save[0]; k.b = save[1]; } } }
      if (toast) { g.globalAlpha = Math.min(1, toast.t); D.panel(g, W / 2 - 220, SHELF - 44, 440, 34, { r: 17 }); D.text(g, toast.text, W / 2, SHELF - 27, { size: 14, weight: 700, align: 'center', color: toast.short ? C.red : C.green }); g.globalAlpha = 1; }
      if (hand.inside) { const em = hand.grab ? '✊' : hand.hover ? '🫳' : '🖐️'; g.save(); g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 8; D.text(g, em, hand.x + 6, hand.y + 10, { size: 38, align: 'center' }); g.restore(); }
    }
    function frame(ts) { if (!running) return; const dt = Math.min(0.033, (ts - (last || ts)) / 1000); last = ts; update(dt); draw(); raf = requestAnimationFrame(frame); }
    raf = requestAnimationFrame(frame); renderInfo();
    return { destroy() { running = false; cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('keydown', onKey); }, S, add, solve: () => solve(S.comps) };
  };
  IV.Bench.solveCircuit = solve;
})();
