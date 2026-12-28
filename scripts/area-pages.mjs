// Halaman kawasan: /toyota-banting/, /toyota-klang/, /toyota-shah-alam/, /toyota-sijangkang/, /toyota-jenjarom/ (BM) dan /en/toyota-<kawasan>/ (EN).
// Masa dan jarak ke showroom DIUKUR di Google Maps (kereta, 5 Disember 2026 malam Sabtu, trafik ringan); jangan ganti dengan angka tekaan.
// Dipanggil oleh scripts/seo.mjs.
export const AREAS = [
  { id: "banting", name: "Banting", min: 32, km: "23.0", route: "Route 5 (Jalan Klang–Banting)", alt: { min: 36, km: "22.6", route: "B124 dan Route 5" }, toll: false, near: ["sijangkang", "jenjarom"] },
  { id: "klang", name: "Klang", min: 28, km: "12.2", route: "Route 5 (Jalan Klang–Banting)", alt: { min: 29, km: "16.9", route: "Jalan Johan Setia (B10) dan Route 5" }, toll: false, near: ["shah-alam", "jenjarom"] },
  { id: "shah-alam", name: "Shah Alam", min: 26, km: "23.9", route: "Lebuhraya Kemuning–Shah Alam (E13) dan Lebuhraya Shah Alam (E5)", alt: { min: 35, km: "23.7", route: "E13 dan Jalan Sijangkang Utama" }, toll: true, near: ["klang", "sijangkang"] },
  { id: "sijangkang", name: "Sijangkang", min: 9, km: "4.5", route: "Jalan Sempadan Batu 7 dan Jalan Klang–Banting (Route 5)", alt: { min: 11, km: "5.8", route: "Jalan Batu 8 (B128) dan Route 5" }, toll: false, near: ["jenjarom", "banting"] },
  { id: "jenjarom", name: "Jenjarom", min: 21, km: "12.6", route: "Jalan Klang–Banting (Route 5)", alt: { min: 27, km: "13.9", route: "B130 dan Route 5" }, toll: false, near: ["sijangkang", "banting"] }
];
export const areaUrl = (lang, id) => `${lang === "ms" ? "" : "/en"}/toyota-${id}/`;
const byId = id => AREAS.find(a => a.id === id);
const mapsUrl = a => `https://www.google.com/maps/dir/${encodeURIComponent(a.name + ", Selangor").replace(/%20/g, "+")}/${encodeURIComponent("Toyota Panglima City Motor, Telok Panglima Garang").replace(/%20/g, "+")}`;

