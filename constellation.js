/*
 * Ay Atlası — Kendi Takımyıldızım.
 *
 * Uygulamada geçirdiğin anlamlı anlar gökyüzünde yıldıza dönüşür. Her ay döngüsü
 * (yeni aydan yeni aya) ayrı bir takımyıldızdır. Tasarım ChatGPT ile birlikte yapıldı:
 *   • Yıldızın yeri kaydın kimliğinden hesaplanır (FNV-1a karması). Böylece eşitleme,
 *     telefon değişimi ya da yeni kayıt eklenmesi eski yıldızların yerini hiç değiştirmez.
 *   • Renk kaydın türüne göre, duygusuna göre değil: üzgün bir gün de neşeli bir gün
 *     kadar değerlidir.
 *       günün kartı → altın · okuma → lavanta (dört uçlu) · Ay Defteri evresi → adaçayı ·
 *       günün notu → gümüş mavi (küçük) · tamamlanan döngü → şampanya (sekiz uçlu, büyük)
 *   • Her yıldız, kendinden önceki en yakın dört kayıttan uzayda en yakın olana ince bir
 *     altın çizgiyle bağlanır (mesafe ≤ 320). Örümcek ağı olmaz.
 *   • Seri kopsa bile hiçbir yıldız kaybolmaz.
 */
(() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DAY = 864e5;
  const nice = d => d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', ...(d.utcDay ? { timeZone: 'UTC' } : {}) }); // utcDay: takvim günü (aşağıda dayOf)

  function hash32(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
    return h >>> 0;
  }
  /* Dokunma alanı 22 birim; yakın komşusu varsa aradaki mesafenin yarısına iner: sonradan çizilen
   * yıldızın saydam alanı yakındaki yıldızın ortasını örtmesin (Codex 12 Ara tur 20: kart yıldızına dokununca not seçiliyordu). */
  let hitPool = [];
  const hitR = s => { let d = Infinity; for (const o of hitPool) if (o !== s) d = Math.min(d, Math.hypot(o.x - s.x, o.y - s.y)); const cap = innerWidth <= 360 ? 49 : innerWidth <= 600 ? 44 : 22; return +Math.max(2, Math.min(cap, d / 2)).toFixed(1); }; // dar ekranda parmak için büyük (eskiden CSS'teydi) // yıldızın kendi çizimi (şekli) de dokunmayı alır; saydam alan yalnız ek
  const pos = id => ({ x: 60 + hash32(`x:${id}`) / 2 ** 32 * 880, y: 50 + hash32(`y:${id}`) / 2 ** 32 * 500 });

  const KINDS = {
    daily:   { label: 'Günün kartı', color: '#e5c486', r: 7, shape: 'star' },
    note:    { label: 'Günün notu', color: '#b9cde6', r: 4, shape: 'dot' },
    reading: { label: 'Tarot okuması', color: '#c3a8e6', r: 8, shape: 'four' },
    moon:    { label: 'Ay Defteri', color: '#a9c9a4', r: 6, shape: 'soft' },
    cycle:   { label: 'Tamamlanan döngü', color: '#f3dfb0', r: 13, shape: 'eight' }
  };

  // Kayıt anı biliniyorsa o an (döngü üyeliği de ona göre: AyMoonbook.belongs); yoksa günün öğlesi (Codex 12 Ara tur 8: 02.00'deki okuma, 03.52'deki yeni aydan önceki döngüdeyken "Önceki" kapalıydı)
  const dateOf = x => Number.isFinite(x.data?.at) ? new Date(x.data.at) : x.data?.date ? new Date(x.data.date + 'T12:00:00') : new Date((x.updated || 0) * 1000);

  // Etikette kaydın kendi günü (data.date) yazılır; çekim anı başka saat diliminde başka güne düşebilir (Codex 12 Ara tur 14)
  // Takvim günü UTC öğlesi olarak tutulup UTC'de yazılır: yerel saatte o gün hiç yoksa (Samoa 30.12.2011) bile etiket kaymaz (Codex 12 Ara tur 15)
  const dayOf = x => /^\d{4}-\d{2}-\d{2}$/.test(x.data?.date || '') ? Object.assign(new Date(x.data.date + 'T12:00:00Z'), { utcDay: true }) : dateOf(x);
  // Tüm kayıtları yıldız listesine çevir.
  function allStars() {
    const out = [];
    const items = typeof state !== 'undefined' ? state.items.filter(x => !x.deleted) : [];
    for (const x of items) {
      if (x.kind === 'daily_card') {
        out.push({ id: x.id, kind: 'daily', date: dateOf(x), shown: dayOf(x), item: x });
        // Not yıldızı kartın bir saat yanına çizilir; etiketi kartın gününü söyler (gece 23.45 notu ertesi gün görünmesin, Codex 12 Ara tur 13)
        if (x.data.note) out.push({ id: x.id + ':note', kind: 'note', date: new Date(dateOf(x).getTime() + 3600e3), shown: dayOf(x), item: x });
      } else if (x.kind === 'tarot_reading') {
        out.push({ id: x.id, kind: 'reading', date: dateOf(x), item: x });
      } else if (x.kind === 'moon_cycle' && window.AyMoonbook) {
        let cyc; try { cyc = window.AyMoonbook.cycleOf(x.id); } catch { continue; }
        if (!cyc) continue;
        const P = window.AyMoonbook.PHASES;
        let filled = 0;
        P.forEach((p, i) => {
          if (Object.values(x.data[p.key] || {}).some(Boolean)) { filled++; out.push({ id: `${x.id}:${p.key}`, kind: 'moon', date: cyc.times[i], item: x, phase: p }); }
        });
        if (filled === 4) out.push({ id: `${x.id}:seal`, kind: 'cycle', date: new Date(cyc.end.getTime() - 3600e3), item: x });
      }
    }
    return out.map(s => ({ ...s, ...pos(s.id) }));
  }

  function links(stars) {
    const sorted = [...stars].sort((a, b) => a.date - b.date || a.id.localeCompare(b.id));
    const lines = [];
    sorted.forEach((s, i) => {
      const prev = sorted.slice(Math.max(0, i - 4), i);
      let best = null, bd = Infinity;
      prev.forEach(p => { const d = Math.hypot(p.x - s.x, p.y - s.y); if (d < bd) { bd = d; best = p; } });
      if (best && bd <= 320) lines.push([best, s]);
    });
    return lines;
  }

  function shape(s) {
    const k = KINDS[s.kind], { x, y } = s, r = k.r;
    const pts = (n, R, r2) => Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI * i / n - Math.PI / 2, rr = i % 2 ? r2 : R; return `${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`; }).join(' ');
    const glow = `<circle cx="${x}" cy="${y}" r="${r * 2.6}" fill="${k.color}" opacity=".12"/>`;
    if (k.shape === 'four') return glow + `<polygon points="${pts(4, r * 1.5, r * .45)}" fill="${k.color}"/>`;
    if (k.shape === 'eight') return glow + `<polygon points="${pts(8, r * 1.4, r * .55)}" fill="${k.color}"/><circle cx="${x}" cy="${y}" r="${r * .45}" fill="#fff" opacity=".7"/>`;
    if (k.shape === 'star') return glow + `<polygon points="${pts(5, r * 1.35, r * .55)}" fill="${k.color}"/>`;
    if (k.shape === 'soft') return `<circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="${k.color}" opacity=".18"/><circle cx="${x}" cy="${y}" r="${r * .9}" fill="${k.color}"/>`;
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${k.color}" opacity=".9"/>`;
  }

  let offset = 0;      // 0: bu döngü, 1: önceki, ...
  let picked = null;   // seçili yıldız kimliği

  function renderConstellation() {
    const now = new Date();
    let cyc = window.AyMoonbook.cycleAt(now);
    for (let i = 0; i < offset; i++) cyc = window.AyMoonbook.cycleAt(new Date(cyc.start.getTime() - DAY));
    if (!offset) window.AyLive?.(+cyc.end); // açıkken yeni ay gelirse yeni döngüye geçer (9 Ara yeni ay eskime sondası)
    const all = allStars();
    // Kart, not ve okuma Ay Defteri'yle aynı kurala göre döngüye girer.
    const inCyc = s => ['daily', 'note', 'reading'].includes(s.kind) ? window.AyMoonbook.belongs(s.item, cyc) : s.date >= cyc.start && s.date < cyc.end;
    const stars = all.filter(inCyc);
    const lines = links(stars);
    const sel = stars.find(s => s.id === picked);
    const counts = Object.keys(KINDS).map(k => [k, stars.filter(s => s.kind === k).length]).filter(([, n]) => n);
    // Önceki döngülerde gerçekten yıldız var mı: bu döngüye sayılan kayıt öğle saati yüzünden "daha eski" sayılmaz (Codex 12 Ara tur 9)
    const hasOlder = all.some(s => !inCyc(s) && s.date.getTime() < cyc.end.getTime() && (s.date < cyc.start || (s.item?.data?.date && s.item.data.date < iso(cyc.start))));

    const detail = sel ? (() => {
      const it = sel.item, k = KINDS[sel.kind];
      let body = '';
      if (sel.kind === 'daily' || sel.kind === 'note') {
        const c = deck.find(y => y.id === it.data.card);
        body = `${c ? `<button class="mb-card const-thumb" data-open-card="${e(c.id)}"><img src="${e(c.image)}" alt="${e(c.name)}"></button><b>${e(c.name)}</b>` : ''}${it.data.note ? `<p>“${e(it.data.note)}”</p>` : ''}`;
      } else if (sel.kind === 'reading') {
        body = `<b>${e(it.data.question || 'Sorulmamış bir soru')}</b><p>${it.data.cards.map(id => e(deck.find(y => y.id === id)?.name || id)).join(' · ')}</p>${it.data.note ? `<p>“${e(it.data.note)}”</p>` : ''}`;
      } else if (sel.kind === 'moon') {
        const first = Object.values(it.data[sel.phase.key] || {}).find(Boolean);
        body = `<b>${e(sel.phase.name)} · ${e(sel.phase.title)}</b>${first ? `<p>“${e(first)}”</p>` : ''}<button class="link-btn" data-const-mb="${e(it.id)}" data-const-mb-p="${window.AyMoonbook.PHASES.findIndex(p => p.key === sel.phase.key)}">Ay Defteri'nde aç ↗</button>`;
      } else if (sel.kind === 'cycle') {
        body = `<span class="ay-seal big"></span><b>Ay Mührü</b>${it.data.new?.niyet ? `<p>Niyetin: “${e(it.data.new.niyet)}”</p>` : ''}`;
      }
      return `<div class="const-detail"><div class="eyebrow" style="color:${k.color}">${k.label.toLocaleUpperCase('tr-TR')} · ${e(nice(sel.shown || sel.date))}</div>${body}</div>`;
    })() : `<p class="hint const-hint">${stars.length ? 'Bir yıldıza dokun; o anın kartı ve notu açılsın.' : 'Bu döngüde henüz yıldız yok. Günün kartını çek, bir okuma kaydet ya da Ay Defteri\'ne yaz; gökyüzün dolmaya başlasın.'}</p>`;

    return `${header('KİŞİSEL GÖKYÜZÜ', 'Takımyıldızım ✧', 'Her anlamlı an gökyüzünde bir yıldız olur. Her ay döngüsü ayrı bir takımyıldız; hiçbir yıldız kaybolmaz.')}
<div class="card pad const-card">
<div class="const-head"><div><div class="eyebrow">${offset ? 'GEÇMİŞ DÖNGÜ' : 'BU DÖNGÜ'}</div><h2 class="card-title">${nice(cyc.start)} – ${nice(cyc.end)}</h2></div>
<div class="const-nav"><button class="soft-btn" data-const-move="1" ${hasOlder ? '' : 'disabled'}>← Önceki</button><button class="soft-btn" data-const-move="-1" ${offset ? '' : 'disabled'}>Sonraki →</button></div></div>
<svg class="const-sky" viewBox="0 0 1000 600" role="group" aria-label="${stars.length} yıldızlı takımyıldız">
<defs><radialGradient id="constBg" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#1a2244" stop-opacity=".9"/><stop offset="1" stop-color="#060914" stop-opacity=".95"/></radialGradient></defs>
<rect width="1000" height="600" fill="url(#constBg)"/>
${Array.from({ length: 70 }, (_, i) => { const p = pos(`bg:${cyc.start.getTime()}:${i}`); return `<circle cx="${p.x.toFixed(0)}" cy="${p.y.toFixed(0)}" r="${(hash32('r' + i) % 3) * .4 + .5}" fill="#fff" opacity=".25"/>`; }).join('')}
${lines.map(([a, b]) => `<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" stroke="#e5c486" stroke-width="1.2" opacity=".3"/>`).join('')}
${(hitPool = stars, '')}${stars.map(s => `<g class="const-star ${s.id === picked ? 'picked' : ''}" data-const-star="${e(s.id)}" tabindex="0" role="button" aria-pressed="${s.id === picked}" aria-label="${e(KINDS[s.kind].label)} · ${e(nice(s.shown || s.date))}">${shape(s)}<circle class="const-hit" cx="${s.x}" cy="${s.y}" r="${hitR(s)}" fill="transparent"/></g>`).join('')}
</svg>
<div class="const-legend">${counts.length ? counts.map(([k, n]) => `<span><i style="background:${KINDS[k].color}"></i>${KINDS[k].label} · ${n}</span>`).join('') : ''}<span class="const-total">${stars.length} anlamlı an</span></div>
${detail}
</div>`;
  }

  document.addEventListener('click', event => {
    // Yıldızın kendi döngüsü ve evresi açılır (Codex tur 4: geçmiş döngünün yıldızı bugünkü döngüyü açıyordu).
    const mb = event.target.closest('[data-const-mb]');
    if (mb) { window.AyMoonbook.show(mb.dataset.constMb, +mb.dataset.constMbP); return; }
    const st = event.target.closest('[data-const-star]');
    if (st) { picked = picked === st.dataset.constStar ? null : st.dataset.constStar; render(); return; }
    const mv = event.target.closest('[data-const-move]');
    if (mv) { offset = Math.max(0, offset + Number(mv.dataset.constMove)); picked = null; render(); }
  });
  // Klavye: yıldızda Enter ya da Boşluk tıklama yerine geçer; çizimden sonra odak aynı yıldızda kalır.
  document.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const st = event.target.closest?.('[data-const-star]'); if (!st) return;
    event.preventDefault();
    const id = st.dataset.constStar;
    picked = picked === id ? null : id; render();
    [...document.querySelectorAll('[data-const-star]')].find(x => x.dataset.constStar === id)?.focus();
  });

  window.AY_VIEWS = Object.assign(window.AY_VIEWS || {}, { constellation: renderConstellation });
  if (typeof navItems !== 'undefined' && !navItems.some(x => x[0] === 'constellation')) {
    const i = navItems.findIndex(x => x[0] === 'moonbook');
    navItems.splice(i + 1, 0, ['constellation', '✧', 'Takımyıldızım']);
  }
  if (typeof navigate === 'function') {
    const baseNav = navigate;
    navigate = function (view) { if (view !== 'constellation') { offset = 0; picked = null; } return baseNav.apply(this, arguments); };
  }
})();
