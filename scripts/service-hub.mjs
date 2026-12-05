// Hab kos service: /service/ (BM) dan /en/service/ (EN). Jadual Compulsory 1st & 2nd Service semua model, pautan ke halaman setiap model.
// Data: data/service.json (Maxcheck rasmi Toyota Malaysia). Hanya jadual yang lulus semakan automatik (ok) dipapar. Dipanggil oleh scripts/seo.mjs.
export const serviceCostUrl = lang => `${lang === "ms" ? "" : "/en"}/service/`;

const money = n => "RM" + n.toLocaleString("en-MY", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
const priceOf = p => (p.price == null ? p.ala : p.price);
const range = a => { if (!a.length) return null; const lo = Math.min(...a), hi = Math.max(...a); return lo === hi ? money(lo) : `${money(lo)} – ${money(hi)}`; };
const is = (p, mth, km) => p.intervals.length === 1 && p.intervals[0][0] === mth && p.intervals[0][1] === km;

const S = {
  ms: {
    crumb: "Kos Service",
    title: "Kos Service Toyota Malaysia: Compulsory 1st & 2nd Service Semua Model | Wan Jasni",
    desc: (n, date) => `Berapa kos service Toyota? Harga Compulsory 1st Service (1,000km) dan Compulsory 2nd Service (5,000km) untuk ${n} model, dengan alat banding service sehingga 3 kereta (jumlah setahun dan sehingga 100,000km). Rujukan Toyota Maxcheck, semakan ${date}.`,
    eye: "Toyota Maxcheck", upd: d => `Dikemas kini: ${d}`,
    h1: "Kos Service Toyota Malaysia",
    lead: "Harga Compulsory 1st Service dan Compulsory 2nd Service untuk setiap model Toyota, ikut jadual Maxcheck Toyota Malaysia. Tekan nama model untuk tengok harga penuh ikut kilometer sampai 200,000km.",
    noteH: "Nota Penting", note: "Harga di halaman ini berdasarkan jadual Toyota Maxcheck, untuk rujukan sahaja. Sila sahkan jumlah akhir dengan Service Advisor di Toyota Service Centre. Halaman ini dikendalikan oleh Sales Advisor Toyota, bukan Service Advisor.",
    whatH: "Apa Itu Compulsory 1st dan 2nd Service",
    what: (c1, c2) => `Dalam jadual Maxcheck, dua service pertama ialah <b>Compulsory 1st Service</b> (${c1}) dan <b>Compulsory 2nd Service</b> (${c2}). Dua bil awal ini selalunya paling murah berbanding service berkala seterusnya. Ikut mana yang sampai dulu: bulan atau kilometer. Harga di bawah ialah Package Price (Synthetic Formulation) bagi pakej itu.`,
    tblH: "Harga Compulsory 1st & 2nd Service Ikut Model",
    thModel: "Model", th1: "Compulsory 1st Service", th2: "Compulsory 2nd Service",
    hint: "Harga julat bermaksud berbeza ikut kod model atau varian. Tanda – bermaksud jadual model itu tak guna bentuk 1,000km atau 5,000km. Tekan nama model untuk lihat kod dan harga tepat.",
    otherH: "Model Lain", other: "Untuk model di bawah, jadual service awal berlainan atau tak dipapar dalam teks. Tekan untuk lihat jadual Toyota.",
    faqH: "Soalan Lazim Kos Service Toyota",
    faq: (lo, hi, n2lo, n2hi, date) => [
      ["Berapa kos service pertama Toyota?", `Untuk kebanyakan model, Compulsory 1st Service (1,000km atau 1 bulan, mana yang sampai dulu) ialah antara ${lo} hingga ${hi} ikut model dan kod. Rujukan jadual Maxcheck Toyota Malaysia, semakan ${date}.`],
      ["Berapa kos service kedua Toyota?", `Compulsory 2nd Service (5,000km atau 3 bulan, mana yang sampai dulu) ialah antara ${n2lo} hingga ${n2hi} untuk kebanyakan model. Tekan model awak di atas untuk harga tepat.`],
      ["Harga ni dah termasuk keperluan service lain ke?", "Belum. Keperluan service lain (contohnya item tambahan yang Toyota senaraikan dalam jadual) dikira berasingan, dan harga boleh berubah. Sila sahkan jumlah akhir dengan Service Advisor di Toyota Service Centre."],
      ["Dari mana harga ni datang?", "Daripada jadual Maxcheck di laman Toyota Malaysia, ditaip semula dengan semakan automatik. Jadual PDF asal dan gambar jadual ada di halaman setiap model."]
    ],
    allSheet: "Pilih Kereta Dengan Gambar (Maxcheck)", allPrice: "Senarai Harga Toyota Semua Model", loan: "Loan Calculator Toyota",
    waMsg: "Salam Wan Jasni, saya nak tanya pasal service Toyota.",
    foot: date => `*Harga boleh berubah bila-bila masa dari tarikh laman ini dikemas kini. Harga service ikut jadual Maxcheck di laman Toyota Malaysia (semakan ${date}), tertakluk pada perubahan oleh Toyota tanpa notis. Jumlah sebenar boleh berbeza ikut keadaan kereta, kuantiti cecair dan kerja tambahan; sahkan dengan Toyota Service Centre. Ini laman peribadi Wan Jasni, bukan laman rasmi UMW Toyota Motor.`,
    link: "Kos Service Toyota Semua Model", c1: "1,000km atau 1 bulan", c2: "5,000km atau 3 bulan",
    cmp: {
      h: "Banding Kos Service Sehingga 3 Kereta",
      p: "Pilih sehingga 3 kereta dan lihat jumlah kos service setiap tahun, serta jumlah sehingga 100,000km.",
      car: "Kereta", none: "Tiada", model: "Model", variant: "Varian", pick: "Pilih model",
      year: "Tahun", total: "Jumlah sehingga 100,000km", count: "Bilangan service", diff: "Beza dengan yang paling murah", low: "Paling murah",
      empty: "Pilih sekurang-kurangnya satu kereta untuk mula.",
      listH: "Senarai service setiap kereta", km: "Kilometer", mo: "Bulan", pk: "Pakej", pr: "Harga",
      mis: "Jadual {n} guna tempoh bulan yang tak selari dengan kilometer, jadi jumlah tahunan dan jumlah sehingga 100,000km tak sama.",
      note: "Anggaran ikut jadual Maxcheck Toyota Malaysia (Package Price). Setiap service dikira ikut bulan atau kilometer, mana yang sampai dulu. Jadual Toyota biasanya pasangkan 20,000km dengan 12 bulan, jadi jumlah tahunan menganggap awak memandu sekitar 20,000km setahun. Tak termasuk kerja tambahan. Sahkan jumlah akhir dengan Service Advisor di Toyota Service Centre.",
      wa: "Hantar Perbandingan Ke Wan Jasni", waMsg: "Salam Wan Jasni, saya nak tanya pasal kos service Toyota ini:",
      nojs: "Alat banding ini perlukan JavaScript. Harga setiap model ada dalam jadual di bawah."
    }
  },
  en: {
    crumb: "Service Cost",
    title: "Toyota Service Cost Malaysia: Compulsory 1st & 2nd Service Price, All Models | Wan Jasni",
    desc: (n, date) => `How much does a Toyota service cost? Compulsory 1st Service (1,000km) and Compulsory 2nd Service (5,000km) prices for ${n} models, plus a tool to compare up to 3 cars (yearly cost and cost up to 100,000km). Based on Toyota Maxcheck, checked ${date}.`,
    eye: "Toyota Maxcheck", upd: d => `Updated: ${d}`,
    h1: "Toyota Service Cost Malaysia",
    lead: "Compulsory 1st Service and Compulsory 2nd Service prices for every Toyota model, following the Toyota Malaysia Maxcheck schedule. Tap a model name to see the full prices by kilometre up to 200,000km.",
    noteH: "Important Note", note: "Prices on this page are based on the Toyota Maxcheck schedule and are for reference only. Please confirm the final amount with your Service Advisor at a Toyota Service Centre. This page is run by a Toyota Sales Advisor, not a Service Advisor.",
    whatH: "What Are The Compulsory 1st and 2nd Service",
    what: (c1, c2) => `In the Maxcheck schedule, the first two services are the <b>Compulsory 1st Service</b> (${c1}) and the <b>Compulsory 2nd Service</b> (${c2}). These first two bills are usually the lowest compared with the later periodic services. Whichever comes first: age or kilometres. The prices below are the Package Price (Synthetic Formulation) for that package.`,
    tblH: "Compulsory 1st & 2nd Service Price By Model",
    thModel: "Model", th1: "Compulsory 1st Service", th2: "Compulsory 2nd Service",
    hint: "A price range means it differs by model code or variant. A dash (–) means that model's schedule does not use the 1,000km or 5,000km format. Tap the model name to see the exact code and price.",
    otherH: "Other Models", other: "For the models below, the early service schedule is different or not shown as text. Tap to see Toyota's schedule.",
    faqH: "Toyota Service Cost FAQ",
    faq: (lo, hi, n2lo, n2hi, date) => [
      ["How much is the first Toyota service?", `For most models, the Compulsory 1st Service (1,000km or 1 month, whichever comes first) is between ${lo} and ${hi} depending on model and code. Based on the Toyota Malaysia Maxcheck schedule, checked ${date}.`],
      ["How much is the second Toyota service?", `The Compulsory 2nd Service (5,000km or 3 months, whichever comes first) is between ${n2lo} and ${n2hi} for most models. Tap your model above for the exact price.`],
      ["Do these prices include other service requirements?", "No. Other service requirements (for example extra items Toyota lists in the schedule) are charged separately, and prices may change. Please confirm the final amount with your Service Advisor at a Toyota Service Centre."],
      ["Where do these prices come from?", "From the Maxcheck schedule on the Toyota Malaysia website, retyped with automatic checks. The original PDF and the sheet image are on each model's page."]
    ],
    allSheet: "Pick Your Car By Picture (Maxcheck)", allPrice: "Full Toyota Price List", loan: "Toyota Loan Calculator",
    waMsg: "Hi Wan Jasni, I would like to ask about Toyota service.",
    foot: date => `*Prices may change at any time after the date this site was updated. Service prices follow the Maxcheck schedule on the Toyota Malaysia website (checked ${date}), subject to change by Toyota without notice. The actual bill may differ with the car's condition, fluid quantity and extra work; confirm with a Toyota Service Centre. This site is run personally by a sales advisor and is not an official UMW Toyota Motor website.`,
    link: "Toyota Service Cost, All Models", c1: "1,000km or 1 month", c2: "5,000km or 3 months",
    cmp: {
      h: "Compare Service Cost For Up To 3 Cars",
      p: "Pick up to 3 cars and see the service cost for each year, plus the total up to 100,000km.",
      car: "Car", none: "None", model: "Model", variant: "Variant", pick: "Pick a model",
      year: "Year", total: "Total up to 100,000km", count: "Number of services", diff: "Difference from the cheapest", low: "Cheapest",
      empty: "Pick at least one car to start.",
      listH: "Service list for each car", km: "Kilometres", mo: "Month", pk: "Package", pr: "Price",
      mis: "The {n} schedule uses month intervals that do not line up with the kilometres, so the yearly figures and the 100,000km total are not the same.",
      note: "Estimate based on the Toyota Malaysia Maxcheck schedule (Package Price). Each service is due by month or kilometre, whichever comes first. Toyota usually pairs 20,000km with 12 months, so the yearly figures assume you drive about 20,000km a year. Extra work is not included. Confirm the final amount with your Service Advisor at a Toyota Service Centre.",
      wa: "Send This Comparison To Wan Jasni", waMsg: "Hi Wan Jasni, I would like to ask about the service cost of these Toyota cars:",
      nojs: "This comparison tool needs JavaScript. The prices for each model are in the table below."
    }
  }
};

export const serviceCostText = lang => S[lang].link;

// baris data untuk satu model: harga julat 1st/2nd dari jadual yang lulus semakan
export function serviceCostRows(SERVICE) {
  return Object.entries(SERVICE).map(([id, m]) => {
    const ok = m.variants.filter(v => v.ok), c1 = [], c2 = [];
    for (const v of ok) for (const p of v.packages) { if (p.key === "c1" && is(p, 1, 1000)) c1.push(priceOf(p)); if (p.key === "c2" && is(p, 3, 5000)) c2.push(priceOf(p)); }
    return { id, name: [m.name.replace(/^Toyota\s+/i, ""), ...(m.also || [])].join(" & "), c1, c2 };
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

const WAICO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2s.2-1.1.1-1.2-.2-.2-.5-.3Z"/></svg>';

export function serviceCostPage(lang, SERVICE, ctx, h) {
  const { shell, esc, crumbs, home, navHome, css, serviceUrl, sheetUrl, listUrl, loanUrl, fmtDate } = h;
  const T = S[lang], date = fmtDate(), rows = serviceCostRows(SERVICE);
  const main = rows.filter(r => r.c1.length || r.c2.length), other = rows.filter(r => !r.c1.length && !r.c2.length);
  const all1 = main.flatMap(r => r.c1), all2 = main.flatMap(r => r.c2);
  // julat tipikal (persentil 10-90) supaya model luar biasa (EV, GR) tak mengelirukan jawapan FAQ
  const typical = a => { const s = [...a].sort((x, y) => x - y); return [s[Math.floor(s.length * 0.1)], s[Math.floor(s.length * 0.9)]]; };
  const [l1, h1] = typical(all1), [l2, h2] = typical(all2);
  const faq = T.faq(money(l1), money(h1), money(l2), money(h2), date);
  const cell = a => (a.length ? `<b>${range(a)}</b>` : "–");
  const body = `<nav class="p-crumb" aria-label="Breadcrumb"><a href="${home}">${navHome}</a> › <span>${T.crumb}</span></nav>
<section class="p-hero">
  <p class="p-eye">${T.eye}</p>
  <h1>${T.h1}</h1>
  <p class="p-upd-under"><span class="p-upd">${T.upd(date)}</span></p>
  <p class="p-lead">${T.lead}</p>
</section>
<aside class="rb-info" role="note"><b>${T.noteH}</b><p>${T.note}</p></aside>
<section id="banding" class="sc" aria-label="${T.cmp.h}">
  <h2>${T.cmp.h}</h2>
  <p>${T.cmp.p}</p>
  <div class="sc-slots" id="scSlots"></div>
  <noscript><p class="p-note">${T.cmp.nojs}</p></noscript>
  <div id="scOut" aria-live="polite"></div>
  <p class="p-note">${T.cmp.note}</p>
  <div class="p-actions"><a class="p-btn p-wa" id="scWa" href="https://wa.me/60163313607" target="_blank" rel="noopener">${WAICO}<span>${T.cmp.wa}</span></a></div>
</section>
<section>
  <h2>${T.whatH}</h2>
  <p>${T.what(T.c1, T.c2)}</p>
</section>
<section>
  <h2>${T.tblH}</h2>
  <p class="p-note">${T.hint}</p>
  <div class="p-table"><table><thead><tr><th scope="col">${T.thModel}</th><th scope="col">${T.th1}</th><th scope="col">${T.th2}</th></tr></thead><tbody>
${main.map(r => `<tr><th scope="row"><a href="${serviceUrl(r.id)}">${esc(r.name)}</a></th><td data-l="${T.th1}">${cell(r.c1)}</td><td data-l="${T.th2}">${cell(r.c2)}</td></tr>`).join("\n")}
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
  const scripts = `<script>window.SVCL=${JSON.stringify(T.cmp).replace(/</g, "\\u003c")};</script>\n<script src="/service-compare-data.js?v=${h.cd}"></script>\n<script src="/service-compare.js?v=${h.cj}"></script>\n`;
  return shell(lang, {
    title: T.title, desc: T.desc(main.length, date), body, scripts, bodyClass: "rb-page", cur: "mx", foot: T.foot(date),
    paths: { ms: serviceCostUrl("ms"), en: serviceCostUrl("en") }, head: `<link rel="stylesheet" href="/rebate.css?v=${css}">\n<link rel="stylesheet" href="/service-compare.css?v=${h.cc}">\n`,
    jsonld: [crumbs([[navHome, home], [T.crumb, serviceCostUrl(lang)]]), faqLd, listLd], date, waMsg: T.waMsg, v: ctx.v
  });
}
