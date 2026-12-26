/* Kucing-kucing Sepedaan Sore: bentuk dari assets/sepeda/*.bin, corak bulunya digambar di shader. */
import * as T from '../vendor/three.module.min.js';
import { MeshoptDecoder as MD } from '../vendor/meshopt_decoder.module.js';
import { bahan, di, tinggi, S, S_REL, REL, LAMPU, PANJANG } from './sepeda-dunia.js?v=1';

const { min, max, abs, sin, cos, atan2, hypot, sqrt, random, PI } = Math, cl = (v, a, b) => max(a, min(b, v)), simpan = new Map();
export async function ambil(n) {
  if (simpan.has(n)) return simpan.get(n); await MD.ready; const res = await fetch('assets/sepeda/' + n + '.bin?v=1'); if (!res.ok) throw new Error('gagal memuat ' + n);
  const b = await res.arrayBuffer(), L = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, L))), d = new Uint8Array(b, 4 + L), nv = h.isi.v[1], V = new Uint8Array(nv * 16), I = new Uint8Array(h.isi.i[1] * 2), dv = new DataView(V.buffer), g = new T.BufferGeometry();
  MD.decodeGltfBuffer(V, nv, 16, d.subarray(0, h.isi.v[4]), 'ATTRIBUTES', 'NONE'); MD.decodeGltfBuffer(I, h.isi.i[1], 2, d.subarray(h.isi.i[3], h.isi.i[3] + h.isi.i[4]), 'TRIANGLES', 'NONE');
  const P = new Float32Array(nv * 3), N = new Int8Array(nv * 4), W = new Uint8Array(nv * 4), B = new Float32Array(nv); for (let i = 0; i < nv; i++) { const o = i * 16; for (let k = 0; k < 3; k++) { P[i * 3 + k] = dv.getInt16(o + k * 2, true) / 32768; N[i * 4 + k] = dv.getInt8(o + 8 + k); } B[i] = dv.getInt16(o + 6, true); W.set(V.subarray(o + 12, o + 16), i * 4); }
  g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 4, true)); g.setAttribute('warna', new T.BufferAttribute(W, 4, true)); g.setAttribute('bagian', new T.BufferAttribute(B, 1)); g.setIndex(new T.BufferAttribute(new Uint16Array(I.buffer), 1)); g.computeBoundingSphere(); g.userData.leher = h.leher; simpan.set(n, g); return g;
}
const W3 = s => { const c = new T.Color(s); return new T.Vector3(c.r, c.g, c.b); };
/* pola: loreng, belang, putih, ujung gelap */
export function bulu(o) {
  const u = { uA: { value: W3(o.a) }, uB: { value: W3(o.b || o.a) }, uC: { value: W3(o.c || o.b || o.a) }, uPola: { value: new T.Vector4(...(o.pola || [0, 0, 0, 0])) }, uMata: { value: W3(o.mata || '#d8b23a') }, uLampu: { value: new T.Vector3() }, uLangkah: { value: new T.Vector2() }, uBenih: { value: o.benih || 0 } };
  const m = bahan('kucing', { side: T.DoubleSide }, { kunci: 'v1', uniforms: u, vPars: 'attribute float bagian;varying vec3 vO;varying float vB;uniform vec2 uLangkah;', vMulai: 'vO=position;vB=bagian;if(uLangkah.y>0.&&bagian<.5){float kk=max(.165-position.y,0.);float f=uLangkah.x+(position.x>0.?3.14159:0.)+(position.z>0.?1.4:0.);transformed.z+=sin(f)*kk*.42*uLangkah.y;transformed.y+=max(cos(f),0.)*kk*.16*uLangkah.y;}',
    fPars: 'uniform vec3 uA,uB,uC,uMata,uLampu;uniform vec4 uPola;uniform float uBenih;varying vec3 vO;varying float vB;', fWarna: `vec3 dasar=uA;float sinarMata=0.;if(vB<.5){float n1=texture2D(tDerau,vO.zy*2.1+uBenih).r,n2=texture2D(tDerau,vO.xz*2.3+uBenih*1.7+vO.y).g,hal=texture2D(tDerau,vO.zy*vec2(6.,17.)).r;float lr=sin((vO.z+vO.y*.45)*92.+n1*7.+abs(vO.x)*9.);dasar=mix(dasar,uB,smoothstep(.12,.62,lr)*uPola.x*.85);dasar=mix(dasar,uB,smoothstep(.5,.56,n1)*uPola.y);dasar=mix(dasar,uC,smoothstep(.57,.62,n2)*uPola.y);dasar=mix(dasar,uB,vWarna.g*uPola.w);dasar=mix(dasar,vec3(.86,.83,.78),vWarna.r*uPola.z);dasar=mix(dasar,vec3(.78,.36,.36),vWarna.b*.85);dasar*=.84+.32*hal;dasar*=.42+.58*vWarna.a;}
else if(vB<1.5){vec2 q=(vWarna.rg-.5)*2.;float r=length(q);dasar=mix(uMata,uMata*.45,smoothstep(.35,.95,r));dasar=mix(dasar,vec3(.01),smoothstep(.78,.92,r));float pp=length(q*vec2(mix(2.3,1.25,uMalam),1.));dasar=mix(dasar,vec3(.006),smoothstep(.62,.54,pp));sinarMata=smoothstep(.62,.5,pp);float hl=smoothstep(.2,.13,length(q-vec2(.26,.34)))+.5*smoothstep(.12,.07,length(q+vec2(.25,.3)));dasar+=hl*1.6;}
else if(vB<2.5)dasar=vec3(.9);else if(vB<3.5)dasar=uA*.12;else if(vB<4.5)dasar=mix(vec3(.78,.47,.33),vec3(.8,.36,.27),vWarna.b)*(.5+.5*vWarna.a);else{float k=texture2D(tDerau,vO.xz*5.).r;dasar=uB*(.8+.3*k)*(.45+.55*vWarna.a);}diffuseColor.rgb=dasar;`,
    fAkhir: 'outgoingLight+=diffuseColor.rgb*uLampu*uMalam;if(uKilat>0.)outgoingLight+=sinarMata*vec3(.25,1.,.55)*1.4;' });
  m.userData.u = u; return m;
}
const cahaya = (x, y, z, v) => { v.set(.09, .09, .12); for (const l of LAMPU) { const d = hypot(l.x - x, l.y - y, l.z - z); if (d < l.r) { const k = (1 - d / l.r) ** 2 * l.k * 1.7; v.x += l.c[0] * k; v.y += l.c[1] * k; v.z += l.c[2] * k; } } };

