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
  // Ev yöneticisi × ev (I21): "X. evin konuları" + "yöneticinin bulunduğu evin alanı" = 144 yorum
  const SUBJ = ['Kimliğin, bedenin ve hayata yaklaşımın', 'Paran, kaynakların ve öz değerin', 'İletişimin, öğrenme biçimin ve yakın çevren', 'Yuvan, ailen ve iç güvenliğin', 'Aşkın, yaratıcılığın ve keyfin', 'Günlük işin, rutinlerin ve sağlığın', 'İlişkilerin ve ortaklıkların', 'Ortak kaynakların, yakınlığın ve dönüşüm süreçlerin', 'İnançların, eğitimin ve yolculukların', 'Kariyerin ve toplumdaki yerin', 'Arkadaşlıkların, toplulukların ve hayallerin', 'İç dünyan, bilinçaltın ve dinlenme ihtiyacın'];
  const ARENA = ['doğrudan senin kişiliğine bağlı; bu konuları kendi elinle, kendi tarzınla yönetirsin.', 'para ve kaynaklar üzerinden yaşanır; burada kazanç ve güvenlik belirleyicidir.', 'iletişim, yazışma ve yakın çevre üzerinden akar; konuşmak ve öğrenmek bu alanın anahtarıdır.', 'ev, aile ve köklerle iç içe; bu konular özel hayatından beslenir.', 'yaratıcılık, aşk ve keyifle bağlantılı; burada kalbinle hareket etmek kapı açar.', 'günlük iş, rutinler ve hizmet üzerinden yaşanır; emek ve düzen belirleyicidir.', 'ilişkiler ve ortaklıklar üzerinden şekillenir; başkalarıyla birlikte büyür.', 'derin bağlar, ortak kaynaklar ve dönüşümle bağlantılı; krizler bu alanı yeniler.', 'eğitim, yolculuk ve inançlarla genişler; ufkunu açtıkça bu alan büyür.', 'kariyer ve toplum önündeki duruşunla bağlantılı; görünür olmak bu alanı güçlendirir.', 'arkadaşlar, topluluklar ve gelecek hedefleriyle bağlantılı; çevren bu alanı taşır.', 'perde arkasında, iç dünyanda ve sessizlikte işler; sezgi ve inziva bu alanın anahtarıdır.'];
  const rulerText = (i, h) => i === h - 1 ? `Bu evin yöneticisi kendi evinde: ${SUBJ[i].toLocaleLowerCase('tr-TR')} güçlü ve kendi kendine yeten bir alan; bu konularda doğal bir rahatlığın var.` : `${SUBJ[i]} ${ARENA[h - 1]}`;
  window.AyRulerText = rulerText;
  function enhance() {
    if (typeof state === 'undefined' || state.view !== 'natal' || !mystic.chart) return;
    const inner = document.querySelector('#content .content-inner');
    if (!inner || inner.querySelector('.astro-rulers')) return;
    const c = mystic.chart, unknown = !!c.profile?.unknownTime, RUL = state.settings.rulership === 'traditional' ? TRAD : MOD;
    const by = k => c.points.find(p => p.key === k);
    let cs = null; try { cs = window.AyAstroEngine.cuspsFor(c, state.settings.house_system || 'whole'); } catch { try { cs = window.AyAstroEngine.cuspsFor(c, 'whole'); } catch (_) {} }
    const house = lon => cs ? window.AyAstroEngine.houseIn(lon, cs) : (signIndex(lon) - c.first + 12) % 12 + 1;
    // Dispositor zinciri
    const chain = p => { const seen = [p.key]; let k = p.key; for (let i = 0; i < 12; i++) { const q = by(k); if (!sure(q)) return { path: seen, type: 'open' }; const r = RUL[signIndex(q.lon)]; if (r === k) return { path: seen, end: k, type: 'final' }; if (seen.includes(r)) return { path: seen, end: r, type: 'loop' }; seen.push(r); k = r; } return { path: seen, type: 'open' }; };
    const chains = c.points.slice(0, 10).map(chain);
    const finals = [...new Set(chains.filter(x => x.type === 'final').map(x => x.end))];
    const sym = k => by(k)?.symbol || '';
    // Baskın gezegen puanı
    const score = {};
    const ascRuler = unknown ? null : RUL[signIndex(c.asc)];
    const solid = c.points.slice(0, 10).filter(p => !loose(p));
    solid.forEach(p => {
      let s = 0; const si = signIndex(p.lon);
      if (sure(p) && RUL[si] === p.key) s += 3;
      if (p.key === ascRuler) s += 3;
      if (!unknown && [1, 4, 7, 10].includes(house(p.lon))) s += 2;
      [c.points[0].lon, ...(loose(c.points[1]) ? [] : [c.points[1].lon]), ...(unknown ? [] : [c.asc])].forEach(l => { if (p.lon !== l && angleDiff(p.lon, l) <= 8) s += 2; });
      solid.forEach(q => { if (q !== p) { const d = angleDiff(p.lon, q.lon); if ([0, 60, 90, 120, 180].some(x => Math.abs(d - x) <= 6)) s += 0.5; } });
      score[p.key] = s;
    });
    const top = Object.entries(score).sort((a, b) => b[1] - a[1]).slice(0, 3);
    const signCount = {}; c.points.slice(0, 10).filter(sure).forEach(p => { const s = signIndex(p.lon); signCount[s] = (signCount[s] || 0) + (p.key === 'Sun' || p.key === 'Moon' ? 2 : 1); }); if (!unknown) signCount[signIndex(c.asc)] = (signCount[signIndex(c.asc)] || 0) + 2;
    const topSign = Object.entries(signCount).sort((a, b) => b[1] - a[1])[0];

    const html = `<div class="astro-rulers two-col">
<div class="card pad"><h2 class="card-title">⌂ Ev yöneticileri</h2>${unknown || !cs ? '<p class="hint">Ev yöneticileri için doğum ' + (c.noPlace ? 'yeri' : 'saati') + ' gerekir.</p>' : cs.map((cu, i) => { const r = by(RUL[signIndex(cu)]); if (!r) return ''; const h = house(r.lon); return `<details class="rul-row"><summary class="ae-row"><span><b>${i + 1}.</b> ${signs[signIndex(cu)][1]}︎ → ${r.symbol} ${e(r.name)} ${h}. evde</span><small>${e(houseTopics[i].split(' ')[0])} ↔ ${e(houseTopics[h - 1].split(' ')[0].toLocaleLowerCase('tr-TR'))}</small></summary><p class="ap-dig">${e(rulerText(i, h))}</p></details>`; }).join('')}
<p class="hint">Bir evin yöneticisinin bulunduğu ev, o yaşam alanının hangi alanla bağlantılı yaşandığını gösterir. Yorumu görmek için satıra dokun.</p></div>
<div class="card pad"><h2 class="card-title">⛓ Dispositor zinciri</h2>
${chains.some(x => x.type === 'open') ? `<p>Zincir ${[...new Set(chains.filter(x => x.type === 'open').map(x => x.path[x.path.length - 1]))].map(k => e(by(k).name)).join(', ')} gezegeninde kesiliyor: burcu doğum saatine bağlı olduğu için son yönetici söylenmiyor.</p>` : finals.length ? `<p><b>Son yönetici:</b> ${finals.map(k => `${sym(k)} ${e(by(k).name)}`).join(', ')} — haritanın bütün enerjisi sonunda ${finals.length > 1 ? 'bu gezegenlerde' : 'bu gezegende'} toplanıyor.</p>` : '<p>Haritanda tek bir son yönetici yok; zincirler karşılıklı ağırlama döngülerinde birleşiyor.</p>'}
<div class="rul-chains">${chains.map(x => `<span>${x.path.map(sym).join(' → ')}${x.type === 'loop' ? ' ↺' : x.type === 'open' ? ' → ?' : ''}</span>`).join('')}</div>
<h3 class="ap-sub">Baskın gezegenler</h3>${top.map(([k, s], i) => `<p class="ap-dig"><b>${i + 1}. ${sym(k)} ${e(by(k).name)}</b> · ${s} puan — ${e(by(k).domain)}</p>`).join('')}
${topSign ? `<p class="ap-dig"><b>Baskın burç:</b> ${signs[+topSign[0]][1]}︎ ${e(signs[+topSign[0]][0])} — ${e(signs[+topSign[0]][4])}</p>` : ''}
<p class="hint">Puanlama: kendi burcunda +3, ${c.noPlace ? 'Güneş/Ay\'la' : unknown ? 'Güneş\'le' : 'harita yöneticisi +3, köşe evde +2, Güneş/Ay/yükselenle'} kavuşum +2, her ana açı +0,5.${unknown && !c.noPlace ? ' Doğum saatin bilinmediği için Ay puanlanmaz.' : ''} Tek bir evrensel yöntem yoktur; bu bir yorum aracıdır.</p></div></div>`;
    const anchor = inner.querySelector('.astro-structure');
    if (anchor) anchor.insertAdjacentHTML('afterend', html); else inner.insertAdjacentHTML('beforeend', html);
  }
  if (typeof render === 'function') { const base = render; render = function () { const out = base.apply(this, arguments); enhance(); return out; }; }
})();
