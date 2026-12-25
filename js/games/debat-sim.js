/* Debat Jalanan: aturan bertarung, tanpa gambar. Satuan meter dan detik; x mendatar, y tinggi. */
export const TEPI = 6.2, BADAN = 1.35, WAKTU = 70, DARAH = 1000;
const { abs, min, max, sign, hypot } = Math, cl = (v, a, b) => max(a, min(b, v));

/* Semua tulisan yang muncul saat bertarung ada di sini supaya gampang diganti. */
export const TULISAN = { papan: ['PENJUAL', 'AGAMAAA'], zetsu: 'Ahok juga begini sama gw!', teddy: 'Siap, laksanakan!', mbg: 'Makan bergizi datang!', merah: 'Merah menyala!', gorong: 'Saya cek dulu ke bawah', tol: 'Proyek jalan terus!', banjir: 'Awas, air kiriman!', asam: 'Awas, asam sulfat!', celinguk: 'Mana jawabannya, ya?', susu: 'Susu gratis, rebutan!', uap: 'Dikukus aja, lebih sehat!', petugas: 'Ingat, petugas partai!', metal: 'Salam metal!', map: 'Ini, jabatan baru lagi!', data: 'Big data bilang aman!', lord: 'Mode Lord aktif!', gas: 'Gas tiga kilo, nih!', antre: 'Antre yang rapi, ya!', ledak: 'Awas tabungnya!', orasi: 'Saudara-saudara sekalian!', pemuda: 'Beri aku sepuluh pemuda!', beras: 'Beras satu karung, tangkap!', truk: 'Piye kabare?', traktor: 'Waktunya bajak sawah!', repot: 'Gitu aja kok repot!', humor: 'Mau denger lucu, nggak?', barongsai: 'Barongsai, maju!', kertas: 'Hitungannya sudah pas!', pesawat: 'Tetuko, lepas landas!', nada: 'Lagu baru saya, nih!', awan: 'Saya prihatin...', konser: 'Album baru sudah keluar!' };

