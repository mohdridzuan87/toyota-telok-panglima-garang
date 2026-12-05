// Halaman /faq/ (BM) dan /en/faq/ (EN): soalan yang menghalang pelanggan membeli (Wan 5 Dis 2026).
// Jawapan guna fakta laman (harga OTR, rebate, kiraan loan) dan fakta yang Wan sahkan sendiri pada 5 Dis 2026 (gaji, deposit, tempoh kelulusan, dokumen,
// booking, tempoh tunggu, trade-in, waranti hybrid). Jangan tambah angka atau fakta lain tanpa pengesahan Wan; jangan sebut stok atau test drive.
// Gaya ayat: pendek, bahasa harian, terus kepada jawapan (Wan minta lebih mudah faham, 5 Dis 2026). Dipanggil oleh scripts/seo.mjs.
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
    title: "Soalan Lazim Beli Kereta Toyota: Loan, Booking, Trade-in & Hybrid | Wan Jasni",
    desc: date => `Jawapan ringkas untuk soalan biasa sebelum beli kereta Toyota: gaji, kerja sendiri, CCRIS/CTOS, deposit, kelulusan loan, booking, tempoh tunggu, trade-in, warranty hybrid, harga OTR dan rebate. Semakan ${date}.`,
    eye: "Beli Kereta Toyota", upd: d => `Dikemas kini: ${d}`,
    h1: "Soalan Lazim Beli Kereta Toyota",
    lead: "Jawapan ringkas untuk soalan yang paling kerap ditanya sebelum beli kereta, terutama pasal loan. Kalau kes awak lain sikit, WhatsApp Wan Jasni dan dia tolong semak.",
    noteH: "Nota Penting", note: "Bank yang tentukan kelulusan loan, kadar dan deposit untuk setiap kes. Jawapan di sini penerangan umum sahaja, bukan janji kelulusan dan bukan tawaran pinjaman.",
    groups: { loan: "Loan & Pembiayaan", price: "Harga & Promosi", book: "Booking & Delivery", trade: "Trade-in Kereta Lama", hev: "Toyota Hybrid (HEV)" },
    faq: (v, date, mo) => [
      ["loan", "Berapa gaji minimum untuk beli kereta Toyota?", "Tiada angka tetap. Untuk kereta bawah RM100,000, gaji sekitar RM2,300 biasanya masih ada peluang. Tapi ia bergantung pada komitmen bulanan awak dan keputusan bank. Cuba loan calculator untuk lihat anggaran ansuran, kemudian WhatsApp Wan Jasni untuk semak sama ada sesuai dengan pendapatan awak."],
      ["loan", "Boleh apply loan kalau kerja sendiri, freelancer atau peniaga?", "Boleh. Biasanya bank minta SSM dan penyata bank 6 bulan. Keputusan akhir di tangan bank. WhatsApp Wan Jasni untuk semak dokumen awak."],
      ["loan", "Boleh apply loan kalau rekod CCRIS atau CTOS tak cantik, atau pernah blacklist?", "Bank akan semak rekod kredit awak, jadi rekod yang kurang baik boleh menjejaskan keputusan. Tiada sesiapa boleh janji lulus. Hantar dokumen awak kepada Wan Jasni dulu, supaya dia boleh nilai kes awak sebelum awak apply."],
      ["loan", "Berapa deposit minimum? Boleh full loan tanpa deposit?", "Boleh full loan tanpa deposit. Tapi kalau ada deposit, peluang lulus biasanya lebih baik. Bayaran booking dikira sebahagian daripada deposit. Dalam loan calculator di laman ini, awak boleh cuba deposit 0% hingga 90% dan lihat ansuran berubah. Keputusan akhir di tangan bank."],
      ["loan", "Berapa lama proses kelulusan loan?", "Biasanya 2 hingga 5 hari bekerja, bergantung pada bank dan dokumen awak. Dokumen yang lengkap dari awal membantu proses jadi lebih lancar."],
      ["loan", "Kalau loan kena reject, boleh cuba bank lain?", "Boleh. Setiap bank ada penilaian dan syarat sendiri, jadi keputusan satu bank mungkin tak sama dengan bank lain. Tiada janji lulus."],
      ["loan", "Boleh gabungkan pendapatan suami dan isteri?", "Boleh, tanpa syarat tambahan. Pendapatan suami dan isteri boleh digabung sebagai pemohon bersama. Keputusan akhir tetap di tangan bank."],
      ["price", "Harga atas jalan (OTR) sudah termasuk insurans?", "Belum. Harga OTR di laman ini untuk Semenanjung Malaysia. Ia sudah termasuk SST, tapi belum termasuk insurans dan belum tolak rebate. Anggaran insurans boleh dilihat dalam loan calculator penuh di laman utama."],
      ["price", "Ada promosi atau rebate Toyota bulan ini?", `Ada, ikut laman Toyota Malaysia. Halaman rebate di laman ini senaraikan promosi ${mo} untuk setiap model, tertakluk pada terma dan syarat. Jumlah sebenar ikut model dan varian.`],
      ["price", "Berapa anggaran bayaran bulanan Toyota Vios?", v ? `Contohnya ${v.name}: harga OTR ${rm(v.price)}${v.reb ? `, rebate ${rm(v.reb)}` : ""}, deposit 10%, tempoh 9 tahun, kadar flat 2.30%. Ansuran lebih kurang ${rm(v.monthly)} sebulan (semakan ${date}). Ini anggaran sahaja. Ubah deposit, tempoh dan kadar dalam loan calculator ikut kes awak.` : "Guna loan calculator untuk anggaran ansuran Vios ikut deposit, tempoh dan kadar awak."],
      ["book", "Berapa booking fee? Boleh dapat balik?", "Booking fee antara RM500 hingga RM1,000, ikut model kereta. Booking fee ini refundable."],
      ["book", "Berapa lama kena tunggu kereta?", "Purata lebih kurang 2 minggu. WhatsApp Wan Jasni dengan model yang awak nak untuk anggaran masa dapat kereta."],
      ["book", "Boleh booking walaupun loan belum lulus?", "Sebaiknya booking dulu. Dengan itu, Wan Jasni boleh kunci kereta untuk awak sementara loan diproses."],
      ["book", "Boleh daftar kereta di luar Banting atau Klang? Boleh hantar ke rumah?", "Boleh. Awak boleh daftar kereta di mana-mana kawasan di Semenanjung Malaysia, dan kereta boleh dihantar terus ke rumah awak."],
      ["trade", "Boleh trade-in kereta lama yang masih ada loan?", "Boleh. Wan Jasni terima trade-in. Kalau baki loan kereta lama lebih tinggi daripada nilai trade-in, awak perlu bayar bezanya."],
      ["hev", "Apa beza Toyota HEV dengan kereta petrol biasa?", "Toyota HEV guna enjin petrol dan motor electric bersama. Motor electric membantu enjin, jadi kereta boleh jimat minyak."],
      ["hev", "Toyota Hybrid perlu charge battery ke?", "Tak perlu. Battery dicas sendiri semasa awak memandu dan brek. Tiada plug dan tak perlu wall charger."],
      ["hev", "Toyota Hybrid sesuai untuk penggunaan harian?", "Sesuai, terutama untuk jalan sesak dan di bandar."],
      ["hev", "Berapa jimat minyak Toyota Vios HEV?", "Tiada satu angka tetap, sebab ia bergantung pada cara awak memandu, jenis jalan dan trafik. WhatsApp Wan Jasni kalau awak nak bincang ikut penggunaan awak."],
      ["hev", "Berapa lama warranty battery Toyota Hybrid?", "Warranty 8 tahun untuk battery, ECU dan electric motor, tertakluk pada terma dan syarat Toyota Malaysia."],
      ["hev", "Berapa kos tukar battery Toyota Hybrid?", "WhatsApp Wan Jasni untuk harga semasa."],
      ["hev", "Berapa kos maintenance Toyota Hybrid?", "Kos service Toyota Hybrid tidak sama dengan kereta petrol. Ia ikut model dan jadual service Toyota Malaysia. Guna jadual banding service untuk bandingkan sehingga 3 kereta, dengan jumlah setahun dan sehingga 100,000km."]
    ],
    ansLinks: { loan: "Loan Calculator Toyota", rebate: "Rebate Toyota Bulan Ini", price: "Senarai Harga Toyota Semua Model", svc: "Banding Kos Service Toyota" },
    waMsg: "Salam Wan Jasni, saya ada soalan pasal beli kereta Toyota.", wa: "Tanya Wan Jasni",
    moreH: "Belum Jumpa Jawapan?", more: "WhatsApp Wan Jasni dengan soalan awak. Dia akan jawab ikut kes awak.",
    foot: date => `*Penerangan umum, bukan tawaran pinjaman dan bukan janji kelulusan. Kadar, deposit, kelayakan dan jumlah akhir ditentukan oleh bank. Booking fee, tempoh tunggu dan warranty tertakluk pada terma dan syarat, dan boleh berubah. Harga berdasarkan untuk Semenanjung Malaysia sahaja. Harga on-the-road (Individual Private) dah masuk SST, belum masuk insurans dan belum tolak rebate (semakan ${date}). Rebate dan promosi tertakluk pada terma dan syarat, dan boleh berubah bila-bila masa. Ini laman peribadi Wan Jasni, bukan laman rasmi UMW Toyota Motor.`,
    link: "Soalan Lazim Beli Kereta Toyota"
  },
  en: {
    crumb: "FAQ",
    title: "Toyota Car Buying FAQ Malaysia: Loan, Booking, Trade-in & Hybrid | Wan Jasni",
    desc: date => `Short answers to common questions before buying a Toyota: salary, self-employed, CCRIS/CTOS, deposit, loan approval, booking, waiting time, trade-in, hybrid warranty, OTR price and rebates. Checked ${date}.`,
    eye: "Buying A Toyota", upd: d => `Updated: ${d}`,
    h1: "Toyota Car Buying FAQ",
    lead: "Short answers to the questions people ask most before buying a car, especially about loans. If your case is a little different, WhatsApp Wan Jasni and Wan Jasni will help check it.",
    noteH: "Important Note", note: "The bank decides loan approval, rates and deposit for each case. The answers here are general explanations only, not a promise of approval and not a loan offer.",
    groups: { loan: "Loan & Financing", price: "Price & Promotions", book: "Booking & Delivery", trade: "Trading In Your Old Car", hev: "Toyota Hybrid (HEV)" },
    faq: (v, date, mo) => [
      ["loan", "What is the minimum salary to buy a Toyota?", "There is no fixed figure. For a car under RM100,000, a salary of around RM2,300 usually still has a chance. But it depends on your monthly commitments and the bank's decision. Try the loan calculator to see the estimated instalment, then WhatsApp Wan Jasni to check if it suits your income."],
      ["loan", "Can I apply for a loan if I am self-employed, a freelancer or a business owner?", "Yes. Banks usually ask for your SSM and 6 months of bank statements. The final decision is the bank's. WhatsApp Wan Jasni to check your documents."],
      ["loan", "Can I apply if my CCRIS or CTOS record is not good, or if I was blacklisted?", "The bank will check your credit record, so a weak record can affect the decision. Nobody can promise approval. Send your documents to Wan Jasni first, so your case can be evaluated before you apply."],
      ["loan", "What is the minimum deposit? Can I get a full loan with no deposit?", "A full loan with no deposit is possible. But with a deposit, your chance of approval is usually better. The booking payment counts as part of the deposit. In the loan calculator on this site, you can try a deposit from 0% to 90% and watch the instalment change. The final decision is the bank's."],
      ["loan", "How long does loan approval take?", "Usually 2 to 5 working days, depending on the bank and your documents. Complete documents from the start help things go smoothly."],
      ["loan", "If my loan is rejected, can I try another bank?", "Yes. Each bank has its own assessment and conditions, so one bank's decision may not be the same as another's. There is no promise of approval."],
      ["loan", "Can my spouse's income be combined with mine?", "Yes, with no extra conditions. Husband and wife incomes can be combined as joint applicants. The final decision is still the bank's."],
      ["price", "Does the on-the-road (OTR) price include insurance?", "No. The OTR price on this site is for Peninsular Malaysia. It includes SST, but excludes insurance and any rebate. You can see an estimated insurance figure in the full loan calculator on the home page."],
      ["price", "Is there a Toyota promotion or rebate this month?", `Yes, following the Toyota Malaysia website. The rebate page on this site lists the ${mo} promotions for each model, subject to terms and conditions. The actual amount depends on the model and variant.`],
      ["price", "What is the estimated monthly payment for a Toyota Vios?", v ? `For example, the ${v.name}: OTR price ${rm(v.price)}${v.reb ? `, rebate ${rm(v.reb)}` : ""}, 10% deposit, 9 years, 2.30% flat rate. The instalment is about ${rm(v.monthly)} a month (checked ${date}). This is an estimate only. Change the deposit, period and rate in the loan calculator for your case.` : "Use the loan calculator for a Vios instalment estimate by your deposit, period and rate."],
      ["book", "How much is the booking fee? Can I get it back?", "The booking fee is between RM500 and RM1,000, depending on the car model. The booking fee is refundable."],
      ["book", "How long do I have to wait for the car?", "About 2 weeks on average. WhatsApp Wan Jasni with the model you want for an estimated time to get your car."],
      ["book", "Can I book before my loan is approved?", "It is best to book first. That way, Wan Jasni can lock the car for you while your loan is being processed."],
      ["book", "Can I register the car outside Banting or Klang? Can it be delivered to my home?", "Yes. You can register the car anywhere in Peninsular Malaysia, and the car can be delivered straight to your home."],
      ["trade", "Can I trade in my old car if it still has a loan?", "Yes. Wan Jasni accepts trade-ins. If the remaining loan on your old car is higher than its trade-in value, you pay the difference."],
      ["hev", "What is the difference between a Toyota HEV and a normal petrol car?", "A Toyota HEV uses a petrol engine and an electric motor together. The electric motor helps the engine, so the car can save fuel."],
      ["hev", "Do I need to charge a Toyota Hybrid battery?", "No. The battery charges itself while you drive and brake. There is no plug and you do not need a wall charger."],
      ["hev", "Is a Toyota Hybrid suitable for daily use?", "Yes, especially in heavy traffic and in the city."],
      ["hev", "How much fuel does a Toyota Vios HEV save?", "There is no single figure, because it depends on how you drive, the type of road and the traffic. WhatsApp Wan Jasni if you want to talk it through for your own use."],
      ["hev", "How long is the Toyota Hybrid battery warranty?", "The warranty is 8 years for the battery, ECU and electric motor, subject to Toyota Malaysia's terms and conditions."],
      ["hev", "How much does it cost to replace a Toyota Hybrid battery?", "WhatsApp Wan Jasni for the current price."],
      ["hev", "How much is Toyota Hybrid maintenance?", "Toyota Hybrid service cost is not the same as a petrol car. It depends on the model and the Toyota Malaysia service schedule. Use the service comparison to compare up to 3 cars, with the cost for each year and up to 100,000km."]
    ],
    ansLinks: { loan: "Toyota Loan Calculator", rebate: "Toyota Rebates This Month", price: "Full Toyota Price List", svc: "Compare Toyota Service Cost" },
    waMsg: "Hi Wan Jasni, I have a question about buying a Toyota.", wa: "Ask Wan Jasni",
    moreH: "Did Not Find Your Answer?", more: "WhatsApp Wan Jasni with your question. Wan Jasni will answer for your case.",
    foot: date => `*General explanations, not a loan offer and not a promise of approval. Rates, deposit, eligibility and the final amount are decided by the bank. Booking fee, waiting time and warranty are subject to terms and conditions and may change. Prices apply to Peninsular Malaysia only. OTR prices (Individual Private) include SST, without insurance and without rebate (checked ${date}). Rebates and promotions are subject to terms and conditions and may change at any time. This site is run personally by a sales advisor and is not an official UMW Toyota Motor website.`,
    link: "Toyota Car Buying FAQ"
  }
};

