/* Sarung Fight: aturan main. Tanpa gambar dan suara supaya bisa diuji bot. Satuan meter dan detik.
   Sepuluh bocah di satu lapangan, yang terakhir berdiri menang. Terang lampu makin sempit, dan hansip menangkap yang di luar. */
export const LAPANG = 11, MALAM = 30;
export const JURUS = {   // kena: detik sabetan mengenai lawan
  sabet: { lama: .36, kena: .15, sakit: 4.6, jauh: 1.45, busur: 1.25, dorong: 2.2, bebas: .25 }, sabet2: { lama: .36, kena: .15, sakit: 5, jauh: 1.45, busur: 1.25, dorong: 2.4, bebas: .25 }, sabet3: { lama: .56, kena: .26, sakit: 8.5, jauh: 1.65, busur: 1.0, dorong: 6.2, bebas: .5, rebah: 1 }, puter: { lama: .72, sakit: 6, jauh: 1.75, busur: 4, dorong: 3.4 }, ngesot: { lama: .4, laju: 8.2, kebal: .3, jeda: 1.7 }
};
export const BARANG = { kolak: { nama: 'Kolak', efek: 'Darah pulih' }, kurma: { nama: 'Kurma', efek: 'Lari kencang' }, basah: { nama: 'Sarung basah', efek: 'Sabetan makin sakit' }, petasan: { nama: 'Petasan', efek: 'Siap dilempar' } };
/* Tiga lapangan. benda: x, z, jari-jari. semak: tempat ngumpet. lumpur: bikin lambat. rel: jari-jari jalur kereta mini */
export const PETA = {
  kampung: { nama: 'Lapangan Kampung', ket: 'Lega, banyak semak buat ngumpet', lumpur: [], rel: 0,
    benda: [{ id: 'gerobak', x: -5.6, z: -4.4, r: .95 }, { id: 'sumur', x: 5.4, z: -4.9, r: .92 }, { id: 'drum', x: 6.6, z: 3.2, r: .42 }, { id: 'drum', x: 7.35, z: 2.7, r: .42 }, { id: 'pohon', x: -6.9, z: 3.8, r: .5 }, { id: 'bangku', x: .2, z: -7.4, r: .75 }, { id: 'ban', x: -1.9, z: 6.6, r: .5 }],
    semak: [{ x: -3.2, z: 1.5, r: 1.05 }, { x: 3.4, z: 5.6, r: 1.1 }, { x: 2.2, z: -4.9, r: 1.0 }, { x: -7.9, z: -.8, r: 1.1 }, { x: 8.1, z: -1.2, r: 1.1 }] },
  pasar: { nama: 'Pasar Malam', ket: 'Awas ditabrak kereta mini', lumpur: [], rel: 6.7,
    benda: [{ id: 'arumanis', x: -3.4, z: -3.2, r: .8 }, { id: 'odong', x: 3.7, z: -2.6, r: .72 }, { id: 'peti', x: 3.1, z: 3.6, r: .62 }, { id: 'speaker', x: -9.2, z: -2.6, r: .6 }, { id: 'speaker', x: 9.2, z: 2.4, r: .6 }, { id: 'peti', x: -2.2, z: 9.1, r: .62 }, { id: 'tong', x: 2.6, z: -9, r: .42 }],
    semak: [{ x: -3.3, z: 2.7, r: 1.15 }, { x: .9, z: -4.4, r: 1.0 }, { x: 8.9, z: -3.2, r: 1.05 }, { x: -8.6, z: 4, r: 1.05 }] },
  sawah: { nama: 'Sawah Subuh', ket: 'Lumpurnya bikin lari jadi berat', rel: 0, lumpur: [{ x: 1.6, z: -1.6, r: 1.75 }, { x: -4.6, z: 3.6, r: 1.7 }, { x: 5.6, z: 3.8, r: 1.6 }, { x: -3.6, z: -6, r: 1.6 }],
    benda: [{ id: 'kerbau', x: -6.6, z: -2, r: .98 }, { id: 'jerami', x: 5.2, z: -5.2, r: 1.05 }, { id: 'jerami', x: -1.2, z: 7, r: .95 }, { id: 'orangan', x: -1.6, z: -3.6, r: .3 }, { id: 'pedati', x: 7.4, z: .2, r: .95 }, { id: 'batu', x: 2.4, z: 2.8, r: .55 }],
    semak: [{ x: -2.3, z: .9, r: 1.1 }, { x: 2.4, z: 5.9, r: 1.1 }, { x: 1.7, z: -7.6, r: 1.1 }, { x: -7.4, z: 1.5, r: 1.05 }, { x: 8.2, z: -2.8, r: 1.0 }] }
};
/* Jurus khusus tiap bocah. min/max: jarak yang dipilih lawan otomatis untuk memakainya */
export const KHUSUS = {
  ucok: { aksi: 'puter', tombol: 'Puter', nama: 'Puter Sarung', ket: 'Muter sambil nyabet semua yang dekat.', lama: .72, min: 0, max: 1.6 },
  adit: { aksi: 'peci', tombol: 'Peci', nama: 'Peci Bumerang', ket: 'Lempar peci, kena pas pergi dan pas balik.', lama: .5, min: .9, max: 4 },
  gembul: { aksi: 'gedebuk', tombol: 'Gedebuk', nama: 'Gedebuk', ket: 'Lompat lalu nimpa. Yang di sekitar jatuh semua.', lama: 1.0, min: 0, max: 3 },
  kiki: { aksi: 'kilat', tombol: 'Kilat', nama: 'Kaki Kilat', ket: 'Melesat nyabet sampai empat lawan.', lama: .74, min: 0, max: 4.2 },
  dul: { aksi: 'jaring', tombol: 'Jaring', nama: 'Jaring Sarung', ket: 'Lempar sarung, lawan kebungkus dan diam.', lama: .5, min: .8, max: 4.2 },
  jaja: { aksi: 'gledek', tombol: 'Gledek', nama: 'Sabet Gledek', ket: 'Hantam tanah, retakannya lari lurus ke depan.', lama: .72, min: .5, max: 4.8 },
  plontos: { aksi: 'seruduk', tombol: 'Seruduk', nama: 'Seruduk Botak', ket: 'Nyeruduk jauh, yang di jalur mental.', lama: .95, min: 1.1, max: 4.8 },
  udin: { aksi: 'ketapel', tombol: 'Ketapel', nama: 'Ketapel Beruntun', ket: 'Lima tembakan ke lawan terdekat.', lama: .95, min: 1.8, max: 6.5 },
  ninja: { aksi: 'ngilang', tombol: 'Ngilang', nama: 'Ngilang', ket: 'Hilang sebentar. Sabetan pertamanya sakit banget.', lama: .3, min: 0, max: 5.5 },
  jago: { aksi: 'gertak', tombol: 'Gertak', nama: 'Gertak Sambal', ket: 'Teriak sampai lawan pusing, tenaganya naik.', lama: .8, min: 0, max: 2.4 }
};
const NAMA_JURUS = new Set(Object.values(KHUSUS).map(k => k.aksi)), DIAM = new Set(['kena', 'terikat', 'pusing']);
const TERANG = [[0, 10.6], [17, 10.6], [26, 7.4], [36, 7.4], [44, 5], [54, 5], [62, 3.2], [73, 3.2], [81, 1.9], [999, 1.9]];
const { hypot, min, max, abs, PI, atan2, sin, cos, exp } = Math, clamp = (v, a, b) => max(a, min(b, v)), sudut = a => { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; };
export const POIN = r => r === 1 ? 60 : r === 2 ? 35 : r === 3 ? 25 : r <= 5 ? 15 : 8;
/* makin malam lawan makin jago; tiap malam kelima Bang Jago ikut turun */
export function malam(n) { const k = clamp((n - 1) / (MALAM - 1), 0, 1); return { n, lawan: 9, jago: .3 + .4 * k, sakit: .78 + .1 * k, darah: .92 + .16 * k, serbu: n < 3 ? 1 : n < 26 ? 2 : 3, galak: .3 + .6 * k, bosDarah: 1.1 + .35 * k, bos: n % 5 === 0, judul: n === MALAM ? 'Malam takbiran' : n === 17 ? 'Malam Nuzulul Quran' : 'Malam ke-' + n }; }

