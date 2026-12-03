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
  const read = k => { try { const v = JSON.parse(localStorage.getItem(k) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (_) { return {}; } };
  let warned = false;
  const write = (k, all) => {
    try { Object.keys(all).length ? localStorage.setItem(k, JSON.stringify(all)) : localStorage.removeItem(k); return true; }
    catch (_) { if (!warned) { warned = true; toast('Taslak bu cihazda saklanamadı (yer dolu). Notunu kaydetmeden çıkma.'); } return false; }
  };
  const drop = (k, name) => { const all = read(k); if (name in all) { delete all[name]; write(k, all); } };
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
  const fill = (f, v) => fields(f).forEach(x => { const t = v[idOf(x)]; if (typeof t !== 'string') return; if (x.type === 'date' && x.min && t < x.min) return; x.value = t; });

  function keep(f) {
    const d = f.taslak; if (!d) return;
    const all = read(d.box), v = values(f);
    const empty = d.fresh ? d.fresh.every(n => !(v[n] || '').trim()) : same(v, d.base);
    if (empty) delete all[d.name]; else all[d.name] = { v, base: d.base, at: Date.now() };
    const ok = write(d.box, all);
    mark(f, !empty && ok);
  }
  function mark(f, on, text = 'Taslak bu cihazda duruyor; kaydetmeyi unutma.') {
    let el = f.querySelector('.taslak-durum');
    if (!on) { el?.remove(); return; }
    if (!el) { el = document.createElement('p'); el.className = 'hint taslak-durum'; (f.querySelector('button[type=submit]')?.closest('.ob-choice') || f.querySelector('button[type=submit]')) ? (f.querySelector('button[type=submit]').closest('.ob-choice') || f.querySelector('button[type=submit]')).before(el) : f.append(el); }
    if (el.textContent !== text) el.textContent = text;
  }

  // Her çizimden sonra: formu sahibine bağla, taslağı geri koy.
  function attach() {
    KINDS.forEach(kind => {
      const f = kind.find(); if (!f || f.taslak) return;
      const name = kind.name(f); if (!name) return;
      f.taslak = { box: box(), name, base: values(f), fresh: kind.fresh };
      const d = read(f.taslak.box)[name]; if (!d?.v) return;
      if (kind.fresh || same(d.base, f.taslak.base)) { fill(f, d.v); mark(f, true); return; }
      if (same(d.v, f.taslak.base)) { drop(f.taslak.box, name); return; }
      conflict(f, d);
    });
    leftovers();
  }
  // Kayıt başka yerde değişmiş: kayıtlı hâli göster, taslağı seçim olarak sun.
  function conflict(f, d) {
    const el = document.createElement('div'); el.className = 'taslak-bar'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Kaydedilmemiş taslak');
    el.innerHTML = `<p class="hint">Bu not başka bir yerde değişmiş. Bu cihazda kaydedilmemiş bir taslağın da var:</p><p class="taslak-metin"></p><button type="button" class="soft-btn">Taslağımı getir</button> <button type="button" class="link-btn">Taslağı sil</button>`;
    el.querySelector('.taslak-metin').textContent = Object.values(d.v).filter(Boolean).join(' · ').slice(0, 300);
    const [take, del] = el.querySelectorAll('button');
    take.onclick = () => { fill(f, d.v); el.remove(); f.taslak.held = false; keep(f); };
    del.onclick = () => { drop(f.taslak.box, f.taslak.name); el.remove(); f.taslak.held = false; };
    f.taslak.held = true; f.prepend(el);
  }

  // Geçmiş günden kalan not: o günün kartına eklensin mi?
  function leftovers() {
    document.querySelector('.taslak-eski')?.remove();
    if (state.view !== 'home') {
      const name = { dreams: 'ruya', futureletter: 'mektup' }[state.view], b = document.querySelector('[data-dr-new],[data-fl-new]');
      if (name && b && read(box())[name]) b.textContent = name === 'ruya' ? '✎ Yarım kalan rüyana devam et' : '✎ Yarım kalan mektubuna devam et';
      return;
    }
    const k = box(), all = read(k), card = document.querySelector('.daily-card'); if (!card) return;
    const name = Object.keys(all).find(n => { const it = n.startsWith('gun:') && state.items.find(x => x.id === n.slice(4) && !x.deleted); return it && it.data.date !== today(); });
    if (!name) return;
    const it = state.items.find(x => x.id === name.slice(4)), text = (all[name].v?.ritualNote || '').trim();
    if (!text) { drop(k, name); return; }
    const el = document.createElement('div'); el.className = 'card pad taslak-bar taslak-eski';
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
      catch (error) { add.disabled = false; toast(error.message); }
    };
    del.onclick = () => { if (confirm('Bu taslak silinsin mi?')) { drop(k, name); el.remove(); } };
    card.after(el);
  }

  const formOf = t => KINDS.map(k => k.find()).find(f => f?.taslak && f.contains(t));
  const onEdit = ev => { const f = formOf(ev.target); if (!f) return; if (f.taslak.held) { f.querySelector('.taslak-bar')?.remove(); f.taslak.held = false; } keep(f); };
  document.addEventListener('input', onEdit); document.addEventListener('change', onEdit);
  // Mektupta hazır tarih düğmeleri alanı kodla değiştirir.
  document.addEventListener('click', ev => { if (ev.target.closest('[data-fl-preset]')) setTimeout(() => { const f = document.getElementById('flForm'); if (f) keep(f); }, 0); });
  // "Vazgeç": yazılmış bir şey varsa önce sor, sonra taslağı da sil.
  document.addEventListener('click', ev => {
    const b = ev.target.closest('[data-dr-cancel],[data-fl-cancel]'), f = b && b.closest('form'); if (!f?.taslak) return;
    if (!(f.taslak.name in read(f.taslak.box))) return;
    if (!confirm('Yazdıkların silinsin mi?')) { ev.preventDefault(); ev.stopPropagation(); return; }
    drop(f.taslak.box, f.taslak.name);
  }, true);

  // Kayıt gerçekten yazıldı: o kaydın taslağı biter. Bu sırada yazılmaya devam edildiyse taslak durur.
  window.addEventListener('ay-data-change', ev => {
    const { item, user } = ev.detail || {}; if (!item) return;
    const k = box(user), all = read(k), d = item.data || {}, trim = o => Object.fromEntries(Object.entries(o || {}).map(([a, b]) => [a, String(b ?? '').trim()]));
    const settle = (name, saved, fresh) => {
      const t = all[name]; if (!t) return;
      if (item.deleted) { delete all[name]; return; }
      const v = trim(t.v), s = trim(saved), only = fresh || Object.keys(v);
      if (only.every(n => (v[n] || '') === (s[n] || ''))) delete all[name]; else if (!fresh) t.base = saved;
    };
    if (item.kind === 'daily_card') settle('gun:' + item.id, { ritualNote: d.note || '' });
    else if (item.kind === 'moon_cycle') Object.keys(all).filter(n => n.startsWith(`ay:${item.id}:`)).forEach(n => { const p = n.slice(`ay:${item.id}:`.length); settle(n, Object.fromEntries(Object.keys(all[n].v || {}).map(q => [q, d[p]?.[q] || '']))); });
    else if (item.deleted) return;
    else if (item.kind === 'dream') settle('ruya', { title: d.title, text: d.text }, ['title', 'text']);
    else if (item.kind === 'future_letter') settle('mektup', { title: d.title, body: d.body }, ['title', 'body']);
    else return;
    write(k, all);
  });

  // Ekran yeniden çizilse de (ör. eşitleme) yazılan yer ve imleç korunur.
  const base = render;
  render = function () {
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
