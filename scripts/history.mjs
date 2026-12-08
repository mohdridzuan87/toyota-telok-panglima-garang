// Sejarah harga & rebate (Wan 7 Dec 2026: page auto update yang bagus untuk SEO + GEO).
// - data/history.json: satu "snapshot" [harga OTR, rebate] setiap varian, disimpan HANYA bila sesuatu berubah (atau bulan promo bertukar).
//   Dikemas kini automatik setiap kali scripts/seo.mjs jalan (update.yml). Perubahan pada hari yang sama menggantikan snapshot hari itu
//   (pembetulan data pada hari sama tak dikira sebagai perubahan harga).
// - Halaman: /harga/<model>/sejarah/ + /en/price/<model>/history/, /kemas-kini/ + /en/updates/
// Benih sejarah daripada git (sekali sahaja, tempatan): node scripts/history.mjs --seed
// Jangan reka angka: semua nombor datang daripada data.js (Toyota Malaysia) yang direkod oleh laman ini.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { execSync } from "node:child_process";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath, pathToFileURL } from "node:url";
import { GIFT } from "./promo-override.mjs";

const HOME = "https://wanjasni.my";
export const HIST_FILE = "data/history.json";
export const historyUrl = (lang, id) => lang === "ms" ? `/harga/${id}/sejarah/` : `/en/price/${id}/history/`;
export const updatesUrl = lang => lang === "ms" ? "/kemas-kini/" : "/en/updates/";
const rm = n => "RM" + Math.round(n).toLocaleString("en-MY");
const rc = (v, c, w) => rm(v) + (c != null ? ` (${w} ${rm(c)})` : ""); // nilai promo + rebate tunai bila diketahui
const fmtD = d => new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const snap = D => { const g = {}; for (const m of D.models) for (const x of m.grades) g[m.id + "|" + x.name] = x.gift ? [x.price, (x.rebate || 0) + x.gift, x.rebate || 0] : [x.price, x.rebate || 0]; return g; }; // [OTR, nilai promo Toyota, rebate tunai (hanya bila ada hadiah)]
const keyEq = (a, b) => { const ka = Object.keys(a).sort(), kb = Object.keys(b).sort(); return ka.length === kb.length && ka.every((k, i) => k === kb[i] && a[k][0] === b[k][0] && a[k][1] === b[k][1] && a[k][2] === b[k][2]); };
const split = k => { const i = k.indexOf("|"); return [k.slice(0, i), k.slice(i + 1)]; };

// Tambah snapshot ke H (dalam memori). Pulangkan true jika H berubah.
function addSnap(H, D) {
  const d = D.checkedAt || D.updatedAt, g = snap(D), month = D.rebateMonth || "", S = H.snapshots, last = S[S.length - 1];
  let changed = false;
  for (const m of D.models) if (H.names[m.id] !== m.name) { H.names[m.id] = m.name; changed = true; }
  if (!last || !keyEq(last.g, g) || last.month !== month) {
    const s = { d, month, g };
    if (D.src) s.src = D.src; // snapshot daripada arkib Wayback (scripts/history-backfill.mjs)
    if (last && last.d === d) { S[S.length - 1] = s; const p = S[S.length - 2]; if (p && keyEq(p.g, g) && p.month === month) S.pop(); }
    else S.push(s);
    changed = true;
  }
  if (H.checkedAt !== d) { H.checkedAt = d; changed = true; }
  return changed;
}

