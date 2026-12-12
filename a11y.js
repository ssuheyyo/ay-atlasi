/*
 * Ay Atlası — erişilebilirlik turu (ChatGPT listesi U26, U29, U30, U31, U35).
 *   • Esc: açık pencereyi (kart ayrıntısı, arama, paylaş, Google girişi) kapatır.
 *   • Pencere açılınca odak içine gelir; kapanınca önceki öğeye döner.
 *   • Bildirimler (toast) ekran okuyuculara "canlı bölge" olarak duyurulur.
 *   • Sembol düğmelerine okunabilir etiketler (ruh hâli, sekmeler) eklenir.
 * Dokunma alanları ve hareket azaltma native.css'te.
 */
(() => {
  const focusStack = []; // iç içe pencerelerde her biri kapanınca odak onu açan yere döner
  const toast = document.querySelector('.toast, #toast');
  if (toast) { toast.setAttribute('role', 'status'); toast.setAttribute('aria-live', 'polite'); }
  let lastHit = null; // [seçici, sıra, an]: son tıklanan/Enter'lanan düğme (id ya da ilk data-* özniteliği)
  document.addEventListener('click', ev => {
    const t = ev.target.closest?.('button, a[href], [tabindex]'); if (!t || t.closest('.atlas-overlay')) return;
    const d = [...t.attributes].find(x => x.name.startsWith('data-')), sel = t.id ? '#' + CSS.escape(t.id) : d ? `${t.tagName.toLowerCase()}[${d.name}="${CSS.escape(d.value)}"]` : null;
    lastHit = sel ? [sel, [...document.querySelectorAll(sel)].indexOf(t), performance.now()] : null;
    // Basınca kendini kilitleyen düğme (görsel hazırlanıyor, Google girişi) penceresini sonra açar: araya başka tıklama girse de dönüş hedefi odur (Codex 12 Ara tur 8)
    // Kilit kalkınca (iş pencere açmadan bittiyse) en çok 1 sn daha geçerli; sonra unutulur (Codex 12 Ara tur 9: bayat hedef)
    const hit = lastHit, busy = () => t.disabled || t.getAttribute('aria-busy') === 'true';
    if (hit) setTimeout(() => { if (!busy()) return; const pin = pinned = [...hit]; const w = setInterval(() => { if (pinned !== pin) return clearInterval(w); if (!busy() || !t.isConnected) { clearInterval(w); setTimeout(() => { if (pinned === pin) pinned = null; }, 1000); } }, 150); }, 0);
  }, true);
  let pinned = null;
  document.addEventListener('keydown', ev => { if (ev.key !== 'Enter' && ev.key !== ' ') lastHit = null; }, true); // kilitli düğmenin hedefi (pinned) tuşla silinmez: kilit kalkınca kendiliğinden düşer (Codex 12 Ara tur 10: beklerken Tab) // kısayolla açılan pencere (ör. '/') son tıklanan düğmeye dönmez
  const obs = new MutationObserver(muts => {
    for (const m of muts) for (const n of m.addedNodes) {
      if (!(n instanceof HTMLElement)) continue;
      const modal = n.matches?.('.atlas-overlay') ? n : n.querySelector?.('.atlas-overlay');
      if (modal) {
        const a = document.activeElement, key = a?.dataset?.neden, same = key ? `[data-neden="${CSS.escape(key)}"]` : '';
        // Pencereyi açan düğme açılışla birlikte yeniden çizildiyse (Kart Atlası: kart düğmesi silinir, odak body'ye düşer) son basılan düğmenin kimliği kullanılır; kapanınca yenisine dönülür.
        // Pencere kendi düğmesini gözlemciden önce odakladıysa (çift doğum saati penceresi) o düğme dönüş hedefi sayılmaz (Codex 11 Ara tur 6)
        // Görsel paylaşımı, Google girişi gibi pencereler hazırlanıp birkaç yüz ms sonra açılır: son basılan düğme 3 sn boyunca dönüş hedefi (Codex 12 Ara tur 7; önce 500 ms)
        const lost = !a || a === document.body || !a.isConnected || modal.contains(a), pin = pinned && performance.now() - pinned[2] < 15000 ? pinned : null;
        if (lost) pinned = null;
        if (lost && pin) focusStack.push([null, pin[0], pin[1]]);
        else if (lost && lastHit && performance.now() - lastHit[2] < 3000) focusStack.push([null, lastHit[0], lastHit[1]]);
        else if (a && modal.contains(a)) focusStack.push([null, '', -1]); // pencereyi açan yer bilinmiyor: pencere kendi geri dönüşünü yapar
        else focusStack.push([a, same, same ? [...document.querySelectorAll(same)].indexOf(a) : -1]); // yeniden çizilirse aynı yerdeki aynı sonuç bulunur
        if (!modal.querySelector('[role="dialog"]')) { modal.setAttribute('role', modal.getAttribute('role') || 'dialog'); modal.setAttribute('aria-modal', 'true'); } // iç katman zaten etiketli pencereyse dışa adsız ikinci pencere eklenmez
        setTimeout(() => modal.querySelector('input, button, [tabindex]')?.focus({ preventScroll: true }), 40);
      }
    }
    for (const m of muts) for (const n of m.removedNodes) if (n instanceof HTMLElement && (n.matches?.('.atlas-overlay') || n.querySelector?.('.atlas-overlay'))) { let to, find; while (focusStack.length && !to) { const [el, same, i] = focusStack.pop(); find = () => el?.isConnected ? el : same ? document.querySelectorAll(same)[i] || null : null; to = find(); }
      // Hedef hâlâ kilitliyse (Google girişi sürerken pencere kapatıldı) odak alamaz: kilit kalkınca, odak başka yere gitmediyse verilir (Codex 12 Ara tur 10)
      if (to?.disabled) { let n = 0; const w = setInterval(() => { const t = find(); if (++n > 40 || !t) return clearInterval(w); if (!t.disabled) { clearInterval(w); const f = document.activeElement; if (!f || f === document.body) t.focus({ preventScroll: true }); } }, 125); }
      else to?.focus({ preventScroll: true }); }
  });
  obs.observe(document.body, { childList: true, subtree: true });
  document.addEventListener('keydown', ev => {
    if (ev.key !== 'Escape') return;
    const m = document.querySelector('#searchModal, #shareModal, #gisModal, #physModal');
    if (m) { const x = m.querySelector('[data-gis-close]'); if (x) x.click(); else m.remove(); return; } // Google penceresi Vazgeç'ten kapanır: bekleyen giriş iptal edilir, düğme açılır
    if (document.querySelector('.atlas-overlay') && typeof featureState !== 'undefined' && featureState.libraryCard) { featureState.libraryCard = null; render(); return; }
    if (document.body.classList.contains('menu-open')) document.getElementById('menuToggle')?.click();
  });
  // Pencere açıkken Tab pencerenin içinde dolaşır.
  document.addEventListener('keydown', ev => {
    if (ev.key !== 'Tab' || ev.defaultPrevented) return;
    const all = document.querySelectorAll('.atlas-overlay, #authGate'), m = all[all.length - 1]; if (!m) return; // en üstteki pencere (sonra eklenen); giriş penceresi de: arkadaki menüye kaçılmaz
    const list = [...m.querySelectorAll('a[href], button, input, select, textarea, summary, [tabindex]')].filter(x => !x.disabled && x.tabIndex >= 0 && x.getClientRects().length);
    if (!list.length) { ev.preventDefault(); return; }
    const a = document.activeElement, out = !m.contains(a), last = list[list.length - 1];
    if (ev.shiftKey ? out || a === list[0] : out || a === last) { ev.preventDefault(); (ev.shiftKey ? last : list[0]).focus(); }
  });
  // Ruh hâli ve sembol düğmelerine okunabilir adlar
  function label() {
    document.querySelectorAll('.mood-btn:not([aria-label])').forEach(b => b.setAttribute('aria-label', 'Ruh hâli: ' + (b.querySelector('small')?.textContent || '')));
    document.querySelectorAll('.hs-sign:not([aria-label])').forEach(b => b.setAttribute('aria-label', (b.querySelector('small')?.textContent || '') + ' burcu'));
    document.querySelectorAll('.cal-cell[data-cal-day]:not([aria-label])').forEach(b => b.setAttribute('aria-label', new Date(b.dataset.calDay + 'T12:00:00Z').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', timeZone: 'UTC' })));
  }
  if (typeof render === 'function') { const base = render; render = function () { const out = base.apply(this, arguments); label(); return out; }; }
})();
