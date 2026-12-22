/* Oren vs Geng Kampung: arena, animasi, kontrol, dan suara. Aturannya ada di oren-sim.js */
import * as T from '../vendor/three.module.min.js';
import { merge } from './drift-car.js';
import { Fight, MOVES, RIVALS, KICK_WAIT, carry } from './oren-sim.js?v=2';
import { buildCat, sitter, steps } from './oren-cat.js';
import { leaveStage, goFull } from './stage.js';

const $ = id => document.getElementById(id);
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* mode privat */ } };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

let renderer, scene, camera, oren, rivals = {}, foe, crowd = [], fx = [], shades = [], warn, snack, flags = [];
let fight = null, level = 0, mode = 'menu', raf = 0, last = 0, acc = 0, time = 0, wait = 0;
let stop = 0, slowT = 0, shake = 0, ratio = 1.5, frames = 0, slow = 0, cheer = 0, W = 800, H = 380;
const cam = { x: 0, d: 9, y: 0 }, held = new Set(), flash = { me: 0, foe: 0 };

/* ---------- Tekstur ---------- */
function canvas(w, h, paint, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
const spots = (g, w, h, n, colors, s) => { for (let i = 0; i < n; i++) { g.fillStyle = colors[i % colors.length]; g.fillRect(Math.random() * w, Math.random() * h, Math.random() * s + 1, Math.random() * s + 1); } };
const brick = (a, b, line) => (g, w, h) => {
  g.fillStyle = line; g.fillRect(0, 0, w, h);
  for (let y = 0; y < 8; y++) for (let x = -1; x < 5; x++) { g.fillStyle = Math.random() < .3 ? b : a; g.fillRect(x * w / 4 + (y % 2) * w / 8 + 2, y * h / 8 + 2, w / 4 - 4, h / 8 - 4); }
};
const sign = (text, sub, bg, ink) => canvas(1024, 200, (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = ink; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28);
  g.fillStyle = ink; g.textAlign = 'center'; g.font = '400 86px "Dela Gothic One", sans-serif'; g.fillText(text, w / 2, 112);
  g.font = '700 34px "Plus Jakarta Sans", sans-serif'; g.fillText(sub, w / 2, 164);
});
const sky = () => canvas(1600, 700, (g, w, h) => {
  const s = g.createLinearGradient(0, 0, 0, h);
  s.addColorStop(0, '#5b3a86'); s.addColorStop(.42, '#d9577a'); s.addColorStop(.72, '#ff9d5c'); s.addColorStop(1, '#ffd98a');
  g.fillStyle = s; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff0b8'; g.beginPath(); g.arc(w * .63, h * .6, 74, 0, 7); g.fill();
  g.fillStyle = '#ffc08a90';
  for (const [x, y, r] of [[200, 190, 180], [520, 120, 240], [1120, 160, 260], [1420, 270, 170], [800, 300, 150]]) { g.beginPath(); g.ellipse(x, y, r, 15, 0, 0, 7); g.ellipse(x + 60, y + 18, r * .7, 11, 0, 0, 7); g.fill(); }
  const palm = (x, y, k, c) => {
    g.strokeStyle = g.fillStyle = c; g.lineWidth = 13 * k; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x - 26 * k, (y + h) / 2, x, y); g.stroke();
    for (let i = 0; i < 9; i++) { const a = -Math.PI + i * Math.PI / 8 + .02, r = 120 * k; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * r * .6, y + Math.sin(a) * r * .7 - 22 * k, x + Math.cos(a) * r, y + Math.sin(a) * r * .5 + 44 * k); g.quadraticCurveTo(x + Math.cos(a) * r * .5, y + Math.sin(a) * r * .4 - 2 * k, x, y + 8 * k); g.fill(); }
  };
  palm(300, 300, 1, '#8a3f66'); palm(420, 360, .8, '#8a3f66'); palm(1270, 290, 1.1, '#8a3f66');
  g.fillStyle = '#6d3059';
  for (let x = 0; x < w; x += 120) { const y = 470 + Math.sin(x) * 34; g.beginPath(); g.moveTo(x - 14, y + 40); g.lineTo(x + 60, y - 10); g.lineTo(x + 134, y + 40); g.fill(); g.fillRect(x, y + 38, 118, h); }
  g.fillStyle = '#ffd36b'; for (let i = 0; i < 40; i++) g.fillRect(Math.random() * w, 530 + Math.random() * 90, 13, 16);
});

