/* Warnet 24 Jam: aturan main tanpa gambar, supaya bisa diuji dengan bot. */
export const TARIF = [3000, 6000, 8000], LAMA = [24, 36, 48];   // paket 1, 2, 3 jam: harga dan lama main (detik)
export const MENU = { mie: ['Mie', 5000, 6], teh: ['Es teh', 3000, 1.2], gorengan: ['Gorengan', 2000, 0] };   // nama, harga, lama buat
export const BAJU = ['merah', 'kuning', 'biru', 'hijau'];
export const TOKO = {   // peningkatan: nama, keterangan, harga tiap tingkat
  pc: ['Tambah PC', 'Satu komputer lagi', [35000, 50000, 70000, 95000]], net: ['Internet kencang', 'PC jarang nge-hang', [40000]], ac: ['AC dingin', 'Pelanggan lebih sabar', [55000]],
  kursi: ['Kursi gaming', 'Tarif naik Rp1.000', [75000]], jaga: ['Penjaga pintu', 'Tidak ada yang bisa kabur', [65000]]
};
export const LINES = {   // teks harus sama dengan rekaman di assets/audio/warnet
  bocah: { jam1: 'Bang, main satu jam!', jam2: 'Dua jam ya, Bang!', jam3: 'Tiga jam, Bang! Mumpung libur!', pesan: 'Bang, mau jajan!', hang: 'Bang! Kok layarnya biru?', makasih: 'Asyik! Makasih, Bang!', kesal: 'Ah, lama! Aku pulang!', nanti: 'Bayarnya nanti ya, Bang.', kabur: 'Kabuuur!', ampun: 'Ampun, Bang! Ini uangnya!', bolos: 'Lagi jam kosong kok, Bang. Serius.' },
  cewek: { jam1: 'Bang, sejam ya!', jam2: 'Dua jam, Bang! Mau main dandan-dandanan!', jam3: 'Tiga jam! Yeay!', pesan: 'Bang, aku lapar!', hang: 'Yah, kok berhenti, Bang?', makasih: 'Makasih, Abang!', kesal: 'Lama banget, ih!' },
  gamer: { jam1: 'Bang, sejam dong.', jam2: 'Dua jam, Bang. Mau push rank.', jam3: 'Tiga jam, Bang! Malam ini harus naik level!', pesan: 'Bang, laper nih!', hang: 'Bang, nge-hang nih! Lagi seru!', makasih: 'Sip. Makasih, Bang.', kesal: 'Kelamaan. Gue ke warnet sebelah aja.', rusuh: 'Aaargh! Kok kalah, sih!', maaf: 'Iya, iya. Maaf, Bang.' },
  mas: { jam1: 'Bang, satu jam. Mau nge-print.', jam2: 'Dua jam, Bang. Skripsi.', jam3: 'Tiga jam, Bang. Doain skripsi saya.', pesan: 'Bang, pesan dong.', hang: 'Bang! Nge-hang! Skripsi saya!', makasih: 'Makasih, Bang.', kesal: 'Kelamaan, Bang. Saya cabut.' },
  mbak: { jam1: 'Bang, satu jam ya.', jam2: 'Dua jam, Bang. Mau ngerjain tugas.', jam3: 'Tiga jam ya. Lagi pengen chatting.', pesan: 'Bang, mau pesan dong.', hang: 'Bang, komputernya mati sendiri!', makasih: 'Makasih ya, Bang.', kesal: 'Ih, lama banget. Nggak jadi, deh!' },
  bapak: { jam1: 'Mas, satu jam. Mau buka email.', jam2: 'Dua jam, Mas. Main catur.', jam3: 'Tiga jam, Mas. Istri lagi arisan.', pesan: 'Mas, pesan, Mas.', hang: 'Mas, ini kok diam gambarnya?', makasih: 'Matur nuwun, Mas.', kesal: 'Wah, lama. Nggak jadi, Mas.' },
  emak: { cari0: 'Bang! Anak saya di sini, nggak? Bajunya merah!', cari1: 'Bang! Lihat anak saya? Yang bajunya kuning!', cari2: 'Bang! Anak saya mana? Dia pakai baju biru!', cari3: 'Bang! Ada anak pakai baju hijau, nggak?', seret: 'Pulang kamu! Disuruh beli garam malah main!', oke: 'Oh... ya udah. Makasih, Bang.', bohong: 'Lho, itu dia! Abang bohong, ya!', kosong: 'Mana? Nggak ada, kok! Bikin emosi aja!' },
  guru: { cari: 'Permisi. Ada murid saya di sini?', seret: 'Nah, ini dia. Ayo, balik ke sekolah!', oke: 'Baik. Terima kasih, Mas.', bohong: 'Itu seragam siapa? Anda bohong, ya!', kosong: 'Mana? Jangan main-main sama saya.' }
};
export const HARI = [
  { baru: 'Warnet Om Jaya sekarang kamu yang jaga. Tanya mau berapa jam, ketuk PC kosong, lalu beri kembalian yang pas.', akhir: 'Laci kasir terisi. Om Jaya menelepon, tapi yang ditanya cuma: "Kipasnya sudah dimatikan?"' },
  { baru: 'Pelanggan mulai lapar. Buatkan pesanannya lalu ketuk PC-nya. Kalau layarnya biru, gebrak CPU-nya sampai menyala.', akhir: 'Panci mie gosong satu, tapi pelanggan pulang kenyang.' },
  { baru: 'Awas bocah yang bilang bayarnya nanti. Kalau dia lari ke pintu, ketuk orangnya sebelum lolos.', akhir: 'Di depan warnet ada sandal jepit tertinggal sebelah. Ukurannya kecil.' },
  { baru: 'Anak berseragam sedang bolos. Boleh diterima, boleh ditolak. Hati-hati, gurunya suka keliling.', akhir: 'Pak Guru ternyata mampir lagi malam-malam. Katanya mau cek email, sejam.' },
  { baru: 'Emak-emak sedang mencari anaknya. Ingat warna baju yang dia sebut, lihat ke PC, lalu jawab yang benar.', akhir: 'Sapu Bu Tini ketinggalan. Tidak ada yang berani mengembalikan.' },
  { baru: 'Malam minggu, banyak yang emosi karena kalah. Tegur sebelum keyboard rusak. Listrik juga suka jeglek.', akhir: 'Satu tombol spasi ditemukan di atas lemari. Entah bagaimana ceritanya.' },
  { baru: 'Hari turnamen! Mulai pukul 16.00 para gamer datang bersamaan. Kalau berhasil, warnet ini jadi milikmu.', akhir: 'Piala plastik itu sekarang berdiri di atas monitor kasir. Om Jaya datang, melihat sekeliling, lalu menyerahkan kuncinya: "Sekarang ini warnetmu."' }
];
const CFG = [   // jeda datang, sabar, target; peluang jajan, hang, bayar nanti, bolos, rusuh; jumlah tamu pencari, listrik padam
  { jeda: 9.5, sabar: 26, target: 55000, jajan: 0, hang: 0, nanti: 0, bolos: 0, rusuh: 0, guru: 0, emak: 0, padam: 0 },
  { jeda: 8.2, sabar: 24, target: 100000, jajan: .65, hang: .3, nanti: 0, bolos: 0, rusuh: 0, guru: 0, emak: 0, padam: 0 },
  { jeda: 7.4, sabar: 23, target: 120000, jajan: .6, hang: .28, nanti: .85, bolos: 0, rusuh: 0, guru: 0, emak: 0, padam: 0 },
  { jeda: 7, sabar: 23, target: 150000, jajan: .6, hang: .3, nanti: .6, bolos: .26, rusuh: 0, guru: 2, emak: 0, padam: 0 },
  { jeda: 6.9, sabar: 23, target: 175000, jajan: .6, hang: .3, nanti: .6, bolos: .16, rusuh: 0, guru: 1, emak: 3, padam: 0 },
  { jeda: 6.7, sabar: 23, target: 190000, jajan: .6, hang: .32, nanti: .6, bolos: .14, rusuh: .6, guru: 1, emak: 2, padam: 2 },
  { jeda: 6.6, sabar: 23, target: 215000, jajan: .6, hang: .32, nanti: .55, bolos: .12, rusuh: .6, guru: 1, emak: 2, padam: 1, turnamen: 1 }];
