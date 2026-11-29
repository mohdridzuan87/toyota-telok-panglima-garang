"""Harga tambahan warna daripada PDF senarai harga rasmi Toyota, dibaca ikut KEDUDUKAN teks (PyMuPDF).

Guna: python scripts/colours.py <fail.pdf>   -> JSON {"rows":[{code,name,price,star}]}
Dua sumber harga dalam PDF Toyota:
  1) lajur "Price" dalam jadual warna (cth. Vios, Corolla)
  2) nota bawah jadual "Additional Price of RM 800.00 for A, B & C." (cth. Camry, bZ4X, Alphard)
Warna yang bertanda bintang dalam PDF mesti ada harga; scripts/update.mjs menyemaknya.
"""
import json
import re
import sys

import pymupdf

STARS = "★"


def norm(s):
    s = re.sub(r"\(\s*2-?\s?tone\s*\)|\b2-?\s?tone\b", " twotone ", s.lower())
    s = re.sub(r"\bii\b", "2", s).replace("gray", "grey")
    s = re.sub(r"\b(mica|metallic|solid|mc)\b", " ", s)
    return " ".join(re.sub(r"[^a-z0-9]+", " ", s).split())


def mid_x(w):
    return (w[0] + w[2]) / 2


def mid_y(w):
    return (w[1] + w[3]) / 2


def read_page(page):
    words = page.get_text("words")
    rows = []
    for head in [w for w in words if w[4] == "Code"]:
        hx, hy = mid_x(head), mid_y(head)
        cands = sorted((w for w in words
                        if hy + 4 < mid_y(w) < hy + 260 and abs(mid_x(w) - hx) < 16
                        and re.fullmatch(r"[A-Z0-9]{3}", w[4])), key=mid_y)
        if not cands:
            continue
        ys = [mid_y(w) for w in cands]
        pitch = min([b - a for a, b in zip(ys, ys[1:]) if b - a > 4] or [14])
        table = []
        for w in cands:
            y = mid_y(w)
            left = sorted((x for x in words if abs(mid_y(x) - y) < pitch * 0.45 and x[2] <= w[0] + 1 and w[0] - x[0] < 235),
                          key=lambda x: x[0])
            label = " ".join(x[4] for x in left)
            label = re.sub(r"^Colou?rs\s+", "", label)
            m = re.match(r"^\d{1,2}\)?\s+(.+)$", label)  # baris warna bermula dengan nombor
            if not m:
                continue
            raw = m.group(1)
            star = any(c in raw for c in STARS)
            name = re.sub(r"(\s+v)+$|^(v\s+)+", "", re.sub("[%s]" % STARS, " ", raw).strip()).strip()
            table.append({"code": w[4], "name": " ".join(name.split()), "price": 0, "star": star, "y": y, "x0": left[0][0]})
        if not table:
            continue

        # 1) lajur "Price"
        price_head = [x for x in words if x[4] == "Price" and abs(mid_y(x) - hy) < 9 and x[0] > head[2]]
        right = head[2] + 330
        if price_head:
            px = mid_x(price_head[0])
            right = price_head[0][2] + 40
            for i, x in enumerate(words):
                if x[4] == "RM" and i + 1 < len(words):
                    num, cx = words[i + 1][4], (x[0] + words[i + 1][2]) / 2
                elif x[4].startswith("RM"):
                    num, cx = x[4][2:], mid_x(x)
                else:
                    continue
                m = re.fullmatch(r"([\d,]+)(?:\.\d+)?", num)
                if not m or abs(cx - px) > 45:
                    continue
                near = [r for r in table if abs(mid_y(x) - r["y"]) < pitch * 0.5]
                if near:
                    min(near, key=lambda r: abs(mid_y(x) - r["y"]))["price"] = int(m.group(1).replace(",", ""))

        # 2) nota bawah jadual (hanya teks dalam lebar jadual supaya teks di sebelah kanan tak masuk)
        last = max(r["y"] for r in table)
        left_edge = min(r["x0"] for r in table) - 30
        below = [x for x in words if last + pitch * 0.5 < mid_y(x) < last + 75 and left_edge < x[0] < right]
        below.sort(key=lambda x: (x[5], x[6], x[7]))
        note = " ".join(x[4] for x in below)
        start = note.find("Additional Price")
        if start >= 0:
            note = re.split(r"\bNote\b", note[start:])[0]
            for seg in re.finditer(r"RM\s?([\d,]+)(?:\.\d+)?\s+for\s+(.+?)(?=(?:,|\band\b)?\s*RM\s?[\d,]|$)", note):
                amount = int(seg.group(1).replace(",", ""))
                rest = " %s " % norm(seg.group(2))
                # nama paling panjang dahulu: "(2-tone) Platinum White Pearl" tak boleh dikira sebagai "Platinum White Pearl"
                for r in sorted(table, key=lambda r: -len(norm(r["name"]))):
                    key = " %s " % norm(r["name"])
                    if key.strip() and key in rest:
                        rest = rest.replace(key, " | ", 1)
                        r["price"] = amount
        rows += table
    return rows


def read_pdf(path):
    rows, seen = [], set()
    with pymupdf.open(path) as doc:
        for page in doc:
            for r in read_page(page):
                if r["code"] not in seen:
                    seen.add(r["code"])
                    rows.append({k: r[k] for k in ("code", "name", "price", "star")})
    return rows


if __name__ == "__main__":
    print(json.dumps({"rows": read_pdf(sys.argv[1])}))
