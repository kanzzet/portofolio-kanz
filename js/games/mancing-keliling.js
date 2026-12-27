/* Kegiatan warga: siang keliling sesuai kebiasaan masing-masing, malam pulang ke rumah. */
import { X0, Z0, LX, LZ, lantai } from './mancing-peta.js?v=2';
const { hypot, atan2, abs, max, min, random, floor, round, ceil } = Math;
/* singgah: [x, z, arah, pose, detik]. Yang pertama = tempat biasanya */
export const KEBIASAAN = {
  darmo: { rumah: 'darmo', v: 1, pulang: 20.5, bangun: 6, singgah: [[.1, 38.1, 0, 'duduk', 110], [3, 26.5, 0, '', 9], [6.4, 15.6, 2.3, '', 14]] },
  ayu: { rumah: 'wati', v: 1.5, pulang: 19.6, bangun: 6.4, singgah: [[5, 19.5, .4, 'lukis', 26], [2.2, 32, -1.57, 'lukis', 24], [12.4, 16, -2.3, '', 12], [-7.6, 8.6, .4, 'lukis', 20]] },
  wati: { rumah: 'wati', v: 1.3, pulang: 19, bangun: 5.7, singgah: [[-6.8, 16.2, .5, 'sapu', 26], [.6, 3.4, -2, '', 12], [7, 16.4, 2.4, '', 14], [-1.4, 15.6, .2, 'sapu', 20]] },
  rt: { rumah: 'rt', v: 1.4, pulang: 20, bangun: 5.9, singgah: [[.8, 5.2, .4, 'catat', 18], [5.6, 11.2, 3.14, 'catat', 18], [14, 6.6, 0, 'catat', 14], [-9.6, 8.4, .5, 'catat', 14], [3, 22.5, 0, '', 10]] },
  burhan: { rumah: 'burhan', v: 1.4, pulang: 19.8, bangun: 5.8, singgah: [[.7, 20.8, .7, '', 16], [5.6, 38, 0, 'tunggu', 40], [-12.4, 18.6, .3, 'sapu', 16], [11, 17, -2.7, '', 12]] },
  joko: { rumah: 'joko', v: 1.8, pulang: 20.2, bangun: 6.2, singgah: [[-10.8, -10.9, -1.2, 'tunggu', 40], [-19.6, -8.6, 1.5, '', 8], [2, -6, .5, '', 9], [-11.4, -6, -1.4, 'tunggu', 30]] },
  tani: { rumah: 'tani', v: 1.2, pulang: 18.6, bangun: 5.6, singgah: [[21.6, -12, 0, 'cangkul', 28], [19.6, -19.5, 3.14, 'cangkul', 28], [12.6, -4.4, 1.57, 'cangkul', 20], [24.4, 5.6, 0, '', 10]] },
  ijah: { rumah: 'ijah', v: .9, pulang: 18.8, bangun: 6, singgah: [[13.4, 13.8, -.3, '', 14], [15.2, 15, .3, 'tabur', 24], [18.8, 13.6, 0, 'sapu', 22], [13.8, 15.8, -2, '', 12]] },
  ucup: { rumah: 'ijah', v: 3.1, pulang: 18.3, bangun: 6.5, singgah: [[11.6, 20.6, -.5, 'lompat', 5], [6.4, 22.4, 0, 'lompat', 4], [-1.6, 21, .6, 'lompat', 5], [3.4, 15, 0, '', 3], [15.6, 14.8, 0, 'lompat', 4], [3.4, 33, 0, 'lompat', 5]] }
};
const C = 2, NX = LX * C, NZ = LZ * C, D8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
export class Keliling {
  /* bebas(x, z): petak bisa dilewati, tanpa menghitung orang */
  constructor(warga, bebas, pintu) {
    this.bebas = bebas; this.peta = new Int8Array(NX * NZ); this.dari = new Int32Array(NX * NZ); this.jam = -9; this.giliran = 0;
    this.orang = warga.filter(n => KEBIASAAN[n.id]); this.orang.forEach((n, i) => { const k = KEBIASAAN[n.id]; Object.assign(n, { k, no: i, pintu: pintu(k.rumah), ke: 0, t: 0, jalur: null, laju: 0, sabar: 0, hilang: false, di: null, padat: true, gaya: '' }); });
  }
  boleh(i, j) { if (i < 0 || j < 0 || i >= NX || j >= NZ) return false; const q = j * NX + i; return (this.peta[q] ||= this.bebas(X0 + i / C, Z0 + j / C) ? 1 : 2) === 1; }
  dekat(x, z) { const a = round((x - X0) * C), b = round((z - Z0) * C); for (let r = 0; r < 7; r++) { let q = null, d0 = 99; for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (max(abs(i), abs(j)) === r && this.boleh(a + i, b + j) && hypot(i, j) < d0) { d0 = hypot(i, j); q = [a + i, b + j]; } if (q) return q; } return null; }
  lurus(a, b) { const n = ceil(hypot(b[0] - a[0], b[1] - a[1]) * 2); for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n; if (!this.boleh(floor(x), floor(z)) || !this.boleh(ceil(x), ceil(z)) || !this.boleh(floor(x), ceil(z)) || !this.boleh(ceil(x), floor(z))) return false; } return true; }
  /* cari jalan, lalu diluruskan supaya nggak zigzag */
  cari(x, z, tx, tz) {
    const s = this.dekat(x, z), t = this.dekat(tx, tz); if (!s || !t) return null; const dari = this.dari.fill(-1), a = s[1] * NX + s[0], b = t[1] * NX + t[0], q = [a]; dari[a] = a;
    for (let h = 0; h < q.length && dari[b] < 0; h++) { const c = q[h], i = c % NX, j = c / NX | 0; for (const [u, v] of D8) { const e = c + v * NX + u; if (this.boleh(i + u, j + v) && dari[e] < 0 && (!u || !v || this.boleh(i + u, j) && this.boleh(i, j + v))) { dari[e] = c; q.push(e); } } }
    if (dari[b] < 0) return null; const p = []; for (let c = b; ; c = dari[c]) { p.push([c % NX, c / NX | 0]); if (c === a) break; } p.reverse();
    const o = []; for (let i = 0; i < p.length - 1;) { let j = min(p.length - 1, i + 24); while (j > i + 1 && !this.lurus(p[i], p[j])) j--; o.push(p[j]); i = j; } return o.map(([i, j]) => [X0 + i / C, Z0 + j / C]);
  }
  malam(n, jam) { return jam >= n.k.pulang || jam < n.k.bangun; }
  taruh(n, x, z) { n.x = x; n.z = z; }
  sampai(n) { const s = n.k.singgah[n.ke]; n.jalur = null; n.t = s[4] * (.8 + random() * .5); n.a0 = s[2]; n.gaya = s[3]; if (s[3] === 'duduk') this.taruh(n, s[0], s[1]); n.tetap = s[3] === 'duduk' ? 'duduk' : ''; }
  pergi(n, x, z) { n.jalur = this.cari(n.x, n.z, x, z); n.gaya = n.tetap = ''; if (!n.jalur) { this.taruh(n, x, z); n.jalur = []; } }
  /* jam loncat (baru buka, tidur, habis cerita): langsung di tempat yang pas */
  segarkan(jam, bab) { for (const n of this.orang) { if (n.di) continue; n.hilang = bab > 2 && this.malam(n, jam); n.pulang = false; n.sabar = 0; if (n.hilang) { this.taruh(n, ...n.pintu); n.jalur = null; n.gaya = n.tetap = ''; } else { n.ke = bab > 2 && n.id !== 'darmo' ? (floor(jam / 2) + n.no) % n.k.singgah.length : 0; const s = n.k.singgah[n.ke], q = s[3] === 'duduk' ? null : this.dekat(s[0], s[1]); this.taruh(n, q ? X0 + q[0] / C : s[0], q ? Z0 + q[1] / C : s[1]); this.sampai(n); } } }
  /* px, pz: pemain (null kalau tidak di luar). bicara: warga yang lagi diajak ngobrol */
  maju(dt, jam, bab, px, pz, bicara) {
    if (abs(jam - this.jam) > .4 && abs(jam - this.jam) < 23.6) this.segarkan(jam, bab); this.jam = jam; let cari = 0;
    for (const n of this.orang) {
      n.laju = 0; if (n.di) continue; const malam = bab > 2 && this.malam(n, jam), d = px === null ? 99 : hypot(px - n.x, pz - n.z);
      if (n.hilang) { if (!malam) { n.hilang = false; n.ke = 0; n.pulang = false; n.jalur = null; n.t = 0; n.gaya = ''; } continue; }
      n.sabar = d > 4 ? 0 : d < 2.3 ? n.sabar + dt : n.sabar; const nunggu = n === bicara || n.sapa > 0 || d < 2.3 && n.sabar < 9; n.lihat = (n === bicara || d < 2.3) && !n.jalur || nunggu; /* didorong sebentar: kasih lewat */ n.dorong = d < .7 ? (n.dorong || 0) + dt : 0; n.padat = !n.jalur && n.dorong < .4 && (n.padat || d > .75); if (nunggu && n.jalur || n === bicara) continue;
      if (n.jalur) {
        if (!n.jalur.length) { if (n.pulang) { n.hilang = true; n.jalur = null; this.taruh(n, ...n.pintu); } else this.sampai(n); continue; }
        const [x, z] = n.jalur[0], q = hypot(x - n.x, z - n.z), l = n.k.v * (n.pulang ? 1.25 : 1) * dt; if (q <= l) { n.x = x; n.z = z; n.jalur.shift(); } else { n.x += (x - n.x) / q * l; n.z += (z - n.z) / q * l; n.arah = atan2(x - n.x, z - n.z); } n.laju = n.k.v; continue;
      }
      if (malam && !n.pulang) { if (cari++) continue; n.pulang = true; this.pergi(n, ...n.pintu); continue; }
      /* yang lagi dicari pemain di awal cerita jangan pergi-pergi */
      if (n.perlu && bab <= 2) { if (n.ke) { n.ke = 0; this.pergi(n, ...n.k.singgah[0]); } continue; }
      if (nunggu || (n.t -= dt) > 0 || cari++) continue; let i = floor(random() * n.k.singgah.length); if (i === n.ke) i = (i + 1) % n.k.singgah.length; n.ke = i; this.pergi(n, n.k.singgah[i][0], n.k.singgah[i][1]);
    }
  }
}
export const tinggiKaki = n => n.tetap === 'duduk' ? .72 : lantai(n.x, n.z);
