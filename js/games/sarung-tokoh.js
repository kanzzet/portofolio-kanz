/* Sarung Fight: para bocah. Bentuknya sudah dipahat lebih dulu oleh tools/sarung-tokoh.mjs dan disimpan di
   assets/sarung, jadi di HP tinggal diunduh. Di sini: tulang, bahan, wajah, dan gerakan. Kaki di y=0, menghadap +z. */
import * as T from '../vendor/three.module.min.js';

/* ---------- Tulang: nama, induk, letak ---------- */
export const TULANG = [
  ['pinggul', -1, 0, .46, 0], ['perut', 0, 0, .555, 0], ['dada', 1, 0, .665, 0], ['kepala', 2, 0, .835, -.005],
  ['bahuKa', 2, -.128, .752, 0], ['sikuKa', 4, -.236, .649, 0], ['tanganKa', 5, -.336, .554, .008], ['bahuKi', 2, .128, .752, 0], ['sikuKi', 7, .236, .649, 0], ['tanganKi', 8, .336, .554, .008],
  ['pahaKa', 0, -.076, .43, 0], ['lututKa', 10, -.08, .25, .006], ['kakiKa', 11, -.082, .07, -.012], ['pahaKi', 0, .076, .43, 0], ['lututKi', 13, .08, .25, .006], ['kakiKi', 14, .082, .07, -.012],
  ['alisKa', 3, -.072, 1.128, .16], ['alisKi', 3, .072, 1.128, .16], ['kelopak', 3, 0, 1.052, .101], ['mataKa', 3, -.07, 1.052, .101], ['mataKi', 3, .07, 1.052, .101], ['mulut', 3, 0, .953, .165], ['rambut', 3, 0, 1.17, -.03]
];
export const IDX = Object.fromEntries(TULANG.map((b, i) => [b[0], i]));

/* ---------- Daftar bocah. kuat, gesit, tahan: 1 sampai 5 ---------- */
const PLAID = { hijau: ['#1f6b4a', '#0f3b2b', '#f1e6c4', '#d8a83a'], merah: ['#a3262b', '#4d1116', '#f2dfc0', '#e0a63c'], biru: ['#27508f', '#132a52', '#e8ecf2', '#7fb3e0'], ungu: ['#5b3a86', '#2c1a48', '#efe2f4', '#d9a0d0'], cokelat: ['#80502b', '#3f2514', '#f0dcb8', '#d58a3a'], hitam: ['#2a2d34', '#101216', '#cfd3d8', '#b0312c'] };
export const TOKOH = [
  { id: 'ucok', nama: 'Ucok', harga: 0, kuat: 3, gesit: 3, tahan: 3, skala: 1, kata: 'Jagoan RT 03, lututnya selalu lecet.', kulit: '#c98a5c', kepala: 'biasa', rambut: 'jambul', warnaRambut: '#1d1412', baju: 'kaos', warnaBaju: '#d8352b', aksenBaju: '#fff3dc', gambar: 'dada', celana: 'pendek', warnaCelana: '#2b4f8c', sandal: '#2fa35a', plester: 1, sarung: 'merah' },
  { id: 'adit', nama: 'Adit', harga: 0, kuat: 2, gesit: 4, tahan: 3, skala: .98, kata: 'Pulang ngaji langsung ke lapangan.', kulit: '#d39a6c', kepala: 'biasa', rambut: 'pendek', warnaRambut: '#1a1210', topi: 'peci', warnaTopi: '#1c1c22', baju: 'koko', warnaBaju: '#f4f1e8', aksenBaju: '#2b8a63', gambar: 'bordir', celana: 'sarung', motif: 'hijau', warnaCelana: '#ffffff', sandal: '#6b4226', sarung: 'hijau' },
  { id: 'gembul', nama: 'Gembul', harga: 0, kuat: 4, gesit: 1, tahan: 5, skala: 1, kata: 'Susah dijatuhkan, apalagi habis buka puasa.', kulit: '#d9a074', kepala: 'bulat', rambut: 'mangkok', warnaRambut: '#211512', badan: 'gendut', baju: 'singlet', warnaBaju: '#f5bf2b', aksenBaju: '#e8891c', gambar: 'polos', celana: 'pendek', motif: 'biru', warnaCelana: '#ffffff', sandal: '#d8352b', sarung: 'biru' },
  { id: 'kiki', nama: 'Kiki', harga: 120, kuat: 2, gesit: 5, tahan: 2, skala: .97, kata: 'Kurus, kribo, dan larinya kencang.', kulit: '#9a6240', kepala: 'lonjong', rambut: 'kribo', warnaRambut: '#17100f', badan: 'kurus', baju: 'kaos', warnaBaju: '#2f7fd8', aksenBaju: '#ffffff', gambar: 'jersey', angka: '10', celana: 'pendek', warnaCelana: '#f2f2ee', sandal: '#f0a020', sarung: 'ungu' },
  { id: 'dul', nama: 'Dul', harga: 160, kuat: 3, gesit: 3, tahan: 4, skala: .97, kata: 'Kacamatanya tebal, sabetannya lebih tebal.', kulit: '#c48a60', kepala: 'biasa', rambut: 'pendek', warnaRambut: '#1a1210', topi: 'peciPutih', warnaTopi: '#f3efe4', baju: 'koko', warnaBaju: '#3f8f6a', aksenBaju: '#f0dfa8', gambar: 'bordir', celana: 'panjang', warnaCelana: '#2b2c33', sandal: '#8a5a34', kacamata: 1, selempang: 'cokelat', sarung: 'cokelat' },
  { id: 'jaja', nama: 'Jaja', harga: 220, kuat: 3, gesit: 4, tahan: 3, skala: 1.02, kata: 'Rambutnya kaku, tekadnya lebih kaku.', kulit: '#d6a078', kepala: 'lonjong', rambut: 'jabrik', warnaRambut: '#5a2f17', baju: 'hoodie', warnaBaju: '#f07a24', aksenBaju: '#ffffff', gambar: 'polos', celana: 'pendek', warnaCelana: '#3b4350', sandal: '#2b2c33', sarung: 'hitam' },
  { id: 'plontos', nama: 'Plontos', harga: 260, kuat: 4, gesit: 3, tahan: 3, skala: .96, kata: 'Ompong satu, nyalinya utuh.', kulit: '#b9794e', kepala: 'bulat', rambut: 'plontos', warnaRambut: '#5d4032', baju: 'singlet', warnaBaju: '#f6f4ec', aksenBaju: '#d9d4c6', gambar: 'polos', celana: 'pendek', motif: 'merah', warnaCelana: '#ffffff', sandal: '#2f7fd8', ompong: 1, sarung: 'merah' },
  { id: 'udin', nama: 'Udin', harga: 300, kuat: 3, gesit: 3, tahan: 5, skala: 1, kata: 'Topinya terbalik, akalnya tidak.', kulit: '#cf9569', kepala: 'biasa', rambut: 'pendek', warnaRambut: '#2a1a14', topi: 'topi', warnaTopi: '#e5b32d', baju: 'kaos', warnaBaju: '#f3efe4', aksenBaju: '#2f9a8c', gambar: 'garis', celana: 'pendek', warnaCelana: '#5f6b3a', sandal: '#d8352b', bintik: 1, sarung: 'hijau' },
  { id: 'ninja', nama: 'Ninja Sarung', harga: 420, kuat: 3, gesit: 5, tahan: 3, skala: .98, kata: 'Tidak ada yang tahu ini anak siapa.', kulit: '#c98f66', kepala: 'biasa', rambut: 'plontos', warnaRambut: '#1a1210', topi: 'ninja', motifTopi: 'hitam', warnaTopi: '#ffffff', baju: 'kaos', warnaBaju: '#272a33', aksenBaju: '#b0312c', gambar: 'polos', celana: 'panjang', warnaCelana: '#1e2028', sandal: '#b0312c', selempang: 'hitam', sarung: 'hitam' },
  { id: 'jago', nama: 'Bang Jago', harga: 650, kuat: 5, gesit: 2, tahan: 5, skala: 1.2, kata: 'Katanya cuma lewat, tahu-tahu ikut main.', kulit: '#c08257', kepala: 'kotak', rambut: 'belah', warnaRambut: '#d9a441', badan: 'kekar', baju: 'jaket', warnaBaju: '#26282f', aksenBaju: '#d8352b', gambar: 'polos', celana: 'panjang', warnaCelana: '#38567f', sandal: '#1f2024', kumis: 1, sarung: 'hitam' },
  { id: 'hansip', nama: 'Pak Hansip', harga: -1, kuat: 5, gesit: 5, tahan: 5, skala: 1.36, kata: 'Bubar, bubar!', kulit: '#b87b52', kepala: 'kotak', rambut: 'pendek', warnaRambut: '#1a1210', topi: 'helm', warnaTopi: '#2f5a3c', badan: 'gendut', baju: 'koko', warnaBaju: '#4d7a4a', aksenBaju: '#4d7a4a', gambar: 'polos', celana: 'panjang', warnaCelana: '#2f4a34', sandal: '#2b2018', kumis: 1, selempang: 'biru', sarung: 'hitam' }
];
export const tokoh = id => TOKOH.find(t => t.id === id) || TOKOH[0];

