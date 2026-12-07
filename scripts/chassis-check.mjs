// Semak sama ada e-brochure Toyota yang menjadi sumber data/chassis.json (suspension, ground clearance, boot) sudah berubah.
// Cadangan Wan (7 Dis 2026): rujuk laman brochure wanjasni.my (gambar setiap muka, dikemas kini automatik dari Toyota),
// tak perlu muat turun PDF. Setiap e-brochure di sana ada kod versi (sha) dalam nama dokumen; bila kod itu atau pautan PDF
// Toyota berubah, skrip ini lapor model berkenaan + pautan gambar muka spesifikasi supaya data disemak semula.
//   node scripts/chassis-check.mjs             semak (GitHub Actions: tulis chassis_changed=N ke GITHUB_OUTPUT)
//   node scripts/chassis-check.mjs --baseline  rekod versi semasa sebagai "sudah disemak" (selepas chassis.json dikemas kini)
import { readFileSync, writeFileSync, appendFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const CH = path.join(ROOT, "data", "chassis.json");
const BROCHURE_DATA = "https://mohdridzuan87.github.io/wanjasni-brochure/data.js";
const BROCHURE_IMG = "https://mohdridzuan87.github.io/wanjasni-brochure/";
const baseline = process.argv.includes("--baseline");

const ch = JSON.parse(readFileSync(CH, "utf8"));
const feat = JSON.parse(readFileSync(path.join(ROOT, "data", "features.json"), "utf8"));
const toyotaLink = new Map(feat.variants.map(v => [v.id, v.brochure || ""]));

let B = null;
try {
  const js = await (await fetch(BROCHURE_DATA + "?nc=" + Date.now(), { headers: { "User-Agent": "Mozilla/5.0 (wanjasni site updater)" } })).text();
  const c = { window: {} }; vm.runInNewContext(js, c); B = c.window.BROCHURES;
  if (!B?.docs) throw new Error("bentuk data berubah");
} catch (e) { console.log("::warning::chassis-check: laman brochure tak dapat dibaca (" + e.message + "); hanya pautan Toyota disemak"); }

const base = p => path.basename(String(p).split("?")[0]).replace(/\.pdf$/i, "").toLowerCase();
// dokumen laman brochure untuk satu sumber: padanan pautan PDF tepat, atau nama fail yang sama (Toyota tukar folder bulan)
function siteDoc(pdfs) {
  if (!B) return null;
  const docs = Object.entries(B.docs);
  const exact = docs.find(([, d]) => pdfs.some(p => p && d.pdf.split("?")[0].endsWith(p)));
  if (exact) return exact;
  const names = new Set(pdfs.filter(Boolean).map(base).concat(pdfs.filter(Boolean).map(base)));
  return docs.find(([id]) => [...names].some(n => id.toLowerCase().startsWith(n + "-"))) || null;
}
const viewUrl = docId => {
  if (!B) return "https://wanjasni.my/brochure/?lang=bm";
  for (const m of B.models) for (const v of m.variants) if (v.doc === docId) return `https://wanjasni.my/brochure/?lang=bm&model=${m.id}&v=${v.id}`;
  return "https://wanjasni.my/brochure/?lang=bm";
};

const changed = [], ver = {};
for (const key of Object.keys(ch.src)) {
  const ids = Object.entries(ch.v).filter(([, x]) => x.src === key).map(([id]) => id);
  const toyota = [...new Set(ids.map(id => toyotaLink.get(id)).filter(Boolean))].sort();
  const sd = siteDoc([ch.src[key], ...toyota]);
  const now = { toyota, doc: sd ? sd[0] : null };
  ver[key] = now;
  const was = ch.ver?.[key];
  if (baseline || !was) continue;
  const why = [];
  if (JSON.stringify(was.toyota) !== JSON.stringify(now.toyota)) why.push("pautan e-brochure Toyota berubah");
  if (was.doc && now.doc && was.doc !== now.doc) why.push(`versi brochure berubah (${was.doc} -> ${now.doc})`);
  if (why.length) {
    const pages = sd ? sd[1].pages : [];
    const last = pages.slice(-4).map(p => BROCHURE_IMG + p.img);
    changed.push({ key, ids, why, view: viewUrl(now.doc), last });
  }
}

if (baseline) {
  ch.ver = ver; ch.verAt = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
  writeFileSync(CH, JSON.stringify(ch, null, 1) + "\n");
  console.log("chassis-check: versi semasa direkod untuk", Object.keys(ver).length, "sumber:");
  for (const [k, v] of Object.entries(ver)) console.log("  " + k.padEnd(18), v.doc || "(tiada di laman brochure)", "|", v.toyota.join(" , "));
} else if (!changed.length) {
  console.log("chassis-check: semua e-brochure sumber suspension / ground clearance sama seperti semakan terakhir (" + (ch.verAt || "?") + ")");
} else {
  for (const c of changed) {
    console.log(`::warning::E-brochure ${c.key} berubah (${c.why.join("; ")}). Semak semula suspension / ground clearance / boot untuk: ${c.ids.join(", ")}. Lihat: ${c.view}`);
    if (c.last.length) console.log("  gambar muka akhir (spesifikasi biasanya di sini): " + c.last.join("  "));
  }
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, "chassis_changed=" + changed.length + "\n");
}
