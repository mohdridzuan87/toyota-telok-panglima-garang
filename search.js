// Carian dalam laman: butang [data-srch] membuka panel carian. Indeks (search-index.json, dijana scripts/search.mjs)
// hanya dimuat bila carian dibuka. Apa yang ditaip pelawat TIDAK dihantar ke mana-mana.
(() => {
  "use strict";
  const isBm = () => /^(ms|bm)/i.test(document.documentElement.lang || "ms");
  const TXT = {
    bm: { title: "Cari dalam laman", ph: "Cari model, harga, service, rebate…", close: "Tutup", clear: "Padam", hint: "Contoh carian:", chips: ["Harga Vios", "Service Yaris", "Rebate", "Kalkulator loan", "Estima", "Showroom"], loading: "Sekejap, tengah sediakan carian…", fail: "Carian tak dapat dimuatkan. Cuba semula.", none: q => `Tak jumpa apa-apa untuk “${q}”. Cuba nama model, contohnya Vios atau Hilux.`, near: "Tak ada padanan tepat. Ini yang paling hampir:", count: n => `${n} hasil`, more: "Taip lagi untuk kecilkan carian." },
    en: { title: "Search this site", ph: "Search model, price, service, rebate…", close: "Close", clear: "Clear", hint: "Try:", chips: ["Vios price", "Yaris service", "Rebate", "Loan calculator", "Estima", "Showroom"], loading: "Getting search ready…", fail: "Search could not load. Please try again.", none: q => `Nothing found for “${q}”. Try a model name, such as Vios or Hilux.`, near: "No exact match. Closest results:", count: n => `${n} results`, more: "Type more to narrow it down." }
  };
  // perkataan yang dikira sama
  const SYN = [["service", "servis", "servicing"], ["harga", "price", "prices", "pricing"], ["rebate", "rebat", "promo", "promosi", "promotion", "diskaun", "discount"],
    ["loan", "ansuran", "instalment", "installment", "pinjaman"], ["kalkulator", "calculator", "kira"], ["brochure", "brosur", "ebrochure", "katalog"], ["lokasi", "location", "alamat", "address", "showroom"],
    ["warna", "colour", "color"], ["jadual", "schedule"], ["insurans", "insurance"], ["estima", "previa"], ["soalan", "question", "faq"], ["aircond", "aircon", "ac"], ["bulanan", "monthly", "sebulan"],
    ["warranty", "waranti"], ["tayar", "tyre", "tire"], ["hybrid", "hev"], ["electric", "elektrik", "ev", "bev"]];
  const norm = s => String(s || "").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/(\d),(?=\d{3})/g, "$1").replace(/[^a-z0-9]+/g, " ").trim();
  const preQuery = q => norm(q).replace(/\bair cond(itioner|itioning)?\b/g, "aircond").replace(/\be brochure\b/g, "ebrochure").replace(/\bprice list\b/g, "pricelist").replace(/\bbayaran bulanan\b/g, "ansuran").replace(/\b(toyota|di|the|untuk|for|of)\b/g, " ").replace(/\s+/g, " ").trim();

  let data = null, loading = null, box, input, list, status, chips, lastFocus, active = -1, results = [];
  const prep = items => items.map((e, i) => {
    const tw = norm(e.t).split(" "), kw = norm(e.k.join(" ") + " " + (e.x || "")).split(" ");
    // bentuk rapat supaya "yariscross", "chr", "rav4" turut dijumpai
    return Object.assign(e, { i, tw, kw: [...new Set(kw)], tj: tw.join(""), dw: norm(e.d).split(" ") });
  });
  const load = () => data ? Promise.resolve(data) : (loading = loading || fetch("/search-index.json", { cache: "no-cache" })
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(j => (data = prep(j.items))).catch(e => { loading = null; throw e; }));

  const alts = t => (SYN.find(g => g.includes(t)) || [t]);
  const hit = (words, a) => words.includes(a) ? 2 : a.length >= 2 && !/^\d$/.test(a) && words.some(w => w.startsWith(a)) ? 1 : 0;
  function scoreToken(e, t) {
    let best = 0;
    for (const a of alts(t)) {
      const own = a === t ? 1 : 0.9;
      let s = 0, h;
      if ((h = hit(e.tw, a))) s = h === 2 ? 14 : 10;
      else if (a.length >= 3 && e.tj.includes(a)) s = 8;
      else if ((h = hit(e.kw, a))) s = h === 2 ? 5 : 3;
      else if (hit(e.dw, a) === 2) s = 1;
      best = Math.max(best, s * own);
    }
    return best;
  }
  function search(q) {
    const tokens = preQuery(q).split(" ").filter(Boolean), lang = isBm() ? "bm" : "en";
    if (!tokens.length) return { list: [], exact: true };
    const wantsService = tokens.some(t => ["service", "servis", "maxcheck", "aircond", "aircon", "tayar", "tyre"].includes(t));
    const joined = tokens.join("");
    const scored = data.filter(e => e.l === lang).map(e => {
      let sum = 0, matched = 0;
      for (const t of tokens) { const s = scoreToken(e, t); if (s) { sum += s; matched++; } }
      if (tokens.length > 1 && joined.length >= 5 && e.tj.includes(joined)) { sum += 12; matched = tokens.length; }
      if (!matched) return null;
      // halaman ringkas didahulukan (cth. "Vios" sebelum "Vios GR Sport"); harga service hanya diutamakan bila dicari
      sum += ({ home: 3, price: 4, rebate: 3, loan: 3, mx: 2, sheet: 1, br: 1, care: 1, faq: 0, service: 0 })[e.c] || 0;
      if (e.c === "service") sum += wantsService ? 4 : -2;
      sum -= e.tw.length * 0.25;
      return { e, sum, matched };
    }).filter(Boolean);
    const full = scored.filter(r => r.matched === tokens.length);
    const pool = full.length ? full : scored;
    pool.sort((a, b) => b.matched - a.matched || b.sum - a.sum || a.e.i - b.e.i);
    return { list: pool.slice(0, 24).map(r => r.e), total: pool.length, exact: !!full.length, tokens };
  }
  // petikan: tunjuk frasa (varian/warna/tajuk) yang mengandungi perkataan dicari tetapi tiada dalam tajuk
  function snippet(e, tokens) {
    const left = tokens.filter(t => !alts(t).some(a => hit(e.tw, a)));
    if (left.length) {
      let best = null, n = 0;
      for (const p of e.k) { const w = norm(p).split(" "), c = left.filter(t => alts(t).some(a => hit(w, a))).length; if (c > n) { best = p; n = c; } }
      if (best) return best;
    }
    return e.d || e.k[0] || "";
  }
  const el = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
  const svg = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5"/></svg>';

  function render() {
    const q = input.value.trim(), T = TXT[isBm() ? "bm" : "en"];
    list.textContent = ""; active = -1; results = [];
    chips.hidden = !!q;
    box.querySelector(".srch-clear").hidden = !q;
    if (!q) { status.textContent = ""; return; }
    if (!data) { status.textContent = T.loading; return; }
    const r = search(q);
    results = r.list;
    status.textContent = !r.list.length ? T.none(q) : r.exact ? T.count(r.total) + (r.total > r.list.length ? ". " + T.more : "") : T.near;
    r.list.forEach(e => {
      const li = el("li"), a = el("a", "srch-hit");
      a.href = e.u;
      a.append(el("span", "srch-tag srch-" + e.c, e.g), el("b", "", e.t), el("span", "srch-snip", snippet(e, r.tokens)));
      a.addEventListener("click", ev => go(ev, e));
      li.append(a); list.append(li);
    });
  }
  // soalan lazim: buka jawapan yang dipilih selepas sampai
  function openFaq(q) {
    const s = [...document.querySelectorAll("details > summary")].find(x => x.textContent.trim().replace(/\s+/g, " ") === q);
    if (!s) return false;
    s.parentElement.open = true;
    setTimeout(() => s.scrollIntoView({ block: "center", behavior: "smooth" }), 450);
    return true;
  }
  function go(ev, e) {
    if (e.q) { try { sessionStorage.setItem("srchFaq", e.q); } catch (x) { /* simpanan disekat */ } }
    if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.button) return;
    const to = new URL(e.u, location.href);
    // pautan ke bahagian dalam halaman yang sama: tutup panel dulu supaya skrol berlaku
    if (to.pathname === location.pathname && to.search === location.search && to.hash) {
      ev.preventDefault(); close(false);
      if (e.q && openFaq(e.q)) { try { sessionStorage.removeItem("srchFaq"); } catch (x) { /* abaikan */ } history.replaceState(null, "", to.hash); return; }
      if (location.hash === to.hash) { const t = document.getElementById(to.hash.slice(1)); if (t) t.scrollIntoView({ behavior: "smooth" }); }
      else location.hash = to.hash;
    }
  }
  function move(d) {
    const links = list.querySelectorAll("a");
    if (!links.length) return;
    active = (active + d + links.length) % links.length;
    links.forEach((a, i) => a.classList.toggle("on", i === active));
    links[active].scrollIntoView({ block: "nearest" });
  }
  function build() {
    box = el("div", "srch"); box.hidden = true;
    box.innerHTML = `<div class="srch-panel" role="dialog" aria-modal="true" aria-labelledby="srchTitle">
      <div class="srch-head"><h2 id="srchTitle"></h2><button type="button" class="srch-x">✕</button></div>
      <form class="srch-form" role="search" novalidate>${svg}<input type="search" id="srchInput" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search"><button type="button" class="srch-clear" hidden>✕</button></form>
      <div class="srch-chips"><span></span></div>
      <p class="srch-status" aria-live="polite"></p>
      <ul class="srch-list"></ul></div>`;
    document.body.appendChild(box);
    input = box.querySelector("input"); list = box.querySelector(".srch-list"); status = box.querySelector(".srch-status"); chips = box.querySelector(".srch-chips");
    box.addEventListener("click", e => { if (e.target === box || e.target.closest(".srch-x")) close(); });
    box.querySelector(".srch-clear").addEventListener("click", () => { input.value = ""; render(); input.focus(); });
    input.addEventListener("input", render);
    box.querySelector("form").addEventListener("submit", e => { e.preventDefault(); const links = list.querySelectorAll("a"); if (links.length) links[Math.max(active, 0)].click(); });
    chips.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; input.value = b.textContent; render(); input.focus(); });
    box.addEventListener("keydown", e => {
      if (e.key === "Escape") { e.preventDefault(); close(); }
      else if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
      else if (e.key === "Tab") { // fokus kekal dalam panel
        const f = [...box.querySelectorAll("button,input,a")].filter(x => x.offsetParent !== null);
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
    box.addEventListener("wheel", e => e.stopPropagation(), { passive: true });
  }
  function label() {
    const T = TXT[isBm() ? "bm" : "en"];
    box.querySelector("h2").textContent = T.title; input.placeholder = T.ph; input.setAttribute("aria-label", T.ph);
    box.querySelector(".srch-x").setAttribute("aria-label", T.close); box.querySelector(".srch-clear").setAttribute("aria-label", T.clear);
    chips.textContent = ""; chips.append(el("span", "", T.hint));
    T.chips.forEach(c => { const b = el("button", "", c); b.type = "button"; chips.append(b); });
  }
  function open() {
    if (!box) build();
    lastFocus = document.activeElement;
    label(); box.hidden = false; document.documentElement.classList.add("srch-open");
    input.focus(); input.select(); render();
    load().then(() => { if (!box.hidden) render(); }).catch(() => { status.textContent = TXT[isBm() ? "bm" : "en"].fail; });
  }
  function close(restore = true) {
    if (!box || box.hidden) return;
    box.hidden = true; document.documentElement.classList.remove("srch-open");
    if (restore && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  document.addEventListener("click", e => { if (e.target.closest("[data-srch]")) { e.preventDefault(); open(); } });
  document.addEventListener("keydown", e => { // pintasan papan kekunci: "/" atau Ctrl+K
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || "")) || e.target.isContentEditable;
    if ((e.key === "/" && !typing && !e.ctrlKey && !e.metaKey) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) { e.preventDefault(); open(); }
  });
  addEventListener("pageshow", e => { if (e.persisted) close(false); });
  try { const q = sessionStorage.getItem("srchFaq"); if (q && openFaq(q)) sessionStorage.removeItem("srchFaq"); } catch (x) { /* simpanan disekat */ }
})();

