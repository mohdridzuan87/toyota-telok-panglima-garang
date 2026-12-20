// Halaman banding kereta: /banding-kereta/ (BM) dan /en/car-compare/ (EN). Wan 5 Dis 2026.
// Pilih sehingga 3 kereta. Setiap lajur: gambar sisi, harga OTR, bayaran bulanan (deposit 10%, kadar flat 2.3%, 9 tahun),
// jumlah service 5 tahun/100,000km (jadual Maxcheck) dan ciri kereta (data "Compare Models" rasmi Toyota Malaysia, data/features.json).
// Alat: car-compare.js + car-compare.css + car-compare-data.js (dijana oleh carCompareData di bawah). Dipanggil oleh scripts/seo.mjs.
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";

export const carCompareUrl = lang => (lang === "ms" ? "/banding-kereta/" : "/en/car-compare/");
export const DEP = 10, RATE = 2.3, YEARS = 9; // sama dengan anggaran standard laman (Wan: 10% / 2.3% / 9 tahun)

// Padanan setiap gred senarai harga (data.js) -> [id ciri Toyota, kunci gambar sisi, [model service, label Maxcheck, kod]].
// service null = tiada jadual Maxcheck yang sepadan (papar "-"). Padanan pertama menang bila label+kod sama.
const MAP = {
  "Vios 1.5E AT": ["new-vios-1-5e-at", "VIOS", ["vios", "VIOS 1.5G / 1.5E (Auto)", "NGC102"]],
  "Vios 1.5G AT": ["new-vios-1-5g-at", "VIOS", ["vios", "VIOS 1.5G / 1.5E (Auto)", "NGC102"]],
  "Vios 1.5 HEV AT": ["vios-hybrid-electric", "VIOS HEV", ["vios-hev", "Vios 1.5 HEV (Auto)", "NYC100"]],
  "Vios 1.5 HEV GR Sport": ["vios-hev-gr-sport", "VIOS HEV GR SPORT", ["vios-hev", "Vios 1.5 HEV (Auto)", "NYC100"]],
  "Yaris 1.5E AT": ["yaris-1-5e-at", "YARIS", ["yaris", "VIOS / YARIS 1.5S / 1.5GX / 1.5G / 1.5E / 1.5J (Auto)", "NSP151"]],
  "Yaris 1.5G AT": ["yaris-1-5g-at", "YARIS", ["yaris", "VIOS / YARIS 1.5S / 1.5GX / 1.5G / 1.5E / 1.5J (Auto)", "NSP151"]],
  "Yaris Cross 1.5S": ["yaris-cross", "YARIS CROSS", ["yaris-cross", "YARIS CROSS 1.5 AUTO", "NGC200"]],
  "Yaris Cross 1.5S HEV": ["yaris-cross-hev", "YARIS CROSS HEV", ["yaris-cross-hev", "YARIS CROSS 1.5 HEV AUTO", "NYC200"]],
  "Corolla 1.8G": ["corolla-1-8g", "COROLLA", ["corolla-altis", "COROLLA ALTIS 1.8G/1.8E (CVT)", "ZRE211"]],
  "Corolla GR Sport": ["corolla-gr-sport", "COROLLA GR SPORT", ["corolla-gr-sport", "COROLLA GR-S 1.8G", "ZRE211"]],
  "Corolla Cross 1.8V AT": ["corolla-cross-1-8v-at", "COROLLA CROSS", ["corolla-cross", "COROLLA CROSS 1.8V/1.8G (AUTO)", "ZSG10"]],
  "Corolla Cross HEV": ["corolla-cross-hybrid-electric", "COROLLA CROSS HEV", ["corolla-cross-hev", "COROLLA CROSS 1.8 HEV (AUTO)", "ZVG10"]],
  "Corolla Cross HEV GR Sport": ["corolla-cross-hev-gr-sport", "COROLLA CROSS HEV GR SPORT", ["corolla-cross-hev", "COROLLA CROSS 1.8 HEV (AUTO)", "ZVG10"]],
  "Camry 2.5V AT": ["camry", "CAMRY", ["camry", "CAMRY 2.5V AT", "AXVA80"]],
  "Camry 2.5 HEV": ["camry-2-5-hev", "CAMRY HEV", ["camry-hev", "CAMRY 2.5 HEV (Auto)", "AXVH80"]],
  "Veloz 1.5 AT": ["toyota-veloz-1-5-at", "VELOZ", ["veloz", "VELOZ 1.5 (Auto)", "W151E"]],
  "Innova Zenix 2.0V": ["toyota-innova-zenix-2-0v", "INNOVA ZENIX", ["innova", "INNOVA ZENIX 2.0V (Auto)", "MAGA10"]],
  "Innova Zenix 2.0 HEV": ["zenix-hybrid-electric", "INNOVA ZENIX HEV", ["innova-zenix-hev", "Innova Zenix 2.0V HEV", "MAGH10"]],
  "Fortuner 2.4 AT 4WD": ["fortuner-2-4-at-4wd", "FORTUNER", ["fortuner", "FORTUNER 2.4VRZ / 2.4 (Diesel Auto)", "GUN155"]],
  "Fortuner 2.7 SRZ AT 4WD": ["fortuner-2-7-srz-at-4wd", "FORTUNER", ["fortuner", "FORTUNER 2.7SRZ / 2.7 (Petrol Auto)", "TGN156"]],
  "Fortuner 2.8 VRZ AT 4WD": ["fortuner-2-8-vrz-at-4wd", "FORTUNER", ["fortuner", "FORTUNER 2.8 (Diesel Auto)", "GUN156"]],
  "Hilux Single Cab 2.4 MT 4WD": ["hilux-single-cab-2-4-mt-4wd", "HILUX", ["hilux", "HILUX 2.4 / 2.4 STD / 2.4G (Diesel Manual)", "GUN125"]],
  "Hilux Double Cab 2.4E MT 4WD": ["hilux-double-cab-2-4e-mt-4wd", "HILUX", ["hilux", "HILUX 2.4 / 2.4 STD / 2.4G (Diesel Manual)", "GUN125"]],
  "Hilux Double Cab 2.4E AT 4WD": ["hilux-double-cab-2-4e-at-4wd", "HILUX", ["hilux", "HILUX 2.4G / 2.8G / 2.8 / 2.4V / 2.4E (Diesel Auto)", "GUN125, 126"]],
  "Hilux Double Cab 2.4V AT 4WD": ["hilux-double-cab-2-4v-at-4wd", "HILUX", ["hilux", "HILUX 2.4G / 2.8G / 2.8 / 2.4V / 2.4E (Diesel Auto)", "GUN125, 126"]],
  "Hilux Double Cab 2.8 Rogue AT 4WD": ["hilux-double-cab-2-8-rouge-at-4wd", "HILUX", ["hilux", "HILUX 2.4G / 2.8G / 2.8 / 2.4V / 2.4E (Diesel Auto)", "GUN125, 126"]],
  "Hilux GR Sport": ["hilux-gr-sport", "HILUX GR SPORT", ["hilux-grs", "HILUX 2.8 GR-S (Diesel Auto)", "GUN126"]],
  "Hilux D/CAB BEV": ["hilux-bev", "HILUX BEV", ["hilux-bev", "HILUX BEV", "XPN225"]],
  "Harrier 2.5 HEV": ["harrier-hybrid-electric", "HARRIER HEV", null],
  "bZ4X": ["bz4x", "BZ4X", ["bz4x", "BZ4X", "XEAM11R"]],
  "Urban Cruiser": ["urban-cruiser", "URBAN CRUISER", ["urban-cruiser", "Urban Cruiser", "SZ181C"]],
  "Alphard 2.4T Executive Lounge": ["alphard-2-4-t-executive-lounge", "ALPHARD", ["alphard", "ALPHARD 2.4 EXECUTIVE LOUNGE (Auto)", "TAHA40"]],
  "Vellfire 2.5": ["vellfire-2-5", "VELLFIRE", ["vellfire", "VELLFIRE 2.5 (Auto)", "AGH40"]],
  "Vellfire 2.5 HEV AT Executive Lounge": ["vellfire-hybrid-electric", "VELLFIRE HEV", ["vellfire-hev", "VELLFIRE 2.5 HEV (EXECUTIVE LOUNGE)", "AAHH40R"]],
  "GR86 M/T": ["gr86-mt", "GR86", ["gr-86", "GR 86 2.4L (Manual)", "ZN8"]],
  "GR86 A/T": ["gr86-at", "GR86", ["gr-86", "GR 86 2.4L (Auto)", "ZN8"]],
  "GR Yaris M/T": ["gr-yaris-mt", "GR YARIS", ["gr-yaris", "GR YARIS 1.6L (MT)", "GXPA16"]],
  "GR Yaris A/T": ["gr-yaris-at", "GR YARIS", null],
  "GR Corolla M/T": ["gr-corolla-mt", "GR COROLLA", ["gr-corolla", "GR COROLLA 1.6T (Manual)", "GZEA14"]],
  "GR Corolla A/T": ["gr-corolla-at", "GR COROLLA", ["gr-corolla", "GR COROLLA 1.6T (Auto)", "GZEA14"]]
};

