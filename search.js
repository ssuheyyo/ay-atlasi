/*
 * Ay Atlası — evrensel arama (ChatGPT listesi U01, U02).
 * Üst çubuktaki ⌕ düğmesi (ya da "/" tuşu) bir arama penceresi açar. Tek kutudan:
 * sayfalar, 78 kart (ad + anahtar kelimeler), burçlar, gezegenler, evler ve kendi
 * kayıtların (okuma soruları, günlük notları, Ay Defteri, mektup başlıkları, kişiler).
 * Türkçe karakterlere duyarsız: "kilic" → Kılıç, "basrahibe" → Başrahibe; İngilizce
 * karşılıklar da bulunur ("moon", "fool", "venus").
 */
(() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => String(s ?? '').toLocaleLowerCase('tr-TR').replace(/[ıi̇]/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/â/g, 'a').normalize('NFD').replace(/[̀-ͯ]/g, '');
  const EN = { M0: 'fool', M1: 'magician', M2: 'high priestess', M3: 'empress', M4: 'emperor', M5: 'hierophant', M6: 'lovers', M7: 'chariot', M8: 'strength', M9: 'hermit', M10: 'wheel of fortune', M11: 'justice', M12: 'hanged man', M13: 'death', M14: 'temperance', M15: 'devil', M16: 'tower', M17: 'star', M18: 'moon', M19: 'sun', M20: 'judgement', M21: 'world' };
  const SUIT_EN = ['wands', 'cups', 'swords', 'pentacles'];

  function index() {
    const out = [];
    navItems.forEach(([id, icon, label]) => out.push({ t: 'Sayfa', icon, label, sub: '', key: norm(label), go: { nav: id } }));
    deck.forEach(c => { const m = window.AY_MEANINGS?.[c.id]; const s = c.id.startsWith('S') ? SUIT_EN[+c.id[1]] : ''; out.push({ t: 'Kart', icon: c.symbol || '✦', label: c.name, sub: m ? m.anahtar.slice(0, 3).join(', ') : c.group, key: norm(`${c.name} ${c.group} ${m?.anahtar.join(' ') || ''} ${EN[c.id] || ''} ${s}`), go: { card: c.id } }); });
    signs.forEach((s, i) => out.push({ t: 'Burç', icon: s[1] + '︎', label: s[0], sub: `${s[2]} · ${s[3]} · ${s[4]}`, key: norm(`${s[0]} burc ${s[2]} ${s[3]} ${s[4]}`), go: { nav: 'horoscope' } }));
    (typeof planets !== 'undefined' ? planets : []).forEach(p => out.push({ t: 'Gezegen', icon: p[2], label: p[1], sub: p[3], key: norm(`${p[1]} ${p[0]} gezegen ${p[3]}`), go: { nav: 'academy' } }));
    houseTopics.forEach((h, i) => out.push({ t: 'Ev', icon: '⌂', label: `${i + 1}. ev`, sub: h, key: norm(`${i + 1}. ev ${i + 1} ev ${h}`), go: { nav: 'academy' } }));
    // Rehberler
    (window.AyGuidesList || []).forEach(g => out.push({ t: 'Rehber', icon: g.icon + '\uFE0E', label: g.title, sub: g.lead, key: norm(`${g.title} ${g.lead} ${g.text} rehber nasil`), go: { guide: g.id } }));
    // Kişisel kayıtlar
    state.items.filter(x => !x.deleted).forEach(x => {
      const d = x.data || {};
      if (x.kind === 'tarot_reading') out.push({ t: 'Okuman', icon: '◈', label: d.question || 'Soru yazılmamış', sub: d.date || '', key: norm(`${d.question} ${d.note}`), go: { nav: 'readings' } });
      if (x.kind === 'daily_card' && d.note) out.push({ t: 'Notun', icon: '✎', label: d.note.slice(0, 70), sub: d.date, key: norm(d.note), go: { nav: 'calendar' } });
      if (x.kind === 'moon_cycle') out.push({ t: 'Ay Defteri', icon: '☾', label: d.new?.niyet || 'Ay döngüsü', sub: d.cycle, key: norm(JSON.stringify(d)), go: { nav: 'moonbook' } });
      if (x.kind === 'future_letter') out.push({ t: 'Mektup', icon: '✉', label: d.title || 'Kendime', sub: `açılış ${d.openOn}`, key: norm(d.title), go: { nav: 'futureletter' } });
      if (x.kind === 'person') out.push({ t: 'Kişi', icon: '♡', label: d.name, sub: d.date, key: norm(d.name), go: { nav: 'relations' } });
    });
    return out;
  }

  let items = [], sel = 0;
  function results(q) {
    const nq = norm(q).trim(); if (!nq) return [];
    const words = nq.split(/\s+/);
    return items.map(x => { const lab = norm(x.label); let s = words.every(w => x.key.includes(w) || lab.includes(w)) ? 1 : 0; if (!s) return null; if (lab.startsWith(nq)) s += 3; else if (lab.includes(nq)) s += 2; return { x, s }; }).filter(Boolean).sort((a, b) => b.s - a.s).slice(0, 30).map(r => r.x);
  }
  function paint(q) {
    const box = document.querySelector('#searchModal .sr-list'); if (!box) return;
    const list = results(q); sel = Math.min(sel, Math.max(0, list.length - 1));
    box.innerHTML = list.length ? list.map((x, i) => `<button class="sr-item ${i === sel ? 'sel' : ''}" data-sr="${i}"><span class="sr-icon">${x.icon}</span><span><b>${e(x.label)}</b><small>${e(x.t)}${x.sub ? ' · ' + e(x.sub) : ''}</small></span></button>`).join('') : (q.trim() ? '<p class="hint">Sonuç yok. Başka bir kelime dene.</p>' : '<p class="hint">Kart, burç, gezegen, ev, sayfa ya da kendi notlarında ara.</p>');
    box._list = list;
  }
  function go(x) {
    close();
    if (x.go.card) { featureState.libraryCard = x.go.card; navigate('library'); }
    else if (x.go.guide) { window.AyAcademyTab?.('guides'); window.AyOpenGuide?.(x.go.guide); navigate('academy'); }
    else navigate(x.go.nav);
  }
  function open() {
    if (document.getElementById('searchModal')) return;
    items = index(); sel = 0;
    const m = document.createElement('div');
    m.id = 'searchModal'; m.className = 'atlas-overlay sr-overlay';
    m.innerHTML = `<div class="card pad sr-card"><input id="srInput" type="search" placeholder="Ara: Ay, kılıç, Venüs, 7. ev, notların…" autocomplete="off"><div class="sr-list"></div></div>`;
    m.addEventListener('click', ev => { if (ev.target === m) close(); const b = ev.target.closest('[data-sr]'); if (b) go(m.querySelector('.sr-list')._list[+b.dataset.sr]); });
    document.body.appendChild(m);
    const inp = m.querySelector('#srInput');
    inp.addEventListener('input', () => { sel = 0; paint(inp.value); });
    inp.addEventListener('keydown', ev => {
      const list = m.querySelector('.sr-list')._list || [];
      if (ev.key === 'ArrowDown') { sel = Math.min(sel + 1, list.length - 1); paint(inp.value); ev.preventDefault(); }
      else if (ev.key === 'ArrowUp') { sel = Math.max(sel - 1, 0); paint(inp.value); ev.preventDefault(); }
      else if (ev.key === 'Enter' && list[sel]) go(list[sel]);
      else if (ev.key === 'Escape') close();
    });
    paint(''); setTimeout(() => inp.focus(), 30);
  }
  function close() { document.getElementById('searchModal')?.remove(); }

  // Üst çubuğa arama düğmesi
  const tools = document.querySelector('.topbar .top-right, .topbar > div:last-child');
  if (tools && !document.getElementById('searchBtn')) {
    const b = document.createElement('button');
    b.id = 'searchBtn'; b.className = 'soft-btn search-btn'; b.setAttribute('aria-label', 'Ara'); b.innerHTML = '⌕ <span>Ara</span>';
    b.addEventListener('click', open);
    tools.prepend(b);
  }
  document.addEventListener('keydown', ev => { if (ev.key === '/' && !/input|textarea|select/i.test(document.activeElement?.tagName || '')) { ev.preventDefault(); open(); } });
  window.AySearch = { open, norm };
})();
