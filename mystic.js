const signs = [
  ['Koç','♈\uFE0E','ateş','Öncü','cesaret, başlangıç ve doğrudan hareket'],['Boğa','♉\uFE0E','toprak','Sabit','istikrar, duyular ve güven'],['İkizler','♊\uFE0E','hava','Değişken','merak, iletişim ve seçenekler'],['Yengeç','♋\uFE0E','su','Öncü','aidiyet, sezgi ve korunma'],
  ['Aslan','♌\uFE0E','ateş','Sabit','yaratıcılık, görünürlük ve yürek'],['Başak','♍\uFE0E','toprak','Değişken','düzen, özen ve iyileştirme'],['Terazi','♎\uFE0E','hava','Öncü','denge, ilişki ve adalet'],['Akrep','♏\uFE0E','su','Sabit','derinlik, dönüşüm ve içgörü'],
  ['Yay','♐\uFE0E','ateş','Değişken','arayış, öğrenme ve ufuk'],['Oğlak','♑\uFE0E','toprak','Öncü','sorumluluk, yapı ve emek'],['Kova','♒\uFE0E','hava','Sabit','özgünlük, topluluk ve değişim'],['Balık','♓\uFE0E','su','Değişken','hayal, empati ve akış']
];
const planets = [
  ['Sun','Güneş','☉\uFE0E','öz kimlik, canlılık ve irade'],['Moon','Ay','☽\uFE0E','duygusal ihtiyaç ve iç ritim'],['Mercury','Merkür','☿\uFE0E','düşünce, söz ve öğrenme'],['Venus','Venüs','♀\uFE0E','sevgi dili, değerler ve yakınlık'],['Mars','Mars','♂\uFE0E','eylem, arzu ve cesaret'],['Jupiter','Jüpiter','♃\uFE0E','büyüme, anlam ve fırsatlar'],['Saturn','Satürn','♄\uFE0E','sınırlar, sorumluluk ve ustalık'],['Uranus','Uranüs','♅\uFE0E','özgürlük, yenilik ve kırılma'],['Neptune','Neptün','♆\uFE0E','hayal, sezgi ve çözülme'],['Pluto','Plüton','♇\uFE0E','güç, derin dönüşüm ve bırakma']
];
const houseTopics = ['Benlik ve ilk izlenim','Kaynaklar ve özdeğer','İletişim ve yakın çevre','Ev ve kökler','Yaratıcılık ve keyif','Gündelik yaşam ve sağlık','İlişkiler ve ortaklık','Paylaşım ve dönüşüm','İnançlar ve uzak ufuklar','Meslek ve görünürlük','Arkadaşlar ve gelecek','Bilinçdışı ve dinlenme'];
const major = [
  ['Deli','✦','Yeni bir yol çağırıyor. Merakını koru; ilk adımı atarken yanına ne aldığını da fark et.'],['Büyücü','✧','Elindeki araçlar yeterli olabilir. Niyetini açık bir eyleme dönüştür.'],['Başrahibe','☽','Yanıtı hemen zorlamak yerine sezgini dinle. Sessizlik de bilgi taşır.'],['İmparatoriçe','❀','Büyüyen şeye alan aç. Yaratıcılık, bakım ve bereket birlikte çalışır.'],['İmparator','♜','Yapı kurmak özgürlük sağlayabilir. Sınırlarını ve sorumluluğunu netleştir.'],['Aziz','✤','Gelenek ve öğretmenler yol gösterebilir; hangi inancın sana ait olduğunu sor.'],['Âşıklar','♡','Bir seçim değerlerinle uyum istediğinde ilişki kadar dürüstlük de önemlidir.'],['Savaş Arabası','♞','Yön belirle ve kararlılıkla ilerle. Farklı dürtüleri aynı yola topla.'],['Güç','♌\uFE0E','Yumuşak cesaret kalıcıdır. Zor bir duyguyu bastırmadan taşıyabilirsin.'],['Ermiş','✢','Kendi ışığını duymak için geri çekil. Aradığın bilgelik iç gözlemle belirir.'],['Kader Çarkı','☸','Döngü değişiyor. Kontrol edebildiğin yanıtı seç, değişime yer bırak.'],['Adalet','⚖','Sonuçlarla yüzleşme zamanı. Kararında dengeyi ve gerçeği gözet.'],['Asılan Adam','◇','Bakış açını değiştir. Beklemek bazen daha doğru bir hareketin hazırlığıdır.'],['Ölüm','✹','Bir biçim sona ererken başka bir alan açılır. Eskiyi bırakmaya izin ver.'],['Denge','♧','Ölçülü bir birleşim arıyorsun. Uçlar arasında kendi ritmini bul.'],['Şeytan','⛓','Seni tutan bağı dürüstçe gör. Alışkanlıkların üzerindeki seçme gücünü hatırla.'],['Kule','♜','Sarsılan yapı gerçeği görünür kılar. Sağlam olmayanı yeniden kurabilirsin.'],['Yıldız','☆','Umudu küçük ve somut biçimde besle. İyileşme kendi hızında ilerler.'],['Ay','☾','Her şey net görünmeyebilir. Belirsizlikte sezgiyi gerçeklerle birlikte yokla.'],['Güneş','☼','Açıklık ve canlılık artıyor. Sevincini paylaşmak için kendine izin ver.'],['Mahkeme','♬','Eski bir çağrı yeniden duyuluyor. Geçmişi değerlendirip bilinçli seçim yap.'],['Dünya','◎','Bir döngü tamamlandı. Öğrendiklerini onurlandır ve yeni eşiği gör.']
];
const suitData = [
  ['Değnek','♧','ateş','eylem, ilham ve yaratma'],['Kupa','♡','su','duygu, bağ ve sezgi'],['Kılıç','⚔','hava','zihin, karar ve hakikat'],['Tılsım','◇','toprak','beden, emek ve kaynaklar']
];
const ranks = ['As','İkili','Üçlü','Dörtlü','Beşli','Altılı','Yedili','Sekizli','Dokuzlu','Onlu','Uşak','Şövalye','Kraliçe','Kral'];
const rankMeanings = [
  'yeni bir başlangıç ve saf potansiyel','iki seçenek arasında denge ve karar','işbirliğiyle görünür büyüme','temel kurma ve elde olanı koruma','sürtüşme, eksiklik veya değişim ihtiyacı','verme, alma ve yeniden uyum','sabırla değerlendirme ve duruşunu savunma','hareket, çalışma ve beceriyi geliştirme','birikimin sonucunu görme ve öz yeterlik','döngünün doruğu ve taşıdığın yükü fark etme','merakla öğrenme ve ilk haber','hedefe doğru atılma ve cesaret','olgun sezgiyle besleme ve koruma','ustalıkla yön verme ve sorumluluk'
];
const suitMeanings = [
  [
    'İlhamın ilk kıvılcımı beliriyor; fikri küçük bir denemeye dönüştür.', 'İki yol önünde açılıyor. Hevesini yön ve öncelikle buluştur.', 'Bir girişim görünür olmaya başlıyor; ufka bakarken bugünkü emeği unutma.', 'Başardığını kutla. Güvenli bir alan kurmak da yolun parçası.', 'Fikir ayrılıkları enerjini dağıtabilir; mücadele etmeye değer olanı seç.', 'Emeğinin fark edilmesi cesaret verebilir. Alkışın yanında ekip emeğini de gör.', 'Kendi duruşunu koru; sınırlarını savunurken esnekliği kaybetme.', 'Haberler ve hareket hızlanıyor. Hazırlığınla fırsat arasında denge kur.', 'Yorulmuş olsan da deneyimin seni taşıyor. Son bir sınır koyman gerekebilir.', 'Çok fazla yükü tek başına taşımaya çalışma; görevi böl veya yardım iste.', 'Yeni bir yaratıcı fikir keşif istiyor. Merakını uygulamayla sınayabilirsin.', 'Tutkun güçlü; aceleye kapılmadan yönünü seç.', 'Yaratıcı güvenin başkalarına da alan açabilir. Sıcaklığını koru.', 'Büyük resmi gör ve adım at. Liderlik sorumlulukla tamamlanır.'
  ],[
    'Yeni bir duyguya kalbin açılıyor. Ne hissettiğine acele etmeden bak.', 'Karşılıklı bağ dürüst bir konuşmayla derinleşebilir.', 'Paylaşılan sevinç ve dostluk bir destek ağı kuruyor.', 'İçine çekilip seçenekleri tartıyorsun. Önündeki teklifi gerçekten görüyor musun?', 'Bir kayıp can yakabilir; ayakta kalan bağları fark etmek iyileşmeye alan açar.', 'Geçmişten gelen bir anı kalbini yumuşatıyor. Nostaljiyi bugüne nazikçe taşı.', 'Hayaller çok; hangisi değerlerinle uyumlu, hangisi yalnızca kaçış?', 'Duygusal olarak dolmayan bir yerden uzaklaşma isteğini dinle.', 'Bir dileğin gerçekleşse de gerçek doyumun nereden geldiğini sor.', 'Aidiyet ve birlikte kurulan huzur görünür. Bu bağı besleyen emeği hatırla.', 'Hassas bir haber veya yeni bir yakınlık doğabilir. İçtenliğini saklama.', 'Duygularını ifade et; ideal ile gerçek arasındaki mesafeyi de gör.', 'Şefkatin güçlü. Başkasını dinlerken kendi sınırlarını da duy.', 'Duygulara yer açıp onlarla yön verebilirsin; sakinlik bastırmak değildir.'
  ],[
    'Net bir fikir keskinleşiyor. Hakikati söylerken kullandığın tonu seç.', 'Karar vermemek de bir karardır. Görmek istemediğin bilgiyi nazikçe aç.', 'Acı veren bir gerçek ortaya çıkabilir; iyileşme inkârla başlamaz.', 'Zihninin dinlenmeye ihtiyacı var. Bir adım geri çekilmek açıklık sağlar.', 'Haklı çıkma isteği ilişkiyi yorabilir. Hangi zaferin bedeli fazla?', 'Zor bir kıyıdan uzaklaşıyorsun. Geçişte desteği kabul et.', 'Strateji ve mahremiyet önemli; gizlilik ile kaçınmayı ayır.', 'Sıkışmış hissedebilirsin. Hangi sınır gerçek, hangisi korkunun sesi?', 'Kaygı gece büyüyebilir. Düşünceyi olgudan ayırıp destek ara.', 'Bir düşünce döngüsü sona eriyor. Dinlenip yeni başlangıca yer aç.', 'Meraklı bir soru gerçeği aydınlatır. Duyduklarını doğrula.', 'Söz ve eylem hızlanıyor. Keskinliğini amaçla dengele.', 'Açık görüşün güçlü; sınırlarını şefkatten koparmadan söyle.', 'Mantıkla yön ver. Adil karar için hem veriyi hem insanı gör.'
  ],[
    'Somut bir fırsat beliriyor; onu büyütecek ilk alışkanlığı seç.', 'Zaman ve kaynaklar arasında denge kurman gerekiyor. Ritmini sadeleştir.', 'Bir beceri ortak emekle gelişiyor. Geri bildirime açık kal.', 'Güvenlik isteği anlaşılır; elde tutmakla akışı tıkamayı ayır.', 'Maddi veya bedensel zorlanma yalnız taşınmak zorunda değil. Destek iste.', 'Verme ve alma dengesi gündemde. Yardımın koşullarını açık konuş.', 'Ektiğinin olgunlaşması zaman alıyor. Süreci gözden geçir, acele hüküm verme.', 'Tekrar ve dikkat ustalığa dönüşüyor. Küçük beceriyi işle.', 'Emeklerin kendine ait bir alan kuruyor. Kazanımın tadını çıkar.', 'Uzun vadeli güven ve miras teması var. Bugünkü seçim geleceği etkiler.', 'Pratik bir öğrenme fırsatı geliyor. Deneyerek ilerle.', 'Yavaş ama tutarlı adım güvenilir sonuç verir.', 'Kaynaklarına ve bedenine özen göster. Bolluk bakım ile sürer.', 'Planı somutlaştırıp sorumluluk al. Sağlam yapı esnekliğe de ihtiyaç duyar.'
  ]
];
const deck = [
  ...major.map(([name,symbol,meaning],i)=>({id:'M'+i,name,symbol,meaning,group:'Büyük Arkana',number:i===0?'0':String(i)})),
  ...suitData.flatMap(([suit,symbol,element,domain],s)=>ranks.map((rank,i)=>({id:`S${s}-${i}`,name:`${suit} ${rank}`,symbol,group:suit,number:String(i+1),meaning:`${suitMeanings[s][i]} ${suit} grubu ${domain} alanını simgeler; sorundaki somut karşılığını düşün.`})))
];
const majorArt=['Fool','Magician','High_Priestess','Empress','Emperor','Hierophant','Lovers','Chariot','Strength','Hermit','Wheel_of_Fortune','Justice','Hanged_Man','Death','Temperance','Devil','Tower','Star','Moon','Sun','Judgement','World'];
const suitArt=['Wands','Cups','Swords','Pents'];
for(const card of deck){const majorMatch=/^M(\d+)$/.exec(card.id);if(majorMatch){const n=Number(majorMatch[1]);card.image=`./tarot-art/${String(n).padStart(2,'0')}_${majorArt[n]}.jpg`}else{const minorMatch=/^S(\d+)-(\d+)$/.exec(card.id);card.image=`./tarot-art/${suitArt[Number(minorMatch[1])]}${String(Number(minorMatch[2])+1).padStart(2,'0')}.jpg`}}
const mystic = { mode:'classic', spreadType:'three', optA:'', optB:'', stage:'ready', question:'', note:'', spread:[], selected:[], revealed:false, savedId:null, cityResults:[], location:null, chart:null, transitDate:today(), calculator:'venus' };
const norm = n => ((n % 360) + 360) % 360;
const signIndex = n => Math.floor(norm(n)/30);
const signText = n => {const i=signIndex(n);return `${signs[i][1]} ${signs[i][0]} ${Math.floor(norm(n)%30)}°${String(Math.floor((norm(n)%1)*60)).padStart(2,'0')}′`};
const angleDiff=(a,b)=>Math.abs(((a-b+540)%360)-180);
function astronomyPosition(key,date){
  if(!window.Astronomy) throw Error('Astronomi hesaplama dosyası yüklenemedi. Sayfayı yeniden aç.');
  if(key==='Sun') return norm(Astronomy.SunPosition(date).elon);
  if(key==='Moon') return norm(Astronomy.EclipticGeoMoon(date).lon);
  return norm(Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body[key],date,true)).elon);
}
function skyAt(date){return planets.map(([key,name,symbol,domain])=>({key,name,symbol,domain,lon:astronomyPosition(key,date)}))}
// Eğiklik doğum anının gerçek değeri (SiderealTime görünür yıldız zamanı verir): sabit J2000 değeri eski doğumlarda yükseleni sınırda bir burç kaydırıyordu (Codex: 1930 → İkizler 29°59′, doğrusu Yengeç 0°).
const trueObliquity=date=>Astronomy.e_tilt(Astronomy.MakeTime(date)).tobl;
function ascendant(date,lat,lon){
  const theta=(Astronomy.SiderealTime(date)*15+lon)*Math.PI/180,phi=lat*Math.PI/180,eps=trueObliquity(date)*Math.PI/180;
  const candidate=norm(Math.atan2(-Math.cos(theta),Math.sin(theta)*Math.cos(eps)+Math.tan(phi)*Math.sin(eps))*180/Math.PI);
  const ra=n=>norm(Math.atan2(Math.sin(n*Math.PI/180)*Math.cos(eps),Math.cos(n*Math.PI/180))*180/Math.PI);
  const hourAngle=n=>((theta*180/Math.PI-ra(n)+540)%360)-180;
  return hourAngle(candidate)<0?candidate:norm(candidate+180);
}
function midheaven(date,lon){const theta=(Astronomy.SiderealTime(date)*15+lon)*Math.PI/180,eps=trueObliquity(date)*Math.PI/180;return norm(Math.atan2(Math.sin(theta),Math.cos(theta)*Math.cos(eps))*180/Math.PI)}
function timezoneOffsetMs(date,zone){
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(date);
  const p=Object.fromEntries(parts.map(x=>[x.type,x.value]));
  return Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute,+p.second)-date.getTime();
}
/* Bu yerel saate karşılık gelen gerçek anlar: normalde 1, saatler geri alınırken 2, ileri alınırken 0. */
function birthMoments(day,time,zone){
  const [y,m,d]=day.split('-').map(Number),[h,mi,se=0]=time.split(':').map(Number),desired=Date.UTC(y,m-1,d,h,mi,Math.floor(se||0)),ms=Math.round(((se||0)%1)*1000); // saniye de (yedekte 00:21:59 olabilir; Codex 11 Ara tur 5); kesir ayrı eklenir, saat dilimi sınaması tam saniyede (tur 6)
  const offsets=new Set();for(let k=-24;k<=24;k+=6)offsets.add(timezoneOffsetMs(new Date(desired+k*36e5),zone));
  return [...offsets].map(o=>new Date(desired-o)).filter(t=>timezoneOffsetMs(t,zone)===desired-t.getTime()).sort((a,b)=>a-b).map(t=>new Date(t.getTime()+ms));
}
function localBirthToUTC(day,time,zone,fold){
  if(fold===0||fold===1){const both=birthMoments(day,time,zone);if(both.length)return both[Math.min(fold,both.length-1)]}
  const [y,m,d]=day.split('-').map(Number),[h,mi,se=0]=time.split(':').map(Number);
  // Saniye atılmaz: yükselen dakikalar içinde burç değiştirebilir (Codex 11 Ara tur 5). Saat dilimi tam saniyede aranır, kesir sonra eklenir:
  // kesirli an saniyelik dilim hesabını bozup 12:00:59.900'ü "yaz saati boşluğu" sanıyordu (Codex 12 Ara tur 12).
  const ms=Math.round(((se||0)%1)*1000),desired=Date.UTC(y,m-1,d,h,mi,Math.floor(se||0));let guess=new Date(desired);
  for(let i=0;i<4;i++)guess=new Date(desired-timezoneOffsetMs(guess,zone));
  const check=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(guess);
  const p=Object.fromEntries(check.map(x=>[x.type,x.value]));
  if(+p.year!==y||+p.month!==m||+p.day!==d||+p.hour!==h||+p.minute!==mi) throw Error('Bu yerel saat yaz saati geçişinde mevcut değil. Başka bir saat seç.');
  return new Date(guess.getTime()+ms);
}
function profileItem(){return live('birth_profile').sort((a,b)=>b.updated-a.updated)[0]}
// Saat bilinmiyorsa gökyüzü o günün öğlenine göre kurulur; saat alanında kalan değer kullanılmaz.
// Yükselen, MC ve evler yine hesaplanır ama ekranlar unknownTime iken göstermez (test/saatsiz.test.js).
function buildChart(raw){const num=v=>v===null||v===''?NaN:Number(v),profile={...raw,latitude:num(raw.latitude),longitude:num(raw.longitude)}; // içe aktarılan yedekte koordinat metin olabilir
  const date=profile.unknownTime?noonOf(profile):localBirthToUTC(profile.date,profile.time,profile.timezone,profile.fold),points=skyAt(date),asc=ascendant(date,profile.latitude,profile.longitude),mc=midheaven(date,profile.longitude),first=signIndex(asc);
  if(profile.unknownTime)points.forEach(p=>{Object.assign(p,daySpan(profile,p.key));if(p.key==='Moon'||!sure(p))p.text=p.signs.map(i=>`${signs[i][1]} ${signs[i][0]}`).join(' ya da ');else{const i=p.signs[0],f=p.path.map(x=>Math.floor(norm(x)%30)),a=Math.min(...f),b=Math.max(...f);p.deg=`${signs[i][1]} ${signs[i][0]} ${a===b?a:a+'–'+b}°`;p.degShort=a===b?`${a}°`:`≈${a}°`}}); // saat bilinmiyorsa dakikalı derece uydurma kesinlik olur: o gün alabileceği dereceler
  return {date,points,asc,mc,first,houses:Array.from({length:12},(_,i)=>((first+i)%12)*30),profile}}
