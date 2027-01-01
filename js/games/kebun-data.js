/* Isi Kebun Diary: musim, tanaman, barang, alat, resep, toko, dan harga. Tanpa Three.js dan tanpa tampilan.
   Kunci barang: 'padi' hasil panen, 'padi+' kualitas bagus, 'bibit:padi', 'ikan:nila', 'bakar:nila'. */
import { PER_ID as IKAN_ID } from './kebun-ikan.js?v=12';
export const KOLOM = 16, BARIS = 10; /* petak kebun */
export const PANJANG = 14; /* hari per musim */
export const MUSIM = [
  { id: 'hujan', nama: 'Musim hujan', pendek: 'Hujan', hujan: .5, info: 'Sering hujan, jadi jarang nyiram', warna: '#3f8fc4' },
  { id: 'bunga', nama: 'Musim bunga', pendek: 'Bunga', hujan: .2, info: 'Melati mekar, bunga hutan di mana-mana', warna: '#e0708a' },
  { id: 'kemarau', nama: 'Musim kemarau', pendek: 'Kemarau', hujan: .05, info: 'Panas. Siram tiap hari dan jangan sampai haus', warna: '#e08a2c' },
  { id: 'angin', nama: 'Musim angin', pendek: 'Angin', hujan: .22, info: 'Daun mulai kuning. Panen terakhir sebelum hujan', warna: '#a8743a' }
];
/* musim: nomor musim yang cocok. ulang: hari sampai berbuah lagi, 0 berarti sekali panen. kenyang: kalau dimakan mentah */
const T = (id, nama, musim, hari, ulang, bibit, jual, kenyang) => ({ id, nama, musim, hari, ulang, bibit, jual, kenyang });
export const TANAMAN = [
  T('kangkung', 'Kangkung', [0, 1], 3, 2, 1500, 5000, 5), T('bayam', 'Bayam', [0, 1], 4, 0, 2000, 10000, 5), T('terong', 'Terong', [0], 6, 3, 5000, 12000, 6),
  T('padi', 'Padi', [0, 3], 8, 0, 3000, 28000, 0), T('singkong', 'Singkong', [0, 3], 7, 0, 2500, 22000, 8), T('labu', 'Labu', [0, 3], 10, 0, 6000, 52000, 9),
  T('bawang', 'Bawang merah', [1, 3], 4, 0, 2500, 15000, 2), T('tomat', 'Tomat', [1, 2], 5, 3, 5000, 11500, 8), T('kacang', 'Kacang panjang', [1, 3], 6, 2, 5500, 10000, 5),
  T('cabai', 'Cabai', [2], 7, 2, 7000, 15000, 1), T('jagung', 'Jagung', [2], 7, 3, 7000, 18000, 10), T('semangka', 'Semangka', [2], 10, 0, 8000, 64000, 16),
  T('ubi', 'Ubi jalar', [2, 3], 6, 0, 2000, 17000, 10), T('melati', 'Melati', [1], 5, 3, 4000, 11000, 0)
];
export const PER_ID = Object.fromEntries(TANAMAN.map(t => [t.id, t]));
/* jenis: alat, makan, umpan, bahan, hutan, ternak, buru, kuno. makan: [kenyang, minum, nyawa] */
const B = (nama, jenis, jual, info, lain = {}) => ({ nama, jenis, jual, info, ...lain });
export const BARANG = {
  cangkul: B('Cangkul', 'alat', 0, 'Buat nyangkul tanah kebun dan gali di candi'), gembor: B('Gembor', 'alat', 0, 'Buat nyiram. Isi airnya di sumur atau sungai'), arit: B('Arit', 'alat', 0, 'Buat babat rumput dan panen banyak sekaligus'),
  kapak: B('Kapak', 'alat', 0, 'Buat nebang tunggul, kayu, dan pohon'), palu: B('Palu', 'alat', 0, 'Buat mecahin batu. Bijihnya banyak di gua tambang'), joran: B('Joran', 'alat', 0, 'Tahan tombol besar di deket air, terus lepas. Butuh umpan', { harga: 15000 }),
  ketapel: B('Ketapel', 'alat', 0, 'Buat berburu hewan kecil. Pelurunya batu', { harga: 20000, awet: 1 }), busur: B('Busur', 'alat', 0, 'Buat berburu rusa dan babi hutan. Butuh anak panah', { harga: 90000, awet: 1 }),
  panah: B('Anak panah', 'umpan', 0, 'Peluru busur', { harga: 1500, isi: 10 }), perangkap: B('Perangkap', 'alat', 0, 'Pasang di hutan, cek lagi besok pagi', { harga: 12000 }), sikat: B('Sikat ternak', 'alat', 0, 'Pegang ini pas ngelus ternak, sayangnya naik lebih cepat', { harga: 18000 }), emberperah: B('Ember perah', 'alat', 0, 'Simpan di tas kalau mau merah sapi', { harga: 25000 }),
  cacing: B('Umpan cacing', 'umpan', 0, 'Umpan paling umum', { harga: 500, isi: 5, u: 0 }), udang: B('Umpan udang', 'umpan', 0, 'Disukai ikan laut dan ikan danau', { harga: 1500, isi: 5, u: 1 }), kilau: B('Umpan kilau', 'umpan', 0, 'Berkilau. Narik ikan langka', { harga: 6000, isi: 3, u: 3 }),
  pupuk: B('Pupuk', 'bahan', 0, 'Pegang, terus taburin ke tanah yang udah dicangkul. Hasilnya jadi bagus', { harga: 1500, isi: 5 }), pakan: B('Pakan ternak', 'bahan', 0, 'Makanan ayam dan sapi. Rumput juga bisa', { harga: 2000, isi: 5 }), rumput: B('Rumput', 'bahan', 0, 'Makanan ayam dan sapi'),
  kayu: B('Kayu', 'bahan', 500, 'Buat bangunan, dan buat bahan bakar masak', { harga: 1500, isi: 10 }), batu: B('Batu', 'bahan', 200, 'Buat alat, bangunan, dan peluru ketapel'), bijihtembaga: B('Bijih tembaga', 'bahan', 2500, 'Dari gua tambang. Buat naikin alat ke tingkat tembaga'), bijihemas: B('Bijih emas', 'bahan', 7000, 'Dari dasar gua tambang. Buat naikin alat ke tingkat emas'),
  jamur: B('Jamur', 'hutan', 3000, 'Hasil hutan', { makan: [6, 0, 0] }), pisang: B('Pisang', 'hutan', 1000, 'Manis dan bikin kenyang', { makan: [14, 3, 2] }), mangga: B('Mangga', 'hutan', 2500, 'Manis dan segar', { makan: [12, 8, 2] }), kelapa: B('Kelapa', 'hutan', 1500, 'Airnya ngilangin haus', { makan: [6, 26, 2] }), rebung: B('Rebung', 'hutan', 4000, 'Tunas bambu muda, enak ditumis'), madu: B('Madu', 'hutan', 8000, 'Manis dan nyehatin', { makan: [10, 5, 15] }), jahe: B('Jahe', 'hutan', 3500, 'Bahan jamu'), daunobat: B('Daun obat', 'hutan', 4000, 'Bahan racikan Nyai Rampi', { makan: [0, 0, 8] }),
  telur: B('Telur', 'ternak', 8000, 'Dari ayammu'), susu: B('Susu', 'ternak', 28000, 'Dari sapimu', { makan: [10, 25, 4] }),
  daging: B('Daging', 'buru', 7000, 'Hasil buruan. Enak dibikin sate'), kulitrusa: B('Kulit rusa', 'buru', 14000, 'Bahan jahitan yang bagus'), tanduk: B('Tanduk rusa', 'buru', 18000, 'Buat pajangan'), kulitular: B('Kulit ular', 'buru', 10000, 'Licin dan mengkilap'), taring: B('Taring babi', 'buru', 11000, 'Tajam'), bulu: B('Bulu ayam hutan', 'buru', 3000, 'Warna-warni'), bulukelinci: B('Bulu kelinci', 'buru', 3500, 'Lembut banget'),
  buket: B('Buket bunga', 'cinta', 0, 'Kasih ke orang yang kamu suka. Hatinya harus 4 dulu', { harga: 30000 }), cincin: B('Cincin emas', 'cinta', 0, 'Kasih ke pacarmu kalau udah yakin'),
  arca: B('Arca kecil', 'kuno', 18000, 'Peninggalan candi. Pak Surya nyariin ini'), koin: B('Koin kuno', 'kuno', 8000, 'Peninggalan candi. Pak Surya nyariin ini'), guci: B('Guci', 'kuno', 15000, 'Peninggalan candi. Pak Surya nyariin ini'), keris: B('Keris', 'kuno', 35000, 'Peninggalan candi. Pak Surya nyariin ini'), topeng: B('Topeng', 'kuno', 25000, 'Peninggalan candi. Pak Surya nyariin ini'), prasasti: B('Prasasti', 'kuno', 50000, 'Peninggalan candi. Pak Surya nyariin ini'),
  nasi: B('Nasi bungkus', 'makan', 0, 'Nasi, telur, dan sambal', { harga: 12000, makan: [40, 0, 5] }), esteh: B('Es teh', 'makan', 0, 'Dingin dan manis', { harga: 5000, makan: [2, 38, 0] }), air: B('Air botol', 'makan', 0, 'Air putih', { harga: 3000, makan: [0, 30, 0] }), sate: B('Sate', 'makan', 12000, 'Gurih, bikin kenyang lama', { harga: 28000, makan: [60, 0, 12] }), sayur: B('Sayur asem', 'makan', 11000, 'Segar, kenyang sekalian minum', { harga: 15000, makan: [32, 22, 8] }), jamu: B('Jamu', 'makan', 0, 'Pahit, tapi badan jadi enak', { harga: 14000, makan: [0, 18, 35] }), obat: B('Obat', 'makan', 0, 'Nyembuhin luka', { harga: 25000, makan: [0, 0, 70] }),
  tumis: B('Tumis sayur', 'makan', 15000, 'Masakan rumahan', { makan: [34, 0, 8] }), nasgor: B('Nasi goreng', 'makan', 46000, 'Masakan sendiri selalu lebih enak', { makan: [70, 0, 12] }), pepes: B('Pepes ikan', 'makan', 20000, 'Wangi daun pisang', { makan: [58, 0, 20] }), sup: B('Sup ikan', 'makan', 16000, 'Hangat, kenyang sekalian minum', { makan: [45, 25, 18] }), gorengan: B('Gorengan', 'makan', 9000, 'Renyah', { harga: 16000, makan: [28, 0, 2] }), kopi: B('Kopi', 'makan', 0, 'Racikan kedai. Bikin melek', { harga: 9000, makan: [4, 24, 5] }), gosong: B('Masakan gosong', 'makan', 0, 'Pahit. Yah, masih bisa dimakan sih', { makan: [10, 0, 0], ikon: 'sate' })
};
export const bagus = k => k.endsWith('+'), dasar = k => k.replace('+', ''), jenisKunci = k => k.includes(':') ? k.split(':')[0] : '', isiKunci = k => k.split(':')[1];
const ikanMakan = i => [Math.round(26 + 7 * Math.min(6, i.kelas)), 0, 4 + i.kelas];
/* semua yang perlu diketahui dari satu kunci barang */
const TAHU = new Map();
export function barang(k) {
  let b = TAHU.get(k); if (b) return b; const j = jenisKunci(k), id = isiKunci(k), d = dasar(k);
  if (j === 'bibit') { const t = PER_ID[id]; b = { nama: `Bibit ${t.nama.toLowerCase()}`, jenis: 'bibit', jual: 0, info: `Panen ${t.hari} hari. Cocok ${t.musim.map(m => MUSIM[m].pendek.toLowerCase()).join(' dan ')}`, ikon: k }; }
  else if (j === 'ikan') { const i = IKAN_ID[id]; b = { nama: i.nama, jenis: 'ikan', jual: i.harga, info: 'Enaknya dimasak di rumah. Kalau dijual cuma laku dikit', ikon: k, kecil: i.kelas === 1 }; }
  else if (j === 'bakar') { const i = IKAN_ID[id]; b = { nama: `${i.nama} bakar`, jenis: 'makan', jual: Math.round(i.harga * 1.2 / 100) * 100, info: 'Dibakar sendiri', ikon: 'ikan:' + id, saring: 'matang', makan: ikanMakan(i) }; }
  else if (PER_ID[d]) { const t = PER_ID[d]; b = { nama: t.nama + (bagus(k) ? ' bagus' : ''), jenis: 'panen', jual: Math.round(t.jual * (bagus(k) ? 1.5 : 1) / 100) * 100, info: 'Hasil kebunmu', ikon: d, makan: t.kenyang ? [t.kenyang, d === 'semangka' ? 20 : 2, 1] : null }; }
  else if (BARANG[d]) { const o = BARANG[d]; b = { ...o, nama: o.nama + (bagus(k) ? ' bagus' : ''), jual: Math.round(o.jual * (bagus(k) ? 1.5 : 1) / 100) * 100, ikon: o.ikon || d, saring: d === 'gosong' ? 'gosong' : '' }; } else return null;
  TAHU.set(k, b); return b;
}
export const nama = k => barang(k).nama, harga = k => barang(k).jual, tumpuk = k => barang(k).jenis === 'alat' && k !== 'perangkap' ? 1 : 99;
/* bisa ditaruh di peti jualan (ikan, buruan, dan barang kuno ada pembelinya sendiri) */
export const bisaPeti = k => harga(k) > 0 && !['ikan', 'buru', 'kuno'].includes(barang(k).jenis);

