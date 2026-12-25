// Halaman /loan-calculator/ (BM) dan /en/loan-calculator/ (EN): loan calculator Toyota berdiri sendiri + penerangan kadar flat, EIR, deposit dan rebate.
// Rumus sama dengan kalkulator laman utama (app.js). Dipanggil oleh scripts/seo.mjs.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
const SITE = join(dirname(fileURLToPath(import.meta.url)), "..");

// Markup kalkulator penuh diambil terus daripada laman utama (index.html / en/index.html) supaya sentiasa sama.
function mainCalcHtml(lang) {
  const src = readFileSync(join(SITE, lang === "ms" ? "index.html" : "en/index.html"), "utf8");
  const a = src.indexOf('<div class="calc">'), b = src.indexOf("</section>", a);
  if (a < 0 || b < 0) throw new Error("loan-page: kalkulator laman utama tidak dijumpai");
  const h = src.slice(a, b).replace(/\s*<\/div>\s*$/, ""); // buang penutup .wrap
  const o = (h.match(/<div[\s>]/g) || []).length, c = (h.match(/<\/div>/g) || []).length;
  if (o !== c) throw new Error(`loan-page: div tidak seimbang (${o}/${c})`);
  let out = h.replace('class="btn btn-wa wide"', 'class="p-btn p-wa wide"');
  // Gambar kereta yang berubah ikut warna: anak ketiga .mv (lajur kiri, bawah Warna); dipaparkan pada desktop sahaja (loan.css)
  const s = out.indexOf('<div class="mv">');
  if (s < 0) throw new Error("loan-page: .mv tidak dijumpai");
  let d = 0, k = s;
  for (const t of out.slice(s).matchAll(/<div[\s>]|<\/div>/g)) { d += t[0] === "</div>" ? -1 : 1; if (d === 0) { k = s + t.index; break; } }
  const fig = '<figure class="lc-car"><img id="cCar" alt="" width="640" height="360" decoding="async"><figcaption id="cCarCap"></figcaption></figure>';
  return out.slice(0, k) + fig + out.slice(k);
}

// loan-calc.js dijana daripada app.js (bahagian kalkulator sahaja) supaya rumus sentiasa sama dengan laman utama.
export function buildLoanCalcJs(appJs) {
  const cut = (from, to) => {
    const i = appJs.indexOf(from), j = appJs.indexOf(to, i);
    if (i < 0 || j < 0) throw new Error("loan-page: penanda app.js tidak dijumpai: " + from);
    return appJs.slice(i, j);
  };
  const head = cut("const D = window.TOYOTA", "// data-wa: mesej lalai");
  const fill = appJs.match(/^ *const fill = r => .*$/m);
  if (!fill) throw new Error("loan-page: fungsi fill tidak dijumpai");
  const calc = cut("/* ---------- KALKULATOR ---------- */", "/* ---------- PAUTAN DALAM");
  const tintJs = cut("/* ---------- Warnakan gambar", "/* ---------- MODEL ----------"); // lum, lightestImg, tint
  return `/* DIJANA oleh scripts/seo.mjs daripada app.js (kalkulator penuh laman utama). Jangan sunting tangan. */
(() => {
  ${head.trim()}
  ${fill[0].trim()}
  document.querySelectorAll("[data-wa]").forEach(a => a.href = wa(a.dataset.wa));
  ${tintJs.trim()}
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
  ${calc.trim()}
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
`;
}

export const loanUrl = lang => `${lang === "ms" ? "" : "/en"}/loan-calculator/`;

