// Hab kos service: /service/ (BM) dan /en/service/ (EN). Jadual Compulsory 1st & 2nd Service semua model, pautan ke halaman setiap model.
// Data: data/service.json (Maxcheck rasmi Toyota Malaysia). Hanya jadual yang lulus semakan automatik (ok) dipapar. Dipanggil oleh scripts/seo.mjs.
import { compareUrl } from "./service-compare-page.mjs";
export const serviceCostUrl = lang => `${lang === "ms" ? "" : "/en"}/service/`;

const money = n => "RM" + n.toLocaleString("en-MY", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
const priceOf = p => (p.price == null ? p.ala : p.price);
const range = a => { if (!a.length) return null; const lo = Math.min(...a), hi = Math.max(...a); return lo === hi ? money(lo) : `${money(lo)} – ${money(hi)}`; };
const is = (p, mth, km) => p.intervals.length === 1 && p.intervals[0][0] === mth && p.intervals[0][1] === km;

const S = {
  ms: {
    crumb: "Kos Service",
    title: "Kos Service Toyota Malaysia: Compulsory 1st & 2nd Service Semua Model | Wan Jasni",
    desc: (n, date) => `Berapa kos service Toyota? Harga Compulsory 1st Service (1,000km) untuk ${n} model, dengan alat banding service sehingga 3 kereta (jumlah setahun dan sehingga 100,000km). Rujukan Toyota Maxcheck, semakan ${date}.`,
    eye: "Toyota Maxcheck", upd: d => `Dikemas kini: ${d}`,
    h1: "Kos Service Toyota Malaysia",
    lead: "Harga Compulsory 1st Service (dan Compulsory 2nd Service untuk model yang ada) bagi setiap model Toyota, ikut jadual Maxcheck Toyota Malaysia. Tekan nama model untuk tengok harga penuh ikut kilometer sampai 200,000km.",
    noteH: "Nota Penting", note: "Harga di halaman ini berdasarkan jadual Toyota Maxcheck, untuk rujukan sahaja. Sila sahkan jumlah akhir dengan Service Advisor di Toyota Service Centre. Halaman ini dikendalikan oleh Sales Advisor Toyota, bukan Service Advisor.",
    whatH: "Apa Itu Compulsory 1st dan 2nd Service",
    none: "Tiada", what: (c1, c2) => `Service pertama ialah <b>Compulsory 1st Service</b> (${c1}). Vios, Yaris, Yaris Cross, Veloz, Corolla, Corolla Cross dan Innova Zenix baru hanya wajib Compulsory 1st, selepas itu service setiap 10,000km atau 6 bulan. Sesetengah model lain, contohnya Hilux, ada juga <b>Compulsory 2nd Service</b> (${c2}). Bil awal ini selalunya paling murah berbanding service berkala seterusnya. Ikut mana yang sampai dulu: bulan atau kilometer. Harga di bawah ialah Package Price (Synthetic Formulation) bagi pakej itu.`,
    tblH: "Harga Compulsory 1st & 2nd Service Ikut Model",
    thModel: "Model", th1: "Compulsory 1st Service", th2: "Compulsory 2nd Service",
    hint: "Harga julat bermaksud berbeza ikut kod model atau varian. Tanda – bermaksud jadual model itu tak guna bentuk 1,000km atau 5,000km. “Tiada” bermaksud model itu tak ada Compulsory 2nd Service. Tekan nama model untuk lihat kod dan harga tepat.",
    otherH: "Model Lain", other: "Untuk model di bawah, jadual service awal berlainan atau tak dipapar dalam teks. Tekan untuk lihat jadual Toyota.",
    faqH: "Soalan Lazim Kos Service Toyota",
    faq: (lo, hi, n2lo, n2hi, date) => [
      ["Berapa kos service pertama Toyota?", `Untuk kebanyakan model, Compulsory 1st Service (1,000km atau 1 bulan, mana yang sampai dulu) ialah antara ${lo} hingga ${hi} ikut model dan kod. Rujukan jadual Maxcheck Toyota Malaysia, semakan ${date}.`],
      ["Berapa kos service kedua Toyota?", `Vios, Yaris, Yaris Cross, Veloz, Corolla, Corolla Cross dan Innova Zenix baru tiada Compulsory 2nd Service; selepas Compulsory 1st, service setiap 10,000km atau 6 bulan. Untuk model yang ada, contohnya Hilux, harganya antara ${n2lo} hingga ${n2hi}. Tekan model awak di atas untuk harga tepat.`],
      ["Harga ni dah termasuk keperluan service lain ke?", "Belum. Keperluan service lain (contohnya item tambahan yang Toyota senaraikan dalam jadual) dikira berasingan, dan harga boleh berubah. Sila sahkan jumlah akhir dengan Service Advisor di Toyota Service Centre."],
      ["Dari mana harga ni datang?", "Daripada jadual Maxcheck di laman Toyota Malaysia, ditaip semula dengan semakan automatik. Jadual PDF asal dan gambar jadual ada di halaman setiap model."]
    ],
    allSheet: "Pilih Kereta Dengan Gambar (Maxcheck)", allPrice: "Senarai Harga Toyota Semua Model", loan: "Loan Calculator Toyota",
    waMsg: "Salam Wan Jasni, saya nak tanya pasal service Toyota.",
    foot: date => `*Harga boleh berubah bila-bila masa dari tarikh laman ini dikemas kini. Harga service ikut jadual Maxcheck di laman Toyota Malaysia (semakan ${date}), tertakluk pada perubahan oleh Toyota tanpa notis. Jumlah sebenar boleh berbeza ikut keadaan kereta, kuantiti cecair dan kerja tambahan; sahkan dengan Toyota Service Centre. Ini laman peribadi Wan Jasni, bukan laman rasmi UMW Toyota Motor.`,
    link: "Kos Service Toyota Semua Model", c1: "1,000km atau 1 bulan", c2: "5,000km atau 3 bulan",
    cmpH: "Banding Kos Service Sehingga 3 Kereta", cmpP: "Nak tahu beza kos service antara kereta? Pilih sehingga 3 model dan lihat jumlah setiap tahun serta jumlah sehingga 100,000km.", cmpBtn: "Banding Kos Service"
  },
  en: {
    crumb: "Service Cost",
    title: "Toyota Service Cost Malaysia: Compulsory 1st & 2nd Service Price, All Models | Wan Jasni",
    desc: (n, date) => `How much does a Toyota service cost? Compulsory 1st Service (1,000km) prices for ${n} models, plus a tool to compare up to 3 cars (yearly cost and cost up to 100,000km). Based on Toyota Maxcheck, checked ${date}.`,
    eye: "Toyota Maxcheck", upd: d => `Updated: ${d}`,
    h1: "Toyota Service Cost Malaysia",
    lead: "Compulsory 1st Service prices (and Compulsory 2nd Service where a model has one) for every Toyota model, following the Toyota Malaysia Maxcheck schedule. Tap a model name to see the full prices by kilometre up to 200,000km.",
    noteH: "Important Note", note: "Prices on this page are based on the Toyota Maxcheck schedule and are for reference only. Please confirm the final amount with your Service Advisor at a Toyota Service Centre. This page is run by a Toyota Sales Advisor, not a Service Advisor.",
    whatH: "What Are The Compulsory 1st and 2nd Service",
    none: "None", what: (c1, c2) => `The first service is the <b>Compulsory 1st Service</b> (${c1}). The new Vios, Yaris, Yaris Cross, Veloz, Corolla, Corolla Cross and Innova Zenix only require the Compulsory 1st, then a service every 10,000km or 6 months. Some other models, such as the Hilux, also have a <b>Compulsory 2nd Service</b> (${c2}). These early bills are usually the lowest compared with the later periodic services. Whichever comes first: age or kilometres. The prices below are the Package Price (Synthetic Formulation) for that package.`,
    tblH: "Compulsory 1st & 2nd Service Price By Model",
    thModel: "Model", th1: "Compulsory 1st Service", th2: "Compulsory 2nd Service",
    hint: "A price range means it differs by model code or variant. A dash (–) means that model's schedule does not use the 1,000km or 5,000km format. “None” means the model has no Compulsory 2nd Service. Tap the model name to see the exact code and price.",
    otherH: "Other Models", other: "For the models below, the early service schedule is different or not shown as text. Tap to see Toyota's schedule.",
    faqH: "Toyota Service Cost FAQ",
    faq: (lo, hi, n2lo, n2hi, date) => [
      ["How much is the first Toyota service?", `For most models, the Compulsory 1st Service (1,000km or 1 month, whichever comes first) is between ${lo} and ${hi} depending on model and code. Based on the Toyota Malaysia Maxcheck schedule, checked ${date}.`],
      ["How much is the second Toyota service?", `The new Vios, Yaris, Yaris Cross, Veloz, Corolla, Corolla Cross and Innova Zenix have no Compulsory 2nd Service; after the Compulsory 1st, service every 10,000km or 6 months. For models that have one, such as the Hilux, it is between ${n2lo} and ${n2hi}. Tap your model above for the exact price.`],
      ["Do these prices include other service requirements?", "No. Other service requirements (for example extra items Toyota lists in the schedule) are charged separately, and prices may change. Please confirm the final amount with your Service Advisor at a Toyota Service Centre."],
      ["Where do these prices come from?", "From the Maxcheck schedule on the Toyota Malaysia website, retyped with automatic checks. The original PDF and the sheet image are on each model's page."]
    ],
    allSheet: "Pick Your Car By Picture (Maxcheck)", allPrice: "Full Toyota Price List", loan: "Toyota Loan Calculator",
    waMsg: "Hi Wan Jasni, I would like to ask about Toyota service.",
    foot: date => `*Prices may change at any time after the date this site was updated. Service prices follow the Maxcheck schedule on the Toyota Malaysia website (checked ${date}), subject to change by Toyota without notice. The actual bill may differ with the car's condition, fluid quantity and extra work; confirm with a Toyota Service Centre. This site is run personally by a sales advisor and is not an official UMW Toyota Motor website.`,
    link: "Toyota Service Cost, All Models", c1: "1,000km or 1 month", c2: "5,000km or 3 months",
    cmpH: "Compare Service Cost For Up To 3 Cars", cmpP: "Want to see the service cost difference between cars? Pick up to 3 models and see the cost for each year and the total up to 100,000km.", cmpBtn: "Compare Service Cost"
  }
};

export const serviceCostText = lang => S[lang].link;

// baris data untuk satu model: harga julat 1st/2nd dari jadual yang lulus semakan
export function serviceCostRows(SERVICE) {
  return Object.entries(SERVICE).map(([id, m]) => {
    const ok = m.variants.filter(v => v.ok), c1 = [], c2 = [];
    for (const v of ok) for (const p of v.packages) { if (p.key === "c1" && is(p, 1, 1000)) c1.push(priceOf(p)); if (p.key === "c2" && is(p, 3, 5000)) c2.push(priceOf(p)); }
    return { id, name: [m.name.replace(/^Toyota\s+/i, ""), ...(m.also || [])].join(" & "), c1, c2: m.tiada2nd ? [] : c2, tiada2nd: !!m.tiada2nd };
  });
}

// data alat banding (service-compare-data.js): semua varian yang lulus semakan, senarai service sehingga 60 bulan atau 100,000km.
// Bentuk: { nm: [nama pakej], m: [[id, nama model, [[label, kod, asas minyak, [[bulan, km, harga, indeks nama], ...]], ...]], ...] }
export function serviceCompareData(SERVICE) {
  const nm = [], idx = n => { let i = nm.indexOf(n); if (i < 0) i = nm.push(n) - 1; return i; };
  const m = Object.entries(SERVICE).map(([id, mod]) => {
    const vs = mod.variants.filter(v => v.ok).map(v => {
      const e = [];
      for (const p of v.packages) for (const [mo, km] of p.intervals) if (mo <= 60 || km <= 100000) e.push([mo, km, priceOf(p), idx(p.name)]);
      e.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
      return [v.label, v.code || "", v.base || "", e];
    }).filter(v => v[3].length);
    return [id, [mod.name.replace(/^Toyota\s+/i, ""), ...(mod.also || [])].join(" & "), vs];
  }).filter(x => x[2].length).sort((a, b) => a[1].localeCompare(b[1]));
  return "window.SVC=" + JSON.stringify({ nm, m }) + ";\n";
}

export function serviceCostPage(lang, SERVICE, ctx, h) {
  const { shell, esc, crumbs, home, navHome, css, serviceUrl, sheetUrl, listUrl, loanUrl, fmtDate } = h;
  const T = S[lang], date = fmtDate(), rows = serviceCostRows(SERVICE);
  const main = rows.filter(r => r.c1.length || r.c2.length), other = rows.filter(r => !r.c1.length && !r.c2.length);
  const all1 = main.flatMap(r => r.c1), all2 = main.flatMap(r => r.c2);
  // julat tipikal (persentil 10-90) supaya model luar biasa (EV, GR) tak mengelirukan jawapan FAQ
  const typical = a => { const s = [...a].sort((x, y) => x - y); return [s[Math.floor(s.length * 0.1)], s[Math.floor(s.length * 0.9)]]; };
  const [l1, h1] = typical(all1), [l2, h2] = typical(all2);
  const faq = T.faq(money(l1), money(h1), money(l2), money(h2), date);
  const cell = (a, none) => (a.length ? `<b>${range(a)}</b>` : none || "–");
  const body = `<nav class="p-crumb" aria-label="Breadcrumb"><a href="${home}">${navHome}</a> › <span>${T.crumb}</span></nav>
<section class="p-hero">
  <p class="p-eye">${T.eye}</p>
  <h1>${T.h1}</h1>
  <p class="p-upd-under"><span class="p-upd">${T.upd(date)}</span></p>
  <p class="p-lead">${T.lead}</p>
</section>
<aside class="rb-info" role="note"><b>${T.noteH}</b><p>${T.note}</p></aside>
<section class="sc-teaser">
  <h2>${T.cmpH}</h2>
  <p>${T.cmpP}</p>
  <div class="p-actions"><a class="p-btn p-blue" href="${compareUrl(lang)}">${T.cmpBtn}</a></div>
</section>
<section>
  <h2>${T.whatH}</h2>
  <p>${T.what(T.c1, T.c2)}</p>
</section>
<section>
  <h2>${T.tblH}</h2>
  <p class="p-note">${T.hint}</p>
  <div class="p-table"><table><thead><tr><th scope="col">${T.thModel}</th><th scope="col">${T.th1}</th><th scope="col">${T.th2}</th></tr></thead><tbody>
${main.map(r => `<tr><th scope="row"><a href="${serviceUrl(r.id)}">${esc(r.name)}</a></th><td data-l="${T.th1}">${cell(r.c1)}</td><td data-l="${T.th2}">${cell(r.c2, r.tiada2nd && T.none)}</td></tr>`).join("\n")}
</tbody></table></div>
</section>
${other.length ? `<section>
  <h2>${T.otherH}</h2>
  <p class="p-note">${T.other}</p>
  <ul class="rb-none">${other.map(r => `<li><a href="${serviceUrl(r.id)}">${esc(r.name)}</a></li>`).join("")}</ul>
</section>` : ""}
<section>
  <h2>${T.faqH}</h2>
  ${faq.map(([q, a], i) => `<details${i === 0 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("\n  ")}
  <div class="p-actions"><a class="p-btn p-blue" href="${sheetUrl}">${T.allSheet}</a><a class="p-btn p-ghost" href="${listUrl}">${T.allPrice}</a><a class="p-btn p-ghost" href="${loanUrl}">${T.loan}</a></div>
</section>`;
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  const listLd = { "@context": "https://schema.org", "@type": "ItemList", name: T.h1, itemListElement: main.map((r, i) => ({ "@type": "ListItem", position: i + 1, name: `Toyota ${r.name}`, url: "https://wanjasni.my" + serviceUrl(r.id) })) };
  return shell(lang, {
    title: T.title, desc: T.desc(main.length, date), body, bodyClass: "rb-page", cur: "mx", foot: T.foot(date),
    paths: { ms: serviceCostUrl("ms"), en: serviceCostUrl("en") }, head: `<link rel="stylesheet" href="/rebate.css?v=${css}">\n`,
    jsonld: [crumbs([[navHome, home], [T.crumb, serviceCostUrl(lang)]]), faqLd, listLd], date, waMsg: T.waMsg, v: ctx.v
  });
}
