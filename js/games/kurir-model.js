/* Bentuk 3D Kurir Paket Kampung: bangunan, pohon, motor, dan pengguna jalan.
   Depan bangunan dan kendaraan = +z. Warna W (tembok) dan R (atap) diganti saat dipasang. */
import * as T from '../vendor/three.module.min.js';
import { merge } from './drift-car.js';

const W = '#ff00ff', R = '#00ffff';
const box = (w, h, d, color, at, rot) => ({ g: new T.BoxGeometry(w, h, d), color, at, rot });
const cyl = (a, b, h, n, color, at, rot, scale) => ({ g: new T.CylinderGeometry(a, b, h, n), color, at, rot, scale });
const blob = (r, color, at, scale) => ({ g: new T.IcosahedronGeometry(r, r > .3 ? 1 : 0), color, at, scale });
const hip = (w, h, d, color, at) => ({ g: new T.ConeGeometry(Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4), color, at, scale: [w, h, d] });   // atap limas
const slab = (w, d, color, at, tilt) => box(w, .14, d, color, at, [tilt, 0, 0]);
const win = (x, y, z, w = 1.1, h = 1.1) => [box(w + .24, h + .24, .1, '#fff6e2', [x, y, z]), box(w, h, .14, '#4a7c93', [x, y, z])];
const posts = (xs, h, z, c = '#fff6e2') => xs.map(x => box(.2, h, .2, c, [x, h / 2, z]));

const leafs = (n, len, y, c1, c2, droop, wide = .5) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, g = new T.BoxGeometry(wide, .07, len).translate(0, 0, len / 2).rotateX(droop + (i % 2) * .22).rotateY(a); return { g, color: i % 2 ? c1 : c2, at: [0, y, 0] }; });

