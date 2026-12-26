/* Langkah kedua untuk teman di Sepedaan Sore: sederhanakan bentuk dari sepeda-cewek.py lalu simpan ke assets/sepeda/cewek-*.bin.
   MODUL=/folder/node_modules node tools/sepeda-cewek.mjs FOLDER_SEMENTARA [nama ...]   (butuh meshoptimizer)
   kepala: 28 byte per titik (letak, ayun rambut, arah, uv, tiga raut: kedip, senyum, riang); badan: 24 byte (letak, arah, uv, 4 tulang) */
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const mod = f => import(pathToFileURL(process.env.MODUL + '/' + f)), akar = new URL('../', import.meta.url), [{ MeshoptEncoder: ME }, { MeshoptSimplifier: MS }] = await Promise.all([mod('meshoptimizer/meshopt_encoder.js'), mod('meshoptimizer/meshopt_simplifier.js')]); await ME.ready; await MS.ready;
const [sem, ...pilih] = process.argv.slice(2), f32 = f => { const b = readFileSync(f); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); }, u32 = f => { const b = readFileSync(f); return new Uint32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); }, cl = (v, a, b) => Math.max(a, Math.min(b, v)), MORF = .035;
function ringkas(V, I, K, target, galat, bendera = []) { const n = V.length / K, P = new Float32Array(n * 3), A = new Float32Array(n * 5); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { P[i * 3 + k] = V[i * K + k]; A[i * 5 + k] = V[i * K + 3 + k]; } A[i * 5 + 3] = V[i * K + 6]; A[i * 5 + 4] = V[i * K + 7]; } if (I.length / 3 <= target) return I; const [R, e] = MS.simplifyWithAttributes(I, P, 3, A, 5, [.35, .35, .35, .8, .8], null, target * 3, galat, bendera); void e; return R; }
for (const nama of pilih.length ? pilih : ['shino', 'rubi', 'vivi', 'neko', 'akane']) {
  const h = JSON.parse(readFileSync(`${sem}/${nama}.json`)), kel = {}, buf = []; let pos = 0;
  for (const jen of ['kepala', 'badan']) {
    const K = h[jen].kolom, V = f32(`${sem}/${nama}-${jen}.v`), I = u32(`${sem}/${nama}-${jen}.i`); let out;
    if (jen === 'kepala') { const raut = [], rambut = []; let o = 0; for (const [, n, r] of h[jen].grup) { for (let i = o; i < o + n; i++) (r ? rambut : raut).push(I[i]); o += n; } out = Uint32Array.from([...raut, ...ringkas(V, Uint32Array.from(rambut), K, 5200, .08)]); }
    else out = ringkas(V, I, K, 5400, .03);
    const [re, u] = ME.reorderMesh(out, true, true), B = jen === 'kepala' ? 28 : 24, X = new Uint8Array(u * B), d = new DataView(X.buffer), sk = jen === 'kepala' ? 32767 : 16384;
    for (let i = 0; i < re.length; i++) { const q = re[i]; if (q === 0xffffffff) continue; const o = q * B, s = i * K; for (let k = 0; k < 3; k++) { d.setInt16(o + k * 2, Math.round(V[s + k] * sk), true); d.setInt8(o + 8 + k, Math.round(cl(V[s + 3 + k], -1, 1) * 127)); } d.setUint16(o + 12, Math.round(V[s + 6] * 65535), true); d.setUint16(o + 14, Math.round(V[s + 7] * 65535), true);
      if (jen === 'kepala') { d.setInt16(o + 6, Math.round(V[s + 16] * 255), true); for (let k = 0; k < 9; k++) d.setInt8(o + 16 + k, Math.round(cl(V[s + 18 + k] / MORF, -1, 1) * 127)); }
      else { let sisa = 255; const w = [0, 1, 2, 3].map(k => Math.round(V[s + 12 + k] * 255)); w.forEach(v => sisa -= v); w[0] += sisa; for (let k = 0; k < 4; k++) { d.setUint8(o + 16 + k, V[s + 8 + k]); d.setUint8(o + 20 + k, w[k]); } } }
    const v = ME.encodeGltfBuffer(X, u, B, 'ATTRIBUTES', 0), i = ME.encodeGltfBuffer(new Uint8Array(Uint16Array.from(out).buffer), out.length, 2, 'TRIANGLES', 0); kel[jen] = [u, B, pos, v.length, out.length, pos + v.length, i.length]; buf.push(v, i); pos += v.length + i.length;
  }
  let H = JSON.stringify({ tulang: h.tulang, leher: h.leher, morf: MORF, isi: kel }); while ((H.length + 4) % 4) H += ' '; const L = Buffer.alloc(4); L.writeUInt32LE(H.length); const out = Buffer.concat([L, Buffer.from(H), ...buf]); writeFileSync(new URL(`assets/sepeda/cewek-${nama}.bin`, akar), out); console.log(nama, 'kepala', kel.kepala[0], kel.kepala[4] / 3, 'badan', kel.badan[0], kel.badan[4] / 3, 'KB', (out.length / 1024).toFixed(0));
}
