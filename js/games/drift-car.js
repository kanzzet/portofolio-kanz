/* Mobil coupe JDM, dibentuk langsung dari kode (tanpa file model).
   Badan = potongan melintang yang disambung dari belakang (s = -2.15) ke depan (s = 2.15). */
import * as T from '../vendor/three.module.min.js';

const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function knots(list, x) {
  if (x <= list[0][0]) return list[0][1];
  for (let i = 1; i < list.length; i++) if (x <= list[i][0]) {
    const [a, va] = list[i - 1], [b, vb] = list[i];
    return lerp(va, vb, smooth(a, b, x) * .5 + (x - a) / (b - a) * .5);
  }
  return list[list.length - 1][1];
}

export function merge(parts) {
  const pos = [], nor = [], col = [], c = new T.Color(), v = new T.Vector3(), nm = new T.Matrix3();
  for (const { g, color = '#fff', at, rot, scale } of parts) {
    const m = new T.Matrix4().compose(new T.Vector3(...(at || [0, 0, 0])), new T.Quaternion().setFromEuler(new T.Euler(...(rot || [0, 0, 0]))), new T.Vector3(...(scale || [1, 1, 1])));
    nm.getNormalMatrix(m); c.set(color);
    const n = g.index ? g.toNonIndexed() : g, p = n.attributes.position, q = n.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(m); pos.push(v.x, v.y, v.z);
      v.fromBufferAttribute(q, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z);
      col.push(c.r, c.g, c.b);
    }
  }
  const out = new T.BufferGeometry();
  out.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  out.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  return out;
}
const box = (w, h, d) => new T.BoxGeometry(w, h, d);

/* ---------- Bentuk badan ---------- */
const AXLE = 1.28, ARCH = .4, WHEEL_Y = .32;
const DECK = [[-2.15, .84], [-2.02, .93], [-1.5, .95], [-.6, .91], [.85, .87], [1.5, .8], [1.95, .69], [2.15, .55]];
const deck = s => knots(DECK, s);
const arch = s => Math.min(Math.abs(s - AXLE), Math.abs(s + AXLE));
const halfW = s => .86 - .13 * smooth(1.45, 2.2, s) - .07 * smooth(-1.7, -2.2, s) - .025 * Math.exp(-(s * s) / .5);
const flare = s => .06 * Math.exp(-Math.pow(arch(s) / .53, 4));
function sill(s) {
  const a = arch(s);
  const base = .2 + .07 * smooth(1.9, 2.15, s) + .1 * smooth(-1.85, -2.15, s);
  return a < ARCH ? Math.max(base, WHEEL_Y + Math.sqrt(ARCH * ARCH - a * a)) : base;
}
function ring(s) {
  const b = sill(s), d = deck(s), w = halfW(s), f = flare(s), y = t => lerp(b, d, t);
  const half = [[w + f - .015, b], [w + f, y(.2)], [w + f * .95, y(.45)], [w + f * .6 - .012, y(.68)], [w + f * .3 - .03, y(.86)], [w - .075, d - .012], [w * .82, d + .008], [w * .45, d + .026], [0, d + .032]];
  return half.concat(half.slice(0, -1).reverse().map(([x, y]) => [-x, y]));
}

