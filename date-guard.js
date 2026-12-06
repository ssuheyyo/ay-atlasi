/*
 * Ay Atlası — tarih kutularının denetimi.
 * Sorun: tarih kutusuna yıl yazarken tarayıcı her tuşta "0002", "0019"… gibi ara değerler
 * üretir; sayfa da bunları gerçek tarih sanıp hesaplıyordu.
 * Çözüm:
 *   • Her tarih kutusuna izin verilen aralık (min/max) konur:
 *       doğum tarihleri ve rüya günü  → 1 Ocak 1930 … bugün
 *       Kendime Mektup açılış günü    → yarın … 50 yıl sonra
 *       gökyüzü / zaman yolculuğu     → 1930 … 2100
 *   • Aralık dışındaki ara değerler sayfaya hiç ulaşmaz (yazmaya devam edebilirsin).
 *   • Kutudan çıkınca değer hâlâ geçersizse uyarı gösterilir ve son geçerli değere dönülür.
 *   • Form gönderilirken de kontrol edilir; hatalı tarihle kayıt yapılmaz.
 */
(() => {
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const MIN = '1930-01-01';
  const addDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
  const addYears = n => { const d = new Date(); d.setFullYear(d.getFullYear() + n); return iso(d); };
  const human = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }); };

  // Her kutu için kural: [en erken, en geç, açıklama]
  function rule(inp) {
    if (inp.id === 'flDate') return [addDays(1), addYears(50), 'Mektubun açılış günü yarından itibaren ve en fazla 50 yıl sonrası olabilir'];
    if (inp.id === 'skyDate' || inp.id === 'taDate') return [MIN, '2100-12-31', '1930 ile 2100 arasında bir tarih seç'];
    const birth = inp.id === 'numDate' || inp.closest('#birthForm, #personForm, #compareForm, #obForm, .onboard');
    if (birth) return [MIN, addDays(0), 'Doğum tarihi 1 Ocak 1930 ile bugün arasında olmalı'];
    if (inp.closest('#drForm')) return [MIN, addDays(0), 'Rüya tarihi gelecekte olamaz'];
    return [MIN, '2100-12-31', '1930 ile 2100 arasında bir tarih seç'];
  }
  const ok = (inp, v = inp.value) => { if (!v) return !inp.required; if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false; const [a, b] = rule(inp); return v >= a && v <= b; };

  function prepare(root = document) {
    root.querySelectorAll('input[type="date"]').forEach(inp => {
      const [a, b] = rule(inp);
      inp.min = a; inp.max = b;
      if (inp.value && ok(inp)) inp.dataset.last = inp.value;
    });
  }
  function reject(inp) {
    const [a, b, msg] = rule(inp);
    if (typeof toast === 'function') toast(`${msg} (${human(a)} – ${human(b)}).`);
    inp.value = inp.dataset.last || '';
    inp.classList.add('date-bad'); setTimeout(() => inp.classList.remove('date-bad'), 1600);
  }

  // Ara değerler (0002, 0199…) sayfanın kendi dinleyicilerine hiç ulaşmasın.
  ['input', 'change'].forEach(type => window.addEventListener(type, ev => {
    const inp = ev.target;
    if (!(inp instanceof HTMLInputElement) || inp.type !== 'date') return;
    { const [a, b] = rule(inp); inp.min = a; inp.max = b; } // sınırlar her değişimde yenilenir: form gece yarısını geçerse "bugün" yeni gündür (GPT)
    if (!inp.value || ok(inp)) { if (inp.value) inp.dataset.last = inp.value; return; }
    ev.stopImmediatePropagation();
  }, true));
  // Kutudan çıkarken hâlâ geçersizse uyar ve geri al.
  window.addEventListener('focusout', ev => {
    const inp = ev.target;
    if (inp instanceof HTMLInputElement && inp.type === 'date' && inp.value && !ok(inp)) reject(inp);
  }, true);
  // Tarayıcının kendi kontrolü (min/max) devreye girerse aynı açıklamayı göster.
  window.addEventListener('invalid', ev => {
    const inp = ev.target;
    if (inp instanceof HTMLInputElement && inp.type === 'date' && inp.value && !ok(inp)) reject(inp);
  }, true);
  // Form gönderilirken son kontrol.
  window.addEventListener('submit', ev => {
    const bad = [...ev.target.querySelectorAll('input[type="date"]')].find(inp => inp.value && !ok(inp));
    if (!bad) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    reject(bad); bad.focus();
  }, true);

  if (typeof render === 'function') { const base = render; render = function () { const out = base.apply(this, arguments); prepare(); return out; }; }
  new MutationObserver(muts => { if (muts.some(m => [...m.addedNodes].some(n => n.nodeType === 1 && (n.matches?.('input[type="date"]') || n.querySelector?.('input[type="date"]'))))) prepare(); }).observe(document.body, { childList: true, subtree: true });
  prepare();
})();
