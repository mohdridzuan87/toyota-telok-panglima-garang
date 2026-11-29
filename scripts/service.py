#!/usr/bin/env python3
"""Harga service berkala dalam bentuk TEKS: baca PDF Maxcheck rasmi (pautan dari maxcheck/data.js),
ambil jadual setiap kod model dan tulis data/service.json. scripts/seo.mjs menjana halaman /service/<model>/.
Dijalankan GitHub Actions setiap 7 hari selepas scripts/maxcheck.py. Perlu: pip install pymupdf

Setiap angka disemak dengan kiraan PDF itu sendiri (alat ganti yang bertanda = Total Parts; parts + labour + tax =
Total Ala Carte; jumlah jadual kecil). Jika satu semakan pun gagal, data lama model itu DIKEKALKAN dan skrip
keluar dengan ralat supaya GitHub menghantar emel. Jangan longgarkan semakan untuk hilangkan ralat."""
import datetime, hashlib, json, re, sys, urllib.request
from pathlib import Path
import pymupdf

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "service.json"
SITE = "https://www.toyota.com.my"
UA = {"User-Agent": "Mozilla/5.0 (wanjasni toyota site updater)"}
# model yang ada halaman service (id jadual Maxcheck -> id model laman). Tambah di sini selepas Wan semak.
MODELS = {"vios": "vios"}
NAMES = {"COMPULSORY1STSERVICE": ("c1", "Compulsory 1st Service"), "COMPULSORY2NDSERVICE": ("c2", "Compulsory 2nd Service"),
         "ADVANCE": ("adv", "Advance"), "ADVANCEPLUS": ("advplus", "Advance Plus"), "BASIC": ("basic", "Basic")}


class Bad(Exception):
    pass


def need(cond, msg):
    if not cond:
        raise Bad(msg)


def fetch(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90) as r:
        return r.read()


def num(s):
    return float(s.replace(",", ""))


def close(a, b):
    return abs(a - b) < 0.011


def group_rows(words, tol=3.0):
    """[(y, [perkataan ikut x])] dari atas ke bawah"""
    rows = []
    for w in sorted(words, key=lambda w: (w[1] + w[3]) / 2):
        y = (w[1] + w[3]) / 2
        if rows and y - rows[-1][0] < tol:
            rows[-1][1].append(w)
        else:
            rows.append((y, [w]))
    return [(y, sorted(ws, key=lambda w: w[0])) for y, ws in rows]


def text(ws):
    return " ".join(w[4] for w in ws)


def cx(w):
    return (w[0] + w[2]) / 2


def amounts(ws):
    """nombor berperpuluhan dalam satu baris, ikut susunan"""
    return [num(w[4]) for w in ws if re.fullmatch(r"[\d,]+\.\d{2}", w[4])]


