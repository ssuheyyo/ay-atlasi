/*
 * Ay Atlası — Düş Defteri (ChatGPT listesi J02, J06).
 * Rüyalarını yaz: o gecenin Ay evresi ve Ay'ın burcu otomatik eklenir; metindeki kelimeler
 * Sembol Atlası'ndaki ortak sembollerle (su, yılan, ay, kule, kuş, at...) eşleşir ve
 * destede o sembolün geçtiği kartlara bağlanır. Etiketler (#aile, #uçmak...) ile filtrelenir.
 * 'dream' türünde kayıt olarak eşitlenir; yalnızca sana açıktır.
 */
(() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => (window.AySearch?.norm || (x => x.toLocaleLowerCase('tr-TR')))(s);
  /* Tek başına "at": fırlatma buyruğu ("Topu bana at!", "bana, at") sayılmaz; hayvan ("bir at gördüm", "Sana at verdiler") sayılır.
   * Buyruk: önceki sözcük bana/topu… ve "at"tan sonra ("lütfen", "hemen" gibi bir ekten sonra) cümle bitiyor. Lookbehind kullanılmaz: iOS 16.4 öncesinde dosya hiç yüklenmez (Codex 12 Ara tur 19). */
  const THROW = /^(bana|ona|sana|bize|size|onlara|onu|bunu|sunu|topu|tasi|disari|yere|cope)$/;
  const atWord = s => { const re = /\bat\b/g; let m; while ((m = re.exec(s))) { const prev = /(\w+)\W*$/.exec(s.slice(0, m.index)); if (!(prev && THROW.test(prev[1]) && /^\s*((lutfen|hemen|simdi|haydi|hadi|bakalim|ya|be)\b[\s,]*)*([.!?,;:]|$)/.test(s.slice(m.index + 2)))) return true; } return false; };
  const KEYS = [['su', 'Su', /\b(su|suy[aeiul]\w*|su(da|dan|daki|lar\w*|lu|nun)|deniz\w*|nehir\w*|nehr\w*|gol(?!ge|f|u?s)\w*|yagmur\w*|okyanus\w*|dalga\w*)\b/], ['yilan', 'Yılan', /\byilan/], ['ay', 'Ay', /\b(ay\b|hilal|dolunay)/], ['gunes', 'Güneş', /gunes/], ['yildiz', 'Yıldız', /yildiz/],
    ['kule', 'Kule ve ev', /\b(kule|sato|ev\b|evim|evde|eve\b|evin|bina)/], ['kus', 'Kuş', /\bkus(?!t[um]|ur|ak|ku)|\b(ucmak|uctum|ucan|ucuyor|kanat)/], ['at', 'At', { test: s => atWord(s) || /\b(atlar(?!i?m|d|s)|ati\b|ata\s+bin|atin\s+(sirt|yele|ayag|kisne|nal|uzer))/.test(s) }] /* "Ata bindim", "atın sırtında" (Codex 12 Ara tur 16); tek başına "ata" (atalar), "atın" (fırlatın) ve "atın üst kata" sayılmaz (tur 17); "topu bana at" (fırlatma) sayılmaz, "atın üzerinde" sayılır (tur 18) */, ['kopek', 'Köpek', /\b(kopek|kopeg|kurt(?!ul|ar))/], ['dag', 'Dağ', /\b(dag(?!it|il)|tepe|ucurum)/],
    ['anahtar', 'Anahtar ve kapı', /\b(anahtar|kapi(?!l[dimsiy]|s))/], ['agac', 'Ağaç ve orman', /\b(agac|orman)/], ['ates', 'Ateş', /\b(ates|yangin|alev)/], ['kedi', 'Kedi', /\bkedi/], ['gemi', 'Gemi', /\b(gemi|kayik|kayig|tekne)/], ['zincir', 'Zincir ve tuzak', /\b(zincir|tuzak|tuzag|kilitli|sikis)/]];
  const SYM_MEAN = { su: 'Duygular ve bilinçaltı; suyun durgunluğu ya da dalgası iç dünyanın hâlini anlatır.', yilan: 'Dönüşüm, şifa ya da bastırılmış bir arzu.', ay: 'Sezgi, döngüler, dişil bilgelik.', gunes: 'Netlik, canlılık, kendini görünür kılmak.', yildiz: 'Umut ve rehberlik.', kule: 'Benlik, güvenlik ve kurulan yapılar; yıkılıyorsa değişim.', kus: 'Özgürlük, haber, ruhun yükselişi.', at: 'İlerleme, güç ve yön.', kopek: 'Sadakat ve içgüdü; kurt vahşi tarafın.', dag: 'Hedefler ve engeller.', anahtar: 'Yeni bir olasılık, açılmayı bekleyen bir kapı.', agac: 'Kökler ve büyüme.', ates: 'Tutku, öfke ya da arınma.', kedi: 'Bağımsızlık ve sezgi.', gemi: 'Bir geçiş ve yolculuk.', zincir: 'Sıkışmışlık hissi; çoğu zaman bağlar gevşektir.' };
  const dreams = () => (typeof state !== 'undefined' ? state.items.filter(x => x.kind === 'dream' && !x.deleted) : []).sort((a, b) => (b.data.date || '').localeCompare(a.data.date || ''));
  let writing = false, tagF = null;
  // Aynı metnin sembolleri her çizimde yeniden çıkarılmaz (300 uzun rüyada çizim başına ~1 sn sürüyordu, Codex 12 Ara tur 11)
  const seen = new Map(); let room = 5000; // önbellek defterden küçük kalmaz: dolu defterde her çizim girişleri birbirini çıkarıp baştan taramasın (Codex 12 Ara tur 13)
  // Sınır aşılınca yalnız en eski giriş çıkar (hepsi silinip büyük defterde her çizimde baştan taranmasın, Codex 12 Ara tur 12)
  const found = text => { const key = String(text || ''); let r = seen.get(key); if (r) { seen.delete(key); seen.set(key, r); return r; } r = KEYS.filter(k => k[2].test(norm(key))); seen.set(key, r); if (seen.size > room) seen.delete(seen.keys().next().value); return r; };
  function renderDreams() {
    // Etiketler Unicode'da tek biçime (NFC) getirilir: görünüşü aynı "İŞIK" iki ayrı filtre olmaz (Codex 12 Ara tur 18)
    const list = dreams(), tagsOf = d => (d.data.tags || []).map(t => String(t).normalize('NFC')), tags = [...new Set(list.flatMap(tagsOf))];
    if (tagF && !tags.includes(tagF)) tagF = null;
    const shown = tagF ? list.filter(d => tagsOf(d).includes(tagF)) : list;
    room = Math.max(5000, list.length + 100); const symOf = new Map(list.map(d => [d, found(d.data.text)])); // her rüya bir çizimde bir kez taranır
    const symCount = {}; list.forEach(d => symOf.get(d).forEach(k => { symCount[k[1]] = (symCount[k[1]] || 0) + 1; }));
    return `${header('GECENİN DİLİ', 'Düş Defteri ☾', 'Rüyalarını yaz; Ay evresi otomatik eklensin, semboller destedeki kartlara bağlansın.')}
${writing ? `<div class="card pad letter-card"><form id="drForm"><input type="hidden" name="draftId" value="${e(window.ayUuid())}"><div class="form-row"><div class="form-field"><label for="drDate">Tarih</label><input type="date" name="date" id="drDate" required value="${today()}"></div><div class="form-field"><label for="drTitle">Başlık</label><input name="title" id="drTitle" maxlength="60" placeholder="Örn. Uçan at"></div></div>
<div class="form-field"><label for="drText">Rüyan</label><textarea name="text" id="drText" rows="6" required maxlength="4000" placeholder="Hatırladığın her şeyi yaz…"></textarea></div>
<div class="form-field"><label for="drTags">Etiketler</label><input name="tags" id="drTags" maxlength="200" placeholder="#aile #uçmak #deniz"></div>
<div class="ob-choice"><button class="primary-btn" type="submit">☾ Kaydet</button><button class="soft-btn" type="button" data-dr-cancel>Vazgeç</button></div></form></div>` : `<div class="card pad"><button class="primary-btn" data-dr-new>✎ Rüya yaz</button>${Object.keys(symCount).length ? `<p class="hint">Rüyalarında en sık: ${Object.entries(symCount).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, n]) => `${e(k)} (${n})`).join(', ')}</p>` : ''}</div>`}
${tags.length ? `<div class="atlas-filters dr-tags"><button class="mini-btn ${!tagF ? 'active' : ''}" data-dr-tag="">Tümü</button>${tags.map(t => `<button class="mini-btn ${tagF === t ? 'active' : ''}" data-dr-tag="${e(t)}">#${e(t)}</button>`).join('')}</div>` : ''}
${shown.map(d => { const syms = symOf.get(d) || found(d.data.text); return `<div class="card pad dr-item"><div class="eyebrow">${d.data.date ? e(new Date(d.data.date + 'T12:00:00Z').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })) : 'Tarihsiz'} · ${e(moonNow(d.data))}</div><h2 class="card-title">${e(d.data.title || 'İsimsiz rüya')}</h2><p class="fl-body">${e(d.data.text).replace(/\n/g, '<br>')}</p>
${(d.data.tags || []).length ? `<div class="ta-sky">${d.data.tags.map(t => `<span>#${e(t)}</span>`).join('')}</div>` : ''}
${syms.length ? `<h3 class="ap-sub">Rüyandaki semboller</h3>${syms.map(k => `<p class="ap-dig"><b><button type="button" data-symbol="${k[0] === 'ates' ? 'fener' : k[0]}" class="sym-link">${e(k[1])}${k[0] === 'ates' ? ' → Fener, mum ve ışık' : ''}</button></b> — ${e(SYM_MEAN[k[0]] || '')}</p>`).join('')}<p class="hint">Sembol adına dokun: destede geçtiği kartları gör. Rüya sembolleri kişiseldir; anlamı en iyi senin çağrışımların bilir.</p>` : ''}
<button class="link-btn" data-dr-del="${e(d.id)}">Sil</button></div>`; }).join('') || (writing ? '' : '<div class="card pad"><p class="hint">Henüz rüya yazmadın. Uyanır uyanmaz yazmak, hatırlamayı kolaylaştırır.</p></div>')}`;
  }
  document.addEventListener('click', async ev => {
    if (ev.target.closest('[data-dr-new]')) { writing = true; render(); return; }
    if (ev.target.closest('[data-dr-cancel]')) { writing = false; render(); return; }
    const t = ev.target.closest('[data-dr-tag]'); if (t) { tagF = t.dataset.drTag || null; render(); return; }
    const d = ev.target.closest('[data-dr-del]'); if (d && confirm('Bu rüya silinsin mi?')) await remove(d.dataset.drDel);
  });
  function moonOf(date) {
    try { const pts = skyAt(new Date(date + 'T03:00:00')), i = signIndex(pts[1].lon); return `${moonPhase(pts).name} · Ay ${signs[i][0]}'da`.replace("'da", (window.AY_SIGN_LOC?.[i] || '').replace(/^[^']+/, '')); } catch (_) { return ''; }
  }
  // Rüya başka zodyakla kaydedildiyse Ay'ın burcu seçili zodyaktan okunur.
  const moonNow = d => (d.moon && d.date && d.sid !== !!window.AyZodiac?.sidereal?.() && moonOf(d.date)) || d.moon || '';
  document.addEventListener('submit', async ev => {
    if (ev.target.id !== 'drForm') return;
    ev.preventDefault();
    if (ev.target._busy) return; // kayıt sürerken ikinci gönderim (hızlı çift dokunuş) yok sayılır: çift kayıt oluşmasın (tur 7)
    const form0 = ev.target; form0._busy = true;
    try {
      const v = Object.fromEntries(new FormData(ev.target));
      if (!v.date || !v.text.trim()) { toast('Rüyanın tarihini ve metnini yaz.'); return; }
      const tags = [...new Set((v.tags || '').split(/[\s,]+/).map(x => x.replace(/^#/, '').trim().normalize('NFC').toLocaleLowerCase('tr-TR').slice(0, 30)).filter(Boolean))].slice(0, 8); // sınırlı: kayıt yedeğin ve eşitlemenin boyut sınırını aşmasın (Codex tur 2: 60.000 harflik etiket yedekten geri yüklenemiyordu)
      const moon = moonOf(v.date), sid = !!window.AyZodiac?.sidereal?.();
      // draftId taslakla birlikte saklanır: aynı taslak iki sekmede sürdürülüp ikisinde de kaydedilirse tek kayıt olur (beta 15 Ara)
      let id = v.draftId || undefined; if (id && (await window.ayDraftTwin(id, d => d.date === v.date && d.title === v.title.trim() && d.text === v.text.trim())).fresh) id = undefined;
      try { await save('dream', { date: v.date, title: v.title.trim(), text: v.text.trim(), tags, moon, sid }, id); } catch (error) { window.AyRescue?.(ev.target, error); return; }
      writing = false; render(); toast('Rüyan Düş Defteri\'ne yazıldı ☾');
    } finally { form0._busy = false; }
  });
  const tagSeen = [];
  window.AY_PLACE = Object.assign(window.AY_PLACE || {}, { dreams: {
    // Etiket kişisel metindir: geçmişe adı değil, yalnız bu açılışta geçerli sırası yazılır.
    get: () => { if (tagF && !tagSeen.includes(tagF)) tagSeen.push(tagF); return { t: tagF ? tagSeen.indexOf(tagF) : null }; },
    set: v => { tagF = tagSeen[v?.t] || null; },
    el: v => [...document.querySelectorAll('[data-dr-del]')].find(b => b.dataset.drDel === v.id)?.closest('.dr-item')
  } });
  window.AY_VIEWS = Object.assign(window.AY_VIEWS || {}, { dreams: renderDreams });
  if (typeof navItems !== 'undefined' && !navItems.some(x => x[0] === 'dreams')) { const i = navItems.findIndex(x => x[0] === 'futureletter'); navItems.splice(i + 1, 0, ['dreams', '☾', 'Düş Defteri']); }
})();
