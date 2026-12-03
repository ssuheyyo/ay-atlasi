/* Ay Atlası — küçük harita eklemeleri (ChatGPT listesi E04, E17, C15):
   polarite (aktif/alıcı burçlar), Merkür ve Venüs'ün sabah/akşam yıldızı durumu, Ruh Noktası. */
(() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const n360 = x => ((x % 360) + 360) % 360;
  function enhance() {
    if (typeof state === 'undefined' || state.view !== 'natal' || !mystic.chart) return;
    const box = document.querySelector('.astro-structure .card:last-child');
    if (!box || box.querySelector('.ax-extra')) return;
    const c = mystic.chart, sun = c.points[0].lon, unknown = !!c.profile?.unknownTime;
    const known = c.points.slice(0, 10).filter(sure), active = known.filter(p => signIndex(p.lon) % 2 === 0).length;
    const stars = ['Mercury', 'Venus'].map(k => { const p = c.points.find(x => x.key === k); const side = (x, y) => ((x - y + 540) % 360) - 180, d = side(p.lon, sun); if (p.span && side(p.span[0], c.points[0].span[0]) < 0 !== side(p.span[1], c.points[0].span[1]) < 0) return `${p.symbol} ${e(p.name)}: o gün Güneş'in önüne ya da ardına geçmiş; sabah mı akşam yıldızı mı olduğunu doğum saatin belirler`; return `${p.symbol} ${e(p.name)}: ${d < 0 ? 'sabah yıldızı (Güneş\'ten önce doğar) — içgüdüsel, öncü ifade' : 'akşam yıldızı (Güneş\'ten sonra batar) — düşünülmüş, olgun ifade'}`; });
    let spirit = '';
    if (!unknown) { const day = n360(sun - c.asc) > 180, moon = c.points[1].lon; const sp = n360(day ? c.asc + sun - moon : c.asc + moon - sun); spirit = `<p class="ap-dig"><b>✧ Ruh Noktası:</b> ${e(signText(sp))} — niyetin ve bilinçli yönelimin; Şans Noktası'nın tamamlayıcısı.</p>`; }
    box.insertAdjacentHTML('beforeend', `<div class="ax-extra"><h3 class="ap-sub">Polarite ve ışık</h3><p class="ap-dig">Aktif (ateş/hava) burçlarda <b>${active}</b>, alıcı (toprak/su) burçlarda <b>${known.length - active}</b> gezegen: ${active > 6 ? 'dışa dönük, başlatan bir mizaç' : active < 4 ? 'içe dönük, besleyen bir mizaç' : 'dengeli bir mizaç'}.</p>${stars.map(s => `<p class="ap-dig">${s}</p>`).join('')}${spirit}</div>`);
  }
  if (typeof render === 'function') { const base = render; render = function () { const out = base.apply(this, arguments); enhance(); return out; }; }
})();
