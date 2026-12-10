/* PhysicsHaven — uzay: roket fırlatma oyunu, gezegen haritası, gezegen yüzeyleri ve uzaylılar */
(function () {
  'use strict';
  const IV = window.IV, U = IV.U, C = IV.C, D = IV.D, L = IV.L, H = IV.GH;
  const T = (tr, en, de) => [tr, en, de];
  const f = (v, d = 2) => U.fmt(v, d);

  /* ---------- ek görevler (karneye girmez, puan/jeton verir) ---------- */
  IV.EXTRA = IV.EXTRA || {};
  IV.EXTRA.space_rocket = { mission: { id: 'space_rocket', type: 'lab', icon: '🚀', title: T('Roket Fırlatma', 'Rocket Launch', 'Raketenstart'), data: { exp: 'rocket' } }, unit: { id: 'space', name: T('Uzay Limanı', 'Spaceport', 'Raumhafen'), place: T('Uzay Limanı', 'Spaceport', 'Raumhafen'), who: 'kuark', track: 'prelude' } };
  const oldM = IV.missionById, oldU = IV.unitOf;
  IV.missionById = (mid) => (IV.EXTRA[mid] ? IV.EXTRA[mid].mission : oldM(mid));
  IV.unitOf = (mid) => (IV.EXTRA[mid] ? IV.EXTRA[mid].unit : oldU(mid));

  /* ================= ROKET FIRLATMA ================= */
  IV.EXP.rocket = {
    canvas: true,
    howto: [T('<kbd>↑</kbd> / <kbd>↓</kbd> (ya da düğmeler) ile motor gücünü ayarla. Hedef: 100 km yükseklikteki uzay sınırına (Kármán hattı) ulaşmak.', 'Set engine throttle with <kbd>↑</kbd> / <kbd>↓</kbd> (or the buttons). Goal: reach the edge of space at 100 km (Kármán line).', 'Regle den Schub mit <kbd>↑</kbd> / <kbd>↓</kbd> (oder Knöpfen). Ziel: die Weltraumgrenze in 100 km Höhe (Kármán-Linie).'), T('Net kuvvet F<sub>net</sub> = itki − ağırlık; ivme a = F<sub>net</sub> / m. Yakıt yandıkça kütle azalır, ivme artar. Astronotlar 4g’den fazlasına dayanamaz!', 'Net force = thrust − weight; a = F<sub>net</sub> / m. As fuel burns, mass drops and acceleration grows. The crew can’t stand more than 4g!', 'Nettokraft = Schub − Gewicht; a = F / m. Mit sinkender Masse steigt a. Mehr als 4g hält die Crew nicht aus!'), T('Alçak irtifada çok hızlı gidersen hava direnci (dinamik basınç) roketi sarsar. Yakıtı idareli kullan. Zaman 4 kat hızlı akar.', 'Going too fast low in the atmosphere shakes the rocket (dynamic pressure). Save fuel. Time runs 4× faster.', 'Zu schnell in dichter Luft schüttelt die Rakete (Staudruck). Spare Treibstoff. Die Zeit läuft 4× schneller.')],
    create(api) {
      const DRY = 30000, FUEL0 = 70000, FMAX = 2.4e6, BURN = 700, G0 = 9.8, RE = 6.371e6, TW = 4, QMAX = 35000, GOAL = 100000;
      let fuel = FUEL0, thr = 0.6, h = 0, v = 0, a = 0, t = 0, hull = 100, gT = 0, qT = 0, done = false, up = 0, dn = 0, maxG = 0, trail = [], stars = [];
      for (let i = 0; i < 80; i++) stars.push([Math.random() * 960, Math.random() * 540, Math.random()]);
      const row = api.row(); H.hold(api, row, '▼ ' + IV.L(T('Güç azalt', 'Throttle −', 'Schub −')), () => (dn = 1), () => (dn = 0)); H.hold(api, row, '▲ ' + IV.L(T('Güç artır', 'Throttle +', 'Schub +')), () => (up = 1), () => (up = 0));
      api.button('✂️ ' + IV.L(T('Motoru kes', 'Cut engine', 'Triebwerk aus')), () => (thr = 0), { host: row });
      const rho = (hh) => 1.225 * Math.exp(-hh / 8500);
      return {
        update(dt) {
          if (done) return; const k = api.keys; if (k.has('ArrowUp') || k.has('w') || up) thr += 0.6 * dt; if (k.has('ArrowDown') || k.has('s') || dn) thr -= 0.6 * dt; thr = U.clamp(thr, 0, 1); if (fuel <= 0) thr = 0;
          for (let i = 0; i < 4; i++) { const st = dt * TW / 4; t += st; const m = DRY + fuel; const g = G0 * Math.pow(RE / (RE + h), 2); const F = FMAX * thr; const drag = 0.5 * rho(h) * v * Math.abs(v) * 0.4 * 10; a = (F - m * g - drag) / m; v += a * st; h += v * st; fuel = Math.max(0, fuel - BURN * thr * st); if (h < 0) { h = 0; if (v < 0) v = 0; }
            const gl = (a + g) / G0; maxG = Math.max(maxG, gl); if (gl > 4) { hull -= (gl - 4) * 6 * st; gT += st; }
            const q = 0.5 * rho(h) * v * v; if (q > QMAX) { hull -= (q - QMAX) / QMAX * 25 * st; qT += st; api.shake(4); } }
          if (Math.random() < 0.5) trail.push({ x: 480 + U.rand(-6, 6), y: 360, life: 1, s: thr });
          for (const p of trail) { p.life -= dt * 1.5; p.y += 140 * dt; } while (trail.length && trail[0].life <= 0) trail.shift();
          if (hull <= 0) return end(false, IV.L(T('Roket parçalandı!', 'The rocket broke apart!', 'Die Rakete ist zerbrochen!')));
          if (h >= GOAL) return end(true);
          if (t > 5 && v < 0 && fuel <= 0) return end(false, IV.L(T('Yakıt bitti, roket geri düşüyor.', 'Out of fuel – falling back.', 'Kein Treibstoff – Rakete fällt zurück.')));
          if (t > 5 && v < 0 && thr === 0 && h > 1000) return end(false, IV.L(T('Motor kapalı, roket düşüyor.', 'Engine off – falling.', 'Triebwerk aus – Absturz.')));
        },
        draw(g) {
          const sky = U.clamp(h / 60000, 0, 1); const top = `rgb(${Math.round(120 * (1 - sky) + 8)},${Math.round(190 * (1 - sky) + 10)},${Math.round(245 * (1 - sky) + 30)})`; D.sky(g, 960, 540, top, `rgb(${Math.round(200 * (1 - sky) + 20)},${Math.round(230 * (1 - sky) + 20)},${Math.round(255 * (1 - sky) + 50)})`);
          if (sky > 0.3) for (const [x, y, b] of stars) { g.fillStyle = `rgba(255,255,255,${(sky - 0.3) * b})`; g.fillRect(x, y, 2, 2); }
          const gy = 420 + Math.min(h, 3000) * 0.4; if (gy < 560) { g.fillStyle = '#86C66F'; g.fillRect(0, gy, 960, 560 - gy); g.fillStyle = '#9AA6B1'; g.fillRect(420, gy - 8, 120, 8); }
          for (let c = 0; c < 4; c++) { const cy = ((c * 160 + h * 0.08) % 700) - 80; if (h < 12000) D.cloud(g, 150 + c * 210, cy, 0.9); }
          for (const p of trail) { g.globalAlpha = p.life * 0.7; g.fillStyle = p.life > 0.6 ? '#FFD34D' : '#BBB'; g.beginPath(); g.arc(p.x, p.y, 6 + (1 - p.life) * 14 * (0.4 + p.s), 0, 7); g.fill(); } g.globalAlpha = 1;
          g.save(); g.translate(480, 300); g.fillStyle = '#F4F6F8'; D.rrect(g, -16, -70, 32, 120, 10); g.fill(); g.fillStyle = C.red; g.beginPath(); g.moveTo(-16, -60); g.quadraticCurveTo(0, -110, 16, -60); g.fill(); g.fillStyle = '#3B4BC8'; g.beginPath(); g.arc(0, -30, 7, 0, 7); g.fill(); g.fillStyle = C.red; g.beginPath(); g.moveTo(-16, 30); g.lineTo(-30, 54); g.lineTo(-16, 50); g.fill(); g.beginPath(); g.moveTo(16, 30); g.lineTo(30, 54); g.lineTo(16, 50); g.fill();
          if (thr > 0 && fuel > 0) { g.fillStyle = '#FFB020'; g.beginPath(); g.moveTo(-10, 50); g.lineTo(0, 50 + 30 + thr * 40 + Math.random() * 10); g.lineTo(10, 50); g.fill(); }
          g.restore();
          // gösterge
          D.panel(g, 14, 52, 280, 190, { r: 12 });
          const m = DRY + fuel, gl = (a + 9.8) / 9.8, q = 0.5 * rho(h) * v * v;
          const rows = [[IV.L(T('Yükseklik', 'Altitude', 'Höhe')), `${f(h / 1000, 1)} km`, C.ink], [IV.L(T('Hız', 'Speed', 'Tempo')), `${f(v, 0)} m/s`, C.ink], ['a', `${f(a, 1)} m/s²`, C.violet], [IV.L(T('Yük (g)', 'Load (g)', 'Last (g)')), `${f(gl, 2)} g`, gl > 4 ? C.red : gl > 3.3 ? C.orange : C.green], [IV.L(T('Kütle', 'Mass', 'Masse')), `${f(m / 1000, 1)} t`, C.ink], [IV.L(T('Dinamik basınç', 'Dyn. pressure', 'Staudruck')), `${f(q / 1000, 1)} kPa`, q > QMAX ? C.red : C.dim]];
          rows.forEach(([k2, val, col], i) => { D.text(g, k2, 28, 76 + i * 26, { size: 13, color: C.dim }); D.text(g, val, 280, 76 + i * 26, { size: 15, weight: 700, color: col, align: 'right', font: 'mono' }); });
          // gaz kolu, yakıt, gövde
          const bar = (x, label, fr, col) => { D.panel(g, x, 52, 46, 250, { r: 10 }); g.fillStyle = '#EEE'; g.fillRect(x + 14, 66, 18, 200); g.fillStyle = col; g.fillRect(x + 14, 66 + 200 * (1 - fr), 18, 200 * fr); D.text(g, label, x + 23, 284, { size: 11, align: 'center', weight: 700 }); };
          bar(800, IV.L(T('Güç', 'Thr.', 'Schub')), thr, C.orange); bar(852, '⛽', fuel / FUEL0, C.blue); bar(904, '🛡️', hull / 100, hull > 40 ? C.green : C.red);
          // irtifa çubuğu
          g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(330, 60, 6, 420); g.fillStyle = C.yellow; g.fillRect(326, 60 + 420 * (1 - Math.min(1, h / GOAL)) - 3, 14, 6); D.text(g, '100 km', 344, 64, { size: 11, color: sky > 0.5 ? '#fff' : C.ink, font: 'mono' });
          D.text(g, `F = ${f(FMAX * thr / 1e6, 2)} MN · G = ${f(m * 9.8 / 1e6, 2)} MN`, 480, 520, { size: 14, align: 'center', weight: 700, color: sky > 0.5 ? '#fff' : C.ink, font: 'mono' });
        },
      };
      function end(ok, why) {
        if (done) return; done = true; const fuelFr = fuel / FUEL0;
        const perf = ok ? U.clamp(0.62 + 0.25 * Math.min(1, fuelFr / 0.08) + 0.13 * hull / 100, 0, 1) : U.clamp(0.4 * h / GOAL, 0, 0.44);
        if (ok) { api.hit(300, 480, 200, '🌌'); const p = IV.Store.profile(); p.space = p.space || { launched: false, visited: {} }; p.space.launched = true; IV.Store.save(); }
        H.end(api, perf, ok ? IV.L(T('Uzaya ulaştın! 🌌', 'You reached space! 🌌', 'Du bist im All! 🌌')) : why, [ok ? IV.L(T(`Kalan yakıt: %${f(fuelFr * 100, 0)} · en yüksek yük: ${f(maxG, 1)} g. Artık Uzay Limanı’ndaki gezegen haritasından Ay’a, Mars’a ve ötesine gidebilirsin!`, `Fuel left: ${f(fuelFr * 100, 0)}% · peak load: ${f(maxG, 1)} g. You can now travel to the Moon, Mars and beyond from the Spaceport’s planet map!`, `Resttreibstoff: ${f(fuelFr * 100, 0)} % · max. Last: ${f(maxG, 1)} g. Jetzt kannst du über die Planetenkarte zum Mond, Mars und weiter fliegen!`)) : IV.L(T(`Ulaşılan yükseklik: ${f(h / 1000, 1)} km.`, `Altitude reached: ${f(h / 1000, 1)} km.`, `Erreichte Höhe: ${f(h / 1000, 1)} km.`)), IV.L(T('Roketin ivmesi a = (F − m·g) / m. Yakıt yandıkça m küçülür; aynı itkiyle ivme büyür, bu yüzden sonlara doğru gazı kısmak gerekir. Bu, Newton’un 2. ve 3. yasalarının birlikte çalışmasıdır.', 'Rocket acceleration a = (F − m·g) / m. Burning fuel lowers m, so the same thrust gives more acceleration – that’s why you throttle down late in the flight. Newton’s 2nd and 3rd laws together.', 'Raketenbeschleunigung a = (F − m·g) / m. Sinkt m, steigt a – deshalb drosselt man spät im Flug. Newtons 2. und 3. Gesetz zusammen.'))]);
      }
    },
  };

  /* ================= GEZEGENLER ================= */
  const ALIENS = {
    moon: { e: '👽', name: T('Lunix', 'Lunix', 'Lunix'), col: '#9AA6B1', sky: ['#0B0F1E', '#262B3D'], ground: '#C9CDD3', home: T('Ben Ay’ın tozlu kraterlerinde yaşıyorum. Burada hava yok, o yüzden ses de yok; sana telsizle konuşuyorum! Gündüz 120 °C, gece −170 °C olur.', 'I live in the dusty craters of the Moon. No air here, so no sound – I’m talking to you by radio! Days reach 120 °C, nights −170 °C.', 'Ich wohne in den Kratern des Mondes. Keine Luft, also kein Schall – ich funke dir! Tags 120 °C, nachts −170 °C.'), food: T('Güneş ışığı yerim, foton foton 😋', 'I eat sunlight, photon by photon 😋', 'Ich esse Sonnenlicht, Photon für Photon 😋') },
    mars: { e: '👾', name: T('Zorba-3', 'Zorba-3', 'Zorba-3'), col: '#D9653B', sky: ['#E8A07A', '#F5C9A8'], ground: '#C1532F', home: T('Mars’tan selamlar! Burası kırmızı çünkü toprakta demir oksit (pas) var. Atmosfer çok ince ve çoğu karbondioksit. Olympus Dağı Everest’in neredeyse 3 katı!', 'Greetings from Mars! It’s red because of iron oxide (rust) in the soil. The air is thin and mostly CO₂. Olympus Mons is almost 3× Everest!', 'Grüße vom Mars! Er ist rot wegen Eisenoxid (Rost). Die Luft ist dünn, meist CO₂. Olympus Mons ist fast 3× so hoch wie der Everest!'), food: T('Buz kutuplarından su çıkarıp içiyorum.', 'I drink water from the polar ice caps.', 'Ich trinke Wasser aus dem Polareis.') },
    venus: { e: '🦑', name: T('Vela', 'Vela', 'Vela'), col: '#D9A21B', sky: ['#E7C46A', '#F6E2A6'], ground: '#B98B2E', home: T('Venüs’te yaşamak zor: yüzey 465 °C, basınç Dünya’nın 90 katı! Kalın CO₂ atmosferi sera etkisiyle ısıyı hapsediyor. Ben bulutların arasında yüzüyorum.', 'Venus is tough: 465 °C on the surface and 90× Earth’s pressure! Thick CO₂ traps heat by the greenhouse effect. I float among the clouds.', 'Venus ist hart: 465 °C und 90-facher Druck! Dichtes CO₂ hält die Wärme fest (Treibhauseffekt). Ich schwebe in den Wolken.'), food: T('Asit bulutlarından uzak dururum!', 'I stay away from the acid clouds!', 'Ich meide die Säurewolken!') },
    jupiter: { e: '🐙', name: T('Jovo', 'Jovo', 'Jovo'), col: '#C77B3A', sky: ['#E8B07B', '#F6DCC0'], ground: '#8A97A1', home: T('Jüpiter’in katı yüzeyi yok, bu yüzden bu yüzen istasyondayız. Gezegen o kadar büyük ki Dünya’dan 1300 tane sığar. Büyük Kırmızı Leke yüzyıllardır süren dev bir fırtına!', 'Jupiter has no solid surface, so we’re on a floating station. 1300 Earths would fit inside! The Great Red Spot is a storm centuries old!', 'Jupiter hat keine feste Oberfläche – wir sind auf einer Schwebestation. 1300 Erden passen hinein! Der Große Rote Fleck ist ein uralter Sturm!'), food: T('Ağır bir yemek yersem kalkamam, burada her şey 2,5 kat ağır!', 'If I eat a heavy meal I can’t stand up – everything weighs 2.5× here!', 'Nach schwerem Essen komme ich nicht hoch – alles wiegt 2,5-mal so viel!') },
    titan: { e: '🦎', name: T('Metha', 'Metha', 'Metha'), col: '#B07A3A', sky: ['#C9A66B', '#E3CFA0'], ground: '#8B6A3E', home: T('Satürn’ün uydusu Titan’dayım. Burada metan gölleri ve metan yağmurları var! Atmosfer kalın, çekim zayıf; kol takıp uçabilirsin bile.', 'I’m on Titan, Saturn’s moon. We have methane lakes and methane rain! Thick air and weak gravity – you could almost fly with wings.', 'Ich lebe auf Titan, dem Saturnmond: Methanseen und Methanregen! Dichte Luft, schwache Schwerkraft – mit Flügeln könnte man fliegen.'), food: T('Metan kar tanesi dondurması 🍦', 'Methane snowflake ice cream 🍦', 'Methan-Schneeflocken-Eis 🍦') },
  };
  IV.ALIENS = ALIENS;
  const ORDER = ['moon', 'mars', 'venus', 'jupiter', 'titan'];

  function alienPersona(key) {
    const a = ALIENS[key], pl = IV.PLANETS[key];
    return {
      emoji: a.e, color: a.col, name: a.name, role: T(`${L(pl.n)} sakini`, `${L(pl.n)} native`, `Bewohner von ${L(pl.n)}`), topic: 'space', g: pl.g,
      greet: T(`Bip bop! 👋 ${L(pl.n)}’a hoş geldin, Dünyalı! Ben ${L(a.name)}. Burada g = ${f(pl.g)} m/s². Bana gezegenimi, yerçekimini ya da ağırlığını sor!`, `Beep boop! 👋 Welcome to ${L(pl.n)}, Earthling! I’m ${L(a.name)}. Here g = ${f(pl.g)} m/s². Ask me about my world, gravity or your weight!`, `Bip bop! 👋 Willkommen auf ${L(pl.n)}, Erdling! Ich bin ${L(a.name)}. Hier ist g = ${f(pl.g)} m/s². Frag mich nach meiner Welt, Schwerkraft oder deinem Gewicht!`),
      ask: [T('nerede yaşıyorsun?', 'where do you live?', 'wo wohnst du?'), T('50 kg burada kaç newton?', 'what does 50 kg weigh here?', 'wie viel wiegen 50 kg hier?'), T('ne yersin?', 'what do you eat?', 'was isst du?'), T('neden burada yüksek zıplıyorum?', 'why do I jump so high here?', 'warum springe ich hier so hoch?')],
      idle: [T('Bip!', 'Beep!', 'Bip!'), T('Dünyalı! Buraya gel!', 'Earthling! Over here!', 'Erdling! Hier!')],
      custom(n, ctx) {
        const N = IV.Chat.norm; const hasw = (ws) => ws.some((w) => n.includes(' ' + N(w).trim()));
        if (hasw(['nerede', 'nereli', 'gezegen', 'where', 'home', 'wo wohnst', 'heimat', 'evin'])) return a.home;
        if (hasw(['ne yer', 'yemek', 'eat', 'food', 'essen', 'isst'])) return a.food;
        if (hasw(['zipla', 'jump', 'spring', 'yuksek', 'high', 'hoch'])) return T(`Zıplama yüksekliği h = v₀² / (2g). Bacakların sana hep aynı ilk hızı verir (≈ 4 m/s). Burada g = ${f(pl.g)} olduğundan h = ${f(16 / (2 * pl.g))} m; Dünya’da sadece ${f(16 / 19.6)} m!`, `Jump height h = v₀² / (2g). Your legs give the same take-off speed (≈ 4 m/s). Here g = ${f(pl.g)}, so h = ${f(16 / (2 * pl.g))} m – on Earth only ${f(16 / 19.6)} m!`, `Sprunghöhe h = v₀² / (2g). Deine Beine geben ≈ 4 m/s. Hier g = ${f(pl.g)} → h = ${f(16 / (2 * pl.g))} m, auf der Erde nur ${f(16 / 19.6)} m!`);
        if (hasw(['kac yasinda', 'yasin', 'how old', 'wie alt'])) return T('Bizim yılımız sizinkinden farklı! Bir gezegenin yılı, Güneş etrafında bir tur atma süresidir.', 'Our years are different from yours! A planet’s year is one trip around the Sun.', 'Unsere Jahre sind anders! Ein Planetenjahr ist ein Umlauf um die Sonne.');
        if (hasw(['dunyaya gel', 'come to earth', 'zur erde', 'gelir misin'])) return T(`Dünya’da g = 9,8; benim için çok ağır! Orada ${f(9.8 / pl.g, 1)} kat ağır olurdum 😵`, `Earth has g = 9.8 – far too heavy for me! I’d weigh ${f(9.8 / pl.g, 1)}× more 😵`, `Auf der Erde ist g = 9,8 – zu schwer! Ich wöge ${f(9.8 / pl.g, 1)}-mal so viel 😵`);
        if (hasw(['dost', 'arkadas', 'friend', 'freund'])) return T('Evrenler arası dostluk! 🤝👽 Kuantum dolanıklığı kadar güçlü.', 'Intergalactic friendship! 🤝👽 Stronger than quantum entanglement.', 'Intergalaktische Freundschaft! 🤝👽');
        return null;
      },
    };
  }

  /* ---------- gezegen haritası (DOM) ---------- */
  IV.Space = {
    alienPersona,
    map(host, o) {
      const p = IV.Store.profile(); p.space = p.space || { launched: false, visited: {} };
      host.innerHTML = `<section class="spacemap"><div class="row between"><h2>🪐 ${IV.t('sp_map')}</h2><button class="btn" data-x>🚪 ${IV.t('sp_back')}</button></div><p class="small">${IV.t('sp_map_info')}</p><div class="pgrid">${ORDER.map((k) => { const pl = IV.PLANETS[k], v = p.space.visited[k]; return `<button class="pcard" data-p="${k}" style="--pc:${ALIENS[k].col}"><span class="pe">${pl.e}</span><b>${esc(L(pl.n))}</b><small>g = ${f(pl.g)} m/s²</small><small>${IV.t('sp_jump')}: ${f(16 / (2 * pl.g))} m</small>${v ? `<span class="pdone">${v.done ? '✅' : '🚩'}</span>` : ''}</button>`; }).join('')}</div></section>`;
      host.querySelector('[data-x]').addEventListener('click', o.onExit);
      host.querySelectorAll('[data-p]').forEach((b) => b.addEventListener('click', () => o.onPlanet(b.dataset.p)));
    },
    /* ---------- yüzey (yan görünüş) ---------- */
    surface(host, key, o) {
      const pl = IV.PLANETS[key], A = ALIENS[key], PXM = 60, GY = 470, V0 = 4, MASS = 50;
      host.innerHTML = `<div class="world surface"><canvas></canvas><div class="wprompt" hidden></div><div class="itop"><button class="btn sm" data-out>🚀 ${IV.t('sp_leave')}</button><b>${pl.e} ${esc(L(pl.n))}</b></div><div class="sbtns"><button class="btn" data-l>◀</button><button class="btn" data-r>▶</button><button class="btn" data-t>🪨</button><button class="btn primary" data-j>⤒</button><button class="btn" data-e>E</button></div></div>`;
      const canvas = host.querySelector('canvas'), g = canvas.getContext('2d'), prompt = host.querySelector('.wprompt');
      let Wc = 960, Hc = 540, dpr = 1, sc = 1, ox = 0, oy = 0;
      function resize() { const r = host.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1); Wc = Math.max(320, r.width); Hc = Math.max(300, r.height); canvas.width = Math.round(Wc * dpr); canvas.height = Math.round(Hc * dpr); canvas.style.width = Wc + 'px'; canvas.style.height = Hc + 'px'; sc = Math.min(Wc / 960, Hc / 540); ox = (Wc - 960 * sc) / 2; oy = (Hc - 540 * sc) / 2; }
      const ro = new ResizeObserver(resize); ro.observe(host); resize();
      const hmax = V0 * V0 / (2 * pl.g);
      const ledges = [0, 1, 2, 3].map((k) => ({ x: 290 + k * 140, w: 110, h: Math.min(0.75 * (k + 1) * hmax, 1.2 * (k + 1) - 0.2) }));
      const samples = [{ x: 150, y: 0 }, { x: ledges[1].x + 55, y: ledges[1].h }, { x: ledges[3].x + 55, y: ledges[3].h }].map((s) => Object.assign(s, { got: false }));
      const alien = { x: 880, y: 0, bob: 0 }; const pv = IV.Store.profile(); pv.space = pv.space || { launched: true, visited: {} }; const vis = (pv.space.visited[key] = pv.space.visited[key] || { done: false, talked: false, samples: 0 }); IV.Store.save();
      const P0 = { x: 60, y: 0, vx: 0, vy: 0, on: true, dir: 1, walk: 0 }; const pl2 = P0; let keys = new Set(), running = true, paused = false, raf = 0, last = 0, t = 0, near = null, lastJump = null, rocks = [], hold = { l: 0, r: 0 }, msg = null;
      const stars = []; for (let i = 0; i < 60; i++) stars.push([Math.random() * 960, Math.random() * 300]);
      const groundAt = (x, yPrev) => { let gnd = 0; for (const l of ledges) if (x > l.x - 8 && x < l.x + l.w + 8 && yPrev >= l.h - 0.05) gnd = Math.max(gnd, l.h); return gnd; };
      function jump() { if (paused || !pl2.on) return; pl2.vy = V0; pl2.on = false; lastJump = { y0: pl2.y, peak: pl2.y }; IV.Sfx.play('boost'); }
      function throwRock() { if (paused) return; const v = 8, a = Math.PI / 4; rocks.push({ x: pl2.x, y: pl2.y + 1, vx: v * Math.cos(a) * pl2.dir, vy: v * Math.sin(a), x0: pl2.x, land: null }); IV.Sfx.play('click'); }
      function interact() { if (paused || !near) return; if (near === 'alien') { vis.talked = true; IV.Store.save(); check(); o.onChat(alienPersona(key)); } }
      function check() { if (!vis.done && vis.talked && samples.every((s) => s.got)) { vis.done = true; IV.Store.profile().coins += 20; IV.Store.save(); IV.Sfx.play('win'); msg = { text: IV.t('sp_done'), t: 4 }; o.onDone && o.onDone(); } }
      const onKey = (e) => { if (paused) return; const tag = (e.target && e.target.tagName) || ''; if (tag === 'INPUT') return; const k = e.key.toLowerCase(); keys.add(k); if (k === ' ' || k === 'arrowup' || k === 'w') { e.preventDefault(); jump(); } if (k === 'e' || k === 'enter') interact(); if (k === 't') throwRock(); if (k === 'escape') o.onExit(); };
      const onKeyUp = (e) => keys.delete(e.key.toLowerCase());
      window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKeyUp);
      const hb = (sel, k) => { const b = host.querySelector(sel); b.addEventListener('pointerdown', (e) => { e.preventDefault(); hold[k] = 1; }); ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, () => (hold[k] = 0))); };
      hb('[data-l]', 'l'); hb('[data-r]', 'r');
      host.querySelector('[data-j]').addEventListener('click', jump); host.querySelector('[data-t]').addEventListener('click', throwRock); host.querySelector('[data-e]').addEventListener('click', interact); host.querySelector('[data-out]').addEventListener('click', () => o.onExit());
      function update(dt) {
        t += dt; let ix = 0; if (keys.has('arrowleft') || keys.has('a') || hold.l) ix -= 1; if (keys.has('arrowright') || keys.has('d') || hold.r) ix += 1;
        pl2.vx = ix * 3.2; if (ix) { pl2.dir = ix; pl2.walk += dt * 10; }
        const prevY = pl2.y; pl2.x = U.clamp(pl2.x + pl2.vx * PXM * dt, 20, 940);
        if (!pl2.on) { pl2.vy -= pl.g * dt; pl2.y += pl2.vy * dt; if (lastJump) lastJump.peak = Math.max(lastJump.peak, pl2.y); }
        const gnd = groundAt(pl2.x, prevY); if (pl2.y <= gnd && pl2.vy <= 0) { pl2.y = gnd; if (!pl2.on && lastJump) { lastJump.h = lastJump.peak - lastJump.y0; lastJump.show = 3; } pl2.on = true; pl2.vy = 0; } else if (pl2.on && pl2.y > gnd) { pl2.on = false; pl2.vy = 0; }
        if (lastJump && lastJump.show) lastJump.show = Math.max(0, lastJump.show - dt);
        for (const s of samples) if (!s.got && Math.abs(s.x - pl2.x) < 24 && Math.abs(s.y - pl2.y) < 0.5) { s.got = true; vis.samples = samples.filter((q) => q.got).length; IV.Store.save(); IV.Sfx.play('coin'); check(); }
        for (const r of rocks) if (!r.land) { r.vy -= pl.g * dt; r.x += r.vx * PXM * dt; r.y += r.vy * dt; if (r.y <= 0) { r.y = 0; r.land = { d: Math.abs(r.x - r.x0) / PXM, t: 3 }; } } else r.land.t -= dt;
        rocks = rocks.filter((r) => !r.land || r.land.t > 0 || rocks.length < 3).slice(-4);
        if (msg) { msg.t -= dt; if (msg.t <= 0) msg = null; }
        near = Math.abs(pl2.x - alien.x) < 70 && pl2.y < 0.5 ? 'alien' : null;
        if (near) { prompt.hidden = false; prompt.innerHTML = `<kbd>E</kbd> ${U.esc(IV.t('i_chat'))} <b>${U.esc(L(A.name))}</b>`; } else prompt.hidden = true;
      }
      const Y = (m) => GY - m * PXM;
      function draw() {
        g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#111'; g.fillRect(0, 0, Wc, Hc); g.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * ox, dpr * oy);
        D.sky(g, 960, 540, A.sky[0], A.sky[1]); if (key === 'moon') { for (const [x, y] of stars) { g.fillStyle = '#fff'; g.fillRect(x, y, 2, 2); } D.text(g, '🌍', 820, 90, { size: 56, align: 'center' }); }
        if (key === 'titan') D.text(g, '🪐', 820, 90, { size: 70, align: 'center' }); if (key === 'mars') D.text(g, '☀️', 840, 70, { size: 28, align: 'center' }); if (key === 'jupiter') { g.fillStyle = 'rgba(190,90,40,.35)'; for (let i = 0; i < 5; i++) g.fillRect(0, 60 + i * 50, 960, 18); g.fillStyle = 'rgba(200,60,40,.5)'; g.beginPath(); g.ellipse(700, 160, 60, 26, 0, 0, 7); g.fill(); }
        if (key === 'venus') for (let i = 0; i < 4; i++) D.cloud(g, (i * 260 + t * 20) % 1100 - 80, 80 + (i % 2) * 40, 1.1);
        g.fillStyle = A.ground; g.fillRect(0, GY, 960, 70); if (key === 'jupiter') { g.fillStyle = '#5B6B76'; for (let x = 0; x < 960; x += 40) g.fillRect(x, GY, 3, 70); D.text(g, IV.L(T('YÜZEN İSTASYON', 'FLOATING STATION', 'SCHWEBESTATION')), 480, GY + 40, { size: 13, color: '#fff', weight: 700, align: 'center' }); }
        if (key === 'moon' || key === 'mars') { g.fillStyle = 'rgba(0,0,0,.12)'; [[200, 18], [520, 28], [760, 14]].forEach(([x, r]) => { g.beginPath(); g.ellipse(x, GY + 20, r * 2, r * 0.6, 0, 0, 7); g.fill(); }); }
        D.text(g, '🚀', 40, GY - 50, { size: 70, align: 'center' });
        for (const l of ledges) { g.fillStyle = key === 'jupiter' ? '#7C858C' : 'rgba(0,0,0,.25)'; g.fillRect(l.x, Y(l.h), l.w, GY - Y(l.h)); g.fillStyle = key === 'jupiter' ? '#AAB4BC' : A.ground; D.rrect(g, l.x - 4, Y(l.h) - 8, l.w + 8, 12, 4); g.fill(); D.text(g, `${f(l.h, 2)} m`, l.x + l.w / 2, Y(l.h) + 16, { size: 11, color: '#fff', align: 'center', font: 'mono', weight: 700 }); }
        for (const s of samples) if (!s.got) D.text(g, '💎', s.x, Y(s.y) - 16 + Math.sin(t * 3 + s.x) * 3, { size: 22, align: 'center' });
        alien.bob = Math.sin(t * 3) * 4; D.text(g, A.e, alien.x, Y(0) - 26 + alien.bob, { size: 46, align: 'center' }); if (!vis.talked) D.text(g, '❕', alien.x + 22, Y(0) - 70 + alien.bob, { size: 18, align: 'center' });
        for (const r of rocks) { g.fillStyle = '#6B5B4B'; g.beginPath(); g.arc(r.x, Y(r.y) - 4, 5, 0, 7); g.fill(); if (r.land) D.text(g, `${f(r.land.d, 1)} m`, r.x, Y(0) - 18, { size: 13, weight: 700, align: 'center', color: '#fff', stroke: 3 }); }
        const bob = pl2.on ? Math.abs(Math.sin(pl2.walk)) * 3 : 0; D.text(g, '🧑‍🚀', pl2.x, Y(pl2.y) - 24 - bob, { size: 40, align: 'center' });
        if (lastJump && lastJump.show) D.text(g, `↕ ${f(lastJump.h, 2)} m`, pl2.x, Y(pl2.y) - 64, { size: 14, weight: 700, align: 'center', color: '#fff', stroke: 4 });
        D.panel(g, 14, 50, 330, 116, { r: 12 });
        D.text(g, `g = ${f(pl.g)} m/s² · ${IV.L(T('Dünya’nın', 'Earth ×', 'Erde ×'))} ${f(pl.g / 9.8, 2)}${IV.lang === 'tr' ? ' katı' : ''}`, 28, 72, { size: 14, weight: 700 });
        D.text(g, `${IV.L(T('Kütlen', 'Your mass', 'Deine Masse'))}: ${MASS} kg · ${IV.L(T('Ağırlığın', 'Weight', 'Gewicht'))}: ${f(MASS * pl.g, 0)} N`, 28, 96, { size: 13 });
        D.text(g, `h = v₀²/2g = 4²/(2·${f(pl.g)}) = ${f(hmax, 2)} m`, 28, 120, { size: 13, font: 'mono', color: C.violet });
        D.text(g, `🪨 R = v²/g = ${f(64 / pl.g, 1)} m (45°, v = 8 m/s)`, 28, 144, { size: 12, font: 'mono', color: C.dim });
        D.panel(g, 620, 50, 326, 66, { r: 12 }); D.text(g, `💎 ${samples.filter((s) => s.got).length}/3 · ${vis.talked ? '✅' : '⬜'} ${IV.L(T('Uzaylıyla konuş', 'Talk to the alien', 'Sprich mit dem Alien'))}`, 636, 74, { size: 14, weight: 700 }); D.text(g, vis.done ? IV.t('sp_done') : IV.L(T('Örnekleri topla ve uzaylıyla tanış', 'Collect samples and meet the alien', 'Sammle Proben und triff das Alien')), 636, 98, { size: 12, color: vis.done ? C.green : C.dim });
        if (msg) { g.globalAlpha = Math.min(1, msg.t); H.chip(g, msg.text, 480, 200, C.green, '#E9FBEF'); g.globalAlpha = 1; }
      }
      function frame(ts) { if (!running) return; const dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; if (!paused) update(dt); draw(); raf = requestAnimationFrame(frame); }
      raf = requestAnimationFrame(frame);
      return { pause() { paused = true; keys.clear(); hold = { l: 0, r: 0 }; }, resume() { paused = false; last = 0; }, destroy() { running = false; cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKeyUp); } };
    },
  };
  const esc = U.esc;
})();
