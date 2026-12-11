/*
 * Ay Atlası — zamanlama araçları (ChatGPT listesi G01–G03, G05–G06, F05, F07, F08, F10).
 *
 * Ay takvimi sayfasına "Ay bugün" paneli:
 *   • Ay yaşı (son yeni aydan beri), gerçek aydınlanma yüzdesi, büyüyor/küçülüyor
 *   • Önümüzdeki 3 günün Ay burç geçişleri (yerel saatle)
 *   • Önümüzdeki 48 saatin Ay açıları (Güneş–Plüton, kesinleşme saatleri)
 *   • Ay boşlukta (void of course): burç değiştirmeden önceki son ana açıdan burç
 *     girişine kadar geçen dönem (Güneş–Satürn + dış gezegenler, beş ana açı)
 * Doğum haritası sayfasına "Kişisel döngüler":
 *   • Güneş dönüşü (solar return) anı, yıllık profeksiyon evi ve yıl yöneticisi,
 *     Satürn ve Jüpiter dönüşleri (geçmiş ve gelecek kesinleşmeler)
 * Kesin anlar ikiye bölme (bisection) yöntemiyle dakika hassasiyetinde bulunur.
 */
(() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const H = 3600e3, DAY = 864e5;
  const sdiff = (a, b) => ((a - b + 540) % 360) - 180; // işaretli fark
  const fmt = d => d.toLocaleString('tr-TR', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const fmtD = d => d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
  const DAT = ["Koç'a", "Boğa'ya", "İkizler'e", "Yengeç'e", "Aslan'a", "Başak'a", "Terazi'ye", "Akrep'e", "Yay'a", "Oğlak'a", "Kova'ya", "Balık'a"];
  const ASP = [['Kavuşum', 0, '☌'], ['Altmışlık', 60, '⚹'], ['Kare', 90, '□'], ['Üçgen', 120, '△'], ['Karşıt', 180, '☍']];
  const BODIES = [['Sun', 'Güneş', '☉'], ['Mercury', 'Merkür', '☿'], ['Venus', 'Venüs', '♀'], ['Mars', 'Mars', '♂'], ['Jupiter', 'Jüpiter', '♃'], ['Saturn', 'Satürn', '♄'], ['Uranus', 'Uranüs', '♅'], ['Neptune', 'Neptün', '♆'], ['Pluto', 'Plüton', '♇']];
  const pos = (k, t) => astronomyPosition(k, new Date(t));

  // f(t) işaret değiştirdiğinde kökü ikiye bölmeyle bul
  function root(f, a, b, n = 40) { let fa = f(a); for (let i = 0; i < n; i++) { const m = (a + b) / 2, fm = f(m); if (Math.sign(fm) === Math.sign(fa)) { a = m; fa = fm; } else b = m; } return (a + b) / 2; }

  function moonIngresses(from, hours) {
    const out = []; let prev = signIndex(pos('Moon', from));
    for (let t = from + H; t <= from + hours * H; t += H) {
      const s = signIndex(pos('Moon', t));
      if (s !== prev) {
        const target = s * 30;
        const ti = root(x => sdiff(pos('Moon', x), target), t - H, t);
        out.push({ t: new Date(ti), sign: s }); prev = s;
      }
    }
    return out;
  }
  // Izgaradaki konumlar her gövde için bir kez hesaplanır (eskiden her açı türü için yeniden: 144 saatte ~10 bin konum, Ay takvimi ilk açılışta ~1 sn).
  // Kök 24 adımda: 2 saatlik aralıkta ~0,4 ms hassasiyet (40 adım gereksizdi).
  function moonAspects(from, hours) {
    const out = [], N = Math.floor(hours / 2), grid = k => Array.from({ length: N + 1 }, (_, i) => pos(k, from + i * 2 * H)), M = grid('Moon');
    for (const [k, name, sym] of BODIES) {
      const B = grid(k);
      for (const [an, ex, g] of ASP) for (const sgn of ex === 0 || ex === 180 ? [1] : [1, -1]) {
        const f = t => sdiff(pos('Moon', t) - pos(k, t), sgn * ex), F = i => sdiff(M[i] - B[i], sgn * ex);
        let pv = F(0);
        for (let i = 1; i <= N; i++) {
          const v = F(i);
          if (Math.sign(v) !== Math.sign(pv) && Math.abs(v - pv) < 90) out.push({ t: new Date(root(f, from + (i - 1) * 2 * H, from + i * 2 * H, 24)), k, name, sym, an, g });
          pv = v;
        }
      }
    }
    return out.sort((a, b) => a.t - b.t);
  }

  let moonUntil = 0;
  function moonPanel() {
    const now = Date.now(), A = window.Astronomy;
    let age = null, illum = null, growing = null;
    try {
      // 30 gün geriden aranınca yeni aydan hemen sonra bir önceki yeni ay bulunur (GPT: 9 Ara 04.00'te "29 gün 18 saat"); şimdiye en yakın geçmiş yeni ay alınır.
      let last = A.SearchMoonPhase(0, new Date(now - 30 * DAY), 31);
      for (let nx; last && (nx = A.SearchMoonPhase(0, new Date(last.date.getTime() + DAY), 31)) && nx.date.getTime() <= now;) last = nx;
      age = (now - last.date.getTime()) / DAY;
      const ill = A.Illumination(A.Body.Moon, new Date(now)); illum = ill.phase_fraction * 100;
      growing = A.MoonPhase(new Date(now)) < 180; // yaşla aynı hesap: yeni ay anında ikisi ayrışmasın (GPT 14. tur, ~46 sn)
    } catch (_) {}
    const ingr = moonIngresses(now, 72);
    // Geriye 3 gün: boşluğu başlatan son açı 36 saatten eski olabilir (Codex: 12 Ara 11.00'de kart yoktu). İleriye de 3 gün (burç girişleriyle aynı):
    // sıradaki giriş 48 saatten uzaksa aradaki son açı kaçıyordu (Codex tur 2: 31 Oca 2027, 2 Şub 16.05 Venüs yerine 04.47 Jüpiter). Liste yine 48 saat.
    const asp = moonAspects(now - 72 * H, 144);
    const upcoming = asp.filter(a => a.t.getTime() >= now && a.t.getTime() <= now + 48 * H);
    // Ay boşlukta: bir sonraki burç girişinden önceki son ana açı
    let voc = '';
    const nextIn = ingr[0];
    if (nextIn) {
      const before = asp.filter(a => a.t < nextIn.t);
      const lastA = before[before.length - 1];
      if (lastA) {
        const active = now >= lastA.t.getTime() && now < nextIn.t.getTime();
        voc = `<div class="mt-voc ${active ? 'on' : ''}"><b>${active ? '◌ Ay şu an boşlukta' : '◌ Sıradaki boşluk dönemi'}</b><p>${fmt(lastA.t)} → ${fmt(nextIn.t)}</p><small>Son açı: ☽ ${lastA.g} ${lastA.sym} ${e(lastA.name)}. Geleneksel olarak yeni başlangıçlar yerine tamamlama, dinlenme ve gözden geçirme için uygun sayılır.</small></div>`;
      }
    }
    // Panel ilk değişeceği ana dek geçerli: saat başı, sıradaki evre (yeni ay, dolunay, dördünler), burç geçişi, açı ya da boşluk sınırı
    // (GPT 17. tur: saatlik önbellek yeni aydan sonra bir saate dek "29 gün · küçülüyor" gösteriyordu).
    let q = null; try { q = A.SearchMoonQuarter(new Date(now))?.time?.date?.getTime(); } catch (_) {}
    // Ay yaşı saate yuvarlanır, aydınlanma 0,1 hassasiyetle yazılır: ikisi de değiştiği anda yenilensin (eskime sondası: "12 gün 11 saat", "%96.7" kalıyordu).
    let ageAt = null, illAt = null;
    if (age !== null) ageAt = now + ((Math.round(age * 24) + 0.5) / 24 - age) * DAY;
    try { if (illum !== null) { const r = (A.Illumination(A.Body.Moon, new Date(now + 6e5)).phase_fraction * 100 - illum) / 6e5, edge = Math.round(illum * 10) / 10 + (r > 0 ? 0.05 : -0.05); if (r) illAt = now + Math.min(H, Math.max(3e4, (edge - illum) / r)); } } catch (_) {}
    // Panel Ay'ı tam derece yazar (Başak 3°): bir sonraki derece geçişinde önbellek biter (Codex: 5 dk'lık yenileme eski dereceyi gösteriyordu).
    let degAt = null; try { const l0 = pos('Moon', now), r = (((pos('Moon', now + 6e5) - l0) % 360) + 360) % 360 / 6e5; if (r > 0) degAt = now + (Math.floor(l0) + 1 - l0) / r + 1000; } catch (_) {}
    moonUntil = Math.min(...[(Math.floor(now / H) + 1) * H, ageAt, illAt, degAt, q, nextIn?.t?.getTime(), upcoming[0]?.t?.getTime(), ...asp.map(a => a.t.getTime())].filter(t => Number.isFinite(t) && t > now));
    return `<div class="card pad moon-tools"><div class="eyebrow">AY BUGÜN</div>
<div class="mt-stats">${age !== null ? `<div><b>${Math.floor(Math.round(age * 24) / 24)} gün ${Math.round(age * 24) % 24} saat</b><small>Ay yaşı</small></div>` : ''}${illum !== null ? `<div><b>%${illum.toFixed(1)}</b><small>Aydınlanma · ${growing ? 'büyüyor' : 'küçülüyor'}</small></div>` : ''}<div><b>${signs[signIndex(pos('Moon', now))][1]} ${e(signs[signIndex(pos('Moon', now))][0])} ${Math.floor(pos('Moon', now) % 30)}°</b><small>Ay'ın konumu</small></div></div>
${voc}
<div class="two-col mt-cols"><div><h3 class="ap-sub">Burç geçişleri</h3>${ingr.map(x => `<p class="ap-dig">☽ ${DAT[x.sign]} geçiyor · <b>${fmt(x.t)}</b></p>`).join('') || '<p class="hint">Önümüzdeki 3 günde burç geçişi yok.</p>'}</div>
<div><h3 class="ap-sub">Önümüzdeki 48 saatin Ay açıları</h3>${upcoming.map(a => `<p class="ap-dig">☽ ${a.g} ${a.sym} ${e(a.name)} <small>${e(a.an)}</small> · <b>${fmt(a.t)}</b></p>`).join('') || '<p class="hint">Bu aralıkta ana açı yok.</p>'}</div></div>
<p class="hint">Saatler bu cihazın saat dilimine göredir. Boşluk dönemi Güneş–Plüton arasındaki beş ana açıya göre hesaplanır.</p></div>`;
  }

  /* ---------- Kişisel döngüler ---------- */
  function passes(key, natalLon, fromMs, toMs, step) {
    const out = []; const f = t => sdiff(pos(key, t), natalLon);
    const S = []; for (let t = fromMs; t <= toMs; t += step) S.push([t, f(t)]);
    let top = -2; // tepe aranan son üçlünün ortası
    for (let i = 1; i < S.length; i++) {
      const [pt, pv] = S[i - 1], [t, v] = S[i];
      if (Math.sign(v) !== Math.sign(pv) && Math.abs(v - pv) < 90) { out.push(new Date(root(f, pt, t))); continue; }
      // Durağanlık: gezegen doğum derecesini bir adım içinde geçip geri dönebilir; örneklerde işaret değişmez, yalnız yön döner.
      // Üç örnekte de aynı işaret, yön değişmiş ve dereceye yakınsa tepe noktası aranır; öbür yana geçmişse iki kesinleşme vardır (Codex 11 Ara).
      const nx = S[i + 1]; if (!nx || top === i - 1) continue; const [nt, nv] = nx; // eşit komşuda bir önceki üçlü aynı tepeyi zaten aradı (Codex 11 Ara tur 3–4)
      if (Math.abs(v) >= 2 || Math.sign(pv) !== Math.sign(v) || Math.sign(nv) !== Math.sign(v) || (v - pv) * (nv - v) > 0) continue; // eşit komşu (eğim 0) da tepe sayılır (Codex tur 2)
      top = i; const g = x => f(x) * Math.sign(v), k = (Math.sqrt(5) - 1) / 2; let a = pt, b = nt, c = b - k * (b - a), d = a + k * (b - a), gc = g(c), gd = g(d);
      for (let j = 0; j < 40; j++) { if (gc < gd) { b = d; d = c; gd = gc; c = b - k * (b - a); gc = g(c); } else { a = c; c = d; gc = gd; d = a + k * (b - a); gd = g(d); } }
      const tm = (a + b) / 2; if (g(tm) < 0) out.push(new Date(root(f, pt, tm)), new Date(root(f, tm, nt)));
    }
    out.sort((x, y) => x - y);
    return out.filter((d, i) => !i || d - out[i - 1] > 1000); // yalnız aynı kök (kök arama payı içinde) ayıklanır; yakın iki ayrı kök kalır
  }
  function cyclesCard(c) {
    const A = window.Astronomy, now = new Date(), birth = c.date;
    const sun = c.points[0].lon, sat = c.points.find(p => p.key === 'Saturn').lon, jup = c.points.find(p => p.key === 'Jupiter').lon;
    // Dönüşler kartıyla aynı hesap: şu anki döngünün başı (prev) ve sıradaki dönüş (next).
    let sr = null; try { sr = window.AySunReturns(sun, now); } catch (_) {}
    const ageYears = Math.floor((now - birth) / (365.2425 * DAY));
    const unknown = !!c.profile?.unknownTime;
    const srWhen = d => unknown && !c.noPlace ? fmtD(d) + ' civarı' : d.toLocaleString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }); // yıl her zaman görünür
    const profHouse = ageYears % 12 + 1, profSign = (c.first + ageYears) % 12;
    const RUL = ['Mars', 'Venüs', 'Merkür', 'Ay', 'Güneş', 'Merkür', 'Venüs', 'Mars', 'Jüpiter', 'Satürn', 'Satürn', 'Jüpiter'];
    const satP = passes('Saturn', sat, birth.getTime() + 20 * 365 * DAY, birth.getTime() + 95 * 365 * DAY, 4 * DAY);
    const jupP = passes('Jupiter', jup, birth.getTime() + 5 * 365 * DAY, birth.getTime() + 100 * 365 * DAY, 3 * DAY);
    const group = list => { const g = []; list.forEach(d => { const last = g[g.length - 1]; if (last && d - last[last.length - 1] < 400 * DAY) last.push(d); else g.push([d]); }); return g; };
    // Sıra numarası filtrelemeden önce verilir: eski Jüpiter dönüşleri gizlenince 2019 dönüşü "1." görünüyordu, hesaptaki 5. dönüş (Codex).
    const row = (gs, label) => gs.slice(0, 7).map(([g, i]) => { const past = g[g.length - 1] < now; return `<p class="ap-dig ${past ? 'past' : ''}"><b>${i + 1}. ${label}</b> · ${g.map(fmtD).join(' / ')} <small>(${Math.round((g[0] - birth) / (365.2425 * DAY))} yaş)</small>${past ? '' : ' <em>yaklaşıyor</em>'}</p>`; }).join('');
    return { until: sr?.next ? +sr.next : Date.now() + DAY, html: `<div class="card pad astro-cycles"><h2 class="card-title">⟳ Kişisel döngüler</h2>
<div class="mt-stats">${sr?.next ? `<div><b>${srWhen(sr.next)}</b><small>Sıradaki Güneş dönüşün (solar return)</small></div>` : ''}${unknown ? '' : `<div><b>${profHouse}. ev · ${e(signs[profSign][0])}</b><small>${ageYears} yaş profeksiyonu · yıl yöneticisi ${RUL[profSign]}</small></div>`}</div>
<p class="hint">Güneş dönüşü, Güneş'in doğumundaki dereceye döndüğü andır; yeni kişisel yılının haritası bu andan çıkarılır. ${sr?.prev ? `Şu anki kişisel yılın ${srWhen(sr.prev)} dönüşüyle başladı; sıradaki dönüş yeni yılı başlatır. ${e(window.AyTzNote?.(sr.prev, sr.next) || '')} ` : ''}${unknown ? '' : `Profeksiyonda her yaş bir ev ilerlenir: bu yıl ${houseTopics[profHouse - 1].toLocaleLowerCase('tr-TR')} temaları öne çıkar.`}</p>
<h3 class="ap-sub">♄ Satürn dönüşleri</h3>${row(group(satP).map((g, i) => [g, i]), 'Satürn dönüşü')}
<p class="hint">Satürn yaklaşık 29,5 yılda doğum haritandaki yerine döner: olgunlaşma, sorumluluk ve hayatı yeniden yapılandırma dönemi. Retro nedeniyle bir dönüş birkaç kez kesinleşebilir.</p>
<h3 class="ap-sub">♃ Jüpiter dönüşleri</h3>${row(group(jupP).map((g, i) => [g, i]).filter(([g]) => g[g.length - 1] > new Date(now.getTime() - 15 * 365 * DAY)), 'Jüpiter dönüşü')}
<p class="hint">Jüpiter yaklaşık 12 yılda bir döner: büyüme, fırsat ve anlam arayışının yeni bir döngüsü.</p></div>` };
  }

  // Hesaplar ağır olduğu için önbellek: Ay paneli ilk değişeceği ana dek (en çok bir saat), döngüler her harita için bir kez.
  const memo = {};
  const zone = () => ':' + Intl.DateTimeFormat().resolvedOptions().timeZone; // saatler cihazın saat diliminde yazılır
  function enhance() {
    if (typeof state === 'undefined') return;
    const inner = document.querySelector('#content .content-inner');
    if (!inner) return;
    if (state.view === 'lunar' && !inner.querySelector('.moon-tools')) {
      try { const head = inner.querySelector('.moon-overview'); const k = 'moon' + zone(); if (!(Date.now() < memo[k]?.until && Date.now() >= memo[k].at)) memo[k] = { html: moonPanel(), until: moonUntil, at: Date.now() }; const html = memo[k].html; if (head) head.insertAdjacentHTML('afterend', html); else inner.insertAdjacentHTML('beforeend', html); } catch (_) {}
    }
    if (state.view === 'natal' && mystic.chart && !inner.querySelector('.astro-cycles, .astro-cycles-slot')) {
      inner.insertAdjacentHTML('beforeend', '<div class="astro-cycles-slot"></div>');
      const c = mystic.chart, slot = inner.lastElementChild, key = 'cyc:' + chartKey(c) + ':' + (state.settings.house_system || '') + ':' + new Date().toDateString() + zone();
      // Günlük önbellek, ama sıradaki Güneş dönüşü geçince kart yeniden hesaplanır (şu anki yıl ve sıradaki dönüş değişir).
      setTimeout(() => { if (!slot.isConnected) return; try { if (!(Date.now() < memo[key]?.until)) memo[key] = cyclesCard(c); const d = document.createElement('div'); d.innerHTML = memo[key].html; const el = d.firstElementChild; slot.replaceWith(el); window.AyLiveCard?.(el, memo[key].until, () => cyclesCard(c)); } catch (_) { slot.remove(); } }, 30);
    }
  }
  if (typeof render === 'function') {
    const base = render;
    render = function () { const out = base.apply(this, arguments); enhance(); return out; };
  }
  /* Ay ekranı açık kalırken de güncel: panelin geçerlilik anı (saat başı, yeni ay, dolunay, dördün, burç geçişi, açı) geçince ekran
   * birkaç saniye içinde kendiliğinden yeniden çizilir; başlıktaki evre ve paneldeki yaş, büyüyor/küçülüyor birlikte değişir. Arka plandan
   * dönünce hemen bakılır. Tek uzun zamanlayıcı yerine kısa yoklama: saat elle değişse ya da cihaz uykudan uyansa da kaçmaz.
   * Yazı yazılırken, değiştirilmiş alan ya da açık pencere varken beklenir (bağımsız test, c38d51e: açık panel yeni ayı kaçırıyordu). */
  function fresh() {
    if (document.hidden || typeof state === 'undefined' || state.view !== 'lunar' || typeof render !== 'function') return;
    const m = memo['moon' + zone()];
    if (!m || (Date.now() < m.until + 1000 && Date.now() >= m.at) || !document.querySelector('#content .moon-tools')) return; // saat geri alındıysa da (m.at)
    const a = document.activeElement;
    if (a?.closest?.('#content') && a.matches('input,textarea,select,[contenteditable]:not([contenteditable="false"])')) return;
    if ([...document.querySelectorAll('#content input,#content textarea')].some(x => x.type !== 'file' && (x.type === 'checkbox' || x.type === 'radio' ? x.checked !== x.defaultChecked : x.value !== x.defaultValue))) return;
    if (document.querySelector('#modalRoot > *, #content .atlas-overlay') || window.AyBusy?.()) return; // seçili metin, basılı parmak, body altındaki pencere de (Codex 2. tur)
    render();
  }
  setInterval(fresh, 5000);
  document.addEventListener('visibilitychange', fresh);
  window.addEventListener('pageshow', fresh);
  window.AyAstroTime = { moonIngresses, moonAspects, passes };
})();
