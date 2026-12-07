// Indeks carian laman (search-index.json), dibina daripada halaman HTML yang SUDAH dijana supaya
// harga, varian, warna dan model service baru terus boleh dicari. Dipanggil oleh scripts/seo.mjs.
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import path from "node:path";

const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsaquo: "›", middot: "·", ndash: "–", mdash: "—", hellip: "…", rarr: "→", darr: "↓", times: "×" };
const decode = s => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m);
const text = h => decode(String(h || "").replace(/<br\s*\/?>/gi, " ").replace(/<\/?(b|i|em|strong|u|mark)\b[^>]*>/gi, "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").replace(/ ([,.!?:])/g, "$1").trim();
const clean = h => h.replace(/<(script|style|svg|noscript|template)\b[\s\S]*?<\/\1>/gi, " ").replace(/<!--[\s\S]*?-->/g, " ");
const all = (h, re) => [...h.matchAll(re)].map(m => text(m[1])).filter(Boolean);
// tajuk yang ditulis huruf besar semua -> Proper Case
const proper = s => s !== s.toUpperCase() ? s : s.toLowerCase().replace(/(^|[\s(/-])([a-z])/g, (_, p, c) => p + c.toUpperCase()).replace(/\bFaq\b/g, "FAQ");
const cut = (s, n) => s.length <= n ? s : s.slice(0, n).replace(/\s+\S*$/, "") + "…";
// frasa unik (tajuk, varian, warna, soalan) untuk dipadankan dan dipapar sebagai petikan
const uniq = list => [...new Set(list.map(s => cut(s, 90)))];
const PHRASES = [/<h2\b[^>]*>([\s\S]*?)<\/h2>/g, /<h3\b[^>]*>([\s\S]*?)<\/h3>/g, /<summary\b[^>]*>([\s\S]*?)<\/summary>/g,
  /<th\b[^>]*scope="row"[^>]*>([\s\S]*?)<\/th>/g, /<ul class="p-chips">[\s\S]*?<\/ul>/g];
function phrases(h) {
  const out = [];
  for (const re of PHRASES.slice(0, 4)) out.push(...all(h, re));
  for (const ul of h.match(PHRASES[4]) || []) out.push(...all(ul, /<li\b[^>]*>([\s\S]*?)<\/li>/g));
  return uniq(out);
}
const first = (h, re) => text((h.match(re) || [])[1]);
const metaDesc = h => decode((h.match(/<meta name="description" content="([^"]*)"/) || [])[1] || "");

// halaman dua bahasa (/maxcheck/, /pricelist/, /brochure/): ambil satu bahasa sahaja
const oneLang = (h, lang) => {
  const drop = lang === "bm" ? "l-en" : "l-bm";
  return h.replace(new RegExp(`<span class="${drop}"[^>]*>[\\s\\S]*?</span>`, "g"), " ").replace(new RegExp(`<a class="${drop}[ "][\\s\\S]*?</a>`, "g"), " ");
};

const T = {
  bm: { home: "Halaman utama", price: "Harga & ansuran", service: "Harga service", rebate: "Rebate", loan: "Loan calculator", faq: "Soalan lazim", care: "Penjagaan kereta", sheet: "Senarai harga rasmi", mx: "Maxcheck", br: "E-Brochure" },
  en: { home: "Home page", price: "Price & instalment", service: "Service price", rebate: "Rebate", loan: "Loan calculator", faq: "FAQ", care: "Car care", sheet: "Official price list", mx: "Maxcheck", br: "E-Brochure" }
};
// kata kunci tambahan (apa yang orang taip, tak semestinya tertulis di halaman itu)
const EXTRA = {
  model: "model kereta toyota varian variant warna colour color harga price gambar",
  kalkulator: "kalkulator calculator loan ansuran instalment installment bayaran bulanan monthly payment deposit faedah interest kadar rate ncd insurans insurance",
  pilih: "cari jodoh toyota pilih model bajet budget find match quiz sesuai",
  penyerahan: "ambil kereta penyerahan delivery checklist senarai semak lepas beli warranty",
  proses: "proses langkah beli kereta booking tempah dokumen how to buy steps loan bank",
  faq: "soalan lazim faq question jawapan",
  lokasi: "lokasi location alamat address showroom waze google maps peta map whatsapp telefon phone nombor contact hubungi 016-331 3607 Panglima City Motor PCM Telok Panglima Garang waktu",
  kawasan: "kawasan area dekat near Telok Panglima Garang Sijangkang Banting Kuala Langat Klang Shah Alam Selangor sales advisor",
  harga: "senarai harga price list otr on the road semenanjung"
};

export function buildSearch(root, { models = [] } = {}) {
  const read = rel => { const f = path.join(root, rel); return existsSync(f) ? readFileSync(f, "utf8").replace(/\r\n/g, "\n") : ""; };
  const dirs = rel => existsSync(path.join(root, rel)) ? readdirSync(path.join(root, rel), { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name).sort() : [];
  const entries = [];
  const modelNames = models.map(m => "Toyota " + m.name);
  const add = (l, g, u, t, d, k = [], extra = "", q = "") => {
    if (!t) return;
    const e = { l, g: T[l][g], c: g, u, t, d: cut(d || "", 150), k: uniq(k) };
    if (extra) e.x = extra;
    if (q) e.q = q;
    entries.push(e);
  };

  // 1) halaman utama: satu hasil untuk setiap bahagian + setiap soalan lazim
  for (const [l, rel, base] of [["bm", "index.html", "/"], ["en", "en/index.html", "/en/"]]) {
    const h = clean(read(rel));
    const starts = [...h.matchAll(/<section\b[^>]*>/g)].map(m => ({ i: m.index, tag: m[0] }));
    starts.forEach((s, n) => {
      const id = (s.tag.match(/\bid="([^"]+)"/) || [])[1];
      if (!id || !(id in EXTRA || id === "soalan")) return;
      const block = h.slice(s.i, n + 1 < starts.length ? starts[n + 1].i : h.length);
      const key = id === "soalan" ? "faq" : id;
      const title = first(block, /<h2\b[^>]*>([\s\S]*?)<\/h2>/) || first(block, /<h3\b[^>]*>([\s\S]*?)<\/h3>/);
      const eye = first(block, /<p class="eyebrow"[^>]*>([\s\S]*?)<\/p>/);
      const sub = first(block, /<p class="sub"[^>]*>([\s\S]*?)<\/p>/);
      const names = key === "model" || key === "harga" || key === "kalkulator" ? modelNames : [];
      const E = proper(eye), H = proper(title).replace(/[.]$/, "");
      add(l, "home", `${base}#${id}`, E && H && !H.toLowerCase().includes(E.toLowerCase()) ? `${E}: ${H}` : H || E, sub, [...(key === "faq" ? [] : phrases(block)), ...names], EXTRA[key]);
    });
    // blok kawasan (div di dalam bahagian lokasi)
    const area = h.indexOf('id="kawasan"');
    if (area > 0) {
      const block = h.slice(area, area + 4000);
      add(l, "home", `${base}#kawasan`, first(block, /<h[23]\b[^>]*>([\s\S]*?)<\/h[23]>/), first(block, /<p\b(?![^>]*eyebrow)[^>]*>([\s\S]*?)<\/p>/), [], EXTRA.kawasan);
    }
    for (const m of h.matchAll(/<details\b[^>]*>\s*<summary\b[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)) {
      const q = text(m[1]), a = text(m[2]);
      add(l, "faq", `${base}#faq`, q, a, [], a, q);
    }
  }

  // 2) halaman harga setiap model + senarai
  for (const [l, dir] of [["bm", "harga"], ["en", "en/price"]]) {
    // susunan ikut turutan model di laman (Vios, Yaris, …) supaya model popular keluar dahulu bila skor sama
    const order = models.map(m => m.id), rank = id => { const i = order.indexOf(id); return i < 0 ? 999 : i; };
    for (const id of ["", ...dirs(dir).sort((a, b) => rank(a) - rank(b))]) {
      const h = clean(read(`${dir}/${id}${id ? "/" : ""}index.html`));
      if (!h) continue;
      add(l, "price", `/${dir}/${id}${id ? "/" : ""}`, first(h, /<h1\b[^>]*>([\s\S]*?)<\/h1>/), metaDesc(h), phrases(h),
        "harga price ansuran instalment loan bulanan monthly otr varian variant warna colour color rebate" + (id ? "" : " " + modelNames.join(" ")));
    }
  }
  // 3) harga service ikut model (halaman alihan /service/ tak disenaraikan)
  for (const [l, dir] of [["bm", "service"], ["en", "en/service"]]) {
    for (const id of dirs(dir)) {
      const h = clean(read(`${dir}/${id}/index.html`));
      if (!h || /http-equiv="refresh"/i.test(h)) continue;
      add(l, "service", `/${dir}/${id}/`, first(h, /<h1\b[^>]*>([\s\S]*?)<\/h1>/), metaDesc(h), phrases(h),
        "service servis maxcheck jadual schedule kilometer km kos cost harga price berkala periodic maintenance minyak oil " + id.replace(/-/g, " ") + " " + id.replace(/-/g, ""));
    }
  }
  // 4) rebate
  for (const [l, rel, u] of [["bm", "rebate/index.html", "/rebate/"], ["en", "en/rebate/index.html", "/en/rebate/"]]) {
    const h = clean(read(rel));
    if (h) add(l, "rebate", u, first(h, /<h1\b[^>]*>([\s\S]*?)<\/h1>/), metaDesc(h), phrases(h), "rebate rebat promosi promo promotion diskaun discount offer tawaran bulan month");
  }
  // 4a) sejarah harga, kemas kini (scripts/history.mjs)
  const HX = "sejarah history harga price naik turun perubahan change rebate bulan month rekod record kemas kini update";
  for (const [l, dir, sub] of [["bm", "harga", "sejarah"], ["en", "en/price", "history"]]) for (const id of dirs(dir)) {
    const h = clean(read(`${dir}/${id}/${sub}/index.html`));
    if (h) add(l, "price", `/${dir}/${id}/${sub}/`, first(h, /<h1\b[^>]*>([\s\S]*?)<\/h1>/), metaDesc(h), phrases(h), HX);
  }
  for (const [l, rel, u, extra] of [["bm", "kemas-kini/index.html", "/kemas-kini/", HX], ["en", "en/updates/index.html", "/en/updates/", HX]]) {
    const h = clean(read(rel));
    if (h) add(l, "price", u, first(h, /<h1\b[^>]*>([\s\S]*?)<\/h1>/), metaDesc(h), phrases(h), extra);
  }
  // 4b) loan calculator + halaman kawasan + hab service
  for (const [l, rel, u, kind, extra] of [
    ["bm", "loan-calculator/index.html", "/loan-calculator/", "loan", "loan calculator kalkulator kira ansuran bulanan instalment monthly payment deposit flat rate kadar eir faedah interest tempoh tahun 9 hutang pinjaman bank"],
    ["en", "en/loan-calculator/index.html", "/en/loan-calculator/", "loan", "loan calculator kalkulator kira ansuran bulanan instalment monthly payment deposit flat rate kadar eir faedah interest tempoh tahun 9 hutang pinjaman bank"],
    ["bm", "service/index.html", "/service/", "service", "service servis maxcheck kos cost harga price compulsory 1st 2nd pertama kedua berkala periodic maintenance semua model all models"],
    ["en", "en/service/index.html", "/en/service/", "service", "service servis maxcheck kos cost harga price compulsory 1st 2nd pertama kedua berkala periodic maintenance semua model all models"],
    ["bm", "banding-service/index.html", "/banding-service/", "service", "banding service servis kos cost compare perbandingan sehingga 3 kereta tahun year 100000 km maxcheck hybrid hev petrol jumlah total"],
    ["en", "en/service-compare/index.html", "/en/service-compare/", "service", "banding service servis kos cost compare perbandingan up to 3 cars year 100000 km maxcheck hybrid hev petrol total"],
    ["bm", "banding-kereta/index.html", "/banding-kereta/", "price", "banding kereta bandingkan compare car cars model varian variant gambar sisi side view bayaran bulanan monthly payment ansuran deposit 10 kadar flat 2.3 9 tahun jumlah service 100000 km ciri feature spesifikasi specification keselamatan safety enjin engine ukuran dimension"],
    ["en", "en/car-compare/index.html", "/en/car-compare/", "price", "compare cars banding kereta model variant side view monthly payment instalment deposit 10 flat rate 2.3 9 years service total 100000 km features specification safety engine dimensions"],
    ["bm", "toyota-banting/index.html", "/toyota-banting/", "home", "sales advisor toyota kawasan area jarak distance masa travel time drive laluan route showroom telok panglima garang kuala langat selangor google maps"+" banting"],
    ["en", "en/toyota-banting/index.html", "/en/toyota-banting/", "home", "sales advisor toyota kawasan area jarak distance masa travel time drive laluan route showroom telok panglima garang kuala langat selangor google maps"+" banting"],
    ["bm", "toyota-klang/index.html", "/toyota-klang/", "home", "sales advisor toyota kawasan area jarak distance masa travel time drive laluan route showroom telok panglima garang kuala langat selangor google maps"+" klang"],
    ["en", "en/toyota-klang/index.html", "/en/toyota-klang/", "home", "sales advisor toyota kawasan area jarak distance masa travel time drive laluan route showroom telok panglima garang kuala langat selangor google maps"+" klang"],
    ["bm", "toyota-shah-alam/index.html", "/toyota-shah-alam/", "home", "sales advisor toyota kawasan area jarak distance masa travel time drive laluan route showroom telok panglima garang kuala langat selangor google maps"+" shah alam"],
    ["en", "en/toyota-shah-alam/index.html", "/en/toyota-shah-alam/", "home", "sales advisor toyota kawasan area jarak distance masa travel time drive laluan route showroom telok panglima garang kuala langat selangor google maps"+" shah alam"],
    ["bm", "toyota-sijangkang/index.html", "/toyota-sijangkang/", "home", "sales advisor toyota kawasan area jarak distance masa travel time drive laluan route showroom telok panglima garang kuala langat selangor google maps"+" sijangkang"],
    ["en", "en/toyota-sijangkang/index.html", "/en/toyota-sijangkang/", "home", "sales advisor toyota kawasan area jarak distance masa travel time drive laluan route showroom telok panglima garang kuala langat selangor google maps"+" sijangkang"],
    ["bm", "toyota-jenjarom/index.html", "/toyota-jenjarom/", "home", "sales advisor toyota kawasan area jarak distance masa travel time drive laluan route showroom telok panglima garang kuala langat selangor google maps"+" jenjarom"],
    ["en", "en/toyota-jenjarom/index.html", "/en/toyota-jenjarom/", "home", "sales advisor toyota kawasan area jarak distance masa travel time drive laluan route showroom telok panglima garang kuala langat selangor google maps"+" jenjarom"],
    ["bm", "faq/index.html", "/faq/", "faq", "faq soalan lazim questions beli kereta toyota buy gaji salary kerja sendiri self employed ccris ctos blacklist deposit loan kelulusan approval reject bank harga otr rebate ansuran"],
    ["en", "en/faq/index.html", "/en/faq/", "faq", "faq soalan lazim questions beli kereta toyota buy gaji salary kerja sendiri self employed ccris ctos blacklist deposit loan kelulusan approval reject bank harga otr rebate ansuran"]
  ]) {
    const h = clean(read(rel));
    if (h) add(l, kind, u, first(h, /<h1\b[^>]*>([\s\S]*?)<\/h1>/), metaDesc(h), phrases(h), extra);
  }
  // 5) Maxcheck (+ penjagaan kereta), senarai harga rasmi, E-Brochure: halaman dua bahasa
  for (const [kind, rel, u, extra] of [
    ["mx", "maxcheck/index.html", "/maxcheck/", "maxcheck service servis jadual schedule gambar image kos cost harga price berkala periodic kilometer km whatsapp download"],
    ["sheet", "pricelist/index.html", "/pricelist/", "senarai harga rasmi official price list pricelist semenanjung otr download kongsi share"],
    ["br", "brochure/index.html", "/brochure/", "brochure brosur E-Brochure ebrochure katalog catalogue spesifikasi specification spec ciri features pdf " + modelNames.join(" ")]
  ]) {
    const h = clean(read(rel));
    if (!h) continue;
    for (const l of ["bm", "en"]) {
      const v = oneLang(h, l), careAt = v.indexOf('id="vehicle-care"');
      const main = careAt > 0 ? v.slice(0, careAt) : v, url = u + (l === "bm" ? "?lang=bm" : "");
      add(l, kind, url, first(main, /<h1\b[^>]*>([\s\S]*?)<\/h1>/), first(main, /<p class="p-lead"[^>]*>([\s\S]*?)<\/p>/), all(main, /<b>([^<]{2,40})<\/b>/g), extra);
      if (kind !== "mx" || careAt < 0) continue;
      const care = v.slice(careAt), cards = [...care.matchAll(/<h3\b[^>]*>([\s\S]*?)<\/h3>/g)];
      cards.forEach((m, i) => {
        const block = care.slice(m.index, i + 1 < cards.length ? cards[i + 1].index : care.length);
        add(l, "care", url + "#vehicle-care", text(m[1]), first(block, /<p\b[^>]*>([\s\S]*?)<\/p>/), [...all(block, /<h4\b[^>]*>([\s\S]*?)<\/h4>/g), ...all(block, /<li\b[^>]*>([\s\S]*?)<\/li>/g), ...all(block, /<t[hd]\b[^>]*>([^<]{3,60})<\/t[hd]>/g)],
          "penjagaan kereta car care vehicle care aircond air cond penyaman udara air conditioner");
      });
    }
  }

  if (entries.length < 60) throw new Error("Indeks carian terlalu kecil (" + entries.length + "); tidak ditulis.");
  const out = JSON.stringify({ v: 1, items: entries }) + "\n", f = path.join(root, "search-index.json");
  if (!existsSync(f) || readFileSync(f, "utf8").replace(/\r\n/g, "\n") !== out) writeFileSync(f, out);
  return entries.length;
}
