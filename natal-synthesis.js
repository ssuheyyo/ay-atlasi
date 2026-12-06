/*
 * Ay Atlası — harita sentezi (ChatGPT listesi I23).
 * Doğum haritasının parçalarını tek bir okumada birleştirir:
 *   • Element ve nitelik dengesi (Güneş, Ay ve yükselen 2, diğer gezegenler 1 puan)
 *   • Baskın gezegen (kendi burcunda +3, harita yöneticisi +3, köşe evde +2,
 *     Güneş/Ay/yükselenle kavuşum +2, her ana açı +0,5)
 *   • Harita yapıları (stelyum, büyük üçgen, T-kare, yod, büyük kare)
 *   • Retro doğan gezegenler
 *   • En güçlü yan ve gelişim alanı
 * Kart, doğum haritası sayfasında genel görünümün hemen altına eklenir.
 */
(() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ELEM = {
    ateş: ['tutku, cesaret ve hareketle yaşarsın; ilham ve heyecan seni ileri taşır.', 'Ateş az: harekete geçmek ve motivasyonunu canlı tutmak için küçük kıvılcımlara, seni heyecanlandıran hedeflere ihtiyacın olabilir.'],
    toprak: ['pratiklik, istikrar ve somut sonuçlarla yaşarsın; elle tutulur olanı inşa etmekte güçlüsün.', 'Toprak az: somut adımlar atmak, rutin kurmak ve bedenine özen göstermek bilinçli bir çaba isteyebilir.'],
    hava: ['fikirler, iletişim ve ilişkilerle yaşarsın; düşünmek, konuşmak ve bağ kurmak seni besler.', 'Hava az: deneyimlerini kelimelere dökmek ve olaylara biraz mesafeden bakabilmek gelişim alanın.'],
    su: ['duygular, sezgi ve derin bağlarla yaşarsın; hissetmek senin için bir bilme biçimidir.', 'Su az: duygularını fark etmek, adlandırmak ve paylaşmak bilinçli bir çaba isteyebilir.']
  };
  const MOD = {
    Öncü: ['başlatan bir enerjin var: yeni işlere ilk adımı atar, yön belirlersin.', 'başladığını bitirmek'],
    Sabit: ['sürdüren bir enerjin var: kararlılık, sadakat ve dayanıklılık en büyük gücün.', 'esnek olmak ve değişime açılmak'],
    Değişken: ['uyum sağlayan bir enerjin var: esneksin, çok yönlüsün ve değişime kolay ayak uydurursun.', 'odaklanmak ve karar vermek']
  };
  const STRONG = { Sun: 'özgüven, yaratıcılık ve liderlik', Moon: 'empati, sezgi ve koruyuculuk', Mercury: 'zekâ, merak ve iletişim', Venus: 'çekicilik, uyum ve estetik duygusu', Mars: 'cesaret, kararlılık ve eylem gücü', Jupiter: 'iyimserlik, cömertlik ve fırsatları görme', Saturn: 'disiplin, sabır ve dayanıklılık', Uranus: 'özgünlük, bağımsızlık ve yenilikçilik', Neptune: 'hayal gücü, şefkat ve sezgisel derinlik', Pluto: 'dönüştürme gücü, derinlik ve dirençlilik' };
  const MODR = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Pluto', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'];
  const TRAD = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
  const ELNOUN = { ateş: 'tutkusu ve cesareti', toprak: 'sağlamlığı ve sabrı', hava: 'zekâsı ve iletişim gücü', su: 'sezgisi ve duygusal derinliği' };
  const cap = t => t.charAt(0).toLocaleUpperCase('tr-TR') + t.slice(1);
  const memo = new Map();

  function analyse(c) {
    const unknown = !!c.profile?.unknownTime, all = c.points.slice(0, 10), P = all.filter(p => !loose(p)); // saati bilinmeyen Ay açı ve baskınlık puanına girmez
    const RUL = state.settings.rulership === 'traditional' ? TRAD : MODR;
    // Element ve nitelik
    const el = { ateş: 0, toprak: 0, hava: 0, su: 0 }, md = { Öncü: 0, Sabit: 0, Değişken: 0 };
    const add = (lon, w) => { const s = signs[signIndex(lon)]; el[s[2]] += w; md[s[3]] += w; };
    all.filter(sure).forEach(p => add(p.lon, p.key === 'Sun' || p.key === 'Moon' ? 2 : 1));
    if (!unknown) add(c.asc, 2);
    const elS = Object.entries(el).sort((a, b) => b[1] - a[1]), mdS = Object.entries(md).sort((a, b) => b[1] - a[1]);
    const total = Object.values(el).reduce((a, b) => a + b, 0);
    // Baskın gezegen
    let cs = null; try { cs = window.AyAstroEngine.cuspsFor(c, state.settings.house_system || 'whole'); } catch (_) {}
    const house = lon => cs ? window.AyAstroEngine.houseIn(lon, cs) : (signIndex(lon) - c.first + 12) % 12 + 1;
    const ascRuler = unknown ? null : RUL[signIndex(c.asc)];
    const score = {};
    P.forEach(p => {
      let s = 0;
      if (sure(p) && RUL[signIndex(p.lon)] === p.key) s += 3;
      if (p.key === ascRuler) s += 3;
      if (!unknown && [1, 4, 7, 10].includes(house(p.lon))) s += 2;
      [all[0].lon, ...(loose(all[1]) ? [] : [all[1].lon]), ...(unknown ? [] : [c.asc])].forEach(l => { if (p.lon !== l && angleDiff(p.lon, l) <= 8) s += 2; });
      // Başka gezegenle açı: haritanın listelerindeki açı kuralıyla aynı (natalAspectTypes; saat bilinmiyorsa gün boyu aynı saatlerde geçerli olan, holdsDay)
      P.forEach(q => { if (q !== p && natalAspectTypes.some(([, x, o]) => holdsDay(p, q, x, o))) s += 0.5; });
      score[p.key] = s;
    });
    const domKey = Object.entries(score).sort((a, b) => b[1] - a[1])[0][0], dom = P.find(p => p.key === domKey);
    // Yapılar
    let pats = []; try { pats = window.AyAstroEngine.patterns(c, window.AyAstroEngine.aspects(c, true)); } catch (_) {}
    // Retro doğanlar: doğum anındaki yön (astro-engine motion). Saat bilinmiyor ve o gün yön değiştirdiyse kesin etiket verilmez.
    const dir = P.filter(p => !['Sun', 'Moon'].includes(p.key)).map(p => [p, window.AyAstroEngine.motion(c, p.key)]);
    const retro = dir.filter(x => x[1] === 'retro').map(x => x[0]), turning = dir.filter(x => x[1] === 'unsure').map(x => x[0]);
    // Yarımküre (saat biliniyorsa)
    let above = 0; if (!unknown) P.forEach(p => { if (house(p.lon) >= 7) above++; });
    const sys = unknown ? '' : window.AyAstroEngine.SYSTEMS[cs ? window.AyAstroEngine.housesFor(c).effectiveSystem : 'whole'] || 'Tam Burç';
    return { unknown, unsure: all.filter(p => !sure(p)), el, elS, mdS, total, dom, pats, retro, turning, above, sys, n: P.length };
  }

  function card(c) {
    const a = analyse(c), [dEl, dN] = a.elS[0], [wEl, wN] = a.elS[a.elS.length - 1], dMod = a.mdS[0][0];
    const lack = wN <= a.total * 0.12;
    const patNames = [...new Set(a.pats.map(p => p.name))];
    const lines = [
      `Haritanda <b>${e(dEl)}</b> elementi öne çıkıyor (${dN}/${a.total} puan): ${e(ELEM[dEl][0])}`,
      lack ? e(ELEM[wEl][1]) : `Elementler arasında ${wEl} en az, ama belirgin bir eksiklik yok; dengeli bir mizacın var.`,
      `Niteliklerde <b>${e(dMod.toLocaleLowerCase('tr-TR'))}</b> burçlar ağır basıyor. ${e(cap(MOD[dMod][0]))}`,
      `Haritanın baskın gezegeni <b>${a.dom.symbol} ${e(a.dom.name)}</b>: ${e(a.dom.domain)} hayatında belirleyici bir rol oynuyor.`,
      ...(patNames.length ? [`Haritanda ${patNames.map(n => `<b>${e(n)}</b>`).join(', ')} yapısı var: ${e(a.pats[0].text)}`] : []),
      ...(a.retro.length ? [`${a.retro.length} gezegen retro doğmuş (${a.retro.map(p => e(p.name)).join(', ')}): bu gezegenlerin alanlarında içe dönük, sorgulayan ve kendi yolunu bulan bir tarzın var.`] : []),
      ...(a.turning.length ? [`${a.turning.map(p => e(p.name)).join(', ')} doğduğun gün yön değiştirdi; doğum saatin bilinmediği için retro doğup doğmadığı kesin değil.`] : []),
      // Sayılan şey evlerdir (ufuk değil): ev sistemi değişince sayı da değişebilir, bu yüzden sistem ve sayı açıkça yazılır.
      ...(!a.unknown ? [`${e(a.sys)} sisteminde ${a.n} gök cisminden ${a.above} tanesi 7–12. evlerde (haritanın üst yarısı)` + (a.above >= 7 ? ': hayatını dış dünyada, ilişkilerde ve toplum içinde görünür biçimde yaşamaya yatkınsın.' : a.above <= 3 ? '; çoğu 1–6. evlerde: iç dünyan, özel hayatın ve kişisel gelişimin ön planda.' : ': dağılım dengeli, iç dünyanla dış dünyan arasında köprü kurabiliyorsun.')] : [])
    ];
    return `<div class="card pad syn-card letter-card"><div class="eyebrow">HARİTANIN SENTEZİ</div><h2 class="card-title">✧ Haritan tek bakışta</h2>
<div class="hs-keys"><div><small>BASKIN ELEMENT</small><b>${e(dEl[0].toLocaleUpperCase('tr-TR') + dEl.slice(1))}</b><span>${dN}/${a.total} puan</span></div><div><small>NİTELİK</small><b>${e(dMod)}</b><span>${e(MOD[dMod][0].split(':')[0])}</span></div><div><small>BASKIN GEZEGEN</small><b>${a.dom.symbol} ${e(a.dom.name)}</b><span>${e(STRONG[a.dom.key] || '')}</span></div><div><small>RETRO DOĞAN</small><b>${a.retro.length}</b><span>${[a.retro.length ? a.retro.map(p => e(p.name)).join(', ') : '', a.turning.length ? `kesin değil: ${a.turning.map(p => e(p.name)).join(', ')}` : ''].filter(Boolean).join(' · ') || 'yok'}</span></div></div>
${lines.map(l => `<p>${l}</p>`).join('')}
<div class="hs-duo"><section class="hs-sec"><h3 class="ap-sub">✦ En güçlü yanın</h3><p>${e(cap(STRONG[a.dom.key] || ''))}. Buna ${e(dEl)} elementinin ${e(ELNOUN[dEl])} eşlik ediyor.</p></section><section class="hs-sec"><h3 class="ap-sub">◐ Gelişim alanın</h3><p>${lack ? e(ELEM[wEl][1]) : `${e(dMod)} niteliğin gölgesi: ${e(MOD[dMod][1])} senin için bilinçli bir çalışma alanı.`}</p></section></div>
<p class="hint">Puanlama açıktır: Güneş${c.profile?.unknownTime ? ' ve Ay' : ', Ay ve yükselen'} 2, diğer gezegenler 1 puan. Baskın gezegen kendi burcunda olma, ${c.noPlace ? 'Güneş/Ay\'la' : c.profile?.unknownTime ? 'Güneş\'le' : 'harita yöneticiliği, köşe evler, Güneş/Ay/yükselenle'} kavuşum ve açı sayısıyla bulunur${c.profile?.unknownTime && !c.noPlace ? ' (doğum saatin bilinmediği için Ay bu hesaba katılmaz)' : ''}.${a.unsure.length ? ` Burcu o gün değişen ${a.unsure.map(p => e(p.name)).join(', ')} element puanına katılmadı.` : ''} Tek bir evrensel yöntem yoktur; bu bir yorum aracıdır.</p></div>`;
  }
  function enhance() {
    if (typeof state === 'undefined' || state.view !== 'natal' || !mystic.chart) return;
    const inner = document.querySelector('#content .content-inner');
    if (!inner || inner.querySelector('.syn-card')) return;
    const c = mystic.chart, key = [chartKey(c), state.settings.house_system || '', state.settings.rulership || ''].join('|');
    let html; try { html = memo.get(key) || card(c); memo.set(key, html); } catch (err) { console.warn('Harita sentezi:', err); return; }
    const anchor = inner.querySelector('.natal-overview');
    if (anchor) anchor.insertAdjacentHTML('afterend', html);
  }
  if (typeof render === 'function') { const base = render; render = function () { const out = base.apply(this, arguments); enhance(); return out; }; }
})();
