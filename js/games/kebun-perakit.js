/* Perakit potret, jalan di Worker supaya layar nggak pernah berhenti waktu karakter setengah badan disiapkan.
   Tokohnya dirakit dan titik kembarnya disatukan di sini, terus dikirim sebagai larik. Disusun lagi di kebun-potret.js. */
import { potret } from './kebun-karakter.js?v=14';
import { rapatkan } from './kebun-bentuk.js?v=14';
/* benda 3D jadi daftar rata: induk, letak, bentuk. sebutan: nama tiap bagian di tokohnya (kepala, mata, mulut, ...) */
function kemas(n) {
  const daftar = [], nomor = new Map(), bentuk = [], noBentuk = new Map(), kirim = [];
  const jalan = (o, induk) => { nomor.set(o, daftar.length); const d = { induk, p: o.position.toArray(), r: [o.rotation.x, o.rotation.y, o.rotation.z], s: o.scale.toArray(), lihat: o.visible, y: o.userData.y }; daftar.push(d); if (o.isMesh) { let k = noBentuk.get(o.geometry); if (k === undefined) { const g = rapatkan(o.geometry); k = bentuk.length; noBentuk.set(o.geometry, k); const b = { p: g.attributes.position.array, n: g.attributes.normal.array, c: g.attributes.color.array, i: g.index.array }; bentuk.push(b); for (const q of Object.values(b)) kirim.push(q.buffer); } d.bentuk = k; d.garis = !o.material.isMeshLambertMaterial; } const i = nomor.get(o); for (const c of o.children) jalan(c, i); };
  jalan(n.g, -1); const sebut = {}, lain = {}, satu = v => v?.isObject3D && nomor.has(v) ? nomor.get(v) : null;
  for (const [k, v] of Object.entries(n)) { if (k === 'scene') continue; if (v === null || typeof v !== 'object') { if (typeof v !== 'function') lain[k] = v; } else if (v.isObject3D) { if (nomor.has(v)) sebut[k] = satu(v); } else { const a = Object.entries(v).map(([q, w]) => [q, satu(w)]); if (a.every(q => q[1] !== null)) sebut[k] = Array.isArray(v) ? a.map(q => q[1]) : Object.fromEntries(a); } }
  return [{ daftar, bentuk, sebut, lain }, [...new Set(kirim)]];
}
const kosong = { add() {}, remove() {} };
self.onmessage = e => { const { k, id, polos } = e.data; try { const [isi, kirim] = kemas(potret(kosong, id, polos)); self.postMessage({ k, isi }, kirim); } catch (x) { self.postMessage({ k, gagal: String(x) }); } };
