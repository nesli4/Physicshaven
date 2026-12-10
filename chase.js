/* PhysicsHaven — KOVALAMACA motoru: doğru cevabın yazdığı şeride sür, şüpheliyi yakala */
(function () {
  'use strict';
  const IV = window.IV, U = IV.U, C = IV.C, D = IV.D, L = IV.L;
  const ROAD_X = 270, LANE_W = 140, PY = 440;
  const laneX = (i) => ROAD_X + LANE_W * i + LANE_W / 2;
  const ENV = {
    city: { grass: '#9ED39A', road: '#59636B', side: '#D9D2C3', deco: 'building' },
    park: { grass: '#8FD18A', road: '#6B6F72', side: '#E7DDBF', deco: 'tree' },
    highway: { grass: '#C9DE8E', road: '#555E66', side: '#D8D8D8', deco: 'field' },
    night: { grass: '#33516B', road: '#2F3A46', side: '#4C6074', deco: 'lamp', nightTint: true },
    snow: { grass: '#EEF6FB', road: '#7D8A94', side: '#FFFFFF', deco: 'pine' },
    space: { grass: '#1E2B5A', road: '#3A4470', side: '#5A6AA8', deco: 'star', nightTint: true },
  };

  function car(g, x, y, body, roof, police, t) {
    g.save(); g.translate(x, y);
    g.fillStyle = 'rgba(0,0,0,.25)'; D.rrect(g, -24, -38, 52, 80, 12); g.fill();
    g.fillStyle = body; D.rrect(g, -26, -42, 52, 84, 12); g.fill();
    g.fillStyle = roof; D.rrect(g, -18, -20, 36, 34, 7); g.fill();
    g.fillStyle = 'rgba(190,230,255,.9)'; D.rrect(g, -17, -34, 34, 12, 4); g.fill(); D.rrect(g, -17, 18, 34, 9, 3); g.fill();
    g.fillStyle = '#222'; [[-28, -30], [22, -30], [-28, 18], [22, 18]].forEach(([a, b]) => { D.rrect(g, a, b, 6, 16, 2); g.fill(); });
    if (police) { const on = Math.floor(t * 6) % 2; g.fillStyle = on ? '#E53935' : '#1E88E5'; D.rrect(g, -14, -8, 13, 7, 2); g.fill(); g.fillStyle = on ? '#1E88E5' : '#E53935'; D.rrect(g, 1, -8, 13, 7, 2); g.fill(); }
    g.restore();
  }

  function buildQuestions(pack, n) {
    let pool;
    if (pack === 'ALL') pool = Object.values(IV.CHASE).flat(); else pool = IV.CHASE[pack] || [];
    return U.shuffle(pool).slice(0, n);
  }

  IV.ENGINES = IV.ENGINES || {};
  IV.ENGINES.chase = {
    canvas: true,
    howto: [
      ['Şüpheli kaçıyor! <kbd>←</kbd> <kbd>→</kbd> (veya <kbd>A</kbd> <kbd>D</kbd>, <kbd>1</kbd><kbd>2</kbd><kbd>3</kbd>) ile şerit değiştir. Dokunmatik ekranda yolun sağına/soluna dokun.', 'The suspect is escaping! Change lanes with <kbd>←</kbd> <kbd>→</kbd> (or <kbd>A</kbd> <kbd>D</kbd>, <kbd>1</kbd><kbd>2</kbd><kbd>3</kbd>). On touch screens, tap left/right of the road.', 'Der Verdächtige flieht! Spurwechsel mit <kbd>←</kbd> <kbd>→</kbd> (oder <kbd>A</kbd> <kbd>D</kbd>, <kbd>1</kbd><kbd>2</kbd><kbd>3</kbd>). Auf Touchscreens links/rechts tippen.'],
      ['Yukarıda bir soru belirince doğru cevabın yazdığı kapıdan geç: hızlanırsın. Yanlış kapı ve trafik konileri seni yavaşlatır.', 'When a question appears, drive through the gate with the right answer to get a boost. Wrong gates and cones slow you down.', 'Erscheint eine Frage, fahre durch das Tor mit der richtigen Antwort – Turbo! Falsche Tore und Hütchen bremsen.'],
      ['Sonunda aradaki mesafe yeterince azsa şüpheliyi yakalarsın!', 'If the gap is small enough at the end, you catch the suspect!', 'Ist der Abstand am Ende klein genug, schnappst du ihn!'],
    ],
    create(api) {
      const d = api.level, env = ENV[d.env] || ENV.city, final = !!d.final;
      const qs = buildQuestions(d.pack, final ? 12 : 8); const N = qs.length;
      let lane = 1, px = laneX(1), t = 0, scroll = 0, gap = final ? 75 : 70, qi = -1, gate = null, phase = 'drive', timer = 2.2, toast = null, obstacles = [], correct = 0, speed = 1, boostT = 0, end = null; const review = [];
      const travel = final ? 4.6 : 5.6; // kapının ekrana inme süresi
      api.setRound(0, N);
      IV._chaseDbg = { get gate() { return gate; }, setLane(i) { lane = i; }, get gap() { return gap; } };
      const move = (dir) => { if (end) return; const nl = U.clamp(lane + dir, 0, 2); if (nl !== lane) { lane = nl; api.sfx('click'); } };
      const row = api.row();
      api.button('◀', () => move(-1), { host: row, cls: 'big' });
      api.button('▶', () => move(1), { host: row, cls: 'big' });
      function nextGate() {
        qi++; if (qi >= N) { finishRun(); return; }
        api.setRound(qi + 1, N); const q = qs[qi]; const order = U.shuffle([0, 1, 2]);
        gate = { q, opts: order.map((k) => ({ text: L(q.a[k]), ok: k === 0 })), y: -70, judged: false };
      }
      function judge() {
        const g0 = gate; g0.judged = true; const o = g0.opts[lane];
        if (o.ok) { correct++; gap = Math.max(0, gap - 15); boostT = 1.2; api.hit(100, px, PY - 70, ''); api.sfx('boost'); }
        else { gap += 8; api.miss(px, PY - 70, IV.t('wrong_gate')); review.push({ q: L(g0.q.q), a: L(g0.q.a[0]), why: L(g0.q.e) }); }
        toast = { ok: o.ok, text: (o.ok ? '✓ ' : '✗ ' + L(g0.q.a[0]) + ' — ') + L(g0.q.e), life: 4.2 };
        setTimeout(() => { gate = null; timer = 1.6; }, 350);
      }
      function finishRun() {
        const caught = gap <= 35; end = { caught, t: 0 };
        if (caught) { api.sfx('win'); api.burst(480, 220, C.green, 40); } else api.sfx('lose');
        const acc = correct / N, perf = 0.85 * acc + (caught ? 0.15 : 0);
        setTimeout(() => api.feedback({ good: caught, title: caught ? IV.t('caught') : IV.t('escaped'), body: `<p>${IV.t('chase_result', { c: correct, n: N })}</p>`, onNext: () => api.finish(perf, { review, caught }) }), 1600);
      }
      return {
        start() { },
        onKey(e) { const k = e.key; if (k === 'ArrowLeft' || k === 'a' || k === 'A') { move(-1); return true; } if (k === 'ArrowRight' || k === 'd' || k === 'D') { move(1); return true; } if (k === '1' || k === '2' || k === '3') { lane = +k - 1; api.sfx('click'); return true; } },
        onPointerDown(p) { if (p.x < px - 40) move(-1); else if (p.x > px + 40) move(1); },
        update(dt) {
          t += dt; speed = boostT > 0 ? 1.7 : 1; boostT -= dt; scroll += dt * 420 * speed;
          px += (laneX(lane) - px) * Math.min(1, dt * 12);
          if (toast) { toast.life -= dt; if (toast.life <= 0) toast = null; }
          if (end) { end.t += dt; if (end.caught) gap = Math.max(0, gap - dt * 40); else gap += dt * 30; return; }
          gap = Math.min(100, gap + dt * (final ? 0.75 : 0.6));
          if (!gate) { timer -= dt; if (timer <= 0) nextGate(); }
          else if (!gate.judged) { gate.y += dt * ((PY + 70) / travel); if (gate.y >= PY - 10) judge(); }
          // engeller
          if (!gate && Math.random() < dt * 0.9 && obstacles.length < 3) obstacles.push({ lane: U.randInt(0, 2), y: -40, kind: Math.random() < 0.6 ? 'cone' : 'oil' });
          for (const o of obstacles) { o.y += dt * 420 * speed; if (!o.hit && Math.abs(o.y - PY) < 34 && o.lane === lane) { o.hit = true; gap += 5; api.addScore(-10); api.pop(px, PY - 60, '−10', C.red); api.sfx('crash'); api.shake(8); } }
          obstacles = obstacles.filter((o) => o.y < 600);
        },
        draw(g) {
          // zemin
          g.fillStyle = env.grass; g.fillRect(0, 0, 960, 540);
          g.fillStyle = env.side; g.fillRect(ROAD_X - 26, 0, 26, 540); g.fillRect(ROAD_X + 3 * LANE_W, 0, 26, 540);
          g.fillStyle = env.road; g.fillRect(ROAD_X, 0, 3 * LANE_W, 540);
          g.fillStyle = 'rgba(255,255,255,.75)'; const off = scroll % 60;
          for (let i = 1; i < 3; i++) for (let y = -60 + off; y < 540; y += 60) g.fillRect(ROAD_X + i * LANE_W - 3, y, 6, 30);
          // kenar süsleri
          const sOff = scroll % 140;
          for (let y = -140 + sOff; y < 600; y += 140) [[120, 0], [840, 70]].forEach(([x, dy]) => {
            const yy = y + dy;
            if (env.deco === 'building') { g.fillStyle = ['#F2B880', '#9CC6E8', '#E8A2B8'][Math.abs(Math.floor((yy - scroll) / 140)) % 3]; D.rrect(g, x - 70, yy, 140, 110, 6); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) g.fillRect(x - 55 + a * 40, yy + 14 + b * 44, 22, 26); }
            else if (env.deco === 'tree' || env.deco === 'pine') { g.fillStyle = env.deco === 'pine' ? '#2F7D4F' : '#3E9E4B'; if (env.deco === 'pine') { g.beginPath(); g.moveTo(x, yy); g.lineTo(x - 30, yy + 60); g.lineTo(x + 30, yy + 60); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x, yy); g.lineTo(x - 10, yy + 20); g.lineTo(x + 10, yy + 20); g.fill(); } else { g.beginPath(); g.arc(x, yy + 30, 30, 0, 7); g.fill(); g.fillStyle = '#7A5530'; g.fillRect(x - 5, yy + 55, 10, 18); } }
            else if (env.deco === 'field') { g.fillStyle = 'rgba(120,160,60,.35)'; for (let k = 0; k < 4; k++) g.fillRect(x - 90, yy + k * 26, 180, 10); }
            else if (env.deco === 'lamp') { g.fillStyle = '#9FB3C8'; g.fillRect(x + (x < 480 ? 60 : -66), yy, 6, 70); const gr = g.createRadialGradient(x + (x < 480 ? 63 : -63), yy, 2, x + (x < 480 ? 63 : -63), yy, 60); gr.addColorStop(0, 'rgba(255,230,140,.8)'); gr.addColorStop(1, 'rgba(255,230,140,0)'); g.fillStyle = gr; g.fillRect(x - 60, yy - 60, 240, 120); g.fillStyle = ['#F2B880', '#9CC6E8', '#C9A2E8'][Math.abs(Math.floor((yy - scroll) / 140)) % 3]; g.globalAlpha = 0.6; D.rrect(g, x - 70, yy + 20, 120, 90, 6); g.fill(); g.globalAlpha = 1; }
            else if (env.deco === 'star') { g.fillStyle = '#FFF'; for (let k = 0; k < 6; k++) g.fillRect(x - 100 + ((k * 53) % 200), yy + ((k * 37) % 120), 2, 2); }
          });
          // engeller
          for (const o of obstacles) { const x = laneX(o.lane); if (o.kind === 'cone') { g.fillStyle = '#F28C28'; g.beginPath(); g.moveTo(x, o.y - 18); g.lineTo(x - 14, o.y + 14); g.lineTo(x + 14, o.y + 14); g.fill(); g.fillStyle = '#fff'; g.fillRect(x - 8, o.y, 16, 4); } else { g.fillStyle = 'rgba(20,20,30,.75)'; g.beginPath(); g.ellipse(x, o.y, 30, 14, 0, 0, 7); g.fill(); } }
          // kapılar
          if (gate) gate.opts.forEach((o, i) => {
            const x = laneX(i), y = gate.y; const hl = gate.judged ? (o.ok ? C.green : i === lane ? C.red : '#9AA6AE') : C.yellow;
            g.fillStyle = hl; g.fillRect(x - LANE_W / 2 + 4, y - 40, 6, 80); g.fillRect(x + LANE_W / 2 - 10, y - 40, 6, 80);
            D.panel(g, x - LANE_W / 2 + 8, y - 32, LANE_W - 16, 60, { r: 8, fill: gate.judged && o.ok ? '#DFF5E7' : '#FFFFFF', stroke: hl, lw: 3, flat: true });
            const lines = D.wrap(g, o.text, LANE_W - 28, 15, 700, 'display').slice(0, 3); const lh = 16;
            lines.forEach((ln, k) => D.text(g, ln, x, y - 2 + (k - (lines.length - 1) / 2) * lh, { size: 15, weight: 700, font: 'display', align: 'center' }));
          });
          // araçlar
          const sy = U.clamp(PY - 90 - gap * 2.8, 40, PY - 90);
          car(g, laneX(1) + Math.sin(t * 1.3) * 90, sy, '#6A4BD6', '#4B2FB0', false, t);
          D.text(g, '🦹', laneX(1) + Math.sin(t * 1.3) * 90, sy - 2, { size: 20, align: 'center' });
          car(g, px, PY, '#FFFFFF', '#24364A', true, t);
          if (boostT > 0) { g.fillStyle = 'rgba(255,170,40,.8)'; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(px - 12 + k * 12, PY + 52 + Math.random() * 10, 4, 12, 0, 0, 7); g.fill(); } }
          if (env.nightTint) { g.fillStyle = 'rgba(20,30,70,.12)'; g.fillRect(0, 0, 960, 540); }
          // soru bandı
          if (gate && !gate.judged) { D.panel(g, 30, 12, 900, 66, { r: 14, stroke: C.orange, lw: 2 }); D.para(g, L(gate.q.q), 480, 45, 860, { size: 22, weight: 700, font: 'display', align: 'center', vcenter: true }); }
          if (toast) { g.globalAlpha = Math.min(1, toast.life * 1.5); D.panel(g, 30, 12, 900, 66, { r: 14, stroke: toast.ok ? C.green : C.red, lw: 2, fill: toast.ok ? '#EFFAF3' : '#FDEEEE' }); D.para(g, toast.text, 480, 45, 860, { size: 16, weight: 600, align: 'center', vcenter: true }); g.globalAlpha = 1; }
          // mesafe göstergesi
          D.panel(g, 14, 96, 230, 58, { r: 10 }); D.text(g, IV.t('gap'), 28, 114, { size: 12, color: C.dim, font: 'mono' });
          g.fillStyle = '#E3E9ED'; D.rrect(g, 28, 128, 200, 12, 6); g.fill();
          const gw = 200 * (1 - Math.min(100, gap) / 100); g.fillStyle = gap <= 35 ? C.green : gap < 60 ? C.orange : C.red; D.rrect(g, 28, 128, Math.max(8, gw), 12, 6); g.fill();
          g.fillStyle = C.ink; g.fillRect(28 + 200 * 0.65, 124, 2, 20);
          D.text(g, IV.t('catch_zone'), 28 + 200 * 0.65 + 4, 148, { size: 10, color: C.dim, font: 'mono' });
          if (end) D.text(g, end.caught ? IV.t('caught') : IV.t('escaped'), 480, 270, { size: 54, weight: 700, font: 'display', align: 'center', color: end.caught ? C.green : C.red, stroke: 8 });
        },
      };
    },
  };
})();