export const PANJANG = 180, KABUR = 3.2, JALAN = 3.2, BANTING = 7;
export const biaya = (k, n) => TOKO[k][2][n];

export class Hari {
  constructor({ hari = 0, endless = false, up = {}, seed = 1, ready = null } = {}) {
    Object.assign(this, { hari, endless, up: { pc: 0, net: 0, ac: 0, kursi: 0, jaga: 0, ...up }, s: seed >>> 0 || 1, t: 0, money: 0, bintang: 5, senang: 0, id: 0, antre: [], tamu: null, padam: null, nampan: [], masak: [], over: false, events: [], wait: 1, layan: 0, hilang: 0, dapat: 0, turnamen: false, ready });
    this.cfg = { ...CFG[endless ? 5 : hari] }; this.sabar = this.cfg.sabar * (this.up.ac ? 1.3 : 1); this.target = endless ? 0 : this.cfg.target;
    this.pc = Array.from({ length: 8 }, (_, i) => ({ i, ada: i < 4 + this.up.pc, c: null, hang: 0, rusak: 0 }));
    const c = this.cfg, l = []; for (let i = 0; i < c.guru; i++) l.push(['guru', this.at(i, c.guru, 45)]); for (let i = 0; i < c.emak; i++) l.push(['emak', this.at(i, c.emak, 35)]); for (let i = 0; i < c.padam; i++) l.push(['padam', this.at(i, c.padam, 50)]);
    this.jadwal = l.sort((a, b) => a[1] - b[1]);
  }
  at(i, n, from) { const w = (155 - from) / n; return from + w * (i + .2 + this.rnd() * .6); }
  rnd() { this.s = (this.s * 1664525 + 1013904223) >>> 0; return this.s / 4294967296; }
  pick(l) { return l[Math.floor(this.rnd() * l.length)]; }
  ev(type, o = {}) { this.events.push({ type, ...o }); }
  get jam() { return Math.min(22 * 60, Math.floor(600 + (this.endless ? this.t % PANJANG : this.t) / PANJANG * 720)); }
  tarif(j) { return TARIF[j] + (this.up.kursi ? 1000 * (j + 1) : 0); }
  uang(n) { this.money = Math.max(0, this.money + n); }
  nilai(n) {   // bintang warnet: turun kalau ada yang marah, pulih kalau banyak yang senang
    if (n > 0) { if ((this.senang += n) >= 9) { this.senang = 0; if (this.bintang < 5) { this.bintang++; this.ev('bintang', { n: 1 }); } } return; }
    this.senang = 0; this.bintang += n; this.ev('bintang', { n }); if (this.bintang <= 0) { this.bintang = 0; this.akhir('tutup'); }
  }
  akhir(how) { if (this.over) return; this.over = true; this.ev(how); }

