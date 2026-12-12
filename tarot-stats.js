/*
 * Ay Atlası — tarot istatistikleri ve koleksiyon (ChatGPT listesi K18, K22, K23).
 * Okuma defteri sayfasının başına:
 *   • En sık çıkan kartlar, düz/ters oranı, Büyük/Küçük Arkana ve grup dağılımı
 *   • Koleksiyon: 78 kartın kaçını (okuma ya da günün kartı olarak) gördüğün; görmediklerin soluk
 *   • Okumaları yıldızlayıp yalnızca favorileri gösterme
 */
(() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let onlyFav = false, showCol = false, cardF = null;
  function stats() {
    const reads = live('tarot_reading'), dailies = live('daily_card');
    const count = {}, revs = { up: 0, rev: 0 };
    reads.forEach(r => r.data.cards.forEach(id => { count[id] = (count[id] || 0) + 1; (Array.isArray(r.data.reversed) ? r.data.reversed : []).includes(id) ? revs.rev++ : revs.up++; }));
    dailies.forEach(d => { count[d.data.card] = (count[d.data.card] || 0) + 1; revs.up++; });
    Object.keys(count).forEach(id => { if (!deck.some(c => c.id === id)) delete count[id]; });
    const total = Object.values(count).reduce((a, b) => a + b, 0);
    if (!total) return '';
    const top = Object.entries(count).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const groups = {}; Object.entries(count).forEach(([id, n]) => { const g = deck.find(c => c.id === id)?.group || '?'; groups[g] = (groups[g] || 0) + n; });
    const seen = new Set(Object.keys(count));
    return `<div class="card pad ts-card letter-card"><div class="eyebrow">KART İSTATİSTİKLERİN · ${reads.length} OKUMA · ${dailies.length} GÜNÜN KARTI</div>
<div class="mt-stats"><div><b>${seen.size}/78</b><small>Keşfedilen kart</small></div><div><b>${total}</b><small>Toplam çekiliş</small></div><div><b>%${Math.round(revs.rev / Math.max(1, revs.up + revs.rev) * 100)}</b><small>Ters gelen</small></div><div><b>%${Math.round((groups['Büyük Arkana'] || 0) / total * 100)}</b><small>Büyük Arkana</small></div></div>
<h3 class="ap-sub">En sık gelen kartlar</h3><div class="cal-top">${top.map(([id, n]) => { const c = deck.find(x => x.id === id); return `<button class="sym-card" data-open-card="${e(id)}"><img src="${e(c.image)}" alt=""><span><b>${e(c.name)}</b><small>${n} kez · ${e(window.AY_MEANINGS?.[id]?.anahtar.slice(0, 3).join(', ') || '')}</small></span></button>`; }).join('')}</div>
<div class="ap-bars">${Object.entries(groups).sort((a, b) => b[1] - a[1]).map(([g, n]) => `<div class="cal-bar"><span>${e(g)}</span><i style="--w:${Math.round(n / total * 100)}%;--mc:var(--gold)"></i><b>${n}</b></div>`).join('')}</div>
<div class="ob-choice"><button class="soft-btn" data-ts-col>${showCol ? 'Koleksiyonu gizle' : '✦ Koleksiyonumu göster'}</button><label class="motion-setting"><input type="checkbox" id="tsFav" ${onlyFav ? 'checked' : ''}> Yalnızca favori okumalar</label></div>
${showCol ? `<div class="ts-col">${deck.map(c => `<button class="ts-c ${seen.has(c.id) ? 'seen' : ''}" data-open-card="${e(c.id)}" title="${e(c.name)}${seen.has(c.id) ? '' : ' · henüz gelmedi'}"><img src="${e(c.image)}" alt="" loading="lazy"></button>`).join('')}</div><p class="hint">Soluk kartlar henüz okumalarında ya da günün kartında gelmedi.</p>` : ''}</div>`;
  }
  function enhance() {
    if (typeof state === 'undefined' || state.view !== 'readings') return;
    const inner = document.querySelector('#content .content-inner');
    if (!inner || inner.querySelector('.ts-card')) return;
    const html = stats(); if (html) inner.querySelector('.readings-grid')?.insertAdjacentHTML('beforebegin', html);
    // Karttan gelindi: yalnız o kartın çıktığı okumalar
    const fc = cardF && deck.find(c => c.id === cardF), hits = fc ? window.AyCardReads(cardF) : [];
    if (fc) inner.querySelector('.readings-grid')?.insertAdjacentHTML('beforebegin', `<div class="card pad ts-filtre"><p><b>${e(fc.name)}</b> ${hits.length ? `${hits.length} okumanda çıktı.` : 'hiçbir okumanda çıkmadı.'}</p><button class="soft-btn" data-ts-all>Bütün okumaları göster</button></div>`);
    // Yıldız düğmeleri
    const favs = new Set(state.settings.fav_readings || []);
    const reads = live('tarot_reading').sort((a, b) => b.updated - a.updated);
    inner.querySelectorAll('.saved-reading').forEach(card => {
      const del = card.querySelector('[data-delete-reading]'); const id = del?.dataset.deleteReading; if (!id) return;
      const on = favs.has(id);
      del.insertAdjacentHTML('beforebegin', `<button class="mini-btn ts-star ${on ? 'on' : ''}" data-ts-fav="${e(id)}" aria-pressed="${on}">${on ? '★' : '☆'} Favori</button> `);
      if ((onlyFav && !on) || (fc && !hits.includes(id))) card.remove();
    });
    // Filtreler (kart, favori) birlikte hiçbir okumayla eşleşmiyorsa liste boş kalmaz, söylenir (Codex 12 Ara tur 19)
    const grid = inner.querySelector('.readings-grid');
    if ((onlyFav || fc) && grid && reads.length && !grid.querySelector('.saved-reading')) grid.insertAdjacentHTML('beforeend', `<div class="empty ts-bos"><span>✧</span><p>Seçili filtrelerle eşleşen okuma yok${onlyFav && fc ? ` (${e(fc.name)} ve yalnızca favoriler)` : ''}.</p><button class="soft-btn" data-ts-all>Bütün okumaları göster</button></div>`);
  }
  document.addEventListener('click', async ev => {
    if (ev.target.closest('[data-ts-all]')) { cardF = null; onlyFav = false; render(); document.querySelector('.readings-grid')?.scrollIntoView({ block: 'start' }); return; }
    const cr = ev.target.closest('[data-card-reads]'); if (cr) { window.AyGo('readings', { card: cr.dataset.cardReads }); return; }
    if (ev.target.closest('[data-ts-col]')) { showCol = !showCol; render(); return; }
    const f = ev.target.closest('[data-ts-fav]');
    // Ekranda görülenin tersi istenir (bayat ekran depodaki son hâli ters çevirip başka sekmenin favorisini silmesin, Codex 12 Ara tur 14)
    if (f) { const { settings } = await window.localApi('setting_at', { path: 'fav_readings/' + f.dataset.tsFav, value: f.getAttribute('aria-pressed') !== 'true' }); state.settings = settings; render(); } // tek adımda: eşitlemeyle gelen başka favori silinmez (GPT)
  });
  window.AyCardReads = id => live('tarot_reading').filter(x => (x.data.cards || []).includes(id)).map(x => x.id);
  window.AY_PLACE = Object.assign(window.AY_PLACE || {}, { readings: {
    get: () => ({ card: cardF, fav: onlyFav }),
    set: v => { cardF = v?.card || null; onlyFav = !!v?.fav; },
    el: v => (v.card ? document.querySelector('.ts-filtre') : v.id && [...document.querySelectorAll('[data-delete-reading]')].find(b => b.dataset.deleteReading === v.id)?.closest('.saved-reading'))
  } });
  if (typeof navigate === 'function') { const baseNav = navigate; navigate = function (v) { if (v !== 'readings') cardF = null; return baseNav.apply(this, arguments); }; }
  document.addEventListener('change', ev => { if (ev.target.id === 'tsFav') { onlyFav = ev.target.checked; render(); } });
  if (typeof render === 'function') { const base = render; render = function () { const out = base.apply(this, arguments); enhance(); return out; }; }
})();
