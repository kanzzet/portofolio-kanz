/* Film nikahan di alun-alun: jalan ke pelaminan, akad, sah, terus pulang ke rumah. Dunianya sama dengan permainannya. */
import * as T from '../vendor/three.module.min.js';
import { lantai, tinggi } from './kebun-peta.js?v=14';
import { riasan, posekan } from './kebun-karakter.js?v=14';
const { min, max, sin, cos, PI, random } = Math, lerp = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => max(a, min(b, v)), halus = k => (k = cl(k)) * k * (3 - 2 * k);
const PX = 26.4, PZ = -4, BUNGA = ['#ff8aa8', '#ffffff', '#ffd54a', '#ffb3c6'];
export class Nikahan {
  /* g: seperti Intro, ditambah warga, pasangan, nama, tambahanBaju (boleh dilepas sesudahnya) */
  constructor(g) {
    this.g = g; this.n = -1; this.total = 0; this.p = new T.Mesh(g.dunia.bentukDari(g.dunia.pelaminan()), g.dunia.bBenda); this.p.castShadow = this.p.receiveShadow = true; this.p.position.set(PX, tinggi(PX, PZ) + .02, PZ); g.scene.add(this.p);
    this.rias = [g.aku, g.pasangan].flatMap((o, i) => riasan(o, i ? g.cewekDia : !g.cewekDia)); this.imam = g.warga.find(n => n.id === 'mahmud'); this.tamu = g.warga.filter(n => n !== g.pasangan && n !== this.imam && n.id !== 'nenek'); this.nenek = g.warga.find(n => n.id === 'nenek');
    /* tamu di kiri dan kanan jalan, yang kecil di depan */
    const kecil = ['udin', 'sari', 'butet']; this.tamu.sort((a, b) => kecil.includes(b.id) - kecil.includes(a.id)); this.tamu.forEach((n, i) => { const s = i % 2 ? 1 : -1, q = i >> 1; n.tx = PX + s * (1.3 + q % 5 * .92 + (q / 5 & 1) * .3); n.tz = -1.55 + (q / 5 | 0) * .98; n.ts = s; n.tf = (i * 37 % 10) / 10; }); this.ganti(0);
  }
  kamera(x, z, jauh, sudut, y0 = 0) { const c = this.g.camera, k = this.g.lebar() < 1.6 ? 1.12 : 1, y = max(0, tinggi(x, z)) + y0; c.position.set(x, y + sin(sudut) * jauh * k, z + cos(sudut) * jauh * k); c.rotation.set(-sudut, 0, 0); this.fokus = { x, z }; }
  taruh(o, x, z, arah, y = 0) { o.g.visible = true; o.g.position.set(x, lantai(x, z) + y, z); o.arah = arah; }
  ganti(n) {
    this.n = n; this.t = 0; const g = this.g; g.dunia.waktu(n === 3 ? 17.3 : 9, 0); g.layar(['Hari yang ditunggu akhirnya datang.', 'Pak Haji Mahmud yang mimpin akadnya. Semua warga jadi saksi.', '', `Mulai hari ini, rumah Nenek Darmi tambah rame.`][n], n === 3 ? `${g.nama[0]} & ${g.nama[1]}` : '', 0);
    for (const o of this.tamu) { if (n < 3) this.taruh(o, o.tx, o.tz, PI + (PX - o.tx) * .12); o.g.visible = n === 1 ? Math.abs(o.tx - PX) > 3.4 : n < 3; } this.imam.g.visible = n < 3; for (const o of g.warga) o.g.rotation.y = o.arah; this.sah = 0; for (const o of [g.aku, g.pasangan]) { o.arah = o.g.rotation.y = n < 1 ? PI : 0; } if (n === 3) g.suara.dapat(1);
  }
  maju(dt) {
    const g = this.g, LAMA = [6.4, 6.4, 6.6, 6.4]; this.t += dt; this.total += dt; const t = this.t, L = LAMA[this.n], k = t / L; if (t > L - .35 && !this.gelap) { this.gelap = 1; g.tirai(1); } if (t >= L) { if (this.n === 3) return false; this.ganti(this.n + 1); this.gelap = 0; g.tirai(0); return this.maju(0); }
    const A = g.aku, B = g.pasangan, r = g.rocky; r.g.visible = true;
    if (this.n < 3) {
      const naik = .15; if (this.n === 0) { const q = cl(t / 5.4), z = lerp(4.6, PZ + .3, q), y = z < PZ + 1.1 ? naik : 0; this.taruh(A, PX - .42, z, PI, y); this.taruh(B, PX + .42, z, PI, y); for (const o of [A, B]) o.maju(dt, q < 1 ? 1.5 : 0, ''); this.taruh(r, PX, z + 1.1, PI); r.maju(dt, q < 1 ? 1.5 : 0, q >= 1, 0); }
      else { const h = this.n === 2 ? 0 : .95 * halus(t / 1); this.taruh(A, PX - .44, PZ + .3, h, naik); this.taruh(B, PX + .44, PZ + .3, -h, naik); const ramai = this.n === 2 && t > .8; A.maju(dt, 0, ramai ? 'dada' : ''); B.maju(dt, 0, ramai ? 'dada' : ''); if (!ramai) { A.ka.rotation.set(-.75, 0, .35); B.ki.rotation.set(-.75, 0, -.35); } this.taruh(r, PX - 1.15, PZ + .55, .4, naik); r.maju(dt, 0, 1, ramai ? 1 : 0); }
      this.taruh(this.imam, PX + (this.n ? 1.5 : 0), PZ - (this.n ? -.1 : .5), this.n ? -.9 : 0, naik); this.imam.maju(dt, 0, ''); posekan(this.imam, 'mahmud');
      this.taruh(this.nenek, PX - 1.95, PZ + .1, .5, naik); this.nenek.maju(dt, 0, ''); posekan(this.nenek, 'nenek');
      for (const o of this.tamu) { if (!o.g.visible) continue; if (this.n === 2 && t > .5 + o.tf * .5) o.arah = -o.ts * .35; const sorak = this.n === 2 && t > .7 + o.tf * .5; o.maju(dt, 0, sorak ? 'dada' : ''); if (sorak) o.g.position.y = lantai(o.tx, o.tz) + Math.abs(sin((t + o.tf) * 7)) * .13; else posekan(o, o.id); }
      if (this.n === 2 && t > 2.9 && this.sah === 1) { this.sah = 2; g.layar('', '', 0); }
      if (this.n === 2 && t > .6) { if (!this.sah) { this.sah = 1; g.layar('', 'Sah!', 0); g.suara.dapat(2); } if (random() < dt * 34) g.dunia.percik(PX + (random() - .5) * 8, 4.2, PZ + random() * 5, 1, .7, BUNGA[random() * 4 | 0], .3, .3); }
      if (this.n === 0) this.kamera(PX, lerp(1, -1.6, halus(k)), lerp(15, 11.5, halus(k)), .62, .4); else if (this.n === 1) this.kamera(PX + .2, PZ + .6, lerp(6.4, 5.4, halus(k)), .36, 1); else this.kamera(PX, lerp(PZ + .8, -1.3, halus((t - .8) / 3)), lerp(6.4, 11, halus((t - .8) / 3)), lerp(.4, .56, halus((t - .8) / 3)), lerp(1.75, 1.2, halus((t - .8) / 3)));
    } else { const z = -5.4, x = -31.8; this.taruh(A, x - .44, z, .12); this.taruh(B, x + .44, z, -.12); this.taruh(this.nenek, x - 1.5, z - .3, .3); this.taruh(r, x + 1.35, z + .3, -.3); for (const o of [A, B]) o.maju(dt, 0, t > 1.6 && t < 4.6 ? 'dada' : ''); this.nenek.maju(dt, 0, ''); posekan(this.nenek, 'nenek'); r.maju(dt, 0, 1, 1); if (random() < dt * 9) g.dunia.percik(x + (random() - .5) * 3, 2.9, z + .2, 1, .5, '#ff7d9a', -.5, .24); this.kamera(x, z + .3, lerp(8.6, 7, halus(k)), .42, 1.3); }
    g.dunia.maju(dt, this.total + 80, this.fokus, 0); g.suara.suasana(this.total, .05, 0, 0); return true;
  }
  buang() { const g = this.g; g.scene.remove(this.p); this.p.geometry.dispose(); for (const m of this.rias) { m.removeFromParent(); m.geometry.dispose(); } for (const o of g.warga) o.g.visible = false; g.layar('', '', 0); g.tirai(0); }
}