export class Tarung {
  /* pemain: {id,kuat,gesit,tahan}; lawan: daftar yang sama bentuknya */
  constructor(pemain, lawan, m, acak = Math.random, peta = 'kampung') {
    this.peta = PETA[peta]; this.kereta = this.peta.rel ? { a: acak() * 6.28, laju: 3.3, panjang: 3.3 } : null; this.peluru = [];
    this.m = m; this.acak = acak; this.t = 0; this.acara = []; this.barang = []; this.petasan = []; this.terang = TERANG[0][1]; this.nextBarang = 7; this.selesai = null; this.tengah = { x: 0, z: 0 }; this.pindah = { x: (acak() - .5) * 5, z: (acak() - .5) * 5 }; this.hansip = null;
    const semua = [pemain, ...lawan]; this.orang = semua.map((o, i) => { const a = PI / 2 + i / semua.length * 2 * PI, r = 7.6, bos = o.id === 'jago' && i > 0; return { i, id: o.id, nama: o.nama, aku: i === 0, bos, kuat: .82 + o.kuat * .06, lajuMax: 3.35 + o.gesit * .17, darahMax: (i ? m.darah : 1) * (82 + o.tahan * 6) * (bos ? m.bosDarah : 1), r: bos ? .44 : .34, x: cos(a) * r, z: sin(a) * r, vx: 0, vz: 0, arah: atan2(-cos(a), -sin(a)), darah: 0, tenaga: 0, aksi: '', at: 0, lama: 0, kombo: 0, komboT: 0, kebal: 1, jeda: 0, kesel: 0, tumbang: 0, hidup: true, khusus: KHUSUS[o.id] || KHUSUS.ucok, hilang: 0, ngamuk: 0, lumpur: false, luar: 0, kurma: 0, basah: 0, petasan: 0, kena: 0, serang: null, bunuh: 0, peringkat: 0, sembunyi: false, tampak: 0, arahX: 0, arahZ: 0, dituju: new Set(), ai: i ? { pikir: acak() * .6, mau: null, kiri: acak() < .5 ? 1 : -1, sabar: acak(), belok: 0, mx: 0, mz: 0, lihat: {}, dadu: {} } : null }; });
    for (const o of this.orang) { o.darah = o.darahMax; this.bentur(o); }
  }
  get aku() { return this.orang[0]; }
  get sisa() { return this.orang.filter(o => o.hidup).length; }
  kabar(jenis, d = {}) { this.acara.push({ jenis, ...d }); }
  ambil() { const a = this.acara; this.acara = []; return a; }
  bebas(o) { return o.hidup && !o.tumbang && !o.kesel && (!o.aksi || (o.aksi === 'tahan')); }