const ORENJI = { a: '#e08a3c', b: '#b8591d', mata: '#c9a227' };
export const KUCING = [
  { id: 'mochi', nama: 'Mochi', ket: 'Penjaga tembok laut', di: () => [S.pantai + 34, -3.75, .84, -.5], pose: 'duduk', bulu: { ...ORENJI, pola: [.8, 0, 1, 0] } },
  { id: 'kuro', nama: 'Kuro', ket: 'Hitam, suka nongkrong di depan kafe', di: () => [S.toko + 24.7, -4.4, .56, .3], pose: 'duduk', bulu: { a: '#26242a', b: '#1a191e', mata: '#e0c02c' } },
  { id: 'tora', nama: 'Tora', ket: 'Loreng, tukang patroli toko', di: () => [S.toko + 62, 4.3, .06, 0], pose: 'jalan', keliling: 13, bulu: { a: '#9a8a74', b: '#3d342b', pola: [1, 0, .75, .3], mata: '#a6b83a' } },
  { id: 'yuki', nama: 'Yuki', ket: 'Putih bersih, matanya biru', di: () => [S.kuil - 6, -4.3, .05, .2], pose: 'duduk', bulu: { a: '#efeae2', b: '#e2dbd0', mata: '#4aa3dc' } },
  { id: 'mike', nama: 'Mike', ket: 'Tiga warna, pembawa rezeki', di: () => [S.kuilAkhir - 6, 4.4, .05, -.3], pose: 'roti', bulu: { a: '#efe8dc', b: '#d98436', c: '#2c2725', pola: [0, 1, .8, 0], mata: '#b3a23a', benih: .32 } },
  { id: 'momo', nama: 'Momo', ket: 'Tidur terus dari pagi', di: () => [S_REL[0] - 30, 4.5, .06, .4], pose: 'tidur', bulu: { a: '#ecc99a', b: '#dcae76', pola: [.5, 0, 1, 0] } },
  { id: 'sora', nama: 'Sora', ket: 'Abu-abu kebiruan, kalem', di: () => [S.stasiun + 34, -3.75, .84, .7], pose: 'roti', bulu: { a: '#8492a3', b: '#6a7889', mata: '#e0a52c', pola: [.25, 0, 0, 0] } },
  { id: 'goma', nama: 'Goma', ket: 'Pakai jas ke mana-mana', di: () => [S.puncak + 34, -4.2, .05, .2], pose: 'duduk', bulu: { a: '#2b2a30', b: '#1c1b20', pola: [0, 0, 1, 0], mata: '#8fc04a' } },
  { id: 'ramen', nama: 'Ramen', ket: 'Goler nunggu sisa kuah', di: () => [S.toko + 17, -4.75, .1, .2], pose: 'goler', bulu: { ...ORENJI, a: '#e79b4b', pola: [1, 0, .9, 0] } },
  { id: 'latte', nama: 'Latte', ket: 'Mukanya kayak kena kopi', di: () => [S.sawahAkhir + 14, 4.4, .05, -.2], pose: 'duduk', bulu: { a: '#e6d6bd', b: '#4b382d', pola: [0, 0, 0, 1], mata: '#5aa8e0' } },
  { id: 'kinako', nama: 'Kinako', ket: 'Jalan sore di pinggir sawah', di: () => [S.sawah + 46, 3.5, .06, 0], pose: 'jalan', keliling: 16, bulu: { a: '#b98452', b: '#8a5a30', pola: [.55, 0, 1, 0], mata: '#c4b13a' } },
  { id: 'hana', nama: 'Hana', ket: 'Ngumpet di dekat hydrangea', di: () => [S.sawah + 22, -3.5, .06, .3], pose: 'roti', bulu: { a: '#f0e9dd', b: '#4a4644', c: '#d07f38', pola: [0, 1, 1, 0], mata: '#7fb45a', benih: .71 } },
  { id: 'jidou', nama: 'Jidou', ket: 'Naik mesin minuman, hangat katanya', di: () => [S_REL[0] - 36, -7.2, 2.02, .1], pose: 'roti', bulu: { a: '#6d6258', b: '#2f2823', pola: [1, 0, .5, .2], mata: '#d0b03a' } },
  { id: 'eki', nama: 'Pak Eki', ket: 'Kepala stasiun, jauh jadi pakai zoom', di: 'stasiun', pose: 'duduk', topi: 1, bulu: { a: '#c9b9a0', b: '#57493d', pola: [.9, 0, 1, 0], mata: '#7ea84a' } },
  { id: 'oren', nama: 'Oren', ket: 'Mantan preman, sekarang pensiun', di: () => [S.kuilAkhir + 13, 4.7, .05, -.35], pose: 'goler', bulu: { ...ORENJI, a: '#ea8a2e', b: '#c25a16', pola: [1, 0, .55, 0] } }
];
const topiEki = () => { const g = new T.Group(), a = new T.MeshLambertMaterial({ color: '#1f2c4c' }), b = new T.MeshLambertMaterial({ color: '#d8b23a' }); const t = new T.Mesh(new T.CylinderGeometry(.056, .046, .034, 18), a), s = new T.Mesh(new T.CylinderGeometry(.0475, .0475, .011, 18), b), p = new T.Mesh(new T.CylinderGeometry(.05, .05, .005, 18, 1, false, -1, 2), a); t.position.y = .024; s.position.y = .008; p.position.set(0, .002, .018); g.add(t, s, p); g.position.set(0, .124, .016); g.rotation.x = -.06; return g; };

