/*
 * Ay Atlası — görselli paylaşım (hikâye görseli).
 *
 * Bir kartı ya da açılan bir okumayı, Instagram/WhatsApp hikâyesine uygun 1080×1920
 * bir görsele dönüştürür: gece gökyüzü, altın çerçeve ve köşe süsleri, kart(lar), kartın
 * özü, tarih ve Ay evresi. Görsel tamamen bu cihazda (canvas ile) çizilir, hiçbir yere
 * yüklenmez. Uygulamada telefonun paylaş menüsü açılır; tarayıcıda paylaşım destekleniyorsa
 * paylaşılır, desteklenmiyorsa PNG olarak indirilir.
 */
(() => {
  const cap = window.Capacitor;
  const isNative = !!cap?.isNativePlatform?.();
  const W = 1080, H = 1920;
  const css = n => getComputedStyle(document.body).getPropertyValue(n).trim();

  const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  function wrap(ctx, text, maxW) {
    const words = String(text).split(' '), lines = []; let line = '';
    for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
    if (line) lines.push(line); return lines;
  }
  function seeded(n) { let x = n; return () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 2 ** 32; }; }

  function frame(ctx, gold) {
    ctx.strokeStyle = gold; ctx.lineWidth = 3; ctx.strokeRect(40, 40, W - 80, H - 80);
    ctx.globalAlpha = .45; ctx.lineWidth = 1.5; ctx.strokeRect(58, 58, W - 116, H - 116); ctx.globalAlpha = 1;
    // köşe süsleri
    for (const [x, y, sx, sy] of [[58, 58, 1, 1], [W - 58, 58, -1, 1], [58, H - 58, 1, -1], [W - 58, H - 58, -1, -1]]) {
      ctx.save(); ctx.translate(x, y); ctx.scale(sx, sy);
      ctx.beginPath(); ctx.moveTo(0, 90); ctx.quadraticCurveTo(0, 0, 90, 0); ctx.stroke();
      ctx.beginPath(); ctx.arc(26, 26, 7, 0, Math.PI * 2); ctx.fillStyle = gold; ctx.fill();
      ctx.restore();
    }
  }

  async function draw({ cards, title, subtitle, body, question }) {
    await (document.fonts?.ready || Promise.resolve());
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const gold = css('--gold') || '#e5c486', gold2 = css('--gold2') || '#a98551', bg = css('--bg') || '#090d1d';
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#05070f'); g.addColorStop(.5, bg); g.addColorStop(1, '#05070f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const glow = ctx.createRadialGradient(W / 2, 700, 50, W / 2, 700, 700); glow.addColorStop(0, 'rgba(229,196,134,.20)'); glow.addColorStop(1, 'rgba(229,196,134,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
    const rnd = seeded(cards.join('').length * 7919 + 13);
    for (let i = 0; i < 160; i++) { ctx.globalAlpha = .2 + rnd() * .6; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(rnd() * W, rnd() * H, rnd() * 1.8 + .3, 0, Math.PI * 2); ctx.fill(); }
    ctx.globalAlpha = 1;
    frame(ctx, gold);

    ctx.textAlign = 'center'; ctx.fillStyle = gold;
    ctx.font = "600 44px 'Cinzel Decorative', Georgia, serif"; ctx.fillText('AY ATLASI', W / 2, 150);
    ctx.font = "500 24px 'DM Sans', Arial, sans-serif"; ctx.fillStyle = gold2;
    ctx.fillText(subtitle.toLocaleUpperCase('tr-TR'), W / 2, 196);

    // kartlar
    const imgs = await Promise.all(cards.map(id => loadImg(deck.find(x => x.id === id).image)));
    const n = imgs.length;
    const cw = n === 1 ? 560 : n <= 3 ? 290 : n === 4 ? 225 : 180, ch = cw * 1.5, gap = n === 1 ? 0 : 22;
    const total = n * cw + (n - 1) * gap; let x = (W - total) / 2; const y = n === 1 ? 260 : 330;
    for (const img of imgs) {
      ctx.save(); ctx.shadowColor = 'rgba(229,196,134,.45)'; ctx.shadowBlur = 50; ctx.fillStyle = '#000'; ctx.fillRect(x, y, cw, ch); ctx.restore();
      ctx.drawImage(img, x, y, cw, ch);
      ctx.strokeStyle = gold; ctx.lineWidth = 4; ctx.strokeRect(x, y, cw, ch);
      x += cw + gap;
    }
    let ty = y + ch + 110;
    ctx.fillStyle = gold; ctx.font = `600 ${n === 1 ? 62 : 52}px 'Cinzel Decorative', Georgia, serif`;
    for (const l of wrap(ctx, title, W - 220)) { ctx.fillText(l, W / 2, ty); ty += 70; }
    // ayraç
    ctx.strokeStyle = gold; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(W / 2 - 160, ty - 18); ctx.lineTo(W / 2 - 30, ty - 18); ctx.moveTo(W / 2 + 30, ty - 18); ctx.lineTo(W / 2 + 160, ty - 18); ctx.stroke();
    ctx.font = "28px Georgia, serif"; ctx.fillText('☾', W / 2, ty - 8); ty += 50;
    ctx.fillStyle = '#efe6d6'; ctx.font = "italic 400 38px 'DM Sans', Arial, sans-serif";
    for (const l of wrap(ctx, body, W - 240).slice(0, 6)) { ctx.fillText(l, W / 2, ty); ty += 54; }
    if (question) {
      ty += 30; ctx.fillStyle = gold2; ctx.font = "500 32px 'DM Sans', Arial, sans-serif";
      for (const l of wrap(ctx, question, W - 260).slice(0, 3)) { ctx.fillText(l, W / 2, ty); ty += 46; }
    }
    ctx.fillStyle = gold2; ctx.font = "500 26px 'DM Sans', Arial, sans-serif";
    ctx.fillText('ssuheyyo.github.io/ay-atlasi', W / 2, H - 110);
    return new Promise(r => c.toBlob(r, 'image/jpeg', .92));
  }

  async function deliver(blob, name) {
    const file = new File([blob], name, { type: 'image/jpeg' });
    if (isNative) {
      const Filesystem = cap.registerPlugin('Filesystem'), Share = cap.registerPlugin('Share');
      const b64 = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(String(fr.result).split(',')[1]); fr.readAsDataURL(blob); });
      const { uri } = await Filesystem.writeFile({ path: name, data: b64, directory: 'CACHE' });
      await Share.share({ files: [uri], dialogTitle: 'Görseli paylaş' });
      return;
    }
    if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: 'Ay Atlası' }); return; }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    window.toast?.('Görsel indirildi ✦');
  }

  function moonLine() { try { const p = moonPhase(skyAt(new Date())); return p.name; } catch { return ''; } }
  const dateLine = () => new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });

  async function shareCard(id) {
    const card = deck.find(x => x.id === id), m = window.AY_MEANINGS?.[id];
    const blob = await draw({ cards: [id], title: card.name, subtitle: `${dateLine()} · ${moonLine()}`, body: m?.oz || card.meaning, question: m ? `Kendine sor: ${m.soru}` : '' });
    await deliver(blob, `ay-atlasi-${id}.jpg`);
  }
  async function shareReading() {
    const ids = mystic.selected;
    const q = mystic.question?.trim();
    const sp = typeof spreadOf === 'function' ? spreadOf() : null;
    const body = ids.map((id, i) => `${sp ? sp.positions[i][0] + ': ' : ''}${deck.find(x => x.id === id).name}${mystic.orient?.[id] ? ' (ters)' : ''}`).join(' · ');
    const blob = await draw({ cards: ids, title: q || (sp ? sp.name : 'Tarot okumam'), subtitle: `${sp ? sp.name + ' · ' : ''}${dateLine()}`, body, question: '' });
    await deliver(blob, 'ay-atlasi-okuma.jpg');
  }

  // Düğmeleri ekle: mevcut "Paylaş" düğmelerinin yanına "Görsel"
  function addButtons() {
    document.querySelectorAll('[data-share="card"], [data-share="reading"]').forEach(b => {
      if (b.nextElementSibling?.dataset?.story) return;
      b.insertAdjacentHTML('afterend', ` <button class="soft-btn" data-story="${b.dataset.share}">▣ Görsel</button>`);
    });
    const daily = document.querySelector('.daily-card .ritual-actions [data-open-card]');
    if (daily && !document.querySelector('.daily-card [data-story="daily"]')) daily.insertAdjacentHTML('beforebegin', `<button class="soft-btn" data-story="daily" data-card="${daily.dataset.openCard}">▣ Görsel paylaş</button>`);
  }
  document.addEventListener('click', async ev => {
    const b = ev.target.closest('[data-story]');
    if (!b) return;
    ev.stopPropagation();
    b.disabled = true; const label = b.textContent; b.textContent = '✧ Hazırlanıyor…';
    try {
      if (b.dataset.story === 'reading') await shareReading();
      else await shareCard(b.dataset.story === 'daily' ? b.dataset.card : featureState.libraryCard);
    } catch (err) {
      if (!/cancel|abort/i.test(String(err?.name || '') + String(err?.message || err))) window.toast?.('Görsel hazırlanamadı.');
    } finally { b.disabled = false; b.textContent = label; }
  }, true);

  if (typeof render === 'function') {
    const base = render;
    render = function () { const out = base.apply(this, arguments); addButtons(); return out; };
  }
  window.AyStory = { draw };
})();