/* alat: info tiap tingkat, naik: [uang, bahan] buat ke tingkat itu */
const N1 = (u, b = 8) => [u, { batu: b, bijihtembaga: 3 }], N2 = (u, b = 20) => [u, { batu: b, bijihemas: 3 }];
export const TINGKAT = ['biasa', 'tembaga', 'emas'];
export const ALAT = {
  cangkul: { info: ['Satu petak', 'Tiga petak ke depan', 'Sembilan petak'], naik: [null, N1(60000), N2(240000)] },
  gembor: { info: ['Satu petak, muat 20', 'Tiga petak ke depan, muat 45', 'Sembilan petak, muat 100'], muat: [20, 45, 100], naik: [null, N1(60000), N2(240000)] },
  arit: { info: ['Satu petak', 'Tiga petak ke depan', 'Sembilan petak'], naik: [null, N1(50000), N2(200000)] },
  kapak: { info: ['Tiga kali tebas', 'Dua kali tebas', 'Sekali tebas'], naik: [null, N1(45000), N2(180000)] },
  palu: { info: ['Tiga kali pukul', 'Dua kali pukul', 'Sekali pukul'], naik: [null, N1(45000), N2(180000)] },
  joran: { info: ['Buat ikan kecil', 'Lebih kuat dan lebih jauh', 'Buat ikan legenda'], naik: [null, [80000, { kayu: 10, bijihtembaga: 2 }], [260000, { kayu: 20, bijihemas: 2 }]] }
};
export const TAS = [10, 15, 20, 30], TAS_HARGA = [null, [40000], [130000, { bulukelinci: 3 }], [320000, { kulitrusa: 3 }]];
export const HOT = 10;
export const BANGUN = {
  ayam: { nama: 'Kandang ayam', info: 'Muat empat ayam. Tiap ayam kasih telur tiap pagi', harga: [90000, { kayu: 20, batu: 10 }], ikon: 'telur' },
  sapi: { nama: 'Kandang sapi', info: 'Muat dua sapi. Susunya mahal', harga: [350000, { kayu: 45, batu: 30 }], ikon: 'susu' },
  rumah: { nama: 'Renovasi rumah Nenek', info: 'Atap baru, cat baru. Nyawa maksimalmu jadi 130', harga: [450000, { kayu: 60, batu: 40 }], ikon: 'kayu' }
};
export const HEWAN = { ayam: { nama: 'Ayam', harga: 40000, maks: 4, hasil: 'telur', panggil: ['Pipit', 'Kuning', 'Jago', 'Mochi'] }, sapi: { nama: 'Sapi', harga: 220000, maks: 2, hasil: 'susu', panggil: ['Melati', 'Bonar'] } };

