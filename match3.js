/* PhysicsHaven — fizikli eşleştirme (şeker patlatma tarzı): Enerji Zinciri ve Batan–Yüzen */
(function () {
  'use strict';
  const IV = window.IV, U = IV.U, C = IV.C, D = IV.D, L = IV.L, A = IV.ART, H = IV.GH;
  const T = (tr, en, de) => [tr, en, de];
  const f = (v, d = 2) => U.fmt(v, d);
  const N = 8, CS = 56, BX = 252, BY = 46;

  /* ---------- ortak eşleştirme motoru ---------- */
  function makeMatch3(def) {
    return {
      canvas: true, howto: def.howto,
      create(api) {
        let lvl = -1, LV = null, grid = [], moves = 0, phase = 'intro', sel = null, drag = null, anim = 0, t = 0, combo = 0, parts = [], perfs = [], banner = null, hint = 0, lastSwap = null;
        const S = {}; // seviye durumu (cfg kullanır)
        const TY = def.types;
        const rndType = () => { const pool = LV.pool || TY.map((x) => x.id); return U.pick(pool); };
        const cell = (c, r) => (c >= 0 && c < N && r >= 0 && r < N ? grid[c][r] : null);
        const typeOf = (id) => TY.find((x) => x.id === id);
        const dirOf = (g) => (def.dir ? def.dir(typeOf(g.t), LV) : 1); // 1 aşağı düşer, −1 yukarı çıkar
        function fill(noMatch) { for (let c = 0; c < N; c++) { grid[c] = grid[c] || []; for (let r = 0; r < N; r++) if (!grid[c][r]) { let tt; let k = 0; do { tt = rndType(); k++; } while (noMatch && k < 20 && ((c >= 2 && grid[c - 1][r] && grid[c - 2][r] && grid[c - 1][r].t === tt && grid[c - 2][r].t === tt) || (r >= 2 && grid[c][r - 1] && grid[c][r - 2] && grid[c][r - 1].t === tt && grid[c][r - 2].t === tt))); grid[c][r] = { t: tt, sp: null, oy: 0, ox: 0, sc: 1 }; } } }
        function startLevel() {
          lvl++; if (lvl >= def.levels.length) return end(); LV = def.levels[lvl]; moves = LV.moves; grid = []; for (let c = 0; c < N; c++) grid[c] = new Array(N).fill(null); fill(true); settle(true); if (!hasMove()) shuffle();
          Object.keys(S).forEach((k) => delete S[k]); def.init && def.init(S, LV); api.setRound(lvl + 1, def.levels.length);
          phase = 'brief'; api.dialog(LV.story.map((s) => ({ who: s.who, text: s.text })), () => { if (def.predict && LV.predict) predict(); else phase = 'idle'; });
        }
        // tahmin aşaması (öğrenme)
        function predict() { phase = 'predict'; api.clearControls(); api.note(IV.L(LV.predict.q)); const row = api.row(); const chosen = new Set(); LV.predict.opts.forEach((id) => { const ty = typeOf(id); const b = api.button(`${ty.e} ${IV.L(ty.n)}`, () => { if (chosen.has(id)) { chosen.delete(id); b.classList.remove('primary'); } else { chosen.add(id); b.classList.add('primary'); } }, { host: row }); }); api.button('✔ ' + IV.L(T('Tahminim bu', 'That’s my guess', 'Mein Tipp')), () => { const right = new Set(LV.predict.ans); const ok = right.size === chosen.size && [...right].every((x) => chosen.has(x)); if (ok) { api.hit(150, 480, 200, IV.L(T('Doğru tahmin!', 'Correct!', 'Richtig!'))); moves += 3; banner = { text: IV.L(T('+3 hamle bonus', '+3 bonus moves', '+3 Bonuszüge')), t: 2 }; } else { api.miss(480, 200, IV.L(T('Yanlış tahmin', 'Wrong guess', 'Falsch geraten'))); } api.clearControls(); api.note(IV.L(LV.predict.why)); phase = 'idle'; }, { primary: true }); }
        function findMatches() { const hit = new Set(), runs = []; for (let r = 0; r < N; r++) { let c = 0; while (c < N) { const g0 = grid[c][r]; let e = c + 1; while (e < N && g0 && grid[e][r] && grid[e][r].t === g0.t) e++; if (g0 && e - c >= 3) { runs.push({ cells: Array.from({ length: e - c }, (_, k) => [c + k, r]), h: true, t: g0.t }); for (let k = c; k < e; k++) hit.add(k + ',' + r); } c = e; } } for (let c = 0; c < N; c++) { let r = 0; while (r < N) { const g0 = grid[c][r]; let e = r + 1; while (e < N && g0 && grid[c][e] && grid[c][e].t === g0.t) e++; if (g0 && e - r >= 3) { runs.push({ cells: Array.from({ length: e - r }, (_, k) => [c, r + k]), h: false, t: g0.t }); for (let k = r; k < e; k++) hit.add(c + ',' + k); } r = e; } } return { hit, runs }; }
        function hasMove() { for (let c = 0; c < N; c++) for (let r = 0; r < N; r++) for (const [dc, dr] of [[1, 0], [0, 1]]) { const c2 = c + dc, r2 = r + dr; if (c2 >= N || r2 >= N) continue; swapRaw(c, r, c2, r2); const m = findMatches().runs.length; swapRaw(c, r, c2, r2); if (m) return [c, r, c2, r2]; } return null; }
        function shuffle() { const all = []; for (let c = 0; c < N; c++) for (let r = 0; r < N; r++) all.push(grid[c][r]); let k = 0; do { U.shuffle(all); let i = 0; for (let c = 0; c < N; c++) for (let r = 0; r < N; r++) grid[c][r] = all[i++]; k++; } while ((findMatches().runs.length || !hasMove()) && k < 50); banner = { text: IV.L(T('Karıştırıldı', 'Shuffled', 'Gemischt')), t: 1.5 }; }
        function swapRaw(a, b, c, d) { const x = grid[a][b]; grid[a][b] = grid[c][d]; grid[c][d] = x; }
        function trySwap(a, b, c, d) {
          if (phase !== 'idle' || moves <= 0) return; if (Math.abs(a - c) + Math.abs(b - d) !== 1) return;
          swapRaw(a, b, c, d); const g1 = grid[a][b], g2 = grid[c][d]; g1.ox = (c - a) * CS; g1.oy = (d - b) * CS; g2.ox = (a - c) * CS; g2.oy = (b - d) * CS;
          // iki özel taş birleşince ya da renk bombası
          const bomb = (g2.sp === 'bomb' && g2) || (g1.sp === 'bomb' && g1);
          if (bomb) { const other = bomb === g1 ? g2 : g1; moves--; phase = 'anim'; anim = 0.15; lastSwap = null; IV.Sfx.play('boost'); setTimeout(() => { const kill = new Set(); for (let cc = 0; cc < N; cc++) for (let rr = 0; rr < N; rr++) if (grid[cc][rr] && (grid[cc][rr].t === other.t || grid[cc][rr] === bomb)) kill.add(cc + ',' + rr); clearSet(kill, []); }, 160); return; }
          const m = findMatches(); if (!m.runs.length) { phase = 'anim'; anim = 0.15; IV.Sfx.play('miss'); setTimeout(() => { swapRaw(a, b, c, d); const h1 = grid[a][b], h2 = grid[c][d]; h1.ox = (c - a) * CS; h1.oy = (d - b) * CS; h2.ox = (a - c) * CS; h2.oy = (b - d) * CS; phase = 'idle'; }, 170); return; }
          moves--; combo = 0; lastSwap = [[a, b], [c, d]]; phase = 'anim'; anim = 0.15; setTimeout(resolve, 160);
        }
        function resolve() { const m = findMatches(); if (!m.runs.length) { phase = 'idle'; afterMove(); return; } combo++; clearSet(m.hit, m.runs); }
        function clearSet(hit, runs) {
          // özel taşlar oluştur (4'lü: hat, 5'li ya da L: bomba)
          const creates = []; const used = new Set();
          for (const run of runs) { if (run.cells.length >= 4) { let pos = run.cells[Math.floor(run.cells.length / 2)]; if (lastSwap) { const ls = lastSwap.find(([x, y]) => run.cells.some(([p, q]) => p === x && q === y)); if (ls) pos = ls; } const key = pos.join(','); if (!used.has(key)) { used.add(key); creates.push({ pos, t: run.t, sp: run.cells.length >= 5 ? 'bomb' : run.h ? 'row' : 'col' }); } } }
          // L/T şekli
          const cnt = {}; runs.forEach((r) => r.cells.forEach(([x, y]) => { const k = x + ',' + y; cnt[k] = (cnt[k] || 0) + 1; })); Object.keys(cnt).forEach((k) => { if (cnt[k] >= 2 && !used.has(k)) { used.add(k); const [x, y] = k.split(',').map(Number); creates.push({ pos: [x, y], t: grid[x][y].t, sp: 'bomb3' }); } });
          // özel taş patlamaları
          let grow = true; while (grow) { grow = false; for (const k of [...hit]) { const [x, y] = k.split(',').map(Number); const g0 = grid[x][y]; if (!g0 || !g0.sp || g0.fired) continue; g0.fired = true; const add = []; if (g0.sp === 'row') for (let i = 0; i < N; i++) add.push([i, y]); if (g0.sp === 'col') for (let i = 0; i < N; i++) add.push([x, i]); if (g0.sp === 'bomb3') for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) add.push([x + i, y + j]); if (g0.sp === 'bomb') for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (grid[i][j] && grid[i][j].t === g0.t) add.push([i, j]); for (const [p, q] of add) if (cell(p, q) && !hit.has(p + ',' + q)) { hit.add(p + ',' + q); grow = true; } IV.Sfx.play('zap'); api.shake(5); } }
          // say ve puanla
          const counts = {}; for (const k of hit) { const [x, y] = k.split(',').map(Number); const g0 = grid[x][y]; if (!g0) continue; counts[g0.t] = (counts[g0.t] || 0) + 1; const ty = typeOf(g0.t); for (let i = 0; i < 6; i++) parts.push({ x: BX + x * CS + CS / 2, y: BY + y * CS + CS / 2, vx: U.rand(-160, 160), vy: U.rand(-200, 60), life: 0.7, c: ty.c }); g0.dying = 0.22; }
          const base = Object.values(counts).reduce((a2, b2) => a2 + b2, 0) * 10 * Math.min(4, combo || 1);
          api.addScore(base); if (combo > 1) api.pop(480, BY + N * CS / 2, `${IV.L(T('Zincir', 'Chain', 'Kette'))} ×${combo}!`, C.orange, 26); IV.Sfx.play(combo > 1 ? 'perfect' : 'hit', combo);
          def.onClear && def.onClear(S, LV, counts, api, { combo, specials: creates.length });
          phase = 'anim'; anim = 0.24;
          setTimeout(() => { for (const k of hit) { const [x, y] = k.split(',').map(Number); grid[x][y] = null; } for (const cr of creates) { const [x, y] = cr.pos; grid[x][y] = { t: cr.t, sp: cr.sp, oy: 0, ox: 0, sc: 0.3 }; } lastSwap = null; settle(false); anim = 0.28; setTimeout(resolve, 300); }, 240);
        }
        function settle(instant) { // sütunlarda batanlar aşağı, yüzenler yukarı
          for (let c = 0; c < N; c++) { let moved = true, it = 0; while (moved && it++ < 30) { moved = false; for (let r = N - 2; r >= 0; r--) { const g0 = grid[c][r]; if (g0 && dirOf(g0) > 0 && !grid[c][r + 1]) { grid[c][r + 1] = g0; grid[c][r] = null; g0.oy -= CS; moved = true; } } for (let r = 1; r < N; r++) { const g0 = grid[c][r]; if (g0 && dirOf(g0) < 0 && !grid[c][r - 1]) { grid[c][r - 1] = g0; grid[c][r] = null; g0.oy += CS; moved = true; } } } }
          for (let c = 0; c < N; c++) for (let r = 0; r < N; r++) if (!grid[c][r]) { const tt = rndType(); const g0 = { t: tt, sp: null, ox: 0, oy: 0, sc: 1 }; const d = dirOf(g0); g0.oy = instant ? 0 : d > 0 ? -(r + 2) * CS : (N - r + 1) * CS; grid[c][r] = g0; }
          if (instant) for (let c = 0; c < N; c++) for (let r = 0; r < N; r++) { grid[c][r].oy = 0; grid[c][r].ox = 0; }
        }
        function afterMove() { const done = def.goalDone(S, LV); if (done) { const perf = U.clamp(0.75 + 0.25 * moves / LV.moves, 0, 1); perfs.push(perf); api.hit(200, 480, 260, '🏆'); phase = 'won'; api.dialog(LV.outro, startLevel); return; } if (moves <= 0) { perfs.push(U.clamp(def.progress(S, LV) * 0.7, 0, 0.7)); phase = 'lost'; api.miss(480, 260, IV.L(T('Hamle bitti', 'Out of moves', 'Keine Züge mehr'))); api.dialog([{ who: LV.story[0].who, text: T('Hamlelerimiz bitti ama bir sonrakine geçelim!', 'We ran out of moves – let’s go on!', 'Keine Züge mehr – weiter geht’s!') }], startLevel); return; } if (!hasMove()) shuffle(); }
        function end() { const perf = perfs.reduce((a2, b2) => a2 + b2, 0) / def.levels.length; H.end(api, perf, IV.L(def.endTitle), def.endText.map((x) => IV.L(x))); }
        // giriş
        const cellAt = (p) => { const c = Math.floor((p.x - BX) / CS), r = Math.floor((p.y - BY) / CS); return c >= 0 && c < N && r >= 0 && r < N ? [c, r] : null; };
        IV._m3 = { hasMove, trySwap, findMatches, swapRaw, phase: () => phase, S, LV: () => LV, moves: () => moves, grid: () => grid, typeOf };
        return {
          start: startLevel,
          onPointerDown(p) { if (phase !== 'idle') return; const cr = cellAt(p); if (!cr) return; if (sel && Math.abs(sel[0] - cr[0]) + Math.abs(sel[1] - cr[1]) === 1) { trySwap(sel[0], sel[1], cr[0], cr[1]); sel = null; return; } sel = cr; drag = { p, cr }; hint = 0; IV.Sfx.play('click'); },
          onPointerMove(p) { if (!drag || phase !== 'idle') return; const dx = p.x - drag.p.x, dy = p.y - drag.p.y; if (Math.hypot(dx, dy) > 22) { const [c, r] = drag.cr; const [c2, r2] = Math.abs(dx) > Math.abs(dy) ? [c + Math.sign(dx), r] : [c, r + Math.sign(dy)]; drag = null; sel = null; if (cell(c2, r2)) trySwap(c, r, c2, r2); } },
          onPointerUp() { drag = null; },
          update(dt) {
            t += dt; hint += dt; for (let c = 0; c < N; c++) for (let r = 0; r < N; r++) { const g0 = grid[c] && grid[c][r]; if (!g0) continue; g0.ox *= Math.pow(0.0005, dt); g0.oy = Math.abs(g0.oy) < 1 ? 0 : g0.oy - Math.sign(g0.oy) * Math.min(Math.abs(g0.oy), (420 + Math.abs(g0.oy) * 4) * dt); if (Math.abs(g0.ox) < 0.5) g0.ox = 0; g0.sc += (1 - g0.sc) * Math.min(1, dt * 10); if (g0.dying != null) g0.dying -= dt; }
            for (const q of parts) { q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 500 * dt; } parts = parts.filter((q) => q.life > 0); if (banner) { banner.t -= dt; if (banner.t <= 0) banner = null; }
            def.tick && def.tick(S, LV, dt);
          },
          draw(g) {
            def.bg(g, LV, t, S);
            // tahta
            g.fillStyle = 'rgba(0,0,0,.25)'; D.rrect(g, BX - 10, BY - 10 + 6, N * CS + 20, N * CS + 20, 18); g.fill(); g.fillStyle = def.boardFill ? def.boardFill(LV) : 'rgba(255,255,255,.88)'; D.rrect(g, BX - 10, BY - 10, N * CS + 20, N * CS + 20, 18); g.fill();
            for (let c = 0; c < N; c++) for (let r = 0; r < N; r++) if ((c + r) % 2) { g.fillStyle = 'rgba(0,0,0,.04)'; g.fillRect(BX + c * CS, BY + r * CS, CS, CS); }
            g.save(); g.beginPath(); g.rect(BX - 6, BY - 6, N * CS + 12, N * CS + 12); g.clip();
            const hm = hint > 7 && phase === 'idle' ? hasMove() : null;
            for (let c = 0; c < N; c++) for (let r = 0; r < N; r++) { const g0 = grid[c] && grid[c][r]; if (!g0) continue; const ty = typeOf(g0.t); let x = BX + c * CS + CS / 2 + g0.ox, y = BY + r * CS + CS / 2 + g0.oy; let s = g0.sc * (g0.dying != null ? Math.max(0, g0.dying / 0.22) : 1); if (hm && ((hm[0] === c && hm[1] === r) || (hm[2] === c && hm[3] === r))) s *= 1 + 0.08 * Math.sin(t * 10);
              if (sel && sel[0] === c && sel[1] === r) { g.strokeStyle = '#fff'; g.lineWidth = 4; D.rrect(g, x - CS / 2 + 3, y - CS / 2 + 3, CS - 6, CS - 6, 12); g.stroke(); }
              g.save(); g.translate(x, y); g.scale(s, s); gem(g, ty, g0.sp, t); g.restore(); }
            g.restore();
            for (const q of parts) { g.globalAlpha = q.life / 0.7; g.fillStyle = q.c; g.fillRect(q.x - 3, q.y - 3, 6, 6); } g.globalAlpha = 1;
            // hamle sayacı
            D.panel(g, 20, 46, 210, 70, { r: 14 }); D.text(g, IV.L(T('HAMLE', 'MOVES', 'ZÜGE')), 36, 66, { size: 12, weight: 700, color: C.dim, font: 'mono' }); D.text(g, `${moves}`, 36, 98, { size: 34, weight: 700, color: moves <= 3 ? C.red : C.ink, font: 'display' });
            if (LV) D.text(g, IV.L(LV.name), 120, 82, { size: 13, weight: 700, color: C.dim });
            def.hud(g, S, LV, t);
            if (banner) { g.globalAlpha = Math.min(1, banner.t); H.chip(g, banner.text, 480, 24, C.violet, '#F3EEFF'); g.globalAlpha = 1; }
          },
        };
      },
    };
  }
  function gem(g, ty, sp, t) { const r = CS / 2 - 5; g.fillStyle = 'rgba(0,0,0,.18)'; D.rrect(g, -r + 2, -r + 4, r * 2, r * 2, 14); g.fill(); g.fillStyle = A.lin(g, 0, -r, 0, r, [[0, A.shade(ty.c, 0.35)], [1, A.shade(ty.c, -0.1)]]); D.rrect(g, -r, -r, r * 2, r * 2, 14); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; D.rrect(g, -r + 5, -r + 4, r * 2 - 10, r * 0.7, 10); g.fill(); D.text(g, ty.e, 0, 2, { size: 26, align: 'center' });
    if (sp === 'row' || sp === 'col') { g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3; g.beginPath(); if (sp === 'row') { g.moveTo(-r, -6); g.lineTo(r, -6); g.moveTo(-r, 6); g.lineTo(r, 6); } else { g.moveTo(-6, -r); g.lineTo(-6, r); g.moveTo(6, -r); g.lineTo(6, r); } g.stroke(); }
    if (sp === 'bomb3') { g.strokeStyle = '#fff'; g.lineWidth = 3; g.setLineDash([4, 4]); g.beginPath(); g.arc(0, 0, r - 3, t * 3, t * 3 + 6); g.stroke(); g.setLineDash([]); }
    if (sp === 'bomb') { g.fillStyle = '#1F2937'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); for (let k = 0; k < 6; k++) { const a = t * 2 + k; g.fillStyle = ['#F87171', '#FBBF24', '#34D399', '#60A5FA', '#A78BFA', '#F472B6'][k]; g.beginPath(); g.arc(Math.cos(a) * 12, Math.sin(a) * 12, 4, 0, 7); g.fill(); } D.text(g, '★', 0, 2, { size: 18, align: 'center', color: '#fff' }); } }
  IV.makeMatch3 = makeMatch3;

  /* ================= ENERJİ ZİNCİRİ (iş, enerji, güç, verim) ================= */
  const ETY = [
    { id: 'pe', e: '⛰️', c: '#8B6B4A', n: T('Potansiyel', 'Potential', 'Potenziell') },
    { id: 'ke', e: '💨', c: '#2F7BD6', n: T('Kinetik', 'Kinetic', 'Kinetisch') },
    { id: 'el', e: '⚡', c: '#E0A800', n: T('Elektrik', 'Electric', 'Elektrisch') },
    { id: 'li', e: '☀️', c: '#F97316', n: T('Işık', 'Light', 'Licht') },
    { id: 'ch', e: '🔋', c: '#21985A', n: T('Kimyasal', 'Chemical', 'Chemisch') },
    { id: 'he', e: '🔥', c: '#D93F45', n: T('Isı (kayıp)', 'Heat (loss)', 'Wärme (Verlust)') },
  ];
  const ETYPE = (id) => ETY.find((x) => x.id === id);
  IV.EXP.energy = makeMatch3({
    types: ETY,
    howto: [T('Aynı enerji türünden 3 taşı yan yana getirmek için komşu iki taşı yer değiştir (sürükle ya da iki taşa sırayla dokun).', 'Swap two neighbouring tiles (drag, or tap one then the other) to line up 3 of the same energy type.', 'Tausche zwei Nachbarsteine (ziehen oder nacheinander antippen), um 3 gleiche Energieformen zu verbinden.'), T('Her santral bir <b>enerji dönüşüm zinciri</b>dir: zincirin ilk halkası enerji üretir, sonraki halkalar bir öncekinden enerji alıp dönüştürür. Şehre ancak son halkadaki ⚡ gider.', 'Every plant is an <b>energy conversion chain</b>: the first link makes energy, each next link takes energy from the previous one and converts it. Only ⚡ from the last link reaches the city.', 'Jedes Kraftwerk ist eine <b>Umwandlungskette</b>: das erste Glied liefert Energie, jedes weitere wandelt die des vorigen um. Nur ⚡ vom letzten Glied erreicht die Stadt.'), T('Her dönüşümde bir kısmı 🔥 ısı olarak kaybolur (verim < %100). 4’lü eşleşme türbin taşı, 5’li jeneratör taşı yapar!', 'Each conversion loses some as 🔥 heat (efficiency < 100%). A 4-match makes a turbine tile, a 5-match a generator tile!', 'Bei jeder Umwandlung geht etwas als 🔥 Wärme verloren. 4er-Reihe: Turbine, 5er-Reihe: Generator!')],
    levels: [
      { name: T('Hidroelektrik', 'Hydroelectric', 'Wasserkraft'), moves: 22, chain: ['pe', 'ke', 'el'], eff: [0.9, 0.9], goal: 60, pool: ['pe', 'ke', 'el', 'he', 'ch'],
        story: [{ who: 'watt', text: T('Dr. Entropi santralin kontrol odasını karıştırmış! Şehir karanlıkta. Önce barajı çalıştıralım: suyun potansiyel enerjisi türbini döndürür, türbin jeneratörü.', 'Dr. Entropy scrambled the control room! The city is dark. Let’s start the dam: the water’s potential energy spins the turbine, the turbine drives the generator.', 'Dr. Entropie hat den Kontrollraum durcheinandergebracht! Die Stadt ist dunkel. Starten wir den Damm: Lageenergie → Turbine → Generator.') }, { who: 'watt', text: T('Sırayla ⛰️ → 💨 → ⚡ eşleştir. Şehrin 60 birim elektriğe ihtiyacı var.', 'Match ⛰️ → 💨 → ⚡ in order. The city needs 60 units of electricity.', 'Verbinde ⛰️ → 💨 → ⚡ der Reihe nach. Die Stadt braucht 60 Einheiten.') }],
        outro: [{ who: 'watt', text: T('Barajdan elektrik geldi! Suyun 100 metreden düşmesi bile her kilogram için 1000 J enerji demek (m·g·h).', 'Power from the dam! Water falling 100 m gives 1000 J for every kilogram (m·g·h).', 'Strom vom Damm! 100 m Fallhöhe liefern 1000 J pro Kilogramm (m·g·h).') }] },
      { name: T('Güneş santrali', 'Solar plant', 'Solarkraftwerk'), moves: 20, chain: ['li', 'el'], eff: [0.22], goal: 50, pool: ['li', 'el', 'he', 'pe', 'ke'],
        story: [{ who: 'watt', text: T('Sırada güneş panelleri var. Işık doğrudan elektriğe dönüşüyor ama panellerin verimi sadece %20 civarında!', 'Next, solar panels. Light turns straight into electricity, but panels are only about 20% efficient!', 'Jetzt die Solarzellen: Licht wird direkt zu Strom, aber nur mit etwa 20 % Wirkungsgrad!') }, { who: 'watt', text: T('Bu yüzden çok ☀️ toplamalısın. 50 birim ⚡ lazım.', 'So you need lots of ☀️. We need 50 units of ⚡.', 'Also viel ☀️ sammeln! Wir brauchen 50 Einheiten ⚡.') }],
        outro: [{ who: 'watt', text: T('Gördün mü? Düşük verimde aynı elektrik için çok daha fazla ışık gerekiyor.', 'See? With low efficiency you need far more light for the same electricity.', 'Siehst du? Bei kleinem Wirkungsgrad braucht man viel mehr Licht.') }] },
      { name: T('Pil + motor', 'Battery + motor', 'Batterie + Motor'), moves: 22, chain: ['ch', 'el', 'ke'], eff: [0.9, 0.85], goal: 55, pool: ['ch', 'el', 'ke', 'he', 'li'], deliver: 'ke',
        story: [{ who: 'watt', text: T('Son olarak elektrikli otobüsleri çalıştıralım: pildeki kimyasal enerji elektriğe, elektrik motorda hareket (kinetik) enerjisine dönüşür.', 'Finally the electric buses: chemical energy in the battery becomes electricity, the motor turns it into motion (kinetic energy).', 'Zum Schluss die E-Busse: chemische Energie → Strom → Bewegungsenergie.') }, { who: 'watt', text: T('🔋 → ⚡ → 💨 zinciri. Otobüslere 55 birim hareket enerjisi lazım.', 'Chain 🔋 → ⚡ → 💨. The buses need 55 units of motion.', 'Kette 🔋 → ⚡ → 💨. Die Busse brauchen 55 Einheiten.') }],
        outro: [{ who: 'watt', text: T('Şehir yeniden hareket ediyor! Enerji yoktan var olmadı, sadece biçim değiştirdi.', 'The city moves again! Energy wasn’t created – it only changed form.', 'Die Stadt bewegt sich wieder! Energie wurde nur umgewandelt.') }] },
    ],
    init(S, LV) { S.pool = {}; LV.chain.forEach((k) => (S.pool[k] = 0)); S.out = 0; S.heat = 0; S.src = 0; S.flash = {}; },
    onClear(S, LV, counts, api) {
      const ch = LV.chain;
      ch.forEach((k, i) => { const n = counts[k] || 0; if (!n) return; S.flash[k] = 0.6; const units = n * 4;
        if (i === 0) { S.pool[k] += units; S.src += units; }
        else { const prev = ch[i - 1]; const take = Math.min(S.pool[prev], units); S.pool[prev] -= take; const gain = take * LV.eff[i - 1]; S.heat += take - gain; if (i === ch.length - 1) { S.out += gain; } else S.pool[k] += gain; if (take < units && i > 0) api.pop(480, 30, IV.L(T(`${ETYPE(prev).e} enerjisi yetmedi!`, `Not enough ${ETYPE(prev).e} energy!`, `Zu wenig ${ETYPE(prev).e}-Energie!`)), C.red, 16); } });
      if (counts.he) { S.heat = Math.max(0, S.heat - counts.he * 3); api.addScore(counts.he * 5); }
    },
    goalDone: (S, LV) => S.out >= LV.goal,
    progress: (S, LV) => Math.min(1, S.out / LV.goal),
    tick(S, LV, dt) { for (const k in S.flash) S.flash[k] = Math.max(0, S.flash[k] - dt); },
    bg(g, LV, t) { D.sky(g, 960, 540, '#DFF3E6', '#F7FBF6'); g.fillStyle = '#B9E1C4'; g.fillRect(0, 470, 960, 70); for (let k = 0; k < 3; k++) { const x = 760 + k * 60; g.fillStyle = '#E5E7EB'; g.fillRect(x - 2, 330, 4, 140); g.save(); g.translate(x, 330); g.rotate(t * 2 + k); g.fillStyle = '#fff'; for (let j = 0; j < 3; j++) { g.rotate(Math.PI * 2 / 3); g.fillRect(-2, 0, 4, 34); } g.restore(); } },
    hud(g, S, LV) {
      if (!LV) return; const ch = LV.chain; const x0 = 720, y0 = 50;
      D.panel(g, x0 - 14, y0 - 6, 240, 70 + ch.length * 74, { r: 14 }); D.text(g, IV.L(T('DÖNÜŞÜM ZİNCİRİ', 'CONVERSION CHAIN', 'UMWANDLUNGSKETTE')), x0, y0 + 12, { size: 11, weight: 700, color: C.dim, font: 'mono' });
      ch.forEach((k, i) => { const ty = ETYPE(k), y = y0 + 34 + i * 74; const fl = S.flash[k] || 0; g.fillStyle = A.alpha(ty.c, 0.15 + fl * 0.4); D.rrect(g, x0, y, 210, 50, 12); g.fill(); D.text(g, ty.e, x0 + 24, y + 26, { size: 26, align: 'center' }); D.text(g, IV.L(ty.n), x0 + 48, y + 18, { size: 13, weight: 700 }); const val = i === ch.length - 1 ? S.out : S.pool[k]; D.text(g, i === ch.length - 1 ? `${f(val, 0)} / ${LV.goal}` : `${f(val, 0)}`, x0 + 48, y + 38, { size: 14, color: ty.c, weight: 700, font: 'mono' }); if (i < ch.length - 1) { D.text(g, '⬇', x0 + 24, y + 62, { size: 16, align: 'center', color: C.dim }); D.text(g, `${IV.L(T('verim', 'eff.', 'Wirk.'))} %${f(LV.eff[i] * 100, 0)}`, x0 + 48, y + 62, { size: 11, color: C.dim }); } if (i === ch.length - 1) { g.fillStyle = '#EEE'; g.fillRect(x0 + 120, y + 30, 82, 8); g.fillStyle = ty.c; g.fillRect(x0 + 120, y + 30, 82 * Math.min(1, S.out / LV.goal), 8); } });
      const yb = y0 + 40 + ch.length * 74; D.text(g, `🔥 ${IV.L(T('Isı kaybı', 'Heat loss', 'Wärmeverlust'))}: ${f(S.heat, 0)}`, x0, yb, { size: 12, color: C.red, weight: 700 });
      const eff = S.src > 0 ? S.out / S.src : 0; D.text(g, `${IV.L(T('Toplam verim', 'Overall eff.', 'Gesamtwirkungsgrad'))}: %${f(eff * 100, 0)}`, x0 + 110, yb, { size: 12, color: C.dim, weight: 700 });
      D.panel(g, 20, 130, 210, 120, { r: 14 }); D.text(g, IV.L(T('İpucu', 'Tip', 'Tipp')), 36, 150, { size: 12, weight: 700, color: C.violet }); D.para(g, IV.L(T('Önce ilk halkayı doldur; sonraki halka ancak öncekinde enerji varsa çalışır. 🔥 eşleştirmek ısıyı soğutur.', 'Fill the first link first; a link only works if the one before has energy. Matching 🔥 cools things down.', 'Fülle zuerst das erste Glied; jedes weitere braucht Energie vom vorigen. 🔥 verbinden kühlt.')), 36, 170, 180, { size: 12, lh: 16 });
    },
    endTitle: T('Enerji zinciri tamam!', 'Energy chain complete!', 'Energiekette fertig!'),
    endText: [T('Enerji korunur: yoktan var olmaz, yok olmaz; sadece biçim değiştirir. Ama her dönüşümde bir kısmı ısıya gider, bu yüzden <b>verim = yararlı enerji / harcanan enerji</b> her zaman %100’den küçüktür. Zincirdeki verimler çarpılır: %90 × %90 = %81.', 'Energy is conserved: never created or destroyed, only converted. But each step loses some as heat, so <b>efficiency = useful / input</b> is always below 100%. Efficiencies multiply along a chain: 90% × 90% = 81%.', 'Energie bleibt erhalten und wird nur umgewandelt. Bei jedem Schritt geht etwas als Wärme verloren: <b>Wirkungsgrad = Nutzen / Aufwand</b> < 100 %. In einer Kette multiplizieren sich die Wirkungsgrade: 90 % × 90 % = 81 %.')],
  });

  /* ================= BATAN – YÜZEN (özkütle, kaldırma kuvveti) ================= */
  const FTY = [
    { id: 'wood', e: '🪵', c: '#B07A3A', n: T('Tahta', 'Wood', 'Holz'), rho: 0.6 },
    { id: 'ice', e: '🧊', c: '#7CC8EE', n: T('Buz', 'Ice', 'Eis'), rho: 0.92 },
    { id: 'egg', e: '🥚', c: '#E9D8B4', n: T('Yumurta', 'Egg', 'Ei'), rho: 1.03 },
    { id: 'stone', e: '🪨', c: '#8A97A1', n: T('Taş', 'Stone', 'Stein'), rho: 2.6 },
    { id: 'iron', e: '🔩', c: '#5B6B76', n: T('Demir', 'Iron', 'Eisen'), rho: 7.8 },
  ];
  const FT = (id) => FTY.find((x) => x.id === id);
  IV.EXP.floatsink = makeMatch3({
    types: FTY, predict: true,
    dir: (ty, LV) => (ty.rho > LV.rho ? 1 : -1),
    howto: [T('Komşu iki nesneyi yer değiştir, aynı türden 3’ü yan yana getir.', 'Swap two neighbouring objects to line up 3 of a kind.', 'Tausche zwei Nachbarn, um 3 gleiche Objekte zu verbinden.'), T('Burası bir su tankı! Patlayan nesnelerin yerine gelenler fizik kurallarına uyar: <b>özkütlesi sıvıdan büyük olan aşağı batar, küçük olan yukarı yüzer.</b>', 'This is a water tank! After a match, objects obey physics: <b>denser than the liquid sinks, less dense floats up.</b>', 'Das ist ein Wassertank! Nach dem Verbinden gilt Physik: <b>dichter als die Flüssigkeit sinkt, weniger dicht steigt.</b>'), T('Her bölümde sıvı değişiyor. Başlamadan önce hangilerinin yüzeceğini tahmin et: doğru tahmin +3 hamle!', 'The liquid changes each level. Predict what floats before you start: a correct guess gives +3 moves!', 'Jede Runde hat eine andere Flüssigkeit. Tippe vorher, was schwimmt: richtig = +3 Züge!')],
    levels: [
      { name: T('Tatlı su ρ = 1,00', 'Fresh water ρ = 1.00', 'Süßwasser ρ = 1,00'), rho: 1.0, liquid: ['#9ED8F5', '#3D8FCB'], moves: 20, goals: { egg: 15, wood: 15 },
        story: [{ who: 'derin', text: T('Limanda batık bir yük gemisinin kargosu suya dağıldı! Dr. Entropi sigortacıları kandırmak istiyor; neyin battığını, neyin yüzdüğünü kanıtlayalım.', 'A sunken cargo ship spilled its load in the harbour! Dr. Entropy wants to fool the insurers – let’s prove what sinks and what floats.', 'Im Hafen ist die Ladung eines Frachters ins Wasser gefallen! Dr. Entropie will die Versicherung täuschen – beweisen wir, was sinkt und schwimmt.') }, { who: 'derin', text: T('Önce tatlı su tankı. 15 yumurta ve 15 tahta topla.', 'First, the fresh-water tank. Collect 15 eggs and 15 wood.', 'Zuerst Süßwasser: 15 Eier und 15 Holzstücke sammeln.') }],
        predict: { q: T('Tatlı suda (ρ = 1,00 g/cm³) hangileri YÜZER?', 'Which ones FLOAT in fresh water (ρ = 1.00 g/cm³)?', 'Was SCHWIMMT in Süßwasser (ρ = 1,00 g/cm³)?'), opts: ['wood', 'ice', 'egg', 'stone', 'iron'], ans: ['wood', 'ice'], why: T('Tahta (0,6) ve buz (0,92) sudan hafif, yüzer. Yumurta (1,03) suyu az farkla geçer, batar.', 'Wood (0.6) and ice (0.92) are less dense than water and float. The egg (1.03) is just denser, so it sinks.', 'Holz (0,6) und Eis (0,92) schwimmen. Das Ei (1,03) ist knapp dichter und sinkt.') },
        outro: [{ who: 'derin', text: T('Yumurtalar dibe, tahtalar yüzeye. Kural basit: ρ<sub>cisim</sub> > ρ<sub>sıvı</sub> ise batar.', 'Eggs on the bottom, wood on top. Simple rule: if ρ<sub>object</sub> > ρ<sub>liquid</sub>, it sinks.', 'Eier unten, Holz oben: ist ρ<sub>Körper</sub> > ρ<sub>Flüssigkeit</sub>, sinkt er.') }] },
      { name: T('Tuzlu su ρ = 1,20', 'Salt water ρ = 1.20', 'Salzwasser ρ = 1,20'), rho: 1.2, liquid: ['#A8E6D8', '#2E8B83'], moves: 20, goals: { egg: 15, stone: 15 },
        story: [{ who: 'derin', text: T('Şimdi tuz gölü suyu: tuz suyun özkütlesini artırır. Bakalım yumurta ne yapacak?', 'Now salt-lake water: salt raises the density. Let’s see what the egg does!', 'Jetzt Salzwasser: Salz erhöht die Dichte. Was macht das Ei?') }],
        predict: { q: T('Tuzlu suda (ρ = 1,20) hangileri YÜZER?', 'Which FLOAT in salt water (ρ = 1.20)?', 'Was SCHWIMMT in Salzwasser (ρ = 1,20)?'), opts: ['wood', 'ice', 'egg', 'stone', 'iron'], ans: ['wood', 'ice', 'egg'], why: T('Yumurta (1,03) artık sıvıdan hafif, yüzüyor! Taş ve demir hâlâ çok yoğun.', 'The egg (1.03) is now lighter than the liquid – it floats! Stone and iron are still far denser.', 'Das Ei (1,03) ist jetzt leichter – es schwimmt! Stein und Eisen sinken weiter.') },
        outro: [{ who: 'derin', text: T('Aynı yumurta tatlı suda battı, tuzlu suda yüzdü. Değişen şey sıvının özkütlesi ve dolayısıyla kaldırma kuvveti: F = ρ<sub>sıvı</sub>·g·V.', 'The same egg sank in fresh water and floated in salt water. The liquid’s density – and so the buoyant force F = ρ<sub>liquid</sub>·g·V – changed.', 'Dasselbe Ei sank in Süß- und schwamm in Salzwasser: der Auftrieb F = ρ·g·V hat sich geändert.') }] },
      { name: T('Zeytinyağı ρ = 0,80', 'Olive oil ρ = 0.80', 'Olivenöl ρ = 0,80'), rho: 0.8, liquid: ['#E8D774', '#A08A1E'], moves: 20, goals: { ice: 15, wood: 15 },
        story: [{ who: 'derin', text: T('Son tank zeytinyağı dolu. Yağ sudan hafiftir… Buz küpü burada ne yapar dersin?', 'The last tank is full of olive oil. Oil is lighter than water… what will the ice cube do?', 'Der letzte Tank ist voller Olivenöl. Was macht der Eiswürfel?') }],
        predict: { q: T('Zeytinyağında (ρ = 0,80) hangileri YÜZER?', 'Which FLOAT in olive oil (ρ = 0.80)?', 'Was SCHWIMMT in Olivenöl (ρ = 0,80)?'), opts: ['wood', 'ice', 'egg', 'stone', 'iron'], ans: ['wood'], why: T('Buz (0,92) yağdan yoğun, BATAR! Sadece tahta (0,6) yüzer.', 'Ice (0.92) is denser than oil – it SINKS! Only wood (0.6) floats.', 'Eis (0,92) ist dichter als Öl – es SINKT! Nur Holz schwimmt.') },
        outro: [{ who: 'derin', text: T('Sigorta dosyası kapandı: Entropi’nin “her şey batar” iddiası çürüdü! Batma ya da yüzme cismin değil, cisim ile sıvının özkütlelerinin karşılaştırmasıdır.', 'Case closed: Entropy’s “everything sinks” claim collapsed! Sinking or floating compares the object’s density with the liquid’s.', 'Fall gelöst: Ob etwas sinkt, hängt vom Vergleich der Dichten ab!') }] },
    ],
    init(S, LV) { S.got = {}; Object.keys(LV.goals).forEach((k) => (S.got[k] = 0)); },
    onClear(S, LV, counts) { for (const k in counts) if (S.got[k] != null) S.got[k] += counts[k]; },
    goalDone: (S, LV) => Object.keys(LV.goals).every((k) => S.got[k] >= LV.goals[k]),
    progress: (S, LV) => { const ks = Object.keys(LV.goals); return ks.reduce((a2, k) => a2 + Math.min(1, S.got[k] / LV.goals[k]), 0) / ks.length; },
    boardFill: (LV) => (LV ? A.alpha(LV.liquid[0], 0.55) : '#fff'),
    bg(g, LV, t) { D.sky(g, 960, 540, '#E6F4FB', '#F8FCFE'); if (!LV) return; g.fillStyle = A.lin(g, 0, 0, 0, 540, [[0, A.alpha(LV.liquid[0], 0.35)], [1, A.alpha(LV.liquid[1], 0.35)]]); g.fillRect(BX - 30, BY - 30, N * CS + 60, N * CS + 60); g.fillStyle = 'rgba(255,255,255,.5)'; for (let k = 0; k < 8; k++) { g.beginPath(); g.arc(BX + 20 + k * 55, BY + N * CS - ((t * 40 + k * 70) % (N * CS)), 3, 0, 7); g.fill(); } },
    hud(g, S, LV) {
      if (!LV) return; const x0 = 720, y0 = 50; D.panel(g, x0 - 14, y0 - 6, 240, 400, { r: 14 });
      D.text(g, IV.L(T('SIVI', 'LIQUID', 'FLÜSSIGKEIT')), x0, y0 + 12, { size: 11, weight: 700, color: C.dim, font: 'mono' }); D.text(g, IV.L(LV.name), x0, y0 + 34, { size: 15, weight: 700 });
      FTY.forEach((ty, i) => { const y = y0 + 60 + i * 44; const fl = ty.rho < LV.rho; g.fillStyle = A.alpha(ty.c, 0.18); D.rrect(g, x0, y, 210, 38, 10); g.fill(); D.text(g, ty.e, x0 + 20, y + 20, { size: 22, align: 'center' }); D.text(g, `${IV.L(ty.n)} ρ = ${f(ty.rho, 2)}`, x0 + 40, y + 14, { size: 12, weight: 700 }); D.text(g, fl ? '⬆ ' + IV.L(T('yüzer', 'floats', 'schwimmt')) : '⬇ ' + IV.L(T('batar', 'sinks', 'sinkt')), x0 + 40, y + 30, { size: 11, color: fl ? C.blue : C.red, weight: 700 }); });
      let y = y0 + 290; D.text(g, IV.L(T('HEDEF', 'GOAL', 'ZIEL')), x0, y, { size: 11, weight: 700, color: C.dim, font: 'mono' }); Object.keys(LV.goals).forEach((k, i) => { const yy = y + 18 + i * 30; D.text(g, FT(k).e, x0 + 12, yy + 6, { size: 20, align: 'center' }); g.fillStyle = '#EEE'; g.fillRect(x0 + 34, yy, 130, 10); g.fillStyle = FT(k).c; g.fillRect(x0 + 34, yy, 130 * Math.min(1, S.got[k] / LV.goals[k]), 10); D.text(g, `${Math.min(S.got[k], LV.goals[k])}/${LV.goals[k]}`, x0 + 170, yy + 6, { size: 12, weight: 700, font: 'mono' }); });
      D.panel(g, 20, 130, 210, 110, { r: 14 }); D.text(g, IV.L(T('Kural', 'Rule', 'Regel')), 36, 150, { size: 12, weight: 700, color: C.violet }); D.para(g, IV.L(T('ρ cisim > ρ sıvı → batar ⬇\nρ cisim < ρ sıvı → yüzer ⬆\nYüzenler patlayınca boşluğa alttan gelirler.', 'ρ object > ρ liquid → sinks ⬇\nρ object < ρ liquid → floats ⬆\nFloaters fill gaps from below.', 'ρ Körper > ρ Flüssigkeit → sinkt ⬇\nρ Körper < ρ Flüssigkeit → steigt ⬆')), 36, 170, 180, { size: 12, lh: 16 });
    },
    endTitle: T('Batan–yüzen deneyi bitti!', 'Sink-or-float done!', 'Sinken oder Schwimmen – fertig!'),
    endText: [T('Bir cisme sıvının uyguladığı kaldırma kuvveti F = ρ<sub>sıvı</sub>·g·V<sub>batan</sub>. Cisim tamamen batmışken bu kuvvet ağırlığından (ρ<sub>cisim</sub>·g·V) büyükse cisim yükselir. Bu yüzden karşılaştırılması gereken iki özkütledir.', 'The buoyant force is F = ρ<sub>liquid</sub>·g·V<sub>submerged</sub>. Fully submerged, if it exceeds the weight (ρ<sub>object</sub>·g·V) the object rises – so it all comes down to comparing two densities.', 'Auftrieb F = ρ<sub>Fl</sub>·g·V. Ist er größer als das Gewicht ρ<sub>K</sub>·g·V, steigt der Körper – es kommt auf den Vergleich der Dichten an.')],
  });
})();
