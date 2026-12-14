/*
 * Ay Atlası — yarım açılımı koruma (ChatGPT listesi K20).
 * Tarot okumasının ortasında uygulama kapanır, telefon sekmeyi boşaltır ya da sayfa yenilenirse
 * açılım (soru, açılım türü, karışık deste, seçilen kartlar, ters/düz, aşama) bu cihazda saklanır
 * ve geri gelindiğinde kaldığı yerden sürer. Kayıt 24 saat geçerlidir; "Yeniden başla" ya da
 * okumayı kaydetmek onu temizler. Yalnızca bu cihazda tutulur (eşitlenmez).
 */
(() => {
  // Taslak hesaba özeldir: her hesabın ve misafirin anahtarı ayrı.
  const key = () => { const u = window.ayStorageUser?.(); return 'ay_tarot_resume-' + (u || 'misafir'); };
  // Eski sürümün ortak taslağının sahibi bilinemez: kimseye gösterilmez, 24 saati dolunca silinir.
  try { const o = JSON.parse(localStorage.getItem('ay_tarot_resume') || 'null'); if (o && !(Date.now() - o.at < 24 * 3600e3)) localStorage.removeItem('ay_tarot_resume'); } catch (_) {}
  const TTL = 24 * 3600e3;
  const FIELDS = ['mode', 'spreadType', 'optA', 'optB', 'stage', 'question', 'note', 'spread', 'selected', 'revealed', 'orient', 'savedId', 'savedNote', 'rev', 'draftId']; // rev: açılım başında sabitlenen ters kart kuralı (Codex 12 Ara tur 17)
  /* İki sekmede iki yarım açılım: sonraki sekme öncekinin yerine yazmaz, kendi yerine ayrılır
   * ("…\nx7f"); biri kaydedince öbürününki silinmez. Yarım açılımı olmayan sekme boşta kalanı sürdürür. */
  const SLOT = 'ay_tarot_sekme', mine = {}, slots = {}, gone = {}; // gone: silinen hesap, artık yazılmaz
  const fresh = raw => { try { const s = JSON.parse(raw); return s?.m && Date.now() - s.at <= TTL ? s : null; } catch (_) { return null; } };
  const at = k => k + (slots[k] || '');
  try { Object.assign(slots, JSON.parse(sessionStorage.getItem(SLOT) || '{}')); } catch (_) {}
  const move = (k, s) => { slots[k] = s; try { sessionStorage.setItem(SLOT, JSON.stringify(slots)); } catch (_) {} };
  function get(k = key()) {
    try {
      const all = []; for (let i = 0; i < localStorage.length; i++) { const n = localStorage.key(i); if (n === k || n.startsWith(k + '\n')) all.push(n); }
      const raw = n => localStorage.getItem(n), n = [at(k), k, ...all.sort()].find(x => fresh(raw(x)));
      all.forEach(x => { if (!fresh(raw(x))) localStorage.removeItem(x); });
      if (!n) return null;
      move(k, n.slice(k.length)); mine[k] = raw(n); return fresh(mine[k]);
    } catch (_) { return null; }
  }
  // Yazım başarılıysa true: depo doluyken yazılamayan durum "kaydedildi" sayılmaz, sonraki çizimde yeniden denenir (Codex 12 Ara tur 9)
  function put(v, k = key()) {
    if (gone[k]) return true;
    try {
      const raw = localStorage.getItem(at(k)), other = raw !== null && raw !== mine[k] && fresh(raw);
      if (!v) { if (!other) localStorage.removeItem(at(k)); return true; }
      if (other) move(k, '\n' + Math.random().toString(36).slice(2, 10));
      const text = JSON.stringify(v); localStorage.setItem(at(k), text); mine[k] = text; return true;
    } catch (_) { return false; }
  }
  // Hesap silinince bütün yarım açılımları gider; sırada bekleyen kayıt da geri yazamaz.
  window.ayTarotForget = uid => { const k = 'ay_tarot_resume-' + uid; gone[k] = 1; try { Object.keys(localStorage).filter(n => n === k || n.startsWith(k + '\n')).forEach(n => localStorage.removeItem(n)); } catch (_) {} };
  let restored = false, last = '', savedSig = '';
  const sig = () => { const m = {}; FIELDS.forEach(k => { m[k] = mystic[k]; }); return { m, str: JSON.stringify(m) }; };

  // Hesap değişince bellekteki açılım temizlenir; yeni hesabın (varsa) kendi taslağı yüklenir.
  const blank = {}, copy = v => (v && typeof v === 'object' ? JSON.parse(JSON.stringify(v)) : v); // structuredClone iOS 15.4'ten önce yok
  if (typeof mystic !== 'undefined') FIELDS.forEach(k => { blank[k] = copy(mystic[k]); });
  window.addEventListener('ay-account-change', () => {
    if (typeof mystic === 'undefined') return;
    FIELDS.forEach(k => { mystic[k] = copy(blank[k]); });
    restored = false; last = ''; savedSig = '';
  });

  const typed = m => [m.question, m.optA, m.optB].some(x => (x || '').trim());
  function restore() {
    if (restored || typeof mystic === 'undefined') return;
    restored = true;
    const s = get();
    if (!s || Date.now() - s.at > TTL || !s.m || (s.m.stage === 'ready' && !typed(s.m))) return;
    // Karıştırma animasyonu yarıda kaldıysa desteyi durdurma aşamasından sürdür
    if (s.m.stage === 'shuffling') s.m.stage = 'ready';
    FIELDS.forEach(k => { if (k in s.m) mystic[k] = s.m[k]; });
    if (mystic.stage !== 'ready' && typeof toast === 'function') setTimeout(() => toast('Yarım kalan okumana kaldığın yerden devam ediyorsun ✦'), 400);
  }
  // Geri yüklenen açılımda daha önce seçilmiş kartları yelpazede seçili göster
  function markChosen() {
    if (mystic.stage !== 'stopped' || !mystic.selected.length) return;
    document.querySelectorAll('[data-tarot-draw]').forEach(b => { if (mystic.selected.includes(mystic.spread[+b.dataset.tarotDraw])) { b.classList.add('chosen'); b.disabled = true; } });
  }
  function snapshot() {
    if (typeof mystic === 'undefined') return;
    const busy = mystic.stage && mystic.stage !== 'ready';
    // Açılımın kimliği taslakla taşınır: başka sekmede sürdürülen aynı açılım kaydedilince ikinci okuma açılmaz (beta 15 Ara)
    if (!busy) mystic.draftId = null; else if (!mystic.draftId && window.ayUuid) mystic.draftId = window.ayUuid();
    const { m, str } = sig();
    if (str === last) return; last = str;
    const ok = str === savedSig ? put(null) /* kaydedilmiş okuma yeniden saklanmaz */ : !busy && !typed(mystic) ? put(null) : put({ at: Date.now(), m });
    if (!ok) last = null;
  }
  // Okuma kaydedilince ya da baştan başlanınca temizle
  document.addEventListener('click', ev => {
    const b = ev.target.closest('[data-ritual]'); if (!b) return;
    if (b.dataset.ritual === 'reset') { const k = key(); setTimeout(() => { put(null, k); if (k === key()) last = ''; }, 50); }
  });
  // Taslak, okuma gerçekten yazılınca silinir (yer dolu olup kayıt başarısız olursa durur).
  window.addEventListener('ay-data-change', ev => {
    // Yalnızca ekrandaki açılımın kendi kaydı: eski bir okumayı düzenlemek yarım açılımı silmez.
    if (ev.detail?.item?.kind !== 'tarot_reading' || ev.detail.item.deleted || typeof mystic === 'undefined' || ev.detail.item.id !== mystic.savedId) return;
    savedSig = sig().str; put(null); last = '';
  });
  document.addEventListener('input', ev => { if (['tarotQuestion', 'tarotNote', 'optA', 'optB'].includes(ev.target.id)) setTimeout(snapshot, 0); });
  // Kart seçimi sayfayı yeniden çizmeden yapılır; seçimden hemen sonra da sakla
  document.addEventListener('click', ev => { if (ev.target.closest('[data-tarot-draw]')) setTimeout(snapshot, 0); });
  if (typeof render === 'function') {
    const base = render;
    render = function () { restore(); const out = base.apply(this, arguments); if (state?.view === 'tarot') { snapshot(); markChosen(); } return out; };
  }
})();
