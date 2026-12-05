// Halaman khas banding kos service: /banding-service/ (BM) dan /en/service-compare/ (EN). Wan 5 Dis 2026.
// Alat: service-compare.js + service-compare.css + service-compare-data.js (data dijana oleh serviceCompareData dalam service-hub.mjs).
// Harga ikut jadual Maxcheck Toyota Malaysia (Package Price). Jangan tambah dakwaan jimat/mahal Hybrid; Wan sahkan hanya "tak sama dengan petrol".
// Dipanggil oleh scripts/seo.mjs.
export const compareUrl = lang => (lang === "ms" ? "/banding-service/" : "/en/service-compare/");

const WAICO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2s.2-1.1.1-1.2-.2-.2-.5-.3Z"/></svg>';

const S = {
  ms: {
    crumb: "Banding Harga Service", hubCrumb: "Kos Service",
    title: "Banding Harga Service Toyota: Sehingga 3 Kereta, Setahun & 100,000km | Wan Jasni",
    desc: date => `Banding kos service Toyota untuk sehingga 3 kereta. Jumlah setiap tahun dan jumlah sehingga 100,000km, ikut jadual Maxcheck Toyota Malaysia. Semakan ${date}.`,
    eye: "Toyota Maxcheck", upd: d => `Dikemas kini: ${d}`,
    h1: "Banding Harga Service Toyota",
    lead: "Bandingkan kos service sehingga 3 kereta Toyota. Pilih model dan varian, dan jadual terus tunjuk jumlah setiap tahun serta jumlah sehingga 100,000km, ikut jadual Maxcheck Toyota Malaysia.",
    noteH: "Nota Penting", note: "Harga di halaman ini berdasarkan jadual Toyota Maxcheck, untuk rujukan sahaja. Sila sahkan jumlah akhir dengan Service Advisor di Toyota Service Centre. Halaman ini dikendalikan oleh Sales Advisor Toyota, bukan Service Advisor.",
    toolH: "Pilih Kereta Untuk Dibanding",
    faqH: "Soalan Lazim Banding Service",
    faq: [
      ["Macam mana jumlah ini dikira?", "Setiap service dalam jadual Maxcheck ditambah ikut harga pakej (Package Price). Tahun 1 hingga 5 ikut bulan setiap service, dan jumlah sehingga 100,000km tambah semua service dari 1,000km hingga 100,000km. Jadual Toyota biasanya pasangkan 20,000km dengan 12 bulan, jadi jumlah tahunan menganggap awak memandu sekitar 20,000km setahun."],
      ["Kenapa bilangan service berbeza antara kereta?", "Setiap model ada jadual service sendiri dalam Maxcheck. Ada yang service setiap 10,000km, ada yang ada service tambahan pada 5,000km, 15,000km dan seterusnya. Bilangan service dan harga setiap pakej boleh berbeza, jadi jumlahnya pun berbeza."],
      ["Boleh banding kereta petrol dengan Hybrid?", "Boleh. Pilih model petrol dan model Hybrid dalam kotak yang berbeza. Kos service Hybrid tidak sama dengan kereta petrol, jadi lihat jumlah ikut model dan varian yang awak minat."],
      ["Harga ni dah termasuk kerja tambahan?", "Belum. Kerja tambahan dan item lain dikira berasingan, dan harga boleh berubah. Sahkan jumlah akhir dengan Service Advisor di Toyota Service Centre."],
      ["Dari mana harga ni datang?", "Daripada jadual Maxcheck di laman Toyota Malaysia, ditaip semula dengan semakan automatik. Jadual PDF asal dan gambar jadual ada di halaman setiap model."]
    ],
    hub: "Kos Service Toyota Semua Model", price: "Senarai Harga Toyota Semua Model", loan: "Loan Calculator Toyota",
    waMsg: "Salam Wan Jasni, saya nak tanya pasal service Toyota.",
    foot: date => `*Harga boleh berubah bila-bila masa dari tarikh laman ini dikemas kini. Harga service ikut jadual Maxcheck di laman Toyota Malaysia (semakan ${date}), tertakluk pada perubahan oleh Toyota tanpa notis. Jumlah sebenar boleh berbeza ikut keadaan kereta, kuantiti cecair dan kerja tambahan; sahkan dengan Toyota Service Centre. Ini laman peribadi Wan Jasni, bukan laman rasmi UMW Toyota Motor.`,
    link: "Banding Kos Service Toyota",
    cmp: {
      car: "Kereta", none: "Tiada", model: "Model", variant: "Varian", pick: "Pilih model",
      year: "Tahun", total: "Jumlah sehingga 100,000km", count: "Bilangan service", diff: "Beza dengan yang paling murah", low: "Paling murah",
      empty: "Pilih sekurang-kurangnya satu kereta untuk mula.",
      listH: "Senarai service setiap kereta", km: "Kilometer", mo: "Bulan", pk: "Pakej", pr: "Harga",
      mis: "Jadual {n} guna tempoh bulan yang tak selari dengan kilometer, jadi jumlah tahunan dan jumlah sehingga 100,000km tak sama.",
      note: "Anggaran ikut jadual Maxcheck Toyota Malaysia (Package Price). Setiap service dikira ikut bulan atau kilometer, mana yang sampai dulu. Jadual Toyota biasanya pasangkan 20,000km dengan 12 bulan, jadi jumlah tahunan menganggap awak memandu sekitar 20,000km setahun. Tak termasuk kerja tambahan. Sahkan jumlah akhir dengan Service Advisor di Toyota Service Centre.",
      wa: "Hantar Perbandingan Ke Wan Jasni", waMsg: "Salam Wan Jasni, saya nak tanya pasal kos service Toyota ini:",
      est: "Anggaran penggunaan: 20,000km setahun. Jumlah tahunan di bawah dikira berdasarkan anggaran ini.",
      nojs: "Alat banding ini perlukan JavaScript. Harga setiap model ada di halaman Kos Service."
    }
  },
  en: {
    crumb: "Service Price Compare", hubCrumb: "Service Cost",
    title: "Compare Toyota Service Prices: Up To 3 Cars, Per Year & 100,000km | Wan Jasni",
    desc: date => `Compare Toyota service cost for up to 3 cars. The cost for each year and the total up to 100,000km, following the Toyota Malaysia Maxcheck schedule. Checked ${date}.`,
    eye: "Toyota Maxcheck", upd: d => `Updated: ${d}`,
    h1: "Compare Toyota Service Prices",
    lead: "Compare the service cost of up to 3 Toyota cars. Pick the model and variant, and the table shows the cost for each year and the total up to 100,000km, following the Toyota Malaysia Maxcheck schedule.",
    noteH: "Important Note", note: "Prices on this page are based on the Toyota Maxcheck schedule and are for reference only. Please confirm the final amount with your Service Advisor at a Toyota Service Centre. This page is run by a Toyota Sales Advisor, not a Service Advisor.",
    toolH: "Pick The Cars To Compare",
    faqH: "Service Comparison FAQ",
    faq: [
      ["How is the total worked out?", "Every service in the Maxcheck schedule is added at its package price (Package Price). Year 1 to 5 follow the month of each service, and the total up to 100,000km adds every service from 1,000km to 100,000km. Toyota usually pairs 20,000km with 12 months, so the yearly figures assume you drive about 20,000km a year."],
      ["Why is the number of services different between cars?", "Each model has its own service schedule in Maxcheck. Some are serviced every 10,000km, and some have extra services at 5,000km, 15,000km and so on. The number of services and the price of each package can differ, so the total differs too."],
      ["Can I compare a petrol car with a Hybrid?", "Yes. Pick the petrol model and the Hybrid model in different boxes. Hybrid service cost is not the same as a petrol car, so look at the total for the model and variant you like."],
      ["Do these prices include extra work?", "No. Extra work and other items are charged separately, and prices may change. Confirm the final amount with your Service Advisor at a Toyota Service Centre."],
      ["Where do these prices come from?", "From the Maxcheck schedule on the Toyota Malaysia website, retyped with automatic checks. The original PDF and the sheet image are on each model's page."]
    ],
    hub: "Toyota Service Cost, All Models", price: "Full Toyota Price List", loan: "Toyota Loan Calculator",
    waMsg: "Hi Wan Jasni, I would like to ask about Toyota service.",
    foot: date => `*Prices may change at any time after the date this site was updated. Service prices follow the Maxcheck schedule on the Toyota Malaysia website (checked ${date}), subject to change by Toyota without notice. The actual bill may differ with the car's condition, fluid quantity and extra work; confirm with a Toyota Service Centre. This site is run personally by a sales advisor and is not an official UMW Toyota Motor website.`,
    link: "Compare Toyota Service Cost",
    cmp: {
      car: "Car", none: "None", model: "Model", variant: "Variant", pick: "Pick a model",
      year: "Year", total: "Total up to 100,000km", count: "Number of services", diff: "Difference from the cheapest", low: "Cheapest",
      empty: "Pick at least one car to start.",
      listH: "Service list for each car", km: "Kilometres", mo: "Month", pk: "Package", pr: "Price",
      mis: "The {n} schedule uses month intervals that do not line up with the kilometres, so the yearly figures and the 100,000km total are not the same.",
      note: "Estimate based on the Toyota Malaysia Maxcheck schedule (Package Price). Each service is due by month or kilometre, whichever comes first. Toyota usually pairs 20,000km with 12 months, so the yearly figures assume you drive about 20,000km a year. Extra work is not included. Confirm the final amount with your Service Advisor at a Toyota Service Centre.",
      wa: "Send This Comparison To Wan Jasni", waMsg: "Hi Wan Jasni, I would like to ask about the service cost of these Toyota cars:",
      est: "Estimated usage: 20,000km a year. The yearly totals below are worked out on this estimate.",
      nojs: "This comparison tool needs JavaScript. The prices for each model are on the Service Cost page."
    }
  }
};