/* ---------- Kain kotak-kotak ---------- */
const cache = {};
export function kotak(g, x, y, w, h, nama, s = 64) {   // melukis motif sarung di kanvas
  const [a, b, c, d] = PLAID[nama]; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = a; g.fillRect(x, y, w, h);
  for (const [o, l, k, q] of [[0, .42, b, .62], [.12, .05, c, .9], [.27, .05, c, .5], [.62, .16, d, .55], [.84, .035, c, .8]]) { g.fillStyle = k; g.globalAlpha = q * .72; for (let i = x - s; i < x + w + s; i += s) g.fillRect(i + o * s, y, l * s, h); for (let i = y - s; i < y + h + s; i += s) g.fillRect(x, i + o * s, w, l * s); }
  g.globalAlpha = 1; g.restore();
}
export function kain(nama, u = 1, v = 1) { const k = nama + u + v; if (cache[k]) return cache[k]; const c = document.createElement('canvas'); c.width = c.height = 128; kotak(c.getContext('2d'), 0, 0, 128, 128, nama, 128); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.repeat.set(u, v); return (cache[k] = t); }
/* gambar di baju: setengah kiri tampak depan, setengah kanan tampak belakang. 1 satuan = 426 x 379 titik */
function motif(o) {
  const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), Y = y => H - y / 1.35 * H, X = (x, b) => (b ? 768 : 256) + x * 426; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); const rel = o.aksenBaju, band = (y0, y1, k) => { g.fillStyle = k; g.fillRect(0, Y(y1), W, Y(y0) - Y(y1)); };
  const base = o.warnaBaju; g.fillStyle = base; g.fillRect(0, Y(.84), W, Y(o.baju === 'koko' ? .33 : .4) - Y(.84));
  if (o.gambar === 'dada') { band(.6, .665, rel); band(.575, .588, rel); } else if (o.gambar === 'garis') for (let y = .42; y < .84; y += .072) band(y, y + .034, rel);
  else if (o.gambar === 'jersey') { g.fillStyle = rel; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '400 46px "Dela Gothic One", sans-serif'; g.fillText(o.angka, X(0, 0), Y(.61)); g.font = '400 74px "Dela Gothic One", sans-serif'; g.fillText(o.angka, X(0, 1), Y(.62)); band(.455, .475, rel); for (const b of [0, 1]) for (const s of [-1, 1]) { g.save(); g.translate(X(s * .15, b), Y(.75)); g.rotate(s * .78); g.fillRect(-60, -7, 120, 5); g.fillRect(-60, 3, 120, 5); g.restore(); } }
  else if (o.gambar === 'bordir') { g.fillStyle = rel; for (const s of [-1, 1]) g.fillRect(X(s * .031, 0) - 3, Y(.8), 6, 150); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { g.save(); g.translate(X(s * .055, 0), Y(.77 - i * .042)); g.rotate(PI / 4); g.fillRect(-4, -4, 8, 8); g.restore(); } g.fillStyle = '#0002'; g.fillRect(X(0, 0) - 1, Y(.8), 2, 150); g.fillStyle = '#e9e2cf'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(X(0, 0), Y(.765 - i * .065), 4.5, 0, 7); g.fill(); } }
  if (o.motif) kotak(g, 0, Y(o.celana === 'sarung' ? .4 : .4), W, H, o.motif, o.celana === 'sarung' ? 84 : 50); if (o.motifTopi || o.selempang) kotak(g, 0, 0, W, Y(.86), o.motifTopi || o.selempang, 60); if (o.celana === 'sarung') { g.fillStyle = '#0002'; g.fillRect(X(.045, 0), Y(.36), 3, 200); }
  g.fillStyle = '#fff'; g.fillRect(0, H - 12, 12, 12); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
