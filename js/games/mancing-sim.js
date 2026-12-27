/* Otak Mancing Nusantara tanpa gambar: isi alam, ikan yang berenang, tarik-tarikan, harga, dan pesanan. */
import { IKAN, PER_ID, ZONA } from './mancing-data.js?v=1';
const { min, max, abs, sin, cos, hypot, atan2, sqrt, PI } = Math;
export const cl = (v, a, b) => max(a, min(b, v));
export const bagianHari = j => j >= 5 && j < 10 ? 'p' : j >= 10 && j < 15 ? 's' : j >= 15 && j < 19 ? 'o' : 'm';
const putarKe = (a, b, k) => { let d = (b - a) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return a + cl(d, -k, k); };

/* ---------- isi alam: tumbuh pelan, dimakan pemangsa, berkurang kalau dipancing ---------- */
export const alamBaru = () => Object.fromEntries(IKAN.map(i => [i.id, i.isi]));
export function tumbuh(pop, jam) {
  for (let sisa = jam; sisa > 0; sisa -= 1) {
    const d = min(1, sisa);
    for (const i of IKAN) {
      if (i.legenda) { pop[i.id] = min(1, pop[i.id] + d / 60); continue; } /* sudah dilepas: balik lagi 2 hari lebih */
      let p = pop[i.id];
      p += d * (.055 * p * (1 - p / i.isi) + .012 * i.isi * (1 - p / i.isi));
      if (i.mangsa) { /* pemangsa lapar kalau mangsanya habis */
        const cukup = i.mangsa.reduce((a, m) => a + pop[m] / PER_ID[m].isi, 0) / i.mangsa.length;
        p -= d * .03 * p * max(0, .45 - cukup);
        for (const m of i.mangsa) pop[m] = max(1, pop[m] - d * .006 * pop[m] * p / i.isi);
      }
      pop[i.id] = cl(p, 1, i.isi);
    }
  }
}
export function ramai(pop, zona) { let a = 0, b = 0; for (const i of IKAN) if (i.zona === zona && !i.legenda) { a += pop[i.id] / i.isi; b++; } return a / b; }

/* seberapa mau ikan ini makan sekarang: 0..1 lebih */
export function minat(i, { jam, hujan, umpan, untung = 0 }) {
  const cocokJam = i.jam.includes(bagianHari(jam)), cocokUmpan = i.umpan.includes(umpan);
  if (i.legenda) return cocokJam && cocokUmpan && (i.hujan === 2 ? hujan : i.hujan === -1 ? !hujan : true) ? .8 : 0;
  return (cocokUmpan ? 1 : umpan === 3 ? .75 : .24) * (cocokJam ? 1 : .2) * (hujan && i.hujan ? 1.5 : 1) * (hujan ? 1.1 : 1) * (1 + untung * (i.kelas - 1) * .12);
}
const GENG = { wader: 2.5, kembung: 2.5, badut: 2.5, tongkol: 2.5, kepe: 1.6 }; /* yang datang berombongan dipilih lebih jarang */
export function pilihIkan(pop, zona, k, acak = Math.random) {
  const calon = IKAN.filter(i => i.zona === zona).map(i => [i, i.legenda ? (minat(i, k) && pop[i.id] >= 1 ? 4.5 : 0) : pop[i.id] ** .6 / (GENG[i.id] || 1) * (i.jam.includes(bagianHari(k.jam)) ? 1 : .2) * (k.umpan === 3 ? sqrt(i.kelas) : 1) * (hujanCocok(i, k) ? 1.5 : 1)]);
  let r = acak() * calon.reduce((a, c) => a + c[1], 0); for (const [i, b] of calon) if ((r -= b) <= 0) return i; return calon[0][0];
}
const hujanCocok = (i, k) => k.hujan && i.hujan === 1;
export function berat(i, acak = Math.random) { const u = acak(), v = acak(); return i.kg[0] + (i.kg[1] - i.kg[0]) * (u * .55 + u * v * v * .45); }
export const ukuran = (i, kg) => cl((kg - i.kg[0]) / (i.kg[1] - i.kg[0]), 0, 1);
export const harga = (i, kg) => Math.round(i.harga * (.65 + 1.1 * ukuran(i, kg)) / 100) * 100;
/* panjang bayangan di dunia */
export const panjang = (i, kg) => cl(.42 * kg ** .27 + .2, .42, 3.4);

