/* Bentuk 3D petak kebun: tanah cangkulan, rumput liar, batu, tunggul, dan 14 tanaman dari bibit sampai siap panen. */
import * as T from '../vendor/three.module.min.js';
import { K, B, C, daun, helai, rakit, bentukDari, kerucut } from './kebun-bentuk.js?v=10';
import { PER_ID } from './kebun-data.js?v=10';
import { pusatPetak } from './kebun-peta.js?v=10';
const { sin, cos, PI, floor } = Math, DH = '#4f9f45', DM = '#7cc04f';
const ring = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * PI * 2, i)).flat();
const rumpun = (n, w, w2, h, l, r) => ring(n, (a, i) => helai(i % 2 ? w : w2, cos(a * 2.3) * r, sin(a * 2.3) * r, a, h * (.8 + (i % 3) * .14), l));
const semak = (w, h, r) => [C('#5f8a3c', 0, h * .3, 0, .03, .04, h * .6, 5), B(w, 0, h * .62, 0, r, h * .36, r, .5, 1), B(DM, r * .4, h * .78, r * .3, r * .55, h * .22, r * .55, .5, 1), ...ring(8, (a, i) => [daun(i % 2 ? DM : '#5fae48', cos(a) * r * .55, h * (.42 + i % 3 * .16), sin(a) * r * .55, -a, r * .95, r * .42, 1.2, '#8fd05c', .5, .55)]), ...ring(5, a => [daun('#8fd05c', 0, h * .86, 0, a + .4, r * .9, r * .4, 1.2, DM, .5, .9)])];
const kembang = (w, h, r) => ring(5, (a, i) => [B(w, cos(a + .6) * r, h * (.5 + i % 3 * .16), sin(a + .6) * r, .055, .045, .055, .5, 0), B('#ffd54a', cos(a + .6) * r * 1.14, h * (.5 + i % 3 * .16) + .015, sin(a + .6) * r * 1.14, .022, .022, .022, .5, 0)]);
const buah = (w, p, r, ry = r) => p.map(([x, y, z]) => B(w, x, y, z, r, ry, r, .4, 1));
const tiang = (h) => [K('#b98350', 0, h / 2, -.12, .05, h, .05)];
const roset = (n, w, w2, pj, lb, y = .06, naik = .7) => ring(n, (a, i) => [daun(i % 2 ? w : w2, 0, y, 0, a + .3, pj * (.85 + (i % 2) * .2), lb, 1.3, w2, .6, naik)]);
/* tiap tanaman: [muda, besar, siap] */
const RESEP = {
  kangkung: () => [rumpun(6, '#5fae48', '#7cc04f', .2, .05, .16), [...rumpun(8, '#4f9f45', '#6cb644', .32, .06, .22), ...roset(4, '#5fae48', '#7cc04f', .24, .12, .12)], [...rumpun(11, '#4f9f45', '#6cb644', .44, .07, .27), ...roset(7, '#5fae48', '#8fd05c', .36, .15, .16, .9)]],
  bayam: () => [roset(4, '#5fae48', '#7cc04f', .2, .14), roset(6, '#4f9f45', '#6cb644', .3, .2, .06, .9), [...roset(8, '#4f9f45', '#6cb644', .4, .25, .06, .8), ...roset(5, '#8fd05c', '#7cc04f', .26, .2, .14, 1.2), C('#d86a8a', 0, .1, 0, .05, .06, .16, 6)]],
  terong: () => { const s = semak('#5a8f4a', .5, .24); return [semak('#6cb644', .26, .15), [...s, ...kembang('#b08ae0', .5, .29)], [...semak('#5a8f4a', .62, .28), ...[[.24, .24, .14], [-.2, .2, .2], [.05, .2, .3], [-.26, .3, -.02]].flatMap(([x, y, z]) => [B('#6a3f9a', x, y, z, .075, .15, .075, 0, 1), B('#4f8a3c', x, y + .13, z, .06, .035, .06, 0, 0)])]]; },
  padi: () => [rumpun(6, '#8ccb4c', '#6cb644', .26, .045, .14), rumpun(11, '#7cc04f', '#5fae48', .46, .05, .22), [...rumpun(12, '#d9c04a', '#b9b04a', .5, .05, .24), ...ring(8, (a, i) => [B('#f0c94a', cos(a) * .26, .42 + (i % 2) * .07, sin(a) * .26, .045, .12, .045, .8, 0)])]],
  singkong: () => { const b = (h, n) => [C('#a8744a', 0, h / 2, 0, .035, .045, h, 6), ...ring(n, (a, i) => [daun(i % 2 ? DH : '#6cb644', 0, h * (.62 + (i % 3) * .18), 0, a * 2.1, .38, .17, 1.1, DM, .7, .35)])]; return [b(.3, 5), b(.6, 8), [...b(.82, 11), B('#b5733a', .12, .07, .1, .09, .07, .2), B('#a8623a', -.13, .06, .08, .18, .06, .08)]]; },
  labu: () => { const d = [...roset(6, DH, '#6cb644', .4, .32, .1, .5)]; return [roset(4, '#6cb644', DM, .24, .2), [...d, B('#ffd54a', .2, .22, .1, .07, .06, .07, .4, 0)], [...d, B('#f08a2c', 0, .22, .1, .27, .2, .27, 0, 2), B('#e0762a', .13, .22, .1, .19, .19, .24, 0, 1), B('#e0762a', -.13, .22, .1, .19, .19, .24, 0, 1), C('#5f8a3c', 0, .44, .1, .03, .05, .12, 5)]]; },
  bawang: () => { const d = (h, n) => ring(n, a => [C('#5fae48', cos(a) * .12, h / 2, sin(a) * .12, .012, .028, h, 5, [sin(a) * .25, 0, -cos(a) * .25])]); return [d(.18, 4), d(.32, 6), [...d(.4, 7), ...ring(5, a => [B('#c0407a', cos(a) * .15, .07, sin(a) * .15, .09, .085, .09, 0, 1)])]]; },
  tomat: () => [semak('#6cb644', .26, .15), [...tiang(.72), ...semak(DH, .56, .22), ...kembang('#ffe27a', .56, .27)], [...tiang(.82), ...semak(DH, .72, .26), ...buah('#e8402c', [[.2, .3, .18], [-.2, .42, .16], [.05, .56, .24], [-.08, .24, .24], [.24, .52, .02]], .09)]],
  kacang: () => { const t = [K('#b98350', -.16, .5, 0, .04, 1, .04, 0, 0, -.16), K('#b98350', .16, .5, 0, .04, 1, .04, 0, 0, .16)], d = [[-.13, .3], [.12, .42], [-.08, .58], [.08, .74], [0, .9]].map(([x, y], i) => B(i % 2 ? DH : '#6cb644', x, y, .04, .16, .11, .13, .5, 1)); return [semak('#6cb644', .28, .14), [...t, ...d.slice(0, 3)], [...t, ...d, ...[[-.2, .42], [.2, .5], [-.12, .7], [.14, .78], [.02, .5]].map(([x, y]) => C('#9ad05a', x, y - .1, .17, .02, .018, .36, 5))]]; },
  cabai: () => [semak('#6cb644', .26, .15), [...semak(DH, .48, .22), ...kembang('#ffffff', .48, .27)], [...semak('#4f9f45', .58, .26), ...[[.22, .28, .16], [-.2, .24, .18], [.02, .4, .27], [-.24, .42, .06], [.12, .2, .26], [.26, .44, .02]].map(p => B('#e8402c', ...p, .035, .11, .035, .4, 0))]],
  jagung: () => { const b = (h, n) => [C('#7fb04c', 0, h / 2, 0, .035, .05, h, 6), ...Array.from({ length: n }, (_, i) => daun(i % 2 ? '#5fae48' : '#6cb644', 0, h * (.25 + i / n * .6), 0, i * 1.9, .5, .13, 1.6, '#84c74f', .8, .8))]; return [b(.3, 3), b(.8, 5), [...b(1.15, 6), ...[[.1, .55, .07], [-.09, .7, .08]].flatMap(([x, y, z]) => [B('#f5cf45', x, y, z, .07, .16, .07, .3, 1), B('#8fcf5a', x, y - .1, z, .075, .09, .075, .3, 0)]), ...[0, 1, 2, 3].map(i => C('#e0c070', cos(i * 1.6) * .05, 1.24, sin(i * 1.6) * .05, .01, .015, .2, 4, [sin(i * 1.6) * .4, 0, -cos(i * 1.6) * .4]))]]; },
  semangka: () => { const d = roset(7, '#5f9f55', '#7ab55c', .4, .2, .08, .4); return [roset(4, '#6cb644', DM, .24, .15), [...d, B('#8fcf5a', .1, .1, .12, .1, .09, .1, 0, 1)], [...d, B('#3f8f45', 0, .22, .08, .3, .23, .25, 0, 2), ...[-.18, -.06, .06, .18].map(x => B('#a5dc6a', x, .22, .08, .022, .2 + (.18 - Math.abs(x)) * .22, .22 + (.18 - Math.abs(x)) * .2, 0, 1))]]; },
  ubi: () => { const d = n => ring(n, (a, i) => [B(i % 2 ? '#5f8f4a' : '#7a5a8a', cos(a) * (.14 + i % 3 * .07), .09 + i % 2 * .04, sin(a) * (.14 + i % 3 * .07), .11, .045, .1, .3, 0)]); return [d(4), d(8), [...d(11), B('#a83f6a', .16, .07, .2, .17, .09, .09, 0, 1), B('#b84f7a', -.18, .07, .12, .1, .085, .16, 0, 1)]]; },
  melati: () => { const s = semak('#4f8f4a', .46, .26); return [semak('#6cb644', .26, .15), s, [...s, ...[[.18, .42, .2], [-.18, .36, .22], [.02, .52, .2], [-.24, .5, .02], [.26, .5, 0], [.06, .3, .29], [-.05, .6, .02]].flatMap(p => [B('#ffffff', ...p, .07, .05, .07, .5, 0), B('#ffe27a', p[0], p[1] + .035, p[2] + .02, .025, .025, .025, .5, 0)])]]; }
};
const UMUM = {
  tanah: () => [B('#ffffff', 0, .0, 0, .5, .07, .5, 0, 2), ...[-.3, 0, .3].map(z => C('#ffffff', 0, .035, z, .1, .1, .86, 7, [0, 0, PI / 2]))],
  bibit: () => [B('#d9ab72', .12, .13, .08, .035), B('#d9ab72', -.12, .13, 0, .035), B('#d9ab72', .02, .13, -.12, .035)],
  tunas: () => [daun('#8fd05c', 0, .1, 0, .4, .18, .11, 1.2, '#7cc04f', .5, .9), daun('#8fd05c', 0, .1, 0, .4 + PI, .18, .11, 1.2, '#7cc04f', .5, .9), C('#7cc04f', 0, .1, 0, .015, .02, .1, 5)],
  liar: () => [...rumpun(10, '#4c9a44', '#6cb544', .42, .06, .24), ...roset(5, '#5da843', '#74bb4c', .34, .1, .04, .8), B('#ffe9a0', .15, .4, .08, .05, .04, .05, 1.5, 0)],
  batu: () => [B('#9aa0a0', 0, .2, 0, .38, .3, .34, 0, 1), B('#b2b7b5', .1, .28, .06, .24, .2, .22, 0, 0), B('#8b9293', -.24, .1, .2, .16, .13, .15, 0, 1)],
  tunggul: () => [C('#8a5a36', 0, .2, 0, .27, .33, .42, 10), C('#e0b67c', 0, .415, 0, .24, .24, .02, 12), C('#b98350', 0, .428, 0, .14, .14, .012, 12), C('#e0b67c', 0, .436, 0, .08, .08, .01, 10), ...ring(4, a => [B('#7a4c2c', cos(a + .5) * .32, .06, sin(a + .5) * .32, .14, .08, .1)])],
  gelondong: () => [C('#8a5a36', 0, .24, 0, .24, .24, 1.15, 10, [0, 0, PI / 2]), ...[-.58, .58].flatMap(x => [C('#e0b67c', x, .24, 0, .21, .21, .02, 12, [0, 0, PI / 2]), C('#b98350', x * 1.02, .24, 0, .11, .11, .02, 10, [0, 0, PI / 2])]), C('#8a5a36', .2, .46, .04, .05, .06, .2, 6, [.3, 0, -.3]), B('#6fb551', -.2, .45, .05, .16, .05, .12)],
  jamur: () => [[0, 0, 1], [.2, .12, .7], [-.17, .15, .8]].flatMap(([x, z, s]) => [C('#fff3df', x, .1 * s, z, .05 * s, .06 * s, .2 * s, 7), B('#c9683a', x, .21 * s, z, .15 * s, .1 * s, .15 * s, 0, 1), B('#fff3df', x + .05 * s, .29 * s, z + .06 * s, .03, .02, .03, 0, 0)]),
  pisang: () => ring(5, (a, i) => [B(i % 2 ? '#f2d13d' : '#ffe05a', cos(a * .3 - .6) * .2, .1 + i * .02, sin(a * .3 - .6) * .2 + .05, .2, .06, .07), B('#7a5a2c', cos(a * .3 - .6) * .02 - .02, .16, .02, .05, .05, .05, 0, 0)]),
  mangga: () => [B('#f0a52c', -.1, .13, 0, .13, .12, .11, 0, 1), B('#8fc04a', .14, .12, .1, .12, .11, .1, 0, 1), B('#f0a52c', .05, .11, -.14, .11, .1, .1, 0, 1), daun('#4f9f45', 0, .2, 0, 1, .25, .1, 1)],
  madu: () => [C('#8a5a36', 0, .28, 0, .2, .24, .56, 9), C('#e0b67c', 0, .565, 0, .17, .17, .02, 10), B('#f0a52c', .02, .68, .02, .17, .16, .16, 0, 1), B('#d9861f', .02, .6, .02, .18, .06, .17, 0, 1), B('#ffd27a', .07, .74, .12, .05, .05, .03, 0, 0), B('#5a3a1c', .03, .64, .17, .04, .04, .02, 0, 0)],
  kelapa: () => [B('#6fae4a', -.12, .16, 0, .17, .16, .16, 0, 1), B('#8a5f3a', .17, .14, .08, .15, .14, .14, 0, 1), B('#7ab84f', .04, .13, -.18, .15, .13, .14, 0, 1), B('#5a3a24', .2, .2, .19, .03, .03, .02, 0, 0), daun('#4f9f45', -.1, .3, 0, 2, .3, .1, 1)],
  jahe: () => [...ring(5, (a, i) => [C('#6cb644', cos(a) * .1, .24, sin(a) * .1, .014, .022, .48, 5, [sin(a) * .2, 0, -cos(a) * .2]), daun(i % 2 ? '#5fae48' : '#7cc04f', cos(a) * .13, .34, sin(a) * .13, -a, .32, .09, 1.2, '#8fd05c', .8, .7)]), B('#d9b070', .08, .06, .14, .15, .07, .08, 0, 1), B('#c99a58', -.1, .05, .1, .1, .06, .07, 0, 1), B('#f08aa8', 0, .3, .04, .05, .09, .05, .8, 0)],
  daunobat: () => [...roset(7, '#3f9a6a', '#5cba84', .36, .17, .08, 1), ...roset(4, '#7ad0a0', '#5cba84', .22, .13, .16, 1.2), ...ring(3, a => [C('#5cba84', cos(a) * .06, .24, sin(a) * .06, .01, .014, .32, 5), B('#e8e0ff', cos(a) * .06, .43, sin(a) * .06, .05, .07, .05, 1, 0)])],
  rebung: () => [[0, 0, 1], [.2, .1, .7]].flatMap(([x, z, s]) => [{ g: kerucut(8), w: '#b98f4c', p: [x, .22 * s, z], s: [.12 * s, .46 * s, .12 * s] }, { g: kerucut(8), w: '#d9c07a', p: [x, .12 * s, z + .02], s: [.15 * s, .26 * s, .14 * s] }, { g: kerucut(6), w: '#7fae4c', p: [x, .42 * s, z], s: [.05 * s, .16 * s, .05 * s] }])
};
/* tahap: bibit, tunas, 0 muda, 1 besar, 2 siap */
export function tahap(t, u) { const k = u / t.hari; return k >= 1 ? 2 : u === 0 ? 'bibit' : k < .34 ? 'tunas' : k < .67 ? 0 : 1; }
const warnaMentah = h => { const c = new T.Color(); c.setHex(parseInt(h.slice(1), 16), T.LinearSRGBColorSpace); return c; };

