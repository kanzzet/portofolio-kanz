/* Drift Touge: tampilan 3D, kontrol, dan suara. Aturan mainnya ada di drift-sim.js */
import * as T from '../vendor/three.module.min.js';
import { Sim, SEG, HALF, GATE } from './drift-sim.js';
import { buildCar, truckGeometry, merge, nightEnv, PAINTS } from './drift-car.js';
import { leaveStage, goFull } from './stage.js';

const $ = id => document.getElementById(id);
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* mode privat */ } };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const angle = f => 'conic-gradient(var(--sun) ' + f * 360 + 'deg, #ffffff30 0)';

const ROWS = 25, CHUNK = ROWS * SEG, CHUNKS = 5, FAR = 330;
let renderer, scene, camera, car, spot, env, chunks = [], gates = [], trucks = [], smoke, skid;
let sim = null, mode = 'menu', raf = 0, last = 0, acc = 0, count = 0, seed = 1, spinT = 0;
let ratio = 1.5, slow = 0, frames = 0, shake = 0, camX = 0, camLean = 0, fov = 60;
const input = { steer: 0, drift: false, nitro: false }, held = new Set();
const P = {}, Q = {}, V = new T.Vector3(), M = new T.Matrix4(), E = new T.Euler(), R = new T.Quaternion(), ONE = new T.Vector3(1, 1, 1);

/* ---------- Tekstur ---------- */
function canvas(w, h, paint) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  paint(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  return t;
}
const roadTex = () => {
  const t = canvas(512, 512, (g, w, h) => {
    g.fillStyle = '#4b5358'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { g.fillStyle = Math.random() < .5 ? '#3d454a55' : '#6a747855'; g.fillRect(Math.random() * w, Math.random() * h, 2, 3); }
    g.fillStyle = '#2f363a40'; for (const x of [95, 190, 300, 395]) g.fillRect(x, 0, 38, h);
    g.fillStyle = '#eef2ee'; g.fillRect(20, 0, 9, h); g.fillRect(w - 29, 0, 9, h);
    g.fillStyle = '#f0a428'; g.fillRect(w / 2 - 5, 0, 10, h * .55);
  });
  t.wrapT = T.RepeatWrapping; t.anisotropy = 8;
  return t;
};
const glowTex = () => canvas(64, 64, g => {
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, '#fff'); r.addColorStop(.3, '#ffffff88'); r.addColorStop(1, '#ffffff00');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
});
const arrowTex = () => canvas(128, 128, g => {
  g.fillStyle = '#d93a20'; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = '#fff'; g.lineWidth = 22; g.beginPath(); g.moveTo(42, 20); g.lineTo(88, 64); g.lineTo(42, 108); g.stroke();
});
const skyTex = () => {
  const t = canvas(2048, 1024, (g, w, h) => {
    const s = g.createLinearGradient(0, 0, 0, h * .56);
    s.addColorStop(0, '#081a2c'); s.addColorStop(.6, '#14404f'); s.addColorStop(1, '#3f8078');
    g.fillStyle = s; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 700; i++) { g.fillStyle = 'rgba(255,255,255,' + Math.random() * .9 + ')'; const r = Math.random() * 1.6 + .4; g.fillRect(Math.random() * w, Math.random() * h * .42, r, r); }
    // -z (arah jalan) ada di seperempat lebar gambar
    const mx = w * .29, my = h * .37;
    const m = g.createRadialGradient(mx, my, 12, mx, my, 190);
    m.addColorStop(0, '#f6efc480'); m.addColorStop(1, '#f6efc400');
    g.fillStyle = m; g.fillRect(mx - 190, my - 190, 380, 380);
    g.fillStyle = '#fbf4d0'; g.beginPath(); g.arc(mx, my, 23, 0, 7); g.fill();
    const ridge = (y, amp, c, f) => {
      g.fillStyle = c; g.beginPath(); g.moveTo(0, h);
      for (let x = 0; x <= w; x += 8) { const a = x / w * Math.PI * 2; g.lineTo(x, y - amp * (.5 + .5 * Math.sin(a * f + 1) * Math.cos(a * (f - 2)) + .22 * Math.sin(a * f * 4))); }
      g.lineTo(w, h); g.fill();
    };
    ridge(h * .5, 70, '#2c625f', 5); ridge(h * .525, 50, '#1b4a4a', 8);
    for (let i = 0; i < 260; i++) { g.fillStyle = Math.random() < .7 ? '#ffc873' : '#fff1cf'; g.fillRect(Math.random() * w, h * (.522 + Math.random() * .03), 2, 2); }
    g.fillStyle = '#12302f'; g.fillRect(0, h * .56, w, h);
  });
  t.mapping = T.EquirectangularReflectionMapping;
  return t;
};

