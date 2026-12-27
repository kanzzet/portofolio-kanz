/* Peta Mancing Nusantara: tinggi tanah, jalan, sawah, sungai, dan nama tempat. Tanpa Three.js.
   x ke timur, z ke selatan. Air selalu di tinggi 0. */
const { min, max, abs, sin, cos, hypot, floor, sqrt } = Math;
export const X0 = -84, Z0 = -60, LX = 168, LZ = 144;
const cl = (v, a = 0, b = 1) => max(a, min(b, v)), mix = (a, b, k) => a + (b - a) * k, ss = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const acak2 = (x, y) => { const s = sin(x * 127.1 + y * 311.7) * 43758.5453; return s - floor(s); };
export function noise(x, y) { const i = floor(x), j = floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return mix(mix(acak2(i, j), acak2(i + 1, j), a), mix(acak2(i, j + 1), acak2(i + 1, j + 1), a), b); }
const garis = (x, z, p) => { let d = 1e9; for (let i = 0; i < p.length - 1; i++) { const [ax, az, aw] = p[i], [bx, bz, bw] = p[i + 1], dx = bx - ax, dz = bz - az, t = cl(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)); d = min(d, hypot(x - ax - dx * t, z - az - dz * t) - mix(aw, bw, t)); } return d; };

export const SUNGAI = [[-10, -38, 5], [-9, -29, 2.6], [-14, -21, 2.4], [-15, -12, 2.5], [-13, -4, 2.5], [-19, 3, 2.8], [-28, 6, 3.6], [-38, 11, 6], [-52, 16, 9]];
export const DANAU = [-10, -38, 10, 7.5];
export const JALAN = [[[3, 24, 1.5], [3, 14, 1.4], [3, 6, 1.4], [2, -4, 1.2], [3, -14, 1.1], [2, -30, .9], [1, -36, .8]], [[3, 6, 1.3], [-6, 7, 1.2], [-11, 9, 1], [-16, 13.5, .9], [-22, 17, .8]], [[3, 6, 1.3], [14, 6, 1.2], [24, 5, 1], [31, 9, .9]], [[2.6, -8, 1], [-6, -8.5, 1], [-14.5, -8.5, 1.1], [-22, -8.5, 1], [-27, -13, .8]], [[3, 14, 1.1], [13, 15, 1], [20, 14, .9]], [[-22, -8.5, .8], [-22, -20, .7], [-23, -33, .7], [-19, -39, .6]], /* jalan setapak ke pintu rumah pemain */ [[-4.6, -1.4, .75], [-4.6, 3, .55], [-4, 7, .7]]];
export const JEMBATAN = { x: -14.3, z: -8.5, p: 8.6, l: 2.6 };
export const DERMAGA = [{ x: 3, z: 29, w: 3, d: 15 }, { x: 3, z: 37, w: 9, d: 3 }];
export const SAWAH = [{ x: 14, z: -15, w: 13, d: 7 }, { x: 14, z: -24, w: 13, d: 7 }, { x: 29, z: -15, w: 11, d: 7 }, { x: 29, z: -24, w: 11, d: 7 }];
export const KEBUN = [{ x: -4.5, z: -13.5, w: 5, d: 4 }, { x: 17.5, z: -3.6, w: 7, d: 4 }];
/* di samping rumah pemain */
export const SUMUR = [-.5, 2.9], BAKAR = [-.4, -1.5];
/* pulau kecil: x, z, jari-jari */
export const PULAU = [[62, 6, 5.5], [70, 40, 4], [-46, 58, 5], [34, 66, 3.2]];
export const KARANG = [54, 24, 19];

