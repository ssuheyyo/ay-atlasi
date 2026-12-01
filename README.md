# Ay Atlası ✦

Tarot ve astroloji için Türkçe, tarayıcıda çalışan bir web uygulaması. Görsel çerçevesi kullanıcının Piksel Defter projesindeki manzara temalarından uyarlanmıştır. Planlayıcı özellikleri bu uygulamada yer almaz.

## Canlı site

https://ssuheyyo.github.io/ay-atlasi/

Siteyi misafir olarak kullanmak için GitHub hesabı, giriş veya bilgisayarınızda açık bir sunucu gerekmez. GitHub Pages üzerinde yayımlanır.

## Bölümler

- Tarot: Ay Atlası'nın 78 kartlık özgün vintage destesi, soru alanı, animasyonlu karıştırma, karmayı durdurma, üç kart seçme ve çevirme.
- Klasik okuma: Kartlar açılınca Türkçe düz kart anlamları gösterilir.
- Yorumcu masası: Kart resimleri ve adları görünür, hazır anlamlar gizlidir.
- Kart Atlası: 78 özgün kartı arama, gruba göre süzme ve ayrıntılı inceleme.
- Günün kartı: Her gün bir kart seçme; kullanıcı adıyla kişisel karşılama.
- Gökyüzü: Seçilen gündeki Güneş, Ay ve gezegen konumları, Ay evresi, güncel açılar, geri hareketler ve doğum haritası varsa yakın transitler.
- Ay takvimi: Yaklaşık Ay evresi, aydınlanma oranı ve Ay burcuyla 30 günlük görünüm.
- Doğum haritası: Tarih, yerel saat, doğum yeri, koordinatlar ve saat dilimiyle gezegenler, yükselen, MC, 12 tam burç evi ve başlıca açılar.
- Astro hesaplar: Güneş, Ay, yükselen, Merkür, Venüs, Mars, Jüpiter, Satürn, MC ve doğum Ay evresi.
- Uyum haritası: İki kişinin seçili gezegenleri arasındaki ana açılar.
- Okumalar: Tarot açılımlarını kişisel notlarla tarayıcıda saklama; JSON yedek alma ve geri yükleme.
- Görünüm: Üç renk paleti, animasyon ve yıldız yoğunluğu ayarları.
- Hesap: Google ile giriş (isteğe bağlı). Giriş yapanların kayıtları telefon uygulaması ve web sitesi arasında otomatik eşitlenir. Misafir olarak her şey kullanılabilir. Hesap ve tüm veriler Hesabım sayfasından kalıcı olarak silinebilir.

## Veri ve hesaplama

Astronomik konumlar tarayıcıda Astronomy Engine ile hesaplanır. Tropikal zodyak ve tam burç ev sistemi kullanılır. Doğum yeri araması Open-Meteo geocoding servisini kullanır; konumu elle girme seçeneği vardır. Astrolojik ve tarot yorumları keşif amaçlıdır.

Kayıtlar her zaman önce kullanılan cihazda (tarayıcının localStorage alanında; uygulamada ayrıca telefonun kalıcı deposunda) tutulur. Google ile giriş yapan kullanıcıların kayıtları Supabase (PostgreSQL) veritabanında eşitlenir. Tablolarda satır düzeyinde güvenlik (RLS) açıktır; her kullanıcı yalnızca kendi kayıtlarını okuyup yazabilir. Aynı kayıt iki cihazda değiştiyse en son değiştirilen geçerli olur; silinen kayıtlar da silindi işaretiyle eşitlenir.

Google girişi tarayıcıda Google Identity Services, uygulamada telefonun Google hesap seçicisiyle yapılır; Google'ın verdiği kimlik belgesi Supabase'e iletilir. Şifreler hiçbir yerde saklanmaz. `auth-config.js` içindeki Google istemci kimlikleri ve Supabase publishable anahtarı halka açık istemci bilgileridir; veri erişimini güvenlik kuralları sınırlar. Veritabanı kurulumu uygulama deposundaki `supabase/kurulum.sql` dosyasındadır.

İlk Google girişinde bu tarayıcıdaki misafir kayıtları ve sitenin eski (Firebase) sürümünden kalan yerel kayıtlar otomatik olarak hesaba aktarılır.

## Görsel kaynaklar

Kart resimleri, klasik tarot sembolizminden ilham alınarak Ay Atlası için hazırlanmış özgün vintage bir desteye aittir.

## Yerel önizleme

Bu klasörde Python ile statik bir sunucu açın: python -m http.server 8765

Ardından http://127.0.0.1:8765/ adresini açın.