/* ---------- Dunia ---------- */
const SIDE = [[-44, 25], [-29, 15], [-14, 4], [-7.6, .1], [-HALF, -.02], [HALF, -.02], [7.6, -.1], [13, -4], [28, -15], [44, -26]];
const mats = {};

function makeMaterials() {
  const glow = glowTex();
  mats.glow = glow;
  mats.road = new T.MeshStandardMaterial({ map: roadTex(), roughness: .72, metalness: .05, envMapIntensity: .35 });
  mats.land = new T.MeshLambertMaterial({ color: '#2b4f45', side: T.DoubleSide, flatShading: true });
  mats.rail = new T.MeshStandardMaterial({ color: '#c9d4d2', roughness: .4, metalness: .5, side: T.DoubleSide, emissive: '#3a4a4a' });
  mats.solid = new T.MeshLambertMaterial({ vertexColors: true });
  mats.arrow = new T.MeshBasicMaterial({ map: arrowTex(), side: T.DoubleSide });
  mats.pool = new T.MeshBasicMaterial({ map: glow, color: '#ff9f45', transparent: true, opacity: .42, blending: T.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  mats.lampGlow = new T.PointsMaterial({ map: glow, color: '#ffb765', size: 7, transparent: true, opacity: .8, blending: T.AdditiveBlending, depthWrite: false });
}

const treeGeo = () => merge([
  { g: new T.CylinderGeometry(.22, .34, 2.4, 6), color: '#4a3527', at: [0, 1, 0] },
  { g: new T.ConeGeometry(2.3, 4.4, 8), color: '#1e5540', at: [0, 3.8, 0] },
  { g: new T.ConeGeometry(1.8, 3.8, 8), color: '#2a6b4c', at: [0, 6, 0], rot: [0, .4, 0] },
  { g: new T.ConeGeometry(1.15, 3.2, 8), color: '#3b825a', at: [0, 8.2, 0], rot: [0, .8, 0] }
]);
const lampGeo = () => merge([
  { g: new T.CylinderGeometry(.07, .1, 6, 8), color: '#5d6a69', at: [0, 3, 0] },
  { g: new T.BoxGeometry(2.1, .08, .1), color: '#5d6a69', at: [-1, 6, 0] },
  { g: new T.BoxGeometry(.75, .12, .3), color: '#ffffff', at: [-1.9, 5.95, 0] }
]);

function emptyGeo(cols, uv) {
  const g = new T.BufferGeometry(), n = (ROWS + 1) * cols, idx = [];
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3));
  if (uv) g.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 2), 2));
  return { g, idx, cols };
}
function strips(cols, skip = -1, uv = false) {
  const { g, idx } = emptyGeo(cols, uv);
  for (let i = 0; i < ROWS; i++) for (let j = 0; j < cols - 1; j++) {
    if (j === skip) continue;
    const a = i * cols + j;
    idx.push(a, a + 1, a + cols, a + 1, a + cols + 1, a + cols);
  }
  g.setIndex(idx);
  return g;
}

function makeChunk(shared) {
  const c = { id: -1, road: new T.Mesh(strips(2, -1, true), mats.road), land: new T.Mesh(strips(SIDE.length, 4), mats.land), rail: new T.Mesh(strips(4, 1), mats.rail) };
  const inst = (g, m, n) => { const o = new T.InstancedMesh(g, m, n); o.frustumCulled = false; return o; };
  c.trees = inst(shared.tree, mats.solid, 30);
  c.lamps = inst(shared.lamp, mats.solid, 2);
  c.posts = inst(shared.post, mats.solid, ROWS * 2);
  c.pools = inst(shared.pool, mats.pool, 2);
  c.arrows = inst(shared.arrow, mats.arrow, 9);
  c.glows = new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(6), 3)), mats.lampGlow);
  for (const k of ['road', 'land', 'rail', 'trees', 'lamps', 'posts', 'pools', 'arrows', 'glows']) { c[k].frustumCulled = false; scene.add(c[k]); }
  return c;
}

function hash(n) { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); }
function place(mesh, i, x, y, z, ry, s = 1, sy = s) { M.compose(V.set(x, y, z), R.setFromEuler(E.set(0, ry, 0)), ONE.clone().set(s, sy, s)); mesh.setMatrixAt(i, M); }

