// Halaman /loan-calculator/ (BM) dan /en/loan-calculator/ (EN): loan calculator Toyota berdiri sendiri + penerangan kadar flat, EIR, deposit dan rebate.
// Rumus sama dengan kalkulator laman utama (app.js). Dipanggil oleh scripts/seo.mjs.
export const loanUrl = lang => `${lang === "ms" ? "" : "/en"}/loan-calculator/`;

const S = {
  ms: {
    crumb: "Loan Calculator",
    title: "Loan Calculator Toyota Malaysia: Kira Ansuran Bulanan | Wan Jasni",
    desc: date => `Loan calculator Toyota untuk Semenanjung Malaysia: pilih model dan varian, laraskan deposit, tempoh sehingga 9 tahun dan kadar faedah, terus nampak anggaran ansuran sebulan. Harga semakan ${date}.`,
    eye: "Semenanjung Malaysia", upd: d => `Dikemas kini: ${d}`,
    h1: "Loan Calculator Toyota Malaysia",
    lead: "Kira anggaran ansuran bulanan kereta Toyota awak dalam beberapa saat. Pilih model dan varian, ubah deposit, tempoh loan dan kadar faedah, terus nampak bayaran sebulan. Harga OTR ikut senarai harga Toyota Malaysia.",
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
    desc: date => `Toyota car loan calculator for Peninsular Malaysia: pick a model and variant, adjust the deposit, loan period up to 9 years and the flat rate, and see your estimated monthly instalment. Prices checked ${date}.`,
    eye: "Peninsular Malaysia", upd: d => `Updated: ${d}`,
    h1: "Toyota Car Loan Calculator Malaysia",
    lead: "Work out the estimated monthly instalment for your Toyota in seconds. Pick a model and variant, change the deposit, loan period and flat rate, and see the monthly payment. OTR prices follow the Toyota Malaysia price list.",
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
  const wa = esc(`https://wa.me/60163313607?text=${encodeURIComponent(T.waMsg)}`);
  const WAICO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2s.2-1.1.1-1.2-.2-.2-.5-.3Z"/></svg>';
  const body = `<nav class="p-crumb" aria-label="Breadcrumb"><a href="${home}">${navHome}</a> › <span>${T.crumb}</span></nav>
<section class="p-hero">
  <p class="p-eye">${T.eye}</p>
  <h1>${T.h1}</h1>
  <p class="p-upd-under"><span class="p-upd">${T.upd(date)}</span></p>
  <p class="p-lead">${T.lead}</p>
</section>
<section id="calc" aria-label="${T.h1}">
  <div class="lc-grid">
    <div class="lc-in">
      <span class="lc-lbl">${T.cModel}</span><div class="lc-chips" id="lcModels"></div>
      <span class="lc-lbl">${T.cGrade}</span><div class="lc-chips" id="lcGrades"></div>
      <label class="lc-tog"><input type="checkbox" id="lcReb" checked><span id="lcRebLbl"></span></label>
      <div class="lc-row"><label for="lcDep">${T.dep}</label><output id="lcDepOut"></output></div>
      <input type="range" id="lcDep" min="0" max="90" step="1" value="10">
      <div class="lc-row"><label for="lcYears">${T.yrs}</label><output id="lcYearsOut"></output></div>
      <input type="range" id="lcYears" min="1" max="9" step="1" value="9">
      <div class="lc-row"><label for="lcRate">${T.rate}</label><output id="lcRateOut"></output></div>
      <input type="range" id="lcRate" min="1.5" max="4.5" step="0.01" value="2.3">
      <p class="lc-eir" id="lcEir"></p>
    </div>
    <div class="lc-out">
      <p class="lc-kick">${T.kick}</p>
      <p class="lc-big"><small>RM</small><span id="lcMonthly">0</span><small>${T.perMonth}</small></p>
      <dl>
        <div><dt>${T.rPrice}</dt><dd id="lcPrice"></dd></div>
        <div id="lcRebRow"><dt>Rebate</dt><dd id="lcRebAmt"></dd></div>
        <div><dt>${T.rNet}</dt><dd id="lcNet"></dd></div>
        <div><dt>${T.rDep}</dt><dd id="lcDepAmt"></dd></div>
        <div><dt>${T.rLoan}</dt><dd id="lcLoan"></dd></div>
        <div><dt>${T.rInt}</dt><dd id="lcInt"></dd></div>
        <div><dt>${T.rTotal}</dt><dd id="lcTotal"></dd></div>
      </dl>
      <a class="p-btn p-wa" id="lcSend" href="${wa}" target="_blank" rel="noopener">${WAICO}<span>${T.send}</span></a>
      <a class="p-btn p-ghost" id="lcFull" href="${home}#kalkulator">${T.full}</a>
      <p class="lc-fine">${T.fine}</p>
    </div>
  </div>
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
