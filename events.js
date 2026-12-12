/*
 * Ay Atlası — Gök olayları takvimi.
 *
 * Önümüzdeki 12 ayın gerçek gök olayları, Astronomy Engine ile bu cihazda hesaplanır:
 *   • yeni aylar ve dolunaylar (hangi burçta),
 *   • Ay ve Güneş tutulmaları,
 *   • ekinokslar ve gündönümleri,
 *   • Merkür, Venüs, Mars, Jüpiter ve Satürn'ün geri (retro) ve ileri dönüşleri,
 *   • Güneş'in, Jüpiter'in ve Satürn'ün burç değiştirmesi.
 * Doğum haritan varsa her olayın haritanda hangi eve düştüğü ve o evin konusu yazılır.
 * Uygulamada isteğe bağlı olarak olay günü sabahı bildirim gelir.
 */
(() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DAY = 864e5;
  const LOC = () => window.AY_SIGN_LOC || signs.map(s => s[0]);
  const DAT = ["Koç'a", "Boğa'ya", "İkizler'e", "Yengeç'e", "Aslan'a", "Başak'a", "Terazi'ye", "Akrep'e", "Yay'a", "Oğlak'a", "Kova'ya", "Balık'a"];
  const PN = { Mercury: 'Merkür', Venus: 'Venüs', Mars: 'Mars', Jupiter: 'Jüpiter', Saturn: 'Satürn', Uranus: 'Uranüs', Neptune: 'Neptün', Pluto: 'Plüton', Sun: 'Güneş' };
  const RETRO_TXT = {
    Mercury: 'iletişimi, planları ve eski konuları gözden geçirmek için yavaşlama zamanı. Önemli belgeleri iki kez oku.',
    Venus: 'ilişkileri, değerleri ve neye gerçekten değer verdiğini yeniden düşünme dönemi.',
    Mars: 'enerjiyi içe çevirip stratejiyi tazeleme dönemi; zorlamak yerine yeniden planla.',
    Jupiter: 'büyümenin içe döndüğü, inançlarını ve anlam arayışını gözden geçirdiğin dönem.',
    Saturn: 'sorumlulukları, sınırları ve uzun vadeli yapıları sessizce yeniden düzenleme zamanı.',
    Uranus: 'beklenmedik değişimlerin içe döndüğü, özgürlük ihtiyacını sessizce gözden geçirdiğin beş aylık dönem.',
    Neptune: 'hayallerin ve yanılsamaların netleştiği, sezgiyi gerçeklikle dengelediğin dönem.',
    Pluto: 'derin dönüşümün yüzeyin altında sürdüğü, eski güç kalıplarını bıraktığın dönem.'
  };
  const TYPES = {
    new: ['●', 'Yeni Ay', '#c9c3e6'], full: ['○', 'Dolunay', '#f3dfb0'], lunar: ['◒', 'Ay tutulması', '#e39a7d'], solar: ['◉', 'Güneş tutulması', '#f2b35e'],
    season: ['✺', 'Mevsim', '#a9c9a4'], retro: ['℞', 'Retro', '#c3a8e6'], direct: ['↻', 'İleri', '#9fc3d8'], ingress: ['➝', 'Burç geçişi', '#e5c486']
  };

  // İki tarih arasındaki yerel takvim günü farkı ("yarın" = takvimde ertesi gün).
  const dayDiff = (a, b) => Math.round((new Date(a).setHours(0, 0, 0, 0) - new Date(b).setHours(0, 0, 0, 0)) / DAY);
  const wrap = x => ((x + 540) % 360 + 360) % 360 - 180; // işaretli açı farkı (359° → 0° güvenli)
  const bisect = (f, a, b) => { const sa = Math.sign(f(a)); for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (Math.sign(f(m)) === sa) a = m; else b = m; } return b; };
  // Adım gezegenin hızına göre: bir adımda 30°'den az yol alır ve en çok bir kez yön değiştirir.
  const stepOf = b => (({ Mercury: 2, Venus: 3, Mars: 4 })[b] || (b === 'Sun' ? 8 : 6)) * DAY;
  // Gezegenin durduğu anlar (retro başı/sonu): eşit aralıklı L konumlarından kaba aralık, ikiye bölmeyle kesin an.
  function roots(b, L, t0, step) {
    const out = [], at = t => astronomyPosition(b, new Date(t)), speed = t => wrap(at(t + 36e5) - at(t - 36e5));
    for (let i = 1; i < L.length - 1; i++) {
      const before = wrap(L[i] - L[i - 1]), after = wrap(L[i + 1] - L[i]);
      if (Math.sign(before) === Math.sign(after)) continue;
      const p = t0 + (i - 1) * step, q = t0 + (i + 1) * step;
      if (Math.sign(speed(p)) === Math.sign(speed(q))) continue;
      const t = bisect(speed, p, q); let ref = t;
      // Sideralde durma anı biraz kayar; takvim kimliği iki zodyakta aynı kalsın diye tropikal an da tutulur.
      if (window.AyZodiac?.sidereal()) { const trop = x => wrap(at(x + 36e5) + AyZodiac.ayan(x + 36e5) - at(x - 36e5) - AyZodiac.ayan(x - 36e5)); if (Math.sign(trop(t - 4 * DAY)) !== Math.sign(trop(t + 4 * DAY))) ref = bisect(trop, t - 4 * DAY, t + 4 * DAY); }
      out.push({ t, ref, retro: after < 0, sign: signIndex(at(t)) });
    }
    return out;
  }
  // Verilen aralığın (ms) retro başlangıç ve bitişleri; tarama UTC gününe sabit. Yıllık burç yorumu da bunu kullanır.
  function stations(b, from, to) {
    const step = stepOf(b), t0 = Math.floor(from / DAY) * DAY - 2 * step, N = Math.ceil((to - t0) / step) + 2;
    return roots(b, Array.from({ length: N + 1 }, (_, i) => astronomyPosition(b, new Date(t0 + i * step))), t0, step).filter(x => x.t >= from && x.t < to);
  }
  let cache = null;
  function compute(since) {
    // Geniş aralık UTC gününe ve zodyağa göre önbelleklenir; gösterilecek kısım her çağrıda süzülür.
    // since: listenin başı (verilmezse bugün). Burç yorumlarının "Bu ay"ı ay başından ister; hesap bu yüzden 32 gün geriden başlar (Codex tur 4).
    const now = Date.now(), base = Math.floor(now / DAY) * DAY, key = `${base}:${!!window.AyZodiac?.sidereal()}`;
    // "Önümüzdeki 12 ay" = bugünün yerel 00.00'ı (dahil) → gelecek yıl aynı takvim gününün yerel 00.00'ı (hariç); yıldönümü günü listede yok.
    // Eskiden son "şu an + 365 gün"dü (aynı gün 00.05 ve 23.59 farklı liste), sonra yıldönümü günü dahildi; tek kural budur (GPT takvim testi, 12 Ara).
    // 29 Şubat → gelecek yıl 1 Mart 00.00 (28 Şubat dahil, 12 ay eksiksiz). Var olmayan gün ya da gece yarısı (Samoa 30 Ara 2011, gece yarısı
    // yaz saati geçişi) Date ile ilk var olan ana kayar: Samoa'da 31 Ara 00.00, Santiago'da 01.00.
    const d0 = new Date(now); d0.setHours(0, 0, 0, 0);
    const from = Number.isFinite(since) ? since : d0.getTime(), to = new Date(d0.getFullYear() + 1, d0.getMonth(), d0.getDate()).getTime();
    const visible = all => all.filter(x => x.date >= from && x.date < to);
    if (cache?.key === key) return visible(cache.list);
    const A = window.Astronomy, start = new Date(base - 32 * DAY), end = new Date(base + 369 * DAY), list = [];
    const moonSign = d => signIndex(astronomyPosition('Moon', d));
    const sunSign = d => signIndex(astronomyPosition('Sun', d));
    // Yeni ay / dolunay
    for (const [lon, type] of [[0, 'new'], [180, 'full']]) {
      let t = A.SearchMoonPhase(lon, start, 40);
      while (t && t.date < end) {
        const si = moonSign(t.date);
        list.push({ type, date: t.date, sign: si, title: `${TYPES[type][1]} · ${signs[si][0]}`,
          text: type === 'new' ? `Ay ${LOC()[si]} yeniden doğuyor. ${signs[si][4]} temalarında yeni bir niyet için güzel bir başlangıç.` : `Ay ${LOC()[si]} dolunay. ${signs[si][4]} temalarında farkındalık, tamamlanma ve bırakma zamanı.` });
        t = A.SearchMoonPhase(lon, new Date(t.date.getTime() + DAY), 40);
      }
    }
    // Tutulmalar
    try {
      let le = A.SearchLunarEclipse(start);
      while (le.peak.date < end) {
        const si = moonSign(le.peak.date), k = { penumbral: 'yarı gölge', partial: 'parçalı', total: 'tam' }[le.kind] || le.kind;
        list.push({ type: 'lunar', date: le.peak.date, sign: si, title: `Ay tutulması (${k}) · ${signs[si][0]}`, text: 'Tutulmalar geleneksel olarak hızlanan değişimlerin ve duygusal netleşmelerin dönemi sayılır. Dinlenmeye ve gözlemlemeye alan aç.' });
        le = A.NextLunarEclipse(le.peak);
      }
      let se = A.SearchGlobalSolarEclipse(start);
      while (se.peak.date < end) {
        const si = sunSign(se.peak.date), k = { partial: 'parçalı', annular: 'halkalı', total: 'tam', hybrid: 'karma' }[se.kind] || se.kind;
        list.push({ type: 'solar', date: se.peak.date, sign: si, title: `Güneş tutulması (${k}) · ${signs[si][0]}`, text: 'Güneş tutulması güçlü bir yeni ay gibidir: yeni bir sayfa, yeni bir yön. Görünürlük bölgesi dünyanın yalnızca bir kısmıdır.' });
        se = A.NextGlobalSolarEclipse(se.peak);
      }
    } catch (_) {}
    // Mevsimler. Mevsim adları Kuzey Yarımküre'nindir; gün uzunluğu metinde yarımküreyle söylenir (Codex 12 Ara tur 20: Sydney'de yanlış anlatıyordu)
    try {
      for (const y of [start.getUTCFullYear(), start.getUTCFullYear() + 1]) {
        const s = A.Seasons(y);
        [[s.mar_equinox, 'İlkbahar ekinoksu', 'Gece ile gündüz eşitleniyor; Güneş Koç burcuna geçiyor. Astrolojik yılın başlangıcı.'],
         [s.jun_solstice, 'Yaz gündönümü', 'Kuzey Yarımküre\'de yılın en uzun günü (güneyde en kısa günü); Güneş Yengeç burcuna geçiyor.'],
         [s.sep_equinox, 'Sonbahar ekinoksu', 'Gece ile gündüz yeniden eşit; Güneş Terazi burcuna geçiyor. Denge zamanı.'],
         [s.dec_solstice, 'Kış gündönümü', 'Kuzey Yarımküre\'de yılın en uzun gecesi (güneyde en uzun günü); Güneş Oğlak burcuna geçiyor. Işık yeniden büyümeye başlıyor.']]
          .forEach(([t, title, text], q) => { const season = q * 3; if (window.AyZodiac?.sidereal()) text = text.replace(/;? ?Güneş \S+ burcuna geçiyor\.?/, '.').replace('..', '.'); if (t.date >= start && t.date < end) list.push({ type: 'season', date: t.date, sign: window.AyZodiac?.sidereal() ? sunSign(t.date) : season, title, text }); });
      }
    } catch (_) {}
    // Retrolar ve burç geçişleri: UTC gününe sabit tarama kaba aralığı bulur, ikiye bölme
    // (bisection) kesin anı. Böylece sonuç hesabın yapıldığı saate göre değişmez.
    const sid = !!window.AyZodiac?.sidereal();
    const SPAN = 372;
    for (const b of ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'Sun']) {
      // Tarama her gezegende listenin sonuna (end) dek sürer: adım 6 günken 372 günlük sabit sayı son günü kesiyordu (Codex denetimi).
      const step = stepOf(b), t0 = start.getTime() - step, N = Math.max(Math.ceil(SPAN * DAY / step), Math.ceil((end.getTime() - t0) / step) + 1);
      const at = t => astronomyPosition(b, new Date(t));
      const L = Array.from({ length: N + 1 }, (_, i) => at(t0 + i * step)), turns = [];
      if (b !== 'Sun') for (const { t, ref, retro, sign: si } of roots(b, L, t0, step)) {
        turns.push(t);
        list.push({ type: retro ? 'retro' : 'direct', date: new Date(t), ref, sign: si, body: b,
          title: `${PN[b]} ${retro ? 'retroya başlıyor' : 'ileri dönüyor'} · ${signs[si][0]}`,
          text: retro ? `${PN[b]} geri hareket ediyor gibi görünüyor: ${RETRO_TXT[b]}` : `${PN[b]} yeniden ileri gidiyor; geri dönüş döneminde düşündüklerin artık harekete geçebilir.` });
      }
      for (let i = 0; i < N; i++) {
        // Aynı aralıkta burca girip geri çıkabilir: aralığı durağanlık anından böl, her parça tek yönlüdür.
        const cuts = [t0 + i * step, ...turns.filter(t => t > t0 + i * step && t < t0 + (i + 1) * step), t0 + (i + 1) * step];
        for (let k = 0; k + 1 < cuts.length; k++) {
          const p = cuts[k], q = cuts[k + 1], lp = k ? at(p) : L[i], move = wrap((k + 2 < cuts.length ? at(q) : L[i + 1]) - lp), lq = lp + move;
          const edge = move > 0 ? (Math.floor(lp / 30) + 1) * 30 : (Math.ceil(lp / 30) - 1) * 30;
          if (move > 0 ? lq < edge : lq >= edge) continue;
          const si = signIndex((((move > 0 ? edge : edge - 30) + 15) % 360 + 360) % 360);
          if (b === 'Sun' && !sid && [0, 3, 6, 9].includes(si)) continue; // mevsim olayı olarak zaten var
          list.push({ type: 'ingress', date: new Date(bisect(t => wrap(at(t) - edge) || 1e-9, p, q)), sign: si, body: b, title: `${PN[b]} ${DAT[si]} geçiyor`, text: `${PN[b]} ${LOC()[si]}: ${signs[si][4]} temaları ${b === 'Sun' ? 'önümüzdeki bir ay boyunca' : ['Mercury', 'Venus'].includes(b) ? 'birkaç hafta boyunca' : b === 'Mars' ? 'yaklaşık bir buçuk ay' : 'uzun bir süre'} öne çıkıyor.` });
        }
      }
    }
    list.sort((a, b) => a.date - b.date);
    cache = { key, list };
    return visible(list);
  }

  // Olayın gökteki noktası: Yeni Ay/Dolunay ve Ay tutulmasında Ay, Güneş tutulması ve mevsimde Güneş, ötekilerde gezegen.
  // Burç geçişi tam sınırdadır; yuvarlama yüzünden eski burçta kalırsa girilen burcun kenarı alınır.
  function lonOf(x) {
    const l = astronomyPosition({ new: 'Moon', full: 'Moon', lunar: 'Moon', solar: 'Sun', season: 'Sun' }[x.type] || x.body, x.date);
    if (signIndex(l) === x.sign) return l;
    return x.sign * 30 + (((l - x.sign * 30) % 360 + 360) % 360 > 180 ? 1e-6 : 30 - 1e-6);
  }
  function houses() { try { const p = profileItem(); return p ? window.AyAstroEngine.housesFor(buildChart(p.data)) : null; } catch (_) { return null; } }

  let filter = 'all';
  function renderEvents() {
    let list;
    try { list = compute(); } catch (err) { return `${header('GÖKYÜZÜ TAKVİMİ', 'Gök olayları ✺', '')}${empty('Gök olayları hesaplanamadı.')}`; }
    const shown = list.filter(x => filter === 'all' || (filter === 'moon' && ['new', 'full'].includes(x.type)) || (filter === 'eclipse' && ['lunar', 'solar'].includes(x.type)) || (filter === 'retro' && ['retro', 'direct'].includes(x.type)) || (filter === 'season' && ['season', 'ingress'].includes(x.type)));
    const hasProfile = !!(typeof profileItem === 'function' && profileItem());
    const hf = houses(), note = hf ? window.AyAstroEngine.houseNote(hf) : '';
    let lastMonth = '';
    const rows = shown.map(x => {
      const mo = x.date.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });
      const head = mo !== lastMonth ? `<h3 class="ev-month">${e(mo)}</h3>` : ''; lastMonth = mo;
      const t = TYPES[x.type], h = hf?.cusps ? hf.houseOf(x.lon ??= lonOf(x)) : null;
      const days = dayDiff(x.date, new Date());
      return `${head}<div class="ev-item" style="--ec:${t[2]}"><div class="ev-date"><b>${x.date.getDate()}</b><small>${e(x.date.toLocaleDateString('tr-TR', { weekday: 'short' }))}</small></div>
<div class="ev-glyph">${t[0]}</div><div class="ev-text"><b>${e(x.title)}</b><p>${e(x.text)}</p>${h !== null ? `<p class="ev-house">Haritanda ${h}. ev · ${e(houseTopics[h - 1])}</p>` : ''}<small>${days <= 0 ? 'Bugün' : days === 1 ? 'Yarın' : `${days} gün sonra`} · ${e(x.date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }))}</small></div></div>`;
    }).join('');
    const F = [['all', 'Tümü'], ['moon', 'Yeni ay & dolunay'], ['eclipse', 'Tutulmalar'], ['retro', 'Retrolar'], ['season', 'Mevsim & geçişler']];
    const native = !!window.Capacitor?.isNativePlatform?.();
    return `${header('GÖKYÜZÜ TAKVİMİ', 'Gök olayları ✺', 'Önümüzdeki 12 ayın gerçek gök olayları: dolunaylar, tutulmalar, retrolar ve mevsimler. Hepsi bu cihazda hesaplanır.')}
<div class="card pad ev-tools"><div class="atlas-filters">${F.map(([k, l]) => `<button class="mini-btn ${filter === k ? 'active' : ''}" aria-pressed="${filter === k}" data-ev-filter="${k}">${l}</button>`).join('')}</div>
${hasProfile ? '' : '<p class="hint">Doğum haritanı eklersen her olayın haritanda hangi eve düştüğünü de görürsün. <button class="link-btn" data-nav="natal">Doğum haritası ↗</button></p>'}${note ? `<p class="hint">${e(note)}</p>` : ''}
${native ? `<label class="motion-setting"><input id="evRemind" type="checkbox" ${state.settings.event_reminders ? 'checked' : ''}> Gök olaylarının sabahı bana hatırlat</label>` : ''}</div>
<div class="card pad ev-list">${rows || empty('Bu filtrede olay yok.')}</div>`;
  }

  document.addEventListener('click', ev => {
    const f = ev.target.closest('[data-ev-filter]');
    if (f) { filter = f.dataset.evFilter; render(); }
  });

  // Bildirimler (yalnız uygulama)
  const Notes = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.registerPlugin('LocalNotifications') : null;
  const scheduleEvents = on => Notes ? window.ayNoteQueue(ok => planEvents(on, ok)) : Promise.resolve(true);
  // Ayar, sırası gelince etkin kutudan okunur.
  const reschedule = async () => { if (Notes) try { await window.ayNoteQueue(async ok => { const { settings } = await window.localApi('settings'); if (ok()) await planEvents(!!settings.event_reminders, ok); }); } catch {} };
  async function planEvents(on, ok) {
    const ids = Array.from({ length: 12 }, (_, i) => 3001 + i);
    try {
      await Notes.cancel({ notifications: ids.map(id => ({ id })) });
      if (!on) return true;
      let perm = await Notes.checkPermissions();
      if (perm.display !== 'granted') perm = await Notes.requestPermissions();
      if (perm.display !== 'granted' || !ok()) return false;
      const now = new Date();
      const list = compute().filter(x => x.type !== 'ingress' || ['Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'].includes(x.body)).filter(x => x.date > now).slice(0, 12).map((x, i) => {
        const at = new Date(x.date); at.setHours(9, 0, 0, 0); if (at < now) at.setTime(now.getTime() + 60000);
        return { id: ids[i], title: `${TYPES[x.type][0]} ${x.title}`, body: x.text.slice(0, 140), schedule: { at, allowWhileIdle: true } };
      });
      await Notes.schedule({ notifications: list });
      return true;
    } catch { return false; }
  }
  document.addEventListener('change', async ev => {
    if (ev.target.id !== 'evRemind') return;
    const on = ev.target.checked, owner = window.ayStorageUser(), ok = await scheduleEvents(on);
    if (window.ayStorageUser() !== owner) return; // beklerken hesap değişti: ayar yeni hesaba yazılmaz
    const { settings } = await window.localApi('settings', { event_reminders: on && ok });
    state.settings = settings; render();
    if (on && ok) toast('Gök olaylarının sabahı hatırlatacağım ✺');
  });
  if (Notes) setTimeout(reschedule, 4000);

  window.AY_VIEWS = Object.assign(window.AY_VIEWS || {}, { events: renderEvents });
  if (typeof navItems !== 'undefined' && !navItems.some(x => x[0] === 'events')) {
    const i = navItems.findIndex(x => x[0] === 'lunar');
    navItems.splice(i + 1, 0, ['events', '✺', 'Gök olayları']);
  }
  window.AyEvents = { compute, dayDiff, stations, lonOf, reschedule };
})();
