/* Kurir Paket Kampung: dunia 3D, kamera, peta, garasi, suara. Aturan main ada di kurir-sim.js. */
import * as T from '../vendor/three.module.min.js';
import { makeMap, HALF, SAND, SEA, KIND } from './kurir-map.js?v=1';
import { Kurir, MOTORS, RULE } from './kurir-sim.js?v=1';
import { bake, buildBike, crowdShapes } from './kurir-model.js?v=1';
import { buildCat } from './oren-cat.js?v=2';

const $ = id => document.getElementById(id);
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* mode privat */ } };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rp = n => 'Rp' + Math.round(n).toLocaleString('id-ID');
const JACKETS = ['#d6401f', '#2f8f5b', '#2f6fd0', '#ffd23f', '#7a4fc0', '#2a2d33'];
const CHUNK = 65, FAR = 195;

let renderer, scene, camera, map, sim, bike, bikes = {}, sky, clouds, chunks = [], crowd = {}, arrows, pins = [], customer, cats = [], bits, lamps, base;
let mode = 'menu', W = 0, H = 0, ratio = 1, raf = 0, last = 0, acc = 0, time = 0, frames = 0, slow = 0, shake = 0, view = 0, resumeTo = 'play', spin = 0;
const cam = { x: 0, y: 3, z: 0, h: 0, d: 5.4, lx: 0, lz: 0 }, held = new Set(), dummy = new T.Object3D(), color = new T.Color();

/* ---------- Dunia ---------- */
const WALLS = ['#f4e3c1', '#cfe8d8', '#f6c9b0', '#bcdcec', '#f7ecd2', '#e6cfe6', '#f3d27a', '#dfe9c2'].map(c => new T.Color(c));
const ROOFS = ['#b5482f', '#a23c2c', '#c4623a', '#8c4a35', '#5d7382', '#b5482f'].map(c => new T.Color(c));
const BRIGHT = ['#e8432a', '#2f8fd0', '#ffd23f', '#3f9a57', '#ff9f43', '#8a5fd0'].map(c => new T.Color(c));
const GROUND = { S: '#8fae52', K: '#7fae4c', E: '#8bb356', G: '#a9b566', P: '#9dc064', L: '#86bd50', A: '#d9ccab', T: '#cdbb98', B: '#ecd9a0' };

