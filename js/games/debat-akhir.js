/* Debat Jalanan: adegan penutup. Tiap karakter punya satu, dimainkan saat memenangkan pertandingan. Lucu-lucuan, tanpa darah. */
import * as T from '../vendor/three.module.min.js';
import { tokoh, ambil, buat, peragakan, merahkan, warnai } from './debat-tokoh.js?v=3';
import { BUAT, BAHAN } from './debat-arena.js?v=3';
const { PI, sin, cos, min, max, abs, random } = Math, cl = (v, a = 0, b = 1) => max(a, min(b, v)), E = (t, a, b) => { const u = cl((t - a) / (b - a)); return u * u * (3 - 2 * u); }, jatuh = (t, a, b, h) => { const u = cl((t - a) / (b - a)); return h * (1 - u * u); };

/* Tiap adegan: k = panggung, t = detik. k.M pemenang, k.L yang kalah, k.X(u) letak mendatar (minus = sisi pemenang).
   Harus tetap wajar saat t melewati lama, karena adegan terus hidup di layar hasil. */
const ADEGAN = {
  prabowo: { judul: 'Ompreng maut!', main(k, t) {
    const o = k.benda('ompreng', BUAT.ompreng), { L } = k, kena = t > 1.3, u = t - 1.3; o.scale.setScalar(1.5);
    if (!kena) { o.position.set(k.X(1.2), jatuh(t, .75, 1.3, 7) + 1.2, 0); L.aksi = 'kaget'; } else { const m = E(u, 0, .5); o.position.set(k.X(1.2 + .95 * m), .12 + 1.1 * (1 - m) + sin(m * PI) * 1.1, .5 * m); o.rotation.z = -k.s * m * PI * 2; const g = .13 + .05 * Math.exp(-u * 3) * abs(sin(u * 16)); L.sy = g; L.sx = L.sz = 1.65; L.aksi = 'pusing'; }
    if (k.saat(1.3)) { k.gedebum(k.X(1.2)); for (let i = 0; i < 34; i++) k.percik.titik(k.X(1.2), .7, .3, (random() - .5) * 7, 2 + random() * 4, (random() - .5) * 4, .16, ['#ffffff', '#4fae3c', '#f0c22e', '#b5652b', '#e8412f'][i % 5], 1.2, 2, 8); }
    if (kena) k.bintang(L.x, .55);
  } },
  anies: { judul: 'Hanyut!', main(k, t) {
    const { L } = k, x = -2.6 + max(0, t - .5) * 4.4, a = k.benda('air', BUAT.banjir), b = k.benda('ban', BUAT.ban), naik = E(x, .2, 1.1); k.M.z = -1.1; a.position.set(k.X(x), 0, .1); a.rotation.y = k.s > 0 ? 0 : PI; a.scale.set(1.2, 1.25 * E(t, .4, .8), .85); a.visible = x < 12;
    const lx = max(1.1, x + .1); L.x = k.X(lx); L.y = naik * (1.0 + .12 * sin(t * 7)); L.z = .4; L.aksi = naik > .1 ? 'duduk' : 'kaget'; L.ry = naik ? t * 3.2 : L.ry; L.rz = .16 * sin(t * 6) * naik; L.tampak = lx < 11; b.visible = naik > .3 && L.tampak; b.position.set(L.x, L.y + .22, L.z); b.rotation.set(.1 * sin(t * 5), 0, L.rz);
    if (k.saat(.5)) k.sound.air(); if (k.saat(1.7)) k.sound.air(); if (a.visible) for (let i = 0; i < 4; i++) k.percik.titik(k.X(x + .8), .9 + random() * .5, (random() - .5) * 4, k.s * (1 + random() * 2), 1.4 + random() * 1.6, 0, .2 + random() * .2, '#ffffff', .4, 0, 6, .8);
    k.kam.x = k.X(1.0 * E(t, .8, 2) - 1.0 * E(t, 2.6, 3.4));
  } },
  ganjar: { judul: 'Jadi bintang!', main(k, t) {
    const g = k.benda('banteng', BUAT.banteng), { L } = k, x = -6 + max(0, t - .45) * 8.6, kena = 1.24, u = t - kena, f = t * 17; k.M.z = -1.15; g.position.set(k.X(x), abs(sin(f)) * .1, .1); g.rotation.set(0, k.s > 0 ? 0 : PI, k.s * sin(f) * .05); g.visible = x < 11; g.kaki.forEach((q, i) => { q.rotation.x = sin(f + (i < 2 ? 0 : 2.2) + (i % 2) * .5) * .95; }); if (g.visible) k.percik.debu(k.X(x - .7), 1, 1.5, '#b9a58a');
    if (u > 0) { const q = cl(u / 1.15), e = q * (2 - q); L.x = k.X(1.1 + 1.5 * e); L.y = 3 * e; L.z = -4.2 * q; L.sx = L.sy = L.sz = 1 - .8 * q; L.rz = -k.s * u * 13; L.aksi = 'melayang'; L.tampak = q < 1; } else L.aksi = 'kaget';
    if (k.saat(.45)) k.sound.banteng(); if (k.saat(kena)) { k.gedebum(k.X(1.1)); k.percik.pukul(k.X(1.1), .8, 2); } if (k.saat(kena + 1.15)) { k.sound.dvd(); k.percik.titik(k.X(2.6), 3.2, -4.2, 0, 0, 0, 1.7, '#fff6c0', .7, 1, 0, 1, .6); }
    if (t > kena + 1.2) k.percik.titik(k.X(2.6), 3.2, -4.2, 0, 0, 0, .5 + .25 * sin(t * 6), '#fff2a8', .08, 1);
    for (let i = 0; i < 2; i++) { const r = random() * 6.28; k.percik.titik(k.M.x + cos(r) * .42, random() * .9, k.M.z + sin(r) * .35, 0, 1.8 + random(), 0, .3 + random() * .3, random() < .3 ? '#ff7a30' : '#ff1a14', .45, 1, 0, .34); }
    const n = E(t, kena, kena + .7) * (1 - E(t, 2.8, 3.5)); k.kam.y += .95 * n; k.kam.d += 1.6 * n;
  } },
  jokowi: { judul: 'Masuk gorong-gorong!', main(k, t) {
    const g = k.benda('lubang', () => BUAT.gorong(1)), s = k.benda('sepeda', BUAT.sepeda), { L } = k, buka = E(t, .5, .8), tt = E(t, 2.3, 2.7), u = t - 1.35; g.position.set(k.X(1.1), 0, 0); g.scale.setScalar(max(.01, 1.35 * buka)); L.x = k.X(1.1);
    if (u < 0) { L.aksi = t > .7 ? 'melayang' : 'kaget'; L.y = t > .7 ? .12 : 0; } else { L.aksi = 'melayang'; L.y = .12 - 9 * u * u; L.sx = L.sz = max(.55, 1 - u); L.tampak = L.y > -2.4; }
    const p = k.benda('tutup', BUAT.tutup); p.visible = t > .55; p.position.set(k.X(1.1 + 1.45 * (1 - tt)), .06 + .1 * (1 - tt) + sin(tt * PI) * .5 + (tt === 1 ? max(0, sin(t * 9)) * .05 : 0), 0); p.rotation.z = -k.s * (1 - tt) * .22 + (tt > 0 && tt < 1 ? sin(tt * PI) * .5 : 0) + (tt === 1 ? .06 * sin(t * 18) : 0);
    s.visible = t > 2.5; s.scale.setScalar(1.25); s.position.set(k.X(-.05), .76 + jatuh(t, 2.5, 2.95, 3), .55);
    if (k.saat(.5)) k.sound.pasang(); if (k.saat(1.35)) k.sound.jatuh(); if (k.saat(2.1)) { k.sound.air(); for (let i = 0; i < 40; i++) k.percik.titik(k.X(1.1), .1, 0, (random() - .5) * 2.4, 3 + random() * 4, (random() - .5) * 2, .2, i % 3 ? '#9fd0ea' : '#ffffff', 1, 2, 9); } if (k.saat(2.7)) { k.sound.tangkis(); k.percik.debu(k.X(1.1), 10, 1.6); } if (k.saat(2.95)) k.sound.bel();
  } },
  gibran: { judul: 'Susu jumbo!', main(k, t) {
    const g = k.benda('susu', BUAT.susu), { L } = k, u = t - 1.25, go = u > .5 && u < 1.1 ? sin(t * 45) * .05 : 0; g.scale.setScalar(3.8); g.position.set(k.X(1.1), .69 + jatuh(t, .7, 1.25, 7) + (u > 0 ? abs(sin(min(1, u * 3) * PI)) * .25 : 0), 0); g.rotation.set(0, -k.s * .25, go);
    if (u < 0) L.aksi = 'kaget'; else { const n = E(u, 1.05, 1.3); L.y = .1 + .86 * n + (n === 1 ? .04 * sin(t * 5) : 0); L.aksi = 'pusing'; L.sx = L.sz = .82; if (n === 1) k.bintang(L.x, L.y + 1.55); }
    const z = E(t, 1.9, 2.3); k.kam.y += .32 * z; k.kam.d += .7 * z;
    if (k.saat(1.25)) k.gedebum(k.X(1.1)); if (k.saat(2.35)) { k.sound.lompat(); k.sound.air(); for (let i = 0; i < 46; i++) k.percik.titik(k.X(1.1), 1.8, 0, (random() - .5) * 5, 2 + random() * 4, (random() - .5) * 4, .13 + random() * .12, '#ffffff', 1.1, 2, 9); }
  } },
  megawati: { judul: 'Matang dikukus!', main(k, t) {
    const a = k.benda('panci', BUAT.panci), p = k.benda('tutup', BUAT.tutupPanci), { L } = k, x = k.X(1.15), n = E(t, .5, .9), b = E(t, 2.75, 3.4); a.position.set(x, -.8 * (1 - n), 0); a.visible = t > .45; p.position.set(x + k.s * 1.35 * b, .74 + jatuh(t, .85, 1.25, 5) + (t > 1.25 && t < 2.75 ? abs(sin(t * 21)) * .07 : 0) + sin(b * PI) * 1.9 - .62 * b, .35 * b); p.rotation.z = -k.s * b * 5.9; p.visible = t > .8; L.x = x; L.y = .1 * n;
    if (t < 1.25) L.aksi = t > .6 ? 'kaget' : ''; else if (t < 2.75) { L.tampak = false; for (let i = 0; i < 3; i++) k.percik.titik(x + (random() - .5) * 1.3, 1 + random() * .6, .3, (random() - .5) * 1.6, 1.2 + random() * 1.6, random(), .5 + random() * .4, '#ffffff', .8, 0, -.5, .55, 1.2); } else { const u = t - 2.75, e = 1 + .5 * E(u, 0, .25) + .06 * sin(u * 14) * Math.exp(-u * 2); L.sx = L.sz = e; L.sy = 1.04; L.aksi = 'pusing'; L.kilat = .16; if (random() < .4) k.percik.titik(x + (random() - .5) * .8, 1.4, .2, 0, .9, 0, .5, '#ffffff', .9, 0, 0, .4, 1); }
    if (k.saat(.5)) k.sound.pasang(); if (k.saat(1.25)) { k.sound.tangkis(); k.sound.air(); } if (k.saat(2.75)) { k.sound.bel(); k.sound.lompat(); }
  } },
  luhut: { judul: 'Ketumpuk jabatan!', main(k, t) {
    const x = k.X(1.15), { L } = k, n = 26, c = t - 2.65, tekan = c > 0 ? 1 : 0; for (let i = 0; i < n; i++) { const m = k.benda('m' + i, () => BUAT.map(i)), a = i * 2.4, l = i / n, r = .62 * (1 - l * .75), y = .07 + l * 1.35 * (1 - .62 * tekan); m.scale.setScalar(1.35); m.position.set(x + cos(a) * r * (1 + .3 * tekan), y + jatuh(t, .5 + i * .06, .95 + i * .06, 6), sin(a) * r * .8 + .1); m.rotation.set(0, a, 1.45); m.visible = t > .5 + i * .06; }
    const s = k.benda('cap', BUAT.stempel); s.visible = t > 2.2; s.scale.setScalar(1.5); s.position.set(x, tekan ? .62 + 3.2 * E(c, .45, 1) : .62 + jatuh(t, 2.25, 2.65, 5), .05); L.x = x; L.aksi = t > .8 ? 'pusing' : 'kaget'; L.sy = tekan ? .55 : 1;
    const j = k.benda('sah', () => BUAT.tulisan('SAH!', '#e2342b')); j.visible = c > .35; j.scale.setScalar(1.15 * (1 + .5 * Math.exp(-max(0, c - .35) * 9))); j.position.set(x, 1.45, .8); j.rotation.z = .16;
    if (k.saat(.6)) k.sound.dvd(); if (k.saat(1.2)) k.sound.dvd(); if (k.saat(1.8)) k.sound.dvd(); if (k.saat(2.65)) k.gedebum(x); if (c > 0) k.bintang(x, 1.05);
  } },
  bahlil: { judul: 'Roket melon!', main(k, t) {
    const g = k.benda('gas', BUAT.gas), { L } = k, u = max(0, t - 1.5), y = 1.9 * u * u, hb = t > 3.05, x = k.X(1.1); g.scale.setScalar(2.3 * E(t, .5, .75)); g.visible = t > .5 && !hb; g.position.set(x + (t > .95 && t < 1.5 ? sin(t * 90) * .025 : 0), y, 0); L.x = g.position.x; L.y = y + 1.12 * E(t, .5, .75); L.aksi = t > .5 ? u ? 'melayang' : 'duduk' : 'kaget'; if (L.aksi === 'duduk') L.y += .1; L.tampak = !hb;
    if (t > .95 && !hb) for (let i = 0; i < 4; i++) { k.percik.titik(x + (random() - .5) * .3, y + .08, (random() - .5) * .3, (random() - .5) * 2, -1.5 - random() * 2, (random() - .5) * 2, .5 + random() * .4, i % 2 ? '#ffb347' : '#ff6a1f', .3, 1, 0, .7); if (u < .7) k.percik.titik(x, .15, 0, (random() - .5) * 6, random() * .8, (random() - .5) * 3, .7 + random() * .4, '#d9d4cc', .9, 0, -.2, .5, 1); }
    if (k.saat(.95)) k.sound.air(); if (k.saat(1.5)) { k.sound.berat(); k.sound.jatuh(); } if (k.saat(3.05)) { k.gedebum(x, 0); k.kembang(x, y); } if (k.saat(3.35)) k.kembang(x - 1.2, y - .5); if (k.saat(3.6)) k.kembang(x + .9, y + .2);
    const n = E(t, 1.9, 2.8) * (1 - E(t, 3.5, 4.1)); k.kam.y += 2.9 * n; k.kam.d += 1.8 * n;
  } },
  soekarno: { judul: 'Digotong pemuda!', main(k, t) {
    const { L } = k, m = k.benda('mik', BUAT.orasi), N = 6, x = k.X(1.35); m.position.set(k.X(-.62), 0, .25); m.ring.forEach(r => { r.visible = false; });
    for (let i = 0; i < N; i++) { const o = k.orang('p' + i, i % 2 ? '#f3ead2' : '#ffffff'), a = i / N * 2 * PI + .5, dt = E(t, .4 + i * .05, 1.15 + i * .04); if (!o) continue; const h = [cos(a) * .72, sin(a) * .5]; o.root.position.set(x + h[0] + k.s * (1 - dt) * 7, 0, h[1]); o.root.rotation.y = dt < 1 ? -k.s * 1.4 : Math.atan2(-h[0], -h[1]); peragakan(o, { aksi: dt < 1 ? '' : 'menangBiasa', t, lari: dt < 1 ? 1 : 0, fase: t * 16 + i }, k.dt); }
    L.x = x; if (t > 1.3) { const u = t - 1.3, q = (u % .72) / .72, akhir = u > 2.16, z = u - 2.16; L.aksi = 'melayang'; L.y = akhir ? 1.35 + 6 * z - 1.5 * z * z : 1.35 * min(1, u * 6) + 3.6 * q * (1 - q) * (u > .1 ? 1 : 0); L.rx = -1.45 * min(1, u * 5); if (akhir) { L.x = x + k.s * z * 3; L.z = -z * 9; L.rz = z * 9; L.tampak = z < 1.3; } } else L.aksi = 'kaget';
    const c = E(t, .9, 1.4) * (1 - E(t, 3.9, 4.6)); k.kam.y += .5 * c; k.kam.d += 1.1 * c;
    if (k.saat(.45)) k.sound.pasukan(); for (const q of [1.3, 2.02, 2.74]) if (k.saat(q)) k.sound.lompat(); if (k.saat(3.46)) { k.sound.jatuh(); k.sound.menang(); }
  } },
  soeharto: { judul: 'Jaga sawah, ya!', main(k, t) {
    const { L } = k, x = k.X(1.1), p = k.benda('padi', BUAT.padi), r = k.benda('traktor', BUAT.traktor), c = k.benda('caping', BUAT.caping), g = k.benda('tiang', BUAT.tiang), jl = -6 + max(0, t - .3) * 6; r.position.set(k.X(jl), abs(sin(t * 30)) * .02, -1.7); r.rotation.y = k.s > 0 ? 0 : PI; r.visible = jl < 12; for (const w of r.roda) w.rotation.z -= k.dt * 14; if (r.visible) k.percik.debu(k.X(jl - 1.1), 1, 1.6, '#a07a4c');
    const n = E(t, 1.2, 2.2), e = n * (1 + .18 * sin(n * PI)); p.position.set(x, 0, 0); p.scale.set(1, max(.01, e), 1); p.visible = t > 1.2; g.position.set(x, -1.6 * (1 - E(t, 1.4, 1.8)), -.16); g.visible = t > 1.35; L.x = x; L.ry = -k.s * .2; L.aksi = t > 1.4 ? 'orangan' : 'kaget'; L.y = .22 * E(t, 1.4, 1.8);
    c.visible = t > 1.9; const tk = tokoh(k.idL).skala; c.position.set(x - .0, L.y + 1.2 * tk + jatuh(t, 1.9, 2.3, 3), -.02); c.rotation.z = -.16 - .05 * sin(t * 2.4);
    if (k.saat(.35)) k.sound.klakson(); if (k.saat(1.2)) k.sound.pasang(); if (k.saat(2.3)) k.sound.tangkis(); for (let i = 0; i < 2; i++) if (t > 2.4) { const a = t * 2.2 + i * 2.6; k.percik.titik(x + cos(a) * 1.05, 1.95 + .2 * sin(t * 3 + i) + i * .2, sin(a) * .5, 0, 0, 0, .13 + .05 * sin(t * 22), '#2a2028', .05, 2); }
  } },
  gusdur: { judul: 'Ketawa sampai terbang!', main(k, t) {
    const { L } = k, n = E(t, .9, 2.1), u = max(0, t - 1.9); L.x = k.X(1.1 + .25 * sin(u * 1.8)); L.aksi = t > .5 ? 'humor' : 'kaget'; L.sx = L.sz = 1 + .55 * n + .04 * sin(t * 20) * n; L.sy = 1 + .08 * n; L.y = .75 * u + .35 * u * u; L.rz = .16 * sin(t * 2.4) * min(1, u); L.tampak = L.y < 8;
    for (let i = 0; i < 6; i++) { const h = k.benda('ha' + i, () => BUAT.tulisan('HA', ['#ffd23f', '#ff7a5a', '#8fe0ff'][i % 3])), v = ((t - .6 + 6) * .8 + i / 6) % 1; h.visible = t > .7 && L.tampak; h.position.set(L.x + cos(i * 2.4) * (.55 + v * .8), L.y + 1.1 + v * 1.1, .3 + sin(i * 2.4) * .3); h.scale.setScalar(.42 * sin(v * PI) + .01); h.rotation.z = .3 * sin(i * 3); }
    if (k.saat(.6)) k.sound.ketawa(); if (k.saat(1.4)) k.sound.ketawa(); if (k.saat(2.2)) { k.sound.ketawa(); k.sound.jatuh(1); } if (k.saat(3)) k.sound.ketawa();
    const q = E(t, 2.2, 3.2) * (1 - E(t, 3.7, 4.5)); k.kam.y += 1.7 * q; k.kam.d += 1.2 * q;
  } },
  habibie: { judul: 'Ikut terbang!', main(k, t) {
    const g = k.benda('pesawat', BUAT.pesawat), { L } = k, x = -9 + max(0, t - .35) * 11, balik = t > 2.35, u = t - 2.35; k.M.z = -1.4; for (const b of g.baling) b.rotation.x += k.dt * 40;
    if (!balik) { g.position.set(k.X(x), 1.15 + .7 * E(x, 1, 7), .1); g.rotation.set(0, k.s > 0 ? 0 : PI, k.s * .08); g.scale.setScalar(1); if (x > 2.2) { L.x = k.X(x - 1.75); L.y = g.position.y - .35; L.z = .1; L.rz = -k.s * 1.25; L.aksi = 'melayang'; } else L.aksi = 'kaget'; }
    else { g.scale.setScalar(.72); g.position.set(k.X(7.5 - u * 4.1), 2.75 + .15 * sin(t * 2), -3); g.rotation.set(0, k.s > 0 ? PI : 0, .06 * sin(t * 2)); L.x = g.position.x + k.s * 1.5; L.y = g.position.y - .35; L.z = -3; L.rz = k.s * (1.2 + .2 * sin(t * 9)); L.sx = L.sy = L.sz = .8; L.aksi = 'melayang'; L.tampak = g.visible = u < 4; const n = min(1, u * 2) * (1 - E(t, 4.4, 5)); k.kam.y += .75 * n; k.kam.d += .8 * n; }
    if (g.visible && random() < .7) k.percik.titik(g.position.x - (balik ? -k.s : k.s) * 2, g.position.y, g.position.z, 0, 0, 0, .5, '#ffffff', .9, 0, 0, .5, .8);
    if (k.saat(.4)) k.sound.pesawat(); if (k.saat(1.35)) { k.sound.berat(); k.percik.pukul(k.X(1.1), .9, 1.6); } if (k.saat(2.4)) k.sound.pesawat();
  } },
  sby: { judul: 'Nempel di layar!', main(k, t) {
    const { L } = k, sp = k.benda('speaker', BUAT.konser), gt = k.benda('gitar', BUAT.gitar), c = k.kamera, u = t - 1.75; sp.position.set(k.X(-2.35), jatuh(t, .35, .8, 7), -.9); sp.rotation.y = k.s * .7; sp.scale.setScalar(1 + (t > .8 && t < 2 ? .035 * abs(sin(t * 28)) : 0)); k.pegang(gt);
    if (t > .9 && t < 2 && random() < .6) for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; k.percik.titik(k.X(-1.2), 1 + sin(a) * .35, cos(a) * .35, k.s * 7, sin(a) * 1.4, cos(a) * 1.4, .16, '#9fe3ff', .4, 1, 0, .6); }
    if (u < 0) { L.aksi = t > .9 ? 'kena' : 'kaget'; L.x = k.X(1.1 + .4 * E(t, .9, 1.7)) + (t > .9 ? sin(t * 80) * .05 : 0); } else { const q = E(u, 0, .42), v = k.v.set(k.s * .52, -.42 - max(0, u - 1.1) ** 2 * 1.1, -1.75).applyMatrix4(c.matrixWorld); L.x = k.X(1.5) * (1 - q) + v.x * q; L.y = v.y * q + sin(q * PI) * .4 - .0; L.z = v.z * q; L.ry = -.1; L.rz = .12 * k.s * q; L.sz = 1 - .82 * E(u, .36, .44); L.sx = L.sy = 1 - .42 * q; L.aksi = 'telentang'; L.kilat = 0; L.tampak = u < 2.6; }
    if (k.saat(.8)) k.gedebum(k.X(-2.35)); if (k.saat(.95)) k.sound.merah(); if (k.saat(1.75)) k.sound.jatuh(1); if (k.saat(2.17)) { k.sound.berat(); k.goyang(.12); k.sound.tangkis(); } if (k.saat(2.9)) k.sound.jatuh();
  } }
};
export const LAMA = 4.9, JUDUL = Object.fromEntries(Object.entries(ADEGAN).map(([k, v]) => [k, v.judul]));

