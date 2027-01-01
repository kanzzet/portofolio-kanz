/* Peta Desa Bakumpai (Kebun Diary): tinggi tanah, jalan, dan letak semua tempat. Tanpa Three.js.
   x ke timur, z ke selatan, air di tinggi 0. Barat sungai: kebun, sawah, hutan, danau. Timur: kampung. Selatan: pantai. */
import { KOLOM, BARIS } from './kebun-data.js?v=12';
const { min, max, abs, sin, cos, hypot, floor, PI } = Math;
export const X0 = -96, Z0 = -84, LX = 192, LZ = 168;
const cl = (v, a = 0, b = 1) => max(a, min(b, v)), mix = (a, b, k) => a + (b - a) * k, ss = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const acak2 = (x, y) => { const s = sin(x * 127.1 + y * 311.7) * 43758.5453; return s - floor(s); };
export function noise(x, y) { const i = floor(x), j = floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return mix(mix(acak2(i, j), acak2(i + 1, j), a), mix(acak2(i, j + 1), acak2(i + 1, j + 1), a), b); }
const garis = (x, z, p) => { let d = 1e9; for (let i = 0; i < p.length - 1; i++) { const [ax, az, aw] = p[i], [bx, bz, bw] = p[i + 1], dx = bx - ax, dz = bz - az, t = cl(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)); d = min(d, hypot(x - ax - dx * t, z - az - dz * t) - mix(aw, bw, t)); } return d; };

/* kebun pemain: petak 1x1 */
export const KX = -40, KZ = -4;
export const SUNGAI = [[24, -84, 2.6], [18, -60, 2.6], [8, -40, 2.7], [4, -20, 2.6], [6, 0, 2.6], [2, 18, 2.8], [6.7, 34, 3], [4, 50, 3.6], [2, 66, 6]];
export const DANAU = [-56, -46, 14, 9.5];
export const JEMBATAN = [{ x: 6, z: 0, p: 10.4, l: 2.8 }, { x: 6.7, z: 34, p: 11.4, l: 2.6 }];
export const DERMAGA = [{ x: 28, z: 64, w: 3, d: 16 }, { x: 28, z: 73, w: 11, d: 3 }, { x: -46.5, z: -40.5, w: 2.4, d: 7 }];
export const SAWAH = [[-24, 24], [-40, 24], [-56, 24], [-24, 44], [-40, 44], [-56, 44]].map(([x, z]) => ({ x, z, w: 14, d: 8.5 }));
export const PADANG = { x: 56, z: -32, w: 18, d: 11 }, LAPANGAN = { x: 73, z: 28, w: 14, d: 9 };
export const HALAMAN = { ayam: { x: -47, z: -4.6, w: 7, d: 5, rumah: [-47, -9.4], bak: [-45, -6.2] }, sapi: { x: -47, z: 9.4, w: 9, d: 6, rumah: [-47, 4], bak: [-45.4, 7.4] } };
export const SUMUR = [-26.4, -8], PETI = [-28.4, -7.4], PAPAN = [28.6, 3];

