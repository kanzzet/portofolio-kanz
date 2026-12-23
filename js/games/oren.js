/* Oren vs Geng Kampung: arena, animasi, kontrol, dan suara. Aturannya ada di oren-sim.js */
import * as T from '../vendor/three.module.min.js';
import { merge } from './drift-car.js';
import { Fight, MOVES, RIVALS, SKILLS, KICK_WAIT, carry, reward } from './oren-sim.js?v=3';
import { OUTFITS } from './oren-outfit.js?v=1';
import { buildCat, sitter, steps } from './oren-cat.js?v=2';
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
const texSandal = () => canvas(96, 160, g => {
  g.lineWidth = 7; g.strokeStyle = '#1c1210'; g.fillStyle = '#2f7fd0'; g.beginPath(); g.ellipse(48, 48, 34, 40, 0, 0, 7); g.ellipse(48, 116, 27, 36, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#f4f7fa'; g.beginPath(); g.ellipse(48, 48, 27, 33, 0, 0, 7); g.ellipse(48, 114, 21, 30, 0, 0, 7); g.rect(28, 50, 40, 60); g.fill();
  g.strokeStyle = '#1f5fa8'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(20, 74); g.quadraticCurveTo(30, 40, 48, 30); g.quadraticCurveTo(66, 40, 76, 74); g.stroke();
});
const texFish = () => canvas(200, 90, g => {
  g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = '#1c1210'; g.fillStyle = '#c9a56a'; g.beginPath(); g.moveTo(12, 46); g.quadraticCurveTo(70, 2, 142, 40); g.lineTo(190, 14); g.lineTo(178, 46); g.lineTo(190, 78); g.lineTo(142, 52); g.quadraticCurveTo(70, 92, 12, 46); g.fill(); g.stroke();
  g.lineWidth = 4; g.strokeStyle = '#8f6b35'; for (const x of [62, 82, 102, 120]) { g.beginPath(); g.moveTo(x, 30); g.quadraticCurveTo(x + 9, 46, x, 62); g.stroke(); }
  g.fillStyle = '#fff'; g.beginPath(); g.arc(38, 41, 9, 0, 7); g.fill(); g.fillStyle = '#1c1210'; g.beginPath(); g.arc(38, 41, 4, 0, 7); g.fill();
});
const flame = (g, x, y, r, n, w) => { for (const [k, c] of [[1, '#e8341a'], [.8, '#ff8a1f'], [.58, '#ffd23f']]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, q = r * k * (i % 2 ? w : 1); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); } };
const texBall = () => canvas(200, 200, g => { flame(g, 100, 100, 98, 11, .74); g.strokeStyle = '#b9530f'; g.lineWidth = 5; g.fillStyle = '#fff0b0'; g.beginPath(); g.arc(100, 100, 44, 0, 7); g.fill(); for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(100 + Math.cos(i) * 13, 100 + Math.sin(i * 2) * 13, 13 + i * 3, i, i + 2.6); g.stroke(); } });
const texRing = () => canvas(256, 256, g => { for (const [w, c] of [[24, '#ff8a1f80'], [9, '#fff6d8']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(128, 128, 110, 0, 7); g.stroke(); } });
const texScale = () => canvas(160, 160, g => { flame(g, 80, 80, 79, 9, .8); g.fillStyle = '#f08a24'; g.strokeStyle = '#7a2a08'; g.lineWidth = 6; g.beginPath(); g.arc(80, 80, 48, 0, 7); g.fill(); g.stroke(); g.lineWidth = 4; for (const [x, y] of [[62, 70], [92, 66], [78, 94], [106, 92]]) { g.beginPath(); g.arc(x, y, 14, .2, 2.9); g.stroke(); } });
const texDragon = () => canvas(420, 330, g => {   // kepala naga kucing, menghadap kanan
  flame(g, 170, 170, 158, 13, .8); g.lineJoin = g.lineCap = 'round'; g.lineWidth = 9; g.strokeStyle = '#4a1606';
  const p = (c, f) => { g.fillStyle = c; g.beginPath(); f(); g.fill(); g.stroke(); };
  p('#ffe2a0', () => { g.moveTo(130, 84); g.quadraticCurveTo(84, 52, 60, 6); g.quadraticCurveTo(140, 20, 178, 74); g.closePath(); });
  p('#f08a24', () => { g.moveTo(178, 82); g.lineTo(206, 16); g.lineTo(246, 86); g.closePath(); });
  p('#f08a24', () => { g.moveTo(84, 170); g.quadraticCurveTo(90, 74, 210, 74); g.quadraticCurveTo(286, 78, 330, 122); g.quadraticCurveTo(398, 128, 404, 164); g.quadraticCurveTo(340, 188, 262, 186); g.lineTo(364, 226); g.quadraticCurveTo(330, 264, 240, 254); g.quadraticCurveTo(100, 256, 84, 170); });
  g.fillStyle = '#8f1a10'; g.beginPath(); g.moveTo(262, 186); g.quadraticCurveTo(340, 188, 400, 168); g.lineTo(358, 224); g.closePath(); g.fill();
  g.fillStyle = '#fff'; for (const [x, y, d] of [[292, 187, 26], [328, 184, 30], [364, 178, 24], [318, 206, -18], [344, 215, -18]]) { g.beginPath(); g.moveTo(x - 9, y); g.lineTo(x + 9, y); g.lineTo(x, y + d); g.fill(); }
  p('#fff6c8', () => { g.moveTo(222, 126); g.quadraticCurveTo(262, 104, 290, 140); g.quadraticCurveTo(252, 154, 222, 126); }); g.fillStyle = '#c8180c'; g.beginPath(); g.ellipse(262, 131, 7, 13, 0, 0, 7); g.fill();
  g.strokeStyle = '#b9530f'; g.lineWidth = 11; for (const y of [120, 152, 184]) { g.beginPath(); g.moveTo(106, y); g.lineTo(156, y + 7); g.stroke(); }
  g.strokeStyle = '#ffe2a0'; g.lineWidth = 7; g.beginPath(); g.moveTo(376, 148); g.quadraticCurveTo(410, 96, 352, 60); g.stroke(); g.fillStyle = '#4a1606'; g.beginPath(); g.arc(382, 146, 6, 0, 7); g.fill();
});
const texSpirit = () => canvas(400, 380, g => {   // roh macan kawah, menghadap depan
  const p = (c, f) => { g.fillStyle = c; g.beginPath(); f(); g.fill(); g.stroke(); };
  const h = g.createRadialGradient(200, 200, 40, 200, 200, 195); h.addColorStop(0, '#ff7a2acc'); h.addColorStop(.7, '#c4261a66'); h.addColorStop(1, '#c4261a00'); g.fillStyle = h; g.fillRect(0, 0, 400, 380);
  g.lineJoin = g.lineCap = 'round'; g.lineWidth = 7; g.strokeStyle = '#ffc08a';
  for (const s of [-1, 1]) p('#7a1c1ccc', () => { g.moveTo(200 + s * 55, 98); g.quadraticCurveTo(200 + s * 95, 30, 200 + s * 130, 60); g.quadraticCurveTo(200 + s * 150, 110, 200 + s * 116, 150); });
  p('#7a1c1ccc', () => { g.moveTo(200, 84); g.bezierCurveTo(300, 80, 336, 150, 322, 214); g.lineTo(346, 250); g.lineTo(304, 256); g.lineTo(306, 294); g.lineTo(262, 288); g.quadraticCurveTo(200, 344, 138, 288); g.lineTo(94, 294); g.lineTo(96, 256); g.lineTo(54, 250); g.lineTo(78, 214); g.bezierCurveTo(64, 150, 100, 80, 200, 84); });
  g.lineWidth = 11; for (const s of [-1, 1]) for (const [a, b, c, d] of [[14, 98, 10, 136], [44, 104, 32, 138], [116, 176, 82, 188], [118, 212, 84, 214]]) { g.beginPath(); g.moveTo(200 + s * a, b); g.lineTo(200 + s * c, d); g.stroke(); }
  g.fillStyle = '#fff'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(200 + s * 24, 190); g.lineTo(200 + s * 80, 158); g.quadraticCurveTo(200 + s * 74, 200, 200 + s * 24, 190); g.fill(); }
  g.beginPath(); g.moveTo(180, 214); g.lineTo(220, 214); g.lineTo(200, 234); g.fill();
  g.fillStyle = '#2a0c0cdd'; g.beginPath(); g.moveTo(146, 252); g.quadraticCurveTo(200, 232, 254, 252); g.quadraticCurveTo(200, 336, 146, 252); g.fill();
  g.fillStyle = '#fff'; for (const x of [164, 236]) { g.beginPath(); g.moveTo(x - 10, 247); g.lineTo(x + 10, 247); g.lineTo(x, 284); g.fill(); }
});
const texBolt = () => canvas(80, 200, g => { g.lineJoin = 'round'; for (const [w, c] of [[16, '#e0361a99'], [6, '#ffd0a0']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); [[46, 8], [22, 74], [52, 86], [28, 136], [50, 146], [34, 192]].forEach(q => g.lineTo(...q)); g.stroke(); } });
let tex, spirit, dolls = [];
/* gambar proyektil jurus */
function shotsView() {
  let n = 0;
  const put = (kind, x, y, w, h, rot = 0, flip = false, z = .8, op = 1) => {
    let s = dolls[n++];
    if (!s) { if (n > 46) return; s = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ transparent: true, depthTest: false, side: T.DoubleSide })); s.renderOrder = 4; scene.add(s); dolls.push(s); }
    if (s.material.map !== tex[kind]) { s.material.map = tex[kind]; s.material.needsUpdate = true; }
    s.visible = true; s.position.set(x, y, z); s.scale.set(flip ? -w : w, h, 1); s.rotation.z = rot; s.material.opacity = op;
  };
  for (const s of fight.shots) {
    const left = s.dir < 0;
    if (s.kind === 'sandal') put('sandal', s.x, s.y, .5, .82, -s.dir * s.t * 22);
    else if (s.kind === 'ikan') put('fish', s.x, s.y, .95, .43, 1.3 + Math.sin(s.t * 9 + s.x * 5) * .4);
    else if (s.kind === 'bola') { const k = 1.9 + Math.sin(time * 40) * .14; put('ball', s.x, s.y, k, k, -s.dir * s.t * 9); }
    else if (s.kind === 'naga') {
      const wave = d => 1.75 + Math.sin(s.t * 9 - d * .95) * .55;
      for (let i = 13; i > 0; i--) { const d = i * .56, k = 1.35 * (1 - i / 17); put('scale', s.x - s.dir * d, wave(d), k, k, -s.dir * s.t * 5 + i, left); }
      put('dragon', s.x + s.dir * .5, wave(-.3), 2.9, 2.28, Math.cos(s.t * 9) * .16 * s.dir, left, .85);
    }
  }
  const f = fight.me;   // bola membesar selama dikumpulkan
  if (f.move === 'bola' && f.t < MOVES.bola.start) { const k = .2 + f.t / MOVES.bola.start * 1.7; put('ball', f.x + f.face * .95, 1.15, k, k, time * 9); }
  while (n < dolls.length) dolls[n++].visible = false;
}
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