  /* ---------- Perintah ---------- */
  sabet(o) {
    if (o.aksi.startsWith('sabet')) { if (o.at > JURUS[o.aksi].bebas - .16) o.antri = 1; return false; } if (!this.bebas(o)) return false;
    if (o.petasan) return this.lempar(o); o.kombo = o.komboT > 0 ? o.kombo % 3 + 1 : 1; this.mulai(o, ['sabet', 'sabet2', 'sabet3'][o.kombo - 1]); this.bidik(o); return true;
  }
  mulai(o, aksi, kuat = 1) { if (o.hilang > 0 && aksi.startsWith('sabet')) { kuat *= 3.6; o.hilang = 0; o.tusuk = 1; } else o.tusuk = 0; o.aksi = aksi; o.at = 0; o.lama = JURUS[aksi]?.lama || 0; o.sudah = new Set(); o.pukul = kuat; o.tampak = .9; o.antri = 0; if (aksi !== 'tahan') this.kabar('ayun', { o, aksi, kuat }); }
  tahan(o) { if (!this.bebas(o) || o.aksi || o.petasan) return false; this.mulai(o, 'tahan'); return true; }
  lepas(o) { if (o.aksi !== 'tahan') return false; const p = clamp((o.at - .25) / .65, 0, 1); o.kombo = 0; this.mulai(o, 'sabet3', 1 + p * .95); this.bidik(o); return true; }
  ngesot(o, x, z) { if (!o.hidup || o.tumbang || o.kesel > .12 || o.jeda > 0 || NAMA_JURUS.has(o.aksi) || o.aksi === 'ngesot') return false; const l = hypot(x, z); if (l > .2) o.arah = atan2(x, z); this.mulai(o, 'ngesot'); o.kebal = max(o.kebal, JURUS.ngesot.kebal); o.jeda = JURUS.ngesot.jeda; o.kesel = 0; return true; }
  jurus(o) {
    if (o.tenaga < 100 || !o.hidup || o.tumbang || o.kesel || o.aksi === 'ngesot' || NAMA_JURUS.has(o.aksi)) return false; const k = o.khusus; o.tenaga = 0; this.mulai(o, k.aksi); o.lama = k.lama; o.hitung = 0; o.kebal = max(o.kebal, .25); o.kombo = 0;
    const e = this.dekat(o, k.max + 1.6, k.aksi === 'seruduk' ? 1.6 : 4); if (e && k.aksi !== 'puter' && k.aksi !== 'ngilang') o.arah = atan2(e.x + e.vx * .22 - o.x, e.z + e.vz * .22 - o.z); if (k.aksi === 'gedebuk') { const d = e ? min(3.1, hypot(e.x - o.x, e.z - o.z)) : 1.6; o.lompat = d / .62; } if (k.aksi === 'ngilang') { o.hilang = 3.4; o.tampak = 0; } if (k.aksi === 'kilat') o.incar = null; return true;
  }
  tembak(o, jenis, arah, w) { this.peluru.push({ jenis, o, x: o.x + sin(arah) * .45, z: o.z + cos(arah) * .45, arah, t: 0, kena: new Set(), balik: false, ...w }); }
  /* yang terjadi selama jurus berjalan */
  jalanJurus(o, dt) {
    const a = o.aksi, k = o.khusus, t = o.at, pas = d => t >= d && t - dt < d, sekitar = (r, f) => { for (const e of this.orang) { if (e === o || !e.hidup) continue; const dx = e.x - o.x, dz = e.z - o.z, d = hypot(dx, dz) || .01; if (d < r + e.r) f(e, dx / d, dz / d, d); } };
    if (a === 'puter') { const n = t / k.lama * 3 | 0; if (n > o.hitung - 1 && o.hitung < 3) { o.hitung++; const h = o.hitung === 3; sekitar(1.8, (e, x, z) => this.hantam(e, o, 5.2, x, z, h ? 7 : 1, h)); } }
    else if (a === 'peci') { if (pas(.2)) this.tembak(o, 'peci', o.arah, { laju: 9.5, jauh: 4.6, r: .55, sakit: 12.5 }); }
    else if (a === 'jaring') { if (pas(.2)) this.tembak(o, 'jaring', o.arah, { laju: 8.6, jauh: 5, r: .7, sakit: 7 }); }
    else if (a === 'gledek') { if (pas(.36)) { this.tembak(o, 'gledek', o.arah, { laju: 13, jauh: 5.8, r: .78, sakit: 17.5 }); this.kabar('retak', { o, arah: o.arah }); } }
    else if (a === 'ketapel') { if (o.hitung < 5 && t > .16 + o.hitung * .15) { o.hitung++; const e = this.dekat(o, 7.5, 2.4); if (e) o.arah = atan2(e.x + e.vx * .3 - o.x, e.z + e.vz * .3 - o.z); this.tembak(o, 'batu', o.arah + (this.acak() - .5) * .14, { laju: 13.5, jauh: 7.5, r: .2, sakit: 5 }); this.kabar('ketapel', { o }); } }
    else if (a === 'gedebuk') { if (t < .62) { o.x += sin(o.arah) * o.lompat * dt; o.z += cos(o.arah) * o.lompat * dt; o.kebal = max(o.kebal, .05); } if (pas(.62)) { this.kabar('gedebuk', { o }); sekitar(2.25, (e, x, z) => this.hantam(e, o, 13, x, z, 6.5, true)); } }
    else if (a === 'gertak') { if (pas(.3)) { o.ngamuk = 5; this.kabar('gertak', { o }); sekitar(3, (e, x, z) => { if (this.hantam(e, o, 4, x, z, 5, false) && e.hidup) this.lumpuh(e, 'pusing', 1.4); }); } }
    else if (a === 'seruduk') { if (t > .16 && t < .82) { const e = this.dekat(o, 4, .8); if (e) o.arah += clamp(sudut(atan2(e.x - o.x, e.z - o.z) - o.arah), -1.6 * dt, 1.6 * dt); o.vx = sin(o.arah) * 8; o.vz = cos(o.arah) * 8; sekitar(.62, (q, x, z) => { if (!o.sudah.has(q)) { o.sudah.add(q); this.hantam(q, o, 17.5, x * .5 + sin(o.arah) * .5, z * .5 + cos(o.arah) * .5, 9, true); } }); } }
    else if (a === 'kilat') { const n = t / .17 | 0; if (n >= o.hitung && o.hitung < 4) { o.hitung++; let b = null, bd = 4.6; for (const e of this.orang) { if (e === o || !e.hidup || o.sudah.has(e)) continue; const d = hypot(e.x - o.x, e.z - o.z); if (d < bd) { bd = d; b = e; } } o.incar = b; if (b) o.arah = atan2(b.x - o.x, b.z - o.z); o.cepat = b ? min(30, (bd + .75) / .15) : o.hitung < 2 ? 14 : 0; this.kabar('kilat', { o }); } o.vx = sin(o.arah) * o.cepat; o.vz = cos(o.arah) * o.cepat; o.kebal = max(o.kebal, .08); const e = o.incar; if (e && hypot(e.x - o.x, e.z - o.z) < .85) { o.sudah.add(e); o.incar = null; this.hantam(e, o, 8.5, sin(o.arah), cos(o.arah), 4, o.hitung === 4 || o.sudah.size > 2); } if (t >= k.lama - dt * 1.5) o.vx = o.vz = 0; }
    if (t >= k.lama) { o.aksi = ''; o.kesel = 0; }
  }
  lumpuh(e, aksi, l) { if (e.tumbang || !e.hidup) return; l *= e.bos ? .5 : 1; e.aksi = aksi; e.at = 0; e.lama = l; e.kesel = l; }
  urusPeluru(dt) {
    for (let i = this.peluru.length - 1; i >= 0; i--) {
      const p = this.peluru[i], o = p.o; p.t += dt; if (p.balik) { p.arah = atan2(o.x - p.x, o.z - p.z); if (hypot(o.x - p.x, o.z - p.z) < .5 || p.t > 3) { this.peluru.splice(i, 1); continue; } } const j = p.laju * dt; p.x += sin(p.arah) * j; p.z += cos(p.arah) * j; p.tempuh = (p.tempuh || 0) + j; let habis = p.tempuh > p.jauh;
      for (const e of this.orang) { if (e === o || !e.hidup || p.kena.has(e) || hypot(e.x - p.x, e.z - p.z) > p.r + e.r) continue; p.kena.add(e); const x = sin(p.arah), z = cos(p.arah); if (p.jenis === 'jaring') { if (e.kebal > 0) continue; this.hantam(e, o, p.sakit, x, z, .5, false); this.lumpuh(e, 'terikat', 2.3); e.ikat = o.id; this.kabar('jaring', { o, e }); habis = true; break; } const kena = this.hantam(e, o, p.sakit, x, z, p.jenis === 'batu' ? 1.6 : p.jenis === 'peci' ? 3 : 6, p.jenis === 'gledek' || (p.jenis === 'peci' && p.balik)); if (p.jenis === 'batu' && kena) { habis = true; break; } }
      if (p.jenis !== 'gledek' && p.jenis !== 'peci' && this.peta.benda.some(b => hypot(b.x - p.x, b.z - p.z) < b.r)) habis = true; if (habis) { if (p.jenis === 'peci' && !p.balik) { p.balik = true; p.kena.clear(); p.jauh = 99; } else this.peluru.splice(i, 1); }
    }
  }
  /* kereta mini mengitari rel; menabrak siapa saja yang di jalurnya */
  urusKereta(dt) { const k = this.kereta, R = this.peta.rel; if (!k) return; const la = k.laju / R; const lama = k.a; k.a += la * dt; if ((lama % 1.57) > (k.a % 1.57)) this.kabar('kereta', { x: sin(k.a) * R, z: cos(k.a) * R }); for (const e of this.orang) { if (!e.hidup || e.kebal > 0 || e.tumbang) continue; const r = hypot(e.x, e.z); if (abs(r - R) > .5 + e.r) continue; const beda = ((k.a - atan2(e.x, e.z)) % 6.2832 + 6.2832) % 6.2832; if (beda < k.panjang / R || beda > 6.2832 - .5 / R) { const s = r < R ? -1 : 1; this.hantam(e, null, 9, e.x / r * s * .8 + cos(k.a) * .6, e.z / r * s * .8 - sin(k.a) * .6, 7, true); } } }
  lempar(o) { if (!o.petasan) return false; o.petasan = 0; const t = this.dekat(o, 6.5, 1.3); let x = o.x + sin(o.arah) * 3.6, z = o.z + cos(o.arah) * 3.6; if (t) { x = t.x + t.vx * .35; z = t.z + t.vz * .35; o.arah = atan2(x - o.x, z - o.z); } this.mulai(o, 'sabet3', 0); this.petasan.push({ x0: o.x, z0: o.z, x, z, t: 0, o }); this.kabar('lempar', { o }); return true; }
  dekat(o, jauh, busur = 4) { let b = null, bd = jauh; for (const e of this.orang) { if (e === o || !e.hidup || e.tumbang > .3 || (e.sembunyi && hypot(e.x - o.x, e.z - o.z) > 1.3)) continue; const d = hypot(e.x - o.x, e.z - o.z), s = abs(sudut(atan2(e.x - o.x, e.z - o.z) - o.arah)); if (s < busur && d + s * .5 < bd) { bd = d + s * .5; b = e; } } return b; }
  bidik(o) { const e = this.dekat(o, 2.6, o.aku ? 2.1 : 1.2); if (e) o.arah = atan2(e.x - o.x, e.z - o.z); const d = e ? hypot(e.x - o.x, e.z - o.z) : 0, l = !e ? 1.6 : d > .95 ? min(4.6, (d - .75) * 4.2) : 0; o.vx += sin(o.arah) * l; o.vz += cos(o.arah) * l; }

