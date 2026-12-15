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
 * Kayıtlar 'moon_cycle' türünde, kimliği moon-<yeni ayın UTC tarihi> olan tek bir öğede tutulur;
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
    // Kimlik, yeni ayın UTC tarihidir: her saat diliminde aynı döngü aynı kimliği alır.
    return { id: `moon-${start.toISOString().slice(0, 10)}`, start, end, times, current, progress: Math.min(1, (date - start) / (end - start)) };
  }

  // Eski sürüm kimliği yerel tarihten alıyordu; kimlikteki güne en yakın (±36 saat) yeni ay o döngüdür.
  const noon = id => { const t = Date.parse(String(id).slice(5) + 'T12:00:00Z'); return Number.isNaN(t) ? null : t; };
  function cycleOf(id) {
    const t = noon(id); if (t === null) return null;
    const m = window.Astronomy.SearchMoonPhase(0, new Date(t - 1.5 * DAY), 3);
    return cycleAt(new Date(m ? m.date.getTime() + 1000 : t + 2 * DAY));
  }
  // Bu döngünün kaydı: önce yeni kimlik, yoksa eski kimlikli olan. Kayıtlar yeniden adlandırılmaz.
  // Arşiv etiketi: döngünün yerel başlangıcı (kimlikteki gün UTC; Los Angeles'ta bir gün kayıyordu). Başlangıç anı saat diliminden bağımsız, önbellekte tutulur (Codex: her çizimde evre araması).
  const starts = new Map(), startOf = id => { if (!starts.has(id)) starts.set(id, cycleOf(id)?.start || new Date(String(id).slice(5) + 'T12:00:00')); return starts.get(id); };
  function entryOf(cycle) {
    const same = (typeof state !== 'undefined' ? state.items : []).filter(x => x.kind === 'moon_cycle' && !x.deleted && noon(x.id) !== null && Math.abs(noon(x.id) - cycle.start) <= 1.5 * DAY);
    return same.find(x => x.id === cycle.id) || same.sort((a, b) => a.id.localeCompare(b.id))[0] || null;
  }
  const entryFor = id => (typeof state !== 'undefined' ? state.items.find(x => x.id === id && !x.deleted) : null);

  // Kayıt bu döngüye mi ait? Anı biliniyorsa o an; yoksa yeni ayın günü yeni döngüden sayılır.
  function belongs(x, cycle) {
    const at = Number.isFinite(x.data?.at) ? x.data.at : x.data?.date ? null : x.updated * 1000;
    return at !== null ? at >= cycle.start.getTime() && at < cycle.end.getTime() : x.data.date >= iso(cycle.start) && x.data.date < iso(cycle.end);
  }

  /* ---------- Sayfa ---------- */
  let openPhase = null;      // kullanıcının açtığı evre (varsayılan: şu anki)
  let seenCycle = null;      // en son çizilen döngü; değişince açık evre sıfırlanır
  let viewCycle = null;      // arşivden açılan eski döngü kimliği

  function renderMoonbook() {
    const now = new Date();
    const cur = cycleAt(now);
    if (seenCycle !== cur.id) { if (seenCycle && !viewCycle) openPhase = null; seenCycle = cur.id; }
    const seen = viewCycle ? cycleOf(viewCycle) : null;
    if (!seen) viewCycle = null;
    // Arşivdeki döngü henüz başlamamışsa (cihaz saati geri alındı) tamamlanmış sayılmaz: evreleri kilitli kalır (Codex 12 Ara tur 11)
    const cycle = !seen ? cur : Math.abs(seen.start - cur.start) < DAY ? cur : Object.assign(seen, seen.start > now ? { current: -1, progress: 0 } : { current: 3, progress: 1 });
    const ahead = cycle !== cur && cycle.current < 0, isPast = cycle !== cur && !ahead, inArchive = !!viewCycle;
    const curEntry = entryOf(cur), curId = curEntry?.id || cur.id;
    const entry = inArchive ? entryFor(viewCycle) : curEntry;
    const entryId = inArchive ? viewCycle : curId;
    // Aynı döngünün eski kimlikli kaydı (eski sürümün yedeği) varsa boş evreler ondan gösterilir; döngü ikiye bölünmüş görünmez (Codex b17)
    const twins = inArchive ? [] : (typeof state !== 'undefined' ? state.items : []).filter(x => x.kind === 'moon_cycle' && !x.deleted && x !== entry && noon(x.id) !== null && Math.abs(noon(x.id) - cur.start) <= 1.5 * DAY);
    const filledIn = (d, k) => Object.values(d?.[k] || {}).some(v => String(v ?? '').trim());
    const data = twins.length ? Object.fromEntries([...Object.entries(entry?.data || {}), ...PHASES.filter(ph => !filledIn(entry?.data, ph.key)).map(ph => [ph.key, twins.map(x => x.data).find(d => filledIn(d, ph.key))?.[ph.key]]).filter(([, v]) => v)]) : entry?.data || {};
    const active = openPhase !== null && openPhase <= cycle.current ? openPhase : Math.max(0, cycle.current);
    { const t = [...cur.times, cur.end].map(Number).find(x => x > now); if (t) window.AyLive?.(t); } // sıradaki evre başlayınca sayfa açılır (canlı ekran)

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
${ahead ? '<p class="hint">Bu döngü henüz başlamadı; sayfalarını evre zamanı gelince yazabilirsin.</p>' : `<form id="mbForm" data-mb-key="${p.key}" data-mb-id="${e(entryId)}">
${p.qs.map(([k, q]) => `<div class="form-field"><label for="mb-${k}">${e(q)}</label><textarea id="mb-${k}" name="${k}" rows="3" maxlength="1500">${e(answers[k] || '')}</textarea></div>`).join('')}
<button class="primary-btn" type="submit">▣ ${p.name} sayfasını kaydet</button>
</form>`}</div>`;

    // Döngü içindeki günün kartları ve okumalar
    const inCycle = x => belongs(x, cycle);
    const dailies = live('daily_card').filter(inCycle).sort((a, b) => a.data.date.localeCompare(b.data.date));
    const readings = live('tarot_reading').filter(inCycle);
    const notes = dailies.filter(x => x.data.note).length;
    const intention = data.new?.niyet;
    const filled = PHASES.filter(ph => Object.values(data[ph.key] || {}).some(v => v)).length;

    const summary = `<div class="card pad mb-summary">
<div class="eyebrow">AYIN HASADI</div>${filled === 4 ? '<div class="mb-crest"><span class="ay-seal big"></span><b>Ay Mührü</b><small>Dört evrenin hepsini yazdın.</small></div>' : ''}
<h2 class="card-title">${isPast ? 'Tamamlanan döngü' : ahead ? 'Henüz başlamamış döngü' : cycle.current === 3 ? 'Döngü kapanıyor' : 'Bu döngü şimdiye kadar'}</h2>
${intention ? `<p class="mb-intention">“${e(intention)}”</p>` : '<p class="hint">Henüz bir niyet yazılmadı. Yeni Ay sayfasından başlayabilirsin.</p>'}
<div class="mb-stats"><span><b>${filled}</b>/4 evre</span><span><b>${dailies.length}</b> günün kartı</span><span><b>${notes}</b> not</span><span><b>${readings.length}</b> okuma</span></div>
${dailies.length ? `<div class="mb-cards">${dailies.map(x => { const c = deck.find(y => y.id === x.data.card); return c ? `<button class="mb-card" data-open-card="${e(c.id)}" title="${e(nice(new Date(x.data.date + 'T12:00:00')))} · ${e(c.name)}"><img src="${e(c.image)}" alt="${e(c.name)}" loading="lazy"></button>` : ''; }).join('')}</div>` : ''}
${['full', 'last'].map(k => { const ph = PHASES.find(x => x.key === k); const v = data[k] || {}; const first = Object.values(v).find(Boolean); return first ? `<p><b>${ph.name}:</b> ${e(first)}</p>` : ''; }).join('')}
</div>`;

    // Arşiv
    // Yazısı kalmamış döngü (tek yanıtı temizlenip kaydedilen) arşivde boş düğme olarak durmaz (Codex 12 Ara tur 19)
    const written = x => PHASES.some(p => Object.values(x.data?.[p.key] || {}).some(v => String(v ?? '').trim()));
    const past = (typeof state !== 'undefined' ? state.items : []).filter(x => x.kind === 'moon_cycle' && !x.deleted && x.id !== curId && noon(x.id) !== null && Math.abs(noon(x.id) - cur.start) > 1.5 * DAY && written(x)).sort((a, b) => b.id.localeCompare(a.id)); // açık döngü boşaltılınca da düğmesi kalkar; "Bu döngüye dön" görünür kalır (tur 20)
    const archive = past.length || inArchive ? `<div class="card pad mb-archive"><div class="eyebrow">GEÇMİŞ DÖNGÜLER</div>
<div class="atlas-filters">${inArchive ? '<button class="soft-btn" data-mb-cycle="">← Bu döngüye dön</button>' : ''}${past.map(x => `<button class="soft-btn ${x.id === viewCycle ? 'active' : ''}" data-mb-cycle="${e(x.id)}">${e(nice(startOf(x.id)))}${x.data?.new?.niyet ? ' · ' + e(String(x.data.new.niyet).slice(0, 24)) : ''}</button>`).join('')}</div></div>` : '';

    const days = Math.max(0, Math.round((new Date(cycle.end).setHours(0, 0, 0, 0) - new Date(now).setHours(0, 0, 0, 0)) / DAY));
    return `${header('29,5 GÜNLÜK YOLCULUK', 'Ay Defteri ☾', 'Ay değişirken, senin hikâyen de şekillenir. Evre zamanları gerçek gökyüzüne göre hesaplanır; kaçırdığın evreyi sonradan da yazabilirsin.')}
<div class="card pad mb-cycle">
<div class="mb-head"><div><div class="eyebrow">${isPast ? 'GEÇMİŞ DÖNGÜ' : ahead ? 'GELECEK DÖNGÜ' : 'ŞU ANKİ DÖNGÜ'}</div><h2>${nice(cycle.start)} – ${nice(cycle.end)}</h2>${isPast || ahead ? '' : `<p class="hint">Bir sonraki yeni aya ${days} gün</p>`}</div>
<div class="mb-moon" style="--p:${cycle.progress}"><span></span></div></div>
<div class="mb-track"><div class="mb-progress" style="width:${Math.round(cycle.progress * 100)}%"></div></div>
<div class="mb-markers">${markers}</div>
${isPast || ahead || !window.Capacitor?.isNativePlatform?.() ? '' : '<label class="motion-setting mb-remind"><input id="mbRemind" type="checkbox" ' + (state.settings.moon_reminders ? 'checked' : '') + '> Ay evrelerinde bana hatırlat</label>'}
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
    // Kimlik formun çizildiği andaki döngüdendir; yazarken yeni ay geçse de yanlış sayfaya gitmez.
    const id = form.dataset.mbId;
    // O evre kendi döngüsünde başlamış olmalı (ekran eski kalmış olabilir).
    const own = cycleOf(id), phase = PHASES.findIndex(p => p.key === key);
    if (phase < 0 || (own && own.times[phase] > new Date())) { toast('Bu evre henüz başlamadı.'); render(); return; }
    const entry = entryFor(id);
    const values = Object.fromEntries(new FormData(form));
    Object.keys(values).forEach(k => { values[k] = String(values[k]).trim(); });
    // Aynı döngünün eski kimlikli kaydı (eski sürümün yedeği) bu kayda katılır ve kaldırılır: silinen not geri gelmez, arşivde döngü ikiye bölünmez (Codex b18)
    const twins = (typeof state !== 'undefined' ? state.items : []).filter(x => x.kind === 'moon_cycle' && !x.deleted && x.id !== id && noon(x.id) !== null && Math.abs(noon(x.id) - noon(id)) <= 1.5 * DAY);
    const filledIn = (d, k) => Object.values(d?.[k] || {}).some(v => String(v ?? '').trim());
    const extra = Object.fromEntries(PHASES.filter(ph => ph.key !== key && !filledIn(entry?.data, ph.key)).map(ph => [ph.key, twins.map(x => x.data).find(d => filledIn(d, ph.key))?.[ph.key]]).filter(([, v]) => v));
    const data = { ...(entry?.data || {}), ...extra, cycle: id.slice(5), [key]: values };
    try { await save('moon_cycle', data, id); for (const x of twins) await remove(x.id); } catch (error) { window.AyRescue?.(form, error); return; }
    toast('Ay Defteri\'ne kaydedildi ☾');
  });

  /* ---------- Evre hatırlatmaları (yalnız uygulama; web'de kutu gösterilmez, Zaman Atlası gibi — GPT: web'de boşuna "hatırlatacağım" diyordu) ---------- */
  const cap = window.Capacitor;
  const Notes = cap?.isNativePlatform?.() ? cap.registerPlugin('LocalNotifications') : null;
  const scheduleMoon = on => Notes ? window.ayNoteQueue(ok => planMoon(on, ok)) : Promise.resolve(true);
  // Ayar, sırası gelince etkin kutudan okunur.
  const reschedule = async () => { if (Notes) try { await window.ayNoteQueue(async ok => { const { settings } = await window.localApi('settings'); if (ok()) await planMoon(!!settings.moon_reminders, ok); }); } catch {} };
  async function planMoon(on, ok) {
    const ids = [2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008];
    try {
      await Notes.cancel({ notifications: ids.map(id => ({ id })) });
      if (!on) return true;
      let perm = await Notes.checkPermissions();
      if (perm.display !== 'granted') perm = await Notes.requestPermissions();
      if (perm.display !== 'granted' || !ok()) return false;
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
    const on = event.target.checked, owner = window.ayStorageUser(), was = !!state.settings.moon_reminders;
    const ok = await scheduleMoon(on);
    if (window.ayStorageUser() !== owner) return; // beklerken hesap değişti: ayar yeni hesaba yazılmaz
    // Kapatırken bildirimler kaldırılamadıysa tercih açık kalır: "kapalı" görünüp bildirim gelmesin (Codex 11 Ara tur 5)
    if (!on && !ok) { event.target.checked = was; toast('Bildirimler kaldırılamadı; hatırlatma açık kaldı.'); return; }
    let settings;
    try { ({ settings } = await window.localApi('settings', { moon_reminders: on && ok })); }
    catch (error) { // ayar yazılamadıysa bildirim planı da kayıtlı tercihe döner; kutu eski hâline (Codex 11 Ara tur 3–4)
      if (was !== (on && ok)) await scheduleMoon(was).catch(() => {});
      event.target.checked = was; toast(error?.message || 'Ayar kaydedilemedi.'); return;
    }
    state.settings = settings; render();
    if (on && ok) toast('Yeni ay, dördünler ve dolunayda hatırlatacağım ☾');
    if (on && !ok && Notes) toast('Bildirim izni verilmedi.');
  });
  if (Notes) setTimeout(reschedule, 3000);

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
  window.AY_PLACE = Object.assign(window.AY_PLACE || {}, { moonbook: {
    get: () => ({ c: viewCycle, p: openPhase }),
    set: v => { viewCycle = typeof v?.c === 'string' ? v.c : null; openPhase = PHASES[v?.p] ? v.p : null; },
    el: () => document.querySelector('.mb-phase')
  } });
  // Aramadan: kaydın döngüsünü, sözcüğün geçtiği evre açık olarak göster.
  function openEntry(id, has) {
    const x = entryFor(id), p = PHASES.findIndex(ph => has?.(Object.values(x?.data?.[ph.key] || {}).join(' ')));
    window.AyGo('moonbook', { c: entryOf(cycleAt(new Date()))?.id === id ? null : id, p: p < 0 ? null : p });
  }
  const show = (id, p) => window.AyGo('moonbook', { c: entryOf(cycleAt(new Date()))?.id === id ? null : id, p: PHASES[p] ? p : null });
  window.AyMoonbook = { cycleAt, cycleOf, PHASES, belongs, reschedule, open: openEntry, show };
})();