function fillChunk(c, id) {
  c.id = id;
  const s0 = id * CHUNK, rp = c.road.geometry.attributes.position, ru = c.road.geometry.attributes.uv, lp = c.land.geometry.attributes.position, gp = c.rail.geometry.attributes.position;
  let arrows = 0;
  for (let i = 0; i <= ROWS; i++) {
    const s = s0 + i * SEG, p = sim.track.at(s, 0, P), cx = Math.cos(p.h), cz = Math.sin(p.h), put = (a, n, off, y) => a.setXYZ(n, p.x + cx * off, p.y + y, p.z + cz * off);
    put(rp, i * 2, -HALF, 0); put(rp, i * 2 + 1, HALF, 0);
    ru.setXY(i * 2, 0, s / 12); ru.setXY(i * 2 + 1, 1, s / 12);
    SIDE.forEach(([off, y], j) => {
      const n = Math.abs(off) > 10 ? hash(id * ROWS + i + j * 31.7) : 0;
      put(lp, i * SIDE.length + j, off, y + (n - .3) * 4.5);
    });
    put(gp, i * 4, -HALF - .25, .8); put(gp, i * 4 + 1, -HALF - .25, .42); put(gp, i * 4 + 2, HALF + .25, .42); put(gp, i * 4 + 3, HALF + .25, .8);
    if (i < ROWS) {
      for (const d of [0, 1]) { const o = (d ? 1 : -1) * (HALF + .32); place(c.posts, i * 2 + d, p.x + cx * o, p.y, p.z + cz * o, -p.h); }
      if (i % 3 === 0 && Math.abs(p.k) > 1 / 95 && arrows < 9) {   // papan panah di sisi luar tikungan
        const o = -Math.sign(p.k) * (HALF + .9);
        M.compose(V.set(p.x + cx * o, p.y + 1.55, p.z + cz * o), R.setFromEuler(E.set(0, -p.h + Math.sign(p.k) * .35, 0)), ONE.clone().set(Math.sign(p.k), 1, 1));
        c.arrows.setMatrixAt(arrows++, M);
      }
    }
  }
  c.arrows.count = arrows;
  for (let i = 0; i < 30; i++) {
    const a = hash(id * 91 + i), left = i % 2, off = left ? -(12 + a * 26) : 11 + a * 27, p = sim.track.at(s0 + (i + hash(i + id * 7)) / 30 * CHUNK, off, P);
    const y = left ? (off + 7.6) * -.62 : (off - 7.6) * -.7, k = .75 + hash(i * 3.3 + id) * .7;
    place(c.trees, i, p.x, p.y + y - .6, p.z, a * 6, k, k * (1 + a * .25));
  }
  for (let i = 0; i < 2; i++) {
    const p = sim.track.at(s0 + 25 + i * 50, 0, P), side = (id + i) % 2 ? 1 : -1, cx = Math.cos(p.h), cz = Math.sin(p.h), o = side * (HALF + .75), q = side * (HALF - 1.2);
    place(c.lamps, i, p.x + cx * o, p.y, p.z + cz * o, -p.h + (side < 0 ? Math.PI : 0));
    c.glows.geometry.attributes.position.setXYZ(i, p.x + cx * q, p.y + 5.8, p.z + cz * q);
    M.compose(V.set(p.x + cx * q * .7, p.y + .05, p.z + cz * q * .7), R.setFromEuler(E.set(-p.slope, -p.h, 0, 'YXZ')), ONE.clone().set(1, 1, 1));
    c.pools.setMatrixAt(i, M);
  }
  for (const g of [c.road.geometry, c.land.geometry, c.rail.geometry]) { g.attributes.position.needsUpdate = true; g.computeVertexNormals(); }
  ru.needsUpdate = true; c.glows.geometry.attributes.position.needsUpdate = true;
  for (const m of [c.trees, c.lamps, c.posts, c.pools, c.arrows]) m.instanceMatrix.needsUpdate = true;
}

function gateGroup() {
  const g = new T.Group(), red = '#e0442a', dark = '#1b2422', p = [];
  for (const x of [-7.1, 7.1]) { p.push({ g: new T.CylinderGeometry(.34, .42, 7.4, 14), color: red, at: [x, 3.7, 0] }); p.push({ g: new T.CylinderGeometry(.5, .54, .8, 14), color: dark, at: [x, .4, 0] }); }
  p.push({ g: new T.BoxGeometry(15.6, .5, .5), color: red, at: [0, 5.9, 0] }, { g: new T.BoxGeometry(.6, 1.1, .4), color: red, at: [0, 6.6, 0] });
  for (let i = -8; i <= 8; i++) {
    const t = i / 8, y = 7.35 + t * t * .55, tilt = t * .14;
    p.push({ g: new T.BoxGeometry(1.1, .5, .7), color: red, at: [i * 1.03, y, 0], rot: [0, 0, tilt] }, { g: new T.BoxGeometry(1.14, .28, .95), color: dark, at: [i * 1.04, y + .38, 0], rot: [0, 0, tilt] });
  }
  const m = new T.Mesh(merge(p), new T.MeshLambertMaterial({ vertexColors: true, emissive: '#5a1408' }));
  m.frustumCulled = false; g.add(m);
  return g;
}

