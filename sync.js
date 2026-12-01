/*
 * Ay Atlası — cihazlar arası eşitleme (Supabase).
 *
 * Fikir ("önce cihaz, sonra bulut"):
 *   • Her kayıt ÖNCE bu cihaza yazılır (storage.js). İnternet olmasa da uygulama çalışır.
 *   • Google ile giriş yapılmışsa kayıt arka planda Supabase'e (bulut veritabanı) da gider.
 *   • Başka bir cihazda (telefon ↔ bilgisayar) uygulama/site açılınca, öne gelince veya
 *     internet geri gelince buluttaki yeni kayıtlar çekilir.
 *   • Aynı kayıt iki yerde değiştiyse "son yazan kazanır": her kaydın `updated` zamanı
 *     var, hangisi yeniyse o kalır. Silinen kayıtlar da silindi işaretiyle (deleted)
 *     eşitlenir; böylece bir cihazda silinen öbüründe geri gelmez.
 *
 * Bu mantık, sitenin eski Firebase sürümündeki (cloud.js) eşitlemenin birebir aynısı;
 * sadece veritabanı Firebase yerine Supabase (PostgreSQL).
 *
 * Güvenlik: Tablolarda "Row Level Security" açık. Veritabanı her isteği gönderenin
 * oturum anahtarına bakar ve yalnızca kendi satırlarını görmesine izin verir
 * (bkz. supabase/kurulum.sql). Bu dosyadaki anahtar (anon/publishable key) gizli değildir;
 * tek başına hiçbir kullanıcının verisine erişemez.
 */
