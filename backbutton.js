/*
 * Ay Atlası — Android geri tuşu (ChatGPT listesi U08, mağaza için P0).
 * Sıra: açık pencere (kart ayrıntısı, arama, paylaş, tur...) varsa onu kapat → açık menü
 * varsa kapat → önceki sayfaya dön → ana sayfadaysan uygulamayı arka plana al.
 */
(() => {
  const cap = window.Capacitor;
  if (!cap?.isNativePlatform?.()) return;
  const App = cap.registerPlugin('App');
  const history = [];
  if (typeof navigate === 'function') {
    const base = navigate;
    navigate = function (view) { if (typeof state !== 'undefined' && state.view !== view && !navigate._back) history.push(state.view); if (history.length > 30) history.shift(); return base.apply(this, arguments); };
  }
  App.addListener('backButton', () => {
    const modal = document.querySelector('#searchModal, #shareModal, #gisModal, #physModal, #onboard');
    if (modal) { if (modal.id !== 'onboard') modal.remove(); return; }
    if (document.querySelector('.atlas-overlay') && typeof featureState !== 'undefined' && featureState.libraryCard) { featureState.libraryCard = null; render(); return; }
    if (document.body.classList.contains('menu-open')) { document.getElementById('menuToggle')?.click(); return; }
    const prev = history.pop();
    if (prev) { navigate._back = true; try { navigate(prev); } finally { navigate._back = false; } return; }
    if (state.view !== 'home') { navigate('home'); return; }
    App.minimizeApp();
  });
})();
