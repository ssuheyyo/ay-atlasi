/*
 * Ay Atlası — Takvimim.
 *
 * Ay ay bir takvim: her günün kutusunda o günün ruh hâli rengi, çekilen kartın küçük
 * görseli, not ve okuma işaretleri ile Ay'ın ana evreleri görünür. Bir güne dokununca
 * o günün bütün kayıtları açılır. Ayın altında ruh hâli dağılımı ve en çok çıkan kartlar.
 * Hiçbir yeni veri tutmaz; mevcut kayıtları (günün kartı, ruh hâli, okuma, Ay Defteri) okur.
 */
(() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const WD = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
  const PH_NAME = { '●': 'yeni ay', '◐': 'ilk dördün', '○': 'dolunay', '◑': 'son dördün' };
  let monthOffset = 0, picked = null, pickedId = null, base = null; // base: monthOffset'in hangi aya göre olduğu (YYYY-AA)

  function phasesInMonth(y, m) {
    // Ay'ın dört ana evresinin bu aydaki günleri
    const out = {};
    try {
      const A = window.Astronomy;
      let q = A.SearchMoonQuarter(new Date(y, m, 1));
      while (q.time.date < new Date(y, m + 1, 1)) {
        out[iso(q.time.date)] = ['●', '◐', '○', '◑'][q.quarter];
        q = A.NextMoonQuarter(q);
      }
    } catch (_) {}
    return out;
  }

  // Ekran açıkken ay değişirse (31 Aralık → 1 Ocak), seçili gün ya da gezilen ay kendi ızgarasıyla kalır; hiçbir şey seçili değilse yeni aya geçilir (Codex).
  // monthOffset, base ayına göredir; çizimden, geri tuşu kaydından (get/set) ve oklardan önce bugünkü aya göre düzeltilir.
  function sync() {
    const key = iso(new Date()).slice(0, 7);
    if (base && base !== key && (picked || monthOffset)) { const [y0, m0] = base.split('-').map(Number), [y1, m1] = key.split('-').map(Number); monthOffset = Math.min(0, monthOffset - ((y1 - y0) * 12 + m1 - m0)); }
    base = key;
  }
  function renderCalendar() {
    const now = new Date();
    sync();
    const first = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
    // Seçili gün gösterilen aya ait değilse (saat geri alındı: ızgara Aralık'a döndü, seçim 1 Ocak) ayrıntı kapanır (Codex 12 Ara tur 10)
    if (picked && picked.slice(0, 7) !== iso(first).slice(0, 7)) { picked = null; pickedId = null; }
    const y = first.getFullYear(), m = first.getMonth();
    const days = new Date(y, m + 1, 0).getDate();
    const lead = (first.getDay() + 6) % 7;
    const MOODS = window.AY_MOODS || [];
    const moodBy = {}, dailyBy = {}, readBy = {}, dreamBy = {};
    state.items.filter(x => !x.deleted).forEach(x => {
      if (x.kind === 'mood') moodBy[x.data.date] = x.data.mood;
      else if (x.kind === 'dream' && x.data?.date) (dreamBy[x.data.date] = dreamBy[x.data.date] || []).push(x);
      else if (x.kind === 'daily_card') dailyBy[x.data.date] = x;
      else if (x.kind === 'tarot_reading') { const d = x.data.date || iso(new Date(x.updated * 1000)); (readBy[d] = readBy[d] || []).push(x); }
    });
    // Aynı güne ait birden çok kart varsa aranan kaydın kendisi gösterilir.
    const pin = pickedId && state.items.find(x => x.id === pickedId && !x.deleted && x.kind === 'daily_card' && x.data.date === picked);
    if (pin) dailyBy[picked] = pin;
    const ph = phasesInMonth(y, m);
    const cells = [];
    for (let i = 0; i < lead; i++) cells.push('<div class="cal-cell empty"></div>');
    for (let d = 1; d <= days; d++) {
      // Takvimden atlanan gün (Samoa, 30 Aralık 2011): JavaScript ertesi güne kaydırır; o gün boş kalır, sütunlar kaymaz (Codex 11 Ara).
      if (new Date(y, m, d, 12).getDate() !== d) { cells.push('<div class="cal-cell empty"></div>'); continue; }
      const key = iso(new Date(y, m, d));
      const mood = MOODS.find(x => x[0] === moodBy[key]);
      const daily = dailyBy[key];
      const card = daily ? deck.find(c => c.id === daily.data.card) : null;
      const isToday = key === today();
      // Ekran okuyucu adı: tarih ve günde ne olduğu; notun kendisi okunmaz (dot).
      const name = [new Date(Date.UTC(y, m, d, 12)).toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }), isToday && 'bugün', mood && `ruh hâli ${mood[2]}`, card && `kart ${card.name}`, daily?.data.note && 'not var', readBy[key] && `${readBy[key].length} okuma`, dreamBy[key] && `${dreamBy[key].length} rüya kaydı`, ph[key] && PH_NAME[ph[key]]].filter(Boolean).join(', ');
      cells.push(`<button class="cal-cell ${isToday ? 'today' : ''} ${picked === key ? 'picked' : ''}" data-cal-day="${key}" aria-label="${e(name)}" aria-pressed="${picked === key}" ${mood ? `style="--mc:${mood[3]}"` : ''}>
<span class="cal-num">${d}</span>${ph[key] ? `<span class="cal-phase">${ph[key]}</span>` : ''}
${card ? `<img src="${e(card.image)}" alt="" loading="lazy">` : ''}
<span class="cal-marks">${mood ? `<i class="cal-mood">${mood[1]}</i>` : ''}${daily?.data.note ? '<i>✎</i>' : ''}${readBy[key] ? `<i>◈${readBy[key].length > 1 ? readBy[key].length : ''}</i>` : ''}</span></button>`);
    }
    // Ay özeti
    const monthKeys = Object.keys(moodBy).filter(k => k.startsWith(`${y}-${String(m + 1).padStart(2, '0')}`));
    const moodCounts = MOODS.map(x => [x, monthKeys.filter(k => moodBy[k] === x[0]).length]).filter(([, n]) => n);
    const cardCount = {};
    Object.entries(dailyBy).filter(([k]) => k.startsWith(`${y}-${String(m + 1).padStart(2, '0')}`)).forEach(([, x]) => { cardCount[x.data.card] = (cardCount[x.data.card] || 0) + 1; });
    const top = Object.entries(cardCount).filter(([id]) => deck.some(c => c.id === id)).sort((a, b) => b[1] - a[1]).slice(0, 3);
    const total = monthKeys.length || 1;

    // Seçili gün
    let detail = '';
    if (picked) {
      const dly = dailyBy[picked], mood = MOODS.find(x => x[0] === moodBy[picked]), reads = readBy[picked] || [], dreams = dreamBy[picked] || [];
      const card = dly ? deck.find(c => c.id === dly.data.card) : null;
      detail = `<div class="card pad cal-detail"><div class="eyebrow">${e(new Date(picked + 'T12:00:00Z').toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) /* kayıttaki gün aynen: Samoa'nın yaşanmamış 30 Aralık'ı 31'e kaymasın (Codex 12 Ara tur 8) */.toLocaleUpperCase('tr-TR'))}</div>
${mood ? `<p class="cal-dmood" style="--mc:${mood[3]}"><span>${mood[1]}</span> ${e(mood[2])}</p>` : ''}
${card ? `<div class="cal-dcard"><button class="mb-card" data-open-card="${e(card.id)}"><img src="${e(card.image)}" alt="${e(card.name)}"></button><div><b>${e(card.name)}</b>${dly.data.note ? `<p>“${e(dly.data.note)}”</p>` : ''}</div></div>` : ''}
${reads.map(r => `<p class="cal-read">◈ ${e(r.data.question || 'Soru yazılmamış')} · ${r.data.cards.map(id => e(deck.find(c => c.id === id)?.name || id)).join(', ')} <button class="link-btn" data-cal-read="${e(r.id)}">Okumaya git ↗</button></p>`).join('')}
${dreams.length ? `<p class="hint">☾ Bu günün ${dreams.length > 1 ? `${dreams.length} rüyası` : 'rüyası'} Düş Defteri'nde; takvimde listelenmez. <button class="link-btn" data-cal-dream="${e(dreams[0].id)}">Düş Defteri'ne git ↗</button></p>` : ''}
${!mood && !card && !reads.length && !dreams.length ? '<p class="hint">Bu gün için kart, ruh hâli ya da okuma kaydı yok.</p>' : ''}</div>`;
    }

    return `${header('KİŞİSEL ZAMAN', 'Takvimim ▦', 'Ruh hâlin, kartların, notların ve ayın evreleri; ay ay, gün gün.')}
<div class="card pad cal-card">
<div class="cal-head"><button class="soft-btn" data-cal-move="-1" aria-label="Önceki ay">←</button><h2 class="card-title">${e(first.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' }))}</h2><button class="soft-btn" data-cal-move="1" aria-label="Sonraki ay" ${monthOffset >= 0 ? 'disabled' : ''}>→</button></div>
<div class="cal-grid">${WD.map(w => `<div class="cal-wd">${w}</div>`).join('')}${cells.join('')}</div>
<p class="hint cal-legend">● yeni ay · ◐ ilk dördün · ○ dolunay · ◑ son dördün · ✎ not · ◈ okuma. Kutu rengi o günün ruh hâli.</p>
</div>
${detail}
<div class="two-col cal-summary">
<div class="card pad"><div class="eyebrow">BU AYIN RUH HÂLİ</div>${moodCounts.length ? `<div class="cal-bars">${moodCounts.map(([x, n]) => `<div class="cal-bar"><span>${x[1]} ${e(x[2])}</span><i style="--w:${Math.round(n / total * 100)}%;--mc:${x[3]}"></i><b>${n}</b></div>`).join('')}</div>` : '<p class="hint">Bu ay henüz ruh hâli işaretlenmedi. Ana sayfadaki "Bugün nasılsın?" bölümünden başlayabilirsin.</p>'}</div>
<div class="card pad"><div class="eyebrow">BU AYIN KARTLARI</div>${top.length ? `<div class="cal-top">${top.map(([id, n]) => { const c = deck.find(x => x.id === id); return `<button class="sym-card" data-open-card="${e(id)}"><img src="${e(c.image)}" alt=""><span><b>${e(c.name)}</b><small>${n} kez · ${e(window.AY_MEANINGS?.[id]?.anahtar.slice(0, 3).join(', ') || '')}</small></span></button>`; }).join('')}</div>` : '<p class="hint">Bu ay henüz günün kartı çekilmedi.</p>'}</div>
</div>`;
  }

  // Yeniden çizimden sonra klavye odağı basılan düğmede kalır (dot: gün açılınca odak sayfanın başına düşüyordu).
  const refocus = sel => { const b = document.querySelector(sel); if (b && !b.disabled) b.focus({ preventScroll: true }); else document.querySelector('[data-cal-move="-1"]')?.focus({ preventScroll: true }); };
  document.addEventListener('click', ev => {
    const d = ev.target.closest('[data-cal-day]');
    if (d) { const key = d.dataset.calDay; picked = picked === key ? null : key; pickedId = null; render(); refocus(`[data-cal-day="${key}"]`); return; }
    const mv = ev.target.closest('[data-cal-move]');
    if (mv) { const dir = mv.dataset.calMove; sync(); monthOffset = Math.min(0, monthOffset + Number(dir)); picked = pickedId = null; render(); refocus(`[data-cal-move="${dir}"]`); return; }
    const rd = ev.target.closest('[data-cal-read]'); if (rd) { window.AyGo('readings', { id: rd.dataset.calRead }); return; }
    const dr = ev.target.closest('[data-cal-dream]'); if (dr) window.AyGo('dreams', { id: dr.dataset.calDream });
  });

  // Geri tuşu ve arama için yer: hangi ay, hangi gün (backbutton.js).
  const months = s => { const now = new Date(), [y, m] = s.split('-').map(Number); return Math.min(0, (y - now.getFullYear()) * 12 + m - 1 - now.getMonth()); };
  const valid = s => /^\d{4}-\d{2}(-\d{2})?$/.test(s || '') && !Number.isNaN(Date.parse(s.slice(0, 7) + '-01'));
  window.AY_PLACE = Object.assign(window.AY_PLACE || {}, { calendar: {
    get: () => { sync(); const now = new Date(); return { m: iso(new Date(now.getFullYear(), now.getMonth() + monthOffset, 1)).slice(0, 7), d: picked, id: pickedId }; },
    set: v => { const d = valid(v?.d) ? v.d : null, m = valid(v?.m) ? v.m : d; picked = d; pickedId = d && v.id || null; monthOffset = m ? months(m) : 0; base = iso(new Date()).slice(0, 7); },
    el: () => document.querySelector('.cal-detail')
  } });
  document.addEventListener('click', ev => { const b = ev.target.closest('[data-cal-open]'); if (b) window.AyGo('calendar', { d: b.dataset.calOpen, id: b.dataset.calId }); });
  window.AY_VIEWS = Object.assign(window.AY_VIEWS || {}, { calendar: renderCalendar });
  if (typeof navItems !== 'undefined' && !navItems.some(x => x[0] === 'calendar')) {
    const i = navItems.findIndex(x => x[0] === 'readings');
    navItems.splice(i, 0, ['calendar', '▦', 'Takvimim']);
  }
  if (typeof navigate === 'function') {
    const baseNav = navigate;
    navigate = function (v) { if (v !== 'calendar') { monthOffset = 0; picked = pickedId = null; base = null; } return baseNav.apply(this, arguments); };
  }
})();
