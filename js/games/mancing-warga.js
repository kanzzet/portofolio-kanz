/* Isi cerita Mancing Nusantara: warga Pulau Bakumpai, obrolan, tugas, dan makanan.
   {n} diganti nama pemain. o: resep tokoh (mancing-orang.js). kenal: obrolan pertama. */
export const WARGA = [
  { id: 'sri', nama: 'Bu Sri', o: { gaya: 'ibu', baju: '#4fa58c', celana: '#3a6f8a', celemek: '#fff3df', topi: 'bandana' }, x: 9.5, z: 12.05, a: 0, y: .98, warung: 1,
    kenal: ['Kamu {n}, ya? Panggil aja Bu Sri. Ikanmu Ibu beli semua, tinggal bawa ke sini.', 'Di sini juga ada umpan, makanan, minuman, sama korek buat bakar ikan.', 'Bukanya jam enam pagi sampai sembilan malam, ya.'] },
  { id: 'darmo', nama: 'Kakek Darmo', o: { gaya: 'kakek', rambut: '#e8e8ea', janggut: '#f4f4f4', baju: '#8a6db0', celana: '#5a5f73', topi: 'peci' }, x: .1, z: 38.1, a: 0, y: .72, pose: 'duduk', joran: ['#a8744a', '#3f7fb5'],
    kenal: ['Hmm? Oh, cucunya almarhum. Dulu dia duduk persis di sebelah sini.', 'Namanya Kakek Darmo. Kalau mau tau soal ikan penunggu, tanya aja ke sini.'] },
  { id: 'ayu', nama: 'Mbak Ayu', o: { gaya: 'cewek', baju: '#ffd54a', celana: '#e0588a', rambut: '#5a3626', topi: 'pita', besar: .92 }, x: 5, z: 19.5, a: .4,
    kenal: ['Eh, kamu {n}, ya? Cucunya kakek yang rumahnya atap biru itu!', 'Aku Ayu. Selamat datang di Pulau Bakumpai!', 'Sapa warga yang lain juga, ya. Mereka udah nungguin kamu dari pagi.'] },
  { id: 'wati', nama: 'Bu Wati', o: { gaya: 'ibu', topi: 'hijab', kerudung: '#e58aa0', baju: '#7a5aa8', celana: '#5a4488' }, x: -6.8, z: 16.2, a: .5,
    kenal: ['Walah, ini {n}? Mirip banget sama kakekmu.', 'Pasti capek abis naik kapal. Nih, ada nasi bungkus sama air buat kamu.', 'Jangan lupa makan sama minum. Kalau kelaparan atau kehausan, badanmu lemes.', 'Air gratis ada di sumur deket rumahmu.'] },
  { id: 'rt', nama: 'Pak RT', o: { baju: '#b5733a', baju2: '#f2c53d', celana: '#3a3f4a', rambut: '#4a4648', kumis: '#4a4648', topi: 'peci', kacamata: 1 }, x: .8, z: 5.2, a: .4,
    kenal: ['Selamat datang, {n}. Saya Pak RT di sini.', 'Kakekmu orang baik. Rumahnya selalu saya rawat. Ini kuncinya.', 'Itu, yang atapnya biru. Kalau ngantuk, langsung tidur di sana aja.', 'Jangan begadang terus. Kakekmu dulu pernah pingsan di dermaga.'] },
  { id: 'burhan', nama: 'Pak Burhan', o: { baju: '#3f8f6a', celana: '#c9a066', rambut: '#3a3236', kumis: '#3a3236', topi: 'pet', kulit: '#d99e6c', besar: 1.06 }, x: .7, z: 20.8, a: .7,
    dulu: 'Kenalan dulu sama warga yang lain, ya. Nanti balik lagi ke Bapak.',
    kenal: ['Nah, ini dia cucunya sahabat Bapak. Saya Burhan.', 'Dulu tiap sore Bapak mancing bareng kakekmu. Ini, pakai aja joran Bapak.', 'Caranya gampang. Hadap ke air, tahan Lempar, terus lepas di deket bayangan ikan.', 'Pelampungnya tenggelam? Langsung Sentak! Habis itu tahan Tarik, tapi lepas dulu kalau garisnya merah.', 'Umpan dibeli di warung Bu Sri, yang tendanya hijau putih. Ikanmu juga dijual di situ.', 'Kalau cacing mah gratis. Sana, coba di ujung dermaga!'] },
  { id: 'joko', nama: 'Joko', o: { baju: '#4f8fd0', celana: '#d9a24a', rambut: '#2b2430', besar: .86 }, x: -10.8, z: -10.9, a: -1.2,
    kenal: ['Kamu orang baru itu, ya? Aku Joko.', 'Sungai ini tempat rahasiaku. Jangan bilang siapa-siapa.'] },
  { id: 'tani', nama: 'Pak Tani', o: { gaya: 'kakek', baju: '#e8c95a', celana: '#6a7a4a', rambut: '#4a4040', topi: 'caping' }, x: 21.6, z: -12, a: 0,
    kenal: ['Oh, {n}! Beras di nasi bungkus Bu Sri itu dari sawah ini, lho.', 'Hidup di sini mah pelan-pelan aja. Nggak ada yang ngejar.'] },
  { id: 'ijah', nama: 'Nek Ijah', o: { gaya: 'ibu', topi: 'hijab', kerudung: '#e2a93b', baju: '#4a8f94', celana: '#2f6a72', kacamata: 1, besar: .9 }, x: 13.4, z: 13.8, a: -.3,
    kenal: ['Sini, Nak, Nenek lihat dulu mukanya. Oh, {n}, cucunya almarhum.', 'Dulu kakekmu suka bagi-bagi ikan bakar. Wanginya sampai ke sini.'] },
  { id: 'ucup', nama: 'Ucup', o: { baju: '#ff8a3c', celana: '#3f7fb5', rambut: '#2b2430', besar: .7 }, x: 11.6, z: 20.6, a: -.5,
    kenal: ['Om! Eh, Kak! Dari kota, ya? Di kota ada ikannya nggak?', 'Aku Ucup. Nanti kalau udah gede aku mau jadi nelayan!'] }
];
/* warga yang wajib disapa sebelum ketemu Pak Burhan */
export const WAJIB = ['ayu', 'wati', 'rt'];