def parse_page(page):
    words = page.get_text("words")
    draws = page.get_drawings()
    rows = group_rows(words)

    def find(prefix, after=0):
        for y, ws in rows:
            if y > after and text(ws).upper().startswith(prefix):
                return y
        return None

    age = next((y for y, ws in rows if "Odometer" in text(ws)), None)
    need(age, "baris 'Age (Month) or Odometer' tiada")
    lines = sorted({round(d["rect"].x0, 1) for d in draws if d["rect"].width < 1 and d["rect"].height > 100 and d["rect"].y0 < 230 and d["rect"].x0 > 320})
    need(len(lines) >= 4, "garisan lajur tiada")
    edges = lines + [page.rect.width - 6]
    cols = list(zip(edges[:-1], edges[1:]))
    left = lines[0]

    def col_words(ws, i):
        return [w for w in ws if cols[i][0] <= cx(w) < cols[i][1]]

    head = [w for w in words if age - 24 < (w[1] + w[3]) / 2 < age - 5]
    keys, labels = [], []
    for i in range(len(cols)):
        t = re.sub(r"[^A-Z0-9]", "", "".join(w[4] for w in sorted(col_words(head, i), key=lambda w: w[0])).upper())
        need(t in NAMES, "nama pakej tidak dikenali: %r" % t)
        keys.append(NAMES[t][0])
        labels.append(NAMES[t][1])
    need(len(set(keys)) == len(keys) and {"c1", "adv", "advplus", "basic"} <= set(keys), "senarai pakej tak lengkap: %s" % keys)

    y_parts = find("TOTAL PARTS AMOUNT")
    need(y_parts, "Total Parts Amount tiada")
    y_items = next((y for y, ws in rows if y > age and ws[0][0] < left and "FORMULATION" in text(ws).upper()), None)
    need(y_items, "tajuk Synthetic Formulation tiada")
    intervals = [[] for _ in cols]
    for y, ws in rows:
        if age + 3 < y < y_items - 5:
            for i in range(len(cols)):
                for m in re.finditer(r"(\d+)\s*mths?\s*/\s*([\d,]+)\s*km", text(col_words(ws, i))):
                    intervals[i].append([int(m.group(1)), int(num(m.group(2)))])
    need(all(intervals), "ada pakej tanpa selang km")
    kms = [k for iv in intervals for _, k in iv]
    need(len(kms) == len(set(kms)), "km yang sama dalam dua pakej")

    ticks = [d["rect"] for d in draws if d["type"] == "f" and 5 < d["rect"].width < 14 and 5 < d["rect"].height < 14]
    items = []
    for y, ws in rows:
        if not (y_items + 5 < y < y_parts - 5):
            continue
        lw = [w for w in ws if w[0] < left]
        rmw = next((w for w in lw if w[4] == "RM"), None)
        if not rmw:
            need(re.sub(r"[\s/]", "", text(lw)).lower() in ("", "lubricantsfluids", "parts"), "baris tanpa harga: %r" % text(lw))
            continue
        name = text([w for w in lw if w[0] > 30 and w[2] < rmw[0]]).strip()
        price = amounts([w for w in lw if w[0] > rmw[0]])
        qty = [int(w[4]) for w in lw if w[0] > rmw[2] and re.fullmatch(r"\d{1,2}", w[4])]
        need(name and len(price) == 1 and len(qty) == 1, "baris alat ganti tak boleh dibaca: %r" % text(lw))
        on = [False] * len(cols)
        for t in ticks:
            if abs((t.y0 + t.y1) / 2 - y) < 5.5:
                for i, (a, b) in enumerate(cols):
                    if a <= (t.x0 + t.x1) / 2 < b:
                        on[i] = True
        items.append({"name": name, "unit": price[0], "qty": qty[0], "on": on})
    need(len(items) >= 4, "terlalu sedikit baris alat ganti")

    def line_values(y):
        ws = next(ws for yy, ws in rows if yy == y)
        out = []
        for i in range(len(cols)):
            cw = col_words(ws, i)
            t = text(cw).strip()
            if t in ("Free", "-"):
                out.append(0.0)
            else:
                a = amounts(cw)
                need(len(a) == 1, "nilai lajur tak boleh dibaca: %r" % text(ws))
                out.append(a[0])
        return out

    y_lab, y_tax, y_ala = find("LABOUR AMOUNT", y_parts), find("SERVICE TAX", y_parts), find("TOTAL ALA CARTE", y_parts)
    y_pack = find("PACKAGE PRICE", y_parts)
    need(y_lab and y_tax and y_ala and y_pack, "baris jumlah tak lengkap")
    parts, labour, tax, ala, pack = (line_values(y) for y in (y_parts, y_lab, y_tax, y_ala, y_pack))
    for i, k in enumerate(keys):
        s = sum(it["unit"] * it["qty"] for it in items if it["on"][i])
        need(close(s, parts[i]), "%s: jumlah alat ganti bertanda %.2f != Total Parts %.2f" % (k, s, parts[i]))
        need(close(parts[i] + labour[i] + tax[i], ala[i]), "%s: parts+labour+tax != ala carte" % k)
        need(abs(tax[i] - labour[i] * 0.08) < 0.02, "%s: service tax bukan 8%% labour" % k)
        need(0 < pack[i] <= ala[i] + 0.01 and pack[i] > ala[i] * 0.85, "%s: package price %.2f pelik (ala carte %.2f)" % (k, pack[i], ala[i]))

    full = []
    after = y_pack
    while True:
        y_f = next((y for y, ws in rows if y > after + 3 and text(ws).upper().startswith("FULL SYNTHETIC")), None)
        if not y_f:
            break
        y_p = find("PACKAGE PRICE", y_f)
        need(y_p, "package price full synthetic tiada")
        label = text([w for w in next(ws for yy, ws in rows if yy == y_f) if w[0] < left])
        vals = line_values(y_p)
        need(all(v >= p - 0.01 and v < p * 2 for v, p in zip(vals, pack)), "harga %s pelik" % label)
        m = re.search(r"(\d+W)\s*-?\s*(\d+)", label)
        full.append({"label": "Full Synthetic" + (" %s-%s" % m.groups() if m else ""), "prices": vals})
        after = y_p
    need(full, "harga Full Synthetic tiada")

    notes, tables = parse_extras(words)
    d = re.search(r"Effective Date\s*:\s*(\d{1,2})\s*(?:st|nd|rd|th)?\s*([A-Za-z]+)\s*(\d{4})", " ".join(page.get_text().split()))
    need(d, "Effective Date tiada")
    packs = [{"key": k, "name": labels[i], "intervals": intervals[i], "parts": parts[i], "labour": labour[i], "tax": tax[i],
              "ala": ala[i], "price": pack[i], "full": [f["prices"][i] for f in full]} for i, k in enumerate(keys)]
    return {"effective": "%s %s %s" % d.groups(), "packages": packs, "items": items,
            "fullLabels": [f["label"] for f in full], "notes": notes, "extras": tables}


