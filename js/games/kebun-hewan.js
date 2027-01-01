/* Hewan Panen Nusantara: sapi dan Rocky si kucing tuxedo. Ayam memakai bentuk dari mancing-orang.js. */
import * as T from '../vendor/three.module.min.js';
import { satu, bahan } from './mancing-orang.js?v=4';
const { sin, abs, min, atan2, random, cos } = Math, lerp = (a, b, k) => a + (b - a) * k;
let G = {}; const geo = (k, f) => G[k] ||= f().toNonIndexed(), bola = () => geo('b', () => new T.SphereGeometry(1, 14, 10)), kapsul = (r, h) => geo(`c${r},${h}`, () => new T.CapsuleGeometry(r, h, 4, 10)), kotak = () => geo('x', () => new T.BoxGeometry(1, 1, 1)), tabung = (a, b) => geo(`t${a},${b}`, () => new T.CylinderGeometry(a, b, 1, 10)), kerucut = () => geo('k', () => new T.ConeGeometry(1, 1, 9));
export const O = (w, x, y, z, a, b = a, c = a, r, g = bola()) => ({ g, w, p: [x, y, z], s: [a, b, c], r });
export const X = (w, x, y, z, a, b, c, r) => O(w, x, y, z, a, b, c, r, kotak());
export const Y = (w, x, y, z, a, b, h, r) => ({ g: tabung(a, b), w, p: [x, y, z], s: [1, h, 1], r });
export const tokoh = (bagian, garis = 1) => { const g = satu(bagian), m = new T.Mesh(g, bahan().cat); if (garis) m.add(new T.Mesh(g, bahan().garis)); return m; };
export const lepasHewan = () => { G = {}; };