const SHAPES = {
  rumah: () => [box(9, .3, 7.8, '#cbbd9f', [0, .15, 0]), box(8, 3, 5.6, W, [0, 1.8, -.9]), hip(10, 2.3, 8.8, R, [0, 4.4, -.2]), box(1.2, 2.2, .14, '#7b4a2c', [0, 1.4, 1.95]), ...win(-2.5, 1.9, 1.93), ...win(2.5, 1.9, 1.93), ...posts([-3.9, 3.9], 3.2, 3.4), box(1.2, .7, .5, '#c65b3a', [3, .6, 3.2]), blob(.55, '#4f9a45', [3, 1.2, 3.2])],
  joglo: () => [box(10.2, .4, 8.6, '#bfae8d', [0, .2, 0]), box(8.4, 2.7, 5.4, W, [0, 1.7, -1.1]), hip(11, 1.7, 9.4, R, [0, 3.85, 0]), hip(5.4, 2.4, 4.4, R, [0, 4.9, 0]), box(1.7, 2.1, .14, '#6d4326', [0, 1.4, 1.65]), ...win(-2.7, 1.8, 1.63, 1.3), ...win(2.7, 1.8, 1.63, 1.3), ...posts([-4.6, -1.6, 1.6, 4.6], 3.1, 3.7, '#8a5a33')],
  tingkat: () => [box(9.6, .2, 9.2, '#c9cbc4', [0, .1, 0]), box(8.8, 3.1, 7, W, [0, 1.7, -1]), box(7.4, 2.9, 6.2, '#fbf5e8', [-.6, 4.6, -1.3]), slab(8.6, 7.8, R, [-.6, 6.45, -1.2], .14), box(3.4, .16, 2.2, '#e8e2d2', [2.4, 3.3, 3]), ...posts([4], 3.2, 3.9), box(3, 2.3, .14, '#8c98a0', [2.2, 1.35, 2.52]), box(1.1, 2.1, .14, '#7b4a2c', [-1.2, 1.25, 2.52]), ...win(-3, 1.8, 2.5, 1.2, 1.2), ...win(-2.4, 4.7, 1.83, 1.7, 1.3), ...win(1.2, 4.7, 1.83, 1.7, 1.3), box(9.4, .8, .2, '#efe6d2', [-1.4, .5, 4.5], [0, 0, 0])].map((p, i, a) => i === a.length - 1 ? box(5, .9, .2, '#efe6d2', [-2.2, .5, 4.5]) : p),
  warung: () => [box(6, .2, 4.8, '#c4b799', [0, .1, 0]), box(5.4, 2.7, 3, W, [0, 1.5, -.8]), slab(6.2, 3.6, '#9b5b3b', [0, 3.05, -.8], .1), slab(6, 2.1, R, [0, 2.75, 1.6], .32), ...posts([-2.7, 2.7], 2.35, 2.2, '#8a5a33'), box(4.6, 1, .6, '#a8683c', [0, .7, 1.2]), box(4.2, 1.1, .1, '#3a2a24', [0, 1.9, .72]), ...[-1.6, -.8, 0, .8, 1.6].map((x, i) => cyl(.17, .17, .42, 7, ['#e8432a', '#ffd23f', '#58b947', '#fff6e2', '#5cc7f2'][i], [x, 1.4, 1.2])), box(3.4, .6, .1, '#fff6e2', [0, 3.25, 2])],
  kios: () => [...posts([-2.1, 2.1], 2.5, 1.6, '#8a5a33'), ...posts([-2.1, 2.1], 2.9, -1.6, '#8a5a33'), slab(4.9, 4.2, R, [0, 2.85, 0], .12), box(4.2, .9, 1.4, W, [0, .45, .7]), ...[-1.4, -.45, .5, 1.45].map((x, i) => blob(.42, ['#e8432a', '#ff9f43', '#58b947', '#ffd23f'][i], [x, .98, .7], [1, .6, 1.2])), box(4.2, 2.1, .1, '#d8cbb0', [0, 1.05, -1.7])],
  saung: () => [...posts([-1.6, 1.6], 2.4, 1.5, '#8a5a33'), ...posts([-1.6, 1.6], 2.4, -1.5, '#8a5a33'), box(3.6, .16, 3.4, '#b98a55', [0, .7, 0]), hip(4.8, 1.6, 4.8, '#b08d57', [0, 3.1, 0])],
  tenda: () => [...posts([-2.1, 2.1], 2.3, 1.7), ...posts([-2.1, 2.1], 2.3, -1.7), hip(5, 1.1, 4.4, R, [0, 2.8, 0]), box(3.6, .9, .8, '#a8683c', [0, .45, .9]), box(3.8, .4, .06, '#fff6e2', [0, 2.2, 1.85])],
  pos: () => [box(13, .25, 9, '#b9bdb6', [0, .12, 0]), box(12, 4, 6.4, '#fff2d8', [0, 2.2, -1]), box(12.4, .5, 7.6, '#d6401f', [0, 4.4, -.6]), box(7, 1.5, .25, '#d6401f', [0, 5.3, 2.4]), box(5, 3, .16, '#6f7d86', [-2.6, 1.8, 2.25]), box(5, .12, .2, '#50606a', [-2.6, 1.2, 2.3]), box(5, .12, .2, '#50606a', [-2.6, 2.2, 2.3]), ...win(3.4, 2.1, 2.22, 3, 1.5), ...[[4.8, .5, 3.4, 1], [3.7, .4, 3.5, .8], [4.6, 1.3, 3.4, .6]].map(([x, y, z, s]) => box(s, s, s, '#c9935a', [x, y + .2, z]))],
  masjid: () => [box(24, .5, 22, '#d9d4c2', [0, .25, 0]), box(17, 5.4, 14, '#fbf8ee', [0, 3.2, -1]), box(18, .6, 15, '#2f7d5b', [0, 6, -1]), cyl(4.6, 4.6, 1.6, 16, '#fbf8ee', [0, 7, -1]), { g: new T.SphereGeometry(4.6, 18, 10, 0, 6.3, 0, 1.6), color: '#3a9a70', at: [0, 7.7, -1], scale: [1, 1.05, 1] }, cyl(.08, .08, 1.8, 5, '#f2c230', [0, 13.2, -1]), ...[-6, -2, 2, 6].map(x => box(1.7, 3.4, .2, '#2f7d5b', [x, 2.3, 6.05])), ...posts([-8, -4, 0, 4, 8], 3.8, 8.4), box(18, .4, 3.4, '#2f7d5b', [0, 4, 7.6]), ...[-10, 10].flatMap(x => [cyl(.9, 1.1, 11, 10, '#fbf8ee', [x, 5.6, 8]), { g: new T.SphereGeometry(1.1, 12, 8), color: '#3a9a70', at: [x, 11.6, 8], scale: [1, 1.3, 1] }])],
  tiang: () => [cyl(.1, .15, 7.4, 6, '#8d8a80', [0, 3.7, 0]), box(1.7, .12, .12, '#6e5a44', [0, 6.8, 0]), box(.4, .6, .4, '#767f84', [0, 5.8, .2])],
  mangga: () => [cyl(.22, .34, 2.4, 6, '#7a5637', [0, 1.2, 0]), blob(1.75, '#3f8f3e', [0, 3.4, 0], [1, .85, 1]), blob(1.2, '#57a847', [.9, 3, .6]), blob(1.15, '#4a9c43', [-.9, 3.1, -.5])],
  kelapa: () => [cyl(.17, .26, 2.6, 6, '#94724c', [.1, 1.3, 0], [0, 0, -.08]), cyl(.14, .18, 2.6, 6, '#a07d54', [.4, 3.8, 0], [0, 0, -.15]), cyl(.12, .15, 1.6, 6, '#94724c', [.75, 5.8, 0], [0, 0, -.2]), ...leafs(8, 2.7, 6.5, '#4c9c3e', '#6db44a', .28).map(p => ({ ...p, at: [.95, 6.5, 0] })), ...[0, 2, 4].map(a => blob(.2, '#a8763a', [.95 + Math.cos(a) * .25, 6.2, Math.sin(a) * .25]))],
  pisang: () => [cyl(.16, .24, 1.9, 6, '#8fae5a', [0, .95, 0]), ...leafs(6, 1.9, 1.85, '#7cc24a', '#5fae3f', -.35, .62)],
  semak: () => [blob(.75, '#5aa647', [0, .45, 0], [1.2, .8, 1]), blob(.5, '#6fb950', [.7, .35, .3]), blob(.13, '#ff7a8a', [.2, 1, .35]), blob(.13, '#ffd23f', [-.4, .9, .3])],
  beringin: () => [cyl(1.1, 1.7, 5, 8, '#6d5138', [0, 2.5, 0]), blob(4.4, '#2f7d3a', [0, 7, 0], [1.2, .7, 1.2]), blob(3, '#3f9143', [3.2, 6, 1.4], [1, .75, 1]), blob(3, '#37883e', [-3.1, 6.2, -1.2], [1, .75, 1]), blob(2.6, '#4a9c43', [0, 6, 3.4], [1, .7, 1])],
  gawang: () => [cyl(.08, .08, 2.4, 6, '#ffffff', [-3.6, 1.2, 0]), cyl(.08, .08, 2.4, 6, '#ffffff', [3.6, 1.2, 0]), cyl(.08, .08, 7.2, 6, '#ffffff', [0, 2.4, 0], [0, 0, Math.PI / 2])],
  perahu: () => [box(1.7, .7, 5, W, [0, .5, 0]), box(1.3, .5, 1.4, W, [0, .75, 2.9], [-.4, 0, 0]), box(1.9, .14, 5.2, R, [0, .88, 0]), cyl(.06, .08, 3.6, 5, '#8a5a33', [0, 2.4, .4]), box(.05, 1.6, 1.5, '#fff6e2', [0, 2.7, -.45])],
  poldur: () => Array.from({ length: 8 }, (_, i) => box(.125, .16, .62, i % 2 ? '#2a2a2a' : '#ffd23f', [-.4375 + i * .125, .09, 0])),
  lubang: () => [cyl(1, 1, .02, 9, '#4a3f3a', [0, .085, 0]), cyl(.72, .72, .02, 8, '#2f2826', [.05, .1, .04])],
  jemuran: () => [...[-.5, .5].map(x => box(.03, 2.7, .12, '#8a5a33', [x, 1.35, 0])), box(1, .03, .03, '#f4f4f4', [0, 2.6, 0]), ...['#e8432a', '#fff6e2', '#5cc7f2', '#ffd23f', '#c79bff'].map((c, i) => box(.15, [1, 1.3, .8, 1.15, .9][i], .04, c, [-.36 + i * .18, 2.6 - [1, 1.3, .8, 1.15, .9][i] / 2, 0]))]
};

