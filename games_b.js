/* PhysicsHaven — fizik oyunları B: Hurdalık Vinci, Fotoğraf Safarisi, Tahterevalli Kulesi, Yaylı Zıplayıcı, Lazer Kasası, Foton Avcısı */
(function () {
  'use strict';
  const IV = window.IV, U = IV.U, C = IV.C, D = IV.D, G = IV.G, P = IV.PHYS, H = IV.GH, X = IV.EXP;
  const f = (v, d = 2) => U.fmt(v, d);
  const T = (tr, en, de) => [tr, en, de];
  const L = IV.L;

  /* ================= 8) HURDALIK VİNCİ (akım makarası, B = μ₀NI/ℓ) ================= */
  X.magnet = {
    canvas: true,
    howto: [T('Vinci <kbd>←</kbd> <kbd>→</kbd> ile sür, halatı <kbd>↑</kbd> <kbd>↓</kbd> ile indir/kaldır. Akımı <kbd>W</kbd> / <kbd>S</kbd> (ya da +/− düğmeleri) ile ayarla.', 'Drive the crane with <kbd>←</kbd> <kbd>→</kbd>, raise/lower with <kbd>↑</kbd> <kbd>↓</kbd>. Set the current with <kbd>W</kbd> / <kbd>S</kbd> (or the +/− buttons).', 'Fahre den Kran mit <kbd>←</kbd> <kbd>→</kbd>, Seil mit <kbd>↑</kbd> <kbd>↓</kbd>. Strom mit <kbd>W</kbd> / <kbd>S</kbd> (oder +/−).'), T('Her hurdanın üstünde gereken manyetik alan yazar. Bobinin alanı B = μ₀·N·I / ℓ (N = 500, ℓ = 0,25 m). Alan yetmezse yük düşer!', 'Each scrap shows the field it needs. The coil makes B = μ₀·N·I / ℓ (N = 500, ℓ = 0.25 m). Too weak and the load drops!', 'Jeder Schrott zeigt das nötige Feld. Spule: B = μ₀·N·I / ℓ (N = 500, ℓ = 0,25 m). Zu schwach: die Last fällt!'), T('Akım bobini ısıtır (ısı ∝ I²); aşırı ısınırsa bobin kapanır. Hurdaları sağdaki ezme makinesine bırak.', 'Current heats the coil (heat ∝ I²); if it overheats it shuts off. Drop scrap into the crusher on the right.', 'Strom erwärmt die Spule (Wärme ∝ I²); bei Überhitzung schaltet sie ab. Bringe Schrott in die Presse rechts.')],
    create(api) {
      const N = 500, LEN = 0.25, TOT = 85, GY = 470; let tl = TOT, cx = 300, cable = 120, I = 0, heat = 0, off = 0, carry = null, delivered = 0, val = 0, up = 0, dn = 0, ip = 0, im = 0;
      const KINDS = [['🚲', 80], ['🧊', 150], ['🛵', 250], ['⚙️', 400], ['🚗', 900], ['🚜', 1200]];
      const items = []; function spawnItem() { const [e, m] = U.pick(KINDS); let x; do { x = U.rand(80, 720); } while (items.some((it) => Math.abs(it.x - x) < 90)); items.push({ e, m, req: m / 50, x, y: GY, vy: 0 }); }
      for (let i = 0; i < 4; i++) spawnItem();
      const B = () => P.magnetB(N, I, LEN) * 1000; // mT
      const row = api.row(); H.hold(api, row, 'I −', () => (im = 1), () => (im = 0)); H.hold(api, row, 'I +', () => (ip = 1), () => (ip = 0)); H.hold(api, row, '◀', () => (up = -1), () => (up = 0)); H.hold(api, row, '▶', () => (up = 1), () => (up = 0)); H.hold(api, row, '▲', () => (dn = -1), () => (dn = 0)); H.hold(api, row, '▼', () => (dn = 1), () => (dn = 0));
      return {
        update(dt) {
          tl -= dt; if (tl <= 0) { tl = 0; return finish(); }
          const k = api.keys; let mx = up, my = dn; if (k.has('ArrowLeft')) mx = -1; if (k.has('ArrowRight')) mx = 1; if (k.has('ArrowUp')) my = -1; if (k.has('ArrowDown')) my = 1;
          cx = U.clamp(cx + mx * 230 * dt, 60, 900); cable = U.clamp(cable + my * 200 * dt, 40, 380);
          if (off > 0) { off -= dt; I = 0; } else { if (k.has('w') || k.has('W') || ip) I += 4 * dt; if (k.has('s') || k.has('S') || im) I -= 4 * dt; I = U.clamp(I, 0, 12); }
          heat = U.clamp(heat + (I * I / 12 - 2.5) * dt, 0, 100); if (heat >= 100 && off <= 0) { off = 3; heat = 70; api.miss(cx, 140, IV.L(T('Bobin ısındı!', 'Coil overheated!', 'Spule überhitzt!'))); }
          const my2 = 60 + cable;
          if (!carry) { for (const it of items) if (Math.abs(it.x - cx) < 34 && Math.abs(it.y - 30 - my2) < 30 && B() >= it.req) { carry = it; api.sfx('coin'); break; } }
          else { if (B() < carry.req) { carry.vy = 0; carry = null; api.miss(cx, my2, IV.L(T('Alan yetmedi!', 'Field too weak!', 'Feld zu schwach!'))); } else { carry.x = cx; carry.y = my2 + 32; } }
          for (const it of items.slice()) { if (it === carry) continue; if (it.y < GY) { it.vy += 900 * dt; it.y = Math.min(GY, it.y + it.vy * dt); } if (it.x > 800 && it.y >= GY - 1 && it.x < 960) { delivered++; val += it.m; api.hit(Math.round(60 + it.m / 20), 870, 380, it.e); items.splice(items.indexOf(it), 1); spawnItem(); } }
          if (carry && carry.x > 800 && carry.y > GY - 90) { const it = carry; carry = null; delivered++; val += it.m; api.hit(Math.round(60 + it.m / 20), 870, 380, it.e); items.splice(items.indexOf(it), 1); spawnItem(); }
        },
        draw(g) {
          D.sky(g, 960, 540, '#F3EEFF', '#FFF7EC'); g.fillStyle = '#C8B89A'; g.fillRect(0, GY, 960, 70);
          g.fillStyle = '#7C858C'; g.fillRect(800, GY - 70, 150, 70); g.fillStyle = '#5A6168'; for (let k = 0; k < 6; k++) g.fillRect(808 + k * 24, GY - 70, 14, 12); D.text(g, IV.L(T('EZME', 'CRUSHER', 'PRESSE')), 875, GY - 30, { size: 14, weight: 700, color: '#fff', align: 'center' });
          g.fillStyle = '#E0A800'; g.fillRect(0, 52, 960, 14); g.fillRect(cx - 30, 44, 60, 22);
          const my = 60 + cable; g.strokeStyle = '#444'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, 66); g.lineTo(cx, my); g.stroke();
          g.fillStyle = off > 0 ? '#999' : '#7C5CBF'; D.rrect(g, cx - 32, my, 64, 22, 6); g.fill(); g.strokeStyle = '#C9A227'; g.lineWidth = 2; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(cx - 26 + k * 10, my + 2); g.lineTo(cx - 22 + k * 10, my + 20); g.stroke(); }
          if (B() > 0.5) { g.strokeStyle = `rgba(106,75,214,${Math.min(0.6, B() / 30)})`; for (let r = 1; r <= 2; r++) { g.beginPath(); g.ellipse(cx, my + 11, 40 + r * 14, 16 + r * 8, 0, 0, 7); g.stroke(); } }
          for (const it of items) { D.text(g, it.e, it.x, it.y - 26, { size: 40, align: 'center' }); H.chip(g, `${it.m} kg · ≥ ${f(it.req, 1)} mT`, it.x, it.y - 70, B() >= it.req ? C.green : C.red); }
          D.panel(g, 14, 84, 330, 96, { r: 12 }); D.text(g, `I = ${f(I, 2)} A`, 28, 106, { size: 18, weight: 700, color: C.orange });
          D.text(g, `B = μ₀·N·I/ℓ = ${f(B(), 2)} mT`, 28, 132, { size: 15, weight: 700, color: C.violet, font: 'mono' });
          D.text(g, IV.L(T('Bobin ısısı', 'Coil heat', 'Spulenwärme')), 28, 160, { size: 12, color: C.dim }); g.fillStyle = '#EEE'; g.fillRect(130, 154, 190, 12); g.fillStyle = heat > 75 ? C.red : C.orange; g.fillRect(130, 154, 190 * heat / 100, 12);
          H.timer(g, tl, TOT); H.chip(g, `♻️ ${delivered}`, 700, 25);
        },
      };
      function finish() { if (finish.done) return; finish.done = true; H.end(api, U.clamp(delivered / 6, 0, 1), IV.L(T(`${delivered} hurda taşındı`, `${delivered} scrap pieces moved`, `${delivered} Schrottteile bewegt`)), [IV.L(T('Akım makarasının ekseninde B = μ₀·N·I / ℓ. Bu vinçte (N = 500, ℓ = 0,25 m) her 1 A ≈ 2,5 mT alan oluşturur. Alan akımla doğru orantılıdır; akım ise bobinde ısı üretir, bu yüzden gereğinden fazla akım israftır.', 'Along a solenoid B = μ₀·N·I / ℓ. With N = 500, ℓ = 0.25 m every 1 A gives ≈ 2.5 mT. The field is proportional to the current, but current also heats the coil, so extra current is wasteful.', 'In einer Spule: B = μ₀·N·I / ℓ. Mit N = 500, ℓ = 0,25 m ergibt 1 A ≈ 2,5 mT. Das Feld ist proportional zum Strom – zu viel Strom heizt nur.'))]); }
    },
  };

  /* ================= 9) FOTOĞRAF SAFARİSİ (ince kenarlı mercek) ================= */
  X.lens = {
    canvas: true,
    howto: [T('Vizörde hayvanlar belirir; her birinin uzaklığı (d₀) yazar. Mercek odak uzaklığı f = 100 mm.', 'Animals appear in the viewfinder with their distance d₀. Lens focal length f = 100 mm.', 'Tiere erscheinen im Sucher mit Abstand d₀. Brennweite f = 100 mm.'), T('Sensör uzaklığını (dᵢ) <kbd>↑</kbd> <kbd>↓</kbd>, fare tekerleği ya da kaydırıcıyla ayarla: 1/f = 1/d₀ + 1/dᵢ. Net olunca hayvana tıkla ya da <kbd>Space</kbd>.', 'Set the sensor distance dᵢ with <kbd>↑</kbd> <kbd>↓</kbd>, mouse wheel or the slider: 1/f = 1/d₀ + 1/dᵢ. When it is sharp, click the animal or <kbd>Space</kbd>.', 'Stelle den Sensorabstand b mit <kbd>↑</kbd> <kbd>↓</kbd>, Mausrad oder Regler ein: 1/f = 1/g + 1/b. Scharf? Klicke das Tier oder <kbd>Leertaste</kbd>.'), T('Hayvanlar hareket eder; uzaklık değişince netlik de değişir!', 'Animals move – when distance changes, focus changes too!', 'Tiere bewegen sich – mit dem Abstand ändert sich die Schärfe!')],
    create(api) {
      const FMM = 100, TOT = 75; let tl = TOT, di = 110, aim = { x: 480, y: 300 }, animals = [], next = 0.5, shots = 0, q = 0, flash = 0;
      const KIND = [['🦊', 1], ['🦌', 1], ['🐻', 1.3], ['🦉', 1.2], ['🐿️', 1], ['🦩', 1.4], ['🐢', 1]];
      const prm = api.param({ label: 'dᵢ', min: 100, max: 130, step: 0.1, value: di, unit: 'mm', onChange: (v) => (di = v) });
      const row = api.row(); api.button('📸 ' + IV.L(T('Çek', 'Shoot', 'Auslösen')), () => snap(null), { host: row, primary: true });
      const need = (d0) => P.lensDi(FMM, d0 * 1000);
      function spawn() { const [e, rare] = U.pick(KIND); animals.push({ e, rare, d0: U.pick([0.5, 0.6, 0.8, 1, 1.5, 2, 3, 5]), x: U.rand(140, 820), y: U.rand(220, 420), vx: U.rand(-20, 20), vd: U.rand(-0.06, 0.06), life: 9 }); }
      function snap(p) { const pt = p || aim; let best = null, bd = 90; for (const a of animals) { const dd = Math.hypot(a.x - pt.x, a.y - pt.y); if (dd < bd) { bd = dd; best = a; } } flash = 0.25; api.sfx('click'); if (!best) { api.miss(pt.x, pt.y, IV.L(T('Boş kare', 'Empty shot', 'Leeres Bild'))); return; } const err = Math.abs(di - need(best.d0)); const s = U.clamp(1 - (err - 0.3) / 2.5, 0, 1); shots++; q += s * Math.min(1.2, best.rare); animals.splice(animals.indexOf(best), 1); if (s > 0) api.grade(s, best.x, best.y - 40, Math.round(100 * best.rare)); else api.miss(best.x, best.y - 40, IV.L(T('Bulanık!', 'Blurry!', 'Unscharf!'))); }
      return {
        onPointerMove(p) { aim = p; },
        onPointerDown(p) { aim = p; snap(p); },
        onKey(e) { if (e.key === ' ') { snap(null); return true; } if (e.key === 'ArrowUp') { di = U.clamp(di + 0.1, 100, 130); prm.value = di; return true; } if (e.key === 'ArrowDown') { di = U.clamp(di - 0.1, 100, 130); prm.value = di; return true; } },
        update(dt) {
          tl -= dt; if (tl <= 0) { tl = 0; return finish(); } flash = Math.max(0, flash - dt);
          next -= dt; if (next <= 0 && animals.length < 3) { spawn(); next = U.rand(2.5, 4); }
          for (const a of animals.slice()) { a.life -= dt; a.x = U.clamp(a.x + a.vx * dt, 100, 860); a.d0 = U.clamp(a.d0 + a.vd * dt, 0.5, 6); if (a.life <= 0) animals.splice(animals.indexOf(a), 1); }
        },
        draw(g) {
          D.sky(g, 960, 540, '#CDEFFF', '#F3FBE8'); g.fillStyle = '#A8D88A'; g.fillRect(0, 300, 960, 240); g.fillStyle = '#7CC36E'; g.beginPath(); g.moveTo(0, 320); for (let x = 0; x <= 960; x += 20) g.lineTo(x, 310 + Math.sin(x / 90) * 18); g.lineTo(960, 540); g.lineTo(0, 540); g.fill();
          D.text(g, '🌳', 80, 260, { size: 70 }); D.text(g, '🌲', 860, 250, { size: 80 }); D.text(g, '🌳', 700, 280, { size: 50 });
          for (const a of animals) { const err = Math.abs(di - need(a.d0)); const blur = Math.min(12, err * 3.5); const sz = U.clamp(80 / Math.sqrt(a.d0), 30, 110); if (blur > 0.4) { g.save(); g.globalAlpha = 0.22; for (let k = 0; k < 8; k++) { const an = k * Math.PI / 4; D.text(g, a.e, a.x + Math.cos(an) * blur * 1.6, a.y + Math.sin(an) * blur * 1.6, { size: sz, align: 'center' }); } g.restore(); } else D.text(g, a.e, a.x, a.y, { size: sz, align: 'center' }); H.chip(g, `d₀ = ${f(a.d0, 1)} m`, a.x, a.y + sz / 2 + 14, C.navy); }
          g.strokeStyle = 'rgba(29,43,54,.7)'; g.lineWidth = 2; g.strokeRect(aim.x - 40, aim.y - 30, 80, 60); g.beginPath(); g.moveTo(aim.x - 8, aim.y); g.lineTo(aim.x + 8, aim.y); g.moveTo(aim.x, aim.y - 8); g.lineTo(aim.x, aim.y + 8); g.stroke();
          g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 0, 960, 40); g.fillRect(0, 500, 960, 40);
          D.panel(g, 14, 52, 290, 70, { r: 12 }); D.text(g, `f = 100 mm · dᵢ = ${f(di, 1)} mm`, 28, 74, { size: 15, weight: 700, font: 'mono' }); D.text(g, `${IV.L(T('net uzaklık', 'sharp at', 'scharf bei'))} d₀ = ${di > 100.01 ? f(1 / (1 / FMM - 1 / di) / 1000, 2) + ' m' : '∞'}`, 28, 100, { size: 13, color: C.dim });
          if (flash > 0) { g.fillStyle = `rgba(255,255,255,${flash * 3})`; g.fillRect(0, 0, 960, 540); }
          H.timer(g, tl, TOT); H.chip(g, `📸 ${shots}`, 700, 25);
        },
      };
      function finish() { if (finish.done) return; finish.done = true; H.end(api, U.clamp(q / 7, 0, 1), IV.L(T(`${shots} fotoğraf çekildi`, `${shots} photos taken`, `${shots} Fotos gemacht`)), [IV.L(T('İnce kenarlı mercekte 1/f = 1/d₀ + 1/dᵢ. Cisim yaklaştıkça (d₀ küçüldükçe) net görüntü için sensör merceğe göre daha uzağa gitmelidir. Örnek: f = 100 mm, d₀ = 1 m → dᵢ ≈ 111,1 mm; d₀ = 0,5 m → dᵢ = 125 mm.', 'For a converging lens 1/f = 1/d₀ + 1/dᵢ. As the object comes closer (smaller d₀), the sensor must move farther from the lens. Example: f = 100 mm, d₀ = 1 m → dᵢ ≈ 111.1 mm; d₀ = 0.5 m → dᵢ = 125 mm.', 'Sammellinse: 1/f = 1/g + 1/b. Je näher das Objekt, desto weiter muss der Sensor weg. Beispiel: f = 100 mm, g = 1 m → b ≈ 111,1 mm; g = 0,5 m → b = 125 mm.'))]); }
    },
  };

  /* ================= 10) TAHTEREVALLİ KULESİ (tork) ================= */
  X.seesaw = {
    canvas: true,
    howto: [T('Sıradaki çocuğu tahterevalliye yerleştir: <kbd>←</kbd> <kbd>→</kbd> ile yer seç (ya da tahtaya dokun), <kbd>Space</kbd> ile oturt.', 'Seat the next child: pick a spot with <kbd>←</kbd> <kbd>→</kbd> (or tap the plank), <kbd>Space</kbd> to place.', 'Setze das nächste Kind: Platz mit <kbd>←</kbd> <kbd>→</kbd> wählen (oder tippen), <kbd>Leertaste</kbd>.'), T('Destek ortada. Her çocuk τ = G·d kadar tork yapar (sağ +, sol −). |Στ| 800 N·m’yi geçerse tahterevalli devrilir!', 'The pivot is in the middle. Each child makes torque τ = W·d (right +, left −). If |Στ| exceeds 800 N·m it tips over!', 'Der Drehpunkt ist in der Mitte. Jedes Kind erzeugt τ = G·d (rechts +, links −). Über |Στ| = 800 N·m kippt die Wippe!'), T('Bazı çocuklar sıkılıp iner; dengeyi korumak için hızlı düşün.', 'Some kids get bored and hop off – think fast to keep the balance.', 'Manche Kinder springen ab – denk schnell!')],
    create(api) {
      const LIM = 800, TOT = 80, S = 80, CX = 480, CY = 330; let tl = TOT, seats = [{ x: -2, w: 300 }], cur = 1, q = 0, n = 0, lives = 3, ang = 0, hop = 9; let queue = [];
      const KIDS = ['🧒', '👧', '👦', '🧑', '👱', '🧕'];
      const mk = () => ({ w: U.pick([200, 250, 300, 350, 400, 500, 600]), e: U.pick(KIDS) }); queue = [mk(), mk()];
      const tau = (list = seats) => list.reduce((s, k) => s + k.w * k.x, 0);
      const row = api.row(); api.button('◀', () => move(-1), { host: row, cls: 'big' }); api.button('⬇ ' + IV.L(T('Oturt', 'Place', 'Setzen')), place, { host: row, primary: true }); api.button('▶', () => move(1), { host: row, cls: 'big' });
      function move(d) { cur = U.clamp(cur + d * 0.5, -4, 4); if (cur === 0) cur = d > 0 ? 0.5 : -0.5; }
      function place() { if (seats.some((k) => k.x === cur)) { api.pop(CX + cur * S, CY - 90, IV.L(T('Dolu', 'Taken', 'Besetzt')), C.red); return; } const kid = queue.shift(); queue.push(mk()); seats.push({ x: cur, w: kid.w, e: kid.e }); n++; const t2 = tau(); if (Math.abs(t2) > LIM) { lives--; api.miss(CX, CY - 120, IV.L(T('Devrildi!', 'Tipped over!', 'Umgekippt!'))); api.sfx('crash'); seats = [{ x: -2, w: 300 }]; if (lives <= 0) return finish(); } else { const qq = 1 - Math.abs(t2) / LIM; q += qq; api.grade(qq, CX + cur * S, CY - 100); } }
      return {
        onKey(e) { if (e.key === 'ArrowLeft') { move(-1); return true; } if (e.key === 'ArrowRight') { move(1); return true; } if (e.key === ' ') { place(); return true; } },
        onPointerDown(p) { const x = Math.round((p.x - CX) / S * 2) / 2; if (x !== 0 && Math.abs(x) <= 4) { cur = x; if (p.y > CY - 140 && p.y < CY + 40) place(); } },
        update(dt) {
          tl -= dt; if (tl <= 0) { tl = 0; return finish(); }
          hop -= dt; if (hop <= 0 && seats.length > 2) { const i = U.randInt(1, seats.length - 1); const k = seats.splice(i, 1)[0]; api.pop(CX + k.x * S, CY - 80, `${k.e || '🧒'} 👋`, C.blue); hop = U.rand(6, 10); if (Math.abs(tau()) > LIM) { lives--; api.miss(CX, CY - 120, IV.L(T('Devrildi!', 'Tipped over!', 'Umgekippt!'))); seats = [{ x: -2, w: 300 }]; if (lives <= 0) return finish(); } }
          const target = U.clamp(tau() / LIM, -1, 1) * 0.3; ang += (target - ang) * Math.min(1, dt * 4);
        },
        draw(g) {
          D.sky(g, 960, 540, '#FFE7F2', '#FFF7E6'); g.fillStyle = '#9ED39A'; g.fillRect(0, 420, 960, 120); D.text(g, '🎡', 860, 250, { size: 120, align: 'center' }); D.text(g, '🎈', 120, 120, { size: 40 });
          g.fillStyle = '#5B6B76'; g.beginPath(); g.moveTo(CX, CY + 6); g.lineTo(CX - 36, 420); g.lineTo(CX + 36, 420); g.fill();
          g.save(); g.translate(CX, CY); g.rotate(ang); g.fillStyle = '#C98B4B'; D.rrect(g, -4.3 * S, -9, 8.6 * S, 18, 6); g.fill();
          for (let x = -4; x <= 4; x += 0.5) { if (x === 0) continue; g.fillStyle = x === cur ? C.orange : 'rgba(0,0,0,.2)'; g.fillRect(x * S - 2, -9, 4, 18); }
          seats.forEach((k) => { D.text(g, k.e || '🧒', k.x * S, -30, { size: 36, align: 'center' }); D.text(g, `${k.w}`, k.x * S, -62, { size: 12, weight: 700, align: 'center' }); });
          if (queue[0]) { g.globalAlpha = 0.45; D.text(g, queue[0].e, cur * S, -30, { size: 36, align: 'center' }); g.globalAlpha = 1; }
          g.restore();
          for (let x = -4; x <= 4; x++) D.text(g, `${Math.abs(x)} m`, CX + x * S, 440, { size: 11, color: C.dim, align: 'center', font: 'mono' });
          const t2 = tau(), pre = queue[0] ? t2 + queue[0].w * cur : t2;
          D.panel(g, 14, 52, 330, 100, { r: 12 }); D.text(g, `Στ = ${f(t2, 0)} N·m`, 28, 76, { size: 18, weight: 700, color: Math.abs(t2) > LIM * 0.7 ? C.red : C.green });
          D.text(g, `${IV.L(T('Sıradaki', 'Next', 'Nächstes'))}: ${queue[0].e} ${queue[0].w} N → ${cur > 0 ? '+' : ''}${f(cur, 1)} m`, 28, 102, { size: 14 });
          D.text(g, `${IV.L(T('Buraya koyarsan', 'If placed here', 'Hier gesetzt'))}: Στ = ${f(pre, 0)}`, 28, 126, { size: 13, color: Math.abs(pre) > LIM ? C.red : C.dim, font: 'mono' });
          D.text(g, `${IV.L(T('Sonra', 'Then', 'Danach'))}: ${queue[1].e} ${queue[1].w} N`, 28, 146, { size: 12, color: C.dim });
          g.fillStyle = '#EEE'; g.fillRect(360, 60, 220, 12); g.fillStyle = Math.abs(t2) > LIM * 0.7 ? C.red : C.green; g.fillRect(470, 60, 110 * U.clamp(t2 / LIM, -1, 1), 12); g.fillStyle = C.ink; g.fillRect(469, 54, 2, 24);
          H.timer(g, tl, TOT); H.hearts(g, lives, 3, 22, 26);
        },
      };
      function finish() { if (finish.done) return; finish.done = true; H.end(api, U.clamp(q / 12, 0, 1), IV.L(T(`${n} çocuk yerleştirildi`, `${n} kids seated`, `${n} Kinder gesetzt`)), [IV.L(T('Tork τ = F·d: kuvvet ile dönme eksenine olan dik uzaklığın çarpımı. Denge için Στ = 0 olmalı: 400 N’luk çocuk 2 m solda ise, 200 N’luk çocuk 4 m sağa oturmalı.', 'Torque τ = F·d: force times perpendicular distance to the pivot. Balance needs Στ = 0: a 400 N child 2 m left is balanced by a 200 N child 4 m right.', 'Drehmoment τ = F·d. Gleichgewicht: Στ = 0. Ein 400-N-Kind 2 m links wird von einem 200-N-Kind 4 m rechts ausgeglichen.'))]); }
    },
  };

  /* ================= 11) YAYLI ZIPLAYICI (esneklik potansiyel enerjisi) ================= */
  X.spring = {
    canvas: true,
    howto: [T('<kbd>Space</kbd>’i (ya da ekranı) basılı tut: yay sıkışır. Bırakınca zıplarsın. Bir üst platforma tam inmelisin.', 'Hold <kbd>Space</kbd> (or the screen): the spring compresses. Release to jump. Land exactly on the next platform.', 'Halte <kbd>Leertaste</kbd> (oder den Bildschirm): die Feder wird gestaucht. Loslassen = Sprung. Lande auf der nächsten Plattform.'), T('Zıplama yüksekliği h = η·½·k·x² / (m·g). k = 8000 N/m, m = 20 kg. Az sıkıştırırsan yetişemezsin; çok sıkıştırırsan tepedeki dikenlere çarparsın!', 'Jump height h = η·½·k·x² / (m·g). k = 8000 N/m, m = 20 kg. Too little and you fall short; too much and you hit the spikes above!', 'Sprunghöhe h = η·½·k·x² / (m·g). k = 8000 N/m, m = 20 kg. Zu wenig: zu kurz; zu viel: Stacheln oben!'), T('İleride yayın verimi düşer (η < 1).', 'Later the spring’s efficiency drops (η < 1).', 'Später sinkt der Wirkungsgrad (η < 1).')],
    create(api) {
      const K = 8000, M = 20, TOT = 85, PXM = 55; let tl = TOT, plats = [0], cur = 0, x = 0, charging = false, jump = null, cam = 0, lives = 3, q = 0;
      for (let i = 1; i <= 14; i++) plats.push(plats[i - 1] + U.pick([1, 1.5, 2, 2.5, 3, 3.5, 4]));
      const eta = () => (cur >= 5 ? 0.8 : 1), dh = () => plats[cur + 1] - plats[cur];
      const row = api.row(); H.hold(api, row, '🌀 ' + IV.L(T('Sık / bırak', 'Hold / release', 'Halten / loslassen')), () => (charging = !jump), release);
      function release() { if (!charging || jump) return; charging = false; const h = P.springH(K, x, M, eta()); jump = { h, t: 0, v0: Math.sqrt(2 * G * h), base: plats[cur] }; api.sfx('boost'); x = 0; }
      function land() { const h = jump.h, need = dh(); jump = null;
        if (h < need) api.miss(300, 300, IV.L(T('Yetişmedi', 'Too short', 'Zu kurz')) + ` (${f(h, 2)} m)`);
        else if (h > need + 1.2) { lives--; api.miss(300, 300, IV.L(T('Dikenler!', 'Spikes!', 'Stacheln!'))); api.sfx('crash'); if (lives <= 0) return finish(); }
        else { const qq = 1 - (h - need) / 1.2 * 0.5; q += qq; cur++; api.grade(qq, 300, 260); if (cur >= plats.length - 1) return finish(); } }
      return {
        onKey(e) { if (e.key === ' ') { if (!jump) charging = true; return true; } },
        onKeyUp(e) { if (e.key === ' ') release(); },
        onPointerDown() { if (!jump) charging = true; }, onPointerUp() { release(); },
        update(dt) {
          tl -= dt; if (tl <= 0) { tl = 0; return finish(); }
          if (charging && !jump) x = Math.min(0.5, x + 0.2 * dt);
          if (jump) { jump.t += dt; const y = jump.v0 * jump.t - 0.5 * G * jump.t * jump.t; jump.y = y; const need = dh(); if (jump.v0 * jump.t > 0 && jump.t > jump.v0 / G && (y <= (jump.h >= need && jump.h <= need + 1.2 ? need : 0))) land(); else if (jump.h > need + 1.2 && y >= need + 1.2) { jump.y = need + 1.2; land(); } }
          const target = plats[cur] * PXM - 120; cam += (target - cam) * Math.min(1, dt * 3);
        },
        draw(g) {
          const sky = U.clamp(plats[cur] / 40, 0, 1); D.sky(g, 960, 540, `hsl(${200 + sky * 30},70%,${80 - sky * 20}%)`, '#F4FBFF'); D.cloud(g, 700, 120, 1); D.cloud(g, 180, 200, 0.7);
          const Y = (h) => 470 - h * PXM + cam;
          for (let i = 0; i < plats.length; i++) { const y = Y(plats[i]); if (y < -40 || y > 580) continue; g.fillStyle = i === cur + 1 ? '#F4C430' : '#8B6B4A'; D.rrect(g, 220, y, 160, 14, 6); g.fill(); D.text(g, `${f(plats[i], 1)} m`, 200, y + 7, { size: 12, color: C.navy, align: 'right', font: 'mono', weight: 700 }); if (i === cur + 1) { const sy = Y(plats[i] + 1.2); g.fillStyle = '#7C858C'; for (let k = 0; k < 8; k++) { g.beginPath(); g.moveTo(224 + k * 20, sy); g.lineTo(234 + k * 20, sy + 14); g.lineTo(244 + k * 20, sy); g.fill(); } g.fillRect(220, sy - 6, 160, 6); } }
          const base = jump ? jump.base + Math.max(0, jump.y || 0) : plats[cur]; const py = Y(base);
          const comp = charging ? x / 0.5 : 0; g.strokeStyle = '#7C8B94'; g.lineWidth = 3; g.beginPath(); for (let k = 0; k <= 8; k++) g.lineTo(300 + (k % 2 ? -10 : 10), py - (30 * (1 - comp * 0.6) * k) / 8); g.stroke();
          D.text(g, '🦘', 300, py - 30 * (1 - comp * 0.6) - 24, { size: 44, align: 'center' });
          D.panel(g, 600, 60, 340, 120, { r: 12 }); D.text(g, `${IV.L(T('Sonraki platform', 'Next platform', 'Nächste Plattform'))}: +${f(dh(), 1)} m`, 616, 84, { size: 16, weight: 700 });
          D.text(g, `x = ${f(x * 100, 1)} cm · E = ½kx² = ${f(0.5 * K * x * x, 1)} J`, 616, 110, { size: 14, font: 'mono' });
          D.text(g, `k = ${K} N/m · m = ${M} kg · η = ${IV.lang === 'en' ? '' : '%'}${f(eta() * 100, 0)}${IV.lang === 'en' ? '%' : ''}`, 616, 134, { size: 13, color: C.dim });
          D.text(g, IV.L(T('Dikenler platformun 1,2 m üstünde', 'Spikes 1.2 m above the platform', 'Stacheln 1,2 m über der Plattform')), 616, 158, { size: 12, color: C.red });
          H.timer(g, tl, TOT); H.hearts(g, lives, 3, 22, 26); H.chip(g, `🏔️ ${cur}`, 700, 25);
        },
      };
      function finish() { if (finish.done) return; finish.done = true; H.end(api, U.clamp(q / 9, 0, 1), IV.L(T(`${cur} platform tırmanıldı`, `${cur} platforms climbed`, `${cur} Plattformen erklommen`)), [IV.L(T('Yayda depolanan enerji E = ½·k·x². Verimle η·½·k·x² = m·g·h. Bu yayla (k = 8000 N/m, m = 20 kg) 2 m zıplamak için x = √(2·m·g·h / k) ≈ 31,6 cm gerekir. Sıkışma 2 katına çıkınca yükseklik 4 katına çıkar.', 'Stored spring energy E = ½·k·x². With efficiency η·½·k·x² = m·g·h. For a 2 m jump here (k = 8000 N/m, m = 20 kg) x = √(2·m·g·h / k) ≈ 31.6 cm. Double the compression → four times the height.', 'Federenergie E = ½·k·x². Mit Wirkungsgrad: η·½·k·x² = m·g·h. Für 2 m hier: x = √(2·m·g·h / k) ≈ 31,6 cm. Doppelte Stauchung → vierfache Höhe.'))]); }
    },
  };

  /* ================= 12) LAZER KASASI (çift yarıkta girişim) ================= */
  const LASERS = [{ n: T('Kırmızı', 'Red', 'Rot'), nm: 650, c: '#FF3B3B' }, { n: T('Yeşil', 'Green', 'Grün'), nm: 532, c: '#2EE66B' }, { n: T('Mavi', 'Blue', 'Blau'), nm: 450, c: '#3B7BFF' }];
  X.slit = {
    canvas: true,
    howto: [T('Dr. Entropi’nin kasası ışık sensörleriyle kilitli. Yeşil sensörlere AYDINLIK saçak, kırmızı sensörlere KARANLIK saçak gelmeli.', 'Dr. Entropy’s vault is locked with light sensors. Green sensors need BRIGHT fringes, red ones DARK fringes.', 'Dr. Entropies Tresor hat Lichtsensoren. Grüne brauchen HELLE Streifen, rote DUNKLE.'), T('Yarıklar arası uzaklığı (d) <kbd>↑</kbd> <kbd>↓</kbd> ya da kaydırıcıyla ayarla. Saçak aralığı Δx = λ·L / d. Doğru desen 1,5 s tutulunca kilit açılır; bekçi gelmeden yetiş!', 'Adjust slit separation d with <kbd>↑</kbd> <kbd>↓</kbd> or the slider. Fringe spacing Δx = λ·L / d. Hold the right pattern for 1.5 s to open the lock – before the guard comes!', 'Stelle den Spaltabstand d mit <kbd>↑</kbd> <kbd>↓</kbd> oder Regler ein. Δx = λ·L / d. 1,5 s halten öffnet das Schloss – bevor der Wächter kommt!')],
    create(api) {
      let round = 0, task = null, d = 0.3, hold = 0, tl = 25, q = 0, prm = null, done = false;
      function next() { round++; if (round > 5) return finish(); api.setRound(round, 5); const las = U.pick(LASERS), L2 = U.pick([1, 1.5, 2]), dt = U.pick([0.2, 0.25, 0.4, 0.5, 0.8, 1]); task = { las, L: L2, dt, dx: P.fringe(las.nm, L2, dt) }; hold = 0; tl = 25; api.clearControls(); prm = api.param({ label: 'd', min: 0.05, max: 2, step: 0.01, value: 0.3, unit: 'mm', onChange: (v) => (d = v) }); d = 0.3; }
      const I = (ymm, dx) => Math.pow(Math.cos(Math.PI * ymm / dx), 2);
      return {
        start: next,
        onKey(e) { if (e.key === 'ArrowUp') { d = U.clamp(U.round(d + 0.01, 2), 0.05, 2); prm.value = d; return true; } if (e.key === 'ArrowDown') { d = U.clamp(U.round(d - 0.01, 2), 0.05, 2); prm.value = d; return true; } },
        update(dt) {
          if (!task || done) return; tl -= dt; const dx = P.fringe(task.las.nm, task.L, d);
          const ok = [1, 2].every((k) => I(k * task.dx, dx) > 0.85) && [0.5, 1.5].every((k) => I(k * task.dx, dx) < 0.15);
          if (ok) { hold += dt; if (hold >= 1.5) { const qq = 0.5 + 0.5 * U.clamp(tl / 25, 0, 1); q += qq; api.hit(Math.round(100 * qq), 830, 120, '🔓'); IV.Sfx.play('open'); next(); } } else hold = Math.max(0, hold - dt * 2);
          if (tl <= 0) { api.miss(830, 120, '🚨'); IV.Sfx.play('zap'); next(); }
        },
        draw(g) {
          D.sky(g, 960, 540, '#1C2238', '#2B3456'); if (!task) return; const ly = 270, PXmm = U.clamp(105 / task.dx, 4, 60); const dx = P.fringe(task.las.nm, task.L, d);
          g.fillStyle = '#AAB'; D.rrect(g, 40, ly - 20, 90, 40, 6); g.fill(); g.fillStyle = task.las.c; g.globalAlpha = 0.6; g.fillRect(130, ly - 3, 200, 6); g.globalAlpha = 1;
          g.fillStyle = '#CCD'; g.fillRect(330, ly - 120, 10, 240); const sep = U.clamp(d * 25, 3, 50); g.fillStyle = '#1C2238'; g.fillRect(330, ly - sep - 3, 10, 6); g.fillRect(330, ly + sep - 3, 10, 6);
          g.fillStyle = '#3A4268'; g.fillRect(780, 30, 90, 480);
          for (let y = 30; y < 510; y += 2) { const mm = (y - ly) / PXmm; g.fillStyle = task.las.c; g.globalAlpha = I(mm, dx); g.fillRect(780, y, 90, 2); } g.globalAlpha = 1;
          g.strokeStyle = task.las.c; g.globalAlpha = 0.18; for (let k = 0; k < 12; k++) { g.beginPath(); g.moveTo(340, ly); g.lineTo(780, 40 + k * 40); g.stroke(); } g.globalAlpha = 1;
          [-2, -1, 1, 2].forEach((k) => { const y = ly + k * task.dx * PXmm; if (y > 30 && y < 510) { const lit = I(k * task.dx, dx) > 0.85; g.fillStyle = lit ? '#7CF0A0' : '#2E6B45'; g.beginPath(); g.arc(890, y, 10, 0, 7); g.fill(); } });
          [-1.5, -0.5, 0.5, 1.5].forEach((k) => { const y = ly + k * task.dx * PXmm; if (y > 30 && y < 510) { const bad = I(k * task.dx, dx) > 0.15; g.fillStyle = bad ? '#FF4D4D' : '#6B2E2E'; g.beginPath(); g.arc(890, y, 8, 0, 7); g.fill(); } });
          D.panel(g, 20, 60, 300, 118, { r: 12 }); D.text(g, `${IV.L(task.las.n)} · λ = ${task.las.nm} nm`, 36, 82, { size: 15, weight: 700 }); D.text(g, `L = ${f(task.L, 1)} m · d = ${f(d, 2)} mm`, 36, 106, { size: 14, font: 'mono' }); D.text(g, `Δx = λ·L/d = ${f(dx, 2)} mm`, 36, 130, { size: 14, font: 'mono', color: C.violet }); D.text(g, `${IV.L(T('gereken', 'needed', 'nötig'))}: ${f(task.dx, 2)} mm`, 36, 154, { size: 13, color: '#7CF0A0' });
          g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(380, 470, 300, 12); g.fillStyle = '#7CF0A0'; g.fillRect(380, 470, 300 * hold / 1.5, 12); D.text(g, '🔐', 360, 476, { size: 18, align: 'center' });
          const gx = 420 + (1 - tl / 25) * 280; D.text(g, '💂', gx, 440, { size: 30, align: 'center' }); H.timer(g, tl, 25);
        },
      };
      function finish() { if (done) return; done = true; H.end(api, U.clamp(q / 5, 0, 1), IV.L(T('Kasa soygunu bitti!', 'Vault heist over!', 'Tresorknacken beendet!')), [IV.L(T('Çift yarıkta ardışık aydınlık saçaklar arası uzaklık Δx = λ·L / d. Yarıklar birbirine yaklaştıkça (d küçüldükçe) saçaklar açılır; dalga boyu büyüdükçe (kırmızı) de açılır.', 'In a double slit the bright fringes are Δx = λ·L / d apart. Bringing the slits closer (smaller d) spreads the fringes; a longer wavelength (red) spreads them too.', 'Beim Doppelspalt liegen helle Streifen Δx = λ·L / d auseinander. Kleineres d oder größere Wellenlänge (rot) spreizt das Muster.'))]); }
    },
  };

  /* ================= 13) FOTON AVCISI (fotoelektrik olay) ================= */
  const AMMO = [{ n: T('Kırmızı', 'Red', 'Rot'), nm: 700, c: '#FF3B3B' }, { n: T('Sarı', 'Yellow', 'Gelb'), nm: 580, c: '#FFD43B' }, { n: T('Yeşil', 'Green', 'Grün'), nm: 530, c: '#2EE66B' }, { n: T('Mavi', 'Blue', 'Blau'), nm: 450, c: '#3B7BFF' }, { n: T('Mor', 'Violet', 'Violett'), nm: 400, c: '#9B5BFF' }, { n: 'UV', nm: 250, c: '#E0B3FF' }];
  const METALS = [{ s: 'Cs', W: 2.1 }, { s: 'Na', W: 2.3 }, { s: 'Ca', W: 2.9 }, { s: 'Zn', W: 4.3 }];
  X.photo = {
    canvas: true,
    howto: [T('Dr. Entropi’nin robotları metal zırhlı. <kbd>1</kbd>–<kbd>6</kbd> ile ışık rengini seç, nişan al ve tıkla (ya da <kbd>←</kbd><kbd>→</kbd> + <kbd>Space</kbd>).', 'Dr. Entropy’s robots wear metal armour. Pick a colour with <kbd>1</kbd>–<kbd>6</kbd>, aim and click (or <kbd>←</kbd><kbd>→</kbd> + <kbd>Space</kbd>).', 'Dr. Entropies Roboter tragen Metallrüstung. Farbe mit <kbd>1</kbd>–<kbd>6</kbd>, zielen und klicken (oder <kbd>←</kbd><kbd>→</kbd> + <kbd>Leertaste</kbd>).'), T('Foton enerjisi E (eV) ≈ 1240 / λ (nm). Hasar = E − bağlanma enerjisi. E bağlanma enerjisinden küçükse, kaç kez ateş edersen et etkisi olmaz!', 'Photon energy E (eV) ≈ 1240 / λ (nm). Damage = E − work function. If E is below the work function, firing more changes nothing!', 'Photonenenergie E (eV) ≈ 1240 / λ (nm). Schaden = E − Austrittsarbeit. Liegt E darunter, hilft auch Dauerfeuer nicht!'), T('UV mermisi sınırlı; gerektiğinde kullan.', 'UV ammo is limited – use it wisely.', 'UV-Munition ist begrenzt – setze sie klug ein.')],
    create(api) {
      const TOT = 80; let tl = TOT, sel = 2, ang = -Math.PI / 2, shots = [], bots = [], next = 1, spawned = 0, killed = 0, lives = 3, uv = 10, uvT = 0, cool = 0;
      const row = api.row(); AMMO.forEach((a, i) => { const b = api.button(`${i + 1} ${IV.L(a.n)}`, () => (sel = i), { host: row }); b.style.borderColor = a.c; });
      function fire() { if (cool > 0) return; if (sel === 5) { if (uv <= 0) { api.pop(480, 440, IV.L(T('UV bitti!', 'No UV left!', 'Kein UV mehr!')), C.red); return; } uv--; } cool = 0.18; shots.push({ x: 480 + Math.cos(ang) * 40, y: 500 + Math.sin(ang) * 40, vx: Math.cos(ang) * 700, vy: Math.sin(ang) * 700, a: AMMO[sel] }); api.sfx('zap'); }
      return {
        onPointerMove(p) { ang = Math.atan2(p.y - 500, p.x - 480); }, onPointerDown(p) { ang = Math.atan2(p.y - 500, p.x - 480); fire(); },
        onKey(e) { const n = parseInt(e.key, 10); if (n >= 1 && n <= 6) { sel = n - 1; return true; } if (e.key === ' ') { fire(); return true; } },
        update(dt) {
          tl -= dt; if (tl <= 0) { tl = 0; return finish(); } cool -= dt; uvT += dt; if (uvT > 6) { uvT = 0; uv = Math.min(10, uv + 1); }
          const k = api.keys; if (k.has('ArrowLeft')) ang -= 2 * dt; if (k.has('ArrowRight')) ang += 2 * dt; ang = U.clamp(ang, -Math.PI + 0.15, -0.15);
          next -= dt; if (next <= 0) { const mt = U.pick(METALS); bots.push({ x: U.rand(80, 880), y: -30, vx: U.rand(-25, 25), vy: U.rand(26, 40), mt, hp: U.pick([2, 3, 4]), max: 0, hit: 0 }); bots[bots.length - 1].max = bots[bots.length - 1].hp; spawned++; next = U.rand(1.6, 2.6); }
          for (const s of shots) { s.x += s.vx * dt; s.y += s.vy * dt; }
          for (const b of bots) { b.x = U.clamp(b.x + b.vx * dt, 40, 920); b.y += b.vy * dt; b.hit = Math.max(0, b.hit - dt); }
          for (const s of shots) for (const b of bots) if (!s.dead && b.hp > 0 && Math.hypot(s.x - b.x, s.y - b.y) < 30) { s.dead = true; const E = P.photonEV(s.a.nm), dmg = E - b.mt.W; if (dmg <= 0) { api.pop(b.x, b.y - 36, IV.L(T('Etkisiz! E < W', 'No effect! E < W', 'Wirkungslos! E < W')), C.red, 16); b.hit = 0.3; } else { b.hp -= dmg; api.pop(b.x, b.y - 36, `−${f(dmg, 2)} eV`, C.blue, 16); if (b.hp <= 0) { killed++; api.hit(100, b.x, b.y, '💥'); api.burst(b.x, b.y, C.violet, 20); } } }
          shots = shots.filter((s) => !s.dead && s.y > -20 && s.x > -20 && s.x < 980);
          for (const b of bots) if (b.hp > 0 && b.y > 470) { b.hp = 0; lives--; api.miss(b.x, 440, '🏙️💥'); if (lives <= 0) return finish(); }
          bots = bots.filter((b) => b.hp > 0);
        },
        draw(g) {
          D.sky(g, 960, 540, '#E6E9FF', '#FFFFFF'); g.fillStyle = '#C9D3E8'; for (let i = 0; i < 9; i++) g.fillRect(i * 110 + 10, 470 - (i % 3) * 20 - 40, 80, 120); g.fillStyle = '#9AA6C0'; g.fillRect(0, 490, 960, 50);
          for (const b of bots) { g.save(); if (b.hit) { g.shadowColor = '#FF4D4D'; g.shadowBlur = 20; } D.text(g, '🤖', b.x, b.y, { size: 40, align: 'center' }); g.restore(); H.chip(g, `${b.mt.s} · W = ${f(b.mt.W, 1)} eV`, b.x, b.y - 34, C.navy); g.fillStyle = '#ddd'; g.fillRect(b.x - 22, b.y + 22, 44, 5); g.fillStyle = C.green; g.fillRect(b.x - 22, b.y + 22, 44 * b.hp / b.max, 5); }
          for (const s of shots) { g.strokeStyle = s.a.c; g.lineWidth = 4; g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x - s.vx * 0.02, s.y - s.vy * 0.02); g.stroke(); }
          g.save(); g.translate(480, 500); g.rotate(ang); g.fillStyle = '#5B6B76'; D.rrect(g, 0, -9, 46, 18, 6); g.fill(); g.fillStyle = AMMO[sel].c; g.fillRect(40, -6, 8, 12); g.restore(); g.fillStyle = '#3A4650'; g.beginPath(); g.arc(480, 500, 22, 0, 7); g.fill();
          const a = AMMO[sel], E = P.photonEV(a.nm); D.panel(g, 14, 52, 300, 70, { r: 12 }); D.text(g, `${IV.L(a.n)} · λ = ${a.nm} nm`, 28, 74, { size: 15, weight: 700, color: a.c === '#FFD43B' ? '#B38F00' : a.c }); D.text(g, `E = 1240 / λ = ${f(E, 2)} eV ${sel === 5 ? `· UV ×${uv}` : ''}`, 28, 100, { size: 14, font: 'mono' });
          H.timer(g, tl, TOT); H.hearts(g, lives, 3, 22, 26); H.chip(g, `💥 ${killed}`, 700, 25);
        },
      };
      function finish() { if (finish.done) return; finish.done = true; const perf = 0.8 * Math.min(1, killed / 15) + 0.2 * lives / 3; H.end(api, U.clamp(perf, 0, 1), IV.L(T(`${killed} robot durduruldu`, `${killed} robots stopped`, `${killed} Roboter gestoppt`)), [IV.L(T('Fotoelektrik olayda elektron koparmak tek bir fotonun enerjisine bağlıdır: E = h·f. E, metalin bağlanma enerjisinden küçükse ışık ne kadar şiddetli olursa olsun elektron kopmaz. Kırmızı ışık (1,77 eV) hiçbir zırhı delemedi; UV (4,96 eV) çinkoyu (4,3 eV) bile delebilir.', 'In the photoelectric effect, ejection depends on a single photon’s energy E = h·f. If E is below the work function, no electrons leave however intense the light. Red light (1.77 eV) beat no armour; UV (4.96 eV) even beats zinc (4.3 eV).', 'Beim Photoeffekt zählt die Energie eines Photons E = h·f. Liegt sie unter der Austrittsarbeit, löst auch helles Licht nichts aus. Rot (1,77 eV) half nie; UV (4,96 eV) schafft sogar Zink (4,3 eV).'))]); }
    },
  };
})();