function makeSmoke() {
  const n = 110, g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute('life', new T.BufferAttribute(new Float32Array(n * 2), 2));   // ukuran, bening
  const m = new T.ShaderMaterial({
    uniforms: { map: { value: mats.glow }, k: { value: 400 }, tint: { value: new T.Color('#dfe9e8') } }, transparent: true, depthWrite: false,
    vertexShader: 'attribute vec2 life; uniform float k; varying float a; void main(){ a = life.y; vec4 p = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p; gl_PointSize = min(260., life.x * k / max(.5, -p.z)); }',
    fragmentShader: 'uniform sampler2D map; uniform vec3 tint; varying float a; void main(){ gl_FragColor = vec4(tint, texture2D(map, gl_PointCoord).a * a); }'
  });
  const pts = new T.Points(g, m); pts.frustumCulled = false; scene.add(pts);
  return { pts, m, next: 0, list: Array.from({ length: n }, () => ({ t: 9, x: 0, y: 0, z: 0, vx: 0, vz: 0, r: 1 })) };
}
function puff(x, y, z, vx, vz) {
  const p = smoke.list[smoke.next++ % smoke.list.length];
  Object.assign(p, { t: 0, x, y, z, vx: vx + (Math.random() - .5) * 2, vz: vz + (Math.random() - .5) * 2, r: .8 + Math.random() * .6 });
}
function moveSmoke(dt) {
  const a = smoke.pts.geometry.attributes;
  smoke.list.forEach((p, i) => {
    p.t += dt * 1.1; p.x += p.vx * dt; p.z += p.vz * dt; p.y += dt * .9;
    a.position.setXYZ(i, p.x, p.y, p.z);
    a.life.setXY(i, p.r + p.t * 3.2, p.t < 1 ? (1 - p.t) * .34 : 0);
  });
  a.position.needsUpdate = a.life.needsUpdate = true;
}

function makeSkid() {
  const n = 360, g = new T.BufferGeometry(), idx = [];
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 12), 3));
  for (let i = 0; i < n; i++) { const a = i * 4; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  g.setIndex(idx);
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: '#0a0d0e', transparent: true, opacity: .55, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3 }));
  m.frustumCulled = false; scene.add(m);
  return { m, n, next: 0, prev: [null, null] };
}
function mark(w, on, x, y, z, h) {
  if (!on) { skid.prev[w] = null; return; }
  const cx = Math.cos(h) * .12, cz = Math.sin(h) * .12, now = [x - cx, y, z - cz, x + cx, y, z + cz], old = skid.prev[w];
  if (old && Math.hypot(old[0] - now[0], old[2] - now[2]) < .5) return;
  skid.prev[w] = now;
  if (!old) return;
  const a = skid.m.geometry.attributes.position;
  a.array.set([...old, ...now], (skid.next++ % skid.n) * 12);
  a.needsUpdate = true;
}