/* ---------- ikan yang kelihatan di sekitar pemain ---------- */
export class Kolam {
  /* tinggi(x,z): dasar air (negatif = air). zona(x,z): nama tempat */
  constructor(tinggi, zona, kabar = () => {}) { this.tinggi = tinggi; this.zona = zona; this.kabar = kabar; this.ikan = []; this.tunggu = 0; this.id = 0; }
  air(x, z, dalam = -.42) { return this.tinggi(x, z) < dalam; }
  lahir(x, z, k, pop, sp) {
    const zn = this.zona(x, z), i = sp || pilihIkan(pop, zn, k); if (i.legenda && this.ikan.some(f => f.i === i)) return null; const kg = berat(i), rombong = !sp && GENG[i.id] === 2.5 ? 2 + Math.random() * 3 | 0 : i.id === 'kepe' && !sp ? 2 : 1, a = Math.random() * 6.28; let buat = null;
    for (let n = 0; n < rombong; n++) { const px = x + (n ? Math.random() - .5 : 0) * 1.6, pz = z + (n ? Math.random() - .5 : 0) * 1.6; if (!this.air(px, pz)) continue; const w = n ? berat(i) : kg; buat = { id: ++this.id, i, kg: w, l: panjang(i, w), x: px, z: pz, a, mau: a, v: .3, fase: Math.random() * 6, mode: 'renang', t: Math.random() * 3, lapar: 6 + Math.random() * 20, muncul: 0, bosan: 0, geng: rombong > 1 ? this.id - n : 0 }; this.ikan.push(buat); }
    return buat;
  }
  /* px,pz: pemain. ribut: pemain lari atau kapal ngebut. kail: {x,z,umpan} atau null */
  maju(dt, px, pz, k, pop, { ribut = 0, kail = null, r = 17, hindar = 0, ox = px, oz = pz } = {}) {
    this.tunggu -= dt;
    for (let n = this.ikan.length - 1; n >= 0; n--) { const f = this.ikan[n]; if (f.hilang || f.mode !== 'kena' && hypot(f.x - px, f.z - pz) > r + 7) this.ikan.splice(n, 1); else if (f.mode === 'renang' && hypot(f.x - px, f.z - pz) > r * .8 && !f.i.jam.includes(bagianHari(k.jam)) && Math.random() < dt * .3) f.hilang = 1; }
    Object.assign(this, { hindar, ox, oz });
    if (this.tunggu <= 0) { this.tunggu = .12;
      if (this.ikan.length < 34) for (let c = 0; c < 4; c++) { const a = Math.random() * 6.28, d = (this.awal ? r * .55 : 2.5) + Math.random() * (this.awal ? r * .5 : r - 3), x = px + cos(a) * d, z = pz + sin(a) * d; if (!this.air(x, z, -.5)) continue; const zn = this.zona(x, z); let sama = 0; for (const f of this.ikan) if (hypot(f.x - x, f.z - z) < 5) sama++; if (sama < 1 + 5 * ramai(pop, zn)) this.lahir(x, z, k, pop); } }
    this.awal = this.awal || this.ikan.length > 14;
    for (const f of this.ikan) this.gerak(f, dt, px, pz, k, pop, ribut, kail);
  }
  gerak(f, dt, px, pz, k, pop, ribut, kail) {
    f.muncul = min(1, f.muncul + dt * 1.2); f.t -= dt; f.lapar -= dt; f.bosan -= dt; if (f.mode === 'kena') return;
    let laju = .35 + f.l * .22, belok = 1.6; const jp = hypot(f.x - this.ox, f.z - this.oz);
    if (ribut && jp < 3.4 + ribut && f.mode !== 'kabur') this.kabur(f, this.ox, this.oz);
    if (jp < this.hindar && f.mode === 'renang') { f.mau = atan2(f.z - this.oz, f.x - this.ox); f.t = .5; laju = 1.3; belok = 4; }
    if (f.mode === 'renang') {
      if (f.t <= 0) { f.t = 1.2 + Math.random() * 3; f.mau = f.a + (Math.random() - .5) * 2.4; if (f.geng) { const t = this.ikan.find(o => o.geng === f.geng && o !== f); if (t) f.mau = hypot(t.x - f.x, t.z - f.z) > 1.1 ? atan2(t.z - f.z, t.x - f.x) : t.a; } }
      if (f.i.mangsa && f.lapar <= 0) { let d0 = 6, m = null; for (const o of this.ikan) if (f.i.mangsa.includes(o.i.id) && o.mode !== 'kena') { const d = hypot(o.x - f.x, o.z - f.z); if (d < d0) { d0 = d; m = o; } } if (m) { f.mode = 'buru'; f.buru = m; f.t = 4; } else f.lapar = 3; }
    }
    if (f.mode === 'buru') { const o = f.buru, d = hypot(o.x - f.x, o.z - f.z); f.mau = atan2(o.z - f.z, o.x - f.x); laju = 2.6; belok = 5; if (d < 2.4 && o.mode !== 'kabur') this.kabur(o, f.x, f.z);
      if (d < .35 + f.l * .3) { o.hilang = 1; pop[o.i.id] = max(1, pop[o.i.id] - 1); f.mode = 'renang'; f.lapar = 40 + Math.random() * 40; f.t = 1; this.kabar('makan', f, o); } else if (f.t <= 0 || o.hilang) { f.mode = 'renang'; f.lapar = 10; } }
    if (f.mode === 'kabur') { laju = 2.5 + f.l * .4; belok = 7; if (f.t <= 0) { f.mode = 'renang'; f.bosan = 2.5; } }
    if (f.mode === 'incar') { if (!kail) { f.mode = 'renang'; f.t = 0; } else { const d = hypot(kail.x - f.x, kail.z - f.z), h = f.l * .5 + .1; f.mau = atan2(kail.z - f.z, kail.x - f.x); belok = 4; laju = d > h + 1.2 ? 1.5 : d > h ? .55 : 0; if (d <= h + .06) f.sampai = 1; else if (f.sampai) laju = .9; if (f.mundur > 0) { f.mundur -= dt; laju = -.7; } } }
    f.a = putarKe(f.a, f.mau, belok * dt); f.v += (laju - f.v) * min(1, dt * 5);
    const nx = f.x + cos(f.a) * f.v * dt, nz = f.z + sin(f.a) * f.v * dt, depan = .35 + f.l * .5, s = f.v < 0 ? -1 : 1;
    if (this.air(nx + cos(f.a) * depan * s, nz + sin(f.a) * depan * s, -.3) || f.mode === 'incar' && this.air(nx, nz, -.2)) { f.x = nx; f.z = nz; f.buntu = 0; }
    else { f.buntu = (f.buntu || 0) + 1; f.v *= .5; f.mau = f.a + (f.id % 2 ? 1.3 : -1.3); f.a = putarKe(f.a, f.mau, 6 * dt); f.t = .6; if (f.mode === 'buru') f.mode = 'renang'; if (f.buntu > 240) f.hilang = 1; }
    f.fase += dt * (3 + abs(f.v) * 5);
  }
  kabur(f, x, z) { f.mode = 'kabur'; f.t = .9 + Math.random() * .7; f.mau = atan2(f.z - z, f.x - x) + (Math.random() - .5) * .7; f.sampai = 0; }
  /* pelampung jatuh: yang persis di bawahnya kaget */
  cemplung(x, z) { for (const f of this.ikan) if (hypot(f.x - x, f.z - z) < .55 + f.l * .3) this.kabur(f, x, z); }
}

