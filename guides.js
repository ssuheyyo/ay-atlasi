/*
 * Ay Atlası — rehberler (ChatGPT listesi I12).
 * Astroloji Atlası sayfasında "Rehberler" sekmesi: adım adım, sade dilde 9 rehber.
 * Her rehber ilgili sayfaya giden bir düğmeyle biter (öğren → uygula).
 * Metinler Ay Atlası için yazılmıştır.
 */
(() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const G = [
    ['okuma', '✷', 'Doğum haritanı 7 adımda oku', 'Bir haritayı nereden başlayıp nasıl bütünleştireceğini adım adım öğren.', [
      'Önce Büyük Üçlü: Güneş (özün), Ay (duygusal ihtiyacın) ve yükselen (dünyaya açılış biçimin). Bu üçü haritanın iskeletidir.',
      'Element ve nitelik dengesine bak: hangi element ağır basıyor, hangisi eksik? Bu, mizacının temel rengini verir. "Haritan tek bakışta" kartı bunu senin için hesaplar.',
      'Gezegenleri burçlarıyla oku: gezegen NE (işlev), burç NASIL (tarz) sorusunu yanıtlar. Örneğin Venüs Yengeç\'te: sevgini besleyerek ve koruyarak gösterirsin.',
      'Evleri ekle: ev, o işlevin hayatın HANGİ ALANINDA yaşandığını söyler. Venüs 10. evde: sevgi ve estetik kariyerinle iç içe.',
      'Açılara bak: gezegenler arasındaki açılar iç diyaloğu anlatır. Üçgen ve altmışlık akış, kare ve karşıt gerilim ve büyüme demektir.',
      'Yöneticileri izle: her evin yöneticisinin nereye gittiği, o alanın hangi alanla bağlantılı yaşandığını gösterir. Dispositor zinciri haritanın "son sözünü" bulur.',
      'Bütünü sentezle: tek bir yerleşime takılma; tekrar eden temaları ara. Bir tema üç farklı yerden geliyorsa haritanın gerçek mesajı odur.'
    ], ['natal', 'Doğum haritama git']],
    ['evler', '⌂', 'Evler nedir, nasıl hesaplanır?', 'Burçlar ile evlerin farkı, ev türleri ve ev sistemleri.', [
      'Evler, gökyüzünü doğum anındaki ufka göre 12 hayat alanına böler. Burçlar gökyüzünün kendisine, evler ise doğduğun yere ve saate bağlıdır.',
      '1. ev yükselenle ilgilidir: benlik ve ilk izlenim. Placidus ve Eşit Ev\'de yükselenin derecesinden, Tam Burç\'ta yükselen burcun başından başlar. Saat yönünün tersine ilerleyerek 2. ev para, 3. ev iletişim… 12. ev bilinçdışına kadar gider.',
      'Köşe evler (1, 4, 7, 10) en güçlü ve görünür alanlardır; ardıl evler (2, 5, 8, 11) kaynakları, düşen evler (3, 6, 9, 12) öğrenmeyi ve uyumu anlatır.',
      'Ev sistemleri farklı yöntemlerdir: Tam Burç her burcu bir ev sayar; Placidus zamana göre böler, kutuplara yaklaştıkça evler çok eşitsizleşir ve kutup bölgesinde hesaplanamaz; Eşit Ev yükselenden 30° aralıklarla ilerler. Ay Atlası\'nda Doğum Haritası sayfasından seçebilirsin.',
      'Doğum saati bilinmiyorsa evler güvenilir değildir; bu durumda uygulama ev temelli yorumları gizler ya da güneş evlerini kullanır.'
    ], ['natal', 'Ev sistemimi seç']],
    ['acilar', '△', 'Açılar: gezegenlerin konuşması', 'Beş ana açı, orb kavramı ve "iyi/kötü açı" yanılgısı.', [
      'Açı, iki gezegen arasındaki derece farkıdır. Belli açılarda gezegenler birbirini etkiler.',
      'Kavuşum (0°): iki enerji birleşir ve yoğunlaşır. Altmışlık (60°): fırsat; adım atınca destek gelir. Üçgen (120°): doğal akış ve yetenek.',
      'Kare (90°): sürtüşme ve harekete geçme baskısı; en çok büyüdüğün yer. Karşıt (180°): denge arayışı, ilişkiler üzerinden farkındalık.',
      'Orb, açının ne kadar yakın olduğunu gösterir: 1° içindeki açı çok güçlüdür, 6–8°\'ye yaklaştıkça etkisi zayıflar.',
      'Açılar iyi ya da kötü değildir: kolay açılar rahatlık, zor açılar güç ve dayanıklılık kazandırır. Güçlü haritalarda ikisi de vardır.'
    ], ['natal', 'Açılarıma bak']],
    ['transit', '⧗', 'Transit nedir, nasıl takip edilir?', 'Gökyüzünün bugün doğum haritana nasıl dokunduğu.', [
      'Transit, gezegenlerin bugünkü konumunun doğum haritandaki noktalarla yaptığı açıdır. Doğum haritan sabittir; transitler onu zamanla "uyandırır".',
      'Hızlı gezegenler (Ay, Güneş, Merkür, Venüs, Mars) günlük ve haftalık temaları; yavaş gezegenler (Jüpiter, Satürn, Uranüs, Neptün, Plüton) aylar ve yıllar süren dönemleri anlatır.',
      'Her transitin bir başlangıcı (orba giriş), bir ya da birkaç kesinleşme anı ve bir bitişi vardır. Retro yüzünden yavaş gezegenler aynı noktaya üç kez değebilir.',
      'Önemli dönüm noktaları: Satürn dönüşü (~29 yaş), Jüpiter dönüşü (her ~12 yıl), Uranüs karşıtlığı (~42 yaş) ve yavaş gezegenlerin Güneş, Ay ve yükselen üzerinden geçişleri.',
      'Zaman Atlası transitlerini zaman çizelgesinde gösterir; Burç yorumları sayfasındaki "Sana özel" sekmesi haftalık ve aylık özetini çıkarır.'
    ], ['timeatlas', 'Zaman Atlası\'nı aç']],
    ['retro', '℞', 'Retro nedir? Korkmalı mıyız?', 'Geri hareketin gerçeği, süreleri ve geleneksel önerileri.', [
      'Retro, bir gezegenin Dünya\'dan bakıldığında gökyüzünde geri gidiyormuş gibi görünmesidir. Gerçekte geri gitmez; Dünya ile gezegenin Güneş çevresinde farklı hızlarda dönmesinden doğan bir görüntüdür. Dış gezegenleri Dünya geçerken, Merkür ve Venüs ise Dünya\'yı geçerken geri gidiyormuş gibi görünür.',
      'Merkür yılda üç kez yaklaşık üç hafta, Venüs 18 ayda bir yaklaşık altı hafta, Mars iki yılda bir yaklaşık iki buçuk ay retro olur. Dış gezegenler her yıl aylarca retrodur.',
      'Geleneksel yorumda retro dönemler "yeniden" ile başlayan işler içindir: gözden geçirmek, yeniden düzenlemek, yeniden bağlanmak. Yeni başlangıçlar yerine yarım kalanı bitirmek önerilir.',
      'Merkür retrosunda sözleşmeleri iki kez okumak ve yedek almak iyi bir alışkanlıktır; ama hayatı durdurmak gerekmez.',
      'Doğum haritanda retro bir gezegen, o gezegenin konularını daha içe dönük ve kendine özgü bir yoldan yaşadığını gösterir.'
    ], ['events', 'Retro takvimine bak']],
    ['ay', '☾', 'Ay evreleri ve Ay ile yaşamak', 'Sekiz evre, Ay\'ın burçları ve niyet döngüsü.', [
      'Ay yaklaşık 29,5 günde bir döngüyü tamamlar: Yeni Ay, Büyüyen Hilal, İlk Dördün, Büyüyen Şişkin Ay, Dolunay, Küçülen Şişkin Ay, Son Dördün, Küçülen Hilal.',
      'Yeni Ay niyet koyma, Dolunay sonuç görme ve bırakma zamanı olarak kullanılır. Aradaki evreler adım atmayı, ayarlamayı ve gözden geçirmeyi destekler.',
      'Ay her burçta yaklaşık 2,5 gün kalır; bulunduğu burç günün duygusal havasını, doğum haritandaki evi ise o günlerde duygusal odağının nereye kaydığını gösterir.',
      'Ay boşlukta (void of course), Ay\'ın bir sonraki burca geçmeden önce başka bir gezegenle ana açı yapmadığı aralıktır; geleneksel olarak önemli başlangıçlar için seçilmez.',
      'Ay Defteri\'nde her Yeni Ay\'da niyet yazıp Dolunay\'da geri dönebilirsin; Ay takvimi evreleri ve Ay\'ın burçlarını gösterir.'
    ], ['moonbook', 'Ay Defteri\'ni aç']],
    ['donus', '☉', 'Güneş dönüşü ve progresyonlar', 'Yıllık harita ve "gün = yıl" yöntemi.', [
      'Güneş dönüşü (solar return), Güneş\'in her yıl doğumdaki derecesine döndüğü andır; doğum gününe yakındır ama saati her yıl değişir.',
      'O anın haritası bir sonraki doğum gününe kadar yılın temalarını anlatır: yükseleni yılın tonunu, Güneş\'in evi yılın odağını verir.',
      'İkincil progresyonda doğumdan sonraki her gün hayatının bir yılına karşılık gelir. 30 yaşındaysan doğumundan 30 gün sonraki gökyüzüne bakılır.',
      'En çok izlenen progres Ay\'dır: yaklaşık 2,5 yılda burç değiştirir ve duygusal dönemleri anlatır. Progres Güneş ise yaklaşık 30 yılda bir burç değiştirir.'
    ], ['natal', 'Dönüşlerime bak']],
    ['sinastri', '♡', 'Sinastri: iki haritayı birlikte okumak', 'İlişki astrolojisinin temel araçları.', [
      'Sinastri, iki kişinin doğum haritalarının karşılaştırılmasıdır: birinin gezegenlerinin diğerinin gezegenleriyle yaptığı açılar ve diğerinin evlerine düştüğü yerler.',
      'Önemli bağlar: Güneş–Ay (temel uyum), Venüs–Mars (çekim), Ay–Ay (duygusal ritim), Merkür–Merkür (iletişim) ve Satürn bağları (kalıcılık).',
      'Kompozit harita, iki haritanın orta noktalarından oluşan "ilişkinin kendi haritası"dır.',
      'Hiçbir açı tek başına bir ilişkiyi belirlemez; zor açılar büyütür, kolay açılar rahatlatır. Ay Atlası bu yüzden uyum yüzdesi vermez.'
    ], ['relations', 'İlişkilerim\'e git']],
    ['tarot', '◈', 'Tarot okumasına nasıl hazırlanılır?', 'İyi bir soru, doğru açılım ve kartlarla konuşmak.', [
      'Açık uçlu bir soru yaz: "Olacak mı?" yerine "Bu konuda neye dikkat etmeliyim?" gibi seni eyleme davet eden sorular daha zengin okumalar verir.',
      'Açılımı soruya göre seç: tek kart günün mesajı için, üç kart geçmiş–şimdi–gelecek ya da durum–engel–öneri için, Kelt Haçı derin konular için.',
      'Desteyi karıştırırken sorunu düşün; durdurduğunda kartları sezgine göre seç.',
      'Okurken önce görsele bak, sonra anlamı oku: kartta seni ilk ne çekiyor? Ters kartlar enerjinin içe dönük, geciken ya da tıkanan hâlini anlatabilir.',
      'Okumayı kaydet ve birkaç hafta sonra geri dön; Okumalar sayfasındaki istatistikler sık gelen kartları gösterir.'
    ], ['tarot', 'Tarot okumasına başla']]
  ];
  let open = null;
  window.AyGuidesList = G.map(([id, icon, title, lead, steps]) => ({ id, icon, title, lead, text: steps.join(' ') }));
  window.AyOpenGuide = id => (id === undefined ? open : (open = id));
  window.AyGuides = function () {
    const g = G.find(x => x[0] === open);
    if (g) return `<div class="gd-open"><button class="link-btn" data-gd-back>← Bütün rehberler</button>
<h2 class="card-title">${g[1]}︎ ${e(g[2])}</h2><p class="hs-lead"><em>${e(g[3])}</em></p>
<ol class="gd-steps">${g[4].map(s => `<li>${e(s)}</li>`).join('')}</ol>
<button class="primary-btn" data-nav="${g[5][0]}">${e(g[5][1])} →</button></div>`;
    return `<p class="hint">Kısa, adım adım rehberler: önce öğren, sonra kendi haritanda dene.</p><div class="gd-list">${G.map(x => `<button class="gd-item" data-gd="${x[0]}"><span class="gd-icon">${x[1]}︎</span><span><b>${e(x[2])}</b><small>${e(x[3])} · ${x[4].length} adım</small></span></button>`).join('')}</div>`;
  };
  document.addEventListener('click', ev => {
    // Yeniden çizim odaktaki düğmeyi kaldırır: açılınca odak rehber başlığına, dönüşte açan rehber düğmesine geçer (Codex 12 Ara tur 17)
    const b = ev.target.closest('[data-gd]'); if (b) { open = b.dataset.gd; render(); const h = document.querySelector('.gd-open h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } document.querySelector('.gd-open')?.scrollIntoView({ block: 'start' }); return; }
    if (ev.target.closest('[data-gd-back]')) { const was = open; open = null; render(); document.querySelector(`[data-gd="${was}"]`)?.focus(); }
  });
})();