/* ---------- Outfit dan point ---------- */
const closet = {}, points = () => read('oren-points', 0);
const owned = () => { const o = read('oren-outfits', []); return OUTFITS.filter(x => !x.price || (Array.isArray(o) && o.includes(x.key))).map(x => x.key); };
const wearing = () => { const k = read('oren-outfit', 'merah'); return owned().includes(k) ? k : 'merah'; };
let macan = false;   // sedang memakai wujud kedua
function dress(name, form = false) {
  const o = OUTFITS.find(x => x.key === name), key = form ? name + '*' : name;
  macan = form;
  if (!closet[key]) { closet[key] = buildCat('oren', form ? { ...o, make: o.form } : o); scene.add(closet[key].root); }
  if (oren) { closet[key].root.position.copy(oren.root.position); closet[key].root.rotation.copy(oren.root.rotation); oren.root.visible = false; }
  oren = closet[key]; oren.root.visible = true;
}
const skills = () => { const o = read('oren-skills', []); return SKILLS.filter(x => !x.price || (Array.isArray(o) && o.includes(x.key))).map(x => x.key); };
const using = () => { const k = read('oren-skill', 'jurus'); return skills().includes(k) ? k : 'jurus'; };

/* toko punya dua rak dengan cara kerja yang sama */
const RACK = {
  outfit: { list: OUTFITS, own: owned, now: wearing, save: 'oren-outfits', pick: 'oren-outfit' },
  skill: { list: SKILLS, own: skills, now: using, save: 'oren-skills', pick: 'oren-skill' }
};
let look = 0, tab = 'outfit', demo = 0;
function shop() {
  const r = RACK[tab], o = r.list[look], have = r.own().includes(o.key), on = r.now() === o.key, less = o.price - points(), b = $('outfit-get');
  if (tab === 'outfit') { dress(o.key); demo = 1.6; } else { dress(wearing()); fight.skill = o.key; demo = Math.min(demo, .35); }
  $('outfit-name').textContent = o.name; $('outfit-note').textContent = o.note; $('outfit-no').textContent = (look + 1) + ' dari ' + r.list.length;
  $('outfit-points').textContent = points().toLocaleString('id-ID');
  b.textContent = on ? 'Dipakai' : have ? 'Pakai' : less > 0 ? `Butuh ${o.price} point` : `Beli ${o.price} point`;
  b.disabled = on || (!have && less > 0);
  for (const k in RACK) $('tab-' + k).setAttribute('aria-pressed', k === tab);
}
function openTab(name) {
  tab = name; setup(0);
  const s = tab === 'skill';
  look = RACK[tab].list.findIndex(o => o.key === RACK[tab].now());
  mode = s ? 'shop' : 'menu'; fight.dummy = true; demo = .5;
  foe.root.visible = shades[1].visible = s; fight.me.x = s ? -.3 : 1; fight.foe.x = s ? 2.3 : 5;
  shop();
}
function flip(d) { const n = RACK[tab].list.length; look = (look + d + n) % n; if (tab === 'outfit') fight.me.set('diam'); shop(); }
function takeItem() {
  const r = RACK[tab], o = r.list[look];
  if (!r.own().includes(o.key)) {
    if (points() < o.price) return;
    write('oren-points', points() - o.price); write(r.save, [...r.own(), o.key]);
  }
  write(r.pick, o.key); sound.init(); sound.win(); cheer = 2;
  if (tab === 'outfit') fight.me.set('menang');
  shop();
}