/* ---------- menunggu gigitan ---------- */
export class Tunggu {
  constructor(kolam, x, z, k, pop) { Object.assign(this, { kolam, x, z, k, pop, t: 0, cek: .5, ikan: null, colek: 0, jeda: 0, fase: 'sepi', batas: 0 });
    /* syarat penunggu terpenuhi: kadang dia datang sendiri */
    const l = IKAN.find(i => i.legenda && i.zona === kolam.zona(x, z)); if (l && pop[l.id] >= 1 && minat(l, k) && Math.random() < .22 + (k.untung || 0) * .04) { this.tamu = kolam.ikan.find(f => f.i === l && f.mode === 'renang' && hypot(f.x - x, f.z - z) < 11); if (this.tamu) this.cek = 1.4; else for (let n = 0; n < 16; n++) { const a = Math.random() * 6.28, px = x + cos(a) * 5, pz = z + sin(a) * 5; if (kolam.air(px, pz, -.6)) { this.tamu = kolam.lahir(px, pz, k, pop, l); if (this.tamu) this.cek = 1.4; break; } } } }
  maju(dt) {
    this.t += dt; const { kolam, x, z, k, pop } = this;
    if (this.fase === 'sepi') { this.cek -= dt; if (this.cek > 0) return null; this.cek = .45; const jauh = 3.2 + min(5, this.t * .5); let pilih = null, d0 = 1e9; if (this.tamu) { if (this.tamu.mode === 'renang' && !this.tamu.hilang) { pilih = this.tamu; d0 = -1; } this.tamu = null; }
      for (const f of kolam.ikan) { if (f.mode !== 'renang' || f.bosan > 0) continue; const d = hypot(f.x - x, f.z - z); if (d > jauh) continue; const m = minat(f.i, k); if (Math.random() < m * .5 && d < d0) { d0 = d; pilih = f; } }
      /* kelamaan sepi: satu ikan datang dari jauh supaya tidak bengong */
      if (!pilih && this.t > 5 + (1 - ramai(pop, kolam.zona(x, z))) * 6) for (let n = 0; n < 12 && !pilih; n++) { const a = Math.random() * 6.28, px = x + cos(a) * 4.5, pz = z + sin(a) * 4.5; if (!kolam.air(px, pz)) continue; const i = pilihIkan(pop, kolam.zona(x, z), k); if (Math.random() < minat(i, k) + .1) pilih = kolam.lahir(px, pz, k, pop, i); }
      if (pilih) { this.ikan = pilih; pilih.mode = 'incar'; pilih.sampai = 0; pilih.mundur = 0; this.colek = Math.random() * 3 | 0; this.fase = 'incar'; this.batas = this.t + 9; } return null; }
    const f = this.ikan; if (!f || f.hilang || f.mode !== 'incar') { this.fase = 'sepi'; this.ikan = null; this.cek = .8; return null; }
    if (this.fase === 'incar') { if (this.t > this.batas) { f.mode = 'renang'; f.bosan = 4; this.fase = 'sepi'; return null; } if (!f.sampai || f.mundur > 0) return null; this.jeda += dt; if (this.jeda < .35) return null; this.jeda = 0; if (this.colek-- > 0) { f.mundur = .35 + Math.random() * .4; f.sampai = 0; return 'colek'; } this.fase = 'gigit'; this.sisa = f.i.legenda ? 1.1 : 1.35 - f.i.kuat * .05; return 'gigit'; }
    if (this.fase === 'gigit') { this.sisa -= dt; if (this.sisa <= 0) { kolam.kabur(f, x, z); this.fase = 'sepi'; this.ikan = null; this.cek = 1.2; return 'telat'; } }
    return null;
  }
}

