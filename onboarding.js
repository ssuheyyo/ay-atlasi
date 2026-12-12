/*
 * Ay Atlası — ilk açılış turu.
 *
 * Uygulama ilk kez açıldığında (karşılama/giriş ekranından sonra) dört kısa adım:
 *   1. Adın  2. Gök paleti (tema)  3. Doğum haritası (isteğe bağlı)  4. Günlük ritüel
 * Her adım atlanabilir. Bitince ayarlara onboarded:true yazılır (eşitlenir), tur bir
 * daha çıkmaz. Premium ya da ödeme ekranı yok.
 */
(() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const isNative = !!window.Capacitor?.isNativePlatform?.();
  let step = 0, remindOn = true; // remindOn: son adımdaki hatırlatma seçimi, Geri/İleri arasında korunur (Codex 11 Ara tur 3)
  const draft = { name: '' };

  function stepHtml() {
    const dots = [0, 1, 2, 3].map(i => `<span class="${i === step ? 'on' : ''}"></span>`).join('');
    const nav = (next = 'İleri', skip = true) => `<div class="ob-nav">${step ? '<button class="soft-btn" data-ob="back">← Geri</button>' : '<span></span>'}<div>${skip ? '<button class="link-btn" data-ob="skip">Atla</button>' : ''}<button class="primary-btn" data-ob="next">${next}</button></div></div>`;
    if (step === 0) return `<div class="eyebrow">AY ATLASI'NA HOŞ GELDİN</div><h2 class="ob-title">Gökyüzü seni nasıl çağırsın?</h2>
<p>Mektuplarında ve selamlarında bu adı kullanacağım. İstersen takma bir ad da olabilir.</p>
<div class="form-field"><label for="obName">Adın</label><input id="obName" maxlength="40" value="${e(draft.name || state.settings.display_name || window.AyCloud?.user?.displayName?.split(' ')[0] || '')}" placeholder="Adın ya da takma adın"></div>${nav()}`;
    if (step === 1) {
      const cur = state.settings.theme || 'blue';
      return `<div class="eyebrow">GÖK PALETİN</div><h2 class="ob-title">Hangi gece sana benziyor?</h2>
<div class="ob-themes">${themes.map(t => `<button class="theme-choice ${cur === t.id ? 'active' : ''}" data-ob-theme="${t.id}"><span class="theme-preview" style="background-image:url(${t.image})"></span><strong>${e(t.name)}</strong><small>${e(t.description)}</small></button>`).join('')}</div>${nav()}`;
    }
    if (step === 2) return `<div class="eyebrow">DOĞDUĞUN ANIN GÖĞÜ</div><h2 class="ob-title">Doğum haritanı ekleyelim mi?</h2>
<p>Doğum tarihin, saatin ve yerinle gerçek gezegen konumlarını hesaplarım. Böylece her sabahki mektubun ve transitlerin sana özel olur. Bu bilgiler yalnızca senin cihazında (ve giriş yaptıysan yalnızca sana açık hesabında) durur.</p>
<div class="ob-choice"><button class="primary-btn" data-ob="natal">✷ Şimdi ekle</button><button class="soft-btn" data-ob="next">Daha sonra</button></div>${nav('İleri')}`;
    return `<div class="eyebrow">GÜNLÜK RİTÜEL</div><h2 class="ob-title">Her gün bir kart, bir soru, bir not.</h2>
<p>Ana sayfada her gün bir kart çekebilir, ruh hâlini işaretleyebilir ve kısa bir not bırakabilirsin. Ay Defteri'nde de ayın evreleriyle birlikte niyet tutarsın; anlamlı her an takımyıldızına bir yıldız ekler.</p>
${isNative ? `<label class="motion-setting"><input id="obRemind" type="checkbox" ${remindOn ? 'checked' : ''}> Her sabah 09:00'da günün kartını hatırlat</label>` : ''}
<div class="ob-nav"><button class="soft-btn" data-ob="back">← Geri</button><div><button class="primary-btn" data-ob="finish">✦ Başlayalım</button></div></div>`;
  }

  // Tur bu sekmede açıldıysa (yarım kaldı, sayfa yenilendi) sonradan gelen ilk kayıt yüzünden "eski kullanıcı" sayılmaz (Codex 12 Ara tur 12).
  const startedKey = () => 'ay-onboard-acik-' + (window.ayStorageKey?.() || '');
  const started = on => { try { on ? sessionStorage.setItem(startedKey(), '1') : sessionStorage.removeItem(startedKey()); } catch (_) {} };
  const wasStarted = () => { try { return sessionStorage.getItem(startedKey()) === '1'; } catch (_) { return false; } };
  function open() {
    started(true);
    if (document.getElementById('onboard')) return;
    const m = document.createElement('div');
    m.id = 'onboard';
    m.className = 'atlas-overlay ob-overlay';
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-label', 'Ay Atlası ilk açılış');
    m.innerHTML = `<div class="card pad ob-card letter-card"><div class="ob-dots"></div><div class="ob-body"></div></div>`;
    document.body.appendChild(m);
    paint();
  }
  function paint(hit) {
    const m = document.getElementById('onboard'); if (!m) return;
    // İleri/Geri/tema içeriği yeniden yazar: odak içerideyse aynı düğmeye (yoksa adımın ilk öğesine) geri verilir; sayfanın başına düşmez.
    const a = hit && (!m.contains(document.activeElement) || document.activeElement === document.body) ? hit : document.activeElement, had = m.contains(a), sel = had && a.dataset?.obTheme ? `[data-ob-theme="${CSS.escape(a.dataset.obTheme)}"]` : had && a.dataset?.ob ? `[data-ob="${CSS.escape(a.dataset.ob)}"]` : null;
    m.querySelector('.ob-dots').innerHTML = [0, 1, 2, 3].map(i => `<span class="${i === step ? 'on' : ''}"></span>`).join('');
    m.querySelector('.ob-body').innerHTML = stepHtml();
    if (had && !m.contains(document.activeElement)) (sel && m.querySelector(sel) || m.querySelector('.ob-body input, .ob-body button'))?.focus({ preventScroll: true });
  }
  // Tur bitince odak uygulamaya döner: sayfanın başlığı (klavye ve ekran okuyucu nerede olduğunu bilir).
  const toApp = () => { const h = document.querySelector('#content h1, #content h2'); if (!h) return; if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); };
  // Haritayı eklemeye giden kişi turu bitirmiş sayılmaz: haritasını kaydedince (ya da sayfadan çıkınca) son adımdan sürer.
  async function pause() {
    const patch = { onboard_resume: true, onboard_remind: remindOn }; // hatırlatma seçimi de: uygulama kapanıp açılınca son adım aynı seçimle sürer (Codex 12 Ara tur 7)
    if (draft.name.trim()) patch.display_name = draft.name.trim();
    state.settings = (await window.localApi('settings', patch)).settings;
    document.getElementById('onboard')?.remove();
    navigate('natal');
  }
  async function finish(goto) {
    const patch = { onboarded: true, onboard_resume: false };
    if (draft.name.trim()) patch.display_name = draft.name.trim();
    const { settings } = await window.localApi('settings', patch);
    started(false); // işaret yalnız tamamlandı bilgisi yazıldıktan sonra kalkar: yazım başarısızsa yenilemede tur yine açılır (Codex 12 Ara tur 13)
    state.settings = settings;
    const remind = document.getElementById('obRemind');
    if (remind?.checked && isNative) document.dispatchEvent(new CustomEvent('ay-reminder-request', { detail: { on: true, time: '09:00' } }));
    document.getElementById('onboard')?.remove();
    if (goto) navigate(goto); else render();
    toApp();
  }

  // Hesap değişince önceki kutunun turu (yazılan ad, adım) kapanır; yeni hesap kendi durumuna göre turu yeniden görür (Codex 12 Ara tur 18)
  window.addEventListener('ay-account-change', () => { document.getElementById('onboard')?.remove(); draft.name = ''; step = 0; remindOn = true; }); // pencere kapalıyken de (ör. "Şimdi ekle" ile forma geçilmişken) bellekteki ad ve adım sıfırlanır (tur 19)
  document.addEventListener('change', ev => { if (ev.target.id === 'obRemind') remindOn = ev.target.checked; });
  document.addEventListener('click', async ev => {
    const ob = ev.target.closest('#onboard');
    if (!ob) return;
    const th = ev.target.closest('[data-ob-theme]');
    if (th) {
      const { settings } = await window.localApi('settings', { theme: th.dataset.obTheme });
      state.settings = settings; applyTheme(); paint(th); return;
    }
    const b = ev.target.closest('[data-ob]');
    if (!b) return;
    const name = document.getElementById('obName');
    if (name) draft.name = b.dataset.ob === 'skip' ? '' : name.value; // ad adımında "Atla": yazılan ad kaydedilmez (Codex)
    const a = b.dataset.ob;
    if (a === 'next' || a === 'skip') { if (step < 3) { step++; paint(b); } else finish(); }
    else if (a === 'back') { step = Math.max(0, step - 1); paint(b); }
    else if (a === 'natal') pause();
    else if (a === 'finish') finish();
  });

  function maybeOpen() {
    try {
      if (state.settings.onboarded || document.getElementById('authGate') || document.getElementById('onboard')) return;
      if (state.settings.onboard_resume) {
        if (state.view === 'natal' && !profileItem()) return;
        step = 3; remindOn = state.settings.onboard_remind !== false; open(); return;
      }
      // Daha önce kayıt tutmuş biriyse (eski kullanıcı) turu gösterme, sadece işaretle.
      // Uygulamanın kendi ürettiği Gökyüzünün Mektubu dışındaki her kayıt sayılır (yalnız rüya ya da Ay Defteri tutan da eski kullanıcıdır, Codex 12 Ara tur 11).
      if (!wasStarted() && state.items.some(x => !x.deleted && x.kind && x.kind !== 'sky_letter')) { window.localApi('settings', { onboarded: true }).then(r => { state.settings = r.settings; }); return; }
      open();
    } catch (_) {}
  }
  // Karşılama ekranında bir seçim yapılınca ve her çizimden sonra kontrol et.
  document.addEventListener('click', ev => { if (ev.target.closest('[data-gate]')) setTimeout(maybeOpen, 600); });
  if (typeof render === 'function') {
    const base = render;
    render = function () { const out = base.apply(this, arguments); setTimeout(maybeOpen, 300); return out; };
  }
})();

/* Klavye odağı: odaktaki düğme (ör. Hesaplayıcı'da "Ay burcum", Gök Olayları'nda "Tutulmalar") yeniden çizimde silinirse aynı
   kimlikli ya da aynı ilk data-* özniteliğini taşıyan yenisine verilir; odak sayfa başına düşmez (Codex 12 Ara tur 20).
   Yazı alanları hariç (app.js keepTyping onlarla ilgilenir). En dışta sarar: eklentilerin çizime eklediği düğmeler de bulunur. */
if (typeof render === 'function') {
  const inner = render;
  render = function () {
    const a = document.activeElement, typing = a?.matches?.('textarea,select,input,[contenteditable]:not([contenteditable="false"])');
    let spot = null; const was = a?.textContent;
    if (a && a !== document.body && !typing && document.getElementById('content')?.contains(a)) { const d = [...a.attributes].find(t => t.name.startsWith('data-')); spot = a.id ? '#' + CSS.escape(a.id) : d ? `${a.tagName.toLowerCase()}[${d.name}="${CSS.escape(d.value)}"]` : null; }
    const modal0 = !!document.querySelector('.atlas-overlay'), out = inner.apply(this, arguments);
    // Pencere açılırken/kapanırken odağı a11y.js yönetir (açan düğmeye dönüş yığını); burada karışılmaz
    if (spot && !modal0 && !document.querySelector('.atlas-overlay') && !a.isConnected && (!document.activeElement || document.activeElement === document.body)) { try { const m = document.querySelectorAll(spot); if (m.length === 1 && m[0].textContent === was) m[0].focus({ preventScroll: true }); } catch (_) {} } // metni de aynı olmalı: aynı öznitelikli başka sonuç (İzmir → Ankara) odak almaz (Codex 12 Ara tur 21)
    return out;
  };
}

/* Bu dosya en son yüklenir. Sitenin ilk çizimi, sonraki dosyaların eklemeleri (Bugün paneli,
   mektup, tur...) devreye girmeden yapılmış olabilir; hepsi yüklendikten sonra bir kez yeniden çiz. */
setTimeout(() => { try { render(); } catch (_) {} }, 0);
