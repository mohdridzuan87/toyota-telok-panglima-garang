// Bahagian Vehicle Care di bawah jadual Maxcheck (arahan Wan 29 Nov 2026: AIR CONDITIONING MAINTENANCE paling atas).
// Sumber: https://www.toyota.com.my/en/servicing-and-support/vehicle-care.html (disemak 29 Nov 2026).
// Gambar img/care dijana sendiri (arahan Wan: bukan gambar Toyota).
// Nota: dalam jadual Toyota, huraian baris Condenser / Air conditioning belt / Thermostat nampak teranjak, jadi di sini nama bahagian sahaja.
const SRC = "https://www.toyota.com.my/en/servicing-and-support/vehicle-care.html";
const FIND = "https://www.toyota.com.my/en/contact-us/find-a-dealer.html?service=services";
const PACKS = [ // nama, km ('000), [receiver drier, gas & compressor oil, expansion valve]
  ["Basic**", [30, 120, 210, 300], [0, 1, 0]],
  ["Package 1", [60, 150, 240, 330], [1, 1, 0]],
  ["Package 2", [90, 180, 270, 360], [1, 1, 1]],
  ["Hybrid (HEV)", [30, 60, 90, 120], [0, 1, 0]]
];
const PARTS = ["Receiver drier", "Gas &amp; compressor oil", "Expansion valve"];
const CHECKS = [ // bahagian, semakan EN, semakan BM
  ["Receiver drier", "Melt bolt and sight glass", "Melt bolt dan sight glass"],
  ["Compressor", "Abnormal noise and leakage", "Bunyi pelik dan bocor"],
  ["Evaporator", "Clean dust in the fins; leakage and blockage*", "Bersihkan habuk pada fin; bocor dan tersumbat*"],
  ["Condenser", "", ""],
  ["Air conditioning belt", "", ""],
  ["Thermostat or thermistor", "", ""],
  ["Pressure switch", "Proper function", "Berfungsi dengan betul"],
  ["Idle pulley", "Bearing for abnormal noise", "Bunyi pelik pada bearing"],
  ["Piping and joints", "Leakage at the connections", "Bocor pada sambungan"],
  ["Blower motor", "Blower speed operation", "Kelajuan blower"],
  ["Condenser cooling fan motor", "Function and abnormal noise", "Fungsi dan bunyi pelik"],
  ["Idle-up device", "Idle speed (850 to 900 RPM)", "Kelajuan idle (850 hingga 900 RPM)"],
  ["Electrical wiring", "Loose connections; safety gaps and harness near sharp edges", "Sambungan longgar; jarak selamat dan wayar dekat bucu tajam"],
  ["Air conditioning control switches", "FRESH, RECIRC, DEF, VENT", "FRESH, RECIRC, DEF, VENT"]
];
const ul = a => `<ul>${a.map(x => `<li>${x}</li>`).join("")}</ul>`;
const pic = n => `<img src="/img/care/${n}.webp" alt="" width="960" height="540" loading="lazy">`;

