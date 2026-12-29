/* Susunan layar Kebun Diary. Ditaruh di sini, bukan di index.html, supaya halaman portofolio tetap ringan. */
const g = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
export const GBR = {
  tas: g('<path d="M9 6V4.500a1.500 1.500 0 0 1 1.500-1.500h3A1.500 1.500 0 0 1 15 4.500V6M5 12a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v9H5zM8.500 21v-6h7v6M9.500 10.500h5"/>'),
  peta: g('<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>'), jurnal: g('<path d="M6 3h12v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8 3v18M11.500 8h4M11.500 12h4"/>'), jeda: g('<path d="M9 6v12M15 6v12"/>'), tutup: g('<path d="M6 6l12 12M18 6L6 18"/>'),
  nyawa: g('<path fill="#e8503c" stroke="none" d="M12 20.500S3.500 15.400 3.500 9.300A4.600 4.600 0 0 1 12 6.900a4.600 4.600 0 0 1 8.500 2.400c0 6.100-8.500 11.200-8.500 11.200z"/>'),
  makan: g('<path fill="#e08a2c" stroke="none" d="M3 12h18a9 9 0 0 1-5.500 7.600V21h-7v-1.400A9 9 0 0 1 3 12z"/><path fill="#fff" stroke="#3b2f2a" stroke-width="1.400" d="M5.500 11a6.500 5.500 0 0 1 13 0z"/>'),
  minum: g('<path fill="#3f9fd6" stroke="none" d="M12 2.500s7 7.600 7 12.200a7 7 0 0 1-14 0C5 10.100 12 2.500 12 2.500z"/>'), suara: g('<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>'), panah: g('<path fill="currentColor" stroke="none" d="M3 9h9V4l9 8-9 8v-5H3z"/>')
};
const bar = (id, nama) => `<span class="kb-bar" id="kb-b-${id}" role="img" aria-label="${nama}">${GBR[id]}<i><b></b></i></span>`;
export const LAYAR = `
<canvas id="kb-canvas"></canvas>
<div id="kb-hud" hidden>
  <div id="kb-geser"></div><div id="kb-tuas" aria-hidden="true"><i></i></div>
  <div class="kb-kiri">
    <div class="kb-baris1"><button id="kb-hari" type="button" aria-label="Kalender"><i id="kb-cuaca" aria-hidden="true"></i><span><b id="kb-jam"></b><small id="kb-tgl"></small></span></button><b id="kb-uang" class="kb-pil"></b></div>
    <div class="kb-bars">${bar('nyawa', 'Nyawa')}${bar('makan', 'Kenyang')}${bar('minum', 'Minum')}</div>
    <button id="kb-misi" type="button">${GBR.panah}<span></span></button>
  </div>
  <div class="kb-kanan"><button id="kb-o-tas" type="button" aria-label="Tas">${GBR.tas}</button><button id="kb-o-peta" type="button" aria-label="Peta">${GBR.peta}</button><button id="kb-o-jurnal" type="button" aria-label="Jurnal">${GBR.jurnal}</button><button id="kb-o-jeda" type="button" aria-label="Jeda">${GBR.jeda}</button></div>
  <div id="kb-balon" hidden></div><div id="kb-seru" hidden>!</div><div id="kb-petunjuk" hidden></div>
  <div id="kb-tarik" hidden><p id="kb-tarik-nama"></p><div class="kb-tegang"><i class="kb-zona"></i><i id="kb-tegang"></i></div><div class="kb-napas"><span>Tenaga ikan</span><div><i id="kb-napas"></i></div><span id="kb-jarak"></span></div></div>
  <div id="kb-panah" aria-hidden="true"><svg viewBox="0 0 60 40"><path d="M4 14h28V4l24 16-24 16V26H4z"/></svg></div>
  <div id="kb-masak" hidden><p id="kb-masak-nama"></p><div><i class="kb-hijau"></i><i id="kb-masak-kini"></i></div></div>
  <div id="kb-hot" role="group" aria-label="Barang di tangan"></div>
  <div id="kb-sapa"></div>
  <button id="kb-umpan" type="button" hidden></button>
  <button id="kb-utama" type="button"><span></span></button>
  <div id="kb-kartu" hidden><small id="kb-kartu-cap"></small><i id="kb-kartu-gbr"></i><h3 id="kb-kartu-nama"></h3><p id="kb-kartu-isi"></p></div>
</div>
<div id="kb-kabar" role="status"></div>
<i id="kb-merah" aria-hidden="true"></i><i id="kb-tirai" aria-hidden="true"></i>
<button id="kb-obrol" type="button" hidden><b id="kb-obrol-nama"></b><span id="kb-obrol-teks"></span><i id="kb-obrol-lanjut" aria-hidden="true"></i></button>
<div id="kb-tanya" class="kb-lapis" hidden><div class="kb-kotak"><p id="kb-tanya-teks"></p><div class="kb-pilihan" id="kb-tanya-isi"></div></div></div>
<div id="kb-menu" hidden><h2>Kebun Diary</h2><p id="kb-info"></p><div class="kb-tombol"><button id="kb-mulai" class="kb-btn" type="button"></button><button id="kb-cara-buka" class="kb-btn dua" type="button">Cara main</button><button id="kb-suara" class="kb-btn dua kb-ikon" type="button" aria-label="Suara">${GBR.suara}</button><button id="kb-keluar" class="kb-btn dua" type="button">Keluar</button></div><button id="kb-ulang" class="kb-teks" type="button" hidden>Ulang dari awal</button></div>
<div id="kb-nama" hidden><div class="kb-kotak"><label for="kb-nama-isi">Kamu siapa?</label><div class="kb-pilihan" role="group" aria-label="Tokoh"><button id="kb-cowok" class="kb-btn dua" type="button">Cowok</button><button id="kb-cewek" class="kb-btn dua" type="button">Cewek</button></div><input id="kb-nama-isi" type="text" maxlength="12" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="go" placeholder="Tulis namamu"><p id="kb-nama-salah" role="alert" hidden>Isi namamu dulu, ya.</p><button id="kb-nama-oke" class="kb-btn" type="button">Lanjut</button></div></div>
<div id="kb-jeda" class="kb-lapis" hidden><div class="kb-kotak"><h2>Istirahat dulu</h2><div class="kb-pilihan"><button id="kb-lanjut" class="kb-btn" type="button">Lanjut</button><button id="kb-cara-jeda" class="kb-btn dua" type="button">Cara main</button><button id="kb-kemenu" class="kb-btn dua" type="button">Menu</button></div><p>Progres disimpan otomatis.</p></div></div>
<div id="kb-panel" hidden><div class="kb-kepala"><h3 id="kb-judul"></h3><div id="kb-tab" role="group" aria-label="Bagian"></div><b id="kb-dompet"></b><button id="kb-tutup" type="button" aria-label="Tutup">${GBR.tutup}</button></div><p id="kb-ket" hidden></p><div id="kb-isi"></div></div>`;
