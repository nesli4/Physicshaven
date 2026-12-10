/* PhysicsHaven — motor: dil, yardımcılar, çizim, ses, müzik, kayıt, görev kabuğu */
(function () {
  'use strict';
  const IV = (window.IV = window.IV || {});
  IV.G = 10;
  IV.lang = 'tr';
  const LI = { tr: 0, en: 1, de: 2 };
  // çok dilli metin: [tr, en, de] dizisi veya düz metin
  IV.L = (x) => (Array.isArray(x) ? (x[LI[IV.lang]] != null ? x[LI[IV.lang]] : x[0]) : x == null ? '' : x);
  IV.t = (k, vars) => { let s = IV.L((IV.S || {})[k]) || k; if (vars) for (const v in vars) s = s.split('{' + v + '}').join(vars[v]); return s; };

  const U = (IV.U = {
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    lerp: (a, b, t) => a + (b - a) * t,
    rand: (a, b) => a + Math.random() * (b - a),
    randInt: (a, b) => Math.floor(a + Math.random() * (b - a + 1)),
    pick: (arr) => arr[Math.floor(Math.random() * arr.length)],
    shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
    round: (v, d = 0) => { const p = Math.pow(10, d); return Math.round(v * p) / p; },
    fmt(v, d = 1) {
      if (!isFinite(v)) return '—';
      let s = (Math.round(v * Math.pow(10, d)) / Math.pow(10, d)).toFixed(d);
      if (d > 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
      const neg = s[0] === '-'; if (neg) s = s.slice(1);
      let [i, f] = s.split('.'); const en = IV.lang === 'en';
      i = i.replace(/\B(?=(\d{3})+(?!\d))/g, en ? ',' : '.');
      return (neg ? '−' : '') + i + (f ? (en ? '.' : ',') + f : '');
    },
    parse(str) { let s = String(str).trim().replace(/\s/g, '').replace('−', '-'); if (IV.lang === 'en') s = s.replace(/,/g, ''); else if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); return parseFloat(s); },
    esc: (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
    accuracy(val, target, zero = 0.3, full = 0.03) { const e = Math.abs(val - target) / Math.max(1e-9, Math.abs(target)); if (e <= full) return 1; if (e >= zero) return 0; return 1 - (e - full) / (zero - full); },
    el(tag, attrs, html) { const e = document.createElement(tag); if (attrs) for (const k in attrs) { if (k === 'class') e.className = attrs[k]; else if (k.startsWith('on')) e.addEventListener(k.slice(2), attrs[k]); else e.setAttribute(k, attrs[k]); } if (html != null) e.innerHTML = html; return e; },
  });
  const f = (v, d = 2) => U.fmt(v, d);
  IV.f = f;

  const C = (IV.C = { ink: '#1D2B36', dim: '#566672', faint: '#94A3AD', line: '#D5DEE4', paper: '#FFFFFF', sky: '#BFE6FA', teal: '#0E9384', orange: '#E8760A', red: '#D93F45', green: '#21985A', violet: '#6A4BD6', blue: '#2F7BD6', pink: '#D2468A', yellow: '#F4C430', navy: '#24364A' });
  const FONT = { display: '"Space Grotesk","IBM Plex Sans",system-ui,sans-serif', body: '"IBM Plex Sans",system-ui,sans-serif', mono: '"IBM Plex Mono",ui-monospace,monospace' };
  IV.FONT = FONT;

  const D = (IV.D = {
    rrect(g, x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); },
    text(g, s, x, y, o = {}) { g.save(); g.fillStyle = o.color || C.ink; g.textAlign = o.align || 'left'; g.textBaseline = o.base || 'middle'; g.font = `${o.weight || 500} ${o.size || 16}px ${FONT[o.font || 'body']}`; if (o.stroke) { g.lineWidth = o.stroke; g.strokeStyle = o.strokeColor || 'rgba(255,255,255,.9)'; g.lineJoin = 'round'; g.strokeText(s, x, y); } if (o.shadow) { g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 5; } o.max ? g.fillText(s, x, y, o.max) : g.fillText(s, x, y); g.restore(); },
    wrap(g, text, maxW, size = 16, weight = 500, font = 'body') { g.save(); g.font = `${weight} ${size}px ${FONT[font]}`; const lines = []; for (const para of String(text).split('\n')) { const words = para.split(/\s+/); let cur = ''; for (const w of words) { const tt = cur ? cur + ' ' + w : w; if (g.measureText(tt).width > maxW && cur) { lines.push(cur); cur = w; } else cur = tt; } lines.push(cur); } g.restore(); return lines; },
    para(g, text, x, y, maxW, o = {}) { const size = o.size || 16, lh = o.lh || size * 1.3; const lines = D.wrap(g, text, maxW, size, o.weight || 500, o.font || 'body'); const y0 = o.vcenter ? y - ((lines.length - 1) * lh) / 2 : y; lines.forEach((l, i) => D.text(g, l, x, y0 + i * lh, Object.assign({}, o, { size }))); return lines.length * lh; },
    arrow(g, x1, y1, x2, y2, color, w = 3, head = 12) { const a = Math.atan2(y2 - y1, x2 - x1), len = Math.hypot(x2 - x1, y2 - y1); if (len < 1) return; head = Math.min(head, len * 0.6); g.save(); g.strokeStyle = color; g.fillStyle = color; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2 - Math.cos(a) * head * 0.7, y2 - Math.sin(a) * head * 0.7); g.stroke(); g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - Math.cos(a - 0.42) * head, y2 - Math.sin(a - 0.42) * head); g.lineTo(x2 - Math.cos(a + 0.42) * head, y2 - Math.sin(a + 0.42) * head); g.closePath(); g.fill(); g.restore(); },
    panel(g, x, y, w, h, o = {}) { g.save(); D.rrect(g, x, y, w, h, o.r || 12); g.shadowColor = 'rgba(30,50,70,.16)'; g.shadowBlur = o.flat ? 0 : 12; g.shadowOffsetY = 3; g.fillStyle = o.fill || 'rgba(255,255,255,.94)'; g.fill(); g.shadowColor = 'transparent'; g.strokeStyle = o.stroke || 'rgba(29,43,54,.14)'; g.lineWidth = o.lw || 1.2; g.stroke(); g.restore(); },
    sky(g, W, H, top, bot) { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, W, H); },
    cloud(g, x, y, s = 1, a = 0.9) { g.save(); g.fillStyle = `rgba(255,255,255,${a})`; [[0, 0, 26], [26, -10, 22], [50, 2, 20], [22, 8, 24]].forEach(([p, q, r]) => { g.beginPath(); g.arc(x + p * s, y + q * s, r * s, 0, 7); g.fill(); }); g.restore(); },
    readout(g, x, y, label, value, color = C.teal, w = 150) { D.panel(g, x, y, w, 46, { r: 10 }); D.text(g, label, x + 10, y + 14, { size: 11, color: C.dim, font: 'mono' }); D.text(g, value, x + 10, y + 32, { size: 17, color, font: 'mono', weight: 700 }); },
  });

  /* ---------- ses efektleri ---------- */
  const Sfx = (IV.Sfx = {
    ctx: null, on: true,
    ensure() { if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ctx = null; } } if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); },
    tone(fr, d, type = 'sine', vol = 0.12, slide = 0, delay = 0) { if (!this.on) return; this.ensure(); const c = this.ctx; if (!c) return; const t = c.currentTime + delay, o = c.createOscillator(), gn = c.createGain(); o.type = type; o.frequency.setValueAtTime(fr, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, fr + slide), t + d); gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(vol, t + 0.01); gn.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(gn).connect(c.destination); o.start(t); o.stop(t + d + 0.05); },
    noise(d = 0.3, vol = 0.15, lp = 900) { if (!this.on) return; this.ensure(); const c = this.ctx; if (!c) return; const n = Math.floor(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = c.createBufferSource(); s.buffer = b; const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; const gn = c.createGain(); gn.gain.value = vol; s.connect(fl).connect(gn).connect(c.destination); s.start(); },
    play(name, combo = 0) {
      switch (name) {
        case 'click': this.tone(660, 0.05, 'square', 0.035); break;
        case 'step': this.tone(180 + Math.random() * 40, 0.03, 'triangle', 0.025); break;
        case 'hit': this.tone(520 + combo * 40, 0.09, 'triangle', 0.13); this.tone(780 + combo * 60, 0.12, 'triangle', 0.1, 0, 0.06); break;
        case 'perfect': [523, 659, 784, 1047].forEach((fr, i) => this.tone(fr, 0.14, 'triangle', 0.11, 0, i * 0.06)); break;
        case 'miss': this.tone(200, 0.25, 'sawtooth', 0.08, -90); break;
        case 'boost': this.tone(300, 0.35, 'sawtooth', 0.06, 700); break;
        case 'crash': this.noise(0.4, 0.2, 700); this.tone(110, 0.3, 'sine', 0.15, -40); break;
        case 'coin': this.tone(988, 0.07, 'square', 0.05); this.tone(1319, 0.14, 'square', 0.05, 0, 0.07); break;
        case 'talk': this.tone(420 + Math.random() * 180, 0.04, 'triangle', 0.03); break;
        case 'open': this.tone(392, 0.1, 'triangle', 0.08); this.tone(587, 0.15, 'triangle', 0.08, 0, 0.08); break;
        case 'win': [392, 523, 659, 784, 1047].forEach((fr, i) => this.tone(fr, 0.22, 'triangle', 0.12, 0, i * 0.09)); break;
        case 'lose': [392, 330, 262].forEach((fr, i) => this.tone(fr, 0.25, 'sine', 0.1, 0, i * 0.12)); break;
        case 'tick': this.tone(1200, 0.03, 'square', 0.03); break;
        case 'zap': this.noise(0.15, 0.1, 4000); this.tone(1400, 0.12, 'sawtooth', 0.04, -900); break;
      }
    },
  });

  /* ---------- müzik: telifsiz klasik eserler, notadan sentez ---------- */
  const SEMI = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, 'E#': 5, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
  const freq = (n) => { const m = /^([A-G][#b]?)(\d)$/.exec(n); if (!m) return 0; return 440 * Math.pow(2, (12 * (+m[2] + 1) + SEMI[m[1]] - 69) / 12); };
  const parse = (s) => s.trim().split(/\s+/).map((tok) => { const [n, d] = tok.split(':'); return [n === 'r' ? 0 : freq(n), parseFloat(d)]; });
  const rep = (s, k) => Array(k).fill(s).join(' ');
  const arp = (notes) => rep(notes.split(' ').map((n) => n + ':0.25').join(' '), 2);
  IV.TRACKS = {
    ode: { title: 'Ode an die Freude', by: 'L. van Beethoven, 1824', bpm: 108, wave: 'triangle',
      lead: 'E5:1 E5:1 F5:1 G5:1 G5:1 F5:1 E5:1 D5:1 C5:1 C5:1 D5:1 E5:1 E5:1.5 D5:0.5 D5:2 E5:1 E5:1 F5:1 G5:1 G5:1 F5:1 E5:1 D5:1 C5:1 C5:1 D5:1 E5:1 D5:1.5 C5:0.5 C5:2 D5:1 D5:1 E5:1 C5:1 D5:1 E5:0.5 F5:0.5 E5:1 C5:1 D5:1 E5:0.5 F5:0.5 E5:1 D5:1 C5:1 D5:1 G4:2 E5:1 E5:1 F5:1 G5:1 G5:1 F5:1 E5:1 D5:1 C5:1 C5:1 D5:1 E5:1 D5:1.5 C5:0.5 C5:2 r:2',
      bass: 'C3:4 G2:4 C3:4 G2:4 C3:4 G2:4 C3:4 G2:2 C3:2 G2:4 C3:4 G2:4 C3:2 G2:2 C3:4 G2:4 C3:4 G2:2 C3:2 r:2' },
    elise: { title: 'Für Elise', by: 'L. van Beethoven, 1810', bpm: 66, wave: 'sine',
      lead: 'E5:0.25 D#5:0.25 E5:0.25 D#5:0.25 E5:0.25 B4:0.25 D5:0.25 C5:0.25 A4:0.5 r:0.25 C4:0.25 E4:0.25 A4:0.25 B4:0.5 r:0.25 E4:0.25 G#4:0.25 B4:0.25 C5:0.5 r:0.25 E4:0.25 E5:0.25 D#5:0.25 E5:0.25 D#5:0.25 E5:0.25 B4:0.25 D5:0.25 C5:0.25 A4:0.5 r:0.25 C4:0.25 E4:0.25 A4:0.25 B4:0.5 r:0.25 E4:0.25 C5:0.25 B4:0.25 A4:1.5 r:1' },
    mountain: { title: 'In der Halle des Bergkönigs', by: 'E. Grieg, 1875', bpm: 138, wave: 'square',
      lead: rep('B3:0.5 C#4:0.5 D4:0.5 E4:0.5 F#4:0.5 D4:0.5 F#4:1 E#4:0.5 C#4:0.5 E#4:1 E4:0.5 C4:0.5 E4:1 B3:0.5 C#4:0.5 D4:0.5 E4:0.5 F#4:0.5 D4:0.5 F#4:0.5 B4:0.5 A4:0.5 F#4:0.5 D4:0.5 F#4:0.5 A4:2', 2) + ' r:1',
      bass: rep('B2:1 F#2:1', 16) + ' r:1' },
    nacht: { title: 'Eine kleine Nachtmusik', by: 'W. A. Mozart, 1787', bpm: 120, wave: 'triangle',
      lead: 'G4:1 r:0.5 D4:0.5 G4:1 r:0.5 D4:0.5 G4:0.5 D4:0.5 G4:0.5 B4:0.5 D5:2 C5:1 r:0.5 A4:0.5 C5:1 r:0.5 A4:0.5 C5:0.5 A4:0.5 F#4:0.5 A4:0.5 D4:2 r:2',
      bass: 'G2:2 G2:2 G2:2 G2:2 D2:2 D2:2 D2:2 D2:2 r:2' },
    minuet: { title: 'Menuett G-Dur', by: 'C. Petzold, ~1725', bpm: 126, wave: 'triangle',
      lead: 'D5:1 G4:0.5 A4:0.5 B4:0.5 C5:0.5 D5:1 G4:1 G4:1 E5:1 C5:0.5 D5:0.5 E5:0.5 F#5:0.5 G5:1 G4:1 G4:1 C5:1 D5:0.5 C5:0.5 B4:0.5 A4:0.5 B4:1 C5:0.5 B4:0.5 A4:0.5 G4:0.5 F#4:1 G4:0.5 A4:0.5 B4:0.5 G4:0.5 A4:3 r:1',
      bass: 'G2:3 B2:3 C3:3 B2:3 A2:3 G2:3 D3:3 F#2:3 r:1' },
    prelude: { title: 'Präludium C-Dur BWV 846', by: 'J. S. Bach, 1722', bpm: 64, wave: 'sine',
      lead: [arp('C4 E4 G4 C5 E5 G4 C5 E5'), arp('C4 D4 A4 D5 F5 A4 D5 F5'), arp('B3 D4 G4 D5 F5 G4 D5 F5'), arp('C4 E4 G4 C5 E5 G4 C5 E5'), arp('C4 E4 A4 E5 A5 A4 E5 A5'), arp('C4 D4 F#4 A4 D5 F#4 A4 D5'), arp('B3 D4 G4 D5 G5 G4 D5 G5'), arp('B3 C4 E4 G4 C5 E4 G4 C5')].join(' ') + ' r:1' },
  };
  Object.values(IV.TRACKS).forEach((tr) => { tr.Ln = parse(tr.lead); tr.Bn = tr.bass ? parse(tr.bass) : null; });
  const Music = (IV.Music = {
    on: true, cur: null, timer: null, out: null,
    graph() { Sfx.ensure(); const c = Sfx.ctx; if (!c) return null; if (!this.out) { this.out = c.createGain(); this.out.gain.value = 0; const dl = c.createDelay(); dl.delayTime.value = 0.27; const fb = c.createGain(); fb.gain.value = 0.25; const wet = c.createGain(); wet.gain.value = 0.3; this.out.connect(c.destination); this.out.connect(dl); dl.connect(fb).connect(dl); dl.connect(wet).connect(c.destination); } return c; },
    note(c, fr, t0, dur, wave, vol) { if (!fr) return; const o = c.createOscillator(), g = c.createGain(); o.type = wave; o.frequency.value = fr; const a = Math.min(0.03, dur * 0.2), rel = Math.max(0.05, dur * 0.85); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + a); g.gain.exponentialRampToValueAtTime(vol * 0.5, t0 + rel * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t0 + rel); o.connect(g).connect(this.out); o.start(t0); o.stop(t0 + rel + 0.05); },
    play(id) {
      if (this.cur === id && this.timer) return; this.stop(true); this.cur = id;
      if (!this.on) return; const c = this.graph(); if (!c) return; const tr = IV.TRACKS[id]; if (!tr) return;
      const beat = 60 / tr.bpm; let tl = c.currentTime + 0.15, tb = tl, il = 0, ib = 0; const sq = tr.wave === 'square';
      this.out.gain.cancelScheduledValues(c.currentTime); this.out.gain.setValueAtTime(this.out.gain.value, c.currentTime); this.out.gain.linearRampToValueAtTime(sq ? 0.2 : 0.34, c.currentTime + 1.2);
      const lv = sq ? 0.12 : 0.22;
      const tick = () => { const now = c.currentTime; if (tl < now) { tl = now + 0.05; tb = Math.max(tb, tl); }
        while (tl < now + 0.35) { const [fr, d] = tr.Ln[il]; this.note(c, fr, tl, d * beat, tr.wave, lv); tl += d * beat; il = (il + 1) % tr.Ln.length; }
        if (tr.Bn) while (tb < now + 0.35 && tb < tl + 4 * beat) { const [fr, d] = tr.Bn[ib]; this.note(c, fr, tb, d * beat, 'sine', 0.3); tb += d * beat; ib = (ib + 1) % tr.Bn.length; } };
      tick(); this.timer = setInterval(tick, 60);
    },
    stop(keepId) { if (this.timer) clearInterval(this.timer); this.timer = null; if (this.out && Sfx.ctx) { const c = Sfx.ctx; this.out.gain.cancelScheduledValues(c.currentTime); this.out.gain.setValueAtTime(0, c.currentTime); } if (!keepId) this.cur = null; },
    toggle(v) { this.on = v; const id = this.cur; if (!v) { this.stop(); this.cur = id; } else if (id) { this.cur = null; this.play(id); } },
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (Music.timer) { Music._resume = Music.cur; Music.stop(); } } else if (Music._resume) { const id = Music._resume; Music._resume = null; Music.play(id); } });

  /* ---------- kayıt ---------- */
  const KEY = 'physicshaven.save.v3';
  const Store = (IV.Store = {
    data: null,
    load() { let d = null; try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { d = null; } if (!d || typeof d !== 'object') d = {}; d.profiles = d.profiles || {}; d.settings = Object.assign({ sound: true, music: true, unlockAll: false, lang: null }, d.settings || {}); this.data = d; Sfx.on = !!d.settings.sound; Music.on = !!d.settings.music; if (d.settings.lang) IV.lang = d.settings.lang; return d; },
    save() { try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) { /* gizli mod */ } },
    profile() { const d = this.data; return d.current && d.profiles[d.current] ? d.profiles[d.current] : null; },
    newProfile(name, avatar) { name = String(name || '').trim().slice(0, 24) || 'Kaşif'; const d = this.data; let n = name, i = 2; while (d.profiles[n]) n = name + ' ' + i++; d.profiles[n] = { name: n, avatar: avatar || 0, created: Date.now(), missions: {}, crystals: [], coins: 0, talked: {}, pos: null, stats: { plays: 0, maxCombo: 0, finalDone: false } }; d.current = n; this.save(); return d.profiles[n]; },
    mission(id) { const p = this.profile(); return (p && p.missions[id]) || null; },
    totals(p) { p = p || this.profile(); if (!p) return { score: 0, stars: 0, done: 0 }; let score = 0, stars = 0, done = 0; for (const k in p.missions) { const m = p.missions[k]; score += m.best || 0; stars += m.stars || 0; if (m.stars > 0) done++; } return { score: score + (p.coins || 0), stars, done }; },
  });

  /* ---------- parametre kontrolü ---------- */
  IV.param = function (host, o) {
    const id = 'p' + Math.random().toString(36).slice(2, 8); const d = o.decimals != null ? o.decimals : (String(o.step).split('.')[1] || '').length;
    const wrap = U.el('div', { class: 'param' });
    wrap.innerHTML = `<label for="${id}">${o.label}</label><div class="prow"><button type="button" class="pbtn" aria-label="−">−</button><input id="${id}" type="range" min="${o.min}" max="${o.max}" step="${o.step}" value="${o.value}"><button type="button" class="pbtn" aria-label="+">+</button><span class="pnumwrap"><input class="pnum" inputmode="decimal" aria-label="${U.esc(o.label)}"><span class="punit">${o.unit || ''}</span></span></div>`;
    host.appendChild(wrap);
    const range = wrap.querySelector('input[type=range]'), num = wrap.querySelector('.pnum'), [minus, plus] = wrap.querySelectorAll('.pbtn');
    let val = o.value; const api = { el: wrap, get value() { return val; }, set value(v) { set(v, false); }, onChange: o.onChange || null, disable(b) { range.disabled = num.disabled = minus.disabled = plus.disabled = !!b; } };
    function set(v, fire = true) { if (!isFinite(v)) v = val; v = U.clamp(Math.round((v - o.min) / o.step) * o.step + o.min, o.min, o.max); v = U.round(v, d + 2); val = v; range.value = v; num.value = U.fmt(v, d).replace(IV.lang === 'en' ? /,/g : /\./g, ''); if (fire && api.onChange) api.onChange(v); }
    range.addEventListener('input', () => set(parseFloat(range.value)));
    num.addEventListener('change', () => set(U.parse(num.value)));
    num.addEventListener('keydown', (e) => { if (e.key === 'Enter') { set(U.parse(num.value)); e.preventDefault(); } });
    let hold = null; const step = (s) => { set(val + s * o.step); Sfx.play('tick'); };
    [[minus, -1], [plus, 1]].forEach(([b, s]) => { b.addEventListener('pointerdown', (e) => { e.preventDefault(); step(s); let n = 0; hold = setInterval(() => { n++; step(s * (n > 10 ? 5 : 1)); }, 110); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, () => clearInterval(hold))); b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); step(s); } }); });
    set(o.value, false); return api;
  };

  /* ---------- karakter portresi ---------- */
  IV.portrait = (ch) => `<span class="portrait" style="--pc:${ch.color}"><span>${ch.emoji}</span></span>`;

  /* ---------- görev kabuğu ---------- */
  const W = 960, H = 540;
  IV.Mission = function (opts) {
    // opts: {root, mission, unit, engine:{canvas:true|false, create(api)}, intro:[{who, text}], onFinish(r), onExit()}
    const m = opts.mission, root = opts.root;
    root.innerHTML = `<section class="mscreen" aria-label="${U.esc(IV.L(m.title))}">
      <div class="mhud">
        <button class="btn sm ghost" data-act="exit" aria-label="${IV.t('exit')}">✕</button>
        <div class="mtitle"><span class="mico">${m.icon}</span><span><b>${U.esc(IV.L(m.title))}</b><small>${U.esc(IV.L(opts.unit.name))} · ${U.esc(IV.t('type_' + m.type))}</small></span></div>
        <div class="mstats"><div class="mstat" data-k="round"><small>${IV.t('round')}</small><b>–</b></div><div class="mstat" data-k="combo"><small>${IV.t('combo')}</small><b>×1</b></div><div class="mstat score" data-k="score"><small>${IV.t('score')}</small><b>0</b></div></div>
        <button class="btn sm ghost" data-act="music" aria-label="${IV.t('music')}">🎵</button><button class="btn sm ghost" data-act="sound" aria-label="${IV.t('sfx')}">${Sfx.on ? '🔊' : '🔇'}</button>
      </div>
      <div class="mstage">${opts.engine.canvas ? '<canvas width="960" height="540"></canvas>' : '<div class="mdom"></div>'}<div class="moverlay" hidden></div></div>
      <div class="mcontrols"></div>
    </section>`;
    const canvas = root.querySelector('canvas'), g = canvas ? canvas.getContext('2d') : null;
    const overlay = root.querySelector('.moverlay'), controls = root.querySelector('.mcontrols'), dom = root.querySelector('.mdom');
    const hud = (k) => root.querySelector(`.mstat[data-k=${k}] b`);
    let scale = 1, ro = null;
    if (canvas) { const resize = () => { const r = canvas.getBoundingClientRect(); const dpr = Math.min(2, window.devicePixelRatio || 1); const w = Math.max(320, Math.round(r.width)); canvas.width = Math.round(w * dpr); canvas.height = Math.round(w * 9 / 16 * dpr); scale = canvas.width / W; }; ro = new ResizeObserver(resize); ro.observe(canvas); resize(); }
    const st = { score: 0, combo: 0, maxCombo: 0, hits: 0, misses: 0 }; const pops = [], parts = []; let shakeT = 0, shakeA = 0;
    const keys = new Set(), pointer = { x: 0, y: 0, down: false };
    let game = null, running = true, paused = true, started = false, raf = 0, last = 0, finished = false, onNext = null, drawErr = false, playT = 0, radioEl = null, radioT = 0; const radioDone = [];
    const api = {
      W, H, g, dom, controls, keys, pointer, mission: m, unit: opts.unit, level: m.data || {},
      get paused() { return paused; },
      sfx: (n) => Sfx.play(n, st.combo),
      mult() { return st.combo >= 8 ? 2 : st.combo >= 5 ? 1.5 : st.combo >= 3 ? 1.25 : 1; },
      hit(base, x, y, label) { st.combo++; st.hits++; st.maxCombo = Math.max(st.maxCombo, st.combo); const pts = Math.round(base * api.mult()); st.score += pts; upd(); if (x != null) { api.pop(x, y, (label ? label + ' ' : '') + '+' + pts, C.green); api.burst(x, y, C.green, 14); } Sfx.play(base >= 95 ? 'perfect' : 'hit', st.combo); return pts; },
      partial(base, x, y, label) { st.combo = 0; const pts = Math.round(base); st.score += pts; upd(); if (x != null) api.pop(x, y, (label ? label + ' ' : '') + '+' + pts, C.orange); Sfx.play('click'); return pts; },
      miss(x, y, label) { st.combo = 0; st.misses++; upd(); if (x != null) api.pop(x, y, label || IV.t('miss'), C.red); Sfx.play('miss'); api.shake(6); },
      grade(acc, x, y, max = 100) { if (acc >= 0.8) return api.hit(Math.round(max * acc), x, y, acc >= 0.97 ? IV.t('perfect') : IV.t('good')); if (acc >= 0.25) return api.partial(Math.round(max * acc * 0.8), x, y, IV.t('close')); api.miss(x, y, IV.t('miss')); return 0; },
      addScore(n) { st.score = Math.max(0, st.score + Math.round(n)); upd(); },
      radio(who, text, dur = 5) { const ch = IV.CHARS[who]; if (!ch) return; const host = root.querySelector('.mstage') || root; if (!radioEl || !radioEl.isConnected) { radioEl = U.el('div', { class: 'mradio', role: 'status' }); host.appendChild(radioEl); } radioEl.innerHTML = `${IV.portrait(ch)}<div><small>📻 ${U.esc(IV.L(ch.name))}</small><p>${IV.L(text)}</p></div>`; radioEl.classList.add('on'); radioT = dur; Sfx.play('talk'); },
      setRound(i, n) { hud('round').textContent = `${Math.min(i, n)}/${n}`; },
      get score() { return st.score; }, get combo() { return st.combo; },
      pop(x, y, text, color = C.ink, size = 22) { pops.push({ x, y, text, color, life: 1.2, size }); },
      burst(x, y, color = C.orange, n = 18, sp = 220) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = sp * (0.3 + Math.random()); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: 0.6 + Math.random() * 0.6, color, size: 2 + Math.random() * 3 }); } },
      shake(a = 8) { shakeA = Math.max(shakeA, a); shakeT = 0.35; },
      param: (o) => IV.param(controls, o),
      button(label, fn, o = {}) { const b = U.el('button', { class: 'btn ' + (o.primary ? 'primary' : '') + (o.cls ? ' ' + o.cls : ''), type: 'button' }, label); b.addEventListener('click', () => { if (paused && !o.always) return; Sfx.play('click'); fn(); }); (o.host || controls).appendChild(b); if (o.key) b.dataset.key = o.key; return b; },
      row(cls = '') { const r = U.el('div', { class: 'crow ' + cls }); controls.appendChild(r); return r; },
      note(html) { const n = U.el('div', { class: 'cnote' }, html); controls.appendChild(n); return n; },
      clearControls() { controls.innerHTML = ''; },
      feedback(o) {
        paused = true; overlay.hidden = false; overlay.className = 'moverlay ' + (o.good === true ? 'good' : o.good === false ? 'bad' : 'info');
        const who = o.who ? IV.CHARS[o.who] : null;
        overlay.innerHTML = `<div class="mocard" role="dialog" aria-live="polite">${who ? `<div class="mowho">${IV.portrait(who)}<b>${U.esc(IV.L(who.name))}</b></div>` : ''}${o.kicker ? `<p class="kicker">${o.kicker}</p>` : ''}${o.title ? `<h3>${o.title}</h3>` : ''}<div class="mobody">${o.body || ''}</div><button class="btn primary" data-go>${o.btn || IV.t('continue')} <kbd>Enter</kbd></button></div>`;
        onNext = () => { overlay.hidden = true; overlay.innerHTML = ''; onNext = null; paused = false; Sfx.play('click'); if (o.onNext) o.onNext(); };
        overlay.querySelector('[data-go]').addEventListener('click', () => onNext && onNext());
        setTimeout(() => { const b = overlay.querySelector('[data-go]'); if (b) b.focus({ preventScroll: true }); }, 30);
      },
      dialog(lines, done) { // karakter konuşmaları sırası
        let i = 0; const nx = () => { if (i >= lines.length) { done && done(); return; } const ln = lines[i++]; api.feedback({ who: ln.who, body: `<p class="say">${IV.L(ln.text)}</p>`, btn: i >= lines.length && ln.btn ? IV.L(ln.btn) : IV.t('continue'), onNext: nx }); Sfx.play('talk'); };
        nx();
      },
      finish(perf, extra = {}) { if (finished) return; finished = true; running = false; cancelAnimationFrame(raf); perf = U.clamp(perf || 0, 0, 1); const stars = perf >= 0.9 ? 3 : perf >= 0.7 ? 2 : perf >= 0.45 ? 1 : 0; cleanup(); opts.onFinish({ missionId: m.id, score: st.score, perf, stars, maxCombo: st.maxCombo, hits: st.hits, misses: st.misses, extra }); },
    };
    function upd() { hud('score').textContent = U.fmt(st.score, 0); const mm = api.mult(); const cb = hud('combo'); cb.textContent = `${st.combo} · ×${U.fmt(mm, 2)}`; cb.parentElement.classList.toggle('hot', mm > 1); }
    if (canvas) {
      const evPos = (e) => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
      canvas.addEventListener('pointerdown', (e) => { Sfx.ensure(); const p = evPos(e); Object.assign(pointer, p, { down: true }); canvas.setPointerCapture(e.pointerId); if (!paused && game && game.onPointerDown) game.onPointerDown(p); });
      canvas.addEventListener('pointermove', (e) => { const p = evPos(e); Object.assign(pointer, p); if (!paused && game && game.onPointerMove) game.onPointerMove(p); });
      const up = (e) => { const p = evPos(e); pointer.down = false; if (!paused && game && game.onPointerUp) game.onPointerUp(p); };
      canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    }
    function onKeyDown(e) {
      const tag = (e.target && e.target.tagName) || '';
      if (onNext && (e.key === 'Enter' || (e.key === ' ' && tag !== 'BUTTON'))) { e.preventDefault(); onNext(); return; }
      if (e.key === 'Escape') { exit(); return; }
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (paused) return; keys.add(e.key);
      if (game && game.onKey && game.onKey(e) === true) e.preventDefault();
      else { const b = Array.from(root.querySelectorAll(`[data-key="${e.key === ' ' ? 'Space' : e.key}"]`)).find((x) => !x.disabled && !x.hidden && x.offsetParent !== null); if (b) { e.preventDefault(); b.click(); } }
      if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) e.preventDefault();
    }
    function onKeyUp(e) { keys.delete(e.key); if (game && game.onKeyUp) game.onKeyUp(e); }
    window.addEventListener('keydown', onKeyDown); window.addEventListener('keyup', onKeyUp);
    root.querySelector('[data-act=exit]').addEventListener('click', exit);
    const mb = root.querySelector('[data-act=music]'); mb.classList.toggle('off', !Music.on);
    mb.addEventListener('click', () => { Music.toggle(!Music.on); Store.data.settings.music = Music.on; Store.save(); mb.classList.toggle('off', !Music.on); });
    root.querySelector('[data-act=sound]').addEventListener('click', (e) => { Sfx.on = !Sfx.on; Store.data.settings.sound = Sfx.on; Store.save(); e.currentTarget.textContent = Sfx.on ? '🔊' : '🔇'; });
    function cleanup() { window.removeEventListener('keydown', onKeyDown); window.removeEventListener('keyup', onKeyUp); if (ro) ro.disconnect(); if (game && game.destroy) game.destroy(); }
    function exit() { if (finished) return; finished = true; running = false; cancelAnimationFrame(raf); cleanup(); opts.onExit(); }
    function frame(t) {
      if (!running) return; const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
      if (!paused && game && game.update) game.update(dt);
      if (started && !paused && !finished) { playT += dt; const bt = IV.BEATS && IV.BEATS[m.id]; if (bt && bt.mid) [8, 26].forEach((tt, i) => { if (playT >= tt && !radioDone[i] && bt.mid[i]) { radioDone[i] = 1; api.radio(bt.mid[i][0], bt.mid[i][1]); } }); }
      if (radioEl && radioT > 0) { radioT -= dt; if (radioT <= 0) radioEl.classList.remove('on'); }
      if (g) {
        g.setTransform(scale, 0, 0, scale, 0, 0);
        if (shakeT > 0) { shakeT -= dt; const a = shakeA * (shakeT / 0.35); g.translate((Math.random() - 0.5) * a, (Math.random() - 0.5) * a); }
        if (!started) { D.sky(g, W, H, '#BFE6FA', '#F2FAFF'); D.cloud(g, 200, 120, 1.4); D.cloud(g, 700, 90, 1); D.text(g, m.icon, W / 2, H / 2, { size: 120, align: 'center' }); }
        else if (game && game.draw) { try { game.draw(g); } catch (err) { if (!drawErr) { drawErr = true; console.error(err); } } }
        for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; g.globalAlpha = Math.min(1, p.life * 1.5); g.fillStyle = p.color; g.fillRect(p.x, p.y, p.size, p.size); }
        g.globalAlpha = 1;
        for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.life -= dt; if (p.life <= 0) { pops.splice(i, 1); continue; } p.y -= 40 * dt; g.globalAlpha = Math.min(1, p.life * 1.4); D.text(g, p.text, p.x, p.y, { size: p.size, color: p.color, align: 'center', weight: 700, font: 'display', stroke: 4 }); }
        g.globalAlpha = 1;
      } else if (game && game.draw) game.draw();
      raf = requestAnimationFrame(frame);
    }
    game = opts.engine.create(api); upd();
    IV._api = api; api._step = (n, dt = 0.05) => { for (let i = 0; i < n && !paused && !finished; i++) game.update(dt); }; api._game = game;
    const intro = (opts.intro || []).slice();
    const brief = { who: null, kicker: `${m.icon} ${U.esc(IV.t('type_' + m.type))}`, title: U.esc(IV.L(m.title)), body: `<p class="goal">${IV.L(m.goal) || ''}</p>${opts.engine.howto ? `<ul class="howto">${opts.engine.howto.map((h) => `<li>${IV.L(h)}</li>`).join('')}</ul>` : ''}${m.formula ? `<div class="formula">${m.formula}</div>` : ''}`, btn: IV.t('start') };
    const startGame = () => api.feedback(Object.assign({}, brief, { onNext: () => { started = true; if (game.start) game.start(); } }));
    if (intro.length) api.dialog(intro, startGame); else startGame();
    raf = requestAnimationFrame(frame);
    return api;
  };
  IV.Rounds = function (api, n) { const r = { i: 0, n, accs: [] }; r.begin = () => { r.i++; api.setRound(r.i, n); }; r.record = (acc) => r.accs.push(U.clamp(acc, 0, 1)); r.perf = () => r.accs.reduce((a, b) => a + b, 0) / n; r.last = () => r.i >= n; r.next = (fn) => { if (r.last()) api.finish(r.perf()); else fn(); }; return r; };
})();
