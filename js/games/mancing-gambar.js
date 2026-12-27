/* Gambar ikan Mancing Nusantara. Semua dilukis langsung ke canvas dari resep g di mancing-data.js, menghadap kanan. */
const TINTA = '#2a2f3d', { PI, sin, cos, min, max } = Math;
/* tebal badan dari moncong (0) ke pangkal ekor (1) */
const BENTUK = {
  ikan: [0, .5, .8, .96, 1, .95, .82, .62, .42, .27, .22],
  tuna: [0, .42, .74, .94, 1, .94, .78, .55, .32, .15, .09],
  lele: [.35, .85, 1, .98, .9, .8, .72, .62, .52, .42, .34],
  hiu: [0, .4, .7, .9, 1, .95, .8, .6, .4, .22, .13]
};
const acakTetap = n => { let s = n * 9301 + 7; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };
function halus(c, p, tutup = 1) { const n = p.length; c.beginPath(); if (tutup) { c.moveTo((p[n - 1][0] + p[0][0]) / 2, (p[n - 1][1] + p[0][1]) / 2); for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } c.closePath(); } else { c.moveTo(...p[0]); for (let i = 1; i < n - 1; i++) c.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); c.lineTo(...p[n - 1]); } }
const isi = (c, w, t = 3.2) => { c.fillStyle = w; c.fill(); if (t) { c.lineWidth = t; c.strokeStyle = TINTA; c.stroke(); } };
function mata(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, 7); isi(c, '#fff', r * .32); c.beginPath(); c.arc(x + r * .18, y, r * .6, 0, 7); isi(c, TINTA, 0); c.beginPath(); c.arc(x + r * .4, y - r * .26, r * .22, 0, 7); isi(c, '#fff', 0); }
const sirip = (c, p, w) => { halus(c, p); isi(c, w); c.save(); c.clip(); c.strokeStyle = '#ffffff38'; c.lineWidth = 2; const [x, y] = p[0]; for (let i = 1; i < p.length; i++) for (const k of [.35, .7]) { const q = p[(i + 1) % p.length]; c.beginPath(); c.moveTo(x, y); c.lineTo(p[i][0] + (q[0] - p[i][0]) * k, p[i][1] + (q[1] - p[i][1]) * k); c.stroke(); } c.restore(); };

