/* Loan calculator (halaman /loan-calculator/ dan /en/loan-calculator/). Rumus sama dengan kalkulator laman utama:
   loan = harga selepas rebate - deposit; faedah = loan x kadar x tahun; ansuran = (loan + faedah) / (tahun x 12). */
(function () {
  var D = window.TOYOTA; if (!D) return;
  var EN = document.documentElement.lang === "en", PHONE = "60163313607";
  var $ = function (id) { return document.getElementById(id); };
  var rm = function (n) { return "RM" + Math.round(n).toLocaleString("en-MY"); };
  var M = D.models.filter(function (m) { return m.type !== "Van"; });
  var C = { m: null, g: 0 };
  var T = EN ? {
    years: function (y) { return y + (y > 1 ? " years" : " year"); },
    eir: function (e, y) { return "<b>EIR about " + e + "%</b> a year (effective rate for a " + y + "-year flat rate)."; },
    reb: function (mo, a) { return "Deduct " + mo + " rebate (" + a + ")"; },
    send: function (g, p, d, y, r, mo) { return "Hi Wan Jasni, I tried the loan calculator on your website.\nCar: Toyota " + g + "\nOTR price (before rebate): " + p + "\nDeposit: " + d + "\nLoan period: " + y + " years\nFlat rate: " + r + "%\nEstimated monthly payment: " + mo + "\nCould you help me check with the bank?"; }
  } : {
    years: function (y) { return y + " tahun"; },
    eir: function (e, y) { return "<b>EIR lebih kurang " + e + "%</b> setahun (kadar efektif untuk kadar flat " + y + " tahun)."; },
    reb: function (mo, a) { return "Tolak rebate " + mo + " (" + a + ")"; },
    send: function (g, p, d, y, r, mo) { return "Salam Wan Jasni, saya cuba loan calculator di laman Wan.\nKereta: Toyota " + g + "\nHarga OTR (sebelum rebate): " + p + "\nDeposit: " + d + "\nTempoh loan: " + y + " tahun\nKadar flat: " + r + "%\nAnggaran bayaran sebulan: " + mo + "\nBoleh tolong semak dengan bank?"; }
  };
  var MONTH = D.rebateMonth || "";
  function gradeLabel(m, g) { return g.name.replace(m.name === "Innova Zenix" ? "Innova Zenix " : m.name + " ", ""); }
  // kadar flat -> EIR (kaedah anuiti bulanan, Newton); sama dengan app.js
  function flatToEir(flat, years) {
    var n = years * 12; if (!n || flat <= 0) return 0;
    var pay = (1 + flat / 100 * years) / n, i = flat / 100 / 12 * 1.8;
    for (var k = 0; k < 60; k++) {
      var q = Math.pow(1 + i, -n), f = (1 - q) / i - 1 / pay, d = (n * q / (1 + i) * i - (1 - q)) / (i * i), ni = i - f / d;
      if (!isFinite(ni) || ni <= 0) break;
      var done = Math.abs(ni - i) < 1e-12; i = ni; if (done) break;
    }
    return i * 12 * 100;
  }
  var fill = function (r) { r.style.setProperty("--p", ((r.value - r.min) / (r.max - r.min) * 100) + "%"); };
  function setModel(id, gi) {
    C.m = M.filter(function (m) { return m.id === id; })[0] || M[0]; C.g = gi || 0;
    Array.prototype.forEach.call($("lcModels").children, function (b) { b.classList.toggle("on", b.dataset.id === C.m.id); });
    $("lcGrades").innerHTML = C.m.grades.map(function (x, i) { return '<button type="button" data-i="' + i + '" class="' + (i === C.g ? "on" : "") + '">' + gradeLabel(C.m, x) + "</button>"; }).join("");
    calc();
  }
  function calc() {
    var g = C.m.grades[C.g], price = g.price, reb = g.rebate || 0;
    $("lcReb").disabled = !reb; $("lcRebLbl").textContent = T.reb(MONTH, reb ? rm(reb) : "RM0");
    var rebUsed = reb && $("lcReb").checked ? reb : 0, net = Math.max(0, price - rebUsed);
    var depPct = +$("lcDep").value, years = +$("lcYears").value, rate = +$("lcRate").value;
    var dep = net * depPct / 100, loan = net - dep, interest = loan * rate / 100 * years, total = loan + interest, monthly = years ? total / (years * 12) : 0;
    ["lcDep", "lcYears", "lcRate"].forEach(function (id) { fill($(id)); });
    $("lcDepOut").textContent = depPct + "% (" + rm(dep) + ")"; $("lcYearsOut").textContent = T.years(years); $("lcRateOut").textContent = rate.toFixed(2) + "%";
    $("lcEir").innerHTML = rate > 0 && years ? T.eir(flatToEir(rate, years).toFixed(2), years) : "";
    $("lcMonthly").textContent = Math.round(monthly).toLocaleString("en-MY");
    $("lcPrice").textContent = rm(price); $("lcRebRow").hidden = !rebUsed; $("lcRebAmt").textContent = "−" + rm(rebUsed) + "*";
    $("lcNet").textContent = rm(net); $("lcDepAmt").textContent = rm(dep); $("lcLoan").textContent = rm(loan); $("lcInt").textContent = rm(interest); $("lcTotal").textContent = rm(total);
    $("lcSend").href = "https://wa.me/" + PHONE + "?text=" + encodeURIComponent(T.send(g.name, rm(price), depPct + "% (" + rm(dep) + ")", years, rate.toFixed(2), rm(monthly) + (EN ? "/month" : "/bulan")));
    $("lcFull").href = (EN ? "/en/" : "/") + "?model=" + C.m.id + "#kalkulator";
  }
  $("lcModels").innerHTML = M.map(function (m) { return '<button type="button" data-id="' + m.id + '">' + m.name + "</button>"; }).join("");
  $("lcModels").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) setModel(b.dataset.id); });
  $("lcGrades").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) setModel(C.m.id, +b.dataset.i); });
  ["lcReb", "lcDep", "lcYears", "lcRate"].forEach(function (id) { $(id).addEventListener("input", calc); $(id).addEventListener("change", calc); });
  var want = new URLSearchParams(location.search).get("model");
  setModel(want || "vios");
})();
