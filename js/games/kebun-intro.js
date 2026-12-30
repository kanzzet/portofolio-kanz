/* Film pembuka Kebun Diary: kebun Nenek dulu, kebun yang ditinggal, pikap dari kota, dan sampai di rumah.
   Semuanya pakai dunia yang sama dengan permainannya, jadi nggak ada yang perlu diunduh lagi. */
import * as T from '../vendor/three.module.min.js';
import { lantai, tinggi } from './kebun-peta.js?v=2';
const { min, max, sin, cos, abs, atan2, hypot, PI } = Math, lerp = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => max(a, min(b, v)), halus = k => (k = cl(k)) * k * (3 - 2 * k);
const RUTE = [[27, 0], [12, 0], [0, 0], [-12, -1], [-18.6, -4.4]], PANJANG = RUTE.slice(1).map((p, i) => hypot(p[0] - RUTE[i][0], p[1] - RUTE[i][1])), TOTAL = PANJANG.reduce((a, b) => a + b);
const diRute = s => { s = cl(s, 0, TOTAL); for (let i = 0; i < PANJANG.length; i++) { if (s <= PANJANG[i] || i === PANJANG.length - 1) { const k = s / PANJANG[i], a = RUTE[i], b = RUTE[i + 1]; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; } s -= PANJANG[i]; } };
/* adegan: lama, jam, hujan, tulisan */
const ADEGAN = [
  { lama: 6, jam: 16.6, hujan: 0, teks: 'Dulu, kebun Nenek Darmi yang paling subur di Kali Bening.', lampau: 1 },
  { lama: 5, jam: 18.2, hujan: 1, teks: 'Terus Nenek sakit, dan kebunnya nggak ada yang ngurus.' },
  { lama: 7.2, jam: 6.7, hujan: 0, teks: 'Sampai suatu pagi, ada pikap datang dari kota.' },
  { lama: 6.6, jam: 7, hujan: 0, teks: '' }
];
export class Intro {
  /* g: { scene, camera, dunia, ladang, aku, rocky, nenek, suara, layar(teks, judul, lampau), tirai(on), lebar() } */
  constructor(g) {
    this.g = g; this.n = -1; this.t = 0; this.total = 0; const m = this.mobil = new T.Group(); this.badanM = new T.Mesh(g.dunia.bentukDari(g.dunia.pikap()), g.dunia.bBenda); m.add(this.badanM); m.visible = false; g.scene.add(m); this.bm = g.dunia.bayangBulat(2); this.bm.visible = false; this.ganti(0);
  }
  kamera(x, z, jauh, sudut = .8, y0 = 0) { const c = this.g.camera, k = this.g.lebar() < 1.6 ? 1.15 : 1; const y = max(0, tinggi(x, z)) + y0; c.position.set(x, y + sin(sudut) * jauh * k, z + cos(sudut) * jauh * k); c.rotation.set(-sudut, 0, 0); }
  ganti(n) {
    this.n = n; this.t = 0; const g = this.g, a = ADEGAN[n]; g.layar(a.teks, '', a.lampau); g.dunia.waktu(a.jam, a.hujan); g.aku.g.visible = n >= 2; g.rocky.g.visible = n === 3 || n === 0; this.mobil.visible = this.bm.visible = n >= 2; g.nenek.g.visible = n === 0;
    if (n < 2) { const T_ = ['padi', 'jagung', 'tomat', 'labu', 'cabai', 'semangka', 'terong', 'kangkung', 'bawang', 'melati'], petak = Array.from({ length: 160 }, (_, i) => { const y = i / 16 | 0; return n ? { k: (i * 37 % 10) < 6 ? 1 : (i * 13 % 7) < 2 ? 2 : (i * 11 % 9) < 2 ? 3 : 0 } : { k: 0, c: 1, b: 0, t: T_[y], u: 99 }; }); g.ladang.segar(petak, tinggi, []); }
    if (n === 2) { g.petak(); g.suara.mesin?.(); } if (n === 3) { g.aku.arah = g.aku.g.rotation.y = -.4; }
  }
  maju(dt) {
    const g = this.g, a = ADEGAN[this.n]; this.t += dt; this.total += dt; const t = this.t, k = t / a.lama; if (t > a.lama - .35 && !this.gelap) { this.gelap = 1; g.tirai(1); } if (t >= a.lama) { if (this.n === ADEGAN.length - 1) return false; this.ganti(this.n + 1); this.gelap = 0; g.tirai(0); return this.maju(0); }
    let fx = -32, fz = 1;
    if (this.n === 0) { const n = g.nenek, x = -33.2, z = -5.1; n.g.position.set(x, lantai(x, z), z); n.arah = .15; n.maju(dt, 0, t > 2.2 ? 'dada' : ''); const r = g.rocky; r.g.position.set(-31.6, lantai(-31.6, -4.8), -4.8); r.arah = .3; r.maju(dt, 0, 1, 1); this.kamera(lerp(-33, -34, halus(k)), lerp(-3.4, 1.4, halus(k)), lerp(8.5, 17.5, halus(k)), lerp(.55, .78, halus(k)), .6); }
    else if (this.n === 1) { fx = lerp(-37, -34, k); this.kamera(fx, 0, lerp(16, 14.5, k), .72); }
    else {
      const lama = ADEGAN[2].lama, s = this.n === 2 ? TOTAL * .8 * k : TOTAL * (.8 + .2 * (1 - (1 - cl(t / 1.7)) ** 2)), [x, z] = diRute(s), [x2, z2] = diRute(s + .6), jalan = this.n === 2 || t < 1.7; if (jalan && s < TOTAL - .7) this.arah = atan2(x2 - x, z2 - z); const ar = this.arah, ux = sin(ar), uz = cos(ar), y1 = lantai(x + ux * 1.2, z + uz * 1.2), y0 = lantai(x - ux * 1.2, z - uz * 1.2), y = (y0 + y1) / 2 + (jalan ? abs(sin(t * 13)) * .035 : 0), m = this.mobil; m.position.set(x, y, z); m.rotation.set(-atan2(y1 - y0, 2.4), ar, 0, 'YXZ'); this.bm.position.set(x, y + .05, z); if (jalan && sin(t * 40) > .5) g.dunia.percik(x - ux * 1.7, y0 + .15, z - uz * 1.7, 1, .5, '#d9c79a', 2, .3); void lama;
      const o = g.aku, bx = x - ux * .95, bz = z - uz * .95; const turun = this.n === 3 ? cl((t - 2) / .55) : 0, sx = -21.6, sz = -3; if (turun < 1) { o.g.position.set(lerp(bx, sx, turun), lerp(y + .72, lantai(sx, sz), turun) + sin(turun * PI) * .9, lerp(bz, sz, turun)); o.arah = this.n === 2 ? ar + .5 : turun ? -1 : ar; o.g.rotation.y = this.n === 2 ? o.arah : o.g.rotation.y; o.maju(dt, 0, turun ? 'angkat' : 'duduk'); if (turun === 0) this.kena = 0; } else { if (!this.kena) { this.kena = 1; g.dunia.percik(sx, lantai(sx, sz) + .1, sz, 10, .7, '#d9c79a', 4, .2); g.suara.langkah('rumput'); } o.g.position.set(sx, lantai(sx, sz), sz); o.arah = t > 3 ? 0 : -1.2; o.maju(dt, 0, t > 3 ? 'dada' : ''); }
      if (this.n === 3) { const r = g.rocky, q = cl((t - 2.3) / 1.6), rx = lerp(-29, -22.6, q), rz = lerp(-5.4, -2.6, q); r.g.position.set(rx, lantai(rx, rz), rz); r.arah = q < 1 ? 1.2 : .3; r.maju(dt, q > 0 && q < 1 ? 4 : 0, q >= 1, q >= 1); if (t > 3.1 && !this.judul) { this.judul = 1; g.layar('', 'Kebun Diary', 0); g.suara.dapat(2); } const c = halus((t - 1.6) / 2); fx = lerp(x, -22, c); fz = lerp(z, -4.4, c); this.kamera(fx, fz, lerp(12.5, 9.5, c), lerp(.66, .6, c), .4); } else { fx = x - 1.5; fz = z + .4; this.kamera(fx, fz, lerp(17, 12.5, halus(k)), lerp(.8, .66, halus(k)), .2); }
    }
    this.fokus = { x: fx, z: fz }; g.dunia.maju(dt, this.total + 50, this.fokus, a.hujan); g.suara.suasana(this.total, .05, 0, a.hujan); return true;
  }
  buang() { const g = this.g; g.scene.remove(this.mobil, this.bm); this.badanM.geometry.dispose(); g.layar('', '', 0, 1); g.tirai(0); }
}