function badanIkan(c, g, L) {
  const pf = BENTUK[g.t === 'lele' ? 'lele' : g.t === 'hiu' ? 'hiu' : g.tuna || g.pedang ? 'tuna' : 'ikan'], T = L * (g.r || .27) / 2, x0 = L * .47, Lb = L * .76, n = pf.length - 1, X = t => x0 - t * Lb, at = [], bw = [];
  const tb = t => { const k = min(n - .001, t * n), i = k | 0; return pf[i] + (pf[i + 1] - pf[i]) * (k - i); }, atas = t => -tb(t) * T * (g.t === 'lele' ? .85 : 1.04) - (g.jenong ? T * .42 * Math.exp(-(((t - .13) / .09) ** 2)) : 0), bawah = t => tb(t) * T * (g.t === 'hiu' ? .8 : .96);
  for (let i = 0; i <= 16; i++) { const t = i / 16; at.push([X(t), atas(t)]); bw.push([X(t), bawah(t)]); } if (g.moncong) at.unshift([x0 + T * g.moncong, T * .06]);
  const xe = X(1), h = pf[n] * T, se = g.t === 'hiu' ? L * .3 : max(T * 1.25, L * .15), W = g.sirip || g.a;
  /* ekor */
  if (g.t === 'hiu') { sirip(c, [[xe + 8, 0], [xe - L * .1, -se * .72], [xe - L * .17, -se * .78], [xe - L * .06, 0], [xe - L * .1, se * .38], [xe - L * .06, se * .36]], g.a); }
  else if (g.t === 'lele' || g.ekor === 'bulat') sirip(c, [[xe + 8, -h], [xe - L * .08, -se * .5], [xe - L * .15, -se * .32], [xe - L * .165, 0], [xe - L * .15, se * .32], [xe - L * .08, se * .5], [xe + 8, h]], W);
  else if (g.ekor === 'sabit') sirip(c, [[xe + 10, -h * .6], [xe - L * .07, -se * .7], [xe - L * .16, -se * .98], [xe - L * .085, -se * .3], [xe - L * .06, 0], [xe - L * .085, se * .3], [xe - L * .16, se * .98], [xe - L * .07, se * .7], [xe + 10, h * .6]], W);
  else sirip(c, [[xe + 8, -h], [xe - L * .1, -se * .72], [xe - L * .175, -se * .82], [xe - L * .11, 0], [xe - L * .175, se * .82], [xe - L * .1, se * .72], [xe + 8, h]], W);
  /* sirip punggung dan perut */
  if (g.t === 'hiu') { sirip(c, [[X(.32), atas(.32) + 9], [X(.44), atas(.44) - L * .13], [X(.49), atas(.49) - L * .135], [X(.47), atas(.47) - L * .04], [X(.52), atas(.52) + 9]], g.a); sirip(c, [[X(.72), atas(.72) + 6], [X(.78), atas(.78) - L * .035], [X(.79), atas(.79) + 6]], g.a); }
  else if (g.t === 'lele') { sirip(c, [[X(.3), atas(.3) + 8], [X(.34), atas(.34) - T * .5], [X(.6), atas(.6) - T * .52], [X(.92), atas(.92) - T * .42], [X(.99), atas(.99) + 5]], W); sirip(c, [[X(.48), bawah(.48) - 8], [X(.54), bawah(.54) + T * .42], [X(.92), bawah(.92) + T * .36], [X(.98), bawah(.98) - 5]], W); }
  else { const k = g.layar ? 1.7 : g.punggung ? .42 : .5, k2 = g.layar ? .9 : .3; if (g.punggung || g.layar) sirip(c, [[X(.24), atas(.24) + 9], [X(.27), atas(.27) - T * k * .8], [X(.36), atas(.36) - T * k], [X(.56), atas(.56) - T * k2 * 1.05], [X(.78), atas(.78) - T * k2 * 1.2], [X(.86), atas(.86) + 7]], W); else sirip(c, [[X(.36), atas(.36) + 9], [X(.44), atas(.44) - T * k], [X(.5), atas(.5) - T * k], [X(.58), atas(.58) + 9]], W);
    if (g.tuna) { sirip(c, [[X(.56), atas(.56) + 8], [X(.7), atas(.7) - T * .85], [X(.66), atas(.66) + 6]], W); sirip(c, [[X(.58), bawah(.58) - 8], [X(.72), bawah(.72) + T * .9], [X(.68), bawah(.68) - 6]], W); c.fillStyle = W; for (let t = .74; t < .97; t += .055) { c.beginPath(); c.moveTo(X(t), atas(t) + 2); c.lineTo(X(t + .035), atas(t) - 7); c.lineTo(X(t + .04), atas(t) + 4); c.fill(); c.beginPath(); c.moveTo(X(t), bawah(t) - 2); c.lineTo(X(t + .035), bawah(t) + 7); c.lineTo(X(t + .04), bawah(t) - 4); c.fill(); } }
    else sirip(c, [[X(.6), bawah(.6) - 9], [X(.68), bawah(.68) + T * .42], [X(.76), bawah(.76) + T * .4], [X(.82), bawah(.82) - 6]], W); sirip(c, [[X(.33), bawah(.33) - 8], [X(.42), bawah(.42) + T * .4], [X(.47), bawah(.47) + T * .34], [X(.45), bawah(.45) - 8]], W); }
  if (g.pedang) { c.beginPath(); c.moveTo(X(.05), -T * .3); c.lineTo(x0 + L * .2, T * .02); c.lineTo(X(.05), T * .26); isi(c, g.a); }
  /* badan */
  const garis = [...at, ...bw.reverse()]; halus(c, garis); const w = c.createLinearGradient(0, -T, 0, T); w.addColorStop(0, g.a); w.addColorStop(.42, g.a); w.addColorStop(.72, g.b); w.addColorStop(1, g.b); isi(c, w, 0); c.save(); c.clip();
  if (g.sisik) { c.strokeStyle = g.sc || '#ffffff50'; c.lineWidth = 2; const d = max(9, L * .036); for (let x = X(.27), k = 0; x > xe - 9; x -= d * .8, k++) for (let y = -T * 1.1; y < T; y += d) { c.beginPath(); c.arc(x, y + (k % 2 ? d / 2 : 0), d * .52, -PI * .5, PI * .5); c.stroke(); } }
  if (g.belang) { c.fillStyle = g.bc; c.globalAlpha = .75; for (let i = 0; i < g.belang; i++) { const x = X(.2 + .74 * i / g.belang), b = Lb * .3 / g.belang; c.beginPath(); c.moveTo(x - b, -T * 1.6); c.quadraticCurveTo(x - b * 2.2, 0, x - b * .6, T * (g.t === 'lele' ? .5 : .75)); c.quadraticCurveTo(x, 0, x + b, -T * 1.6); c.fill(); } c.globalAlpha = 1; }
  if (g.pita) for (const t of [.25, .54, .87].slice(0, g.pita)) { const b = Lb * (t > .8 ? .032 : .055); c.beginPath(); c.moveTo(X(t) - b, -T * 1.4); c.quadraticCurveTo(X(t) + b * .8, 0, X(t) - b, T * 1.4); c.lineTo(X(t) + b, T * 1.4); c.quadraticCurveTo(X(t) + b * 2.8, 0, X(t) + b, -T * 1.4); isi(c, g.bc, 3); }
  if (g.garis) { c.strokeStyle = g.gc; c.lineWidth = max(3, T * .1); for (let i = 0; i < g.garis; i++) { const y = -T * .52 + i * T * .27; c.beginPath(); c.moveTo(X(.2), y); c.quadraticCurveTo(X(.5), y - T * .16, X(1), y * .25); c.stroke(); } }
  if (g.totol) { const a = acakTetap(g.totol); c.fillStyle = g.tc; for (let i = 0; i < g.totol; i++) { const t = .22 + a() * .72; c.beginPath(); c.arc(X(t), (a() * 1.5 - .9) * tb(t) * T, T * (.07 + a() * .07), 0, 7); c.fill(); } }
  c.globalAlpha = .28; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(X(.36), -T * .55, Lb * .24, T * .12, .04, 0, 7); c.fill(); c.globalAlpha = 1; c.restore(); halus(c, garis); c.lineWidth = 3.4; c.strokeStyle = TINTA; c.stroke();
  /* insang, sirip dada, mulut, mata */
  c.lineWidth = 2.6; c.strokeStyle = '#2a2f3da0'; if (g.t === 'hiu') for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(X(.25 + i * .025), -T * .26); c.quadraticCurveTo(X(.265 + i * .025), 0, X(.25 + i * .025), T * .24); c.stroke(); } else { c.beginPath(); c.arc(X(.13), 0, Lb * .1 + T * .06, PI * .68, PI * 1.32); c.stroke(); }
  if (g.t === 'hiu') sirip(c, [[X(.36), T * .3], [X(.5), T * 1.5], [X(.55), T * 1.6], [X(.47), T * .4]], g.a); else sirip(c, [[X(.27), T * .12], [X(.37), T * .02], [X(.41), T * .3], [X(.36), T * .5]], W);
  const mx = X(g.t === 'lele' ? .09 : .115), my = -T * (g.t === 'lele' ? .32 : .2); c.lineWidth = 3; c.strokeStyle = TINTA; c.beginPath();
  if (g.t === 'hiu') { c.moveTo(X(.07), T * .3); c.quadraticCurveTo(X(.14), T * .42, X(.19), T * .2); c.stroke(); c.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { const x = X(.09 + i * .024); c.beginPath(); c.moveTo(x, T * .33); c.lineTo(x - 4, T * .47); c.lineTo(x - 8, T * .33); c.fill(); } } else { c.moveTo(X(g.t === 'lele' ? .005 : .025), T * .16); c.quadraticCurveTo(X(.06), T * .3, X(.09), T * .22); c.stroke(); }
  if (g.gigi) { c.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { const x = X(.02 + i * .018); c.beginPath(); c.moveTo(x, T * .14); c.lineTo(x - 3, T * .44); c.lineTo(x - 7, T * .16); c.fill(); } }
  mata(c, mx, my, g.t === 'hiu' ? T * .13 : cl(T * .22, 7, 15));
  if (g.kumis) { c.strokeStyle = g.kumis > 1 ? g.sirip : TINTA; c.lineWidth = g.kumis > 1 ? 5 : 3; c.lineCap = 'round'; for (const [a, b] of [[-.5, -.75], [.6, .5], [1, 1.35]]) { c.beginPath(); c.moveTo(X(.02), T * .12); c.quadraticCurveTo(X(-.05), T * a, X(-.1 + .05 * a), T * b); c.stroke(); } }
}
const cl = (v, a, b) => max(a, min(b, v));
const KHUSUS = {
  pari(c, g, L) {
    c.beginPath(); c.moveTo(-L * .2, 0); c.quadraticCurveTo(-L * .38, -L * .1, -L * .52, L * .02); c.lineWidth = L * .045; c.lineCap = 'round'; c.strokeStyle = TINTA; c.stroke(); c.lineWidth = L * .024; c.strokeStyle = g.a; c.stroke();
    const p = [[L * .4, 0], [L * .28, -L * .12], [L * .06, -L * .33], [-L * .06, -L * .32], [-L * .13, -L * .14], [-L * .25, -L * .03], [-L * .25, L * .03], [-L * .13, L * .14], [-L * .06, L * .32], [L * .06, L * .33], [L * .28, L * .12]]; halus(c, p); const w = c.createRadialGradient(L * .05, 0, L * .05, 0, 0, L * .36); w.addColorStop(0, g.a); w.addColorStop(.75, g.a); w.addColorStop(1, g.b); isi(c, w); c.save(); c.clip(); const a = acakTetap(g.totol + 3); c.fillStyle = g.tc; for (let i = 0; i < g.totol; i++) { const t = a() * 6.28, r = L * (.09 + a() * .18); c.beginPath(); c.arc(L * .02 + cos(t) * r * .8, sin(t) * r, L * (.013 + a() * .014), 0, 7); c.fill(); } c.restore();
    c.fillStyle = '#ffffff30'; c.beginPath(); c.ellipse(L * .08, 0, L * .16, L * .035, 0, 0, 7); c.fill(); for (const s of [-1, 1]) mata(c, L * .24, s * L * .055, L * .026);
  },
  cumi(c, g, L) {
    c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const y = (i - 2.5) * L * .026, p = new Path2D(); p.moveTo(L * .2, y); p.bezierCurveTo(L * .3, y * 1.6, L * .34, y * 3 + 8, L * (.43 + (i % 2) * .05), y * 2.7); c.lineWidth = L * .036; c.strokeStyle = TINTA; c.stroke(p); c.lineWidth = L * .02; c.strokeStyle = i % 2 ? g.a : '#eba9a4'; c.stroke(p); }
    for (const s of [-1, 1]) sirip(c, [[-L * .44, 0], [-L * .33, s * L * .2], [-L * .22, s * L * .19], [-L * .12, s * L * .04]], g.a);
    halus(c, [[-L * .5, 0], [-L * .36, -L * .08], [-L * .05, -L * .11], [L * .12, -L * .09], [L * .12, L * .09], [-L * .05, L * .11], [-L * .36, L * .08]]); const w = c.createLinearGradient(0, -L * .1, 0, L * .1); w.addColorStop(0, g.a); w.addColorStop(1, g.b); isi(c, w); const a = acakTetap(5); c.fillStyle = '#b9535088'; for (let i = 0; i < 16; i++) { c.beginPath(); c.arc(-L * .36 + a() * L * .42, (a() - .5) * L * .13, 2 + a() * 4, 0, 7); c.fill(); }
    c.beginPath(); c.ellipse(L * .17, 0, L * .07, L * .075, 0, 0, 7); isi(c, g.a); mata(c, L * .18, 0, L * .035);
  },
  belut(c, g, L) {
    const p = new Path2D(); p.moveTo(L * .4, -L * .06); p.bezierCurveTo(L * .2, -L * .17, L * .1, L * .16, -L * .1, L * .07); p.bezierCurveTo(-L * .27, 0, -L * .3, -L * .15, -L * .47, -L * .05); c.lineCap = 'round'; c.lineJoin = 'round'; for (const [w, k] of [[.115, TINTA], [.09, g.a]]) { c.lineWidth = L * w; c.strokeStyle = k; c.stroke(p); } c.save(); c.translate(0, L * .02); c.lineWidth = L * .03; c.strokeStyle = g.b; c.stroke(p); c.restore(); c.beginPath(); c.ellipse(L * .4, -L * .055, L * .075, L * .056, .3, 0, 7); isi(c, g.a); c.beginPath(); c.moveTo(L * .465, -L * .02); c.quadraticCurveTo(L * .43, 0, L * .39, -L * .022); c.lineWidth = 3; c.strokeStyle = TINTA; c.stroke(); mata(c, L * .415, -L * .072, L * .02);
  },
  buntal(c, g, L) {
    const r = L * .29; sirip(c, [[-r * .8, 0], [-L * .42, -L * .1], [-L * .46, 0], [-L * .42, L * .1]], g.a); c.fillStyle = TINTA; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; if (Math.abs(sin(a / 2)) < .2) continue; c.beginPath(); c.moveTo(cos(a - .06) * r, sin(a - .06) * r); c.lineTo(cos(a) * r * 1.2, sin(a) * r * 1.2); c.lineTo(cos(a + .06) * r, sin(a + .06) * r); c.fill(); }
    c.beginPath(); c.arc(0, 0, r, 0, 7); const w = c.createLinearGradient(0, -r, 0, r); w.addColorStop(0, g.a); w.addColorStop(.5, g.a); w.addColorStop(.68, g.b); w.addColorStop(1, g.b); isi(c, w); const a = acakTetap(11); c.fillStyle = '#7d5a1d'; for (let i = 0; i < 13; i++) { c.beginPath(); c.arc(-r * .7 + a() * r * 1.1, -r * .75 + a() * r * .6, 3 + a() * 5, 0, 7); c.fill(); }
    sirip(c, [[-r * .05, r * .1], [-r * .45, -r * .12], [-r * .55, r * .22], [-r * .32, r * .4]], '#e0b85a'); mata(c, r * .55, -r * .2, r * .2); c.beginPath(); c.ellipse(r * .98, r * .14, r * .12, r * .15, 0, 0, 7); isi(c, '#f2b8a0', 3); c.beginPath(); c.arc(r * 1.02, r * .14, r * .05, 0, 7); isi(c, TINTA, 0); c.fillStyle = '#ff8c7a70'; c.beginPath(); c.arc(r * .45, r * .22, r * .13, 0, 7); c.fill();
  },
  kepiting(c, g, L) {
    c.lineCap = 'round'; for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) { const p = new Path2D(), y = L * (.02 + i * .035); p.moveTo(s * L * .16, y); p.quadraticCurveTo(s * L * (.33 - i * .015), y - L * .06, s * L * (.38 - i * .03), y + L * (.1 + i * .02)); c.lineWidth = L * .05; c.strokeStyle = TINTA; c.stroke(p); c.lineWidth = L * .03; c.strokeStyle = g.b; c.stroke(p); }
      const p = new Path2D(); p.moveTo(s * L * .17, -L * .06); p.quadraticCurveTo(s * L * .33, -L * .06, s * L * .31, -L * .17); c.lineWidth = L * .07; c.strokeStyle = TINTA; c.stroke(p); c.lineWidth = L * .048; c.strokeStyle = g.a; c.stroke(p); halus(c, [[s * L * .26, -L * .15], [s * L * .24, -L * .27], [s * L * .31, -L * .35], [s * L * .31, -L * .25], [s * L * .35, -L * .25], [s * L * .39, -L * .33], [s * L * .42, -L * .2], [s * L * .34, -L * .14]]); isi(c, g.b); }
    halus(c, [[-L * .26, -L * .03], [-L * .17, -L * .13], [0, -L * .155], [L * .17, -L * .13], [L * .26, -L * .03], [L * .17, L * .12], [0, L * .16], [-L * .17, L * .12]]); const w = c.createLinearGradient(0, -L * .15, 0, L * .16); w.addColorStop(0, g.a); w.addColorStop(1, '#38593f'); isi(c, w); c.fillStyle = '#ffffff30'; c.beginPath(); c.ellipse(-L * .05, -L * .08, L * .12, L * .024, -.1, 0, 7); c.fill(); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * L * .06, -L * .13); c.lineTo(s * L * .065, -L * .18); c.lineWidth = L * .03; c.strokeStyle = TINTA; c.stroke(); mata(c, s * L * .065, -L * .195, L * .03); } c.beginPath(); c.arc(0, L * .01, L * .06, .3, PI - .3); c.lineWidth = 3.5; c.strokeStyle = TINTA; c.stroke();
  }
};
const simpan = new Map();
/* canvas 320x200 berisi ikan. gelap: siluet buat yang belum pernah didapat */
export function lukis(ikan, gelap = false) {
  const kunci = ikan.id + gelap; if (simpan.has(kunci)) return simpan.get(kunci);
  const k = document.createElement('canvas'); k.width = 320; k.height = 200; const c = k.getContext('2d'); c.lineJoin = 'round'; const g = ikan.g; c.translate(g.pedang ? 128 : 160, g.t === 'kepiting' ? 114 : g.layar ? 116 : 100);
  (KHUSUS[g.t] || badanIkan)(c, g, g.pedang ? 240 : g.r > .6 ? 205 : g.r > .44 || g.t === 'kepiting' ? 246 : g.kumis ? 250 : 280);
  if (gelap) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#5a6f82'; c.fillRect(0, 0, 320, 200); } simpan.set(kunci, k); return k;
}
const url = new Map();
export function alamatGambar(ikan, gelap = false) { const k = ikan.id + gelap; if (!url.has(k)) url.set(k, lukis(ikan, gelap).toDataURL('image/png')); return url.get(k); }
