/*
 * Ay Atlası — 78 kartın ayrıntılı, özgün Türkçe anlamları.
 *
 * Kimlikler mystic.js'teki desteyle aynıdır:
 *   Büyük Arkana: M0 … M21
 *   Küçük Arkana: S<grup>-<sıra>  (grup: 0 Değnek, 1 Kupa, 2 Kılıç, 3 Tılsım;
 *                                  sıra: 0 As … 9 Onlu, 10 Uşak, 11 Şövalye, 12 Kraliçe, 13 Kral)
 *
 * Her kartta:
 *   anahtar  : 3–5 anahtar kelime
 *   oz       : tek cümlelik öz
 *   duz/ters : düz ve ters konumdaki anlam
 *   ask, is, ic : aşk & ilişkiler, iş & para, iç dünya
 *   tavsiye  : kartın önerisi
 *   semboller: Ay Atlası destesindeki resimde görülenler ve anlamları
 *   gok      : astrolojik karşılık (Altın Şafak geleneği)
 *   soru     : "Kendine sor" sorusu
 *
 * Dosyalar: meanings-major.js, meanings-wands.js, meanings-cups.js, meanings-swords.js,
 * meanings-pentacles.js (bu dosyadan önce yüklenir); bu dosya ilk dört örneği ve
 * ayrıntı penceresini içerir.
 *
 * Metinler Ay Atlası için yazılmıştır; başka bir kaynaktan kopyalanmamıştır.
 * Henüz anlamı yazılmamış kartlarda Kart Atlası eski kısa anlamı göstermeye devam eder.
 */
