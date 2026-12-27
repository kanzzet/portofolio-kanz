/* Data Mancing Nusantara: ikan, tempat, umpan, dan barang warung.
   jam: p pagi, s siang, o sore, m malam. umpan: 0 cacing, 1 udang, 2 ikan kecil, 3 umpan kilau. */
export const ZONA = {
  sungai: { nama: 'Sungai', info: 'Sungai dan danau di utara kampung' },
  pantai: { nama: 'Pantai', info: 'Sekitar dermaga dan pasir' },
  bakau: { nama: 'Bakau', info: 'Muara di barat, airnya keruh' },
  karang: { nama: 'Karang', info: 'Laut dangkal di timur, butuh sampan' },
  laut: { nama: 'Laut dalam', info: 'Jauh di selatan, butuh kapal motor' }
};
export const UMPAN = [
  { nama: 'Cacing', harga: 0, info: 'Gratis, nggak habis' },
  { nama: 'Udang', harga: 1000, info: 'Ikan laut suka' },
  { nama: 'Ikan kecil', harga: 2500, info: 'Buat ikan pemangsa' },
  { nama: 'Umpan kilau', harga: 8000, info: 'Ikan langka lebih tertarik' }
];
/* kg: [kecil, besar]. harga: per ekor ukuran sedang. kuat: tenaga 1..10. kelas: ukuran di rantai makanan.
   isi: jumlah penuh di alam. mangsa: dimakan siapa saja. g: resep gambar (mancing-gambar.js). */