/* tugas warga, dibuka bertahap sesuai urutan. perahu: baru muncul kalau sudah punya */
export const TUGAS = [
  { id: 'ijah1', siapa: 'ijah', bakar: 2, teks: 'Ikan bakar buat Nek Ijah', hadiah: { uang: 25000 }, minta: ['Nenek kangen ikan bakar kayak buatan kakekmu.', 'Bawain dua ikan bakar, ya. Bakarnya di depan rumahmu aja.'], belum: 'Ikan bakarnya dua ya, Nak. Jangan gosong.', beres: ['Hmm, wanginya. Persis buatan kakekmu.', 'Makasih, Nak. Ini buat kamu.'] },
  { id: 'ucup1', siapa: 'ucup', ikan: 'kembung', n: 3, teks: 'Kembung buat Ucup', hadiah: { umpan: [3, 3] }, minta: ['Kak, aku mau belajar jualan ikan. Modalnya tiga Kembung!', 'Nanti aku tuker sama umpan kilau punyaku.'], belum: 'Tiga Kembung, Kak! Di dermaga banyak.', beres: ['Yes! Ucup Fish Market resmi buka!', 'Nih umpan kilaunya, sesuai janji.'] },
  { id: 'joko1', siapa: 'joko', ikan: 'gabus', n: 1, teks: 'Gabus buat Joko', hadiah: { umpan: [2, 6] }, minta: ['Aku udah seminggu ngincer Gabus, nggak dapet-dapet.', 'Kalau kamu bisa dapet satu, umpan ikan kecilku buat kamu.'], belum: 'Gabus itu di sungai. Umpannya ikan kecil.', beres: ['Gila, beneran dapet! Ajarin dong.', 'Nih, umpannya. Kamu lebih butuh.'] },
  { id: 'wati1', siapa: 'wati', ikan: 'nila', n: 2, teks: 'Nila buat Bu Wati', hadiah: { makan: ['nasi', 3] }, minta: ['Ibu mau masak buat arisan, tapi Nilanya kurang.', 'Tolong cariin dua, ya. Adanya di sungai sama danau.'], belum: 'Nilanya dua ya, {n}. Di sungai.', beres: ['Pas banget! Makasih, ya.', 'Ini nasi bungkus buat bekalmu.'] },
  { id: 'rt1', siapa: 'rt', jenis: 8, teks: 'Data ikan buat Pak RT', hadiah: { uang: 80000 }, minta: ['Kelurahan minta data ikan di pulau ini.', 'Tolong catat delapan jenis ikan di bukumu, nanti saya kasih honor.'], belum: 'Baru sebagian ya catatannya? Delapan jenis, {n}.', beres: ['Lengkap! Tulisanmu rapi, kelihatan bekas orang kantoran.', 'Ini honornya.'] },
  { id: 'tani1', siapa: 'tani', ikan: 'lele', n: 2, teks: 'Lele buat Pak Tani', hadiah: { uang: 40000, makan: ['kelapa', 2] }, minta: ['Saya mau miara lele di petak sawah yang kosong.', 'Cariin dua ekor buat bibit. Munculnya sore sampai malam.'], belum: 'Lele keluarnya sore sampai malam. Dua ekor, ya.', beres: ['Wah, sehat-sehat. Bakal beranak banyak ini.', 'Ini hasil panen, sama kelapa muda.'] },
  { id: 'burhan1', siapa: 'burhan', total: 30, teks: 'Dapat 30 ikan', hadiah: { uang: 100000 }, minta: ['Joran Bapak awet, kan? Coba tunjukin kemampuanmu.', 'Kalau udah dapat 30 ikan, balik ke sini.'], belum: 'Terus latihan. Bapak tungguin sampai 30.', beres: ['Tiga puluh! Kakekmu pasti bangga.', 'Ini tabungan Bapak buat ganti jorannya yang lebih bagus.'] },
  { id: 'ayu1', siapa: 'ayu', ikan: 'badut', n: 2, perahu: 1, teks: 'Ikan Badut buat Mbak Ayu', hadiah: { uang: 90000 }, minta: ['Kamu udah punya sampan? Aku mau minta tolong!', 'Aku lagi gambar Ikan Badut. Bawain dua dari karang, ya.'], belum: 'Ikan Badut adanya di karang, sebelah timur.', beres: ['Lucu banget! Gambarku bakal bagus.', 'Ini hasil jualan gambarku, buat kamu.'] },
  { id: 'darmo1', siapa: 'darmo', legenda: 1, teks: 'Cari ikan penunggu', hadiah: { uang: 150000 }, minta: ['Kakekmu punya satu mimpi yang belum kesampaian. Ketemu ikan penunggu.', 'Coba kamu yang lanjutin. Tanya ke sini kalau butuh petunjuk.'], belum: 'Penunggu cuma muncul kalau waktunya pas.', beres: ['Jadi beneran ada. Kakekmu nggak bohong.', 'Ini titipan dia, buat siapa pun yang berhasil.'] }
];

