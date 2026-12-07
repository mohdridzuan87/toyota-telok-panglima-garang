// Isi sejarah harga & rebate dari January 2026 (Wan 7 Dec 2026) guna arkib Wayback Machine laman Toyota Malaysia.
// SEKALI SAHAJA, tempatan: node scripts/history-backfill.mjs  (kemudian semak, commit data/history.json)
// - Satu snapshot bagi setiap arkib laman promosi bulanan; harga = arkib senarai harga terkini <= tarikh itu (maks 31 hari).
// - Logik baca harga/rebate sama dengan scripts/update.mjs (data_price_list Semenanjung, Individual Private; jubin promosi).
// - Bulan tanpa arkib promosi (cth. March, May 2026) TIDAK diteka: tiada snapshot.
// - Tarikh snapshot = tarikh arkib (perubahan "dikesan pada"), bukan tarikh sebenar Toyota ubah harga.
// - Selepas arkib, snapshot daripada sejarah git data.js laman ini (24 Nov 2026 ke atas) disambung.
import { writeFileSync, readFileSync, existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promoMonth } from "./promo-month.mjs";
import { promoOverride } from "./promo-override.mjs";
import { seedFromGit, prependSnaps } from "./history.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CACHE = process.env.WB_CACHE || path.join(ROOT, "..", "wayback-cache"); // HTML arkib (di luar repo)
// Wan 8 Dec 2026: tambah 2025 -> WB_FROM=202501 WB_TO=20251231 node scripts/history-backfill.mjs --prepend
//   (--prepend: snapshot disambung di DEPAN data/history.json sedia ada, varian semasa sahaja; tiada benih semula)
const FROM = process.env.WB_FROM || "202601", TO = process.env.WB_TO || "20261123"; // selepas ini guna sejarah git laman
const PL = "www.toyota.com.my/en/price-and-model-tools/price-list.html", PR = "www.toyota.com.my/en/promotions/monthly-promo.html";
const UA = { headers: { "User-Agent": "Mozilla/5.0 (wanjasni price history backfill)" } };
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function cdx(url) {
  const t = await (await fetch(`https://web.archive.org/cdx/search/cdx?url=${url}&from=${FROM}&to=${TO}&output=json&fl=timestamp,statuscode&filter=statuscode:200`, UA)).text();
  const rows = JSON.parse(t).slice(1).map(r => r[0]);
  const byDay = new Map(); for (const ts of rows) if (!byDay.has(ts.slice(0, 8))) byDay.set(ts.slice(0, 8), ts); // satu arkib sehari
  return [...byDay.values()];
}
async function page(url, ts) {
  mkdirSync(CACHE, { recursive: true });
  const f = path.join(CACHE, url.replace(/\W+/g, "_") + "_" + ts + ".html");
  if (existsSync(f)) return readFileSync(f, "utf8");
  for (let i = 0; i < 3; i++) {
    try { const r = await fetch(`https://web.archive.org/web/${ts}id_/https://${url}`, UA); if (r.ok) { const h = await r.text(); writeFileSync(f, h); await sleep(1500); return h; } } catch { }
    await sleep(4000);
  }
  throw new Error("Gagal ambil arkib " + ts);
}

/* --- salinan logik scripts/update.mjs (bahagian 1 & 2) --- */
const EV_SEG = new Set(["bz4x", "urban-cruiser"]);
const NICE = { gr86: "GR86", "gr-corolla": "GR Corolla", "gr-yaris": "GR Yaris", bz4x: "bZ4X", "urban-cruiser": "Urban Cruiser", alphard: "Alphard", vellfire: "Vellfire", vios: "Vios", yaris: "Yaris", "yaris-cross": "Yaris Cross", corolla: "Corolla", "corolla-cross": "Corolla Cross", camry: "Camry", veloz: "Veloz", zenix: "Innova Zenix", fortuner: "Fortuner", hilux: "Hilux", hiace: "Hiace", "hiace-slwb": "Hiace SLWB", harrier: "Harrier" };
const jsonVar = (html, name) => { const m = html.match(new RegExp("window\\." + name + "\\s*=\\s*(\\{[\\s\\S]*?\\});\\s*(?:\\n|<\\/script>)")); return m ? JSON.parse(m[1]) : null; };
const rmNum = s => { const m = String(s || "").match(/RM\s?([\d,]+)(?:\.\d+)?/i); return m ? Math.round(+m[1].replace(/,/g, "")) : 0; };
const titleCase = s => s.toLowerCase().replace(/\b[a-z]/g, c => c.toUpperCase()).replace(/\b(Hev|Slwb|Gr|Vrz|Srz|At|Mt)\b/g, w => w.toUpperCase());