const PI = Math.PI;

/* ---------- Bahan: cahaya dihitung sendiri supaya ringan dan warnanya terjaga ---------- */
export const CAHAYA = { arah: new T.Vector3(-.45, .8, .5).normalize(), kunci: new T.Color('#fff0dc'), langit: new T.Color('#6d86c9'), tanah: new T.Color('#6b4a3c'), tepi: new T.Color('#9fc4ff') };
const VS = `
#include <common>
#include <skinning_pars_vertex>
attribute vec4 warna; attribute vec4 sifat; varying vec3 vC; varying vec3 vN; varying vec3 vV; varying vec4 vS; varying vec2 vU;
void main() {
  #include <skinbase_vertex>
  vec3 objectNormal = normal; vec3 transformed = position;
  #include <skinnormal_vertex>
  #include <skinning_vertex>
  vec4 w = modelMatrix * vec4(transformed, 1.); vN = mat3(modelMatrix) * objectNormal; vV = cameraPosition - w.xyz; vC = warna.rgb * warna.rgb * (warna.rgb * .305 + .695); vS = vec4(sifat.xyz, warna.a); vU = uv; gl_Position = projectionMatrix * viewMatrix * w;
}`, FS = `
uniform sampler2D map; uniform vec3 arah, kunci, langit, tanah, tepi, kilat; uniform float terang, samar; varying vec3 vC; varying vec3 vN; varying vec3 vV; varying vec4 vS; varying vec2 vU;
void main() {
  if (samar > 0. && mod(floor(gl_FragCoord.x) + floor(gl_FragCoord.y), 2.) < 1.) discard;
  vec3 N = normalize(vN), V = normalize(vV), A = vC * mix(vec3(1.), texture2D(map, vU).rgb, vS.z); float skin = vS.x, gloss = vS.y, ao = vS.w, nl = dot(N, arah);
  float wrap = mix(.18, .42, skin), d = clamp((nl + wrap) / (1. + wrap), 0., 1.); d = d * d * (3. - 2. * d); vec3 lit = kunci * terang * d * mix(.55, 1., ao);
  lit += kunci * terang * skin * vec3(.3, .1, .06) * smoothstep(-.35, .12, nl) * (1. - smoothstep(.12, .6, nl));
  lit += mix(tanah, langit, N.y * .5 + .5) * ao * .92; float f = pow(1. - max(dot(N, V), 0.), 3.); lit += tepi * f * smoothstep(-.35, .5, dot(N, normalize(vec3(.35, .7, -.9)))) * (.5 + .5 * ao) * 1.5;
  vec3 H = normalize(arah + V); float s = pow(max(dot(N, H), 0.), mix(9., 90., gloss)) * gloss * gloss * 1.5; vec3 c = A * lit + kunci * terang * s * ao; c += tepi * gloss * f * .25;
  c = mix(c, vec3(1., .93, .82) * 1.4, kilat.x); c = c * (1. + c * .12) / (1. + c * .42); gl_FragColor = vec4(c, 1.);
  #include <colorspace_fragment>
}`;
let putih; const white = () => putih || (putih = (() => { const t = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); t.needsUpdate = true; return t; })());
function bahan(map) { return new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { map: { value: map || white() }, arah: { value: CAHAYA.arah }, kunci: { value: CAHAYA.kunci }, langit: { value: CAHAYA.langit }, tanah: { value: CAHAYA.tanah }, tepi: { value: CAHAYA.tepi }, kilat: { value: new T.Vector3() }, terang: { value: 1.5 }, samar: { value: 0 } } }); }

/* ---------- Mengunduh ---------- */
let sandi; const files = {};
export async function buka(url) {   // berkas: panjang kepala, kepala JSON, lalu isi yang dimampatkan meshopt
  const [{ MeshoptDecoder: M }, buf] = await Promise.all([sandi || (sandi = import('../vendor/meshopt_decoder.module.js')), fetch(url).then(r => { if (!r.ok) throw new Error(url); return r.arrayBuffer(); })]); await M.ready;
  const n = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), base = 4 + n, out = {};
  for (const k in head.isi) { const [mode, count, stride, off, len] = head.isi[k], u = new Uint8Array(count * stride); M.decodeGltfBuffer(u, count, stride, new Uint8Array(buf, base + off, len), mode === 'v' ? 'ATTRIBUTES' : 'TRIANGLES'); out[k] = u.buffer; } return { head, isi: out };
}
const VER = '?v=1', jalur = f => new URL('../../assets/sarung/' + f + VER, import.meta.url);
function geometri({ head, isi }) {
  const g = new T.BufferGeometry(), v = isi.v, I8 = new T.InterleavedBuffer(new Int8Array(v), 32), U8 = new T.InterleavedBuffer(new Uint8Array(v), 32), S16 = new T.InterleavedBuffer(new Int16Array(v), 16), U16 = new T.InterleavedBuffer(new Uint16Array(v), 16);
  /* posisi disimpan 1/16384 m supaya ringkas; skala dipulihkan lewat matriks ikat */
  const n = v.byteLength / 32, P = new Float32Array(n * 3), src = new Int16Array(v); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) P[i * 3 + k] = src[i * 16 + k] / 16384;
  g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.InterleavedBufferAttribute(I8, 3, 8, true)); g.setAttribute('warna', new T.InterleavedBufferAttribute(U8, 4, 12, true)); g.setAttribute('sifat', new T.InterleavedBufferAttribute(U8, 4, 16, true)); g.setAttribute('uv', new T.InterleavedBufferAttribute(U16, 2, 10, true)); g.setAttribute('skinIndex', new T.InterleavedBufferAttribute(U8, 4, 24)); g.setAttribute('skinWeight', new T.InterleavedBufferAttribute(U8, 4, 28, true)); void S16;
  g.setIndex(new T.BufferAttribute(new Uint16Array(isi.i), 1)); g.boundingSphere = new T.Sphere(new T.Vector3(0, .6, 0), 1.1); g.userData = head; return g;
}
export const muat = (id, halus) => { const f = id + (halus ? '-halus' : '') + '.bin'; return files[f] || (files[f] = buka(jalur(f)).then(geometri).catch(e => { delete files[f]; throw e; })); };

