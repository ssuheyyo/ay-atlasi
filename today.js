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

  const moodToday = (day = today()) => (typeof state !== 'undefined' ? state.items.find(x => x.id === `mood-${day}` && !x.deleted) : null);

  function greeting() {
    const h = new Date().getHours();
    return h < 5 ? 'İyi geceler' : h < 12 ? 'Günaydın' : h < 18 ? 'İyi günler' : h < 22 ? 'İyi akşamlar' : 'İyi geceler';
  }

  function panel() {
    const now = new Date(), day = iso(now); // panelin bütün parçaları aynı günü taşır: çizim gece yarısını geçse de (Codex 12 Ara tur 7)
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
    const daily = live('daily_card').find(x => x.data.date === day);
    const mood = moodToday(day)?.data.mood;
    const card = daily ? deck.find(c => c.id === daily.data.card) : null;
    return `<section class="today-panel card pad">
<div class="today-top">
  <div><div class="eyebrow">BUGÜN · ${e(now.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' }).toLocaleUpperCase('tr-TR'))}</div>
  <h2 class="today-hello">${greeting()}${name ? `, ${e(name)}` : ''} ✧</h2>
  <p class="today-sky">☉ Güneş ${LOC[si]} · ☽ Ay ${LOC[mi]} · ${e(ph.name)} (%${ph.illumination})${next ? ` · <button class="link-btn" data-nav="moonbook">Ay Defteri: ${e(next)}</button>` : ''}</p></div>
  <div class="today-moon" style="--illum:${ph.illumination}" aria-hidden="true"><span></span></div>
</div>
<div class="today-mood"><span class="today-label">Bugün nasılsın?</span>
  <div class="mood-row" role="group" aria-label="Ruh hâli" data-day="${day}">${MOODS.map(([k, g, l, c]) => `<button class="mood-btn ${mood === k ? 'active' : ''}" data-mood="${k}" style="--mc:${c}" aria-pressed="${mood === k}" aria-label="Ruh hâli: ${l}"><span>${g}</span><small>${l}</small></button>`).join('')}</div>
</div>
<div class="today-actions">
  ${card ? `<button class="today-action" data-open-card="${e(card.id)}"><img src="${e(card.image)}" alt=""><b>Günün kartı</b><small>${e(card.name)}</small></button>`
         : `<button class="today-action" data-daily-card="${day}"><span class="ta-glyph">✦</span><b>Günün kartı</b><small>Kartını çek</small></button>`}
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
    panelHtml = panel(); window.AyLive(Date.now() + 30e3, homeLive);
    if (after) after.insertAdjacentHTML('afterend', panelHtml); else inner.insertAdjacentHTML('afterbegin', panelHtml);
    const letter = inner.querySelector('.letter-card');
    if (letter) inner.querySelector('.today-panel').after(letter);
  }

  document.addEventListener('click', async event => {
    const b = event.target.closest('[data-mood]');
    if (!b) return;
    // Panel eski günü gösterirken (gece yarısı geçti, kaydedilmemiş not çizimi bekletiyor) dokunulursa yeni güne kayıt yazılmaz; panel yerinde yenilenir (Codex).
    const day = b.closest('.mood-row')?.dataset.day;
    if (day && day !== today()) { const old = b.closest('.today-panel'), d = document.createElement('div'); d.innerHTML = panelHtml = panel(); const had = b === document.activeElement; if (old && d.firstElementChild) old.replaceWith(d.firstElementChild); if (had) document.querySelector(`#content .mood-row [data-mood="${CSS.escape(b.dataset.mood)}"]`)?.focus({ preventScroll: true }); toast('Gün değişti; bugünün ruh hâlini seç.'); return; }
    const k = b.dataset.mood, day0 = today(), id = `mood-${day0}`;
    // Ekrandaki seçim bayat olabilir (başka sekmede değişti, yenileme açık not yüzünden bekliyor): karar depodaki güncel hâle göre verilir.
    // Gösterilen ile depodaki ayrışıyorsa hiçbir şey silinmez/yazılmaz, panel güncellenir (Codex 12 Ara tur 10).
    let cur = moodToday();
    try { const got = (await window.localApi('items')).items.find(x => x.id === id && !x.deleted) || null; if ((got?.data.mood || null) !== (cur?.data.mood || null)) { state.items = state.items.filter(x => x.id !== id).concat(got ? [got] : []); const old = b.closest('.today-panel'), d = document.createElement('div'); d.innerHTML = panelHtml = panel(); if (old && d.firstElementChild) old.replaceWith(d.firstElementChild); toast('Bugünün ruh hâli başka bir yerde değişmiş; güncel hâli gösteriliyor.'); return; } cur = got; } catch (_) {}
    // Depo okunurken gece yarısı geçtiyse seçim yeni güne yazılmaz; panel yeni günle yenilenir (Codex 12 Ara tur 11)
    if (today() !== day0) { const old = b.closest('.today-panel'), d = document.createElement('div'); d.innerHTML = panelHtml = panel(); if (old?.isConnected && d.firstElementChild) old.replaceWith(d.firstElementChild); toast('Gün değişti; bugünün ruh hâlini seç.'); return; }
    if (cur?.data.mood === k) {
      // Okuma ile silme arasında başka sekmede yeni seçim yazıldıysa o silinmez; panel güncel hâli gösterir (Codex 12 Ara tur 18)
      const r = await window.localApi('delete', { id: cur.id, was: cur.updated || 0 });
      if (r?.stale) { const got = (await window.localApi('items')).items.find(x => x.id === id && !x.deleted) || null; state.items = state.items.filter(x => x.id !== id).concat(got ? [got] : []); render(); toast('Bugünün ruh hâli başka bir yerde değişmiş; güncel hâli gösteriliyor.'); return; }
      state.items = state.items.filter(x => x.id !== cur.id); render(); return;
    }
    await save('mood', { date: day0, mood: k }, id);
    const m = MOODS.find(x => x[0] === k);
    toast(`${m[1]} ${m[2]} olarak not ettim.`);
  });

  /* Canlı ekran (bağımsız test 4ae1241: Zaman yolculuğu 00.03'te hâlâ "Anlık · 23:59"; eskime sondası Ana sayfa, Burçlar, Gökyüzü,
   * Ay takvimi ve Zaman Atlası'nda da açık kalınca eskiyen değer buldu). Hesaplar değişmez; yalnız ekran zamanında yenilenir.
   *   • "Şu an"a bağlı değer gösteren kod değişeceği anı bildirir: AyLive(an) → o an ekran yeniden çizilir; AyLive(an, yerinde) →
   *     yalnız o parça yerinde yenilenir (dakikalık saat ve dereceler; kart görselleri, yazı ve düğmeler yerinde kalır).
   *   • Yavaş değişen değerler (Ay'ın derecesi, aydınlanma, transit ilerlemesi) için gök ekranları açıkken en geç 5 dakikada bir yenilenir.
   *   • Yazı yazılırken, değiştirilmiş alan, açık pencere, seçili yazı ya da basılı parmak varken beklenir; arka planda bakılmaz,
   *     dönünce hemen bakılır. Gün ve saat dilimi değişimi de 5 sn içinde görülür.
   *   • Aynı ekran yeniden çizilince açılan bölümler ve yana kaydırılan tablolar yerinde kalır (canlı yenileme, gece yarısı, eşitleme). */
  const SKY_VIEWS = ['sky', 'lunar', 'events', 'timeatlas', 'horoscope', 'moonbook'], EVERY = 5 * 60e3;
  let liveQ = [], drawnAt = Date.now(), liveDrawn = 0, pressed = false, drawnView = null, panelHtml = '', autoDraw = false;
  window.AyLive = (at, fix) => { if (Number.isFinite(+at)) liveQ.push({ at: Math.max(+at, Date.now() + 1000), fix }); };
  const scrolled = new Set();
  document.addEventListener('scroll', ev => { if (ev.target instanceof Element && ev.target.closest('#content')) { if (scrolled.size > 20) scrolled.forEach(x => { if (!x.isConnected) scrolled.delete(x); }); scrolled.add(ev.target); } }, { capture: true, passive: true });
  function holdView() {
    const c = document.getElementById('content'), v = typeof state !== 'undefined' ? state.view : null, same = v === drawnView; drawnView = v;
    if (!c || !same) { scrolled.clear(); return () => {}; } // başka ekrana geçildi: eski düğümler tutulmaz
    const key = x => x.tagName + '.' + (x.getAttribute('class') || ''), det = [...c.querySelectorAll('details')].map(d => d.open);
    // Yalnız kaydırılmış olan öğelere bakılır (scroll olayıyla toplanır); bütün öğelerin konumunu okumak her çizimde fazladan yerleşim hesaplatırdı.
    const scr = [...scrolled].filter(x => x.isConnected && c.contains(x) && (x.scrollLeft > 0 || x.scrollTop > 0)).map(x => [key(x), [...c.getElementsByTagName(x.tagName)].filter(y => key(y) === key(x)).indexOf(x), x.scrollLeft, x.scrollTop]); scrolled.clear();
    // Klavye odağı (ör. Tab ile gelinen "24 gezegen saati" başlığı) yeniden çizimde silinirse aynı yerdeki eşdeğer öğeye geri verilir (Codex son tur). Yazı alanları hariç: onları app.js'teki keepTyping korur, başka kaydın alanına taşımaz.
    // Yalnız kendiliğinden çizimlerde (gün değişimi, öbür sekme, canlı yenileme): kullanıcının kendi işleminden sonra odak başka kaydın düğmesine taşınmaz (Codex: silinen kaydın yerine sonrakinin "Sil" düğmesi). Kimliği (id ya da ilk data-*) olan öğe birebir aranır; kimlik kaybolduysa odak verilmez.
    const fa = document.activeElement, ident = x => x.id ? '#' + CSS.escape(x.id) : (d => d ? `${x.tagName.toLowerCase()}[${d.name}="${CSS.escape(d.value)}"]` : null)([...x.attributes].find(t => t.name.startsWith('data-')));
    const foc = autoDraw && fa && fa !== document.body && c.contains(fa) && !fa.matches('input,textarea,select,[contenteditable]:not([contenteditable="false"])') ? [key(fa), [...c.getElementsByTagName(fa.tagName)].filter(y => key(y) === key(fa)).indexOf(fa), ident(fa)] : null;
    return () => {
      if (state.view !== v) return;
      const d2 = [...c.querySelectorAll('details')]; if (d2.length === det.length) d2.forEach((d, i) => { if (d.open !== det[i]) d.open = det[i]; });
      for (const [k, i, l, t] of scr) { const x = [...c.getElementsByTagName(k.split('.')[0])].filter(y => key(y) === k)[i]; if (x) { x.scrollLeft = l; x.scrollTop = t; } }
      if (foc && !fa.isConnected && (!document.activeElement || document.activeElement === document.body)) { let x = null; if (foc[2]) { try { const m = c.querySelectorAll(foc[2]); if (m.length === 1) x = m[0]; } catch (_) {} } else x = [...c.getElementsByTagName(foc[0].split('.')[0])].filter(y => key(y) === foc[0])[foc[1]]; try { x?.focus({ preventScroll: true }); } catch (_) {} }
    };
  }
  // Ana sayfa yerinde yenilenir: Güneş/Ay dereceleri ve evre, selam, Ay Defteri'ne kalan süre. Kart ve not alanı yeniden çizilmez.
  function homeLive() {
    if (state.view !== 'home') return;
    try { const p = skyAt(new Date()), ph = moonPhase(p), v = [signText(p[0].lon), ph.name, signText(p[1].lon)]; document.querySelectorAll('#content .home-stats strong').forEach((x, i) => { if (v[i] !== undefined && x.textContent !== v[i]) x.textContent = v[i]; }); } catch (_) {}
    const old = document.querySelector('#content .today-panel');
    if (old && !old.contains(document.activeElement)) { const html = panel(); if (html !== panelHtml) { const d = document.createElement('div'); d.innerHTML = html; if (d.firstElementChild) { old.replaceWith(d.firstElementChild); panelHtml = html; } } }
    return Date.now() + 30e3;
  }
  if (typeof render === 'function') {
    const base = render;
    render = function () { liveQ = []; drawnAt = Date.now(); if (liveStale) stale = liveStale = false; /* bu çizim bekleyen canlı çizimi karşılar (Codex 2. tur) */ const keep = holdView(); const out = base.apply(this, arguments); enhance(); queueMicrotask(keep); return out; };
  }
  // Gün değişimi ve saat dilimi değişimi (S16): uygulama açıkken gece yarısı geçerse ya da
  // telefon başka bir saat dilimine geçerse, uygulamaya dönüldüğünde "bugün" yeniden hesaplanır.
  // liveStale: bekleyen çizim yalnız canlı yenileme (saat ilerledi) içinse; etkileşim sürerken (busy) beklenir. Gün değişimi ve başka sekme eskisi gibi.
  let stale = false, liveStale = false, reload = false, lastDay = today(), lastTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const recheck = () => {
    if (document.hidden) return;
    const d = today(), tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    other();
    if (d === lastDay && tz === lastTz) { if (stale) refresh(); return; }
    if (typeof mystic !== 'undefined' && mystic.transitDate === lastDay) mystic.transitDate = d;
    lastDay = d; lastTz = tz;
    const pill = document.getElementById('todayPill'); if (pill) pill.textContent = niceDate(d);
    stale = true; liveStale = false; refresh(); if (stale) held();
  };
  // Bekletilen yenileme: ekran zorla çizilmez; "şu an" diyen etiketler kendini düzeltebilsin diye haber verilir (Zaman yolculuğu: "Son hesaplama").
  const held = () => document.dispatchEvent(new CustomEvent('ay-live-held'));
  // Yazı yazılırken ya da kaydedilmemiş yazı varken çizim ertelenir; yazı bitince yapılır.
  const SAFE = ['tarotQuestion', 'tarotNote', 'optA', 'optB'];
  const dirty = () => [...document.querySelectorAll('#content input, #content textarea')].some(x => !SAFE.includes(x.id) && x.type !== 'file' && (x.type === 'checkbox' || x.type === 'radio' ? x.checked !== x.defaultChecked : x.value !== x.defaultValue)) || [...document.querySelectorAll('#content select')].some(x => x.selectedIndex !== Math.max(0, [...x.options].findIndex(o => o.defaultSelected)));
  function refresh() {
    // Gün değişimi ve öbür sekmenin değişikliği ana sayfa dışında seçim/pencere/dokunma bitene dek bekler (yoklama sonra çizer); ana sayfa taslak kurtarma için hemen çizer (Codex 3-4. tur).
    if (!stale || /input|textarea|select/i.test(document.activeElement?.tagName || '') || document.activeElement?.closest?.('#content .ta-travel') || dirty() || document.body.classList.contains('menu-open') || ((liveStale || state.view !== 'home') && busy())) return; // açık telefon menüsü her ekranda bekletir (Codex)
    stale = liveStale = false; autoDraw = true; try { if (reload) { reload = false; window.refreshAyState(); } else render(); } finally { autoDraw = false; }
  }
  // Alandan çıkarken basılan düğmenin tıklaması kaybolmasın diye biraz beklenir.
  document.addEventListener('focusout', () => { if (stale) setTimeout(refresh, 700); });
  if (typeof navigate === 'function') { const baseNav = navigate; navigate = function () { stale = liveStale = false; const out = baseNav.apply(this, arguments); if (reload) { reload = false; window.refreshAyState(); } return out; }; }
  // Aynı kutu başka sekmede değiştiyse güncel kayıtları getir (yazı yazılıyorsa bitince).
  async function other() {
    const key = window.ayStorageKey();
    try {
      const { items } = await api('items'), { settings } = await api('settings');
      const mine = new Map(state.items.filter(x => !x.deleted).map(x => [x.id, x.updated]));
      if (key !== window.ayStorageKey() || (items.length === mine.size && items.every(x => mine.get(x.id) === x.updated) && JSON.stringify(settings) === JSON.stringify(state.settings))) return;
      reload = stale = true; liveStale = false; refresh();
    } catch (_) {}
  }
  window.addEventListener('storage', ev => { if (ev.key === window.ayStorageKey()) other(); });
  window.addEventListener('pageshow', ev => { if (ev.persisted) recheck(); });
  document.addEventListener('visibilitychange', recheck);
  window.addEventListener('focus', recheck);
  setInterval(recheck, 60000);
  // Etkileşim sürerken (parmak basılı, açık pencere ya da kart, seçili metin) hiçbir canlı iş ve yeniden çizim yapılmaz; bitince yapılır.
  // Basılı kalma 10 sn'den uzunsa (bırakma olayı kaçtıysa) yok sayılır. Pencereler body altında da olabilir (Neden bu sonuç?).
  ['pointerdown', 'pointerup', 'pointercancel'].forEach(t => window.addEventListener(t, () => { pressed = t === 'pointerdown' ? performance.now() : 0; }, true)); // duvar saati geri alınsa da 10 sn sınırı işler (Codex 3. tur)
  function busy() { return (pressed && performance.now() - pressed < 1e4) || document.body.classList.contains('menu-open') || !!document.querySelector('#modalRoot > *, .atlas-overlay, [aria-modal="true"]') || (x => !!x && !x.isCollapsed && x.rangeCount > 0)(window.getSelection?.()); }
  window.AyBusy = busy; // Ay Takvimi'nin kendi yoklaması da aynı denetimi kullanır
  let lastNow = Date.now(), lastMono = performance.now();
  function tick() {
    if (document.hidden || typeof state === 'undefined') return;
    if (today() !== lastDay || Intl.DateTimeFormat().resolvedOptions().timeZone !== lastTz) { recheck(); return; }
    const now = Date.now();
    // Saat elle geri alındıysa bekleyen anlar ileride kalır: hepsi şimdi sayılır, ekran yeniden kurulur.
    // Geri alma, duvar saatinin tekdüze saatten (performance.now) 2 sn'den fazla geride kalmasıyla anlaşılır: 30 sn'lik eski eşik
    // kısa geri almayı (Ay Defteri evre başlangıcının 11 sn öncesi) kaçırıp başlamamış evrenin formunu açık bırakıyordu (Codex 12 Ara tur 12).
    const mono = performance.now();
    if (now - lastNow < mono - lastMono - 2000) { liveQ.forEach(x => { x.at = now; }); drawnAt = -Infinity; liveDrawn = 0; }
    lastNow = now; lastMono = mono;
    if (busy()) { held(); return; }
    if (stale) { refresh(); if (stale) held(); return; }
    liveQ.filter(x => x.fix && now >= x.at).forEach(x => { liveQ = liveQ.filter(y => y !== x); let n; try { n = x.fix(); } catch (_) {} if (Number.isFinite(n)) window.AyLive(n, x.fix); });
    const due = liveQ.some(x => !x.fix && now >= x.at) || (SKY_VIEWS.includes(state.view) && now - drawnAt >= EVERY);
    if (!due || now - liveDrawn < 20000) return;
    liveDrawn = now; stale = liveStale = true; refresh();
  }
  setInterval(tick, 5000);
  document.addEventListener('visibilitychange', tick); window.addEventListener('pageshow', tick);
})();