/* semua tempat. pintu selalu menghadap selatan. isi: id warga yang tinggal atau kerja di situ */
export const CANDI = { x: -70, z: -60, r: 10.5 }, TAMBANG = { x: 30, z: -46 };
/* tempat satwa berkeliaran: [jenis, x, z, jangkauan] */
export const BURUAN = [['kelinci', -52, -21, 7], ['ayamhutan', -29, -33, 7], ['rusa', -38, -61, 8], ['musang', -12, -44, 7], ['babi', -78, -26, 6], ['ular', -60, -66, 6], ['rusa', 52, -56, 9]];
export const RUMAH = [
  { id: 'togar', nama: 'Rumah Pak Togar', ket: 'sama Butet, anaknya', x: -59.6, z: -4.6, w: 5, dinding: '#b9824e', atap: '#5f4a34', isi: ['togar', 'butet'] },
  { id: 'rampi', nama: 'Rumah Nyai Rampi', ket: '', x: -64, z: 7.4, w: 4.4, dinding: '#c9b48a', atap: '#6f8f56', isi: ['rampi'], j: 13 },
  { id: 'surya', nama: 'Rumah Pak Surya', ket: 'sama Bu Ratna', x: -61, z: -20, w: 4.8, dinding: '#f0dfb8', atap: '#8a6fae', isi: ['surya', 'wulan'], j: -15.6 },
  { id: 'nenek', nama: 'Rumah Nenek Darmi', ket: 'kamu, Nenek, dan Rocky', x: -32, z: -9.7, w: 5.4, d: 3.8, isi: ['nenek'] },
  { id: 'wiryo', nama: 'Rumah Pak Wiryo', ket: 'Bu Tini, dan Dewi yang lagi KKN', x: 47, z: 10.6, w: 6, dinding: '#fff0d4', atap: '#c9583a', isi: ['kades', 'tini', 'dewi'] },
  { id: 'marto', nama: 'Rumah Pak Marto', ket: 'sama Bu Yati', x: 28, z: 10.6, w: 5, dinding: '#e8d9c0', atap: '#5a6478', isi: ['marto', 'yati'] },
  { id: 'jono', nama: 'Rumah Bang Jono', ket: 'Bu Marni, Udin, dan Sari', x: 17, z: 45, w: 5.6, dinding: '#d3ecf0', atap: '#3f7fb5', panggung: .5, isi: ['jono', 'marni', 'udin', 'sari'] },
  { id: 'slamet', nama: 'Rumah Pak Slamet', ket: 'sama Mbok Inah', x: -10.5, z: 27.6, w: 5, dinding: '#d9a868', atap: '#8a6a44', isi: ['slamet', 'inah'] },
  { id: 'bayu', nama: 'Rumah Mas Bayu', ket: 'sama Teh Lilis', x: 58, z: 10.6, w: 4.8, dinding: '#ffe0cf', atap: '#e0903c', isi: ['bayu', 'lilis'] },
  { id: 'karso', nama: 'Rumah Mbah Karso', ket: 'sama Bang Ojan, cucunya', x: 72, z: 10.6, w: 4.6, dinding: '#c98f5a', atap: '#6f5f46', isi: ['karso', 'ojan'] },
  { id: 'mahmud', nama: 'Rumah Pak Haji Mahmud', ket: 'sama Kang Asep, anaknya', x: 32, z: 27.6, w: 5.2, dinding: '#e4f0d8', atap: '#4a8f6a', isi: ['mahmud', 'asep'] },
  { id: 'laras', nama: 'Rumah Mbak Laras', ket: '', x: 58, z: 27.6, w: 4.6, dinding: '#fbe3a8', atap: '#d9705a', isi: ['laras'] },
  { id: 'hadi', nama: 'Rumah Pak Hadi', ket: 'sama Bu Sri', x: 77, z: -20, w: 4.6, dinding: '#f3e6c8', atap: '#7a8f5a', isi: ['hadi', 'sri'], j: -14 },
  { id: 'misa', nama: 'Rumah Mbak Misa', ket: '', x: 69, z: -20, w: 4.6, dinding: '#d9cfe6', atap: '#4a3f5f', isi: ['misa'], j: -14 },
  { id: 'galih', nama: 'Rumah Mas Galih', ket: 'sama Mas Yoga, muridnya', x: 61, z: -20, w: 4.8, dinding: '#d9a868', atap: '#4f6f5a', isi: ['galih', 'yoga'], j: -14 },
  { id: 'raka', nama: 'Rumah Mas Raka', ket: 'sama Pak Darto', x: 57, z: 45, w: 4.8, dinding: '#dcecf0', atap: '#2f7f9a', panggung: .5, isi: ['raka', 'darto'] },
  { id: 'nadia', nama: 'Rumah Mbak Nadia', ket: 'sama Mbak Mira, adiknya', x: 75, z: 45, w: 4.6, dinding: '#ffe6d0', atap: '#b5603f', isi: ['nadia', 'mira'] },
  { id: 'rina', nama: 'Rumah Bu Rina', ket: 'sama Bu Wati', x: 58, z: -6.4, w: 4.6, dinding: '#fff6f2', atap: '#e58aa0', isi: ['rina', 'wati'] },
  { id: 'tarno', nama: 'Rumah Pak Tarno', ket: '', x: 73, z: -6.4, w: 4.6, dinding: '#e6e8d0', atap: '#5f7d4a', isi: ['tarno'] },
  { id: 'dimas', nama: 'Rumah Mas Dimas', ket: 'sama Pak Joko, pamannya', x: 38, z: -31, w: 4.8, dinding: '#f6e3bd', atap: '#a8483a', isi: ['dimas', 'joko'] }
];
export const TEMPAT = [
  { id: 'kebun', nama: 'Kebunmu', x: -32, z: 1 }, { id: 'toko', nama: 'Toko bibit', ket: 'Bu Tini', x: 19, z: -6.2 }, { id: 'buru', nama: 'Toko berburu', ket: 'Pak Togar', x: -66.4, z: -4.6 }, { id: 'candi', nama: 'Candi terbengkalai', x: -70, z: -60 }, { id: 'tambang', nama: 'Gua tambang', x: 30, z: -46, d: 5 }, { id: 'balai', nama: 'Balai desa', x: 34, z: -9.4 }, { id: 'alun', nama: 'Alun-alun', x: 34, z: 3.4 }, { id: 'klinik', nama: 'Klinik', ket: 'Bu Rina', x: 47, z: -6.4 }, { id: 'pos', nama: 'Pos ronda', ket: 'Pak Tarno', x: 65.6, z: -4.4 },
  { id: 'warung', nama: 'Warung makan', ket: 'Bu Yati', x: 19, z: 10.8 }, { id: 'bengkel', nama: 'Bengkel besi', ket: 'Pak Marto', x: 37, z: 11 }, { id: 'mushola', nama: 'Mushola', x: 21, z: 27 }, { id: 'sekolah', nama: 'SD Bakumpai', ket: 'Mbak Laras', x: 45, z: 27.2 }, { id: 'lapangan', nama: 'Lapangan', x: 73, z: 28 },
  { id: 'perpus', nama: 'Perpustakaan', ket: 'Mbak Misa', x: 44, z: -20 }, { id: 'kayu', nama: 'Bengkel kayu', ket: 'Mas Galih', x: 52.6, z: -20 }, { id: 'nelayan', nama: 'Lapak nelayan', ket: 'Mas Raka', x: 48, z: 45.2 }, { id: 'kedai', nama: 'Kedai kopi', ket: 'Mbak Nadia', x: 66, z: 45.2 },
  { id: 'ternak', nama: 'Peternakan', ket: 'Mas Dimas', x: 56, z: -32 }, { id: 'pancing', nama: 'Toko pancing', ket: 'Bang Jono', x: 28, z: 45.2 }, { id: 'ikan', nama: 'Jual ikan', ket: 'Bu Marni', x: 38, z: 45.4 }, { id: 'dermaga', nama: 'Dermaga', x: 28, z: 70 }, { id: 'sawah', nama: 'Sawah', ket: 'Pak Slamet', x: -40, z: 34 }, { id: 'danau', nama: 'Danau hutan', x: -56, z: -46 }, { id: 'hutan', nama: 'Hutan utara', x: -22, z: -50 }, { id: 'pantai', nama: 'Pantai', x: 60, z: 56 }
];
const pintu = r => [r.x, r.z + (r.d || 3.6) / 2 + .3];
export const JALAN = [
  /* dusun pinggir hutan dan jalan setapak ke candi */
  [[-52, 1.6, .7], [-58, .2, .9], [-73, 0, .9]], [[-73, 0, .8], [-73, 13, .7], [-58, 13.4, .7], [-48, 16.8, .6]], [[-73, 0, .7], [-73.4, -15.6, .6], [-77, -30, .5], [-77.5, -44, .5], [-70, -51, .6], [-70, -56, .9]], [[-73.4, -15.6, .6], [-61, -15.6, .7]],
  /* jalan besar: kebun, jembatan, alun-alun, ujung timur */
  [[-43, -5.2, .8], [-32, -5.2, 1], [-20, -5, 1.1], [-12, -1, 1.2], [0, 0, 1.4], [12, 0, 1.4], [78, 0, 1.4]], [[13, 17, 1.1], [78, 17, 1.2]], [[-66, 34, .9], [0, 34, 1.1], [13, 34, 1.2], [80, 34, 1]], [[12, 51.6, 1], [28, 51.6, 1.3], [44, 51.6, 1.1], [58, 53.5, .7]], [[44, 51.6, 1], [78, 51.6, 1]],
  /* jalan utara: perpustakaan, bengkel kayu, dan rumah-rumah baru */
  [[28.6, -14, .9], [79, -14, 1]], [[52.5, 0, .8], [52.5, -14, .8]], [[44, -18, .6], [44, -14, .8]], [[52.6, -18, .6], [52.6, -14, .8]], [[48, 47.4, .6], [48, 51.6, .8]], [[66, 47.4, .6], [66, 51.6, .8]],
  [[13, 0, 1.1], [13, 17, 1], [13, 34, 1], [12.4, 51.6, 1]], [[43, 0, 1], [41.6, 17, 1], [38.4, 24, .9], [38.4, 34, 1]], [[64, 0, .9], [64.6, 17, .9], [64.6, 34, .9]], [[28, 51, 1.3], [28, 58, 1.4]],
  [[31, 0, 1], [28.6, -14, .9], [32, -24, .9], [38, -27, 1], [45, -27, .9], [45.4, -33, .7]], [[32, -24, .7], [28.6, -32, .65], [30, -42.4, 1]], [[-20, -5, .8], [-19, 8, .7], [-17, 20, .7], [-16, 34, .8]], [[-32, 16.8, .6], [-32, 34, .6], [-32, 50, .6]], [[-48, 16.8, .6], [-48, 34, .6], [-48, 50, .6]], [[-52, 1.6, .6], [-42, -5, .7]], [[-41.4, -5, .6], [-41, 10, .6]],
  [[-22, -5, .7], [-24, -18, .7], [-22, -34, .65], [-30, -42, .6], [-42, -38, .6], [-46.5, -36, .7]], [[-22, -34, .6], [-14, -48, .55], [-18, -62, .5]],
  ...RUMAH.filter(r => r.id !== 'nenek').map(r => { const [x, z] = pintu(r), t = r.j ?? (r.z < -20 ? -27 : r.z < 0 ? 0 : r.z < 20 ? 17 : r.z < 40 ? 34 : 51.6); return [[x, z, .55], [x, t, .75]]; }), [[-32, -7.4, .7], [-32, -5.2, .9]]
];
const DATAR = [[-34, 0, 26, 17], [44, 14, 42, 46], [-34, 34, 38, 20], [50, -30, 24, 12]];
/* tempat kayu, batu, dan hasil hutan muncul tiap pagi */
export const HUTAN = [[-30, -20], [-14, -22], [-34, -30], [-10, -34], [-26, -46], [-16, -54], [-28, -58], [-6, -52], [-40, -54], [-80, -38], [-57, -58], [-50, -64], [-54, -14], [-79, -9], [-79, 8], [-46, -26], [-78, 26], [-76, 42], [6, -62], [30, -56], [44, -50], [68, -50], [80, -24], [-12, 12], [-20.6, 6], [-17, -14], [-38, -16], [-54, 8], [-6, -8], [-21, 13], [20, -16], [23, -36], [37, -40], [74, -36]];

