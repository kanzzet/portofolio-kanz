/* Aturan main Kebun Diary: tas, petak, alat, masak, ternak, pesanan, dan ganti hari.
   S isi simpanan. S.hot sepuluh kotak bawah, S.tas isi tas, S.lemari simpanan di rumah. Kotak: null atau { i: kunci, n, v?: total nilai ikan, a?: awet 0..100 }
   Petak: { k: 0 kosong, 1 rumput liar, 2 batu, 3 tunggul; c dicangkul; b basah; p pupuk; t tanaman; u umur; m mati; h sudah dipukul } */
import { JODOH } from './kebun-jodoh.js?v=12';
import { TANAMAN, PER_ID, BARANG, ALAT, BANGUN, HEWAN, LIAR, MUSIM, PANJANG, KOLOM, BARIS, TAS, TAS_HARGA, HOT, GUA, BUAH, GOLONGAN, RESEP, KUNO, bagus, dasar, harga, tumpuk, barang } from './kebun-data.js?v=12';
import { IKAN } from './kebun-ikan.js?v=12';
import { alamBaru, tumbuh } from './kebun-pancing.js?v=12';
import { HUTAN, BURUAN } from './kebun-peta.js?v=12';
import { BARANGKU, CAT, rumahDari } from './kebun-perabot.js?v=12';
const { min, max, random, floor, round } = Math; export const acak = d => d[floor(random() * d.length)];
/* tenaga per aksi: dikurangi dari kenyang, separuhnya lagi dari minum */
export const BIAYA = { babat: .35, pecah: .6, tebang: .6, cangkul: .55, siram: .25, tanam: .1, pupuk: .1, panen: .1 };

export function petakBaru() { const o = []; for (let i = 0; i < KOLOM * BARIS; i++) { const x = i % KOLOM, y = floor(i / KOLOM), r = random(), lapang = x > 4 && x < 11 && y < 4; o.push({ k: lapang ? (r < .2 ? 1 : 0) : r < .42 ? 1 : r < .56 ? 2 : r < .68 ? 3 : 0 }); } return o; }
export function baru() {
  const S = { v: 1, mulai: 0, nama: '', badan: 'cowok', uang: 15000, hari: 1, jam: 6.5, hujan: 0, besok: 0, nyawa: 100, kenyang: 85, minum: 85, petak: petakBaru(), hot: Array(HOT).fill(null), pilih: 0, tas: Array(TAS[0]).fill(null), lvTas: 0, lemari: [], peti: [], air: 20, alat: { cangkul: 0, gembor: 0, arit: 0, kapak: 0, palu: 0, joran: 0 }, umpan: 0, bangun: {}, dibangun: '', ayam: [], sapi: [], liar: [], buru: {}, jebak: [], gali: [], kenal: {}, hati: {}, sapa: {}, kado: {}, cerita: {}, buku: {}, ikan: {}, kuno: {}, pop: alamBaru(), misi: 0, c: {}, pesanan: [], lomba: 0, piala: 0, cinta: {}, pacar: '', mesra: 0, kencan: 0, kenangan: {}, akad: 0, nikah: null, baca: 0, rumah: null, festa: { main: {}, juara: {}, bareng: 0 }, x: -29.4, z: -4.6 };
  S.hot = ['cangkul', 'gembor', 'arit', 'kapak', 'palu'].map(i => ({ i, n: 1 })).concat([{ i: 'bibit:kangkung', n: 8 }, { i: 'air', n: 1 }]); while (S.hot.length < HOT) S.hot.push(null); S.liar = liarBaru(S); S.gali = galiBaru(); S.buru = buruBaru(); return S;
}
export const musim = S => floor((S.hari - 1) / PANJANG) % MUSIM.length, tanggal = S => (S.hari - 1) % PANJANG + 1, tahun = S => floor((S.hari - 1) / (PANJANG * MUSIM.length)) + 1;
export const cocok = (t, m) => t.musim.includes(m), maksNyawa = S => S.bangun.rumah ? 130 : 100;
export const hitung = (S, k, n = 1) => { S.c[k] = (S.c[k] || 0) + n; }, jumlahBuku = S => Object.keys(S.buku).length;