function build() {
  renderer = new T.WebGLRenderer({ canvas: $('drift-canvas'), antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.25;
  ratio = Math.min(window.devicePixelRatio || 1, 2);
  scene = new T.Scene();
  scene.background = skyTex(); scene.fog = new T.Fog('#2a5f5f', 70, FAR);
  env = nightEnv(renderer); scene.environment = env; scene.environmentIntensity = .9;
  camera = new T.PerspectiveCamera(60, 2, .3, 900);
  scene.add(new T.HemisphereLight('#a9d8e6', '#1d3b34', 1.7));
  const moon = new T.DirectionalLight('#cfe6ff', 1.3); moon.position.set(8, 14, 6); scene.add(moon);

  makeMaterials();
  const flat = new T.PlaneGeometry(11, 15); flat.rotateX(-Math.PI / 2);
  const shared = { tree: treeGeo(), lamp: lampGeo(), pool: flat, arrow: new T.PlaneGeometry(1.15, 1.15), post: merge([{ g: new T.BoxGeometry(.12, .9, .12), color: '#7d8a89', at: [0, .4, 0] }, { g: new T.BoxGeometry(.13, .1, .13), color: '#ffb52e', at: [0, .9, 0] }]) };
  for (let i = 0; i < CHUNKS; i++) chunks.push(makeChunk(shared));
  gates = [gateGroup(), gateGroup()]; gates.forEach(g => scene.add(g));

  car = buildCar(); scene.add(car.group);
  spot = new T.SpotLight('#fff0cf', 900, 95, .5, .7, 1.35);
  spot.position.set(0, 1.1, -1.6); spot.target.position.set(0, -1.2, -26); car.group.add(spot, spot.target);
  const glow = (color, w, h, x, y, z, op) => {
    const s = new T.Sprite(new T.SpriteMaterial({ map: mats.glow, color, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false }));
    s.scale.set(w, h, 1); s.position.set(x, y, z); car.hull.add(s); return s;
  };
  car.tailGlow = [glow('#ff2a14', 1.3, .9, -.45, .72, 2.35, .5), glow('#ff2a14', 1.3, .9, .45, .72, 2.35, .5)];
  car.flames = [glow('#5ab8ff', .9, .9, .5, .3, 2.6, 0), glow('#5ab8ff', .9, .9, .66, .3, 2.6, 0)];
  glow('#fff0cf', 1.1, .7, -.5, .56, -2.4, .6); glow('#fff0cf', 1.1, .7, .5, .56, -2.4, .6);
  const shade = new T.Mesh(new T.PlaneGeometry(2.7, 5.3).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: mats.glow, color: '#000', transparent: true, opacity: .75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
  shade.position.y = .03; car.group.add(shade);
  car.paint(read('drift-paint', 'putih'));

  const tg = truckGeometry();
  for (let i = 0; i < 4; i++) {
    const t = new T.Group(); t.add(new T.Mesh(tg, mats.solid));
    for (const x of [-.6, .6]) {
      const s = new T.Sprite(new T.SpriteMaterial({ map: mats.glow, color: '#ff3a1c', blending: T.AdditiveBlending, depthWrite: false, transparent: true }));
      s.scale.set(.9, .9, 1); s.position.set(x, .7, 1.7); t.add(s);
    }
    t.visible = false; scene.add(t); trucks.push(t);
  }
  smoke = makeSmoke(); skid = makeSkid();
}

function reset() {
  seed = Math.floor(Math.random() * 1e9);
  sim = new Sim(seed); sim.track.ensure(200);
  chunks.forEach(c => { c.id = -1; });
  smoke.list.forEach(p => { p.t = 9; });
  skid.m.geometry.attributes.position.array.fill(0); skid.m.geometry.attributes.position.needsUpdate = true; skid.prev = [null, null];
  camX = sim.x; camLean = 0; acc = 0; shake = 0; fov = 60;
}

/* ---------- Gambar tiap frame ---------- */
function world(dt) {
  const base = Math.max(0, Math.floor((sim.s - 25) / CHUNK));
  let filled = 0;
  for (let id = base; id < base + CHUNKS; id++) {
    if (chunks.some(c => c.id === id)) continue;
    const c = chunks.find(c => c.id < base || c.id >= base + CHUNKS);
    if (c && (filled++ < 1 || mode !== 'play')) fillChunk(c, id);
  }
  gates.forEach((g, i) => {
    const n = sim.gates + 1 + i - (sim.s - sim.gates * GATE < 60 && sim.gates ? 1 : 0), p = sim.track.at(n * GATE, 0, P);
    g.visible = n * GATE - sim.s < FAR + 40; g.position.set(p.x, p.y, p.z); g.rotation.y = -p.h;
  });
  trucks.forEach((t, i) => {
    const c = sim.cars[i]; t.visible = !!c;
    if (!c) return;
    const p = sim.track.at(c.s, c.x, P);
    t.position.set(p.x, p.y, p.z); t.rotation.set(-Math.atan(p.slope), -p.h - (c.push || 0) * .1, 0, 'YXZ');
  });

  const p = sim.track.at(sim.s, sim.x, Q), yaw = p.h + sim.phi + sim.beta, g = car.group;
  g.position.set(p.x, p.y, p.z);
  g.rotation.set(-Math.atan(p.slope) * Math.cos(sim.phi + sim.beta), -yaw, 0, 'YXZ');
  car.hull.rotation.z += (sim.beta * .13 + sim.st * .03 - car.hull.rotation.z) * Math.min(1, dt * 8);
  car.hull.rotation.x += ((sim.boosting ? .03 : 0) - car.hull.rotation.x) * Math.min(1, dt * 6);
  car.wheels.forEach(w => { w.spin.rotation.x -= sim.v / .34 * dt; if (w.front) w.pivot.rotation.y = clamp(-sim.st * .3 + sim.beta * .85, -.65, .65); });
  car.tailGlow.forEach(s => { s.material.opacity = sim.dir ? .62 : .4; });
  car.flames.forEach(s => { const k = .7 + Math.random() * .8; s.material.opacity = sim.boosting ? 1 : 0; s.scale.set(k, k, 1); });

  const sliding = Math.abs(sim.beta) > .24 && sim.v > 12 && mode !== 'menu', c = Math.cos(yaw), n = Math.sin(yaw);
  [-1, 1].forEach((side, i) => {
    const x = p.x + c * side * .8 - n * 1.28, z = p.z + n * side * .8 + c * 1.28, y = p.y + p.slope * -1.28 * Math.cos(sim.phi + sim.beta);
    mark(i, sliding, x, y + .04, z, yaw);
    if (sliding && Math.random() < dt * 32) puff(x, y + .3, z, Math.sin(p.h) * sim.v * .28, -Math.cos(p.h) * sim.v * .28);
  });
  moveSmoke(dt);
}

function view(dt) {
  if (mode === 'menu') {
    const p = sim.track.at(sim.s, sim.x, P), a = p.h + 2.45 + Math.sin(spinT * .35) * .75, r = 5.6;
    // mobil digeser ke kanan layar supaya menu di kiri tidak menutupinya
    const cx = p.x + Math.sin(a) * r, cz = p.z - Math.cos(a) * r, fx = p.x - cx, fz = p.z - cz, l = Math.hypot(fx, fz);
    camera.position.set(cx, p.y + 1.45, cz);
    camera.lookAt(p.x + fz / l * 1.35, p.y + .62, p.z - fx / l * 1.35);
    if (camera.fov !== 46) { camera.fov = 46; camera.updateProjectionMatrix(); }
    return;
  }
  const f = Math.min(1, dt * 7);
  camX += (sim.x * .82 - camX) * f;
  camLean += (sim.phi * .45 + sim.beta * .16 - camLean) * Math.min(1, dt * 4);
  const want = 58 + sim.v * .32 + (sim.boosting ? 12 : 0);
  fov += (want - fov) * Math.min(1, dt * 4);
  camera.fov = fov; camera.updateProjectionMatrix();
  shake = Math.max(0, shake - dt * 1.8);
  const j = shake * .35 + (sim.boosting ? .025 : 0), o = () => (Math.random() - .5) * j;
  const p = sim.track.at(sim.s, camX, P), h = p.h + camLean, d = 6.1;
  camera.position.set(p.x - Math.sin(h) * d + o(), p.y + 2.35 + p.slope * d + o(), p.z + Math.cos(h) * d + o());
  const q = sim.track.at(sim.s + 13, camX * .55, Q);
  camera.lookAt(q.x, q.y + 1.15, q.z);
  camera.rotateZ(-sim.beta * .045);
}

const show = (id, on) => { $(id).hidden = !on; };
const num = n => Math.round(n).toLocaleString('id-ID');
let hudText = {};
const text = (id, v) => { if (hudText[id] !== v) { hudText[id] = v; $(id).textContent = v; } };

function hud() {
  text('drift-time', Math.ceil(sim.time) + '');
  $('drift-time').classList.toggle('low', sim.time < 6 && mode === 'play');
  text('drift-score', num(sim.score));
  text('drift-speed', Math.round(sim.v * 3.6) + '');
  const on = sim.chain >= 120;
  $('drift-chain').classList.toggle('on', on);
  if (on) { text('drift-points', num(sim.chain)); text('drift-mult', '×' + sim.mult + (sim.close ? '  mepet pagar ×2' : '')); }
  const n = sim.nitro.toFixed(2);
  if (hudText.nitro !== n) { hudText.nitro = n; $('drift-nitro').style.background = angle(sim.nitro); }
  $('drift-lines').style.opacity = sim.boosting ? 1 : 0;
}

let popTimer = 0;
function pop(msg, kind = '') {
  const el = $('drift-pop');
  el.textContent = msg; el.className = kind; void el.offsetWidth; el.classList.add('go');
  clearTimeout(popTimer); popTimer = setTimeout(() => { el.className = ''; }, 1300);
}
const buzz = p => { if (navigator.vibrate) navigator.vibrate(p); };

function react(e) {
  if (e.type === 'hit') { shake = .5 + e.value; sound.hit(); buzz(60); }
  else if (e.type === 'lost') pop('Kombo putus!', 'bad');
  else if (e.type === 'bank') { pop('+' + num(e.value) + (e.value > 5000 ? ' Gila!' : e.value > 1800 ? ' Mantap!' : '')); sound.note(660, 880); }
  else if (e.type === 'mult') { sound.note(440 + e.value * 90, 520 + e.value * 110); buzz(15); }
  else if (e.type === 'gate') { pop('+' + e.value + ' detik', 'good'); sound.note(523, 784, 1047); }
  else if (e.type === 'near') { pop('Nyaris! +' + e.value); sound.note(900, 1200); }
  else if (e.type === 'over') finish();
}

function frame(now) {
  raf = requestAnimationFrame(frame);
  const real = (now - last) / 1000, dt = Math.min(real, .06);
  last = now;
  if (mode === 'pause') return;
  tick(dt);
  renderer.render(scene, camera);

  /* turunkan resolusi kalau HP kewalahan */
  if (mode === 'play' && real < .2) {
    frames++; slow += real;
    if (frames === 50) { if (slow / frames > 1 / 42 && ratio > .7) { ratio = Math.max(.7, ratio * .8); size(); } frames = slow = 0; }
  }
}

function tick(dt) {
  spinT += dt;

  if (mode === 'count') {
    const before = Math.ceil(count); count -= dt;
    if (count <= 0) { mode = 'play'; pop('Gas!', 'good'); text('drift-count', ''); sound.note(880, 1175); }
    else if (Math.ceil(count) !== before || !hudText['drift-count']) { text('drift-count', Math.ceil(count) + ''); sound.note(440); }
  } else if (mode === 'play' || mode === 'over') {
    readInput();
    acc += dt;
    while (acc >= 1 / 120) {
      sim.step(input, 1 / 120); acc -= 1 / 120;
      const list = sim.events; sim.events = [];
      list.forEach(react);
    }
  }
  world(dt); view(dt); hud();
  sound.engine(mode === 'menu' ? 0 : sim.v, sim.boosting, Math.abs(sim.beta) > .24 && sim.v > 12 && mode !== 'menu');
}

let W = 800, H = 380;
function size(w = W, h = H) {
  W = w; H = h;
  if (!renderer) return;
  renderer.setPixelRatio(ratio); renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  smoke.m.uniforms.k.value = h * ratio * .9;
}

/* ---------- Suara ---------- */
const sound = (() => {
  let ac, out, o1, o2, eg, ef, sg, on = read('drift-sound', true) !== false;
  function init() {
    if (ac) { ac.resume(); return; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      out = ac.createGain(); out.gain.value = on ? .5 : 0; out.connect(ac.destination);
      ef = ac.createBiquadFilter(); ef.type = 'lowpass'; ef.frequency.value = 500;
      eg = ac.createGain(); eg.gain.value = 0; ef.connect(eg).connect(out);
      o1 = ac.createOscillator(); o1.type = 'sawtooth'; o2 = ac.createOscillator(); o2.type = 'square';
      const g2 = ac.createGain(); g2.gain.value = .4; o1.connect(ef); o2.connect(g2).connect(ef); o1.start(); o2.start();
      const buf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const n = ac.createBufferSource(); n.buffer = buf; n.loop = true;
      const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1150; bp.Q.value = 5;
      sg = ac.createGain(); sg.gain.value = 0; n.connect(bp).connect(sg).connect(out); n.start();
    } catch { ac = null; }
  }
  const set = (p, v, t = .06) => p.setTargetAtTime(v, ac.currentTime, t);
  function blip(f, at, len, type, vol) {
    if (!ac) return;
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (type === 'sawtooth') o.frequency.exponentialRampToValueAtTime(40, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
    o.connect(g).connect(out); o.start(t); o.stop(t + len);
  }
  return {
    init, get on() { return on; },
    toggle() { on = !on; write('drift-sound', on); init(); if (ac) set(out.gain, on ? .5 : 0); },
    engine(v, boost, slide) {
      if (!ac) return;
      const gear = Math.min(5, Math.floor(v / 9.5)), rev = clamp((v - gear * 9.5) / 11, 0, 1), f = 55 + rev * 70 + gear * 9 + (boost ? 22 : 0);
      set(o1.frequency, f); set(o2.frequency, f * .5); set(ef.frequency, 380 + rev * 900 + (boost ? 900 : 0));
      set(eg.gain, v > 0 || mode === 'count' ? .13 : 0); set(sg.gain, slide ? .5 : 0, .08);
    },
    note(...f) { f.forEach((x, i) => blip(x, i * .08, .2, 'triangle', .3)); },
    hit() { blip(190, 0, .3, 'sawtooth', .5); },
    quiet() { if (ac) { set(eg.gain, 0, .02); set(sg.gain, 0, .02); ac.suspend(); } }
  };
})();

/* ---------- Kontrol ---------- */
const KEYS = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ' ': 'drift', Shift: 'nitro' };
function readInput() {
  input.steer = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0);
  input.drift = held.has('drift'); input.nitro = held.has('nitro');
}
function release() { held.clear(); document.querySelectorAll('#box-drift [data-key]').forEach(b => b.classList.remove('down')); }

function bind() {
  document.querySelectorAll('#box-drift [data-key]').forEach(b => {
    const k = b.dataset.key;
    b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); held.add(k); b.classList.add('down'); });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, () => { held.delete(k); b.classList.remove('down'); });
  });
  window.addEventListener('keydown', e => {
    if ($('stage').hidden || $('box-drift').hidden) return;
    const k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (k && (mode === 'play' || mode === 'count')) { e.preventDefault(); held.add(k); }
    else if (e.key === 'p' || e.key === 'Escape') pause();
  });
  window.addEventListener('keyup', e => held.delete(KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]));
  document.addEventListener('visibilitychange', () => { if ($('box-drift').hidden) return; if (document.hidden) { pause(); sound.quiet(); } else if (!$('stage').hidden && mode !== 'pause') sound.init(); });

  $('drift-start').onclick = play; $('drift-again').onclick = play;
  $('drift-pause').onclick = pause;
  $('drift-resume').onclick = () => { goFull(); sound.init(); show('drift-paused', false); mode = resumeTo; last = performance.now(); };
  $('drift-garage').onclick = menu;
  document.querySelectorAll('#box-drift [data-exit]').forEach(b => { b.onclick = leaveStage; });
  $('drift-mute').onclick = () => { sound.toggle(); $('drift-mute').setAttribute('aria-pressed', sound.on); };
  $('drift-mute').setAttribute('aria-pressed', sound.on);
  $('drift-paints').replaceChildren(...Object.entries(PAINTS).map(([k, p]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.style.setProperty('--c', p.body); b.style.setProperty('--l', p.line); b.setAttribute('aria-label', 'Warna ' + p.name);
    b.setAttribute('aria-pressed', k === read('drift-paint', 'putih'));
    b.onclick = () => {
      car.paint(k); write('drift-paint', k);
      [...$('drift-paints').children].forEach(x => x.setAttribute('aria-pressed', x === b));
    };
    return b;
  }));
}