export function careSection(L) {
  const mark = on => on ? `<i class="vc-y" aria-hidden="true">✓</i>` : `<i class="vc-n" aria-hidden="true">✕</i>`;
  const yn = on => `<span class="vc-sr">${on ? L("replaced", "ditukar") : L("not replaced", "tak ditukar")}</span>`;
  const packs = PACKS.map(([n, km, p], i) => `<div class="vc-pack${i === 3 ? " hev" : ""}"><h4>${n}</h4><p class="vc-km"><small>${L("Service at (km)", "Service pada (km)")}</small>${km.map(k => `<b>${k},000</b>`).join("")}</p><ul>${PARTS.map((t, j) => `<li class="${p[j] ? "on" : "off"}">${mark(p[j])}<span>${t}</span>${yn(p[j])}</li>`).join("")}<li class="on">${mark(1)}<span>${L("Cabin air filter (optional)", "Cabin air filter (pilihan)")}</span></li></ul></div>`).join("");
  const checks = CHECKS.map(([n, en, bm]) => `<li><b>${n}</b>${en ? `<span>${L(en, bm)}</span>` : ""}</li>`).join("");
  return `<section id="vehicle-care" class="vc">
  <h2>${L("Vehicle Care", "Penjagaan Kereta")}</h2>
  <p class="p-lead">${L("Air conditioning, interior, tyres and body coating, done by trained technicians at Toyota Service Centres.", "Aircond, dalaman, tayar dan body coating, dibuat oleh juruteknik terlatih di Toyota Service Centre.")}</p>
  <div class="vc-card vc-ac">
    <div class="vc-top">${pic("ac")}<div>
      <h3>${L("Air Conditioning Maintenance", "Penyelenggaraan Aircond")}</h3>
      <p>${L("In our hot weather the air conditioner is one of the hardest working parts of the car. Toyota recommends servicing it <b>every 30,000 km</b>.", "Cuaca kita panas, jadi aircond antara bahagian yang paling kuat bekerja dalam kereta. Toyota syorkan service aircond <b>setiap 30,000 km</b>.")}</p>
    </div></div>
    <h4 class="vc-sub">Toyota AC Care Package</h4>
    <p class="vc-hint">${L("Parts replaced in each package", "Apa yang ditukar dalam setiap package")}</p>
    <div class="vc-packs">${packs}</div>
    <h4 class="vc-sub">${L("Inspected in all four packages", "Diperiksa dalam keempat-empat package")}</h4>
    <ul class="vc-checks">${checks}</ul>
    <p class="vc-note">${L("* Not applicable if a spray gun was used.", "* Tidak terpakai jika spray gun digunakan.")}<br>${L("** For selected models only. Please check with your Toyota Service Centre.", "** Untuk model tertentu sahaja. Sila semak dengan Toyota Service Centre awak.")}</p>
  </div>
  <div class="vc-grid">
    <div class="vc-card">${pic("interior")}<div><h3>Interior Detailing</h3>
      <p>${L("Steam cleaning and extraction to bring the interior of your Toyota back to as good as new.", "Cucian stim dan sedutan kotoran supaya bahagian dalam Toyota awak nampak macam baru semula.")}</p></div></div>
    <div class="vc-card">${pic("tyre")}<div><h3>Toyota Tyre Care</h3>
      <p>${L("Periodic tyre inspection, wheel alignment and balancing.", "Pemeriksaan tayar berkala, wheel alignment dan balancing.")}</p>
      ${ul([L("Less likely to slip on wet, winding or slippery roads", "Kurang risiko tergelincir di jalan basah, berliku atau licin"), L("Balancing removes vibration for a more comfortable ride", "Balancing hilangkan gegaran, perjalanan lebih selesa"), L("Alignment gives even tread wear and proper handling", "Alignment buat bunga tayar haus sekata dan kawalan kereta betul"), L("Regular inspection makes tyres last longer", "Pemeriksaan berkala buat tayar tahan lebih lama")])}
      <p class="vc-hint">${L("Wheel protection: Toyota wheel lock guard and Toyota Hilux spare wheel lock.", "Perlindungan tayar: Toyota wheel lock guard dan Toyota Hilux spare wheel lock.")}</p></div></div>
    <div class="vc-card">${pic("coating")}<div><h3>ProGard Body Coating</h3>
      <p>${L("Protects the paintwork and keeps a high gloss finish with just a quick wash or wipe.", "Lindungi cat kereta dan kekalkan kilauan, cukup dengan basuh atau lap sekejap.")}</p>
      ${ul([L("5-year warranty", "Warranty 5 tahun"), L("High gloss finish, no polish required", "Berkilat, tak perlu polish"), L("Acid rain protection and water repellent", "Tahan hujan asid dan menolak air"), L("Durable and easy to clean", "Tahan lama dan senang dibersihkan")])}
      <p class="vc-hint">${L("Wash weekly, with Aqua Free Application every six months. Available at selected Toyota Service Centres only.", "Basuh setiap minggu, dan buat Aqua Free Application setiap enam bulan. Di Toyota Service Centre terpilih sahaja.")}</p></div></div>
  </div>
  <p class="mx-src"><a href="${FIND}" target="_blank" rel="noopener">${L("Find a Toyota Service Centre ›", "Cari Toyota Service Centre ›")}</a></p>
  <p class="mx-src"><a href="${SRC}" target="_blank" rel="noopener">${L("Source: Vehicle Care on the Toyota Malaysia website (checked 29 November 2026) ›", "Sumber: Vehicle Care di laman Toyota Malaysia (semakan 29 November 2026) ›")}</a> <span class="vc-hint">${L("Images are illustrations.", "Gambar ilustrasi sahaja.")}</span></p>
</section>`;
}
