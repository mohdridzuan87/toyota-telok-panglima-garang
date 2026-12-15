// Pratonton header kaca gelap (Wan 15 Dis 2026): butang cari mengembang jadi kotak dalam bar.
// Kotak ini hanya pintu masuk: bila mula menaip, panel carian sedia ada (search.js) dibuka dengan teks yang ditaip.
// Apa yang ditaip tidak dihantar ke mana-mana.
(() => {
  "use strict";
  const bar = document.querySelector(".mm");
  const btn = bar && bar.querySelector(".mm-foot .mm-fsrch");
  if (!btn || bar.querySelector(".hg-srch")) return;
  const bm = /^(ms|bm)/i.test(document.documentElement.lang || "ms");
  const ph = bm ? "Cari model, harga, service…" : "Search model, price, service…";
  const wrap = document.createElement("div");
  wrap.className = "hg-srch";
  wrap.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>'
    + '<input type="text" autocomplete="off" spellcheck="false"><kbd aria-hidden="true">ESC</kbd>'
    + '<button type="button" class="hg-x"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" fill="none" stroke-linecap="round"/></svg></button>';
  const input = wrap.querySelector("input"), x = wrap.querySelector(".hg-x");
  input.placeholder = ph; input.setAttribute("aria-label", ph);
  x.setAttribute("aria-label", bm ? "Tutup" : "Close");
  btn.before(wrap);

  let pass = false;
  const open = () => { bar.classList.add("hg-open"); btn.setAttribute("aria-expanded", "true"); setTimeout(() => input.focus(), 140); };
  const close = (focusBtn) => {
    bar.classList.remove("hg-open"); btn.setAttribute("aria-expanded", "false"); input.value = "";
    if (focusBtn) setTimeout(() => btn.focus({ preventScroll: true }), 0);
  };

  // ganti pembukaan panel dengan pengembangan kotak (pendengar ini jalan sebelum pendengar dokumen dalam search.js)
  btn.addEventListener("click", e => {
    if (pass) return;
    e.preventDefault(); e.stopImmediatePropagation();
    bar.classList.contains("hg-open") ? close() : open();
  });
  x.addEventListener("click", () => close(true));
  input.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); close(true); } });
  document.addEventListener("mousedown", e => {
    if (bar.classList.contains("hg-open") && !input.value && !e.target.closest(".hg-srch, .mm-fsrch")) close();
  });

  // mula menaip: buka panel carian sedia ada dengan teks itu
  input.addEventListener("input", () => {
    const q = input.value;
    if (!q) return;
    btn.focus({ preventScroll: true });
    pass = true; btn.click(); pass = false;
    const field = document.querySelector(".srch-clear") && document.querySelector(".srch-clear").closest("form").querySelector("input");
    if (field) {
      field.value = q; field.dispatchEvent(new Event("input", { bubbles: true }));
      field.focus(); field.setSelectionRange(q.length, q.length);
    }
    close();
  });
})();
