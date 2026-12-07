// Ambil data "Compare Models" rasmi Toyota Malaysia (enjin, ukuran, ciri dalam kereta, keselamatan setiap varian)
// dan simpan ke data/features.json untuk halaman banding kereta (/banding-kereta/, /en/car-compare/).
// Sumber: window.data_model_comparison_models + window.data_model_comparison pada halaman compare-models.
// Jika laman gagal dibaca atau bentuk data berubah, fail lama dikekalkan (keluar tanpa ralat supaya kerja lain tak terhenti).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "data", "features.json");
const PAGE = "https://www.toyota.com.my/en/price-and-model-tools/compare-models.html";
const UA = { "User-Agent": "Mozilla/5.0 (wanjasni toyota site updater)" };

// ambil objek JSON selepas "window.<nama> =" dengan padanan kurungan (tahu rentetan & escape)
function grab(html, name) {
  const m = new RegExp("window\\." + name + "\\s*=\\s*").exec(html);
  if (!m) return null;
  let i = m.index + m[0].length;
  if (html[i] !== "{") return null;
  let depth = 0, inStr = false, esc = false;
  for (let j = i; j < html.length; j++) {
    const c = html[j];
    if (inStr) { if (esc) esc = false; else if (c === "\\") esc = true; else if (c === '"') inStr = false; continue; }
    if (c === '"') inStr = true;
    else if (c === "{") depth++;
    else if (c === "}" && --depth === 0) return JSON.parse(html.slice(i, j + 1));
  }
  return null;
}

const clean = s => String(s ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
// boot capacity: Toyota tulis "475", "460L", "Up to 306 L", atau "N/A" / "-" / "UMWT to advise" (= tiada maklumat)
export const bootVal = s => {
  const v = clean(s), m = v.match(/^(up to\s+)?(\d[\d,]*)\s*(l|liter|litre)?$/i);
  return m ? (m[1] ? "Up to " : "") + m[2] + " L" : "";
};

async function main() {
  const res = await fetch(PAGE, { headers: UA });
  if (!res.ok) throw new Error("HTTP " + res.status);
  const html = await res.text();
  const cmp = grab(html, "data_model_comparison"), mods = grab(html, "data_model_comparison_models");
  const models = mods?.Toyota?.models;
  if (!cmp?.results?.otherSpec || !Array.isArray(models)) throw new Error("data banding model tiada atau bentuk berubah");

  // label setiap kumpulan + baris, ikut urutan Toyota
  const groups = cmp.results.otherSpec.map(g => ({
    k: g.name, h: clean(g.header), rows: g.rowLabels.filter(r => r.type === "text").map(r => [r.name, clean(r.label)])
  }));
  // Wan 7 Dis 2026: boot capacity dalam Ukuran (data Toyota ada, cuma baris tersorok)
  const meas = groups.find(g => g.k === "measurements");
  if (meas && !meas.rows.some(r => r[0] === "bootcapacity")) meas.rows.push(["bootcapacity", "Boot Capacity"]);
  const variants = [];
  for (const m of models) for (const v of m.variants || []) {
    const d = (v.details || [])[0]; if (!d) continue;
    const g = {};
    for (const grp of groups) {
      const src = d[grp.k] || {}, o = {};
      for (const [key] of grp.rows) { const val = key === "bootcapacity" ? bootVal(src[key]) : clean(src[key]); if (val && val !== "-") o[key] = val; }
      if (Object.keys(o).length) g[grp.k] = o;
    }
    const sum = d.summary || {};
    variants.push({
      id: v.id, name: clean(v.name), body: clean(v.desc), url: v.url || "",
      img: v.img?.left || "", price: clean(sum.price), brochure: sum.downloadBrochureLink || "", spec: g
    });
  }
  if (variants.length < 20) throw new Error("hanya " + variants.length + " varian; data lama dikekalkan");
  let old = null; try { old = JSON.parse(readFileSync(OUT, "utf8")); } catch {}
  const out = { source: PAGE, groups, variants };
  const next = JSON.stringify(out);
  if (old && JSON.stringify({ source: old.source, groups: old.groups, variants: old.variants }) === next) { console.log("features: tiada perubahan"); return; }
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, JSON.stringify({ ...out, fetchedAt: new Date().toISOString().slice(0, 10) }, null, 0) + "\n");
  console.log("features: " + variants.length + " varian disimpan");
}

main().catch(e => {
  console.log("::warning::features: " + e.message + (existsSync(OUT) ? " (data lama dikekalkan)" : ""));
  process.exit(existsSync(OUT) ? 0 : 1);
});