// Doğum gününün yerel başlangıcı ve bitişi (ms). Saat değişimleri yüzünden gün 23 ya da 25 saat olabilir, gece yarısı hiç olmayabilir;
// bu yüzden gün, yerel takvim tarihi saat saat izlenip sınırları daraltılarak bulunur.
const birthDayMemo=new Map();
function birthDay(p){
  const key=p.date+(p.unknownPlace?'?':p.timezone);if(birthDayMemo.has(key))return birthDayMemo.get(key);
  if(p.unknownPlace){const d=Date.parse(p.date+'T00:00:00Z'),w=[d-14*36e5,d+36*36e5];birthDayMemo.set(key,w);return w} // yer de bilinmiyorsa o tarih dünyanın herhangi bir yerinde
  const on=t=>new Date(t+timezoneOffsetMs(new Date(t),p.timezone)).toISOString().slice(0,10)===p.date;
  const edge=(inn,off)=>{while(Math.abs(inn-off)>1){const k=Math.floor((inn+off)/2);if(on(k))inn=k;else off=k}return inn};
  const base=Date.parse(p.date+'T00:00:00Z'),hours=[...birthMoments(p.date,'00:00',p.timezone),...birthMoments(p.date,'23:59',p.timezone)].map(Number);for(let h=-16;h<=42;h++)if(on(base+h*36e5))hours.push(base+h*36e5);
  hours.sort((a,b)=>a-b);
  if(!hours.length)throw Error('Bu tarih seçilen yerin takviminde yok.');
  const day=[edge(hours[0],hours[0]-36e5),edge(hours[hours.length-1],hours[hours.length-1]+36e5)+1];birthDayMemo.set(key,day);return day;
}
function noonOf(p){try{if(p.unknownPlace)throw 0;return localBirthToUTC(p.date,'12:00',p.timezone)}catch(_){const [a,b]=birthDay(p);return new Date((a+b)/2)}}
// Saat bilinmiyorsa gezegenin o yerel gün boyunca bulunduğu burç ya da iki burç.
const daySpanMemo=new Map();
function daySpan(p,key){
  const k=[p.date,p.unknownPlace?'?':p.timezone,key,window.AyZodiac?.sidereal?.()?'s':'t'].join('|');if(daySpanMemo.has(k))return daySpanMemo.get(k);
  // samples: gün boyu 25 eşit aralıklı an (yaklaşık saatte bir); aynı haritanın iki noktası aynı anlarda karşılaştırılır (holdsDay)
  // ends: günün iki ucundan 1 dk içerideki konum (ilk ve son saatteki dönüm noktası için); h: o 1 dk'nın örnek aralığına oranı
  const [a,b]=birthDay(p),samples=Array.from({length:25},(_,i)=>astronomyPosition(key,new Date(a+(b-1-a)*i/24))),span=[samples[0],samples[24]],[x,y]=span.map(signIndex),list=[x];
  if(x!==y){if(key==='Moon')for(let i=(x+1)%12;i!==y;i=(i+1)%12)list.push(i);list.push(y)}
  const ends=[astronomyPosition(key,new Date(a+6e4)),astronomyPosition(key,new Date(b-1-6e4))],h=6e4/((b-1-a)/24);
  // Gün içinde duraklama: gezegen yön değiştirip komşu burca değip dönebilir; iki uç aynı burçta kalır (Codex tur 3: Merkür 26.02.2026 09.47'de Koç 0°00′).
  // Yön değişen örneğin çevresinde en uç konum aranır (turns: zamanıyla); burcu listeye, yolu (path) kompozite eklenir.
  const T=i=>a+(b-1-a)*i/24,sd=(u,v)=>((u-v+540)%360)-180,turns=[];
  for(let i=1;i<24;i++){const d1=sd(samples[i],samples[i-1]),d2=sd(samples[i+1],samples[i]);if(!(d1&&d2&&Math.sign(d1)!==Math.sign(d2)))continue;
    const sg=Math.sign(d1),g=u=>sg*sd(astronomyPosition(key,new Date(u)),samples[i]);let lo=T(i-1),hi=T(i+1);
    for(let j=0;j<30;j++){const m1=lo+(hi-lo)*0.382,m2=lo+(hi-lo)*0.618;if(g(m1)>g(m2))hi=m2;else lo=m1}
    const t=(lo+hi)/2,lon=astronomyPosition(key,new Date(t));turns.push({t,lon,i});if(!list.includes(signIndex(lon)))list.push(signIndex(lon))}
  // İlk ve son aralık: örnek farkı tek olduğundan yön, aralığın iki ucundan 1 dk içerideki konumla karşılaştırılır (Codex tur 4: Dakka 29.06.2026 23.37 Merkür).
  for(const [i,u0,u1] of [[0,a,T(1)],[23,T(23),b-1]]){if(turns.some(x=>x.t>=u0&&x.t<=u1))continue;
    const p0=astronomyPosition(key,new Date(u0)),q0=astronomyPosition(key,new Date(u0+6e4)),q1=astronomyPosition(key,new Date(u1-6e4)),p1=astronomyPosition(key,new Date(u1));
    const d1=sd(q0,p0),d2=sd(p1,q1);if(!(d1&&d2&&Math.sign(d1)!==Math.sign(d2)))continue;
    const sg=Math.sign(d1),g=u=>sg*sd(astronomyPosition(key,new Date(u)),p0);let lo=u0,hi=u1;
    for(let j=0;j<30;j++){const m1=lo+(hi-lo)*0.382,m2=lo+(hi-lo)*0.618;if(g(m1)>g(m2))hi=m2;else lo=m1}
    const t=(lo+hi)/2,lon=astronomyPosition(key,new Date(t));turns.push({t,lon,i});if(!list.includes(signIndex(lon)))list.push(signIndex(lon))}
  const path=samples.flatMap((v,i)=>[...turns.filter(x=>x.i===i&&x.t<T(i)).map(x=>x.lon),v,...turns.filter(x=>x.i===i&&x.t>=T(i)).map(x=>x.lon)]);
  const r={span,signs:list,samples,ends,h,turns,path};daySpanMemo.set(k,r);return r;
}
function daySigns(p,key){return daySpan(p,key).signs}
// Bir gezegenin olası burçları. Saat biliniyorsa tek burç; bilinmiyorsa o gün bulunduğu burç(lar).
const signsOf=p=>p.signs||[signIndex(p.lon)],sure=p=>signsOf(p).length===1,signNames=p=>signsOf(p).map(i=>signs[i][0]).join(' ya da ');
const SIGN_IF=["Koç'taysa","Boğa'daysa","İkizler'deyse","Yengeç'teyse","Aslan'daysa","Başak'taysa","Terazi'deyse","Akrep'teyse","Yay'daysa","Oğlak'taysa","Kova'daysa","Balık'taysa"];
// Saati bilinmeyen Ay'ın yeri gün içinde yaklaşık 13° oynar; açı, kalıp ve orta nokta gibi dereceye dayalı sonuçlara katılmaz.
const loose=p=>p.key==='Moon'&&!!p.span;
// Açı, olası bütün saatlerde geçerliyse gösterilir.
// Saat bilinmiyorsa doğum noktası gün boyu kayar (p.samples): sabit bir konuma (transit) sapma tek sayı değil, aralıktır.
function orbSpan(a,b,exact){const A=typeof a==='number'?[a]:a.path||a.samples||[a.lon],B=b.path||b.samples||[b.lon],o=[];/* path: saatlik örnekler + gün içi durağanlık uçları (Codex 11 Ara tur 3: uç 2° sınırını aşarken transit gösteriliyordu) */for(const x of A)for(const y of B)o.push(aspDev(x,y,exact));const m=o.map(Math.abs);return [o.some(x=>x<0)&&o.some(x=>x>0)?0:Math.min(...m),Math.max(...m)]}
function orbLabel(a,b,exact){const [x,y]=orbSpan(a,b,exact);return y-x<0.05?`${x.toFixed(1)}°`:`${x.toFixed(1)}–${y.toFixed(1)}°`}
// Gün içinde duran gezegenin en uç konumu (turns) günün iki ucunun dışında kalabilir: o da sınanır (Codex 11 Ara: Merkür 7,003° ile 7° sınırını aşıyordu).
const extremes=p=>p.span?[...p.span,...(p.turns||[]).map(t=>t.lon)]:[p.lon];
function holds(a,b,exact,orb){return extremes(a).every(x=>extremes(b).every(y=>Math.abs(angleDiff(x,y)-exact)<=orb))}
// Aynı haritanın iki noktası (saat bilinmiyor): gün boyu AYNI anlarda karşılaştırılır; birinin sabahı öbürünün akşamıyla eşleşmez (dot).
// holds() iki ayrı haritada (ilişki, transit) doğru kalır: orada iki saat birbirinden bağımsızdır.
// dev: tam açıdan işaretli sapma; işaret değişirse açı o gün tam olmuştur (yön saate bağlı).
const aspDev=(x,y,exact)=>{const s=((x-y+540)%360)-180;return exact===0?s:exact===180?((s+360)%360)-180:Math.abs(s)-exact};
// Üç noktadan geçen parabolün tepe/dip değeri (tepe noktası aralığın içindeyse).
const vtx=(x0,y0,x1,y1,x2,y2)=>{const d=(x0-x1)*(x0-x2)*(x1-x2),A=(x2*(y1-y0)+x1*(y0-y2)+x0*(y2-y1))/d,B=(x2*x2*(y0-y1)+x1*x1*(y2-y0)+x0*x0*(y1-y2))/d,C=(x1*x2*(x1-x2)*y0+x2*x0*(x2-x0)*y1+x0*x1*(x0-x1)*y2)/d,xv=-B/(2*A);return A&&xv>=x0&&xv<=x2?C-B*B/(4*A):null};
function dayAspect(a,b,exact){if(!a.samples||!b.samples)return null;const dv=a.samples.map((x,i)=>aspDev(x,b.samples[i],exact)),o=dv.map(Math.abs),st=o.slice(1).map((x,i)=>x-o[i]),n=o.length-1;
  // Saatlik örnekler arası: işaret değiştiyse açı o gün tam oldu (en küçük 0); iç örnekteki tepe/dip parabolle düzeltilir (GPT: tepe 0,00002°, dip 0,2° kaçabiliyordu).
  const crossed=dv.slice(1).some((x,i)=>(x<0)!==(dv[i]<0)&&Math.abs(x)+Math.abs(dv[i])<30),fit=k=>k>0&&k<n?(o[k+1]-o[k-1])**2/(8*(2*o[k]-o[k-1]-o[k+1])):0;
  const hi=o.indexOf(Math.max(...o)),lo=o.indexOf(Math.min(...o));let max=o[hi]+(fit(hi)>0?fit(hi):0),min=crossed?0:Math.max(0,o[lo]+(fit(lo)<0?fit(lo):0));
  // İlk ve son saat: dönüm noktası iki örnek arasında kalırsa örnekler göstermez; uçtan 1 dk içerideki konumla eğim denetlenir,
  // dönüm varsa o aralığın tepe/dibi parabolle bulunur (GPT: 24.07.2026 Merkür–Satürn, en küçük sapma 00.10'da; "ayrılan" değil).
  const E=a.ends&&b.ends?[0,1].map(i=>Math.abs(aspDev(a.ends[i],b.ends[i],exact))):null,h=a.h||1/60,s0=E?E[0]-o[0]:st[0],s1=E?o[n]-E[1]:st[n-1];
  if(E){for(const y of [Math.sign(s0)!==Math.sign(st[0])?vtx(0,o[0],h,E[0],1,o[1]):null,Math.sign(s1)!==Math.sign(st[n-1])?vtx(0,o[n-1],1-h,E[1],1,o[n]):null])if(y!==null){max=Math.max(max,y);if(!crossed)min=Math.max(0,Math.min(min,y))}}
  const all=[s0,...st,s1];
  return {min,max,dir:crossed?'':all.every(x=>x<0)?'yaklaşan':all.every(x=>x>0)?'ayrılan':''}}
