/* Isi tas pemain: dikelompokkan per tab, tiap barang satu kotak. Hanya data, tampilannya di mancing.js */
import { UMPAN, BARANG, PER_ID, ZONA } from './mancing-data.js?v=2';
import { SKIN } from './mancing-skin.js?v=2';
import { MAKANAN, KOREK, gbr } from './mancing-warga.js?v=3';
const G = 'stroke="#3b2f2a" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round"';
const joran = (a, b) => gbr(`<path d="M12 45 70 6" stroke="#3b2f2a" stroke-width="6" stroke-linecap="round"/><path d="M12 45 70 6" stroke="${a}" stroke-width="3" stroke-linecap="round"/><path d="M12 45 26 35.500" stroke="#5a3a28" stroke-width="6" stroke-linecap="round"/><path d="M70 6q5 14 0 26" fill="none" stroke="#7a8794" stroke-width="1.500"/><path d="M70 32q0 7-5 5" fill="none" stroke="#3b2f2a" stroke-width="2"/><circle cx="34" cy="37" r="6.500" fill="${b}" ${G}/><circle cx="34" cy="37" r="2" fill="#3b2f2a"/>`);
const senar = w => gbr(`<path d="M24 8h32v6H24zM24 36h32v6H24z" fill="#a8744a" ${G}/><path d="M28 14h24v22H28z" fill="${w}" ${G}/><path d="M28 19l24-3M28 25l24-3M28 31l24-3" stroke="#3b2f2a60" stroke-width="1.500"/><path d="M52 33q12 1 14 12" fill="none" stroke="${w}" stroke-width="2.500"/>`);
const ember = w => gbr(`<path d="M24 17q16-22 32 0" fill="none" ${G}/><path d="M20 17h40l-5 27H25z" fill="${w}" ${G}/><ellipse cx="40" cy="17" rx="20" ry="4.500" fill="#a9dcf0" ${G}/>`);
const perahu = [gbr(`<path d="M10 28q30 10 60 0-6 15-18 15H28Q16 43 10 28z" fill="#cdbb95" stroke="#8a7a5c" stroke-width="2.500" stroke-dasharray="4 4"/>`), gbr(`<path d="M8 24q32 12 64 0-6 17-18 17H26Q14 41 8 24z" fill="#b98350" ${G}/><path d="M50 8 28 36" stroke="#5a3a28" stroke-width="3" stroke-linecap="round"/>`), gbr(`<path d="M30 10h20v14H30z" fill="#fffaf0" ${G}/><path d="M34 14h12v6H34z" fill="#7fc4d6"/><path d="M8 24h64q-4 18-16 18H24Q12 42 8 24z" fill="#e0563b" ${G}/><path d="M11 31h58" stroke="#fffaf0" stroke-width="3"/>`)];
const UMPAN_G = [
  gbr(`<path d="M14 32q8-18 16-4t16-2 18-8" fill="none" stroke="#3b2f2a" stroke-width="10" stroke-linecap="round"/><path d="M14 32q8-18 16-4t16-2 18-8" fill="none" stroke="#e58a78" stroke-width="6" stroke-linecap="round"/>`),
  gbr(`<path d="M58 14Q34 2 24 20q-6 13 6 22 2-8 8-11 14 0 22-9z" fill="#ff9a6a" ${G}/><path d="M30 22q8-1 11 8M38 14q7 3 8 13" fill="none" stroke="#c9583a" stroke-width="2"/><circle cx="53" cy="17" r="2" fill="#3b2f2a"/><path d="M58 14q10-4 14-10M59 17q8 0 12 4" fill="none" stroke="#c9583a" stroke-width="2"/>`),
  gbr(`<path d="M14 14 24 25 14 36q-3-11 0-22z" fill="#5a9fc0" ${G}/><path d="M20 25q18-19 46 0-28 19-46 0z" fill="#8fd0e0" ${G}/><circle cx="55" cy="23" r="2.300" fill="#3b2f2a"/>`),
  gbr(`<path d="M22 27q14-17 34-2-18 18-34 2z" fill="#ffd54a" ${G}/><path d="M29 25q10-8 19-2" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M22 27q-9 2-8 11 6 2 8-4" fill="none" stroke="#3b2f2a" stroke-width="2.500"/><path d="M64 7l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM18 7l1.500 3.500L23 12l-3.500 1.500L18 17l-1.500-3.500L13 12l3.500-1.500z" fill="#ffb52e"/>`)
];
const W = { joran: [['#d9b070', '#e0563b'], ['#a8623a', '#e0563b'], ['#3f8fd0', '#ffd54a'], ['#4a5160', '#e0563b'], ['#2f9e8f', '#ffd54a']], senar: ['#efe6d2', '#a9dcf0', '#8fbf6a', '#aeb9c6', '#ffb0c8'], ember: ['#3f8fc4', '#4f9a5a', '#e07a2f', '#8a6db0'] };
export const gambarAlat = (k, lv) => k === 'joran' ? joran(...W.joran[lv]) : k === 'senar' ? senar(W.senar[lv]) : k === 'ember' ? ember(W.ember[lv]) : perahu[lv];
export const KUNCI = gbr(`<circle cx="24" cy="25" r="11" fill="#ffd54a" ${G}/><circle cx="24" cy="25" r="4" fill="#fffaf0" ${G}/><path d="M35 25h33v8M57 25v6" fill="none" stroke="#3b2f2a" stroke-width="7"/><path d="M36 25h32v6M57 25v5" fill="none" stroke="#ffd54a" stroke-width="3"/>`);
export const TAB_TAS = ['Makanan', 'Ikan', 'Umpan', 'Alat'];
export const KOSONG = ['Belum ada makanan. Beli di warung, atau bakar ikan di depan rumah.', 'Belum ada ikan. Mancing dulu, nanti hasilnya masuk ke sini.', '', ''];
/* b: { kgT, rp, harga, kenyang } alat bantu angka dari mancing.js
   hasil: { kunci, nama, g | ikan, kelas, n, tanda, ket: [], lv: [kini, semua], aksi: [teks, jenis, isi] } */