/* pita jalan di atas tanah */
function ribbon(out, e, w, y, c) {
  const P = e.pts, L = [], n = P.length;
  for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / l * w / 2, z = (b[0] - a[0]) / l * w / 2; L.push([P[i][0] + x, P[i][1] + z, P[i][0] - x, P[i][1] - z]); }
  for (let i = 1; i < n; i++) { const [a, b] = [L[i - 1], L[i]]; quad(out, [a[0], a[1]], [b[0], b[1]], [b[2], b[3]], [a[2], a[3]], y, c); }
}
function quad(out, a, b, c, d, y, col) {
  const up = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0, order = up ? [a, b, c, a, c, d] : [a, c, b, a, d, c];
  color.set(col); for (const q of order) { out.p.push(q[0], y, q[1]); out.c.push(color.r, color.g, color.b); }
}
function disc(out, x, z, r, y, col, n = 14) { for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832; quad(out, [x, z], [x + Math.cos(a) * r, z + Math.sin(a) * r], [x + Math.cos(b) * r, z + Math.sin(b) * r], [x, z], y, col); } }
function flat(out, mat) {
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(out.p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(out.c, 3));
  return new T.Mesh(g, mat);
}
function world() {
  const plain = new T.MeshBasicMaterial({ vertexColors: true });
  /* tanah: warna tiap petak dicampur halus */
  const N = 78, g = new T.PlaneGeometry(HALF * 2, HALF * 2, N, N).rotateX(-Math.PI / 2), p = g.attributes.position, col = [];
  const kindAt = (x, z) => z > SAND - 6 ? 'B' : KIND[clamp(Math.floor((z + 325) / 130), 0, 4)][clamp(Math.floor((x + 325) / 130), 0, 4)];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); color.set(GROUND[kindAt(x, z)]).multiplyScalar(.94 + .12 * Math.abs(Math.sin(x * .21) * Math.cos(z * .17))); col.push(color.r, color.g, color.b); }
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); scene.add(new T.Mesh(g, plain));
  const lay = (w, d, x, y, z, c) => { const m = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: c })); m.position.set(x, y, z); scene.add(m); return m; };
  lay(2400, 1400, 0, -.4, -330, '#86b356'); lay(2400, 900, 0, .05, SEA + 450, '#3fb0c4'); lay(2400, 5, 0, .07, SEA + 1.5, '#dff6f2'); lay(2400, 40, 0, -.2, SEA - 14, '#ecd9a0');

  const road = { p: [], c: [] };
  for (const e of map.edges) if (e.kind !== 'tanah') ribbon(road, e, e.w + (e.kind === 'raya' ? 2.6 : 1), .03, e.kind === 'raya' ? '#cfc8b6' : '#b9ae96');
  map.nodes.forEach(n => disc(road, n.x, n.z, n.w / 2 + (n.w > 8 ? 1.3 : .5), .032, n.w > 8 ? '#cfc8b6' : n.w === 4.2 ? '#b98f5c' : '#b9ae96'));
  const tone = { raya: '#565a63', gang: '#93908a', komplek: '#73767c', pasar: '#7d7a76', tanah: '#b98f5c' }, lift = { tanah: .05, gang: .055, pasar: .058, komplek: .058, raya: .065 };
  for (const e of map.edges) ribbon(road, e, e.w, lift[e.kind], tone[e.kind]);
  map.nodes.forEach(n => { const k = n.out.map(i => map.edges[i]).sort((a, b) => b.w - a.w)[0]; disc(road, n.x, n.z, k.w / 2, lift[k.kind] + .002, tone[k.kind]); });
  for (const e of map.edges) if (e.kind === 'raya') for (let s = 6; s < e.len - 6; s += 6) { const a = map.at(e, s), b = map.at(e, s + 2.6), x = -a.dz * .09, z = a.dx * .09; quad(road, [a.x + x, a.z + z], [b.x + x, b.z + z], [b.x - x, b.z - z], [a.x - x, a.z - z], .08, '#f4efe0'); }
  for (const f of map.paddies) { const s = 6.8, wet = f.k < .3; quad(road, [f.x - s, f.z - s], [f.x + s, f.z - s], [f.x + s, f.z + s], [f.x - s, f.z + s], .02, wet ? '#7fb7ad' : f.k < .7 ? '#7fb83e' : '#c7b94a'); for (let r = -5.6; r < 6; r += 1.6) quad(road, [f.x - 6.2, f.z + r], [f.x + 6.2, f.z + r], [f.x + 6.2, f.z + r + .55], [f.x - 6.2, f.z + r + .55], .028, wet ? '#5fa04a' : f.k < .7 ? '#5f9c33' : '#a99a35'); }
  disc(road, map.pond.x, map.pond.z, map.pond.r + 1.6, .034, '#c9b98c', 30); disc(road, map.pond.x, map.pond.z, map.pond.r, .045, '#3f9fb0', 30); disc(road, map.pond.x + 5, map.pond.z - 6, 9, .05, '#5cb8c4', 18);
  for (const f of map.items.filter(i => i.t === 'lapangan')) for (const [w, d, y, c] of [[f.w + 1, f.d + 1, .036, '#f4efe0'], [f.w + .7, f.d + .7, .04, '#74b544'], [f.w, .15, .046, '#f4efe0']]) quad(road, [f.x - w, f.z - d], [f.x + w, f.z - d], [f.x + w, f.z + d], [f.x - w, f.z + d], y, c);
  scene.add(flat(road, plain));

  /* bayangan jatuh, digambar sekali */
  const sh = { p: [], c: [] };
  for (const o of map.solids) { const y = .09, l = Math.min(4.5, o.h * .42); if (o.hw) { const f = (u, v) => [o.x + o.c * u * o.hw * .92 + o.s * v * o.hd * .85 - l, o.z - o.s * u * o.hw * .92 + o.c * v * o.hd * .85 + l * .6]; quad(sh, f(-1, -1), f(1, -1), f(1, 1), f(-1, 1), y, '#000'); } else if (o.r > .25) disc(sh, o.x - 1.2, o.z + .8, o.r > 1 ? 5.5 : 1.7, y, '#000', 8); }
  scene.add(flat(sh, new T.MeshBasicMaterial({ color: '#1c2440', transparent: true, opacity: .2, depthWrite: false })));

  /* bangunan dan pohon per petak supaya yang tidak terlihat tidak digambar */
  const cells = new Map(), add = o => { const k = Math.floor((o.x + 455) / CHUNK) * 20 + Math.floor((o.z + 455) / CHUNK); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(o); };
  for (const i of map.items) {
    if (i.t === 'lapangan') continue;
    const s = .85 + i.k * .4, plant = ['mangga', 'kelapa', 'pisang', 'semak'].includes(i.t), stall = ['warung', 'kios', 'tenda', 'perahu'].includes(i.t);
    add({ t: i.t, x: i.x, z: i.z, a: i.a, wall: WALLS[Math.floor(i.k * 8)], roof: (stall ? BRIGHT : ROOFS)[Math.floor(i.k2 * 6)], scale: plant ? [s, s * (.9 + i.k2 * .25), s] : null, shade: plant ? i.k2 * .16 : 0 });
  }
  for (const b of map.bumps) add({ t: 'poldur', ...b, y: .05, scale: [b.w, 1, 1] });
  for (const b of map.holes) add({ t: 'lubang', x: b.x, z: b.z, scale: [b.r, 1, b.r] });
  for (const b of map.cloths) add({ t: 'jemuran', ...b, scale: [b.w + .9, 1, 1] });
  const mat = new T.MeshLambertMaterial({ vertexColors: true });
  for (const list of cells.values()) { const g = bake(list); g.computeBoundingSphere(); const m = new T.Mesh(g, mat); m.matrixAutoUpdate = false; scene.add(m); chunks.push(m); }
  const wire = [];
  for (const [a, b] of map.cables) for (const o of [-.7, .7]) { const x = Math.cos(a.a) * o, z = -Math.sin(a.a) * o; let q = null; for (let i = 0; i <= 5; i++) { const t = i / 5, r = [a.x + (b.x - a.x) * t + x, 6.85 - Math.sin(t * Math.PI) * .7, a.z + (b.z - a.z) * t + z]; if (q) wire.push(...q, ...r); q = r; } }
  const wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute(wire, 3)); scene.add(new T.LineSegments(wg, new T.LineBasicMaterial({ color: '#3a3a40' })));

  /* langit, awan, gunung */
  const sg = new T.SphereGeometry(900, 20, 12), sp = sg.attributes.position, sc = [], top = new T.Color('#3f9fe0'), low = new T.Color('#e6f1dc');
  for (let i = 0; i < sp.count; i++) { color.copy(low).lerp(top, clamp(sp.getY(i) / 420, 0, 1) ** .7); sc.push(color.r, color.g, color.b); }
  sg.setAttribute('color', new T.Float32BufferAttribute(sc, 3)); sky = new T.Group(); sky.add(new T.Mesh(sg, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, depthWrite: false })));
  for (const [x, h, r, c] of [[-420, 190, 330, '#8fb8c4'], [60, 250, 380, '#7fadc0'], [480, 170, 300, '#98bfc4'], [-90, 120, 260, '#a5c8bf']]) { const m = new T.Mesh(new T.ConeGeometry(r, h, 9, 1), new T.MeshBasicMaterial({ color: c, fog: false })); m.position.set(x, h / 2 - 30, -760 + r * .1); sky.add(m); }
  clouds = new T.Group(); const cm = new T.MeshBasicMaterial({ color: '#ffffff', fog: false }), cg = new T.IcosahedronGeometry(1, 2);
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28, q = new T.Group(); for (const [x, y, s] of [[0, 0, 34], [30, -4, 24], [-32, -5, 22]]) { const m = new T.Mesh(cg, cm); m.position.set(x, y, 0); m.scale.set(s, s * .42, s * .6); q.add(m); } q.position.set(Math.sin(a) * 620, 190 + (i % 3) * 55, Math.cos(a) * 620); q.rotation.y = a; clouds.add(q); }
  sky.add(clouds); scene.add(sky);
}