  /* ---------- Kedatangan ---------- */
  datang() {
    const c = this.cfg, r = this.rnd(), jam = this.pick([0, 0, 1, 1, 2]); let who, o = {};
    if (this.turnamen) who = this.rnd() < .7 ? 'gamer' : 'bocah'; else who = r < c.bolos ? 'bocah' : this.pick(['bocah', 'bocah', 'cewek', 'gamer', 'gamer', 'mas', 'mbak', 'bapak']);
    if (r < c.bolos && !this.turnamen) o.bolos = true; else if (who === 'bocah') { o.baju = Math.floor(this.rnd() * 4); o.nanti = this.rnd() < c.nanti; }
    if (this.ready && !this.ready(who)) { who = ['bocah', 'cewek', 'gamer', 'mas', 'mbak', 'bapak'].find(k => this.ready(k)); if (!who) return; o = who === 'bocah' ? { baju: Math.floor(this.rnd() * 4) } : {}; }   // karakternya masih dipahat
    const a = { id: ++this.id, who, jam, st: 'antre', t: 0, sabar: this.sabar, seed: Math.floor(this.rnd() * 1e6), pc: -1, ...o }; this.antre.push(a); this.ev('datang', { c: a });
  }
  get depan() { const c = this.antre[0]; return c && !this.tamu && c.t > JALAN && (c.st === 'antre' || c.st === 'bayar') ? c : null; }   // yang sedang dilayani
  tutupTamu(st) { this.tamu.st = st; this.tamu.t = 0; }

