/* Cerita pembuka Mancing Nusantara: kantor, kenangan kakek, resign, naik kapal, sampai di pulau.
   Kantornya panggung 3D kecil sendiri. Adegan pulau memakai dunia yang sudah ada. */
import * as T from '../vendor/three.module.min.js';
import { Orang, Oren, Perahu, satu, bahan } from './mancing-orang.js?v=3';
import { lantai } from './mancing-peta.js?v=2';
const { sin, cos, min, max, PI, atan2, random } = Math, lerp = (a, b, k) => a + (b - a) * k, halus = k => { k = max(0, min(1, k)); return k * k * (3 - 2 * k); };
export const BAJU = { gaya: 'belah', rambut: '#2a2328', baju: '#fffaf2', baju2: '#fffaf2', kemeja: '#d6352f', celana: '#2b2d38', panjang: 1, sepatu: '#25262e', sol: '#ffffff', utama: 1 };
const KAKEK = { gaya: 'kakek', rambut: '#eceaea', janggut: '#f6f4f2', baju: '#a8623a', baju2: '#f2d9a8', celana: '#4a4f5f', topi: 'caping' };

/* urutan cerita: [adegan, siapa yang bicara, kalimat] */
export const CERITA = [
  ['malam', '', ['Jam sembilan malam. {n} masih di kantor.', 'Lembur lagi. Udah lima tahun kayak gini terus.']],
  ['foto', '', ['Di mejanya ada foto almarhum Kakek.', '{n} jadi inget obrolan mereka dulu.']],
  ['kenangan', 'Kakek', ['{n}, nanti kalau kamu capek, pergilah ke Pulau Bakumpai.', 'Rumah Kakek di sana buat kamu. Hidup tenang, mancing, dengerin ombak.']],
  ['resign', '{n}', ['Pak, ini surat resign saya.', 'Saya mau pindah ke pulau.']],
  ['kapal', '', ['Satu tas, satu tiket kapal, dan alamat rumah peninggalan Kakek.', 'Pulau Bakumpai mulai kelihatan.']],
  ['tiba', '', ['Di dermaga, ada kucing oren yang udah nungguin.', 'Di kalungnya ada tulisan: Moka.', 'Mulai hari ini, {n} tinggal di sini.']]
];

