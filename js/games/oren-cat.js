/* Kucing petarung bergaya kartun: badan dari bentuk sederhana, bayangan bertingkat, dan garis tepi. */
import * as T from '../vendor/three.module.min.js';
import { merge } from './drift-car.js';

const ball = (x, y = x, z = x) => ({ g: new T.SphereGeometry(1, 22, 16), scale: [x, y, z] });
const steps = new T.DataTexture(new Uint8Array([120, 190, 255]), 3, 1, T.RedFormat);
steps.minFilter = steps.magFilter = T.NearestFilter; steps.needsUpdate = true;

const outline = new T.MeshBasicMaterial({ color: '#1c1210', side: T.BackSide });
outline.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normal * .028;'); };

export const LOOKS = {
  oren: { fur: '#f08a24', dark: '#b9530f', belly: '#ffe9c9', eye: '#7bd23c', size: 1, band: '#d8261c' },
  abu: { fur: '#8d99a3', dark: '#626d78', belly: '#dfe5e8', eye: '#ffd23f', size: .98, vest: '#3b5b7d' },
  belang: { fur: '#a9794b', dark: '#4b3220', belly: '#f0dcc0', eye: '#6fd6e8', size: .96, band: '#2f7a46', slim: .88 },
  item: { fur: '#33363f', dark: '#1d1f26', belly: '#4a4e59', eye: '#ffcf33', size: 1.02, scarf: '#7a3fb0', slim: .92 },
  gembul: { fur: '#f3efe6', dark: '#d59a56', belly: '#ffffff', eye: '#58a9e8', size: 1.16, fat: 1.42, sarung: true },
  garong: { fur: '#4a4a50', dark: '#23232a', belly: '#e9e5dc', eye: '#ff5a36', size: 1.24, fat: 1.14, patch: true, chain: true }
};