/* ---------- Merakit satu bocah ---------- */
const maps = {};
export function rakit(o, geo, bayang = true) {
  const bones = TULANG.map(([n, p, x, y, z]) => { const b = new T.Bone(); b.name = n; const q = p < 0 ? [0, 0, 0] : TULANG[p].slice(2); b.position.set(x - q[0], y - q[1], z - q[2]); return b; }); TULANG.forEach(([, p], i) => { if (p >= 0) bones[p].add(bones[i]); });
  const m = new T.SkinnedMesh(geo, bahan(maps[o.id] || (maps[o.id] = motif(o)))); m.add(bones[0]); m.updateMatrixWorld(true); m.bind(new T.Skeleton(bones)); bones[IDX.kepala].position.y -= .03; m.castShadow = bayang; m.frustumCulled = false; const root = new T.Group(); root.add(m); m.scale.setScalar(o.skala);
  const rest = bones.map(b => b.position.clone()), a = { o, root, mesh: m, b: Object.fromEntries(TULANG.map(([n], i) => [n, bones[i]])), bones, rest, u: m.material.uniforms, pose: {}, seed: Math.random() * 10, kedip: 0, t: 0 }; return a;
}

/* ---------- Pose: sudut tiap sendi dalam radian. Kunci berakhiran Ka/Ki, sumbu x/y/z ---------- */
const DUDUK = { bahuKaz: .62, bahuKiz: -.62, sikuKax: -.25, sikuKix: -.25, tanganKax: 0, tanganKix: 0 };   // tangan turun dari pose terbuka
const ease = t => t * t * (3 - 2 * t), clamp = (v, a, b) => v < a ? a : v > b ? b : v, jam = (keys, t) => { let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; const a = keys[i], b = keys[i + 1], k = ease(clamp((t - a[0]) / (b[0] - a[0] || 1), 0, 1)); return a.slice(1).map((v, n) => v + (b[n + 1] - v) * k); };
const S = Math.sin, C = Math.cos;
/* s: { lari 0..1, laju, fase, aksi, t (detik sejak aksi mulai), arahX, arahZ } -> pose sasaran */
function sasaran(a, s) {
  const p = { ...DUDUK, y: 0, x: 0, z: 0, putar: 0, miring: 0, guling: 0, buka: .25, kedip: 0, alis: 0, sudutAlis: 0, liat: 0 }, T0 = a.t, ph = s.fase, l = s.lari, br = S(T0 * 2.6 + a.seed);
  /* diam: bernapas, kuda-kuda ringan */
  p.y = -.012 + br * .004; p.perutx = .06 + br * .012; p.dadax = .04 + br * .02; p.kepalax = -.08 - br * .015; p.kepalay = S(T0 * .7 + a.seed) * .12; p.pahaKax = -.22; p.lututKax = .34; p.kakiKax = -.12; p.pahaKix = .1; p.lututKix = .2; p.kakiKix = -.28; p.pahaKaz = .1; p.pahaKiz = -.12; p.dadaz = S(T0 * 1.3 + a.seed) * .03; p.bahuKax = -.45 + br * .04; p.sikuKax = -1.0; p.bahuKix = -.2 - br * .04; p.sikuKix = -.95; p.pinggulx = .02;
  if (l > .01) {   // lari: ayunan paha, lutut menekuk saat kaki ke depan, badan condong
    const q = {}, A = .55 + .45 * l; for (const [n, o] of [['Ka', 0], ['Ki', Math.PI]]) { const f = ph + o, m = S(f), c = C(f); q['paha' + n + 'x'] = -.18 - m * .92 * A; q['lutut' + n + 'x'] = .3 + (.62 - .62 * C(f - .55 + Math.PI)) * A * (c > -1 ? 1 : 1); q['kaki' + n + 'x'] = .12 - m * .3 - .12; q['bahu' + n + 'x'] = m * .85 * A - .1; q['siku' + n + 'x'] = -1.35 + m * .25; q['bahu' + n + 'z'] = (n === 'Ka' ? 1 : -1) * .72; }
    q.bahuKax = q.bahuKax * .55 - .4; q.y = -.03 + Math.abs(S(ph + .35)) * .05 * A; q.perutx = .16 * l; q.dadax = .12 * l; q.dadaz = 0; q.kepalax = -.2 * l; q.kepalay = 0; q.pinggulx = .06; q.pingguly = -S(ph) * .16 * A; q.daday = S(ph) * .3 * A; q.miring = -(s.belok || 0) * .22; q.pahaKaz = .04; q.pahaKiz = -.04; for (const k in q) p[k] = (p[k] || 0) + (q[k] - (p[k] || 0)) * Math.min(1, l * 1.3);
  }
  const t = s.t || 0, B = o => { for (const k in o) p[k] = o[k]; };
  switch (s.aksi) {
    case 'sabet': case 'sabet2': case 'sabet3': {   // tiga ayunan: kanan ke kiri, kiri ke kanan, lalu putaran dari atas
      const u = clamp(t / (s.lama || .4), 0, 1), n = s.aksi === 'sabet' ? 0 : s.aksi === 'sabet2' ? 1 : 2, K = [[[0, -.5, -.9, -1.7, .3, .1], [.22, -1.0, -1.35, -1.9, .1, -.1], [.46, .75, -1.45, -.15, -1.25, .22], [.7, .85, -1.1, -.3, -1.1, .18], [1, .1, -.5, -1, -.2, 0]], [[0, .6, -1.2, -.8, -1.1, .1], [.22, .95, -1.35, -1.7, -1.35, 0], [.46, -.75, -1.5, -.1, .55, .2], [.7, -.8, -1.2, -.25, .5, .16], [1, 0, -.5, -1, 0, 0]], [[0, -.2, -1.6, -1.2, 0, -.05], [.32, -.6, -3.0, -1.1, .15, -.28], [.52, .35, -1.15, -.1, -.45, .5], [.74, .4, -.85, -.2, -.45, .46], [1, 0, -.5, -1, 0, 0]]][n], [tw, bx, sx, by, mj] = jam(K, u);
      B({ daday: tw * .75, pingguly: tw * .4, perutx: mj * .7, dadax: mj * .6, bahuKax: bx, bahuKay: by, bahuKaz: .5, sikuKax: sx, tanganKax: -.1, bahuKix: .35, bahuKiz: -.55, sikuKix: -1.3, kepalay: -tw * .7, kepalax: -.06, z: u > .2 && u < .75 ? .05 : 0, alis: -.012, sudutAlis: .3, buka: .8 }); if (l < .4) B({ pahaKax: -.5, lututKax: .55, kakiKax: -.05, pahaKix: .5, lututKix: .35, kakiKix: -.2, y: -.05 }); break; }
    case 'tahan': { const g = clamp(t / .7, 0, 1), sh = g >= 1 ? S(T0 * 46) * .02 : 0; B({ daday: -.62 * g, pingguly: -.3 * g, bahuKax: -2.5 * g + sh, bahuKaz: .35, bahuKay: .3, sikuKax: -1.2, bahuKix: -1.1 * g, bahuKiz: -.45, sikuKix: -.7, kepalay: .7 * g, dadax: -.1 * g + .05, alis: -.014 * g, sudutAlis: .35 * g, buka: .1 }); if (l < .3) B({ pahaKax: .35, lututKax: .5, pahaKix: -.65, lututKix: .75, kakiKix: -.1, y: -.07 * g }); break; }
    case 'puter': { const u = clamp(t / (s.lama || .6), 0, 1); B({ putar: -ease(u) * Math.PI * 4, bahuKax: -1.5, bahuKaz: -.05, sikuKax: -.12, bahuKix: -1.2, bahuKiz: -.1, sikuKix: -.3, y: -.05 + S(u * Math.PI) * .12, pahaKax: -.5, lututKax: .8, pahaKix: .1, lututKix: .35, perutx: .1, dadax: .05, kepalax: -.1, alis: -.012, sudutAlis: .35, buka: 1 }); break; }
    case 'ngesot': { const u = clamp(t / (s.lama || .38), 0, 1), k = S(Math.min(1, u * 1.6) * Math.PI / 2) * (u > .75 ? (1 - u) * 4 : 1); B({ y: -.2 * k, guling: -.55 * k, pahaKax: -1.45 * k, lututKax: .25, kakiKax: -.3, pahaKix: -.75 * k, lututKix: 1.7 * k, perutx: .35 * k, dadax: .25 * k, kepalax: .1 * k, bahuKax: .7 * k, bahuKaz: .45, sikuKax: -.5, bahuKix: .9 * k, bahuKiz: -.35, sikuKix: -.4, alis: .01, buka: .5 }); break; }
    case 'kena': { const u = clamp(t / (s.lama || .32), 0, 1), k = 1 - u * u, dz = s.arahZ ?? -1, dx = s.arahX || 0; B({ guling: dz * .34 * k, miring: -dx * .34 * k, perutx: dz * .3 * k, dadax: dz * .35 * k, kepalax: -dz * .5 * k, kepalaz: dx * .4 * k, bahuKax: -1.0 * k, bahuKix: -1.3 * k, bahuKaz: .25, bahuKiz: -.25, sikuKax: -.6, sikuKix: -.5, alis: .014 * k, sudutAlis: -.4 * k, kedip: k > .25 ? .85 : 0, buka: 1.1 * k }); break; }
    case 'pusing': B({ miring: S(T0 * 5) * .12, guling: C(T0 * 5) * .08, kepalaz: S(T0 * 5 + .6) * .3, kepalax: C(T0 * 5 + .6) * .2, bahuKax: .1, bahuKix: .1, bahuKaz: .85, bahuKiz: -.85, sikuKax: -.2, sikuKix: -.2, kedip: .45, alis: .012, sudutAlis: -.3, buka: .55, y: -.03 }); break;
    case 'jatuh': { const u = clamp(t / .62, 0, 1), k = 1 - (1 - u) ** 2, dz = s.arahZ ?? -1, up = S(Math.min(1, u * 1.15) * Math.PI) * .32; B({ guling: dz * 1.5 * k, y: up - .33 * k * (u > .5 ? 1 : u * 2), pahaKax: -.5 + .3 * k, pahaKix: -.9 + .6 * k, lututKax: .9 - .5 * k, lututKix: .5, pahaKaz: .3 * k, pahaKiz: -.3 * k, bahuKax: -.6, bahuKix: -.4, bahuKaz: .2 - .35 * k, bahuKiz: -.2 + .35 * k, sikuKax: -.3, sikuKix: -.5, kepalax: dz < 0 ? .25 : -.35, kepalaz: .25 * k, perutx: 0, dadax: -.05, kedip: 1, alis: .012, sudutAlis: -.4, buka: .9 - .4 * k }); break; }
    case 'bangun': { const u = 1 - clamp(t / .5, 0, 1), k = ease(u), dz = s.arahZ ?? -1; B({ guling: dz * 1.5 * k, y: -.33 * k - .06 * S(u * Math.PI), pahaKax: -.4 - 1.0 * S(u * Math.PI), pahaKix: -.4 - .7 * S(u * Math.PI), lututKax: .4 + 1.3 * S(u * Math.PI), lututKix: .4 + 1.1 * S(u * Math.PI), bahuKax: .5 * k, bahuKix: .5 * k, kedip: k, buka: .3 }); break; }
    case 'menang': { const f = T0 * 7, h = Math.abs(S(f)); B({ y: h * .16 - .03, bahuKax: -2.75 + S(T0 * 14) * .3, bahuKaz: .35, sikuKax: -.35, bahuKix: -2.7 - S(T0 * 14) * .15, bahuKiz: -.35, sikuKix: -.5, pahaKax: -.25 - h * .5, lututKax: .3 + h * .9, pahaKix: -.1 - h * .2, lututKix: .3 + h * .5, kepalaz: S(f) * .12, kepalax: -.15, dadax: -.08, alis: .012, buka: 1.15, kedip: S(T0 * 1.7) > .55 ? .92 : 0, putar: 0 }); break; }
    case 'gaya': { const g = S(T0 * 2.2) * .5 + .5; B({ daday: .28, pingguly: -.12, bahuKax: -.35, bahuKaz: .42, bahuKay: .2, sikuKax: -1.5 - g * .15, bahuKix: .35, bahuKiz: -.28, bahuKiy: .5, sikuKix: -1.35, kepalay: -.2 + S(T0 * .8) * .16, kepalaz: .07, pahaKax: -.06, lututKax: .1, kakiKax: -.04, pahaKaz: -.02, pahaKix: .02, lututKix: .06, kakiKix: -.06, pahaKiz: .16, y: -.004 + br * .004, perutx: 0, dadax: -.05 + br * .02, buka: .5 }); break; }
    /* jurus khusus */
    case 'peci': { const u = clamp(t / (s.lama || .5), 0, 1), [tw, bx, sx, by] = jam([[0, -.3, -.9, -1.5, .2], [.24, -1, -1.65, -1.9, .3], [.42, .8, -1.5, -.12, -.6], [.75, .65, -1.1, -.4, -.5], [1, 0, -.5, -1, 0]], u); B({ daday: tw * .75, pingguly: tw * .4, bahuKax: bx, bahuKay: by, bahuKaz: .5, sikuKax: sx, bahuKix: -.9, bahuKiz: -.45, sikuKix: -.45, kepalay: -tw * .7, pahaKax: -.6, lututKax: .55, pahaKix: .5, lututKix: .3, y: -.05, alis: -.012, sudutAlis: .3, buka: .9 }); break; }
    case 'jaring': { const u = clamp(t / (s.lama || .5), 0, 1), [bx, sx, ln] = jam([[0, -.8, -1.3, 0], [.26, -2.9, -.8, -.3], [.44, -1.25, -.08, .45], [.75, -1, -.2, .35], [1, -.4, -1, 0]], u); B({ bahuKax: bx, bahuKix: bx, bahuKaz: .25, bahuKiz: -.25, sikuKax: sx, sikuKix: sx, perutx: ln * .6, dadax: ln * .6, kepalax: -ln * .5, pahaKax: -.6, lututKax: .6, pahaKix: .45, lututKix: .35, y: -.05, alis: -.012, sudutAlis: .3, buka: 1 }); break; }
    case 'gledek': { const u = clamp(t / (s.lama || .72), 0, 1), [bx, sx, y, ln] = jam([[0, -1, -1, 0, 0], [.32, -3.05, -.7, .24, -.35], [.5, -.7, -.08, -.2, .95], [.8, -.65, -.12, -.18, .85], [1, -.4, -1, 0, .05]], u); B({ bahuKax: bx, bahuKix: bx, bahuKaz: .12, bahuKiz: -.12, sikuKax: sx, sikuKix: sx, y, perutx: ln * .7, dadax: ln * .45, kepalax: -ln * .4, pahaKax: u < .42 ? -.9 : -1, lututKax: u < .42 ? 1.3 : 1.15, pahaKix: u < .42 ? -.2 : .5, lututKix: u < .42 ? 1.2 : .7, alis: -.014, sudutAlis: .4, buka: 1.2 }); break; }
    case 'ketapel': { const k = clamp(1 - ((t - .16 + .15) % .15) / .15, 0, 1), tr = 1 - k; B({ daday: -.7, pingguly: -.35, bahuKix: -1.52, bahuKiz: -.35, bahuKiy: -.55, sikuKix: -.05, bahuKax: -1.5, bahuKaz: .95, bahuKay: -.35, sikuKax: -1.35 - tr * .75, kepalay: .7, kepalaz: .08, pahaKax: .3, lututKax: .35, pahaKix: -.45, lututKix: .4, y: -.04 - k * .01, alis: -.012, sudutAlis: .3, kedip: .25, buka: .35 }); break; }
    case 'gedebuk': { const f = clamp(t / .62, 0, 1), d = clamp((t - .62) / .38, 0, 1); if (f < 1) B({ y: S(f * Math.PI) * 1.15 - .33 * f * f * f, guling: 1.35 * ease(f), bahuKax: -2.1, bahuKix: -2.1, bahuKaz: -.35, bahuKiz: .35, sikuKax: -.35, sikuKix: -.35, pahaKax: -.9 + .8 * f, pahaKix: -.7 + .8 * f, lututKax: 1.3 - .9 * f, lututKix: 1.2 - .8 * f, pahaKaz: .3, pahaKiz: -.3, kepalax: -.5 * f, alis: -.014, sudutAlis: .35, buka: 1.25 }); else { const k = 1 - ease(d); B({ y: -.33 * k - .06 * S(d * Math.PI), guling: 1.42 * k, bahuKax: -2 * k, bahuKix: -2 * k, bahuKaz: .62 - .9 * k, bahuKiz: -.62 + .9 * k, pahaKax: -.1 - S(d * Math.PI) * 1.1, pahaKix: -.1 - S(d * Math.PI) * .6, lututKax: .3 + S(d * Math.PI) * 1.4, lututKix: .3 + S(d * Math.PI) * 1.1, kepalax: -.4 * k, buka: .8 }); } break; }
    case 'gertak': { const u = clamp(t / (s.lama || .8), 0, 1), [ln, ar] = jam([[0, 0, 0], [.32, -.45, .5], [.44, .55, 1], [.8, .5, 1], [1, 0, 0]], u), g = u > .4 && u < .85 ? S(T0 * 60) * .03 : 0; B({ perutx: ln * .5, dadax: ln * .5, kepalax: -ln * .7 + g, bahuKax: .5 * ar, bahuKix: .5 * ar, bahuKaz: -.25 * ar + .5, bahuKiz: .25 * ar - .5, sikuKax: -1.0, sikuKix: -1.0, pahaKax: -.55, pahaKix: -.5, pahaKaz: .3, pahaKiz: -.3, lututKax: .9, lututKix: .85, y: -.1, alis: -.016, sudutAlis: .5, buka: u > .36 && u < .88 ? 1.35 : .2 }); break; }
    case 'seruduk': { const u = clamp(t / (s.lama || .95), 0, 1), k = u < .17 ? u / .17 : u > .86 ? (1 - u) / .14 : 1, f = t * 27; B({ guling: .72 * k, perutx: .3 * k, dadax: .15 * k, kepalax: .3 * k, y: -.1 * k + Math.abs(S(f)) * .04, bahuKax: 1.1 * k, bahuKix: 1.1 * k, bahuKaz: .35, bahuKiz: -.35, sikuKax: -.3, sikuKix: -.3, pahaKax: -.95 * k - S(f) * .95, pahaKix: -.95 * k + S(f) * .95, lututKax: .9 - C(f) * .7, lututKix: .9 + C(f) * .7, alis: -.016, sudutAlis: .5, buka: .5 }); break; }
    case 'kilat': { const n = t / .17 | 0, v = t / .17 - n, k = n % 2 ? 1 : -1, w = k * (-1 + 2 * ease(clamp(v * 1.6 - .3, 0, 1))); B({ guling: .35, y: -.13, daday: -w * .9, pingguly: -w * .35, bahuKax: -1.5, bahuKay: -w * .9, bahuKaz: .4, sikuKax: -.15, bahuKix: .7, bahuKiz: -.5, sikuKix: -.6, kepalay: w * .5, kepalax: -.3, pahaKax: k > 0 ? -1.2 : .7, lututKax: k > 0 ? .8 : .5, pahaKix: k > 0 ? .7 : -1.2, lututKix: k > 0 ? .5 : .8, alis: -.014, sudutAlis: .4, buka: .7 }); break; }
    case 'ngilang': { const u = clamp(t / (s.lama || .3), 0, 1), k = S(u * Math.PI); B({ y: -.14 * k, bahuKax: -1.05, bahuKix: -1.05, bahuKaz: -.12, bahuKiz: .12, sikuKax: -1.5, sikuKix: -1.5, perutx: .2 * k, kepalax: .1, pahaKax: -.7 * k, pahaKix: -.6 * k, lututKax: 1.2 * k, lututKix: 1.1 * k, sudutAlis: .35 }); break; }
    case 'terikat': { const w = S(T0 * 15 + a.seed); B({ miring: w * .13, guling: C(T0 * 11 + a.seed) * .09, y: Math.abs(S(T0 * 15)) * .035 - .02, bahuKax: .12, bahuKix: .12, bahuKaz: .98, bahuKiz: -.98, sikuKax: -.35, sikuKix: -.35, daday: w * .22, kepalay: -w * .3, kepalaz: w * .1, pahaKaz: -.02, pahaKix: 0, pahaKax: 0, lututKax: .12, lututKix: .12, kakiKax: 0, kakiKix: 0, alis: .012, sudutAlis: -.4, buka: .75 }); break; }
    case 'sholat': break;
    case 'sorak': { const f = T0 * (5 + a.seed * .2) + a.seed * 3, h = Math.max(0, S(f)); B({ y: h * .07 - .01, bahuKax: -2.2 - .5 * S(f), bahuKaz: .3, sikuKax: -.6, bahuKix: -2.2 - .5 * S(f + .5), bahuKiz: -.3, sikuKix: -.6, buka: .5 + h * .6, alis: .008 }); break; }
  }
  return p;
}
const SENDI = ['pinggul', 'perut', 'dada', 'kepala', 'bahuKa', 'sikuKa', 'tanganKa', 'bahuKi', 'sikuKi', 'tanganKi', 'pahaKa', 'lututKa', 'kakiKa', 'pahaKi', 'lututKi', 'kakiKi'].map(n => [n, n + 'x', n + 'y', n + 'z']), CEPAT = { sabet: 38, sabet2: 38, sabet3: 34, puter: 40, ngesot: 26, peci: 36, jaring: 34, gledek: 36, ketapel: 40, gedebuk: 30, gertak: 28, seruduk: 34, kilat: 46, ngilang: 34, terikat: 24, kena: 34, jatuh: 30, bangun: 18 }, EK = ['y', 'x', 'z', 'putar', 'miring', 'guling', 'buka', 'kedip', 'alis', 'sudutAlis'];
/* menggerakkan tulang ke pose sasaran dengan peralihan halus */
export function gerak(a, s, dt) {
  a.t += dt; const p = sasaran(a, s), c = a.pose, k = dt >= 9 ? 1 : 1 - Math.exp(-dt * (CEPAT[s.aksi] || 13)), b = a.b; let kaki;
  for (const [n, x, y, z] of SENDI) { c[x] = (c[x] || 0) + ((p[x] || 0) - (c[x] || 0)) * k; c[y] = (c[y] || 0) + ((p[y] || 0) - (c[y] || 0)) * k; c[z] = (c[z] || 0) + ((p[z] || 0) - (c[z] || 0)) * k; b[n].rotation.set(c[x], c[y], c[z], n.startsWith('bahu') ? 'XYZ' : 'YXZ'); }
  for (const n of EK) c[n] = n === 'putar' ? p.putar : (c[n] || 0) + (p[n] - (c[n] || 0)) * k;
  const h = b.pinggul, H = a.rest[0]; h.position.set(H.x + c.x, H.y + c.y, H.z + c.z); h.rotation.x += c.guling; h.rotation.z += c.miring; h.rotation.y += c.putar;
  /* wajah: kedip berkala, lirikan, mulut */
  a.kedip -= dt; if (a.kedip < -.13) a.kedip = 1.6 + Math.random() * 3.4; const kd = Math.max(c.kedip, a.kedip < 0 ? S(clamp(-a.kedip / .13, 0, 1) * Math.PI) : 0); b.kelopak.rotation.x = kd * 1.02 + Math.max(0, c.sudutAlis) * .35; const lx = (s.lirik || 0) + S(a.t * .9 + a.seed) * .06; b.mataKa.rotation.y = b.mataKi.rotation.y = clamp(lx, -.38, .38); b.mulut.position.y = a.rest[IDX.mulut].y + (1 - clamp(c.buka, .04, 1.25)) * .036; b.mulut.scale.x = 1 - Math.max(0, -c.sudutAlis) * .2;
  for (const [n, q] of [['alisKa', -1], ['alisKi', 1]]) { b[n].position.y = a.rest[IDX[n]].y + c.alis; b[n].rotation.z = c.sudutAlis * q * .7; }
  /* rambut ikut mental */
  const v = (c.y - (a.ly || 0)) / Math.max(dt, .008); a.ly = c.y; a.rv = (a.rv || 0) + ((-v * .05 - (a.rs || 0)) * 260 - (a.rv || 0) * 14) * Math.min(dt, .03); a.rs = clamp((a.rs || 0) + a.rv * Math.min(dt, .03), -.14, .14); b.rambut.scale.set(1 - a.rs * .4, 1 + a.rs, 1 - a.rs * .4); b.rambut.rotation.x = clamp(-(s.lari || 0) * .07 - a.rs * .3, -.2, .2); void kaki;
}

