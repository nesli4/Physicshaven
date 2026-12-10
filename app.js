/* PhysicsHaven — uygulama: dil seçimi, profil, şehir, görevler, sonuçlar, puan kartı, öğretmen */
(function () {
  'use strict';
  const IV = window.IV, U = IV.U, L = IV.L, t = IV.t, esc = U.esc, Store = IV.Store, Sfx = IV.Sfx, Music = IV.Music;
  const app = document.getElementById('app');
  Store.load();
  document.documentElement.lang = IV.lang;
  let world = null, lastPlace = null, chatOpen = null;
  const T3 = (a, b, c) => [a, b, c];

  const allMissions = () => IV.UNITS.flatMap((u) => u.missions).concat([IV.FINAL]);
  const maxStars = () => allMissions().length * 3;
  const RANKS = [0, 10, 25, 45, 70, 90];
  const rankOf = (s) => { let i = 0; RANKS.forEach((r, k) => { if (s >= r) i = k; }); return { title: t('r' + i), next: RANKS[i + 1] }; };
  const starStr = (n) => `<span class="stars">${'★'.repeat(n)}<i>${'★'.repeat(3 - n)}</i></span>`;
  let primed = false; document.addEventListener('pointerdown', () => { if (!primed) { primed = true; Sfx.ensure(); if (Music.cur) { const id = Music.cur; Music.cur = null; Music.play(id); } } }, true);
  document.addEventListener('keydown', () => { if (!primed) { primed = true; Sfx.ensure(); if (Music.cur) { const id = Music.cur; Music.cur = null; Music.play(id); } } }, true);

  function killWorld() { if (chatOpen) { chatOpen.close(); chatOpen = null; } if (world) { world.destroy(); world = null; } }
  function screen(html, cls = '') { killWorld(); closeModal(); app.className = 'app ' + cls; app.innerHTML = html; window.scrollTo(0, 0); }
  function toast(html) { const el = U.el('div', { class: 'toast', role: 'status' }, html); document.body.appendChild(el); setTimeout(() => el.classList.add('out'), 2800); setTimeout(() => el.remove(), 3400); }

  /* ---------- modal ---------- */
  let modalEl = null;
  function modal(html, o = {}) { closeModal(); if (world) world.pause(); modalEl = U.el('div', { class: 'modal' + (o.wide ? ' wide' : '') }, `<div class="mcard" role="dialog" aria-modal="true"><button class="mclose" aria-label="${t('close_btn')}">✕</button>${html}</div>`); document.body.appendChild(modalEl); modalEl.querySelector('.mclose').addEventListener('click', () => { closeModal(); o.onClose && o.onClose(); }); modalEl.addEventListener('click', (e) => { if (e.target === modalEl) { closeModal(); o.onClose && o.onClose(); } }); const esck = (e) => { if (e.key === 'Escape' && modalEl) { closeModal(); o.onClose && o.onClose(); } }; document.addEventListener('keydown', esck, { once: true }); return modalEl; }
  function closeModal() { if (modalEl) { modalEl.remove(); modalEl = null; if (world) { const w = world; setTimeout(() => { if (!modalEl && world === w) w.resume(); }, 180); } } }
  // karakter konuşması dizisi (şehirde)
  function talk(lines, done) { let i = 0; const nx = () => { if (i >= lines.length) { closeModal(); done && done(); return; } const ln = lines[i++], ch = IV.CHARS[ln.who]; const m = modal(`<div class="talk">${IV.portrait(ch)}<div><b>${esc(L(ch.name))}</b><p>${esc(L(ln.text))}</p></div></div><div class="row end"><button class="btn primary" data-n>${esc(i >= lines.length && ln.btn ? L(ln.btn) : t('continue'))} <kbd>Enter</kbd></button></div>`, { onClose: done }); Sfx.play('talk'); const b = m.querySelector('[data-n]'); b.focus(); b.addEventListener('click', nx); m.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); nx(); } }); }; nx(); }

  /* ---------- dil seçimi ---------- */
  function langScreen(next) {
    Music.play('ode');
    screen(`<section class="start">
      <div class="logo"><span class="lm">⚡</span><h1>Physics<b>Haven</b></h1><p>${['Fiziğin Sığınağı', 'Where Physics Lives', 'Wo Physik lebt'].join(' · ')}</p></div>
      <h2>${['Dil seç', 'Choose your language', 'Sprache wählen'].join(' / ')}</h2>
      <div class="langs">${[['tr', '🇹🇷', 'Türkçe'], ['en', '🇬🇧', 'English'], ['de', '🇩🇪', 'Deutsch']].map(([c, fl, n]) => `<button class="langbtn" data-l="${c}"><span>${fl}</span><b>${n}</b></button>`).join('')}</div>
    </section>`, 'bright');
    app.querySelectorAll('[data-l]').forEach((b) => b.addEventListener('click', () => { Sfx.ensure(); IV.lang = b.dataset.l; Store.data.settings.lang = IV.lang; Store.save(); document.documentElement.lang = IV.lang; next ? next() : profiles(); }));
  }

  /* ---------- profil ---------- */
  function profiles() {
    Music.play('ode'); const d = Store.data, names = Object.keys(d.profiles); let av = 0;
    screen(`<section class="start">
      <div class="logo small"><span class="lm">⚡</span><h1>Physics<b>Haven</b></h1><p>${t('tagline')}</p></div>
      <div class="pcols">
        <form class="card newp" id="newp"><h2>${t('new_player')}</h2>
          <input id="pname" maxlength="24" autocomplete="off" placeholder="${t('name_ph')}" aria-label="${t('name_ph')}">
          <p class="lbl">${t('choose_avatar')}</p><div class="avatars">${IV.AVATARS.map((a, i) => `<button type="button" class="av ${i === 0 ? 'on' : ''}" data-a="${i}">${a}</button>`).join('')}</div>
          <button class="btn primary lg" type="submit">${t('start_game')} →</button></form>
        ${names.length ? `<div class="card"><h2>${t('players_here')}</h2><div class="plist">${names.map((n) => { const p = d.profiles[n], tt = Store.totals(p); return `<button class="pbtn2" data-n="${esc(n)}"><span class="pav">${IV.AVATARS[p.avatar || 0]}</span><span><b>${esc(n)}</b><small>${rankOf(tt.stars).title} · 💎 ${p.crystals.length}/15 · ${U.fmt(tt.score, 0)}</small></span></button>`; }).join('')}</div></div>` : ''}
      </div>
      <p class="small center">${t('privacy')} · <button class="linkbtn" id="chlang">🌐 ${t('language')}</button></p>
    </section>`, 'bright');
    app.querySelectorAll('.av').forEach((b) => b.addEventListener('click', () => { av = +b.dataset.a; app.querySelectorAll('.av').forEach((x) => x.classList.toggle('on', x === b)); Sfx.play('click'); }));
    app.querySelector('#newp').addEventListener('submit', (e) => { e.preventDefault(); Store.newProfile(app.querySelector('#pname').value, av); city(true); });
    app.querySelectorAll('[data-n]').forEach((b) => b.addEventListener('click', () => { Store.data.current = b.dataset.n; Store.save(); city(); }));
    app.querySelector('#chlang').addEventListener('click', () => langScreen(profiles));
  }

  /* ---------- şehir ---------- */
  function hudHtml() {
    const p = Store.profile(), tt = Store.totals(p), rk = rankOf(tt.stars);
    const nm = (() => { for (const u of IV.UNITS) if (!p.crystals.includes(u.id)) return u; return null; })();
    const goal = nm ? `${nm.icon} ${esc(L(nm.place))} — ${esc(L(nm.missions[0].title))}` : (p.stats.finalDone ? t('all_done') : t('go_final'));
    return `<div class="hud">
      <div class="hleft"><button class="hchip" id="h-prof"><span class="pav">${IV.AVATARS[p.avatar || 0]}</span><span><b>${esc(p.name)}</b><small>${rk.title}</small></span></button>
        <div class="hstat">💎 <b>${p.crystals.length}</b>/15</div><div class="hstat">🪙 <b>${p.coins}</b></div><div class="hstat">⭐ <b>${U.fmt(tt.score, 0)}</b></div></div>
      <div class="hgoal"><small>${nm ? t('next_goal') : ''}</small><b>${goal}</b></div>
      <div class="hright"><button class="hbtn" id="h-mis" title="${t('b_missions')}">🗺️</button><button class="hbtn" id="h-card" title="${t('b_card')}">📄</button><button class="hbtn" id="h-rank" title="${t('b_rank')}">🏆</button><button class="hbtn ${Music.on ? '' : 'off'}" id="h-mus" title="${t('music')}">🎵</button><button class="hbtn" id="h-set" title="${t('b_settings')}">⚙️</button></div>
    </div><div class="hhelp">${t('help')}</div>`;
  }
  function city(fresh) {
    Music.play('ode'); lastPlace = null; const p = Store.profile(); if (!p) return profiles();
    screen(`<div class="cityview"><div class="worldhost"></div>${hudHtml()}</div>`, 'game');
    world = IV.World(app.querySelector('.worldhost'), { onEnter: enter, onTalk: citizen });
    bindHud();
    if (fresh || !p.seenIntro) { p.seenIntro = true; Store.save(); setTimeout(() => talk(IV.STORY.opening), 300); }
  }
  function refreshHud() { const h = app.querySelector('.hud'); if (!h) return; const wrap = U.el('div', null, hudHtml()); h.replaceWith(wrap.firstElementChild); const hh = app.querySelector('.hhelp'); if (hh) hh.remove(); app.querySelector('.cityview').appendChild(wrap.lastElementChild); bindHud(); }
  function bindHud() {
    const $ = (id) => app.querySelector(id);
    $('#h-prof').addEventListener('click', settings); $('#h-set').addEventListener('click', settings);
    $('#h-mis').addEventListener('click', missionList); $('#h-card').addEventListener('click', () => scorecard(city)); $('#h-rank').addEventListener('click', leaderboard);
    $('#h-mus').addEventListener('click', (e) => { Sfx.ensure(); Music.toggle(!Music.on); Store.data.settings.music = Music.on; Store.save(); e.currentTarget.classList.toggle('off', !Music.on); });
  }
  function citizen(n, fact) {
    const p = Store.profile(); const first = !p.talked[n.id];
    if (first) { p.talked[n.id] = 1; p.coins += 5; Store.save(); Sfx.play('coin'); refreshHud(); toast(`🪙 ${t('talk_reward')}`); }
    openChat({ emoji: n.emoji, color: '#9AA6AE', name: T3('Vatandaş', 'Citizen', 'Bürger:in'), role: T3('PhysicsHaven sakini', 'PhysicsHaven local', 'Einwohner:in'), greet: [L(fact) + ' Bana istediğini sorabilirsin!', L(fact) + ' Ask me anything!', L(fact) + ' Frag mich ruhig!'].map((x, i) => (IV.lang === ['tr', 'en', 'de'][i] ? x : x)) });
  }
  function openChat(persona) {
    const host = app.querySelector('.cityview') || app; if (chatOpen) chatOpen.close(); if (world) world.pause();
    chatOpen = IV.Chat.open(host, persona, () => { chatOpen = null; if (world) { const w = world; setTimeout(() => { if (world === w && !modalEl) w.resume(); }, 120); } });
  }
  const back = () => (lastPlace ? interior(lastPlace) : city());

  /* ---------- iç mekânlar ---------- */
  function hostPersona(u) {
    const ch = IV.CHARS[u.who], R = IV.ROOMS[u.id] || {}, titles = u.missions.map((m) => L(m.title)).join(' / ');
    return { charId: u.who, emoji: ch.emoji, color: ch.color, name: ch.name, role: u.place, topic: u.id, ask: (R.ask || []).concat([T3('ipucu ver', 'give me a hint', 'gib mir einen Tipp')]),
      greet: T3(`Hoş geldin! Burası ${L(u.place)} – ${L(u.name)} konusunun evi. Görev terminallerine yürü ya da bana bir şey sor.`, `Welcome to the ${L(u.place)} – home of ${L(u.name)}. Walk to a mission pad or ask me something.`, `Willkommen im ${L(u.place)} – hier dreht sich alles um ${L(u.name)}. Geh zu einem Missionsfeld oder frag mich etwas.`),
      hint: T3(`Buradaki görevler: ${titles}. Ana görevi (💎) en az 1 yıldızla bitirirsen kristali alırsın. Her görevin başında nasıl oynanacağı yazıyor.`, `Missions here: ${titles}. Finish the main one (💎) with at least 1 star to win the crystal. Each mission explains how to play.`, `Missionen hier: ${titles}. Schaffe die Hauptmission (💎) mit mindestens 1 Stern für den Kristall.`),
      idle: [T3('Hadi, bir görev dene!', 'Go on, try a mission!', 'Los, probier eine Mission!')] };
  }
  const ambPersonas = (key) => ((IV.ROOMS[key] || {}).amb || []).map((a) => ({ emoji: a.e, color: '#9AA6AE', name: a.n, role: a.role, idle: a.idle, topic: a.topic || key, ask: (IV.ROOMS[key] || {}).ask }));
  function interior(key) {
    lastPlace = key; const p = Store.profile(); const R = IV.ROOMS[key];
    screen(`<div class="cityview"><div class="worldhost"></div></div>`, 'game');
    let title, icon, pads = [], npcs = [];
    if (key === 'space') {
      title = t('w_space'); icon = '🚀'; Music.play('prelude'); const st = Store.mission('space_rocket'); const launched = p.space && p.space.launched;
      pads = [{ icon: '🚀', label: t('sp_rocket'), stars: st ? st.stars : 0, act: () => play('space_rocket') }, { icon: '🪐', label: t('sp_planets'), badge: launched ? '' : '🔒', act: () => (launched || Store.data.settings.unlockAll ? spaceMap() : toast('🔒 ' + t('sp_locked'))) }];
      npcs = [{ persona: Object.assign({ charId: 'kuark', emoji: IV.CHARS.kuark.emoji, color: IV.CHARS.kuark.color, name: IV.CHARS.kuark.name, role: T3('Uzay Limanı müdürü', 'Spaceport director', 'Raumhafenleiter'), topic: 'space', ask: R.ask.concat([T3('ipucu ver', 'give me a hint', 'Tipp')]), hint: T3('Önce Roket Fırlatma görevinde 100 km’ye ulaş. Sonra Gezegen Haritası açılır: Ay, Mars, Venüs, Jüpiter ve Titan seni bekliyor!', 'First reach 100 km in the Rocket Launch. Then the Planet Map opens: the Moon, Mars, Venus, Jupiter and Titan await!', 'Erreiche zuerst 100 km beim Raketenstart. Dann öffnet sich die Planetenkarte!'), greet: T3('Uzay Limanı’na hoş geldin! Roketimiz hazır. Uzaya çıkıp uzaylılarla tanışmaya ne dersin? 👽', 'Welcome to the Spaceport! Our rocket is ready. Fancy going to space and meeting some aliens? 👽', 'Willkommen im Raumhafen! Die Rakete ist bereit. Lust auf Aliens? 👽') }), host: true, x: 13.8, y: 4.6, still: true }];
    } else if (key === 'lab') {
      title = t('w_lab'); icon = '🛠️'; Music.play('prelude'); const done = Object.keys((p.workshop || {}).c || {}).length;
      pads = [{ icon: '🎳', label: L(T3('Mekanik tezgâhı', 'Mechanics bench', 'Mechanik-Werkbank')), badge: done ? `✅${done}` : '', act: () => sandbox('mech') }, { icon: '⚡', label: L(T3('Elektrik tezgâhı', 'Electric bench', 'Elektro-Werkbank')), color: '#C79A00', act: () => sandbox('elec') }, { icon: '🔦', label: L(T3('Optik tezgâhı', 'Optics bench', 'Optik-Werkbank')), color: '#D2468A', act: () => sandbox('optic') }];
      npcs = [{ persona: { charId: 'mila', small: true, emoji: IV.CHARS.mila.emoji, color: IV.CHARS.mila.color, name: IV.CHARS.mila.name, role: T3('Atölye sorumlusu', 'Workshop lead', 'Werkstattleitung'), topic: 'u12_2', topics: ['u9_2', 'u10_2'], ask: R.ask.concat([T3('ipucu ver', 'give me a hint', 'Tipp')]), hint: T3('Terminale gir, raftan nesneleri elinle sürükle. Yerçekimini değiştir, rampayı eğ, yayla topu fırlat. 🎯 düğmesinde küçük görevler var!', 'Step on the pad and drag items off the shelf with your hand. Change gravity, tilt ramps, launch balls with springs. The 🎯 button has small challenges!', 'Tritt aufs Feld und ziehe Dinge aus dem Regal. Ändere die Schwerkraft, kippe Rampen, schleudere Bälle. 🎯 hat kleine Aufgaben!'), greet: T3('Selam! Burada her şeyi kendi ellerinle deneyebilirsin. Ne yaparsan yap, fizik yasaları hep geçerli! 🖐️', 'Hi! Here you can try everything with your own hands. Whatever you do, the laws of physics still apply! 🖐️', 'Hi! Hier probierst du alles mit eigenen Händen. Die Physik gilt immer! 🖐️') }, host: true, x: 13.8, y: 4.6, still: true }];
    } else {
      const u = IV.UNITS.find((x) => x.id === key); title = L(u.place); icon = u.icon; Music.play(u.track);
      pads = u.missions.map((m) => { const st = Store.mission(m.id); return { icon: m.icon, label: L(m.title), stars: st ? st.stars : 0, badge: m.main ? (p.crystals.includes(u.id) ? '💎' : '⭐') : '', color: m.main ? '#E8760A' : '#0E9384', act: () => play(m.id) }; });
      npcs = [{ persona: hostPersona(u), host: true, x: 13.8, y: 4.6, still: true }];
    }
    ambPersonas(key).forEach((a, i) => npcs.push({ persona: a, x: [4, 13, 8][i % 3], y: [6.8, 8.2, 8.6][i % 3] }));
    world = IV.Interior(app.querySelector('.worldhost'), { key, room: R, title, icon, pads, npcs, onExit: () => city(), onPad: (pd) => pd.act(), onChat: (persona) => openChat(persona) });
  }
  function spaceMap() {
    lastPlace = 'space'; screen('<div class="mhost spacehost"></div>', 'bright'); Music.play('prelude');
    IV.Space.map(app.querySelector('.spacehost'), { onExit: () => interior('space'), onPlanet: planet });
  }
  function planet(k) {
    screen(`<div class="cityview"><div class="worldhost"></div></div>`, 'game');
    world = IV.Space.surface(app.querySelector('.worldhost'), k, { onExit: spaceMap, onChat: openChat, onDone: () => toast(t('sp_done')) });
  }
  function sandbox(kind = 'mech') {
    lastPlace = 'lab'; const TABS = [['mech', '🎳', T3('Mekanik', 'Mechanics', 'Mechanik')], ['elec', '⚡', T3('Elektrik', 'Electricity', 'Elektrik')], ['optic', '🔦', T3('Optik', 'Optics', 'Optik')]];
    screen(`<div class="labwrap"><div class="labtabs"><button class="btn sm" data-out>🚪 ${t('i_exit')}</button>${TABS.map(([k, i, n]) => `<button class="ltab ${k === kind ? 'on' : ''}" data-k="${k}">${i} ${esc(L(n))}</button>`).join('')}</div><div class="sbhost"></div></div>`, 'game');
    const hostEl = app.querySelector('.sbhost'); const o = { onExit: () => interior('lab') };
    const bench = kind === 'elec' ? IV.Bench.elec(hostEl, o) : kind === 'optic' ? IV.Bench.optic(hostEl, o) : IV.Sandbox(hostEl, o);
    world = { pause() {}, resume() {}, destroy: bench.destroy, sb: bench };
    app.querySelector('.labtabs [data-out]').addEventListener('click', () => interior('lab'));
    app.querySelectorAll('.labtabs [data-k]').forEach((b) => b.addEventListener('click', () => { if (b.dataset.k !== kind) sandbox(b.dataset.k); }));
  }


  /* ---------- bina menüsü ---------- */
  function enter(key) {
    if (key === 'hq') return hq(); if (key === 'final') return tower();
    return interior(key);
    const u = IV.UNITS.find((x) => x.id === key), p = Store.profile(), ch = IV.CHARS[u.who];
    Music.play(u.track);
    const list = u.missions.map((m) => { const st = Store.mission(m.id); return `<div class="mrow ${m.main ? 'main' : ''}"><span class="mi">${m.icon}</span><div><b>${esc(L(m.title))}</b><small>${m.main ? t('main_badge') : t('side_badge')} · ${t('type_' + m.type)}</small>${st ? `<small>${starStr(st.stars)} ${t('best')} ${U.fmt(st.best, 0)}</small>` : ''}</div><button class="btn ${m.main ? 'primary' : ''}" data-m="${m.id}">${st ? t('replay') : t('play')} ▶</button></div>`; }).join('');
    modal(`<div class="bhead" style="--uc:${u.color}"><span class="bi">${u.icon}</span><div><p class="kicker">${t('grade_n', { n: u.grade })} · ${esc(L(u.name))}</p><h2>${esc(L(u.place))} ${p.crystals.includes(u.id) ? '💎' : ''}</h2></div></div>
      <div class="talk small">${IV.portrait(ch)}<div><b>${esc(L(ch.name))}</b><p>${esc(L(IV.INTRO_LINES(u, u.missions[0])[0].text))}</p></div></div>
      <div class="mlist">${list}</div>`, { onClose: () => Music.play('ode') });
    modalEl.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => play(b.dataset.m)));
  }
  function hq() {
    const p = Store.profile(), need = Math.max(0, IV.FINAL_NEED - p.crystals.length);
    modal(`<div class="bhead" style="--uc:#0E9384"><span class="bi">🤖</span><div><p class="kicker">PhysicsHaven</p><h2>${t('hq_title')}</h2></div></div>
      <div class="talk small">${IV.portrait(IV.CHARS.zeph)}<div><b>ZEPH</b><p>${t('hq_text')} ${need ? t('final_locked', { n: need }) : t('final_ready')}</p></div></div>
      <div class="cgrid">${IV.UNITS.map((u) => `<button class="cslot ${p.crystals.includes(u.id) ? 'on' : ''}" data-u="${u.id}" title="${esc(L(u.place))}"><span>${p.crystals.includes(u.id) ? '💎' : u.icon}</span><small>${u.grade}</small></button>`).join('')}</div>
      <div class="row"><button class="btn" id="story">${t('story_btn')}</button><button class="btn" id="card">📄 ${t('b_card')}</button></div>`);
    modalEl.querySelectorAll('[data-u]').forEach((b) => b.addEventListener('click', () => { closeModal(); world.teleport(b.dataset.u); }));
    modalEl.querySelector('#story').addEventListener('click', () => { closeModal(); talk(IV.STORY.opening); });
    modalEl.querySelector('#card').addEventListener('click', () => scorecard(city));
  }
  function tower() {
    const p = Store.profile(), need = Math.max(0, IV.FINAL_NEED - p.crystals.length), open = need === 0 || Store.data.settings.unlockAll;
    const st = Store.mission('final');
    modal(`<div class="bhead" style="--uc:#4B2FB0"><span class="bi">🦹</span><div><p class="kicker">FINAL</p><h2>${t('w_tower')}</h2></div></div>
      <div class="talk small">${IV.portrait(IV.CHARS.entropi)}<div><b>${esc(L(IV.CHARS.entropi.name))}</b><p>${open ? t('final_ready') : t('final_locked', { n: need })}</p></div></div>
      ${open ? `<div class="mlist"><div class="mrow main"><span class="mi">🦹</span><div><b>${esc(L(IV.FINAL.title))}</b><small>${t('type_chase')}</small>${st ? `<small>${starStr(st.stars)} ${t('best')} ${U.fmt(st.best, 0)}</small>` : ''}</div><button class="btn primary" data-m="final">${t('play')} ▶</button></div></div>` : `<p class="lock">🔒 💎 ${p.crystals.length}/${IV.FINAL_NEED}</p>`}`);
    const b = modalEl.querySelector('[data-m]'); if (b) b.addEventListener('click', () => play('final'));
  }
  function missionList() {
    const p = Store.profile();
    const rows = [9, 10, 11, 12].map((gr) => `<h3>${t('grade_n', { n: gr })}</h3>` + IV.UNITS.filter((u) => u.grade === gr).map((u) => `<div class="ulist"><span class="ui" style="background:${u.color}">${u.icon}</span><div><b>${esc(L(u.place))} ${p.crystals.includes(u.id) ? '💎' : ''}</b><small>${esc(L(u.name))}</small></div><div class="ums">${u.missions.map((m) => { const s = Store.mission(m.id); return `<button class="umb ${m.main ? 'main' : ''}" data-m="${m.id}" title="${esc(L(m.title))}">${m.icon} ${s ? starStr(s.stars) : ''}</button>`; }).join('')}<button class="umb" data-tp="${u.id}" title="${t('teleport')}">📍</button></div></div>`).join('')).join('');
    modal(`<h2>🗺️ ${t('b_missions')}</h2><div class="ulists">${rows}</div>`, { wide: true });
    modalEl.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => play(b.dataset.m)));
    modalEl.querySelectorAll('[data-tp]').forEach((b) => b.addEventListener('click', () => { closeModal(); world.teleport(b.dataset.tp); }));
  }

  /* ---------- görev ---------- */
  function play(mid) {
    const m = IV.missionById(mid), u = mid === 'final' ? { id: 'final', name: ['Final', 'Finale', 'Finale'], who: 'entropi', track: 'mountain' } : IV.unitOf(mid);
    screen('<div class="mhost"></div>', 'mission'); Music.play(m.type === 'chase' ? 'mountain' : u.track || 'prelude');
    const engine = m.type === 'lab' ? IV.EXP[m.data.exp] : IV.ENGINES[m.type];
    const intro = mid === 'final' ? IV.STORY.finalIntro : IV.EXTRA && IV.EXTRA[mid] ? [] : IV.INTRO_LINES(u, m);
    IV.Mission({ root: app.querySelector('.mhost'), mission: m, unit: u, engine, intro, onExit: () => back(), onFinish: (r) => results(r, m, u) });
  }
  function results(r, m, u) {
    const p = Store.profile(), prev = p.missions[m.id] || { best: 0, stars: 0, plays: 0 };
    const newStars = Math.max(0, r.stars - prev.stars); const coins = newStars * 10 + (r.stars ? 5 : 0);
    p.missions[m.id] = { best: Math.max(prev.best, r.score), stars: Math.max(prev.stars, r.stars), plays: prev.plays + 1, perf: Math.max(prev.perf || 0, r.perf), last: Date.now() };
    p.coins += coins; p.stats.plays++; p.stats.maxCombo = Math.max(p.stats.maxCombo, r.maxCombo);
    let crystal = false; if (m.main && m.id !== 'final' && r.stars > 0 && !p.crystals.includes(u.id)) { p.crystals.push(u.id); crystal = true; }
    const finalWin = m.id === 'final' && r.stars > 0 && !p.stats.finalDone; if (finalWin) p.stats.finalDone = true;
    Store.save(); const tt = Store.totals(p); const review = (r.extra && r.extra.review) || [];
    screen(`<section class="results card">
      <p class="kicker">${m.icon} ${esc(L(m.title))}</p><h1>${r.stars ? t('result_ok') : t('result_fail')}</h1>
      <div class="bigstars">${[0, 1, 2].map((i) => `<span class="${i < r.stars ? 'on' : ''}" style="animation-delay:${0.2 + i * 0.25}s">★</span>`).join('')}</div>
      ${crystal ? `<div class="crystal">💎 ${t('crystal_won')}</div>` : m.main && m.id !== 'final' && !r.stars ? `<p class="small">${t('need_star')}</p>` : ''}
      ${(() => { const bt = IV.BEATS && IV.BEATS[m.id]; const ch = IV.CHARS[(u && u.who) || 'zeph']; return bt && ch ? `<div class="talk small rstory">${IV.portrait(ch)}<div><b>${esc(L(ch.name))}</b><p>${L(r.stars ? bt.win : bt.lose)}</p></div></div>` : ''; })()}
      <div class="rstats"><div><b>${U.fmt(r.score, 0)}</b><small>${t('score')}</small></div><div><b>${IV.lang === 'tr' ? '%' : ''}${U.fmt(r.perf * 100, 0)}${IV.lang !== 'tr' ? ' %' : ''}</b><small>${t('accuracy')}</small></div><div><b>${r.maxCombo}</b><small>${t('max_combo')}</small></div><div><b>🪙 ${coins}</b><small>${t('coins_won', { n: coins })}</small></div></div>
      <p class="grand">${t('your_total')}: <b>${U.fmt(tt.score, 0)}</b> · ${rankOf(tt.stars).title} · 💎 ${p.crystals.length}/15</p>
      ${review.length ? `<details class="review" ${r.stars < 2 ? 'open' : ''}><summary>${t('review')} (${review.length})</summary><ul>${review.map((x) => `<li><b>${esc(x.q)}</b><br>→ ${esc(x.a)}${x.why ? `<br><small>${esc(x.why)}</small>` : ''}</li>`).join('')}</ul></details>` : ''}
      <div class="row center"><button class="btn primary lg" id="back">${lastPlace ? '🚪 ' + t('back_place') : t('back_city')}</button><button class="btn lg" id="again">↻ ${t('retry')}</button><button class="btn lg" id="card">📄 ${t('b_card')}</button></div>
    </section>`, 'bright');
    Sfx.play(r.stars ? 'win' : 'lose'); if (r.stars === 3 || crystal) confetti();
    app.querySelector('#back').addEventListener('click', () => { back(); if (crystal) setTimeout(() => talk([{ who: 'zeph', text: [`Harika! ${p.crystals.length}/15 kristal. ${p.crystals.length >= IV.FINAL_NEED ? 'Entropi Kulesi artık açık!' : 'Sarı yıldızı takip et.'}`, `Great! ${p.crystals.length}/15 crystals. ${p.crystals.length >= IV.FINAL_NEED ? 'Entropy Tower is now open!' : 'Follow the yellow star.'}`, `Super! ${p.crystals.length}/15 Kristalle. ${p.crystals.length >= IV.FINAL_NEED ? 'Der Entropie-Turm ist jetzt offen!' : 'Folge dem gelben Stern.'}`] }]), 400); });
    app.querySelector('#again').addEventListener('click', () => play(m.id));
    app.querySelector('#card').addEventListener('click', () => scorecard(city));
    if (finalWin) setTimeout(() => talk(IV.STORY.ending, () => scorecard(city)), 900);
  }
  function confetti() {
    const c = U.el('canvas', { class: 'confetti', 'aria-hidden': 'true' }); document.body.appendChild(c); const g = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight; const cols = ['#E8760A', '#0E9384', '#21985A', '#6A4BD6', '#D2468A', '#F4C430'];
    const ps = Array.from({ length: 150 }, () => ({ x: Math.random() * c.width, y: -20 - Math.random() * 200, vx: (Math.random() - 0.5) * 120, vy: 80 + Math.random() * 200, c: cols[(Math.random() * 6) | 0], a: Math.random() * 6 }));
    let last = performance.now(), T = 0; (function fr(tm) { const dt = (tm - last) / 1000; last = tm; T += dt; g.clearRect(0, 0, c.width, c.height); ps.forEach((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.a += dt * 5; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.fillRect(-4, -2, 8, 4); g.restore(); }); if (T < 3.5) requestAnimationFrame(fr); else c.remove(); })(last);
  }

  /* ---------- puan kartı ---------- */
  function scorecard(back) {
    const p = Store.profile(), tt = Store.totals(p), rk = rankOf(tt.stars), ms = maxStars(); const note = Math.round((tt.stars / ms) * 100);
    const letter = note >= 85 ? t('g_ex') : note >= 70 ? t('g_good') : note >= 55 ? t('g_mid') : note >= 45 ? t('g_pass') : t('g_low');
    const cell = (m) => { const s = Store.mission(m.id); return `<td>${m.icon} ${esc(L(m.title))}<br>${s ? `${starStr(s.stars)} <small>${U.fmt(s.best, 0)}</small>` : '<small>—</small>'}</td>`; };
    const rows = IV.UNITS.map((u) => `<tr><td><b>${u.icon} ${esc(L(u.place))}</b><br><small>${t('grade_n', { n: u.grade })} · ${esc(L(u.name))}</small></td>${u.missions.map(cell).join('')}<td class="cc">${p.crystals.includes(u.id) ? '💎' : '·'}</td></tr>`).join('');
    const fs = Store.mission('final');
    screen(`<section class="scorecard">
      <div class="noprint row"><button class="btn sm" id="back">← ${t('back_city')}</button><button class="btn sm primary" id="print">${t('print')}</button></div>
      <div class="sc-head card"><div><p class="kicker">PhysicsHaven · ${t('report_title')}</p><h1>${IV.AVATARS[p.avatar || 0]} ${esc(p.name)}</h1><p class="small">${new Date().toLocaleDateString(IV.lang === 'tr' ? 'tr-TR' : IV.lang === 'de' ? 'de-DE' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' })} · ${rk.title}</p></div>
        <div class="sc-box"><small>${t('total_score')}</small><b>${U.fmt(tt.score, 0)}</b></div><div class="sc-box note"><small>${t('grade100')}</small><b>${note}</b><em>${letter}</em></div></div>
      <div class="sc-mini"><div><b>${tt.stars}</b><small>/ ${ms} ${t('stars')}</small></div><div><b>💎 ${p.crystals.length}</b><small>/ 15 ${t('crystals')}</small></div><div><b>${tt.done}</b><small>${t('missions_done')}</small></div><div><b>🪙 ${p.coins}</b><small>${t('hud_coins')}</small></div><div><b>${fs ? starStr(fs.stars) : '—'}</b><small>Final</small></div></div>
      <div class="tblwrap card"><table class="tbl"><thead><tr><th>${t('unit')}</th><th>${t('main')}</th><th>${t('side')}</th><th>💎</th></tr></thead><tbody>${rows}</tbody></table></div>
      <p class="small">${t('card_note')}</p>
    </section>`, 'bright');
    app.querySelector('#back').addEventListener('click', () => (back || city)());
    app.querySelector('#print').addEventListener('click', () => window.print());
  }
  function leaderboard() {
    const d = Store.data; const rows = Object.values(d.profiles).map((p) => ({ p, tt: Store.totals(p) })).sort((a, b) => b.tt.score - a.tt.score);
    modal(`<h2>🏆 ${t('b_rank')}</h2><p class="small">${t('lb_note')}</p><table class="tbl"><thead><tr><th>#</th><th>${t('player')}</th><th>${t('rank')}</th><th>💎</th><th>★</th><th>${t('total_score')}</th></tr></thead><tbody>${rows.map((r, i) => `<tr class="${r.p.name === d.current ? 'me' : ''}"><td>${i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</td><td>${IV.AVATARS[r.p.avatar || 0]} ${esc(r.p.name)}</td><td>${rankOf(r.tt.stars).title}</td><td>${r.p.crystals.length}</td><td>${r.tt.stars}</td><td><b>${U.fmt(r.tt.score, 0)}</b></td></tr>`).join('')}</tbody></table>`, { wide: true });
  }

  /* ---------- ayarlar ---------- */
  function settings() {
    modal(`<h2>⚙️ ${t('settings')}</h2>
      <p class="lbl">${t('language')}</p><div class="langs small">${[['tr', '🇹🇷', 'Türkçe'], ['en', '🇬🇧', 'English'], ['de', '🇩🇪', 'Deutsch']].map(([c, fl, n]) => `<button class="langbtn ${IV.lang === c ? 'on' : ''}" data-l="${c}"><span>${fl}</span><b>${n}</b></button>`).join('')}</div>
      <label class="tog"><input type="checkbox" id="snd" ${Sfx.on ? 'checked' : ''}> ${t('sound_l')}</label>
      <label class="tog"><input type="checkbox" id="mus" ${Music.on ? 'checked' : ''}> ${t('music_l')}</label>
      <p class="small">🎵 ${t('now_playing')}: ${Music.cur ? `${IV.TRACKS[Music.cur].title} — ${IV.TRACKS[Music.cur].by}` : '—'}</p>
      <div class="row"><button class="btn" id="chp">${t('change_player')}</button><button class="btn" id="tch">👩‍🏫 ${t('teacher')}</button></div>`);
    modalEl.querySelectorAll('[data-l]').forEach((b) => b.addEventListener('click', () => { IV.lang = b.dataset.l; Store.data.settings.lang = IV.lang; Store.save(); document.documentElement.lang = IV.lang; closeModal(); city(); }));
    modalEl.querySelector('#snd').addEventListener('change', (e) => { Sfx.on = e.target.checked; Store.data.settings.sound = Sfx.on; Store.save(); });
    modalEl.querySelector('#mus').addEventListener('change', (e) => { Music.toggle(e.target.checked); Store.data.settings.music = Music.on; Store.save(); refreshHud(); });
    modalEl.querySelector('#chp').addEventListener('click', profiles);
    modalEl.querySelector('#tch').addEventListener('click', teacher);
  }
  function teacher() {
    const st = Store.data.settings;
    const rows = IV.UNITS.map((u) => `<tr><td><b>${u.icon} ${esc(L(u.name))}</b><br><small>${t('grade_n', { n: u.grade })} · ${esc(L(u.place))}</small></td><td><small>${u.missions.map((m) => `${m.icon} ${esc(L(m.title))} (${t('type_' + m.type)})`).join('<br>')}</small></td><td class="mono"><small>${u.outcomes.join(', ')}</small></td></tr>`).join('');
    screen(`<section class="scorecard">
      <div class="row"><button class="btn sm" id="back">← ${t('back_city')}</button></div>
      <h1>👩‍🏫 ${t('teacher')}</h1><p class="lead">${t('teacher_intro')}</p>
      <div class="card"><label class="tog"><input type="checkbox" id="unl" ${st.unlockAll ? 'checked' : ''}> ${t('unlock_all')}</label>
        <div class="row"><button class="btn" id="csv">${t('csv')}</button><button class="btn danger" id="rst">${t('reset')}</button></div><p class="small" id="cf"></p></div>
      <h2>${t('outcomes')}</h2><div class="tblwrap card"><table class="tbl"><thead><tr><th>${t('unit')}</th><th>${t('mission_col')}</th><th>FİZ</th></tr></thead><tbody>${rows}</tbody></table></div>
      <ul class="tips"><li>${t('tip1')}</li><li>${t('tip2')}</li><li>${t('tip3')}</li><li>${t('tip4')}</li></ul>
      <p class="small">🎵 ${Object.values(IV.TRACKS).map((x) => `${x.title} (${x.by})`).join(' · ')}</p>
    </section>`, 'bright');
    app.querySelector('#back').addEventListener('click', () => city());
    app.querySelector('#unl').addEventListener('change', (e) => { st.unlockAll = e.target.checked; Store.save(); });
    app.querySelector('#csv').addEventListener('click', () => {
      const lines = [['player', 'grade', 'unit', 'mission', 'type', 'best', 'stars', 'accuracy_pct', 'plays'].join(';')];
      for (const p of Object.values(Store.data.profiles)) for (const id in p.missions) { const m = IV.missionById(id), u = IV.unitOf(id), s = p.missions[id]; if (!m) continue; lines.push([p.name, u ? u.grade : 'final', u ? L(u.name) : 'Final', L(m.title), m.type, s.best, s.stars, Math.round((s.perf || 0) * 100), s.plays].map((x) => `"${String(x).replace(/"/g, '""')}"`).join(';')); }
      const blob = new Blob(['﻿' + lines.join('\n')], { type: 'text/csv;charset=utf-8' }); const a = U.el('a', { href: URL.createObjectURL(blob), download: 'physicshaven-results.csv' }); document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    });
    let armed = false; app.querySelector('#rst').addEventListener('click', () => { if (!armed) { armed = true; app.querySelector('#cf').textContent = t('reset_confirm'); return; } localStorage.removeItem('physicshaven.save.v3'); Store.load(); langScreen(); });
  }

  // başlat
  if (!Store.data.settings.lang) langScreen(); else if (Store.profile()) city(); else profiles();
  IV.app = { scene: () => world, interior, spaceMap, planet, sandbox, openChat,  city, play, profiles, scorecard, teacher, langScreen };
})();
