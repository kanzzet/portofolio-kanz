# 🌐 Personal Portfolio - Muhammad Furqon

Website portofolio pribadi yang interaktif, elegan, dan responsif. Dibangun menggunakan HTML5, Tailwind CSS, dan Vanilla JavaScript dengan gaya visual glassmorphic modern serta simulasi notifikasi pesan interaktif.

PREVIEW: [portofolio-kanz.netlify.app](https://portofolio-kanz.netlify.app)

---

## ✨ Fitur Utama

- **Fokus HP**: layar penuh (`100dvh`), navigasi di bawah, aman untuk HP berponi, dan tombol Back berpindah tab.
- **Lima tab**: Home, About, Waifu, Game, dan Contact.
- **Pilih game**: tab Game berisi beberapa game.
  - **Drift Touge**: balap drift 3D (Three.js) layar penuh dan landscape. Tahan Drift sambil belok, kumpulkan kombo, isi nitro, dan lewati torii untuk tambah waktu. Keyboard: panah, spasi (drift), Shift (nitro), P (jeda).
  - **Oren vs Geng Kampung**: berantem 1 lawan 1 (Three.js) layar penuh dan landscape. Lima lawan dengan gaya berbeda, kombo cakar, tangkisan sempurna, jurus, dan Whiskas yang kadang jatuh dan jadi rebutan untuk mengisi darah. Tiap menang dapat point untuk membeli outfit dan jurus Oren. Outfit eksklusif Pendekar Kawah bisa berubah jadi Macan Kawah saat darah tinggal setengah. Semua outfit dan jurus juga bisa dibuka lewat kode dari pemilik website (yang disimpan di repo cuma hash SHA-256-nya, `CODE` di `oren.js`). Keyboard: panah, J (cakar), K (tendang), L (tangkis), spasi (jurus), P (jeda).
  - **Kebun Diary**: game berkebun di Desa Bakumpai (Three.js, kamera sama dengan Mancing Nusantara). 14 tanaman, 4 musim, 38 warga dengan jadwal harian, 36 bangunan yang bisa dimasuki, mancing, berburu, ternak, masak, tambang, candi, pacaran, dan nikah (calon pasangan, pengganti kerjanya, dan dialognya di `kebun-jodoh.js`, sifat pacar dan isi kencannya di `kebun-kencan.js`, film nikahannya di `kebun-nikah.js`). Tiap musim ada satu festival di tanggal 10 (`kebun-festival.js`), dan rumah pemain bisa dihias sendiri (`kebun-perabot.js`). Pohon hutan bisa ditebang dan tumbuh lagi 3 hari kemudian. Data di `js/games/kebun-data.js`, aturan main di `kebun-sim.js`, dunianya di `kebun-peta.js`, halaman peta di `kebun-lukis.js`. Tiga lagunya dibuat lewat `python3 tools/kebun-lagu.py`. Gambar barang dibuat dari model 3D lewat `node tools/kebun-ikon.mjs`. Versi Android-nya ada di folder `apk/`: halaman web di dalam WebView, tanpa izin internet. `.github/workflows/apk.yml` merakit dan menaruhnya di Releases kalau dijalankan manual dari tab Actions, asal secret `KUNCI_APK` sudah diisi.
  - **Mancing Nusantara**: keliling pulau dengan kamera dari atas miring (Three.js), 5 tempat mancing, 25 ikan. Dibuka cerita 3D: pekerja kantoran resign lalu pindah ke Pulau Bakumpai, rumah peninggalan kakeknya. 8 rumah bisa dimasuki dan isinya beda-beda. Ada tas buat makanan, ikan, umpan, dan alat. Ada 10 warga yang punya kegiatan sendiri (keliling siang hari, pulang malam) dengan obrolan dan tugas, bar lapar, haus, dan kantuk (melek 24 jam bisa pingsan), warung yang buka jam 06.00 sampai 21.00, makanan warung, sumur, bakar ikan pakai korek, dan kucing bernama Moka. Ikan berenang dan saling memangsa, punya jam, cuaca, dan umpan favorit, dan menipis kalau dipancing terus. Ada tarik-tarikan, warung, 5 skin pancingan dengan efek sendiri (cuma tampilan), pesanan warga, perahu, dan 5 ikan legendaris yang dilepas lagi. Semua model, gambar ikan, dan musik dibuat dari kode; kemajuan tersimpan di HP pemain.
  - **Sepedaan Sore**: gowes santai keliling kota kecil pinggir laut ala Jepang (Three.js, sudut pandang orang pertama), tanpa kalah. Buka digicam buat motret: zoom, kilat, 6 filter, tanggal di foto. Foto tersimpan di HP pemain (IndexedDB, maksimal 60) dan bisa diunduh dari Album. Bisa turun dari sepeda dan jalan kaki ke mana saja, sampai ke laut. Ada 15 kucing, 5 teman, dan 13 tempat buat dicari; teman bisa disapa, kucing bisa dielus. Keyboard: W gowes, S rem, A/D geser, E turun atau naik, C kamera, Spasi jepret, Q bel, T ganti waktu; saat jalan kaki WASD jalan, Shift lari, Spasi lompat, F sapa atau elus. Dunia di `sepeda-dunia.js`, sepeda dan badan pemain di `sepeda-badan.js`, kucing di `sepeda-kucing.js`, teman di `sepeda-cewek.js`, suara di `sepeda-suara.js`; bentuk dan gambar dibuat oleh `tools/sepeda-kucing.mjs`, `tools/sepeda-cewek.py`, `tools/sepeda-cewek.mjs`, dan `tools/sepeda-gambar.html`. Lima teman itu dari model contoh VRoid (CC0, [vrm-samples](https://github.com/madjin/vrm-samples)); tiga lagunya karya omfgdude (CC0): [Chill Lofi Inspired](https://opengameart.org/content/chill-lofi-inspired), [Lofi Again](https://opengameart.org/content/lofi-again), [Lofi Hip Hop Loop](https://opengameart.org/content/lofi-hip-hop-loop).
  - **Debat Jalanan**: parodi politik versi chibi (Three.js), satu lawan satu, menang 2 ronde duluan. Pilih 1 dari 13 karakter, lawan (atau acak), tingkat, dan arena. Pukul, Tangkis, Lompat, dan 3 jurus per orang, plus adegan penutup khas pemenang (`debat-akhir.js`, bisa dilewati). Keyboard: A/D jalan, W lompat, S tangkis, J pukul, U/I/O jurus. Aturan di `debat-sim.js`, semua tulisan jurus di `TULISAN`.
  - **Sarung Fight**: perang sarung 10 bocah (Three.js), yang terakhir berdiri menang. Stik di kiri, Sabet (ketuk untuk kombo, tahan untuk sabetan keras), Ngesot, dan satu jurus khusus yang beda untuk tiap bocah. Lingkaran terang makin sempit dan hansip menangkap yang di luar. Tiga lapangan (Lapangan Kampung, Pasar Malam dengan kereta mini, Sawah Subuh dengan lumpur) atau acak, dipilih sebelum main. Tiga puluh malam, sepuluh bocah yang bisa dibuka pakai poin. Bentuk dan bayangan karakter serta lapangan dihitung lebih dulu oleh `tools/sarung-*.mjs`, begitu juga lagu latarnya (gambus, suling, rebana, bedug), jadi HP tinggal menampilkan. Keyboard: WASD, J (sabet), K (ngesot), L (jurus), P (jeda).
  - **Warnet 24 Jam**: jaga warnet tahun 2000-an (Three.js). Pilihkan PC, beri kembalian yang pas, buat pesanan, gebrak PC yang hang, tangkap bocah yang kabur, dan hadapi emak-emak yang mencari anaknya. Tujuh hari plus mode tanpa akhir, toko peningkatan, pelanggan dirakit acak dari banyak bagian, suara karakter dari ElevenLabs. Keyboard: 1 sampai 8 (PC), M, T, G (mie, es teh, gorengan), P (jeda).
  - **Nasi Goreng Tengah Malam**: horor jualan (Three.js). Cek tiap pembeli lewat kamera paranormal, masak pesanan orang biasa, dan duduk pura-pura tidak tahu kalau dia hantu. Lima malam bercerita plus mode tanpa akhir, suara karakter dari ElevenLabs, kejutannya bisa dimatikan. Keyboard: 1 sampai 4 (bahan), spasi (aduk), S (sajikan), K (kamera), D (duduk/berdiri), T (tahan untuk tunduk), P (jeda).
  - **Pos Satpam 03**: horor CCTV (Three.js). Pantau delapan kamera rusun tua, laporkan yang berubah, dan cocokkan orang dengan buku tamu. Lima malam bercerita plus mode tanpa akhir, kejutannya bisa dimatikan. Keyboard: 1 sampai 8 atau panah (kamera), B (buku tamu), P (jeda).
  - **Kurir Paket Kampung**: antar paket naik motor (Three.js) di kampung sekitar 780 x 780 meter dengan 25 daerah plus pantai. Lima jenis paket, lima motor, mode Keliling tanpa waktu, dan sepuluh Oren yang ngumpet. Keyboard: panah atau WASD, spasi (klakson), M (peta), P (jeda).
  - **Mesin Capit**: game canvas dengan fisika bola. Geser capit lewat tombol atau langsung di kacanya, lalu kumpulkan 24 quotes. Koleksi tersimpan di browser.
- **Simulasi notifikasi WhatsApp**: muncul dengan suara, bisa diusap atau diketuk untuk ditutup.

---

## 📂 Struktur Folder Proyek

```text
portofolio-kanz/
├── index.html              # Struktur & konten
├── css/style.css           # Semua gaya tampilan
├── js/
│   ├── tabs.js             # Perpindahan tab lewat hash (#about, #game, ...)
│   ├── claw-game.js        # Mesin Capit (daftar quotes ada di bagian atas)
│   ├── games/
│   │   ├── menu.js         # Halaman pilih game
│   │   ├── stage.js        # Layar penuh + landscape (bisa dipakai game lain)
│   │   ├── drift.js        # Drift Touge: tampilan 3D, kontrol, suara
│   │   ├── drift-sim.js    # Drift Touge: jalan, fisika, aturan main
│   │   ├── drift-car.js    # Drift Touge: bentuk mobil
│   │   ├── oren.js         # Oren vs Geng: arena, animasi, kontrol, suara
│   │   ├── oren-sim.js     # Oren vs Geng: jurus dan harganya, lawan, aturan bertarung
│   │   ├── oren-cat.js     # Oren vs Geng: bentuk kucing
│   │   ├── oren-outfit.js  # Oren vs Geng: daftar outfit dan harganya
│   │   ├── warnet.js       # Warnet 24 Jam: tampilan, orang, suara, alur
│   │   ├── warnet-sim.js   # Warnet 24 Jam: aturan, kejadian, toko, cerita
│   │   ├── warnet-room.js  # Warnet 24 Jam: ruangan, komputer, isi layar
│   │   ├── warnet-cast.js  # Warnet 24 Jam: bagian badan dan perakit karakter
│   │   ├── warnet-worker.js # memahat bagian badan di latar belakang
│   │   ├── nasgor.js       # Nasi Goreng Tengah Malam: tampilan, kamera, suara, alur
│   │   ├── nasgor-sim.js   # Nasi Goreng Tengah Malam: aturan, pesanan, hantu, cerita
│   │   ├── nasgor-room.js  # Nasi Goreng Tengah Malam: gerobak, jalan, wajan
│   │   ├── nasgor-cast.js  # Nasi Goreng Tengah Malam: pembeli dan hantu
│   │   ├── nasgor-clay.js  # pemahat bentuk halus untuk karakter (dipakai Warnet juga)
│   │   ├── nasgor-worker.js # memahat karakter di latar belakang
│   │   ├── pos.js          # Pos Satpam 03: kamera CCTV, laporan, interkom, suara
│   │   ├── pos-sim.js      # Pos Satpam 03: jam jaga, anomali, tamu, cerita
│   │   ├── pos-room.js     # Pos Satpam 03: ruangan, perabot, sosok
│   │   ├── kurir.js        # Kurir Paket: tampilan 3D, kamera, peta, garasi, suara
│   │   ├── kurir-sim.js    # Kurir Paket: motor, jenis paket, lalu lintas, aturan main
│   │   ├── kurir-map.js    # Kurir Paket: pembuat peta dan pencari rute
│   │   └── kurir-model.js  # Kurir Paket: bentuk bangunan, pohon, motor
│   ├── vendor/             # Three.js r170 (MIT), hanya dimuat saat main game 3D
│   ├── notification.js     # Notifikasi WhatsApp, suara & gesture usap
│   └── update.js           # Pengunjung lama otomatis pindah ke versi terbaru
└── assets/                 # Gambar & audio
```

---

## 🛠️ Teknologi yang Digunakan

HTML, CSS, dan JavaScript biasa, tanpa proses build. Game 3D memakai Three.js. Font dari Google Fonts (Dela Gothic One dan Plus Jakarta Sans), ikon brand dari Simple Icons.

---

## 🚀 Panduan Deployment & Hosting

Proyek ini adalah *static website* (HTML/CSS/JS murni), sehingga sangat mudah dan gratis untuk di-host di berbagai platform modern seperti **GitHub Pages**, **Vercel**, atau **Netlify**.

### 1. GitHub Pages (`*.github.io`)
1. Upload/push proyek ini ke repository GitHub milikmu.
2. Buka repository di GitHub -> masuk ke menu **Settings**.
3. Pilih opsi **Pages** pada sidebar kiri.
4. Pada bagian **Build and deployment** -> **Branch**, pilih `main` (atau `master`) dan folder `/ (root)`.
5. Klik **Save**. Situs akan aktif dalam beberapa menit di URL: `https://<username>.github.io/<repo-name>/`.

### 2. Vercel (`*.vercel.app`)
1. Login ke [Vercel](https://vercel.com/) menggunakan akun GitHub.
2. Klik **Add New...** -> **Project**.
3. Import repository portofolio milikmu.
4. Pada halaman konfigurasi, biarkan semua pengaturan standar (karena ini situs statis murni), lalu klik **Deploy**.
5. Situs akan langsung dapat diakses di URL domain `*.vercel.app`.

### 3. Netlify (`*.netlify.app`)
1. Login ke [Netlify](https://www.netlify.com/).
2. Drag & Drop folder proyek `portfolio-furqon` langsung ke dashboard Netlify (atau hubungkan via akun GitHub/Git provider).
3. Netlify akan otomatis melakukan build dan memberikan URL domain `*.netlify.app`.

---

## 💻 Cara Menjalankan Secara Lokal

1. Clone atau unduh repository ini ke komputer/HP kamu:
   ```bash
   git clone https://github.com/kanzzwoi/portfolio-kanz.git
   ```
2. Masuk ke direktori proyek:
   ```bash
   cd portfolio
   ```
3. Buka file `index.html` langsung menggunakan browser favoritmu (atau gunakan ekstensi *Live Server* di VS Code).

> **Catatan**: Koneksi internet hanya diperlukan untuk memuat Google Fonts.