/* kode dari pemilik website: membuka semua outfit dan jurus. Yang disimpan di sini cuma hash-nya. */
const CODE = '00830c8ee16e5c5daa19f24369c11e5f6048533f5b3fc2481883ee977d35822d';
async function redeem(e) {
  e.preventDefault();
  const el = $('code-input'), msg = $('code-msg'), v = el.value.trim().toLowerCase();
  if (!v) { msg.textContent = 'Isi kodenya dulu.'; return; }
  const sum = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v));
  if ([...new Uint8Array(sum)].map(b => b.toString(16).padStart(2, '0')).join('') !== CODE) { msg.textContent = 'Kodenya salah. Coba cek lagi.'; buzz(60); return; }
  write('oren-outfits', OUTFITS.filter(o => o.price).map(o => o.key));
  write('oren-skills', SKILLS.filter(o => o.price).map(o => o.key));
  el.value = ''; el.blur(); msg.textContent = 'Berhasil! Semua outfit dan jurus terbuka.';
  sound.init(); sound.win(); cheer = 2; shop();
}

function build() {
  renderer = new T.WebGLRenderer({ canvas: $('oren-canvas'), antialias: true, powerPreference: 'high-performance' });
  ratio = Math.min(window.devicePixelRatio || 1, 2);
  scene = new T.Scene(); camera = new T.PerspectiveCamera(34, 2, .3, 80);
  scene.add(new T.HemisphereLight('#ffe3d0', '#9a6a78', 2.1));
  const sun = new T.DirectionalLight('#ffd9a0', 2.2); sun.position.set(5, 7, 7); scene.add(sun);
  tex = { star: texStar(), claw: texClaw(), puff: texPuff(), mini: texMini(), sandal: texSandal(), fish: texFish(), ball: texBall(), ring: texRing(), scale: texScale(), dragon: texDragon(), bolt: texBolt() };
  spirit = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: texSpirit(), transparent: true, opacity: 0, depthWrite: false })); spirit.visible = false; scene.add(spirit);
  arena();
  dress(wearing());
  const shadow = new T.MeshBasicMaterial({ map: tex.puff, color: '#2a1216', transparent: true, opacity: .55, depthWrite: false });
  shades = [0, 1].map(() => { const m = new T.Mesh(new T.PlaneGeometry(2, 1.1).rotateX(-Math.PI / 2), shadow); m.position.y = .02; scene.add(m); return m; });
  warn = new T.Sprite(new T.SpriteMaterial({ map: texWarn(), depthTest: false })); warn.renderOrder = 6; warn.visible = false; scene.add(warn);
  snack = new T.Sprite(new T.SpriteMaterial({ map: texSnack() })); snack.scale.set(.72, .9, 1); snack.visible = false; scene.add(snack);
}

