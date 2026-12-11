/*
 * Ay Atlası — sana özel rapor (ChatGPT listesi I36, I37, I39).
 * Burç yorumları sayfasındaki "Sana özel" sekmesi; doğum haritan kayıtlıysa çalışır.
 *   • Bugün sana özel (I39): Ay'ın doğum haritandaki evi, Ay'ın doğum gezegenlerinle bugünkü
 *     açıları ve bugün etkin en güçlü transit.
 *   • Haftalık / aylık rapor (I36–I37): dönemin ana teması, gezegenlerin senin evlerindeki yeri
 *     (gerçek ev başlangıçlarına göre), dönemin transitleri (başlangıç, kesinleşme, bitiş),
 *     hafta için Ay'ın evlerinden gün gün geçişi, ay için Yeni Ay ve Dolunay'ın düştüğü evler.
 * Burç yorumundan farkı: genel güneş evleri yerine senin doğum anına göre hesaplanır.
 */
(() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DAY = 864e5, low = s => s.toLocaleLowerCase('tr-TR'), cap = t => t.charAt(0).toLocaleUpperCase('tr-TR') + t.slice(1);
  const TDOM = { Sun: 'kimlik ve canlılık', Mercury: 'düşünce ve iletişim', Venus: 'sevgi ve değerler', Mars: 'enerji ve cesaret', Jupiter: 'büyüme ve fırsat', Saturn: 'yapı, sorumluluk ve olgunlaşma', Uranus: 'beklenmedik değişim ve özgürleşme', Neptune: 'hayal, sezgi ve çözülme', Pluto: 'derin dönüşüm ve güç' };
  // Transit gezegeni × açı türü (kavuşum / uyumlu / gergin) → ne yapmalı
  const TACT = {
    Sun: ['kendini bu alanda ortaya koy; dikkatler sende.', 'özgüvenle ilerle; destek kendiliğinden geliyor.', 'egolar çatışabilir; inat yerine esneklik seç.'],
    Mercury: ['önemli bir konuşma ya da karar gündemde; düşünceni netleştir.', 'yazışmalar ve görüşmeler kolay akar; fikrini paylaş.', 'yanlış anlaşılmalara açık bir zaman; söylemeden önce bir kez daha düşün.'],
    Venus: ['sevgi, keyif ve güzellik bu alana akıyor; kendine iyi davran.', 'uyum ve yakınlık kolaylaşıyor; küçük bir jest yap.', 'beklentiler ve harcamalar sınanabilir; dengede kal.'],
    Mars: ['enerji yükseliyor; cesur bir adım at ama acele etme.', 'harekete geçmek için güçlü bir zaman; yarım işleri bitir.', 'sabırsızlık ve sürtüşme olası; öfkeni yapıcı bir işe yönlendir.'],
    Jupiter: ['büyüme ve fırsat kapısı açılıyor; evet demeye hazır ol.', 'şans ve destek yanında; planlarını büyüt.', 'aşırılığa kaçma; vaatleri ve harcamaları ölç.'],
    Saturn: ['ciddi bir sorumluluk ve yeniden yapılanma dönemi; sağlam temel at.', 'emeğinin karşılığını almaya başlıyorsun; disiplinle ilerle.', 'engeller ve gecikmeler sabrını sınıyor; pes etme, yapıyı güçlendir.'],
    Uranus: ['beklenmedik bir uyanış; değişime açık ol.', 'yenilik ve özgürleşme kolaylaşıyor; farklı bir yol dene.', 'ani değişimler sarsabilir; esnek kal, köprüleri atma.'],
    Neptune: ['sezgi ve hayal gücü yükseliyor; ama netliği koru.', 'ilham ve şefkat akıyor; yaratıcı ve ruhsal işler için güzel.', 'belirsizlik ve hayal kırıklığı olası; önemli kararlarda gerçeklere dayan.'],
    Pluto: ['derin bir dönüşüm başlıyor; eskiyi bırakmaya hazır ol.', 'içsel güç ve yenilenme kolaylaşıyor; derine in.', 'güç ve kontrol konuları yüzeye çıkabilir; bırakmayı öğren.']
  };
  const cat = an => an === 'Kavuşum' ? 0 : ['Altmışlık', 'Üçgen'].includes(an) ? 1 : 2;
  const MOONASP = ['duyguların bugün bu konuya yoğunlaşıyor', 'bu konuda içinden gelerek ve rahatça hareket edebilirsin', 'bu konuda duygusal bir gerilim var; tepki vermeden önce biraz bekle'];
  const MAJ = [['Kavuşum', 0], ['Altmışlık', 60], ['Kare', 90], ['Üçgen', 120], ['Karşıt', 180]];
  const HP = [['Sun', '☉', 'Güneş'], ['Mercury', '☿', 'Merkür'], ['Venus', '♀', 'Venüs'], ['Mars', '♂', 'Mars'], ['Jupiter', '♃', 'Jüpiter'], ['Saturn', '♄', 'Satürn']];
  const fmt = t => new Date(t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
  let period = 'week';
  const chartMemo = new Map();

  function chart() {
    const prof = typeof profileItem === 'function' ? profileItem() : null;
    if (!prof) return null;
    const k = JSON.stringify(prof.data) + (window.AyZodiac?.sidereal?.() ? 's' : '');
    if (!chartMemo.has(k)) { try { chartMemo.set(k, buildChart(prof.data)); } catch (_) { return null; } }
    return chartMemo.get(k);
  }
  function houseFn(c) {
    const unknown = !!c.profile?.unknownTime;
    // Doğduğun gün Güneş burç değiştirdiyse ve saat bilinmiyorsa güneş evleri de bilinemez: ev satırı gösterilmez.
    if (unknown && daySigns(c.profile, 'Sun').length > 1) return { solar: true, none: true, of: () => null };
    if (unknown) { const s0 = signIndex(c.points[0].lon); return { solar: true, of: lon => (signIndex(lon) - s0 + 12) % 12 + 1 }; }
    const h = window.AyAstroEngine.housesFor(c);
    return { solar: false, none: !h.cusps, note: h.fallbackReason === 'polar' ? window.AyAstroEngine.houseNote(h) : '', of: h.houseOf };
  }
  const H = () => window.AY_HORO;
  const tx = (k, h, f) => { const t = H()?.[k]?.[h - 1]?.[f] || ''; return h === 1 && f === 0 ? t.replace(/^(\S+) burcunda:/, '$1 1. evinde (benlik ve ilk izlenim):') : t; };
  const sec = (title, inner, cls = '') => `<section class="hs-sec ${cls}"><h3 class="ap-sub">${title}</h3>${inner}</section>`;
  const transitBody = x => `${cap(x.np.domain)} alanında ${TDOM[x.tk]} teması. ${cap(TACT[x.tk][cat(x.an)])}`;
  const transitText = x => `${x.tn} ${low(x.an)} doğumdaki ${x.np.name}: ${x.np.domain} alanında ${TDOM[x.tk]} teması. ${cap(TACT[x.tk][cat(x.an)])}`;
  const strength = (x, now) => (x.slow ? 10 : 0) + (x.np.key === 'Sun' || x.np.key === 'Moon' || x.np.key === 'ASC' ? 2 : 0) + (x.an === 'Kavuşum' ? 2 : x.an === 'Karşıt' || x.an === 'Kare' ? 1 : 0) + (x.exacts.length ? 3 - Math.min(3, Math.abs(x.exacts[0] - now) / (7 * DAY)) : 0);

  function today(c, hf, now) {
    const moon = astronomyPosition('Moon', new Date(now)), mh = hf.of(moon);
    const NP = window.AyTimeAtlas.natalPoints(c);
    const masp = [];
    // Saat bilinmiyorsa doğum noktası gün boyu kayar (np.samples): açı ancak olası bütün doğum saatlerinde 6° içindeyse yazılır (Codex: 5,15°–6,16°).
    NP.forEach(np => { const d = angleDiff(moon, np.lon); MAJ.forEach(([an, ex]) => { const o = np.samples ? orbSpan(moon, np, ex)[1] : Math.abs(d - ex); if (o <= 6) masp.push({ np, an, orb: o }); }); });
    masp.sort((a, b) => a.orb - b.orb);
    // Saati bilinmeyen doğumda tarama doğum noktasının öğle konumuyla yapılır: "etkin" denmesi için açı, olası bütün doğum saatlerinde
    // (gün içi konumlar ve durağanlık uçları) orb içinde olmalı (Codex 11 Ara tur 4: Uranüs–Merkür 0,37°–1,75°, sınır 1,5°).
    const sure = x => !x.np.samples || orbSpan(astronomyPosition(x.tk, new Date(now)), x.np, MAJ.find(m => m[0] === x.an)[1])[1] <= window.AyTimeAtlas.orbOf(x.tk);
    let act = []; try { act = window.AyTimeAtlas.transits(c, now - 3 * DAY, 6).filter(x => x.start <= now && (!x.end || x.end >= now) && sure(x)); } catch (_) {}
    const fast = act.filter(x => !x.slow), top = (fast.length ? fast : act).sort((a, b) => strength(b, now) - strength(a, now))[0];
    const items = [
      ...(hf.none ? [] : [`<p class="hs-line"><span class="hs-k">Ay ${mh}. ${hf.solar ? 'güneş evinde' : 'evinde'}</span>${e(tx('Moon', mh, 0))} ${e(tx('Moon', mh, 1))}</p>`]),
      ...masp.slice(0, 2).map(m => `<p class="hs-line"><span class="hs-k">Ay ${low(m.an)} doğumdaki ${e(m.np.name)}</span>${e(cap(m.np.domain))}: ${e(MOONASP[cat(m.an)])}.</p>`),
      ...(top ? [`<p class="hs-line"><span class="hs-k">Etkin transit</span>${e(transitText(top))}</p>`] : [])
    ];
    return sec('✦ Bugün sana özel', items.join(''));
  }

  function report(c, hf, now) {
    const days = period === 'week' ? 7 : 30;
    const end = now + days * DAY;
    // Tarama aralığın biraz ötesine bakar; ekrana yalnız aralık girer (aralık dışı bitiş ve kesinleşme gösterilmez, GPT).
    let list = []; try { list = window.AyTimeAtlas.clip(window.AyTimeAtlas.transits(c, now, days), end); } catch (_) {}
    const inPeriod = list.filter(x => x.start <= end && (!x.end || x.end >= now));
    // Ana temada da transit satırlarındaki kural: kesinleşme dönemin son bir gününden öncesiyse yazılmaz (GPT).
    const main = [...inPeriod].sort((a, b) => strength(b, now) - strength(a, now))[0];
    const sky = skyAt(new Date(now));
    const planets = hf.none ? '' : HP.map(([k, g, n]) => { const p = sky.find(x => x.key === k); const h = hf.of(p.lon); return `<details class="rul-row"><summary class="hs-dayrow"><b>${g}︎ ${e(n)}<small>${h}. ${hf.solar ? 'güneş evinde' : 'evinde'}</small></b><p>${e(tx(k, h, 0))}</p></summary><p class="ap-dig"><span class="hs-k">Aşk</span>${e(tx(k, h, 1))}<br><span class="hs-k">İş ve para</span>${e(tx(k, h, 2))}<br><span class="hs-k">Dikkat</span>${e(tx(k, h, 3))}</p></details>`; }).join('');
    const trRows = inPeriod.sort((a, b) => (a.exacts.find(t => t >= now) || a.start) - (b.exacts.find(t => t >= now) || b.start)).slice(0, period === 'week' ? 12 : 24).map(x => {
      const ex = x.exacts.filter(t => t >= now - DAY && t <= end);
      return `<div class="ev-item" style="--ec:var(--gold)"><div class="ev-date"><b>${ex.length ? new Date(ex[0]).getDate() : '·'}</b><small>${ex.length ? e(new Date(ex[0]).toLocaleDateString('tr-TR', { month: 'short' })) : 'etkin'}</small></div><div class="ev-glyph">${x.ts}︎</div><div class="ev-text"><b>${e(x.tn)} ${e(low(x.an))} ${e(x.np.name)}${x.slow ? ' · uzun dönem' : ''}</b><p>${e(transitText(x))}</p><small class="hint">${x.startedBefore ? 'Önceden başladı' : 'Başlangıç ' + fmt(x.start)}${ex.length ? (hf.solar ? ' · yaklaşık kesinleşme ' : ' · kesinleşme ') + ex.map(fmt).join(', ') : ''}${x.end ? ' · bitiş ' + fmt(x.end) : ''}</small></div></div>`;
    }).join('');
    let extra = '';
    if (hf.none) { /* doğum yeri eksik: ev satırı yok */ } else if (period === 'week') {
      const ds = [...Array(7)].map((_, i) => { const t = new Date(now); t.setHours(12, 0, 0, 0); t.setDate(t.getDate() + i); return { t, h: hf.of(astronomyPosition('Moon', t)) }; });
      const rows = ds.map(({ t, h }, i) => { let run = 0; for (let j = i - 1; j >= 0 && ds[j].h === h; j--) run++; const body = run === 0 ? cap(tx('Moon', h, 0).replace(/^Ay [^:]*: ?/, '')) : run === 1 ? tx('Moon', h, 2) : 'Dikkat: ' + tx('Moon', h, 3); return `<div class="hs-dayrow"><b>${e(t.toLocaleDateString('tr-TR', { weekday: 'long' }))}<small>${t.getDate()} ${e(t.toLocaleDateString('tr-TR', { month: 'short' }))}</small></b><p><span class="hs-tag">${h}. ${hf.solar ? 'güneş evi' : 'ev'}</span> ${e(body)}</p></div>`; }).join('');
      extra = sec(hf.solar ? '☽ Ay güneş evlerinde, gün gün' : '☽ Ay senin evlerinde, gün gün', `<div class="hs-daylist">${rows}</div>`);
    } else {
      let ev = []; try { ev = window.AyEvents.compute().filter(x => ['new', 'full', 'lunar', 'solar'].includes(x.type) && x.date.getTime() >= now - DAY / 2 && x.date.getTime() <= end); } catch (_) {}
      extra = ev.length ? sec(hf.solar ? '● Yeni Ay ve Dolunay güneş evlerinde' : '● Yeni Ay ve Dolunay senin evlerinde', ev.map(x => { const h = hf.of(window.AyEvents.lonOf(x)); return `<div class="ev-item" style="--ec:var(--gold)"><div class="ev-date"><b>${x.date.getDate()}</b><small>${e(x.date.toLocaleDateString('tr-TR', { month: 'short' }))}</small></div><div class="ev-glyph">${['new', 'solar'].includes(x.type) ? '●' : '○'}</div><div class="ev-text"><b>${e(x.title)}</b><p>${h}. ${hf.solar ? 'güneş evinde' : 'evinde'}, ${e(low(houseTopics[h - 1]))} ${e(['new', 'solar'].includes(x.type) ? H().newMoon : H().fullMoon)}</p></div></div>`; }).join('')) : '';
    }
    return `<div class="atlas-filters hs-tabs pr-period"><button class="mini-btn ${period === 'week' ? 'active' : ''}" data-pr-period="week">Bu hafta</button><button class="mini-btn ${period === 'month' ? 'active' : ''}" data-pr-period="month">Önümüzdeki 30 gün</button></div>
${main ? sec(`✺ Dönemin ana teması`, `<p><b>${e(main.tn)} ${e(low(main.an))} doğumdaki ${e(main.np.name)}.</b> ${e(transitBody(main))}</p><p class="hint">${main.startedBefore ? 'Bu etki önceden başladı' : 'Başlangıç ' + fmt(main.start)}${main.exacts.some(t => t >= now - DAY) ? ' · en güçlü an ' + main.exacts.filter(t => t >= now - DAY).map(fmt).join(', ') : ''}${main.end ? ' · bitiş ' + fmt(main.end) : ''}.</p>`) : ''}
${hf.none ? '' : sec(hf.solar ? '✧ Gezegenler güneş evlerinde' : '✧ Gezegenler doğum haritanın evlerinde', `<div class="hs-planets">${planets}</div><p class="hint">Satıra dokununca aşk, iş ve dikkat notları açılır.</p>`)}
${extra}
${sec(`⧗ ${period === 'week' ? 'Haftanın' : 'Dönemin'} transitleri`, trRows || '<p class="hint">Bu dönemde belirgin bir transit yok.</p>')}`;
  }

  window.AyPersonalReport = function () {
    const c = chart();
    if (!c) return `<p class="hs-lead"><em>Sana özel rapor doğum haritana göre hesaplanır.</em></p><p>Doğum tarihini, saatini ve yerini girdiğinde burada haftalık ve aylık kişisel raporun, gezegenlerin senin evlerindeki yeri ve sana özel transitler görünür.</p><button class="primary-btn" data-nav="natal">✷ Doğum haritamı oluştur</button>`;
    if (!window.AyTimeAtlas || !window.AY_HORO) return '<p class="hint">Rapor hazırlanıyor…</p>';
    const hf = houseFn(c), now = Date.now();
    return `<p class="hs-lead"><em>${e(c.profile?.name || 'Doğum haritan')} için, ${new Date(now).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })} itibarıyla. Genel burç yorumundan farklı olarak senin doğum ${hf.solar ? 'gününe' : 'anına'} göre hesaplanır.</em></p>
${hf.solar ? '<p class="hint">' + (hf.none ? 'Doğum saatin bilinmiyor ve doğduğun gün Güneş burç değiştirmiş; bu yüzden güneş evleri de kesin değil ve gösterilmiyor. Yükselen, MC ve doğum Ay\'ı transitleri de gösterilmiyor.' : 'Doğum saatin bilinmediği için evler Güneş burcundan başlatıldı (güneş evleri); yükselen, MC ve doğum Ay\'ı transitleri gösterilmiyor.') + ' Transit tarihleri yaklaşıktır.</p>' : ''}
${hf.none && !hf.solar ? '<p class="hint">Doğum yerin eksik olduğu için evler, yükselen ve MC gösterilmiyor. <button class="link-btn" data-nav="natal">Doğum yerimi ekle ↗</button></p>' : hf.note ? `<p class="hint">${e(hf.note)}</p>` : ''}${today(c, hf, now)}
${report(c, hf, now)}`;
  };
  document.addEventListener('click', ev => {
    const b = ev.target.closest('[data-pr-period]'); if (b) { period = b.dataset.prPeriod; render(); return; }
  });
})();