  step(dt) {
    if (this.over) return; this.t += dt; const c = this.cfg, tutup = !this.endless && this.t > PANJANG - 14;
    if (this.endless) { const k = Math.min(1, this.t / 480); c.jeda = 6.4 - 3.9 * k; this.sabar = (21 - 13 * k) * (this.up.ac ? 1.3 : 1); c.hang = .3 + .3 * k; c.rusuh = .5 + .4 * k; if (!this.jadwal.length) this.jadwal.push([this.pick(['guru', 'emak', 'emak', 'padam']), this.t + 24 + this.rnd() * 22]); }
    else if (this.t >= PANJANG) return this.akhir(this.money >= this.target ? 'menang' : 'kurang');
    if (c.turnamen && !this.turnamen && this.t > PANJANG / 2) { this.turnamen = true; this.ev('turnamen'); }
    if (this.jadwal.length && this.t > this.jadwal[0][1] && !this.tamu && !this.padam) { const [k] = this.jadwal.shift(); if (k === 'padam') { this.padam = { t: 0, sekring: [0, 1, 2].map(() => this.rnd() < .75 ? 0 : 1) }; this.padam.sekring[Math.floor(this.rnd() * 3)] = 0; this.ev('padam'); } else if (this.t < PANJANG - 18 || this.endless) this.undang(k); }
    if (!tutup && (this.wait -= dt) <= 0 && !this.padam) { if (this.antre.length < 4) this.datang(); else { this.hilang++; this.ev('penuh'); } this.wait = c.jeda * (this.turnamen ? .8 : 1) * (.7 + this.rnd() * .6) * (8 / (4 + this.pc.filter(p => p.ada).length)) ** .4; }
    if (this.padam) { this.padam.t += dt; if (this.padam.t > 7 && !this.padam.marah) { this.padam.marah = true; this.nilai(-1); this.ev('gelap'); } }
    for (const m of this.masak) if (m.t > 0 && (m.t -= dt) <= 0) { m.t = 0; this.ev('matang', { k: m.k }); }
    this.masak = this.masak.filter(m => { if (m.t <= 0 && this.nampan.length < 3) { this.nampan.push(m.k); return false; } return true; });
    this.antre.forEach((a, i) => { a.t += dt; if (this.padam || this.tamu && i === 0) return; if (a.t > JALAN) a.sabar -= dt * (i ? .45 : a.st === 'bayar' ? .7 : 1); });
    for (const a of this.antre.filter(a => a.sabar <= 0)) { this.lepas(a); a.st = 'pulang'; this.hilang++; this.ev('kesal', { c: a }); this.nilai(-1); if (this.over) return; }
    if (this.tamu) this.jaga(dt); for (const p of this.pc) { if (p.rusak > 0) { p.rusak -= dt; if (p.rusak <= 0) { p.rusak = 0; this.ev('beres', { i: p.i }); } } if (p.c) this.main(p, p.c, dt); if (this.over) return; }
  }
  lepas(a) { const i = this.antre.indexOf(a); if (i >= 0) { this.antre.splice(i, 1); if (i === 0 && this.antre[0]) this.antre[0].t = Math.max(this.antre[0].t, 0); } }

