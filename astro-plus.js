/*
 * Ay Atlası — doğum haritası derinliği (1. paket).
 *
 * Doğum haritası sayfasına eklenenler (hepsi hesaplanır, yapay zekâ yok):
 *   • Ek noktalar: Kuzey Ay Düğümü ve Güney Ay Düğümü (ortalama), Kara Ay Lilith (ortalama),
 *     Şans Noktası (gündüz/gece doğumuna göre). Her biri burç, derece ve ev ile.
 *   • Açı tablosu: bütün gezegen çiftleri için klasik üçgen tablo; hücreye dokununca
 *     açının adı ve orbu.
 *   • Element ve nitelik dağılımı (ateş/toprak/hava/su · öncü/sabit/değişken) çubuklarla.
 *   • Gezegen konum güçleri (yönetim, yücelme, zarar, düşüş) — geleneksel tablo.
 */
(() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm360 = x => ((x % 360) + 360) % 360;

  // Julian yüzyılı (J2000'den)
  const T = date => (date.getTime() / 864e5 + 2440587.5 - 2451545.0) / 36525;
  const zoff = date => (window.AyZodiac ? window.AyZodiac.offset(date) : 0);
  const meanNode = date => { const t = T(date); return norm360(125.04452 - 1934.136261 * t + 0.0020708 * t * t + t * t * t / 450000 - zoff(date)); };
  const meanLilith = date => { const t = T(date); return norm360(83.3532465 + 4069.0137287 * t - 0.01032 * t * t + 180 - zoff(date)); };

  const POINTS = {
    node: ['☊', 'Kuzey Ay Düğümü', 'büyüme yönün, ruhunun bu hayatta yöneldiği yeni beceriler'],
    snode: ['☋', 'Güney Ay Düğümü', 'doğal yeteneklerin, alışkanlıkların ve rahat bölgen'],
    lilith: ['⚸', 'Kara Ay Lilith', 'bastırılan, sınır tanımayan ve özgür kalmak isteyen yanın'],
    fortune: ['⊗', 'Şans Noktası', 'kendini doğal ve bereketli hissettiğin alan']
  };

  // Geleneksel konum güçleri (gezegen: [yönetim burçları], [yücelme], [zarar], [düşüş]) — burç indeksleri
  const DIGNITY = {
    Sun: [[4], [0], [10], [6]], Moon: [[3], [1], [9], [7]], Mercury: [[2, 5], [5], [8, 11], [11]],
    Venus: [[1, 6], [11], [7, 0], [5]], Mars: [[0, 7], [9], [6, 1], [3]], Jupiter: [[8, 11], [3], [2, 5], [9]],
    Saturn: [[9, 10], [6], [3, 4], [0]]
  };
  const DIG_TXT = ['Yönetiminde', 'Yücelmede', 'Zararda', 'Düşüşte'];
  const DIG_NOTE = ['kendi evinde, rahat ve güçlü ifade bulur', 'onurlu konuk gibi, en parlak hâliyle çalışır', 'yabancı topraklarda, farklı yollar bulmayı öğrenir', 'zorlanır; bilinçli emekle olgunlaşan bir güçtür'];

  const ELEM = { ateş: '#e9a07c', toprak: '#a9c9a4', hava: '#9fc3d8', su: '#a99bd6' };

  function extras(c) {
    const hf = window.AyAstroEngine.housesFor(c), date = c.date, sun = c.points[0].lon, moon = c.points[1].lon, asc = c.asc;
    const node = meanNode(date);
    // Gündüz/gece, "Harita yapısı" kartıyla aynı yoldan: Güneş'in gerçek ufuk yüksekliği. Yükselen–Güneş açısı kutup enlemlerinde
    // ters sonuç veriyordu (Svalbard 21 Haziran gece yarısı, Güneş +12°; Codex 12 Ara tur 19). Hesaplanamazsa eski yol.
    const alt = (() => { try { const A = window.Astronomy, lat = +c.profile?.latitude, lng = +c.profile?.longitude; if (!A?.Horizon || !Number.isFinite(lat) || !Number.isFinite(lng)) return null; const o = new A.Observer(lat, lng, 0), t = A.MakeTime(date), q = A.Equator(A.Body.Sun, t, o, true, true); return A.Horizon(t, o, q.ra, q.dec).altitude; } catch { return null; } })();
    const dayBirth = Number.isFinite(alt) ? alt > 0 : norm360(sun - asc) > 180; // Güneş ufkun üstünde
    const fortune = norm360(dayBirth ? asc + moon - sun : asc + sun - moon);
    return [['node', node], ['snode', norm360(node + 180)], ['lilith', meanLilith(date)], ['fortune', fortune]].map(([k, lon]) => ({ k, lon, house: hf.houseOf(lon), ...(k === 'fortune' ? { day: dayBirth } : {}) })); // day: açıklama hesapla aynı gündüz/gece kararını söylesin (tur 20)
  }

  function grid(points) {
    const P = points.slice(0, 10);
    const cell = (a, b) => {
      const d = angleDiff(a.lon, b.lon);
      for (const [name, exact, orb] of natalAspectTypes) if (holdsDay(a, b, exact, orb)) { const day = dayAspect(a, b, exact); return { name, orb: Math.abs(d - exact), near: !!(day || a.text || b.text), day }; }
      return null;
    };
    const glyph = { Kavuşum: '☌', Altmışlık: '⚹', Kare: '□', Üçgen: '△', Karşıt: '☍' };
    let rows = '';
    for (let i = 1; i < P.length; i++) {
      rows += `<tr><th>${P[i].symbol}</th>`;
      for (let j = 0; j < P.length - 1; j++) {
        if (j >= i) { rows += '<td class="ag-off"></td>'; continue; }
        const a = cell(P[i], P[j]);
        rows += a ? `<td class="ag-on ag-${(a.name || '').toLocaleLowerCase('tr-TR')}" title="${e(P[i].name)} ${e(a.name)} ${e(P[j].name)} · ${a.day ? `saate göre ${a.day.min.toFixed(1)}–${a.day.max.toFixed(1)}°` : a.near ? 'yaklaşık' : a.orb.toFixed(1) + '°'}">${glyph[a.name] || a.name[0]}<small>${a.near ? '≈' : a.orb.toFixed(0) + '°'}</small></td>` : '<td></td>';
      }
      rows += '</tr>';
    }
    return `<table class="aspect-grid"><thead><tr><th></th>${P.slice(0, -1).map(p => `<th>${p.symbol}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`;
  }

  function enhance() {
    if (typeof state === 'undefined' || state.view !== 'natal' || !mystic.chart) return;
    const inner = document.querySelector('#content .content-inner');
    if (!inner || inner.querySelector('.astro-plus')) return;
    const c = mystic.chart, unknown = !!c.profile?.unknownTime;
    const ex = extras(c).filter(x => !unknown || x.k !== 'fortune'), ev = x => x.house ? ` · ${x.house}. ev` : '', pos = x => { if (!unknown) return signText(x.lon); /* saatsizken düğüm ve Lilith de gün içinde kayar: günün iki ucu */ const L = birthDay(c.profile).map((t, i) => { const d = new Date(i ? t - 1 : t), l = x.k === 'lilith' ? meanLilith(d) : meanNode(d); return norm360(x.k === 'snode' ? l + 180 : l); }), s = [...new Set(L.map(signIndex))]; if (s.length > 1) return s.map(i => `${signs[i][1]} ${signs[i][0]}`).join(' ya da '); const f = L.map(l => Math.floor(l % 30)).sort((p, q) => p - q); return `${signs[s[0]][1]} ${signs[s[0]][0]} ${f[0] === f[1] ? f[0] : f[0] + '–' + f[1]}°`; }, evNot = window.AyAstroEngine.houseNote(window.AyAstroEngine.housesFor(c));
    // Ek noktaları yerleşimler listesine ekle
    const list = [...inner.querySelectorAll('.natal-details .card')][0];
    if (list) list.insertAdjacentHTML('beforeend', ex.map(x => `<div class="placement-row"><span>${POINTS[x.k][0]} ${POINTS[x.k][1]}</span><b>${pos(x)}${ev(x)}</b></div>`).join(''));

    const counts = { ateş: 0, toprak: 0, hava: 0, su: 0 }, modes = { Öncü: 0, Sabit: 0, Değişken: 0 };
    c.points.slice(0, 10).forEach((p, i) => { if (!sure(p)) return; const s = signs[signIndex(p.lon)], w = i < 2 ? 2 : 1; counts[s[2]] += w; modes[s[3]] += w; });
    if (!unknown) { const asS = signs[signIndex(c.asc)]; counts[asS[2]] += 2; modes[asS[3]] += 2; }
    const tot = Object.values(counts).reduce((a, b) => a + b, 0);
    const dig = c.points.slice(0, 7).filter(sure).map(p => { const si = signIndex(p.lon), d = DIGNITY[p.key]; const k = d ? d.findIndex(arr => arr.includes(si)) : -1; return k >= 0 ? { p, k } : null; }).filter(Boolean);

    const anchor = [...inner.querySelectorAll('.card')].find(x => x.querySelector('.aspects-grid'));
    const html = `<div class="astro-plus">
<div class="two-col">
<div class="card pad"><h2 class="card-title">☊ Ek noktalar</h2>${ex.map(x => `<div class="ap-point"><b>${POINTS[x.k][0]} ${POINTS[x.k][1]} · ${pos(x)}${ev(x)}</b><p>${e(POINTS[x.k][2][0].toLocaleUpperCase('tr-TR') + POINTS[x.k][2].slice(1))}; ${e(signs[signIndex(x.lon)][4])} temaları${!x.house ? '' : ` ve ${e(houseTopics[x.house - 1].toLocaleLowerCase('tr-TR'))} alanı`} üzerinden.</p></div>`).join('')}<p class="hint">Ay Düğümleri ve Lilith ortalama konumlarıyla hesaplanır.${unknown ? '' : ` Şans Noktası ${ex.find(x => x.k === 'fortune')?.day ? 'gündüz' : 'gece'} doğumu formülüyle bulunur.${evNot ? ' ' + evNot : ''}`}</p></div>
<div class="card pad"><h2 class="card-title">◐ Element ve nitelik</h2>
<div class="ap-bars">${Object.entries(counts).map(([k, v]) => `<div class="cal-bar"><span>${e(k[0].toLocaleUpperCase('tr-TR') + k.slice(1))}</span><i style="--w:${Math.round(v / tot * 100)}%;--mc:${ELEM[k]}"></i><b>${v}</b></div>`).join('')}</div>
<div class="ap-bars">${Object.entries(modes).map(([k, v]) => `<div class="cal-bar"><span>${e(k)}</span><i style="--w:${Math.round(v / tot * 100)}%;--mc:var(--gold)"></i><b>${v}</b></div>`).join('')}</div>
<p class="hint">Güneş${unknown ? ' ve Ay' : ', Ay ve yükselen'} iki puan, diğer gezegenler bir puan sayılır.${c.points.some(p => !sure(p)) ? ` Burcu o gün değişen ${c.points.filter(p => !sure(p)).map(p => e(p.name)).join(', ')} sayılmadı.` : ''}</p>
${dig.length ? `<h3 class="ap-sub">Konum güçleri</h3>${dig.map(({ p, k }) => `<p class="ap-dig"><b>${p.symbol} ${e(p.name)} · ${DIG_TXT[k]}</b> — ${e(signs[signIndex(p.lon)][0])} burcunda ${DIG_NOTE[k]}.</p>`).join('')}` : ''}
</div></div>
<div class="card pad"><h2 class="card-title">✶ Açı tablosu</h2><div class="ag-wrap">${grid(c.points)}</div><p class="hint">☌ kavuşum · ⚹ altmışlık · □ kare · △ üçgen · ☍ karşıt. Küçük sayı orbdur (derece).</p></div>
</div>`;
    if (anchor) anchor.insertAdjacentHTML('beforebegin', html); else inner.insertAdjacentHTML('beforeend', html);
  }

  if (typeof render === 'function') {
    const base = render;
    render = function () { const out = base.apply(this, arguments); enhance(); return out; };
  }
  window.AyAstroPlus = { meanNode, meanLilith };
})();
