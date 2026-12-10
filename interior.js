/* PhysicsHaven — iç mekânlar: yan görünüş, vektör çizimli odalar ve karakterler */
(function () {
  'use strict';
  const IV = window.IV, U = IV.U, C = IV.C, D = IV.D, L = IV.L, A = IV.ART, F = IV.ART.FURN;
  const VH = 540, FLOOR = 412, WALK = 478, RWID = 1800;

  /* ---------- oda stilleri ---------- */
  const P = (wall1, wall2, trim, floor1, floor2, wood, accent) => ({ wall1, wall2, trim, floor1, floor2, wood, accent });
  IV.ROOM_STYLE = {
    u9_1: { pal: P('#F3E6D3', '#E7D3B8', '#8A5A2B', '#B98B5E', '#A67A50', '#8A5A2B', '#B5651D'), view: 'park', furn: [['shelf', 260], ['skeleton', 520], ['globe', 1240], ['statue', 1420], ['telescope', 1600], ['poster', 900, ['🔭', 'Galileo · 1609']], ['clock', 1100], ['plant', 1700]], boards: [] },
    u9_2: { pal: P('#E3F2E1', '#CFE8CB', '#D93F45', '#C9C4B8', '#BDB7AA', '#7A5530', '#D93F45'), view: 'park', furn: [['swing', 300], ['whiteboard', 560, ['F = m·a', 'f = μ·N', 'ΣF = 0 → v sabit']], ['crates', 1260], ['plant', 1460], ['poster', 1640, ['🛹', 'Eylemsizlik']], ['lamp', 1740]] },
    u9_3: { pal: P('#DCEFF8', '#C3E2F1', '#2F7BD6', '#8EA8B8', '#7E99AA', '#6B4F36', '#2F7BD6'), view: 'sea', furn: [['aquarium', 330], ['anchor', 560], ['lifebuoy', 900], ['barrel', 1230], ['crates', 1380], ['tank', 1600], ['whiteboard', 1760, ['ρ = m / V', 'F = ρ·g·V', 'P = ρ·g·h']]] },
    u9_4: { pal: P('#FFF0DC', '#F8DDBA', '#B5541C', '#C98B4B', '#B97C3F', '#8B5A2B', '#E8760A'), view: 'sunset', furn: [['counter', 380], ['samovar', 380], ['cafe', 1240], ['cafe', 1500], ['plant', 1700], ['poster', 900, ['🫖', 'Q = m·c·ΔT']], ['lamp', 1080]] },
    u10_1: { pal: P('#ECEAF7', '#DCD8F0', '#6A4BD6', '#9CA3AF', '#8E95A1', '#4B5563', '#6A4BD6'), view: 'city', furn: [['car', 340], ['trafficlight', 560], ['desk', 1230], ['whiteboard', 1460, ['v = Δx / Δt', 'a = Δv / Δt', 'x = v₀t + ½at²']], ['cones', 1680]] },
    u10_2: { pal: P('#E3F4E8', '#CDEBD6', '#21985A', '#A3ADB5', '#949EA7', '#4B5563', '#21985A'), view: 'industrial', furn: [['generator', 330], ['panel', 560], ['console', 1250], ['rack', 1450], ['whiteboard', 1640, ['W = F·d', 'P = W / t', 'Eₖ = ½mv²']]] },
    u10_3: { pal: P('#FFF7D6', '#F7E9AE', '#C79A00', '#B0A58E', '#A39881', '#6B4F36', '#C79A00'), view: 'night', furn: [['panel', 300], ['workbench', 520], ['bulbs', 1000], ['console', 1250], ['whiteboard', 1480, ['V = I·R', 'Rₛ = R₁ + R₂', '1/Rₚ = 1/R₁ + 1/R₂']], ['rack', 1700]] },
    u10_4: { pal: P('#DDF1F4', '#C2E5EA', '#0E7490', '#93A8AE', '#859BA1', '#4B5563', '#0E7490'), view: 'city', furn: [['seismo', 330], ['dish', 560], ['desk', 1240], ['rack', 1440], ['whiteboard', 1640, ['v = λ·f', 'T = 1 / f', 'P önce, S sonra']]] },
    u11_1: { pal: P('#FBE6E6', '#F2CFCF', '#D93F45', '#A8A29E', '#9A948F', '#4B5563', '#D93F45'), view: 'park', furn: [['rocket', 330], ['console', 560], ['whiteboard', 1240, ['vx = v₀·cosθ', 'vy = v₀·sinθ − g·t', 'R = v₀²·sin2θ / g']], ['crates', 1460], ['dish', 1680]] },
    u11_2: { pal: P('#EEE8F8', '#DDD2F2', '#7C5CBF', '#8B8F99', '#7E828C', '#4B5563', '#7C5CBF'), view: 'industrial', furn: [['coil', 330], ['hook', 560], ['car', 1250], ['panel', 1460], ['whiteboard', 1660, ['B = μ₀·N·I / ℓ', 'V₁/V₂ = N₁/N₂', 'ε = −ΔΦ/Δt']]] },
    u11_3: { pal: P('#FCE7F1', '#F5D0E2', '#D2468A', '#B9A9B3', '#AC9CA6', '#6B4F36', '#D2468A'), view: 'sunset', furn: [['lensbench', 340], ['prism', 620], ['telescope', 1240], ['whiteboard', 1460, ['1/f = 1/d₀ + 1/dᵢ', 'n₁sinθ₁ = n₂sinθ₂', 'Gelme = yansıma']], ['lamp', 1680]] },
    u12_1: { pal: P('#E6EBF0', '#D3DCE5', '#24364A', '#9CA3AF', '#8E95A1', '#4B5563', '#3B82F6'), view: 'city', furn: [['car', 330], ['cones', 560], ['trafficlight', 740], ['desk', 1240], ['whiteboard', 1460, ['τ = F·d', 'p = m·v', 'F·Δt = Δp']], ['pendulum', 1680]] },
    u12_2: { pal: P('#FCE6F0', '#F4CFE0', '#E05297', '#C9A27A', '#BC956D', '#8B5A2B', '#E05297'), view: 'park', furn: [['workbench', 360], ['pendulum', 620], ['crates', 1250], ['whiteboard', 1470, ['F = k·x', 'E = ½·k·x²', 'Verim = Eₙ / Eₜ']], ['plant', 1700]] },
    u12_3: { pal: P('#E0F4F1', '#C6EAE4', '#0E9384', '#A3B5B2', '#95A8A5', '#4B5563', '#0E9384'), view: 'lab', furn: [['laser', 330], ['prism', 620], ['console', 1250], ['whiteboard', 1460, ['Δx = λ·L / d', 'c = λ·f', 'E = h·f']], ['rack', 1680]] },
    u12_4: { pal: P('#E6E8FA', '#D2D6F4', '#3B4BC8', '#8D90A8', '#80839B', '#4B5563', '#3B4BC8'), view: 'night', furn: [['reactor', 340], ['console', 600], ['shelf', 1240], ['whiteboard', 1460, ['E = h·f', 'Eₖ = h·f − W', 'λ = h / p']], ['globe', 1680]] },
    space: { pal: P('#E5EAF4', '#CBD5E8', '#1F2A4D', '#8D96AC', '#7F889E', '#4B5563', '#3B82F6'), view: 'space', furn: [['rocket', 330], ['console', 560], ['dish', 1250], ['rack', 1450], ['whiteboard', 1650, ['a = (F − m·g) / m', 'G = m·g', 'h = v₀² / 2g']]] },
    lab: { pal: P('#FFF3E2', '#F6E0C2', '#B5651D', '#C9A27A', '#BC956D', '#8B5A2B', '#B5651D'), view: 'lab', furn: [['workbench', 330], ['lensbench', 1250], ['console', 1480], ['shelf', 1700]] },
  };
  const WALL_ITEMS = new Set(['whiteboard', 'poster', 'clock', 'lifebuoy', 'hook', 'bulbs']);

  /* ---------- karakter görünümleri ---------- */
  const LOOK = {
    rehber: { hairStyle: 'bun', top: '#8A5A2B', glasses: 1, acc: 'clipboard' }, hiz: { hat: 'cap', capColor: '#D93F45', top: '#D93F45', bottom: '#1F2937' }, derin: { hat: 'captain', beard: 1, top: '#24364A', hair: '#B0B0B0' },
    kalori: { hat: 'chef', coat: '#FFFFFF', top: '#E8760A' }, watt: { hat: 'helmet', top: '#21985A', acc: 'wrench', beard: 1 }, volt: { hat: 'helmet', top: '#C79A00', acc: 'tablet', hairStyle: 'long' },
    dalga: { coat: '#FFFFFF', top: '#0E7490', glasses: 1, hairStyle: 'curly' }, akim: { hat: 'helmet', top: '#7C5CBF', acc: 'wrench', hairStyle: 'long' }, isik: { coat: '#FFFFFF', top: '#D2468A', hairStyle: 'long', glasses: 1, acc: 'tablet' },
    komiser: { hat: 'police', top: '#24364A', acc: 'clipboard' }, mila: { top: '#E05297', hairStyle: 'bun', glasses: 1, acc: 'wrench' }, kuark: { coat: '#FFFFFF', top: '#3B4BC8', acc: 'tablet', hairStyle: 'short', glasses: 1 },
  };
  IV.charLook = (id) => A.lookFrom(id, LOOK[id] || {});
  const PLAYER_LOOKS = [{ hairStyle: 'short', top: '#E8760A' }, { hairStyle: 'long', top: '#D2468A' }, { hairStyle: 'hijab', hijab: '#0E9384', top: '#2F7BD6' }, { hairStyle: 'curly', top: '#21985A' }, { hairStyle: 'bun', top: '#F4C430' }, { hat: 'space', top: '#E5E7EB', hairStyle: 'short' }, { coat: '#FFFFFF', top: '#6A4BD6', glasses: 1, hairStyle: 'short' }, { hat: 'space', top: '#E5E7EB', hairStyle: 'long' }];
  IV.playerLook = () => { const p = IV.Store.profile() || {}; return A.lookFrom('player' + (p.name || ''), Object.assign({ skin: A.SKINS[(p.avatar || 0) % 5], bottom: '#1F2A44' }, PLAYER_LOOKS[(p.avatar || 0) % 8])); };

  IV.Interior = function (host, cfg) {
    const key = cfg.key, S = IV.ROOM_STYLE[key] || IV.ROOM_STYLE.lab, PAL = S.pal;
    host.innerHTML = `<div class="world interior"><canvas></canvas><div class="wprompt" hidden></div>
      <div class="itop"><button class="btn sm" data-out>🚪 ${IV.t('i_exit')}</button><b>${cfg.icon || ''} ${U.esc(cfg.title)}</b></div>
      <div class="ipad"><button class="btn" data-l aria-label="◀">◀</button><button class="btn" data-r aria-label="▶">▶</button></div><button class="wact" type="button" aria-label="E">E</button></div>`;
    const canvas = host.querySelector('canvas'), g = canvas.getContext('2d'), prompt = host.querySelector('.wprompt'), act = host.querySelector('.wact');
    let Wc = 960, Hc = 540, dpr = 1, sc = 1, VW = 960;
    function resize() { const r = host.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1); Wc = Math.max(320, r.width); Hc = Math.max(300, r.height); canvas.width = Math.round(Wc * dpr); canvas.height = Math.round(Hc * dpr); canvas.style.width = Wc + 'px'; canvas.style.height = Hc + 'px'; sc = Hc / VH; VW = Math.min(RWID, Wc / sc); }
    const ro = new ResizeObserver(resize); ro.observe(host); resize();
    const look = IV.playerLook();
    const pl = { x: 150, face: 1, walk: 0, moving: false };
    let keys = new Set(), running = true, paused = false, raf = 0, last = 0, t = 0, near = null, target = null, hold = { l: 0, r: 0 }, cam = 0, idleT = 3;
    const door = { x: 70 };
    const padsX = cfg.pads.length === 1 ? [880] : cfg.pads.length === 2 ? [780, 1020] : [700, 900, 1100];
    const pads = cfg.pads.map((p, i) => Object.assign({}, p, { x: padsX[i] || 700 + i * 200 }));
    const npcs = (cfg.npcs || []).map((n, i) => { const x = n.host ? 1110 + (cfg.pads.length > 2 ? 120 : 0) : [420, 1380, 1560][i % 3]; return Object.assign({}, n, { x, tx: x, home: x, face: -1, walk: 0, moving: false, say: null, sayT: 0, look: n.look || (n.persona.charId ? IV.charLook(n.persona.charId) : A.lookFrom(L(n.persona.name), n.persona.lookOver)) }); });

    function interact() { if (paused || !near) return; IV.Sfx.play('open'); if (near.type === 'door') cfg.onExit(); else if (near.type === 'pad') cfg.onPad(near.p); else if (near.type === 'npc') { near.n.face = pl.x < near.n.x ? -1 : 1; cfg.onChat(near.n.persona, near.n); } }
    const onKey = (e) => { if (paused) return; const tag = (e.target && e.target.tagName) || ''; if (tag === 'INPUT' || tag === 'TEXTAREA') return; const k = e.key.toLowerCase(); keys.add(k); if (['e', ' ', 'enter', 'arrowup', 'w'].includes(k)) { e.preventDefault(); interact(); } if (k === 'escape') cfg.onExit(); if (['arrowleft', 'arrowright'].includes(k)) e.preventDefault(); };
    const onKeyUp = (e) => keys.delete(e.key.toLowerCase());
    window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKeyUp);
    act.addEventListener('click', () => { IV.Sfx.ensure(); interact(); });
    host.querySelector('[data-out]').addEventListener('click', () => cfg.onExit());
    const hb = (sel, k) => { const b = host.querySelector(sel); b.addEventListener('pointerdown', (e) => { e.preventDefault(); hold[k] = 1; target = null; }); ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, () => (hold[k] = 0))); };
    hb('[data-l]', 'l'); hb('[data-r]', 'r');
    canvas.addEventListener('pointerdown', (e) => {
      IV.Sfx.ensure(); if (paused) return; const r = canvas.getBoundingClientRect(); const offX = VW >= RWID ? (Wc - RWID * sc) / 2 : 0; const x = (e.clientX - r.left - offX) / sc + cam, y = (e.clientY - r.top) / sc;
      const hitN = npcs.find((n) => Math.abs(n.x - x) < 34 && y > WALK - 170 && y < WALK + 10), hitP = pads.find((p) => Math.abs(p.x - x) < 60 && y > WALK - 230 && y < WALK + 10);
      const hit = hitN || hitP; if (hit && near && (near.n === hit || near.p === hit)) { interact(); return; }
      target = hit ? hit.x + (hit.x > pl.x ? -50 : 50) : (x < 110 ? door.x + 20 : x);
    });

    function update(dt) {
      t += dt; let ix = 0;
      if (keys.has('arrowleft') || keys.has('a') || hold.l) ix -= 1; if (keys.has('arrowright') || keys.has('d') || hold.r) ix += 1;
      if (ix) target = null; else if (target != null) { const d = target - pl.x; if (Math.abs(d) < 6) target = null; else ix = Math.sign(d); }
      pl.moving = !!ix; if (ix) { pl.face = ix; pl.walk += dt * 9; pl.x = U.clamp(pl.x + ix * 230 * dt, 60, RWID - 60); if (Math.floor(pl.walk / Math.PI) !== Math.floor((pl.walk - dt * 9) / Math.PI)) IV.Sfx.play('step'); }
      for (const n of npcs) {
        if (!n.still && Math.abs(n.tx - n.x) < 3 && Math.random() < 0.004) n.tx = U.clamp(n.home + U.rand(-160, 160), 200, RWID - 120);
        const d = n.tx - n.x; const talking = near && near.n === n;
        if (!talking && Math.abs(d) > 3) { n.moving = true; n.face = Math.sign(d); n.walk += dt * 7; n.x += Math.sign(d) * 70 * dt; } else { n.moving = false; if (talking) n.face = pl.x < n.x ? -1 : 1; }
        if (n.sayT > 0) n.sayT -= dt;
      }
      idleT -= dt; if (idleT <= 0 && npcs.length) { const n = U.pick(npcs); const lines = n.persona.idle || []; if (lines.length) { n.say = L(U.pick(lines)); n.sayT = 4; } idleT = U.rand(4, 7); }
      near = null; let best = 70;
      if (Math.abs(pl.x - door.x) < best) { best = Math.abs(pl.x - door.x); near = { type: 'door' }; }
      for (const p of pads) { const d = Math.abs(pl.x - p.x); if (d < Math.max(best, 70)) { best = d; near = { type: 'pad', p }; } }
      for (const n of npcs) { const d = Math.abs(pl.x - n.x); if (d < Math.min(best, 60)) { best = d; near = { type: 'npc', n }; } }
      if (near) { const lbl = near.type === 'door' ? IV.t('i_exit') : near.type === 'pad' ? near.p.label : L(near.n.persona.name); const verb = near.type === 'door' ? '' : near.type === 'pad' ? IV.t('i_use') : IV.t('i_chat'); prompt.hidden = false; prompt.innerHTML = `<kbd>E</kbd> ${U.esc(verb)} <b>${U.esc(lbl)}</b>`; } else prompt.hidden = true;
      const want = U.clamp(pl.x - VW / 2, 0, Math.max(0, RWID - VW)); cam += (want - cam) * Math.min(1, dt * 5);
    }

    function drawRoom() {
      // duvar
      g.fillStyle = A.lin(g, 0, 0, 0, FLOOR, [[0, PAL.wall2], [0.35, PAL.wall1], [1, PAL.wall1]]); g.fillRect(cam - 10, 0, VW + 20, FLOOR);
      // tavan ve kirişler
      g.fillStyle = A.shade(PAL.wall2, -0.15); g.fillRect(cam - 10, 0, VW + 20, 26); g.fillStyle = A.shade(PAL.wall2, -0.3); g.fillRect(cam - 10, 26, VW + 20, 4);
      // pencereler
      for (let wx = 160; wx < RWID; wx += 520) { if (wx > cam + VW + 200 || wx < cam - 260) continue; const x = wx + 120, y = 70, w = 170, h = 170; g.fillStyle = A.shade(PAL.trim, -0.1); D.rrect(g, x - 10, y - 10, w + 20, h + 26, 8); g.fill(); A.view(g, S.view, x, y, w, h, t, x - cam); g.strokeStyle = A.shade(PAL.trim, -0.1); g.lineWidth = 6; g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w / 2, y + h); g.moveTo(x, y + h / 2); g.lineTo(x + w, y + h / 2); g.stroke(); g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 50, y); g.lineTo(x, y + 60); g.fill(); g.fillStyle = A.shade(PAL.trim, 0.1); g.fillRect(x - 16, y + h + 8, w + 32, 8);
        // pencereden gelen ışık
        g.fillStyle = A.lin(g, 0, y, 0, FLOOR + 80, [[0, 'rgba(255,250,230,.16)'], [1, 'rgba(255,250,230,0)']]); g.beginPath(); g.moveTo(x, y + h); g.lineTo(x + w, y + h); g.lineTo(x + w + 90, FLOOR + 90); g.lineTo(x + 50, FLOOR + 90); g.fill(); }
      // lambri
      g.fillStyle = A.shade(PAL.wall1, -0.08); g.fillRect(cam - 10, FLOOR - 120, VW + 20, 120); g.fillStyle = PAL.trim; g.fillRect(cam - 10, FLOOR - 124, VW + 20, 6); g.fillStyle = A.shade(PAL.wall1, -0.14);
      for (let x = Math.floor(cam / 90) * 90; x < cam + VW + 90; x += 90) { D.rrect(g, x + 10, FLOOR - 108, 70, 90, 6); g.fill(); }
      g.fillStyle = A.shade(PAL.trim, -0.2); g.fillRect(cam - 10, FLOOR - 10, VW + 20, 10);
      // zemin (perspektif tahta)
      g.fillStyle = A.lin(g, 0, FLOOR, 0, VH, [[0, PAL.floor2], [1, PAL.floor1]]); g.fillRect(cam - 10, FLOOR, VW + 20, VH - FLOOR);
      g.strokeStyle = A.alpha('#000000', 0.08); g.lineWidth = 1; for (let k = 1; k < 6; k++) { const y = FLOOR + (VH - FLOOR) * Math.pow(k / 6, 1.4); g.beginPath(); g.moveTo(cam - 10, y); g.lineTo(cam + VW + 10, y); g.stroke(); }
      const vx = cam + VW / 2; for (let x = Math.floor((cam - 600) / 80) * 80; x < cam + VW + 600; x += 80) { g.beginPath(); g.moveTo(vx + (x - vx) * 0.6, FLOOR); g.lineTo(vx + (x - vx) * 1.6, VH); g.stroke(); }
      // tavan lambaları
      for (let lx = 300; lx < RWID; lx += 400) { if (lx < cam - 200 || lx > cam + VW + 200) continue; g.fillStyle = '#3A4650'; g.fillRect(lx - 1, 26, 2, 30); g.fillStyle = A.shade(PAL.accent, -0.1); g.beginPath(); g.moveTo(lx - 26, 70); g.lineTo(lx + 26, 70); g.lineTo(lx + 12, 54); g.lineTo(lx - 12, 54); g.fill(); g.fillStyle = A.lin(g, 0, 70, 0, FLOOR + 60, [[0, 'rgba(255,240,200,.28)'], [1, 'rgba(255,240,200,0)']]); g.beginPath(); g.moveTo(lx - 22, 70); g.lineTo(lx + 22, 70); g.lineTo(lx + 150, FLOOR + 60); g.lineTo(lx - 150, FLOOR + 60); g.fill(); }
      // kapı
      const dx = door.x; g.fillStyle = A.shade(PAL.trim, -0.15); D.rrect(g, dx - 48, FLOOR - 220, 96, 222, 6); g.fill(); g.fillStyle = A.shade(PAL.wood, 0.05); D.rrect(g, dx - 40, FLOOR - 212, 80, 212, 4); g.fill(); g.fillStyle = A.shade(PAL.wood, -0.15); D.rrect(g, dx - 32, FLOOR - 200, 64, 80, 4); g.fill(); D.rrect(g, dx - 32, FLOOR - 110, 64, 96, 4); g.fill(); g.fillStyle = '#F4C430'; g.beginPath(); g.arc(dx + 26, FLOOR - 104, 5, 0, 7); g.fill(); g.fillStyle = '#21985A'; D.rrect(g, dx - 30, FLOOR - 250, 60, 22, 4); g.fill(); D.text(g, 'EXIT 🚪', dx, FLOOR - 239, { size: 11, weight: 700, color: '#fff', align: 'center' });
      // tabela
      const sx = 880; if (sx > cam - 300 && sx < cam + VW + 300) { g.fillStyle = PAL.trim; D.rrect(g, sx - 190, 40, 380, 56, 14); g.fill(); g.fillStyle = 'rgba(255,255,255,.15)'; D.rrect(g, sx - 184, 44, 372, 20, 10); g.fill(); D.text(g, `${cfg.icon || ''} ${cfg.title}`, sx, 69, { size: 24, weight: 700, align: 'center', color: '#fff', font: 'display' }); }
      // mobilyalar
      for (const [type, x, extra] of S.furn) { if (x < cam - 300 || x > cam + VW + 300 || !F[type]) continue; g.save(); try { F[type](g, x, FLOOR + (WALL_ITEMS.has(type) ? 0 : 18), PAL, t, extra); } catch (err) { /* çizim hatası */ } g.restore(); }
    }
    function drawPad(p) {
      const x = p.x, y = WALK - 6, on = near && near.p === p, col = p.color || C.teal;
      g.fillStyle = '#2B3442'; g.beginPath(); g.ellipse(x, y, 52, 12, 0, 0, 7); g.fill(); g.fillStyle = '#3B4656'; D.rrect(g, x - 16, y - 70, 32, 66, 6); g.fill();
      g.fillStyle = A.alpha(col, on ? 0.5 : 0.3); g.beginPath(); g.ellipse(x, y - 2, 46, 9, 0, 0, 7); g.fill();
      const hy = y - 285 + Math.sin(t * 2 + x) * 4; A.glow(g, x, hy + 60, 110, col, on ? 0.45 : 0.25);
      g.fillStyle = A.lin(g, 0, y - 70, 0, hy, [[0, A.alpha(col, 0.35)], [1, A.alpha(col, 0)]]); g.beginPath(); g.moveTo(x - 16, y - 70); g.lineTo(x + 16, y - 70); g.lineTo(x + 70, hy + 110); g.lineTo(x - 70, hy + 110); g.fill();
      g.fillStyle = A.alpha('#0B1220', 0.78); D.rrect(g, x - 80, hy, 160, 118, 14); g.fill(); g.strokeStyle = A.alpha(col, 0.95); g.lineWidth = on ? 3 : 2; g.stroke();
      g.strokeStyle = A.alpha(col, 0.25); g.lineWidth = 1; for (let k = 1; k < 6; k++) { g.beginPath(); g.moveTo(x - 76, hy + k * 20); g.lineTo(x + 76, hy + k * 20); g.stroke(); }
      D.text(g, p.icon, x, hy + 40, { size: 38, align: 'center' });
      const lines = D.wrap(g, p.label, 146, 13, 700); lines.slice(0, 2).forEach((l, i) => D.text(g, l, x, hy + 78 + i * 15, { size: 13, weight: 700, align: 'center', color: '#fff' }));
      if (p.stars != null) D.text(g, '★★★'.slice(0, p.stars) + '☆☆☆'.slice(0, 3 - p.stars), x, hy + 108, { size: 13, align: 'center', color: '#FCD34D', weight: 700 });
      if (p.badge) { g.fillStyle = col; D.rrect(g, x + 50, hy - 12, 40, 24, 12); g.fill(); D.text(g, p.badge, x + 70, hy, { size: 13, align: 'center', color: '#fff', weight: 700 }); }
      if (on) D.text(g, `▼ E`, x, hy - 20 + Math.sin(t * 6) * 3, { size: 14, weight: 700, align: 'center', color: col });
    }
    function bubble(x, y, text) { g.font = `600 13px ${IV.FONT.body}`; const lines = D.wrap(g, text, 220, 13, 600); const w = Math.min(236, Math.max(...lines.map((l) => g.measureText(l).width)) + 20), h = lines.length * 17 + 14; const bx = U.clamp(x - w / 2, cam + 6, cam + VW - w - 6), by = y - h; g.fillStyle = 'rgba(0,0,0,.12)'; D.rrect(g, bx + 3, by + 4, w, h, 12); g.fill(); g.fillStyle = '#fff'; D.rrect(g, bx, by, w, h, 12); g.fill(); g.beginPath(); g.moveTo(x - 8, by + h); g.lineTo(x, by + h + 10); g.lineTo(x + 8, by + h); g.fill(); lines.forEach((l, i) => D.text(g, l, bx + 10, by + 16 + i * 17, { size: 13, weight: 600 })); }
    function draw() {
      const offX = VW >= RWID ? (Wc - RWID * sc) / 2 : 0; g.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * (offX - cam * sc), 0); if (offX) { g.save(); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#1D2B36'; g.fillRect(0, 0, Wc, Hc); g.restore(); }
      drawRoom(); pads.forEach(drawPad);
      const people = npcs.map((n) => ({ x: n.x, f: () => { if (n.persona.robot) A.robot(g, n.x, WALK, { t }); else A.person(g, n.x, WALK, n.look, { t, face: n.face, walk: n.walk, moving: n.moving, talk: n.sayT > 0 || (near && near.n === n), s: n.persona.small ? 0.85 : 1 }); const tag = L(n.persona.name); if ((near && near.n === n) || n.host) { g.font = `700 12px ${IV.FONT.body}`; const w = g.measureText(tag).width + 16; g.fillStyle = n.host ? (n.persona.color || C.teal) : 'rgba(29,43,54,.75)'; D.rrect(g, n.x - w / 2, WALK - 196, w, 20, 10); g.fill(); D.text(g, tag, n.x, WALK - 186, { size: 12, weight: 700, align: 'center', color: '#fff' }); } if (near && near.n === n) D.text(g, '💬', n.x + 28, WALK - 168, { size: 18, align: 'center' }); } }));
      people.push({ x: pl.x, f: () => A.person(g, pl.x, WALK + 4, look, { t, face: pl.face, walk: pl.walk, moving: pl.moving }) });
      people.sort((a, b) => a.x - b.x).forEach((p) => p.f());
      for (const n of npcs) if (n.sayT > 0 && n.say) { g.globalAlpha = Math.min(1, n.sayT); bubble(n.x, WALK - 204, n.say); g.globalAlpha = 1; }
      // vinyet
      g.setTransform(dpr, 0, 0, dpr, 0, 0); const vg = g.createRadialGradient(Wc / 2, Hc * 0.55, Hc * 0.4, Wc / 2, Hc * 0.55, Hc * 1.1); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(20,20,40,.28)'); g.fillStyle = vg; g.fillRect(0, 0, Wc, Hc);
    }
    function frame(ts) { if (!running) return; const dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; if (!paused) update(dt); draw(); raf = requestAnimationFrame(frame); }
    raf = requestAnimationFrame(frame);
    return {
      pause() { paused = true; keys.clear(); hold = { l: 0, r: 0 }; target = null; },
      resume() { paused = false; last = 0; },
      destroy() { running = false; cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKeyUp); },
    };
  };
})();
