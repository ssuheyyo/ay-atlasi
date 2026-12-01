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

  let cache = null;
  function compute() {
    const key = today();
    if (cache?.key === key) return cache.list;
    const A = window.Astronomy, start = new Date(), end = new Date(start.getTime() + 365 * DAY), list = [];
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
    // Mevsimler
    try {
      for (const y of [start.getFullYear(), start.getFullYear() + 1]) {
        const s = A.Seasons(y);
        [[s.mar_equinox, 'İlkbahar ekinoksu', 'Gece ile gündüz eşitleniyor; Güneş Koç burcuna geçiyor. Astrolojik yılın başlangıcı.'],
         [s.jun_solstice, 'Yaz gündönümü', 'Yılın en uzun günü; Güneş Yengeç burcuna geçiyor.'],
         [s.sep_equinox, 'Sonbahar ekinoksu', 'Gece ile gündüz yeniden eşit; Güneş Terazi burcuna geçiyor. Denge zamanı.'],
         [s.dec_solstice, 'Kış gündönümü', 'Yılın en uzun gecesi; Güneş Oğlak burcuna geçiyor. Işık yeniden büyümeye başlıyor.']]
          .forEach(([t, title, text]) => { if (window.AyZodiac?.sidereal()) text = text.replace(/;? ?Güneş \S+ burcuna geçiyor\.?/, '.').replace('..', '.'); if (t.date >= start && t.date < end) list.push({ type: 'season', date: t.date, sign: sunSign(t.date), title, text }); });
      }
    } catch (_) {}
    // Retrolar ve burç geçişleri (günlük tarama)
    const bodies = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
    const prev = {}, prevSign = {};
    for (let d = 0; d <= 366; d++) {
      const date = new Date(start.getTime() + d * DAY);
      for (const b of [...bodies, 'Sun']) {
        const lon = astronomyPosition(b, date);
        if (b !== 'Sun' && prev[b] !== undefined) {
          const sp = ((lon - prev[b].lon + 540) % 360) - 180;
          if (prev[b].sp !== undefined && Math.sign(sp) !== Math.sign(prev[b].sp) && d > 1) {
            const retro = sp < 0;
            list.push({ type: retro ? 'retro' : 'direct', date, sign: signIndex(lon), body: b,
              title: `${PN[b]} ${retro ? 'retroya başlıyor' : 'ileri dönüyor'} · ${signs[signIndex(lon)][0]}`,
              text: retro ? `${PN[b]} geri hareket ediyor gibi görünüyor: ${RETRO_TXT[b]}` : `${PN[b]} yeniden ileri gidiyor; geri dönüş döneminde düşündüklerin artık harekete geçebilir.` });
          }
          prev[b] = { lon, sp };
        } else prev[b] = { lon };
        if (['Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'].includes(b)) {
          const si = signIndex(lon);
          if (prevSign[b] !== undefined && si !== prevSign[b] && !(b === 'Sun' && [0, 3, 6, 9].includes(si)))
            list.push({ type: 'ingress', date, sign: si, body: b, title: `${PN[b]} ${DAT[si]} geçiyor`, text: `${PN[b]} ${LOC()[si]}: ${signs[si][4]} temaları ${b === 'Sun' ? 'önümüzdeki bir ay boyunca' : ['Mercury', 'Venus'].includes(b) ? 'birkaç hafta boyunca' : b === 'Mars' ? 'yaklaşık bir buçuk ay' : 'uzun bir süre'} öne çıkıyor.` });
          prevSign[b] = si;
        }
      }
    }
    list.sort((a, b) => a.date - b.date);
    cache = { key, list };
    return list;
  }

  function houseOf(si) {
    try { const p = profileItem(); if (!p) return null; const ch = buildChart(p.data); return (si - ch.first + 12) % 12; } catch { return null; }
  }

  let filter = 'all';
  function renderEvents() {
    let list;
    try { list = compute(); } catch (err) { return `${header('GÖKYÜZÜ TAKVİMİ', 'Gök olayları ✺', '')}${empty('Gök olayları hesaplanamadı.')}`; }
    const shown = list.filter(x => filter === 'all' || (filter === 'moon' && ['new', 'full'].includes(x.type)) || (filter === 'eclipse' && ['lunar', 'solar'].includes(x.type)) || (filter === 'retro' && ['retro', 'direct'].includes(x.type)) || (filter === 'season' && ['season', 'ingress'].includes(x.type)));
    const hasProfile = !!(typeof profileItem === 'function' && profileItem());
    let lastMonth = '';
    const rows = shown.map(x => {
      const mo = x.date.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });
      const head = mo !== lastMonth ? `<h3 class="ev-month">${e(mo)}</h3>` : ''; lastMonth = mo;
      const t = TYPES[x.type], h = houseOf(x.sign);
      const days = Math.round((x.date - new Date()) / DAY);
      return `${head}<div class="ev-item" style="--ec:${t[2]}"><div class="ev-date"><b>${x.date.getDate()}</b><small>${e(x.date.toLocaleDateString('tr-TR', { weekday: 'short' }))}</small></div>
<div class="ev-glyph">${t[0]}</div><div class="ev-text"><b>${e(x.title)}</b><p>${e(x.text)}</p>${h !== null ? `<p class="ev-house">Haritanda ${h + 1}. ev · ${e(houseTopics[h])}</p>` : ''}<small>${days <= 0 ? 'Bugün' : days === 1 ? 'Yarın' : `${days} gün sonra`} · ${e(x.date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }))}</small></div></div>`;
    }).join('');
    const F = [['all', 'Tümü'], ['moon', 'Yeni ay & dolunay'], ['eclipse', 'Tutulmalar'], ['retro', 'Retrolar'], ['season', 'Mevsim & geçişler']];
    const native = !!window.Capacitor?.isNativePlatform?.();
    return `${header('GÖKYÜZÜ TAKVİMİ', 'Gök olayları ✺', 'Önümüzdeki 12 ayın gerçek gök olayları: dolunaylar, tutulmalar, retrolar ve mevsimler. Hepsi bu cihazda hesaplanır.')}
<div class="card pad ev-tools"><div class="atlas-filters">${F.map(([k, l]) => `<button class="mini-btn ${filter === k ? 'active' : ''}" data-ev-filter="${k}">${l}</button>`).join('')}</div>
${hasProfile ? '' : '<p class="hint">Doğum haritanı eklersen her olayın haritanda hangi eve düştüğünü de görürsün. <button class="link-btn" data-nav="natal">Doğum haritası ↗</button></p>'}
${native ? `<label class="motion-setting"><input id="evRemind" type="checkbox" ${state.settings.event_reminders ? 'checked' : ''}> Gök olaylarının sabahı bana hatırlat</label>` : ''}</div>
<div class="card pad ev-list">${rows || empty('Bu filtrede olay yok.')}</div>`;
  }

  document.addEventListener('click', ev => {
    const f = ev.target.closest('[data-ev-filter]');
    if (f) { filter = f.dataset.evFilter; render(); }
  });

  // Bildirimler (yalnız uygulama)
  const Notes = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.registerPlugin('LocalNotifications') : null;
  async function scheduleEvents(on) {
    if (!Notes) return true;
    const ids = Array.from({ length: 12 }, (_, i) => 3001 + i);
    try {
      await Notes.cancel({ notifications: ids.map(id => ({ id })) });
      if (!on) return true;
      let perm = await Notes.checkPermissions();
      if (perm.display !== 'granted') perm = await Notes.requestPermissions();
      if (perm.display !== 'granted') return false;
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
    const on = ev.target.checked, ok = await scheduleEvents(on);
    const { settings } = await window.localApi('settings', { event_reminders: on && ok });
    state.settings = settings; render();
    if (on && ok) toast('Gök olaylarının sabahı hatırlatacağım ✺');
  });
  if (Notes) setTimeout(() => { try { if (state.settings.event_reminders) scheduleEvents(true); } catch {} }, 4000);

  window.AY_VIEWS = Object.assign(window.AY_VIEWS || {}, { events: renderEvents });
  if (typeof navItems !== 'undefined' && !navItems.some(x => x[0] === 'events')) {
    const i = navItems.findIndex(x => x[0] === 'lunar');
    navItems.splice(i + 1, 0, ['events', '✺', 'Gök olayları']);
  }
  window.AyEvents = { compute };
})();
