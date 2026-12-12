/*
 * Ay Atlası — Gökyüzünün Mektubu.
 *
 * Her sabah ana sayfada sana özel kısa bir mektup. Yapay zekâ yok: her cümle o günün
 * gerçekten hesaplanan verisine dayanır (Astronomy Engine). Tasarım ChatGPT ile birlikte:
 *   1. Göğün selamı        → Ay evresi (8 evre)
 *   2. Günün tonu          → Ay'ın bulunduğu burç (12 burç)
 *   3. Sana özel gökyüzü   → doğum haritan varsa en belirgin kişisel transit,
 *                            yoksa gökyüzündeki en belirgin açı
 *   4. Kartın fısıltısı    → günün kartı (çekilmediyse kartı ele vermez)
 *   5. Kendine bırakacağın soru
 * Mektup o gün ilk açıldığında verisiyle birlikte kaydedilir ('sky_letter'); gün içinde
 * tekrar açıldığında değişmez, telefon ile bilgisayar arasında eşitlenir. Altında
 * "Bu mektup nasıl oluştu?" bölümü kullanılan gerçek verileri gösterir. Kaderci dil yok.
 */
(() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const h32 = str => { let h = 2166136261; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); return h >>> 0; };

  // Cümle havuzları (ChatGPT ile birlikte hazırlandı; fikirler/chatgpt-ikinci-tur.md)
  const PHASE = {
    'Yeni Ay': ['Gökyüzü bu gece karanlık ve sessiz; yeni ay var.', 'Henüz biçim kazanmamış bir niyetin içinde yeni olasılıklar saklı olabilir.', 'Bugün hangi küçük tohumu ekmek istiyorum?'],
    'Büyüyen Hilal': ['İnce bir hilal yeniden görünmeye başladı.', 'Küçük ama bilinçli bir adım, büyütmek istediğin şeyin başlangıcı olabilir.', 'Bugün niyetim için atabileceğim en küçük adım ne?'],
    'İlk Dördün': ['Ay yarısına kadar aydınlandı; ilk dördündeyiz.', 'İsteklerinle eylemlerin arasındaki mesafeye nazikçe bakma zamanı.', 'İstediğim ile yaptığım arasında bugün hangi köprüyü kurabilirim?'],
    'Büyüyen Şişkin Ay': ['Ay dolunaya doğru büyüyor.', 'Tamamlanmaya yaklaşan şeylere sabırla son dokunuşlarını yapabilirsin.', 'Hangi işim biraz daha sabır ve özen istiyor?'],
    'Dolunay': ['Bu gece Ay bütün yüzüyle parlıyor; dolunay var.', 'Ayın bütün yüzü aydınlanırken, sen de fark ettiklerine daha açık bir gözle bakabilirsin.', 'Bugün neyi daha net görmeye hazırım?'],
    'Küçülen Şişkin Ay': ['Dolunay geride kaldı, Ay yavaşça küçülüyor.', 'Biriktirdiğin deneyimlerin içinden sana iyi gelenleri ayırabilirsin.', 'Son günlerde bana en iyi gelen şey neydi?'],
    'Son Dördün': ['Ay yarıya indi; son dördündeyiz.', 'Her şeyi yanında taşımak zorunda olmadığını hatırlamak için güzel bir an.', 'Bugün neyi bırakırsam hafiflerim?'],
    'Küçülen Hilal': ['İncecik bir hilal, yeni aydan önceki son ışık.', 'Yeni bir başlangıçtan önce sessizliğe ve dinlenmeye yer açabilirsin.', 'Kendime bugün nasıl bir dinlenme hediye edebilirim?']
  };
  const MOON_SIGN = [
    'İçindeki başlangıç isteğine kulak verirken acele etmeden bir adım seçebilirsin.',
    'Sade olanın, tanıdık olanın ve küçük güzelliklerin kıymetini hatırlayabilirsin.',
    'Yeni bir soru, uzun zamandır aynı yerden baktığın bir konuyu değiştirebilir.',
    'Kendini güvende ve evinde hissetmenin senin için ne anlama geldiğine bakabilirsin.',
    'İçindeki yaratıcı sesi, başkalarının onayını beklemeden duyurmayı düşünebilirsin.',
    'Hayatındaki küçük bir ayrıntıya özen göstermek, kendine iyi bakmanın bir yolu olabilir.',
    'Başkalarına açtığın alanla kendine ayırdığın alan arasındaki dengeyi gözlemleyebilirsin.',
    'Yüzeyin altında kalan duygularına onları değiştirmek zorunda olmadan bakabilirsin.',
    'Alıştığın düşüncelerin ötesinde keşfedilmeyi bekleyen başka bakış açıları olabilir.',
    'Zamana yayılan küçük çabaların da değerli olduğunu hatırlayabilirsin.',
    'Sana öğretilen yolların dışında, kendine ait bir yolun nasıl görüneceğini düşünebilirsin.',
    'Sessizliğin, hayal gücünün ve iç dünyandaki imgelerin sana ne anlattığını keşfedebilirsin.'
  ];
  // Burç adlarının "-de/-da" hâli (Ay Koç'ta, Boğa'da ...)
  const LOC = ["Koç'ta", "Boğa'da", "İkizler'de", "Yengeç'te", "Aslan'da", "Başak'ta", "Terazi'de", "Akrep'te", "Yay'da", "Oğlak'ta", "Kova'da", "Balık'ta"];
  const GREET = ['Günaydın,', 'Bugün gökyüzü sana birkaç satır bıraktı.', 'Sabahın ilk ışığıyla birlikte,'];

  const SLOW = ['Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
  const NATAL = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'];

  function compute(day) {
    const date = new Date(day + 'T09:00:00');
    const pts = skyAt(date), ph = moonPhase(pts), moon = pts.find(p => p.key === 'Moon');
    const si = signIndex(moon.lon);
    let transit = null, personal = false, chartOk = false;
    const prof = typeof profileItem === 'function' ? profileItem() : null;
    if (prof) {
      try {
        const chart = buildChart(prof.data); chartOk = true;
        let best = null;
        for (const t of pts.filter(p => SLOW.includes(p.key))) for (const n of chart.points.filter(p => NATAL.includes(p.key) && !loose(p))) {
          const d = angleDiff(t.lon, n.lon);
          for (const [name, exact, orb, meaning] of aspectTypes) {
            const o = Math.abs(d - exact);
            if (holds(t, n, exact, Math.min(orb, 3)) && (!best || o < best.orb)) best = { a: t, b: n, name, orb: o, meaning };
          }
        }
        if (best) { transit = best; personal = true; }
      } catch (_) {}
    }
    if (!transit) {
      const asp = natalAspects(pts.filter(p => p.key !== 'Moon'))[0];
      if (asp) transit = asp;
    }
    return {
      day, phase: ph.name, illum: ph.illumination, moonSign: si, moonDeg: Math.floor(moon.lon % 30), sid: !!window.AyZodiac?.sidereal?.(),
      transit: transit ? { a: transit.a.name, aSym: transit.a.symbol, aDom: transit.a.domain, b: transit.b.name, bSym: transit.b.symbol, bDom: transit.b.domain, name: transit.name, orb: +transit.orb.toFixed(1), ...(personal && transit.b.samples ? (([lo, hi]) => ({ orb: +lo.toFixed(1), orbTo: +hi.toFixed(1) }))(orbSpan(transit.a.lon, transit.b, aspectTypes.find(x => x[0] === transit.name)[1])) : {}), meaning: transit.meaning } : null,
      personal, chart: !prof ? 'yok' : chartOk ? 'var' : 'bozuk' // mektubun kişisel satırı için
    };
  }

  function letterHtml(L, daily) {
    const P = PHASE[L.phase] || PHASE['Yeni Ay'];
    const sign = signs[L.moonSign];
    const name = state.settings.display_name?.trim() || window.AyCloud?.user?.displayName?.split(' ')[0];
    const v = h32(L.day);
    const card = daily ? deck.find(c => c.id === daily.data.card) : null;
    const m = card ? window.AY_MEANINGS?.[card.id] : null;
    const t = L.transit;
    const s3 = t ? (L.personal
      ? `Bugün gökyüzündeki ${t.a}, doğum haritandaki ${t.b} ile ${t.name.toLocaleLowerCase('tr-TR')} açısında; ${t.aDom} senin ${t.bDom} temanla buluşuyor. Bu açı ${t.meaning}.`
      : `Bugün gökyüzünde ${t.a} ile ${t.b} ${t.name.toLocaleLowerCase('tr-TR')} açısında; ${t.aDom} ile ${t.bDom} birbirine dokunuyor. Bu açı ${t.meaning}.`) : '';
    const s4 = card ? `Günün kartı ${card.name}${m ? `: ${m.oz.charAt(0).toLocaleLowerCase('tr-TR') + m.oz.slice(1)}` : '.'}` : '';
    const q = m ? m.soru : P[2];
    return `<div class="card pad letter-card">
<div class="letter-head"><span class="ay-seal"></span><div><div class="eyebrow">GÖKYÜZÜNÜN MEKTUBU</div><small class="hint">${new Date(L.day + 'T12:00:00Z').toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })}</small></div></div>
<div class="letter-body">
<p class="letter-salute">Sevgili ${e(name || 'yıldız yolcusu')},</p>
<p>${GREET[v % GREET.length] === 'Günaydın,' ? 'Günaydın. ' : ''}${e(P[0])} ${e(P[1])}</p>
<p>Ay bugün ${LOC[L.moonSign]}. ${e(MOON_SIGN[L.moonSign])}</p>
${s3 ? `<p>${e(s3)}${L.personal ? '' : L.chart === 'yok' ? ' <span class="hint">(Doğum haritanı eklersen bu satır sana özel olur.)</span>' : L.chart === 'var' ? ' <span class="hint">(Bugün haritana yakın belirgin bir açı yok; bu satır herkesin göğünden.)</span>' : ''}</p>` : ''}
${card ? `<p>${e(s4)}</p>` : `<p class="letter-wait">Günün kartını henüz çekmedin; mektubunun son satırı onu bekliyor. <button class="link-btn" data-daily-card="${L.day}">✦ Kartımı çek</button></p>`}
<p class="letter-question">${e(q)}</p>
<p class="letter-sign">Gökyüzünden sevgiyle,<br>Ay Atlası ☾</p>
</div>
<details class="letter-how"><summary>Bu mektup nasıl oluştu?</summary>
<ul>
<li>Ay evresi: ${e(L.phase)} (yaklaşık %${L.illum} aydınlık)</li>
<li>Ay'ın konumu: ${sign[1]} ${e(sign[0])} ${L.moonDeg}°</li>
${t ? `<li>${L.personal ? 'Kişisel transit' : 'Gökyüzündeki açı'}: ${t.aSym} ${e(t.a)} · ${e(t.name)} · ${t.bSym} ${e(t.b)}${L.personal ? ' (doğum haritanda)' : ''}${L.personal && t.orbTo == null && profileItem?.()?.data?.unknownTime ? '' : `, ${t.orb}${t.orbTo != null && t.orbTo !== t.orb ? '–' + t.orbTo : ''}° orb${t.orbTo != null && t.orbTo !== t.orb ? ' (doğum saatine göre)' : ''}`}</li>` : ''}
${card ? `<li>Günün kartı: ${e(card.name)}</li>` : ''}
<li>Konumlar Astronomy Engine ile, bu cihazda hesaplandı. Yorumlar keşif amaçlıdır; kesin bir kader anlatmaz.</li>
</ul></details>
</div>`;
  }

  let saving = false, memo = null, memoKey = '';
  function enhance() {
    if (typeof state === 'undefined' || state.view !== 'home') return;
    const anchor = document.querySelector('#content .personal-grid');
    if (!anchor || document.querySelector('.letter-card')) return;
    const day = today();
    const id = `letter-${day}`;
    const saved = state.items.find(x => x.id === id && !x.deleted);
    /* Mektup her zaman bu cihazda hesaplanır (o günün 09:00'u: gün boyu aynı kalır). Kayıtlı mektup yalnız "bugünün mektubu yazıldı"
     * işaretidir; içeriği ekrana basılmaz (dot: yedekteki bugüne ait kayıtta 15 Ocak tarihi ve %180 aydınlık görünüyordu).
     * Kişisel satır doğum haritası eklenir, değişir ya da silinirse hemen ona uyar. */
    const prof = typeof profileItem === 'function' ? profileItem()?.data : null, key = [day, window.AyZodiac?.sidereal?.(), JSON.stringify(prof || null), Intl.DateTimeFormat().resolvedOptions().timeZone, new Date(day + 'T09:00:00').getTimezoneOffset()].join('|'); // saat dilimi değişirse yerel 09:00 da değişir (GPT)
    if (memoKey !== key) { try { memo = compute(day); memoKey = key; } catch (_) { memo = null; memoKey = ''; } }
    const sane = d => !!d && d.day === day && (window.ayValidData?.('sky_letter', d) ?? false); // bugüne ait ve alanları geçerli
    // Hesap bu cihazda olmuyorsa (beklenmez) yalnız tutarlı kayıt gösterilir; hiçbiri yoksa mektup atlanır.
    const L = memo || (sane(saved?.data) ? saved.data : null);
    if (!L) return;
    // Kayıt yoksa ya da tutarsızsa (eski sürüm, yedek) doğrusu üstüne yazılır; başka cihazın tutarlı kaydına dokunulmaz (gidip gelme olmaz).
    if (memo && !sane(saved?.data) && !saving) { saving = true; save('sky_letter', memo, id).catch(() => {}).finally(() => { saving = false; }); }
    const daily = live('daily_card').find(x => x.data.date === day);
    // Mektup yine de çizilemezse yalnız mektup atlanır; Bugün ekranının geri kalanı açılır.
    let html = ''; try { html = letterHtml(L, daily); } catch (err) { try { if (memo) html = letterHtml(memo, daily); } catch (_) {} console.warn('Gökyüzünün Mektubu çizilemedi:', err); }
    if (html) anchor.insertAdjacentHTML('beforebegin', html);
  }

  if (typeof render === 'function') {
    const base = render;
    render = function () { const out = base.apply(this, arguments); enhance(); return out; };
  }
  window.AyLetter = { compute };
})();
