/*
 * Ay Atlası — Zaman Atlası (ChatGPT listesi T01–T07, T11, T13–T15).
 *
 * Kişisel transitler: gökyüzündeki gezegenlerin doğum haritandaki noktalarla yaptığı
 * ana açılar, her biri için
 *   • orba giriş (başlangıç), kesinleşme anı/anları, orbdan çıkış (bitiş),
 *   • retro yüzünden tekrar eden kesinleşmeler aynı transit altında toplanır,
 *   • 30 / 90 / 365 günlük liste ve yatay zaman çizelgesi (bugün çizgisi, elmas = kesinleşme),
 *   • uzun (Jüpiter–Plüton) ve kısa (Güneş–Mars) dönem temaları ayrı gruplanır.
 * Zaman yolculuğu: geçmiş ya da gelecek herhangi bir güne git; o günün gökyüzü, haritana
 * düşen evler, o güne ait transitler ve o gün yazdığın notlar/kartlar birlikte görünür.
 * Kesin anlar gerçek zaman damgasında kök bulma (Illinois) ile saniye hassasiyetinde bulunur. Hepsi cihazda hesaplanır.
 */
(() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DAY = 864e5, n360 = x => ((x % 360) + 360) % 360, sdiff = (a, b) => ((a - b + 540) % 360) - 180;
  const fmtD = d => d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' });
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const TB = [['Sun', 'Güneş', '☉', 1.5], ['Mercury', 'Merkür', '☿', 1.5], ['Venus', 'Venüs', '♀', 1.5], ['Mars', 'Mars', '♂', 2], ['Jupiter', 'Jüpiter', '♃', 2], ['Saturn', 'Satürn', '♄', 2], ['Uranus', 'Uranüs', '♅', 1.5], ['Neptune', 'Neptün', '♆', 1.5], ['Pluto', 'Plüton', '♇', 1.5]];
  const SLOW = new Set(['Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto']);
  const ASP = [['Kavuşum', 0, '☌', 'konuyu yoğunlaştırır, yeni bir başlangıç tohumlar'], ['Altmışlık', 60, '⚹', 'bir fırsat kapısı aralar; adım atarsan destek bulursun'], ['Kare', 90, '□', 'gerilim yaratır; harekete geçmeye ve büyümeye zorlar'], ['Üçgen', 120, '△', 'akış ve kolaylık getirir; doğal yeteneklerini kullanmak kolaylaşır'], ['Karşıt', 180, '☍', 'dengeyi sınar; ilişkiler ve başkalarının aynasıyla farkındalık getirir']];
  const TDOM = { Sun: 'kimlik ve canlılık', Mercury: 'düşünce ve iletişim', Venus: 'sevgi ve değerler', Mars: 'enerji ve cesaret', Jupiter: 'büyüme ve fırsat', Saturn: 'yapı, sorumluluk ve olgunlaşma', Uranus: 'beklenmedik değişim ve özgürleşme', Neptune: 'hayal, sezgi ve çözülme', Pluto: 'derin dönüşüm ve güç' };

  // Günlük gezegen konumları önbelleği
  const posCache = new Map();
  // Kaba tarama: tam saat başlarındaki konum (önbellekte). Değer her zaman o saat başının kendisi için hesaplanır; eskiden ilk sorulan anın
  // konumu saklanıyordu ve sonuç oturumun başladığı saate göre değişiyordu (dot: aynı transit bir oturumda 8, öbüründe 9 Aralık).
  const pos = (k, t) => { const h = Math.round(t / 36e5), key = k + h + (window.AyZodiac?.sidereal?.() ? 's' : ''); if (!posCache.has(key)) { posCache.set(key, astronomyPosition(k, new Date(h * 36e5))); if (posCache.size > 8000) posCache.delete(posCache.keys().next().value); } return posCache.get(key); }; // sınır: ekran saatlerce açık kalıp yeniden tarasa da büyümez (Codex son tur)
  // Kesin an: konum istenen gerçek zaman damgasında (önbelleksiz). Illinois (regula falsi) yöntemi; uçlardaki değerler bilinir
  // (tarama anları saat başında, önbellekteki değer gerçek). Kökü çevreleyen aralık 1 saniyeden daralınca durur.
  const exact = (k, t) => astronomyPosition(k, new Date(t));
  function root(f, a, b, fa = f(a), fb = f(b), tol = 1000) {
    if (!(Math.sign(fa) !== Math.sign(fb))) return Math.abs(fa) < Math.abs(fb) ? a : b;
    // Durma ölçütü köke kalan aralığın genişliği: tahminin az değişmesi yetmez, kök bir uca çok yakınsa tahmin
    // yavaş ilerler ve erken durur (GPT: 01.57.54 yerine 00.00.01). Illinois yarılaması iki ucu da köke çeker.
    let m = a, side = 0;
    for (let i = 0; i < 80; i++) {
      m = (a * fb - b * fa) / (fb - fa); const fm = f(m);
      if (fm === 0) return m;
      if (Math.sign(fm) === Math.sign(fb)) { b = m; fb = fm; if (side === -1) fa /= 2; side = -1; } else { a = m; fa = fm; if (side === 1) fb /= 2; side = 1; }
      if (b - a < tol) return (a + b) / 2;
    }
    return m;
  }

  function natalPoints(c) {
    const pts = c.points.map(p => ({ key: p.key, name: p.name, symbol: p.symbol, lon: p.lon, domain: p.domain, ...(p.samples ? { samples: p.samples, path: p.path } : {}) })); // samples (path: + durağanlık uçları): saatsiz haritada gün boyu konumlar (sapma aralığı için)
    // Saat bilinmiyorsa Ay'ın yeri gün içinde 6-7° kayar; "kesinleşme" günü söylenemez.
    if (c.profile?.unknownTime) return pts.filter(p => p.key !== 'Moon');
    pts.push({ key: 'ASC', name: 'Yükselen', symbol: 'ASC', lon: c.asc, domain: 'kendini ifade ediş ve beden' }, { key: 'MC', name: 'MC', symbol: 'MC', lon: c.mc, domain: 'kariyer ve görünürlük' });
    return pts.filter(p => Number.isFinite(p.lon)); // doğum yeri eksikse yükselen ve MC yoktur
  }

  // Bir dönemdeki bütün transitler
  const tCache = new Map();
  // slowOnly: telefondaki bildirim planı yalnız yavaş gezegenlerin kesinleşmesini kullanır; hızlıları hiç taramaz.
  function transits(c, fromMs, days, slowOnly = false) {
    // Tarama anları saat başında (önbellekteki konum o anın gerçek konumu). Başlangıç aşağı yuvarlanır, son örnek istenen
    // bitişin gerisinde kalmaz: 00.29 başlangıçlı bir günlük tarama ertesi günün 00.29'unu da kapsar (GPT).
    const endMs = fromMs + days * DAY, step = DAY; fromMs = Math.floor(fromMs / 36e5) * 36e5;
    const lastT = fromMs + Math.ceil((endMs - fromMs) / step) * step;
    // Anahtar taramanın gerçek saatleriyle: aynı günün 00.00 ve 23.00 başlangıçlı taramaları ayrı sonuçtur (GPT).
    const ck = `${chartKey(c)}:${fromMs}:${lastT}:${slowOnly}`;
    if (tCache.has(ck)) return tCache.get(ck);
    const NP = natalPoints(c), out = [];
    for (const [tk, tn, ts, orb] of TB) {
      if (slowOnly && !SLOW.has(tk)) continue;
      for (const np of NP) for (const [an, ex, ag, am] of ASP) for (const sgn of ex === 0 || ex === 180 ? [1] : [1, -1]) {
        const target = n360(np.lon + sgn * ex);
        const f = t => sdiff(pos(tk, t), target), fx = t => sdiff(exact(tk, t), target), edge = t => Math.abs(fx(t)) - orb;
        // Örnek tam hedefteyse (sapma 0) işaret bir saniye sonrasından alınır: aynı kök iki komşu aralıkta iki kez yazılmaz (GPT).
        const fs = t => { const v = f(t); return v === 0 ? fx(t + 1000) || Number.EPSILON : v; };
        let cur = null, prevT = fromMs - step, prevV = fs(prevT);
        for (let t = fromMs; t <= lastT; t += step) {
          const v = fs(t), inOrb = Math.abs(v) <= orb;
          // Orba giriş ve çıkış da iki günlük örnek arasında gerçek konumla aranır (kaba gün değil)
          if (inOrb && !cur) cur = { tk, tn, ts, np, an, ag, am, start: Math.abs(prevV) > orb ? root(edge, prevT, t, Math.abs(prevV) - orb, Math.abs(v) - orb, 3e4) : t, exacts: [], slow: SLOW.has(tk) };
          if (cur && Math.sign(v) !== Math.sign(prevV) && Math.abs(v - prevV) < 30) cur.exacts.push(root(fx, prevT, t, prevV, v));
          // Duraklama: gezegen hedefe çok yakın dönerse iki kesinleşme aynı gün içinde olur, günlük örneklerin işareti değişmez.
          // Bu örnek komşularına göre tepe/dip ise ve hedefe günlük hareketten yakınsa, [t-1g, t+1g] içinde hedefe en yakın an aranır;
          // orada işaret değişiyorsa iki kök. Sonraki örneğe (tarama sonundan bir gün sonrası olsa da) bakılır (GPT: son gündeki duraklama).
          if (cur && inOrb && Math.sign(v) === Math.sign(prevV)) {
            const nv = fs(t + step);
            if (Math.sign(nv) === Math.sign(v) && (v - prevV) * (nv - v) < 0 && Math.abs(v) < Math.max(Math.abs(v - prevV), Math.abs(nv - v))) {
              const sg = Math.sign(v), g = u => sg * fx(u); let lo = t - step, hi = t + step;
              for (let i = 0; i < 24; i++) { const m1 = lo + (hi - lo) * 0.382, m2 = lo + (hi - lo) * 0.618; if (g(m1) < g(m2)) hi = m2; else lo = m1; }
              const e = (lo + hi) / 2, fe = fx(e);
              if (Math.sign(fe) !== sg) cur.exacts.push(...[root(fx, t - step, e, prevV, fe), root(fx, e, t + step, fe, nv)].filter(r => r <= lastT));
            }
          }
          // Orb dışından duraklayıp orba kısa süre değip dönen gezegen: iki günlük örnek de orb dışında kalır (Codex: Merkür 16.32–00.39
          // arası orbda, listede yoktu). Örnek komşularına göre hedefe en yakınsa [t-1g, t+1g] içinde en yakın an aranır; orba giriyorsa yazılır.
          if (!cur && !inOrb && Math.abs(prevV) > orb && Math.sign(v) === Math.sign(prevV) && Math.abs(v) < Math.abs(prevV)) {
            const nv = fs(t + step);
            // Ucuz eleme: iki gün içindeki en yakın an, örnekten komşu farklarının büyüğünden daha fazla yaklaşamaz (Codex tur 2: 365 günde 8,6 kat hesap).
            if (Math.sign(nv) === Math.sign(v) && Math.abs(nv) > orb && Math.abs(nv) >= Math.abs(v) && Math.abs(v) - Math.max(Math.abs(v - prevV), Math.abs(nv - v)) <= orb) {
              const g = u => Math.abs(fx(u)); let lo = t - step, hi = t + step;
              for (let i = 0; i < 30; i++) { const m1 = lo + (hi - lo) * 0.382, m2 = lo + (hi - lo) * 0.618; if (g(m1) < g(m2)) hi = m2; else lo = m1; }
              const e = (lo + hi) / 2, fe = fx(e);
              if (Math.abs(fe) <= orb && e <= lastT) {
                const ex = Math.sign(fe) !== Math.sign(v) ? [root(fx, t - step, e, prevV, fe), root(fx, e, t + step, fe, nv)] : [];
                out.push({ tk, tn, ts, np, an, ag, am, start: root(edge, t - step, e, Math.abs(prevV) - orb, Math.abs(fe) - orb, 3e4), exacts: ex.filter(r => r <= lastT), slow: SLOW.has(tk), end: root(edge, e, t + step, Math.abs(fe) - orb, Math.abs(nv) - orb, 3e4) });
              }
            }
          }
          if (!inOrb && cur) { cur.end = root(edge, prevT, t, Math.abs(prevV) - orb, Math.abs(v) - orb, 3e4); /* giriş/çıkış gün olarak gösterilir: 30 sn yeter */ out.push(cur); cur = null; }
          prevT = t; prevV = v;
        }
        if (cur) { cur.end = null; out.push(cur); }
      }
    }
    // Başlangıç tarihi aralığın başındaysa, gerçek başlangıç daha önce: geriye doğru tara
    out.forEach(x => {
      if (x.start === fromMs) {
        const target = n360(x.np.lon + (ASP.find(a => a[0] === x.an)[1]) * (1));
        let t = fromMs; const orb = TB.find(b => b[0] === x.tk)[3];
        const f = tt => Math.min(Math.abs(sdiff(pos(x.tk, tt), n360(x.np.lon + ASP.find(a => a[0] === x.an)[1]))), Math.abs(sdiff(pos(x.tk, tt), n360(x.np.lon - ASP.find(a => a[0] === x.an)[1]))));
        // Geri tarama en çok ~4 yıl (Plüton gibi yavaş, retro döngülü transitler); sınıra dayanırsa başlangıç "ya da daha önce" yazılır (GPT).
        let k = 0; for (; k < 1500 && f(t - DAY) <= orb; k++) t -= DAY; if (k === 1500) x.startCut = true;
        const fe = tt => Math.min(Math.abs(sdiff(exact(x.tk, tt), n360(x.np.lon + ASP.find(a => a[0] === x.an)[1]))), Math.abs(sdiff(exact(x.tk, tt), n360(x.np.lon - ASP.find(a => a[0] === x.an)[1])))) - orb;
        x.start = fe(t - DAY) > 0 && fe(t) <= 0 ? root(fe, t - DAY, t, undefined, undefined, 3e4) : t; x.startedBefore = true;
      }
    });
    out.sort((a, b) => (a.exacts[0] || a.start) - (b.exacts[0] || b.start));
    tCache.set(ck, out); if (tCache.size > 12) tCache.delete(tCache.keys().next().value);
    return out;
  }

  // Ekrana alınacak aralık. Tarama kesin anları kaçırmamak için pencerenin biraz ötesine (en çok bir gün) bakar; ekrana yalnız aralık
  // girer (dot): aralıktan sonra başlayan transit çıkar, kesinleşme ve bitiş aralıkla sınırlanır (aralık dışındaki bitiş null =
  // "dönem sonrasında sürüyor"). fullEnd gerçek bitiştir (süre ve ilerleme için, tarih olarak gösterilmez). Önbellekteki nesneler değişmez.
  const clip = (list, to) => list.filter(x => x.start <= to).map(x => ({ ...x, fullEnd: x.end, exacts: x.exacts.filter(t => t <= to), end: x.end !== null && x.end > to ? null : x.end }));

  const sentence = x => `${x.tn} ${x.np.name === 'Yükselen' || x.np.name === 'MC' ? x.np.name + "'e" : 'natal ' + x.np.name + "'e"} ${x.an.toLocaleLowerCase('tr-TR')} yapıyor: ${TDOM[x.tk]}, senin ${x.np.domain} alanına dokunuyor. Bu açı ${x.am}.`;

  /* ---------- Sayfa ---------- */
  let range = 90, mode = 'list', travel = null, onlySlow = false;
  function renderTimeAtlas() {
    const prof = typeof profileItem === 'function' ? profileItem() : null;
    if (!prof) return `${header('KİŞİSEL ZAMAN', 'Zaman Atlası ⧗', 'Kişisel transitlerin ve zaman yolculuğu.')}<div class="card pad"><p>Zaman Atlası doğum haritanla çalışır.</p><button class="primary-btn" data-nav="natal">✷ Doğum haritamı ekle</button></div>`;
    let c; try { c = buildChart(prof.data); } catch (err) { return `${header('KİŞİSEL ZAMAN', 'Zaman Atlası ⧗', '')}${empty('Harita hesaplanamadı.')}`; }
    const hf = window.AyAstroEngine.housesFor(c), hNote = window.AyAstroEngine.houseNote(hf);
    const now = Date.now(), from = now - 3 * DAY, span = (range + 3) * DAY, winEnd = from + span; // winEnd = şimdi + seçili gün
    // Yalnız seçili aralıkla kesişen transitler (clip); pencere başlamadan biten de çıkar (çizelgede kenarda kalmasın, GPT).
    const all = clip(transits(c, from, range + 3), winEnd).filter(x => (!onlySlow || x.slow) && (x.end === null || x.end >= from)).map(x => ({ ...x, exacts: x.exacts.filter(t => t >= from) }));
    const active = all.filter(x => x.start <= now && (x.end === null || x.end >= now));
    const upcoming = all.filter(x => x.start > now);
    const pct = t => Math.max(0, Math.min(100, (t - from) / span * 100));
    const row = x => `<div class="ta-row ${x.slow ? 'slow' : ''}"><div class="ta-label"><b>${x.ts} ${x.ag} ${e(x.np.symbol)}</b><small>${e(x.tn)} ${e(x.an.toLocaleLowerCase('tr-TR'))} ${e(x.np.name)}</small></div><div class="ta-track"><i style="left:${Math.min(pct(x.start), 99.2)}%;width:${Math.max(.8, pct(x.end ?? from + span) - Math.min(pct(x.start), 99.2))}%"></i>${x.exacts.map(t => `<em style="left:${pct(t)}%" title="${e(fmtD(new Date(t)))}">◆</em>`).join('')}</div></div>`;
    const card = x => {
      // Süre ve ilerleme gerçek bitişle (bitiş aralık dışında olsa da; tarih olarak gösterilmez)
      const atLeast = !x.fullEnd || x.startCut, dur = (atLeast ? Math.floor : Math.round)(((x.fullEnd ?? winEnd) - x.start) / DAY); // "en az" aşağı yuvarlanır (GPT)
      const prog = x.fullEnd ? Math.round(Math.max(0, Math.min(1, (now - x.start) / (x.fullEnd - x.start))) * 100) : null;
      return `<div class="ta-item ${x.slow ? 'slow' : ''}"><div class="ta-ring" style="--p:${prog ?? 0}"><span>${x.ts}</span></div><div><b>${e(x.tn)} ${x.ag} ${e(x.np.name)}</b> <small class="ta-kind">${x.slow ? 'uzun dönem' : 'kısa dönem'}${atLeast && dur < 1 ? '' : ` · ${atLeast ? 'en az ' : ''}${dur} gün`}</small>
<p>${e(sentence(x))}</p>
<small class="ta-dates">${x.startedBefore ? 'Başladı' : 'Başlangıç'}: ${fmtD(new Date(x.start))}${x.startCut ? ' ya da daha önce' : ''} · ${x.exacts.length ? `${c.profile?.unknownTime ? 'Yaklaşık kesinleşme' : 'Kesinleşme'}: ${x.exacts.map(t => fmtD(new Date(t))).join(', ')}` : 'Bu dönemde tam kesinleşmiyor'} · ${x.end ? `Bitiş: ${fmtD(new Date(x.end))}` : 'Dönem sonrasında sürüyor'}</small></div></div>`;
    };

    // Zaman yolculuğu. Anlık hâlde (gün seçilmemişse) kart dakikada bir yerinde yenilenir: başlıktaki saat hep hesaplanan an olur.
    const travelCard = () => {
    const tDate = travel ? new Date(travel + 'T12:00:00') : new Date();
    const sky = skyAt(tDate), ph = moonPhase(sky);
    const tAsp = []; // orblar transit listesindekiyle aynı (TB): Mars 2°, GPT'de Zaman Yolculuğu 1,5° kullanıp etkin açıyı gizliyordu
    for (const p of sky.filter(p => p.key !== 'Moon')) for (const np of natalPoints(c)) for (const [an, ex, ag] of ASP) { const o = Math.abs(angleDiff(p.lon, np.lon) - ex); if ((np.samples ? orbSpan(p.lon, np, ex)[1] : o) <= (TB.find(b => b[0] === p.key)?.[3] ?? 1.5)) tAsp.push({ p, np, an, ag, o, ex }); /* saatsizken açı günün her saatinde geçerli olmalı */ }
    const dayKey = iso(tDate);
    const memories = (typeof state !== 'undefined' ? state.items : []).filter(x => !x.deleted && (x.data?.date === dayKey));
    // Yalnız gösterilen türler (kart, okuma, ruh hâli) başlık açar: doğum haritası ya da rüya tarihi boş başlık bırakmasın (dot).
    const memoryHtml = memories.map(m => { if (m.kind === 'daily_card') { const cd = deck.find(y => y.id === m.data.card); return `<p class="ap-dig">✦ Günün kartı: <b>${e(cd?.name || '')}</b>${m.data.note ? ` — “${e(m.data.note)}”` : ''}</p>`; } if (m.kind === 'tarot_reading') return `<p class="ap-dig">◈ Okuma: ${e(m.data.question || 'Soru yazılmamış')}</p>`; if (m.kind === 'mood') { const md = (window.AY_MOODS || []).find(x => x[0] === m.data.mood); return md ? `<p class="ap-dig">${md[1]} Ruh hâli: ${e(md[2])}</p>` : ''; } return ''; }).join('');
    return `<div class="card pad ta-travel letter-card"><div class="ae-head"><h2 class="card-title">⧗ Zaman yolculuğu</h2><div class="ta-travel-ctl"><button class="soft-btn" data-ta-shift="-30">−30g</button><button class="soft-btn" data-ta-shift="-1">−1g</button><input type="date" id="taDate" aria-label="Tarih" value="${dayKey}"><button class="soft-btn" data-ta-shift="1">+1g</button><button class="soft-btn" data-ta-shift="30">+30g</button><button class="link-btn" data-ta-shift="0">Bugün</button></div></div>
<p class="hs-lead"><em>${e(tDate.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))} · ${travel ? 'Seçilen gün' : `<span class="ta-when" data-ta-at="${tDate.getTime()}">Anlık</span>`} · ${e(tDate.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }))}${window.AyTzAt?.(tDate) ? ` (${e(window.AyTzAt(tDate))})` : ''} · ${e(ph.name)} (%${ph.illumination})</em></p>
<div class="ta-sky">${sky.map(p => `<span>${p.symbol} ${e(signs[signIndex(p.lon)][0])} ${Math.floor(p.lon % 30)}°${hf.cusps ? ` · ${hf.houseOf(p.lon)}. ev` : ''}</span>`).join('')}</div>${hNote ? `<p class="hint">${e(hNote)}</p>` : ''}
<h3 class="ap-sub">O gün haritana yapılan açılar</h3>${tAsp.sort((a, b) => a.o - b.o).slice(0, 12).map(a => `<p class="ap-dig">${a.p.symbol} ${e(a.p.name)} ${a.ag} natal ${e(a.np.name)} <small>${orbLabel(a.p.lon, a.np, a.ex)}</small></p>`).join('') || '<p class="hint">Bu gün yakın bir transit yok.</p>'}
${memoryHtml ? `<h3 class="ap-sub">O günden anıların</h3>${memoryHtml}` : ''}
</div>`;
    };
    const travelHtml = travelCard(), nextMin = () => (Math.floor(Date.now() / 60e3) + 1) * 60e3;
    // Tarih alanı ya da düğme odaktaysa beklenir (klavye/seçici kapanmasın). Seçilen gün öğlen 12.00'de kalır, yenilenmez.
    if (!travel) window.AyLive?.(nextMin(), () => { const el = document.querySelector('#content .ta-travel'); if (!el || travel) return; if (el.contains(document.activeElement)) { markOld(); return Date.now() + 5000; } const d = document.createElement('div'); d.innerHTML = travelCard(); el.replaceWith(d.firstElementChild); return nextMin(); });
    // "Şu an etkin" listesi transit başlayınca/bitince yeniden çizilir; ilerleme yüzdesi 5 dakikalık genel yenilemeyle gelir.
    const edges = all.flatMap(x => [x.start, x.end, x.end === null ? null : x.end + 3 * DAY, ...x.exacts.map(t => t + 3 * DAY)]).filter(t => Number.isFinite(t) && t > now);
    if (edges.length) window.AyLive?.(Math.min(...edges));

    return `${header('KİŞİSEL ZAMAN', 'Zaman Atlası ⧗', 'Gezegenlerin doğum haritana yaptığı açılar: ne zaman başlıyor, ne zaman tam hâle geliyor, ne zaman bitiyor.')}
${c.profile?.unknownTime ? '<p class="hint">Doğum saatin bilinmediği için tarihler öğlen saatine göre yaklaşıktır; yavaş gezegenlerde haftalarca kayabilir. Yükselen, MC ve doğum Ay\'ı listeye alınmadı.</p>' : ''}
<div class="card pad ta-tools"><div class="atlas-filters">${[30, 90, 365].map(d => `<button class="mini-btn ${range === d ? 'active' : ''}" data-ta-range="${d}">${d} gün</button>`).join('')}<span class="ta-sep"></span><button class="mini-btn ${mode === 'list' ? 'active' : ''}" data-ta-mode="list">Liste</button><button class="mini-btn ${mode === 'chart' ? 'active' : ''}" data-ta-mode="chart">Çizelge</button></div>
<label class="motion-setting"><input type="checkbox" id="taSlow" ${onlySlow ? 'checked' : ''}> Yalnızca uzun dönem transitler (Jüpiter–Plüton)</label></div>
${mode === 'chart' ? `<div class="card pad ta-chart"><div class="ta-axis"><span>${fmtD(new Date(from))}</span><span>${fmtD(new Date(from + span))}</span></div><div class="ta-rows" style="--today:${pct(now)}%">${(range > 90 ? all.filter(x => x.slow) : all).slice(0, 80).map(row).join('') || '<p class="hint">Bu dönemde transit yok.</p>'}</div><p class="hint">Çubuk: transitin etkin olduğu aralık (orb içi). ◆ kesinleşme anı. Dikey çizgi bugün.${range > 90 ? ' Uzun aralıkta okunaklı kalsın diye yalnızca Jüpiter–Plüton transitleri gösteriliyor.' : ''}</p></div>`
  : `<div class="card pad"><h2 class="card-title">● Şu an etkin (${active.length})</h2>${active.map(card).join('') || '<p class="hint">Şu an etkin bir transit yok.</p>'}</div>
<div class="card pad"><h2 class="card-title">→ Yaklaşanlar (${upcoming.length})</h2>${upcoming.slice(0, 40).map(card).join('') || '<p class="hint">Bu dönemde yeni transit yok.</p>'}</div>`}
${travelHtml}
<p class="hint">Orb: Güneş, Merkür, Venüs, Uranüs, Neptün, Plüton 1,5° · Mars, Jüpiter, Satürn 2°. Ay hızlı olduğu için listeye alınmadı; Ay için Ay takvimi sayfasına bak.</p>`;
  }

  document.addEventListener('click', ev => {
    const r = ev.target.closest('[data-ta-range]'); if (r) { range = +r.dataset.taRange; render(); return; }
    const m = ev.target.closest('[data-ta-mode]'); if (m) { mode = m.dataset.taMode; render(); return; }
    const s = ev.target.closest('[data-ta-shift]');
    if (s) { const n = +s.dataset.taShift; const d = travel ? new Date(travel + 'T12:00:00') : new Date(); d.setDate(d.getDate() + n); travel = n === 0 ? null : iso(d); render(); }
  });
  document.addEventListener('change', ev => {
    if (ev.target.id === 'taSlow') { onlySlow = ev.target.checked; render(); }
    if (ev.target.id === 'taDate' && ev.target.value) { travel = ev.target.value; render(); }
  });

  // Yenileme bekletilirken (tarih alanı ya da kartın düğmesi odakta, pencere açık, menü açık, gün değişimi bekliyor) ekran zorla
  // yenilenmez; ama gösterilen hesap artık "şu an" değilse "Anlık" yazmaz: yalnız bu kelime yerinde "Son hesaplama" olur. Aynı satır
  // hesabın gerçek tarihini, saatini ve saat dilimini zaten gösterir. Yenilenince başlık, gökyüzü ve o günün notu birlikte gelir (bağımsız denetim).
  function markOld() {
    const w = document.querySelector('#content .ta-travel .ta-when');
    const sel = getSelection(); if (w && sel && !sel.isCollapsed && sel.rangeCount && sel.getRangeAt(0).intersectsNode(w)) return; // kullanıcının seçtiği yazı değişmez; seçim bitince kart zaten yenilenir
    if (w && w.textContent === 'Anlık' && Math.floor(Date.now() / 60e3) > Math.floor(+w.dataset.taAt / 60e3)) w.textContent = 'Son hesaplama';
  }
  document.addEventListener('ay-live-held', markOld);
  window.AY_VIEWS = Object.assign(window.AY_VIEWS || {}, { timeatlas: renderTimeAtlas });
  if (typeof navItems !== 'undefined' && !navItems.some(x => x[0] === 'timeatlas')) {
    const i = navItems.findIndex(x => x[0] === 'natal');
    navItems.splice(i + 1, 0, ['timeatlas', '⏳', 'Zaman Atlası']);
  }
  window.AyTimeAtlas = { transits, natalPoints, clip, orbOf: k => TB.find(b => b[0] === k)?.[3] ?? 1.5 };
})();