export const compareText = lang => S[lang].link;

export function comparePage(lang, ctx, h) {
  const { shell, esc, crumbs, home, navHome, css, hubUrl, listUrl, loanUrl, fmtDate } = h;
  const T = S[lang], date = fmtDate();
  const body = `<nav class="p-crumb" aria-label="Breadcrumb"><a href="${home}">${navHome}</a> › <a href="${hubUrl}">${T.hubCrumb}</a> › <span>${T.crumb}</span></nav>
<section class="p-hero">
  <p class="p-eye">${T.eye}</p>
  <h1>${T.h1}</h1>
  <p class="p-upd-under"><span class="p-upd">${T.upd(date)}</span></p>
  <p class="p-lead">${T.lead}</p>
</section>
<aside class="rb-info" role="note"><b>${T.noteH}</b><p>${T.note}</p></aside>
<section id="banding" class="sc" aria-label="${T.toolH}">
  <h2>${T.toolH}</h2>
  <div class="sc-slots" id="scSlots"></div>
  <noscript><p class="p-note">${T.cmp.nojs}</p></noscript>
  <p class="p-note sc-est"><strong>${T.cmp.est}</strong></p>
  <div id="scOut" aria-live="polite"></div>
  <p class="p-note">${T.cmp.note}</p>
  <div class="p-actions"><a class="p-btn p-wa" id="scWa" href="https://wa.me/60163313607" target="_blank" rel="noopener">${WAICO}<span>${T.cmp.wa}</span></a></div>
</section>
<section>
  <h2>${T.faqH}</h2>
  ${T.faq.map(([q, a], i) => `<details${i === 0 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("\n  ")}
  <div class="p-actions"><a class="p-btn p-blue" href="${hubUrl}">${T.hub}</a><a class="p-btn p-ghost" href="${listUrl}">${T.price}</a><a class="p-btn p-ghost" href="${loanUrl}">${T.loan}</a></div>
</section>`;
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: T.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  const appLd = { "@context": "https://schema.org", "@type": "WebApplication", name: T.h1, applicationCategory: "UtilitiesApplication", operatingSystem: "Any", inLanguage: lang, offers: { "@type": "Offer", price: "0", priceCurrency: "MYR" }, url: "https://wanjasni.my" + compareUrl(lang), provider: { "@type": "Person", name: "Wan Jasni" } };
  const scripts = `<script>window.SVCL=${JSON.stringify(T.cmp).replace(/</g, "\\u003c")};</script>\n<script src="/service-compare-data.js?v=${h.cd}"></script>\n<script src="/service-compare.js?v=${h.cj}"></script>\n`;
  return shell(lang, {
    title: T.title, desc: T.desc(date), body, scripts, bodyClass: "rb-page", cur: "cmp", foot: T.foot(date),
    paths: { ms: compareUrl("ms"), en: compareUrl("en") }, head: `<link rel="stylesheet" href="/rebate.css?v=${css}">\n<link rel="stylesheet" href="/service-compare.css?v=${h.cc}">\n`,
    jsonld: [crumbs([[navHome, home], [T.hubCrumb, hubUrl], [T.crumb, compareUrl(lang)]]), faqLd, appLd], date, waMsg: T.waMsg, v: ctx.v
  });
}
