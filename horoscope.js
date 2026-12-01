/*
 * Ay Atlası — Burç yorumları ve Sayılar (ChatGPT listesi I31, I33, N01, N02, N05, N09, N10).
 *
 * Burç yorumları: doğum haritası olmayanlar için de 12 burcun günlük ve haftalık yorumu.
 * Yöntem açıkça yazılır: Güneş burcundan başlayan Tam Burç "güneş evleri". Bugünkü Ay,
 * Merkür, Venüs ve Mars'ın bu evlere düştüğü yer ve Ay'ın günün ilk açısı birleştirilir;
 * hafta için önümüzdeki 7 günün gök olayları o burcun evlerine yerleştirilir.
 * Kişisel doğum haritası analizi DEĞİLDİR; bu etiket hiçbir yerde kullanılmaz.
 *
 * Sayılar: yaşam yolu, doğum günü sayısı, kişisel yıl/ay/gün (Pisagor yöntemi, usta sayılar
 * 11-22-33 korunur), tarot doğum kartı ve bu yılın tarot kartı (ay + gün + yıl toplamı,
 * 22'den büyükse basamakları toplanır; 22 → 0 Deli).
 */
(() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DAY = 864e5;
  const LOC = ["Koç'ta", "Boğa'da", "İkizler'de", "Yengeç'te", "Aslan'da", "Başak'ta", "Terazi'de", "Akrep'te", "Yay'da", "Oğlak'ta", "Kova'da", "Balık'ta"];
  const DATES = ['21 Mart – 19 Nisan', '20 Nisan – 20 Mayıs', '21 Mayıs – 20 Haziran', '21 Haziran – 22 Temmuz', '23 Temmuz – 22 Ağustos', '23 Ağustos – 22 Eylül',
    '23 Eylül – 22 Ekim', '23 Ekim – 21 Kasım', '22 Kasım – 21 Aralık', '22 Aralık – 19 Ocak', '20 Ocak – 18 Şubat', '19 Şubat – 20 Mart'];
  const low = s => s.toLocaleLowerCase('tr-TR');
  const h32 = str => { let h = 2166136261; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); return h >>> 0; };
  const pick = (arr, key) => arr[h32(key) % arr.length];

  const MOON = ['Ay bugün {t} alanını aydınlatıyor; bu konudaki duyguların daha görünür olabilir.', 'Ay {t} alanından geçiyor: burada kendine biraz daha özen göstermek iyi gelebilir.', 'Duygusal odağın bugün {t} üzerinde; ihtiyaçlarını fark etmek için güzel bir gün.'];
  const MERC = ['Merkür {t} alanında: konuşmalar, planlar ve kararlar bu konuya yöneliyor.', 'Zihnin {t} etrafında dönebilir; düşüncelerini yazmak netlik getirebilir.'];
  const VEN = ['Venüs {t} alanında: burada uyum, güzellik ve keyif aramak kolaylaşıyor.', 'Sevgi ve değer duygun {t} alanında besleniyor; küçük bir jest büyük etki yapabilir.'];
  const MARS = ['Mars {t} alanında: bu konuda harekete geçme isteğin artabilir; enerjini sabırla yönlendir.', 'Cesaretin {t} alanında uyanıyor; aceleyle değil kararlılıkla ilerle.'];
  const MRETRO = ' Merkür retroda olduğu için bu alanda eski konular gündeme gelebilir; önemli kararları iki kez düşün.';

  function signDay(si, now) {
    const pts = skyAt(now), get = k => pts.find(p => p.key === k);
    const hOf = lon => (signIndex(lon) - si + 12) % 12;
    const later = skyAt(new Date(now.getTime() + DAY)), mSp = ((later.find(p => p.key === 'Mercury').lon - get('Mercury').lon + 540) % 360) - 180;
    const key = `${today()}:${si}`;
    const t = h => low(houseTopics[h]);
    const lines = [
      pick(MOON, key + 'm').replace('{t}', t(hOf(get('Moon').lon))),
      pick(MERC, key + 'r').replace('{t}', t(hOf(get('Mercury').lon))) + (mSp < 0 ? MRETRO : ''),
      pick(VEN, key + 'v').replace('{t}', t(hOf(get('Venus').lon))),
      pick(MARS, key + 'a').replace('{t}', t(hOf(get('Mars').lon)))
    ];
    let aspect = '';
    try {
      const asp = window.AyAstroTime.moonAspects(now.getTime(), 24)[0];
      if (asp) aspect = `Günün açısı: Ay ile ${asp.name} ${low(asp.an)} (${asp.t.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}).`;
    } catch (_) {}
    const ph = moonPhase(pts);
    return { lines, aspect, focus: hOf(get('Moon').lon), phase: ph.name, moonLoc: LOC[signIndex(get('Moon').lon)] };
  }

  function signMonth(si) {
    let list = []; try { list = window.AyEvents.compute(); } catch (_) {}
    const now = Date.now();
    return list.filter(x => x.date.getTime() >= now - DAY / 2 && x.date.getTime() <= now + 31 * DAY && !(x.type === 'ingress' && ['Mercury', 'Venus'].includes(x.body))).map(x => ({ x, h: (x.sign - si + 12) % 12 }));
  }
  function signWeek(si) {
    let list = [];
    try { list = window.AyEvents.compute(); } catch (_) {}
    const now = Date.now();
    const DAT = ["Koç'a", "Boğa'ya", "İkizler'e", "Yengeç'e", "Aslan'a", "Başak'a", "Terazi'ye", "Akrep'e", "Yay'a", "Oğlak'a", "Kova'ya", "Balık'a"];
    let moon = [];
    try { moon = window.AyAstroTime.moonIngresses(now, 168).map(m => ({ date: m.t, sign: m.sign, title: `Ay ${DAT[m.sign]} geçiyor`, text: 'Duygusal odak birkaç günlüğüne bu alana kayıyor.' })); } catch (_) {}
    return [...list.filter(x => x.date.getTime() >= now - DAY / 2 && x.date.getTime() <= now + 7 * DAY), ...moon]
      .sort((a, b) => a.date - b.date).map(x => ({ x, h: (x.sign - si + 12) % 12 }));
  }

  let active = null, tab = 'day';
  function renderHoroscope() {
    const prof = typeof profileItem === 'function' ? profileItem() : null;
    let mine = null;
    let myAsc = null;
    if (prof) { try { const ch = buildChart(prof.data); mine = signIndex(ch.points[0].lon); if (!prof.data.unknownTime) myAsc = signIndex(ch.asc); } catch (_) {} }
    if (active === null) active = mine ?? signIndex(skyAt(new Date())[0].lon);
    const now = new Date(), d = signDay(active, now), s = signs[active];
    const week = signWeek(active);
    return `${header('GÖKYÜZÜNDEN BURÇLARA', 'Burç yorumları ♈', 'On iki burç için günlük ve haftalık yorum. Genel burç yorumudur; kişisel doğum haritan için Atlasım sekmesine bak.')}
<div class="card pad hs-picker"><div class="hs-signs">${signs.map((x, i) => `<button class="hs-sign ${i === active ? 'active' : ''}" data-hs-sign="${i}"><span>${x[1]}</span><small>${e(x[0])}</small>${i === mine ? '<i>Güneş</i>' : i === myAsc ? '<i>yükselen</i>' : ''}</button>`).join('')}</div></div>
<div class="card pad hs-card letter-card">
<div class="eyebrow">${e(s[0].toLocaleUpperCase('tr-TR'))} · ${DATES[active]} · ${e(s[2])} · ${e(s[3])}</div>
<h2 class="card-title">${s[1]} ${e(s[0])}</h2>
<div class="atlas-filters hs-tabs"><button class="mini-btn ${tab === 'day' ? 'active' : ''}" data-hs-tab="day">Bugün</button><button class="mini-btn ${tab === 'week' ? 'active' : ''}" data-hs-tab="week">Bu hafta</button><button class="mini-btn ${tab === 'month' ? 'active' : ''}" data-hs-tab="month">Bu ay</button></div>
${tab === 'day' ? `<p class="hs-lead"><em>Ay ${d.moonLoc}, ${e(d.phase)}. Bugün senin için öne çıkan alan: ${e(low(houseTopics[d.focus]))}.</em></p>
${d.lines.map(l => `<p>${e(l)}</p>`).join('')}
${d.aspect ? `<p class="hint">${e(d.aspect)}</p>` : ''}`
      : tab === 'month' ? (() => { const mo = signMonth(active); return mo.length ? mo.map(({ x, h }) => `<div class="ev-item" style="--ec:var(--gold)"><div class="ev-date"><b>${x.date.getDate()}</b><small>${e(x.date.toLocaleDateString('tr-TR', { month: 'short' }))}</small></div><div class="ev-glyph">✦</div><div class="ev-text"><b>${e(x.title)}</b><p>${e(s[0])} için ${h + 1}. ev: ${e(low(houseTopics[h]))} alanında.</p></div></div>`).join('') : '<p class="hint">Bu ay büyük bir gök olayı yok.</p>'; })()
      : `${week.length ? week.map(({ x, h }) => `<div class="ev-item" style="--ec:var(--gold)"><div class="ev-date"><b>${x.date.getDate()}</b><small>${e(x.date.toLocaleDateString('tr-TR', { weekday: 'short' }))}</small></div><div class="ev-glyph">✦</div><div class="ev-text"><b>${e(x.title)}</b><p>${e(s[0])} için ${h + 1}. ev: ${e(low(houseTopics[h]))} alanında. ${e(x.text)}</p></div></div>`).join('') : '<p class="hint">Bu hafta büyük bir gök olayı yok; Ay\'ın günlük ritmini izle.</p>'}`}
<details class="letter-how"><summary>Bu yorum nasıl oluştu?</summary><ul><li>Yöntem: ${e(s[0])} burcundan başlayan Tam Burç evleri (1. ev = ${e(s[0])}). Güneş burcun olarak okuyabilirsin; yükselenini biliyorsan yükselen burcunu seçerek okumak daha isabetlidir.</li><li>Bugünkü Ay, Merkür, Venüs ve Mars konumları ve Ay'ın ilk açısı bu cihazda hesaplandı.</li><li>Genel bir burç yorumudur; doğum saatine ve yükselene göre kişisel harita farklı sonuç verebilir.</li></ul></details>
</div>`;
  }

  /* ---------- Sayılar ---------- */
  const reduce = (n, keep = true) => { while (n > 9 && !(keep && [11, 22, 33].includes(n))) n = String(n).split('').reduce((a, b) => a + +b, 0); return n; };
  const digits = s => String(s).replace(/\D/g, '').split('').reduce((a, b) => a + +b, 0);
  const NUM = {
    1: ['Öncü', 'başlatan, bağımsız, cesur; kendi yolunu açan enerji.'], 2: ['Uyumlayıcı', 'işbirliği, duyarlılık ve denge; ilişkilerle büyüyen enerji.'],
    3: ['İfade eden', 'yaratıcılık, neşe ve iletişim; kendini dışa vuran enerji.'], 4: ['Kurucu', 'düzen, emek ve sağlamlık; temel atan enerji.'],
    5: ['Özgür ruh', 'değişim, merak ve deneyim; hareket isteyen enerji.'], 6: ['Koruyucu', 'sevgi, sorumluluk ve bakım; yuva kuran enerji.'],
    7: ['Arayıcı', 'içe dönüş, bilgi ve sezgi; derinlik isteyen enerji.'], 8: ['Yönetici', 'güç, bolluk ve hedef; somut başarı kuran enerji.'],
    9: ['Bilge', 'şefkat, tamamlanma ve hizmet; döngüleri kapatan enerji.'], 11: ['Usta sayı · İlham', 'yüksek sezgi ve ilham; başkalarına ışık tutan enerji.'],
    22: ['Usta sayı · Mimar', 'büyük vizyonları somutlaştıran usta kurucu enerji.'], 33: ['Usta sayı · Öğretmen', 'koşulsuz şefkat ve şifa veren öğretmen enerjisi.']
  };
  const YEAR = { 1: 'yeni başlangıçlar, tohum ekme', 2: 'sabır, ilişkiler, işbirliği', 3: 'yaratıcılık, sosyal genişleme', 4: 'emek, düzen, temel atma', 5: 'değişim, hareket, özgürlük', 6: 'aile, sorumluluk, sevgi', 7: 'içe dönüş, öğrenme, ruhsal derinlik', 8: 'başarı, güç, maddi hedefler', 9: 'tamamlama, bırakma, hazırlık', 11: 'ilham ve farkındalık', 22: 'büyük bir yapıyı kurma', 33: 'şefkat ve hizmet' };
  const tarotNum = n => { while (n > 22) n = digits(n); return n === 22 ? 0 : n; };

  let numDate = '';
  function renderNumbers() {
    const prof = typeof profileItem === 'function' ? profileItem() : null;
    const date = numDate || prof?.data?.date || '';
    let body = '<p class="hint">Doğum tarihini gir ya da Atlasım sekmesinden doğum haritanı ekle.</p>';
    if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      const [y, m, d] = date.split('-').map(Number), now = new Date();
      const life = reduce(digits(date)), bday = reduce(d), pYear = reduce(reduce(m) + reduce(d) + reduce(digits(now.getFullYear())));
      const pMonth = reduce(pYear + now.getMonth() + 1), pDay = reduce(pMonth + now.getDate());
      const birthCard = tarotNum(m + d + y), yearCard = tarotNum(m + d + now.getFullYear());
      const card = n => deck.find(c => c.id === 'M' + n);
      const tile = (title, n, extra = '') => `<div class="num-tile"><small>${title}</small><b>${n}</b><span>${e(NUM[n]?.[0] || '')}</span><p>${e(NUM[n]?.[1] || '')}${extra}</p></div>`;
      body = `<div class="num-grid">${tile('YAŞAM YOLU', life)}${tile('DOĞUM GÜNÜ SAYISI', bday)}${tile(`KİŞİSEL YIL · ${now.getFullYear()}`, pYear, ` Bu yılın teması: ${YEAR[pYear]}.`)}${tile('KİŞİSEL AY', pMonth)}${tile('KİŞİSEL GÜN', pDay)}</div>
<div class="two-col num-cards">${[['TAROT DOĞUM KARTIN', card(birthCard)], [`${now.getFullYear()} YILININ KARTI`, card(yearCard)]].map(([t, c]) => `<button class="sym-card" data-open-card="${e(c.id)}"><img src="${e(c.image)}" alt=""><span><b>${e(t)} · ${e(c.name)}</b><small>${e(window.AY_MEANINGS?.[c.id]?.oz || '')}</small></span></button>`).join('')}</div>
<details class="letter-how"><summary>Nasıl hesaplandı?</summary><ul><li>Yaşam yolu: doğum tarihinin bütün rakamları toplanıp tek basamağa indirilir; 11, 22 ve 33 usta sayı olarak korunur (Pisagor yöntemi).</li><li>Kişisel yıl: doğum ayı + doğum günü + içinde bulunulan yıl. Kişisel ay ve gün bunun üzerine eklenir.</li><li>Tarot doğum kartı: ay + gün + yıl toplamı; 22'den büyükse rakamları toplanır. 22 sonucu Deli (0) kartıdır.</li><li>Numeroloji astrolojiden ayrı bir sembolik gelenektir.</li></ul></details>`;
    }
    return `${header('SAYILARIN DİLİ', 'Sayılar ✦', 'Yaşam yolu, kişisel yıl ve tarot doğum kartın.')}
<div class="card pad"><div class="form-field num-form"><label for="numDate">Doğum tarihi</label><input id="numDate" type="date" value="${e(date)}"></div>${body}</div>`;
  }

  document.addEventListener('click', ev => {
    const s = ev.target.closest('[data-hs-sign]'); if (s) { active = +s.dataset.hsSign; render(); return; }
    const t = ev.target.closest('[data-hs-tab]'); if (t) { tab = t.dataset.hsTab; render(); }
  });
  document.addEventListener('change', ev => { if (ev.target.id === 'numDate') { numDate = ev.target.value; render(); } });

  window.AY_VIEWS = Object.assign(window.AY_VIEWS || {}, { horoscope: renderHoroscope, numbers: renderNumbers });
  if (typeof navItems !== 'undefined') {
    if (!navItems.some(x => x[0] === 'horoscope')) navItems.splice(1, 0, ['horoscope', '♈', 'Burç yorumları']);
    if (!navItems.some(x => x[0] === 'numbers')) { const i = navItems.findIndex(x => x[0] === 'calculator'); navItems.splice(i + 1, 0, ['numbers', '✦', 'Sayılar']); }
  }
})();
