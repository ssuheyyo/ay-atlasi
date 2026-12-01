/*
 * Google ile giriş kimlikleri (Google Cloud Console → APIs & Services → Credentials).
 *
 * googleWebClientId : "Web application" türündeki OAuth istemcisinin kimliği.
 *                     Android bunu kullanır (Credential Manager, kimlik belgesinin
 *                     "kime" verildiğini bu kimlikle belirler). iOS'te de sunucu kimliği olarak geçer.
 * googleIosClientId : "iOS" türündeki OAuth istemcisinin kimliği (Bundle ID: io.github.ssuheyyo.ayatlasi).
 *
 * "Android" türündeki istemcinin kimliği buraya YAZILMAZ; o sadece Google Cloud'da
 * paket adı + SHA-1 parmak iziyle kayıtlı durur ve uygulamanın imzasını doğrular.
 *
 * Bu kimlikler gizli değildir (her uygulamanın içinde açıkça bulunur); şifre veya
 * anahtar değildirler.
 */
window.AY_AUTH_CONFIG = {
  googleWebClientId: '262897975971-8it58vaseejb9ck4cm72or3jqimb58sj.apps.googleusercontent.com',
  googleIosClientId: '262897975971-43lfi6720og2r264kdbdbgqmh7oalp3d.apps.googleusercontent.com',
  // Supabase (eşitleme): Project Settings → API. "Publishable / anon" anahtarı gizli değildir;
  // verileri satır düzeyinde güvenlik (RLS) korur. Boşsa eşitleme kapalıdır, uygulama yine çalışır.
  supabaseUrl: 'https://syxehwykqcbocifvravk.supabase.co',
  supabaseKey: 'sb_publishable_rpwKZR5G2sNZv3N0pvee7A_IbA_BQtn'
};
