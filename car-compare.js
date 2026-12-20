// Alat banding kereta (/banding-kereta/ dan /en/car-compare/): sehingga 3 kereta.
// Setiap lajur: gambar sisi, harga OTR, bayaran bulanan (deposit 10%, kadar flat 2.3%, 9 tahun), jumlah service 5 tahun/100,000km dan ciri kereta.
// Data: window.CARS (car-compare-data.js, dijana oleh scripts/seo.mjs), teks: window.CARL.
(function () {
  "use strict";
  var D = window.CARS, L = window.CARL;
  var slotsEl = document.getElementById("ccSlots"), out = document.getElementById("ccOut");
  if (!D || !L || !slotsEl || !out) return;
  var C = D.c, SLOTS = 3;
  var DEFAULTS = ["Vios 1.5G AT", "Yaris 1.5G AT", null];
  var sel = DEFAULTS.map(function (d) {
    if (!d) return null;
    for (var i = 0; i < C.length; i++) if (C[i].m + " " + C[i].v === d) return i;
    return null;
  });
  var rm = function (n) { return "RM" + Math.round(n).toLocaleString("en-MY"); };
  var el = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  // bayaran bulanan: (harga - deposit) + faedah flat x tahun, dibahagi bulan (rumus sama dengan Loan Calculator)
  function monthly(price) {
    var loan = price * (1 - L.dep / 100), total = loan + loan * L.rate / 100 * L.years;
    return total / (L.years * 12);
  }

  var OPTS = C.map(function (c, i) { return { i: i, name: c.m, lab: c.v, key: (c.m + " " + c.v).toLowerCase() }; });
  var optText = function (o) { return o.name + " – " + o.lab; };
  var comboId = 0;

  function buildSlots() {
    slotsEl.textContent = "";
    // baris kosong seterusnya hanya muncul selepas baris sebelum dipilih (maksimum SLOTS)
    var shown = 1;
    for (var k = 0; k < SLOTS; k++) if (sel[k] != null) shown = Math.min(SLOTS, k + 2);
    for (var s = 0; s < shown; s++) (function (s) {
      var id = "ccc" + (++comboId), cur = sel[s], curOpt = cur != null ? OPTS[cur] : null;
      var row = el("div", "sc-row"); if (s > 0) row.appendChild(el("span", "sc-vs", L.vs));
      var box = el("div", "sc-combo");
      var inp = el("input", "sc-in"); inp.type = "text"; inp.id = id; inp.autocomplete = "off"; inp.spellcheck = false;
      inp.placeholder = L.ph; inp.setAttribute("role", "combobox"); inp.setAttribute("aria-expanded", "false"); inp.setAttribute("aria-autocomplete", "list"); inp.setAttribute("aria-controls", id + "-l"); inp.setAttribute("aria-label", L.carN + " " + (s + 1));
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
      function choose(o) { sel[s] = o.i; buildSlots(); render(); }
      inp.addEventListener("focus", function () { inp.select(); open(); });
      inp.addEventListener("input", function () { open(); });
      inp.addEventListener("blur", function () { close(); inp.value = curOpt ? optText(curOpt) : ""; });
      inp.addEventListener("keydown", function (e) {
        if (e.key === "ArrowDown") { e.preventDefault(); if (list.hidden) open(); act = Math.min(items.length - 1, act + 1); paint(); }
        else if (e.key === "ArrowUp") { e.preventDefault(); act = Math.max(0, act - 1); paint(); }
        else if (e.key === "Enter") { if (!list.hidden && items.length) { e.preventDefault(); items[act > -1 ? act : 0].dispatchEvent(new MouseEvent("mousedown", { cancelable: true })); } }
        else if (e.key === "Escape") { close(); inp.blur(); }
      });
      clr.addEventListener("click", function () {
        // buang baris ini dan rapatkan baris selepasnya
        var rest = sel.filter(function (x, i) { return i !== s && x != null; }); sel = rest.concat([null, null, null]).slice(0, SLOTS); buildSlots(); render();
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

  function render() {
    var cars = sel.filter(function (x) { return x != null; }).map(function (i) { var c = C[i]; return { c: c, mo: monthly(c.price - (c.r || 0)) }; });
    out.textContent = "";
    if (!cars.length) { out.appendChild(el("p", "p-note", L.empty)); return; }
    var n = cars.length, many = n > 1;
    var wrap = el("div", "sc-wrap cc-wrap"), tb = el("table", "sc-table cc-table"); tb.style.setProperty("--n", n);
    var head = el("thead"), hr = el("tr", "cc-r cc-head");
    hr.appendChild(el("td", "cc-blank"));
    cars.forEach(function (x) {
      var th = el("th", ""); th.scope = "col";
      if (x.c.img) { var im = el("img", "cc-img"); im.src = x.c.img; im.alt = x.c.m + " " + x.c.v; im.loading = "lazy"; im.decoding = "async"; th.appendChild(im); }
      th.appendChild(el("span", "cc-name", x.c.m)); th.appendChild(el("span", "sc-vn", x.c.v));
      hr.appendChild(th);
    });
    head.appendChild(hr); tb.appendChild(head);
    var body = el("tbody");
    function row(label, cells, cls) {
      var tr = el("tr", "cc-r " + (cls || "")), th = el("th", "", label); th.scope = "row"; tr.appendChild(th);
      cells.forEach(function (c) { var td = el("td", c[1] || "", c[0]); if (c[2]) td.appendChild(el("span", "cc-sub", c[2])); tr.appendChild(td); });
      body.appendChild(tr);
    }
    // Baris tajuk bahagian (Dimensions, In-vehicle features...) ulang nama model + varian di setiap lajur supaya senang tahu kereta mana (Wan 6 Dis 2026)
    // Tajuk besar "Car Features": satu sel penuh, di tengah, tanpa nama model (supaya tak berganda dengan bahagian Engine) (Wan 7 Dis 2026)
    function banner(text) {
      var tr = el("tr", "cc-sec cc-feat cc-r"), th = el("th", "", text); th.scope = "colgroup"; th.colSpan = cars.length + 1; tr.appendChild(th);
      body.appendChild(tr);
    }
    function section(text) {
      var tr = el("tr", "cc-sec cc-r"), th = el("th", "", text); th.scope = "row"; tr.appendChild(th);
      cars.forEach(function (x) { var td = el("td", "cc-sec-car"); td.appendChild(el("span", "cc-sn", x.c.m)); td.appendChild(el("span", "cc-sv", x.c.v)); tr.appendChild(td); });
      body.appendChild(tr);
    }
    var minMo = Math.min.apply(null, cars.map(function (x) { return x.mo; }));
    var svs = cars.map(function (x) { return x.c.sv; }).filter(function (v) { return v != null; }), minSv = svs.length ? Math.min.apply(null, svs) : null;
    
    // harga selepas rebate di bawah harga OTR (Wan 21 Dis 2026); yang paling murah dikira selepas rebate
    var minNet = Math.min.apply(null, cars.map(function (x) { return x.c.price - (x.c.r || 0); }));
    row(L.price, cars.map(function (x) { return [rm(x.c.price), many && x.c.price - (x.c.r || 0) === minNet ? "sc-low" : ""]; }));
    (function (tr) {
      cars.forEach(function (x, i) {
        var td = tr.querySelectorAll("td")[i]; if (!td) return;
        if (!x.c.r) { td.appendChild(el("span", "cc-reb", L.noReb)); return; }
        td.appendChild(el("span", "cc-net", rm(x.c.price - x.c.r)));
        td.appendChild(el("span", "cc-reb", L.rebOf.replace("{r}", rm(x.c.r))));
      });
    })(body.lastChild);
    row(L.monthly, cars.map(function (x) {
      var low = Math.round(x.mo) === Math.round(minMo);
      return [rm(x.mo), many && low ? "sc-low" : "", many ? (low ? L.low : "+" + rm(x.mo - minMo)) : ""];
    }), "sc-total");
    row(L.service, cars.map(function (x) { return x.c.sv == null ? [L.noSvc, "cc-na"] : [rm(x.c.sv), many && svs.length > 1 && x.c.sv === minSv ? "sc-low" : ""]; }), "sc-total");
    // Warranty ikut e-brochure Toyota (Wan 7 Dis 2026): asas + tambahan HEV / BEV di baris kecil
    var fill = function (s, o) { return String(s || "").replace(/\{(\w+)\}/g, function (_, k) { return o[k]; }); };
    if (L.warranty) row(L.warranty, cars.map(function (x) {
      var w = x.c.w; if (!w) return [L.none, "cc-na"];
      var base = fill(w.km ? L.wKm : L.wYears, { y: w.y, km: w.km ? w.km.toLocaleString("en-US") : "" });
      return [base, "", w.x ? fill(w.x === "bev" ? L.wBev : L.wHev, { y: w.xy }) : ""];
    }), "cc-w");
    // ciri kereta (data banding model Toyota Malaysia), ikut kumpulan dan urutan Toyota
    banner(L.features);
    D.g.forEach(function (g) {
      var rows = g.r.filter(function (r) { return cars.some(function (x) { return x.c.f[g.k] && x.c.f[g.k][r[0]]; }); });
      if (!rows.length) return;
      section(L.groups[g.k] || g.h);
      rows.forEach(function (r) {
        row(L.rows[r[0]] || r[1], cars.map(function (x) {
          var v = x.c.f[g.k] && x.c.f[g.k][r[0]];
          if (!v) return [L.none, "cc-na"];
          return [v === "With" ? L.with : v];
        }), "cc-f");
      });
    });
    tb.appendChild(body); wrap.appendChild(tb); out.appendChild(wrap);
  }

  buildSlots(); render();
})();
