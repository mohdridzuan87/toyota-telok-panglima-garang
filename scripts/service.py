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
# slug URL yang lebih kemas daripada nama fail PDF Toyota (id Maxcheck -> /service/<slug>/)
SLUGS = {"bz4x-hev": "bz4x", "yaris-cross-bsuv": "yaris-cross", "rav-4": "rav4", "chr": "c-hr"}
MIN_TEXT = 0.5  # kalau kurang separuh jadual lulus, ada perubahan besar: jangan timpa data
NAMES = {"COMPULSORY1STSERVICE": ("c1", "Compulsory 1st Service"), "COMPULSORY2NDSERVICE": ("c2", "Compulsory 2nd Service"),
         "ADVANCE": ("adv", "Advance"), "ADVANCEPLUS": ("advplus", "Advance Plus"), "BASIC": ("basic", "Basic"),
         "1STSERVICE": ("s1", "1st Service"), "SERVICEA": ("sa", "Service A"), "SERVICEB": ("sb", "Service B"),
         "SERVICEC": ("sc", "Service C"), "SERVICED": ("sd", "Service D"), "SERVICEE": ("se", "Service E")}


# Jadual yang angka dalam PDF TOYOTA SENDIRI tak sepadan. Setiap satu dibaca dengan mata (30 Nov 2026) dan bacaan teks betul;
# harga dipapar tepat seperti Toyota tulis, dengan amaran automatik. Kunci = (cap PDF, muka surat): bila Toyota tukar PDF,
# pengecualian ini terbatal sendiri dan semakan penuh terpakai semula. Jangan tambah tanpa semak helaian itu dengan mata.
VERIFIED = {
    ("118381d01f2a", 1): {"ticks"},  # Toyota 86 ZN6: jumlah alat ganti bertanda beza RM0.30 daripada Total Parts
    ("0dbf57f014f0", 1): {"pack"},   # Rush F850: Package Price Compulsory 1st RM268 > Ala Carte RM227.25
    ("7df6591344c3", 5): {"ticks"},  # Hilux GUN135: harga unit minyak tak sepadan Total Parts (beza RM70 / RM50)
    ("c2e5b646c369", 2): {"ticks"},  # GR Yaris AT: Air Cleaner bertanda tapi tak dikira dalam Total Parts (RM199.20)
    ("3b8ab3507382", 1): {"pack"},   # Corolla Cross HEV ZVG10: Package Price Advance & Advance Plus > Ala Carte
}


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


def title_label(s):
    s = " ".join(s.split()).strip(" -|").title().replace(" Formulation", "")
    return re.sub(r"\s*-?\s*(\d+)\s*W\s*-?\s*(\d+)", r" \1W-\2", s, flags=re.I).strip()


def covered_words(page, draws, words):
    """Perkataan yang ditindih lapisan isi (kotak latar) yang dilukis SELEPAS teks itu, jadi tak nampak pada jadual."""
    seq = {}
    for span in page.get_texttrace():
        for ch in span["chars"]:
            seq[(chr(ch[0]), round(ch[3][0]), round((ch[3][1] + ch[3][3]) / 2))] = span["seqno"]
    fills = [d for d in draws if d["type"] in ("f", "fs") and d.get("fill") is not None and (d.get("fill_opacity") or 1) > 0.99
             and d["rect"].width > 30 and d["rect"].height > 8]
    hidden = []
    for w in words:
        x, y = round(w[0]), (w[1] + w[3]) / 2
        n = next((seq[(w[4][0], x + dx, round(y) + dy)] for dx in (0, -1, 1) for dy in (0, -1, 1, -2, 2) if (w[4][0], x + dx, round(y) + dy) in seq), None)
        if n is not None and any(d["seqno"] > n and pymupdf.Point((w[0] + w[2]) / 2, y) in d["rect"] for d in fills):
            hidden.append(w)
    return hidden


