// Halaman SEO/GEO statik (harga terus dalam HTML, boleh dibaca Google & alat AI tanpa JavaScript):
//   /harga/ + /harga/<model>/  (BM)   ·   /en/price/ + /en/price/<model>/  (EN)
//   senarai harga dalam index.html & en/index.html (antara penanda SEO-HARGA), llms.txt, sitemap.xml
// Dipanggil oleh scripts/update.mjs selepas data.js ditulis. Boleh jalan sendiri: node scripts/seo.mjs
import { careSection } from "./care.mjs";
import { buildSearch } from "./search.mjs";
import { fitMeta } from "./meta-fit.mjs";
import { rebatePage, rebateRows, rebateUrl, rebateText } from "./rebate-pages.mjs";
import { loanPage, loanUrl, loanText, buildLoanCalcJs } from "./loan-page.mjs";
import { faqPage, faqUrl, faqText } from "./faq-page.mjs";
import { AREAS, areaPage, areaUrl, areaText } from "./area-pages.mjs";
import { compareUrl, compareText, comparePage } from "./service-compare-page.mjs";
import { carCompareUrl, carNavText, carComparePage, carCompareData } from "./car-compare-page.mjs";
import { serviceCostPage, serviceCostUrl, serviceCostText, serviceCompareData } from "./service-hub.mjs";
import { servicePage, serviceUrl, serviceHubUrl, serviceHubText, serviceLinkText, serviceNote } from "./service-pages.mjs";
import { recordHistory, historyEvents, historyPage, historyUrl, historyText, updatesPage, updatesUrl } from "./history.mjs";
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath, pathToFileURL } from "node:url";

const HOME = "https://wanjasni.my";
const WA = "https://wa.me/60163313607";
const TIKTOK = "https://www.tiktok.com/@wan.jasni";
let HIST = null; // data/history.json (diisi dalam buildSeo)
const MARK = "<!-- Dijana oleh scripts/seo.mjs — jangan sunting tangan -->";
// Andaian ansuran = nilai lalai kalkulator laman
const DEP = 10, YEARS = 9, RATE = 2.3; // Wan: kekal 10%. Mesti sama dengan app.js (est) & nilai lalai slider #cDep

// id model laman -> id jadual Maxcheck (scripts/maxcheck.py)
const MX = { vios: "vios", yaris: "yaris", "yaris-cross": "yaris-cross-bsuv", corolla: "corolla-altis", "corolla-cross": "corolla-cross", camry: "camry", veloz: "veloz", zenix: "innova-zenix-hev", fortuner: "fortuner", hilux: "hilux", hiace: "hiace", "hiace-slwb": "hiace", harrier: "harrier", bz4x: "bz4x-hev", "urban-cruiser": "urban-cruiser", alphard: "alphard", vellfire: "vellfire", gr86: "gr-86", "gr-yaris": "gr-yaris", "gr-corolla": "gr-corolla" };
// harga service dalam teks (data/service.json, scripts/service.py)
let SERVICE = {};
// ciri kereta rasmi Toyota (data/features.json, scripts/features.mjs) untuk halaman banding kereta
// pil "Compare Service Price": pecah baris selepas "Compare" bila pil 2 baris (telefon dan desktop sempit)
const cmpBrk = t => t.replace(/^(Compare|Banding) /, '$1<br class="cb"> ');
let FEAT = null;
// promosi bulanan (data/rebate.json, scripts/rebate.mjs)
let REBATE = null;
// id model halaman harga -> slug /service/<slug>/ (ikut jadual Maxcheck yang sepadan)
const svcId = id => Object.keys(SERVICE).find(k => SERVICE[k].mx === MX[id]) || "";
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const rm = n => "RM" + Math.round(n).toLocaleString("en-MY");
const minColour = g => g.cols && g.cols.length ? Math.min(...g.cols.map(c => c.p || 0)) : 0; // >0 = semua warna berbayar
const netPrice = g => Math.max(0, g.price - (g.rebate || 0)); // harga OTR tolak rebate (tanpa warna berbayar)
// Promo Yaris Cross ikut toyota.com.my (Wan, 3 Dis 2026): bernilai sehingga RM4,000; pilih rebate RM2,000 + service voucher RM2,000, ATAU rebate RM3,500.
// Harga selepas rebate dan anggaran sebulan dikira dengan pilihan rebate RM3,500 (harga paling rendah).
const CHOICE = { "yaris-cross": { worth: 4000, rebate: 2000, voucher: 2000, cash: 3500 } };
const choiceR = c => ({ worth: rm(c.worth), rebate: rm(c.rebate), voucher: rm(c.voucher), cash: rm(c.cash) });
const monthly = g => { const net = Math.max(0, g.price + minColour(g) - (g.rebate || 0)), loan = net * (1 - DEP / 100); return (loan + loan * RATE / 100 * YEARS) / (YEARS * 12); };
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;
const BM_MONTH = { January: "Januari", February: "Februari", March: "Mac", May: "Mei", June: "Jun", July: "Julai", August: "Ogos", October: "Oktober", December: "Disember" };

