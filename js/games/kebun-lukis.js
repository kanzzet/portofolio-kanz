/* Peta Desa Bakumpai: digambar ulang tiap digeser, jadi tetap tajam sedekat apa pun. */
import { X0, Z0, LX, LZ, tinggi, noise, jarakPantai, RUMAH, TEMPAT, JALAN, SAWAH, JEMBATAN, DERMAGA, HALAMAN, PADANG, LAPANGAN, CANDI, TAMBANG, SUMUR, KX, KZ } from './kebun-peta.js?v=14';
import { KOLOM, BARIS } from './kebun-data.js?v=14';
import * as Q from './kebun-sim.js?v=14';
import { GBR } from './kebun-layar.js?v=14';
const { min, max, abs, hypot, sin, cos, PI, round, exp } = Math, cl = (v, a, b) => min(b, max(a, v)), TINTA = '#4a3427', KERTAS = '#fff6e0', DEKAT = 20;
const RUMPUT = [[126, 190, 92], [152, 204, 104], [200, 186, 98], [208, 166, 92]], DAUN = [['#3f8450', '#5aa35c'], ['#4d9455', '#74b862'], ['#7f8f48', '#a3ad58'], ['#b8702f', '#dc9a45']];
const el = (t, k, isi) => { const e = document.createElement(t); if (k) e.className = k; if (isi !== undefined) e.textContent = isi; return e; };

