/*
 * Ay Atlası — hesap katmanı (hem uygulama hem web sitesi).
 * Uygulamada telefonun Google hesap seçicisi, web sitesinde Google'ın resmi giriş
 * kütüphanesi kullanılır; ikisi de aynı Supabase hesabına ve aynı eşitlemeye bağlanır.
 *
 * Web sitesinde hesap işlerini cloud.js (Firebase) yapıyordu: window.AyCloud adında bir
 * nesne oluşturuyor, features.js de butonlara basılınca o nesnenin fonksiyonlarını
 * çağırıyordu (loginWithGoogle, signOut ...). Uygulamada Firebase yok; aynı nesneyi
 * burada, telefonun kendi Google girişini kullanan @capgo/capacitor-social-login
 * eklentisiyle kuruyoruz. features.js'e dokunmadan çalışmasının sebebi bu "sözleşme"nin
 * (aynı isimli nesne ve fonksiyonlar) korunması.
 *
 * Akış:
 *   1. Butona basılır → features.js → AyCloud.loginWithGoogle()
 *   2. Eklenti Android'de Credential Manager'ı, iOS'te Google Sign-In'i açar
 *      (sistemin kendi hesap seçme ekranı; şifre uygulamaya hiç gelmez).
 *   3. Dönen profil (ad, e-posta, kimlik, fotoğraf) localStorage'a yazılır.
 *   4. window.refreshAyState() ekranı yeniden çizer.
 *
 * Kayıtlar (doğum haritası, okumalar) önce storage.js ile bu cihaza yazılır. Google ile
 * giriş yapılınca Google'ın verdiği kimlik belgesi (ID token) Supabase'e gösterilir,
 * Supabase hesabı açar/tanır ve sync.js kayıtları cihazlar arasında eşitler.
 * Misafir kayıtları hesaba yalnızca kişi onaylarsa eklenir (guest-claim.js).
 */
