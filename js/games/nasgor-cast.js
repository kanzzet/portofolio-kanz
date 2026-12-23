/* Pembeli dan sosok aslinya. Wajah, rambut, tangan, dan baju dibentuk dari nasgor-clay.js.
   Satuan meter, kaki di y=0, menghadap +z. */
import * as T from '../vendor/three.module.min.js';
import { ell, cap, box, loft, blend, mirror, sculpt, mix, sat, step } from './nasgor-clay.js?v=1';
const { sin, cos, abs, max, min, hypot } = Math;
const G = (...o) => { const g = new T.Group(); g.add(...o.filter(Boolean)); return g; };
const mats = {}, mat = (rough, extra = {}) => { const k = rough + JSON.stringify(extra); return mats[k] || (mats[k] = new T.MeshStandardMaterial({ vertexColors: true, roughness: rough, ...extra })); };
const solid = (g, m) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
const col = c => new T.Color(c);
/* tekuk mesh di kartu grafis: langkah kaki, senyum, alis */
function flex(m, code, u) { m.material = m.material.clone(); m.material.onBeforeCompile = s => { s.uniforms.u = u; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float u;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + code); }; m.material.customProgramCacheKey = () => code; return m; }

/* ---------- Kepala ---------- */
function headShape(p) {
  if (p.faceless) return blend([[ell(0, .032, -.006, .096, .112, .112)], [ell(0, -.045, .022, .069, .084, .082), .06], [mirror(ell(.036, .013, .118, .02, .012, .012)), .03, -1], [ell(0, -.025, .108, .01, .02, .008), .03], [mirror(ell(.1, .002, -.006, .013, .031, .02)), .008], [cap([0, -.09, -.02], [0, -.2, -.03], .046, .054), .03]]);
  const j = p.jaw || 1, c = p.cheek || 1, n = p.nose || 1;
  return blend([
    [ell(0, .032, -.012, .098, .112, .112)], [ell(0, -.045, .018, .069 * j, .082, .078), .05], [mirror(ell(.046 * j, -.022, .052, .031 * c, .03 * c, .034)), .035],
    [ell(0, -.108, .058, .026 * j, .02, .022), .035], [mirror(ell(.036, .05, .078, .036, .013, .02)), .025],
    [mirror(ell(.037, .013, .112, .0265, .0185, .023)), .018, -1],
    [cap([0, .026, .092], [0, -.02, .114], .0085, .0125 * n), .016], [ell(0, -.026, .117, .0155 * n, .0135 * n, .014), .011], [mirror(ell(.0145 * n, -.03, .107, .0095 * n, .0085, .011)), .008],
    [mirror(ell(.0075 * n, -.0385, .114, .0042, .003, .005)), .003, -1], [ell(0, -.064, .09, .032, .02, .014), .025], [ell(0, -.05, .108, .0045, .011, .006), .008, -1],
    [mirror(ell(.1, .002, -.006, .013, .031, .02)), .008], [mirror(ell(.111, .004, .002, .007, .019, .011)), .006, -1],
    [cap([0, -.09, -.02], [0, -.2, -.03], .05 * (p.neck || 1), .056 * (p.neck || 1)), .03],
    p.dead && !p.faceless && [mirror(ell(.037, .012, .107, .0285, .0235, .021)), .016, -1],
    p.gape && [ell(0, -.079 - .012 * p.gape, .1, .021, .017 + .02 * p.gape, .045), .009, -1], p.grin && [(x, y, z) => max(abs(y + .066 - x * x * 11.5) - .0105 + abs(x) * .06, abs(x) - .048, .06 - z), .004, -1],
    p.ears && [mirror(cap([.1, .01, -.005], [.142, .05, -.02], .015, .003)), .014]
  ].filter(Boolean));
}
const eyeMap = {};
function eyeTexture(iris) {
  if (eyeMap[iris] || typeof document === 'undefined') return eyeMap[iris] || null; const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#f2ece6'; g.fillRect(0, 0, 512, 256);
  const x = 128, y = 128, r = 41; let q = g.createRadialGradient(x, y, r, x, y, 100); q.addColorStop(0, 'rgba(214,190,180,0)'); q.addColorStop(1, 'rgba(196,120,105,.5)'); g.fillStyle = q; g.fillRect(0, 0, 512, 256);
  q = g.createRadialGradient(x, y, 4, x, y, r); const a = col(iris); q.addColorStop(0, '#' + a.clone().multiplyScalar(1.9).getHexString()); q.addColorStop(.72, iris); q.addColorStop(1, '#120a06'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.globalAlpha = .28; for (let i = 0; i < 60; i++) { const t = i / 60 * 6.283; g.strokeStyle = i % 2 ? '#000' : '#e8b987'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + cos(t) * 17, y + sin(t) * 17); g.lineTo(x + cos(t) * 37, y + sin(t) * 37); g.stroke(); } g.globalAlpha = 1;
  g.fillStyle = '#050303'; g.beginPath(); g.arc(x, y, 18, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 13, y - 15, 8, 0, 7); g.fill(); g.globalAlpha = .55; g.beginPath(); g.arc(x - 13, y + 14, 4, 0, 7); g.fill();
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return (eyeMap[iris] = t);
}
const EYE = [.0365, .0125, .0815], ER = .0242;
function eyes(p, skin) {
  const list = [], root = new T.Group();
  for (const s of [-1, 1]) {
    const e = new T.Group(), ball = new T.Mesh(new T.SphereGeometry(ER, 28, 20), new T.MeshStandardMaterial({ map: eyeTexture(p.iris || '#3b2012'), roughness: .12 }));
    e.add(ball); e.position.set(EYE[0] * s, EYE[1], EYE[2]);
    const lidM = new T.MeshStandardMaterial({ color: col(skin).lerp(col(p.shadow || '#8a4a35'), p.makeup ? .42 : .2), roughness: .6, side: T.DoubleSide });
    const lid = (from, to, r) => new T.Mesh(new T.SphereGeometry(r, 28, 10, 0, Math.PI * 2, from, to), lidM), up = new T.Group(), down = lid(0, .9, ER * 1.075); up.add(lid(0, Math.PI / 2, ER * 1.095));
    const lash = new T.Mesh(new T.TorusGeometry(ER * 1.1, p.lash || .0011, 6, 40, Math.PI).rotateX(Math.PI / 2), new T.MeshStandardMaterial({ color: '#140c0a', roughness: .8 })); up.add(lash);
    if (p.lash > .0013) for (let i = 0; i < 9; i++) { const t = .35 + i / 8 * 2.44, l = new T.Mesh(new T.ConeGeometry(.0007, .0085, 5).translate(0, .004, 0), lash.material); l.position.set(cos(t) * ER * 1.1, 0, sin(t) * ER * 1.1); l.rotation.set(1.05, 0, -cos(t) * .8, 'ZXY'); up.add(l); }
    down.rotation.x = Math.PI - .12; up.userData.open = p.lid ?? -.5; up.rotation.set(up.userData.open, 0, s * (p.slant ?? -.1)); e.add(up, down); root.add(e); list.push({ ball, up });
  }
  return { root, list };
}
function brows(p) {
  const y = p.browY ?? .05, t = p.brow || .0042, a = p.angle ?? .15;
  const one = blend([[cap([.016, y + a * .02, .1005], [.037, y + .006, .098], t * .8, t)], [cap([.037, y + .006, .098], [.061, y - .002 - a * .02, .082], t, t * .4), .006]]);
  const fur = mirror((x, q, z) => one(x, q, z) + sin((x * .8 + q * .5) * 1500) * .00018); return solid(sculpt(fur, [-.072, y - .02, .06], [.072, y + .02, .115], .0018, c => c.set(p.browC || p.hairC || '#1b110d')), mat(.8));
}
/* bibir terpisah supaya bisa bicara */
function mouth(p) {
  const c1 = col(p.lip || '#a85a4b'), w = p.mouthW || .034, up = p.smile ?? .0092, g = new T.Group();
  const lips = blend([[mirror(cap([.004, .0042, .003], [w * .5, .0036, .001], .0037, .0034))], [mirror(cap([w * .5, .0036, .001], [w, up, -.0095], .0034, .0014)), .003], [mirror(cap([0, -.0046, .002], [w * .5, -.0028, .0005], .0044, .0038)), .003], [mirror(cap([w * .5, -.0028, .0005], [w * .97, up - .001, -.0095], .0038, .0012)), .003], [(x, y, z) => max(abs(y - up * (x / w) ** 2 * .95 + .0004) - .0007, abs(x) - w * .93), .0018, -1]]);
  const m = solid(sculpt(lips, [-.04, -.017, -.018], [.04, .018, .014], .0014, (c, x, y) => c.copy(c1).multiplyScalar(abs(y - up * (x / w) ** 2 * .95 + .0004) < .0016 ? .42 : 1)), mat(p.gloss ? .3 : .55)); m.castShadow = false;
  const hole = new T.Mesh(new T.SphereGeometry(1, 20, 14), new T.MeshStandardMaterial({ color: '#2a0909', roughness: .6 })); hole.scale.set(w * .8, .0035, .004); hole.position.z = .0005; const teeth = new T.Mesh(new T.SphereGeometry(1, 16, 10), new T.MeshStandardMaterial({ color: '#f3ede2', roughness: .3 })); teeth.scale.set(w * .55, .0025, .0036); teeth.position.set(0, .0028, .0015); g.add(m, hole, teeth); teeth.visible = hole.visible = false;
  g.position.set(0, -.0655, .1045); g.rotation.x = -.05; return { g, m, hole, teeth };
}