/* ---------- Alur ---------- */
let resumeTo = 'play';
function screens(name) {
  show('drift-menu', name === 'menu'); show('drift-end', name === 'end'); show('drift-paused', name === 'pause');
  show('drift-hud', name === 'hud' || name === 'pause');
}
function menu() { reset(); mode = 'menu'; text('drift-count', ''); $('drift-record').textContent = num(read('drift-best', 0)); screens('menu'); release(); }
function play() { sound.init(); reset(); release(); hudText = {}; count = 3; mode = 'count'; $('drift-pop').className = ''; screens('hud'); }
function pause() {
  if (mode !== 'play' && mode !== 'count') return;
  resumeTo = mode; mode = 'pause'; release(); sound.quiet(); screens('pause');
}
function finish() {
  mode = 'over'; release(); sound.note(523, 392, 294);
  const old = read('drift-best', 0), score = Math.round(sim.score);
  if (score > old) write('drift-best', score);
  setTimeout(() => {
    if (mode !== 'over') return;
    $('drift-title').textContent = score > old ? 'Rekor baru!' : 'Waktu habis';
    $('drift-final').textContent = num(score);
    $('drift-stats').textContent = `Drift terbaik ${num(sim.best)}, jarak ${(sim.s / 1000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} km, tertinggi ${Math.round(sim.top * 3.6)} km/jam`;
    screens('end');
  }, 1300);
}

function loop() { cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(frame); }

export function open() {
  if (!renderer) { build(); bind(); }
  menu(); size(); loop();
}
export const handlers = {
  layout: size,
  leaveFull: () => pause(),
  close() { cancelAnimationFrame(raf); mode = 'menu'; release(); sound.quiet(); window.dispatchEvent(new Event('gamescore')); }
};
/* untuk tes */
export const debug = { get sim() { return sim; }, get mode() { return mode; }, get info() { return renderer.info.render; }, set hold(k) { release(); k.forEach(x => held.add(x)); }, get ratio() { return ratio; }, tick, freeze() { cancelAnimationFrame(raf); }, draw() { renderer.render(scene, camera); renderer.getContext().finish(); } };