// Had rekod (Wan 8 Dec 2026): simpan 24 bulan promo terakhir yang ada dalam rekod; varian yang Toyota dah tak jual dipadam selepas GONE_DAYS
// (bukan serta-merta, supaya kesilapan laman Toyota sehari tak padam sejarah); varian yang baru dapat label "ALL-NEW"
// (model generasi baru, nama varian boleh kekal sama) -> rekod lama varian itu dipadam, rekod baru bermula.
export const KEEP_MONTHS = 24, GONE_DAYS = 31;
const days = (a, b) => (new Date(b + "T00:00:00Z") - new Date(a + "T00:00:00Z")) / 864e5;
export function pruneHistory(H, D) {
  const today = D.checkedAt || D.updatedAt, S = H.snapshots, before = JSON.stringify(H);
  // 1. model baru: kunci yang baru mendapat ALL-NEW. Hanya bila data.js tandakan sokongan (allNewV), supaya data lama
  //    tanpa tanda tak dikira "semua bukan ALL-NEW". H.allNew = { kunci: tarikh terakhir dilihat ALL-NEW }; kunci yang
  //    pernah ALL-NEW dalam 365 hari tak dipadam lagi (elak padam bila laman Toyota tersilap buang/letak semula label).
  if (D.allNewV) {
    const first = !H.allNew || Array.isArray(H.allNew);
    if (first) H.allNew = {}; // kali pertama: garis dasar sahaja, tiada pemadaman
    for (const m of D.models) for (const g of m.grades) if (g.allNew) {
      const k = m.id + "|" + g.name, seen = H.allNew[k];
      if (!first && (!seen || days(seen, today) > 365)) for (const s of S) if (s.d < today) delete s.g[k];
      H.allNew[k] = today;
    }
  }
  // 2. varian tak dijual lagi > GONE_DAYS hari: padam semua rekodnya
  const live = new Set(Object.keys(snap(D)));
  const keys = new Set(S.flatMap(s => Object.keys(s.g)));
  for (const k of keys) {
    if (live.has(k)) continue;
    let i = -1; S.forEach((s, j) => { if (s.g[k]) i = j; });
    const goneAt = S[i + 1] ? S[i + 1].d : today;
    if (days(goneAt, today) > GONE_DAYS) for (const s of S) delete s.g[k];
  }
  // 3. simpan 24 bulan promo terakhir YANG ADA dalam rekod (Wan: ikut bulan seperti direkod, bukan tepat 2 tahun ikut tarikh)
  const months = []; for (const s of S) if (s.month && !months.includes(s.month)) months.push(s.month);
  const keepM = new Set(months.slice(-KEEP_MONTHS));
  // kemas: buang snapshot kosong / bulan lama, dan yang jadi sama dengan sebelumnya selepas dipadam
  const out = [];
  for (const s of S) {
    if ((s.month && !keepM.has(s.month)) || !Object.keys(s.g).length) continue;
    const p = out[out.length - 1];
    if (p && keyEq(p.g, s.g) && p.month === s.month) continue;
    out.push(s);
  }
  H.snapshots = out;
  const ids = new Set(out.flatMap(s => Object.keys(s.g).map(k => split(k)[0])));
  for (const id of Object.keys(H.names)) if (!ids.has(id)) delete H.names[id];
  return JSON.stringify(H) !== before;
}

const NOTE = "Harga OTR (Individual Private, Semenanjung Malaysia, termasuk SST, tanpa insurans) dan rebate setiap varian Toyota, direkod oleh wanjasni.my daripada laman Toyota Malaysia. g = { 'model|varian': [harga OTR RM, rebate RM] }. Snapshot baharu hanya bila ada perubahan.";
const emptyH = () => ({ note: NOTE, checkedAt: "", names: {}, snapshots: [] });

export function recordHistory(root, D) {
  const f = path.join(root, HIST_FILE);
  const H = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : emptyH();
  const a = addSnap(H, D), b = pruneHistory(H, D);
  if (a || b || !existsSync(f)) writeFileSync(f, JSON.stringify(H, null, 1) + "\n");
  return H;
}

// Senarai perubahan, terbaru dahulu
export function historyEvents(H) {
  const S = H.snapshots, out = [];
  for (let i = 1; i < S.length; i++) {
    const a = S[i - 1].g, b = S[i].g, d = S[i].d, ev = [];
    for (const k in b) {
      const [id, name] = split(k);
      if (!a[k]) { ev.push({ d, id, name, t: "new", to: b[k][0], reb: b[k][1] }); continue; }
      if (a[k][0] !== b[k][0]) ev.push({ d, id, name, t: "price", from: a[k][0], to: b[k][0] });
      if (a[k][1] !== b[k][1]) ev.push({ d, id, name, t: "rebate", from: a[k][1], to: b[k][1], fc: a[k][2], tc: b[k][2], month: S[i].month });
    }
    for (const k in a) if (!b[k]) { const [id, name] = split(k); ev.push({ d, id, name, t: "gone", from: a[k][0] }); }
    out.push(...ev);
  }
  return out.reverse();
}

// rebate terakhir setiap bulan promo: { "November 2026": g, ... }
// tajuk lajur bulan: bulan ringkas (Feb) di atas, tahun di bawah, di tengah (Wan 8 Dec 2026)
// nama varian: "GR Sport" di baris bawah supaya lajur tak terlalu tinggi (Wan 8 Dec 2026)
const vname = (esc, s) => esc(s).replace(/ (GR Sport)$/, "<br>$1");
const monthHead = k => { const [mo, y] = String(k).split(" "); return `<span class="mh"><b>${mo.slice(0, 3)}</b><small>${y || ""}</small></span>`; };
const byMonth = H => { const o = new Map(); for (const s of H.snapshots) if (s.month) o.set(s.month, s.g); return o; };
// tarikh harga OTR varian k mula sama dengan harga semasa
const priceSince = (H, k) => { const S = H.snapshots, now = S[S.length - 1].g[k]; let j = S.length - 1; while (j > 0 && S[j - 1].g[k] && S[j - 1].g[k][0] === now[0]) j--; return S[j].d; };