  /* ---------- Akibat pukulan ---------- */
  hantam(e, o, sakit, dx, dz, dorong, rebah) {
    if (!e.hidup || e.kebal > 0) { if (e.hidup && e.aksi === 'ngesot') this.kabar('lolos', { o: e }); return false; }
    let s = sakit * (o ? o.kuat * (o.basah > 0 ? 1.5 : 1) * (o.ngamuk > 0 ? 1.35 : 1) * (o.aku ? 1 : this.m.sakit) : 1); const kebalJurus = NAMA_JURUS.has(e.aksi); if (kebalJurus) s *= .55; e.darah -= s; e.kena = .16; e.hilang = 0; e.arahX = dx; e.arahZ = dz; e.tampak = 1; e.serang = o; if (o) { o.tenaga = min(100, o.tenaga + 7 + s * .5); e.dituju.add(o); } e.tenaga = min(100, e.tenaga + 4 + s * .25);
    const berat = e.bos ? .55 : 1; e.vx += dx * dorong * berat; e.vz += dz * dorong * berat; const jatuh = e.darah <= 0 || (rebah && !(e.bos && !this.bosRebah(e)) && !(kebalJurus && e.aksi !== 'ketapel')); this.kabar('kena', { e, o, sakit: s, rebah: jatuh });
    if (e.darah <= 0) this.gugur(e, o, 'sabet'); else if (jatuh) { e.aksi = 'jatuh'; e.at = 0; e.lama = 9; e.tumbang = 1.15; e.kesel = 0; } else if (!kebalJurus && !(DIAM.has(e.aksi) && e.kesel > .3) && !(e.bos && e.aksi.startsWith('sabet'))) { e.aksi = 'kena'; e.at = 0; e.lama = .3; e.kesel = .3; } return true;
  }
  bosRebah(e) { e.goyah = (e.goyah || 0) + 1; return e.goyah % 3 === 0; }
  gugur(e, o, cara) { if (!e.hidup) return; e.peringkat = this.sisa; e.hidup = false; e.darah = 0; e.aksi = cara === 'hansip' ? 'pusing' : 'jatuh'; e.at = 0; e.lama = 99; e.tumbang = 99; if (o) { o.bunuh++; o.darah = min(o.darahMax, o.darah + 12); } this.kabar('gugur', { e, o, cara }); if (this.acak() < .55 && this.barang.length < 5 && cara !== 'hansip') this.taruh(e.x, e.z); if (e.aku) this.selesai = { menang: false, peringkat: e.peringkat, bunuh: e.bunuh, cara, oleh: o?.nama }; else if (this.sisa === 1 && this.aku.hidup) { this.aku.peringkat = 1; this.selesai = { menang: true, peringkat: 1, bunuh: this.aku.bunuh }; } }
  taruh(x, z, jenis) { const r = this.acak(); this.barang.push({ x, z, jenis: jenis || (r < .4 ? 'kolak' : r < .6 ? 'kurma' : r < .8 ? 'basah' : 'petasan'), t: 0 }); this.kabar('barang', { x, z }); }
  bentur(o) { for (const b of this.peta.benda) { const dx = o.x - b.x, dz = o.z - b.z, d = hypot(dx, dz) || .01, m = b.r + o.r; if (d < m) { o.x = b.x + dx / d * m; o.z = b.z + dz / d * m; } } const d = hypot(o.x, o.z), M = LAPANG - o.r; if (d > M) { o.x *= M / d; o.z *= M / d; } }

