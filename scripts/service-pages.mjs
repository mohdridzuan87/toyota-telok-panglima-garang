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
const ORDER = { c1: 0, c2: 1, adv: 2, advplus: 3, basic: 4, s1: 0, sa: 5, sb: 6, sc: 7, sd: 8, se: 9 };
export const serviceHubUrl = lang => `${lang === "ms" ? "" : "/en"}/service/`;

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
    hubCrumb: "Harga service",
    hubTitle: y => `Harga Service Toyota ${y}: Semua Model Ikut Jarak | Wan Jasni`,
    hubDesc: (n, date) => `Harga service berkala ${n} model Toyota ikut jarak dan kod model: Vios, Yaris, Corolla, Camry, Hilux, Fortuner, HEV, EV dan lain-lain. Rujukan Toyota Maxcheck, semakan ${date}.`,
    hubH1: y => `Harga service Toyota ${y}`,
    hubLead: "Tekan gambar kereta awak untuk tengok harga service berkala ikut jarak.",
    hubLink: "Harga service ikut kereta",
    related: "Model berkaitan",
    imgOnly: "Untuk kod model ini, sila rujuk jadual rasmi Toyota di bawah. Angka dalam PDF tak lulus semakan automatik kami, jadi kami tak taip semula harganya.",
    zoom: "Tekan gambar untuk besarkan", sheetAlt: (n, code) => `Jadual service Maxcheck Toyota ${n} ${code}`,
    odd: (pk, ticked, parts) => `Dalam PDF Toyota, item bertanda ✓ untuk ${pk} berjumlah ${ticked}, tetapi Total Parts Amount ditulis ${parts}. Harga di sini ikut angka dalam PDF. Untuk senarai alat ganti, rujuk jadual rasmi di bawah dan sahkan dengan Service Advisor.`,
    extraImg: "Rujuk bahagian “Other Service Requirement” dalam jadual rasmi di bawah.",
    applies: "Nota Toyota: untuk",
    leadAla: (n, label, code, lo, hi, eff) => `Untuk <b>${label}${code}</b>, Total Ala Carte Price service berkala dari <b>${lo}</b> hingga <b>${hi}</b> ikut jarak. Jadual Toyota berkuat kuasa ${eff}.`,
    leadImg: n => `Jadual service berkala Maxcheck untuk Toyota ${n}.`,
    descImg: (n, date) => `Jadual service berkala Maxcheck Toyota ${n} ikut kod model. Rujukan Toyota Malaysia, semakan ${date}.`,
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
    hubCrumb: "Service price",
    hubTitle: y => `Toyota Service Price ${y} Malaysia: Every Model by Mileage | Wan Jasni`,
    hubDesc: (n, date) => `Periodic service prices for ${n} Toyota models by mileage and model code: Vios, Yaris, Corolla, Camry, Hilux, Fortuner, HEV, EV and more. Based on Toyota Maxcheck, checked ${date}.`,
    hubH1: y => `Toyota service price ${y}`,
    hubLead: "Tap your car to see its periodic service price by mileage.",
    hubLink: "Service price by car",
    related: "Related models",
    imgOnly: "For this model code, please see Toyota's official sheet below. The figures in the PDF did not pass our automatic checks, so we have not retyped them.",
    zoom: "Tap the image to enlarge", sheetAlt: (n, code) => `Toyota ${n} ${code} Maxcheck service schedule`,
    odd: (pk, ticked, parts) => `In Toyota's PDF, the items ticked for ${pk} add up to ${ticked}, but the Total Parts Amount is printed as ${parts}. The prices here follow the PDF. For the parts list, see the official sheet below and confirm with your Service Advisor.`,
    extraImg: "See “Other Service Requirement” on the official sheet below.",
    applies: "Toyota's note: applies to",
    leadAla: (n, label, code, lo, hi, eff) => `For the <b>${label}${code}</b>, the periodic service Total Ala Carte Price ranges from <b>${lo}</b> to <b>${hi}</b> depending on mileage. Toyota's schedule is effective ${eff}.`,
    leadImg: n => `Maxcheck periodic service schedule for the Toyota ${n}.`,
    descImg: (n, date) => `Toyota ${n} Maxcheck periodic service schedule by model code. Based on Toyota Malaysia, checked ${date}.`,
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

const slug = v => `kod-${v.code || "jadual"}-${v.page}`.toLowerCase().replace(/[^a-z0-9-]+/g, "-");
const mileageRows = v => v.packages.flatMap(p => p.intervals.map(([m, k]) => ({ m, k, p }))).sort((a, b) => a.k - b.k);
const priceOf = p => (p.price == null ? p.ala : p.price); // jadual EV & GR tiada Package Price
const priceHead = v => (v.packages[0].price == null ? "Total Ala Carte Price" : v.base || "Package Price");
const codeTag = (v, esc) => (v.code ? ` <span class="sv-code">${esc(v.code)}</span>` : "");