const TXT = {
  ms: {
    dir: "harga", home: "/", locale: "ms-MY", og: "ms_MY",
    privacy: "Laman ni guna Google Analytics (cookies) untuk kira pelawat dan klik butang. Nama atau nombor telefon awak tak dihantar kepada Google Analytics. <a href=\"https://policies.google.com/technologies/partner-sites\" target=\"_blank\" rel=\"noopener\">Cara Google guna data</a>.",
    month: s => s, // nama bulan kekal English (Wan, 3 Dis 2026)
    navHome: "Utama", navList: "Harga Promosi", swSheet: "Senarai Harga Rasmi", swLabel: "Pilih paparan harga", navCalc: "Kalkulator Loan", navCmp: "Banding Harga Service", wa: "WhatsApp Wan Jasni",
    waMsg: n => `Salam Wan Jasni, saya nak tanya pasal Toyota ${n}.`, waGeneral: "Salam Wan Jasni, saya nak tanya pasal kereta Toyota.",
    type: { Sedan: "Sedan", Hatchback: "Hatchback", SUV: "SUV", MPV: "MPV", Pickup: "Pickup", Van: "Van", Coupe: "Coupe" },
    fuel: { Petrol: "Petrol", HEV: "HEV", Diesel: "Diesel", EV: "Electric (EV)" },
    title: (n, y, van, from, mp) => [`Harga Toyota ${n} ${y} dari ${from}, Ansuran ±${mp}/Bulan`, `Harga Toyota ${n} ${y} dari ${from}, ±${mp}/Bulan`, `Harga Toyota ${n} ${y} dari ${from} | Wan Jasni`, `Harga Toyota ${n} ${y} dari ${from}`].filter(t => van ? /Wan Jasni|^Harga Toyota [^,]*dari [^,]*$/.test(t) : true).find(t => t.length <= 60) || `Harga Toyota ${n} ${y}`,
    desc: (n, y, from, date, van, x) => `Harga OTR Toyota ${n} ${y} dari ${from} sebelum rebate*, Semenanjung${van ? "" : `, ansuran ±${x.mp} sebulan`}${x.reb ? `, promo ${x.mo} sehingga ${x.reb}*` : ""}. Semua varian dan warna, semakan ${date}.`,
    h1: (n, y) => `Harga Toyota ${n} ${y}`,
    lead: (n, from, to, count, date) => count > 1
      ? `Harga on-the-road Toyota ${n} bermula <b>${from}</b> sampai <b>${to}</b> untuk ${count} varian (Semenanjung, tanpa rebate*, semakan ${date}).`
      : `Harga on-the-road Toyota ${n} ialah <b>${from}</b> (Semenanjung, tanpa rebate*, semakan ${date}).`,
    rebLead: (mo, max) => ` Rebate ${mo} sampai <b>${max}*</b>, tertakluk pada terma dan syarat.`,
    choiceLead: (mo, c) => ` Promo ${mo} bernilai sehingga <b>${c.worth}*</b>: pilih rebate ${c.rebate} + service voucher ${c.voucher}, atau rebate ${c.cash}. Tertakluk pada terma dan syarat.`,
    choiceAlt: c => `atau rebate ${c.rebate} + service voucher ${c.voucher}`,
    choiceFaq: (mo, n, c) => `Ada. Promo ${mo} untuk Toyota ${n} bernilai sehingga ${c.worth}: pilih rebate ${c.rebate} + service voucher ${c.voucher}, atau rebate ${c.cash}. Tertakluk pada terma dan syarat.`,
    noRebLead: mo => ` Setakat semakan ini, tiada rebate ${mo} disenaraikan untuk model ni.`,
    fromMonthly: m => ` Anggaran ansuran bermula <b>±${m} sebulan</b>.`,
    h2Price: van => van ? "Harga ikut varian" : "Harga & ansuran ikut varian",
    voucher: "Baucar service", gift: a => `Aerokit percuma bernilai ${a}*`,
    th: ["Varian", "Harga OTR tanpa rebate*", "Rebate", "Harga selepas rebate*", "Anggaran sebulan"],
    assume: mo => `Anggaran sebulan: deposit ${DEP}%, loan ${YEARS} tahun, kadar ${RATE.toFixed(2)}% setahun, selepas tolak rebate ${mo} (kalau ada), warna paling murah. Belum masuk insurans. Kelulusan dan kadar sebenar ikut bank.`,
    netNote: mo => `*Harga selepas rebate = harga OTR tolak nilai rebate ${mo} di laman Toyota Malaysia (Toyota tulis “Promo worth up to” atau “Promo from”, ikut model). Anggaran sahaja: jumlah sebenar ikut varian dan terma, tertakluk pada terma dan syarat. Belum masuk insurans dan warna berbayar.`,
    mustColour: p => `semua warna +${p} ke atas (dah dikira dalam ansuran)`,
    mxLink: "Jadual service Maxcheck",
    calcLbl: "Asas kiraan ansuran:",
    calcBits: (mo, reb, colour) => [`deposit ${DEP}%`, `loan ${YEARS} tahun`, `kadar flat ${RATE.toFixed(2)}% setahun`, reb ? `selepas rebate ${mo}` : `tiada rebate ${mo}`, ...(colour ? ["termasuk harga warna paling murah"] : []), "tak termasuk insurans"],
    calcWarn: "Contoh kiraan sahaja, bukan tawaran deposit 0%. Deposit dan kelulusan sebenar ikut bank.",
    calcOk: "Anggaran sahaja, ikut kelulusan bank.",
    calcVan: "Tiada anggaran ansuran untuk van.",
    calcFull: "Kira Loan", seePhotos: "Tukar warna & tengok gambar",
    h2Colour: n => `Warna Toyota ${n}`, colourNote: "Gambar sekadar ilustrasi, ikut gambar rasmi Toyota.", colTap: "Sentuh kereta untuk tukar warna", colMark: "*Sentuh Kereta Untuk Tukar Warna", colNote: "Harga OTR tanpa rebate*, Semenanjung, dah masuk caj warna kalau ada. Gambar ikut gambar rasmi Toyota.", colPaid: "warna", colOther: "Warna lain (belum ada gambar): ",
    photoAlt: (n, c) => `Toyota ${n} warna ${c}`,
    h2Faq: n => `Soalan pasal Toyota ${n}`,
    faq: ({ n, y, from, to, count, date, mo, maxReb, choiceF, minM, minMName, van }) => [
      [`Berapa harga Toyota ${n} ${y}?`, count > 1 ? `Harga on-the-road Toyota ${n} dari ${from} sampai ${to} (Semenanjung, tanpa rebate, dah masuk SST, belum masuk insurans), semakan ${date}.` : `Harga on-the-road Toyota ${n} ialah ${from} (Semenanjung, tanpa rebate, dah masuk SST, belum masuk insurans), semakan ${date}.`],
      ...(van ? [] : [[`Berapa ansuran bulanan Toyota ${n}?`, `Anggaran bermula ±${minM} sebulan untuk ${minMName}, dengan deposit ${DEP}%, loan ${YEARS} tahun dan kadar ${RATE.toFixed(2)}% setahun selepas tolak rebate (kalau ada). Belum masuk insurans. Kadar dan kelulusan sebenar ikut bank.`]]),
      [`Ada rebate untuk Toyota ${n} bulan ni?`, maxReb ? choiceF || `Ada. Rebate ${mo} untuk Toyota ${n} sampai ${maxReb}, ikut varian dan tertakluk pada terma dan syarat.` : `Setakat semakan ${date}, tiada rebate ${mo} disenaraikan untuk Toyota ${n} di laman Toyota Malaysia. WhatsApp Wan Jasni untuk semak promosi terkini.`],
      [`Nak beli Toyota ${n} di Kuala Langat, hubungi siapa?`, `Wan Jasni, Sales Advisor Toyota di Panglima City Motor Sdn Bhd, Lot 7159, Jalan Klang, Batu 8, 42500 Telok Panglima Garang, Selangor. WhatsApp 016-331 3607. Wan Jasni cover seluruh Semenanjung Malaysia.`]
    ],
    ctaH: n => `Nak harga penuh Toyota ${n} untuk warna pilihan awak?`, ctaP: "WhatsApp je Wan Jasni untuk tanya cara booking, berapa lama prosesnya dan anggaran masa dapat kereta. Wan Jasni juga boleh tolong semak loan dengan bank.",
    others: "Harga model Toyota lain", fromW: "dari",
    hubTitle: (mo, y) => `Senarai Harga Toyota ${y}: Ansuran Bulanan & Rebate`,
    hubDesc: (count, date, y) => `Senarai harga OTR ${count} model Toyota ${y} di Semenanjung: Vios, Yaris, Veloz, Hilux, Fortuner dll, dengan ansuran bulanan dan rebate. Semakan ${date}.`,
    hubH1: y => `Senarai Harga Toyota ${y}`,
    hubLead: (count, vars, date) => `Harga on-the-road rasmi Toyota untuk <b>${count} model (${vars} varian)</b> di Semenanjung Malaysia, semakan ${date}. Tekan nama model untuk tengok warna, soalan lazim dan anggaran ansuran.`,
    homeEye: "Senarai harga", homeH2: mo => `<b>Harga Toyota</b> ${mo}`,
    homeSub: date => `Harga on-the-road bermula, tanpa rebate*, Semenanjung Malaysia, semakan ${date}. Tekan model untuk harga setiap varian dan anggaran ansuran.`,
    homeAll: "Tengok senarai harga penuh →",
    updated: d => `Dikemas kini: ${d}`,
    foot: date => `*Harga boleh berubah bila-bila masa dari tarikh laman ini dikemas kini. Harga berdasarkan untuk Semenanjung Malaysia sahaja. Harga on-the-road (Individual Private) dah masuk SST, belum masuk insurans dan belum tolak rebate, ikut senarai harga di laman Toyota Malaysia (semakan ${date}). Rebate, warna dan kiraan loan tertakluk pada terma dan syarat serta kelulusan bank. Ini laman peribadi Wan Jasni, bukan laman rasmi UMW Toyota Motor.`
  },
  en: {
    dir: "en/price", home: "/en/", locale: "en-MY", og: "en_MY",
    privacy: "This site uses Google Analytics (cookies) to count visitors and button taps. Your name and phone number are not sent to Google Analytics. <a href=\"https://policies.google.com/technologies/partner-sites\" target=\"_blank\" rel=\"noopener\">How Google uses data</a>.",
    month: s => s,
    navHome: "Home", navList: "Promo Price", swSheet: "Official Price List", swLabel: "Choose a price view", navCalc: "Loan Calculator", navCmp: "Compare Service Price", wa: "WhatsApp Wan Jasni",
    waMsg: n => `Hi Wan Jasni, I'd like to ask about the Toyota ${n}.`, waGeneral: "Hi Wan Jasni, I'd like to ask about a Toyota.",
    type: { Sedan: "Sedan", Hatchback: "Hatchback", SUV: "SUV", MPV: "MPV", Pickup: "Pickup", Van: "Van", Coupe: "Coupe" },
    fuel: { Petrol: "Petrol", HEV: "HEV", Diesel: "Diesel", EV: "Electric (EV)" },
    title: (n, y, van, from, mp) => [`Toyota ${n} Price ${y}: From ${from}, ±${mp}/Month`, `Toyota ${n} Price ${y} Malaysia, From ${from}`, `Toyota ${n} Price ${y} Malaysia | Wan Jasni`].filter(t => van ? !/\/Month/.test(t) : true).find(t => t.length <= 60) || `Toyota ${n} Price ${y}`,
    desc: (n, y, from, date, van, x) => `Toyota ${n} ${y} price from ${from} before rebate*, Peninsular Malaysia${van ? "" : `, instalment ±${x.mp} a month`}${x.reb ? `, ${x.mo} promo up to ${x.reb}*` : ""}. All variants and colours, checked ${date}.`,
    h1: (n, y) => `Toyota ${n} price ${y}`,
    lead: (n, from, to, count, date) => count > 1
      ? `The Toyota ${n} on-the-road price ranges from <b>${from}</b> to <b>${to}</b> across ${count} variants (Peninsular Malaysia, before rebate*, checked ${date}).`
      : `The Toyota ${n} on-the-road price is <b>${from}</b> (Peninsular Malaysia, before rebate*, checked ${date}).`,
    rebLead: (mo, max) => ` The ${mo} rebate is up to <b>${max}*</b>, subject to terms and conditions.`,
    choiceLead: (mo, c) => ` The ${mo} promo is worth up to <b>${c.worth}*</b>: choose ${c.rebate} rebate + ${c.voucher} service voucher, or ${c.cash} rebate. Subject to terms and conditions.`,
    choiceAlt: c => `or ${c.rebate} rebate + ${c.voucher} service voucher`,
    choiceFaq: (mo, n, c) => `Yes. The ${mo} promo on the Toyota ${n} is worth up to ${c.worth}: choose ${c.rebate} rebate + ${c.voucher} service voucher, or ${c.cash} rebate. Subject to terms and conditions.`,
    noRebLead: mo => ` At the time of checking, no ${mo} rebate is listed for this model.`,
    fromMonthly: m => ` Estimated instalments start at <b>±${m} a month</b>.`,
    h2Price: van => van ? "Prices by variant" : "Prices and instalments by variant",
    voucher: "Service voucher", gift: a => `Free aerokit worth ${a}*`,
    th: ["Variant", "OTR price before rebate*", "Rebate", "Price after rebate*", "Estimated monthly"],
    assume: mo => `Monthly estimate: ${DEP}% deposit, ${YEARS}-year loan, ${RATE.toFixed(2)}% flat rate per year, after the ${mo} rebate (if any), with the lowest-priced colour. Excludes insurance. Actual rate and approval depend on the bank.`,
    netNote: mo => `*Price after rebate = OTR price less the ${mo} rebate figure on the Toyota Malaysia website (shown as “Promo worth up to” or “Promo from”, depending on the model). Estimate only: the actual amount depends on the variant and terms, subject to terms and conditions. Excludes insurance and paid colours.`,
    mustColour: p => `every colour adds ${p} or more (included in monthly)`,
    mxLink: "Maxcheck service schedule",
    calcLbl: "Monthly estimate based on:",
    calcBits: (mo, reb, colour) => [`${DEP}% down payment`, `${YEARS}-year loan`, `${RATE.toFixed(2)}% flat rate per year`, reb ? `after ${mo} rebate` : `no ${mo} rebate`, ...(colour ? ["lowest colour price included"] : []), "excludes insurance"],
    calcWarn: "Example only, not a 0% deposit offer. The actual deposit and approval depend on the bank.",
    calcOk: "Estimate only, subject to bank approval.",
    calcVan: "No monthly estimate for vans.",
    calcFull: "Calculate Loan", seePhotos: "Switch colours & see photos",
    h2Colour: n => `Toyota ${n} colours`, colourNote: "Pictures are for illustration, from Toyota's official images.", colTap: "Tap the car to change colour", colMark: "*Tap The Car To Change Colour", colNote: "OTR price without rebate*, Peninsular Malaysia, colour surcharge included where it applies. Pictures from Toyota's official images.", colPaid: "colour", colOther: "Other colours (no picture yet): ",
    photoAlt: (n, c) => `Toyota ${n} in ${c}`,
    h2Faq: n => `Toyota ${n} questions`,
    faq: ({ n, y, from, to, count, date, mo, maxReb, choiceF, minM, minMName, van }) => [
      [`How much is the Toyota ${n} ${y}?`, count > 1 ? `The Toyota ${n} on-the-road price is ${from} to ${to} (Peninsular Malaysia, before rebate, including SST, excluding insurance), checked ${date}.` : `The Toyota ${n} on-the-road price is ${from} (Peninsular Malaysia, before rebate, including SST, excluding insurance), checked ${date}.`],
      ...(van ? [] : [[`What is the monthly instalment for a Toyota ${n}?`, `Estimates start at about ${minM} a month for the ${minMName}, with a ${DEP}% deposit over ${YEARS} years at ${RATE.toFixed(2)}% a year, after rebate (if any). Insurance is not included. The actual rate and approval depend on the bank.`]]),
      [`Is there a rebate on the Toyota ${n} this month?`, maxReb ? choiceF || `Yes. The ${mo} rebate on the Toyota ${n} is up to ${maxReb}, depending on the variant and subject to terms and conditions.` : `At the time of checking (${date}), no ${mo} rebate is listed for the Toyota ${n} on the Toyota Malaysia website. Message Wan Jasni for the latest promotions.`],
      [`Who can I buy a Toyota ${n} from in Kuala Langat?`, `Wan Jasni, Toyota Sales Advisor at Panglima City Motor Sdn Bhd, Lot 7159, Jalan Klang, Batu 8, 42500 Telok Panglima Garang, Selangor. WhatsApp +60 16-331 3607. Wan Jasni covers the whole of Peninsular Malaysia.`]
    ],
    ctaH: n => `Want the full Toyota ${n} price for your colour?`, ctaP: "WhatsApp Wan Jasni to ask how booking works, how long the process takes and the estimated time to get the car. Wan Jasni can also help check your loan with the bank.",
    others: "Other Toyota model prices", fromW: "from",
    hubTitle: (mo, y) => `Toyota Price List ${y} Malaysia: Monthly Instalment & Rebate`,
    hubDesc: (count, date, y) => `${y} Toyota price list, ${count} models in Peninsular Malaysia: Vios, Yaris, Veloz, Hilux, Fortuner and more, with monthly instalment and rebate. Checked ${date}.`,
    hubH1: y => `Toyota Price List ${y}`,
    hubLead: (count, vars, date) => `Official Toyota on-the-road prices for <b>${count} models (${vars} variants)</b> in Peninsular Malaysia, checked ${date}. Select a model for colours, common questions and instalment estimates.`,
    homeEye: "Price list", homeH2: mo => `<b>Toyota prices</b> ${mo}`,
    homeSub: date => `Starting on-the-road prices before rebate*, Peninsular Malaysia, checked ${date}. Select a model for every variant and instalment estimates.`,
    homeAll: "See the full price list →",
    updated: d => `Updated: ${d}`,
    foot: date => `*Prices may change at any time after the date this site was updated. Prices apply to Peninsular Malaysia only. OTR prices (Individual Private) include SST, without insurance and without rebate, based on the price list on the Toyota Malaysia website (checked ${date}). Rebates, colours and loan figures are subject to terms and conditions and bank approval. This site is run personally by a sales advisor and is not an official UMW Toyota Motor website.`
  }
};

const WAICO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2s.2-1.1.1-1.2-.2-.2-.5-.3Z"/></svg>';
const waLink = msg => `${WA}?text=${encodeURIComponent(msg)}`;
const waBtn = (msg, label, cls = "") => `<a class="p-btn p-wa ${cls}" href="${esc(waLink(msg))}" target="_blank" rel="noopener">${WAICO}<span>${label}</span></a>`;
const urlOf = (lang, id) => `/${TXT[lang].dir}/${id ? id + "/" : ""}`;