/* obrolan santai kalau lagi nggak ada tugas */
export const OBROL = {
  joko: ['Kalau senarnya merah, lepas dulu tariknya!', 'Ikannya lari ke kanan? Geser ke kiri. Cepet capek dia.', 'Jangan lari deket air, ikannya kabur.', 'Gabus suka makan Wader. Coba umpan ikan kecil.'],
  tani: ['Kalau dipancing terus, ikannya habis. Kasih waktu sehari dua hari.', 'Kalau hujan, Lele pada keluar.', 'Camar muter di laut itu tandanya ada gerombolan.'],
  wati: ['Udah makan belum? Jangan mancing pas perut kosong.', 'Ikan bakar lebih ngenyangin daripada gorengan, lho.', 'Mau ke laut jauh? Bawa minum yang banyak.', 'Kopi cuma nahan ngantuk sebentar. Obatnya ya tidur.'],
  rt: ['Papan pesanan di sebelah warung itu bayarannya lebih gede.', 'Betah di sini, {n}?', 'Kalau malam, dermaga paling enak buat duduk-duduk.'],
  burhan: ['Joran bagus bikin tarikan lebih cepet. Senar bagus bikin nggak gampang putus.', 'Bakar ikan itu jangan ditinggal. Angkat pas kuning kecoklatan.', 'Kakekmu dulu paling jago mancing Kerapu.'],
  ijah: ['Minum dulu, Nak. Panas-panasan terus.', 'Kucing itu dulu sering nemenin kakekmu juga.', 'Hidup tenang itu mahal. Kamu udah punya sekarang.'],
  ucup: ['Kak, Moka boleh aku pinjem nggak?', 'Tadi aku lihat bayangan gede banget di laut!', 'Kak {n}, di kota beneran nggak ada kunang-kunang?']
};