/* tanah dan air: gambar kecil yang dihaluskan, dibuat sekali tiap musim */
let tanahM = -1, tanah = null;
function buatTanah(m) {
  if (tanahM === m) return tanah; const k = 4, W = LX * k, H = LZ * k, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), d = g.createImageData(W, H), R = RUMPUT[m];
  for (let j = 0, o = 0; j < H; j++) for (let i = 0; i < W; i++, o += 4) {
    const x = X0 + (i + .5) / k, z = Z0 + (j + .5) / k, h = tinggi(x, z); let r, q, b;
    {  const p = z > 38 ? cl((9 - jarakPantai(x, z)) / 2.4, 0, 1) : 0, n = (noise(x * .16, z * .16) - .5) * 15, t = Math.floor(h / 1.15) * 5, l = cl((tinggi(x + .6, z + .8) - tinggi(x - .6, z - .8)) * 26, -26, 20), e = h < .32 ? -16 * (1 - h / .32) : 0; r = R[0] + n + t + l + e; q = R[1] + n * .6 + t * .7 + l + e; b = R[2] + n * .5 + t * .6 + l * .6 + e; r += (246 - r) * p; q += (226 - q) * p; b += (170 - b) * p; }
    if (h < .12) { const a = cl(-h / 1.7, 0, 1), f = cl((.12 - h) / .22, 0, 1), s = exp(-(((h + .1) / .13) ** 2)) * .85; r += (128 - a * 58 - r) * f; q += (212 - a * 48 - q) * f; b += (222 - a * 18 - b) * f; r += (248 - r) * s; q += (252 - q) * s; b += (246 - b) * s; }
    d.data[o] = r; d.data[o + 1] = q; d.data[o + 2] = b; d.data[o + 3] = 255;
  }
  g.putImageData(d, 0, 0); tanahM = m; return tanah = c;
}
/* satu pohon digambar sekali, lalu dicap berkali-kali */
const cap = {};
function capPohon(j, v, m) {
  const k = `${j}${v}${m}`; if (cap[k]) return cap[k]; const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'), [tua, muda] = DAUN[m]; g.translate(48, 48); g.lineJoin = g.lineCap = 'round'; const bulat = (x, y, r, w) => { g.fillStyle = w; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  g.fillStyle = '#2b3a2440'; g.beginPath(); g.ellipse(5, 32, 26, 9, 0, 0, 7); g.fill();
  if (j === 'pohon') { g.fillStyle = '#7a4f33'; g.fillRect(-5, 12, 10, 21); for (const [w, t] of [[TINTA, 3], [tua, 0]]) for (const [x, y, r] of [[-13, 2, 17], [13, 3, 16], [0, -13, 19]]) bulat(x, y, r + t, w); bulat(-5, -15, 11, muda); bulat(-15, -1, 8, muda); if (v % 2 && m === 1) for (const [x, y] of [[8, -4], [16, 6], [-8, 7], [4, -20]]) bulat(x, y, 3.4, '#ffc4d8'); }
  else { g.strokeStyle = '#8f6a45'; g.lineWidth = 6; g.beginPath(); g.moveTo(1, 33); g.quadraticCurveTo(-3, 12, 0, -8); g.stroke(); for (const [w, l] of [[TINTA, 13], [j === 'pisang' ? '#7cbf4a' : '#5a9c4c', 8]]) { g.strokeStyle = w; g.lineWidth = l; for (let i = 0; i < 6; i++) { const a = i * PI / 3 + .3, R = 27; g.beginPath(); g.moveTo(0, -9); g.quadraticCurveTo(cos(a) * R * .6, -9 + sin(a) * R * .4 - 9, cos(a) * R, -7 + sin(a) * R * .72); g.stroke(); } } if (j === 'pisang') bulat(4, 6, 5, '#ffd84a'); else { bulat(-4, -4, 5, '#8a5a34'); bulat(5, -3, 5, '#8a5a34'); } }
  return cap[k] = c;
}
const ATAP = { toko: '#e58aa0', buru: '#8a5a3a', balai: '#c9583a', klinik: '#e8503c', pos: '#5f7d4a', warung: '#e0563b', bengkel: '#5a6478', mushola: '#3f8f6a', sekolah: '#d9705a', pancing: '#3f7fb5', ikan: '#5aa0c0', perpus: '#5a3f8a', kayu: '#4f6f5a', nelayan: '#2f7f9a', kedai: '#b5603f' };
/* penting: makin kecil makin duluan tampil waktu peta dijauhkan */
const PENTING = { kebun: 0, alun: 0, tambang: 0, candi: 0, danau: 0, dermaga: 1, ternak: 1, sawah: 1, hutan: 1, toko: 1, pancing: 1, buru: 1, bengkel: 2, warung: 2, klinik: 2, balai: 2, kedai: 2, nelayan: 2, kayu: 2, perpus: 2, ikan: 2, pantai: 2, sekolah: 3, mushola: 3, pos: 3, lapangan: 3 };
const KET = { kebun: 'Tempat nanam sama panen', alun: 'Papan pesanan sama lomba panen', candi: 'Ada guci dan peti harta di dalamnya', tambang: 'Bijih tembaga dan emas, enam lantai', balai: 'Tempat Pak Wiryo ngurus desa', mushola: 'Pak Haji Mahmud ngajar ngaji di sini', lapangan: 'Tempat anak-anak main bola', perpus: 'Baca buku buat tau kesukaan warga', kayu: 'Jual beli kayu dan bahan bangunan', nelayan: 'Beli ikan segar tanpa mancing', kedai: 'Kopi, es teh, dan gorengan sambil lihat laut', dermaga: 'Mancing ikan laut', danau: 'Mancing ikan danau', hutan: 'Nebang pohon, nyari jamur, sama berburu', pantai: 'Banyak pohon kelapa' };
const TITIK = [
  ...TEMPAT.map(t => ({ id: t.id, nama: t.nama, ket: t.ket ? KET[t.id] || `Ada ${t.ket} di sini` : KET[t.id] || '', x: t.x, z: t.z, rumah: ATAP[t.id], w: 5, p: PENTING[t.id] ?? 3 })),
  ...RUMAH.map(r => ({ id: r.id, nama: r.id === 'nenek' ? 'Rumahmu' : r.nama.replace(/^Rumah (?=.)/, ''), ket: r.id === 'nenek' ? 'Tidur, masak, sama nyimpen barang' : r.id === 'bayu' ? 'Sama Teh Lilis yang jahit tas' : r.ket ? r.ket[0].toUpperCase() + r.ket.slice(1) : 'Tinggal sendiri', x: r.x, z: r.z, rumah: r.atap || '#4a8f94', dinding: r.dinding, w: r.w, p: r.id === 'nenek' ? 0 : 4 }))
];
/* tempat tanpa bangunan perlu titik tujuan yang bisa diinjak */
const INJAK = { danau: [-46.5, -36.6], hutan: [-22, -34], dermaga: [28, 60], pantai: [57, 53], sawah: [-32, 34], ternak: [45.4, -33], lapangan: [66, 31], kebun: [-32, -4.8], alun: [31, 1], candi: [-70, -53], tambang: [30, -42.2] };
const berputar = () => document.getElementById('stage').classList.contains('turned');

