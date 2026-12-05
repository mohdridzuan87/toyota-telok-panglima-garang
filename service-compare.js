// Alat banding kos service (halaman /service/ dan /en/service/): sehingga 3 kereta, jumlah setiap tahun dan sehingga 100,000km.
// Data: window.SVC (service-compare-data.js, dijana oleh scripts/seo.mjs dari data/service.json), teks: window.SVCL.
(function () {
  "use strict";
  var D = window.SVC, L = window.SVCL;
  var slotsEl = document.getElementById("scSlots"), out = document.getElementById("scOut"), wa = document.getElementById("scWa");
  if (!D || !L || !slotsEl || !out) return;
  var M = D.m, NM = D.nm, YEARS = 5, KM = 100000, SLOTS = 3;
  var DEFAULTS = [["vios-hev", 0], ["vios", 0], null];
  var sel = DEFAULTS.map(function (d) {
    if (!d) return null;
    for (var i = 0; i < M.length; i++) if (M[i][0] === d[0]) return [i, d[1]];
    return null;
  });
  var r2 = function (n) { return Math.round(n * 100) / 100; };
  var money = function (n) { return "RM" + r2(n).toLocaleString("en-MY", { minimumFractionDigits: 0, maximumFractionDigits: 2 }); };
  var el = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  // jumlah ikut tahun (bulan 1-12 = tahun 1, dst) dan jumlah semua service sehingga 100,000km
  function calc(v) {
    var y = [], t = 0, c = 0, ym = 0, i;
    for (i = 0; i < YEARS; i++) y.push(0);
    v[3].forEach(function (s) {
      if (s[1] <= KM) { t += s[2]; c++; }
      if (s[0] <= YEARS * 12) { y[Math.ceil(s[0] / 12) - 1] += s[2]; ym += s[2]; }
    });
    return { y: y.map(r2), t: r2(t), c: c, mismatch: Math.abs(t - ym) > 0.005 };
  }

  function option(sel, value, text, chosen) { var o = el("option", "", text); o.value = value; if (chosen) o.selected = true; sel.appendChild(o); }

  function buildSlots() {
    slotsEl.textContent = "";
    for (var s = 0; s < SLOTS; s++) (function (s) {
      var box = el("div", "sc-slot"), cur = sel[s];
      box.appendChild(el("span", "sc-n", L.car + " " + (s + 1)));
      var ms = el("select"); ms.setAttribute("aria-label", L.model + " " + (s + 1));
      option(ms, "", s === 0 ? L.pick : "– " + L.none + " –", !cur);
      M.forEach(function (m, i) { option(ms, String(i), m[1], cur && cur[0] === i); });
      var vs = el("select"); vs.setAttribute("aria-label", L.variant + " " + (s + 1));
      function fillVariants() {
        vs.textContent = "";
        if (!sel[s]) { vs.disabled = true; option(vs, "", "–", true); return; }
        vs.disabled = false;
        M[sel[s][0]][2].forEach(function (v, i) { option(vs, String(i), v[0] + (v[1] ? " · " + v[1] : ""), sel[s][1] === i); });
      }
      fillVariants();
      ms.addEventListener("change", function () { sel[s] = ms.value === "" ? null : [Number(ms.value), 0]; fillVariants(); render(); });
      vs.addEventListener("change", function () { if (sel[s]) { sel[s][1] = Number(vs.value); render(); } });
      box.appendChild(ms); box.appendChild(vs); slotsEl.appendChild(box);
    })(s);
  }

  function carsNow() {
    return sel.filter(Boolean).map(function (c) {
      var m = M[c[0]], v = m[2][c[1]];
      return { name: m[1], v: v, label: v[0] + (v[1] ? " · " + v[1] : ""), base: v[2], r: calc(v) };
    });
  }

  function render() {
    var cars = carsNow(); out.textContent = "";
    if (!cars.length) { out.appendChild(el("p", "p-note", L.empty)); updateWa(cars); return; }
    var wrap = el("div", "sc-wrap"), tb = el("table", "sc-table"), head = el("thead"), hr = el("tr");
    hr.appendChild(el("th")).scope = "col";
    var min = Math.min.apply(null, cars.map(function (c) { return c.r.t; }));
    cars.forEach(function (c) {
      var th = el("th", c.r.t === min && cars.length > 1 ? "sc-low-h" : ""); th.scope = "col";
      th.appendChild(el("span", "", c.name)); th.appendChild(el("span", "sc-vn", c.label)); if (c.base) th.appendChild(el("span", "sc-vn", c.base));
      hr.appendChild(th);
    });
    head.appendChild(hr); tb.appendChild(head);
    var body = el("tbody");
    function row(label, cells, cls) {
      var tr = el("tr", cls || ""), th = el("th", "", label); th.scope = "row"; tr.appendChild(th);
      cells.forEach(function (c) { tr.appendChild(el("td", c[1] || "", c[0])); });
      body.appendChild(tr);
    }
    for (var y = 0; y < YEARS; y++) row(L.year + " " + (y + 1), cars.map(function (c) { return [money(c.r.y[y])]; }));
    row(L.total, cars.map(function (c) { return [money(c.r.t), c.r.t === min && cars.length > 1 ? "sc-low" : ""]; }), "sc-total");
    row(L.count, cars.map(function (c) { return [String(c.r.c)]; }));
    if (cars.length > 1) row(L.diff, cars.map(function (c) { return c.r.t === min ? [L.low, "sc-low"] : ["+" + money(c.r.t - min)]; }));
    tb.appendChild(body); wrap.appendChild(tb); out.appendChild(wrap);
    cars.forEach(function (c) { if (c.r.mismatch) out.appendChild(el("p", "p-note", L.mis.replace("{n}", c.name + " " + c.label))); });
    out.appendChild(el("h3", "sc-lh", L.listH));
    cars.forEach(function (c, i) {
      var d = el("details"), sm = el("summary", "", c.name + " · " + c.label); d.appendChild(sm);
      var w = el("div", "sc-wrap"), t = el("table", "sc-table sc-list"), h = el("thead"), r = el("tr");
      [L.km, L.mo, L.pk, L.pr].forEach(function (x) { var th = el("th", "", x); th.scope = "col"; r.appendChild(th); });
      h.appendChild(r); t.appendChild(h);
      var b = el("tbody");
      c.v[3].forEach(function (s) {
        if (s[1] > KM && s[0] > YEARS * 12) return;
        var tr = el("tr"); [s[1].toLocaleString("en-MY"), String(s[0]), NM[s[3]], money(s[2])].forEach(function (x) { tr.appendChild(el("td", "", x)); }); b.appendChild(tr);
      });
      t.appendChild(b); w.appendChild(t); d.appendChild(w); out.appendChild(d);
    });
    updateWa(cars);
  }

  function updateWa(cars) {
    if (!wa) return;
    var txt = L.waMsg + (cars.length ? "\n" + cars.map(function (c) { return "- " + c.name + " " + c.label + ": " + money(c.r.t) + " (" + L.total + ")"; }).join("\n") : "");
    wa.href = "https://wa.me/60163313607?text=" + encodeURIComponent(txt);
  }

  buildSlots(); render();
})();
