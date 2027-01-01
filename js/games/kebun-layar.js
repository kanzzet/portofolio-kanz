/* Susunan layar Kebun Diary. Ditaruh di sini, bukan di index.html, supaya halaman portofolio tetap ringan. */
const g = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
export const GBR = {
  tas: g('<path d="M9 6V4.500a1.500 1.500 0 0 1 1.500-1.500h3A1.500 1.500 0 0 1 15 4.500V6M5 12a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v9H5zM8.500 21v-6h7v6M9.500 10.500h5"/>'),
  peta: g('<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>'), jurnal: g('<path d="M6 3h12v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8 3v18M11.500 8h4M11.500 12h4"/>'), jeda: g('<path d="M9 6v12M15 6v12"/>'), tambah: g('<path d="M12 5.500v13M5.500 12h13"/>'), kurang: g('<path d="M5.500 12h13"/>'), aku: g('<circle cx="12" cy="12" r="5.500"/><path d="M12 2.500v4M12 17.500v4M2.500 12h4M17.500 12h4"/>'), setel: g('<circle cx="12" cy="12" r="3.200"/><path d="M12 2.800v3M12 18.200v3M2.800 12h3M18.200 12h3M5.500 5.500l2.100 2.100M16.400 16.400l2.100 2.100M18.500 5.500l-2.100 2.100M7.600 16.400l-2.100 2.100"/>'), tanya: g('<path d="M8.500 9a3.500 3.500 0 1 1 5 3.200c-1 .5-1.500 1.200-1.500 2.300"/><path d="M12 18.500v.2" stroke-width="2.800"/>'), film: g('<path fill="currentColor" d="M8 5.500v13l11-6.500z"/>'), keluar: g('<path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9.500"/>'), tutup: g('<path d="M6 6l12 12M18 6L6 18"/>'),
  nyawa: g('<path fill="#e8503c" stroke="none" d="M12 20.500S3.500 15.400 3.500 9.300A4.600 4.600 0 0 1 12 6.900a4.600 4.600 0 0 1 8.500 2.400c0 6.100-8.500 11.200-8.500 11.200z"/>'),
  makan: g('<path fill="#e08a2c" stroke="none" d="M3 12h18a9 9 0 0 1-5.500 7.600V21h-7v-1.400A9 9 0 0 1 3 12z"/><path fill="#fff" stroke="#3b2f2a" stroke-width="1.400" d="M5.500 11a6.500 5.500 0 0 1 13 0z"/>'),
  minum: g('<path fill="#3f9fd6" stroke="none" d="M12 2.500s7 7.600 7 12.200a7 7 0 0 1-14 0C5 10.100 12 2.500 12 2.500z"/>'), misi: g('<path d="M7 3.500h10a2 2 0 0 1 2 2V21l-3-2-2 2-2-2-2 2-2-2-3 2V5.500a2 2 0 0 1 2-2z"/><path d="M12 7.500v4.500"/><path d="M12 15v.2" stroke-width="2.600"/>'),
  sofa: g('<path fill="#ffc9a8" d="M5.500 11V7.500a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2V11"/><path fill="#ff9a6c" d="M3 12.500a2 2 0 0 1 4 0V14h10v-1.500a2 2 0 0 1 4 0V18H3zM5.500 18v2M18.500 18v2"/>'), lampion: g('<path d="M12 2.500v3M12 17v4.500"/><path fill="#e8503c" d="M8.500 5.500h7c3 3.500 3 8 0 11.500h-7c-3-3.500-3-8 0-11.500z"/><path d="M12 5.500V17"/>'),
  kado: g('<path fill="#ff8aa8" d="M4 11h16v9H4z"/><path fill="#e8503c" d="M3 7.500h18V11H3zM10.500 7.500h3V20h-3z"/><path d="M12 7.500C8 7 7 3.500 9.500 3.500S12 7.500 12 7.500s0-4 2.500-4S16 7 12 7.500z"/>'), piala: g('<path fill="#ffd23f" d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 5.500H4c0 3 1 4.500 3.500 4.500M17 5.500h3c0 3-1 4.500-3.500 4.500M12 14v3"/><path fill="#c98a10" d="M8 17h8v3.500H8z"/>'), koin: g('<circle fill="#ffd23f" cx="12" cy="12" r="8.500"/><path d="M9 15.500v-7h2.700a2 2 0 0 1 0 4H9m2.500 0 2.500 3"/>'), rumah: g('<path fill="#fff3df" d="M5.500 11v9h13v-9"/><path fill="#d9705a" d="M3 12l9-8 9 8z"/><path fill="#a8683c" d="M10 20v-5h4v5z"/>'), orang: g('<circle fill="#ffd0a6" cx="12" cy="8" r="4"/><path fill="#8fd05c" d="M4.500 20.500c0-5 3-7 7.500-7s7.500 2 7.500 7z"/>'),
  suara: g('<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>'), panah: g('<path fill="currentColor" stroke="none" d="M3 9h9V4l9 8-9 8v-5H3z"/>')
};
const bar = (id, nama) => `<span class="kb-bar" id="kb-b-${id}" role="img" aria-label="${nama}">${GBR[id]}<i><b></b></i></span>`;
export const LAYAR = `
<canvas id="kb-canvas"></canvas><div id="kb-senja"></div>
<div id="kb-hud" hidden>
  <div id="kb-geser"></div><div id="kb-tuas" aria-hidden="true"><i></i></div>
  <div class="kb-kiri">
    <div class="kb-baris1"><button id="kb-hari" type="button" aria-label="Kalender"><i id="kb-cuaca" aria-hidden="true"></i><span><b id="kb-jam"></b><small id="kb-tgl"></small></span></button><b id="kb-uang" class="kb-pil"></b></div>
    <div class="kb-bars">${bar('nyawa', 'Nyawa')}${bar('makan', 'Kenyang')}${bar('minum', 'Minum')}</div>
  </div>
  <div class="kb-kanan"><button id="kb-o-hias" type="button" aria-label="Hias rumah" hidden>${GBR.sofa}</button><button id="kb-o-misi" type="button" aria-label="Quest">${GBR.misi}</button><button id="kb-o-tas" type="button" aria-label="Tas">${GBR.tas}</button><button id="kb-o-peta" type="button" aria-label="Peta">${GBR.peta}</button><button id="kb-o-jurnal" type="button" aria-label="Jurnal">${GBR.jurnal}</button><button id="kb-o-jeda" type="button" aria-label="Jeda">${GBR.jeda}</button></div><div id="kb-seru" hidden>!</div><div id="kb-petunjuk" hidden></div>
  <div id="kb-tarik" hidden><p id="kb-tarik-nama"></p><div class="kb-tegang"><i class="kb-zona"></i><i id="kb-tegang"></i></div><div class="kb-napas"><span>Tenaga ikan</span><div><i id="kb-napas"></i></div><span id="kb-jarak"></span></div></div>
  <div id="kb-panah" aria-hidden="true"><svg viewBox="0 0 60 40"><path d="M4 14h28V4l24 16-24 16V26H4z"/></svg><b></b></div>
  <div id="kb-masak" hidden><p id="kb-masak-nama"></p><div><i class="kb-hijau"></i><i id="kb-masak-kini"></i></div></div>
  <div id="kb-skor" role="status" hidden></div>
  <div id="kb-festa"><div id="kb-f-bar"><p><b id="kb-f-nama"></b><span id="kb-f-ket"></span></p><div class="kb-f-jalur"><i id="kb-f-zona"></i><i id="kb-f-pas"></i><i id="kb-f-jarum"></i></div><div class="kb-f-maju"><i id="kb-f-maju"></i></div></div><button id="kb-f-batal" type="button">Udahan</button></div>
  <div id="kb-hot" role="group" aria-label="Barang di tangan"></div>
  <div id="kb-sapa"></div>
  <button id="kb-umpan" type="button" hidden></button>
  <button id="kb-utama" type="button"><span></span></button>
  <div id="kb-kartu" hidden><small id="kb-kartu-cap"></small><i id="kb-kartu-gbr"></i><h3 id="kb-kartu-nama"></h3><p id="kb-kartu-isi"></p></div>
</div>
<div id="kb-kabar" role="status"></div>
<i id="kb-merah" aria-hidden="true"></i><i id="kb-tirai" aria-hidden="true"></i>
<div id="kb-hias" hidden></div>
<div id="kb-balon" hidden></div>
<button id="kb-obrol" type="button" hidden><span class="kb-obrol-atas"><b id="kb-obrol-nama"></b><small id="kb-obrol-hati" hidden></small></span><span id="kb-obrol-teks"></span><i id="kb-obrol-lanjut" aria-hidden="true"></i></button>
<div id="kb-obrol-aksi" role="group" aria-label="Pilihan"></div>
<div id="kb-tanya" class="kb-lapis" hidden><div class="kb-kotak"><p id="kb-tanya-teks"></p><div class="kb-pilihan" id="kb-tanya-isi"></div></div></div>
<div id="kb-menu" hidden>
  <div class="kb-judul"><svg class="kb-tunas" viewBox="0 0 70 56" aria-hidden="true"><path class="b" d="M35 54V28"/><path d="M35 31C33 14 20 6 4 7c1 17 13 26 31 24z"/><path class="t" d="M35 28C36 10 48 2 66 2c0 17-11 28-31 26z"/></svg><h2><span>Kebun</span><span>Diary</span></h2><p>Desa Bakumpai</p></div>
  <div id="kb-kartu-simpan" hidden><b></b></div><p id="kb-info"></p>
  <button id="kb-mulai" type="button"><i aria-hidden="true">${GBR.film}</i><span id="kb-mulai-teks"></span></button>
  <div class="kb-menu2"><button id="kb-o-setel" type="button">${GBR.setel}Setelan</button><button id="kb-cara-buka" type="button">${GBR.tanya}Cara main</button><button id="kb-film-putar" type="button" hidden>${GBR.film}Intro</button><button id="kb-keluar" type="button">${GBR.keluar}Keluar</button></div>
  <button id="kb-suara" type="button" aria-label="Suara">${GBR.suara}</button>
</div>
<div id="kb-setel" hidden><div class="kb-papan"><div class="kb-kepala"><h3>Setelan</h3><button id="kb-s-tutup" type="button" aria-label="Tutup">${GBR.tutup}</button></div>
  <div class="kb-baris" id="kb-s-nama"><label for="kb-s-nama-isi">Nama</label><input id="kb-s-nama-isi" type="text" maxlength="12" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done"><button id="kb-s-nama-oke" class="kb-beli" type="button">Ganti</button></div>
  ${[['kam', 'Tinggi kamera'], ['musik', 'Musik'], ['efek', 'Suara']].map(([i, t]) => `<div class="kb-baris"><span>${t}</span><div class="kb-geser" id="kb-s-${i}" role="slider" tabindex="0" aria-label="${t}"><i></i></div><output></output></div>`).join('')}
  <div class="kb-baris" id="kb-s-akun"><span>Reset akun</span><small>Mulai lagi dari hari pertama</small><button id="kb-ulang" class="kb-beli bahaya" type="button">Reset</button></div>
</div></div>
<div id="kb-film" hidden><h2 id="kb-film-judul"></h2><p id="kb-film-teks"></p><button id="kb-lewati" type="button">Lewati</button></div>
<div id="kb-nama" hidden><div class="kb-kotak"><label for="kb-nama-isi">Kamu siapa?</label><div class="kb-pilihan" role="group" aria-label="Tokoh"><button id="kb-cowok" class="kb-btn dua" type="button">Cowok</button><button id="kb-cewek" class="kb-btn dua" type="button">Cewek</button></div><input id="kb-nama-isi" type="text" maxlength="12" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="go" placeholder="Tulis namamu"><p id="kb-nama-salah" role="alert" hidden>Isi namamu dulu, ya.</p><button id="kb-nama-oke" class="kb-btn" type="button">Lanjut</button></div></div>
<div id="kb-jeda" class="kb-lapis" hidden><div class="kb-kotak"><h2>Istirahat dulu</h2><div class="kb-pilihan"><button id="kb-lanjut" class="kb-btn" type="button">Lanjut</button><button id="kb-o-setel2" class="kb-btn dua" type="button">Setelan</button><button id="kb-cara-jeda" class="kb-btn dua" type="button">Cara main</button><button id="kb-kemenu" class="kb-btn dua" type="button">Menu</button></div><p>Progres disimpan otomatis.</p></div></div>
<div id="kb-panel" hidden><div class="kb-kepala"><h3 id="kb-judul"></h3><div id="kb-tab" role="group" aria-label="Bagian"></div><b id="kb-dompet"></b><button id="kb-tutup" type="button" aria-label="Tutup">${GBR.tutup}</button></div><p id="kb-ket" hidden></p><div id="kb-isi"></div></div>`;
