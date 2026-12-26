/* Sepeda utuh dan badan pemain (tangan, lengan, dada, kaki) untuk Sepedaan Sore.
   Lengan dan kaki ditekuk dengan hitungan dua ruas supaya selalu nyambung ke setang, pedal, atau tanah. */
import * as T from '../vendor/three.module.min.js';
import { bahan, Cetak } from './sepeda-dunia.js?v=2';
import { ambil, bulu } from './sepeda-kucing.js?v=2';

const { max, min, sin, cos, sqrt, hypot, PI } = Math, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), BAWAH = V(0, -1, 0);
const BESI = '#c9ced4', HITAM = '#23242a', HIJAU = '#7fb8ae', JAKET = '#4d6fa3', JEANS = '#39415c', KRET = '#efece4';
function pipa(k, a, b, r, c, n = 9) { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = hypot(...d), q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), V(...d).divideScalar(l)), e = new T.Euler().setFromQuaternion(q); k.geser(...a, e.x, e.y, e.z); k.tabung(0, 0, 0, r, r, l, c, { n }); k.balik(); }
/* selongsong halus dari sendi (0,0,0) ke bawah: [jarak, lebar x, tebal z, geser z] */
function ruas(k, L, c, n = 14) { const o = k.p.length / 3; c = [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; L.forEach(([y, a, b, g = 0], j) => { const p = L[max(0, j - 1)], q = L[min(L.length - 1, j + 1)], kr = (q[1] - p[1]) / max(.001, q[0] - p[0]); for (let i = 0; i <= n; i++) { const t = i / n * 2 * PI, s = sin(t), w = cos(t), lp = 1 + .035 * sin(j * 2.1 + i * 1.7); k.titik(s * a * lp, -y, g + w * b * lp, s, kr, w, c, 7.5 / 8, 1 - 6.5 / 8); if (i < n && j < L.length - 1) { const u = o + j * (n + 1) + i; k.i.push(u, u + n + 1, u + n + 2, u, u + n + 2, u + 1); } } }); }
function cincin(k, r, t, c, n = 30, m = 7) { const o = k.p.length / 3; c = [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const a = i / n * 2 * PI, b = j / m * 2 * PI, R = r + cos(b) * t; k.titik(sin(b) * t, sin(a) * R, cos(a) * R, sin(b), sin(a) * cos(b), cos(a) * cos(b), c, 7.5 / 8, 1 - 6.5 / 8); if (i < n && j < m) { const u = o + i * (m + 1) + j; k.i.push(u, u + m + 1, u + m + 2, u, u + m + 2, u + 1); } } }
const roda = k => { cincin(k, .335, .021, '#2a2b30'); cincin(k, .312, .009, BESI, 30, 5); for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI, s = i % 2 ? .02 : -.02; pipa(k, [s, sin(a + .3) * .02, cos(a + .3) * .02], [0, sin(a) * .31, cos(a) * .31], .0014, BESI, 3); } pipa(k, [-.045, 0, 0], [.045, 0, 0], .016, BESI, 8); };

