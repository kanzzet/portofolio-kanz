/* Gerak badan Kebun Diary: ayunan alat (ancang-ancang, hantam, balik), cara nenteng alat, dan arah joran.
   Dipanggil setelah Orang.maju(), jadi pose dasarnya tetap dari mancing-orang.js. Tanpa Three.js. */
const { sin, min, max, PI } = Math, lerp = (a, b, k) => a + (b - a) * k, halus = k => k * k * (3 - 2 * k), keluar = k => 1 - (1 - k) ** 3;
/* [diam, angkat, hantam] buat tiap sendi. a lengan, t sudut alat, b badan condong, p pinggang muter, y badan turun, k kepala, z lengan melebar */
const GAYA = {
  cangkul: { a: [-.6, -2.1, -.86], t: [-1.2, -.18, .1], b: [0, -.24, .5], p: [0, .12, -.06], y: [0, .05, -.1], k: [0, -.12, .1], kk: [0, -.3, -.42], dua: 1 },
  tebas: { a: [-.6, -1.75, -1.2], t: [-1.1, -.9, -.25], b: [0, -.08, .2], p: [0, 1.15, -.65], y: [0, .02, -.07], k: [0, 0, .05], kk: [0, -.25, -.3], z: .1, dua: 1 },
  sapu: { a: [-.5, -1.15, -.85], t: [-.7, -.2, .15], b: [.1, .22, .42], p: [0, 1.05, -1], y: [0, -.08, -.14], k: [0, .05, .1], kk: [0, -.35, -.4], z: .35 },
  siram: { a: [-.4, -1.35, -1.2], t: [.3, 1.25, .55], b: [0, .06, .24], p: [0, .35, -.35], y: [0, 0, -.05], k: [0, .1, .2], kk: [0, -.1, -.15], tahan: 1 },
  tabur: { a: [-.3, -1.5, -.75], t: [0, 0, 0], b: [0, .18, .5], p: [0, .45, -.35], y: [0, -.04, -.14], k: [0, .1, .1], kk: [0, -.3, -.4], z: .1 },
  cabut: { a: [-.3, -.95, -2.5], t: [0, 0, 0], b: [.1, .62, -.12], p: [0, 0, 0], y: [0, -.17, .1], k: [0, .1, -.15], kk: [0, -.45, 0], dua: 1, balik: 1 }
};
export const PUKUL = .52; /* bagian gerakan waktu alatnya kena */
export const punyaGaya = g => !!GAYA[g];
const jalur = ([d, u, h], k) => k < .4 ? lerp(d, u, keluar(k / .4)) : k < PUKUL ? lerp(u, h, ((k - .4) / (PUKUL - .4)) ** 2) : k < .7 ? h + (u - h) * .07 * sin((k - PUKUL) / (.7 - PUKUL) * PI) : lerp(h, d, halus((k - .7) / .3));
export function ayunkan(o, gaya, k, alat) {
  const g = GAYA[gaya], a = jalur(g.a, k), z = g.z || 0; o.ka.rotation.set(a, 0, g.dua ? -.22 : z); if (g.dua) o.ki.rotation.set(a * .97 + .05, 0, .34); else o.ki.rotation.set(-.35, 0, -.35);
  o.badan.rotation.x = jalur(g.b, k); o.badan.rotation.y = jalur(g.p, k); o.badan.position.y = jalur(g.y, k); o.kepala.rotation.x = jalur(g.k, k); const q = jalur(g.kk, k); o.kki.rotation.x = q; o.kka.rotation.x = -q * .8; const l = o.al?.[alat]; if (l) l.rotation.x = jalur(g.t, k);
}
/* alat yang lagi dipegang ditenteng miring ke depan, jadi nggak nembus tanah atau badan */
const TENTENG = { cangkul: [-.45, -1.5, .3], kapak: [-.45, -1.45, .28], palu: [-.45, -1.45, .28], arit: [-.4, -.95, .25], gembor: [-.28, .28, .28] };
export function tenteng(o, alat, laju, dt) {
  o.badan.rotation.y = lerp(o.badan.rotation.y, 0, min(1, dt * 12)); const c = TENTENG[alat]; if (!c) return; const j = min(1, laju / 2.6), s = sin(o.fase) * j * .16; o.ka.rotation.x = lerp(o.ka.rotation.x, c[0] - s, min(1, dt * 14)); o.ka.rotation.z = lerp(o.ka.rotation.z, c[2], min(1, dt * 14)); const l = o.al?.[alat]; if (l) l.rotation.x = c[1] + s;
}
/* sudut joran dihitung terhadap dunia: selalu condong ke depan, nggak ngelewatin kepala. samping -1..1 waktu narik ikan */
export function arahkanJoran(o, st, k, samping, dt) {
  const mau = { bawa: .5, isi: -.55 - k * .25, lempar: 1.2, pulang: .95, tunggu: 1.08, lawan: .95 - k * .4 }[st] ?? .9; if (st === 'bawa') { o.ka.rotation.x = -.5; o.ka.rotation.z = .3; } o.jp = lerp(o.jp ?? mau, mau, min(1, dt * (st === 'lempar' ? 22 : 9))); o.js = lerp(o.js || 0, samping, min(1, dt * 8));
  o.jr.rotation.x = o.jp - o.ka.rotation.x - o.badan.rotation.x; o.jr.rotation.z = -o.ka.rotation.z - .12 - o.js * .55; if (st === 'isi') o.jr.rotation.z -= .22; if (st === 'lawan') { o.badan.rotation.z = o.js * -.16; } else o.badan.rotation.z = lerp(o.badan.rotation.z, 0, min(1, dt * 9));
}
void max;