/* ---------- Pose ---------- */
function poseOf(f, big) {
  if (f.state === 'berubah') return f.t < .65 ? [{ lean: -.25, head: -.2, a0: -.5, a1: -.6, y: -.14 + Math.sin(time * 55) * .02, l0: .4, l1: -.4 }, 18] : [{ lean: .15, head: .25, a0: 2.3, a1: -2.1, e0: 1.2, e1: 1.2, y: .12, l0: .45, l1: -.45 }, 45];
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
    const n = Math.floor((t - a) / (m.gap || .15)), flick = ((t - a) % (m.gap || .15)) / (m.gap || .15) < .5;
    if (f.move === 'sandal') return before ? [{ lean: .2, a0: -1.2, a1: 1.2, l0: .3, l1: -.3 }, 24] : [flick ? { lean: -.3, [n % 2 ? 'a1' : 'a0']: 1.9, [n % 2 ? 'a0' : 'a1']: -.9, [n % 2 ? 'e1' : 'e0']: 1.4, l0: .4, l1: -.4 } : { lean: .05, [n % 2 ? 'a0' : 'a1']: -1.4, [n % 2 ? 'a1' : 'a0']: 1, l0: .3, l1: -.3 }, 48];
    if (f.move === 'raung') return before ? [{ lean: .4, head: .35, a0: -.7, a1: -.9, l0: .35, l1: -.35, y: -.1 }, 16] : [{ lean: -.4 + Math.sin(time * 60) * .05, head: -.15, a0: -1.1, a1: -1.3, l0: .5, l1: -.5, y: -.06 }, 50];
    if (f.move === 'seribu') { const s = Math.sin((t - a) * 62) > 0; return before ? [{ lean: .15, a0: -1, a1: -1.1, l0: .35, l1: -.35, y: -.12 }, 22] : [{ lean: -.28, a0: s ? 1.95 : .2, a1: s ? .2 : 1.6, e0: s ? 1.6 : .7, e1: s ? .7 : 1.6, l0: .5, l1: -.5, y: -.05 }, 95]; }
    if (f.move === 'ikan') return before ? [{ lean: -.2, a0: .3, a1: .2, y: -.15, l0: .3, l1: -.3 }, 20] : [{ lean: .15, head: .3, a0: 2.95, a1: 2.75, e0: 1.25, e1: 1.25, y: Math.abs(Math.sin(time * 12)) * .1, l0: .25, l1: -.25 }, 26];
    if (f.move === 'meteor') return t < a * .3 ? [{ lean: -.4, a0: -.9, a1: -1, y: -.2, l0: .5, l1: -.5 }, 26] : t < a * .88 ? [{ a0: 2.8, a1: 2.6, l0: .4, l1: .1, spin: t * 24 }, 26] : on ? [{ lean: -.5, a0: 1.3, a1: 1.1, e0: 1.4, e1: 1.4, l0: .9, l1: -.7, y: -.15 }, 60] : [{ lean: -.3, a0: 1.2, a1: 1 }, 12];
    if (f.move === 'bola') return before ? [{ lean: .18, a0: 1.35 + Math.sin(time * 40) * .06, a1: 1.6, y: -.08, l0: .4, l1: -.4 }, 20] : [{ lean: -.45, a0: 1.75, a1: 1.6, e0: 1.55, e1: 1.55, l0: .6, l1: -.6 }, 60];
    if (f.move === 'naga') return before ? [{ lean: .1, a0: 2.9, a1: -.6, l0: .4, l1: -.4, spin: t * 9 }, 20] : [{ lean: -.35, head: .1, a0: 1.65, e0: 1.5, a1: -1.1, l0: .6, l1: -.6, y: -.05 }, 40];
    if (f.move === 'jurus') return before ? [{ lean: -.2, a0: -.8, a1: -1, y: -.16, head: -.15 }, 20] : [{ lean: -.12, a0: 1.6, a1: 1.6, e0: 1.5, e1: 1.5, y: .28, l0: .5, l1: -.5, spin: (t - a) * 27 }, 60];
  }
  if (f.walk && !fight.over) { const s = Math.sin(time * 13) * .62; return [{ lean: f.walk * f.face > 0 ? -.14 : .1, a0: 1.15 + s * .25, a1: .95 - s * .25, l0: s, l1: -s, y: Math.abs(s) * .07 }, 24]; }
  return [{ lean: -.06, a0: 1.35 + w * .09, a1: 1.05 - w * .07, l0: .26, l1: -.28, y: Math.abs(w) * .035 }, 14];
}