/* ---------- tas ---------- */
export const semua = S => [...S.hot, ...S.tas];
export const punya = (S, k) => { let n = 0; for (const o of S.hot) if (o?.i === k) n += o.n; for (const o of S.tas) if (o?.i === k) n += o.n; return n; };
export const punyaApa = (S, id) => { const f = GOLONGAN[id] || (k => dasar(k) === id); let n = 0; for (const o of semua(S)) if (o && f(o.i)) n += o.n; return n; };
/* berapa yang masih muat */
export function muat(S, k) { const t = tumpuk(k); let n = 0; for (const o of semua(S)) n += !o ? t : o.i === k ? max(0, t - o.n) : 0; return n; }
/* masukkan barang. balik jumlah yang tidak muat */
export function tambah(S, k, n = 1, v = 0) {
  const t = tumpuk(k), satu = v / n; for (const d of [S.hot, S.tas]) for (const o of d) if (o && o.i === k && o.n < t && n > 0) { const a = min(n, t - o.n); o.n += a; n -= a; if (v) o.v = (o.v || 0) + satu * a; }
  const isiKosong = (d, dari) => { for (let q = dari; q < d.length && n > 0; q++) if (!d[q]) { const a = min(n, t); d[q] = { i: k, n: a, ...(v ? { v: satu * a } : {}), ...(barang(k).awet ? { a: 100 } : {}) }; n -= a; } };
  if (barang(k).jenis === 'alat' || k.startsWith('bibit:')) isiKosong(S.hot, 0); isiKosong(S.tas, 0); isiKosong(S.hot, 0); return n;
}
/* buat hadiah: yang tidak muat masuk lemari di rumah */
export function beri(S, k, n = 1, v = 0) { const s = tambah(S, k, n, v); if (s) keLemari(S.lemari, k, s, v / n * s); return s; }
export function keLemari(d, k, n, v = 0) { const o = d.find(o => o.i === k && tumpuk(k) > 1); if (o) { o.n += n; if (v) o.v = (o.v || 0) + v; } else d.push({ i: k, n, ...(v ? { v } : {}), ...(barang(k).awet ? { a: 100 } : {}) }); }
const kurangiKotak = (d, q, n) => { const o = d[q], a = min(n, o.n); if (o.v) o.v -= o.v / o.n * a; o.n -= a; if (o.n <= 0) d[q] = null; return a; };
export function ambil(S, k, n = 1) { for (const d of [S.tas, S.hot]) for (let q = d.length - 1; q >= 0 && n > 0; q--) if (d[q]?.i === k) n -= kurangiKotak(d, q, n); return n <= 0; }
/* ambil dari golongan ('ikan', 'sayuran') atau barang biasa maupun yang bagus. yang murah duluan. balik kunci yang terakhir dipakai */
export function ambilApa(S, id, n = 1) { const f = GOLONGAN[id] || (k => dasar(k) === id); let pakai = ''; while (n-- > 0) { const c = semua(S).filter(o => o && f(o.i)).sort((a, b) => harga(a.i) - harga(b.i))[0]; if (!c) break; pakai = c.i; ambil(S, c.i, 1); } return pakai; }
export const kotakDi = (S, a) => a[0] === 'hot' ? S.hot : a[0] === 'tas' ? S.tas : S.lemari;
/* pindah dari satu kotak ke kotak lain, tukar kalau isinya beda */
export function pindah(S, a, b) {
  const da = kotakDi(S, a), db = kotakDi(S, b), x = da[a[1]], y = db[b[1]]; if (!x || da === db && a[1] === b[1]) return; const t = tumpuk(x.i);
  if (y && y.i === x.i && y.n < t) { const n = min(x.n, t - y.n), v = x.v ? x.v / x.n * n : 0; y.n += n; if (v) y.v = (y.v || 0) + v; kurangiKotak(da, a[1], n); } else { db[b[1]] = x; da[a[1]] = y || null; }
}
export function buang(S, a) { kotakDi(S, a)[a[1]] = null; }
/* semua isi kotak ke lemari, atau sebaliknya */
export function simpanLemari(S, a) { const d = kotakDi(S, a), o = d[a[1]]; if (!o) return; if (o.a !== undefined) S.lemari.push(o); else keLemari(S.lemari, o.i, o.n, o.v); d[a[1]] = null; }
export function ambilLemari(S, q) { const o = S.lemari[q]; if (!o) return false; if (o.a !== undefined) { for (const d of [S.tas, S.hot]) { const e = d.findIndex(x => !x); if (e >= 0) { d[e] = o; S.lemari.splice(q, 1); return true; } } return false; } const s = tambah(S, o.i, o.n, o.v || 0); if (s === o.n) return false; if (s) { if (o.v) o.v = o.v / o.n * s; o.n = s; } else S.lemari.splice(q, 1); return true; }
export const pegang = S => S.hot[S.pilih], lvAlat = (S, k) => S.alat[k] || 0;
export const makanan = k => barang(k).makan;
export function makan(S, k) { const m = makanan(k); if (!m || !ambil(S, k, 1)) return false; S.kenyang = min(100, S.kenyang + m[0]); S.minum = min(100, S.minum + m[1]); S.nyawa = min(maksNyawa(S), S.nyawa + m[2]); hitung(S, 'makan'); return true; }