/* pohon di sini boleh ditebang */
export const diHutan = (x, z) => z < -40 || x < -60 && z < 14 || x < -66 || x < 2 && z < -14;
export const jarakJalan = (x, z) => { let d = 9; for (const p of JALAN) d = min(d, garis(x, z, p)); return min(d, hypot((x - 34) / 1.35, z - 3.2) - 5.4); };
export const jarakAir = (x, z) => min(garis(x, z, SUNGAI) + (noise(x * .5, z * .5) - .5) * .7, (hypot((x - DANAU[0]) / DANAU[2], (z - DANAU[1]) / DANAU[3]) - 1) * 10 + (noise(x * .25, z * .25) - .5) * 2);
export const jarakPantai = (x, z) => 61 + (noise(x * .05 + 7, 3) - .5) * 9 + (noise(x * .2, 9) - .5) * 1.6 - z; /* positif di darat */
const dalamKotak = (x, z, b, t = 0) => abs(x - b.x) < b.w / 2 + t && abs(z - b.z) < b.d / 2 + t;
function hitung(x, z) {
  let bukit = (noise(x * .06 + 4, z * .06) * .8 + .5) * (ss(-40, -78, z) * 5 + ss(-70, -92, x) * 3 * ss(56, 40, z) + ss(82, 94, x) * 3 * ss(50, 36, z)); for (const [a, b, c, d] of DATAR) bukit *= 1 - ss(1.25, .95, max(abs(x - a) / c, abs(z - b) / d)); { const e = hypot(x - CANDI.x, z - CANDI.z); bukit = mix(1.5, bukit, ss(10, 20, e)); } bukit = mix(.35, bukit, ss(8, 17, hypot(x - TAMBANG.x, z - TAMBANG.z - 2))); let h = .9 + bukit;
  const p = jarakPantai(x, z); if (p < 9) h = p > 0 ? mix(.05, h, ss(0, 9, p)) : -.05 + p * .14 - 1.6 * ss(4, 20, -p);
  const s = jarakAir(x, z); if (s < 3) h = min(h, mix(-1.35 - .6 * ss(0, -6, s), h, ss(-1.7, 1.6, s)));
  for (const q of SAWAH) { const e = max(abs(x - q.x) - q.w / 2, abs(z - q.z) - q.d / 2); if (e < 2) h = mix(h, .9, 1 - ss(0, 2, e)); if (e < -.1) h = mix(h, .62, ss(-.1, -.7, e)); } return h;
}
const K = 2, NX = LX * K + 1, NZ = LZ * K + 1; let data = null; export const ukuranPeta = { NX, NZ, K };
export function siapkanPeta() { if (data) return data; data = new Float32Array(NX * NZ); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) data[j * NX + i] = hitung(X0 + i / K, Z0 + j / K); return data; }
export function tinggi(x, z) { siapkanPeta(); const u = cl((x - X0) * K, 0, NX - 1.001), v = cl((z - Z0) * K, 0, NZ - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * NX + i; return mix(mix(data[k], data[k + 1], a), mix(data[k + NX], data[k + NX + 1], a), b); }
export function papan(x, z) { for (const d of DERMAGA) if (dalamKotak(x, z, d)) return .72; for (const j of JEMBATAN) if (abs(x - j.x) < j.p / 2 && abs(z - j.z) < j.l / 2) return .97 + .36 * cos((x - j.x) / j.p * PI); return null; }
/* tangga candi: bisa dinaiki sampai depan pintunya */
export const tangga = (x, z) => { const d = z - CANDI.z; return abs(x - CANDI.x) < 1.12 && d > 2.2 && d < 5.95 ? tinggi(CANDI.x, CANDI.z) - .05 + 1.86 * cl((5.95 - d) / 2.45) : null; };
export const lantai = (x, z) => papan(x, z) ?? tangga(x, z) ?? tinggi(x, z);
export const bisaInjak = (x, z) => papan(x, z) !== null || tinggi(x, z) > .04 && x > -82 && x < 84 && z > -68 && !SAWAH.some(p => dalamKotak(x, z, p, -.3));
/* r rumput, g jalan tanah, b tanah kebun atau lumpur */
export function lukisTanah(W, H) {
  const o = new Uint8Array(W * H * 4);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = X0 + (i + .5) / W * LX, z = Z0 + (j + .5) / H * LZ, h = tinggi(x, z), k = (j * W + i) * 4; let r = z > 44 && jarakPantai(x, z) < 10 ? ss(.5, .82, h) : ss(.3, .7, h), g = 0, b = 0;
    if (h > .1) { g = ss(.5, -.35, jarakJalan(x, z)); r *= 1 - g; } for (const p of SAWAH) if (dalamKotak(x, z, p, .1)) { b = ss(.84, .72, h); r *= 1 - b; }
    for (const q of Object.values(HALAMAN)) if (dalamKotak(x, z, q)) b = max(b, .42); { const q = max(KX - x, x - KX - KOLOM, KZ - z, z - KZ - BARIS); b = max(b, .47 * ss(.5, -.3, q)); }
    o[k] = r * 255; o[k + 1] = g * 255; o[k + 2] = b * 255; o[k + 3] = 0; /* diisi cahaya lampu di kebun-dunia.js */
  } return o;
}
/* titik tengah petak kebun nomor i */
export const pusatPetak = i => [KX + i % KOLOM + .5, KZ + floor(i / KOLOM) + .5];