/* resep: bahan [kunci, jumlah]. 'ikan' ikan apa saja, 'sayuran' daun atau buah kebun. Tiap masak habis satu kayu */
export const RESEP = [
  { id: 'bakar', nama: 'Ikan bakar', bahan: [['ikan', 1]], info: 'Tinggal dibakar' },
  { id: 'gorengan', nama: 'Gorengan', bahan: [['umbi', 2]], info: 'Dari singkong, ubi, atau pisang' },
  { id: 'tumis', nama: 'Tumis sayur', bahan: [['sayuran', 2]], info: 'Dari sayur, jamur, atau rebung' },
  { id: 'sup', nama: 'Sup ikan', bahan: [['ikan', 1], ['tomat', 1]], info: 'Kenyang sekalian minum' },
  { id: 'pepes', nama: 'Pepes ikan', bahan: [['ikan', 1], ['bawang', 1]], info: 'Bikin badan pulih' },
  { id: 'sayur', nama: 'Sayur asem', bahan: [['kacang', 1], ['jagung', 1]], info: 'Segar' },
  { id: 'sate', nama: 'Sate', bahan: [['daging', 1]], info: 'Dari hasil buruan' },
  { id: 'nasgor', nama: 'Nasi goreng', bahan: [['padi', 1], ['telur', 1]], info: 'Paling bikin kenyang' }
];
export const GOLONGAN = { ikan: k => k.startsWith('ikan:'), umbi: k => ['singkong', 'ubi', 'pisang'].includes(dasar(k)), sayuran: k => ['kangkung', 'bayam', 'terong', 'kacang', 'jamur', 'rebung', 'labu'].includes(dasar(k)) };
export const namaBahan = b => ({ ikan: 'ikan apa aja', umbi: 'singkong, ubi, atau pisang', sayuran: 'sayur apa aja' })[b] || nama(b).toLowerCase();

