/*
 * Ay Atlası — misafir kayıtlarını hesaba katma.
 * Misafirken yazılanlar hiçbir hesaba kendiliğinden gitmez: kişi "Bu kayıtlar benim" derse gider.
 * Alınan her kaydın kimliği, alan hesapla birlikte not edilir; başka hesaba bir daha önerilmez.
 * Hesapta zaten bulunan bir kaydın üstüne yazılmaz ve misafir kopyası cihazdan silinmez.
 */
(() => {
  const CLAIMS = 'ay-atlasi-guest-claims', OLD_FLAG = 'ay-atlasi-guest-merged-', NO = 'ay-atlasi-guest-declined-';
  const json = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (_) { return null; } };
  const guest = () => (window.peekAyGuestData?.()?.items || []).filter(x => x && !x.deleted && x.kind !== 'sky_letter'); // günlük mektubu uygulama kendisi üretir

  function owners() {
    const map = Object.assign(Object.create(null), json(CLAIMS) || {});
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

  // Önce bulut okunur; hesapta ne olduğu bilinmeden hiçbir şey eklenmez.
  async function claim(uid) {
    const Sync = window.AySync;
    if (!uid || Sync.userId !== uid) throw Error('Hesap değişti.');
    await Sync.syncNow();
    if (Sync.userId !== uid || Sync.state.status !== 'ok') throw Error('Aktarım için internet bağlantısı gerekiyor.');
    const box = window.ayStorageFor(uid), mine = (await box('export')).items;
    const ids = new Set(mine.map(x => x.id)), alive = mine.filter(x => !x.deleted);
    const hasProfile = alive.some(x => x.kind === 'birth_profile');
    const days = new Set(alive.filter(x => x.kind === 'daily_card').map(x => x.data?.date));
    const all = claimable();
    const add = all.filter(x => !ids.has(x.id) && !(x.kind === 'birth_profile' && hasProfile) && !(x.kind === 'daily_card' && days.has(x.data?.date)));
    if (add.length) {
      await box('import', { format: 'ay-atlasi-1', items: add });
      const map = owners(); add.forEach(x => { map[x.id] = uid; });
      localStorage.setItem(CLAIMS, JSON.stringify(map));
    }
    return { added: add.length, skipped: all.length - add.length };
  }
  /* Ortak cihaz için: misafirken tutulan her şey (kayıtlar, ayarlar, taslaklar, yarım açılım) bu cihazdan silinir.
   * Hesapların kutularına ve buluta dokunulmaz. Misafir seçimi (giriş ekranı bir daha sorulmasın) kalır. */
  const GUEST_KEYS = ['ay-atlasi-v1', 'lunara-defter-v1', 'ay_taslak-misafir', 'ay_tarot_resume', 'ay-atlasi-cihaz', CLAIMS];
  const guestKey = k => GUEST_KEYS.includes(k) || k.startsWith(OLD_FLAG) || k === 'ay_tarot_resume-misafir' || k.startsWith('ay_tarot_resume-misafir\n');
  function guestKeys() { const out = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && guestKey(k)) out.push(k); } } catch (_) {} return out; }
  const PLAIN = ['theme', 'motion', 'star_density', 'onboarded', 'onboard_resume', 'zodiac', 'house_system', 'rulership'];
  function hasData() {
    const g = window.peekAyGuestData?.() || {};
    return (g.items || []).some(x => x && !x.deleted && x.kind !== 'sky_letter') || Object.keys(g.settings || {}).some(k => !PLAIN.includes(k) && g.settings[k] !== false && g.settings[k] !== '')
      || guestKeys().some(k => k.startsWith('ay_taslak') || k.startsWith('ay_tarot_resume'));
  }
  const SIGNAL = 'ay_misafir_silindi';
  async function wipe() {
    await window.ayStorageReady; // telefonun kalıcı deposundan geri yükleme bitmiş olsun
    const here = !window.ayStorageUser?.(); // ekranda misafir kutusu açık mı
    if (here) await window.AyNotes?.clear(); // misafirin planlanmış ve gelmiş kişisel bildirimleri de gitsin
    const keys = guestKeys(); if (here) keys.push('ay_zodiac'); // misafirin zodyak seçimi (hesap açıkken o hesabındır)
    keys.forEach(k => { try { localStorage.removeItem(k); } catch (_) {} });
    // Uygulamada kayıtların kalıcı kopyası da beklenerek silinir; yoksa açılışta geri yüklenirdi.
    const cap = window.Capacitor;
    if (cap?.isNativePlatform?.()) {
      const Prefs = cap.registerPlugin('Preferences'), once = async () => { const { keys: saved } = await Prefs.keys(); await Promise.all(saved.filter(guestKey).map(key => Prefs.remove({ key }))); };
      try { await once(); } catch (_) { try { await once(); } catch (_) { alert('Kayıtların bir kopyası telefonun deposundan silinemedi. Uygulamayı yeniden açıp yine sil.'); } }
    }
    try { localStorage.setItem(SIGNAL, String(Date.now())); localStorage.removeItem(SIGNAL); } catch (_) {} // öbür sekmeler
    return here;
  }
  // Başka sekmede silindiyse ve bu sekme misafirdeyse yenilenir: açık form ya da yarım açılım silineni geri yazmasın.
  window.addEventListener('storage', ev => { if (ev.key === SIGNAL && ev.newValue && !window.ayStorageUser?.()) { document.body.inert = true; location.reload(); } });
  document.addEventListener('click', async event => {
    const b = event.target.closest('#guestWipeBtn'); if (!b) return;
    const here = !window.ayStorageUser?.();
    const text = here
      ? 'Bu cihazda misafirken tuttuğun bütün kayıtlar, ayarlar ve kaydedilmemiş taslaklar kalıcı olarak silinecek. Saklamak istiyorsan önce yedeği indir. Silinsin mi?'
      : 'Bu cihazda misafirken tutulmuş kayıtlar ve taslaklar kalıcı olarak silinecek. Hesabındaki kayıtlar etkilenmez. Misafir kayıtları seninse önce Hesabım\'dan hesabına ekleyebilirsin. Silinsin mi?';
    if (!confirm(text)) return;
    b.disabled = true;
    try {
      // Ekran misafirdeyse sayfa yenilenir: bellekte, açık formda ya da yarım açılımda hiçbir şey kalmaz.
      if (await wipe()) { document.body.inert = true; location.reload(); return; }
      window.refreshAyState?.(); toast('Bu cihazdaki misafir verileri silindi.');
    } catch (error) { b.disabled = false; toast(error.message || 'Silinemedi.'); }
  });
  window.AyGuest = { claimable, settle, claim, hasData, wipe, declined: uid => localStorage.getItem(NO + uid) === '1', decline: uid => localStorage.setItem(NO + uid, '1') };
})();