// ayat khas setiap kawasan (supaya halaman tak sama): konteks tempatan + gaya laluan
const LOCAL = {
  banting: {
    ms: { ctx: "Banting dan Telok Panglima Garang sama-sama dalam daerah Kuala Langat, jadi pelanggan dari Banting biasanya datang ikut jalan utama Route 5 ke arah Klang tanpa perlu masuk lebuh raya.", road: "Dari pekan Banting, ikut Jalan Klang–Banting (Route 5) ke arah Klang sehingga sampai Batu 8, Telok Panglima Garang. Google Maps tunjuk laluan ini sebagai paling cepat dengan trafik ringan." },
    en: { ctx: "Banting and Telok Panglima Garang are both in the Kuala Langat district, so customers from Banting usually come along the main Route 5 towards Klang without needing a highway.", road: "From Banting town, follow Jalan Klang–Banting (Route 5) towards Klang until Batu 8, Telok Panglima Garang. Google Maps shows this as the fastest route in light traffic." }
  },
  klang: {
    ms: { ctx: "Dari Klang, showroom terletak di selatan, kira-kira 12 km menyusur Route 5. Pelanggan Klang boleh tetapkan masa lawatan dengan Wan Jasni melalui WhatsApp dulu.", road: "Dari pusat Klang, ikut Route 5 (Jalan Klang–Banting) ke arah Banting sehingga Batu 8, Telok Panglima Garang. Laluan kedua melalui Jalan Johan Setia (B10) lebih panjang tetapi masa hampir sama." },
    en: { ctx: "From Klang the showroom is to the south, about 12 km along Route 5. Klang customers can set a visit time with Wan Jasni on WhatsApp first.", road: "From central Klang, take Route 5 (Jalan Klang–Banting) towards Banting until Batu 8, Telok Panglima Garang. The second route via Jalan Johan Setia (B10) is longer but takes about the same time." }
  },
  "shah-alam": {
    ms: { ctx: "Shah Alam ke showroom lebih kurang 24 km. Laluan terpantas guna lebuh raya dan dikenakan tol. Ada laluan alternatif melalui Jalan Sijangkang Utama yang lebih lama.", road: "Dari Shah Alam, laluan terpantas Google Maps ialah Lebuhraya Kemuning–Shah Alam (E13) kemudian Lebuhraya Shah Alam (E5), dan laluan ini ada tol. Alternatif melalui E13 dan Jalan Sijangkang Utama mengambil masa lebih lama; semak di Google Maps sama ada laluan itu melalui tol sebelum bertolak." },
    en: { ctx: "Shah Alam is about 24 km from the showroom. The fastest route uses highways and has tolls. There is a longer alternative via Jalan Sijangkang Utama.", road: "From Shah Alam, Google Maps' fastest route is the Kemuning–Shah Alam Highway (E13) then the Shah Alam Highway (E5), and this route has tolls. The alternative via the E13 and Jalan Sijangkang Utama takes longer; check Google Maps for tolls on that route before you leave." }
  },
  sijangkang: {
    ms: { ctx: "Sijangkang ialah kawasan paling dekat dengan showroom, hanya kira-kira 9 minit. Pelanggan dari Sijangkang mudah singgah bila dah tetapkan masa dengan Wan Jasni.", road: "Dari Sijangkang, ikut Jalan Sempadan Batu 7 kemudian masuk Jalan Klang–Banting (Route 5) ke Batu 8. Alternatif melalui Jalan Batu 8 (B128) pun sampai ke showroom yang sama." },
    en: { ctx: "Sijangkang is the closest area to the showroom, only about 9 minutes away. Customers from Sijangkang can drop by easily once they have set a time with Wan Jasni.", road: "From Sijangkang, take Jalan Sempadan Batu 7 then join Jalan Klang–Banting (Route 5) to Batu 8. The alternative via Jalan Batu 8 (B128) reaches the same showroom." }
  },
  jenjarom: {
    ms: { ctx: "Jenjarom ke showroom kira-kira 12.6 km dan sebahagian besar perjalanan ikut jalan utama Route 5.", road: "Dari Jenjarom, ikut Jalan Klang–Banting (Route 5) sehingga Batu 8, Telok Panglima Garang. Laluan alternatif melalui B130 mengambil masa lebih lama." },
    en: { ctx: "Jenjarom is about 12.6 km from the showroom and most of the trip follows the main Route 5.", road: "From Jenjarom, follow Jalan Klang–Banting (Route 5) until Batu 8, Telok Panglima Garang. The alternative via the B130 takes longer." }
  }
};

