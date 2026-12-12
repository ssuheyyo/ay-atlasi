/*
 * Ay Atlası — haritanın yapısı (ChatGPT listesi E01, E05–E07, E13, E15, E16, E20).
 *   • Büyük Üçlü özeti (Güneş, Ay, yükselen birlikte)
 *   • Harita yöneticisi: yükselen burcun yöneticisi, burcu ve evi (modern/geleneksel)
 *   • Gündüz/gece haritası (sect): Güneş ufkun üstünde mi altında mı
 *   • Doğumdaki Ay evresi (8 evre) ve sembolik anlamı
 *   • Güneş'e yakınlık: cazimi (≤0°17′), yanık/combust (≤8°30′), ışık altında (≤17°)
 *   • Karşılıklı ağırlama (mutual reception)
 *   • Yarımküreler (doğu/batı, üst/alt) ve köşe/ardıl/düşen ev dağılımı
 */
(() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const n360 = x => ((x % 360) + 360) % 360;
  // Burç yöneticileri: [modern, geleneksel]
  const RULER = [['Mars', 'Mars'], ['Venus', 'Venus'], ['Mercury', 'Mercury'], ['Moon', 'Moon'], ['Sun', 'Sun'], ['Mercury', 'Mercury'],
                 ['Venus', 'Venus'], ['Pluto', 'Mars'], ['Jupiter', 'Jupiter'], ['Saturn', 'Saturn'], ['Uranus', 'Saturn'], ['Neptune', 'Jupiter']];
  const PHASES = [
    ['Yeni Ay', 'İçgüdüyle başlayan, yeni şeyler tohumlayan bir ruh; geçmişten çok geleceğe bakar.'],
    ['Büyüyen Hilal', 'Eskinin çekimine karşı ilerleyen, kendi yolunu kurmak için çabalayan bir ruh.'],
    ['İlk Dördün', 'Harekete geçen, engelleri aşarak yapı kuran, krizlerden güç alan bir ruh.'],
    ['Büyüyen Şişkin Ay', 'Mükemmelleştiren, anlamaya ve geliştirmeye çalışan, soran bir ruh.'],
    ['Dolunay', 'İlişkilerle ve farkındalıkla olgunlaşan, hayatına anlam arayan bir ruh.'],
    ['Küçülen Şişkin Ay', 'Öğrendiğini paylaşan, öğretmen ve aktarıcı bir ruh.'],
    ['Son Dördün', 'Eskiyi yeniden değerlendiren, inançlarını sorgulayıp dönüştüren bir ruh.'],
    ['Küçülen Hilal', 'Bir döngüyü tamamlayan, bırakan ve geleceğe tohum hazırlayan bilge bir ruh.']
  ];
  const byKey = (c, k) => c.points.find(p => p.key === k);

  function enhance() {
    if (typeof state === 'undefined' || state.view !== 'natal' || !mystic.chart) return;
    const inner = document.querySelector('#content .content-inner');
    if (!inner || inner.querySelector('.astro-structure')) return;
    const c = mystic.chart, unknown = !!c.profile?.unknownTime;
    const sun = c.points[0], moon = c.points[1];
    const ss = signs[signIndex(sun.lon)], ms = signs[signIndex(moon.lon)], as = signs[signIndex(c.asc)];
    const trad = state.settings.rulership === 'traditional';
    const rk = RULER[signIndex(c.asc)][trad ? 1 : 0], ruler = byKey(c, rk);
    const cs = window.AyAstroEngine ? (() => { try { return window.AyAstroEngine.cuspsFor(c, state.settings.house_system || 'whole'); } catch { return window.AyAstroEngine.cuspsFor(c, 'whole'); } })() : null;
    const house = lon => cs ? window.AyAstroEngine.houseIn(lon, cs) : (signIndex(lon) - c.first + 12) % 12 + 1;
    // Gündüz/gece: Güneş'in gerçek ufuk yüksekliğiyle. Yükselen–Güneş açısı kutup enlemlerinde (ekliptik ufka yatarken) ters sonuç veriyordu
    // (Svalbard 21 Haziran gece yarısı Güneş +12°: "Gece haritası", Codex 12 Ara tur 12). Hesaplanamazsa eski yol.
    const alt = (() => { try { const A = window.Astronomy, lat = +c.profile?.latitude, lng = +c.profile?.longitude; if (!A?.Horizon || !Number.isFinite(lat) || !Number.isFinite(lng)) return null; const o = new A.Observer(lat, lng, 0), t = A.MakeTime(c.date), q = A.Equator(A.Body.Sun, t, o, true, true); return A.Horizon(t, o, q.ra, q.dec).altitude; } catch { return null; } })();
    const day = Number.isFinite(alt) ? alt > 0 : n360(sun.lon - c.asc) > 180;
    const phs = [...new Set((moon.span ? [0, 1] : [-1]).map(i => Math.floor(n360((i < 0 ? moon.lon - sun.lon : moon.span[i] - sun.span[i]) + 22.5) / 45) % 8))];
    const combust = c.points.slice(2, 7).map(p => { const at = d => d <= 17 / 60 ? 0 : d <= 8.5 ? 1 : d <= 17 ? 2 : 3; if (p.span && at(angleDiff(p.span[0], sun.span[0])) !== at(angleDiff(p.span[1], sun.span[1]))) return null;
      // Saat bilinmiyorsa yalnız iki uç değil gün boyu (saatlik örnekler) aynı sınıfta kalmalı; arada kavuşum olduysa Cazimi de olasıdır (Codex 11 Ara tur 6: 28.02.2024 Merkür)
      if (p.samples && sun.samples) { const ds = p.samples.map((x, i) => ((x - sun.samples[i]) % 360 + 540) % 360 - 180), k = new Set(ds.map(v => at(Math.abs(v)))); for (let i = 1; i < ds.length; i++) if (Math.sign(ds[i]) !== Math.sign(ds[i - 1]) && Math.abs(ds[i] - ds[i - 1]) < 90) k.add(0); if (k.size > 1) return null; } const d = angleDiff(p.lon, sun.lon); return d <= 17 / 60 ? [p, 'Cazimi', 'Güneş\'in kalbinde: güçlenmiş, kutsanmış sayılır.'] : d <= 8.5 ? [p, 'Yanık (combust)', 'Güneş\'in ışığında görünmez: ifadesi Güneş\'in kimliğiyle karışır.'] : d <= 17 ? [p, 'Işık altında', 'Güneş\'e yakın: biraz gölgede ama yine de etkili.'] : null; }).filter(Boolean);
    const recept = [];
    const P7 = c.points.slice(0, 10);
    for (let i = 0; i < P7.length; i++) for (let j = i + 1; j < P7.length; j++) {
      const a = P7[i], b = P7[j]; if (!sure(a) || !sure(b)) continue;
      const ra = RULER[signIndex(a.lon)][trad ? 1 : 0], rb = RULER[signIndex(b.lon)][trad ? 1 : 0];
      if (ra === b.key && rb === a.key) recept.push([a, b]);
    }
    // Yarımküreler ve ev grupları (doğum saati biliniyorsa)
    let hemi = '';
    if (!unknown) {
      const P = c.points.slice(0, 10);
      const upper = P.filter(p => n360(p.lon - c.asc) > 180).length, east = P.filter(p => { const d = n360(p.lon - c.mc); return d > 0 && d < 180; }).length;
      const groups = { 'Köşe (1-4-7-10)': 0, 'Ardıl (2-5-8-11)': 0, 'Düşen (3-6-9-12)': 0 };
      P.forEach(p => { const h = house(p.lon) % 3; groups[h === 1 ? 'Köşe (1-4-7-10)' : h === 2 ? 'Ardıl (2-5-8-11)' : 'Düşen (3-6-9-12)']++; });
      hemi = `<h3 class="ap-sub">Yarımküreler ve ev grupları</h3><p class="ap-dig">Üst yarı (görünür, dışa dönük) <b>${upper}</b> · alt yarı (içe dönük, özel) <b>${10 - upper}</b> · doğu (kendini başlatan) <b>${east}</b> · batı (ilişkilerle şekillenen) <b>${10 - east}</b></p>
<p class="ap-dig">${Object.entries(groups).map(([k, v]) => `${k}: <b>${v}</b>`).join(' · ')}</p>`;
    }

    const html = `<div class="astro-structure two-col">
<div class="card pad"><h2 class="card-title">☉☽↗ Büyük Üçlü</h2>
${signsOf(sun).map(i => `<p><b>Güneş ${e(sure(sun) ? signs[i][0] : SIGN_IF[i])}:</b> Özünde ${e(signs[i][4])} arayan biri.</p>`).join('')}
${signsOf(moon).map(i => `<p><b>Ay ${e(sure(moon) ? signs[i][0] : SIGN_IF[i])}:</b> Duygusal olarak ${e(signs[i][4])} ile beslenirsin.</p>`).join('')}
${unknown ? '' : `<p><b>Yükselen ${e(as[0])}:</b> Dünyaya ${e(as[4])} temalarıyla açılırsın.</p>`}
<p class="hint">${!sure(sun) || !sure(moon) ? 'Güneş ya da Ay o gün burç değiştirdiği için element uyumunu doğum saatin belirler.' : `${e(ss[2])} Güneş, ${e(ms[2])} Ay${unknown ? '' : `, ${e(as[2])} yükselen`}: ${ss[2] === ms[2] ? 'kimliğin ile duyguların aynı elementte, iç dünyan ile dış ifaden uyumlu akar.' : 'farklı elementler, içinde zengin ama zaman zaman birbirini dengelemesi gereken sesler demek.'}`}</p>
<h3 class="ap-sub">Doğumdaki Ay evresi · ${phs.map(i => PHASES[i][0]).join(' ya da ')}</h3>${phs.map(i => `<p class="ap-dig">${phs.length > 1 ? `<b>${PHASES[i][0]} ise:</b> ` : ''}${PHASES[i][1]}</p>`).join('')}
${unknown ? '' : `<h3 class="ap-sub">${day ? '☀ Gündüz haritası' : '☾ Gece haritası'}</h3><p class="ap-dig">${day ? 'Güneş ufkun üstünde: Güneş, Jüpiter ve Satürn haritanda daha belirleyici kabul edilir (geleneksel sect).' : 'Güneş ufkun altında: Ay, Venüs ve Mars haritanda daha belirleyici kabul edilir (geleneksel sect).'}</p>`}
</div>
<div class="card pad"><div class="ae-head"><h2 class="card-title">♔ Harita yöneticisi</h2><label class="ae-sys">Yöneticilik <select id="rulership"><option value="modern" ${trad ? '' : 'selected'}>Modern</option><option value="traditional" ${trad ? 'selected' : ''}>Geleneksel</option></select></label></div>
${unknown || !ruler ? '<p class="hint">Harita yöneticisi yükselen burca bağlıdır; doğum ' + (c.noPlace ? 'yeri' : 'saati') + ' gerekir.</p>' : `<p><b>${ruler.symbol} ${e(ruler.name)}</b> — yükselen ${e(as[0])} burcunun yöneticisi, ${signText(ruler.lon)} · ${house(ruler.lon)}. evde.</p><p class="ap-dig">Hayat yolculuğunun "kaptanı": ${e(ruler.domain)} konuları ve ${e(houseTopics[house(ruler.lon) - 1].toLocaleLowerCase('tr-TR'))} alanı hikâyende merkezde.</p>`}
${combust.length ? `<h3 class="ap-sub">Güneş'e yakınlık</h3>${combust.map(([p, t, d]) => `<p class="ap-dig"><b>${p.symbol} ${e(p.name)} · ${t}</b> — ${d}</p>`).join('')}` : ''}
${recept.length ? `<h3 class="ap-sub">Karşılıklı ağırlama</h3>${recept.map(([a, b]) => `<p class="ap-dig"><b>${a.symbol} ${e(a.name)} ⇄ ${b.symbol} ${e(b.name)}</b> — birbirinin burcunda konuk: iki gezegen birbirine destek olur, gerektiğinde rolleri değişebilir.</p>`).join('')}` : ''}
${hemi}
</div></div>`;
    const anchor = inner.querySelector('.astro-plus');
    if (anchor) anchor.insertAdjacentHTML('beforebegin', html); else inner.insertAdjacentHTML('beforeend', html);
  }
  document.addEventListener('change', async ev => {
    if (ev.target.id !== 'rulership') return;
    const { settings } = await window.localApi('settings', { rulership: ev.target.value }); state.settings = settings; render();
  });
  if (typeof render === 'function') {
    const base = render;
    render = function () { const out = base.apply(this, arguments); enhance(); return out; };
  }
})();