export const gbr = isi => `<svg viewBox="0 0 80 50" aria-hidden="true">${isi}</svg>`, gelas = (w, atas = '') => gbr(`<path d="M29 9h22l-3 35H32z" fill="#dff1f5"/><path d="M30 17h20l-2.400 27H32.400z" fill="${w}"/>${atas}<path d="M29 9h22l-3 35H32z" fill="none" stroke="#3b2f2a" stroke-width="2.500" stroke-linejoin="round"/>`);
export const MAKANAN = {
  gorengan: { nama: 'Gorengan', harga: 2000, lapar: 18, haus: 0, g: gbr('<ellipse cx="40" cy="38" rx="27" ry="6" fill="#e6dcc8"/><g stroke="#3b2f2a" stroke-width="2.500" stroke-linejoin="round"><path d="M17 34q3-14 17-13 10 2 9 13z" fill="#e0a040"/><path d="M37 34q1-15 15-14 12 2 11 14z" fill="#f0b858"/><path d="M27 25q5-14 17-11 9 4 6 13-11 5-23-2z" fill="#eaac4a"/></g>') },
  nasi: { nama: 'Nasi bungkus', harga: 6000, lapar: 50, haus: 0, g: gbr('<path d="M12 40 40 6l28 34q-28 9-56 0z" fill="#b98350" stroke="#3b2f2a" stroke-width="2.500" stroke-linejoin="round"/><path d="M40 6 30 42M40 6l12 36" stroke="#8a5a36" stroke-width="2.500"/><path d="M19 32q21 7 42 0" fill="none" stroke="#e0563b" stroke-width="3"/>') },
  soto: { nama: 'Soto ayam', harga: 10000, lapar: 75, haus: 15, g: gbr('<ellipse cx="40" cy="21" rx="28" ry="8" fill="#f2c53d"/><path d="M12 21q2 23 28 23t28-23q-8 8-28 8t-28-8z" fill="#fffaf0"/><circle cx="33" cy="20" r="4.500" fill="#fff"/><circle cx="33" cy="20" r="2" fill="#ff9a3c"/><path d="M43 18l9 3M46 23l7-4" stroke="#4f9a4a" stroke-width="3" stroke-linecap="round"/><path d="M12 21q2 23 28 23t28-23q-3-8-28-8t-28 8z" fill="none" stroke="#3b2f2a" stroke-width="2.500"/>') },
  air: { nama: 'Air botol', harga: 2000, lapar: 0, haus: 35, g: gbr('<path d="M36 4h8v6l5 6v26q0 4-4 4H35q-4 0-4-4V16l5-6z" fill="#a9dcf0" stroke="#3b2f2a" stroke-width="2.500" stroke-linejoin="round"/><path d="M36 4h8v5h-8z" fill="#3f7fb5"/><path d="M31 22h18v11H31z" fill="#3f8fc4"/>') },
  esteh: { nama: 'Es teh', harga: 3500, lapar: 0, haus: 55, g: gelas('#c9702c', '<path d="M34 20h7v7h-7zM41 28h6v6h-6z" fill="#ffffff90"/><path d="M42 18 49 2" stroke="#e0563b" stroke-width="3"/>') },
  kopi: { nama: 'Kopi hitam', harga: 4000, lapar: 0, haus: 8, segar: 24, g: gbr('<ellipse cx="38" cy="42" rx="25" ry="5" fill="#fffaf0" stroke="#3b2f2a" stroke-width="2.500"/><path d="M54 22q12-1 11 7t-14 7" fill="none" stroke="#3b2f2a" stroke-width="6"/><path d="M54 22q12-1 11 7t-14 7" fill="none" stroke="#e0563b" stroke-width="2.500"/><path d="M20 17h36q0 24-18 24T20 17z" fill="#e0563b" stroke="#3b2f2a" stroke-width="2.500" stroke-linejoin="round"/><ellipse cx="38" cy="17" rx="18" ry="4.500" fill="#4a2c1c" stroke="#3b2f2a" stroke-width="2.500"/><path d="M32 10q-3-3 0-7M42 10q-3-3 0-7" fill="none" stroke="#b9ad98" stroke-width="2.500" stroke-linecap="round"/>') },
  kelapa: { nama: 'Es kelapa', harga: 6000, lapar: 12, haus: 70, g: gbr('<path d="M16 20q0 26 24 26t24-26z" fill="#5fa85a" stroke="#3b2f2a" stroke-width="2.500"/><ellipse cx="40" cy="20" rx="24" ry="7" fill="#fffaf0" stroke="#3b2f2a" stroke-width="2.500"/><ellipse cx="40" cy="20.500" rx="14" ry="3.500" fill="#cfe9ee"/><path d="M44 20 54 3" stroke="#e0563b" stroke-width="3"/>') }
};
export const KOREK = { harga: 5000, isi: 10, g: gbr('<path d="M16 16h40v24H16z" fill="#e0563b" stroke="#3b2f2a" stroke-width="2.500" stroke-linejoin="round"/><path d="M16 33h40v7H16z" fill="#5a3a28"/><circle cx="36" cy="24" r="6" fill="#ffd54a"/><path d="M60 40 69 13" stroke="#e6c077" stroke-width="3.500"/><circle cx="69.500" cy="11.500" r="4" fill="#3b2f2a"/>') };