/* aura, bara, dan roh macan */
let boltT = 0, lunge = 0;
function aura(dt) {
  const f = fight.me, on = macan && f.state !== 'ko', s = spirit.material;
  s.opacity += ((on ? .8 : 0) - s.opacity) * Math.min(1, dt * 5); spirit.visible = s.opacity > .02;
  const k = 3 + Math.sin(time * 3) * .1; spirit.scale.set(k, k * .95, 1); const hit = f.state === 'serang' ? Math.sin(Math.min(1, f.t * 3.5) * Math.PI) : 0; lunge += (hit - lunge) * Math.min(1, dt * 14);   // ikut menerkam
  spirit.rotation.z = -f.face * lunge * .22; spirit.position.set(f.x + f.face * (lunge * 1.5 - .45), 1.95 + (f.air || 0) + Math.sin(time * 2) * .06, -1);
  const charge = f.state === 'berubah';
  if ((!on && !charge) || (boltT -= dt) > 0) return;
  boltT = charge ? .04 : .13;
  const a = Math.random() * 6.3;
  spark('bolt', f.x + Math.cos(a) * .85, 1.1 + (f.air || 0) + Math.sin(a) * .9, { a: .55, b: .8, life: .14, rot: a });
  spark('puff', f.x + (Math.random() - .5) * 1.1, .2 + (f.air || 0), { a: .45, b: .1, life: .6, vy: 2.6, tint: Math.random() < .5 ? '#ff5a1f' : '#ffb06a', op: .8 });
}

