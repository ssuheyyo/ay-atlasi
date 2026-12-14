/*
 * Ay Atlası — yazarken kaybolmasın (not taslakları).
 * Günün notu, Ay Defteri, Düş Defteri ve Kendime Mektup'ta yazılanlar "kaydet"e basmadan da
 * bu cihazda saklanır; sayfa değişse, ekran yeniden çizilse ya da uygulama kapansa geri gelir.
 *   • Taslak yalnız bu cihazdadır, buluta gitmez. Her hesabın ve misafirin taslağı ayrıdır.
 *   • Taslak, kayıt gerçekten yazılınca silinir (kayıt başarısız olursa durur).
 *   • Kayıt bu arada başka cihazda değiştiyse taslak onun üstüne kendiliğinden yazılmaz; kişiye sorulur.
 */
(() => {
  if (typeof render !== 'function' || typeof state === 'undefined') return;
  const box = (uid = window.ayStorageUser?.()) => 'ay_taslak-' + (uid || 'misafir');
  const mem = {}, memAt = {}, memDel = {}, memHad = {}; // cihazda yer yoksa taslak burada durur (memAt: belleğe ilk alındığı an; memDel: bellekteyken bu sekmenin sildikleri → zamanı)
  const disk = k => { try { const v = JSON.parse(localStorage.getItem(k) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (_) { return {}; } };
  /* Bellekteki kopya, ondan sonra diskte yazılan taslaklarla (yer açılınca öbür sekmenin yazdıkları) birleşir;
   * yoksa yer açıldığında bu sekme bütün kutuyu yeniden yazıp öbür sekmenin taslağını siliyordu (Codex 11 Ara). */
  const read = k => {
    if (!mem[k]) return disk(k);
    const m = JSON.parse(JSON.stringify(mem[k])), d = disk(k), t0 = memAt[k], del = memDel[k] || {};
    // Belleğe alınmadan önce de var olan ve bu sekmede değişmemiş taslak diskte artık yoksa öbür sekme silmiştir: geri getirilmez (Codex tur 3).
    // Yalnız belleğe alınırken diskte de olanlar: ilk yazımı zaten başarısız olan (diskte hiç olmamış) yeni taslak silinmiş sayılmaz (Codex 12 Ara tur 13).
    for (const n of Object.keys(m)) if (!(n in d) && !(m[n]?.at > t0) && (!memHad[k] || memHad[k].get(n) === JSON.stringify(m[n]))) delete m[n]; /* memHad: diskteki ve bellekteki hâli aynıyken alınan; sonra (aynı ms'de ya da saat geri alınmışken bile) değişen taslak silinmiş sayılmaz (Codex 12 Ara tur 15) */
    // Öbür sekmenin sonradan yazdıkları eklenir; bu sekmenin bellekteyken sildiği taslak, sonra yeniden yazılmadıysa dönmez.
    for (const [n, x] of Object.entries(d)) if (x && x.at > t0 && !(m[n] && m[n].at >= x.at) && !(del[n] >= x.at)) m[n] = x;
    return m;
  };
  let warned = false;
  const gone = {}; // silinen hesabın kutusu: yenilenene dek taslak yazılmaz
  const write = (k, all) => {
    if (gone[k]) return true;
    try { Object.keys(all).length ? localStorage.setItem(k, JSON.stringify(all)) : localStorage.removeItem(k); delete mem[k]; delete memAt[k]; delete memDel[k]; delete memHad[k]; return true; }
    catch (_) { if (mem[k]) { const del = memDel[k] ||= {}, seen = read(k); for (const n of Object.keys(seen)) if (!(n in all)) del[n] = Math.max(Date.now(), seen[n]?.at || 0); } /* read: bellek + diskten sonradan gelenler; bu sekmenin gördüğü her taslak (Codex 11 Ara tur 4) */ else { memAt[k] = Date.now(); const del = memDel[k] = {}, seen = disk(k); memHad[k] = new Map(Object.keys(seen).filter(n => n in all && JSON.stringify(seen[n]) === JSON.stringify(all[n])).map(n => [n, JSON.stringify(seen[n])])); /* bu yazımda değişen taslak (A eski → A yeni) diskteki eski kopya silinince bellekten de atılmasın (Codex 12 Ara tur 14) */ for (const n of Object.keys(seen)) if (!(n in all)) del[n] = Math.max(Date.now(), seen[n]?.at || 0); } mem[k] = JSON.parse(JSON.stringify(all)); if (!warned) { warned = true; toast('Taslak bu cihazda saklanamadı (yer dolu). Notunu kaydetmeden çıkma.'); } return false; }
  };
  let pinned = null; // "Notuma dön" ile açılan eski gün taslağı: { k: kutu, name: tam taslak anahtarı } — yalnız o kutuda geçerli (Codex 2. tur)
  // Seçim, o günün (kökün) hiç taslağı kalmayınca biter; başka sekmenin kopyası duruyorsa öne gelmeye devam eder (Codex 4. tur).
  const unpin = (k, name, all) => { if (pinned && pinned.k === k && rootOf(name) === pinned.name && !Object.keys(all).some(n => rootOf(n) === pinned.name)) pinned = null; };
  const drop = (k, name) => { const all = read(k); if (name in all) { delete all[name]; write(k, all); } unpin(k, name, all); };
  /* Aynı alanda iki sekme ayrı yazıyorsa ikincisi kendi taslağına ayrılır: "ruya" ve "ruya\nx7f…".
   * Hangi sekme hangisini yazıyor, sekmenin kendi belleğinde (sessionStorage) durur. */
  const SEP = '\n', rootOf = n => n.split(SEP)[0], PREF = 'ay_taslak_sekme';
  const pref = () => { try { return JSON.parse(sessionStorage.getItem(PREF) || '{}') || {}; } catch (_) { return {}; } };
  const prefer = (k, root, name) => { try { const p = pref(); p[k + '|' + root] = name; sessionStorage.setItem(PREF, JSON.stringify(p)); } catch (_) {} };
  function pick(k, root, all) {
    const p = pref()[k + '|' + root], names = Object.keys(all).filter(n => rootOf(n) === root);
    return names.includes(p) ? p : names.includes(root) ? root : names[0] || root;
  }
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  /* Korunan alanlar. find: formu bulur; name: taslağın adı; fresh: boş yeni form (kayıtlı hâli yok). */
  const KINDS = [
    { find: () => document.getElementById('ritualNote')?.closest('.ritual-note'), name: () => { const id = document.querySelector('[data-ritual-save]')?.dataset.ritualSave; return id && 'gun:' + id; } },
    { find: () => document.getElementById('mbForm'), name: f => `ay:${f.dataset.mbId}:${f.dataset.mbKey}` },
    { find: () => document.getElementById('drForm'), name: () => 'ruya', fresh: ['title', 'text', 'tags'] },
    { find: () => document.getElementById('flForm'), name: () => 'mektup', fresh: ['title', 'body'] }
  ];
  const fields = f => [...f.querySelectorAll('textarea, input')].filter(x => x.name || x.id);
  const idOf = x => x.name || x.id;
  const values = f => Object.fromEntries(fields(f).map(x => [idOf(x), x.value]));
  // Taslaktaki tarih artık geçmişse (ör. mektubun açılış günü dün kaldı) varsayılan tarihe sessizce dönülmez: alan boşalır, kullanıcı yeni gün seçer (Codex).
  const fill = (f, v) => { let gone = false; fields(f).forEach(x => { const t = v[idOf(x)]; if (typeof t !== 'string') return; if (x.type === 'date' && x.min && t && t < x.min) { x.value = ''; gone = true; return; } x.value = t; }); if (gone && typeof toast === 'function') toast('Taslaktaki tarih geçmişte kaldı; yeni bir gün seç.'); };

  function keep(f) {
    const d = f.taslak; if (!d) return;
    const all = read(d.box), v = values(f), cur = all[d.name];
    if (cur && !same(cur.v, v) && !same(cur.v, d.seen)) { // öbür sekme bu taslağa başka şey yazmış
      const old = failKey(f), name = rootOf(d.name) + SEP + Math.random().toString(36).slice(2, 10);
      d.name = name; prefer(d.box, rootOf(name), name);
      if (failed[old]) { failed[failKey(f)] = failed[old]; delete failed[old]; }
    }
    const empty = d.fresh ? d.fresh.every(n => !(v[n] || '').trim()) : same(v, d.base);
    if (empty) delete all[d.name]; else all[d.name] = { v, base: d.base, at: Date.now() };
    d.seen = empty ? null : v;
    const ok = write(d.box, all);
    mark(f, !empty, ok ? undefined : 'Cihazda yer yok: yazdıkların yalnız uygulama açıkken durur. Kaydetmeden çıkma.');
  }
  function mark(f, on, text = 'Taslak bu cihazda duruyor; kaydetmeyi unutma.') {
    let el = f.querySelector('.taslak-durum');
    if (!on) { el?.remove(); return; }
    if (!el) { el = document.createElement('p'); el.className = 'hint taslak-durum'; (f.querySelector('button[type=submit]')?.closest('.ob-choice') || f.querySelector('button[type=submit]')) ? (f.querySelector('button[type=submit]').closest('.ob-choice') || f.querySelector('button[type=submit]')).before(el) : f.append(el); }
    if (el.textContent !== text) el.textContent = text;
  }

  const openForm = (k, name) => KINDS.map(x => x.find()).find(f => f?.taslak && f.taslak.box === k && f.taslak.name === name);
  /* Her çizimden önce: ekrandaki kaydedilmemiş yazı taslakta mı? Taslak kutusu sekmeler arasında ortaktır;
   * öbür sekme kendi notunu kaydederken bu sekmenin taslağını silmiş olabilir. */
  function hold() {
    const uid = window.ayStorageUser?.();
    try { if (uid && localStorage.getItem(window.ayStorageKey()) === null) return; } catch (_) {} // hesap başka sekmede silinmiş
    KINDS.forEach(kind => {
      const f = kind.find(), d = f?.taslak; if (!d || d.held || d.done || d.box !== box()) return;
      const v = values(f); if (d.fresh ? d.fresh.every(n => !(v[n] || '').trim()) : same(v, d.base)) return;
      if (!same(read(d.box)[d.name]?.v, v) || !same(read(d.box)[d.name]?.base, d.base)) keep(f);
    });
  }

  // Her çizimden sonra: formu sahibine bağla, taslağı geri koy.
  function attach() {
    KINDS.forEach(kind => {
      const f = kind.find(); if (!f || f.taslak) return;
      const name = kind.name(f); if (!name) return;
      const all = read(box()), own = pick(box(), name, all), d = all[own];
      f.taslak = { box: box(), name: own, base: values(f), fresh: kind.fresh, seen: d?.v || null };
      if (!d?.v) { delete failed[failKey(f)]; return; }
      const again = () => failed[failKey(f)] && setTimeout(() => { if (f.isConnected && failed[failKey(f)] && !f.querySelector('.taslak-kurtar')) rescue(f, Error(failed[failKey(f)])); }, 0);
      if (kind.fresh || same(d.base, f.taslak.base)) { fill(f, d.v); mark(f, true); again(); return; }
      if (same(d.v, f.taslak.base)) { drop(f.taslak.box, own); f.taslak.seen = null; return; }
      conflict(f, d);
    });
    leftovers();
    saklanan();
  }
  // Kayıt başka yerde değişmiş: kayıtlı hâli göster, taslağı seçim olarak sun.
  function conflict(f, d) {
    const el = document.createElement('div'); el.className = 'taslak-bar'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Kaydedilmemiş taslak');
    el.innerHTML = `<p class="hint">Bu not başka bir yerde değişmiş. Bu cihazda kaydedilmemiş bir taslağın da var:</p><p class="taslak-metin"></p><button type="button" class="soft-btn">Taslağımı getir</button> <button type="button" class="link-btn">Taslağı sil</button>`;
    el.querySelector('.taslak-metin').textContent = Object.entries(d.v).filter(([n, x]) => x && n !== 'draftId').map(([, x]) => x).join(' · ').slice(0, 300);
    const [take, del] = el.querySelectorAll('button');
    take.onclick = () => { fill(f, d.v); el.remove(); f.taslak.held = false; keep(f); };
    del.onclick = () => { drop(f.taslak.box, f.taslak.name); el.remove(); f.taslak.held = false; };
    f.taslak.held = true; f.prepend(el);
  }

  // Geçmiş günden kalan not: o günün kartına eklensin mi?
  // Kayıt yazılamadı: metin yerinde durur; kopyalanabilir ya da yeniden denenir.
  const failed = {};
  const failKey = f => f.taslak && f.taslak.box + '|' + f.taslak.name;
  const said = f => fields(f).filter(x => x.type !== 'hidden' && (x.tagName === 'TEXTAREA' || (x.type !== 'date' && x.value.trim()))) /* gizli taslak kimliği (draftId) kişinin metni değildir */.map(x => x.value.trim()).filter(Boolean).join('\n\n');
  function rescue(f, error, text, retry) {
    const why = error?.message || 'Beklenmeyen bir sorun oldu.';
    if (error?.stale) { toast(why); return; } // güncel kayıt ekranda, yazılan taslakta
    if (f && failKey(f)) failed[failKey(f)] = why;
    // Beklerken ekran yeniden çizildiyse aynı formun yenisini bul; form açık değilse kısa uyarı yeter (taslak durur).
    if (f && !f.isConnected) f = f.taslak && KINDS.map(k => k.find()).find(x => x?.taslak && failKey(x) === failKey(f));
    if (!f || f.taslak?.held) { toast(why); return; }
    f.querySelector('.taslak-kurtar')?.remove();
    const el = document.createElement('div'); el.className = 'taslak-bar taslak-kurtar'; el.setAttribute('role', 'alert');
    el.innerHTML = '<p class="hint"></p><button type="button" class="soft-btn">⧉ Metni kopyala</button> <button type="button" class="soft-btn">Tekrar dene</button>';
    el.querySelector('p').textContent = `Kaydedilemedi: ${/[.!?]$/.test(why) ? why : why + '.'} Yazdıkların burada duruyor.`;
    const [copy, again] = el.querySelectorAll('button');
    copy.onclick = async () => {
      if (await window.AyCopyText?.(text ?? said(f))) { toast('Metin kopyalandı ✦'); return; }
      const x = fields(f).find(y => y.tagName === 'TEXTAREA'); x?.focus(); x?.select(); toast('Kopyalanamadı. Metni seçtim; elle kopyala.');
    };
    again.onclick = retry || (() => (f.querySelector('button[type=submit]') || f.parentElement.querySelector('[data-ritual-save], [data-ritual="save"]'))?.click());
    f.append(el); el.scrollIntoView({ block: 'nearest' });
  }
  window.AyRescue = rescue;
  // Hesap bu cihazdan silinince bellekteki taslağı da unut.
  window.ayDraftForget = uid => { const k = box(uid); gone[k] = 1; delete mem[k]; delete memAt[k]; delete memDel[k]; try { localStorage.removeItem(k); } catch (_) {} KINDS.forEach(x => { const f = x.find(); if (f?.taslak?.box === k) f.taslak.done = true; }); Object.keys(failed).filter(x => x.startsWith(k + '|')).forEach(x => delete failed[x]); };

  /* "Notuma dön" hangi günün taslağını açtıysa, ardından gelen bir yeniden çizim (ör. yeni günün mektubu kaydedilince) onu listedeki ilk
   * eski taslakla değiştirmez; o taslak eklenip silinene dek öne gelir (gece yarısı yarışı, 8 Ara 2026 gece turu). */
  window.ayLeftover = id => { pinned = { k: box(), name: 'gun:' + id }; leftovers('gun:' + id); const el = document.querySelector('.taslak-eski'); return el?.dataset.id === id ? el : null; };
  function leftovers(first) {
    document.querySelector('.taslak-eski')?.remove();
    if (state.view !== 'home') {
      const name = { dreams: 'ruya', futureletter: 'mektup' }[state.view], b = document.querySelector('[data-dr-new],[data-fl-new]');
      if (name && b && Object.keys(read(box())).some(n => rootOf(n) === name)) b.textContent = name === 'ruya' ? '✎ Yarım kalan rüyana devam et' : '✎ Yarım kalan mektubuna devam et';
      return;
    }
    const k = box(), all = read(k), card = document.querySelector('.daily-card'); if (!card) return;
    const old = Object.keys(all).filter(n => { const it = n.startsWith('gun:') && state.items.find(x => x.id === rootOf(n).slice(4) && !x.deleted); return it && it.data.date !== today(); });
    const want = first || (pinned && pinned.k === k ? pinned.name : null), name = old.find(n => rootOf(n) === want) || old[0];
    if (!name) return;
    const it = state.items.find(x => x.id === rootOf(name).slice(4)), text = (all[name].v?.ritualNote || '').trim();
    if (!text) { drop(k, name); return; }
    const el = document.createElement('div'); el.className = 'card pad taslak-bar taslak-eski'; el.dataset.id = it.id;
    el.innerHTML = `<p class="hint"></p><p class="taslak-metin"></p><button type="button" class="soft-btn">O günün kartına ekle</button> <button type="button" class="link-btn">Sil</button>`;
    el.querySelector('.hint').textContent = `${niceDate(it.data.date)} gününden kaydedilmemiş notun var:`;
    el.querySelector('.taslak-metin').textContent = text.slice(0, 300);
    const [add, del] = el.querySelectorAll('button');
    add.onclick = async () => {
      if (box() !== k) return;
      add.disabled = true;
      // O güne başka not yazılmışsa silinmez; taslak altına eklenir.
      const cur = state.items.find(x => x.id === it.id && !x.deleted); if (!cur) { add.disabled = false; return; }
      const old = (cur.data.note || '').trim(), base = (all[name].base?.ritualNote || '').trim();
      try { await save('daily_card', { ...cur.data, note: !old || old === base ? text : old === text ? old : `${old}\n${text}` }, cur.id); drop(k, name); render(); toast('Not o günün kartına eklendi ✦'); }
      catch (error) { add.disabled = false; rescue(el, error, text, () => add.click()); }
    };
    del.onclick = () => { if (confirm('Bu taslak silinsin mi?')) { drop(k, name); el.remove(); } };
    card.after(el);
  }

  /* Başka cihazda silinen kayda bu cihazda yazılmış, silen cihazın hiç görmediği not (storage.js lost) kaybolmaz:
   * Ana sayfada gösterilir. Okumaysa yeni okuma olarak kaydedilebilir; kopyalanabilir ya da silinebilir.
   * Saklanan not yalnız bu cihazdadır, buluta gitmez; her hesabın ve misafirin listesi ayrıdır. */
  const kept = { box: null, list: [], loading: null };
  async function loadKept() {
    const k = box(); if (kept.loading === k) return;
    kept.loading = k;
    try { const { list } = await window.localApi('rescued'); if (box() !== k) return; kept.box = k; kept.list = Array.isArray(list) ? list : []; }
    catch (_) { return; } finally { if (kept.loading === k) kept.loading = null; }
    saklanan();
  }
  const PHASE = { new: 'Yeni Ay', first: 'İlk Dördün', full: 'Dolunay', last: 'Son Dördün' };
  function saklanan() {
    document.querySelector('.taslak-saklanan')?.remove();
    if (kept.box !== box()) { loadKept(); return; }
    // Birden çok saklanan not varsa "Sonraki" ile sırayla gezilir: ilkini silmeden ikinciye ulaşılabilsin (Codex 12 Ara tur 14)
    const n = kept.list.length, at = n ? ((kept.at || 0) % n + n) % n : 0, r = kept.list[at], card = state.view === 'home' && document.querySelector('.daily-card');
    if (!r || !card || !Array.isArray(r.fields)) return;
    // Ay Defteri döngüsünün kimliğindeki gün UTC'dir; gösterilen gün Ay Defteri'ndeki gibi döngünün yerel başlangıcıdır (Codex 12 Ara tur 18)
    const loc = t => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
    let d0 = r.date; if (r.kind === 'moon_cycle' && /^\d{4}-\d{2}-\d{2}$/.test(d0)) try { const st = window.AyMoonbook?.cycleOf('moon-' + d0)?.start; if (st) d0 = loc(st); } catch (_) {}
    const k = kept.box, tarot = r.kind === 'tarot_reading', day = /^\d{4}-\d{2}-\d{2}$/.test(d0) ? niceDate(d0) : '';
    const text = r.fields.map(f => (r.kind === 'moon_cycle' && PHASE[String(f.p).split('.')[0]] ? PHASE[String(f.p).split('.')[0]] + ': ' : '') + f.t).join('\n\n');
    const what = tarot ? (day ? `${day} tarihli bir okuma` : 'Bir okuma') : r.kind === 'daily_card' ? (day ? `${day} gününün kartı` : 'Bir günün kartı') : (day ? `Ay Defteri'nde ${day} günü başlayan döngü` : 'Bir Ay Defteri döngüsü');
    const el = document.createElement('div'); el.className = 'card pad taslak-bar taslak-saklanan'; el.dataset.id = r.id;
    el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Saklanan not');
    el.innerHTML = `<p class="hint"></p><p class="taslak-metin"></p>${tarot ? '<button type="button" class="soft-btn">Yeni okuma olarak kaydet</button> ' : ''}<button type="button" class="soft-btn">⧉ Kopyala</button> <button type="button" class="link-btn">Sil</button>${n > 1 ? ' <button type="button" class="link-btn" data-kept-next>Sonraki →</button>' : ''}`;
    el.querySelector('.hint').textContent = `${what} başka bir cihazda silinmiş. Bu cihazda yazdığın not saklandı:${n > 1 ? ` (${at + 1}/${n})` : ''}`;
    const shown = el.querySelector('.taslak-metin'); shown.textContent = text;
    const [add, copy, del] = tarot ? el.querySelectorAll('button:not([data-kept-next])') : [null, ...el.querySelectorAll('button:not([data-kept-next])')];
    const next = el.querySelector('[data-kept-next]'); if (next) next.onclick = () => { kept.at = at + 1; saklanan(); document.querySelector('.taslak-saklanan [data-kept-next]')?.focus(); };
    const done = async () => { await window.localApi('rescued_drop', { id: r.id }); kept.list = kept.list.filter(x => x.id !== r.id); kept.at = at; }; // silinenin yerine kayan sıradaki not gösterilir (Codex 12 Ara tur 15)
    if (add) add.onclick = async () => {
      if (box() !== k) return;
      add.disabled = true;
      // Yeni okumanın kimliği saklanan notunkidir: tekrar denenirse ikinci kopya açılmaz, aynı okuma güncellenir.
      try { await save('tarot_reading', { ...r.snap, note: r.fields.map(f => f.t).join('\n\n') }, r.id); await done(); render(); toast('Okuma defterine kaydedildi ✦'); }
      catch (error) { add.disabled = false; rescue(el, error, text, () => add.click()); }
    };
    copy.onclick = async () => {
      if (await window.AyCopyText?.(text)) { toast('Not kopyalandı ✦'); return; }
      try { const s = getSelection(), rg = document.createRange(); rg.selectNodeContents(shown); s.removeAllRanges(); s.addRange(rg); } catch (_) {}
      toast('Kopyalanamadı. Metni seçtim; elle kopyala.');
    };
    del.onclick = async () => {
      if (box() !== k || !confirm('Saklanan not silinsin mi? Geri getirilemez.')) return;
      try { await done(); } catch (error) { toast(error?.message || 'Silinemedi.'); return; }
      saklanan();
    };
    (document.querySelector('.taslak-eski') || card).after(el);
  }
  window.addEventListener('ay-rescued', ev => {
    if ((ev.detail?.user || null) !== (window.ayStorageUser?.() || null)) return;
    kept.box = null; loadKept();
    toast('Başka cihazda silinen bir kayda yazdığın not saklandı; Ana sayfada.');
  });
  // Öbür sekmede saklanan ya da silinen not bu sekmede de güncellensin.
  window.addEventListener('storage', ev => { if (ev.key && ev.key === window.ayStorageKey?.()) { kept.box = null; loadKept(); } });

  // Yeni düş/mektupta biten taslak, gönderilen formunkidir; aynı metinli başka taslak ve eski kayıtlar onu etkilemez.
  const sent = {};
  document.addEventListener('submit', ev => { const d = ev.target.taslak; if (d?.fresh) sent[rootOf(d.name)] = { d, v: values(ev.target) }; }, true);
  const formOf = t => KINDS.map(k => k.find()).find(f => f?.taslak && f.contains(t));
  const onEdit = ev => { const f = formOf(ev.target); if (!f) return; f.taslak.done = false; if (f.taslak.held) { f.querySelector('.taslak-bar')?.remove(); f.taslak.held = false; } keep(f); };
  document.addEventListener('input', onEdit); document.addEventListener('change', onEdit);
  // Mektupta hazır tarih düğmeleri alanı kodla değiştirir.
  document.addEventListener('click', ev => { if (ev.target.closest('[data-fl-preset]')) setTimeout(() => { const f = document.getElementById('flForm'); if (f) keep(f); }, 0); });
  // "Vazgeç": yazılmış bir şey varsa önce sor, sonra taslağı da sil.
  document.addEventListener('click', ev => {
    const b = ev.target.closest('[data-dr-cancel],[data-fl-cancel]'), f = b && b.closest('form'); if (!f?.taslak) return;
    const v = values(f), d = read(f.taslak.box)[f.taslak.name];
    if (f.taslak.fresh.every(n => !(v[n] || '').trim())) { f.taslak.done = true; return; }
    if (!confirm('Yazdıkların silinsin mi?')) { ev.preventDefault(); ev.stopPropagation(); return; }
    f.taslak.done = true; if (!d || same(d.v, v)) drop(f.taslak.box, f.taslak.name); // öbür sekmenin taslağı silinmez
  }, true);

  // Kayıt gerçekten yazıldı: o kaydın taslağı biter. Bu sırada yazılmaya devam edildiyse taslak durur.
  window.addEventListener('ay-data-change', ev => {
    const { item, user } = ev.detail || {}; if (!item) return;
    const k = box(user), all = read(k), d = item.data || {}, trim = o => Object.fromEntries(Object.entries(o || {}).map(([a, b]) => [a, String(b ?? '').trim()]));
    const settle = (name, saved, fresh) => {
      const t = all[name], f = openForm(k, name), now = f && trim(values(f)), was = trim(saved);
      if (f && (item.deleted || (fresh || Object.keys(now)).every(n => (now[n] || '') === (was[n] || '')))) f.taslak.done = true;
      else if (f && !fresh) f.taslak.base = Object.fromEntries(Object.keys(now).map(n => [n, saved[n] ?? '']));
      if (!t) return;
      if (item.deleted) { delete all[name]; unpin(k, name, all); return; }
      const v = trim(t.v), s = trim(saved), only = fresh || Object.keys(v);
      if (only.every(n => (v[n] || '') === (s[n] || ''))) { delete all[name]; unpin(k, name, all); } else if (!fresh && f) t.base = saved; // kayıtla biten taslağın "Notuma dön" seçimi de biter (Codex 3. tur)
    };
    const names = [...new Set([...Object.keys(all), ...KINDS.map(x => x.find()?.taslak?.name || '')])], forks = root => names.filter(n => rootOf(n) === root);
    if (item.kind === 'daily_card') forks('gun:' + item.id).forEach(n => settle(n, { ritualNote: d.note || '' }));
    else if (item.kind === 'moon_cycle') names.filter(n => n.startsWith(`ay:${item.id}:`)).forEach(n => { const p = rootOf(n).slice(`ay:${item.id}:`.length), f = openForm(k, n); settle(n, Object.fromEntries(Object.keys(all[n]?.v || (f ? values(f) : {})).map(q => [q, d[p]?.[q] || '']))); });
    else if (item.deleted) return;
    else if (item.kind === 'dream' || item.kind === 'future_letter') {
      const root = item.kind === 'dream' ? 'ruya' : 'mektup', s = sent[root], part = root === 'ruya' ? { title: d.title, text: d.text } : { title: d.title, body: d.body };
      if (!s || s.d.box !== k || d.opened || Object.keys(part).some(n => (s.v[n] || '').trim() !== (part[n] || '').trim())) return;
      delete sent[root]; settle(s.d.name, s.v, Object.keys(s.v)); // tarihi öbür sekmede değişen taslak da durur
    }
    else return;
    Object.keys(failed).forEach(x => { if (x.startsWith(k + '|') && !(x.slice(k.length + 1) in all)) delete failed[x]; });
    write(k, all);
  });

  // Ekran yeniden çizilse de (ör. eşitleme) yazılan yer ve imleç korunur.
  const base = render;
  render = function () {
    hold();
    const a = document.activeElement, f = a && formOf(a), was = f && { name: f.taslak.name, box: f.taslak.box, id: idOf(a), s: a.selectionStart, e: a.selectionEnd };
    const out = base.apply(this, arguments);
    attach();
    if (was) {
      const g = KINDS.map(k => k.find()).find(x => x?.taslak && x.taslak.name === was.name && x.taslak.box === was.box);
      const x = g && fields(g).find(y => idOf(y) === was.id);
      if (x && document.activeElement !== x) { x.focus({ preventScroll: true }); try { x.setSelectionRange(was.s, was.e); } catch (_) {} }
    }
    return out;
  };
  attach();
})();
