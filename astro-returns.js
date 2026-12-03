/*
 * Ay Atlası — dönüş haritaları ve progresyonlar (ChatGPT listesi F01–F03, F05, F06).
 *   • Güneş dönüşü (solar return): Güneş'in doğumdaki boylamına döndüğü KESİN an; o anın
 *     gezegenleri, yükseleni ve evleri (konum: doğum yerin; ayarlardan değiştirmek ileride).
 *     SR yükseleninin doğum haritandaki evi ve yılın öne çıkan evleri.
 *   • Ay dönüşü (lunar return): Ay'ın doğumdaki boylamına döndüğü sonraki an.
 *   • İkincil progresyonlar (gün = yıl): progres Güneş, Ay, Merkür, Venüs, Mars; progres Ay'ın
 *     burcu, evi, bir sonraki burç değişimi ve progres Ay evresi.
 */
(() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DAY = 864e5, YEAR = 365.2425 * DAY, n360 = x => ((x % 360) + 360) % 360, sdiff = (a, b) => ((a - b + 540) % 360) - 180;
  const fmt = d => d.toLocaleString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const PH = ['Yeni Ay', 'Büyüyen Hilal', 'İlk Dördün', 'Büyüyen Şişkin Ay', 'Dolunay', 'Küçülen Şişkin Ay', 'Son Dördün', 'Küçülen Hilal'];
  const PH_TXT = ['yeni bir dönemin tohumları atılıyor', 'yeni yön için çaba ve ilk adımlar', 'harekete geçme ve kararlar', 'ince ayar ve hazırlık', 'olgunlaşma, görünür sonuçlar', 'paylaşma ve aktarma', 'eskiyi gözden geçirme ve dönüşüm', 'tamamlama ve bırakma'];
  // Yorumlar (I28): Güneş dönüşü yükseleni → yılın tonu; SR Güneş evi → yılın odağı;
  // SR Ay evi → yılın duygusal ihtiyacı; progres Ay burcu → ~2,5 yıllık duygusal dönem.
  const SRASC = ['Bu yıl cesur, hızlı ve girişken bir tonla başlıyor; yeni işlere atılmak ve kendini öne koymak için güçlü bir yıl.', 'Bu yıl sakin, sabırlı ve somut bir ton taşıyor; güvenlik inşa etmek, bedenine ve kaynaklarına özen göstermek öne çıkıyor.', 'Bu yıl hareketli, meraklı ve iletişim dolu; yeni bağlantılar, öğrenme ve kısa yolculuklar gündemde.', 'Bu yıl duygusal ve içe dönük bir ton taşıyor; ev, aile ve aidiyet duygusu yılın merkezinde.', 'Bu yıl görünür, yaratıcı ve coşkulu bir tonda; kendini ifade etmek ve sahneye çıkmak için parlak bir yıl.', 'Bu yıl düzen, emek ve iyileştirme yılı; rutinlerini, sağlığını ve işini toparlamak için verimli.', 'Bu yıl ilişkiler ve denge ön planda; ortaklıklar, uzlaşmalar ve estetik konular yılın tonunu belirliyor.', 'Bu yıl yoğun ve dönüştürücü bir ton taşıyor; derin değişimler, güç ve güven konuları gündemde.', 'Bu yıl geniş ufuklu ve iyimser; yolculuk, eğitim ve yeni anlamlar arayışı yılın havasını belirliyor.', 'Bu yıl ciddi, hedef odaklı ve yapılandırıcı; sorumluluk almak ve kalıcı adımlar atmak için güçlü.', 'Bu yıl özgürleştirici ve yenilikçi bir tonda; arkadaşlar, topluluklar ve sıra dışı fikirler öne çıkıyor.', 'Bu yıl sezgisel, yumuşak ve ruhani bir ton taşıyor; hayal gücü, şefkat ve iç dünyan yılın rehberi.'];
  const SRSUN = ['Yılın odağı sensin: kendini yeniden tanımlamak, görünür olmak ve yeni bir başlangıç yapmak.', 'Yılın odağı para, kaynaklar ve öz değer: kazancını ve neye değer verdiğini yeniden düzenliyorsun.', 'Yılın odağı iletişim, öğrenme ve yakın çevre: yazmak, konuşmak ve kısa yolculuklar öne çıkıyor.', 'Yılın odağı ev, aile ve kökler: taşınma, ev düzeni ya da aile içi değişimler gündemde.', 'Yılın odağı aşk, yaratıcılık ve keyif: kalbinin sesine kulak verdiğin, kendini ifade ettiğin bir yıl.', 'Yılın odağı iş düzeni ve sağlık: rutinleri yenilemek, verimliliği ve bedenini güçlendirmek.', 'Yılın odağı ilişkiler ve ortaklıklar: önemli bir birliktelik, anlaşma ya da iş birliği gündemde.', 'Yılın odağı dönüşüm ve ortak kaynaklar: derin değişimler, güven ve paylaşılan para konuları.', 'Yılın odağı ufkunu genişletmek: eğitim, yolculuk, yayın ya da yeni bir inanç sistemi.', 'Yılın odağı kariyer ve itibar: hedeflerin görünür oluyor; sorumluluk ve başarı yılı.', 'Yılın odağı arkadaşlar, topluluklar ve gelecek planları: çevreni genişletme ve hayallerine yönelme yılı.', 'Yılın odağı iç dünya ve kapanışlar: dinlenme, ruhsal çalışma ve eskiyi bırakma; yeni döngüye hazırlık.'];
  const SRMOON = ['duygusal olarak kendine dönmek ve ihtiyaçlarını öne koymak', 'maddi güvenlikte huzur bulmak', 'konuşarak ve öğrenerek rahatlamak', 'yuvada ve aileyle beslenmek', 'keyif, oyun ve sevgiyle beslenmek', 'düzen kurarak ve faydalı olarak rahatlamak', 'ilişkilerde duygusal tamamlanma', 'derin bağlar ve duygusal dönüşüm', 'yolculuk ve anlam arayışıyla ferahlamak', 'kariyer ve görünürlükle duygusal tatmin', 'arkadaşlar ve topluluk içinde ait olmak', 'yalnızlık, dinlenme ve iç dünyada şifa'];
  const PMOON = ['Yeni başlangıçlar ve bağımsızlık dönemi: duygusal olarak cesaretlenir, kendi yolunu açmak istersin.', 'İstikrar ve güven dönemi: yavaşlamak, kök salmak ve somut güvenlik kurmak iyi gelir.', 'Merak ve hareket dönemi: öğrenme, iletişim ve yeni bağlantılar ruhunu besler.', 'Yuva ve aile dönemi: duygusal ihtiyaçlar, aidiyet ve köklerle ilgilenme zamanı.', 'Yaratıcılık ve görünürlük dönemi: kendini ifade etmek, sevilmek ve keyif almak öne çıkar.', 'Düzen ve iyileşme dönemi: sağlık, iş ve günlük alışkanlıkları toparlama zamanı.', 'İlişkiler dönemi: ortaklıklar, denge ve başkalarıyla uyum duygusal gündemin merkezinde.', 'Derinleşme ve dönüşüm dönemi: yoğun duygular, bırakmalar ve güçlü bağlar.', 'Genişleme dönemi: yolculuk, eğitim ve anlam arayışı ruhunu özgürleştirir.', 'Olgunlaşma ve sorumluluk dönemi: hedefler, kariyer ve kalıcı yapılar duygusal odağın olur.', 'Özgürleşme dönemi: arkadaşlar, topluluklar ve alışılmadık yollar duygusal tazelenme getirir.', 'İçe dönüş ve kapanış dönemi: sezgi, şefkat ve ruhsal arayış; bir döngü tamamlanıyor.'];
  const memo = new Map();

  function chartAt(date, p) {
    return buildChart({ ...p, date: '', time: '' }, date);
  }
  // Güneş araması tropikal boylamla yapılır; yıldızlı zodyakta hedef, dönüş anındaki kaymayla (ayanamsa) bulunur.
  window.AySunReturn = (lon, from, days) => {
    const A = window.Astronomy, goal = t => n360(lon + (window.AyZodiac ? window.AyZodiac.offset(t) : 0));
    let t = A.SearchSunLongitude(goal(from), from, days).date;
    for (let i = 0; i < 3; i++) t = A.SearchSunLongitude(goal(t), new Date(+t - 2 * DAY), 4).date;
    return t;
  };
  function srChart(c) {
    const now = new Date(), sun = c.points[0].lon;
    let t = window.AySunReturn(sun, new Date(now.getTime() - 200 * DAY), 400);
    if (now - t > 200 * DAY) t = window.AySunReturn(sun, new Date(t.getTime() + 300 * DAY), 100);
    const p = c.profile, pts = skyAt(t);
    let asc = null, mc = null;
    if (!p.unknownTime) try { asc = ascendant(t, +p.latitude, +p.longitude); mc = midheaven(t, +p.longitude); } catch (_) {}
    return { t, pts, asc, mc };
  }
  // Saat bilinmiyorsa dönüş anı da o kadar kayar; gezegenin iki uçtaki burçları.
  const srSigns = (p, t, c) => { const [a, b] = birthDay(c.profile); return [...new Set([-1, 1].map(k => signs[signIndex(astronomyPosition(p.key, new Date(+t + k * (b - a) / 2)))][0]))].join(' ya da '); };
  function lunarReturn(c) {
    const moon = c.points[1].lon, now = Date.now();
    const f = t => sdiff(astronomyPosition('Moon', new Date(t)), moon);
    let pt = now, pv = f(pt);
    for (let t = now + 6 * 3600e3; t < now + 30 * DAY; t += 6 * 3600e3) { const v = f(t); if (Math.sign(v) !== Math.sign(pv) && Math.abs(v - pv) < 90) { let a = pt, b = t; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (Math.sign(f(m)) === Math.sign(f(a))) a = m; else b = m; } return new Date((a + b) / 2); } pt = t; pv = v; }
    return null;
  }
  function progressed(c) {
    const age = (Date.now() - c.date.getTime()) / YEAR;
    const pd = new Date(c.date.getTime() + age * DAY);
    const pts = skyAt(pd).slice(0, 5);
    const pm = pts[1].lon, ps = pts[0].lon;
    // Progres Ay'ın bir sonraki burç değişimi (gerçek zamanda)
    const nextBoundary = (Math.floor(pm / 30) + 1) * 30;
    let when = null;
    for (let y = 0.02; y < 3; y += 0.02) { const l = astronomyPosition('Moon', new Date(c.date.getTime() + (age + y) * DAY)); if (sdiff(l, nextBoundary % 360) >= 0 && sdiff(l, nextBoundary % 360) < 20) { when = new Date(Date.now() + y * YEAR); break; } }
    const phase = Math.floor(n360(pm - ps + 22.5) / 45) % 8;
    const phases = [phase], ph = (s, n) => Math.floor(n360(n - s + 22.5) / 45) % 8;
    if (c.profile?.unknownTime && !c.noPlace) { // doğum saati günün başı ya da sonuysa progres konumlar nereye gelirdi?
      const ends = birthDay(c.profile).map(t => skyAt(new Date(t + age * DAY)).slice(0, 5));
      pts.forEach((p, i) => { const [x, y] = ends.map(q => signIndex(q[i].lon)), list = [x]; if (x !== y) { if (p.key === 'Moon') for (let k = (x + 1) % 12; k !== y; k = (k + 1) % 12) list.push(k); list.push(y); } p.signs = list; });
      phases.splice(0, 1, ...new Set(ends.map(q => ph(q[0].lon, q[1].lon))));
    }
    return { age, pd, pts, when, phases, nextSign: Math.floor(nextBoundary / 30) % 12 };
  }

  function card(c) {
    const unknown = !!c.profile?.unknownTime && !c.noPlace;
    const when = d => unknown ? `${d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })} civarı` : fmt(d);
    const sr = srChart(c), lr = unknown ? null : lunarReturn(c), pr = progressed(c);
    // Doğum haritasının ve dönüş haritasının evleri, seçilen ev sistemine göre.
    const E = window.AyAstroEngine, hn = E.housesFor(c), nh = hn.houseOf;
    const hs = sr.asc === null ? null : E.housesFor({ date: sr.t, points: sr.pts, asc: sr.asc, mc: sr.mc, first: signIndex(sr.asc), profile: c.profile }), srHouse = lon => hs ? hs.houseOf(lon) : null;
    const nNot = E.houseNote(hn), sNot = hs ? E.houseNote(hs) : nNot;
    const evNot = sNot === nNot ? nNot : [sNot && 'Dönüş haritası: ' + sNot, nNot && 'Doğum haritası: ' + nNot].filter(Boolean).join(' ');
    const srSunH = srHouse(sr.pts[0].lon), srMoonH = srHouse(sr.pts[1].lon);
    return `<div class="card pad astro-returns"><h2 class="card-title">☉ Dönüşler ve progresyonlar</h2>
<div class="two-col">
<div><h3 class="ap-sub">Güneş dönüşü · ${e(when(sr.t))}</h3>
${sr.asc !== null ? `<p class="ap-dig">${e(SRASC[signIndex(sr.asc)])}</p><p class="ap-dig"><b>SR yükselen ${e(signText(sr.asc))}</b>${unknown ? '' : ` — doğum haritanın ${nh(sr.asc)}. evine düşüyor: bu yıl ${e(houseTopics[nh(sr.asc) - 1].toLocaleLowerCase('tr-TR'))} temaları kişisel yılının çerçevesi.`}</p>
<p class="ap-dig"><b>SR Güneş ${srSunH}. evde.</b> ${e(SRSUN[srSunH - 1])}</p><p class="ap-dig"><b>SR Ay ${srMoonH}. evde.</b> Yılın duygusal ihtiyacı: ${e(SRMOON[srMoonH - 1])}.</p>` : ''}
<div class="ta-sky">${(unknown ? sr.pts.filter(p => p.key !== 'Moon') : sr.pts).map(p => `<span>${p.symbol} ${e(unknown ? srSigns(p, sr.t, c) : signs[signIndex(p.lon)][0])}${unknown ? '' : ` ${Math.floor(p.lon % 30)}°`}${sr.asc !== null ? ` · ${srHouse(p.lon)}` : ''}</span>`).join('')}</div>
<p class="hint">${unknown ? 'Doğum saatin bilinmediği için dönüşün yükseleni, evleri, Ay\'ı ve Ay dönüşü gösterilmiyor; tarih öğlen saatine göre yaklaşıktır.' : c.noPlace ? 'Doğum yerin eksik olduğu için dönüşün yükseleni ve evleri gösterilmiyor.' : 'Konum olarak doğum yerin kullanıldı.'}${evNot ? ' ' + evNot : ''} Güneş dönüşü haritası, o andan bir sonraki doğum gününe kadar geçerli kabul edilir.</p>
${lr ? `<h3 class="ap-sub">Ay dönüşü · ${e(fmt(lr))}</h3><p class="ap-dig">Ay doğumdaki yerine her ~27,3 günde döner; bu an, önümüzdeki bir aylık duygusal döngünün başlangıcıdır. O sırada Ay ${e(signs[signIndex(c.points[1].lon)][0])} burcunda olacak.</p>` : ''}</div>
<div><h3 class="ap-sub">İkincil progresyonlar · ${pr.age.toFixed(1)} yaş</h3>
<p class="hint">Gün = yıl: doğumundan sonraki her gün, hayatının bir yılına karşılık gelir.${nNot ? ' ' + nNot : ''}</p>
${pr.pts.map(p => `<div class="placement-row"><span>${p.symbol} Progres ${e(p.name)}</span><b>${e(unknown ? signNames(p) : signText(p.lon))}${nh(p.lon) ? ` · ${nh(p.lon)}. ev` : ''}</b></div>`).join('')}
<p class="ap-dig">${signsOf(pr.pts[1]).map(i => `<b>Progres Ay ${e(sure(pr.pts[1]) ? signs[i][0] : SIGN_IF[i])}${sure(pr.pts[1]) ? '.' : ':'}</b> ${e(PMOON[i])}`).join(' ')} Yaklaşık 2,5 yıl sürer.${pr.when && !unknown ? ` ${e(signs[pr.nextSign][0])} burcuna geçişi: ${e(pr.when.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' }))}.` : ''}</p>${unknown ? '<p class="hint">Doğum saatin bilinmediği için progres Ay\'ın olası burçları ve evreleri gösteriliyor; geçiş tarihi gösterilmiyor.</p>' : ''}
<p class="ap-dig"><b>Progres Güneş ${e(signNames(pr.pts[0]))}:</b> yaklaşık 30 yıllık kimlik döneminde ${e(signsOf(pr.pts[0]).map(i => signs[i][4]).join(' ya da '))} temaları öne çıkıyor${sure(pr.pts[0]) && sure(c.points[0]) && signIndex(pr.pts[0].lon) !== signIndex(c.points[0].lon) ? `; doğum Güneş'in ${e(signs[signIndex(c.points[0].lon)][0])} burcundan bu burca ilerledi` : ''}.</p>
${pr.phases.map(i => `<p class="ap-dig"><b>Progres Ay evresi · ${PH[i]}${pr.phases.length > 1 ? ' ise' : ''}:</b> 30 yıllık progres döngüsünde ${PH_TXT[i]}.</p>`).join('')}</div>
</div></div>`;
  }
  function enhance() {
    if (typeof state === 'undefined' || state.view !== 'natal' || !mystic.chart) return;
    const inner = document.querySelector('#content .content-inner');
    if (!inner || inner.querySelector('.astro-returns, .astro-returns-slot')) return;
    const c = mystic.chart, key = chartKey(c) + ':' + (state.settings.house_system || '') + ':' + Math.floor(Date.now() / 36e5) + ':' + Intl.DateTimeFormat().resolvedOptions().timeZone;
    // Ağır hesap: sayfa önce görünsün, kart hemen ardından eklensin.
    // Harita, anahtar ve yer birlikte tutulur: araya başka çizim girerse eski iş yeni sayfaya yazmaz.
    inner.insertAdjacentHTML('beforeend', '<div class="astro-returns-slot"></div>');
    const slot = inner.lastElementChild;
    const run = () => { if (!slot.isConnected) return; try { if (!memo.has(key)) memo.set(key, card(c)); slot.outerHTML = memo.get(key); } catch (err) { slot.remove(); } };
    memo.has(key) ? run() : setTimeout(run, 60);
  }
  if (typeof render === 'function') { const base = render; render = function () { const out = base.apply(this, arguments); enhance(); return out; }; }
})();
