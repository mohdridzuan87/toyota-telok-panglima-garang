// Halaman /rebate/ (BM) dan /en/rebate/ (EN). Alamat kekal; tajuk & jadual ikut bulan dalam data/rebate.json.
// Harga OTR dipapar TANPA rebate (peraturan Wan). Dipanggil oleh scripts/seo.mjs.
export const rebateUrl = lang => `${lang === "ms" ? "" : "/en"}/rebate/`;

const rm = n => "RM" + Math.round(n).toLocaleString("en-MY");
const norm = s => String(s || "").toUpperCase().replace(/\b(ALL-NEW|NEW)\b/g, " ").replace(/HYBRID ELECTRIC/g, "HEV").replace(/\bGR-S\b/g, "GR SPORT").replace(/[^A-Z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
// mesti sama dengan promoKey dalam scripts/update.mjs (varian -> jubin promosi Toyota)
const gradeKey = (m, g) => norm(m.name + (g.fuel === "HEV" ? " HEV" : "") + (g.fuel === "EV" && m.id !== "bz4x" && m.id !== "urban-cruiser" ? " BEV" : "") + (/GR Sport/i.test(g.name) ? " GR SPORT" : "") + (/single cab/i.test(g.name) ? " SINGLE CAB" : ""));
const nice = t => t.toLowerCase().replace(/\b[a-z]/g, c => c.toUpperCase()).replace(/\b(Hev|Bev|Gr|Slwb)\b/g, w => w.toUpperCase());
const slug = t => norm(t).toLowerCase().replace(/ /g, "-");

const S = {
  ms: {
    crumb: "Rebate",
    title: mo => `Rebate Toyota ${mo} Malaysia: Promosi Setiap Model | Wan Jasni`,
    desc: (mo, n, max, date) => `Rebate dan promosi Toyota ${mo} di Semenanjung: ${n} pilihan model, nilai promo paling tinggi ${max}, dengan harga OTR setiap varian. Semakan ${date}. Tertakluk pada terma dan syarat.`,
    eye: () => "Semenanjung Malaysia", upd: d => `Dikemas kini: ${d}`,
    h1: mo => `Rebate Toyota ${mo}`,
    lead: (mo, n, max, top) => `Laman Toyota Malaysia senaraikan promo ${mo} untuk <b>${n} pilihan model</b>. Nilai paling tinggi <b>${max}*</b> (${top}).`,
    noteH: "Nota Penting",
    note: "* Angka dan label di sini ikut laman Toyota Malaysia, yang menulisnya sebagai “Promo worth up to” atau “Promo from” (ikut model). Bentuk dan jumlah sebenar ikut model, varian dan terma. Tertakluk pada terma dan syarat, dan boleh berubah bila-bila masa. Sila sahkan dengan Wan Jasni sebelum booking.",
    stale: "Bulan sudah bertukar. Promosi di bawah ialah untuk bulan sebelumnya sementara menunggu senarai baharu Toyota.",
    sumH: "Ringkasan Promo Ikut Model", thModel: "Model", worth: "Nilai Promo", upto: "Promo Bernilai Sehingga", from: "Promo Dari",
    toyotaNote: "Syarat di laman Toyota",
    thVar: "Varian", thPrice: "Harga OTR Tanpa Rebate*",
    priceBtn: n => `Harga & Ansuran ${n}`, ask: n => `Tanya Rebate ${n}`,
    waAsk: (n, mo) => `Salam Wan Jasni, saya nak semak rebate Toyota ${n} untuk ${mo}.`,
    waGeneral: mo => `Salam Wan Jasni, saya nak tanya pasal rebate Toyota ${mo}.`,
    noneH: "Model Tanpa Promo Disenaraikan", none: (mo, date) => `Setakat semakan ${date}, laman promosi ${mo} Toyota Malaysia tak senaraikan nilai promo untuk model di bawah. WhatsApp Wan Jasni untuk semak.`,
    faqH: mo => `Soalan Pasal Rebate Toyota ${mo}`,
    faq: ({ mo, n, max, top, date }) => [
      [`Ada rebate Toyota untuk ${mo}?`, `Ada. Setakat semakan ${date}, laman Toyota Malaysia senaraikan promo untuk ${n} pilihan model, dengan nilai paling tinggi ${max}, tertakluk pada terma dan syarat.`],
      [`Model Toyota mana nilai promo paling tinggi untuk ${mo}?`, `${top}, dengan nilai ${max} di laman Toyota Malaysia. Jumlah sebenar ikut varian dan terma.`],
      ["Harga OTR di sini dah tolak rebate ke?", "Belum. Harga OTR di halaman ini tanpa rebate, untuk Semenanjung Malaysia, sudah termasuk SST tetapi belum termasuk insurans."],
      ["Macam mana nak tahu jumlah sebenar untuk kereta saya?", "WhatsApp Wan Jasni dengan model dan varian yang awak nak. Wan Jasni akan semak promo yang terpakai dan sediakan pecahan harga."]
    ],
    source: "Sumber: promosi bulanan di laman Toyota Malaysia ›",
    all: "Senarai Harga Toyota Semua Model", loan: "Loan Calculator Toyota",
    link: mo => `Rebate Toyota ${mo}`,
    foot: date => `*Harga boleh berubah bila-bila masa dari tarikh laman ini dikemas kini. Harga berdasarkan untuk Semenanjung Malaysia sahaja. Harga on-the-road (Individual Private) dah masuk SST, belum masuk insurans dan belum tolak rebate. Promosi ikut laman Toyota Malaysia (semakan ${date}), tertakluk pada terma dan syarat, dan boleh berubah mengikut budi bicara UMW Toyota Motor. Ini laman peribadi Wan Jasni, bukan laman rasmi UMW Toyota Motor.`
  },
  en: {
    crumb: "Rebate",
    title: mo => `Toyota Rebate ${mo} Malaysia: Promo By Model | Wan Jasni`,
    desc: (mo, n, max, date) => `Toyota rebates and promotions for ${mo} in Peninsular Malaysia: ${n} model options, highest promo value ${max}, with OTR prices by variant. Checked ${date}. Terms and conditions apply.`,
    eye: () => "Peninsular Malaysia", upd: d => `Updated: ${d}`,
    h1: mo => `Toyota Rebate ${mo}`,
    lead: (mo, n, max, top) => `Toyota Malaysia lists ${mo} promotions for <b>${n} model options</b>. The highest value is <b>${max}*</b> (${top}).`,
    noteH: "Important Note",
    note: "* The figures and labels here follow the Toyota Malaysia website, which shows them as “Promo worth up to” or “Promo from” (depending on the model). The actual form and amount depend on the model, variant and terms. Subject to terms and conditions and may change at any time. Please confirm with Wan Jasni before booking.",
    stale: "A new month has started. The promotions below are for the previous month while Toyota's new list is pending.",
    sumH: "Promo Summary By Model", thModel: "Model", worth: "Promo Value", upto: "Promo Worth Up To", from: "Promo From",
    toyotaNote: "Condition on Toyota's website",
    thVar: "Variant", thPrice: "OTR Price Before Rebate*",
    priceBtn: n => `${n} Price & Instalment`, ask: n => `Ask About ${n} Rebate`,
    waAsk: (n, mo) => `Hi Wan Jasni, I'd like to check the Toyota ${n} rebate for ${mo}.`,
    waGeneral: mo => `Hi Wan Jasni, I'd like to ask about the Toyota rebate for ${mo}.`,
    noneH: "Models With No Listed Promo", none: (mo, date) => `As of ${date}, Toyota Malaysia's ${mo} promotion page lists no promo value for the models below. WhatsApp Wan Jasni to check.`,
    faqH: mo => `Toyota Rebate ${mo} Questions`,
    faq: ({ mo, n, max, top, date }) => [
      [`Is there a Toyota rebate in ${mo}?`, `Yes. As of ${date}, Toyota Malaysia lists promotions for ${n} model options, with a highest value of ${max}, subject to terms and conditions.`],
      [`Which Toyota has the highest promo value in ${mo}?`, `${top}, shown at ${max} on the Toyota Malaysia website. The actual amount depends on the variant and terms.`],
      ["Is the rebate already deducted from the OTR price here?", "No. OTR prices on this page are before rebate, for Peninsular Malaysia, including SST but excluding insurance."],
      ["How do I find the actual amount for my car?", "WhatsApp Wan Jasni with the model and variant you want. Wan Jasni will check which promotion applies and prepare a price breakdown."]
    ],
    source: "Source: monthly promotions on the Toyota Malaysia website ›",
    all: "Toyota Price List, All Models", loan: "Toyota Loan Calculator",
    link: mo => `Toyota Rebate ${mo}`,
    foot: date => `*Prices may change at any time after the date this site was updated. Prices apply to Peninsular Malaysia only. OTR prices (Individual Private) include SST, without insurance and without rebate. Promotions follow the Toyota Malaysia website (checked ${date}), are subject to terms and conditions and may change at UMW Toyota Motor's discretion. This site is run personally by a sales advisor and is not an official UMW Toyota Motor website.`
  }
};
// Tajuk & description ikut carian sebenar Search Console (Wan, 8 Dec 2026): /en/rebate/ kedudukan 7.5, 152 impresi, CTR 0.7%.
// Orang cari "yaris cross rebate", "rebate hilux", "vios", jadi tajuk sebut model popular dan description papar nilai promo
// model itu terus dari data Toyota (rebate.json) setiap bulan. Model yang tiada promo bulan itu dilangkau.
const SEO_PICKS = [["VIOS", "Vios"], ["YARIS CROSS", "Yaris Cross"], ["HILUX", "Hilux"], ["COROLLA CROSS", "Corolla Cross"], ["CAMRY", "Camry"]];
const SEO_T = {
  ms: {
    kind: { upto: "sehingga", from: "dari" },
    title: (mo, names) => `Rebate Toyota ${mo} Malaysia: ${names.join(", ")} | Wan Jasni`,
    desc: (mo, list, n) => `Promo Toyota ${mo} di Semenanjung: ${list.join(", ")}. Semua ${n} model + harga OTR. Tertakluk pada terma dan syarat.`
  },
  en: {
    kind: { upto: "up to", from: "from" },
    title: (mo, names) => `Toyota Rebate ${mo} Malaysia: ${names.join(", ")} | Wan Jasni`,
    desc: (mo, list, n) => `${mo} Toyota promos, Peninsular Malaysia: ${list.join(", ")}. All ${n} models + OTR price. T&C apply.`
  }
};
function seoMeta(lang, mo, rows) {
  const L = SEO_T[lang], got = SEO_PICKS.map(([k, label]) => [label, rows.find(r => norm(r.title) === k)]).filter(p => p[1]);
  if (got.length < 3) return null; // terlalu sedikit model popular berpromo: guna tajuk asal
  const names = got.filter(p => p[0] !== "Corolla Cross").map(p => p[0]).slice(0, 4);
  const list = got.map(([label, r]) => `${label} ${L.kind[r.kind] || L.kind.upto} ${rm(r.amount)}`);
  return { title: L.title(mo, names), desc: L.desc(mo, list, rows.length) };
}
export const rebateText = (lang, mo) => S[lang].link(mo);

// jubin Toyota + varian & model laman yang sepadan, nilai tertinggi dahulu
export function rebateRows(R, D) {
  return R.tiles.map(t => {
    const key = norm(t.title);
    const hits = D.models.flatMap(m => m.grades.filter(g => gradeKey(m, g) === key).map(g => ({ m, g })));
    const model = hits[0]?.m || [...D.models].sort((a, b) => b.name.length - a.name.length).find(m => key === norm(m.name) || key.startsWith(norm(m.name) + " "));
    return { ...t, name: nice(t.title), id: slug(t.title), model, grades: hits.map(h => h.g) };
  }).sort((a, b) => b.amount - a.amount);
}

export function rebatePage(lang, R, D, ctx, helpers) {
  const { shell, esc, waBtn, crumbs, home, navHome, month, fmtDate, priceUrl, listUrl, css, loanUrl } = helpers;
  const T = S[lang], mo = month(R.month), date = fmtDate(R.checkedAt), rows = rebateRows(R, D);
  const max = rm(rows[0].amount), top = rows.filter(r => r.amount === rows[0].amount).map(r => r.name).join(", ");
  const faq = T.faq({ mo, n: rows.length, max, top, date });
  const seo = seoMeta(lang, mo, rows);
  const worth = r => `${rm(r.amount)}*${r.extra ? ` <small>${esc(lang === "en" ? r.extra.replace("Rebate RM5,000 + Aerokit percuma bernilai", "RM5,000 rebate + free aerokit worth") : r.extra)}</small>` : ""}`;
  const summary = rows.map(r => `<tr><th scope="row"><a href="#${r.id}">${esc(r.name)}</a></th><td><small>${T[r.kind]}</small><b>${worth(r)}</b></td></tr>`).join("\n");
  const cards = rows.map(r => `<article class="rb-card" id="${r.id}">
  <div class="rb-head">${r.model ? `<img src="/${esc(r.model.cut)}" alt="Toyota ${esc(r.name)}" loading="lazy" width="300" height="125">` : ""}
    <div><h3>Toyota ${esc(r.name)}</h3><p class="rb-worth"><small>${T[r.kind]}</small><b>${worth(r)}</b></p></div></div>
  ${r.note ? `<p class="rb-note">${T.toyotaNote}: <span lang="en">${esc(r.note)}</span></p>` : ""}
  ${r.grades.length ? `<div class="p-table"><table><thead><tr><th scope="col">${T.thVar}</th><th scope="col">${T.thPrice}</th></tr></thead><tbody>${r.grades.map(g => `<tr><th scope="row">${esc(g.name)}</th><td>${rm(g.price)}</td></tr>`).join("")}</tbody></table></div>` : ""}
  <div class="p-actions">${r.model ? `<a class="p-btn p-blue" href="${priceUrl(r.model.id)}">${T.priceBtn(esc(r.model.name))}</a>` : ""}${waBtn(T.waAsk(r.name, mo), T.ask(r.model ? esc(r.model.name) : esc(r.name)))}</div>
</article>`).join("\n");
  const listed = new Set(rows.map(r => r.model?.id));
  const none = D.models.filter(m => !listed.has(m.id));

  const body = `<nav class="p-crumb" aria-label="Breadcrumb"><a href="${home}">${navHome}</a> › <span>${T.crumb}</span></nav>
<section class="p-hero">
  <p class="p-eye">${T.eye(date)}</p>
  <h1>${T.h1(esc(mo))}</h1>
  <p class="p-upd-under"><span class="p-upd">${T.upd(date)}</span></p>
  <p class="p-lead">${T.lead(esc(mo), rows.length, max, esc(top))}</p>
  <p class="rb-stale" id="rbStale" data-month="${esc(R.month)}" hidden>${T.stale}</p>
</section>
<aside class="rb-info" role="note"><b>${T.noteH}</b><p>${T.note}</p></aside>
<section>
  <h2>${T.sumH}</h2>
  <div class="p-table"><table><thead><tr><th scope="col">${T.thModel}</th><th scope="col">${T.worth}*</th></tr></thead><tbody>
${summary}
</tbody></table></div>
</section>
<section class="rb-cards">
${cards}
</section>
${none.length ? `<section>
  <h2>${T.noneH}</h2>
  <p class="p-note">${T.none(esc(mo), date)}</p>
  <ul class="rb-none">${none.map(m => `<li><a href="${priceUrl(m.id)}">Toyota ${esc(m.name)}</a></li>`).join("")}</ul>
</section>` : ""}
<section>
  <h2>${T.faqH(esc(mo))}</h2>
  ${faq.map(([q, a], i) => `<details${i === 0 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("\n  ")}
  <div class="p-actions"><a class="p-btn p-ghost" href="${listUrl}">${T.all}</a>${loanUrl ? `<a class="p-btn p-ghost" href="${loanUrl}">${T.loan}</a>` : ""}</div>
  <p class="rb-src"><a href="${esc(R.source)}" target="_blank" rel="noopener">${T.source}</a></p>
</section>`;

  // amaran bila bulan kalendar sudah lepas bulan data (halaman statik, jadi disemak dalam pelayar)
  const scripts = `<script>(function(){var e=document.getElementById("rbStale");if(!e)return;var p=e.dataset.month.split(" "),m="January February March April May June July August September October November December".split(" ").indexOf(p[0]),n=new Date();if(m>=0&&(n.getFullYear()*12+n.getMonth())>(+p[1]*12+m))e.hidden=false;})();</script>\n`;
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  return shell(lang, {
    title: seo ? seo.title : T.title(mo), desc: seo ? seo.desc : T.desc(mo, rows.length, max, date), body, scripts, bodyClass: "rb-page", cur: "pl", foot: T.foot(date),
    paths: { ms: rebateUrl("ms"), en: rebateUrl("en") }, head: `<link rel="stylesheet" href="/rebate.css?v=${css}">\n`,
    jsonld: [crumbs([[navHome, home], [T.crumb, rebateUrl(lang)]]), faqLd], date, waMsg: T.waGeneral(mo), v: ctx.v
  });
}
