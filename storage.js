/* Ay Atlası: misafir ve hesap verilerini bu cihazda ayrı tutan yerel katman. */
(() => {
  const KEY = 'ay-atlasi-v1';
  const OLD_KEY = 'lunara-defter-v1';
  let activeKey = KEY;
  // crypto.randomUUID iOS 15.4'ten önce yok.
  window.ayUuid = () => {
    if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    const b = crypto.getRandomValues(new Uint8Array(16)); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128;
    const h = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
  };
  // Yedekten gelen kaydın gövdesi: türünün vazgeçilmez alanları yerinde mi? Bozuk satır sağlam kaydı ezmesin.
  const isDay = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v));
  const isZone = z => { try { new Intl.DateTimeFormat('en', { timeZone: z }); return true; } catch (_) { return false; } };
  const MUST = {
    daily_card: d => isDay(d.date) && typeof d.card === 'string',
    tarot_reading: d => Array.isArray(d.cards) && d.cards.every(x => typeof x === 'string') && (d.date === undefined || isDay(d.date)) && ['positions', 'reversed'].every(k => d[k] === undefined || Array.isArray(d[k])),
    birth_profile: d => isDay(d.date) && (!!d.unknownTime || /^([01]?\d|2[0-3]):[0-5]\d/.test(d.time)) && !!d.timezone && isZone(d.timezone) && ['latitude', 'longitude'].every(k => d[k] === undefined || d[k] === null || (typeof d[k] !== 'object' && Number.isFinite(Number(d[k])))), person: d => isDay(d.date), mood: d => isDay(d.date),
    dream: d => typeof d.text === 'string' && (!d.date || isDay(d.date)) && (d.tags === undefined || Array.isArray(d.tags)),
    future_letter: d => isDay(d.openOn) && typeof d.body === 'string'
  };
  const TEXTS = ['question', 'note', 'title', 'text', 'body', 'name', 'city'];
  function validData(kind, d) {
    if (!d || typeof d !== 'object' || Array.isArray(d)) return false;
    if (TEXTS.some(k => d[k] !== undefined && d[k] !== null && typeof d[k] !== 'string')) return false;
    return !MUST[kind] || MUST[kind](d);
  }
  // Yedekteki ayarlardan yalnız tanınan ve türü doğru olanlar alınır.
  const plain = v => !!v && typeof v === 'object' && !Array.isArray(v), bool = v => typeof v === 'boolean', str = v => typeof v === 'string';
  const SETTINGS = {
    display_name: str, theme: str, house_system: str, rulership: str, zodiac: str, reminder_time: v => str(v) && /^([01]\d|2[0-3]):[0-5]\d$/.test(v), star_density: Number.isFinite,
    motion: bool, reversed_cards: bool, onboarded: bool, onboard_resume: bool, reminder_on: bool, moon_reminders: bool, event_reminders: bool, transit_reminders: bool,
    fav_readings: v => Array.isArray(v) && v.every(str), academy_best: v => plain(v) && Object.values(v).every(Number.isFinite), reading_reviews: plain
  };
  const validSettings = s => Object.fromEntries(Object.entries(s).filter(([k, v]) => Object.prototype.hasOwnProperty.call(SETTINGS, k) && SETTINGS[k](v)));
  const keyOf = uid => uid ? `${KEY}-user-${uid}` : KEY;

  /* Kalıcı saklama (yalnız uygulamada). Tarayıcı belleği (localStorage) iOS'ta yer
   * daralınca sistem tarafından silinebiliyor. Bu yüzden Ay Atlası'na ait her anahtar
   * telefonun kendi kalıcı ayar deposuna (Capacitor Preferences: Android'de
   * SharedPreferences, iOS'ta UserDefaults) da kopyalanır. Açılışta localStorage boş
   * bulunursa oradan geri yüklenir. Android'in otomatik yedeği kapalıdır. */
  const cap = window.Capacitor;
  const Prefs = cap?.isNativePlatform?.() ? cap.registerPlugin('Preferences') : null;
  const MIRROR = /^(ay-atlasi|sb-)/;
  if (Prefs) {
    const set = Storage.prototype.setItem, rem = Storage.prototype.removeItem;
    Storage.prototype.setItem = function (k, v) { set.call(this, k, v); if (this === localStorage && MIRROR.test(k)) Prefs.set({ key: k, value: String(v) }).catch(() => {}); };
    Storage.prototype.removeItem = function (k) { rem.call(this, k); if (this === localStorage && MIRROR.test(k)) Prefs.remove({ key: k }).catch(() => {}); };
  }
  const restored = (async () => {
    if (!Prefs) return;
    try {
      const { keys } = await Prefs.keys();
      for (const k of keys) {
        if (!MIRROR.test(k) || localStorage.getItem(k) !== null) continue;
        const { value } = await Prefs.get({ key: k });
        if (value != null) localStorage.setItem(k, value);
      }
      // İlk kez: mevcut localStorage kayıtlarını kalıcı depoya da kopyala.
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (MIRROR.test(k) && !keys.includes(k)) Prefs.set({ key: k, value: localStorage.getItem(k) }).catch(() => {});
      }
    } catch (_) {}
  })();
  window.ayStorageReady = restored;
  window.setAyStorageUser = uid => { const next = keyOf(uid); if (next === activeKey) return; activeKey = next; window.dispatchEvent(new CustomEvent('ay-account-change')); };
  /* Bildirim planları tek sırada yürür. Beklerken (ör. izin sorusu) hesap değişirse ok() yanlış olur:
   * önceki hesabın planı kurulmaz, sıradaki iş etkin kutuya göre yeniden kurar. */
  let notes = Promise.resolve(), closed = false;
  window.ayNoteQueue = job => { const owner = activeKey, p = notes.then(() => closed ? false : job(() => !closed && owner === activeKey)); notes = p.catch(() => {}); return p; };
  // Çıkış: yeni plan kurulmaz; son iş, sıradaki her şey bittikten sonra çalışır.
  window.ayNoteQueue.close = last => { closed = true; return Promise.all([last(), notes.then(last)]); };
  window.ayStorageKey = () => activeKey;
  window.ayStorageUser = () => activeKey === KEY ? null : activeKey.slice(KEY.length + 6);
  window.peekAyGuestData = () => { try { return JSON.parse(localStorage.getItem(KEY) || localStorage.getItem(OLD_KEY) || 'null'); } catch (_) { return null; } };
  function read(activeKey) {
    try { const data = JSON.parse(localStorage.getItem(activeKey) || (activeKey === KEY ? localStorage.getItem(OLD_KEY) : null) || 'null'); if (data && Array.isArray(data.items) && data.settings) { data.items.forEach(x => { if (x?.deleted) x.data = {}; }); return data; } } catch (_) {}
    return { items: [], settings: { theme: 'red', motion: true }, settingsUpdated: 0 };
  }
  function writeBox(activeKey, data) {
    try { localStorage.setItem(activeKey, JSON.stringify(data)); }
    catch (_) { throw Error('Tarayıcı depolama alanı dolu veya kapalı. Ayarlardan yedek alıp yer aç.'); }
  }
  function emit(detail) { window.dispatchEvent(new CustomEvent('ay-data-change', { detail })); }
  /* Her işlem, çağrıldığı andaki kutuya sabitlenir: araya bekleme girip hesap değişse bile
   * kayıt başka kutuya yazılmaz. silent: eşitlemenin kendi yazdıkları yeniden buluta gitmesin. */
  async function run(activeKey, silent, path, body) {
    await restored;
    const db = read(activeKey);
    const write = data => writeBox(activeKey, data);
    const changed = detail => { if (!silent) emit({ ...detail, user: activeKey === KEY ? null : activeKey.slice(KEY.length + 6) }); };
    if (path === 'items') return { items: db.items.filter(x => !x.deleted) };
    if (path === 'settings') {
      if (body) { Object.assign(db.settings, body); db.settingsUpdated = Date.now(); write(db); changed({ type: 'settings', settings: { ...db.settings }, updated: db.settingsUpdated }); }
      return { settings: { ...db.settings }, updated: db.settingsUpdated || 0 };
    }
    if (path === 'replace_settings') {
      if (!body || typeof body.settings !== 'object') throw Error('Geçersiz ayarlar');
      // Bu arada cihazda daha yeni bir ayar yapıldıysa buluttan gelen eskisi onu ezmez.
      if ((Number(body.updated) || 0) < (db.settingsUpdated || 0)) return { settings: { ...db.settings }, updated: db.settingsUpdated };
      db.settings = { ...body.settings }; db.settingsUpdated = Number(body.updated) || 0;
      write(db); changed({ type: 'settings', settings: { ...db.settings }, updated: db.settingsUpdated });
      return { settings: { ...db.settings }, updated: db.settingsUpdated };
    }
    if (path === 'item') {
      if (!body || !body.kind || typeof body.data !== 'object') throw Error('Geçersiz kayıt');
      const item = { id: body.id || window.ayUuid(), kind: body.kind, data: body.data, updated: Date.now() / 1000, deleted: false };
      // İki cihaz aynı anda çekerse damgalar eşit kalmasın; eşitleme farkı görsün.
      if (item.kind === 'daily_card') item.updated += Math.random() / 1e3;
      // fresh: o günün kaydı başka sekmede açılmışsa yenisi yazılmaz, var olan döner.
      const same = body.fresh && db.items.find(x => !x.deleted && x.kind === item.kind && (x.id === item.id || (item.data.date && x.data?.date === item.data.date)));
      if (same) return { item: same, existed: true };
      const index = db.items.findIndex(x => x.id === item.id), old = db.items[index];
      // was: ekrandaki hâlin zamanı. Kayıt bu arada başka sekmede değiştiyse üstüne yazılmaz.
      if (body.was !== undefined && old && !old.deleted && (old.updated || 0) > body.was) throw Object.assign(Error('Bu kayıt başka bir sekmede değişmiş. Güncel hâlini getirdim; yazdığın duruyor, kontrol edip yeniden kaydet.'), { stale: true });
      if (old) item.updated = Math.max(item.updated, (old.updated || 0) + 0.001);
      if (index < 0) db.items.push(item); else db.items[index] = item;
      write(db); changed({ type: 'item', item }); return { item };
    }
    if (path === 'delete') {
      const item = db.items.find(x => x.id === body?.id);
      if (item) { item.deleted = true; item.data = {}; /* silinen metin ne burada ne bulutta kalsın */ item.updated = Math.max(Date.now() / 1000, (item.updated || 0) + 0.001); /* saati ileri cihazın kaydı da silinsin, geri gelmesin */ write(db); changed({ type: 'item', item }); }
      return { ok: true };
    }
    if (path === 'export') return { format: 'ay-atlasi-1', exported: new Date().toISOString(), ...db };
    // 'restore': kullanıcının seçtiği yedek dosyası; satırlar denetlenir. 'import': uygulamanın kendi aktarımı (eşitleme, misafir).
    if (path === 'import' || path === 'restore') {
      const strict = path === 'restore'; let skipped = 0;
      if (!['ay-atlasi-1', 'lunara-defter-1', 'piksel-defter-1'].includes(body?.format) || !Array.isArray(body.items)) throw Error('Desteklenmeyen yedek dosyası');
      let merged = 0;
      for (let item of body.items) {
        if (!item || typeof item.id !== 'string' || typeof item.kind !== 'string' || (strict ? (item.deleted !== undefined && typeof item.deleted !== 'boolean') || (!item.deleted && !validData(item.kind, item.data)) : typeof item.data !== 'object' || (!item.data && !item.deleted))) { skipped++; continue; }
        if (strict && !Number.isFinite(item.updated)) item = { ...item, updated: 0 };
        if (item.deleted) item = { ...item, data: {} }; // eski yedekteki silinmiş metin geri gelmesin
        const index = db.items.findIndex(x => x.id === item.id);
        if (index < 0) { db.items.push(item); merged++; }
        else if ((item.updated || 0) > (db.items[index].updated || 0)) { db.items[index] = item; merged++; }
      }
      const when = strict && !Number.isFinite(body.settingsUpdated) ? 0 : body.settingsUpdated || 0;
      if (body.settings && typeof body.settings === 'object' && when >= (db.settingsUpdated || 0)) { const got = strict ? validSettings(body.settings) : body.settings; if (!strict || Object.keys(got).length) { Object.assign(db.settings, got); db.settingsUpdated = when || Date.now(); } }
      write(db); changed({ type: 'import' }); return { merged, skipped };
    }
    throw Error('Bilinmeyen işlem: ' + path);
  }
  window.localApi = (path, body) => run(activeKey, false, path, body);
  window.ayStorageFor = (uid, silent = false) => (path, body) => run(keyOf(uid), silent, path, body);
})();