/* ---------- Gang kampung ---------- */
const box = (w, h, d) => new T.BoxGeometry(w, h, d);
function arena() {
  const toon = (o) => new T.MeshToonMaterial({ gradientMap: steps, ...o });
  const put = (g, m, x, y, z, ry = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.y = ry; scene.add(o); return o; };
  put(new T.PlaneGeometry(64, 28), new T.MeshBasicMaterial({ map: sky(), fog: false }), 0, 8.5, -24);

  const floor = canvas(1024, 512, (g, w, h) => {
    g.fillStyle = '#a98b7d'; g.fillRect(0, 0, w, h); spots(g, w, h, 2600, ['#9a7d70', '#b8998a', '#8f7468'], 5);
    g.strokeStyle = '#7d6257'; g.lineWidth = 4; for (let x = 0; x <= w; x += 256) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
    g.lineWidth = 2.5; for (let i = 0; i < 9; i++) { let x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 6; j++) g.lineTo(x += Math.random() * 50 - 20, y += Math.random() * 40 - 16); g.stroke(); }
  }, [3, 1.5]);
  const f = put(new T.PlaneGeometry(40, 12), toon({ map: floor }), 0, 0, 2.4); f.rotation.x = -Math.PI / 2;
  put(box(40, .12, .55), toon({ color: '#6b5148' }), 0, .05, -2.75);

  /* tembok bata, rumah cat hijau, seng */
  const wall = canvas(256, 256, brick('#c4694a', '#ad5539', '#8a4a38'), [3.4, 1.35]);
  put(box(9.6, 2.7, .3), toon({ map: wall }), -8.8, 1.35, -3.3); put(box(9.9, .16, .5), toon({ color: '#8b7468' }), -8.8, 2.76, -3.3);
  put(box(9.6, 2.7, .3), toon({ map: wall }), 9.6, 1.35, -3.3); put(box(9.9, .16, .5), toon({ color: '#8b7468' }), 9.6, 2.76, -3.3);
  put(box(9, 4.6, 3), toon({ color: '#5fae9c' }), -9.4, 2.3, -6.4); put(box(8, 5, 3), toon({ color: '#e3b04b' }), 9.6, 2.5, -6.6);
  const tile = canvas(256, 128, (g, w, h) => { g.fillStyle = '#a5452c'; g.fillRect(0, 0, w, h); for (let y = 0; y < 4; y++) for (let x = -1; x < 9; x++) { g.fillStyle = (x + y) % 3 ? '#c2573a' : '#b34c31'; g.beginPath(); g.ellipse(x * 32 + (y % 2) * 16, y * 32 + 12, 15, 19, 0, 0, 7); g.fill(); } }, [5, 1.5]);
  const roof = (x, y, z, w) => { const r = put(box(w, .14, 3), toon({ map: tile }), x, y, z); r.rotation.x = .55; };
  roof(-9.4, 5, -5.2, 10); roof(9.6, 5.4, -5.4, 9);
  for (const [x, y] of [[-11.4, 3.5], [-7.6, 3.5], [7.8, 3.7], [11.2, 3.7]]) { put(box(1.3, 1, .1), toon({ color: '#6a4030' }), x, y, -4.86); put(box(1.08, .8, .12), new T.MeshBasicMaterial({ color: '#ffd98a' }), x, y, -4.84); put(box(.06, .8, .14), toon({ color: '#6a4030' }), x, y, -4.82); }

  /* warung */
  put(box(6, 2.9, .2), toon({ color: '#6f4a36' }), .4, 1.45, -4.6); put(box(5.7, 1.9, .1), new T.MeshBasicMaterial({ color: '#ffc873' }), .4, 1.75, -4.48);
  const jars = [], cs = ['#d8261c', '#2f8f5b', '#f2c230', '#3b7fc4', '#f5efe0', '#e8722a'];
  for (const y of [1.25, 1.85, 2.4]) { jars.push({ g: box(5.6, .06, .4), color: '#7a4a2c', at: [.4, y, -4.25] }); for (let i = 0; i < 15; i++) { const h = .2 + (i * 7 % 5) * .05; jars.push({ g: i % 3 ? box(.22, h, .2) : new T.CylinderGeometry(.11, .11, h, 10), color: cs[(i * 5 + Math.round(y * 4)) % 6], at: [-2.2 + i * .372, y + .03 + h / 2, -4.2] }); } }
  jars.push({ g: box(6, 1, .7), color: '#3f8f86', at: [.4, .5, -3.5] }, { g: box(6.2, .09, .95), color: '#8a5a38', at: [.4, 1.04, -3.5] });
  for (const x of [-2.7, 3.5]) jars.push({ g: box(.16, 3.3, .16), color: '#5b3a28', at: [x, 1.65, -3.1] });
  /* toples kerupuk, tabung gas hijau, peti, pot */
  for (const x of [-1.6, -1.1]) jars.push({ g: new T.CylinderGeometry(.19, .19, .4, 14), color: '#f7e2b0', at: [x, 1.28, -3.4] }, { g: new T.CylinderGeometry(.2, .2, .08, 14), color: '#d8261c', at: [x, 1.51, -3.4] });
  const gas = (x, z) => jars.push({ g: new T.CylinderGeometry(.3, .3, .42, 18), color: '#4fae3f', at: [x, .4, z] }, { g: new T.SphereGeometry(.3, 16, 10), color: '#4fae3f', at: [x, .6, z], scale: [1, .5, 1] }, { g: new T.CylinderGeometry(.17, .17, .16, 14), color: '#3a8a2f', at: [x, .8, z] }, { g: new T.CylinderGeometry(.24, .26, .16, 16), color: '#3a8a2f', at: [x, .1, z] });
  gas(4.3, -2.95); gas(4.95, -2.9); gas(4.6, -2.45);
  for (const [x, y, z, r] of [[-4.2, .35, -2.9, .1], [-4.95, .35, -2.85, -.15], [-4.55, 1.03, -2.9, .3]]) { jars.push({ g: box(.68, .66, .62), color: '#b57a45', at: [x, y, z], rot: [0, r, 0] }); for (const k of [-.22, 0, .22]) jars.push({ g: box(.72, .06, .66), color: '#8d5a2f', at: [x, y + k, z], rot: [0, r, 0] }); }
  for (const x of [-7.2, -6.3, 7, 7.8, 9.1]) { jars.push({ g: new T.CylinderGeometry(.24, .19, .4, 12), color: x % 2 > 0 ? '#e8e0cf' : '#d1603d', at: [x, .32, -2.8] }); for (let i = 0; i < 7; i++) jars.push({ g: new T.ConeGeometry(.09, .75, 5), color: i % 2 ? '#3f9a50' : '#2c7a45', at: [x + Math.cos(i * .9) * .16, .8, -2.8 + Math.sin(i * .9) * .16], rot: [Math.sin(i * .9) * .55, 0, -Math.cos(i * .9) * .55] }); }
  /* tiang listrik dan jemuran */
  for (const x of [-5.7, 6.1]) jars.push({ g: new T.CylinderGeometry(.09, .12, 7, 10), color: '#5a4a48', at: [x, 3.5, -3] }, { g: box(1.3, .1, .1), color: '#5a4a48', at: [x, 6.2, -3] });
  put(merge(jars), toon({ vertexColors: true }), 0, 0, 0);
  const awning = canvas(512, 64, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#fff3dc' : '#d8341f'; g.fillRect(i * 32, 0, 32, h); } });
  const aw = put(box(6.7, .08, 1.7), toon({ map: awning }), .4, 3.12, -2.95); aw.rotation.x = .3;
  put(new T.PlaneGeometry(4.6, .9), new T.MeshBasicMaterial({ map: sign('WARUNG KANZZ', 'Kopi, gorengan, es teh, whiskas eceran', '#1f5d52', '#fff0c4') }), .4, 3.95, -3.2);
  put(new T.PlaneGeometry(2.6, .66), new T.MeshBasicMaterial({ map: sign('GANG KUCING', 'Tamu wajib lapor 1x24 jam', '#f0e6cf', '#7a2a1c') }), -8.4, 1.75, -3.13);

  /* bendera merah putih */
  const wave = (x0, x1, y, z, n) => {
    const g = [];
    for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = x0 + (x1 - x0) * t, yy = y - Math.sin(t * Math.PI) * .75, s = new T.Shape(); s.moveTo(-.19, 0); s.lineTo(.19, 0); s.lineTo(0, -.42); g.push({ g: new T.ShapeGeometry(s), color: i % 2 ? '#e02a1e' : '#fffaf0', at: [x, yy, z] }); }
    const m = put(merge(g), new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }), 0, 0, 0); flags.push(m);
    const c = new T.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => new T.Vector3(x0 + (x1 - x0) * i / 12, y - Math.sin(i / 12 * Math.PI) * .75, z)));
    put(new T.TubeGeometry(c, 24, .015, 4), new T.MeshBasicMaterial({ color: '#40282c' }), 0, 0, 0);
  };
  wave(-5.7, 6.1, 5.5, -2.6, 26); wave(-14, -5.7, 5.2, -2.6, 16); wave(6.1, 14, 5.2, -2.6, 16);

  /* penonton di atas tembok */
  [['#f0c48a', '#fff3df', -10.4], ['#8d99a3', '#eef1f3', -8.8], ['#3a3c46', '#8b8e99', -7.1], ['#e9e4d8', '#ffffff', 7], ['#b9723a', '#ffe6c4', 8.7], ['#77706c', '#ddd6cf', 10.3]].forEach(([a, b, x], i) => {
    const c = sitter(a, b); c.position.set(x, 2.84, -3.25); c.scale.setScalar(1.05); c.rotation.y = -x * .05; scene.add(c); crowd.push({ c, i });
  });
  for (const x of [-1.5, 2.2]) { put(new T.SphereGeometry(.13, 12, 10), new T.MeshBasicMaterial({ color: '#fff2c0' }), x, 2.62, -2.7); }
}