// gambar jadual rasmi (dijana scripts/maxcheck.py), dipapar bila teks tak boleh disahkan
const sheetImg = (T, name, v, esc) => `<figure class="sv-sheet"><a href="/${esc(v.img)}" target="_blank" rel="noopener"><img src="/${esc(v.img)}" alt="${esc(T.sheetAlt(name, v.code))}" width="${v.w}" height="${v.h}" loading="lazy"></a><figcaption>${T.zoom}</figcaption></figure>`;

function extrasBlock(T, name, v, esc, imgShown) {
  if (v.extras === null) return `<h3>${T.extra}</h3>\n<p class="p-note">${T.extraImg}</p>\n${imgShown ? "" : sheetImg(T, name, v, esc)}`;
  if (!v.extras.length && !v.notes.length) return "";
  const tables = v.extras.map(t => `<div class="sv-extra"><p><b>${T.tblNote}:</b> <span lang="en">${esc(t.note)}</span></p><div class="p-table"><table><tbody>
${t.rows.map(r => `<tr><th scope="row">${esc(r.name)}${r.qty ? `<small>${T.thUnit} ${cents(r.unit)} · ${T.thQty} ${r.qty}</small>` : ""}</th><td>${cents(r.total)}</td></tr>`).join("")}
<tr class="sv-sum"><th scope="row">${T.total}</th><td>${cents(t.total)}</td></tr>${t.package ? `<tr class="sv-sum sv-pk"><th scope="row">${T.pkg}</th><td>${money(t.package)}</td></tr>` : ""}
</tbody></table></div></div>`).join("\n");
  return `<h3>${T.extra}</h3>
<p class="p-note">${T.extraHint}</p>
${tables}
${v.notes.length ? `<ul class="sv-notes" lang="en">${v.notes.map(n => `<li>${esc(n)}</li>`).join("")}</ul>` : ""}`;
}

function variantBlock(lang, name, v, esc) {
  const T = S[lang];
  const applies = v.note ? `<p class="sv-applies">${T.applies} <span lang="en">${esc(v.note)}</span></p>` : "";
  if (!v.ok) return `${applies}<p class="sv-warn">${T.imgOnly}</p>\n${sheetImg(T, name, v, esc)}`;
  const hasPk = v.packages[0].price != null, odd = v.odd || [];
  const fullHeads = v.fullLabels.map(l => `<th scope="col">${esc(l)}</th>`).join("");
  const byKm = mileageRows(v).map(({ m, k, p }) => `<tr><th scope="row">${km(k)}<small>${T.mths(m)}</small></th><td><span class="sv-tag sv-${p.key}">${esc(p.name)}</span></td><td><b>${money(priceOf(p))}</b></td>${p.full.map(f => `<td>${money(f)}</td>`).join("")}</tr>`).join("\n");
  const packs = [...v.packages].sort((a, b) => ORDER[a.key] - ORDER[b.key]);
  const at = p => v.packages.indexOf(p);
  const tick = (it, p) => {
    const n = it.per && it.per[at(p)];
    return it.on[at(p)] ? `<td class="sv-y"><span aria-hidden="true">✓</span><span class="p-sr">${T.yes}</span>${n ? `<small>×${n}</small>` : ""}</td>` : `<td class="sv-n"><span aria-hidden="true">–</span><span class="p-sr">${T.no}</span></td>`;
  };
  const items = odd.length ? "" : v.items.map(it => `<tr><th scope="row">${esc(it.name)}<small>${T.thUnit} ${cents(it.unit)} · ${T.thQty} ${it.qty}</small></th>${packs.map(p => tick(it, p)).join("")}</tr>`).join("\n");
  const sum = (label, f, cls = "") => `<tr class="sv-sum ${cls}"><th scope="row">${label}</th>${packs.map(p => `<td>${f(p)}</td>`).join("")}</tr>`;
  const totals = [
    sum("Total Parts Amount", p => cents(p.parts)),
    sum("Labour Amount", p => (p.labour ? cents(p.labour) : "Free")),
    sum("Service Tax (8%)", p => cents(p.tax)),
    sum("Total Ala Carte Price", p => cents(p.ala), hasPk ? "" : "sv-pk"),
    ...(hasPk ? [sum("Package Price", p => money(p.price), "sv-pk")] : []),
    ...v.fullLabels.map((l, i) => sum(esc(l), p => money(p.full[i])))
  ].join("\n");
  const gaps = hasPk ? v.packages.filter(p => p.ala - p.price > GAP).map(p => `<p class="sv-warn">${T.gap(esc(p.name), money(p.price), cents(p.ala))}</p>`).join("") : "";
  const odds = odd.map(o => `<p class="sv-warn">${T.odd(esc(o.name), cents(o.ticked), cents(o.parts))}</p>`).join("");
  return `${applies}<h3>${T.byKm}</h3>
<p class="p-note">${T.byKmHint}</p>
<div class="p-table sv-km"><table><thead><tr><th scope="col">${T.thKm}</th><th scope="col">${T.thPack}</th><th scope="col">${esc(priceHead(v))}</th>${fullHeads}</tr></thead><tbody>
${byKm}
</tbody></table></div>
${gaps}${odds}
<h3>${T.inside}</h3>
<p class="p-note sv-swipe">${T.swipe}</p>
<div class="p-table sv-in"><table><thead><tr><th scope="col">${T.thItem}</th>${packs.map(p => `<th scope="col">${esc(p.name)}</th>`).join("")}</tr></thead><tbody>
${items}
${totals}
</tbody></table></div>
${odd.length ? sheetImg(T, name, v, esc) : ""}
${extrasBlock(T, name, v, esc, odd.length > 0)}`;
}

