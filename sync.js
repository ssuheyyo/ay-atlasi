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
  const AUTH_KEY = 'sb-ay-atlasi-auth';
  const configured = !!(CFG.supabaseUrl && CFG.supabaseKey && window.supabase?.createClient);
  const sb = configured
    ? window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: AUTH_KEY }
      })
    : null;

  const PAGE = 1000;          // Supabase tek istekte en fazla 1000 satır döndürür.
  const CHUNK = 300;          // Yüklerken / indirirken parça büyüklüğü.
  const LAST_KEY = 'ay-atlasi-last-sync';
  const SAME_KEY = 'ay_kart_esit-';

  const state = { status: configured ? 'idle' : 'unconfigured', error: '', lastSync: Number(localStorage.getItem(LAST_KEY)) || 0 };
  let userId = null;          // Supabase kullanıcı kimliği (uuid)
  let wanted = null;          // Bağlanması gereken hesap; oturum henüz okunamadıysa userId boş kalır.
  let running = null;
  let again = false;

  function set(status, error = '') {
    state.status = status; state.error = error;
    window.dispatchEvent(new CustomEvent('ay-sync-status', { detail: { ...state } }));
  }
  const toRow = (item, uid) => ({ user_id: uid, id: item.id, kind: item.kind, data: item.data, updated: item.updated || 0, deleted: !!item.deleted });
  const fromRow = row => ({ id: row.id, kind: row.kind, data: row.data, updated: row.updated, deleted: row.deleted });

  // Aynı günün iki ayrı çekimi: ilk çekilen kart + iki not. Aynı çekimse null (son yazan kazanır).
  function oneCard(a, b) {
    if (!a || !b || a.deleted || b.deleted || a.kind !== 'daily_card' || b.kind !== 'daily_card') return null;
    const key = x => [Number(x.data.at) || 0, String(x.data.card)], [x, y] = [key(a), key(b)];
    if (x[0] === y[0] && x[1] === y[1]) return null;
    const [first, other] = x[0] < y[0] || (x[0] === y[0] && x[1] < y[1]) ? [a, b] : [b, a];
    const n = first.data.note || '', m = other.data.note || '';
    const has = (x, y) => `\n${x}\n`.includes(`\n${y}\n`); // aynı satırlar iki kez yazılmasın
    const note = !m || has(n, m) ? n : !n || has(m, n) ? m : `${n}\n${m}`;
    return { ...first, data: { ...first.data, ...(note ? { note } : {}) }, updated: Math.max(Date.now() / 1000, (a.updated || 0) + 0.001, (b.updated || 0) + 0.001) };
  }

  async function allRemoteVersions(uid) {
    const out = [];
    for (let from = 0; ; from += PAGE) {
      const { data, error } = await sb.from('items').select('id,updated').eq('user_id', uid).order('id').range(from, from + PAGE - 1);
      if (error) throw error;
      out.push(...data);
      if (data.length < PAGE) return out;
    }
  }

  async function syncNow() {
    if (!sb) return;
    if (!userId && !(wanted && await reattach())) return;
    if (running) { again = true; return running; }
    running = (async () => {
      // Bu tur baştan sona tek hesaba aittir: kutu, satırlar ve sorgular uid'ye sabitlenir.
      // Arada hesap değişirse tur durur; yeni hesap kendi turunu başlatır.
      const uid = userId, box = window.ayStorageFor(uid, true);
      const stop = () => uid !== userId;
      set('syncing');
      try {
        const local = await box('export');
        const remote = await allRemoteVersions(uid);
        if (stop()) return;
        const localMap = new Map(local.items.map(i => [i.id, i]));
        const remoteMap = new Map(remote.map(r => [r.id, r.updated || 0]));
        const upload = local.items.filter(i => !remoteMap.has(i.id) || (i.updated || 0) > remoteMap.get(i.id));
        const downloadIds = remote.filter(r => !localMap.has(r.id) || (r.updated || 0) > (localMap.get(r.id).updated || 0)).map(r => r.id);

        // Günün kartı iki cihazda ayrı ayrı çekildiyse ilk çekilen kalır, iki notun ikisi de korunur.
        // Damgalar rastlantıyla eşit olabilir: her kart içerikten de karşılaştırılır. Öbür cihazın geciken yazımı
        // da yakalansın diye denetim, ilkinden en az on dakika sonra bir kez daha yapılınca biter.
        const seenKey = SAME_KEY + uid; let seen = {}; try { seen = JSON.parse(localStorage.getItem(seenKey) || '{}') || {}; } catch {}
        const same = (s, i) => Array.isArray(s) && s[0] === i.updated ? s : null;
        const equal = local.items.filter(i => i.kind === 'daily_card' && !i.deleted && remoteMap.get(i.id) === i.updated && !same(seen[i.id], i)?.[2]);
        const clash = [...upload.filter(i => i.kind === 'daily_card' && !i.deleted && remoteMap.has(i.id)), ...equal].map(i => i.id), joined = new Map();
        for (let i = 0; i < clash.length; i += CHUNK) {
          const { data, error } = await sb.from('items').select('id,kind,data,updated,deleted').eq('user_id', uid).in('id', clash.slice(i, i + CHUNK));
          if (stop()) return;
          if (error) throw error;
          const cur = new Map((await box('export')).items.map(x => [x.id, x])); // beklerken yazılan not da sayılsın
          for (const r of data) { const m = oneCard(cur.get(r.id), fromRow(r)); if (m) joined.set(m.id, m); }
        }
        equal.forEach(x => { const s = same(seen[x.id], x); seen[x.id] = [x.updated, s ? s[1] : Date.now(), s && Date.now() - s[1] > 6e5 ? 1 : 0]; if (joined.has(x.id)) upload.push(x); });
        upload.forEach((x, i) => { if (joined.has(x.id)) upload[i] = joined.get(x.id); });
        if (joined.size) await box('import', { format: 'ay-atlasi-1', items: [...joined.values()] });
        if (equal.length) try { localStorage.setItem(seenKey, JSON.stringify(seen)); } catch {}

        for (let i = 0; i < upload.length; i += CHUNK) {
          const { error } = await sb.from('items').upsert(upload.slice(i, i + CHUNK).map(x => toRow(x, uid)));
          if (stop()) return;
          if (error) throw error;
        }
        const downloaded = [];
        for (let i = 0; i < downloadIds.length; i += CHUNK) {
          const { data, error } = await sb.from('items').select('id,kind,data,updated,deleted').eq('user_id', uid).in('id', downloadIds.slice(i, i + CHUNK));
          if (stop()) return;
          if (error) throw error;
          downloaded.push(...data.map(fromRow));
        }
        const now = new Map((await box('export')).items.map(x => [x.id, x])), back = [];
        downloaded.forEach((x, i) => { const m = oneCard(now.get(x.id), x); if (m) { downloaded[i] = m; back.push(m); } });
        if (downloaded.length) await box('import', { format: 'ay-atlasi-1', items: downloaded });
        if (back.length) {
          const { error } = await sb.from('items').upsert(back.map(x => toRow(x, uid)));
          if (stop()) return;
          if (error) throw error;
        }

        // Ayarlar (tema, yıldız yoğunluğu, ad ...): tek satır, yine yeni olan kazanır.
        const { data: rs, error: se } = await sb.from('user_settings').select('settings,updated').eq('user_id', uid).maybeSingle();
        if (stop()) return;
        if (se) throw se;
        const localUpdated = local.settingsUpdated || 0;
        let settingsChanged = false;
        if (!rs || localUpdated > (rs.updated || 0)) {
          const { error } = await sb.from('user_settings').upsert({ user_id: uid, settings: local.settings, updated: localUpdated || Date.now() });
          if (stop()) return;
          if (error) throw error;
        } else if ((rs.updated || 0) > localUpdated) {
          await box('replace_settings', rs);
          settingsChanged = true;
        }

        state.lastSync = Date.now();
        try { localStorage.setItem(LAST_KEY, String(state.lastSync)); } catch {}
        set('ok');
        // Buluttan yeni bir şey geldiyse ekranı yeniden çiz (açık sayfa güncellensin).
        if (downloaded.length || joined.size || settingsChanged) window.refreshAyState?.();
      } catch (error) {
        if (!stop()) set(navigator.onLine === false ? 'offline' : 'error', message(error));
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
    const d = event.detail || {}, uid = userId;
    if (!sb || !uid || d.user !== uid) return;
    if (running) { again = true; return; } // süren tur eski hâli gönderebilir; bitince yeniden bak
    try {
      if (d.type === 'item' && d.item.kind === 'daily_card') { syncNow(); return; } // önce buluttaki kartla karşılaştır
      if (d.type === 'item') {
        const { error } = await sb.from('items').upsert(toRow(d.item, uid)); if (error) throw error;
      } else if (d.type === 'settings') {
        const { error } = await sb.from('user_settings').upsert({ user_id: uid, settings: d.settings, updated: d.updated }); if (error) throw error;
      } else if (d.type === 'import') { syncNow(); return; }
      if (uid !== userId) return;
      state.lastSync = Date.now();
      try { localStorage.setItem(LAST_KEY, String(state.lastSync)); } catch {}
      set('ok');
    } catch (error) { if (uid === userId) set(navigator.onLine === false ? 'offline' : 'error', message(error)); }
  });

  // Hesap başka sekmede silindiyse bu sekmede de ekran ve yarım yazılar boşalır.
  window.addEventListener('storage', ev => {
    const uid = window.ayStorageUser?.();
    if (!uid || ev.key !== window.ayStorageKey() || ev.newValue !== null) return;
    document.body.inert = true; window.ayDraftForget?.(uid); window.ayTarotForget?.(uid); location.reload();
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
  // Açılışta: oturum okunur okunmaz bağlan. İnternet yoksa ağ dönünce, uygulama öne gelince ve
  // dakikada bir syncNow aynı yoldan yeniden dener.
  async function resume(id) { wanted = id; window.setAyStorageUser?.(id); await syncNow(); }
  async function reattach() {
    const id = wanted;
    let session = null, failed = null;
    try { const r = await sb.auth.getSession(); session = r.data?.session; failed = r.error; } catch (error) { failed = error; }
    if (wanted !== id) return false;
    if (userId) return true;
    if (session?.user?.id === id) { userId = id; window.setAyStorageUser?.(id); return true; }
    if (!session && failed) set('offline', 'Bağlantı bekleniyor; kayıtların bu cihazda duruyor.');
    else set('error', message('session'));
    return false;
  }

  async function attach(id) {
    wanted = userId = id || null;
    window.setAyStorageUser?.(userId);
    if (userId) { if (running) await running; await syncNow(); } else set(configured ? 'idle' : 'unconfigured');
  }

  async function signOut() {
    const uid = wanted;
    wanted = userId = null;
    window.setAyStorageUser?.(null);
    // Saklı oturum hâlâ bu hesabınsa (başka sekmede başkası girmediyse) beklemeden kaldır;
    // sunucudaki iptal isteği de o hesabın kendi anahtarıyla gider. Diğer cihazlar açık kalır.
    let mine = null;
    try { const s = JSON.parse(localStorage.getItem(AUTH_KEY) || 'null'); if (s && (!uid || s.user?.id === uid)) { mine = s.access_token; localStorage.removeItem(AUTH_KEY); } } catch {}
    try { if (mine) await sb.auth.admin.signOut(mine, 'local'); } catch {}
    set(configured ? 'idle' : 'unconfigured');
  }

  // Hesabı ve buluttaki TÜM verileri kalıcı olarak siler (App Store / Google Play şartı).
  // Sunucudaki delete_my_account() fonksiyonu yalnızca isteği yapanın hesabını siler.
  async function deleteAccount(before) {
    if (!sb || !userId) throw Error('Önce giriş yap.');
    const uid = userId;
    // İstek, ekranda görünen hesabın kendi anahtarıyla gider. Başka sekmede başka hesaba
    // girilmişse silme yapılmaz; yoksa sunucu o hesabı silerdi.
    const { data } = await sb.auth.getSession();
    if (data?.session?.user?.id !== uid || userId !== uid) throw Error('Oturum değişti. Yeniden giriş yap.');
    const { error } = await sb.rpc('delete_my_account').setHeader('Authorization', `Bearer ${data.session.access_token}`);
    if (error) throw error;
    if (userId === uid) userId = null; // süren eşitleme silinen kutuyu yeniden yazmasın
    const key = `ay-atlasi-v1-user-${uid}`;
    try { before?.(); } catch {} // saklı hesap kutudan önce silinir: öbür sekmeler yenilenince bu hesapla açılmasın
    try { localStorage.removeItem(key); localStorage.removeItem(LAST_KEY); localStorage.removeItem(SAME_KEY + uid); const tr = `ay_tarot_resume-${uid}`; Object.keys(localStorage).filter(k => k === tr || k.startsWith(tr + '\n')).forEach(k => localStorage.removeItem(k)); localStorage.removeItem(`ay_taslak-${uid}`); } catch {}
    window.ayDraftForget?.(uid); window.ayTarotForget?.(uid);
    await signOut();
  }

  window.AySync = { configured, state, get userId() { return userId; }, makeNonce, signInWithGoogleToken, attach, resume, syncNow, signOut, deleteAccount };
})();
