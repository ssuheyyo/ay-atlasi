/*
 * Ay Atlası — ev yöneticileri, dispositor zinciri, baskın gezegen (ChatGPT listesi E08, E14, E18).
 *   • 12 evin yöneticisi: her evin başındaki burcun yöneticisi ve o gezegenin bulunduğu ev
 *     ("2. evin yöneticisi 10. evde: kaynaklar kariyerle bağlantılı").
 *   • Dispositor zinciri: her gezegen bulunduğu burcun yöneticisine bağlanır; zincirin sonunda
 *     kendi burcunda duran "son yönetici" ya da karşılıklı ağırlama döngüsü bulunur.
 *   • Baskın gezegen ve burç: açık ve değiştirilebilir puanlama (kendi burcunda +3, harita yöneticisi +3,
 *     köşe evde +2, Güneş/Ay/yükselen ile kavuşum +2, her ana açı +0,5; burç için gezegen sayısı).
 * Yöneticilik ayarı (modern/geleneksel) Harita yöneticisi kartındaki seçimi kullanır.
 */
(() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MOD = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Pluto', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'];
  const TRAD = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
  function enhance() {
    if (typeof state === 'undefined' || state.view !== 'natal' || !mystic.chart) return;
    const inner = document.querySelector('#content .content-inner');
    if (!inner || inner.querySelector('.astro-rulers')) return;
    const c = mystic.chart, unknown = !!c.profile?.unknownTime, RUL = state.settings.rulership === 'traditional' ? TRAD : MOD;
    const by = k => c.points.find(p => p.key === k);
    let cs = null; try { cs = window.AyAstroEngine.cuspsFor(c, state.settings.house_system || 'whole'); } catch { try { cs = window.AyAstroEngine.cuspsFor(c, 'whole'); } catch (_) {} }
    const house = lon => cs ? window.AyAstroEngine.houseIn(lon, cs) : (signIndex(lon) - c.first + 12) % 12 + 1;
    // Dispositor zinciri
    const chain = p => { const seen = [p.key]; let k = p.key; for (let i = 0; i < 12; i++) { const q = by(k); const r = RUL[signIndex(q.lon)]; if (r === k) return { path: seen, end: k, type: 'final' }; if (seen.includes(r)) return { path: seen, end: r, type: 'loop' }; seen.push(r); k = r; } return { path: seen, type: 'open' }; };
    const chains = c.points.slice(0, 10).map(chain);
    const finals = [...new Set(chains.filter(x => x.type === 'final').map(x => x.end))];
    const sym = k => by(k)?.symbol || '';
    // Baskın gezegen puanı
    const score = {};
    const ascRuler = unknown ? null : RUL[signIndex(c.asc)];
    c.points.slice(0, 10).forEach(p => {
      let s = 0; const si = signIndex(p.lon);
      if (RUL[si] === p.key) s += 3;
      if (p.key === ascRuler) s += 3;
      if (!unknown && [1, 4, 7, 10].includes(house(p.lon))) s += 2;
      [c.points[0].lon, c.points[1].lon, ...(unknown ? [] : [c.asc])].forEach(l => { if (p.lon !== l && angleDiff(p.lon, l) <= 8) s += 2; });
      c.points.slice(0, 10).forEach(q => { if (q !== p) { const d = angleDiff(p.lon, q.lon); if ([0, 60, 90, 120, 180].some(x => Math.abs(d - x) <= 6)) s += 0.5; } });
      score[p.key] = s;
    });
    const top = Object.entries(score).sort((a, b) => b[1] - a[1]).slice(0, 3);
    const signCount = {}; c.points.slice(0, 10).forEach(p => { const s = signIndex(p.lon); signCount[s] = (signCount[s] || 0) + (p.key === 'Sun' || p.key === 'Moon' ? 2 : 1); }); if (!unknown) signCount[signIndex(c.asc)] = (signCount[signIndex(c.asc)] || 0) + 2;
    const topSign = Object.entries(signCount).sort((a, b) => b[1] - a[1])[0];

    const html = `<div class="astro-rulers two-col">
<div class="card pad"><h2 class="card-title">⌂ Ev yöneticileri</h2>${unknown || !cs ? '<p class="hint">Ev yöneticileri için doğum saati gerekir.</p>' : cs.map((cu, i) => { const r = by(RUL[signIndex(cu)]); if (!r) return ''; const h = house(r.lon); return `<div class="ae-row"><span><b>${i + 1}.</b> ${signs[signIndex(cu)][1]}︎ → ${r.symbol} ${e(r.name)} ${h}. evde</span><small>${e(houseTopics[i].split(' ')[0])} ↔ ${e(houseTopics[h - 1].split(' ')[0].toLocaleLowerCase('tr-TR'))}</small></div>`; }).join('')}
<p class="hint">Bir evin yöneticisinin bulunduğu ev, o yaşam alanının hangi alanla bağlantılı yaşandığını gösterir.</p></div>
<div class="card pad"><h2 class="card-title">⛓ Dispositor zinciri</h2>
${finals.length ? `<p><b>Son yönetici:</b> ${finals.map(k => `${sym(k)} ${e(by(k).name)}`).join(', ')} — haritanın bütün enerjisi sonunda ${finals.length > 1 ? 'bu gezegenlerde' : 'bu gezegende'} toplanıyor.</p>` : '<p>Haritanda tek bir son yönetici yok; zincirler karşılıklı ağırlama döngülerinde birleşiyor.</p>'}
<div class="rul-chains">${chains.map(x => `<span>${x.path.map(sym).join(' → ')}${x.type === 'loop' ? ' ↺' : ''}</span>`).join('')}</div>
<h3 class="ap-sub">Baskın gezegenler</h3>${top.map(([k, s], i) => `<p class="ap-dig"><b>${i + 1}. ${sym(k)} ${e(by(k).name)}</b> · ${s} puan — ${e(by(k).domain)}</p>`).join('')}
${topSign ? `<p class="ap-dig"><b>Baskın burç:</b> ${signs[+topSign[0]][1]}︎ ${e(signs[+topSign[0]][0])} — ${e(signs[+topSign[0]][4])}</p>` : ''}
<p class="hint">Puanlama: kendi burcunda +3, harita yöneticisi +3, köşe evde +2, Güneş/Ay/yükselenle kavuşum +2, her ana açı +0,5. Tek bir evrensel yöntem yoktur; bu bir yorum aracıdır.</p></div></div>`;
    const anchor = inner.querySelector('.astro-structure');
    if (anchor) anchor.insertAdjacentHTML('afterend', html); else inner.insertAdjacentHTML('beforeend', html);
  }
  if (typeof render === 'function') { const base = render; render = function () { const out = base.apply(this, arguments); enhance(); return out; }; }
})();
