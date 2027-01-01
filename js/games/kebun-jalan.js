/* Warga Kebun Diary jalan sesuai jadwalnya: cari jalan lewat jalan kampung, masuk rumah dan toko, berhenti kalau disapa.
   Peta jalannya kotak 1 meter, dihitung sekali. Pencariannya dicicil sedikit tiap bingkai, jadi nggak bikin patah-patah. */
import { X0, Z0, LX, LZ, lantai, bisaInjak, jarakJalan } from './kebun-peta.js?v=12';
const { hypot, atan2, abs, max, min, round, random } = Math, NX = LX, NZ = LZ, N = NX * NZ;
const D8 = [[1, 0, 5], [-1, 0, 5], [0, 1, 5], [0, -1, 5], [1, 1, 7], [1, -1, 7], [-1, 1, 7], [-1, -1, 7]];
export class Jalanan {
  constructor(padat) {
    const b = this.biaya = new Uint8Array(N); this.jarak = new Int32Array(N); this.dari = new Int32Array(N);
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = X0 + i, z = Z0 + j; b[j * NX + i] = !bisaInjak(x, z) ? 0 : jarakJalan(x, z) < .1 ? 1 : 3; }
    for (const o of padat) { const r = o.r || 0, w = (o.w ?? r) + .28, d = (o.d ?? r) + .28; for (let z = Math.ceil(o.z - d); z <= o.z + d; z++) for (let x = Math.ceil(o.x - w); x <= o.x + w; x++) if (!r || hypot(x - o.x, z - o.z) < r + .28) { const i = x - X0, j = z - Z0; if (i >= 0 && j >= 0 && i < NX && j < NZ) b[j * NX + i] = 0; } }
  }
  boleh(i, j) { return i >= 0 && j >= 0 && i < NX && j < NZ && this.biaya[j * NX + i] > 0; }
  dekat(x, z) { const a = round(x - X0), b = round(z - Z0); let q = -1, d0 = 99; for (let r = 0; r < 6 && q < 0; r++) for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (max(abs(i), abs(j)) === r && this.boleh(a + i, b + j)) { const d = hypot(a + i + X0 - x, b + j + Z0 - z); if (d < d0) { d0 = d; q = (b + j) * NX + a + i; } } return q; }
  /* Dijkstra pakai ember, bobotnya kecil semua */
  cari(...a) { const g = this.cicil(...a); for (;;) { const q = g.next(); if (q.done) return q.value; } }
  *cicil(x, z, tx, tz) {
    const a = this.dekat(x, z), t = this.dekat(tx, tz); if (a < 0 || t < 0) return null; const { biaya, jarak, dari } = this; jarak.fill(1e9); dari.fill(-1); const E = 32, e = Array.from({ length: E }, () => []); jarak[a] = 0; dari[a] = a; e[0].push(a); let sisa = 1, hitung = 0;
    for (let d = 0; sisa > 0; d++) { const q = e[d % E]; while (q.length) { const c = q.pop(); sisa--; if (++hitung % 700 === 0) yield null; if (jarak[c] !== d) continue; if (c === t) { sisa = 0; break; } const i = c % NX, j = c / NX | 0; for (const [u, v, w] of D8) { if (!this.boleh(i + u, j + v) || u && v && (!this.boleh(i + u, j) || !this.boleh(i, j + v))) continue; const n = c + v * NX + u, dn = d + w * biaya[n]; if (dn < jarak[n]) { jarak[n] = dn; dari[n] = c; e[dn % E].push(n); sisa++; } } } }
    if (dari[t] < 0) return null; const p = []; for (let c = t; ; c = dari[c]) { p.push([X0 + c % NX, Z0 + (c / NX | 0)]); if (c === a) break; } p.reverse();
    /* titik di garis lurus dibuang */
    return p.filter((q, i) => !i || i === p.length - 1 || q[0] - p[i - 1][0] !== p[i + 1][0] - q[0] || q[1] - p[i - 1][1] !== p[i + 1][1] - q[1]);
  }
}
/* n: { id, w: data warga, x, z, arah, laju, di: '' di luar atau nama bangunan, jalur } */
export class Warga {
  /* pintu(id): titik di depan pintu bangunan. rumah(id): nama rumahnya. mau(n, target): boleh mengganti tujuan */
  constructor(orang, jalanan, pintu, mau = (n, t) => t) { Object.assign(this, { orang, jalanan, pintu, mau, jam: -9 }); orang.forEach((n, i) => Object.assign(n, { no: i, di: '', jalur: null, laju: 0, sapa: 0, sabar: 0, v: 1.35 + (i % 5) * .1 })); }
  tujuan(n, jam, hujan) { const d = n.w.jadwal; let t = d[d.length - 1]; for (const q of d) if (jam >= q[0]) t = q; return this.mau(n, hujan && Array.isArray(t[1]) ? [0, 'rumah'] : t); }
  bangunan(n, t) { return t === 'rumah' ? n.rumah : t; }
  taruh(n, t) { n.jalur = null; n.laju = 0; n.kunci = String(t[1]); if (Array.isArray(t[1])) { n.di = ''; [n.x, n.z] = t[1]; n.a0 = t[2] || 0; n.arah = n.a0; } else { n.di = this.bangunan(n, t[1]); [n.x, n.z] = this.pintu(n.di); } }
  segarkan(jam, hujan) { for (const n of this.orang) if (!n.kencan) this.taruh(n, this.tujuan(n, jam, hujan)); this.jam = jam; }
  /* px null kalau pemain di dalam bangunan */
  maju(dt, jam, hujan, px, pz, bicara) {
    if (abs(jam - this.jam) > .5) this.segarkan(jam, hujan); this.jam = jam; let cari = 0;
    for (const n of this.orang) {
      n.laju = 0; if (n.sapa > 0) n.sapa -= dt; const t = this.tujuan(n, jam, hujan), k = String(t[1]), d = px === null || n.di ? 99 : hypot(px - n.x, pz - n.z);
      if (k !== n.kunci && !n.jalur && !cari && n !== bicara && !n.diajak) { cari++; if (n.di && !Array.isArray(t[1]) && this.bangunan(n, t[1]) === n.di) { n.kunci = k; continue; } const p = Array.isArray(t[1]) ? t[1] : this.pintu(this.bangunan(n, t[1])); if (this.antre?.n !== n || this.antre.k !== k) this.antre = { n, k, g: this.jalanan.cicil(n.x, n.z, ...p) }; const h = this.antre.g.next(); if (!h.done) continue; this.antre = null; n.jalur = h.value; n.tuju = t; n.kunci = k; n.di = ''; if (!n.jalur) { this.taruh(n, t); continue; } n.jalur.push([p[0], p[1]]); }
      if (n.di) continue; n.sabar = d > 4 ? 0 : d < 2.2 ? n.sabar + dt : n.sabar; const berhenti = n === bicara || n.sapa > 0 || d < 1.8 && n.sabar < 5; n.lihat = berhenti || d < 2.6 && !n.jalur; n.padat = !n.jalur; if (berhenti) continue;
      if (n.jalur) { let l = n.v * dt; while (n.jalur?.length && l > 0) { const [x, z] = n.jalur[0], q = hypot(x - n.x, z - n.z); if (q <= l) { n.x = x; n.z = z; l -= q; n.jalur.shift(); } else { n.x += (x - n.x) / q * l; n.z += (z - n.z) / q * l; n.arah = atan2(x - n.x, z - n.z); l = 0; } } n.laju = n.v; if (!n.jalur.length) this.taruh(n, n.tuju); }
    }
  }
}
export const tinggiKaki = n => lantai(n.x, n.z); void min; void random;