/* hasil hutan per musim, dan hewan buruan */
export const LIAR = [['jamur', 'rebung', 'pisang', 'daunobat'], ['madu', 'daunobat', 'jamur', 'mangga'], ['mangga', 'pisang', 'kelapa', 'jahe'], ['jahe', 'kelapa', 'jamur', 'madu']];
export const BURU = {
  kelinci: { nama: 'Kelinci', nyawa: 1, lari: 5.2, dengar: 4.6, dapat: [['daging', 1, 1], ['bulukelinci', 1, .75]], tinggi: .35 }, ayamhutan: { nama: 'Ayam hutan', nyawa: 1, lari: 4.8, dengar: 4.2, dapat: [['bulu', 1, 1], ['daging', 1, .7]], tinggi: .4 },
  musang: { nama: 'Musang', nyawa: 1, lari: 5.4, dengar: 4.4, dapat: [['mangga', 2, 1], ['madu', 1, .35]], tinggi: .35 }, rusa: { nama: 'Rusa', nyawa: 3, lari: 5.8, dengar: 6, dapat: [['daging', 2, 1], ['kulitrusa', 1, .8], ['tanduk', 1, .4]], tinggi: 1 },
  ular: { nama: 'Ular', nyawa: 2, lari: 1.7, dengar: 2.6, galak: 9, dapat: [['kulitular', 1, 1]], tinggi: .15 }, babi: { nama: 'Babi hutan', nyawa: 4, lari: 4.7, dengar: 5, galak: 18, dapat: [['daging', 3, 1], ['taring', 1, .7]], tinggi: .6 }
};
/* gua tambang: isi tiap lantai [batu, tembaga, emas], makin dalam makin bagus */
export const GUA = [[7, 2, 0], [6, 4, 0], [5, 5, 0], [5, 5, 1], [4, 5, 3], [3, 4, 5]];
/* pohon yang berbuah: [barang, jumlah sekali petik, hari sampai berbuah lagi] */
export const BUAH = { pisang: ['pisang', 3, 4], kelapa: ['kelapa', 2, 4], pohon: ['kayu', 3, 3] };
export const KUNO = [['koin', 30], ['guci', 18], ['arca', 16], ['topeng', 11], ['keris', 7], ['prasasti', 4]];