  /* ---------- Di depan komputer ---------- */
  main(p, a, dt) {
    a.t += dt;
    if (a.st === 'jalan') { if (a.t >= JALAN) { a.st = 'main'; a.t = 0; this.ev('duduk', { c: a }); } return; }
    if (a.st === 'kabur') { if (a.t >= KABUR) { p.c = null; this.hilang++; this.ev('lolos', { c: a }); this.nilai(-1); } return; }
    if (a.st === 'tagih') { if (a.t > 9 && this.up.jaga) this.bayarNanti(p); else if (a.t > 9) { a.st = 'kabur'; a.t = 0; this.ev('kabur', { c: a }); } return; }
    if (a.st !== 'main' || this.padam) return;
    if (p.hang) { if ((a.tunggu += dt) > 11) { this.uang(-this.tarif(a.jam) / 2); this.pergi(p, 'marah'); this.nilai(-1); p.hang = 0; } return; }
    if (a.rusuh) { if ((a.rusuh += dt) > BANTING) { a.rusuh = 0; p.rusak = 16; this.uang(-5000); this.ev('banting', { c: a, i: p.i }); this.pergi(p, 'marah', true); this.nilai(-1); } return; }
    if (a.mau) { if ((a.tunggu += dt) > 17) { a.mau = null; this.ev('batal', { c: a }); this.nilai(-1); if (this.over) return; } }
    a.sisa -= dt; const f = a.sisa / a.lama; while (a.rencana.length && f < a.rencana[0][1]) { if (a.mau) { a.rencana.shift(); break; } const [k] = a.rencana.shift(); a.tunggu = 0; if (k === 'jajan') { a.mau = this.pick(this.hari === 1 && !this.endless ? ['mie', 'teh'] : ['mie', 'teh', 'gorengan']); this.ev('mau', { c: a }); } else if (k === 'hang') { p.hang = 3; this.ev('hang', { c: a }); return; } else { a.rusuh = .01; this.ev('rusuh', { c: a }); return; } }
    if (a.sisa <= 0) { if (a.nanti) { a.st = 'tagih'; a.t = 0; if (this.rnd() < .6 && !this.up.jaga) { a.st = 'kabur'; this.ev('kabur', { c: a }); } else this.ev('tagih', { c: a }); } else { this.ev('selesai', { c: a }); this.pergi(p, 'puas'); this.nilai(1); } }
  }
  pergi(p, how, broke) { const a = p.c; p.c = null; p.hang = 0; a.st = 'pulang'; a.t = 0; this.ev('pulang', { c: a, how, broke }); }
  isi(a, p) {   // resmi duduk: siapkan kejadian selama main
    const c = this.cfg, l = []; a.lama = a.sisa = LAMA[a.jam]; a.tunggu = 0; if (this.rnd() < c.jajan * (.6 + a.jam * .3)) l.push(['jajan', .35 + this.rnd() * .5]); if (this.rnd() < c.hang * (this.up.net ? .4 : 1)) l.push(['hang', .2 + this.rnd() * .6]); if (a.who === 'gamer' && this.rnd() < c.rusuh) l.push(['rusuh', .12 + this.rnd() * .5]);
    a.rencana = l.sort((x, y) => y[1] - x[1]); a.st = 'jalan'; a.t = 0; p.c = a; this.lepas(a); this.layan++; this.ev('main', { c: a });
  }

  /* ---------- Yang dilakukan pemain ---------- */
  ketuk(i) {   // satu ketukan ke PC, artinya tergantung keadaan
    const p = this.pc[i], a = p.c; if (this.over || this.padam || !p.ada) return '';
    if (a && a.st === 'kabur') { a.st = 'tagih'; a.t = 0; this.bayarNanti(p, true); return 'tangkap'; } if (a && a.st === 'tagih') { this.bayarNanti(p); return 'tagih'; }
    if (p.hang) { p.hang--; this.ev(p.hang ? 'gebrak' : 'nyala', { i, c: a }); if (!p.hang) a.tunggu = 0; return 'gebrak'; }
    if (a && a.rusuh) { a.rusuh = 0; this.ev('tegur', { c: a }); return 'tegur'; }
    if (a && a.mau) { const n = this.nampan.indexOf(a.mau); if (n < 0) return 'belum'; const h = MENU[a.mau][1], tip = a.tunggu < 9 ? 1000 : 0; this.nampan.splice(n, 1); this.uang(h + tip); this.ev('antar', { c: a, k: a.mau, n: h + tip, tip }); a.mau = null; this.nilai(1); return 'antar'; }
    if (a || p.rusak) return ''; const d = this.depan; if (!d || d.st !== 'antre') return 'sepi';
    d.pc = i; if (d.nanti) { this.isi(d, p); return 'pilih'; }
    const h = this.tarif(d.jam), u = this.rnd() < .22 ? h : this.pick([5000, 10000, 20000].filter(x => x > h && x < h + 15000)) || 20000; if (u === h) { this.terima(d, h); return 'pilih'; }
    d.st = 'bayar'; d.harga = h; d.uang = u; const k = u - h, s = new Set([k]); while (s.size < 3) { const x = k + this.pick([-3000, -2000, -1000, 1000, 2000, 3000, 5000]); if (x > 0) s.add(x); } d.pilihan = [...s].sort((x, y) => x - y); this.ev('bayar', { c: d }); return 'pilih';
  }
  terima(a, n) { this.uang(n); if (a.bolos) { this.uang(2000); n += 2000; if (!this.jadwal.some(j => j[0] === 'guru' && j[1] < this.t + 30) && this.rnd() < .55 && this.t < PANJANG - 45) { this.jadwal.push(['guru', this.t + 12 + this.rnd() * 14]); this.jadwal.sort((x, y) => x[1] - y[1]); } } this.dapat += n; this.ev('uang', { c: a, n }); this.isi(a, this.pc[a.pc]); }
  kembali(k) {
    const a = this.antre[0]; if (this.over || this.tamu || !a || a.st !== 'bayar' || !a.pilihan.includes(k)) return; const pas = a.uang - a.harga;
    if (k < pas) { a.sabar -= this.sabar * .3; a.pilihan = a.pilihan.filter(x => x !== k); this.ev('kurangi', { c: a }); return; } if (k > pas) this.ev('rugi', { n: k - pas }); this.terima(a, a.uang - k);
  }
  tolak() { const a = this.depan; if (this.over || !a || a.st !== 'antre') return; this.lepas(a); a.st = 'pulang'; a.t = 0; if (a.bolos) { this.nilai(1); this.ev('tolak', { c: a, baik: true }); } else { this.ev('tolak', { c: a }); this.nilai(-1); } }
  buat(k) { if (this.over || this.masak.length + this.nampan.length >= 3) return false; if (MENU[k][2]) this.masak.push({ k, t: MENU[k][2], full: MENU[k][2] }); else this.nampan.push(k); this.ev('buat', { k }); return true; }
  buang(n) { if (this.nampan[n]) { const [k] = this.nampan.splice(n, 1); this.ev('buang', { k }); } }
  sekring(n) { const p = this.padam; if (!p || p.sekring[n]) return; p.sekring[n] = 1; this.ev('klik'); if (p.sekring.every(Boolean)) { this.padam = null; this.ev('terang'); } }
  bayarNanti(p, lari) { const a = p.c, n = this.tarif(a.jam) + (lari ? 1000 : 0); this.uang(n); this.dapat += n; this.ev(lari ? 'tangkap' : 'lunas', { c: a, n }); this.pergi(p, 'puas'); this.nilai(1); }