const svcPrice = p => (p.price == null ? p.ala : p.price);
// jumlah semua service sehingga 100,000km (sama dengan "Jumlah sehingga 100,000km" di Banding Harga Service)
function serviceTotal(SERVICE, ref) {
  if (!ref) return null;
  const mod = SERVICE[ref[0]]; if (!mod) return null;
  const v = mod.variants.find(x => x.ok && x.label === ref[1] && (x.code || "") === ref[2]);
  if (!v) return null;
  let t = 0, n = 0;
  for (const p of v.packages) for (const [mo, km] of p.intervals) if (km <= 100000) { t += svcPrice(p); n++; }
  return n ? Math.round(t * 100) / 100 : null;
}

// data alat (car-compare-data.js): window.CARS = { g: kumpulan ciri, c: [kereta] }
export function carCompareData(root, D, SERVICE, FEAT) {
  const side = JSON.parse(readFileSync(path.join(root, "img", "side", "index.json"), "utf8"));
  const feats = new Map((FEAT?.variants || []).map(v => [v.id, v]));
  // suspension + boot (bila Compare Models tiada) daripada e-brochure rasmi: data/chassis.json (Wan 7 Dis 2026)
  let CH = {}; try { CH = JSON.parse(readFileSync(path.join(root, "data", "chassis.json"), "utf8")).v || {}; } catch { console.warn("car-compare: data/chassis.json tiada"); }
  const cars = [];
  for (const m of D.models) {
    if (m.type === "Van") continue;
    for (const g of m.grades) {
      const row = MAP[g.name];
      if (!row) { console.warn("car-compare: gred tiada dalam MAP:", g.name); continue; }
      const f = feats.get(row[0]);
      if (!f) console.warn("car-compare: ciri Toyota tiada untuk", g.name, row[0]);
      const img = side[row[1]] || m.cut || "";
      if (!side[row[1]]) console.warn("car-compare: gambar sisi tiada untuk", row[1]);
      const label = g.name.replace(m.name === "Innova Zenix" ? "Innova Zenix " : m.name + " ", "");
      const spec = JSON.parse(JSON.stringify(f?.spec || {})), ch = CH[row[0]];
      if (ch?.s) spec.engine = { ...(spec.engine || {}), suspension: ch.s }; else console.warn("car-compare: suspension tiada untuk", g.name);
      if (ch?.boot && !spec.measurements?.bootcapacity) spec.measurements = { ...(spec.measurements || {}), bootcapacity: ch.boot };
      if (ch?.gc) spec.measurements = { ...(spec.measurements || {}), groundclearance: ch.gc };
      if (ch?.seat) spec.measurements = { ...(spec.measurements || {}), seating: ch.seat };
      cars.push({ id: m.id + "-" + cars.filter(c => c.m === m.name).length, m: m.name, v: label, price: g.price, r: g.rebate || 0, img: img ? "/" + img : "", sv: serviceTotal(SERVICE, row[2]), w: ch?.w || null, f: spec });
    }
  }
  // Suspension diletak di bawah Transmisi (Wan 7 Dis 2026); Boot Capacity di hujung Ukuran
  const groups = (FEAT?.groups || []).map(x => {
    const r = x.rows.filter(y => y[0] !== "suspension");
    if (x.k === "engine") { const i = r.findIndex(y => y[0] === "transmission"); r.splice(i < 0 ? r.length : i + 1, 0, ["suspension", "Suspension Type (Front / Rear)"]); }
    if (x.k === "measurements" && !r.some(y => y[0] === "bootcapacity")) r.push(["bootcapacity", "Boot Capacity"]);
    if (x.k === "measurements" && !r.some(y => y[0] === "seating")) r.push(["seating", "Seating Capacity (persons)"]);
    if (x.k === "measurements" && !r.some(y => y[0] === "groundclearance")) { const i = r.findIndex(y => y[0] === "wheelbase"); r.splice(i < 0 ? r.length : i + 1, 0, ["groundclearance", "Min. Ground Clearance"]); }
    return { k: x.k, h: x.h, r };
  });
  return "window.CARS=" + JSON.stringify({ g: groups, c: cars }) + ";\n";
}