/* toko: jual = yang dijual ke pemain, beli = jenis barang yang dibeli dari pemain */
export const TOKO = {
  toko: { nama: 'Toko bibit', jaga: 'tini', buka: [7, 18], tab: ['bibit'], barang: ['pupuk', 'buket'] },
  pancing: { nama: 'Toko pancing', jaga: 'jono', buka: [6, 19], tab: ['barang', 'alat'], barang: ['cacing', 'udang', 'kilau', 'joran'], alat: ['joran'] },
  ikan: { nama: 'Jual ikan', jaga: 'marni', buka: [6, 19], tab: ['jual'], beli: ['ikan'] },
  warung: { nama: 'Warung makan', jaga: 'yati', buka: [6, 21], tab: ['barang', 'jual'], barang: ['nasi', 'sayur', 'sate', 'esteh', 'air'], beli: ['makan'] },
  bengkel: { nama: 'Bengkel besi', jaga: 'marto', buka: [7, 18], tab: ['alat', 'bangun', 'cincin'], alat: ['cangkul', 'gembor', 'arit', 'kapak', 'palu'] },
  buru: { nama: 'Toko berburu', jaga: 'togar', buka: [7, 19], tab: ['barang', 'jual', 'servis'], barang: ['ketapel', 'busur', 'panah', 'perangkap'], beli: ['buru'] },
  klinik: { nama: 'Klinik', jaga: 'rina', bantu: 'wati', buka: [7, 20], tab: ['barang', 'obati'], barang: ['obat'] },
  dimas: { nama: 'Peternakan', jaga: 'dimas', bantu: 'joko', buka: [7, 18], tab: ['ternak', 'barang'], barang: ['pakan', 'sikat', 'emberperah'] },
  kedai: { nama: 'Kedai kopi', jaga: 'nadia', bantu: 'mira', buka: [7, 21], tab: ['barang'], barang: ['kopi', 'esteh', 'gorengan', 'nasi'] },
  nelayan: { nama: 'Lapak nelayan', jaga: 'raka', bantu: 'darto', buka: [8, 18], tab: ['segar'], segar: ['kembung', 'bandeng', 'cumi', 'kepiting'] },
  kayu: { nama: 'Bengkel kayu', jaga: 'galih', bantu: 'yoga', buka: [8, 17], tab: ['perabot', 'cat', 'barang', 'jual'], barang: ['kayu'], beli: ['bahan'] },
  lilis: { nama: 'Jahitan Teh Lilis', jaga: 'lilis', buka: [8, 19], tab: ['tas'] },
  rampi: { nama: 'Ramuan Nyai Rampi', jaga: 'rampi', buka: [7, 20], tab: ['barang', 'jual'], barang: ['jamu', 'obat', 'pupuk'], beli: ['hutan'] },
  surya: { nama: 'Koleksi Pak Surya', jaga: 'surya', buka: [8, 20], tab: ['kuno'], beli: ['kuno'] },
  jamu: { nama: 'Jamu Mbok Inah', jaga: 'inah', buka: [6, 20], tab: ['barang'], barang: ['jamu', 'air'] },
  malam: { nama: 'Jajanan pasar malam', jaga: 'inah', buka: [17, 24], tab: ['barang'], barang: ['sate', 'gorengan', 'nasi', 'esteh', 'kopi'] }
};
export const rp = n => 'Rp' + Math.round(n).toLocaleString('id-ID');
/* cincin dari Pak Marto */
export const CINCIN = [150000, { bijihemas: 3 }];