/* ---------- tarik-tarikan ---------- */
export const TARIK = [1.55, 1.9, 2.3, 2.75, 3.3], TAHAN = [1, 1.35, 1.8, 2.4, 3.2], KUAT_SENAR = [3.4, 4.9, 6.6, 8.4, 10.5], JAUH = [6, 6.8, 7.6, 8.6, 10];
export class Lawan {
  constructor(i, kg, jarak, joran, senar, acak = Math.random, tepi = 1.1) { this.tepi = tepi; const u = ukuran(i, kg); Object.assign(this, { i, kg, jarak, awal: jarak, acak, tenaga: i.kuat * (.8 + .4 * u), r: TARIK[joran], s: TAHAN[senar], lebih: 0,  tegang: .3, napas: 1, arah: acak() < .5 ? -1 : 1, fase: 'lari', t: .9 + acak() * .6, kritis: 0, kendor: 0, waktu: 0, hasil: null, lompat: 0, pas: 0 }); /* ikan yang lebih kuat dari senarnya menyentak jauh lebih keras */ this.lebih = max(0, this.tenaga - KUAT_SENAR[senar]); }
  maju(dt, tarik, setir = 0) {
    if (this.hasil) return this.hasil; this.waktu += dt; this.t -= dt; const g = this.tenaga, lemas = .35 + .65 * this.napas;
    if (this.t <= 0) { const a = this.acak;
      if (this.fase === 'lari') { this.fase = 'capek'; this.t = .9 + a() * 1.1 + (1 - this.napas) * .9; }
      else if (this.i.lompat && a() < .4 && this.jarak > 2.2) { this.fase = 'lompat'; this.t = .95; this.lompat++; }
      else { this.fase = 'lari'; this.t = .7 + a() * .9 + g * .05; this.arah = a() < .68 ? -this.arah : this.arah; } }
    const lari = this.fase === 'lari', udara = this.fase === 'lompat', lawan = lari && setir * this.arah < -.35 ? 1 : lari && setir * this.arah > .35 ? -1 : 0;
    const beban = (lari ? .3 + g * .17 : udara ? .8 + g * .16 : .12 + g * .035) * lemas / this.s * (1 + this.lebih * .55) * (lawan > 0 ? .62 : lawan < 0 ? 1.3 : 1);
    if (tarik) this.tegang += dt * (beban + .1 - max(0, this.tegang - .55) * (lari || udara ? 0 : .5)); else this.tegang -= dt * (lari ? .5 : .62);
    this.tegang = cl(this.tegang, 0, 1.05); const pas = this.tegang > .4 && this.tegang < .88; this.pas = pas;
    const kuras = (.028 + .03 * this.r) / (.6 + g * .2) * (tarik ? pas ? 2.1 : 1 : .35) * (lawan > 0 ? 1.5 : 1) / (1 + this.lebih * .5); this.napas = max(0, this.napas - dt * kuras * (1.75 - g * .1));
    if (tarik && !udara) this.jarak -= dt * this.r * (lari ? max(.12, .55 - g * .045 * lemas) : .95) * (pas ? 1.1 : .85) * (1.15 - .035 * g * this.napas); else if (lari && !tarik) this.jarak += dt * (.35 + g * .09) * lemas;
    /* ikan kuat belum bisa didaratkan sebelum capek */
    if (g > 2.5) this.jarak = max(this.jarak, this.tepi - .05 + max(0, this.napas - .12) * g * .55); this.jarak = min(this.jarak, this.awal + 6);
    this.kritis = this.tegang >= 1 ? this.kritis + dt : max(0, this.kritis - dt * 2); this.kendor = this.tegang <= .03 ? this.kendor + dt : 0;
    if (this.kritis > .38) this.hasil = 'putus'; else if (this.kendor > 2.4) this.hasil = 'lepas'; else if (this.jarak <= this.tepi) this.hasil = 'dapat';
    return this.hasil;
  }
}

/* ---------- pesanan warga ---------- */
const WARGA = ['Bu Sri', 'Kakek Darmo', 'Mbak Ayu', 'Pak RT', 'Joko', 'Bu Wati', 'Nek Ijah', 'Ucup'];
export function pesananBaru(perahu, ada = [], acak = Math.random) {
  const boleh = IKAN.filter(i => !i.legenda && i.kelas < 6 && (i.zona !== 'karang' || perahu > 0) && (i.zona !== 'laut' || perahu > 1) && !ada.some(p => p.id === i.id));
  const i = boleh[acak() * boleh.length | 0], n = i.kelas < 3 ? 2 + (acak() * 3 | 0) : i.kelas < 4 ? 1 + (acak() * 2 | 0) : 1, nama = WARGA.filter(w => !ada.some(p => p.nama === w));
  return { id: i.id, n, nama: nama[acak() * nama.length | 0], hadiah: Math.round(i.harga * n * 2.4 / 500) * 500 + 3000 };
}
export { ZONA, IKAN, PER_ID };
