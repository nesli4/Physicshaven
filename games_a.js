/* PhysicsHaven — fizik oyunları A: Rüzgârlı Kargo, Mercan Mağarası, Çay Ocağı Telaşı, İtfaiye Pompası, Karanlık Sokaklar, Dalga Sörfü, Mancınık Kuşatması */
(function () {
  'use strict';
  const IV = window.IV, U = IV.U, C = IV.C, D = IV.D, L = IV.L, G = IV.G;
  const f = (v, d = 2) => U.fmt(v, d);
  const T = (tr, en, de) => [tr, en, de];

  /* ---------- saf fizik fonksiyonları (testlerde de kullanılır) ---------- */
  IV.PHYS = {
    mixTemp(liq, ice) { let M = 0, MT = 0; liq.forEach(([m, t]) => { M += m; MT += m * t; }); const Tf = (MT - 80 * ice) / (M + ice); return M + ice === 0 ? null : Tf < 0 ? 0 : Tf; },
    subAccel(rho, V, m) { return G * (rho * V - m) / m; },
    pumpTime(m, h, P) { return m * G * h / P; },
    series: (rs) => rs.reduce((a, b) => a + b, 0),
    parallel: (rs) => (rs.length ? 1 / rs.reduce((a, b) => a + 1 / b, 0) : Infinity),
    period: (lam, v) => lam / v,
    range(v, deg, h = 0) { const a = deg * Math.PI / 180, vx = v * Math.cos(a), vy = v * Math.sin(a); const t = (vy + Math.sqrt(vy * vy + 2 * G * h)) / G; return vx * t; },
    magnetB: (N, I, l) => 4 * Math.PI * 1e-7 * N * I / l,
    lensDi: (fo, d0) => 1 / (1 / fo - 1 / d0),
    springH: (k, x, m, eta = 1) => eta * 0.5 * k * x * x / (m * G),
    fringe: (nm, L, dmm) => nm * 1e-9 * L / (dmm * 1e-3) * 1000,
    photonEV: (nm) => 1240 / nm,
  };
  const P = IV.PHYS;

  /* ---------- ortak yardımcılar ---------- */
  const H = (IV.GH = {
    timer(g, tl, total, x = 330, y = 12, w = 300) { D.panel(g, x, y, w, 26, { r: 13 }); const fr = U.clamp(tl / total, 0, 1); g.fillStyle = fr > 0.4 ? C.green : fr > 0.2 ? C.orange : C.red; D.rrect(g, x + 4, y + 4, (w - 8) * fr, 18, 9); g.fill(); D.text(g, `⏱ ${Math.ceil(tl)} s`, x + w / 2, y + 13, { size: 13, weight: 700, align: 'center', font: 'mono', stroke: 3 }); },
    hearts(g, n, max, x, y) { for (let i = 0; i < max; i++) D.text(g, i < n ? '❤️' : '🤍', x + i * 24, y, { size: 18 }); },
    hold(api, host, label, down, up, key) { const b = U.el('button', { class: 'btn hold', type: 'button' }, label); const dn = (e) => { e.preventDefault(); IV.Sfx.ensure(); down(); }; b.addEventListener('pointerdown', dn); ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, () => up && up())); (host || api.controls).appendChild(b); if (key) b.dataset.hold = key; return b; },
    end(api, perf, title, lines, review) { api.feedback({ good: perf >= 0.45, title, body: lines.map((l) => `<p>${l}</p>`).join(''), btn: IV.t('continue'), onNext: () => api.finish(perf, { review: review || [] }) }); },
    chip(g, text, x, y, color = C.ink, bg = 'rgba(255,255,255,.92)') { g.font = `700 13px ${IV.FONT.body}`; const w = g.measureText(text).width + 16; D.panel(g, x - w / 2, y - 12, w, 24, { r: 12, fill: bg, flat: true }); D.text(g, text, x, y, { size: 13, weight: 700, color, align: 'center' }); },
  });
  IV.EXP = IV.EXP || {};
  const X = IV.EXP;

  /* ================= 1) RÜZGÂRLI KARGO (vektörler) ================= */
  X.vector = {
    canvas: true,
    howto: [T('Dronu <kbd>←</kbd> <kbd>→</kbd> ile döndür ya da gitmek istediğin yere dokun. Dron hep aynı hızla ileri uçar.', 'Turn the drone with <kbd>←</kbd> <kbd>→</kbd> or tap where you want to head. It always flies forward at the same speed.', 'Drehe die Drohne mit <kbd>←</kbd> <kbd>→</kbd> oder tippe auf das Ziel. Sie fliegt immer gleich schnell vorwärts.'), T('Rüzgâr da dronu iter: yere göre hız = dronun hızı + rüzgâr (vektörel toplam). Rüzgâra karşı biraz yönelmen gerekir!', 'Wind pushes too: ground velocity = drone velocity + wind (vector sum). Aim a little into the wind!', 'Auch der Wind schiebt: Geschwindigkeit über Grund = Drohne + Wind (Vektorsumme). Halte etwas gegen den Wind!'), T('80 saniyede olabildiğince çok paketi parlayan eve götür. Fırtına bulutlarından kaç!', 'Deliver as many packages as you can in 80 s. Avoid storm clouds!', 'Liefere in 80 s so viele Pakete wie möglich. Meide Gewitterwolken!')],
    create(api) {
      const S = 3, PX = 40, TOT = 80; let tl = TOT, t = 0, del = 0, qsum = 0, dtime = 0, stun = 0, rot = 0;
      const dr = { x: 480, y: 300, h: 0 }; let wind = { x: 0, y: 0 }; const houses = []; let tgt = 0;
      for (let i = 0; i < 9; i++) { let x, y, ok; do { x = U.rand(90, 870); y = U.rand(110, 470); ok = houses.every((h) => Math.hypot(h.x - x, h.y - y) > 130); } while (!ok); houses.push({ x, y }); }
      const clouds = [{ x: 200, y: 200, vx: 30, vy: 12 }, { x: 700, y: 380, vx: -25, vy: -18 }];
      function newTarget() { let i; do { i = U.randInt(0, houses.length - 1); } while (Math.hypot(houses[i].x - dr.x, houses[i].y - dr.y) < 260); tgt = i; dtime = 0; const m = U.rand(0.8, 2.3), a = U.rand(0, Math.PI * 2); wind = { x: m * Math.cos(a), y: m * Math.sin(a) }; }
      newTarget();
      const row = api.row(); H.hold(api, row, '⟲', () => (rot = 1), () => (rot = 0)); H.hold(api, row, '⟳', () => (rot = -1), () => (rot = 0));
      return {
        onPointerDown(p) { dr.h = Math.atan2(-(p.y - dr.y), p.x - dr.x); },
        update(dt) {
          t += dt; tl -= dt; dtime += dt; if (tl <= 0) { tl = 0; return finish(); }
          const k = api.keys; let r = rot; if (k.has('ArrowLeft') || k.has('a')) r = 1; if (k.has('ArrowRight') || k.has('d')) r = -1; dr.h += r * 2.4 * dt;
          let vx = S * Math.cos(dr.h) + wind.x, vy = S * Math.sin(dr.h) + wind.y; if (stun > 0) { stun -= dt; vx = wind.x * 2; vy = wind.y * 2; }
          dr.x = U.clamp(dr.x + vx * PX * dt, 20, 940); dr.y = U.clamp(dr.y - vy * PX * dt, 60, 520);
          for (const c of clouds) { c.x += c.vx * dt; c.y += c.vy * dt; if (c.x < 80 || c.x > 880) c.vx *= -1; if (c.y < 120 || c.y > 470) c.vy *= -1; if (stun <= 0 && Math.hypot(c.x - dr.x, c.y - dr.y) < 55) { stun = 1.2; api.miss(dr.x, dr.y - 30, '⛈️'); api.addScore(-15); } }
          const hh = houses[tgt]; if (Math.hypot(hh.x - dr.x, hh.y - dr.y) < 30) { const q = 0.5 + 0.5 * U.clamp(1 - dtime / 18, 0, 1); del++; qsum += q; api.hit(Math.round(100 * q), hh.x, hh.y - 30, '📦'); newTarget(); }
        },
        draw(g) {
          D.sky(g, 960, 540, '#BFE7B4', '#9FD69A'); g.fillStyle = '#D9D2C3'; g.fillRect(0, 290, 960, 26); g.fillRect(470, 0, 26, 540);
          houses.forEach((h, i) => { if (i === tgt) { g.strokeStyle = C.orange; g.lineWidth = 4; g.beginPath(); g.arc(h.x, h.y, 30 + Math.sin(t * 5) * 3, 0, 7); g.stroke(); } D.text(g, i === tgt ? '🏡' : '🏠', h.x, h.y, { size: 34, align: 'center' }); if (i === tgt) D.text(g, '📦', h.x, h.y - 40 + Math.sin(t * 4) * 4, { size: 20, align: 'center' }); });
          clouds.forEach((c) => { g.fillStyle = 'rgba(70,80,110,.55)'; [[0, 0, 40], [30, -10, 30], [-30, 6, 30]].forEach(([a, b, r]) => { g.beginPath(); g.arc(c.x + a, c.y + b, r, 0, 7); g.fill(); }); D.text(g, '⚡', c.x, c.y + 10, { size: 22, align: 'center' }); });
          g.save(); g.translate(dr.x, dr.y); g.rotate(-dr.h); g.fillStyle = C.teal; D.rrect(g, -14, -10, 28, 20, 6); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(18, 0); g.lineTo(10, -6); g.lineTo(10, 6); g.fill(); g.strokeStyle = '#24364A'; g.lineWidth = 2; [[-14, -12], [14, -12], [-14, 12], [14, 12]].forEach(([a, b]) => { g.beginPath(); g.ellipse(a, b, 9, 3, t * 20, 0, 7); g.stroke(); }); g.restore();
          // vektör üçgeni
          const ox = 90, oy = 450, s = 22; D.panel(g, 14, 360, 210, 170, { r: 12 }); D.text(g, IV.L(T('HIZ VEKTÖRLERİ', 'VELOCITY VECTORS', 'GESCHWINDIGKEITEN')), 26, 376, { size: 11, color: C.dim, font: 'mono', weight: 700 });
          const ax = S * Math.cos(dr.h) * s, ay = -S * Math.sin(dr.h) * s, wx = wind.x * s, wy = -wind.y * s;
          D.arrow(g, ox + 30, oy, ox + 30 + ax, oy + ay, C.violet, 3, 9); D.arrow(g, ox + 30 + ax, oy + ay, ox + 30 + ax + wx, oy + ay + wy, C.blue, 3, 9); D.arrow(g, ox + 30, oy, ox + 30 + ax + wx, oy + ay + wy, C.green, 3, 10);
          D.text(g, `■ ${IV.L(T('dron', 'drone', 'Drohne'))} ${f(S, 1)}`, 26, 512, { size: 11, color: C.violet, weight: 700 }); D.text(g, `■ ${IV.L(T('rüzgâr', 'wind', 'Wind'))} ${f(Math.hypot(wind.x, wind.y), 1)}`, 100, 512, { size: 11, color: C.blue, weight: 700 });
          D.text(g, `■ ${IV.L(T('bileşke', 'resultant', 'resultierend'))} ${f(Math.hypot(S * Math.cos(dr.h) + wind.x, S * Math.sin(dr.h) + wind.y), 1)} br/s`, 26, 526, { size: 11, color: C.green, weight: 700 });
          H.timer(g, tl, TOT); H.chip(g, `📦 ${del}`, 690, 25);
        },
      };
      function finish() { H.end(api, U.clamp(qsum / 6, 0, 1), IV.L(T(`${del} paket teslim edildi!`, `${del} packages delivered!`, `${del} Pakete geliefert!`)), [IV.L(T('Yere göre hız, dronun kendi hızı ile rüzgâr hızının <b>vektörel toplamıdır</b> (uç uca ekleme). Rüzgâr yandan eserse dron yan yan gider; bu yüzden biraz rüzgâra doğru yönelmek gerekir.', 'Ground velocity is the <b>vector sum</b> of the drone’s velocity and the wind (tip to tail). A crosswind makes the drone crab sideways, so you must aim into the wind.', 'Die Geschwindigkeit über Grund ist die <b>Vektorsumme</b> aus Drohnen- und Windgeschwindigkeit. Bei Seitenwind muss man gegen den Wind halten.'))]); }
    },
  };

  /* ================= 2) MERCAN MAĞARASI (özkütle, kaldırma kuvveti) ================= */
  const ZONES = [{ n: T('Tatlı su', 'Fresh water', 'Süßwasser'), rho: 1000, c1: '#7CC8EE', c2: '#2F86C0' }, { n: T('Deniz suyu', 'Sea water', 'Meerwasser'), rho: 1025, c1: '#4FA9D8', c2: '#1E5E99' }, { n: T('Tuz gölü', 'Salt lake', 'Salzsee'), rho: 1200, c1: '#8BD3C7', c2: '#2E8B83' }];
  X.ballast = {
    canvas: true,
    howto: [T('Denizaltı mağarada kendiliğinden ilerler. <kbd>↓</kbd> basılı: balast tankına su al (ağırlaş). <kbd>↑</kbd> basılı: suyu boşalt (hafifle).', 'The sub moves forward by itself. Hold <kbd>↓</kbd>: take water into the ballast tank (heavier). Hold <kbd>↑</kbd>: blow it out (lighter).', 'Das U-Boot fährt von selbst. <kbd>↓</kbd> halten: Ballastwasser rein (schwerer). <kbd>↑</kbd> halten: Wasser raus (leichter).'), T('Ortalama özkütle sıvınınkinden büyükse batar, küçükse yükselir, eşitse askıda kalır. Bölge değişince sıvının özkütlesi de değişir!', 'If the average density is greater than the fluid’s it sinks, smaller it rises, equal it hovers. The fluid changes between zones!', 'Ist die mittlere Dichte größer als die der Flüssigkeit, sinkt es; kleiner: steigt; gleich: schwebt. Die Flüssigkeit wechselt!'), T('İncileri topla, duvarlara çarpma. 3 canın var.', 'Collect pearls, don’t hit the walls. You have 3 lives.', 'Sammle Perlen, berühre keine Wände. 3 Leben.')],
    create(api) {
      const V = 2, m0 = 1500, PXM = 30, TOT = 70; let mb = 500, vy = 0, sy = 270, s = 0, tl = TOT, lives = 3, inv = 0, got = 0, seen = 0, up = 0, dn = 0, zoneShown = -1, banner = 0; const pearls = [], bubbles = [];
      const c = (x) => 270 + 85 * Math.sin(x / 260) + 45 * Math.sin(x / 97 + 1), hw = (x) => Math.max(88, 128 - 32 * Math.sin(x / 400));
      const zoneAt = (x) => ZONES[Math.floor(x / 1800) % 3];
      for (let x = 600; x < 100 * TOT + 1200; x += U.rand(120, 190)) pearls.push({ x, y: c(x) + U.rand(-40, 40), got: false });
      const row = api.row(); H.hold(api, row, '▲ ' + IV.L(T('Boşalt', 'Blow', 'Ausblasen')), () => (up = 1), () => (up = 0)); H.hold(api, row, '▼ ' + IV.L(T('Su al', 'Flood', 'Fluten')), () => (dn = 1), () => (dn = 0));
      return {
        update(dt) {
          tl -= dt; if (tl <= 0) { tl = 0; return finish(); }
          s += 100 * dt; const wx = s + 220, z = zoneAt(wx); const zi = ZONES.indexOf(z); if (zi !== zoneShown) { zoneShown = zi; banner = 3; if (s > 10) IV.Sfx.play('open'); } banner -= dt;
          const k = api.keys; if (k.has('ArrowUp') || k.has('w') || up) mb -= 260 * dt; if (k.has('ArrowDown') || k.has('s') || dn) mb += 260 * dt; mb = U.clamp(mb, 0, 1200);
          const m = m0 + mb, a = P.subAccel(z.rho, V, m); vy += (a - 1.4 * vy) * dt; sy -= vy * PXM * dt;
          if (inv > 0) inv -= dt; const top = c(wx) - hw(wx), bot = c(wx) + hw(wx);
          if (inv <= 0 && (sy - 18 < top || sy + 18 > bot)) { lives--; inv = 1.6; vy = 0; sy = c(wx); api.miss(220, sy - 40, '💥'); api.sfx('crash'); if (lives <= 0) return finish(); }
          sy = U.clamp(sy, top + 4, bot - 4);
          for (const p of pearls) { const px = p.x - s; if (!p.counted && px < 200) { p.counted = true; seen++; } if (!p.got && Math.abs(px - 220) < 26 && Math.abs(p.y - sy) < 26) { p.got = true; got++; api.hit(60, 220, sy - 30, '🦪'); } }
          if (Math.random() < 0.4) bubbles.push({ x: 190, y: sy, life: 1.5 }); for (const b of bubbles) { b.x -= 100 * dt; b.y -= 30 * dt; b.life -= dt; } while (bubbles.length && bubbles[0].life <= 0) bubbles.shift();
        },
        draw(g) {
          const wx = s + 220, z = zoneAt(wx); D.sky(g, 960, 540, z.c1, z.c2);
          // mağara kayaları
          g.fillStyle = '#5B4A3A'; g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= 960; x += 12) g.lineTo(x, c(s + x) - hw(s + x)); g.lineTo(960, 0); g.fill();
          g.beginPath(); g.moveTo(0, 540); for (let x = 0; x <= 960; x += 12) g.lineTo(x, c(s + x) + hw(s + x)); g.lineTo(960, 540); g.fill();
          g.fillStyle = '#7A6450'; for (let x = -((s * 0.5) % 80); x < 960; x += 80) { g.beginPath(); g.arc(x, c(s + x) + hw(s + x) + 10, 14, 0, 7); g.fill(); }
          for (let x = -(s % 140); x < 960; x += 140) D.text(g, ['🪸', '🌿', '🐚'][Math.abs(Math.floor((x + s) / 140)) % 3], x + 30, c(s + x + 30) + hw(s + x + 30) - 8, { size: 22, align: 'center' });
          for (const p of pearls) { const px = p.x - s; if (px > -20 && px < 980 && !p.got) D.text(g, '⚪', px, p.y, { size: 18, align: 'center' }); }
          for (const b of bubbles) { g.strokeStyle = `rgba(255,255,255,${b.life / 1.5})`; g.beginPath(); g.arc(b.x, b.y, 3, 0, 7); g.stroke(); }
          g.save(); g.translate(220, sy); if (inv > 0 && Math.floor(inv * 10) % 2) g.globalAlpha = 0.4; g.fillStyle = '#F4C430'; D.rrect(g, -38, -16, 76, 32, 16); g.fill(); g.fillStyle = '#E0A800'; g.fillRect(-8, -26, 20, 12); g.fillStyle = '#9FE7FF'; [-18, 0, 18].forEach((x) => { g.beginPath(); g.arc(x, -2, 6, 0, 7); g.fill(); }); g.fillStyle = '#2F7BD6'; D.rrect(g, -26, 8, 52 * mb / 1200, 5, 2); g.fill(); g.restore();
          // gösterge
          const dens = (m0 + mb) / V; D.panel(g, 620, 50, 326, 92, { r: 12 });
          D.text(g, `${IV.L(z.n)}: ρ = ${f(z.rho, 0)} kg/m³`, 636, 70, { size: 14, weight: 700 });
          D.text(g, `${IV.L(T('Denizaltı ort. özkütle', 'Sub average density', 'Mittl. Dichte U-Boot'))}: ${f(dens, 0)}`, 636, 92, { size: 13, color: C.dim });
          const st = Math.abs(dens - z.rho) < 6 ? ['≈ ' + IV.L(T('askıda', 'hovering', 'schwebt')), C.green] : dens > z.rho ? ['↓ ' + IV.L(T('batıyor', 'sinking', 'sinkt')), C.red] : ['↑ ' + IV.L(T('yükseliyor', 'rising', 'steigt')), C.blue];
          D.text(g, `${IV.L(T('Balast', 'Ballast', 'Ballast'))} ${f(mb, 0)} kg · ${st[0]}`, 636, 116, { size: 14, weight: 700, color: st[1] });
          H.timer(g, tl, TOT); H.hearts(g, lives, 3, 22, 26); H.chip(g, `🦪 ${got}`, 200, 25);
          if (banner > 0) { g.globalAlpha = Math.min(1, banner); H.chip(g, `${IV.L(z.n)} · ρ = ${f(z.rho, 0)} kg/m³`, 480, 80, C.navy, '#FFF6D6'); g.globalAlpha = 1; }
        },
      };
      function finish() { const perf = 0.75 * (got / Math.max(1, seen)) + 0.25 * lives / 3; H.end(api, U.clamp(perf, 0, 1), IV.L(T(`${got} inci toplandı`, `${got} pearls collected`, `${got} Perlen gesammelt`)), [IV.L(T('Askıda kalmak için ortalama özkütle = sıvının özkütlesi olmalı: m<sub>toplam</sub> = ρ·V. Bu denizaltı (V = 2 m³, 1500 kg) için gereken balast: tatlı suda 500 kg, deniz suyunda 550 kg, tuz gölünde 900 kg.', 'To hover, average density must equal the fluid’s: m<sub>total</sub> = ρ·V. For this sub (V = 2 m³, 1500 kg): 500 kg ballast in fresh water, 550 kg in sea water, 900 kg in the salt lake.', 'Zum Schweben muss die mittlere Dichte gleich der Flüssigkeit sein: m = ρ·V. Für dieses U-Boot (V = 2 m³, 1500 kg): 500 kg Ballast im Süßwasser, 550 kg im Meer, 900 kg im Salzsee.'))]); }
    },
  };

  /* ================= 3) ÇAY OCAĞI TELAŞI (ısı alışverişi) ================= */
  X.tea = {
    canvas: true,
    howto: [T('Müşteriler sıcaklık ve miktar ister. Basılı tut: <kbd>Q</kbd> sıcak çay (95 °C), <kbd>W</kbd> soğuk su (15 °C), <kbd>E</kbd> limonata (25 °C). <kbd>R</kbd> buz küpü ekler (10 g, 0 °C).', 'Customers want a temperature and amount. Hold <kbd>Q</kbd> hot tea (95 °C), <kbd>W</kbd> cold water (15 °C), <kbd>E</kbd> lemonade (25 °C). <kbd>R</kbd> adds an ice cube (10 g, 0 °C).', 'Gäste wollen Temperatur und Menge. Halte <kbd>Q</kbd> heißer Tee (95 °C), <kbd>W</kbd> kaltes Wasser (15 °C), <kbd>E</kbd> Limonade (25 °C). <kbd>R</kbd> Eiswürfel (10 g, 0 °C).'), T('<kbd>Space</kbd> servis, <kbd>X</kbd> bardağı boşalt. Çaya limonata, limonataya çay karışmasın!', '<kbd>Space</kbd> serves, <kbd>X</kbd> empties the glass. Don’t mix tea and lemonade!', '<kbd>Leertaste</kbd> serviert, <kbd>X</kbd> leert das Glas. Tee und Limonade nicht mischen!'), T('Karışım sıcaklığı: alınan ısı = verilen ısı. Suyun c = 1 cal/g·°C; buz erirken 80 cal/g çeker.', 'Mix temperature: heat gained = heat lost. Water c = 1 cal/g·°C; melting ice absorbs 80 cal/g.', 'Mischtemperatur: aufgenommen = abgegeben. Wasser c = 1 cal/g·°C; Eis braucht 80 cal/g zum Schmelzen.')],
    create(api) {
      const TOT = 95, CAP = 320, RATE = 55; let tl = TOT, gl = { hot: 0, cold: 0, lem: 0, ice: 0 }, queue = [], served = 0, accSum = 0, spawn = 1, total = 0, pour = { hot: 0, cold: 0, lem: 0 }, mood = null; const review = [];
      const mass = () => gl.hot + gl.cold + gl.lem + gl.ice;
      const temp = () => P.mixTemp([[gl.hot, 95], [gl.cold, 15], [gl.lem, 25]], gl.ice);
      const faces = ['👩', '🧔', '👵', '👨‍🦱', '👧', '🧑‍🦰', '👴', '🧕'];
      function newCustomer() { const tea = Math.random() < 0.6; const o = tea ? { kind: 'tea', T: U.pick([50, 55, 60, 65, 70, 75, 80]), min: U.pick([150, 200, 250]) } : { kind: 'lem', T: U.pick([5, 8, 10, 12, 15]), min: U.pick([150, 200]) }; o.face = U.pick(faces); o.pat = 26; o.max = 26; queue.push(o); total++; }
      const row = api.row();
      H.hold(api, row, '🫖 Q', () => (pour.hot = 1), () => (pour.hot = 0)); H.hold(api, row, '🚰 W', () => (pour.cold = 1), () => (pour.cold = 0)); H.hold(api, row, '🍋 E', () => (pour.lem = 1), () => (pour.lem = 0));
      api.button('🧊 R', addIce, { host: row }); api.button('🗑️ X', empty, { host: row }); api.button('✅ ' + IV.L(T('Servis', 'Serve', 'Servieren')), serve, { host: row, primary: true });
      function addIce() { if (mass() + 10 <= CAP) { gl.ice += 10; api.sfx('click'); } }
      function empty() { gl = { hot: 0, cold: 0, lem: 0, ice: 0 }; api.sfx('click'); }
      function serve() {
        const o = queue[0]; if (!o || mass() === 0) return; const Tm = temp();
        const wrongMix = (o.kind === 'tea' && gl.lem > 0) || (o.kind === 'lem' && gl.hot > 0);
        let acc = wrongMix || mass() < o.min ? 0 : U.clamp(1 - (Math.abs(Tm - o.T) - 1.5) / 8, 0, 1);
        accSum += acc; served++; queue.shift(); mood = { ok: acc >= 0.6, t: 1.4, face: o.face };
        if (acc > 0) api.grade(acc, 300, 160); else api.miss(300, 160, wrongMix ? IV.L(T('Yanlış içecek!', 'Wrong drink!', 'Falsches Getränk!')) : mass() < o.min ? IV.L(T('Az geldi!', 'Too little!', 'Zu wenig!')) : '🥶🥵');
        if (acc < 0.6) review.push({ q: `${o.kind === 'tea' ? '🍵' : '🍋'} ${o.T} °C`, a: `${f(Tm, 1)} °C · ${f(mass(), 0)} g`, why: IV.L(T('Karışım: T = (Σ m·T − 80·m_buz) / (Σ m + m_buz)', 'Mix: T = (Σ m·T − 80·m_ice) / (Σ m + m_ice)', 'Mischung: T = (Σ m·T − 80·m_Eis) / (Σ m + m_Eis)')) });
        empty();
      }
      return {
        onKey(e) { const k = e.key.toLowerCase(); if (k === 'r') { addIce(); return true; } if (k === 'x') { empty(); return true; } if (k === ' ') { serve(); return true; } },
        update(dt) {
          tl -= dt; if (tl <= 0) { tl = 0; return finish(); }
          spawn -= dt; if (spawn <= 0 && queue.length < 3 && total < 10) { newCustomer(); spawn = U.rand(7, 10); }
          const k = api.keys; const room = CAP - mass();
          const add = (key, on) => { if ((on || pour[key]) && room > 0) gl[key] += Math.min(room, RATE * dt); };
          add('hot', k.has('q') || k.has('Q')); add('cold', k.has('w') || k.has('W')); add('lem', k.has('e') || k.has('E'));
          for (const o of queue) o.pat -= dt; if (queue.length && queue[0].pat <= 0) { const o = queue.shift(); served++; mood = { ok: false, t: 1.4, face: o.face }; api.miss(300, 160, '😤'); }
          if (mood) { mood.t -= dt; if (mood.t <= 0) mood = null; }
          if (total >= 10 && !queue.length && served >= total) finish();
        },
        draw(g) {
          D.sky(g, 960, 540, '#FFF1DE', '#FFE2C2'); g.fillStyle = '#E9B97A'; for (let x = 0; x < 960; x += 60) g.fillRect(x, 0, 2, 300);
          D.text(g, '🫖', 70, 120, { size: 56 }); D.text(g, '🍋', 150, 120, { size: 40 }); D.text(g, '🧊', 210, 120, { size: 40 });
          g.fillStyle = '#B07434'; g.fillRect(0, 330, 960, 210); g.fillStyle = '#C98B4B'; g.fillRect(0, 330, 960, 14);
          queue.forEach((o, i) => { const x = 620 + i * 115, y = 250; D.text(g, o.face, x, y, { size: 56, align: 'center' }); D.panel(g, x - 54, y - 120, 108, 58, { r: 12 }); D.text(g, `${o.kind === 'tea' ? '🍵' : '🍋'} ${o.T} °C`, x, y - 100, { size: 16, weight: 700, align: 'center' }); D.text(g, `≥ ${o.min} g`, x, y - 78, { size: 13, color: C.dim, align: 'center' }); const fr = o.pat / o.max; g.fillStyle = fr > 0.4 ? C.green : C.red; g.fillRect(x - 40, y + 34, 80 * fr, 6); });
          if (mood) D.text(g, mood.ok ? '😋' : '😠', 620, 160, { size: 40, align: 'center' });
          // bardak
          const gx = 330, gy = 470, h = 200, m = mass(); let yy = gy;
          [['hot', '#B5541C'], ['cold', '#A9D8F0'], ['lem', '#F5E36B'], ['ice', '#E8F8FF']].forEach(([k2, col]) => { const hh = h * gl[k2] / CAP; g.fillStyle = col; g.fillRect(gx - 50, yy - hh, 100, hh); yy -= hh; });
          g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 4; g.strokeRect(gx - 52, gy - h - 4, 104, h + 4);
          if (gl.ice > 0) for (let i = 0; i < Math.min(6, gl.ice / 10); i++) { g.fillStyle = 'rgba(230,248,255,.95)'; D.rrect(g, gx - 40 + (i % 3) * 28, gy - h * m / CAP + 6 + Math.floor(i / 3) * 18, 20, 16, 3); g.fill(); }
          const Tm = m ? temp() : null;
          g.fillStyle = '#fff'; D.rrect(g, 440, 260, 24, 200, 12); g.fill(); g.fillStyle = C.red; const th = Tm == null ? 0 : U.clamp(Tm / 100, 0, 1) * 180; g.fillRect(448, 450 - th, 8, th);
          if (queue[0]) { g.fillStyle = C.green; g.fillRect(434, 450 - queue[0].T * 1.8, 36, 3); }
          D.readout(g, 480, 360, IV.L(T('BARDAK', 'GLASS', 'GLAS')), Tm == null ? '—' : `${f(Tm, 1)} °C · ${f(m, 0)} g`, C.red, 200);
          H.timer(g, tl, TOT); H.chip(g, `☕ ${served}/${Math.max(total, 1)}`, 700, 25);
        },
      };
      function finish() { if (finish.done) return; finish.done = true; H.end(api, U.clamp(accSum / 8, 0, 1), IV.L(T(`${served} müşteriye servis yapıldı`, `${served} customers served`, `${served} Gäste bedient`)), [IV.L(T('Isıl dengede sıcaklık: Σ m·c·(T<sub>ilk</sub> − T) = 0. Buz önce 80 cal/g çekerek erir, sonra eriyen su da ısınır. Örnek: 200 g 95 °C çay + 100 g 15 °C su → (200·95 + 100·15)/300 ≈ 68 °C.', 'Thermal equilibrium: Σ m·c·(T<sub>start</sub> − T) = 0. Ice first absorbs 80 cal/g to melt, then the meltwater warms. Example: 200 g tea at 95 °C + 100 g water at 15 °C → (200·95 + 100·15)/300 ≈ 68 °C.', 'Gleichgewicht: Σ m·c·(T<sub>Start</sub> − T) = 0. Eis braucht erst 80 cal/g zum Schmelzen. Beispiel: 200 g Tee 95 °C + 100 g Wasser 15 °C → ≈ 68 °C.'))], review); }
    },
  };

  /* ================= 4) İTFAİYE POMPASI (iş ve güç) ================= */
  const PUMPS = [1000, 2000, 3000, 5000, 8000, 12000];
  X.pump = {
    canvas: true,
    howto: [T('Binada yangınlar çıkıyor. Bir yangına tıkla, sonra pompa kartı seç. Hortum suyu o kata taşır.', 'Fires break out. Click a fire, then pick a pump card. The hose carries water up to that floor.', 'Es brennt im Haus. Klicke ein Feuer an und wähle dann eine Pumpe. Der Schlauch bringt Wasser nach oben.'), T('Dolum süresi t = m·g·h / P. Pompa zayıfsa kat yanar; gereğinden güçlüyse daha az puan alırsın (israf).', 'Fill time t = m·g·h / P. Too weak and the floor burns; oversized gives fewer points (waste).', 'Füllzeit t = m·g·h / P. Zu schwach: das Stockwerk brennt; zu stark: weniger Punkte (Verschwendung).'), T('Aynı anda en fazla 2 hortum kullanabilirsin. g = 10 m/s².', 'At most 2 hoses at a time. g = 10 m/s².', 'Höchstens 2 Schläuche gleichzeitig. g = 10 m/s².')],
    create(api) {
      const TOT = 95; let tl = TOT, fires = [], sel = null, spawned = 0, done = 0, qsum = 0, lives = 3, next = 1.5;
      const floorY = (fl) => 470 - fl * 62;
      const row = api.row(); PUMPS.forEach((p) => api.button(`${p / 1000} kW`, () => assign(p), { host: row }));
      function spawn() { const free = [1, 2, 3, 4, 5, 6].filter((fl) => !fires.some((x) => x.fl === fl)); if (!free.length) return; const fl = U.pick(free); fires.push({ fl, h: fl * 5, m: U.pick([60, 80, 100, 120, 150]), T: U.pick([8, 9, 10, 12, 14]), age: 0, hose: null, prog: 0 }); spawned++; if (!sel) sel = fires[fires.length - 1]; }
      function assign(p) { const fi = sel && fires.includes(sel) && !sel.hose ? sel : fires.find((x) => !x.hose); if (!fi) return; if (fires.filter((x) => x.hose).length >= 2) { api.pop(480, 200, IV.L(T('Hortum yok!', 'No free hose!', 'Kein Schlauch frei!')), C.red); return; } const rem = fi.T - fi.age; fi.hose = { P: p, tfill: P.pumpTime(fi.m, fi.h, p), Pmin: fi.m * G * fi.h / Math.max(0.5, rem) }; api.sfx('open'); sel = fires.find((x) => !x.hose) || null; }
      return {
        onPointerDown(p) { for (const fi of fires) { if (Math.abs(p.y - floorY(fi.fl)) < 30 && p.x > 220 && p.x < 520) sel = fi; } },
        update(dt) {
          tl -= dt; if (tl <= 0 || (spawned >= 10 && !fires.length)) { tl = Math.max(0, tl); return finish(); }
          next -= dt; if (next <= 0 && spawned < 10) { spawn(); next = U.rand(5, 8); }
          for (const fi of fires.slice()) {
            fi.age += dt; if (fi.hose) { fi.prog += dt / fi.hose.tfill; if (fi.prog >= 1) { const q = U.clamp(Math.sqrt(fi.hose.Pmin / fi.hose.P), 0.3, 1); qsum += q; done++; api.hit(Math.round(100 * q), 370, floorY(fi.fl) - 20, '💦'); fires.splice(fires.indexOf(fi), 1); if (sel === fi) sel = null; continue; } }
            if (fi.age >= fi.T) { lives--; api.miss(370, floorY(fi.fl) - 20, '🔥'); fires.splice(fires.indexOf(fi), 1); if (sel === fi) sel = null; if (lives <= 0) return finish(); }
          }
        },
        draw(g) {
          D.sky(g, 960, 540, '#CFE9F7', '#F2F9FD'); g.fillStyle = '#9ED39A'; g.fillRect(0, 470, 960, 70);
          g.fillStyle = '#E9DCC7'; g.fillRect(230, 470 - 6 * 62 - 10, 280, 6 * 62 + 10); g.fillStyle = '#C0392B'; g.fillRect(222, 470 - 6 * 62 - 22, 296, 14);
          for (let fl = 1; fl <= 6; fl++) { const y = floorY(fl); g.fillStyle = '#B9A88E'; g.fillRect(230, y + 20, 280, 3); D.text(g, `${fl * 5} m`, 214, y, { size: 12, color: C.dim, align: 'right', font: 'mono' }); for (let w = 0; w < 4; w++) { g.fillStyle = 'rgba(120,190,240,.7)'; g.fillRect(250 + w * 66, y - 16, 40, 30); } }
          D.text(g, '🚒', 80, 448, { size: 60 });
          for (const fi of fires) {
            const y = floorY(fi.fl); const burn = fi.age / fi.T;
            if (sel === fi) { g.strokeStyle = C.orange; g.lineWidth = 3; g.strokeRect(232, y - 26, 276, 52); }
            D.text(g, '🔥', 270 + Math.sin(fi.age * 8) * 3, y, { size: 26 + burn * 14, align: 'center' });
            if (fi.hose) { g.strokeStyle = '#2F7BD6'; g.lineWidth = 5; g.beginPath(); g.moveTo(130, 440); g.quadraticCurveTo(180, y + 40, 330, y); g.stroke(); g.fillStyle = 'rgba(47,123,214,.6)'; g.fillRect(340, y + 14, 150 * fi.prog, 6); D.text(g, `${fi.hose.P / 1000} kW · ${f(fi.hose.tfill, 1)} s`, 420, y - 4, { size: 12, color: C.blue, weight: 700, align: 'center' }); }
            H.chip(g, `${fi.m} kg · ${fi.h} m · ⏱ ${Math.max(0, Math.ceil(fi.T - fi.age))} s`, 650, y, burn > 0.7 ? C.red : C.ink);
          }
          D.panel(g, 560, 470 - 6 * 62 - 30, 380, 40, { r: 10 }); D.text(g, 'P = W / t = m·g·h / t', 750, 470 - 6 * 62 - 10, { size: 16, weight: 700, align: 'center', font: 'mono' });
          H.timer(g, tl, TOT); H.hearts(g, lives, 3, 22, 26); H.chip(g, `💦 ${done}`, 700, 25);
        },
      };
      function finish() { if (finish.done) return; finish.done = true; H.end(api, U.clamp(qsum / 9, 0, 1), IV.L(T(`${done} yangın söndürüldü`, `${done} fires put out`, `${done} Brände gelöscht`)), [IV.L(T('Suyu h yüksekliğine çıkarmak için gereken iş W = m·g·h. Güç P = W/t olduğundan gereken en küçük güç P = m·g·h / t. Örnek: 100 kg su, 20 m, 10 s → 2000 W.', 'Lifting water by h needs work W = m·g·h. Since P = W/t, the minimum power is P = m·g·h / t. Example: 100 kg, 20 m, 10 s → 2000 W.', 'Arbeit zum Heben: W = m·g·h. Mit P = W/t ist die Mindestleistung P = m·g·h / t. Beispiel: 100 kg, 20 m, 10 s → 2000 W.'))]); }
    },
  };

  /* ================= 5) KARANLIK SOKAKLAR (Ohm, seri/paralel) ================= */
  X.circuit = {
    canvas: true,
    howto: [T('Direnç çipleri düşüyor. <kbd>←</kbd> <kbd>→</kbd> ile hangi eve gideceğini seç, <kbd>↓</kbd> hızlı indirir, <kbd>Space</kbd> çipi çöpe atar.', 'Resistor chips fall. Choose a house with <kbd>←</kbd> <kbd>→</kbd>, <kbd>↓</kbd> drops fast, <kbd>Space</kbd> bins the chip.', 'Widerstandschips fallen. Wähle mit <kbd>←</kbd> <kbd>→</kbd> ein Haus, <kbd>↓</kbd> lässt schnell fallen, <kbd>Leertaste</kbd> wirft weg.'), T('Her ev 12 V’a bağlı ve belli bir akım istiyor: gereken direnç R = V / I. SERİ evlerde dirençler toplanır; PARALEL evlerde 1/R = 1/R₁ + 1/R₂.', 'Every house is on 12 V and needs a certain current: required R = V / I. In SERIES houses resistances add; in PARALLEL houses 1/R = 1/R₁ + 1/R₂.', 'Jedes Haus hängt an 12 V und braucht einen Strom: R = U / I. In REIHE addieren sich Widerstände; PARALLEL: 1/R = 1/R₁ + 1/R₂.'), T('Tam tutturursan lambalar yanar! Fazla direnç (seri) ya da az direnç (paralel) sigortayı attırır.', 'Hit it exactly and the lights come on! Too much (series) or too little (parallel) resistance blows the fuse.', 'Genau getroffen: Licht an! Zu viel (Reihe) oder zu wenig (parallel) Widerstand: Sicherung fliegt.')],
    create(api) {
      const V = 12, TOT = 85; let tl = TOT, t = 0, lit = 0, chip = null, lane = 1, speed = 70, flash = [0, 0, 0];
      const SER = [12, 8, 6, 4, 3, 2], PAR = [4, 3, 2, 6]; const CHIPS_S = [1, 2, 2, 3, 3, 4, 6], CHIPS_P = [4, 6, 8, 12, 12, 6];
      const houses = [0, 1, 2].map(() => ({}));
      function reset(h, i) { h.par = t > 25 && i === 1; h.req = U.pick(h.par ? PAR : SER); h.rs = []; }
      houses.forEach(reset);
      const Rt = (h) => (h.par ? P.parallel(h.rs) : P.series(h.rs));
      function newChip() { const anyPar = houses.some((h) => h.par); const pool = anyPar && Math.random() < 0.4 ? CHIPS_P : CHIPS_S; chip = { v: U.pick(pool), y: -30 }; lane = 1; }
      newChip();
      const row = api.row(); api.button('◀', () => (lane = Math.max(0, lane - 1)), { host: row, cls: 'big' }); api.button('▼', () => chip && (chip.y += 120), { host: row, cls: 'big' }); api.button('🗑️', bin, { host: row }); api.button('▶', () => (lane = Math.min(2, lane + 1)), { host: row, cls: 'big' });
      function bin() { if (!chip) return; api.addScore(-5); api.sfx('click'); newChip(); }
      function land() {
        const i = lane, h = houses[i]; h.rs.push(chip.v); const R = Rt(h);
        if (Math.abs(R - h.req) < 1e-9) { lit++; flash[i] = 1.2; api.hit(100, 160 + i * 320, 330, '💡'); reset(h, i); }
        else if ((!h.par && R > h.req) || (h.par && R < h.req)) { api.miss(160 + i * 320, 330, IV.L(T('Sigorta attı!', 'Fuse blown!', 'Sicherung raus!'))); api.sfx('zap'); reset(h, i); }
        else api.sfx('click');
        speed = Math.min(150, speed + 3); newChip();
      }
      return {
        onKey(e) { const k = e.key; if (k === 'ArrowLeft' || k === 'a') { lane = Math.max(0, lane - 1); return true; } if (k === 'ArrowRight' || k === 'd') { lane = Math.min(2, lane + 1); return true; } if (k === 'ArrowDown' || k === 's') { if (chip) chip.y += 120; return true; } if (k === ' ') { bin(); return true; } },
        onPointerDown(p) { lane = U.clamp(Math.floor(p.x / 320), 0, 2); },
        update(dt) { t += dt; tl -= dt; if (tl <= 0) { tl = 0; return finish(); } flash = flash.map((x) => Math.max(0, x - dt)); if (chip) { chip.y += speed * dt; if (chip.y > 300) land(); } },
        draw(g) {
          D.sky(g, 960, 540, '#2C3E66', '#4A5F8C');
          for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect((i * 97) % 960, (i * 53) % 200, 2, 2); }
          g.fillStyle = '#3B4A63'; g.fillRect(0, 470, 960, 70);
          houses.forEach((h, i) => {
            const x = 160 + i * 320, on = flash[i] > 0; const R = Rt(h);
            if (lane === i && chip) { g.fillStyle = 'rgba(244,196,48,.15)'; g.fillRect(x - 150, 0, 300, 470); }
            if (on) { const gr = g.createRadialGradient(x, 380, 10, x, 380, 180); gr.addColorStop(0, 'rgba(255,220,100,.7)'); gr.addColorStop(1, 'rgba(255,220,100,0)'); g.fillStyle = gr; g.fillRect(x - 180, 200, 360, 340); }
            g.fillStyle = on ? '#FFE9A8' : '#6D7B92'; g.fillRect(x - 70, 360, 140, 110); g.fillStyle = on ? '#E8A33A' : '#5A667C'; g.beginPath(); g.moveTo(x - 85, 360); g.lineTo(x, 300); g.lineTo(x + 85, 360); g.fill();
            g.fillStyle = on ? '#FFD94D' : '#2A3446'; g.fillRect(x - 50, 390, 30, 30); g.fillRect(x + 20, 390, 30, 30);
            D.panel(g, x - 120, 200, 240, 84, { r: 12, stroke: h.par ? C.violet : C.teal, lw: 2 });
            D.text(g, `${h.par ? IV.L(T('PARALEL', 'PARALLEL', 'PARALLEL')) : IV.L(T('SERİ', 'SERIES', 'REIHE'))} · 12 V · ${IV.L(T('istenen', 'needs', 'braucht'))} I = ${f(V / h.req, 2)} A`, x, 220, { size: 13, weight: 700, align: 'center', color: h.par ? C.violet : C.teal });
            D.text(g, h.rs.length ? h.rs.map((r) => r + 'Ω').join(h.par ? ' ‖ ' : ' + ') : '—', x, 244, { size: 14, align: 'center', font: 'mono' });
            D.text(g, `R = ${isFinite(R) ? f(R, 2) + ' Ω' : '∞'} → I = ${isFinite(R) && R > 0 ? f(V / R, 2) : '0'} A`, x, 266, { size: 13, align: 'center', color: C.dim, font: 'mono' });
          });
          if (chip) { const x = 160 + lane * 320; g.fillStyle = '#E8D9B5'; D.rrect(g, x - 34, chip.y - 16, 68, 32, 6); g.fill(); g.strokeStyle = C.orange; g.lineWidth = 3; g.beginPath(); for (let k = 0; k <= 6; k++) g.lineTo(x - 24 + k * 8, chip.y + (k % 2 ? -8 : 8)); g.stroke(); D.text(g, `${chip.v} Ω`, x, chip.y - 28, { size: 18, weight: 700, align: 'center', color: '#fff', stroke: 4, strokeColor: '#24364A' }); }
          H.timer(g, tl, TOT); H.chip(g, `💡 ${lit}`, 700, 25);
        },
      };
      function finish() { if (finish.done) return; finish.done = true; H.end(api, U.clamp(lit / 9, 0, 1), IV.L(T(`${lit} ev aydınlatıldı`, `${lit} houses lit`, `${lit} Häuser beleuchtet`)), [IV.L(T('Ohm yasası: I = V / R. 12 V ile 2 A için R = 6 Ω gerekir. Seri bağlamada R = R₁ + R₂ (direnç artar); paralel bağlamada 1/R = 1/R₁ + 1/R₂ (direnç azalır, örn. 8 Ω ‖ 8 Ω = 4 Ω).', 'Ohm’s law: I = V / R. On 12 V, 2 A needs R = 6 Ω. Series: R = R₁ + R₂ (grows); parallel: 1/R = 1/R₁ + 1/R₂ (shrinks, e.g. 8 Ω ‖ 8 Ω = 4 Ω).', 'Ohmsches Gesetz: I = U / R. Bei 12 V braucht 2 A R = 6 Ω. Reihe: R = R₁ + R₂; parallel: 1/R = 1/R₁ + 1/R₂ (z. B. 8 Ω ‖ 8 Ω = 4 Ω).'))]); }
    },
  };

  /* ================= 6) DALGA SÖRFÜ (periyot, frekans, v = λ·f) ================= */
  X.wave = {
    canvas: true,
    howto: [T('Her setten önce dalganın frekansını tahmin et: doğru bilirsen ritim ışığı yanar ve puanın artar.', 'Before each set, predict the wave frequency: get it right and a rhythm light helps you.', 'Schätze vor jedem Set die Frequenz: richtig getippt hilft dir ein Rhythmuslicht.'), T('Dalga tepesi sörfçüye ulaştığı anda <kbd>Space</kbd>’e bas (ya da ekrana dokun). Son kısım sisli: ritmi T = λ / v ile tut!', 'Press <kbd>Space</kbd> (or tap) exactly when a crest reaches the surfer. The last stretch is foggy: keep the rhythm with T = λ / v!', 'Drücke <kbd>Leertaste</kbd> (oder tippe), wenn ein Wellenberg den Surfer erreicht. Im Nebel hilft nur T = λ / v!'), T('Sığ suda dalga yavaşlar, dalga boyu kısalır ama frekans aynı kalır.', 'In shallow water waves slow down and λ shrinks, but the frequency stays the same.', 'Im Flachwasser werden Wellen langsamer, λ kürzer – die Frequenz bleibt gleich.')],
    create(api) {
      const SETS = [{ v: 4, lam: 4 }, { v: 3, lam: 2.4 }, { v: 5, lam: 3 }, { v: 4, lam: 3.2, shallow: true }];
      const PXM = 60, SX = 760, FOG0 = 470; let si = -1, set = null, t = 0, crests = [], hits = 0, score = 0, maxScore = 0, guide = false, phase = 'ask', fb = null;
      function nextSet() {
        si++; if (si >= SETS.length) return finish(); set = SETS[si]; api.setRound(si + 1, SETS.length); phase = 'ask'; const fq = set.v / set.lam;
        const opts = U.shuffle([fq, fq * 2, 1 / fq === fq ? fq + 0.5 : 1 / fq].map((x) => U.round(x, 2))).filter((x, i, a) => a.indexOf(x) === i); while (opts.length < 3) opts.push(U.round(fq + opts.length * 0.3, 2));
        api.clearControls(); const row = api.row(); api.note(IV.L(T(`v = ${f(set.v, 1)} m/s, λ = ${f(set.lam, 1)} m → frekans f kaç Hz?`, `v = ${f(set.v, 1)} m/s, λ = ${f(set.lam, 1)} m → frequency f in Hz?`, `v = ${f(set.v, 1)} m/s, λ = ${f(set.lam, 1)} m → Frequenz f in Hz?`)));
        opts.forEach((o) => api.button(`${f(o, 2)} Hz`, () => choose(Math.abs(o - fq) < 0.01, fq), { host: row }));
      }
      function choose(ok, fq) { guide = ok; if (ok) api.hit(50, 480, 200, IV.L(T('Doğru frekans!', 'Right frequency!', 'Richtige Frequenz!'))); else api.miss(480, 200, `f = ${f(fq, 2)} Hz`); api.clearControls(); const row = api.row(); api.button('🏄 Space', press, { host: row, primary: true }); start(); }
      function start() { phase = 'ride'; t = 0; const T0 = set.lam / set.v; crests = []; for (let k = 0; k < 8; k++) crests.push({ at: 2.5 + k * T0, done: false }); maxScore += 8 * 100; }
      function press() { if (phase !== 'ride') return; let best = null, bd = 1e9; for (const c of crests) if (!c.done) { const d = Math.abs(t - c.at); if (d < bd) { bd = d; best = c; } } if (!best || bd > 0.35) { api.miss(SX, 330, IV.L(T('Erken!', 'Too early!', 'Zu früh!'))); return; } best.done = true; const mult = guide ? 1 : 0.85; if (bd < 0.1) { hits++; score += 100 * mult; api.hit(Math.round(100 * mult), SX, 300, IV.L(T('Mükemmel', 'Perfect', 'Perfekt'))); } else if (bd < 0.22) { hits++; score += 65 * mult; api.hit(Math.round(65 * mult), SX, 300, ''); } else { api.miss(SX, 300); } }
      return {
        start: nextSet,
        onKey(e) { if (e.key === ' ') { press(); return true; } },
        onPointerDown() { press(); },
        update(dt) {
          if (phase !== 'ride') return; t += dt;
          for (const c of crests) if (!c.done && t - c.at > 0.35) { c.done = true; api.miss(SX, 300, IV.L(T('Kaçtı', 'Missed', 'Verpasst'))); }
          if (crests.every((c) => c.done)) { phase = 'gap'; setTimeout(nextSet, 900); }
        },
        draw(g) {
          D.sky(g, 960, 540, '#9ED7F5', '#E8F7FD'); D.cloud(g, 160, 70, 1); D.cloud(g, 640, 50, 0.7); D.text(g, '☀️', 880, 60, { size: 44, align: 'center' });
          if (!set) return; const sea = 330; const T0 = set.lam / set.v;
          g.fillStyle = '#2F86C0'; g.beginPath(); g.moveTo(0, 540);
          const xs = phase === 'ride' ? crests.map((c) => { const dtl = c.at - t; if (set.shallow) { const D2 = (SX - 600) / PXM / (set.v / 2); return dtl < D2 ? [SX - dtl * (set.v / 2) * PXM, 0.5] : [600 - (dtl - D2) * set.v * PXM, 1]; } return [SX - dtl * set.v * PXM, 1]; }) : [];
          for (let x = 0; x <= 960; x += 6) { let h = 0; for (const [xc, k] of xs) { const w = set.lam * k * PXM * 0.18; h += Math.exp(-Math.pow((x - xc) / w, 2)); } g.lineTo(x, sea - 50 * Math.min(1, h) + 5 * Math.sin(x / 20 + t * 3)); }
          g.lineTo(960, 540); g.closePath(); g.fill();
          if (set.shallow) { g.fillStyle = 'rgba(240,220,160,.5)'; g.fillRect(600, 470, 360, 70); D.text(g, IV.L(T('sığ su', 'shallow', 'flach')), 780, 500, { size: 13, color: '#7A5A20', align: 'center', weight: 700 }); }
          g.fillStyle = 'rgba(235,245,250,.93)'; g.fillRect(FOG0, 180, SX - FOG0 - 20, 300); D.text(g, '🌫️', FOG0 + 130, 230, { size: 40, align: 'center' });
          D.text(g, '🏄', SX + 10, sea - 30, { size: 46, align: 'center' });
          if (guide && phase === 'ride') { const ph = ((t - 2.5) / T0) % 1; const r = 30 + 18 * Math.exp(-ph * 6); g.strokeStyle = `rgba(244,196,48,${0.9 - ph * 0.7})`; g.lineWidth = 5; g.beginPath(); g.arc(SX + 10, sea - 30, r, 0, 7); g.stroke(); }
          D.panel(g, 20, 60, 300, 70, { r: 12 }); D.text(g, `v = ${f(set.v, 1)} m/s · λ = ${f(set.lam, 1)} m`, 36, 82, { size: 16, weight: 700 }); D.text(g, `T = λ / v = ? s`, 36, 108, { size: 14, color: C.dim, font: 'mono' });
          H.chip(g, `🌊 ${hits}`, 480, 25);
        },
      };
      function finish() { if (finish.done) return; finish.done = true; H.end(api, U.clamp(score / Math.max(1, maxScore), 0, 1), IV.L(T(`${hits} dalga yakalandı`, `${hits} waves caught`, `${hits} Wellen erwischt`)), [IV.L(T('Periyot T, iki dalga tepesi arasındaki süredir: T = λ / v, frekans f = 1/T = v / λ. Dalga sığ suya geçince hızı ve dalga boyu azalır, frekansı ise kaynağa bağlı olduğu için değişmez.', 'The period T is the time between two crests: T = λ / v, frequency f = 1/T = v / λ. Entering shallow water, speed and wavelength drop, but the frequency (set by the source) stays the same.', 'Die Periode T ist die Zeit zwischen zwei Wellenbergen: T = λ / v, f = 1/T = v / λ. Im Flachwasser sinken v und λ, die Frequenz bleibt.'))]); }
    },
  };

  /* ================= 7) MANCINIK KUŞATMASI (eğik atış) ================= */
  X.projectile = {
    canvas: true,
    howto: [T('Sapanı fareyle/parmakla geriye çek ve bırak (ya da <kbd>←</kbd><kbd>→</kbd> açı, <kbd>↑</kbd><kbd>↓</kbd> hız, <kbd>Space</kbd> at).', 'Pull the sling back with mouse/finger and release (or <kbd>←</kbd><kbd>→</kbd> angle, <kbd>↑</kbd><kbd>↓</kbd> speed, <kbd>Space</kbd> fire).', 'Ziehe die Schleuder zurück und lass los (oder <kbd>←</kbd><kbd>→</kbd> Winkel, <kbd>↑</kbd><kbd>↓</kbd> Tempo, <kbd>Leertaste</kbd>).'), T('Dr. Entropi’nin robotlarını vur! Her dalgada sınırlı taşın var. Hız ve açı ekranda yazar; hava direnci yok, g = 10 m/s².', 'Hit Dr. Entropy’s robots! Limited stones per wave. Speed and angle are shown; no air drag, g = 10 m/s².', 'Triff Dr. Entropies Roboter! Begrenzte Steine pro Welle. Tempo und Winkel werden angezeigt; kein Luftwiderstand, g = 10 m/s².')],
    create(api) {
      const S = 11, GY = 470, AX = 100, AY = 400, VMAX = 34; let wave = 0, shots = 0, bots = [], walls = [], ball = null, aim = null, ang = 45, spd = 20, hitN = 0, totalBots = 0, shotsLeftSum = 0, trails = [];
      const W = [
        { bots: [[30, 0], [42, 0], [55, 4]], walls: [], shots: 5 },
        { bots: [[38, 0], [50, 0], [62, 6]], walls: [[33, 0, 1.2, 9]], shots: 5 },
        { bots: [[45, 12], [58, 0], [66, 18]], walls: [[40, 0, 1.2, 6], [62, 0, 6, 15]], shots: 6 },
      ];
      const toPx = (x, y) => [AX + x * S, GY - y * S];
      function loadWave() { const w = W[wave]; bots = w.bots.map(([x, y]) => ({ x, y, alive: true })); walls = w.walls.map(([x, y, ww, hh]) => ({ x, y, w: ww, h: hh })); shots = w.shots; totalBots += bots.length; api.setRound(wave + 1, W.length); trails = []; }
      loadWave();
      function fire(v, a) { if (ball || shots <= 0) return; shots--; const r = a * Math.PI / 180; ball = { x: 0, y: (GY - AY) / S, vx: v * Math.cos(r), vy: v * Math.sin(r), tr: [] }; api.sfx('boost'); }
      return {
        onPointerDown(p) { if (Math.hypot(p.x - AX, p.y - AY) < 90 && !ball) aim = { x: p.x, y: p.y }; },
        onPointerMove(p) { if (aim) aim = { x: p.x, y: p.y }; },
        onPointerUp() { if (!aim) return; const dx = AX - aim.x, dy = aim.y - AY; const len = Math.min(110, Math.hypot(dx, dy)); if (len > 12) { spd = U.round(len / 110 * VMAX, 1); ang = U.clamp(U.round(Math.atan2(dy, dx) * 180 / Math.PI, 0), 0, 89); fire(spd, ang); } aim = null; },
        onKey(e) { const k = e.key; if (k === 'ArrowLeft') { ang = U.clamp(ang + 1, 0, 89); return true; } if (k === 'ArrowRight') { ang = U.clamp(ang - 1, 0, 89); return true; } if (k === 'ArrowUp') { spd = U.clamp(spd + 0.5, 1, VMAX); return true; } if (k === 'ArrowDown') { spd = U.clamp(spd - 0.5, 1, VMAX); return true; } if (k === ' ') { fire(spd, ang); return true; } },
        update(dt) {
          if (!ball) return; for (let i = 0; i < 6; i++) { const st = dt * 1.3 / 6; ball.vy -= G * st; ball.x += ball.vx * st; ball.y += ball.vy * st; ball.tr.push([ball.x, ball.y]);
            for (const b of bots) if (b.alive && Math.hypot(b.x - ball.x, b.y + 1 - ball.y) < 1.4) { b.alive = false; hitN++; const [px, py] = toPx(b.x, b.y + 1); api.hit(150, px, py - 20, '🤖💥'); api.burst(px, py, C.orange, 26); }
            let stop = ball.y <= 0 || ball.x > 80; for (const w of walls) if (ball.x > w.x && ball.x < w.x + w.w && ball.y < w.y + w.h && ball.y > w.y) stop = true;
            if (stop) { trails.push(ball.tr); ball = null; api.sfx('crash'); break; } }
          if (!ball) { if (bots.every((b) => !b.alive)) { shotsLeftSum += shots; wave++; if (wave >= W.length) return finish(); loadWave(); } else if (shots <= 0) { wave++; if (wave >= W.length) return finish(); loadWave(); } }
        },
        draw(g) {
          D.sky(g, 960, 540, '#BDE5F8', '#F1FAFE'); D.cloud(g, 300, 80, 1); D.cloud(g, 720, 60, 0.8); g.fillStyle = '#86C66F'; g.fillRect(0, GY, 960, 70);
          for (let m = 0; m <= 75; m += 5) { const [px] = toPx(m, 0); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(px, GY + 2, 1.5, m % 10 ? 5 : 10); if (m % 10 === 0) D.text(g, `${m}`, px, GY + 20, { size: 11, color: '#fff', align: 'center', font: 'mono' }); }
          walls.forEach((w) => { const [x, y] = toPx(w.x, w.y + w.h); g.fillStyle = '#9C7748'; g.fillRect(x, y, w.w * S, w.h * S); g.strokeStyle = 'rgba(0,0,0,.2)'; for (let k = 0; k < w.h; k += 1.5) { g.beginPath(); g.moveTo(x, y + k * S); g.lineTo(x + w.w * S, y + k * S); g.stroke(); } });
          bots.forEach((b) => { if (!b.alive) return; const [x, y] = toPx(b.x, b.y); if (b.y > 0) { g.fillStyle = '#8A97A1'; g.fillRect(x - 14, y, 28, GY - y); } D.text(g, '🤖', x, y - 14, { size: 30, align: 'center' }); });
          trails.slice(-2).forEach((tr) => { g.fillStyle = 'rgba(90,100,110,.3)'; tr.forEach(([x, y], i) => { if (i % 4 === 0) { const [px, py] = toPx(x, y); g.fillRect(px - 1, py - 1, 2, 2); } }); });
          // sapan
          g.strokeStyle = '#7A5530'; g.lineWidth = 8; g.beginPath(); g.moveTo(AX, GY); g.lineTo(AX, AY + 10); g.moveTo(AX, AY + 10); g.lineTo(AX - 14, AY - 14); g.moveTo(AX, AY + 10); g.lineTo(AX + 14, AY - 14); g.stroke();
          let showV = spd, showA = ang; if (aim) { const dx = AX - aim.x, dy = aim.y - AY; const len = Math.min(110, Math.hypot(dx, dy)); showV = len / 110 * VMAX; showA = U.clamp(Math.atan2(dy, dx) * 180 / Math.PI, 0, 89); const px = AX - dx / Math.hypot(dx, dy || 1e-6) * len, py = AY + dy / Math.hypot(dx, dy || 1e-6) * len; g.strokeStyle = '#5A3A1A'; g.lineWidth = 3; g.beginPath(); g.moveTo(AX - 14, AY - 14); g.lineTo(px, py); g.lineTo(AX + 14, AY - 14); g.stroke(); g.fillStyle = '#666'; g.beginPath(); g.arc(px, py, 8, 0, 7); g.fill(); }
          if (!ball) { const r = showA * Math.PI / 180; g.fillStyle = 'rgba(232,118,10,.7)'; for (let k = 1; k <= 8; k++) { const tt = k * 0.04; const x = showV * Math.cos(r) * tt, y = (GY - AY) / S + showV * Math.sin(r) * tt - 0.5 * G * tt * tt; const [px, py] = toPx(x, y); g.beginPath(); g.arc(px, py, 3, 0, 7); g.fill(); } }
          if (ball) { const [px, py] = toPx(ball.x, ball.y); g.fillStyle = 'rgba(232,118,10,.5)'; ball.tr.forEach(([x, y], i) => { if (i % 3 === 0) { const [a, b] = toPx(x, y); g.fillRect(a - 1.5, b - 1.5, 3, 3); } }); g.fillStyle = '#555'; g.beginPath(); g.arc(px, py, 7, 0, 7); g.fill(); }
          const r = showA * Math.PI / 180; D.panel(g, 14, 60, 250, 92, { r: 12 });
          D.text(g, `v₀ = ${f(showV, 1)} m/s · θ = ${f(showA, 0)}°`, 28, 82, { size: 15, weight: 700 });
          D.text(g, `vx = v₀·cosθ = ${f(showV * Math.cos(r), 1)} m/s`, 28, 106, { size: 13, font: 'mono', color: C.dim }); D.text(g, `vy = v₀·sinθ = ${f(showV * Math.sin(r), 1)} m/s`, 28, 128, { size: 13, font: 'mono', color: C.dim });
          H.chip(g, `🪨 ${shots}`, 480, 25); H.chip(g, `🤖 ${hitN}/${totalBots}`, 580, 25);
        },
      };
      function finish() { if (finish.done) return; finish.done = true; const perf = 0.85 * hitN / 9 + 0.15 * Math.min(1, shotsLeftSum / 4); H.end(api, U.clamp(perf, 0, 1), IV.L(T(`${hitN} robot vuruldu`, `${hitN} robots hit`, `${hitN} Roboter getroffen`)), [IV.L(T('Eğik atışta hız iki bileşene ayrılır: yatayda vx = v₀·cosθ sabit kalır, düşeyde vy = v₀·sinθ yerçekimiyle azalır. Düz zeminde menzil R = v₀²·sin2θ / g; en uzun menzil 45°’dedir.', 'In a projectile launch the velocity splits in two: vx = v₀·cosθ stays constant, vy = v₀·sinθ is reduced by gravity. On level ground the range is R = v₀²·sin2θ / g, largest at 45°.', 'Beim schiefen Wurf: vx = v₀·cosθ bleibt konstant, vy = v₀·sinθ nimmt durch g ab. Reichweite auf ebenem Boden R = v₀²·sin2θ / g, maximal bei 45°.'))]); }
    },
  };
})();
