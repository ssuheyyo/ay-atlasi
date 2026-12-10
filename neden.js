/*
 * Ay Atlası — "Neden bu sonuç?" (doğum haritası).
 * Haritadaki bir sonuca (yerleşim, Büyük Üçlü, köşe, ev, açı) dokununca üç ayrı bölüm açılır:
 *   Hesap      : ölçülen değer (boylam, burç dilimi, ev sınırları, açının derecesi), hangi ayarla bulunduğu.
 *   Ne kadar kesin? : doğum saati kaç dakika farklı olsaydı sonucun değişeceği; saati/yeri bilinmeyen haritada neyin yaklaşık olduğu.
 *   Yorum      : astrolojik gelenekten gelen anlam. Ölçüm değildir.
 * Ayrıca harita çarkının altında "Bu harita nasıl hesaplandı?" özeti durur.
 * Hesaplar ekrandaki haritanın kendisinden (mystic.chart) yapılır; yeni bir hesap motoru yoktur.
 */
(() => {
  if (typeof render !== 'function' || typeof mystic === 'undefined') return;
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const n360 = x => ((x % 360) + 360) % 360;
  const num = (x, d = 2) => x.toFixed(d).replace('.', ',');
  const dm = x => `${Math.floor(x)}°${String(Math.floor((x % 1) * 60)).padStart(2, '0')}′`; // haritadaki gibi aşağı kesilir
  const inSign = lon => `${signs[signIndex(lon)][1]} ${signs[signIndex(lon)][0]} ${dm(n360(lon) % 30)}`;
  const E = () => window.AyAstroEngine;
  const sid = () => !!window.AyZodiac?.sidereal?.();
  const sysName = h => E()?.SYSTEMS?.[h.effectiveSystem] || 'Tam Burç';

  // Saat ve yer kayıttan okunur: yeri eksik haritada c.profile yer tutucudur (saatsiz gibi görünür).
  function facts(c) {
    const r = (typeof profileItem === 'function' && profileItem()?.data) || c.profile;
    const gap = v => v === null || v === undefined || v === '' || !Number.isFinite(Number(v));
    return { r, unknown: !!r.unknownTime, noPlace: !!c.noPlace || gap(r.latitude) || gap(r.longitude) };
  }
  const at = (c, m) => new Date(c.date.getTime() + m * 6e4);
  const pos = (key, d) => astronomyPosition(key, d);
  // Ekrandaki haritanın verilen dakika kadar kaydırılmış hâli (yalnız saate bağlı değerler).
  function moved(c, min) {
    const date = at(c, min), lat = c.profile.latitude, lon = c.profile.longitude;
    const asc = ascendant(date, lat, lon), mc = midheaven(date, lon);
    return { ...c, date, asc, mc, first: signIndex(asc) };
  }
  // Sonuç, saat kaç dakika ileri/geri olsaydı değişirdi? 3 saate kadar; önce 2'şer, sonra dakika dakika.
  function window_(same, limit = 180) {
    const out = {};
    for (const dir of [1, -1]) {
      let ok = 0, bad = 0;
      for (let m = 2; m <= limit; m += 2) { if (!same(dir * m)) { bad = m; break; } ok = m; }
      if (bad) for (let m = ok + 1; m <= bad; m++) if (!same(dir * m)) { out[dir > 0 ? 'later' : 'earlier'] = m; break; }
    }
    return out;
  }
  // Hız: bir değer 3 saatte en çok ne kadar oynar? Sınıra uzaklığı bunun iki katından fazlaysa tarama gerekmez (Plüton gibi yavaşlar).
  // Güvenli: 3 saatte gezegen hareketi ya tek yönlüdür ya da duraklama anında ikinci derecedendir; ikisinde de en büyük sapma uçlardadır.
  const reach = f => Math.max(...[180, -180].map(m => Math.abs(((f(m) - f(0) + 540) % 360) - 180)));
  const far = (gap, f) => gap > 2 * reach(f) + 1e-3;
  const minutes = m => m >= 60 ? `${Math.floor(m / 60)} saat${m % 60 ? ' ' + (m % 60) + ' dakika' : ''}` : `${m} dakika`;
  function timeLine(w, what, verb = 'değişirdi', still = 'değişmezdi') {
    const parts = [];
    if (w.earlier) parts.push(`${minutes(w.earlier)} erken`);
    if (w.later) parts.push(`${minutes(w.later)} geç`);
    if (!parts.length) return `Doğum saati 3 saate kadar farklı olsa da ${what} ${still}.`;
    const close = Math.min(w.earlier || 1e9, w.later || 1e9) <= 15;
    return `Doğum saati yaklaşık ${parts.join(' ya da ')} olsaydı ${what} ${verb}.${close ? ' Sınıra yakın: saatin dakikasına kadar doğru olduğundan emin değilsen bu sonucu kesin sayma.' : ''}`;
  }
  const houses = c => E()?.housesFor(c) || { cusps: c.houses, houseOf: lon => (signIndex(lon) - c.first + 12) % 12 + 1, effectiveSystem: 'whole' };
  const lonLine = lon => sid()
    ? `Sideral boylam ${num(lon)}°: tropikal boylamdan Lahiri ayanamsası (${num(window.AyZodiac.ayan(mystic.chart.date))}°) çıkarıldı.`
    : `Boylam ${num(lon)}° (tropikal: 0° Koç = ilkbahar ekinoksu).`;
  const signLine = lon => { const i = signIndex(lon); return `Burç: ${inSign(lon)}. Her burç 30°'lik bir dilimdir; ${signs[i][0]} ${i * 30}°–${i * 30 + 30}° arası.`; };
  function houseLine(c, lon) {
    const h = houses(c), k = h.houseOf(lon), a = h.cusps[k - 1], b = h.cusps[k % 12];
    return { k, text: `Ev: ${k}. ev (${sysName(h)}). ${k}. evin başı ${inSign(a)}, ${k % 12 + 1}. evin başı ${inSign(b)}; bu nokta ikisinin arasında.` };
  }

  /* ---------- Hedefler ---------- */
  function about(c, key) {
    const { unknown, noPlace } = facts(c), P = c.points;
    const calc = [], sure_ = [], meaning = [];
    let title = '', eyebrow = '';
    const angle = { asc: ['Yükselen', 0, 'asc'], dsc: ['Alçalan', 180, 'asc'], mc: ['Tepe noktası (MC)', 0, 'mc'], ic: ['Gök tabanı (IC)', 180, 'mc'] };
    if (key.startsWith('p:')) {
      const p = P[+key.slice(2)]; if (!p) return null;
      title = `${p.symbol} ${p.name}`; eyebrow = sure(p) && !p.span ? inSign(p.lon) : signNames(p);
      const i = signIndex(p.lon), hour = Math.abs(((pos(p.key, at(c, 60)) - p.lon + 540) % 360) - 180);
      if (unknown && !sure(p)) calc.push(`Doğum saati bilinmediği için ${p.name} günün başındaki ve sonundaki konumlarına bakıldı: o gün ${signNames(p)} burçlarında bulundu.`);
      else if (unknown && p.text) calc.push(`Doğum saati bilinmediği için ${p.name} için derece verilmez; o gün boyunca ${signNames(p)} burcundaydı.`);
      else if (unknown && p.samples) {
        // Öğle konumu ve saatlik hızdan tahmin yerine o günün gerçek aralığı (Codex: saatlerin geri alındığı gün başlangıç öğleden ~33′ uzaktaydı, panel ±0°30′ diyordu).
        const f = p.samples.map(x => n360(x) % 30), lo = Math.min(...f), hi = Math.max(...f);
        calc.push(`Doğum saati bilinmediği için tek bir boylam verilmez: ${p.name} doğduğun gün (yerel gece yarısından gece yarısına) ${signs[i][0]} ${dm(lo)} ile ${dm(hi)} arasındaydı.${sid() ? ' Sideral: Lahiri ayanamsası çıkarıldı.' : ''}`, `Her burç 30°'lik bir dilimdir; ${signs[i][0]} ${i * 30}°–${i * 30 + 30}° arası.`);
      }
      else { calc.push(lonLine(p.lon), signLine(p.lon)); if (!noPlace) calc.push(houseLine(c, p.lon).text); }
      if (unknown) sure_.push(sure(p) ? `${p.name} doğduğun gün boyunca aynı burçtaydı; burcu saatten bağımsız olarak kesin.` : `Hangisi olduğu doğum saatine bağlı. Saatini öğrenirsen tek sonuca iner.`);
      else {
        const f = m => pos(p.key, at(c, m)), edge = Math.min(n360(p.lon) % 30, 30 - n360(p.lon) % 30);
        sure_.push(`${p.name} saatte yaklaşık ${dm(hour)} ilerler. ${timeLine(far(edge, f) ? {} : window_(m => signIndex(f(m)) === i), 'burcu')}`);
        if (!noPlace) { const k = houseLine(c, p.lon).k; sure_.push(timeLine(window_(m => { const x = moved(c, m); return houses(x).houseOf(pos(p.key, x.date)) === k; }), 'evi')); }
      }
      meaning.push(pointMeaning(p));
    } else if (angle[key]) {
      if (unknown || noPlace) return null;
      const [name, add, base] = angle[key], lon = n360(c[base] + add), i = signIndex(lon);
      title = name; eyebrow = inSign(lon);
      calc.push(lonLine(lon), signLine(lon));
      calc.push(base === 'asc'
        ? `${name === 'Yükselen' ? 'Yükselen' : 'Alçalan (yükselenin tam karşısı)'}: doğum anında doğu ufkunun ekliptiği kestiği nokta${add ? 'nın karşısı' : ''}. Doğum yeri (${num(c.profile.latitude)}°, ${num(c.profile.longitude)}°) ve o andaki yerel yıldız zamanından bulunur.`
        : `${add ? 'Gök tabanı (tepe noktasının tam karşısı)' : 'Tepe noktası'}: doğum anında yerin meridyeninin ekliptiği kestiği nokta. Boylam ve yerel yıldız zamanından bulunur; enlemden bağımsızdır.`);
      sure_.push(timeLine(window_(m => signIndex(n360(moved(c, m)[base] + add)) === i), 'burcu'));
      sure_.push('Yükselen yaklaşık 4 dakikada 1° ilerler; bu yüzden en çok doğum saatine bağlı sonuçtur.');
      if (key === 'asc') meaning.push(`Yükselen ${signs[i][0]}: İlk izleniminde ${signs[i][4]} temaları öne çıkabilir.`);
      else if (key === 'mc') meaning.push(`MC ${signs[i][0]}: Görünür hedeflerinde ${signs[i][4]} araştırmaya değer.`);
      else meaning.push(add && base === 'asc' ? `Alçalan ${signs[i][0]}: yakın ilişkilerde ${signs[i][4]} temalarını arayabilirsin.` : `IC ${signs[i][0]}: köklerin ve iç dünyan ${signs[i][4]} temalarıyla anlatılabilir.`);
    } else if (key.startsWith('h:')) {
      if (unknown || noPlace) return null;
      const k = +key.slice(2) + 1, h = houses(c), a = h.cusps[k - 1], b = h.cusps[k % 12], i = signIndex(a);
      title = `${k}. ev`; eyebrow = inSign(a);
      calc.push(lonLine(a), `${k}. ev ${inSign(a)} ile ${k % 12 + 1}. evin başı ${inSign(b)} arasındaki ${dm(n360(b - a))}'lik dilim (${sysName(h)}).`);
      if (h.fallbackReason === 'polar') calc.push('Placidus bu enlemde hesaplanamadığı için Tam Burç kullanıldı.');
      const inside = P.filter(p => sure(p) && !p.span && h.houseOf(p.lon) === k);
      calc.push(inside.length ? `Bu evdeki gezegenler: ${inside.map(p => `${p.symbol} ${p.name}`).join(', ')}.` : 'Bu evde gezegen yok; ev yine de başındaki burçla okunur.');
      sure_.push(timeLine(window_(m => signIndex(houses(moved(c, m)).cusps[k - 1]) === i), 'evin başladığı burç'));
      meaning.push(`${k}. ev: ${houseTopics[k - 1]}. Başlangıcı ${signs[i][0]}: bu alanda ${signs[i][4]} temaları öne çıkabilir.`);
    } else if (key.startsWith('a:')) {
      const a = natalAspects(P, natalAspectTypes)[+key.slice(2)]; if (!a) return null;
      const t = natalAspectTypes.find(x => x[0] === a.name), approx = !!(a.a.span || a.b.span || !sure(a.a) || !sure(a.b));
      title = `${a.a.symbol} ${a.a.name} · ${a.name} · ${a.b.symbol} ${a.b.name}`; eyebrow = approx ? 'yaklaşık' : `${dm(a.orb)} sapma`;
      if (approx && a.day) { eyebrow = `saate göre ${dm(a.day.min)}–${dm(a.day.max)}`; calc.push(`Doğum saati bilinmediği için tek bir sapma verilmez. İki gezegen gün boyu aynı saatlerde karşılaştırıldı: sapma ${dm(a.day.min)} ile ${dm(a.day.max)} arasında. ${a.name} tam ${t[1]}°, kabul edilen en çok sapma ${t[2]}°; açı günün her saatinde bu sınırın içinde kaldığı için gösteriliyor.`); }
      else if (approx) calc.push(`Doğum saati bilinmediği için derece verilmez. Bu açı, doğduğun günün her saatinde ${t[1]}° ± ${t[2]}° içinde kaldığı için gösteriliyor.`);
      else calc.push(`${a.a.name} ${inSign(a.a.lon)} ile ${a.b.name} ${inSign(a.b.lon)} arası ${num(angleDiff(a.a.lon, a.b.lon))}°.`, `${a.name} tam ${t[1]}°; sapma (orb) ${dm(a.orb)}. Bu açı için kabul edilen en çok sapma ${t[2]}°; haritadaki bütün açı listeleri (özet, tablo, ayrıntı) aynı sınırı kullanır.`);
      if (!approx) { const f = m => { const d = at(c, m); return pos(a.a.key, d) - pos(a.b.key, d); }; sure_.push(timeLine(far(t[2] - a.orb, f) ? {} : window_(m => { const d = at(c, m); return Math.abs(angleDiff(pos(a.a.key, d), pos(a.b.key, d)) - t[1]) <= t[2]; }), 'bu açı', 'sınırın dışına çıkardı', 'sürerdi')); }
      else sure_.push(a.day ? `Açı olası her doğum saatinde geçerli. ${a.day.dir ? `Gün boyu ${a.day.dir} bir açı.` : 'Yaklaşan mı ayrılan mı olduğu doğum saatine bağlı: açı o gün tam oldu ya da yönü değişti.'}` : 'Açı olası her doğum saatinde geçerli; derecesi bilinmiyor.');
      meaning.push(`${a.a.domain.charAt(0).toLocaleUpperCase('tr-TR')}${a.a.domain.slice(1)} ile ${a.b.domain} arasında ${a.meaning}.`);
    } else return null;
    return { title, eyebrow, calc, sure_, meaning };
  }

  function settingsLine(c) {
    const h = houses(c), parts = [sid() ? 'Sideral zodyak (Lahiri)' : 'Tropikal zodyak'];
    const f = facts(c); if (!f.unknown && !f.noPlace) parts.push(`${sysName(h)} evler`);
    return parts.join(' · ');
  }
  const body = (c, x) => `<div class="card pad neden-card"><div class="eyebrow">NEDEN BU SONUÇ? · ${e(x.eyebrow)}</div><h2 class="card-title" id="nedenTitle">${e(x.title)}</h2>
<h3>Hesap</h3><ul>${x.calc.map(t => `<li>${e(t)}</li>`).join('')}</ul>
<h3>Ne kadar kesin?</h3><ul>${x.sure_.map(t => `<li>${e(t)}</li>`).join('')}</ul>
<h3>Yorum</h3><p>${e(x.meaning.join(' '))}</p><p class="hint">Hesap ölçülebilir; yorum astrolojik gelenekten gelir ve kesinlik iddia etmez.</p>
<p class="hint">Ayar: ${e(settingsLine(c))}. Zodyakı ve ev sistemini haritadaki "Evler ve açılar" kartından değiştirebilirsin.</p>
<div class="ob-choice"><button class="soft-btn" data-neden-close>Kapat</button></div></div>`;
  function open(key) {
    const c = mystic.chart; if (!c) return;
    const x = about(c, key); if (!x) return;
    document.getElementById('nedenModal')?.remove();
    const m = document.createElement('div');
    m.id = 'nedenModal'; m.className = 'atlas-overlay'; m.dataset.key = key; m.dataset.title = x.title;
    m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'nedenTitle');
    m.innerHTML = body(c, x);
    m.addEventListener('click', ev => { if (ev.target === m || ev.target.closest('[data-neden-close]')) m.remove(); });
    document.body.appendChild(m);
    // Odak a11y.js'te: kapatma düğmesine geçer, pencere kapanınca dokunulan sonuca döner.
  }

  /* ---------- "Bu harita nasıl hesaplandı?" ---------- */
  function how(c) {
    const { r: p, unknown, noPlace } = facts(c), list = [];
    if (unknown) list.push(`Doğum saati bilinmiyor: gökyüzü ${e(p.date)} gününün yerel öğlenine göre kuruldu. Gün içinde burç değiştiren gezegenler iki olasılıkla gösterilir; yükselen, MC ve evler gizlenir.`);
    else {
      const off = Math.round(timezoneOffsetMs(c.date, p.timezone) / 6e4), sign = off < 0 ? '−' : '+', hh = Math.floor(Math.abs(off) / 60), mm = Math.abs(off) % 60;
      const iso = c.date.toISOString(), utc = (iso.slice(0, 10) === p.date ? '' : iso.slice(0, 10) + ' ') + iso.slice(11, 16);
      list.push(`Doğum anı: ${e(p.date)} ${e(p.time)} (${p.timezone ? e(p.timezone) + ', ' : 'bu cihazın saat dilimi, '}UTC${sign}${hh}${mm ? ':' + String(mm).padStart(2, '0') : ''}) = ${utc} UTC. O tarihteki yaz/kış saati uygulaması hesaba katıldı.`);
    }
    list.push(noPlace ? 'Doğum yeri eksik: yükselen, MC ve evler hesaplanmadı.' : unknown ? 'Doğum yeri kayıtlı; saat bilinmediği için yükselen ve evlerde kullanılmadı.' : `Doğum yeri: ${e(p.city || '')}${p.city ? ' · ' : ''}${num(+p.latitude)}° enlem, ${num(+p.longitude)}° boylam.`);
    list.push(sid() ? `Zodyak: sideral. Bütün boylamlardan Lahiri ayanamsası (${num(window.AyZodiac.ayan(c.date))}°) çıkarılır.` : 'Zodyak: tropikal. Burçlar mevsimlere göre; 0° Koç ilkbahar ekinoksudur.');
    if (!unknown && !noPlace) list.push(`Ev sistemi: ${e(sysName(houses(c)))}.${houses(c).fallbackReason === 'polar' ? ' Placidus bu enlemde hesaplanamadığı için Tam Burç kullanıldı.' : ''}`);
    list.push('Gezegenler Astronomy Engine ile bu cihazda, yer merkezli görünür konum olarak hesaplanır. Yükselen ve evler, 40 örnek doğumda bağımsız bir hesapla (Swiss Ephemeris) karşılaştırıldı: çoğunda fark 0,01°\'nin altındaydı, iki eski tarihli Placidus örneğinde yaklaşık 0,014–0,016° çıktı (ikisi de bir yay dakikasından, 0,017°, küçük). Bu bir örnek denetimdir; her doğum için garanti değildir.');
    list.push('Haritadaki bir sonuca (yerleşim, köşe, ev, açı) dokununca neden öyle çıktığını ve ne kadar kesin olduğunu görürsün.');
    return `<details class="letter-how neden-how"><summary>Bu harita nasıl hesaplandı?</summary><ul>${list.map(t => `<li>${t}</li>`).join('')}</ul></details>`;
  }

  function mark(el, key, label) {
    if (!el || el.dataset.neden) return;
    el.dataset.neden = key; el.classList.add('neden-hedef'); el.tabIndex = 0; el.setAttribute('role', 'button');
    el.setAttribute('aria-label', `${label}: neden bu sonuç?`);
  }
  function enhance() {
    if (state.view !== 'natal' || !mystic.chart) return;
    const c = mystic.chart, root = document.getElementById('content'); if (!root) return;
    const { unknown, noPlace } = facts(c);
    const wheel = root.querySelector('.birth-wheel-wrap');
    if (wheel && !wheel.querySelector('.neden-how')) wheel.insertAdjacentHTML('beforeend', how(c));
    const big = root.querySelectorAll('.natal-big3 .card');
    mark(big[0], 'p:0', 'Güneş burcu'); mark(big[1], 'p:1', 'Ay burcu'); if (!unknown && !noPlace) mark(big[2], 'asc', 'Yükselen');
    const rows = [...root.querySelectorAll('.natal-details .card:first-child .placement-row')];
    c.points.forEach((p, i) => mark(rows[i], 'p:' + i, p.name));
    if (!unknown && !noPlace) { mark(rows[c.points.length], 'asc', 'Yükselen'); mark(rows[c.points.length + 1], 'mc', 'Tepe noktası'); }
    root.querySelectorAll('.aspects-grid .aspect-item').forEach((el, i) => mark(el, 'a:' + i, el.querySelector('b')?.textContent || 'Açı'));
    // Ayrıntılı listedeki majör açılar da aynı kuraldan gelir; özete girmeyenlerin (en yakın 18'in dışı) sınırı da buradan açılır.
    const all = natalAspects(c.points, natalAspectTypes);
    root.querySelectorAll('.ae-asp .ae-row:not(.minor)').forEach(el => {
      const s = el.querySelector('span')?.textContent || '', kind = (el.querySelector('small')?.textContent || '').split(' · ')[0];
      const i = all.findIndex(a => a.name === kind && s.startsWith(`${a.a.symbol} ${a.a.name} `) && s.endsWith(` ${a.b.symbol} ${a.b.name}`));
      if (i >= 0) mark(el, 'a:' + i, `${all[i].a.name} · ${all[i].name} · ${all[i].b.name}`);
    });
    if (!unknown && !noPlace) {
      root.querySelectorAll('.houses-grid').forEach(g => [...g.children].forEach((el, i) => mark(el, 'h:' + i, `${i + 1}. ev`)));
      const keys = ['asc', 'dsc', 'mc', 'ic'], names = ['Yükselen', 'Alçalan', 'Tepe noktası', 'Gök tabanı'];
      root.querySelectorAll('.ae-angles > div').forEach((el, i) => keys[i] && mark(el, keys[i], names[i]));
    }
  }
  document.addEventListener('click', ev => {
    const t = ev.target.closest('[data-neden]'); if (!t || ev.target.closest('a, button, select, input, summary')) return;
    open(t.dataset.neden);
  });
  document.addEventListener('keydown', ev => { // yakalama evresi: üstteki pencere Neden ise yalnız o kapanır
    if (ev.key !== 'Escape') return; const all = document.querySelectorAll('.atlas-overlay'), top = all[all.length - 1];
    if (top?.id === 'nedenModal') { top.remove(); ev.stopImmediatePropagation(); }
  }, true);
  document.addEventListener('keydown', ev => {
    const t = ev.target.closest?.('[data-neden]'); if (!t || (ev.key !== 'Enter' && ev.key !== ' ') || ev.target.closest('a, button, select, input, textarea, summary')) return;
    ev.preventDefault(); open(t.dataset.neden);
  });
  window.AyNeden = { about, open };
  const base = render;
  // Pencere açıkken ekran yeniden çizilirse (örn. eşitleme başka cihazdan kayıt getirdi) pencere yerinde güncellenir:
  // kaldırılıp yeniden eklenmez, böylece üstündeki pencereler ve odak sırası bozulmaz. Aynı sonuç artık yoksa kapanır.
  render = function () {
    const out = base.apply(this, arguments); enhance();
    const m = document.getElementById('nedenModal'); if (!m) return out;
    const c = state.view === 'natal' && mystic.chart, x = c && about(c, m.dataset.key);
    if (!x || x.title !== m.dataset.title) { m.remove(); return out; } // açı sırası değişip anahtar başka açıyı gösterse de kapanır
    const inside = m.contains(document.activeElement);
    m.innerHTML = body(c, x); if (inside) m.querySelector('[data-neden-close]')?.focus({ preventScroll: true });
    return out;
  };
})();
