/*
 * Ay Atlası — İlişki Atlası (ChatGPT listesi R01, R02, R04, R05, R07, R08, R09, R14, R15).
 *
 *   • Kayıtlı kişiler: ad, ilişki türü (romantik / arkadaş / aile / iş), doğum bilgileri.
 *     'person' türünde kayıt olarak saklanır ve eşitlenir; yalnızca sana açıktır.
 *   • Sinastri: iki haritanın gezegenleri arasındaki açılar, iki yönlü anlatım
 *     ("senin Venüs'ün onun Mars'ıyla..." ve tersi), A × B açı matrisi.
 *   • Ev yerleşimleri: onun gezegenleri senin hangi evine düşüyor ve tersi (saatler biliniyorsa).
 *   • İlişki temaları: iletişim, duygusal bağ, sevgi ve çekim, güven ve süreklilik, büyüme.
 *     YÜZDE YOK: "uyum %87" gibi bilimsel olmayan sayılar kullanılmaz, kimse "uyumsuz" ilan edilmez.
 *   • Kompozit harita: iki haritanın orta noktalarından ilişkinin kendi haritası.
 *   • 12 × 12 burç uyumu: doğum bilgisi olmadan da iki Güneş burcunun ilişkisi.
 */
(() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const n360 = x => ((x % 360) + 360) % 360, low = s => s.toLocaleLowerCase('tr-TR');
  const TYPES = { romantik: ['♡', 'Romantik'], arkadas: ['✧', 'Arkadaşlık'], aile: ['⌂', 'Aile'], is: ['◇', 'İş'] };
  const ASP = [['Kavuşum', 0, 7, '☌', 'birleşir'], ['Altmışlık', 60, 4, '⚹', 'birbirini destekler'], ['Kare', 90, 6, '□', 'birbirini zorlar ve büyütür'], ['Üçgen', 120, 6, '△', 'kolayca akar'], ['Karşıt', 180, 7, '☍', 'birbirini aynalar']];
  const HARM = new Set(['Altmışlık', 'Üçgen']), HARD = new Set(['Kare', 'Karşıt']);
  const THEMES = [
    ['iletisim', '☿ İletişim', ['Mercury'], 'Konuşma, anlaşma ve fikir alışverişi'],
    ['duygu', '☽ Duygusal bağ', ['Moon'], 'Birbirinin duygusal ihtiyaçlarını sezme ve güven hissi'],
    ['sevgi', '♀♂ Sevgi ve çekim', ['Venus', 'Mars'], 'Sevgi dili, şefkat ve çekim'],
    ['guven', '♄ Güven ve süreklilik', ['Saturn'], 'Sorumluluk, sınırlar ve kalıcılık'],
    ['buyume', '♃ Büyüme', ['Jupiter'], 'Birbirine ilham verme, birlikte genişleme']
  ];
  const ROLE2 = { Sun: 'kimliğin', Moon: 'duyguların', Mercury: 'düşüncelerin', Venus: 'sevgi dilin', Mars: 'enerjin', Jupiter: 'iyimserliğin', Saturn: 'sorumluluk duygun', Uranus: 'özgürlük ihtiyacın', Neptune: 'hayal dünyan', Pluto: 'dönüştürücü gücün' };
  const ROLE = { Sun: 'kimliği', Moon: 'duyguları', Mercury: 'düşünceleri', Venus: 'sevgi dili', Mars: 'enerjisi', Jupiter: 'iyimserliği', Saturn: 'sorumluluk duygusu', Uranus: 'özgürlük ihtiyacı', Neptune: 'hayal dünyası', Pluto: 'dönüştürücü gücü' };

  const people = () => (typeof state !== 'undefined' ? state.items.filter(x => x.kind === 'person' && !x.deleted) : []);
  const chartOf = data => { try { return buildChart(data); } catch { return null; } };

  function synastry(A, B) {
    const out = [];
    for (const a of A.points) for (const b of B.points) {
      const d = angleDiff(a.lon, b.lon);
      for (const [name, ex, orb, g, verb] of ASP) { const o = Math.abs(d - ex); if (holds(a, b, ex, orb)) { out.push({ a, b, name, g, verb, o, ex }); break; } }
    }
    return out.sort((x, y) => x.o - y.o);
  }
  const glyphs = p => signsOf(p).map(i => signs[i][1]).join('/');

  function composite(A, B) {
    const mid = (x, y) => { let m = n360((x + y) / 2); if (Math.abs(x - y) > 180) m = n360(m + 180); return m; };
    const pts = A.points.map((p, i) => {
      const q = B.points[i], lon = mid(p.lon, q.lon), { span, signs: _, text, deg: _d, degShort: _ds, samples: _s, ends: _e, h: _h, turns: _t, path: _p, ...rest } = p; // natalin saatsiz alanları kompozite ait değil
      if (!p.span && !q.span) return { ...rest, lon };
      // İki ucun orta noktası yetmez: kısa yay 180°'yi geçince orta nokta yön değiştirir, aradaki burçlar atlanır (Codex: Ay "Yengeç ya da Kova",
      // saat 02.00'de Aslan). Gün boyu örneklerin (saatte bir) bütün eşleri ve komşu örnekler arasındaki kısa yaydaki burçlar alınır.
      // Orta nokta 180°'de sıçrar: o aralık sıçrama noktasına dek ikiye bölünür, iki yanın sınıra kadar değdiği burçlar da alınır (Codex tur 2: Oğlak 29°56′ atlanıyordu).
      const P = p.path || p.samples || p.span || [p.lon], Q = q.path || q.samples || q.span || [q.lon], set = new Set(), f = [], sd = (a, b) => ((b - a + 540) % 360) - 180;
      const seg = (xa, ya, xb, yb, depth = 0) => {
        const m1 = mid(xa, ya), m2 = mid(xb, yb), d = sd(m1, m2);
        if (Math.abs(d) <= 90) { for (let k = 0; k <= 12; k++) { const m = m1 + d * k / 12; set.add(signIndex(m)); f.push(Math.floor(n360(m) % 30)); } return; }
        if (depth > 24) { [m1, m2].forEach(m => { set.add(signIndex(m)); f.push(Math.floor(n360(m) % 30)); }); return; }
        const xm = xa + sd(xa, xb) / 2, ym = ya + sd(ya, yb) / 2; seg(xa, ya, xm, ym, depth + 1); seg(xm, ym, xb, yb, depth + 1);
      };
      P.forEach((x, i) => Q.forEach((y, j) => { const m = mid(x, y); set.add(signIndex(m)); f.push(Math.floor(n360(m) % 30)); if (j) seg(x, Q[j - 1], x, y); if (i) seg(P[i - 1], y, x, y); }));
      // Burçlar sırayla; Balık–Koç sınırını içeriyorsa çember sırasıyla: "Balık ya da Koç" (Koç ya da Balık değil).
      const ord = [...set].sort((u, v) => u - v), gap = ord.map((u, k) => ((ord[(k + 1) % ord.length] - u + 12) % 12) || 12), cut = ord.includes(0) && ord.includes(11) ? (gap.indexOf(Math.max(...gap)) + 1) % ord.length : 0;
      const list = [...ord.slice(cut), ...ord.slice(0, cut)], a = Math.min(...f), b = Math.max(...f);
      return { ...rest, lon, signs: list, text: p.key === 'Moon' || list.length > 1 ? list.map(k => signs[k][0]).join(' ya da ') : undefined, deg: list.length === 1 ? `${signs[list[0]][1]} ${signs[list[0]][0]} ${a === b ? a : a + '–' + b}°` : undefined };
    });
    const asc = A.profile?.unknownTime || B.profile?.unknownTime || !Number.isFinite(A.asc) || !Number.isFinite(B.asc) ? null : mid(A.asc, B.asc); // yeri eksik haritanın yükseleni yok
    return { pts, asc };
  }

  // 12 × 12 burç uyumu: iki burç arasındaki uzaklık + elementler
  const DIST = {
    0: ['Aynı burç', 'Birbirinizi aynada görür gibisiniz: aynı ihtiyaçlar, aynı ritim. Kolay anlaşırsınız; dikkat edilmesi gereken, aynı zayıf noktaları da paylaşmak.'],
    1: ['Komşu burçlar', 'Farklı ama yan yana: biri diğerinin henüz keşfetmediği bir yanı gösterir. Uyum için sabır ve merak gerekir.'],
    2: ['Altmışlık', 'Arkadaşça ve destekleyici bir enerji: fikirler kolay akar, birlikte bir şeyler üretmek keyiflidir.'],
    3: ['Kare', 'Canlı ve öğretici bir sürtünme: birbirinizi harekete geçirirsiniz. Farklılıklara saygı, bu ilişkiyi güçlendirir.'],
    4: ['Üçgen', 'Aynı elementin doğal uyumu: birbirinizi kolayca anlar, rahat hissedersiniz. Tembelliğe kaçmamak için ortak hedefler iyi gelir.'],
    5: ['Quincunx', 'Birbirine benzemeyen iki dünya: sürekli küçük ayarlar gerektirir ama birbirinize çok şey öğretirsiniz.'],
    6: ['Karşıt burçlar', 'Mıknatısın iki ucu: güçlü bir çekim ve tamamlayıcılık. Denge kurabildiğinizde birbirinizin eksik parçası olursunuz.']
  };
  const ELEM_PAIR = (a, b) => {
    if (a === b) return `İkiniz de ${a} elementindesiniz; temel motivasyonlarınız benzer.`;
    const set = [a, b].sort().join('-');
    return ({ 'ateş-hava': 'Ateş ile hava: hava ateşi büyütür; heyecan ve fikir dolu bir ikili.', 'su-toprak': 'Su ile toprak: toprak suyu tutar, su toprağı besler; güven ve şefkat dolu bir ikili.',
      'ateş-su': 'Ateş ile su: tutku ve duygu; birbirini kaynatabilir ya da söndürebilir, dengeyi bulmak sanat ister.', 'ateş-toprak': 'Ateş ile toprak: hız ile sabır; biri başlatır, diğeri tamamlar.',
      'hava-su': 'Hava ile su: akıl ile kalp; anlamak ve hissetmek arasında köprü kurmak bu ilişkinin dersi.', 'hava-toprak': 'Hava ile toprak: fikir ile uygulama; birbirinin eksiğini kapatan pratik bir ortaklık.' })[set] || '';
  };
  function signPair(i, j) {
    const d = Math.min((j - i + 12) % 12, (i - j + 12) % 12), dist = DIST[d];
    return `<div class="card pad rl-signpair letter-card"><div class="eyebrow">${e(dist[0].toLocaleUpperCase('tr-TR'))}</div><h2 class="card-title">${signs[i][1]} ${e(signs[i][0])} ✦ ${signs[j][1]} ${e(signs[j][0])}</h2>
<p>${e(dist[1])}</p><p>${e(ELEM_PAIR(signs[i][2], signs[j][2]))}</p>
<p class="hint">${e(signs[i][0])}: ${e(signs[i][4])} · ${e(signs[j][0])}: ${e(signs[j][4])}. Güneş burçları ilişkinin yalnızca bir katmanıdır; tam resim için doğum haritaları gerekir.</p>
<p class="letter-question">Bu ilişkide benden farklı olanın bana öğrettiği şey ne?</p></div>`;
  }

  let editSeen = 0; // düzenlenen kişinin form açıldığındaki zamanı
  let picked = null, adding = false, editing = null, pairA = 0, pairB = 6, cityResults = [], cityPick = null, draft = null, citySeq = 0, editBase = null;
  // Eskiden şehir seçilmeyince sessizce yazılan İstanbul; Open-Meteo'nun İstanbul'u başka koordinat taşır, karışmaz.
  const guessed = d => d.latitude === 41.0082 && d.longitude === 28.9784 && d.city === 'İstanbul' && !d.placeOk;
  const close = () => { adding = false; editing = null; cityResults = []; cityPick = null; draft = null; citySeq++; }; // kapanınca bekleyen şehir yanıtı da düşer
  const COORD = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 }); // Türkçe ondalık: 41,01 (Codex 12 Ara tur 14)
  function form() {
    const place = cityPick ? `<p class="hint">Seçildi: ${e(cityPick.name)} · ${COORD.format(cityPick.latitude)} · ${COORD.format(cityPick.longitude)} · ${e(cityPick.timezone || 'UTC')}</p>` : '';
    return `<div class="card pad rl-form"><h2 class="card-title">✧ ${editing ? 'Kişiyi düzenle' : 'Kişi ekle'}</h2><form id="personForm" data-for="${e(editing || 'yeni')}">
<div class="form-row"><div class="form-field"><label for="rlName">Ad</label><input name="name" id="rlName" required maxlength="40" placeholder="Örn. Deniz"></div>
<div class="form-field"><label for="rlRel">İlişki</label><select name="rel" id="rlRel">${Object.entries(TYPES).map(([k, v]) => `<option value="${k}">${v[0]} ${v[1]}</option>`).join('')}</select></div></div>
<div class="form-row"><div class="form-field"><label for="rlDate">Doğum tarihi</label><input name="date" id="rlDate" type="date" required></div>
<div class="form-field"><label for="rlTime">Doğum saati</label><input name="time" id="rlTime" type="time"><label class="ae-unknown"><input type="checkbox" name="unknownTime"> Saati bilinmiyor</label></div></div>
<div class="form-field"><label for="rlCity">Doğum yeri</label><div class="rl-city"><input id="rlCity" name="cityText" autocomplete="off" placeholder="Şehir yaz" value="${e(cityPick ? cityPick.name : '')}"><button type="button" class="soft-btn" data-rl-city>Ara</button></div><div class="rl-results" aria-live="polite">${cityResults.map((x, i) => `<button type="button" class="city-option" data-rl-pick="${i}">${e(x.name)}, ${e(x.admin1 || x.country || '')}</button>`).join('')}</div>${place}<label class="ae-unknown"><input type="checkbox" name="unknownPlace"> Yeri bilinmiyor</label><p class="hint">Şehri yazıp Ara'ya bas ve listeden seç. Yazdığın şehir adı, konumunu bulmak için Open-Meteo'ya gönderilir.</p></div>
<p class="hint">Bu bilgiler yalnızca sana açıktır. Başkasının doğum bilgisini eklerken onun da haberdar olmasına özen göster.</p>
<div class="ob-choice"><button class="primary-btn" type="submit">Kaydet</button><button class="soft-btn" type="button" data-rl-cancel>Vazgeç</button></div></form></div>`;
  }

  function report(me, p) {
    const A = chartOf(me.data), B = chartOf(p.data);
    // Kişinin haritası hesaplanamazsa (ör. yedekten gelen, o yerde yaşanmamış gün) düzeltmek ya da silmek yine mümkün olmalı (Codex 11 Ara tur 6)
    if (!A || !B) return `<div class="card pad"><p class="hint">Harita hesaplanamadı.</p>${!B ? `<p><button class="link-btn" data-rl-edit="${e(p.id)}">Düzenle</button> <button class="link-btn" data-rl-delete="${e(p.id)}">Bu kişiyi sil</button></p>` : ''}</div>`;
    const rel = TYPES[p.data.rel] || TYPES.arkadas, name = p.data.name;
    const syn = synastry(A, B);
    const romantic = p.data.rel === 'romantik';
    const themes = THEMES.map(([k, label, keys, desc]) => {
      const list = syn.filter(x => keys.includes(x.a.key) || keys.includes(x.b.key));
      const h = list.filter(x => HARM.has(x.name)).length, d = list.filter(x => HARD.has(x.name)).length, c = list.filter(x => x.name === 'Kavuşum').length;
      const word = !list.length ? (keys.includes('Moon') && (loose(A.points[1]) || loose(B.points[1])) ? 'belirsiz' : 'sessiz') : h > d ? 'akıcı' : d > h ? 'öğretici' : 'dengeli';
      const text = { belirsiz: 'Bu alan Ay\'ın yerine bağlı; doğum saati bilinmeden bir şey söylenemez.', sessiz: 'Bu alanda belirgin bir açı yok; burada ilişkiyi siz bilinçli olarak inşa edersiniz.', akıcı: 'Bu alanda doğal bir kolaylık var; birbirinizi zahmetsizce anlarsınız.', öğretici: 'Bu alanda sürtünme olabilir; ama tam da burada birbirinizi büyütürsünüz.', dengeli: 'Bu alanda hem kolaylık hem gerilim var; farkındalıkla güçlü bir denge kurulabilir.' }[word];
      return { label, desc, word, text, n: list.length, c };
    });
    // Evler seçilen ev sistemine göre; saati ya da yeri bilinmeyenin evi yoktur.
    const E = window.AyAstroEngine, hA = E.housesFor(A), hB = E.housesFor(B);
    // Saati bilinmeyen kişinin gezegeni gün içinde karşı tarafın birden çok evinden geçebilir (dot: 20.03.2026 Güneş 12.00'de 12., 20.00'de 1. ev).
    // O gün değdiği evler gün boyu örneklerden sırasıyla bulunur; birden çoksa ikisi de yazılır ve satır "doğum saatine bağlı" diye işaretlenir.
    // Gezegenin o gün geçtiği boylam aralığı: örnekler ilk örneğe göre açılır, en küçük/en büyük bulunur; duraklama iki örnek
    // arasındaysa uç parabolle düzeltilir (GPT: Merkür 09.47'de 10. eve girip dönüyordu). Aralığın değdiği bütün evler burç sırasıyla
    // yazılır; iki örnek arasında atlanan dar ev de (kutba yakın Placidus) böylece kaçmaz.
    const houseList = (pt, to) => {
      if (!pt.samples) return [to.houseOf(pt.lon)];
      const x0 = pt.samples[0], u = pt.samples.map(x => ((x - x0 + 540) % 360) - 180), n = u.length - 1;
      const ext = k => { if (k <= 0 || k >= n) return u[k]; const d = u[k - 1] - 2 * u[k] + u[k + 1]; return d ? u[k] - (u[k + 1] - u[k - 1]) ** 2 / (8 * d) : u[k]; };
      // İlk ve son saatteki dönüş: uçtan 1 dk içerideki konumla eğim denetlenir, dönüş varsa o aralığın ucu parabolle (GPT: 23.21–23.54)
      const en = pt.ends ? pt.ends.map(x => ((x - x0 + 540) % 360) - 180) : null, h = pt.h || 1 / 60, cand = [ext(u.indexOf(Math.min(...u))), ext(u.indexOf(Math.max(...u)))];
      if (en) {
        if (Math.sign(en[0] - u[0]) !== Math.sign(u[1] - u[0])) cand.push(vtx(0, u[0], h, en[0], 1, u[1]) ?? u[0]);
        if (Math.sign(u[n] - en[1]) !== Math.sign(u[n] - u[n - 1])) cand.push(vtx(0, u[n - 1], 1 - h, en[1], 1, u[n]) ?? u[n]);
      }
      const lo = Math.min(...cand), hi = Math.max(...cand);
      const out = [to.houseOf(x0 + lo)], last = to.houseOf(x0 + hi);
      for (let k = out[0], m = 0; k !== last && m < 12; m++) { k = k % 12 + 1; out.push(k); }
      return out;
    };
    const houses = (from, to) => from.points.slice(0, 10).filter(pt => !loose(pt)).map(pt => { const hs = houseList(pt, to); return `<span>${pt.symbol} ${e(pt.name)} → ${hs.length > 1 ? `${hs.join('. ya da ')}. ev · doğum saatine bağlı` : `${hs[0]}. ev`}</span>`; }).join('');
    const noteA = E.houseNote(hA), noteB = E.houseNote(hB);
    const evNot = noteA === noteB || !hB.cusps ? noteA : !hA.cusps ? noteB : [[noteA, 'Senin evlerin: '], [noteB, `${name} adlı kişinin evleri: `]].filter(x => x[0]).map(x => x[1] + x[0]).join(' ');
    const comp = composite(A, B);
    const twoWay = x => `<div class="rl-asp"><b>Senin ${x.a.symbol} ${e(x.a.name)} ${x.g} ${e(name)} ${x.b.symbol} ${e(x.b.name)}</b> <small>${e(x.name)} · ${x.a.text || x.b.text ? 'yaklaşık' : x.a.samples || x.b.samples ? orbLabel(x.a, x.b, x.ex) : x.o.toFixed(1) + '°'}</small>
${window.AySynText && window.AySynText(x.a.key, x.b.key, x.name) ? `<p class="rl-pair">${e(window.AySynText(x.a.key, x.b.key, x.name))}</p>` : ''}
<p><b>Senin için:</b> Onun ${ROLE[x.b.key] || ''}, senin ${ROLE2[x.a.key] || ''} ile ${x.verb}.${romantic && ['Venus', 'Mars'].includes(x.a.key) ? ' Çekim ve yakınlık dilinde belirgin bir iz.' : ''}</p>
<p><b>${e(name)} için:</b> Senin ${ROLE2[x.a.key] || ''}, onun ${ROLE[x.b.key] || ''} ile ${x.verb}; o bunu ${['Venus', 'Moon', 'Neptune'].includes(x.a.key) ? 'bir şefkat' : ['Mars', 'Sun', 'Jupiter'].includes(x.a.key) ? 'bir canlılık' : ['Saturn', 'Pluto'].includes(x.a.key) ? 'bir derinlik' : 'bir merak'} olarak hissedebilir.</p></div>`;
    const grid = `<table class="aspect-grid rl-grid"><thead><tr><th></th>${B.points.map(p2 => `<th title="${e(p2.name)}">${p2.symbol}</th>`).join('')}</tr></thead><tbody>${A.points.map(a => `<tr><th title="Senin ${e(a.name)}">${a.symbol}</th>${B.points.map(b => { const x = syn.find(s => s.a === a && s.b === b); return x ? `<td class="ag-on ag-${low(x.name)}" title="${e(x.name)} ${a.text || b.text ? 'yaklaşık' : a.samples || b.samples ? orbLabel(a, b, x.ex) : x.o.toFixed(1) + '°'}">${x.g}</td>` : '<td></td>'; }).join('')}</tr>`).join('')}</tbody></table>`;
    const place = guessed(p.data) ? `<div class="card pad ae-warn"><b>${e(name)} için doğum yeri seçilmemiş.</b> Kişi eklenirken İstanbul varsayılmıştı; yükselen ve evler buna göre. <button class="link-btn" data-rl-edit="${e(p.id)}">Yeri seç</button> <button class="link-btn" data-rl-placeok="${e(p.id)}">İstanbul doğru</button></div>` : '';
    return `${window.AyFold ? AyFold.banner(p) : ''}${place}<div class="card pad rl-head letter-card"><div class="eyebrow">${rel[0]} ${e(rel[1].toLocaleUpperCase('tr-TR'))} · İLİŞKİ RAPORU</div><h2 class="card-title">Sen ✦ ${e(name)}</h2>
<p class="hint">${glyphs(A.points[0])} Güneş / ${glyphs(A.points[1])} Ay · ${glyphs(B.points[0])} Güneş / ${glyphs(B.points[1])} Ay</p>
${A.profile?.unknownTime || B.profile?.unknownTime ? '<p class="hint">Doğum saati bilinmeyen kişinin Ay\'ı gün içinde yaklaşık 13° yol alır; saate göre değişen açıları temalara ve bağlara katılmadı.</p>' : ''}${p.data.unknownPlace ? '<p class="hint">Doğum yeri bilinmediği için konumlar o tarihin tamamına göre hesaplandı; evler ve yükselen gösterilmiyor.</p>' : ''}<div class="rl-themes">${themes.map(t => `<div class="rl-theme rl-${t.word}"><b>${t.label}</b><span>${t.word}</span><p>${e(t.text)}</p></div>`).join('')}</div>
<p class="hint">Yüzde ya da puan yok: astroloji iki insanın "uyumlu" ya da "uyumsuz" olduğunu söyleyemez; yalnızca ilişkinin temalarını düşünmeye davet eder.</p>
<button class="link-btn" data-rl-edit="${e(p.id)}">Düzenle</button> <button class="link-btn" data-rl-delete="${e(p.id)}">Bu kişiyi sil</button></div>
<div class="card pad"><h2 class="card-title">✶ En belirgin bağlar</h2>${syn.slice(0, 10).map(twoWay).join('') || '<p class="hint">Yakın bir açı yok.</p>'}</div>
<div class="two-col"><div class="card pad"><h2 class="card-title">⌂ Ev yerleşimleri</h2>${!hA.cusps && !hB.cusps ? '<p class="hint">Ev yerleşimleri için en az bir kişinin doğum saati gerekir.</p>' : `${hA.cusps ? `<h3 class="ap-sub">${e(name)} → senin evlerin</h3><div class="ta-sky">${houses(B, hA)}</div>` : ''}${hB.cusps ? `<h3 class="ap-sub">Sen → ${e(name)} adlı kişinin evleri</h3><div class="ta-sky">${houses(A, hB)}</div>` : ''}<p class="hint">Bir gezegenin karşı tarafın hangi evine düştüğü, o kişinin hayatının hangi alanını harekete geçirdiğini anlatır.${evNot ? ' ' + e(evNot) : ''}</p>`}</div>
<div class="card pad"><h2 class="card-title">◎ Kompozit harita</h2><p class="hint">İlişkinin kendi haritası: iki haritadaki her gezegenin orta noktası.</p>${comp.pts.map(pt => `<div class="placement-row"><span>${pt.symbol} ${e(pt.name)}</span><b>${posText(pt)}</b></div>`).join('')}${comp.asc !== null ? `<div class="placement-row"><span>↗ Kompozit yükselen</span><b>${signText(comp.asc)}</b></div>` : ''}
<p class="ap-dig">Kompozit Güneş ${e(signNames(comp.pts[0]))}: bu ilişkinin özü ${e(signsOf(comp.pts[0]).map(i => signs[i][4]).join(' ya da '))} etrafında döner.</p></div></div>
${window.AyWheel ? `<div class="card pad"><h2 class="card-title">◎ Çift çark</h2>${window.AyWheel.wheel(A, B.points, name)}</div>` : ''}<div class="card pad"><h2 class="card-title">▦ Açı matrisi</h2><div class="ag-wrap">${grid}</div><p class="hint">Satırlar senin, sütunlar ${e(name)} adlı kişinin gezegenleri.</p></div>
<div class="card pad"><h2 class="card-title">? Birlikte düşünmek için</h2><p class="letter-question">Bu ilişkide en kolay paylaştığımız şey ne?</p><p class="letter-question">Hangi konuda birbirimizi en çok büyütüyoruz?</p><p class="letter-question">Birbirimize daha çok alan açmak için ne yapabiliriz?</p></div>`;
  }

  function renderRelations() {
    const me = typeof profileItem === 'function' ? profileItem() : null;
    const list = people();
    if (picked && !list.some(p => p.id === picked)) picked = null;
    const sel = list.find(p => p.id === picked);
    return `${header('İLİŞKİ ATLASI', 'İlişkilerim ♡', 'Sevdiklerinin haritalarıyla seninki arasındaki bağlar: sinastri, ev yerleşimleri, kompozit harita ve burç uyumu.')}
<div class="card pad rl-people"><div class="atlas-filters">${list.map(p => `<button class="mini-btn ${p.id === picked ? 'active' : ''}" data-rl-person="${e(p.id)}">${(TYPES[p.data.rel] || TYPES.arkadas)[0]} ${e(p.data.name)}</button>`).join('')}<button class="soft-btn" data-rl-add>+ Kişi ekle</button></div>
${!me ? '<p class="hint">Karşılaştırma için önce kendi doğum haritanı ekle. <button class="link-btn" data-nav="natal">Doğum haritam ↗</button></p>' : !list.length ? '<p class="hint">Henüz kimseyi eklemedin. Partnerini, bir arkadaşını ya da aile üyeni ekleyerek başlayabilirsin.</p>' : ''}</div>
${adding ? form() : ''}
${sel && me ? report(me, sel) : sel ? `<div class="card pad rl-head"><h2 class="card-title">${e(sel.data.name)}</h2><p class="hint">İlişki raporu için önce kendi doğum haritanı ekle.</p><button class="link-btn" data-rl-edit="${e(sel.id)}">Düzenle</button> <button class="link-btn" data-rl-delete="${e(sel.id)}">Bu kişiyi sil</button></div>` : ''}
<div class="card pad rl-pair"><h2 class="card-title">☉ Burç uyumu</h2><p class="hint">Doğum bilgisi olmadan, iki Güneş burcu arasındaki ilişki.</p>
<div class="rl-pair-ctl"><select id="rlA" aria-label="Birinci burç">${signs.map((s, i) => `<option value="${i}" ${i === pairA ? 'selected' : ''}>${s[1]} ${e(s[0])}</option>`).join('')}</select><span>✦</span><select id="rlB" aria-label="İkinci burç">${signs.map((s, i) => `<option value="${i}" ${i === pairB ? 'selected' : ''}>${s[1]} ${e(s[0])}</option>`).join('')}</select></div></div>
${signPair(pairA, pairB)}`;
  }

  document.addEventListener('click', async ev => {
    const p = ev.target.closest('[data-rl-person]'); if (p) { picked = picked === p.dataset.rlPerson ? null : p.dataset.rlPerson; close(); render(); return; }
    if (ev.target.closest('[data-rl-add]')) { close(); adding = true; picked = null; render(); return; }
    if (ev.target.closest('[data-rl-cancel]')) { close(); render(); return; }
    const ed = ev.target.closest('[data-rl-edit]');
    if (ed) {
      const it = people().find(x => x.id === ed.dataset.rlEdit), d = it?.data; if (!d) return;
      close(); adding = true; editing = ed.dataset.rlEdit; editSeen = it.updated || 0; editBase = { ...d }; picked = null;
      if (!d.unknownPlace && !guessed(d)) cityPick = { name: d.city, latitude: +d.latitude, longitude: +d.longitude, timezone: d.timezone };
      draft = { name: d.name, rel: d.rel, date: d.date, time: d.unknownTime ? '' : d.time, unknownTime: !!d.unknownTime && !d.unknownPlace, unknownPlace: !!d.unknownPlace, cityText: cityPick ? d.city : '' };
      render(); restoreForm(); document.getElementById('personForm')?.scrollIntoView({ block: 'center' }); return;
    }
    const ok = ev.target.closest('[data-rl-placeok]');
    if (ok) { const x = people().find(q => q.id === ok.dataset.rlPlaceok); if (x) { try { await save('person', { ...x.data, placeOk: true }, x.id); } catch (error) { toast(error.message); } render(); } return; }
    const del = ev.target.closest('[data-rl-delete]');
    if (del) { if (confirm('Bu kişi ve doğum bilgileri silinsin mi?')) { await remove(del.dataset.rlDelete); picked = null; } return; }
    if (ev.target.closest('[data-rl-city]')) {
      const q = document.getElementById('rlCity')?.value.trim(); if (!q || q.length < 2) { toast('En az iki harf yaz'); return; }
      const seq = ++citySeq; // yalnız son arama yazar: geç dönen eski yanıt yeni sonucu ezmesin (Codex 11 Ara tur 6)
      try { const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=tr&format=json`); const found = (await r.json()).results || []; if (seq !== citySeq) return; cityResults = found; if (!cityResults.length) toast('Şehir bulunamadı'); } catch { if (seq !== citySeq) return; toast('Şehir araması şu an yapılamıyor'); }
      keepForm(); render(); restoreForm(); return;
    }
    const pk = ev.target.closest('[data-rl-pick]'); if (pk) { cityPick = cityResults[+pk.dataset.rlPick]; cityResults = []; keepForm(); if (draft) { draft.cityText = cityPick.name; delete draft.unknownPlace; } render(); restoreForm(); }
  });
  // Şehir ararken formdaki diğer alanlar kaybolmasın
  const keepForm = () => { const f = document.getElementById('personForm'); if (f) draft = Object.fromEntries(new FormData(f)); };
  const restoreForm = () => { const f = document.getElementById('personForm'); if (!f || !draft) return; for (const [k, v] of Object.entries(draft)) { const el = f.elements[k]; if (!el) continue; if (el.type === 'checkbox') el.checked = !!v; else { if (el.type === 'time' && /^\d\d:\d\d:\d\d/.test(v)) el.step = /\./.test(v) ? 'any' : 1; el.value = v; } } }; // saniyeli kayıtlı saat (yedekten) düzenlenirken form geçersiz sayılmasın (Codex 11 Ara tur 6); kesirli saniyede adım serbest (tur 7)
  document.addEventListener('submit', async ev => {
    if (ev.target.id !== 'personForm') return;
    ev.preventDefault();
    if (ev.target._busy) return; // kayıt sürerken ikinci gönderim (hızlı çift dokunuş) yok sayılır: çift kayıt oluşmasın (tur 7)
    const form0 = ev.target; form0._busy = true;
    try {
      const v = Object.fromEntries(new FormData(ev.target));
      const typed = (v.cityText || '').trim(), unknownPlace = !!v.unknownPlace, c = unknownPlace ? null : cityPick && typed === cityPick.name ? cityPick : null;
      if (!unknownPlace && !c) { toast(typed ? 'Şehri aramadan ya da listeden seçmeden kaydedemem. Ara\'ya bas ve listeden seç.' : 'Doğum yerini seç ya da "Yeri bilinmiyor"u işaretle.'); document.getElementById('rlCity')?.focus(); return; }
      if (!unknownPlace && !v.unknownTime && !v.time) { toast('Doğum saatini yaz ya da "Saati bilinmiyor"u işaretle.'); document.getElementById('rlTime')?.focus(); return; }
      // Yer bilinmiyorsa saat dilimi de bilinmez: yazılan saat kullanılmaz, saate ve yere bağlı bilgiler gösterilmez.
      const data = { name: v.name.trim(), rel: v.rel, date: v.date, time: v.unknownTime || unknownPlace ? '12:00' : v.time, unknownTime: !!v.unknownTime || unknownPlace, ...(unknownPlace ? { unknownPlace: true, city: '', latitude: null, longitude: null, timezone: 'UTC' } : { city: c.name, latitude: c.latitude, longitude: c.longitude, timezone: c.timezone || 'UTC' }) };
      try { buildChart(data); } catch (err) { toast('Doğum bilgileri hesaplanamadı: ' + err.message); return; }
      const picked2 = window.AyFold ? await AyFold.ask(data, people().find(x => x.id === editing)?.data) : data;
      if (!picked2) return;
      const was = editing; let item;
      // Form açıkken kişi başka cihazda/sekmede değiştiyse: kullanıcının bu formda değiştirmediği alan grupları son kayıttan alınır,
      // eşitlemeyle gelen düzeltme (ör. doğum tarihi) eski form değeriyle geri alınmaz (Codex 12 Ara tur 10).
      // Güncel hâl depodan okunur: "Hangi saat?" açıkken başka sekmede yapılan değişiklik ekrana henüz yansımamış olabilir (Codex 12 Ara tur 21)
      let now = was && people().find(x => x.id === was); if (was) try { now = (await window.localApi('items')).items.find(x => x.id === was && !x.deleted) || now; } catch (_) {}
      if (now && editBase) {
        const moved = (now.updated || 0) !== editSeen;
        const G = [['name'], ['rel'], ['date'], ['time', 'unknownTime', 'fold'], ['city', 'latitude', 'longitude', 'timezone', 'unknownPlace', 'placeOk']], NUM = ['latitude', 'longitude'], same = (a, b, k) => { const n = v => NUM.includes(k) && typeof v === 'string' && v.trim() !== '' && Number.isFinite(+v) ? +v : v ?? null; return JSON.stringify(n(a)) === JSON.stringify(n(b)); }; // yedekten metin olarak gelen koordinat ("41.0082") sayıyla aynı sayılır (Codex 12 Ara tur 12)
        let took = false; const pre = { date: picked2.date, time: picked2.time, timezone: picked2.timezone }, mine = { ...picked2 };
        // Formun üretmediği alanlar (ör. "doğum yeri doğru" onayı) kullanıcı değiştirmiş sayılmaz; değişmeyen grupta korunur (Codex 12 Ara tur 11)
        for (const g of G) {
          if (!g.filter(k => k in picked2).every(k => same(picked2[k], editBase[k], k))) continue;
          if (moved && !g.every(k => same(now.data[k], editBase[k], k))) { g.forEach(k => { if (now.data[k] === undefined) delete picked2[k]; else picked2[k] = now.data[k]; }); took = true; }
          else g.forEach(k => { if (!(k in picked2) && editBase[k] !== undefined) picked2[k] = editBase[k]; });
        }
        if (took) {
          try { buildChart(picked2); } catch (err) { toast('Doğum bilgileri hesaplanamadı: ' + err.message); return; }
          // Birleşen tarih/saat/dilim, sorulan hâlden farklıysa ve iki kez yaşanan bir saate düşüyorsa yeniden sorulur (Codex 12 Ara tur 18)
          if (window.AyFold && ['date', 'time', 'timezone'].some(k => picked2[k] !== pre[k])) {
            const again = await AyFold.ask(picked2, now.data); if (!again) return; delete picked2.fold; Object.assign(picked2, again);
            // Soru açıkken kişi yine değiştiyse: kullanıcının değiştirmediği ad/ilişki son hâlden alınır; doğum anı ya da yeri değiştiyse kayıt yapılmaz (Codex 12 Ara tur 19)
            let later = people().find(x => x.id === was); try { later = (await window.localApi('items')).items.find(x => x.id === was && !x.deleted) || later; } catch (_) {} // ekran yenilemesi bekliyor olabilir: depodaki güncel hâl (tur 20)
            if (later && (later.updated || 0) !== (now.updated || 0)) {
              if (G.slice(2).some(g => !g.every(k => same(later.data[k], now.data[k], k)))) { toast('Bu kişi bu sırada başka bir yerde yeniden değişti. Güncel hâline bakıp yeniden kaydet.'); return; }
              for (const g of G.slice(0, 2)) if (g.every(k => same(mine[k], editBase[k], k))) g.forEach(k => { if (later.data[k] === undefined) delete picked2[k]; else picked2[k] = later.data[k]; });
            }
          }
        }
      }
      try { item = await save('person', picked2, was || undefined, undefined, was ? editSeen : undefined); }
      catch (error) {
        // Depolama dolu gibi gerçek bir kayıt hatası eskiden yakalanmıyordu: uyarı çıkmıyordu (gece 11 Ara). Form ve yazılanlar ekranda kalır.
        if (!error.gone) { toast(error.message); return; }
        // Düzenlenen kişi başka sekmede ya da cihazda silinmiş: geri getirilmez; yazılanlar durur, form "Kişi ekle"ye döner (bağımsız test).
        draft = v; editing = null; adding = true; render(); restoreForm();
        toast('Bu kişi başka bir sekmede ya da cihazda silinmiş. Yazdıkların duruyor; yeni kişi olarak eklemek istersen yeniden kaydet.'); return;
      }
      close(); picked = item.id; render();
      toast(was ? `${data.name} güncellendi ♡` : `${data.name} eklendi ♡`);
    } finally { form0._busy = false; }
  });
  document.addEventListener('change', ev => {
    if (ev.target.id === 'rlA') { pairA = +ev.target.value; render(); }
    if (ev.target.id === 'rlB') { pairB = +ev.target.value; render(); }
  });

  window.addEventListener('ay-account-change', close); // önceki kutuda açılmış kişi formu yeni hesaba taşınmasın (Codex 12 Ara tur 15)
  window.AY_PLACE = Object.assign(window.AY_PLACE || {}, { relations: {
    get: () => ({ p: picked }), set: v => { picked = v?.p || null; if (picked) close(); },
    el: v => document.querySelector('.rl-head') || [...document.querySelectorAll('[data-rl-person]')].find(b => b.dataset.rlPerson === v.p)
  } });
  window.AY_VIEWS = Object.assign(window.AY_VIEWS || {}, { relations: renderRelations });
  if (typeof navItems !== 'undefined' && !navItems.some(x => x[0] === 'relations')) {
    const i = navItems.findIndex(x => x[0] === 'compare');
    navItems.splice(i, 0, ['relations', '♡', 'İlişkilerim']);
  }
})();
