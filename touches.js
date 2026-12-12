/*
 * Ay Atlası — telefona özgü dokunuşlar.
 *
 *   1. Titreşim (Haptics): kart seçerken, kartları açarken, okumayı kaydederken ve alt
 *      sekmelere basarken hafif bir dokunsal geri bildirim. Yalnızca uygulamada.
 *   2. Paylaş: açılan bir okumayı ya da Kart Atlası'ndaki bir kartı metin olarak paylaşma.
 *      Uygulamada telefonun paylaş menüsü, tarayıcıda Web Share ya da panoya kopyalama.
 *   3. Günlük hatırlatma: Ayarlar'da açılıp kapatılan, saati seçilebilen yerel bildirim
 *      ("Günün kartı seni bekliyor"). Sunucu gerekmez; telefon kendisi hatırlatır.
 *
 * Sitenin kodu değiştirilmez: tıklamalar yakalama (capture) aşamasında dinlenir, ekstra
 * butonlar sayfa çizildikten sonra eklenir. Görünüm sitenin .soft-btn / .card sınıflarından.
 */
(() => {
  const cap = window.Capacitor;
  const isNative = !!cap?.isNativePlatform?.();
  const Haptics = isNative ? cap.registerPlugin('Haptics') : null;
  const Share = isNative ? cap.registerPlugin('Share') : null;
  const Notes = isNative ? cap.registerPlugin('LocalNotifications') : null;
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- 1. Titreşim ---------- */
  const buzz = style => { try { Haptics?.impact({ style }); } catch {} };
  const success = () => { try { Haptics?.notification({ type: 'SUCCESS' }); } catch {} };
  if (Haptics) {
    document.addEventListener('click', event => {
      const t = event.target;
      if (t.closest('[data-tarot-draw]')) buzz('LIGHT');
      else if (t.closest('[data-ritual="save"]')) success();
      else if (t.closest('[data-ritual]')) buzz('MEDIUM');
      else if (t.closest('#tabbar [data-tab], .sub-tabs [data-nav], [data-meaning-tab]')) { try { Haptics.selectionStart(); Haptics.selectionChanged(); Haptics.selectionEnd(); } catch {} }
    }, true);
  }

  /* ---------- 2. Paylaş ---------- */
  // Paylaşma sırası: uygulamada telefonun paylaş menüsü → tarayıcının paylaş özelliği →
  // panoya kopyalama → hiçbiri olmazsa metni gösteren ve kopyalama düğmesi olan küçük pencere.
  // (Ör. Linux'taki Chrome'da paylaş menüsü yoktur; pano da bazen izin vermez.)
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch {}
    try {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      const ok = document.execCommand('copy'); ta.remove(); return ok;
    } catch { return false; }
  }
  window.AyCopyText = copyText;
  window.addEventListener('ay-account-change', () => document.getElementById('shareModal')?.remove()); // önceki hesabın paylaşım metni yeni hesapta açık kalmasın (Codex 12 Ara tur 17)
  function shareModal(title, text) {
    document.getElementById('shareModal')?.remove();
    const m = document.createElement('div');
    m.id = 'shareModal'; m.className = 'atlas-overlay';
    m.innerHTML = `<div class="card pad share-card"><div class="eyebrow">PAYLAŞ</div><h2 class="card-title">${e(title)}</h2>
<textarea readonly>${e(text)}</textarea>
<div class="share-actions"><button class="primary-btn" data-share-copy>⧉ Metni kopyala</button><button class="soft-btn" data-share-close>Kapat</button></div></div>`;
    m.addEventListener('click', async ev => {
      if (ev.target === m || ev.target.closest('[data-share-close]')) { m.remove(); return; }
      if (ev.target.closest('[data-share-copy]')) {
        const ta = m.querySelector('textarea'); ta.select();
        const ok = await copyText(text);
        window.toast?.(ok ? 'Kopyalandı ✦ İstediğin yere yapıştırabilirsin.' : 'Metni seçtim; Ctrl+C ile kopyalayabilirsin.');
      }
    });
    document.body.appendChild(m);
    m.querySelector('textarea').select();
  }
  async function share(title, text) {
    // Menü beklerken hesap değiştiyse ya da çıkış başladıysa (ekran kilitli) eski hesabın metni (ör. soru) yeni bir paylaşıma ya da pencereye gitmez (Codex)
    const owner = window.ayStorageUser?.() || '', stale = () => (window.ayStorageUser?.() || '') !== owner || document.body.inert;
    const url = 'https://ssuheyyo.github.io/ay-atlasi/';
    const full = `${text}\n\n${url}`;
    const cancelled = err => /cancel|abort/i.test(String(err?.name || '') + String(err?.message || err || ''));
    if (Share) {
      try { await Share.share({ title, text: full, dialogTitle: 'Paylaş' }); return; }
      catch (err) { if (cancelled(err)) return; }
    }
    if (stale()) return;
    if (navigator.share && (!navigator.canShare || navigator.canShare({ title, text, url }))) {
      try { await navigator.share({ title, text, url }); return; }
      catch (err) { if (cancelled(err)) return; }
    }
    if (stale()) return;
    shareModal(title, full);
  }
  const M = () => window.AY_MEANINGS || {};
  const cardById = id => (typeof deck !== 'undefined' ? deck.find(c => c.id === id) : null);

  // İki Yol'da kişinin yazdığı yol adları da özeldir: paylaşımda hep nötr "A · Işık", "B · Gölge" yazar; "Soruyu da paylaş" yol adlarına izin sayılmaz.
  // Okuma defteri ve kayıt adları korur (dot, 8 Aralık).
  function readingText() {
    const pos = spreadOf().positions, reader = mystic.mode === 'reader';
    const lines = mystic.selected.map((id, i) => {
      const c = cardById(id), m = M()[id], rev = !!mystic.orient?.[id];
      const text = reader ? '' : (rev ? m?.ters : m?.oz) || '';
      return `${(pos[i] && window.ayPosName({ spread: mystic.spreadType, positions: pos.map(p => p[0]) }, i)) || `${i + 1}. kart`}: ${c?.name || ''}${rev ? ' (ters)' : ''}${text ? ` — ${text}` : ''}`;
    });
    const q = window.ayShareQ() ? mystic.question?.trim() : ''; // soru yalnız bu okumada "Soruyu da paylaş" seçildiyse (dot, GPT)
    return `☽ Ay Atlası tarot okumam${q ? `\nSoru: ${q}` : ''}\n\n${lines.join('\n')}`;
  }
  function cardText(id) {
    const c = cardById(id), m = M()[id];
    if (!c) return '';
    return `✦ ${c.name}${m ? `\n${m.oz}\n\nAnahtar kelimeler: ${m.anahtar.join(', ')}\nKendine sor: ${m.soru}` : `\n${c.meaning}`}`;
  }

  function addShareButtons() {
    // Açılmış okuma: kaydet / yeni okuma butonlarının yanına "Paylaş"
    const actions = document.querySelector('.tarot-table .ritual-actions');
    if (actions && typeof mystic !== 'undefined' && state.view === 'tarot' && mystic.revealed && !actions.querySelector('[data-share="reading"]')) {
      actions.insertAdjacentHTML('beforeend', '<button class="soft-btn" data-share="reading">⇪ Paylaş</button>');
      // Soru özeldir: paylaşım metnine ve görseline varsayılan olarak girmez, kişi isterse ekler (dot).
      if (mystic.question?.trim()) actions.insertAdjacentHTML('beforeend', `<label class="motion-setting share-q"><input type="checkbox" data-share-q ${window.ayShareQ() ? 'checked' : ''}> Soruyu da paylaş</label>`);
    }
    // Kart Atlası ayrıntısı: "Bir okumada dene" butonunun yanına "Paylaş"
    const detail = document.querySelector('.atlas-detail');
    const tryBtn = detail?.querySelector('[data-nav="tarot"]');
    if (tryBtn && !detail.querySelector('[data-share="card"]')) {
      tryBtn.insertAdjacentHTML('afterend', ' <button class="soft-btn" data-share="card">⇪ Paylaş</button>');
    }
  }
  /* İzin o okumaya bağlıdır (soru + kartlar): mod değişip Kendi destemden çekilen ya da sürdürülen başka okuma izni devralmaz
   * (GPT 17. tur: Yorumcu masasına geçince ikinci okumanın sorusu da paylaşılıyordu). */
  const qSig = () => `${(mystic.question || '').trim()}\n${(mystic.selected || []).join(',')}`;
  window.ayShareQ = () => typeof mystic !== 'undefined' && !!mystic.shareQ && mystic.shareQ === qSig();
  document.addEventListener('change', event => { if (event.target.matches?.('[data-share-q]') && typeof mystic !== 'undefined') mystic.shareQ = event.target.checked ? qSig() : false; });
  window.addEventListener('ay-account-change', () => { if (typeof mystic !== 'undefined') mystic.shareQ = false; }); // misafirin seçimi hesaba taşınmasın (GPT)
  document.addEventListener('click', event => {
    const b = event.target.closest('[data-share]');
    if (!b) return;
    event.stopPropagation();
    if (b.dataset.share === 'reading') share('Ay Atlası okumam', readingText());
    else if (b.dataset.share === 'card' && typeof featureState !== 'undefined') {
      const id = featureState.libraryCard;
      share(cardById(id)?.name || 'Ay Atlası', cardText(id));
    }
  }, true);

  /* ---------- 3. Günlük hatırlatma ---------- */
  const REMINDER_ID = 1001;
  const BODIES = [
    'Günün kartı seni bekliyor ✦',
    'Bugün gökyüzü sana ne söylüyor? Bir kart çek ☽',
    'Bir nefes, bir kart, bir not. Günün kartı hazır ✧'
  ];
  const scheduleReminder = (on, time) => Notes ? window.ayNoteQueue(ok => planReminder(on, time, ok)) : Promise.resolve(false);
  async function planReminder(on, time, ok) {
    // Eski plan silinemezse ayar değiştirilmez: kapatılmış görünüp her sabah gelmeye devam etmesin (Codex 12 Ara tur 12)
    try { await Notes.cancel({ notifications: [{ id: REMINDER_ID }] }); }
    catch (_) { if (ok()) window.toast?.('Hatırlatma değiştirilemedi; biraz sonra yeniden dene.'); return 'stuck'; }
    try {
      if (!on) return true;
      let perm = await Notes.checkPermissions();
      if (perm.display !== 'granted') perm = await Notes.requestPermissions();
      if (!ok()) return false;
      if (perm.display !== 'granted') { window.toast?.('Bildirim izni verilmedi. Telefon ayarlarından açabilirsin.'); return false; }
      const [hour, minute] = String(time || '09:00').split(':').map(Number);
      await Notes.schedule({ notifications: [{
        id: REMINDER_ID,
        title: 'Ay Atlası',
        body: BODIES[new Date().getDate() % BODIES.length],
        schedule: { on: { hour, minute }, allowWhileIdle: true }
      }] });
      return true;
    } catch (error) { window.toast?.('Hatırlatma kurulamadı.'); return 'fail'; } // 'fail': kurulum hatası (izin reddi değil); uzlaşma sonra yeniden dener (tur 20)
  }

  function reminderCard() {
    const on = !!state.settings.reminder_on;
    const time = state.settings.reminder_time || '09:00';
    return `<div class="card pad reminder-card"><div class="eyebrow">GÜNLÜK RİTÜEL</div><h2 class="card-title">Günlük hatırlatma</h2>
<p>Her gün seçtiğin saatte telefonun sana günün kartını hatırlatsın. Bildirim telefonun kendisinden gelir. Giriş yaptıysan bu tercih ve saat, diğer ayarların gibi hesabınla eşitlenir.</p>
${isNative ? `<label class="motion-setting"><input id="reminderToggle" type="checkbox" ${on ? 'checked' : ''}> Hatırlatma açık</label>
<div class="form-field reminder-time"><label for="reminderTime">Saat</label><input id="reminderTime" type="time" value="${e(time)}" ${on ? '' : 'disabled'}></div>`
      : '<p class="hint">Hatırlatma bildirimleri telefon uygulamasında çalışır.</p>'}</div>`;
  }
  function addReminderCard() {
    if (typeof state === 'undefined' || state.view !== 'settings') return;
    const inner = document.querySelector('#content .content-inner');
    if (!inner || inner.querySelector('.reminder-card')) return;
    const anchor = inner.querySelector('.settings-grid') || inner.lastElementChild;
    anchor?.insertAdjacentHTML('beforebegin', reminderCard());
  }
  async function saveReminder(on, time) {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(String(time || ''))) time = '09:00'; // temizlenen saat alanı: plan, ayar ve mesaj aynı değeri kullansın (Codex tur 4)
    const owner = window.ayStorageUser(), ok = await scheduleReminder(on, time);
    if (window.ayStorageUser() !== owner) return; // beklerken hesap değişti: ayar yeni hesaba yazılmaz
    if (ok === 'stuck') { render(); return; } // plan yerinde kaldı: ayar ve düğme eski hâlinde
    let settings;
    try { ({ settings } = await window.localApi('settings', { reminder_on: on && ok === true, reminder_time: time })); }
    catch (error) {
      // Ayar yazılamadıysa plan da kayıtlı ayara döner: ayar "açık" görünürken alarm silinmiş kalmasın (Codex 12 Ara tur 19)
      const was = state.settings || {}; if ((await scheduleReminder(!!was.reminder_on, was.reminder_time || '09:00')) !== true && was.reminder_on) retry = true; // geri kurulum da olmadıysa uygulamaya dönüşte yeniden denenir (tur 20)
      window.toast?.(error?.ayLocal ? error.message : 'Hatırlatma ayarı kaydedilemedi.'); render(); return;
    }
    state.settings = settings;
    render();
    // Saat eki okunuşa göre: 09.00'da, 08.00'de, 03.00'te, 20.30'da, 07.40'ta (sabit 'da "08:00'da" yazıyordu).
    const ek = t => { const [h, m] = String(t).split(':').map(Number), n = m || h, w = n % 10 ? ['', 'de', 'de', 'te', 'te', 'te', 'da', 'de', 'de', 'da'][n % 10] : ['da', 'da', 'de', 'da', 'ta', 'de'][Math.floor(n / 10)]; return `${t}'${w}`; };
    if (on && ok === true) window.toast?.(`Her gün ${ek(time)} hatırlatacağım ☽`);
  }
  document.addEventListener('change', event => {
    if (event.target.id === 'reminderToggle') saveReminder(event.target.checked, document.getElementById('reminderTime')?.value || '09:00');
    if (event.target.id === 'reminderTime') saveReminder(true, event.target.value);
  });
  // İlk açılış turundan gelen "hatırlat" isteği.
  document.addEventListener('ay-reminder-request', ev => saveReminder(!!ev.detail?.on, ev.detail?.time || '09:00'));
  // Uygulama açılınca, ayar açıksa hatırlatmayı yeniden kur (telefon yeniden başlatıldıysa vb.).
  // Hesap değişince de: kuyruk etkin kutunun ayarlarıyla uzlaşır (kapalıysa önceki hesabın planı silinir).
  // Eski plan silinemediyse (iptal hatası) uygulamaya her dönüşte yeniden denenir; ilk başarılı uzlaşmada biter (Codex 12 Ara tur 13).
  let retry = false;
  async function reconcile() {
    try { await window.ayNoteQueue(async ok => { const { settings } = await window.localApi('settings'); if (ok()) { const r = await planReminder(!!settings.reminder_on, settings.reminder_time, ok); retry = r === 'stuck' || r === 'fail'; } }); } catch {}
  }
  const again = () => { if (retry && !document.hidden) reconcile(); };
  window.addEventListener('focus', again); document.addEventListener('visibilitychange', again);
  if (Notes) {
    setTimeout(reconcile, 2500);
    // Yedek yüklenince ayarlardaki bütün bildirim tercihleri yeniden kurulur (Codex tur 4: yedekten gelen gök olayı hatırlatması işaretli görünüp kurulmuyordu).
    window.AyReplanAll = async () => { await reconcile(); await window.AyMoonbook?.reschedule(); await window.AyEvents?.reschedule(); await window.AyLetters?.reconcile(); window.AyTransitNotes?.replan(); };
    window.addEventListener('ay-account-change', () => setTimeout(async () => {
      await reconcile();
      await window.AyMoonbook?.reschedule();
      await window.AyEvents?.reschedule();
      await window.AyLetters?.reconcile();
    }, 1500));
    // Hesaptan çıkarken bekleyen bütün kişisel bildirimler kaldırılır ve sayfa yenilenene dek yenisi kurulmaz.
    const own = n => +n.id === REMINDER_ID || (+n.id > 2000 && +n.id < 4900) || (+n.id > 5000 && +n.id <= 5010);
    const wipe = async (gone = null) => { // gone: kaldırılacak gelmiş bildirimler; verilmezse hepsi
      let done = true;
      try {
        const { notifications } = await Notes.getPending(), mine = notifications.filter(own);
        if (mine.length) await Notes.cancel({ notifications: mine.map(n => ({ id: n.id })) });
      } catch { done = false; }
      try { const mine = (gone || (await Notes.getDeliveredNotifications()).notifications).filter(own); if (mine.length) await Notes.removeDeliveredNotifications({ notifications: mine }); } catch { done = false; }
      return done;
    };
    /* Çıkış, takılan bildirim eklentisini beklemez. Geç tamamlanan bir plan önceki hesaptan kalabilir:
     * iz bırakılır, yeniden açılışta birkaç kez temizlenip etkin hesabın planı baştan kurulur. */
    const MARK = 'ay_bildirim_temizle', SEEN = 'ay_bildirim_goruldu', STEPS = [1000, 10e3, 30e3, 90e3, 300e3];
    const settle = async () => { // ilk temizlik açılıştan hemen sonraysa gelmiş her şey, geciktiyse yalnız açılışta duranlar kaldırılır; sonrakiler yeni hesabındır
      await window.ayNoteQueue(async () => { const first = localStorage.getItem(SEEN) !== mark, soon = Date.now() - born < 5000, old = !first ? [] : soon ? null : await Promise.race([before, new Promise(r => setTimeout(r, 3000, null))]); if (await wipe(soon ? old : old || []) && (soon || old)) localStorage.setItem(SEEN, mark); }); await reconcile();
      await window.AyMoonbook?.reschedule(); await window.AyEvents?.reschedule(); await window.AyLetters?.reconcile(); window.AyTransitNotes?.replan();
    };
    window.AyNotes = { clear() {
      try { localStorage.setItem(MARK, String(Date.now())); } catch {}
      return Promise.race([window.ayNoteQueue.close(() => wipe()), new Promise(r => setTimeout(r, 2000))]);
    } };
    const born = Date.now();
    let mark = null; try { mark = localStorage.getItem(MARK); } catch {}
    const before = mark ? Promise.resolve().then(() => Notes.getDeliveredNotifications()).then(r => r.notifications, () => null) : null;
    if (mark) STEPS.forEach((ms, i) => setTimeout(async () => {
      try { await settle(); if (i === STEPS.length - 1 && localStorage.getItem(MARK) === mark) { localStorage.removeItem(MARK); localStorage.removeItem(SEEN); } } catch {}
    }, ms));
  }

  /* ---------- Her çizimden sonra ---------- */
  if (typeof render === 'function') {
    const base = render;
    render = function () { const out = base.apply(this, arguments); addShareButtons(); addReminderCard(); return out; };
  }
})();
