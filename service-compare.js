// Alat banding kos service (halaman /service/ dan /en/service/): sehingga 3 kereta, jumlah setiap tahun dan sehingga 100,000km.
// Data: window.SVC (service-compare-data.js, dijana oleh scripts/seo.mjs dari data/service.json), teks: window.SVCL.
(function () {
  "use strict";
  var D = window.SVC, L = window.SVCL;
  var slotsEl = document.getElementById("scSlots"), out = document.getElementById("scOut");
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

  // senarai rata semua model + varian untuk carian taip (gaya versus.com)
  var OPTS = [];
  M.forEach(function (m, mi) {
    m[2].forEach(function (v, vi) {
      var lab = v[0] + (v[1] ? " · " + v[1] : "");
      OPTS.push({ mi: mi, vi: vi, name: m[1], lab: lab, key: (m[1] + " " + lab + " " + (v[2] || "")).toLowerCase() });
    });
  });
  var optText = function (o) { return o.name + " – " + o.lab; };
  var comboId = 0;

  function buildSlots() {
    slotsEl.textContent = "";
    // baris kosong seterusnya hanya muncul selepas baris sebelum dipilih (maksimum SLOTS)
    var shown = 1;
    for (var k = 0; k < SLOTS; k++) if (sel[k]) shown = Math.min(SLOTS, k + 2);
    for (var s = 0; s < shown; s++) (function (s) {
      var id = "scc" + (++comboId), cur = sel[s], curOpt = null;
      if (cur) for (var q = 0; q < OPTS.length; q++) if (OPTS[q].mi === cur[0] && OPTS[q].vi === cur[1]) { curOpt = OPTS[q]; break; }
      var row = el("div", "sc-row"); if (s > 0) row.appendChild(el("span", "sc-vs", L.vs));
      var box = el("div", "sc-combo");
      var inp = el("input", "sc-in"); inp.type = "text"; inp.id = id; inp.autocomplete = "off"; inp.spellcheck = false;
      inp.placeholder = L.ph; inp.setAttribute("role", "combobox"); inp.setAttribute("aria-expanded", "false"); inp.setAttribute("aria-autocomplete", "list"); inp.setAttribute("aria-controls", id + "-l"); inp.setAttribute("aria-label", L.car + " " + (s + 1));
      if (curOpt) inp.value = optText(curOpt);
      var list = el("ul", "sc-list-dd"); list.id = id + "-l"; list.setAttribute("role", "listbox"); list.hidden = true;
      var clr = el("button", "sc-x"); clr.type = "button"; clr.setAttribute("aria-label", L.clear); clr.textContent = "×"; clr.hidden = !curOpt;
      var act = -1, items = [];
      function close() { list.hidden = true; inp.setAttribute("aria-expanded", "false"); act = -1; }
      function paint() { items.forEach(function (li, i) { li.className = i === act ? "on" : ""; li.setAttribute("aria-selected", i === act ? "true" : "false"); }); if (items[act]) items[act].scrollIntoView({ block: "nearest" }); }
      function open() {
        var q = inp.value.trim().toLowerCase(), words = q.split(/\s+/).filter(Boolean);
        var pool = curOpt && inp.value === optText(curOpt) ? OPTS : OPTS.filter(function (o) { return words.every(function (w) { return o.key.indexOf(w) > -1; }); });
        list.textContent = ""; items = []; act = -1;
        pool.slice(0, 40).forEach(function (o) {
          var li = el("li"); li.setAttribute("role", "option");
          li.appendChild(el("strong", "", o.name)); li.appendChild(el("span", "sc-lab", " – " + o.lab));
          li.addEventListener("mousedown", function (e) { e.preventDefault(); choose(o); });
          list.appendChild(li); items.push(li);
        });
        if (!pool.length) list.appendChild(el("li", "sc-none", L.nores));
        list.hidden = false; inp.setAttribute("aria-expanded", "true");
      }
      function choose(o) { sel[s] = [o.mi, o.vi]; buildSlots(); render(); }
      inp.addEventListener("focus", function () { inp.select(); open(); });
      inp.addEventListener("input", function () { open(); });
      inp.addEventListener("blur", function () { close(); if (curOpt) inp.value = optText(curOpt); else inp.value = ""; });
      inp.addEventListener("keydown", function (e) {
        if (e.key === "ArrowDown") { e.preventDefault(); if (list.hidden) open(); act = Math.min(items.length - 1, act + 1); paint(); }
        else if (e.key === "ArrowUp") { e.preventDefault(); act = Math.max(0, act - 1); paint(); }
        else if (e.key === "Enter") { if (!list.hidden && items.length) { e.preventDefault(); var pool = items.length; var idx = act > -1 ? act : 0; items[idx].dispatchEvent(new MouseEvent("mousedown", { cancelable: true })); } }
        else if (e.key === "Escape") { close(); inp.blur(); }
      });
      clr.addEventListener("click", function () {
        // buang baris ini dan rapatkan baris selepasnya
        var rest = sel.filter(function (x, i) { return i !== s && x; }); sel = rest.concat([null, null, null]).slice(0, SLOTS); buildSlots(); render();
      });
      box.appendChild(inp); box.appendChild(clr); box.appendChild(list); row.appendChild(box);
      if (s === shown - 1) {
        var go = el("button", "sc-go", L.go); go.type = "button";
        go.addEventListener("click", function () { out.scrollIntoView({ behavior: "smooth", block: "start" }); });
        row.appendChild(go);
      }
      slotsEl.appendChild(row);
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
    if (!cars.length) { out.appendChild(el("p", "p-note", L.empty)); return; }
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
  }

  buildSlots(); render();
})();
