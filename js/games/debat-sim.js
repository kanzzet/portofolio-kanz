/* Debat Jalanan: aturan bertarung, tanpa gambar. Satuan meter dan detik; x mendatar, y tinggi. */
export const TEPI = 6.2, BADAN = 1.35, WAKTU = 70, DARAH = 1000;
const { abs, min, max, sign, hypot } = Math, cl = (v, a, b) => max(a, min(b, v));

/* Semua tulisan yang muncul saat bertarung ada di sini supaya gampang diganti. */
export const TULISAN = { papan: ['PENJUAL', 'AGAMAAA'], zetsu: 'Ahok juga begini sama gw!', teddy: 'Siap, laksanakan!', mbg: 'Makan bergizi datang!', merah: 'Merah menyala!', gorong: 'Saya cek dulu ke bawah', tol: 'Proyek jalan terus!', banjir: 'Awas, air kiriman!' };

/* cd: jeda detik; kata: penjelasan di layar pilih */
export const JURUS = {
  prabowo: [{ id: 'sawit', nama: 'Sawit', cd: 11, tahan: 1, kata: 'Pohon sawit numbuh di depan, jadi tameng' }, { id: 'teddy', nama: 'Teddy', cd: 13, kata: 'Mayor Teddy datang dan mukulin musuh' }, { id: 'mbg', nama: 'MBG', cd: 18, kata: 'Mobil MBG ngebut nabrak musuh' }],
  anies: [{ id: 'banjir', nama: 'Banjir', cd: 8, kata: 'Banjir Jakarta nyeret musuh, bisa dilompati' }, { id: 'papan', nama: 'Papan', cd: 10, tahan: 1, kata: 'Papan gede di depan, serangan nggak tembus' }, { id: 'zetsu', nama: 'Zetsu', cd: 18, kata: '10 zetsu putih nyerbu dari Monas' }],
  ganjar: [{ id: 'dvd', nama: 'DVD', cd: 6, kata: 'Lempar 3 DVD film' }, { id: 'banteng', nama: 'Banteng', cd: 12, kata: 'Banteng hitam mata merah nyeruduk' }, { id: 'merah', nama: 'Merah', cd: 25, kata: 'Mode merah 15 detik, pukulan lebih sakit' }],
  jokowi: [{ id: 'sepeda', nama: 'Sepeda', cd: 7, kata: 'Lempar sepeda, mantul sekali' }, { id: 'gorong', nama: 'Gorong', cd: 8, kata: 'Masuk gorong-gorong, nongol di belakang musuh' }, { id: 'tol', nama: 'Tol', cd: 16, kata: 'Jalan tol jatuh dari langit, lengkap sama truknya' }]
};
/* laju lari, kuat pukulan, tahan badan */
export const SIFAT = { prabowo: [3.45, .99, 1.02], anies: [3.85, 1.04, 1.04], ganjar: [4, 1.02, 1.02], jokowi: [4.25, 1.02, 1.02] };
export const TINGKAT = [{ nama: 'Santai', mikir: .36, awas: .4, galak: .5, sakit: .85 }, { nama: 'Normal', mikir: .24, awas: .62, galak: .72, sakit: 1 }, { nama: 'Sadis', mikir: .17, awas: .8, galak: .88, sakit: 1.08 }];
/* benda bergerak: lebar setengah, bawah, atas, luka, laju, umur, terpental? */
const BENDA = {
  mbg: { w: 1.25, a: 0, b: 1.7, luka: 165, v: 11, umur: 1.7, jatuh: 1 }, banjir: { w: .75, a: 0, b: .95, luka: 105, v: 6.4, umur: 2.3, jatuh: 1 }, zetsu: { w: .32, a: 0, b: 1.2, luka: 23, v: 6.6, umur: 2.6 },
  dvd: { w: .24, a: -.2, b: .2, luka: 39, v: 9.8, umur: 1.6 }, banteng: { w: .85, a: 0, b: 1.45, luka: 140, v: 8.4, umur: 2, jatuh: 1 }, sepeda: { w: .5, a: -.35, b: .35, luka: 112, v: 7.6, umur: 2.4, jatuh: 1 }
};
const PUKUL = [{ lama: .3, kena: .11, luka: 27, jauh: 1.12 }, { lama: .3, kena: .11, luka: 29, jauh: 1.16 }, { lama: .46, kena: .18, luka: 46, jauh: 1.3, jatuh: 1 }];