const S = {
  ms: {
    crumb: a => `Toyota ${a}`,
    title: (a, km) => [`Toyota ${a}: Harga, Rebate & Showroom ${km} km | Wan Jasni`, `Toyota ${a}: Harga, Rebate & Showroom ${km} km`].find(t => t.length <= 60) || `Toyota ${a}: Sales Advisor Wan Jasni`,
    desc: (a, min, km, date) => `Sales Advisor Toyota untuk ${a}, Wan Jasni: showroom Panglima City Motor, Telok Panglima Garang, ${km} km (${min} minit). WhatsApp 016-331 3607. Harga OTR, rebate dan loan calculator.`,
    eye: a => `Untuk pelanggan ${a}`, upd: d => `Dikemas kini: ${d}`,
    h1: a => `Toyota ${a}: Sales Advisor Wan Jasni (Dealer Panglima City Motor)`,
    lead: (a, min, km) => `Cari Toyota ${a}, dealer atau showroom? Wan Jasni ialah Sales Advisor Toyota di Panglima City Motor, dealer Toyota di Telok Panglima Garang. Dari ${a} ke showroom ${km} km, lebih kurang <b>${min} minit</b> memandu. Tanya harga, rebate dan loan terus melalui WhatsApp dulu, tak perlu datang berkali-kali.`,
    factsH: a => `Dari ${a} Ke Showroom`,
    fDist: "Jarak", fTime: "Masa memandu", fRoute: "Laluan terpantas", fAlt: "Laluan kedua", fToll: "Tol", fAddr: "Alamat",
    tollYes: "Ada (laluan terpantas)", tollNo: "Google Maps tak tandakan tol pada laluan terpantas ini",
    addr: "Lot 7159, Jalan Klang, Batu 8, 42500 Telok Panglima Garang, Selangor (Panglima City Motor Sdn Bhd)",
    measured: "Masa dan jarak diukur di Google Maps (kereta) pada Sabtu, 5 December 2026 malam, trafik ringan. Waktu sibuk pagi dan petang boleh jadi lebih lama.",
    mapBtn: a => `Buka Laluan ${a} Di Google Maps`,
    routeH: a => `Cara Ke Showroom Dari ${a}`,
    helpH: a => `Apa Wan Jasni Boleh Bantu Untuk Pelanggan ${a}`,
    help: [["Harga OTR semua model", "Harga on-the-road Semenanjung ikut senarai harga Toyota Malaysia, tanpa rebate."], ["Rebate bulan ini", "Promosi bulanan ikut laman Toyota Malaysia, tertakluk pada terma dan syarat."], ["Loan calculator", "Anggar ansuran bulanan ikut deposit, tempoh sehingga 9 tahun dan kadar faedah."], ["Harga service", "Compulsory 1st dan 2nd Service sampai jadual penuh ikut kilometer."], ["Booking", "WhatsApp untuk tanya cara booking, berapa lama prosesnya dan anggaran masa dapat kereta."]],
    docsH: "Sebelum Datang, Sediakan Dokumen Ini",
    docsP: "Senarai biasa untuk permohonan loan kereta. Setiap bank boleh minta dokumen berbeza, jadi Wan Jasni akan sahkan senarai tepat bila awak WhatsApp.",
    docs: ["Salinan kad pengenalan (IC)", "Slip gaji terkini, kalau awak makan gaji", "SSM dan penyata bank 6 bulan, kalau awak kerja sendiri", "Lesen memandu", "Model dan varian yang awak berminat"],
    nearH: "Kawasan Lain Yang Wan Jasni Layan",
    faqH: a => `Soalan Pelanggan ${a}`,
    faq: (a, min, km, toll, date) => [
      [`Cari Toyota ${a}, boleh beli dengan Wan Jasni?`, `Boleh. Wan Jasni ialah Sales Advisor di showroom Toyota Telok Panglima Garang (Panglima City Motor), ${km} km dari ${a}, jadi ini bukan cawangan Toyota di ${a}. Tanya harga, rebate dan loan melalui WhatsApp dulu, dan kereta boleh dihantar ke rumah awak.`],
      [`Berapa jauh ${a} ke showroom Toyota Telok Panglima Garang?`, `Google Maps tunjuk ${km} km dan lebih kurang ${min} minit memandu ikut laluan terpantas (diukur 5 December 2026, trafik ringan).`],
      [`Ada tol dari ${a} ke showroom?`, toll ? "Laluan terpantas melalui lebuh raya dan ada tol. Ada laluan alternatif melalui Jalan Sijangkang Utama yang lebih lama; semak tol di Google Maps sebelum bertolak." : "Google Maps tak tandakan tol pada laluan terpantas dari kawasan ini, tetapi sila semak semula sebelum bertolak."],
      [`Boleh tanya harga dan loan melalui WhatsApp dulu?`, "Boleh. WhatsApp Wan Jasni dengan model dan varian yang awak nak, nanti Wan Jasni bagi harga OTR, rebate dan anggaran ansuran sebelum awak datang."],
      [`Di mana pusat service Toyota berdekatan ${a}?`, `Showroom Wan Jasni di Telok Panglima Garang disenaraikan di Google Maps sebagai Toyota 3S (Sales, Service & Spare Parts), jadi service dan alat ganti ada di lokasi yang sama. Jarak dari ${a} ialah ${km} km, lebih kurang ${min} minit.`],
      [`Boleh uruskan loan tanpa datang showroom dari ${a}?`, "Boleh mulakan dari WhatsApp. Tanya harga, rebate dan anggaran ansuran tanpa perlu datang dulu. Wan Jasni akan terangkan dokumen dan langkah seterusnya ikut bank dan kes awak."],
      [`Boleh hantar kereta ke rumah di ${a}? Berapa lama kena tunggu?`, `Boleh. Kereta boleh dihantar terus ke rumah awak di ${a}, dan awak boleh daftar di mana-mana kawasan di Semenanjung Malaysia. Purata tempoh tunggu lebih kurang 2 minggu.`],
      [`Wan Jasni layan pelanggan luar ${a} juga?`, `Ya. Wan Jasni layan pelanggan di seluruh Semenanjung Malaysia. Harga dan promosi di laman ini untuk Semenanjung (semakan ${date}).`]
    ],
    ctaWa: "WhatsApp Wan Jasni", wa: a => `Salam Wan Jasni, saya dari ${a}. Saya nak tanya pasal kereta Toyota.`,
    lPrice: "Senarai Harga Toyota Semua Model", lLoan: "Loan Calculator Toyota", lReb: "Rebate Toyota Bulan Ini", lSvc: "Kos Service Toyota",
    foot: date => `*Masa dan jarak ialah anggaran daripada Google Maps dan boleh berbeza ikut trafik. Harga berdasarkan untuk Semenanjung Malaysia sahaja. Harga on-the-road (Individual Private) dah masuk SST, belum masuk insurans dan belum tolak rebate (semakan ${date}). Rebate dan promosi tertakluk pada terma dan syarat, dan boleh berubah bila-bila masa. Ini laman peribadi Wan Jasni, bukan laman rasmi UMW Toyota Motor.`,
    link: a => `Toyota Sales Advisor ${a}`, areasH: "Pelanggan Dari Kawasan Lain"
  },
  en: {
    crumb: a => `Toyota ${a}`,
    title: (a, km) => [`Toyota ${a}: Price, Rebate & Showroom ${km} km | Wan Jasni`, `Toyota ${a}: Price, Rebate & Showroom ${km} km`].find(t => t.length <= 60) || `Toyota ${a} Sales Advisor | Wan Jasni`,
    desc: (a, min, km, date) => `Toyota Sales Advisor for ${a}, Wan Jasni: Panglima City Motor showroom in Telok Panglima Garang, ${km} km (${min} min) from ${a}. WhatsApp 016-331 3607. OTR prices, rebates and loan calculator.`,
    eye: a => `For ${a} customers`, upd: d => `Updated: ${d}`,
    h1: a => `Toyota ${a} Sales Advisor: Wan Jasni (Panglima City Motor Dealer)`,
    lead: (a, min, km) => `Looking for a Toyota dealer or showroom near ${a}? Wan Jasni is a Toyota Sales Advisor at Panglima City Motor, a Toyota dealer in Telok Panglima Garang. From ${a} the showroom is ${km} km, about <b>${min} minutes</b> by car. Ask about prices, rebates and loans on WhatsApp first so you do not have to make repeated trips.`,
    factsH: a => `From ${a} To The Showroom`,
    fDist: "Distance", fTime: "Driving time", fRoute: "Fastest route", fAlt: "Second route", fToll: "Tolls", fAddr: "Address",
    tollYes: "Yes (fastest route)", tollNo: "Google Maps shows no tolls on this fastest route",
    addr: "Lot 7159, Jalan Klang, Batu 8, 42500 Telok Panglima Garang, Selangor (Panglima City Motor Sdn Bhd)",
    measured: "Time and distance measured on Google Maps (car) on Saturday night, 5 December 2026, in light traffic. Morning and evening rush hours can take longer.",
    mapBtn: a => `Open The ${a} Route In Google Maps`,
    routeH: a => `How To Get To The Showroom From ${a}`,
    helpH: a => `How Wan Jasni Can Help ${a} Customers`,
    help: [["OTR prices for every model", "Peninsular on-the-road prices from the Toyota Malaysia price list, before rebate."], ["This month's rebate", "Monthly promotions from the Toyota Malaysia website, subject to terms and conditions."], ["Loan calculator", "Estimate the monthly instalment by deposit, period up to 9 years and interest rate."], ["Service prices", "Compulsory 1st and 2nd Service up to the full schedule by kilometre."], ["Booking", "WhatsApp to ask how booking works, how long the process takes and the estimated time to get your car."]],
    docsH: "What To Prepare Before You Come",
    docsP: "A usual list for a car loan application. Each bank can ask for different documents, so Wan Jasni will confirm the exact list when you WhatsApp.",
    docs: ["Copy of your identity card (IC)", "Your latest payslip, if you are employed", "SSM and 6 months of bank statements, if you are self-employed", "Driving licence", "The model and variant you are interested in"],
    nearH: "Other Areas Wan Jasni Serves",
    faqH: a => `${a} Customer Questions`,
    faq: (a, min, km, toll, date) => [
      [`Looking for Toyota ${a}, can I buy from Wan Jasni?`, `Yes. Wan Jasni is a Sales Advisor at the Toyota Telok Panglima Garang showroom (Panglima City Motor), ${km} km from ${a}, so this is not a Toyota branch in ${a}. Ask about price, rebate and loan on WhatsApp first, and the car can be delivered to your home.`],
      [`How far is ${a} from the Toyota Telok Panglima Garang showroom?`, `Google Maps shows ${km} km and about ${min} minutes by car on the fastest route (measured 5 December 2026, light traffic).`],
      [`Are there tolls from ${a} to the showroom?`, toll ? "The fastest route uses highways and has tolls. There is a longer alternative via Jalan Sijangkang Utama; check Google Maps for tolls before you leave." : "Google Maps shows no tolls on the fastest route from this area, but please check again before you leave."],
      ["Can I ask about prices and loans on WhatsApp first?", "Yes. WhatsApp Wan Jasni with the model and variant you want, and Wan Jasni will give you the OTR price, rebate and an instalment estimate before you visit."],
      [`Where is the nearest Toyota service centre to ${a}?`, `Wan Jasni's showroom in Telok Panglima Garang is listed on Google Maps as Toyota 3S (Sales, Service & Spare Parts), so service and spare parts are at the same location. From ${a} it is ${km} km, about ${min} minutes.`],
      [`Can I arrange a loan from ${a} without visiting the showroom?`, "You can start on WhatsApp. Ask about the price, rebate and an instalment estimate without visiting first. Wan Jasni will explain the documents and next steps for your bank and your case."],
      [`Can the car be delivered to my home in ${a}? How long is the wait?`, `Yes. The car can be delivered straight to your home in ${a}, and you can register it anywhere in Peninsular Malaysia. The average waiting time is about 2 weeks.`],
      [`Does Wan Jasni serve customers outside ${a} too?`, `Yes. Wan Jasni serves customers across Peninsular Malaysia. Prices and promotions on this site are for Peninsular Malaysia (checked ${date}).`]
    ],
    ctaWa: "WhatsApp Wan Jasni", wa: a => `Hi Wan Jasni, I am from ${a}. I would like to ask about a Toyota.`,
    lPrice: "Full Toyota Price List", lLoan: "Toyota Loan Calculator", lReb: "Toyota Rebates This Month", lSvc: "Toyota Service Cost",
    foot: date => `*Time and distance are estimates from Google Maps and can differ with traffic. Prices apply to Peninsular Malaysia only. OTR prices (Individual Private) include SST, without insurance and without rebate (checked ${date}). Rebates and promotions are subject to terms and conditions and may change at any time. This site is run personally by a sales advisor and is not an official UMW Toyota Motor website.`,
    link: a => `Toyota Sales Advisor ${a}`, areasH: "Customers From Other Areas"
  }
};