function grid(rows) {
  const pos = [], idx = [], n = rows[0].length;
  rows.forEach(r => r.forEach(p => pos.push(...p)));
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n - 1; j++) {
    const a = i * n + j;
    idx.push(a, a + 1, a + n, a + 1, a + n + 1, a + n);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

function stations() {
  const a = [];
  for (let i = 0; i <= 120; i++) a.push(-2.15 + 4.3 * i / 120);
  for (const c of [-AXLE, AXLE]) for (const d of [-.4001, -.3995, .3995, .4001]) a.push(c + d);
  return a.sort((x, y) => x - y);
}

function cap(s) {
  const r = ring(s), pos = [], cy = (sill(s) + deck(s)) / 2;
  for (let i = 0; i < r.length; i++) {
    const a = r[i], b = r[(i + 1) % r.length];
    pos.push(0, cy, -s - Math.sign(s) * .035, a[0], a[1], -s, b[0], b[1], -s);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  return g;
}

/* ---------- Kabin ---------- */
const ROOF = [[-1.7, .93], [-.85, 1.23], [-.3, 1.285], [.12, 1.25], [.98, .86]];
function cabin(s, u, off) {
  const a = Math.min(u, 1 - u), side = u < .5 ? 1 : -1;
  const base = deck(s) - .02, top = Math.max(base + .012, knots(ROOF, s));
  const wb = .775 - .06 * smooth(.4, .98, s) - .1 * smooth(-.8, -1.7, s), wt = wb - .2 * Math.min(1, (top - base) / .36);
  let x, y;
  if (a < .3) { const t = a / .3; x = lerp(wb, wt, t * t * .35 + t * .65); y = lerp(base, top - .045, t); }
  else { const t = (a - .3) / .2; x = wt * (1 - t); y = top - .045 * (1 - t) * (1 - t); }
  return [side * (x + off * (a < .3 ? 1 : .3)), y + off * (a < .3 ? .3 : 1), -s];
}
function patch(s0, s1, u0, u1, ns, nu, off) {
  const rows = [];
  for (let i = 0; i <= ns; i++) {
    const r = [], s = lerp(s0, s1, i / ns);
    for (let j = 0; j <= nu; j++) r.push(cabin(s, lerp(u0, u1, j / nu), off));
    rows.push(r);
  }
  return grid(rows);
}
function stripe(x0, x1, s0, s1) {   // garis di kap mesin dan bagasi
  const rows = [];
  for (let i = 0; i <= 24; i++) {
    const s = lerp(s0, s1, i / 24), w = halfW(s);
    rows.push([x0, (x0 + x1) / 2, x1].map(x => [x, deck(s) + .038 - .008 * Math.min(1, Math.abs(x) / (w * .45)), -s]));
  }
  return grid(rows);
}

function wheelGeometry() {
  const parts = [], r = [0, 0, Math.PI / 2], rimC = '#e9c46a';
  parts.push({ g: new T.CylinderGeometry(.32, .32, .235, 28), color: '#0b0c0d', rot: r });
  parts.push({ g: new T.CylinderGeometry(.245, .245, .24, 28), color: '#15181a', rot: r });
  for (const side of [-1, 1]) {
    parts.push({ g: new T.TorusGeometry(.238, .016, 6, 28), color: rimC, rot: [0, Math.PI / 2, 0], at: [side * .12, 0, 0] });
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2;
      parts.push({ g: box(.02, .2, .042), color: rimC, at: [side * .122, Math.cos(a) * .125, Math.sin(a) * .125], rot: [a, 0, 0] });
    }
    parts.push({ g: new T.CylinderGeometry(.05, .05, .02, 12), color: '#f7e3ad', rot: r, at: [side * .128, 0, 0] });
  }
  return merge(parts);
}

function label(text, w, h, color, bg, font) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
  g.fillStyle = color; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, w / 2, h / 2 + 2);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

export const PAINTS = {
  putih: { body: '#eef0ee', line: '#c62f18', name: 'Putih' },
  merah: { body: '#c4200f', line: '#f3efe2', name: 'Merah' },
  biru: { body: '#1746b8', line: '#f3efe2', name: 'Biru' },
  hitam: { body: '#16191c', line: '#e0b040', name: 'Hitam' }
};