function show3d(dt) {
  aura(dt);
  for (const [f, c, sh, k] of [[fight.me, oren, shades[0], 'me'], [fight.foe, foe, shades[1], 'foe']]) {
    const [p, rate] = poseOf(f, k === 'foe');
    c.pose(p, dt, rate, time);
    c.root.position.x = f.x; c.root.position.y = f.air || 0;
    // sedikit menghadap kamera supaya mukanya kelihatan
    const want = f.face > 0 ? -.55 : Math.PI + .55, cur = c.root.rotation.y;
    c.root.rotation.y = cur + (want - cur) * Math.min(1, dt * 16);
    sh.position.x = f.x; sh.scale.setScalar(c.size / (1 + (f.air || 0) * .3));
    flash[k] = Math.max(0, flash[k] - dt * 6);
    const m = f.move && MOVES[f.move], tell = f.state === 'serang' && f.t < f.slow + m.start;
    if (flash[k] > 0) c.glow('#ffffff', flash[k] * .9);
    else if (tell && k === 'foe' && m.heavy) c.glow('#ff2a10', .35 + Math.sin(time * 34) * .25);
    else if (m && m.skill) c.glow('#ff9a1f', .4);
    else if (f.armor > 0) c.glow('#ff6a10', .3);
    else if (f.state === 'berubah' && k === 'me') c.glow('#ff5a1f', .3 + Math.min(.6, f.t));
    else if (macan && k === 'me') c.glow('#ff2a08', .14 + Math.sin(time * 6) * .07);
    else c.glow('#000', 0);
    if (f.state === 'pusing' && Math.random() < dt * 9) spark('mini', f.x + Math.sin(time * 8) * .5, 2.1 * c.size, { a: .28, b: .34, life: .5, spin: 4, vy: .3 });
  }
  const f = fight.foe, m = f.move && MOVES[f.move], tell = mode === 'play' && f.state === 'serang' && m.heavy && f.t < f.slow + m.start;
  warn.visible = !!tell;
  if (tell) { const s = .62 + Math.sin(time * 26) * .08; warn.scale.set(s, s, 1); warn.position.set(f.x - f.face * .95, 1.75 * foe.size, .6); }
  shotsView(); skillFx(dt);
  const d = fight.drop;
  snack.visible = !!d && (d.t > 2 || Math.sin(time * 22) > -.3);   // berkedip sebelum hilang
  if (d) { snack.position.set(d.x, d.y + .5 + (d.y < .02 ? Math.abs(Math.sin(time * 4)) * .12 : 0), .75); snack.material.rotation = Math.sin(time * 3) * .12; }
  cheer = Math.max(0, cheer - dt);
  crowd.forEach(({ c, i }) => { c.position.y = 2.84 + (cheer > 0 ? Math.abs(Math.sin(time * 11 + i * 1.7)) * .32 : Math.max(0, Math.sin(time * 2 + i * 2)) * .04); c.rotation.z = Math.sin(time * 1.6 + i) * .05; });
  flags.forEach((g, i) => { g.position.y = Math.sin(time * 2.3 + i) * .025; });
}

/* percikan yang keluar terus selama jurus berjalan */
let fxT = 0;
function skillFx(dt) {
  const f = fight.me, m = f.state === 'serang' && MOVES[f.move];
  $('oren-lines').style.opacity = m && m.skill && mode !== 'shop' ? .9 : 0;
  if ((fxT -= dt) > 0) return;
  fxT = .035;
  for (const s of fight.shots) if (s.kind === 'bola' || s.kind === 'naga') spark('puff', s.x - s.dir * .5, s.y + (Math.random() - .5) * 1.1, { a: .5, b: .1, life: .4, vx: -s.dir * 2, vy: 1.4, tint: Math.random() < .5 ? '#ff8a1f' : '#ffd23f' });
  if (!m || !m.skill) return;
  if (f.move === 'seribu' && f.t > m.start && f.t < m.start + m.hit) spark('claw', f.x + f.face * (1 + Math.random() * 1.1), .7 + Math.random() * 1.1, { a: .7, b: 1.1, life: .16, rot: (f.face > 0 ? 0 : -1.6) + Math.random() * .9 });
  else if (f.move === 'raung' && f.t > m.start && f.t < m.start + m.hit) spark('ring', f.x + f.face * .5, 1.55, { a: .5, b: 7.5, life: .5 });
  else if (f.move === 'meteor' && f.air > .3) spark('puff', f.x + (Math.random() - .5) * .6, f.air + 1 + Math.random() * .6, { a: .75, b: .15, life: .4, vy: 1.5, tint: Math.random() < .5 ? '#ff6a1f' : '#ffd23f' });
  else if (f.t < m.start) { const a = Math.random() * 6.3; spark('mini', f.x + Math.cos(a) * 1.3, 1.1 + Math.sin(a) * 1.1, { a: .26, b: .08, life: .3, vx: -Math.cos(a) * 3.6, vy: -Math.sin(a) * 3.2 }); }
}

