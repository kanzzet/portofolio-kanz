/* Banner obrolan Kebun Diary: tokoh setengah badan di kiri layar, digambar di atas dunianya. Yang digambar selalu cuma satu tokoh.
   Tokohnya dirakit di Worker (kebun-perakit.js) begitu pemain mendekat. Kalau belum siap waktu diajak ngobrol, kotaknya kebuka dulu dan tokohnya nyusul. */
import * as T from '../vendor/three.module.min.js';
import { potret, ekspresi, posekan } from './kebun-karakter.js?v=14';
import { Orang, bahan } from './mancing-orang.js?v=4';
const { min, max, PI, sin } = Math, SIMPAN = 8;
/* isi kalimatnya menentukan mukanya. yang paling khas dicek duluan */
const RASA = [['malu', /\bmalu|deg-degan|gemeter|gambar(in)? hati|kangen|suka sama kamu|sayang|buat aku\?|mikirin k|jangan minta lihat|pura-pura/i], ['sedih', /sedih|maaf|hilang|sepi|sakit|meninggal|capek|cemberut|berduka|ngilu|pegel|nangis|takut|gagal|nggak pulang|sendirian|kasihan|rusak/i], ['kaget', /\?!|!\?|^(hah|lho|eh|astaga|ya ampun|tunggu|waduh)\b|beneran\?|^b-/i], ['senang', /!|makasih|seneng|bangga|untung|haha|hehe|syukur|enak|lucu|asyik|bahagia|ketawa|hebat|juara|cakep/i]];
export const rasaDari = t => RASA.find(r => r[1].test(t))?.[0] || 'biasa';
/* kiriman Worker disusun lagi jadi tokoh yang bisa bergerak */
function susun({ daftar, bentuk, sebut, lain }, kain) {
  const garis = bahan().garis, G = bentuk.map(b => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(b.p, 3)); g.setAttribute('normal', new T.BufferAttribute(b.n, 3)); g.setAttribute('color', new T.BufferAttribute(b.c, 3)); g.setIndex(new T.BufferAttribute(b.i, 1)); return g; }), isi = [];
  for (const d of daftar) { const o = d.bentuk === undefined ? new T.Group() : new T.Mesh(G[d.bentuk], d.garis ? garis : kain); o.position.set(...d.p); o.rotation.set(...d.r); o.scale.set(...d.s); o.visible = d.lihat; if (d.y !== undefined) o.userData.y = d.y; if (d.induk >= 0) isi[d.induk].add(o); isi.push(o); }
  const n = Object.assign(Object.create(Orang.prototype), lain); for (const [k, v] of Object.entries(sebut)) n[k] = typeof v === 'number' ? isi[v] : Array.isArray(v) ? v.map(i => isi[i]) : Object.fromEntries(Object.entries(v).map(([q, i]) => [q, isi[i]])); return n;
}
export class Potret {
  constructor() {
    this.scene = new T.Scene(); this.scene.add(new T.HemisphereLight('#fffaf0', '#c9a890', 2.1)); const l = new T.DirectionalLight('#fff1da', 2.2); l.position.set(3, 4, 6); this.scene.add(l); this.kain = new T.MeshLambertMaterial({ vertexColors: true }); this.cam = new T.PerspectiveCamera(13, 2, 1, 40); this.isi = new Map(); this.minta = new Set(); this.baru = []; this.n = null; this.mau = ''; this.r = 'biasa'; this.k = 0; this.ada = false; this.lompat = 0; this.atas = this.batas = 0; /* tinggi kotak tulisan dari atas layar, tokohnya berdiri di belakangnya */
    try { this.kerja = new Worker(new URL('./kebun-perakit.js?v=14', import.meta.url), { type: 'module' }); this.kerja.onmessage = e => { const { k, isi, gagal } = e.data; this.pernah = 1; if (!this.minta.delete(k)) return; if (gagal) this.rakit(k); else this.terima(k, susun(isi, this.kain)); }; this.kerja.onerror = e => { e.preventDefault?.(); this.tanpaKerja(); }; } catch { this.kerja = null; }
  }
  /* browser lama: dirakit di sini aja, tapi cuma yang lagi ditunggu */
  tanpaKerja() { this.kerja?.terminate(); this.kerja = null; this.minta.clear(); if (this.mau && !this.isi.has(this.mau)) this.rakit(this.mau); }
  rakit(k) { const n = potret(this.scene, k.slice(0, -1), +k.at(-1)); n.g.traverse(m => { if (m.material?.isMeshLambertMaterial) m.material = this.kain; }); this.terima(k, n); }
  terima(k, n) { n.id = k.slice(0, -1); n.g.visible = false; this.scene.add(n.g); this.isi.set(k, n); this.baru.push(n); for (const [a, b] of this.isi) { if (this.isi.size <= SIMPAN) break; if (b !== this.n && b !== n && a !== this.mau) { this.isi.delete(a); this.lepas(b); } } if (this.ada && this.mau === k) this.pakai(n); }
  /* dipanggil waktu pemain mendekat */
  siapkan(id, polos) { const k = id + (polos ? 1 : 0); if (!this.kerja || this.isi.has(k) || this.minta.has(k)) return; this.minta.add(k); this.kerja.postMessage({ k, id, polos: polos ? 1 : 0 }); }
  /* yang baru diajak ngobrol disimpan, biar ngobrol lagi nggak perlu dibikin ulang */
  tampil(id, polos) {
    const k = id + (polos ? 1 : 0), n = this.isi.get(k); this.mau = k; this.ada = true; this.r = 'biasa'; if (n) { this.isi.delete(k); this.isi.set(k, n); this.pakai(n); return; }
    if (this.n) this.n.g.visible = false; this.n = null; this.k = 0; if (this.kerja) { this.siapkan(id, polos); /* Worker yang nggak pernah menjawab (WebView tertentu) ditinggal */ if (!this.pernah) setTimeout(() => { if (this.kerja && !this.pernah) this.tanpaKerja(); }, 3500); } else this.rakit(k);
  }
  pakai(n) { if (this.n !== n) { if (this.n) this.n.g.visible = false; this.k = 0; this.batas = this.atas; } this.n = n; n.rasa = this.r; n.g.visible = true; }
  rasa(r) { if (this.r === r && (!this.n || this.n.rasa === r)) return; this.r = r; if (!this.n) return; this.n.rasa = r; if (r === 'senang' || r === 'kaget') this.lompat = 1; }
  tutup() { this.ada = false; this.mau = ''; }
  lepas(n) { n.g.removeFromParent(); n.g.traverse(m => m.geometry?.dispose()); this.baru = this.baru.filter(q => q !== n); }
  maju(dt, ngomong) {
    if (!this.n || !this.ada && !this.k) return; this.k = this.ada ? min(1, this.k + dt * 4.2) : max(0, this.k - dt * 6); const n = this.n; if (!this.k) { n.g.visible = false; this.n = null; return; }
    n.g.rotation.y = n.arah = .3; n.maju(dt, 0, ''); posekan(n, n.id); ekspresi(n, n.rasa || 'biasa', ngomong, dt); this.lompat = max(0, this.lompat - dt * 3.2); n.badan.position.y = sin(this.lompat * PI) * .05; n.kki.visible = n.kka.visible = false; this.batas = this.batas ? this.batas + (this.atas - this.batas) * min(1, dt * 14) : this.atas; if (n.rasa === 'sedih' || n.rasa === 'malu') n.kepala.rotation.x += .1 * min(1, dt * 12); if (ngomong) n.kepala.rotation.x += sin(n.t * 9) * .012;
  }
  letak(n, W, H, e, batas) { /* kepala tokoh selalu setinggi yang sama di layar, berapa pun lebar layarnya */
    const c = this.cam, a = W / H, jauh = 10, t = Math.tan(13 * PI / 360) * jauh, l = t * a, px = -l + min(l * .42, t * .92), yb = t * (1 - 2 * batas / H), s = min(1.5, (t - yb) / 1.17), k = n.sk ||= n.g.scale.x; if (c.aspect !== a) { c.aspect = a; c.updateProjectionMatrix(); } c.position.set(0, 0, jauh); n.g.position.set(px - (1 - e) * t * 2.2, yb - .45 * s * k, 0); n.g.scale.setScalar(k * s);
  }
  lukis(r, W, H, y, w, h) { const au = r.autoClear; r.autoClear = false; r.setScissorTest(true); r.setScissor(0, y, w, h); r.clearDepth(); r.render(this.scene, this.cam); r.setScissorTest(false); r.autoClear = au; }
  /* yang baru jadi dikirim ke kartu grafis duluan, satu per bingkai, di satu titik yang langsung ketimpa gambar dunianya */
  hangatkan(r, W, H) { const n = this.baru.shift(); if (!n || n === this.n) return; this.letak(n, W, H, 1, H * .7); const lama = this.n?.g.visible; if (this.n) this.n.g.visible = false; n.g.visible = true; const sembunyi = []; n.g.traverse(o => { if (!o.visible) { o.visible = true; sembunyi.push(o); } }); this.lukis(r, W, H, 0, 1, 1); for (const o of sembunyi) o.visible = false; n.g.visible = false; if (this.n) this.n.g.visible = lama; }
  gambar(r, W, H) { if (!this.k || !this.n) return; this.letak(this.n, W, H, 1 - (1 - this.k) ** 3, this.batas); this.lukis(r, W, H, H - this.batas - 30, W, this.batas + 30); }
  buang() { this.kerja?.terminate(); this.kerja = null; this.mau = ''; for (const n of this.isi.values()) this.lepas(n); this.isi.clear(); this.minta.clear(); this.n = null; this.k = 0; this.kain.dispose(); }
}