export function buildCar() {
  const car = new T.Group(), hull = new T.Group();   // hull bisa miring sendiri di atas roda
  car.add(hull); hull.position.y = -.055;
  const paint = new T.MeshPhysicalMaterial({ color: '#fff', metalness: .25, roughness: .34, clearcoat: 1, clearcoatRoughness: .06, side: T.DoubleSide, envMapIntensity: 1.1 });
  const accent = new T.MeshStandardMaterial({ color: '#c62f18', metalness: .2, roughness: .35, side: T.DoubleSide });
  const glass = new T.MeshStandardMaterial({ color: '#07100f', metalness: .9, roughness: .06, side: T.DoubleSide, envMapIntensity: 1.5 });
  const trim = new T.MeshStandardMaterial({ vertexColors: true, metalness: .45, roughness: .45, side: T.DoubleSide });
  const add = (g, m, to = hull) => { const o = new T.Mesh(g, m); to.add(o); return o; };

  add(grid(stations().map(s => ring(s).map(([x, y]) => [x, y, -s]))), paint);
  add(cap(2.15), paint); add(cap(-2.15), paint);

  /* kaca penuh dulu, lalu atap dan pilar menimpa di atasnya */
  add(patch(.98, -1.7, 0, 1, 60, 24, 0), glass);
  add(patch(.1, -.72, .29, .71, 14, 12, .008), paint);
  for (const f of [u => u, u => 1 - u]) {
    add(patch(.98, -1.7, f(.268), f(.325), 50, 3, .009), paint);     // rel atap + pilar depan
    add(patch(-.42, -.5, f(0), f(.29), 2, 6, .007), paint);          // pilar tengah
    add(patch(-1.02, -1.7, f(0), f(.3), 14, 8, .008), paint);        // pilar belakang
  }
  for (const x of [-1, 1]) {
    const a = x < 0 ? -.3 : .1, b = x < 0 ? -.1 : .3;
    add(stripe(a, b, 1, 2.1), accent); add(stripe(a, b, -2.1, -1.72), accent);
    add(patch(.1, -.72, x < 0 ? .56 : .37, x < 0 ? .63 : .44, 10, 3, .014), accent);
  }

  const dark = '#0d1011', mid = '#23282a', steel = '#a9b1b3', parts = [];
  const put = (g, color, at, rot) => parts.push({ g, color, at, rot });
  put(box(1.12, .4, 3.9), '#060707', [0, .42, 0]);
  put(box(1.62, .3, 1.55), '#060707', [0, .42, 0]);
  /* depan */
  put(box(1.02, .16, .06), dark, [0, .37, -2.17]);
  put(box(1.56, .035, .26), dark, [0, .235, -2.1]);
  put(box(.94, .012, .02), steel, [0, .4, -2.205]); put(box(.94, .012, .02), steel, [0, .34, -2.205]);
  /* samping */
  for (const x of [-1, 1]) {
    put(box(.06, .09, 1.72), dark, [x * .86, .2, 0]);
    put(box(.17, .1, .08), mid, [x * .9, .98, -.68]);
    put(box(.1, .025, .04), mid, [x * .8, .95, -.68]);
    put(box(.012, .02, .15), steel, [x * .846, .74, .32]);
    put(box(.006, .4, .01), dark, [x * .848, .56, .5]);
    put(box(.006, .44, .01), dark, [x * .85, .56, -.72]);
  }
  /* belakang: panel lampu, diffuser, knalpot, sayap */
  put(box(1.42, .2, .06), dark, [0, .72, 2.17]);
  put(box(1.3, .14, .1), dark, [0, .33, 2.13]);
  for (let i = -3; i <= 3; i++) put(box(.02, .13, .2), mid, [i * .17, .29, 2.14]);
  for (const x of [.5, .66]) {
    put(new T.CylinderGeometry(.055, .055, .2, 16), steel, [x, .3, 2.2], [Math.PI / 2, 0, 0]);
    put(new T.CylinderGeometry(.042, .042, .202, 16), '#000000', [x, .3, 2.202], [Math.PI / 2, 0, 0]);
  }
  put(box(1.62, .025, .3), dark, [0, 1.25, 1.96], [-.12, 0, 0]);
  for (const x of [-1, 1]) {
    put(box(.02, .16, .34), dark, [x * .81, 1.22, 1.96]);
    put(box(.03, .32, .1), mid, [x * .5, 1.09, 1.93], [.15, 0, 0]);
  }
  add(merge(parts), trim);

  /* lampu */
  const white = new T.MeshBasicMaterial({ color: '#fdf6dc' });
  const tail = new T.MeshBasicMaterial({ color: '#ff2a14' });
  const amber = new T.MeshBasicMaterial({ color: '#ff9a1f' });
  for (const x of [-1, 1]) {
    add(merge([{ g: box(.4, .13, .16), color: dark, at: [x * .5, .55, -2.12], rot: [0, x * -.12, 0] }]), trim);
    add(merge([{ g: box(.15, .07, .03), at: [x * .59, .555, -2.2], rot: [0, x * -.12, 0] }, { g: box(.15, .07, .03), at: [x * .41, .555, -2.215], rot: [0, x * -.12, 0] }]), white);
    add(merge([{ g: box(.1, .04, .02), at: [x * .62, .36, -2.17] }]), amber);
    add(merge([.34, .56].flatMap(d => [
      { g: new T.TorusGeometry(.066, .017, 8, 24), at: [x * d, .72, 2.205] },
      { g: new T.CircleGeometry(.03, 16), at: [x * d, .72, 2.207] }
    ])), tail);
  }
  const plate = add(new T.PlaneGeometry(.36, .15), new T.MeshBasicMaterial({ map: label('KANZ 27', 256, 104, '#0d3b2a', '#f3f4ec', '800 54px "Plus Jakarta Sans", sans-serif') }));
  plate.position.set(0, .54, 2.2);
  const decal = new T.MeshStandardMaterial({ map: label('kanzz', 512, 160, '#ffffff', null, '400 120px "Dela Gothic One", sans-serif'), transparent: true, roughness: .4 });
  for (const x of [-1, 1]) {
    const d = add(new T.PlaneGeometry(.92, .29), decal);
    d.position.set(x * .858, .5, -.1); d.rotation.y = x * Math.PI / 2;
  }

  /* roda */
  const wg = wheelGeometry(), wm = new T.MeshStandardMaterial({ vertexColors: true, metalness: .55, roughness: .38 });
  const wheels = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => {
    const pivot = new T.Group(), w = new T.Mesh(wg, wm);
    pivot.position.set(x * .8, WHEEL_Y, z * AXLE); w.scale.setScalar(1.06); pivot.add(w); car.add(pivot);
    return { pivot, spin: w, front: z < 0 };
  });

  return {
    group: car, hull, wheels, tail,
    paint(key) {
      const p = PAINTS[key] || PAINTS.putih;
      paint.color.set(p.body); accent.color.set(p.line); decal.color.set(p.line);
    }
  };
}