const T = {
  ms: {
    crumbList: "Harga", hist: "Sejarah Harga", upd: "Kemas Kini Harga",
    updated: d => `Dikemas kini: ${d}`,
    hTitle: n => `Sejarah Harga & Rebate Toyota ${n}: Rekod Perubahan Harga OTR | Wan Jasni`,
    hDesc: (n, d, s) => `Rekod automatik harga OTR dan rebate Toyota ${n} ikut varian dan bulan, Semenanjung Malaysia. Rekod bermula ${s}, semakan terakhir ${d}.`,
    recStart: s => `rekod bermula ${s}`,
    hEye: "Sejarah Harga", hH1: n => `Sejarah Harga & Rebate Toyota ${n}`,
    sumSame: (n, cnt, lo, hi, since) => `Harga OTR ${cnt > 1 ? `semua ${cnt} varian ` : ""}Toyota ${n} tidak berubah sejak ${since}, ${lo === hi ? `iaitu ${lo}` : `iaitu dari ${lo} hingga ${hi}`}.`,
    sumPrice: (n, e) => `Harga OTR Toyota ${n} terakhir berubah pada ${e.d}: ${e.name} ${rm(e.from)} → ${rm(e.to)}.`,
    sumReb: (mo, r) => r ? ` Rebate ${mo} sehingga ${r}.` : ` Tiada rebate ${mo} untuk model ini di laman Toyota Malaysia.`,
    sumGift: (mo, val, cash, gn, gift) => ` Promo ${mo} bernilai sehingga ${rm(val)}: rebate tunai ${rm(cash)} + ${gn} bernilai ${rm(gift)}.`,
    giftTxt: (cash, gn, gift) => `${rm(cash)} tunai + ${gn} ${rm(gift)}`, valTxt: v => `nilai promo ${rm(v)}`, cashW: "tunai", noReb: "tiada rebate",
    giftNote: (gn, gift) => `Angka bulanan ialah nilai promo pada laman Toyota Malaysia, termasuk hadiah bila ada (cth. ${gn} bernilai ${rm(gift)}). Rebate tunai dipapar dalam kurungan bila pecahannya diketahui. Harga selepas rebate hanya tolak rebate tunai.`,
    sumRebEv: e => ` Perubahan rebate terakhir pada ${e.d} (${e.name}: ${e.from ? rc(e.from, e.fc, "tunai") : "tiada"} → ${e.to ? rc(e.to, e.tc, "tunai") : "tiada"}).`,
    sumChk: d => ` Semakan terakhir ${d}.`,
    hNow: "Harga & Rebate Semasa", thVar: "Varian", thPrice: "Harga OTR", thReb: mo => `Rebate ${mo}`, thNet: "Selepas rebate", thSince: "Harga OTR sejak",
    hMonth: "Rebate Ikut Bulan", none: "Tiada", na: "–",
    hLog: "Rekod Perubahan", noLog: s => `Tiada perubahan harga OTR atau rebate direkodkan untuk model ini sejak rekod bermula pada ${s}.`,
    thDate: "Tarikh dikesan", thChange: "Perubahan", thModel: "Model / varian",
    ev: {
      price: e => `Harga OTR ${rm(e.from)} → ${rm(e.to)} (${e.to > e.from ? "naik" : "turun"} ${rm(Math.abs(e.to - e.from))})`,
      rebate: e => !e.from ? `Rebate baharu ${rc(e.to, e.tc, "tunai")}${e.month ? ` (${e.month})` : ""}` : !e.to ? `Rebate ${rc(e.from, e.fc, "tunai")} tamat` : `Rebate ${rc(e.from, e.fc, "tunai")} → ${rc(e.to, e.tc, "tunai")}${e.month ? ` (${e.month})` : ""}`,
      new: e => `Varian baharu dalam senarai harga, OTR ${rm(e.to)}`,
      gone: () => "Tiada lagi dalam senarai harga Toyota Malaysia"
    },
    how: "Macam Mana Data Ni Dikumpul?",
    howP: (s, a) => `Laman ni semak senarai harga rasmi Toyota Malaysia (Semenanjung) dan laman promosi bulanan Toyota secara automatik, beberapa kali sebulan. Setiap kali harga OTR, rebate atau varian berubah, perubahan tu direkod di sini dengan tarikh. Rekod bermula ${s}. Rekod disimpan untuk 24 bulan promo terakhir yang ada dalam rekod. Bila Toyota lancar model baru (ALL-NEW), atau sesuatu varian dah tak dijual lebih sebulan, rekod lama varian tu dibuang.${a ? ` Rekod sebelum ${a.end} diambil daripada arkib Wayback Machine (web.archive.org) laman Toyota Malaysia yang sama, lebih kurang sebulan sekali, jadi tarikh dalam rekod ialah tarikh perubahan dikesan, bukan semestinya tarikh Toyota ubah harga.${a.miss.length ? ` Bulan tanpa arkib (${a.miss.join(", ")}) tiada dalam rekod.` : ""}` : ""}`,
    faqH: "Soalan Lazim",
    fqLast: n => `Bila harga Toyota ${n} berubah kali terakhir?`,
    faLastNone: (s, d) => `Tiada perubahan harga OTR direkodkan sejak rekod bermula pada ${s} (semakan terakhir ${d}).`,
    faLast: e => `Kali terakhir pada ${e.d}: ${e.name} ${rm(e.from)} → ${rm(e.to)}.`,
    fqReb: (n, mo) => `Berapa rebate Toyota ${n} untuk ${mo}?`,
    faReb: list => list.length ? list.map(([v, t]) => `${v}: ${t}`).join("; ") + ". Tertakluk pada terma dan syarat Toyota Malaysia." : "Tiada rebate disenaraikan.",
    fqSrc: "Dari mana data sejarah harga ni?",
    faSrc: "Daripada senarai harga rasmi dan laman promosi bulanan Toyota Malaysia, disemak secara automatik oleh wanjasni.my beberapa kali sebulan.",
    toPrice: n => `Harga & ansuran Toyota ${n}`, toUpd: "Semua kemas kini harga Toyota",
    histLink: n => `Sejarah harga & rebate Toyota ${n} →`,
    uTitle: "Kemas Kini Harga & Rebate Toyota Malaysia: Rekod Perubahan Automatik | Wan Jasni",
    uDesc: (d, last) => `Rekod automatik setiap perubahan harga OTR, rebate dan varian Toyota di Semenanjung Malaysia. Semakan terakhir ${d}${last ? `, perubahan terakhir ${last}` : ""}.`,
    uEye: "Kemas Kini", uH1: "Kemas Kini Harga & Rebate Toyota",
    uLead: "Rekod automatik setiap perubahan harga OTR, rebate dan varian Toyota di Semenanjung Malaysia. Terbaru di atas.",
    stChk: "Semakan terakhir", stLast: "Perubahan terakhir", stStart: "Rekod bermula", stCnt: "Varian dipantau", stNone: "Belum ada",
    uSum: (d, last, s, cnt) => `Semakan terakhir ${d}. ${last ? `Perubahan terakhir direkod pada ${last}.` : "Belum ada perubahan sejak rekod bermula."} Rekod bermula ${s}, ${cnt} varian dipantau.`,
    uByModel: "Sejarah Ikut Model", uNoEv: "Belum ada perubahan direkodkan.",
    wa: "Tanya Wan Jasni", waMsg: "Salam Wan Jasni, saya nak tanya pasal harga kereta Toyota.",
    foot: d => `*Harga untuk Semenanjung Malaysia sahaja. Harga on-the-road (Individual Private) dah masuk SST, belum masuk insurans dan belum tolak rebate (semakan ${d}). Rebate dan promosi tertakluk pada terma dan syarat, dan boleh berubah bila-bila masa. Anggaran ansuran bukan tawaran pinjaman; kadar dan kelulusan ditentukan oleh bank. Rekod sejarah dikumpul oleh laman ini dan mungkin tidak merangkumi perubahan di antara tarikh semakan. Ini laman peribadi Wan Jasni, bukan laman rasmi UMW Toyota Motor.`
  },
  en: {
    crumbList: "Price", hist: "Price History", upd: "Price Updates",
    updated: d => `Updated: ${d}`,
    hTitle: n => `Toyota ${n} Price & Rebate History: OTR Price Changes | Wan Jasni`,
    hDesc: (n, d, s) => `Automatic record of Toyota ${n} OTR prices and rebates by variant and month, Peninsular Malaysia. Record started ${s}, last checked ${d}.`,
    recStart: s => `the record started on ${s}`,
    hEye: "Price History", hH1: n => `Toyota ${n} Price & Rebate History`,
    sumSame: (n, cnt, lo, hi, since) => `The OTR price of ${cnt > 1 ? `all ${cnt} variants of ` : ""}the Toyota ${n} has not changed since ${since}, ${lo === hi ? `at ${lo}` : `from ${lo} to ${hi}`}.`,
    sumPrice: (n, e) => `The Toyota ${n} OTR price last changed on ${e.d}: ${e.name} ${rm(e.from)} → ${rm(e.to)}.`,
    sumReb: (mo, r) => r ? ` ${mo} rebate up to ${r}.` : ` No ${mo} rebate for this model on the Toyota Malaysia website.`,
    sumGift: (mo, val, cash, gn, gift) => ` ${mo} promo worth up to ${rm(val)}: ${rm(cash)} cash rebate + ${gn} worth ${rm(gift)}.`,
    giftTxt: (cash, gn, gift) => `${rm(cash)} cash + ${gn} worth ${rm(gift)}`, valTxt: v => `promo value ${rm(v)}`, cashW: "cash", noReb: "no rebate",
    giftNote: (gn, gift) => `Monthly figures are the promo value on the Toyota Malaysia website, including any gift (e.g. ${gn} worth ${rm(gift)}). The cash rebate is shown in brackets when the split is known. The after-rebate price only deducts the cash rebate.`,
    sumRebEv: e => ` Last rebate change on ${e.d} (${e.name}: ${e.from ? rc(e.from, e.fc, "cash") : "none"} → ${e.to ? rc(e.to, e.tc, "cash") : "none"}).`,
    sumChk: d => ` Last checked ${d}.`,
    hNow: "Current Price & Rebate", thVar: "Variant", thPrice: "OTR price", thReb: mo => `${mo} rebate`, thNet: "After rebate", thSince: "OTR price since",
    hMonth: "Rebate By Month", none: "None", na: "–",
    hLog: "Change Log", noLog: s => `No OTR price or rebate change has been recorded for this model since the record started on ${s}.`,
    thDate: "Date detected", thChange: "Change", thModel: "Model / variant",
    ev: {
      price: e => `OTR price ${rm(e.from)} → ${rm(e.to)} (${e.to > e.from ? "up" : "down"} ${rm(Math.abs(e.to - e.from))})`,
      rebate: e => !e.from ? `New rebate ${rc(e.to, e.tc, "cash")}${e.month ? ` (${e.month})` : ""}` : !e.to ? `Rebate ${rc(e.from, e.fc, "cash")} ended` : `Rebate ${rc(e.from, e.fc, "cash")} → ${rc(e.to, e.tc, "cash")}${e.month ? ` (${e.month})` : ""}`,
      new: e => `New variant in the price list, OTR ${rm(e.to)}`,
      gone: () => "No longer in the Toyota Malaysia price list"
    },
    how: "How Is This Data Collected?",
    howP: (s, a) => `This site checks the official Toyota Malaysia price list (Peninsular) and the Toyota monthly promotions page automatically, several times a month. Whenever an OTR price, rebate or variant changes, the change is recorded here with its date. Record started ${s}. Only the latest 24 recorded promo months are kept. When Toyota launches an all-new model, or a variant has not been sold for over a month, that variant's older records are removed.${a ? ` Records before ${a.end} come from Wayback Machine (web.archive.org) archives of the same Toyota Malaysia pages, roughly once a month, so dates show when a change was detected, not necessarily when Toyota made it.${a.miss.length ? ` Months without an archive (${a.miss.join(", ")}) are not in the record.` : ""}` : ""}`,
    faqH: "FAQ",
    fqLast: n => `When did the Toyota ${n} price last change?`,
    faLastNone: (s, d) => `No OTR price change has been recorded since the record started on ${s} (last checked ${d}).`,
    faLast: e => `Most recently on ${e.d}: ${e.name} ${rm(e.from)} → ${rm(e.to)}.`,
    fqReb: (n, mo) => `What is the Toyota ${n} rebate for ${mo}?`,
    faReb: list => list.length ? list.map(([v, t]) => `${v}: ${t}`).join("; ") + ". Subject to Toyota Malaysia terms and conditions." : "No rebate listed.",
    fqSrc: "Where does this price history come from?",
    faSrc: "From the official Toyota Malaysia price list and monthly promotions page, checked automatically by wanjasni.my several times a month.",
    toPrice: n => `Toyota ${n} price & instalment`, toUpd: "All Toyota price updates",
    histLink: n => `Toyota ${n} price & rebate history →`,
    uTitle: "Toyota Malaysia Price & Rebate Updates: Automatic Change Log | Wan Jasni",
    uDesc: (d, last) => `Automatic log of every Toyota OTR price, rebate and variant change in Peninsular Malaysia. Last checked ${d}${last ? `, last change ${last}` : ""}.`,
    uEye: "Updates", uH1: "Toyota Price & Rebate Updates",
    uLead: "An automatic log of every Toyota OTR price, rebate and variant change in Peninsular Malaysia. Newest first.",
    stChk: "Last checked", stLast: "Last change", stStart: "Record started", stCnt: "Variants tracked", stNone: "None yet",
    uSum: (d, last, s, cnt) => `Last checked ${d}. ${last ? `Last change recorded on ${last}.` : "No change since the record started."} Record started ${s}, ${cnt} variants tracked.`,
    uByModel: "History By Model", uNoEv: "No change recorded yet.",
    wa: "Ask Wan Jasni", waMsg: "Hi Wan Jasni, I have a question about Toyota prices.",
    foot: d => `*Prices apply to Peninsular Malaysia only. On-the-road prices (Individual Private) include SST, excluding insurance and before any rebate (checked ${d}). Rebates and promotions are subject to terms and conditions and may change at any time. Instalment estimates are not a loan offer; rates and approval are decided by the bank. The history is collected by this site and may not include changes between check dates. This site is run personally by a sales advisor and is not an official UMW Toyota Motor website.`
  }
};
export const historyText = (lang, n) => T[lang].histLink(n);