function actors() {
  const mat = new T.MeshLambertMaterial({ vertexColors: true });
  for (const [k, n] of [['emak', 18], ['angkot', 18], ['gerobak', 18], ['ayam', 36]]) { const m = new T.InstancedMesh(crowdShapes[k](), mat, n); m.frustumCulled = false; m.setColorAt(0, color.set('#fff')); m.count = 0; scene.add(m); crowd[k] = m; }
  lamps = new T.InstancedMesh(new T.BoxGeometry(.16, .14, .12), new T.MeshBasicMaterial({ color: '#ffb000' }), 36); lamps.frustumCulled = false; scene.add(lamps);
  /* panah kuning di aspal menunjukkan jalan */
  const s = new T.Shape(); s.moveTo(-1, -.6); s.lineTo(0, .5); s.lineTo(1, -.6); s.lineTo(1, -.05); s.lineTo(0, 1.05); s.lineTo(-1, -.05); s.closePath();
  arrows = new T.InstancedMesh(new T.ShapeGeometry(s).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffd23f', side: T.DoubleSide, transparent: true, opacity: .92 }), 12); arrows.frustumCulled = false; arrows.position.y = .12; scene.add(arrows);
  for (let i = 0; i < RULE.offers; i++) {
    const g = new T.Group(), m = new T.MeshBasicMaterial({ transparent: true, opacity: .38, side: T.DoubleSide, depthWrite: false }), tall = new T.Mesh(new T.CylinderGeometry(1.5, 1.5, 15, 20, 1, true), m), ring = new T.Mesh(new T.RingGeometry(RULE.near - 1.1, RULE.near - .5, 32).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ transparent: true, opacity: .9, side: T.DoubleSide })), top = new T.Mesh(new T.OctahedronGeometry(.8), new T.MeshLambertMaterial({ emissive: '#555' }));
    tall.position.y = 7.5; ring.position.y = .13; top.position.y = 5; g.add(tall, ring, top); g.userData = { m, ring, top }; scene.add(g); pins.push(g);
  }
  customer = ['belang', 'abu', 'gembul'].map(k => { const c = buildCat(k); c.root.visible = false; scene.add(c.root); return c; });
  cats = map.cats.map(p => { const c = buildCat('oren'); c.root.position.set(p.x, 0, p.z); c.root.visible = false; scene.add(c.root); return c; });
  bits = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial(), 90); bits.frustumCulled = false; bits.setColorAt(0, color.set('#fff')); scene.add(bits); bits.list = [];
}
function burst(n, x, y, z, cols, o = {}) { for (let i = 0; i < n; i++) { if (bits.list.length >= 90) bits.list.shift(); const a = Math.random() * 6.28, v = (o.v || 3) * (.4 + Math.random()); bits.list.push({ x, y, z, vx: Math.sin(a) * v, vz: Math.cos(a) * v, vy: (o.up || 3) * (.4 + Math.random()), g: o.g ?? 9, t: o.t || .8, s: (o.s || .13) * (.6 + Math.random() * .8), c: cols[i % cols.length], r: a }); } }

/* ---------- Garasi ---------- */
const owned = () => { const o = read('kurir-motor', []); return MOTORS.filter(m => !m.price || (Array.isArray(o) && o.includes(m.key))).map(m => m.key); };
const riding = () => { const k = read('kurir-pakai', 'bebek'); return owned().includes(k) ? k : 'bebek'; };
const jacket = () => JACKETS[read('kurir-jaket', 0)] || JACKETS[0], money = () => read('kurir-uang', 0);
function ride(key) {
  const id = key + jacket(); if (bike) bike.root.visible = false;
  if (!bikes[id]) { bikes[id] = buildBike(key, jacket()); scene.add(bikes[id].root); }
  bike = bikes[id]; bike.root.visible = true;
}
let look = 0;
function garage() {
  const m = MOTORS[look], have = owned().includes(m.key), on = riding() === m.key, less = m.price - money(), b = $('garage-get');
  ride(m.key); $('garage-name').textContent = m.name; $('garage-note').textContent = m.note; $('garage-no').textContent = look + 1 + ' dari ' + MOTORS.length; $('garage-money').textContent = rp(money());
  for (const [id, v] of [['stat-max', (m.max - 14) / 14], ['stat-acc', (m.acc - 5) / 9], ['stat-turn', (m.turn - .8) / .4], ['stat-safe', 1.35 - m.armor]]) $(id).style.setProperty('--v', clamp(v, .1, 1));
  b.textContent = on ? 'Dipakai' : have ? 'Pakai' : less > 0 ? 'Butuh ' + rp(m.price) : 'Beli ' + rp(m.price); b.disabled = on || (!have && less > 0);
  document.querySelectorAll('#kurir-jackets button').forEach((e, i) => e.setAttribute('aria-pressed', i === read('kurir-jaket', 0)));
}
function getMotor() {
  const m = MOTORS[look];
  if (!owned().includes(m.key)) { if (money() < m.price) return; write('kurir-uang', money() - m.price); write('kurir-motor', [...owned(), m.key]); }
  write('kurir-pakai', m.key); sound.init(); sound.cash(); garage();
}

/* ---------- Gambar tiap langkah ---------- */
const seen = {}, text = (id, v) => { if (seen[id] !== v) { seen[id] = v; $(id).textContent = v; } }, show = (id, on) => { if ($(id).hidden === on) $(id).hidden = !on; };
function place(mesh, i, x, y, z, h, tint, lean = 0) { dummy.position.set(x, y, z); dummy.rotation.set(0, h, lean, 'YXZ'); dummy.scale.setScalar(1); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix); if (tint) mesh.setColorAt(i, tint); }
const TINT = { emak: ['#ff9fb4', '#a8d8ff', '#ffe08a', '#b8e8b0'], angkot: ['#3f9ad0', '#58b947', '#ff9f43', '#e85a4a'], gerobak: ['#8fd0e8', '#ffd98a', '#a8e0b0', '#ffb8a0'], ayam: ['#ffffff', '#c8763a', '#ffe0a8', '#8a5a3a'] };
for (const k in TINT) TINT[k] = TINT[k].map(c => new T.Color(c));
const near = o => Math.hypot(o.x - cam.x, o.z - cam.z);

