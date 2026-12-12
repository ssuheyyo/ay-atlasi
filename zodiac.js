/*
 * Ay Atlası — tropikal / sideral zodyak seçimi (ChatGPT listesi V01).
 * Varsayılan: tropikal (Batı astrolojisi; burçlar mevsimlere, Koç = ilkbahar ekinoksu).
 * Sideral seçilirse (Vedik astroloji) bütün boylamlardan Lahiri ayanamsası çıkarılır:
 *   ayanamsa ≈ 23,853° (J2000) + yılda ≈ 50,29″ (presesyon). 1900–2100 arasında ~0,01° doğruluk.
 * Tek noktadan çalışır: gezegen konumu, yükselen ve MC fonksiyonları sarılır; bütün sayfalar
 * (harita, gökyüzü, burç yorumları, transitler, ilişkiler) bu fonksiyonlardan beslendiği için
 * kendiliğinden sideral olur. Placidus evleri, Ay düğümü/Lilith ve Güneş dönüşü araması ayrıca
 * düzeltilir. Ayar değişince sayfa yeniden yüklenir (bütün önbellekler temizlensin diye).
 */
(() => {
  const n360 = x => ((x % 360) + 360) % 360;
  const J2000 = Date.UTC(2000, 0, 1, 12);
  const ayan = date => 23.85306 + ((+date - J2000) / (365.25 * 864e5)) * (50.2879 / 3600);
  // Seçim cihazda da saklanır: açılışta ayarlar yüklenmeden önce yapılan ilk hesaplar da doğru
  // zodyakla yapılsın (önbelleklere yanlış değer girmesin). Eşitlenen ayar farklıysa bir kez yenilenir.
  const LS = 'ay_zodiac';
  const lsGet = () => { try { return localStorage.getItem(LS); } catch (_) { return null; } };
  const lsSet = v => { try { localStorage.setItem(LS, v); return localStorage.getItem(LS) === v; } catch (_) { return false; } };
  let mode = lsGet() === 'sidereal' ? 'sidereal' : 'tropical';
  const sidereal = () => mode === 'sidereal';
  const offset = date => sidereal() ? ayan(date) : 0;
  const dms = d => `${Math.floor(d)}°${String(Math.floor((d % 1) * 60)).padStart(2, '0')}′`;

  if (typeof astronomyPosition === 'function') {
    const ap = astronomyPosition, as = ascendant, mc = midheaven;
    astronomyPosition = function (key, date) { const v = ap(key, date); return sidereal() ? n360(v - ayan(date)) : v; };
    ascendant = function (date, lat, lon) { const v = as(date, lat, lon); return sidereal() ? n360(v - ayan(date)) : v; };
    midheaven = function (date, lon) { const v = mc(date, lon); return sidereal() ? n360(v - ayan(date)) : v; };
  }

  // Sideral modda burçların bu yılki tarih aralıkları (Güneş'in sideral burç geçişleri)
  let datesMemo = null;
  function dates() {
    const y = new Date().getFullYear();
    if (datesMemo?.y === y) return datesMemo.list;
    const starts = Array(12).fill(null);
    let prev = signIndex(astronomyPosition('Sun', new Date(y - 1, 11, 31, 12)));
    for (let d = 0; d < 367; d++) {
      const t = new Date(y, 0, 1 + d, 12), s = signIndex(astronomyPosition('Sun', t));
      // Başlangıç günü geçişin gerçek anının yerel günü: öğle örneği akşamki geçişi ertesi güne kaydırıyordu (Codex: Yengeç 16 Tem 20.59, başlık 17 Temmuz).
      if (s !== prev) { let a = t.getTime() - 864e5, b = t.getTime(); for (let i = 0; i < 20; i++) { const m = (a + b) / 2; if (signIndex(astronomyPosition('Sun', new Date(m))) === s) b = m; else a = m; } const g = new Date(b); starts[s] = new Date(g.getFullYear(), g.getMonth(), g.getDate(), 12); }
      prev = s;
    }
    const fmt = t => t.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });
    const list = starts.map((t, i) => { const next = starts[(i + 1) % 12]; if (!t || !next) return ''; const end = new Date(next.getTime() - 864e5); return `${fmt(t)} – ${fmt(end)}`; });
    datesMemo = { y, list };
    return list;
  }
  window.AyZodiac = { sidereal, offset, ayan, dates };

  async function setZodiac(v) {
    const { settings } = await window.localApi('settings', { zodiac: v });
    state.settings = settings;
    if (lsSet(v)) location.reload(); else { mode = v; render(); }
  }
  function reconcile() {
    const want = state.settings && Object.prototype.hasOwnProperty.call(state.settings, 'zodiac') ? (state.settings.zodiac === 'sidereal' ? 'sidereal' : 'tropical') : null;
    if (!want || want === mode) return false;
    if (lsSet(want)) { location.reload(); return true; }
    mode = want; return false;
  }
  const select = id => `<select id="${id}"><option value="tropical" ${sidereal() ? '' : 'selected'}>Tropikal (Batı)</option><option value="sidereal" ${sidereal() ? 'selected' : ''}>Sideral (Vedik · Lahiri)</option></select>`;

  function enhance() {
    if (typeof state === 'undefined' || reconcile()) return;
    const inner = document.querySelector('#content .content-inner'); if (!inner) return;
    // Ayarlar sayfası: zodyak kartı
    if (state.view === 'settings' && !inner.querySelector('.zd-card')) {
      const grid = inner.querySelector('.settings-grid') || inner;
      grid.insertAdjacentHTML('beforeend', `<div class="card pad zd-card"><h2 class="card-title">✦ Zodyak</h2><label class="ae-sys">Zodyak sistemi ${select('zodiacSetting')}</label>
<p class="hint"><b>Tropikal</b>: Batı astrolojisi; burçlar mevsimlere bağlıdır (Koç = ilkbahar ekinoksu). Türkiye'deki burç yorumlarının neredeyse tamamı bunu kullanır.</p>
<p class="hint"><b>Sideral</b>: Vedik (Hint) astrolojisi; burçlar sabit yıldızlara bağlıdır. Bugün aradaki fark (ayanamsa, Lahiri) ${dms(ayan(new Date()))}; bu yüzden çoğu yerleşim bir önceki burca kayar.</p></div>`);
    }
    // Doğum haritası: ev sisteminin yanına seçim
    if (state.view === 'natal' && !inner.querySelector('#zodiacNatal')) {
      inner.querySelector('.ae-sys')?.insertAdjacentHTML('afterend', `<label class="ae-sys zd-natal">Zodyak ${select('zodiacNatal')}</label>`);
    }
    // Sideral moddayken hesap sayfalarında küçük bir not
    if (sidereal() && ['natal', 'sky', 'horoscope', 'timeatlas', 'relations', 'calculator', 'events', 'lunar'].includes(state.view) && !inner.querySelector('.zd-note')) {
      const head = inner.querySelector('.page-head');
      const note = `<p class="hint zd-note">✦ Sideral zodyak (Lahiri, ayanamsa ${dms(ayan(new Date()))}) kullanılıyor. Ayarlar'dan tropikale dönebilirsin.</p>`;
      if (head) head.insertAdjacentHTML('afterend', note); else inner.insertAdjacentHTML('afterbegin', note);
    }
  }
  // Zodyak değişince sayfa yenilenir: ekranda kaydedilmemiş form değişikliği varsa önce sorulur (Codex 12 Ara tur 19: doğum formuna yazılan ad kayboluyordu)
  const dirty = () => [...document.querySelectorAll('#content form')].some(f => [...f.elements].some(el => el.id !== 'zodiacNatal' && (/^(checkbox|radio)$/.test(el.type) ? el.checked !== el.defaultChecked : 'defaultValue' in el && el.tagName !== 'SELECT' && el.type !== 'file' && el.value !== el.defaultValue)));
  document.addEventListener('change', ev => {
    if (ev.target.id !== 'zodiacSetting' && ev.target.id !== 'zodiacNatal') return;
    if (dirty() && !confirm('Kaydetmediğin değişiklikler var; zodyak değişince sayfa yenilenir ve bunlar kaybolur. Yine de değiştirilsin mi?')) { ev.target.value = sidereal() ? 'sidereal' : 'tropical'; return; }
    setZodiac(ev.target.value);
  });
  // Arayüz eklemeleri, sonradan yüklenen eklentiler de çizildikten sonra yapılır.
  if (typeof render === 'function') { const base = render; render = function () { const out = base.apply(this, arguments); Promise.resolve().then(enhance); return out; }; }
})();
