/* Gambar halaman Peta Mancing Nusantara. Tanah dan laut dihitung dari tinggi peta yang asli,
   jalan, rumah, dan pohon digambar di atasnya. Latar disimpan, jadi buka peta kedua kali langsung jadi. */
import { X0, Z0, LX, LZ, tinggi, noise, jarakJalan, SUNGAI, DANAU, JALAN, JEMBATAN, DERMAGA, SAWAH, KEBUN, PULAU, KARANG } from './mancing-peta.js?v=2';
const { min, max, abs, sin, cos, hypot, round, ceil, PI } = Math, cl = (v, a = 0, b = 1) => max(a, min(b, v)), ss = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const GARIS = '#3b2f2a', ATAP = { sendiri: '#3f7fb5', rt: '#c9583a', ijah: '#b5733a', tani: '#7a9a4a', wati: '#a8483a', darmo: '#c9583a', joko: '#7a6a4a', burhan: '#8a7a4a' };
/* yang digambar cuma sejauh perahu bisa pergi, jadi pulaunya lebih besar */
const ATAS = -56, TINGGI = 134;
const MERCUSUAR = PULAU[0], WARUNG = [9.5, 11.3];
export const WARNA_ZONA = { sungai: '#69c7e0', pantai: '#4fb4d3', bakau: '#6fa583', karang: '#5fdcc4', laut: '#1d5688' };

/* ---------- tanah dan laut, per titik ---------- */
const campur = (q, r, g, b, k) => { q[0] += (r - q[0]) * k; q[1] += (g - q[1]) * k; q[2] += (b - q[2]) * k; };
function tanah(W, H, s, ox, oz) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), d = g.createImageData(W, H), q = [0, 0, 0];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = ox + (i + .5) / s, z = oz + (j + .5) / s, h = tinggi(x, z), n = noise(x * .16 + 40, z * .16), k = (j * W + i) * 4;
    const rawa = 1 - ss(.72, 1.12, hypot((x + 45) / 21, (z - 14) / 17) + (n - .5) * .3);
    if (h < 0) {
      const dalam = max(ss(1.6, 5.2, -h), ss(30, 47, z + (n - .5) * 8), ss(X0 + LX - 16, X0 + LX, x + (n - .5) * 8), ss(X0 + 16, X0, x + (n - .5) * 8));
      q[0] = 104; q[1] = 205; q[2] = 222; campur(q, 62, 160, 204, max(ss(.25, 1.9, -h), ss(28, 40, z))); campur(q, 27, 82, 134, dalam);
      campur(q, 116, 168, 132, rawa * .8); campur(q, 92, 220, 196, (1 - ss(.72, 1.1, hypot(x - KARANG[0], z - KARANG[1]) / KARANG[2] + (n - .5) * .28)) * .9);
      campur(q, 255, 255, 255, .92 * ss(-.2, -.12, h) + .26 * ss(.07, .02, abs(h + .42)));
    } else {
      /* tepi sungai dan rawa langsung rumput, pantai pasir dulu */
      const darat = ss(-23, -17, x) * ss(4, -1, x) * ss(-49, -45, z) * ss(10, 5, z), rumput = ss(.38 - .3 * max(darat, rawa), .62 - .42 * max(darat, rawa), h + (n - .5) * .12);
      q[0] = 246; q[1] = 224; q[2] = 166; campur(q, 226, 198, 138, ss(.12, 0, h) * .6); campur(q, 134, 201, 92, rumput); campur(q, 112, 182, 78, rumput * ss(.5, .72, noise(x * .11 + 7, z * .11)) * .75); campur(q, 122, 158, 92, rawa * rumput * .7);
      /* bukit: sisi barat laut terang, tenggara gelap */
      const lereng = (tinggi(x + .8, z + .8) - tinggi(x - .8, z - .8)) * ss(.95, 1.4, h); if (lereng > 0) campur(q, 226, 240, 150, cl(lereng * .55, 0, .5)); else campur(q, 48, 112, 66, cl(-lereng * .7, 0, .6));
    }
    d.data[k] = q[0]; d.data[k + 1] = q[1]; d.data[k + 2] = q[2]; d.data[k + 3] = 255;
  }
  g.putImageData(d, 0, 0); return c;
}