/* cetakan: posisi, normal, warna, dan tanda bagian yang boleh ganti warna */
const cache = {};
export function mold(name) {
  if (cache[name]) return cache[name];
  const g = merge(SHAPES[name]()), P = g.attributes.position.array, N = g.attributes.normal.array, C = g.attributes.color.array, keep = [];
  for (let i = 0; i < P.length / 9; i++) if (N[i * 9 + 1] > -.95 || P[i * 9 + 1] > 1.5) keep.push(i);   // sisi bawah tidak pernah terlihat
  const n = keep.length * 3, p = new Float32Array(n * 3), q = new Float32Array(n * 3), c = new Float32Array(n * 3), m = new Uint8Array(n);
  keep.forEach((t, k) => { for (let j = 0; j < 9; j++) { p[k * 9 + j] = P[t * 9 + j]; q[k * 9 + j] = N[t * 9 + j]; c[k * 9 + j] = C[t * 9 + j]; } for (let v = 0; v < 3; v++) { const o = t * 9 + v * 3; m[k * 3 + v] = C[o] > .99 && C[o + 1] < .01 && C[o + 2] > .99 ? 1 : C[o] < .01 && C[o + 1] > .99 && C[o + 2] > .99 ? 2 : 0; } });
  g.dispose();
  return (cache[name] = { n, p, q, c, m });
}
/* gabungkan banyak benda jadi satu mesh per petak peta */
export function bake(list) {
  let n = 0; for (const o of list) n += mold(o.t).n;
  const P = new Float32Array(n * 3), N = new Int8Array(n * 4), C = new Uint8Array(n * 4); let k = 0;
  for (const o of list) {
    const m = mold(o.t), c = Math.cos(o.a || 0), s = Math.sin(o.a || 0), [sx, sy, sz] = o.scale || [1, 1, 1], f = 1 - (o.shade || 0);
    for (let i = 0; i < m.n; i++, k++) {
      const x = m.p[i * 3] * sx, z = m.p[i * 3 + 2] * sz, u = m.q[i * 3], w = m.q[i * 3 + 2], t = m.m[i] === 1 ? o.wall : m.m[i] === 2 ? o.roof : null;
      P[k * 3] = o.x + x * c + z * s; P[k * 3 + 1] = (o.y || 0) + m.p[i * 3 + 1] * sy; P[k * 3 + 2] = o.z - x * s + z * c;
      N[k * 4] = (u * c + w * s) * 127; N[k * 4 + 1] = m.q[i * 3 + 1] * 127; N[k * 4 + 2] = (-u * s + w * c) * 127;
      C[k * 4] = (t ? t.r : m.c[i * 3] * f) * 255; C[k * 4 + 1] = (t ? t.g : m.c[i * 3 + 1] * f) * 255; C[k * 4 + 2] = (t ? t.b : m.c[i * 3 + 2] * f) * 255; C[k * 4 + 3] = 255;
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 4, true)); g.setAttribute('color', new T.BufferAttribute(C, 4, true));
  return g;
}

