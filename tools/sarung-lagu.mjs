/* Membuat lagu latar Sarung Fight: gambus, suling, rebana, bedug, dan kentongan dalam tangga nada Hijaz.
   Semua bunyi dihitung di sini, lalu dimampatkan jadi assets/audio/sarung/ramadan.mp3. Butuh ffmpeg.
   node tools/sarung-lagu.mjs */
import { writeFileSync, mkdirSync, unlinkSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const SR = 44100, BPM = 112, KETUK = 60 / BPM, BAR = 4 * KETUK, N = Math.round(24 * BAR * SR), { sin, exp, PI, tanh, max, min, abs, floor } = Math;
let bibit = 11; const acak = () => { bibit = (bibit * 16807) % 2147483647; return bibit / 2147483647; }, der = () => acak() * 2 - 1, hz = m => 440 * 2 ** ((m - 69) / 12);
const jalur = () => [new Float32Array(N), new Float32Array(N)], kering = jalur(), gaung = jalur();
/* menaruh bunyi di waktu t; ekornya melingkar ke awal supaya lagunya menyambung */
function taruh(s, t, v, pan = 0, g = .25) { const i0 = Math.round(t * SR), l = v * Math.cos((pan + 1) * PI / 4) * 1.414, r = v * sin((pan + 1) * PI / 4) * 1.414; for (let i = 0; i < s.length; i++) { const k = ((i0 + i) % N + N) % N; kering[0][k] += s[i] * l; kering[1][k] += s[i] * r; gaung[0][k] += s[i] * l * g; gaung[1][k] += s[i] * r * g; } }

/* dawai dipetik (Karplus-Strong), dua senar kembar seperti gambus */
function dawai(f, lama, keras, terang, redam) { const n = floor(lama * SR), s = .5 - terang * .32, D = SR / f - s, d = floor(D - .2), fr = D - d, a = (1 - fr) / (1 + fr), L = new Float32Array(d), out = new Float32Array(n); let lp = 0, l2 = 0; const kl = .14 + .2 * keras; for (let i = -200; i < d; i++) { lp += (der() - lp) * kl; l2 += (lp - l2) * kl; if (i >= 0) L[i] = l2; } const q = max(1, floor(d * .17)), C = Float32Array.from(L); for (let i = 0; i < d; i++) L[i] = C[i] - C[(i - q + d) % d] * .85; { const r = L.reduce((a, v) => a + v, 0) / d; let e = 0; for (let i = 0; i < d; i++) { L[i] -= r; e += L[i] ** 2; } e = .34 / Math.sqrt(e / d); for (let i = 0; i < d; i++) L[i] *= e; } let p = 0, x1 = 0, y1 = 0, z = 0; for (let i = 0; i < n; i++) { const x = L[p], y = a * x + x1 - a * y1; x1 = x; y1 = y; L[p] = redam * ((1 - s) * y + s * z); z = y; p = (p + 1) % d; out[i] = y * min(1, (n - i) / 900, (i + 1) / 50); } return out; }
function gambus(t, m, lama, v, pan = -.18) { const k = max(.5, lama + .5); taruh(dawai(hz(m) * 1.0014, k, v, .55, .9965), t, v * .7, pan - .12, .22); taruh(dawai(hz(m) * .9988, k, v, .5, .9965), t + .004, v * .64, pan + .12, .22); }
const bas = (t, m, v) => { const s = dawai(hz(m), .7, .4, .15, .995), f = hz(m); for (let i = 0; i < s.length; i++) s[i] = s[i] * .8 + sin(2 * PI * f * i / SR) * exp(-i / SR * 4.5) * .55; taruh(s, t, v * .72, 0, .04); };

/* suling: satu napas panjang, nada meluncur, getar di nada yang ditahan */
function suling(not, v) { const t0 = not[0].t, n = floor((not.at(-1).t + not.at(-1).l + .25 - t0) * SR), s = new Float32Array(n); let f = hz(not[0].m) * .95, a = 0, fase = 0, b1 = 0, b2 = 0, j = 0; for (let i = 0; i < n; i++) { const t = t0 + i / SR; while (j < not.length - 1 && t >= not[j + 1].t) j++; const q = not[j], u = t - q.t, bunyi = u < q.l - .02, getar = max(0, min(1, (u - .2) * 4)); f += (hz(q.m) - f) * .0016; a += ((bunyi ? .82 + .18 * exp(-u * 5) : 0) - a) * (bunyi ? .0011 : .0009); const vb = 1 + sin(t * 2 * PI * 5.4) * .0085 * getar; fase += f * vb / SR; const w = 2 * PI * fase, des = der(); b1 += (des - b1) * .35; b2 += (b1 - b2) * .08; const napas = (b1 - b2) * (.05 + .22 * exp(-u * 26)); s[i] = a * ((sin(w) + .3 * sin(2 * w + .4) + .13 * sin(3 * w) + .04 * sin(4 * w)) * (.86 + .1 * sin(t * 2 * PI * 5.4 + 1) * getar) * .55 + napas); } taruh(s, t0, v, .22, .55); }

/* tabuhan */
const pukul = (lama, f) => { const n = floor(lama * SR), s = new Float32Array(n); for (let i = 0; i < n; i++) s[i] = f(i / SR) * min(1, (n - i) / 400); return s; };
const saring = (s, lo, hi) => { let a = 0, b = 0; const kl = 1 - exp(-2 * PI * hi / SR), kh = 1 - exp(-2 * PI * lo / SR); for (let i = 0; i < s.length; i++) { a += (s[i] - a) * kl; b += (a - b) * kh; s[i] = a - b; } return s; };
const turun = (t, f1, f0, k) => 2 * PI * (f0 * t + (f1 - f0) * (1 - exp(-t * k)) / k);
function dum(t, v, pan = -.1) { taruh(pukul(.42, u => sin(turun(u, 150, 92, 40)) * exp(-u * 11) + .35 * sin(turun(u, 230, 178, 40)) * exp(-u * 20)), t, v * .62, pan, .16); taruh(saring(pukul(.03, u => der() * exp(-u * 160)), 300, 2600), t, v * .8, pan, .1); }
function tak(t, v, pan = .15) { taruh(saring(pukul(.09, u => der() * exp(-u * 62)), 1100, 5200), t, v * 1.7, pan, .22); taruh(pukul(.12, u => (sin(2 * PI * 415 * u) + .6 * sin(2 * PI * 690 * u)) * exp(-u * 48)), t, v * .3, pan, .15); }
const F = [5230, 6410, 7320, 8890, 9650]; const kerincing = (t, v, pan = .3) => taruh(pukul(.16, u => F.reduce((a, f, i) => a + sin(2 * PI * f * u + i) * exp(-u * (26 + i * 7)), 0) * .2 + der() * exp(-u * 45) * .14), t, v * .75, pan, .12);
function bedug(t, v) { taruh(pukul(1.3, u => sin(turun(u, 104, 55, 26)) * exp(-u * 3.7) + .4 * sin(turun(u, 170, 97, 30)) * exp(-u * 8)), t, v * .62, 0, .3); taruh(saring(pukul(.07, u => der() * exp(-u * 60)), 80, 800), t, v * 1.3, 0, .25); }
const kentong = (t, f, v, pan) => taruh(pukul(.13, u => (sin(2 * PI * f * u) * exp(-u * 42) + .45 * sin(2 * PI * f * 2.42 * u) * exp(-u * 75)) * min(1, u * 3000)), t, v * .85, pan, .3);
const tepuk = (t, v) => { for (const [d, p] of [[0, -.5], [.009, .45], [.017, 0]]) taruh(saring(pukul(.09, u => der() * exp(-u * 48)), 800, 3000), t + d, v * .5, p, .4); };
/* harmonium lembut di belakang */
function alas(t, nada, lama, v) { const n = floor((lama + .5) * SR), s = new Float32Array(n), r = new Float32Array(n); for (const m of nada) for (const [q, c] of [[s, 1.0016], [r, .9984]]) { const f = hz(m) * c, p = acak() * 6; for (let i = 0; i < n; i++) { const u = i / SR, e = min(1, u / .25) * min(1, (n - i) / (.5 * SR)), w = 2 * PI * f * u + p; q[i] += e * (sin(w) + .42 * sin(2 * w) + .2 * sin(3 * w) + .1 * sin(4 * w)) * (.9 + .1 * sin(u * 31)); } } taruh(s, t, v, -.7, .5); taruh(r, t, v, .7, .5); }

/* ---------- Lagu. Tiap bar 8 ketukan paruh; '-' ditahan, '.' diam ---------- */
const NADA = { d: 62, e: 63, f: 66, g: 67, a: 69, b: 70, c: 72, D: 74, E: 75, F: 78 }, baca = (teks, bar0) => { const out = []; teks.trim().split(/\s*\|\s*/).forEach((b, i) => [...b.replace(/ /g, '')].forEach((h, k) => { const t = (bar0 + i) * BAR + k * KETUK / 2; if (h === '-') out.at(-1).l += KETUK / 2; else if (h !== '.') out.push({ t, l: KETUK / 2, m: NADA[h] }); })); return out; };
const A = 'd.fg a-ab | agfg fed- | g-ab c-ba | baga g--. | c-cD E-Dc | b-ag abag | f-ga gfef | e-d- d--.', B = 'D--c babc | D--- .abc | c-DE D-cb | b--a g--- | gab- abc- | bcD- E-Dc | b-ag a-gf | fgfe d--.', C1 = 'ddef gfed | .... .... | ggab cbag | .... .... | ccDE Dcba | .... .... | g-fe fgab | agfe d--.', C2 = '.... .... | a-ba gfga | .... .... | D-cb abcD | .... .... | b-cD cbag | g-fe fgab | agfe d--.';
const AK = { D: [38, [62, 66, 69]], G: [43, [62, 67, 70]], C: [36, [60, 63, 67]] }, AKOR = [...'DDGGCGDD', ...'DDCGGCGD', ...'DDGGCGDD'];
const goyang = () => der() * .005;
for (const q of baca(A, 0)) { const kuat = .72 + .14 * acak() + (q.t % BAR < .01 ? .1 : 0); if (q.l > KETUK * .9) { gambus(q.t + goyang(), q.m, .3, kuat); const n = Math.round(q.l / (KETUK / 4)); for (let i = 2; i < n; i++) gambus(q.t + i * KETUK / 4 + goyang(), q.m, .14, kuat * (.42 + .03 * i)); } else { if (acak() < .3) gambus(q.t - .045, q.m + (q.m === 66 || q.m === 62 ? 1 : 2), .05, kuat * .38); gambus(q.t + goyang(), q.m, q.l, kuat); } gambus(q.t + goyang(), q.m - 12, q.l, kuat * .42, .1); }
for (const q of baca(C1, 16)) { gambus(q.t + goyang(), q.m, q.l, .78 + .12 * acak()); gambus(q.t + goyang(), q.m - 12, q.l, .4, .1); }
const napas = l => { let g = []; const s = []; for (const q of l) { if (g.length && q.t - g.at(-1).t - g.at(-1).l > .05) { s.push(g); g = []; } g.push(q); } s.push(g); return s; }; for (const g of [...napas(baca(B, 8)), ...napas(baca(C2, 16))]) suling(g, .5);
/* suling menyahut tipis di ujung bagian pertama */
for (const g of napas(baca('.... D-cb | a--- --..', 3))) suling(g, .26);
AKOR.forEach((k, b) => { const t = b * BAR, [r, ak] = AK[k], isi = b % 8 === 7; alas(t, ak, BAR, .026); for (const [e, v] of [[0, .62], [3, .4], [4, .5], [6, .34]]) bas(t + e * KETUK / 2, e === 6 ? r + 7 : r, v);
  if (b >= 8 && b < 16) [0, 1, 2, 1, 2, 1, 2, 1].forEach((n, i) => gambus(t + i * KETUK / 2 + goyang(), ak[n] - (n ? 0 : 12), .3, (i ? .26 : .38) + .06 * acak(), -.35));
  /* rebana pola maksum, tamborin, kentongan patrol, bedug */
  for (const [e, v] of [[0, .85], [4, .75]]) dum(t + e * KETUK / 2 + goyang(), v); for (const [e, v] of [[1, .55], [3, .62], [6, .7]]) tak(t + e * KETUK / 2 + goyang(), v); for (let i = 0; i < 16; i++) { if (i % 2 || acak() < .25) tak(t + i * KETUK / 4 + goyang(), .1 + .1 * acak(), -.35); if (i % 4 === 2) kerincing(t + i * KETUK / 4, .55); else if (i % 2 === 0) kerincing(t + i * KETUK / 4, .2); }
  if (b >= 4) [0, 0, 1, 2, 0, 1, 0, 2, 0, 0, 1, 2, 1, 1, 0, 2].forEach((p, i) => { if (p) kentong(t + i * KETUK / 4 + goyang(), p === 1 ? 640 : 478, .3 + .08 * acak(), p === 1 ? -.55 : .55); });
  if (b % 2 === 0) bedug(t, .72); if (b >= 16) { tepuk(t + KETUK, .5); tepuk(t + 3 * KETUK, .5); } if (isi) for (const [i, v] of [[8, .5], [10, .55], [12, .62], [13, .5], [14, .7], [15, .6]]) { bedug(t + i * KETUK / 4, v * .62); dum(t + i * KETUK / 4, v * .5); } });

/* gema halaman musala: delapan jeda saling silang, diputar dua kali supaya ekornya menyambung */
{ const P = [1557, 1617, 1491, 1422, 1277, 1356, 1188, 1116].map(v => floor(v * 1.55)), D = P.map(p => new Float32Array(p)), I = P.map(() => 0), Z = P.map(() => 0); for (let k = 0; k < 2; k++) for (let i = 0; i < N; i++) { let jml = 0; const y = P.map((p, j) => { const v = D[j][I[j]]; Z[j] += (v - Z[j]) * .42; jml += Z[j]; return Z[j]; }); for (let j = 0; j < 8; j++) { D[j][I[j]] = gaung[j % 2][i] * .5 + (y[j] - jml * .25) * .84; I[j] = (I[j] + 1) % P[j]; } if (k) { kering[0][i] += (y[0] + y[2] - y[4] + y[6]) * .34; kering[1][i] += (y[1] + y[3] - y[5] + y[7]) * .34; } } }
/* rapikan: buang dengung rendah, padatkan sedikit */
for (const c of kering) { let a = 0; for (let k = 0; k < 2; k++) for (let i = 0; i < N; i++) { a += (c[i] - a) * .0052; if (k) c[i] -= a; } } let puncak = 0; for (const c of kering) for (let i = 0; i < N; i++) { c[i] = tanh(c[i] * .62); puncak = max(puncak, abs(c[i])); }
const EKOR = Math.round(.25 * SR), M = N + 2 * EKOR, W = Buffer.alloc(44 + M * 4); W.write('RIFF', 0); W.writeUInt32LE(36 + M * 4, 4); W.write('WAVEfmt ', 8); W.writeUInt32LE(16, 16); W.writeUInt16LE(1, 20); W.writeUInt16LE(2, 22); W.writeUInt32LE(SR, 24); W.writeUInt32LE(SR * 4, 28); W.writeUInt16LE(4, 32); W.writeUInt16LE(16, 34); W.write('data', 36); W.writeUInt32LE(M * 4, 40); for (let i = 0; i < M; i++) for (const c of [0, 1]) W.writeInt16LE(Math.round(kering[c][((i - EKOR) % N + N) % N] / puncak * .89 * 32767), 44 + i * 4 + c * 2);
const folder = fileURLToPath(new URL('../assets/audio/sarung/', import.meta.url)), wav = join(tmpdir(), 'sarung-lagu.wav'); mkdirSync(folder, { recursive: true }); writeFileSync(wav, W); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', wav, '-c:a', 'libmp3lame', '-b:a', '96k', '-map_metadata', '-1', folder + 'ramadan.mp3']); if (!process.env.WAV) unlinkSync(wav); console.log('panjang putaran', (N / SR).toFixed(4), 'detik');