/* ---------- Rambut dan penutup kepala ---------- */
const strands = (f, ax, amp = .0016) => (x, y, z) => { const a = Math.atan2(x, z + .02) * ax; return f(x, y, z) + (sin(a + y * 9) * .55 + sin(a * 2.3 + 1.7 + y * 21) * .3 + sin(a * 4.1 + y * 5) * .22) * amp; };
const face = (top, w = .075, low = -.2) => (x, y, z) => { const d = hypot(x / w, (y - (top + low) / 2) / ((top - low) / 2)) - 1; return max(d * min(w, (top - low) / 2) * .9, .03 - z); };
const HAIR = {
  panjang: p => { const cape = loft([[-.36, .125, .035, -.072], [-.2, .135, .05, -.06], [-.05, .125, .085, -.04], [.06, .114, .12, -.018], [.1, .1, .11, -.012]]);
    return [blend([[ell(0, .04, -.014, .112, .122, .126)], [cape, .04], [face(.094, .086, -.42), .012, -1], [cap([-.03, .138, .045], [.066, .096, .083], .018, .012), .014], [cap([.066, .096, .083], [.102, .01, .058], .012, .011), .014], [cap([-.03, .138, .045], [-.082, .085, .072], .017, .012), .014], [cap([-.082, .085, .072], [-.106, -.01, .05], .012, .011), .014], [cap([.102, .01, .058], [.112, -.13, .04], .012, .013), .018], [cap([.112, -.13, .04], [.108, -.29, .062], .018, .011), .02], [cap([-.106, -.01, .05], [-.114, -.14, .036], .012, .013), .018], [cap([-.114, -.14, .036], [-.112, -.31, .058], .018, .011), .02]]), [-.17, -.42, -.18], [.17, .19, .15]]; },
  sanggul: () => [blend([[ell(0, .038, -.014, .108, .119, .122)], [face(.09, .083), .012, -1], [ell(0, .1, -.125, .052, .05, .046), .012], [mirror(cap([.02, .135, .06], [.09, .035, .07], .014, .009)), .015], [mirror(cap([.09, .035, .07], [.098, -.055, .055], .006, .003)), .008]]), [-.14, -.12, -.2], [.14, .18, .13]],
  pendek: () => { const l = [[ell(0, .047, -.02, .107, .116, .118)], [face(.093, .083), .01, -1], [mirror(cap([.097, .03, .02], [.099, -.015, .018], .009, .004)), .012]]; for (let i = 0; i < 11; i++) { const t = -1 + i / 5; l.push([cap([t * .06 - .01, .132 - abs(t) * .018, .035], [t * .083 + .022, .1 + sin(i * 2.4) * .009 - abs(t) * .024, .1 - abs(t) * .026], .021, .006), .009]); } for (let i = 0; i < 8; i++) { const a = i * .8; l.push([cap([cos(a) * .035, .15, sin(a) * .04 - .03], [cos(a) * .075 + .012, .152 + sin(i * 3) * .008, sin(a) * .075 - .03], .02, .006), .012]); } return [blend(l), [-.14, -.1, -.16], [.14, .2, .14]]; },
  mangkok: () => { const l = [[ell(0, .038, -.014, .115, .121, .122)], [face(.064, .082), .008, -1], [box(0, -.13, 0, .2, .1, .2, .01), .01, -1]]; for (let i = 0; i < 9; i++) { const t = -1 + i / 4; l.push([cap([t * .055, .12, .055], [t * .082, .056 + (i % 2) * .005, .101 - abs(t) * .026], .021, .011), .008]); } return [blend(l), [-.14, -.09, -.16], [.14, .18, .14]]; },
  cepak: () => [blend([[ell(0, .04, -.018, .103, .112, .114)], [face(.098, .087), .01, -1], [box(0, -.14, 0, .2, .12, .2, .01), .012, -1]]), [-.13, -.06, -.15], [.13, .17, .12]]
};
function hair(p) {
  const [f0, lo, hi] = HAIR[p.hair](p), f = p.wild ? (x, y, z) => f0(x, y, z) + sin(Math.atan2(x, z) * 41 + y * 7) * .004 * step(.05, -.2, y) : f0, a = col(p.hairC || '#1b110d'), b = a.clone().lerp(col(p.hairT || '#5a3823'), .5), amp = p.hair === 'cepak' ? .0007 : .002;
  return solid(sculpt(strands(f, p.hair === 'cepak' ? 34 : 17, amp), lo, hi, .0042, (c, x, y, z) => c.copy(a).lerp(b, sat(sin(Math.atan2(x, z + .02) * 23 + y * 14) * .3 + .18 + step(.05, -.35, y) * .35))), mat(.42));
}
function hijab(p) {
  const f = blend([[ell(0, .036, -.014, .116, .124, .126)], [loft([[-.33, .2, .125, .0], [-.24, .175, .115, 0], [-.15, .1, .09, 0], [-.08, .106, .106, 0], [.03, .114, .118, -.012]]), .045], [(x, y, z) => max((hypot(x / .076, (y + .014) / .096) - 1) * .08, .02 - z), .012, -1], [cap([-.088, -.05, .062], [.02, -.15, .098], .014, .016), .045], [cap([.088, -.05, .062], [-.01, -.165, .1], .013, .016), .045], [cap([.0, -.155, .1], [.11, -.24, .085], .015, .008), .05]]);
  const folds = (x, y, z) => f(x, y, z) + (sin(Math.atan2(x, z) * 9 + y * 26) * .5 + sin(Math.atan2(x, z) * 17 - y * 14) * .28) * .0045 * step(.06, -.14, y) + sin(y * 80 + abs(x) * 55) * .0009, a = col(p.cloth);
  return solid(sculpt(folds, [-.23, -.36, -.17], [.23, .19, .17], .0055, (c, x, y, z) => c.copy(a).multiplyScalar(.9 + .16 * sat(sin(Math.atan2(x, z) * 9 + y * 26) * .5 + .5))), mat(.78));
}
function peci() { return solid(sculpt(blend([[loft([[.075, .107, .121, -.016], [.12, .105, .118, -.02], [.172, .092, .108, -.024]])], [ell(0, .05, -.016, .099, .1, .11), .004, -1]]), [-.13, .06, -.16], [.13, .19, .12], .005, (c, x, y) => c.set(y < .088 ? '#2c2622' : '#14110f')), mat(.9)); }
function topi(p) { const a = col(p.cap || '#a3352a'); return solid(sculpt(blend([[ell(0, .06, -.016, .114, .112, .124)], [box(0, -.04, 0, .2, .1, .2, .004), .006, -1], [(x, y, z) => max(hypot(x / .098, (z - .085) / .098) * .098 - .098, abs(y - .067 + x * x * 1.6 + max(0, z - .1) * .16) - .004, .06 - z), .008]]), [-.14, .035, -.16], [.14, .19, .2], .005, (c, x, y, z) => c.copy(a).multiplyScalar(z > .1 && y < .085 ? .72 : abs(sin(Math.atan2(x, z + .016) * 3)) < .035 ? .7 : 1)), mat(.8)); }
function moustache(p) { return solid(sculpt((x, y, z) => blend([[mirror(cap([.004, -.049, .115], [.028, -.056, .096], .0055, .0025))]])(x, y, z) + sin(x * 1300 + y * 500) * .0005, [-.04, -.066, .08], [.04, -.036, .13], .002, c => c.set(p.hairC || '#1b110d')), mat(.8)); }
function glasses() { const g = new T.Group(), m = new T.MeshStandardMaterial({ color: '#1d1a19', roughness: .3, metalness: .3 }); for (const s of [-1, 1]) { const r = new T.Mesh(new T.TorusGeometry(.0265, .0019, 8, 36), m); r.position.set(.0365 * s, .009, .113); r.rotation.y = s * .16; r.scale.y = .86; const l = new T.Mesh(new T.CylinderGeometry(.0018, .0018, .12, 8).rotateX(Math.PI / 2), m); l.position.set(.092 * s, .014, .05); l.rotation.y = -.29 * s; g.add(r, l); } const b = new T.Mesh(new T.CylinderGeometry(.0017, .0017, .021, 8).rotateZ(Math.PI / 2), m); b.position.set(0, .014, .116); g.add(b); return g; }

