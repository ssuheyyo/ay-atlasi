/*
 * Ay Atlası — iki kez yaşanan doğum saati.
 * Saatler geri alınırken bir saat iki kez yaşanır (ör. İstanbul, 8 Kasım 2015, 03:30). Hangisi olduğu
 * Yükselen'i ve evleri değiştirir; bu yüzden uygulama sessizce seçmez, sorar. Cevap kayıtta `fold`
 * alanında durur: 0 = ilk yaşanan, 1 = ikinci yaşanan. Alan yoksa eski kayıt eskisi gibi hesaplanır.
 */
(() => {
  const both = d => { try { return d && !d.unknownTime && d.date && d.time ? birthMoments(d.date, d.time, d.timezone) : []; } catch (_) { return []; } };
  const offset = (d, t) => { const m = Math.round(timezoneOffsetMs(t, d.timezone) / 6e4), a = Math.abs(m); return `UTC${m < 0 ? '−' : '+'}${Math.floor(a / 60)}${a % 60 ? ':' + String(a % 60).padStart(2, '0') : ''}`; };
  const labels = d => both(d).map((t, i) => `${i ? 'İkinci' : 'İlk'} ${esc(d.time)} (${offset(d, t)})`);
  const WHY = 'O gün saatler geri alındı ve bu saat iki kez yaşandı. Seçimin Yükselen\'i ve evleri değiştirebilir.';

  // Gerekirse sorar; vazgeçilirse null döner ve kayıt yapılmaz.
  function ask(data, old) {
    const out = { ...data }; delete out.fold;
    if (both(out).length < 2) return Promise.resolve(out);
    const same = old && ['date', 'time', 'timezone'].every(k => old[k] === out[k]);
    if (same && (old.fold === 0 || old.fold === 1)) return Promise.resolve({ ...out, fold: old.fold });
    return new Promise(resolve => {
      const modal = document.createElement('div'), L = labels(out);
      modal.className = 'atlas-overlay';
      modal.innerHTML = `<div class="card pad gis-card" role="dialog" aria-modal="true" aria-labelledby="foldTitle"><div class="eyebrow">DOĞUM SAATİ</div><h2 class="card-title" id="foldTitle">Hangi ${esc(out.time)}?</h2><p>${WHY}</p><button class="primary-btn" data-fold-pick="0">${L[0]}</button><button class="soft-btn" data-fold-pick="1">${L[1]}</button><button class="link-btn" data-fold-pick="">Vazgeç</button></div>`;
      const back = document.activeElement; // kapanınca klavye odağı pencereyi açan düğmeye döner (Codex 11 Ara tur 6)
      const done = v => { modal.remove(); document.removeEventListener('keydown', esckey); resolve(v === '' ? null : { ...out, fold: +v }); setTimeout(() => { const f = document.activeElement; if (back?.isConnected && (!f || f === document.body)) back.focus({ preventScroll: true }); }, 0); };
      const esckey = ev => { if (ev.key === 'Escape') done(''); };
      // Hesap değişirse pencere vazgeçilmiş sayılır: seçim yeni hesabın kutusuna yazılmasın (Codex 12 Ara tur 17)
      window.addEventListener('ay-account-change', () => { if (modal.isConnected) done(''); }, { once: true });
      modal.addEventListener('click', ev => { const b = ev.target.closest('[data-fold-pick]'); if (b) done(b.dataset.foldPick); });
      document.addEventListener('keydown', esckey);
      document.body.appendChild(modal);
      modal.querySelector('[data-fold-pick="0"]').focus();
    });
  }
  // Kayıtlı haritanın altında: hangisinin kullanıldığını söyler, değiştirmeye izin verir.
  function banner(item) {
    const d = item?.data, m = both(d);
    if (m.length < 2) return '';
    const used = +localBirthToUTC(d.date, d.time, d.timezone, d.fold), L = labels(d), set = d.fold === 0 || d.fold === 1;
    return `<div class="card pad fold-note"><div class="eyebrow">DOĞUM SAATİ</div><p>${WHY} ${set ? '' : 'Henüz seçmedin; şu an işaretli olan kullanılıyor.'}</p><div class="atlas-filters">${m.map((t, i) => `<button class="mini-btn ${+t === used ? 'active' : ''}" aria-pressed="${+t === used}" data-fold-set="${i}" data-fold-item="${esc(item.id)}">${L[i]}</button>`).join('')}</div></div>`;
  }
  document.addEventListener('click', async ev => {
    const b = ev.target.closest('[data-fold-set]'); if (!b) return;
    const item = state.items.find(x => x.id === b.dataset.foldItem && !x.deleted);
    if (!item) return;
    // Seçim, ekranda görülen profile göre yapılır: profil bu arada başka sekmede/cihazda değiştiyse (tarih, saat, ad) eski hâli geri yazılmaz (Codex 12 Ara tur 13).
    let saved;
    try { ({ item: saved } = await api('item', { kind: item.kind, data: { ...item.data, fold: +b.dataset.foldSet }, id: item.id, was: item.updated || 1e-9 })); } // 0 olamaz: 0 "ekranda kayıt yok" sayılır ve başka yerde silinen profil geri gelirdi (Codex 12 Ara tur 14)
    catch (error) { if (error.stale || error.gone) { await init(); toast('Doğum bilgilerin başka bir yerde değişmiş; güncel hâli gösteriliyor. Seçimi yeniden yapabilirsin.'); } else toast(error.message); return; }
    const i = state.items.findIndex(x => x.id === saved.id); if (i < 0) state.items.push(saved); else state.items[i] = saved; render();
    toast('Doğum saati seçimin kaydedildi ✷');
  });
  const base = renderNatal;
  renderNatal = function () {
    const html = base.apply(this, arguments), note = banner(profileItem());
    return note ? html.replace(/(<div class="card pad birth-form-card">)/, () => note + '<div class="card pad birth-form-card">') : html;
  };
  window.AyFold = { ask, banner };
})();