function draw3d(dt) {
  const me = sim.me, menu = mode === 'menu' || mode === 'garage';
  bike.root.position.set(me.x, me.y + (me.fall > 0 ? .1 : 0), me.z); bike.root.rotation.y = me.h; bike.tilt.rotation.z = me.lean; bike.tilt.rotation.x = clamp(-me.vy * .05, -.25, .25) * (me.y > 0 ? 1 : 0);
  bike.steer.rotation.y = -me.st * .42 / (1 + Math.abs(me.v) * .07); spin += me.v * dt / bike.r; bike.front.rotation.x = bike.back.rotation.x = spin;
  bike.parcel.visible = !!sim.job; bike.root.visible = !(me.safe > 0 && Math.sin(time * 32) > .4 && !menu);

  const n = { emak: 0, angkot: 0, gerobak: 0, ayam: 0 }; let lamp = 0;
  for (const c of sim.cars) { if (near(c) > FAR) continue; place(crowd[c.t], n[c.t]++, c.x, c.shock > 0 ? Math.abs(Math.sin(time * 30)) * .04 : 0, c.z, c.h, TINT[c.t][Math.floor(c.tint * 4)]); if (c.sein && Math.sin(time * 11) > 0 && lamp < 35) { const w = (c.t === 'angkot' ? .85 : .3) * c.sein, l = c.t === 'angkot' ? -2.25 : -.95; for (const q of [l, -l]) place(lamps, lamp++, c.x + Math.cos(c.h) * w + Math.sin(c.h) * q, .95, c.z - Math.sin(c.h) * w + Math.cos(c.h) * q, c.h); } }
  for (const h of sim.hens) if (near(h) < 130) place(crowd.ayam, n.ayam++, h.x, h.y + (h.v > 1 ? Math.abs(Math.sin(time * 22 + h.tint * 9)) * .1 : 0), h.z, h.h, TINT.ayam[Math.floor(h.tint * 4)]);
  for (const k in n) { crowd[k].count = n[k]; crowd[k].instanceMatrix.needsUpdate = true; if (crowd[k].instanceColor) crowd[k].instanceColor.needsUpdate = true; }
  lamps.count = lamp; lamps.instanceMatrix.needsUpdate = true;

  /* panah sepanjang rute, mulai beberapa meter di depan */
  let k = 0, gap = 7 - (time * 3 % 5.5) + 5.5, prev = sim.path.pts[0];
  if (!menu) for (const p of sim.path.pts) { const l = Math.hypot(p[0] - prev[0], p[1] - prev[1]); while (l > 0 && gap <= l && k < 12) { const t = gap / l; place(arrows, k++, prev[0] + (p[0] - prev[0]) * t, 0, prev[1] + (p[1] - prev[1]) * t, Math.atan2(p[0] - prev[0], p[1] - prev[1])); gap += 5.5; } gap -= l; prev = p; }
  arrows.count = k; arrows.instanceMatrix.needsUpdate = true;

  const marks = menu ? [] : sim.job ? [{ p: sim.job.to, c: '#ffd23f' }] : sim.offers.map(o => ({ p: o.from, c: o.good.color }));
  pins.forEach((g, i) => { const m = marks[i]; g.visible = !!m; if (!m) return; g.position.set(m.p.x, 0, m.p.z); g.userData.m.color.set(m.c); g.userData.ring.material.color.set(m.c); g.userData.top.material.color.set(m.c); g.userData.top.rotation.y = time * 2; g.userData.top.position.y = 4.6 + Math.sin(time * 3) * .3; });
  customer.forEach((c, i) => { const m = marks[i]; c.root.visible = !!m && near(m.p) < 90; if (!c.root.visible) return; const d = Math.hypot(m.p.hx - m.p.x, m.p.hz - m.p.z) || 1; c.root.position.set(m.p.x + (m.p.hx - m.p.x) / d * 1.7, 0, m.p.z + (m.p.hz - m.p.z) / d * 1.7); c.root.rotation.y = Math.atan2(-(me.z - c.root.position.z), me.x - c.root.position.x); const s = Math.sin(time * 9); c.pose({ a0: 2.5 + s * .4, a1: 2.3 - s * .4, y: Math.abs(Math.sin(time * 5)) * .1, l0: .1, l1: -.1 }, dt, 14, time); });
  cats.forEach((c, i) => { const on = !sim.found.has(i) && near(map.cats[i]) < 80; c.root.visible = on; if (on) { c.root.rotation.y = time * .8; c.pose({ a0: 2.8, a1: 2.8, y: Math.abs(Math.sin(time * 4)) * .25, l0: .2, l1: -.2 }, dt, 12, time); } });

  let b = 0; bits.list = bits.list.filter(q => (q.t -= dt) > 0);
  for (const q of bits.list) { q.vy -= q.g * dt; q.x += q.vx * dt; q.y = Math.max(.04, q.y + q.vy * dt); q.z += q.vz * dt; q.r += dt * 6; dummy.position.set(q.x, q.y, q.z); dummy.rotation.set(q.r, q.r * .7, 0); dummy.scale.setScalar(q.s * Math.min(1, q.t * 3)); dummy.updateMatrix(); bits.setMatrixAt(b, dummy.matrix); bits.setColorAt(b++, color.set(q.c)); }
  bits.count = b; bits.instanceMatrix.needsUpdate = true; bits.instanceColor.needsUpdate = true;
  if (!menu && me.v > 6 && ['tanah', 'rumput', 'pasir', 'lumpur', 'air'].includes(me.ground) && Math.random() < dt * 26) burst(1, me.x - Math.sin(me.h) * .8, .1, me.z - Math.cos(me.h) * .8, [me.ground === 'air' ? '#bfeaf2' : me.ground === 'lumpur' ? '#7a5a3a' : '#d8bd8c'], { v: 1.2, up: 2, s: .2, t: .5 });
  if (!menu && sim.job && sim.job.hp < 40 && Math.random() < dt * 5) burst(1, me.x, 1.9, me.z, ['#c9935a', '#f0dcb8'], { v: 1.5, up: 2 });
}
const tallNear = (x, z) => map.near(x, z).some(o => o.h > 2.6 && o.hw && map.touch(o, x, z).d < .45);
function camera3d(dt) {
  const me = sim.me; view += dt;
  if (mode === 'menu' || mode === 'garage') {
    const a = me.h + Math.PI + .75 + Math.sin(view * .25) * .35, d = mode === 'garage' ? 4.3 : 5.6, side = mode === 'garage' ? 1.25 : 1.7;
    camera.position.set(me.x + Math.sin(a) * d, 1.75, me.z + Math.cos(a) * d); cam.x = camera.position.x; cam.z = camera.position.z; cam.h = me.h;
    camera.lookAt(me.x + Math.cos(a) * -side, .95, me.z - Math.sin(a) * -side); fov(46); sky.position.set(me.x, 0, me.z); return;
  }
  let dh = me.h - cam.h; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); cam.h += dh * Math.min(1, dt * (me.v < -.5 ? 1.5 : 4.6));
  const s = clamp(me.v / 22, 0, 1.3), want = 4.9 + s * 1.5, fx = Math.sin(cam.h), fz = Math.cos(cam.h); let d = want;
  for (let q = 1.6; q <= want; q += .4) if (tallNear(me.x - fx * q, me.z - fz * q)) { d = Math.max(1.8, q - .5); break; }   // jangan menembus rumah
  cam.d += (d - cam.d) * Math.min(1, dt * (d < cam.d ? 14 : 3)); shake = Math.max(0, shake - dt * 2.4);
  const j = () => (Math.random() - .5) * shake * .25;
  cam.x = me.x - fx * cam.d; cam.z = me.z - fz * cam.d; camera.position.set(cam.x + j(), 2.35 + cam.d * .14 + me.y * .5 + j(), cam.z);
  camera.lookAt(me.x + fx * 4.5 + j(), 1.25 + me.y * .6, me.z + fz * 4.5); camera.rotation.z -= me.fall > 0 ? 0 : me.lean * .12; fov(60 + s * 12); sky.position.set(me.x, 0, me.z);
}
function fov(v) { v = camera.aspect < 1.6 ? v + 6 : v; if (Math.abs(camera.fov - v) > .05) { camera.fov += (v - camera.fov) * .12; camera.updateProjectionMatrix(); } }
function cull() { for (const m of chunks) { const s = m.geometry.boundingSphere; m.visible = Math.hypot(s.center.x - camera.position.x, s.center.z - camera.position.z) - s.radius < FAR; } }