/* ---------- Kucing pengendara (dipakai Oren dan warga) ---------- */
function rider(fur, dark, jacket, helm, y, z, daster) {
  const arm = x => cyl(.075, .085, .62, 7, jacket, [x * .27, y + .42, z + .3], [1.15, 0, x * -.12]);
  return [
    { g: new T.SphereGeometry(.27, 12, 9), color: jacket, at: [0, y + .32, z], scale: [1, 1.25, .85] }, arm(1), arm(-1),
    ...[-1, 1].flatMap(x => [blob(.1, fur, [x * .3, y + .28, z + .6]), cyl(.1, .09, .5, 7, daster || '#33405e', [x * .17, y - .02, z + .22], [1.25, 0, 0]), box(.14, .1, .3, '#2c2320', [x * .2, y - .3, z + .5]), cyl(.075, .08, .36, 6, daster || '#33405e', [x * .19, y - .14, z + .44], [-.1, 0, 0])]),
    { g: new T.SphereGeometry(.27, 14, 10), color: fur, at: [0, y + .87, z + .06], scale: [1, .92, 1] }, { g: new T.SphereGeometry(.3, 16, 9, 0, 6.3, 0, 1.75), color: helm, at: [0, y + .9, z + .02] },
    ...[-1, 1].flatMap(x => [{ g: new T.ConeGeometry(.1, .22, 8), color: fur, at: [x * .17, y + 1.2, z], rot: [0, 0, x * -.25] }, blob(.055, '#fffdf4', [x * .1, y + .88, z + .3]), blob(.032, '#1c1210', [x * .1, y + .88, z + .345])]), blob(.035, '#e8728a', [0, y + .79, z + .34]),
    ...[0, 1, 2, 3].map(i => cyl(.05, .05, .2, 6, i % 2 ? dark : fur, [0, y + .12 + i * .15, z - .32 - Math.sin(i * .8) * .12], [-.5 + i * .3, 0, 0]))
  ];
}
const wheel = (r, w) => merge([{ g: new T.TorusGeometry(r - w / 2, w / 2, 7, 18).rotateY(Math.PI / 2), color: '#1d1c1f' }, cyl(r * .3, r * .3, w * .9, 8, '#b8bcc0', [0, 0, 0], [0, 0, Math.PI / 2]), ...[0, 1, 2].map(i => box(.03, r * 1.7, .05, '#8d9296', [0, 0, 0], [i * 1.05, 0, 0]))]);

