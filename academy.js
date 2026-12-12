/*
 * Ay Atlası — Astroloji Atlası ve Akademi (ChatGPT listesi I01–I05, I07, I08, I15, I43, I46, K25).
 *
 *   • Ansiklopedi: 12 burç, 10 gezegen, 12 ev, açılar ve sözlük; her burç/gezegen ilgili
 *     tarot kartına bağlanır (Altın Şafak eşleşmeleri — astroloji ↔ tarot köprüsü).
 *   • Akademi: burç, gezegen, ev, açı ve tarot kartlarından OTOMATİK üretilen testler.
 *     Doğru/yanlış sayısı ve en iyi skor ayarlara yazılır (cihazlar arası eşitlenir).
 * Metinler Ay Atlası için yazılmıştır.
 */
(() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const SIGN = [
    ['Mars', 'M4', 'Koç, zodyağın ilk burcu: kıvılcım, cesaret ve "ben" diyebilmek. Doğrudan, hızlı ve öncüdür; sabrı ve başkalarını hesaba katmayı öğrenir.'],
    ['Venüs', 'M5', 'Boğa, beden ve duyuların burcu: istikrar, güven ve sahip olduklarının kıymeti. Sadık ve sabırlıdır; değişime direnmeyi bırakmayı öğrenir.'],
    ['Merkür', 'M6', 'İkizler, merakın burcu: konuşmak, öğrenmek, bağlantı kurmak. Çok yönlü ve hızlıdır; derinleşmeyi ve tek şeye odaklanmayı öğrenir.'],
    ['Ay', 'M7', 'Yengeç, yuvanın burcu: aidiyet, bakım ve duygusal hafıza. Koruyucu ve sezgiseldir; kabuğundan çıkmayı öğrenir.'],
    ['Güneş', 'M8', 'Aslan, yüreğin burcu: yaratıcılık, cömertlik ve görünür olmak. Sıcak ve sadıktır; alkış olmadan da değerli olduğunu öğrenir.'],
    ['Merkür', 'M9', 'Başak, özenin burcu: düzen, hizmet ve iyileştirme. Titiz ve yardımseverdir; mükemmeliyetçiliği bırakmayı öğrenir.'],
    ['Venüs', 'M11', 'Terazi, ilişkinin burcu: denge, adalet ve güzellik. Diplomatik ve zariftir; kendi isteğini de söylemeyi öğrenir.'],
    ['Plüton (geleneksel: Mars)', 'M13', 'Akrep, derinliğin burcu: tutku, dönüşüm ve gizli olanı görmek. Yoğun ve sadıktır; kontrolü bırakıp güvenmeyi öğrenir.'],
    ['Jüpiter', 'M14', 'Yay, ufkun burcu: anlam, yolculuk ve özgürlük. İyimser ve dürüsttür; vaat ettiğini tamamlamayı öğrenir.'],
    ['Satürn', 'M15', 'Oğlak, dağın burcu: hedef, sorumluluk ve ustalık. Disiplinli ve kararlıdır; yumuşamayı ve dinlenmeyi öğrenir.'],
    ['Uranüs (geleneksel: Satürn)', 'M17', 'Kova, geleceğin burcu: özgünlük, topluluk ve yenilik. Bağımsız ve vizyonerdir; duygularla yakınlık kurmayı öğrenir.'],
    ['Neptün (geleneksel: Jüpiter)', 'M18', 'Balık, okyanusun burcu: sezgi, şefkat ve hayal gücü. Empatik ve yaratıcıdır; sınır çizmeyi öğrenir.']
  ];
  const PLANET = {
    Sun: ['M19', 'Kimliğin merkezi: canlılık, irade, neyle parladığın.', 'Güneş Sistemi\'nin yıldızı; Dünya\'dan yaklaşık 150 milyon km uzakta. Gökyüzünde yılda bir tur atar (her burçta ~30 gün).'],
    Moon: ['M2', 'Duygular, ihtiyaçlar, güvende hissettiren şeyler ve iç ritim.', 'Dünya\'nın uydusu; zodyağı 27,3 günde dolaşır, her burçta yaklaşık 2,5 gün kalır.'],
    Mercury: ['M1', 'Düşünce, söz, öğrenme ve bağlantı kurma biçimin.', 'Güneş\'e en yakın gezegen; yılda üç kez yaklaşık üç haftalık retro yapar.'],
    Venus: ['M3', 'Sevgi dili, değerler, güzellik ve neyden keyif aldığın.', 'Gökyüzündeki en parlak gezegen; "sabah/akşam yıldızı". 19 ayda bir retro yapar.'],
    Mars: ['M16', 'Eylem, arzu, cesaret ve öfkeyle ilişkin.', 'Kızıl gezegen; zodyağı yaklaşık 2 yılda dolaşır, iki yılda bir retro yapar.'],
    Jupiter: ['M10', 'Büyüme, anlam, inanç ve fırsatlar.', 'En büyük gezegen; her burçta yaklaşık bir yıl kalır (12 yıllık döngü).'],
    Saturn: ['M21', 'Sınırlar, sorumluluk, zaman ve ustalık.', 'Halkalı gezegen; her burçta yaklaşık 2,5 yıl kalır (29,5 yıllık döngü, "Satürn dönüşü").'],
    Uranus: ['M0', 'Özgürlük, ani değişim, özgünlük ve uyanış.', '1781\'de keşfedildi; bir turu 84 yıl sürer. Bir kuşağı etkileyen gezegenlerdendir.'],
    Neptune: ['M12', 'Hayal, sezgi, şefkat ve sınırların çözülmesi.', '1846\'da keşfedildi; bir turu yaklaşık 165 yıl.'],
    Pluto: ['M20', 'Derin dönüşüm, güç ve yeniden doğuş.', '1930\'da keşfedildi, bugün cüce gezegen sayılıyor; bir turu yaklaşık 248 yıl.']
  };
  const HOUSE = ['Kim olduğun ve nasıl göründüğün; beden, başlangıçlar, ilk izlenim.', 'Para, kaynaklar, yetenekler ve özdeğer.', 'İletişim, kardeşler, yakın çevre, kısa yolculuklar ve öğrenme.', 'Ev, aile, kökler ve iç dünyan.', 'Yaratıcılık, aşk, oyun, çocuklar ve keyif.', 'Gündelik iş, rutinler, sağlık ve hizmet.', 'Evlilik, ortaklıklar ve birebir ilişkiler.', 'Paylaşılan kaynaklar, yakınlık, kriz ve dönüşüm.', 'İnançlar, felsefe, yüksek öğrenim ve uzak yolculuklar.', 'Kariyer, toplumsal rol, hedefler ve görünürlük.', 'Arkadaşlar, topluluklar, umutlar ve gelecek.', 'Bilinçdışı, yalnızlık, dinlenme, gizli olan ve ruhsal arayış.'];
  const ASPECTS = [['☌', 'Kavuşum', '0°', 'İki enerji birleşir; yoğun, odaklı.'], ['⚹', 'Altmışlık', '60°', 'Fırsat ve iş birliği; adım atınca açılır.'], ['□', 'Kare', '90°', 'Gerilim ve sürtünme; harekete ve büyümeye zorlar.'], ['△', 'Üçgen', '120°', 'Akış ve doğal yetenek; kolaylık.'], ['☍', 'Karşıt', '180°', 'Denge ve aynalama; ilişkilerle farkındalık.'], ['⚺', 'Yarım altmışlık', '30°', 'İnce bir ayar ihtiyacı.'], ['∠', 'Yarım kare', '45°', 'Hafif ama ısrarcı bir sürtünme.'], ['⚼', 'Bir buçuk kare', '135°', 'Dolaylı gerilim.'], ['⚻', 'Quincunx', '150°', 'Birbirine benzemeyen iki enerji; sürekli uyarlama.']];
  const GLOSSARY = [
    ['Yükselen (ASC)', 'Doğum anında doğu ufkunda yükselen burç; 1. evin başı, dışa dönük kimlik.'], ['MC (Tepe noktası)', 'Gökyüzünün en yüksek noktası; kariyer ve görünürlük ekseni.'],
    ['Ev', 'Haritanın 12 yaşam alanından biri.'], ['Ev sistemi', 'Evlerin nasıl bölüneceğini belirleyen yöntem: Tam Burç, Placidus, Eşit Ev, Porphyry...'],
    ['Açı', 'İki gezegen arasındaki belirli açısal mesafe (0°, 60°, 90°, 120°, 180°...).'], ['Orb', 'Bir açının tam değerinden ne kadar sapmaya izin verildiği.'],
    ['Transit', 'Bugünkü bir gezegenin doğum haritandaki bir noktayla açı yapması.'], ['Retro', 'Bir gezegenin Dünya\'dan bakınca geri gidiyormuş gibi görünmesi.'],
    ['İstasyon', 'Gezegenin retroya girerken veya çıkarken durağan göründüğü an.'], ['Element', 'Ateş, toprak, hava, su: burçların dört temel mizacı.'],
    ['Nitelik', 'Öncü, sabit, değişken: burçların harekete geçme biçimi.'], ['Yönetici gezegen', 'Bir burcu "yöneten", onunla en uyumlu gezegen.'],
    ['Dignity', 'Gezegenin bulunduğu burçta güçlü (yönetim, yücelme) ya da zorlanan (zarar, düşüş) durumu.'], ['Sect', 'Haritanın gündüz mü gece mi olduğu (Güneş ufkun üstünde mi).'],
    ['Combust', 'Gezegenin Güneş\'e çok yakın olup ışığında kaybolması (≤8,5°).'], ['Cazimi', 'Gezegenin Güneş\'in tam kalbinde olması (≤17′); güçlü sayılır.'],
    ['Stelyum', 'Aynı burçta ya da evde üç veya daha fazla gezegen.'], ['T-kare', 'Bir karşıtlık ve ikisine de kare yapan üçüncü gezegen.'],
    ['Büyük üçgen', 'Aynı elementte birbirine üçgen yapan üç gezegen.'], ['Yod', 'İki quincunx ve bir altmışlıktan oluşan "kader parmağı".'],
    ['Ay Düğümleri', 'Ay\'ın yörüngesinin ekliptiği kestiği iki nokta; Kuzey (gelişim) ve Güney (alışkanlık).'], ['Lilith', 'Kara Ay; Ay yörüngesinin Dünya\'dan en uzak noktası.'],
    ['Şans Noktası', 'Yükselen, Güneş ve Ay\'dan hesaplanan bereket noktası.'], ['Ay boşlukta', 'Ay\'ın burç değiştirmeden önceki son ana açısından burç girişine kadar olan dönem.'],
    ['Sinastri', 'İki kişinin haritalarının karşılaştırılması.'], ['Kompozit', 'İki haritanın orta noktalarından oluşan ilişki haritası.'],
    ['Solar return', 'Güneş\'in doğumdaki derecesine döndüğü an; kişisel yılın haritası.'], ['Profeksiyon', 'Her yaşın bir ev ilerletildiği geleneksel yıllık zamanlama yöntemi.'],
    ['Satürn dönüşü', 'Satürn\'ün doğumdaki yerine dönmesi (yaklaşık 29,5 yaş); olgunlaşma dönemi.'], ['Tropikal zodyak', 'Mevsimlere (ilkbahar noktası = 0° Koç) dayalı zodyak; Ay Atlası bunu kullanır.']
  ];

  let section = 'signs', openSign = 0, openPlanet = 'Sun';
  const cardBtn = id => { const c = deck.find(x => x.id === id); return c ? `<button class="sym-card ac-card" data-open-card="${e(id)}"><img src="${e(c.image)}" alt=""><span><b>Tarot karşılığı · ${e(c.name)}</b><small>${e(window.AY_MEANINGS?.[id]?.oz || '')}</small></span></button>` : ''; };

  function encyclopedia() {
    if (section === 'signs') {
      const s = signs[openSign], x = SIGN[openSign];
      return `<div class="hs-signs">${signs.map((z, i) => `<button class="hs-sign ${i === openSign ? 'active' : ''}" data-ac-sign="${i}"><span>${z[1]}︎</span><small>${e(z[0])}</small></button>`).join('')}</div>
<div class="ac-entry"><h2 class="card-title">${s[1]}︎ ${e(s[0])}</h2><div class="ta-sky"><span>${e(s[2])}</span><span>${e(s[3])}</span><span>Yönetici: ${e(x[0])}</span></div><p>${e(x[2])}</p><p class="ap-dig">Anahtar temalar: ${e(s[4])}.</p>${cardBtn(x[1])}<p class="letter-question">Hayatımda ${e(s[0])} enerjisini en çok nerede yaşıyorum?</p></div>`;
    }
    if (section === 'planets') {
      const list = typeof planets !== 'undefined' ? planets : [];
      const p = list.find(z => z[0] === openPlanet) || list[0], x = PLANET[p[0]];
      return `<div class="atlas-filters">${list.map(z => `<button class="mini-btn ${z[0] === openPlanet ? 'active' : ''}" data-ac-planet="${z[0]}">${z[2]} ${e(z[1])}</button>`).join('')}</div>
<div class="ac-entry"><h2 class="card-title">${p[2]} ${e(p[1])}</h2><p>${e(x[1])}</p><p class="ap-dig"><b>Astronomide:</b> ${e(x[2])}</p><p class="ap-dig"><b>Haritada:</b> ${e(p[3])}.</p>${cardBtn(x[0])}</div>`;
    }
    if (section === 'houses') return `<div class="houses-grid ac-houses">${HOUSE.map((h, i) => `<div><b>${i + 1}. ev · ${e(houseTopics[i])}</b><small>${e(h)}</small></div>`).join('')}</div><p class="hint">Köşe evler (1, 4, 7, 10) eylem, ardıl evler (2, 5, 8, 11) istikrar, düşen evler (3, 6, 9, 12) öğrenme ve uyum alanlarıdır.</p>`;
    if (section === 'aspects') return `<div class="ae-asp">${ASPECTS.map(a => `<div class="ae-row"><span><b>${a[0]}</b> ${e(a[1])} · ${a[2]}</span><small>${e(a[3])}</small></div>`).join('')}</div><p class="hint">İlk beşi ana açılardır; diğerleri minör açılardır ve daha küçük orb ile kullanılır.</p>`;
    return `<div class="ac-gloss">${GLOSSARY.map(g => `<details><summary>${e(g[0])}</summary><p>${e(g[1])}</p></details>`).join('')}</div>`;
  }

  /* ---------- Akademi: otomatik testler ---------- */
  let quiz = null;
  const rnd = n => { const b = new Uint32Array(1); crypto.getRandomValues(b); return b[0] % n; };
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function makeQuestion(topic) {
    const opts = (right, pool) => shuffle([right, ...shuffle([...new Set(pool)].filter(x => x !== right)).slice(0, 3)]);
    if (topic === 'element') { const i = rnd(12); return { q: `${signs[i][0]} hangi elementtedir?`, a: signs[i][2], o: opts(signs[i][2], ['ateş', 'toprak', 'hava', 'su']) }; }
    if (topic === 'modality') { const i = rnd(12); return { q: `${signs[i][0]} burcunun niteliği nedir?`, a: signs[i][3], o: shuffle(['Öncü', 'Sabit', 'Değişken']) }; }
    if (topic === 'ruler') { const i = rnd(12); return { q: `${signs[i][0]} burcunun (modern) yöneticisi hangisidir?`, a: SIGN[i][0], o: opts(SIGN[i][0], SIGN.map(x => x[0])) }; }
    if (topic === 'house') { const i = rnd(12); return { q: `"${houseTopics[i]}" hangi evin konusudur?`, a: `${i + 1}. ev`, o: opts(`${i + 1}. ev`, houseTopics.map((_, k) => `${k + 1}. ev`)) }; }
    if (topic === 'aspect') { const a = ASPECTS[rnd(5)]; return { q: `${a[2]} açının adı nedir?`, a: a[1], o: opts(a[1], ASPECTS.slice(0, 5).map(x => x[1])) }; }
    if (topic === 'card') { const ids = Object.keys(window.AY_MEANINGS || {}); const id = ids[rnd(ids.length)]; const m = window.AY_MEANINGS[id]; const name = deck.find(c => c.id === id).name; return { q: `"${m.oz}" — bu öz hangi karta ait?`, a: name, o: opts(name, ids.map(k => deck.find(c => c.id === k).name)) }; }
    const id = Object.keys(window.AY_MEANINGS || {})[rnd(78)]; const name = deck.find(c => c.id === id).name; const kw = window.AY_MEANINGS[id].anahtar.slice(0, 3).join(', ');
    return { q: `Anahtar kelimeleri "${kw}" olan kart hangisi?`, a: name, o: opts(name, deck.map(c => c.name)) };
  }
  const TOPICS = [['mix', 'Karışık'], ['element', 'Burç elementleri'], ['modality', 'Nitelikler'], ['ruler', 'Yöneticiler'], ['house', 'Evler'], ['aspect', 'Açılar'], ['card', 'Tarot özleri'], ['kw', 'Tarot anahtar kelimeleri']];
  function newQuiz(topic) {
    const pool = ['element', 'modality', 'ruler', 'house', 'aspect', 'card', 'kw'];
    quiz = { topic, owner: window.ayStorageUser?.() || '', i: 0, score: 0, answered: null, qs: Array.from({ length: 10 }, () => makeQuestion(topic === 'mix' ? pool[rnd(pool.length)] : topic)) };
  }
  function academy() {
    const best = state.settings.academy_best || {};
    if (!quiz) return `<p>Her test 10 sorudan oluşur ve her seferinde yeniden üretilir.</p><div class="ac-topics">${TOPICS.map(([k, l]) => `<button class="today-action" data-ac-quiz="${k}"><span class="ta-glyph">✦</span><b>${e(l)}</b><small>${best[k] !== undefined ? `En iyi: ${best[k]}/10` : 'Henüz denenmedi'}</small></button>`).join('')}</div>`;
    if (quiz.i >= quiz.qs.length) return `<div class="ac-result"><span class="ay-seal big fresh"></span><h2 class="card-title">${quiz.score}/10</h2><p>${quiz.score >= 9 ? 'Muhteşem! Gökyüzünü avucunun içi gibi biliyorsun.' : quiz.score >= 6 ? 'Çok iyi gidiyorsun; birkaç tur daha ve usta olacaksın.' : 'Güzel bir başlangıç. Ansiklopediye göz atıp tekrar dene.'}</p><div class="ob-choice"><button class="primary-btn" data-ac-quiz="${quiz.topic}">↻ Yeni test</button><button class="soft-btn" data-ac-back>Konulara dön</button></div></div>`;
    const q = quiz.qs[quiz.i];
    return `<div class="ac-quiz"><div class="eyebrow">SORU ${quiz.i + 1} / 10 · DOĞRU ${quiz.score}</div><h2 class="ac-q">${e(q.q)}</h2><div class="ac-opts">${q.o.map(o => `<button class="soft-btn ac-opt ${quiz.answered ? (o === q.a ? 'right' : o === quiz.answered ? 'wrong' : '') : ''}" data-ac-ans="${e(o)}" ${quiz.answered ? 'disabled' : ''}>${e(o)}</button>`).join('')}</div>${quiz.answered ? `<p class="ac-verdict" role="status" tabindex="-1">${quiz.answered === q.a ? 'Doğru ✓' : `Yanlış. Doğru cevap: ${e(q.a)}`}</p>` : ''}${quiz.answered ? `<button class="primary-btn" data-ac-next>${quiz.i === 9 ? 'Sonucu gör' : 'Sonraki soru →'}</button>` : ''}<div class="ac-leave"><button class="link-btn" data-ac-back>← Konulara dön</button></div></div>`;
  }

  let tab = 'atlas';
  function renderAcademy() {
    const S = [['signs', 'Burçlar'], ['planets', 'Gezegenler'], ['houses', 'Evler'], ['aspects', 'Açılar'], ['gloss', 'Sözlük']];
    return `${header('ÖĞREN VE KEŞFET', 'Astroloji Atlası ✧', 'Burçlar, gezegenler, evler, açılar ve sözlük; adım adım rehberler ve kendini deneyebileceğin küçük testler.')}
<div class="card pad"><div class="atlas-filters ac-tabs"><button class="mini-btn ${tab === 'atlas' ? 'active' : ''}" data-ac-tab="atlas">Ansiklopedi</button><button class="mini-btn ${tab === 'guides' ? 'active' : ''}" data-ac-tab="guides">Rehberler</button><button class="mini-btn ${tab === 'quiz' ? 'active' : ''}" data-ac-tab="quiz">Akademi testleri</button></div>
${tab === 'atlas' ? `<div class="atlas-filters ac-sec">${S.map(([k, l]) => `<button class="mini-btn ${section === k ? 'active' : ''}" data-ac-sec="${k}">${l}</button>`).join('')}</div>${encyclopedia()}` : tab === 'guides' ? (window.AyGuides ? window.AyGuides() : '') : academy()}</div>`;
  }

  document.addEventListener('click', async ev => {
    const t = ev.target.closest('[data-ac-tab]'); if (t) { tab = t.dataset.acTab; render(); return; }
    const s = ev.target.closest('[data-ac-sec]'); if (s) { section = s.dataset.acSec; render(); return; }
    const sg = ev.target.closest('[data-ac-sign]'); if (sg) { openSign = +sg.dataset.acSign; render(); return; }
    const pl = ev.target.closest('[data-ac-planet]'); if (pl) { openPlanet = pl.dataset.acPlanet; render(); return; }
    const qz = ev.target.closest('[data-ac-quiz]'); if (qz) { newQuiz(qz.dataset.acQuiz); render(); return; }
    if (ev.target.closest('[data-ac-back]')) { quiz = null; render(); return; }
    const an = ev.target.closest('[data-ac-ans]');
    if (an && quiz && !quiz.answered) { quiz.answered = an.dataset.acAns; if (quiz.answered === quiz.qs[quiz.i].a) quiz.score++; try { window.Capacitor?.isNativePlatform?.() && window.Capacitor.registerPlugin('Haptics').impact({ style: quiz.answered === quiz.qs[quiz.i].a ? 'LIGHT' : 'HEAVY' }); } catch {} render(); document.querySelector('.ac-verdict')?.focus(); return; } // sonuç yazıyla da söylenir ve odaklanır (ekran okuyucu okur), sonraki düğme hemen altında (renk tek ipucu değil; Codex tur 3)
    if (ev.target.closest('[data-ac-next]') && quiz) {
      quiz.i++; quiz.answered = null;
      // Test başka kutuda (misafir ya da başka hesap) başladıysa skor bu hesaba yazılmaz (Codex 11 Ara tur 5)
      if (quiz.i >= quiz.qs.length && quiz.owner !== (window.ayStorageUser?.() || '')) { quiz = null; window.toast?.('Hesap değişti; bu testin sonucu kaydedilmedi.'); render(); return; }
      // büyük olan kalır; tek adımda, başka konunun skoru silinmez (GPT). Yazılamazsa sonuç yine gösterilir, skorun kaydedilmediği söylenir (Codex 12 Ara tur 9)
      if (quiz.i >= quiz.qs.length) { try { const { settings } = await window.localApi('setting_at', { path: 'academy_best/' + quiz.topic, value: quiz.score }); state.settings = settings; } catch (err) { window.toast?.('Sonucun bu cihaza kaydedilemedi' + (err?.ayLocal && err.message ? ': ' + err.message : '.')); } }
      render();
      // Yeni soruya (ya da sonuca) geçince odak başlığa verilir: odaktaki "Sonraki soru" düğmesi kaldırıldığı için odak sayfanın başına düşüyordu;
      // başlık odak alınca ekran okuyucu yeni soruyu okur (Codex 12 Ara tur 14).
      const h = document.querySelector('.ac-quiz .ac-q, .ac-result .card-title'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: false }); }
    }
  });

  window.AY_PLACE = Object.assign(window.AY_PLACE || {}, { academy: {
    get: () => ({ t: tab, s: section, p: openPlanet, g: window.AyOpenGuide?.() ?? null }),
    set: v => { if (!v) return; if (v.t) tab = v.t; if (v.s) section = v.s; if (v.p) openPlanet = v.p; if (v.g !== undefined) window.AyOpenGuide?.(v.g); }
  } });
  window.AyAcademyTab = (t, sec, planet) => { tab = t; if (sec) section = sec; if (planet) openPlanet = planet; };
  window.AY_VIEWS = Object.assign(window.AY_VIEWS || {}, { academy: renderAcademy });
  if (typeof navItems !== 'undefined' && !navItems.some(x => x[0] === 'academy')) {
    const i = navItems.findIndex(x => x[0] === 'symbols');
    navItems.splice(i + 1, 0, ['academy', '✧', 'Astroloji Atlası']);
  }
})();