/* ---------- Badan, baju, tangan ---------- */
function handShape(s) { /* telapak di (0,0,0), jari ke bawah */
  const f = [[box(0, -.03, 0, .017, .038, .032, .013)], [cap([0, -.035, .024], [.004 * s, -.062, .047], .0105, .0085), .012], [cap([.004 * s, -.062, .047], [.004 * s, -.084, .05], .0088, .0075), .006]]; [.024, .008, -.008, -.023].forEach((z, i) => { const l = [.044, .051, .048, .037][i]; f.push([cap([0, -.064, z], [-.006 * s, -.064 - l * .55, z * 1.05], .0088, .0082), .006], [cap([-.006 * s, -.064 - l * .55, z * 1.05], [-.02 * s, -.064 - l, z], .0082, .0066), .004]); }); return blend(f);
}
const spin = (f, at, rx, rz) => { const a = cos(rx), b = sin(rx), c = cos(rz), d = sin(rz); return (x, y, z) => { x -= at[0]; y -= at[1]; z -= at[2]; const y1 = y * a + z * b, z1 = z * a - y * b; return f(x * c + y1 * d, y1 * c - x * d, z1); }; };
const SH = 1.318;
function arm(p, s, skin) {
  const bare = p.bare, sx = (p.shoulder || .175) - .012, A = [0, 0, 0], bend = p.pose?.[s < 0 ? 0 : 1] || [.12, .1], E = [s * .035, -.265 * cos(bend[0]), -.02 + .26 * sin(bend[0])], ang = bend[0] + bend[1], H = [E[0] - s * .02 * bend[1], E[1] - .235 * cos(ang), E[2] + .235 * sin(ang)], t = p.thick || 1, tones = skinTone(p, skin);
  const flesh = blend([[cap(bare ? A : [E[0] * .34, E[1] * .34, E[2] * .34], E, .042 * t, .034 * t)], [cap(E, H, .036 * t, .0235 * t), .02], [spin(handShape(s), H, -ang, 0), .016]]);
  const lo = [min(0, E[0], H[0]) - .08, min(E[1], H[1]) - .13, min(0, E[2], H[2]) - .08], hi = [max(0, E[0], H[0]) + .08, .08, max(0, E[2], H[2]) + .14], g = new T.Group(); g.add(solid(sculpt(flesh, lo, hi, .0055, (c, x, y, z) => { tones(c); const d = hypot(x - H[0], y - H[1], z - H[2]); c.lerp(col('#a8523f'), step(.06, .12, d) * step(-.1, -.3, y) * .14); }), mat(.58)));
  const long = p.sleeve === 'panjang', end = long ? [mix(E[0], H[0], .93), mix(E[1], H[1], .93), mix(E[2], H[2], .93)] : [E[0] * .72, E[1] * .72, E[2] * .72], c1 = col(p.pattern ? '#fff' : p.shirt), r = long ? .05 * t : .057 * t;
  const sleeve = blend(long ? [[cap([-s * .014, -.006, 0], E, .055 * t, .048 * t)], [cap(E, end, .05 * t, .04 * t), .02]] : [[cap([-s * .014, -.006, 0], end, .056 * t, r)], [spin(box(0, -.1, 0, .2, .1, .2, .001), end, 0, 0), .006, -1]]);
  g.add(solid(dye(sculpt((x, y, z) => sleeve(x, y, z) + (sin(y * 75 + x * 40) * .5 + sin(y * 41 - z * 60) * .5) * .0032 * step(-.03, -.13, y), [lo[0] - .02, end[1] - .08, lo[2] - .02], [hi[0] + .02, .09, hi[2]], .0068, c => c.copy(c1)), p, s * sx, SH), fabric(p)));
  if (bare) g.children[1].visible = false; g.position.set(s * sx, SH, -.012); return g;
}
const strut = (p, code, u) => { const g = legs(p); g.children.forEach(m => flex(m, code, u)); return g; };
const cloths = {};
function pattern(p) {   // kain bermotif: digambar di kanvas, ditempel memakai koordinat badan
  const key = p.pattern + p.shirt + p.shirt2; if (cloths[key] || typeof document === 'undefined') return cloths[key] || null;
  const c = document.createElement('canvas'), N = 512; c.width = c.height = N; const g = c.getContext('2d'), a = p.shirt, b = p.shirt2, dot = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }, tile = (x, y, f) => { for (const i of [-N, 0, N]) for (const j of [-N, 0, N]) { g.save(); g.translate(x + i, y + j); f(); g.restore(); } };
  g.fillStyle = a; g.fillRect(0, 0, N, N);
  if (p.pattern === 'kotak') { g.globalAlpha = .5; g.fillStyle = b; for (let i = 0; i < 4; i++) { g.fillRect(i * 128, 0, 62, N); g.fillRect(0, i * 128, N, 62); } g.globalAlpha = .7; g.fillStyle = '#efe2c8'; for (let i = 0; i < 4; i++) { g.fillRect(i * 128 + 92, 0, 6, N); g.fillRect(0, i * 128 + 92, N, 6); } }
  else if (p.pattern === 'garis') { g.fillStyle = b; for (let i = 0; i < 4; i++) g.fillRect(0, i * 128, N, 58); }
  else if (p.pattern === 'bunga') for (const [x, y, q, k] of [[110, 100, .2, 1], [360, 60, 1, .75], [250, 250, .6, 1.05], [450, 300, 1.4, .8], [70, 350, .9, .8], [330, 440, .1, 1]]) tile(x, y, () => { g.rotate(q); g.scale(k, k); g.fillStyle = b; for (let i = 0; i < 5; i++) { g.rotate(1.2566); g.beginPath(); g.ellipse(0, -27, 17, 25, 0, 0, 7); g.fill(); } g.fillStyle = '#d9652f'; dot(0, 0, 11); g.fillStyle = '#5d8a45'; g.beginPath(); g.ellipse(58, 14, 20, 8, .5, 0, 7); g.fill(); });
  else for (const [x, y] of [[0, 0], [256, 256]]) for (const [u, v, w] of [[128, 128, 0], [384, 128, 1]]) tile(x + u, y + v, () => { g.strokeStyle = b; g.fillStyle = b; g.lineWidth = 7; if (w) { g.rotate(.785); for (let i = 0; i < 4; i++) { g.rotate(1.5708); g.beginPath(); g.ellipse(0, -52, 21, 42, 0, 0, 7); g.stroke(); dot(0, -58, 9); } dot(0, 0, 13); } else { for (const q of [86, 58, 30]) { g.beginPath(); g.moveTo(0, -q); g.quadraticCurveTo(q, -q * .2, 0, q); g.quadraticCurveTo(-q, -q * .2, 0, -q); g.stroke(); } for (let i = 0; i < 8; i++) { const t = i * .785; dot(cos(t) * 104, sin(t) * 104, 6); } } });
  g.globalAlpha = .06; for (let i = 0; i < N; i += 4) { g.fillStyle = i % 8 ? '#000' : '#fff'; g.fillRect(i, 0, 2, N); g.fillRect(0, i, N, 2); }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return (cloths[key] = t);
}
const clothMat = {};
function fabric(p) { if (!p.pattern) return mat(p.shine || .82); const k = p.pattern + p.shirt + p.shirt2; return clothMat[k] || (clothMat[k] = new T.MeshStandardMaterial({ vertexColors: true, map: pattern(p), roughness: .84 })); }
function dye(geo, p, dx = 0, dy = 0) { const a = geo.attributes.position, uv = new Float32Array(a.count * 2), k = p.pattern === 'kotak' ? 3.1 : p.pattern === 'garis' ? 4.2 : 4.6; for (let i = 0; i < a.count; i++) { uv[i * 2] = (a.getX(i) + dx + a.getZ(i) * .3) * k; uv[i * 2 + 1] = (a.getY(i) + dy) * k; } geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); return geo; }
function skinTone(p, skin) { const s = col(skin); return c => c.copy(s); }
function torso(p) {
  const w = p.width || 1, b = p.belly || 0, u = p.bust || 0, c1 = col(p.pattern ? '#fff' : p.shirt), low = p.dress ? .42 : .8;
  const pts = p.dress ? [[.42, .235, .2, 0], [.7, .195, .165, 0], [.92, .165 * w, .13, -.005], [1.05, .135 * w, .108, 0], [1.2, .152 * w, .115, 0], [1.31, .15 * w, .098, -.008], [1.385, .068, .062, -.02]] : [[.8, .166 * w, .12 + b * .35, b * .2], [.93, .163 * w, .12 + b * .7, b * .5], [1.06, .156 * w, .112 + b * .6, b * .4], [1.2, .168 * w, .118 + b * .15, 0], [1.31, .165 * w, .1, -.008], [1.385, .072, .064, -.022]];
  const f = blend([[loft(pts)], [mirror(ell((p.shoulder || .175) - .035, SH + .004, -.012, .06, .05, .056)), .06], u && [mirror(ell(.066, 1.2, .078, .06 * u, .055 * u, .05 * u)), .045], [ell(0, 1.43, -.012, .064, .07, .068), .008, -1]].filter(Boolean));
  const g = (x, y, z) => f(x, y, z) + (sin(y * 34 + x * 20 + sin(x * 30) * 1.2) * .0026 + sin(x * 46 + y * 11) * .0018) * step(1.24, 1.02, y) + (p.dress ? sin(Math.atan2(x, z) * 13) * .011 * step(.98, .55, y) : 0);
  return solid(dye(sculpt(g, [-.29, low - .03, -.24], [.29, 1.42, .28], .0085, (c, x, y, z) => { c.copy(c1); if (p.placket && z > 0) { if (abs(x) < .0045) c.multiplyScalar(.62); } if (p.dead && p.dress) c.lerp(col('#4a3a28'), sat(.25 * sin(x * 24 + sin(y * 11) * 2) * sin(y * 15) + step(1, .45, y) * .5)); if (p.collarC && hypot(x, z + .02) < .092 && y > 1.355) c.set(p.collarC); }), p), fabric(p));
}
function collar(p) { const c1 = col(p.collarC || p.shirt); return solid(sculpt(blend([[(x, y, z) => { const r = hypot(x, (z + .018) * 1.02); return max(abs(r - (.068 + (1.41 - y) * .42)) - .0065, abs(y - 1.385 + z * .22) - .023); }], [cap([0, 1.36, .05], [0, 1.44, .12], .016), .006, -1]]), [-.12, 1.32, -.13], [.12, 1.44, .13], .0046, c => c.copy(c1).multiplyScalar(.94)), mat(.82)); }
function buttons(p) { const g = new T.Group(), m = new T.MeshStandardMaterial({ color: '#efe6d3', roughness: .35 }); for (let i = 0; i < 5; i++) { const b = new T.Mesh(new T.CylinderGeometry(.0062, .0062, .003, 16).rotateX(Math.PI / 2), m), y = 1.3 - i * .085, k = p.belly || 0; b.position.set(.001, y, i === 0 ? .102 : (y > 1.12 ? .118 : .113) + k * [0, .1, .45, .85, 1.1][i]); g.add(b); } return g; }
function legs(p) {
  const g = new T.Group(), a = col(p.pants || '#2d3444'); if (p.dress) a.set(p.skin);
  const k = (p.width || 1) * .92, top = p.dress ? .56 : .84, f = blend([[mirror(cap([.068 * k, top, 0], [.082 * k, .46, .008], .072 * k, .06 * k))], [mirror(cap([.082 * k, .46, .008], [.085 * k, p.shorts ? .44 : .07, -.01], .062 * k, .054 * k)), .02], !p.dress && [box(0, .87, 0, .12 * k, .04, .08, .04), .04]].filter(Boolean));
  g.add(solid(sculpt((x, y, z) => f(x, y, z) + sin(y * 60 + x * 18) * .0022, [-.2, -.0, -.14], [.2, .92, .14], .0105, c => c.copy(a)), mat(.85)));
  if (p.shorts) g.add(solid(sculpt(mirror(cap([.084, .44, .008], [.086, .06, -.005], .05, .034)), [-.16, .02, -.08], [.16, .5, .08], .009, c => c.set(p.skin)), mat(.6)));
  g.add(solid(sculpt(mirror(blend([[ell(.09, .03, .045, .045, .033, .11)], [box(.09, -.03, .04, .1, .035, .2, .001), .004, -1]])), [-.16, -.01, -.1], [.16, .08, .18], .008, c => c.set(p.shoe || '#3a2a20')), mat(.7))); return g;
}

