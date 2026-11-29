// Halaman harga service berkala dalam teks: /service/<model>/ (BM) dan /en/service/<model>/ (EN).
// Data: data/service.json (dijana scripts/service.py daripada PDF Maxcheck rasmi). Dipanggil oleh scripts/seo.mjs.
// Istilah ikut Maxcheck 100% (Compulsory 1st Service, Advance, Package Price, nama alat ganti); nota Toyota kekal ayat asal.
export const serviceUrl = (lang, id) => `${lang === "ms" ? "" : "/en"}/service/${id}/`;

const FIND = "https://www.toyota.com.my/en/contact-us/find-a-dealer.html?service=services";
const money = n => "RM" + n.toLocaleString("en-MY", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
const cents = n => (n ? "RM" + n.toLocaleString("en-MY", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "–");
const km = n => n.toLocaleString("en-MY") + "km";
// beza besar antara Total Ala Carte dan Package Price: dipapar ikut PDF, tetapi pembaca diminta sahkan
const GAP = 20;
const ORDER = { c1: 0, c2: 1, adv: 2, advplus: 3, basic: 4 };

const S = {
  ms: {
    crumb: n => `Harga service ${n}`,
    title: (n, y) => `Harga Service Toyota ${n} ${y}: Ikut Jarak (km) | Wan Jasni`,
    desc: (n, code, lo, hi, date) => `Harga service berkala Toyota ${n} dari 1,000km sampai 200,000km, ikut kod model. ${code}: Package Price ${lo} hingga ${hi}. Rujukan Maxcheck Toyota Malaysia, semakan ${date}.`,
    eye: d => `Toyota Maxcheck · Dikemas kini: ${d}`,
    h1: (n, y) => `Harga service Toyota ${n} ${y}`,
    lead: (n, label, code, lo, hi, eff) => `Untuk <b>${label} (kod ${code})</b>, Package Price service berkala dari <b>${lo}</b> hingga <b>${hi}</b> ikut jarak (Synthetic Formulation). Jadual Toyota berkuat kuasa ${eff}.`,
    noteH: "Nota penting",
    note: "Harga di halaman ini berdasarkan jadual Toyota Maxcheck, untuk rujukan sahaja. Sila sahkan jumlah akhir dengan Service Advisor di Toyota Service Centre. Halaman ini dikendalikan oleh Sales Advisor Toyota, bukan Service Advisor.",
    pick: "Pilih kod model kereta awak",
    unsure: "Tak pasti kod model? Tanya Toyota Service Centre awak sebelum ikut harga di bawah.",
    stale: "Toyota dah keluarkan jadual yang lebih baru dan harga teks di bawah belum disemak semula. Sila rujuk jadual gambar Maxcheck terkini.",
    byKm: "Harga ikut jarak",
    byKmHint: "Ikut mana yang sampai dulu: bulan atau jarak. Tak termasuk item dalam “Keperluan service lain”.",
    thKm: "Jarak / umur", swipe: "Skrin kecil: leret jadual ke tepi untuk tengok semua pakej.", thPack: "Pakej", mths: m => `${m} bulan`,
    inside: "Apa yang termasuk dalam setiap pakej",
    thItem: "Item", thUnit: "Unit Price", thQty: "Qty", yes: "Termasuk", no: "Tak termasuk",
    extra: "Keperluan service lain (kos tambahan)", extraHint: "Nota di bawah ialah ayat asal Toyota.",
    total: "TOTAL AMOUNT", pkg: "Package Price", tblNote: "Nota Toyota",
    gap: (pk, price, ala) => `Dalam PDF Toyota, ${pk} bagi jadual ini ialah Package Price ${price} sedangkan Total Ala Carte Price ${ala}. Angka di sini ikut PDF; sahkan dengan Toyota Service Centre.`,
    sheet: "Tengok jadual gambar (Maxcheck)", pdf: "PDF asal Toyota", price: n => `Harga beli Toyota ${n}`,
    faqH: n => `Soalan pasal service Toyota ${n}`,
    qAt: (n, k) => `Berapa harga service Toyota ${n} ${k}?`,
    aAt: (n, code, k, pack, price, fulls, mth, eff) => `Untuk Toyota ${n} kod ${code}, service ${k} (atau ${mth} bulan, mana yang sampai dulu) ialah pakej ${pack}: Package Price ${price} (Synthetic Formulation); ${fulls}. Ikut jadual Maxcheck berkuat kuasa ${eff}. Tak termasuk keperluan service lain, dan harga boleh berubah.`,
    qFirst: n => `Bila service pertama Toyota ${n}?`,
    aFirst: (code, mth, k, labour) => `Untuk kod ${code}, Compulsory 1st Service pada ${mth} bulan atau ${k}, mana yang sampai dulu.${labour ? "" : " Dalam jadual Toyota, Labour Amount untuk servis ini Free; alat ganti dan cecair tetap dikenakan bayaran."}`,
    ctaH: n => `Ada soalan pasal Toyota ${n}?`, ctaP: "WhatsApp Wan Jasni. Untuk tempahan slot service, hubungi Toyota Service Centre.", find: "Cari Toyota Service Centre",
    waMsg: n => `Salam Wan Jasni, saya nak tanya pasal service Toyota ${n}.`,
    foot: date => `*Harga boleh berubah bila-bila masa dari tarikh laman ini dikemas kini. Harga service ikut jadual Maxcheck di laman Toyota Malaysia (semakan ${date}), tertakluk pada perubahan oleh Toyota tanpa notis. Jumlah sebenar boleh berbeza ikut keadaan kereta, kuantiti cecair dan kerja tambahan; sahkan dengan Toyota Service Centre. Ini laman peribadi Wan Jasni, bukan laman rasmi UMW Toyota Motor.`,
    link: n => `Harga service ${n}`
  },
  en: {
    crumb: n => `${n} service price`,
    title: (n, y) => `Toyota ${n} Service Price ${y} by Mileage | Wan Jasni`,
    desc: (n, code, lo, hi, date) => `Toyota ${n} periodic service prices from 1,000km to 200,000km by model code. ${code}: package price ${lo} to ${hi}. Based on Toyota Malaysia Maxcheck, checked ${date}.`,
    eye: d => `Toyota Maxcheck · Updated: ${d}`,
    h1: (n, y) => `Toyota ${n} service price ${y}`,
    lead: (n, label, code, lo, hi, eff) => `For the <b>${label} (code ${code})</b>, the periodic service Package Price ranges from <b>${lo}</b> to <b>${hi}</b> depending on mileage (Synthetic Formulation). Toyota's schedule is effective ${eff}.`,
    noteH: "Important note",
    note: "Prices on this page are based on the Toyota Maxcheck schedule and are for reference only. Please confirm the final amount with your Service Advisor at a Toyota Service Centre. This page is run by a Toyota Sales Advisor, not a Service Advisor.",
    pick: "Choose your model code",
    unsure: "Not sure of your model code? Ask your Toyota Service Centre before relying on the prices below.",
    stale: "Toyota has released a newer schedule and the text prices below have not been re-checked yet. Please see the latest Maxcheck sheet images.",
    byKm: "Price by mileage",
    byKmHint: "Whichever comes first: age or mileage. Excludes the items under “Other service requirements”.",
    thKm: "Mileage / age", swipe: "Small screen: swipe the table sideways to see every package.", thPack: "Package", mths: m => `${m} month${m > 1 ? "s" : ""}`,
    inside: "What each package includes",
    thItem: "Item", thUnit: "Unit Price", thQty: "Qty", yes: "Included", no: "Not included",
    extra: "Other service requirements (extra cost)", extraHint: "The notes below are Toyota's own wording.",
    total: "TOTAL AMOUNT", pkg: "Package Price", tblNote: "Toyota's note",
    gap: (pk, price, ala) => `In Toyota's PDF, ${pk} on this sheet has a Package Price of ${price} while the Total Ala Carte Price is ${ala}. The figure here follows the PDF; please confirm it with your Toyota Service Centre.`,
    sheet: "See the sheet image (Maxcheck)", pdf: "Toyota's original PDF", price: n => `Toyota ${n} car prices`,
    faqH: n => `Toyota ${n} service questions`,
    qAt: (n, k) => `How much is the Toyota ${n} ${k} service?`,
    aAt: (n, code, k, pack, price, fulls, mth, eff) => `For the Toyota ${n} code ${code}, the ${k} service (or ${mth} months, whichever comes first) is the ${pack} package: Package Price ${price} (Synthetic Formulation); ${fulls}. Based on the Maxcheck schedule effective ${eff}. Other service requirements are not included, and prices may change.`,
    qFirst: n => `When is the first Toyota ${n} service?`,
    aFirst: (code, mth, k, labour) => `For code ${code}, the Compulsory 1st Service is at ${mth} month${mth > 1 ? "s" : ""} or ${k}, whichever comes first.${labour ? "" : " Toyota's schedule shows the Labour Amount for it as Free; parts and fluids are still charged."}`,
    ctaH: n => `Questions about the Toyota ${n}?`, ctaP: "WhatsApp Wan Jasni. To book a service slot, contact a Toyota Service Centre.", find: "Find a Toyota Service Centre",
    waMsg: n => `Hi Wan Jasni, I'd like to ask about servicing a Toyota ${n}.`,
    foot: date => `*Prices may change at any time after the date this site was updated. Service prices follow the Maxcheck schedule on the Toyota Malaysia website (checked ${date}), subject to change by Toyota without notice. The actual bill may differ with the car's condition, fluid quantity and extra work; confirm with a Toyota Service Centre. This site is run personally by a sales advisor and is not an official UMW Toyota Motor website.`,
    link: n => `${n} service price`
  }
};
export const serviceLinkText = (lang, n) => S[lang].link(n);

const slug = v => `kod-${v.code}-${v.page}`.toLowerCase().replace(/[^a-z0-9-]+/g, "-");
const mileageRows = v => v.packages.flatMap(p => p.intervals.map(([m, k]) => ({ m, k, p }))).sort((a, b) => a.k - b.k);

function variantBlock(lang, v, helpers) {
  const T = S[lang], { esc } = helpers;
  const fullHeads = v.fullLabels.map(l => `<th scope="col">${esc(l)}</th>`).join("");
  const byKm = mileageRows(v).map(({ m, k, p }) => `<tr><th scope="row">${km(k)}<small>${T.mths(m)}</small></th><td><span class="sv-tag sv-${p.key}">${esc(p.name)}</span></td><td><b>${money(p.price)}</b></td>${p.full.map(f => `<td>${money(f)}</td>`).join("")}</tr>`).join("\n");
  const packs = [...v.packages].sort((a, b) => ORDER[a.key] - ORDER[b.key]);
  const at = p => v.packages.indexOf(p);
  const items = v.items.map(it => `<tr><th scope="row">${esc(it.name)}<small>${T.thUnit} ${cents(it.unit)} · ${T.thQty} ${it.qty}</small></th>${packs.map(p => it.on[at(p)] ? `<td class="sv-y"><span aria-hidden="true">✓</span><span class="p-sr">${T.yes}</span></td>` : `<td class="sv-n"><span aria-hidden="true">–</span><span class="p-sr">${T.no}</span></td>`).join("")}</tr>`).join("\n");
  const sum = (label, f, cls = "") => `<tr class="sv-sum ${cls}"><th scope="row">${label}</th>${packs.map(p => `<td>${f(p)}</td>`).join("")}</tr>`;
  const totals = [
    sum("Total Parts Amount", p => cents(p.parts)),
    sum("Labour Amount", p => (p.labour ? cents(p.labour) : "Free")),
    sum("Service Tax (8%)", p => cents(p.tax)),
    sum("Total Ala Carte Price", p => cents(p.ala)),
    sum("Package Price", p => money(p.price), "sv-pk"),
    ...v.fullLabels.map((l, i) => sum(esc(l), p => money(p.full[i])))
  ].join("\n");
  const gaps = v.packages.filter(p => p.ala - p.price > GAP).map(p => `<p class="sv-warn">${T.gap(esc(p.name), money(p.price), cents(p.ala))}</p>`).join("");
  const extras = v.extras.map(t => `<div class="sv-extra"><p><b>${T.tblNote}:</b> <span lang="en">${esc(t.note)}</span></p><div class="p-table"><table><tbody>
${t.rows.map(r => `<tr><th scope="row">${esc(r.name)}${r.qty ? `<small>${T.thUnit} ${cents(r.unit)} · ${T.thQty} ${r.qty}</small>` : ""}</th><td>${cents(r.total)}</td></tr>`).join("")}
<tr class="sv-sum"><th scope="row">${T.total}</th><td>${cents(t.total)}</td></tr>${t.package ? `<tr class="sv-sum sv-pk"><th scope="row">${T.pkg}</th><td>${money(t.package)}</td></tr>` : ""}
</tbody></table></div></div>`).join("\n");
  return `<h3>${T.byKm}</h3>
<p class="p-note">${T.byKmHint}</p>
<div class="p-table sv-km"><table><thead><tr><th scope="col">${T.thKm}</th><th scope="col">${T.thPack}</th><th scope="col">Synthetic Formulation</th>${fullHeads}</tr></thead><tbody>
${byKm}
</tbody></table></div>
${gaps}
<h3>${T.inside}</h3>
<p class="p-note sv-swipe">${T.swipe}</p>
<div class="p-table sv-in"><table><thead><tr><th scope="col">${T.thItem}</th>${packs.map(p => `<th scope="col">${esc(p.name)}</th>`).join("")}</tr></thead><tbody>
${items}
${totals}
</tbody></table></div>
<h3>${T.extra}</h3>
<p class="p-note">${T.extraHint}</p>
${extras}
${v.notes.length ? `<ul class="sv-notes" lang="en">${v.notes.map(n => `<li>${esc(n)}</li>`).join("")}</ul>` : ""}`;
}

export function servicePage(lang, id, m, ctx, helpers) {
  const { shell, esc, waBtn, crumbs, ld, home, navHome, effective, fmtDate, stale, priceUrl, css } = helpers;
  const T = S[lang], n = m.name, first = m.variants[0], date = fmtDate(m.checkedAt);
  const prices = first.packages.map(p => p.price), lo = money(Math.min(...prices)), hi = money(Math.max(...prices));
  const eff = effective(first.effective), sheetUrl = `/maxcheck/${lang === "ms" ? "?lang=bm&" : "?"}model=${m.mx}`;

  const at = k => mileageRows(first).find(r => r.k === k);
  const faq = [10000, 20000, 40000, 80000, 100000].map(at).filter(Boolean).map(({ m: mth, k, p }) =>
    [T.qAt(n, km(k)), T.aAt(n, first.code, km(k), p.name, money(p.price), first.fullLabels.map((l, i) => `${money(p.full[i])} (${l})`).join("; "), mth, eff)]);
  const c1 = first.packages.find(p => p.key === "c1");
  if (c1) faq.unshift([T.qFirst(n), T.aFirst(first.code, c1.intervals[0][0], km(c1.intervals[0][1]), c1.labour)]);

  const jump = m.variants.map(v => `<a href="#${slug(v)}"><b>${esc(v.code)}</b><span>${esc(v.label)}</span></a>`).join("");
  const blocks = m.variants.map((v, i) => {
    const head = `${esc(v.label)} <span class="sv-code">${esc(v.code)}</span>`;
    return i === 0
      ? `<section id="${slug(v)}" class="sv-var"><h2>${head}</h2>\n${variantBlock(lang, v, helpers)}</section>`
      : `<details id="${slug(v)}" class="sv-var sv-old"><summary><h2>${head}</h2></summary>\n${variantBlock(lang, v, helpers)}</details>`;
  }).join("\n");

  const body = `<nav class="p-crumb" aria-label="Breadcrumb"><a href="${home}">${navHome}</a> › <a href="${lang === "ms" ? "/maxcheck/?lang=bm" : "/maxcheck/"}">Maxcheck</a> › <span>${T.crumb(esc(n))}</span></nav>
<section class="p-hero">
  <p class="p-eye">${T.eye(date)}</p>
  <h1>${T.h1(esc(n), ctx.year)}</h1>
  <p class="p-lead">${T.lead(esc(n), esc(first.label), esc(first.code), lo, hi, eff)}</p>
  <div class="p-actions sv-center"><a class="p-btn p-ghost" href="${sheetUrl}">${T.sheet}</a><a class="p-btn p-ghost" href="${esc(m.pdf)}" target="_blank" rel="noopener">${T.pdf}</a>${priceUrl ? `<a class="p-btn p-blue" href="${priceUrl}">${T.price(esc(n))}</a>` : ""}</div>
  ${stale ? `<p class="sv-warn">${T.stale}</p>` : ""}
</section>
<aside class="sv-note" role="note"><b>${T.noteH}</b><p>${T.note}</p></aside>
<nav class="sv-pick" aria-label="${T.pick}"><h2>${T.pick}</h2><div>${jump}</div><p class="p-note">${T.unsure}</p></nav>
${blocks}
<section>
  <h2>${T.faqH(esc(n))}</h2>
  ${faq.map(([q, a], i) => `<details${i === 0 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("\n  ")}
</section>
<section class="p-cta">
  <h2>${T.ctaH(esc(n))}</h2>
  <p>${T.ctaP}</p>
  ${waBtn(T.waMsg(n), "WhatsApp Wan Jasni")}
  <p class="sv-find"><a href="${FIND}" target="_blank" rel="noopener">${T.find} ›</a></p>
</section>`;

  // pautan "pilih kod" buka kad generasi lama yang tertutup
  const scripts = `<script>(function(){function o(){var e=location.hash&&document.getElementById(location.hash.slice(1));if(e&&e.tagName==="DETAILS"){e.open=true;e.scrollIntoView();}}addEventListener("hashchange",o);o();})();</script>\n`;
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  return shell(lang, {
    title: T.title(n, ctx.year), desc: T.desc(n, first.code, lo, hi, date), body, scripts, bodyClass: "sv-page", cur: "mx", foot: T.foot(date),
    paths: { ms: serviceUrl("ms", id), en: serviceUrl("en", id) }, head: `<link rel="stylesheet" href="/service.css?v=${css}">\n`,
    jsonld: [crumbs([[navHome, home], ["Maxcheck", "/maxcheck/"], [T.crumb(n), serviceUrl(lang, id)]]), faqLd], date, waMsg: T.waMsg(n), v: ctx.v
  });
}