/* ---------- gambar kecil. satuannya satuan dunia ---------- */
const kotak = (g, w, x, y, a, b, r = 0) => { g.beginPath(); g.roundRect(x, y, a, b, r); g.fillStyle = w; g.fill(); };
const bulat = (g, w, x, y, r, r2 = r) => { g.beginPath(); g.ellipse(x, y, r, r2, 0, 0, 7); g.fillStyle = w; g.fill(); };
const bidang = (g, w, t, garis) => { g.beginPath(); t.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = w; g.fill(); if (garis) { g.lineWidth = garis; g.strokeStyle = GARIS; g.stroke(); } };
const pohon = (g, x, z, r, w) => { bulat(g, '#2f5a3440', x + r * .35, z + r * .55, r, r * .6); bulat(g, w, x, z - r * .4, r); bulat(g, '#ffffff38', x - r * .3, z - r * .75, r * .45); };
const kelapa = (g, x, z, r) => { bulat(g, '#7a5a3040', x + r * .3, z + r * .3, r * .9, r * .45); g.lineCap = 'round'; g.strokeStyle = '#9a6b42'; g.lineWidth = r * .28; g.beginPath(); g.moveTo(x, z); g.quadraticCurveTo(x + r * .3, z - r * .6, x + r * .15, z - r * 1.3); g.stroke(); g.strokeStyle = '#4f9f4c'; g.lineWidth = r * .42; for (let i = 0; i < 5; i++) { const a = PI + i * PI / 4; g.beginPath(); g.moveTo(x + r * .15, z - r * 1.3); g.quadraticCurveTo(x + r * .15 + cos(a) * r * .7, z - r * 1.5 + sin(a) * r * .7, x + r * .15 + cos(a) * r * 1.15, z - r * 1.1 + sin(a) * r * .55); g.stroke(); } };
function rumah(g, x, z, atap, w = 5.6) {
  const t = w * .5, y = z + 1.6; bulat(g, '#2f3a2440', x + .5, y + .1, w * .58, .9);
  kotak(g, '#fff0d4', x - w * .4, y - t * .62, w * .8, t * .62, .2); g.lineWidth = .38; g.strokeStyle = GARIS; g.stroke(); kotak(g, '#8a5a36', x - .55, y - 1.35, 1.1, 1.35);
  bidang(g, atap, [[x - w * .54, y - t * .56], [x - w * .34, y - t * 1.3], [x + w * .34, y - t * 1.3], [x + w * .54, y - t * .56]], .42); g.lineWidth = .3; g.strokeStyle = '#ffffff60'; g.beginPath(); g.moveTo(x - w * .4, y - t * .84); g.lineTo(x + w * .4, y - t * .84); g.stroke();
}
function warung(g, x, z) { const y = z + 1.8; bulat(g, '#2f3a2440', x + .5, y + .1, 3.6, .9); kotak(g, '#c98f5a', x - 2.6, y - 2, 5.2, 2, .2); g.lineWidth = .38; g.strokeStyle = GARIS; g.stroke(); for (let i = 0; i < 6; i++) kotak(g, i % 2 ? '#fffaf0' : '#2f9e8f', x - 3.3 + i * 1.1, y - 3.9, 1.1, 2.2, [0, 0, .5, .5]); g.beginPath(); g.roundRect(x - 3.3, y - 3.9, 6.6, 2.2, .4); g.stroke(); }
function mercusuar(g, x, z) { bulat(g, '#7a5a3050', x + .6, z + .2, 2, .7); bidang(g, '#fffaf0', [[x - 1.3, z], [x - .8, z - 6], [x + .8, z - 6], [x + 1.3, z]], .4); for (const [a, b] of [[1.2, .1], [3.4, .28]]) bidang(g, '#e0563b', [[x - 1.2 + b, z - a], [x - 1.1 + b, z - a - 1.1], [x + 1.1 - b, z - a - 1.1], [x + 1.2 - b, z - a]]); kotak(g, '#ffd54a', x - .8, z - 7.4, 1.6, 1.4); g.lineWidth = .35; g.strokeStyle = GARIS; g.stroke(); bidang(g, '#c9583a', [[x - 1.2, z - 7.3], [x, z - 8.8], [x + 1.2, z - 7.3]], .35); }
function papanKayu(g, x, z, w, d, tegak) { kotak(g, '#17304a40', x - w / 2 + .5, z - d / 2 + .6, w, d, .3); kotak(g, '#c68d57', x - w / 2, z - d / 2, w, d, .3); g.lineWidth = .22; g.strokeStyle = '#8a5a36'; g.beginPath(); if (tegak) for (let y = z - d / 2 + 1.1; y < z + d / 2 - .3; y += 1.1) { g.moveTo(x - w / 2, y); g.lineTo(x + w / 2, y); } else for (let a = x - w / 2 + 1.1; a < x + w / 2 - .3; a += 1.1) { g.moveTo(a, z - d / 2); g.lineTo(a, z + d / 2); } g.stroke(); g.beginPath(); g.roundRect(x - w / 2, z - d / 2, w, d, .3); g.lineWidth = .4; g.stroke(); }
function perahu(g, x, z) { g.beginPath(); g.moveTo(x - 3, z - .6); g.quadraticCurveTo(x, z + .2, x + 3, z - .6); g.quadraticCurveTo(x + 2.2, z + 1.8, x, z + 1.8); g.quadraticCurveTo(x - 2.2, z + 1.8, x - 3, z - .6); g.fillStyle = '#e0563b'; g.fill(); g.lineWidth = .45; g.strokeStyle = GARIS; g.stroke(); bidang(g, '#fffaf0', [[x - .2, z - .7], [x - .2, z - 4.6], [x + 2.4, z - .9]], .4); }