/* ---------- Daftar pembeli ---------- */
export const CAST = {
  lila: { name: 'Mbak Lila', skin: '#d9a27e', hair: 'panjang', hairC: '#22130e', hairT: '#6b3d24', lip: '#b8443f', gloss: 1, makeup: 1, lash: .0017, brow: .0033, jaw: .9, nose: .88, shirt: '#e6b93f', shirt2: '#f6efe0', pattern: 'bunga', pants: '#33466b', width: .88, shoulder: .155, bust: .95, thick: .84, scale: .97, pose: [[.1, .25], [.35, 1.75]] },
  bagas: { name: 'Mas Bagas', skin: '#b97f59', hair: 'pendek', hairC: '#15100e', lip: '#96584a', brow: .0054, jaw: 1.08, shirt: '#a4342c', shirt2: '#26304a', pattern: 'kotak', placket: 1, collar: 1, pants: '#2a2f3b', width: 1.04, shoulder: .188, thick: 1.06, scale: 1.04 },
  ucup: { name: 'Ucup', skin: '#c08a62', hair: 'mangkok', hairC: '#1c120d', lip: '#a8604f', brow: .0036, jaw: .98, cheek: 1.25, nose: .85, lid: -.5, shirt: '#2f8f7f', shirt2: '#f1e4c2', pattern: 'garis', pants: '#8a5a34', shorts: 1, width: .9, shoulder: .15, thick: .85, scale: .74, headScale: 1.28 },
  ratna: { name: 'Bu Ratna', skin: '#cf9a74', hijab: 1, cloth: '#7d3f5c', lip: '#a5483f', lash: .0013, brow: .0036, cheek: 1.18, jaw: 1.04, shirt: '#8f4c69', shirt2: '#d9a9b4', pattern: 'batik', sleeve: 'panjang', dress: 1, width: 1.1, shoulder: .17, thick: 1.04, scale: .95 },
  darmo: { name: 'Pak Darmo', skin: '#a9714c', hair: 'cepak', hairC: '#6f6a64', hairT: '#b9b4ab', browC: '#5b554e', peci: 1, kumis: 1, glasses: 1, lip: '#8a5244', brow: .0058, jaw: 1.1, cheek: 1.12, nose: 1.2, lid: -.24, shirt: '#5b3a24', shirt2: '#d6a95c', pattern: 'batik', placket: 1, collar: 1, pants: '#1f1f23', width: 1.08, belly: .075, shoulder: .18, thick: 1.05, scale: .99 }
};

