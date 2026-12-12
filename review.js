/*
 * Ay Atlası — okumaları sonradan değerlendirme (ChatGPT listesi K19).
 * Okumalar sayfasında her kayıtlı okumanın altına: "Bu okuma nasıl çıktı?" →
 * ✓ İsabetli / ◐ Kısmen / ✗ Değil. Seçim ayarlarda (reading_reviews) saklanır ve her değerlendirme ayrı eşitlenir (storage.js mergeSettings) —
 * okumanın kendisi değişmez, tarihi kaymaz;
 * aynı düğmeye tekrar basmak değerlendirmeyi kaldırır. Okumalar sayfasının başına, değerlendirilen
 * okumaların dağılımı eklenir. Yeni okumalar için 3 gün sonra küçük bir hatırlatma görünür.
 */
(() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const R = [['hit', '✓', 'İsabetli'], ['partial', '◐', 'Kısmen'], ['miss', '✗', 'Değil']];
  const DAY = 864e5;
  const reviews = () => state.settings.reading_reviews || {};
  function enhance() {
    if (typeof state === 'undefined' || state.view !== 'readings') return;
    const inner = document.querySelector('#content .content-inner');
    if (!inner || inner.querySelector('.rv-row')) return;
    const reads = live('tarot_reading');
    inner.querySelectorAll('.saved-reading').forEach(card => {
      const id = card.querySelector('[data-delete-reading]')?.dataset.deleteReading; if (!id) return;
      const r = reads.find(x => x.id === id); if (!r) return;
      const cur = reviews()[id], old = Date.now() - fromIso(readingDay(r)) > 3 * DAY;
      card.insertAdjacentHTML('beforeend', `<div class="rv-row"><small>${cur ? 'Değerlendirmen:' : old ? 'Aradan zaman geçti; bu okuma nasıl çıktı?' : 'Bu okuma nasıl çıktı?'}</small>${R.map(([k, g, l]) => `<button class="mini-btn rv-btn ${cur === k ? 'active' : ''}" data-rv="${e(id)}" data-rv-val="${k}" aria-pressed="${cur === k}">${g} ${l}</button>`).join('')}</div>`);
    });
    const RV = reviews(), done = reads.filter(x => RV[x.id]);
    if (done.length) {
      const n = k => done.filter(x => RV[x.id] === k).length;
      const html = `<div class="rv-sum hint">Değerlendirdiğin ${done.length} okuma: ${R.map(([k, g, l]) => `${g} ${l.toLocaleLowerCase('tr-TR')} ${n(k)}`).join(' · ')}${reads.length > done.length ? ` · ${reads.length - done.length} okuma değerlendirme bekliyor` : ''}.</div>`;
      (inner.querySelector('.ts-card') || inner.querySelector('.readings-grid'))?.insertAdjacentHTML(inner.querySelector('.ts-card') ? 'beforeend' : 'beforebegin', html);
    }
  }
  document.addEventListener('click', async ev => {
    const b = ev.target.closest('[data-rv]'); if (!b) return;
    // Yalnız bu okumanın değerlendirmesi, kutunun içinde tek adımda değişir: başka sekmede ya da eşitlemeyle gelen
    // başka okumanın değerlendirmesi silinmez (önce ekrandaki kopya, sonra okunan liste bütün olarak yazılıyordu; GPT).
    // Ekranda seçili görünen düğme kaldırır, görünmeyen seçer: bayat ekran başka sekmede yapılan aynı seçimi kaldırmasın (Codex 12 Ara tur 14)
    // Kaldırma ancak değerlendirme hâlâ ekrandaki değerse yapılır; arada başka yerde değiştiyse güncel hâl gösterilir (Codex 12 Ara tur 14–15)
    const active = b.classList.contains('active');
    const { settings, value, stale } = await window.localApi('setting_at', { path: 'reading_reviews/' + b.dataset.rv, value: active ? null : b.dataset.rvVal, ...(active ? { expect: b.dataset.rvVal } : {}) });
    if (stale) { state.settings = settings; render(); toast('Bu okumanın değerlendirmesi başka bir yerde değişmiş; güncel hâli gösteriliyor.'); return; }
    state.settings = settings; render();
    toast(value ? 'Değerlendirmen kaydedildi ✦' : 'Değerlendirme kaldırıldı');
  });
  if (typeof render === 'function') { const base = render; render = function () { const out = base.apply(this, arguments); enhance(); return out; }; }
})();