  /* ---------- Satu langkah. kendali: {x, z} arah pemain, panjang 0..1 ---------- */
  langkah(dt, kendali) {
    this.t += dt; let k = 0; while (this.t > TERANG[k + 1][0]) k++; const [a, b] = [TERANG[k], TERANG[k + 1]], lama = this.terang; this.terang = a[1] + (b[1] - a[1]) * clamp((this.t - a[0]) / (b[0] - a[0]), 0, 1); this.menyempit = b[1] < a[1]; if (this.menyempit && !this.sempitLama) this.kabar('sempit', { ke: b[1] }); this.sempitLama = this.menyempit; void lama; const g = clamp((this.t - 17) / 64, 0, 1); this.tengah.x = this.pindah.x * g; this.tengah.z = this.pindah.z * g; if (!this.hansip && this.t > 18) { const s = this.acak() * 6.28; this.hansip = { x: sin(s) * (LAPANG + 2), z: cos(s) * (LAPANG + 2), arah: s + PI, laju: 0, mau: null, tangkap: 0, putar: s }; this.kabar('hansip'); }
    const hidup = this.orang.filter(o => o.hidup); for (const o of this.orang) { if (!o.hidup) { o.at += dt; o.vx *= exp(-5 * dt); o.vz *= exp(-5 * dt); o.x += o.vx * dt; o.z += o.vz * dt; this.bentur(o); continue; } let ix = 0, iz = 0; if (o.aku) { ix = kendali.x; iz = kendali.z; } else [ix, iz] = this.otak(o, dt); this.gerakkan(o, ix, iz, dt); }
    for (let i = 0; i < hidup.length; i++) for (let j = i + 1; j < hidup.length; j++) { const p = hidup[i], q = hidup[j]; if (!p.hidup || !q.hidup || p.tumbang || q.tumbang) continue; const dx = q.x - p.x, dz = q.z - p.z, d = hypot(dx, dz) || .01, m = p.r + q.r + .06; if (d < m && p.aksi !== 'ngesot' && q.aksi !== 'ngesot') { const e = (m - d) / 2 / d; p.x -= dx * e; p.z -= dz * e; q.x += dx * e; q.z += dz * e; } }
    this.urusBarang(dt); this.urusPetasan(dt); this.urusPeluru(dt); this.urusKereta(dt); if (this.hansip) this.urusHansip(dt);
  }
  gerakkan(o, ix, iz, dt) {
    for (const n of ['kebal', 'jeda', 'kurma', 'basah', 'kena', 'komboT', 'tampak', 'hilang', 'ngamuk']) o[n] = max(0, o[n] - dt); o.at += dt; const J = JURUS[o.aksi], l = min(1, hypot(ix, iz)); if (l > 0 && hypot(ix, iz) > 1) { ix /= hypot(ix, iz); iz /= hypot(ix, iz); }
    if (o.kesel) { o.kesel = max(0, o.kesel - dt); if (!o.kesel && DIAM.has(o.aksi)) o.aksi = ''; } if (o.tumbang) { o.tumbang = max(0, o.tumbang - dt); if (o.tumbang < .5 && o.aksi === 'jatuh') { o.aksi = 'bangun'; o.at = 0; o.kebal = max(o.kebal, .75); } if (!o.tumbang) o.aksi = ''; }
    o.lumpur = o.aksi !== 'gedebuk' && this.peta.lumpur.some(l => hypot(o.x - l.x, o.z - l.z) < l.r); let laju = o.lajuMax * (o.kurma > 0 ? 1.4 : 1) * (o.hilang > 0 ? 1.3 : 1) * (o.lumpur ? .55 : 1), kuasa = 14; if (o.tumbang || o.kesel) { laju = 0; kuasa = 5; } else if (o.aksi === 'tahan') laju *= .42; else if (o.aksi === 'puter') laju *= .85; else if (o.aksi === 'ngesot') { const s = JURUS.ngesot.laju * (o.lumpur ? .7 : 1) * (1 - .55 * o.at / o.lama); o.vx = sin(o.arah) * s; o.vz = cos(o.arah) * s; laju = -1; } else if (o.aksi === 'seruduk' || o.aksi === 'kilat') laju = -1; else if (o.aksi === 'ketapel') laju *= .5; else if (o.aksi && o.aksi !== 'ngilang') { laju *= .18; kuasa = 7; }
    if (laju >= 0) { const f = 1 - exp(-kuasa * dt); o.vx += (ix * laju - o.vx) * f; o.vz += (iz * laju - o.vz) * f; if (l > .12 && !o.aksi.startsWith('sabet') && !o.tumbang && !o.kesel) o.arah += sudut(atan2(ix, iz) - o.arah) * (1 - exp(-(o.aksi === 'tahan' ? 9 : 15) * dt)); }
    o.x += o.vx * dt; o.z += o.vz * dt; this.bentur(o); if (o.kurma <= 0 && !o.aksi && l < .1) o.darah = min(o.darahMax, o.darah);
    if (o.aksi.startsWith('sabet')) { if (o.at >= J.kena && !o.pukulan) { o.pukulan = 1; if (o.pukul) for (const e of this.orang) { if (e === o || !e.hidup) continue; const dx = e.x - o.x, dz = e.z - o.z, d = hypot(dx, dz) || .01; if (d < J.jauh + e.r + (o.pukul > 1 ? .3 : 0) && abs(sudut(atan2(dx, dz) - o.arah)) < J.busur) { this.hantam(e, o, J.sakit * o.pukul, dx / d, dz / d, J.dorong * (.8 + min(o.pukul, 2) * .2), J.rebah || o.tusuk); if (e.aku || o.aku) this.kabar('sentuh', { x: o.x + dx * .7, z: o.z + dz * .7, o, e }); } } } if (o.at >= J.lama) { const lagi = o.antri; o.pukulan = 0; o.aksi = ''; o.komboT = .45; if (lagi) this.sabet(o); } else if (o.at < J.kena) o.pukulan = 0; }
    else o.pukulan = 0; if (NAMA_JURUS.has(o.aksi)) this.jalanJurus(o, dt); if (o.aksi === 'ngesot' && o.at >= J.lama) o.aksi = '';
    if (o.aksi === 'tahan' && o.at > 2.2) this.lepas(o); o.sembunyi = o.hilang > 0 || (!o.tampak && !o.aksi && this.peta.semak.some(s => hypot(o.x - s.x, o.z - s.z) < s.r * .95)); const d = hypot(o.x - this.tengah.x, o.z - this.tengah.z); if (d > this.terang) { if (!o.luar && o.aku) this.kabar('luar'); o.luar += dt; if (o.luar > 1.5) { o.darah -= 4.5 * dt; if (o.darah <= 0) this.gugur(o, o.serang?.hidup ? o.serang : null, 'gelap'); } } else o.luar = 0;
  }
  urusBarang(dt) { if (this.t > this.nextBarang) { this.nextBarang = this.t + 9 + this.acak() * 5; if (this.barang.length < 4) { const a = this.acak() * 6.28, r = Math.sqrt(this.acak()) * this.terang * .75, p = { x: this.tengah.x + cos(a) * r, z: this.tengah.z + sin(a) * r, r: .4 }; this.bentur(p); this.taruh(p.x, p.z); } }
    for (let i = this.barang.length - 1; i >= 0; i--) { const b = this.barang[i]; b.t += dt; if (b.t > 24) { this.barang.splice(i, 1); continue; } if (b.t < .5) continue; for (const o of this.orang) if (o.hidup && !o.tumbang && hypot(o.x - b.x, o.z - b.z) < o.r + .42) { if (b.jenis === 'kolak') { o.darah = min(o.darahMax, o.darah + 34); } else if (b.jenis === 'petasan') o.petasan = 1; else o[b.jenis] = 8; this.barang.splice(i, 1); this.kabar('dapat', { o, barang: b.jenis }); break; } } }
  urusPetasan(dt) { for (let i = this.petasan.length - 1; i >= 0; i--) { const p = this.petasan[i]; p.t += dt; if (p.t < 1.05) continue; this.petasan.splice(i, 1); this.kabar('meledak', { x: p.x, z: p.z }); for (const e of this.orang) { if (!e.hidup) continue; const dx = e.x - p.x, dz = e.z - p.z, d = hypot(dx, dz) || .01; if (d < 1.9 + e.r) this.hantam(e, e === p.o ? null : p.o, e === p.o ? 9 : 17 * (1 - d * .15), dx / d, dz / d, 7, true); } } }
  urusHansip(dt) { const h = this.hansip; if (h.tangkap > 0) { h.tangkap -= dt; h.laju = 0; return; } let t = null, bd = 99; for (const o of this.orang) if (o.hidup && o.luar > .9) { const d = hypot(o.x - h.x, o.z - h.z); if (d < bd) { bd = d; t = o; } } if (t && !h.mau && t.aku) this.kabar('dikejar'); h.mau = t; let tx, tz, L; if (t) { tx = t.x; tz = t.z; L = 4.55; } else { h.putar += dt * .22; const R = this.terang + 1.5; tx = this.tengah.x + sin(h.putar) * R; tz = this.tengah.z + cos(h.putar) * R; L = 2.3; } const dx = tx - h.x, dz = tz - h.z, d = hypot(dx, dz) || .01, j = min(L * dt, d); h.x += dx / d * j; h.z += dz / d * j; h.laju = d > .05 ? j / dt : 0; h.arah += sudut(atan2(dx, dz) - h.arah) * min(1, dt * 9); for (const b of this.peta.benda) { const ex = h.x - b.x, ez = h.z - b.z, e = hypot(ex, ez) || .01, m = b.r + .4; if (e < m) { h.x = b.x + ex / e * m; h.z = b.z + ez / e * m; } } if (t && d < .85 && t.kebal <= 0) { h.tangkap = 2; this.gugur(t, null, 'hansip'); } }