/* ---------- Peta ---------- */
const PX = 1.4, SIDE = Math.round(HALF * 2 * PX);
function mapBase() {
  base = document.createElement('canvas'); base.width = base.height = SIDE; const g = base.getContext('2d'), X = v => (v + HALF) * PX;
  g.fillStyle = '#9dc064'; g.fillRect(0, 0, SIDE, SIDE);
  for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) { g.fillStyle = GROUND[KIND[j][i]]; g.fillRect(X(-325 + i * 130), X(-325 + j * 130), 130 * PX, 130 * PX); }
  g.fillStyle = GROUND.B; g.fillRect(0, X(SAND), SIDE, SIDE); g.fillStyle = '#3fb0c4'; g.fillRect(0, X(SEA), SIDE, SIDE); g.beginPath(); g.arc(X(map.pond.x), X(map.pond.z), map.pond.r * PX, 0, 7); g.fill();
  g.lineCap = g.lineJoin = 'round';
  for (const [grow, main, small] of [[3.5, '#7d8a6a', '#8b8768'], [0, '#ffffff', '#f3ead2']]) for (const e of map.edges) { g.strokeStyle = e.kind === 'raya' ? main : small; g.lineWidth = e.w * PX * .85 + grow; g.beginPath(); e.pts.forEach(p => g.lineTo(X(p[0]), X(p[1]))); g.stroke(); }
  for (const h of map.homes) { g.fillStyle = h.t === 'kios' ? '#e07a4a' : h.t === 'pos' ? '#d6401f' : '#b08a68'; g.fillRect(X(h.hx) - 3.5, X(h.hz) - 3.5, 7, 7); }
}
function paintMap(g, w, h, scale, cx, cz, turn, icon) {
  const me = sim.me, Q = PX;
  g.save(); g.fillStyle = '#3fb0c4'; g.fillRect(0, 0, w, h); g.translate(w / 2, h / 2); g.rotate(turn); g.scale(scale, scale); g.translate(-(cx + HALF) * Q, -(cz + HALF) * Q); g.drawImage(base, 0, 0);
  const X = v => (v + HALF) * Q; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#e8432a'; g.lineWidth = icon * .5 / scale; g.beginPath(); sim.path.pts.forEach(p => g.lineTo(X(p[0]), X(p[1]))); g.stroke(); g.restore();
  const c = Math.cos(turn), s = Math.sin(turn), at = p => { const x = (p.x - cx) * Q * scale, z = (p.z - cz) * Q * scale; return [x * c - z * s, x * s + z * c]; };
  for (const [p, col] of sim.job ? [[sim.job.to, '#ffd23f']] : sim.offers.map(o => [o.from, o.good.color])) {
    let [x, y] = at(p); const l = Math.hypot(x, y), R = Math.min(w, h) / 2 - icon * .75; if (turn && l > R) { x *= R / l; y *= R / l; }
    g.beginPath(); g.arc(w / 2 + x, h / 2 + y, icon * .62, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = icon * .2; g.strokeStyle = '#2a1216'; g.stroke();
  }
  const [x, y] = at(me); g.save(); g.translate(w / 2 + x, h / 2 + y); g.rotate(turn + Math.PI - me.h); g.beginPath(); g.moveTo(0, -icon); g.lineTo(icon * .72, icon * .8); g.lineTo(0, icon * .4); g.lineTo(-icon * .72, icon * .8); g.closePath(); g.fillStyle = '#d6301a'; g.fill(); g.lineWidth = icon * .22; g.strokeStyle = '#fff'; g.stroke(); g.restore();
}
let miniT = 0;
function mini(dt) {
  if ((miniT -= dt) > 0) return; miniT = .05;
  const c = $('kurir-mini'), g = c.getContext('2d'); paintMap(g, c.width, c.height, .95, sim.me.x + Math.sin(cam.h) * 22, sim.me.z + Math.cos(cam.h) * 22, cam.h - Math.PI, 13);
}
function bigMap() {
  resumeTo = 'play'; mode = 'map'; release(); sound.engine(0, false); screens('map');
  const c = $('kurir-big'), g = c.getContext('2d'); c.width = c.height = 760; paintMap(g, 760, 760, 760 / SIDE, 0, 0, 0, 13);
  g.textAlign = 'center'; g.font = '800 15px "Plus Jakarta Sans", sans-serif'; g.lineWidth = 4; g.strokeStyle = '#ffffffd0'; g.fillStyle = '#17382f';
  const k = 760 / HALF / 2; map.names.forEach(n => { g.strokeText(n.name, (n.x + HALF) * k, (n.z + HALF) * k); g.fillText(n.name, (n.x + HALF) * k, (n.z + HALF) * k); });
  $('kurir-legend').textContent = sim.job ? `Antar ${sim.job.item} ke ${sim.job.who}, ${sim.job.to.area}.` : 'Lingkaran warna = paket yang bisa diambil. Garis merah = rute terdekat.';
  $('kurir-found').textContent = `Oren ketemu ${sim.found.size} dari ${map.cats.length}`;
}

/* ---------- HUD ---------- */
function hud() {
  const j = sim.job, t = Math.ceil(sim.time);
  text('kurir-time', sim.free ? 'Santai' : Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0')); const low = !sim.free && t <= 10; if (seen.low !== low) { seen.low = low; $('kurir-time').classList.toggle('low', low); }
  if (low && seen.tick !== t) { seen.tick = t; sound.tick(); }
  text('kurir-cash', rp(sim.money)); text('kurir-speed', String(Math.round(Math.abs(sim.me.v) * 3.6)));
  const d = Math.round(sim.path.len / 10) * 10, close = sim.goal && sim.far(sim.goal) < 16;
  text('job-title', j ? `${j.item} untuk ${j.who}` : 'Ambil paket'); text('job-info', close ? (Math.abs(sim.me.v) > RULE.slow ? 'Pelan, berhenti di lingkaran' : 'Masuk ke lingkaran') : (j ? j.to.area + ', ' : sim.goal.area + ', ') + d + ' m');
  if (seen.job !== !!j) { seen.job = !!j; $('kurir-job').classList.toggle('on', !!j); }
  if (j) { const h = Math.round(j.hp); if (seen.hp !== h) { seen.hp = h; const e = $('job-hp'); e.style.setProperty('--v', h / 100); e.style.setProperty('--c', h > 60 ? '#58b947' : h > 30 ? '#ffb03a' : '#e8432a'); } }
  const c = sim.cloth > 0; if (seen.cloth !== c) { seen.cloth = c; $('kurir-cloth').classList.toggle('on', c); }
}
let popT = 0;
function pop(msg, kind = '', ms = 1300) { const e = $('kurir-pop'); e.textContent = msg; e.className = kind; void e.offsetWidth; e.classList.add('go'); e.style.animationDuration = ms + 'ms'; clearTimeout(popT); popT = setTimeout(() => { e.className = ''; }, ms); }
let areaT = 0;
function area(n) { const e = $('kurir-area'); e.textContent = n; e.classList.add('on'); clearTimeout(areaT); areaT = setTimeout(() => e.classList.remove('on'), 2200); }
const buzz = p => { if (navigator.vibrate) navigator.vibrate(p); }, any = a => a[Math.floor(Math.random() * a.length)];

function react(e) {
  const me = sim.me;
  if (e.type === 'ambil') { pop(`${e.o.good.tag}: ${e.o.item}` + (e.add ? `, +${e.add} dtk` : ''), 'good', 1700); sound.pick(); burst(10, me.x, 1.5, me.z, [e.o.good.color, '#fff6e2']); }
  else if (e.type === 'antar') { pop(`+${rp(e.pay)}` + (sim.streak > 1 ? `, rapi ${sim.streak}x` : e.neat ? ', mulus!' : ''), 'good', 1700); sound.cash(); buzz([30, 40, 30]); burst(34, me.x, 1.6, me.z, ['#ffd23f', '#e8432a', '#58b947', '#5cc7f2', '#fff6e2'], { v: 4, up: 6, t: 1.4, s: .18 }); if (!sim.free) write('kurir-antar', read('kurir-antar', 0) + 1); }
  else if (e.type === 'ancur') { pop('Paketnya hancur! Ambil yang lain', 'bad', 1800); sound.fail(); burst(24, me.x, 1.6, me.z, ['#c9935a', '#f0dcb8', '#fff'], { v: 4, up: 5 }); }
  else if (e.type === 'jatuh') { pop(any(['Gubrak!', 'Aduh!', 'Nyungsep!']), 'bad'); sound.crash(1); shake = 1.2; buzz([80, 40, 80]); burst(20, me.x, .8, me.z, ['#d8bd8c', '#fff6e2', '#ff9f43'], { v: 4, up: 4 }); }
  else if (e.type === 'gesek') { sound.crash(.4); shake = Math.max(shake, .5); buzz(30); burst(6, me.x, .7, me.z, ['#ffd23f', '#ff9f43'], { v: 3, s: .08 }); }
  else if (e.type === 'tabrak') { sound.beep(e.c.t); if (e.c.t === 'emak' && me.fall <= 0) pop(any(['Emak-emak marah!', 'Woy, liat-liat!', 'Aku yang benar!']), 'bad'); }
  else if (e.type === 'poldur') { sound.bump(); shake = Math.max(shake, e.v * .03); if (e.v > 12) pop('Polisi tidur!', 'bad', 900); }
  else if (e.type === 'mendarat') { sound.bump(); burst(6, me.x, .1, me.z, ['#d8bd8c'], { v: 2, up: 1.5, s: .18, t: .5 }); }
  else if (e.type === 'lubang') { sound.bump(); shake = .7; buzz(40); pop('Lubang!', 'bad', 800); }
  else if (e.type === 'ayam') { sound.hen(); pop(any(['Petok!', 'Ayam Pak RT!', 'Petok petok!']), 'bad', 900); burst(16, e.x, .8, e.z, ['#ffffff', '#ffe0a8'], { v: 2.4, up: 4, g: 3, t: 1.3, s: .12 }); }
  else if (e.type === 'nyelip') { pop('Nyelip! +Rp500', 'good', 900); sound.pick(); }
  else if (e.type === 'jemuran') { pop('Kena jemuran!', 'bad'); sound.bump(); }
  else if (e.type === 'byur') { pop('Kecebur!', 'bad'); sound.splash(); burst(20, me.x, .3, me.z, ['#bfeaf2', '#ffffff'], { v: 3, up: 6 }); }
  else if (e.type === 'oren') { const all = sim.found.size; write('kurir-oren', [...sim.found]); pop(all === map.cats.length ? 'Semua Oren ketemu!' : `Oren ketemu! ${all} dari ${map.cats.length}, +${rp(RULE.cat)}`, 'good', 2000); sound.meow(); burst(24, me.x, 1.4, me.z, ['#f08a24', '#ffe9c9', '#ffd23f'], { v: 3, up: 5, t: 1.2 }); }
  else if (e.type === 'klakson') sound.horn();
  else if (e.type === 'daerah') area(e.name);
  else if (e.type === 'habis') finish();
}

/* ---------- Putaran utama ---------- */
function frame(now) {
  raf = requestAnimationFrame(frame); const real = (now - last) / 1000; last = now;
  if (mode === 'pause' || mode === 'map') return;
  tick(Math.min(real, .06)); renderer.render(scene, camera);
  if (mode === 'play' && real < .2) { frames++; slow += real; if (frames === 45) { if (slow / frames > 1 / 42 && ratio > .65) { ratio = Math.max(.65, ratio * .82); size(); } frames = slow = 0; } }
}
const input = {};
function tick(dt) {
  time += dt;
  if (mode === 'play') {
    input.steer = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0); input.gas = held.has('gas'); input.brake = held.has('brake'); input.horn = held.has('horn');
    acc += dt; while (acc >= 1 / 90 && mode === 'play') { sim.step(input, 1 / 90); acc -= 1 / 90; const l = sim.events; sim.events = []; l.forEach(react); }
    sound.engine(Math.abs(sim.me.v) / sim.motor.max, input.gas); hud(); mini(dt);
  }
  draw3d(dt); camera3d(dt); cull(); clouds.rotation.y = time * .004;
}
function size(w = W, h = H) { W = w; H = h; if (!renderer || !w) return; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }

/* ---------- Suara ---------- */
const sound = (() => {
  let ac, out, noise, eng, engG, filt, on = read('kurir-sound', true) !== false;
  function init() {
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination);
        noise = ac.createBuffer(1, ac.sampleRate * .5, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        eng = ac.createOscillator(); eng.type = 'sawtooth'; filt = ac.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 400; engG = ac.createGain(); engG.gain.value = 0; eng.connect(filt).connect(engG).connect(out); eng.start();
      }
      ac.resume();
    } catch { ac = null; }
  }
  function tone(a, b, len, type, vol, at = 0) { if (!ac || !on) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len); }
  function hiss(f, len, vol) { if (!ac || !on) return; const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(b).connect(g).connect(out); s.start(t); s.stop(t + len); }
  return {
    init, get on() { return on; }, toggle() { on = !on; write('kurir-sound', on); init(); if (on) this.horn(); else this.engine(0, false); }, sleep() { if (ac) ac.suspend(); },
    engine(v, gas) { if (!ac) return; const t = ac.currentTime, gear = v * 3.2 % 1; eng.frequency.setTargetAtTime(46 + v * 60 + gear * 42, t, .06); filt.frequency.setTargetAtTime(260 + v * 700 + (gas ? 320 : 0), t, .08); engG.gain.setTargetAtTime(on && mode === 'play' ? .07 + (gas ? .05 : 0) : 0, t, .08); },
    horn() { tone(620, 610, .22, 'square', .14); tone(780, 770, .22, 'square', .1); }, beep(k) { const f = k === 'angkot' ? 330 : 520; tone(f, f, .16, 'square', .14); tone(f, f, .3, 'square', .14, .2); },
    pick() { tone(660, 880, .1, 'triangle', .3); tone(990, 1320, .14, 'triangle', .28, .09); }, cash() { [784, 988, 1175, 1568].forEach((f, i) => tone(f, f, .16, 'triangle', .3, i * .07)); hiss(6000, .12, .15); },
    fail() { tone(300, 70, .6, 'sawtooth', .22); hiss(900, .3, .5); }, crash(k) { hiss(500, .35 * k + .1, k); tone(150, 40, .25, 'sine', .7 * k); if (k > .8) hiss(2600, .3, .4); }, bump() { tone(110, 45, .14, 'sine', .7); hiss(300, .08, .4); },
    hen() { for (const t of [0, .11, .2]) tone(820, 1300, .08, 'sawtooth', .12, t); tone(1200, 600, .3, 'sawtooth', .12, .3); }, splash() { hiss(1200, .5, .7); }, tick() { tone(980, 980, .06, 'square', .1); },
    meow() { tone(620, 1000, .13, 'sawtooth', .12); tone(1000, 480, .32, 'sawtooth', .12, .13); }, end() { [784, 659, 523].forEach((f, i) => tone(f, f, .3, 'triangle', .3, i * .2)); }
  };
})();