/* Truk kecil penghalang */
export function truckGeometry() {
  const p = [], w = '#d8ddd6', d = '#101314';
  const put = (g, color, at, rot) => p.push({ g, color, at, rot });
  put(box(1.5, .95, 1.1), w, [0, 1.12, -1.05]); put(box(1.36, .42, 1.12), d, [0, 1.3, -1.06]);
  put(box(1.38, .5, 1), w, [0, 1.62, -1]);
  put(box(1.55, .5, 1.95), '#3f7d6b', [0, .92, .62]); put(box(1.38, .5, 1.8), d, [0, .95, .62]);
  put(box(1.3, .28, 3.1), d, [0, .5, 0]);
  for (const [x, y, z, c] of [[-.45, 1.2, .3, '#e8a33a'], [.1, 1.2, .4, '#d95f35'], [.4, 1.18, 1, '#e8a33a'], [-.3, 1.18, 1.05, '#7fae4a']]) put(new T.IcosahedronGeometry(.3, 1), c, [x, y, z]);
  for (const x of [-.62, .62]) for (const z of [-1.05, .9]) put(new T.CylinderGeometry(.29, .29, .2, 16), '#0a0b0c', [x, .29, z], [0, 0, Math.PI / 2]);
  return merge(p);
}

/* Pantulan di cat mobil: langit malam dengan beberapa lampu panjang */
export function nightEnv(renderer) {
  const sc = new T.Scene();
  sc.add(new T.Mesh(new T.SphereGeometry(20, 16, 12), new T.MeshBasicMaterial({ color: '#16333c', side: T.BackSide })));
  const lamp = (w, h, d, x, y, z, color, power) => {
    const m = new T.Mesh(box(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(power) }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); sc.add(m);
  };
  lamp(12, 1.6, .1, 0, 11, 3, '#dff4ff', 7);
  lamp(3, 5, .1, -13, 4, 4, '#9fd0ff', 4);
  lamp(3, 5, .1, 13, 4, 2, '#ffc27a', 5);
  lamp(8, 1, .1, 0, 4, 15, '#ffb070', 3);
  lamp(8, 1, .1, 0, 5, -15, '#a8d8ff', 3);
  lamp(40, .1, 40, 0, -6, 0, '#0a1210', 1);
  const gen = new T.PMREMGenerator(renderer), tex = gen.fromScene(sc, .03).texture;
  gen.dispose();
  return tex;
}
