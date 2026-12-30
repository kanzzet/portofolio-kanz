/* Ikan Kebun Diary: sebagian dari Mancing Nusantara, sisanya baru. Digambar mancing-gambar.js. */
import { PER_ID as P } from './mancing-data.js?v=2';
const tambahan = { gabus: { mangsa: ['wader'], umpan: [2] }, kerapu: { mangsa: ['kembung'], tanya: 'Ngincer kembung pagi dan sore.' }, mbahkumis: { tanya: 'Penunggu sungai. Cuma naik malam hari pas hujan, cari ikan kecil.', mangsa: ['wader'] } };
/* angka ikan baru: berat, harga, tenaga, kelas, jumlah, jam (p pagi, s siang, o sore, m malam), umpan (0 cacing, 1 udang, 2 ikan kecil, 3 kilau) */
const baru = (id, nama, zona, kg, harga, kuat, kelas, isi, jam, umpan, tanya, g, lain = {}) => ({ id, nama, tempat: zona, zona, kg, harga, kuat, kelas, isi, jam, umpan, tanya, g, ...lain });
const ambil = (id, tempat) => ({ ...P[id], tempat, zona: tempat, mangsa: undefined, ...tambahan[id] });
export const IKAN = [
  baru('mas', 'Ikan Mas', 'danau', [.3, 3], 6500, 2, 2, 16, 'pso', [0], 'Jinak dan doyan cacing. Cocok buat belajar.', { t: 'ikan', r: .42, a: '#e0902c', b: '#ffe0a0', sirip: '#c9682a', sisik: 1, punggung: 1 }),
  baru('koi', 'Koi', 'danau', [.4, 3], 14000, 2.5, 3, 8, 'ps', [0, 1], 'Suka naik pas cerah. Warnanya kelihatan dari jauh.', { t: 'ikan', r: .36, a: '#fffaf0', b: '#ffffff', sirip: '#ffe3d0', totol: 15, tc: '#e8502c', punggung: 1 }),
  baru('gurame', 'Gurame', 'danau', [.5, 4], 17000, 3.5, 4, 7, 'so', [0, 1], 'Berat dan malas. Tariknya jangan buru-buru.', { t: 'ikan', r: .56, a: '#8a7a6a', b: '#f0d9b0', sirip: '#a8685a', sisik: 1, belang: 5, bc: '#5f5248', punggung: 1, ekor: 'bulat', jenong: 1 }),
  ambil('lele', 'danau'), ambil('gabus', 'danau'), baru('arwana', 'Arwana Candi', 'danau', [8, 15], 280000, 7, 9, 1, 's', [1, 3], 'Penunggu danau dekat candi. Siang bolong pas cerah, umpannya udang atau yang berkilau.', { t: 'ikan', r: .3, a: '#c0301f', b: '#ffcf5a', sirip: '#e8602c', sisik: 1, sc: '#ffd97a', punggung: 1, ekor: 'bulat', kumis: 2 }, { legenda: 1, hujan: -1, lompat: 1 }),
  ambil('wader', 'sungai'), ambil('nila', 'sungai'), ambil('belut', 'sungai'), baru('patin', 'Patin', 'sungai', [.8, 7], 15000, 4, 3, 10, 'om', [0, 2], 'Keluar sore sampai malam di sungai yang dalam.', { t: 'ikan', r: .3, a: '#4f6272', b: '#eef1ec', sirip: '#7d8890', kumis: 1, ekor: 'cabang' }), baru('baung', 'Baung', 'sungai', [.4, 4], 12000, 3, 3, 9, 'm', [0, 2], 'Cuma mau makan kalau udah gelap.', { t: 'lele', r: .25, a: '#a08a4a', b: '#f6ebc0', sirip: '#7d6a35', kumis: 1, totol: 8, tc: '#6d5a2c' }, { hujan: 1 }), ambil('mbahkumis', 'sungai'),
  ambil('kembung', 'laut'), ambil('bandeng', 'laut'), ambil('cumi', 'laut'), ambil('kepiting', 'laut'), ambil('pari', 'laut'), ambil('kerapu', 'laut'), ambil('tongkol', 'laut'), ambil('paribulan', 'laut')
];
/* ikan itu lauk: dijual laku sedikit, yang bikin untung tetap kebun */
for (const i of IKAN) i.harga = Math.max(500, Math.round(i.harga * (i.legenda ? .28 : .2) / 100) * 100);
export const PER_ID = Object.fromEntries(IKAN.map(i => [i.id, i]));
export const ZONA = { danau: { nama: 'Danau hutan' }, sungai: { nama: 'Sungai' }, laut: { nama: 'Laut' } };