const kotak = new T.BoxGeometry(1, 1, 1).toNonIndexed(), tabung = new T.CylinderGeometry(1, 1, 1, 16).toNonIndexed();
const K = (w, x, y, z, a, b, c, r) => ({ g: kotak, w, p: [x, y, z], s: [a, b, c], r }), C = (w, x, y, z, r, h, rot) => ({ g: tabung, w, p: [x, y, z], s: [r, h, r], r: rot });
const jadi = b => { const m = new T.Mesh(satu(b), bahan().cat); return m; };
function kota(malam) { /* pemandangan dari jendela */
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'), l = g.createLinearGradient(0, 0, 0, 256); (malam ? ['#141c3f', '#3a3a70'] : ['#8fd0f0', '#e6f6ff']).forEach((w, i) => l.addColorStop(i, w)); g.fillStyle = l; g.fillRect(0, 0, 512, 256); let s = 7; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (const lap of [0, 1]) for (let x = -10; x < 512;) { const w = 34 + r() * 42, h = 70 + r() * 110 - lap * 30; g.fillStyle = malam ? ['#222a55', '#161c3c'][lap] : ['#a9c4d6', '#7f9fb8'][lap]; g.fillRect(x, 256 - h, w, h); for (let a = x + 6; a < x + w - 8; a += 11) for (let b = 256 - h + 9; b < 250; b += 14) if (r() < (malam ? .42 : .8)) { g.fillStyle = malam ? r() < .8 ? '#ffd98a' : '#9fd0ff' : '#dcecf5'; g.fillRect(a, b, 5, 7); } x += w + 3; }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
class Kantor {
  constructor(renderer) {
    const s = this.scene = new T.Scene(), b = [K('#6d7488', 0, -.05, 0, 14, .1, 9), K('#c9cede', 0, 1.9, -2.5, 14, 3.9, .1), K('#8a90a6', 0, .12, -2.42, 14, .24, .08)]; s.background = new T.Color('#10131f');
    for (let i = -6; i <= 6; i++) b.push(K('#646b7f', i, .002, 0, .03, .01, 9)); for (const x of [-3.2, 3.2]) b.push(K('#5a6076', x, 1.9, -2.36, .34, 3.9, .3));
    const meja = (x, z, k) => { b.push(K('#c99a62', x, .5, z, 1.9 * k, .07, .85), K('#a8784a', x - .86 * k, .24, z, .08, .48, .75), K('#a8784a', x + .86 * k, .24, z, .08, .48, .75), K('#b88a56', x, .3, z + .36, 1.7 * k, .34, .05)); };
    meja(0, .68, 1); for (const [x, z] of [[-3.3, -1], [3.4, -1.1]]) { meja(x, z, .9); b.push(K('#2b3042', x, .82, z, .66, .42, .05), K('#2b3042', x, .58, z, .1, .12, .1), K('#f4f1e8', x + .55, .57, z, .3, .08, .36)); }
    /* kursi, tumpukan kertas, gelas kopi, tempat sampah, jam */
    b.push(K('#34405f', 0, .62, -.36, .62, .74, .1), K('#34405f', 0, .3, -.06, .6, .1, .56), C('#23283a', 0, .14, -.06, .05, .28), C('#23283a', 0, .03, -.06, .26, .05)); for (let i = 0; i < 9; i++) b.push(K(i % 2 ? '#fffaf0' : '#e6e0d2', .72 + (i % 3 - 1) * .02, .555 + i * .035, .56 + (i % 2) * .02, .34, .033, .42, [0, (i % 4 - 1.5) * .08, 0])); for (const [x, z, w] of [[-.14, .98, '#e0563b'], [.02, .94, '#fff8ec'], [-.28, .92, '#3f7fb5']]) b.push(C(w, x, .6, z, .05, .12)); b.push(C('#5a6076', 1.5, .2, .7, .2, .4), K('#fffaf0', 1.46, .43, .7, .14, .12, .12, [.4, .5, .2]), C('#fffaf0', 2.1, 2.75, -2.4, .32, .06, [PI / 2, 0, 0]), C('#3a3f4a', 2.1, 2.75, -2.42, .37, .05, [PI / 2, 0, 0]), K('#2b2430', 2.02, 2.8, -2.35, .2, .035, .02, [0, 0, -.5]), K('#2b2430', 2.1, 2.86, -2.35, .025, .24, .02));
    b.push(C('#8a5a36', -2, .22, -1.9, .2, .42)); for (let i = 0; i < 7; i++) b.push(K(i % 2 ? '#4f9a5a' : '#3f8a4c', -2 + sin(i * 2.4) * .17, .75 + i * .05, -1.9 + cos(i * 2.4) * .17, .13, .62, .04, [cos(i * 2.4) * .4, i * 2.4, -sin(i * 2.4) * .4])); s.add(jadi(b));
    this.jendela = [kota(1), kota(0)]; this.kaca = new T.MeshBasicMaterial({ map: this.jendela[0] }); for (const x of [-1.6, 1.6]) { const m = new T.Mesh(new T.PlaneGeometry(2.7, 1.5), this.kaca); m.position.set(x * .98 - .0, 1.95, -2.43); s.add(m); s.add(jadi([K('#eef1f7', x * .98, 1.95, -2.41, .05, 1.5, .04), K('#eef1f7', x * .98, 1.18, -2.4, 2.8, .07, .1), K('#eef1f7', x * .98, 2.72, -2.4, 2.8, .07, .1)])); }
    /* monitor menghadap kursi */
    this.monitor = new T.Group(); this.monitor.position.set(-.62, .54, .62); this.monitor.rotation.y = atan2(.62, -.55); const lyr = new T.Mesh(new T.PlaneGeometry(.62, .4), new T.MeshBasicMaterial({ color: '#bfe4ff' })); lyr.position.set(0, .36, .035); this.monitor.add(jadi([K('#2b3042', 0, .36, 0, .7, .48, .06), K('#2b3042', 0, .08, -.02, .09, .16, .08), K('#2b3042', 0, .01, 0, .32, .025, .22)]), lyr); s.add(this.monitor);
    this.papanTik = jadi([K('#e6e8f0', 0, .55, .46, .5, .03, .17)]); s.add(this.papanTik); this.surat = jadi([K('#ffffff', .12, .55, .72, .34, .015, .24, [0, .2, 0]), K('#e0563b', .12, .561, .72, .06, .008, .06, [0, .2, 0])]); s.add(this.surat);
    /* foto kakek dipotret dari tokoh 3D-nya */
    const rt = this.rt = new T.WebGLRenderTarget(256, 256, { samples: 4 }), fs = new T.Scene(), fk = new T.PerspectiveCamera(26, 1, .1, 20), kk = new Orang(fs, KAKEK); fs.background = new T.Color('#8fc9d8'); fs.add(new T.HemisphereLight('#fff', '#d9c0a0', 3)); for (let i = 0; i < 20; i++) kk.maju(1 / 30, 0, ''); fk.position.set(.25, 1.18, 2.9); fk.lookAt(0, 1.02, 0); renderer.setRenderTarget(rt); renderer.render(fs, fk); renderer.setRenderTarget(null); fs.traverse(o => o.geometry?.dispose());
    this.foto = new T.Group(); this.foto.position.set(.36, .54, .92); this.foto.rotation.set(-.14, .16, 0); const ft = new T.Mesh(new T.PlaneGeometry(.24, .24), new T.MeshBasicMaterial({ map: rt.texture })); ft.position.set(0, .16, .022); this.foto.add(jadi([K('#8a5a36', 0, .16, 0, .32, .32, .035)]), ft); s.add(this.foto);
    this.aku = new Orang(s, { ...BAJU, kemeja: '', baju: '#f3f6fc', baju2: '#ffffff', dasi: '#3a5a9a', utama: 0 }); this.bos = new Orang(s, { baju: '#3a4058', baju2: '#ffffff', dasi: '#c9403a', celana: '#3a4058', rambut: '#5a5458', kumis: '#5a5458', kacamata: 1, kulit: '#eab083', besar: 1.06 });
    this.langit = new T.HemisphereLight('#aebfff', '#50506a', 1); this.lampu = new T.PointLight('#ffdca0', 7, 9, 1.6); this.lampu.position.set(.7, 2.5, 1.5); this.cahayaLayar = new T.PointLight('#8fd0ff', 1.6, 3, 1.6); this.cahayaLayar.position.set(-.42, .95, .5); this.surya = new T.DirectionalLight('#fff3dc', 2); this.surya.position.set(-2, 5, 5); s.add(this.langit, this.lampu, this.cahayaLayar, this.surya);
  }
  atur(siang) { this.kaca.map = this.jendela[siang]; this.scene.background.set(siang ? '#aebccc' : '#10131f'); this.langit.intensity = siang ? 1.7 : .75; this.langit.color.set(siang ? '#ffffff' : '#a4b4ff'); this.lampu.visible = this.cahayaLayar.visible = !siang; this.surya.visible = !!siang; this.monitor.visible = this.papanTik.visible = this.foto.visible = !siang; this.surat.visible = this.bos.g.visible = !!siang; const a = this.aku; if (siang) { a.g.position.set(1.12, 0, 1.12); a.arah = a.g.rotation.y = atan2(-1.12, -1.05); this.bos.g.position.set(0, .2, 0); this.bos.arah = this.bos.g.rotation.y = .5; } else { a.g.position.set(0, .2, 0); a.arah = a.g.rotation.y = 0; } }
  buang() { this.scene.traverse(o => { o.geometry?.dispose(); if (o.material?.isMeshBasicMaterial && !Object.values(bahan()).includes(o.material)) o.material.dispose(); }); this.jendela.forEach(t => t.dispose()); this.rt.dispose(); }
}

export class Cerita {
  constructor(renderer, scene, dunia) { this.r = renderer; this.pulau = scene; this.dunia = dunia; this.kantor = new Kantor(renderer); this.kamera = new T.PerspectiveCamera(34, 2, .1, 220); this.t = 0; this.kini = ''; this.kelompok = []; this.scene = this.kantor.scene; }
  bersihkan() { for (const o of this.kelompok) { this.pulau.remove(o.g); o.g.traverse(x => x.geometry?.dispose()); } this.kelompok = []; }
  mulai(nama) {
    this.bersihkan(); this.kini = nama; this.t = 0; const luar = !['malam', 'foto', 'resign'].includes(nama); this.scene = luar ? this.pulau : this.kantor.scene; if (!luar) { this.kantor.atur(nama === 'resign' ? 1 : 0); }
    if (nama === 'kenangan') { this.malam = this.dunia.waktu(17.9, 0); this.kakek = new Orang(this.pulau, KAKEK); this.kakek.g.position.set(2.45, .72, 38.1); this.bocah = new Orang(this.pulau, { ...BAJU, kemeja: '', baju: '#ffc83d', baju2: '#fff3df', panjang: 0, celana: '#3f6fa3', besar: .68, utama: 0 }); this.bocah.g.position.set(3.4, .72, 38.2); this.kelompok = [this.kakek, this.bocah]; }
    if (nama === 'kapal') { this.malam = this.dunia.waktu(7.2, 0); this.kpl = new Perahu(this.pulau, 2); this.kpl.g.position.set(8, 0, 62); this.kpl.arah = this.kpl.g.rotation.y = PI; this.aku = new Orang(this.pulau, { ...BAJU, utama: 0 }); this.kelompok = [this.kpl, this.aku]; }
    if (nama === 'tiba') { this.malam = this.dunia.waktu(7.4, 0); this.aku = new Orang(this.pulau, { ...BAJU, utama: 0 }); this.aku.g.position.set(3, .72, 36); this.aku.arah = this.aku.g.rotation.y = PI; this.moka = new Oren(this.pulau); this.moka.g.position.set(3.7, .72, 30.2); this.moka.arah = this.moka.g.rotation.y = -.2; this.kelompok = [this.aku, this.moka]; }
    this.maju(1 / 60);
  }
  maju(dt) {
    this.t += dt; const t = this.t, k = this.kamera, lihat = (x, y, z, a, b, c, f) => { k.position.set(x, y, z); k.lookAt(a, b, c); if (k.fov !== f) { k.fov = f; k.updateProjectionMatrix(); } }, n = this.kantor;
    if (this.kini === 'malam') { n.aku.maju(dt, 0, 'ketik'); const q = halus(t / 9); lihat(lerp(2, 1, q), lerp(1.95, 1.5, q), lerp(4.6, 3.3, q), 0, .82, 0, 36); n.cahayaLayar.intensity = 1.6 + sin(t * 7) * .12; }
    else if (this.kini === 'foto') { n.aku.maju(dt, 0, 'lesu'); const q = halus(t / 7); lihat(lerp(.95, .72, q), lerp(1.08, .98, q), lerp(2.35, 2.0, q), lerp(.12, .2, q), .7, .5, 36); }
    else if (this.kini === 'resign') { n.aku.maju(dt, 0, ''); n.bos.maju(dt, 0, 'lesu'); n.bos.kepala.rotation.x = -.12 + sin(t * 1.3) * .03; const q = halus(t / 8); lihat(lerp(-2.1, -1.7, q), 1.75, lerp(3.6, 3.2, q), .45, .8, .35, 36); }
    else if (this.kini === 'kenangan') { this.kakek.maju(dt, 0, 'duduk'); this.bocah.maju(dt, 0, 'duduk'); this.kakek.kepala.rotation.y = lerp(0, .5, halus(t - 1)); this.bocah.kepala.rotation.y = lerp(0, -.6, halus(t - .6)); const q = halus(t / 10); lihat(lerp(5.4, 4.6, q), lerp(3.2, 2.7, q), lerp(43.6, 42.6, q), 2.9, 1.05, 38, 34); if (random() < dt * .6) this.dunia.riak(1 + random() * 5, 40.5 + random() * 2, .8); }
    else if (this.kini === 'kapal') { const p = this.kpl.g.position; p.z = max(47, p.z - dt * 2.3); this.kpl.maju(dt, 4); const d = this.kpl.duduk; this.aku.g.position.set(p.x, this.kpl.b.position.y + .46, p.z - d.z - .75); this.aku.arah = PI - .5; this.aku.maju(dt, 0, ''); const q = halus(t / 9); lihat(p.x + lerp(5.4, 3.4, q), lerp(3.4, 4.4, q), p.z + lerp(5.5, 7.4, q), p.x - 1, .9, p.z - lerp(1, 5, q), 38); if (random() < dt * 9) { this.dunia.riak(p.x, p.z + 2.6, .9 + random() * .7); this.dunia.percik(p.x, .1, p.z + 2.4, 3, .6); } }
    else if (this.kini === 'tiba') { const p = this.aku.g.position, jalan = p.z > 31.7; if (jalan) p.z -= dt * 1.9; p.y = lantai(p.x, p.z); if (!jalan) this.aku.arah = atan2(.7, -1.4); this.aku.maju(dt, jalan ? 2.2 : 0, !jalan && t < 6 ? 'dada' : ''); this.moka.arah = atan2(p.x - 3.7, p.z - 30.2); this.moka.maju(dt, 0, 1, t < 4 ? 1 : 0); const q = halus(t / 6); lihat(lerp(-.6, .6, q), lerp(3.4, 2.7, q), lerp(25.4, 26.6, q), 3.3, .95, lerp(32.6, 31.2, q), 34); }
    if (this.scene === this.pulau) { const f = this.kpl && this.kini === 'kapal' ? this.kpl.g.position : { x: 3, z: 36 }; this.dunia.maju(dt, this.waktu = (this.waktu || 0) + dt, f, this.malam || 0, 0); }
  }
  ukur(w, h) { this.kamera.aspect = w / h; /* gambar digeser naik supaya tidak ketutup kotak teks */ this.kamera.setViewOffset(w, h, 0, h * .1, w, h); this.kamera.updateProjectionMatrix(); }
  gambar() { this.r.render(this.scene, this.kamera); }
  buang() { this.bersihkan(); this.kantor.buang(); }
}