const S = {
  ms: {
    crumb: "Loan Calculator",
    title: "Loan Calculator Toyota Malaysia: Kira Ansuran Bulanan | Wan Jasni",
    desc: date => `Loan calculator Toyota untuk Semenanjung Malaysia: pilih model, varian dan warna, laraskan booking, deposit, tempoh sehingga 9 tahun, kadar faedah dan NCD, terus nampak anggaran ansuran sebulan serta anggaran insurans. Harga semakan ${date}.`,
    eye: "Semenanjung Malaysia", upd: d => `Dikemas kini: ${d}`,
    h1: "Loan Calculator Toyota Malaysia",
    lead: "Kira anggaran ansuran bulanan kereta Toyota awak dalam beberapa saat. Pilih model, varian dan warna, ubah booking, deposit, tempoh loan, kadar faedah dan NCD, terus nampak bayaran sebulan dan anggaran insurans. Harga OTR ikut senarai harga Toyota Malaysia.",
    cModel: "Model", cGrade: "Varian", dep: "Deposit", yrs: "Berapa tahun loan", rate: "Kadar faedah (flat) setahun",
    kick: "Anggaran bayaran sebulan", perMonth: "/bulan",
    rPrice: "Harga OTR (tanpa rebate)", rNet: "Harga selepas rebate", rDep: "Deposit", rLoan: "Jumlah loan", rInt: "Jumlah faedah", rTotal: "Jumlah semua bayaran",
    send: "Hantar kepada Wan Jasni", full: "Kalkulator penuh (insurans, warna, booking, NCD)",
    fine: "Anggaran sahaja. Keputusan, kadar dan kelayakan ikut bank. Harga warna premium dan insurans tak dimasukkan di sini; guna loan calculator penuh di laman utama untuk anggaran itu.",
    howH: "Macam mana ansuran loan Toyota dikira",
    howP: "Kebanyakan bank guna kadar flat untuk kereta baharu. Kiraannya mudah:",
    steps: ["Jumlah loan = harga kereta selepas rebate, tolak deposit.", "Jumlah faedah = jumlah loan × kadar flat × bilangan tahun.", "Ansuran sebulan = (jumlah loan + jumlah faedah) ÷ (bilangan tahun × 12)."],
    eg: "Contoh: kereta RM100,000, deposit 10% (RM10,000), jumlah loan <b>RM90,000</b>. Dengan kadar flat <b>2.30%</b> selama <b>9 tahun</b>, faedah ialah RM90,000 × 2.30% × 9 = <b>RM18,630</b>. Jumlah bayaran <b>RM108,630</b>, bahagi 108 bulan, ansuran lebih kurang <b>RM1,006</b> sebulan.",
    eirH: "Kadar flat dan EIR: apa bezanya",
    eirP: "Kadar flat dikira atas jumlah loan asal sepanjang tempoh, walaupun baki loan makin turun setiap bulan. Sebab itu kadar sebenar yang awak tanggung lebih tinggi daripada angka flat. Kadar itu dipanggil EIR (kadar faedah efektif) dan ia kadar yang sesuai untuk bandingkan tawaran antara bank. Contohnya, kadar flat 2.30% selama 9 tahun bersamaan EIR lebih kurang 4.29% setahun, ikut panduan Bank Negara Malaysia. Loan calculator di atas papar EIR setiap kali awak ubah kadar atau tempoh.",
    tipsH: "Apa yang mengubah ansuran awak",
    tips: [["Deposit", "Deposit lebih besar bermakna loan lebih kecil, jadi faedah dan ansuran pun turun."], ["Tempoh loan", "Tempoh lebih panjang buat ansuran sebulan lebih rendah, tetapi jumlah faedah lebih tinggi. Tempoh paling lama ialah 9 tahun."], ["Kadar faedah", "Setiap perbezaan 0.1% dalam kadar flat mengubah ansuran dan jumlah faedah. Kadar akhir ditentukan oleh bank."], ["Rebate", "Rebate promosi ditolak daripada harga OTR sebelum loan dikira. Guna togol rebate untuk lihat beza."]],
    faqH: "Soalan Lazim Loan Calculator Toyota",
    faq: date => [
      ["Berapa ansuran bulanan kereta Toyota?", "Ikut model, varian, deposit, tempoh dan kadar faedah. Pilih kereta awak dalam loan calculator di atas dan ansuran terus dikira. Contohnya, kereta RM100,000 dengan deposit 10%, kadar flat 2.30% selama 9 tahun ialah lebih kurang RM1,006 sebulan."],
      ["Tempoh loan paling lama berapa tahun?", "Loan calculator ini sokong sehingga 9 tahun, iaitu tempoh paling lama untuk sewa beli kereta baharu di Malaysia."],
      ["Harga dalam loan calculator ni dah tolak rebate ke?", `Harga OTR dipapar tanpa rebate, untuk Semenanjung Malaysia, sudah termasuk SST dan belum termasuk insurans (semakan ${date}). Awak boleh pilih sama ada nak tolak rebate bulan ini sebelum kira loan.`],
      ["Anggaran ni sama dengan tawaran bank ke?", "Tidak semestinya. Ini anggaran sahaja dan bukan tawaran pinjaman. Kadar, kelayakan dan jumlah akhir ditentukan oleh bank selepas semakan permohonan."],
      ["Adakah insurans dan warna premium dikira sekali?", "Ya. Pilih warna untuk nampak tambahan harga warna premium, dan loan calculator ini beri anggaran insurans tahun pertama (ikut NCD awak). Awak boleh pilih masukkan insurans dalam loan atau bayar berasingan."],
      ["Macam mana nak semak loan saya dengan bank?", "Tekan butang hantar kepada Wan Jasni, nanti butiran pilihan awak terus masuk WhatsApp. Wan Jasni boleh tolong semak dengan bank."]
    ],
    links: "Lihat juga", lPrice: "Senarai Harga Toyota Semua Model", lReb: "Rebate Toyota Bulan Ini", lSvc: "Harga Service Toyota",
    waMsg: "Salam Wan Jasni, saya nak tanya pasal loan Toyota.",
    foot: date => `*Anggaran sahaja, bukan tawaran pinjaman. Kadar, kelayakan dan jumlah akhir ikut bank. Harga berdasarkan untuk Semenanjung Malaysia sahaja. Harga on-the-road (Individual Private) dah masuk SST, belum masuk insurans dan belum tolak rebate. Harga ikut laman Toyota Malaysia (semakan ${date}). Rebate dan terma tertakluk pada terma dan syarat, dan boleh berubah bila-bila masa. Ini laman peribadi Wan Jasni, bukan laman rasmi UMW Toyota Motor.`,
    link: "Loan Calculator Toyota"
  },
  en: {
    crumb: "Loan Calculator",
    title: "Toyota Car Loan Calculator Malaysia: Monthly Instalment | Wan Jasni",
    desc: date => `Toyota car loan calculator for Peninsular Malaysia: pick a model, variant and colour, adjust the booking, deposit, loan period up to 9 years, flat rate and NCD, and see your estimated monthly instalment and insurance estimate. Prices checked ${date}.`,
    eye: "Peninsular Malaysia", upd: d => `Updated: ${d}`,
    h1: "Toyota Car Loan Calculator Malaysia",
    lead: "Work out the estimated monthly instalment for your Toyota in seconds. Pick a model, variant and colour, change the booking, deposit, loan period, flat rate and NCD, and see the monthly payment and insurance estimate. OTR prices follow the Toyota Malaysia price list.",
    cModel: "Model", cGrade: "Variant", dep: "Deposit", yrs: "Loan period", rate: "Flat interest rate per year",
    kick: "Estimated monthly payment", perMonth: "/month",
    rPrice: "OTR price (before rebate)", rNet: "Price after rebate", rDep: "Deposit", rLoan: "Loan amount", rInt: "Total interest", rTotal: "Total payments",
    send: "Send to Wan Jasni", full: "Full calculator (insurance, colour, booking, NCD)",
    fine: "Estimate only. Approval, rates and eligibility are decided by the bank. Premium colour prices and insurance are not included here; use the full loan calculator on the home page for those.",
    howH: "How a Toyota car loan instalment is calculated",
    howP: "Most banks use a flat rate for new cars. The maths is simple:",
    steps: ["Loan amount = car price after rebate, minus the deposit.", "Total interest = loan amount × flat rate × number of years.", "Monthly instalment = (loan amount + total interest) ÷ (years × 12)."],
    eg: "Example: a RM100,000 car with a 10% deposit (RM10,000) gives a loan of <b>RM90,000</b>. At a <b>2.30%</b> flat rate for <b>9 years</b>, the interest is RM90,000 × 2.30% × 9 = <b>RM18,630</b>. Total payments are <b>RM108,630</b>, divided by 108 months, so the instalment is about <b>RM1,006</b> a month.",
    eirH: "Flat rate vs EIR: what is the difference",
    eirP: "A flat rate is charged on the original loan amount for the whole period, even though the balance drops every month. That is why the rate you really pay is higher than the flat figure. It is called the EIR (effective interest rate) and it is the fair way to compare offers between banks. For example, a 2.30% flat rate over 9 years equals an EIR of about 4.29% a year, following Bank Negara Malaysia guidance. The loan calculator above shows the EIR every time you change the rate or the period.",
    tipsH: "What changes your instalment",
    tips: [["Deposit", "A bigger deposit means a smaller loan, so interest and the instalment both go down."], ["Loan period", "A longer period lowers the monthly instalment but raises total interest. The longest period is 9 years."], ["Interest rate", "Every 0.1% difference in the flat rate changes the instalment and total interest. The final rate is set by the bank."], ["Rebate", "Promotion rebates are deducted from the OTR price before the loan is calculated. Use the rebate toggle to see the difference."]],
    faqH: "Toyota Car Loan Calculator FAQ",
    faq: date => [
      ["How much is the monthly instalment for a Toyota?", "It depends on the model, variant, deposit, period and interest rate. Pick your car in the loan calculator above and the instalment is worked out straight away. For example, a RM100,000 car with a 10% deposit and a 2.30% flat rate over 9 years is about RM1,006 a month."],
      ["What is the longest loan period?", "This loan calculator supports up to 9 years, the longest hire purchase period for a new car in Malaysia."],
      ["Does the price in this calculator already deduct the rebate?", `OTR prices are shown before rebate, for Peninsular Malaysia, including SST and excluding insurance (checked ${date}). You can choose whether to deduct this month's rebate before the loan is calculated.`],
      ["Is this estimate the same as a bank offer?", "Not necessarily. It is an estimate only and not a loan offer. The rate, eligibility and final amount are decided by the bank after it reviews the application."],
      ["Are insurance and premium colours included?", "Yes. Pick a colour to see any premium colour surcharge, and the loan calculator gives a first-year insurance estimate based on your NCD. You can choose to include the insurance in the loan or pay it separately."],
      ["How do I get my loan checked with a bank?", "Tap the send button to Wan Jasni and your selection goes straight into WhatsApp. Wan Jasni can help check it with the bank."]
    ],
    links: "See also", lPrice: "Full Toyota Price List", lReb: "Toyota Rebates This Month", lSvc: "Toyota Service Prices",
    waMsg: "Hi Wan Jasni, I would like to ask about a Toyota loan.",
    foot: date => `*Estimate only, not a loan offer. Rates, eligibility and the final amount are decided by the bank. Prices apply to Peninsular Malaysia only. OTR prices (Individual Private) include SST, without insurance and without rebate, based on the Toyota Malaysia website (checked ${date}). Rebates and terms are subject to terms and conditions and may change at any time. This site is run personally by a sales advisor and is not an official UMW Toyota Motor website.`,
    link: "Toyota Car Loan Calculator"
  }
};