const GROUPS_MS = { engine: "Enjin", measurements: "Ukuran", inVehicleFeats: "Ciri Dalam Kereta", safety: "Keselamatan" };
const ROWS_MS = {
  engine: "Jenis enjin", displacement: "Kapasiti enjin", maxout: "Kuasa maksimum", maxtorque: "Tork maksimum", transmission: "Transmisi", suspension: "Jenis suspension (depan / belakang)",
  length: "Panjang", width: "Lebar", height: "Tinggi", wheelbase: "Jarak roda (wheelbase)", groundclearance: "Ground clearance", fueltankcapacity: "Kapasiti tangki minyak", bootcapacity: "Kapasiti boot", seating: "Kapasiti tempat duduk (orang)",
  headsupdisplay: "Heads-up Display (HUD)", wirelesscharger: "Port pengecas", digitalinformationdisplay: "Paparan maklumat digital", entertainmentscreen: "Skrin hiburan",
  applecarplayorandroidauto: "Apple CarPlay / Android Auto", smartentry: "Smart Entry",
  srsairbags: "Beg udara SRS", hillstartassist: "Hill-start Assist", panoramicviewmonitor: "Panoramic View Monitor", blindspotmonitor: "Blind Spot Monitor",
  childrestraintsystem: "Sistem kekang kanak-kanak", lexussafetysystem: "Toyota Safety Sense"
};

