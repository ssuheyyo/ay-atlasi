/* Ay Atlası: misafir ve hesap verilerini bu cihazda ayrı tutan yerel katman. */
(() => {
  const KEY = 'ay-atlasi-v1';
  const OLD_KEY = 'lunara-defter-v1';
  let activeKey = KEY;
  const keyOf = uid => uid ? `${KEY}-user-${uid}` : KEY;

  /* Kalıcı saklama (yalnız uygulamada). Tarayıcı belleği (localStorage) iOS'ta yer
   * daralınca sistem tarafından silinebiliyor. Bu yüzden Ay Atlası'na ait her anahtar
   * telefonun kendi kalıcı ayar deposuna (Capacitor Preferences: Android'de
   * SharedPreferences, iOS'ta UserDefaults) da kopyalanır. Açılışta localStorage boş
   * bulunursa oradan geri yüklenir. Android'in otomatik yedeği de bu depoyu Google
   * hesabına yedekler; telefon değişince kayıtlar geri gelir. */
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
      const item = { id: body.id || crypto.randomUUID(), kind: body.kind, data: body.data, updated: Date.now() / 1000, deleted: false };
      const index = db.items.findIndex(x => x.id === item.id);
      if (index < 0) db.items.push(item); else db.items[index] = item;
      write(db); changed({ type: 'item', item }); return { item };
    }
    if (path === 'delete') {
      const item = db.items.find(x => x.id === body?.id);
      if (item) { item.deleted = true; item.data = {}; /* silinen metin ne burada ne bulutta kalsın */ item.updated = Date.now() / 1000; write(db); changed({ type: 'item', item }); }
      return { ok: true };
    }
    if (path === 'export') return { format: 'ay-atlasi-1', exported: new Date().toISOString(), ...db };
    if (path === 'import') {
      if (!['ay-atlasi-1', 'lunara-defter-1', 'piksel-defter-1'].includes(body?.format) || !Array.isArray(body.items)) throw Error('Desteklenmeyen yedek dosyası');
      let merged = 0;
      for (let item of body.items) {
        if (!item || typeof item.id !== 'string' || typeof item.kind !== 'string' || typeof item.data !== 'object') continue;
        if (item.deleted) item = { ...item, data: {} }; // eski yedekteki silinmiş metin geri gelmesin
        const index = db.items.findIndex(x => x.id === item.id);
        if (index < 0) { db.items.push(item); merged++; }
        else if ((item.updated || 0) > (db.items[index].updated || 0)) { db.items[index] = item; merged++; }
      }
      if (body.settings && typeof body.settings === 'object' && (body.settingsUpdated || 0) >= (db.settingsUpdated || 0)) { Object.assign(db.settings, body.settings); db.settingsUpdated = body.settingsUpdated || Date.now(); }
      write(db); changed({ type: 'import' }); return { merged };
    }
    throw Error('Bilinmeyen işlem: ' + path);
  }
  window.localApi = (path, body) => run(activeKey, false, path, body);
  window.ayStorageFor = (uid, silent = false) => (path, body) => run(keyOf(uid), silent, path, body);
})();
