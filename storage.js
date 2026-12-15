/* Ay Atlası: misafir ve hesap verilerini bu cihazda ayrı tutan yerel katman. */
/* iOS 15.0–15.4 WebView `inert` tanımaz: hesap geçişinde/çıkışta document.body.inert = true kilidi işe yaramıyor, eski ekrana
 * dokunulabiliyordu (Codex 12 Ara tur 20). Tanımayan tarayıcıda öznitelik + dokunma/klavye engeli olarak taklit edilir (native.css [inert]). */
try { if (typeof HTMLElement !== 'undefined' && typeof document !== 'undefined' && typeof document.addEventListener === 'function' && !('inert' in HTMLElement.prototype)) {
  Object.defineProperty(HTMLElement.prototype, 'inert', { configurable: true, get() { return this.hasAttribute('inert'); }, set(v) { if (v) { this.setAttribute('inert', ''); if (this.contains(document.activeElement)) document.activeElement.blur?.(); } else this.removeAttribute('inert'); } });
  const stop = ev => { if (ev.target?.closest?.('[inert]')) { ev.preventDefault(); ev.stopImmediatePropagation(); if (ev.type === 'focusin') ev.target.blur?.(); } };
  for (const t of ['click', 'keydown', 'keypress', 'input', 'submit', 'focusin', 'pointerdown', 'touchstart', 'mousedown']) document.addEventListener(t, stop, true);
} } catch (_) {}
(() => {
  const KEY = 'ay-atlasi-v1';
  const OLD_KEY = 'lunara-defter-v1';
  let activeKey = KEY;
  // crypto.randomUUID iOS 15.4'ten önce yok.
  window.ayUuid = () => {
    if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    const b = crypto.getRandomValues(new Uint8Array(16)); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128;
    const h = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
  };
  // Yedekten gelen kaydın gövdesi: türünün vazgeçilmez alanları yerinde mi? Bozuk satır sağlam kaydı ezmesin.
  // Takvimde gerçekten olan gün (30 Şubat bazı tarayıcılarda sessizce 2 Mart sayılır).
  const isDay = v => { if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false; const d = new Date(v + 'T00:00:00Z'); return !isNaN(d) && d.toISOString().slice(0, 10) === v; };
  const isCard = id => typeof id === 'string' && (typeof deck === 'undefined' || deck.some(c => c.id === id));
  const isTime = v => typeof v === 'string' && /^([01]?\d|2[0-3]):[0-5]\d(:[0-5]\d(\.\d+)?)?$/.test(v);
  const isPlace = d => [['latitude', 90], ['longitude', 180]].every(([k, max]) => d[k] === undefined || d[k] === null || (typeof d[k] !== 'object' && Number.isFinite(Number(d[k])) && Math.abs(Number(d[k])) <= max));
  const isBirth = d => isDay(d.date) && (!!d.unknownTime || isTime(d.time)) && isPlace(d);
  const isZone = z => { try { new Intl.DateTimeFormat('en', { timeZone: z }); return true; } catch (_) { return false; } };
  // Saat o gün o saat diliminde gerçekten var mı? Yaz saatine geçişte atlanan saat (New York 9 Mart 2025 02.30) haritayı hesaplatmaz;
  // yedekten gelen böyle bir profil sağlam profili ezmesin (Codex 11 Ara tur 4). İki kez yaşanan saat (geri alış) geçerlidir.
  const offAt = (ms, z) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: z, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(new Date(ms)).map(x => [x.type, x.value])); return Date.UTC(+p.year, p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second) - Math.floor(ms / 1000) * 1000; };
  const realTime = (day, time, z) => { try { const [y, m, d] = day.split('-').map(Number), [h, mi, se = 0] = time.split(':').map(Number), want = Date.UTC(y, m - 1, d, h, mi, Math.floor(se || 0)); for (let k = -24; k <= 24; k += 6) { const o = offAt(want + k * 36e5, z); if (offAt(want - o, z) === o) return true; } return false; } catch (_) { return true; } };
  const MUST = {
    daily_card: d => isDay(d.date) && isCard(d.card),
    tarot_reading: d => Array.isArray(d.cards) && d.cards.every(isCard) && (d.date === undefined || isDay(d.date)) && (d.positions === undefined || Array.isArray(d.positions)) && (d.reversed === undefined || (Array.isArray(d.reversed) && d.reversed.every(isCard))),
    birth_profile: d => isBirth(d) && ['latitude', 'longitude'].every(k => d[k] !== undefined && d[k] !== null && d[k] !== '') /* doğum formu ilk sürümden beri koordinatsız kaydetmez: koordinatı eksik yedek satırı kayıtlı yeri silmesin (Codex b17) */ && !!d.timezone && isZone(d.timezone) && (d.unknownTime ? ['00:30', '06:00', '12:00', '18:00', '23:30'].some(t => realTime(d.date, t, d.timezone)) : realTime(d.date, d.time, d.timezone)) /* saatsizde gün o dilimde yaşanmış olmalı (Samoa 30.12.2011; Codex 11 Ara tur 5) */, person: d => isDay(d.date) && (!d.time || isTime(d.time)) && isPlace(d) && (!d.timezone || isZone(d.timezone)), mood: d => isDay(d.date),
    // Evre yazıları metin olmalı: sayı olan bozuk satır Ay Defteri arşivini çökertiyordu (GPT).
    moon_cycle: d => (d.cycle === undefined || isDay(d.cycle)) && ['new', 'first', 'full', 'last'].every(k => d[k] === undefined || (plain(d[k]) && Object.values(d[k]).every(v => typeof v === 'string'))),
    dream: d => typeof d.text === 'string' && (!d.date || isDay(d.date)) && (d.tags === undefined || Array.isArray(d.tags)),
    future_letter: d => isDay(d.openOn) && typeof d.body === 'string' && ['written', 'opened'].every(k => !d[k] || typeof d[k] !== 'string' || isDay(d[k])),
    // Gökyüzünün Mektubu türetilmiş kayıttır: eksikse alınmaz, Bugün ekranı o günün mektubunu yeniden hesaplar (dot: eksik Ay burcu ekranı bozuyordu).
    sky_letter: d => isDay(d.day) && PHASES.includes(d.phase) && Number.isInteger(d.moonSign) && d.moonSign >= 0 && d.moonSign < 12 && Number.isFinite(d.moonDeg) && d.moonDeg >= 0 && d.moonDeg < 30
      && Number.isFinite(d.illum) && d.illum >= 0 && d.illum <= 100 && (d.sid === undefined || typeof d.sid === 'boolean') && (d.transit === undefined || d.transit === null || (plain(d.transit) && ['a', 'aSym', 'aDom', 'b', 'bSym', 'bDom', 'name', 'meaning'].every(k => typeof d.transit[k] === 'string') && Number.isFinite(d.transit.orb) && (d.transit.orbTo === undefined || Number.isFinite(d.transit.orbTo))))
  };
  const PHASES = ['Yeni Ay', 'Büyüyen Hilal', 'İlk Dördün', 'Büyüyen Şişkin Ay', 'Dolunay', 'Küçülen Şişkin Ay', 'Son Dördün', 'Küçülen Hilal']; // mystic.js moonPhase adları
  const TEXTS = ['question', 'note', 'title', 'text', 'body', 'name', 'city'];
  const KINDS = ['birth_profile', 'daily_card', 'dream', 'future_letter', 'mood', 'moon_cycle', 'person', 'sky_letter', 'tarot_reading']; // uygulamanın yazdığı bütün kayıt türleri
  window.ayValidData = (kind, d) => validData(kind, d);
  function validData(kind, d) {
    if (!d || typeof d !== 'object' || Array.isArray(d)) return false;
    if (TEXTS.some(k => d[k] !== undefined && d[k] !== null && typeof d[k] !== 'string')) return false;
    // Tek dev satır bütün eşitlemeyi durdurmasın. Not kayıtları (Ay Defteri, kart, okuma) cihazlar arası birleşmede satır satır
    // büyüyebilir (4 cihaz × 12 alan × 1.500 harf > 60.000): uygulamanın kendi ürettiği bu kayıt kendi yedeğinden geri gelir (Codex 11 Ara).
    return JSON.stringify(d).length < (['daily_card', 'tarot_reading', 'moon_cycle'].includes(kind) ? 400000 : 60000) && (!has(MUST, kind) || MUST[kind](d));
  }
  // Yedekteki ayarlardan yalnız tanınan ve türü doğru olanlar alınır.
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k), plain = v => !!v && typeof v === 'object' && !Array.isArray(v), bool = v => typeof v === 'boolean', str = v => typeof v === 'string';
  const SETTINGS = {
    display_name: str, theme: str, house_system: str, rulership: str, zodiac: str, reminder_time: v => str(v) && /^([01]\d|2[0-3]):[0-5]\d$/.test(v), star_density: Number.isFinite,
    motion: bool, reversed_cards: bool, onboarded: bool, onboard_resume: bool, onboard_remind: bool, reminder_on: bool, moon_reminders: bool, event_reminders: bool, transit_reminders: bool,
    fav_readings: v => Array.isArray(v) && v.every(str), academy_best: v => plain(v) && Object.values(v).every(Number.isFinite), reading_reviews: plain, iz: plain
  };
  const validSettings = s => Object.fromEntries(Object.entries(s).filter(([k, v]) => Object.prototype.hasOwnProperty.call(SETTINGS, k) && SETTINGS[k](v)));
  /* Aynı kayıt iki cihazda ayrı ayrı düzenlenirse hiçbir not kaybolmasın.
   * Her not alanı, onu hangi cihazın en son ne zaman yazdığını taşır (data.iz). Bir taraf öbürünün bütün yazımlarını
   * görmüşse yeni olan geçerlidir; ikisi de görmemişse (çevrimdışı yazım) iki metin de kalır. Sonuç her cihazda aynıdır. */
  const NOTED = ['daily_card', 'tarot_reading', 'moon_cycle'], OLD = 'eski';
  const fieldsOf = (kind, d) => kind === 'moon_cycle' ? Object.keys(d).filter(k => k !== 'iz' && !k.includes('.') && plain(d[k])).flatMap(k => Object.keys(d[k]).map(q => `${k}.${q}`)) : ['note'];
  const textAt = (d, p) => { const [k, ...q] = p.split('.'), v = q.length ? plain(d[k]) && has(d[k], q.join('.')) ? d[k][q.join('.')] : '' : d[k]; return typeof v === 'string' ? v : ''; };
  const withText = (d, p, v) => { const [k, ...q] = p.split('.'); return { ...d, [k]: q.length ? { ...(plain(d[k]) ? d[k] : {}), [q.join('.')]: v } : v }; };
  // Metnin kısa özeti: işaretleri tanımayan eski sürüm notu değiştirdiyse özet tutmaz; o yazım ayrı sayılır.
  const sum = t => { let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return h; };
  const izAt = (x, p) => {
    const d = x.data, t = textAt(d, p), o = plain(d.iz) && has(d.iz, p) && plain(d.iz[p]) ? d.iz[p] : null;
    const e = o ? Object.entries(o).filter(([k, n]) => k !== '#' && Number.isFinite(n) && n < 1e15) : [];
    if (o ? o['#'] !== sum(t) : t) return [...e.filter(v => v[0] !== OLD), [OLD, Math.round((x.updated || 0) * 1000)]];
    return e;
  };
  const last = e => Math.max(0, ...e.map(v => v[1]));
  const knows = (a, b) => b.every(([k, n]) => a.some(v => v[0] === k && v[1] >= n)); // a, b'nin bütün yazımlarını görmüş
  const union = (a, b) => Object.fromEntries([...a, ...b].sort((v, w) => v[1] - w[1]));
  /* İki cihazda silme (7 Ara 2026): silme de bir yazımdır. Silme izi (data.iz['~']) silinen hâlin bütün yazımlarını ve silmenin kendisini
   * taşır; metin taşımaz. Silinip aynı kimlikle yeniden açılan kayıt (aynı günün kartı) bu izi devralır: silmeyi gördüğü bilinir.
   * Böylece silme ile düzenleme karşılaşınca hangisinin öbürünü gördüğü kesin bilinir (zamana bakılmaz). */
  const SET = ['mood', 'sky_letter', 'birth_profile']; // "o günün değeri": yeniden seçilince yazılır, son yazan kazanır (app.js SET_KINDS)
  const seenOf = x => { const o = x && plain(x.data) && plain(x.data.iz) ? x.data.iz['~'] : null; const e = plain(o) ? Object.entries(o).filter(([k, n]) => k && Number.isFinite(n) && n < 1e15) : []; return e.length ? e : null; };
  const recVec = x => x && plain(x.data) ? Object.entries(union(x.deleted || !NOTED.includes(x.kind) ? [] : fieldsOf(x.kind, x.data).flatMap(p => izAt(x, p)), seenOf(x) || [])) : [];
  const bare = x => { const e = seenOf(x); return e ? { iz: { '~': Object.fromEntries(e) } } : {}; }; // silme izinden geriye yalnız bu kalır
  const devices = {};
  function deviceOf(box) {
    const k = 'ay-atlasi-cihaz' + box.slice(KEY.length);
    try { const v = localStorage.getItem(k) || devices[box] || window.ayUuid().slice(0, 8); devices[box] = v; localStorage.setItem(k, v); } catch (_) { devices[box] = devices[box] || window.ayUuid().slice(0, 8); }
    return devices[box];
  }
  function marked(item, old, box) {
    const d = { ...item.data }, was = old && !old.deleted && plain(old.data) ? old : { data: {} }, iz = {}; delete d.iz;
    new Set([...fieldsOf(item.kind, d), ...fieldsOf(item.kind, was.data)]).forEach(p => {
      const e = izAt(was, p), t = textAt(d, p), next = t === textAt(was.data, p) ? e : [...e, [deviceOf(box), Math.max(Date.now(), last(e) + 1)]];
      if (next.length) iz[p] = { ...union(next, []), '#': sum(t) };
    });
    const seen = seenOf(old); if (seen) iz['~'] = Object.fromEntries(seen); // silme izinin üstüne açılan kayıt silmeyi görmüştür; sonraki hâller de bilir
    return Object.keys(iz).length ? { ...d, iz } : d;
  }
  // Restore legacy local-date IDs against the same ±36h new-moon window as Ay Defteri.
  function restoredCycle(item, ids) {
    if (item.kind !== 'moon_cycle' || item.deleted || !item.id.startsWith('moon-')) return item;
    const day = item.id.slice(5);
    if (!isDay(day)) return item;
    if (!ids.has(day)) {
      const noon = Date.parse(day + 'T12:00:00Z');
      let utc = day;
      try {
        const moon = window.Astronomy.SearchMoonPhase(0, new Date(noon - 36 * 3600000), 3);
        if (moon) utc = moon.date.toISOString().slice(0, 10);
      } catch (_) { /* Preserve the original record if its lunar date cannot be resolved. */ }
      ids.set(day, utc);
    }
    const utc = ids.get(day);
    if (day === utc) return item;
    const data = { ...item.data, cycle: utc }, iz = { ...data.iz };
    // Unversioned notes from distinct IDs are independent writers. Retain their
    // origin when merging so an older backup cannot undo a subsequent edit.
    for (const field of fieldsOf(item.kind, data)) {
      const versions = izAt(item, field);
      if (versions.some(([key]) => key === OLD)) {
        iz[field] = { ...Object.fromEntries(versions.map(([key, n]) => [key === OLD ? OLD + ':' + day : key, n])), '#': sum(textAt(data, field)) };
      }
    }
    if (Object.keys(iz).length) data.iz = iz;
    return { ...item, id: 'moon-' + utc, data };
  }
  // İki metin: eski yazılan önce; öbürünün yalnız burada olmayan satırları eklenir.
  function both(n, m) {
    const have = n.split('\n').reduce((c, l) => c.set(l, (c.get(l) || 0) + 1), new Map());
    const more = m.split('\n').filter(l => { if (!l.trim()) return false; const c = have.get(l) || 0; if (c) have.set(l, c - 1); return !c; });
    return [n, ...more].filter(Boolean).join('\n');
  }
  // Alan sırasından bağımsız yazım: veritabanı (jsonb) anahtarları kendi sırasına koyar.
  const canon = v => Array.isArray(v) ? `[${v.map(canon).join()}]` : v && typeof v === 'object' ? `{${Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join()}}` : String(JSON.stringify(v));
  /* a ile b'nin birleşimi; yeni olanı almak yetiyorsa null. */
  function merge(a, b) {
    if (!a || !b || a.kind !== b.kind) return null;
    if (!!a.deleted !== !!b.deleted) return fight(a, b);
    if (a.deleted || !NOTED.includes(a.kind) || !plain(a.data) || !plain(b.data)) return null;
    // Biri öbürünün görmediği bir silmeyi görmüşse (silinip yeniden açılmış kayıt): silmeden önceki kopya yeni kayda karışmaz.
    // O kopyaya yazılmış not, yazan cihazda saklanır (aşağıda lost). Yeni kayıt zaten yeniyse bir şey yapmaya gerek yok.
    const sa = seenOf(a), sb = seenOf(b), behind = (x, e) => !!e && !knows(recVec(x), e);
    if (behind(a, sb) !== behind(b, sa)) { const [V, U] = behind(a, sb) ? [b, a] : [a, b]; return (V.updated || 0) > (U.updated || 0) ? null : { ...V, updated: Math.max(Date.now() / 1000, (a.updated || 0) + 0.001, (b.updated || 0) + 0.001) + Math.random() / 10 }; }
    const key = x => [Number(x.data.at) || 0, String(x.data.card)], [x, y] = [key(a), key(b)], tie = (a.updated || 0) === (b.updated || 0);
    if (tie && canon(a.data) === canon(b.data)) return null;
    const firstA = x[0] < y[0] || (x[0] === y[0] && x[1] < y[1]), other = a.kind === 'daily_card' && (x[0] !== y[0] || x[1] !== y[1]);
    // Aynı günün iki ayrı çekimi: ilk çekilen kart kalır. Aynı kayıtsa öbür alanlar yeni olandan gelir.
    const aWins = other ? firstA : tie ? canon(a.data) > canon(b.data) : (a.updated || 0) > (b.updated || 0), [W, L] = aWins ? [a, b] : [b, a];
    // Ayrı çekimlerde eski sürümün ortak işareti sıra göstermez; boş iz de "görmüş" sayılmaz.
    const over = (v, u) => other ? u.length && !u.some(e => e[0] === OLD) && knows(v, u) : knows(v, u);
    let d = W.data, changed = tie || (other && !(W.updated > (L.updated || 0))), joined = false; const iz = {};
    new Set([...fieldsOf(W.kind, W.data), ...fieldsOf(W.kind, L.data)]).forEach(p => {
      const w = textAt(W.data, p), l = textAt(L.data, p), vw = izAt(W, p), vl = izAt(L, p), u = union(vw, vl);
      let t = w;
      if (w === l) { if (!knows(vw, vl)) changed = true; }
      else if (!over(vw, vl)) {
        if (over(vl, vw)) t = l;
        else { t = !other && (last(vl) < last(vw) || (last(vl) === last(vw) && l < w)) ? both(l, w) : both(w, l); if (w && l && t !== w && t !== l) joined = true; if (!knows(vw, vl)) changed = true; }
      }
      if (t !== w) { d = withText(d, p, t); changed = true; }
      if (Object.keys(u).length) iz[p] = { ...u, '#': sum(t) };
    });
    const seen = union(sa || [], sb || []); // gördükleri silmeler birleşimde de kalır
    if (Object.keys(seen).length) { iz['~'] = seen; if (canon(seen) !== canon(Object.fromEntries(seenOf(W) || []))) changed = true; }
    if (!changed) return null;
    const m = { ...W, data: Object.keys(iz).length ? { ...d, iz } : d, updated: Math.max(Date.now() / 1000, (a.updated || 0) + 0.001, (b.updated || 0) + 0.001) + Math.random() / 10 }; // iki cihaz ayrı şeyleri birleştirirse damgalar eşit kalmasın
    return joined ? Object.defineProperty(m, 'joined', { value: true }) : m;
  }
  /* Silme ile düzenleme karşılaşınca: düzenleme silmeyi görmemişse silme kazanır; iz yeni zamanla döner ki her cihaz (eski sürüm de) alsın.
   * Silme zaten yeniyse son yazan kuralı yeter. O günün değeri ve eski sürümün izsiz silmesi eskisi gibi: son yazan kazanır.
   * Kişi, mektup, rüya kimlikleri yeniden kullanılmaz: canlı kopyaları silmeyi görmüş olamaz, silme hep kazanır. */
  function fight(a, b) {
    const [D, L] = a.deleted ? [a, b] : [b, a];
    if (SET.includes(D.kind) || (L.updated || 0) < (D.updated || 0)) return null;
    if (NOTED.includes(D.kind)) { const e = seenOf(D); if (!e || knows(recVec(L), e)) return null; }
    return { id: D.id, kind: D.kind, deleted: true, data: bare(D), updated: Math.max(Date.now() / 1000, (D.updated || 0) + 0.001, (L.updated || 0) + 0.001) };
  }
  /* Bu cihazda yazılıp, yerine geçen hâlin (silme izi ya da silmeyi görmüş yeni kayıt) hiç görmediği notlar: kaybolmasın, saklansın.
   * Yalnız bu cihazın kendi yazımları: aynı notu almış üçüncü cihaz ikinci kez saklamaz. İzsiz (eski sürüm) silmede bilinemez, saklanmaz. */
  function lost(L, X, box) {
    if (!L || L.deleted || !NOTED.includes(L.kind) || !plain(L.data) || !X || (X.deleted && !seenOf(X))) return [];
    const me = deviceOf(box), xv = recVec(X);
    return fieldsOf(L.kind, L.data).map(p => ({ p, t: textAt(L.data, p).trim(), own: izAt(L, p).filter(v => v[0] === me) })).filter(f => f.t && f.own.length && !knows(xv, f.own)).map(({ p, t }) => ({ p, t }));
  }
  window.AyMerge = { kinds: NOTED, set: SET, of: merge };

  /* Ayarlar iki cihazda ayrı ayrı değişirse hiçbiri kaybolmasın (GPT 13. tur #5).
   * Eskiden bütün ayar nesnesi tek parça eşitleniyordu: telefonda bir okumayı değerlendirip bilgisayarda temayı
   * değiştirince, sonra yazanın nesnesi öbürünü siliyordu. Artık her ayar ve her değerlendirme, favori, akademi skoru
   * kendi damgasını taşır (settings.iz: yol → [zaman, değerin özeti]); birleştirmede her yol için yeni olan kalır.
   * Kaldırılan değerlendirmenin damgası kalır (silme izi), öbür cihazdaki eski değer geri gelmez. Akademi skorunda büyük olan kalır.
   * Özet tutmuyorsa değer damgayı tanımayan eski bir sürümde değişmiştir: o tarafın genel ayar zamanı geçerli sayılır. */
  const MAPS = { reading_reviews: 'map', fav_readings: 'set', academy_best: 'max' };
  const splitPath = p => { const i = p.indexOf('/'); return i > 0 && has(MAPS, p.slice(0, i)) ? [p.slice(0, i), p.slice(i + 1)] : [p, undefined]; };
  const pathsOf = s => Object.keys(s || {}).filter(k => k !== 'iz').flatMap(k => !has(MAPS, k) ? [k]
    : MAPS[k] === 'set' ? (Array.isArray(s[k]) ? s[k].filter(str).map(x => `${k}/${x}`) : []) : (plain(s[k]) ? Object.keys(s[k]).map(x => `${k}/${x}`) : []));
  function valAt(s, p) {
    const [k, sub] = splitPath(p);
    if (sub === undefined) return has(s, k) ? s[k] : undefined;
    const v = s[k];
    if (MAPS[k] === 'set') return Array.isArray(v) && v.includes(sub) ? true : undefined;
    return plain(v) && has(v, sub) ? v[sub] : undefined;
  }
  function put(o, p, v) {
    if (v === undefined) return;
    const [k, sub] = splitPath(p);
    if (sub === undefined) { o[k] = v; return; }
    if (MAPS[k] === 'set') { if (v === true) (o[k] = Array.isArray(o[k]) ? o[k] : []).push(sub); }
    else (o[k] = plain(o[k]) ? o[k] : {})[sub] = v;
  }
  const izOf = s => plain(s?.iz) ? s.iz : {};
  const goodIz = e => Array.isArray(e) && Number.isFinite(e[0]) && e[0] >= 0 && e[0] < 1e15 && Number.isFinite(e[1]);
  // side: { settings, updated }. Damgası olmayan değer: tarafın genel ayar zamanı; hiç olmayan değer: 0.
  // CUT: budanan (180 günden eski) silme izlerinin en yenisinin zamanı. Favori/değerlendirme yolu bu tarafta yoksa ve izi de yoksa
  // silmesi budanmış olabilir: damgası CUT sayılır. Böylece 180 günden uzun çevrimdışı kalan cihazın daha eski değeri, kaldırılmış
  // favoriyi geri getirmez (Codex 12 Ara tur 14). Akademi en yüksek puanları (max) hiç silinmediği için bundan etkilenmez.
  const CUT = '#budama', cutOf = s => goodIz(izOf(s)[CUT]) ? izOf(s)[CUT][0] : 0, real = p => p !== CUT;
  // Favori/değerlendirme silme izleri yaşla değil sayıyla budanır: en yeni 300 iz (yaklaşık 18 KB) kalır, fazlası düşer ve en yenisinin
  // zamanı CUT'a geçer. Böylece CUT yalnız çok sayıda silme yapılmışsa devreye girer; hiç silinmemiş, öbür cihazın görmediği eski
  // favori ancak o durumda elenebilir (Codex 12 Ara tur 15–16).
  const TOMBS = 300, tombish = (p, v) => { if (v !== undefined) return false; const [k, sub] = splitPath(p); return sub !== undefined && !!MAPS[k] && MAPS[k] !== 'max'; };
  function trim(tombs, iz, cut) {
    tombs.sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1));
    // Yalnız sıraya bakılır, cihaz saatine bakılmaz: aynı izlerden iki cihaz aynı sonucu üretir ve satır büyümez (Codex 12 Ara tur 16)
    tombs.forEach(([p, t], i) => { if (!(t > 0)) return; if (i < TOMBS) iz[p] = [t, sum(canon(undefined))]; else cut = Math.max(cut, t); });
    return cut;
  }
  function stampAt(side, p) {
    const s = side.settings || {}, e = izOf(s)[p], v = valAt(s, p);
    if (goodIz(e) && e[1] === sum(canon(v))) return e[0];
    if (v === undefined && !goodIz(e)) { const [k, sub] = splitPath(p); return sub !== undefined && MAPS[k] && MAPS[k] !== 'max' ? cutOf(s) : 0; }
    return Math.max(0, Number(side.updated) || 0);
  }
  // Harita ve kümelerin biçimi sabit: favoriler sıralı (iki cihaz aynı sonucu yazsın), boşalan anahtar boş kalır.
  function shaped(out, ...from) {
    for (const k of Object.keys(MAPS)) if (from.some(s => s && has(s, k))) out[k] = out[k] ?? (MAPS[k] === 'set' ? [] : {});
    if (Array.isArray(out.fav_readings)) out.fav_readings = [...new Set(out.fav_readings)].sort();
    return out;
  }
  // Silme izi süresiz tutulmaz (ayar satırı bulutta 50 KB ile sınırlı; GPT): 180 günden eski izler düşer.
  const OLD_MARK = 180 * 864e5, keep = (v, t) => v !== undefined || t > Date.now() - OLD_MARK;
  function mergeSettings(a, b) {
    const A = a.settings || {}, B = b.settings || {}, out = {}, iz = {};
    const paths = new Set([...pathsOf(A), ...pathsOf(B), ...Object.keys(izOf(A)), ...Object.keys(izOf(B))].filter(real));
    let top = Math.max(Number(a.updated) || 0, Number(b.updated) || 0), cut = Math.max(cutOf(A), cutOf(B)); const tombs = [];
    for (const p of paths) {
      const va = valAt(A, p), vb = valAt(B, p), ta = stampAt(a, p), tb = stampAt(b, p), [k, sub] = splitPath(p);
      let v;
      if (MAPS[k] === 'max' && sub !== undefined) v = [va, vb].filter(Number.isFinite).reduce((x, y) => Math.max(x, y), -Infinity);
      else v = ta !== tb ? (ta > tb ? va : vb) : va === undefined ? vb : vb === undefined ? va : canon(va) >= canon(vb) ? va : vb;
      if (v === -Infinity) v = undefined;
      put(out, p, v);
      // Damgası 0 olan (hiç değişmemiş varsayılan) değer de işaretlenir: sonradan genel zamanı alıp buluttakini ezmesin (GPT).
      const t = Math.max(ta, tb);
      if (tombish(p, v)) { tombs.push([p, t]); top = Math.max(top, t); } else if (keep(v, t)) { iz[p] = [t, sum(canon(v))]; top = Math.max(top, t); }
    }
    shaped(out, A, B);
    cut = trim(tombs, iz, cut);
    if (cut > 0) iz[CUT] = [cut, 0];
    if (Object.keys(iz).length) out.iz = iz;
    return { settings: out, updated: top };
  }
  // Bu cihazda yazılan ayar: yalnız değişen yollar yeni damga alır. Damgasız eski değerler önceki ayar zamanıyla damgalanır.
  function stamped(prev, next, now) {
    const P = prev.settings || {}, out = shaped({ ...next }, P, next), iz = {};
    delete out.iz; let cut = cutOf(P); const tombs = [];
    for (const p of new Set([...pathsOf(P), ...pathsOf(out), ...Object.keys(izOf(P))].filter(real))) {
      const a = valAt(P, p), b = valAt(out, p), t = stampAt(prev, p);
      // Kesirli damga: saatleri farklı iki cihaz aynı "önceki + 1" damgasını üretmesin (eşitlikte silme kayboluyordu; GPT).
      if (canon(a) !== canon(b)) { const st = Math.max(now, t + 1) + Math.random(); if (tombish(p, b)) tombs.push([p, st]); else iz[p] = [st, sum(canon(b))]; } // yeni silme de sayıya girer (Codex 12 Ara tur 16)
      else if (tombish(p, b)) tombs.push([p, t]);
      else if (keep(b, t)) iz[p] = [t, sum(canon(b))];
    }
    cut = trim(tombs, iz, cut);
    if (cut > 0) iz[CUT] = [cut, 0];
    if (Object.keys(iz).length) out.iz = iz;
    return out;
  }
  const sameSettings = (x, y) => canon(x || {}) === canon(y || {});
  const keyOf = uid => uid ? `${KEY}-user-${uid}` : KEY;

  /* Kalıcı saklama (yalnız uygulamada). Tarayıcı belleği (localStorage) iOS'ta yer
   * daralınca sistem tarafından silinebiliyor. Bu yüzden Ay Atlası'na ait her anahtar
   * telefonun kendi kalıcı ayar deposuna (Capacitor Preferences: Android'de
   * SharedPreferences, iOS'ta UserDefaults) da kopyalanır. Açılışta localStorage boş
   * bulunursa oradan geri yüklenir. Android'in otomatik yedeği kapalıdır. */
  const cap = window.Capacitor;
  const Prefs = cap?.isNativePlatform?.() ? cap.registerPlugin('Preferences') : null;
  const MIRROR = /^(ay-atlasi|sb-)/;
  const set = Storage.prototype.setItem, rem = Storage.prototype.removeItem; // asıl yazım (kalıcı depoya kopyalamadan)
  /* Telefon deposundan okunamayan kayıt (held) ya da hiç listelenemeyen depo (blind): bu açılışta o kayda yapılan yazım telefondaki
   * sağlam kopyanın üstüne kopyalanmaz. Yoksa geçici bir okuma hatasında boş açılan kutu (ör. otomatik Gökyüzünün Mektubu yazımı)
   * misafirin telefondaki bütün kayıtlarını silebiliyordu (Codex 12 Ara tur 20). Kopya bir sonraki açılışta yeniden okunur. */
  const held = new Set(); let blind = false;
  const mirrorOk = k => MIRROR.test(k) && !(blind && /^ay-atlasi-v1/.test(k)) && !held.has(k); // blind: yalnız kayıt kutuları korunur; silme işaretleri yine yazılır
  /* Korunan kutuya bu açılışta yazıldıysa işaret (TUT, kalıcı depoya kopyalanmaz) kalır: sonraki açılışta telefondaki eski kopya
   * okunur ve WebView'daki yeni kayıtlarla birleştirilir; yoksa WebView dolu olduğu için okunmaz, ilk yazım eskileri silerdi (Codex 12 Ara tur 21) */
  const TUT = 'ay_tut\n'; const SIL = 'ay_sil\n';
  const joinBox = (old, cur) => { try { const o = JSON.parse(old), c = JSON.parse(cur); if (!o || !c || !Array.isArray(o.items) || !Array.isArray(c.items)) return cur; const m = new Map(o.items.filter(x => x && x.id).map(x => [x.id, x])); for (const x of c.items) { const p = x && m.get(x.id); if (!p || (x.updated || 0) >= (p.updated || 0)) m.set(x.id, x); } const st = mergeSettings({ settings: o.settings || {}, updated: o.settingsUpdated || 0 }, { settings: c.settings || {}, updated: c.settingsUpdated || 0 }); return JSON.stringify({ ...o, ...c, items: [...m.values()], settings: st.settings, settingsUpdated: Math.max(st.updated, o.settingsUpdated || 0, c.settingsUpdated || 0) }); } catch (_) { return cur; } }; // ayarlar alan alan (damgayla) birleşir: yeni kutunun varsayılanı eski favori/değerlendirmeyi ezmez (beta 15 Ara, Codex)
  if (Prefs) {
    // Koruma işareti (TUT) veriden ÖNCE yazılır: yazılamazsa (yer dolu) kayıt da yazılmamış olur ve hata dürüsttür;
    // eskiden kayıt yazılıp işaret hata verince "kaydedilemedi" denip yeniden denemede çift kayıt oluşuyordu (beta 15 Ara, Codex)
    Storage.prototype.setItem = function (k, v) { const own = this === localStorage && MIRROR.test(k); if (own) rem.call(this, SIL + k); if (own && !mirrorOk(k) && /^ay-atlasi-v1/.test(k)) set.call(this, TUT + k, '1'); set.call(this, k, v); if (own && mirrorOk(k)) Prefs.set({ key: k, value: String(v) }).catch(() => {}); };
    /* Silme işareti (SIL, kalıcı depoya kopyalanmaz) telefondaki kopya gerçekten silinene dek kalır: silme hata verirse ya da hiç yanıt
     * gelmezse sonraki açılışta o kopya geri yüklenmez, yeniden silinir (beta 15 Ara, Codex: çıkıştan sonra önceki hesap geri açılıyordu) */
    Storage.prototype.removeItem = function (k) { rem.call(this, k); if (this !== localStorage || !MIRROR.test(k)) return; try { set.call(this, SIL + k, '1'); } catch (_) {} if (mirrorOk(k)) Prefs.remove({ key: k }).then(() => { if (localStorage.getItem(k) === null) rem.call(localStorage, SIL + k); }, () => {}); };
  }
  const restored0 = (async () => {
    if (!Prefs) return;
    try {
      let keys; try { ({ keys } = await Prefs.keys()); } catch (_) { try { ({ keys } = await Prefs.keys()); } catch (_) { blind = true; return; } }
      // Silinmiş hesabın telefonda kalan kopyası geri yüklenmez, yeniden silinir (sync.js deleteAccount; Codex 11 Ara tur 5).
      const G = 'ay-atlasi-silinen-hesaplar'; let gone = [];
      // İki depodaki listelerin birleşimi: biri eksik kalmış olabilir (Codex 12 Ara tur 7: WebView ["B"], kalıcı depo ["A","B"] iken A geri geliyordu)
      const list = v => { try { const L = JSON.parse(v || '[]'); return Array.isArray(L) ? L.filter(u => typeof u === 'string' && u) : []; } catch (_) { return []; } };
      let fromPrefs = []; try { fromPrefs = list((await Prefs.get({ key: G })).value); } catch (_) {}
      // Hesaba özel işaretler (sync.js: silme sırasında telefon deposu yanıt vermediyse) de sayılır (Codex 12 Ara tur 17)
      const one = 'ay-atlasi-silinen-hesap-', marks = [...new Set([...keys, ...Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i))])].filter(k => k?.startsWith(one));
      gone = [...new Set([...list(localStorage.getItem(G)), ...fromPrefs, ...marks.map(k => k.slice(one.length))])];
      const dead = k => gone.some(u => k === `ay-atlasi-v1-user-${u}` || k.startsWith(`ay-atlasi-v1-user-${u}\n`) || k === `ay-atlasi-cihaz-user-${u}`);
      if (gone.length) {
        const localKeys = []; for (let i = 0; i < localStorage.length; i++) localKeys.push(localStorage.key(i));
        localKeys.filter(k => k && dead(k)).forEach(k => rem.call(localStorage, k)); // WebView'da kalan kopya da (Codex tur 6: kalıcı depoya geri kopyalanıyordu)
        for (const k of keys.filter(dead)) { try { await Prefs.remove({ key: k }); } catch (_) {} }
        let left = null; try { left = (await Prefs.keys()).keys.filter(dead); } catch (_) {}
        // Yalnız kalıntısı süren hesap listede kalır (Codex tur 6: temizlenen hesap da kalıyordu)
        const still = left ? gone.filter(u => left.some(k => k === `ay-atlasi-v1-user-${u}` || k.startsWith(`ay-atlasi-v1-user-${u}\n`) || k === `ay-atlasi-cihaz-user-${u}`)) : gone;
        if (!still.length) localStorage.removeItem(G); else localStorage.setItem(G, JSON.stringify(still));
        for (const k of marks) { const u = k.slice(one.length); if (!still.includes(u)) { rem.call(localStorage, k); try { await Prefs.remove({ key: k }); } catch (_) {} } } // işaret yalnız kopya gerçekten silinince kalkar: ortak listenin kalıcı yazımı da başarısız olabilir (Codex 12 Ara tur 18)
      }
      for (const k of keys) {
        if (MIRROR.test(k) && !dead(k) && localStorage.getItem(k) !== null && localStorage.getItem(TUT + k) !== null) {
          let old; try { ({ value: old } = await Prefs.get({ key: k })); } catch (_) { held.add(k); continue; }
          if (old != null) localStorage.setItem(k, joinBox(old, localStorage.getItem(k))); rem.call(localStorage, TUT + k); continue;
        }
        if (!MIRROR.test(k) || dead(k) || localStorage.getItem(k) !== null) continue;
        if (localStorage.getItem(SIL + k) !== null) { Prefs.remove({ key: k }).then(() => { if (localStorage.getItem(k) === null) rem.call(localStorage, SIL + k); }, () => {}); continue; } // bu cihazda silinmişti: geri getirilmez; silme beklenmez, yanıt vermezse öbür kayıtların yüklenmesi durmasın (Codex b15)
        // Bir kaydın okunamaması ötekilerin geri yüklenmesini durdurmaz; okunamayan kaydın telefondaki kopyası bu açılışta korunur
        let value; try { ({ value } = await Prefs.get({ key: k })); } catch (_) { try { ({ value } = await Prefs.get({ key: k })); } catch (_) { held.add(k); continue; } }
        // Yanıt geç geldiyse (açılış 8 sn sınırından sonra) kişi bu arada kayıt yazmış olabilir: üzerine yazılmaz, birleştirilir (beta 15 Ara, Codex)
        if (value != null) { const cur = localStorage.getItem(k); localStorage.setItem(k, cur === null ? value : joinBox(value, cur)); }
      }
      // İlk kez: mevcut localStorage kayıtlarını kalıcı depoya da kopyala.
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (MIRROR.test(k) && !keys.includes(k)) Prefs.set({ key: k, value: localStorage.getItem(k) }).catch(() => {});
      }
    } catch (_) {}
  })();
  /* Telefon deposu hiç yanıt vermezse açılış sonsuza dek beklemez: 8 sn sonra depo "listelenemedi" (blind) sayılır, uygulama açılır;
   * bu oturumda kayıt kutuları kalıcı depoya yazılmaz, sonraki açılışta birleşir (beta 15 Ara, Codex: ekran "yükleniyor"da kalıyordu) */
  let restoreDone = false, late = false;
  // Geç biten geri yükleme ekranı da tazeler: kayıt depoya geldiği hâlde liste "henüz yok" der kalmasın (beta 15 Ara, Codex son kapı)
  /* Kişi o anda bir yazı alanındaysa (odak alanda) tazeleme yazısını bölmesin: alandan çıkana dek beklenir; sonra ekran tazelenir ve söylenir.
   * Kaydedilmemiş form değişikliklerini beklemek yanlıştı (Codex b8: eski ekranla kaydedilen form ikinci doğum profili açıyor, Ayarlar eski kalıyordu). */
  const editing = () => { const c = document.getElementById('content'), a = document.activeElement; return !!(c && a && c.contains(a) && a.matches?.('input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button]):not([type=submit]), textarea')); };
  const tazele = () => { try { if (editing()) { setTimeout(tazele, 1000); return; } window.refreshAyState?.(); if (typeof toast === 'function') toast('Telefondaki kayıtların yüklendi.'); } catch (_) {} };
  restored0.finally(() => { restoreDone = true; if (late) setTimeout(tazele, 0); });
  const restored = Promise.race([restored0, new Promise(r => setTimeout(() => { if (!restoreDone) { blind = true; late = true; } r(); }, 8000))]);
  window.ayStorageReady = restored;
  /* Telefon deposundan geri yükleme sürerken ekran "henüz kayıt yok" demesin: app.js ilk veriyi alana dek "yükleniyor" gösterir.
   * Okunamayan kutu (blind/held) varsa açılışta söylenir; kayıtlar silinmez, sonraki açılışta birleşir (beta 15 Ara, Codex) */
  window.ayStorageLoading = !!Prefs;
  window.ayStorageDegraded = () => blind || [...held].some(k => k === activeKey || k.startsWith(activeKey + '\n')); // yalnız açık kutu: başka hesabın okunamayan anahtarı için uyarılmaz
  // Bu hesapla oturum açıldıysa hesap yaşıyor: "silinecek" işareti kalkar, yeni kayıtları açılışta silinmez (Codex 11 Ara tur 6).
  const revive = uid => { try { const G = 'ay-atlasi-silinen-hesaplar', L = JSON.parse(localStorage.getItem(G) || '[]'); if (Array.isArray(L) && L.includes(uid)) { const r = L.filter(u => u !== uid); r.length ? localStorage.setItem(G, JSON.stringify(r)) : localStorage.removeItem(G); } } catch (_) {} };
  window.setAyStorageUser = uid => { if (uid) revive(uid); const next = keyOf(uid); if (next === activeKey) return; activeKey = next; window.dispatchEvent(new CustomEvent('ay-account-change')); };
  /* Bildirim planları tek sırada yürür. Beklerken (ör. izin sorusu) hesap değişirse ok() yanlış olur:
   * önceki hesabın planı kurulmaz, sıradaki iş etkin kutuya göre yeniden kurar. */
  let notes = Promise.resolve(), closed = false;
  window.ayNoteQueue = job => { const owner = activeKey, p = notes.then(() => closed ? false : job(() => !closed && owner === activeKey)); notes = p.catch(() => {}); return p; };
  // Çıkış: yeni plan kurulmaz; son iş, sıradaki her şey bittikten sonra çalışır.
  window.ayNoteQueue.close = last => { closed = true; return Promise.all([last(), notes.then(last)]); };
  window.ayStorageKey = () => activeKey;
  window.ayStorageUser = () => activeKey === KEY ? null : activeKey.slice(KEY.length + 6);
  // Biçimi denetlenir: items dizi değilse (bozuk kutu) çağıranlar çökmesin; Ayarlar ve Hesabım açılsın (Codex tur 3).
  window.peekAyGuestData = () => { try { const d = JSON.parse(localStorage.getItem(KEY) || localStorage.getItem(OLD_KEY) || 'null'); return d && typeof d === 'object' && Array.isArray(d.items) ? { ...d, settings: d.settings && typeof d.settings === 'object' ? d.settings : {} } : null; } catch (_) { return null; } };
  /* Okunamayan kutu boş sayılır, ilk kayıt üstüne yazar: önce değişmeden bir kopyası "<kutu>\nbozuk\n<zaman>" anahtarına alınır
   * (Codex tur 2: bozuk JSON açılışta Gökyüzünün Mektubu kaydıyla eziliyordu). Aynı içerik bir kez saklanır; misafir ve hesap silme bu kopyaları da siler. */
  // Kopya alınamazsa (yer yok) kutunun üstüne yazılmaz: tek kopya o (Codex tur 3). Misafir silme removeItem kullandığı için yine çalışır.
  let warned = false; const locked = new Set();
  function quarantine(activeKey, raw) {
    let ok = false;
    try {
      const pre = activeKey + '\nbozuk\n';
      for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k?.startsWith(pre) && localStorage.getItem(k) === raw) { ok = true; break; } }
      if (!ok) { localStorage.setItem(pre + Date.now(), raw); ok = true; }
    } catch (_) {}
    if (ok) locked.delete(activeKey); else locked.add(activeKey);
    if (!warned) { warned = true; setTimeout(() => window.toast?.(ok ? 'Kayıtların okunamadı; dosyanın değişmemiş bir kopyası bu cihazda saklandı. Yedeğin varsa Ayarlar’dan yükleyebilirsin.' : 'Kayıtların okunamadı ve yer olmadığı için kopyası alınamadı; üzerine yazılmıyor. Yer açınca yeniden dene.'), 0); }
  }
  function read(activeKey, peek) { // peek: yalnız bakılıyor (geri yükleme ön denemesi); bozuk kutu karantinaya alınmaz, uyarı çıkmaz (Codex 12 Ara tur 14)
    const raw = localStorage.getItem(activeKey) || (activeKey === KEY ? localStorage.getItem(OLD_KEY) : null);
    try { const data = JSON.parse(raw || 'null'); if (data && Array.isArray(data.items) && data.settings) { locked.delete(activeKey); data.items.forEach(x => { if (x?.deleted) x.data = bare(x); }); return data; } } catch (_) {}
    if (peek) return { items: [], settings: { theme: 'red', motion: true }, settingsUpdated: 0 };
    if (raw && raw !== 'null') quarantine(activeKey, raw); else locked.delete(activeKey);
    return { items: [], settings: { theme: 'red', motion: true }, settingsUpdated: 0 };
  }
  function writeBox(activeKey, data) {
    if (locked.has(activeKey)) throw Error('Kayıtların okunamadı ve kopyası alınamadı; üzerine yazılmadı. Cihazda yer açıp uygulamayı yeniden aç.');
    try { localStorage.setItem(activeKey, JSON.stringify(data)); }
    catch (_) { throw Error('Tarayıcı depolama alanı dolu veya kapalı. Ayarlardan yedek alıp yer aç.'); }
  }
  function emit(detail) { window.dispatchEvent(new CustomEvent('ay-data-change', { detail })); }
  /* Her işlem, çağrıldığı andaki kutuya sabitlenir: araya bekleme girip hesap değişse bile
   * kayıt başka kutuya yazılmaz. silent: eşitlemenin kendi yazdıkları yeniden buluta gitmesin. */
  async function run(activeKey, silent, path, body) {
    await restored;
    const db = read(activeKey, path === 'restore-check');
    const write = data => writeBox(activeKey, data);
    const changed = detail => { if (!silent) emit({ ...detail, user: activeKey === KEY ? null : activeKey.slice(KEY.length + 6) }); };
    if (path === 'items') return { items: db.items.filter(x => !x.deleted) };
    // Başka cihazda silinen kayda bu cihazda yazılmış, saklanan notlar (lost); kişi kaydeder, kopyalar ya da siler.
    if (path === 'rescued') return { list: db.kurtar || [] };
    if (path === 'rescued_drop') { db.kurtar = (db.kurtar || []).filter(r => r.id !== body?.id); write(db); return { list: db.kurtar }; }
    const saveSettings = next => {
      const now = Math.ceil(Math.max(Date.now(), (db.settingsUpdated || 0) + 1));
      db.settings = stamped({ settings: db.settings, updated: db.settingsUpdated || 0 }, next, now); db.settingsUpdated = now;
      write(db); changed({ type: 'settings', settings: { ...db.settings }, updated: db.settingsUpdated });
    };
    if (path === 'settings') {
      if (body) saveSettings({ ...db.settings, ...body });
      return { settings: { ...db.settings }, updated: db.settingsUpdated || 0 };
    }
    /* Tek değerlendirme, favori ya da akademi skoru: okuma ve yazma aynı adımda. Eskiden ekran listeyi okuyup bütününü geri
     * yazıyordu; arada eşitlemeyle gelen başka okumanın değerlendirmesi "silindi" sayılıp siliniyordu (GPT 17. tur).
     * body: { path: 'reading_reviews/<id>' | 'fav_readings/<id>' | 'academy_best/<konu>', value, toggle } */
    if (path === 'setting_at') {
      const [k, sub] = splitPath(String(body?.path || ''));
      if (sub === undefined) throw Error('Geçersiz ayar yolu');
      const next = { ...db.settings }, v = body.value, empty = v === undefined || v === null || v === '' || v === false;
      // expect: yazım ancak yol hâlâ bu değerdeyse yapılır (kontrol ile yazım arasına başka sekme/eşitleme girmesin; Codex 12 Ara tur 15)
      if (body.expect !== undefined) { const cur = valAt(db.settings, body.path) ?? null; if (canon(cur) !== canon(body.expect)) return { settings: { ...db.settings }, updated: db.settingsUpdated || 0, value: cur, stale: true }; }
      let now;
      if (MAPS[k] === 'set') { const s = new Set(Array.isArray(next[k]) ? next[k].filter(str) : []); now = body.toggle ? !s.has(sub) : !empty; now ? s.add(sub) : s.delete(sub); next[k] = [...s]; }
      else {
        const m = { ...(plain(next[k]) ? next[k] : {}) }, cur = m[sub];
        now = MAPS[k] === 'max' ? (Number.isFinite(v) ? Math.max(Number.isFinite(cur) ? cur : -Infinity, v) : cur) : (empty || (body.toggle && cur === v) ? undefined : v);
        if (now === undefined) delete m[sub]; else m[sub] = now;
        next[k] = m;
      }
      if (canon(valAt(db.settings, body.path)) !== canon(valAt(next, body.path))) saveSettings(next);
      return { settings: { ...db.settings }, updated: db.settingsUpdated || 0, value: now };
    }
    // Eşitleme: buluttaki ayarlar bu cihazınkilerle yol yol birleşir. differs: bulut güncellenmeli; changed: bu cihaz değişti.
    if (path === 'merge_settings') {
      const remote = { settings: plain(body?.settings) ? body.settings : {}, updated: Number(body?.updated) || 0 };
      const m = mergeSettings({ settings: db.settings, updated: db.settingsUpdated || 0 }, remote), here = !sameSettings(m.settings, db.settings);
      if (here) { db.settings = m.settings; db.settingsUpdated = Math.ceil(Math.max(m.updated, db.settingsUpdated || 0)); /* genel zaman tam ms (bulut sütunu bigint); yol damgaları iz içinde kesirli kalır */ write(db); changed({ type: 'settings', settings: { ...db.settings }, updated: db.settingsUpdated }); }
      return { settings: { ...db.settings }, updated: db.settingsUpdated || 0, changed: here, differs: !!body?.empty || !sameSettings(db.settings, remote.settings) };
    }
    if (path === 'replace_settings') {
      if (!body || typeof body.settings !== 'object') throw Error('Geçersiz ayarlar');
      // Bu arada cihazda daha yeni bir ayar yapıldıysa buluttan gelen eskisi onu ezmez.
      if ((Number(body.updated) || 0) < (db.settingsUpdated || 0)) return { settings: { ...db.settings }, updated: db.settingsUpdated };
      db.settings = { ...body.settings }; db.settingsUpdated = Number(body.updated) || 0;
      write(db); changed({ type: 'settings', settings: { ...db.settings }, updated: db.settingsUpdated });
      return { settings: { ...db.settings }, updated: db.settingsUpdated };
    }
    if (path === 'item') {
      if (!body || !body.kind || typeof body.data !== 'object') throw Error('Geçersiz kayıt');
      const item = { id: body.id || window.ayUuid(), kind: body.kind, data: body.data, updated: Date.now() / 1000, deleted: false };
      // fresh: o günün kaydı başka sekmede açılmışsa yenisi yazılmaz, var olan döner.
      const same = body.fresh && db.items.find(x => !x.deleted && x.kind === item.kind && (x.id === item.id || (item.data.date && x.data?.date === item.data.date)));
      if (same) return { item: same, existed: true };
      const index = db.items.findIndex(x => x.id === item.id), old = db.items[index];
      // Kayıt anı (at) olmayan eski okuma düzenlenirken eski zamanı kayıt anı olur: not düzenlemek aynı gündeki sırayı değiştirmesin (Codex 11 Ara tur 6, tur 5 #9 kalanı)
      // Yalnız son yazım okumanın kendi gününe düşüyorsa: başka günde düzenlenmiş kaydın zamanı onu başka Ay döngüsüne taşırdı (Codex 12 Ara tur 8)
      if (item.kind === 'tarot_reading' && old && !old.deleted && old.kind === item.kind && !Number.isFinite(item.data.at) && Number.isFinite(old.updated)) {
        const was = Math.round(old.updated * 1000), d = new Date(was), day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const at = Number.isFinite(old.data?.at) ? old.data.at : item.data.date === day ? was : null; // günü bilinmeyen (tarihsiz) okumaya da yazılmaz (Codex 12 Ara tur 9)
        if (at !== null) item.data = { ...item.data, at };
      }
      /* Daha yeni silme kazanır: ekrandaki kopya (was / seen: onun zamanı) silinmeden önceki hâlse kayıt aynı kimlikle geri getirilmez.
       * Eskiden öbür sekmede açık kalan notla "Kaydı güncelle" silinen okumayı geri getiriyordu (bağımsız test, c38d51e).
       * Ekranında kayıt olmayan yazım (seen yok ya da 0: aynı günün kartını yeniden çekmek gibi) serbesttir. */
      const seen = Number(body.was ?? body.seen) || 0;
      if (seen && old && old.deleted && (old.updated || 0) > seen) throw Object.assign(Error('Bu kayıt başka bir sekmede ya da cihazda silinmiş, geri getirilmedi.'), { gone: true });
      // was: ekrandaki hâlin zamanı. Kayıt bu arada başka sekmede değiştiyse üstüne yazılmaz.
      if (body.was !== undefined && old && !old.deleted && (old.updated || 0) > body.was) throw Object.assign(Error('Bu kayıt başka bir sekmede değişmiş. Güncel hâlini getirdim; yazdığın duruyor, kontrol edip yeniden kaydet.'), { stale: true });
      if (NOTED.includes(item.kind) && plain(item.data)) item.data = marked(item, old, activeKey);
      if (old) item.updated = Math.max(item.updated, (old.updated || 0) + 0.001);
      // İki cihaz aynı anda yazarsa damgalar eşit kalmasın; eşitleme farkı görsün.
      if (NOTED.includes(item.kind)) item.updated += Math.random() / 10;
      if (index < 0) db.items.push(item); else db.items[index] = item;
      write(db); changed({ type: 'item', item }); return { item };
    }
    if (path === 'delete') {
      const item = db.items.find(x => x.id === body?.id);
      // was: silmeye karar verilirken okunan zaman; kayıt o arada (başka sekmede) yeniden yazıldıysa silinmez (Codex 12 Ara tur 18)
      if (body?.was !== undefined && item && !item.deleted && (item.updated || 0) > body.was) return { ok: false, stale: true };
      if (item?.deleted) return { ok: true }; // zaten silinmiş (ör. iki sekmede birden "Sil"): silme izi boşaltılmaz, eski not dirilmez (Codex 12 Ara tur 11)
      if (item) { const vec = NOTED.includes(item.kind) && !item.deleted ? recVec(item) : null; item.deleted = true; item.data = vec ? { iz: { '~': union(vec, [[deviceOf(activeKey), Math.max(Date.now(), last(vec) + 1)]]) } } : {}; /* silinen metin ne burada ne bulutta kalsın; yalnız silme izi (kim neyi görüp sildi) */ item.updated = Math.max(Date.now() / 1000, (item.updated || 0) + 0.001); /* saati ileri cihazın kaydı da silinsin, geri gelmesin */ write(db); changed({ type: 'item', item }); }
      return { ok: true };
    }
    if (path === 'export') return { format: 'ay-atlasi-1', exported: new Date().toISOString(), ...db };
    // Kullanıcının indirdiği yedek: türetilmiş Gökyüzünün Mektubu yazılmaz, geri yüklemede zaten cihazda yeniden hesaplanır (dot).
    // 'export' eşitleme ve misafir aktarımı için olduğu gibi kalır.
    // Saklanan notlar (kurtar) bu cihazın geçici kutusudur: Ana sayfada kişinin kararını bekler, yedeğe yazılmaz (geri yüklemede de alınmaz).
    if (path === 'backup') { const { kurtar, ...rest } = db; return { format: 'ay-atlasi-1', exported: new Date().toISOString(), ...rest, items: db.items.filter(x => x.kind !== 'sky_letter') }; }
    // 'restore': kullanıcının seçtiği yedek dosyası; satırlar denetlenir. 'import': uygulamanın kendi aktarımı (eşitleme, misafir).
    // 'restore-check': geri yüklemenin aynısı yazmadan çalışır; burada duran kaç kaydın silineceğini söyler (onay sorusu sonuçla aynı sayıyı versin, Codex 12 Ara tur 13).
    if (path === 'import' || path === 'restore' || path === 'restore-check') {
      const strict = path !== 'import', check = path === 'restore-check'; let skipped = 0, kept = 0;
      const alive0 = check ? db.items.filter(x => x && !x.deleted && x.kind !== 'sky_letter').map(x => x.id) : null;
      if (!['ay-atlasi-1', 'lunara-defter-1', 'piksel-defter-1'].includes(body?.format) || !Array.isArray(body.items)) throw Error('Desteklenmeyen yedek dosyası');
      // Kullanıcının seçtiği dosyada yalnız Ay Atlası'nın kayıt türleri alınır (dot: başka uygulamanın yapılacak işi yedek diye yüklenebiliyordu).
      const ours = x => !!x && KINDS.includes(x.kind);
      let merged = 0, foreign = 0, clash = 0;
      const fine = item => !(!item || typeof item.id !== 'string' || typeof item.kind !== 'string' || (strict ? (item.deleted !== undefined && typeof item.deleted !== 'boolean') || (!item.deleted && !validData(item.kind, item.data)) : typeof item.data !== 'object' || (!item.data && !item.deleted)));
      // Eski sürümün sınırsız rüya etiketi: yedekten alınırken bugünkü sınıra kısaltılır, metin korunur (Codex tur 3: 60.000 harflik etiketli rüya geri gelmiyordu).
      const trim = x => x?.kind === 'dream' && x.data && typeof x.data === 'object' && Array.isArray(x.data.tags) && JSON.stringify(x.data).length >= 60000 ? { ...x, data: { ...x.data, tags: x.data.tags.filter(t => typeof t === 'string').map(t => t.slice(0, 30)).slice(0, 8) } } : x;
      if (strict) body = { ...body, items: body.items.map(trim) };
      // Kayıtların hiçbiri alınamıyorsa dosyanın ayarları da yazılmaz (bozuk ya da başka uygulamanın dosyası tema vb. değiştirmesin).
      if (strict && (body.items.length ? !body.items.some(x => ours(x) && fine(x)) : body.format !== 'ay-atlasi-1')) throw Error(body.items.some(ours) ? 'Bu yedekteki kayıtların hiçbiri okunamadı. Hiçbir şey yüklenmedi.' : 'Bu dosyada Ay Atlası\'nın kullandığı bir kayıt yok; başka bir uygulamanın ya da çok eski bir sürümün yedeği olabilir. Hiçbir şey yüklenmedi.');
      // Gökyüzünün Mektubu hesaplanabilir bir kayıttır: kullanıcının yedeğinden alınmaz, Bugün ekranı cihazda yeniden hesaplar (dot).
      // Yukarıdaki denetimden sonra ayıklanır: yalnız bozuk mektup içeren dosya "hiçbiri okunamadı" der, ayarları yazmaz (GPT).
      if (strict) body = { ...body, items: body.items.filter(x => !(x && x.kind === 'sky_letter')) };
      // Normalize existing live aliases too when restoring that cycle. Tombstones
      // keep their original IDs: old versions also tombstoned aliases after merging.
      const cycleIds = new Map();
      if (strict) {
        const incoming = new Set(body.items.filter(x => ours(x) && fine(x) && !x.deleted && x.kind === 'moon_cycle')
          .map(x => restoredCycle(x, cycleIds).id));
        const aliases = [];
        if (incoming.size) db.items = db.items.filter(x => {
          const target = restoredCycle(x, cycleIds);
          if (target === x || !incoming.has(target.id) || db.items.some(y => y.id === target.id && y.kind !== x.kind)) return true;
          aliases.push(x);
          return false;
        });
        if (aliases.length) body = { ...body, items: [...aliases, ...body.items] };
      }
      for (let item of body.items) {
        if (strict && item && typeof item.kind === 'string' && !ours(item)) { foreign++; continue; }
        if (!fine(item)) { skipped++; continue; }
        if (strict && !Number.isFinite(item.updated)) item = { ...item, updated: 0 };
        if (strict && !item.deleted && item.updated > Date.now() / 1000 + 86400) item = { ...item, updated: Date.now() / 1000 }; // bozuk ileri damga sonraki düzenlemeyi kilitlemesin
        if (item.deleted) item = { ...item, data: strict ? (e => e ? { iz: { '~': Object.fromEntries(e.map(([k, n]) => [k, Math.min(n, Date.now())])) } } : {})(seenOf(item)) : bare(item) }; // eski yedekteki silinmiş metin geri gelmesin; silme izi (hangi yazımları gördüğü) yedekten de korunur: silmeyi görmemiş cihazın eski notu onu diriltmesin (Codex 12 Ara tur 10)
        // Geri yükleme kişinin bilerek yaptığıdır: silme ile kayıt karşılaşınca eskisi gibi yeni olan kalır. Yedekteki kayıt buradaki
        // silmenin yerine geçerse silmeyi görmüş sayılır; eşitlemede buluttaki aynı silme onu yeniden silmez.
        // Aynı kimlik başka türde canlı bir kayda aitse (eski biçimli iki yedek) üstüne yazılmaz, çakışma bildirilir (Codex 12 Ara tur 17)
        if (strict) { const twin = db.items.find(x => x.id === item.id); if (twin && !twin.deleted && twin.kind !== item.kind) { clash++; continue; } } // başka türün silme izi de canlı kaydı silmez (tur 18)
        if (strict && item.kind === 'moon_cycle' && !item.deleted) {
          const local = db.items.find(x => x.id === item.id);
          if (local?.deleted && local.updated >= item.updated) continue;
          const target = restoredCycle(item, cycleIds);
          if (!db.items.some(x => x.id === target.id && x.kind !== item.kind)) item = target;
        }
        const index = db.items.findIndex(x => x.id === item.id), prev = index >= 0 ? db.items[index] : null, mix = prev && !(strict && !!prev.deleted !== !!item.deleted) && merge(prev, item);
        const over = x => strict && prev?.deleted && !x.deleted && NOTED.includes(x.kind) && plain(x.data) && seenOf(prev) ? { ...x, data: { ...x.data, iz: { ...(plain(x.data.iz) ? x.data.iz : {}), '~': union(seenOf(x) || [], seenOf(prev)) } } } : x;
        if (mix) { db.items[index] = mix; merged++; }
        else if (index < 0) { db.items.push(item); merged++; }
        else if ((item.updated || 0) > (db.items[index].updated || 0)) { db.items[index] = over(item); merged++; }
        // Bu cihazda yazılmış ama yerine geçen hâlin görmediği not (başka cihazda silinmiş kayıt): saklanır, haber verilir.
        const gone = !strict && prev && db.items[index] !== prev ? lost(prev, db.items[index], activeKey) : [];
        if (gone.length) { const { iz, ...snap } = prev.data; db.kurtar = [...(db.kurtar || []), { id: window.ayUuid(), of: prev.id, kind: prev.kind, at: Date.now(), date: String(prev.data.date || prev.data.cycle || ''), fields: gone, snap }]; kept++; } // budanmaz: eski 30 sınırı 31. notu sessizce atıyordu (Codex tur 2-3). Yer yetmezse kutu yazılamaz, eşitleme silmeyi uygulamadan hata verir.
      }
      // Ayarlar yol yol birleşir (yukarıdaki mergeSettings): dosyadaki daha yeni ayar alınır, bu cihazda sonradan değişen kalır.
      // Kullanıcının dosyasındaki ileri tarihli damga sonraki değişiklikleri kilitlemesin: şimdiye çekilir.
      let when = strict && !Number.isFinite(body.settingsUpdated) ? 0 : Number(body.settingsUpdated) || 0;
      if (strict) when = Math.min(when, Date.now());
      if (body.settings && typeof body.settings === 'object') {
        let got = strict ? validSettings(body.settings) : body.settings;
        if (strict && got.iz) got = { ...got, iz: Object.fromEntries(Object.entries(got.iz).filter(([, e]) => goodIz(e)).map(([k, e]) => [k, [Math.min(e[0], Date.now()), e[1]]])) };
        if (!strict || Object.keys(got).filter(k => k !== 'iz').length) {
          const m = mergeSettings({ settings: db.settings, updated: db.settingsUpdated || 0 }, { settings: got, updated: when });
          if (!sameSettings(m.settings, db.settings)) { db.settings = m.settings; db.settingsUpdated = Math.ceil(Math.max(m.updated, db.settingsUpdated || 0)) || Date.now(); }
        }
      }
      if (check) { const after = new Map(db.items.map(x => [x.id, x])); return { gone: alive0.filter(id => after.get(id)?.deleted).length }; }
      write(db); changed({ type: 'import' });
      if (kept) window.dispatchEvent(new CustomEvent('ay-rescued', { detail: { count: kept, user: activeKey === KEY ? null : activeKey.slice(KEY.length + 6) } })); // eşitleme sessizdir; bu haber yine gider
      return { merged, skipped, foreign, clash };
    }
    throw Error('Bilinmeyen işlem: ' + path);
  }
  // ayLocal: bu cihazın kutusundan gelen hata. Bir düğme onu yakalamazsa app.js kullanıcıya uyarı olarak gösterir (depolama dolu vb.; Codex).
  window.localApi = (path, body) => run(activeKey, false, path, body).catch(error => { if (error && typeof error === 'object') error.ayLocal = true; throw error; });
  window.ayStorageFor = (uid, silent = false) => (path, body) => run(keyOf(uid), silent, path, body);
})();