const S = {
  ms: {
    crumb: "Banding Kereta",
    title: "Banding Kereta Toyota: Bayaran Bulanan, Jumlah Service & Ciri | Wan Jasni",
    desc: date => `Banding sehingga 3 kereta Toyota: gambar sisi, bayaran bulanan (deposit 10%, kadar flat 2.3%, 9 tahun), jumlah service 5 tahun atau 100,000km dan ciri kereta. Semakan ${date}.`,
    eye: "Banding Model", upd: d => `Dikemas kini: ${d}`,
    h1: "Banding Kereta Toyota",
    lead: "Pilih sehingga 3 kereta Toyota dan lihat sebelah-menyebelah: gambar kereta, bayaran bulanan, jumlah service untuk 5 tahun atau 100,000km, dan ciri-ciri kereta.",
    noteH: "Nota Penting", note: "Bayaran bulanan ialah anggaran sahaja, bukan tawaran pinjaman. Kadar, kelayakan dan jumlah akhir ikut bank. Ciri kereta ikut data banding model di laman Toyota Malaysia, dan jenis suspension serta ground clearance ikut E-Brochure rasmi Toyota. Halaman ini dikendalikan oleh Sales Advisor Toyota.",
    toolH: "Pilih Kereta Untuk Dibanding",
    faqH: "Soalan Lazim Banding Kereta",
    faq: [
      ["Macam mana bayaran bulanan dikira?", `Harga selepas rebate ditolak deposit ${DEP}%. Baki ialah jumlah loan. Faedah dikira ${RATE}% setahun (kadar flat) untuk ${YEARS} tahun, ditambah pada loan, kemudian dibahagi ${YEARS * 12} bulan. Ini anggaran standard untuk banding kereta. Untuk ubah deposit, kadar dan tempoh, guna Loan Calculator.`],
      ["Macam mana dengan rebate?", "Di bawah harga on-the-road, ditunjukkan harga selepas tolak rebate bulan semasa ikut laman Toyota Malaysia (nilai maksimum, tertakluk pada terma dan syarat). Anggaran bulanan dikira daripada harga selepas rebate. Untuk butiran, lihat halaman Rebate atau tanya Wan."],
      ["Dari mana jumlah service ini datang?", "Daripada jadual Maxcheck Toyota Malaysia (Package Price), semua service sehingga 100,000km. Jadual Toyota biasanya pasangkan 20,000km dengan 12 bulan, jadi ini sama dengan kira-kira 5 tahun. Kalau model belum ada jadual yang sepadan, ruang itu ditanda –. Untuk butiran setiap tahun, guna Banding Harga Service."],
      ["Dari mana ciri-ciri kereta ini?", "Daripada data banding model rasmi di laman Toyota Malaysia. Jenis suspension, ground clearance (dan boot capacity bila data itu kosong) diambil daripada E-Brochure rasmi Toyota setiap model. Kapasiti tempat duduk dikira daripada bilangan tali pinggang keledar dalam jadual E-Brochure (bZ4X, Urban Cruiser dan Hilux BEV ikut angka rasmi Toyota). Warranty ikut E-Brochure rasmi Toyota, tertakluk pada terma dan syarat. Tanda – bermaksud tiada maklumat. Untuk senarai penuh dan gambar, lihat E-Brochure rasmi setiap model."]
    ],
    hub: "Banding Harga Service", price: "Senarai Harga Toyota Semua Model", loan: "Loan Calculator Toyota", brochure: "E-Brochure Toyota",
    waMsg: "Salam Wan Jasni, saya nak tanya pasal banding kereta Toyota.",
    foot: date => `*Harga boleh berubah bila-bila masa dari tarikh laman ini dikemas kini. Harga untuk Semenanjung Malaysia sahaja. Harga on-the-road (Individual Private) dah masuk SST, belum masuk insurans, ikut laman Toyota Malaysia (semakan ${date}). Harga selepas rebate ikut promosi bulan semasa (nilai maksimum, tertakluk pada terma dan syarat). Bayaran bulanan ialah anggaran sahaja, bukan tawaran pinjaman; kadar, kelayakan dan jumlah akhir ikut bank. Harga service ikut jadual Maxcheck Toyota Malaysia, tertakluk pada perubahan oleh Toyota tanpa notis, dan tak termasuk kerja tambahan. Ciri kereta ikut data banding model Toyota Malaysia dan boleh berubah. Ini laman peribadi Wan Jasni, bukan laman rasmi UMW Toyota Motor.`,
    link: "Banding Kereta Toyota",
    car: {
      ph: "Taip model atau varian, cth Vios 1.5G", go: "Banding", clear: "Buang kereta ini", nores: "Tiada padanan. Cuba nama model lain.", vs: "vs", carN: "Kereta",
      empty: "Pilih sekurang-kurangnya satu kereta untuk mula.",
      est: `Anggaran standard: deposit ${DEP}%, kadar flat ${RATE}%, ${YEARS} tahun, atas harga selepas rebate. Jumlah service dikira untuk 5 tahun atau 100,000km (anggaran 20,000km setahun).`,
      price: "Harga on-the-road (sebelum / selepas rebate)*", noReb: "Tiada rebate", rebOf: "selepas rebate {r}", monthly: "Bayaran bulanan (anggaran)", perMonth: "/bulan", service: "Jumlah service 5 tahun / 100,000km", diff: "Lebih tinggi bulanan dari yang paling murah",
      low: "Paling rendah", features: "Ciri-ciri Kereta", noSvc: "Tiada jadual", none: "–", with: "Ada",
      warranty: "Warranty", wYears: "{y} tahun, unlimited mileage", wKm: "{y} tahun atau {km} km, mana yang dulu",
      wHev: "+ {y} tahun warranty hybrid electric (bateri, inverter, ECU)", wBev: "+ {y} tahun warranty battery electric (bateri, inverter, ECU)",
      groups: GROUPS_MS, rows: ROWS_MS,
      loanLink: "Ubah deposit, kadar dan tempoh di Loan Calculator →", svcLink: "Lihat service setiap tahun di Banding Harga Service →",
      nojs: "Alat banding ini perlukan JavaScript. Harga setiap model ada di halaman Senarai Harga.",
      note: `Bayaran bulanan = (harga on-the-road selepas rebate - deposit ${DEP}%) + faedah ${RATE}% flat setahun untuk ${YEARS} tahun, dibahagi ${YEARS * 12} bulan. Anggaran sahaja, bukan tawaran pinjaman. Jumlah service ikut jadual Maxcheck Toyota Malaysia dan tak termasuk kerja tambahan. Ciri kereta ikut data banding model Toyota Malaysia; tanda – bermaksud tiada maklumat.`
    }
  },
  en: {
    crumb: "Compare Cars",
    title: "Compare Toyota Cars: Monthly Payment, Service Total & Features | Wan Jasni",
    desc: date => `Compare up to 3 Toyota cars: side view, monthly payment (10% deposit, 2.3% flat rate, 9 years), service total for 5 years or 100,000km and car features. Checked ${date}.`,
    eye: "Model Comparison", upd: d => `Updated: ${d}`,
    h1: "Compare Toyota Cars",
    lead: "Pick up to 3 Toyota cars and see them side by side: the car, the monthly payment, the service total for 5 years or 100,000km, and the car features.",
    noteH: "Important Note", note: "The monthly payment is an estimate only, not a loan offer. Rates, eligibility and the final amount are decided by the bank. Car features follow the model comparison data on the Toyota Malaysia website, and suspension types and ground clearance follow the official Toyota E-Brochure. This page is run by a Toyota Sales Advisor.",
    toolH: "Pick The Cars To Compare",
    faqH: "Car Comparison FAQ",
    faq: [
      ["How is the monthly payment worked out?", `The price after rebate less a ${DEP}% deposit is the loan amount. Interest is ${RATE}% a year (flat rate) for ${YEARS} years, added to the loan, then divided by ${YEARS * 12} months. This is a standard estimate to compare cars. To change the deposit, rate and period, use the Loan Calculator.`],
      ["What about the rebate?", "Under each on-the-road price you will see the price after this month's rebate as listed by Toyota Malaysia (maximum value, subject to terms and conditions). The monthly estimate is worked out on the price after rebate. For details, see the Rebate page or ask Wan."],
      ["Where does the service total come from?", "From the Toyota Malaysia Maxcheck schedule (Package Price), every service up to 100,000km. Toyota usually pairs 20,000km with 12 months, so this is about 5 years. If a model has no matching schedule yet, the space shows –. For the cost of each year, use Compare Service Price."],
      ["Where do the car features come from?", "From the official model comparison data on the Toyota Malaysia website. Suspension type, ground clearance (and boot capacity when that data is empty) come from the official Toyota E-Brochure of each model. Seating capacity is counted from the seat belts listed in the E-Brochure specification table (bZ4X, Urban Cruiser and Hilux BEV use Toyota's stated figure). Warranty follows the official Toyota E-Brochure, subject to terms and conditions. A – means no information. For the full list and photos, see the official E-Brochure of each model."]
    ],
    hub: "Compare Service Price", price: "Full Toyota Price List", loan: "Toyota Loan Calculator", brochure: "Toyota E-Brochure",
    waMsg: "Hi Wan Jasni, I would like to ask about comparing Toyota cars.",
    foot: date => `*Prices may change at any time after the date this site was updated. Prices apply to Peninsular Malaysia only. OTR prices (Individual Private) include SST, without insurance, based on the Toyota Malaysia website (checked ${date}). Prices after rebate follow the current monthly promotion (maximum value, subject to terms and conditions). The monthly payment is an estimate only, not a loan offer; rates, eligibility and the final amount are decided by the bank. Service prices follow the Toyota Malaysia Maxcheck schedule, are subject to change by Toyota without notice and do not include extra work. Car features follow the Toyota Malaysia model comparison data and may change. This site is run personally by a sales advisor and is not an official UMW Toyota Motor website.`,
    link: "Compare Toyota Cars",
    car: {
      ph: "Type a model or variant, e.g. Vios 1.5G", go: "Compare", clear: "Remove this car", nores: "No match. Try another model name.", vs: "vs", carN: "Car",
      empty: "Pick at least one car to start.",
      est: `Standard estimate: ${DEP}% deposit, ${RATE}% flat rate, ${YEARS} years, on the price after rebate. The service total covers 5 years or 100,000km (about 20,000km a year).`,
      price: "On-the-road price (before / after rebate)*", noReb: "No rebate", rebOf: "after {r} rebate", monthly: "Monthly payment (estimate)", perMonth: "/month", service: "Service total, 5 years / 100,000km", diff: "Higher monthly than the cheapest",
      low: "Lowest", features: "Car features", noSvc: "No schedule", none: "–", with: "With",
      warranty: "Warranty", wYears: "{y} years, unlimited mileage", wKm: "{y} years or {km} km, whichever comes first",
      wHev: "+ {y}-year hybrid electric warranty (battery, inverter, ECU)", wBev: "+ {y}-year battery electric warranty (battery, inverter, ECU)",
      groups: {}, rows: {},
      loanLink: "Change the deposit, rate and period in the Loan Calculator →", svcLink: "See the service cost for each year in Compare Service Price →",
      nojs: "This comparison tool needs JavaScript. The price of each model is on the Price List page.",
      note: `Monthly payment = (OTR price after rebate - ${DEP}% deposit) + ${RATE}% flat interest a year for ${YEARS} years, divided by ${YEARS * 12} months. An estimate only, not a loan offer. The service total follows the Toyota Malaysia Maxcheck schedule and does not include extra work. Car features follow the Toyota Malaysia model comparison data; a – means no information.`
    }
  }
};