function holdsDay(a,b,exact,orb){const d=dayAspect(a,b,exact);return d?d.max<=orb:holds(a,b,exact,orb)}
// Doğum günü boyunca olası Ay evreleri (saat biliniyorsa tek evre).
function dayPhases(c){const s=c.points[0],n=c.points[1],at=(x,y)=>moonPhase([{key:'Sun',lon:x},{key:'Moon',lon:y}]);if(!n.span)return [moonPhase(c.points)];const r=[0,1].map(i=>at(s.span[i],n.span[i]));return r[0].name===r[1].name?[r[0]]:r}
// Saat bilinmiyorsa Ay'ın o yerel gün boyunca bulunduğu burç(lar)ın sırası.
const moonSpan=c=>daySigns(c.profile,'Moon');
// Gezegenin konum yazısı: saati bilinmeyen Ay'da derece yerine burç(lar) yazar.
const posText=p=>p.text||p.deg||signText(p.lon);
// Önbellek anahtarı: sonucu değiştiren her girdi (an, yer, saat biliniyor mu, zodyak).
function chartKey(c){const p=c.profile||{};return [c.date.getTime(),p.latitude,p.longitude,p.unknownTime?p.date+p.timezone+(c.noPlace?'yer':''):'',window.AyZodiac?.sidereal?.()?'s':'t'].join(':')}
const aspectTypes = [
  ['Kavuşum',0,7,'iki konuyu bir araya getirir; yoğunlaşan enerjinin nasıl kullanıldığını izle'],
  ['Altmışlık',60,5,'işbirliği için bir fırsat açar; bilinçli bir adım bekler'],
  ['Kare',90,6,'iki ihtiyacı karşı karşıya getirir; gerilim yeni bir çözüm isteyebilir'],
  ['Üçgen',120,6,'kolay akan bir uyum sunar; potansiyeli kullanmak yine seçim ister'],
  ['Karşıt',180,7,'denge kurmayı ve öteki bakış açısını görmeyi çağırır']
];
// Doğum haritasının tek açı kuralı (dot: özet 6°, ayrıntı 7° kullanıyordu; Jüpiter–Uranüs 6°29′ yalnız birinde çıkıyordu).
// Özet, açı tablosu, ayrıntılı liste, sentez ve "Neden bu sonuç?" bunu kullanır. Transit, gökyüzü ve ilişki ekranları aspectTypes ile kalır.
const NATAL_ORB={Kavuşum:8,Altmışlık:5,Kare:7,Üçgen:7,Karşıt:8};
const natalAspectTypes=aspectTypes.map(([name,exact,,meaning])=>[name,exact,NATAL_ORB[name],meaning]);
const natalOrbText=()=>`kavuşum ve karşıtta ${NATAL_ORB.Kavuşum}°, kare ve üçgende ${NATAL_ORB.Kare}°, altmışlıkta ${NATAL_ORB.Altmışlık}°`;
function natalAspects(points,types=aspectTypes){const found=[];for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++){const d=angleDiff(points[i].lon,points[j].lon);for(const [name,exact,orb,meaning] of types)if(holdsDay(points[i],points[j],exact,orb)){found.push({a:points[i],b:points[j],name,orb:Math.abs(d-exact),meaning,day:dayAspect(points[i],points[j],exact)});break}}return found.sort((a,b)=>a.orb-b.orb)}
function moonPhase(points){const sun=points.find(x=>x.key==='Sun').lon,moon=points.find(x=>x.key==='Moon').lon,phase=norm(moon-sun);return {phase,name:phase<22.5||phase>=337.5?'Yeni Ay':phase<67.5?'Büyüyen Hilal':phase<112.5?'İlk Dördün':phase<157.5?'Büyüyen Şişkin Ay':phase<202.5?'Dolunay':phase<247.5?'Küçülen Şişkin Ay':phase<292.5?'Son Dördün':'Küçülen Hilal',illumination:Math.round((1-Math.cos(phase*Math.PI/180))*50)}}
function pointMeaning(p){if(!sure(p))return `Doğum saati bilinmediği için ${signsOf(p).length>2?'birkaç':'iki'} olasılık var. ${signsOf(p).map(i=>`${p.name} ${SIGN_IF[i]}: ${p.domain} konularında ${signs[i][4]} temaları öne çıkar (${signs[i][2]} elementi, ${signs[i][3].toLocaleLowerCase('tr-TR')} nitelik).`).join(' ')} Bu yerleşimi bir kesin yargı olarak değil, düşünmek için bir çerçeve olarak kullan.`;const s=signs[signIndex(p.lon)];return `${p.name}, ${p.domain} konularında ${s[4]} temalarını öne çıkarır. ${s[0]} ${s[2]} elementinde, ${s[3].toLocaleLowerCase('tr-TR')} niteliktedir. Bu yerleşimi bir kesin yargı olarak değil, düşünmek için bir çerçeve olarak kullan.`}
function cardBack(extra=''){return `<div class="tarot-back ${extra}"><div class="tarot-back-inner"><span>✧</span><b>AY ATLASI</b><small>☽ ✦ ☼</small></div></div>`}
function cardFace(card){return `<div class="tarot-face"><img src="${attr(card.image)}" alt="${attr(card.name)} · Ay Atlası destesinden kart" loading="eager"><span class="card-name">${esc(card.name)}</span></div>`}
const cardCount=up=>{const w=['','tek','iki','üç','dört','beş','altı','yedi','sekiz','dokuz','on'][spreadOf().positions.length]||String(spreadOf().positions.length);return up?w[0].toLocaleUpperCase('tr-TR')+w.slice(1):w};
function readingStatus(){return mystic.stage==='ready'?'01 · Niyetini yaz':mystic.stage==='shuffling'?'02 · Karma akıyor':mystic.stage==='stopped'?`03 · ${cardCount(true)} kart seç`:mystic.stage==='picked'?'04 · Kartları aç':'05 · Okuman hazır'}
function renderMysticToday(){
  const now=new Date(),points=skyAt(now),phase=moonPhase(points),sun=points[0],moon=points[1];
  return `<div class="mystic-today"><div class="card pad"><div class="eyebrow">GÖKYÜZÜNDEN BİR NOT</div><h2>☉ ${signs[signIndex(sun.lon)][0]} mevsimi · ☽ ${phase.name}</h2><p>Ay ${signs[signIndex(moon.lon)][0]} burcunda. Bugünün göğüne biraz daha yakından bak.</p><button class="link-btn" data-nav="sky">Gökyüzünü aç ›</button></div><div class="card pad"><div class="eyebrow">KARTLAR SENİ BEKLİYOR</div><h2>✧ Bir soru, üç kart</h2><p>Bir niyet yaz, karmayı durdur ve kendi ritminde kart seç.</p><button class="link-btn" data-nav="tarot">Tarot masasına git ›</button></div></div>`;
}
/* Açılımlar. Yeni açılımlar ChatGPT ile birlikte tasarlandı (fikirler/chatgpt-ikinci-tur.md).
   Her pozisyon: [kısa ad, üst başlık, simge, düşünme sorusu]. */