/* ---------- Efek ---------- */
const texStar = () => canvas(128, 128, g => { g.translate(64, 64); for (const [r, c] of [[62, '#ff8a1f'], [47, '#ffe14d'], [30, '#ffffff']]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 20; i++) { const q = i % 2 ? r * .48 : r * (i % 4 ? 1 : .8), a = i / 20 * Math.PI * 2; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill(); } });
const texClaw = () => canvas(128, 128, g => { g.lineCap = 'round'; for (const [w, c] of [[17, '#ff7a1f'], [8, '#ffffff']]) { g.strokeStyle = c; g.lineWidth = w; for (const o of [-30, 0, 30]) { g.beginPath(); g.moveTo(34 + o, 18); g.quadraticCurveTo(82 + o, 52, 72 + o * .8, 112); g.stroke(); } } });
const texPuff = () => canvas(64, 64, g => { const r = g.createRadialGradient(32, 32, 4, 32, 32, 31); r.addColorStop(0, '#fff'); r.addColorStop(.65, '#ffffffc0'); r.addColorStop(1, '#ffffff00'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
const texMini = () => canvas(64, 64, g => { g.translate(32, 32); g.fillStyle = '#ffe14d'; g.strokeStyle = '#7a3a10'; g.lineWidth = 4; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 12 : 27, a = i / 10 * Math.PI * 2 - Math.PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); });
const texWarn = () => canvas(128, 128, g => { g.fillStyle = '#e02a1e'; g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.arc(64, 64, 54, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(55, 28, 18, 46, 8); g.fill(); g.beginPath(); g.arc(64, 93, 10, 0, 7); g.fill(); });
const texSnack = () => canvas(192, 240, g => {
  g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = '#1c1210';
  g.fillStyle = '#7b2fa0'; g.beginPath(); g.moveTo(26, 22); g.lineTo(166, 22); g.lineTo(178, 218); g.lineTo(14, 218); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#9a4cc0'; g.fillRect(28, 27, 136, 20);
  g.fillStyle = '#fff6e6'; g.font = '400 31px "Dela Gothic One", sans-serif'; g.textAlign = 'center'; g.fillText('Whiskas', 96, 88, 138);
  g.fillStyle = '#ffd23f'; g.beginPath(); g.ellipse(96, 156, 60, 44, 0, 0, 7); g.fill();   // gambar ikan
  g.fillStyle = '#f08a24'; g.beginPath(); g.ellipse(88, 156, 36, 20, 0, 0, 7); g.moveTo(116, 156); g.lineTo(146, 136); g.lineTo(146, 176); g.fill();
  g.fillStyle = '#1c1210'; g.beginPath(); g.arc(68, 151, 4.500, 0, 7); g.fill();
});
let tex;
function spark(kind, x, y, o = {}) {
  let e = fx.find(e => e.t >= e.life);
  if (!e) { if (fx.length > 60) return; e = { s: new T.Sprite(new T.SpriteMaterial({ transparent: true, depthTest: false })) }; e.s.renderOrder = 5; scene.add(e.s); fx.push(e); }
  Object.assign(e, { t: 0, life: .3, a: .5, b: 1.5, vx: 0, vy: 0, g: 0, spin: 0, z: .9, tint: '#fff', op: 1 }, o);
  if (e.s.material.map !== tex[kind]) { e.s.material.map = tex[kind]; e.s.material.needsUpdate = true; }
  e.s.material.color.set(e.tint); e.s.material.rotation = o.rot || 0; e.s.position.set(x, y, e.z); e.s.visible = true;
}
function moveFx(dt) {
  for (const e of fx) {
    if (e.t >= e.life) { e.s.visible = false; continue; }
    e.t += dt; const k = Math.min(1, e.t / e.life), s = e.a + (e.b - e.a) * (1 - (1 - k) * (1 - k));
    e.vy -= e.g * dt; e.s.position.x += e.vx * dt; e.s.position.y += e.vy * dt;
    e.s.material.rotation += e.spin * dt; e.s.material.opacity = e.op * (1 - k * k); e.s.scale.set(s, s, 1);
  }
}

function build() {
  renderer = new T.WebGLRenderer({ canvas: $('oren-canvas'), antialias: true, powerPreference: 'high-performance' });
  ratio = Math.min(window.devicePixelRatio || 1, 2);
  scene = new T.Scene(); camera = new T.PerspectiveCamera(34, 2, .3, 80);
  scene.add(new T.HemisphereLight('#ffe3d0', '#9a6a78', 2.1));
  const sun = new T.DirectionalLight('#ffd9a0', 2.2); sun.position.set(5, 7, 7); scene.add(sun);
  tex = { star: texStar(), claw: texClaw(), puff: texPuff(), mini: texMini() };
  arena();
  oren = buildCat('oren'); scene.add(oren.root);
  const shadow = new T.MeshBasicMaterial({ map: tex.puff, color: '#2a1216', transparent: true, opacity: .55, depthWrite: false });
  shades = [0, 1].map(() => { const m = new T.Mesh(new T.PlaneGeometry(2, 1.1).rotateX(-Math.PI / 2), shadow); m.position.y = .02; scene.add(m); return m; });
  warn = new T.Sprite(new T.SpriteMaterial({ map: texWarn(), depthTest: false })); warn.renderOrder = 6; warn.visible = false; scene.add(warn);
  snack = new T.Sprite(new T.SpriteMaterial({ map: texSnack() })); snack.scale.set(.72, .9, 1); snack.visible = false; scene.add(snack);
}

/* ---------- Pose ---------- */
function poseOf(f, big) {
  const w = Math.sin(time * 5 + (big ? 1 : 0)), t = f.t;
  if (f.state === 'ko') return [{ roll: 1.5, y: t < .35 ? Math.sin(t / .35 * Math.PI) * .7 : .16, a0: 2.5, a1: 2.2, l0: .5, l1: .1, head: .3 }, 13];
  if (f.state === 'menang') { const j = Math.abs(Math.sin(time * 6)); return [{ y: j * .35, a0: 2.9, a1: 2.7, l0: j * .4, l1: -j * .3, head: .15 }, 18]; }
  if (f.state === 'kena') return [{ lean: .5, head: .45, a0: .5, a1: .3, l0: .35, l1: -.15, y: 0 }, 32];
  if (f.state === 'pusing') return [{ lean: Math.sin(time * 7) * .14 + .1, head: Math.sin(time * 7 + 1) * .3, a0: .2, a1: .1, l0: .15, l1: -.15, y: -.03 }, 14];
  if (f.state === 'tangkis') return [{ lean: .06, head: -.12, a0: 2.15, a1: 1.95, e0: .85, e1: .85, l0: .35, l1: -.35, y: -.07 }, 40];
  if (f.state === 'serang') {
    const m = MOVES[f.move], a = f.slow + m.start, before = t < a, on = t < a + m.hit + .05;
    if (!before && !on) return [{ lean: -.08, a0: 1.2, a1: 1, l0: .25, l1: -.25 }, 14];
    if (f.move === 'cakar1') return before ? [{ lean: .12, a0: -.9, a1: 1.3, l0: .2, l1: -.3 }, 26] : [{ lean: -.32, a0: 1.75, e0: 1.5, a1: .4, l0: .45, l1: -.5 }, 60];
    if (f.move === 'cakar2') return before ? [{ lean: .1, a1: -.9, a0: 1.3, l0: -.2, l1: .3 }, 26] : [{ lean: -.32, a1: 1.8, e1: 1.5, a0: .4, l0: -.5, l1: .45 }, 60];
    if (f.move === 'cakar3') return before ? [{ lean: -.25, a0: -.4, a1: 1, y: -.12, l0: .3, l1: -.3 }, 26] : [{ lean: .12, a0: 2.75, e0: 1.5, a1: .2, y: .3, l0: .5, l1: -.2 }, 55];
    if (f.move === 'tendang') return before ? [{ lean: .18, l0: -.7, l1: .1, a0: 1.6, a1: .6 }, 22] : [{ lean: .45, l0: 1.75, k0: 1.5, l1: -.15, a0: .5, a1: -.5, y: .1 }, 60];
    if (f.move === 'seruduk') return before ? [{ lean: -.5, head: -.2, a0: -.6, a1: -.8, l0: Math.sin(time * 30) * .6, l1: -.4, y: -.1 }, 24] : [{ lean: -1.05, head: .5, a0: 1.9, a1: 1.7, l0: Math.sin(time * 40) * .9, l1: -Math.sin(time * 40) * .9 }, 50];
    if (f.move === 'banting') return before ? [{ lean: .3, a0: 2.95, a1: 2.85, e0: 1.25, e1: 1.25, y: Math.min(.25, t * .4), l0: .2, l1: -.2 }, 16] : [{ lean: -.75, a0: 1, a1: .9, e0: 1.45, e1: 1.45, y: -.12, l0: .5, l1: -.5 }, 60];
    if (f.move === 'jurus') return before ? [{ lean: -.2, a0: -.8, a1: -1, y: -.16, head: -.15 }, 20] : [{ lean: -.12, a0: 1.6, a1: 1.6, e0: 1.5, e1: 1.5, y: .28, l0: .5, l1: -.5, spin: (t - a) * 27 }, 60];
  }
  if (f.walk && !fight.over) { const s = Math.sin(time * 13) * .62; return [{ lean: f.walk * f.face > 0 ? -.14 : .1, a0: 1.15 + s * .25, a1: .95 - s * .25, l0: s, l1: -s, y: Math.abs(s) * .07 }, 24]; }
  return [{ lean: -.06, a0: 1.35 + w * .09, a1: 1.05 - w * .07, l0: .26, l1: -.28, y: Math.abs(w) * .035 }, 14];
}

function show3d(dt) {
  for (const [f, c, sh, k] of [[fight.me, oren, shades[0], 'me'], [fight.foe, foe, shades[1], 'foe']]) {
    const [p, rate] = poseOf(f, k === 'foe');
    c.pose(p, dt, rate, time);
    c.root.position.x = f.x;
    // sedikit menghadap kamera supaya mukanya kelihatan
    const want = f.face > 0 ? -.55 : Math.PI + .55, cur = c.root.rotation.y;
    c.root.rotation.y = cur + (want - cur) * Math.min(1, dt * 16);
    sh.position.x = f.x; sh.scale.setScalar(c.size);
    flash[k] = Math.max(0, flash[k] - dt * 6);
    const m = f.move && MOVES[f.move], tell = f.state === 'serang' && f.t < f.slow + m.start;
    if (flash[k] > 0) c.glow('#ffffff', flash[k] * .9);
    else if (tell && k === 'foe' && m.heavy) c.glow('#ff2a10', .35 + Math.sin(time * 34) * .25);
    else if (f.armor > 0) c.glow('#ff6a10', .3);
    else if (f.move === 'jurus') c.glow('#ff9a1f', .5);
    else c.glow('#000', 0);
    if (f.state === 'pusing' && Math.random() < dt * 9) spark('mini', f.x + Math.sin(time * 8) * .5, 2.1 * c.size, { a: .28, b: .34, life: .5, spin: 4, vy: .3 });
  }
  const f = fight.foe, m = f.move && MOVES[f.move], tell = mode === 'play' && f.state === 'serang' && m.heavy && f.t < f.slow + m.start;
  warn.visible = !!tell;
  if (tell) { const s = .62 + Math.sin(time * 26) * .08; warn.scale.set(s, s, 1); warn.position.set(f.x - f.face * .95, 1.75 * foe.size, .6); }
  const d = fight.drop;
  snack.visible = !!d && (d.t > 2 || Math.sin(time * 22) > -.3);   // berkedip sebelum hilang
  if (d) { snack.position.set(d.x, d.y + .5 + (d.y < .02 ? Math.abs(Math.sin(time * 4)) * .12 : 0), .75); snack.material.rotation = Math.sin(time * 3) * .12; }
  cheer = Math.max(0, cheer - dt);
  crowd.forEach(({ c, i }) => { c.position.y = 2.84 + (cheer > 0 ? Math.abs(Math.sin(time * 11 + i * 1.7)) * .32 : Math.max(0, Math.sin(time * 2 + i * 2)) * .04); c.rotation.z = Math.sin(time * 1.6 + i) * .05; });
  flags.forEach((g, i) => { g.position.y = Math.sin(time * 2.3 + i) * .025; });
}

function view(dt) {
  const { me, foe: f } = fight, gap = Math.abs(f.x - me.x), ko = fight.over && slowT > 0;
  let x = (me.x + f.x) / 2, d = 6.4 + gap * .62 + Math.max(0, foe.size - 1) * 5, y = 1.62, look = 1.12;
  if (mode === 'menu') { x = me.x - 1.25; d = 5.9; look = 1.05; }
  else if (ko || (me.move === 'jurus' && me.state === 'serang')) d = 5.4 + Math.max(0, foe.size - 1) * 4;
  // layar yang kurang lebar butuh kamera lebih jauh
  d *= Math.max(1, 1.95 / camera.aspect);
  const k = Math.min(1, dt * (ko ? 9 : 5));
  cam.x += (clamp(x, -4, 4) - cam.x) * k; cam.d += (d - cam.d) * k;
  shake = Math.max(0, shake - dt * 2.4);
  const s = () => (Math.random() - .5) * shake * .3;
  camera.position.set(cam.x + s(), y + cam.d * .045 + s(), cam.d); camera.lookAt(cam.x + s(), look, 0);
}

/* ---------- HUD ---------- */
let seen = {};
const text = (id, v) => { if (seen[id] !== v) { seen[id] = v; $(id).textContent = v; } };
const show = (id, on) => { $(id).hidden = !on; };
function hud() {
  const { me, foe: f } = fight, a = clamp(me.hp / me.max, 0, 1), b = clamp(f.hp / f.max, 0, 1);
  if (seen.a !== a) { seen.a = a; $('oren-hp').style.setProperty('--v', a); }
  if (seen.b !== b) { seen.b = b; $('oren-foe').style.setProperty('--v', b); }
  const p = me.power.toFixed(2);
  if (seen.p !== p) { seen.p = p; const el = $('oren-jurus'); el.style.background = 'conic-gradient(#ffd23f ' + me.power * 360 + 'deg, #ffffff30 0)'; el.classList.toggle('full', me.power >= 1); }
  const c = Math.ceil(fight.kick / KICK_WAIT * 40) / 40;
  if (seen.c !== c) { seen.c = c; const el = $('oren-kick'); el.style.setProperty('--c', c * 360 + 'deg'); el.classList.toggle('wait', c > 0); }
  const on = fight.combo >= 2; $('oren-combo').classList.toggle('on', on);
  if (on) text('oren-hits', fight.combo + ' kena');
}
let popT = 0;
function pop(msg, kind = '', ms = 900) {
  const el = $('oren-pop'); el.textContent = msg; el.className = kind; void el.offsetWidth; el.classList.add('go');
  el.style.animationDuration = ms + 'ms'; clearTimeout(popT); popT = setTimeout(() => { el.className = ''; }, ms);
}
const buzz = p => { if (navigator.vibrate) navigator.vibrate(p); };

function react(e) {
  const f = e.f, x = f ? f.x : 0, mine = f === fight.me;
  if (e.type === 'kena' || e.type === 'ko') {
    const h = e.heavy, y = 1.15 + Math.random() * .35, side = e.o.face, claw = e.o.move !== 'tendang' && e.o.move !== 'seruduk' && e.o.move !== 'banting';
    flash[mine ? 'me' : 'foe'] = 1; stop = h ? .1 : .045; shake = Math.max(shake, h ? .75 : .28);
    spark('star', x - side * .3, y, { a: .5, b: h ? 2.3 : 1.35, life: .2, rot: Math.random() * 6 });
    if (claw) spark('claw', x - side * .15, y, { a: 1.1, b: 1.6, life: .26, rot: side > 0 ? Math.random() * .5 : -1.4 - Math.random() * .5 });
    for (let i = 0; i < (h ? 7 : 3); i++) spark('puff', x, y, { a: .12, b: .3, life: .5, vx: side * (1 + Math.random() * 4), vy: 1 + Math.random() * 3.5, g: 9, tint: mine ? '#f08a24' : '#e8ddd0' });
    sound.punch(h); if (h || mine) buzz(h ? 45 : 18); if (h && !mine) cheer = .9;
    if (e.type === 'ko') { stop = .16; slowT = 1.1; shake = 1.2; cheer = mine ? 0 : 5; pop('KO!', 'big', 1500); sound.ko(); buzz([60, 40, 120]); wait = 2.3; }
  } else if (e.type === 'tahan') { spark('star', x + f.face * .5, 1.2, { a: .3, b: .8, life: .16, tint: '#9fd4ff' }); stop = .03; sound.block(); }
  else if (e.type === 'sempurna') { pop('Tangkisan sempurna!', 'good'); stop = .13; spark('star', x + f.face * .5, 1.3, { a: .6, b: 2.4, life: .3, tint: '#aee3ff' }); sound.parry(); buzz(30); cheer = 1; }
  else if (e.type === 'jebol') { pop(mine ? 'Tangkisan jebol!' : 'Pertahanan jebol!', mine ? 'bad' : 'good'); shake = .7; sound.punch(true); }
  else if (e.type === 'jurus') { pop(mine ? 'Pusaran Cakar!' : 'Awas, jurus!', mine ? 'good' : 'bad'); stop = .22; sound.power(); for (let i = 0; i < 8; i++) spark('puff', x, .2, { a: .3, b: 1, life: .5, vx: (i - 3.5) * 1.6, vy: .6, tint: '#ffe0b0' }); }
  else if (e.type === 'jatuh') { pop('Whiskas! Rebut!', 'good'); sound.drop(); }
  else if (e.type === 'makan') { pop(mine ? 'Nyam! +' + e.add + ' darah' : fight.spec.name + ' dapat Whiskas!', mine ? 'good' : 'bad'); sound.eat(mine); buzz(25); for (let i = 0; i < 7; i++) spark('mini', x + (Math.random() - .5), .7 + Math.random(), { a: .2, b: .36, life: .7, vy: 1.4, vx: Math.random() - .5, spin: 3, tint: mine ? '#b9ff8a' : '#ff9a8a' }); }
  else if (e.type === 'lepas') { spark('puff', x, 1, { a: 1, b: 3, life: .3, tint: '#ff9a4a', op: .7 }); sound.growl(); }
  else if (e.type === 'awas' && e.heavy) sound.warn();
}

/* ---------- Putaran utama ---------- */
function frame(now) {
  raf = requestAnimationFrame(frame);
  const real = (now - last) / 1000; last = now;
  if (mode === 'pause') return;
  tick(Math.min(real, .06)); renderer.render(scene, camera);
  if (mode === 'play' && real < .2) {
    frames++; slow += real;
    if (frames === 50) { if (slow / frames > 1 / 42 && ratio > .7) { ratio = Math.max(.7, ratio * .8); size(); } frames = slow = 0; }
  }
}
const input = { move: 0, guard: false };
function tick(dt) {
  if (stop > 0) { stop -= dt; moveFx(dt * .3); view(dt); return; }
  slowT = Math.max(0, slowT - dt);
  const game = dt * (slowT > 0 ? .28 : 1);
  time += game;
  if (mode === 'intro' && (wait -= dt) <= 0) { mode = 'play'; pop('Mulai!', 'big', 800); sound.bell(); }
  if (mode === 'play' || mode === 'over') {
    input.move = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0); input.guard = held.has('guard');
    acc += game;
    while (acc >= 1 / 120 && stop <= 0) {
      fight.step(input, 1 / 120); acc -= 1 / 120;
      const list = fight.events; fight.events = []; list.forEach(react);
    }
    if (fight.over && mode === 'play') { mode = 'over'; release(); }
    if (mode === 'over') {
      const w = fight.over === 'menang' ? fight.me : fight.foe;
      if (wait < 1.3 && w.free) w.set('menang');
      if ((wait -= dt) <= 0) result();
    }
  }
  show3d(game); moveFx(game); view(dt); hud();
}
function size(w = W, h = H) {
  W = w; H = h; if (!renderer) return;
  renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}

/* ---------- Suara ---------- */
const sound = (() => {
  let ac, out, noise, on = read('oren-sound', true) !== false;
  function init() {
    try {
      if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = .55; out.connect(ac.destination); noise = ac.createBuffer(1, ac.sampleRate * .4, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      ac.resume();
    } catch { ac = null; }
  }
  function tone(a, b, len, type, vol, at = 0) {
    if (!ac || !on) return;
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len);
  }
  function hiss(f, len, vol, q = 1) {
    if (!ac || !on) return;
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime;
    s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
    s.connect(b).connect(g).connect(out); s.start(t); s.stop(t + len);
  }
  const meow = (k, at = 0) => { tone(520 * k, 880 * k, .13, 'sawtooth', .1, at); tone(880 * k, 420 * k, .3, 'sawtooth', .1, at + .13); };
  return {
    init, get on() { return on; }, toggle() { on = !on; write('oren-sound', on); init(); if (on) meow(1.1); }, sleep() { if (ac) ac.suspend(); },
    punch(h) { hiss(h ? 700 : 1500, h ? .2 : .1, h ? .8 : .5); tone(h ? 170 : 240, 45, h ? .22 : .1, 'sine', h ? .8 : .4); },
    swing() { hiss(2600, .09, .16, 2); }, block() { hiss(3200, .06, .3, 4); tone(320, 180, .07, 'square', .12); },
    parry() { tone(1300, 1900, .25, 'triangle', .35); tone(1950, 2500, .3, 'triangle', .2, .04); },
    power() { tone(140, 900, .35, 'sawtooth', .2); meow(1.25, .1); }, growl() { tone(130, 80, .3, 'sawtooth', .22); }, warn() { tone(880, 880, .08, 'square', .14); tone(880, 880, .08, 'square', .14, .12); },
    drop() { tone(1200, 500, .3, 'triangle', .22); }, eat(mine) { for (const t of [0, .1, .2]) tone(300, 160, .07, 'square', .14, t); meow(mine ? 1.35 : .75, .32); },
    bell() { tone(1050, 1000, .7, 'triangle', .35); tone(2100, 2050, .4, 'sine', .15); }, ko() { tone(420, 50, .8, 'sawtooth', .3); },
    win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .2, 'triangle', .3, i * .1)); meow(1.2, .5); }, lose() { [392, 330, 262].forEach((f, i) => tone(f, f * .97, .28, 'triangle', .3, i * .2)); meow(.6, .7); }
  };
})();