const BODY = {
  bebek: c => [box(.16, .5, .12, c, [0, .72, .42], [-.35, 0, 0]), box(.34, .55, .1, c, [0, .62, .5], [-.3, 0, 0]), cyl(.09, .11, .75, 7, c, [0, .5, .1], [1.25, 0, 0]), box(.3, .3, .85, c, [0, .62, -.38]), box(.28, .1, .8, '#2a2526', [0, .81, -.32]), box(.2, .26, .34, '#8d9296', [0, .38, .02])],
  matic: c => [box(.42, .78, .1, c, [0, .7, .5], [-.22, 0, 0]), box(.36, .1, .5, '#3a3a40', [0, .34, .2]), box(.38, .42, .85, c, [0, .58, -.4]), box(.3, .1, .8, '#2a2526', [0, .83, -.32]), box(.3, .14, .2, c, [0, 1.02, .46])],
  trail: c => [box(.24, .24, .5, c, [0, .92, .16], [.15, 0, 0]), box(.2, .09, .85, '#2a2526', [0, .95, -.34]), box(.2, .07, .7, c, [0, .86, .72], [.12, 0, 0]), box(.16, .07, .6, c, [0, .98, -.85], [.3, 0, 0]), box(.26, .36, .36, '#8d9296', [0, .52, .02]), cyl(.05, .07, .8, 7, '#b8bcc0', [.2, .62, -.4], [1.4, 0, 0])],
  klasik: c => [box(.5, .72, .1, c, [0, .68, .48], [-.18, 0, 0]), box(.4, .08, .55, '#e8dcc0', [0, .32, .18]), { g: new T.SphereGeometry(.36, 12, 9), color: c, at: [0, .56, -.45], scale: [.86, .85, 1.35] }, box(.3, .1, .75, '#7b4a2c', [0, .88, -.3]), blob(.11, '#fff6c8', [0, 1.04, .56]), box(.46, .05, .14, '#e8dcc0', [0, .98, .5])],
  sport: c => [box(.34, .34, .62, c, [0, .84, .2], [.18, 0, 0]), { g: new T.ConeGeometry(.3, .7, 4).rotateX(Math.PI / 2), color: c, at: [0, .84, .66], scale: [.8, .9, 1] }, box(.3, .4, .7, c, [0, .5, .12]), box(.22, .09, .55, '#2a2526', [0, .9, -.32]), box(.22, .16, .6, c, [0, 1, -.78], [.4, 0, 0]), box(.3, .2, .04, '#7fd0ee', [0, 1.1, .5], [-.7, 0, 0]), cyl(.07, .09, .7, 8, '#b8bcc0', [.22, .45, -.5], [1.35, 0, 0])]
};
export const outline = new T.MeshBasicMaterial({ color: '#1c1210', side: T.BackSide });
outline.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normalize(position - vec3(0., .55, 0.)) * .02 + normal * .012;'); };

