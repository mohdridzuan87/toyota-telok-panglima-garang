/* DIJANA oleh scripts/seo.mjs daripada app.js (kalkulator penuh laman utama). Jangan sunting tangan. */
(() => {
  const D = window.TOYOTA, M = D.models;
  const PHONE = "60163313607";
  const EN = document.documentElement.lang === "en";
  const BASE = window.SITE_BASE || ""; // "../" pada /en/
  const $ = id => document.getElementById(id);
  const rm = n => "RM" + Math.round(n).toLocaleString("en-MY");
  const num = n => Math.round(n).toLocaleString("en-MY");
  const wa = text => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;
  const minPrice = m => Math.min(...m.grades.map(g => g.price));
  const byId = id => M.find(m => m.id === id);
  const CC_FALLBACK = { gr86: "2.4", "gr-yaris": "1.6", "gr-corolla": "1.6", alphard: "2.4", vellfire: "2.5", "hiace-slwb": "2.8", corolla: "1.8", "corolla-cross": "1.8", camry: "2.5", zenix: "2.0", hiace: "3.0", harrier: "2.5", veloz: "1.5", vios: "1.5", yaris: "1.5", "yaris-cross": "1.5", hilux: "2.4", fortuner: "2.4" };
  const engineOf = (m, g) => g.fuel === "EV" ? null : (g.name.match(/(\d\.\d)/) || [, CC_FALLBACK[m.id]])[1];

  /* ---------- TEKS BM / EN ---------- */
  const L = EN ? {
    locale: "en-MY", from: "from",
    month: s => s, rebNote: (mo, r) => `${mo} rebate: −${r}*`, rebToggle: (mo, r) => r ? `Deduct ${mo} rebate (${r}*)` : "No rebate this month for this variant",
    wsLbl: c => `Windscreen (cover ${c})`,
    eir: (e, y, r) => `<b>EIR ±${e}%</b> a year (the effective rate for a ${y}-year flat rate, as BNM requires). - Average rate ${r}%`,
    depCap: n => `The deposit is more than the price after rebate, so it is counted as ${n}.`,
    depTot: p => p == null ? "Total deposit" : `Total deposit (${p}%)`,
    depLines: (b, bal, tot) => `Booking: ${b}\nBalance deposit: ${bal}\nTotal deposit (incl. booking): ${tot}`,
    bookOver: (p, t) => `The booking is more than a ${p}% deposit, so your total deposit follows the booking: ${t}.`,
    upDep: "Upfront (deposit incl. booking only)", upBoth: "Upfront (deposit incl. booking + insurance)", insLoanX: i => `
Insurance: included in the loan (±${i})`,
    colLbl: c => `Colour: ${c}`, free: "no extra charge", noRebate: "no rebate",
    sendX: (c, cp, rb) => `\nColour: ${c}${cp ? " (+" + cp + ")" : ""}\nRebate: ${rb}`, seeAll: n => `Full list of ${n} models →`, models: n => `EVERY TOYOTA MODEL,`,
    type: { Sedan: "Sedan", Hatchback: "Hatchback", SUV: "SUV", MPV: "MPV", Pickup: "Pickup", Van: "Van", Coupe: "Coupe" }, electric: "Electric",
    fuel: { Petrol: "Petrol", HEV: "HEV", Diesel: "Diesel", EV: "Electric (EV)" },
    colourWord: " in ", askColour: "Colour: ask Wan Jasni", illus: "colour illustration", colMark: "*Tap The Car To Change Colour", colTap: "Tap the car to change colour",
    specs: ["Engine", "Fuel", "Body type", "Variants"],
    colNote: (c, p) => `${c} colour adds ${p}.`, otrNote: "Peninsular OTR price, including SST, without insurance.",
    ask: (g, c) => `Hi Wan Jasni, I'm interested in the Toyota ${g}${c ? " in " + c : ""}. Could you share more details?`,
    ncd: [[0, "First car"], [25, "1 year"], [30, "2 years"], [38.33, "3 years"], [45, "4 years"], [55, "5 years +"]],
    years: y => y + (y === 1 ? " year" : " years"),
    send: (g, p, dl, y, r, n, mo) => `Hi Wan Jasni, I calculated an instalment on your website:\n\nModel: Toyota ${g}\nOTR price: ${p}\n${dl}\nTenure: ${y} years\nRate: ${r}% per year\nNCD: ${n}%\nEstimated instalment: ${mo}/month\n\nCould you check it with the bank?`,
    why: {
      city: "Easy to drive and park in daily traffic, and economical for the commute.",
      far: "Comfortable on long trips, with enough cabin and boot space for the balik kampung run.",
      work: "Tough, with four wheel drive and a cargo bed for work and hauling.",
      save: "A HEV engine is the most fuel efficient choice if you drive a lot every day."
    },
    over: " This is slightly above your budget; Wan Jasni can help find a comfortable deposit arrangement.",
    pickK: "Wan Jasni's pick", talkH: "LET'S TALK", talkP: "This combination needs a chat. WhatsApp Wan Jasni for the best suggestion.",
    otrNoRebate: "OTR price without rebate*", perMonth: "Per month after rebate (10% deposit, 9 years, 2.3%)",
    view: "View model", askWan: "Ask Wan Jasni", others: "Other options", mo: "/month",
    jdBack: "Back", jdStep: n => `Question ${n} of 3`, jdFinding: "Finding your match…", jdMatch: "IT'S A MATCH!", jdRetry: "Try again",
    pickMsg: g => `Hi Wan Jasni, the model finder on your website suggested the Toyota ${g} for me. Could you tell me more?`,
    chk: (n, t) => `${n}/${t}`, chkDone: "Ready to drive home", chkSome: "Almost there", chkNone: "Tap each item",
    steps: [
      ["See the car & choose a variant", "See the car for yourself at the showroom and compare variants before you decide. Wan Jasni explains the difference between each variant, including petrol and HEV.", ["Compare size, space and safety features", "Ask Wan Jasni your questions in person", "Take photos and a brochure home to discuss"], "Usually 30 to 60 minutes"],
      ["Quotation & rebate", "Wan Jasni prepares a full price breakdown so there are no surprises later.", ["OTR price for your variant and colour", "This month's rebate and promotions, subject to terms and conditions", "Insurance and accessories estimate if you want them"], "Can be done over WhatsApp"],
      ["Loan check & application", "Wan Jasni helps submit your loan application to the banks so you get a comfortable offer.", ["Usual documents: IC, recent payslips and bank statements", "Self-employed: business documents and account statements", "Wan Jasni keeps you updated on the approval status"], "Depends on the bank"],
      ["Booking & confirmation", "Once the price and loan are agreed, the booking is made and your variant and colour are confirmed.", ["Pay the booking fee", "Confirm variant, colour and accessories", "Wan Jasni gives you an estimated arrival time"], "Waiting time depends on model and colour"],
      ["Registration & insurance", "The car is registered in your name, and insurance and road tax are arranged.", ["JPJ registration and number plate", "Insurance policy and road tax", "Wan Jasni updates you at every stage over WhatsApp"], "Handled by the dealer"],
      ["Handover & first service", "Delivery day. The car is checked with you and every feature is explained.", ["Car and document check with you", "Feature walkthrough and phone pairing", "First free inspection at 1,000 km; Wan Jasni reminds you of the service schedule"], "Wan Jasni stays your one number to call"]
    ]
  } : {
    locale: "en-GB", from: "dari",
    month: s => s,
    rebNote: (mo, r) => `Rebate ${mo}: −${r}*`, rebToggle: (mo, r) => r ? `Tolak rebate ${mo} (${r}*)` : "Varian ni takde rebate bulan ni",
    wsLbl: c => `Windscreen (cover ${c})`,
    eir: (e, y, r) => `<b>EIR ±${e}%</b> setahun (kadar efektif untuk kadar flat ${y} tahun, ikut panduan BNM). - Kadar purata ${r}%`,
    depCap: n => `Deposit lebih daripada harga selepas rebate, jadi dikira ${n}.`,
    depTot: p => p == null ? "Jumlah deposit" : `Jumlah deposit (${p}%)`,
    depLines: (b, bal, tot) => `Booking: ${b}\nBaki deposit: ${bal}\nJumlah deposit (termasuk booking): ${tot}`,
    bookOver: (p, t) => `Booking lebih daripada deposit ${p}%, jadi jumlah deposit ikut booking: ${t}.`,
    upDep: "Duit perlu ada masa beli (deposit termasuk booking sahaja)", upBoth: "Duit perlu ada masa beli (deposit termasuk booking + insurans)", insLoanX: i => `
Insurans: masuk dalam loan (±${i})`,
    colLbl: c => `Warna: ${c}`, free: "tiada caj tambahan", noRebate: "tiada rebate",
    sendX: (c, cp, rb) => `\nWarna: ${c}${cp ? " (+" + cp + ")" : ""}\nRebate: ${rb}`, seeAll: n => `Senarai penuh ${n} model →`, models: n => `SEMUA MODEL TOYOTA,`,
    type: { Sedan: "Sedan", Hatchback: "Hatchback", SUV: "SUV", MPV: "MPV", Pickup: "Pikap", Van: "Van", Coupe: "Coupe" }, electric: "Elektrik",
    fuel: { Petrol: "Petrol", HEV: "HEV", Diesel: "Diesel", EV: "Elektrik (EV)" },
    colourWord: " warna ", askColour: "Warna: tanya Wan Jasni", illus: "gambar ilustrasi warna", colMark: "*Touch Kereta Untuk Tukar Warna", colTap: "Sentuh kereta untuk tukar warna",
    specs: ["Enjin", "Bahan api", "Jenis badan", "Varian"],
    colNote: (c, p) => `Warna ${c} tambah ${p}.`, otrNote: "Harga on-the-road Semenanjung, dah masuk SST, belum masuk insurans.",
    ask: (g, c) => `Salam Wan Jasni, saya berminat dengan Toyota ${g}${c ? " warna " + c : ""}. Boleh beri maklumat lanjut?`,
    ncd: [[0, "Kereta pertama"], [25, "1 tahun"], [30, "2 tahun"], [38.33, "3 tahun"], [45, "4 tahun"], [55, "5 tahun ke atas"]],
    years: y => y + " tahun",
    send: (g, p, dl, y, r, n, mo) => `Salam Wan Jasni, saya dah kira ansuran di laman Wan Jasni:\n\nModel: Toyota ${g}\nHarga OTR: ${p}\n${dl}\nTempoh: ${y} tahun\nKadar: ${r}% setahun\nNCD: ${n}%\nAnggaran ansuran: ${mo}/bulan\n\nBoleh Wan Jasni semak dengan bank?`,
    why: {
      city: "Senang bawa dalam jem, senang parking, dan jimat untuk pergi balik kerja.",
      far: "Selesa untuk jalan jauh, ruang dalam dan bonet cukup untuk balik kampung.",
      work: "Tahan lasak, ada four wheel drive dan cargo bed untuk kerja dan angkut barang.",
      save: "Enjin HEV paling jimat minyak, sesuai kalau awak drive banyak setiap hari."
    },
    over: " Model ni lebih sikit dari bajet awak, tapi Wan Jasni boleh tolong susun deposit supaya bayaran sebulan selesa.",
    pickK: "Pilihan Wan Jasni", talkH: "JOM BINCANG", talkP: "Yang ni kena bincang sikit. WhatsApp Wan Jasni, nanti Wan Jasni bagi cadangan terbaik.",
    otrNoRebate: "Harga OTR tanpa rebate*", perMonth: "Sebulan selepas rebate (deposit 10%, 9 tahun, 2.3%)",
    view: "Lihat model", askWan: "Tanya Wan Jasni", others: "Pilihan lain", mo: "/bulan",
    jdBack: "Balik", jdStep: n => `Soalan ${n} daripada 3`, jdFinding: "Tengah cari jodoh awak…", jdMatch: "JODOH DAH JUMPA!", jdRetry: "Cuba lagi",
    pickMsg: g => `Salam Wan Jasni, pemilihan model di laman Wan Jasni cadangkan Toyota ${g} untuk saya. Boleh terangkan lebih lanjut?`,
    chk: (n, t) => `${n}/${t}`, chkDone: "Siap, jom bawa balik!", chkSome: "Hampir siap", chkNone: "Tekan setiap satu",
    steps: [
      ["Tengok kereta & pilih varian", "Datang showroom, tengok sendiri kereta dan banding varian. Wan Jasni terangkan beza setiap satu, termasuk petrol dengan HEV.",["Banding saiz, ruang dan ciri keselamatan", "Tanya apa-apa terus kat Wan Jasni", "Ambil gambar dan brochure, bincang dengan family kat rumah"], "Biasanya 30 hingga 60 minit"],
      ["Harga penuh & rebate", "Wan Jasni bagi pecahan harga penuh, supaya takde kejutan lepas ni.",["Harga on-the-road untuk varian dan warna pilihan awak", "Rebate dan promosi bulan ni, tertakluk pada terma dan syarat", "Anggaran insurans dan aksesori kalau nak"], "Boleh buat terus dalam WhatsApp"],
      ["Mohon loan", "Wan Jasni tolong hantar permohonan loan ke bank, cari bayaran sebulan yang selesa untuk awak.",["Dokumen biasa: IC, slip gaji dan penyata bank terkini", "Kerja sendiri: dokumen bisnes dan penyata akaun", "Wan Jasni update bila bank dah lulus"], "Ikut bank"],
      ["Buat booking", "Bila harga dan loan dah okay, kita buat booking dan confirm varian dan warna.",["Bayar booking fee", "Confirm varian, warna dan aksesori", "Wan Jasni bagi anggaran bila kereta sampai"], "Masa tunggu ikut model dan warna"],
      ["Daftar kereta & insurans", "Kereta didaftarkan atas nama awak, insurans dan road tax pun disiapkan.",["Daftar JPJ dan dapat nombor plat", "Polisi insurans dan road tax", "Wan Jasni update setiap langkah dalam WhatsApp"], "Showroom yang uruskan"],
      ["Ambil kunci & service pertama", "Hari yang ditunggu! Kita check kereta sama-sama dan Wan Jasni tunjuk semua fungsi.",["Check kereta dan dokumen sama-sama", "Belajar guna kereta dan sambung telefon", "Pemeriksaan percuma pertama pada 1,000 km; Wan Jasni ingatkan jadual service"], "Lepas tu pun, Wan Jasni masih boleh dihubungi"]
    ]
  };
  const TYPE = L.type;
  const MONTH = L.month(D.rebateMonth || "");
  const fill = r => r.style.setProperty("--p", ((r.value - r.min) / (r.max - r.min) * 100) + "%");
  document.querySelectorAll("[data-wa]").forEach(a => a.href = wa(a.dataset.wa));
  /* ---------- Warnakan gambar (untuk warna yang Toyota tiada gambar) ---------- */
  const lum = h => { const n = parseInt(String(h || "#888").slice(1), 16); return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114; };
  const lightestImg = g => g.cols.filter(c => c.img).sort((a, b) => lum(b.hex) - lum(a.hex))[0] || null;
  const tintCache = new Map();
  const tint = (src, hex, baseHex) => {
    const key = src + "|" + hex;
    // Warna sasaran lebih cerah daripada gambar asal (cth. putih dari kelabu): cerahkan dahulu sebelum diwarnakan
    const lift = Math.min(2.4, Math.max(1, lum(hex) / Math.max(40, lum(baseHex))));
    if (!tintCache.has(key)) tintCache.set(key, new Promise((ok, fail) => {
      const im = new Image(); im.crossOrigin = "anonymous";
      im.onload = () => {
        try {
          const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight;
          const x = c.getContext("2d");
          x.filter = `grayscale(1) brightness(${(1.08 * lift).toFixed(2)})`; x.drawImage(im, 0, 0); x.filter = "none";
          x.globalCompositeOperation = "multiply"; x.fillStyle = hex; x.fillRect(0, 0, c.width, c.height);
          x.globalCompositeOperation = "destination-in"; x.drawImage(im, 0, 0); // kekalkan latar lutsinar
          ok(c.toDataURL("image/webp", 0.85));
        } catch (e) { fail(e); }
      };
      im.onerror = fail; im.src = src;
    }));
    return tintCache.get(key);
  };
  // Gambar kereta ikut model/varian/warna (sama logik dengan renderModel() laman utama); laluan mutlak kerana halaman ini di /loan-calculator/
  const carEl = document.getElementById("cCar"), carCap = document.getElementById("cCarCap");
  let carTok = 0, carKey = "";
  const carFig = carEl && carEl.parentNode;
  const mvEl = document.querySelector(".calc .mv"), mvCol2 = mvEl && mvEl.querySelectorAll(".mv-col")[1];
  // Lajur Varian/Warna tinggi (cth. Hilux 7 warna): gambar pindah ke bawah senarai Model (lajur kiri) supaya kalkulator tidak membesar
  if (mvCol2 && window.ResizeObserver) new ResizeObserver(() => mvEl.classList.toggle("side", mvCol2.offsetHeight > 400)).observe(mvCol2);
  if (carFig && window.ResizeObserver) new ResizeObserver(() => carFig.classList.toggle("tiny", carFig.clientHeight < 80)).observe(carFig); // ruang tak cukup (cth. Hilux banyak warna): sorok, jangan tolak kalkulator
  function carSync() {
    if (!carEl) return;
    const m = C.m, g = m.grades[C.g], col = g.cols[C.c], key = m.id + "|" + C.g + "|" + C.c;
    if (key === carKey) return;
    carKey = key;
    const tok = ++carTok, P = "/";
    carEl.style.opacity = 0;
    const show = src => { const pre = new Image(); pre.onload = () => { if (tok !== carTok) return; carEl.src = src; carEl.style.opacity = 1; }; pre.src = src; };
    const base = col && !col.img ? lightestImg(g) : null;
    if (col && col.img) show(P + col.img);
    else if (base) tint(P + base.img, col.hex, base.hex).then(show, () => show(P + m.cut));
    else show(P + m.cut);
    const illus = base || (col && col.illus);
    carEl.alt = "Toyota " + g.name + (col ? L.colourWord + col.n : "") + (illus ? " (" + L.illus + ")" : "");
    if (carCap) carCap.textContent = "Toyota " + g.name + (col ? " · " + col.n : "") + (illus ? " · " + L.illus : "");
  }
  /* ---------- KALKULATOR ---------- */
  // Anggaran insurans komprehensif, tarif Semenanjung (sama seperti Toyota Loan Calculator Wan):
  // asas ikut cc untuk RM1,000 pertama + RM26 setiap RM1,000 seterusnya, tolak NCD, +SST 8% + duti setem RM10, +20%
  const CCN = { "1.5": 1496, "1.8": 1798, "2.0": 1987, "2.4": 2393, "2.5": 2487, "2.7": 2694, "2.8": 2755, "3.0": 2982 };
  const BASEPREM = [[1400, 273.8], [1650, 305.5], [2200, 339.1], [3050, 372.6], [4100, 404.3], [4250, 436], [4400, 469.6], [Infinity, 501.3]];
  const insurance = (cc, price, ncd) => {
    const base = BASEPREM.find(b => cc <= b[0])[1];
    const gross = base + 26 * Math.max(0, Math.ceil(price / 1000) - 1);
    return (gross * (1 - ncd / 100) * 1.08 + 10) * 1.2;
  };
  // Windscreen: nilai cover cadangan ikut model (windscreen2u.com "Windscreen Price List Malaysia 2026", dikemas kini 30 Sep 2026);
  // premium = 15% nilai cover. Model yang tiada dalam jadual guna anggaran ikut harga (ditanda *).
  const WS_COVER = { vios: 2000, yaris: 1500, "corolla-cross": 3000, camry: 3000, veloz: 2000, fortuner: 2000, hilux: 2000, harrier: 4000, alphard: 3500, vellfire: 3500 };
  const wsCover = (id, price) => WS_COVER[id] || (price < 120000 ? 2000 : price < 250000 ? 3000 : 3500);
  // Special perils (banjir, ribut, tanah runtuh): anggaran 0.5% nilai kereta (pasaran 0.3%-0.5%). Kedua-dua tambah SST 8%.
  const addons = (id, price) => { const cover = wsCover(id, price); return { cover, ws: cover * 0.15 * 1.08, sp: price * 0.005 * 1.08 }; };
  const NCDS = L.ncd;
  const C = { m: M[0], g: 0, c: 0, ncd: 0, depAmt: null, rate: null }; // rate: kadar yang ditaip; null = ikut slider
  // depAmt: amaun RM deposit yang ditaip; null = ikut slider %
  const calcModels = M.filter(m => m.type !== "Van");
  const gradeLabel = (m, g) => g.name.replace(m.name === "Innova Zenix" ? "Innova Zenix " : m.name + " ", "");
  const freeCol = g => g.cols.reduce((b, c, i, a) => (c.p || 0) < (a[b].p || 0) ? i : b, 0);
  $("cModels").innerHTML = calcModels.map(m => `<button type="button" data-id="${m.id}">${m.name}</button>`).join("");
  $("cNcd").innerHTML = NCDS.map(([v, t], i) => `<button type="button" data-i="${i}">${v}%<small>${t}</small></button>`).join("");
  function calcSet(id, gi = 0, ci) {
    C.m = byId(id); C.g = gi; const g = C.m.grades[gi]; C.c = ci != null && g.cols[ci] ? ci : freeCol(g);
    [...$("cModels").children].forEach(b => b.classList.toggle("on", b.dataset.id === id));
    $("cGrades").innerHTML = C.m.grades.map((x, i) => `<button type="button" data-i="${i}" class="${i === gi ? "on" : ""}">${gradeLabel(C.m, x)}</button>`).join("");
    $("cPrice").value = num(g.price);
    calc();
  }
  const colourChips = () => {
    const g = C.m.grades[C.g];
    $("cColours").innerHTML = g.cols.length ? g.cols.map((c, i) => `<button type="button" data-i="${i}" class="${i === C.c ? "on" : ""}"><i style="background:${c.hex}"></i>${c.n}${c.p ? ` <em>+${rm(c.p)}</em>` : ""}</button>`).join("") : `<span class="hint">${L.askColour}</span>`;
  };
  $("cModels").addEventListener("click", e => { const b = e.target.closest("button"); if (b) calcSet(b.dataset.id); });
  $("cGrades").addEventListener("click", e => { const b = e.target.closest("button"); if (b) calcSet(C.m.id, +b.dataset.i); });
  $("cColours").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; C.c = +b.dataset.i; calc(); });
  $("cReb").addEventListener("change", calc);
  $("cInsLoan").addEventListener("change", calc);
  // Butang − / + kadar faedah: satu tekan = 0.01%; tekan lama = berulang laju
  document.querySelectorAll(".step-btn").forEach(b => {
    const r = $("cRate"); let t1, t2;
    const go = () => { if (C.rate != null) r.value = C.rate; b.dataset.step > 0 ? r.stepUp() : r.stepDown(); r.dispatchEvent(new Event("input")); };
    const stop = () => { clearTimeout(t1); clearInterval(t2); };
    b.addEventListener("pointerdown", e => { e.preventDefault(); go(); t1 = setTimeout(() => { t2 = setInterval(go, 70); }, 420); });
    ["pointerup", "pointerleave", "pointercancel"].forEach(ev => b.addEventListener(ev, stop));
    b.addEventListener("click", e => { if (e.detail === 0) go(); }); // papan kekunci (Enter/Space)
  });
  $("cNcd").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; C.ncd = +b.dataset.i; calc(); });
  $("cPrice").addEventListener("input", e => { const v = e.target.value.replace(/[^\d]/g, ""); e.target.value = v ? num(+v) : ""; calc(); });
  // Deposit: taip amaun RM, atau geser slider (geser = balik ikut %). Listener ni mesti sebelum calc.
  const depBox = $("cDepAmt");
  $("cDep").addEventListener("input", () => { C.depAmt = null; });
  depBox.addEventListener("input", () => { const v = depBox.value.replace(/[^\d]/g, "").slice(0, 7); depBox.value = v ? num(+v) : ""; C.depAmt = +v; calc(); });
  depBox.addEventListener("focus", () => setTimeout(() => depBox.select(), 0));
  depBox.addEventListener("keydown", e => { if (e.key === "Enter") depBox.blur(); });
  depBox.addEventListener("blur", () => calc());
  depBox.parentElement.addEventListener("click", e => { if (e.target !== depBox) depBox.focus(); });
  // Kadar faedah: taip terus (cth 2.45), atau geser slider / tekan − +
  const rateBox = $("cRateIn");
  $("cRate").addEventListener("input", () => { C.rate = null; });
  rateBox.addEventListener("input", () => {
    let v = rateBox.value.replace(",", ".").replace(/[^\d.]/g, "");
    const p = v.indexOf("."); if (p >= 0) v = v.slice(0, p + 1) + v.slice(p + 1).replace(/\./g, "").slice(0, 2);
    v = v.replace(/^(\d{0,2})\d*/, "$1");
    rateBox.value = v;
    const n = parseFloat(v);
    if (!isNaN(n)) { C.rate = Math.min(15, n); $("cRate").value = C.rate; calc(); }
  });
  rateBox.addEventListener("focus", () => setTimeout(() => rateBox.select(), 0));
  rateBox.addEventListener("keydown", e => { if (e.key === "Enter") rateBox.blur(); });
  rateBox.addEventListener("blur", () => { if (C.rate != null) rateBox.value = C.rate.toFixed(2); calc(); });
  rateBox.parentElement.addEventListener("click", e => { if (e.target !== rateBox) rateBox.focus(); });
  // Kadar flat -> EIR (kadar efektif setahun), kaedah anuiti bulanan (Newton)
  function flatToEir(flat, years) {
    const n = years * 12; if (!n || flat <= 0) return 0;
    const pay = (1 + flat / 100 * years) / n; let i = flat / 100 / 12 * 1.8;
    for (let k = 0; k < 60; k++) {
      const q = Math.pow(1 + i, -n), f = (1 - q) / i - 1 / pay, d = (n * q / (1 + i) * i - (1 - q)) / (i * i), ni = i - f / d;
      if (!isFinite(ni) || ni <= 0) break;
      const done = Math.abs(ni - i) < 1e-12; i = ni; if (done) break;
    }
    return i * 12 * 100;
  }
  ["cBook", "cDep", "cYears", "cRate"].forEach(id => $(id).addEventListener("input", calc));
  function calc() {
    const g = C.m.grades[C.g], col = g.cols[C.c];
    colourChips();
    if (typeof carSync === "function") carSync(); // gambar kereta ikut warna (hanya /loan-calculator/, lihat scripts/loan-page.mjs)
    const price = +$("cPrice").value.replace(/[^\d]/g, "") || 0;
    const colP = col ? col.p || 0 : 0, reb = g.rebate || 0;
    $("cReb").disabled = !reb; $("cRebLbl").textContent = L.rebToggle(MONTH, rm(reb));
    const rebUsed = reb && $("cReb").checked ? reb : 0;
    const net = Math.max(0, price + colP - rebUsed);
    const typed = C.depAmt != null;
    if (typed) $("cDep").value = net ? Math.round(Math.min(C.depAmt, net) / net * 100) : 0;
    const years = +$("cYears").value, rate = C.rate != null ? C.rate : +$("cRate").value;
    const cc = CCN[engineOf(C.m, g)] || 1496, ncdV = NCDS[C.ncd][0];
    // Laras Wan Jasni (25 Nov 2026): anggaran insurans dikurangkan 15%, setiap bahagian dibundarkan ke RM100 terdekat
    const r100 = v => Math.round(v * 0.85 / 100) * 100;
    const ad0 = addons(C.m.id, price + colP), base = r100(insurance(cc, price + colP, ncdV));
    const ad = { cover: ad0.cover, ws: r100(ad0.ws), sp: r100(ad0.sp) }, ins = base + ad.ws + ad.sp;
    // Pilihan: insurans tahun pertama dimasukkan dalam loan (deposit tetap dikira dari harga kereta)
    const insLoan = $("cInsLoan").checked ? ins : 0;
    // Booking (RM0 - RM5,000, lalai RM500) = SEBAHAGIAN daripada deposit (pilihan Wan, 30 Nov 2026).
    // Jumlah deposit = yang lebih besar antara deposit % dan booking, jadi booking tetap kurangkan loan walaupun deposit 0%.
    const dep = typed ? Math.min(C.depAmt, net) : net * +$("cDep").value / 100;
    const depPct = typed ? (net ? +(dep / net * 100).toFixed(1) : 0) : +$("cDep").value;
    const book = +$("cBook").value, paid = Math.min(net, Math.max(dep, book));
    const balDep = Math.max(0, paid - book), byBook = price > 0 && book > Math.round(dep);
    const loan = net - paid + insLoan, interest = loan * rate / 100 * years, total = loan + interest;
    const monthly = years ? total / (years * 12) : 0;
    $("rColRow").hidden = !colP; $("rColLbl").textContent = L.colLbl(col ? col.n : ""); $("rCol").textContent = "+" + rm(colP);
    $("rRebRow").hidden = !rebUsed; $("rRebLbl").textContent = "Rebate " + MONTH; $("rReb").textContent = "−" + rm(rebUsed) + "*";
    $("rNet").textContent = rm(net);
    ["cBook", "cDep", "cYears", "cRate"].forEach(id => fill($(id)));
    $("cBookOut").textContent = rm(book);
    $("rBook").textContent = rm(book);
    $("rBookOver").hidden = !byBook; $("rBookOver").textContent = byBook ? L.bookOver(depPct, rm(paid)) : "";
    $("rDepTotLbl").textContent = L.depTot(byBook ? null : depPct); $("rDepTot").textContent = rm(paid);
    $("cDepOut").textContent = depPct + "%";
    if (document.activeElement !== depBox) depBox.value = num(dep); // jangan kacau masa pelanggan tengah menaip
    const capped = typed && price > 0 && C.depAmt > net;
    $("cDepCap").hidden = !capped; $("cDepCap").textContent = capped ? L.depCap(rm(net)) : "";
    $("cYearsOut").textContent = L.years(years);
    if (document.activeElement !== rateBox) rateBox.value = rate.toFixed(2);
    $("cEir").innerHTML = rate > 0 && years ? L.eir(flatToEir(rate, years).toFixed(2), years, +(+rate).toFixed(2)) : "";
    $("cNcdOut").textContent = ncdV + "%";
    [...$("cNcd").children].forEach((b, i) => b.classList.toggle("on", i === C.ncd));
    $("rMonthly").textContent = num(monthly);
    $("rPrice").textContent = rm(price); $("rDep").textContent = rm(balDep); $("rLoan").textContent = rm(loan);
    $("rInt").textContent = rm(interest); $("rTotal").textContent = rm(total);
    $("rIns").textContent = "±" + rm(ins); $("rInsBase").textContent = "±" + rm(base);
    $("rWsLbl").textContent = L.wsLbl(rm(ad.cover)); $("rWs").textContent = "±" + rm(ad.ws); $("rSp").textContent = "±" + rm(ad.sp); $("rUpfront").textContent = (insLoan ? "" : "±") + rm(paid + ins - insLoan);
    $("rInsLoanRow").hidden = !insLoan; $("rInsLoan").textContent = "+" + rm(insLoan); $("rUpLbl").textContent = insLoan ? L.upDep : L.upBoth;
    const extra = L.sendX(col ? col.n : "-", colP ? rm(colP) : "", rebUsed ? `−${rm(rebUsed)} (${MONTH})` : L.noRebate) + (insLoan ? L.insLoanX(rm(insLoan)) : "");
    $("rSend").href = wa(L.send(g.name, rm(price), L.depLines(rm(book), rm(balDep), byBook ? rm(paid) : `${depPct}% (${rm(paid)})`), years, rate.toFixed(2), ncdV, rm(monthly)).replace(/(\n[^\n]*OTR[^\n]*)/, "$1" + extra));
  }
  calcSet((byId("vios") || calcModels[0] || M[0]).id);
  const want = byId(new URLSearchParams(location.search).get("model") || "");
  if (want && calcModels.includes(want)) {
    // Pautan siap isi (bot WhatsApp): ?model=corolla-cross&grade=1&dep=20000 (atau &depPct=15), pilihan &ins=1 &book=0 &years=7
    const q = new URLSearchParams(location.search), gi = parseInt(q.get("grade"), 10);
    calcSet(want.id, gi >= 0 && gi < want.grades.length ? gi : 0);
    const dep = parseInt(q.get("dep"), 10), pct = parseFloat(q.get("depPct"));
    const book = parseInt(q.get("book"), 10), yrs = parseInt(q.get("years"), 10);
    if (book >= 0 && book <= 5000) $("cBook").value = book;
    if (yrs >= 1 && yrs <= 9) $("cYears").value = yrs;
    if (q.get("ins") === "1") $("cInsLoan").checked = true;
    if (dep >= 0 && dep <= 9999999) { C.depAmt = dep; depBox.value = num(dep); }
    else if (pct >= 0 && pct <= 90) { C.depAmt = null; $("cDep").value = Math.round(pct); }
    calc();
  }
  // Desktop: besarkan kalkulator supaya memenuhi tinggi skrin (bahagian bawah hanya nampak bila skrol). Rujukan tinggi tetap supaya tidak melompat bila tukar model.
  const calcBox = document.querySelector(".calc");
  function fitCalc() {
    if (!calcBox) return;
    calcBox.style.zoom = ""; calcBox.style.minHeight = "";
    if (innerWidth < 1240) return;
    const top = calcBox.getBoundingClientRect().top + scrollY, pw = calcBox.parentElement.clientWidth, avail = innerHeight - top - 14;
    const h0 = Math.max(calcBox.offsetHeight, 560);
    const z = Math.min(1.8, pw / 1150, avail / h0);
    if (z > 1.02) { calcBox.style.zoom = z.toFixed(3); calcBox.style.minHeight = Math.max(0, avail / z).toFixed(0) + "px"; }
    else if (avail > calcBox.offsetHeight) calcBox.style.minHeight = avail.toFixed(0) + "px";
  }
  fitCalc();
  addEventListener("resize", fitCalc);
  addEventListener("load", fitCalc);
})();