window.AY_MEANINGS = Object.assign(window.AY_MEANINGS || {}, {
  M0: {
    anahtar: ['başlangıç', 'cesaret', 'merak', 'özgürlük', 'güven'],
    oz: 'Haritası olmayan bir yolculuğa, kalbi hafif ve gözleri açık çıkmak.',
    duz: 'Deli, hikâyenin sıfır noktasıdır: henüz hiçbir şey yazılmamış, her şey mümkün. Hayatına yeni bir sayfa açılıyor; bir taşınma, yeni bir iş, ilk kez denenen bir şey ya da sadece eskisinden farklı bakmaya cesaret etmek olabilir. Bu kart her şeyi önceden bilmeni beklemez, sadece yola çıkmanı ister. Deneyimsizlik burada bir kusur değil, tazeliktir. İçindeki "ya olmazsa" sesi kadar "ya olursa" sesini de dinle.',
    ters: 'Ters Deli iki yöne de düşebilir: ya hiç atılmayan bir adım ya da bakmadan atılan bir adım. Korku yüzünden fırsatı erteliyor olabilirsin; ya da tam tersine, sonuçlarını düşünmeden bir heves peşinden koşuyorsun. Kendine şunu sor: Beni durduran gerçek bir tehlike mi, yoksa sadece alışkanlık mı? Uçurumun kenarındaki küçük köpek gibi, yanında seni uyaran bir ses varsa onu dinlemeyi unutma.',
    ask: 'Yeni bir tanışıklık, ilişkide yeni bir dönem ya da bir ilişkiye ön yargısız yaklaşma zamanı. Hesap yapmadan, oyunsuz ve kendin olarak sev. Bekârsan sürprizlere açık ol; ilişkideysen birlikte yeni bir şey denemek bağı tazeler.',
    is: 'Yeni bir işe, alana ya da projeye başlamak için güçlü bir işaret. Bilmediğin konuda "öğrenirim" demenin zamanı. Parada ise heves ile plan arasında denge kur: tutkuyla başla ama bir bütçeyle yürü.',
    ic: 'Ruhun hafiflemek istiyor. Geçmişin yüklerini çıkının içine sığacak kadar azalt. Her şeyi kontrol etme ihtiyacını bıraktığında hayatın sana ne göstereceğini merak et.',
    tavsiye: 'Mükemmel anı bekleme. Küçük ama gerçek bir ilk adım at, gerisini yol öğretsin.',
    semboller: [
      ['Uçurumun kenarı', 'Bilinmeyene atılan adım; risk ile özgürlüğün aynı yerde durduğu an.'],
      ['Beyaz gül', 'Saflık ve niyetin temizliği; dünyaya henüz kirlenmemiş bir kalple bakmak.'],
      ['Çıkın', 'Yanında taşıdığın deneyim ve yetenekler; ihtiyacın olan her şey küçük bir bohçaya sığar.'],
      ['Beyaz köpek', 'Sezgi ve sadık iç ses; heyecanını paylaşırken seni kenara karşı uyarır.'],
      ['Arkadaki güneş ve karlı dağlar', 'Yolun parlak başlangıcı ve ileride seni bekleyen, henüz tırmanılmamış zirveler.']
    ],
    gok: 'Hava elementi · Uranüs: ani değişim, özgürlük ve beklenmedik başlangıçlar.',
    soru: 'Hayatımda hangi kapının önünde "henüz hazır değilim" diyerek bekliyorum?'
  },

  M18: {
    anahtar: ['sezgi', 'belirsizlik', 'rüyalar', 'bilinçaltı', 'korku'],
    oz: 'Yolun yalnızca ay ışığıyla aydınlandığı yerde, gözle değil iç sesle yürümek.',
    duz: 'Ay, her şeyin olduğundan farklı göründüğü saatlerin kartıdır. Şu an tam olarak göremediğin bir durumun içindesin; bilgiler eksik, duygular yüksek ve hayal gücün boşlukları doldurmaya çalışıyor. Bu kart bir yanılsamaya kapılmamanı söylerken sezgini de hafife almamanı ister. Rüyalarına, tekrar eden duygularına ve bedeninin tepkilerine dikkat et; mantığın henüz göremediğini onlar fark etmiş olabilir. Acele karar verme: sabah olduğunda yol daha net görünecek.',
    ters: 'Ters Ay, sisin dağılmaya başladığını gösterir. Seni korkutan şeyin aslında düşündüğün kadar büyük olmadığını fark edebilirsin; saklanan bir gerçek ortaya çıkabilir. Öte yandan bastırılmış bir kaygı da dışarı taşıyor olabilir. Kendini kandırdığın bir konu var mı? Netlik gelince ondan kaçma; hafiflemek de oradan geçiyor.',
    ask: 'Duygular yoğun ama her şey açık değil. Kıskançlık, kuşku ya da söylenmeyen beklentiler ilişkiyi bulandırabilir. Varsayım yerine soru sor. Yeni biriyle tanışıyorsan onu idealize etmeden, zamanla tanımaya izin ver.',
    is: 'Bir projede veya iş ilişkisinde görünmeyen detaylar olabilir. Sözleşmeleri dikkatle oku, yazılı olmayan sözlere fazla güvenme. Yaratıcı işler için ise çok verimli bir dönem: hayal gücün tam gücünde.',
    ic: 'Bilinçaltın konuşuyor. Eski korkular, çocukluktan kalan izler ya da adını koyamadığın bir huzursuzluk yüzeye çıkıyor olabilir. Onları bastırmak yerine yazmak, rüyalarını not etmek ve yavaşlamak sana iyi gelir.',
    tavsiye: 'Henüz bilmediğini kabul et. Netlik gelene kadar büyük kararları ertele ve sezgini bir günlükte dinle.',
    semboller: [
      ['Yüzlü hilal ve damlalar', 'Ayın düşünceli yüzü bilinçaltını, gökten süzülen damlalar sezginin dünyaya düşen işaretlerini anlatır.'],
      ['Köpek ve kurt', 'İçimizdeki evcil ve vahşi taraf; aya birlikte uluyan iki doğa, aynı sorunun iki farklı tepkisi.'],
      ['Sudan çıkan ıstakoz', 'Derinden yükselen eski korkular ve bastırılmış duygular; bilinçaltından gelen ilk adım.'],
      ['İki kule', 'Bilinen dünyanın sınırı; aralarından geçen yol seni bilinmeyene götürür.'],
      ['Kıvrılan patika ve nilüferler', 'Düz gitmeyen ama ilerleyen bir yol; çamurlu sudan açan nilüferler gibi belirsizlikten doğan güzellik.']
    ],
    gok: 'Balık burcu · Neptün: rüyalar, sezgi, sınırların eridiği derin sular.',
    soru: 'Şu an hangi konuda gerçeği değil de korkumu ya da umudumu görüyorum?'
  },

  'S1-2': {
    anahtar: ['kutlama', 'dostluk', 'topluluk', 'neşe', 'paylaşmak'],
    oz: 'Sevinç paylaşıldığında çoğalır; kadehini kaldıranlar seninle aynı şarkıyı söyler.',
    duz: 'Kupa Üçlüsü dostluğun, dayanışmanın ve kutlamanın kartıdır. Bir başarıyı, bir buluşmayı ya da sadece birlikte olmanın tadını çıkarma zamanı. Hayatındaki kadınlar, arkadaş grubun ya da seni gerçekten anlayan topluluk öne çıkıyor. Yalnız taşımaya çalıştığın bir şeyi paylaştığında hafiflediğini göreceksin. Doğum günleri, düğünler, kavuşmalar ve "iyi ki varsınız" denen anlar bu kartın alanıdır.',
    ters: 'Ters Kupa Üçlüsü, kalabalık içinde yalnız hissetmeyi ya da bir arkadaş grubundaki gerginliği anlatabilir. Dedikodu, kıskançlık ya da dışarıda bırakılma duygusu olabilir. Bazen de kutlamanın aşırıya kaçtığını, eğlencenin bir kaçışa dönüştüğünü gösterir. Gerçekten iyi geldiğin ve sana iyi gelen insanları ayırt etme zamanı.',
    ask: 'Arkadaşlıktan doğan bir yakınlık, nişan ya da ilişkini çevrene tanıtma dönemi. Sevgilinle ortak arkadaşlarınızla geçirilen zaman bağınızı güçlendirir. Bir üçüncü kişinin araya girmesine karşı ise dikkatli ol.',
    is: 'Ekip çalışması meyvesini veriyor; bir projenin başarıyla bitişini birlikte kutlayabilirsin. İş birlikleri, ortak girişimler ve ağ kurmak için uygun. Parada küçük keyifler için harcamak sorun değil, ama kutlama bütçesini aşma.',
    ic: 'Ait olma ihtiyacın beslenmek istiyor. Kendini olduğun gibi gösterebildiğin bir çevre ruhuna su gibi gelir. Uzun süredir aramadığın bir dostunu ara.',
    tavsiye: 'Sevincini erteleme. Küçük bir başarı bile olsa onu sevdiklerinle kutla.',
    semboller: [
      ['Havaya kaldırılan üç kadeh', 'Ortak bir dilek ve paylaşılan duygu; her biri bir kalbin taşan neşesi.'],
      ['Dans eden üç kadın', 'Dayanışma, kız kardeşlik ve birbirini destekleyen ilişkiler; farklı renkler, aynı ritim.'],
      ['Çiçek taçları', 'Kutlama, bayram ve hayatın tatlı anlarına verilen değer.'],
      ['Nar ve portakal ağaçları', 'Bereket ve hasat; emeğin karşılığını birlikte toplamak.'],
      ['Güller ve zambaklar', 'Sevgi ile saflığın bir arada açtığı, verimli bir dönem.']
    ],
    gok: 'Yengeç burcunda Merkür: duyguların konuşulduğu, sıcak ve aile gibi bağlar.',
    soru: 'Sevincimi kiminle paylaşmak bana gerçekten iyi geliyor?'
  },

  'S2-12': {
    anahtar: ['netlik', 'dürüstlük', 'bağımsızlık', 'sınırlar', 'bilgelik'],
    oz: 'Acıdan geçmiş bir zihnin berraklığı: şefkatli ama keskin bir hakikat.',
    duz: 'Kılıç Kraliçesi duygularını yok saymadan aklıyla karar veren olgun bir bilgeliği temsil eder. Bir konuda artık durumu açıkça görüyorsun ve dolambaçsız konuşmanın zamanı geldi. Bu kart sınır çizmeyi, "hayır" demeyi ve kendi sesine güvenmeyi öğütler. Deneyimlerin seni sertleştirmedi, keskinleştirdi. Bazen de hayatında bu özelliklere sahip, dürüst ve bağımsız bir kadının (ya da kişinin) rehberliğine işaret eder.',
    ters: 'Ters Kılıç Kraliçesi, keskinliğin kırıcılığa dönüştüğünü gösterebilir: soğukluk, alaycılık ya da kendini korumak için duvar örmek. Geçmişteki bir kırgınlık bugünkü kararlarını gölgeliyor olabilir. Ya da tam tersine, söylemen gereken bir gerçeği yutuyorsun. Hakikati söylerken şefkati elden bırakma.',
    ask: 'Açık iletişim ve sağlıklı sınırlar zamanı. Ne istediğini net söyle; tahmin oyunlarına girme. Yalnızlık bazen bir seçimdir ve bu kart yalnız kalmaktan korkmadığında daha doğru ilişkiler kurduğunu hatırlatır.',
    is: 'Analiz, yazı, hukuk, eleştiri ve karar verme gerektiren işlerde çok güçlüsün. Duygusal baskılara rağmen tarafsız kalabilirsin. Parada belgelere, rakamlara ve sözleşmelere sadık kal; romantik değil, gerçekçi düşün.',
    ic: 'Eski bir yaradan bilgelik süzüyorsun. Yaşadıkların seni tanımlamak zorunda değil ama sana bir şey öğretti. Zihnini berraklaştırmak için yazmak ve sessiz bir yürüyüş iyi gelir.',
    tavsiye: 'Dolambaçsız ve nazik ol. Gerçeği söyle ama kılıcı yaralamak için değil, düğümü çözmek için kullan.',
    semboller: [
      ['Dimdik tutulan kılıç', 'Açık düşünce ve hakikate bağlılık; kararını vermiş bir zihin.'],
      ['Uzatılan açık el', 'Netliğin içindeki şefkat; dürüstlüğün kapıyı kapatmak yerine davet etmesi.'],
      ['Bulutların üstündeki taht', 'Duyguların fırtınasının üzerinde, olaylara yukarıdan bakabilmek.'],
      ['Tahttaki kelebekler', 'Dönüşüm; acıdan geçip hafiflemiş bir ruh.'],
      ['Gökteki kuş', 'Özgür düşünce ve geniş bakış; tek başına uçmaktan korkmamak.']
    ],
    gok: 'Havanın suyu · Başak sonu ile Terazi arası: adil, ölçülü ve berrak yargı.',
    soru: 'Hangi konuda söylemem gereken gerçeği nazikçe ama açıkça söylemeye hazırım?'
  }
});