export class Akhir {
  /* w dan l: badan pemenang dan yang kalah; s: arah dari pemenang ke yang kalah */
  constructor({ scene, percik, sound, kamera, goyang, w, l, s, x }) {
    Object.assign(this, { scene, percik, sound, kamera, goyang, w, l, s, idW: w.id, idL: l.id, t: 0, dt: 0, lalu: 0, p: new Map(), v: new T.Vector3() }); this.cx = cl(x, -2.6, 2.6); this.X = u => this.cx + this.s * u; this.kam = { x: 0, y: 0, d: 6 }; this.awal = [w.a.root.position.x, l.a.root.position.x];
    for (const b of [w, l]) { b.a.root.visible = true; b.a.u.kilat.value.x = 0; } if (w.id === 'ganjar') { merahkan(w.a, true); w.merah = true; } if (l.merah) { merahkan(l.a, false); l.merah = false; }
  }
  saat(a) { return this.lalu < a && this.t >= a; }
  benda(n, f) { let g = this.p.get(n); if (!g) { g = f(); this.p.set(n, g); this.scene.add(g); } return g; }
  /* satu warga ikut main */
  orang(n, warna) { const o = this.p.get(n); if (o) return o.o; const g = new T.Group(); this.p.set(n, g); this.scene.add(g); ambil('warga').then(geo => { if (this.p.get(n) !== g) return; const a = buat(tokoh('warga'), geo, true); warnai(a, warna); a.u.terang.value = 1.6; g.add(a.root); g.o = a; }).catch(() => { /* tanpa pemuda pun jalan */ }); return null; }
  bintang(x, y) { for (const q of [0, 2.1, 4.2]) this.percik.titik(x + cos(this.t * 7 + q) * .4, y, sin(this.t * 7 + q) * .34, 0, 0, 0, .11, '#ffe27a', .06, 2); }
  gedebum(x, debu = 1) { this.sound.berat(); this.sound.hancur(); this.goyang(.32); if (debu) this.percik.debu(x, 30, 3.2); }
  kembang(x, y) { this.sound.hancur(); this.percik.titik(x, y, 0, 0, 0, 0, 3, '#fff0b0', .25, 1); const w = ['#ffd23f', '#ff5a4a', '#7fe06a', '#8fd0ff'][random() * 4 | 0]; for (let i = 0; i < 48; i++) { const a = i * 2.4, r = 2 + (i % 5) * .7; this.percik.titik(x, y, 0, cos(a) * r, sin(a) * r, (random() - .5) * 2, .2, i % 4 ? w : '#ffffff', .8 + random() * .5, 1, 2); } }
  pegang(g) { const M = this.M, k = this.w.a.root.scale.x * tokoh(this.idW).skala; g.position.set(M.x + sin(M.ry) * .2 * k, .6 * k, M.z + cos(M.ry) * .2 * k); g.rotation.set(0, M.ry, .42); g.scale.setScalar(k); }
  maju(dt) {
    this.lalu = this.t; this.t += dt; this.dt = dt; const { t, s, w, l } = this, m = E(t, 0, .4), M = this.M = { x: 0, z: 0, ry: 0 }, L = this.L = { x: 0, y: 0, z: 0, rx: 0, ry: -s * .75, rz: 0, sx: 1, sy: 1, sz: 1, aksi: '', tampak: true, kilat: 0 }, raya = t > 1.7; M.x = this.X(-1.15); L.x = this.X(1.1); M.ry = raya ? s * .25 : s * .95; Object.assign(this.kam, { x: this.cx, y: .62, d: 6 }); ADEGAN[this.idW].main(this, t, dt);
    M.x = this.awal[0] + (M.x - this.awal[0]) * m; if (t < .4) L.x = this.awal[1] + (L.x - this.awal[1]) * m; this.ry ??= s; this.ry += (M.ry - this.ry) * min(1, dt * 7);
    const R = w.a.root, Q = l.a.root, k = w.asli ?? (w.asli = R.scale.x), q = l.asli ?? (l.asli = Q.scale.x); R.scale.setScalar(k); R.position.set(M.x, 0, M.z * m); R.rotation.set(0, this.ry, 0); w.a.u.kilat.value.x = 0; peragakan(w.a, t < .35 ? { aksi: '', t, lari: 0, fase: 0 } : raya || this.idW === 'sby' ? { aksi: 'menang', t, lari: 0, fase: 0 } : { aksi: 'gertak', t: t - .35, lama: 1.4, lari: 0, fase: 0 }, dt || .0001);
    Q.visible = L.tampak; Q.scale.set(q * L.sx, q * L.sy, q * L.sz); Q.rotation.set(L.rx, L.ry, L.rz); const c = L.rz || L.rx ? .72 * q : 0; this.v.set(0, c, 0).applyEuler(Q.rotation); Q.position.set(L.x - this.v.x, L.y + c - this.v.y, L.z - this.v.z); l.a.u.kilat.value.x = L.kilat; peragakan(l.a, { aksi: L.aksi === 'kaget' ? t < .7 ? '' : 'kena' : L.aksi, t: L.aksi === 'kaget' ? .08 : t, lama: L.aksi === 'humor' ? 99 : 1, lari: 0, fase: 0 }, dt || .0001);
  }
  lepas() { for (const g of this.p.values()) { g.removeFromParent(); if (g.o) { g.o.mesh.skeleton.dispose(); g.o.mesh.material.dispose(); } g.traverse(o => o.isSprite || o.isSkinnedMesh || o.geometry?.dispose()); } this.p.clear(); for (const b of [this.w, this.l]) { const r = b.a.root; r.scale.setScalar(b.asli); r.rotation.set(0, 0, 0); r.position.set(r.position.x, 0, 0); r.visible = true; b.a.u.kilat.value.x = 0; } }
}
void BAHAN; void abs;
