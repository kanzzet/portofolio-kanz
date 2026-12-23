/* Ruangan, perabot, dan sosok untuk Pos Satpam 03. Semua dibentuk dari kode.
   Benda: [id, bentuk, posisi, putaran, opsi]. Opsi: mv = geseran saat "pindah", ch = cara "berubah"
   (big, flip, red, atau bentuk lain), keep = tidak bisa hilang. */
import * as T from '../vendor/three.module.min.js';
import { merge } from './drift-car.js';

const B = (w, h, d, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => ({ g: new T.BoxGeometry(w, h, d), color, at: [x, y, z], rot: [rx, ry, rz] });
const C = (a, b, h, color, x = 0, y = 0, z = 0, rx = 0, rz = 0, n = 12) => ({ g: new T.CylinderGeometry(a, b, h, n), color, at: [x, y, z], rot: [rx, 0, rz] });
const O = (r, color, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => ({ g: new T.SphereGeometry(r, 12, 9), color, at: [x, y, z], scale: [sx, sy, sz] });
const legs = (w, d, h, c, t = .06) => [-1, 1].flatMap(x => [-1, 1].map(z => B(t, h, t, c, x * (w / 2 - t), h / 2, z * (d / 2 - t))));
const wood = '#7d5334', dark = '#3b2a22', cream = '#cfc4a8', steel = '#9aa3a6';

const F = {
  sofa: () => [B(2, .42, .85, '#6b3b36', 0, .3, 0), B(2, .7, .22, '#7a453f', 0, .72, -.34), B(.24, .62, .85, '#7a453f', -.95, .42, 0), B(.24, .62, .85, '#7a453f', .95, .42, 0), B(.4, .36, .12, '#c9a24a', -.45, .72, -.12, -.25)],
  meja: () => [B(1.1, .07, .65, wood, 0, .5, 0), ...legs(1.1, .65, .48, dark)], mejamakan: () => [B(1.7, .07, .95, wood, 0, .78, 0), ...legs(1.7, .95, .76, dark)],
  kursi: (c = '#b23a2c') => [B(.46, .05, .46, c, 0, .45, 0), B(.46, .5, .05, c, 0, .74, -.21), ...legs(.46, .46, .44, c, .045)],
  pot: () => [C(.24, .17, .4, '#a4552f', 0, .2, 0), ...Array.from({ length: 9 }, (_, i) => ({ g: new T.ConeGeometry(.09, .95, 4).translate(0, .47, 0).rotateX(.25 + (i % 3) * .22).rotateY(i * .7), color: i % 2 ? '#3f7a3c' : '#54914a', at: [0, .36, 0] }))],
  foto: () => [B(.86, 1.1, .05, '#8a6a34'), B(.72, .96, .06, '#4d5a50', 0, 0, .006), O(.17, '#d3a883', 0, .12, .03, 1, 1.2, .25), O(.29, '#2f3a48', 0, -.32, .02, 1.1, .75, .2), O(.18, '#1d1613', 0, .25, .025, 1.05, .7, .25), O(.022, '#111', -.06, .13, .075), O(.022, '#111', .06, .13, .075)],
  foto2: () => [B(.86, 1.1, .05, '#8a6a34'), B(.72, .96, .06, '#3a1512', 0, 0, .006), O(.2, '#0c0a0a', 0, .1, .03, 1, 1.35, .25), O(.045, '#f4efe0', -.08, .16, .075), O(.045, '#f4efe0', .08, .16, .075), O(.34, '#0c0a0a', 0, -.35, .02, 1, .75, .2)],
  jam: () => [C(.27, .27, .06, '#3b2a22', 0, 0, 0, Math.PI / 2, 0, 20), C(.23, .23, .07, '#efe9d6', 0, 0, .005, Math.PI / 2, 0, 20), B(.025, .17, .02, '#111', 0, .07, .05), B(.025, .13, .02, '#111', .05, .02, .05, 0, 0, -1.3)],
  resep: () => [B(2, 1.05, .6, '#6d4a30', 0, .52, 0), B(2.15, .06, .75, '#b59a6c', 0, 1.08, 0), B(1.7, .7, .03, '#8a6340', 0, .52, .31)],
  lampu: () => [C(.16, .18, .04, dark, 0, .02, 0), C(.02, .02, 1.45, dark, 0, .74, 0), { g: new T.CylinderGeometry(.14, .27, .34, 14, 1), color: '#f2dfa8', at: [0, 1.55, 0] }],
  sampah: () => [C(.2, .16, .5, '#3f6f7a', 0, .25, 0), C(.22, .22, .06, '#315862', 0, .52, 0)], payung: () => [C(.13, .11, .5, steel, 0, .25, 0), C(.045, .015, .85, '#7d2632', .03, .55, 0, .1, .12), C(.045, .015, .85, '#25344f', -.04, .53, .02, -.1, -.1)],
  papan: () => [B(1.4, .95, .05, '#6d4a30'), B(1.28, .83, .06, '#a07a4e', 0, 0, .004), ...[[-.4, .15, '#efe9d6'], [.05, .2, '#e6d27a'], [.42, .08, '#efe9d6'], [-.2, -.2, '#cfe0e2'], [.3, -.24, '#efe9d6']].map(([x, y, c]) => B(.27, .3, .02, c, x, y, .04, 0, 0, x * .2))],
  pintu: () => [B(1.05, 2.2, .1, '#4c3524', 0, 1.1, 0), B(.9, 2.05, .12, '#74512f', 0, 1.05, .01), B(.36, .2, .03, '#d9cfae', 0, 1.65, .08), O(.045, '#c9a24a', .34, 1, .1)], buka: () => [B(1.05, 2.2, .1, '#4c3524', 0, 1.1, 0), B(.9, 2.05, .12, '#030303', 0, 1.05, .01), B(.9, 2.05, .06, '#74512f', -.45, 1.05, .46, 0, Math.PI / 2)],
  apar: () => [C(.11, .11, .48, '#c4281e', 0, .24, 0), C(.04, .05, .1, '#222', 0, .53, 0), B(.05, .3, .05, '#222', .12, .38, 0, 0, 0, .35)],
  sandal: () => [B(.12, .04, .3, '#2f62b8', -.1, .02, 0, 0, .15), B(.12, .04, .3, '#2f62b8', .1, .02, .05, 0, -.2), B(.11, .03, .05, '#eee', -.1, .06, -.04), B(.11, .03, .05, '#eee', .1, .06, .01)],
  sepeda: () => [...[-.36, .36].map(z => ({ g: new T.TorusGeometry(.23, .035, 6, 18).rotateY(Math.PI / 2), color: '#1b1b1b', at: [0, .25, z] })), B(.04, .04, .66, '#d05a8a', 0, .46, 0, -.12), B(.04, .4, .04, '#d05a8a', 0, .5, .3), B(.42, .04, .04, '#ddd', 0, .72, .3), B(.14, .06, .24, '#222', 0, .62, -.24), B(.04, .22, .04, '#d05a8a', 0, .5, -.24)],
  kardus: () => [B(.62, .5, .5, '#a87c4c', 0, .25, 0), B(.63, .06, .1, '#d1b483', 0, .48, 0)], tumpuk: () => [B(.7, .55, .6, '#a87c4c', 0, .27, 0), B(.55, .45, .5, '#96693c', .05, .77, 0, 0, .2), B(.4, .32, .4, '#b58a58', -.03, 1.15, 0, 0, -.25)],
  kulkas: () => [B(.78, 1.75, .7, '#b9c4c0', 0, .88, 0), B(.74, .5, .03, '#cbd5d1', 0, 1.46, .36), B(.74, 1.08, .03, '#cbd5d1', 0, .63, .36), B(.04, .3, .05, '#666', -.3, 1.42, .39), B(.04, .45, .05, '#666', -.3, .85, .39)], kulkas2: () => [B(.78, 1.75, .7, '#b9c4c0', 0, .88, 0), B(.68, 1.6, .03, '#f3f1cf', 0, .88, .36), B(.66, .03, .1, '#8b9490', 0, .7, .36), B(.66, .03, .1, '#8b9490', 0, 1.2, .36), B(.04, 1.62, .7, '#cbd5d1', -.4, .88, .7)],
  dapur: () => [B(2.9, .85, .6, '#8b9a8f', 0, .42, 0), B(3, .06, .68, '#4a4f4e', 0, .88, 0), ...[-1, 0, 1].map(x => B(.85, .66, .03, '#a3b1a6', x * .95, .42, .31)), B(.7, .03, .42, '#2a2c2c', .9, .92, 0)],
  kompor: () => [B(.75, .13, .45, '#2f3233', 0, .07, 0), C(.13, .13, .03, '#111', -.18, .15, 0), C(.13, .13, .03, '#111', .18, .15, 0), O(.03, '#d33', -.15, .06, .24), O(.03, '#d33', .15, .06, .24)], panci: () => [C(.17, .15, .22, '#c9ced0', 0, .11, 0), C(.18, .18, .02, '#aab0b2', 0, .23, 0), O(.03, '#222', 0, .27, 0), B(.46, .03, .04, '#222', 0, .17, 0)],
  galon: () => [B(.36, .8, .36, '#d8dcd8', 0, .4, 0), C(.15, .15, .4, '#5fa3c9', 0, 1.02, 0), C(.07, .13, .08, '#5fa3c9', 0, .82, 0), B(.05, .06, .05, '#c33', -.07, .6, .19), B(.05, .06, .05, '#36c', .07, .6, .19)], rakpiring: () => [B(1.3, .05, .32, wood, 0, 0, 0), B(1.3, .05, .32, wood, 0, .42, 0), ...[-.45, -.25, -.05, .15, .35].map(x => C(.13, .13, .025, '#e4e2d6', x, .16, 0, 0, Math.PI / 2)), ...[-.4, -.1, .25].map(x => C(.06, .05, .13, '#c98a4a', x, .51, 0))],
  mesin: () => [B(.7, .92, .66, '#d5d8d4', 0, .46, 0), B(.7, .15, .05, '#a9b0ac', 0, .84, .33), C(.23, .23, .04, '#5d666a', 0, .45, .34, Math.PI / 2, 0, 20), C(.17, .17, .05, '#1c2a33', 0, .45, .345, Math.PI / 2, 0, 20)], mesin2: () => [B(.7, .92, .66, '#d5d8d4', 0, .46, 0), B(.7, .15, .05, '#a9b0ac', 0, .84, .33), C(.26, .26, .05, '#7a0d0a', 0, .45, .34, Math.PI / 2, 0, 20), B(.34, .5, .015, '#7a0d0a', 0, .16, .345), C(.42, .5, .012, '#7a0d0a', 0, .012, .7)],
  ember: () => [C(.2, .15, .32, '#2f73b5', 0, .16, 0), C(.17, .17, .02, '#9ec7d8', 0, .3, 0)], keranjang: () => [C(.3, .23, .5, '#d5b06a', 0, .25, 0), O(.24, '#cfd8de', 0, .5, 0, 1, .5, 1), O(.15, '#a34343', .1, .55, .05, 1, .6, 1)],
  jemur: () => [C(.02, .02, 1.6, steel, -.75, .8, 0), C(.02, .02, 1.6, steel, .75, .8, 0), B(1.5, .02, .02, steel, 0, 1.58, 0), B(.5, .02, .5, steel, -.75, .02, 0), B(.5, .02, .5, steel, .75, .02, 0), B(.42, .62, .03, '#b9c8d8', -.42, 1.26, 0), B(.36, .8, .03, '#d8c9a8', .06, 1.17, 0), B(.34, .5, .03, '#8c4a52', .48, 1.32, 0)], sapu: () => [C(.018, .018, 1.35, '#b08a4c', 0, .82, 0, .16), B(.32, .24, .08, '#c9a04a', 0, .13, .11, .16)],
  motor: (c = '#1f4f9a') => [...[-.6, .6].map(z => ({ g: new T.TorusGeometry(.26, .07, 7, 18).rotateY(Math.PI / 2), color: '#161616', at: [0, .33, z] })), B(.24, .3, .7, c, 0, .62, -.3), B(.26, .1, .7, '#1a1a1a', 0, .82, -.28), B(.3, .55, .1, c, 0, .68, .42, -.3), B(.6, .05, .05, '#222', 0, 1.05, .34), O(.09, '#e8e2c0', 0, .95, .48), B(.2, .2, .4, '#777', 0, .4, 0)],
  mobil: () => [B(1.7, .6, 3.9, '#70787c', 0, .62, 0), B(1.5, .55, 2.1, '#59646a', 0, 1.15, -.2), B(1.4, .42, .05, '#10181c', 0, 1.15, .87, -.1), B(1.54, .4, 1.8, '#10181c', 0, 1.17, -.2), ...[-1, 1].flatMap(x => [C(.33, .33, .2, '#151515', x * .78, .33, 1.2, 0, Math.PI / 2, 16), C(.33, .33, .2, '#151515', x * .78, .33, -1.2, 0, Math.PI / 2, 16), B(.35, .16, .05, '#d9d4b0', x * .58, .68, 1.96)]), B(.55, .16, .04, '#111', 0, .5, 1.96)],
  mobil2: () => [...F.mobil(), O(.27, '#e6d9c4', -.3, 1.2, .9, 1, 1.2, .4), O(.055, '#000', -.4, 1.26, 1), O(.055, '#000', -.2, 1.26, 1), B(.5, .32, .1, '#ff2a14', -.55, .7, 1.99), B(.5, .32, .1, '#ff2a14', .55, .7, 1.99)],
  kerucut: () => [B(.5, .05, .5, '#d2571c', 0, .025, 0), { g: new T.ConeGeometry(.2, .85, 12), color: '#d2571c', at: [0, .47, 0] }, C(.105, .14, .17, '#eee', 0, .5, 0)], drum: () => [C(.3, .3, .88, '#84492c', 0, .44, 0, 0, 0, 16), C(.315, .315, .04, '#5e331e', 0, .3, 0, 0, 0, 16), C(.315, .315, .04, '#5e331e', 0, .6, 0, 0, 0, 16)],
  ban: () => [0, 1, 2].map(i => ({ g: new T.TorusGeometry(.26, .1, 7, 18).rotateX(Math.PI / 2), color: '#1a1a1a', at: [i % 2 * .04, .1 + i * .19, 0] })), pilar: () => [B(.55, 3.4, .55, '#8b8d84', 0, 1.7, 0), B(.57, .5, .57, '#c9a02c', 0, .55, 0)],
  rak: () => [...legs(1.6, .5, 1.9, '#59605f', .06), ...[.25, .85, 1.45].map(y => B(1.6, .05, .5, '#6f7776', 0, y, 0)), B(.4, .32, .35, '#a87c4c', -.5, .44, 0), B(.35, .28, .35, '#8c5f38', .1, .42, 0), C(.11, .11, .28, '#3f6f7a', .55, .42, 0), B(.5, .25, .35, '#9a7a52', -.35, 1, 0), C(.1, .1, .25, '#a33', .3, 1, 0), C(.1, .1, .25, '#cc9a2a', .55, 1, 0), B(.6, .3, .35, '#a87c4c', .2, 1.62, 0)],
  tangga: () => [...[-.2, .2].map(x => B(.05, 2, .06, '#c9b07a', x, .98, 0, -.2)), ...[.3, .65, 1, 1.35, 1.7].map(y => B(.42, .04, .05, '#c9b07a', 0, y, .2 - y * .2))], boneka: () => [O(.15, '#e0c3a0', 0, .5, 0), O(.17, '#4a2d1c', 0, .55, -.04, 1, .9, 1), { g: new T.ConeGeometry(.19, .36, 12), color: '#c98a9a', at: [0, .22, 0] }, O(.02, '#000', -.05, .51, .14), O(.02, '#000', .05, .51, .14), C(.03, .03, .28, '#e0c3a0', -.17, .3, .04, 0, -.7), C(.03, .03, .28, '#e0c3a0', .17, .3, .04, 0, .7), C(.035, .035, .2, '#e0c3a0', -.07, .05, .12, 1.4), C(.035, .035, .2, '#e0c3a0', .07, .05, .12, 1.4)],
  cermin: () => [B(.75, 1.5, .05, '#6d4a30', 0, 0, 0), B(.63, 1.38, .06, '#8ea5a8', 0, 0, .004)], cermin2: () => [B(.75, 1.5, .05, '#6d4a30', 0, 0, 0), B(.63, 1.38, .06, '#1a2022', 0, 0, .004), O(.15, '#c9c2b2', .04, .28, .04, 1, 1.35, .2), O(.035, '#000', -.01, .32, .08), O(.035, '#000', .09, .32, .08), O(.28, '#0a0a0a', .04, -.22, .03, .9, 1.3, .15)],
  kasur: () => [B(1.25, .32, 2.1, '#5b4030', 0, .16, 0), B(1.18, .2, 2, '#c8c2b0', 0, .42, 0), B(.8, .13, .4, '#e4dfd0', 0, .57, -.72), B(1.22, .1, 1.15, '#4f6a78', 0, .51, .42)], kasur2: () => [...F.kasur(), O(.3, '#4f6a78', 0, .6, .7, 1, .8, 1.8), O(.32, '#4f6a78', 0, .64, 0, 1.1, .9, 1.7), O(.17, '#4f6a78', 0, .68, -.6, 1, 1, 1.1)],
  lemari: () => [B(1.2, 2.05, .6, '#5f4129', 0, 1.02, 0), B(.56, 1.9, .03, '#7a5535', -.29, 1.02, .31), B(.56, 1.9, .03, '#7a5535', .29, 1.02, .31), O(.03, '#c9a24a', -.06, 1, .35), O(.03, '#c9a24a', .06, 1, .35)], lemari2: () => [B(1.2, 2.05, .6, '#5f4129', 0, 1.02, 0), B(1.1, 1.9, .03, '#020202', 0, 1.02, .31), B(.04, 1.9, .56, '#7a5535', -.6, 1.02, .58), B(.04, 1.9, .56, '#7a5535', .6, 1.02, .58), O(.05, '#e9e4d2', -.09, 1.5, .33, 1, 1, .3), O(.05, '#e9e4d2', .09, 1.5, .33, 1, 1, .3)],
  tv: () => [B(1, .45, .45, '#5f4129', 0, .22, 0), B(.8, .62, .5, '#2a2624', 0, .77, 0), B(.58, .46, .03, '#26332f', -.07, .78, .25), O(.03, '#bbb', .32, .88, .26), O(.03, '#bbb', .32, .75, .26)], tv2: () => [B(1, .45, .45, '#5f4129', 0, .22, 0), B(.8, .62, .5, '#2a2624', 0, .77, 0), B(.58, .46, .03, '#dff3ee', -.07, .78, .25), O(.1, '#111', -.07, .8, .27, 1, 1.3, .2)],
  kalender: () => [B(.5, .66, .02, '#ece6d2'), B(.5, .2, .03, '#a8322a', 0, .23, .002), ...[0, 1, 2, 3].map(i => B(.4, .02, .03, '#777', 0, .06 - i * .09, .002))], kipas: () => [C(.17, .19, .04, '#ddd', 0, .02, 0), C(.025, .025, 1, '#ccc', 0, .5, 0), { g: new T.TorusGeometry(.25, .02, 6, 20), color: '#ddd', at: [0, 1.12, .05] }, ...[0, 1, 2].map(i => B(.09, .4, .02, '#5f9ab8', 0, 1.12, .05, 0, 0, i * 1.05)), C(.08, .08, .14, '#ccc', 0, 1.12, -.03, Math.PI / 2)],
  trap: () => Array.from({ length: 9 }, (_, i) => B(1.9, .2 * (i + 1), .34, i % 2 ? '#77786f' : '#83847b', 0, .1 * (i + 1), -i * .34)), pagar: () => [...Array.from({ length: 9 }, (_, i) => B(.04, .9, .04, '#40484a', 0, .2 * (i + 1) + .45, -i * .34)), B(.07, .07, 3.3, '#6d4a30', 0, 2, -1.36, .53)],
  jendela: () => [B(1.3, 1.1, .06, '#5b5f58'), B(1.16, .96, .07, '#14202c', 0, 0, .004), B(.05, 1, .09, '#5b5f58'), B(1.2, .05, .09, '#5b5f58')], jendela2: () => [B(1.3, 1.1, .06, '#5b5f58'), B(1.16, .96, .07, '#14202c', 0, 0, .004), B(.05, 1, .09, '#5b5f58'), B(1.2, .05, .09, '#5b5f58'), ...[[-.3, .12], [-.12, .2], [.2, -.2], [.36, -.1]].flatMap(([x, y]) => [B(.2, .24, .02, '#efe6d4', x, y, .05), ...[-.075, 0, .075].map(k => B(.05, .2, .02, '#efe6d4', x + k, y + .2, .05))])],
  tulisan: () => ['3', '0', '3'].flatMap((n, i) => n === '3' ? [B(.3, .06, .02, '#8c1410', (i - 1) * .5, .3, 0), B(.3, .06, .02, '#8c1410', (i - 1) * .5, 0, 0), B(.3, .06, .02, '#8c1410', (i - 1) * .5, -.3, 0), B(.06, .62, .02, '#8c1410', (i - 1) * .5 + .14, 0, 0)] : [B(.3, .06, .02, '#8c1410', 0, .3, 0), B(.3, .06, .02, '#8c1410', 0, -.3, 0), B(.06, .62, .02, '#8c1410', -.14, 0, 0), B(.06, .62, .02, '#8c1410', .14, 0, 0)]),
  jejak: () => Array.from({ length: 6 }, (_, i) => ({ g: new T.CylinderGeometry(.1, .1, .012, 10), color: '#060808', at: [i % 2 ? .19 : -.19, .012, i * .42 - 1], scale: [1.25, 1, 2.1] })), lilin: () => [-.2, 0, .2].flatMap((x, i) => [C(.07, .08, .4 + i * .08, '#e6dcc0', x, .2, i % 2 * .1), O(.06, '#ffb040', x, .5 + i * .06, i % 2 * .1, 1, 1.6, 1)]),
  mejapos: () => [B(2.2, .08, .8, wood, 0, .75, 0), ...legs(2.2, .8, .74, dark), ...[-.65, 0, .65].flatMap(x => [B(.56, .44, .4, '#1f2324', x, 1.03, -.12), B(.46, .34, .02, '#8fc4b4', x, 1.04, .09)])]
};
const W = Math.PI / 2;

/* d = [lebar, tinggi, dalam], cam = [posisi, arah], lamp = [x, y, z, terang, warna] */
export const ROOMS = [
  { key: 'lobi', fov: 47, name: 'Lobi', d: [8, 3, 6], wall: '#8f927c', floor: ['#9a9482', '#7f7a6a'], cam: [[3.7, 2.7, 2.8], [-.9, .75, -1.3]], lamp: [-.6, 2.9, -.4, 26, '#ffe8bd'],
    things: [['sofa', 'sofa', [-2.3, 0, -2.35], 0, { mv: [.2, 0, 1.6] }], ['meja', 'meja', [-2.2, 0, -.9], 0, { mv: [1.6, 0, .9], ch: 'flip' }], ['foto', 'foto', [-2.2, 1.85, -2.95], 0, { ch: 'foto2' }], ['jam', 'jam', [-.5, 2.2, -2.94], 0, { ch: 'big' }], ['resepsionis', 'resep', [1.7, 0, -2.1], 0, { keep: 1 }], ['pot', 'pot', [-3.55, 0, .2], 0, { mv: [2.4, 0, .5], ch: 'flip' }], ['lampu', 'lampu', [-.4, 0, -2.5], 0, { mv: [.3, 0, 1.9], ch: 'red' }], ['sampah', 'sampah', [.3, 0, -1.4], 0, { mv: [-.9, 0, 1.3], ch: 'flip' }], ['payung', 'payung', [-3.5, 0, -1.1], 0, { mv: [2.5, 0, 1] }], ['papan', 'papan', [-3.95, 1.75, -1.2], W, { ch: 'red' }]],
    extra: [['lilin', [-2.2, .54, -.9]], ['boneka', [1.5, 1.1, -2.1]], ['kursi', [.9, 0, .1], 2.6]], spots: [[2.6, 0, -2.75], [-3.3, 0, 1.2]], stands: [[.2, 0, -.4], [-1, 0, -1.6]] },
  { key: 'lorong', fov: 40, name: 'Lorong lantai 3', d: [3.4, 2.9, 15], wall: '#83887a', floor: ['#7d8078', '#6b6e67'], cam: [[1.2, 2.55, 7.1], [-.25, .85, 0]], lamp: [0, 2.8, 1.2, 30, '#d9f0d8'], more: [0, 2.7, -4.6, 9],
    things: [['pintu 301', 'pintu', [-1.67, 0, 3.1], W, { keep: 1, ch: 'buka' }], ['pintu 302', 'pintu', [-1.67, 0, -.4], W, { keep: 1, ch: 'buka' }], ['pintu 303', 'pintu', [0, 0, -7.42], 0, { keep: 1, ch: 'buka' }], ['pintu kanan', 'pintu', [1.67, 0, -1.6], -W, { ch: 'red' }], ['apar', 'apar', [-1.5, .75, 1.35], 0, { mv: [2.5, -.75, .6] }], ['kursi', 'kursi', [1.2, 0, -.6], -W, { mv: [-1.2, 0, .9], ch: 'flip' }], ['sandal', 'sandal', [-.9, 0, 1.1], .6, { mv: [1, 0, -.6] }], ['pot', 'pot', [-1.3, 0, -2.4], 0, { mv: [1.4, 0, 1.6], ch: 'big' }], ['sepeda', 'sepeda', [.95, 0, 1.7], .1, { mv: [-1, 0, -1], ch: 'flip' }], ['foto', 'foto', [1.66, 1.65, .3], -W, { ch: 'red' }]],
    extra: [['jejak', [-.1, 0, .6]], ['tumpuk', [.3, 0, -1]], ['boneka', [-.1, 0, 1]]], spots: [[0, 0, -6.6], [.9, 0, -3]], stands: [[-.2, 0, .6], [.4, 0, -2.2]] },
  { key: 'tangga', fov: 52, name: 'Tangga darurat', d: [6.4, 3.6, 6], wall: '#777d7a', floor: ['#6f716b', '#5f615c'], cam: [[2.85, 3.1, 2.7], [-.7, .8, -1.3]], lamp: [.4, 3.45, .3, 28, '#cfe6ea'],
    things: [['tangga', 'trap', [-1.95, 0, .1], 0, { keep: 1 }], ['pegangan', 'pagar', [-.98, 0, .1], 0, { ch: 'red' }], ['jendela', 'jendela', [.6, 2.1, -2.95], 0, { ch: 'jendela2' }], ['drum', 'drum', [2.2, 0, -2.3], 0, { mv: [-1.7, 0, 1], ch: 'red' }], ['apar', 'apar', [1.5, .8, -2.8], 0, { mv: [-1, -.8, 1.6], ch: 'big' }], ['kardus', 'kardus', [.1, 0, -2.4], .2, { mv: [1, 0, 1.3] }], ['ember', 'ember', [-.4, 0, -.1], 0, { mv: [1.5, 0, -.7], ch: 'flip' }], ['sapu', 'sapu', [2.9, 0, -2.1], -W, { mv: [-3.2, 0, -.6] }]],
    extra: [['tulisan', [1.9, 1.9, -2.96]], ['boneka', [-1.9, 1, -1.26], .3], ['ban', [1.1, 0, -.9]]], spots: [[-1.95, 1.8, -2.62], [1.2, 0, -2.4]], stands: [[.7, 0, -.7], [1.3, 0, -1.4]] },
  { key: 'dapur', fov: 46, name: 'Dapur umum', d: [7.6, 3, 6], wall: '#9c9a80', floor: ['#a49d8b', '#857f70'], cam: [[-3.5, 2.7, 2.8], [.9, .75, -1.2]], lamp: [.3, 2.9, -.3, 27, '#fff0c8'],
    things: [['meja dapur', 'dapur', [.7, 0, -2.65], 0, { keep: 1 }], ['kompor', 'kompor', [0, .91, -2.65], 0, { mv: [-.2, -.91, 1.5] }], ['panci', 'panci', [-.4, 1.08, -2.65], 0, { mv: [1.4, -.16, .05], ch: 'big' }], ['kulkas', 'kulkas', [3, 0, -2.55], 0, { ch: 'kulkas2' }], ['meja makan', 'mejamakan', [.6, 0, -.5], 0, { ch: 'flip' }], ['kursi merah', 'kursi', [-.7, 0, -.5], W, { mv: [-1.1, 0, -.5], ch: 'flip' }], ['kursi pojok', 'kursi', [1.95, 0, -.4], -W, { mv: [.9, 0, .9] }], ['galon', 'galon', [-1.6, 0, -2.6], 0, { mv: [-.9, 0, 1.4], ch: 'red' }], ['rak piring', 'rakpiring', [.5, 1.6, -2.82], 0, {}], ['kalender', 'kalender', [2, 1.85, -2.96], 0, { ch: 'flip' }], ['sampah', 'sampah', [2.9, 0, .3], 0, { mv: [-1.4, 0, .5] }]],
    extra: [['boneka', [.6, .82, -.5]], ['kursi', [1.2, 0, .6], -1.4], ['jejak', [-1.1, 0, -1.5]]], spots: [[-2.7, 0, -2.6], [3.2, 0, -.2]], stands: [[-1.1, 0, -1.5], [2.4, 0, -1.6]] },
  { key: 'cuci', fov: 46, name: 'Ruang cuci', d: [7, 3, 6], wall: '#7f9290', floor: ['#8d9995', '#748079'], cam: [[3.2, 2.7, 2.8], [-.9, .7, -1.3]], lamp: [-.3, 2.9, -.3, 27, '#dcf3ee'],
    things: [['mesin 1', 'mesin', [-2.7, 0, -2.6], 0, { ch: 'mesin2' }], ['mesin 2', 'mesin', [-1.85, 0, -2.6], 0, { mv: [.3, 0, 1.3] }], ['mesin 3', 'mesin', [-1, 0, -2.6], 0, { ch: 'big' }], ['jemuran', 'jemur', [1.3, 0, -1.9], -.2, { mv: [-1.9, 0, 1.3], ch: 'red' }], ['keranjang', 'keranjang', [-.1, 0, -2.4], 0, { mv: [-1, 0, 2], ch: 'flip' }], ['ember', 'ember', [-2.2, 0, -.6], 0, { mv: [1.4, 0, .3], ch: 'big' }], ['sapu', 'sapu', [-3.35, 0, -.2], W, { mv: [3.6, 0, -2.6] }], ['jendela', 'jendela', [-1.9, 1.95, -2.95], 0, { ch: 'jendela2' }], ['kursi', 'kursi', [2.6, 0, -2.4], -.4, { mv: [-1.1, 0, 1.8] }], ['jam', 'jam', [.5, 2.2, -2.94], 0, { ch: 'big' }]],
    extra: [['boneka', [-1.85, .93, -2.6]], ['kardus', [-.8, 0, -1.1], .4], ['tulisan', [1.9, 1.9, -2.96]]], spots: [[3, 0, -2.7], [-3, 0, .5]], stands: [[-1.4, 0, -1.2], [.6, 0, -.8]] },
  { key: 'parkir', fov: 41, name: 'Parkiran', d: [13, 3.4, 10], wall: '#6f726c', floor: ['#5f625e', '#565955'], cam: [[5.9, 3.05, 4.5], [-1.2, .5, -1.4]], lamp: [-.6, 3.3, -.6, 46, '#e6ead0'],
    things: [['mobil', 'mobil', [-3.6, 0, -2], .1, { ch: 'mobil2', mv: [1.1, 0, 1.6] }], ['motor biru', 'motor', [.3, 0, -3.6], .15, { mv: [.5, 0, 2.4], ch: 'flip' }], ['motor merah', 'motorm', [1.5, 0, -3.6], .1, { mv: [1.8, 0, 1.1] }], ['pilar', 'pilar', [-1.3, 0, -2.6], 0, { keep: 1 }], ['kerucut kiri', 'kerucut', [-1.9, 0, .9], 0, { mv: [1.9, 0, -.8], ch: 'big' }], ['kerucut kanan', 'kerucut', [.6, 0, 0], 0, { mv: [1.3, 0, .9], ch: 'flip' }], ['drum', 'drum', [3.4, 0, -4.3], 0, { mv: [-.2, 0, 2], ch: 'red' }], ['ban', 'ban', [2.5, 0, -4.2], 0, { mv: [-1.2, 0, 2.7], ch: 'big' }], ['apar', 'apar', [2.4, .9, -4.85], 0, {}], ['kardus', 'tumpuk', [-6, 0, -.2], .3, { mv: [2, 0, 1.6] }]],
    extra: [['kursi', [-.2, 0, -1.2], .5], ['jejak', [1.6, 0, -.8], .7], ['sepeda', [2.8, 0, -1.7], 1.1]], spots: [[-.55, 0, -4.4], [3.7, 0, -2.6]], stands: [[-.4, 0, -1.6], [2.2, 0, -2]] },
  { key: 'gudang', fov: 48, name: 'Gudang', d: [6.8, 3, 6], wall: '#7a7062', floor: ['#6e675b', '#5f594f'], cam: [[-3.1, 2.7, 2.8], [.8, .75, -1.2]], lamp: [.2, 2.85, -.2, 22, '#ffd59a'],
    things: [['rak besar', 'rak', [1.1, 0, -2.65], 0, { ch: 'red' }], ['rak kiri', 'rak', [-.9, 0, -2.65], 0, { keep: 1 }], ['tangga lipat', 'tangga', [2.6, 0, -2.6], 0, { mv: [-1.5, 0, 1.5] }], ['tumpukan kardus', 'tumpuk', [2.8, 0, -1.2], .2, { mv: [-1.9, 0, .7], ch: 'flip' }], ['drum', 'drum', [-2.6, 0, -2.4], 0, { mv: [.8, 0, 1.4], ch: 'red' }], ['manekin', 'boneka', [1.5, 1.77, -2.65], 0, { mv: [-1.2, -1.77, 1.6], ch: 'big' }], ['kipas', 'kipas', [.1, 0, -1.7], .2, { mv: [1.4, 0, .9], ch: 'big' }], ['kursi', 'kursi', [-1.6, 0, -.9], .9, { mv: [1.9, 0, .9], ch: 'flip' }], ['ban', 'ban', [3, 0, .2], 0, { mv: [-1.3, 0, .1] }], ['jam', 'jam', [.1, 2.45, -2.94], 0, { ch: 'big' }]],
    extra: [['pot', [.9, 0, -.7]], ['lilin', [-.4, 0, -.7]], ['cermin', [2.55, 1.2, -2.94]]], spots: [[2, 0, -2], [-2.8, 0, -1.4]], stands: [[-.4, 0, -1.3], [1.3, 0, -1.5]] },
  { key: '303', fov: 48, name: 'Kamar 303', d: [7, 3, 6], wall: '#7b7468', floor: ['#6b5140', '#5d4637'], cam: [[3.2, 2.7, 2.8], [-.9, .7, -1.3]], lamp: [-.2, 2.9, -.2, 20, '#ffe2b0'],
    things: [['kasur', 'kasur', [-2.6, 0, -1.8], 0, { ch: 'kasur2', keep: 1 }], ['lemari', 'lemari', [-.5, 0, -2.65], 0, { ch: 'lemari2' }], ['tv', 'tv', [1.5, 0, -2.6], 0, { ch: 'tv2', mv: [-.4, 0, 1.5] }], ['cermin', 'cermin', [.62, 1.35, -2.95], 0, { ch: 'cermin2' }], ['foto', 'foto', [-2.5, 1.95, -2.95], 0, { ch: 'foto2' }], ['kursi', 'kursi', [.4, 0, -.7], 2.8, { mv: [-1.2, 0, .9], ch: 'flip' }], ['boneka', 'boneka', [2.75, 0, -2.3], -.4, { mv: [-1.2, 0, 1.6], ch: 'big' }], ['lampu', 'lampu', [-1.55, 0, -2.6], 0, { mv: [.5, 0, 1.8], ch: 'red' }], ['kalender', 'kalender', [-3.46, 1.7, -.4], W, { ch: 'flip' }], ['pot', 'pot', [-1.5, 0, -.2], 0, { mv: [1.4, 0, .3] }]],
    extra: [['jejak', [-.8, 0, -.7], -.7], ['tulisan', [2.4, 1.9, -2.96]], ['sepeda', [-.9, 0, -.9], 1]], spots: [[-3.2, 0, .1], [2.2, 0, -1.8]], stands: [] }
];
F.motorm = () => F.motor('#a8281f');
export const POST = { key: 'pos', name: 'Pos satpam', d: [5, 2.9, 5.4], wall: '#7f7c68', floor: ['#77705f', '#665f50'], cam: [[2.1, 2.55, 2.4], [-.3, .9, -1]], lamp: [.3, 2.8, .1, 15, '#ffdca0'], things: [['meja', 'mejapos', [-.4, 0, -2.1], 0, {}], ['kursi', 'kursi', [-.4, 0, -1.1], Math.PI, {}], ['pintu', 'buka', [-2.45, 0, .5], W, {}], ['kalender', 'kalender', [1.6, 1.7, -2.66], 0, {}]], extra: [], spots: [[-.35, 0, -.25]], stands: [] };

/* daftar kemungkinan anomali untuk aturan main */
export const oddList = r => [...r.things.flatMap(([id, , , , o]) => [o.mv && { id, type: 'pindah' }, !o.keep && !o.stay && { id, type: 'hilang' }, o.ch && { id, type: 'berubah' }].filter(Boolean)), ...r.extra.map((_, i) => ({ id: 'extra' + i, type: 'nambah' }))];

const mat = new T.MeshLambertMaterial({ vertexColors: true }), blood = new T.MeshLambertMaterial({ vertexColors: true, color: '#ff3a2a', emissive: '#3a0400' }), geos = {};
const shape = n => geos[n] || (geos[n] = merge(F[n]()));
function mesh(name, at, ry = 0, m = mat) { const o = new T.Mesh(shape(name), m); o.position.set(...at); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; return o; }

function skin(paint, rx, ry) { const c = document.createElement('canvas'); c.width = c.height = 256; paint(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return new T.MeshLambertMaterial({ map: t }); }
function dirt(g, n, a) { for (let i = 0; i < n; i++) { const x = Math.random() * 256, y = Math.random() * 256, r = 8 + Math.random() * 42, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(25,20,12,${a})`); q.addColorStop(1, 'rgba(25,20,12,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); } }
export function buildRoom(r) {
  const root = new T.Group(), [w, h, d] = r.d, objs = {};
  const floor = skin(g => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = r.floor[(i + j) % 2]; g.fillRect(i * 64, j * 64, 63, 63); } dirt(g, 14, .16); }, w / 3, d / 3);
  const wall = skin(g => { g.fillStyle = r.wall; g.fillRect(0, 0, 256, 256); g.fillStyle = '#0003'; g.fillRect(0, 176, 256, 80); g.fillStyle = '#0005'; g.fillRect(0, 173, 256, 4); dirt(g, 12, .13); for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(30,24,14,.14)'; g.fillRect(Math.random() * 256, 0, 2 + Math.random() * 6, 40 + Math.random() * 130); } }, Math.max(1, Math.round(w / 4)), 1);
  const put = (pw, ph, m, at, rx, ry) => { const o = new T.Mesh(new T.PlaneGeometry(pw, ph), m); o.position.set(...at); o.rotation.set(rx, ry, 0); o.receiveShadow = true; root.add(o); };
  put(w, d, floor, [0, 0, 0], -W, 0); put(w, d, new T.MeshLambertMaterial({ color: '#4d4f49' }), [0, h, 0], W, 0);
  put(w, h, wall, [0, h / 2, -d / 2], 0, 0); put(d, h, wall, [-w / 2, h / 2, 0], 0, W); put(d, h, wall, [w / 2, h / 2, 0], 0, -W); put(w, h, wall, [0, h / 2, d / 2], 0, Math.PI);
  const l = r.lamp, tube = new T.Mesh(new T.BoxGeometry(1.1, .07, .16), new T.MeshBasicMaterial({ color: l[4] })); tube.position.set(l[0], h - .04, l[2]); root.add(tube);
  for (const [id, name, at, ry, o] of r.things) { const m = mesh(name, at, ry); m.userData = { at, ry, o, name }; objs[id] = m; root.add(m); }
  r.extra.forEach(([name, at, ry], i) => { const m = mesh(name, at, ry); m.visible = false; m.userData = { at, ry: ry || 0, o: {}, name }; objs['extra' + i] = m; root.add(m); });
  return { root, objs, tube, base: r };
}
/* pasang keadaan benda sesuai anomali yang sedang aktif */
export function dress(room, active) {
  for (const id in room.objs) {
    const m = room.objs[id], { at, ry, o, name } = m.userData, a = active.find(q => q.id === id);
    m.visible = !id.startsWith('extra'); m.position.set(...at); m.rotation.set(0, ry, 0); m.scale.setScalar(1); m.material = mat; m.geometry = shape(name);
    if (!a) continue;
    if (a.type === 'hilang') m.visible = false; else if (a.type === 'nambah') m.visible = true;
    else if (a.type === 'pindah') { m.position.x += o.mv[0]; m.position.y += o.mv[1]; m.position.z += o.mv[2]; m.rotation.y += .5; }
    else if (o.ch === 'big') m.scale.setScalar(1.75);
    else if (o.ch === 'red') m.material = blood;
    else if (o.ch === 'flip') { m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox; m.rotation.set(0, ry, Math.PI, 'YXZ'); m.position.y = at[1] + b.max.y + b.min.y; }
    else m.geometry = shape(o.ch);
  }
}
/* kotak benda (dunia) untuk mencocokkan ketukan: tempat asal dan tempat sekarang */
const box = new T.Box3();
export function boxes(room, a) {
  const m = room.objs[a.id]; if (!m) return [];
  const list = [], add = () => { m.updateMatrixWorld(true); m.geometry.computeBoundingBox(); list.push(box.clone().copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld)); }; add();
  if (a.type === 'pindah') { const p = m.position.clone(); m.position.set(...m.userData.at); add(); m.position.copy(p); m.updateMatrixWorld(true); }
  return list;
}

/* ---------- Orang dan sosok ---------- */
const people = {};
export function person(shirt, trait, color) {
  const k = shirt + trait; if (people[k]) return people[k];
  const p = [...[-.1, .1].flatMap(x => [C(.075, .065, .78, '#2b3038', x, .43, 0), B(.11, .07, .24, '#181412', x, .035, .04)]), O(.23, color, 0, 1.12, 0, 1, 1.45, .68), ...[-1, 1].flatMap(x => [C(.055, .05, .56, color, x * .25, 1.1, 0, 0, x * .14), O(.055, '#c99b77', x * .3, .8, 0)]), O(.13, '#c99b77', 0, 1.58, 0, 1, 1.15, 1), O(.017, '#111', -.045, 1.6, .125), O(.017, '#111', .045, 1.6, .125), O(.14, '#1a1310', 0, 1.63, -.025, 1.02, 1.02, 1)];
  if (trait === 'rambut') p.push(B(.29, .5, .1, '#1a1310', 0, 1.42, -.11), B(.05, .4, .14, '#1a1310', -.14, 1.46, -.02), B(.05, .4, .14, '#1a1310', .14, 1.46, -.02));
  if (trait === 'topi') p.push(C(.15, .155, .12, '#e6e1d0', 0, 1.74, 0), B(.24, .025, .2, '#e6e1d0', 0, 1.69, .18));
  if (trait === 'tas') p.push(B(.4, .52, .2, '#d2571c', 0, 1.16, -.25), B(.05, .4, .03, '#d2571c', -.12, 1.2, .16), B(.05, .4, .03, '#d2571c', .12, 1.2, .16));
  const m = new T.Mesh(merge(p), mat); m.castShadow = true; return (people[k] = m);
}
/* penunggu: jangkung, lengan sampai lutut, muka pucat tanpa mulut */
export function figure() {
  const root = new T.Group(), cloth = '#12100f', pale = '#c9c1b0', add = (parts, at) => { const m = new T.Mesh(merge(parts), mat); m.position.set(...at); m.castShadow = true; root.add(m); return m; };
  add([{ g: new T.CylinderGeometry(.17, .4, 1.75, 11, 1), color: cloth, at: [0, .88, 0] }, O(.26, cloth, 0, 1.78, 0, 1.05, .8, .6), ...Array.from({ length: 9 }, (_, i) => ({ g: new T.ConeGeometry(.07, .45, 4).rotateX(Math.PI), color: '#0b0a0a', at: [Math.cos(i * .7) * .36, .2, Math.sin(i * .7) * .36] }))], [0, 0, 0]);
  const arms = [-1, 1].map(x => add([C(.045, .035, 1.4, cloth, 0, -.68, 0), ...[-.04, 0, .04].map(k => C(.012, .006, .26, pale, k, -1.48, 0, 0, k * 3, 5)), O(.045, pale, 0, -1.36, 0)], [x * .27, 1.86, 0]));
  const head = add([O(.165, pale, 0, .16, 0, .88, 1.32, .95), O(.047, '#020202', -.062, .2, .125, 1, 1.45, .6), O(.047, '#020202', .062, .2, .125, 1, 1.45, .6), O(.012, '#fff', -.062, .19, .155), O(.012, '#fff', .062, .19, .155), O(.18, '#0a0808', 0, .22, -.045, 1, 1.25, .95), B(.33, .75, .07, '#0a0808', 0, -.06, -.13), C(.05, .06, .2, pale, 0, -.07, 0)], [0, 2.08, 0]);
  return { root, head, arms };
}