export class Kaki4 {
  constructor(scene) { this.g = new T.Group(); this.b = new T.Group(); this.g.add(this.b); this.kaki = []; this.t = random() * 9; this.f = 0; this.arah = 0; this.scene = scene; scene.add(this.g); }
  pasangKaki(letak, y, isi) { this.kaki = letak.map(([x, z]) => { const o = new T.Group(); o.position.set(x, y, z); o.add(tokoh(isi)); this.b.add(o); return o; }); }
  langkah(dt, laju, k = 5, a = .6) { this.t += dt; let d = this.arah - this.g.rotation.y; d = atan2(sin(d), cos(d)); this.g.rotation.y += d * min(1, dt * 7); this.f += dt * (k + laju * 3); const j = min(1, laju / 1.2), s = sin(this.f) * a * j; [s, -s, -s, s].forEach((v, i) => { if (this.kaki[i]) this.kaki[i].rotation.x = v; }); this.b.position.y = abs(sin(this.f)) * .03 * j; }
  buang() { this.scene.remove(this.g); this.g.traverse(o => o.geometry?.dispose()); }
}
export class Sapi extends Kaki4 {
  constructor(scene, n = 0) {
    super(scene); const w = ['#fff8ec', '#c98a54'][n % 2], b = ['#4a3a36', '#a86a3c'][n % 2];
    this.b.add(tokoh([O(w, 0, .82, 0, .4, .38, .66), O(b, .27, .95, .15, .18, .22, .26), O(b, -.26, .86, -.28, .19, .24, .22), O(b, .1, 1.14, -.3, .2, .1, .2), O('#ffb3ab', 0, .5, -.28, .17, .1, .17)]));
    this.kp = new T.Group(); this.kp.position.set(0, 1.08, .66); this.kp.add(tokoh([O(w, 0, .02, .04, .25, .25, .24), O('#ffb3ab', 0, -.1, .22, .2, .14, .13), O(b, .13, .14, .08, .13, .13, .16), O('#2b2430', -.13, .06, .25, .035, .05, .025), O('#2b2430', .13, .06, .25, .035, .05, .025), O('#8a4a48', -.07, -.08, .345, .025, .03, .015), O('#8a4a48', .07, -.08, .345, .025, .03, .015), ...[-1, 1].flatMap(s => [O(w, s * .3, .1, 0, .13, .06, .07, [0, 0, s * -.3]), { g: kerucut(), w: '#e6d3a8', p: [s * .14, .3, 0], s: [.045, .16, .045], r: [0, 0, s * -.35] }]), O('#ffd54a', 0, -.27, .1, .07)])); this.b.add(this.kp);
    this.pasangKaki([[-.22, .4], [.22, .4], [-.22, -.4], [.22, -.4]], .55, [{ g: kapsul(.095, .28), w, p: [0, -.22, 0] }, O('#4a3a36', 0, -.47, .01, .11, .07, .12)]); this.ek = new T.Group(); this.ek.position.set(0, 1, -.64); this.ek.add(tokoh([{ g: kapsul(.025, .4), w, p: [0, -.24, -.03] }, O(b, 0, -.5, -.03, .06, .1, .06)])); this.b.add(this.ek);
  }
  maju(dt, laju, makan) { this.langkah(dt, laju, 4, .5); const t = this.t; this.kp.rotation.x = lerp(this.kp.rotation.x, makan ? .85 + sin(t * 6) * .07 : sin(t * 1.1) * .06, min(1, dt * 4)); this.kp.position.y = lerp(this.kp.position.y, makan ? .8 : 1.08, min(1, dt * 4)); this.ek.rotation.z = sin(t * 2.1) * .3; }
}
/* Rocky, kucing tuxedo: hitam, dada, moncong, dan kaki putih */
export class Kucing extends Kaki4 {
  constructor(scene) {
    super(scene); const w = '#2c2a36', p = '#fffaf0'; this.duduk = 0; this.b.add(tokoh([O(w, 0, .28, -.03, .165, .155, .27), O(p, 0, .245, .13, .125, .135, .13), O(p, 0, .17, 0, .1, .06, .18), O('#e0302c', 0, .375, .16, .125, .032, .11, [.5, 0, 0]), O('#ffd54a', 0, .325, .272, .032)]));
    this.kp = tokoh([O(w, 0, 0, 0, .205, .178, .18), O(p, 0, -.065, .085, .118, .085, .11), O(p, 0, .02, .155, .028, .085, .03, [-.2, 0, 0]), O('#ff9aa5', 0, -.03, .195, .022, .016, .014), ...[-1, 1].flatMap(s => [{ g: kerucut(), w, p: [s * .125, .175, 0], s: [.08, .15, .055], r: [0, 0, s * -.25] }, { g: kerucut(), w: '#ff9aa5', p: [s * .122, .16, .03], s: [.045, .1, .035], r: [0, 0, s * -.25] }, O('#b8dc4a', s * .088, .02, .142, .044, .05, .028, [0, s * .4, 0]), O('#17151d', s * .09, .02, .166, .018, .037, .012, [0, s * .4, 0]), O('#ffffff', s * .09 + .013, .036, .176, .01), ...[-.075, -.045].map((y, i) => X('#fffaf0', s * .19, y, .11, .13, .007, .007, [0, s * .5, s * (i ? .12 : -.08)]))])]); this.kp.position.set(0, .45, .23); this.b.add(this.kp);
    this.pasangKaki([[-.09, .15], [.09, .15], [-.09, -.18], [.09, -.18]], .21, [{ g: kapsul(.042, .1), w, p: [0, -.08, 0] }, O(p, 0, -.165, .015, .054, .045, .065)]); this.ek = new T.Group(); this.ek.position.set(0, .34, -.27); this.ek.add(tokoh([{ g: kapsul(.036, .3), w, p: [0, .16, -.04], r: [-.2, 0, 0] }, O(p, 0, .35, -.075, .044, .06, .044)])); this.b.add(this.ek);
  }
  maju(dt, laju, duduk, senang) { this.langkah(dt, laju, 5, .75); const q = this.duduk = lerp(this.duduk, duduk ? 1 : 0, min(1, dt * 7)), t = this.t; this.kaki.forEach((k, i) => { k.rotation.x += i > 1 ? -1.1 * q : .42 * q; }); this.b.rotation.x = -.42 * q; this.b.position.y += -.05 * q + (senang ? abs(sin(t * 9)) * .09 : 0); this.kp.rotation.x = .4 * q; this.kp.rotation.z = sin(t * .9) * .09; this.ek.rotation.z = sin(t * (senang ? 7 : 2.2)) * .4; }
}
/* alat di tangan kanan, ukurannya pas buat tokoh chibi. satu yang tampak */
const kayu = () => Y('#b98350', 0, -.16, 0, .018, .018, .9);
const ALAT = {
  gembor: () => [Y('#3f8fc4', 0, -.2, .04, .12, .14, .24), Y('#6cb5e0', 0, -.09, .04, .1, .1, .02), Y('#3f8fc4', 0, -.17, .24, .025, .035, .3, [.9, 0, 0]), Y('#6cb5e0', 0, -.07, .38, .07, .04, .05, [.9, 0, 0]), X('#2f6f9f', 0, -.02, .04, .03, .03, .24), X('#2f6f9f', 0, -.08, -.08, .03, .14, .03)],
  arit: () => [Y('#b98350', 0, -.02, 0, .022, .026, .3), ...Array.from({ length: 7 }, (_, i) => { const a = i / 6 * 2.5; return X('#d5dde2', 0, -.33 + cos(a) * .15 - .02, .15 - .15 * cos(a) + sin(a) * .06 + .02, .018, .1, .055, [a - 1.2, 0, 0]); })],
  kapak: () => [kayu(), X('#c0392b', 0, -.54, .02, .045, .13, .08), X('#dfe6ea', 0, -.54, .12, .035, .2, .13)], palu: () => [kayu(), X('#7a8490', 0, -.56, 0, .15, .16, .34), X('#a9b3bd', 0, -.56, .17, .155, .165, .03)]
};
export function pegang(orang, jenis) { orang.al ||= {}; if (jenis && ALAT[jenis] && !orang.al[jenis] && jenis !== 'tangan') { const g = new T.Group(); g.position.set(0, jenis === 'gembor' ? -.28 : -.26, .02); g.add(tokoh(ALAT[jenis]())); orang.ka.add(g); orang.al[jenis] = g; } orang.alat(jenis === 'tangan' ? '' : jenis); }
