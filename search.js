/*
 * Ay Atlası — evrensel arama (ChatGPT listesi U01, U02).
 * Üst çubuktaki ⌕ düğmesi (ya da "/" tuşu) bir arama penceresi açar. Tek kutudan:
 * sayfalar, 78 kart (ad + anahtar kelimeler), burçlar, gezegenler, evler ve kendi
 * kayıtların (okuma soruları, günlük notları, Ay Defteri, mektup başlıkları, kişiler, rüyalar). Kayıt sonucu o kaydın kendisini açar.
 * Türkçe karakterlere duyarsız: "kilic" → Kılıç, "basrahibe" → Başrahibe; İngilizce
 * karşılıklar da bulunur ("moon", "fool", "venus").
 */
(() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Önce ayrışık harfleri birleştir, küçült; sonra işaretleri at (ş→s, ü→u, İ/ı→i).
  const norm = s => String(s ?? '').normalize('NFC').toLocaleLowerCase('tr-TR').replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const EN = { M0: 'fool', M1: 'magician', M2: 'high priestess', M3: 'empress', M4: 'emperor', M5: 'hierophant', M6: 'lovers', M7: 'chariot', M8: 'strength', M9: 'hermit', M10: 'wheel of fortune', M11: 'justice', M12: 'hanged man', M13: 'death', M14: 'temperance', M15: 'devil', M16: 'tower', M17: 'star', M18: 'moon', M19: 'sun', M20: 'judgement', M21: 'world' };
  const SUIT_EN = ['wands', 'cups', 'swords', 'pentacles'];
  const RANK_EN = ['ace', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'page', 'knight', 'queen', 'king'];
  const ALIAS = { M20: 'judgment', M5: 'pope', M2: 'papess' };
  // Kartın İngilizce adı: S2-2 → "three of swords"
  const cardEn = c => { const p = /^S(\d)-(\d+)$/.exec(c.id); return p ? `${RANK_EN[p[2]]} of ${SUIT_EN[p[1]]}` : EN[c.id] || ''; };
  const cardKey = c => { const p = /^S(\d)-(\d+)$/.exec(c.id); return norm(`${c.name} ${c.group} ${c.meaning} ${window.AY_MEANINGS?.[c.id]?.anahtar.join(' ') || ''} ${cardEn(c)} ${ALIAS[c.id] || ''} ${p && +p[2] < 10 ? +p[2] + 1 : ''} ${/^M\d+$/.test(c.id) ? c.number : ''}`); }; // Büyük Arkana numarası da (ayrıntıda gösterilen; Codex 11 Ara tur 5)
  // Sorgu: "The Moon" → "moon", "ten of coins" → "ten of pentacles", "3 of swords" → "three of swords"
  const query = q => norm(q).trim().replace(/\s+/g, ' ').replace(/^the /, '').replace(/ of coins$/, ' of pentacles').replace(/^(\d+) of /, (m, n) => RANK_EN[n - 1] && n <= 10 ? `${RANK_EN[n - 1]} of ` : m);
  // Rakam tam sayı olarak aranır ("1", "10"un içinde bulunmaz).
  const hit = (key, w) => /^\d+$/.test(w) ? new RegExp(`(^|\\D)${w}(\\D|$)`).test(key) : key.includes(w);
  // 0: eşleşmiyor; büyük olan önce. Tam ad > ad başı > ad içi > anahtar kelime ve anlam.
  function score(q, key, label, en = '') {
    const lab = norm(label);
    if (lab === q || (en && en === q)) return 6;
    if (!q.split(' ').every(w => hit(key, w) || hit(lab, w))) return 0;
    return lab.startsWith(q) ? 4 : lab.includes(q) ? 3 : en.includes(q) ? 2 : 1;
  }
  // Kart Atlası: İngilizce tam ad yazıldıysa yalnızca o kart.
  function cards(q, list) {
    const nq = query(q); if (!nq) return list;
    const r = list.map(c => ({ c, s: score(nq, cardKey(c), c.name, cardEn(c)) })).filter(x => x.s).sort((a, b) => b.s - a.s);
    const only = r.find(x => cardEn(x.c) === nq); return only ? [only.c] : r.map(x => x.c);
  }

  function index() {
    const out = [];
    navItems.forEach(([id, icon, label]) => out.push({ t: 'Sayfa', icon, label, sub: '', key: norm(label), go: { nav: id } }));
    deck.forEach(c => { const m = window.AY_MEANINGS?.[c.id]; out.push({ t: 'Kart', icon: c.symbol || '✦', label: c.name, sub: m ? m.anahtar.slice(0, 3).join(', ') : c.group, en: cardEn(c), key: cardKey(c), go: { card: c.id } }); });
    signs.forEach((s, i) => out.push({ t: 'Burç', icon: s[1] + '︎', label: s[0], sub: `${s[2]} · ${s[3]} · ${s[4]}`, key: norm(`${s[0]} burc ${s[2]} ${s[3]} ${s[4]}`), go: { nav: 'horoscope', sign: i } }));
    (typeof planets !== 'undefined' ? planets : []).forEach(p => out.push({ t: 'Gezegen', icon: p[2], label: p[1], sub: p[3], key: norm(`${p[1]} ${p[0]} gezegen ${p[3]}`), go: { nav: 'academy', atlas: 'planets', planet: p[0] } }));
    houseTopics.forEach((h, i) => out.push({ t: 'Ev', icon: '⌂', label: `${i + 1}. ev`, sub: h, key: norm(`${i + 1}. ev ${i + 1} ev ${h}`), go: { nav: 'academy', atlas: 'houses' } }));
    // Rehberler
    (window.AyGuidesList || []).forEach(g => out.push({ t: 'Rehber', icon: g.icon + '\uFE0E', label: g.title, sub: g.lead, key: norm(`${g.title} ${g.lead} ${g.text} rehber nasil`), go: { guide: g.id } }));
    // Kişisel kayıtlar
    // Eksik alan (undefined/null) arama metnine "undefined" diye girmesin: "undefined" araması boş notu bulmasın (Codex 12 Ara tur 12)
    const txt = v => typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '';
    state.items.filter(x => !x.deleted).forEach(x => {
      const d = x.data || {};
      if (x.kind === 'tarot_reading') out.push({ id: x.id, t: 'Okuman', icon: '◈', label: d.question || 'Soru yazılmamış', sub: d.date || '', key: norm(`${txt(d.question)} ${txt(d.note)}`), go: { open: () => window.AyGo('readings', { id: x.id }) } });
      if (x.kind === 'daily_card' && d.note) out.push({ id: x.id, t: 'Notun', icon: '✎', label: d.note.slice(0, 70), sub: d.date, key: norm(d.note), go: { open: () => window.AyGo('calendar', { d: d.date, id: x.id }) } });
      if (x.kind === 'moon_cycle') out.push({ id: x.id, t: 'Ay Defteri', icon: '☾', label: d.new?.niyet || 'Ay döngüsü', sub: d.cycle, key: norm(Object.entries(d).flatMap(([k, v]) => k !== 'iz' && v && typeof v === 'object' ? Object.values(v) : []).filter(t => typeof t === 'string').join(' ')) /* yalnız yazılan metin; soru anahtarları (tohum, engel…) eşleşmez */, go: { open: has => window.AyMoonbook.open(x.id, has) } });
      if (x.kind === 'future_letter') out.push({ id: x.id, t: 'Mektup', icon: '✉', label: d.title || 'Kendime', sub: `açılış ${d.openOn}`, key: norm(txt(d.title)), go: { open: () => window.AyLetters.open(x.id) } });
      if (x.kind === 'dream') out.push({ id: x.id, t: 'Düşün', icon: '☾', label: d.title || String(d.text || '').slice(0, 70) || 'İsimsiz rüya', sub: d.date || '', key: norm(`${txt(d.title)} ${txt(d.text)} ${(Array.isArray(d.tags) ? d.tags : []).filter(t => typeof t === 'string').map(t => `${t} #${t.replace(/^#/, '')}`).join(' ')}`) /* etiket ekrandaki gibi #'li de aranabilir (Codex 12 Ara tur 8) */, go: { open: () => window.AyGo('dreams', { id: x.id }) } });
      if (x.kind === 'person') out.push({ id: x.id, t: 'Kişi', icon: '♡', label: d.name, sub: d.date, key: norm(txt(d.name)), go: { open: () => window.AyGo('relations', { p: x.id }) } });
    });
    return out;
  }

  // Tarot eşanlamlıları ("of coins" → "of pentacles", "3 of" → "three of", "the moon" → "moon") kişisel kayıtlarda uygulanmaz: onlar yazıldığı gibi aranır (Codex).
  const qOf = (x, q) => x.id ? norm(q).trim().replace(/\s+/g, ' ') : query(q);
  let items = [], sel = 0;
  function results(q) {
    const nq = query(q); if (!nq) return [];
    return items.map(x => ({ x, s: score(qOf(x, q), x.key, x.label, x.en) })).filter(r => r.s).sort((a, b) => b.s - a.s).slice(0, 30).map(r => r.x);
  }
  function paint(q) {
    const box = document.querySelector('#searchModal .sr-list'); if (!box) return;
    const list = results(q); sel = Math.max(0, Math.min(sel, list.length - 1)); // boş listede Aşağı Ok seçimi -1'e düşürmesin (Codex 11 Ara tur 3)
    const html = list.length ? list.map((x, i) => `<button class="sr-item ${i === sel ? 'sel' : ''}" data-sr="${i}"><span class="sr-icon">${x.icon}</span><span><b>${e(x.label)}</b><small>${e(x.t)}${x.sub ? ' · ' + e(x.sub) : ''}</small></span></button>`).join('') : (q.trim() ? '<p class="hint">Sonuç yok. Başka bir kelime dene.</p>' : '<p class="hint">Kart, burç, gezegen, ev, sayfa ya da kendi notlarında ara.</p>');
    box._list = list;
    const name = x => x && `${x.t}|${x.id || x.label}`, sig = list.map(name).join('\n') + html;
    if (box._sig === sig) return; // eşitleme aynı listeyi yeniden çizip klavye odağını düşürmesin
    const was = box.contains(document.activeElement) && name(box._seen[+document.activeElement.dataset.sr]);
    box._sig = sig; box._seen = list; box.innerHTML = html;
    if (was) { const i = list.findIndex(x => name(x) === was); (i < 0 ? document.getElementById('srInput') : box.querySelector(`[data-sr="${i}"]`))?.focus(); }
  }
  function go(x) {
    // Arama açıkken eşitleme kaydı kaldırmış olabilir.
    if (x.id && !state.items.some(y => y.id === x.id && !y.deleted)) { refresh(); window.toast?.('Bu kayıt artık yok.'); return; }
    const said = qOf(x, document.getElementById('srInput')?.value || '');
    close();
    if (x.go.card) window.AyGo('library', { card: x.go.card });
    else if (x.go.guide) window.AyGo('academy', { t: 'guides', g: x.go.guide });
    else if (x.go.open) x.go.open(text => { const t = norm(text), w = said.split(' ').filter(Boolean); return !!w.length && w.every(k => hit(t, k)); });
    else if (x.go.sign !== undefined) window.AyGo('horoscope', { a: x.go.sign });
    else if (x.go.atlas) window.AyGo('academy', { t: 'atlas', s: x.go.atlas, p: x.go.planet });
    else navigate(x.go.nav);
  }
  function refresh() {
    const inp = document.getElementById('srInput'); if (!inp) return;
    items = index(); paint(inp.value);
  }
  if (typeof render === 'function') { const base = render; render = function () { const out = base.apply(this, arguments); refresh(); return out; }; }
  function open() {
    if (document.getElementById('searchModal')) return;
    items = index(); sel = 0;
    const m = document.createElement('div');
    m.id = 'searchModal'; m.className = 'atlas-overlay sr-overlay';
    m.innerHTML = `<div class="card pad sr-card"><input id="srInput" type="search" aria-label="Ara" placeholder="Ara: Ay, kılıç, Venüs, 7. ev, notların…" autocomplete="off"><div class="sr-list"></div></div>`;
    m.addEventListener('click', ev => { if (ev.target === m) close(); const b = ev.target.closest('[data-sr]'); if (b) go(m.querySelector('.sr-list')._list[+b.dataset.sr]); });
    document.body.appendChild(m);
    const inp = m.querySelector('#srInput');
    inp.addEventListener('input', () => { sel = 0; paint(inp.value); });
    inp.addEventListener('keydown', ev => {
      const list = m.querySelector('.sr-list')._list || [];
      // Seçilen satır listenin görünür alanına kaydırılır (Codex 12 Ara tur 15)
      const show = () => m.querySelector('.sr-list .sr-item.sel')?.scrollIntoView?.({ block: 'nearest' });
      if (ev.key === 'ArrowDown') { sel = Math.max(0, Math.min(sel + 1, list.length - 1)); paint(inp.value); show(); ev.preventDefault(); }
      else if (ev.key === 'ArrowUp') { sel = Math.max(sel - 1, 0); paint(inp.value); show(); ev.preventDefault(); }
      else if (ev.key === 'Enter' && list[sel]) go(list[sel]);
      else if (ev.key === 'Escape') { ev.stopPropagation(); close(); } // yalnız arama kapanır; alttaki pencere (ör. Google girişi) açık kalır
    });
    // Tab ile sonuç düğmesine geçilince de oklar önceki/sonraki sonuca gider; en üstte Yukarı Ok arama alanına döner (Codex 12 Ara tur 15)
    // Escape aramanın neresinde basılırsa basılsın yalnız aramayı kapatır; alttaki pencereye (ör. paylaşım) ulaşmaz (Codex 12 Ara tur 17)
    m.addEventListener('keydown', ev => { if (ev.key === 'Escape') { ev.stopPropagation(); close(); } });
    m.querySelector('.sr-list').addEventListener('keydown', ev => {
      const b = ev.target.closest?.('[data-sr]'); if (!b || (ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp')) return;
      const all = [...m.querySelectorAll('.sr-list [data-sr]')], i = all.indexOf(b), to = ev.key === 'ArrowDown' ? all[i + 1] : i > 0 ? all[i - 1] : inp;
      if (to) { to.focus(); to.scrollIntoView?.({ block: 'nearest' }); } ev.preventDefault();
    });
    paint(''); setTimeout(() => inp.focus(), 30);
  }
  function close() { document.getElementById('searchModal')?.remove(); }
  window.addEventListener?.('ay-account-change', close); // önceki kutuda yazılan arama ve sonuçları yeni hesapta açık kalmasın (Codex 12 Ara tur 16)

  // Üst çubuğa arama düğmesi
  const tools = document.querySelector('.topbar .top-right, .topbar > div:last-child');
  if (tools && !document.getElementById('searchBtn')) {
    const b = document.createElement('button');
    b.id = 'searchBtn'; b.className = 'soft-btn search-btn'; b.setAttribute('aria-label', 'Ara'); b.innerHTML = '⌕ <span>Ara</span>';
    b.addEventListener('click', open);
    tools.prepend(b);
  }
  document.addEventListener('keydown', ev => { if (ev.key === '/' && !document.getElementById('authGate') && !/input|textarea|select/i.test(document.activeElement?.tagName || '')) { ev.preventDefault(); open(); } });
  window.AySearch = { open, norm, cards, cardEn, find: q => { items = index(); return results(q); } };
})();
