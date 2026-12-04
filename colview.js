// Halaman harga model: penayang warna di hero (.p-colview, dibina oleh scripts/seo.mjs).
// Sentuh / tekan kereta = warna seterusnya (loop); bulatan warna = pilih terus.
// Nama warna + harga tiap varian dipapar di bawah tayar. Tanpa JS: warna pertama kekal dipapar.
(() => {
  document.querySelectorAll(".p-colview").forEach(view => {
    const imgs = [...view.querySelectorAll(".p-colstage img")];
    const infos = [...view.querySelectorAll(".p-colinfo")];
    const dots = [...view.querySelectorAll(".p-coldots button")];
    const car = view.querySelector(".p-colcar"), cnt = view.querySelector(".p-colcount");
    const n = imgs.length;
    if (n < 2) return;
    let cur = 0;
    const set = i => {
      i = (i + n) % n; cur = i;
      imgs.forEach((im, k) => im.classList.toggle("on", k === i));
      infos.forEach((el, k) => el.classList.toggle("on", k === i));
      dots.forEach((d, k) => { d.classList.toggle("on", k === i); d.setAttribute("aria-pressed", k === i ? "true" : "false"); });
      cnt.textContent = (i + 1) + " / " + n;
      view.style.setProperty("--c", (infos[i] && infos[i].dataset.hex) || "#888");
    };
    car.addEventListener("click", () => set(cur + 1));
    dots.forEach((d, k) => d.addEventListener("click", () => set(k)));
    set(0);
    // muat awal gambar lain supaya sentuhan terus bertukar tanpa kelip
    imgs.forEach(im => { im.loading = "eager"; });
  });
})();