  /* ---------- Tamu yang mencari anak ---------- */
  cocok(f) { return this.pc.find(p => p.c && (p.c.st === 'main' || p.c.st === 'jalan') && f(p.c)); }
  undang(who) {
    let ciri = null; if (who === 'emak') { const ada = this.pc.filter(p => p.c && p.c.st === 'main' && p.c.baju !== undefined).map(p => p.c.baju); ciri = ada.length && this.rnd() < .62 ? this.pick(ada) : Math.floor(this.rnd() * 4); }
    this.tamu = { who, ciri, st: 'datang', t: 0, seed: Math.floor(this.rnd() * 1e6) }; this.ev('tamu', { who });
  }
  get dicari() { const g = this.tamu; return g && this.cocok(a => g.who === 'guru' ? a.bolos : a.baju === g.ciri); }
  jaga(dt) {
    const g = this.tamu; g.t += dt;
    if (g.st === 'datang' && g.t > JALAN) { this.tutupTamu('tanya'); this.ev('tanya', { g }); } else if (g.st === 'tanya' && g.t > 9) this.jawab(null);
    else if (g.st === 'pergi' && g.t > 2.2) this.tamu = null;
  }
  jawab(ada) {
    const g = this.tamu; if (this.over || !g || g.st !== 'tanya') return; const p = this.dicari; this.tutupTamu('pergi');
    if (ada && p) { g.kata = 'seret'; this.ev('jujur', { g, c: p.c }); this.pergi(p, 'seret'); this.nilai(1); this.nilai(1); }
    else if (ada) { g.kata = 'kosong'; this.ev('salah', { g }); this.nilai(-1); }
    else if (!p) { g.kata = 'oke'; if (g.who === 'emak') this.uang(3000); this.ev('aman', { g, n: g.who === 'emak' ? 3000 : 0 }); this.nilai(1); }
    else if (ada === false && this.rnd() < .5) { g.kata = 'oke'; this.uang(8000); this.ev('lolosBohong', { g, c: p.c, n: 8000 }); }
    else { g.kata = 'bohong'; this.uang(-10000); this.ev('ketahuan', { g, c: p.c }); this.pergi(p, 'seret'); this.nilai(-1); }
  }
}