const acakTetap = () => { let s = 41; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };
function hiasan(g, rumahnya, kiri, kanan) {
  g.lineCap = g.lineJoin = 'round';
  for (const [w, t] of [['#b98750', 1.1], ['#e6bd84', 0]]) for (const p of JALAN) for (let i = 0; i < p.length - 1; i++) { g.strokeStyle = w; g.lineWidth = (p[i][2] + p[i + 1][2]) * .9 + t; g.beginPath(); g.moveTo(p[i][0], p[i][1]); g.lineTo(p[i + 1][0], p[i + 1][1]); g.stroke(); }
  for (const p of SAWAH) { const a = p.x - p.w / 2, b = p.z - p.d / 2; kotak(g, '#a98a56', a - .4, b - .4, p.w + .8, p.d + .8, .8); kotak(g, '#9fd3c0', a + .3, b + .3, p.w - .6, p.d - .6, .5); g.strokeStyle = '#5fa648'; g.lineWidth = .5; g.beginPath(); for (let z = b + 1.4; z < b + p.d - .5; z += 1.4) for (let x = a + 1.3; x < a + p.w - .8; x += 1.35) { g.moveTo(x, z + .3); g.lineTo(x, z - .4); } g.stroke(); }
  for (const p of KEBUN) { kotak(g, '#b57f4a', p.x - p.w / 2, p.z - p.d / 2, p.w, p.d, .5); for (let x = p.x - p.w / 2 + .9; x < p.x + p.w / 2; x += 1.3) for (const z of [-1, .3, 1.5]) bulat(g, '#5fa648', x, p.z + z * .8, .42); }
  const r = acakTetap(), isi = [], rapat = (x, z, d) => isi.some(p => hypot(p[0] - x, p[1] - z) < d), bangunan = [...rumahnya.map(o => [o.x, o.z]), WARUNG];
  for (let n = 0; n < 2600; n++) { const x = X0 + r() * LX, z = Z0 + r() * LZ, u = r(), h = tinggi(x, z), rawa = hypot((x + 45) / 19, (z - 15) / 15) < 1.02;
    if (rawa) { if (h > -.85 && h < .5 && !rapat(x, z, 3.1)) isi.push([x, z, 'bakau', u]); continue; }
    if (h < .4 || jarakJalan(x, z) < 1.7 || rapat(x, z, h > 1.3 ? 2.5 : 3.7) || [...SAWAH, ...KEBUN].some(p => abs(x - p.x) < p.w / 2 + 1.4 && z > p.z - p.d / 2 - .8 && z < p.z + p.d / 2 + 2.6) || bangunan.some(b => hypot(x - b[0], z - b[1]) < 5) || hypot((x - DANAU[0]) / (DANAU[2] + 1), (z - DANAU[1]) / (DANAU[3] + 1)) < 1 || hypot(x - MERCUSUAR[0], z - MERCUSUAR[1]) < 3) continue; isi.push([x, z, h < .74 ? 'kelapa' : 'pohon', u]); }
  /* yang di utara digambar dulu supaya tumpukannya benar */
  const semua = [...isi.map(([x, z, t, u]) => [z, () => t === 'kelapa' ? kelapa(g, x, z, 1.35 + u * .3) : t === 'bakau' ? pohon(g, x, z, 1.1 + u * .5, u < .5 ? '#4b8050' : '#5b9158') : pohon(g, x, z, 1.25 + u * .55, ['#4c9d49', '#5cae50', '#3f8d4c'][u * 3 | 0])]), ...rumahnya.map(o => [o.z + 1.6, () => rumah(g, o.x, o.z, ATAP[o.id], ['joko', 'burhan'].includes(o.id) ? 4.6 : 5.8)]), [WARUNG[1] + 1.8, () => warung(g, ...WARUNG)], [MERCUSUAR[1], () => mercusuar(g, MERCUSUAR[0], MERCUSUAR[1] + .6)]];
  papanKayu(g, JEMBATAN.x, JEMBATAN.z, JEMBATAN.p, JEMBATAN.l); for (const d of DERMAGA) papanKayu(g, d.x, d.z, d.w, d.d, d.d > d.w);
  for (const [, f] of semua.sort((a, b) => a[0] - b[0])) f();
  /* karang dan ombak */
  for (let i = 0; i < 34; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * KARANG[2] * .86, x = KARANG[0] + cos(a) * d, z = KARANG[1] + sin(a) * d; if (tinggi(x, z) > -.5) continue; const w = ['#ff8f7a', '#ffc861', '#d593ea', '#ff9fc0'][i % 4]; for (const [u, v, s] of [[-.6, .2, .55], [.5, .3, .5], [0, -.4, .7]]) bulat(g, w, x + u, z + v, s); }
  g.strokeStyle = '#ffffff58'; g.lineWidth = .42; for (let i = 0; i < 260; i++) { const x = kiri + r() * (kanan - kiri), z = Z0 + r() * LZ; if (tinggi(x, z) > -1.7 || hypot(x - KARANG[0], z - KARANG[1]) < KARANG[2] + 2 || abs(x - 3) < 8 && z > 26 && z < 42 || i % 3) continue; g.beginPath(); g.moveTo(x - 2, z); g.quadraticCurveTo(x - 1, z + 1.1, x, z); g.quadraticCurveTo(x + 1, z + 1.1, x + 2, z); g.stroke(); }
}