/* ---------- Kontrol ---------- */
const ATTACK = { cakar: 1, tendang: 1, jurus: 1 };
const KEYS = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowDown: 'guard', s: 'guard', l: 'guard', j: 'cakar', k: 'tendang', ' ': 'jurus' };
function down(k) {
  if (mode !== 'play') return;
  if (ATTACK[k]) { if ((k === 'jurus' && fight.me.power < 1) || (k === 'tendang' && fight.kick > .15)) return; fight.press(k); if (k !== 'jurus') sound.swing(); } else held.add(k);
}
function release() { held.clear(); document.querySelectorAll('#box-oren [data-key]').forEach(b => b.classList.remove('down')); }
function bind() {
  document.querySelectorAll('#box-oren [data-key]').forEach(b => {
    const k = b.dataset.key;
    b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add('down'); down(k); });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, () => { held.delete(k); b.classList.remove('down'); });
  });
  const key = e => KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key], here = () => !$('stage').hidden && !$('box-oren').hidden;
  window.addEventListener('keydown', e => {
    if (!here()) return;
    if (key(e) && mode === 'play') { e.preventDefault(); if (!e.repeat) down(key(e)); } else if (e.key === 'p' || e.key === 'Escape') pause();
  });
  window.addEventListener('keyup', e => held.delete(key(e)));
  document.addEventListener('visibilitychange', () => { if (document.hidden && here()) { pause(); sound.sleep(); } });
  $('oren-start').onclick = () => { sound.init(); begin(0); };
  $('oren-next').onclick = () => { sound.init(); if (fight.over === 'menang') begin(level + 1, carry(fight)); else begin(0); };
  $('oren-pause').onclick = pause;
  $('oren-resume').onclick = () => { goFull(); sound.init(); mode = resumeTo; show('oren-paused', false); last = performance.now(); };
  $('oren-mute').onclick = () => { sound.toggle(); $('oren-mute').setAttribute('aria-pressed', sound.on); };
  $('oren-mute').setAttribute('aria-pressed', sound.on);
  document.querySelectorAll('#box-oren [data-exit]').forEach(b => { b.onclick = leaveStage; });
}

