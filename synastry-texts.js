/*
 * Ay Atlası — sinastri yorum matrisi (ChatGPT listesi I26).
 * İki kişinin gezegenleri arasındaki açılar için çifte özel yorum: 23 kişisel gezegen çifti
 * (Güneş–Ay, Venüs–Mars, Ay–Satürn…) × 3 açı türü (kavuşum / uyumlu / gergin) ve
 * Uranüs, Neptün, Plüton'un kişisel gezegenlerle bağları. İlişkilerim sayfasındaki
 * "En belirgin bağlar" listesinde her açının altına eklenir. Metinler özgündür.
 */
(() => {
  const SYN = {
    'Sun|Sun': ['Benzer bir öz ve yaşam enerjisi taşıyorsunuz; birbirinizi kolayca tanırsınız ama ikiniz aynı anda sahne istediğinizde rekabet doğabilir.', 'Kimlikleriniz birbirini destekliyor; birbirinizin hedeflerine doğal bir saygı duyarsınız.', 'Farklı yaşam yönleri ve iradeler; birbirinizin bakış açısına alan açtığınızda bu fark sizi güçlendirir.'],
    'Moon|Sun': ['Klasik bir uyum işareti: birinin özü diğerinin duygusal ihtiyacıyla buluşuyor; birlikteyken "tamam" hissi güçlü.', 'Biri yön verirken diğeri besliyor; ilişkide doğal bir denge ve sıcaklık var.', 'Birinin istekleri diğerinin duygusal ihtiyaçlarıyla çatışabilir; ihtiyaçları açıkça konuşmak köprü kurar.'],
    'Mercury|Sun': ['Fikirler ve kimlik iç içe; biri konuşurken diğeri kendini anlaşılmış hisseder.', 'Sohbetleriniz akıcı; birbirinizin fikirlerini ciddiye alırsınız.', 'Birinin söyledikleri diğerinin gururuna dokunabilir; eleştiriyi nazikçe dile getirin.'],
    'Sun|Venus': ['Sevgi ve hayranlık bağı: biri diğerini olduğu gibi beğenir, ilişkide sıcak bir çekim var.', 'Birbirinize karşı doğal bir sevgi ve nezaket var; birlikte keyifli vakit geçirmek kolay.', 'Beklentiler ve değerler farklılaşabilir; sevginin nasıl gösterildiğini konuşmak iyi gelir.'],
    'Mars|Sun': ['Güçlü bir enerji ve harekete geçirme bağı; birlikte cesur işler yapabilirsiniz ama rekabete dikkat.', 'Birbirinizi motive edersiniz; ortak hedeflerde güçlü bir takım olursunuz.', 'İradeler çarpışabilir; öfkeyi ortak bir işe yönlendirmek sürtüşmeyi enerjiye çevirir.'],
    'Jupiter|Sun': ['Biri diğerinin ufkunu genişletir; birlikteyken iyimserlik ve cömertlik artar.', 'Birbirinize şans ve güven getirirsiniz; büyümeyi destekleyen bir bağ.', 'Abartılı beklentiler ya da vaatler olabilir; ölçülü olmak ilişkiyi korur.'],
    'Saturn|Sun': ['Ciddi ve kalıcı bir bağ; biri diğerine yapı ve sorumluluk getirir, bazen bu ağır da gelebilir.', 'Güven ve süreklilik bağı; zamanla güçlenen, sadık bir ilişki.', 'Biri diğerini kısıtlanmış ya da eleştirilmiş hissettirebilir; takdiri dile getirmek dengeyi kurar.'],
    'Moon|Moon': ['Duygusal dünyalarınız aynı ritimde; birbirinizi söylemeden anlarsınız.', 'Duygusal ihtiyaçlarınız birbirini tamamlıyor; birlikte huzur bulmak kolay.', 'Duygusal tepkileriniz ve ihtiyaçlarınız farklı; birbirinizin ruh haline sabır göstermek gerekir.'],
    'Mercury|Moon': ['Duygular ve sözler buluşuyor; birbirinize içinizi dökmek kolay.', 'Biri duygularını anlatırken diğeri dinlemeyi bilir; şefkatli bir iletişim.', 'Biri mantıkla, diğeri duyguyla konuşur; yanlış anlaşılmaları sabırla çözün.'],
    'Moon|Venus': ['Şefkat ve sevgi bağı; birlikteyken kendinizi değerli ve güvende hissedersiniz.', 'Yumuşak, sıcak ve uyumlu bir duygusal bağ; romantik ve ailevi ilişkiler için çok güzel.', 'Sevgi ihtiyaçları ve beklentiler farklılaşabilir; küçük jestlerle birbirinizi besleyin.'],
    'Mars|Moon': ['Tutku ve duygu iç içe; güçlü bir çekim ama duygusal patlamalara da açık.', 'Biri harekete geçirir, diğeri duygusal destek verir; canlı ve koruyucu bir bağ.', 'Birinin doğrudanlığı diğerinin duygularını incitebilir; ses tonunuza dikkat edin.'],
    'Jupiter|Moon': ['Duygusal cömertlik ve sıcaklık; birlikteyken içiniz genişler.', 'Birbirinize duygusal güven ve iyimserlik verirsiniz; destekleyici bir bağ.', 'Duygusal beklentiler büyüyebilir; gerçekçi olmak hayal kırıklığını önler.'],
    'Moon|Saturn': ['Kalıcı ama ciddi bir duygusal bağ; biri diğerine güven verir, bazen mesafeli de hissedilebilir.', 'Duygusal istikrar ve sadakat; zamanla derinleşen bir güven.', 'Biri duygusal olarak soğuk ya da kısıtlayıcı algılanabilir; sıcaklığı bilinçli göstermek önemli.'],
    'Mercury|Mercury': ['Aynı dili konuşuyorsunuz; düşünce tarzlarınız çok benzer.', 'Fikir alışverişi akıcı ve keyifli; birlikte öğrenmek kolay.', 'Düşünme ve konuşma tarzlarınız farklı; tartışmalar öğretici ama sabır ister.'],
    'Mercury|Venus': ['Tatlı sözler ve zarif sohbetler; birbirinize iltifat etmek kolay.', 'Nazik ve uyumlu bir iletişim; sanat, müzik ve güzellik üzerine konuşmalar keyifli.', 'Biri fazla mantıklı, diğeri fazla hassas gelebilir; sözlerinizi yumuşatın.'],
    'Mars|Mercury': ['Hızlı, keskin ve canlı bir iletişim; tartışmalar heyecan verici ama kırıcı olmayın.', 'Fikirleri hızla eyleme dökersiniz; birlikte iş bitiren bir ikili.', 'Sözler kolayca tartışmaya dönüşebilir; konuşmak için sakin bir zaman seçin.'],
    'Venus|Venus': ['Benzer zevkler ve sevgi dili; birlikte keyif aldığınız çok şey var.', 'Sevgi ve estetik anlayışınız uyumlu; ilişkide doğal bir tatlılık var.', 'Sevgiyi gösterme ve değer verme biçimleriniz farklı; birbirinizin diline merakla yaklaşın.'],
    'Mars|Venus': ['Güçlü bir romantik ve fiziksel çekim; klasik "kıvılcım" işareti.', 'Çekim ve şefkat dengede; tutku ile sevgi birbirini besliyor.', 'Yoğun çekim ama gerilim de var; arzu ve ihtiyaçları açıkça konuşmak bağı güçlendirir.'],
    'Jupiter|Venus': ['Cömert ve neşeli bir sevgi; birlikte hayatın tadını çıkarırsınız.', 'Birbirinize sevgi ve bolluk getirirsiniz; şanslı ve keyifli bir bağ.', 'Keyifte ve harcamada aşırılık olabilir; birlikte ölçüyü bulun.'],
    'Saturn|Venus': ['Sadakat ve bağlılık bağı; ilişki zamanla ciddileşir ve kalıcılaşır.', 'Sevgi sağlam temellere oturuyor; güvenilir ve uzun soluklu bir bağ.', 'Biri sevgisini göstermekte zorlanabilir ya da diğeri kendini değersiz hissedebilir; takdiri sık dile getirin.'],
    'Mars|Mars': ['Aynı enerji ve tempo; birlikte çok iş çıkarırsınız ama rekabet de doğabilir.', 'Enerjileriniz uyumlu; spor, macera ve ortak projeler için harika bir ikili.', 'Öfke ve inat çatışabilir; mücadeleyi birbirinize değil ortak hedefe yöneltin.'],
    'Mars|Saturn': ['Biri hızlanırken diğeri frene basar; birlikte disiplinli ve kalıcı işler yapabilirsiniz.', 'Enerji ve sabır dengede; uzun vadeli hedefler için güçlü bir ortaklık.', 'Engellenmişlik ve gerginlik hissi olabilir; tempo farkınızı konuşun.'],
    'Jupiter|Mars': ['Cesaret ve iyimserlik birleşiyor; birlikte büyük adımlar atarsınız.', 'Birbirinizi cesaretlendirirsiniz; macera ve büyüme dolu bir bağ.', 'Aşırı risk ve acele olabilir; planlı ilerleyin.']
  };
  const OUTER = {
    Uranus: ['İlişkiye beklenmedik bir heyecan ve özgürlük getiriyor; birlikteyken alışkanlıkların dışına çıkarsınız.', 'Birbirinize yenilik ve ilham verirsiniz; özgür ve canlı bir bağ.', 'İstikrarsızlık ve ani değişimler olabilir; birbirinize alan tanıyın.'],
    Neptune: ['Ruhsal ve romantik bir büyü; birbirinizi idealleştirmeye yatkınsınız.', 'Şefkat, sezgi ve ilham akıyor; sanatsal ve ruhsal bir bağ.', 'Yanılsamalar ve belirsizlik olabilir; netlik ve dürüstlük ilişkiyi korur.'],
    Pluto: ['Yoğun ve dönüştürücü bir bağ; birbirinizi derinden etkilersiniz.', 'Birbirinizi güçlendirir, derin bir güven kurarsınız.', 'Güç mücadeleleri ve kıskançlık olabilir; kontrol yerine güveni seçin.']
  };
  const cat = name => name === 'Kavuşum' ? 0 : ['Altmışlık', 'Üçgen'].includes(name) ? 1 : 2;
  window.AySynText = (ka, kb, aspName) => {
    const k = [ka, kb].sort().join('|'), c = cat(aspName);
    if (SYN[k]) return SYN[k][c];
    const outer = [ka, kb].filter(x => OUTER[x]);
    if (outer.length === 1) return OUTER[outer[0]][c];
    return '';
  };
})();
