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
  window.AyGuest = { claimable, settle, claim, declined: uid => localStorage.getItem(NO + uid) === '1', decline: uid => localStorage.setItem(NO + uid, '1') };
})();
