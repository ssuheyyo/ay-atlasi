/* Ay Atlası: yalnız uygulamada, telefon eklentilerine ulaşan @capacitor/core'u (registerPlugin) yükler.
 * Ayrı dosyadadır, çünkü sayfanın güvenlik kuralı (CSP) satır içi kodu çalıştırmaz.
 * document.write: sonraki dosyalar çekirdek yüklenmeden çalışmasın diye. Sitede hiçbir şey yapmaz. */
if (window.Capacitor && !window.Capacitor.registerPlugin) document.write('<script src="./vendor/capacitor.js?v=8.6.3"><\/script>');