export function isiTas(S, tab, b) {
  const o = [];
  if (tab === 0) {
    for (const [id, m] of Object.entries(MAKANAN)) if (S.bekal[id]) o.push({ kunci: id, nama: m.nama, g: m.g, n: S.bekal[id], ket: [m.lapar && `Kenyang +${m.lapar}`, m.haus && `Minum +${m.haus}`, m.segar && 'Nahan kantuk, tapi makin sering makin nggak ngefek'].filter(Boolean), aksi: ['Gunakan', 'makan', id] });
    const kel = new Map(); S.bakar.forEach(([id, kg, gosong], i) => { const k = id + (gosong ? '-gosong' : '-bakar'); if (!kel.has(k)) kel.set(k, { id, gosong, isi: [] }); kel.get(k).isi.push([kg, i]); });
    for (const [k, q] of kel) { q.isi.sort((x, y) => x[0] - y[0]); const [kg, i] = q.isi[0], h = b.kenyang(kg); o.push({ kunci: k, nama: `${PER_ID[q.id].nama} bakar`, ikan: q.id, kelas: q.gosong ? 'gosong' : 'matang', n: q.isi.length, ket: [`Kenyang +${q.gosong ? Math.round(h / 2) : h}`, ...(q.gosong ? ['Gosong, tapi masih bisa dimakan'] : [])], aksi: ['Gunakan', 'bakar', i] }); }
  } else if (tab === 1) {
    const kel = new Map(); for (const [id, kg] of S.tas) { if (!kel.has(id)) kel.set(id, []); kel.get(id).push(kg); }
    for (const [id, d] of kel) { const i = PER_ID[id], q = S.pesanan.find(x => x.id === id); o.push({ kunci: id, nama: i.nama, ikan: id, n: d.length, ket: [`Paling berat ${b.kgT(Math.max(...d))}`, `Laku ${b.rp(d.reduce((a, kg) => a + b.harga(i, kg), 0))} di warung`, q ? `Dipesan ${q.nama}` : ZONA[i.zona].nama], aksi: i.kelas === 1 ? ['Jadiin umpan', 'umpanin', id] : null }); }
  } else if (tab === 2) UMPAN.forEach((u, i) => o.push({ kunci: 'u' + i, nama: u.nama, g: UMPAN_G[i], n: i ? S.umpan[i] : '∞', kosong: i && !S.umpan[i], tanda: S.pakaiUmpan === i, ket: [u.info, ...(i && !S.umpan[i] ? [`Habis. Di warung ${b.rp(u.harga * 5)} dapat 5`] : [])], aksi: S.pakaiUmpan === i ? ['Lagi dipakai', '', i] : i && !S.umpan[i] ? null : ['Gunakan', 'umpan', i] }));
  else {
    for (const [k, a] of Object.entries(BARANG)) { const punya = k === 'joran' ? S.bab >= 3 : k === 'perahu' ? S.perahu > 0 : true, lv = S[k], geser = k === 'perahu' ? 0 : 1, lanjut = a.isi[lv + 1]; o.push({ kunci: k, nama: punya ? `${a.nama} ${k === 'ember' ? `muat ${a.isi[lv]}` : a.isi[lv]}` : a.nama, g: gambarAlat(k, lv), kosong: !punya, lv: [punya ? lv + geser : 0, a.isi.length - 1 + geser], ket: [punya ? a.info : k === 'joran' ? 'Belum punya. Temui Pak Burhan dulu' : 'Belum punya', lanjut && (punya || k === 'perahu') ? `Berikutnya ${lanjut}, ${b.rp(a.harga[lv + 1])} di warung` : punya ? 'Udah yang paling bagus' : ''].filter(Boolean) }); }
    for (const s of SKIN) if (S.skins.includes(s.id)) o.push({ kunci: 'skin-' + s.id, nama: s.nama, skin: s.id, tanda: S.skin === s.id, ket: ['Skin joran', s.info], aksi: [S.skin === s.id ? 'Lepas' : 'Pakai', 'skin', s.id] });
    o.push({ kunci: 'korek', nama: 'Korek api', g: KOREK.g, n: S.korek, kosong: !S.korek, ket: ['Buat bakar ikan di depan rumah', S.korek ? `Bisa dipakai ${S.korek} kali lagi` : `Habis. Di warung ${b.rp(KOREK.harga)}`] }); if (S.kenal.rt) o.push({ kunci: 'kunci', nama: 'Kunci rumah', g: KUNCI, ket: ['Kunci rumah Kakek, dari Pak RT'] });
  }
  return o;
}