// Butang WhatsApp terapung, kanan bawah, di SEMUA halaman (satu sumber; dimuat bersama carian).
// Ditambah terus pada <body> supaya kekal position:fixed (iPhone: ikut safe-area, lihat search.css .wa-fab).
(() => {
  "use strict";
  const add = () => {
    if (document.querySelector(".wa-fab")) return;
    const bm = /^(ms|bm)/i.test(document.documentElement.lang || "ms");
    const msg = bm ? "Salam Wan Jasni, saya nak tanya pasal kereta Toyota." : "Hi Wan Jasni, I'd like to ask about a Toyota.";
    const a = document.createElement("a");
    a.className = "wa-fab";
    a.href = "https://wa.me/60163313607?text=" + encodeURIComponent(msg);
    a.target = "_blank"; a.rel = "noopener";
    a.setAttribute("aria-label", "Message Wan on WhatsApp");
    a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg><span>Message Wan</span>';
    // ruang di hujung halaman supaya kandungan terakhir tak terlindung butang; warna ikut elemen terakhir (cth footer gelap)
    const last = [...document.body.children].reverse().find(e => !/^(SCRIPT|STYLE|TEMPLATE)$/.test(e.tagName) && e.offsetHeight);
    const sp = document.createElement("div");
    sp.className = "wa-fab-space"; sp.setAttribute("aria-hidden", "true");
    const bg = last && getComputedStyle(last).backgroundColor;
    if (bg && !/rgba(0, 0, 0, 0)|transparent/.test(bg)) sp.style.background = bg;
    document.body.appendChild(sp);
    document.body.appendChild(a);

    // Halaman loan calculator, desktop (>=1240px): butang duduk dalam lajur input, tepat di bawah NCD (Wan 7 Dis 2026).
    // Ia anak "slot" supaya ruangnya kekal bila diseret (jadi terapung/fixed); skrin lain kekal terapung kanan bawah pada <body>.
    const host = document.querySelector(".lc-page .calc-in");
    const slot = host ? host.appendChild(Object.assign(document.createElement("div"), { className: "wa-fab-slot" })) : null;
    const mq = window.matchMedia("(min-width:1240px)");
    // Kotak kalkulator dibesarkan dengan CSS zoom (loan-calc.js fitCalc) supaya muat skrin; zoom songsang pada butang menjaga saiz asal
    // dan menjadikan kedudukan seretan (fixed) tepat dalam piksel skrin.
    const effZoom = el => { let z = 1; for (let e = el; e && e.nodeType === 1; e = e.parentElement) z *= parseFloat(getComputedStyle(e).zoom) || 1; return z; };
    const fit = () => { const z = a.parentNode === document.body ? 1 : effZoom(a.parentNode); a.style.zoom = Math.abs(z - 1) > 0.001 ? (1 / z).toFixed(4) : ""; };
    const settle = () => {
      a.classList.remove("wa-fab-free");
      a.style.left = a.style.top = a.style.right = a.style.bottom = "";
      const want = slot && mq.matches ? slot : document.body;
      if (a.parentNode !== want) want.appendChild(a);
      fit();
    };
    settle();
    if (slot) {
      if (mq.addEventListener) mq.addEventListener("change", settle); else mq.addListener(settle);
      // fitCalc (loan-calc.js) tukar zoom bila saiz tetingkap berubah / halaman siap dimuat: kira semula selepas ia selesai
      const refit = () => requestAnimationFrame(() => { fit(); if (a.style.left) place(parseFloat(a.style.left) || 0, parseFloat(a.style.top) || 0); });
      window.addEventListener("resize", refit); window.addEventListener("load", refit);
    }

    // Boleh diseret ke mana-mana dalam halaman. Kedudukan TIDAK disimpan: bila bertukar halaman (atau kembali dari cache), ia balik ke kanan bawah.
    // Klik biasa (gerak <6px) tetap buka WhatsApp; selepas diseret, klik itu dibatalkan.
    a.draggable = false;
    a.addEventListener("dragstart", e => e.preventDefault());
    let sx = 0, sy = 0, ox = 0, oy = 0, pid = null, moved = false, swallow = false;
    const place = (x, y) => {
      const w = document.documentElement.clientWidth, h = window.innerHeight, r = a.getBoundingClientRect();
      const m = 8; // jarak minimum dari tepi skrin
      a.style.left = Math.max(m, Math.min(x, w - r.width - m)) + "px";
      a.style.top = Math.max(m, Math.min(y, h - r.height - m)) + "px";
    };
    a.addEventListener("pointerdown", e => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const r = a.getBoundingClientRect();
      sx = e.clientX; sy = e.clientY; ox = r.left; oy = r.top; pid = e.pointerId; moved = false;
      try { a.setPointerCapture(pid); } catch (x) { /* tidak disokong */ }
    });
    a.addEventListener("pointermove", e => {
      if (pid === null || e.pointerId !== pid) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!moved) {
        if (Math.hypot(dx, dy) < 6) return;
        moved = true; a.classList.add("wa-fab-drag", "wa-fab-free");
        a.style.right = "auto"; a.style.bottom = "auto";
      }
      place(ox + dx, oy + dy);
      e.preventDefault();
    });
    const end = e => {
      if (pid === null || e.pointerId !== pid) return;
      try { a.releasePointerCapture(pid); } catch (x) { /* sudah dilepas */ }
      pid = null; a.classList.remove("wa-fab-drag");
      if (moved) { swallow = true; setTimeout(() => { swallow = false; }, 0); }
    };
    a.addEventListener("pointerup", end);
    a.addEventListener("pointercancel", end);
    a.addEventListener("click", e => { if (swallow) { e.preventDefault(); e.stopPropagation(); } }, true);
    // Kekalkan dalam skrin bila saiz tetingkap/orientasi berubah (hanya jika sudah diseret)
    window.addEventListener("resize", () => { if (a.style.left) place(parseFloat(a.style.left) || 0, parseFloat(a.style.top) || 0); });
    // Kembali dari cache pelayar (butang Back): tetapkan semula ke kedudukan asal (kanan bawah, atau slot loan calculator)
    window.addEventListener("pageshow", e => { if (e.persisted) settle(); });
  };
  document.body ? add() : document.addEventListener("DOMContentLoaded", add);
})();

