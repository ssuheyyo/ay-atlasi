/*
 * Ay Atlası — doğum haritası yorum kütüphanesi (ChatGPT listesi I16, I17, I18, I19).
 *   • 10 gezegen × 12 burç: kişisel gezegenler (Güneş–Mars) iki cümle, Jüpiter/Satürn bir cümle,
 *     Uranüs/Neptün/Plüton kuşak etkisi olarak kısa yorum.
 *   • 10 gezegen × 12 ev: seçili ev sistemine göre (Ayarlar), saat bilinmiyorsa gösterilmez.
 *   • 12 yükselen ve 12 MC (tepe noktası) yorumu.
 * Doğum haritası sayfasındaki "Gezegen yorumları" kartının içini bu metinlerle doldurur
 * ve kartın önüne "Yükselen ve tepe noktası" kartını ekler. Metinler özgündür.
 */
(() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const SIGN = {
    Sun: [
      'Kimliğini harekete geçerek bulursun; ilk adımı atmak, öncü olmak ve cesaretini göstermek seni canlı hissettirir. Yaşam enerjin hızlı ve doğrudandır; beklemek seni söndürür.',
      'Kimliğin sağlamlık ve sadakat üzerine kurulu; yavaş ama kalıcı olanı seçersin. Duyularınla yaşadığın, emeğinin somut karşılığını gördüğün yerde parlarsın.',
      'Kendini merak ederek, sorarak ve konuşarak tanırsın; zihnin canlı kaldıkça sen de canlısın. Birden çok ilgi alanı senin için dağınıklık değil, yaşam kaynağıdır.',
      'Kimliğin sevdiklerine, yuvana ve köklerine bağlı; korumak ve beslemek sana anlam verir. Güçlü sezgilerin ve duygusal hafızan en büyük pusulandır.',
      'Güneş kendi burcunda: kalbinden yaşarsın; yaratmak, sahnede olmak ve sevgiyle görülmek seni besler. Cömertliğin ve sıcaklığın çevreni aydınlatır.',
      'Kendini işe yararlık ve ustalık üzerinden tanımlarsın; bir şeyi iyileştirmek sana derin bir tatmin verir. Ayrıntıyı gören gözün ve hizmet etme isteğin en güçlü yanındır.',
      'Kimliğini ilişkiler içinde, başkalarıyla dengede bulursun; uyum, adalet ve güzellik senin için hayati. Diplomasin ve zarafetin insanları bir araya getirir.',
      'Derin, yoğun ve dönüştürücü bir özün var; yüzeyde kalmak sana göre değil. Krizlerden güçlenerek çıkar, gizli olanı sezer ve tutkuyla bağlanırsın.',
      'Kimliğin anlam arayışı ve özgürlükle şekilleniyor; keşfetmek, öğrenmek ve ufku genişletmek seni canlı tutar. İyimserliğin ve açık sözlülüğün bulaşıcıdır.',
      'Kendini hedefler, sorumluluk ve emekle inşa edersin; zaman senin müttefikindir. Disiplinin ve dayanıklılığın seni yavaş ama emin adımlarla zirveye taşır.',
      'Özgün, bağımsız ve geleceğe dönük bir kimliğin var; kalıplara uymak yerine kendi yolunu çizersin. Topluluğa katkı sunmak ve fikirlerle dünyayı değiştirmek sana anlam verir.',
      'Kimliğin akışkan, sezgisel ve şefkatli; sınırları eriten bir duyarlılığın var. Hayal gücün, sanatın ve ruhani derinliğin seni besleyen kaynaklardır.'
    ],
    Moon: [
      'Duyguların hızlı alevlenir ve hızlı söner; hissettiğini anında göstermek istersin. Güvende hissetmek için bağımsızlık ve harekete geçme alanı gerekir.',
      'Ay burada yücedir: duygusal güvenliği istikrar, konfor ve dokunuşta bulursun; iç dünyan sakin ve dayanıklıdır. Ani değişimler seni sarsar, rutinler iyi gelir.',
      'Duygularını konuşarak ve anlamlandırarak işlersin; içini dökebileceğin biri çok değerlidir. Zihinsel uyarım ve çeşitlilik ruh halini iyi tutar.',
      'Ay kendi burcunda: duygusal derinliğin, şefkatin ve sezgin çok güçlü. Yuva, aile ve ait olma duygusu iç huzurunun temelidir.',
      'Sevildiğini ve takdir edildiğini hissetmek temel ihtiyacın; duygularını sıcak ve coşkulu yaşarsın. Yaratıcı ifade ve oyun ruhunu besler.',
      'Duygularını düzen kurarak ve faydalı olarak yönetirsin; dağınıklık kaygını artırır. Küçük bakım ritüelleri ve işe yarar olmak sana iyi gelir.',
      'Duygusal dengen ilişkilerindeki uyuma bağlıdır; çatışma seni yorar. Güzel bir ortam, nezaket ve paylaşım iç huzurunu besler.',
      'Duyguların yoğun, derin ve saklıdır; güvenmeden açılmazsın. Ya hep ya hiç diye bağlanır, duygusal dürüstlük beklersin.',
      'Duygusal özgürlüğe ihtiyacın var; sıkışınca huzursuzlanırsın. Yolculuk, öğrenme ve iyimser bir bakış ruhunu hafifletir.',
      'Duygularını kontrol altında tutar, önce sorumluluklarını düşünürsün. Güvende hissetmek için yapı ve öngörülebilirlik gerekir; içten içe çok sadıksın.',
      'Duygularına biraz mesafeden bakarsın; anlamak ve analiz etmek seni rahatlatır. Arkadaşlık, özgürlük ve kendin olabilme alanı duygusal ihtiyacındır.',
      'Bir sünger gibi çevrenin duygularını emersin; empatin çok güçlü. Yalnız kalmak, müzik, su ve hayal kurmak iç dünyanı arındırır.'
    ],
    Mercury: [
      'Hızlı düşünür, doğrudan konuşursun; fikirlerini savunmaktan çekinmezsin. Kararların çabuk ama bazen aceleci olabilir.',
      'Yavaş ama sağlam düşünürsün; bir kez öğrendiğini unutmazsın. Sözlerin sakin, pratik ve güven vericidir.',
      'Merkür kendi burcunda: zihnin çevik, meraklı ve çok yönlü. Kelimelerle, bilgiyle ve insanlarla bağlantı kurmakta ustasın.',
      'Düşüncelerin duygularınla iç içe; hafızan güçlü ve sezgisel. Konuşurken karşındakinin ne hissettiğini sezer, şefkatle iletişim kurarsın.',
      'Kendinden emin ve etkileyici konuşursun; anlatırken sahneyi doldurursun. Yaratıcı fikirlerin ve ikna gücün yüksektir.',
      'Merkür kendi burcunda ve yücedir: analitik, titiz ve sistemli bir zihin. Ayrıntıları görür, karmaşayı düzene sokarsın.',
      'Dengeli ve diplomatik düşünürsün; her konunun iki yüzünü tartarsın. Nazik bir dilin var; kararsızlık zaman zaman zorlayabilir.',
      'Derinlemesine düşünür, satır aralarını okursun; araştırmacı bir zihnin var. Az ama keskin konuşursun.',
      'Büyük resmi görür, fikirleri felsefi bir çerçeveye oturtursun. Açık sözlü ve heyecanlısın; ayrıntıları kaçırabilirsin.',
      'Planlı, gerçekçi ve stratejik bir zihnin var; sözlerinin ağırlığı vardır. Yapılandırılmış düşünce ve uzun vadeli planlamada başarılısın.',
      'Özgün, yenilikçi ve sıra dışı fikirlerin var; geleceği düşünür, kalıpları sorgularsın. Bilim, teknoloji ve toplumsal konular ilgini çeker.',
      'Sezgisel ve imgelerle düşünürsün; şiirsel bir dilin var. Mantıktan çok hisle anlarsın; sınırlar ve ayrıntılar zorlayabilir.'
    ],
    Venus: [
      'Aşkta heyecanı, ilk kıvılcımı ve kovalamacayı seversin; duygularını açıkça gösterirsin. Sabırsızlık ve çabuk sıkılmak gölge yanındır.',
      'Venüs kendi burcunda: sadık, duyusal ve şefkatli bir sevgi dilin var. Dokunuş, güzel yemek ve kalıcı güven senin için aşkın kendisidir.',
      'Aşkta önce zihinsel çekim ararsın; sohbet, espri ve merak seni bağlar. Oyunbaz ve hafif bir sevgi dilin var.',
      'Sevgini besleyerek, koruyarak ve ilgilenerek gösterirsin. Güven ve aile duygusu ilişkinin temelidir.',
      'Cömert, romantik ve coşkulu bir sevgin var; büyük jestleri seversin. Hayranlık görmek ve sevgini göstermek istersin.',
      'Sevgini hizmetle, küçük ilgilerle ve sadakatle gösterirsin. Seçicisin; gerçek bir uyum ararsın.',
      'Venüs kendi burcunda: zarif, romantik ve uyumlu bir sevgi dilin var. Eşitlik, estetik ve karşılıklı saygı ilişkinde vazgeçilmezdir.',
      'Aşkta yoğun, tutkulu ve sadıksın; yüzeysel ilişki seni tatmin etmez. Derin bağ ve duygusal dürüstlük ararsın; kıskançlığa dikkat.',
      'Özgürlüğüne saygı duyan, seninle maceraya atılan biriyle mutlusun. Neşeli ve dürüst bir sevgi dilin var.',
      'Aşkta temkinli ve ciddisin; güveni zamanla inşa edersin. Bağlandığında sadık, koruyucu ve uzun soluklusun.',
      'Aşkta önce dostluk ve zihinsel uyum ararsın; bağımsızlığın önemli. Sıra dışı ve özgür ilişkilere açıksın.',
      'Venüs burada yücedir: koşulsuz, romantik ve şefkatli bir sevgin var. Ruh eşini ararsın; idealleştirmeye ve sınır koyamamaya dikkat.'
    ],
    Mars: [
      'Mars kendi burcunda: cesur, hızlı ve rekabetçi bir enerji. İstediğini doğrudan ister, ilk adımı sen atarsın; öfken çabuk parlar, çabuk söner.',
      'Enerjin yavaş başlar ama durdurulamaz; sabırla ve inatla hedefe yürürsün. Seni kızdırmak zordur ama bir kez kızınca zor sakinleşirsin.',
      'Enerjini zihinle ve sözle kullanırsın; tartışmada güçlüsün. Aynı anda birçok işe girişebilirsin; odaklanmak gerekir.',
      'Sevdiklerini korurken çok güçlüsün; enerjin duygularla dalgalanır. Öfkeni doğrudan değil dolaylı gösterebilirsin.',
      'Gururlu, tutkulu ve yaratıcı bir enerji; sahnede ve liderlikte parlarsın. Onurun incindiğinde güçlü tepki verirsin.',
      'Enerjini verimli ve titiz çalışmaya yönlendirirsin; işleri adım adım halledersin. Stres altında eleştirelliğe kayabilirsin.',
      'Eylemlerinde denge ve adalet ararsın; doğrudan çatışmadan kaçınırsın. Başkalarıyla birlikte hareket ettiğinde daha güçlüsün.',
      'Yoğun, stratejik ve kararlı bir güç; hedefine sessizce ama amansızca ilerlersin. Tutkun derin, iraden çelik gibidir.',
      'Enerjin macera, spor ve inandığın davalar için akar. Özgür hareket alanı istersin; sabırsızlık zorlayabilir.',
      'Mars burada yücedir: disiplinli, hırslı ve dayanıklı bir enerji. Uzun vadeli hedefler için sabırla çalışır, sonuç alırsın.',
      'Enerjini fikirler, topluluk ve yenilik için kullanırsın; kalıplara karşı çıkarsın. Bağımsız hareket etmek senin için önemlidir.',
      'Enerjin sezgisel ve dalgalı; ilhamla hareket edersin. Başkaları için mücadele ederken güçlüsün; doğrudan çatışma seni yorar.'
    ],
    Jupiter: [
      'Cesaret ve girişimcilikle büyürsün; yeni başlangıçlar sana şans getirir.',
      'Sabır, emek ve maddi istikrar üzerinden bolluk kurarsın.',
      'Öğrenme, iletişim ve bağlantılar yoluyla fırsatlar bulursun.',
      'Jüpiter burada yücedir: aile, şefkat ve duygusal cömertlik seni büyütür.',
      'Yaratıcılık, cömertlik ve kendini ifade etmek şansını açar.',
      'Hizmet, ustalık ve ayrıntıya özen yoluyla büyürsün.',
      'İlişkiler, ortaklıklar ve diplomasi sana fırsat getirir.',
      'Derinlik, dönüşüm ve ortak kaynaklar alanında büyürsün.',
      'Jüpiter kendi burcunda: inanç, eğitim ve yolculuk hayatına bolluk katar.',
      'Disiplin ve sorumlulukla, adım adım ve kalıcı biçimde büyürsün.',
      'Yenilik, topluluk ve vizyon fırsatlarının kaynağıdır.',
      'Jüpiter geleneksel olarak burada da güçlüdür: şefkat, sezgi ve maneviyat seni büyüten güçtür.'
    ],
    Saturn: [
      'Hayat dersin sabrı ve kendi başına ayakta durmayı öğrenmek; cesaretini disiplinle birleştirdiğinde güçlenirsin.',
      'Dersin, güvenliği ve öz değerini kendi emeğinle kurmak ve maddi korkuları aşmak.',
      'Dersin, düşünceni derinleştirmek ve sözünün arkasında durmak; zamanla güçlü bir uzman olursun.',
      'Dersin, duygusal güvenliği içinde bulmak ve aile yükleriyle sağlıklı sınırlar kurmak.',
      'Dersin, onaya ihtiyaç duymadan kendini ifade etmek ve yaratıcılığında ustalaşmak.',
      'Dersin, mükemmeliyetçiliği bırakıp yeterince iyiyi kabul etmek ve ustalıkla hizmet etmek.',
      'Satürn burada yücedir: ilişkilerde sorumluluk, adalet ve kalıcı bağlılık en büyük öğretmenin.',
      'Dersin, kontrolü bırakmak ve derin korkularla yüzleşerek güçlenmek.',
      'Dersin, inançlarını sınamak ve özgürlüğü sorumlulukla dengelemek.',
      'Satürn kendi burcunda: disiplin, hırs ve dayanıklılık doğal yeteneğin; katılığa dikkat.',
      'Satürn burada da güçlüdür: toplum için kalıcı yapılar kurmak ve bireyselliği sorumlulukla taşımak dersin.',
      'Dersin, sınırlar koymak ve hayallerini somut bir biçime dökmek.'
    ],
    Uranus: ['Kuşağın bireysel cesaret ve öncülükle değişim yaratıyor.', 'Kuşağın para, değerler ve doğayla ilişkide yenilik getiriyor.', 'Kuşağın iletişim ve bilgi alışverişinde devrimci.', 'Kuşağın aile ve yuva kavramını yeniden tanımlıyor.', 'Kuşağın yaratıcılık ve kendini ifadede sıra dışı.', 'Kuşağın çalışma biçimi ve sağlık anlayışında yenilikçi.', 'Kuşağın ilişki ve ortaklık biçimlerini dönüştürüyor.', 'Kuşağın güç ve tabu konularında sarsıcı.', 'Kuşağın inanç, eğitim ve yolculukta özgürleştirici.', 'Kuşağın kurumları ve otoriteyi yeniden yapılandırıyor.', 'Uranüs kendi burcunda: kuşağın teknoloji ve toplulukta öncü.', 'Kuşağın maneviyat ve sanatta sınırları eritiyor.'],
    Neptune: ['Kuşağın ruhani bir cesaret ve yeni idealler arayışında.', 'Kuşağın doğaya, bedene ve maddeye ruhani bir anlam yüklüyor.', 'Kuşağın hayal gücünü kelimelere ve iletişime taşıyor.', 'Kuşağın yuvayı ve aidiyeti idealleştiriyor.', 'Kuşağın romantizmi ve yaratıcı rüyaları yüceltiyor.', 'Kuşağın hizmeti ve şifayı ideal edinmiş.', 'Kuşağın aşkı ve barışı idealleştiriyor.', 'Kuşağın derinlik, gizem ve dönüşüm arıyor.', 'Kuşağın inançları ve özgürlüğü yeniden düşlüyor.', 'Kuşağın yapıları ve kurumları sorgulayarak yeni idealler kuruyor.', 'Kuşağın ortak bir ütopya ve dijital bir bilinç düşlüyor.', 'Neptün kendi burcunda: kuşağın sezgi, sanat ve şefkatle derinden bağlı.'],
    Pluto: ['Kuşağın benliği ve bireysel gücü dönüştürüyor.', 'Kuşağın değerleri ve kaynakları kökten değiştiriyor.', 'Kuşağın bilgi ve iletişimi dönüştürüyor.', 'Kuşağın aile ve kökler üzerinde derin bir dönüşüm yaşadı.', 'Kuşağın kendini ifade etme ve yaratıcı güçte dönüşüm yarattı.', 'Kuşağın çalışma, sağlık ve hizmet anlayışını dönüştürdü.', 'Kuşağın ilişkiler ve adalet kavramını dönüştürdü.', 'Plüton kendi burcunda: kuşağın derinlik, tabu ve dönüşümle yüzleşti.', 'Kuşağın inanç, eğitim ve küreselleşme anlayışını dönüştürdü.', 'Kuşağın kurumları, otoriteyi ve ekonomik yapıları dönüştürüyor.', 'Kuşağın teknoloji ve toplum yapısını kökten dönüştürüyor.', 'Kuşağın maneviyat ve ortak bilinçte dönüşüm getiriyor.']
  };
  const HOUSE = {
    Sun: ['Kişiliğin güçlü ve görünür; nereye girsen fark edilirsin ve hayatına kendi damganı vurmak istersin.', 'Kimliğini kendi kaynaklarını yaratmak ve değerlerine göre yaşamak üzerinden kurarsın.', 'İletişim, öğrenme ve yakın çevren senin sahnen; konuşarak ve yazarak parlarsın.', 'Ev, aile ve kökler kimliğinin merkezinde; hayat ilerledikçe iç dünyan güçlenir.', 'Yaratıcılık, aşk ve oyun ruhunla parlarsın; kendini ifade etmek yaşam enerjindir.', 'İşinde ustalaşmak, faydalı olmak ve sağlıklı bir düzen kurmak sana anlam verir.', 'Kendini ilişkiler ve ortaklıklar içinde keşfedersin; karşındaki insan senin aynandır.', 'Derinlik, dönüşüm ve paylaşılan kaynaklar alanında güçlüsün; krizlerden yenilenerek çıkarsın.', 'Anlam, inanç, yolculuk ve öğrenme hayatının pusulası; ufkun genişledikçe büyürsün.', 'Kariyer ve toplumdaki yerin kimliğinin merkezinde; görünür başarı seni besler.', 'Arkadaşlar, topluluklar ve gelecek vizyonu seni parlatır; ortak hayaller için çalışırsın.', 'İç dünyan zengin; yalnızlıkta, maneviyatta ve perde arkasında çalışırken kendini bulursun.'],
    Moon: ['Duyguların yüzünde okunur; çevrene karşı hassas ve koruyucusun.', 'Duygusal güvenliğin maddi istikrara bağlı; sahip olduklarınla huzur bulursun.', 'Duygularını konuşarak işlersin; kardeşler ve yakın çevre duygusal destek kaynağın.', 'Ay doğal evinde: yuva ve aile duygusal dünyanın kalbi.', 'Yaratıcılık, çocuklar ve romantizm ruhunu besler; sevgiyi oyunla yaşarsın.', 'Günlük düzen ve faydalı olmak ruh halini dengeler; duyguların bedenine yansıyabilir.', 'Duygusal tamamlanmayı ilişkilerde ararsın; yalnızlık seni zorlar.', 'Duyguların derin ve yoğun; yakınlık ve güven senin için kritik.', 'Ruhun yolculuk, öğrenme ve anlam arayışıyla beslenir.', 'Duyguların kariyerinle ve toplum önündeki imajınla iç içe; bakım veren rollerde parlarsın.', 'Arkadaşların ailen gibi; toplulukta ait olma ihtiyacın güçlü.', 'Duyguların saklı ve derin; yalnız kalmak ve içe dönmek seni yeniler.'],
    Mercury: ['Zihnin hızlı ve konuşkansın; kendini sözlerle tanıtırsın.', 'Para, değer ve pratik konularda zekisin; fikirlerinden kazanç sağlayabilirsin.', 'Merkür doğal evinde: iletişim, yazı ve öğrenme doğal yeteneğin.', 'Düşüncelerin aileye ve geçmişe bağlı; evden çalışmak ya da aile tarihini araştırmak sana uygun.', 'Yaratıcı yazı, oyun ve eğlenceli iletişimde yeteneklisin.', 'Analitik ve düzenli bir iş zihnin var; sistemler kurmakta ustasın.', 'İlişkilerde iletişim her şeydir; anlaşmalar ve müzakerelerde güçlüsün.', 'Araştırmacı ve derin bir zihin; sırları, psikolojiyi ve gizli olanı merak edersin.', 'Felsefe, yabancı diller, yayın ve yükseköğrenim zihnini canlı tutar.', 'Kariyerinde iletişim, yazı ya da öğretim öne çıkar; sözlerin itibarını belirler.', 'Fikirlerini topluluklarla paylaşırsın; ağ kurmakta ve geleceği tasarlamakta iyisin.', 'Sezgisel ve içe dönük bir zihin; düşüncelerini yazıya dökmek seni rahatlatır.'],
    Venus: ['Çekici ve zarif bir varlığın var; insanlar sana kolayca ısınır.', 'Güzel şeylere ve konfora düşkünsün; estetik ya da ilişkiler yoluyla kazanç sağlayabilirsin.', 'Tatlı dilli ve sevimlisin; yakın çevrenle uyumlu ilişkiler kurarsın.', 'Evin bir sığınak ve güzellik alanı; aile içinde uyum senin için çok önemli.', 'Romantik, eğlenceli ve yaratıcısın; aşk ve sanat hayatına neşe katar.', 'İş yerinde uyum ve güzel bir çalışma ortamı istersin; iş arkadaşlarınla iyi geçinirsin.', 'Venüs doğal evinde: ilişkiler ve ortaklıklar hayatına şans ve uyum getirir.', 'Aşkta derin ve tutkulu bağlar ararsın; ortak kaynaklar yoluyla kazanç olası.', 'Farklı kültürler, yolculuklar ve felsefe aşk hayatını besler.', 'Kariyerinde estetik, diplomasi ya da sanat öne çıkar; çekiciliğin itibar kazandırır.', 'Arkadaşlıkların sıcak ve destekleyici; aşk arkadaş çevresinden doğabilir.', 'Saklı bir romantizm ya da sessiz bir şefkat; sevgini fedakârlıkla gösterebilirsin.'],
    Mars: ['Enerjik, cesur ve atılgan bir duruşun var; kendini savunmaktan çekinmezsin.', 'Para kazanmak için çok çalışırsın; harcamalarda dürtüsel olabilirsin.', 'Keskin dilli ve tartışmada güçlüsün; hızlı düşünür, hızlı hareket edersin.', 'Evde ve ailede yoğun bir enerji; yuvanı korur, ev projelerine girişirsin.', 'Tutkulu, rekabetçi ve yaratıcısın; spor ve aşk enerjini akıtır.', 'İşinde çalışkan ve verimlisin; hareket ve spor sağlığın için şart.', 'İlişkilerde tutku ve çatışma bir arada; güçlü partnerlere çekilirsin.', 'Yoğun arzular, güç dinamikleri ve dönüşüm; krizlerde güçlüsün.', 'İnandığın davalar için mücadele edersin; macera ve yolculuk enerjini canlandırır.', 'Kariyerinde hırslı ve rekabetçisin; liderlik ve girişimcilik sana uygun.', 'Topluluk ve ortak hedefler için harekete geçersin; grup içinde liderlik edersin.', 'Enerjin perde arkasında çalışır; öfkeni bastırmak yerine ifade etmeyi öğrenmek önemli.'],
    Jupiter: ['İyimser, cömert ve şanslı bir duruşun var; insanlar sana güvenir.', 'Para ve kaynaklar konusunda şanslısın; bolluk bilincin güçlü.', 'Öğrenme, yazı ve iletişim fırsat kapın; kardeşlerle iyi ilişkiler.', 'Geniş ve sıcak bir yuva; aile ve ev hayatın bereketli.', 'Yaratıcılık, aşk ve çocuklar hayatına neşe ve şans getirir.', 'İş ve sağlık alanında korunuyorsun; çalışma ortamında fırsatlar bulursun.', 'Ortaklıklar ve evlilik şans getirir; cömert partnerler çekersin.', 'Ortak kaynaklar, miras ve yatırımlar yoluyla büyüme; derin psikolojik içgörü.', 'Jüpiter doğal evinde: yolculuk, eğitim ve inanç hayatını genişletir.', 'Kariyerde şans ve itibar; toplumda saygın bir yer edinirsin.', 'Geniş bir arkadaş çevresi ve destekleyici topluluklar; hayallerin gerçekleşmeye açık.', 'Görünmeyen bir koruma; maneviyat ve yardım etmek seni büyütür.'],
    Saturn: ['Ciddi ve sorumlu bir duruşun var; yaşla birlikte özgüvenin artar.', 'Para konusunda temkinli ve çalışkansın; kalıcı güvenliği emekle kurarsın.', 'Düşüncelerin derin ve sistemli; öğrenmek sana disiplin kazandırır.', 'Aile ve yuva konusunda sorumluluklar; iç güvenliğini zamanla inşa edersin.', 'Yaratıcılıkta ve aşkta temkinlisin; zamanla ustalaşırsın.', 'Çalışkan, düzenli ve görev bilinci yüksek birisin; sağlığına disiplinle yaklaş.', 'İlişkilerde ciddiyet ve bağlılık; olgun ya da sorumluluk sahibi partnerler.', 'Ortak kaynaklar ve yakınlık konusunda dersler; korkularla yüzleşmek güç verir.', 'İnançlarını sorgular, sağlam bir dünya görüşü inşa edersin.', 'Kariyerde yavaş ama kalıcı yükseliş; sorumluluk ve otorite senin alanın.', 'Az ama sadık dostlar; uzun vadeli hedefler için sabırla çalışırsın.', 'Görünmeyen korkular ve iç disiplin; yalnızlıkta güç bulmayı öğrenirsin.'],
    Uranus: ['Sıra dışı, özgün ve bağımsız bir kişilik; kalıplara sığmazsın.', 'Gelirde ve değerlerde ani değişimler; yenilikçi kazanç yolları.', 'Özgün düşünce ve ani fikirler; iletişimde şaşırtıcısın.', 'Alışılmadık bir ev ya da aile yapısı; taşınmalar olası.', 'Yaratıcılıkta özgün, aşkta sürprizlere açıksın.', 'Esnek ve sıra dışı çalışma biçimleri; rutin seni sıkar.', 'Özgür ve sıra dışı ilişkiler; ilişkide bağımsızlık şart.', 'Ani dönüşümler ve sezgisel içgörüler.', 'Sıra dışı inançlar, beklenmedik yolculuklar ve özgür bir zihin.', 'Alışılmadık bir kariyer; ani değişimler ve yenilikçi işler.', 'Uranüs doğal evinde: topluluk, teknoloji ve gelecek vizyonu güçlü.', 'Bilinçaltında ani içgörüler ve sezgisel aydınlanmalar.'],
    Neptune: ['Gizemli ve büyüleyici bir havan var; insanlar sana kendi hayallerini yansıtabilir.', 'Parayla ilişkin idealist; sınırlar ve bütçe konusunda dikkat.', 'Şiirsel ve sezgisel bir dil; hayal gücü yüksek bir zihin.', 'Yuva bir sığınak ve rüya alanı; aile içinde belirsizlikler olabilir.', 'Sanatsal yetenek ve romantik idealizm; aşkta büyülenmeye açıksın.', 'Şifa, hizmet ve şefkatli işler; sağlıkta hassasiyet.', 'İlişkilerde idealizm; partnerini gerçekçi görmek önemli.', 'Derin sezgi ve ruhsal dönüşüm; ortak paylaşımlarda netlik gerekli.', 'Maneviyat, felsefe ve uzak ülkelere ilgi.', 'Sanatsal ya da şifacı bir kariyer; kamusal imajın belirsiz olabilir.', 'İdealist arkadaşlıklar ve ortak hayaller.', 'Neptün doğal evinde: derin bir iç dünya, sezgi ve maneviyat.'],
    Pluto: ['Güçlü ve yoğun bir varlığın var; hayatın boyunca kendini yeniden yaratırsın.', 'Kaynaklar ve değerlerde köklü dönüşümler; maddi güç arayışı.', 'Derin ve ikna edici bir zihin; sözlerin etkili.', 'Aile ve kökler alanında derin dönüşümler.', 'Yaratıcılıkta ve aşkta yoğunluk ve tutku.', 'Çalışma ve sağlıkta dönüşüm; iyileştirme gücü.', 'İlişkilerde yoğunluk ve güç dinamikleri; dönüştürücü bağlar.', 'Plüton doğal evinde: derinlik, kriz yönetimi ve yenilenme gücü.', 'İnançlarda köklü dönüşümler; hakikat arayışı.', 'Kariyerde güç ve etki; yeniden yapılanmalar.', 'Topluluklarda dönüştürücü bir rol.', 'Bilinçaltında derin güçler; içsel dönüşüm.']
  };
  const ASC = [
    'Dünyaya cesur, enerjik ve doğrudan bir yüzle açılırsın; ilk izlenimin dinamik ve kararlıdır. Yeni bir ortama girer girmez harekete geçer, inisiyatif alırsın. Hayatı bir yarış gibi karşılama eğilimini sabırla dengelemek seni güçlendirir.',
    'Sakin, güven veren ve zarif bir ilk izlenim bırakırsın; insanlar yanında huzur bulur. Acele etmez, ortamı önce duyularınla tartarsın. Değişime direnç gölge yanındır; esneklik yeni kapılar açar.',
    'Canlı, meraklı ve konuşkan bir yüzün var; ilk izlenimin genç ve esprili. Yeni insanlarla hemen bağlantı kurar, bilgi alışverişine girersin. Dağınıklık yerine odak seçmek gücünü artırır.',
    'Yumuşak, şefkatli ve koruyucu bir ilk izlenim bırakırsın; insanlar sana kolayca açılır. Yeni ortamlarda önce güven arar, sonra açılırsın. Kabuğuna çekilmek yerine duygularını paylaşmak seni özgürleştirir.',
    'Sıcak, karizmatik ve kendinden emin bir duruşun var; girdiğin ortamı aydınlatırsın. İnsanlar seni fark eder ve senden liderlik bekler. Gururunu yumuşatıp kalbinle yönettiğinde parlarsın.',
    'Düzenli, özenli ve alçakgönüllü bir ilk izlenim; güvenilir ve yetkin görünürsün. Ortamı gözlemler, nerede faydalı olabileceğini hemen fark edersin. Kendine karşı eleştirelliği yumuşatmak hayatını hafifletir.',
    'Zarif, nazik ve uyumlu bir yüzün var; insanlar seni sevimli ve dengeli bulur. Yeni ortamlarda köprü kurar, uyumu gözetirsin. Başkalarını memnun etmek için kendinden vazgeçmemeyi öğrenmek önemli.',
    'Gizemli, yoğun ve manyetik bir ilk izlenim; bakışların derindir. Yeni insanları önce sessizce tartar, güvenince bağlanırsın. Kontrol isteğini bırakıp kırılganlığa izin vermek seni dönüştürür.',
    'Neşeli, açık ve maceracı bir duruşun var; iyimserliğin bulaşıcıdır. Yeni ortamlarda hemen keşfe çıkar, özgürce hareket edersin. Sözlerinde ve vaatlerinde ölçülü olmak güvenilirliğini artırır.',
    'Ciddi, olgun ve güvenilir bir ilk izlenim; yaşından büyük görünebilirsin. Ortamlara temkinli girer, sorumluluk almaya hazır durursun. Zamanla yumuşar ve gençleşirsin; kendine eğlenme izni vermek iyi gelir.',
    'Özgün, arkadaş canlısı ve biraz mesafeli bir yüzün var; farklılığın dikkat çeker. Yeni ortamlarda gruplara kolayca katılır, fikirlerle bağ kurarsın. Duygusal yakınlığa alan açmak ilişkilerini derinleştirir.',
    'Yumuşak, rüya gibi ve şefkatli bir ilk izlenim; insanlar sana kolayca güvenir. Ortamın duygusal havasını hemen sezersin. Sınırlarını korumak ve gerçeklikle bağını sağlam tutmak seni güçlendirir.'
  ];
  const MC = [
    'Kariyerinde öncü, girişimci ve bağımsız olmak istersin; liderlik ve rekabet içeren alanlar sana göre. Kendi işini kurmak ya da bir şeyi ilk yapan olmak itibarını belirler.',
    'Kalıcı, somut ve değer üreten bir kariyer ararsın; finans, sanat, tasarım ya da doğayla ilgili alanlar uygun. Sabırla inşa ettiğin itibarın sağlam olur.',
    'İletişim, yazı, medya ve eğitim kariyerinde öne çıkar; çok yönlülüğün en büyük sermayen. Birden fazla alanda tanınabilirsin.',
    'Bakım, besleme ve koruma içeren işler sana uygun: sağlık, eğitim, gıda ya da emlak. İş yerinde aile sıcaklığı yaratırsın.',
    'Sahnede, liderlikte ya da yaratıcı bir alanda parlamak istersin; görünür olmak kariyerinin özü. Cömert ve ilham veren bir lider olarak tanınırsın.',
    'Ustalık, analiz ve hizmet gerektiren alanlarda başarılısın: sağlık, araştırma, editörlük ya da teknik işler. Titizliğin itibarındır.',
    'Diplomasi, hukuk, sanat ya da tasarım kariyerinde öne çıkar; ortaklıklarla büyürsün. Adil ve zarif duruşunla tanınırsın.',
    'Derinlik ve dönüşüm içeren alanlar sana göre: psikoloji, araştırma, finans ya da kriz yönetimi. Güç ve etki sahibi bir konuma yükselebilirsin.',
    'Eğitim, yayıncılık, hukuk, turizm ya da uluslararası işler kariyerinde öne çıkar. Bilgeliğin ve vizyonunla tanınırsın.',
    'Yönetim, kurumsal yapı ve otorite kariyerinin doğal alanı; hedefe adım adım tırmanırsın. Saygın ve güvenilir bir itibar kurarsın.',
    'Teknoloji, bilim, toplumsal projeler ya da yenilik içeren işler; sıra dışı bir kariyer yolu sana uygun. Vizyoner fikirlerinle tanınırsın.',
    'Sanat, müzik, şifa, terapi ya da maneviyat içeren alanlarda parlarsın. Şefkatin ve hayal gücünle tanınırsın.'
  ];
  window.AY_NATAL = { SIGN, HOUSE, ASC, MC };

  function enhance() {
    if (typeof state === 'undefined' || state.view !== 'natal' || !mystic.chart) return;
    const inner = document.querySelector('#content .content-inner');
    const box = inner?.querySelector('.interpretations');
    if (!box || box.dataset.rich) return;
    const c = mystic.chart, unknown = !!c.profile?.unknownTime;
    let cs = null;
    try { cs = window.AyAstroEngine.cuspsFor(c, state.settings.house_system || 'whole'); } catch (_) { try { cs = window.AyAstroEngine.cuspsFor(c, 'whole'); } catch (__) {} }
    const house = lon => cs ? window.AyAstroEngine.houseIn(lon, cs) : (signIndex(lon) - c.first + 12) % 12 + 1;
    box.dataset.rich = '1';
    box.innerHTML = c.points.slice(0, 10).map((p, i) => {
      const list = signsOf(p), h = house(p.lon), st = SIGN[p.key]?.[list[0]], ht = HOUSE[p.key]?.[h - 1];
      if (!st) return '';
      const gen = ['Uranus', 'Neptune', 'Pluto'].includes(p.key);
      return `<details${i < 3 ? ' open' : ''}><summary>${p.symbol}︎ ${e(p.name)} · ${e(posText(p))}${unknown ? '' : ` · ${h}. ev`}</summary>
${list.map(si => `<p><b>${list.length > 1 ? `${e(p.name)} ${SIGN_IF[si]}` : `${e(signs[si][0])} burcunda`}${gen ? ' (kuşak etkisi)' : ''}:</b> ${e(SIGN[p.key][si])}</p>`).join('')}
${unknown || !ht ? '' : `<p><b>${h}. evde · ${e(houseTopics[h - 1].toLocaleLowerCase('tr-TR'))}:</b> ${e(ht)}</p>`}
<p class="hint">${e(p.name)} haritada ${e(p.domain)} alanını anlatır.</p></details>`;
    }).join('') + (unknown ? '<p class="hint">Doğum ' + (c.noPlace ? 'yerin eksik olduğu' : 'saatin bilinmediği') + ' için ev yorumları gösterilmiyor.</p>' : '');
    if (!unknown && !inner.querySelector('.nt-angles')) {
      const a = signIndex(c.asc), m = signIndex(c.mc);
      box.closest('.card')?.insertAdjacentHTML('beforebegin', `<div class="card pad nt-angles"><h2 class="card-title">↗ Yükselen ve tepe noktası</h2><div class="two-col"><div><h3 class="ap-sub">Yükselen · ${signs[a][1]}︎ ${e(signs[a][0])}</h3><p>${e(ASC[a])}</p></div><div><h3 class="ap-sub">MC · ${signs[m][1]}︎ ${e(signs[m][0])}</h3><p>${e(MC[m])}</p></div></div><p class="hint">Yükselen, dünyaya açıldığın kapı ve ilk izlenimin; MC (tepe noktası) kariyer yönün ve toplum önündeki duruşundur. İkisi de doğum saatine çok duyarlıdır.</p></div>`);
    }
  }
  if (typeof render === 'function') { const base = render; render = function () { const out = base.apply(this, arguments); enhance(); return out; }; }
})();
