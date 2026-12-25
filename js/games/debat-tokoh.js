/* Debat Jalanan (parodi): daftar petarung dan gambar bajunya. Badan, tulang, dan gerak dipinjam dari sarung-tokoh.js.
   Bentuknya dipahat oleh: MODUL=... SUMBER=debat node tools/sarung-tokoh.mjs [id ...] */
import * as T from '../vendor/three.module.min.js';
import { muat, rakit, gerak, IDX } from './sarung-tokoh.js?v=2';

export const TOKOH = [
  { id: 'prabowo', nama: 'Prabowo', sipit: .26, ramah: .3, skala: 1.06, kulit: '#cf9468', kepala: 'bulat', tembem: 1, garis: .9, K: [.19, .16, .182, .182, .118, .148, .975, .07], mata: .042, hidung: [1.35, 1.1, .5], mulut: 1.12, bibir: .9, kantong: 1, turunMulut: .012, tebalAlis: 1.1, rambut: 'pendek', warnaRambut: '#77726e', warnaAlis: '#4a4240', topi: 'peci', warnaTopi: '#17171c', badan: 'gendut', baju: 'kemeja', saku: 2, warnaBaju: '#8fc7ee', aksenBaju: '#6fa9d6', celana: 'panjang', warnaCelana: '#2b2f3a', sepatu: '#1d1a1a', sandal: '#1d1a1a' },
  { id: 'anies', nama: 'Anies', sipit: .08, ramah: .24, skala: 1.05, kulit: '#c48a5e', kepala: 'lonjong', garis: .55, K: [.17, .18, .174, .138, .124, .138, .968, .052], mata: .046, hidung: [1.1, 1.1, .8], mulut: 1.1, bibir: 1, dahi: .016, volume: .7, turunMulut: .008, tebalAlis: 1.1, rambut: 'pendek', warnaRambut: '#1b1614', topi: 'peci', warnaTopi: '#17171c', kacamata: .68, badan: 'biasa', baju: 'jaket', formal: 1, warnaBaju: '#1f2c4d', aksenBaju: '#1f2c4d', celana: 'panjang', warnaCelana: '#1b2541', sepatu: '#3a2217', sandal: '#3a2217' },
  { id: 'ganjar', nama: 'Ganjar', sipit: .16, ramah: .26, senyum: .25, skala: 1.09, kulit: '#c98f63', kepala: 'kotak', garis: .85, K: [.17, .182, .174, .143, .134, .14, .962, .046], mata: .043, hidung: [1.15, 1.25, 1], mulut: 1.25, bibir: 1, dagu: 1.1, dahi: .012, turunMulut: .014, tebalAlis: 1.15, rambut: 'sapu', warnaRambut: '#eceae6', warnaAlis: '#3a3230', badan: 'biasa', baju: 'kemeja', gulung: 1, saku: 1, warnaBaju: '#1d1d22', aksenBaju: '#c8202a', celana: 'panjang', warnaCelana: '#2d3f63', sepatu: '#f0eee8', sandal: '#c8202a' },
  { id: 'jokowi', nama: 'Jokowi', sipit: .24, ramah: .36, senyum: .3, skala: 1.03, kulit: '#b97d51', kepala: 'lonjong', garis: .9, K: [.164, .176, .172, .122, .132, .132, .966, .046], mata: .041, hidung: [1.3, 1.05, .4], mulut: 1.35, bibir: 1.5, kempot: .42, turunMulut: .01, dagu: 1, dahi: .008, volume: .55, tebalAlis: .95, rambut: 'rapi', warnaRambut: '#1d1816', badan: 'kurus', baju: 'kemeja', gulung: 1, saku: 1, warnaBaju: '#f6f5f0', aksenBaju: '#d9d8d2', celana: 'panjang', warnaCelana: '#1c1c22', sepatu: '#26262c', sandal: '#f2f2ee' },
  /* bala bantuan, tidak bisa dipilih */
  { id: 'teddy', nama: 'Mayor Teddy', bantuan: 1, sipit: .22, ramah: 0, skala: 1.1, kulit: '#c88f62', kepala: 'kotak', mata: .044, hidung: [1.05, 1.1, .8], tebalAlis: 1.3, rambut: 'pendek', warnaRambut: '#17120f', topi: 'baret', warnaTopi: '#a3202a', badan: 'kekar', baju: 'kemeja', gulung: 1, saku: 2, warnaBaju: '#5d6b3c', aksenBaju: '#39431f', celana: 'panjang', warnaCelana: '#4a5630', sepatu: '#17151a', sandal: '#17151a' },
  { id: 'zetsu', nama: 'Zetsu Putih', bantuan: 1, segi: 5200, mata: .043, sipit: .3, ramah: -.3, skala: .98, kulit: '#efeee6', kepala: 'biasa', rambut: 'plontos', warnaRambut: '#e2e1d6', badan: 'kurus', baju: 'kaos', gambar: 'polos', warnaBaju: '#ffffff', aksenBaju: '#dddddd', celana: 'panjang', warnaCelana: '#f7f7f4', sandal: '#e4e4de' },
];
export const tokoh = id => TOKOH.find(t => t.id === id) || TOKOH[0];