export const IKAN = [
  { id: 'wader', nama: 'Wader', zona: 'sungai', kg: [.02, .09], harga: 2000, kuat: 1, kelas: 1, isi: 26, jam: 'pso', umpan: [0], tanya: 'Paling sering nongol pas terang.', g: { t: 'ikan', r: .27, a: '#7d9a86', b: '#e9f0dc', sirip: '#c9a25c', garis: 1, gc: '#4d6a62' } },
  { id: 'nila', nama: 'Nila', zona: 'sungai', kg: [.2, 1.1], harga: 5500, kuat: 2, kelas: 2, isi: 16, jam: 'pso', umpan: [0], tanya: 'Doyan cacing, suka di air tenang.', g: { t: 'ikan', r: .46, a: '#5f6e78', b: '#d8d3c4', sirip: '#8b5a5a', belang: 6, bc: '#46525c', punggung: 1 } },
  { id: 'lele', nama: 'Lele', zona: 'sungai', kg: [.3, 2.2], harga: 8000, kuat: 3, kelas: 3, isi: 11, jam: 'om', umpan: [0, 2], hujan: 1, tanya: 'Keluar sore sampai malam, apalagi kalau hujan.', g: { t: 'lele', r: .24, a: '#3f4346', b: '#b9b3a4', sirip: '#33373a', kumis: 1 } },
  { id: 'gabus', nama: 'Gabus', zona: 'sungai', kg: [.6, 3.5], harga: 16000, kuat: 4, kelas: 4, isi: 6, jam: 'ps', umpan: [2], mangsa: ['wader'], tanya: 'Pemburu wader. Umpanin yang sama.', g: { t: 'lele', r: .22, a: '#4a4433', b: '#e3d6b3', sirip: '#3b3628', belang: 9, bc: '#2f2a1e' } },
  { id: 'mbahkumis', nama: 'Mbah Kumis', zona: 'sungai', kg: [28, 46], harga: 150000, kuat: 7, kelas: 9, isi: 1, jam: 'm', umpan: [2], hujan: 2, legenda: 1, tanya: 'Penunggu danau. Cuma naik malam hari pas hujan, cari ikan kecil.', g: { t: 'lele', r: .3, a: '#2c2f45', b: '#d9c58b', sirip: '#c9a03c', kumis: 2, totol: 9, tc: '#c9a03c' } },

  { id: 'kembung', nama: 'Kembung', zona: 'pantai', kg: [.1, .5], harga: 4000, kuat: 2, kelas: 1, isi: 26, jam: 'pso', umpan: [0, 1], tanya: 'Gerombolan. Cari burung camar yang muter.', g: { t: 'ikan', r: .29, a: '#2f7f95', b: '#eef3ee', sirip: '#d9c46a', garis: 3, gc: '#1d5a70', ekor: 'cabang' } },
  { id: 'cumi', nama: 'Cumi', zona: 'pantai', kg: [.1, .9], harga: 11000, kuat: 2, kelas: 2, isi: 12, jam: 'm', umpan: [1], tanya: 'Cuma keluar malam, suka udang.', g: { t: 'cumi', a: '#e08d8a', b: '#f8dcd2' } },
  { id: 'pari', nama: 'Pari Totol', zona: 'pantai', kg: [2, 9], harga: 21000, kuat: 4, kelas: 4, isi: 7, jam: 'pso', umpan: [1], tanya: 'Santai di dasar pasir, suka udang.', g: { t: 'pari', a: '#a88457', b: '#f1e4c8', totol: 12, tc: '#3f8fc4' } },
  { id: 'kerapu', nama: 'Kerapu', zona: 'pantai', kg: [1, 7], harga: 27000, kuat: 5, kelas: 5, isi: 5, jam: 'po', umpan: [2], mangsa: ['kembung'], tanya: 'Ngincer kembung pagi dan sore.', g: { t: 'ikan', r: .42, a: '#8a4b35', b: '#ecc7a0', sirip: '#6d3829', totol: 22, tc: '#5a2b20', punggung: 1, ekor: 'bulat' } },
  { id: 'paribulan', nama: 'Pari Bulan', zona: 'pantai', kg: [40, 75], harga: 220000, kuat: 7.5, kelas: 9, isi: 1, jam: 'm', umpan: [3], legenda: 1, tanya: 'Punggungnya bercahaya. Malam cerah, dan cuma peduli umpan yang berkilau.', hujan: -1, g: { t: 'pari', a: '#33407a', b: '#c9d7ff', totol: 14, tc: '#f7eaa0' } },

  { id: 'belut', nama: 'Belut', zona: 'bakau', kg: [.1, .8], harga: 7000, kuat: 2, kelas: 2, isi: 15, jam: 'om', umpan: [0], tanya: 'Licin, keluar dari lumpur mulai sore.', g: { t: 'belut', a: '#6d5a35', b: '#d9bf77' } },
  { id: 'bandeng', nama: 'Bandeng', zona: 'bakau', kg: [.4, 2], harga: 9500, kuat: 3, kelas: 2, isi: 18, jam: 'ps', umpan: [0, 1], tanya: 'Kilat peraknya kelihatan pas terang.', g: { t: 'ikan', r: .3, a: '#6f93a3', b: '#f4f7f5', sirip: '#7f97a0', sisik: 1, ekor: 'cabang' } },
  { id: 'kepiting', nama: 'Kepiting Bakau', zona: 'bakau', kg: [.3, 1.6], harga: 19000, kuat: 3, kelas: 3, isi: 9, jam: 'om', umpan: [1, 2], tanya: 'Nyapit umpan sore sampai malam.', g: { t: 'kepiting', a: '#4f7a55', b: '#d98a4a' } },
  { id: 'kakap', nama: 'Kakap Putih', zona: 'bakau', kg: [1.5, 11], harga: 33000, kuat: 5.5, kelas: 5, isi: 5, jam: 'po', umpan: [1, 2], mangsa: ['bandeng', 'belut'], tanya: 'Berburu di muara. Suka lompat.', lompat: 1, g: { t: 'ikan', r: .36, a: '#71858a', b: '#f0efe4', sirip: '#59686c', sisik: 1, punggung: 1, ekor: 'bulat' } },
  { id: 'kakapemas', nama: 'Kakap Emas', zona: 'bakau', kg: [30, 52], harga: 260000, kuat: 8, kelas: 9, isi: 1, jam: 'p', umpan: [1], legenda: 1, lompat: 1, tanya: 'Kata Kakek Darmo, dia lompat pas matahari baru naik. Umpannya udang.', g: { t: 'ikan', r: .38, a: '#d9921c', b: '#fff0b0', sirip: '#b8641a', sisik: 1, punggung: 1, ekor: 'bulat' } },

  { id: 'badut', nama: 'Ikan Badut', zona: 'karang', kg: [.03, .15], harga: 9000, kuat: 1.5, kelas: 1, isi: 24, jam: 'pso', umpan: [0, 1], tanya: 'Kecil, oranye, main di karang.', g: { t: 'ikan', r: .42, a: '#f0701e', b: '#ff9a3c', sirip: '#f0701e', pita: 3, bc: '#ffffff', ekor: 'bulat' } },
  { id: 'kepe', nama: 'Kepe-kepe', zona: 'karang', kg: [.05, .3], harga: 13000, kuat: 2, kelas: 2, isi: 16, jam: 'ps', umpan: [0, 1], tanya: 'Kuning belang, berenangnya berdua.', g: { t: 'ikan', r: .66, a: '#f6c91f', b: '#fff3a8', sirip: '#f0a81a', belang: 4, bc: '#28303c', moncong: .5, punggung: 1, ekor: 'bulat' } },
  { id: 'buntal', nama: 'Buntal', zona: 'karang', kg: [.3, 1.8], harga: 18000, kuat: 3, kelas: 3, isi: 9, jam: 'som', umpan: [1], tanya: 'Kalau kesel, badannya jadi bola.', g: { t: 'buntal', a: '#c79a3a', b: '#fff6df' } },
  { id: 'kakatua', nama: 'Kakatua', zona: 'karang', kg: [1, 6], harga: 34000, kuat: 5, kelas: 4, isi: 7, jam: 'ps', umpan: [0, 3], tanya: 'Warna-warni, makannya siang hari.', g: { t: 'ikan', r: .4, a: '#178f8a', b: '#69d3b0', sirip: '#e0588a', sisik: 1, sc: '#e98ab0', punggung: 1, ekor: 'sabit' } },
  { id: 'napoleon', nama: 'Napoleon Tua', zona: 'karang', kg: [70, 130], harga: 380000, kuat: 8.5, kelas: 9, isi: 1, jam: 's', umpan: [1, 3], legenda: 1, tanya: 'Jidatnya jenong, umurnya puluhan tahun. Siang bolong pas cerah.', hujan: -1, g: { t: 'ikan', r: .5, a: '#1f7f9c', b: '#8fd8c0', sirip: '#2a5fa8', sisik: 1, sc: '#1a5f88', jenong: 1, punggung: 1, ekor: 'bulat' } },

  { id: 'tongkol', nama: 'Tongkol', zona: 'laut', kg: [1, 6], harga: 24000, kuat: 4.5, kelas: 2, isi: 24, jam: 'pso', umpan: [1, 2], tanya: 'Rombongan ngebut di laut lepas.', g: { t: 'ikan', r: .3, a: '#23406e', b: '#e9eff2', sirip: '#1b2f52', garis: 3, gc: '#16294a', ekor: 'sabit' } },
  { id: 'barakuda', nama: 'Barakuda', zona: 'laut', kg: [3, 18], harga: 48000, kuat: 6, kelas: 4, isi: 8, jam: 'om', umpan: [2], mangsa: ['tongkol'], tanya: 'Giginya serem, berburu mulai sore.', g: { t: 'ikan', r: .17, a: '#4b6a78', b: '#eef2ee', sirip: '#2d4552', belang: 11, bc: '#35505e', gigi: 1, ekor: 'cabang' } },
  { id: 'tuna', nama: 'Tuna Sirip Kuning', zona: 'laut', kg: [15, 90], harga: 95000, kuat: 7, kelas: 5, isi: 7, jam: 'ps', umpan: [2], mangsa: ['tongkol'], tanya: 'Tenaganya gila. Siapin senar yang bagus.', g: { t: 'ikan', r: .34, a: '#1d3f73', b: '#f1f3ee', sirip: '#f5c91e', pita: 0, tuna: 1, ekor: 'sabit' } },
  { id: 'marlin', nama: 'Marlin', zona: 'laut', kg: [60, 240], harga: 170000, kuat: 8.5, kelas: 6, isi: 4, jam: 'so', umpan: [2, 3], mangsa: ['tuna'], lompat: 1, tanya: 'Lompatannya tinggi. Jangan ditarik pas dia di udara.', g: { t: 'ikan', r: .25, a: '#1c3f8c', b: '#e4ecf2', sirip: '#142d66', belang: 8, bc: '#3f74c4', pedang: 1, layar: 1, ekor: 'sabit' } },
  { id: 'hiuhantu', nama: 'Hiu Hantu', zona: 'laut', kg: [400, 900], harga: 700000, kuat: 10, kelas: 9, isi: 1, jam: 'm', umpan: [2, 3], legenda: 1, tanya: 'Putih pucat di laut paling selatan. Tengah malam, siapa berani?', g: { t: 'hiu', a: '#b9cbd8', b: '#ffffff' } }
];
export const PER_ID = Object.fromEntries(IKAN.map(i => [i.id, i]));
/* tingkat barang. Indeks 0 sudah dipunya dari awal. */
export const BARANG = {
  joran: { nama: 'Joran', info: 'Narik lebih cepat, lempar lebih jauh', isi: ['Biasa', 'Kayu Jati', 'Fiber', 'Karbon', 'Naga Laut'], harga: [0, 45000, 180000, 520000, 1300000] },
  senar: { nama: 'Senar', info: 'Lebih susah putus', isi: ['Benang', 'Nilon', 'Kepang', 'Baja', 'Sutra Naga'], harga: [0, 35000, 140000, 420000, 1100000] },
  ember: { nama: 'Ember', info: 'Muat lebih banyak ikan', isi: ['8 ikan', '14 ikan', '22 ikan', '36 ikan'], harga: [0, 30000, 120000, 350000], muat: [8, 14, 22, 36] },
  perahu: { nama: 'Perahu', info: 'Buka tempat mancing baru', isi: ['Belum punya', 'Sampan', 'Kapal motor'], harga: [0, 150000, 900000] }
};