export const loanText = lang => S[lang].link;

export function loanPage(lang, D, ctx, h) {
  const { shell, esc, waBtn, crumbs, home, navHome, css, priceUrl, listUrl, rebateUrl, svcUrl, fmtDate } = h;
  const T = S[lang], date = fmtDate(), faq = T.faq(date);
  const body = `<nav class="p-crumb" aria-label="Breadcrumb"><a href="${home}">${navHome}</a> › <span>${T.crumb}</span></nav>
<section class="p-hero lc-hero">
  <h1>${T.h1}</h1>
  <p class="p-upd-under"><span class="p-upd">${T.upd(date)}</span></p>
</section>
<section id="calc" aria-label="${T.h1}">
  ${mainCalcHtml(lang)}
</section>
<section class="lc-intro">
  <p class="p-eye">${T.eye}</p>
  <p class="p-lead">${T.lead}</p>
</section>
<section>
  <h2>${T.howH}</h2>
  <p>${T.howP}</p>
  <ol class="lc-steps">${T.steps.map(s => `<li>${s}</li>`).join("")}</ol>
  <p class="lc-eg">${T.eg}</p>
</section>
<section>
  <h2>${T.eirH}</h2>
  <p>${T.eirP}</p>
</section>
<section>
  <h2>${T.tipsH}</h2>
  <div class="p-table"><table><tbody>${T.tips.map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join("")}</tbody></table></div>
</section>
<section>
  <h2>${T.faqH}</h2>
  ${faq.map(([q, a], i) => `<details${i === 0 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("\n  ")}
  <h2>${T.links}</h2>
  <div class="p-actions"><a class="p-btn p-ghost" href="${listUrl}">${T.lPrice}</a>${rebateUrl ? `<a class="p-btn p-ghost" href="${rebateUrl}">${T.lReb}</a>` : ""}${svcUrl ? `<a class="p-btn p-ghost" href="${svcUrl}">${T.lSvc}</a>` : ""}</div>
</section>`;
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  const appLd = { "@context": "https://schema.org", "@type": "WebApplication", name: T.h1, applicationCategory: "FinanceApplication", operatingSystem: "Any", inLanguage: lang, offers: { "@type": "Offer", price: "0", priceCurrency: "MYR" }, url: "https://wanjasni.my" + loanUrl(lang), provider: { "@type": "Person", name: "Wan Jasni" } };
  const scripts = `<script src="/data.js?v=${ctx.dv}"></script>\n<script src="/loan-calc.js?v=${ctx.lv}"></script>\n`;
  return shell(lang, {
    title: T.title, desc: T.desc(date), body, scripts, bodyClass: "lc-page", cur: "pl", foot: T.foot(date),
    paths: { ms: loanUrl("ms"), en: loanUrl("en") }, head: `<link rel="stylesheet" href="/loan.css?v=${css}">\n`,
    jsonld: [crumbs([[navHome, home], [T.crumb, loanUrl(lang)]]), faqLd, appLd], date, waMsg: T.waMsg, v: ctx.v
  });
}
