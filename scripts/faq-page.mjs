// Halaman /faq/ (BM) dan /en/faq/ (EN): 10 soalan utama yang menghalang pelanggan membeli (Wan 5 Dis 2026).
// Jawapan hanya guna fakta laman (harga OTR, rebate, kiraan loan) dan penerangan umum. Angka rasmi yang hanya Wan tahu (gaji minimum, deposit minimum,
// yuran booking, tempoh tunggu) SENGAJA tak ditulis; jawapan merujuk bank dan WhatsApp Wan. Dipanggil oleh scripts/seo.mjs.
export const faqUrl = lang => `${lang === "ms" ? "" : "/en"}/faq/`;

const rm = n => "RM" + Math.round(n).toLocaleString("en-MY");

// ansuran anggaran Vios varian pertama: deposit 10%, 9 tahun, 2.30% flat (nilai lalai kalkulator laman)
function viosEstimate(D, dep, years, rate) {
  const m = D.models.find(x => x.id === "vios"); if (!m) return null;
  const g = m.grades[0], net = g.price - (g.rebate || 0), loan = net * (1 - dep / 100), monthly = loan * (1 + rate / 100 * years) / (years * 12);
  return { name: g.name, price: g.price, reb: g.rebate || 0, monthly };
}

const S = {
  ms: {
    crumb: "Soalan Lazim",
    title: "Soalan Lazim Beli Kereta Toyota: Loan, Deposit, Harga & Promosi | Wan Jasni",
    desc: date => `Jawapan untuk soalan paling biasa sebelum beli kereta Toyota: gaji, kerja sendiri, CCRIS/CTOS, deposit, kelulusan loan, harga OTR, rebate dan ansuran bulanan. Semakan ${date}.`,
    eye: "Beli Kereta Toyota", upd: d => `Dikemas kini: ${d}`,
    h1: "Soalan Lazim Beli Kereta Toyota",
    lead: "Jawapan untuk 10 soalan yang paling kerap menghalang orang daripada beli kereta, terutama pasal loan. Kalau kes awak lain sikit, WhatsApp Wan Jasni dan dia semak bersama awak.",
    noteH: "Nota Penting", note: "Kelulusan loan, kadar dan deposit ditentukan oleh bank untuk setiap kes. Jawapan di sini penerangan umum, bukan janji kelulusan dan bukan tawaran pinjaman.",
    gLoan: "Loan & Pembiayaan", gPrice: "Harga & Promosi",
    faq: (v, date, mo) => [
      ["loan", "Berapa gaji minimum untuk beli kereta Toyota?", "Tak ada satu angka tetap. Bank tengok pendapatan awak berbanding komitmen bulanan sedia ada (rumah, kad kredit, pinjaman lain) dan ansuran kereta yang awak nak. Cara paling mudah, guna loan calculator untuk tahu anggaran ansuran model yang awak nak, kemudian WhatsApp Wan Jasni untuk semak sama ada ia sesuai dengan pendapatan awak."],
      ["loan", "Boleh apply loan kalau kerja sendiri, freelancer atau peniaga?", "Boleh cuba. Bank biasanya minta dokumen pendapatan yang berbeza daripada pekerja bergaji, contohnya penyata bank dan dokumen perniagaan, dan setiap bank ada syarat sendiri. Keputusan akhir di tangan bank. WhatsApp Wan Jasni untuk tahu dokumen yang biasa diminta."],
      ["loan", "Kalau CCRIS atau CTOS tak cantik, masih boleh apply loan?", "Bank menyemak rekod kredit awak sebelum lulus loan, jadi rekod yang kurang baik boleh menjejaskan keputusan. Ia tak bermaksud mustahil, tetapi tiada sesiapa boleh janji kelulusan. Bagitahu Wan Jasni keadaan awak dengan jujur supaya dia boleh cadangkan langkah seterusnya."],
      ["loan", "Berapa deposit minimum untuk beli Toyota?", `Deposit ditentukan oleh bank mengikut profil awak dan model kereta. Dalam loan calculator di laman ini, awak boleh cuba deposit dari 0% hingga 90% dan lihat ansuran berubah. Booking yang awak bayar ialah sebahagian daripada deposit. Untuk angka tepat kes awak, WhatsApp Wan Jasni.`],
      ["loan", "Berapa lama proses kelulusan loan?", "Tempoh berbeza ikut bank, kelengkapan dokumen dan kes awak. WhatsApp Wan Jasni untuk tanya berapa lama prosesnya dan anggaran masa dapat kereta. Dokumen yang lengkap dari awal biasanya membantu proses berjalan lebih lancar."],
      ["loan", "Kalau loan kena reject, boleh cuba bank lain?", "Boleh. Setiap bank ada penilaian dan syarat sendiri, jadi keputusan satu bank tak semestinya sama dengan bank lain. Wan Jasni boleh tolong semak pilihan dengan bank. Tiada janji kelulusan."],
      ["loan", "Boleh gabungkan pendapatan suami dan isteri?", "Selalunya bank membenarkan pemohon bersama (joint applicant), dan pendapatan dua-dua pihak dipertimbangkan. Syarat dan keputusan ikut bank, jadi sahkan dengan Wan Jasni sebelum memohon."],
      ["price", "Harga atas jalan (OTR) termasuk insurans ke?", "Belum. Harga OTR di laman ini untuk Semenanjung Malaysia, sudah termasuk SST tetapi belum termasuk insurans dan belum tolak rebate. Insurans anggaran boleh dilihat dalam loan calculator penuh di laman utama."],
      ["price", `Ada promosi atau rebate Toyota bulan ini?`, `Ada, ikut laman Toyota Malaysia. Halaman rebate di laman ini senaraikan promosi ${mo} untuk setiap model, tertakluk pada terma dan syarat. Jumlah sebenar ikut model dan varian.`],
      ["price", "Berapa anggaran bayaran bulanan Toyota Vios?", v ? `Sebagai contoh, ${v.name} dengan harga OTR ${rm(v.price)}${v.reb ? ` dan rebate ${rm(v.reb)}` : ""}, deposit 10%, tempoh 9 tahun dan kadar flat 2.30% ialah lebih kurang ${rm(v.monthly)} sebulan (semakan ${date}). Ini anggaran sahaja; ubah deposit, tempoh dan kadar dalam loan calculator untuk kes awak.` : "Guna loan calculator untuk anggaran ansuran Vios mengikut deposit, tempoh dan kadar faedah awak."]
    ],
    ansLinks: { loan: "Loan Calculator Toyota", rebate: "Rebate Toyota Bulan Ini", price: "Senarai Harga Toyota Semua Model" },
    waMsg: "Salam Wan Jasni, saya ada soalan pasal beli kereta Toyota.", wa: "Tanya Wan Jasni",
    moreH: "Belum Jumpa Jawapan?", more: "WhatsApp Wan Jasni dengan soalan awak, dan dia jawab mengikut kes awak.",
    foot: date => `*Penerangan umum, bukan tawaran pinjaman dan bukan janji kelulusan. Kadar, deposit, kelayakan dan jumlah akhir ditentukan oleh bank. Harga berdasarkan untuk Semenanjung Malaysia sahaja. Harga on-the-road (Individual Private) dah masuk SST, belum masuk insurans dan belum tolak rebate (semakan ${date}). Rebate dan promosi tertakluk pada terma dan syarat, dan boleh berubah bila-bila masa. Ini laman peribadi Wan Jasni, bukan laman rasmi UMW Toyota Motor.`,
    link: "Soalan Lazim Beli Kereta Toyota"
  },
  en: {
    crumb: "FAQ",
    title: "Toyota Car Buying FAQ Malaysia: Loan, Deposit, Price & Promotions | Wan Jasni",
    desc: date => `Answers to the most common questions before buying a Toyota: salary, self-employed, CCRIS/CTOS, deposit, loan approval, OTR price, rebates and monthly instalment. Checked ${date}.`,
    eye: "Buying A Toyota", upd: d => `Updated: ${d}`,
    h1: "Toyota Car Buying FAQ",
    lead: "Answers to the 10 questions that most often stop people from buying a car, especially about loans. If your case is a little different, WhatsApp Wan Jasni and Wan Jasni will go through it with you.",
    noteH: "Important Note", note: "Loan approval, rates and deposit are decided by the bank for each case. The answers here are general explanations, not a promise of approval and not a loan offer.",
    gLoan: "Loan & Financing", gPrice: "Price & Promotions",
    faq: (v, date, mo) => [
      ["loan", "What is the minimum salary to buy a Toyota?", "There is no single figure. A bank looks at your income against your existing monthly commitments (home, credit cards, other loans) and the car instalment you want. The easy way is to use the loan calculator to see the estimated instalment for the model you want, then WhatsApp Wan Jasni to check whether it suits your income."],
      ["loan", "Can I apply for a loan if I am self-employed, a freelancer or a business owner?", "You can try. Banks usually ask for different income documents from salaried staff, for example bank statements and business documents, and each bank has its own conditions. The final decision is the bank's. WhatsApp Wan Jasni to learn which documents are usually requested."],
      ["loan", "Can I still apply if my CCRIS or CTOS record is not good?", "Banks check your credit record before approving a loan, so a weak record can affect the decision. It does not mean it is impossible, but nobody can promise approval. Tell Wan Jasni your situation honestly so Wan Jasni can suggest the next step."],
      ["loan", "What is the minimum deposit for a Toyota?", "The deposit is set by the bank based on your profile and the car. In the loan calculator on this site you can try a deposit from 0% to 90% and watch the instalment change. The booking you pay counts as part of the deposit. For the exact figure in your case, WhatsApp Wan Jasni."],
      ["loan", "How long does loan approval take?", "It differs by bank, how complete your documents are and your case. WhatsApp Wan Jasni to ask how long the process takes and the estimated time to get your car. Complete documents from the start usually help the process go smoothly."],
      ["loan", "If my loan is rejected, can I try another bank?", "Yes. Each bank has its own assessment and conditions, so one bank's decision is not always the same as another's. Wan Jasni can help check the options with the bank. There is no promise of approval."],
      ["loan", "Can my spouse's income be combined with mine?", "Banks usually allow a joint applicant, and both incomes are considered. Conditions and decisions follow the bank, so confirm with Wan Jasni before applying."],
      ["price", "Does the on-the-road (OTR) price include insurance?", "No. The OTR price on this site is for Peninsular Malaysia, includes SST, and excludes insurance and any rebate. An estimated insurance figure is in the full loan calculator on the home page."],
      ["price", "Is there a Toyota promotion or rebate this month?", `Yes, following the Toyota Malaysia website. The rebate page on this site lists the ${mo} promotions for each model, subject to terms and conditions. The actual amount depends on the model and variant.`],
      ["price", "What is the estimated monthly payment for a Toyota Vios?", v ? `For example, the ${v.name} with an OTR price of ${rm(v.price)}${v.reb ? ` and a ${rm(v.reb)} rebate` : ""}, 10% deposit, 9 years and a 2.30% flat rate is about ${rm(v.monthly)} a month (checked ${date}). This is an estimate only; change the deposit, period and rate in the loan calculator for your case.` : "Use the loan calculator for a Vios instalment estimate by your deposit, period and interest rate."]
    ],
    ansLinks: { loan: "Toyota Loan Calculator", rebate: "Toyota Rebates This Month", price: "Full Toyota Price List" },
    waMsg: "Hi Wan Jasni, I have a question about buying a Toyota.", wa: "Ask Wan Jasni",
    moreH: "Did Not Find Your Answer?", more: "WhatsApp Wan Jasni with your question and Wan Jasni will answer for your case.",
    foot: date => `*General explanations, not a loan offer and not a promise of approval. Rates, deposit, eligibility and the final amount are decided by the bank. Prices apply to Peninsular Malaysia only. OTR prices (Individual Private) include SST, without insurance and without rebate (checked ${date}). Rebates and promotions are subject to terms and conditions and may change at any time. This site is run personally by a sales advisor and is not an official UMW Toyota Motor website.`,
    link: "Toyota Car Buying FAQ"
  }
};