/* ---------- Wujud asli, hanya terlihat lewat kamera ---------- */
const PALE = { iris: '#d8d8d0', skin: '#a9b0a8', shadow: '#1c1210', lip: '#3d2a2b', makeup: 1, dead: 1 };
export const GHOST = {
  kunti: { ...PALE, name: 'Kuntilanak', hair: 'panjang', hairC: '#0b0909', hairT: '#1a1716', shirt: '#c9c6b6', sleeve: 'panjang', dress: 1, width: .84, shoulder: .15, thick: .74, jaw: .84, cheek: .7, neck: .8, gape: 1, scale: 1.02, wild: 1 },
  rata: { ...PALE, name: 'Muka Rata', skin: '#b79f8c', faceless: 1, hair: 'pendek', hairC: '#0d0b0a', shirt: '#3a3c40', sleeve: 'panjang', collar: 1, pants: '#16171a', thick: .9, scale: 1.1, neck: .9 },
  tuyul: { ...PALE, name: 'Tuyul', skin: '#9fb09a', cheek: 1.3, jaw: .95, nose: .72, ears: 1, grin: 1, bare: 1, shirt: '#9fb09a', pants: '#cfc9b4', width: .86, shoulder: .145, thick: .76, belly: .06, scale: .72, headScale: 1.42 },
  pocong: { ...PALE, name: 'Pocong', skin: '#7f7a6b', wrap: 1, cheek: .7, jaw: .9, shirt: '#cfc7ae', width: .95, scale: 1.02 },
  sundel: { ...PALE, name: 'Nenek Gayung', skin: '#98917f', hair: 'panjang', hairC: '#8d8a83', hairT: '#cfccc4', wrinkle: 1, gape: .55, cheek: .55, jaw: .84, nose: 1.25, shirt: '#3b4a3c', shirt2: '#87906b', pattern: 'batik', sleeve: 'panjang', dress: 1, width: .92, shoulder: .155, thick: .8, scale: .92, wild: 1 }
};
function shroud(p) {   // kain kafan dengan ikatan di atas kepala dan dada
  const f = blend([[loft([[.02, .13, .11], [.3, .15, .12], [.8, .19, .135], [1.15, .2, .135], [1.32, .175, .125], [1.42, .118, .12], [1.55, .135, .145], [1.68, .1, .11], [1.755, .035, .035], [1.83, .075, .06], [1.86, .05, .04]])], [(x, y, z) => max((hypot(x / .076, (y - 1.51) / .105) - 1) * .08, .045 - z), .018, -1]]);
  const tie = [1.755, 1.4, .98, .5, .12];
  return solid(sculpt((x, y, z) => { let q = f(x, y, z) + (sin(y * 52 + Math.atan2(x, z) * 3 + sin(y * 17) * 2) * .5 + sin(y * 97 - x * 30) * .22) * .006; for (const t of tie) q += .014 * Math.exp(-((y - t) ** 2) / .00025); return q; }, [-.25, -.02, -.2], [.25, 1.9, .2], .0088, (c, x, y, z) => { c.set(p.shirt); const m = .5 + .5 * sin(x * 21 + sin(y * 9) * 2) * sin(y * 13 + z * 8); c.lerp(col('#5d4b34'), m * m * .5 + step(.5, 0, y) * .45); for (const t of tie) if (abs(y - t) < .012) c.set('#6d5f45'); }), mat(.92));
}
function ghostFace(p, H) {   // rongga mata gelap dengan titik putih, mulut menganga atau menyeringai
  const black = new T.MeshStandardMaterial({ color: '#050303', roughness: .35 }), glow = new T.MeshBasicMaterial({ color: '#f4f1e2' }), eyes = [];
  for (const s of [-1, 1]) { const e = new T.Group(), b = new T.Mesh(new T.SphereGeometry(ER * 1.08, 24, 18), black), d = new T.Mesh(new T.SphereGeometry(.0042, 12, 10), glow); d.position.z = ER * 1.05; const ball = new T.Group(); ball.add(d); e.add(b, ball); e.position.set(EYE[0] * s, EYE[1], EYE[2]); H.add(e); eyes.push({ ball, up: { rotation: {}, userData: { open: 0 } } }); }
  if (p.grin) { const teeth = new T.MeshStandardMaterial({ color: '#d9cfa4', roughness: .4 }); for (let i = 0; i < 11; i++) { const t = -1 + i / 5; for (const u of [1, -1]) { const m = new T.Mesh(new T.ConeGeometry(.0046, .013, 7), teeth); m.position.set(t * .041, -.066 + t * t * .019 + u * .0055, .107 - t * t * .031); m.rotation.z = u > 0 ? Math.PI : 0; H.add(m); } } }
  return eyes;
}