// Rangka halaman statik (satu gaya cerah yang kemas; tidak perlukan JavaScript)
// carian dalam laman: butang di baris Kalkulator Loan + fail search.css / search.js (cap versi diisi dalam buildSeo)
let SEARCH_HEAD = "";
const searchBtn = label => `<button type="button" class="srch-btn" data-srch aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg><span>${label}</span></button>`;
// header telefon gaya apple.com (Wan 6 Dis): bar nipis (jenama, cari, menu) + senarai pautan penuh skrin; header pil asal disembunyi pada telefon (CSS dalam search.css, JS dalam search.js)
const MM_SEARCH = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>';
const MM_TT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.6 5.8a4.3 4.3 0 0 1-1-2.8h-3.1v12.4a2.6 2.6 0 1 1-1.9-2.5V9.7a5.7 5.7 0 1 0 5 5.7V9.1a7.3 7.3 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.3-1.6Z"/></svg>';
const mmBlock = ({ brand, items, langs, wa, searchLabel, menuLabel }) => `<div class="mm" id="mm">
  <div class="mm-bar">${brand}<button type="button" class="mm-ico" data-srch aria-haspopup="dialog" aria-label="${searchLabel}">${MM_SEARCH}</button><button type="button" class="mm-ico mm-burger" aria-expanded="false" aria-controls="mm-panel" aria-label="${menuLabel}"><i></i><i></i><i></i></button></div>
  <nav class="mm-panel" id="mm-panel" aria-label="${menuLabel}">
    ${items.join("")}
    <div class="mm-foot"><button type="button" class="mm-ico mm-fsrch" data-srch aria-haspopup="dialog" aria-label="${searchLabel}">${MM_SEARCH}</button>${langs}<a class="mm-tt" href="${TIKTOK}" target="_blank" rel="noopener" aria-label="TikTok @wan.jasni">${MM_TT}<span>Wan<br>Jasni</span></a>${wa}</div>
  </nav>
</div>`;
function shell(lang, { id, title, desc, body, jsonld, date, waMsg, v, paths, head = "", scripts = "", bodyClass = "", cur = "pl", foot = "" }) {
  const T = TXT[lang], other = lang === "ms" ? "en" : "ms";
  const P = paths || { ms: urlOf("ms", id), en: urlOf("en", id) };
  const self = HOME + P[lang];
  return `<!doctype html>
${MARK}
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${self}">
<link rel="alternate" hreflang="ms" href="${HOME + P.ms}">
<link rel="alternate" hreflang="en" href="${HOME + P.en}">
<link rel="alternate" hreflang="x-default" href="${HOME + P.ms}">
<meta property="og:type" content="website">
<meta property="og:locale" content="${T.og}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${HOME}/img/og.jpg?v=3">
<meta property="og:url" content="${self}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/img/icon-32.png?v=2" type="image/png" sizes="32x32">
<link rel="icon" href="/img/icon-192.png?v=2" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" sizes="180x180" href="/img/apple-touch-icon.png?v=2">
<link rel="manifest" href="/manifest.webmanifest">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/pages.css?v=${v}">
${SEARCH_HEAD}<script src="/analytics.js?v=2" defer></script>
<script src="/open-app.js?v=1" defer></script>
${head}${jsonld.map(ld).join("\n")}
</head>
<body${bodyClass ? ` class="${bodyClass}"` : ""}>
${mmBlock({
  brand: `<a class="mm-brand" href="${T.home}">Wan Jasni</a>`,
  searchLabel: lang === "ms" ? "Cari" : "Search", menuLabel: "Menu",
  items: [
    `<a class="mm-i" href="/brochure/${lang === "ms" ? "?lang=bm" : ""}"${cur === "br" ? ' aria-current="page"' : ""}>${lang === "ms" ? "Brosur" : "Brochure"}</a>`,
    `<a class="mm-i" href="${urlOf(lang)}"${cur === "pl" ? ' aria-current="true"' : ""}>${lang === "ms" ? "Harga Kereta" : "Car Price"}</a>`,
    `<a class="mm-i" href="${carCompareUrl(lang)}"${cur === "car" ? ' aria-current="page"' : ""}>${carNavText(lang)}</a>`,
    `<a class="mm-i" href="/maxcheck/${lang === "ms" ? "?lang=bm" : ""}"${cur === "mx" ? ' aria-current="true"' : ""}>${lang === "ms" ? "Harga Service" : "Service Price"}</a>`,
    `<a class="mm-i" href="${compareUrl(lang)}"${cur === "cmp" ? ' aria-current="page"' : ""}>${T.navCmp}</a>`,
    `<a class="mm-i" href="${loanUrl(lang)}">${T.navCalc}</a>`],
  langs: `<div class="mm-lang" role="group" aria-label="Language / Bahasa"><a href="${P.ms}"${lang === "ms" ? ' aria-current="page"' : ""} hreflang="ms">BM</a><a href="${P.en}"${lang === "en" ? ' aria-current="page"' : ""} hreflang="en">EN</a></div>`,
  wa: `<a class="mm-wa" href="${esc(waLink(waMsg))}" target="_blank" rel="noopener">${WAICO}<span>${lang === "ms" ? "Mesej" : "Message"}<br>Wan Jasni</span></a>`
})}
<header class="p-top">
  <a class="p-mx p-hhome" href="${T.home}">Home</a>
  <nav class="p-nav"><a class="p-nhome" href="${T.home}">Home</a>${searchBtn(lang === "ms" ? "Cari" : "Search")}<a href="${loanUrl(lang)}">${T.navCalc}</a></nav>
  <a class="p-mx" href="/brochure/${lang === "ms" ? "?lang=bm" : ""}">Brochure</a>
  <a class="p-mx p-price" href="${urlOf(lang)}"${cur === "pl" ? ' aria-current="true"' : ""}>Price</a>
  <a class="p-mx p-cmp p-ccar" href="${carCompareUrl(lang)}"${cur === "car" ? ' aria-current="page"' : ""}>${carNavText(lang)}</a>
  <a class="p-mx" href="/maxcheck/${lang === "ms" ? "?lang=bm" : ""}"${cur === "mx" ? ' aria-current="true"' : ""}>Service Price</a>
  <a class="p-mx p-cmp" href="${compareUrl(lang)}"${cur === "cmp" ? ' aria-current="page"' : ""}>${cmpBrk(T.navCmp)}</a>
  <div class="p-lang"><a href="${P.ms}"${lang === "ms" ? ' aria-current="page"' : ""} hreflang="ms">BM</a><a href="${P.en}"${lang === "en" ? ' aria-current="page"' : ""} hreflang="en">EN</a></div>
  <a class="p-tt" href="${TIKTOK}" target="_blank" rel="noopener" aria-label="TikTok @wan.jasni"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.6 5.8a4.3 4.3 0 0 1-1-2.8h-3.1v12.4a2.6 2.6 0 1 1-1.9-2.5V9.7a5.7 5.7 0 1 0 5 5.7V9.1a7.3 7.3 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.3-1.6Z"/></svg></a>
  ${waBtn(waMsg, `<span class="p-hide">${T.wa}</span>`, "p-top-wa")}
</header>
<main class="p-wrap">
${body}
</main>
<footer class="p-foot">
  <div class="p-wrap">
    <div class="p-me"><img src="/img/wan-card-white.webp?v=2" alt="Wan Jasni, Toyota Sales Advisor" width="64" height="84" loading="lazy">
      <div><b>Wan Jasni</b><span>Toyota Sales Advisor · Panglima City Motor Sdn Bhd</span><span>Lot 7159, Jalan Klang, Batu 8, 42500 Telok Panglima Garang, Selangor</span></div></div>
    ${waBtn(waMsg, "WhatsApp 016-331 3607")}
    <p class="p-flinks">${lang === "ms" ? `<a href="${urlOf(lang)}">Senarai Harga Toyota 2026</a> · <a href="/pricelist/?lang=bm">Senarai Harga Rasmi (gambar)</a> · <a href="${rebateUrl(lang)}">Rebate Toyota</a> · <a href="${loanUrl(lang)}">Loan Calculator</a>` : `<a href="${urlOf(lang)}">Toyota Price List 2026</a> · <a href="/pricelist/">Official Price List (images)</a> · <a href="${rebateUrl(lang)}">Toyota Rebate</a> · <a href="${loanUrl(lang)}">${T.navCalc}</a>`}</p>
    <p>${foot || T.foot(date)}</p>
    <p>${T.privacy}</p>
  </div>
</footer>
${scripts}</body>
</html>
`;
}

const crumbs = items => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map(([name, url], i) => ({ "@type": "ListItem", position: i + 1, name, item: HOME + url })) });
// pil bahan api bergradien + ikon (Wan 1 Dis 2026): HEV biru, Petrol merah-oren, Diesel hitam-kelabu, EV hijau; tulisan putih >=4.5:1
const FUEL_ICON = {
  HEV: '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/>',
  Petrol: '<path d="M12 3s6 6.2 6 10.500A6 6 0 0 1 6 13.500C6 9.200 12 3 12 3Z"/>',
  Diesel: '<path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M2 21h14M4 10h10M14 8h2.500a1.500 1.500 0 0 1 1.500 1.500v6.500a1.500 1.500 0 0 0 3 0V9L19 6.500"/>',
  EV: '<path d="M9 2v5M15 2v5M6 7h12v4a6 6 0 0 1-12 0V7ZM12 17v5"/>'
};
const fuelPill = (fuel, label) => `<span class="p-fuel f-${FUEL_ICON[fuel] ? fuel.toLowerCase() : "x"}"><svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${FUEL_ICON[fuel] || ""}</svg>${label}</span>`;
const gradeRows = (lang, m) => {
  const T = TXT[lang], van = m.type === "Van";
  return m.grades.map(g => `<tr><th scope="row">${esc(g.name)}<small class="p-fuelrow">${fuelPill(g.fuel, T.fuel[g.fuel] || esc(g.fuel))}${!van && minColour(g) ? `<span class="p-fnote">${T.mustColour(rm(minColour(g)))}</span>` : ""}</small></th><td data-l="${T.th[1]}">${rm(g.price)}</td><td class="p-reb" data-l="${T.th[2]}">${g.rebate ? "−" + rm(g.rebate) + "*" + (g.gift ? `<small class="p-gift">+ ${T.gift(rm(g.gift))}</small>` : "") + (CHOICE[m.id] && g.rebate === CHOICE[m.id].cash ? `<small class="p-gift">${T.choiceAlt(choiceR(CHOICE[m.id]))}</small>` : "") : g.voucher ? `<small>${T.voucher}</small> ${rm(g.voucher)}` : "–"}</td><td class="p-net" data-l="${T.th[3]}">${rm(netPrice(g))}</td>${van ? "" : `<td data-l="${T.th[4]}"><b>±${rm(monthly(g))}</b></td>`}</tr>`).join("\n");
};
// nota "asas kiraan" untuk satu model (dipapar di sebelah nama model)
const calcNote = (lang, m, ctx) => {
  const T = TXT[lang];
  if (m.type === "Van") return `<p class="p-calc">${T.calcVan}</p>`;
  const bits = T.calcBits(ctx.month[lang], m.grades.some(g => g.rebate), m.grades.some(g => minColour(g)));
  return `<p class="p-calc"><b>${T.calcLbl}</b> ${bits.join(" · ")}. <em>${DEP < 10 ? T.calcWarn : T.calcOk}</em></p>`;
};
const priceTable = (lang, m, caption) => {
  const T = TXT[lang], heads = m.type === "Van" ? T.th.slice(0, 4) : T.th;
  return `<div class="p-table p-prices"><table><caption class="p-sr">${esc(caption)}</caption><thead><tr>${heads.map(h => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>
${gradeRows(lang, m)}
</tbody></table></div>`;
};