def parse_extras(words):
    """Bahagian 'Other Service Requirement': nota asal Toyota + jadual kecil (disemak jumlahnya)."""
    start = next((w[1] for w in words if w[4] == "Requirement:"), None)
    need(start, "'Other Service Requirement' tiada")
    low = [w for w in words if w[1] > start + 5]
    rows = group_rows(low, 2.2)
    tables, used = [], set()
    for y, ws in rows:
        heads = [i for i, w in enumerate(ws) if w[4] == "Parts" and i + 1 < len(ws) and ws[i + 1][4] == "Qty"]
        for i in heads:
            seg = [ws[i]]  # hanya perkataan tajuk jadual ini (baris jadual sebelah boleh sama tinggi)
            for w in ws[i + 1:]:
                if w[4] not in ("Qty", "Unit", "Price", "Total", "Amount", "Package") or w[0] - seg[-1][2] > 110:
                    break
                seg.append(w)
            x0, x1 = seg[0][0] - 4, max(w[2] for w in seg) + 22
            part_rows, total = [], None
            inside = [w for w in low if x0 <= w[0] < x1 and w[1] > seg[0][1] + 4]
            used.update(id(w) for w in seg)
            for yy, rw in group_rows(inside, 3.4):
                used.update(id(w) for w in rw)
                t = text(rw)
                a = amounts(rw)
                if re.match(r"TOTAL\s+AMOUNT", t):
                    need(a, "jumlah jadual tambahan tiada")
                    total = a
                    break
                need(a, "baris jadual tambahan tanpa harga: %r" % t)
                first_rm = next(k for k, w in enumerate(rw) if w[4] == "RM")
                before = rw[:first_rm]
                qty = None
                if before and re.fullmatch(r"\d{1,2}", before[-1][4]):
                    qty, before = int(before[-1][4]), before[:-1]
                nm = text(before).strip()
                need(nm, "nama jadual tambahan tiada: %r" % t)
                if qty is None:
                    part_rows.append({"name": nm, "total": a[0]})
                else:
                    need(len(a) >= 2 and close(a[0] * qty, a[1]), "qty x unit != jumlah: %r" % t)
                    part_rows.append({"name": nm, "qty": qty, "unit": a[0], "total": a[1]})
            need(total and part_rows, "jadual tambahan tak lengkap")
            s = sum(r["total"] for r in part_rows)
            need(close(s, total[0]), "jadual tambahan: jumlah baris %.2f != TOTAL %.2f (%s)" % (s, total[0], part_rows[0]["name"]))
            tables.append({"y": seg[0][1], "x": x0, "rows": part_rows, "total": total[0],
                           "package": total[1] if len(total) > 1 else None})
    # nota: baris bermula "-" (lajur kiri & kanan dibaca berasingan)
    rest = [w for w in low if id(w) not in used]
    split = 235
    notes = []
    for lo, hi in ((0, split), (split, 600)):
        cur = None
        for y, ws in group_rows([w for w in rest if lo <= w[0] < hi], 3.4):
            t = text(ws).strip()
            if t.startswith("-"):
                cur = {"y": ws[0][1], "x": ws[0][0], "t": t.lstrip("- ").strip()}
                notes.append(cur)
            elif cur and t != "Note:" and y - cur.get("last", cur["y"]) < 22:
                cur["t"] += " " + t
            else:
                continue
            cur["last"] = y
    for n in notes:
        n["t"] = re.sub(r"\s*(Cooling system|Continuously Variable Transmission) capacity:.*$", "", n["t"]).strip()
    notes = [n for n in notes if n["t"] and not n["t"].startswith("Please refer below")]
    for tb in tables:
        above = [n for n in notes if n["y"] < tb["y"] and (n["x"] < split) == (tb["x"] < split)]
        need(above, "jadual tambahan tanpa nota: %s" % tb["rows"][0]["name"])
        tb["note"] = max(above, key=lambda n: n["y"])["t"]
    linked = {tb["note"] for tb in tables}
    plain = [n["t"] for n in sorted(notes, key=lambda n: n["y"]) if n["t"] not in linked]
    tables.sort(key=lambda t: (t["x"], t["y"]))
    for tb in tables:
        del tb["x"], tb["y"]
    return plain, tables


