// Pembetulan tangan oleh Wan (1 Dis 2026): jubin Toyota tulis nilai GABUNGAN (rebate tunai + hadiah percuma).
// Hanya rebate tunai ditolak daripada harga. Pembetulan hanya terpakai selagi jubin Toyota masih bernilai `tile`;
// kalau Toyota ubah angka, pembetulan dilepaskan supaya laman kembali ikut Toyota.
export const PROMO_OVERRIDE = {
  "NEW YARIS": { tile: 7500, cash: 5000, extra: "Rebate RM5,000 + Aerokit percuma bernilai RM2,500*" },
};
const norm = s => String(s || "").toUpperCase().replace(/[^A-Z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
export function promoOverride(title, amount) {
  const o = PROMO_OVERRIDE[norm(title)];
  return o && o.tile === amount ? o : null;
}

// Baucar service (bukan potongan harga) ikut arahan Wan 1 Dis 2026: Hiace Panel Van RM3,100, Hiace SLWB RM3,700.
// Dipapar dalam lajur rebate tetapi TIDAK ditolak daripada harga/ansuran.
export const VOUCHER = { hiace: 3100, "hiace-slwb": 3700 };
export const EXTRA_TILES = [
  { title: "HIACE SLWB", amount: 3700, kind: "upto", label: "Promo worth up to", extra: "Service Voucher", note: "" },
];

// Hadiah percuma bersama rebate (Wan, 1 Dis 2026): New Yaris dapat aerokit percuma bernilai RM2,500. Dipapar di lajur Rebate, TIDAK ditolak daripada harga.
export const GIFT = { yaris: { name: "aerokit", amount: 2500 } };