  /* ---------- Otak lawan: s = kepintaran 0..1 ---------- */
  otak(o, dt) {
    const A = o.ai, s = clamp(this.m.jago + (o.bos ? .1 : 0), 0, 1), R = this.acak, K = o.khusus; A.pikir -= dt; const cx = this.tengah.x - o.x, cz = this.tengah.z - o.z, cd = hypot(cx, cz) || .01, tepi = cd > this.terang - (.6 + s * .8); let x = 0, z = 0;
    if (A.pikir <= 0) {
      A.pikir = .42 - .28 * s + R() * .24; let best = null, bv = 99; for (const e of this.orang) { if (e === o || !e.hidup || (e.sembunyi && hypot(e.x - o.x, e.z - o.z) > 1.5)) continue; let v = hypot(e.x - o.x, e.z - o.z) + (e.tumbang > .5 ? 1.2 : 0) - (e === o.serang ? 1.6 : 0) - (1 - e.darah / e.darahMax) * 1.8 * s - (DIAM.has(e.aksi) && e.kesel > .5 ? 2 * s : 0); if (e.aku) { let n = 0; for (const q of this.orang) if (q !== o && q.hidup && !q.aku && q.ai.mau === e) n++; v += n >= this.m.serbu ? 6 : -this.m.galak; } if (v < bv) { bv = v; best = e; } }
      A.mau = best; A.lari = o.darah < o.darahMax * .3 && R() < .2 + .5 * s; A.ambil = null; let bb = A.lari ? 8 : 3 + 2 * s; for (const b of this.barang) { const d = hypot(b.x - o.x, b.z - o.z) + (b.jenis === 'kolak' && o.darah > o.darahMax * .85 ? 3 : 0); if (d < bb && hypot(b.x - this.tengah.x, b.z - this.tengah.z) < this.terang) { bb = d; A.ambil = b; } } if (R() < .25) A.kiri *= -1;
    }
    const e = A.mau?.hidup ? A.mau : null; if (tepi) { x += cx / cd * 1.6; z += cz / cd * 1.6; }
    /* menghindar: satu lemparan dadu per serangan yang datang */
    if (o.jeda <= 0 && !o.tumbang) for (const q of this.orang) { if (q === o || !q.hidup || !q.aksi || q.aksi === 'ngesot' || DIAM.has(q.aksi)) continue; const dx = o.x - q.x, dz = o.z - q.z, d = hypot(dx, dz) || .01, bidik = abs(sudut(atan2(dx, dz) - q.arah)), gawat = q.aksi === 'tahan' ? q.at > .45 && d < 2.2 : q.aksi.startsWith('sabet') ? q.at < .12 && d < 1.9 && bidik < 1 : q.aksi === 'gedebuk' ? q.at > .3 && d < 2.6 : NAMA_JURUS.has(q.aksi) && d < 3.4 && (bidik < .5 || d < 1.9); if (!(q.at >= A.lihat[q.i])) A.dadu[q.i] = false; A.lihat[q.i] = q.at; if (!gawat || A.dadu[q.i]) continue; A.dadu[q.i] = true; if (R() < s * (q.aksi.startsWith('sabet') ? .26 : .7)) { this.ngesot(o, dx / d * .6 + dz / d * A.kiri, dz / d * .6 - dx / d * A.kiri); break; } }
    if (this.peluru.length && o.jeda <= 0 && !o.tumbang) for (const p of this.peluru) { if (p.o === o || p.dilihat?.has(o)) continue; const dx = o.x - p.x, dz = o.z - p.z, d = hypot(dx, dz); if (d < 2.4 && abs(sudut(atan2(dx, dz) - p.arah)) < .5) { (p.dilihat = p.dilihat || new Set()).add(o); if (R() < s * .5) this.ngesot(o, cos(p.arah) * A.kiri, -sin(p.arah) * A.kiri); } }
    for (const p of this.petasan) { const d = hypot(p.x - o.x, p.z - o.z); if (d < 2.6 && R() < .3 + s) { x += (o.x - p.x) / (d || .1) * 2.4; z += (o.z - p.z) / (d || .1) * 2.4; } }
    if (this.kereta) { const r = hypot(o.x, o.z), L = this.peta.rel, m = ((atan2(o.x, o.z) - this.kereta.a) % 6.2832 + 6.2832) % 6.2832; if (abs(r - L) < 1.3 && (m < .62 || m > 6.2832 - this.kereta.panjang / L - .1)) { const k = (r < L ? -1 : 1) * 2.2 / (r || 1); x += o.x * k; z += o.z * k; } }
    if (A.ambil && this.barang.includes(A.ambil)) { const d = hypot(A.ambil.x - o.x, A.ambil.z - o.z) || .01; x += (A.ambil.x - o.x) / d * 1.2; z += (A.ambil.z - o.z) / d * 1.2; }
    if (e) {
      const dx = e.x - o.x, dz = e.z - o.z, d = hypot(dx, dz) || .01, siap = this.bebas(o) && e.kebal <= .05; if (o.tenaga >= 100 && siap && !o.aksi && d > K.min && d < K.max && e.tumbang < .2 && R() < dt * (1.6 + 6 * s)) this.jurus(o);
      if (A.lari && d < 4) { x -= dx / d; z -= dz / d; if (d < 1.3 && R() < s * dt * 3) this.ngesot(o, -dx, -dz); if (d < 1.2 && siap && R() < dt * 2.5) this.sabet(o); }
      else { const ingin = o.aksi === 'tahan' ? 1.5 : e.tumbang ? 1.6 : 1.12; if (!A.ambil && d > ingin) { x += dx / d; z += dz / d; } if (d < 3) { x += -dz / d * A.kiri * .42; z += dx / d * A.kiri * .42; }
        A.sabar -= dt; if (o.aksi === 'tahan') { if (d < 1.8 && o.at > .32 + .4 * A.belok || o.at > 1.3) this.lepas(o); } else if (o.aksi.startsWith('sabet')) { if (o.at > .18 && !o.dicoba) { o.dicoba = 1; if (R() < .4 + s * .6) o.antri = 1; } } else if (o.petasan && siap && d > 1.6 && d < 5.8) { if (R() < dt * 2.5) { o.arah = atan2(dx, dz); this.lempar(o); } } else if (siap && !e.tumbang && d < 1.75 && A.sabar <= 0) { A.sabar = .78 - .66 * s + R() * (.8 - .6 * s); o.dicoba = 0; this.sabet(o); } else if (siap && d > 1.9 && d < 3.8 && A.sabar <= 0 && R() < dt * (.3 + s * 1.1)) { A.belok = R(); this.tahan(o); } }
    }
    for (const b of this.peta.benda) { const dx = b.x - o.x, dz = b.z - o.z, d = hypot(dx, dz), m = b.r + .9; if (d < m && x * dx + z * dz > 0) { x += -dz / d * A.kiri * 1.3; z += dx / d * A.kiri * 1.3; } } const l = hypot(x, z); if (l > 1) { x /= l; z /= l; } A.mx += (x - A.mx) * min(1, dt * 11); A.mz += (z - A.mz) * min(1, dt * 11); return [A.mx, A.mz];
  }
}
