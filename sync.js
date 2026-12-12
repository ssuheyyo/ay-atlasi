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
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: AUTH_KEY },
        // Her bulut isteği en çok 25 sn: dönmeyen istek eşitleme turunu sonsuza dek "sürüyor"da bırakmasın (Codex 12 Ara tur 15)
        // Zamanlayıcı başlıklar gelince silinmez: gövdesi takılan yanıt da kesilir (Codex 12 Ara tur 16). Bitmiş isteği iptal etmek zararsızdır.
        global: { fetch: (url, o = {}) => { const c = new AbortController(); setTimeout(() => c.abort(), 25000); o.signal?.addEventListener?.('abort', () => c.abort()); return fetch(url, { ...o, signal: c.signal }); } }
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
  const lanes = new Map(); // kayıt kimliği → o kayda giden son doğrudan yazım (aşağıda ay-data-change)
  // Ağda askıda kalan tek istek bütün eşitlemeyi durdurmasın: doğrudan yazım en çok 20 sn beklenir (bulut yazımı koşulludur;
  // geç inen eski istek daha yeni satırı ezmez). Hata sonrası da kısa süre sonra yeniden denenir (Codex 12 Ara tur 14).
  const capT = (p, ms) => { let t; return Promise.race([p, new Promise((_, no) => { t = setTimeout(() => no(Error('Bağlantı zaman aşımına uğradı.')), ms); })]).finally(() => clearTimeout(t)); };
  // Hata sonrası en çok 3 kısa yeniden deneme (çevrimdışıyken hiç). Hak ve zamanlayıcı hesaba bağlı: başka hesaba geçilince ya da
  // tur başarılı olunca bekleyen deneme iptal edilir, sayaç sıfırlanır (Codex 12 Ara tur 15).
  let retryT = 0, retries = 0, retryUid = null;
  const noRetry = () => { clearTimeout(retryT); retryT = 0; };
  let again = false, lostRuns = 0, runUid = null; // lostRuns: üst üste yazılamayan turlar (sınırsız tekrar olmasın: Codex 11 Ara tur 4)
  let settingsRun = null;     // yalnız ayar birleştirmesi (ayar değişince); tam eşitleme önce onun bitmesini bekler

  function set(status, error = '') {
    state.status = status; state.error = error;
    window.dispatchEvent(new CustomEvent('ay-sync-status', { detail: { ...state } }));
  }
  const toRow = (item, uid) => ({ user_id: uid, id: item.id, kind: item.kind, data: item.data, updated: item.updated || 0, deleted: !!item.deleted });
  const fromRow = row => ({ id: row.id, kind: row.kind, data: row.data, updated: row.updated, deleted: row.deleted });

  const merge = (a, b) => window.AyMerge.of(a, b), noted = kind => window.AyMerge.kinds.includes(kind); // storage.js

  /* Kayıtlar koşullu yazılır: bulutta olmayan satır eklenir, olan satır yalnız bulut beklenen hâldeyse güncellenir.
   * Eskiden düz upsert'tü: ağda geciken eski istek, öbür cihazın sonradan yaptığı silmeyi bulutta ezip kaydı geri getiriyordu
   * (Codex 11 Ara tur 3). Denetim ve yazım veritabanında tek adımdır. ver (tam tur): bu turda okunan sürüm; satır o sürümde
   * durmuyorsa (arada öbür cihaz not yazdı) yazılmaz, yeniden okunup birleşir (Codex tur 4). ver yoksa (doğrudan yazım):
   * buluttaki bu yazımdan eskiyse. Döner: yazılmayan kimlikler; onlar bir sonraki turda buluttan okunur. */
  async function put(rows, ver) {
    const { data, error } = await sb.from('items').upsert(rows, { ignoreDuplicates: true }).select('id');
    if (error) throw error;
    const added = new Set((data || []).map(r => r.id));
    const rest = rows.filter(r => !added.has(r.id)), lost = [];
    if (ver) rest.filter(r => !ver.has(r.id)).forEach(r => lost.push(r.id)); // okunduğunda yoktu, arada eklendi
    const upd = ver ? rest.filter(r => ver.has(r.id)) : rest;
    for (let i = 0; i < upd.length; i += 6) await Promise.all(upd.slice(i, i + 6).map(async r => { // altışar istek birlikte
      const q = sb.from('items').update(r).eq('user_id', r.user_id).eq('id', r.id);
      const { data: u, error: e } = await (ver ? q.eq('updated', ver.get(r.id)) : q.lt('updated', r.updated)).select('id');
      if (e) throw e;
      if (!u?.length) lost.push(r.id);
    }));
    return lost;
  }

  async function allRemoteVersions(uid) {
    const out = [];
    for (let from = 0; ; from += PAGE) {
      const { data, error } = await sb.from('items').select('id,updated,deleted').eq('user_id', uid).order('id').range(from, from + PAGE - 1);
      if (error) throw error;
      out.push(...data);
      if (data.length < PAGE) return out;
    }
  }

  // auto: bir önceki turun istediği tekrar. Dışarıdan istenen eşitleme yeni tekrar hakkıyla başlar (Codex 11 Ara tur 5).
  async function syncNow(auto, depth = 0) {
    if (auto !== true) lostRuns = 0;
    if (!sb) return;
    if (!userId && !(wanted && await reattach())) return;
    while (settingsRun && !running) await settingsRun.catch(() => {}); // aktarım gibi "bulut okundu" bekleyenler yarım turla yetinmesin
    // Süren tur başka hesabınsa (hesap değişti) bu çağrı onun sonucuyla dönmez: o tur bitince bu hesabın kendi turu beklenir (Codex 12 Ara tur 7)
    if (running && runUid !== userId) { const prev = running; await prev.catch(() => {}); return syncNow(auto, depth); }
    if (running) { again = true; return running; }
    const startUid = userId; runUid = userId;
    running = (async () => {
      // Bu tur baştan sona tek hesaba aittir: kutu, satırlar ve sorgular uid'ye sabitlenir.
      // Arada hesap değişirse tur durur; yeni hesap kendi turunu başlatır.
      const uid = userId, box = window.ayStorageFor(uid, true);
      const stop = () => uid !== userId;
      set('syncing');
      try {
        // Yolda olan doğrudan yazımlar önce biter: geciken eski yazım, bu turun yüklediği silmenin üstüne sonradan inmesin (Codex tur 3).
        // Tur sürerken gelen değişiklik doğrudan yazılmaz, turun sonuna bırakılır (again); böylece bu sekmenin yazımları tek sırada.
        await Promise.allSettled([...lanes.values()]);
        const local = await box('export');
        const remote = await capT(allRemoteVersions(uid), 30000);
        if (stop()) return;
        const localMap = new Map(local.items.map(i => [i.id, i]));
        const remoteMap = new Map(remote.map(r => [r.id, r.updated || 0])), ver = new Map(remote.map(r => [r.id, r.updated])); // ver: yazım koşulu için okunan sürüm
        let lostAny = false;
        const remoteDel = new Set(remote.filter(r => r.deleted).map(r => r.id)), daily = kind => window.AyMerge.set.includes(kind);
        const upload = local.items.filter(i => !remoteMap.has(i.id) || (i.updated || 0) > remoteMap.get(i.id));
        const downloadIds = remote.filter(r => !localMap.has(r.id) || (r.updated || 0) > (localMap.get(r.id).updated || 0)).map(r => r.id);

        // Günün kartı iki cihazda ayrı ayrı çekildiyse ilk çekilen kalır; aynı kayda iki cihazda yazılan notların ikisi de korunur.
        // Damgalar rastlantıyla eşit olabilir: her kart içerikten de karşılaştırılır. Öbür cihazın geciken yazımı
        // da yakalansın diye denetim, ilkinden en az on dakika sonra bir kez daha yapılınca biter.
        const seenKey = SAME_KEY + uid; let seen = {}; try { seen = JSON.parse(localStorage.getItem(seenKey) || '{}') || {}; } catch {}
        const same = (s, i) => Array.isArray(s) && s[0] === i.updated ? s : null;
        const equal = local.items.filter(i => i.kind === 'daily_card' && !i.deleted && remoteMap.get(i.id) === i.updated && !same(seen[i.id], i)?.[2]);
        // Bulutta silinmiş kayda yazılan düzenleme de önce karşılaştırılır (storage.js fight): silmeyi görmemişse silme kazanır, not burada saklanır.
        const clash = [...upload.filter(i => !i.deleted && remoteMap.has(i.id) && (noted(i.kind) || (remoteDel.has(i.id) && !daily(i.kind)))), ...equal].map(i => i.id), joined = new Map();
        for (let i = 0; i < clash.length; i += CHUNK) {
          const { data, error } = await sb.from('items').select('id,kind,data,updated,deleted').eq('user_id', uid).in('id', clash.slice(i, i + CHUNK));
          if (stop()) return;
          if (error) throw error;
          const cur = new Map((await box('export')).items.map(x => [x.id, x])); // beklerken yazılan not da sayılsın
          // Sürüm yalnız birleşen kayıt için yenilenir: birleşme yoksa (ör. bulutta arada yapılmış daha yeni silme kazanır) yerel eski hâl,
          // listedeki eski sürüme koşullu gider ve yazılamaz; bir sonraki tur buluttakini indirir (Codex 11 Ara tur 5: silme geri alınıyordu).
          for (const r of data) { const m = merge(cur.get(r.id), fromRow(r)); if (m) { ver.set(r.id, r.updated); joined.set(m.id, m); } }
        }
        equal.forEach(x => { const s = same(seen[x.id], x); seen[x.id] = [x.updated, s ? s[1] : Date.now(), s && Date.now() - s[1] > 6e5 ? 1 : 0]; if (joined.has(x.id)) upload.push(x); });
        upload.forEach((x, i) => { if (joined.has(x.id)) upload[i] = joined.get(x.id); });
        if (joined.size) await box('import', { format: 'ay-atlasi-1', items: [...joined.values()] });
        if (equal.length) try { localStorage.setItem(seenKey, JSON.stringify(seen)); } catch {}

        for (let i = 0; i < upload.length; i += CHUNK) {
          const lost = await put(upload.slice(i, i + CHUNK).map(x => toRow(x, uid)), ver);
          if (stop()) return;
          if (lost.length) lostAny = true; // bulut okunduktan sonra değişti: bir tur daha, okunup birleşir
        }
        const downloaded = [];
        for (let i = 0; i < downloadIds.length; i += CHUNK) {
          const { data, error } = await sb.from('items').select('id,kind,data,updated,deleted').eq('user_id', uid).in('id', downloadIds.slice(i, i + CHUNK));
          if (stop()) return;
          if (error) throw error;
          data.forEach(r => ver.set(r.id, r.updated)); downloaded.push(...data.map(fromRow));
        }
        const now = new Map((await box('export')).items.map(x => [x.id, x])), back = [];
        downloaded.forEach((x, i) => { const m = merge(now.get(x.id), x); if (m) { downloaded[i] = m; back.push(m); } });
        if (downloaded.length) await box('import', { format: 'ay-atlasi-1', items: downloaded });
        if (back.length) {
          const lost = await put(back.map(x => toRow(x, uid)), ver);
          if (stop()) return;
          if (lost.length) lostAny = true;
        }

        // Ayarlar (tema, ad, okuma değerlendirmeleri, favoriler ...): tek satır, ama yol yol birleşir (storage.js mergeSettings).
        const settingsChanged = await syncSettings(uid, box, stop);
        if (settingsChanged === null) return;

        state.lastSync = Date.now();
        try { localStorage.setItem(LAST_KEY, String(state.lastSync)); } catch {}
        if (lostAny) { if (++lostRuns <= 3) again = true; } else lostRuns = 0; // yazılamayan varsa en çok üç tur daha; sonra sıradaki eşitlemede
        set('ok'); retries = 0; noRetry();
        // Buluttan yeni bir şey geldiyse ekranı yeniden çiz (açık sayfa güncellensin).
        if (downloaded.length || joined.size || settingsChanged) window.refreshAyState?.();
        if ([...joined.values(), ...back].some(x => x.joined)) window.toast?.('Bir notu iki cihazda ayrı ayrı yazmışsın; ikisini de korudum ✦');
      } catch (error) {
        if (!stop()) { set(navigator.onLine === false ? 'offline' : 'error', message(error)); if (retryUid !== uid) { noRetry(); retries = 0; retryUid = uid; } if (!retryT && retries < 3 && navigator.onLine !== false) { retries++; retryT = setTimeout(() => { retryT = 0; if (userId === uid) syncNow(true); }, 15000); } }
      }
    })().finally(() => {
      running = null;
      // Tekrar turu bu sözün içinde: "await syncNow()" bekleyen (ör. misafir aktarımı) yarım turda "syncing" görmesin (Codex 11 Ara tur 5).
      // En çok üç tekrar beklenir ve hesap değişmediyse; sonrası bekleyeni bağlamadan ayrıca yürür (Codex tur 6: zincir uzuyor, A'nın sözüne B turu bağlanıyordu).
      if (again) { again = false; if (userId === startUid && depth < 3) return syncNow(true, depth + 1); syncNow(true); }
    });
    return running;
  }

  /* Buluttaki ayar satırı bu cihazdakiyle birleşir; sonuç buluttakinden farklıysa geri yazılır.
   * Birleştirme kutunun o anki hâliyle yapılır: eşitleme sürerken değişen ayar da sayılır. null: hesap değişti, tur durdu. */
  async function syncSettings(uid, box, stop) {
    let changed = false;
    /* Koşullu yazım: satır okuduğumuz hâliyle duruyorsa yazılır (updated aynıysa). Arada başka cihaz yazdıysa yazım olmaz;
     * satır yeniden okunur ve birleşir. Eskiden düz yazılıyordu: iki cihaz da "tamam" derken geç yazan, öbürünün az önce
     * yazdığı ayarı bulutta eziyordu (GPT 17. tur). Damgayı tanımayan eski sürüm hâlâ düz yazar; onun yazdığı da sonraki turda birleşir. */
    for (let round = 0; round < 5; round++) {
      const { data: rs, error: se } = await sb.from('user_settings').select('settings,updated').eq('user_id', uid).maybeSingle();
      if (stop()) return null;
      if (se) throw se;
      const r = await box('merge_settings', { settings: rs?.settings || {}, updated: rs?.updated || 0, empty: !rs });
      changed = changed || r.changed;
      if (!r.differs) return changed;
      // Bulutun zamanından büyük (eski sürüm cihaz da birleşik satırı yeni sayıp indirsin); tam sayı (sütun bigint; GPT).
      const updated = Math.ceil(Math.max(r.updated || 0, (Number(rs?.updated) || 0) + 1, 1));
      const { data, error } = rs
        ? await sb.from('user_settings').update({ settings: r.settings, updated }).eq('user_id', uid).eq('updated', rs.updated).select('updated')
        : await sb.from('user_settings').insert({ user_id: uid, settings: r.settings, updated }).select('updated');
      if (stop()) return null;
      if (error && error.code !== '23505') throw error; // 23505: ilk satırı aynı anda başka cihaz açtı; yeniden oku
      if (!error && data?.length) return changed;
    }
    return changed; // çok yoğun yarış: sıradaki eşitleme yeniden dener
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
      // Önce buluttaki kayıtla karşılaştır: notlar birleşsin; kişi, mektup, rüya düzenlemesi bulutta silinmiş kaydı doğrudan ezip geri getirmesin.
      if (d.type === 'item' && (noted(d.item.kind) || (!d.item.deleted && !window.AyMerge.set.includes(d.item.kind)))) { syncNow(); return; }
      if (d.type === 'item') {
        // Aynı kayda giden doğrudan yazımlar sırayla: hızlı iki dokunuşta (seç, kaldır) ilk istek geç ulaşıp silmeyi ezmesin (Codex tur 2).
        // Sıra gelince kutudaki güncel hâl gönderilir; arada yenisi yazıldıysa eski anlık görüntü gitmez.
        const id = d.item.id, prev = lanes.get(id) || Promise.resolve();
        const job = prev.catch(() => {}).then(async () => {
          if (uid !== userId) return;
          const cur = (await window.ayStorageFor(uid, true)('backup').catch(() => null))?.items?.find(x => x.id === id) || d.item;
          if ((await capT(put([toRow(cur, uid)]), 20000)).length) syncNow(); // bulutta daha yenisi var (öbür cihaz sonradan sildi/düzenledi): inmesi için tam tur
        });
        lanes.set(id, job); job.finally(() => { if (lanes.get(id) === job) lanes.delete(id); }).catch(() => {});
        await job;
      } else if (d.type === 'settings') {
        // Buluttaki satır doğrudan ezilmez: öbür cihazın bu arada yazdığı ayar (ör. bir değerlendirme) kaybolmasın.
        // Art arda değişiklikler sırayla birleştirilir; tam eşitleme sürerken başlamaz (yukarıda), o tur ayarları da kapsar.
        const p = settingsRun = (settingsRun || Promise.resolve()).catch(() => {})
          .then(() => syncSettings(uid, window.ayStorageFor(uid, true), () => uid !== userId)).then(ch => { if (ch) window.refreshAyState?.(); });
        try { await p; } finally { if (settingsRun === p) settingsRun = null; }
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
    try { localStorage.removeItem(key); localStorage.removeItem(LAST_KEY); localStorage.removeItem(SAME_KEY + uid); const tr = `ay_tarot_resume-${uid}`; Object.keys(localStorage).filter(k => k === tr || k.startsWith(tr + '\n') || k.startsWith(key + '\nbozuk\n')).forEach(k => localStorage.removeItem(k)); localStorage.removeItem(`ay_taslak-${uid}`); localStorage.removeItem(`ay-atlasi-cihaz-user-${uid}`); } catch {}
    window.ayDraftForget?.(uid); window.ayTarotForget?.(uid);
    // Telefonda kutunun kalıcı kopyası (Preferences) da beklenerek silinir ve yeniden okunarak denetlenir; silinemezse açılışta
    // geri yüklenip silinen hesabın kayıtları cihazda kalırdı (Codex 11 Ara tur 5; misafir silmesindeki yol, guest-claim.js wipe).
    const cap = window.Capacitor; let warn = '';
    // Telefon deposu yanıt vermezse hesap silme ekranı kilitli kalmasın: temizlik en çok 6 sn beklenir (Codex 12 Ara tur 16).
    // Süre dolarsa hesap WebView'daki listeye "silinecek" diye yazılır (açılışta kalıcı kopya geri yüklenmez) ve kullanıcı uyarılır.
    const native = (async () => { if (cap?.isNativePlatform?.()) {
      const Prefs = cap.registerPlugin('Preferences'), mine = k => k === key || k.startsWith(key + '\n') || k === `ay-atlasi-cihaz-user-${uid}`;
      const left = async () => ((await Prefs.keys()).keys || []).filter(mine);
      let rest = ['?'];
      for (let i = 0; i < 3 && rest.length; i++) { try { await Promise.all((await left()).map(k => Prefs.remove({ key: k }))); rest = await left(); } catch (_) { rest = ['?']; } }
      // Silinemediyse hesap "silinecek" diye işaretlenir; açılışta (storage.js) o kopya geri yüklenmez, yeniden silinir.
      if (rest.length) {
        const G = 'ay-atlasi-silinen-hesaplar'; let L = [];
        // Kalıcı depodaki listede yalnız orada kalmış eski bir işaret olabilir: önce okunur, ezilmez, birleştirilir (Codex 12 Ara tur 8).
        // (WebView'a yazım kalıcı depoya da kopyalandığından okuma ilk yazımdan önce yapılır.)
        // Okuma hata verirse üç kez denenir; yine okunamazsa liste hiç yazılmaz (WebView'a yazım bile kalıcı depodakini ezerdi) ve kullanıcı uyarılır (Codex 12 Ara tur 9).
        let P = null; for (let i = 0; i < 3 && P === null; i++) { try { const v = JSON.parse((await Prefs.get({ key: G })).value || '[]'); if (Array.isArray(v)) P = v; } catch {} /* liste değilse (bozuk biçim) okunamamış sayılır (Codex 12 Ara tur 10) */ }
        if (P === null) warn = 'Hesap silindi ama kayıtların bir kopyası telefonda kaldı. Uygulamayı silip yeniden yüklemek o kopyayı da kaldırır.';
        else try { L = JSON.parse(localStorage.getItem(G) || '[]'); if (!Array.isArray(L)) L = []; L = [...new Set([...P, ...L, uid].filter(u => typeof u === 'string' && u))]; localStorage.setItem(G, JSON.stringify(L)); } catch { L = [...new Set([...P, uid])]; }
        // İşaretin kendisi de kalıcı depoda olmalı (WebView boşalırsa oradan okunur); beklenerek yazılır ve denetlenir (Codex 11 Ara tur 6)
        let kept = false; if (P !== null) try { await Prefs.set({ key: G, value: JSON.stringify(L) }); kept = JSON.parse((await Prefs.get({ key: G })).value || '[]').includes(uid); } catch {}
        if (!kept) warn = 'Hesap silindi ama kayıtların bir kopyası telefonda kaldı. Uygulamayı silip yeniden yüklemek o kopyayı da kaldırır.';
      }
    } })().then(() => true, () => true);
    if (!(await Promise.race([native, new Promise(r => setTimeout(() => r(false), 6000))]))) {
      // Liste değil hesaba özel işaret yazılır: telefon deposundaki liste okunamadan WebView listesi yazılsaydı (kalıcı depoya kopyalanır)
      // oradaki eski silme işaretlerini ezerdi (Codex 12 Ara tur 17). Açılışta storage.js bu işaretleri de okur.
      try { localStorage.setItem('ay-atlasi-silinen-hesap-' + uid, '1'); } catch {}
      warn = 'Hesap silindi ama telefondaki kopyası henüz silinemedi. Uygulamayı kapatıp açınca yeniden denenir; olmazsa uygulamayı silip yeniden yüklemek o kopyayı da kaldırır.';
    }
    await Promise.race([signOut().catch(() => {}), new Promise(r => setTimeout(r, 2000))]); // çıkış da takılırsa en çok 2 sn (toplam bekleme kısa kalsın; Codex 12 Ara tur 17)
    // Ardından sayfa yenilenir; geçici bildirim görünmeden kaybolurdu, bu yüzden kullanıcı onaylayana dek bekleyen uyarı (Codex 12 Ara tur 7)
    if (warn) { try { window.alert(warn); } catch {} }
  }

  window.AySync = { configured, state, get userId() { return userId; }, makeNonce, signInWithGoogleToken, attach, resume, syncNow, signOut, deleteAccount };
})();
