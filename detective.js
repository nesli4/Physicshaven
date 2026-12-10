/* PhysicsHaven — DEDEKTİF motoru: ipuçlarını incele, şüphelileri sorgula, ifadesi fiziğe aykırı olanı bul */
(function () {
  'use strict';
  const IV = window.IV, U = IV.U, L = IV.L, esc = U.esc;
  const SCENES = {
    museum: { bg: 'linear-gradient(180deg,#F7E9D3,#E9D2AE)', deco: '🏛️ 🖼️ 🔭 🦕 🏺' },
    harbor: { bg: 'linear-gradient(180deg,#BFE6FA,#7CC0E8 60%,#3E8FC4)', deco: '⚓ 🚢 🌊 🐟 🛟' },
    road: { bg: 'linear-gradient(180deg,#D7EEF9,#BFD9C0 60%,#8D9AA5)', deco: '🚦 🚗 🚙 🚕 📸' },
    plant: { bg: 'linear-gradient(180deg,#E3F3E1,#B9DDB3 60%,#8CB98A)', deco: '🏭 ⚙️ 🔌 💧 🌬️' },
    city: { bg: 'linear-gradient(180deg,#E8EEF8,#C9D6EA 60%,#A9B8CF)', deco: '🏢 🏚️ 📊 🗺️ 🏗️' },
    lab: { bg: 'linear-gradient(180deg,#F0ECFF,#D9D0FB 60%,#B9AAF2)', deco: '⚛️ 💡 🧊 🔬 ☀️' },
  };
  IV.ENGINES = IV.ENGINES || {};
  IV.ENGINES.detective = {
    canvas: false,
    howto: [
      ['İpucu kartlarına tıklayıp oku (her ipucu +20 puan).', 'Click the clue cards to read them (+20 points each).', 'Klicke die Hinweiskarten an (je +20 Punkte).'],
      ['Şüphelileri sorgula: ifadelerinden biri fizik yasalarına aykırı.', 'Question the suspects: one statement breaks the laws of physics.', 'Befrage die Verdächtigen: Eine Aussage verstößt gegen die Physik.'],
      ['Suçluyu seç, sonra nedenini göster. İlk denemede doğru bulursan tam puan!', 'Pick the culprit, then explain why. Right on the first try = full marks!', 'Wähle den Täter und begründe es. Beim ersten Versuch richtig = volle Punkte!'],
    ],
    create(api) {
      const cs = IV.CASES[api.level.case]; const sc = SCENES[cs.scene] || SCENES.city; const root = api.dom;
      const seen = new Set(), asked = new Set(); let wrong = 0, phase = 'investigate', culpritScore = 0, reasonScore = 0, reasonWrong = 0;
      const culpritIdx = cs.suspects.findIndex((s) => s.culprit);
      const reasons = U.shuffle(cs.reasons.map((r, i) => ({ text: L(r), ok: i === 0 })));
      api.setRound(1, 3);
      function render() {
        root.innerHTML = `<div class="case" style="--scene:${sc.bg}">
          <div class="case-scene"><span class="case-deco">${sc.deco}</span><div class="case-intro">${IV.portrait(IV.CHARS[cs.who])}<p>${esc(L(cs.intro[0]))}</p></div></div>
          <div class="case-grid">
            <section><h4>🔎 ${IV.t('clues')} <small>${seen.size}/${cs.clues.length}</small></h4><div class="clues">${cs.clues.map((c, i) => `<button class="clue ${seen.has(i) ? 'open' : ''}" data-c="${i}"><span class="ci">${c.icon}</span><b>${esc(L(c.title))}</b>${seen.has(i) ? `<p>${esc(L(c.text))}</p>` : `<em>${IV.t('inspect')}</em>`}</button>`).join('')}</div></section>
            <section><h4>🗣️ ${IV.t('suspects')}</h4><div class="suspects">${cs.suspects.map((s, i) => `<div class="suspect ${phase === 'accuse' ? 'pickable' : ''} ${phase === 'reason' && i === culpritIdx ? 'caught' : ''}" data-s="${i}"><div class="sh"><span class="se">${s.emoji}</span><span><b>${esc(s.name)}</b><small>${esc(L(s.role))}</small></span></div>${asked.has(i) ? `<p class="says">“${esc(L(s.says))}”</p>` : `<button class="btn sm" data-ask="${i}">${IV.t('interrogate')}</button>`}${phase === 'accuse' ? `<button class="btn sm primary" data-acc="${i}">${IV.t('accuse_this')}</button>` : ''}</div>`).join('')}</div></section>
          </div>
          ${phase === 'reason' ? `<section class="reasons"><h4>❓ ${IV.t('choose_reason')}</h4>${reasons.map((r, i) => `<button class="reason" data-r="${i}" ${r.done ? 'disabled' : ''}>${esc(r.text)}</button>`).join('')}</section>` : ''}
        </div>`;
        root.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => { const i = +b.dataset.c; if (!seen.has(i)) { seen.add(i); api.addScore(20); api.sfx('coin'); render(); } }));
        root.querySelectorAll('[data-ask]').forEach((b) => b.addEventListener('click', () => { asked.add(+b.dataset.ask); api.sfx('talk'); render(); upd(); }));
        root.querySelectorAll('[data-acc]').forEach((b) => b.addEventListener('click', () => accuse(+b.dataset.acc)));
        root.querySelectorAll('[data-r]').forEach((b) => b.addEventListener('click', () => reason(+b.dataset.r)));
        upd();
      }
      function upd() {
        api.clearControls();
        if (phase === 'investigate') {
          const ready = asked.size === cs.suspects.length && seen.size >= 2;
          const b = api.button('⚖️ ' + IV.t('accuse'), () => { if (!ready) return; phase = 'accuse'; api.setRound(2, 3); render(); }, { primary: true, key: 'Enter' });
          if (!ready) { b.disabled = true; api.note(IV.t('need_more')); }
        } else if (phase === 'accuse') api.note(IV.t('choose_culprit'));
      }
      function accuse(i) {
        if (phase !== 'accuse') return;
        if (i === culpritIdx) { culpritScore = wrong === 0 ? 0.6 : wrong === 1 ? 0.3 : 0.1; api.hit(wrong === 0 ? 100 : 50, null, null); phase = 'reason'; api.setRound(3, 3); render(); }
        else { wrong++; api.miss(); api.feedback({ good: false, title: IV.t('not_culprit'), body: `<p>${esc(cs.suspects[i].name)}: “${esc(L(cs.suspects[i].says))}”</p><p>${IV.t('statement_ok')}</p>` }); }
      }
      function reason(i) {
        const r = reasons[i]; if (r.done) return;
        if (r.ok) { reasonScore = reasonWrong === 0 ? 0.4 : 0.15; api.hit(reasonWrong === 0 ? 100 : 40, null, null); finish(); }
        else { r.done = true; reasonWrong++; api.miss(); render(); }
      }
      function finish() {
        phase = 'done'; api.sfx('win'); const perf = culpritScore + reasonScore + (seen.size === cs.clues.length ? 0.0001 : 0);
        api.feedback({ good: true, who: cs.who, title: IV.t('case_closed'), body: `<p>${esc(L(cs.outro))}</p>`, onNext: () => api.finish(Math.min(1, perf), { review: wrong || reasonWrong ? [{ q: L(cs.suspects[culpritIdx].says), a: cs.suspects[culpritIdx].name, why: L(cs.reasons[0]) }] : [] }) });
      }
      return { start: render };
    },
  };
})();
