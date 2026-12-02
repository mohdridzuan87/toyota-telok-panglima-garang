// Promosi bulanan Toyota Malaysia untuk halaman /rebate/: tulis data/rebate.json.
// Angka & syarat disalin ikut jubin di laman rasmi (Toyota menulisnya "Promo worth up to", bukan semestinya rebate tunai).
// Dijalankan update.yml sebelum scripts/update.mjs. Gagal = data lama dikekalkan dan skrip keluar dengan ralat.
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promoMonth } from "./promo-month.mjs";
import { promoOverride, EXTRA_TILES } from "./promo-override.mjs";

const PROMO = "https://www.toyota.com.my/en/promotions/monthly-promo.html";
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "data", "rebate.json");
const clean = s => String(s || "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim().replace(/^\*+\s*/, "").replace(/\s*\*+$/, "");
const rmNum = s => { const m = clean(s).match(/RM\s?([\d,]+)/i); return m ? +m[1].replace(/,/g, "") : 0; };

const r = await fetch(PROMO, { headers: { "User-Agent": "Mozilla/5.0 (wanjasni toyota site updater)" } });
if (!r.ok) throw new Error("Laman promosi HTTP " + r.status);
const html = await r.text();
const lists = [];
for (const m of html.matchAll(/window\.component_promotion_tiles__\d+\s*=\s*(\{[\s\S]*?\});\s*<\/script>/g)) { try { lists.push(...(JSON.parse(m[1]).lists || [])); } catch { } }
const month = promoMonth(html); // daripada tajuk "DECEMBER PROMO"; kosong = gagal (data lama dikekalkan, emel dihantar)

const tiles = [], seen = new Set();
for (const l of lists) {
  const title = clean(l.title);
  let amount = rmNum(l.discountAmount), label = clean(l.discountLabel), extra = "";
  if (!amount && /worth/i.test(l.installmentsLabel || "")) { // cth. Hiace: nilai + "Service Voucher"
    amount = rmNum(l.installmentsAmount); label = clean(l.installmentsLabel); extra = clean(l.discountAmount);
  }
  const ov = promoOverride(title, amount); // jubin gabungan rebate + hadiah: guna rebate tunai sahaja
  if (ov) { amount = ov.cash; extra = ov.extra; }
  if (!title || !amount || seen.has(title)) continue;
  if (!/worth up to|^promo from$/i.test(label)) throw new Error(`Label promosi tak dikenali untuk ${title}: "${label}"`);
  if (amount < 500 || amount > 100000) throw new Error(`Nilai promosi pelik untuk ${title}: ${amount}`);
  seen.add(title);
  // label Toyota berbeza ikut model: "Promo worth up to" atau "Promo from" (Hilux)
  tiles.push({ title, amount, kind: /from/i.test(label) ? "from" : "upto", label, extra, note: clean(l.conditionsText) });
}
for (const t of EXTRA_TILES) if (!seen.has(t.title)) tiles.push(t);
if (!month || tiles.length < 5) throw new Error(`Promosi tak lengkap (bulan "${month}", ${tiles.length} jubin); data lama dikekalkan.`);

const checkedAt = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
let old = null;
try { old = JSON.parse(readFileSync(OUT, "utf8")); } catch { }
mkdirSync(path.dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify({ month, checkedAt, source: PROMO, tiles }, null, 1) + "\n");
console.log(`Promosi ${month}: ${tiles.length} jubin${old && old.month !== month ? ` (bulan baharu, dulu ${old.month})` : ""}`);
for (const t of tiles) console.log(`  ${t.title}: ${t.label} RM${t.amount}${t.extra ? " " + t.extra : ""}${t.note ? " | " + t.note : ""}`);