function parsePrices(html) {
  const pl = jsonVar(html, "data_price_list"); if (!pl) throw new Error("data_price_list tiada");
  const pen = pl.states.find(s => s.id === "Peninsular Malaysia"); if (!pen) throw new Error("Tiada Semenanjung");
  const models = new Map();
  for (const tab of pen.tabs) for (const it of tab.items || []) for (const c of it.categories || []) for (const g of c.gradeLists || []) {
    const seg = ((g.url || it.url || "").match(/\/en\/models\/([^/.]+)/) || [])[1];
    if (!seg) continue;
    const id = seg.replace(/-hybrid-electric$/, "");
    const ip = (g.priceTypes || []).find(t => t.type === "Individual Private");
    const price = rmNum(ip ? ip.price : g.price && g.price.retail);
    if (!price) continue;
    const name = g.header.trim().replace(/Hybrid Electric/i, "HEV").replace(/^CAMRY\b/, "Camry");
    const m = models.get(id) || { id, names: [], grades: new Map() };
    m.names.push(String(it.header || "").replace(/\b(ALL-NEW|NEW)\b/g, "").replace(/HYBRID ELECTRIC|\bHEV\b|GR SPORT/g, "").replace(/\s+/g, " ").trim());
    if (![...m.grades.keys()].some(k => k.toLowerCase() === name.toLowerCase())) {
      const cls = (g.class || []).join(" ");
      const fuel = /\bBEV\b/i.test(name) || EV_SEG.has(seg) || /battery electric/i.test(cls) ? "EV" : /hybrid|hev/i.test(cls + " " + name) ? "HEV" : /diesel/i.test(cls) ? "Diesel" : "Petrol";
      m.grades.set(name, { name, fuel, price });
    }
    models.set(id, m);
  }
  for (const m of models.values()) m.name = NICE[m.id] || titleCase(m.names.filter(Boolean).sort((a, b) => a.length - b.length)[0] || m.id);
  const n = [...models.values()].reduce((a, m) => a + m.grades.size, 0);
  if (models.size < 8 || n < 15) throw new Error(`Terlalu sedikit model/varian (${models.size}/${n})`);
  return models;
}
function applyPromo(models, html, when) {
  const tiles = [];
  for (const m of html.matchAll(/window\.component_promotion_tiles__\d+\s*=\s*(\{[\s\S]*?\});\s*<\/script>/g)) { try { tiles.push(...(JSON.parse(m[1]).lists || [])); } catch { } }
  const month = promoMonth(html, when);
  if (!month || tiles.length < 3) return "";
  const normT = s => String(s || "").toUpperCase().replace(/\b(ALL-NEW|NEW)\b/g, " ").replace(/HYBRID ELECTRIC/g, "HEV").replace(/\bGR-S\b/g, "GR SPORT").replace(/[^A-Z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  const reb = new Map();
  for (const l of tiles) {
    let amount = rmNum(l.discountAmount);
    if (!amount && !/voucher/i.test(l.discountAmount || "") && /worth|promo from/i.test(l.installmentsLabel || "")) amount = rmNum(l.installmentsAmount);
    { const ov = promoOverride(l.title, amount); if (ov) amount = ov.cash; }
    const cash = [...String(l.conditionsText || "").matchAll(/RM\s?([\d,]+)\s*(?:cash\s*)?rebate/gi)].map(x => +x[1].replace(/,/g, ""));
    if (cash.length) amount = Math.max(...cash);
    if (amount || !reb.has(normT(l.title))) reb.set(normT(l.title), amount);
  }
  const key = (m, g) => normT(m.name + (g.fuel === "HEV" ? " HEV" : "") + (g.fuel === "EV" && !EV_SEG.has(m.id) ? " BEV" : "") + (/GR Sport/i.test(g.name) ? " GR SPORT" : "") + (/single cab/i.test(g.name) ? " SINGLE CAB" : ""));
  for (const m of models.values()) for (const g of m.grades.values()) g.rebate = reb.get(key(m, g)) || 0;
  return month;
}
/* --- tamat salinan --- */

const tsDate = ts => `${ts.slice(0, 4)}-${ts.slice(4, 6)}-${ts.slice(6, 8)}`;
const plTs = await cdx(PL), prTs = await cdx(PR);
console.log(`Arkib: senarai harga ${plTs.length}, promosi ${prTs.length}`);
const Ds = [];
for (const ts of prTs) {
  const d = tsDate(ts), when = new Date(d + "T12:00:00Z");
  const p = plTs.filter(x => x <= ts).pop() || plTs.find(x => x > ts);
  if (!p || Math.abs(new Date(tsDate(p)) - when) > 31 * 864e5) { console.log(d, "tiada arkib harga berdekatan, langkau"); continue; }
  let models;
  try { models = parsePrices(await page(PL, p)); } catch (e) { console.log(d, "harga gagal:", e.message); continue; }
  const month = applyPromo(models, await page(PR, ts), when);
  if (!month) { console.log(d, "bulan promosi tak dikenal pasti, langkau"); continue; }
  const D = { checkedAt: d, rebateMonth: month, src: `arkib ${tsDate(p)} / ${d}`, models: [...models.values()].map(m => ({ id: m.id, name: m.name, grades: [...m.grades.values()] })) };
  Ds.push(D);
  console.log(d, month, "| harga dari", tsDate(p), "|", D.models.length, "model,", D.models.reduce((a, m) => a + m.grades.length, 0), "varian");
}
// Pembetulan (Wan 7 Dec 2026):
// - Laman Toyota pada 2 Aug 2026 masih papar promo July; promo August 2026 sama dengan July (post SA Toyota), jadi snapshot itu dilabel August 2026.
// - Jubin YARIS July/August RM11,500 = rebate tunai RM9,000 + aerokit RM2,500 (post SA Toyota). Bulan lain pecahan tak diketahui: nilai jubin sahaja.
for (const D of Ds) {
  if (D.checkedAt === "2026-08-02" && D.rebateMonth === "July 2026") D.rebateMonth = "August 2026";
  if (["2026-07-26", "2026-08-02"].includes(D.checkedAt)) for (const m of D.models) if (m.id === "yaris") for (const g of m.grades) if (g.rebate === 11500) { g.rebate = 9000; g.gift = 2500; }
}
if (process.argv.includes("--prepend")) prependSnaps(ROOT, Ds); else seedFromGit(ROOT, Ds);