export const faqText = lang => S[lang].link;

// kategori jawapan -> pautan berkaitan di bawah jawapan
const linkFor = (kind, q, h) => (/rebate|promo/i.test(q) ? ["rebate", h.rebateUrl] : /monthly|bulanan|OTR/i.test(q) ? ["loan", h.loanUrl] : kind === "price" ? ["price", h.listUrl] : ["loan", h.loanUrl]);

export function faqPage(lang, D, ctx, h) {
  const { shell, esc, waBtn, crumbs, home, navHome, css, fmtDate, month } = h;
  const T = S[lang], date = fmtDate(), mo = month, v = viosEstimate(D, 10, 9, 2.3);
  const items = T.faq(v, date, mo);
  const group = k => items.filter(i => i[0] === k).map(([kind, q, a], idx) => {
    const [lk, url] = linkFor(kind, q, h);
    return `<details${kind === "loan" && idx === 0 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p>${url ? `<p class="fq-link"><a href="${url}">${T.ansLinks[lk]} →</a></p>` : ""}</details>`;
  }).join("\n  ");
  const body = `<nav class="p-crumb" aria-label="Breadcrumb"><a href="${home}">${navHome}</a> › <span>${T.crumb}</span></nav>
<section class="p-hero">
  <p class="p-eye">${T.eye}</p>
  <h1>${T.h1}</h1>
  <p class="p-upd-under"><span class="p-upd">${T.upd(date)}</span></p>
  <p class="p-lead">${T.lead}</p>
  <div class="p-actions">${waBtn(T.waMsg, T.wa)}</div>
</section>
<aside class="rb-info" role="note"><b>${T.noteH}</b><p>${T.note}</p></aside>
<section>
  <h2>${T.gLoan}</h2>
  ${group("loan")}
</section>
<section>
  <h2>${T.gPrice}</h2>
  ${group("price")}
</section>
<section>
  <h2>${T.moreH}</h2>
  <p>${T.more}</p>
  <div class="p-actions">${waBtn(T.waMsg, T.wa)}<a class="p-btn p-ghost" href="${h.loanUrl}">${T.ansLinks.loan}</a></div>
</section>`;
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items.map(([, q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  return shell(lang, {
    title: T.title, desc: T.desc(date), body, bodyClass: "rb-page", cur: "pl", foot: T.foot(date),
    paths: { ms: faqUrl("ms"), en: faqUrl("en") }, head: `<link rel="stylesheet" href="/rebate.css?v=${css}">\n`,
    jsonld: [crumbs([[navHome, home], [T.crumb, faqUrl(lang)]]), faqLd], date, waMsg: T.waMsg, v: ctx.v
  });
}
