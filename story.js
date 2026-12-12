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
  // Harf: emoji ve bayrak gibi birden çok parçalı simgeler tek harf sayılır (GPT 17. tur: gökkuşağı bayrağı satır ortasında bölünüyordu).
  const seg = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('tr', { granularity: 'grapheme' }) : null;
  const chars = t => seg ? Array.from(seg.segment(t), x => x.segment) : Array.from(t);
  // Sözcük sözcük satırlara böler; tek başına satıra sığmayan uzun sözcük harf harf bölünür (eskiden çerçeveden taşıyordu, GPT).
  function wrap(ctx, text, maxW) {
    const fits = t => ctx.measureText(t).width <= maxW, lines = []; let line = '';
    for (const w of String(text).split(/\s+/).filter(Boolean)) {
      const t = line ? line + ' ' + w : w;
      if (fits(t)) { line = t; continue; }
      if (line) lines.push(line);
      let ch = chars(w);
      while (ch.length && !fits(ch.join(''))) { let i = Math.max(1, ch.length - 1); while (i > 1 && !fits(ch.slice(0, i).join(''))) i--; lines.push(ch.slice(0, i).join('')); ch = ch.slice(i); }
      line = ch.join('');
    }
    if (line) lines.push(line); return lines;
  }
  // En çok max satır; sığmayan metin üç noktayla biter (eskiden 10 kartın son kartları sessizce düşüyordu).
  // Önce sözcük, gerekirse harf silinir; her adım kısaltır, döngü biter (eskiden tek uzun sözcükte sonsuz döngüye giriyordu, GPT).
  function fit(ctx, text, maxW, max) {
    const lines = wrap(ctx, text, maxW); if (lines.length <= max) return lines;
    const out = lines.slice(0, Math.max(1, max)), ok = t => ctx.measureText(t + ' …').width <= maxW;
    let last = out[out.length - 1].trimEnd();
    while (!ok(last) && /\s/.test(last)) last = last.replace(/\s+\S+$/, '').trimEnd();
    let ch = chars(last); while (ch.length && !ok(ch.join(''))) ch.pop();
    out[out.length - 1] = ch.length ? ch.join('') + ' …' : '…'; return out;
  }
  /* Kartların yeri: tek kart büyük; çoklar çerçevenin içine (920 px) sığacak kadar küçülür, gerekirse eşit satırlara bölünür.
   * Eskiden kartlar tek sırada 180 px'e kadar küçülüyordu: 7 ve 10 kartta tuvalden taşıyordu (dot, GPT). Sıra açılım sırasıdır. */
  function layout(n) {
    if (n === 1) return { cw: 560, rows: [1], y: 260, gap: 0, rowGap: 0 };
    const gap = 22, rowGap = 26, maxW = 920, maxH = 700;
    let best = null;
    for (let r = 1; r <= Math.min(n, 3); r++) {
      const cols = Math.ceil(n / r), cw = Math.min(290, (maxW - (cols - 1) * gap) / cols, (maxH - (r - 1) * rowGap) / r / 1.5);
      if (!best || cw > best.cw * 1.1) best = { cw: Math.floor(cw), r };
    }
    const base = Math.floor(n / best.r), extra = n % best.r;
    return { cw: best.cw, rows: Array.from({ length: best.r }, (_, i) => base + (i < extra ? 1 : 0)), y: 330, gap, rowGap };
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

  async function draw({ cards, title, subtitle, body, question, reversed = [] }) {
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
    const n = imgs.length, L = layout(n), cw = L.cw, ch = cw * 1.5, rev = new Set(reversed);
    let k = 0, y = L.y;
    for (const count of L.rows) {
      let x = (W - (count * cw + (count - 1) * L.gap)) / 2;
      for (let j = 0; j < count; j++, k++) {
        const img = imgs[k];
        ctx.save(); ctx.shadowColor = 'rgba(229,196,134,.45)'; ctx.shadowBlur = 50; ctx.fillStyle = '#000'; ctx.fillRect(x, y, cw, ch); ctx.restore();
        // Ters gelen kart görselde de ters durur (eskiden yalnız metinde "ters" yazıyordu).
        if (rev.has(cards[k])) { ctx.save(); ctx.translate(x + cw / 2, y + ch / 2); ctx.rotate(Math.PI); ctx.drawImage(img, -cw / 2, -ch / 2, cw, ch); ctx.restore(); }
        else ctx.drawImage(img, x, y, cw, ch);
        ctx.strokeStyle = gold; ctx.lineWidth = 4; ctx.strokeRect(x, y, cw, ch);
        x += cw + L.gap;
      }
      y += ch + L.rowGap;
    }
    let ty = y - L.rowGap + 110;
    const bottom = H - 170; // alttaki adres satırının üstü
    ctx.fillStyle = gold; ctx.font = `600 ${n === 1 ? 62 : 52}px 'Cinzel Decorative', Georgia, serif`;
    for (const l of fit(ctx, title, W - 220, 2)) { ctx.fillText(l, W / 2, ty); ty += 70; }
    // ayraç
    ctx.strokeStyle = gold; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(W / 2 - 160, ty - 18); ctx.lineTo(W / 2 - 30, ty - 18); ctx.moveTo(W / 2 + 30, ty - 18); ctx.lineTo(W / 2 + 160, ty - 18); ctx.stroke();
    ctx.font = "28px Georgia, serif"; ctx.fillText('☾', W / 2, ty - 8); ty += 50;
    // Kart çoksa metin küçülür; soru için yer ayrılır, kalan yere sığmayan satır üç noktayla biter.
    const big = n <= 4, lh = big ? 54 : 44;
    ctx.font = "500 32px 'DM Sans', Arial, sans-serif";
    const qLines = question ? fit(ctx, question, W - 260, 3) : [];
    const room = bottom - ty - (qLines.length ? 30 + qLines.length * 46 : 0);
    ctx.fillStyle = '#efe6d6'; ctx.font = `italic 400 ${big ? 38 : 30}px 'DM Sans', Arial, sans-serif`;
    for (const l of fit(ctx, body, W - 240, Math.min(n === 1 ? 6 : 9, Math.max(1, Math.floor(room / lh) + 1)))) { ctx.fillText(l, W / 2, ty); ty += lh; }
    if (qLines.length) {
      ty += 30; ctx.fillStyle = gold2; ctx.font = "500 32px 'DM Sans', Arial, sans-serif";
      for (const l of qLines) { ctx.fillText(l, W / 2, ty); ty += 46; }
    }
    ctx.fillStyle = gold2; ctx.font = "500 26px 'DM Sans', Arial, sans-serif";
    ctx.fillText('ssuheyyo.github.io/ay-atlasi', W / 2, H - 110);
    return new Promise(r => c.toBlob(r, 'image/jpeg', .92));
  }

  // owner: paylaşım başladığında etkin hesap. Görsel hazırlanırken ya da menü beklerken hesap değiştiyse eski hesabın
  // görseli (ör. sorulu okuma) yeni hesabın ekranında paylaşılmaz, indirilmez (Codex).
  const who = () => window.ayStorageUser?.() || '';
  const settled = []; // telefonda paylaşımı sonuçlanmış eski görsellerin geçici klasörleri (süren paylaşımın dosyası silinmez)
  // Uygulama kapanıp açılınca bellekteki liste kaybolur: önbellekteki eski "gorsel-" klasörleri de diskten bulunup silinir
  // (sorulu okumanın görseli telefonda kalmasın, Codex 12 Ara tur 11). Diski okuyamazsa bu oturumun listesiyle yetinilir.
  const live = new Set();
  async function sweep(Filesystem) {
    let old = settled.splice(0);
    try { const { files } = await Filesystem.readdir({ path: '', directory: 'CACHE' }); if (Array.isArray(files)) old = [...new Set([...old, ...files.map(f => typeof f === 'string' ? f : f?.name).filter(n => /^gorsel-/.test(n || ''))])]; } catch {}
    for (const dir of old) if (!live.has(dir)) try { await Filesystem.rmdir({ path: dir, directory: 'CACHE', recursive: true }); } catch {}
  }
  if (isNative) setTimeout(() => { try { sweep(cap.registerPlugin('Filesystem')).catch(() => {}); } catch {} }, 8000);
  async function deliver(blob, name, owner) {
    const stale = () => owner !== undefined && (who() !== owner || document.body.inert); // hesap değişti ya da çıkış başladı
    if (stale()) return;
    const file = new File([blob], name, { type: 'image/jpeg' });
    if (isNative) {
      const Filesystem = cap.registerPlugin('Filesystem'), Share = cap.registerPlugin('Share');
      const b64 = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(String(fr.result).split(',')[1]); fr.readAsDataURL(blob); });
      // Her görsel kendi geçici klasörüne: aynı adlı önceki görselin (başka hesabın sorulu okuması olabilir) paylaşım adresine yazılmaz; öncekisi silinir (yedekteki gibi, Codex 11 Ara).
      const dir = `gorsel-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
      live.add(dir); await sweep(Filesystem);
      const { uri } = await Filesystem.writeFile({ path: `${dir}/${name}`, data: b64, directory: 'CACHE', recursive: true });
      try { if (!stale()) await Share.share({ files: [uri], dialogTitle: 'Görseli paylaş' }); } finally { live.delete(dir); settled.push(dir); }
      return;
    }
    if (navigator.canShare?.({ files: [file] })) {
      // Kişi menüyü yalnızca kapattıysa hiçbir şey indirilmez; menü açılamadıysa hazır görsel için "Görseli indir" çıkar.
      try { await navigator.share({ files: [file], title: 'Ay Atlası' }); } catch (err) { if (!cancelled(err) && !stale()) offer(blob, name); }
      return;
    }
    download(blob, name); // paylaşımı desteklemeyen tarayıcı: doğrudan indirilir
  }
  const cancelled = err => /cancel|abort/i.test(String(err?.name || '') + String(err?.message || err || ''));
  function download(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    window.toast?.('Görsel indirildi ✦');
  }
  /* Paylaşım menüsü izin hatasıyla açılamadı (Safari'de görsel hazırlanırken dokunuş izni düşebiliyor): görsel hazır, kaybolmaz.
   * Eskiden "Görsel hazırlanamadı" deniyor, dosya da verilmiyordu (bağımsız test, c38d51e). Düğmeye basmak yeni dokunuş sayılır,
   * indirme her tarayıcıda açılır. Görünüm metin paylaşım penceresiyle aynı. */
  function offer(blob, name) {
    document.getElementById('shareModal')?.remove();
    const m = document.createElement('div');
    m.id = 'shareModal'; m.className = 'atlas-overlay';
    m.innerHTML = `<div class="card pad share-card"><div class="eyebrow">PAYLAŞ</div><h2 class="card-title">Paylaşım menüsü açılamadı</h2>
<p class="hint">Görsel hazır. Cihazına indirip istediğin yerde paylaşabilirsin.</p>
<div class="share-actions"><button class="primary-btn" data-story-download>⤓ Görseli indir</button><button class="soft-btn" data-share-close>Kapat</button></div></div>`;
    m.addEventListener('click', ev => {
      if (ev.target === m || ev.target.closest('[data-share-close]')) { m.remove(); return; }
      if (ev.target.closest('[data-story-download]')) { download(blob, name); m.remove(); }
    });
    document.body.appendChild(m);
    m.querySelector('[data-story-download]').focus();
  }

  function moonLine() { try { const p = moonPhase(skyAt(new Date())); return p.name; } catch { return ''; } }
  const dateLine = () => new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });

  async function shareCard(id) {
    const owner = who(); // okuma görseli gibi: hazırlanırken hesap değişir ya da çıkış başlarsa paylaşılmaz (Codex 11 Ara tur 3)
    const card = deck.find(x => x.id === id), m = window.AY_MEANINGS?.[id];
    const blob = await draw({ cards: [id], title: card.name, subtitle: `${dateLine()} · ${moonLine()}`, body: m?.oz || card.meaning, question: m ? `Kendine sor: ${m.soru}` : '' });
    await deliver(blob, `ay-atlasi-${id}.jpg`, owner);
  }
  async function shareReading() {
    const owner = who(), ids = mystic.selected;
    // Kişinin sorusu özeldir: yalnız "Soruyu da paylaş" seçildiyse görsele girer (dot). Kayıtlı soru değişmez.
    const q = window.ayShareQ?.() ? mystic.question?.trim() : ''; // bu okumada izin verildiyse (touches.js)
    const sp = typeof spreadOf === 'function' ? spreadOf() : null;
    const label = i => sp?.positions[i] ? window.ayPosName({ spread: mystic.spreadType, positions: sp.positions.map(p => p[0]) }, i) + ': ' : ''; // yol adları paylaşılmaz: nötr A/B (touches.js)
    const body = ids.map((id, i) => `${label(i)}${deck.find(x => x.id === id).name}${mystic.orient?.[id] ? ' (ters)' : ''}`).join(' · ');
    const blob = await draw({ cards: ids, reversed: ids.filter(id => mystic.orient?.[id]), title: sp ? sp.name : 'Tarot okumam', subtitle: `${sp ? sp.name + ' · ' : ''}${dateLine()}`, body, question: q ? `“${q}”` : '' });
    await deliver(blob, 'ay-atlasi-okuma.jpg', owner);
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