(() => {
  const CFG = window.AY_AUTH_CONFIG || {};
  const ACCOUNT_KEY = 'ay-atlasi-account';

  // Capacitor, uygulama içinde window.Capacitor nesnesini sayfaya kendisi ekler.
  // Tarayıcıda (önizleme) bu nesne yoktur; o zaman isNative false olur.
  const cap = window.Capacitor;
  const isNative = !!cap?.isNativePlatform?.();
  const platform = cap?.getPlatform?.() || 'web';
  // registerPlugin: yerel (Java/Swift) tarafta kayıtlı eklentiye JavaScript'ten
  // ulaşmamızı sağlayan vekil (proxy) nesneyi döndürür. Paketleyici (bundler)
  // kullanmadığımız için import yerine bunu kullanıyoruz.
  const SocialLogin = isNative ? cap.registerPlugin('SocialLogin') : null;
  const configured = platform === 'ios' ? !!(CFG.googleIosClientId && CFG.googleWebClientId) : !!CFG.googleWebClientId;

  function readAccount() {
    try { return JSON.parse(localStorage.getItem(ACCOUNT_KEY) || 'null'); } catch { return null; }
  }
  function writeAccount(user) {
    try { user ? localStorage.setItem(ACCOUNT_KEY, JSON.stringify(user)) : localStorage.removeItem(ACCOUNT_KEY); } catch {}
  }
  function fail(code) { const error = new Error(code); error.code = code; return error; }

  // Hata kodlarını sitenin diliyle Türkçe mesaja çevirir (toast'ta gösterilir).
  function message(error) {
    const code = error?.code || '';
    const text = String(error?.message || '').toLowerCase();
    if (code === 'ay/not-configured') return 'Google girişi henüz yapılandırılmadı.';
    if (code === 'ay/no-profile') return 'Google hesap bilgisi alınamadı. Tekrar dene.';
    if (code === 'ay/no-sync') return 'Eşitleme için Google ile giriş yapmalısın.';
    if (error?.status === 400 || text.includes('id_token') || text.includes('nonce')) return 'Hesap doğrulanamadı. Tekrar dene.';
    if (text.includes('cancel')) return 'Google penceresi kapatıldı. İstersen yeniden deneyebilirsin.';
    if (text.includes('network')) return 'İnternet bağlantısını kontrol et.';
    if (text.includes('no credential') || text.includes('no account')) return 'Bu cihazda Google hesabı bulunamadı.';
    return 'Google ile giriş yapılamadı. Bir süre sonra tekrar dene.';
  }

  // initialize() bir kez çağrılır; sonucu (Promise) saklanır. Hata olursa sıfırlanır
  // ki bir sonraki denemede yeniden denensin.
  let ready = null;
  function initialize() {
    if (!ready) {
      ready = SocialLogin.initialize({
        google: {
          webClientId: CFG.googleWebClientId,
          iOSClientId: CFG.googleIosClientId,
          iOSServerClientId: CFG.googleWebClientId,
          mode: 'online'
        }
      }).catch(error => { ready = null; throw error; });
    }
    return ready;
  }

  /* ---------------- Web sitesinde Google girişi ----------------
   * Tarayıcıda telefonun hesap seçicisi yok; onun yerine Google'ın resmi "Google ile
   * oturum aç" kütüphanesi (Google Identity Services) kullanılır. O da telefondaki gibi
   * bir kimlik belgesi (ID token) verir; gerisi (Supabase, eşitleme) tamamen aynıdır.
   * Bizim butona basılınca küçük bir pencerede Google'ın resmi butonu çıkar; ona
   * basınca Google'ın hesap seçme penceresi açılır (her tarayıcıda en güvenilir yol).
   */
  let gisLoading = null;
  function loadGis() {
    if (window.google?.accounts?.id) return Promise.resolve();
    if (!gisLoading) {
      gisLoading = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.onload = resolve;
        script.onerror = () => { gisLoading = null; reject(new Error('network')); };
        document.head.appendChild(script);
      });
    }
    return gisLoading;
  }
  function decodeJwt(token) {
    const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(decodeURIComponent(escape(atob(part))));
  }
  function webGoogleCredential(nonce) {
    return new Promise((resolve, reject) => {
      let settled = false;
      const done = (fn, value) => { if (settled) return; settled = true; document.getElementById('gisModal')?.remove(); fn(value); };
      google.accounts.id.initialize({
        client_id: CFG.googleWebClientId,
        nonce: nonce.hashed,
        auto_select: false,
        cancel_on_tap_outside: true,
        callback: response => response?.credential ? done(resolve, response.credential) : done(reject, new Error('cancel'))
      });
      const showButton = () => {
        if (settled || document.getElementById('gisModal')) return;
        const modal = document.createElement('div');
        modal.id = 'gisModal';
        modal.className = 'atlas-overlay';
        modal.innerHTML = `<div class="card pad gis-card"><div class="eyebrow">GOOGLE İLE GİRİŞ</div><h2 class="card-title">Hesabını seç ☽</h2><div id="gisButton"></div><button class="link-btn" data-gis-close>Vazgeç</button></div>`;
        modal.addEventListener('click', event => {
          if (event.target === modal || event.target.closest('[data-gis-close]')) done(reject, new Error('cancel'));
        });
        document.body.appendChild(modal);
        google.accounts.id.renderButton(modal.querySelector('#gisButton'), { theme: 'filled_black', size: 'large', shape: 'pill', text: 'continue_with', locale: 'tr' });
      };
      showButton();
    });
  }
  async function webLogin() {
    const Sync = window.AySync;
    if (!CFG.googleWebClientId) throw fail('ay/not-configured');
    if (!Sync?.configured) throw fail('ay/not-configured');
    await loadGis();
    const nonce = await Sync.makeNonce();
    const idToken = await webGoogleCredential(nonce);
    const claims = decodeJwt(idToken);
    const sbUser = await Sync.signInWithGoogleToken(idToken, nonce.raw);
    cloud.user = { provider: 'google', uid: sbUser.id, sbId: sbUser.id, emailVerified: true, email: claims.email || sbUser.email, displayName: claims.name || claims.given_name || '', photoURL: claims.picture || '' };
    writeAccount(cloud.user);
    await openAccountBox(sbUser.id);
    offerGuest(sbUser.id);
  }

  async function loginWithGoogle() {
    if (!isNative) return webLogin();
    if (!configured) throw fail('ay/not-configured');
    await initialize();
    const Sync = window.AySync;
    // Nonce'un özeti (hash) Google'a gider, belgeye gömülür; düz hâli Supabase'e gider.
    // Supabase ikisini karşılaştırarak belgenin bu girişe ait olduğunu doğrular.
    const nonce = Sync?.configured ? await Sync.makeNonce() : null;
    // Varsayılan BridgeActivity ile scopes verilmez; email ve profile zaten dahil.
    const response = await SocialLogin.login({ provider: 'google', options: nonce ? { nonce: nonce.hashed } : {} });
    const result = response?.result || {};
    const profile = result.profile || {};
    if (!profile.id && !profile.email) throw fail('ay/no-profile');
    let sbId = null;
    if (Sync?.configured) {
      if (!result.idToken) throw fail('ay/no-profile');
      const sbUser = await Sync.signInWithGoogleToken(result.idToken, nonce.raw);
      sbId = sbUser.id;
    }
    cloud.user = {
      provider: 'google',
      uid: sbId || profile.id,
      sbId,
      emailVerified: !!sbId,
      email: profile.email,
      displayName: profile.name || profile.givenName || '',
      photoURL: profile.imageUrl || ''
    };
    writeAccount(cloud.user);
    if (sbId) await openAccountBox(sbId); else window.refreshAyState?.();
    if (sbId) offerGuest(sbId);
  }

  /* Hesabın yerel kutusuna geç ve bulutla eşitle. Misafir kayıtları ya da bu cihazdaki başka
   * hesapların kutuları buraya KATILMAZ; misafir kayıtları için kişiye sorulur (offerGuest). */
  async function openAccountBox(sbId) {
    // Kutu değişip ekran yeniden çizilene dek dokunma kilitli: misafirken açılmış form bu hesaba yazmasın.
    // Bağlantı takılırsa en çok 15 sn beklenir; eşitleme arkada sürer (açılışta da böyledir).
    const body = document.body;
    if (body) body.inert = true;
    try {
      window.setAyStorageUser?.(sbId);
      // Önceki kutunun kayıtları bellekte kalmasın. Çizim eşitlemeden sonra yapılır; yoksa uygulama
      // buluttaki günlük mektubu görmeden yenisini üretip üstüne yazardı.
      if (typeof state !== 'undefined') state.items = [];
      let timer;
      await Promise.race([window.AySync?.attach(sbId), new Promise(r => { timer = setTimeout(r, 15000); })]);
      clearTimeout(timer);
      await window.refreshAyState?.();
    } finally { if (body) body.inert = false; }
  }

  // Misafir kayıtlarını hesaba katma işi (guest-claim.js) + sonucun söylenmesi.
  async function claimGuest(uid) {
    if (!uid || cloud.user?.sbId !== uid) return;
    try {
      const { added, skipped } = await window.AyGuest.claim(uid);
      window.refreshAyState?.();
      toast(`${added} kayıt hesabına eklendi ✦${skipped ? ` ${skipped} kayıt hesabındakiyle çakıştığı için bu cihazda bırakıldı.` : ''}`);
    } catch (error) { toast(error.message || 'Kayıtlar şu an eklenemedi. Misafir kayıtların bu cihazda duruyor.'); }
  }
  // İlk girişte bir kez sorulur; "cihazda kalsın" denirse Hesabım sayfasından sonra da eklenebilir.
  async function offerGuest(uid) {
    if (!window.AyGuest?.claimable().length) return;
    const count = await (window.AyGuest.addable ? window.AyGuest.addable(uid) : window.AyGuest.claimable().length);
    if (!count || cloud.user?.sbId !== uid || window.AyGuest.declined(uid) || window.AySync?.state.status !== 'ok' || document.getElementById('guestModal')) return;
    const modal = document.createElement('div');
    modal.id = 'guestModal';
    modal.className = 'atlas-overlay';
    modal.innerHTML = `<div class="card pad gis-card" role="dialog" aria-modal="true" aria-labelledby="guestTitle"><div class="eyebrow">BU CİHAZDAKİ MİSAFİR KAYITLARI</div><h2 class="card-title" id="guestTitle">Bu kayıtlar senin mi?</h2><p>Bu cihazda giriş yapmadan tutulmuş ${count} kayıt var. Seninse hesabına ekleyebilirsin; değilse cihazda kalır.</p><div class="account-actions" style="justify-content:center"><button class="soft-btn" data-guest="no">Cihazda kalsın</button><button class="primary-btn" data-guest="yes">Benim, hesabıma ekle</button></div></div>`;
    modal.addEventListener('click', event => {
      const answer = event.target.closest('[data-guest]')?.dataset.guest;
      if (!answer) return;
      modal.remove();
      if (answer === 'yes') claimGuest(uid); else window.AyGuest.decline(uid);
    });
    document.body.appendChild(modal);
    modal.querySelector('[data-guest="no"]').focus();
  }

  async function syncNow() {
    const Sync = window.AySync;
    if (!Sync?.configured || !cloud.user?.sbId) throw fail('ay/no-sync');
    await Sync.syncNow();
    if (Sync.state.status !== 'ok') throw new Error(Sync.state.error);
  }

  // Hesaptan çıkarken ekran kilitlenir: bekleme sırasında açık formdan yazılan bir not misafir
  // kutusuna düşmesin. Profil, başka sekme başka hesaba geçtiyse silinmez.
  function leave(uid) {
    document.body.inert = true;
    if (typeof state !== 'undefined') state.items = [];
    document.getElementById('content')?.replaceChildren();
    const swept = Promise.all([window.AyTransitNotes?.clear(), window.AyNotes?.clear()]);
    if (readAccount()?.uid === uid) { writeAccount(null); setGuest(false); try { localStorage.removeItem('ay_zodiac'); } catch {} } // hesabın zodyak seçimi çıkıştan sonra misafire kalmasın; misafirin kendi seçimi ayarlarından geri kurulur (GPT)
    cloud.user = null;
    return swept; // yeniden yüklemeden önce beklenir
  }
  async function signOut() {
    const swept = leave(cloud.user?.uid);
    // Ağdaki çıkış istekleri en çok 6 sn beklenir: yerel oturum zaten kaldırılmıştır; takılan istek ekranı kilitli bırakmasın (Codex 12 Ara tur 10)
    const tick = () => performance.now(), end = tick() + 6000, cap = p => Promise.race([Promise.resolve(p).catch(() => {}), new Promise(r => setTimeout(r, Math.max(0, end - tick())))]); // cihaz saati geri alınsa da süre uzamaz // iki istek için toplam süre (Codex 12 Ara tur 11)
    await cap((async () => { if (isNative && configured) { await initialize(); await SocialLogin.logout({ provider: 'google' }); } })());
    try { if (!isNative) window.google?.accounts?.id?.disableAutoSelect(); } catch {}
    await cap(window.AySync?.signOut());
    await swept;
    // Sayfayı yeniden yüklemek bellekteki her şeyi (açık kayıt, yarım açılım, form) boşaltır;
    // sıradaki kişi önceki hesabın ekranda kalan bilgisini göremez.
    location.reload();
  }

  const cloud = { status: 'ready', user: readAccount(), error: '', emailDeliveryMaintenance: true, message, loginWithGoogle, signOut, syncNow };
  window.AyCloud = cloud;
  // Başka sekmede bu hesaptan çıkılınca bu sekme de kayıtları kapatır (GPT: ikinci sekme okumaları ve hesap adını göstermeye devam ediyordu).
  window.addEventListener('storage', ev => {
    if (ev.key !== ACCOUNT_KEY || ev.newValue !== null || !cloud.user) return;
    let old = null; try { old = JSON.parse(ev.oldValue || 'null'); } catch {}
    if (old?.uid && old.uid !== cloud.user.uid) return;
    document.body.inert = true; location.reload();
  });
  // Açılışta: hesap varsa hemen onun kutusundan oku (ekran doğru verilerle çizilsin),
  // ardından oturumu doğrula ve arka planda eşitle.
  if (cloud.user?.sbId) window.setAyStorageUser?.(cloud.user.sbId);
  (async () => {
    await window.ayStorageReady;
    const restoredUser = readAccount();
    if (!cloud.user && restoredUser) { cloud.user = restoredUser; if (restoredUser.sbId) window.setAyStorageUser?.(restoredUser.sbId); hideGate(); window.refreshAyState?.(); }
    if (!cloud.user?.sbId || !window.AySync?.configured) return;
    const uid = cloud.user.sbId;
    await window.AySync.resume(uid);
    offerGuest(uid);
  })();
  // Eşitleme durumu değişince Hesabım sayfası açıksa yeniden çiz.
  window.addEventListener('ay-sync-status', () => { if (document.querySelector('.account-panel')) window.refreshAyState?.(); });

  /*
   * Hesap sayfası. Sitenin renderAccount'u Firebase'e göre yazılmıştı (şifreli giriş,
   * e-posta doğrulama, bulut eşitleme). Site Ayarlar sayfasında da aynı yöntemi
   * kullanıyor: fonksiyonu yenisiyle değiştirmek. app.js sayfayı çizerken
   * renderAccount'u o an arar, bu yüzden değiştirmemiz yeterli.
   * HTML'de sitenin aynı CSS sınıfları kullanıldı → görünüm birebir aynı.
   */
  // Paneldeki misafir kaydı sayısı, hesaba gerçekten eklenecek olanları sayar (hesapta zaten olanlar düşülür; offerGuest ile aynı sayı, Codex 12 Ara tur 14).
  // Sayım kutuyu okuduğu için ilk çizimde eldeki sayı gösterilir; sonuç farklıysa sayfa yeniden çizilir.
  let addMemo = { key: '', n: 0 };
  function guestCount(uid) {
    const list = window.AyGuest?.claimable() || [], all = list.length;
    if (!all || !window.AyGuest.addable) return all;
    // Anahtar sayıları değil içeriği izler: aynı sayıda farklı kayıt gelince (R1 yerine R2) sayım yenilenir (Codex 12 Ara tur 15)
    const items = (typeof state !== 'undefined' && state.items) || [];
    const key = JSON.stringify([uid, list.map(x => [x.id, x.updated || 0]), items.map(x => [x.id, x.updated || 0, !!x.deleted])]); // JSON: ayraç içeren kimlikler çakışmaz (Codex 12 Ara tur 16)
    if (addMemo.key === key) return addMemo.n;
    if (addMemo.wait !== key) {
      addMemo.wait = key;
      window.AyGuest.addable(uid).then(n => { addMemo = { key, n }; if (cloud.user?.sbId === uid && typeof state !== 'undefined' && state.view === 'account') render(); }).catch(() => {});
    }
    return all;
  }
  renderAccount = function () {
    const user = cloud.user;
    const name = (typeof state !== 'undefined' && state.settings?.display_name?.trim()) || user?.displayName || user?.email?.split('@')[0] || 'yıldız yolcusu'; // Ayarlar'daki hitap adı önce (Ana sayfadaki gibi; Codex 12 Ara tur 14)
    const sync = window.AySync;
    const synced = !!(user?.sbId && sync?.configured);
    const st = sync?.state || {};
    const time = st.lastSync ? new Date(st.lastSync).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : '';
    const syncLine = !synced ? '✦ Kayıtların bu cihazda saklanıyor'
      : st.status === 'syncing' || st.status === 'idle' ? '☾ Kayıtlar eşitleniyor…'
      : st.status === 'error' || st.status === 'offline' ? `Eşitleme bekliyor: ${esc(st.error)}`
      : `✦ Kayıtların hesabınla eşitleniyor${time ? ' · son eşitleme ' + esc(time) : ''}`;
    const body = user
      ? `<div class="card pad account-panel"><div class="eyebrow">GOOGLE HESABI</div><h2>Merhaba, ${esc(name)} ✧</h2><p>${esc(user.email || '')} · Google ile giriş yapıldı</p><p class="account-sync">${syncLine}</p><div class="account-actions">${synced ? '<button class="primary-btn" data-account-action="sync">↻ Şimdi eşitle</button>' : ''}<button class="soft-btn" data-account-action="signout">Çıkış yap</button></div></div>${synced ? `<div class="card pad account-transfer"><h2 class="card-title">Hesabı sil</h2><p>Hesabın ve buluttaki tüm kayıtların kalıcı olarak silinir. Bu işlem geri alınamaz.</p><button class="soft-btn" data-native-action="delete-account">Hesabımı ve verilerimi sil</button></div>` : ''}${synced && guestCount(user.sbId) ? `<div class="card pad account-transfer"><h2 class="card-title">Bu cihazdaki misafir kayıtları</h2><p>Giriş yapmadan tutulmuş ${guestCount(user.sbId)} kayıt var. Yalnızca seninse hesabına ekle.</p><button class="soft-btn" data-native-action="claim-guest">Benim, hesabıma ekle</button></div>` : ''}`
      : `<div class="account-columns"><div class="card pad account-panel"><div class="eyebrow">HESABINLA DEVAM ET</div><h2>Google ile giriş yap ☽</h2><p>Google hesabınla giriş yaparsan doğum haritan ve okumaların telefonun ile bilgisayarın arasında eşitlenir. Giriş yapmadan da her şey bu cihazda saklanır.</p><button class="primary-btn account-google-primary" data-account-action="google-login">✦ Google ile devam et</button></div></div>`;
    return `${header('KİŞİSEL GÖKYÜZÜ', 'Hesabım ♙', 'Google hesabınla giriş yap; haritan ve tarot okumaların tüm cihazlarında seninle kalsın.')}${body}<p class="source-note">Giriş Google tarafından yapılır. Şifren Ay Atlası'na hiç gelmez. Eşitleme için adın, e-posta adresin ve kayıtların yalnızca sana açık, şifreli bağlantıyla erişilen bir veritabanında tutulur.</p><p class="legal-links"><a href="./yardim.html">Yardım</a><a href="./gizlilik.html">Gizlilik Politikası</a><a href="./kosullar.html">Kullanım Koşulları</a><a href="./hesap-silme.html">Hesap silme</a></p>`;
  };

  /* ---------------- Giriş (karşılama) ekranı ----------------
   * Uygulama açılınca, giriş yapılmamışsa ve kullanıcı daha önce "misafir" seçmemişse
   * tam ekran bir karşılama gösterilir. HTML, sitenin ana sayfasındaki kahraman
   * kartının (home-hero) aynısıdır; böylece görünüm sitenin diliyle birebir uyar.
   * "Misafir olarak devam et" seçeneği bilinçli olarak var: App Store kuralları
   * (5.1.1) hesap gerektirmeyen özellikler için girişi zorunlu tutmayı yasaklıyor.
   */
  const GUEST_KEY = 'ay-atlasi-guest';
  function isGuest() { try { return localStorage.getItem(GUEST_KEY) === '1'; } catch { return false; } }
  function setGuest(on) { try { on ? localStorage.setItem(GUEST_KEY, '1') : localStorage.removeItem(GUEST_KEY); } catch {} }

  function gateHtml() {
    return `<div class="ambient-scene" aria-hidden="true"><div class="ambient-image"></div><div class="star-layer"></div></div>
<div class="auth-gate-inner">
  <div class="brand"><div class="brand-icon"><img src="./icon.svg?v=2" alt=""></div><div><div class="brand-title pixel-title">ay<br>atlası</div><div class="brand-caption">TAROT • ASTROLOJİ</div></div></div>
  <div class="home-hero">
    <div class="hero-sky" aria-hidden="true"><span class="hero-moon"></span><span class="hero-orbit orbit-one"></span><span class="hero-orbit orbit-two"></span></div>
    <div class="hero-copy">
      <span class="eyebrow">AY ATLASI / HOŞ GELDİN</span>
      <h1>Gökyüzü bir harita.<br><em>Kartlar bir kapı.</em></h1>
      <p>Google hesabınla giriş yap; doğum haritan ve tarot okumaların seninle kalsın.</p>
      <div class="hero-actions">
        <button class="primary-btn" data-gate="google">✦ Google ile giriş yap</button>
        <button class="soft-btn" data-gate="guest">Misafir olarak devam et</button>
      </div>
      <p class="auth-note">Giriş Google tarafından yapılır; şifren Ay Atlası'na hiç gelmez. Devam ederek <a href="./kosullar.html">Kullanım Koşulları</a>'nı ve <a href="./gizlilik.html">Gizlilik Politikası</a>'nı kabul etmiş olursun.</p>
    </div>
    <div class="hero-cards" aria-hidden="true"><img class="hero-card hero-card-one" src="./tarot-art/17_Star.jpg" alt=""><img class="hero-card hero-card-two" src="./tarot-art/18_Moon.jpg" alt=""><img class="hero-card hero-card-three" src="./tarot-art/19_Sun.jpg" alt=""></div>
  </div>
</div>`;
  }

  function hideGate() { document.getElementById('authGate')?.remove(); }
  function showGate() {
    if (document.getElementById('authGate')) return;
    const gate = document.createElement('div');
    gate.id = 'authGate';
    gate.className = 'auth-gate';
    gate.setAttribute('role', 'dialog');
    gate.setAttribute('aria-label', 'Ay Atlası giriş');
    gate.setAttribute('aria-modal', 'true');
    gate.innerHTML = gateHtml();
    // Olay devri (event delegation): tek dinleyici, data-gate özniteliğine bakar.
    gate.addEventListener('click', async event => {
      const button = event.target.closest('[data-gate]');
      if (!button) return;
      if (button.dataset.gate === 'guest') { setGuest(true); hideGate(); return; }
      button.disabled = true;
      try {
        await loginWithGoogle();
        hideGate();
        toast('Google hesabınla giriş yapıldı ✦');
      } catch (error) {
        toast(message(error));
      } finally {
        button.disabled = false;
      }
    });
    document.body.appendChild(gate);
    // İlk tuşa basmadan odak pencerenin içinde ve görünür: misafir düğmesi (Enter ile seçilir). Tab/Shift+Tab içeride döner (a11y.js).
    setTimeout(() => { if (gate.isConnected && !gate.contains(document.activeElement)) gate.querySelector('[data-gate="guest"]')?.focus({ preventScroll: true, focusVisible: true }); }, 0);
  }

  /* ---------------- Hesap silme ve yedek indirme ----------------
   * Yakalama (capture) aşamasında dinliyoruz: tıklama, sitenin kendi dinleyicilerinden
   * önce buraya gelir. Böylece sitenin kodunu değiştirmeden uygulamaya özel davranış
   * ekleyebiliyoruz.
   */
  const settledBackups = []; // telefonda paylaşımı sonuçlanmış eski yedeklerin geçici klasörleri (süren paylaşımın dosyası silinmez)
  document.addEventListener('click', async event => {
    if (event.target.closest('[data-native-action="claim-guest"]')) { claimGuest(cloud.user?.sbId); return; }
    const del = event.target.closest('[data-native-action="delete-account"]');
    if (del) {
      if (!confirm('Hesabın ve buluttaki tüm kayıtların kalıcı olarak silinecek. Bu işlem geri alınamaz. Devam edilsin mi?')) return;
      del.disabled = true;
      try {
        const uid = cloud.user?.uid;
        document.body.inert = true;
        let swept;
        await window.AySync.deleteAccount(() => { swept = leave(uid); });
        // Hesap silindi: Google çıkışı takılsa da en çok 6 sn beklenir, ekran kilitli kalmaz (Codex 12 Ara tur 14)
        // Yerel temizlik (telefon deposu) de aynı süre içinde beklenir: depo yanıt vermese de ekran yenilenir (Codex 12 Ara tur 15)
        await Promise.race([Promise.all([(async () => { if (isNative && configured) { await initialize(); await SocialLogin.logout({ provider: 'google' }); } })().catch(() => {}), Promise.resolve(swept).catch(() => {})]), new Promise(r => setTimeout(r, 6000))]);
        location.reload();
      } catch (error) { toast('Hesap silinemedi. İnternet bağlantını kontrol edip tekrar dene.'); document.body.inert = false; del.disabled = false; }
      return;
    }
    // Uygulamada tarayıcı indirmesi (a.download) çalışmaz. Yedek dosyasını önce
    // telefonun geçici klasörüne yazıp sistemin paylaş menüsünü açıyoruz: kullanıcı
    // Dosyalar'a, Drive'a, WhatsApp'a ... kaydedebilir.
    if (isNative && event.target.closest('#exportBtn')) {
      event.preventDefault(); event.stopImmediatePropagation();
      const box = window.AyBackupKey?.();
      const who = cloud.user?.uid || ''; // çıkış başladıysa (kutu henüz değişmeden) de paylaşım durur (Codex 4. tur) // dışa aktarım başlarken hangi kutuysa tarih ona yazılır (Codex 2. tur: anahtarsız çağrı hiç yazmıyordu)
      try {
        const Filesystem = cap.registerPlugin('Filesystem'), Share = cap.registerPlugin('Share');
        const data = await window.localApi('backup'); // mektupsuz yedek (storage.js)
        const name = `ay-atlasi-yedek-${typeof today === 'function' ? today() : new Date().toISOString().slice(0, 10)}.json`; // yerel gün (gece yarısından sonra dünün adı çıkmasın)
        // Her yedek kendi alt klasörüne yazılır: aynı gün iki hesabın yedeği aynı dosyaya (aynı paylaşım adresine) düşüp
        // öncekinin alıcısına sonrakini göstermesin; kişinin gördüğü dosya adı aynı kalır (Codex 11 Ara). Bir önceki geçici kopya silinir.
        const dir = `yedek-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
        for (const old of settledBackups.splice(0)) try { await Filesystem.rmdir({ path: old, directory: 'CACHE', recursive: true }); } catch {}
        const { uri } = await Filesystem.writeFile({ path: `${dir}/${name}`, data: JSON.stringify(data, null, 2), directory: 'CACHE', encoding: 'utf8', recursive: true });
        try {
          if ((window.AyBackupKey && window.AyBackupKey() !== box) || (cloud.user?.uid || '') !== who || document.body.inert) return; // arada hesap/kutu değiştiyse öbür kutunun yedeği paylaşılmaz (Codex 3. tur)
          const r = await Share.share({ title: 'Ay Atlası yedeği', files: [uri], dialogTitle: 'Yedeği kaydet' });
          // Android, uygulama arka plana alındıktan sonra kapatılan menüyü başarı diye, hedefi boş döndürebiliyor: hedef yoksa tarih yazılmaz (Codex 3. tur şüphesi; cihazda doğrulanmadı)
          if (platform === 'android' && !r?.activityType) return;
          window.AyBackupMark?.(box); // paylaş menüsü iptal edilmediyse (iptal hata olarak gelir) son yedek tarihi yazılır
        } finally { settledBackups.push(dir); } // paylaşım sonuçlandı (ya da hiç açılmadı): bu dosya bir sonraki yedekte silinebilir
      } catch (error) { if (!String(error?.message || '').toLowerCase().includes('cancel')) toast('Yedek oluşturulamadı.'); }
    }
  }, true);

  /* ---------------- Açılır menü ----------------
   * Telefonda üstteki uzun kategori şeridi yerine "☰ Menü" butonu. Menü öğeleri
   * sitenin kendi renderNav() fonksiyonundan gelir; biz sadece aç/kapa ekliyoruz.
   */
  const brand = document.querySelector('.sidebar .brand');
  if (brand && !document.getElementById('menuToggle')) {
    const toggle = document.createElement('button');
    toggle.id = 'menuToggle';
    toggle.className = 'nav-item menu-toggle';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', 'nav');
    toggle.innerHTML = `<span class="nav-glyph">☰</span><span>Menü</span>`;
    brand.after(toggle);
    const setOpen = open => {
      document.body.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', String(open));
    };
    toggle.addEventListener('click', event => { event.stopPropagation(); setOpen(!document.body.classList.contains('menu-open')); });
    // Bir menü öğesine basınca ya da menü dışına dokununca kapanır.
    document.addEventListener('click', event => {
      if (!document.body.classList.contains('menu-open')) return;
      if (event.target.closest('#nav [data-nav]') || !event.target.closest('#nav')) setOpen(false);
    });
  }
  /* ---------------- Alt sekme çubuğu (telefon) ----------------
   * On bir bölüm beş ana sekmede toplanır (ChatGPT ile konuştuğumuz plan):
   *   Bugün · Tarot · Gökyüzü · Atlasım · Günlük
   * Bir sekmenin birden fazla bölümü varsa (ör. Tarot + Kart Atlası) sayfanın üstünde
   * küçük alt sekmeler çıkar. Hesabım ve Ayarlar ☰ Menü'de kalır; menüde her bölüm hâlâ var.
   * Butonlar data-nav özniteliği taşıdığı için sitenin kendi tıklama kodu (navigate)
   * onları zaten tanır; biz yalnızca hangi sekmenin seçili olduğunu işaretliyoruz.
   * Görünüm style.css'teki .nav-item / .nav-glyph sınıflarından gelir.
   */
  const TABS = [
    { id: 'home', icon: '✦', label: 'Bugün', views: [['home', 'Bugün'], ['horoscope', 'Burç yorumları']] },
    { id: 'tarot', icon: '◈', label: 'Tarot', views: [['tarot', 'Açılım'], ['library', 'Kart Atlası'], ['symbols', 'Sembol Atlası'], ['academy', 'Astroloji Atlası']] },
    { id: 'sky', icon: '☽', label: 'Gökyüzü', views: [['sky', 'Gezegenler'], ['lunar', 'Ay takvimi'], ['events', 'Gök olayları'], ['calculator', 'Astro hesaplar']] },
    { id: 'natal', icon: '✷', label: 'Atlasım', views: [['natal', 'Doğum haritası'], ['timeatlas', 'Zaman Atlası'], ['relations', 'İlişkilerim'], ['numbers', 'Sayılar']] },
    { id: 'readings', icon: '▤', label: 'Günlük', views: [['calendar', 'Takvimim'], ['readings', 'Okumalar'], ['moonbook', 'Ay Defteri'], ['constellation', 'Takımyıldızım'], ['futureletter', 'Kendime Mektup'], ['dreams', 'Düş Defteri']] }
  ];
  const tabOf = view => TABS.find(t => t.views.some(([v]) => v === view));
  const tabbar = document.createElement('nav');
  tabbar.id = 'tabbar';
  tabbar.className = 'tabbar';
  tabbar.setAttribute('aria-label', 'Ana bölümler');
  tabbar.innerHTML = TABS.map(t => `<button class="nav-item tab-item" data-nav="${t.id}" data-tab="${t.id}"><span class="nav-glyph">${t.icon}</span><span>${t.label}</span></button>`).join('');
  document.body.appendChild(tabbar);

  function decorate() {
    const view = typeof state !== 'undefined' ? state.view : 'home';
    const tab = tabOf(view);
    tabbar.querySelectorAll('[data-tab]').forEach(b => {
      const on = b.dataset.tab === tab?.id;
      b.classList.toggle('active', on);
      b.setAttribute('aria-current', on ? 'page' : 'false');
    });
    const inner = document.querySelector('#content .content-inner');
    if (inner && tab && tab.views.length > 1 && !inner.querySelector('.sub-tabs')) {
      const row = document.createElement('div');
      row.className = 'sub-tabs atlas-filters';
      row.innerHTML = tab.views.map(([v, label]) => `<button class="soft-btn ${v === view ? 'active' : ''}" data-nav="${v}">${label}</button>`).join('');
      inner.prepend(row);
    }
  }
  if (typeof render === 'function') {
    const baseRender = render;
    // eslint-disable-next-line no-global-assign
    render = function () { const out = baseRender.apply(this, arguments); decorate(); return out; };
  }

  // Uygulama arka plana geçince yıldız animasyonlarını durdur (pil ve ısı için).
  document.addEventListener('visibilitychange', () => document.body.classList.toggle('app-hidden', document.hidden));

  // features.js sonunda init() çağrılıyor ve ilk çizim bu dosya yüklenmeden olabilir.
  // Yeni renderAccount'un kullanılması için bir kez yeniden çiziyoruz.
  window.refreshAyState?.();
  if (!cloud.user && !isGuest()) showGate();
})();