function daratan(x, z) { /* positif di dalam pulau utama, kira-kira dalam satuan jarak */
  const n = (noise(x * .09, z * .09) - .5) * 7 + (noise(x * .23 + 9, z * .23) - .5) * 2.4;
  const a = (1 - hypot((x - 3) / 43, (z + 14) / 39)) * 38, b = (1 - hypot((x + 24) / 26, (z + 6) / 27)) * 25, c = (1 - hypot((x - 28) / 21, (z + 8) / 24)) * 20;
  return max(a, b, c) + n * .8;
}
function hitung(x, z) {
  let d = daratan(x, z); for (const [px, pz, r] of PULAU) d = max(d, (r - hypot(x - px, z - pz)) * .8 + (noise(x * .4, z * .4) - .5) * 1.6);
  let h = d > 0 ? .06 + .82 * ss(0, 5.5, d) : -.1 + d * .15 - 1.9 * ss(4, 26, -d) - 3.2 * ss(18, 44, -d);
  if (d > 6) { const bukit = ss(-26, -44, z) * ss(6, 13, d) * 2.7 * (.55 + .8 * noise(x * .07 + 4, z * .07)); h += bukit * (1 - ss(7, 2, abs(x - 1.5)) * .7); }
  if (d < 2) { const k = 1 - ss(.55, 1.1, hypot(x - KARANG[0], z - KARANG[1]) / KARANG[2]); h = mix(h, max(h, -1.15 + (noise(x * .35, z * .35) - .5) * .8), k); if (z > 46) h = min(h, mix(h, -5.4, ss(46, 54, z) * (d < -4 ? 1 : 0))); }
  /* sungai, danau, muara */
  const s = min(garis(x, z, SUNGAI) + (noise(x * .5, z * .5) - .5) * .7, (hypot((x - DANAU[0]) / DANAU[2], (z - DANAU[1]) / DANAU[3]) - 1) * 7.5 + (noise(x * .3, z * .3) - .5) * 1.4);
  if (s < 2.4) h = min(h, mix(-1.35 - .5 * ss(0, -5, s), max(h, .5), ss(-1.9, 1.5, s)));
  /* rawa bakau: gundukan lumpur di air dangkal */
  const m = 1 - ss(.6, 1, hypot((x + 45) / 19, (z - 15) / 15)); if (m > 0) h = mix(h, min(h, -.75) + ss(.5, .68, noise(x * .2 + 30, z * .2)) * 1.05, m);
  /* tanah rata buat kampung, jalan, sawah */
  const kp = 1 - ss(.7, 1, hypot((x - 8) / 26, (z - 6) / 15)); if (s > 2 && d > 3.5) h = mix(h, .9, kp);
  for (const p of SAWAH) { const q = max(abs(x - p.x) - p.w / 2, abs(z - p.z) - p.d / 2); if (q < 2) h = mix(h, .9, 1 - ss(0, 2, q)); if (q < -.1) h = mix(h, .62, ss(-.1, -.7, q)); }
  return h;
}
/* tinggi disimpan per setengah satuan supaya cepat dibaca */
const K = 2, NX = LX * K + 1, NZ = LZ * K + 1; let data = null;
export function siapkanPeta() { if (data) return data; data = new Float32Array(NX * NZ); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) data[j * NX + i] = hitung(X0 + i / K, Z0 + j / K); return data; }
export const ukuranPeta = { NX, NZ, K };
export function tinggi(x, z) { siapkanPeta(); const u = cl((x - X0) * K, 0, NX - 1.001), v = cl((z - Z0) * K, 0, NZ - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * NX + i; return mix(mix(data[k], data[k + 1], a), mix(data[k + NX], data[k + NX + 1], a), b); }
const dalamKotak = (x, z, b, t = 0) => abs(x - b.x) < b.w / 2 + t && abs(z - b.z) < b.d / 2 + t;
const J = { x: JEMBATAN.x, z: JEMBATAN.z, w: JEMBATAN.p, d: JEMBATAN.l };
/* papan kayu yang bisa diinjak. null kalau bukan papan */
export function papan(x, z) { for (const d of DERMAGA) if (dalamKotak(x, z, d)) return .72; if (dalamKotak(x, z, J)) return .95 + .32 * cos((x - J.x) / J.w * Math.PI); return null; }
export const lantai = (x, z) => papan(x, z) ?? tinggi(x, z);
export const bisaInjak = (x, z) => papan(x, z) !== null || tinggi(x, z) > .02 && x > X0 + 3 && x < X0 + LX - 3 && z > Z0 + 3 && !SAWAH.some(p => dalamKotak(x, z, p, -.3));
export function zona(x, z) {
  if (hypot((x - DANAU[0]) / 14, (z - DANAU[1]) / 12) < 1 || x > -25 && garis(x, z, SUNGAI) < 2.5) return 'sungai';
  if (x < -25 && x > -66 && z > -2 && z < 31) return 'bakau';
  if (hypot(x - KARANG[0], z - KARANG[1]) < KARANG[2] + 2) return 'karang';
  if (z > 49) return 'laut'; return 'pantai';
}
export const jarakJalan = (x, z) => { let d = 9; for (const p of JALAN) d = min(d, garis(x, z, p)); return d; };
/* r rumput, g jalan tanah, b lumpur atau sawah, a dasar karang */
export function lukisTanah(W, H) {
  const o = new Uint8Array(W * H * 4);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = X0 + (i + .5) / W * LX, z = Z0 + (j + .5) / H * LZ, h = tinggi(x, z), k = (j * W + i) * 4; if (h < -4) continue;
    const sungai = x > -25 && z < 8 && z > -52 && garis(x, z, SUNGAI) < 5 || hypot((x - DANAU[0]) / 14, (z - DANAU[1]) / 12) < 1.1, rw = ss(1.12, .8, hypot((x + 42) / 22, (z - 14) / 17)) * ss(-21, -26, x), rawa = rw > .5;
    let r = sungai ? ss(.0, .3, h) : rawa ? ss(.02, .4, h) * .9 : ss(.42, .8, h), g = 0, b = rw * ss(.35, -.15, h);
    if (h > .1) { const d = jarakJalan(x, z); g = ss(.5, -.35, d); r *= 1 - g; } for (const p of SAWAH) if (dalamKotak(x, z, p, .1)) { b = ss(.84, .72, h); r *= 1 - b; } for (const p of KEBUN) if (dalamKotak(x, z, p)) { g = 1; r = 0; }
    o[k] = r * 255; o[k + 1] = g * 255; o[k + 2] = b * 255; o[k + 3] = 255 * ss(KARANG[2] + 7, KARANG[2] - 2, hypot(x - KARANG[0], z - KARANG[1]));
  } return o;
}
void sqrt;
