/*
 * Ay Atlası — Anın haritası ve gezegenler arası gelecek açılar (ChatGPT listesi G16, G27).
 *   • Gökyüzü sayfasında şu anın haritası: konum doğum yerin (yoksa İstanbul), etkileşimli çarkla.
 *   • Önümüzdeki 60 günde gezegen çiftlerinin (Güneş–Plüton, Ay hariç) kesinleşecek ana açıları.
 */
(() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DAY = 864e5, sdiff = (a, b) => ((a - b + 540) % 360) - 180;
  const ASP = [['Kavuşum', 0, '☌'], ['Altmışlık', 60, '⚹'], ['Kare', 90, '□'], ['Üçgen', 120, '△'], ['Karşıt', 180, '☍']];
  let cache = null;
  function futureAspects() {
    const key = Math.floor(Date.now() / DAY); if (cache?.key === key) return cache.list;
    const P = planets.filter(p => p[0] !== 'Moon'), start = Date.now(), list = [];
    const pos = {}; const at = (k, t) => { const kk = k + t; return pos[kk] ??= astronomyPosition(k, new Date(t)); };
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) for (const [an, ex, g] of ASP) for (const sg of ex === 0 || ex === 180 ? [1] : [1, -1]) {
      const f = t => sdiff(at(P[i][0], t) - at(P[j][0], t), sg * ex);
      let pt = start, pv = f(pt);
      for (let t = start + DAY; t <= start + 60 * DAY; t += DAY) {
        const v = f(t);
        if (Math.sign(v) !== Math.sign(pv) && Math.abs(v - pv) < 30) {
          let a = pt, b = t; const ff = x => sdiff(astronomyPosition(P[i][0], new Date(x)) - astronomyPosition(P[j][0], new Date(x)), sg * ex);
          let fa = ff(a); for (let k = 0; k < 25; k++) { const m = (a + b) / 2, fm = ff(m); if (Math.sign(fm) === Math.sign(fa)) { a = m; fa = fm; } else b = m; } // fa taşınır: aynı adımlar, yarı hesap
          list.push({ t: new Date((a + b) / 2), a: P[i], b: P[j], an, g });
        }
        pt = t; pv = v;
      }
    }
    list.sort((x, y) => x.t - y.t); cache = { key, list }; return list;
  }
  function momentChart() {
    const pl = window.AySkyPlace(), lat = pl.lat, lon = pl.lon, now = new Date();
    const asc = ascendant(now, lat, lon), mc = midheaven(now, lon);
    return { date: now, points: skyAt(now), asc, mc, first: signIndex(asc), profile: { latitude: lat, longitude: lon }, place: pl.name };
  }
  let show = false;
  function enhance() {
    if (typeof state === 'undefined' || state.view !== 'sky') return;
    const anchor = document.querySelector('.sky-pro'); if (!anchor || document.querySelector('.moment-card')) return;
    let html = `<div class="card pad moment-card"><div class="ae-head"><h2 class="card-title">◎ Anın haritası</h2><button class="soft-btn" data-mo-toggle>${show ? 'Gizle' : 'Çarkı göster'}</button></div>`;
    if (show && window.AyWheel) { const c = momentChart(); html += `<p class="hint">${e(c.date.toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }))} · ${e(c.place)} · yükselen ${e(signText(c.asc))}</p>${window.AyWheel.wheel(c)}`; }
    try { const all = futureAspects().filter(x => x.t > Date.now()), fa = all.slice(0, 14); /* liste kısaltıldıysa başlık söyler (Codex 12 Ara tur 20) */ html += `<h3 class="ap-sub">${all.length > fa.length ? `Önümüzdeki 60 günün en yakın ${fa.length} gezegen açısı (toplam ${all.length})` : 'Önümüzdeki 60 günün gezegen açıları'}</h3>${fa.map(x => `<p class="ap-dig">${x.a[2]} ${e(x.a[1])} ${x.g} ${x.b[2]} ${e(x.b[1])} <small>${e(x.an)}</small> · <b>${e(x.t.toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))}</b></p>`).join('') || '<p class="hint">Bu aralıkta ana açı yok.</p>'}<p class="hint">Saatler bu cihazın saat dilimine göredir (${e(Intl.DateTimeFormat().resolvedOptions().timeZone)}).</p>`; } catch (_) {}
    anchor.insertAdjacentHTML('afterend', html + '</div>');
    if (show && window.AyWheel) window.AyLive?.((Math.floor(Date.now() / 60e3) + 1) * 60e3, () => { const el = document.querySelector('#content .moment-card'); if (!el) return; if (el.contains(document.activeElement)) return Date.now() + 5000; const sc = [...el.querySelectorAll('.wh-scroll')].map(x => [x.scrollLeft, x.scrollTop]); el.remove(); enhance(); document.querySelectorAll('#content .moment-card .wh-scroll').forEach((x, i) => { if (sc[i]) [x.scrollLeft, x.scrollTop] = sc[i]; }); }); // büyütülmüş çarkta yana kaydırılan yer kalır (Codex)
    try { const t = futureAspects().find(x => x.t > Date.now())?.t; if (t) window.AyLive?.(+t); } catch (_) {}
  }
  document.addEventListener('click', ev => { if (ev.target.closest('[data-mo-toggle]')) { show = !show; render(); } });
  if (typeof render === 'function') { const base = render; render = function () { const out = base.apply(this, arguments); enhance(); return out; }; }
})();
