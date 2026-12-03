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
  const FIELDS = ['mode', 'spreadType', 'optA', 'optB', 'stage', 'question', 'note', 'spread', 'selected', 'revealed', 'orient', 'savedId', 'savedNote'];
  const get = () => { try { return JSON.parse(localStorage.getItem(key()) || 'null'); } catch (_) { return null; } };
  const put = (v, k = key()) => { try { v ? localStorage.setItem(k, JSON.stringify(v)) : localStorage.removeItem(k); } catch (_) {} };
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
    const { m, str } = sig();
    if (str === last) return; last = str;
    if (str === savedSig) { put(null); return; } // kaydedilmiş okuma yeniden saklanmaz
    if (!busy && !typed(mystic)) { put(null); return; }
    put({ at: Date.now(), m });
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