/* Kişisel transit bildirimleri (ChatGPT listesi T12): uzun dönem transitlerin (Jüpiter–Plüton)
   kesinleştiği günlerin sabahı 09:00'da yerel bildirim. Yalnız uygulamada; en fazla 10 bildirim. */
(() => {
  const cap = window.Capacitor; if (!cap?.isNativePlatform?.()) return;
  const Notes = cap.registerPlugin('LocalNotifications');
  const IDS = Array.from({ length: 10 }, (_, i) => 5001 + i);
  // Bildirimler hangi doğum bilgisine göre kuruldu? Bilgi, hesap ya da ayar değişince kuyruk yenilenir;
  // izin yalnızca kullanıcı kutuya dokununca istenir.
  const sig = () => { const d = profileItem()?.data; return d ? [d.date, d.time, d.fold, !!d.unknownTime, d.latitude, d.longitude, d.timezone, window.AyZodiac?.sidereal?.(), (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { return ''; } })(), window.ayStorageUser?.() || ''].join('|') : ''; }; // kutunun sahibi de: aynı doğum bilgili başka hesaba geçince plan yenilenir (Codex 12 Ara tur 16). Cihazın saat dilimi de: alarmlar yerel 09.00'a kurulur, dilim değişince yeniden kurulur (Codex 12 Ara tur 7)
  let done, planned = '', ready = false, busy = false, gen = 0, queue = Promise.resolve(), firstAt = 0, sent = new Map(), fired = new Set(); // sent: kurulan bildirimler (sahip|olay → an); fired: izin açıkken anı geçmiş (gitmiş) sayılanlar // firstAt: kurulan ilk bildirimin anı; geçince liste yenilenir
  const schedule = (on, ask = false) => { const g = ++gen; return queue = queue.then(() => plan(on, ask, g)); };
  function check() {
    if (busy) return;
    const on = !!state.settings.transit_reminders, want = on ? sig() : 'off';
    // İlk bildirim geçtiyse (teslim edildi) sıradaki kesinleşmeler de kurulsun: liste uygulama yeniden başlamadan tükenmesin (Codex 12 Ara tur 13)
    const due = on && firstAt && Date.now() >= firstAt;
    if ((want === done && !due) || (on && !ready)) return;
    firstAt = 0; done = want; schedule(on).then(ok => { if (on && !ok && done === want && sig()) done = null; });
  }
  async function plan(on, ask, g) {
    try {
      await Notes.cancel({ notifications: IDS.map(id => ({ id })) });
      if (!on) return true;
      const who = window.ayStorageUser?.() || '';
      let perm = await Notes.checkPermissions(); if (perm.display !== 'granted' && ask) perm = await Notes.requestPermissions();
      // İzin kapalıyken anı geçen bildirim gitmemiştir: izin geri gelince olay hâlâ ileride ise yeniden kurulabilsin (Codex 12 Ara tur 15)
      if (perm.display !== 'granted') { for (const [k, at] of [...sent]) if (at <= Date.now() && !fired.has(k)) sent.delete(k); return false; }
      const p = profileItem(); if (!p) return false;
      planned = sig();
      const c = buildChart(p.data), now = Date.now();
      // Bildirimi zaten gitmiş (anı geçmiş) olay yeniden kurulmaz: kesinleşmesi akşamsa liste yenilenince sabah gelen bildirim tekrar gelmesin (Codex 12 Ara tur 14)
      // Anahtar sahibi de içerir (misafir ile hesap ayrı). Gitmiş sayılan (fired) saat geri alınsa da yeniden kurulmaz.
      const keyOf = (x, t) => [who, x.ts, x.tn, x.an, x.np?.name, t].join('|');
      for (const [k, at] of sent) if (at <= now) fired.add(k);
      const gone = k => fired.has(k) || (sent.get(k) || Infinity) <= now;
      const list = window.AyTimeAtlas.transits(c, now, 365, true).filter(x => x.slow).flatMap(x => x.exacts.filter(t => t > now).map(t => ({ x, t }))).filter(({ x, t }) => !gone(keyOf(x, t))).sort((a, b) => a.t - b.t).slice(0, 10);
      if (g !== gen) return false;
      const ats = list.map(({ t }) => { const at = new Date(t); at.setHours(9, 0, 0, 0); if (at.getTime() < now) at.setTime(now + 60000); return at; });
      firstAt = ats.length ? Math.min(...ats.map(Number)) : 0;
      for (const [k, at] of [...sent]) if (at <= now - 400 * 864e5) { sent.delete(k); fired.delete(k); }
      for (const [k, at] of [...sent]) if (at > now && !fired.has(k)) sent.delete(k); // az önce iptal edilen (henüz gitmemiş) planlar
      await Notes.schedule({ notifications: list.map(({ x, t }, i) => { const at = ats[i], sameDay = at.toDateString() === new Date(t).toDateString(); return { id: IDS[i], title: `${x.ts} ${x.tn} ${x.ag} natal ${x.np.name}`, body: `${c.profile?.unknownTime ? 'Bu sıralar' : sameDay ? 'Bugün' : 'Şu sıralar'} ${x.tn} doğum haritandaki ${x.np.name} ile ${c.profile?.unknownTime ? '' : 'tam '}${x.an.toLocaleLowerCase('tr-TR')} yapıyor. Zaman Atlası'nda ayrıntıya bak.`, schedule: { at, allowWhileIdle: true } }; }) });
      list.forEach(({ x, t }, i) => sent.set(keyOf(x, t), +ats[i])); // yalnız kurulabildiyse kurulmuş sayılır
      return true;
    } catch { return false; }
  }
  function enhance() {
    if (typeof state === 'undefined') return;
    check();
    if (state.view !== 'timeatlas') return;
    const tools = document.querySelector('.ta-tools'); if (!tools || tools.querySelector('#taNotify')) return;
    tools.insertAdjacentHTML('beforeend', `<label class="motion-setting"><input type="checkbox" id="taNotify" ${state.settings.transit_reminders ? 'checked' : ''}> Uzun dönem transitler kesinleşirken bana hatırlat</label>`);
  }
  document.addEventListener('change', async ev => {
    if (ev.target.id !== 'taNotify') return;
    const on = ev.target.checked, owner = () => `${window.AyCloud?.user?.uid}|${window.ayStorageUser?.()}`, uid = owner(), was = !!state.settings.transit_reminders;
    busy = true;
    const ok = await schedule(on, true);
    busy = false;
    if (owner() !== uid) return; // beklerken hesap değişti: ayar yeni hesaba yazılmaz
    // Kapatırken bildirimler kaldırılamadıysa tercih açık kalır: "kapalı" görünüp bildirim gelmesin (Codex 12 Ara tur 7; Ay Defteri'ndeki yol)
    if (!on && !ok) { ev.target.checked = was; done = null; toast('Bildirimler kaldırılamadı; hatırlatma açık kaldı.'); return; }
    done = on && ok ? planned : 'off';
    const { settings } = await window.localApi('settings', { transit_reminders: on && ok }); state.settings = settings; render();
    if (on && ok) toast('Önemli transitlerin sabahı hatırlatacağım ⧗');
    else if (on && profileItem()) toast('Bildirim izni verilmedi; hatırlatma kapalı kaldı. Telefon ayarlarından izin verip yeniden açabilirsin.'); // (Codex 12 Ara tur 15)
  });
  setTimeout(() => { ready = true; try { check(); } catch {} }, 5000);
  // Hesaptan çıkarken kişisel bildirimler (bekleyen ve ekranda duranlar) kaldırılır; çıkış en çok 2 sn bekler.
  async function sweep() { try { const { notifications } = await Notes.getDeliveredNotifications(), mine = notifications.filter(x => IDS.includes(+x.id)); if (mine.length) await Notes.removeDeliveredNotifications({ notifications: mine }); } catch {} }
  window.AyTransitNotes = { replan() { done = null; try { check(); } catch {} }, clear() { done = 'off'; return Promise.race([schedule(false).then(sweep), new Promise(r => setTimeout(r, 2000))]); } };
  if (typeof render === 'function') { const base = render; render = function () { const out = base.apply(this, arguments); enhance(); return out; }; }
})();
