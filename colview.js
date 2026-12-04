// Halaman harga model: bahagian "Warna". Grid gambar warna ditukar jadi satu kereta besar;
// sentuh / tekan kereta terus tukar ke warna seterusnya (semua warna yang ada untuk model itu).
// Tanpa JS: grid gambar biasa kekal (SEO + akses). Gambar rasmi Toyota Malaysia, tiada gambar baharu.
(() => {
  document.querySelectorAll(".p-gallery").forEach(g => {
    const figs = [...g.querySelectorAll("figure")];
    if (figs.length < 2) return;
    const items = figs.map(f => ({
      img: f.querySelector("img"),
      name: (f.querySelector("figcaption") || {}).textContent || "",
      hex: f.dataset.hex || "#999"
    }));
    const hint = g.dataset.tap || "";
    const view = document.createElement("div");
    view.className = "p-colview";
    view.innerHTML =
      '<button type="button" class="p-colcar"><span class="p-colstage"></span><span class="p-coltap"></span></button>' +
      '<div class="p-colfoot"><b class="p-colname" aria-live="polite"></b><span class="p-colcount"></span>' +
      '<div class="p-coldots" role="group"></div></div>';
    view.querySelector(".p-coltap").textContent = hint;
    const stage = view.querySelector(".p-colstage"), car = view.querySelector(".p-colcar");
    const nameEl = view.querySelector(".p-colname"), cnt = view.querySelector(".p-colcount"), dotsEl = view.querySelector(".p-coldots");
    const imgs = items.map(it => { const im = it.img; im.removeAttribute("loading"); im.className = ""; stage.appendChild(im); return im; });
    const dots = items.map((it, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.style.setProperty("--c", it.hex); b.setAttribute("aria-label", it.name);
      b.addEventListener("click", () => set(i, true));
      dotsEl.appendChild(b); return b;
    });
    let cur = -1, touched = false;
    const set = (i, fromDot) => {
      i = (i + items.length) % items.length;
      if (i === cur) return; cur = i;
      imgs.forEach((im, k) => im.classList.toggle("on", k === i));
      dots.forEach((d, k) => { d.classList.toggle("on", k === i); d.setAttribute("aria-pressed", k === i ? "true" : "false"); });
      nameEl.textContent = items[i].name; cnt.textContent = (i + 1) + " / " + items.length;
      view.style.setProperty("--c", items[i].hex);
      if (touched || fromDot) view.classList.add("used");
    };
    car.addEventListener("click", () => { touched = true; set(cur + 1); });
    set(0);
    g.replaceWith(view);
  });
})();