/* ---------------- Kart Atlası'ndaki ayrıntı penceresi ----------------
 * Sitenin kendi çizdiği pencereye (atlas-detail) dokunmadan, anlamı yazılmış kartlarda
 * kısa açıklamanın yerine sekmeli ayrıntılı bölümü koyar. Sekmeler: Düz · Ters · Aşk ·
 * İş & Para · İç dünya. Görünüm sitenin .eyebrow, .mini-btn, .hint sınıflarından gelir.
 */
(() => {
  const M = window.AY_MEANINGS;
  // Klasik okumada, günün kartında ve Kart Atlası aramasında eski kısa metin yerine
  // kartın ayrıntılı düz anlamı kullanılsın (deste mystic.js'te tanımlı).
  if (typeof deck !== 'undefined') deck.forEach(c => { const m = M[c.id]; if (m) c.meaning = m.duz; });
  const TABS = [['duz', 'Düz'], ['ters', 'Ters'], ['ask', 'Aşk'], ['is', 'İş & Para'], ['ic', 'İç dünya']];
  let active = 'duz';
  const e = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function block(m) {
    return `<p class="meaning-oz"><em>${e(m.oz)}</em></p>
<div class="meaning-keys">${m.anahtar.map(k => `<span>${e(k)}</span>`).join('')}</div>
<div class="meaning-tabs atlas-filters" role="tablist">${TABS.map(([k, l]) => `<button class="mini-btn ${k === active ? 'active' : ''}" role="tab" aria-selected="${k === active}" data-meaning-tab="${k}">${l}</button>`).join('')}</div>
<p class="meaning-text">${e(m[active])}</p>
<div class="eyebrow meaning-head">TAVSİYE</div><p>${e(m.tavsiye)}</p>
<div class="eyebrow meaning-head">KARTTA NELER VAR</div>
<ul class="meaning-symbols">${m.semboller.map(([s, d]) => `<li><b>${e(s)}</b> · ${e(d)}</li>`).join('')}</ul>
<div class="eyebrow meaning-head">GÖK BAĞI</div><p>${e(m.gok)}</p>
<p class="hint">Kendine sor: ${e(m.soru)}</p>`;
  }

  function enhance() {
    const detail = document.querySelector('.atlas-detail');
    const id = typeof featureState !== 'undefined' ? featureState.libraryCard : null;
    const m = id && M[id];
    if (!detail || !m) return;
    const box = detail.querySelector(':scope > div');
    if (!box) return;
    const ps = [...box.querySelectorAll(':scope > p')];
    ps.forEach(p => p.remove());
    const wrap = document.createElement('div');
    wrap.className = 'meaning';
    wrap.innerHTML = block(m);
    box.querySelector('h2').after(wrap);
  }

  document.addEventListener('click', event => {
    const b = event.target.closest('[data-meaning-tab]');
    if (!b) return;
    event.stopPropagation();
    active = b.dataset.meaningTab;
    const id = featureState.libraryCard;
    const wrap = document.querySelector('.atlas-detail .meaning');
    if (wrap && M[id]) wrap.innerHTML = block(M[id]);
  }, true);

  if (typeof render === 'function') {
    const base = render;
    render = function () { const out = base.apply(this, arguments); active = (featureState?.libraryCard === enhance.last) ? active : 'duz'; enhance.last = featureState?.libraryCard; enhance(); return out; };
  }
})();