/* ---------- Alur ---------- */
let resumeTo = 'play', top = 0;
function setup(n, from = { hp: 100, power: 0 }) {
  level = n; fight = new Fight(n, from.hp, from.power, Math.floor(Math.random() * 1e9));
  const key = fight.spec.key;
  Object.values(rivals).forEach(c => { c.root.visible = false; });
  if (!rivals[key]) { rivals[key] = buildCat(key); scene.add(rivals[key].root); }
  foe = rivals[key]; foe.root.visible = true; foe.root.rotation.y = Math.PI + .55; oren.root.rotation.y = -.55;
  acc = stop = slowT = shake = 0; seen = {}; flash.me = flash.foe = 0; fx.forEach(e => { e.t = e.life; }); release();
  $('oren-pop').className = '';
}
function screens(name) { for (const n of ['menu', 'end', 'paused']) show('oren-' + n, name === n); show('oren-hud', name === 'hud' || name === 'paused'); }
function menu() {
  setup(0); mode = 'menu'; fight.me.x = 1; foe.root.visible = false; shades[1].visible = false; fight.foe.x = 5;
  cam.x = -.25; cam.d = 5.9; $('oren-record').textContent = read('oren-best', 0) + ' lawan dikalahkan'; screens('menu');
}
function begin(n, from) {
  setup(n, from); shades[1].visible = true; if (n === 0) top = 0;
  const loop = Math.floor(n / RIVALS.length);
  text('oren-name', fight.spec.name + (loop ? ' +' + loop : '')); mode = 'intro'; wait = 1.7; cam.d = 12; screens('hud');
  pop('Lawan ' + (n + 1) + ': ' + fight.spec.name, '', 1600);
}
function pause() { if (mode !== 'play' && mode !== 'intro') return; resumeTo = mode; mode = 'pause'; release(); screens('paused'); }
function result() {
  mode = 'end'; const won = fight.over === 'menang', beat = level + (won ? 1 : 0), old = read('oren-best', 0);
  top = Math.max(top, fight.best);
  if (beat > old) write('oren-best', beat);
  const next = RIVALS[(level + 1) % RIVALS.length], boss = won && fight.spec.boss;
  $('oren-title').textContent = boss ? 'Bos Garong tumbang!' : won ? 'Menang!' : 'Kalah...';
  $('oren-info').textContent = won ? (boss ? 'Gang ini milikmu. Tapi gengnya balik lagi dan makin kuat.' : `Berikutnya: ${next.name}. ${next.note}`) : `${beat} lawan dikalahkan${beat > old ? ', rekor baru' : ''}. Kombo terbaik ${top}. ${fight.spec.note}`;
  $('oren-next').textContent = won ? 'Lanjut' : 'Main lagi';
  screens('end'); won ? sound.win() : sound.lose();
}

export function open() {
  if (!renderer) { build(); bind(); }
  size(); menu(); cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(frame);
}
export const handlers = {
  layout: size, leaveFull: pause,
  close() { cancelAnimationFrame(raf); mode = 'menu'; release(); sound.sleep(); window.dispatchEvent(new Event('gamescore')); }
};
export const debug = { get fight() { return fight; }, get mode() { return mode; }, get info() { return renderer.info.render; }, begin, down, held, tick, draw() { renderer.render(scene, camera); renderer.getContext().finish(); } };