/* baju: setengah kiri kanvas tampak depan, kanan tampak belakang; ukurannya sama dengan motif() di sarung-tokoh.js */
function kainBaju(o) {
  const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), Y = y => H - y / 1.35 * H, X = x => 256 + x * 426;
  g.fillStyle = o.warnaBaju; g.fillRect(0, 0, W, H); g.fillStyle = o.aksenBaju; g.globalAlpha = .55; g.fillRect(X(-.019), Y(.79), 1.5, 180); g.fillRect(X(.019), Y(.79), 1.5, 180); g.globalAlpha = 1;
  for (let i = 0; i < 6; i++) { g.fillStyle = o.aksenBaju; g.beginPath(); g.arc(X(0), Y(.745 - i * .062), 2.7, 0, 7); g.fill(); }
  g.fillStyle = '#fff'; g.fillRect(0, H - 12, 12, 12); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
const kain = {};
export const ambil = (id, halus) => muat('../debat/' + id, halus);
export function buat(o, geo, bayang) { const a = rakit({ ...o, id: 'debat-' + o.id, sarung: 'hijau' }, geo, bayang); if (o.baju === 'kemeja') a.u.map.value = kain[o.id] || (kain[o.id] = kainBaju(o)); return a; }
/* mata lebih sipit dan alis lebih ramah daripada bocah; saat menyerang (galak) alisnya kembali menukik */
export function gerakkan(a, s, dt) { a.b.mulut.position.z = a.rest[IDX.mulut].z; gerak(a, s, dt); const o = a.o, g = s.aksi && s.aksi !== 'gaya' ? 0 : 1; a.b.kelopak.rotation.x = Math.min(1.02, a.b.kelopak.rotation.x + o.sipit * (g ? 1 : .6)); a.b.alisKa.rotation.z += o.ramah * g; a.b.alisKi.rotation.z -= o.ramah * g; if (g && o.senyum) { a.b.mulut.position.y -= o.senyum * .036; a.b.mulut.position.z += .007; a.b.mulut.scale.x = 1.12; } }

