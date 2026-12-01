/*
 * Ay Atlası — Ay Defteri: 29,5 günlük kişisel yolculuk.
 *
 * Her ay döngüsü (yeni aydan bir sonraki yeni aya) bir defter sayfasıdır:
 *   Yeni Ay      → niyet belirle
 *   İlk Dördün   → niyetin için küçük bir adım seç
 *   Dolunay      → fark ettiklerin ve bırakmak istediklerin
 *   Son Dördün   → döngüyü değerlendir
 * Döngü boyunca çekilen günün kartları ve notlar, okumalar sayfada toplanır; sonunda
 * bir "Ay Yolculuğu Özeti" çıkar. Evre zamanları Astronomy Engine ile gerçekten hesaplanır.
 *
 * Kayıtlar 'moon_cycle' türünde, kimliği moon-<yeni ay tarihi> olan tek bir öğede tutulur;
 * bu yüzden eşitleme ve yedekleme ile otomatik taşınır.
 * Yeni sayfa ('moonbook') app.js'teki AY_VIEWS kancasıyla eklenir; menüde ve
 * Günlük sekmesinde görünür.
 */
(() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DAY = 864e5;
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const nice = d => d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });
  const niceTime = d => d.toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

  // Sorular ChatGPT ile birlikte hazırlandı (fikirler/chatgpt-ikinci-tur.md).
  const PHASES = [
    { key: 'new', name: 'Yeni Ay', glyph: '●', title: 'Niyet', lead: 'Karanlık gökyüzü yeni bir tohum için toprak hazırlıyor.', qs: [
      ['niyet', 'Hayatımda neye alan açmak istiyorum?'],
      ['tohum', 'Hangi tohumu ekmeye hazırım?'],
      ['yaklasim', 'Bu döngü boyunca kendime nasıl yaklaşmak istiyorum?']] },
    { key: 'first', name: 'İlk Dördün', glyph: '◐', title: 'Adım', lead: 'Ay yarıya geldi; niyetin harekete geçmek istiyor.', qs: [
      ['adim', 'Niyetim için bugün atabileceğim en küçük adım ne?'],
      ['engel', 'Beni durduran şey ne?'],
      ['destek', 'Kendime nasıl destek olabilirim?']] },
    { key: 'full', name: 'Dolunay', glyph: '○', title: 'Farkındalık', lead: 'Her şey aydınlandı; görünmeyen görünür oldu.', qs: [
      ['fark', 'Bu döngüde benim için neler görünür hâle geldi?'],
      ['takdir', 'Neyi takdir etmek istiyorum?'],
      ['birak', 'Artık taşımak istemediğim ne var?']] },
    { key: 'last', name: 'Son Dördün', glyph: '◑', title: 'Hasat', lead: 'Ay küçülüyor; topladıklarına bakma zamanı.', qs: [
      ['ogrendim', 'Bu yolculuk bana ne öğretti?'],
      ['aliskanlik', 'Hangi alışkanlığı yanımda götürmek istiyorum?'],
      ['hazirlik', 'Bir sonraki döngüye nasıl hazırlanabilirim?']] }
  ];

  /* ---------- Döngü hesaplama ---------- */
  function cycleAt(date) {
    const A = window.Astronomy;
    let t = A.SearchMoonPhase(0, new Date(date.getTime() - 31 * DAY), 40);
    for (;;) {
      const n = A.SearchMoonPhase(0, new Date(t.date.getTime() + DAY), 40);
      if (n.date > date) { break; }
      t = n;
    }
    const start = t.date;
    const times = [start, A.SearchMoonPhase(90, start, 30).date, A.SearchMoonPhase(180, start, 30).date, A.SearchMoonPhase(270, start, 30).date];
    const end = A.SearchMoonPhase(0, new Date(start.getTime() + DAY), 40).date;
    let current = 0;
    times.forEach((tm, i) => { if (tm <= date) current = i; });
    return { id: `moon-${iso(start)}`, start, end, times, current, progress: Math.min(1, (date - start) / (end - start)) };
  }

  const entryFor = id => (typeof state !== 'undefined' ? state.items.find(x => x.id === id && !x.deleted) : null);

  /* ---------- Sayfa ---------- */
  let openPhase = null;      // kullanıcının açtığı evre (varsayılan: şu anki)
  let viewCycle = null;      // arşivden açılan eski döngü kimliği

  function renderMoonbook() {
    const now = new Date();
    const cur = cycleAt(now);
    const cycle = viewCycle ? (() => { const d = new Date(viewCycle.slice(5) + 'T12:00:00'); const c = cycleAt(new Date(d.getTime() + 2 * DAY)); c.current = 3; c.progress = 1; return c; })() : cur;
    const isPast = !!viewCycle;
    const entry = entryFor(cycle.id);
    const data = entry?.data || {};
    const active = openPhase ?? cycle.current;

    const markers = PHASES.map((p, i) => {
      const reached = i <= cycle.current;
      return `<button class="mb-marker ${i === active ? 'active' : ''} ${reached ? 'reached' : 'locked'}" data-mb-phase="${i}" ${reached ? '' : 'disabled'}>
<span class="mb-glyph">${p.glyph}</span><b>${p.name}</b><small>${nice(cycle.times[i])}</small>${Object.values(data[p.key] || {}).some(Boolean) ? '<span class="ay-seal mb-seal" aria-label="tamamlandı"></span>' : ''}</button>`;
    }).join('');

    const p = PHASES[active];
    const answers = data[p.key] || {};
    const phaseCard = `<div class="card pad mb-phase">
<div class="eyebrow">${p.name.toLocaleUpperCase('tr-TR')} · ${p.title.toLocaleUpperCase('tr-TR')}</div>
<h2 class="card-title">${p.glyph} ${p.title}</h2>
<p class="mb-lead"><em>${p.lead}</em> <span class="hint">${niceTime(cycle.times[active])}</span></p>
<form id="mbForm" data-mb-key="${p.key}">
${p.qs.map(([k, q]) => `<div class="form-field"><label for="mb-${k}">${e(q)}</label><textarea id="mb-${k}" name="${k}" rows="3" maxlength="1500">${e(answers[k] || '')}</textarea></div>`).join('')}
<button class="primary-btn" type="submit">▣ ${p.name} sayfasını kaydet</button>
</form></div>`;

    // Döngü içindeki günün kartları ve okumalar
    const inCycle = x => { const d = x.data?.date ? new Date(x.data.date + 'T12:00:00') : new Date(x.updated * 1000); return d >= cycle.start && d < cycle.end; };
    const dailies = live('daily_card').filter(inCycle).sort((a, b) => a.data.date.localeCompare(b.data.date));
    const readings = live('tarot_reading').filter(inCycle);
    const notes = dailies.filter(x => x.data.note).length;
    const intention = data.new?.niyet;
    const filled = PHASES.filter(ph => Object.values(data[ph.key] || {}).some(v => v)).length;

    const summary = `<div class="card pad mb-summary">
<div class="eyebrow">AYIN HASADI</div>${filled === 4 ? '<div class="mb-crest"><span class="ay-seal big"></span><b>Ay Mührü</b><small>Dört evrenin hepsini yazdın.</small></div>' : ''}
<h2 class="card-title">${isPast ? 'Tamamlanan döngü' : cycle.current === 3 ? 'Döngü kapanıyor' : 'Bu döngü şimdiye kadar'}</h2>
${intention ? `<p class="mb-intention">“${e(intention)}”</p>` : '<p class="hint">Henüz bir niyet yazılmadı. Yeni Ay sayfasından başlayabilirsin.</p>'}
<div class="mb-stats"><span><b>${filled}</b>/4 evre</span><span><b>${dailies.length}</b> günün kartı</span><span><b>${notes}</b> not</span><span><b>${readings.length}</b> okuma</span></div>
${dailies.length ? `<div class="mb-cards">${dailies.map(x => { const c = deck.find(y => y.id === x.data.card); return c ? `<button class="mb-card" data-open-card="${e(c.id)}" title="${e(nice(new Date(x.data.date + 'T12:00:00')))} · ${e(c.name)}"><img src="${e(c.image)}" alt="${e(c.name)}" loading="lazy"></button>` : ''; }).join('')}</div>` : ''}
${['full', 'last'].map(k => { const ph = PHASES.find(x => x.key === k); const v = data[k] || {}; const first = Object.values(v).find(Boolean); return first ? `<p><b>${ph.name}:</b> ${e(first)}</p>` : ''; }).join('')}
</div>`;

    // Arşiv
    const past = (typeof state !== 'undefined' ? state.items : []).filter(x => x.kind === 'moon_cycle' && !x.deleted && x.id !== cur.id).sort((a, b) => b.id.localeCompare(a.id));
    const archive = past.length || isPast ? `<div class="card pad mb-archive"><div class="eyebrow">GEÇMİŞ DÖNGÜLER</div>
<div class="atlas-filters">${isPast ? '<button class="soft-btn" data-mb-cycle="">← Bu döngüye dön</button>' : ''}${past.map(x => `<button class="soft-btn ${x.id === viewCycle ? 'active' : ''}" data-mb-cycle="${e(x.id)}">${e(nice(new Date(x.id.slice(5) + 'T12:00:00')))}${x.data?.new?.niyet ? ' · ' + e(x.data.new.niyet.slice(0, 24)) : ''}</button>`).join('')}</div></div>` : '';

    const days = Math.max(0, Math.ceil((cycle.end - now) / DAY));
    return `${header('29,5 GÜNLÜK YOLCULUK', 'Ay Defteri ☾', 'Ay değişirken, senin hikâyen de şekillenir. Evre zamanları gerçek gökyüzüne göre hesaplanır; kaçırdığın evreyi sonradan da yazabilirsin.')}
<div class="card pad mb-cycle">
<div class="mb-head"><div><div class="eyebrow">${isPast ? 'GEÇMİŞ DÖNGÜ' : 'ŞU ANKİ DÖNGÜ'}</div><h2>${nice(cycle.start)} – ${nice(cycle.end)}</h2>${isPast ? '' : `<p class="hint">Bir sonraki yeni aya ${days} gün</p>`}</div>
<div class="mb-moon" style="--p:${cycle.progress}"><span></span></div></div>
<div class="mb-track"><div class="mb-progress" style="width:${Math.round(cycle.progress * 100)}%"></div></div>
<div class="mb-markers">${markers}</div>
${isPast ? '' : '<label class="motion-setting mb-remind"><input id="mbRemind" type="checkbox" ' + (state.settings.moon_reminders ? 'checked' : '') + '> Ay evrelerinde bana hatırlat</label>'}
</div>
<div class="mb-grid">${phaseCard}${summary}</div>${archive}`;
  }

  /* ---------- Etkileşim ---------- */
  document.addEventListener('click', event => {
    const m = event.target.closest('[data-mb-phase]');
    if (m) { openPhase = Number(m.dataset.mbPhase); render(); return; }
    const c = event.target.closest('[data-mb-cycle]');
    if (c) { viewCycle = c.dataset.mbCycle || null; openPhase = null; render(); }
  });
  document.addEventListener('submit', async event => {
    if (event.target.id !== 'mbForm') return;
    event.preventDefault();
    const form = event.target, key = form.dataset.mbKey;
    const cycle = viewCycle ? { id: viewCycle } : cycleAt(new Date());
    const entry = entryFor(cycle.id);
    const values = Object.fromEntries(new FormData(form));
    Object.keys(values).forEach(k => { values[k] = String(values[k]).trim(); });
    const data = { ...(entry?.data || {}), cycle: cycle.id.slice(5), [key]: values };
    await save('moon_cycle', data, cycle.id);
    toast('Ay Defteri\'ne kaydedildi ☾');
  });

  /* ---------- Evre hatırlatmaları (yalnız uygulama) ---------- */
  const cap = window.Capacitor;
  const Notes = cap?.isNativePlatform?.() ? cap.registerPlugin('LocalNotifications') : null;
  async function scheduleMoon(on) {
    if (!Notes) return true;
    const ids = [2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008];
    try {
      await Notes.cancel({ notifications: ids.map(id => ({ id })) });
      if (!on) return true;
      let perm = await Notes.checkPermissions();
      if (perm.display !== 'granted') perm = await Notes.requestPermissions();
      if (perm.display !== 'granted') return false;
      const now = new Date(), list = [];
      let c = cycleAt(now);
      for (let k = 0; k < 2 && list.length < 8; k++) {
        c.times.forEach((t, i) => {
          if (t > now && list.length < 8) list.push({ id: ids[list.length], title: `${PHASES[i].glyph} ${PHASES[i].name}`, body: `Ay Defteri'nde ${PHASES[i].title.toLocaleLowerCase('tr-TR')} sayfan seni bekliyor.`, schedule: { at: new Date(Math.max(t.getTime(), now.getTime() + 60000)), allowWhileIdle: true } });
        });
        c = cycleAt(new Date(c.end.getTime() + DAY));
      }
      await Notes.schedule({ notifications: list });
      return true;
    } catch { return false; }
  }
  document.addEventListener('change', async event => {
    if (event.target.id !== 'mbRemind') return;
    const on = event.target.checked;
    const ok = await scheduleMoon(on);
    const { settings } = await window.localApi('settings', { moon_reminders: on && ok });
    state.settings = settings; render();
    if (on && ok) toast('Yeni ay, dördünler ve dolunayda hatırlatacağım ☾');
    if (on && !ok && Notes) toast('Bildirim izni verilmedi.');
  });
  if (Notes) setTimeout(() => { try { if (state.settings.moon_reminders) scheduleMoon(true); } catch {} }, 3000);

  /* ---------- Kayıt: menü, sekme, sayfa ---------- */
  window.AY_VIEWS = Object.assign(window.AY_VIEWS || {}, { moonbook: renderMoonbook });
  if (typeof navItems !== 'undefined' && !navItems.some(x => x[0] === 'moonbook')) {
    const i = navItems.findIndex(x => x[0] === 'readings');
    navItems.splice(i + 1, 0, ['moonbook', '☾', 'Ay Defteri']);
  }
  // Sayfadan çıkınca arşiv görünümünü sıfırla.
  if (typeof navigate === 'function') {
    const baseNav = navigate;
    navigate = function (view) { if (view !== 'moonbook') { viewCycle = null; openPhase = null; } return baseNav.apply(this, arguments); };
  }
  window.AyMoonbook = { cycleAt, PHASES };
})();