export function buatSepeda(papan, scene) {
  const g = new T.Group(), M = bahan('padat', {}, { petak: { value: papan }, kunci: 'x' }), semua = [], jadi = (f, ke) => { const c = new Cetak(); f(c); const o = new T.Mesh(c.jadi(null), M); o.receiveShadow = o.castShadow = true; semua.push(o); ke?.add(o); return o; };
  const putar = new T.Group(); putar.position.set(0, 0, -.6); g.add(putar); scene.add(g);
  jadi(k => {
    pipa(k, [0, .82, .02], [0, 1.2, -.02], .017, BESI); pipa(k, [-.12, 1.2, -.03], [.12, 1.2, -.03], .0125, BESI);
    for (const s of [-1, 1]) { pipa(k, [s * .12, 1.2, -.03], [s * .235, 1.234, .035], .0125, BESI); pipa(k, [s * .235, 1.234, .035], [s * .4, 1.226, .112], .0125, BESI); pipa(k, [s * .262, 1.233, .047], [s * .408, 1.226, .116], .0185, '#5b3a2a', 12); pipa(k, [s * .21, 1.222, .0], [s * .345, 1.204, .038], .006, BESI); pipa(k, [s * .17, 1.215, -.03], [s * .04, 1, -.12], .004, HITAM); pipa(k, [s * .05, .8, .0], [s * .055, .36, -.32], .013, HIJAU); }
    pipa(k, [-.055, .8, .0], [.055, .8, .0], .016, HIJAU); k.kotak(0, 1.185, -.045, .06, .05, .05, BESI); k.bola(-.19, 1.262, .0, .028, .02, .028, '#d8b45a', { n: 14, m: 8 }); k.bola(-.19, 1.282, .0, .006, .006, .006, BESI, { n: 6, m: 4 });
    const y0 = .93, y1 = 1.13, z0 = -.17, z1 = -.44; for (let i = 0; i <= 10; i++) { const u = i / 10, a = -.15 + .3 * u, b = -.185 + .37 * u; pipa(k, [a, y0, z1 + .03], [b, y1, z1], .0032, HITAM, 5); pipa(k, [a, y0, z0 - .02], [b, y1, z0], .0032, HITAM, 5); } for (let i = 0; i <= 8; i++) { const u = i / 8, z = z1 + (z0 - z1) * u; for (const s of [-1, 1]) pipa(k, [s * .15, y0, z1 + .03 + (z0 - z1 - .05) * u], [s * .185, y1, z], .0032, HITAM, 5); } for (const u of [0, .33, .66, 1]) { const y = y0 + (y1 - y0) * u, w = .15 + .035 * u, a = z1 + .03 * (1 - u), b = z0 - .02 * (1 - u), r = u === 1 ? .0065 : .003; pipa(k, [-w, y, a], [w, y, a], r, HITAM, 6); pipa(k, [-w, y, b], [w, y, b], r, HITAM, 6); pipa(k, [-w, y, a], [-w, y, b], r, HITAM, 6); pipa(k, [w, y, a], [w, y, b], r, HITAM, 6); } k.kotak(0, y0 - .012, (z0 + z1) / 2, .3, .012, .23, '#a8814f', { bawah: 1 });
    k.kotak(0, .8, z1 + .02, .07, .07, .07, HIJAU); k.quad([.026, .81, z1 - .017], [-.026, .81, z1 - .017], [-.026, .86, z1 - .017], [.026, .86, z1 - .017], '#fff2cc', { g: 1 });
    for (let i = 0; i < 12; i++) { const a = -.55 + i * .16, b = a + .16, r = .37, f = q => [sin(q) * r, cos(q) * r], [z2, y2] = f(-a), [z3, y3] = f(-b); k.quad([-.03, .36 + y3, z3 - .32], [.03, .36 + y3, z3 - .32], [.03, .36 + y2, z2 - .32], [-.03, .36 + y2, z2 - .32], HIJAU); }
  }, putar);
  /* rangka, sadel, boncengan, roda belakang; roda depan ikut setang */
  const RZ = .3; jadi(k => {
    pipa(k, [0, .84, -.585], [0, .74, -.575], .024, HIJAU); pipa(k, [0, .79, -.58], [0, .38, -.08], .021, HIJAU, 12); pipa(k, [0, .73, -.57], [0, .31, -.1], .016, HIJAU, 12); pipa(k, [0, .3, -.06], [0, .84, .13], .018, HIJAU, 12); pipa(k, [0, .84, .13], [0, .93, .16], .012, BESI);
    for (const s of [-1, 1]) { pipa(k, [s * .03, .3, -.05], [s * .055, .36, RZ], .011, HIJAU); pipa(k, [s * .02, .76, .1], [s * .055, .36, RZ], .009, HIJAU); pipa(k, [s * .07, .37, RZ], [s * .08, .76, RZ + .1], .005, BESI, 6); pipa(k, [s * .08, .77, .1], [s * .08, .77, .62], .007, BESI, 6); } for (let i = 0; i < 5; i++) pipa(k, [-.08, .77, .14 + i * .115], [.08, .77, .14 + i * .115], .005, BESI, 6);
    k.bola(0, .955, .2, .085, .035, .1, '#4a3226', { n: 14, m: 8 }); k.bola(0, .955, .07, .032, .026, .11, '#4a3226', { n: 12, m: 8 }); k.kotak(0, .7, .655, .08, .06, .03, '#c22a2a', { g: .5 });
    for (let i = 0; i < 17; i++) { const a = -.62 + i * .16, b = a + .16, r = .37, f = q => [sin(q) * r, cos(q) * r], [z2, y2] = f(a), [z3, y3] = f(b); k.quad([-.032, .36 + y2, RZ + z2], [.032, .36 + y2, RZ + z2], [.032, .36 + y3, RZ + z3], [-.032, .36 + y3, RZ + z3], HIJAU); }
    k.kotak(.052, .27, .12, .02, .11, .42, HIJAU); pipa(k, [-.06, .33, .22], [-.17, .01, .3], .009, BESI, 6);
  }, g);
  const depan = jadi(roda, putar), belakang = jadi(roda, g); depan.position.set(0, .36, -.32); belakang.position.set(0, .36, RZ);
  const engkol = jadi(k => { for (const s of [-1, 1]) { pipa(k, [s * .06, 0, 0], [s * .07, s * .165, 0], .009, BESI, 7); } pipa(k, [-.06, 0, 0], [.06, 0, 0], .014, BESI, 8); cincin(k, .085, .006, BESI, 20, 4); }, g); engkol.position.set(0, .3, -.06); const pedal = [-1, 1].map(() => jadi(k => k.kotak(0, -.012, 0, .085, .024, .075, HITAM, { bawah: 1 }), g));
  const boncengan = new T.Group(); boncengan.position.set(0, .925, -.32); putar.add(boncengan);
  /* badan pemain */
  const badan = new T.Group(); scene.add(badan); const B = f => jadi(f, badan), dada = B(k => { ruas(k, [[0, .06, .05], [.03, .115, .075], [.075, .19, .1], [.16, .205, .118], [.28, .19, .12], [.4, .172, .118], [.47, .175, .122], [.5, .166, .116], [.56, .16, .118]], JAKET, 20); pipa(k, [0, -.06, .118], [0, -.46, .127], .004, '#e8e2d2', 5); }), pinggul = B(k => ruas(k, [[-.03, .15, .11], [.06, .168, .125], [.15, .16, .12], [.2, .12, .1]], JEANS, 18));
  const atas = [0, 1].map(() => B(k => ruas(k, [[-.05, .035, .035], [-.02, .06, .058], [.05, .064, .06], [.15, .056, .054], [.24, .05, .05], [.29, .048, .049], [.32, .034, .036]], JAKET))), bawahL = [0, 1].map(() => B(k => ruas(k, [[-.035, .034, .036], [-.01, .048, .049], [.06, .05, .049], [.15, .044, .043], [.22, .039, .037], [.235, .042, .04], [.262, .041, .039], [.268, .03, .028]], JAKET))), paha = [0, 1].map(() => B(k => ruas(k, [[-.06, .06, .06], [0, .088, .09], [.12, .085, .088], [.28, .068, .072], [.4, .06, .064], [.45, .052, .056]], JEANS))), betis = [0, 1].map(() => B(k => ruas(k, [[-.05, .044, .046], [0, .06, .063], [.12, .06, .064, .008], [.27, .05, .052], [.37, .05, .05], [.4, .053, .054], [.405, .04, .04]], JEANS))), sepatu = [0, 1].map(() => B(k => { k.bola(0, -.028, -.045, .046, .042, .115, KRET, { n: 14, m: 8 }); k.bola(0, .012, .02, .04, .05, .052, KRET, { n: 12, m: 7 }); k.kotak(0, -.072, -.045, .082, .022, .2, '#ffffff'); k.kotak(0, .0, -.09, .03, .02, .06, '#c8553d'); }));
  const kulit = bulu({ a: '#e8b08c', b: '#4d6fa3' }), tangan = []; ambil('tangan').then(q => { for (const s of [-1, 1]) { const t = new T.Mesh(q, kulit); t.scale.set(-s, 1, 1); t.rotation.order = 'YXZ'; t.receiveShadow = true; badan.add(t); tangan.push(t); } });

  const a = V(), b = V(), d = V(), tk = V(), q = new T.Quaternion(), mBalik = new T.Matrix4(), pg = V();
  /* dua ruas dari pangkal A ke ujung C, siku condong ke arah p */
  function tekuk(A, C, l1, l2, p, o1, o2) { d.copy(C).sub(A); let r = d.length(); const lm = (l1 + l2) * .998; if (r > lm) { d.multiplyScalar(lm / r); r = lm; } const u = (l1 * l1 - l2 * l2 + r * r) / (2 * r), h = sqrt(max(0, l1 * l1 - u * u)); d.divideScalar(hypot(d.x, d.y, d.z)); tk.copy(p).addScaledVector(d, -p.dot(d)).normalize(); b.copy(A).addScaledVector(d, u).addScaledVector(tk, h); pasang(o1, A, b, tk); a.copy(A).addScaledVector(d, r); pasang(o2, b, a, tk); }
  const X = V(), Y = V(), Z = V(); function pasang(o, dari, ke, depanN) { Y.copy(dari).sub(ke).normalize(); Z.copy(depanN).negate().addScaledVector(Y, depanN.dot(Y)).normalize(); X.crossVectors(Y, Z); mBalik.makeBasis(X, Y, Z); o.quaternion.setFromRotationMatrix(mBalik); o.position.copy(dari); }
  const bahu = V(), pgl = V(), kk = V(), tg = V(), arah = V();
  return {
    g, putar, boncengan, badan, tangan,
    /* gaya 'naik': duduk mengayuh; 'kaki': berdiri/berjalan. s = { putar, fase, laju, udara, air } */
    gerak(gaya, s) {
      depan.rotation.x = belakang.rotation.x = -s.putar / .36; const ay = s.ayuh, naik = gaya === 'naik'; engkol.rotation.x = -ay; pedal.forEach((p, i) => { const w = i ? 1 : -1; p.position.set(w * .115, .3 + w * cos(ay) * .165, -.06 - w * sin(ay) * .165); });
      if (!tangan.length) { badan.visible = false; return; } g.updateMatrixWorld(true); badan.updateMatrixWorld(true); mBalik.copy(badan.matrixWorld).invert(); const invB = mBalik.clone(), f = s.fase || 0, u = s.laju || 0, nap = sin(s.t * 1.7) * .004;
      dada.position.set(0, naik ? 1.4 : 1.4 + nap, naik ? .185 : .17); dada.rotation.x = naik ? .1 : 0; pinggul.position.set(0, naik ? .95 : .93, naik ? .22 : .15); pinggul.rotation.x = 0;
      for (const i of [0, 1]) {
        const w = i ? 1 : -1, t = tangan[i], ay2 = sin(f + (i ? PI : 0));
        if (naik) { t.position.set(w * .334, 1.247, .082).applyMatrix4(putar.matrixWorld).applyMatrix4(invB); t.rotation.set(.16, -w * .44 + putar.rotation.y, 0); }
        else { t.position.set(w * (.275 + s.udara * .1), .82 + abs2(ay2) * .03 * u + s.udara * .22, .06 - ay2 * .2 * u); t.rotation.set(-1.42 + ay2 * .35 * u, w * -.12, w * .1); }
        t.updateMatrix(); tg.set(0, -.006, naik ? .118 : .118).applyMatrix4(t.matrix); bahu.set(w * .185, naik ? 1.29 : 1.335, naik ? .135 : .13); arah.set(w * .75, -.9, naik ? .25 : .9); tekuk(bahu, tg, .285, .262, arah, atas[i], bawahL[i]);
        if (naik) kk.set(w * .115, .3 + w * cos(ay) * .165 + .105, -.045 - w * sin(ay) * .165); else { const a2 = f + (i ? 0 : PI), an = max(0, cos(a2)); kk.set(w * .095, .095 + an * .13 * u + s.udara * .16, .08 - sin(a2) * .3 * u + s.udara * (i ? .12 : -.05)); }
        pgl.set(w * .09, naik ? .9 : .9, naik ? .19 : .13); arah.set(w * .06, .25, -1); tekuk(pgl, kk, .425, .425, arah, paha[i], betis[i]); sepatu[i].position.copy(a); sepatu[i].position.y -= .012; sepatu[i].rotation.set(naik ? sin(ay) * .12 * w : -max(0, -cos(f + (i ? 0 : PI))) * 0 + (kk.y > .12 ? -.35 * u : 0), w * -.05, 0);
      } void q; void pg; void BAWAH;
    },
    lepas() { g.removeFromParent(); badan.removeFromParent(); for (const o of semua) o.geometry.dispose(); M.dispose(); kulit.dispose(); }
  };
}
const abs2 = v => v < 0 ? -v : v;