// Menu header telefon gaya apple.com: butang burger buka/tutup senarai pautan (CSS dalam search.css)
(function () {
  const mm = document.getElementById("mm");
  if (!mm) return;
  const btn = mm.querySelector(".mm-burger");
  const mq = window.matchMedia("(max-width:1179.98px),(max-height:500px) and (max-width:950px)");
  const set = on => { mm.classList.toggle("open", on); btn.setAttribute("aria-expanded", on ? "true" : "false"); document.documentElement.classList.toggle("mm-lock", on); };
  btn.addEventListener("click", () => set(!mm.classList.contains("open")));
  mm.querySelector(".mm-panel").addEventListener("click", e => { if (e.target.closest("a")) set(false); });
  mm.querySelector("[data-srch]").addEventListener("click", () => set(false));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && mm.classList.contains("open")) { set(false); btn.focus(); } });
  (mq.addEventListener ? mq.addEventListener.bind(mq, "change") : mq.addListener.bind(mq))(() => { if (!mq.matches) set(false); });
})();

// Header kaca putih (lalai desktop >=1180px, Wan 15 Dis 2026). ?header=off = header lama (diingat dalam pelayar ini), ?header=glass = kembali lalai.
(() => {
  let classic = false;
  try {
    const p = new URLSearchParams(location.search).get("header");
    if (p === "off") localStorage.setItem("hdrClassic", "1"); else if (p === "glass") localStorage.removeItem("hdrClassic");
    classic = localStorage.getItem("hdrClassic") === "1";
  } catch (e) { /* simpanan disekat: guna lalai */ }
  if (classic) { document.documentElement.classList.add("hdr-classic"); return; }
  if (!matchMedia("(min-width:1180px) and (min-height:501px)").matches) return;
  // kotak carian mengembang dalam bar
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

})();