function view(dt) {
  const { me, foe: f } = fight, gap = Math.abs(f.x - me.x), ko = fight.over && slowT > 0;
  let x = (me.x + f.x) / 2, d = 6.4 + gap * .62 + Math.max(0, foe.size - 1) * 5, y = 1.62, look = 1.12;
  if (mode === 'menu') { x = me.x - 1.25; d = 5.9; look = 1.05; }
  else if (mode === 'shop') { x = -1.05; d = 8.6 + me.air * .6; look = 1.25 + me.air * .36; }
  else if (me.air > 1) { d = 9.5; look = 2; }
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
  const up = mode === 'play' && fight.ready;
  if (seen.up !== up) { seen.up = up; show('oren-ubah', up); if (up) { sound.warn(); buzz(40); } }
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
    const h = e.heavy, y = 1.15 + Math.random() * .35, side = e.o.face, claw = /cakar|jurus|seribu/.test(e.move), quick = e.multi && e.type === 'kena';
    flash[mine ? 'me' : 'foe'] = quick ? .5 : 1; stop = quick ? .02 : h ? .1 : .045; shake = Math.max(shake, h ? .75 : .28);
    spark('star', x - side * .3, y, { a: .5, b: h ? 2.3 : 1.35, life: .2, rot: Math.random() * 6 });
    if (claw) spark('claw', x - side * .15, y, { a: 1.1, b: 1.6, life: .26, rot: side > 0 ? Math.random() * .5 : -1.4 - Math.random() * .5 });
    for (let i = 0; i < (h ? 7 : 3); i++) spark('puff', x, y, { a: .12, b: .3, life: .5, vx: side * (1 + Math.random() * 4), vy: 1 + Math.random() * 3.5, g: 9, tint: mine ? '#f08a24' : '#e8ddd0' });
    sound.punch(h); if (h || mine) buzz(h ? 45 : 18); if (h && !mine) cheer = .9;
    if (e.type === 'ko') { stop = .16; slowT = 1.1; shake = 1.2; cheer = mine ? 0 : 5; pop('KO!', 'big', 1500); sound.ko(); buzz([60, 40, 120]); wait = 2.3; }
  } else if (e.type === 'tahan') { spark('star', x + f.face * .5, 1.2, { a: .3, b: .8, life: .16, tint: '#9fd4ff' }); stop = .03; sound.block(); }
  else if (e.type === 'sempurna') { pop('Tangkisan sempurna!', 'good'); stop = .13; spark('star', x + f.face * .5, 1.3, { a: .6, b: 2.4, life: .3, tint: '#aee3ff' }); sound.parry(); buzz(30); cheer = 1; }
  else if (e.type === 'jebol') { pop(mine ? 'Tangkisan jebol!' : 'Pertahanan jebol!', mine ? 'bad' : 'good'); shake = .7; sound.punch(true); }
  else if (e.type === 'jurus') { if (mode !== 'shop') pop(mine ? SKILLS.find(s => s.key === e.name).name + '!' : 'Awas, jurus!', mine ? 'good' : 'bad'); stop = .22; sound.power(); for (let i = 0; i < 8; i++) spark('puff', x, .2, { a: .3, b: 1, life: .5, vx: (i - 3.5) * 1.6, vy: .6, tint: '#ffe0b0' }); }
  else if (e.type === 'tembak') { if (e.s.kind === 'sandal') sound.swing(); else if (e.s.kind !== 'ikan') { sound.boom(); shake = .5; } }
  else if (e.type === 'pecah') {
    const s = e.s, big = s.kind === 'bola'; spark('puff', s.x, Math.max(.2, s.y), { a: big ? 1.5 : .3, b: big ? 5 : .9, life: big ? .45 : .3, tint: big ? '#ffb03a' : '#f0dcb8', op: .85 });
    if (big) { sound.boom(); for (let i = 0; i < 14; i++) spark('puff', s.x, s.y, { a: .5, b: .1, life: .7, vx: (Math.random() - .5) * 11, vy: Math.random() * 7, g: 10, tint: i % 2 ? '#ff6a1f' : '#ffd23f' }); }
  }
  else if (e.type === 'ubah') { pop('Berubah...', 'good', 700); sound.power(); shake = .35; slowT = 0; }
  else if (e.type === 'wujud') {
    const m = fight.me; dress(wearing(), true); flash.me = 1; stop = .14; shake = 1.1; cheer = 2.5; sound.boom(); buzz([40, 30, 90]);
    pop('Macan Kawah!', 'big', 1100);
    for (let i = 0; i < 3; i++) spark('ring', m.x, 1.2, { a: .4, b: 6 + i * 2.5, life: .4 + i * .15, tint: '#ff8a4a' });
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.3; spark('bolt', m.x + Math.cos(a) * 1.4, 1.2 + Math.sin(a) * 1.3, { a: 1, b: 1.5, life: .3, rot: a - 1.57, vx: Math.cos(a) * 5, vy: Math.sin(a) * 5 }); }
  }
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
  if (mode === 'menu' && !$('oren-shop').hidden && OUTFITS[look].form && (demo -= dt) <= 0) { dress(OUTFITS[look].key, !macan); demo = 2.4; flash.me = 1; $('outfit-name').textContent = macan ? OUTFITS[look].formName : OUTFITS[look].name; }   // pamer dua wujud
  if (mode === 'shop' && tab === 'skill') {   // demo jurus berulang
    fight.foe.hp = fight.foe.max; fight.foe.power = 0;
    if ((demo -= dt) <= 0 && fight.me.free) { fight.me.x = -.3; fight.foe.x = 2.3; fight.me.face = 1; fight.me.power = 1; fight.press('jurus'); demo = 3.1; }
    if (fight.me.free && demo > .5 && demo < 1.1 && !fight.shots.length) { fight.me.x += (-.3 - fight.me.x) * dt * 6; fight.foe.x += (2.3 - fight.foe.x) * dt * 6; }
    input.move = 0; input.guard = false; acc += dt;
    while (acc >= 1 / 120 && stop <= 0) { fight.step(input, 1 / 120); acc -= 1 / 120; const list = fight.events; fight.events = []; list.forEach(react); }
  }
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
    boom() { hiss(260, .35, .9, .7); tone(120, 32, .4, 'sine', .8); },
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
const KEYS = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowDown: 'guard', s: 'guard', l: 'guard', j: 'cakar', k: 'tendang', ' ': 'jurus', b: 'ubah' };
function down(k) {
  if (mode !== 'play') return;
  if (k === 'ubah') { fight.change(); return; }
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
  $('oren-shop-open').onclick = () => { sound.init(); openTab('outfit'); screens('shop'); };
  $('outfit-code').onclick = () => { $('code-msg').textContent = ''; $('code-input').value = ''; screens('code'); };
  $('code-form').onsubmit = redeem; $('code-back').onclick = () => { $('code-input').blur(); screens('shop'); };
  $('tab-outfit').onclick = () => openTab('outfit'); $('tab-skill').onclick = () => openTab('skill');
  $('oren-shop-close').onclick = () => { dress(wearing()); menu(); };
  $('outfit-prev').onclick = () => flip(-1); $('outfit-next').onclick = () => flip(1); $('outfit-get').onclick = takeItem;
  $('oren-pause').onclick = pause;
  $('oren-resume').onclick = () => { goFull(); sound.init(); mode = resumeTo; show('oren-paused', false); last = performance.now(); };
  $('oren-mute').onclick = () => { sound.toggle(); $('oren-mute').setAttribute('aria-pressed', sound.on); };
  $('oren-mute').setAttribute('aria-pressed', sound.on);
  document.querySelectorAll('#box-oren [data-exit]').forEach(b => { b.onclick = leaveStage; });
}

