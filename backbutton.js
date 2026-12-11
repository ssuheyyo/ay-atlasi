/*
 * Ay Atlası — geri dönüş: Android geri tuşu (ChatGPT listesi U08) ve tarayıcının geri düğmesi.
 * Sıra: açık pencere (arama, paylaş...) varsa onu kapat → açık kart varsa kapat (başka sayfadan
 * gelindiyse oraya dön) → açık menü varsa kapat → önceki sayfaya, orada seçili olan güne/kayda dön →
 * uygulamada ana sayfadaysan arka plana al, tarayıcıda siteden önceki sayfaya çık.
 *
 * Her sayfa "yerini" AY_PLACE'e kaydeder: get() o an seçili olanı verir, set(yer) onu geri kurar
 * (set(null) sıfırlar), el(yer) aranan kaydın kutusunu bulur. Yer yalnız kimlik ve tarih taşır, metin taşımaz.
 */
(() => {
  if (typeof navigate !== 'function' || typeof state === 'undefined') return;
  const cap = window.Capacitor, native = !!cap?.isNativePlatform?.();
  const AT = window.AY_PLACE = window.AY_PLACE || {};
  const base = navigate, lib = () => (typeof featureState !== 'undefined' ? featureState : {});
  let note = null;    // karta bu nottan gelindi: { id, d: gün, s: imleç }
  let arrived = null; // Kart Atlası'na bu kart açık gelindi

  AT.library = {
    get: () => (lib().libraryCard ? { card: lib().libraryCard, note: lib().noteCard === lib().libraryCard ? note : null, came: arrived === lib().libraryCard } : null),
    set: v => { lib().libraryCard = v?.card || null; note = v?.note || null; lib().noteCard = note ? v.card : null; arrived = v?.came === false ? null : lib().libraryCard; }
  };
  const leaveLibrary = () => { lib().libraryCard = lib().noteCard = null; arrived = null; };
  const get = view => { try { return AT[view]?.get?.() ?? null; } catch (_) { return null; } };
  const set = (view, at) => { try { AT[view]?.set?.(at); } catch (_) {} };
  const place = () => ({ view: state.view, at: get(state.view), y: window.scrollY });

  /* ---------- Geçmiş: uygulamada kendi listemiz, tarayıcıda tarayıcının geçmişi ---------- */
  const stack = [], seen = {};
  let n = 0, prev = null, tmp = false; // tmp: ilk sayfada açılan pencere için geçici girdi
  const write = (how, p) => { try { history[how]({ ay: n, place: p, prev, tmp }, ''); return true; } catch (_) { return false; } };
  // next: gidilen yer ({ view, at }). Yeni girdiye en baştan yazılır; yenilemeden sonra da girdi hangi sayfa olduğunu bilir.
  function push(here, next = null) {
    if (native) { stack.push(here); if (stack.length > 30) stack.shift(); prev = here.view; return; }
    if (tmp) { seen[n - 1] = here; tmp = false; prev = here.view; write('replaceState', next); return; } // geçici girdinin yerine geç
    write('replaceState', here); seen[n] = here;
    const was = prev; n++; prev = here.view;
    if (!write('pushState', next)) { n--; prev = was; }
  }
  /* Yenilemede bulunulan sayfa kaybolmasın (GPT 15. tur): her girdi kendi sayfasını taşır (push), yenilemede ya da başka
   * siteden Geri/İleri ile dönülünce o girdinin sayfası açılır. Eskiden yenileme Keşif'i açıyor, girdi eski sayfayı sandığı için
   * İleri de Keşif'e gidiyordu. Adres yeniden yazılarak açılışta (yeni ziyaret) Keşif'ten başlanır. */
  let restore = null;
  if (!native) try {
    if (Number.isInteger(history.state?.ay)) {
      n = history.state.ay; prev = history.state.prev || null; tmp = !!history.state.tmp;
      const how = performance.getEntriesByType?.('navigation')?.[0]?.type;
      if (!tmp && (how === 'reload' || how === 'back_forward') && history.state.place?.view) restore = history.state.place;
    } else write('replaceState', null);
    history.scrollRestoration = 'manual';
  } catch (_) {}

  navigate = function (view) {
    const from = state.view;
    if (from !== view) { push(place(), { view }); if (view !== 'library') leaveLibrary(); else { arrived = lib().libraryCard || null; lib().noteCard = null; } }
    return base.apply(this, arguments);
  };

  // Kart kapandıysa "Notuma dön" ve "başka sayfadan gelindi" bilgisi biter.
  const draw = render;
  render = function () { if (!lib().libraryCard) { lib().noteCard = null; arrived = null; } const out = draw.apply(this, arguments); document.body.classList.toggle('card-open', !!document.querySelector('#content .atlas-overlay')); keepHere(); return out; };
  /* Bulunulan girdi de güncel tutulur (seçili ay ve gün, süzgeç, kaydırma): yenilemede sayfanın yalnız adı değil o anki yeri de gelir
   * (GPT 17. tur: Takvimim'de seçilen gün ve önceki ay yenilemede kayboluyordu). Tarayıcı başka girdideyken (pencere kapatılıp
   * geri dönülürken) ya da geçici girdide yazılmaz. */
  let saveT = 0;
  function keepHere() {
    if (native) return;
    clearTimeout(saveT);
    saveT = setTimeout(() => { try { if (!restore && !tmp && history.state?.ay === n) write('replaceState', place()); } catch (_) {} }, 300);
  }
  if (!native) window.addEventListener('scroll', keepHere, { passive: true });

  // Aranan kaydı ekrana getir, kısa süre işaretle, klavye odağını ver.
  function reveal(el) {
    if (!el) return;
    el.classList.add('ay-bulundu');
    if (!el.matches('button, a, input, textarea')) el.tabIndex = -1;
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: el.offsetHeight > window.innerHeight * .7 ? 'start' : 'center' });
    setTimeout(() => el.classList.remove('ay-bulundu'), 2600);
  }
  const soon = f => setTimeout(f, 0); // kapanan pencere odağı eski yerine verdikten sonra

  // Bir sayfanın belli bir yerine git (arama, kart, takvim bağlantıları). Geri tuşu önceki yere döner.
  window.AyGo = function (view, at = null) {
    const here = place();
    if (at?.note && here.view === 'home') here.at = { note: at.note };
    set(view, at);
    if (here.view !== view || at?.id || JSON.stringify(get(view)) !== JSON.stringify(here.at)) push(here, { view, at });
    if (view !== 'library') leaveLibrary();
    base(view);
    soon(() => { if (state.view === view && at) reveal(AT[view]?.el?.(at)); });
  };
  // Yenilemeden sonra: bütün dosyalar yüklenip ilk çizim yapılınca saklı yere dön (show aşağıda tanımlı).
  if (restore) {
    const back = () => { const p = restore; restore = null; if (p.view !== 'home' || p.at) show(p); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', back, { once: true }); else setTimeout(back, 0);
  }
  function show(p) {
    const view = p?.view && (navItems.some(x => x[0] === p.view) || window.AY_VIEWS?.[p.view] || ['account', 'settings'].includes(p.view)) ? p.view : 'home', at = p?.view === view ? p.at : null;
    set(view, at);
    if (view !== 'library') leaveLibrary();
    base(view);
    soon(() => {
      if (state.view !== view) return;
      window.scrollTo(0, p?.y || 0);
      if (view === 'home' && at?.note) focusNote(at.note);
    });
  }
  function focusNote({ id, d, s }) {
    const ta = document.getElementById('ritualNote');
    if (!ta || document.querySelector('[data-ritual-save]')?.dataset.ritualSave !== id) { // gün döndü: o günün notu
      const left = window.ayLeftover?.(id);
      if (left) reveal(left); else if (state.items.some(x => x.id === id && !x.deleted)) window.AyGo('calendar', { d, id });
      return;
    }
    const i = Number.isInteger(s) ? Math.min(s, ta.value.length) : ta.value.length;
    ta.focus({ preventScroll: true }); try { ta.setSelectionRange(i, i); } catch (_) {}
    ta.scrollIntoView({ block: 'center' });
  }
  // Kart Atlası'ndaki "Notuma dön"
  document.addEventListener('click', ev => {
    if (!ev.target.closest('[data-note-back]')) return;
    if (prev === 'home') { if (native) pop(); else history.back(); return; }
    const at = note || {};
    navigate('home'); soon(() => focusNote(at));
  });

  /* ---------- Geri ---------- */
  // Geri tuşu önce bunları kapatır. true: bir şey kapandı (ya da yanıt bekleyen pencere var), sayfa değişmesin.
  function closeTop(canLeave) {
    const modal = [...document.querySelectorAll('#searchModal, #shareModal, #physModal, #nedenModal')].pop(); // üstteki önce
    if (modal) { modal.remove(); return true; }
    const cancel = document.querySelector('#gisModal [data-gis-close], .atlas-overlay [data-fold-pick=""]');
    if (cancel) { cancel.click(); return true; }
    if (document.querySelector('#onboard, #guestModal')) return true;
    const card = lib().libraryCard;
    if (card && state.view === 'library' && document.querySelector('.atlas-overlay') && !(canLeave && arrived === card)) { lib().libraryCard = lib().noteCard = null; arrived = null; render(); return true; }
    if (document.body.classList.contains('menu-open')) { document.getElementById('menuToggle')?.click(); return true; }
    return false;
  }
  /* Taslağı tutulmayan bir formda (doğum haritası, kişi, karşılaştırma, ayarlar...) değişiklik varken Geri sorar (Codex tur 3:
   * doğum formuna yazılan ad ve tarih Android Geri'de uyarısız gidiyordu). Taslağı tutulan alanlar (günün notu, Ay Defteri,
   * Düş Defteri, mektup) ve arama kutusu sayılmaz. */
  const KEEP = '#mbForm, #drForm, #flForm, .ritual-note, #searchModal';
  // Başlangıç değeri, alan ekrana geldiği anki değerdir (form çizilip kodla doldurulduktan sonra): düzenleme formu ve kendiliğinden
  // seçili ilk seçenek "değişmiş" sayılmaz (Codex tur 4: boş Kişi ekle formu Geri'de uyarı veriyordu).
  // Başlangıç, form ve alan adına bağlıdır, öğeye değil: form yazarken yeniden çizilirse (ör. şehir seçimi) yazılanlar yeni başlangıç olmaz
  // (Codex tur 5). Form ekrandan kalkınca başlangıcı da silinir; yeniden açılan form sıfırdan başlar.
  const FIELDS = '#content form input, #content form textarea, #content form select', start = new Map();
  const val = x => x.type === 'checkbox' || x.type === 'radio' ? x.checked : x.tagName === 'SELECT' ? [...x.options].map(o => o.selected).join() : x.value;
  const fkey = f => `${f.id}|${f.dataset.for || ''}`;
  const key = (x, i) => `${fkey(x.form)}|${x.name || x.id || i}${x.type === 'radio' ? '=' + x.value : ''}`;
  const each = f => [...document.querySelectorAll(FIELDS)].forEach((x, i) => x.form && f(x, key(x, i)));
  const snap = () => {
    const live = new Set([...document.querySelectorAll('#content form')].map(fkey));
    for (const k of start.keys()) if (!live.has(k.slice(0, k.indexOf('|', k.indexOf('|') + 1)))) start.delete(k);
    each((x, k) => { if (!start.has(k)) start.set(k, val(x)); });
  };
  new MutationObserver(snap).observe(document.getElementById('content') || document.body, { childList: true, subtree: true });
  // Form kaydedilince (aynı kayıt kimliğiyle yeniden çizilse de) kaydedilen değerler yeni başlangıçtır: Geri artık uyarmaz (Codex 12 Ara tur 9)
  window.addEventListener('ay-data-change', ev => { const id = ev.detail?.type === 'item' && ev.detail.item?.id; if (!id) return; setTimeout(() => each((x, k) => { if (x.form?.dataset.for === id) start.set(k, val(x)); }), 0); });
  function dirty() {
    let d = false;
    each((x, k) => {
      if (d || x.closest(KEEP) || x.disabled || x.type === 'file' || x.type === 'hidden' || x.type === 'submit' || x.type === 'button') return;
      if (start.has(k) && val(x) !== start.get(k)) d = true;
    });
    return d;
  }
  window.AyBackDirty = dirty; // test için
  const leaveOk = () => !dirty() || confirm('Kaydetmediğin değişiklikler var. Yine de çıkılsın mı?');
  function pop() { const p = stack.pop(); prev = stack[stack.length - 1]?.view || null; if (p) show(p); return !!p; }
  if (native) {
    const App = cap.registerPlugin('App');
    App.addListener('backButton', () => {
      if (closeTop(stack.length > 0)) return;
      if (!leaveOk()) return;
      if (pop()) return;
      if (state.view !== 'home') { base('home'); return; }
      App.minimizeApp();
    });
    return;
  }
  // Geçmişi olmayan ilk sayfada pencere açılınca Geri siteden çıkmasın, pencereyi kapatsın.
  new MutationObserver(list => {
    if (n || !list.some(m => [...m.addedNodes].some(x => x.matches?.('#searchModal, #shareModal, #physModal, #gisModal')))) return;
    write('replaceState', seen[0] = place()); n = 1; tmp = true; prev = null;
    if (!write('pushState', null)) { n = 0; tmp = false; }
  }).observe(document.body, { childList: true });
  window.addEventListener('popstate', ev => {
    const s = ev.state;
    if (!Number.isInteger(s?.ay) || s.ay === n) return;
    const fwd = s.ay > n;
    if (fwd) document.querySelectorAll('#searchModal, #shareModal, #physModal').forEach(x => x.remove());
    else if (tmp) { // ilk sayfadaki pencere: Geri onu kapatır; zaten kapanmışsa siteden çıkar
      const shut = closeTop(false); n = s.ay; prev = s.prev || null; tmp = false;
      if (!shut) history.back();
      return;
    } else if (closeTop(true)) { history.go(n - s.ay); return; } // pencere kapandı; aynı yerde kal
    else if (!leaveOk()) { history.go(n - s.ay); return; } // kaydedilmemiş form: vazgeçilirse aynı yerde kal
    seen[n] = place();
    n = s.ay; prev = s.prev || null; tmp = !!s.tmp;
    if (tmp) return;
    show(seen[n] || s.place);
  });
})();
