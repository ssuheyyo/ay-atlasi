/*
 * Ay Atlası — konu raporları (ChatGPT listesi I24).
 * Doğum haritası sayfasında "Konu raporları" kartı: Aşk ve ilişkiler / Kariyer ve amaç /
 * Para ve kaynaklar. Her rapor, o konuyu anlatan haritadaki parçaları bir araya getirir:
 *   • Aşk: Venüs (sevgi dili), Mars (çekim), Ay (duygusal ihtiyaç), 5. ev (flört ve keyif)
 *     ve 7. ev (ortaklık) burçları ile yöneticilerinin bulunduğu evler.
 *   • Kariyer: MC, 10. evin yöneticisi, Güneş'in evi, Satürn, 6. ev (günlük iş).
 *   • Para: 2. ev ve yöneticisi, Jüpiter, Venüs'ün evi, 8. ev (ortak kaynaklar).
 * Metinler natal-texts.js (gezegen × burç / ev, MC) ve astro-rulers.js (ev yöneticisi × ev)
 * kütüphanelerinden gelir; doğum saati bilinmiyorsa ev temelli kısımlar gösterilmez.
 */
(() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MODR = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Pluto', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'];
  const TRAD = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
  const Q = {
    love: ['Sevildiğimi en çok ne zaman hissediyorum?', 'İlişkide neye ihtiyacım olduğunu açıkça söyleyebiliyor muyum?', 'Beni gerçekten çeken şey ne: heyecan mı, güven mi?'],
    career: ['Hangi işte zamanın nasıl geçtiğini unutuyorum?', 'On yıl sonra neyle tanınmak istiyorum?', 'Emeğimin görünür olması için atabileceğim ilk adım ne?'],
    money: ['Para benim için neyi temsil ediyor: güven mi, özgürlük mü?', 'Hangi yeteneğim kazanca dönüşebilir?', 'Harcamalarım değerlerimle uyumlu mu?']
  };
  let topic = 'love';

  function build(c) {
    const N = window.AY_NATAL, unknown = !!c.profile?.unknownTime, RUL = state.settings.rulership === 'traditional' ? TRAD : MODR;
    let cs = null; try { cs = window.AyAstroEngine.cuspsFor(c, state.settings.house_system || 'whole'); } catch (_) {}
    const house = lon => cs ? window.AyAstroEngine.houseIn(lon, cs) : (signIndex(lon) - c.first + 12) % 12 + 1;
    const by = k => c.points.find(p => p.key === k);
    const signOf = k => signIndex(by(k).lon);
    const cuspSign = i => cs ? signIndex(cs[i]) : (c.first + i) % 12;
    const S = (k, lbl) => sure(by(k)) ? `<p class="hs-line"><span class="hs-k">${lbl || `${by(k).name} ${signs[signOf(k)][0]} burcunda`}</span>${e(N.SIGN[k][signOf(k)])}</p>` : signsOf(by(k)).map(i => `<p class="hs-line"><span class="hs-k">${by(k).name} ${SIGN_IF[i]}</span>${e(N.SIGN[k][i])}</p>`).join('');
    const Hs = (k, lbl) => unknown ? '' : (() => { const h = house(by(k).lon); return `<p class="hs-line"><span class="hs-k">${lbl || `${by(k).name} ${h}. evde`}</span>${e(N.HOUSE[k][h - 1])}</p>`; })();
    const R = (i, lbl) => {
      if (unknown || !window.AyRulerText) return '';
      const si = cuspSign(i), rk = RUL[si], rp = by(rk); if (!rp) return '';
      const h = house(rp.lon);
      return `<p class="hs-line"><span class="hs-k">${lbl} · ${signs[si][0]} · yöneticisi ${rp.name} ${h}. evde</span>${e(signs[si][0])} burcu bu alana ${e(signs[si][4])} temalarını getiriyor. ${e(window.AyRulerText(i, h))}</p>`;
    };
    const sec = (title, body) => `<section class="hs-sec"><h3 class="ap-sub">${title}</h3>${body}</section>`;
    if (topic === 'love') return sec('♀ Sevgi dilin', S('Venus') + Hs('Venus'))
      + sec('♂ Çekim ve arzu', S('Mars') + Hs('Mars'))
      + sec('☽ Duygusal ihtiyacın', S('Moon'))
      + (unknown ? '' : sec('⌂ Flört ve ortaklık evlerin', R(4, '5. ev, flört ve keyif') + R(6, '7. ev, ortaklık')));
    if (topic === 'career') {
      const mc = signIndex(c.mc);
      return (unknown ? '' : sec('✷ Tepe noktası (MC)', `<p class="hs-line"><span class="hs-k">MC ${signs[mc][0]}</span>${e(N.MC[mc])}</p>` + R(9, '10. ev, kariyer')))
        + sec('☉ Yaşam amacın', S('Sun') + Hs('Sun'))
        + sec('♄ Emek ve ustalık', S('Saturn') + Hs('Saturn'))
        + (unknown ? '' : sec('◇ Günlük işin', R(5, '6. ev, günlük iş')));
    }
    return (unknown ? '' : sec('◇ Kazanç evin', R(1, '2. ev, para ve öz değer')))
      + sec('♃ Bolluk ve fırsat', S('Jupiter') + Hs('Jupiter'))
      + sec('♀ Değer verdiklerin', unknown ? S('Venus') : Hs('Venus'))
      + (unknown ? '' : sec('⛁ Ortak kaynaklar', R(7, '8. ev, ortak kaynaklar')));
  }

  function card(c) {
    const T = [['love', '♡︎ Aşk ve ilişkiler'], ['career', '✷ Kariyer ve amaç'], ['money', '◇ Para ve kaynaklar']];
    return `<div class="card pad tp-card letter-card"><div class="eyebrow">KONU RAPORLARI</div><h2 class="card-title">✦ Haritan konu konu</h2>
<div class="atlas-filters hs-tabs">${T.map(([k, l]) => `<button class="mini-btn ${topic === k ? 'active' : ''}" data-tp="${k}">${l}</button>`).join('')}</div>
${build(c)}
<section class="hs-sec"><h3 class="ap-sub">? Kendine sor</h3>${Q[topic].map(q => `<p class="letter-question">${e(q)}</p>`).join('')}</section>
${c.profile?.unknownTime ? '<p class="hint">Doğum ' + (c.noPlace ? 'yerin eksik olduğu' : 'saatin bilinmediği') + ' için ev ve yönetici temelli kısımlar gösterilmiyor.</p>' : '<p class="hint">Ev başlangıçları Ayarlar\'daki ev sistemine, yöneticiler modern/geleneksel seçimine göre hesaplanır.</p>'}</div>`;
  }
  function enhance() {
    if (typeof state === 'undefined' || state.view !== 'natal' || !mystic.chart || !window.AY_NATAL) return;
    const inner = document.querySelector('#content .content-inner');
    if (!inner || inner.querySelector('.tp-card')) return;
    const anchor = inner.querySelector('.interpretations')?.closest('.card');
    let html; try { html = card(mystic.chart); } catch (err) { console.warn('Konu raporu:', err); return; }
    if (anchor) anchor.insertAdjacentHTML('afterend', html);
  }
  document.addEventListener('click', ev => {
    const b = ev.target.closest('[data-tp]'); if (!b) return;
    topic = b.dataset.tp;
    const old = document.querySelector('.tp-card');
    if (old && mystic.chart) old.outerHTML = card(mystic.chart);
  });
  if (typeof render === 'function') { const base = render; render = function () { const out = base.apply(this, arguments); enhance(); return out; }; }
})();
