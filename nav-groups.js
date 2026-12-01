/*
 * Ay Atlası — düzenli menü.
 *   • Bölümler başlıklar altında gruplanır: Bugün · Tarot · Gökyüzü · Atlasım · Günlük · Hesap.
 *   • Her bölümün kendine ait, tekrarlanmayan simgesi var; simgeler emoji olarak değil
 *     yazı karakteri olarak çizilir (U+FE0E), böylece hepsi aynı altın tonda görünür.
 *   • Eski "Uyum haritası" menüden kalktı (İlişkilerim aynı işi ve fazlasını yapıyor).
 * Masaüstünde kenar çubuğu kendi içinde kayar; telefonda üstte yana kayan şerit + ☰ menü.
 */
(() => {
  const T = '︎';
  const GROUPS = [
    ['BUGÜN', [['home', '✦', 'Bugün'], ['horoscope', '♈' + T, 'Burç yorumları']]],
    ['TAROT', [['tarot', '◈', 'Tarot'], ['library', '✶', 'Kart Atlası'], ['symbols', '❀', 'Sembol Atlası'], ['academy', '✵', 'Astroloji Atlası']]],
    ['GÖKYÜZÜ', [['sky', '☽', 'Gökyüzü'], ['lunar', '◐', 'Ay takvimi'], ['events', '✺', 'Gök olayları'], ['calculator', '◇', 'Astro hesaplar']]],
    ['ATLASIM', [['natal', '✷', 'Doğum haritası'], ['timeatlas', '⧗', 'Zaman Atlası'], ['relations', '♡' + T, 'İlişkilerim'], ['numbers', '✢', 'Sayılar']]],
    ['GÜNLÜK', [['calendar', '▦', 'Takvimim'], ['readings', '▤', 'Okumalar'], ['moonbook', '☾', 'Ay Defteri'], ['constellation', '✧', 'Takımyıldızım'], ['futureletter', '✉' + T, 'Kendime Mektup'], ['dreams', '❦', 'Düş Defteri']]],
    ['HESAP', [['account', '♙', 'Hesabım'], ['settings', '⚙' + T, 'Ayarlar']]]
  ];
  if (typeof navItems === 'undefined') return;
  // navItems'ı (arama ve başlıklar da bunu kullanır) yeni sıra, simge ve adlarla yeniden kur.
  const known = new Map(navItems.map(x => [x[0], x]));
  const ordered = GROUPS.flatMap(([, items]) => items.filter(([id]) => known.has(id) || id === 'home'));
  navItems.splice(0, navItems.length, ...ordered.map(([id, icon, label]) => [id, icon, label]));

  if (typeof renderNav === 'function') {
    renderNav = function () {
      const nav = document.getElementById('nav'); if (!nav) return;
      nav.innerHTML = GROUPS.map(([title, items]) => {
        const list = items.filter(([id]) => navItems.some(n => n[0] === id));
        if (!list.length) return '';
        return `<div class="nav-group"><div class="nav-group-title">${title}</div>${list.map(([id, icon, label]) => `<button class='nav-item ${state.view === id ? 'active' : ''}' data-nav='${id}'><span class='nav-glyph'>${icon}</span><span>${label}</span></button>`).join('')}</div>`;
      }).join('');
      // Telefonda yatay şeritte seçili bölüm görünür kalsın
      requestAnimationFrame(() => { const a = nav.querySelector('.nav-item.active'); if (a && getComputedStyle(nav).overflowX === 'auto') a.scrollIntoView({ inline: 'center', block: 'nearest' }); });
    };
  }
})();