// suis dua paparan di bawah butang Price: helaian rasmi Toyota <-> jadual rebate & ansuran
const switchBar = lang => {
  const T = TXT[lang];
  return `<div class="p-switch" role="group" aria-label="${T.swLabel}"><a href="${urlOf(lang)}" aria-current="true">${T.navList}</a><a href="/pricelist/${lang === "ms" ? "?lang=bm" : ""}">${T.swSheet}</a></div>`;
};
function modelPage(lang, D, m, ctx) {
  const T = TXT[lang], n = m.name, van = m.type === "Van";
  const prices = m.grades.map(g => g.price), from = rm(Math.min(...prices)), to = rm(Math.max(...prices));
  const maxRebN = Math.max(0, ...m.grades.map(g => g.rebate || 0)), maxReb = maxRebN ? rm(maxRebN) : "";
  const cheapest = [...m.grades].sort((a, b) => monthly(a) - monthly(b))[0];
  const facts = { n, y: ctx.year, from, to, count: m.grades.length, date: ctx.date[lang], mo: ctx.month[lang], maxReb, choiceF: CHOICE[m.id] ? T.choiceFaq(ctx.month[lang], n, choiceR(CHOICE[m.id])) : "", minM: rm(monthly(cheapest)), minMName: cheapest.name, van };
  const faq = T.faq(facts);

  // Gambar warna: satu setiap nama warna (tanpa gambar ilustrasi keluarga)
  const shots = new Map();
  for (const g of m.grades) for (const c of g.cols || []) if (c.img && !c.illus && !shots.has(c.n)) shots.set(c.n, c);
  // Kumpulkan varian yang senarai warnanya sama
  const groups = new Map();
  for (const g of m.grades) {
    if (!g.cols || !g.cols.length) continue;
    const key = g.cols.map(c => c.n + "|" + (c.p || 0)).sort().join(";");
    (groups.get(key) || groups.set(key, { names: [], cols: g.cols }).get(key)).names.push(g.name);
  }
  const colourBlocks = [...groups.values()].map(gr => `<div class="p-colgroup"><h3>${gr.names.map(esc).join(" · ")}</h3><ul class="p-chips">${gr.cols.map(c => `<li${c.p ? ' class="paid"' : ""}><i style="background:${esc(c.hex || "#999")}"></i>${esc(c.n)}${c.p ? ` <em>+${rm(c.p)}</em>` : ""}</li>`).join("")}</ul></div>`).join("\n");
  // Penayang warna di hero: sentuh kereta = warna seterusnya; disusun ikut harga warna (percuma dahulu); nama warna + harga tiap varian di bawah tayar
  const shortG = g => (g.name.startsWith(n + " ") ? g.name.slice(n.length + 1) : g.name);
  // 2-tone: badan + bumbung hitam; hex badan dicari dari warna asas (nama tanpa "2-tone"/"with Black Roof")
  const baseHex = new Map();
  for (const mm of D.models) for (const g of mm.grades) for (const c of g.cols || []) if (c.hex && !/2-?tone|roof/i.test(c.n) && !baseHex.has(c.n.toLowerCase())) baseHex.set(c.n.toLowerCase(), c.hex);
  const twoTone = c => {
    if (!/2-?tone|with black roof/i.test(c.n)) return null;
    const base = c.n.replace(/^2-?tone +/i, "").replace(/ +with black roof$/i, "").trim().toLowerCase();
    const body = baseHex.get(base) || (base === "blue metallic" ? "#203079" : /^2-?tone/i.test(c.n) ? c.hex : "#888");
    return { body, roof: "#0b0d10" };
  };
  const colList = [...shots.values()].map((c, i) => {
    const rows = m.grades.filter(g => (g.cols || []).some(x => x.n === c.n)).map(g => ({ g, p: g.cols.find(x => x.n === c.n).p || 0 }));
    return { c, rows, minP: Math.min(...rows.map(r => r.p)), i, tt: twoTone(c) };
  }).sort((a, b) => a.minP - b.minP || a.i - b.i);
  const hasView = colList.length >= 2;
  const allNames = [...new Set(m.grades.flatMap(g => (g.cols || []).map(c => c.n)))];
  const noPhoto = allNames.filter(x => !shots.has(x));
  const colView = hasView ? `<div class="p-colview" data-tap="${esc(T.colTap)}">
    <button type="button" class="p-colcar" aria-label="${esc(T.colTap)}"><span class="p-colstage">${colList.map((x, k) => `<img src="/${esc(x.c.img)}" alt="${esc(T.photoAlt(n, x.c.n))}" width="900" height="450"${k === 0 ? ' class="on" fetchpriority="high"' : ' loading="lazy"'}>`).join("")}</span></button>
    <p class="p-colmark">${T.colMark}</p>
    <div class="p-colinfos">${colList.map((x, k) => `<div class="p-colinfo${k === 0 ? " on" : ""}" data-hex="${esc((x.tt && x.tt.body) || x.c.hex || "#999")}"><b class="p-colname">${esc(x.c.n)}</b><ul class="p-colrows">${x.rows.map(r => `<li><span>${esc(shortG(r.g))}</span><strong>${rm(r.g.price + r.p)}</strong>${r.p ? `<em>+${rm(r.p)} ${T.colPaid}</em>` : ""}</li>`).join("")}</ul></div>`).join("")}</div>
    <div class="p-colfoot"><span class="p-colcount"></span><div class="p-coldots" role="group">${colList.map((x, k) => `<button type="button" style="--c:${esc((x.tt && x.tt.body) || x.c.hex || "#999")}${x.tt ? `;--r:${x.tt.roof}` : ""}" aria-label="${esc(x.c.n)}"${(x.tt || k === 0) ? ` class="${[x.tt ? "two" : "", k === 0 ? "on" : ""].filter(Boolean).join(" ")}"` : ""}></button>`).join("")}</div></div>
    <p class="p-note p-coltap">${T.colNote}${noPhoto.length ? ` ${T.colOther}${noPhoto.map(esc).join(", ")}.` : ""}</p>
  </div>
  <script src="/colview.js?v=${ctx.cv}" defer></script>` : "";

  const others = D.models.filter(x => x.id !== m.id).map(x => `<a href="${urlOf(lang, x.id)}"><img src="/${esc(x.cut)}" alt="" loading="lazy" width="150" height="60"><b>${esc(x.name)}</b><span>${T.fromW} ${rm(Math.min(...x.grades.map(g => g.price)))}*</span></a>`).join("");

  const body = `<nav class="p-crumb" aria-label="Breadcrumb"><a href="${T.home}">${T.navHome}</a> › <a href="${urlOf(lang)}">${T.navList}</a> › <span>Toyota ${esc(n)}</span></nav>
${switchBar(lang)}
<section class="p-hero">
  <p class="p-eye">${T.type[m.type] || esc(m.type)}</p>
  <h1>${T.h1(esc(n), ctx.year)}</h1>
  <p class="p-upd-under"><span class="p-upd">${T.updated(ctx.date[lang])}</span></p>
  <p class="p-lead">${T.lead(esc(n), from, to, m.grades.length, ctx.date[lang])}${maxReb ? (CHOICE[m.id] ? T.choiceLead(ctx.month[lang], choiceR(CHOICE[m.id])) : T.rebLead(ctx.month[lang], maxReb)) : T.noRebLead(ctx.month[lang])}${van ? "" : T.fromMonthly(rm(monthly(cheapest)))}</p>
  <p class="p-hist"><a href="${historyUrl(lang, m.id)}">${historyText(lang, esc(n))}</a></p>
  ${colView || `<img class="p-car" src="/${esc(m.cut)}" alt="Toyota ${esc(n)} ${ctx.year}" width="720" height="300" fetchpriority="high">`}
</section>
<section>
  <div class="p-mhead"><h2>${T.h2Price(van)}</h2>
    ${calcNote(lang, m, ctx)}</div>
  ${priceTable(lang, m, `Toyota ${n}: ${T.h2Price(van)}`)}
  <p class="p-note">${T.netNote(ctx.month[lang])}</p>
  ${van ? "" : `<p class="p-note">${T.assume(ctx.month[lang])}</p>`}
  <div class="p-actions">${van ? "" : `<a class="p-btn p-blue" href="${loanUrl(lang)}?model=${m.id}">${T.calcFull}</a>`}<a class="p-btn p-ghost" href="${T.home}?model=${m.id}#model">${T.seePhotos}</a>${REBATE && rebateRows(REBATE, D).some(r => r.model?.id === m.id) ? `<a class="p-btn p-ghost" href="${rebateUrl(lang)}#${rebateRows(REBATE, D).find(r => r.model?.id === m.id).id}">${rebateText(lang, T.month(REBATE.month))}</a>` : ""}${SERVICE[svcId(m.id)] ? `<a class="p-btn p-ghost" href="${serviceUrl(lang, svcId(m.id))}">${serviceLinkText(lang, esc(m.name))}</a>` : ""}${MX[m.id] ? `<a class="p-btn p-ghost" href="/maxcheck/?model=${MX[m.id]}">${T.mxLink}</a>` : ""}${waBtn(T.waMsg(n), T.wa)}</div>
</section>
${!hasView && colourBlocks ? `<section>
  <h2>${T.h2Colour(esc(n))}</h2>
  ${colourBlocks}
</section>` : ""}
<section>
  <h2>${T.h2Faq(esc(n))}</h2>
  ${faq.map(([q, a], i) => `<details${i === 0 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("\n  ")}
</section>
<section class="p-cta">
  <h2>${T.ctaH(esc(n))}</h2>
  <p>${T.ctaP}</p>
  ${waBtn(T.waMsg(n), T.wa)}
</section>
<section>
  <h2>${T.others}</h2>
  <div class="p-grid">${others}</div>
</section>`;

  const carLd = {
    "@context": "https://schema.org", "@type": "Car", name: `Toyota ${n} ${ctx.year}`, brand: { "@type": "Brand", name: "Toyota" }, model: n,
    bodyType: m.type, image: `${HOME}/${m.cut}`, url: HOME + urlOf(lang, m.id),
    offers: { "@type": "AggregateOffer", priceCurrency: "MYR", lowPrice: Math.min(...prices), highPrice: Math.max(...prices), offerCount: m.grades.length, areaServed: "Peninsular Malaysia",
      seller: { "@type": "AutoDealer", name: "Panglima City Motor Sdn Bhd", telephone: "+60163313607", url: HOME + "/" } }
  };
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  return shell(lang, { id: m.id, title: T.title(n, ctx.year, van, from, van ? "" : rm(monthly(cheapest))), desc: T.desc(n, ctx.year, from, ctx.date[lang], van, { mp: van ? "" : rm(monthly(cheapest)), mo: ctx.month[lang], reb: maxReb ? (CHOICE[m.id] ? choiceR(CHOICE[m.id]).worth : maxReb) : "" }), body,
    jsonld: [crumbs([[T.navHome, T.home], [T.navList, urlOf(lang)], ["Toyota " + n, urlOf(lang, m.id)]]), carLd, faqLd], date: ctx.date[lang], waMsg: T.waMsg(n), v: ctx.v });
}

// Jenis kuasa jadual Maxcheck: BEV (elektrik penuh), HEV (hybrid), selebihnya petrol & diesel
const BEV_IDS = new Set(["bz4x-hev", "urban-cruiser", "hilux-bev"]); // slug bZ4X Toyota ada "-hev" tetapi ia BEV
const powerOf = (m, group) => BEV_IDS.has(m.id) || /\bBEV\b/i.test(m.name) ? "bev" : /\bHEV\b|hybrid/i.test(m.name) || /-hev$/.test(m.id) || m.id === "prius" || /HYBRID/i.test(group) ? "hev" : "ice";
// gambar sisi kereta (img/side, dijana scripts/sides.py dari menu Models Toyota Malaysia)
let SIDES = {}, SIDES_EXTRA = {};
const sideKey = s => String(s).toUpperCase().replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().replace(/^(ALL-NEW|NEW)\s+/, "").replace("HYBRID ELECTRIC", "HEV").replace(/^GR 86$/, "GR86").replace(/^COROLLA ALTIS$/, "COROLLA").replace(/^ESTIMA \(PREVIA\)$/, "PREVIA");
const sideFam = k => k.replace(/\s+(HEV GR SPORT|GR SPORT|HEV|BEV|SLWB)$/, "");
function sideFor(name) {
  const k = sideKey(name), f = sideFam(k);
  return SIDES[k] || SIDES[f] || Object.entries(SIDES).find(([n]) => sideFam(n) === f)?.[1] || SIDES_EXTRA[k] || "";
}
// link(m) diberi = kad jadi pautan (halaman /service/), jika tidak = butang (maxcheck-ui.js)
// model yang kongsi jadual Maxcheck (m.also) dapat kad sendiri dengan gambarnya, menuju halaman yang sama
const modelCards = (m, link) => [m.name, ...(m.also || [])].map(name => modelBtn({ ...m, name }, link)).join("");
const modelBtn = (m, link) => { const src = sideFor(m.name), to = link ? link(m) : ""; return `${to ? `<a class="mx-card" ${to}>` : `<button type="button" class="mx-card" data-id="${m.id}">`}<span class="mx-cimg${src ? "" : " none"}">${src ? `<img src="/${src}"${src.startsWith("img/side/") ? ' class="faces-left"' : ""} alt="" loading="lazy">` : '<img src="/img/toyota-emblem.svg" alt="" loading="lazy">'}</span><b>${esc(m.name)}</b>${to ? "</a>" : "</button>"}`; };
// kumpulan ikut jenis badan (Sedan, SUV, …)
function bodyGrid(groups, L, link) {
  const NAMES = { "SEDAN": "Sedan", "SUV": "SUV", "MPV": "MPV", "PICKUP & VAN": "Pickup &amp; Van", "HATCHBACK": "Hatchback", "GR LINEUP": "GR lineup", "OTHERS": L("Others", "Lain-lain") };
  return `<div class="mx-list">${groups.filter(gr => gr.models.length).map(gr => `<div class="mx-group"><h3>${NAMES[gr.name] || esc(gr.name)}</h3><div class="mx-models">${gr.models.map(m => modelCards(m, link)).join("")}</div></div>`).join("")}</div>`;
}
function powerSections(MXD, L, link) {
  const all = MXD.groups.flatMap(gr => gr.models.map(m => ({ m, group: gr.name, p: powerOf(m, gr.name) })));
  const HEAD = {
    hev: ["HEV", L("Hybrid Electric", "Hybrid Electric")],
    ice: [L("Petrol &amp; Diesel", "Petrol &amp; Diesel"), L("Conventional engine", "Enjin biasa")],
    bev: ["BEV", L("Full electric", "Full electric")]
  };
  return ["bev", "hev", "ice"].map(p => { // Wan: BEV di atas HEV
    const list = all.filter(x => x.p === p);
    if (!list.length) return "";
    const inner = p === "ice"
      ? bodyGrid(MXD.groups.map(gr => ({ name: gr.name, models: list.filter(x => x.group === gr.name).map(x => x.m) })), L, link)
      : `<div class="mx-models">${list.map(x => modelCards(x.m, link)).join("")}</div>`;
    return `<div class="mx-power mx-${p}"><div class="mx-power-h"><h2>${HEAD[p][0]}</h2><span>${HEAD[p][1]}</span></div>${inner}</div>`;
  }).join("");
}

// /maxcheck/ dan /pricelist/ (arahan Wan): SATU halaman setiap satu, English lalai, butang BM | EN di halaman sama (?lang=bm)
const BR_BASE = "https://mohdridzuan87.github.io/wanjasni-brochure/"; // repo berasingan untuk gambar E-Brochure (laman utama kekal kecil)
const SHEETS = {
  mx: {
    dir: "maxcheck", section: "maxcheck", crumb: "Maxcheck", global: "MAXCHECK",
    title: y => `Toyota Service Price & Maxcheck Schedule ${y}, Every Model | Wan Jasni`,
    titleBm: y => `Harga Service & Jadual Maxcheck Toyota ${y} Setiap Model | Wan Jasni`,
    desc: n => `Toyota periodic service price by kilometre and Maxcheck schedules for ${n} models by model code. Tap your car. Harga service dan jadual Maxcheck setiap model.`,
    eye: "Service", h1: ["Toyota Service Price &amp; Maxcheck Schedule", "Harga Service &amp; Jadual Maxcheck Toyota"],
    lead: (dEn, dBm) => [`Tap your car to see its service price by kilometre (km) and the Maxcheck schedule image, which you can share on WhatsApp or save. Based on Maxcheck on the Toyota Malaysia website (checked ${dEn}), subject to change by Toyota without notice.`, `Tekan gambar kereta awak untuk tengok harga service ikut kilometer (km) dan jadual gambar Maxcheck, boleh kongsi ke WhatsApp atau simpan. Rujukan Maxcheck di laman Toyota Malaysia (semakan ${dBm}), tertakluk pada perubahan oleh Toyota tanpa notis.`],
    noscript: "Enable JavaScript to view the schedules, or open the Maxcheck page on the Toyota Malaysia website.",
    src: ["Source: Maxcheck on the Toyota Malaysia website ›", "Sumber: Maxcheck di laman Toyota Malaysia ›"]
  },
  pl: {
    dir: "pricelist", section: "pricelist", crumb: "Price", global: "PRICELIST",
    title: y => `Toyota Price List ${y} Malaysia, Official Senarai Harga`,
    titleBm: y => `Senarai Harga Rasmi Toyota ${y} Semenanjung, Semua Model`,
    desc: n => `Official Toyota price lists for ${n} models in Peninsular Malaysia: every variant, on-the-road price and colour. View instantly, share on WhatsApp or save the image. Senarai harga rasmi Toyota.`,
    eye: "Peninsular Malaysia", h1: ["Toyota price list", "Senarai harga Toyota"],
    lead: (dEn, dBm) => [`Choose your model to see its official price list straight away, then share it on WhatsApp or save the image. Peninsular Malaysia only, from the price list on the Toyota Malaysia website (checked ${dEn}). Prices may change at any time.`, `Tekan model kereta awak, terus keluar senarai harga rasmi, boleh kongsi ke WhatsApp atau simpan gambarnya. Untuk Semenanjung Malaysia sahaja, ikut senarai harga di laman Toyota Malaysia (semakan ${dBm}). Harga boleh berubah bila-bila masa.`],
    noscript: "Enable JavaScript to view the price lists, or open the price list page on the Toyota Malaysia website.",
    src: ["Source: price list on the Toyota Malaysia website ›", "Sumber: senarai harga di laman Toyota Malaysia ›"]
  },
  br: {
    dir: "brochure", section: "brochure", crumb: "Brochure", remote: true,
    source: "https://www.toyota.com.my/en/price-and-model-tools/model-brochures.html",
    title: y => `Toyota E-Brochure ${y} Malaysia, Every Model | Wan Jasni`,
    titleBm: y => `E-Brochure Toyota ${y} Malaysia, Semua Model | Wan Jasni`,
    desc: () => "Read the official Toyota Malaysia E-Brochure for every model straight away, full screen on your phone in portrait or landscape, and share the PDF on WhatsApp. E-Brochure rasmi Toyota setiap model.",
    eye: "E-Brochure", h1: ["Toyota E-Brochure", "E-Brochure Toyota"],
    lead: () => ["Choose your model and variant to read its official E-Brochure straight away, no download needed. View it full screen in portrait or landscape, then share the PDF on WhatsApp. From the model brochures page on the Toyota Malaysia website.", "Tekan model dan varian kereta awak, terus keluar E-Brochure rasmi, tak perlu download. Boleh tengok skrin penuh, tegak atau melintang, dan kongsi PDF ke WhatsApp. Rujukan E-Brochure di laman Toyota Malaysia."],
    noscript: "Enable JavaScript to view the brochures, or open the model brochures page on the Toyota Malaysia website.",
    src: ["Source: model brochures on the Toyota Malaysia website ›", "Sumber: E-Brochure di laman Toyota Malaysia ›"]
  }
};
function sheetPage(kind, MXD, ctx, root) {
  const C = SHEETS[kind], E = TXT.en, M = TXT.ms, path_ = `/${C.dir}/`, url = HOME + path_;
  const n = MXD ? MXD.groups.reduce((a, g) => a + g.models.length, 0) : 0;
  const cur = k => k === kind ? ' aria-current="page"' : "";
  const day = loc => new Date(ctx.siteDate + "T00:00:00Z").toLocaleDateString(loc, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const dEn = MXD ? day("en-GB") : "", dBm = MXD ? day("en-GB") : "";
  const stamp = f => { const t = readFileSync(path.join(root, f), "utf8").replace(/\r/g, ""); return [...t].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7).toString(36); };
  // dua bahasa dalam HTML: .l-en dipapar secara lalai, .l-bm bila html.bm
  const L = (en, bm) => `<span class="l-en">${en}</span><span class="l-bm" lang="ms">${bm}</span>`;
  const A = (cls, enHref, bmHref, en, bm, extra = "") => `<a class="l-en ${cls}" href="${enHref}"${extra}>${en}</a><a class="l-bm ${cls}" lang="ms" href="${bmHref}"${extra}>${bm}</a>`;
  const ext = ' target="_blank" rel="noopener"';
  const waTop = A("p-btn p-wa p-top-wa", esc(waLink(E.waGeneral)), esc(waLink(M.waGeneral)), `${WAICO}<span class="p-hide">${E.wa}</span>`, `${WAICO}<span class="p-hide">${M.wa}</span>`, ext);
  const waFoot = A("p-btn p-wa", esc(waLink(E.waGeneral)), esc(waLink(M.waGeneral)), `${WAICO}<span>WhatsApp 016-331 3607</span>`, `${WAICO}<span>WhatsApp 016-331 3607</span>`, ext);
  // kad kereta -> halaman model (teks harga + jadual gambar); model tanpa data harga kekal butang pemapar lama
  const svcSlug = Object.fromEntries(Object.entries(SERVICE).map(([k, m]) => [m.mx, k]));
  const mxLink = m => svcSlug[m.id] ? `href="${serviceUrl("en", svcSlug[m.id])}" data-en="${serviceUrl("en", svcSlug[m.id])}" data-bm="${serviceUrl("ms", svcSlug[m.id])}"` : "";
  // pautan lama /maxcheck/?model=<id> (cth. yang pelanggan kongsi) -> tab jadual gambar di halaman model
  const oldLinks = kind === "mx" ? `<script>(function(){var q=new URLSearchParams(location.search),m=q.get("model")||q.get("maxcheck"),S=${JSON.stringify(svcSlug)};if(m&&Object.prototype.hasOwnProperty.call(S,m))location.replace((/^(bm|ms)$/.test(q.get("lang")||"")?"":"/en")+"/service/"+S[m]+"/#jadual");})();</script>\n` : "";
  const title = C.title(ctx.year);
  const titleBm = C.titleBm(ctx.year);
  const desc = C.desc(n);
  const lead = C.lead(dEn, dBm);
  return `<!doctype html>
${MARK}
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
${oldLinks}<script>(function(){var l=new URLSearchParams(location.search).get("lang");if(l==="bm"||l==="ms"){var h=document.documentElement;h.className="bm";h.lang="ms";document.title=${JSON.stringify(titleBm)};}})();</script>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:locale" content="en_MY">
<meta property="og:locale:alternate" content="ms_MY">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${HOME}/img/og.jpg?v=3">
<meta property="og:url" content="${url}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/img/icon-32.png?v=2" type="image/png" sizes="32x32">
<link rel="icon" href="/img/icon-192.png?v=2" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" sizes="180x180" href="/img/apple-touch-icon.png?v=2">
<link rel="manifest" href="/manifest.webmanifest">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/pages.css?v=${ctx.v}">
${SEARCH_HEAD}<link rel="stylesheet" href="/maxcheck.css?v=${stamp("maxcheck.css")}">
${kind === "mx" ? `<link rel="stylesheet" href="/service.css?v=${stamp("service.css")}">\n` : ""}<script src="/analytics.js?v=2" defer></script>
<script src="/open-app.js?v=1" defer></script>
${ld(crumbs([["Home", "/en/"], [C.crumb, path_]]))}
</head>
<body class="mx-page">
${mmBlock({
  brand: A("mm-brand", "/en/", "/", "Wan Jasni", "Wan Jasni"),
  searchLabel: "Search / Cari", menuLabel: "Menu",
  items: [
    A("mm-i", "/brochure/", "/brochure/?lang=bm", "Brochure", "Brosur", cur("br")),
    A("mm-i", "/en/price/", "/harga/", "Car Price", "Harga Kereta", cur("pl")),
    A("mm-i", "/en/car-compare/", "/banding-kereta/", carNavText("en"), carNavText("ms")),
    A("mm-i", "/maxcheck/", "/maxcheck/?lang=bm", "Service Price", "Harga Service", cur("mx")),
    A("mm-i", "/en/service-compare/", "/banding-service/", E.navCmp, M.navCmp),
    A("mm-i", loanUrl("en"), loanUrl("ms"), E.navCalc, M.navCalc)],
  langs: `<div class="p-lang mm-lang" role="group" aria-label="Language / Bahasa"><a href="${path_}?lang=bm" data-lang="bm" lang="ms">BM</a><a href="${path_}" data-lang="en" aria-current="page">EN</a></div>`,
  wa: A("mm-wa", esc(waLink(E.waGeneral)), esc(waLink(M.waGeneral)), `${WAICO}<span>Message<br>Wan Jasni</span>`, `${WAICO}<span>Mesej<br>Wan Jasni</span>`, ext)
})}
<header class="p-top">
  <a class="p-mx p-hhome" href="/en/">Home</a>
  <nav class="p-nav"><a class="p-nhome" href="/en/">Home</a>${searchBtn(L("Search", "Cari"))}${A("", loanUrl("en"), loanUrl("ms"), E.navCalc, M.navCalc)}</nav>
  <a class="p-mx" href="/brochure/"${cur("br")}>Brochure</a>
  ${A("p-mx p-price", "/en/price/", "/harga/", "Price", "Price", cur("pl"))}
  ${A("p-mx p-cmp p-ccar", "/en/car-compare/", "/banding-kereta/", carNavText("en"), carNavText("ms"))}
  <a class="p-mx" href="/maxcheck/"${cur("mx")}>Service Price</a>
  ${A("p-mx p-cmp", "/en/service-compare/", "/banding-service/", cmpBrk(E.navCmp), cmpBrk(M.navCmp))}
  <div class="p-lang" role="group" aria-label="Language / Bahasa"><a href="${path_}?lang=bm" data-lang="bm" lang="ms">BM</a><a href="${path_}" data-lang="en" aria-current="page">EN</a></div>
  <a class="p-tt" href="${TIKTOK}" target="_blank" rel="noopener" aria-label="TikTok @wan.jasni"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.6 5.8a4.3 4.3 0 0 1-1-2.8h-3.1v12.4a2.6 2.6 0 1 1-1.9-2.5V9.7a5.7 5.7 0 1 0 5 5.7V9.1a7.3 7.3 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.3-1.6Z"/></svg></a>
  ${waTop}
</header>
<main class="p-wrap">
<nav class="p-crumb" aria-label="Breadcrumb">${A("", "/en/", "/", E.navHome, M.navHome)} › <span>${C.crumb}</span></nav>
<section id="${C.section}">
  ${kind === "pl" ? `<div class="p-switch" role="group" aria-label="${E.swLabel}">${A("", "/en/price/", "/harga/", esc(E.navList), esc(M.navList))}${A("", "/pricelist/", "/pricelist/?lang=bm", E.swSheet, M.swSheet, ' aria-current="true"')}</div>` : ""}
  <div class="p-hero">
    <p class="p-eye">${C.eye}</p>
    <h1>${L(C.h1[0], C.h1[1])}</h1>
    <p class="p-upd-under">${MXD ? `<span class="p-upd">${L(E.updated(dEn), M.updated(dBm))}</span>` : '<span class="p-upd" id="brChecked"></span>'}</p>
    <p class="p-lead">${L(lead[0], lead[1])}</p>
    ${kind === "mx" ? `<a class="vc-jump" href="#vehicle-care">${L("Vehicle Care &amp; Aircond Service", "Penjagaan Kereta &amp; Service Aircond")} ↓</a>` : ""}
  </div>
  ${kind === "mx" ? `<aside class="sv-note" role="note"><b>${L(serviceNote("en").h, serviceNote("ms").h)}</b><p>${L(serviceNote("en").p, serviceNote("ms").p)}</p></aside>` : ""}
  ${kind === "br" ? `<div class="br-grid" id="brList"><p class="p-note">${L("Loading brochures…", "Sedang memuatkan E-Brochure…")}</p></div>
  <div class="mx-view br-view" id="brView" hidden></div>` : `<div class="mx-powers" id="mxList">${kind === "pl" ? `<div class="mx-power mx-ice">${bodyGrid(MXD.groups, L)}</div>` : powerSections(MXD, L, mxLink)}</div>
  <div class="mx-view" id="mxView" hidden></div>`}
  <noscript><p class="p-note">${C.noscript}</p></noscript>
  <p class="mx-src"><a href="${esc(MXD ? MXD.source : C.source)}" target="_blank" rel="noopener">${L(C.src[0], C.src[1])}</a></p>
</section>
${kind === "mx" ? careSection(L) : ""}
</main>
<footer class="p-foot">
  <div class="p-wrap">
    <div class="p-me"><img src="/img/wan-card-white.webp?v=2" alt="Wan Jasni, Toyota Sales Advisor" width="64" height="84" loading="lazy">
      <div><b>Wan Jasni</b><span>Toyota Sales Advisor · Panglima City Motor Sdn Bhd</span><span>Lot 7159, Jalan Klang, Batu 8, 42500 Telok Panglima Garang, Selangor</span></div></div>
    ${waFoot}
    <p class="p-flinks">${A("", "/en/price/", "/harga/", "Toyota Price List 2026", "Senarai Harga Toyota 2026")} · ${A("", "/pricelist/", "/pricelist/?lang=bm", "Official Price List (images)", "Senarai Harga Rasmi (gambar)")} · ${A("", rebateUrl("en"), rebateUrl("ms"), "Toyota Rebate", "Rebate Toyota")} · ${A("", loanUrl("en"), loanUrl("ms"), E.navCalc, M.navCalc)}</p>
    <p>${L(E.foot(ctx.date.en), M.foot(ctx.date.ms))}</p>
    <p>${L(E.privacy, M.privacy)}</p>
  </div>
</footer>
${C.remote ? `<script>window.BR_BASE = ${JSON.stringify(BR_BASE)};</script>
<script src="${BR_BASE}data.js"></script>
<script src="/brochure-ui.js?v=${stamp("brochure-ui.js")}"></script>
<link rel="preconnect" href="${BR_BASE.replace(/\/[^/]*\/$/, "")}">` : `<script src="${path_}data.js?v=${stamp(C.dir + "/data.js")}"></script>
<script src="/maxcheck-ui.js?v=${stamp("maxcheck-ui.js")}"></script>`}
</body>
</html>
`;
}

function hubPage(lang, D, ctx) {
  const T = TXT[lang], vars = D.models.reduce((a, m) => a + m.grades.length, 0);
  const body = `<nav class="p-crumb" aria-label="Breadcrumb"><a href="${T.home}">${T.navHome}</a> › <span>${T.navList}</span></nav>
${switchBar(lang)}
<section class="p-hero">
  <p class="p-eye p-eye-split"><span class="p-reb">Rebate ${ctx.month[lang]}</span></p>
  <h1>${esc(T.hubH1(ctx.year, ctx.month[lang]))}</h1>
  <p class="p-upd-under"><span class="p-upd">${T.updated(ctx.date[lang])}</span></p>
  <p class="p-lead">${T.hubLead(D.models.length, vars, ctx.date[lang])}</p>
  <p class="p-jump">${D.models.map(m => `<a href="#${m.id}">${esc(m.name)}</a>`).join("")}</p>
</section>
${D.models.map(m => `<section id="${m.id}">
  <div class="p-mhead"><h2><a href="${urlOf(lang, m.id)}">Toyota ${esc(m.name)} ›</a></h2>
    <a class="p-viewimg" href="${urlOf(lang, m.id)}">↑ Click to View Image</a>
    ${calcNote(lang, m, ctx)}</div>
  ${priceTable(lang, m, "Toyota " + m.name)}
</section>`).join("\n")}
<p class="p-note">${T.netNote(ctx.month[lang])}</p>
<p class="p-note">${T.assume(ctx.month[lang])}</p>
<div class="p-actions"><a class="p-btn p-blue" href="${loanUrl(lang)}">${T.calcFull}</a>${REBATE ? `<a class="p-btn p-ghost" href="${rebateUrl(lang)}">${rebateText(lang, T.month(REBATE.month))}</a>` : ""}${waBtn(T.waGeneral, T.wa)}</div>`;
  const listLd = { "@context": "https://schema.org", "@type": "ItemList", name: T.hubH1(ctx.year, ctx.month[lang]), itemListElement: D.models.map((m, i) => ({ "@type": "ListItem", position: i + 1, name: "Toyota " + m.name, url: HOME + urlOf(lang, m.id) })) };
  return shell(lang, { id: "", title: T.hubTitle(ctx.month[lang], ctx.year), desc: T.hubDesc(D.models.length, ctx.date[lang], ctx.year), body,
    jsonld: [crumbs([[T.navHome, T.home], [T.navList, urlOf(lang)]]), listLd], date: ctx.date[lang], waMsg: T.waGeneral, v: ctx.v });
}

// gambar sisi pada kad harga laman utama; gambar rasmi Toyota menghadap kiri, dicermin supaya menghadap KANAN (arahan Wan)
const homeSide = m => { const src = sideFor(m.name); return src ? `<span class="pi-img"><img src="/${src}"${src.startsWith("img/side/") ? ' class="faces-left"' : ""} alt="" loading="lazy"></span>` : ""; };
// Senarai harga ringkas dalam halaman utama (HTML statik)
function homeBlock(lang, D, ctx) {
  const T = TXT[lang];
  return `<!-- SEO-HARGA:START (dijana oleh scripts/seo.mjs) -->
<section class="sec light-sec" id="harga">
  <div class="wrap">
    <p class="eyebrow">${T.homeEye}</p>
    <h2>${T.homeH2(ctx.month[lang])}</h2>
    <p class="sub">${T.homeSub(ctx.date[lang])}</p>
    <ul class="price-index">
${D.models.map(m => `      <li><a href="${urlOf(lang, m.id).slice(lang === "en" ? 4 : 1)}">${homeSide(m)}<b>Toyota ${esc(m.name)}</b><span>${T.fromW} ${rm(Math.min(...m.grades.map(g => g.price)))}*</span></a></li>`).join("\n")}
    </ul>
    <p class="price-all"><a href="${urlOf(lang).slice(lang === "en" ? 4 : 1)}">${T.homeAll}</a></p>
    <p class="price-all"><a href="${lang === "en" ? "../pricelist/" : "pricelist/?lang=bm"}">${lang === "en" ? "Official Toyota price list 2026 (images) →" : "Senarai harga rasmi Toyota 2026 (gambar) →"}</a></p>${Object.keys(SERVICE).length ? `\n    <p class="price-all"><a href="${lang === "en" ? "../maxcheck/" : "maxcheck/?lang=bm"}">${serviceHubText(lang)} →</a></p>` : ""}${REBATE ? `\n    <p class="price-all"><a href="${rebateUrl(lang).slice(lang === "en" ? 4 : 1)}">${rebateText(lang, T.month(REBATE.month))} →</a></p>` : ""}
    <p class="price-all"><a href="${loanUrl(lang).slice(lang === "en" ? 4 : 1)}">${loanText(lang)} →</a></p>${Object.keys(SERVICE).length ? `
    <p class="price-all"><a href="${serviceCostUrl(lang).slice(lang === "en" ? 4 : 1)}">${serviceCostText(lang)} →</a></p>
    <p class="price-all"><a href="${compareUrl(lang).slice(lang === "en" ? 4 : 1)}">${compareText(lang)} →</a></p>` : ""}
    <p class="price-all"><a href="${faqUrl(lang).slice(lang === "en" ? 4 : 1)}">${faqText(lang)} →</a></p>
    <p class="price-all">${AREAS.map(a => `<a href="${areaUrl(lang, a.id).slice(lang === "en" ? 4 : 1)}">${areaText(lang, a.id)}</a>`).join(" · ")}</p>
  </div>
</section>
<!-- SEO-HARGA:END -->`;
}

function llmsTxt(D, ctx) {
  const lines = D.models.map(m => {
    const p = m.grades.map(g => g.price), lo = Math.min(...p), hi = Math.max(...p), reb = Math.max(0, ...m.grades.map(g => g.rebate || 0));
    return `- [Toyota ${m.name}](${HOME}/en/price/${m.id}/): ${m.type}, OTR ${rm(lo)}${hi !== lo ? " to " + rm(hi) : ""} (${m.grades.length} variant${m.grades.length > 1 ? "s" : ""})${reb ? `, ${ctx.month.en} rebate up to ${rm(reb)}` : ""}. Bahasa Malaysia: ${HOME}/harga/${m.id}/`;
  });
  return `# Wan Jasni, Toyota Sales Advisor (Telok Panglima Garang, Kuala Langat, Selangor)

> Wan Jasni is a Toyota Sales Advisor at Panglima City Motor Sdn Bhd, Lot 7159, Jalan Klang, Batu 8, 42500 Telok Panglima Garang, Selangor, Malaysia. Wan Jasni covers the whole of Peninsular Malaysia. WhatsApp: +60 16-331 3607. TikTok: ${TIKTOK}. This is a personal sales advisor website, not an official UMW Toyota Motor website.

Price facts (data checked ${ctx.date.en}):
- Prices are Toyota Malaysia on-the-road (Individual Private) prices for Peninsular Malaysia, including SST, excluding insurance, before any rebate.
- Rebates are the ${ctx.month.en} rebates listed on the Toyota Malaysia website, subject to terms and conditions.
- Monthly instalment figures on the model pages are estimates (${DEP}% deposit, ${YEARS} years, ${RATE.toFixed(2)}% flat rate per year). Bank approval and actual rates vary.
- Prices may change at any time. When quoting a price, include the checked date.
- Sources: ${D.source} and ${D.rebateSource}

## Pages
- [Home, loan calculator and model finder (Bahasa Malaysia)](${HOME}/)
- [Home (English)](${HOME}/en/)
- [Full Toyota price list (English)](${HOME}/en/price/)
- [Senarai harga penuh Toyota (Bahasa Malaysia)](${HOME}/harga/)
- [Official Toyota E-Brochures by model, view online and share as PDF](${HOME}/brochure/) (English; Bahasa Malaysia: ${HOME}/brochure/?lang=bm)
- [Official Toyota price lists by model, Peninsular Malaysia](${HOME}/pricelist/) (English; Bahasa Malaysia: ${HOME}/pricelist/?lang=bm)
- [Toyota Maxcheck periodic service schedules by model](${HOME}/maxcheck/) (English; Bahasa Malaysia: ${HOME}/maxcheck/?lang=bm)

## Toyota rebates and promotions
- [Toyota monthly rebate and promotions by model](${HOME}/en/rebate/) (Bahasa Malaysia: ${HOME}/rebate/)

## Toyota service cost (hub)
- [Toyota service cost, Compulsory 1st and 2nd Service for every model](${HOME}/en/service/) (Bahasa Malaysia: ${HOME}/service/)

## Toyota service cost comparison (up to 3 cars, cost per year and up to 100,000km)
- [Compare Toyota service cost, up to 3 cars](${HOME}/en/service-compare/) (Bahasa Malaysia: ${HOME}/banding-service/)

## Toyota car comparison (up to 3 cars: monthly payment, service total, features)
- [Compare Toyota cars side by side](${HOME}/en/car-compare/) (Bahasa Malaysia: ${HOME}/banding-kereta/)

## Toyota Sales Advisor by area (travel time to the showroom measured on Google Maps)
${AREAS.map(a => `- [Toyota Sales Advisor ${a.name}](${HOME}${areaUrl("en", a.id)}): ${a.km} km, about ${a.min} minutes to the showroom (Bahasa Malaysia: ${HOME}${areaUrl("ms", a.id)})`).join("\n")}

## Toyota price history and change log (updated automatically)
- [Toyota price & rebate change log, newest first](${HOME}${updatesUrl("en")}) (Bahasa Malaysia: ${HOME}${updatesUrl("ms")})
${D.models.map(m => `- [Toyota ${m.name} price & rebate history](${HOME}${historyUrl("en", m.id)}) (Bahasa Malaysia: ${HOME}${historyUrl("ms", m.id)})`).join("\n")}

## Toyota car buying FAQ (loan, deposit, price, promotions)
- [Toyota car buying FAQ](${HOME}/en/faq/) (Bahasa Malaysia: ${HOME}/faq/)

## Toyota loan calculator
- [Toyota car loan calculator, monthly instalment estimate, flat rate vs EIR](${HOME}/en/loan-calculator/) (Bahasa Malaysia: ${HOME}/loan-calculator/)

## Toyota service prices (text tables by kilometre, from Toyota Malaysia Maxcheck)
- [All models, pick your car](${HOME}/maxcheck/) (Bahasa Malaysia: ${HOME}/maxcheck/?lang=bm)
${Object.entries(SERVICE).map(([id, m]) => `- [Toyota ${[m.name.replace(/^Toyota\s+/i, ""), ...(m.also || [])].join(" & ")} service price](${HOME}${serviceUrl("en", id)}) (Bahasa Malaysia: ${HOME}${serviceUrl("ms", id)}), checked ${m.checkedAt}`).join("\n")}

## Toyota models
${lines.join("\n")}
`;
}

function sitemap(D, lastmod) {
  const pair = (ms, en) => [ms, en].map(loc => `  <url><loc>${HOME}${loc}</loc><lastmod>${lastmod}</lastmod>
    <xhtml:link rel="alternate" hreflang="ms" href="${HOME}${ms}"/><xhtml:link rel="alternate" hreflang="en" href="${HOME}${en}"/></url>`).join("\n");
  const rows = [pair("/", "/en/"), pair(urlOf("ms"), urlOf("en")), ...D.models.map(m => pair(urlOf("ms", m.id), urlOf("en", m.id)))];
  rows.splice(1, 0, ...["pricelist", "maxcheck", "brochure"].map(p => `  <url><loc>${HOME}/${p}/</loc><lastmod>${lastmod}</lastmod></url>`));
  rows.push(pair(loanUrl("ms"), loanUrl("en")));
  rows.push(pair(faqUrl("ms"), faqUrl("en")));
  for (const a of AREAS) rows.push(pair(areaUrl("ms", a.id), areaUrl("en", a.id)));
  if (Object.keys(SERVICE).length) rows.push(pair(serviceCostUrl("ms"), serviceCostUrl("en")), pair(compareUrl("ms"), compareUrl("en")));
  if (FEAT) rows.push(pair(carCompareUrl("ms"), carCompareUrl("en")));
  if (HIST) { rows.push(pair(updatesUrl("ms"), updatesUrl("en"))); for (const m of D.models) rows.push(pair(historyUrl("ms", m.id), historyUrl("en", m.id))); }
  if (REBATE) rows.push(pair(rebateUrl("ms"), rebateUrl("en")).replace(/<lastmod>[^<]*/g, "<lastmod>" + REBATE.checkedAt));
  for (const [id, m] of Object.entries(SERVICE)) rows.push(pair(serviceUrl("ms", id), serviceUrl("en", id)).replace(/<lastmod>[^<]*/g, "<lastmod>" + m.checkedAt));
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${rows.join("\n")}
</urlset>
`;
}

export function buildSeo(root, data) {
  let D = data;
  try { SIDES = JSON.parse(readFileSync(path.join(root, "img", "side", "index.json"), "utf8")); } catch { SIDES = {}; }
  // model lama (tiada dalam menu Toyota): gambar dari arkib laman Toyota Malaysia, disimpan menghadap kanan
  try { SIDES_EXTRA = JSON.parse(readFileSync(path.join(root, "img", "side-extra", "index.json"), "utf8")); } catch { SIDES_EXTRA = {}; }
  if (!D) { const c = { window: {} }; vm.runInNewContext(readFileSync(path.join(root, "data.js"), "utf8"), c); D = c.window.TOYOTA; }
  if (!D || !D.models || D.models.length < 8) throw new Error("Data model tak cukup; halaman SEO tidak diubah.");
  // Satu tarikh semakan untuk seluruh laman (Wan, 5 Dis 2026). Semua kerja kemas kini (.github/workflows) jalan pada hari yang sama,
  // jadi tarikh dipapar = tarikh PALING LAMA antara data harga, rebate, senarai harga dan Maxcheck: laman tak pernah mendakwa lebih baharu daripada sebenar.
  const sheetDate = f => { try { const c = { window: {} }; vm.runInNewContext(readFileSync(path.join(root, f), "utf8"), c); return Object.values(c.window)[0]?.checkedAt || ""; } catch { return ""; } };
  let rebateDate = ""; try { rebateDate = JSON.parse(readFileSync(path.join(root, "data", "rebate.json"), "utf8")).checkedAt || ""; } catch { }
  const dateSrc = { harga: D.checkedAt || D.updatedAt, rebate: rebateDate, senaraiHarga: sheetDate("pricelist/data.js"), maxcheck: sheetDate("maxcheck/data.js") };
  const siteDate = Object.values(dateSrc).filter(Boolean).sort()[0];
  console.log("Tarikh semakan:", JSON.stringify(dateSrc), "-> dipapar:", siteDate);
  const when = new Date(siteDate + "T00:00:00Z");
  const fmt = loc => when.toLocaleDateString(loc, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const monthEn = D.rebateMonth || when.toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
  const cssFile = path.join(root, "pages.css");
  const v = existsSync(cssFile) ? [...readFileSync(cssFile, "utf8").replace(/\r/g, "")].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7).toString(36) : "1";
  const ctx = { year: when.getUTCFullYear(), date: { ms: fmt("en-GB"), en: fmt("en-GB") }, month: { ms: TXT.ms.month(monthEn), en: monthEn }, v, siteDate };
  const verOf = f => [...readFileSync(path.join(root, f), "utf8").replace(/\r/g, "")].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7).toString(36);
  { const lcJs = buildLoanCalcJs(readFileSync(path.join(root, "app.js"), "utf8")), lcF = path.join(root, "loan-calc.js"); if (!existsSync(lcF) || readFileSync(lcF, "utf8").replace(/\r\n/g, "\n") !== lcJs) writeFileSync(lcF, lcJs); } // kalkulator penuh /loan-calculator/ dijana daripada app.js
  ctx.cv = verOf("colview.js"); ctx.dv = verOf("data.js"); ctx.lv = verOf("loan-calc.js");
  const srchCss = "search.css?v=" + verOf("search.css"), srchJs = "search.js?v=" + verOf("search.js");
  SEARCH_HEAD = `<link rel="stylesheet" href="/${srchCss}">\n<script src="/${srchJs}" defer></script>\n`;
  const write = (rel, txt) => { const f = path.join(root, rel); mkdirSync(path.dirname(f), { recursive: true }); const old = existsSync(f) ? readFileSync(f, "utf8").replace(/\r\n/g, "\n") : null; if (old !== txt) writeFileSync(f, txt); };

  try { SERVICE = JSON.parse(readFileSync(path.join(root, "data", "service.json"), "utf8")).models || {}; } catch { SERVICE = {}; }
  // Wan 18 Dis 2026: kereta baru enjin 1.5 service setiap 10,000km / 6 bulan, wajib Compulsory 1st (1,000km) sahaja.
  // Buang 5,000km dan selangnya (15,000km, 25,000km ...) untuk varian semasa. null = semua varian; kod lama (kereta lama) kekal ikut jadual Toyota.
  const BARU15 = { vios: ["NGC102"], yaris: ["NSP151"], "vios-grs": ["NSP151"], "vios-hev": null, "yaris-cross": null, "yaris-cross-hev": null, veloz: null,
    // Wan 19 Dis 2026: 1.8 dan 2.0 sama (1,000km, setiap 10,000km, Advance Plus setiap 40,000km): Corolla, Corolla Cross, Innova Zenix.
    "corolla-altis": ["ZRE211"], "corolla-gr-sport": ["ZRE211"], "corolla-cross": ["ZSG10"], "corolla-cross-hev": ["ZVG10"], "corolla-cross-gr-s": ["ZSG10"], innova: ["MAGA10"], "innova-zenix-hev": ["MAGH10"] };
  for (const [id, codes] of Object.entries(BARU15)) {
    if (!SERVICE[id]) continue;
    SERVICE[id].tiada2nd = true;
    for (const v of SERVICE[id].variants) if (v.ok && (!codes || codes.includes(v.code)))
      v.packages = v.packages.map(p => ({ ...p, intervals: p.intervals.filter(([, k]) => k === 1000 || k % 10000 === 0) })).filter(p => p.intervals.length);
  }
  try { FEAT = JSON.parse(readFileSync(path.join(root, "data", "features.json"), "utf8")); } catch { FEAT = null; }
  const MXNOW = {};
  try { const c = { window: {} }; vm.runInNewContext(readFileSync(path.join(root, "maxcheck", "data.js"), "utf8"), c); for (const g of c.window.MAXCHECK.groups) for (const x of g.models) MXNOW[x.id] = x; } catch { }
  try { REBATE = JSON.parse(readFileSync(path.join(root, "data", "rebate.json"), "utf8")); if (!REBATE.tiles?.length) REBATE = null; } catch { REBATE = null; }
  let pages = 0;
  for (const lang of ["ms", "en"]) {
    const dir = TXT[lang].dir;
    write(`${dir}/index.html`, hubPage(lang, D, ctx)); pages++;
    for (const m of D.models) { write(`${dir}/${m.id}/index.html`, modelPage(lang, D, m, ctx)); pages++; }
    // Buang halaman model yang sudah tiada dalam data (hanya folder yang dijana oleh skrip ini)
    const ids = new Set(D.models.map(m => m.id));
    for (const e of readdirSync(path.join(root, dir), { withFileTypes: true })) {
      if (!e.isDirectory() || ids.has(e.name)) continue;
      const sub = path.join(root, dir, e.name), files = readdirSync(sub);
      if (files.length === 1 && files[0] === "index.html" && readFileSync(path.join(sub, "index.html"), "utf8").includes(MARK)) { rmSync(sub, { recursive: true }); console.log("Halaman lama dibuang:", dir + "/" + e.name); }
    }
  }
  for (const [lang, rel] of [["ms", "index.html"], ["en", "en/index.html"]]) {
    const f = path.join(root, rel), a = readFileSync(f, "utf8"), re = /<!-- SEO-HARGA:START[\s\S]*?<!-- SEO-HARGA:END -->/;
    if (!re.test(a)) throw new Error("Penanda SEO-HARGA tiada dalam " + rel);
    const b = a.replace(re, () => homeBlock(lang, D, ctx)).replace(/search\.css\?v=[a-z0-9]+/g, srchCss).replace(/search\.js\?v=[a-z0-9]+/g, srchJs);
    if (b !== a) writeFileSync(f, b);
  }
  for (const [kind, C] of Object.entries(SHEETS)) {
    if (C.remote) { write(C.dir + "/index.html", sheetPage(kind, null, ctx, root)); pages += 1; continue; }
    const file = path.join(root, C.dir, "data.js");
    if (!existsSync(file)) continue;
    const c = { window: {} }; vm.runInNewContext(readFileSync(file, "utf8"), c);
    write(C.dir + "/index.html", sheetPage(kind, c.window[C.global], ctx, root)); pages += 1;
  }
  const svFile = path.join(root, "service.css");
  const svCss = existsSync(svFile) ? [...readFileSync(svFile, "utf8").replace(/\r/g, "")].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7).toString(36) : "1";
  const stampOf = f => existsSync(path.join(root, f)) ? [...readFileSync(path.join(root, f), "utf8").replace(/\r/g, "")].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7).toString(36) : "1";
  // gambar jadual sentiasa ikut maxcheck/data.js semasa (nama fail berubah bila Toyota tukar PDF)
  for (const m of Object.values(SERVICE)) for (const v of m.variants) {
    const now = MXNOW[m.mx]?.pages || [], hit = now.find(p => p.code === v.code && p.label === v.label) || now[v.page - 1] || now[0];
    if (hit) Object.assign(v, { img: "maxcheck/" + hit.img, w: hit.w, h: hit.h });
  }
  // data alat banding kos service (dibaca oleh service-compare.js di /service/)
  if (Object.keys(SERVICE).length) write("service-compare-data.js", serviceCompareData(SERVICE));
  // data alat banding kereta (dibaca oleh car-compare.js): harga, gambar sisi, jumlah service dan ciri Toyota
  if (FEAT) write("car-compare-data.js", carCompareData(root, D, SERVICE, FEAT));
  // "Vios" <-> "Vios HEV" <-> "Vios GR Sport": satu keluarga
  const family = n => n.toUpperCase().replace(/\b(HEV|BEV|HYBRID|GR[- ]?SPORT|GR[- ]?S|ALL[- ]NEW)\b/g, " ").replace(/[^A-Z0-9]+/g, " ").trim();
  for (const lang of ["ms", "en"]) {
    const T = TXT[lang], fmtDate = () => ctx.date.en; // satu tarikh untuk semua halaman (siteDate), bukan tarikh model
    const common = { shell, esc, crumbs, waMsg: T.waGeneral, home: T.home, navHome: T.navHome, css: stampOf("service.css"), fmtDate,
      assets: { mxCss: stampOf("maxcheck.css"), ui: stampOf("maxcheck-ui.js"), data: stampOf("maxcheck/data.js") } };
    for (const [id, m] of Object.entries(SERVICE)) {
      write(serviceUrl(lang, id).slice(1) + "index.html", servicePage(lang, id, m, ctx, {
        ...common, effective: s => T.month(s), stale: !!(MXNOW[m.mx] && MXNOW[m.mx].sha !== m.sha),
        related: Object.entries(SERVICE).filter(([k, o]) => k !== id && family(o.name) === family(m.name)).map(([k, o]) => [o.name, serviceUrl(lang, k)])
      })); pages++;
    }
    const svc = Object.entries(SERVICE);
    if (!svc.length) continue;
    // /service/ kini hab kos service (Compulsory 1st & 2nd Service semua model); dulu dialihkan ke /maxcheck/ (Wan 5 Dis 2026)
    write(`${lang === "ms" ? "service" : "en/service"}/index.html`, serviceCostPage(lang, SERVICE, ctx, {
      shell, esc, crumbs, home: T.home, navHome: T.navHome, css: stampOf("rebate.css"), serviceUrl: id => serviceUrl(lang, id), sheetUrl: serviceHubUrl(lang),
      listUrl: urlOf(lang), loanUrl: loanUrl(lang), fmtDate: () => ctx.date.en
    })); pages++;
    // buang halaman model yang sudah tiada (hanya folder yang dijana skrip ini)
    const base = path.join(root, lang === "ms" ? "service" : "en/service");
    for (const e of readdirSync(base, { withFileTypes: true })) {
      if (!e.isDirectory() || SERVICE[e.name]) continue;
      const sub = path.join(base, e.name), files = readdirSync(sub);
      if (files.length === 1 && files[0] === "index.html" && readFileSync(path.join(sub, "index.html"), "utf8").includes(MARK)) { rmSync(sub, { recursive: true }); console.log("Halaman service lama dibuang:", e.name); }
    }
  }
  if (REBATE) for (const lang of ["ms", "en"]) {
    const T = TXT[lang], f = path.join(root, "rebate.css");
    write(rebateUrl(lang).slice(1) + "index.html", rebatePage(lang, REBATE, D, ctx, {
      shell, esc, waBtn, crumbs, home: T.home, navHome: T.navHome, month: s => T.month(s), priceUrl: id => urlOf(lang, id), listUrl: urlOf(lang), loanUrl: loanUrl(lang),
      css: [...readFileSync(f, "utf8").replace(/\r/g, "")].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7).toString(36),
      fmtDate: () => ctx.date.en // satu tarikh untuk semua halaman (siteDate)
    })); pages++;
  }
  for (const lang of ["ms", "en"]) {
    const T = TXT[lang];
    write(loanUrl(lang).slice(1) + "index.html", loanPage(lang, D, ctx, {
      shell, esc, waBtn, crumbs, home: T.home, navHome: T.navHome, listUrl: urlOf(lang), rebateUrl: REBATE ? rebateUrl(lang) : "", svcUrl: "/maxcheck/" + (lang === "ms" ? "?lang=bm" : ""),
      css: stampOf("loan.css"), fmtDate: () => ctx.date.en
    })); pages++;
  }
  for (const lang of ["ms", "en"]) {
    const T = TXT[lang];
    write(faqUrl(lang).slice(1) + "index.html", faqPage(lang, D, ctx, {
      shell, esc, waBtn, crumbs, home: T.home, navHome: T.navHome, css: stampOf("rebate.css"), listUrl: urlOf(lang), loanUrl: loanUrl(lang), rebateUrl: REBATE ? rebateUrl(lang) : "", svcUrl: compareUrl(lang), month: ctx.month[lang], fmtDate: () => ctx.date.en
    })); pages++;
  }
  if (Object.keys(SERVICE).length) for (const lang of ["ms", "en"]) {
    const T = TXT[lang];
    write(compareUrl(lang).slice(1) + "index.html", comparePage(lang, ctx, {
      shell, esc, crumbs, home: T.home, navHome: T.navHome, css: stampOf("rebate.css"), hubUrl: serviceCostUrl(lang), listUrl: urlOf(lang), loanUrl: loanUrl(lang), fmtDate: () => ctx.date.en,
      cd: stampOf("service-compare-data.js"), cj: stampOf("service-compare.js"), cc: stampOf("service-compare.css")
    })); pages++;
  }
  if (FEAT) for (const lang of ["ms", "en"]) {
    const T = TXT[lang];
    write(carCompareUrl(lang).slice(1) + "index.html", carComparePage(lang, ctx, {
      shell, esc, crumbs, home: T.home, navHome: T.navHome, css: stampOf("rebate.css"), listUrl: urlOf(lang), loanUrl: loanUrl(lang), svcUrl: compareUrl(lang), fmtDate: () => ctx.date.en,
      cd: stampOf("car-compare-data.js"), cj: stampOf("car-compare.js"), cc: stampOf("car-compare.css"), sc: stampOf("service-compare.css")
    })); pages++;
  }
  for (const lang of ["ms", "en"]) for (const a of AREAS) {
    const T = TXT[lang];
    write(areaUrl(lang, a.id).slice(1) + "index.html", areaPage(lang, a, ctx, {
      shell, esc, waBtn, crumbs, home: T.home, navHome: T.navHome, css: stampOf("loan.css"), listUrl: urlOf(lang), loanUrl: loanUrl(lang), rebateUrl: REBATE ? rebateUrl(lang) : "", svcUrl: serviceCostUrl(lang), fmtDate: () => ctx.date.en
    })); pages++;
  }
  // Sejarah harga & rebate + kemas kini (Wan 7 Dec 2026): semua auto daripada data.js
  HIST = recordHistory(root, D);
  { const ev = historyEvents(HIST);
    for (const lang of ["ms", "en"]) {
      const T = TXT[lang], hh = { shell, esc, waBtn, crumbs, home: T.home, navHome: T.navHome, css: stampOf("rebate.css"), priceUrl: id => urlOf(lang, id) };
      for (const m of D.models) { write(historyUrl(lang, m.id).slice(1) + "index.html", historyPage(lang, D, m, HIST, ev, ctx, hh)); pages++; }
      write(updatesUrl(lang).slice(1) + "index.html", updatesPage(lang, D, HIST, ev, ctx, hh)); pages++;
    } }
  const found = buildSearch(root, { models: D.models }); // selepas semua halaman siap ditulis
  const fitted = fitMeta(root);   // tajuk <=60 dan meta <=160 aksara (dipotong Google jika lebih)
  write("llms.txt", llmsTxt(D, ctx));
  write("sitemap.xml", sitemap(D, D.updatedAt || D.checkedAt));
  console.log(`SEO: ${pages} halaman harga, tajuk/meta dimuatkan ${fitted}, senarai harga halaman utama, llms.txt, sitemap.xml, indeks carian ${found} entri`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) buildSeo(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."));