export class Laga {
  constructor(a, b, tingkat = 1, acak = Math.random) { this.acak = acak; this.tingkat = TINGKAT[tingkat]; this.ids = [a, b]; this.menang = [0, 0]; this.ronde = 0; this.mulai(); }
  mulai() {
    this.ronde++; this.t = 0; this.sisa = WAKTU; this.benda = []; this.ev = []; this.usai = 0; this.pemenang = -1; this.nomor = 0;
    this.o = this.ids.map((id, i) => ({ id, i, x: i ? 2.2 : -2.2, y: 0, vx: 0, vy: 0, arah: i ? -1 : 1, darah: DARAH, aksi: '', at: 0, lama: 0, cd: [0, 0, 0], kebal: 0, jaga: 100, kombo: 0, komboT: 0, kenaan: 0, merah: 0, niat: { gerak: 0, tangkis: false }, sifat: SIFAT[id], pikir: .5, dg: 0 }));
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
    this.set(f, j.id, { sawit: .5, papan: .5, teddy: .45, mbg: .6, banjir: .6, zetsu: .75, dvd: .55, banteng: .6, merah: .7, sepeda: .5, gorong: 1, tol: .7 }[j.id]); this.bilang('jurus', { i: f.i, id: j.id });
    if (j.id === 'sawit' || j.id === 'papan') buat(j.id, { tembok: 1, x: cl(f.x + s * 1.15, -TEPI, TEPI), nyawa: j.id === 'papan' ? 270 : 190, umur: j.id === 'papan' ? 5.5 : 5, tunda: .14 });
    else if (j.id === 'teddy') buat('teddy', { x: f.x - s * 1.6, umur: 4.2, tunda: .2, pukulan: 4, jeda: 0 });
    else if (j.id === 'mbg') buat('mbg', { x: f.x - s * 5, tunda: .3 });
    else if (j.id === 'banteng') buat('banteng', { x: f.x - s * 3, tunda: .3 });
    else if (j.id === 'banjir') buat('banjir', { x: f.x + s * .6, tunda: .3 });
    else if (j.id === 'zetsu') for (let k = 0; k < 10; k++) buat('zetsu', { x: f.x - s * (2.2 + (k % 3) * .4), tunda: .35 + k * .13, z: ((k * 7) % 5 - 2) * .32, ke: k });
    else if (j.id === 'dvd') for (let k = 0; k < 3; k++) buat('dvd', { x: f.x + s * .5, y: [1.0, .55, 1.25][k], tunda: .14 + k * .13 });
    else if (j.id === 'sepeda') buat('sepeda', { x: f.x + s * .4, y: 1.3, vy: 2.6, tunda: .2 });
    else if (j.id === 'tol') buat('tol', { x: l.x, umur: 1.9, tunda: 0 });
    else if (j.id === 'merah') f.merah = 15.7;
    return true;
  }
  /* ---------- Kena ---------- */
  hantam(f, luka, arah, o = {}) {   // arah: arah dorongan
    const p = this.o[1 - f.i]; if (f.kebal > 0 || f.aksi === 'jatuh' || f.aksi === 'bangun' || this.usai) return false;
    luka *= p.sifat[1] / f.sifat[2] * (p.merah > 0 ? 1.4 : 1) * (p.i === 1 ? this.tingkat.sakit : 1) * max(.55, 1 - f.kenaan * .07);
    if (f.aksi === 'tangkis' && f.arah === -arah) { f.darah = max(1, f.darah - luka * .12); f.jaga -= luka * .42; f.vx = arah * 2.2; this.bilang('tangkis', { x: f.x + f.arah * .4, y: f.y + .8 }); if (f.jaga <= 0) { f.jaga = 60; this.set(f, 'pusing', 1.25); this.bilang('jebol', { i: f.i }); } return true; }
    f.darah = max(0, f.darah - luka); f.kenaan++; this.bilang('kena', { i: f.i, luka, x: f.x - arah * .15, y: f.y + .85, keras: !!o.jatuh });
    if (o.jatuh || f.kenaan >= 7 || f.darah <= 0) { this.set(f, 'jatuh', 1); f.vx = arah * (o.dorong || 3.6); f.vy = 3.4; f.y = max(f.y, .01); f.arahJatuh = arah; }
    else { this.set(f, 'kena', .32); f.vx = arah * (o.dorong || 1.5); }
    return true;
  }
  /* tembok musuh yang ada di antara dua titik */
  tembok(i, x0, x1) { let d = null; for (const b of this.benda) if (b.tembok && b.i !== i && b.t >= b.tunda && b.nyawa > 0 && (b.x - x0) * (b.x - x1) <= 0 && (!d || abs(b.x - x0) < abs(d.x - x0))) d = b; return d; }
  rusak(b, luka) { b.nyawa -= luka; b.goyang = .25; this.bilang(b.nyawa <= 0 ? 'hancur' : 'tahan', { x: b.x, y: 1, apa: b.jenis }); }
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
    const l = this.o[1 - f.i], n = f.niat; f.at += dt; f.kebal = max(0, f.kebal - dt); f.komboT = max(0, f.komboT - dt); f.merah = max(0, f.merah - dt); for (let k = 0; k < 3; k++) f.cd[k] = max(0, f.cd[k] - dt); if (f.aksi !== 'tangkis') f.jaga = min(100, f.jaga + dt * 16);
    if (this.usai && this.pemenang === f.i && f.y === 0 && this.bebas(f) && this.usai > .5) this.set(f, 'menang', 9);
    if (this.bebas(f) && !this.usai) {
      if (f.y === 0) f.arah = sign(l.x - f.x) || f.arah; f.kenaan = 0;
      if (n.tangkis && f.y === 0) { if (f.aksi !== 'tangkis') this.set(f, 'tangkis'); f.vx = 0; } else { f.aksi = ''; f.vx = n.gerak * f.sifat[0] * (f.merah > 0 ? 1.2 : 1) * (n.gerak * f.arah < 0 ? .82 : 1); }
    } else if (f.y === 0) f.vx *= Math.exp(-dt * (f.aksi === 'jatuh' ? 5 : 8));
    if (f.aksi.startsWith('pukul')) { const p = PUKUL[+f.aksi[5] - 1]; f.vx = f.at < p.kena ? f.arah * 1.8 : f.vx * .8; if (!f.sudah && f.at >= p.kena) { f.sudah = 1; const jx = f.x + f.arah * p.jauh, w = this.tembok(f.i, f.x, jx); if (w) this.rusak(w, p.luka * 1.3); else if ((l.x - f.x) * f.arah > -.2 && abs(l.x - f.x) < p.jauh && abs(l.y - f.y) < 1.1 && !this.sembunyi(l)) this.hantam(l, p.luka, f.arah, { jatuh: p.jatuh }); } }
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
    b.t += dt; if (b.goyang) b.goyang = max(0, b.goyang - dt); if (b.t < b.tunda) return; const l = this.o[1 - b.i], u = b.t - b.tunda, B = BENDA[b.jenis];
    if (!b.muncul) { b.muncul = 1; this.bilang('muncul', { apa: b.jenis, x: b.x, i: b.i }); if (b.tembok && abs(l.x - b.x) < .7 && l.y < 1) this.hantam(l, 45, b.arah, { dorong: 4 }); }
    if (b.tembok) { if (u > b.umur || b.nyawa <= 0) b.habis = 1; return; }
    if (b.jenis === 'tol') { if (!b.jatuh && u > .8) { b.jatuh = 1; this.bilang('gedebum', { x: b.x }); if (abs(l.x - b.x) < 1.25 && !this.sembunyi(l)) this.hantam(l, 175, sign(l.x - b.x) || b.arah, { jatuh: 1, dorong: 3 }); for (const w of this.benda) if (w.tembok && w.i !== b.i && abs(w.x - b.x) < 1.4) this.rusak(w, 175); } if (u > b.umur) b.habis = 1; return; }
    if (b.jenis === 'teddy') {
      if (u > b.umur || b.pukulan <= 0) { b.habis = 1; return; } b.jeda -= dt; b.at = (b.at || 0) + dt; const d = l.x - b.x, s = sign(d) || b.arah, w = this.tembok(b.i, b.x, b.x + s * .7); b.arah = s; b.lari = 0;
      if (abs(d) < .85 || w) { if (b.jeda <= 0) { b.jeda = .42; b.at = 0; b.pukulan--; if (w) this.rusak(w, 40); else if (l.y < 1) this.hantam(l, 31, s, { jatuh: b.pukulan === 0 }); } } else { b.lari = 1; b.x += s * 5 * dt; } return;
    }
    const x0 = b.x; b.x += b.arah * B.v * dt; if (b.jenis === 'sepeda') { b.vy -= 11 * dt; b.y += b.vy * dt; if (b.y < .38 && b.vy < 0) { b.y = .38; b.vy = b.pantul ? 1.5 : 4.4; b.pantul = 1; this.bilang('pantul', { x: b.x }); } }
    const w = this.tembok(b.i, x0, b.x + b.arah * B.w); if (w) { const n = w.nyawa; this.rusak(w, B.luka); if (B.luka <= n || !['mbg', 'banteng'].includes(b.jenis)) { b.habis = 1; this.bilang('buyar', { x: b.x, y: b.y + (B.a + B.b) / 2, apa: b.jenis }); return; } b.lemah = 1 - n / B.luka; }
    if (!b.sudah && abs(l.x - b.x) < B.w + .26 && l.y < b.y + B.b && l.y + BADAN > b.y + B.a && !this.sembunyi(l)) { if (this.hantam(l, B.luka * (b.lemah || 1), b.arah, { jatuh: B.jatuh || b.ke === 9, dorong: { mbg: 7, banteng: 6, banjir: 5.5, zetsu: 1 }[b.jenis] })) { b.sudah = 1; if (['dvd', 'sepeda', 'zetsu'].includes(b.jenis)) { b.habis = 1; this.bilang('buyar', { x: b.x, y: b.y + (B.a + B.b) / 2, apa: b.jenis }); } } }
    if (u > B.umur || abs(b.x) > TEPI + 5) b.habis = 1;
  }
  /* ---------- Otak lawan ---------- */
  otak(f, dt, g = this.tingkat) {
    f.pikir -= dt; if (f.pikir > 0 || this.usai) { if (this.usai) f.niat = { gerak: 0, tangkis: false }; return; } const R = this.acak, l = this.o[1 - f.i], d = abs(l.x - f.x), ke = sign(l.x - f.x) || 1, J = JURUS[f.id], n = { gerak: 0, tangkis: false }; f.pikir = g.mikir * (.75 + R() * .5); f.niat = n;
    /* bahaya yang mendekat */
    let b0 = null, tb = .75; for (const b of this.benda) if (b.i !== f.i && !b.tembok && !b.sudah) { if (b.jenis === 'tol') { if (!b.jatuh && abs(b.x - f.x) < 1.6) { b0 = b; tb = 0; } continue; } const jr = (f.x - b.x) * b.arah; if (jr < -.4) continue; const w = b.jenis === 'teddy' ? jr / 5 : max(0, b.tunda - b.t) + jr / BENDA[b.jenis].v; if (w < tb) { tb = w; b0 = b; } }
    if (b0 && R() < g.awas) {
      if (b0.jenis === 'tol') { n.gerak = f.x > b0.x ? (f.x > TEPI - 1.5 ? -1 : 1) : (f.x < -TEPI + 1.5 ? 1 : -1); f.pikir = .3; return; }
      const tm = J.findIndex(j => j.tahan); if (tm >= 0 && !f.cd[tm] && tb > .18 && R() < .6 && this.jurus(f, tm)) return;
      if (['banjir', 'sepeda', 'dvd'].includes(b0.jenis) && tb < .4 && R() < .6) { this.lompat(f); return; } n.tangkis = true; f.pikir = max(f.pikir, .28); return;
    }
    if (l.aksi.startsWith('pukul') && d < 1.5 && R() < g.awas * .75) { n.tangkis = true; f.pikir = .3; return; }
    const w = this.tembok(f.i, f.x, l.x);
    if (R() < g.galak * .55 && l.aksi !== 'jatuh') { const bisa = J.map((j, k) => k).filter(k => !f.cd[k] && ({ sawit: d < 2.6 && l.aksi, papan: d < 2.6 && l.aksi, teddy: !w, mbg: d > 1.2, banjir: d < 5, zetsu: d > 1.5, dvd: d > 1.6 && !w, banteng: d > 1.2, merah: 1, sepeda: d > 1.6 && !w, gorong: d > 1.3 || w, tol: 1 }[J[k].id])); if (bisa.length && this.jurus(f, bisa[R() * bisa.length | 0])) return; }
    if (w && abs(w.x - f.x) < 1.1) { if (R() < g.galak * .6) this.pukul(f); else n.gerak = -ke; return; }
    if (d < 1.12) { if (l.aksi === 'jatuh' || l.aksi === 'bangun') n.gerak = R() < .5 ? -ke : 0; else if (R() < g.galak) { this.pukul(f); f.antre = 1; } else n.gerak = R() < .5 ? -ke : 0; }
    else if (R() < .1) this.lompat(f), n.gerak = ke; else n.gerak = R() < .55 + g.galak * .42 ? ke : R() < .5 ? -ke : 0;
  }
}
void hypot;
