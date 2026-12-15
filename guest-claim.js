/*
 * Ay Atlası — misafir kayıtlarını hesaba katma.
 * Misafirken yazılanlar hiçbir hesaba kendiliğinden gitmez: kişi "Bu kayıtlar benim" derse gider.
 * Alınan her kaydın kimliği, alan hesapla birlikte not edilir; başka hesaba bir daha önerilmez.
 * Hesapta zaten bulunan bir kaydın üstüne yazılmaz ve misafir kopyası cihazdan silinmez.
 */
(() => {
  const CLAIMS = 'ay-atlasi-guest-claims', PENDING = 'ay-atlasi-guest-claim-pending', WAIT = 10 * 60e3, OLD_FLAG = 'ay-atlasi-guest-merged-', NO = 'ay-atlasi-guest-declined-';
  const json = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (_) { return null; } };
  const guest = () => (window.peekAyGuestData?.()?.items || []).filter(x => x && !x.deleted && x.kind !== 'sky_letter'); // günlük mektubu uygulama kendisi üretir

  function owners() {
    const map = Object.assign(Object.create(null), json(CLAIMS) || {});
    // Sahiplik yazılıp kopya yazılmadan uygulama kapandıysa (GPT): sahibin kutusu duruyor ama kaydı içermiyorsa o sahiplik
    // gerçekleşmemiştir, kayıt yeniden önerilir. Kutu yoksa (hesaptan çıkılmış) bilinemez: güvenli taraf, sahiplik sürer.
    // Aktarım sürüyorsa (sahiplik yazıldı, kopya yazılıyor; 10 dakikaya dek) sahiplik sayılır: başka sekmedeki başka hesap
    // aynı kaydı o arada alamaz (GPT 17. tur: iki hesaba da gidiyordu). Daha eskiyse uygulama yarıda kapanmıştır.
    const has = Object.create(null), pend = json(PENDING) || {}, busy = (id, uid) => Array.isArray(pend[id]) && pend[id][0] === uid && Math.abs(Date.now() - pend[id][1]) < WAIT;
    for (const id of Object.keys(map)) {
      const uid = map[id];
      if (!(uid in has)) { const b = json(`ay-atlasi-v1-user-${uid}`); has[uid] = b ? new Set((b.items || []).map(x => x?.id)) : null; }
      if (has[uid] && !has[uid].has(id) && !busy(id, uid)) delete map[id];
    }
    // Eski sürüm misafir kayıtlarını sormadan kopyalıyordu; o kopyaları sahibine bağla.
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key?.startsWith(OLD_FLAG)) continue;
      const uid = key.slice(OLD_FLAG.length), box = json(`ay-atlasi-v1-user-${uid}`);
      // Kutu artık yoksa hangi kayıtların alındığı bilinemez: güvenli taraf, hiçbirini önermemek.
      const ids = box ? new Set((box.items || []).map(x => x.id)) : null;
      guest().forEach(x => { if (!map[x.id] && (!ids || ids.has(x.id))) map[x.id] = uid; });
    }
    return map;
  }
  // Eski işaretleri bir kez açık sahiplik listesine çevir; yoksa kutusu silinmiş bir hesabın
  // işareti, sonradan yazılan misafir kayıtlarını da sonsuza dek kilitlerdi.
  function settle() {
    const old = [];
    for (let i = 0; i < localStorage.length; i++) if (localStorage.key(i)?.startsWith(OLD_FLAG)) old.push(localStorage.key(i));
    if (!old.length) return;
    try { localStorage.setItem(CLAIMS, JSON.stringify(owners())); old.forEach(k => localStorage.removeItem(k)); } catch (_) {}
  }
  window.ayStorageReady?.then(settle);
  // Misafirken silinen kaydın sahipliği de biter; aynı kimlikle yeniden yazılan kayıt yenidir.
  window.addEventListener('ay-data-change', event => {
    const d = event.detail || {};
    if (d.user !== null || d.type !== 'item' || !d.item.deleted) return;
    const map = json(CLAIMS);
    if (map?.[d.item.id]) { delete map[d.item.id]; try { localStorage.setItem(CLAIMS, JSON.stringify(map)); } catch (_) {} }
  });
  function claimable() { const own = owners(); return guest().filter(x => !own[x.id]); }
  // Hesabın kutusundakiyle çakışmayan (gerçekten eklenebilecek) misafir kayıtları: aktarım ve öneri aynı süzgeci kullanır.
  function pickAdd(all, mine) {
    const ids = new Set(mine.map(x => x.id)), alive = mine.filter(x => !x.deleted);
    const hasProfile = alive.some(x => x.kind === 'birth_profile');
    const days = new Set(alive.filter(x => x.kind === 'daily_card').map(x => x.data?.date));
    return all.filter(x => !ids.has(x.id) && !(x.kind === 'birth_profile' && hasProfile) && !(x.kind === 'daily_card' && days.has(x.data?.date)));
  }
  // Öneri yalnız eklenebilecek kayıt varsa gösterilir: hepsi hesaptakiyle çakışıyorsa her açılışta "1 kayıt" diye sorulmaz (Codex 12 Ara tur 13).
  async function addable(uid) { try { return pickAdd(claimable(), (await window.ayStorageFor(uid)('export')).items).length; } catch (_) { return claimable().length; } }

  // Önce bulut okunur; hesapta ne olduğu bilinmeden hiçbir şey eklenmez.
  // Aynı tarayıcının iki sekmesi aynı anda aktarırsa ikisi de sahipliği boş görebilir (Codex 11 Ara tur 3): sekmeler arası
  // kilit (Web Locks) varsa aktarımlar sırayla yapılır; ikinci sekme ilkinin yazdığı sahipliği görür. Kilit yoksa eski yol.
  function claim(uid) { const L = navigator.locks; return L?.request ? L.request('ay-guest-claim', () => claimNow(uid)) : claimNow(uid); }
  async function claimNow(uid) {
    const Sync = window.AySync;
    if (!uid || Sync.userId !== uid) throw Error('Hesap değişti.');
    await Sync.syncNow();
    if (Sync.userId !== uid || Sync.state.status !== 'ok') throw Error('Aktarım için internet bağlantısı gerekiyor.');
    const box = window.ayStorageFor(uid), mine = (await box('export')).items;
    const all = claimable(), add = pickAdd(all, mine);
    if (add.length) {
      // Önce sahiplik yazılır, sonra kopya: depo doluysa sahiplik yazılamaz ve hiçbir şey kopyalanmaz. Eskiden kopya
      // yazılıp sahiplik yazılamayınca aynı kayıt başka hesaba da öneriliyordu (GPT). Kopya yazılamazsa sahiplik geri alınır.
      const map = owners(), pend = json(PENDING) || {}, t = Date.now(); add.forEach(x => { map[x.id] = uid; pend[x.id] = [uid, t]; });
      const unpend = () => { try { const p = json(PENDING) || {}; add.forEach(x => { if (p[x.id]?.[0] === uid) delete p[x.id]; }); Object.keys(p).length ? localStorage.setItem(PENDING, JSON.stringify(p)) : localStorage.removeItem(PENDING); } catch (_) {} };
      const undo = () => { try { const back = json(CLAIMS) || {}; add.forEach(x => { if (back[x.id] === uid) delete back[x.id]; }); localStorage.setItem(CLAIMS, JSON.stringify(back)); } catch (_) {} unpend(); };
      try { localStorage.setItem(PENDING, JSON.stringify(pend)); localStorage.setItem(CLAIMS, JSON.stringify(map)); } catch (_) { undo(); throw Error('Cihazın depolama alanı dolu; aktarım yapılmadı. Ayarlardan yedek alıp yer açtıktan sonra yeniden dene.'); }
      // Telefonda sahiplik listesi kalıcı depoya da beklenerek yazılıp denetlenir: yalnız WebView'da kalırsa, WebView silinince
      // misafir kutusu kalıcı depodan geri gelir ama sahiplik gelmez ve aynı kayıtlar başka hesaba da önerilirdi (Codex 12 Ara tur 10).
      const cap = window.Capacitor;
      if (cap?.isNativePlatform?.()) {
        let ok = false; const Prefs = cap.registerPlugin('Preferences');
        for (let i = 0; i < 3 && !ok; i++) { try { await Prefs.set({ key: CLAIMS, value: JSON.stringify(map) }); const v = JSON.parse((await Prefs.get({ key: CLAIMS })).value || '{}'); ok = add.every(x => v[x.id] === uid); } catch (_) {} }
        if (!ok) { undo(); try { await Prefs.set({ key: CLAIMS, value: localStorage.getItem(CLAIMS) || '{}' }); } catch (_) {} throw Error('Aktarım bilgisi telefonun deposuna yazılamadı; aktarım yapılmadı. Biraz sonra yeniden dene.'); }
      }
      // Beklerken (ör. telefon deposu yavaşken) misafir verileri Ayarlar'dan silindiyse aktarım yapılmaz (Codex 12 Ara tur 11)
      const live = new Set(guest().map(x => x.id));
      if (!add.every(x => live.has(x.id))) {
        undo(); if (cap?.isNativePlatform?.()) { try { await cap.registerPlugin('Preferences').remove({ key: CLAIMS }); } catch (_) {} }
        throw Error('Misafir kayıtları bu arada bu cihazdan silindi; aktarım yapılmadı.');
      }
      try { await box('import', { format: 'ay-atlasi-1', items: add }); }
      catch (error) { undo(); throw error; }
      unpend();
    }
    return { added: add.length, skipped: all.length - add.length };
  }
  /* Ortak cihaz için: misafirken tutulan her şey (kayıtlar, ayarlar, taslaklar, yarım açılım) bu cihazdan silinir.
   * Hesapların kutularına ve buluta dokunulmaz. Misafir seçimi (giriş ekranı bir daha sorulmasın) kalır. */
  const GUEST_KEYS = ['ay-atlasi-v1', 'lunara-defter-v1', 'ay_taslak-misafir', 'ay_tarot_resume', 'ay-atlasi-cihaz', 'ay_son_yedek-misafir', CLAIMS, PENDING];
  const guestKey = k => GUEST_KEYS.includes(k) || k.startsWith('ay-atlasi-v1\nbozuk\n') || k.startsWith(OLD_FLAG) || k === 'ay_tarot_resume-misafir' || k.startsWith('ay_tarot_resume-misafir\n');
  function guestKeys() { const out = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && guestKey(k)) out.push(k); } } catch (_) {} return out; }
  const PLAIN = ['theme', 'motion', 'star_density', 'onboarded', 'onboard_resume', 'onboard_remind', 'zodiac', 'house_system', 'rulership', 'iz']; // iz: ayarların eşitleme damgaları
  const blank = v => v == null || v === false || v === '' || (typeof v === 'object' && !Object.keys(v).length); // boş [] ve {} veri sayılmaz (GPT)
  function hasData() {
    let raw = null; try { raw = localStorage.getItem('ay-atlasi-v1'); } catch (_) {}
    if (raw && raw !== 'null' && !window.peekAyGuestData?.()) return true; // okunamayan ham kutu (kopyası alınamamış olsa da) silinebilsin (Codex tur 4)
    const g = window.peekAyGuestData?.() || {};
    return (g.items || []).some(x => x && !x.deleted && x.kind !== 'sky_letter') || Object.keys(g.settings || {}).some(k => !PLAIN.includes(k) && !blank(g.settings[k]))
      || guestKeys().some(k => k.startsWith('ay_taslak') || k.startsWith('ay_tarot_resume') || k.startsWith('ay-atlasi-v1\nbozuk\n')); // okunamayan kutunun saklanan kopyası da silinebilsin
  }
  /* Silme işareti kalıcıdır: her silmede yeni rastgele bir kimlik. Sekme açılışta gördüğü kimlikten farklısını görürse
   * (storage olayıyla hemen; olayı kaçırdıysa öne gelince) silme olmuştur. Saate bakılmaz: saat geri/ileri alınsa da çalışır.
   * dot: öbür sekmede yazılı taslak bazı denemelerde geri kalıyordu. */
  const SIGNAL = 'ay_misafir_silindi';
  let seen = null; try { seen = localStorage.getItem(SIGNAL); } catch (_) {}
  let sealed = false;
  const mine = {}; // bu sekmenin misafir anahtarlarına en son yazdığı değer
  // Misafir yazımları izlenir; sekme mühürlenince (silme duyuldu) hiçbiri yazılmaz: bekleyen taslak, kayıt ya da alan "change" olayı silineni geri yazamaz.
  if (typeof Storage !== 'undefined') {
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      const g = this === localStorage && (guestKey(String(k)) || (k === 'ay_zodiac' && !window.ayStorageUser?.())); // misafirin zodyak seçimi de
      if (g && sealed) return;
      const out = set.call(this, k, v); if (g) mine[k] = String(v); // yazılamadıysa (yer dolu) "benim yazdığım" sayılmaz
      return out;
    };
  }
  // Sayfa yenilenmeden önce: yazım kapalı, alanlar boş (tarayıcının form geri yüklemesi eski yazıyı geri koymasın), dokunuş kilitli.
  function leave() {
    sealed = true;
    document.querySelectorAll('textarea, input').forEach(x => { if (!['file', 'checkbox', 'radio', 'hidden', 'button', 'submit'].includes(x.type)) x.value = ''; });
    document.body.inert = true; location.reload();
  }
  // Başka sekme sildi. Bu sekmenin silmeden SONRA yazdığı ve hâlâ öyle duran değerler kalıntıdır (öncekileri silme zaten götürdü);
  // başka sekmenin yeni kaydı farklı değer taşıdığı için ona dokunulmaz.
  function heard(v) {
    if (sealed || !v || v === seen) return;
    seen = v;
    Object.entries(mine).forEach(([k, val]) => { try { if (localStorage.getItem(k) === val) localStorage.removeItem(k); } catch (_) {} delete mine[k]; });
    if (window.ayStorageUser?.()) return; // hesap açık: ekranda misafir yok, yenilemeye gerek yok (kalıntı yine de temizlendi)
    leave();
  }
  // Silme, süren bir aktarımın bitmesini bekler (aynı kilit): yarım aktarımın sahipliği silmeden sonra yazılmaz (Codex 12 Ara tur 11)
  function wipe() { const L = globalThis.navigator?.locks; return L?.request ? L.request('ay-guest-claim', wipeNow) : wipeNow(); }
  async function wipeNow() {
    await window.ayStorageReady; // telefonun kalıcı deposundan geri yükleme bitmiş olsun
    const here = !window.ayStorageUser?.(); // ekranda misafir kutusu açık mı
    if (here) await window.AyNotes?.clear(); // misafirin planlanmış ve gelmiş kişisel bildirimleri de gitsin
    const keys = guestKeys(); if (here) keys.push('ay_zodiac'); // misafirin zodyak seçimi (hesap açıkken o hesabındır)
    keys.forEach(k => { try { localStorage.removeItem(k); } catch (_) {} });
    // Uygulamada kayıtların kalıcı kopyası da beklenerek silinir; yoksa açılışta geri yüklenirdi.
    const cap = window.Capacitor;
    if (here) sealed = true; // bu sekme de yenilenecek: arada bekleyen hiçbir iş misafir kutusuna yazamasın
    if (cap?.isNativePlatform?.()) {
      // Silinip silinmediği yeniden okunarak denetlenir; daha önce gönderilmiş bir kopyalama silmeden sonra varmış olabilir.
      const Prefs = cap.registerPlugin('Preferences'), t = p => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Error('yanıt yok')), 4000))]), left = async () => (await t(Prefs.keys())).keys.filter(guestKey); // depo yanıt vermezse düğme takılı kalmaz, uyarı çıkar (beta 15 Ara, Codex)
      let rest = ['?'];
      for (let i = 0; i < 3 && rest.length; i++) { try { await Promise.all((await left()).map(key => t(Prefs.remove({ key })))); rest = await left(); } catch (_) { rest = ['?']; } }
      if (rest.length) alert('Kayıtların bir kopyası telefonun deposundan silinemedi. Uygulamayı yeniden açıp yine sil.');
    }
    seen = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10); // kendi silmesini yeniden işlemez
    try { localStorage.setItem(SIGNAL, seen); } catch (_) {} // öbür sekmeler (kalıcı işaret)
    return here;
  }
  // Başka sekmede silindiyse ve bu sekme misafirdeyse yenilenir: açık form ya da yarım açılım silineni geri yazmasın.
  window.addEventListener('storage', ev => { if (ev.key === SIGNAL && ev.newValue) heard(ev.newValue); });
  const late = () => { if (!document.hidden) try { heard(localStorage.getItem(SIGNAL)); } catch (_) {} };
  window.addEventListener('pageshow', late); window.addEventListener('focus', late); document.addEventListener('visibilitychange', late);
  document.addEventListener('click', async event => {
    const b = event.target.closest('#guestWipeBtn'); if (!b) return;
    const here = !window.ayStorageUser?.();
    const text = here
      ? 'Bu cihazda misafirken tuttuğun bütün kayıtlar, ayarlar ve kaydedilmemiş taslaklar kalıcı olarak silinecek. Saklamak istiyorsan önce yedeği indir; kaydedilmemiş taslaklar yedeğe girmez, onları önce kaydet. Silinsin mi?'
      : 'Bu cihazda misafirken tutulmuş kayıtlar ve taslaklar kalıcı olarak silinecek. Hesabındaki kayıtlar etkilenmez. Misafir kayıtları seninse önce Hesabım\'dan hesabına ekleyebilirsin. Silinsin mi?';
    if (!confirm(text)) return;
    b.disabled = true;
    try {
      // Ekran misafirdeyse sayfa yenilenir: bellekte, açık formda ya da yarım açılımda hiçbir şey kalmaz.
      if (await wipe()) { leave(); return; }
      window.refreshAyState?.(); toast('Bu cihazdaki misafir verileri silindi.');
    } catch (error) { b.disabled = false; toast(error.message || 'Silinemedi.'); }
  });
  window.AyGuest = { claimable, addable, settle, claim, hasData, wipe, declined: uid => localStorage.getItem(NO + uid) === '1', decline: uid => localStorage.setItem(NO + uid, '1') };
})();
