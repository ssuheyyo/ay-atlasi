# Karar: Kişisel misafir denemesine hazır (mağazaya değil; aşağıdaki 3 adımı iPhone'da dene)

## 10 Aralık akşam devri (16.25 → 22.00): kendi tam turum ↔ ChatGPT (Codex) tam turu, dönüşümlü
- **Başlangıç:** GitHub'daki dal `cb550b9` (push edildi). Kapsam aynı: main yok, canlı yok, Supabase yok, yeni özellik yok.
- **Tur 1 · ben:** 385/385 geçti.
- **Tur 1 · Codex (astroloji hesapları, 10 bulgu, hepsi doğrulandı ve kapandı):**
  1. Yükselen ve MC sabit J2000 eğikliğiyle hesaplanıyordu. 08.01.1930 15.26 İstanbul doğumu "İkizler 29°59′" çıkıyordu, doğrusu Yengeç 0°00′. Bu, Tam Burç evlerinin hepsini kaydırıyordu. Artık doğum anının gerçek eğikliği kullanılıyor; Placidus da aynı değeri kullanıyor.
  2. Zaman Atlası, duraklayan gezegenin orba birkaç saatliğine değip dönmesini atlıyordu (Merkür 9 Şub 2027 16.32–00.39). Artık listede.
  3. Saatsiz kişinin kompozit Ay'ı bir olası burcu atlıyordu ("Yengeç ya da Kova"; Aslan da olası).
  4. Ay boşluk kartı, son açı 36 saatten eskiyse hiç görünmüyordu (12 Ara 11.00).
  5. Bir saat içinde kesinleşen açı "ayrılan" yazıyordu.
  6. Saatsiz haritada "Sana özel" rapor, doğum saatine bağlı bir Ay açısını kesinmiş gibi yazıyordu.
  7. Saatsiz haritada Neden paneli öğle tahmini (±0°30′) veriyordu; gerçek gün aralığı daha genişti.
  8. Eski Jüpiter dönüşleri gizlenince sıra numarası 1'den başlıyordu.
  9. Sideral burç tarihleri geçiş gününü bir gün kaydırabiliyordu (Yengeç 16 Temmuz).
  10. Gökyüzü'ndeki gezegen hızları iki katı yazılıyordu (48 saatlik fark).
- **Tur 2 · ben:** tam tur 4 testi düşürdü. İkisi gerçek eğiklik düzeltmesinin beklenen yan etkisiydi: testler eski tutarsızlığın ürettiği sınır durumlarına dayanıyordu (kutup Placidus, ekvatorda MC teması). Test kurguları aynı senaryoyu yeni doğru hesapla üretecek şekilde ayarlandı.
- **Bağımsız sağlama:**
  - 500 rastgele tarih ve enlemde yükselen tam doğu ufkunda, MC tam meridyende (hata 10⁻¹³°).
  - 400 rastgele Placidus haritasında ev başlangıçları tanımına uyuyor (hata 10⁻⁷°).
- **Tur 2 · Codex (düzeltmelerin incelemesi ve veri güvenliği):** 6 düzeltmeyi "doğru ve tamam", 4'ünü "kısmi" buldu; kısmi olanlar tamamlandı. 10 yeni bulgu:
  - **Bozuk kayıt dosyası açılışta eziliyordu** (yüksek). Artık okunamayan kutunun değişmemiş bir kopyası saklanıyor ve kullanıcıya söyleniyor. Misafir ya da hesap silinince kopya da siliniyor.
  - **Form açıkken başka cihazda silinen kişi aynı kimlikle geri geliyordu.** Artık geri gelmiyor; yazılanlar formda kalıyor.
  - **Bulut yazma sırası:** aynı kayda art arda giden doğrudan yazımlar sıraya kondu, sırası gelen kutudaki güncel hâli gönderiyor. Sunucu tarafında sürüm koruması da gerekir, ama Supabase şeması kapsam dışı; dokunulmadı.
  - **Kurtarılan notlar:** sınır 30 kayıt yerine 1 MB. Bir eşitlemede 31. not sessizce atılıyordu.
  - **Rüya etiketi** sınırlı (yedek boyut sınırını aşan kayıt geri yüklenemiyordu). Misafir silme uyarısına "kaydedilmemiş taslaklar yedeğe girmez" eklendi.
  - **Zaman Atlası 365 gün** taraması, tur 1 düzeltmesinden sonra 8,6 kat hesap yapıyordu. Ucuz bir ön eleme eklendi; hesap sayısı eskisine döndü (~7.500).
  - **Tamamlananlar:** Ay boşluk kartı ileriye de 3 gün taranıyor; kompozit 180° sıçramasında bölünüyor (Oğlak 29°56′); yaklaşan/ayrılan ±1 saniyeyle bulunuyor.
