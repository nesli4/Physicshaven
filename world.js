/* PhysicsHaven — açık dünya şehir */
(function () {
  'use strict';
  const IV = window.IV, U = IV.U, C = IV.C, D = IV.D, L = IV.L;
  const TS = 40, MW = 78, MH = 54;
  const VROADS = [12, 30, 48, 64], HROADS = [10, 26, 40];
  // önemli binalar (karo koordinatları)
  const BLD = {
    u9_3: [5, 5, 6, 4], u9_1: [15, 5, 9, 4], u9_2: [4, 14, 7, 5], u9_4: [16, 14, 8, 5],
    u10_1: [33, 5, 9, 4], u10_2: [51, 5, 9, 4], u10_3: [34, 15, 8, 5], u10_4: [52, 15, 8, 5],
    u11_1: [4, 30, 7, 5], u11_2: [16, 30, 8, 5], u11_3: [4, 43, 8, 5],
    u12_1: [51, 30, 8, 5], u12_2: [67, 30, 8, 5], u12_3: [51, 43, 8, 5], u12_4: [67, 43, 8, 6],
    hq: [34, 30, 10, 6], final: [67, 4, 8, 5], space: [67, 15, 8, 6], lab: [16, 43, 8, 5],
  };
  const SPEC = { hq: { t: 'w_hq', i: '🤖', c: '#0E9384' }, final: { t: 'w_tower', i: '🦹', c: '#4B2FB0' }, space: { t: 'w_space', i: '🚀', c: '#1F2A4D' }, lab: { t: 'w_lab', i: '🛠️', c: '#B5651D' } };
  IV.SPEC = SPEC;
  const AVATARS = ['🧑‍🎓', '👩‍🎓', '🧕', '👦', '👧', '🧑‍🚀', '🧑‍🔬', '👩‍🚀'];
  IV.AVATARS = AVATARS;
  const FACTS = [
    ['Biliyor musun? Işık Güneş’ten Dünya’ya yaklaşık 8 dakikada gelir.', 'Did you know? Sunlight takes about 8 minutes to reach Earth.', 'Wusstest du? Sonnenlicht braucht etwa 8 Minuten bis zur Erde.'],
    ['Ses havada yaklaşık 340 m/s ile yayılır; boşlukta hiç yayılmaz.', 'Sound travels about 340 m/s in air – and not at all in vacuum.', 'Schall läuft in Luft etwa 340 m/s – im Vakuum gar nicht.'],
    ['Erzurum’daki Doğu Anadolu Gözlemevi Türkiye’nin en büyük teleskobuna sahip.', 'The Eastern Anatolia Observatory in Erzurum has Türkiye’s largest telescope.', 'Das Ostanatolien-Observatorium in Erzurum hat das größte Teleskop der Türkei.'],
    ['Dünya’da serbest düşen her cisim her saniye yaklaşık 10 m/s hız kazanır.', 'On Earth, every falling object gains about 10 m/s of speed each second.', 'Auf der Erde wird jeder fallende Körper pro Sekunde etwa 10 m/s schneller.'],
    ['Suyun öz ısısı büyüktür; bu yüzden denizler karalardan geç ısınır, geç soğur.', 'Water has a high specific heat – that is why seas warm and cool slowly.', 'Wasser hat eine große spezifische Wärme – deshalb erwärmen sich Meere langsam.'],
    ['Pusula iğnesi Dünya’nın manyetik alanında kuzey–güney yönünde durur.', 'A compass needle lines up north–south in Earth’s magnetic field.', 'Eine Kompassnadel richtet sich im Erdmagnetfeld nord–südlich aus.'],
    ['Gökkuşağı, ışığın yağmur damlalarında kırılıp renklerine ayrılmasıdır.', 'A rainbow is sunlight refracted and split into colours by raindrops.', 'Ein Regenbogen entsteht, wenn Regentropfen das Licht brechen und zerlegen.'],
    ['Güneş’in enerjisi, çekirdeğindeki hidrojen çekirdeklerinin füzyonundan gelir.', 'The Sun’s energy comes from fusion of hydrogen nuclei in its core.', 'Die Sonnenenergie stammt aus der Kernfusion von Wasserstoff im Inneren.'],
    ['Buz pateni yapan biri kollarını kapatınca daha hızlı döner: açısal momentum korunur.', 'A skater spins faster with arms pulled in: angular momentum is conserved.', 'Eine Eisläuferin dreht sich mit angelegten Armen schneller: Drehimpulserhaltung.'],
    ['Paraşüt hava direncini artırır, böylece limit hız düşer.', 'A parachute increases air drag, lowering the terminal velocity.', 'Ein Fallschirm erhöht den Luftwiderstand und senkt die Grenzgeschwindigkeit.'],
  ];

  function tileType(x, y) {
    if (y < 3) return 3; if (y === 3) return 4;
    if (x < 2 && y > 20 && y < 50) return 3;
    for (const r of VROADS) if (x === r || x === r + 1) return 1;
    for (const r of HROADS) if (y === r || y === r + 1) return 1;
    for (const r of VROADS) if (x === r - 1 || x === r + 2) return 2;
    for (const r of HROADS) if (y === r - 1 || y === r + 2) return 2;
    if (x >= 32 && x <= 46 && y >= 28 && y <= 38) return 5;
    return 0;
  }
  // süs binaları ve ağaçlar
  let rs = 1234; const rnd = () => ((rs = (rs * 16807) % 2147483647) / 2147483647);
  const occupied = (x, y, w, h) => Object.values(BLD).some(([a, b, c, d]) => x < a + c + 1 && x + w > a - 1 && y < b + d + 2 && y + h > b - 1);
  const DECOR = []; const TREES = [];
  for (let i = 0; i < 400 && DECOR.length < 26; i++) { const w = 3 + Math.floor(rnd() * 3), h = 3 + Math.floor(rnd() * 2), x = 3 + Math.floor(rnd() * (MW - 8)), y = 5 + Math.floor(rnd() * (MH - 9)); let ok = true; for (let a = x - 1; a <= x + w; a++) for (let b = y - 1; b <= y + h + 1; b++) if (tileType(a, b) !== 0) ok = false; if (ok && !occupied(x, y, w, h) && !DECOR.some((d) => x < d[0] + d[2] + 1 && x + w > d[0] - 1 && y < d[1] + d[3] + 1 && y + h > d[1] - 1)) DECOR.push([x, y, w, h, ['#F2B880', '#9CC6E8', '#E8A2B8', '#B9E0A5', '#F6D58E'][Math.floor(rnd() * 5)]]); }
  for (let i = 0; i < 900 && TREES.length < 140; i++) { const x = 2 + rnd() * (MW - 4), y = 4.5 + rnd() * (MH - 6); const tx = Math.floor(x), ty = Math.floor(y); if (tileType(tx, ty) !== 0 || tileType(tx, ty + 1) !== 0) continue; if (occupied(tx, ty, 1, 1) || DECOR.some((d) => tx >= d[0] - 1 && tx <= d[0] + d[2] && ty >= d[1] - 1 && ty <= d[1] + d[3] + 1)) continue; TREES.push([x, y, 0.8 + rnd() * 0.5]); }

  IV.World = function (host, opts) {
    host.innerHTML = `<div class="world"><canvas></canvas>
      <div class="wprompt" hidden></div>
      <div class="wjoy" aria-hidden="true"><div class="wknob"></div></div>
      <button class="wact" type="button" aria-label="E">E</button></div>`;
    const canvas = host.querySelector('canvas'), g = canvas.getContext('2d'), prompt = host.querySelector('.wprompt');
    const joy = host.querySelector('.wjoy'), knob = host.querySelector('.wknob'), act = host.querySelector('.wact');
    let Wc = 960, Hc = 540, dpr = 1;
    function resize() { const r = host.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1); Wc = Math.max(320, r.width); Hc = Math.max(300, r.height); canvas.width = Math.round(Wc * dpr); canvas.height = Math.round(Hc * dpr); canvas.style.width = Wc + 'px'; canvas.style.height = Hc + 'px'; }
    const ro = new ResizeObserver(resize); ro.observe(host); resize();
    const prof = IV.Store.profile();
    const start = prof.pos || { x: 39 * TS, y: 37.5 * TS };
    const pl = { x: start.x, y: start.y, vx: 0, vy: 0, dir: 1, walk: 0 };
    const keys = new Set(); let jx = 0, jy = 0, running = true, paused = false, raf = 0, last = 0, t = 0, near = null, saveT = 0;
    // NPC’ler
    const npcs = [];
    IV.UNITS.forEach((u) => { const [x, y, w, h] = BLD[u.id]; npcs.push({ kind: 'host', unit: u.id, ch: IV.CHARS[u.who], x: (x + w + 0.7) * TS, y: (y + h + 0.6) * TS, bob: Math.random() * 6 }); });
    npcs.push({ kind: 'host', unit: 'hq', ch: IV.CHARS.zeph, x: (BLD.hq[0] + BLD.hq[2] / 2 + 3) * TS, y: (BLD.hq[1] + BLD.hq[3] + 1.4) * TS, bob: 0 });
    const WALKERS = ['🚶', '🚶‍♀️', '🧓', '👩‍🦰', '👨‍🦱', '🧑‍🦯', '👩‍💼', '🧑‍🍳', '👨‍🎨', '🐕'];
    for (let i = 0; i < 14; i++) { let x, y; do { x = 3 + Math.random() * (MW - 6); y = 5 + Math.random() * (MH - 8); } while (tileType(Math.floor(x), Math.floor(y)) !== 2 && tileType(Math.floor(x), Math.floor(y)) !== 5); npcs.push({ kind: 'walker', emoji: WALKERS[i % WALKERS.length], x: x * TS, y: y * TS, tx: x * TS, ty: y * TS, fact: i % FACTS.length, id: 'w' + i, bob: Math.random() * 6 }); }
    const cars = []; for (let i = 0; i < 10; i++) { const vert = i % 2 === 0; const r = vert ? U.pick(VROADS) : U.pick(HROADS); cars.push({ vert, lane: r + (i % 4 < 2 ? 0.5 : 1.5), p: Math.random() * (vert ? MH : MW), v: (2 + Math.random() * 2) * (i % 4 < 2 ? 1 : -1), col: ['#E74C3C', '#3498DB', '#F1C40F', '#9B59B6', '#1ABC9C', '#E67E22'][i % 6] }); }

    function solid(px, py) {
      const tx = Math.floor(px / TS), ty = Math.floor(py / TS);
      if (tx < 0 || ty < 0 || tx >= MW || ty >= MH) return true; if (tileType(tx, ty) === 3) return true;
      for (const k in BLD) { const [x, y, w, h] = BLD[k]; if (px > x * TS + 4 && px < (x + w) * TS - 4 && py > (y + 0.6) * TS && py < (y + h) * TS - 2) return true; }
      for (const d of DECOR) if (px > d[0] * TS && px < (d[0] + d[2]) * TS && py > (d[1] + 0.6) * TS && py < (d[1] + d[3]) * TS) return true;
      return false;
    }
    const doorOf = (k) => { const [x, y, w, h] = BLD[k]; return { x: (x + w / 2) * TS, y: (y + h) * TS + 14 }; };
    function nextMain() { const p = IV.Store.profile(); for (const u of IV.UNITS) if (!p.crystals.includes(u.id)) return u.id; return p.crystals.length >= IV.FINAL_NEED && !p.stats.finalDone ? 'final' : null; }

    function interact() {
      if (paused || !near) return; IV.Sfx.play('open');
      if (near.type === 'door') opts.onEnter(near.key);
      else if (near.type === 'npc') { const n = near.npc; if (n.kind === 'host') opts.onEnter(n.unit); else opts.onTalk(n, FACTS[n.fact]); }
    }
    const onKey = (e) => { if (paused) return; const tag = (e.target && e.target.tagName) || ''; if (tag === 'INPUT') return; keys.add(e.key.toLowerCase()); if (['e', ' ', 'enter'].includes(e.key.toLowerCase())) { e.preventDefault(); interact(); } if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(e.key.toLowerCase())) e.preventDefault(); };
    const onKeyUp = (e) => keys.delete(e.key.toLowerCase());
    window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKeyUp);
    act.addEventListener('click', () => { IV.Sfx.ensure(); interact(); });
    // joystick
    let jid = null; const jr = () => joy.getBoundingClientRect();
    joy.addEventListener('pointerdown', (e) => { jid = e.pointerId; joy.setPointerCapture(e.pointerId); mv(e); });
    joy.addEventListener('pointermove', (e) => { if (e.pointerId === jid) mv(e); });
    const jend = () => { jid = null; jx = jy = 0; knob.style.transform = ''; }; joy.addEventListener('pointerup', jend); joy.addEventListener('pointercancel', jend);
    function mv(e) { const r = jr(); let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2); const m = Math.hypot(dx, dy), R = r.width / 2 - 14; if (m > R) { dx *= R / m; dy *= R / m; } jx = dx / R; jy = dy / R; knob.style.transform = `translate(${dx}px,${dy}px)`; }
    // haritaya dokunarak yürüme
    let target = null; canvas.addEventListener('pointerdown', (e) => { IV.Sfx.ensure(); const r = canvas.getBoundingClientRect(); const cam = camPos(); target = { x: e.clientX - r.left + cam.x, y: e.clientY - r.top + cam.y }; });
    function camPos() { return { x: U.clamp(pl.x - Wc / 2, 0, MW * TS - Wc), y: U.clamp(pl.y - Hc / 2, 0, MH * TS - Hc) }; }

    function update(dt) {
      t += dt; let ix = 0, iy = 0;
      if (keys.has('arrowleft') || keys.has('a')) ix -= 1; if (keys.has('arrowright') || keys.has('d')) ix += 1; if (keys.has('arrowup') || keys.has('w')) iy -= 1; if (keys.has('arrowdown') || keys.has('s')) iy += 1;
      if (jx || jy) { ix = jx; iy = jy; target = null; } else if (ix || iy) target = null;
      else if (target) { const dx = target.x - pl.x, dy = target.y - pl.y, m = Math.hypot(dx, dy); if (m < 6) target = null; else { ix = dx / m; iy = dy / m; } }
      const m = Math.hypot(ix, iy); if (m > 1) { ix /= m; iy /= m; }
      const sp = 210; const nx = pl.x + ix * sp * dt, ny = pl.y + iy * sp * dt;
      if (!solid(nx, pl.y)) pl.x = nx; else target = null; if (!solid(pl.x, ny)) pl.y = ny; else target = null;
      if (ix) pl.dir = Math.sign(ix);
      if (m > 0.1) { pl.walk += dt * 10; if (Math.floor(pl.walk) % 3 === 0 && Math.random() < 0.15) IV.Sfx.play('step'); }
      // NPC
      for (const n of npcs) if (n.kind === 'walker') { const dx = n.tx - n.x, dy = n.ty - n.y, d = Math.hypot(dx, dy); if (d < 3) { for (let k = 0; k < 10; k++) { const tx = n.x + (Math.random() - 0.5) * 300, ty = n.y + (Math.random() - 0.5) * 300; const tt = tileType(Math.floor(tx / TS), Math.floor(ty / TS)); if (tt === 2 || tt === 5) { n.tx = tx; n.ty = ty; break; } } } else { n.x += dx / d * 40 * dt; n.y += dy / d * 40 * dt; } }
      for (const c of cars) { c.p += c.v * dt; const max = c.vert ? MH : MW; if (c.p > max + 2) c.p = -2; if (c.p < -2) c.p = max + 2; }
      // yakın etkileşim
      near = null; let best = 70;
      for (const k in BLD) { const dd = doorOf(k); const dist = Math.hypot(pl.x - dd.x, pl.y - dd.y); if (dist < best) { best = dist; near = { type: 'door', key: k }; } }
      for (const n of npcs) { const dist = Math.hypot(pl.x - n.x, pl.y - n.y); if (dist < Math.min(best, 56)) { best = dist; near = { type: 'npc', npc: n }; } }
      if (near) { let label; if (near.type === 'door') label = SPEC[near.key] ? IV.t(SPEC[near.key].t) : L(IV.UNITS.find((u) => u.id === near.key).place); else label = near.npc.kind === 'host' ? L(near.npc.ch.name) : IV.t('w_citizen');
        prompt.hidden = false; prompt.innerHTML = `<kbd>E</kbd> ${U.esc(near.type === 'door' ? IV.t('w_enter') : IV.t('w_talk'))}: <b>${U.esc(label)}</b>`; }
      else prompt.hidden = true;
      saveT += dt; if (saveT > 3) { saveT = 0; const p = IV.Store.profile(); if (p) { p.pos = { x: Math.round(pl.x), y: Math.round(pl.y) }; IV.Store.save(); } }
    }

    function drawBuilding(k, cam) {
      const [x, y, w, h] = BLD[k]; const X = x * TS - cam.x, Y = y * TS - cam.y, Wp = w * TS, Hp = h * TS;
      if (X > Wc + 40 || Y > Hc + 80 || X + Wp < -40 || Y + Hp < -120) return;
      const u = IV.UNITS.find((q) => q.id === k); const col = SPEC[k] ? SPEC[k].c : u.color;
      g.fillStyle = 'rgba(0,0,0,.18)'; D.rrect(g, X + 6, Y + 10, Wp, Hp, 10); g.fill();
      g.fillStyle = '#FFFDF8'; D.rrect(g, X, Y + Hp * 0.3, Wp, Hp * 0.7, 6); g.fill();
      g.fillStyle = col; D.rrect(g, X - 6, Y, Wp + 12, Hp * 0.38, 10); g.fill();
      g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(X - 6, Y + 4, Wp + 12, 6);
      g.fillStyle = 'rgba(120,190,240,.75)'; const nw = Math.max(2, Math.floor(w * 0.9)); for (let i = 0; i < nw; i++) { const wx = X + 14 + i * (Wp - 28) / nw; if (Math.abs(wx + 12 - (X + Wp / 2)) < 24) continue; D.rrect(g, wx, Y + Hp * 0.46, Math.min(26, (Wp - 28) / nw - 8), Hp * 0.24, 4); g.fill(); }
      g.fillStyle = '#7A5530'; D.rrect(g, X + Wp / 2 - 16, Y + Hp - 40, 32, 40, 5); g.fill(); g.fillStyle = '#F4C430'; g.beginPath(); g.arc(X + Wp / 2 + 9, Y + Hp - 20, 2.5, 0, 7); g.fill();
      const name = SPEC[k] ? IV.t(SPEC[k].t) : L(u.place); const icon = SPEC[k] ? SPEC[k].i : u.icon;
      D.text(g, icon, X + Wp / 2, Y + Hp * 0.19, { size: 26, align: 'center' });
      g.font = `700 14px ${IV.FONT.display}`; const tw = g.measureText(name).width + 18;
      D.panel(g, X + Wp / 2 - tw / 2, Y - 28, tw, 24, { r: 12, flat: true });
      D.text(g, name, X + Wp / 2, Y - 16, { size: 14, weight: 700, align: 'center', font: 'display' });
      const p = IV.Store.profile();
      if (u) { const have = p.crystals.includes(u.id); const nm = nextMain(); const bob = Math.sin(t * 3) * 4;
        if (have) D.text(g, '💎', X + Wp - 8, Y - 30, { size: 20, align: 'center' });
        else if (nm === u.id) { D.text(g, '★', X + Wp / 2, Y - 50 + bob, { size: 30, align: 'center', color: '#F4C430', stroke: 5, strokeColor: '#7A4B00', weight: 700 }); }
        D.text(g, `${u.grade}`, X + 4, Y + 14, { size: 12, weight: 700, color: '#fff', font: 'mono' }); }
      if (k === 'final') { const ok = p.crystals.length >= IV.FINAL_NEED || IV.Store.data.settings.unlockAll; D.text(g, ok ? (p.stats.finalDone ? '🏆' : '⚔️') : '🔒', X + Wp - 10, Y - 30, { size: 20, align: 'center' }); if (ok && !p.stats.finalDone && nextMain() === 'final') D.text(g, '★', X + Wp / 2, Y - 50 + Math.sin(t * 3) * 4, { size: 30, align: 'center', color: '#F4C430', stroke: 5, strokeColor: '#7A4B00', weight: 700 }); }
    }

    function draw() {
      g.setTransform(dpr, 0, 0, dpr, 0, 0); const cam = camPos();
      const x0 = Math.floor(cam.x / TS), y0 = Math.floor(cam.y / TS), x1 = Math.ceil((cam.x + Wc) / TS), y1 = Math.ceil((cam.y + Hc) / TS);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const tt = tileType(x, y), X = x * TS - cam.x, Y = y * TS - cam.y;
        if (tt === 0) { const zone = (x < 30 ? 0 : 1) + (y < 26 ? 0 : 2); g.fillStyle = ['#A8DA9A', '#B9DE8E', '#9BD3B0', '#AFD8C4'][zone]; if ((x + y) % 2) g.fillStyle = ['#A1D492', '#B2D986', '#93CDA8', '#A7D2BC'][zone]; }
        else if (tt === 1) g.fillStyle = '#6B747C'; else if (tt === 2) g.fillStyle = '#E3DCCB'; else if (tt === 3) g.fillStyle = (x + y) % 2 ? '#5DB6E8' : '#57AEE0'; else if (tt === 4) g.fillStyle = '#F2DFA7'; else g.fillStyle = (x + y) % 2 ? '#F1E6D2' : '#EADDC4';
        g.fillRect(X, Y, TS + 0.5, TS + 0.5);
        if (tt === 1) { const isV = VROADS.some((r) => x === r || x === r + 1), isH = HROADS.some((r) => y === r || y === r + 1); g.fillStyle = 'rgba(255,255,255,.75)'; if (isV && !isH && VROADS.includes(x - 1) && y % 2 === 0) g.fillRect(X - 2, Y + 8, 4, 24); if (isH && !isV && HROADS.includes(y - 1) && x % 2 === 0) g.fillRect(X + 8, Y - 2, 24, 4); }
        if (tt === 3 && (x * 7 + y * 3 + Math.floor(t * 2)) % 9 === 0) { g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2; g.beginPath(); g.arc(X + 20, Y + 20, 6, 3.4, 6); g.stroke(); }
      }
      // fıskiye
      { const fx = 39 * TS - cam.x, fy = 33.5 * TS - cam.y; }
      // arabalar
      for (const c of cars) { const X = (c.vert ? c.lane : c.p) * TS - cam.x, Y = (c.vert ? c.p : c.lane) * TS - cam.y; if (X < -40 || Y < -40 || X > Wc + 40 || Y > Hc + 40) continue; g.save(); g.translate(X, Y); if (c.vert) g.rotate(Math.PI / 2); if (c.v < 0) g.rotate(Math.PI); g.fillStyle = 'rgba(0,0,0,.2)'; D.rrect(g, -15, -7, 32, 18, 5); g.fill(); g.fillStyle = c.col; D.rrect(g, -16, -9, 32, 18, 5); g.fill(); g.fillStyle = 'rgba(200,235,255,.9)'; g.fillRect(4, -6, 6, 12); g.restore(); }
      // derinlik sıralı çizim: binalar, ağaçlar, NPC, oyuncu
      const items = [];
      for (const k in BLD) items.push({ y: (BLD[k][1] + BLD[k][3]) * TS, f: () => drawBuilding(k, cam) });
      for (const d of DECOR) items.push({ y: (d[1] + d[3]) * TS, f: () => { const X = d[0] * TS - cam.x, Y = d[1] * TS - cam.y, Wp = d[2] * TS, Hp = d[3] * TS; if (X > Wc || Y > Hc || X + Wp < 0 || Y + Hp < -20) return; g.fillStyle = 'rgba(0,0,0,.15)'; D.rrect(g, X + 5, Y + 8, Wp, Hp, 8); g.fill(); g.fillStyle = '#FFFDF8'; D.rrect(g, X, Y + Hp * 0.35, Wp, Hp * 0.65, 5); g.fill(); g.fillStyle = d[4]; D.rrect(g, X - 4, Y, Wp + 8, Hp * 0.42, 8); g.fill(); g.fillStyle = 'rgba(120,190,240,.7)'; for (let i = 0; i < d[2] - 1; i++) { D.rrect(g, X + 12 + i * TS, Y + Hp * 0.55, 18, 18, 3); g.fill(); } } });
      for (const tr of TREES) items.push({ y: tr[1] * TS + 10, f: () => { const X = tr[0] * TS - cam.x, Y = tr[1] * TS - cam.y; if (X < -40 || Y < -60 || X > Wc + 40 || Y > Hc + 40) return; const s = tr[2]; g.fillStyle = 'rgba(0,0,0,.15)'; g.beginPath(); g.ellipse(X + 4, Y + 10, 16 * s, 7 * s, 0, 0, 7); g.fill(); g.fillStyle = '#7A5530'; g.fillRect(X - 3, Y - 4, 6, 14); g.fillStyle = '#3E9E4B'; g.beginPath(); g.arc(X, Y - 14 * s, 17 * s, 0, 7); g.fill(); g.fillStyle = '#56B85E'; g.beginPath(); g.arc(X - 5 * s, Y - 19 * s, 9 * s, 0, 7); g.fill(); } });
      for (const n of npcs) items.push({ y: n.y, f: () => { const X = n.x - cam.x, Y = n.y - cam.y; if (X < -40 || Y < -60 || X > Wc + 40 || Y > Hc + 40) return; const bob = Math.sin(t * 4 + n.bob) * 2; g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(X, Y + 6, 13, 5, 0, 0, 7); g.fill();
        if (n.kind === 'host') { g.fillStyle = n.ch.color; g.beginPath(); g.arc(X, Y - 14 + bob, 17, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke(); D.text(g, n.ch.emoji, X, Y - 14 + bob, { size: 20, align: 'center' }); if (near && near.npc === n) D.text(g, '💬', X + 16, Y - 38, { size: 16, align: 'center' }); }
        else { D.text(g, n.emoji, X, Y - 10 + bob, { size: 24, align: 'center' }); const talked = IV.Store.profile().talked[n.id]; if (!talked) D.text(g, '❕', X + 10, Y - 32 + bob, { size: 14, align: 'center' }); } } });
      items.push({ y: pl.y, f: () => { const X = pl.x - cam.x, Y = pl.y - cam.y; const moving = Math.abs(Math.sin(pl.walk)) > 0.01; const bob = Math.abs(Math.sin(pl.walk)) * 3; g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(X, Y + 6, 14, 6, 0, 0, 7); g.fill(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(X, Y - 15 - bob, 19, 0, 7); g.fill(); g.strokeStyle = '#F4C430'; g.lineWidth = 4; g.stroke(); D.text(g, AVATARS[IV.Store.profile().avatar || 0], X, Y - 15 - bob, { size: 24, align: 'center' }); } });
      items.sort((a, b) => a.y - b.y).forEach((i) => i.f());
      // görev oku
      const nm = nextMain(); if (nm) { const dd = doorOf(nm), dx = dd.x - pl.x, dy = dd.y - pl.y, dist = Math.hypot(dx, dy); if (dist > 260) { const a = Math.atan2(dy, dx), X = pl.x - cam.x + Math.cos(a) * 52, Y = pl.y - cam.y - 14 + Math.sin(a) * 52; g.save(); g.translate(X, Y); g.rotate(a); g.fillStyle = '#F4C430'; g.strokeStyle = '#7A4B00'; g.lineWidth = 2; g.beginPath(); g.moveTo(14, 0); g.lineTo(-8, -10); g.lineTo(-3, 0); g.lineTo(-8, 10); g.closePath(); g.fill(); g.stroke(); g.restore(); } }
      // gün ışığı tonu (asla karanlık değil)
      const tod = (Math.sin(t / 60) + 1) / 2; g.fillStyle = `rgba(255,170,90,${0.08 * tod})`; g.fillRect(0, 0, Wc, Hc);
      // mini harita
      const mw = Math.min(200, Wc * 0.26), mh = mw * MH / MW, mx = Wc - mw - 12, my = 12, s = mw / MW;
      D.panel(g, mx - 4, my - 4, mw + 8, mh + 8, { r: 8 });
      g.fillStyle = '#B5DFA3'; g.fillRect(mx, my, mw, mh); g.fillStyle = '#5DB6E8'; g.fillRect(mx, my, mw, 3 * s); g.fillRect(mx, my + 20 * s, 2 * s, 30 * s);
      g.fillStyle = '#7C858C'; VROADS.forEach((r) => g.fillRect(mx + r * s, my + 3 * s, 2 * s, mh - 3 * s)); HROADS.forEach((r) => g.fillRect(mx, my + r * s, mw, 2 * s));
      for (const k in BLD) { const [x, y, w, h] = BLD[k]; const u = IV.UNITS.find((q) => q.id === k); g.fillStyle = SPEC[k] ? SPEC[k].c : u.color; g.fillRect(mx + x * s, my + y * s, w * s, h * s); if (u && IV.Store.profile().crystals.includes(u.id)) { g.fillStyle = '#fff'; g.fillRect(mx + (x + w / 2) * s - 1.5, my + (y + h / 2) * s - 1.5, 3, 3); } }
      if (nm) { const [x, y, w] = BLD[nm]; D.text(g, '★', mx + (x + w / 2) * s, my + y * s - 2, { size: 12, align: 'center', color: '#F4C430', stroke: 3, strokeColor: '#7A4B00', weight: 700 }); }
      g.fillStyle = C.red; g.beginPath(); g.arc(mx + pl.x / TS * s, my + pl.y / TS * s, 3.5, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke();
    }
    function frame(ts) { if (!running) return; const dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; if (!paused) update(dt); draw(); raf = requestAnimationFrame(frame); }
    raf = requestAnimationFrame(frame);
    return {
      pause() { paused = true; keys.clear(); jx = jy = 0; target = null; },
      resume() { paused = false; last = 0; },
      destroy() { running = false; cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKeyUp); const p = IV.Store.profile(); if (p) { p.pos = { x: Math.round(pl.x), y: Math.round(pl.y) }; IV.Store.save(); } },
      teleport(k) { const dd = doorOf(k); pl.x = dd.x; pl.y = dd.y + 20; },
      nextMain,
    };
  };
})();