export function buildCat(key, outfit) {
  const O = outfit ? outfit.make() : {}, L = { ...LOOKS[key], ...(outfit && { band: null, patch: O.patch }), ...O.look }, fat = L.fat || L.slim || 1;
  const mat = new T.MeshToonMaterial({ vertexColors: true, gradientMap: steps });
  const root = new T.Group(), tilt = new T.Group();
  root.add(tilt); root.scale.setScalar(L.size);
  const piece = (parent, parts, at = [0, 0, 0]) => {
    const g = new T.Group(), geo = merge(parts);
    g.position.set(...at); g.add(new T.Mesh(geo, mat), new T.Mesh(geo, outline)); parent.add(g);
    return g;
  };
  const arc = (r, tube, len, color, at, rot, scale) => ({ g: new T.TorusGeometry(r, tube, 6, 14, len), color, at, rot, scale });

  /* badan */
  const bw = .35 * fat, bz = .33 * fat, torso = [
    { ...ball(bw, .47, bz), color: L.fur, at: [0, .4, 0] },
    { ...ball(bw * .8, .37, bz * .82), color: L.belly, at: [bw * .27, .36, 0] }
  ];
  if (key !== 'item' && key !== 'gembul' && !O.body) for (const y of [.22, .4, .58]) torso.push(arc(bz * (1.03 - Math.abs(y - .4) * .5), .032, Math.PI * .9, L.dark, [-.02, y, 0], [Math.PI / 2, 0, Math.PI * .55], [bw / bz, 1, 1]));
  if (L.vest) torso.push({ ...ball(bw * 1.06, .36, bz * 1.07), color: L.vest, at: [-.06, .46, 0] });
  if (L.sarung) {
    torso.push({ g: new T.CylinderGeometry(bw * .98, bw * 1.04, .34, 22), color: '#2f6f63', at: [0, .13, 0], scale: [1, 1, bz / bw] });
    for (const y of [.03, .13, .23]) torso.push({ g: new T.CylinderGeometry(bw * 1.03, bw * 1.05, .025, 22), color: y === .13 ? '#e8c048' : '#c8482f', at: [0, y, 0], scale: [1, 1, bz / bw] });
  }
  if (L.scarf) torso.push({ g: new T.TorusGeometry(.24, .085, 8, 20), color: L.scarf, at: [.02, .82, 0], rot: [Math.PI / 2, 0, 0] }, { ...ball(.08, .22, .1), color: L.scarf, at: [-.3, .68, .1], rot: [0, 0, -.5] });
  if (L.chain) torso.push({ g: new T.TorusGeometry(.33, .04, 8, 22), color: '#f2c230', at: [.1, .72, 0], rot: [Math.PI / 2, -.45, 0] }, { ...ball(.09, .09, .05), color: '#ffe07a', at: [.44, .53, 0] });
  if (O.body) torso.splice(1, 1, ...O.body);   // baju menggantikan warna perut
  if (O.leg) torso.push({ ...ball(bw * 1.03, .24, bz * 1.03), color: O.leg, at: [0, .13, 0] });
  const body = piece(tilt, torso, [0, .5, 0]);

  /* kepala */
  const hd = [
    { ...ball(.45, .41, .47), color: L.fur },
    { ...ball(.2, .15, .25), color: L.belly, at: [.33, -.13, 0] },
    { ...ball(.05, .04, .06), color: '#e8728a', at: [.53, -.06, 0] },
    { g: new T.TorusGeometry(.055, .014, 5, 10, Math.PI), color: '#3a1d18', at: [.5, -.13, .055], rot: [Math.PI, Math.PI / 2, 0] },
    { g: new T.TorusGeometry(.055, .014, 5, 10, Math.PI), color: '#3a1d18', at: [.5, -.13, -.055], rot: [Math.PI, Math.PI / 2, 0] }
  ];
  for (const z of [-1, 1]) {
    hd.push({ g: new T.ConeGeometry(.17, .34, 14), color: L.fur, at: [-.02, .42, z * .27], rot: [z * .28, 0, 0], scale: [.7, 1, 1] });
    hd.push({ g: new T.ConeGeometry(.1, .22, 12), color: '#f2a0a4', at: [.05, .4, z * .27], rot: [z * .28, 0, 0], scale: [.6, 1, 1] });
    if (!(L.patch && z > 0)) {
      hd.push({ ...ball(.055, .125, .1), color: '#fffdf4', at: [.39, .05, z * .19], rot: [0, z * -.4, 0] });
      hd.push({ ...ball(.045, .1, .07), color: L.eye, at: [.41, .04, z * .185], rot: [0, z * -.4, 0] });
      hd.push({ ...ball(.03, .075, .03), color: '#17100e', at: [.445, .04, z * .18], rot: [0, z * -.4, 0] });
      hd.push({ ...ball(.012, .025, .018), color: '#ffffff', at: [.47, .085, z * .165] });
    }
    hd.push({ g: new T.BoxGeometry(.05, .045, .2), color: '#1c1210', at: [.4, .19, z * .18], rot: [z * -.38, z * -.4, 0] });   // alis galak
    for (const y of [0, .06]) hd.push({ g: new T.BoxGeometry(.012, .012, .3), color: '#fff6e6', at: [.36, -.13 + y, z * .36], rot: [z * (y ? -.12 : .1), z * .35, 0] });
  }
  if (key !== 'item') {
    for (const z of [-.12, 0, .12]) hd.push({ ...ball(.12, .03, .032), color: L.dark, at: [.13, .385 - Math.abs(z) * .25, z] });
    for (const z of [-1, 1]) for (const y of [-.04, .07]) hd.push({ ...ball(.12, .026, .03), color: L.dark, at: [.02, y, z * .455], rot: [0, 0, .15] });
  }
  if (key === 'gembul') hd.push({ ...ball(.3, .25, .26), color: L.dark, at: [-.1, .2, .18] });
  if (L.band) {
    hd.push({ g: new T.CylinderGeometry(.445, .46, .12, 24, 1, true), color: L.band, at: [0, .235, 0], scale: [.94, 1, 1] });
    hd.push({ ...ball(.07), color: L.band, at: [-.42, .22, 0] });
    for (const z of [-1, 1]) hd.push({ ...ball(.23, .055, .035), color: L.band, at: [-.6, .13, z * .07], rot: [0, z * .25, .45] });
  }
  if (L.patch) {
    hd.push({ ...ball(.05, .13, .13), color: '#15110f', at: [.395, .05, .2], rot: [0, -.45, 0] });
    hd.push({ g: new T.TorusGeometry(.455, .018, 5, 30), color: '#15110f', at: [0, .08, 0], rot: [Math.PI / 2 - .25, 0, 0] });
    hd.push({ g: new T.BoxGeometry(.03, .26, .03), color: '#e79a90', at: [.41, .07, -.31], rot: [.35, 0, 0] });
  }
  if (O.head) hd.push(...O.head);
  const head = piece(body, hd, [.05, 1.08, 0]);

  /* tangan dan kaki, menggantung ke bawah dari sendinya */
  const arm = z => piece(body, [
    { g: new T.CapsuleGeometry(.1 * Math.sqrt(fat), .3, 5, 12), color: O.arm || L.vest || L.fur, at: [0, -.17, 0] },
    { ...ball(.155, .15, .145), color: O.paw ? O.paw : key === 'item' ? L.fur : L.belly, at: [0, -.45, 0] },
    ...[-.07, 0, .07].map(k => ({ g: new T.ConeGeometry(.024, .11, 6), color: '#fffdf4', at: [.06, -.59, k], rot: [Math.PI, 0, 0] }))
  ], [.05, .66, z * (bz + .02)]);
  const leg = z => piece(tilt, [
    { g: new T.CapsuleGeometry(.125 * Math.sqrt(fat), .22, 5, 12), color: O.leg || L.fur, at: [0, -.18, 0] },
    { ...ball(.21, .11, .14), color: O.foot ? O.foot : key === 'item' ? L.fur : L.belly, at: [.07, -.41, 0] }
  ], [0, .52, z * bz * .55]);
  const arms = [arm(-1), arm(1)], legs = [leg(-1), leg(1)];

  /* ekor bersambung */
  const tail = [];
  let at = [-bw * .85, .1, 0], parent = body;
  for (let i = 0; i < 6; i++) {
    const s = piece(parent, [{ g: new T.CapsuleGeometry(.075, .16, 4, 10), color: i % 2 || i === 5 ? L.dark : L.fur, at: [0, .1, 0] }], at);
    tail.push(s); parent = s; at = [0, .19, 0];
  }
  tail[0].rotation.z = 1.1;

  const p = { lean: 0, y: 0, head: 0, a0: 1.2, a1: 1, e0: 1, e1: 1, l0: .2, l1: -.2, k0: 1, k1: 1, roll: 0, spin: 0 };
  return {
    root, mat, size: L.size,
    /* gerakkan sendi menuju pose tujuan */
    pose(to, dt, rate, time) {
      const f = 1 - Math.exp(-rate * dt);
      for (const k in p) if (k !== 'spin') p[k] += ((to[k] ?? (k[0] === 'e' || k[0] === 'k' ? 1 : 0)) - p[k]) * f;
      p.spin = to.spin || 0;
      tilt.rotation.z = p.roll; tilt.position.y = p.y; tilt.rotation.y = p.spin;
      body.rotation.z = p.lean; head.rotation.z = p.head - p.lean * .5;
      arms[0].rotation.z = p.a0; arms[1].rotation.z = p.a1; arms[0].scale.y = p.e0; arms[1].scale.y = p.e1;
      legs[0].rotation.z = p.l0; legs[1].rotation.z = p.l1; legs[0].scale.y = p.k0; legs[1].scale.y = p.k1;
      tail.forEach((s, i) => { if (i) s.rotation.z = -.34 + Math.sin(time * 3.2 - i * .7) * .2; s.rotation.x = Math.sin(time * 2.1 - i * .6) * .12; });
    },
    glow(color, k) { mat.emissive.set(color).multiplyScalar(k); }
  };
}

/* penonton: kucing duduk sederhana */
export function sitter(fur, belly) {
  const p = [
    { ...ball(.27, .36, .27), color: fur, at: [0, .32, 0] }, { ...ball(.18, .26, .12), color: belly, at: [0, .3, .19] },
    { ...ball(.29, .25, .26), color: fur, at: [0, .82, .03] }, { ...ball(.12, .08, .08), color: belly, at: [0, .75, .27] },
    { ...ball(.03), color: '#e8728a', at: [0, .79, .35] }
  ];
  for (const x of [-1, 1]) p.push(
    { g: new T.ConeGeometry(.1, .2, 10), color: fur, at: [x * .17, 1.07, .02], rot: [0, 0, x * -.25] },
    { ...ball(.055, .065, .03), color: '#ffe68a', at: [x * .11, .86, .26] }, { ...ball(.022, .05, .02), color: '#17100e', at: [x * .11, .86, .285] },
    { ...ball(.09, .07, .12), color: belly, at: [x * .12, .05, .2] });
  const g = new T.Group(), geo = merge(p);
  g.add(new T.Mesh(geo, new T.MeshToonMaterial({ vertexColors: true, gradientMap: steps })), new T.Mesh(geo, outline));
  return g;
}
export { steps };