/* ---------- tulisan: cari tempat kosong supaya tidak saling menumpuk ---------- */
class Tulisan {
  constructor(g, w, h) { Object.assign(this, { g, w, h, isi: [] }); }
  halang(x, y, a, b = a) { this.isi.push([x - a, y - b, x + a, y + b]); }
  kena(k) { return k[0] < 3 || k[1] < 3 || k[2] > this.w - 3 || k[3] > this.h - 3 || this.isi.some(o => k[0] < o[2] && k[2] > o[0] && k[1] < o[3] && k[3] > o[1]); }
  /* wajib: tetap ditulis walau tidak ada tempat yang benar-benar kosong */
  tulis(t, x, y, { jarak = 11, u = 12, warna = '#fff', tepi = '#233a4bd9', wajib = 1, diam = 0 } = {}) {
    const g = this.g; g.font = `800 ${u}px "Plus Jakarta Sans",sans-serif`; const a = g.measureText(t).width / 2 + 3, b = u * .62, calon = diam ? [[0, 0], [0, 24], [0, -24], [a + 16, 0], [-a - 16, 0], [0, 44], [0, -44]] : [];
    if (!diam) for (const j of wajib ? [jarak, jarak + 9, jarak + 20] : [jarak, jarak + 4]) calon.push([0, -j - b], [0, j + b], [j + a, 0], [-j - a, 0], [a * .8, -j - b], [-a * .8, -j - b], [a * .8, j + b], [-a * .8, j + b]);
    const pas = calon.find(([p, q]) => !this.kena([x + p - a, y + q - b, x + p + a, y + q + b])) || (wajib ? calon[0] : null); if (!pas) return; const cx = x + pas[0], cy = y + pas[1]; this.isi.push([cx - a, cy - b, cx + a, cy + b]);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = u * .3; g.strokeStyle = tepi; g.strokeText(t, cx, cy); g.fillStyle = warna; g.fillText(t, cx, cy);
  }
}