/* ---------- Kontrol ---------- */
const KEYS = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowUp: 'gas', w: 'gas', ArrowDown: 'brake', s: 'brake', ' ': 'horn' };
function release() { held.clear(); document.querySelectorAll('#box-kurir [data-key]').forEach(b => b.classList.remove('down')); }
function bind() {
  document.querySelectorAll('#box-kurir [data-key]').forEach(b => {
    const k = b.dataset.key;
    b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add('down'); held.add(k); });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, () => { held.delete(k); b.classList.remove('down'); });
  });
  const key = e => KEYS[e.key] || KEYS[e.key.toLowerCase()], here = () => !$('stage').hidden && !$('box-kurir').hidden;
  window.addEventListener('keydown', e => { if (!here()) return; if (key(e) && mode === 'play') { e.preventDefault(); held.add(key(e)); } else if (e.key === 'm') { mode === 'map' ? resume() : mode === 'play' && bigMap(); } else if (e.key === 'p' || e.key === 'Escape') pause(); });
  window.addEventListener('keyup', e => { if (key(e)) held.delete(key(e)); });
  window.addEventListener('blur', release); document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); sound.sleep(); } });
  $('kurir-start').onclick = () => begin(false); $('kurir-roam').onclick = () => begin(true); $('kurir-again').onclick = () => begin(sim.free);
  $('kurir-garage-open').onclick = $('kurir-garage2').onclick = () => { if (mode === 'end') fresh(); sound.init(); mode = 'garage'; look = MOTORS.findIndex(m => m.key === riding()); garage(); screens('garage'); };
  $('garage-back').onclick = () => { ride(riding()); menu(); }; $('garage-get').onclick = getMotor;
  for (const [id, d] of [['garage-prev', -1], ['garage-next', 1]]) $(id).onclick = () => { look = (look + d + MOTORS.length) % MOTORS.length; garage(); };
  JACKETS.forEach((c, i) => { const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--c', c); b.setAttribute('aria-label', 'Jaket warna ' + (i + 1)); b.onclick = () => { write('kurir-jaket', i); garage(); }; $('kurir-jackets').append(b); });
  $('kurir-pause').onclick = pause; $('kurir-resume').onclick = $('kurir-map-close').onclick = resume; $('kurir-map-open').onclick = () => mode === 'play' && bigMap();
  $('kurir-finish').onclick = () => { mode = 'play'; sim.over = true; finish(); };
  const mute = $('kurir-mute'); mute.setAttribute('aria-pressed', sound.on); mute.onclick = () => { sound.toggle(); mute.setAttribute('aria-pressed', sound.on); };
  document.querySelectorAll('#box-kurir [data-exit]').forEach(b => { b.onclick = () => history.back(); });
}

/* ---------- Alur ---------- */
function build() {
  renderer = new T.WebGLRenderer({ canvas: $('kurir-canvas'), antialias: true, powerPreference: 'high-performance' }); ratio = Math.min(window.devicePixelRatio || 1, 1.75);
  scene = new T.Scene(); scene.fog = new T.Fog('#e3efd8', 80, FAR - 12); camera = new T.PerspectiveCamera(60, 2, .35, 1100);
  scene.add(new T.HemisphereLight('#ffffff', '#d8c4a0', 2.75)); const sun = new T.DirectionalLight('#fff0cf', 1.5); sun.position.set(6, 9, -4); scene.add(sun);
  map = makeMap(); world(); actors(); mapBase(); $('kurir-mini').width = $('kurir-mini').height = 260;
}
function screens(name) { for (const n of ['menu', 'garage', 'paused', 'map', 'end']) show('kurir-' + n, name === n); show('kurir-hud', name === 'hud'); }
function fresh(free = false) {
  const c = read('kurir-oren', []); sim = new Kurir(map, { motor: riding(), free, seed: Math.floor(Math.random() * 1e9), cats: Array.isArray(c) ? c : [] });
  ride(riding()); acc = shake = 0; bits.list = []; release(); for (const k in seen) delete seen[k]; cam.h = sim.me.h; cam.d = 5; $('kurir-pop').className = ''; $('kurir-cloth').classList.remove('on');
}
function menu() { fresh(); mode = 'menu'; $('kurir-record').textContent = rp(read('kurir-best', 0)); $('kurir-money').textContent = rp(money()); screens('menu'); }
function begin(free) { fresh(free); sound.init(); mode = 'play'; screens('hud'); hud(); pop(free ? 'Keliling sepuasnya!' : 'Ambil paket pertama!', '', 1600); }
function pause() { if (mode !== 'play') return; resumeTo = 'play'; mode = 'pause'; release(); sound.engine(0, false); $('kurir-finish').textContent = sim.free ? 'Selesai keliling' : 'Selesai kerja'; screens('paused'); }
function resume() { if (mode !== 'pause' && mode !== 'map') return; mode = resumeTo; sound.init(); screens('hud'); last = performance.now(); }
function finish() {
  if (mode === 'end') return;
  mode = 'end'; release(); sound.engine(0, false); sound.end();
  const old = read('kurir-best', 0), top = !sim.free && sim.money > old; if (top) write('kurir-best', sim.money);
  write('kurir-uang', money() + sim.money);
  $('kurir-title').textContent = sim.free ? 'Selesai keliling' : 'Waktu habis'; $('kurir-final').textContent = rp(sim.money);
  $('kurir-stats').textContent = `${sim.done} paket diantar${sim.best > 1 ? `, rapi ${sim.best}x berturut-turut` : ''}${top ? ', rekor baru' : ''}. Tabungan ${rp(money())}.`; screens('end');
}
export function open() { if (!renderer) { build(); bind(); } size(); menu(); cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(frame); }
export const handlers = {
  layout: size, leaveFull: pause,
  close() { cancelAnimationFrame(raf); if ((mode === 'pause' || mode === 'play' || mode === 'map') && sim.money) write('kurir-uang', money() + sim.money); mode = 'menu'; release(); sound.sleep(); window.dispatchEvent(new Event('gamescore')); }
};
export const debug = { get sim() { return sim; }, get map() { return map; }, get mode() { return mode; }, get info() { return renderer.info.render; }, get cam() { return camera; }, begin, tick, held, size, draw() { renderer.render(scene, camera); renderer.getContext().finish(); } };