export class Ladang {
  constructor(scene, bahan) { this.scene = scene; this.bahan = bahan; this.m = {}; this.o = new T.Object3D(); this.kering = warnaMentah('#a8734a'); this.basah = warnaMentah('#6b4630'); this.putih = warnaMentah('#ffffff'); this.layu = warnaMentah('#b09468'); }
  kotak(k) { if (this.m[k]) return this.m[k]; const [a, b] = k.split(':'), g = bentukDari(rakit((b ? RESEP[a]()[+b] : UMUM[a]()))), m = new T.InstancedMesh(g, this.bahan, 180); m.frustumCulled = false; m.receiveShadow = true; m.count = 0; m.setColorAt(0, this.putih); this.scene.add(m); return this.m[k] = m; }
  pasang(k, x, y, z, ry, s, w = this.putih, sy = s) { const m = this.kotak(k), i = m.count; if (i >= 180) return; const o = this.o; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.set(s, sy, s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, w); m.count++; }
  /* susun ulang semua petak. liar: [{ x, y, z, j, h }] di hutan */
  segar(petak, tinggi, liar) {
    for (const m of Object.values(this.m)) m.count = 0;
    petak.forEach((s, i) => { const [x, z] = pusatPetak(i), y = tinggi(x, z), a = i * 2.4, v = .92 + (i * 7 % 5) * .04;
      if (s.c) this.pasang('tanah', x, y, z, 0, 1, s.b ? this.basah : this.kering); if (s.k) this.pasang(['', 'liar', 'batu', 'tunggul'][s.k], x, y - .02, z, a, v);
      if (s.t) { const t = tahap(PER_ID[s.t], s.u); this.pasang(typeof t === 'string' ? t : `${s.t}:${t}`, x, y + .04, z, t === 2 ? 0 : floor(a) % 4 * .5, s.m ? .9 : v, s.m ? this.layu : this.putih, s.m ? .55 : v); } });
    for (const o of liar) this.pasang(o.j === 'kayu' ? 'gelondong' : o.j, o.x, o.y - .02, o.z, o.j === 'kayu' || o.j === 'batu' ? o.x : 0, o.j === 'batu' ? 1.35 : o.j === 'kayu' ? 1 : 1.25);
    for (const m of Object.values(this.m)) { m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
  }
  buang() { for (const m of Object.values(this.m)) { this.scene.remove(m); m.geometry.dispose(); m.dispose(); } this.m = {}; }
}