export const faqText = lang => S[lang].link;

// pautan berkaitan di bawah jawapan (kosong = tiada pautan)
const linkFor = (kind, q, h) => kind === "hev" ? (/maintenance/i.test(q) && h.svcUrl ? ["svc", h.svcUrl + "#banding"] : ["", ""])
  : /rebate|promo/i.test(q) ? ["rebate", h.rebateUrl] : /monthly|bulanan|OTR/i.test(q) ? ["loan", h.loanUrl] : kind === "price" ? ["price", h.listUrl] : kind === "loan" ? ["loan", h.loanUrl] : ["", ""];

export function faqPage(lang, D, ctx, h) {
  const { shell, esc, waBtn, crumbs, home, navHome, css, fmtDate, month } = h;
  const T = S[lang], date = fmtDate(), mo = month, v = viosEstimate(D, 10, 9, 2.3);
  const items = T.faq(v, date, mo);
  const group = k => items.filter(i => i[0] === k).map(([kind, q, a], idx) => {
    const [lk, url] = linkFor(kind, q, h);
    return `<details${kind === "loan" && idx === 0 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p>${url ? `<p class="fq-link"><a href="${url}">${T.ansLinks[lk]} →</a></p>` : ""}</details>`;
  }).join("\n  ");
  const sections = Object.keys(T.groups).map(k => `<section>
  <h2>${T.groups[k]}</h2>
  ${group(k)}
</section>`).join("\n");
  const body = `<nav class="p-crumb" aria-label="Breadcrumb"><a href="${home}">${navHome}</a> › <span>${T.crumb}</span></nav>
<section class="p-hero">
  <p class="p-eye">${T.eye}</p>
  <h1>${T.h1}</h1>
  <p class="p-upd-under"><span class="p-upd">${T.upd(date)}</span></p>
  <p class="p-lead">${T.lead}</p>
  <div class="p-actions">${waBtn(T.waMsg, T.wa)}</div>
</section>
<aside class="rb-info" role="note"><b>${T.noteH}</b><p>${T.note}</p></aside>
${sections}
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