let latar = null, kunci = '';
/* kiri0: lebar yang dipakai kartu di kiri. o: { rumah, warga, kapal, rame, tuju, aku } */
export function lukisPeta(kanvas, w, h, dpr, kiri0, o) {
  const s = h / TINGGI, pw = LX * s, px = cl(kiri0 + (w - kiri0 - pw) / 2, 0, max(0, w - pw)), ox = X0 - px / s, X = x => (x - ox) * s, Y = z => (z - ATAS) * s, k = [w, h, dpr, kiri0].join();
  if (kunci !== k) { latar = document.createElement('canvas'); latar.width = round(w * dpr); latar.height = round(h * dpr); const g = latar.getContext('2d'), q = min(4.4, s * dpr); g.imageSmoothingQuality = 'high'; g.drawImage(tanah(ceil(w / s * q), ceil(TINGGI * q), q, ox, ATAS), 0, 0, latar.width, latar.height); g.setTransform(s * dpr, 0, 0, s * dpr, -ox * s * dpr, -ATAS * s * dpr); hiasan(g, o.rumah, ox, ox + w / s); kunci = k; }
  kanvas.width = latar.width; kanvas.height = latar.height; const g = kanvas.getContext('2d'); g.drawImage(latar, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const T = new Tulisan(g, w, h), ax = X(o.aku.x), ay = Y(o.aku.z); T.halang(w - 34, 32, 34, 32); T.halang(ax, ay, 11); for (const r of o.rumah) T.halang(X(r.x), Y(r.z) - .2 * s, 2.9 * s, 1.9 * s); T.halang(X(WARUNG[0]), Y(WARUNG[1]), 3.4 * s, 2 * s); T.halang(X(MERCUSUAR[0]), Y(MERCUSUAR[1]) - 3.6 * s, 1.4 * s, 4.6 * s); if (o.kapal) { g.save(); g.translate(X(o.kapal[0]), Y(o.kapal[1])); g.scale(s, s); perahu(g, 0, 0); g.restore(); T.halang(X(o.kapal[0]), Y(o.kapal[1]) - 3, 9); }
  if (o.rame) { const x = X(o.rame[0]), y = Y(o.rame[1]); g.setLineDash([4, 4]); g.lineWidth = 2; g.strokeStyle = '#ffe07a'; g.beginPath(); g.arc(x, y, 11, 0, 7); g.stroke(); g.setLineDash([]); for (const [a, b] of [[-3, -3], [3, 0], [-2, 4]]) { bulat(g, '#ffe07a', x + a, y + b, 3, 1.7); bidang(g, '#ffe07a', [[x + a - 2, y + b], [x + a - 5, y + b - 2], [x + a - 5, y + b + 2]]); } T.halang(x, y, 11); }
  /* tanda warga yang butuh bantuan */
  for (const n of o.warga) { const x = X(n.x), y = Y(n.z); bulat(g, '#1c2c3650', x, y + 1.5, 8.5); bulat(g, '#ffd23f', x, y, 8); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke(); kotak(g, GARIS, x - 1.2, y - 4.6, 2.4, 5.6, 1); bulat(g, GARIS, x, y + 3.6, 1.4); T.halang(x, y, 9); }
  /* tujuan sekarang: bendera merah */
  if (o.tuju) { const x = X(o.tuju[0]), y = Y(o.tuju[1]); bulat(g, '#1c2c3660', x, y, 5, 2.4); g.lineWidth = 2.6; g.strokeStyle = GARIS; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 21); g.stroke(); bidang(g, '#e8402c', [[x + 1, y - 21], [x + 15, y - 16.5], [x + 1, y - 12]], 1.4); T.halang(x + 6, y - 11, 10, 12); }
  /* tempat dulu, lalu nama warga, supaya tulisannya menempel ke gambar yang benar */
  const f = cl(s / 2.9, 1, 1.4), u = 12 * f, dekat = 2.4 * s, kuning = { u, warna: '#ffe58a' }, kakek = o.rumah.find(r => r.id === 'sendiri');
  T.tulis(o.tutup ? 'Warung tutup' : 'Warung', X(WARUNG[0]), Y(WARUNG[1]), { u, jarak: dekat, wajib: 0 }); T.tulis('Rumah kamu', X(kakek.x), Y(kakek.z), { u, jarak: dekat, wajib: 0 }); T.tulis('Mercusuar', X(MERCUSUAR[0]), Y(MERCUSUAR[1]) - 3.6 * s, { u, jarak: 4.8 * s });
  for (const n of o.warga) T.tulis(n.nama, X(n.x), Y(n.z), kuning); if (o.rame) T.tulis('Ikan rame', X(o.rame[0]), Y(o.rame[1]), kuning); if (o.kapal) T.tulis('Perahu', X(o.kapal[0]), Y(o.kapal[1]) - 3, { u });
  for (const [t, x, z, b] of [['Danau', DANAU[0], DANAU[1], 14], ['Bakau', -47, 17, 15], ['Karang', KARANG[0], KARANG[1] + 1, 15], ['Laut dalam', -6, 66, 17]]) T.tulis(t, X(x), Y(z), { u: b * f, diam: 1 });
  T.tulis('Sungai', X(SUNGAI[2][0]), Y(SUNGAI[2][1]), { u, jarak: 6, wajib: 0 }); T.tulis('Sawah', X(21.5), Y(-19.5), { u, diam: 1, wajib: 0 });
  /* pemain */
  bulat(g, '#ffffff50', ax, ay, 15); g.save(); g.translate(ax, ay); g.rotate(-o.aku.a); g.beginPath(); g.moveTo(0, 11); g.lineTo(8, -8); g.lineTo(0, -4); g.lineTo(-8, -8); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#e8402c'; g.fill(); g.restore();
}
export function lepasPeta() { latar = null; kunci = ''; }
