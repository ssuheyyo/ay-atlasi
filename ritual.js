/*
 * Ay Atlası — günlük ritüel: günün kartı → kendine sor → kısa not.
 *
 * ChatGPT ile konuştuğumuz "günlük alışkanlık" döngüsü. Ana sayfadaki Günün Kartı
 * kutusuna (sitenin kendi .daily-card'ı) şunları ekler:
 *   • kartın tek cümlelik özü ve anahtar kelimeleri (meanings.js'ten),
 *   • "Kendine sor" sorusu ve bugüne ait kısa bir not alanı,
 *   • kaç gündür kesintisiz kart çekildiğini gösteren seri sayacı,
 *   • kartın tüm anlamını Kart Atlası'nda açan bağlantı.
 * Not, günün kartı kaydının içine (data.note) yazılır; böylece eşitleme ve yedekleme
 * ile otomatik olarak telefon ve bilgisayar arasında taşınır.
 */
(() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  // Karttan bu nota dönülecek: hangi kayıt, imleç nerede.
  function noteAt() {
    const id = document.querySelector('[data-ritual-save]')?.dataset.ritualSave, it = state.items.find(x => x.id === id);
    return it ? { id, d: it.data.date, s: document.getElementById('ritualNote')?.selectionStart } : null;
  }

  function streak() {
    const days = new Set(live('daily_card').map(x => x.data.date));
    const d = new Date();
    if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1); // bugün henüz çekilmediyse dünden say
    let n = 0;
    while (days.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  function enhance() {
    if (typeof state === 'undefined' || state.view !== 'home') return;
    const box = document.querySelector('.daily-card');
    if (!box || box.dataset.ritual) return;
    box.dataset.ritual = '1';
    const n = streak();
    if (n > 1) box.querySelector('.eyebrow')?.insertAdjacentHTML('beforeend', ` <span class="ritual-streak">· ☽ ${n} gündür kesintisiz</span>`);

    const daily = live('daily_card').find(x => x.data.date === today());
    if (!daily) return;
    const m = window.AY_MEANINGS?.[daily.data.card];
    const text = box.querySelector(':scope > div:not(.eyebrow)');
    if (!text || !m) return;
    const p = text.querySelector('p');
    if (p) p.innerHTML = `<em>${e(m.oz)}</em>`;
    text.querySelector('small')?.remove();
    text.insertAdjacentHTML('beforeend', `
<div class="meaning-keys">${m.anahtar.map(k => `<span>${e(k)}</span>`).join('')}</div>
<p class="ritual-question"><b>Kendine sor:</b> ${e(m.soru)}</p>
<div class="form-field ritual-note"><label for="ritualNote">Bugünkü notun</label>
<textarea id="ritualNote" rows="3" maxlength="1000" placeholder="Aklına gelen ilk şeyi yaz…">${e(daily.data.note || '')}</textarea></div>
<div class="ritual-actions">${daily.data.note ? '<span class="ay-seal" title="Bugünün ritüeli tamamlandı" aria-label="Bugünün ritüeli tamamlandı"></span>' : ''}<button class="soft-btn" data-ritual-save="${e(daily.id)}">▣ Notu kaydet</button><button class="link-btn" data-open-card="${e(daily.data.card)}">Kartın tüm anlamı ↗</button>${daily.data.note ? `<button class="link-btn" data-cal-open="${e(daily.data.date)}" data-cal-id="${e(daily.id)}">Takvimim'de gör ↗</button>` : ''}</div>`);
  }

  document.addEventListener('click', async event => {
    const saveBtn = event.target.closest('[data-ritual-save]');
    if (saveBtn) {
      const item = state.items.find(x => x.id === saveBtn.dataset.ritualSave);
      if (!item) return;
      saveBtn.disabled = true;
      try {
        await save('daily_card', { ...item.data, note: document.getElementById('ritualNote')?.value.trim() || '' }, item.id);
        toast('Notun günün kartına eklendi ✦');
      } catch (error) { window.AyRescue?.(document.querySelector('.ritual-note'), error); } finally { saveBtn.disabled = false; }
      return;
    }
    const open = event.target.closest('[data-open-card]');
    if (open) window.AyGo('library', { card: open.dataset.openCard, note: open.closest('.ritual-actions') ? noteAt() : null });
  });

  if (typeof render === 'function') {
    const base = render;
    render = function () { const out = base.apply(this, arguments); enhance(); return out; };
  }
})();
