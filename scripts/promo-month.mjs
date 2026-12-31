// Bulan promosi Toyota diambil daripada TAJUK laman (cth. "title": "DECEMBER PROMO").
// JANGAN guna nama folder gambar: pada 1 Dis 2026 tajuk dah "DECEMBER PROMO" tetapi folder gambar masih "november-2026".
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// pulangkan "December 2026", atau "" kalau tajuk tak dijumpai / bercanggah
export function promoMonth(html, now = new Date(Date.now() + 8 * 3600e3)) {
  const re = new RegExp(`"title"\\s*:\\s*"\\s*(${MONTHS.join("|")})(?:\\s+(20\\d\\d))?\\s+PROMO(?:TION)?S?\\s*"`, "gi");
  const found = [...String(html).matchAll(re)].map(m => ({ i: MONTHS.findIndex(x => x.toLowerCase() === m[1].toLowerCase()), year: +(m[2] || 0) }));
  if (!found.length) return folderMonth(html); // Toyota pernah buang bulan dari tajuk (1 Jan 2027: tajuk "PROMOTION", gambar january-promo-2027)
  if (new Set(found.map(f => f.i)).size > 1) return "";
  const { i, year } = found[0];
  if (year) return `${MONTHS[i]} ${year}`;
  // tajuk tiada tahun: pilih tahun yang paling dekat dengan hari ini (waktu Malaysia)
  const y = now.getUTCFullYear(), diff = i - now.getUTCMonth();
  return `${MONTHS[i]} ${diff > 6 ? y - 1 : diff < -6 ? y + 1 : y}`;
}

// Sandaran bila tajuk tiada nama bulan: folder gambar halaman promosi, cth. /promotions/january-promo-2027/ . Hanya diterima kalau SEMUA padanan sama bulan dan tahun.
function folderMonth(html) {
  const re = new RegExp(`/promotions/(${MONTHS.join("|")})-promo-(20\\d\\d)/`, "gi");
  const hits = [...String(html).matchAll(re)].map(m => `${MONTHS.find(x => x.toLowerCase() === m[1].toLowerCase())} ${m[2]}`);
  return hits.length && new Set(hits).size === 1 ? hits[0] : "";
}
