/*
 * Ay Atlası — açılış ekranı (yalnız uygulamada; web sitesi değişmez).
 * Telefonun kendi açılış ekranı yazı gösteremediği için önce keskin amblem, hemen ardından
 * bu ekran gelir: amblem, AY ATLASI yazısı ve slogan. Diğer dosyalardan bağımsızdır;
 * onlardan biri hata verse bile hem bu ekran hem telefonunki kendiliğinden kapanır.
 */
(() => {
  const cap = window.Capacitor;
  if (!cap?.isNativePlatform?.()) return;
  const hideNative = () => { try { cap.registerPlugin('SplashScreen').hide({ fadeOutDuration: 250 }).catch(() => {}); } catch (_) {} };
  const at = (r, deg) => { const a = deg * Math.PI / 180; return [100 + r * Math.cos(a), 100 + r * Math.sin(a)]; };
  const star = (x, y, r) => `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`;
  // Dış halka: 72 derece çizgisi, 12 burç eşiğinde küçük yıldız.
  const ring = Array.from({ length: 72 }, (_, i) => { const big = i % 6 === 0, [x, y] = at(91, i * 5); if (big) return `<path d="${star(x, y, 4)}"/>`; const [a, b] = at(89, i * 5), [c, d] = at(92.5, i * 5); return `<path d="M${a} ${b}L${c} ${d}" stroke="#d8bb82" stroke-width=".6" opacity=".6"/>`; }).join('');
  const sky = Array.from({ length: 46 }, (_, i) => { const x = (i * 61.8) % 100, y = (i * 37.7 + (i % 5) * 9) % 100, s = 1 + (i * 7 % 3) * .6; return `<i style="left:${x}%;top:${y}%;width:${s}px;height:${s}px;animation-delay:${(i % 9) * .22}s"></i>`; }).join('');
  const corner = c => `<svg class="sp-corner ${c}" viewBox="0 0 90 90" fill="none" stroke="#d8bb82" stroke-linecap="round"><path d="M6 84V30Q6 6 30 6H84"/><path d="M13 66V36Q13 13 36 13H66" opacity=".5"/><path d="M13 13q14 1 20 20q-19-6-20-20Z"/><path d="M33 33q10-4 16 2q4 6-2 9q-6 1-6-4M33 33q-4 10 2 16q6 4 9-2q1-6-4-6" opacity=".8"/><path d="${star(84, 6, 4)}${star(6, 84, 4)}" fill="#f7e5b9" stroke="none"/></svg>`;
  const el = document.createElement('div');
  el.id = 'aySplash'; el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'Ay Atlası. Gökyüzünde kendini bul.');
  el.innerHTML = `<div class="sp-sky">${sky}</div>${['tl', 'tr', 'bl', 'br'].map(corner).join('')}
<div class="sp-mid"><svg class="sp-emblem" viewBox="0 0 200 200"><defs><linearGradient id="spGold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff2cf"/><stop offset=".5" stop-color="#ecd49e"/><stop offset="1" stop-color="#b98f4e"/></linearGradient><radialGradient id="spIn"><stop stop-color="#3a335c"/><stop offset="1" stop-color="#120d22"/></radialGradient></defs>
<g class="sp-ring" fill="#f7e5b9">${ring}</g><circle cx="100" cy="100" r="81" fill="url(#spIn)" stroke="#d8bb82" stroke-width="4"/><circle cx="100" cy="100" r="62" fill="none" stroke="#9d81ba" stroke-width="2.2"/>
<g transform="translate(3.75 3.75) scale(3.008)"><path d="M37 13a20 20 0 1 0 14 33 18 18 0 1 1-14-33Z" fill="url(#spGold)"/><path class="sp-star" d="m43 19 1.7 3.6 3.6 1.6-3.6 1.7-1.7 3.6-1.6-3.6-3.6-1.7 3.6-1.6z" fill="#f7e5b9"/><circle cx="15" cy="17" r="1" fill="#f7e5b9"/><circle cx="19" cy="47" r="1" fill="#f7e5b9"/></g></svg>
<div class="sp-name">AY ATLASI</div>
<svg class="sp-rule" viewBox="0 0 260 24" fill="none" stroke="#d8bb82" stroke-linecap="round"><path d="M4 12H88q8 0 11-5t8 0t-4 6M256 12h-84q-8 0-11-5t-8 0t4 6"/><path d="M124 4a8.5 8.5 0 1 0 10 12a7 7 0 1 1-10-12Z" fill="#ecd49e" stroke="none" transform="translate(1 2)"/><path d="${star(4, 12, 4)}${star(256, 12, 4)}" fill="#f7e5b9" stroke="none"/></svg>
<div class="sp-slogan">Gökyüzünde kendini bul</div></div>`;
  document.body.appendChild(el);
  let gone = false;
  const close = () => { if (gone) return; gone = true; hideNative(); el.classList.add('sp-out'); setTimeout(() => el.remove(), 600); };
  // Yazı tipi gelince (en çok 0,6 sn) yazılar belirir ve telefonun kendi açılış ekranı kalkar.
  const shown = Promise.race([document.fonts?.load?.("30px 'Cinzel Decorative'") || 0, new Promise(r => setTimeout(r, 600))]).catch(() => {}).then(() => { el.classList.add('sp-on'); hideNative(); });
  // Yazılar belirdikten sonra en az 2,2 sn görünür; sayfa geç yüklenirse onu bekler, ama 6 saniyeyi asla geçmez.
  const loaded = new Promise(r => document.readyState === 'complete' ? r() : addEventListener('load', r));
  Promise.all([loaded, shown.then(() => new Promise(r => setTimeout(r, 2200)))]).then(close);
  setTimeout(close, 6000);
  el.addEventListener('click', close);
})();
