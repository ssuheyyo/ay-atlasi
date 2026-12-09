/*
 * Ay Atlası — fiziksel deste modu (ChatGPT listesi K15).
 * Kendi elindeki tarot destesiyle okuma yapanlar için: Tarot sayfasında "Kendi destemden çektim"
 * düğmesi, seçili açılımın her konumu için kart seçme penceresi açar (78 kart, gruplara ayrılmış,
 * her kart için "ters" işareti). Onaylanınca okuma, uygulamanın çektiği kartlarla aynı biçimde
 * açılır; yorumlar, kaydetme ve paylaşma aynen çalışır. Soru yazmak burada da zorunludur.
 */
(() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function options() {
    const groups = [];
    deck.forEach(c => { let g = groups.find(x => x.name === c.group); if (!g) groups.push(g = { name: c.group, cards: [] }); g.cards.push(c); });
    return '<option value="">Kart seç…</option>' + groups.map(g => `<optgroup label="${e(g.name)}">${g.cards.map(c => `<option value="${e(c.id)}">${e(c.name)}</option>`).join('')}</optgroup>`).join('');
  }
  function open() {
    if ((mystic.question || '').trim().length < 3) {
      toast('Önce aklındaki soruyu yaz. Kartlar bir soruya cevap verir.');
      const t = document.getElementById('tarotQuestion'); if (t) { t.focus(); t.classList.add('q-need'); setTimeout(() => t.classList.remove('q-need'), 1800); }
      return;
    }
    if (mystic.spreadType === 'paths' && !((mystic.optA || '').trim() && (mystic.optB || '').trim())) {
      toast('İki yol açılımı için iki seçeneği de yaz.');
      const t = document.getElementById((mystic.optA || '').trim() ? 'optB' : 'optA'); if (t) { t.focus(); t.classList.add('q-need'); setTimeout(() => t.classList.remove('q-need'), 1800); }
      return;
    }
    const P = spreadOf().positions, opts = options();
    const m = document.createElement('div');
    m.id = 'physModal'; m.className = 'atlas-overlay';
    m.innerHTML = `<div class="card pad phys-card"><div class="eyebrow">KENDİ DESTEN · ${P.length} KART</div><h2 class="card-title">✋ Çektiğin kartları gir</h2>
<p class="hint">Kartları açılımdaki sırayla seç. Kart ters geldiyse "Ters" kutusunu işaretle.</p>
<div class="phys-rows">${P.map((p, i) => `<div class="phys-row"><span class="phys-pos"><b>${i + 1}</b>${e(p[0])}</span><select data-phys="${i}" aria-label="${i + 1}. kart: ${e(p[0])}">${opts}</select><label class="phys-rev"><input type="checkbox" data-phys-rev="${i}" aria-label="${i + 1}. kart ters geldi"> Ters</label></div>`).join('')}</div>
<div class="ob-choice"><button class="soft-btn" data-phys-cancel>Vazgeç</button><button class="primary-btn" data-phys-ok>✦ Kartlarımı aç</button></div></div>`;
    document.body.appendChild(m);
    m.querySelector('select')?.focus();
  }
  function confirm() {
    const m = document.getElementById('physModal'); if (!m) return;
    const ids = [...m.querySelectorAll('[data-phys]')].map(s => s.value);
    if (ids.some(x => !x)) { toast('Her konum için bir kart seç.'); m.querySelector('[data-phys] option:checked[value=""]')?.parentElement?.focus(); return; }
    if (new Set(ids).size !== ids.length) { toast('Aynı kart iki kez seçilmiş; bir destede her kart bir kez bulunur.'); return; }
    const orient = {};
    m.querySelectorAll('[data-phys-rev]').forEach(cb => { orient[ids[+cb.dataset.physRev]] = cb.checked; });
    // Yeni okuma: normal çekilişteki gibi önceki okumanın notu ve paylaşım seçimi taşınmaz (Codex).
    mystic.savedId = null; mystic.note = ''; mystic.shareQ = false; mystic.selected = ids; mystic.orient = orient; mystic.spread = ids.slice();
    mystic.stage = 'revealed'; mystic.revealed = true;
    m.remove();
    render();
    toast('Kartların açıldı ✦ Okumanı kaydetmeyi unutma.');
    document.querySelector('.reading-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function enhance() {
    if (typeof state === 'undefined' || state.view !== 'tarot' || mystic.stage !== 'ready') return;
    const start = document.querySelector('#content [data-ritual="start"]');
    if (!start || document.querySelector('[data-phys-open]')) return;
    start.insertAdjacentHTML('afterend', `<button class="soft-btn phys-open" data-phys-open>✋ Kendi destemden çektim</button>`);
  }
  document.addEventListener('click', ev => {
    if (ev.target.closest('[data-phys-open]')) { open(); return; }
    if (ev.target.closest('[data-phys-ok]')) { confirm(); return; }
    if (ev.target.closest('[data-phys-cancel]') || ev.target.id === 'physModal') document.getElementById('physModal')?.remove();
  });
  if (typeof render === 'function') { const base = render; render = function () { const out = base.apply(this, arguments); enhance(); return out; }; }
})();
