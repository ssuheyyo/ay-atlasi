/*
 * Ay Atlası — Kendime Mektup ve haftalık özet (ChatGPT listesi J01, J03).
 *   • Bugün yaz, gelecekte seçtiğin tarihte aç: mektup o güne kadar altın mühürle kapalı kalır.
 *     Uygulamada açılış günü sabahı bildirim gelir. 'future_letter' kaydı olarak eşitlenir.
 *     Yazarken o günün Ay evresi ve (varsa) günün kartı mektuba "zaman damgası" olarak eklenir.
 *   • Takvimim sayfasının başında son 7 günün özeti: ruh hâlleri, kartlar, notlar, okumalar.
 */
(() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DAY = 864e5;
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const nice = s => new Date(s + 'T12:00:00Z').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }); // yerel öğlen bazı saat dilimlerinde yoktur (Samoa 30.12.2011): tarih kaymasın
  const letters = () => (typeof state !== 'undefined' ? state.items.filter(x => x.kind === 'future_letter' && !x.deleted && /^\d{4}-\d{2}-\d{2}$/.test(x.data?.openOn)) : []).sort((a, b) => a.data.openOn.localeCompare(b.data.openOn));
  // Sayılar takvim ayı: 31 Ocak'tan "1 ay" 28 Şubat'tır (eskiden 30 gün eklenip 2 Mart çıkıyordu; dot). Ayın son günü yoksa son günü alınır.
  const PRESETS = [['1 ay', 1], ['3 ay', 3], ['6 ay', 6], ['1 yıl', 12], ['Doğum günüm', 'bday'], ['Yeni yılda', 'ny']];
  const dayPlus = n => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
  const monthsPlus = n => { const d = new Date(), y = d.getFullYear(), m = d.getMonth() + n, last = new Date(y, m + 1, 0).getDate(); return iso(new Date(y, m, Math.min(d.getDate(), last))); };
  let writing = false, reading = null;

  const bday = () => profileItem?.()?.data?.date;
  function presetDate(v) {
    const now = new Date();
    if (v === 'ny') return `${now.getFullYear() + 1}-01-01`;
    if (v === 'bday') { const b = bday(); if (!b) return null; const [, m, d] = b.split('-'); let y = now.getFullYear(); const at = () => m === '02' && d === '29' && new Date(y, 1, 29).getMonth() !== 1 ? `${y}-02-28` : `${y}-${m}-${d}`; if (at() <= today()) y++; return at(); }
    return monthsPlus(v);
  }

  const Notes = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.registerPlugin('LocalNotifications') : null;
  // Kuyruk her seferinde etkin kutunun mühürlü mektuplarından baştan kurulur: bildirim numarası sıradan
  // gelir, iki mektup aynı numarayı alamaz. İzin yalnız mektup mühürlenince sorulur.
  async function reconcile(ask = false) {
    if (!Notes) return true;
    let fine = false; // kuyruk kurulamadıysa (ör. schedule bir kez hata verdi) sonraki dönüşte yeniden denenir (Codex 12 Ara tur 8)
    try {
      await window.ayNoteQueue(async ok => {
        const items = (await window.localApi('items')).items, { notifications } = await Notes.getPending();
        const old = notifications.filter(n => n.id >= 4000 && n.id < 4900);
        if (old.length) await Notes.cancel({ notifications: old.map(n => ({ id: n.id })) });
        const list = items.filter(x => x.kind === 'future_letter' && /^\d{4}-\d{2}-\d{2}$/.test(x.data?.openOn)).map(x => ({ x, at: new Date(x.data.openOn + 'T09:00:00') })).filter(y => y.at > new Date()).sort((a, b) => a.at - b.at).slice(0, 900);
        if (!list.length || !ok()) { fine = true; return; }
        let perm = await Notes.checkPermissions(); if (perm.display !== 'granted' && ask) perm = await Notes.requestPermissions();
        if (!ok()) { fine = true; return; }
        if (perm.display !== 'granted') return; // izin yok: kurulmuş sayılmaz; izin sonradan verilirse uygulamaya dönünce kurulur (Codex 12 Ara tur 10)
        await Notes.schedule({ notifications: list.map(({ x, at }, i) => ({ id: 4000 + i, title: '✉ Geçmişten bir mektup', body: `${nice(x.data.written)} tarihinde kendine yazdığın mektup bugün açılabilir.`, schedule: { at, allowWhileIdle: true } })) }); fine = true;
      });
    } catch (_) {}
    if (!fine && planned !== null) planned = ''; // hangi yoldan çağrılmış olursa olsun (mühürleme, eşitleme), başarısız kurulum sonraki dönüşte yeniden denenir (Codex 12 Ara tur 9)
    return fine;
  }
  window.AyLetters = { reconcile };
  // Mektup eklenince, silinince ya da eşitlemeyle/yedekle değişince kuyruk yenilenir.
  let planned = null;
  // Saat dilimi de anahtarda: bildirim yerel 09.00'a kurulur, dilim değişince yeniden kurulur (Codex tur 3: İstanbul'da kurulan alarm Los Angeles'ta bir gün önce 22.00'de çalıyordu).
  const zone = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone + new Date().getTimezoneOffset(); } catch (_) { return ''; } };
  const check = () => { if (!Notes || planned === null) return; const now = window.ayStorageUser() + '|' + zone() + '|' + letters().map(x => x.id + x.data.openOn).sort().join(); if (now !== planned) { planned = now; Promise.resolve(reconcile()).then(ok => { if (!ok && planned === now) planned = ''; }); } };
  if (Notes) { document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); }); window.addEventListener('focus', check); }
  if (Notes) setTimeout(() => { planned = ''; check(); }, 3500);

  function renderFutureLetter() {
    const list = letters(), td = today();
    // Bir kez açılmış mektup (opened) saat dilimi değişince yeniden mühürlenmez (Codex 12 Ara tur 18)
    const isReady = x => !!x.data.opened || x.data.openOn <= td, ready = list.filter(isReady), sealed = list.filter(x => !isReady(x));
    const r = reading && ready.find(x => x.id === reading); // mühürlü mektup hiçbir yoldan açılmaz
    return `${header('ZAMANDA BİR MEKTUP', 'Kendime Mektup ✉', 'Bugünkü sana, gelecekteki sana bir mektup yaz. Seçtiğin gün gelene kadar mühürlü kalır.')}
${r ? `<div class="card pad letter-card fl-read"><div class="eyebrow">${e(nice(r.data.written))} TARİHİNDEN · ${e(r.data.stamp || '')}</div><h2 class="card-title">${e(r.data.title || 'Kendime')}</h2><div class="fl-body">${e(r.data.body).replace(/\n/g, '<br>')}</div><p class="letter-sign">Geçmişteki sen ☾</p><div class="ob-choice"><button class="soft-btn" data-fl-close>Kapat</button><button class="link-btn" data-fl-del="${e(r.id)}">Mektubu sil</button></div></div>` : ''}
${writing ? `<div class="card pad fl-write letter-card"><form id="flForm"><input type="hidden" name="draftId" value="${e(window.ayUuid())}"><div class="form-field"><label for="flTitle">Başlık</label><input name="title" id="flTitle" maxlength="60" placeholder="Örn. Bir yıl sonraki bana"></div>
<div class="form-field"><label for="flBody">Mektubun</label><textarea name="body" id="flBody" rows="9" maxlength="5000" required placeholder="Sevgili gelecekteki ben,&#10;&#10;Bugün..."></textarea></div>
<div class="form-field"><label id="flWhen">Ne zaman açılsın?</label><div class="atlas-filters" role="group" aria-labelledby="flWhen">${PRESETS.map(([l, v]) => `<button type="button" class="mini-btn" data-fl-preset="${v}"${v === 'bday' && !bday() ? ' disabled' : ''}>${l}</button>`).join('')}</div>${bday() ? '' : '<p class="hint">“Doğum günüm” için önce <button type="button" class="link-btn" data-nav="natal">doğum haritanı ekle ↗</button></p>'}<input name="openOn" id="flDate" type="date" min="${dayPlus(1)}" aria-label="Açılış tarihi" value="${presetDate(3)}" required></div>
<p class="hint">Mektup yalnızca sana açıktır. Seçtiğin güne kadar içeriği görünmez; o gün Ay Atlası'nı açınca burada açılır${Notes ? '. Bildirimlere izin verdiysen o sabah hatırlatırım; bildirim gelmese de mektup yerinde bekler' : ''}.</p>
<div class="ob-choice"><button class="primary-btn" type="submit">✉ Mühürle</button><button class="soft-btn" type="button" data-fl-cancel>Vazgeç</button></div></form></div>` : `<div class="card pad"><button class="primary-btn" data-fl-new>✎ Yeni mektup yaz</button></div>`}
${ready.length ? `<div class="card pad"><h2 class="card-title">✉ Açılmaya hazır</h2><div class="fl-grid">${ready.map(x => `<button class="fl-env open" data-fl-open="${e(x.id)}"><span class="ay-seal"></span><b>${e(x.data.title || 'Kendime')}</b><small>${e(nice(x.data.written))} → bugün açılabilir</small></button>`).join('')}</div></div>` : ''}
<div class="card pad"><h2 class="card-title">⧗ Mühürlü mektuplar</h2>${sealed.length ? `<div class="fl-grid">${sealed.map(x => { const d = Math.round((Date.parse(x.data.openOn + 'T00:00:00Z') - Date.parse(td + 'T00:00:00Z')) / DAY); /* takvim günü: yaz saati değişen gün 23/25 saattir (GPT: 1 Kasım New York'ta "2 gün") */ return `<div class="fl-env"><span class="ay-seal"></span><b>${e(x.data.title || 'Kendime')}</b><small>${e(nice(x.data.openOn))} · ${d} gün kaldı</small><button class="link-btn" data-fl-del="${e(x.id)}">Sil</button></div>`; }).join('')}</div>` : '<p class="hint">Henüz mühürlü bir mektubun yok.</p>'}</div>`;
  }

  // "Açıldı" işareti yazılamasa da mektup okunur.
  // Karar depodaki güncel mektuba göre verilir: ekran bayatken (başka sekmede açılış günü/metin değişti) eski hâl geri yazılmaz,
  // günü henüz gelmemiş mektup açılmaz (Codex 12 Ara tur 14). Dönüş: mektup açılabilir mi.
  async function opened(id) {
    let it = letters().find(x => x.id === id);
    try { const got = (await window.localApi('items')).items.find(x => x.id === id && !x.deleted) || null; const i = state.items.findIndex(x => x.id === id); if (got) { if (i < 0) state.items.push(got); else state.items[i] = got; } else if (i >= 0) state.items.splice(i, 1); it = got; } catch (_) {}
    if (!it || (!it.data.opened && it.data.openOn > today())) return false;
    // Açılış işareti ancak kayıt okunduğu hâldeyse yazılır (was): okuma ile yazma arasında başka sekme/eşitleme mektubu
    // değiştirdiyse eski metin geri yazılmaz, zarf güncel hâliyle yeniden değerlendirilir (Codex 12 Ara tur 15)
    if (!it.data.opened) try {
      const { item } = await window.localApi('item', { kind: 'future_letter', id: it.id, data: { ...it.data, opened: today() }, was: it.updated || 1e-9 });
      const i = state.items.findIndex(x => x.id === item.id); if (i < 0) state.items.push(item); else state.items[i] = item;
    } catch (error) { if (error?.stale || error?.gone) { const n = state.items.findIndex(x => x.id === id); if (n >= 0) state.items.splice(n, 1); try { const got = (await window.localApi('items')).items.find(x => x.id === id && !x.deleted); if (got) state.items.push(got); } catch (_) {} return false; } }
    return true;
  }
  // Aramadan: günü gelmişse aç; gelmemişse yalnız zarfını göster.
  window.AyLetters.open = async id => {
    const ready = await opened(id);
    window.AyGo('futureletter', { r: ready ? id : null, id });
  };
  window.AY_PLACE = Object.assign(window.AY_PLACE || {}, { futureletter: {
    get: () => ({ r: reading }), set: v => { reading = v?.r || null; },
    el: v => (v.r ? document.querySelector('.fl-read') : [...document.querySelectorAll('.fl-env [data-fl-del]')].find(b => b.dataset.flDel === v.id)?.closest('.fl-env'))
  } });
  document.addEventListener('click', async ev => {
    if (ev.target.closest('[data-fl-new]')) { writing = true; reading = null; render(); return; }
    if (ev.target.closest('[data-fl-cancel]')) { writing = false; render(); return; }
    if (ev.target.closest('[data-fl-close]')) { reading = null; render(); return; }
    const pr = ev.target.closest('[data-fl-preset]'); if (pr) { const v = pr.dataset.flPreset; const val = presetDate(isNaN(+v) ? v : +v); if (!val) return; document.getElementById('flDate').value = val; if (v === 'bday' && val.endsWith('-02-28') && bday().endsWith('-02-29')) toast('O yıl 29 Şubat yok; 28 Şubat seçildi.'); return; }
    const op = ev.target.closest('[data-fl-open]'); if (op) { const ok = await opened(op.dataset.flOpen); reading = ok ? op.dataset.flOpen : null; render(); if (ok) window.scrollTo({ top: 0, behavior: 'smooth' }); else toast('Bu mektup başka bir yerde değişmiş; güncel hâli gösteriliyor.'); return; }
    const del = ev.target.closest('[data-fl-del]'); if (del && confirm('Bu mektup kalıcı olarak silinsin mi?')) { reading = null; await remove(del.dataset.flDel); reconcile(); }
  });
  document.addEventListener('submit', async ev => {
    if (ev.target.id !== 'flForm') return;
    ev.preventDefault();
    if (ev.target._busy) return; // kayıt sürerken ikinci gönderim (hızlı çift dokunuş) yok sayılır: çift kayıt oluşmasın (tur 7)
    const form0 = ev.target; form0._busy = true;
    try {
      const v = Object.fromEntries(new FormData(ev.target));
      if (!v.body.trim() || v.openOn <= today()) { toast('Gelecekte bir tarih seç ve mektubunu yaz.'); return; }
      let stamp = ''; try { const ph = moonPhase(skyAt(new Date())); stamp = ph.name; const d = live('daily_card').find(x => x.data.date === today()); if (d) stamp += ' · ' + deck.find(c => c.id === d.data.card)?.name; } catch (_) {}
      let id = v.draftId || undefined; if (id && (await window.ayDraftTwin(id, d => d.title === v.title.trim() && d.body === v.body.trim() && d.openOn === v.openOn)).fresh) id = undefined;
      try { await save('future_letter', { title: v.title.trim(), body: v.body.trim(), openOn: v.openOn, written: today(), stamp }, id); } catch (error) { window.AyRescue?.(ev.target, error); return; } // draftId: iki sekmede aynı taslak tek mektup (beta 15 Ara)
      reconcile(true);
      writing = false; render();
      toast(`Mektubun ${nice(v.openOn)} tarihine kadar mühürlendi ✉`);
    } finally { form0._busy = false; }
  });

  // Takvimim: son 7 günün özeti
  function weekly() {
    const keys = Array.from({ length: 7 }, (_, i) => dayPlus(-i));
    const items = state.items.filter(x => !x.deleted && keys.includes(x.data?.date));
    const moods = items.filter(x => x.kind === 'mood'), cards = items.filter(x => x.kind === 'daily_card'), reads = items.filter(x => x.kind === 'tarot_reading');
    const M = window.AY_MOODS || [];
    const top = M.map(m => [m, moods.filter(x => x.data.mood === m[0]).length]).filter(([, n]) => n).sort((a, b) => b[1] - a[1]);
    if (!items.length) return '';
    return `<div class="card pad cal-week letter-card"><div class="eyebrow">SON 7 GÜN</div><div class="mt-stats"><div><b>${cards.length}/7</b><small>Günün kartı</small></div><div><b>${cards.filter(x => x.data.note).length}</b><small>Not</small></div><div><b>${reads.length}</b><small>Okuma</small></div><div><b>${top[0] ? `${top[0][0][1]} ${e(top[0][0][2])}` : '—'}</b><small>En sık ruh hâli</small></div></div>
${cards.length ? `<div class="mb-cards">${cards.map(x => { const c = deck.find(y => y.id === x.data.card); return c ? `<button class="mb-card" data-open-card="${e(c.id)}" title="${e(c.name)}"><img src="${e(c.image)}" alt=""></button>` : ''; }).join('')}</div>` : ''}
<p class="letter-question">Bu hafta kendinde neyi fark ettin?</p></div>`;
  }
  function enhance() {
    if (typeof state === 'undefined' || state.view !== 'calendar') return;
    const inner = document.querySelector('#content .content-inner');
    if (!inner || inner.querySelector('.cal-week')) return;
    const html = weekly(); if (!html) return;
    inner.querySelector('.cal-card')?.insertAdjacentHTML('beforebegin', html);
  }
  if (typeof render === 'function') { const base = render; render = function () { const out = base.apply(this, arguments); enhance(); check(); return out; }; }

  window.AY_VIEWS = Object.assign(window.AY_VIEWS || {}, { futureletter: renderFutureLetter });
  if (typeof navItems !== 'undefined' && !navItems.some(x => x[0] === 'futureletter')) {
    const i = navItems.findIndex(x => x[0] === 'constellation');
    navItems.splice(i + 1, 0, ['futureletter', '✉', 'Kendime Mektup']);
  }
})();