- **Testler:** `puruz.test.js`'e 13 yeni alt test eklendi. Hepsi `cb550b9` kodunda düşüyor, yenisinde geçiyor.
- **Geçti** (`42634b2` kodu, 17 dosya tek tek): 398/398, 0 kaldı.
- **Tur 3 · Codex (2. tur düzeltmelerinin incelemesi + telefon arayüzü):** 5 düzeltme "doğru", 5'i "kısmi" bulundu; kısmi olanlar tamamlandı. 10 yeni bulgu, hepsi kapandı:
  - **Bulut sırası:** silinen ruh hâli bulutta geri gelebiliyordu. Tam eşitleme artık yoldaki tek kayıt yazımlarının bitmesini bekliyor. Test, sahte bulutta yazma ve okuma bekletilerek ChatGPT'nin tarif ettiği sırayla kuruldu: iki eski sürümde düşüyor, yenisinde geçiyor.
  - **Kurtarılan notlar** artık hiç budanmıyor. Yer yetmezse eşitleme silmeyi uygulamadan hata veriyor.
  - **Bozuk misafir kutusu:** Ayarlar açılmıyordu, açılıyor. Saklanan kopya da "misafir verilerini sil" düğmesini gösteriyor. Kopya alınamazsa (yer yok) kutunun üstüne yazılmıyor.
  - **Android Geri:** doğum formu gibi taslağı tutulmayan bir formda değişiklik varken Geri artık soruyor. Test, 30 sayfanın hiçbirinin açılır açılmaz "değişmiş" sayılmadığını da denetliyor.
  - **Tarot:** seçili moda yeniden dokunmak açılımı siliyordu; artık silmiyor.
  - **Kendime Mektup:** saat dilimi değişince bildirim yerel 09.00'a yeniden kuruluyor.
  - **Akademi:** doğru/yanlış sonucu yazıyla da söyleniyor ve ekran okuyucu için odaklanıyor (renk tek ipucu değil).
  - **Yedek:** eski sürümün çok uzun rüya etiketi yedekten alınırken kısaltılıyor; rüya geri geliyor.
  - **Burç yorumları "Bu ay":** yalnız bu takvim ayının olayları (10 Aralık'ta 7 Ocak görünmüyor).
  - **Saatsiz hesap:** gezegen doğum gününde duraklayıp komşu burca değip dönerse o burç artık olasılıklara giriyor (ortak gün hesabında). Kompozit "Balık ya da Koç".
- **Ayrıca (benim taramam):** hatırlatıcı bildirimindeki saat eki okunuşa göre ("08:00'de", "03:00'te"; eskiden hep "'da").
- **Testler:** puruz'a 4, hesap'a 2 yeni test eklendi; hepsi `42634b2` kodunda düşüyor.
- **Geçti** (17 dosya tek tek): 404/404, 0 kaldı.
- **Kapsam dışı kalan:** iki cihazın aynı kayda neredeyse aynı anda yazdığı durumda kesin koruma için sunucunun eski sürümü reddetmesi gerekir (Supabase şeması). Dokunulmadı; tek cihaz içindeki sıra düzeltildi.
- **Tur 4 · Codex (3. tur incelemesi + metinler, gök/ay/olay ekranları, paylaşım, gizlilik sayfaları):** 3. turun düzeltmelerinden 6'sı "doğru", 4'ü "kısmi" bulundu; kısmi olanlar tamamlandı. Yüksek önemde bulgu yok. 10 bulgunun hepsi kapandı:
  - **Bozuk misafir kutusu, yer doluyken** de "misafir verilerini sil" düğmesini gösteriyor.
  - **Yardım metni** "yedek yüklemek mevcut kayıtları silmez" diyordu; yedekteki daha yeni silmeler uygulandığı için cümle düzeltildi.
  - **Gizlilik ve Ayarlar metni:** hatırlatma tercihi ve saatinin, giriş yapınca hesapla eşitlendiği yazıldı (eskiden "hiçbir sunucuya bilgi gönderilmez" diyordu).
  - **Yedek yükleyince** gök olayı, Ay Defteri ve günlük hatırlatma bildirimleri yeniden kuruluyor (Android).
  - **Takımyıldızım:** geçmiş döngünün Ay Defteri yıldızı artık kendi döngüsünü ve evresini açıyor.
  - **Geri uyarısı:** boş ya da düzenlenen Kişi formu artık uyarmıyor; başlangıç, alanın ekrana geldiği andaki değer.
  - **Burç yorumları "Bu ay"** ay başından başlıyor (10 Aralık'ta 9 Aralık Yeni Ay'ı da var).
  - **Saatsiz hesap:** günün ilk ve son saatine düşen duraklama da yakalanıyor (Dakka 29.06.2026, kompozit Merkür "Başak ya da Terazi").
  - **Hatırlatma saati** temizlenirse 09:00 kullanılıyor; mesaj artık saatsiz çıkmıyor.
  - **Metin:** "Düşüncelerin aile ve geçmişle bağlı" → "aileye ve geçmişe bağlı".
- **Testler:** puruz'a 4 yeni test eklendi; hepsi `2e98cfe` kodunda düşüyor.
- **Geçti** (17 dosya tek tek): 408/408, 0 kaldı.
- **Doğrulanmadı:** yedekten sonra bildirimlerin yeniden kurulması yalnız Android'de çalışır, tarayıcıda denenemedi.
- **Tur 5 · ChatGPT (Codex) bitiremedi:** 19.23'te "Your workspace is out of credits" hatasıyla durdu. 19.30'daki kısa denemede de aynı hata geldi. Bu bir ödeme engeli; kredi eklemek kapsam dışı olduğu için o turu atlayıp kendi bağımsız denetim turlarıma geçtim.
  - **Codex'in yarım kalan notundan:** İlişkilerim'de şehir aranınca form yeniden çiziliyordu ve yazılan ad, Geri uyarısının yeni başlangıcı oluyordu (4. turdaki değişikliğimin gerilemesi). Başlangıç artık öğeye değil, form ve alan adına bağlı. Form ekrandan kalkınca sıfırlanıyor.
  - **Kendi taramam · arama:** Ay Defteri kayıtları JSON metni olarak aranıyordu. "tohum", "engel" gibi soru anahtarları yazılan metinde geçmese de her kaydı buluyordu. Artık yalnız yazılan metin aranıyor.
  - **Kendi taramam · geniş tarama** (testlere eklenmedi): 8 zor zaman × 3 veri durumu, bütün sayfalar ve sekmeleri. Zamanlar: Londra ve Berlin yaz saati geçişleri, Kiritimati yılbaşı 23.59, 29 Şubat 2028, kutup günü ve gecesi, New York saat geri alınışı, Katmandu +5.45. Veri durumları: boş, dolu, saatsiz + yıldızlı zodyak + tam burç evleri. Hiç hata, "NaN", "undefined", "Invalid Date" ya da "null" çıkmadı.
  - **Kendi taramam · erişilebilirlik:** üç veri durumunda bütün sayfalar ve sekmeler; adsız ya da yalnız simgeli düğme, etiketsiz alan, yinelenen kimlik, alt yazısız görsel aranıyor. Sıfır bulgu. Taramanın gerçekten yakaladığı, sayfaya kasıtlı konan iki sorunla denendi.
  - **Testler:** puruz'a 2 yeni test eklendi; ikisi de `c5fa288` kodunda düşüyor. **Geçti:** 410/410.
- **Tur 6 · kendi taramam** (Codex kredisi 19.55 ve 20.30'da hâlâ yok):
  - **Rastgele tıklama testi:** 3 veri durumu, her sayfada 20 rastgele düğme (silme, indirme, paylaşma ve hesap düğmeleri hariç). Yakalanmamış hata ya da bozuk yazı yok.
  - **Türkçe ek taraması:** değişkenden sonra sabit yazılmış ek ("…'da") yok.
  - **Hız (ilk açılış, bu bilgisayarda):**
    - Ay takvimi 1022 ms → 226 ms. Neden: boşluk süresi (VOC) için Ay açıları 144 saatlik pencerede her açı türü için konumları yeniden hesaplıyordu; pencereyi 1. turda ben büyütmüştüm. Konumlar artık ızgarada her gövde için bir kez hesaplanıyor, kök arama 24 adımda bitiyor (~0,4 ms hassasiyet). Eski ve yeni hesap 40 rastgele zamanda karşılaştırıldı: 328 açı, sayı ve tür farkı yok, en büyük zaman farkı 1 ms.
    - Gökyüzü 516 ms → 342 ms. "Yaklaşan açılar" ikiye bölmesi her adımda başlangıç değerini yeniden hesaplamıyor; adımlar aynı.
    - Gök olayları ilk açılışta ~500 ms, günde bir önbelleğe alınıyor. Algoritma değişikliği gerektirdiği için dokunulmadı.
  - **Geçti:** 410/410.
- **Tur 7 · kendi taramam:**
  - **Çift kayıt (gerçek hata):** Kaydet'e hızlı çift dokunuşta rüya, Kendime Mektup ve kişi ikişer kez kaydediliyordu. Artık kayıt sürerken ikinci gönderim yok sayılıyor. Ay Defteri, doğum haritası ve günün kartı sabit kimlikle kaydedildiği için zaten etkilenmiyordu; tarot kaydı düğmeyi hemen kapatıyordu. Test eklendi; `5d92265` kodunda düşüyor.
  - **İçerik bütünlüğü:** 78 kartın hepsinde anlam, öz, soru ve en az 3 anahtar kelime var. 10 gezegen × 12 burç ve × 12 ev ile 12 yükselen ve 12 MC yorumu tam. Boş, "undefined" içeren ya da noktalaması bozuk metin yok. Yinelenen uzun cümleler yalnız ilişki tablosunda ve kasıtlı (4. ve 8. burç uzaklığı aynı açı).
  - **Dar ekran (320 px):** iki veri durumunda hiçbir sayfa ya da sekme yana taşmıyor.
  - **Geçti:** 411/411.
- **Tur 8 · kendi taramam:** kimliksiz kayıt oluşturan bütün `save(...)` çağrıları tek tek gözden geçirildi. Bir tane daha bulundu: ilk doğum haritası kaydında çift dokunuş iki ayrı doğum kaydı açıyordu. Aynı koruma eklendi ve 7. turun testine dahil edildi. **Geçti:** 411/411.

### Akşam devrinin özeti (16.25 → 22.00)
- **Turlar:** 4 Codex denetim turu (1–4; 5. tur kredi bitince yarıda kaldı) ve 4 kendi tur (5–8).
- **Düzeltmeler:** 40 Codex bulgusu ve kendi turlarımdan 6 bulgu; ayrıca Ay takvimini yavaşlatan kendi gerilemem giderildi.
- **Testler:** her bulgu için test yazıldı; sayı 385'ten 411'e çıktı. Bunlara ek olarak geniş, erişilebilirlik, rastgele tıklama, içerik, dar ekran ve hız taramaları yapıldı (bunlar test dosyalarına eklenmedi).
- **Commit'ler:** `42634b2` … `f5ab72f` akşam push edildi. `5d92265`, `9124127` ve bu son commit yerelde duruyor; GitHub Desktop ile push etmen gerekiyor.
- **Engelleyen:** Codex (ChatGPT) çalışma alanının kredisi 19.23'te bitti ("Your workspace is out of credits"); 20.55'teki son denemede de aynı hata geldi. Kredi eklemek kapsam dışı.
- **Cihaz erişimi olmadığı için doğrulanmadı:** iPhone ve Android'de gerçek çalışma; VoiceOver ve TalkBack; gerçek Supabase eşitlemesi; yedekten sonra bildirimlerin yeniden kurulması (yalnız Android'de çalışır); sunucu tarafında eski sürüm yazımının reddi (Supabase şeması, kapsam dışı).

## 9 Aralık akşam turu: kullanıcının Codex web denetiminin iki bulgusu (commit `6dbc3f4`)
- **Denetim:** aday `aaceaf4` üzerinde 30 senaryonun 28'i geçti. 22 ekran üç genişlikte açıldı; Günün Kartı ve Türkçe not kapat-aç sonrası korundu, aynı yedek iki kez yüklenince çoğalmadı. Açık kalan iki hata vardı:
- **1. Saat bilinmezken Venüs kesin derece ve sapma gösteriyordu.** Saat bilinmeyince gezegen gün boyu kayar (Venüs ~1,2°, Güneş ~1°, Merkür 2°'ye dek); öğlen konumunu dakikasıyla yazmak sahte kesinlikti.
  - Konumlar (Yerleşimler, büyük üçlü, hesaplayıcı, doğum çarkı, kompozit): artık o gün alabileceği dereceler, ör. "Koç 0–1°". Hesaplayıcıda "dakikası saate bağlı" notu var.
  - Açı sapmaları (Gökyüzü transitleri, Zaman yolculuğu, Mektup, İki harita, İlişkilerim ve açı tablosu, Orta noktalar): artık "0.0–1.2°" gibi aralık. Transit ve orta nokta listesine yalnız günün her saatinde geçerli açılar giriyor. Bu, doğum haritasındaki açılarla aynı kural.
  - Ek noktalar (Ay düğümleri, Lilith): o gün burç değiştirdiyse iki olasılık, değiştirmediyse derece aralığı.
  - Eski kayıtlı mektuplarda aralık bilgisi yoksa sayısal sapma gizleniyor; yeni alan (`orbTo`) kayıt doğrulamasına eklendi.
- **2. 12 aylık gök takvimi son gündeki gezegen geçişini atlayabiliyordu.** Jüpiter, Satürn, Uranüs, Neptün ve Plüton 6 günlük adımla taranıyor, tarama 372 günle sınırlıydı. Bu yüzden listenin son ~1 günü taranmıyordu (ör. 13 Nisan 2028 Satürn geçişi, 13 Mayıs 2028 Jüpiter ileri dönüşü). Tarama artık her gezegende listenin sonuna dek sürüyor. Codex sekiz olay türünden 46 örneği aralığın iki ucunda denedi: atlanan ya da iki kez listelenen olay yok.
- **Codex salt okur kontrolü iki tur:**
  - 1. tur 4 ek bulgu getirdi: transit filtresi, aynı burçtaki gezegenin derecesi, kavuşum geçişi, eski mektup. Dördü de kapandı.
  - 2. tur 3 ek bulgu getirdi: orta noktanın kayan noktada 180° dönmesi, kompozitte burç-derece çelişkisi, Lilith'in gün içinde burç değiştirmesi. Üçü de kapandı.
- **Testler:** puruz testine eklendi:
  - (Codex denetimi) gök takvimi son gün,
  - saatsiz Venüs (hesaplayıcı, yerleşimler, gökyüzü, Zaman yolculuğu, iki harita, mektup),
  - Lilith ve orta nokta.

  Üçü de `aaceaf4` kodunda düşüyor, yenisinde geçiyor.
- **Geçti** (`6dbc3f4` kodunda, 17 test dosyası tek tek, Chromium ile): 385/385, 0 kaldı. Sürüm numaraları testten sonra artırıldı (yalnız `?v=`). Saatsiz sonda 4 doğum gününde 22 ekranın hepsini taradı: hızlı gezegenlerde dakikalı kesin derece kalmadı. Kalan tek değerler yavaş noktaların orta noktaları; gün boyu 1′'den az değişiyorlar.
- **Kaldı:** yok.
- **Cihaz erişimi olmadığı için doğrulanmadı:** gerçek iPhone ve Android, VoiceOver ve TalkBack, gerçek eşitleme.

## 9 Aralık öğle turu: bağımsız denetimin iki açık sorunu (`c0fa710` + `7df169c`; denetime gidecek ve test edilen tam commit: `7df169c`)
- **Başlangıç:** GitHub'daki dal `75ad7bb` (push sonrası; denetimin baktığı aday `1a13287`'den 46 commit ileride), canlı `main` `4ae1241`. Yeni özellik yok.
- **1. Zaman yolculuğu "Anlık" etiketi.** Yenileme bekletilirken (tarih alanı ya da kartın düğmesi odakta, açık pencere, açık menü, gün değişimi bekliyor) ekran yine zorla yenilenmiyor. Ama gösterilen hesap artık o dakikaya ait değilse "Anlık" yerine yerinde **"Son hesaplama"** yazıyor. Aynı satırda hesabın tarihi, saati ve saat dilimi zaten var.
  - Odak kalkınca, pencere kapanınca ya da uygulamaya dönünce "Bugün"e basmadan güncel değerler geliyor: başlık, gökyüzü ve o günün notu birlikte.
  - Elle seçilen gün 12.00'de kalıyor.
  - Sentetik saatle denenen durumlar (canli K31; 20 Mart 23.59 → 21 Mart 00.03, İstanbul):

    | Durum | Beklenen | Görülen |
    |---|---|---|
    | Boşta | 21 Mart · Anlık · 00.03, o günün notu | aynı |
    | Tarih alanı odakta | 20 Mart · Son hesaplama · 23.59 (saat dilimi), odak tarih alanında; odak kalkınca 21 Mart · Anlık, not | aynı |
    | "Neden bu sonuç?" penceresinin Kapat düğmesi odakta | pencere ve odak yerinde, Son hesaplama; Kapat'la 21 Mart · Anlık | aynı |
    | Arka plana gidip dönme | arka planda çizilmez; dönünce 21 Mart · Anlık | aynı |
    | Elle seçilen 5 Ocak | Seçilen gün · 12.00, 10 dk sonra da | aynı |

  - Eski kodda (`75ad7bb`): tarih alanı odaktayken "20 Mart · Anlık · 23:59" kalıyordu (K31 düşüyor).
- **2. İlk açılışta klavye odağı.**
  - **Giriş penceresi:** ortak pencere düzeneğinin dışındaydı. Açılınca odak sayfada (`BODY`) kalıyordu; Tab arkadaki menüye gidebiliyordu.
    - Artık ilk tuştan önce odak "Misafir olarak devam et"te ve halka görünür.
    - Tab ve Shift+Tab pencerenin içinde dönüyor; Enter misafir olarak devam ettiriyor.
  - **Tanıtım turu:** İleri, Geri ve tema seçimi içeriği yeniden yazınca odak düşüyordu. Artık aynı (ya da eşdeğer) düğmede kalıyor; tur bitince odak sayfanın başlığına geçiyor.
  - **Ortak pencere kodu değiştiği için Kart Atlası penceresi de denendi.** Bu gece "eskiden beri var" diye not ettiğim sorun da kapandı: Esc'ten sonra odak `BODY`'ye düşüyordu, artık açan karta dönüyor.
  - Test: canli K32, gerçek tuş olaylarıyla (Chrome DevTools `Input.dispatchKeyEvent`). Eski kodda ilk adımda düşüyor (odak `BODY`).
  - Not: başsız Chrome pencereyi odakta saymıyor; testte odak emülasyonu açıldı, gerçek pencere gibi `:focus` çalışıyor. Görünürlük, çizilen halkanın (outline) kendisiyle ölçüldü.
- **Ek: `c0fa710` üzerine bağımsız Codex kontrolü (salt okur) 4 açık buldu; dördü de `7df169c`'de kapandı.** Test canli K33; dört adımın her biri `c0fa710`'da kendi sebebiyle düşüyor, yeni kodda geçiyor.
  1. "Bugün" düğmesi odaktayken gece yarısında kart baştan çiziliyordu. Artık kart yerinde kalıyor ve "Son hesaplama" yazıyor; odak kalkınca yeni gün geliyor.
  2. Giriş penceresinin üstünde başka bir pencere açılınca (ör. Google hesap seçimi) Tab arkadaki girişe kaçıyordu. Artık en üstteki pencerede kalıyor. Giriş açıkken "/" araması da açılmıyor.
  3. Kısayolla açılan pencere (ör. "/" araması), kapanınca az önce tıklanmış ama pencereyle ilgisi olmayan düğmeye dönebiliyordu. Artık yalnız aynı tıklamanın açtığı pencere o düğmeye dönüyor.
  4. Turda fareyle tıklamada (Safari, tıklanan düğmeye odak vermez) odak `BODY`'ye düşebiliyordu. Artık tıklanan düğme hatırlanıyor; odak turun içinde aynı ya da eşdeğer düğmede kalıyor.
  - Ayrıca: kullanıcı kartta yazı seçmişse etiket değiştirilmiyor (seçili yazı oynamasın), seçim bitince kart zaten yenileniyor (K25b).
- **Son kontrol, İki Yol paylaşımı (K24, genişletildi):**
  - Metinde ve JPG'de (görselin türü `image/jpeg` olarak doğrulandı) özel seçenek adları ve soru yok.
  - Kayıttaki adlar, soru, kart sırası ve ters kart korunuyor.
  - Hem yeni hem önceki kodda geçiyor (bu düzeltme zaten daldaydı).
- **Geçti** (`7df169c` kodunda, 17 test dosyası tek tek, Chromium ile):
  - 382/382 test geçti, 0 kaldı. Sürüm numaraları testten sonra artırıldı; yalnız `?v=` değişti.
  - K31: Zaman yolculuğu, dört durum, sentetik saatle.
  - K32: giriş penceresi, tanıtım turu ve Kart Atlası, gerçek tuşlarla.
  - K33: Codex'in dört bulgusu.
  - K24: İki Yol paylaşım metni, JPG ve kayıt.
  - K25 ve K25b: eski canlı yenileme testleri, yeni etikete göre güncellendi.
  - `c0fa710` kodunda ayrıca misafir turu (8/8) ve genel tarama (0 bulgu) temiz çıktı.
- **Not:** `zaman` Z8 bir önceki tam turda bir kez düştü. Tek başına 2/2 ve dosya olarak 2/2 geçti, son turda da geçti. Aralıklı (zamanlamaya bağlı) bir test sorunu olarak izleniyor.
- **Kaldı:** yok.
- **Cihaz erişimi olmadığı için doğrulanmadı:** gerçek iPhone ve Android, VoiceOver ve TalkBack, telefon uygulamasında klavye, gerçek eşitleme. Tarayıcı benzetimi bunların yerine sayılmadı.

## Sabah için kısa özet (3 dakikalık okuma)
- **Dal:** https://github.com/ssuheyyo/ay-atlasi/tree/claude/ay-atlasi-gece-2026-12-08. `main`'e, canlı siteye ve Supabase'e dokunulmadı.
- **Push:** GitHub'daki dal `1a13287`'de. Sonraki commit'ler yalnız bu bilgisayarda; GitHub Desktop'tan bu dalı push etmen yeterli.
- **Ne değişti (kullanıcının göreceği):**
  - İki Yol paylaşımında soru ve yol adları gizli; metinde ve görselde "A · Işık / B · Gölge".
  - Açık bırakılan ekranlar kendiliğinden güncelleniyor: Zaman Yolculuğu "Anlık", gezegen saati, Ay Takvimi, Ay Defteri, Takımyıldızım (yeni ayda). Yazarken, seçim varken, pencere ya da menü açıkken beklemesi de dahil.
  - Ayarlar'da "Yedeği en son indirdiğin gün" ve misafire nazik yedek hatırlatması.
  - Gece yarısı karttan "Notuma dön"de açılan taslağın kaybolmaması (eskiden beri vardı).
  - Gece yarısından sonra eski paneldeki ruh hâlinin yeni güne yazılmaması; Takvimim'in ay değişiminde seçili ayda kalması; Ay Defteri arşiv tarihinin batı saat dilimlerinde doğru olması (üçü de eskiden beri vardı).
  - Mektup taslağındaki geçmiş tarihin sessizce 3 ay sonraya kaymaması; aramanın kişisel kayıtları yazıldığı gibi bulması; okuma favori filtresinin "Bütün okumaları göster"le kalkması (üçü de eskiden beri vardı).
  - "Doğum saatimi bilmiyorum" kutusunun doğum saatini bozmaması; şehir değişip koordinat eski kalınca kaydın reddedilmesi; burç yorumunun profille güncellenmesi; haritası olmayan kullanıcının eklediği kişiyi düzenleyip silebilmesi (dördü de eskiden beri vardı).
  - "Kendi destemden çektim" ile açılan yeni okumaya önceki okumanın notunun taşınmaması; ilk açılışta "Atla"ya basılınca adın kaydedilmemesi (ikisi de eskiden beri vardı).
  - Telefonda menünün Safari çubuğunun altında kalmaması; yedek bildiriminin dürüst metni.
- **Nasıl doğrulandı:**
  - 17 test dosyası tek tek: 379/379.
  - Genel tarama ve uç durum taraması: 0 bulgu; misafir turu 8/8 (son kodla, 08.45).
  - Eskime sondaları: gece yarısı, yaz saati, yeni ay, dolunay, gündönümü, yılbaşı; 22 ekran.
  - Codex 16 tur salt-okur inceledi; her düzeltmenin testi eski kodda düşüp yenide geçiyor.
- **Doğrulanmadı:** gerçek iPhone, native bildirimler, canlı hesapla eşitleme, Android paylaşım iptali.
- **Bilerek düzeltilmeyen:** son denetimin 3 küçük bulgusu (3o), cihaz ya da hesap gerektiren 3 Codex bulgusu (Android'de saat dilimi değişince mektup bildirimi, hesaba geçişte Sideral tercihi, eşitlenen hatırlatma saati) ve yalnız iki sekmede oluşan 3 uç durum. Ayrıntısı "Doğrulanamayanlar" ve 3k–3o'da.
- **Sıradaki 3 adım:**
  1. Dalı push et. Telefona derleyeceksen proje klasöründe `npx cap sync`; eldeki APK eski.
  2. iPhone'da aşağıdaki 3 adımlık denemeyi yap. Uygunsa `main`'e birleştirme senin kararın.
  3. Zamanlanmış görev "Ay Atlası gece görevi: Claude düşerse devral"ı sil. Bekçi 10.00'da kendiliğinden duruyor.

## Şu anki durum (her turda güncellenir)
- **Son kod commit'i:** `517eda6` (ilk açılış: "Atla" ile ad kaydedilmez). Bu gecenin son kod değişikliği. Rapor commit'leri bunun üstünde.
- **Push bekleyen:** `1a13287` sonrası commit'ler (`08c845d`, `4077815`, `5f6e184`, `613daf3`, `b784088`, `6300be8`, `22de794`, `af73b5c`, `be2dbeb`, `2b6a2ab`, `b5395ae`, `01f2ad2`, `aab7e8e`, `cef6cae`, `266ca8d`, `85f891c`, `517eda6` ve rapor commit'leri) yalnız yerelde. Bu terminalde GitHub kimliği yok; GitHub Desktop'tan bu dalı push etmen yeterli.
- **Push:** dal GitHub'da (8 Ara 21.40 TR'de doğrulandı: uzaktaki dal `1a13287`, `main` hâlâ `4ae1241`; yayın tetiklenmedi). Dal linki: https://github.com/ssuheyyo/ay-atlasi/tree/claude/ay-atlasi-gece-2026-12-08
- **Geçen testler:**
  - 17 test dosyası tek tek çalıştırıldı, hepsi geçti: 379/379 (9 Ara 09.27 TR, `517eda6` üzerinde).
  - Not: puruz 33/33b yeni ay gecesi (9 Ara 00.40, yeni ay 03.52) eski ve yeni kodda birlikte düştü. Neden testin kartında çekiliş anının olmaması: anı olmayan eski kayıtlar kural gereği yeni ay gününde yeni döngüye sayılıyor. Gerçek kartlar anı taşıyor, uygulamada sorun yok; testin kartı gerçek biçime getirildi.
  - Misafir turu 8/8 son kodla (`517eda6`, 09.28). Betik kapanışta geçici tarayıcı klasörünü silerken hata verdi (tarayıcı henüz kapanmamıştı); uygulamayla ilgisi yok.
  - Genel tarama botu 14 kombinasyonda 0 bulgu (son kodla `517eda6`, 09.38).
  - Uç durum taraması 14 kombinasyonda 0 bulgu (`266ca8d`, 07.55; sonraki tek değişiklik `physical.js`'te 1 satır).
  - Yaz saati ve saat dilimi eskime turu (21.45): Berlin ileri alınma gecesinde 7 ekran, New York geri alınma gecesinde 7+3 ekran güncel. Los Angeles gece yarısında 22 ekranın hepsinde gün doğru değişti.
- **Açık kalan iş:** telefon paketleri (`ios/`, `android/`) ve eldeki `AyAtlasi-test.apk` eski web dosyalarını taşıyor.
- **Sıradaki tek adım:** telefona derlemeden önce proje klasöründe `npx cap sync`.

## Başlangıç ve bitiş
- Tarih: 8 Aralık 2026, 16.43 TR (13.43 UTC). Bitiş hedefi: 9 Aralık 10.00 TR.
- Kaynak dal: `main`, başlangıç commit'i `4ae1241`. Uzaktaki main de `4ae1241`: son push alınmış, canlı sitedeki 166 dosya bayt bayt aynı.
- Çalışma dalı: `claude/ay-atlasi-gece-2026-12-08`.
- **Push:** bu makinenin terminalinde GitHub kimlik bilgisi yok (`could not read Username`) ve `gh` kurulu değil. `1a13287`'ye kadarını sen push ettin; sonraki commit'ler yerelde, GitHub Desktop'ta bu dal görünür.
  - `main`'e dokunulmadı; merge, canlı yayın ve Supabase işlemi yok.
- Test komutu: `npm test` (= `node --test --test-concurrency=3 test/`, proje klasörü `~/Masaüstü/ay_atlasi`). Testler proje klasöründe; site deposunda yok.

## Biten işler (beklenen → görülen)

### 1. İki Yol paylaşımı: yol adları da gizli (commit `ffa9536`)
- Beklenen: "Soruyu da paylaş" kapalıyken metinde ve JPG'de ne soru ne de A/B yol adları var. Seçenek açılınca yalnız soru geliyor.
- Önce: soru gizliydi ama yol adları ("Gizli Teklif Zeta · Işık") metne ve görsele giriyordu. Soru açılınca da giriyordu.
- Sonra: metin ve görselde hep "A · Işık / B · Gölge" yazıyor. Soru yalnız seçenekle geliyor. Kart sırası ve ters kart aynı. Kayıttaki adlar ve soru değişmiyor.
- Not: önceki bir GPT turunda paylaşımda adların yazması istenmişti (K2). Senin yeni talimatın geçerli sayıldı ve K2 buna göre güncellendi.
- Testler: kapanis K24 (yeni; eski kodda düşüyor), K2, K3.

### 2. Açık bırakılan ekranlar kendiliğinden güncelleniyor (commit `a2d0135`)
- **Seçilen yol:** "otomatik tazele" (en küçük güvenilir düzeltme). "Son hesaplama" diye yeniden adlandırma yerine ekranın kendisi güncelleniyor.
- **Ekrandaki ana değişiklik:** Zaman Yolculuğu kartı dakika başı yerinde yenileniyor. Elle seçilen gün 12.00'de kalıyor. Güneş formüllerine dokunulmadı.
- **Diğer ekranlar** (aynı ortak düzenek, `today.js`):
  - Ana sayfa yerinde güncelleniyor: Güneş, Ay ve evre metni ile bugün paneli. Günün kartı ve not alanı yeniden çizilmiyor.
  - Gökyüzü: "Şu an" gezegen saati bitince güncelleniyor.
  - Ay Takvimi: Ay yaşı saati, %0,1 aydınlanma ve Ay'ın tam derece geçişi.
  - Anın haritası dakika başı yenileniyor. Ay Defteri sıradaki evrede, transit halkası 5 dakikada bir güncelleniyor.
- **Dokunmama kuralları:** yazı yazılırken, kaydedilmemiş yazı varken, parmak basılıyken, pencere ya da kart açıkken ve metin seçiliyken hiçbir şey yeniden çizilmiyor. Bunlar bitince güncelleniyor.
  - Yeniden çizimde açık bölümler (`<details>`) ve kaydırılan çark/tablo yerinde kalıyor.
  - Saat elle geri alınırsa ekran yeni saate dönüyor.
- **Örnekler:**
  - 20 Mart 2027 23:59 → 21 Mart 00:03, İstanbul. Beklenen "21 Mart · Anlık · 00:03". Önce "20 Mart · Anlık · 23:59"da kalıyordu, şimdi 21 Mart 00:03.
  - 14:00'te açık Gökyüzü. Beklenen gezegen saatinin 14:19'da değişmesi. Önce "Şu an · 13:19–14:19" 16:19'da bile duruyordu, şimdi 14:19–15:20'ye geçiyor ve açık "24 gezegen saati" bölümü açık kalıyor.
  - 2 Nisan elle seçildi, saat 6 dakika ilerledi. Beklenen "Seçilen gün · 12:00"; görülen de bu.
- **Eskime sondası** (saat hızlandırılmış, 22 ekran): gece yarısı turunda önce 3 ekran eskide kalıyordu, şimdi hepsi güncel. Zaman Yolculuğu dakikayı en fazla 5 saniye geç yakalıyor. 11.58 → 12.03 selam turunda 0 eskime.
- **Testler:**
  - Yeni dosya `test/canli.test.js` (K25, K25b). Ikisi de eski kodda düşüyor, yenide geçiyor.
  - Yanındaki akışlar da geçti: K14, K15, K17, K17b, K21 (arka plan çiziminde odak ve yazı korunuyor).

### 3. Codex ikinci göz turu ve düzeltmeler
- Codex salt-okur çalıştı. Kullandığı tek şey açık diff ve uydurma veriydi.
- Bulduğu 7 bulgu ve 1 şüphenin durumu:
  - Düzeltildi: açık "Neden bu sonuç?" penceresi body altında olduğu için yenilemeyi durdurmuyordu.
  - Düzeltildi: metin seçimi ve basılı parmak, yerinde yenilemeleri de bekletiyor.
  - Düzeltildi: saat geri alınınca ekran eski saatte kalıyordu.
  - Düzeltildi: Ay paneli tam derece geçişini (Başak 3° → 4°) 20 dakika geç gösteriyordu.
  - Düzeltildi: anın haritasında büyütülüp kaydırılan çark başa dönüyordu.
  - Düzeltildi: yedek tarihi, işlem sırasında hesaba geçilirse öbür kutuya yazılabiliyordu.
  - Düzeltildi: "Son yedeğin" ifadesi fazla iddialıydı; tarayıcı dosyanın kaydedildiğini bildirmiyor. Artık "Yedeği en son indirdiğin gün" yazıyor.
  - Yapılmadı, sıradaki adımlarda (1. madde): telefon paketlerindeki (ios/android) eski web dosyaları.
  - Doğrulanmadı (şüphe): Android'de paylaş menüsü arka plana alınıp kapatılırsa tarih yine yazılabilir. Etkisi yalnız bu tarih etiketi.

### 3b. Gece yarısı taslak yarışı (commit `47d6506`; eskiden beri vardı)
- **Senaryo:** not yazarken kartın ayrıntısını açıyorsun. Bu sırada gece yarısı geçiyor, sonra "Notuma dön"e basıyorsun.
- **Beklenen:** Ana sayfada o günün kaydedilmemiş notu ("Gece notu") çubuğu.
- **Görülen (önce):** çubuk bir an doğru açılıyordu. Ardından yeni günün mektubu kaydedilince yapılan çizim onu listedeki ilk eski taslakla ("Beş gün önce") değiştiriyordu.
  - Eski kodda da 2/2 tekrarlandı: 60 sn'lik gece yarısı denetimi kart açıkken denk gelince.
  - Yeni 5 sn'lik denetim bunu sık hâle getirdi; tam test setinde bu sayede yakalandı.
- **Görülen (sonra):** açılan taslak eklenene ya da silinene dek yerinde kalıyor; sonraki çizimde de değişmiyor.
- **Test:** dongu "gece yarısından sonra karttan dönüş", iki hâliyle. Eski kodda ikisi de düşüyor, yenide geçiyor.

### 3c. Yaz saati ve başka saat dilimlerinde canlı yenileme (kod değişikliği yok)
- **Berlin, 28 Mart 2027 01:58 → 03:03** (saatler ileri alınıyor). Ana sayfa, Burç yorumu, Gökyüzü, Ay Takvimi, Gök olayları, Zaman Atlası ve Ay Defteri için beklenen: açık ekran, o anda yeni açılmış ekranla aynı. Görülen: 7/7 aynı.
- **New York, 7 Kasım 2027** (01.00–02.00 iki kez yaşanıyor):
  - 00:58 → 01:30 ve 01:55 → 02:05: aynı 7 ekran güncel; Zaman Atlası etiketi GMT-4'ten GMT-5'e geçiyor.
  - Bir turda Ana sayfa Güneş'i 1 açı dakikası geride gösterdi (14°38′ / 14°39′). İki tekrarda (01:40 → 02:20, 01:10 → 01:50) güncel çıktı. Bu, tasarım gereği en fazla 30 saniyelik sınır gecikmesi.
- **Los Angeles, 14 → 15 Haziran 2027 gece yarısı:** 22 ekranın hepsinde gün doğru değişti.
  - Zaman Atlası'ndaki tek fark sondanın ölçüm anından geliyor: ekran 00:08:59'da okundu, karşılaştırma sayfası 00:09'u geçmişti.

### 3d. Codex ikinci turu: son düzeltmelerin kendisi (8 Ara 22.30; commit `4077815`)
- Codex salt-okur çalıştı (diff `62a0e00 → c3217c0`, uydurma veri). 6 bulgu getirdi, 6'sı da düzeltildi:
  1. **Telefon uygulamasında yedek tarihi hiç yazılmıyordu.** Benim önceki düzeltmem uygulama yolunda anahtar vermiyordu.
     - Beklenen: paylaş menüsünde kaydedince "Yedeği en son indirdiğin gün: …".
     - Görülen (önce): hatırlatma olduğu gibi kalıyordu. Uygulama taklidiyle (Capacitor sahte eklentileri) doğrulandı.
     - Sonra: kaydedince tarih yazılıyor; paylaşım iptal edilirse yazılmıyor. Test: canli K26b.
  2. **Ay Takvimi'nin kendi yoklaması metin seçiliyken yeniden çiziyordu.** Artık ortak etkileşim denetimini kullanıyor. Test: K25c.
  3. **"Notuma dön" seçimi hesap kutusu değişince öbür kutuyu etkileyebiliyordu.** Seçim artık kutu ve taslak anahtarıyla tutuluyor; taslak eklenince ya da silinince unutuluyor. Test: dongu, ekleme sonrası sıradaki eski taslak geliyor.
  4. **Kaydırılan öğe kümesi sayfadan çıkan düğümleri tutabiliyordu.** Ekran değişince boşaltılıyor; kopmuş düğümler ayıklanıyor.
  5. **Bekleyen canlı çizim, araya giren bir tam çizimden sonra bir kez daha çiziyordu.** Tam çizim bekleyeni karşılıyor. Test: K25c (tek çizim).
  6. **Saat geri alınınca Ay paneli ileri saatin önbelleğini (4°) gösteriyordu; doğrusu 3°.** Önbelleğe hesaplanma anı eklendi. Test: K25c.
- Ek: hatırlatma metni "yalnız bu tarayıcıda" yerine "yalnız bu cihazda" (uygulamada da doğru olsun diye).
- Ölçümler (kod değişikliği gerektirmedi):
  - Odak sondası: alan bulunan her yerde odak, yazı ve imleç korunuyor.
  - Çizim süreleri eski kodla aynı düzeyde. Ay Takvimi 40 → 50 ms (yeni derece hesabı).
  - Uç durum taraması 14 kombinasyonda 0 bulgu.

### 3e. Codex üçüncü turu (8 Ara 23.30; commit `5f6e184`)
- Codex 2. tur düzeltmelerini salt-okur inceledi: 4 bulgu ve 1 şüphe getirdi. Beşi de düzeltildi:
  1. **Dosya yazılırken hesap değişirse öbür kutunun yedeği paylaşım menüsüne gidiyordu.** Artık menü açılmadan kutu kontrol ediliyor; değiştiyse durur. Test: K26b "kutu".
  2. **Saat geri alınınca kaçan bir "parmak kalktı" olayı ekranı 10 sn yerine dakikalarca kilitleyebiliyordu.** Süre artık duvar saatinden bağımsız ölçülüyor (`performance.now()`). Test: K25d.
  3. **Gece yarısı, Ay Takvimi'nde seçili metin varken ekran yeniden çiziliyordu.** Gün değişimi artık ana sayfa dışında seçim, pencere ya da dokunma bitene dek bekliyor. Ana sayfa taslak kurtarma için eskisi gibi hemen çiziyor. Test: K25d (eski kodda düşüyor).
  4. **Not normal kayıtla bitince "Notuma dön" seçimi kalıyordu.** Aynı güne yeni taslak yazılınca yine öne geliyordu. Kayıtla biten taslağın seçimi artık temizleniyor. Test: dongu "Codex 3. tur" (eski kodda düşüyor).
  5. **Şüphe, Android:** paylaşım menüsü açıkken uygulama arka plana alınıp menü kapatılırsa eklenti bunu başarı diye, hedefi boş döndürebiliyor. Artık Android'de hedef boşsa tarih yazılmıyor. Test: K26b "android". Cihazda doğrulanmadı.

### 3f. Codex dördüncü turu (9 Ara 00.10; commit `613daf3`)
- Codex 3. tur düzeltmelerini doğruladı (beşi de beklendiği gibi). 4 yeni bulgu ve 1 şüphe getirdi:
  1. **Hesaptan çıkış başlarken (kutu daha değişmeden) yedek paylaşımı açılabiliyordu.** Artık oturum kimliği ve çıkış kilidi de kontrol ediliyor. Test: K26b "cikis".
  2. **Öbür sekmenin değişikliği, Ay Takvimi'nde seçili metin varken ekranı yeniden çiziyordu.** Ana sayfa dışında o da seçim bitene dek bekliyor. Test: K25e (eski kodda düşüyor).
  3. **Aynı günün iki sekmede iki taslağı varken biri kaydedilince "Notuma dön" seçimi kalkıyordu.** Artık o günün hiç taslağı kalmayınca kalkıyor. Test: dongu "Codex 4. tur" (eski kodda düşüyor).
  4. **Düzeltilmedi, bilerek:** aynı gün ikinci yedek, telefondaki ilk yedek dosyasının üstüne yazılıyor. Alıcı uygulama dosyayı geç okursa aynı kişinin daha yeni yedeğini alıyor. Veri kaybı ya da sızıntı yok.
  5. **Şüphe, Android:** eklenti, hedef seçildiği bilgisini bazen sonuçtan sonra iletebilir. Böyle olursa gerçekten kaydedilen yedekte de tarih yazılmaz; hatırlatma kalır. Bu güvenli taraf: yanlış "yedeklendi" demekten iyidir. Cihazda doğrulanmadı.

### 3g. Codex son gözden geçirme: bütün gece diff'i taze gözle (9 Ara 00.55; commit `b784088`)
- **Codex'in kararı:** misafir denemesini engelleyen çökme ya da sonsuz döngü yok. Genel tasarım değişmemiş, Güneş formüllerine dokunulmamış.
- Telefon tarafını ise engelli buldu: eldeki `AyAtlasi-test.apk` ve `ios/`/`android/` kopyaları eski. Telefonda denemeden önce `npx cap sync` ve yeni paket gerekiyor.
- Düzeltilenler:
  1. **Klavye odağı:** Tab ile "24 gezegen saati" başlığındayken kendiliğinden çizim olunca odak sayfa başına düşüyordu. Artık aynı yerdeki öğeye dönüyor. Test: K25f (eski kodda düşüyor).
     - Yazı alanları hariç tutuldu. İlk sürümde onlar da dahildi ve K15/K21 düştü: odak dünkü nottan bugünkü nota taşınmamalı. Bu kuralı `app.js` koruyor.
     - Sonra yalnız kendiliğinden çizimlere daraltıldı (aşağıda 3j).
  2. **Ruh hâli düğmeleri:** ana sayfa paneli yerinde yenilenince ekran okuyucu adları ("Ruh hâli: …") kayboluyordu. Ad artık düğmenin kendisinde. Görünüm aynı.
  3. **Zaman Atlası önbelleği:** ekran saatlerce açık kalırsa her saat başı yeni tarama bellekte birikiyordu. Üst sınır kondu.
- Bilerek düzeltilmeyenler:
  - **Ay Takvimi tam çizimi:** derece değişiminde yaklaşık 2 dakikada bir tam çiziliyor (ölçüm ~50 ms). Pil etkisi telefonda ölçülmedi.
  - **Web'de yedek tarihi:** tarayıcı dosyanın kaydedildiğini bildirmiyor. Bu yüzden metin "en son indirdiğin gün" diyor.

### 3h. Codex iPhone Safari turu: ilk kez gelen misafir (9 Ara 01.35; commit `6300be8`)
- Codex'in kararı: ilk dört adımda (tur, kart ve not, kapat-aç ve ertesi gün, yedek indir-yükle) akışı durduran hata yok. Türkçe karakter ve emoji yedekte korunuyor.
- Düzeltilenler:
  1. **Açılır menünün altı Safari çubuğunun altında kalabilir.** `100vh` iPhone Safari'de görünen alandan uzun. Menü sınırı artık görünen alana göre (`100dvh`) ve alt güvenli alan düşülerek hesaplanıyor; eski tarayıcılar eski satırı kullanıyor.
     - Chromium'da ikisi aynı olduğu için fark burada görülemez. Test (K25f) yalnız menünün sığdığını ve bozulmadığını doğruluyor. iPhone'da doğrulanmadı.
  2. **"Yedek indirildi" bildirimi**, dosya kaydedilmeden (Safari indirmeyi iptal etse de) çıkıyordu. Artık "Yedek dosyası hazır; tarayıcının İndirilenler bölümüne bak." diyor.
- Düzeltilmeyenler:
  - **Ana ekran simgesi:** yukarıdaki "Safari'nin 7 gün kuralı" maddesine bak; ürün kararı.
  - **Menü düğmesinin dokunmadan sonra vurgulu kalması (şüphe):** yalnız görünüş; stil dosyasına dokunmadım.

### 3i. Bu geceki gerçek yeni ay (9 Ara 03.52 İstanbul) için eskime sondası (9 Ara 02.05; commit `22de794`)
- Sonda ekranları 03.49'da açtı, saati 03.56'ya ilerletti ve her ekranı o anda sıfırdan açılmış hâliyle karşılaştırdı (uydurma veri).
- **Bulgu:** Takımyıldızım açıkken yeni ay geçince ekran eski döngüde kalıyordu.
  - Görülen: "9 Kasım – 9 Aralık · 3 anlamlı an".
  - Beklenen: "9 Aralık – 7 Ocak · Bu döngüde henüz yıldız yok".
  - Diğer 21 ekran güncel kalıyordu. Ay Defteri'nde bu düzenek zaten vardı.
- **Düzeltme:** bu döngü görünürken döngünün bittiği an canlı yenileme kuyruğuna ekleniyor (tek satır).
- **Sonra:** 22 ekranın hepsi güncel, sayfa hatası yok. Test: K27 (eski kodda düşüyor).
- Aynı sondayla üç olay daha denendi (kod değişikliği gerekmedi):
  - **Yılbaşı** (31 Ara 23.57 → 1 Oca 00.04): 22 ekranda gün ve yıl doğru değişti.
  - **Gündönümü** (21 Ara 23.50, Güneş Oğlak'a geçiyor): Burç yorumları en geç 5 dakikalık tam yenilemede yeni metne geçiyor (23.52'de eski, 23.55'te güncel). Bu, tasarım gereği en fazla 5 dakikalık gecikme. Diğer 8 ekran hemen güncel.
    - İlk denemede 5 ekran "eski" göründü. Sebep sondanın kendisiydi: 60× hızla okuma gece yarısını geçmişti. 15× hızla tekrarlandı.
  - **Dolunay** (24 Ara 04.28): Ay Defteri, Takımyıldızım, Ay Takvimi, Gök Olayları güncel.
  - Ana sayfada Güneş/Ay derecesi bazen 1 açı dakikası geride çıktı. Sebep hızlandırılmış sondada okuma ile karşılaştırma arasındaki birkaç saniye; ana sayfa 30 sn'de bir yenileniyor.
  - **Tokyo'da yeni ay** (yerel 09.52): 9 ekran güncel.
  - **Sidney'de yaz saatinin bitişi** (4 Nis 2027, 01.50 yaz saati → 03.10 kış saati): 6 ekran güncel.
    - İlk denemede iki kez yaşanan saatleri (02.50 → 02.20) seçmiştim; bu kurulum geçersizdi. Belirsiz olmayan saatlerle tekrarlandı.

### 3j. Codex son düzeltmeleri inceledi (9 Ara 03.10; commit `af73b5c`)
- Önbellek sınırı, yedek metni, ruh hâli adları ve Takımyıldızım'da bulgu yok. Sınırlı ve sınırsız önbellek 1.000 günlük taramada aynı sonucu verdi.
- **Benim odak düzeltmemde (3g) 3 sorun çıktı.** Etiket, sınıf ve sıra ile eşleme, kullanıcının kendi işleminden sonra odağı yanlış öğeye taşıyordu:
  - silinen okumanın yerine sonraki kaydın "Kaydı sil" düğmesine,
  - seçilen ruh hâlinin yerine yanındakine (ikinci Enter onaysız başka ruh hâli kaydediyordu),
  - kart penceresi açılırken arkadaki karta.
- **Düzeltme:**
  - Odak geri verme artık yalnız kendiliğinden çizimlerde (gün değişimi, öbür sekme, canlı yenileme).
  - Kimliği olan öğe birebir aranıyor; kimlik kaybolduysa odak verilmiyor.
  - Test: K25f; kullanıcı çiziminde odak taşınmıyor, eski kodda düşüyor.
- **Açık telefon menüsü:** menü açıkken kendiliğinden çizim menüdeki odağı düşürüyordu. Artık menü açıkken çizim bekliyor.
- **Menü yüksekliği:** üst ve alt güvenli alan (çentik ve ana çubuk) da düşülüyor; uygulamadaki değerler de dahil. Cihazda doğrulanmadı.
- **Codex kısa kontrolü (03.30; commit `be2dbeb`):** bulgular kapanmış.
  - Kalan tek gerçek açık: ana sayfada gece yarısı ya da öbür sekme değişikliği açık telefon menüsünü yeniden çizebiliyordu. Artık açık menü her ekranda bekletiyor. Test: K25f (eski kodda düşüyor).
  - Bilinen sınırlar, güvenli taraf (odak geri gelmez ama yanlış yere de gitmez):
    - öbür sekme yenilemesi (eşzamansız yol) ve Ay Takvimi'nin kendi yoklaması,
    - aynı kimliği taşıyan birden çok düğme (ör. okuma değerlendirme düğmeleri).
  - Kart Atlası'nda pencere kapanınca odağın açan karta dönmemesi bu geceden önce de vardı; dokunmadım.

### 3k. Codex bağımsız denetim: misafirin günlük akışı (9 Ara 05.00; commit `2b6a2ab`)
- Kapsam: Bugün ekranı (kart, not, ruh hâli, gün değişimi), Takvimim, Ay Defteri ve kayıt katmanı. Yalnız mevcut testlerin yakalamadığı hatalar istendi.
- 5 bulgu geldi. Üçü düzeltildi; üçü de bu geceden önce vardı.
  1. **Gece yarısından sonra eski paneldeki ruh hâli yeni güne yazılıyordu** (veri doğruluğu).
     - Senaryo: kaydedilmemiş not çizimi bekletirken panel hâlâ dünü ve seçili ruh hâlini gösteriyor. Aynı düğmeye dokununca dünkü kayıt kalıyor, bugüne de aynı ruh hâli yazılıyordu.
     - Düzeltme: düğmeler hangi güne ait olduğunu taşıyor. Gün değiştiyse kayıt yazılmıyor; panel yerinde yeni güne geçiyor ve "Gün değişti; bugünün ruh hâlini seç." diyor. Not alanına dokunulmuyor.
     - Test: K28a (eski kodda düşüyor).
  2. **Takvimim açıkken ay değişince seçili gün yeni ayın ızgarasının altında kalıyordu** (31 Aralık seçili, 1 Ocak'a geçince). Seçili gün ya da gezilen ay artık kendi ayıyla kalıyor; hiçbir şey seçili değilse yeni aya geçiyor. Test: K28b (eski kodda düşüyor).
  3. **Ay Defteri arşiv düğmesi Los Angeles gibi batı saat dilimlerinde döngünün başlangıcını bir gün kayık yazıyordu** ("9 Aralık" yerine "8 Aralık"). Etiket artık döngünün yerel başlangıcından. Test: K28c (eski kodda düşüyor).
- Düzeltilmeyenler (rapora not, büyükçe ya da uç durum):
  - **Ay Defteri taslağı arşivden açılamıyor:** hiç kaydı olmayan bir döngüde yazılıp kaydedilmeyen taslak, döngü bitince arşivden açılamıyor. Taslak depoda duruyor, kaybolmuyor. Arşive taslak döngülerini eklemek küçük bir özellik; sana bıraktım.
  - **Aynı güne iki farklı kimlikli kart:** yalnız dışarıdan, farklı kimlikli bir yedek yüklenirse oluşuyor. Bugün ilkini, Takvimim sonuncusunu gösteriyor; haftalık sayaç 8/7 olabiliyor. Normal kullanımda oluşmuyor.

- **Codex kısa kontrolü (05.35; commit `b5395ae`).** Üç bulgu kapatılmış sayıldı; üç küçük ek sorun bulundu, üçü de düzeltildi:
  - Gün değişince panel yenilenirken klavye odağı düşüyordu. Artık aynı ruh hâli düğmesine dönüyor. K28a'ya eklendi; önceki commit'te düşüyor.
  - Takvimim'de ay geçişinden hemen sonra geri tuşu kaydı ve oklar yeni aya göre hesaplanabiliyordu. Ay düzeltmesi artık çizimden önce, geri tuşu kaydında ve oklarda da uygulanıyor. K28b'ye eklendi.
  - Ay Defteri arşivi her çizimde geçmiş döngülerin başlangıcını yeniden arıyordu (24 döngüde ~80 ms). Başlangıç artık önbellekte.

### 3l. Codex bağımsız denetim: misafirin diğer kayıt akışları (9 Ara 06.00; commit `01f2ad2`)
- Kapsam: Okumalar, Rüya Günlüğü, Geleceğe Mektup, arama ve taslaklar.
- 5 bulgu geldi. Üçü düzeltildi; üçü de bu geceden önce vardı.
  1. **Mektup taslağının açılış günü sessizce 3 ay sonraya kayıyordu.** Senaryo: 9 Aralık'ta mektup yazılıyor, 10 Aralık seçiliyor, mühürlenmeden çıkılıyor. Ertesi gün taslak açılınca metin geliyor ama tarih kendiliğinden 10 Mart oluyordu; "Mühürle" o tarihe kaydediyordu. Artık geçmiş tarih boş kalıyor ve "Taslaktaki tarih geçmişte kaldı; yeni bir gün seç." uyarısı çıkıyor. Tarih seçilmeden mühürlenmiyor. Test: K29a (eski kodda düşüyor).
  2. **Arama, kişisel kayıttaki ifadeyi aynen yazınca bulamıyordu.** Tarot için yapılan çeviriler ("of coins" → "of pentacles", "3 of" → "three of") rüya, not ve okumalara da uygulanıyordu. Artık yalnız kartlarda. Test: D7 (eski kodda düşüyor).
  3. **"Bütün okumaları göster" favori filtresini açık bırakıyordu.** Kart filtresiyle birlikte favori filtresi de kalkıyor. Test: K29b (eski kodda düşüyor).
- Düzeltilmeyenler:
  - **Android'de saat dilimi değişince mektup bildirimi bir gün erken çalabilir** (ör. İstanbul'dan Los Angeles'a geçince). Düzeltmesi küçük (bildirim planına saat dilimini eklemek), fakat yerel bildirimi cihazda doğrulayamadığım için yapmadım. Mektubun kendisi doğru günde açılıyor; yalnız hatırlatma erken gelir.
  - **Aynı tarot açılımı iki sekmede ayrı ayrı kaydedilirse iki kayıt oluşuyor.** Yalnız aynı tarayıcıda iki sekmeyle oluşuyor.
- **Codex kısa kontrolü (06.30; commit `aab7e8e`).** Üç düzeltme kapatılmış sayıldı; üç ek bulgu geldi:
  - "The Moon" araması Ay gezegenini artık bulmuyordu (benim düzeltmem yüzünden). Düzeltildi: ham sorgu yalnız kişisel kayıtlarda kullanılıyor. D7'ye eklendi; `01f2ad2`'de düşüyor.
  - Aramadan Ay Defteri'ne gidince açılan evre, listeden farklı bir sorguyla seçiliyordu. Aynı sorguya bağlandı. Bunun ayrı bir testi yok.
  - "Vazgeç'ten sonra eski taslak kalabilir" bulgusu tarayıcıda oluşmadı: geri yüklemeden hemen sonra taslak boş tarihle yeniden yazılıyor ve Vazgeç onu siliyor. Kod değiştirilmedi; K29a bu adımı koruyor.

### 3m. Codex bağımsız denetim: profil ve kişisel hesaplar (9 Ara 06.50; commit `cef6cae`)
- Kapsam: doğum bilgisi girişi, Doğum Haritası, İlişkiler, Sayılar, Burç Yorumları'nın profile bağlı kısmı.
- 5 bulgu geldi. Dördü düzeltildi; dördü de bu geceden önce vardı.
  1. **"Doğum saatimi bilmiyorum" kutusunu açıp kapatmak doğum saatini 12.00'ye çeviriyordu** (hesap doğruluğu). Senaryo: 08.15 kayıtlı, kutu işaretlenip kaldırılıyor, kaydediliyor; harita 12.00'ye göre çıkıyordu. Artık işaret kaldırılınca yazılı saat geri geliyor. Test: D8c (eski kodda düşüyor).
  2. **Şehir adıyla birlikte yalnız saat dilimi değişince eski koordinatlarla kayda izin veriliyordu.** Berlin adı ve saat dilimi İzmir koordinatlarıyla kaydediliyor, yükselen yanlış çıkıyordu. Artık şehir adı değişip koordinatlar aynı kalınca saat dilimine bakılmadan kayıt reddediliyor. Test: D8b (eski kodda düşüyor).
  3. **Profil değişince Burç Yorumları'nda otomatik seçilmiş burç eskide kalıyordu.** Elle seçilmemişse burç artık güncel profilden geliyor; elle seçilen burç korunuyor. Test: D8d (eski kodda düşüyor).
  4. **Kendi doğum haritası olmayan kullanıcı eklediği kişiyi düzenleyemiyor ve silemiyordu.** Düğmeler yalnız ilişki raporunun içindeydi. Rapor yokken kişinin adı, "İlişki raporu için önce kendi doğum haritanı ekle." notu ve Düzenle / Bu kişiyi sil düğmeleri çıkıyor. Var olan sınıflar kullanıldı; görünüm değişmedi. Test: D8e (eski kodda düşüyor).
- Düzeltilmeyen: **iki sekmede biri doğum profilini silerken öbürü eski formu kaydederse profil geri geliyor.** Yalnız aynı tarayıcıda iki sekmeyle oluşuyor.
- **Codex kısa kontrolü (07.20; commit `266ca8d`).** Kişi düzenleme/silme ve burç yorumu düzeltmeleri bulgusuz. Üç not geldi:
  - Arka plan eşitlemesi formu yeniden çizerse doğum saati yine 12.00'de kalabiliyordu. Ayrıca profil zaten "saatsiz" kayıtlıyken işaret kaldırılınca 12.00 yer tutucusu gerçek saat diye kaydedilebiliyordu. İkisi de düzeltildi: önceki saat formun dışında tutuluyor; geri getirecek saat yoksa alan boş açılıyor ve saat girmek zorunlu. D8c'ye eklendi; `cef6cae`'de düşüyor.
  - "Yalnız şehrin yazımını düzeltmek de engelleniyor." Bu engel saat dilimi değişmediğinde zaten vardı; değişiklik yalnız saat dilimi de değişen durumu kapsadı. Kullanıcı Ara'dan şehri seçerek kaydedebiliyor. Kod değiştirilmedi.
  - "`AyGo('horoscope', { sign })` burcu açmıyor." Uygulamada böyle bir çağrı yok; arama `{ a }` kullanıyor. Kod değiştirilmedi.

### 3n. Codex bağımsız denetim: tarot okuma akışı ve Ayarlar (9 Ara 08.05; commit `85f891c`)
- 3 bulgu geldi. Biri düzeltildi (bu geceden önce vardı).
  1. **"Kendi destemden çektim" ile açılan yeni okumaya önceki okumanın notu taşınıyordu.** Senaryo: klasik okuma notuyla kaydediliyor, Yorumcu masasına geçiliyor, fiziksel desteyle kartlar giriliyor; önceki not yeni ekranda görünüyor ve yeni kayda yazılıyordu. Artık normal çekilişteki gibi not boş başlıyor. Test: puruz 21b (eski kodda düşüyor).
- Düzeltilmeyenler (hesap ve yerel bildirim; burada doğrulanamaz):
  - **Misafirken Sideral seçilip zodyak tercihi olmayan bir hesaba girilince hesap da Sideral açılıyor.** Hesaplar kapsam dışı tutuldu; canlı hesaba dokunmadım.
  - **Hatırlatma saati başka cihazdan eşitlenince Ayarlar güncelleniyor ama telefondaki bildirim eski saatte kalabiliyor.** Yerel bildirim ve iki cihaz gerekiyor.

### 3o. Codex son denetim: ilk açılış, Olaylar, Hesaplayıcılar (9 Ara 08.50; commit `517eda6`)
- 4 bulgu geldi. Vakit yalnız birine yetti (bu geceden önce vardı):
  1. **İlk açılışta ad adımında "Atla"ya basılsa da yazılan ad kaydediliyor ve selamda kullanılıyordu.** Artık "Atla" ile ad kaydedilmiyor; daha önce kayıtlı bir ad varsa ona dokunulmuyor. Test: K30 (eski kodda düşüyor).
- Düzeltilmeyenler (sabah için not; üçü de küçük):
  - İlk açılışın son adımında hatırlatma kutusu kaldırılıp Geri → İleri yapılınca kutu yeniden işaretli geliyor (yalnız telefon uygulamasında).
  - Doğum saati bilinmezken Astro hesaplar → "Venüs burcum" dereceyi kesinmiş gibi gösteriyor (ör. Boğa 28°34′; gün içinde 28°01′–29°06′ arası değişiyor). Burç doğru, yalnız derece kesin değil.
  - Gök olaylarının 12 aylık listesi saat dilimine göre bir gün erken kesilebiliyor (sınırdaki tek olay görünmeyebiliyor).

### 4. Misafir verisi ve astroloji regresyon turu (gerçek düğmelerle, uydurma veri)
- Son kodla aynı tur üç kez yeniden koşuldu (`be2dbeb` 04.35; `266ca8d` 08.05; `85f891c` 08.45): üçünde de 8/8, sayfa hatası yok.
- **Kart ve Türkçe not:** günün kartı çekildi, ğüşıöç İĞÜŞÖÇ, tırnak ve 🌙 içeren not kaydedildi. Beklenen 1 kayıt ve not aynen; görülen de bu.
- **Kapat-aç:** kart ve not aynı, not alanı dolu.
- **Yedeği indir:** beklenen `ay-atlasi-yedek-2026-12-08.json`, içinde 1 kart ve not aynen; görülen de bu.
- **Boş profile yükleme** (başka köken = bomboş tarayıcı, iki kez yüklendi, sonra kapat-aç): beklenen 1 kayıt, aynı kart ve not; görülen 1 kayıt, aynen, "Yedek içe aktarıldı".
- **Çevrimdışı** açık sayfada not kaydı ve sonra kapat-aç: kayıt oldu, 1 kayıt kaldı, yeni not duruyor.
- **Dar ekran:** 320 ve 360 px'te 22 sayfanın hiçbirinde yatay taşma yok.
- **İki sekme silme/düzenleme ve kurtarma:** mevcut testler geçti. dongu "iki sekme" ve "misafir sil" testleri ile hesap Z1–Z12'de silme kazanıyor ve not saklanıyor.
- **Saati bilinmeyen doğum:** saatsiz testleri 37/37.
- **Yaz saati:** 16 zor örnek bağımsız referansla (Python zoneinfo) karşılaştırıldı ve 16/16 aynı çıktı.
  - Örnekler: İstanbul 1978, 1985, 2011 (olmayan saat), 2015 (iki kez yaşanan saat); Berlin, New York, Kahire ve Sidney geçiş geceleri.
  - Hesap kodunda değişiklik yapılmadı.

### 5. Rakip araştırması (resmi mağaza sayfaları, 8 Aralık 2026'da bakıldı)
- Sayfalar:
  - [MS Astro](https://apps.apple.com/tr/app/ms-astro/id1660027550) (Astro Labs, İstanbul).
  - [MapAstro](https://apps.apple.com/us/app/mapastro/id6475003734) (Türk şirketi; Türkçe destekli).
  - [Co–Star](https://apps.apple.com/us/app/id1264782561) (uluslararası).
- **Üç somut fark:**
  1. **Hesapsız kullanım ve yedek dosyası.** Ay Atlası misafirken her şeyi yapar, yedeği dosya olarak indirir ve yükler. Üçünün sayfasında da hesapsız kullanım ya da yedek dosyası geçmiyor; MapAstro yalnız haritayı PDF olarak kaydediyor.
  2. **Ücret.** Üçü de abonelik ya da paket satıyor: MS Astro aylık/6 aylık/yıllık ve yıldız paketleri, Co–Star "Pro-Star" aylık 8,99 $, MapAstro premium ve astrolog görüşmesi. Ay Atlası'nda açılışta ödeme duvarı yok.
  3. **İçerik yönü.** Rakipler yapay zekâ sohbeti, astrologla görüşme ve ruh eşi eşleştirmesine yaslanıyor. Ay Atlası özgün deste, günlük kart notu, Takvimim ve Ay Defteri ile kişisel günlüğe yaslanıyor. Co–Star günlük bildirim gönderiyor; bizde native bildirim kodu var ama iPhone'da doğrulanmadı.
- **Yapılan tek küçük iyileştirme** (1. farkı güçlendiriyor; commit `c3217c0`):
  - Ayarlar → Verilerim'e "Yedeği en son indirdiğin gün: …" eklendi.
  - Misafirin kaydı varken hiç yedeği yoksa nazik bir hatırlatma çıkıyor. 30 günden eski yedekte yenisini öneriyor.
  - Tarih cihaza özel tutuluyor, eşitlenmiyor. Misafir verileri silinince o da siliniyor.
  - Görünüm aynı: yalnız mevcut `hint` yazı stili kullanıldı.
  - Test: canli K26 (gizli → hatırlatma → indirince tarih → kapat-aç → 31 gün sonra öneri → misafir silinince gider).
- **Bekleyen büyük özellikler:**
  - Günlük kart/Ay bildirimi (Co–Star gibi): kod var, gerçek iPhone'da izin ve zamanlama denenmeli. Yaklaşık 1 gün, cihaz gerekiyor.
  - Haritayı PDF kaydetme (MapAstro gibi): 1–2 gün. Yazı tipi gömme ve tasarım kararı gerekiyor; mevcut görsel paylaşım şimdilik yetiyor.
  - Ana ekran widget'ı (günün kartı ve Ay evresi): 3–5 gün. Swift/WidgetKit ve Xcode derlemesi gerekiyor; mağaza hesabı sonrası.
  - Yapay zekâ sohbeti ve astrolog görüşmesi: kapsam dışı. Gizlilik ve maliyet nedeniyle önerilmiyor.

## Çalıştırılan testler
- Son durum: 17 test dosyası tek tek, 379/379 geçti (`517eda6`). Codex turlarındaki her düzeltmenin testi eski kodda düşüp yenide geçiyor.
- Gece boyunca her düzeltmeden sonra bütün dosyalar yeniden koşuldu: 357 → 359 → 361 → 363 → 365 → 366 → 367 → 370 → 373 → 377 → 378 → 379 (yeni testler eklendikçe).
- Tam `npm test` (3 dosya paralel): bu makinede bu gece süre sınırlarına takılıyor. Bunun nedeni RAM: 6,5 GB, ~7 GB takas kullanımda.
  - Aynı durum gece öncesi kodla da (`4ae1241`) görüldü: dongu 600 sn, kapanış 240 sn, puruz 400 sn.
  - Doğrulama bu yüzden dosya dosya yapıldı.
- Not: bu gece birkaç tam koşu süre sınırına takıldı; hiçbiri doğrulama (assertion) hatası değildi.
  - Neden: süre aşımına uğrayan saatsiz test sürecinin kapanmadan arkada kalması, sonraki koşulara çift yük bindirdi. Takılı süreçler kapatıldıktan sonra temiz koşu yapıldı.
  - Yeni beklemeli testler ayrı dosyaya (`canli.test.js`) alındı; kapanış dosyası eski boyuna döndü.
- Temizlik: dün 21.30'daki iki sonda tarayıcısı zaman aşımından sonra 7 saat arkada kalmıştı (~270 MB). 04.50'de kapatıldı; testleri etkilemedi, yalnız belleği daralttı.
- Yan araçlar: eskime sondası (22 ekran; gece yarısı, yaz saati, yeni ay, dolunay, gündönümü, yılbaşı), misafir turu betiği, yaz saati karşılaştırması, genel ve uç durum tarama botları.

## Gece bekçisi (senin isteğin, 8 Ara 20.30)
- **Neden:** çekirdek bellek bitince (OOM) Claude'u ya da ChatGPT'yi kapatabiliyor.
- **Bekçi:** `~/.local/bin/ay-gece-bekci.sh`, sistemd kullanıcı servisi `ay-gece-bekci`. İki uygulamadan da bağımsız; 9 Ara 10.00'da kendiliğinden duruyor.
  - **Yeniden açma koşulları:** uygulama en az 40 sn kapalı kalmalı ve boş bellek en az 1 GB olmalı. Aynı anda iki açılış yok: arada en az 3 dk. Her uygulama en çok 3 kez açılıyor.
  - **Koşullar tutmazsa:** açmıyor, `~/.local/state/ay-gece-bekci/NOTLAR.md`'ye not düşüyor. Kayıt dosyası `bekci.log`.
  - **Bellek önlemi:** test tarayıcıları, test koşucuları ve codex "önce bunlar kapatılsın" diye işaretleniyor (oom_score_adj 1000).
- **Devralma:** zamanlanmış görev "Ay Atlası gece görevi: Claude düşerse devral" saat başı çalışıyor.
  - Yalnız Claude düşüp yeniden açıldıysa ve işi kimse devralmadıysa tek oturumla devralıyor (kilit dosyası). Diğer durumlarda tek satırla çıkıyor.
  - ⚠️ Çalıştırmaları varsayılan izin modunda başlıyor; bir izin sorusunda takılabilir. İstersen uygulamada Zamanlanmış → bu görev → Düzenle'den modunu ayarla.
  - **Sabah yapılacak:** bu görevi sil. Takvim ifadesi her Aralık'ın 8–9'unda tekrar ediyor; içindeki tarih denetimi iş yapmasını engelliyor ama silmek temiz olur.
- **ChatGPT:** bekçi yalnız uygulamayı açar. ChatGPT'deki yarım iş kendiliğinden devam etmez (buluttaki Codex işleri zaten sunucuda sürer). Bunu ben doğrulayamam.

## Doğrulanamayanlar
- Gerçek iPhone (Safari ve uygulama), native bildirimler, canlı hesapla iki cihaz eşitlemesi: bu gece doğrulanmadı.
- Android paylaş menüsü: arka plana alınıp kapatılan menüde tarih artık yazılmıyor (hedef boşsa). Cihazda doğrulanmadı; ters yönde gerçek kayıtta tarih eksik kalabilir (güvenli taraf).
- Push: bu terminalde GitHub kimliği yok. `1a13287`'ye kadarını sen push ettin; sonrakiler yerelde bekliyor.
- Hesapla ilgili iki Codex bulgusu (düzeltilmedi, 3n): misafirin Sideral seçiminin tercihi olmayan hesaba geçmesi; eşitlenen hatırlatma saatinin telefondaki bildirime yansımaması.
- Android'de saat dilimi değişince mektup bildirimi bir gün erken çalabilir (Codex buldu, düzeltilmedi). Mektup doğru günde açılıyor; yalnız hatırlatma erken gelebilir. Düzeltmesi küçük ama yerel bildirimi cihazda doğrulayamadığım için yapmadım.
- **Safari'nin 7 gün kuralı (risk, kod değişmedi):** Safari, bir siteye 7 gün girilmezse o sitenin tarayıcıda tuttuğu verileri silebiliyor (WebKit'in izleme önleme kuralı). Misafir kayıtları da buna dahil.
  - Telefon uygulaması (Capacitor) bundan etkilenmiyor.
  - **Düzeltme (Codex iPhone turu):** önceki sürümde "ana ekrana ekleyerek dene" yazmıştım, bu yanlıştı.
    - Sitede ana ekran uygulaması ayarı (manifest ya da `apple-mobile-web-app-capable`) yok. Bu yüzden iOS 17–18'de simge siteyi yine Safari'de açıyor: aynı veri, aynı 7 gün kuralı.
    - Ayarı eklemek de çözüm değil: ana ekran uygulamasının depolaması Safari'den ayrı. Safari'deki misafir kayıtları oraya kendiliğinden gelmez, yedekle taşınması gerekir.
    - Bu bir ürün kararı; sana bıraktım, kod değişmedi.
  - `navigator.storage.persist()` çağrısının Safari'de bu silmeyi durdurduğuna dair resmi bir kaynak bulamadım, o yüzden eklemedim.
  - Şimdilik koruma "Yedeği indir" hatırlatması.

## Sıradaki adımlar (öncelik sırasıyla)
1. **Dalı push et ve telefon paketlerini güncelle.** `ios/` ve `android/` içindeki web dosyaları eski; İki Yol gizliliği orada yok. Telefona derlemeden önce proje klasöründe `npx cap sync` çalıştır. Bu gece yapılmadı: derleme çıktısı ve yerel proje ayarlarına dokunmamak için.
2. **iPhone denemesi.** Aşağıdaki 3 adımı yap; uygunsa `main`'e birleştirme senin kararın.
3. **Bildirimi cihazda dene.** Gerçek iPhone'da günlük kart bildirimini dene (izin, saat, yaz saati).

## iPhone'da 3 adımlık deneme (kod okumadan; push sonrası ya da main'e alındıktan sonra)
1. Ana sayfa → **Kartımı çek** → nota "deneme ğüş" yaz → **Notu kaydet**. Safari'yi tamamen kapatıp aç: kart ve not aynı olmalı. **Ayarlar**'da "Yedeği indir"e bas: altında "Yedeği en son indirdiğin gün: <bugün>" yazmalı.
2. **Gökyüzü**'nü açık bırak, "24 gezegen saati"ni aç, ekranı kilitlemeden 5–10 dk bekle: "Şu an · …" gezegen saati ve "Anın haritası" saati güncel olmalı, bölüm açık kalmalı.
3. **Tarot → İki Yol**: A ve B'ye isim yaz, kartları aç → **Paylaş**: metinde isimler yerine "A · Işık / B · Gölge" görünmeli.

## ChatGPT'ye ikinci göz için kopyala
```
Ay Atlası — gece dalı: claude/ay-atlasi-gece-2026-12-08 (başlangıç 4ae1241, son kod commit'i 517eda6)
Değişen yerler:
- touches.js, story.js: İki Yol paylaşımında A/B yol adları hiç yazılmaz.
- today.js: window.AyLive canlı ekran kuyruğu, 5 sn yoklama, holdView (açık bölüm/kaydırma),
  busy() (pencere, seçim, basılı parmak), saat geri alınınca yeniden kurulum.
- timeatlas.js, sky-pro.js, astro-time.js, moment.js, moonbook.js, wheel.js: canlı anlar.
- app.js, native.js, guest-claim.js: Ayarlar'da "Yedeği en son indirdiğin gün".
- taslak.js: "Notuma dön" ile açılan eski gün taslağı sonraki çizimde değişmez; geri yüklenen taslaktaki geçmiş tarih boşalır.
- today.js (ruh hâli), calendar.js (sync/base), moonbook.js (arşiv etiketi): gece yarısı ve ay değişimi.
- search.js (kişisel kayıtlarda ham sorgu), tarot-stats.js (favori filtresi).
- astro-engine.js (saatsiz kutusu), mystic.js cityGuard, horoscope.js (auto burç), relations.js (haritasız kişi düzenleme), physical.js (yeni okumada not sıfır), onboarding.js (Atla ile ad yok).
- Codex 16 tur salt-okur inceledi (her turun düzeltmeleri testli): kutuya özel yedek tarihi, saat geri alma, seçimde bekleme,
  Android'de hedefsiz paylaşımda tarih yazılmaması (cihazda doğrulanmadı).
Denenecek 3 senaryo (uydurma veri):
1. Saat dilimi İstanbul, cihaz saati 20.03.2027 23:59, Zaman Atlası açık; 4 dk bekle →
   "21 Mart · Anlık · 00:03" olmalı. Takvimden 2 Nisan seç → "Seçilen gün · 12:00" kalmalı.
2. Gökyüzü açık, "24 gezegen saati"ni aç; o anki gezegen saati bitene dek bekle →
   "Şu an" yeni saate geçmeli, bölüm açık kalmalı. Seçili metin ya da açık pencere varken değişmemeli.
3. Misafir: kart çek, not yaz; Ayarlar'da hatırlatma → Yedeği indir → tarih; başka tarayıcıda
   bu dosyayı iki kez yükle → tek kart, aynı not.
Yanlış olabileceğinden şüphelendiklerim:
- Android'de paylaşım eklentisi hedef bilgisini geç verirse gerçekten kaydedilen yedekte tarih yazılmayabilir (güvenli taraf; cihazda doğrulanmadı).
- Odak geri verme yalnız kendiliğinden çizimlerde; kimliksiz öğede etiket+sınıf+sıra ile eşliyor.
- Çok uzun süre açık kalan Gökyüzü ekranında 5 dakikalık tam çizimler pil tüketir mi (telefonda ölçülmedi).
- holdView kaydırmayı "etiket + sınıf + sıra" ile eşliyor; aynı sınıflı iki tablo yer değiştirirse yanlış tabloya kaydırma verebilir.
- calendar.js: monthOffset base ayına göre; ay geçişi sırasında geri tuşu kaydı ve oklar sync() ile düzeltiliyor. Başka bir yol (ör. arama) sync'ten önce monthOffset okursa bir ay kayabilir.
```

## 11 Aralık gece vardiyası (Claude)
- Gök Olayları: 12 aylık liste yerel takvim gününe bağlandı. Bugünün 00.00'ından gelecek yıl aynı tarihin sonuna dek gösterir (29 Şubat → 28 Şubat). Eskiden aynı gün 00.05'te ve 23.59'da son günün olayları farklı çıkıyordu; artık yılı aşan pencerede son gün hiç görünmüyordu. Ölçüm: eski 24/48, yeni 48/48 (İstanbul, Kiritimati, Honolulu).
- İlişkiler: depolama dolu ya da kapalıyken kişi kaydı hatası artık uyarı olarak görünür; form ve yazılanlar ekranda kalır. Eskiden hiçbir uyarı çıkmıyordu (yakalanmamış hata).
- İlk doğum haritası ve kişi: kaydet → yenile → tekrar aç akışı sentetik misafirle doğru; eksik formun kaydetmemesi beklenen davranış.
- Testler: 413/413 (yeni: dogruluk E8, puruz "gece 11 Ara"). Telefonda ve gerçek hesapla doğrulanmadı.

## 11–12 Aralık devri, tur 1–2 (Codex bağımsız test → Claude düzeltme)
Codex a4a9a57'yi bağımsız doğruladı ve 6 yeni bulgu getirdi; hepsi düzeltildi, her biri için eski kodda başarısız / yenide geçen test var:
1. Ay Defteri: cihazlar arası birleşmede 60.000 harfi aşan döngü kendi yedeğinden geri gelmiyordu → not türleri yedekte 400.000 harfe kadar alınır (yedek B3i).
2. Telefonda aynı gün iki hesabın yedeği aynı geçici dosyaya / paylaşım adresine yazılıyordu → her yedek ayrı geçici klasörde, öncekisi silinir (canli K26c).
3. Kişisel Döngüler: durağanlık yakınında bir tarama adımına sığan iki Jüpiter/Satürn kesinleşmesi atlanıyordu → tepe noktası aranır (dogruluk C1; 60 rastgele haritada eski/yeni fark yok).
4. Paylaşım beklerken hesap değişirse eski hesabın sorulu okuması metin penceresinde ya da görselde çıkabiliyordu → sahip kontrolü (kapanis "Codex 11 Ara b4").
5. Ruh hâli, kart çekme, doğum saati seçimi, silmeler, ev sistemi: depolama hatası sessizdi → yerel kayıt hataları uyarı olarak görünür (puruz "Codex 11 Ara b5").
6. Samoa'nın atlanan gününde 12 aylık liste bir ay erken bitiyordu (dogruluk E9).
Testler: 419/419. Telefonda, gerçek hesapla ve gerçek depolama dolmasıyla doğrulanmadı.

## 11–12 Aralık devri, tur 3–4 (Codex yeniden test → Claude düzeltme)
Codex 7 düzeltmeyi yeniden test etti (5'i kapandı, 4'ü kısmen) ve 6 yeni bulgu getirdi. Hepsi düzeltildi:
- İki sekme: yer yokken bellekte tutulan taslak, yer açılınca öbür sekmenin diskteki taslağını siliyordu → birleşir (taslak T9n).
- Telefonda paylaşım sürerken ikinci yedek/görsel ilk dosyayı siliyordu → yalnız sonuçlanan paylaşımın dosyası silinir (canli K26e).
- Telefon paylaşımı hata verip arada hesap değiştiyse tarayıcı paylaşımına düşülüyordu; çıkış sırasında görsel paylaşılabiliyordu (canli K26f).
- İlişki raporu: saati bilinmeyen doğumda gün içinde duran Merkür 7° sınırını aşarken kavuşum kesin gösteriliyordu (dogruluk C2).
- Efemeris: ilk satırda retro işareti yoktu (puruz N4). Çark: Balık–Koç sınırındaki yakın gezegenler üst üsteydi (neden N3).
- Takvimim: Samoa'nın atlanan günü ertesi günü iki kez gösteriyordu (puruz N5). Kutupta gezegen saatleri uyarısı yanlış sebebi söylüyordu (puruz N6).
- Kişisel döngüler: eşit komşu örnekte de tepe aranır.
Testler: 428/428. Telefonda ve gerçek hesapla doğrulanmadı.

## 11–12 Aralık devri, tur 5–6 (Codex yeniden test → Claude düzeltme)
Codex tur 2 düzeltmelerinden 6'sını kapalı, 3'ünü kısmen buldu ve 10 bulgu getirdi. Hepsi düzeltildi:
- Eşitleme: ağda geciken eski yazım, öbür cihazın sonradan yaptığı silmeyi bulutta ezip rüyayı geri getiriyordu → kayıtlar koşullu yazılır, bulutta daha yenisi varsa üstüne yazılmaz (hesap Z-C3c). Gerçek Supabase'te doğrulanmadı.
- Misafir kayıtlarının aktarımı iki sekmede aynı anda yapılırsa aynı kayıt iki hesaba gidebiliyordu → sekmeler arası kilit (hesap M1b).
- Taslaklar: bellekteki kopya, öbür sekmenin sildiği taslağı geri getiriyordu (taslak T9o).
- Gece yarısından önce açılan Bugün panelinin "Kartını çek" düğmesi yeni güne kart çekiyordu.
- Ay Defteri: ayar kaydedilemezse kurulan bildirimler kalıyordu (canli K27b). İlk açılış: kaldırılan hatırlatma işareti Geri/İleri ile geri geliyordu (canli K30b).
- Kişisel Döngüler aynı kesinleşmeyi iki kez sayabiliyordu (dogruluk C3). Transit ve Zaman Yolculuğu, saatsiz doğumda durağanlık ucunu hesaba katmıyordu (dogruluk C2b).
- Kart görseli çıkış sırasında paylaşılabiliyordu (canli K26g). Arama: sonradan gelen tek sonuç Enter ile açılmıyordu.
Testler: 438/438. Telefonda ve gerçek hesapla doğrulanmadı.

## 11–12 Aralık devri, tur 7–8 (Codex yeniden test → Claude düzeltme)
Codex tur 3 düzeltmelerinden 6'sını kapalı, 4'ünü kısmen buldu (supabase-js 2.120.0 ile koşullu yazımın doğru istekleri ürettiğini sahte ağla doğruladı) ve 10 bulgu getirdi. 9'u düzeltildi:
- Eşitleme: bulut, turda okunduktan sonra değiştiyse (öbür cihaz not yazdı) yazım yapılmaz; yeniden okunup birleşir. Eskiden damgası büyük olan yazım öbür notu düşürüyordu (hesap Z-C3d). Yazılamayan tur en çok üç kez tekrarlanır (hesap Z-C3e).
- Yedek: o gün o saat diliminde var olmayan saatli (yaz saati atlaması) doğum profili sağlam profili ezmiyor (yedek B3j).
- Taslak: bellekteyken silinen, öbür sekmeden gelmiş taslak geri yazılmıyor (taslak T9p).
- Ay Defteri: kapatırken ayar yazılamazsa bildirimler de geri kurulur (canli K27b).
- Kişisel Döngüler: 30 dakika arayla iki ayrı kesinleşme ikisi de sayılır (dogruluk C3b). Burç yorumu: Merkür retrosu durağanlıktan önce gösterilmez.
- Uyum haritası: geç dönen eski şehir araması yeni sonuçları ezmez. Sana özel: saatsiz doğumda kesin olmayan transit "etkin" yazılmaz.
Yapılmadı: cihaz saatleri farklıysa son işlemin kaybolması. Kesin çözüm veritabanı tarafında sürüm ister (supabase/gecis-1-silme.sql taslağı); canlı veritabanı değişikliği senin onayını ister.
Testler: 446/446. Telefonda ve gerçek hesapla doğrulanmadı.

## 11–12 Aralık devri, tur 9–10 (Codex yeniden test → Claude düzeltme)
Codex tur 4 düzeltmelerinden 5'ini kapalı, 4'ünü kısmen buldu ve 10 bulgu getirdi. Hepsi düzeltildi:
- Eşitleme: tur sırasında öbür cihazda yapılan yeni silme, eski yerel hâlle geri alınmıyor (hesap Z-C3f). "Eşitle" deyip bekleyen işlem (ör. misafir aktarımı) tekrar turunun da bitmesini bekliyor (hesap Z-C3g).
- Hesap silme (telefon): kalıcı depodaki kopya silinemezse bir sonraki açılışta geri yüklenmiyor, siliniyor (hesap S6b).
- Yedek: saatsiz profilde o saat diliminde hiç yaşanmamış gün alınmıyor. Doğum saatindeki saniyeler artık hesaba katılıyor (yükselen dakikalar içinde burç değiştirebilir).
- Ay Defteri: kapatırken bildirimler kaldırılamazsa hatırlatma açık kalıyor.
- Akademi: misafirken başlayan testin skoru, arada giriş yapılan hesaba yazılmıyor.
- Samoa'nın atlanan gününde Ay Takvimi günü iki kez göstermiyor, okuma tarihi kaymıyor. Aynı günün okumalarında not düzenlemek sırayı değiştirmiyor. Kart Atlası'nda Büyük Arkana numarasıyla arama çalışıyor.
Testler: 454/454. Telefonda ve gerçek hesapla doğrulanmadı.

## 12 Aralık, tur 11–12 (Codex yeniden test → Claude düzeltme)
Codex tur 5 düzeltmelerinden 6'sını kapalı, 4'ünü kısmen buldu ve 10 bulgu getirdi. Hepsi düzeltildi:
- Hesap silme (telefon): aynı hesapla yeniden girilirse "silinecek" işareti kalkıyor, yeni kayıtlar silinmiyor. İşaret kalıcı depoya beklenerek yazılıyor. Açılışta WebView'da kalan kopya da siliniyor.
- Eşitleme: "Eşitle" deyip bekleyen işlem en çok üç tekrar bekliyor; hesap değişince eski hesabın beklemesine yeni hesabın turu bağlanmıyor.
- Saniyeli doğum saati: kesirli saniyede iki kez yaşanan saat doğru bulunuyor; yerel ortalama saatli eski yedekler (ör. Colombo 1906) reddedilmiyor; saniyeli saat formda saniyesiyle gösteriliyor.
- İlişkilerim: haritası hesaplanamayan kişi düzenlenip silinebiliyor; geç dönen eski şehir araması yeni sonucu ezmiyor.
- Takvim dosyası (ICS): uzun satırlar standarda göre katlanıyor, dosya satır sonuyla bitiyor.
- Erişilebilirlik: çift doğum saati penceresi kapanınca odak Kaydet düğmesine dönüyor; adsız ikinci pencere duyurulmuyor.
- Saatsiz doğumda gün içinde sınıf değiştiren Cazimi/Yanık kesin yazılmıyor. Gece yarısı çizilen mektubun kart düğmesi mektubun gününü taşıyor.
Kalan: kayıt anı (at) olmayan eski yedek okumalarında not düzenlemek aynı gündeki sırayı değiştirebilir (güvenilir yaratılış anı yok).
Testler: 465/465. Telefonda ve gerçek hesapla doğrulanmadı.

## 12 Aralık, tur 13–14 (Codex yeniden test → Claude düzeltme)
Codex tur 6 düzeltmelerinden 5'ini kapalı, 5'ini kısmen buldu ve 10 bulgu getirdi. Hepsi düzeltildi:
- Hesap silme (telefon): iki depodaki "silinecek" listeleri birleştiriliyor; kopya silinemezse uyarı sayfa yenilenmeden önce, onaylanana dek gösteriliyor.
- Eşitleme: hesap değiştikten sonra istenen eşitleme eski hesabın turunu değil kendi turunu bekliyor.
- Tarot: seçili açılıma yeniden dokunmak çekilen kartları silmiyor.
- Transit hatırlatmaları: kapatırken bildirimler kaldırılamazsa ayar açık kalıyor; telefonun saat dilimi değişince alarmlar yeni yerel 09.00'a kuruluyor.
- Bugün paneli gece yarısında tek günü gösteriyor; İlişkilerim'de kesirli saniyeli saat formu engellemiyor.
- Erişilebilirlik: geç açılan pencereler (görsel paylaşımı, Google girişi) kapanınca odak açan düğmeye dönüyor.
- İlk açılış: kaldırılan 09.00 hatırlatma seçimi, doğum haritası adımında uygulama kapanıp açılınca da kapalı kalıyor.
- Ayrıca: kayıt anı olmayan eski okumalarda not düzenlemek aynı gündeki sırayı değiştirmiyor.
Testler: 475/475. Telefonda ve gerçek hesapla doğrulanmadı. Not: klasördeki AyAtlasi-test.apk eski koddan; yeni APK derlenmeli.

## 12 Aralık, tur 15–16 (Codex yeniden test → Claude düzeltme)
Codex tur 7 düzeltmelerinden 8'ini kapalı, 2'sini kısmen buldu ve 9 bulgu getirdi. Hepsi düzeltildi:
- Hesap silme (telefon): ikinci hesap silinirken kalıcı depoda kalmış önceki "silinecek" işareti ezilmiyor.
- Okumalar: başka günde düzenlenmiş eski okuma, not düzenlenince başka Ay döngüsüne taşınmıyor. Takımyıldızım'da yeni aydan saatler önce kaydedilen okuma için "Önceki" düğmesi açık.
- Geleceğe mektup: alarm bir kez kurulamazsa uygulamaya dönünce yeniden kuruluyor.
- Erişilebilirlik: görsel hazırlanırken araya başka tıklama girse de pencere kapanınca odak açan düğmeye dönüyor; çarkta klavyeyle gezegen açınca odak gezegende kalıyor.
- Samoa'da 30 Aralık 2011 notu kendi tarihiyle gösteriliyor. Yıldız yoğunluğu kaydedilemezse ekran kayıtlı değere dönüyor. Düş etiketleri ekrandaki gibi #'li aranabiliyor.
Testler: 484/484. Telefonda ve gerçek hesapla doğrulanmadı.

## 12 Aralık, tur 17–18 (Codex yeniden test → Claude düzeltme)
Codex tur 8 düzeltmelerinden 4'ünü kapalı, 5'ini kısmen buldu ve 5 yeni bulgu getirdi. Hepsi düzeltildi:
- Hesap silme (telefon): "silinecek" listesi kalıcı depodan okunamazsa üzerine yazılmıyor, kullanıcı uyarılıyor.
- Okumalar: tarihsiz eski okumaya düzenlemede kayıt anı yazılmıyor; Takımyıldızım'da "Önceki" yalnız gerçekten önceki döngüde kayıt varsa açık.
- Geleceğe mektup: mühürleme sırasında kurulamayan alarm da sonra yeniden kuruluyor.
- Tarot: depo doluyken yazılamayan yarım okuma, depo düzelince kaydediliyor.
- Sayılar: önceki hesapta elle girilen tarih yeni hesapta görünmüyor. Akademi: skor kaydedilemese de sonuç gösteriliyor.
- Burç "Bu hafta": gök olayları "Gün gün" ile aynı yedi günü kapsıyor.
- Doğum haritası kaydedildikten sonra Geri tuşu taslak uyarısı vermiyor. Pencere kapanınca odak, iş bitmiş eski bir düğmeye dönmüyor.
Testler: 494/494. Telefonda ve gerçek hesapla doğrulanmadı.

## 12 Aralık, tur 19–20 (Codex yeniden test → Claude düzeltme)
Codex tur 9 düzeltmelerinden 7'sini kapalı, 3'ünü kısmen buldu ve 7 yeni bulgu getirdi. Hepsi düzeltildi:
- Misafir aktarımı (telefon): sahiplik bilgisi kalıcı depoya yazılamazsa aktarım yapılmıyor; aynı misafir kaydı iki hesaba birden gidemiyor.
- Yedekten geri yükleme: silinmiş kaydın silme izi korunuyor; eski cihazdaki not eşitlemeyle dirilmiyor. Bozuk biçimli silme listesi üzerine yazılmıyor.
- İlişkilerim: form açıkken başka cihazda yapılan düzeltme (ör. doğum tarihi) yalnız adı değiştirip kaydedince geri alınmıyor.
- Çıkış: oturum kapatma isteği takılsa da ekran en çok birkaç saniye sonra açılıyor.
- Ruh hâli: ekranda bayat kalmış seçim, başka sekmede yapılan yeni seçimi silmiyor.
- Geleceğe mektup: bildirim izni sonradan verilince alarm kuruluyor.
- Takvimim: saat önceki aya dönünce başka aya ait gün ayrıntısı açık kalmıyor. Burç "Bu hafta" Samoa'da aynı günü iki kez göstermiyor. Kilitli düğmeye odak, kilit kalkınca dönüyor.
Testler: 505/505. Telefonda ve gerçek hesapla doğrulanmadı.

## 12 Aralık, tur 21–22 (Codex yeniden test → Claude düzeltme)
Codex tur 10 düzeltmelerinden 6'sını kapalı, 4'ünü kısmen buldu ve 6 yeni bulgu getirdi. Hepsi düzeltildi:
- Misafir aktarımı: aktarım sürerken misafir verileri silinirse kayıt hesaba aktarılmıyor.
- İlişkilerim: "doğum yeri doğru" onayı ve başka cihazda değişen doğum yeri, yalnız adı değiştirip kaydedince geri alınmıyor.
- Çıkış: Google ve oturum kapatma istekleri ikisi birden takılsa da çıkış en çok ~6 saniye.
- Ruh hâli: seçim sırasında gece yarısı geçerse yeni güne kayıt yazılmıyor.
- Silme: aynı okuma iki sekmede silinince silme izi boşalmıyor, eski not dirilmiyor.
- Paylaşım görselleri: uygulama kapanıp açılınca eski geçici görseller de telefondan siliniyor.
- Düş Defteri: tarih bazı saat dilimlerinde bir gün kaymıyor (mektup ve takvim etiketlerinde de); uzun rüya listesinde semboller her çizimde yeniden taranmıyor.
- Ay Defteri: henüz başlamamış döngü "tamamlandı" görünmüyor, evre formu açılmıyor.
- Karşılama turu: yalnız rüya kaydı olan eski kullanıcıya açılmıyor.
Testler: 514/514. Telefonda ve gerçek hesapla doğrulanmadı.

## 12 Aralık, tur 23–24 (Codex yeniden test → Claude düzeltme)
Codex tur 11 düzeltmelerinden 5'ini kapalı, 5'ini kısmen buldu ve yeni bulgularla birlikte 10 madde getirdi. Hepsi düzeltildi:
- Yedek yükleme: yedek, bu cihazda duran bir kaydı silecekse önce soruluyor; vazgeçilirse kayıt kalıyor.
- İlişkilerim: yedekten metin olarak gelen koordinatlarda da yer onayı ve eşitlenen yer korunuyor.
- Günlük hatırlatma: eski plan silinemezse ayar "kapalı" yazılmıyor (her sabah gelmeye devam ederken kapalı görünmüyor).
- Doğum haritası: kutup enlemlerinde gündüz/gece haritası Güneş'in gerçek ufuk yüksekliğiyle belirleniyor.
- Doğum saati: kesirli saniyeli saat (12:00:59.9) yanlışlıkla "yaz saati boşluğu" sayılmıyor.
- Çıkış: cihaz saati geri alınsa da en çok ~6 saniye.
- Ay Defteri: saat kısa süre geri alınınca başlamamış evrenin formu açık kalmıyor (saat geri alma artık 2 sn'den itibaren fark ediliyor).
- Karşılama turu: yarım kalan tur, arada ilk kayıt gelse de yenilemeden sonra yeniden açılıyor.
- Arama: "undefined" / "null" araması boş alanlı kayıtları bulmuyor.
- Düş Defteri: 1000'den fazla rüyada da semboller her çizimde baştan taranmıyor.
Testler: 525/525. Telefonda ve gerçek hesapla doğrulanmadı.

## 12 Aralık, tur 25–26 (Codex yeniden test → Claude düzeltme)
Codex tur 12 düzeltmelerinden 5'ini kapalı, 5'ini kısmen buldu ve 5 yeni bulgu getirdi. Hepsi düzeltildi:
- Doğum saati "ikinci saat" seçimi, başka sekmede güncellenmiş doğum profilini eski hâliyle ezmiyor (veri kaybı).
- Taslak: cihazda yer yokken tek seferde yapıştırılan ilk rüya/mektup taslağı yeniden çizimde kaybolmuyor (veri kaybı).
- Transit bildirimleri: kurulan bildirimler teslim edildikçe sıradakiler kuruluyor; gece yarısını geçen bildirim "Bugün" demiyor.
- Misafir aktarımı: eklenecek kayıt kalmadıysa (hepsi hesaptakiyle çakışıyor) öneri her açılışta çıkmıyor.
- Takımyıldızım: gece yazılan günlük not ertesi günün tarihiyle görünmüyor.
- Yedek onayı: sorulan "N kayıt silinecek" sayısı, geri yüklemenin gerçek sonucuyla birebir aynı (yazmadan ön deneme).
- İlişkilerim: "007" gibi sayısal görünen adlar koordinat gibi karşılaştırılmıyor.
- Günlük hatırlatma: kapatılamayan eski plan, uygulamaya dönünce yeniden silinmeye çalışılıyor.
- Karşılama turu: "Başlayalım" yazılamazsa (yer dolu) tur yenilemede yine açılıyor.
- Düş Defteri: çok büyük defterde (5000+ rüya) semboller her çizimde baştan taranmıyor.
Testler: 534/534. Telefonda ve gerçek hesapla doğrulanmadı.

## 12 Aralık, tur 27–28 (Codex yeniden test → Claude düzeltme)
Codex, tur 13 düzeltmelerinden 6'sını kısmen buldu ve 10 yeni bulgu getirdi. Hepsi düzeltildi:
- Gelecek mektubu: ekranda kalan eski zarfa basmak, başka yerde güncellenmiş mektubu eski hâliyle ezmiyor; açılış günü gelmemişse açılmıyor (veri kaybı).
- Favoriler: kaldırılan favori, 180 günden uzun çevrimdışı kalan cihazdan eşitlemeyle geri gelmiyor (silme izi budansa da).
- Eşitleme: ağda askıda kalan tek istek bütün eşitlemeyi durdurmuyor (en çok 20 sn); hata sonrası kısa aralıkla en çok 3 kez yeniden deneniyor.
- Hesap silme: Google çıkışı takılsa da ekran en çok ~6 sn sonra yenileniyor.
- Okumalar: bayat ekranda favori yıldızına / değerlendirmeye basmak, başka sekmede yapılan aynı seçimi kaldırmıyor.
- Akademi: "Sonraki soru"dan sonra odak yeni sorunun başlığına geçiyor (ekran okuyucu yeni soruyu okur).
- Saklanan notlar: birden çok saklanan not "Sonraki →" ile ilkini silmeden görülebiliyor.
- Hesabım: selamda Ayarlar'daki hitap adı kullanılıyor; misafir kayıt sayısı hesapta zaten olanları saymıyor.
- Dar ekran: boşluksuz çok uzun ad ve şehir adı kartın dışına taşmıyor; seçilen koordinat Türkçe ondalıkla (41,01 · 28,98) yazılıyor.
- Doğum saati "ikinci saat": eski yedekten gelen (zamanı 0) profil başka sekmede silinince geri gelmiyor.
- Taslak: yer yokken değiştirilen eski taslak, başka sekme eski kopyayı silince kaybolmuyor.
- Transit bildirimleri: liste yenilenince bildirimi zaten gitmiş olay ikinci kez kurulmuyor.
- Takımyıldızım: kart ve not etiketinde çekim anı değil kartın kendi günü yazıyor.
- Yedek onayı ön denemesi bozuk kutuda kopya yazmıyor / uyarı çıkarmıyor.
Testler: 549/549. Telefonda ve gerçek hesapla doğrulanmadı.

## 12 Aralık, tur 29–30 (Codex yeniden test → Claude düzeltme)
Codex 10 yeni bulgu getirdi (14. tur düzeltmelerinin kısmen kalan yanları dahil). Hepsi düzeltildi:
- Gizlilik: misafirken Uyum Haritası'na girilen ikinci kişi ve açık kalan "Kişi ekle" formu, hesaba giriş yapılınca yeni hesapta görünmüyor.
- Favoriler: hiç silinmemiş, öbür cihazın görmediği eski favori/değerlendirme artık elenmiyor (silme izleri yaşla değil sayıyla budanıyor; en yeni 300 iz hep kalıyor).
- Mektup ve değerlendirme: kontrol ile yazım arasında başka sekme/eşitleme değiştirirse eski metin geri yazılmıyor, yeni değerlendirme silinmiyor.
- Eşitleme: dönmeyen bulut isteği turu sonsuza dek "sürüyor"da bırakmıyor (25–30 sn); yeniden deneme hakkı hesaba bağlı.
- Hesap silme: telefon deposu yanıt vermese de ekran ~6 sn'de yenileniyor.
- Transit bildirimleri: izin kapalıyken ya da kurulamadığı için gitmemiş bildirim yeniden kuruluyor; saat geri alınınca giden bildirim tekrar gelmiyor; izin reddinde açıklama çıkıyor.
- Taslak: yer yokken art arda değiştirilen taslak kaybolmuyor; saklanan notlarda silmeden sonra sıradaki not gösteriliyor.
- Hesabım: misafir kayıt sayısı, aynı sayıda farklı kayıt gelince de güncelleniyor.
- Günün kartı: gece yarısına denk gelen "Kartımı çek" kartı düğmenin gününe yazıyor; Takımyıldızım'da takvimden atlanan gün (Samoa) doğru yazılıyor.
- Arama: okla seçilen sonuç görünür alana kayıyor; sonuç düğmesindeyken de oklar çalışıyor.
Testler: 562/562. Telefonda ve gerçek hesapla doğrulanmadı.

## 12 Aralık, tur 31–32 (Codex yeniden test → Claude düzeltme)
Codex, 15. tur düzeltmelerinden 4'ünü kapalı, 6'sını kısmen buldu ve 10 bulgu getirdi. 9'u düzeltildi:
- Gizlilik: misafirken bir forma yazılıp kaydedilmemiş bilgi (ör. Uyum Haritası'nda ikinci kişinin adı) ve açık arama, hesaba giriş yapılınca yeni hesabın ekranına taşınmıyor.
- Hesap silme: telefon deposu yanıt vermese de silme ~6 sn'de bitiyor; kopya silinemediyse hesap "silinecek" diye işaretleniyor ve kullanıcı uyarılıyor.
- Eşitleme: yanıtın gövdesi takılan bulut isteği de 25 sn'de kesiliyor.
- Favoriler: silme izlerinin budanması artık cihaz saatine bağlı değil (iki cihaz aynı sonucu üretiyor) ve ayar satırı bulut sınırının (50 KB) altında kalıyor.
- Transit bildirimleri: aynı doğum bilgili başka hesaba geçince plan yenileniyor.
- Tarot: açılım sürerken başka cihazdan gelen "ters kart" ayarı kalan kartları değiştirmiyor.
- Ayarlar: yazılamayan ayarda (yer dolu) hareket kutusu, ev sistemi, ters kart ve ad alanı kayıtlı değere dönüyor, uyarı çıkıyor.
- Hesabım: misafir kayıt sayısı, özel karakterli kimliklerde de doğru güncelleniyor.
- Düş Defteri: "Ata bindim", "atın sırtında" At sembolüne sayılıyor ("atalar" sayılmıyor).
Yapılmadı: web sürümünün internetsiz soğuk açılışı (service worker): yeni özellik; telefon uygulaması dosyaları zaten içinde taşıyor.
Testler: 569/569. Telefonda ve gerçek hesapla doğrulanmadı.

## 12 Aralık, tur 33–34 (Codex yeniden test → Claude düzeltme)
Codex, 16. tur düzeltmelerinden 4'ünü kapalı, 5'ini kısmen buldu ve 5 yeni bulgu getirdi. Hepsi düzeltildi:
- Gizlilik: hesap değişince önceki hesabın açık paylaşım penceresi ve "hangi saat?" penceresi kapanıyor; seçim yeni hesaba yazılmıyor.
- Hesap silme: telefon deposu yanıt vermezse yazılan işaret artık hesaba özel; telefondaki eski "silinecek" listesini ezmiyor. Çıkış beklemesi 2 sn'ye indi.
- Tarot: yarım açılımın taslağı ters kart kuralını da saklıyor; uygulama yeniden açılıp sürdürülünce kural değişmiyor.
- Ayarlar: ad kaydedilemezse alan kayıtlı ada dönüyor.
- Düş Defteri: "Topu atın üst kata" artık At sembolü sayılmıyor.
- Yedek: eski biçimli iki yedekte aynı kimlik farklı türdeki kayda aitse mevcut kayıt ezilmiyor, kullanıcıya bildiriliyor.
- Doğum formu: saat alanı boş başlıyor; saat girmeden ya da "bilmiyorum" seçmeden kaydedilemiyor (önceden 12:00 kesin saat gibi kaydediliyordu).
- Arama: arama sonucundayken Escape yalnız aramayı kapatıyor, alttaki paylaşım penceresi açık kalıyor.
- Burç yorumları: "Sana özel" sekmesindeyken başka burç seçilince o burcun genel yorumu açılıyor.
- Akademi: rehber açılınca klavye odağı başlığa, geri dönünce açan düğmeye gidiyor.
Testler: 577/577. Telefonda ve gerçek hesapla doğrulanmadı.

## 12 Aralık, tur 35–36 (Codex yeniden test → Claude düzeltme)
Codex, 17. tur düzeltmelerinden 6'sını kapalı, 4'ünü kısmen buldu; toplam 10 bulgu. 9'u düzeltildi:
- Gizlilik: hesap değişince misafirin açık karşılama turu (yazılan ad dahil) ve açık kart detayı kapanıyor; misafirin adı yeni hesaba yazılmıyor.
- Hesap silme: telefondaki kopya silinemez ve liste de kalıcı yazılamazsa hesaba özel silme işareti korunuyor; sonraki açılış silinen hesabın kopyasını yüklemiyor.
- Yedek: eski yedekteki başka türden bir silme izi, aynı kimlikli canlı kaydı silmiyor (çakışma sayılıyor).
- Ruh hâli: iki sekmede, kaldırma sürerken diğer sekmede yapılan yeni seçim silinmiyor.
- İlişkilerim: düzenleme sırasında eşitlemeyle birleşen tarih ve saat, iki kez yaşanan bir saate düşerse "Hangi saat?" yeniden soruluyor.
- Gelecek Mektubu: bir kez açılmış mektup, saat dilimi değişip yerel gün geriye düşse de okunuyor.
- Kurtarılan not: Ay Defteri döngüsü, Ay Defteri'ndeki gibi yerel başlangıç gününe göre gösteriliyor.
- Düş Defteri: görünüşü aynı, Unicode biçimi farklı Türkçe etiketler tek filtre oluyor. "Topu bana at!" At sembolü sayılmıyor, "atın üzerinde" sayılıyor.
Bilinçli olarak bırakılan: Zaman Atlası, orb sınırını yaklaşık 0,00001° aşan birkaç saatlik çıkışları tek aralık gösteriyor (günlük tarama). Görünür bir fark yaratmıyor; düzeltmek tarama motorunu değiştirmeyi gerektirir.
Testler: 586/586. Telefonda ve gerçek hesapla doğrulanmadı.

## 12 Aralık, tur 37–38 (Codex yeniden test → Claude düzeltme)
Codex, 18. tur düzeltmelerinden 6'sını kapalı, 3'ünü kısmen buldu ve 6 yeni bulgu getirdi. Hepsi düzeltildi:
- **Eski iPhone uyumluluğu (önemli):** burç sayfası (horoscope.js) ve Düş Defteri, iOS 16.4 öncesi WebView'ın tanımadığı bir düzenli ifade biçimi kullanıyordu. Uygulama iOS 15'i desteklediği için bu telefonlarda iki dosya hiç yüklenmezdi. Biçim kaldırıldı; bir statik test bunun ve iOS 15.4 sonrası birkaç işlevin tekrar girmesini engelliyor.
- Karşılama turu: misafir "Şimdi ekle" ile forma geçtikten sonra hesaba girerse, yeni hesabın turu baştan açılıyor ve misafirin adını yazmıyor.
- İlişkilerim: "Hangi saat?" sorusu açıkken başka yerde değişen ad, saat seçilince geri alınmıyor.
- Düş Defteri: "Topu bana, at!" At sembolü sayılmıyor, "Sana at verdiler" sayılıyor.
- Yedek: Ayarlar'da yedek dosyasının şifresiz olduğu ve mühürlü mektupların metnini de içerdiği yazıyor (yedeğin mektubu geri getirebilmesi için metni taşıması gerekiyor).
- Doğum haritası: kaydedilmemiş değişiklik varken zodyak değiştirilirse sayfa yenilenmeden önce soruluyor; vazgeçilince yazılanlar duruyor.
- Hatırlatma: kapatılırken ayar yazılamazsa alarm kayıtlı ayara göre yeniden kuruluyor.
- Şans Noktası: kutup enlemlerinde gündüz/gece, "Harita yapısı" kartıyla aynı şekilde Güneş'in gerçek yüksekliğinden belirleniyor.
- Ay Defteri: yazısı kalmamış geçmiş döngü arşivde boş düğme olarak görünmüyor.
- Okumalar: kart ve favori filtrelerinin kesişimi boşsa "eşleşen okuma yok" yazıyor ve filtreleri kaldırma düğmesi çıkıyor.
Testler: 595/595 (puruz dosyasının süre sınırı 400→600 sn; dosya ayrıca 156/156). Telefonda ve gerçek hesapla doğrulanmadı.

## 12 Aralık, tur 39–40 (Codex yeniden test → Claude düzeltme)
Codex, 19. tur düzeltmelerinden 5'ini kapalı, 5'ini kısmen buldu ve 9 yeni bulgu getirdi. Hepsi düzeltildi:
- **Veri kaybı (önemli):** uygulama açılırken telefon deposundan tek bir okuma hata verirse geri yükleme yarıda kalıyor, ardından otomatik bir yazım misafirin telefondaki bütün kayıtlarını eziyordu. Artık her kayıt ayrı okunuyor, bir kez yeniden deneniyor. Okunamayan kaydın telefondaki kopyasının üstüne o açılışta yazılmıyor.
- **iOS 15.0–15.4:** hesap geçişi/çıkış sırasındaki ekran kilidi (inert) bu sürümlerde çalışmıyordu; taklidi eklendi. Menü açıkken alt sekmeleri gizleyen kural, `:has()` ile aynı satırda olduğu için yok sayılıyordu; ayrıldı ve statik testle korunuyor.
- Uzun, boşluksuz mektup/rüya metni dar ekranda kartı taşırmıyor.
- İlişkilerim: "Hangi saat?" açıkken yalnız depoda değişen ad da geri alınmıyor.
- Hatırlatma: geri kurulum da hata verirse uygulamaya dönüşte yeniden deneniyor.
- Şans Noktası açıklaması, hesapla aynı gündüz/gece kararını söylüyor.
- Ay Defteri: arşivden açılıp boşaltılan döngünün düğmesi hemen kalkıyor.
- Düş Defteri: "Topu bana at lütfen!" At sembolü sayılmıyor.
- Klavye: Hesaplayıcı ve Gök Olayları'nda seçim yapınca odak düğmede kalıyor (genel çözüm: yeniden çizimde silinen düğmenin eşi bulunur); seçili durum `aria-pressed` ile bildiriliyor.
- Takımyıldızım: yakın yıldızların dokunma alanları birbirinin ortasını örtmüyor.
- Gök Olayları: gündönümü metni gün uzunluğunu yarımküreyle söylüyor (Sydney'de yanlış anlatıyordu).
- Lacivert palette menü grup başlıklarının kontrastı 4,5:1'in üstüne çıktı (opaklık .8 → .92).
- Anın haritası: 60 günlük açı listesi kısaltıldıysa başlık "en yakın 14 (toplam N)" diyor.
Testler: 605/605. Telefonda (özellikle iOS 15 cihazında) ve gerçek hesapla doğrulanmadı.

## 12 Aralık, tur 41–42 (Codex son doğrulama → Claude düzeltme)
Codex, 20. tur düzeltmelerinin çoğunu kapalı buldu; 4 kısmen kalan bulgu getirdi. Hepsi düzeltildi:
- **Veri kaybı (önemli):** açılışta telefon deposundaki kutu okunamadıysa o oturumda yazılanlar, sonraki açılışta telefondaki eski kayıtlarla birleştiriliyor. Önceden ikinci açılışta eski kayıtlar siliniyordu.
- İlişkilerim: ilk "Hangi saat?" sorusu açıkken başka sekmede değişen ad da korunuyor (güncel hâl depodan okunuyor).
- Klavye odağı: yeniden çizimde odak yalnız aynı metinli düğmeye geri veriliyor; aynı sıradaki başka şehir sonucuna kaymıyor.
- Takımyıldızım: dar ekranda büyütülen dokunma alanı artık CSS'ten değil koddan geliyor; komşu yıldızın ortasını örtmüyor.
Testler: 608/608. Telefonda (özellikle iOS 15 cihazında) ve gerçek hesapla doğrulanmadı.

## 12 Aralık öğleden sonra — Gök Olayları 12 ay sınırı
- Tek kural: bugün yerel 00.00 dahil, gelecek yıl aynı günün yerel 00.00'ı hariç (yıldönümü günü artık listede değil). 29 Şubat → 1 Mart 00.00 (28 Şubat dahil). Samoa'nın atlanan günü 31 Aralık 00.00'a, gece yarısı atlanan yaz saati günü ilk var olan ana kayar.
- Testler: dogruluk E8 yeni kurala göre (4 Şubat 2025 Venüs geçişi örneği dahil), yeni E8b (29 Şubat, Santiago, Samoa); puruz son-gün testi uyarlandı. Eski kodda E8/E8b kırmızı.
- İlgili dosyalar: dogruluk 33, saatsiz 46, hesap 132, kapanis 29, puruz 166 — 406/406. Tam takım çalıştırılmadı. Telefonda ve gerçek hesapla doğrulanmadı.

## 15 Aralık gece — beta kapanışı
- Takımyıldızım: Codex yaması (seçili yıldız aria-pressed ile bildirilir, gök görseli role=group). 320/390 px klavye testi.
- Çift kayıt: aynı rüya/mektup/tarot taslağı iki sekmede aynı içerikle kaydedilince tek kayıt; içerik farklıysa ikisi de korunur.
- Telefon deposu yüklenirken ekran "henüz kayıt yok" demez ("Kayıtların yükleniyor…"); depo okunamazsa uyarı çıkar, kayıtlar silinmez.
- Elle (localhost, sentetik misafir): temiz misafirde 22 ekran hatasız, örnek kayıt sızıntısı yok; Günlük/İlişkiler çift tıklama ve depolama hatası sonrası tek kayıt, yenilemede doğru.
- Testler: 613/613. Telefonda ve gerçek hesapla doğrulanmadı.

## 15 Aralık 03:40 — Codex doğrulama 2 düzeltmeleri
- Taslak kimliği güvenli: eşzamanlı farklı kayıtlar ezilmez (koşullu yazım); yalnız etiket ya da yol adı farkı da ayrı kayıt sayılır.
- Kısmi depo hatasında yeniden deneme çift kayıt açmaz (koruma işareti veriden önce yazılır).
- Telefon deposu yanıt vermezse açılış 8 sn sonra sürer ("yükleniyor"da takılmaz).
- Başka hesabın okunamayan anahtarı gereksiz uyarı çıkarmaz.
- Testler: 614/614. Telefonda ve gerçek hesapla doğrulanmadı.

## 15 Aralık 04:20 — Codex doğrulama 3 düzeltmeleri
- Telefon deposunun geç yanıtı (8 sn sınırından sonra) o arada yazılan kaydı ezmez, birleşir.
- Aynı mektup iki sekmede mühürlenince taslak temizlenir; mektup silinince metni taslaktan geri gelmez.
- Testler: 616/616. Telefonda ve gerçek hesapla doğrulanmadı.

## 15 Aralık 04:55 — Codex doğrulama 4 düzeltmesi
- Geç gelen telefon deposu yanıtı birleştirilirken eski ayarlar (favori, değerlendirme, tema) yeni kutunun varsayılanlarıyla ezilmez; alan alan birleşir.
- Testler: 616/616. Telefonda ve gerçek hesapla doğrulanmadı.

## 15 Aralık 05:40 — Son beta kapısı
- Codex son kapı (temiz misafir, çift kayıt, İlişkiler, beş sekme) temiz; tek bulgu düzeltildi: telefon deposu 8 sn'den geç yanıt verirse ekran yenilemeden kayıtları gösterir.
- Android debug derlemesi yerelde başarılı. iOS derlemesi Linux'ta yapılamadı.
- Testler: 617/617. Telefonda ve gerçek hesapla doğrulanmadı.

## 15 Aralık 06:20 — Geç yükleme tazelemesi açık formu korur
- Telefon deposu geç yanıt verdiğinde ekran tazelenir, ama kişi o sırada doğum formuna ya da Ayarlar'a yazıyorsa yazı silinmez; tazeleme yazı bitince olur.
- Testler: 617/617. Telefonda ve gerçek hesapla doğrulanmadı.

## 15 Aralık 07:00 — Geç yükleme tazelemesi sadeleştirildi
- Telefon deposu geç yanıt verdiğinde ekran, kişi bir yazı alanındayken beklemeli; alandan çıkınca tazelenir ve "Telefondaki kayıtların yüklendi." der. Çift doğum profili ve eski kalan Ayarlar sorunu yok.
- Bilinen sınırlama: depo 8 sn'den geç yanıt verirken boş görünen doğum formuna yazılıp alandan çıkılırsa form telefondaki kayıtlı profille dolar (kaydedilmemiş yazı gider).
- Testler: 617/617. Telefonda ve gerçek hesapla doğrulanmadı.

## 15 Aralık 07:35 — Geç yüklemede doğum profili tek kalır
- Telefon deposu geç yanıt verirken doldurulup gönderilen doğum formu, depodaki kayıtlı profili günceller; ikinci profil açılmaz.
- Yıldız yoğunluğu kaydırıcısı odaktayken ekran tazelemesi beklemez.
- Testler: 617/617. Telefonda ve gerçek hesapla doğrulanmadı.

## 15 Aralık 08:20 — Doğum profili: iki sekme regresyonu kapandı
- Depodan profil okuma yalnız ekranda hiç profil yokken yapılır; başka sekmede yeniden oluşturulan profilin üstüne eski form yazılmaz.
- Bilinen sınırlama (önceki adaylarda da vardı, veri kaybı değil): telefon deposu 8 sn'den uzun hiç yanıt vermezken doğum formu kaydedilirse, depo sonra yanıt verince görünmeyen ikinci profil kalabilir; en yenisi gösterilir.
- Testler: 618/618. Telefonda ve gerçek hesapla doğrulanmadı.

## 15 Aralık 09:20 — Başka sekmede silinen doğum profili geri gelmez
- Ekrandaki doğum profili başka sekmede silindiyse eski form onu geri getirmez, ikinci profil açmaz; ekran tazelenir ve kişiye söylenir.
- Testler: 618/618. Telefonda ve gerçek hesapla doğrulanmadı.

## 15 Aralık 10:25 — Saat seçimi açıkken silinen profil geri gelmez
- "İkinci saat" seçimi açıkken başka sekmede silinen doğum profili seçimden sonra geri gelmez; silinme denetimi seçimden sonra yapılır.
- Testler: 619/619. Telefonda ve gerçek hesapla doğrulanmadı.

## 15 Aralık 12:20 — Geniş beta avı: 4 eski hata kapandı
- Gizlilik: çıkışta telefondaki hesap/oturum kopyası silinemezse önceki hesap sonraki açılışta geri açılmaz; kopya her açılışta yeniden silinir.
- Doğum profili iki sekme: eski form başka sekmedeki düzeltmeyi ezmez; profil yokken iki sekmeden tek profil kalır.
- Misafir verisini silme, telefon deposu yanıt vermezse takılmaz; uyarı çıkar.
- Testler: 622/622. Telefonda ve gerçek hesapla doğrulanmadı.

## 15 Aralık 13:08 — Codex b15 bulguları kapandı
- Açılışta telefondaki silme yanıt vermese de öbür hesabın kutusu, ayarı ve oturumu yüklenir.
- Eşitleme ekranı tazelerken açık formda yalnız kişinin değiştirdiği alanlar korunur; değiştirilmemiş alan yeni değeri gösterir, eski değer kaydedilip onu ezmez.
- Ekranda profil yokken depoda kayıtlı profil bulunursa doğum formu sessizce yazmaz; ekran onu gösterir ve söyler.
- Testler: 623/623. Telefonda ve gerçek hesapla doğrulanmadı.

## 15 Aralık 14:32 — Yer alanları birlikte korunur
- Eşitleme ekranı tazelerken şehir, enlem, boylam ve saat dilimi birlikte korunur; şehir ile saat dilimi kopmaz.
- Testler: 623/623. Telefonda ve gerçek hesapla doğrulanmadı.

## 15 Aralık 15:36 — Codex b17 bulguları ve hitap adı
- Listeden seçilmeden yazılan şehir adı, eşitleme sonrası eski koordinatlarla kaydedilmez; konum doğrulaması durdurur.
- Koordinatı eksik yedek satırı kayıtlı doğum yerini silmez.
- Eski sürüm Ay Defteri yedeği aynı döngüyü ikiye bölmez; evre notu bu döngüde görünür.
- Ayarlar'da hitap adı yazılırken eşitleme başka ad getirse de yazılan kaybolmaz.
- Testler: 625/625. Telefonda ve gerçek hesapla doğrulanmadı.

## 15 Aralık 16:15 — Codex b18 bulguları
- Hitap adı yalnız gerçekten yazıldıysa korunur; yazmadan odaktayken eşitlenen ad kalır.
- Ay Defteri: bu döngüye kayıtta aynı döngünün eski kimlikli kaydı katılır ve kaldırılır; temizlenen not geri gelmez, arşivde döngü bölünmez.
- Testler: 625/625. Telefonda ve gerçek hesapla doğrulanmadı.

## 15 Aralık 19:50 — Ay Defteri eski yedek yaması (Codex, debfe115 tabanı)
- Eski sürüm yedeğindeki aynı yeni ayın yerel gün kimlikli kaydı geri yüklemede UTC kimliğine eşlenir; iki ayrı not birleşir, hiçbiri kaybolmaz. Yalnız storage.js ve index.html (storage.js?v=54).
- Yama SHA-256 9696b40d…cd28; git apply --check geçti, olduğu gibi uygulandı, ek düzeltme yazılmadı.
- Arayüz senaryosu (gerçek dosya seçici): yamasız debfe115'te not kayboluyor; yamalıda iki not görünür, değiştirmeden kaydet + yeniden açınca kalır, ikinci yükleme çoğaltmaz, bilerek silinen not dönmez.
- Testler: 625/625. Telefonda ve gerçek hesapla doğrulanmadı.