def load(path, default):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return default


def main():
    mx = json.loads((ROOT / "maxcheck" / "data.js").read_text(encoding="utf-8").split("=", 1)[1].strip().rstrip(";"))
    models = {m["id"]: m for g in mx["groups"] for m in g["models"]}
    old = load(OUT, {}).get("models", {})
    today = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).date().isoformat()
    out, failed = {}, []
    for mid, site_id in MODELS.items():
        try:
            m = models.get(mid)
            need(m, "model tiada dalam maxcheck/data.js")
            blob = fetch(SITE + m["pdf"])
            need(blob[:4] == b"%PDF", "bukan PDF")
            sha = hashlib.sha256(blob).hexdigest()[:12]
            doc = pymupdf.open(stream=blob, filetype="pdf")
            variants = []
            for p in m["pages"]:  # hanya muka surat yang dipapar di /maxcheck/ (had generasi)
                no = int(re.search(r"-(\d+)-[0-9a-f]{6}\.", p["img"]).group(1))
                try:
                    v = parse_page(doc[no - 1])
                except Bad as e:
                    raise Bad("muka surat %d (%s): %s" % (no, p["code"], e))
                v.update(label=p["label"], code=p["code"], page=no)
                variants.append(v)
            need(variants, "tiada muka surat")
            out[site_id] = {"mx": mid, "name": m["name"], "pdf": SITE + m["pdf"], "sha": sha, "checkedAt": today, "variants": variants}
            print("Service %s: %d jadual disemak" % (mid, len(variants)))
        except Exception as e:  # kekalkan data lama (tarikh semakan lama kekal)
            if site_id in old:
                out[site_id] = old[site_id]
            failed.append("%s: %s" % (mid, e))
    if out:
        OUT.parent.mkdir(exist_ok=True)
        OUT.write_text(json.dumps({"models": out}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")
    if failed:
        print("::error::Harga service gagal disemak (data lama dikekalkan): " + "; ".join(failed))
        sys.exit(1)


if __name__ == "__main__":
    main()