export function build(p) {
  const skin = p.skin, s = col(skin), red = col('#b5473a'), lipC = col(p.lip || '#a85a4b'), H = new T.Group();
  const head = solid(sculpt(headShape(p), [-.135, -.21, -.145], [.135, .165, .15], .0042, (c, x, y, z) => {
    c.copy(s); const ax = abs(x), blush = Math.exp(-((ax - .05) ** 2 + (y + .024) ** 2) / .0007) * (z > .02 ? 1 : 0), nose = Math.exp(-(x * x + (y + .028) ** 2) / .0003) * (z > .1 ? 1 : 0), ear = step(.098, .108, ax);
    c.lerp(red, blush * (p.makeup ? .26 : .17) + nose * .2 + ear * .2); const so = Math.exp(-((ax - .037) ** 2 * 1.1 + (y - .013) ** 2 * 1.6) / .0006) * (z > .05 ? 1 : 0); c.lerp(col(p.shadow || '#8a4a35'), so * .3); if (p.dead) { const v = sin(x * 90 + sin(y * 60) * 3) * sin(y * 75 + sin(x * 50) * 2.5); c.lerp(col('#4c5a58'), step(.72, 1, abs(v)) * .4); if (!p.faceless) c.lerp(col('#120b0b'), sat(Math.exp(-((ax - .037) ** 2 + (y - .008) ** 2) / .00062) * 1.35) * (z > .04 ? .93 : 0)); if (p.gape) c.lerp(col('#0b0303'), step(1.35, .85, hypot(x / .021, (y + .079 + .012 * p.gape) / (.017 + .02 * p.gape))) * (z > .04 ? 1 : 0)); if (p.grin) c.lerp(col('#1a0606'), step(.02, .011, abs(y + .066 - x * x * 11.5)) * (z > .05 && ax < .05 ? 1 : 0)); if (p.wrinkle) c.multiplyScalar(.82 + .18 * sat(sin(y * 330 + ax * 160) * .8 + .7)); }
    if (y < -.115) c.multiplyScalar(mix(1, .86, step(-.115, -.15, y)));
  }), mat(.56)); H.add(head);
  const ey = p.dead ? { list: p.faceless ? [] : ghostFace(p, H) } : eyes(p, skin), mo = p.dead ? null : mouth(p); const mood = { value: 0 }, walk = { value: 0 }; if (!p.dead) { H.add(ey.root, mo.g, flex(brows(p), 'float b = abs(position.x); transformed.y += u > 0. ? u * .0035 : u * (.066 - b) * .24;', mood)); flex(mo.m, 'transformed.y += (u - .1) * position.x * position.x * 5.5;', mood); }
  if (p.hijab) H.add(hijab(p)); if (p.hair) H.add(hair(p)); if (p.peci) H.add(peci()); if (p.topi) H.add(topi(p)); if (p.kumis) H.add(moustache(p)); if (p.glasses) H.add(glasses());
  const hs = p.headScale || 1.08; H.scale.setScalar(hs); H.position.set(0, 1.385 + .125 * hs, .004);
  const arms = p.wrap ? [] : [arm(p, -1, skin), arm(p, 1, skin)], body = p.wrap ? G(shroud(p)) : G(torso(p), p.collar && collar(p), p.placket && buttons(p), strut(p, 'float a = u * sign(position.x) * smoothstep(.95, .55, position.y); transformed.z += sin(a) * (.95 - position.y); transformed.y += (1. - cos(a)) * .35;', walk)), root = G(body, ...arms, H); root.scale.setScalar(p.scale || 1);
  return { root, head: H, eyes: ey.list, mouth: mo, arms, p, moodU: mood, walkU: walk, mood: 0, walk: 0, wave: 0, tilt: 0 };
}
/* t = waktu, talk 0..1, look = [x, y] arah pandang */
export function animate(a, t, talk = 0, look = [0, 0]) {
  const b = (t * .37 + (a.seed || 0)) % 1, blink = b > .965 ? sin((b - .965) / .035 * Math.PI) : 0; for (const e of a.eyes) { e.up.rotation.x = mix(e.up.userData.open, .55, blink) + look[1] * -.25; e.ball.rotation.set(-look[1] * .35, look[0] * .5, 0); }
  if (a.mouth) { const o = talk * (.35 + .65 * abs(sin(t * 13) * sin(t * 7.3 + 1))); a.mouth.m.scale.set(1 - o * .1, 1 + o * 1.1, 1); a.mouth.hole.visible = a.mouth.teeth.visible = o > .08; a.mouth.hole.scale.y = .001 + o * .0085; a.mouth.teeth.position.y = .001 + o * .005; }
  const st = sin(t * 7.2) * a.walk; a.walkU.value = st * .5; a.moodU.value += (a.mood - a.moodU.value) * .1;
  a.head.rotation.set(sin(t * .9) * .025 - look[1] * .2 + talk * sin(t * 5.1) * .03, look[0] * .35 + sin(t * .53) * .05, sin(t * .7 + 1) * .03 + a.tilt + talk * sin(t * 2.3) * .03); a.root.children[0].scale.set(1, 1 + sin(t * 1.7) * .0025, 1 + sin(t * 1.7) * .008);
  a.arms.forEach((m, i) => { const lift = i ? talk * (.25 + .2 * sin(t * 3.1)) + a.wave * .5 : talk * .08 * sin(t * 2.7); m.rotation.x = sin(t * 1.1 + i * .6) * .02 - lift + st * (i ? .5 : -.5); m.rotation.z = (i ? 1 : -1) * (.03 + lift * .12); });
}