export function buildBike(key, jacket) {
  const paint = { bebek: '#c8372d', matic: '#2f8fd0', trail: '#58a83c', klasik: '#7cc9b4', sport: '#f08a24' }[key], root = new T.Group(), tilt = new T.Group(), steer = new T.Group(), mat = new T.MeshLambertMaterial({ vertexColors: true });
  const add = (parent, parts) => { const g = Array.isArray(parts) ? merge(parts) : parts, m = new T.Mesh(g, mat); m.add(new T.Mesh(g, outline)); parent.add(m); return m; };
  const r = key === 'trail' ? .36 : key === 'matic' || key === 'klasik' ? .28 : .32, fur = '#f08a24';
  add(tilt, [...BODY[key](paint), cyl(.04, .04, .6, 6, '#9aa0a4', [0, .5, -.62], [.9, 0, 0]), box(.5, .06, .62, '#4a3a30', [0, 1.0, -.72]), box(.2, .07, .06, '#ff3b2a', [0, .8, -1.02]), ...rider(fur, '#b9530f', jacket, '#fff6e2', .95, -.12)]);
  const crate = add(tilt, [box(.62, .52, .6, '#d6401f', [0, 1.3, -.76]), box(.66, .08, .64, '#fff6e2', [0, 1.58, -.76]), box(.3, .2, .02, '#fff6e2', [0, 1.32, -1.07])]);
  const parcel = add(tilt, [box(.46, .4, .44, '#c9935a', [0, 1.83, -.76]), box(.48, .42, .09, '#f0dcb8', [0, 1.83, -.76])]);
  steer.position.set(0, 0, .66); tilt.add(steer);
  add(steer, [cyl(.035, .035, .85, 6, '#9aa0a4', [0, .66, -.08], [-.25, 0, 0]), box(.72, .05, .05, '#2a2526', [0, 1.08, -.2]), blob(.09, '#fff6c8', [0, .93, -.02]), box(.16, .05, .42, paint, [0, r * 2 + .04, 0])]);
  const front = add(steer, wheel(r, .13)), back = add(tilt, wheel(r, .15)); front.position.y = back.position.y = r; back.position.z = -.64;
  root.add(tilt);
  return { root, tilt, steer, crate, parcel, front, back, r };
}

/* pengguna jalan lain: satu geometri untuk semua, warnanya dari instance */
export const crowdShapes = {
  emak: () => merge([...BODY.matic('#ffffff'), ...rider('#e8dccb', '#b9a78f', '#ffffff', '#ffe08a', .95, -.12, '#ffd0dc'), box(.3, .34, .3, '#8fd07a', [0, .55, .3]), ...[.64, -.62].map(z => ({ g: new T.TorusGeometry(.22, .065, 6, 14).rotateY(Math.PI / 2), color: '#1d1c1f', at: [0, .28, z] }))]),
  angkot: () => merge([box(1.9, 1.15, 4.2, '#ffffff', [0, 1.45, -.1]), box(1.94, .6, 4.3, '#e8e8e8', [0, .7, -.05]), box(1.75, .55, .7, '#ffffff', [0, .85, 2.2]), box(1.7, .7, .08, '#4a7c93', [0, 1.55, 2.02]), box(1.5, .6, .08, '#4a7c93', [0, 1.55, -2.22]), ...[-1, 1].flatMap(x => [box(.06, .62, 1.1, '#4a7c93', [x * .95, 1.55, 1]), box(.06, .62, 1.5, '#4a7c93', [x * .95, 1.55, -.7]), box(.3, .2, .08, '#fff6c8', [x * .6, .85, 2.56]), box(.24, .24, .08, '#ff3b2a', [x * .75, .85, -2.22]), ...[1.4, -1.35].map(z => cyl(.36, .36, .26, 12, '#1d1c1f', [x * .85, .36, z], [0, 0, Math.PI / 2]))]), box(1.2, .2, .5, '#fff6e2', [0, 2.13, 1.2])]),
  gerobak: () => merge([box(1, .7, 1.5, '#ffffff', [0, .85, .5]), box(.9, .5, 1.3, '#bfe3ee', [0, 1.45, .5]), box(1.3, .1, 1.9, '#ffffff', [0, 2.05, .5]), ...[-1, 1].map(x => cyl(.36, .36, .08, 12, '#2a2526', [x * .56, .36, .5], [0, 0, Math.PI / 2])), ...rider('#8d8f96', '#5c5e66', '#fff6e2', '#e3bd6c', .75, -.75)]),
  ayam: () => merge([blob(.24, '#ffffff', [0, .34, 0], [.8, .85, 1.15]), blob(.14, '#ffffff', [0, .6, .2]), box(.05, .1, .14, '#e8432a', [0, .75, .2]), box(.06, .05, .12, '#ff9f43', [0, .59, .36]), box(.06, .26, .2, '#d8c8a8', [0, .48, -.28], [-.6, 0, 0]), ...[-1, 1].map(x => box(.03, .2, .03, '#ff9f43', [x * .08, .1, 0]))])
};
