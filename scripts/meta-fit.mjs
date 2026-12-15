// Muat tajuk (<=60 aksara) dan meta description (<=160 aksara) semua halaman supaya tidak dipotong Google.
// Dijalankan oleh scripts/seo.mjs di hujung bina (idempotent: halaman yang sudah muat tidak disentuh).
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import path from "node:path";

const T_MAX = 60, D_MAX = 160, D_MIN = 70, SUFFIX = " | Wan Jasni";
const dec = s => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const enc = s => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// tajuk utama yang ditulis tangan (kata kunci tempatan dikekalkan)
const TITLES = {
  "index.html": "Toyota Telok Panglima Garang, Kuala Langat | Wan Jasni",
  "en/index.html": "Toyota Sales Advisor Telok Panglima Garang | Wan Jasni",
};

export function fitTitle(t) {
  if (t.length <= T_MAX) return t;
  // "Vios HEV & Vios HEV GR Sport" -> "Vios HEV & GR Sport"; buang "by Kilometre (km)" / "Ikut Kilometer (km)" di hujung
  t = t.replace(/(.+?) & \1 (GR[- ]?S(?:port)?)\b/, "$1 & $2");
  const m0 = t.match(/^(.*?)( \| Wan Jasni)$/);
  const m = m0 ? [m0[0], m0[1].replace(/:?\s+(?:by Kilometre|Ikut Kilometer) \(km\)$/i, "").replace(/: (?:by Kilometre|Ikut Kilometer) \(km\)$/i, ""), m0[2]] : null, base = m ? m[1] : t, suf = m ? m[2] : "";
  if ((base + suf).length <= T_MAX) return base + suf;
  const sub = base.split(": ")[0];
  if (suf && sub !== base && (sub + suf).length <= T_MAX) return sub + suf;   // buang subtajuk selepas ":" , kekalkan jenama
  if (base.length <= T_MAX) return base;                                       // buang jenama
  if (sub.length <= T_MAX) return sub;
  const at = Math.max(sub.lastIndexOf(" & ", T_MAX), sub.lastIndexOf(", ", T_MAX));   // potong pada sambungan semula jadi
  const cutT = at >= 30 ? sub.slice(0, at) : sub.slice(0, T_MAX).replace(/\s+\S*$/, "");
  return (cutT + suf).length <= T_MAX ? cutT + suf : cutT;
}

export function fitDesc(d) {
  if (d.length <= D_MAX) return d;
  const parts = d.split(/(?<=[.!?])\s+(?=[A-Z0-9])/);
  let out = "";
  for (const p of parts) { const n = out ? out + " " + p : p; if (n.length > D_MAX) break; out = n; }
  if (out.length >= D_MIN) return out;
  return d.slice(0, D_MAX - 1).replace(/[\s,;:(]+\S*$/, "").replace(/[\s,;:(]+$/, "") + "…";
}

function* htmlFiles(dir, root) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith(".") || ["node_modules", "data", "img", "android", "tools"].includes(e.name)) continue;
    const f = path.join(dir, e.name);
    if (e.isDirectory()) yield* htmlFiles(f, root);
    else if (e.name === "index.html") yield f;
  }
}

export function fitMeta(root) {
  let n = 0;
  for (const f of htmlFiles(root, root)) {
    const rel = path.relative(root, f).replace(/\\/g, "/");
    let h = readFileSync(f, "utf8"), o = h;
    h = h.replace(/<title>([^<]*)<\/title>/, (m, t) => { const x = TITLES[rel] || fitTitle(dec(t)); return x === dec(t) ? m : `<title>${enc(x)}</title>`; });
    h = h.replace(/(<meta name="description" content=")([^"]*)(")/, (m, a, d, b) => { const x = fitDesc(dec(d)); return x === dec(d) ? m : a + enc(x) + b; });
    if (h !== o) { writeFileSync(f, h); n++; }
  }
  return n;
}