/* cd: jeda detik; kata: penjelasan di layar pilih */
export const JURUS = {
  prabowo: [{ id: 'sawit', nama: 'Sawit', cd: 11, tahan: 1, kata: 'Pohon sawit numbuh di depan, jadi tameng' }, { id: 'teddy', nama: 'Teddy', cd: 13, kata: 'Mayor Teddy datang dan mukulin musuh' }, { id: 'mbg', nama: 'MBG', cd: 18, kata: 'Mobil MBG ngebut nabrak musuh' }],
  anies: [{ id: 'banjir', nama: 'Banjir', cd: 8, kata: 'Banjir Jakarta nyeret musuh, bisa dilompati' }, { id: 'papan', nama: 'Papan', cd: 10, tahan: 1, kata: 'Papan gede di depan, serangan nggak tembus' }, { id: 'zetsu', nama: 'Zetsu', cd: 18, kata: '10 zetsu putih nyerbu dari Monas' }],
  ganjar: [{ id: 'dvd', nama: 'DVD', cd: 6, kata: 'Lempar 3 DVD film' }, { id: 'banteng', nama: 'Banteng', cd: 12, kata: 'Banteng hitam mata merah nyeruduk' }, { id: 'merah', nama: 'Merah', cd: 30, kata: '15 detik, tangkisan dan tameng tembus' }],
  jokowi: [{ id: 'sepeda', nama: 'Sepeda', cd: 7, kata: 'Lempar sepeda, mantul sekali' }, { id: 'gorong', nama: 'Gorong', cd: 8, kata: 'Masuk gorong-gorong, nongol di belakang musuh' }, { id: 'tol', nama: 'Tol', cd: 16, kata: 'Jalan tol jatuh dari langit, lengkap sama truknya' }],
  gibran: [{ id: 'asam', nama: 'Asam', cd: 9, kata: 'Tumpahan asam sulfat, yang nginjak kesakitan' }, { id: 'celinguk', nama: 'Celinguk', cd: 11, tahan: 1, kata: 'Nyari jawaban: serangan meleset, musuh pusing' }, { id: 'susu', nama: 'Susu', cd: 16, kata: 'Hujan susu kotak di atas musuh' }],
  megawati: [{ id: 'uap', nama: 'Uap', cd: 8, kata: 'Kukusan nyembur uap panas dari dekat' }, { id: 'petugas', nama: 'Petugas', cd: 14, kata: 'Surat tugas, kendali musuh kebalik 5 detik' }, { id: 'metal', nama: 'Metal', cd: 16, kata: 'Tangan metal raksasa nongol dari tanah' }],
  luhut: [{ id: 'map', nama: 'Map', cd: 7, kata: 'Lempar 4 map jabatan' }, { id: 'data', nama: 'Data', cd: 11, tahan: 1, kata: 'Layar big data di depan, lemparan dibalikin' }, { id: 'lord', nama: 'Lord', cd: 24, kata: 'Badan membesar 10 detik, susah digoyang' }],
  bahlil: [{ id: 'gas', nama: 'Gas', cd: 7, kata: 'Gelindingin gas melon, meledak pas kena' }, { id: 'antre', nama: 'Antre', cd: 11, tahan: 1, kata: 'Antrean warga baris di depan, jadi tameng' }, { id: 'ledak', nama: 'Ledak', cd: 17, kata: '3 tabung meledak beruntun ke arah musuh' }],
  soekarno: [{ id: 'orasi', nama: 'Orasi', cd: 8, kata: 'Suara dari mik jadul, musuh kedorong' }, { id: 'radio', nama: 'Radio', cd: 11, tahan: 1, kata: 'Radio kayu gede di depan, jadi tameng' }, { id: 'pemuda', nama: 'Pemuda', cd: 18, kata: '10 pemuda nyerbu bareng' }],
  soeharto: [{ id: 'beras', nama: 'Beras', cd: 7, kata: 'Lempar sekarung beras, mantul sekali' }, { id: 'truk', nama: 'Truk', cd: 11, tahan: 1, kata: 'Bak truk "Piye kabare?" jadi tameng' }, { id: 'traktor', nama: 'Traktor', cd: 17, kata: 'Traktor sawah ngebajak musuh' }],
  gusdur: [{ id: 'repot', nama: 'Repot', cd: 6, kata: 'Tulisan gede terbang nimpuk musuh' }, { id: 'humor', nama: 'Humor', cd: 13, kata: 'Ngelawak, musuh ketawa sampai nggak bisa gerak' }, { id: 'barongsai', nama: 'Barongsai', cd: 17, kata: 'Barongsai loncat-loncat nyeruduk musuh' }],
  habibie: [{ id: 'kertas', nama: 'Kertas', cd: 7, kata: '4 pesawat kertas yang ngejar musuh' }, { id: 'rumus', nama: 'Rumus', cd: 11, tahan: 1, kata: 'Papan tulis penuh rumus, jadi tameng' }, { id: 'pesawat', nama: 'N-250', cd: 18, kata: 'Pesawat terbang rendah nyamber musuh' }],
  sby: [{ id: 'nada', nama: 'Gitar', cd: 8, kata: '5 not balok naik turun dari gitar' }, { id: 'awan', nama: 'Prihatin', cd: 13, kata: 'Awan mendung ngikutin musuh, bikin lambat' }, { id: 'konser', nama: 'Konser', cd: 17, kata: 'Speaker konser jatuh dari langit' }]
};
/* laju lari, kuat pukulan, tahan badan */
export const SIFAT = { prabowo: [3.5, 1.02, 1.04], anies: [3.85, 1.04, 1.04], ganjar: [3.95, .98, .98], jokowi: [4.25, 1.02, 1.02], gibran: [4.05, .99, .98], megawati: [3.9, 1.07, 1.07], luhut: [3.7, 1, .99], bahlil: [4.05, 1.05, 1.06], soekarno: [4, 1.04, 1.03], soeharto: [3.75, 1.04, 1.05], gusdur: [3.95, 1.11, 1.12], habibie: [4.3, 1.04, 1.04], sby: [3.7, 1.03, 1.03] };
export const TINGKAT = [{ nama: 'Santai', mikir: .36, awas: .4, galak: .5, sakit: .85 }, { nama: 'Normal', mikir: .24, awas: .62, galak: .72, sakit: 1 }, { nama: 'Sadis', mikir: .17, awas: .8, galak: .88, sakit: 1.08 }];
/* benda bergerak: lebar setengah, bawah, atas, luka, laju, umur, terpental? */
const BENDA = {
  mbg: { w: 1.25, a: 0, b: 1.7, luka: 165, v: 11, umur: 1.7, jatuh: 1 }, banjir: { w: .75, a: 0, b: .95, luka: 105, v: 6.4, umur: 2.3, jatuh: 1 }, zetsu: { w: .32, a: 0, b: 1.2, luka: 23, v: 6.6, umur: 2.6 },
  dvd: { w: .24, a: -.2, b: .2, luka: 39, v: 9.8, umur: 1.6 }, banteng: { w: .85, a: 0, b: 1.45, luka: 140, v: 8.4, umur: 2, jatuh: 1 }, sepeda: { w: .5, a: -.35, b: .35, luka: 112, v: 7.6, umur: 2.4, jatuh: 1 },
  map: { w: .24, a: -.2, b: .2, luka: 27, v: 9.4, umur: 1.6 }, gas: { w: .32, a: 0, b: .55, luka: 115, v: 7.2, umur: 2.2, jatuh: 1 }, petugas: { w: .3, a: -.25, b: .25, luka: 60, v: 9.6, umur: 1.7 },
  pemuda: { w: .32, a: 0, b: 1.2, luka: 24, v: 6.6, umur: 2.6 }, beras: { w: .42, a: -.3, b: .3, luka: 108, v: 7.2, umur: 2.4, jatuh: 1 }, traktor: { w: 1.05, a: 0, b: 1.5, luka: 150, v: 7.6, umur: 2.4, jatuh: 1 }, repot: { w: .62, a: -.42, b: .42, luka: 104, v: 7.6, umur: 1.9, jatuh: 1 },
  barongsai: { w: .95, a: 0, b: 1.4, luka: 150, v: 7.6, umur: 2.2, jatuh: 1 }, kertas: { w: .22, a: -.16, b: .16, luka: 28, v: 8, umur: 1.9 }, pesawat: { w: 1.4, a: 0, b: 1.6, luka: 165, v: 13, umur: 1.5, jatuh: 1 }, nada: { w: .2, a: -.22, b: .22, luka: 18, v: 7.4, umur: 1.9 }
};
/* serangan yang menimpa satu tempat: kapan kena, jarak, luka */
const AREA = { tol: { saat: .8, jauh: 1.25, luka: 175, umur: 1.9 }, metal: { saat: .7, jauh: 1, luka: 165, umur: 1.7, naik: 6.4 }, konser: { saat: .8, jauh: 1.2, luka: 165, umur: 1.9 }, tabung: { saat: .5, jauh: 1.05, luka: 135, umur: .52 } }, LEMPAR = ['dvd', 'sepeda', 'zetsu', 'pemuda', 'map', 'gas', 'petugas', 'beras', 'repot', 'kertas', 'nada'], ORANG = ['zetsu', 'pemuda'];
const PUKUL = [{ lama: .3, kena: .11, luka: 27, jauh: 1.12 }, { lama: .3, kena: .11, luka: 29, jauh: 1.16 }, { lama: .46, kena: .18, luka: 46, jauh: 1.3, jatuh: 1 }];