/* ---------- Sarung senjata: kain terpilin yang ayunannya dihitung titik demi titik ---------- */
const RUAS = 11, KEL = 9, tmp = new T.Vector3(), tmq = new T.Vector3(), ta = new T.Vector3(), tb = new T.Vector3(), tc = new T.Vector3();
export function sarung(nama, panjang = .62) {
  const g = new T.BufferGeometry(), n = (RUAS + 1) * (KEL + 1), P = new Float32Array(n * 3), N = new Float32Array(n * 3), W = new Uint8Array(n * 4), F = new Uint8Array(n * 4), U = new Float32Array(n * 2), I = []; for (let j = 0; j <= RUAS; j++) for (let i = 0; i <= KEL; i++) { const q = j * (KEL + 1) + i, lipat = .72 + .28 * Math.abs(S(i / KEL * Math.PI * 3)); W.set([255, 255, 255, 255 * lipat], q * 4); F.set([0, 25, 255, 0], q * 4); U.set([i / KEL * 1.6 + j / RUAS * 1.3, j / RUAS * 3.2], q * 2); if (j < RUAS && i < KEL) { const a = q, b = q + 1, c = q + KEL + 1, d = c + 1; I.push(a, b, c, b, d, c); } }
  g.setAttribute('position', new T.BufferAttribute(P, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('normal', new T.BufferAttribute(N, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('warna', new T.BufferAttribute(W, 4, true)); g.setAttribute('sifat', new T.BufferAttribute(F, 4, true)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.setIndex(I); const m = new T.Mesh(g, bahan(kain(nama))); m.frustumCulled = false; m.castShadow = true; return { mesh: m, pts: Array.from({ length: RUAS + 1 }, () => new T.Vector3()), old: Array.from({ length: RUAS + 1 }, () => new T.Vector3()), siap: false, seg: panjang / (RUAS - 1), jejak: [] };
}
/* tarik: 0 = menjuntai, 1 = tegang lurus mengikuti lengan (saat menyabet) */
export function ayun(k, a, dt, tarik = 0, lantai = 0) {
  const T1 = a.b.tanganKa, E = a.b.sikuKa; T1.updateWorldMatrix(true, false); tmp.setFromMatrixPosition(T1.matrixWorld); tmq.setFromMatrixPosition(E.matrixWorld); const sk = a.root.scale.x * a.mesh.scale.x; ta.subVectors(tmp, tmq).normalize(); tmp.addScaledVector(ta, .05 * sk); tb.set(0, 0, 1).transformDirection(T1.matrixWorld); const seg = k.seg * sk, pts = k.pts, old = k.old; tc.copy(ta).multiplyScalar(.75).addScaledVector(tb, .35).normalize();
  if (!k.siap || pts[0].distanceTo(tmp) > 1.6) { for (let i = 0; i <= RUAS; i++) { pts[i].copy(tmp); pts[i].y -= Math.max(0, i - 1) * seg * .5; old[i].copy(pts[i]); } k.siap = true; }
  const n = Math.min(3, Math.max(1, Math.round(dt / .012))), h = Math.min(dt, .04) / n; for (let q = 0; q < n; q++) { for (let i = 2; i <= RUAS; i++) { const p = pts[i], o = old[i]; const vx = (p.x - o.x) * .94, vy = (p.y - o.y) * .94, vz = (p.z - o.z) * .94; o.copy(p); p.x += vx; p.y += vy - 11 * h * h; p.z += vz; if (tarik) { const s = tarik * .55, d = (i - 1) * seg; p.x += (tmp.x + tc.x * d - p.x) * s; p.y += (tmp.y + tc.y * d - p.y) * s; p.z += (tmp.z + tc.z * d - p.z) * s; } }
    pts[1].copy(tmp); pts[0].copy(tmp).addScaledVector(tc, -.07 * sk); for (let r = 0; r < 4; r++) for (let i = 1; i < RUAS; i++) { const A = pts[i], D = pts[i + 1], dx = D.x - A.x, dy = D.y - A.y, dz = D.z - A.z, l = Math.hypot(dx, dy, dz) || 1e-4, e = (l - seg) / l, w = i === 1 ? 0 : .5; A.x += dx * e * w; A.y += dy * e * w; A.z += dz * e * w; D.x -= dx * e * (1 - w); D.y -= dy * e * (1 - w); D.z -= dz * e * (1 - w); if (D.y < lantai + .03) { D.y = lantai + .03; old[i + 1].lerp(D, .5); } } }
  const P = k.mesh.geometry.attributes.position, N = k.mesh.geometry.attributes.normal; let ux = 0, uy = 1, uz = 0; for (let j = 0; j <= RUAS; j++) { const A = pts[Math.max(0, j - 1)], D = pts[Math.min(RUAS, j + 1)]; ta.subVectors(D, A).normalize(); const dt2 = ux * ta.x + uy * ta.y + uz * ta.z; tb.set(ux - ta.x * dt2, uy - ta.y * dt2, uz - ta.z * dt2); if (tb.lengthSq() < 1e-4) tb.set(1, 0, 0).cross(ta); tb.normalize(); ux = tb.x; uy = tb.y; uz = tb.z; tc.crossVectors(ta, tb);
    const u = j / RUAS, r = sk * (j === 0 ? .012 : j === RUAS ? .012 : u < .16 ? .026 : u < .84 ? .03 + u * .012 : .062 - Math.abs(u - .91) * .22); for (let i = 0; i <= KEL; i++) { const an = i / KEL * Math.PI * 2 + u * 7, R = r * (.86 + .2 * Math.abs(S(i / KEL * Math.PI * 3))), cx = C(an), sx = S(an), q = j * (KEL + 1) + i; P.setXYZ(q, pts[j].x + (tb.x * cx + tc.x * sx) * R, pts[j].y + (tb.y * cx + tc.y * sx) * R, pts[j].z + (tb.z * cx + tc.z * sx) * R); N.setXYZ(q, tb.x * cx + tc.x * sx, tb.y * cx + tc.y * sx, tb.z * cx + tc.z * sx); } } P.needsUpdate = N.needsUpdate = true;
}
export const ujung = k => k.pts[RUAS];