/* ---------- petak ---------- */
export const siap = s => !!s.t && !s.m && s.u >= PER_ID[s.t].hari;
const ALATNYA = { babat: 'arit', panen: 'arit', cangkul: 'cangkul', siram: 'gembor', pecah: 'palu', tebang: 'kapak' };
export const alatBuat = a => ALATNYA[a] || '';
/* apa yang terjadi kalau barang k dipakai di petak s. '' kalau tidak ada. sendiri: petaknya jelas butuh apa, alatnya dipilihkan */
export function aksi(S, s, k = '') {
  if (!s) return ''; if (siap(s)) return 'panen'; const j = k.startsWith('bibit:');
  if (k === 'cangkul' && !s.k && !s.c && !s.t) return 'cangkul'; if (j && s.c && !s.t && !s.k) return 'tanam'; if (k === 'pupuk' && s.c && !s.p && !s.m) return 'pupuk'; if (k === 'gembor' && s.c && !s.b && !s.k) return 'siram';
  if (s.k) return ['', 'babat', 'pecah', 'tebang'][s.k]; if (s.m) return 'babat'; if (s.t && !s.b) return 'siram'; return '';
}
/* petak yang kena sekali ayun */
export function kena(lv, i, dx, dy) {
  const x = i % KOLOM, y = floor(i / KOLOM), o = [], tp = (a, b) => { if (a >= 0 && b >= 0 && a < KOLOM && b < BARIS) o.push(b * KOLOM + a); };
  if (!lv) return [i]; if (lv === 1) { for (let n = 0; n < 3; n++) tp(x + dx * n, y + dy * n); return o; }
  const cx = x + dx, cy = y + dy; tp(x, y); for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (cx + a !== x || cy + b !== y) tp(cx + a, cy + b); return o;
}
export function lelah(S, n) { S.kenyang = max(0, S.kenyang - n * .45); S.minum = max(0, S.minum - n * .35); }
/* jalankan satu aksi. hasil { ok, kena: [petak], dapat: { barang: jumlah }, hancur, sebab } */
export function kerjakan(S, a, i, dx = 0, dy = 0) {
  const h = { ok: false, kena: [], dapat: {}, hancur: false, sebab: '' }, dapat = (k, n) => { h.dapat[k] = (h.dapat[k] || 0) + n - tambah(S, k, n); }, alat = alatBuat(a), adaAlat = !alat || punya(S, alat) > 0;
  if (a === 'siram' && S.air <= 0) { h.sebab = 'air'; return h; } if (!adaAlat && a !== 'panen') { h.sebab = 'alat'; return h; }
  const lv = adaAlat ? lvAlat(S, alat) : 0, daerah = ['pecah', 'tebang', 'tanam', 'pupuk'].includes(a) ? [i] : kena(lv, i, dx, dy), k0 = pegang(S)?.i || '';
  for (const j of daerah) {
    const s = S.petak[j]; if (a === 'siram') { if (!s.c || s.b || s.k || S.air <= 0) continue; s.b = 1; S.air--; hitung(S, 'siram'); }
    else if (a === 'cangkul') { if (s.k || s.c || s.t) continue; s.c = 1; s.b = S.hujan; hitung(S, 'cangkul'); }
    else if (a === 'babat') { if (s.k === 1) { s.k = 0; dapat('rumput', 1); } else if (s.m) { s.m = 0; s.t = ''; s.u = 0; s.p = 0; } else continue; hitung(S, 'babat'); }
    else if (a === 'panen') { if (!siap(s)) continue; const t = PER_ID[s.t], k = t.id + (s.p ? '+' : ''); if (!muat(S, k)) { h.sebab = 'penuh'; break; } dapat(k, 1); S.buku[t.id] = (S.buku[t.id] || 0) + 1; hitung(S, 'panen'); if (t.ulang) s.u = t.hari - t.ulang; else Object.assign(s, { t: '', u: 0, p: 0 }); }
    else if (a === 'tanam') { if (!s.c || s.t || !k0.startsWith('bibit:')) continue; s.t = k0.slice(6); s.u = 0; ambilPegang(S); hitung(S, 'tanam'); }
    else if (a === 'pupuk') { if (!s.c || s.p) continue; s.p = 1; ambilPegang(S); hitung(S, 'pupuk'); }
    else { s.h = (s.h || 0) + 1; if (s.h >= 3 - lv) { const b = a === 'pecah'; dapat(b ? 'batu' : 'kayu', 2 + (random() < .4)); if (b) for (const [k, n] of bijih(.16)) dapat(k, n); Object.assign(s, { k: 0, h: 0 }); h.hancur = true; hitung(S, a); } }
    h.kena.push(j);
  }
  h.ok = h.kena.length > 0; if (h.ok) lelah(S, BIAYA[a]); return h;
}
const bijih = p => { const r = random(); return r < p * .3 ? [['bijihemas', 1]] : r < p * 1.3 ? [['bijihtembaga', 1]] : []; };
/* pakai satu dari yang dipegang */
export function ambilPegang(S) { const o = S.hot[S.pilih]; if (!o) return; const k = o.i; kurangiKotak(S.hot, S.pilih, 1); if (!S.hot[S.pilih]) { const q = S.tas.findIndex(x => x?.i === k); if (q >= 0) { S.hot[S.pilih] = S.tas[q]; S.tas[q] = null; } } }

