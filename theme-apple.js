// Tema Apple sahaja (<html class="theme-apple">): seksyen "Lihat lebih dekat" ala halaman produk apple.com.
// Sentuh kereta (atau bulatan warna) untuk tukar warna, guna gambar warna rasmi Toyota Malaysia (data.js), latar bercahaya ikut warna. Tiada kesan skrol. Tanpa JS / tema lain: seksyen ini tidak wujud.
(() => {
  const root = document.documentElement;
  if (!root.classList.contains("theme-apple")) return;
  const D = window.TOYOTA; if (!D || !D.models) return;
  const EN = root.lang === "en", BASE = window.SITE_BASE || "";
  const T = EN
    ? { eye: "Colours", h: "Take a closer look.", sub: "Tap the car to change colour, straight from Toyota Malaysia's official pictures.", tap: "Tap the car to change colour", mark: "*Tap The Car To Change Colour", cta: "Calculate instalment", ask: "Ask Wan Jasni about booking", extra: p => `+RM${p.toLocaleString("en-MY")}` }
    : { eye: "Warna", h: "Lihat lebih dekat.", sub: "Sentuh kereta untuk tukar warna, terus dari gambar rasmi Toyota Malaysia.", tap: "Sentuh kereta untuk tukar warna", mark: "*Touch Kereta Untuk Tukar Warna", cta: "Kira ansuran", ask: "Tanya Wan Jasni pasal booking", extra: p => `+RM${p.toLocaleString("ms-MY")}` };

  // Model pameran: pilih varian dengan paling banyak gambar warna (utamakan Corolla Cross)
  const pickGrade = m => (m.grades || []).map(g => ({ g, cols: (g.cols || []).filter(c => c.img && !c.illus) })).sort((a, b) => b.cols.length - a.cols.length)[0];
  const order = ["corolla-cross", "yaris-cross", "vios", "camry", "zenix"];
  let pick = null;
  for (const id of order) { const m = D.models.find(x => x.id === id); const p = m && pickGrade(m); if (p && p.cols.length >= 3) { pick = { m, ...p }; break; } }
  if (!pick) return;
  const cols = pick.cols.slice(0, 10), n = cols.length; // semua warna yang ada untuk model (had 10)
  // 2-tone: titik dua warna (badan + bumbung hitam); hex badan dari warna asas
  const baseHex = new Map();
  D.models.forEach(mm => mm.grades.forEach(g => (g.cols || []).forEach(c => { if (c.hex && !/2-?tone|roof/i.test(c.n) && !baseHex.has(c.n.toLowerCase())) baseHex.set(c.n.toLowerCase(), c.hex); })));
  cols.forEach(c => {
    if (!/2-?tone|with black roof/i.test(c.n)) return;
    const base = c.n.replace(/^2-?tone +/i, "").replace(/ +with black roof$/i, "").trim().toLowerCase();
    c.two = true; c.body = baseHex.get(base) || (base === "blue metallic" ? "#203079" : c.hex);
  });

  const sec = document.createElement("section");
  sec.className = "ap-show"; sec.style.setProperty("--n", n);
  sec.innerHTML = `<div class="ap-pin">
    <div class="ap-glow"></div>
    <div class="wrap ap-head"><p class="eyebrow">${T.eye}</p><h2>${T.h}</h2><p class="sub">${T.sub}</p></div>
    <div class="ap-stage" role="button" tabindex="0" aria-label="${T.tap}">${cols.map((c, i) => `<img src="${BASE + c.img}" alt="Toyota ${pick.m.name} ${c.n}" ${i ? 'loading="lazy"' : ""} data-i="${i}">`).join("")}</div>
    <p class="ap-mark">${T.mark}</p>
    <div class="wrap ap-foot">
      <div class="ap-name"><strong>${pick.g.name}</strong><span id="apCol"></span></div>
      <div class="ap-dots" role="group" aria-label="${T.eye}">${cols.map((c, i) => `<button type="button" data-i="${i}" style="--c:${c.two ? c.body : c.hex}${c.two ? ";--r:#0b0d10" : ""}"${c.two ? ' class="two"' : ""} aria-label="${c.n}"></button>`).join("")}</div>
      <div class="ap-cta"><a class="btn btn-red" href="#kalkulator" id="apCalc">${T.cta}</a></div>
    </div>
  </div>`;
  const anchor = document.querySelector("#model");
  if (!anchor) return;
  anchor.parentNode.insertBefore(sec, anchor);

  const imgs = [...sec.querySelectorAll(".ap-stage img")], dots = [...sec.querySelectorAll(".ap-dots button")];
  const glow = sec.querySelector(".ap-glow"), lbl = sec.querySelector("#apCol"), stage = sec.querySelector(".ap-stage");
  let cur = -1;
  const setCol = i => {
    if (i === cur) return; cur = i;
    imgs.forEach((im, k) => im.classList.toggle("on", k === i));
    dots.forEach((d, k) => d.classList.toggle("on", k === i));
    const c = cols[i]; lbl.textContent = c.n + (c.p ? ` · ${T.extra(c.p)}` : "");
    glow.style.setProperty("--c", c.two ? c.body : c.hex);
  };
  // Bulatan warna: pilih terus. Sentuh / tekan kereta: warna seterusnya (loop). Tiada kesan skrol.
  const goTo = i => setCol((i + n) % n);
  dots.forEach((d, i) => d.addEventListener("click", () => goTo(i)));
  stage.addEventListener("click", () => goTo(cur + 1));
  stage.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); goTo(cur + 1); } });
  // Butang kira ansuran: buka kalkulator dengan model & warna yang sedang dipapar
  sec.querySelector("#apCalc").addEventListener("click", () => {
    const btn = document.querySelector(`#cModels button[data-id="${pick.m.id}"]`); if (btn) btn.click();
  });
  setCol(0);
})();
