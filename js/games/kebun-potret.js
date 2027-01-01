/* Banner obrolan Kebun Diary: tokoh setengah badan di kiri layar, digambar di atas dunianya. Yang digambar selalu cuma satu tokoh. */
import * as T from '../vendor/three.module.min.js';
import { potret, ekspresi, posekan } from './kebun-karakter.js?v=11';
const { min, max, PI, sin, abs } = Math;
const WARNA = { misa: '#7d5fb8', nadia: '#b06a45', raka: '#3f8fb8', galih: '#4f7d5f', laras: '#e0a83a', dewi: '#3f6fb8', rina: '#e07f9c', dimas: '#d08a3c', asep: '#c9503f', ojan: '#4f9a8a', nenek: '#4a8f94', kades: '#9a7448', mahmud: '#4a8f6a', hadi: '#7a8f5a' };
/* isi kalimatnya menentukan mukanya. yang paling khas dicek duluan */
const RASA = [['malu', /\bmalu|deg-degan|gemeter|gambar(in)? hati|kangen|suka sama kamu|sayang|buat aku\?|mikirin k|jangan minta lihat|pura-pura/i], ['sedih', /sedih|maaf|hilang|sepi|sakit|meninggal|capek|cemberut|berduka|ngilu|pegel|nangis|takut|gagal|nggak pulang|sendirian|kasihan|rusak/i], ['kaget', /\?!|!\?|^(hah|lho|eh|astaga|ya ampun|tunggu|waduh)\b|beneran\?|^b-/i], ['senang', /!|makasih|seneng|bangga|untung|haha|hehe|syukur|enak|lucu|asyik|bahagia|ketawa|hebat|juara|cakep/i]];
export const rasaDari = t => RASA.find(r => r[1].test(t))?.[0] || 'biasa';
export class Potret {
  constructor() {
    this.latar = new T.Scene(); this.scene = new T.Scene(); this.scene.add(new T.HemisphereLight('#fffaf0', '#c9a890', 2.1)); const l = new T.DirectionalLight('#fff1da', 2.2); l.position.set(3, 4, 6); this.scene.add(l); this.kain = new T.MeshLambertMaterial({ vertexColors: true }); this.cam = new T.PerspectiveCamera(13, 2, 1, 40); this.isi = new Map(); this.n = null; this.k = 0; this.ada = false; this.lompat = 0; this.atas = this.batas = 0; /* tinggi kotak tulisan dari atas layar, tokohnya berdiri di belakangnya */
    /* pita warna miring di belakang tokoh: pekat di kiri, hilang ke kanan */
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 1, 0]), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array([1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1]), 4));
    const pita = o => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: o, depthWrite: false, depthTest: false })); m.frustumCulled = false; m.matrixAutoUpdate = false; this.latar.add(m); return m; }; this.pita = [pita(.95), pita(.42), pita(.16)]; this.pita.forEach((m, i) => { m.renderOrder = i; });
  }
  /* yang baru diajak ngobrol disimpan, biar ngobrol lagi nggak perlu dibikin ulang */
  tampil(id, kosong) {
    const k = id + (kosong ? 1 : 0); let n = this.isi.get(k); if (!n) { n = potret(this.scene, id, kosong); n.id = id; n.g.visible = false; n.g.traverse(m => { if (m.material?.isMeshLambertMaterial) m.material = this.kain; }); if (this.isi.size > 3) { const [a, b] = this.isi.entries().next().value; this.isi.delete(a); this.lepas(b); } } else this.isi.delete(k); this.isi.set(k, n);
    if (this.n !== n) { if (this.n) this.n.g.visible = false; this.k = 0; } this.n = n; n.g.visible = true; this.ada = true; const w = new T.Color(WARNA[id] || n.warna), h = {}; w.getHSL(h); w.setHSL(h.h, min(.62, h.s), min(.52, max(.36, h.l))); this.pita[0].material.color.copy(w); this.pita[1].material.color.copy(w).lerp(new T.Color('#ffffff'), .55); this.pita[2].material.color.set('#ffffff');
  }
  rasa(r) { if (!this.n || this.n.rasa === r) return; this.n.rasa = r; if (r === 'senang' || r === 'kaget') this.lompat = 1; }
  tutup() { this.ada = false; }
  lepas(n) { n.g.removeFromParent(); n.g.traverse(m => m.geometry?.dispose()); }
  maju(dt, ngomong) {
    if (!this.n || !this.ada && !this.k) return; this.k = this.ada ? min(1, this.k + dt * 4.2) : max(0, this.k - dt * 6); const n = this.n; if (!this.k) { n.g.visible = false; this.n = null; return; }
    n.g.rotation.y = n.arah = .3; n.maju(dt, 0, ''); posekan(n, n.id); ekspresi(n, n.rasa || 'biasa', ngomong, dt); this.lompat = max(0, this.lompat - dt * 3.2); n.badan.position.y = sin(this.lompat * PI) * .05; n.kki.visible = n.kka.visible = false; this.batas = this.batas ? this.batas + (this.atas - this.batas) * min(1, dt * 14) : this.atas; if (n.rasa === 'sedih' || n.rasa === 'malu') n.kepala.rotation.x += .1 * min(1, dt * 12); if (ngomong) n.kepala.rotation.x += sin(n.t * 9) * .012;
  }
  gambar(r, W, H) {
    if (!this.k || !this.n) return; const c = this.cam, a = W / H, e = 1 - (1 - this.k) ** 3, tj = 13 * PI / 360, jauh = 10, t = Math.tan(tj) * jauh, l = t * a; if (c.aspect !== a) { c.aspect = a; c.updateProjectionMatrix(); }
    /* kepala tokoh selalu setinggi yang sama di layar, berapa pun lebar layarnya */
    const px = -l + min(l * .42, t * .92), yb = t * (1 - 2 * this.batas / H), s = min(1.5, (t - yb) / 1.17); c.position.set(0, 0, jauh); this.n.g.position.set(px - (1 - e) * t * 2.2, yb - .45 * s * this.skala(this.n), 0); this.n.g.scale.setScalar(this.skala(this.n) * s); 
    /* m: kiri bawah x y, lebar, tinggi, miring */
    const q = (m, x, y, w, h, mr) => m.matrix.set(w, mr, 0, x, 0, h, 0, y, 0, 0, 1, 0, 0, 0, 0, 1), L = l * 2, geser = (e - 1) * L; q(this.pita[0], -l - t + geser, -t, L * .74 + t, t * 1.66, t * .5); q(this.pita[1], px + t * .62 + geser * 1.4, -t, t * .5, t * 1.66, t * .5); q(this.pita[2], px - t * 1.15 + geser * 1.2, -t, t * 1.1, t * 1.66, t * .5);
    const au = r.autoClear; r.autoClear = false; r.setScissorTest(true); r.setScissor(0, H - this.batas - 30, W, this.batas + 30); r.render(this.latar, c); r.clearDepth(); r.render(this.scene, c); r.setScissorTest(false); r.autoClear = au;
  }
  skala(n) { return n.sk ||= n.g.scale.x; }
  buang() { for (const n of this.isi.values()) this.lepas(n); this.isi.clear(); this.n = null; this.k = 0; this.kain.dispose(); for (const p of this.pita) p.material.dispose(); this.pita[0].geometry.dispose(); }
}
