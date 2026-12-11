/*
 * Ay Atlası — gökyüzü uzman araçları (ChatGPT listesi G07, G10, G11, G22, G25).
 *   • Gezegen saatleri: Güneş'in doğuş-batışına göre gündüz ve gecenin 12'şer eşit "saati"
 *     ve geleneksel Kaldani sırasıyla yöneticileri. Konum: doğum yerin, yoksa İstanbul.
 *     Kutup günü/gecesinde (doğuş ya da batış yoksa) uydurma sonuç gösterilmez.
 *   • Bugünün Ay ve Güneş doğuş/batış saatleri; günün gezegeni (haftanın günü yöneticisi).
 *   • Efemeris tablosu: önümüzdeki 30 günün gece yarısı (UT) gezegen konumları, retrolar işaretli.
 *   • Gök olaylarını takvime aktarma: .ics dosyası (Google/Apple/Outlook takvimleri açar).
 */
(() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DAY = 864e5;
  const CHALDEAN = [['Saturn', 'Satürn', '♄'], ['Jupiter', 'Jüpiter', '♃'], ['Mars', 'Mars', '♂'], ['Sun', 'Güneş', '☉'], ['Venus', 'Venüs', '♀'], ['Mercury', 'Merkür', '☿'], ['Moon', 'Ay', '☽']];
  const DAY_RULER = [3, 6, 2, 5, 1, 4, 0]; // Pazar=Güneş, Pzt=Ay, Salı=Mars, Çar=Merkür, Per=Jüpiter, Cuma=Venüs, Cmt=Satürn (CHALDEAN indeksleri)
  const HOUR_TXT = { Saturn: 'düzen, planlama, bitirme', Jupiter: 'büyüme, öğrenme, cömertlik', Mars: 'cesaret, spor, kararlı adımlar', Sun: 'görünürlük, liderlik, yaratıcılık', Venus: 'sevgi, güzellik, sanat, buluşmalar', Mercury: 'yazışma, ticaret, öğrenme', Moon: 'ev, duygular, dinlenme, aile' };
  const t = d => d ? d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : '—';

  function place() {
    const p = typeof profileItem === 'function' ? profileItem()?.data : null;
    const has = v => v !== null && v !== undefined && v !== '' && Number.isFinite(+v);
    return p && has(p.latitude) && has(p.longitude) ? { lat: +p.latitude, lon: +p.longitude, name: (p.city || '').split(',')[0] || 'Doğum yerin', tz: p.timezone } : { lat: 41.0082, lon: 28.9784, name: 'Örnek konum: İstanbul', tz: 'Europe/Istanbul', sample: true };
  }
  window.AySkyPlace = place;
  const zone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'cihaz saati';
  function riseSet(body, obs, dir, from) { try { return window.Astronomy.SearchRiseSet(window.Astronomy.Body[body], obs, dir, from, 1.2)?.date || null; } catch { return null; } }

  function weekday(at, pl) {
    try { const d = new Intl.DateTimeFormat('en-CA', { timeZone: pl.tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(at); if (pl.tz) return new Date(d + 'T12:00:00Z').getUTCDay(); } catch (_) {}
    return new Date(+at + pl.lon * 240e3).getUTCDay(); // saat dilimi yoksa yerel güneş günü
  }
  function hours() {
    const A = window.Astronomy, pl = place(), obs = new A.Observer(pl.lat, pl.lon, 0);
    const now = new Date(), midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    // Gezegen günü, konumdaki son gün doğumuyla başlar; cihazın gece yarısıyla değil.
    let rise = riseSet('Sun', obs, +1, new Date(+now - 1.1 * DAY));
    for (let r = rise; r && r <= now; r = riseSet('Sun', obs, +1, new Date(+r + 36e5))) rise = r;
    if (rise > now) rise = null;
    const set = rise ? riseSet('Sun', obs, -1, rise) : null, next = set ? riseSet('Sun', obs, +1, set) : null;
    // Arama 1,2 gün ileri bakar: yarına düşen doğuş bugünün saati sayılmasın (GPT: 29 Ara'da 30 Ara'nın Ay doğuşu 00.21 yazıyordu); o gün yoksa — görünür.
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1), todays = t => t && t < tomorrow ? t : null;
    const sunRise = todays(riseSet('Sun', obs, +1, midnight)), sunSet = todays(riseSet('Sun', obs, -1, midnight)); // görünen doğuş/batış bugünündür (Tromsø 17 May: batış 00.02, 18 May'ın 00.27'si değil)
    const moonRise = todays(riseSet('Moon', obs, +1, midnight)), moonSet = todays(riseSet('Moon', obs, -1, midnight));
    if (!rise || !set || !next || now - rise > 1.2 * DAY || now >= next) return { pl, polar: true, sunRise, sunSet, moonRise, moonSet };
    const dayLen = (set - rise) / 12, nightLen = (next - set) / 12;
    const start = DAY_RULER[weekday(rise, pl)];
    const list = [];
    for (let i = 0; i < 24; i++) {
      const s = i < 12 ? new Date(rise.getTime() + i * dayLen) : new Date(set.getTime() + (i - 12) * nightLen);
      const en = i < 12 ? new Date(rise.getTime() + (i + 1) * dayLen) : new Date(set.getTime() + (i - 11) * nightLen);
      list.push({ i, s, en, r: CHALDEAN[(start + i) % 7], day: i < 12 });
    }
    return { pl, sunRise, sunSet, rise, set, next, list, dayRuler: CHALDEAN[start], moonRise, moonSet };
  }

  function ephemeris() {
    const rows = [], start = new Date(); start.setUTCHours(0, 0, 0, 0);
    const P = typeof planets !== 'undefined' ? planets : [];
    // Retro o anın kendi hızından (±1 saat): önceki güne göre farkla ilk satır hep "ileri" görünüyordu (Codex 11 Ara: Uranüs, Neptün).
    const H = 36e5, back = (k, t) => ((((astronomyPosition(k, new Date(t + H)) - astronomyPosition(k, new Date(t - H))) % 360) + 540) % 360) - 180 < 0;
    for (let d = 0; d < 30; d++) {
      const date = new Date(start.getTime() + d * DAY), lons = P.map(p => astronomyPosition(p[0], date));
      rows.push({ date, lons, retro: P.map(p => back(p[0], date.getTime())) });
    }
    return { P, rows };
  }

  function ics() {
    let list = []; try { list = window.AyEvents.compute(); } catch (_) {}
    const z = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const esc = s => String(s).replace(/[\\,;]/g, m => '\\' + m).replace(/\n/g, '\\n');
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ay Atlasi//Gok olaylari//TR', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Ay Atlası · Gök olayları'];
    list.forEach(x => { lines.push('BEGIN:VEVENT', `UID:ay-atlasi-${x.type}-${x.body || 'ay'}-${x.type === 'ingress' ? x.sign : 'x'}-${new Date(Math.round((x.ref || x.date) / 6e4) * 6e4).toISOString().slice(0, 10)}@ay-atlasi`, `DTSTAMP:${z(new Date())}`, `DTSTART:${z(x.date)}`, `DTEND:${z(new Date(x.date.getTime() + 3600e3))}`, `SUMMARY:${esc(x.title)}`, `DESCRIPTION:${esc(x.text)}`, 'END:VEVENT'); });
    lines.push('END:VCALENDAR');
    // RFC 5545: 75 bayttan uzun satır katlanır (devamı boşlukla başlar; çok baytlı harf bölünmez), her satır CRLF ile biter (Codex 11 Ara tur 6).
    const enc = new TextEncoder(), fold = l => { if (enc.encode(l).length <= 75) return l; const out = []; let cur = '', n = 0, lim = 75; for (const ch of l) { const b = enc.encode(ch).length; if (n + b > lim) { out.push(cur); cur = ''; n = 0; lim = 74; } cur += ch; n += b; } out.push(cur); return out.join('\r\n '); };
    return lines.map(fold).join('\r\n') + '\r\n';
  }
  async function downloadIcs() {
    const text = ics(), name = 'ay-atlasi-gok-olaylari.ics', cap = window.Capacitor;
    try {
      if (cap?.isNativePlatform?.()) {
        const Filesystem = cap.registerPlugin('Filesystem'), Share = cap.registerPlugin('Share');
        const { uri } = await Filesystem.writeFile({ path: name, data: text, directory: 'CACHE', encoding: 'utf8' });
        await Share.share({ files: [uri], dialogTitle: 'Takvime ekle' }); return;
      }
      const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar' }));
      const a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 4000);
      toast('Takvim dosyası indirildi ✦ Açınca takvim uygulaman olayları ekler.');
    } catch (err) { if (!/cancel/i.test(String(err?.message))) toast('Takvim dosyası hazırlanamadı.'); }
  }

  let showEph = false;
  function panel() {
    const h = hours(), now = Date.now();
    const cur = h.list?.find(x => x.s <= now && x.en > now);
    if (cur || h.next) window.AyLive?.(+(cur ? cur.en : h.next)); // "Şu an" gezegen saati bitince ekran yenilenir (eskime sondası)
    const eph = showEph ? ephemeris() : null;
    return `<div class="card pad sky-pro"><div class="eyebrow">GÜNÜN SAATLERİ · ${e(h.pl.name.toLocaleUpperCase('tr-TR'))}</div>
<div class="mt-stats"><div><b>${t(h.sunRise)} / ${t(h.sunSet)}</b><small>Güneş doğuş / batış</small></div><div><b>${t(h.moonRise)} / ${t(h.moonSet)}</b><small>Ay doğuş / batış</small></div>${h.dayRuler ? `<div><b>${h.dayRuler[2]} ${e(h.dayRuler[1])}</b><small>Günün gezegeni</small></div>` : ''}${cur ? `<div><b>${cur.r[2]} ${e(cur.r[1])} saati</b><small>Şu an · ${t(cur.s)}–${t(cur.en)}</small></div>` : ''}</div>
${h.polar ? `<p class="ae-warn">${h.sunRise && h.sunSet ? 'Bu konum kutba yakın: Güneş bugün doğup batıyor ama gezegen saatleri için gereken doğuş–batış–doğuş sırası kurulamıyor; gezegen saatleri hesaplanamaz.' : 'Bu konumda bugün Güneş doğmuyor ya da batmıyor (kutup günü/gecesi); gezegen saatleri hesaplanamaz.'}</p>` : `<details class="sp-hours"><summary>24 gezegen saati</summary><div class="sp-grid">${h.list.map(x => `<div class="${x === cur ? 'now' : ''} ${x.day ? 'day' : 'night'}"><b>${x.r[2]} ${e(x.r[1])}</b><small>${t(x.s)}–${t(x.en)}</small><span>${e(HOUR_TXT[x.r[0]])}</span></div>`).join('')}</div><p class="hint">Gezegen saatleri eşit saat değildir: gündüz ve gece ayrı ayrı 12'ye bölünür. Sıra geleneksel Kaldani düzenidir.</p></details>`}
<p class="hint">Saatler bu cihazın saat dilimine göredir (${e(zone())}).${h.pl.sample ? ' Kendi yerin için <button class="link-btn" data-nav="natal">doğum haritanı ekle ↗</button>' : ''}</p>
<div class="ob-choice"><button class="soft-btn" data-sp-eph>${showEph ? 'Efemerisi gizle' : '▤ 30 günlük efemeris'}</button><button class="soft-btn" data-sp-ics>⇩ Gök olaylarını takvime ekle</button></div>
${eph ? `<div class="ag-wrap"><table class="sp-eph"><thead><tr><th>Tarih (UT)</th>${eph.P.map(p => `<th title="${e(p[1])}">${p[2]}</th>`).join('')}</tr></thead><tbody>${eph.rows.map(r => `<tr><td>${r.date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', timeZone: 'UTC' })}</td>${r.lons.map((l, k) => `<td class="${r.retro[k] ? 'rx' : ''}">${signs[signIndex(l)][1]}︎${Math.floor(l % 30)}°${String(Math.floor((l % 1) * 60)).padStart(2, '0')}${r.retro[k] ? 'ℛ' : ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''}
</div>`;
  }

  document.addEventListener('click', ev => {
    if (ev.target.closest('[data-sp-eph]')) { showEph = !showEph; render(); return; }
    if (ev.target.closest('[data-sp-ics]')) downloadIcs();
  });
  function enhance() {
    if (typeof state === 'undefined' || state.view !== 'sky') return;
    const inner = document.querySelector('#content .content-inner');
    if (!inner || inner.querySelector('.sky-pro')) return;
    try { const head = inner.querySelector('.page-head'); const html = panel(); if (head) head.insertAdjacentHTML('afterend', html); else inner.insertAdjacentHTML('afterbegin', html); } catch (_) {}
  }
  if (typeof render === 'function') { const base = render; render = function () { const out = base.apply(this, arguments); enhance(); return out; }; }
})();