export const carCompareText = lang => S[lang].link;
export const carNavText = lang => (lang === "ms" ? "Perbandingan Kereta" : "Car Comparison");

export function carComparePage(lang, ctx, h) {
  const { shell, esc, crumbs, home, navHome, css, listUrl, loanUrl, svcUrl, fmtDate } = h;
  const T = S[lang], date = fmtDate();
  const body = `<nav class="p-crumb" aria-label="Breadcrumb"><a href="${home}">${navHome}</a> › <span>${T.crumb}</span></nav>
<section class="p-hero">
  <p class="p-eye">${T.eye}</p>
  <h1>${T.h1}</h1>
  <p class="p-upd-under"><span class="p-upd">${T.upd(date)}</span></p>
  <p class="p-lead">${T.lead}</p>
</section>
<aside class="rb-info" role="note"><b>${T.noteH}</b><p>${T.note}</p></aside>
<section id="banding" class="sc cc" aria-label="${T.toolH}">
  <h2>${T.toolH}</h2>
  <div class="sc-slots" id="ccSlots"></div>
  <noscript><p class="p-note">${T.car.nojs}</p></noscript>
  <p class="p-note sc-est"><strong>${T.car.est}</strong></p>
  <div id="ccOut" aria-live="polite"></div>
  <p class="p-note">${T.car.note}</p>
  <p class="cc-links"><a href="${loanUrl}">${T.car.loanLink}</a><br><a href="${svcUrl}">${T.car.svcLink}</a></p>
</section>
<section>
  <h2>${T.faqH}</h2>
  ${T.faq.map(([q, a], i) => `<details${i === 0 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("\n  ")}
  <div class="p-actions"><a class="p-btn p-blue" href="${svcUrl}">${T.hub}</a><a class="p-btn p-ghost" href="${listUrl}">${T.price}</a><a class="p-btn p-ghost" href="${loanUrl}">${T.loan}</a><a class="p-btn p-ghost" href="/brochure/${lang === "ms" ? "?lang=bm" : ""}">${T.brochure}</a></div>
</section>`;
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: T.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  const appLd = { "@context": "https://schema.org", "@type": "WebApplication", name: T.h1, applicationCategory: "UtilitiesApplication", operatingSystem: "Any", inLanguage: lang, offers: { "@type": "Offer", price: "0", priceCurrency: "MYR" }, url: "https://wanjasni.my" + carCompareUrl(lang), provider: { "@type": "Person", name: "Wan Jasni" } };
  const strings = { ...T.car, dep: DEP, rate: RATE, years: YEARS };
  const scripts = `<script>window.CARL=${JSON.stringify(strings).replace(/</g, "\\u003c")};</script>\n<script src="/car-compare-data.js?v=${h.cd}"></script>\n<script src="/car-compare.js?v=${h.cj}"></script>\n`;
  return shell(lang, {
    title: T.title, desc: T.desc(date), body, scripts, bodyClass: "rb-page", cur: "car", foot: T.foot(date),
    paths: { ms: carCompareUrl("ms"), en: carCompareUrl("en") },
    head: `<link rel="stylesheet" href="/rebate.css?v=${css}">\n<link rel="stylesheet" href="/service-compare.css?v=${h.sc}">\n<link rel="stylesheet" href="/car-compare.css?v=${h.cc}">\n`,
    jsonld: [crumbs([[navHome, home], [T.crumb, carCompareUrl(lang)]]), faqLd, appLd], date, waMsg: T.waMsg, v: ctx.v
  });
}