/* ---------- Pose tambahan di atas pose bawaan: pukulan, tangkis, lompat, dan pasang jurus ---------- */
const jam = (K, t) => { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], u = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0] || 1))), k = u * u * (3 - 2 * u); return a.slice(1).map((v, n) => v + (b[n + 1] - v) * k); };
const lebar = { pahaKax: -.45, lututKax: .5, kakiKax: -.05, pahaKix: .42, lututKix: .4, kakiKix: -.2 };
function pose(aksi, t, lama) {
  const u = Math.max(0, Math.min(1, t / (lama || .4)));
  switch (aksi) {
    case 'pukul1': case 'pukul2': { const [k, tw] = jam([[0, 0, 0], [.2, -.35, -.35], [.4, 1, .75], [.65, .9, .65], [1, 0, 0]], u), q = aksi === 'pukul1' ? 1 : -1, M = q > 0 ? 'Ka' : 'Ki', N = q > 0 ? 'Ki' : 'Ka'; return { ...lebar, daday: tw * q, pingguly: tw * q * .35, ['bahu' + M + 'x']: -.75 - .8 * k, ['bahu' + M + 'z']: q * .38, ['siku' + M + 'x']: -1.75 + 1.7 * Math.max(0, k), ['bahu' + N + 'x']: -.75, ['bahu' + N + 'z']: -q * .35, ['siku' + N + 'x']: -1.9, dadax: .12, kepalay: -tw * q * .8, y: -.05 }; }
    case 'pukul3': { const [k, ln] = jam([[0, 0, 0], [.22, -.3, .1], [.42, 1, -.4], [.66, .95, -.36], [1, 0, 0]], u); return { pahaKax: -.2 - 1.45 * k, lututKax: k < 0 ? 1.4 : 1.1 - 1.05 * k, kakiKax: -.1, pahaKix: .12 + .1 * k, lututKix: .28, guling: ln, bahuKax: .3 * k, bahuKaz: .3, sikuKax: -1, bahuKix: -.9, bahuKiz: -.4, sikuKix: -1.5, kepalax: -ln * .5, y: -.03 }; }
    case 'tangkis': return { ...lebar, bahuKax: -1.25, bahuKaz: .25, bahuKay: .35, sikuKax: -1.75, bahuKix: -1.3, bahuKiz: -.25, bahuKiy: -.35, sikuKix: -1.65, perutx: .22, dadax: .1, kepalax: .02, y: -.09 };
    case 'lompat': return { pahaKax: -1.05, lututKax: 1.35, pahaKix: -.35, lututKix: 1.1, bahuKax: -.9, bahuKaz: -.1, sikuKax: -.7, bahuKix: -.6, bahuKiz: .1, sikuKix: -.8 };
    case 'sawit': case 'papan': { const [k] = jam([[0, 0], [.3, -.6], [.5, 1], [.8, 1], [1, 0]], u); return { ...lebar, bahuKax: -1.6 - k * .9, bahuKix: -1.6 - k * .9, bahuKaz: .3, bahuKiz: -.3, sikuKax: -.5, sikuKix: -.5, y: -.12 + .1 * k, dadax: -.08 * k }; }
    case 'teddy': case 'mbg': case 'banteng': case 'zetsu': { const [k] = jam([[0, 0], [.28, -.5], [.45, 1], [.85, 1], [1, 0]], u); return { ...lebar, bahuKax: k < 0 ? 2.4 * k : -1.55 * k, bahuKaz: .36, sikuKax: k < 0 ? -1.2 : -1.2 + 1.15 * k, bahuKix: -.2, bahuKiz: -.28, bahuKiy: .5, sikuKix: -1.35, daday: .5 * k, kepalay: -.4 * k, y: -.05 }; }
    case 'banjir': case 'tol': { const [k] = jam([[0, 0], [.35, -1], [.55, 1], [.85, .9], [1, 0]], u); return { ...lebar, bahuKax: -1.5 + 1.3 * Math.min(0, k), bahuKix: -1.5 + 1.3 * Math.min(0, k), bahuKaz: .3, bahuKiz: -.3, sikuKax: -.5 + .4 * k, sikuKix: -.5 + .4 * k, dadax: .3 * k, perutx: .16 * k, kepalax: -.2 * k, y: -.05 }; }
    case 'dvd': case 'sepeda': { const n = aksi === 'dvd' ? 3 : 1, v = (u * n) % 1, [k, tw] = jam([[0, -.4, -.4], [.35, 1, .7], [.7, .9, .6], [1, -.2, -.2]], v); return { ...lebar, daday: tw, bahuKax: k < 0 ? -2.2 : -2.2 + .7 * k, bahuKaz: .35, sikuKax: -1.4 + 1.3 * Math.max(0, k), bahuKix: -.4, bahuKiz: -.4, sikuKix: -1.1, kepalay: -tw * .8, y: -.05 }; }
  }
  return null;
}
const EKSTRA = { merah: 'gertak', gorong: 'ngilang' };
/* s: { aksi, t, lama, lari, fase, arahZ, udara } */
export function peragakan(a, s, dt) {
  const q = pose(s.udara && !s.aksi ? 'lompat' : s.aksi, s.t, s.lama), asli = EKSTRA[s.aksi] || (q ? 'peci' : s.aksi), W = a.w || (a.w = { v: 0, p: {}, c: {} }); gerakkan(a, { ...s, aksi: q ? '' : asli, lari: s.aksi || s.udara ? 0 : s.lari }, dt);
  if (q) { W.v = Math.min(1, W.v + dt * 16); W.p = q; } else W.v = Math.max(0, W.v - dt * 9); if (!W.v) { W.c = {}; return; }
  const k = 1 - Math.exp(-dt * 36); for (const n in W.p) { W.c[n] = W.c[n] === undefined ? W.p[n] : W.c[n] + (W.p[n] - W.c[n]) * k; if (n === 'y') a.b.pinggul.position.y += W.c.y * W.v; else if (n === 'guling') a.b.pinggul.rotation.x += W.c.guling * W.v; else { const b = a.b[n.slice(0, -1)], s1 = n.at(-1); b.rotation[s1] += (W.c[n] - b.rotation[s1]) * W.v; } }
  if (q && s.aksi && s.aksi !== 'tangkis') { a.b.alisKa.rotation.z = -.3; a.b.alisKi.rotation.z = .3; }
}
/* rambut merah: titik rambut dikenali dari kilapnya */
export function siapMerah(a) { const g = a.mesh.geometry = a.mesh.geometry.clone(), w = g.attributes.warna, f = g.attributes.sifat, n = w.count, A = new Float32Array(n * 4), B = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const v = [w.getX(i), w.getY(i), w.getZ(i), w.getW(i)]; A.set(v, i * 4); B.set(Math.round(f.getY(i) * 255) === 133 ? [v[0] * 1.05, v[0] * .07, v[0] * .05, v[3]] : v, i * 4); } a.warna = [new T.BufferAttribute(A, 4), new T.BufferAttribute(B, 4)]; g.setAttribute('warna', a.warna[0]); }
export const merahkan = (a, on) => { if (a.warna) a.mesh.geometry.setAttribute('warna', a.warna[on ? 1 : 0]); };