/* ---------- Alur ---------- */
let resumeTo = 'play', top = 0;
function setup(n, from = { hp: 100, power: 0 }) {
  level = n; fight = new Fight(n, from.hp, from.power, Math.floor(Math.random() * 1e9), using());
  dress(wearing()); fight.canForm = !!OUTFITS.find(o => o.key === wearing()).form; show('oren-ubah', false);
  const key = fight.spec.key;
  Object.values(rivals).forEach(c => { c.root.visible = false; });
  if (!rivals[key]) { rivals[key] = buildCat(key); scene.add(rivals[key].root); }
  foe = rivals[key]; foe.root.visible = true; foe.root.rotation.y = Math.PI + .55; oren.root.rotation.y = -.55;
  acc = stop = slowT = shake = 0; seen = {}; flash.me = flash.foe = 0; fx.forEach(e => { e.t = e.life; }); release();
  $('oren-pop').className = '';
}
function screens(name) { for (const n of ['menu', 'end', 'paused', 'shop', 'code']) show('oren-' + n, name === n); show('outfit-code', name === 'shop'); show('oren-hud', name === 'hud' || name === 'paused'); }
function menu() {
  setup(0); mode = 'menu'; fight.me.x = 1; foe.root.visible = false; shades[1].visible = false; fight.foe.x = 5;
  cam.x = -.25; cam.d = 5.9; $('oren-record').textContent = read('oren-best', 0) + ' lawan'; $('oren-points').textContent = points().toLocaleString('id-ID'); screens('menu');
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
  const gain = won ? reward(level, fight.me.hp) : 0;
  if (gain) write('oren-points', points() + gain);
  $('oren-gain').textContent = won ? `+${gain} point, total ${points().toLocaleString('id-ID')}` : `Point kamu ${points().toLocaleString('id-ID')}`;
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
export const debug = { dress, OUTFITS, get fight() { return fight; }, get mode() { return mode; }, get info() { return renderer.info.render; }, begin, down, held, tick, draw() { renderer.render(scene, camera); renderer.getContext().finish(); } };