const table = (head, rows) => `<div class="p-table"><table><thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>
${rows.join("\n")}
</tbody></table></div>`;

function dataset(lang, H, name, desc, url) {
  const S = H.snapshots;
  return { "@context": "https://schema.org", "@type": "Dataset", name, description: desc, url: HOME + url, inLanguage: lang === "ms" ? "ms" : "en",
    creator: { "@type": "Person", name: "Wan Jasni", jobTitle: "Toyota Sales Advisor", url: HOME + "/" },
    dateModified: H.checkedAt, temporalCoverage: `${S[0].d}/${H.checkedAt}`, spatialCoverage: { "@type": "Place", name: "Peninsular Malaysia" }, isAccessibleForFree: true,
    keywords: ["Toyota", "Malaysia", "car price", "harga kereta", "rebate", "OTR"] };
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
// maklumat arkib Wayback: tarikh snapshot bukan arkib pertama + bulan promo yang tiada langsung antara bulan pertama dan terakhir
function arcInfo(H) {
  const S = H.snapshots, first = S.findIndex(x => !x.src);
  if (!S.some(x => x.src) || first < 0) return null;
  const have = new Set(S.map(x => x.month).filter(Boolean)), ym = m => { const [mn, y] = m.split(" "); return +y * 12 + MONTHS.indexOf(mn); };
  const list = [...have].map(ym).filter(n => n >= 0).sort((a, b) => a - b), miss = [];
  for (let n = list[0]; n <= list[list.length - 1]; n++) if (!list.includes(n)) miss.push(`${MONTHS[n % 12]} ${Math.floor(n / 12)}`);
  return { end: fmtD(H.liveFrom || S[first].d), miss };
}

// Halaman sejarah satu model
export function historyPage(lang, D, m, H, ev, ctx, h) {
  const { shell, esc, waBtn, crumbs, home, navHome, css, priceUrl } = h, L = T[lang], n = m.name, S = H.snapshots;
  const date = fmtD(H.checkedAt), start = fmtD(S[0].d), mo = D.rebateMonth || ctx.month.en;
  const keys = m.grades.map(g => m.id + "|" + g.name);
  const mev = ev.filter(e => e.id === m.id).map(e => ({ ...e, d: fmtD(e.d) }));
  const pEv = mev.find(e => e.t === "price"), rEv = mev.find(e => e.t === "rebate");
  const prices = m.grades.map(g => g.price), lo = rm(Math.min(...prices)), hi = rm(Math.max(...prices));
  const maxReb = Math.max(0, ...m.grades.map(g => g.rebate || 0));
  const gn = (GIFT[m.id] && GIFT[m.id].name) || (lang === "ms" ? "hadiah" : "gift"), gg = m.grades.find(g => g.gift);
  const rebTxt = g => g.gift ? L.giftTxt(g.rebate || 0, gn, g.gift) : g.rebate ? rm(g.rebate) : L.noReb;
  const hasGift = !!gg || S.some(x => keys.some(k => x.g[k] && x.g[k][2] != null));
  const since = keys.map(k => priceSince(H, k)).sort().pop(); // tarikh terbaru mana-mana varian berubah
  const summary = (pEv ? L.sumPrice(n, pEv) : L.sumSame(n, m.grades.length, lo, hi, since === S[0].d ? L.recStart(start) : fmtD(since))) + (gg ? L.sumGift(mo, (gg.rebate || 0) + gg.gift, gg.rebate || 0, gn, gg.gift) : L.sumReb(mo, maxReb ? rm(maxReb) : "")) + (rEv ? L.sumRebEv(rEv) : "") + L.sumChk(date);
  const nowRows = m.grades.map((g, i) => `<tr><th scope="row">${vname(esc, g.name)}</th><td>${rm(g.price)}</td><td>${g.gift ? `${L.giftTxt(g.rebate || 0, gn, g.gift)}<br><small>(${L.valTxt((g.rebate || 0) + g.gift)})</small>` : g.rebate ? rm(g.rebate) : L.none}</td><td>${rm(g.price - (g.rebate || 0))}</td><td>${fmtD(priceSince(H, keys[i]))}</td></tr>`);
  const months = [...byMonth(H).entries()].slice(-24).reverse(); // jadual Rebate Ikut Bulan: 24 bulan terakhir, bulan terkini paling kiri (Wan 7 Dec 2026); data penuh kekal dalam history.json
  const monthRows = m.grades.map((g, i) => `<tr><th scope="row">${vname(esc, g.name)}</th>${months.map(([, gg]) => { const v = gg[keys[i]]; return `<td>${!v ? L.na : !v[1] ? L.none : v[2] != null ? `${rm(v[1])}<br><small>(${L.cashW} ${rm(v[2])})</small>` : rm(v[1])}</td>`; }).join("")}</tr>`);
  const logRows = mev.map(e => `<tr><td>${e.d}</td><th scope="row">${esc(e.name)}</th><td>${L.ev[e.t](e)}</td></tr>`);
  const faq = [
    [L.fqLast(n), pEv ? L.faLast(pEv) : L.faLastNone(start, date)],
    [L.fqReb(n, mo), L.faReb(m.grades.map(g => [g.name, rebTxt(g)]))],
    [L.fqSrc, L.faSrc]
  ];
  const url = historyUrl(lang, m.id);
  const body = `<nav class="p-crumb" aria-label="Breadcrumb"><a href="${home}">${navHome}</a> › <a href="${priceUrl()}">${L.crumbList}</a> › <a href="${priceUrl(m.id)}">Toyota ${esc(n)}</a> › <span>${L.hist}</span></nav>
<section class="p-hero">
  <p class="p-eye">${L.hEye}</p>
  <h1>${L.hH1(esc(n))}</h1>
  <p class="p-upd-under"><span class="p-upd">${L.updated(date)}</span></p>
  <p class="p-lead">${esc(summary)}</p>
  <img class="p-car" src="/${esc(m.cut)}" alt="Toyota ${esc(n)}" width="720" height="300" loading="lazy">
</section>
<section>
  <h2>${L.hNow}</h2>
  ${table([L.thVar, L.thPrice, L.thReb(esc(mo)), L.thNet, L.thSince], nowRows).replace('class="p-table"', 'class="p-table p-freeze"')}
</section>
<section>
  <h2>${L.hMonth}</h2>
  ${table([L.thVar, ...months.map(([k]) => monthHead(k))], monthRows).replace('class="p-table"', 'class="p-table p-months p-freeze"')}${hasGift ? `
  <p class="rb-src">${esc(L.giftNote(gn, (gg && gg.gift) || 2500))}</p>` : ""}
</section>
<section>
  <h2>${L.hLog}</h2>
  ${logRows.length ? table([L.thDate, L.thVar, L.thChange], logRows) : `<p>${L.noLog(start)}</p>`}
</section>
<section>
  <h2>${L.how}</h2>
  <p>${L.howP(start, arcInfo(H))}</p>
  <div class="p-actions"><a class="p-btn p-ghost" href="${priceUrl(m.id)}">${L.toPrice(esc(n))}</a><a class="p-btn p-ghost" href="${updatesUrl(lang)}">${L.toUpd}</a></div>
</section>
<section>
  <h2>${L.faqH}</h2>
  ${faq.map(([q, a], i) => `<details${i === 0 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("\n  ")}
  <div class="p-actions">${waBtn(L.waMsg, L.wa)}</div>
</section>`;
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  return shell(lang, {
    title: L.hTitle(n), desc: L.hDesc(n, date, start), body, bodyClass: "rb-page", cur: "pl", foot: L.foot(date),
    paths: { ms: historyUrl("ms", m.id), en: historyUrl("en", m.id) }, head: `<link rel="stylesheet" href="/rebate.css?v=${css}">\n`,
    jsonld: [crumbs([[navHome, home], [L.crumbList, priceUrl()], ["Toyota " + n, priceUrl(m.id)], [L.hist, url]]), faqLd,
      dataset(lang, H, L.hH1(n), L.hDesc(n, date, start) + " " + summary, url)], date, waMsg: L.waMsg, v: ctx.v
  });
}

// /kemas-kini/ : semua perubahan
export function updatesPage(lang, D, H, ev, ctx, h) {
  const { shell, esc, waBtn, crumbs, home, navHome, css } = h, L = T[lang], S = H.snapshots;
  const date = fmtD(H.checkedAt), start = fmtD(S[0].d), last = ev[0] ? fmtD(ev[0].d) : "";
  const cnt = Object.keys(S[S.length - 1].g).length, names = H.names;
  const live = new Set(D.models.map(m => m.id)); // model yang dah tiada (cth. GR Supra) tiada page sejarah: tanpa pautan
  const rows = ev.slice(0, 300).map(e => `<tr><td>${fmtD(e.d)}</td><th scope="row">${live.has(e.id) ? `<a href="${historyUrl(lang, e.id)}">${esc(e.name)}</a>` : esc(e.name)}</th><td>${L.ev[e.t](e)}</td></tr>`);
  const stats = [[L.stChk, date], [L.stLast, last || L.stNone], [L.stStart, start], [L.stCnt, String(cnt)]];
  const body = `<nav class="p-crumb" aria-label="Breadcrumb"><a href="${home}">${navHome}</a> › <span>${L.upd}</span></nav>
<section class="p-hero">
  <p class="p-eye">${L.uEye}</p>
  <h1>${L.uH1}</h1>
  <p class="p-upd-under"><span class="p-upd">${L.updated(date)}</span></p>
  <p class="p-lead">${L.uLead} ${esc(L.uSum(date, last, start, cnt))}</p>
</section>
<section>
  ${table(["", ""], stats.map(([k, v]) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`)).replace(/<thead>[\s\S]*?<\/thead>/, "")}
</section>
<section>
  <h2>${L.hLog}</h2>
  ${rows.length ? table([L.thDate, L.thModel, L.thChange], rows) : `<p>${L.uNoEv}</p>`}
</section>
<section>
  <h2>${L.uByModel}</h2>
  <ul class="rb-none">${D.models.map(m => `<li><a href="${historyUrl(lang, m.id)}">Toyota ${esc(names[m.id] || m.name)}</a></li>`).join("")}</ul>
</section>
<section>
  <h2>${L.how}</h2>
  <p>${L.howP(start, arcInfo(H))}</p>
  <div class="p-actions">${waBtn(L.waMsg, L.wa)}</div>
</section>`;
  return shell(lang, {
    title: L.uTitle, desc: L.uDesc(date, last), body, bodyClass: "rb-page", cur: "pl", foot: L.foot(date),
    paths: { ms: updatesUrl("ms"), en: updatesUrl("en") }, head: `<link rel="stylesheet" href="/rebate.css?v=${css}">\n`,
    jsonld: [crumbs([[navHome, home], [L.upd, updatesUrl(lang)]]), dataset(lang, H, L.uH1, L.uDesc(date, last) + " " + L.uLead, updatesUrl(lang))], date, waMsg: L.waMsg, v: ctx.v
  });
}

// Sambung snapshot lebih awal (arkib, cth. 2025) di DEPAN data/history.json sedia ada (Wan 8 Dec 2026).
// Hanya varian yang sama dengan rekod sedia ada; varian lain (nama/model berbeza) diabaikan atas arahan Wan.
export function prependSnaps(root, Ds) {
  const f = path.join(root, HIST_FILE), H = JSON.parse(readFileSync(f, "utf8")), first = H.snapshots[0];
  // varian yang sudah ada dalam rekod (bukan senarai hari ini sahaja) supaya varian lama tak dilabel "baru" pada Jan 2026
  const keep = new Set(H.snapshots.flatMap(x => Object.keys(x.g))), T = emptyH();
  for (const D of Ds) if ((D.checkedAt || D.updatedAt) < first.d) addSnap(T, D);
  const pre = [];
  for (const s of T.snapshots) {
    const g = {}; for (const k in s.g) if (keep.has(k)) g[k] = s.g[k];
    if (!Object.keys(g).length) continue;
    const last = pre[pre.length - 1];
    if (last && keyEq(last.g, g) && last.month === s.month) continue; // sama selepas ditapis
    pre.push({ ...s, g });
  }
  H.snapshots = [...pre, ...H.snapshots];
  writeFileSync(f, JSON.stringify(H, null, 1) + "\n");
  console.log(`Ditambah di depan: ${pre.length} snapshot (${pre.map(s => s.d + " " + s.month + " " + Object.keys(s.g).length + " varian").join(", ")})`);
  return H;
}

// Benih: bina sejarah daripada semua versi data.js dalam git (versi tanpa rebateMonth dilangkau)
// pre = snapshot lebih awal (arkib Wayback, sudah tersusun ikut tarikh) yang didahulukan
export function seedFromGit(root, pre = []) {
  const hashes = execSync("git log --reverse --format=%H -- data.js", { cwd: root }).toString().trim().split("\n").filter(Boolean);
  const H = emptyH();
  for (const D of pre) addSnap(H, D);
  for (const hsh of hashes) {
    const c = { window: {} };
    vm.runInNewContext(execSync(`git show ${hsh}:data.js`, { cwd: root, maxBuffer: 1e8 }).toString(), c);
    const D = c.window.TOYOTA;
    if (!D?.models?.length || !D.rebateMonth || !(D.checkedAt || D.updatedAt)) continue;
    if (pre.length && !H.liveFrom) H.liveFrom = D.checkedAt || D.updatedAt; // rekod laman sendiri bermula (sebelum ini = arkib)
    addSnap(H, D);
  }
  writeFileSync(path.join(root, HIST_FILE), JSON.stringify(H, null, 1) + "\n");
  console.log(`Sejarah dibenih: ${H.snapshots.length} snapshot (${H.snapshots.map(s => s.d + " " + s.month).join(", ")})`);
  return H;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href && process.argv.includes("--seed"))
  seedFromGit(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."));