(() => {
  const CFG = window.AY_AUTH_CONFIG || {};
  const configured = !!(CFG.supabaseUrl && CFG.supabaseKey && window.supabase?.createClient);
  const sb = configured
    ? window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: 'sb-ay-atlasi-auth' }
      })
    : null;

  const PAGE = 1000;          // Supabase tek istekte en fazla 1000 satır döndürür.
  const CHUNK = 300;          // Yüklerken / indirirken parça büyüklüğü.
  const LAST_KEY = 'ay-atlasi-last-sync';

  const state = { status: configured ? 'idle' : 'unconfigured', error: '', lastSync: Number(localStorage.getItem(LAST_KEY)) || 0 };
  let userId = null;          // Supabase kullanıcı kimliği (uuid)
  let muted = false;          // Eşitleme kendi yazdıklarını tekrar buluta göndermesin.
  let running = null;
  let again = false;

  function set(status, error = '') {
    state.status = status; state.error = error;
    window.dispatchEvent(new CustomEvent('ay-sync-status', { detail: { ...state } }));
  }
  const toRow = item => ({ user_id: userId, id: item.id, kind: item.kind, data: item.data, updated: item.updated || 0, deleted: !!item.deleted });
  const fromRow = row => ({ id: row.id, kind: row.kind, data: row.data, updated: row.updated, deleted: row.deleted });

  async function allRemoteVersions() {
    const out = [];
    for (let from = 0; ; from += PAGE) {
      const { data, error } = await sb.from('items').select('id,updated').order('id').range(from, from + PAGE - 1);
      if (error) throw error;
      out.push(...data);
      if (data.length < PAGE) return out;
    }
  }

  async function syncNow() {
    if (!sb || !userId) return;
    if (running) { again = true; return running; }
    running = (async () => {
      set('syncing');
      muted = true;
      try {
        const uid = userId;
        const local = await window.localApi('export');
        const remote = await allRemoteVersions();
        if (uid !== userId) return;
        const localMap = new Map(local.items.map(i => [i.id, i]));
        const remoteMap = new Map(remote.map(r => [r.id, r.updated || 0]));
        const upload = local.items.filter(i => !remoteMap.has(i.id) || (i.updated || 0) > remoteMap.get(i.id));
        const downloadIds = remote.filter(r => !localMap.has(r.id) || (r.updated || 0) > (localMap.get(r.id).updated || 0)).map(r => r.id);

        for (let i = 0; i < upload.length; i += CHUNK) {
          const { error } = await sb.from('items').upsert(upload.slice(i, i + CHUNK).map(toRow));
          if (error) throw error;
        }
        const downloaded = [];
        for (let i = 0; i < downloadIds.length; i += CHUNK) {
          const { data, error } = await sb.from('items').select('id,kind,data,updated,deleted').in('id', downloadIds.slice(i, i + CHUNK));
          if (error) throw error;
          downloaded.push(...data.map(fromRow));
        }
        if (uid !== userId) return;
        if (downloaded.length) await window.localApi('import', { format: 'ay-atlasi-1', items: downloaded });

        // Ayarlar (tema, yıldız yoğunluğu, ad ...): tek satır, yine yeni olan kazanır.
        const { data: rs, error: se } = await sb.from('user_settings').select('settings,updated').maybeSingle();
        if (se) throw se;
        const localUpdated = local.settingsUpdated || 0;
        let settingsChanged = false;
        if (!rs || localUpdated > (rs.updated || 0)) {
          const { error } = await sb.from('user_settings').upsert({ user_id: uid, settings: local.settings, updated: localUpdated || Date.now() });
          if (error) throw error;
        } else if ((rs.updated || 0) > localUpdated) {
          await window.localApi('replace_settings', rs);
          settingsChanged = true;
        }

        state.lastSync = Date.now();
        try { localStorage.setItem(LAST_KEY, String(state.lastSync)); } catch {}
        set('ok');
        // Buluttan yeni bir şey geldiyse ekranı yeniden çiz (açık sayfa güncellensin).
        if (downloaded.length || settingsChanged) window.refreshAyState?.();
      } catch (error) {
        set(navigator.onLine === false ? 'offline' : 'error', message(error));
      } finally {
        muted = false;
      }
    })().finally(() => {
      running = null;
      if (again) { again = false; syncNow(); }
    });
    return running;
  }

  function message(error) {
    const text = String(error?.message || error || '').toLowerCase();
    if (navigator.onLine === false || text.includes('fetch') || text.includes('network')) return 'İnternet yok; kayıtların bu cihazda duruyor, bağlantı gelince eşitlenecek.';
    if (text.includes('jwt') || text.includes('session')) return 'Oturumun yenilenmeli. Çıkış yapıp yeniden Google ile gir.';
    return 'Eşitleme şu an yapılamadı. Kayıtların bu cihazda güvende.';
  }

  // Tek bir kayıt değişince (okuma kaydet, sil, ayar değiştir) hemen buluta gönder.
  // Başarısız olursa sorun değil: bir sonraki tam eşitleme farkı yakalar.
  window.addEventListener('ay-data-change', async event => {
    if (muted || !sb || !userId) return;
    const d = event.detail || {};
    try {
      if (d.type === 'item') {
        const { error } = await sb.from('items').upsert(toRow(d.item)); if (error) throw error;
      } else if (d.type === 'settings') {
        const { error } = await sb.from('user_settings').upsert({ user_id: userId, settings: d.settings, updated: d.updated }); if (error) throw error;
      } else if (d.type === 'import') { syncNow(); return; }
      state.lastSync = Date.now();
      try { localStorage.setItem(LAST_KEY, String(state.lastSync)); } catch {}
      set('ok');
    } catch (error) { set(navigator.onLine === false ? 'offline' : 'error', message(error)); }
  });

  // Uygulama öne gelince, internet geri gelince ve açıkken dakikada bir: buluttan çek.
  window.addEventListener('online', () => syncNow());
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') syncNow(); });
  setInterval(() => { if (document.visibilityState === 'visible') syncNow(); }, 60_000);

  // Rastgele "nonce": Google'dan gelen kimlik belgesinin yalnızca bu giriş için
  // üretildiğini kanıtlar (başkası eski bir belgeyi tekrar kullanamaz).
  async function makeNonce() {
    const raw = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
    const hashed = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
    return { raw, hashed };
  }

  async function signInWithGoogleToken(idToken, rawNonce) {
    if (!sb) throw Error('Eşitleme yapılandırılmadı.');
    const { data, error } = await sb.auth.signInWithIdToken({ provider: 'google', token: idToken, nonce: rawNonce });
    if (error) throw error;
    return data.user;
  }

  // Oturum açılınca: bu kullanıcıya ait yerel kutuya geç (storage.js) ve eşitle.
  async function attach(id) {
    userId = id || null;
    window.setAyStorageUser?.(userId);
    if (userId) await syncNow(); else set(configured ? 'idle' : 'unconfigured');
  }

  async function currentUser() {
    if (!sb) return null;
    const { data } = await sb.auth.getSession();
    return data.session?.user || null;
  }

  async function signOut() {
    userId = null;
    window.setAyStorageUser?.(null);
    try { await sb?.auth.signOut(); } catch {}
    set(configured ? 'idle' : 'unconfigured');
  }

  // Hesabı ve buluttaki TÜM verileri kalıcı olarak siler (App Store / Google Play şartı).
  // Sunucudaki delete_my_account() fonksiyonu yalnızca isteği yapanın hesabını siler.
  async function deleteAccount() {
    if (!sb || !userId) throw Error('Önce giriş yap.');
    const { error } = await sb.rpc('delete_my_account');
    if (error) throw error;
    const key = `ay-atlasi-v1-user-${userId}`;
    try { localStorage.removeItem(key); localStorage.removeItem(LAST_KEY); } catch {}
    await signOut();
  }

  window.AySync = { configured, state, makeNonce, signInWithGoogleToken, attach, currentUser, syncNow, signOut, deleteAccount };
})();
