/*
 * Ay Atlası — doğum haritası derinliği (2. paket, ChatGPT'nin eksik listesinden).
 *
 *   H01/H02/H04/H11  Ev sistemi seçimi: Tam Burç (varsayılan), Placidus, Eşit Ev, Porphyry.
 *                    Seçim haritaya özel değil, kullanıcı ayarıdır (eşitlenir). Placidus
 *                    kutup bölgelerinde hesaplanamazsa haber verilir, sessizce geçiş yapılmaz.
 *   B03/B10          ASC, DSC, MC, IC ve seçilen sistemin 12 ev başlangıcı tablosu.
 *   B09              Yerleşimlerde retro (℞) işareti ve seçilen sisteme göre ev.
 *   D02/D03/D04      Yaklaşan / ayrılan açılar, tam açıdan sapma (derece-dakika),
 *                    isteğe bağlı minör açılar (30°, 45°, 135°, 150°).
 *   D09–D13          Açı kalıpları: stelyum, büyük üçgen, T-kare, büyük kare, yod.
 *   D17              Orta noktalar: bir gezegene 1,5° içinde dokunan gezegen çifti orta noktaları.
 *   A03              Doğum saati bilinmiyor: saate bağlı bilgiler gizlenir, uyarı gösterilir.
 */
(() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const R = Math.PI / 180, n360 = x => ((x % 360) + 360) % 360;
  const dm = x => `${Math.floor(x)}°${String(Math.floor((x % 1) * 60)).padStart(2, '0')}′`; // Neden panelindeki gibi aşağı kesilir (yuvarlama 1′ fark ve "4°60′" veriyordu)

  /* ---------- Ev sistemleri ---------- */
  const SYSTEMS = { whole: 'Tam Burç', placidus: 'Placidus', equal: 'Eşit Ev', porphyry: 'Porphyry' };
  const obliq = date => Astronomy.e_tilt(Astronomy.MakeTime(date)).tobl; // yükselen ve MC ile aynı gerçek eğiklik (mystic.js)
  const raToLon = (ra, eps) => n360(Math.atan2(Math.sin(ra * R), Math.cos(ra * R) * Math.cos(eps * R)) / R);

  // off: seçilen zodyakın kayması. Yükselen ve MC zaten o zodyaktadır; ara başlangıçlar tropikal bulunur, aynı zodyaka getirilir.
  function placidus(c, off = 0) {
    const p = c.profile, eps = obliq(c.date), phi = p.latitude * R;
    if (Math.abs(p.latitude) >= 90 - eps) throw Error('polar'); // kutup dairesi: gezegenler bazen hiç doğmaz ya da batmaz
    const ramc = n360(Astronomy.SiderealTime(c.date) * 15 + Number(p.longitude));
    const cusp = (k, below) => {
      let ra = ramc + (below ? 180 - (1 - k) * 90 : k * 90);
      for (let i = 0; i < 100; i++) {
        const lon = raToLon(ra, eps), dec = Math.asin(Math.sin(eps * R) * Math.sin(lon * R));
        const x = -Math.tan(phi) * Math.tan(dec);
        if (Math.abs(x) > 1) throw Error('polar');
        const dsa = Math.acos(x) / R, nsa = 180 - dsa;
        const next = below ? ramc + 180 - (1 - k) * nsa : ramc + k * dsa;
        if (Math.abs(next - ra) < 1e-7) return raToLon(next, eps);
        ra = next;
      }
      throw Error('polar'); // yakınsamadı
    };
    const h11 = cusp(1 / 3, false), h12 = cusp(2 / 3, false), h2 = cusp(1 / 3, true), h3 = cusp(2 / 3, true);
    const cs = [c.asc, h2, h3, n360(c.mc + 180), n360(h11 + 180), n360(h12 + 180), n360(c.asc + 180), n360(h2 + 180), n360(h3 + 180), c.mc, h11, h12].map((x, i) => i % 3 === 0 ? x : n360(x - off));
    // Evler sırayla tek bir tam tur oluşturmalı; kutup sınırında dizi dolanırsa Placidus geçersizdir.
    const turn = cs.reduce((s, x, i) => s + n360(cs[(i + 1) % 12] - x), 0);
    if (Math.abs(turn - 360) > 1e-6) throw Error('polar');
    return cs;
  }
  function cuspsFor(c, sys) {
    if (sys === 'equal') return Array.from({ length: 12 }, (_, i) => n360(c.asc + i * 30));
    if (sys === 'porphyry') {
      const ic = n360(c.mc + 180), dsc = n360(c.asc + 180);
      const q = (a, b) => n360(b - a);
      const A = q(c.asc, ic), B = q(ic, dsc), C = q(dsc, c.mc), D = q(c.mc, c.asc);
      return [c.asc, c.asc + A / 3, c.asc + 2 * A / 3, ic, ic + B / 3, ic + 2 * B / 3, dsc, dsc + C / 3, dsc + 2 * C / 3, c.mc, c.mc + D / 3, c.mc + 2 * D / 3].map(n360);
    }
    if (sys === 'placidus') { return placidus(c, window.AyZodiac ? window.AyZodiac.offset(c.date) : 0); }
    return Array.from({ length: 12 }, (_, i) => ((c.first + i) % 12) * 30);
  }
  const houseIn = (lon, cs) => { for (let i = 0; i < 12; i++) { const a = cs[i], b = cs[(i + 1) % 12]; if (n360(lon - a) < n360(b - a)) return i + 1; } return 1; };

  // Ortak ev hesabı: ekranlar evi buradan alır. Saat ya da yer bilinmiyorsa ev yoktur (null);
  // seçilen sistem hesaplanamazsa Tam Burç kullanılır ve nedeni fallbackReason'da durur.
  function housesFor(c, sys = state.settings.house_system) {
    if (c.profile?.unknownTime || !Number.isFinite(c.asc) || !Number.isFinite(c.mc)) return { cusps: null, houseOf: () => null, effectiveSystem: null, fallbackReason: c.profile?.unknownTime ? 'unknown-time' : 'no-place' };
    if (typeof sys !== 'string' || !Object.prototype.hasOwnProperty.call(SYSTEMS, sys)) sys = 'whole';
    let cusps, reason = null;
    try { cusps = cuspsFor(c, sys); } catch (_) { reason = 'polar'; sys = 'whole'; cusps = cuspsFor(c, sys); }
    return { cusps, houseOf: lon => houseIn(lon, cusps), effectiveSystem: sys, fallbackReason: reason };
  }
  // Hangi ev sistemi kullanıldı? Tam Burç'ta söylenmez (varsayılan).
  const houseNote = h => h.fallbackReason === 'polar' ? 'Placidus bu enlemde hesaplanamıyor (kutup bölgesi); evler Tam Burç sistemine göre.' : h.effectiveSystem && h.effectiveSystem !== 'whole' ? `Evler seçtiğin ${SYSTEMS[h.effectiveSystem]} sistemine göre.` : '';

  /* ---------- Açılar ---------- */
  // Majör açıların sınırı haritanın tek açı kuralından gelir (mystic.js natalAspectTypes).
  const GLYPH = { Kavuşum: '☌', Altmışlık: '⚹', Kare: '□', Üçgen: '△', Karşıt: '☍' };
  const MAJOR = natalAspectTypes.map(([name, ex, orb]) => [name, ex, orb, GLYPH[name]]);
  const MINOR = [['Yarım altmışlık', 30, 2, '⚺'], ['Yarım kare', 45, 2, '∠'], ['Bir buçuk kare', 135, 2, '⚼'], ['Quincunx', 150, 3, '⚻']];
  /* Doğum anındaki yön (dot: İzmir 13 Kasım 2026 15:00'te Merkür geri gidiyordu, ama sonraki 24 saatin toplamı ileri olduğu için
   * "retro doğan" değil sayılıyordu). Yön doğum anının 1 dk öncesi ve sonrasından ölçülür. Saat bilinmiyorsa günün başı ve sonu
   * da bakılır: gezegen o gün yön değiştirdiyse sonuç 'unsure' (kesin etiket verilmez). Bir günde en çok bir duraklama olur. */
  function motion(c, key) {
    if (key === 'Sun' || key === 'Moon') return 'direct';
    const dir = t => ((astronomyPosition(key, new Date(t + 6e4)) - astronomyPosition(key, new Date(t - 6e4)) + 540) % 360) - 180 < 0;
    const p = c.profile || {};
    if (!p.unknownTime || c.noPlace) return dir(c.date.getTime()) ? 'retro' : 'direct'; // yeri eksik haritada saat bilinir
    const [a, b] = birthDay(p), ends = [a, b - 1].map(dir); // yerel günün gerçek sınırları (yaz saati gece yarısı geçişi dahil)
    return ends[0] && ends[1] ? 'retro' : ends[0] || ends[1] ? 'unsure' : 'direct';
  }
  // Doğum anının bir saniye öncesi ve sonrası: yaklaşan/ayrılan, sapmanın bu iki andaki değerinden (Codex tur 2: kesinleşmeye 1,6 sn kala tek yönlü dakika farkı "ayrılan" diyordu).
  function around(c) {
    const b = new Date(c.date.getTime() - 1000), a = new Date(c.date.getTime() + 1000);
    return c.points.map(p => [astronomyPosition(p.key, b), astronomyPosition(p.key, a)]);
  }
  function aspects(c, withMinor) {
    const sp = around(c), P = c.points, out = [];
    const types = withMinor ? [...MAJOR, ...MINOR] : MAJOR;
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      const d = angleDiff(P[i].lon, P[j].lon);
      for (const [name, ex, orb, g] of types) {
        const o = Math.abs(d - ex);
        if (holdsDay(P[i], P[j], ex, orb)) {
          // Sapma bir saniye sonra öncekinden küçükse yaklaşan açı. Saat bilinmiyorsa (day): gün boyu sapma aralığı; yön yalnız bütün gün aynıysa.
          const o1 = Math.abs(angleDiff(sp[i][0], sp[j][0]) - ex), o2 = Math.abs(angleDiff(sp[i][1], sp[j][1]) - ex), day = dayAspect(P[i], P[j], ex);
          out.push({ a: P[i], b: P[j], name, g, orb: o, applying: o2 < o1, day, minor: MINOR.some(m => m[0] === name) });
          break;
        }
      }
    }
    return out.sort((x, y) => x.orb - y.orb);
  }

  /* ---------- Kalıplar ---------- */
  function patterns(c, asp) {
    const P = c.points.slice(0, 10).filter(p => !loose(p)), out = [];
    const has = (a, b, name) => asp.some(x => x.name === name && ((x.a === a && x.b === b) || (x.a === b && x.b === a)));
    // Stelyum: aynı burçta 3+ gezegen
    const bySign = {};
    c.points.slice(0, 10).filter(sure).forEach(p => { const s = signIndex(p.lon); (bySign[s] = bySign[s] || []).push(p); });
    Object.entries(bySign).forEach(([s, ps]) => { if (ps.length >= 3) out.push({ name: 'Stelyum', glyph: '✺', who: ps, text: `${signs[s][0]} burcunda ${ps.length} gezegen toplanmış: ${signs[s][4]} temaları hayatında yoğun bir odak.` }); });
    const combos = (arr, k) => k === 1 ? arr.map(x => [x]) : arr.flatMap((x, i) => combos(arr.slice(i + 1), k - 1).map(r => [x, ...r]));
    for (const [a, b, d] of combos(P, 3)) {
      if (has(a, b, 'Üçgen') && has(b, d, 'Üçgen') && has(a, d, 'Üçgen')) out.push({ name: 'Büyük üçgen', glyph: '△', who: [a, b, d], text: `${signs[signIndex(a.lon)][2]} elementinde akan bir uyum: doğal yetenek ve kolaylık; bazen de rahatlıkta durma eğilimi.` });
      for (const [x, y, z] of [[a, b, d], [b, d, a], [a, d, b]]) {
        if (has(x, y, 'Karşıt') && has(x, z, 'Kare') && has(y, z, 'Kare')) out.push({ name: 'T-kare', glyph: '⊤', who: [x, y, z], text: `${z.name} odak noktası: ${x.name} ile ${y.name} arasındaki gerilim ${z.domain} üzerinden çözülmek ve harekete geçmek istiyor.` });
        if (has(x, y, 'Altmışlık') && has(x, z, 'Quincunx') && has(y, z, 'Quincunx')) out.push({ name: 'Yod', glyph: 'Y', who: [x, y, z], text: `"Kader parmağı" denen yapı: ${z.name} ucunda, ${z.domain} konusunda sürekli ayar ve özel bir görev hissi.` });
      }
    }
    for (const q of combos(P, 4)) {
      const [a, b, d, f] = q;
      const opp = [[a, b], [a, d], [a, f], [b, d], [b, f], [d, f]].filter(([x, y]) => has(x, y, 'Karşıt')).length;
      const sq = [[a, b], [a, d], [a, f], [b, d], [b, f], [d, f]].filter(([x, y]) => has(x, y, 'Kare')).length;
      if (opp === 2 && sq === 4) out.push({ name: 'Büyük kare', glyph: '✚', who: q, text: 'Dört köşeden gelen güçlü gerilim: büyük dayanıklılık ve sürekli dengeleme becerisi.' });
    }
    return out;
  }

  /* ---------- Orta noktalar ---------- */
  function midpoints(c) {
    const P = c.points.slice(0, 10).filter(p => !loose(p)), out = [];
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      let m = n360((P[i].lon + P[j].lon) / 2);
      if (Math.abs(P[i].lon - P[j].lon) > 180) m = n360(m + 180); // kısa yay (eşitlik karşılaştırması kayan noktada 180° çeviriyordu)
      for (const k of P) {
        if (k === P[i] || k === P[j]) continue;
        const o = angleDiff(m, k.lon);
        if (P[i].samples && P[j].samples && k.samples) { // saatsiz: aynı anlardaki 25 örnekle sapma aralığı; bütün gün geçerli olmalı
          const os = P[i].samples.map((x, s) => { const y = P[j].samples[s]; let mm = n360((x + y) / 2); if (Math.abs(x - y) > 180) mm = n360(mm + 180); return angleDiff(mm, k.samples[s]); });
          const hi = Math.max(...os); if (hi <= 1.5) out.push({ a: P[i], b: P[j], k, m, o, lo: Math.min(...os), hi });
        } else if (o <= 1.5) out.push({ a: P[i], b: P[j], k, m, o });
      }
    }
    return out.sort((x, y) => x.o - y.o).slice(0, 10);
  }

  /* ---------- Sayfaya ekleme ---------- */
  let showMinor = false;
  function enhance() {
    if (typeof state === 'undefined' || state.view !== 'natal' || !mystic.chart) return;
    const inner = document.querySelector('#content .content-inner');
    if (!inner || inner.querySelector('.astro-engine')) return;
    const c = mystic.chart, prof = c.profile || {};
    const unknown = !!prof.unknownTime;
    const hf = housesFor(c), cs = hf.cusps, sys = hf.effectiveSystem, polar = hf.fallbackReason === 'polar';

    // Yerleşim satırları: retro işareti ve seçilen sisteme göre ev
    const rows = [...inner.querySelectorAll('.natal-details .card:first-child .placement-row')];
    c.points.forEach((p, i) => {
      const r = rows[i]; if (!r) return;
      const b = r.querySelector('b');
      const mo = motion(c, p.key);
      if (mo !== 'direct') r.querySelector('span').insertAdjacentHTML('beforeend', mo === 'retro' ? ' <em class="ae-retro" title="Doğum anında geri hareket">℞</em>' : ' <em class="ae-retro" title="Doğduğun gün yön değiştirdi; saatin bilinmediği için retro olup olmadığı kesin değil">℞?</em>');
      if (b) b.textContent = unknown ? posText(p) : `${signText(p.lon)} · ${houseIn(p.lon, cs)}. ev`;
    });
    if (unknown) {
      // Saate bağlı bilgileri gizle
      rows.slice(c.points.length).forEach(r => r.remove());
      inner.querySelectorAll('.natal-big3 .card').forEach((card, i) => { if (i === 2) card.remove(); });
      inner.querySelectorAll('.houses-grid').forEach(g => g.closest('.card')?.remove());
    }

    const asp = aspects(c, showMinor);
    const pats = patterns(c, aspects(c, true));
    const mids = midpoints(c);
    const angles = [['ASC', 'Yükselen', c.asc], ['DSC', 'Alçalan', n360(c.asc + 180)], ['MC', 'Tepe noktası', c.mc], ['IC', 'Gök tabanı', n360(c.mc + 180)]];

    const html = `<div class="astro-engine">
${c.noPlace ? '' : unknown ? '<div class="card pad ae-warn"><b>Doğum saatin bilinmiyor.</b> Yükselen, MC, evler ve Şans Noktası saate bağlı olduğu için gizlendi. Ay bir günde yaklaşık 13° yol alır; Ay\'ın derecesi ve gün içinde değişen açıları gösterilmez.' + (moonSpan(c).length > 1 ? ' Doğduğun gün Ay burç değiştirmiş: Ay burcun ' + moonSpan(c).map(i => signs[i][0]).join(' ya da ') + ' olabilir. Yorumlarda iki olasılığı da görürsün.' : '') + (daySigns(c.profile, 'Sun').length > 1 ? ' O gün Güneş de burç değiştirmiş: Güneş burcun ' + daySigns(c.profile, 'Sun').map(i => signs[i][0]).join(' ya da ') + ' olabilir.' : '') + '</div>' : `
<div class="card pad"><div class="ae-head"><h2 class="card-title">⌂ Evler ve açılar (köşeler)</h2>
<label class="ae-sys">Ev sistemi <select id="houseSystem">${Object.entries(SYSTEMS).map(([k, v]) => `<option value="${k}" ${k === sys ? 'selected' : ''}>${v}</option>`).join('')}</select></label></div>
${polar ? '<p class="ae-warn">Placidus bu enlemde hesaplanamıyor (kutup bölgesi); Tam Burç sistemi gösteriliyor.</p>' : ''}
<div class="ae-angles">${angles.map(([k, l, v]) => `<div><b>${k}</b><small>${l}</small><span>${signText(v)}</span></div>`).join('')}</div>
<div class="houses-grid ae-cusps">${cs.map((v, i) => `<div><b>${i + 1}. ev · ${signText(v)}</b><small>${houseTopics[i]}</small></div>`).join('')}</div>
<p class="hint">${sys === 'whole' ? 'Tam Burç sisteminde her ev bir burcun tamamıdır; MC her zaman 10. evin başı olmayabilir.' : sys === 'placidus' ? 'Placidus: ev başlangıçları gezegenlerin gündüz ve gece yaylarının zamanla bölünmesiyle bulunur.' : sys === 'equal' ? 'Eşit Ev: 1. ev yükselen derecesinden başlar, her ev tam 30°.' : 'Porphyry: dört köşe arasındaki her çeyrek üç eşit parçaya bölünür.'}</p></div>`}
<div class="card pad"><div class="ae-head"><h2 class="card-title">✶ Açılar ayrıntılı</h2><label class="motion-setting"><input id="minorAspects" type="checkbox" ${showMinor ? 'checked' : ''}> Minör açılar</label></div>
<div class="ae-asp">${asp.slice(0, 30).map(a => `<div class="ae-row ${a.minor ? 'minor' : ''}"><span>${a.a.symbol} ${e(a.a.name)} <b>${a.g}</b> ${a.b.symbol} ${e(a.b.name)}</span><small>${e(a.name)} · ${a.day ? `${dm(a.day.min)}–${dm(a.day.max)} · ${a.day.dir || 'yön saate bağlı'}` : a.a.text || a.b.text ? 'yaklaşık' : `${dm(a.orb)} · ${a.applying ? 'yaklaşan' : 'ayrılan'}`}</small></div>`).join('')}</div>
<p class="hint">Yaklaşan açılar doğum anında henüz tam hâle gelmekte olan, daha güçlü hissedildiği düşünülen açılardır.</p></div>
${pats.length ? `<div class="card pad"><h2 class="card-title">✺ Harita kalıpları</h2>${pats.map(p => `<div class="ap-point"><b>${p.glyph} ${e(p.name)} · ${p.who.map(w => w.symbol + ' ' + e(w.name)).join(', ')}</b><p>${e(p.text)}</p></div>`).join('')}</div>` : ''}
${mids.length ? `<div class="card pad"><h2 class="card-title">◎ Orta noktalar</h2>${mids.map(m => `<div class="ae-row"><span>${m.a.symbol}/${m.b.symbol} = ${m.k.symbol} ${e(m.k.name)}</span><small>${m.a.text || m.b.text || m.k.text ? 'yaklaşık' : m.hi != null ? (m.hi - m.lo < 1 / 60 ? `${dm(m.lo)} orb` : `${dm(m.lo)}–${dm(m.hi)} orb · doğum saatine göre`) : `${signText(m.m)} · ${dm(m.o)} orb`}</small></div>`).join('')}<p class="hint">İki gezegenin tam ortasındaki noktaya üçüncü bir gezegen dokunduğunda bu üç enerji birlikte çalışır.</p></div>` : ''}
</div>`;
    const anchor = inner.querySelector('.astro-plus') || [...inner.querySelectorAll('.card')].find(x => x.querySelector('.aspects-grid'));
    if (anchor) anchor.insertAdjacentHTML('afterend', html); else inner.insertAdjacentHTML('beforeend', html);
  }

  document.addEventListener('change', async ev => {
    if (ev.target.id === 'houseSystem') { try { const { settings } = await window.localApi('settings', { house_system: ev.target.value }); state.settings = settings; } catch (err) { toast(err?.ayLocal ? err.message : 'Ayar kaydedilemedi.'); } render(); } // kaydedilemezse seçici kayıtlı değere döner (Codex 12 Ara tur 16)
    if (ev.target.id === 'minorAspects') { showMinor = ev.target.checked; render(); }
  });

  // Doğum formuna "saatimi bilmiyorum" seçeneği
  function addUnknownToggle() {
    const form = document.getElementById('birthForm');
    if (!form || form.querySelector('#unknownTime')) return;
    const time = form.elements.time;
    const prof = typeof profileItem === 'function' ? profileItem()?.data : null;
    time?.closest('.form-field')?.insertAdjacentHTML('beforeend', `<label class="ae-unknown"><input type="checkbox" id="unknownTime" name="unknownTime" ${prof?.unknownTime ? 'checked' : ''}> Doğum saatimi bilmiyorum</label>`);
  }
  let wasTime = null;
  document.addEventListener('change', ev => {
    if (ev.target.id !== 'unknownTime') return;
    const t = document.getElementById('birthForm')?.elements.time;
    // İşaret kaldırılınca yazılı saat geri gelir; açıp kapatmak saati 12.00'ye çevirmez. Saat formun dışında tutulur (arka plan yeniden çizimi formu yeniler).
    // Geri getirecek saat yoksa (profil zaten saatsiz kayıtlı) alan boş açılır: 12.00 yer tutucusu gerçek saat diye kaydedilmez (Codex).
    if (!t) return; const who = typeof profileItem === 'function' ? profileItem()?.id || '' : '';
    if (ev.target.checked) { wasTime = { v: t.value, who }; t.value = '12:00'; } else { t.value = wasTime && wasTime.who === who ? wasTime.v : ''; wasTime = null; }
  });
  if (typeof render === 'function') {
    const base = render;
    render = function () { const out = base.apply(this, arguments); enhance(); addUnknownToggle(); return out; };
  }
  window.AyAstroEngine = { SYSTEMS, housesFor, houseNote, cuspsFor, houseIn, moonSpan, aspects, patterns, midpoints, motion };
})();