const SPREADS = {
  single: { name:'Tek Kart', icon:'✧', lead:'Tek bir soruya tek bir kartın cevabı.', positions:[
    ['Kart','CEVAP KARTI','✧','Bu kart soruma hangi açıdan bakmamı öneriyor?']] },
  three: { name:'Üç Kart', icon:'✦', lead:'Geçmiş, şimdi ve açılan yol.', positions:[
    ['Geçmiş','GEÇMİŞ · ARKA PLAN','✦','Bu kartın soruna bakan hangi yönü dikkatini çekiyor?'],
    ['Şimdi','ŞİMDİ · MERKEZ','☽','Bu kartın soruna bakan hangi yönü dikkatini çekiyor?'],
    ['Olasılık','OLASILIK · AÇILAN YOL','✧','Bu kartın soruna bakan hangi yönü dikkatini çekiyor?']] },
  inner: { name:'İçimdeki Ses', icon:'♡', lead:'Hissettiklerinle ihtiyaçların arasında küçük bir köprü.', positions:[
    ['Duygu','İÇİMDEKİ DUYGU','♡','Şu anda içimde hangi duyguya kulak vermek istiyorum?'],
    ['İhtiyaç','SAKLI İHTİYACIM','☽','Bu duygunun altında hangi ihtiyacım olabilir?'],
    ['Şefkat','KENDİME UZANAN EL','✧','Bugün kendim için hangi küçük, şefkatli adımı atabilirim?']] },
  moon: { name:'Ayın Aynası', icon:'☾', lead:'Ayın değişen yüzlerinde kendi yolculuğunu gözlemle.', positions:[
    ['Tohum','NİYETİMİN TOHUMU','●','Bu ay evresinde hayatımın hangi alanına yönelmek istiyorum?'],
    ['Işık','AYIN AYDINLATTIĞI','○','Şu anda hangi kaynağımı veya güçlü yanımı fark edebilirim?'],
    ['Gölge','AYIN GÖLGESİNDE KALAN','◑','Henüz yeterince dikkat etmediğim ne olabilir?'],
    ['Adım','YOLCULUĞUMUN ADIMI','✦','Bir sonraki evreye kadar hangi bilinçli adımı atabilirim?']] },
  mbs: { name:'Zihin · Beden · Ruh', icon:'☯', lead:'Kendine üç katmanda bak.', positions:[
    ['Zihin','ZİHİN','◇','Düşüncelerim şu an bana ne söylüyor?'],
    ['Beden','BEDEN','◈','Bedenim neye ihtiyaç duyuyor?'],
    ['Ruh','RUH','✧','Ruhum beni hangi yöne çağırıyor?']] },
  shadow: { name:'Işık ve Gölge', icon:'◐', lead:'Fark ettiklerin ve gözden kaçırdıkların.', positions:[
    ['Işık','IŞIĞIM','☀','Hangi gücümü zaten görüyor ve kullanıyorum?'],
    ['Gölge','GÖLGEM','☾','Görmekten kaçındığım yanım ne olabilir?'],
    ['Köprü','KÖPRÜ','✦','Gölgemle barışmak için atabileceğim adım ne?']] },
  horseshoe: { name:'At Nalı', icon:'∩', lead:'Bir durumun yedi yüzü: geçmişten olası sonuca.', positions:[
    ['Geçmiş','GEÇMİŞ','✦','Bu durumu hangi geçmiş deneyim hazırladı?'],
    ['Şimdi','ŞİMDİ','☽','Şu an durumun merkezinde ne var?'],
    ['Gizli','GİZLİ ETKİLER','◑','Henüz göremediğim hangi etken işin içinde?'],
    ['Engel','ENGEL','□','Önümdeki en büyük zorluk ne?'],
    ['Çevre','ÇEVRE','◇','Çevremdeki insanlar ve koşullar nasıl etkiliyor?'],
    ['Öneri','NE YAPABİLİRİM','✧','Bu durumda en yapıcı tutum ne olabilir?'],
    ['Olası sonuç','OLASI SONUÇ','○','Bu yolda devam edersem nereye varabilirim?']] },
  celtic: { name:'Kelt Haçı', icon:'✚', lead:'Klasik on kartlık derin okuma.', positions:[
    ['Kalp','DURUMUN KALBİ','✦','Şu an hayatımda asıl olan ne?'],
    ['Çapraz','KESİŞEN ETKİ','✚','Bu durumu ne zorluyor ya da besliyor?'],
    ['Kök','KÖK','▽','Bunun altında yatan temel ne?'],
    ['Geçmiş','YAKIN GEÇMİŞ','←','Hangi süreç geride kalıyor?'],
    ['Taç','TAÇ','△','Bilinçli olarak neyi hedefliyorum?'],
    ['Yakın gelecek','YAKIN GELECEK','→','Önümüzdeki dönemde ne belirginleşebilir?'],
    ['Ben','TUTUMUM','◈','Bu duruma nasıl yaklaşıyorum?'],
    ['Çevre','ÇEVRE','◇','Başkaları ve koşullar nasıl rol oynuyor?'],
    ['Umut/korku','UMUTLAR VE KORKULAR','☾','En çok neyi umuyor ya da neden korkuyorum?'],
    ['Olası sonuç','OLASI SONUÇ','○','Bu yolun doğal varış noktası ne olabilir?']] },
  week: { name:'7 Günlük', icon:'▦', lead:'Önümüzdeki haftanın her günü için bir kart.', positions:[
    ['Pazartesi','PAZARTESİ','☽','Haftaya hangi niyetle başlayabilirim?'],
    ['Salı','SALI','♂','Nerede cesaret göstermem gerekiyor?'],
    ['Çarşamba','ÇARŞAMBA','☿','Hangi konuşma ya da fikir önemli?'],
    ['Perşembe','PERŞEMBE','♃','Nerede büyüme fırsatı var?'],
    ['Cuma','CUMA','♀','Kendime ve sevdiklerime nasıl şefkat gösterebilirim?'],
    ['Cumartesi','CUMARTESİ','♄','Neyi düzene sokmalı ya da tamamlamalıyım?'],
    ['Pazar','PAZAR','☉','Neyi kutlayabilir, nasıl dinlenebilirim?']] },
  lunation: { name:'Yeni Ay · Dolunay', icon:'◑', lead:'Ayın evresine göre: yeni ayda ekmek, dolunayda bırakmak.', positions:[
    ['Ekilecek','EKMEK İSTEDİĞİM','●','Bu döngüde hangi tohumu ekmek istiyorum?'],
    ['Destek','BENİ DESTEKLEYEN','✦','Bana güç verecek kaynak ne?'],
    ['Bırakılacak','BIRAKMAK İSTEDİĞİM','○','Dolunayda neyi geride bırakmalıyım?'],
    ['Hasat','HASADIM','✧','Bu döngünün sonunda neyi toplayacağım?']] },
  paths: { name:'İki Yol', icon:'⚖', lead:'Karar vermek için değil, seçeneklerini daha açık görmek için.', positions:[
    ['Kalp','KARARIN KALBİ','✦','Bu kararı verirken benim için gerçekten önemli olan ne?'],
    ['A · Işık','{A} · IŞIĞI','☀','{A} bana hangi olasılıkları sunuyor?'],
    ['A · Gölge','{A} · GÖLGESİ','☾','{A} seçeneğinde hangi zorlukları göz önünde bulundurmalıyım?'],
    ['B · Işık','{B} · IŞIĞI','☀','{B} bana hangi olasılıkları sunuyor?'],
    ['B · Gölge','{B} · GÖLGESİ','☾','{B} seçeneğinde hangi zorlukları göz önünde bulundurmalıyım?']] }
};
const MOON_SUBTITLES = ['Tohumun Çağrısı','Büyümenin Cesareti','Işığın Aynası','Bırakmanın Bilgeliği'];
// İki Yol'un kısa "A · Işık" etiketi Okumalar'da ve paylaşımda yazılan seçenek adıyla okunur (GPT 15. tur). Kayıt değişmez; ekrandaki dar sütunlar kısa kalır.
window.ayPosName=(d,i)=>{const p=String(d?.positions?.[i]??'');if(d?.spread!=='paths')return p;const o={A:String(d.optA||'').trim(),B:String(d.optB||'').trim()};return p.replace(/^([AB]) · /,(m,k)=>o[k]?`${o[k]} · `:m)};
function spreadOf(){
  const sp = SPREADS[mystic.spreadType] || SPREADS.three;
  const A = (mystic.optA||'').trim() || 'Birinci yol', B = (mystic.optB||'').trim() || 'İkinci yol';
  const fill = t => t.replace('{A}', A).replace('{B}', B);
  let lead = sp.lead;
  if (mystic.spreadType==='moon' && window.AyMoonbook) { try { lead = `${MOON_SUBTITLES[window.AyMoonbook.cycleAt(new Date()).current]} · ${sp.lead}`; } catch(_){} }
  return { ...sp, lead, positions: sp.positions.map(([a,b,c,d]) => [fill(a), fill(b).toLocaleUpperCase('tr-TR'), c, fill(d)]) };
}