const noteBox = T => `<aside class="sv-note" role="note"><b>${T.noteH}</b><p>${T.note}</p></aside>`;

export function servicePage(lang, id, m, ctx, helpers) {
  const { shell, esc, waBtn, crumbs, home, navHome, effective, fmtDate, stale, priceUrl, related, css } = helpers;
  const T = S[lang], n = m.name, date = fmtDate(m.checkedAt);
  const first = m.variants.find(v => v.ok);
  const sheetUrl = `/maxcheck/${lang === "ms" ? "?lang=bm&" : "?"}model=${m.mx}`;
  let lead = T.leadImg(esc(n)), desc = T.descImg(n, date), faq = [];
  if (first) {
    const prices = first.packages.map(priceOf), lo = money(Math.min(...prices)), hi = money(Math.max(...prices));
    const eff = effective(first.effective), hasPk = first.packages[0].price != null;
    const codeText = first.code ? ` (${lang === "ms" ? "kod" : "code"} ${esc(first.code)})` : "";
    lead = hasPk && first.base ? T.lead(esc(n), esc(first.label), esc(first.code), lo, hi, eff).replace("Synthetic Formulation", esc(first.base))
      : hasPk ? T.lead(esc(n), esc(first.label), esc(first.code), lo, hi, eff).replace(" (Synthetic Formulation)", "")
        : T.leadAla(esc(n), esc(first.label), codeText, lo, hi, eff);
    desc = T.desc(n, first.code || n, lo, hi, date);
    if (!hasPk) desc = desc.replace(/package price|Package Price/, "Total Ala Carte Price");
    const allKm = m.variants.filter(v => v.ok).flatMap(v => mileageRows(v).map(r => r.k));
    desc = desc.replace("1,000km sampai 200,000km", `${km(Math.min(...allKm))} sampai ${km(Math.max(...allKm))}`).replace("1,000km to 200,000km", `${km(Math.min(...allKm))} to ${km(Math.max(...allKm))}`);
    const rows = mileageRows(first);
    let pick = [10000, 20000, 40000, 80000, 100000].map(k => rows.find(r => r.k === k)).filter(Boolean);
    if (!pick.length) pick = rows.slice(0, 4);
    faq = pick.map(({ m: mth, k, p }) => {
      const alts = first.fullLabels.map((l, i) => `${money(p.full[i])} (${l})`).join("; ");
      let a = T.aAt(n, first.code || first.label, km(k), p.name, money(priceOf(p)), alts, mth, eff);
      a = first.base && hasPk ? a.replace("Synthetic Formulation", first.base) : a.replace(" (Synthetic Formulation)", "");
      if (!hasPk) a = a.replace("Package Price", "Total Ala Carte Price");
      return [T.qAt(n, km(k)), a.replace(/; \./, ".").replace(/;\s*\./, ".")];
    });
    const c1 = first.packages.find(p => p.key === "c1");
    if (c1) faq.unshift([T.qFirst(n), T.aFirst(first.code || first.label, c1.intervals[0][0], km(c1.intervals[0][1]), c1.labour)]);
  }

  const many = m.variants.length > 1;
  const jump = m.variants.map(v => `<a href="#${slug(v)}"><b>${esc(v.code || v.label)}</b><span>${esc(v.label)}</span></a>`).join("");
  const blocks = m.variants.map((v, i) => {
    const head = `${esc(v.label)}${codeTag(v, esc)}`;
    return i === 0
      ? `<section id="${slug(v)}" class="sv-var"><h2>${head}</h2>\n${variantBlock(lang, n, v, esc)}</section>`
      : `<details id="${slug(v)}" class="sv-var sv-old"><summary><h2>${head}</h2></summary>\n${variantBlock(lang, n, v, esc)}</details>`;
  }).join("\n");
  const rel = related.length ? `<p class="sv-related"><b>${T.related}:</b> ${related.map(([name, url]) => `<a href="${url}">${esc(name)}</a>`).join("")}</p>` : "";

  const body = `<nav class="p-crumb" aria-label="Breadcrumb"><a href="${home}">${navHome}</a> › <a href="${serviceHubUrl(lang)}">${T.hubCrumb}</a> › <span>${esc(n)}</span></nav>
<section class="p-hero">
  <p class="p-eye">${T.eye(date)}</p>
  <h1>${T.h1(esc(n), ctx.year)}</h1>
  <p class="p-lead">${lead}</p>
  <div class="p-actions sv-center"><a class="p-btn p-ghost" href="${sheetUrl}">${T.sheet}</a><a class="p-btn p-ghost" href="${esc(m.pdf)}" target="_blank" rel="noopener">${T.pdf}</a>${priceUrl ? `<a class="p-btn p-blue" href="${priceUrl}">${T.price(esc(n))}</a>` : ""}</div>
  ${rel}
  ${stale ? `<p class="sv-warn">${T.stale}</p>` : ""}
</section>
${noteBox(T)}
${many ? `<nav class="sv-pick" aria-label="${T.pick}"><h2>${T.pick}</h2><div>${jump}</div><p class="p-note">${T.unsure}</p></nav>` : ""}
${blocks}
${faq.length ? `<section>
  <h2>${T.faqH(esc(n))}</h2>
  ${faq.map(([q, a], i) => `<details${i === 0 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("\n  ")}
</section>` : ""}
<section class="p-cta">
  <h2>${T.ctaH(esc(n))}</h2>
  <p>${T.ctaP}</p>
  ${waBtn(T.waMsg(n), "WhatsApp Wan Jasni")}
  <p class="sv-find"><a href="${serviceHubUrl(lang)}">${T.hubLink} ›</a> · <a href="${FIND}" target="_blank" rel="noopener">${T.find} ›</a></p>
</section>`;

  // pautan "pilih kod" buka kad generasi lama yang tertutup
  const scripts = `<script>(function(){function o(){var e=location.hash&&document.getElementById(location.hash.slice(1));if(e&&e.tagName==="DETAILS"){e.open=true;e.scrollIntoView();}}addEventListener("hashchange",o);o();})();</script>\n`;
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  return shell(lang, {
    title: T.title(n, ctx.year), desc, body, scripts, bodyClass: "sv-page", cur: "mx", foot: T.foot(date),
    paths: { ms: serviceUrl("ms", id), en: serviceUrl("en", id) }, head: `<link rel="stylesheet" href="/service.css?v=${css}">\n`,
    jsonld: [crumbs([[navHome, home], [T.hubCrumb, serviceHubUrl(lang)], [n, serviceUrl(lang, id)]]), ...(faq.length ? [faqLd] : [])], date, waMsg: T.waMsg(n), v: ctx.v
  });
}

// halaman gambar kereta: tekan gambar -> harga service model itu
export function serviceHub(lang, models, ctx, helpers) {
  const { shell, crumbs, home, navHome, fmtDate, grid, css, mxCss, homeUrl } = helpers;
  const T = S[lang], ids = Object.keys(models);
  const date = fmtDate(ids.map(i => models[i].checkedAt).sort().pop());
  const body = `<nav class="p-crumb" aria-label="Breadcrumb"><a href="${home}">${navHome}</a> › <span>${T.hubCrumb}</span></nav>
<section id="maxcheck">
  <div class="p-hero">
    <p class="p-eye">${T.eye(date)}</p>
    <h1>${T.hubH1(ctx.year)}</h1>
    <p class="p-lead">${T.hubLead}</p>
  </div>
  ${noteBox(T)}
  <div class="mx-powers">${grid}</div>
</section>`;
  const list = { "@context": "https://schema.org", "@type": "ItemList", itemListElement: ids.map((id, i) => ({ "@type": "ListItem", position: i + 1, name: `Toyota ${models[id].name}`, url: homeUrl + serviceUrl(lang, id) })) };
  return shell(lang, {
    title: T.hubTitle(ctx.year), desc: T.hubDesc(ids.length, date), body, bodyClass: "sv-page mx-page", cur: "mx", foot: T.foot(date),
    paths: { ms: serviceHubUrl("ms"), en: serviceHubUrl("en") }, head: `<link rel="stylesheet" href="/maxcheck.css?v=${mxCss}">\n<link rel="stylesheet" href="/service.css?v=${css}">\n`,
    jsonld: [crumbs([[navHome, home], [T.hubCrumb, serviceHubUrl(lang)]]), list], date, waMsg: T.waMsg("Toyota"), v: ctx.v
  });
}
export const serviceHubText = lang => S[lang].hubLink;
