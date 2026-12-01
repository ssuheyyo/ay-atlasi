/*
 * Ay Atlası — dönüş haritaları ve progresyonlar (ChatGPT listesi F01–F03, F05, F06).
 *   • Güneş dönüşü (solar return): Güneş'in doğumdaki boylamına döndüğü KESİN an; o anın
 *     gezegenleri, yükseleni ve evleri (konum: doğum yerin; ayarlardan değiştirmek ileride).
 *     SR yükseleninin doğum haritandaki evi ve yılın öne çıkan evleri.
 *   • Ay dönüşü (lunar return): Ay'ın doğumdaki boylamına döndüğü sonraki an.
 *   • İkincil progresyonlar (gün = yıl): progres Güneş, Ay, Merkür, Venüs, Mars; progres Ay'ın
 *     burcu, evi, bir sonraki burç değişimi ve progres Ay evresi.
 */
(() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DAY = 864e5, YEAR = 365.2425 * DAY, n360 = x => ((x % 360) + 360) % 360, sdiff = (a, b) => ((a - b + 540) % 360) - 180;
  const fmt = d => d.toLocaleString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const PH = ['Yeni Ay', 'Büyüyen Hilal', 'İlk Dördün', 'Büyüyen Şişkin Ay', 'Dolunay', 'Küçülen Şişkin Ay', 'Son Dördün', 'Küçülen Hilal'];
  const PH_TXT = ['yeni bir dönemin tohumları atılıyor', 'yeni yön için çaba ve ilk adımlar', 'harekete geçme ve kararlar', 'ince ayar ve hazırlık', 'olgunlaşma, görünür sonuçlar', 'paylaşma ve aktarma', 'eskiyi gözden geçirme ve dönüşüm', 'tamamlama ve bırakma'];
  const memo = new Map();

  function chartAt(date, p) {
    return buildChart({ ...p, date: '', time: '' }, date);
  }
  function srChart(c) {
    const A = window.Astronomy, sun = c.points[0].lon, now = new Date();
    let t = A.SearchSunLongitude(sun, new Date(now.getTime() - 200 * DAY), 400).date;
    if (now - t > 200 * DAY) t = A.SearchSunLongitude(sun, new Date(t.getTime() + 300 * DAY), 100).date;
    const p = c.profile, pts = skyAt(t);
    let asc = null, mc = null;
    try { asc = ascendant(t, +p.latitude, +p.longitude); mc = midheaven(t, +p.longitude); } catch (_) {}
    return { t, pts, asc, mc };
  }
  function lunarReturn(c) {
    const moon = c.points[1].lon, now = Date.now();
    const f = t => sdiff(astronomyPosition('Moon', new Date(t)), moon);
    let pt = now, pv = f(pt);
    for (let t = now + 6 * 3600e3; t < now + 30 * DAY; t += 6 * 3600e3) { const v = f(t); if (Math.sign(v) !== Math.sign(pv) && Math.abs(v - pv) < 90) { let a = pt, b = t; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (Math.sign(f(m)) === Math.sign(f(a))) a = m; else b = m; } return new Date((a + b) / 2); } pt = t; pv = v; }
    return null;
  }
  function progressed(c) {
    const age = (Date.now() - c.date.getTime()) / YEAR;
    const pd = new Date(c.date.getTime() + age * DAY);
    const pts = skyAt(pd).slice(0, 5);
    const pm = pts[1].lon, ps = pts[0].lon;
    // Progres Ay'ın bir sonraki burç değişimi (gerçek zamanda)
    const nextBoundary = (Math.floor(pm / 30) + 1) * 30;
    let when = null;
    for (let y = 0.02; y < 3; y += 0.02) { const l = astronomyPosition('Moon', new Date(c.date.getTime() + (age + y) * DAY)); if (sdiff(l, nextBoundary % 360) >= 0 && sdiff(l, nextBoundary % 360) < 20) { when = new Date(Date.now() + y * YEAR); break; } }
    const phase = Math.floor(n360(pm - ps + 22.5) / 45) % 8;
    return { age, pd, pts, when, phase, nextSign: Math.floor(nextBoundary / 30) % 12 };
  }

  function card(c) {
    const unknown = !!c.profile?.unknownTime;
    const sr = srChart(c), lr = lunarReturn(c), pr = progressed(c);
    const nh = lon => (signIndex(lon) - c.first + 12) % 12 + 1;
    const srHouse = lon => sr.asc === null ? null : (signIndex(lon) - signIndex(sr.asc) + 12) % 12 + 1;
    const srSunH = srHouse(sr.pts[0].lon), srMoonH = srHouse(sr.pts[1].lon);
    return `<div class="card pad astro-returns"><h2 class="card-title">☉ Dönüşler ve progresyonlar</h2>
<div class="two-col">
<div><h3 class="ap-sub">Güneş dönüşü · ${e(fmt(sr.t))}</h3>
${sr.asc !== null ? `<p class="ap-dig"><b>SR yükselen ${e(signText(sr.asc))}</b>${unknown ? '' : ` — doğum haritanın ${nh(sr.asc)}. evine düşüyor: bu yıl ${e(houseTopics[nh(sr.asc) - 1].toLocaleLowerCase('tr-TR'))} temaları kişisel yılının çerçevesi.`}</p>
<p class="ap-dig">SR Güneş ${srSunH}. evde (${e(houseTopics[srSunH - 1].toLocaleLowerCase('tr-TR'))}) · SR Ay ${srMoonH}. evde (${e(houseTopics[srMoonH - 1].toLocaleLowerCase('tr-TR'))}).</p>` : ''}
<div class="ta-sky">${sr.pts.map(p => `<span>${p.symbol} ${e(signs[signIndex(p.lon)][0])} ${Math.floor(p.lon % 30)}°${sr.asc !== null ? ` · ${srHouse(p.lon)}` : ''}</span>`).join('')}</div>
<p class="hint">Konum olarak doğum yerin kullanıldı. Güneş dönüşü haritası, o andan bir sonraki doğum gününe kadar geçerli kabul edilir.</p>
${lr ? `<h3 class="ap-sub">Ay dönüşü · ${e(fmt(lr))}</h3><p class="ap-dig">Ay doğumdaki yerine her ~27,3 günde döner; bu an, önümüzdeki bir aylık duygusal döngünün başlangıcıdır. O sırada Ay ${e(signs[signIndex(c.points[1].lon)][0])} burcunda olacak.</p>` : ''}</div>
<div><h3 class="ap-sub">İkincil progresyonlar · ${pr.age.toFixed(1)} yaş</h3>
<p class="hint">Gün = yıl: doğumundan sonraki her gün, hayatının bir yılına karşılık gelir.</p>
${pr.pts.map(p => `<div class="placement-row"><span>${p.symbol} Progres ${e(p.name)}</span><b>${e(signText(p.lon))}${unknown ? '' : ` · ${nh(p.lon)}. ev`}</b></div>`).join('')}
<p class="ap-dig"><b>Progres Ay ${e(signs[signIndex(pr.pts[1].lon)][0])}:</b> yaklaşık 2,5 yıllık duygusal dönem, ${e(signs[signIndex(pr.pts[1].lon)][4])} temalarıyla.${pr.when ? ` ${e(signs[pr.nextSign][0])} burcuna geçişi: ${e(pr.when.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' }))}.` : ''}</p>
<p class="ap-dig"><b>Progres Ay evresi · ${PH[pr.phase]}:</b> 30 yıllık progres döngüsünde ${PH_TXT[pr.phase]}.</p></div>
</div></div>`;
  }
  function enhance() {
    if (typeof state === 'undefined' || state.view !== 'natal' || !mystic.chart) return;
    const inner = document.querySelector('#content .content-inner');
    if (!inner || inner.querySelector('.astro-returns, .astro-returns-slot')) return;
    const key = mystic.chart.date.getTime() + ':' + Math.floor(Date.now() / 36e5);
    // Ağır hesap: sayfa önce görünsün, kart hemen ardından eklensin.
    inner.insertAdjacentHTML('beforeend', '<div class="astro-returns-slot"></div>');
    const run = () => { const slot = document.querySelector('.astro-returns-slot'); if (!slot || inner.querySelector('.astro-returns')) return; try { if (!memo.has(key)) memo.set(key, card(mystic.chart)); slot.outerHTML = memo.get(key); } catch (err) { slot.remove(); } };
    memo.has(key) ? run() : setTimeout(run, 60);
  }
  if (typeof render === 'function') { const base = render; render = function () { const out = base.apply(this, arguments); enhance(); return out; }; }
})();