export class Kucing {
  constructor(d, grup) { this.d = d; this.root = new T.Group(); this.kepala = new T.Group(); grup.add(this.root); this.t = random() * 20; this.kedip = 2 + random() * 4; this.toleh = [0, 0]; this.panggil = 0; this.p = new T.Vector3(); this.muka = new T.Vector3(); this.arah = 1; this.jalan = random() * 6; this.u = 0; }
  async siap() {
    const d = this.d, [b, k, m] = await Promise.all([ambil(d.pose), ambil('kepala'), ambil('kepala-merem')]); this.m = bulu(d.bulu); this.badan = new T.Mesh(b, this.m); this.melek = new T.Mesh(k, this.m); this.merem = new T.Mesh(m, this.m); for (const o of [this.badan, this.melek, this.merem]) { o.castShadow = o.receiveShadow = true; } this.kepala.add(this.melek, this.merem); this.kepala.position.set(...b.userData.leher); this.kepala.rotation.order = 'YXZ'; if (d.topi) this.kepala.add(topiEki()); this.root.add(this.badan, this.kepala);
    if (d.di === 'stasiun') { const p = di(S.stasiun, 9); this.root.position.set(REL + 2.55, 4.16, p.z - 3); this.ry = -PI / 2 - .15; } else if (d.di) { [this.s, this.off, this.dy, this.yaw] = d.di(); this.taruh(0); } this.root.rotation.y = this.ry || 0; this.root.scale.setScalar(1.28); this.p.copy(this.root.position); cahaya(this.p.x, this.p.y + .4, this.p.z, this.m.userData.u.uLampu.value); return this;
  }
  taruh(ds) { const s = ((this.s + ds) % PANJANG + PANJANG) % PANJANG, p = di(s, this.off); this.root.position.set(p.x, (this.off === -7.2 ? tinggi(s, this.off, p) : this.dy > .5 ? p.y : tinggi(s, this.off, p)) + this.dy, p.z); this.ry = this.d.keliling ? atan2(p.tx * this.arah, p.tz * this.arah) : atan2(p.tz * this.off, -p.tx * this.off) + this.yaw; }
  tick(dt, mata) {
    this.t += dt; const d = this.d, dx = mata.x - this.p.x, dz = mata.z - this.p.z, r = hypot(dx, dz); this.jauh = r; const tampak = r < 60; this.root.visible = tampak; if (!tampak) return; this.panggil = max(0, this.panggil - dt);
    if (d.keliling) { this.tahan = r < 5 || this.panggil > 0; const v = this.tahan ? 0 : 1; this.u += (v - this.u) * min(1, dt * 4); this.jalan += dt * this.u * .75 * this.arah; if (this.jalan > d.keliling) this.arah = -1; if (this.jalan < 0) this.arah = 1; this.taruh(this.jalan); let e = this.ry - this.root.rotation.y; e = atan2(sin(e), cos(e)); this.root.rotation.y += e * min(1, dt * 4); this.p.copy(this.root.position); const l = this.m.userData.u.uLangkah.value; l.x += dt * 9 * this.u; l.y = this.u; }
    const napas = 1 + sin(this.t * (d.pose === 'tidur' ? 1.7 : 2.6)) * .012; this.badan.scale.set(1, napas, 1);
    if (d.pose === 'tidur') { const b = this.panggil > 0; this.melek.visible = b; this.merem.visible = !b; this.kepala.rotation.set(.35 - (b ? .35 : 0), -.5, .15 * !b); }
    else { this.kedip -= dt; if (this.kedip < -.13) this.kedip = 1.6 + random() * 4.5; const k = this.kedip < 0 || (d.pose === 'roti' && this.panggil <= 0 && sin(this.t * .23) > .55); this.merem.visible = k; this.melek.visible = !k;
      let ty = sin(this.t * .37) * .5 * (sin(this.t * .11) > 0), tx = 0; if (r < 10 || this.panggil > 0) { let a = atan2(dx, dz) - this.root.rotation.y; a = atan2(sin(a), cos(a)); if (abs(a) < 2.2) { ty = cl(a, -1.15, 1.15); tx = cl(-atan2(mata.y - this.p.y - .4, max(r, .5)), -.5, .25); } } this.toleh[0] += (ty - this.toleh[0]) * min(1, dt * 4.5); this.toleh[1] += (tx - this.toleh[1]) * min(1, dt * 4.5); const g = d.pose === 'goler'; this.kepala.rotation.set(this.toleh[1] - (g ? .1 : 0), this.toleh[0] * (g ? .7 : 1), (g ? -.75 : 0) + sin(this.t * .5) * .05); }
    this.kepala.updateWorldMatrix(true, false); this.muka.set(0, .06, .04).applyMatrix4(this.kepala.matrixWorld);
  }
  lepas() { this.root.removeFromParent(); this.m?.dispose(); this.kepala.traverse(o => { if (o.material && o.material !== this.m) { o.material.dispose(); o.geometry.dispose(); } }); }
}
void cos; void sqrt;
