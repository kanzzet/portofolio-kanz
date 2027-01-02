/* Satwa buruan Kebun Diary: kelinci, rusa, babi hutan, ayam hutan, musang, dan ular. */
import * as T from '../vendor/three.module.min.js';
import { O, X, Y, tokoh, Kaki4 } from './kebun-hewan.js?v=14';
const { sin, cos, abs, min, PI } = Math, lerp = (a, b, k) => a + (b - a) * k, M = '#2b2430', P = '#fffaf0';
const kap = (w, r, h, x, y, z, rot) => ({ g: new T.CapsuleGeometry(r, h, 4, 10).toNonIndexed(), w, p: [x, y, z], r: rot }), runcing = (w, x, y, z, a, h, rot) => ({ g: new T.ConeGeometry(a, h, 8).toNonIndexed(), w, p: [x, y, z], r: rot });
const mata = (x, y, z, r = .035) => [-1, 1].flatMap(s => [O(M, s * x, y, z, r * .8, r * 1.15, r * .7), O('#ffffff', s * x + r * .25, y + r * .45, z + r * .55, r * .28)]), dua = f => [-1, 1].flatMap(f);
class Satwa extends Kaki4 {
  bangun(badan, kepala, letakKepala) { this.b.add(tokoh(badan)); this.kp = new T.Group(); this.kp.position.set(...letakKepala); this.kp.add(tokoh(kepala)); this.b.add(this.kp); this.y0 = letakKepala[1]; }
  maju(dt, laju, waspada) { this.langkah(dt, laju, 6, .7); const t = this.t; this.kp.rotation.x = lerp(this.kp.rotation.x, waspada ? -.12 : sin(t * 1.3) * .08, min(1, dt * 5)); this.kp.rotation.y = waspada ? sin(t * 3) * .3 : sin(t * .7) * .18; }
}
export class Kelinci extends Satwa {
  constructor(scene, n = 0) {
    super(scene); const w = ['#c9a27a', '#f3ece0', '#8f7a6a'][n % 3], m = ['#e8cfae', '#ffffff', '#c4b2a2'][n % 3];
    this.bangun([O(w, 0, .22, -.04, .16, .17, .21), O(m, 0, .17, .08, .1, .11, .1), O(P, 0, .25, -.26, .07)], [O(w, 0, 0, 0, .14, .13, .14), O(m, 0, -.045, .09, .075, .055, .06), O('#ff9aa5', 0, -.015, .146, .02, .015, .012), ...mata(.078, .025, .112, .026), ...dua(s => [kap(w, .038, .2, s * .06, .24, -.03, [-.15, 0, s * -.14]), kap('#ffb8bf', .018, .16, s * .063, .24, .003, [-.15, 0, s * -.14])])], [0, .4, .14]);
    this.pasangKaki([[-.07, .11], [.07, .11], [-.1, -.1], [.1, -.1]], .1, [O(w, 0, -.05, .02, .045, .05, .075)]);
  }
  maju(dt, laju, waspada) { super.maju(dt, laju, waspada); this.b.position.y = abs(sin(this.f * .6)) * .2 * min(1, laju); }
}
export class Rusa extends Satwa {
  constructor(scene, n = 0) {
    super(scene); const w = '#b9764a', m = '#f0d9b8', j = n % 2 === 0, tk = '#d9c19a';
    this.bangun([O(w, 0, .8, 0, .24, .25, .43), O(m, 0, .67, .02, .19, .16, .34), kap(w, .115, .28, 0, 1.06, .4, [.5, 0, 0]), O(m, 0, .98, .47, .08, .17, .07, [.5, 0, 0]), O(m, 0, .9, -.42, .09, .1, .06), O(w, 0, .96, -.43, .06, .1, .05, [.5, 0, 0]), ...dua(s => [[.9, -.2], [.93, -.03], [.88, .13], [.8, -.09], [.8, -.28]].map(([y, z]) => O(P, s * .236 * Math.sqrt(1 - ((y - .8) / .25) ** 2 - (z / .43) ** 2), y, z, .016, .03, .034)))],
      [O(w, 0, 0, 0, .165, .16, .175), O(m, 0, -.06, .15, .1, .08, .1), O(M, 0, -.03, .24, .04, .03, .025), ...mata(.105, .035, .13, .04), ...dua(s => [O(w, s * .22, .1, -.05, .13, .055, .035, [0, 0, s * .35]), O('#ffc9b8', s * .22, .1, -.02, .09, .03, .02, [0, 0, s * .35]), ...(j ? [kap(tk, .026, .3, s * .13, .3, -.05, [-.15, 0, s * -.35]), kap(tk, .022, .2, s * .27, .5, -.07, [0, 0, s * -.75]), kap(tk, .02, .17, s * .15, .54, -.07, [0, 0, s * .3]), kap(tk, .02, .12, s * .12, .27, .05, [.9, 0, s * -.2])] : [])])], [0, 1.36, .56]);
    this.pasangKaki([[-.13, .27], [.13, .27], [-.13, -.28], [.13, -.28]], .74, [kap(w, .056, .5, 0, -.33, 0), O('#4a3a36', 0, -.68, .015, .06, .06, .075)]);
  }
}
export class BabiHutan extends Satwa {
  constructor(scene) {
    super(scene); const w = '#5e4c45', g = '#3e322f';
    this.bangun([O(w, 0, .5, -.04, .3, .29, .44), ...[-.32, -.18, -.04, .1, .24].map((z, i) => runcing(g, 0, .81 - abs(i - 2.5) * .025, z, .07, .2, [-.35, 0, 0])), kap(g, .02, .14, 0, .6, -.5, [.7, 0, 0])], [O(w, 0, 0, 0, .23, .22, .22), Y('#c98a7a', 0, -.05, .23, .1, .125, .16, [PI / 2, 0, 0]), ...dua(s => [O(M, s * .037, -.045, .315, .018, .026, .01), runcing(P, s * .12, -.06, .24, .03, .15, [.25, 0, s * -.35]), runcing(w, s * .16, .21, -.02, .07, .16, [0, 0, s * -.35]), X(g, s * .1, .115, .175, .09, .025, .03, [0, 0, s * .35])]), ...mata(.105, .05, .185, .034)], [0, .53, .44]);
    this.pasangKaki([[-.16, .24], [.16, .24], [-.16, -.28], [.16, -.28]], .38, [kap(w, .075, .22, 0, -.15, 0), O(M, 0, -.335, .01, .07, .05, .08)]);
  }
}
export class Musang extends Satwa {
  constructor(scene) {
    super(scene); const w = '#8d8078', g = '#3d3536';
    this.bangun([O(w, 0, .32, -.04, .14, .14, .33), O(g, 0, .44, -.06, .05, .03, .26), ...[0, 1, 2, 3, 4].map(i => O(i % 2 ? '#c9bcae' : g, 0, .36 + i * .055, -.38 - i * .085, .075 - i * .006, .075, .075))], [O(w, 0, 0, 0, .15, .135, .14), O(g, 0, .015, .06, .145, .05, .092), O(P, 0, -.05, .12, .065, .05, .07), O(P, 0, .09, .085, .03, .055, .05), O(M, 0, -.03, .19, .022, .018, .015), ...dua(s => [O(w, s * .11, .12, -.01, .05, .06, .03), O('#ffb8a8', s * .11, .115, .012, .028, .036, .018), O('#ffd54a', s * .07, .022, .137, .026, .028, .016), O(M, s * .072, .022, .151, .011, .02, .008)])], [0, .44, .32]);
    this.pasangKaki([[-.08, .16], [.08, .16], [-.08, -.2], [.08, -.2]], .22, [kap(g, .04, .1, 0, -.09, 0), O(g, 0, -.18, .02, .047, .035, .062)]);
  }
}
export class AyamHutan extends Satwa {
  constructor(scene) {
    super(scene); const h = '#1f5a4a';
    this.bangun([O('#b5482a', 0, .4, 0, .17, .17, .22), O('#e8902c', 0, .5, .12, .13, .15, .12), ...dua(s => [O('#7a2f24', s * .155, .42, -.03, .045, .1, .16), O('#3f7fa8', s * .165, .37, -.06, .04, .055, .11)]), ...[0, 1, 2, 3, 4].map(i => kap(i % 2 ? '#2f7f6a' : h, .032, .3, (i - 2) * .05, .62 - abs(i - 2) * .03, -.32 - i % 2 * .04, [-.75, 0, (2 - i) * .16])), O(h, 0, .42, -.2, .1, .1, .08)], [O('#e8902c', 0, -.05, 0, .1, .11, .1), O('#d94a2c', 0, .04, .03, .09, .09, .09), runcing('#ffc93d', 0, .035, .145, .035, .09, [PI / 2, 0, 0]), ...[0, 1, 2, 3].map(i => O('#e0302c', 0, .145 - abs(i - 1.3) * .015, .08 - i * .05, .022, .055, .035)), O('#e0302c', 0, -.055, .115, .025, .05, .02), ...mata(.062, .06, .09, .02)], [0, .66, .17]);
    this.pasangKaki([[-.07, 0], [.07, 0]], .25, [Y('#e0a030', 0, -.11, 0, .016, .016, .22), X('#e0a030', 0, -.225, .035, .09, .02, .12)]);
  }
}
/* melingkar dengan kepala terangkat, badan bergelombang waktu jalan */
export class Ular {
  constructor(scene) {
    this.g = new T.Group(); this.scene = scene; scene.add(this.g); this.arah = 0; this.t = 0; const b = [], n = 46;
    for (let i = 0; i < n; i++) { const k = i / n, a = k * PI * 4.2, r = .4 - k * .23; b.push(O(i % 6 < 2 ? '#e8c84a' : i % 6 < 4 ? '#5f8f3a' : '#3f6a34', cos(a) * r, .08 + k * .16, sin(a) * r, .035 + min(1, k * 7) * .045)); }
    this.g.add(tokoh(b)); this.kp = new T.Group(); this.kp.position.set(0, .22, .05); this.kp.add(tokoh([...[0, 1, 2, 3, 4, 5].map(i => O(i % 3 === 2 ? '#e8c84a' : '#5f8f3a', 0, i * .062, .04 + sin(i * .6) * .07, .078)), O('#6fa344', 0, .41, .1, .125, .085, .15), O('#e8e0a0', 0, .37, .14, .1, .05, .11), ...dua(s => [O('#ffd54a', s * .085, .445, .165, .034, .036, .026), O(M, s * .092, .445, .186, .011, .026, .01)]), X('#e8402c', 0, .385, .29, .014, .008, .11), ...dua(s => [X('#e8402c', s * .016, .385, .36, .012, .008, .05, [0, s * .5, 0])])])); this.g.add(this.kp);
  }
  maju(dt) { this.t += dt; this.g.rotation.y = this.arah; this.kp.rotation.y = sin(this.t * 1.4) * .35; this.kp.rotation.z = sin(this.t * 2) * .06; }
  buang() { this.scene.remove(this.g); this.g.traverse(o => o.geometry?.dispose()); }
}
export const SATWA = { kelinci: Kelinci, rusa: Rusa, babi: BabiHutan, musang: Musang, ayamhutan: AyamHutan, ular: Ular };