function renderTarot(){
  const classic=mystic.mode==='classic',chosen=mystic.selected.map(id=>deck.find(c=>c.id===id)),sp=spreadOf(),n=sp.positions.length,P=sp.positions;
  return `${header('KART ODASI','Tarot & sezgi ✧',`Sorunu hatırla, desteyi durdur, ${cardCount()} kartla bir hikâye kur.`)}<div class="tarot-layout"><div class="tarot-main"><div class="card pad tarot-intro"><div class="eyebrow">${readingStatus()}</div><div class="mode-switch"><button class="mode-btn ${classic?'active':''}" data-tarot-mode="classic">✦ Klasik okuma</button><button class="mode-btn ${!classic?'active':''}" data-tarot-mode="reader">☽ Yorumcu masası</button></div><p class="hint">${classic?`Kartlar açıldığında ${state.settings.reversed_cards?'geldikleri yöne göre anlamlarını':'düz konumdaki anlamları'} ve düşünme sorularını göreceksin.`:'Arkadaşına yalnızca kartları çektir. Kart adları görünür, hazır yorumlar gizli kalır; okumayı sen yaparsın.'}</p><div class="spread-picker atlas-filters" role="group" aria-label="Açılım">${Object.entries(SPREADS).map(([k,v])=>`<button class="mini-btn ${mystic.spreadType===k?'active':''}" data-spread="${k}" ${mystic.stage!=='ready'&&mystic.spreadType!==k?'disabled':''}>${v.icon} ${v.name} · ${v.positions.length}</button>`).join('')}</div><p class="hint spread-lead">${esc(sp.lead)}</p><label class="motion-setting rev-toggle"><input type="checkbox" id="reversedToggle" ${state.settings.reversed_cards?'checked':''} ${mystic.stage!=='ready'?'disabled':''}> Ters kartlar da gelebilsin</label>${mystic.spreadType==='paths'?`<div class="form-row paths-row"><div class="form-field"><label for="optA">Birinci yol</label><input id="optA" maxlength="40" value="${esc(mystic.optA)}" placeholder="Örn. Yeni iş"></div><div class="form-field"><label for="optB">İkinci yol</label><input id="optB" maxlength="40" value="${esc(mystic.optB)}" placeholder="Örn. Mevcut iş"></div></div>`:''}<div class="form-field"><label for="tarotQuestion">Aklındaki soru</label><textarea id="tarotQuestion" maxlength="280" placeholder="Bugün neye dikkat etmeliyim?">${esc(mystic.question)}</textarea></div></div><div class="card pad tarot-table"><div class="table-head" style="--n:${n}">${P.map(p=>`<span>${p[2]} ${esc(p[0].toLocaleUpperCase('tr-TR'))}</span>`).join('')}</div><div class="selected-cards" style="--n:${n}">${P.map((_,i)=>`<div class="reading-slot"><div class="tarot-card ${mystic.revealed?'flipped':''} ${chosen[i]?'has-card':''} ${mystic.revealed&&chosen[i]&&mystic.orient?.[chosen[i].id]?'reversed':''}">${chosen[i]?(mystic.revealed?cardFace(chosen[i]):cardBack()):`<div class="empty-card">${i+1}<small>KART</small></div>`}</div><div class="slot-label">${esc(P[i][0])}</div></div>`).join('')}</div>${mystic.stage==='ready'?`<button class="primary-btn ritual-button" data-ritual="start">✧ Karmayı başlat</button>`:mystic.stage==='shuffling'?`<div class="shuffle-stage"><div class="shuffle-deck">${cardBack('shuffle-card')}${cardBack('shuffle-card')}${cardBack('shuffle-card')}</div><button class="primary-btn ritual-button" data-ritual="stop">☽ Karmayı durdur</button></div>`:mystic.stage==='stopped'?`<div class="fan-instruction">İçinden gelen ${['','bir','iki','üç','dört','beş','altı','yedi','sekiz','dokuz','on'][n]} kartı sırayla seç.</div><div class="card-fan ${n>5?'big':''}">${Array.from({length:n>5?n+8:n>3?12:9},(_,i)=>`<button class="fan-card" data-tarot-draw="${i}" aria-label="Desteden ${i+1}. kartı seç">${cardBack()}</button>`).join('')}</div>`:mystic.stage==='picked'?`<button class="primary-btn ritual-button" data-ritual="reveal">✦ Kartları aç</button>`:`<div class="ritual-actions"><button class="primary-btn" data-ritual="save">▣ ${mystic.savedId&&live('tarot_reading').some(x=>x.id===mystic.savedId)?'Kaydı güncelle':'Okumayı kaydet'}</button><button class="soft-btn" data-ritual="reset">↻ Yeni okuma</button></div>`}</div>${mystic.revealed?`<div class="reading-results">${chosen.map((c,i)=>`<div class="card pad reading-result"><div class="eyebrow">${esc(P[i][1])}${mystic.orient?.[c.id]?' · TERS':''}</div><h2>${esc(c.name)}${mystic.orient?.[c.id]?' <span class="rev-mark" title="Ters">⟲</span>':''}</h2>${classic?`<p>${esc(mystic.orient?.[c.id]&&window.AY_MEANINGS?.[c.id]?window.AY_MEANINGS[c.id].ters:c.meaning)}</p><small>${esc(P[i][3])}</small>`:`<p class="reader-note">Bu masada hazır kart anlamları gizli. Sembolleri ve sorunun bağlamını kullanarak kendi yorumunu kur.</p>`}</div>`).join('')}</div>`:''}</div><aside class="tarot-aside"><div class="card pad"><div class="eyebrow">KÜÇÜK REHBER</div><h2 class="card-title">Bir okumaya nasıl başlanır?</h2><ol class="guide-list"><li>Soruyu açık ama esnek yaz.</li><li>Desteyi kendi ritminde durdur.</li><li>${n===1?'Kartını seç.':`${cardCount(true)} kartı sırayla seç.`}</li><li>${mystic.spreadType==='three'?'Geçmiş, şimdi ve olasılık arasında bağ kur.':n===1?'Kartla sorun arasında bağ kur.':'Kartların konumları arasında bağ kur.'}</li></ol><p class="hint">${state.settings.reversed_cards?'Kartlar düz ya da ters gelebilir.':'Kartlar düz konumda gelir.'} ${mystic.spreadType==='three'?'“Olasılık” kesin gelecek demek değildir.':'Kartlar kesin gelecek söylemez.'}</p></div><div class="card pad side-illustration"><span>☾</span><p>“Gördüğün simgeyi, kendi hikâyen tamamlar.”</p></div></aside></div>`;
}
function renderSky(){
  const date=fromIso(mystic.transitDate);date.setHours(12);const points=skyAt(date),phase=moonPhase(points),sun=points[0],moon=points[1];
  const birth=profileItem();let transits='';
  if(birth){try{const chart=buildChart(birth.data);const hits=[];for(const now of points.slice(0,7))for(const natal of chart.points.slice(0,5)){if(natal.key==='Moon'&&birth.data.unknownTime)continue;const d=angleDiff(now.lon,natal.lon);for(const [name,target] of [['kavuşum',0],['altmışlık',60],['kare',90],['üçgen',120],['karşıt',180]])if((natal.samples?orbSpan(now.lon,natal,target)[1]:Math.abs(d-target))<2)hits.push(`${now.name} → doğum ${natal.name}: ${name} (${orbLabel(now.lon,natal,target)} orb). ${now.domain} ile ${natal.domain} bugün birlikte düşünülmeye değer.`)}transits=`<div class="card pad"><h2 class="card-title">✦ Haritana yakın transitler</h2>${hits.length?hits.slice(0,8).map(x=>`<div class="transit-line">${esc(x)}</div>`).join(''):'<p class="hint">Seçilen günde 2° orb içinde büyük açı bulunamadı.</p>'}<p class="hint">Transitler yorum değil, gezegenler arasındaki geometrik açılardır.</p></div>`}catch(e){transits=''}}
  return `${header('CANLI GÖKYÜZÜ','Bugünün göğü ☽','Gezegen konumları seçtiğin gün için tarayıcında hesaplanır.',`<input class="sky-date" id="skyDate" aria-label="Gökyüzü tarihi" type="date" value="${mystic.transitDate}">`)}<div class="sky-highlights"><div class="card pad sky-hero"><div class="eyebrow">GÜNEŞ</div><span class="sky-glyph">☉</span><h2>${signText(sun.lon)}</h2><p>${pointMeaning(sun)}</p></div><div class="card pad sky-hero"><div class="eyebrow">AY · ${phase.illumination}% AYDINLIK</div><span class="sky-glyph">☽</span><h2>${phase.name}</h2><p>${signText(moon.lon)} · Duygusal iklim ve günlük ritim için bir düşünme alanı.</p></div></div><div class="card pad"><h2 class="card-title">✧ Gezegenlerin güncel konumu</h2><div class="planet-grid">${points.map(p=>`<div class="planet-tile"><span class="planet-symbol">${p.symbol}</span><div><b>${p.name}</b><small>${signText(p.lon)}</small></div></div>`).join('')}</div><p class="hint">${window.AyZodiac?.sidereal?.()?'Konumlar yıldızlı (Lahiri) zodyağa göredir.':'Batı astrolojisi için tropikal zodyak kullanılır.'} Ay ve gezegenler Astronomy Engine ile hesaplanır; konumlar seçilen günün yerel öğle saatine göre gösterilir.</p></div>${transits}`;
}
// Listeden seçilen yer, kaydedilene kadar geçici durur; hesap ya da profil değişirse geçersizdir.
const placeKey=item=>`${window.ayStorageUser?.()||''}|${item?.id||''}|${item?.updated||0}`;
const pickedPlace=item=>mystic.location&&mystic.location.for===placeKey(item)?mystic.location:null;
// Yeri eksik harita: gezegenler kayıtlı saatle durur; yere bağlı her şey, saati bilinmeyen haritadaki gibi gizlenir (0,0 yalnız yer tutucudur).
function shownChart(d){
  const c=buildChart(d);if(Number.isFinite(c.asc)&&Number.isFinite(c.mc))return c;
  const o=buildChart({...d,unknownTime:true,latitude:0,longitude:0});
  return d.unknownTime?o:{...c,asc:o.asc,mc:o.mc,first:o.first,houses:o.houses,profile:o.profile,noPlace:true};
}
function renderNatal(){
  const item=profileItem(),d=item?.data||{},location=pickedPlace(item)||d;
  let chartHtml='';mystic.chart=null;
  if(item){try{const c=shownChart(d),noPlace=!!c.noPlace;mystic.chart=c;const big=c.points,unknown=!!c.profile.unknownTime,hf=window.AyAstroEngine?.housesFor(c),cusps=hf?.cusps||c.houses;const sun=big[0],moon=big[1];const moonP=dayPhases(c).map(x=>x.name).join(' ya da ');const elements={ateş:0,toprak:0,hava:0,su:0};big.slice(0,7).filter(sure).forEach(p=>elements[signs[signIndex(p.lon)][2]]++);
  chartHtml=`${noPlace?'<div class="card pad"><p class="hint">Doğum yerin eksik olduğu için yükselen, tepe noktası ve evler hesaplanamıyor. Aşağıdan yerini ekleyince görünecekler.</p></div>':''}<div class="natal-overview"><div class="card pad birth-wheel-wrap"><div class="eyebrow">DOĞUM GÖĞÜ · ${esc(d.name||'Benim haritam')}</div>${renderWheel(c)}<p class="hint">İç halka: gezegenler. Dış halka: burçlar.${unknown?'':hf&&AyAstroEngine.houseNote(hf)?` ${AyAstroEngine.houseNote(hf)}`:' Evler yükselen burcun başlangıcına göre tam burç sistemidir.'}</p></div><div class="natal-big3"><div class="card pad"><div class="eyebrow">GÜNEŞ BURCU</div><span>☉</span><h2>${posText(sun)}</h2><p>Öz kimlik ve yaşam enerjisi</p></div><div class="card pad"><div class="eyebrow">AY BURCU</div><span>☽</span><h2>${posText(moon)}</h2><p>Duygusal ihtiyaçlar · ${moonP}</p></div>${unknown?'':`<div class="card pad"><div class="eyebrow">YÜKSELEN</div><span>↗</span><h2>${signText(c.asc)}</h2><p>Dış dünyaya açılan kapı</p></div>`}</div></div><div class="two-col natal-details"><div class="card pad"><h2 class="card-title">✦ Yerleşimler</h2>${big.map(p=>`<div class="placement-row"><span>${p.symbol} ${p.name}</span><b>${posText(p)}${unknown?'':` · ${hf?hf.houseOf(p.lon):(signIndex(p.lon)-c.first+12)%12+1}. ev`}</b></div>`).join('')}${unknown?'':`<div class="placement-row"><span>↗ Yükselen</span><b>${signText(c.asc)}</b></div><div class="placement-row"><span>✷ Tepe noktası (MC)</span><b>${signText(c.mc)}</b></div>`}</div><div class="card pad"><h2 class="card-title">☽ Haritanın dili</h2><p><b>Element vurgusu:</b> ${Object.entries(elements).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`${k} ${v}`).join(' · ')}</p>${unknown?'':`<p><b>Yükselen ${signs[signIndex(c.asc)][0]}:</b> İlk izleniminde ${signs[signIndex(c.asc)][4]} temaları öne çıkabilir.</p>`}<p><b>Venüs ${signNames(big[3])}:</b> Yakınlık ve değer algın ${signsOf(big[3]).map(i=>signs[i][4]).join(' ya da ')} üzerinden ifade bulabilir.</p>${unknown?'':`<p><b>MC ${signs[signIndex(c.mc)][0]}:</b> Görünür hedeflerinde ${signs[signIndex(c.mc)][4]} araştırmaya değer.</p>`}</div></div><div class="card pad"><h2 class="card-title">◇ Gezegen yorumları</h2><div class="interpretations">${big.map(p=>`<details><summary>${p.symbol} ${p.name} · ${posText(p)}</summary><p>${pointMeaning(p)}</p></details>`).join('')}</div></div><div class="card pad"><h2 class="card-title">✶ Doğum haritası açıları</h2><div class="aspects-grid">${natalAspects(big,natalAspectTypes).slice(0,18).map(a=>`<div class="aspect-item"><b>${a.a.symbol} ${a.a.name} · ${a.name} · ${a.b.symbol} ${a.b.name}</b><small>${a.day?`${a.day.min.toFixed(1)}–${a.day.max.toFixed(1)}° orb`:a.a.text||a.b.text?'yaklaşık':`${a.orb.toFixed(1)}° orb`}</small><p>${a.a.domain} ile ${a.b.domain} arasında ${a.meaning}.</p></div>`).join('')}</div><p class="hint">Açılar gezegen boylamları arasındaki geometrik ilişkidir; yorumlar keşif içindir. ${natalAspects(big,natalAspectTypes).length>18?'Burada en yakın 18 açı var; hepsi aşağıdaki ayrıntılı listede.':'Haritandaki bütün açılar burada.'} Sınırlar ${natalOrbText()}; ayrıntılı liste de aynı sınırları kullanır.</p></div>${unknown?'':`<div class="card pad"><h2 class="card-title">▣ On iki ev</h2><div class="houses-grid">${cusps.map((h,i)=>`<div><b>${i+1}. Ev · ${signs[signIndex(h)][1]} ${signs[signIndex(h)][0]}</b><small>${houseTopics[i]}</small></div>`).join('')}</div></div>`}`}
  catch(error){mystic.chart=null;chartHtml=`<div class="card pad"><p class="error-text">Harita hesaplanamadı: ${esc(error.message)}</p></div>`}}
// Doğum saati alanı boş başlar: girilmemiş saat kesin 12.00 diye kaydedilmesin; saat ya da "bilmiyorum" seçilir (Codex 12 Ara tur 17)
  return `${header('KİŞİSEL GÖKYÜZÜ','Doğum haritam ✷','Gün, saat ve doğum yerini gir; gökyüzünün o andaki yerleşimlerini gör.')}<div class="card pad birth-form-card"><h2 class="card-title">✧ Doğum bilgileri</h2><form id="birthForm" data-for="${attr(item?.id||'')}"><div class="form-row"><div class="form-field"><label for="bfName">Ad (isteğe bağlı)</label><input name="name" id="bfName" value="${attr(d.name||'')}" placeholder="Haritama isim ver"></div><div class="form-field"><label for="birthCity">Doğum yeri ara</label><div class="city-search"><input id="birthCity" name="city" value="${attr(location.city||'')}" autocomplete="off" placeholder="İstanbul, İzmir, Berlin..."><button class="soft-btn" type="button" id="citySearch">Ara</button></div><div id="cityResults" class="city-results" aria-live="polite"></div><small>Yazdığın şehir adı, konumunu bulmak için Open-Meteo'ya gönderilir.</small></div></div><div class="form-row"><div class="form-field"><label for="bfDate">Doğum günü</label><input name="date" id="bfDate" type="date" required value="${attr(d.date||'')}"></div><div class="form-field"><label for="bfTime">Doğum saati</label><input name="time" id="bfTime" type="time" required value="${attr(d.time||'')}"${/^\d\d:\d\d:\d\d/.test(d.time||'')?(/\./.test(d.time)?' step="any"':' step="1"'):''}></div></div><div class="form-row"><div class="form-field"><label for="bfLat">Enlem (Kuzey +)</label><input name="latitude" id="bfLat" type="number" step="any" min="-89" max="89" required value="${attr(location.latitude??'')}"></div><div class="form-field"><label for="bfLon">Boylam (Doğu +)</label><input name="longitude" id="bfLon" type="number" step="any" min="-180" max="180" required value="${attr(location.longitude??'')}"></div></div><div class="form-field"><label for="bfZone">Saat dilimi (IANA)</label><input name="timezone" id="bfZone" required value="${attr(location.timezone||'Europe/Istanbul')}" placeholder="Europe/Istanbul"><small>Şehir seçtiğinde otomatik dolar. Doğum saatini yerel saat olarak gir.</small></div><button class="primary-btn" type="submit">✷ Haritamı oluştur ve kaydet</button> ${item?`<button class="soft-btn" type="button" id="deleteProfile">Haritayı sil</button>`:""}<p class="hint">Giriş yapmadıysan bilgiler yalnızca bu cihazda saklanır; hesabınla girersen hesabına da eşitlenir. Tarihsel saat dilimleri ve belirsiz doğum saatleri yükselen/ev sonucunu değiştirebilir.</p></form></div>${chartHtml}`;
}
function renderWheel(c){const size=330,center=165,outer=145;let lines='';for(let i=0;i<12;i++){let a=(i*30-90)*Math.PI/180,x=center+outer*Math.cos(a),y=center+outer*Math.sin(a);lines+=`<line x1="165" y1="165" x2="${x}" y2="${y}" stroke="#7e6d82" stroke-opacity=".55"/>`}
  const symbols=signs.map((s,i)=>{let a=(i*30+15-90)*Math.PI/180;return `<text x="${center+124*Math.cos(a)}" y="${center+124*Math.sin(a)}" text-anchor="middle" dominant-baseline="middle" font-size="19" fill="#e7c78e">${s[1]}</text>`}).join('');
  const bodies=c.points.map((p,i)=>{let a=(p.lon-90)*Math.PI/180,r=80-(i%3)*10;return `<text x="${center+r*Math.cos(a)}" y="${center+r*Math.sin(a)}" text-anchor="middle" dominant-baseline="middle" font-size="18" fill="#f1e5cf"><title>${p.name}: ${signText(p.lon)}</title>${p.symbol}</text>`}).join('');
  return `<svg class="birth-wheel" viewBox="0 0 ${size} ${size}" role="img" aria-label="Doğum haritası çarkı"><circle cx="165" cy="165" r="150" fill="#0d142b" stroke="#d9ba80" stroke-width="2"/><circle cx="165" cy="165" r="105" fill="#1a213b" stroke="#8d789a"/>${lines}<circle cx="165" cy="165" r="46" fill="#11172b" stroke="#d9ba80"/>${symbols}${bodies}<text x="165" y="162" text-anchor="middle" font-size="12" fill="#e6c58c">↗ ${signs[signIndex(c.asc)][1]}</text><text x="165" y="179" text-anchor="middle" font-size="10" fill="#c7b7d4">YÜKSELEN</text></svg>`
}
function renderCalculator(){
  const item=profileItem();let c=null,bad='';if(item)try{c=buildChart(item.data)}catch(error){bad=error.message}
  if(c&&!c.profile.unknownTime&&!Number.isFinite(c[mystic.calculator]??0)){c=null;bad='Doğum yeri eksik.'}
  const choices=[['sun','Güneş burcum','☉','Öz kimlik'],['moon','Ay burcum','☽','Duygusal ritim'],['asc','Yükselen burcum','↗','İlk izlenim ve 1. ev'],['mercury','Merkür burcum','☿','Düşünce ve iletişim'],['venus','Venüs burcum','♀','Sevgi dili ve değerler'],['mars','Mars burcum','♂','Eylem ve motivasyon'],['jupiter','Jüpiter burcum','♃','Büyüme ve inanç'],['saturn','Satürn burcum','♄','Sınırlar ve sorumluluk'],['mc','MC burcum','✷','Kariyer yönü'],['phase','Doğum Ay evrem','◐','Ay ve Güneş ilişkisi']];
  let selected=choices.find(x=>x[0]===mystic.calculator)||choices[0];let result='';
  if(c&&c.profile.unknownTime&&(mystic.calculator==='asc'||mystic.calculator==='mc'))result='<h2>Doğum saati gerekir</h2><p>Bu sonuç dakikalar içinde değişir; doğum saatin bilinmediği için gösterilmiyor. Saatini öğrenirsen doğum haritana ekleyebilirsin.</p>';
  else if(c){let point={sun:c.points[0]?.lon,moon:c.points[1]?.lon,mercury:c.points[2]?.lon,venus:c.points[3]?.lon,mars:c.points[4]?.lon,jupiter:c.points[5]?.lon,saturn:c.points[6]?.lon,asc:c.asc,mc:c.mc}[mystic.calculator];let phase=moonPhase(c.points);result=mystic.calculator==='phase'?`<h2>${phase.name}</h2><p>Doğduğunda Ay diskinin yaklaşık %${phase.illumination} kadarı aydınlıktı.</p>`:`<h2>${signText(point)}</h2><p>${mystic.calculator==='asc'?'Yükselen, doğu ufkunda yükselen ekliptik derecesidir. Doğum saati ve yerindeki küçük farklar sonucu etkileyebilir.':mystic.calculator==='mc'?'MC, doğum anında ekliptiğin üst meridyenle kesişimidir. Kariyer ve görünür yönle ilişkilendirilir.':pointMeaning(c.points.find(x=>x.lon===point)||c.points[3])}</p>`;
    if(c.profile.unknownTime){
      const p=c.points.find(x=>x.key.toLowerCase()===mystic.calculator),ph=dayPhases(c);
      if(p?.text)result=`<h2>${posText(p)}</h2><p>${pointMeaning(p)}</p><p class="hint">Doğum saatin bilinmediği için derece gösterilmiyor${p.key==='Moon'?'; Ay bir günde yaklaşık 13° yol alır':''}.${sure(p)?'':` O gün ${p.name} burç değiştirmiş.`}</p>`;
      else if(p?.deg)result=`<h2>${p.deg}</h2><p>${pointMeaning(p)}</p><p class="hint">Doğum saatin bilinmediği için ${p.name} o gün boyunca alabileceği derecelerle gösteriliyor; dakikası saate bağlı.</p>`;
      else if(mystic.calculator==='phase')result=`<h2>${ph.map(x=>x.name).join(' ya da ')}</h2><p class="hint">${ph.length>1?'Ay evresi o gün değişmiş; hangisi olduğunu doğum saatin belirler.':'O gün boyunca evre aynıydı.'}</p>`;
    }}
  return `${header('KÜÇÜK HESAPLAR','Astro hesaplayıcılar ◇','Doğum haritandan seçili yerleşimi ve anlamını hızlıca gör.')}<div class="calc-grid">${choices.map(([id,title,icon,sub])=>`<button class="card calc-choice ${mystic.calculator===id?'active':''}" aria-pressed="${mystic.calculator===id}" data-calc="${id}"><span>${icon}</span><b>${title}</b><small>${sub}</small></button>`).join('')}</div><div class="card pad calc-result"><div class="eyebrow">${selected[1].toLocaleUpperCase('tr-TR')}</div>${c?result:bad?`<h2>Harita hesaplanamadı</h2><p>${esc(bad)}</p><button class="primary-btn" data-nav="natal">Doğum bilgilerimi düzenle</button>`:`<h2>Önce doğum haritanı oluştur ✷</h2><p>Doğum tarihi, saat ve yer bilgilerinle gerçek gezegen yerleşimlerini hesaplayabiliriz.</p><button class="primary-btn" data-nav="natal">Doğum haritasına git</button>`}</div>`;
}
function renderReadings(){const readings=live('tarot_reading').sort((a,b)=>b.updated-a.updated);return `${header('KART GÜNLÜĞÜ','Okuma defteri ▤','Sorduğun sorulara ve çektiğin kartlara geri dön.')}<div class="readings-grid">${readings.length?readings.map(x=>`<div class="card pad saved-reading"><div class="eyebrow">${x.data.mode==='reader'?'YORUMCU MASASI':'KLASİK OKUMA'} · ${new Date(x.updated*1000).toLocaleDateString('tr-TR')}</div><h2>${esc(x.data.question||'Sorulmamış bir soru')}</h2><div class="saved-card-list">${x.data.cards.map(id=>{const c=deck.find(y=>y.id===id);return `<span>${esc(c?.symbol||'✧')} ${esc(c?.name||id)}</span>`}).join('')}</div><button class="mini-btn" data-delete-reading="${attr(x.id)}">Sil</button></div>`).join(''):empty('Henüz kaydedilmiş okuma yok. İlk kartlarını çekebilirsin.')}</div>`}
function bindMysticView(){
  $('#tarotQuestion')?.addEventListener('input',e=>{mystic.question=e.target.value});
  $('#skyDate')?.addEventListener('change',e=>{mystic.transitDate=e.target.value;render()});
  $('#birthForm')?.addEventListener('submit',async e=>{e.preventDefault();if(e.target._busy)return;/* ilk kayıtta kimlik yok: çift dokunuş iki doğum kaydı açıyordu (tur 8) */const f0=e.target;f0._busy=true;try{const v=Object.fromEntries(new FormData(e.target));v.latitude=Number(v.latitude);v.longitude=Number(v.longitude);cityGuard(v,pickedPlace(profileItem())||profileItem()?.data);if(!Number.isFinite(v.latitude)||!Number.isFinite(v.longitude))throw Error('Enlem ve boylam geçerli olmalı');v.unknownTime=!!v.unknownTime;buildChart(v);/* ekran depo geç yanıtından önce çizildiyse kayıtlı profil ekranda yok: yalnız o durumda depodan bakılır, ikinci doğum profili açılmaz (Codex b9). Ekranda profil varsa ona yazılır: başka sekmede yeniden oluşturulan profilin üstüne eski form yazılmasın (Codex b10) */let old=profileItem();if(!old)try{const fr=(await api('items')).items.filter(x=>x.kind==='birth_profile'&&!x.deleted).sort((a,b)=>b.updated-a.updated)[0];if(fr)old=fr}catch(_){}const picked=window.AyFold?await AyFold.ask(v,old?.data):v;if(!picked)return;/* Kaydetmeden hemen önce (saat seçiminden sonra) depoya bakılır: ekrandaki profil başka sekmede silinmiş ya da değiştirilmişse, ya da ekranda profil yokken başka sekmede oluşturulmuşsa eski form onu ezmez, geri getirmez, ikinci profil açmaz; ekran tazelenir ve söylenir (Codex b11, b12, b14) */{let cur=null,ok=true;try{const all=(await api('items')).items;cur=old?all.find(x=>x.id===old.id):all.find(x=>x.kind==='birth_profile'&&!x.deleted)}catch(_){ok=false}if(ok&&(old?!cur||cur.updated!==old.updated:cur)){window.refreshAyState?.();toast('Bu doğum profili başka bir sekmede değişmiş; ekran yenilendi. Yazdıklarını kontrol edip yeniden kaydet.');return}}mystic.location=null;await save('birth_profile',picked,old?.id);toast('Doğum haritan kaydedildi ✷')}catch(error){toast(error.message)}finally{f0._busy=false}});
  $('#citySearch')?.addEventListener('click',searchCity);
  $('#deleteProfile')?.addEventListener('click',async()=>{const old=profileItem();if(old&&confirm('Kaydedilmiş doğum haritasını silmek istiyor musun?')){for(const x of live('birth_profile').filter(x=>x.id!==old.id)){await api('delete',{id:x.id});state.items=state.items.filter(y=>y.id!==x.id)}/* iki cihazda ayrı açılmış eski kopya silinince ortaya çıkmasın (GPT) */await remove(old.id);mystic.location=null;mystic.chart=null;toast('Doğum haritası silindi')}});
  $('#birthCity')?.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();searchCity()}});
}
// Şehir adı değişip koordinatlar eski yerde kaldıysa kaydetme: harita yanlış yere göre çıkardı.
function cityGuard(v,ref){if(!ref||!v.city?.trim()||v.city.trim()===(ref.city||'').trim())return;if(+ref.latitude===v.latitude&&+ref.longitude===v.longitude)/* saat dilimi de değişse koordinat eski yerin (Codex) */throw Error('Doğum yerini değiştirdin ama enlem ve boylam eski yere ait. Ara düğmesine basıp listeden seç ya da koordinatları elle yaz.')}
async function searchCity(){const query=$('#birthCity')?.value.trim();if(!query||query.length<2){toast('En az iki harf yaz');return}const out=$('#cityResults');out.textContent='Şehir aranıyor…';try{const res=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=7&language=tr&format=json`);if(!res.ok)throw Error('Şehir araması şu anda kullanılamıyor');const json=await res.json();mystic.cityResults=json.results||[];out.innerHTML=mystic.cityResults.length?mystic.cityResults.map((x,i)=>`<button type="button" class="city-option" data-city="${i}">${esc(x.name)}, ${esc(x.admin1||x.country||'')} <small>${esc(x.country||'')}</small></button>`).join(''):'Sonuç bulunamadı. Koordinatları elle girebilirsin.'}catch(e){out.textContent=e.message+'; koordinatları elle girebilirsin.'}}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-tarot-mode],[data-spread],[data-ritual],[data-tarot-draw],[data-city],[data-calc],[data-delete-reading]');if(!b)return;try{
  if(b.dataset.tarotMode){if(b.dataset.tarotMode===mystic.mode)return;/* seçili moda yeniden dokunmak açılımı silmesin (Codex tur 3) */mystic.savedId=null;mystic.mode=b.dataset.tarotMode;mystic.stage='ready';mystic.selected=[];mystic.revealed=false;render();return}
  if(b.dataset.spread){if(mystic.stage!=='ready'&&mystic.stage!=='revealed')return;if(b.dataset.spread===mystic.spreadType)return;/* seçili açılıma yeniden dokunmak çekilen kartları silmesin (Codex 12 Ara tur 7) */mystic.savedId=null;mystic.orient={};mystic.spreadType=b.dataset.spread;mystic.stage='ready';mystic.selected=[];mystic.revealed=false;mystic.spread=[];render();return}
  if(b.dataset.ritual==='start'){const need=(id,msg)=>{toast(msg);const t=$('#'+id);if(t){t.focus();t.classList.add('q-need');setTimeout(()=>t.classList.remove('q-need'),1800)}};if((mystic.question||'').trim().length<3){need('tarotQuestion','Önce aklındaki soruyu yaz. Kartlar bir soruya cevap verir.');return}if(mystic.spreadType==='paths'&&!((mystic.optA||'').trim()&&(mystic.optB||'').trim())){need((mystic.optA||'').trim()?'optB':'optA','İki yol açılımı için iki seçeneği de yaz.');return}mystic.savedId=null;mystic.note='';mystic.shareQ=false;/* yeni okuma: önceki okumanın notu taşınmasın (GPT) */mystic.stage='shuffling';render();return}
  if(b.dataset.ritual==='stop'){const ids=deck.map(x=>x.id);for(let i=ids.length-1;i>0;i--){const buf=new Uint32Array(1);crypto.getRandomValues(buf);const j=buf[0]%(i+1);[ids[i],ids[j]]=[ids[j],ids[i]]}mystic.spread=ids;mystic.stage='stopped';mystic.rev=!!state.settings.reversed_cards/* ters kart kuralı açılım başında sabitlenir; arada eşitlenen ayar kalan kartları değiştirmez (Codex 12 Ara tur 16) */;render();return}
  if(b.hasAttribute('data-tarot-draw')){if(mystic.stage!=='stopped')return;const index=Number(b.dataset.tarotDraw),id=mystic.spread[index];if(!id||mystic.selected.includes(id))return;mystic.selected.push(id);mystic.orient=mystic.orient||{};{const rb=new Uint8Array(1);crypto.getRandomValues(rb);mystic.orient[id]=!!(mystic.rev??state.settings.reversed_cards)&&rb[0]<96;}b.classList.add('chosen');b.disabled=true;const slot=$$('.reading-slot')[mystic.selected.length-1];slot.querySelector('.tarot-card').outerHTML=`<div class="tarot-card has-card">${cardBack()}</div>`;if(mystic.selected.length===spreadOf().positions.length){mystic.stage='picked';setTimeout(render,450)}return}
  if(b.dataset.ritual==='reveal'){mystic.revealed=true;mystic.stage='revealed';render();return}
  if(b.dataset.ritual==='reset'){mystic.savedId=null;mystic.shareQ=false;mystic.orient={};mystic.stage='ready';mystic.selected=[];mystic.revealed=false;mystic.spread=[];mystic.note='';render();return}
  // Aynı açılım ikinci kez kaydedilince yeni kayıt açılmaz, ilk kayıt güncellenir (kayıt bu arada silindiyse yenisi açılır).
  if(b.dataset.ritual==='save'){if(b.disabled)return;let had=mystic.savedId&&live('tarot_reading').find(x=>x.id===mystic.savedId);const old=mystic.savedId;
    /* Kaydedilmiş okuma artık defterde yok (başka sekmede, cihazda ya da listeden silindi): sessizce yeni kimlikle kopya açılmaz.
     * Söylenir, not durur, düğme "Okumayı kaydet"e döner; kişi isterse ona basıp yeni okuma olarak kaydeder (bağımsız test, c38d51e). */
    const gone=()=>{mystic.savedId=null;mystic.draftId=null;mystic.savedNote=undefined;render();toast('Bu okuma defterden silinmiş (başka bir sekmede ya da cihazda). Notun duruyor; yeni okuma olarak saklamak istersen “Okumayı kaydet”e bas.')};
    if(old&&!had){gone();return}
    // draftId: aynı açılım başka sekmede aynı soru, kart ve notla kaydedildiyse o okuma güncellenir; farklıysa ya da silindiyse yeni okuma (beta 15 Ara)
    if(!old&&mystic.draftId){b.disabled=true;const q=mystic.question.trim(),n=mystic.note||'',key=d=>JSON.stringify([d.cards,d.reversed||[],d.question||'',d.note||'',d.optA||'',d.optB||'',d.spread||'']),tw=await window.ayDraftTwin(mystic.draftId,d=>key(d)===key({cards:mystic.selected,reversed:mystic.selected.filter(id=>mystic.orient?.[id]),question:q,note:n,optA:mystic.optA||'',optB:mystic.optB||'',spread:mystic.spreadType}));b.disabled=false;if(tw.twin)had=live('tarot_reading').find(x=>x.id===tw.twin.id)||tw.twin;else if(tw.fresh)mystic.draftId=null}
    b.disabled=true;mystic.savedId=had?.id||mystic.draftId||window.ayUuid();const extra=had?{...had.data}:{date:today(),at:Date.now()},base=mystic.savedNote,kept=had&&had.data.note||'',mine=mystic.note||'';if(had&&base!==undefined&&kept!==base)mystic.note=mine===base?kept:kept&&!`\n${mine}\n`.includes(`\n${kept}\n`)?kept+'\n'+mine:mine;mystic.savedNote=mystic.note||'';try{await save('tarot_reading',{...extra,mode:mystic.mode,spread:mystic.spreadType,positions:spreadOf().positions.map(p=>p[0]),optA:mystic.optA||'',optB:mystic.optB||'',question:mystic.question.trim(),cards:mystic.selected,reversed:mystic.selected.filter(id=>mystic.orient?.[id]),note:mystic.note||''},mystic.savedId)}catch(error){b.disabled=false;if(error.gone){gone();return}mystic.savedId=old;mystic.savedNote=base;if(error.stale){toast(error.message);return}const own=mystic.note&&$('.personal-note');if(own&&window.AyRescue){AyRescue(own,error,mystic.note,()=>$('[data-ritual="save"]')?.click());return}throw error}toast(had?'Okuman güncellendi ✦':'Okuma defterine kaydedildi ✦');return}
  if(b.dataset.city){const x=mystic.cityResults[Number(b.dataset.city)];if(!x)return;const form=$('#birthForm');form.elements.city.value=`${x.name}, ${x.country||''}`;form.elements.latitude.value=x.latitude;form.elements.longitude.value=x.longitude;form.elements.timezone.value=x.timezone||'UTC';mystic.location={for:placeKey(profileItem()),city:form.elements.city.value,latitude:x.latitude,longitude:x.longitude,timezone:x.timezone};$('#cityResults').innerHTML='';return}
  if(b.dataset.calc){mystic.calculator=b.dataset.calc;render();return}
  if(b.dataset.deleteReading){if(!confirm('Bu okuma ve notu silinsin mi?'))return;await remove(b.dataset.deleteReading);toast('Okuma silindi');return}
}catch(error){toast(error.message)}});
document.addEventListener('input',e=>{if(e.target.id==='optA')mystic.optA=e.target.value;if(e.target.id==='optB')mystic.optB=e.target.value});

document.addEventListener('change',e=>{if(e.target.id==='reversedToggle')api('settings',{reversed_cards:e.target.checked}).then(({settings})=>{state.settings=settings;render()},(err)=>{toast(err?.ayLocal?err.message:'Ayar kaydedilemedi.');render()})});
