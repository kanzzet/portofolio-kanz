/* "Tanah liat": bentuk halus dari rumus jarak (SDF), dijadikan mesh dengan surface nets.
   Dipakai untuk karakter Nasi Goreng Tengah Malam supaya tidak bersudut. */
import * as T from '../vendor/three.module.min.js';
const { sqrt, abs, min, max, hypot } = Math;
export const mix = (a, b, t) => a + (b - a) * t, sat = x => x < 0 ? 0 : x > 1 ? 1 : x, step = (a, b, x) => { x = sat((x - a) / (b - a)); return x * x * (3 - 2 * x); };

export const ell = (x, y, z, a, b, c) => (p, q, r) => { p -= x; q -= y; r -= z; const u = hypot(p / a, q / b, r / c), v = hypot(p / (a * a), q / (b * b), r / (c * c)); return v < 1e-6 ? -min(a, b, c) : u * (u - 1) / v; };
export const cap = (a, b, ra, rb = ra) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = dx * dx + dy * dy + dz * dz || 1; return (p, q, r) => { const t = sat(((p - a[0]) * dx + (q - a[1]) * dy + (r - a[2]) * dz) / l); return hypot(p - a[0] - dx * t, q - a[1] - dy * t, r - a[2] - dz * t) - mix(ra, rb, t); }; };
export const box = (x, y, z, a, b, c, e) => (p, q, r) => { p = abs(p - x) - a + e; q = abs(q - y) - b + e; r = abs(r - z) - c + e; return hypot(max(p, 0), max(q, 0), max(r, 0)) + min(max(p, q, r), 0) - e; };
/* tabung lonjong tegak dengan jari-jari menurut tinggi: profil [[y, rx, rz, geserZ], ...] */
export const loft = pts => (p, q, r) => {
  const n = pts.length; let i = 0; while (i < n - 2 && q > pts[i + 1][0]) i++; const a = pts[i], b = pts[i + 1], t = sat((q - a[0]) / (b[0] - a[0])), s = t * t * (3 - 2 * t), rx = mix(a[1], b[1], s), rz = mix(a[2], b[2], s), z = r - mix(a[3] || 0, b[3] || 0, s);
  const u = hypot(p / rx, z / rz), v = hypot(p / (rx * rx), z / (rz * rz)), side = v < 1e-6 ? -min(rx, rz) : u * (u - 1) / v, end = max(pts[0][0] - q, q - pts[n - 1][0]);
  return side > 0 && end > 0 ? hypot(side, end) : max(side, end);
};
const smin = (a, b, k) => { if (k <= 0) return min(a, b); const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25; };
/* gabungan: [bentuk, lebur] menambah, [bentuk, lebur, -1] melubangi, [bentuk, lebur, 2] mengiris (irisan) */
export const blend = list => (x, y, z) => { let d = 9; for (const [f, k = 0, op = 1] of list) { const e = f(x, y, z); d = op === 1 ? smin(d, e, k) : op === -1 ? -smin(-d, e, k) : -smin(-d, -e, k); } return d; };
export const mirror = f => (x, y, z) => f(abs(x), y, z);

/* Menghitung bentuk itu berat, jadi dikerjakan nasgor-worker.js: di sana hasilnya direkam,
   lalu halaman utama memutar ulang rekaman dengan urutan yang sama tanpa menghitung lagi. */
let tape = null, saved = null;
export const record = () => (saved = []), replay = l => { tape = l; };
const mesh = d => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(d.pos, 3)); g.setAttribute('normal', new T.BufferAttribute(d.nor, 3, true)); if (d.col) g.setAttribute('color', new T.BufferAttribute(d.col, 3, true)); g.setIndex(new T.BufferAttribute(d.idx, 1)); return g; };
export function sculpt(f, lo, hi, h, paint) {
  if (tape) return mesh(tape.shift()); if (h > .005) h *= 1.3;
  const nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1, F = new Float32Array(nx * ny * nz), at = (i, j, k) => i + nx * (j + ny * k), B = 5, rad = B * h * .9 + h * 2.5;
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const c = f(lo[0] + (i + 2) * h, lo[1] + (j + 2) * h, lo[2] + (k + 2) * h), far = abs(c) > rad * 1.25, ie = min(i + B, nx), je = min(j + B, ny), ke = min(k + B, nz);
    for (let c2 = k; c2 < ke; c2++) for (let b = j; b < je; b++) for (let a = i; a < ie; a++) F[at(a, b, c2)] = far ? c : f(lo[0] + a * h, lo[1] + b * h, lo[2] + c2 * h);
  }
  const id = new Int32Array(nx * ny * nz).fill(-1), pos = [], nor = [], col = [], idx = [], e = h * .4, C = new T.Color();
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const o = at(i, j, k), v = [F[o], F[o + 1], F[o + nx], F[o + nx + 1], F[o + nx * ny], F[o + nx * ny + 1], F[o + nx * ny + nx], F[o + nx * ny + nx + 1]]; let m = 0; for (let q = 0; q < 8; q++) if (v[q] < 0) m++; if (!m || m === 8) continue;
    let x = 0, y = 0, z = 0, n = 0;
    for (let q = 0; q < 8; q++) for (const bit of [1, 2, 4]) if (!(q & bit)) { const w = q | bit; if ((v[q] < 0) === (v[w] < 0)) continue; const t = v[q] / (v[q] - v[w]); x += (q & 1) + (bit === 1 ? t : 0); y += (q >> 1 & 1) + (bit === 2 ? t : 0); z += (q >> 2 & 1) + (bit === 4 ? t : 0); n++; }
    x = lo[0] + (i + x / n) * h; y = lo[1] + (j + y / n) * h; z = lo[2] + (k + z / n) * h; let gx, gy, gz, l;
    for (let s = 0; s < 2; s++) { gx = f(x + e, y, z) - f(x - e, y, z); gy = f(x, y + e, z) - f(x, y - e, z); gz = f(x, y, z + e) - f(x, y, z - e); l = hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l; if (!s) { const d = max(-h * .5, min(h * .5, f(x, y, z))); x -= gx * d; y -= gy * d; z -= gz * d; } }
    id[o] = pos.length / 3; pos.push(x, y, z); nor.push(gx, gy, gz); if (paint) { paint(C, x, y, z, gx, gy, gz); col.push(C.r, C.g, C.b); }
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const o = at(i, j, k), s = F[o] < 0;
    if (s !== F[o + 1] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[o], id[at(i, j - 1, k)], !s);
    if (s !== F[o + nx] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[o], id[at(i, j, k - 1)], !s);
    if (s !== F[o + nx * ny] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[o], id[at(i - 1, j, k)], !s);
  }
  const d = { pos: new Float32Array(pos), nor: Int16Array.from(nor, v => v * 32767), col: paint ? Uint16Array.from(col, v => sat(v) * 65535) : null, idx: pos.length < 196608 ? new Uint16Array(idx) : new Uint32Array(idx) };
  if (saved) saved.push(d); return mesh(d);
}