export class Laga {
  constructor(a, b, tingkat = 1, acak = Math.random) { this.acak = acak; this.tingkat = TINGKAT[tingkat]; this.ids = [a, b]; this.menang = [0, 0]; this.ronde = 0; this.mulai(); }
  mulai() {
    this.ronde++; this.t = 0; this.sisa = WAKTU; this.benda = []; this.ev = []; this.usai = 0; this.pemenang = -1; this.nomor = 0;
    this.o = this.ids.map((id, i) => ({ id, i, x: i ? 2.2 : -2.2, y: 0, vx: 0, vy: 0, arah: i ? -1 : 1, darah: DARAH, aksi: '', at: 0, lama: 0, cd: [0, 0, 0], kebal: 0, jaga: 100, kombo: 0, komboT: 0, kenaan: 0, merah: 0, lord: 0, balik: 0, licin: 0, mendung: 0, niat: { gerak: 0, tangkis: false }, sifat: SIFAT[id], pikir: .5, dg: 0 }));
  }
  bilang(jenis, d = {}) { this.ev.push({ jenis, ...d }); }
  bebas(f) { return !f.aksi || f.aksi === 'tangkis'; }
  set(f, aksi, lama = 0) { f.aksi = aksi; f.at = 0; f.lama = lama; }
  /* ---------- Perintah ---------- */
  lompat(f) { if (this.bebas(f) && f.y === 0) { f.vy = 7.4; f.y = .01; f.aksi = ''; this.bilang('lompat', { i: f.i }); } }
  pukul(f) {
    if (f.aksi.startsWith('pukul') && f.at > f.lama * .45) { f.antre = 1; return; } if (!this.bebas(f)) return;
    f.kombo = f.komboT > 0 ? (f.kombo + 1) % 3 : 0; const p = PUKUL[f.kombo]; f.sudah = 0; f.antre = 0; this.set(f, 'pukul' + (f.kombo + 1), p.lama / (f.merah > 0 ? 1.15 : 1)); this.bilang('ayun', { i: f.i });
  }
  jurus(f, n) {
    const j = JURUS[f.id][n]; if (!this.bebas(f) || f.cd[n] > 0 || f.y > 0) return false; const l = this.o[1 - f.i]; f.arah = sign(l.x - f.x) || f.arah; f.cd[n] = j.cd; const s = f.arah;
    const buat = (jenis, d) => this.benda.push({ jenis, no: ++this.nomor, i: f.i, arah: s, t: 0, tunda: 0, x: f.x, y: 0, ...d });
    this.set(f, j.id, { sawit: .5, papan: .5, teddy: .45, mbg: .6, banjir: .6, zetsu: .75, dvd: .55, banteng: .6, merah: .7, sepeda: .5, gorong: 1, tol: .7, asam: .5, celinguk: 1.1, susu: .6, uap: .95, petugas: .5, metal: .7, map: .66, data: .5, lord: .7, gas: .5, antre: .5, ledak: .7, orasi: .95, radio: .5, pemuda: .75, beras: .5, truk: .5, traktor: .6, repot: .5, humor: .9, barongsai: .6, kertas: .66, rumus: .5, pesawat: .6, nada: .85, awan: .6, konser: .7 }[j.id]); this.bilang('jurus', { i: f.i, id: j.id });
    const tb = { sawit: [190, 5], papan: [270, 5.5], data: [200, 4.8], antre: [235, 5], radio: [235, 5], truk: [250, 5], rumus: [225, 5] }[j.id]; if (tb) buat(j.id, { tembok: 1, x: cl(f.x + s * 1.15, -TEPI, TEPI), nyawa: tb[0], umur: tb[1], tunda: .14 });
    else if (j.id === 'teddy') buat('teddy', { x: f.x - s * 1.6, umur: 4.2, tunda: .2, pukulan: 4, jeda: 0 });
    else if (j.id === 'mbg') buat('mbg', { x: f.x - s * 5, tunda: .3 });
    else if (j.id === 'banteng') buat('banteng', { x: f.x - s * 3, tunda: .3 });
    else if (j.id === 'banjir') buat('banjir', { x: f.x + s * .6, tunda: .3 });
    else if (j.id === 'traktor' || j.id === 'barongsai') buat(j.id, { x: f.x - s * 3.6, tunda: .3 });
    else if (j.id === 'pesawat') buat(j.id, { x: f.x - s * 6, tunda: .35 });
    else if (ORANG.includes(j.id)) for (let k = 0; k < 10; k++) buat(j.id, { x: f.x - s * (2.2 + (k % 3) * .4), tunda: .35 + k * .13, z: ((k * 7) % 5 - 2) * .32, ke: k });
    else if (j.id === 'dvd') for (let k = 0; k < 3; k++) buat('dvd', { x: f.x + s * .5, y: [1.0, .55, 1.25][k], tunda: .14 + k * .13 });
    else if (j.id === 'kertas') for (let k = 0; k < 4; k++) buat('kertas', { x: f.x + s * .5, y: [1.1, .8, 1.35, .95][k], tunda: .12 + k * .14, ke: k });
    else if (j.id === 'nada') for (let k = 0; k < 5; k++) buat('nada', { x: f.x + s * .5, y: .85, tunda: .12 + k * .15, ke: k });
    else if (j.id === 'repot') buat('repot', { x: f.x + s * .7, y: .95, tunda: .2 });
    else if (j.id === 'awan') buat('awan', { x: l.x, y: 1.98, tunda: .25, jeda: .3 });
    else if (j.id === 'sepeda' || j.id === 'beras') buat(j.id, { x: f.x + s * .4, y: 1.3, vy: 2.6, tunda: .2 });
    else if (j.id === 'tol' || j.id === 'metal' || j.id === 'konser') buat(j.id, { x: l.x, area: 1, tunda: 0 });
    else if (j.id === 'ledak') for (let k = 0; k < 3; k++) buat('tabung', { x: cl(f.x + s * (1.5 + k * 1.55), -TEPI - .5, TEPI + .5), area: 1, tunda: .25 + k * .26, ke: k });
    else if (j.id === 'asam') buat('asam', { x: cl(f.x + s * 2, -TEPI, TEPI), tunda: .3, jeda: 0 });
    else if (j.id === 'susu') for (let k = 0; k < 9; k++) buat('susu', { x: l.x + (((k * 5) % 9) - 4) * .36, y: 5, tunda: .35 + k * .11, z: ((k * 4) % 3 - 1) * .22, ke: k });
    else if (j.id === 'uap' || j.id === 'orasi') buat(j.id, { x: f.x + s * .55, tunda: .18, jeda: 0, ke: 0 });
    else if (j.id === 'map') for (let k = 0; k < 4; k++) buat('map', { x: f.x + s * .5, y: [1, .5, 1.2, .7][k], tunda: .12 + k * .14, ke: k });
    else if (j.id === 'petugas') buat('petugas', { x: f.x + s * .5, y: .95, tunda: .18 });
    else if (j.id === 'gas') buat('gas', { x: f.x + s * .5, tunda: .2 });
    else if (j.id === 'celinguk') f.kebal = 1.1;
    else if (j.id === 'lord') f.lord = 10.7;
    else if (j.id === 'merah') f.merah = 15.7;
    return true;
  }
  /* ---------- Kena ---------- */
  hantam(f, luka, arah, o = {}) {   // arah: arah dorongan
    const p = this.o[1 - f.i]; const tembus = p.merah > 0; if ((f.kebal > 0 && !(tembus && f.aksi === 'celinguk')) || f.aksi === 'jatuh' || f.aksi === 'bangun' || this.usai) return false;
    luka *= p.sifat[1] / f.sifat[2] * (tembus ? 1.2 : 1) * (p.lord > 0 ? 1.1 : 1) * (p.i === 1 ? this.tingkat.sakit : 1) * max(.55, 1 - f.kenaan * .07);
    if (tembus && (f.aksi === 'celinguk' || (f.aksi === 'tangkis' && f.arah === -arah))) { f.kebal = 0; this.bilang('tembus', { i: f.i, x: f.x + f.arah * .4, y: f.y + .8 }); }
    else if (f.aksi === 'tangkis' && f.arah === -arah) { f.darah = max(1, f.darah - luka * .12); f.jaga -= luka * .42; f.vx = arah * 2.2; this.bilang('tangkis', { x: f.x + f.arah * .4, y: f.y + .8 }); if (f.jaga <= 0) { f.jaga = 60; this.set(f, 'pusing', 1.25); this.bilang('jebol', { i: f.i }); } return true; }
    f.darah = max(0, f.darah - luka); f.kenaan++; this.bilang('kena', { i: f.i, luka, x: f.x - arah * .15, y: f.y + .85, keras: !!o.jatuh });
    if (f.lord > 0 && f.darah > 0 && f.aksi !== 'pusing' && !o.jatuh) { f.vx = arah * .6; return true; }
    if (o.jatuh || f.kenaan >= 7 || f.darah <= 0) { this.set(f, 'jatuh', 1); f.vx = arah * (o.dorong || 3.6); f.vy = o.naik || 3.4; f.y = max(f.y, .01); f.arahJatuh = arah; }
    else { this.set(f, 'kena', .32); f.vx = arah * (o.dorong || 1.5); }
    return true;
  }
  /* luka kecil yang tidak menghentikan gerak */
  gores(f, luka) { if (f.kebal > 0 || f.aksi === 'jatuh' || f.aksi === 'bangun' || this.usai) return; const p = this.o[1 - f.i]; f.darah = max(0, f.darah - luka * p.sifat[1] / f.sifat[2] * (p.i === 1 ? this.tingkat.sakit : 1)); this.bilang('kena', { i: f.i, luka, x: f.x, y: .25, keras: false }); if (f.darah <= 0) { this.set(f, 'jatuh', 1); f.vy = 3; f.y = .01; f.arahJatuh = p.arah; } }
  /* tembok musuh yang ada di antara dua titik */
  tembok(i, x0, x1) { let d = null; for (const b of this.benda) if (b.tembok && b.i !== i && b.t >= b.tunda && b.nyawa > 0 && (b.x - x0) * (b.x - x1) <= 0 && (!d || abs(b.x - x0) < abs(d.x - x0))) d = b; return d; }
  rusak(b, luka) { if (this.o[1 - b.i].merah > 0) { b.nyawa = 0; this.bilang('tembus', { i: b.i, x: b.x, y: 1 }); } else b.nyawa -= luka; b.goyang = .25; this.bilang(b.nyawa <= 0 ? 'hancur' : 'tahan', { x: b.x, y: 1, apa: b.jenis }); }
  /* ---------- Satu langkah ---------- */
  langkah(dt) {
    this.t += dt; if (this.usai) this.usai += dt; else this.sisa = max(0, this.sisa - dt); const [A, B] = this.o;
    for (const f of this.o) this.orang(f, dt);
    if (A.y < .9 && B.y < .9 && !this.sembunyi(A) && !this.sembunyi(B) && A.aksi !== 'jatuh' && B.aksi !== 'jatuh') { const d = B.x - A.x, k = .62 - abs(d); if (k > 0) { const s = sign(d) || 1; A.x = cl(A.x - s * k / 2, -TEPI, TEPI); B.x = cl(B.x + s * k / 2, -TEPI, TEPI); } }
    for (const b of this.benda) this.gerak(b, dt); this.benda = this.benda.filter(b => !b.habis);
    if (!this.usai && (A.darah <= 0 || B.darah <= 0 || this.sisa <= 0)) { this.waktuHabis = this.sisa <= 0 && A.darah > 0 && B.darah > 0; this.pemenang = A.darah === B.darah ? -1 : A.darah > B.darah ? 0 : 1; if (this.pemenang >= 0) this.menang[this.pemenang]++; this.usai = .001; this.bilang('usai', { i: this.pemenang }); }
  }
  sembunyi(f) { return f.aksi === 'gorong' && f.at > .18 && f.at < .62; }
  orang(f, dt) {
    const l = this.o[1 - f.i], n = f.niat; f.at += dt; f.kebal = max(0, f.kebal - dt); f.komboT = max(0, f.komboT - dt); f.merah = max(0, f.merah - dt); f.lord = max(0, f.lord - dt); f.balik = max(0, f.balik - dt); f.licin = max(0, f.licin - dt); f.mendung = max(0, f.mendung - dt); for (let k = 0; k < 3; k++) f.cd[k] = max(0, f.cd[k] - dt); if (f.aksi !== 'tangkis') f.jaga = min(100, f.jaga + dt * 16);
    if (this.usai && this.pemenang === f.i && f.y === 0 && this.bebas(f) && this.usai > .5) this.set(f, 'menang', 9);
    if (this.bebas(f) && !this.usai) {
      if (f.y === 0) f.arah = sign(l.x - f.x) || f.arah; f.kenaan = 0;
      if (n.tangkis && f.y === 0) { if (f.aksi !== 'tangkis') this.set(f, 'tangkis'); f.vx = 0; } else { f.aksi = ''; f.vx = n.gerak * (f.balik > 0 ? -1 : 1) * f.sifat[0] * (f.merah > 0 ? 1.2 : 1) * (f.licin > 0 ? .6 : 1) * (f.mendung > 0 ? .62 : 1) * (n.gerak * f.arah < 0 ? .82 : 1); }
    } else if (f.y === 0) f.vx *= Math.exp(-dt * (f.aksi === 'jatuh' ? 5 : 8));
    if (f.aksi.startsWith('pukul')) { const p = PUKUL[+f.aksi[5] - 1]; f.vx = f.at < p.kena ? f.arah * 1.8 : f.vx * .8; if (!f.sudah && f.at >= p.kena) { f.sudah = 1; const jx = f.x + f.arah * p.jauh, w = this.tembok(f.i, f.x, jx); if (w) this.rusak(w, p.luka * 1.3); else if ((l.x - f.x) * f.arah > -.2 && abs(l.x - f.x) < p.jauh && abs(l.y - f.y) < 1.1 && !this.sembunyi(l)) this.hantam(l, p.luka, f.arah, { jatuh: p.jatuh }); } }
    if (f.aksi === 'celinguk' && f.at > .4 && !f.pindah) { f.pindah = 1; if (abs(l.x - f.x) < 3 && l.y < 1 && !this.tembok(f.i, f.x, l.x) && ['', 'kena'].includes(l.aksi.replace(/^pukul\d$/, '')) && l.kebal <= 0) { this.set(l, 'pusing', 1.15); this.bilang('bingung', { i: l.i }); } }
    if (f.aksi === 'humor' && f.at > .4 && !f.pindah) { f.pindah = 1; if (abs(l.x - f.x) < 4.2 && l.kebal <= 0 && !['jatuh', 'bangun'].includes(l.aksi) && !this.sembunyi(l) && l.y < 1) { l.y = l.vy = 0; this.gores(l, 55); if (l.darah > 0) { this.set(l, 'pusing', 1.5); l.ngakak = 1.5; } this.bilang('ngakak', { i: l.i }); } }
    if (f.ngakak) f.ngakak = max(0, f.aksi === 'pusing' ? f.ngakak - dt : 0);
    if (f.aksi === 'gorong') { if (f.at > .4 && !f.pindah) { f.pindah = 1; f.x = cl(l.x - l.arah * .85, -TEPI, TEPI); f.arah = sign(l.x - f.x) || 1; this.bilang('nongol', { x: f.x }); } if (f.at > .66 && f.pindah === 1) { f.pindah = 2; if (abs(l.x - f.x) < 1.35 && l.y < 1.2) this.hantam(l, 108, f.arah, { jatuh: 1 }); } }
    if (f.lama && f.at >= f.lama && f.aksi !== 'tangkis') {
      const dulu = f.aksi; f.pindah = 0;
      if (dulu === 'jatuh') { if (f.y > 0 || f.darah <= 0) f.at = f.lama; else { this.set(f, 'bangun', .38); f.kebal = .95; } }
      else { f.aksi = ''; if (dulu.startsWith('pukul')) { f.komboT = .38; if (dulu === 'pukul3') f.komboT = 0; else if (f.antre) this.pukul(f); } }
    }
    const x0 = f.x; f.x = cl(f.x + f.vx * dt, -TEPI, TEPI); const w = this.tembok(f.i, x0, f.x + sign(f.vx) * .42); if (w && f.vx) f.x = w.x - sign(f.vx) * .43;
    if (f.y > 0) { f.vy -= 19 * dt; f.y += f.vy * dt; if (f.y <= 0) { f.y = 0; f.vy = 0; this.bilang('mendarat', { x: f.x, keras: f.aksi === 'jatuh' }); } }
  }
  gerak(b, dt) {
    b.t += dt; if (b.goyang) b.goyang = max(0, b.goyang - dt); if (b.t < b.tunda) return; const l = this.o[1 - b.i], u = b.t - b.tunda, B = BENDA[b.jenis], p0 = this.o[b.i];
    if (!b.muncul) { b.muncul = 1; this.bilang('muncul', { apa: b.jenis, x: b.x, i: b.i }); if (b.tembok && abs(l.x - b.x) < .7 && l.y < 1) this.hantam(l, 45, b.arah, { dorong: 4 }); if (b.jenis === 'susu') b.x += (l.x - b.x) * .25; }
    if (b.tembok) { if (u > b.umur || b.nyawa <= 0) b.habis = 1; return; }
    if (b.area) { const A = AREA[b.jenis]; if (!b.jatuh && u > A.saat) { b.jatuh = 1; this.bilang('gedebum', { x: b.x, apa: b.jenis }); if (abs(l.x - b.x) < A.jauh && (l.y < 1.6 || !A.naik) && !this.sembunyi(l)) this.hantam(l, A.luka, sign(l.x - b.x) || b.arah, { jatuh: 1, dorong: A.naik ? 1.6 : 3, naik: A.naik }); for (const w of this.benda) if (w.tembok && w.i !== b.i && abs(w.x - b.x) < A.jauh + .15) this.rusak(w, A.luka); } if (u > A.umur) b.habis = 1; return; }
    if (b.jenis === 'asam') { if (u > 4.2) { b.habis = 1; return; } b.jeda -= dt; if (abs(l.x - b.x) < .95 && l.y < .12 && !this.usai) { l.licin = .25; if (b.jeda <= 0) { b.jeda = .4; this.gores(l, 24); } } return; }
    if (b.jenis === 'awan') { if (u > 4.5 || this.usai) { b.habis = 1; return; } b.x += (l.x - b.x) * min(1, dt * 4.5); if (abs(l.x - b.x) < .7) { l.mendung = .2; b.jeda -= dt; if (b.jeda <= 0) { b.jeda = .5; this.gores(l, 11); } } return; }
    if (b.jenis === 'orasi') { if (u > .8 || p0.aksi !== 'orasi') { b.habis = 1; return; } b.jeda -= dt; if (b.jeda <= 0) { b.jeda = .2; b.ke++; const w = this.tembok(b.i, p0.x, p0.x + b.arah * 3.3), d = (l.x - p0.x) * b.arah; if (w) this.rusak(w, 30); else if (d > 0 && d < 3.3 && l.y < 1.3) this.hantam(l, 33, b.arah, { jatuh: b.ke >= 4, dorong: 2.6 }); } return; }
    if (b.jenis === 'uap') { if (u > .8 || p0.aksi !== 'uap') { b.habis = 1; return; } b.jeda -= dt; if (b.jeda <= 0) { b.jeda = .15; b.ke++; const w = this.tembok(b.i, p0.x, p0.x + b.arah * 2.7), d = (l.x - p0.x) * b.arah; if (w) this.rusak(w, 30); else if (d > 0 && d < 2.7 && l.y < 1.2) this.hantam(l, 27, b.arah, { jatuh: b.ke >= 5, dorong: 1.3 }); } return; }
    if (b.jenis === 'susu') { b.y -= 9.5 * dt; if (!b.sudah && abs(l.x - b.x) < .46 && b.y < l.y + BADAN && b.y > l.y - .2 && !this.sembunyi(l) && this.hantam(l, 40, sign(l.x - b.x) || b.arah, { dorong: .5, jatuh: b.ke === 8 })) b.y = min(b.y, 0); if (b.y <= .1) { b.habis = 1; this.bilang('buyar', { x: b.x, y: max(.15, b.y), apa: 'susu' }); } return; }
    if (b.jenis === 'teddy') {
      if (u > b.umur || b.pukulan <= 0) { b.habis = 1; return; } b.jeda -= dt; b.at = (b.at || 0) + dt; const d = l.x - b.x, s = sign(d) || b.arah, w = this.tembok(b.i, b.x, b.x + s * .7); b.arah = s; b.lari = 0;
      if (abs(d) < .85 || w) { if (b.jeda <= 0) { b.jeda = .42; b.at = 0; b.pukulan--; if (w) this.rusak(w, 40); else if (l.y < 1) this.hantam(l, 31, s, { jatuh: b.pukulan === 0 }); } } else { b.lari = 1; b.x += s * 5 * dt; } return;
    }
    const x0 = b.x; b.x += b.arah * B.v * dt; if (b.jenis === 'kertas') b.y += (l.y + .8 - b.y) * min(1, dt * 3); if (b.jenis === 'nada') b.y = .85 + .42 * Math.sin(u * 7 + b.ke); if (b.jenis === 'sepeda' || b.jenis === 'beras') { b.vy -= 11 * dt; b.y += b.vy * dt; if (b.y < .38 && b.vy < 0) { b.y = .38; b.vy = b.pantul ? 1.5 : 4.4; b.pantul = 1; this.bilang('pantul', { x: b.x }); } }
    const w = this.tembok(b.i, x0, b.x + b.arah * B.w); if (w) { const n = w.nyawa; if (w.jenis === 'data' && !(this.o[b.i].merah > 0) && LEMPAR.includes(b.jenis) && !ORANG.includes(b.jenis)) { this.rusak(w, B.luka * .4); b.i = w.i; b.arah = -b.arah; b.x = w.x + b.arah * (B.w + .1); b.t = b.tunda; b.sudah = 0; this.bilang('pantul', { x: b.x }); return; } this.rusak(w, B.luka); const mr = this.o[b.i].merah > 0; if ((B.luka <= n && !mr) || !['mbg', 'banteng', 'traktor', 'barongsai', 'pesawat'].includes(b.jenis)) { b.habis = 1; this.bilang('buyar', { x: b.x, y: b.y + (B.a + B.b) / 2, apa: b.jenis }); return; } b.lemah = mr ? 1 : 1 - n / B.luka; }
    const tk = l.aksi === 'tangkis' && l.arah === -b.arah && !(p0.merah > 0); if (!b.sudah && abs(l.x - b.x) < B.w + .26 && l.y < b.y + B.b && l.y + BADAN > b.y + B.a && !this.sembunyi(l)) { if (this.hantam(l, B.luka * (b.lemah || 1), b.arah, { jatuh: B.jatuh || b.ke === 9, dorong: { mbg: 7, banteng: 6, banjir: 5.5, zetsu: 1, pemuda: 1, traktor: 6.5, barongsai: 6, pesawat: 7 }[b.jenis] })) { b.sudah = 1; if (b.jenis === 'petugas' && !tk) { l.balik = 5; this.bilang('balik', { i: l.i }); } if (LEMPAR.includes(b.jenis)) { b.habis = 1; this.bilang('buyar', { x: b.x, y: b.y + (B.a + B.b) / 2, apa: b.jenis }); } } }
    if (u > B.umur || abs(b.x) > TEPI + 5) b.habis = 1;
  }
  /* ---------- Otak lawan ---------- */
  otak(f, dt, g = this.tingkat) {
    f.pikir -= dt; if (f.pikir > 0 || this.usai) { if (this.usai) f.niat = { gerak: 0, tangkis: false }; return; } const R = this.acak, l = this.o[1 - f.i], d = abs(l.x - f.x), ke = sign(l.x - f.x) || 1, J = JURUS[f.id], n = { gerak: 0, tangkis: false }; f.pikir = g.mikir * (.75 + R() * .5); f.niat = n;
    /* bahaya yang mendekat */
    let b0 = null, tb = .75; for (const b of this.benda) if (b.i !== f.i && !b.tembok && !b.sudah) { if (b.area || b.jenis === 'susu') { if (!b.jatuh && abs(b.x - f.x) < (b.area ? AREA[b.jenis].jauh + .35 : .6)) { b0 = b; tb = 0; } continue; } if (b.jenis === 'asam') { if (abs(b.x - f.x) < 1.35 && R() < g.awas && f.y === 0) { n.gerak = ke; this.lompat(f); return; } continue; } if (b.jenis === 'awan') continue; if (b.jenis === 'uap' || b.jenis === 'orasi') { if (d < 3.3 && tb > .3) { b0 = b; tb = .1; } continue; } const jr = (f.x - b.x) * b.arah; if (jr < -.4) continue; const w = b.jenis === 'teddy' ? jr / 5 : max(0, b.tunda - b.t) + jr / BENDA[b.jenis].v; if (w < tb) { tb = w; b0 = b; } }
    if (b0 && R() < g.awas) {
      if (b0.area || b0.jenis === 'susu') { n.gerak = f.x > b0.x ? (f.x > TEPI - 1.5 ? -1 : 1) : (f.x < -TEPI + 1.5 ? 1 : -1); f.pikir = .3; return; }
      const tm = l.merah > 0 ? -1 : J.findIndex(j => j.tahan); if (tm >= 0 && !f.cd[tm] && tb > .18 && R() < .6 && this.jurus(f, tm)) return;
      if (['banjir', 'sepeda', 'dvd', 'map', 'gas', 'petugas', 'beras', 'nada'].includes(b0.jenis) && tb < .4 && R() < .6) { this.lompat(f); return; } if (l.merah > 0) { n.gerak = -ke; if (R() < .5) this.lompat(f); return; } n.tangkis = true; f.pikir = max(f.pikir, .28); return;
    }
    if (l.aksi.startsWith('pukul') && d < 1.5 && R() < g.awas * .75) { if (l.merah > 0) n.gerak = -ke; else n.tangkis = true; f.pikir = .3; return; }
    const w = this.tembok(f.i, f.x, l.x);
    if (R() < g.galak * .55 && l.aksi !== 'jatuh') { const bisa = J.map((j, k) => k).filter(k => !f.cd[k] && ({ sawit: d < 2.6 && l.aksi, papan: d < 2.6 && l.aksi, teddy: !w, mbg: d > 1.2, banjir: d < 5, zetsu: d > 1.5, dvd: d > 1.6 && !w, banteng: d > 1.2, merah: 1, sepeda: d > 1.6 && !w, gorong: d > 1.3 || w, tol: 1, asam: d < 3.4, celinguk: d < 2.7 && !w && !l.kebal, susu: 1, uap: d < 2.3 && !w, petugas: d > 1.2 && !w && !l.balik, metal: 1, map: d > 1.6 && !w, data: d < 2.6 && l.aksi, lord: 1, gas: d > 1.4 && !w, antre: d < 2.6 && l.aksi, ledak: d > .9 && d < 5.2, orasi: d < 2.9 && !w, radio: d < 2.6 && l.aksi, pemuda: d > 1.5, beras: d > 1.4 && !w, truk: d < 2.6 && l.aksi, traktor: d > 1.2, repot: d > 1.4 && !w, humor: d < 3.9 && !l.kebal, barongsai: d > 1.2, kertas: d > 1.6 && !w, rumus: d < 2.6 && l.aksi, pesawat: 1, nada: d > 1.5 && !w, awan: 1, konser: 1 }[J[k].id])); if (bisa.length && this.jurus(f, bisa[R() * bisa.length | 0])) return; }
    if (w && abs(w.x - f.x) < 1.1) { if (R() < g.galak * .6) this.pukul(f); else n.gerak = -ke; return; }
    if (d < 1.12) { if (l.aksi === 'jatuh' || l.aksi === 'bangun') n.gerak = R() < .5 ? -ke : 0; else if (R() < g.galak) { this.pukul(f); f.antre = 1; } else n.gerak = R() < .5 ? -ke : 0; }
    else if (R() < .1) this.lompat(f), n.gerak = ke; else n.gerak = R() < .55 + g.galak * .42 ? ke : R() < .5 ? -ke : 0;
  }
}
void hypot;