export const areaText = (lang, id) => S[lang].link(byId(id).name);

export function areaPage(lang, a, ctx, h) {
  const { shell, esc, waBtn, crumbs, home, navHome, css, listUrl, loanUrl, rebateUrl, svcUrl, fmtDate } = h;
  const T = S[lang], L = LOCAL[a.id][lang], date = fmtDate(), n = a.name;
  const faq = T.faq(n, a.min, a.km, a.toll, date);
  const near = a.near.map(byId);
  const body = `<nav class="p-crumb" aria-label="Breadcrumb"><a href="${home}">${navHome}</a> › <span>${T.crumb(n)}</span></nav>
<section class="p-hero">
  <p class="p-eye">${T.eye(n)}</p>
  <h1>${T.h1(n)}</h1>
  <p class="p-upd-under"><span class="p-upd">${T.upd(date)}</span></p>
  <p class="p-lead">${T.lead(n, a.min, a.km)}</p>
  <div class="p-actions">${waBtn(T.wa(n), T.ctaWa)}<a class="p-btn p-ghost" href="${loanUrl}">${T.lLoan}</a></div>
</section>
<section>
  <h2>${T.factsH(n)}</h2>
  <div class="p-table"><table><tbody>
    <tr><th scope="row">${T.fDist}</th><td>${a.km} km</td></tr>
    <tr><th scope="row">${T.fTime}</th><td><b>±${a.min} ${lang === "ms" ? "minit" : "minutes"}</b></td></tr>
    <tr><th scope="row">${T.fRoute}</th><td>${esc(lang === "ms" ? a.route : enRoute(a.route))}</td></tr>
    <tr><th scope="row">${T.fAlt}</th><td>${esc(lang === "ms" ? a.alt.route : enRoute(a.alt.route))} (${a.alt.km} km, ±${a.alt.min} ${lang === "ms" ? "minit" : "minutes"})</td></tr>
    <tr><th scope="row">${T.fToll}</th><td>${a.toll ? T.tollYes : T.tollNo}</td></tr>
    <tr><th scope="row">${T.fAddr}</th><td>${T.addr}</td></tr>
  </tbody></table></div>
  <p class="p-note">${T.measured}</p>
  <div class="p-actions"><a class="p-btn p-blue" href="${esc(mapsUrl(a))}" target="_blank" rel="noopener">${T.mapBtn(n)}</a></div>
</section>
<section>
  <h2>${T.routeH(n)}</h2>
  <p>${L.road}</p>
  <p>${L.ctx}</p>
</section>
<section>
  <h2>${T.helpH(n)}</h2>
  <div class="p-table"><table><tbody>${T.help.map(([x, y]) => `<tr><th scope="row">${x}</th><td>${y}</td></tr>`).join("")}</tbody></table></div>
  <div class="p-actions"><a class="p-btn p-ghost" href="${listUrl}">${T.lPrice}</a>${rebateUrl ? `<a class="p-btn p-ghost" href="${rebateUrl}">${T.lReb}</a>` : ""}<a class="p-btn p-ghost" href="${svcUrl}">${T.lSvc}</a></div>
</section>
<section>
  <h2>${T.docsH}</h2>
  <p>${T.docsP}</p>
  <ul class="lc-steps">${T.docs.map(d => `<li>${d}</li>`).join("")}</ul>
</section>
<section>
  <h2>${T.faqH(n)}</h2>
  ${faq.map(([q, ans], i) => `<details${i === 0 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(ans)}</p></details>`).join("\n  ")}
  <h2>${T.nearH}</h2>
  <div class="p-actions">${near.map(o => `<a class="p-btn p-ghost" href="${areaUrl(lang, o.id)}">${T.link(o.name)}</a>`).join("")}</div>
</section>`;
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, ans]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: ans } })) };
  const dealerLd = {
    "@context": "https://schema.org", "@type": "AutoDealer", name: "Panglima City Motor Sdn Bhd", url: home.startsWith("http") ? home : "https://wanjasni.my" + home,
    telephone: "+60163313607", image: "https://wanjasni.my/img/og.jpg?v=3",
    address: { "@type": "PostalAddress", streetAddress: "Lot 7159, Jalan Klang, Batu 8", addressLocality: "Telok Panglima Garang", postalCode: "42500", addressRegion: "Selangor", addressCountry: "MY" },
    areaServed: [{ "@type": "City", name: n }, { "@type": "AdministrativeArea", name: "Selangor" }],
    brand: { "@type": "Brand", name: "Toyota" },
    employee: { "@type": "Person", name: "Wan Jasni", jobTitle: "Toyota Sales Advisor" }
  };
  return shell(lang, {
    title: T.title(n, a.km), desc: T.desc(n, a.min, a.km, date), body, bodyClass: "lc-page", cur: "pl", foot: T.foot(date),
    paths: { ms: areaUrl("ms", a.id), en: areaUrl("en", a.id) }, head: `<link rel="stylesheet" href="/loan.css?v=${css}">\n`,
    jsonld: [crumbs([[navHome, home], [T.crumb(n), areaUrl(lang, a.id)]]), dealerLd, faqLd], date, waMsg: T.wa(n), v: ctx.v
  });
}

// nama laluan dalam bahasa Inggeris (data asas ditulis dalam BM)
function enRoute(r) {
  return r.replace("Lebuhraya Kemuning–Shah Alam", "Kemuning–Shah Alam Highway").replace("Lebuhraya Shah Alam", "Shah Alam Highway").replace(/Jalan Sempadan Batu 7/g, "Jalan Sempadan Batu 7").replace(/ dan /g, " and ");
}