/* ---------- hutan dan candi ---------- */
/* { s: nomor tempat, j: 'kayu' | 'batu' | barang, h: sudah dipukul } */
export function liarBaru(S) { const t = HUTAN.map((_, i) => i).sort(() => random() - .5), o = []; for (let i = 0; i < min(27, t.length); i++) o.push({ s: t[i], j: i < 6 ? 'kayu' : i < 16 ? 'batu' : acak(LIAR[musim(S)]), h: 0 }); return o; }
export function ambilLiar(S, o) {
  const b = o.j === 'kayu' || o.j === 'batu', alat = o.j === 'kayu' ? 'kapak' : 'palu', dapat = {}, isi = (k, n) => { dapat[k] = (dapat[k] || 0) + n - tambah(S, k, n); };
  if (!b) { if (!muat(S, o.j)) return { sebab: 'penuh' }; isi(o.j, 1); S.liar.splice(S.liar.indexOf(o), 1); hitung(S, 'liar'); return { hancur: true, dapat }; }
  if (!punya(S, alat)) return { sebab: alat }; lelah(S, BIAYA.tebang); if (++o.h < 3 - lvAlat(S, alat)) return { hancur: false, dapat }; isi(o.j, 3 + floor(random() * 2)); if (o.j === 'batu') for (const [k, n] of bijih(.32)) isi(k, n); S.liar.splice(S.liar.indexOf(o), 1); hitung(S, o.j === 'kayu' ? 'tebang' : 'pecah'); return { hancur: true, dapat };
}
/* gua tambang. S.gua = { hari, pecah: { 'lantai:nomor': 1 }, tangga: { lantai: 1 } }, isinya balik lagi tiap pagi */
const benih = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
export function guaKini(S) { if (S.gua?.hari !== S.hari) S.gua = { hari: S.hari, pecah: {}, tangga: {} }; return S.gua; }
export function guaIsi(S, l) { const a = benih(S.hari * 977 + l * 131 + 7), [b, t, e] = GUA[l - 1], d = [...Array(b).fill('batu'), ...Array(t).fill('bijihtembaga'), ...Array(e).fill('bijihemas')]; a(); for (let i = d.length - 1; i > 0; i--) { const j = floor(a() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return d; }
/* balik { sebab } atau { hancur, dapat, tangga }. tangga ke bawah ketemu setelah beberapa batu pecah */
export function tambang(S, l, i, kena) { if (!punya(S, 'palu')) return { sebab: 'palu' }; const j = guaIsi(S, l)[i], g = guaKini(S), dapat = {}, isi = (k, n) => { const s = n - tambah(S, k, n); if (s) dapat[k] = (dapat[k] || 0) + s; }; if (!muat(S, j)) return { sebab: 'penuh' }; lelah(S, BIAYA.pecah); if (kena < 3 - lvAlat(S, 'palu')) return { hancur: false, dapat }; g.pecah[l + ':' + i] = 1; if (j === 'batu') isi('batu', 2 + floor(random() * 2)); else { isi(j, 1 + (random() < .35)); isi('batu', 1); } hitung(S, 'pecah'); hitung(S, 'tambang'); const n = Object.keys(g.pecah).filter(k => k.startsWith(l + ':')).length; let tangga = false; if (l < GUA.length && !g.tangga[l] && (n >= 5 || n >= 2 && random() < .4)) g.tangga[l] = tangga = true; return { hancur: true, dapat, tangga }; }
/* pohon: S.pohon[nomor] = hari berbuah lagi */
export const berbuah = (S, i) => (S.pohon?.[i] || 0) <= S.hari;
export function petikPohon(S, i, j) { const [k, n, h] = BUAH[j]; if (!muat(S, k)) return { sebab: 'penuh' }; if (j === 'pohon') lelah(S, BIAYA.tebang); const s = n - tambah(S, k, n); (S.pohon ||= {})[i] = S.hari + h; hitung(S, j === 'pohon' ? 'tebang' : 'buah'); return { dapat: { [k]: s } }; }
/* guci di dalam candi, diisi lagi tiap tiga hari */
export function kunoAcak() { let a = random() * KUNO.reduce((s, x) => s + x[1], 0); for (const [i, b] of KUNO) if ((a -= b) <= 0) return i; return KUNO[0][0]; }
export function guciCandi(S) { const p = floor((S.hari - 1) / 3); if (S.guci?.p !== p) S.guci = { p, buka: {} }; return S.guci; }
export function bukaGuci(S, i) { const g = guciCandi(S); if (g.buka[i]) return null; g.buka[i] = 1; hitung(S, 'gali'); const r = random(), k = r < .4 ? 'koin' : r < .62 ? 'bijihtembaga' : r < .72 ? 'bijihemas' : r < .82 ? 'madu' : kunoAcak(); beri(S, k, 1); return { k, n: 1 }; }
export { GUA };
export const galiBaru = () => [0, 1, 2, 3, 4, 5].sort(() => random() - .5).slice(0, 3);
export function gali(S, q) { if (!punya(S, 'cangkul')) return { sebab: 'cangkul' }; S.gali = S.gali.filter(x => x !== q); lelah(S, 2); hitung(S, 'gali'); const r = random(); let k = r < .22 ? 'batu' : r < .32 ? 'bijihemas' : r < .42 ? 'bijihtembaga' : ''; k ||= kunoAcak(); const n = k === 'batu' ? 3 : 1; beri(S, k, n); return { k, n }; }
export const buruBaru = () => Object.fromEntries(BURUAN.map(([j], i) => [i, j === 'kelinci' || j === 'ayamhutan' ? 3 : 2]));

/* ---------- belanja ---------- */
export const mampu = (S, uang, bahan = {}) => S.uang >= uang && Object.entries(bahan).every(([k, n]) => punya(S, k) + lemariPunya(S, k) >= n);
export const lemariPunya = (S, k) => S.lemari.reduce((a, o) => a + (o.i === k ? o.n : 0), 0);
/* bahan boleh diambil dari tas dulu, sisanya dari lemari */
export function bayar(S, uang, bahan = {}) { if (!mampu(S, uang, bahan)) return false; S.uang -= uang; for (const [k, n] of Object.entries(bahan)) { let sisa = n - min(n, punya(S, k)); ambil(S, k, n - sisa); for (let q = S.lemari.length - 1; q >= 0 && sisa > 0; q--) if (S.lemari[q].i === k) { const a = min(sisa, S.lemari[q].n); S.lemari[q].n -= a; sisa -= a; if (!S.lemari[q].n) S.lemari.splice(q, 1); } } return true; }
/* balik '' kalau berhasil, atau sebabnya */
export function beli(S, k, n, uang) { if (S.uang < uang) return 'uang'; if (muat(S, k) < n) return 'penuh'; S.uang -= uang; tambah(S, k, n); hitung(S, 'beli'); hitung(S, 'beli:' + k, n); return ''; }
export const nilai = o => round((o.v || harga(o.i) * o.n) / 100) * 100;
export function jualKotak(S, a, kali = 1) { const d = kotakDi(S, a), o = d[a[1]], u = round(nilai(o) * kali / 100) * 100; S.uang += u; d[a[1]] = null; hitung(S, 'jual', u); return u; }
export function naikAlat(S, id) { const h = ALAT[id].naik[S.alat[id] + 1]; if (!h || !punya(S, id) || !bayar(S, ...h)) return false; S.alat[id]++; if (id === 'gembor') S.air = ALAT.gembor.muat[S.alat.gembor]; hitung(S, 'naik'); return true; }
export function naikTas(S) { const h = TAS_HARGA[S.lvTas + 1]; if (!h || !bayar(S, ...h)) return false; S.lvTas++; while (S.tas.length < TAS[S.lvTas]) S.tas.push(null); hitung(S, 'tas'); return true; }
export const ongkosServis = o => max(1000, round((100 - o.a) * (o.i === 'busur' ? 300 : 120) / 500) * 500);
/* bangunan jadi besok paginya */
export function pesanBangun(S, id) { if (S.bangun[id] || S.dibangun || !bayar(S, ...BANGUN[id].harga)) return false; S.dibangun = id; return true; }
export function beliHewan(S, id) { const h = HEWAN[id]; if (!S.bangun[id] || S[id].length >= h.maks || !bayar(S, h.harga)) return false; S[id].push({ n: h.panggil[S[id].length], sayang: 0, makan: 0, elus: 0, hasil: 0 }); return true; }
/* peti jualan di depan rumah */
export function taruhPeti(S, a) { const d = kotakDi(S, a), o = d[a[1]]; if (!o || !harga(o.i)) return; keLemari(S.peti, o.i, o.n, o.v); d[a[1]] = null; }
export function balikPeti(S, q) { const o = S.peti[q], s = tambah(S, o.i, o.n, o.v || 0); if (s) o.n = s; else S.peti.splice(q, 1); return s === 0; }
export const isiPeti = S => S.peti.reduce((a, o) => a + nilai(o), 0);

/* ---------- masak ---------- */
export const bisaMasak = (S, r) => r.bahan.every(([b, n]) => punyaApa(S, b) >= n) && punya(S, 'kayu') + lemariPunya(S, 'kayu') > 0;
export function mulaiMasak(S, r, ikan = '') { if (!bisaMasak(S, r)) return ''; bayar(S, 0, { kayu: 1 }); let k = r.id; for (const [b, n] of r.bahan) { const p = b === 'ikan' && ikan && punya(S, ikan) ? (ambil(S, ikan, 1), ikan) : ambilApa(S, b, n); if (r.id === 'bakar') k = 'bakar:' + p.slice(5); } return k; }
export function selesaiMasak(S, k, gosong) { beri(S, gosong ? 'gosong' : k, 1); if (!gosong) { hitung(S, 'masak'); if (k.startsWith('bakar:')) hitung(S, 'bakar'); } }

/* ---------- ternak ---------- */
export function kasihMakan(S, id) { let n = 0; for (const h of S[id]) { if (h.makan) continue; const k = punya(S, 'rumput') ? 'rumput' : punya(S, 'pakan') ? 'pakan' : ''; if (!k) break; ambil(S, k, 1); h.makan = 1; n++; } if (n) hitung(S, 'pakanin', n); return n; }
export function ambilHasil(S, id) { const o = {}; for (const h of S[id]) if (h.hasil) { const k = HEWAN[id].hasil + (h.hasil > 1 ? '+' : ''); if (!muat(S, k)) break; tambah(S, k); o[k] = (o[k] || 0) + 1; h.hasil = 0; hitung(S, HEWAN[id].hasil); } return o; }
export function elus(S, h) { if (h.elus) return false; h.elus = 1; h.sayang = min(100, h.sayang + (punya(S, 'sikat') ? 14 : 8)); return true; }

/* ---------- warga ---------- */
export const hati = (S, id) => min(5, floor((S.hati[id] || 0) / 100));
export function sayangi(S, id, n) { S.hati[id] = max(0, min(500, (S.hati[id] || 0) + n)); if (S.pacar === id) S.mesra = max(0, min(MESRA, S.mesra + n)); }
export const bisaKado = k => !['alat', 'bibit', 'umpan', 'cinta'].includes(barang(k).jenis) && k !== 'gosong';
export function kasihKado(S, w, k, ultah) { if (S.kado[w.id] === S.hari || !ambil(S, k, 1)) return ''; S.kado[w.id] = S.hari; hitung(S, 'kado'); const d = dasar(k).replace(/^ikan:|^bakar:/, ''), r = w.suka.includes(d) || w.suka.includes('ikan') && /^(ikan|bakar):/.test(k) ? 'suka' : harga(k) >= 3000 || barang(k).jenis === 'makan' ? 'biasa' : 'aneh'; sayangi(S, w.id, ({ suka: 80, biasa: 40, aneh: 15 }[r] + (bagus(k) ? 15 : 0)) * (ultah ? 3 : 1)); return r; }
/* pesanan di papan: yang bisa didapat musim ini */
export function pesananBaru(S, siapa) {
  const sisa = PANJANG - tanggal(S), m = musim(S), d = TANAMAN.filter(t => cocok(t, m) && (S.buku[t.id] || t.hari < sisa && t.bibit <= 3000)).map(t => t.id); if (S.ayam.length) d.push('telur'); if (S.sapi.length) d.push('susu'); d.push(acak(LIAR[m])); for (const i of IKAN) if (S.ikan[i.id] && !i.legenda && i.kelas < 5) d.push('ikan:' + i.id);
  const bolehId = d.filter(i => !S.pesanan.some(p => p.id === i)), id = acak(bolehId.length ? bolehId : d), h = harga(id), n = h > 40000 ? 1 + floor(random() * 2) : h > 16000 ? 2 + floor(random() * 2) : 3 + floor(random() * 4); return { siapa: acak(siapa.filter(w => !S.pesanan.some(p => p.siapa === w))), id, n, uang: round(h * n * 1.7 / 1000) * 1000 };
}
export function kirimPesanan(S, q) { const p = S.pesanan[q]; if (!p || punyaApa(S, p.id) < p.n) return 0; ambilApa(S, p.id, p.n); S.uang += p.uang; sayangi(S, p.siapa, 30); S.pesanan.splice(q, 1); hitung(S, 'pesanan'); return p.uang; }

/* ---------- pacaran dan nikah ---------- */
/* teman sampai 400, terus pacaran sampai 200: setengahnya. baru bisa nikah */
export const HATI_PACAR = 4, TEMAN = HATI_PACAR * 100, MESRA = TEMAN / 2;
export const siapNikah = (S, id) => S.pacar === id && S.mesra >= MESRA;
/* [nama fase, penuhnya, sekarang] */
export function faseHati(S, id) { const h = S.hati[id] || 0; if (S.pacar === id) return ['Pacaran', MESRA, S.mesra]; return !S.nikah && JODOH[S.badan]?.includes(id) ? ['Teman', TEMAN, min(TEMAN, h)] : ['', 500, h]; }
/* kencan sehari sekali. nilai: seberapa pas jawabannya, 0..2 */
export function jadian(S, id) { S.pacar = id; S.mesra = 0; S.kenangan = {}; }
export function kencanBeres(S, jenis, nilai) { const n = 25 + nilai * 10; sayangi(S, S.pacar, n); S.kenangan[jenis] = (S.kenangan[jenis] || 0) + 1; hitung(S, 'kencan'); return n; }
/* tanggal akad: dua hari lagi, geser kalau bentrok sama hari pasar, festival, atau lomba */
export function lamar(S, id) { if (!siapNikah(S, id) || S.nikah || S.akad || !S.bangun.rumah || !ambil(S, 'cincin', 1)) return false; let h = S.hari + 2; while ([PASAR, LOMBA, FESTA].includes((h - 1) % PANJANG + 1)) h++; S.akad = h; if (h === S.hari + 1) S.besok = 0; return true; }
export const putus = S => { const id = S.pacar; S.pacar = ''; S.mesra = 0; sayangi(S, id, -150); };
export function nikahi(S) { S.nikah = { id: S.pacar, hari: S.hari, tugas: 'semua', bekal: 0, jajan: S.hari }; S.pacar = ''; S.akad = 0; S.hati[S.nikah.id] = 500; hitung(S, 'nikah'); }
/* uang jajan pasangan, wajib tiap hari. jajan: hari terakhir dikasih. kalau kemarin kelewat dia ngambek: nggak nyiram, nggak masak, sampai dikasih lagi */
export const JAJAN = 50000, MAKAN_MALAM = 18, JAM_DETIK = 40, KERJA = [6.5, 17.5];
export const sudahJajan = S => !!S.nikah && S.nikah.jajan === S.hari, ngambek = S => !!S.nikah && S.nikah.jajan < S.hari - 1;
export function kasihJajan(S) { if (!S.nikah || sudahJajan(S) || S.uang < JAJAN) return false; S.uang -= JAJAN; S.nikah.jajan = S.hari; hitung(S, 'jajan'); return true; }
/* makan malam di meja: ada kalau jajannya hari ini udah dikasih, habis sekali makan */
export const adaMalam = S => sudahJajan(S) && S.jam >= MAKAN_MALAM && S.nikah.makan !== S.hari;
export function makanMalam(S) { if (!adaMalam(S)) return false; S.nikah.makan = S.hari; S.kenyang = min(100, S.kenyang + 70); S.minum = min(100, S.minum + 60); S.nyawa = min(maksNyawa(S), S.nyawa + 30); hitung(S, 'makan'); return true; }
/* pasangan nyiram satu-satu, pelan. lamanya detik per petak */
export const perluSiram = s => !!(s.c && s.t && !s.m && !s.b && !siap(s)), lamaSiram = S => S.nikah.tugas === 'siram' ? 2.6 : 4.4;
/* pemain tidur kecepetan: sisa jam kerjanya dihitung di sini */
function siramSisa(S) { let n = floor(max(0, KERJA[1] - max(S.jam, KERJA[0])) * .75 * JAM_DETIK / (lamaSiram(S) + .9)); for (const s of S.petak) if (n > 0 && perluSiram(s)) { s.b = 1; n--; } }
/* tiap pagi pasangan bantu sebelum pemain bangun. hasilnya ditaruh di peti rumah */
function bantuPasangan(S) {
  const j = S.nikah.tugas, b = { panen: 0, ternak: 0, siapK: '' }, jatah = { semua: 8, panen: 999 }[j] || 0, simpan = k => { if (S.lemari.length >= 40 && !S.lemari.some(o => o.i === k)) return false; keLemari(S.lemari, k, 1); return true; };
  for (const s of S.petak) if (b.panen < jatah && siap(s)) { const t = PER_ID[s.t]; if (!simpan(t.id + (s.p ? '+' : ''))) break; b.siapK ||= t.id; b.panen++; S.buku[t.id] = (S.buku[t.id] || 0) + 1; hitung(S, 'panen'); if (t.ulang) s.u = t.hari - t.ulang; else Object.assign(s, { t: '', u: 0, p: 0 }); }
  if (j === 'semua' || j === 'ternak') for (const id of ['ayam', 'sapi']) for (const h of S[id]) { h.makan = 1; b.ternak++; if (j === 'ternak') { elus(S, h); if (h.hasil && simpan(HEWAN[id].hasil + (h.hasil > 1 ? '+' : ''))) { h.hasil = 0; hitung(S, HEWAN[id].hasil); } } }
  return b;
}
/* baca buku di perpustakaan, sehari sekali: tau satu kesukaan warga yang udah kenal */
export function bacaBuku(S, orang) { if (S.baca === S.hari) return null; const d = orang.flatMap(w => S.kenal[w.id] ? w.suka.filter(k => !(S.tau[w.id] || []).includes(k)).map(k => [w, k]) : []); if (!d.length) return []; S.baca = S.hari; const q = acak(d); (S.tau[q[0].id] ||= []).push(q[1]); return q; }

/* ---------- ganti hari ---------- */
export const LOMBA = PANJANG, PASAR = 7, FESTA = 10; /* tanggal lomba panen, hari pasar, dan festival musim */
const cuaca = h => { const t = (h - 1) % PANJANG + 1; return t === LOMBA || t === PASAR || t === FESTA || h <= 2 ? 0 : random() < MUSIM[floor((h - 1) / PANJANG) % MUSIM.length].hujan ? 1 : 0; };
export const hariPasar = S => tanggal(S) === PASAR, hariLomba = S => tanggal(S) === LOMBA, hariFesta = S => tanggal(S) === FESTA ? musim(S) : -1;
/* simpanan lama bisa aja hujan di hari festival */
export function cerahkan(S) { if (hariFesta(S) >= 0) S.hujan = 0; if (tanggal(S) === FESTA - 1) S.besok = 0; }
export function gantiHari(S, { pingsan = false, warga = [] } = {}) {
  const kali = hariPasar(S) ? 1.25 : 1, r = { uang: round(isiPeti(S) * kali / 100) * 100, jual: S.peti, matang: 0, mati: 0, jadi: '', telur: 0, susu: 0, ganti: false, obat: 0, jebak: 0, siapK: '', matiK: '' }; S.uang += r.uang; if (r.uang) hitung(S, 'jual', r.uang); S.peti = [];
  if (pingsan) { r.obat = min(25000, round(S.uang * .1 / 500) * 500); S.uang -= r.obat; }
  if (S.nikah) { if (!sudahJajan(S)) { r.ngambek = 1; sayangi(S, S.nikah.id, -20); } if (!ngambek(S) && !S.hujan) siramSisa(S); }
  const lama = musim(S), sisaJam = 24 - min(24, S.jam); S.hari++; S.jam = pingsan ? 9 : 6; S.hujan = S.besok; S.besok = S.akad === S.hari + 1 ? 0 : cuaca(S.hari + 1); const m = musim(S); r.ganti = m !== lama; S.nyawa = pingsan ? 60 : maksNyawa(S); S.kenyang = max(pingsan ? 35 : 20, S.kenyang - 14); S.minum = max(pingsan ? 35 : 20, S.minum - 18); tumbuh(S.pop, sisaJam + 6);
  for (const s of S.petak) {
    if (s.t && !s.m) { if (s.b) { const dulu = siap(s); s.u++; if (!dulu && siap(s)) { r.matang++; r.siapK = s.t; } } if (!cocok(PER_ID[s.t], m)) { s.m = 1; r.mati++; r.matiK = s.t; } } else if (s.c && !s.t && random() < .1) { s.c = 0; s.p = 0; }
    s.b = s.c && S.hujan ? 1 : 0; if (!s.c && !s.k && !s.t && random() < .016) s.k = 1;
  }
  for (const id of ['ayam', 'sapi']) for (const h of S[id]) { if (h.makan) { h.sayang = min(100, h.sayang + 3); h.hasil = random() < h.sayang / 130 ? 2 : 1; r[HEWAN[id].hasil]++; } else h.sayang = max(0, h.sayang - 6); h.makan = h.elus = 0; }
  if (S.nikah && !r.ngambek) r.bantu = bantuPasangan(S);
  for (const j of S.jebak) if (!j.isi && random() < .7) { j.isi = acak(['kelinci', 'kelinci', 'ayamhutan', 'musang']); r.jebak++; }
  if (S.dibangun) { r.jadi = S.dibangun; S.bangun[S.dibangun] = 1; S.dibangun = ''; if (r.jadi === 'rumah') S.nyawa = maksNyawa(S); } S.liar = liarBaru(S); S.buru = buruBaru(); if (S.hari % 3 === 1) S.gali = galiBaru(); if (r.ganti) S.pesanan = []; while (warga.length && S.pesanan.length < 3) S.pesanan.push(pesananBaru(S, warga)); hitung(S, 'tidur'); return r;
}
export function ikutLomba(S, k) { const n = harga(k) * (bagus(k) ? 1.15 : 1); ambil(S, k, 1); S.lomba = S.hari; const j = n >= 44000 ? 1 : n >= 17000 ? 2 : 3, uang = [0, 150000, 60000, 20000][j]; S.uang += uang; if (j === 1) S.piala++; hitung(S, 'lomba'); return { juara: j, uang }; }

/* ---------- festival dan perabot ---------- */
/* juara 1 pertama kali di tiap festival dapat piala buat dipajang. balik { uang, barang: namanya } */
export function hadiahFesta(S, j, juara, festa) {
  const uang = [0, 120000, 60000, 30000, 5000][min(4, juara)], n = ['mancing', 'malam', 'merdeka', 'layang'].indexOf(festa), h = { uang, barang: '' }; S.uang += uang; if (juara === 1) { hitung(S, 'juara'); if (!S.festa.juara[festa]) { kirimPerabot(S, 'piala', ['#f2b93a', '#c9d3da', '#d98a4a', '#e8785a'][n]); h.barang = 'piala festival'; if (festa === 'layang') { kirimPerabot(S, 'layangdinding'); h.barang += ' dan layangan pajangan'; } } S.festa.juara[festa] = (S.festa.juara[festa] || 0) + 1; } hitung(S, 'festa'); return h;
}
export function hadiahGelang(S, n) { const h = { uang: 0, barang: '' }; hitung(S, 'festa'); if (n >= 4) { const k = ['boneka', 'lampion'].find(i => !punyaPerabot(S, i)); if (k) { kirimPerabot(S, k); h.barang = { boneka: 'boneka beruang', lampion: 'lampion gantung' }[k]; return h; } } h.uang = [0, 0, 3000, 6000, 8000, 10000][n]; S.uang += h.uang; return h; }
/* pulang dari festival bareng. sudah: berapa kali main atau jajan bareng */
export function festaBareng(S, id, sudah) { const n = min(45, 20 + sudah * 10); sayangi(S, id, n); hitung(S, 'festabareng'); return n; }
export const kirimPerabot = (S, j, w = 0) => { rumahDari(S).gudang.push([j, w || BARANGKU[j].warna?.[0] || 0]); }, punyaPerabot = (S, j) => { const h = rumahDari(S); return h.isi.filter(q => q[0] === j).length + h.gudang.filter(q => q[0] === j).length; };
export function beliPerabot(S, j, w = 0) { const b = BARANGKU[j]; if (!b?.harga || S.uang < b.harga) return false; S.uang -= b.harga; kirimPerabot(S, j, w); hitung(S, 'perabot'); return true; }
export function beliCat(S, j, w) { const h = rumahDari(S); if (h.cat[j + w] || S.uang < CAT[j].harga) return false; S.uang -= CAT[j].harga; h.cat[j + w] = 1; hitung(S, 'perabot'); return true; }
void BARANG; void RESEP;