export class Peta {
  constructor(w, g) {
    this.g = g; this.w = w; this.m = Q.musim(g.S); this.W = w.clientWidth; this.H = w.clientHeight; this.dpr = min(2, devicePixelRatio || 1); this.pilih = null; this.minta = 0;
    const c = this.c = el('canvas'); c.width = round(this.W * this.dpr); c.height = round(this.H * this.dpr); c.style.width = this.W + 'px'; c.style.height = this.H + 'px'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Peta Desa Bakumpai'); w.append(c); this.k = c.getContext('2d');
    this.jauh = min(this.W / (LX + 6), this.H / (LZ + 6)); const [px, pz] = g.posisi(); this.s = cl(max(this.jauh * 2.1, 5.2), this.jauh, DEKAT); this.x = px; this.z = pz;
    this.pohon = g.pohon().slice().sort((a, b) => a.z - b.z); const z = el('div', 'kb-zoom'), tb = (gb, l, f) => { const b = el('button'); b.type = 'button'; b.innerHTML = gb; b.setAttribute('aria-label', l); b.onclick = () => { g.suara.klik(); f(); }; z.append(b); return b; };
    tb(GBR.aku, 'Posisiku', () => this.terbang(...g.posisi(), max(this.s, 7))); this.bDekat = tb(GBR.tambah, 'Perbesar', () => this.terbang(this.x, this.z, this.s * 1.7)); this.bJauh = tb(GBR.kurang, 'Perkecil', () => this.terbang(this.x, this.z, this.s / 1.7)); w.append(z);
    this.info = el('div', 'kb-info-peta'); this.info.hidden = true; w.append(this.info); this.sentuh(); this.jepit(); this.lukis();
  }
  tutup() { cancelAnimationFrame(this.minta); this.mati = true; }
  jepit() { this.s = cl(this.s, this.jauh, DEKAT); const a = this.W / this.s / 2, b = this.H / this.s / 2; this.x = a * 2 >= LX + 6 ? X0 + LX / 2 : cl(this.x, X0 - 3 + a, X0 + LX + 3 - a); this.z = b * 2 >= LZ + 6 ? Z0 + LZ / 2 : cl(this.z, Z0 - 3 + b, Z0 + LZ + 3 - b); }
  lagi() { if (!this.minta && !this.mati) this.minta = requestAnimationFrame(t => { this.minta = 0; this.gerak?.(t); this.jepit(); this.lukis(); if (this.gerak) this.lagi(); }); }
  terbang(x, z, s) { const a = [this.x, this.z, Math.log(this.s)]; s = Math.log(cl(s, this.jauh, DEKAT)); let t0 = 0; this.gerak = t => { t0 ||= t; const k = min(1, (t - t0) / 260), e = 1 - (1 - k) ** 3; this.x = a[0] + (x - a[0]) * e; this.z = a[1] + (z - a[1]) * e; this.s = exp(a[2] + (s - a[2]) * e); if (k >= 1) this.gerak = null; }; this.lagi(); }
  /* besarkan dengan titik (x, y) di layar tetap di tempatnya */
  skala(f, x, y) { const s = cl(this.s * f, this.jauh, DEKAT), dx = x - this.W / 2, dy = y - this.H / 2; this.x += dx / this.s - dx / s; this.z += dy / this.s - dy / s; this.s = s; }
  sentuh() {
    const c = this.c, jari = new Map(), ttk = e => { const r = c.getBoundingClientRect(); return berputar() ? [e.clientY - r.top, r.right - e.clientX] : [e.clientX - r.left, e.clientY - r.top]; }; let geser = 0, vx = 0, vy = 0, wk = 0;
    c.addEventListener('pointerdown', e => { e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch { /* sudah lepas */ } jari.set(e.pointerId, ttk(e)); if (jari.size === 1) geser = 0; else geser = 99; vx = vy = 0; this.gerak = null; });
    c.addEventListener('pointermove', e => { const a = jari.get(e.pointerId); if (!a) return; const b = ttk(e); if (jari.size > 1) { const l = [...jari].find(([i]) => i !== e.pointerId)[1], d0 = hypot(a[0] - l[0], a[1] - l[1]), d1 = hypot(b[0] - l[0], b[1] - l[1]); this.x -= (b[0] - a[0]) / 2 / this.s; this.z -= (b[1] - a[1]) / 2 / this.s; if (d0 > 8 && d1 > 8) this.skala(d1 / d0, (b[0] + l[0]) / 2, (b[1] + l[1]) / 2); } else { geser += hypot(b[0] - a[0], b[1] - a[1]); if (geser < 7) { jari.set(e.pointerId, b); return; } vx = vx * .5 + (b[0] - a[0]) * .5; vy = vy * .5 + (b[1] - a[1]) * .5; wk = e.timeStamp; this.x -= (b[0] - a[0]) / this.s; this.z -= (b[1] - a[1]) / this.s; } jari.set(e.pointerId, b); this.lagi(); });
    for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, e => { const a = jari.get(e.pointerId); if (!a) return; jari.delete(e.pointerId); if (jari.size) return; if (geser < 7) { if (n === 'pointerup') this.ketuk(...a); return; } if (geser < 9000 && e.timeStamp - wk < 60 && hypot(vx, vy) > 1.5) { this.gerak = () => { this.x -= vx / this.s; this.z -= vy / this.s; vx *= .92; vy *= .92; if (hypot(vx, vy) < .4) this.gerak = null; }; this.lagi(); } });
    c.addEventListener('wheel', e => { e.preventDefault(); this.gerak = null; this.skala(exp(-cl(e.deltaY, -120, 120) * .0022), ...ttk(e)); this.lagi(); }, { passive: false });
  }
  ketuk(px, py) { let q = null, d0 = 30; for (const t of TITIK) { if (!this.tampil(t)) continue; const [x, y] = this.xy(t.x, t.z), d = hypot(x - px, (y - py) * .8); if (d < d0 - (4 - t.p) * .5) { d0 = d; q = t; } } this.pilih = q; if (q) this.g.suara.klik(); this.kartu(); this.lagi(); }
  kartu() {
    const i = this.info, t = this.pilih; i.textContent = ''; i.hidden = !t; if (!t) return; i.append(el('b', '', t.nama)); if (t.ket) i.append(el('span', '', t.ket + '.')); const ke = this.g.pintu(t.id) || INJAK[t.id] || [t.x, t.z + 3], b = el('button', 'kb-beli utama', 'Tunjukin jalan'); b.type = 'button'; b.onclick = () => { this.g.suara.klik(); this.g.tunjukin([ke[0], ke[1], t.nama[0].toLowerCase() === t.nama[0] || / (Pak|Bu|Mas|Mbak|Mbah|Bang|Nyai|Haji) |^(Pak|Bu|Mas|Mbak|Mbah|Bang|Nyai|SD) /.test(' ' + t.nama) ? t.nama : t.nama.toLowerCase()]); }; i.append(b); const [x, y] = this.xy(t.x, t.z); if (x < i.offsetLeft + i.offsetWidth + 40 && y > i.offsetTop - 50) this.terbang(t.x - (i.offsetWidth / 2 + 20) / this.s, t.z + 2, this.s);
  }
  xy(x, z) { return [(x - this.x) * this.s + this.W / 2, (z - this.z) * this.s + this.H / 2]; }
  tampil(t) { return this.s > [0, 3, 3.9, 4.6, 5.6][t.p] || t === this.pilih; }
  lukis() {
    const g = this.k, { s, W, H, m } = this, x0 = this.x - W / s / 2, x1 = this.x + W / s / 2, z0 = this.z - H / s / 2, z1 = this.z + H / s / 2, lihat = (x, z, r) => x > x0 - r && x < x1 + r && z > z0 - r && z < z1 + r;
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); g.fillStyle = '#cfa76a'; g.fillRect(0, 0, W, H); g.save(); g.translate(W / 2, H / 2); g.scale(s, s); g.translate(-this.x, -this.z); g.lineJoin = g.lineCap = 'round';
    g.fillStyle = KERTAS; g.beginPath(); g.roundRect(X0 - 1.6, Z0 - 1.6, LX + 3.2, LZ + 3.2, 2.4); g.fill(); g.save(); g.beginPath(); g.roundRect(X0, Z0, LX, LZ, 1.4); g.clip(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(buatTanah(m), X0, Z0, LX, LZ);
    /* ombak kecil di laut */
    g.strokeStyle = '#ffffff80'; g.lineWidth = .28; g.beginPath(); for (let i = 0; i < 40; i++) { const x = X0 + 5 + (i * 37.7) % (LX - 10), z = 67.5 + (i * 7.3) % 15; if (tinggi(x, z) < -.7 && !(abs(x - 28) < 9)) { g.moveTo(x - 1.3, z); g.quadraticCurveTo(x - .65, z - .8, x, z); g.quadraticCurveTo(x + .65, z - .8, x + 1.3, z); } } g.stroke();
    for (const [w, t, dy] of [['#a87b48', .75, .18], ['#f2d8a4', 0, 0]]) { g.strokeStyle = w; for (const p of JALAN) for (let i = 0; i < p.length - 1; i++) { g.lineWidth = (p[i][2] + p[i + 1][2]) * .85 + t; g.beginPath(); g.moveTo(p[i][0], p[i][1] + dy); g.lineTo(p[i + 1][0], p[i + 1][1] + dy); g.stroke(); } g.fillStyle = w; g.beginPath(); g.ellipse(34, 3.2 + dy, 7.4 + t / 2, 5.4 + t / 2, 0, 0, 7); g.fill(); }
    const kt = (w, x, z, a, b, r = .4, tepi = TINTA) => { g.fillStyle = w; g.beginPath(); g.roundRect(x - a / 2, z - b / 2, a, b, r); g.fill(); if (tepi) { g.lineWidth = .26; g.strokeStyle = tepi; g.stroke(); } }, garis = (w, l, ...q) => { g.strokeStyle = w; g.lineWidth = l; g.beginPath(); for (const [a, b, c, d] of q) { g.moveTo(a, b); g.lineTo(c, d); } g.stroke(); };
    for (const q of SAWAH) { kt(['#8fcf6a', '#a4d86a', '#d9c25a', '#e6c650'][m], q.x, q.z, q.w, q.d, .8, '#7d6a3a'); garis('#5f8f3c70', .3, ...[1, 2, 3, 4].map(i => { const z = q.z - q.d / 2 + i * q.d / 5; return [q.x - q.w / 2 + 1, z, q.x + q.w / 2 - 1, z]; })); }
    kt('#9a6440', KX + KOLOM / 2, KZ + BARIS / 2, KOLOM, BARIS, .5); garis('#6f4429', .28, ...Array.from({ length: Math.floor(BARIS / 2) }, (_, i) => [KX + .8, KZ + 1 + i * 2, KX + KOLOM - .8, KZ + 1 + i * 2])); for (let i = 0; i < 24; i++) { g.fillStyle = ['#8fcf4a', '#e8553c', '#ffb52e'][i % 3]; g.beginPath(); g.arc(KX + 1.4 + (i % 8) * (KOLOM - 2.8) / 7, KZ + 2 + Math.floor(i / 8) * (BARIS - 4) / 2, .42, 0, 7); g.fill(); }
    kt('#b8dc86', PADANG.x, PADANG.z, PADANG.w, PADANG.d, .8, '#f6ead0'); kt('#8fce72', LAPANGAN.x, LAPANGAN.z, LAPANGAN.w, LAPANGAN.d, .3, '#ffffff'); garis('#ffffff', .26, [LAPANGAN.x, LAPANGAN.z - LAPANGAN.d / 2, LAPANGAN.x, LAPANGAN.z + LAPANGAN.d / 2]); g.beginPath(); g.arc(LAPANGAN.x, LAPANGAN.z, 1.5, 0, 7); g.stroke();
    if (this.g.S.bangun.ayam) kt('#d9c08a', HALAMAN.ayam.x, HALAMAN.ayam.z, HALAMAN.ayam.w, HALAMAN.ayam.d, .5, '#8a5a36'); if (this.g.S.bangun.sapi) kt('#c9b47a', HALAMAN.sapi.x, HALAMAN.sapi.z, HALAMAN.sapi.w, HALAMAN.sapi.d, .5, '#8a5a36');
    for (const q of [...JEMBATAN.map(q => ({ x: q.x, z: q.z, w: q.p, d: q.l + .6 })), ...DERMAGA]) { kt('#c68d57', q.x, q.z, q.w, q.d, .2); const t = q.w > q.d; garis('#8f5f38', .2, ...Array.from({ length: Math.floor(max(q.w, q.d) / 1.2) }, (_, i) => t ? [q.x - q.w / 2 + 1 + i * 1.2, q.z - q.d / 2 + .2, q.x - q.w / 2 + 1 + i * 1.2, q.z + q.d / 2 - .2] : [q.x - q.w / 2 + .2, q.z - q.d / 2 + 1 + i * 1.2, q.x + q.w / 2 - .2, q.z - q.d / 2 + 1 + i * 1.2])); }
    { const [x, z] = SUMUR; g.fillStyle = '#a7a394'; g.beginPath(); g.arc(x, z, .9, 0, 7); g.fill(); g.lineWidth = .22; g.strokeStyle = TINTA; g.stroke(); g.fillStyle = '#4aa3c4'; g.beginPath(); g.arc(x, z, .5, 0, 7); g.fill(); }
    /* pohon dan bangunan ditumpuk dari utara ke selatan. dijauhkan: pohonnya dijarangin tapi digedein */
    const jarang = s < 3.4 ? 3 : s < 5 ? 2 : 1, besar = [0, 1.45, 1.8, 2.2][jarang], bend = TITIK.filter(t => t.rumah && lihat(t.x, t.z, 8)).sort((a, b) => a.z - b.z); let nb = 0; const sampai = z => { while (nb < bend.length && bend[nb].z <= z) this.gedung(g, bend[nb++]); };
    for (const o of this.pohon) { if (jarang > 1 && o.i % jarang || !lihat(o.x, o.z, 4)) continue; sampai(o.z); const r = 1.62 * besar * o.s; g.drawImage(capPohon(o.j, o.i & 1, m), o.x - r, o.z - r * 1.35, r * 2, r * 2); } sampai(1e9); this.candi(g); this.gua(g); g.restore();
    /* bingkai dan mata angin */
    g.lineWidth = .5; g.strokeStyle = '#8a5a36'; g.beginPath(); g.roundRect(X0, Z0, LX, LZ, 1.4); g.stroke(); g.lineWidth = .3; g.beginPath(); g.roundRect(X0 - 1.6, Z0 - 1.6, LX + 3.2, LZ + 3.2, 2.4); g.stroke(); { g.save(); g.translate(X0 + 12, 71); for (let i = 0; i < 4; i++) { g.rotate(PI / 2); g.fillStyle = i === 3 ? '#e0563b' : KERTAS; g.beginPath(); g.moveTo(5.6, 0); g.lineTo(1.2, 1.2); g.lineTo(1.2, -1.2); g.closePath(); g.fill(); g.lineWidth = .25; g.strokeStyle = TINTA; g.stroke(); } g.restore(); }
    g.restore(); this.tulisan(g); this.orang(g); this.bJauh.disabled = s <= this.jauh * 1.01; this.bDekat.disabled = s >= DEKAT * .99;
  }
  gedung(g, t) {
    const k = this.s < 4 ? 1.35 : 1, w = min(5.4, t.w) * k * .5; g.save(); g.translate(t.x, t.z + 1.3); g.scale(k, k); const a = w / k; g.fillStyle = '#2b3a2438'; g.beginPath(); g.ellipse(.7, .5, a * 1.15, .9, 0, 0, 7); g.fill(); g.lineWidth = .24; g.strokeStyle = TINTA;
    g.fillStyle = t.dinding || '#fff3dc'; g.beginPath(); g.rect(-a * .86, -1.9, a * 1.72, 2.4); g.fill(); g.stroke(); g.fillStyle = '#7a4c2c'; g.beginPath(); g.roundRect(-.42, -1.1, .84, 1.6, [.35, .35, 0, 0]); g.fill(); g.stroke(); g.fillStyle = '#9fdcea'; for (const x of [-a * .56, a * .56]) { g.beginPath(); g.rect(x - .32, -1.05, .64, .66); g.fill(); g.stroke(); }
    g.fillStyle = t.rumah; g.beginPath(); g.moveTo(-a * 1.12, -1.5); g.lineTo(-a * .66, -3.9); g.lineTo(a * .66, -3.9); g.lineTo(a * 1.12, -1.5); g.closePath(); g.fill(); g.fillStyle = '#ffffff30'; g.beginPath(); g.moveTo(-a * .88, -2.7); g.lineTo(-a * .66, -3.9); g.lineTo(a * .66, -3.9); g.lineTo(a * .88, -2.7); g.closePath(); g.fill(); g.beginPath(); g.moveTo(-a * 1.12, -1.5); g.lineTo(-a * .66, -3.9); g.lineTo(a * .66, -3.9); g.lineTo(a * 1.12, -1.5); g.closePath(); g.stroke();
    if (t.id === 'mushola') { g.fillStyle = '#ffd54a'; g.beginPath(); g.arc(0, -3.9, .85, PI, 0); g.fill(); g.stroke(); } if (t.id === 'klinik') { g.fillStyle = '#fff'; g.fillRect(-.24, -3.4, .48, 1.5); g.fillRect(-.75, -2.9, 1.5, .48); } if (t.id === 'balai' || t.id === 'sekolah') { g.beginPath(); g.moveTo(a * .4, -3.9); g.lineTo(a * .4, -6); g.stroke(); g.fillStyle = '#e0362c'; g.fillRect(a * .4, -6, 1.3, .45); g.fillStyle = '#fff'; g.fillRect(a * .4, -5.55, 1.3, .45); } g.restore();
  }
  candi(g) { g.save(); g.translate(CANDI.x, CANDI.z + 3); g.lineWidth = .26; g.strokeStyle = TINTA; g.fillStyle = '#2b3a2438'; g.beginPath(); g.ellipse(1, .4, 6.2, 1.4, 0, 0, 7); g.fill(); [[10, 1.7, '#8f8a7c'], [7.8, 1.7, '#a39e8f'], [5.4, 1.9, '#b5b0a0'], [3, 1.6, '#c4bfae']].reduce((y, [a, h, w]) => { g.fillStyle = w; g.beginPath(); g.rect(-a / 2, y - h, a, h); g.fill(); g.stroke(); return y - h; }, .6); g.fillStyle = '#2f2830'; g.beginPath(); g.roundRect(-.9, -2.9, 1.8, 3.5, [.9, .9, 0, 0]); g.fill(); g.stroke(); g.fillStyle = '#6fae5a'; for (const [x, y, r] of [[-3.6, -1.2, .8], [2.9, -2.9, .7], [-1.2, -6.2, .6]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.restore(); }
  gua(g) { g.save(); g.translate(TAMBANG.x, TAMBANG.z + 1.4); g.lineWidth = .26; g.strokeStyle = TINTA; g.fillStyle = '#8d877b'; g.beginPath(); g.moveTo(-5.4, .4); g.lineTo(-4, -3.4); g.lineTo(-1.2, -5.4); g.lineTo(2, -4.8); g.lineTo(4.4, -2.6); g.lineTo(5.4, .4); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#a8a294'; g.beginPath(); g.moveTo(-4, -3.4); g.lineTo(-1.2, -5.4); g.lineTo(2, -4.8); g.lineTo(-1, -3.6); g.closePath(); g.fill(); g.fillStyle = '#241d26'; g.beginPath(); g.roundRect(-1.7, -2.8, 3.4, 3.2, [1.6, 1.6, 0, 0]); g.fill(); g.strokeStyle = '#9a6a3c'; g.lineWidth = .5; g.stroke(); g.restore(); }
  /* tulisan ukurannya tetap. yang saling timpa dilewat, yang penting didahulukan */
  tulisan(g) {
    const ada = []; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; const daftar = TITIK.filter(t => this.tampil(t)).sort((a, b) => (b === this.pilih) - (a === this.pilih) || a.p - b.p);
    for (const t of daftar) { const pil = t === this.pilih, papan = t.p < 3, f = papan ? 12.5 : 11.5; g.font = `800 ${f}px "Plus Jakarta Sans",sans-serif`; const [x, y0] = this.xy(t.x, t.z), lb = t.lb ||= g.measureText(t.nama).width / f, w = lb * f + (papan ? 16 : 6), h = papan ? 20 : 15, y = y0 + (t.rumah ? 2 : t.id === 'candi' ? 4.2 : t.id === 'tambang' ? 2.4 : 0) * this.s + (t.rumah || t.id === 'candi' || t.id === 'tambang' ? h / 2 + 1 : 0); if (x < -w || x > this.W + w || y < -20 || y > this.H + 20) continue; if (!pil && ada.some(q => abs(q[0] - x) < (q[2] + w) / 2 + 2 && abs(q[1] - y) < (q[3] + h) / 2 + 1)) continue; ada.push([x, y, w, h]);
      if (papan || pil) { g.fillStyle = pil ? '#ff8a3c' : KERTAS; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, h / 2); g.fill(); g.lineWidth = 1.5; g.strokeStyle = TINTA; g.stroke(); } else { g.lineWidth = 3.5; g.strokeStyle = KERTAS; g.strokeText(t.nama, x, y + .5); } g.fillStyle = '#3b2f2a'; g.fillText(t.nama, x, y + .5); }
  }
  orang(g) {
    const bulat = (x, y, r, w) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = w; g.fill(); g.lineWidth = 2; g.strokeStyle = TINTA; g.stroke(); }, pin = (x, y, w) => { g.fillStyle = '#2b1c1240'; g.beginPath(); g.ellipse(x, y + 1, 8, 3.2, 0, 0, 7); g.fill(); g.beginPath(); g.arc(x, y - 23, 12, PI * .84, PI * .16); g.lineTo(x, y); g.closePath(); g.fillStyle = w; g.fill(); g.lineWidth = 2; g.strokeStyle = TINTA; g.stroke(); };
    if (this.s > 4.4) for (const n of this.g.orang()) if (!n.di && this.g.S.kenal[n.id]) { const [x, y] = this.xy(n.x, n.z); bulat(x, y, 4, '#fff6e0'); }
    const t = this.g.tujuan(); if (t) { const [x, y] = this.xy(...t); pin(x, y, '#ffd23f'); g.fillStyle = TINTA; g.font = '800 16px "Plus Jakarta Sans",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('!', x, y - 22); }
    const [x, y] = this.xy(...this.g.posisi()); pin(x, y, '#e8472c'); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y - 23, 5, 0, 7); g.fill();
  }
}
