/*
 * Ay Atlası — Bugün paneli ve ruh hâli.
 *
 * Ana sayfanın en üstünde, uygulama açılınca ilk görülen sıcak bir panel:
 *   • saate göre selam ve adın,
 *   • bugünün Ayı (evre, aydınlık, burç) ve Ay Defteri'nde sıradaki evre,
 *   • tek dokunuşla ruh hâli seçimi (günlük takvimde ve takımyıldızda görünür),
 *   • hızlı düğmeler: günün kartı, okuma, Ay Defteri, takvim, gök olayları.
 * Ruh hâli 'mood' türünde, kimliği mood-<tarih> olan bir kayıttır; eşitlenir.
 */
(() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DAY = 864e5;

  // Ruh hâlleri: duyguya değer yargısı yüklemeden, gökyüzü imgeleriyle.
  const LOC = ["Koç'ta", "Boğa'da", "İkizler'de", "Yengeç'te", "Aslan'da", "Başak'ta", "Terazi'de", "Akrep'te", "Yay'da", "Oğlak'ta", "Kova'da", "Balık'ta"];
  window.AY_SIGN_LOC = LOC;
  const MOODS = [
    ['isil', '☀', 'Işıl ışıl', '#f2cf7a'],
    ['heyecan', '✦', 'Heyecanlı', '#e9a07c'],
    ['sakin', '☾', 'Sakin', '#9fc3d8'],
    ['dalgali', '≈', 'Dalgalı', '#a99bd6'],
    ['agir', '☁', 'Ağır', '#8e98ad'],
    ['yorgun', '◌', 'Yorgun', '#a7a28f']
  ];
  window.AY_MOODS = MOODS;

  const moodToday = () => (typeof state !== 'undefined' ? state.items.find(x => x.id === `mood-${today()}` && !x.deleted) : null);

  function greeting() {
    const h = new Date().getHours();
    return h < 5 ? 'İyi geceler' : h < 12 ? 'Günaydın' : h < 18 ? 'İyi günler' : h < 22 ? 'İyi akşamlar' : 'İyi geceler';
  }

  function panel() {
    const now = new Date();
    const pts = skyAt(now), ph = moonPhase(pts), mi = signIndex(pts[1].lon), si = signIndex(pts[0].lon);
    const name = state.settings.display_name?.trim() || window.AyCloud?.user?.displayName?.split(' ')[0] || '';
    let next = '';
    try {
      const c = window.AyMoonbook.cycleAt(now), P = window.AyMoonbook.PHASES;
      const i = c.times.findIndex(t => t > now);
      const t = i < 0 ? c.end : c.times[i], nm = i < 0 ? 'Yeni Ay' : P[i].name;
      const d = Math.round((new Date(t).setHours(0, 0, 0, 0) - new Date(now).setHours(0, 0, 0, 0)) / DAY);
      next = `${nm} ${d <= 0 ? 'bugün' : d === 1 ? 'yarın' : `${d} gün sonra`}`;
    } catch (_) {}
    const daily = live('daily_card').find(x => x.data.date === today());
    const mood = moodToday()?.data.mood;
    const card = daily ? deck.find(c => c.id === daily.data.card) : null;
    return `<section class="today-panel card pad">
<div class="today-top">
  <div><div class="eyebrow">BUGÜN · ${e(now.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' }).toLocaleUpperCase('tr-TR'))}</div>
  <h2 class="today-hello">${greeting()}${name ? `, ${e(name)}` : ''} ✧</h2>
  <p class="today-sky">☉ Güneş ${LOC[si]} · ☽ Ay ${LOC[mi]} · ${e(ph.name)} (%${ph.illumination})${next ? ` · <button class="link-btn" data-nav="moonbook">Ay Defteri: ${e(next)}</button>` : ''}</p></div>
  <div class="today-moon" style="--illum:${ph.illumination}" aria-hidden="true"><span></span></div>
</div>
<div class="today-mood"><span class="today-label">Bugün nasılsın?</span>
  <div class="mood-row" role="group" aria-label="Ruh hâli">${MOODS.map(([k, g, l, c]) => `<button class="mood-btn ${mood === k ? 'active' : ''}" data-mood="${k}" style="--mc:${c}" aria-pressed="${mood === k}"><span>${g}</span><small>${l}</small></button>`).join('')}</div>
</div>
<div class="today-actions">
  ${card ? `<button class="today-action" data-open-card="${e(card.id)}"><img src="${e(card.image)}" alt=""><b>Günün kartı</b><small>${e(card.name)}</small></button>`
         : `<button class="today-action" data-daily-card="1"><span class="ta-glyph">✦</span><b>Günün kartı</b><small>Kartını çek</small></button>`}
  <button class="today-action" data-nav="tarot"><span class="ta-glyph">◈</span><b>Okuma yap</b><small>11 açılım</small></button>
  <button class="today-action" data-nav="moonbook"><span class="ta-glyph">☾</span><b>Ay Defteri</b><small>${e(next || 'Niyetin')}</small></button>
  <button class="today-action" data-nav="calendar"><span class="ta-glyph">▦</span><b>Takvimim</b><small>Ruh hâli ve kartlar</small></button>
  <button class="today-action" data-nav="events"><span class="ta-glyph">✺</span><b>Gök olayları</b><small>Dolunay, tutulma, retro</small></button>
</div>
</section>`;
  }

  function enhance() {
    if (typeof state === 'undefined' || state.view !== 'home') return;
    const inner = document.querySelector('#content .content-inner');
    if (!inner || inner.querySelector('.today-panel')) return;
    // Sıra: sitenin büyük görseli ve tarot/gökyüzü bölümü en üstte, ardından Bugün paneli ve mektup.
    const after = inner.querySelector('.home-grid') || inner.querySelector('.home-stats') || inner.querySelector('.home-hero');
    if (after) after.insertAdjacentHTML('afterend', panel()); else inner.insertAdjacentHTML('afterbegin', panel());
    const letter = inner.querySelector('.letter-card');
    if (letter) inner.querySelector('.today-panel').after(letter);
  }

  document.addEventListener('click', async event => {
    const b = event.target.closest('[data-mood]');
    if (!b) return;
    const cur = moodToday();
    const k = b.dataset.mood;
    if (cur?.data.mood === k) { await remove(cur.id); return; }
    await save('mood', { date: today(), mood: k }, `mood-${today()}`);
    const m = MOODS.find(x => x[0] === k);
    toast(`${m[1]} ${m[2]} olarak not ettim.`);
  });

  if (typeof render === 'function') {
    const base = render;
    render = function () { const out = base.apply(this, arguments); enhance(); return out; };
  }
  // Gün değişimi ve saat dilimi değişimi (S16): uygulama açıkken gece yarısı geçerse ya da
  // telefon başka bir saat dilimine geçerse, uygulamaya dönüldüğünde "bugün" yeniden hesaplanır.
  let stale = false, reload = false, lastDay = today(), lastTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const recheck = () => {
    if (document.hidden) return;
    const d = today(), tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    other();
    if (d === lastDay && tz === lastTz) { if (stale) refresh(); return; }
    if (typeof mystic !== 'undefined' && mystic.transitDate === lastDay) mystic.transitDate = d;
    lastDay = d; lastTz = tz;
    const pill = document.getElementById('todayPill'); if (pill) pill.textContent = niceDate(d);
    stale = true; refresh();
  };
  // Yazı yazılırken ya da kaydedilmemiş yazı varken çizim ertelenir; yazı bitince yapılır.
  const SAFE = ['tarotQuestion', 'tarotNote', 'optA', 'optB'];
  const dirty = () => [...document.querySelectorAll('#content input, #content textarea')].some(x => !SAFE.includes(x.id) && x.type !== 'file' && (x.type === 'checkbox' || x.type === 'radio' ? x.checked !== x.defaultChecked : x.value !== x.defaultValue)) || [...document.querySelectorAll('#content select')].some(x => x.selectedIndex !== Math.max(0, [...x.options].findIndex(o => o.defaultSelected)));
  function refresh() {
    if (!stale || /input|textarea|select/i.test(document.activeElement?.tagName || '') || dirty()) return;
    stale = false; if (reload) { reload = false; window.refreshAyState(); } else render();
  }
  // Alandan çıkarken basılan düğmenin tıklaması kaybolmasın diye biraz beklenir.
  document.addEventListener('focusout', () => { if (stale) setTimeout(refresh, 700); });
  if (typeof navigate === 'function') { const baseNav = navigate; navigate = function () { stale = false; const out = baseNav.apply(this, arguments); if (reload) { reload = false; window.refreshAyState(); } return out; }; }
  // Aynı kutu başka sekmede değiştiyse güncel kayıtları getir (yazı yazılıyorsa bitince).
  async function other() {
    const key = window.ayStorageKey();
    try {
      const { items } = await api('items'), { settings } = await api('settings');
      const mine = new Map(state.items.filter(x => !x.deleted).map(x => [x.id, x.updated]));
      if (key !== window.ayStorageKey() || (items.length === mine.size && items.every(x => mine.get(x.id) === x.updated) && JSON.stringify(settings) === JSON.stringify(state.settings))) return;
      reload = stale = true; refresh();
    } catch (_) {}
  }
  window.addEventListener('storage', ev => { if (ev.key === window.ayStorageKey()) other(); });
  window.addEventListener('pageshow', ev => { if (ev.persisted) recheck(); });
  document.addEventListener('visibilitychange', recheck);
  window.addEventListener('focus', recheck);
  setInterval(recheck, 60000);
})();