def parse_page(page, allow=frozenset()):
    words = page.get_text("words")
    draws = page.get_drawings()
    rows = group_rows(words)

    def row_at(y):
        return next(ws for yy, ws in rows if yy == y)

    def find(prefix, after=0, within=10000):
        for y, ws in rows:
            if after < y < after + within and text(ws).upper().startswith(prefix):
                return y
        return None

    age = next((y for y, ws in rows if "Odometer" in text(ws)), None)
    need(age, "baris 'Age (Month) or Odometer' tiada")
    qty_head = next((w for w in sorted(words, key=lambda w: w[1]) if w[4] == "Qty" and w[1] > age and w[0] < page.rect.width * 0.66), None)
    need(qty_head, "tajuk Qty tiada")
    lines = sorted({round(d["rect"].x0, 1) for d in draws if d["rect"].width < 1 and d["rect"].height > 60 and d["rect"].y0 < 230 and d["rect"].x0 > qty_head[2]})
    need(len(lines) >= 2, "garisan lajur tiada")
    edges = [lines[0]]
    for x in lines[1:]:
        if x - edges[-1] > 20:
            edges.append(x)
    edges.append(page.rect.width - 6)
    cols = list(zip(edges[:-1], edges[1:]))
    left = edges[0]

    def col_words(ws, i):
        return [w for w in ws if cols[i][0] <= cx(w) < cols[i][1]]

    head = [w for w in words if age - 24 < (w[1] + w[3]) / 2 < age - 5]
    keys, labels = [], []
    for i in range(len(cols)):
        t = re.sub(r"[^A-Z0-9]", "", "".join(w[4] for w in sorted(col_words(head, i), key=lambda w: w[0])).upper())
        need(t in NAMES, "nama pakej tidak dikenali: %r" % t)
        keys.append(NAMES[t][0])
        labels.append(NAMES[t][1])
    need(len(keys) >= 2 and len(set(keys)) == len(keys), "senarai pakej pelik: %s" % keys)

    y_parts = find("TOTAL PARTS AMOUNT")
    need(y_parts, "Total Parts Amount tiada")
    y_qty = (qty_head[1] + qty_head[3]) / 2
    # tajuk jadual (cth. SYNTHETIC FORMULATION / DIESEL ENGINES); sesetengah jadual tiada tajuk
    base = ""
    for y, ws in rows:
        if y_qty - 14 < y < y_qty + 3:
            t = re.sub(r"\b(Unit|Price|Qty|Lubricants|Fluids)\b|/", " ", text([w for w in ws if w[0] < qty_head[0]]))
            if re.search(r"SYNTHETIC|MINERAL|DIESEL", t, re.I):
                base = " ".join(t.split()).strip(" -|").title()
                if base == "Diesel Engines":  # tajuk enjin, bukan jenis minyak
                    base = ""
    intervals = [[] for _ in cols]
    for y, ws in rows:
        if age + 3 < y < y_qty - 5:
            for i in range(len(cols)):
                for m in re.finditer(r"(\d+)\s*mths?\s*/\s*([\d,]+)\s*km", text(col_words(ws, i))):
                    intervals[i].append([int(m.group(1)), int(num(m.group(2)))])
    need(all(intervals), "ada pakej tanpa selang km")
    kms = [k for iv in intervals for _, k in iv]
    need(len(kms) == len(set(kms)), "km yang sama dalam dua pakej")

    ticks = [d["rect"] for d in draws if d["type"] == "f" and 5 < d["rect"].width < 14 and 5 < d["rect"].height < 14]
    # setiap baris alat ganti berpaut pada "RM" harga unit; lajur Qty kadang tak sama tinggi, jadi dipadankan ikut urutan
    area = [w for w in words if w[0] < left and y_qty + 3 < (w[1] + w[3]) / 2 < y_parts - 5]
    mid = lambda w: (w[1] + w[3]) / 2
    anchors = sorted([w for w in area if w[4] == "RM"], key=mid)
    need(len(anchors) >= 2, "terlalu sedikit baris alat ganti")
    right = max(w[2] for w in area if re.fullmatch(r"[\d,]+\.\d{2}", w[4]))
    qtys = sorted([w for w in area if w[0] > right and re.fullmatch(r"\d{1,2}", w[4])], key=mid)
    if len(qtys) != len(anchors):  # cth. Fortuner: digit Qty lama tertinggal di bawah latar jadual
        gone = covered_words(page, draws, qtys)
        qtys = [w for w in qtys if w not in gone]
        area = [w for w in area if w not in gone]
    need(len(qtys) == len(anchors), "bilangan Qty (%d) tak sama dengan baris harga (%d)" % (len(qtys), len(anchors)))
    own, loose = [[] for _ in anchors], []
    for w in area:
        if w in qtys:
            continue
        i = min(range(len(anchors)), key=lambda k: abs(mid(w) - mid(anchors[k])))
        (own[i] if abs(mid(w) - mid(anchors[i])) < 4.9 else loose).append(w)
    for _, ws in group_rows(loose, 3.0):
        rest = re.sub(r"\b(Unit|Price|Qty)\b|[\s/]", "", text(ws)).lower()
        need(rest in ("", "lubricantsfluids", "parts") or re.fullmatch(r".*(synthetic|mineral|diesel)(formulation|engines)?", rest), "baris tanpa harga: %r" % text(ws))
    items = []
    for n, anchor in enumerate(anchors):
        y = mid(anchor)
        lw = sorted(own[n], key=lambda w: w[0])
        name = text([w for w in lw if w[0] > 30 and w[2] < anchor[0]]).strip()
        price = amounts([w for w in lw if w[0] > anchor[0]])
        need(name and len(price) == 1, "baris alat ganti tak boleh dibaca: %r" % text(lw))
        qty = [int(qtys[n][4])]
        need(abs(mid(qtys[n]) - y) < 8, "Qty jauh daripada barisnya: %r" % name)
        on = [False] * len(cols)
        for t in ticks:
            if abs((t.y0 + t.y1) / 2 - y) < 5.5:
                for i, (a, b) in enumerate(cols):
                    if a <= (t.x0 + t.x1) / 2 < b:
                        on[i] = True
        # "(2 bottles)" di sebelah tanda = kuantiti khas pakej itu
        per = []
        near = [w for w in words if w[0] >= left and abs((w[1] + w[3]) / 2 - y) < 5.5]
        for i in range(len(cols)):
            m = re.search(r"\(?\s*(\d+)\s*(?:bottles?|btls?)", text(sorted(col_words(near, i), key=lambda w: w[0])), re.I)
            per.append(int(m.group(1)) if m else None)
        items.append({"name": name, "unit": price[0], "qty": qty[0], "on": on, "per": per})
    need(len(items) >= 2, "terlalu sedikit baris alat ganti")

    def line_values(y):
        ws = row_at(y)
        out = []
        for i in range(len(cols)):
            cw = col_words(ws, i)
            t = text(cw).strip()
            if t.upper() in ("FREE", "-", "RM -"):
                out.append(0.0)
            else:
                a = amounts(cw)
                need(len(a) == 1, "nilai lajur tak boleh dibaca: %r" % text(ws))
                out.append(a[0])
        return out

    y_lab, y_tax, y_ala = find("LABOUR AMOUNT", y_parts), find("SERVICE TAX", y_parts), find("TOTAL ALA CARTE", y_parts)
    need(y_lab and y_tax and y_ala, "baris jumlah tak lengkap")
    parts, labour, tax, ala = (line_values(y) for y in (y_parts, y_lab, y_tax, y_ala))
    y_ev = next((y for y, ws in rows if y_lab < y < y_tax and text(ws).upper().startswith("EV INSPECTION")), None)
    ev = line_values(y_ev) if y_ev else [0.0] * len(cols)
    y_pack = find("PACKAGE PRICE", y_ala, 24)
    if y_pack and not amounts([w for w in row_at(y_pack) if w[0] >= left]):
        y_pack = None
    pack = line_values(y_pack) if y_pack else None  # sesetengah jadual (EV, GR) tiada Package Price
    odd, over = [], []
    for i, k in enumerate(keys):
        s = sum(it["unit"] * (it["per"][i] or it["qty"]) for it in items if it["on"][i])
        if not close(s, parts[i]):
            odd.append({"name": labels[i], "ticked": round(s, 2), "parts": parts[i]})
        need(close(parts[i] + labour[i] + ev[i] + tax[i], ala[i]), "%s: parts+labour+tax != ala carte" % labels[i])
        need(abs(tax[i] - (labour[i] + ev[i]) * 0.08) < 0.02, "%s: service tax bukan 8%% labour" % labels[i])
        if pack:
            fine = 0 < pack[i] <= ala[i] + 0.01 and pack[i] > ala[i] * 0.85
            if not fine and "pack" in allow and ala[i] * 0.85 < pack[i] < ala[i] * 1.5:  # disahkan dengan mata, lihat VERIFIED
                over.append({"name": labels[i], "price": pack[i], "ala": ala[i]})
                continue
            need(fine, "%s: package price %.2f pelik (ala carte %.2f)" % (labels[i], pack[i], ala[i]))

    # kalau lebih separuh pakej tak sepadan, bacaan tak boleh dipercayai
    need("ticks" in allow or len(odd) <= len(keys) // 2, "%s: jumlah alat ganti bertanda %.2f != Total Parts %.2f" % ((odd[0]["name"], odd[0]["ticked"], odd[0]["parts"]) if odd else ("", 0, 0)))

    y_req = next(((w[1] + w[3]) / 2 for w in sorted(words, key=lambda w: w[1]) if w[4] == "Requirement:"), page.rect.height)
    full = []
    after = y_pack
    while after:
        y_f = next((y for y, ws in rows if after + 3 < y < min(after + 40, y_req) and not ws[0][4].startswith("-")
                    and re.search(r"SYNTHETIC|MINERAL", text([w for w in ws if w[0] < left]), re.I) and not re.search(r"quoted|price may", text(ws), re.I)), None)
        if not y_f:
            break
        y_p = find("PACKAGE PRICE", y_f, 24)
        need(y_p, "package price pilihan minyak tiada")
        label = title_label(text([w for w in row_at(y_f) if w[0] < left]))
        vals = line_values(y_p)
        need(all(p * 0.6 < v < p * 2 for v, p in zip(vals, pack)), "harga %s pelik" % label)
        full.append({"label": label, "prices": vals})
        after = y_p
    # semua baris Package Price di bahagian utama mesti sudah dibaca (elak pilihan minyak tertinggal)
    seen = sum(1 for y, ws in rows if y_parts < y < y_req and "PACKAGE PRICE" in text([w for w in ws if w[0] < left]).upper() and amounts([w for w in ws if w[0] >= left]))
    need(seen == (1 + len(full) if pack else 0), "ada baris Package Price yang tak dibaca (%d)" % seen)

    try:
        notes, tables = parse_extras(words)
    except Bad as e:  # jadual utama lulus; bahagian tambahan dipapar sebagai gambar jadual rasmi
        notes, tables = [], None
        print("  tambahan jadi gambar:", e)
    d = re.search(r"Effective Date\s*:\s*(\d{1,2})\s*(?:st|nd|rd|th)?\s*([A-Za-z]+)\s*(\d{4})", " ".join(page.get_text().split()))
    need(d, "Effective Date tiada")
    packs = [{"key": k, "name": labels[i], "intervals": intervals[i], "parts": parts[i], "labour": labour[i], "tax": tax[i],
              **({"ev": ev[i]} if y_ev else {}),
              "ala": ala[i], "price": pack[i] if pack else None, "full": [f["prices"][i] for f in full]} for i, k in enumerate(keys)]
    return {"effective": "%s %s %s" % d.groups(), "base": base, "packages": packs, "items": items,
            "fullLabels": [f["label"] for f in full], "notes": notes, "extras": tables, "odd": odd, **({"over": over} if over else {})}


def parse_extras(words):
    """Bahagian 'Other Service Requirement': nota asal Toyota + jadual kecil (disemak jumlahnya)."""
    start = next((w[1] for w in words if w[4] == "Requirement:"), None)
    if not start:
        return [], []
    low = [w for w in words if w[1] > start + 5]
    tables, used = [], set()
    for first in sorted([w for w in low if w[4] == "Parts"], key=lambda w: (w[1], w[0])):
            near = sorted([w for w in low if abs(w[1] - first[1]) < 4.5 and w[0] > first[0]], key=lambda w: w[0])
            seg = [first]  # hanya perkataan tajuk jadual ini (baris jadual sebelah boleh sama tinggi)
            for w in near:
                if w[4] not in ("Description", "Qty", "Unit", "Price", "Total", "Amount", "Package") or w[0] - seg[-1][2] > 130:
                    break
                seg.append(w)
            if not any(w[4] == "Qty" for w in seg):
                continue
            x0, x1 = seg[0][0] - 4, max(w[2] for w in seg) + 22
            part_rows, total, bottom = [], None, None
            inside = [w for w in low if x0 <= w[0] < x1 and w[1] > seg[0][1] + 4]
            used.update(id(w) for w in seg)
            for yy, rw in group_rows(inside, 3.4):
                used.update(id(w) for w in rw)
                t = text(rw)
                a = amounts(rw)
                if re.match(r"TOTAL\s+AMOUNT", t):
                    need(a, "jumlah jadual tambahan tiada")
                    total, bottom = a, max(w[3] for w in rw)
                    break
                need(a, "baris jadual tambahan tanpa harga: %r" % t)
                first_rm = next((k for k, w in enumerate(rw) if w[4] == "RM"), None)
                need(first_rm is not None, "baris jadual tambahan tanpa RM: %r" % t)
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
            tables.append({"y": seg[0][1], "bottom": bottom, "x0": x0, "x1": x1, "rows": part_rows, "total": total[0],
                           "package": total[1] if len(total) > 1 else None})

    # nota: pecahkan setiap baris ikut jurang besar supaya lajur bersebelahan tak bercantum
    segs = []
    for y, ws in group_rows([w for w in low if id(w) not in used], 2.4):
        cur = [ws[0]]
        for w in ws[1:]:
            gap = w[0] - cur[-1][2]
            if gap > 16 or (gap > 3 and any(-8 < w[0] - t["x0"] < 6 for t in tables)):
                segs.append(cur)
                cur = []
            cur.append(w)
        segs.append(cur)
    segs = [{"x": s[0][0], "y": s[0][1], "t": text(s).strip()} for s in segs]
    skip = re.compile(r"^(Note:?|Other Service Requirement:?|-?\s*Please refer below.*|toyota\.com.*|Maxcheck.*|TOYOTA.*|GENUINE.*|QUALITY.*)$")
    segs = [s for s in segs if not skip.match(s["t"])]
    taken = set()

    def clean(group):
        t = " ".join(s["t"] for s in group).lstrip("- ").strip()
        return re.sub(r"\s*(Cooling system|Continuously Variable Transmission|Automatic Transmission|ATF Fluid|Fuel Filter) capacity\s*:", "", t).strip()

    tables.sort(key=lambda t: t["y"])
    for tb in tables:
        floor = max([o["bottom"] for o in tables if o["bottom"] < tb["y"] and o["x0"] < tb["x1"] and tb["x0"] < o["x1"]] or [0])
        cand = sorted([s for s in segs if id(s) not in taken and floor - 1 < s["y"] < tb["y"] - 3 and tb["x0"] - 14 <= s["x"] < tb["x0"] + 70], key=lambda s: s["y"])
        dash = [i for i, s in enumerate(cand) if s["t"].startswith("-")]
        if dash:
            cand = cand[dash[-1]:]
        need(cand, "jadual tambahan tanpa nota: %s" % tb["rows"][0]["name"])
        taken.update(id(s) for s in cand)
        tb["note"] = clean(cand)
    notes = []
    for s in sorted([s for s in segs if id(s) not in taken], key=lambda s: (round(s["x"] / 120), s["y"])):
        last = notes[-1][-1] if notes else None
        if last and not s["t"].startswith("-") and abs(s["x"] - last["x"]) < 14 and 0 < s["y"] - last["y"] < 12:
            notes[-1].append(s)
        else:
            notes.append([s])
    plain = [clean(g) for g in sorted(notes, key=lambda g: g[0]["y"])]
    plain = [n for n in plain if len(n) > 3]
    need(sum(1 for w in low if w[4] == "TOTAL") == len(tables), "ada jadual tambahan yang tak dibaca")
    junk = re.compile(r"\bRM\b|TOTAL AMOUNT|Total Amount|Unit Price")
    need(not any(junk.search(n) for n in plain + [t["note"] for t in tables]), "nota bercampur dengan isi jadual")
    need(all(len(t["note"]) >= 8 for t in tables), "tajuk jadual tambahan tak jelas")
    tables.sort(key=lambda t: (t["x0"], t["y"]))
    for tb in tables:
        for k in ("x0", "x1", "y", "bottom"):
            del tb[k]
    return plain, tables


def load(path, default):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return default


def main():
    mx = json.loads((ROOT / "maxcheck" / "data.js").read_text(encoding="utf-8").split("=", 1)[1].strip().rstrip(";"))
    old = load(OUT, {}).get("models", {})
    today = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).date().isoformat()
    out, failed, as_image, odd_list, text_ok = {}, [], [], [], 0
    for g in mx["groups"]:
        for m in g["models"]:
            sid = SLUGS.get(m["id"], m["id"])
            try:
                blob = fetch(SITE + m["pdf"])
                need(blob[:4] == b"%PDF", "bukan PDF")
                doc = pymupdf.open(stream=blob, filetype="pdf")
                before = {(v["code"], v["label"]) for v in old.get(sid, {}).get("variants", []) if v.get("ok", True) and not v.get("odd") and not v.get("over")}
                stamp = hashlib.sha256(blob).hexdigest()[:12]
                variants = []
                for p in m["pages"]:  # hanya muka surat yang dipapar di /maxcheck/ (had generasi)
                    no = int(re.search(r"-(\d+)-[0-9a-f]{6}\.", p["img"]).group(1))
                    try:
                        v = parse_page(doc[no - 1], VERIFIED.get((stamp, no), frozenset()))
                        v["ok"] = True
                        text_ok += 1
                        if v.get("over"):
                            odd_list.append("%s muka %d (%s): Package Price > Ala Carte (%s)" % (m["id"], no, p["code"], ", ".join(o["name"] for o in v["over"])))
                        if v["odd"]:
                            line = "%s muka %d (%s): tanda tak sepadan Total Parts (%s)" % (m["id"], no, p["code"], ", ".join(o["name"] for o in v["odd"]))
                            odd_list.append(line)
                            if (p["code"], p["label"]) in before:
                                failed.append("dulu bersih, sekarang bermasalah: " + line)
                    except Exception as e:  # tak lulus semakan: halaman papar gambar jadual rasmi, bukan angka teks
                        v = {"ok": False, "reason": str(e)[:200]}
                        as_image.append("%s muka %d (%s): %s" % (m["id"], no, p["code"], e))
                        if (p["code"], p["label"]) in before:
                            failed.append("%s muka %d (%s) dulu lulus, sekarang tidak: %s" % (m["id"], no, p["code"], e))
                    v.update(label=p["label"], code=p["code"], page=no, note=p.get("note", ""), img="maxcheck/" + p["img"], w=p["w"], h=p["h"])
                    variants.append(v)
                need(variants, "tiada muka surat")
                out[sid] = {"mx": m["id"], "name": m["name"], **({"also": m["also"]} if m.get("also") else {}), "group": g["name"], "pdf": SITE + m["pdf"],
                            "sha": hashlib.sha256(blob).hexdigest()[:12], "checkedAt": today, "variants": variants}
            except Exception as e:  # PDF tak dapat dibaca: kekalkan data lama (tarikh semakan lama kekal)
                if sid in old:
                    out[sid] = old[sid]
                failed.append("%s: %s" % (m["id"], e))
    total = text_ok + len(as_image)
    if len(out) < 25 or text_ok < total * MIN_TEXT:
        sys.exit("::error::Harga service: hanya %d daripada %d jadual lulus (%d model); data lama dikekalkan." % (text_ok, total, len(out)))
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(json.dumps({"models": out}, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8", newline="\n")
    print("Harga service: %d model, %d jadual teks disemak, %d jadual dipapar sebagai gambar" % (len(out), text_ok, len(as_image)))
    for line in odd_list:
        print("  amaran:", line[:220])
    for line in as_image:
        print("  gambar:", line[:220])
    if failed:
        print("::error::Harga service perlu disemak: " + "; ".join(failed)[:1500])
        sys.exit(1)


if __name__ == "__main__":
    main()
