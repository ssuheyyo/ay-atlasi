/*
 * Ay Atlası — Sembol Atlası: kartların içine yolculuk.
 *
 * 78 kartın "Kartta neler var" bölümlerindeki semboller (meanings*.js) ortak
 * sembollere göre gruplanır: gül, nar, aslan, ay, su, dağ, taç, anahtar...
 * Bir sembole dokununca genel anlamını ve destede geçtiği bütün kartları, her kartın
 * o sembolü nasıl kullandığıyla birlikte görürsün. Böylece deste kendi içinde
 * keşfedilen bir bilgi ağına dönüşür. Kart Atlası'ndaki sembol adları da buraya bağlanır.
 */
(() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const low = s => s.toLocaleLowerCase('tr-TR');

  // [anahtar, ad, simge, genel anlam, eşleşme ifadesi]
  const SYMBOLS = [
    ['gul', 'Gül', '❀', 'Sevgi, tutku ve kalbin açılışı. Beyaz gül saflığı, kırmızı gül arzuyu anlatır.', /gül(?!ümse)/],
    ['zambak', 'Zambak ve nilüfer', '⚘', 'Saflık, ruhsal uyanış ve niyetin temizliği. Nilüfer çamurlu sudan açan aydınlanmadır.', /zambak|nilüfer|süsen/],
    ['nar', 'Nar ve meyve', '◉', 'Bereket, doğurganlık ve içinde sayısız tohum taşıyan hayat.', /nar(lı| ağac| ve)|portakal|üzüm|meyve/],
    ['aslan', 'Aslan', '♌', 'Cesaret, yürek ve vahşi gücün terbiyesi. Ateş elementinin ve Aslan burcunun simgesi.', /aslan/],
    ['ay', 'Ay ve hilal', '☾', 'Sezgi, bilinçaltı, döngüler ve dişil bilgelik.', /hilal|(^|\s)ay(ın)?(\s|$)/],
    ['gunes', 'Güneş', '☉', 'Bilinç, canlılık, netlik ve her şeyin aydınlandığı an.', /güneş/],
    ['yildiz', 'Yıldız', '✦', 'Umut, rehberlik ve göksel ilham.', /yıldız/],
    ['su', 'Su, nehir ve deniz', '≈', 'Duygular, akış ve bilinçaltının derinliği. Durgun su iç huzuru, dalgalı su duygusal fırtınayı anlatır.', /(^|\s)su(\s|$)|suda|suya|sudan|nehir|deniz|göl|şelale|kıyı|testi/],
    ['dag', 'Dağ ve zirve', '▲', 'Aşılacak engeller, ulaşılacak hedefler ve yüksek bakış açısı.', /dağ|zirve|kayalık|uçurum/],
    ['tac', 'Taç', '♔', 'Egemenlik, sorumluluk ve olgunlaşmış bilinç.', /taç(?!ları)|tacı|tacın|taçlar/],
    ['anahtar', 'Anahtar', '⚿', 'Gizli bilginin kapılarını açmak; öğreti ve erişim.', /anahtar/],
    ['kopek', 'Köpek ve kurt', '◗', 'Sadakat, sezgi ve içimizdeki evcil ile vahşi taraf.', /köpek|kurt/],
    ['kus', 'Kuş ve güvercin', '⋎', 'Ruhun yükselişi, haberler ve özgür düşünce. Güvercin barışı, şahin disiplini anlatır.', /kuş|güvercin|şahin/],
    ['yilan', 'Yılan ve ejderha', '§', 'Dönüşüm, bilgi, arzu ve yaşamın döngüsel enerjisi.', /yılan|ejderha/],
    ['melek', 'Melek ve kanat', '⋔', 'Yüksek bilinç, ilham ve göksel rehberlik.', /melek|kanatlı|kanat/],
    ['at', 'At', '♞', 'Hareket, güç, ilerleme. Beyaz at saflığı, kara at toprak gücünü anlatır.', /(^|\s)(at|atlı|atı)(\s|$)/],
    ['kule', 'Kule, şato ve şehir', '♜', 'Hedefler, korunan yuva ve kurulan yapılar; bazen de kibrin yükseldiği yer.', /kule|şato|şehir|kale|konak|katedral|köy/],
    ['sutun', 'Sütun ve kemer', '⫴', 'Eşik, denge ve kurumların taşıyıcı gücü.', /sütun|kemer/],
    ['terazi', 'Terazi', '⚖', 'Adalet, denge ve kararların dikkatle tartılması.', /terazi/],
    ['sonsuzluk', 'Sonsuzluk', '∞', 'Tükenmeyen potansiyel ve döngüsel denge.', /sonsuzluk/],
    ['cicek', 'Çiçek, çelenk ve taç', '✿', 'Kutlama, bayram, doğayla uyum ve emeğin ödülü.', /çiçek|çelenk|defne|buket|ayçiçe/],
    ['bulut', 'Bulut ve gökyüzü', '☁', 'Zihin alemi, değişen koşullar ve evrenden gelen hediye.', /bulut|gökyüzü|buluttan/],
    ['agac', 'Ağaç', '♣', 'Büyüme, kökler, hayat ağacı ve zamanın sabrı.', /ağaç|ağac|servi|palmiye|asma/],
    ['asa', 'Asa ve değnek', '⟊', 'İrade, yolculuk ve yaratıcı güç; elde tutulan otorite.', /(^|\s)asa|değne/],
    ['zincir', 'Zincir ve bağ', '⛓', 'Bağımlılık, kısıtlama; ama çoğu zaman gevşek ve çözülebilir.', /zincir|kırmızı bağlar|göz bağı/],
    ['fener', 'Fener, mum ve ışık', '✧', 'İç bilgelik, umut ve karanlıkta yol gösteren ışık.', /fener|mum|ışık|meşale/],
    ['kedi', 'Kedi ve tavşan', '❦', 'Sezgi, bağımsızlık, bereket ve doğayla uyum.', /kedi|tavşan/],
    ['semender', 'Semender', '♨', 'Ateşte yanmadan dönüşen güç; tutkunun simyası.', /semender/],
    ['kelebek', 'Kelebek', 'ʚ', 'Dönüşüm ve acıdan geçip hafiflemiş ruh.', /kelebek/],
    ['gemi', 'Gemi ve kayık', '⛵', 'Yolculuk, geçiş ve yolda olan fırsatlar.', /gemi|kayık|yelkenli/],
    ['kalp', 'Kalp', '♥', 'Sevgi, duygusal merkez ve kırılganlık.', /kalp/],
    ['pelerin', 'Pelerin ve giysi rengi', '❖', 'Kırmızı tutku ve eylemi, beyaz saflığı, mavi duygu ve derinliği, siyah yası anlatır.', /pelerin|giysi|örtü/],
    ['boga', 'Boğa, koç ve keçi', '♉', 'Toprağın sabrı, öncülük ve kararlılık; burçların taht simgeleri.', /boğa|koç başlı|keçi/],
    ['sfenks', 'Sfenks ve gizemli varlıklar', '𓃠', 'Bilmece, bilgelik ve zıt güçlerin dengesi.', /sfenks|varlık/]
  ];

  // Sembol → [{kartId, ad, açıklama}]
  let index = null;
  function build() {
    const M = window.AY_MEANINGS || {};
    index = Object.fromEntries(SYMBOLS.map(s => [s[0], []]));
    for (const c of deck) {
      const m = M[c.id]; if (!m) continue;
      for (const [name, desc] of m.semboller) {
        const n = low(name);
        for (const s of SYMBOLS) if (s[4].test(n) && !index[s[0]].some(x => x.id === c.id)) index[s[0]].push({ id: c.id, name, desc });
      }
    }
    return index;
  }
  const keyFor = name => { const n = low(name); return SYMBOLS.find(s => s[4].test(n))?.[0]; };

  let active = null;
  function renderSymbols() {
    const idx = index || build();
    const list = SYMBOLS.filter(s => idx[s[0]].length).sort((a, b) => idx[b[0]].length - idx[a[0]].length);
    if (!active || !idx[active]?.length) active = list[0]?.[0];
    const s = SYMBOLS.find(x => x[0] === active);
    const cards = idx[active] || [];
    return `${header('KARTLARIN İÇİNE YOLCULUK', 'Sembol Atlası ❀', 'Destede tekrar eden sembollere dokun; anlamını ve hangi kartlarda nasıl göründüğünü keşfet.')}
<div class="card pad sym-picker"><div class="atlas-filters">${list.map(x => `<button class="mini-btn ${x[0] === active ? 'active' : ''}" data-symbol="${x[0]}"><span class="sym-glyph">${x[2]}</span> ${e(x[1])} <small>${idx[x[0]].length}</small></button>`).join('')}</div></div>
${s ? `<div class="card pad sym-detail const-card">
<div class="eyebrow">${cards.length} KARTTA</div><h2 class="card-title"><span class="sym-big">${s[2]}</span> ${e(s[1])}</h2>
<p class="sym-meaning">${e(s[3])}</p>
<div class="sym-cards">${cards.map(x => { const c = deck.find(y => y.id === x.id); return `<button class="sym-card" data-open-card="${e(c.id)}"><img src="${e(c.image)}" alt="${e(c.name)}" loading="lazy"><span><b>${e(c.name)}</b><small>${e(x.name)} · ${e(x.desc)}</small></span></button>`; }).join('')}</div>
</div>` : ''}`;
  }

  document.addEventListener('click', event => {
    const b = event.target.closest('[data-symbol]');
    if (!b) return;
    event.stopPropagation();
    active = b.dataset.symbol;
    if (typeof featureState !== 'undefined') featureState.libraryCard = null;
    if (state.view !== 'symbols') navigate('symbols'); else render();
    if (state.view === 'symbols') document.querySelector('.sym-detail')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, true);

  // Kart Atlası ayrıntısındaki sembol adlarını Sembol Atlası'na bağla.
  function linkSymbols() {
    document.querySelectorAll('.atlas-detail .meaning-symbols li > b').forEach(b => {
      if (b.querySelector('button')) return;
      const k = keyFor(b.textContent);
      if (k) { const x = document.createElement('button'); x.type = 'button'; x.className = 'sym-link'; x.dataset.symbol = k; x.title = 'Sembol Atlası\'nda aç'; x.textContent = b.textContent; b.replaceChildren(x); }
    });
  }
  if (typeof render === 'function') {
    const base = render;
    render = function () { const out = base.apply(this, arguments); linkSymbols(); return out; };
  }
  // Ayrıntıdaki sekmeler değişince de bağla.
  document.addEventListener('click', () => setTimeout(linkSymbols, 0));

  window.AY_VIEWS = Object.assign(window.AY_VIEWS || {}, { symbols: renderSymbols });
  if (typeof navItems !== 'undefined' && !navItems.some(x => x[0] === 'symbols')) {
    const i = navItems.findIndex(x => x[0] === 'library');
    navItems.splice(i + 1, 0, ['symbols', '❀', 'Sembol Atlası']);
  }
})();
