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
  
  const PL = [['Sun', '☉', 'Güneş'], ['Moon', '☽', 'Ay'], ['Mercury', '☿', 'Merkür'], ['Venus', '♀', 'Venüs'], ['Mars', '♂', 'Mars']];
  const RETRO = {
    Mercury: 'Merkür retroda: iletişim, ulaşım ve sözleşmelerde iki kez kontrol et; eski konular ve eski tanıdıklar gündeme gelebilir.',
    Venus: 'Venüs retroda: ilişkileri ve değerlerini gözden geçirme dönemi; büyük aşk kararlarını ve köklü görünüm değişikliklerini acele etme.',
    Mars: 'Mars retroda: enerji içe dönüyor; yeni kavgalar ve büyük girişimler yerine yarım kalanları bitir.'
  };
  const T = () => window.AY_HORO;
  const G = s => s + '︎';
  const stars = n => { const r = Math.max(1, Math.min(5, Math.round(n))); return `<span class="hs-stars" aria-label="5 üzerinden ${r}">${'★'.repeat(r)}<i>${'☆'.repeat(5 - r)}</i></span>`; };
  const rel = (lon, si) => (signIndex(lon) - si + 12) % 12;
  const hr = d => T().relation[d][2];
  // Geriye bakan desen (lookbehind) kullanılmaz: iOS 16.4 öncesi WebView'da sözdizimi hatası verip bütün dosyayı durdurur (uygulama iOS 15'i destekliyor; Codex 12 Ara tur 19)
  const upTo = (s, re) => { const m = re.exec(s); return m ? s.slice(0, m.index + 1) : s; }, first = s => upTo(s, /[.:;]\s/);

  function sky(si, now) {
    const pts = skyAt(now);
    const get = k => pts.find(p => p.key === k);
    const h = {}; PL.forEach(([k]) => { h[k] = rel(get(k).lon, si); });
    // Yön o anın hızından (±1 saat): sonraki 24 saatin toplamı, durağanlık gününde retroyu saatlerce erken gösteriyordu (Codex 11 Ara tur 4).
    const sp = k => ((((astronomyPosition(k, new Date(+now + 36e5)) - astronomyPosition(k, new Date(+now - 36e5))) % 360) + 540) % 360) - 180;
    const retro = ['Mercury', 'Venus', 'Mars'].filter(k => sp(k) < 0);
    return { pts, get, h, retro };
  }
  const txt = (k, h, f) => T()[k][h][f];

  // Ay bir burçta ~2,5 gün kalır; art arda günler aynı okunmasın diye Ay'ın o burçtaki
  // ilerleyişi (ilk, orta, son üçte bir) ayrı bir cümleyle anlatılır.
  function nuance(moonLon, h) {
    const deg = ((moonLon % 30) + 30) % 30, topic = low(houseTopics[h]), next = low(houseTopics[(h + 1) % 12]);
    if (deg < 10) return `Ay ${h + 1}. evine yeni girdi (${Math.floor(deg)}°): ${topic} konuları bugün yeni yeni gündeme geliyor; ilk izlenimlerine ve ani hislerine dikkat et.`;
    if (deg < 20) return `Ay ${h + 1}. evinin tam ortasında (${Math.floor(deg)}°): ${topic} konularında duygular bugün en yoğun hâlinde; bu alanda bir şeyi netleştirmek için güçlü bir gün.`;
    return `Ay ${h + 1}. evinden çıkmak üzere (${Math.floor(deg)}°): ${topic} konularını toparlama zamanı; çok yakında odak ${next} alanına kayıyor.`;
  }
  function signDay(si, now) {
    const { pts, get, h, retro } = sky(si, now);
    const love = 3 + hr(h.Venus) + hr(h.Moon) * .5 + ([4, 6].includes(h.Venus) ? .5 : 0) + ([4, 6].includes(h.Moon) ? .5 : 0) - (retro.includes('Venus') ? .5 : 0) - ([6, 7].includes(h.Mars) ? .5 : 0);
    const work = 3 + hr(h.Mercury) + hr(h.Sun) * .5 + ([1, 5, 9].includes(h.Mercury) ? .5 : 0) + ([1, 5, 9].includes(h.Moon) ? .5 : 0) - (retro.includes('Mercury') ? .5 : 0) - (h.Moon === 11 ? .5 : 0);
    const energy = 3 + hr(h.Mars) + hr(h.Moon) * .5 + ([0, 9].includes(h.Mars) ? .5 : 0) - (h.Mars === 11 || h.Moon === 11 ? .5 : 0) - (retro.includes('Mars') ? .5 : 0);
    let aspect = '';
    try {
      // Yalnız bugünün (yerel takvim günü) açısı: gece 22.30'da sonraki 24 saate bakınca yarının açısı "günün açısı" oluyordu (GPT).
      const d0 = new Date(now); d0.setHours(0, 0, 0, 0); const d1 = new Date(d0); d1.setDate(d1.getDate() + 1);
      const asp = window.AyAstroTime.moonAspects(d0.getTime(), Math.ceil((d1 - d0) / 72e5) * 2).find(a => a.t >= d0 && a.t < d1);
      if (asp) aspect = `Günün açısı: Ay ile ${asp.name} ${low(asp.an)} (${asp.t.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}).`;
    } catch (_) {}
    const ph = moonPhase(pts);
    const d = new Date(now), num = reduce(digits(today()) + si + 1, false);
    const wd = T().weekday[d.getDay()];
    const sec = {
      genel: [txt('Moon', h.Moon, 0), T().relation[h.Moon][1], L('Bugünün nüansı', nuance(get('Moon').lon, h.Moon)), L('Bu ayın çerçevesi', txt('Sun', h.Sun, 0))],
      ask: [txt('Moon', h.Moon, 1), L('Bu dönem', txt('Venus', h.Venus, 1)), ...([4, 6, 7].includes(h.Mars) ? [L('Mars da bu alanı ısıtıyor', txt('Mars', h.Mars, 1))] : []), ...(retro.includes('Venus') ? [RETRO.Venus] : [])],
      is: [txt('Moon', h.Moon, 2), L('Zihin ve iletişim', txt('Mercury', h.Mercury, 2)), L('Ay boyunca', txt('Sun', h.Sun, 2)), ...([1, 5, 9].includes(h.Mars) ? [L('Mars çalışma gücü veriyor', txt('Mars', h.Mars, 2))] : []), ...([1, 7].includes(h.Venus) ? [L('Para tarafında Venüs desteği', txt('Venus', h.Venus, 2))] : []), ...(retro.includes('Mercury') ? [RETRO.Mercury] : [])],
      enerji: [L('Enerjinin kaynağı', txt('Mars', h.Mars, 0)), T().profile[si][6], ...(retro.includes('Mars') ? [RETRO.Mars] : [])],
      dikkat: [txt('Moon', h.Moon, 3), txt('Mercury', h.Mercury, 3), txt('Mars', h.Mars, 3)]
    };
    return { h, sec, love, work, energy, aspect, phase: ph.name, moonLoc: LOC[signIndex(get('Moon').lon)], advice: T().phase[ph.name] || '', question: T().question[h.Moon], num, wd, retro };
  }

  function lunarText(x, h) {
    const topic = low(houseTopics[h]);
    if (x.type === 'new' || x.type === 'solar') return `${h + 1}. ev, ${topic} ${T().newMoon}`;
    if (x.type === 'full' || x.type === 'lunar') return `${h + 1}. ev, ${topic} ${T().fullMoon}`;
    if (x.type === 'ingress' && T()[x.body]) return txt(x.body, h, 0);
    return `${h + 1}. ev: ${topic} alanında. ${x.text || ''}`;
  }
  function eventRow(x, h, small) {
    return `<div class="ev-item" style="--ec:var(--gold)"><div class="ev-date"><b>${x.date.getDate()}</b><small>${e(small)}</small></div><div class="ev-glyph">✦</div><div class="ev-text"><b>${e(x.title)}</b><p>${e(lunarText(x, h))}</p></div></div>`;
  }
  function signMonth(si) {
    // "Bu ay": yerel takvim ayının başından sonuna dek (Codex tur 3: 10 Aralık'ta 7 Ocak listeleniyordu; tur 4: 9 Aralık Yeni Ay'ı eksikti).
    const d = new Date(), begin = new Date(d.getFullYear(), d.getMonth(), 1).getTime(), end = new Date(d.getFullYear(), d.getMonth() + 1, 1).getTime();
    let list = []; try { list = window.AyEvents.compute(begin); } catch (_) {}
    return list.filter(x => x.date.getTime() >= begin && x.date.getTime() < end && !(x.type === 'ingress' && x.body === 'Moon')).map(x => ({ x, h: (x.sign - si + 12) % 12 }));
  }
  // Yaşanan yedi yerel gün (öğle): yaşanmamış gün (Samoa 30.12.2011) atlanır, aynı gün iki kez sayılmaz (Codex 12 Ara tur 10)
  function weekDays() {
    const out = [], seen = new Set(), d = new Date();
    for (let i = 0; out.length < 7 && i < 10; i++) { const t = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i, 12); if (seen.has(t.toDateString())) continue; seen.add(t.toDateString()); out.push(t); }
    return out;
  }
  function signWeek(si) {
    // "Gün gün" bölümüyle aynı yedi yerel takvim günü: ilk günün başından yedinci günün sonuna dek (Codex 12 Ara tur 9: kayan saat penceresi 8. günü de alıyordu)
    const W = weekDays(), a = W[0], z = W[W.length - 1], begin = new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime(), end = new Date(z.getFullYear(), z.getMonth(), z.getDate() + 1).getTime();
    let list = [];
    try { list = window.AyEvents.compute(begin); } catch (_) {}
    return list.filter(x => x.date.getTime() >= begin && x.date.getTime() < end)
      .sort((a, b) => a.date - b.date).map(x => ({ x, h: (x.sign - si + 12) % 12 }));
  }
  const L = (k, t) => ({ k, t });
  const para = (title, icon, lines, cls = '') => `<section class="hs-sec ${cls}"><h3 class="ap-sub">${icon} ${title}</h3>${lines.reduce((acc, x) => { if (typeof x === 'string' && acc.length && typeof acc[acc.length - 1] === 'string') acc[acc.length - 1] += ' ' + e(x); else acc.push(typeof x === 'string' ? e(x) : x); return acc; }, []).map(x => typeof x === 'string' ? `<p>${x}</p>` : `<p class="hs-line"><span class="hs-k">${e(x.k)}</span>${e(x.t)}</p>`).join('')}</section>`;

  function dayView(si, s) {
    const d = signDay(si, new Date());
    return `<p class="hs-lead"><em>Ay ${d.moonLoc}, ${e(d.phase)}. Bugün senin için öne çıkan alan: ${d.h.Moon + 1}. ev, ${e(low(houseTopics[d.h.Moon]))}.</em></p>
<div class="hs-keys"><div><small>AŞK</small>${stars(d.love)}</div><div><small>İŞ VE PARA</small>${stars(d.work)}</div><div><small>ENERJİ</small>${stars(d.energy)}</div><div><small>GÜNÜN RENGİ</small><b>${e(d.wd[1])}</b><span>${e(d.wd[0])} günü</span></div><div><small>GÜNÜN SAYISI</small><b>${d.num}</b><span>${e(NUM[d.num]?.[0] || '')}</span></div><div><small>AY İLE AÇI</small><b>${e(T().relation[d.h.Moon][0])}</b><span>Ay ↔ ${e(s[0])}</span></div></div>
${para('Genel enerji', '✦', d.sec.genel)}
${para('Aşk ve ilişkiler', G('♡'), d.sec.ask)}
${para('İş ve para', '◇', d.sec.is)}
${para('Enerji ve beden', '✺', d.sec.enerji)}
${para('Dikkat', '⚠︎', d.sec.dikkat, 'hs-warn')}
<div class="hs-duo"><section class="hs-sec"><h3 class="ap-sub">☾ Günün tavsiyesi</h3><p>${e(d.advice)}</p></section><section class="hs-sec"><h3 class="ap-sub">? Günün sorusu</h3><p><em>${e(d.question)}</em></p></section></div>
${d.aspect ? `<p class="hint">${e(d.aspect)}</p>` : ''}`;
  }

  function weekView(si, s) {
    const now = new Date(), { h, retro } = sky(si, now);
    const days = weekDays().map(t => ({ t, m: rel(skyAt(t).find(p => p.key === 'Moon').lon, si) }));
    const wname = t => t.toLocaleDateString('tr-TR', { weekday: 'long' });
    const pickDay = set => days.find(x => set.includes(x.m));
    const loveD = pickDay([4, 6, 0]), workD = pickDay([9, 5, 1]), restD = pickDay([11, 3]), flowD = days.find(x => hr(x.m) === 1);
    const week = signWeek(si);
    return `${para('Haftanın genel havası', '✦', [txt('Sun', h.Sun, 0), txt('Venus', h.Venus, 0), txt('Venus', h.Venus, 1), L('İş tarafında', txt('Mercury', h.Mercury, 2)), `${first(txt('Mars', h.Mars, 0))} ${txt('Mars', h.Mars, 3)}`, ...retro.map(k => RETRO[k])])}
<div class="hs-keys hs-days">${loveD ? `<div><small>${G('♡')} AŞK İÇİN</small><b>${e(wname(loveD.t))}</b><span>Ay ${loveD.m + 1}. evinde</span></div>` : ''}${workD ? `<div><small>◇ İŞ İÇİN</small><b>${e(wname(workD.t))}</b><span>Ay ${workD.m + 1}. evinde</span></div>` : ''}${flowD ? `<div><small>✦ AKIŞ GÜNÜ</small><b>${e(wname(flowD.t))}</b><span>Ay burcunla uyumlu</span></div>` : ''}${restD ? `<div><small>☾ DİNLENME</small><b>${e(wname(restD.t))}</b><span>Ay ${restD.m + 1}. evinde</span></div>` : ''}</div>
<h3 class="ap-sub">☽ Gün gün</h3>
<div class="hs-daylist">${days.map((x, i) => { let run = 0; for (let j = i - 1; j >= 0 && days[j].m === x.m; j--) run++; const theme0 = txt('Moon', x.m, 0).replace(/^Ay [^:]*: ?/, ''), theme = upTo(theme0, /\.\s/); const body = run === 0 ? `${theme.charAt(0).toLocaleUpperCase('tr-TR') + theme.slice(1)} ${txt('Moon', x.m, 1)}` : run === 1 ? txt('Moon', x.m, 2) : `Dikkat: ${txt('Moon', x.m, 3)}`; return `<div class="hs-dayrow"><b>${e(wname(x.t))}<small>${x.t.getDate()} ${e(x.t.toLocaleDateString('tr-TR', { month: 'short' }))}</small></b><p><span class="hs-tag">${x.m + 1}. ev</span> ${e(body)}</p></div>`; }).join('')}</div>
<h3 class="ap-sub">✺ Haftanın gök olayları</h3>
${week.length ? week.map(({ x, h }) => eventRow(x, h, x.date.toLocaleDateString('tr-TR', { weekday: 'short' }))).join('') : '<p class="hint">Bu hafta büyük bir gök olayı yok; Ay\'ın günlük ritmini izle.</p>'}`;
  }

  function monthView(si, s) {
    const { h, retro } = sky(si, new Date());
    const mo = signMonth(si);
    const lun = mo.filter(({ x }) => ['new', 'full', 'lunar', 'solar'].includes(x.type));
    return `${para('Ayın büyük teması', '☉', [txt('Sun', h.Sun, 0)])}
<div class="hs-duo"><section class="hs-sec"><h3 class="ap-sub">${G('♡')} Aşkta bu ay</h3><p>${e(txt('Sun', h.Sun, 1))} ${e(txt('Venus', h.Venus, 1))}</p></section><section class="hs-sec"><h3 class="ap-sub">◇ İşte ve parada bu ay</h3><p>${e(txt('Sun', h.Sun, 2))} ${e(txt('Mercury', h.Mercury, 2))}</p></section></div>
<h3 class="ap-sub">✧ Gezegenler senin evlerinde</h3>
<div class="hs-planets">${PL.filter(p => p[0] !== 'Moon').map(([k, g, n]) => `<div class="hs-dayrow"><b>${g} ${e(n)}<small>${h[k] + 1}. ev${retro.includes(k) ? ' · ℞' : ''}</small></b><p>${e(txt(k, h[k], 0))}</p></div>`).join('')}</div>
${lun.length ? `<h3 class="ap-sub">● Yeni Ay ve Dolunay</h3>${lun.map(({ x, h }) => eventRow(x, h, x.date.toLocaleDateString('tr-TR', { month: 'short' }))).join('')}` : ''}
${para('Bu ay dikkat', '⚠︎', [txt('Sun', h.Sun, 3), ...retro.map(k => RETRO[k])], 'hs-warn')}
<h3 class="ap-sub">✺ Ayın bütün gök olayları</h3>
${mo.length ? mo.map(({ x, h }) => eventRow(x, h, x.date.toLocaleDateString('tr-TR', { month: 'short' }))).join('') : '<p class="hint">Bu ay büyük bir gök olayı yok.</p>'}`;
  }

  function profileView(si, s) {
    const p = T().profile[si], nm = i => `${G(signs[i][1])} ${signs[i][0]}`;
    const trine = [(si + 4) % 12, (si + 8) % 12], sext = [(si + 2) % 12, (si + 10) % 12], opp = (si + 6) % 12, sq = [(si + 3) % 12, (si + 9) % 12];
    return `<p class="hs-lead"><em>“${e(p[0])}” · ${e(s[2].charAt(0).toLocaleUpperCase('tr-TR') + s[2].slice(1))} elementi · ${e(s[3].charAt(0).toLocaleUpperCase('tr-TR') + s[3].slice(1))} nitelik · Yönetici: ${e(T().ruler[si])} · Günü: ${e(T().rulerDay[si])}</em></p>
${para('Kişilik', '✦', [p[1]])}
<div class="hs-chips">${p[2].map(x => `<span>${e(x)}</span>`).join('')}</div>
${para('Gölge yanı', '◐', [p[3]], 'hs-warn')}
<div class="hs-duo"><section class="hs-sec"><h3 class="ap-sub">${G('♡')} Aşkta</h3><p>${e(p[4])}</p></section><section class="hs-sec"><h3 class="ap-sub">◇ İşte ve parada</h3><p>${e(p[5])}</p></section></div>
${para('Beden ve enerji', '✺', [p[6]])}
<h3 class="ap-sub">⚭ Burç uyumu</h3>
<div class="hs-keys hs-match"><div><small>DOĞAL UYUM · AYNI ELEMENT</small><b>${trine.map(nm).join(', ')}</b><span>Aynı dili konuşursunuz; ilişki kendiliğinden akar.</span></div><div><small>DESTEKLEYİCİ</small><b>${sext.map(nm).join(', ')}</b><span>Birbirinizi tamamlar, kolayca arkadaş olursunuz.</span></div><div><small>ÇEKİM · KARŞI BURÇ</small><b>${nm(opp)}</b><span>Zıtlar çeker: güçlü manyetizma, denge gerektirir.</span></div><div><small>BÜYÜTEN GERİLİM</small><b>${sq.map(nm).join(', ')}</b><span>Sürtüşme yaratır ama ikinizi de geliştirir.</span></div></div>
<p class="hint">Burç uyumu yalnızca Güneş burçlarına bakar; iki kişinin tam haritası (Ay, Venüs, Mars, yükselen) çok daha fazlasını söyler. İlişkilerim sayfasından tam uyumu inceleyebilirsin.</p>`;
  }

  /* ---------- Yıllık yorum (I35) ---------- */
  const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  const yearMemo = new Map();
  // Aralık ayında sıradaki yılın yorumu gösterilir (yeni yıl yorumları genelde Aralık'ta okunur).
  const hYear = () => { const d = new Date(); return d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear(); };
  function yearData(year) {
    const A = window.Astronomy, start = new Date(year, 0, 1), end = new Date(year + 1, 0, 1);
    const memoKey = [+start, +end, window.AyZodiac?.sidereal() ? 's' : ''].join('|');
    if (yearMemo.has(memoKey)) return yearMemo.get(memoKey);
    // Jüpiter ve Satürn: ay başı ve ortası örneklenir, burç değişimleri dönemlere ayrılır.
    const slow = {};
    ['Jupiter', 'Saturn'].forEach(k => {
      const runs = [];
      for (let m = 0; m < 24; m++) {
        const t = new Date(year, Math.floor(m / 2), m % 2 ? 16 : 1, 12);
        const si = signIndex(astronomyPosition(k, t));
        const last = runs[runs.length - 1];
        if (last && last.sign === si) last.to = Math.floor(m / 2); else runs.push({ sign: si, from: Math.floor(m / 2), to: Math.floor(m / 2) });
      }
      slow[k] = runs;
    });
    // Ay ay Güneş'in burcu (ayın 15'i)
    const sun = MONTHS.map((_, m) => signIndex(astronomyPosition('Sun', new Date(year, m, 15, 12))));
    // Tutulmalar
    const ecl = [], KIND = { penumbral: 'yarıgölge', partial: 'parçalı', total: 'tam', annular: 'halkalı', hybrid: 'melez' };
    try {
      let le = A.SearchLunarEclipse(start);
      while (le.peak.date < end) { ecl.push({ type: 'lunar', date: le.peak.date, kind: KIND[le.kind] || le.kind, sign: signIndex(astronomyPosition('Moon', le.peak.date)) }); le = A.NextLunarEclipse(le.peak); }
      let se = A.SearchGlobalSolarEclipse(start);
      while (se.peak.date < end) { ecl.push({ type: 'solar', date: se.peak.date, kind: KIND[se.kind] || se.kind, sign: signIndex(astronomyPosition('Sun', se.peak.date)) }); se = A.NextGlobalSolarEclipse(se.peak); }
    } catch (_) {}
    ecl.sort((a, b) => a.date - b.date);
    // Merkür retroları: kesin durağanlık anları Gök olaylarıyla aynı hesaptan. Yılbaşını aşan retro iki yılda da görünür.
    // Gök olayları yüklenemediyse retro null kalır: yıllık yorumun gerisi yine açılır, eksik sonuç saklanmaz.
    const stations = window.AyEvents?.stations, retro = stations ? [] : null; let open = null;
    if (stations) for (const x of stations('Mercury', +start - 40 * 864e5, +end + 40 * 864e5)) {
      if (x.retro) open = x;
      else if (open) { if (x.t >= +start && open.t < +end) retro.push({ from: new Date(open.t), to: new Date(x.t), sign: open.sign }); open = null; }
    }
    const out = { slow, sun, ecl, retro };
    if (retro) yearMemo.set(memoKey, out);
    return out;
  }
  window.AyYear = { data: yearData };
  function yearView(si, s) {
    const year = hYear(), Y = yearData(year), hOf = sign => (sign - si + 12) % 12;
    const span = r => r.from === r.to ? MONTHS[r.from] : `${MONTHS[r.from]} – ${MONTHS[r.to]}`;
    const dshort = d => d.toLocaleDateString('tr-TR', d.getFullYear() === year ? { day: 'numeric', month: 'long' } : { day: 'numeric', month: 'long', year: 'numeric' });
    const slowBlock = (k, g, n, why) => `<h3 class="ap-sub">${g} ${n} · ${why}</h3>${Y.slow[k].map(r => { const h = hOf(r.sign); return `<div class="hs-dayrow"><b>${e(span(r))}<small>${e(signs[r.sign][0])} · ${h + 1}. ev</small></b><p>${e(txt(k, h, 0))}<br><span class="hs-k">Aşk</span>${e(txt(k, h, 1))}<br><span class="hs-k">İş ve para</span>${e(txt(k, h, 2))}<br><span class="hs-k">Dikkat</span>${e(txt(k, h, 3))}</p></div>`; }).join('')}`;
    const jMain = Y.slow.Jupiter.reduce((a, b) => (b.to - b.from > a.to - a.from ? b : a));
    const sMain = Y.slow.Saturn.reduce((a, b) => (b.to - b.from > a.to - a.from ? b : a));
    return `<p class="hs-lead"><em>${year} yılı ${e(s[0])} için: yılın büyük temaları yavaş gezegenlerden, ay ay akış Güneş'ten okunur.</em></p>
${para('Yılın özeti', '✦', [`${year} boyunca büyümen ve şansın en çok ${hOf(jMain.sign) + 1}. evinde (${low(houseTopics[hOf(jMain.sign)])}) — Jüpiter bu alanı genişletiyor. Emek ve olgunlaşma ise ${hOf(sMain.sign) + 1}. evinde (${low(houseTopics[hOf(sMain.sign)])}) — Satürn burada sağlam temel istiyor.`, L('Yılın fırsatı', txt('Jupiter', hOf(jMain.sign), 2)), L('Yılın sınavı', `${txt('Saturn', hOf(sMain.sign), 3)} ${txt('Saturn', hOf(sMain.sign), 2)}`)])}
<div class="hs-planets">${slowBlock('Jupiter', '♃', 'Jüpiter', 'şans ve büyüme')}</div>
<div class="hs-planets">${slowBlock('Saturn', '♄', 'Satürn', 'emek ve olgunlaşma')}</div>
<h3 class="ap-sub">☉ Ay ay ${year}</h3>
<div class="hs-daylist">${Y.sun.map((sign, m) => { const h = hOf(sign); const t = txt('Sun', h, 0).replace(/^Güneş [^:]*: ?/, ''); return `<div class="hs-dayrow"><b>${MONTHS[m]}<small>Güneş ${e(signs[sign][0])}</small></b><p><span class="hs-tag">${h + 1}. ev</span> ${e(t.charAt(0).toLocaleUpperCase('tr-TR') + t.slice(1))}</p></div>`; }).join('')}</div>
${Y.ecl.length ? `<h3 class="ap-sub">◉ Tutulmalar</h3>${Y.ecl.map(x => { const h = hOf(x.sign); return `<div class="ev-item" style="--ec:var(--gold)"><div class="ev-date"><b>${x.date.getDate()}</b><small>${e(x.date.toLocaleDateString('tr-TR', { month: 'short' }))}</small></div><div class="ev-glyph">${x.type === 'solar' ? '◉' : '◒'}</div><div class="ev-text"><b>${x.type === 'solar' ? 'Güneş' : 'Ay'} tutulması (${e(x.kind)}) · ${e(signs[x.sign][0])}</b><p>${h + 1}. ev, ${e(low(houseTopics[h]))} ${e(x.type === 'solar' ? T().newMoon : T().fullMoon)} Tutulmalar bu alandaki değişimi hızlandırır.</p></div></div>`; }).join('')}` : ''}
${!Y.retro ? '<h3 class="ap-sub">℞ Merkür retroları</h3><p class="hint">Retro tarihleri şu an alınamadı. Sayfayı yenileyince tekrar denenir.</p>' : Y.retro.length ? `<h3 class="ap-sub">℞ Merkür retroları</h3><div class="hs-keys">${Y.retro.map(r => `<div><small>${e(signs[r.sign][0].toLocaleUpperCase('tr-TR'))} · ${hOf(r.sign) + 1}. EV</small><b>${e(dshort(r.from))} – ${e(dshort(r.to))}</b><span>${e(low(houseTopics[hOf(r.sign)]))} alanında gözden geçirme</span></div>`).join('')}</div><p class="hint">Merkür retrolarında yeni sözleşme ve büyük alımları ertelemek, yarım kalan işleri bitirmek geleneksel öneridir.</p>` : ''}`;
  }

  let active = null, tab = 'day', auto = true; // auto: burç elle seçilmedi, profilden (yoksa bugünkü Güneş'ten) gelir; profil değişince güncellenir (Codex)
  function renderHoroscope() {
    const prof = typeof profileItem === 'function' ? profileItem() : null;
    let mine = null, mines = []; // saati bilinmeyen doğumda Güneş o gün burç değiştirdiyse iki rozet
    let myAsc = null;
    if (prof) { try { const ch = buildChart(prof.data); mines = signsOf(ch.points[0]); mine = mines[0]; if (!prof.data.unknownTime) myAsc = signIndex(ch.asc); } catch (_) {} }
    if (active === null || auto) active = mine ?? signIndex(skyAt(new Date())[0].lon);
    const s = signs[active];
    const TABS = [['day', 'Bugün'], ['personal', '✦ Sana özel'], ['week', 'Bu hafta'], ['month', 'Bu ay'], ['year', `${hYear()} yılı`], ['profile', 'Burç profili']];
    const body = tab === 'week' ? weekView(active, s) : tab === 'month' ? monthView(active, s) : tab === 'profile' ? profileView(active, s) : tab === 'year' ? yearView(active, s) : tab === 'personal' ? (window.AyPersonalReport ? window.AyPersonalReport() : '') : dayView(active, s);
    return `${header('GÖKYÜZÜNDEN BURÇLARA', `Burç yorumları ${G('♈')}`, 'On iki burç için günlük, haftalık ve aylık yorum, burç profili ve uyum. Genel burç yorumudur; kişisel doğum haritan için Atlasım sekmesine bak.')}
<div class="card pad hs-picker"><div class="hs-signs">${signs.map((x, i) => `<button class="hs-sign ${i === active ? 'active' : ''}" data-hs-sign="${i}"><span>${G(x[1])}</span><small>${e(x[0])}</small>${mines.includes(i) ? `<i>${mines.length > 1 ? 'Güneş?' : 'Güneş'}</i>` : i === myAsc ? '<i>yükselen</i>' : ''}</button>`).join('')}</div></div>
<div class="card pad hs-card letter-card">
<div class="eyebrow">${e(s[0].toLocaleUpperCase('tr-TR'))} · ${window.AyZodiac?.sidereal() ? (window.AyZodiac.dates()[active] || DATES[active]) : DATES[active]} · ${e(s[2])} · ${e(s[3])}</div>
<h2 class="card-title">${G(s[1])} ${e(s[0])}</h2>
<div class="atlas-filters hs-tabs">${TABS.map(([k, l]) => `<button class="mini-btn ${tab === k ? 'active' : ''}" data-hs-tab="${k}">${l}</button>`).join('')}</div>
${body}
<details class="letter-how"><summary>Bu yorum nasıl oluştu?</summary><ul><li>Yöntem: ${e(s[0])} burcundan başlayan Tam Burç "güneş evleri" (1. ev = ${e(s[0])}). Güneş burcun olarak okuyabilirsin; yükselenini biliyorsan yükselen burcunu seçerek okumak daha isabetlidir.</li><li>Güneş, Ay, Merkür, Venüs ve Mars'ın bugünkü konumları bu cihazda Astronomy Engine ile hesaplanır; her gezegenin düştüğü evin geleneksel anlamı (aşk, iş, dikkat) metne dönüştürülür. Ay yaklaşık 2,5 günde, Merkür ~3 haftada, Venüs ~4 haftada, Mars ~6-7 haftada burç değiştirir; bu yüzden "bugün" Ay'a, "bu dönem" diğer gezegenlere dayanır.</li><li>Yıldızlar: Venüs, Merkür, Mars ve Ay'ın burcunla yaptığı açıya (üçgen ve altmışlık uyumlu, kare ve karşıt gergin) ve retrolara göre hesaplanır.</li><li>Günün rengi, haftanın gününü yöneten gezegenin geleneksel rengidir; günün sayısı tarih ve burç sırasının numerolojik toplamıdır.</li><li>Beden bölgeleri geleneksel "burç insanı" şemasından gelir; tıbbi bilgi ya da tavsiye değildir.</li><li>Genel bir burç yorumudur; doğum saatine ve yükselene göre kişisel harita farklı sonuç verebilir.</li></ul></details>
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

  let numDate = '', numOwner = null; // elle girilen tarih yalnız o hesabın ekranında kalır (Codex 12 Ara tur 9)
  function renderNumbers() {
    const prof = typeof profileItem === 'function' ? profileItem() : null;
    const who = window.ayStorageUser?.() ?? null; if (numOwner !== who) { numOwner = who; numDate = ''; }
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
    const s = ev.target.closest('[data-hs-sign]'); if (s) { active = +s.dataset.hsSign; auto = false; if (tab === 'personal') tab = 'day'; render(); return; } // kişisel rapor seçilen burcun başlığıyla gösterilmez; burcun genel yorumu açılır (Codex 12 Ara tur 17)
    const t = ev.target.closest('[data-hs-tab]'); if (t) { tab = t.dataset.hsTab; render(); }
  });
  document.addEventListener('change', ev => { if (ev.target.id === 'numDate') { numDate = ev.target.value; render(); } });

  window.AY_PLACE = Object.assign(window.AY_PLACE || {}, { horoscope: {
    get: () => ({ a: auto ? null : active, t: tab }),
    set: v => { if (signs[v?.a]) { active = v.a; auto = false; } else if (v && v.a === null) auto = true; if (v?.t) tab = v.t; else if (v && tab === 'personal') tab = 'day'; }
  } });
  window.AyHoroscopeSign = i => { active = i; auto = false; if (tab === 'personal') tab = 'day'; };
  window.AY_VIEWS = Object.assign(window.AY_VIEWS || {}, { horoscope: renderHoroscope, numbers: renderNumbers });
  if (typeof navItems !== 'undefined') {
    if (!navItems.some(x => x[0] === 'horoscope')) navItems.splice(1, 0, ['horoscope', '♈', 'Burç yorumları']);
    if (!navItems.some(x => x[0] === 'numbers')) { const i = navItems.findIndex(x => x[0] === 'calculator'); navItems.splice(i + 1, 0, ['numbers', '✦', 'Sayılar']); }
  }
})();
