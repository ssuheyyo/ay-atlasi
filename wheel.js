/*
 * Ay Atlası — etkileşimli harita çarkı (ChatGPT listesi B01–B06, B08, U33).
 *
 * Sitenin basit çarkının (renderWheel) yerine profesyonel çark:
 *   • Yükselen solda (saat 9), burçlar saat yönünün tersine ilerler — astrolojinin standart görünümü.
 *   • Burç halkası 5°/1° derece çentikleriyle; seçilen ev sistemine göre ev çizgileri ve numaraları.
 *   • ASC, DSC, MC, IC eksenleri.
 *   • Gezegen sembolleri birbirine binmez: yakın olanlar aralanır, gerçek dereceyi ince bir çizgi gösterir (B04).
 *   • Ortada açı çizgileri: kavuşum altın, uyumlu açılar mavi, zorlayıcı açılar kırmızımsı.
 *   • Gezegene dokununca altında ayrıntı paneli: burç, derece, ev, retro, açıları ve yorumu (B02).
 *   • Yakınlaştırma düğmeleri (B05) ve "bugünün gökyüzü" dış halkası ile çift çark (B06, transit).
 * Renkler temadan gelir. Çarktaki her bilgi sayfadaki tablolarda da metin olarak bulunur (U33).
 */
(() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const n360 = x => ((x % 360) + 360) % 360, R = Math.PI / 180;
  // Çarkın açı çizgileri haritanın tek açı kuralından (mystic.js natalAspectTypes); yalnız çizgi rengi burada.
  const CLS = { Kavuşum: 'conj', Altmışlık: 'soft', Kare: 'hard', Üçgen: 'soft', Karşıt: 'hard' };
  const ASP = natalAspectTypes.map(([name, ex, orb]) => [name, ex, orb, CLS[name]]);
  let zoom = 1, showTransit = false, sel = null, lastChart = null, lastOuter = null, lastLabel = '';

  // Yakın gezegenleri arala: en az `gap` derece aralık
  function spread(lons, gap) {
    const idx = lons.map((l, i) => ({ l: n360(l), i })).sort((a, b) => a.l - b.l), n = idx.length;
    // Çember: sıra en geniş boş yayın arkasından başlar; 359° ile 1° de komşu sayılıp aralanır (Codex 11 Ara: Balık–Koç sınırında Güneş ve Neptün üst üsteydi).
    let s = 0, w = -1; for (let k = 0; k < n; k++) { const g = k ? idx[k].l - idx[k - 1].l : idx[0].l + 360 - idx[n - 1].l; if (g > w) { w = g; s = k; } }
    const ord = [...idx.slice(s), ...idx.slice(0, s)], out = ord.map((x, k) => k >= n - s ? x.l + 360 : x.l);
    for (let pass = 0; pass < 6; pass++) for (let k = 1; k < out.length; k++) if (out[k] - out[k - 1] < gap) { const mid = (out[k] + out[k - 1]) / 2; out[k - 1] = mid - gap / 2; out[k] = mid + gap / 2; }
    const res = []; ord.forEach((x, k) => { res[x.i] = n360(out[k]); }); return res;
  }

  function wheel(c, outer = null, outerLabel = '') {
    lastChart = c; lastOuter = outer; lastLabel = outerLabel;
    const S = 520, C = S / 2, rOut = 248, rZod = 214, rHouse = 178, rPl = 150, rAsp = 112;
    const unknown = !!c.profile?.unknownTime || !Number.isFinite(c.asc) || !Number.isFinite(c.mc); // yeri eksikse açılar ve evler de yok
    const asc = unknown ? 0 : c.asc;
    const ang = lon => (180 + (lon - asc)) * R; // ekrandaki açı (x = C + r·cos, y = C - r·sin)
    const P = (r, lon) => [C + r * Math.cos(ang(lon)), C - r * Math.sin(ang(lon))];
    const f = n => n.toFixed(1);
    let svg = '';
    // Halkalar
    svg += `<circle cx="${C}" cy="${C}" r="${rOut}" class="wh-ring-outer"/><circle cx="${C}" cy="${C}" r="${rZod}" class="wh-ring"/><circle cx="${C}" cy="${C}" r="${rHouse}" class="wh-ring-soft"/><circle cx="${C}" cy="${C}" r="${rAsp}" class="wh-ring-soft"/>`;
    // Burç dilimleri, çentikler, semboller
    for (let i = 0; i < 12; i++) {
      const [x1, y1] = P(rZod, i * 30), [x2, y2] = P(rOut, i * 30);
      svg += `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" class="wh-div"/>`;
      const [tx, ty] = P((rZod + rOut) / 2, i * 30 + 15);
      svg += `<text x="${f(tx)}" y="${f(ty)}" class="wh-sign wh-${signs[i][2]}">${signs[i][1]}\uFE0E</text>`;
      for (let d = 1; d < 30; d++) { const L = d % 10 === 0 ? 9 : d % 5 === 0 ? 6 : 3; const [a1, b1] = P(rZod, i * 30 + d), [a2, b2] = P(rZod + L, i * 30 + d); svg += `<line x1="${f(a1)}" y1="${f(b1)}" x2="${f(a2)}" y2="${f(b2)}" class="wh-tick"/>`; }
    }
    // Evler
    if (!unknown && window.AyAstroEngine) {
      let cs; try { cs = window.AyAstroEngine.cuspsFor(c, state.settings.house_system || 'whole'); } catch { cs = window.AyAstroEngine.cuspsFor(c, 'whole'); }
      cs.forEach((cu, i) => {
        const [x1, y1] = P(rAsp, cu), [x2, y2] = P(rZod, cu);
        svg += `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" class="${i % 3 === 0 ? 'wh-axis' : 'wh-cusp'}"/>`;
        const next = cs[(i + 1) % 12], mid = cu + n360(next - cu) / 2, [hx, hy] = P(rAsp + 14, mid);
        svg += `<text x="${f(hx)}" y="${f(hy)}" class="wh-hnum">${i + 1}</text>`;
      });
      [['ASC', c.asc], ['DSC', n360(c.asc + 180)], ['MC', c.mc], ['IC', n360(c.mc + 180)]].forEach(([l, v]) => { const [x, y] = P(rOut + 14, v); svg += `<text x="${f(x)}" y="${f(y)}" class="wh-angle">${l}</text>`; });
    }
    // Açı çizgileri
    const pts = c.points;
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      for (const [name, ex, orb, cls] of ASP) if (holdsDay(pts[i], pts[j], ex, orb)) {
        if (ex === 0) break;
        const [x1, y1] = P(rAsp, pts[i].lon), [x2, y2] = P(rAsp, pts[j].lon);
        const on = sel !== null && (sel === i || sel === j);
        svg += `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" class="wh-asp wh-${cls} ${on ? 'on' : sel !== null ? 'dim' : ''}"><title>${e(pts[i].name)} ${e(name)} ${e(pts[j].name)}</title></line>`;
        break;
      }
    }
    // Gezegenler (aralanmış)
    const disp = spread(pts.map(p => p.lon), 7);
    pts.forEach((p, i) => {
      const [tx, ty] = P(rZod, p.lon), [lx, ly] = P(rZod - 10, p.lon), [sx, sy] = P(rPl, disp[i]), [dx, dy] = P(rPl - 22, disp[i]);
      svg += `<line x1="${f(tx)}" y1="${f(ty)}" x2="${f(lx)}" y2="${f(ly)}" class="wh-ptick"/><line x1="${f(lx)}" y1="${f(ly)}" x2="${f(sx)}" y2="${f(sy)}" class="wh-plead"/>`;
      svg += `<g class="wh-planet ${sel === i ? 'sel' : ''}" data-wp="${i}" tabindex="0" role="button" aria-label="${e(p.name)} ${e(posText(p))}"><circle cx="${f(sx)}" cy="${f(sy)}" r="13" class="wh-pbg"/><text x="${f(sx)}" y="${f(sy)}" class="wh-psym">${p.symbol}</text><text x="${f(dx)}" y="${f(dy)}" class="wh-pdeg">${p.text ? '≈' : p.degShort || `${Math.floor(p.lon % 30)}°`}</text></g>`;
    });
    // Dış halka: bugünün gökyüzü (transit çift çark)
    if (showTransit && !outer) window.AyLive?.(Date.now() + 5 * 60e3); // bugünün gökyüzü halkası açık kaldıkça 5 dakikada bir yenilenir
    if (showTransit || outer) {
      const tr = outer || skyAt(new Date()), tdisp = spread(tr.map(p => p.lon), 6.5);
      tr.forEach((p, i) => { const [x, y] = P(rOut + 34, tdisp[i]), [a, b] = P(rOut, p.lon), [a2, b2] = P(rOut + 20, tdisp[i]); svg += `<line x1="${f(a)}" y1="${f(b)}" x2="${f(a2)}" y2="${f(b2)}" class="wh-tlead"/><text x="${f(x)}" y="${f(y)}" class="wh-tsym"><title>${outer ? e(outerLabel) : 'Bugün'} ${e(p.name)} ${e(posText(p))}</title>${p.symbol}</text>`; });
    }
    const pad = showTransit || outer ? 60 : 30;
    const view = `${-pad} ${-pad} ${S + 2 * pad} ${S + 2 * pad}`;
    // Ayrıntı paneli
    let detail = '<p class="hint wh-hint">Bir gezegene dokun: burcu, ' + (unknown ? '' : 'evi, ') + 'açıları ve anlamı burada açılsın.</p>';
    if (sel !== null && pts[sel]) {
      const p = pts[sel];
      // Yön haritanın öbür yerleriyle aynı kuraldan: doğum anı; saat bilinmiyor ve o gün yön değiştiyse kesin değil (astro-engine motion)
      const mv = window.AyAstroEngine?.motion ? window.AyAstroEngine.motion(c, p.key) : (((astronomyPosition(p.key, new Date(c.date.getTime() + 6e4)) - p.lon + 540) % 360) - 180 < 0 ? 'retro' : 'direct');
      let house = '';
      if (!unknown && window.AyAstroEngine) { let cs; try { cs = window.AyAstroEngine.cuspsFor(c, state.settings.house_system || 'whole'); } catch { cs = window.AyAstroEngine.cuspsFor(c, 'whole'); } house = window.AyAstroEngine.houseIn(p.lon, cs); }
      const asps = pts.map((q, j) => { if (j === sel) return null; const d = angleDiff(p.lon, q.lon); const a = ASP.find(([, ex, orb]) => holdsDay(p, q, ex, orb)), day = a && dayAspect(p, q, a[1]); return a ? `${q.symbol} ${e(q.name)} · ${e(a[0])} (${day ? `${day.min.toFixed(1)}–${day.max.toFixed(1)}°` : p.text || q.text ? 'yaklaşık' : Math.abs(d - a[1]).toFixed(1) + '°'})` : null; }).filter(Boolean);
      detail = `<div class="wh-detail"><b>${p.symbol} ${e(p.name)} · ${e(posText(p))}${house ? ` · ${house}. ev` : ''}${mv === 'retro' ? ' · ℞ retro' : mv === 'unsure' ? ' · ℞? yön o gün değişti' : ''}</b>
<p>${typeof pointMeaning === 'function' ? e(pointMeaning(p)) : ''}</p>${house ? `<p class="ap-dig">${house}. ev: ${e(houseTopics[house - 1])}</p>` : ''}
${asps.length ? `<div class="ta-sky">${asps.map(a => `<span>${a}</span>`).join('')}</div>` : '<p class="hint">Ana açısı yok.</p>'}</div>`;
    }
    return `<div class="wh-wrap"><div class="wh-tools"><button class="mini-btn" data-wh-zoom="-1" aria-label="Uzaklaştır">−</button><button class="mini-btn" data-wh-zoom="1" aria-label="Yakınlaştır">+</button>${outer ? '' : `<label class="motion-setting"><input type="checkbox" id="whTransit" ${showTransit ? 'checked' : ''}> Dışta bugünün gökyüzü</label>`}</div>
<div class="wh-scroll"><svg class="wh-svg" viewBox="${view}" style="width:${Math.round(zoom * 100)}%" role="img" aria-label="Doğum haritası çarkı; konumların tamamı aşağıdaki tablolarda da yazılı">${svg}</svg></div>
<div class="wh-legend"><span class="l-conj">━ kavuşum</span><span class="l-soft">━ uyumlu</span><span class="l-hard">━ zorlayıcı</span>${outer ? `<span>İç halka: sen · dış halka: ${e(outerLabel)}</span>` : showTransit ? '<span>Dış halka: bugün</span>' : ''}</div>
<div id="whDetail">${detail}</div></div>`;
  }

  if (typeof renderWheel === 'function') renderWheel = c => wheel(c);
  window.AyWheel = { wheel };

  document.addEventListener('click', ev => {
    const p = ev.target.closest('[data-wp]');
    if (p) { const i = +p.dataset.wp; sel = sel === i ? null : i; rerender(); return; }
    const z = ev.target.closest('[data-wh-zoom]');
    if (z) { zoom = Math.max(1, Math.min(2.5, zoom + 0.5 * +z.dataset.whZoom)); rerender(); }
  });
  document.addEventListener('change', ev => { if (ev.target.id === 'whTransit') { showTransit = ev.target.checked; rerender(); } });
  document.addEventListener('keydown', ev => { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.closest?.('[data-wp]')) { ev.preventDefault(); ev.target.closest('[data-wp]').dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
  // Bütün sayfayı yeniden çizmeden sadece çarkı yenile
  function rerender() {
    const box = document.querySelector('.wh-wrap');
    if (!box || !lastChart) { render(); return; }
    const scroll = box.querySelector('.wh-scroll'), sx = scroll?.scrollLeft, sy = scroll?.scrollTop;
    // Klavyeyle seçilen gezegen (ya da yakınlaştırma düğmesi) çark yenilenince odağı korur (Codex 12 Ara tur 8: odak gövdeye düşüyordu)
    const f = document.activeElement, keep = f && box.contains(f) ? (f.dataset?.wp != null ? `[data-wp="${f.dataset.wp}"]` : f.dataset?.whZoom != null ? `[data-wh-zoom="${f.dataset.whZoom}"]` : f.id ? '#' + CSS.escape(f.id) : null) : null;
    box.outerHTML = wheel(lastChart, lastOuter, lastLabel);
    const s2 = document.querySelector('.wh-scroll'); if (s2) { s2.scrollLeft = sx || 0; s2.scrollTop = sy || 0; }
    if (keep) document.querySelector('.wh-wrap ' + keep)?.focus({ preventScroll: true });
  }
})();
