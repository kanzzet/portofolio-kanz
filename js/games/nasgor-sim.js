/* Nasi Goreng Tengah Malam: aturan main tanpa gambar, supaya bisa diuji dengan bot. */
export const BAHAN = [['telur', 'Telur'], ['sosis', 'Sosis'], ['cabe', 'Cabe'], ['kecap', 'Kecap']];
export const LINES = {   // teks harus sama dengan rekaman di assets/audio/nasgor
  lila: [['Malam, Bang. Nasi gorengnya satu ya, jangan pedes-pedes.', { telur: 1, kecap: 1 }], ['Bang, satu ya. Yang pedes banget! Telurnya satu aja.', { telur: 1, cabe: 2, kecap: 1 }]],
  bagas: [['Bang, nasgor satu ya. Pedes, sama telurnya dua.', { telur: 2, cabe: 1, kecap: 1 }], ['Bang, satu dong. Sosisnya dua, kecapnya dikit aja.', { sosis: 2, kecap: 1 }]],
  ucup: [['Bang, Bang! Aku mau nasi goreng! Pakai sosis ya, Bang!', { sosis: 1, kecap: 1 }], ['Bang, aku disuruh Ibu beli. Telurnya satu, nggak pakai cabe!', { telur: 1, kecap: 1 }]],
  ratna: [['Permisi, Mas. Nasi gorengnya satu, kecapnya sedikit aja, ya.', { telur: 1, kecap: 1 }], ['Mas, bungkusin satu buat anak saya. Pakai telur sama sosis, ya.', { telur: 1, sosis: 1, kecap: 1 }]],
  darmo: [['Le, bapak pesen satu. Telurnya dua, kecapnya sing banyak.', { telur: 2, kecap: 2 }], ['Le, sing pedes, yo. Telurnya satu wae.', { telur: 1, cabe: 1, kecap: 1 }]]
};
export const SAY = {
  lila: { makasih: 'Makasih, Bang! Kembaliannya ambil aja.', kesal: 'Ih, kok malah duduk, sih? Ya udah, nggak jadi!', foto: 'Eh... ngapain foto-foto, Bang?' },
  bagas: { makasih: 'Mantap, Bang. Makasih, ya!', kesal: 'Lah, ditinggal duduk. Nggak jadi deh, Bang!', foto: 'Kamera apaan tuh, Bang?' },
  ucup: { makasih: 'Asyik! Makasih, Bang!', kesal: 'Yah... Abangnya malah duduk. Aku pulang aja, ah!', foto: 'Wah, aku difoto! Cekrek!' },
  ratna: { makasih: 'Alhamdulillah. Makasih ya, Mas.', kesal: 'Astaga, pembeli kok ditinggal duduk! Nggak jadi!', foto: 'Itu kamera buat apa, Mas?' },
  darmo: { makasih: 'Matur nuwun, Le. Laris, yo!', kesal: 'Lho, piye tho? Kok malah lungguh! Ora sido!', foto: 'Lho, bapak kok difoto?' },
  kunti: ['Baaang... kok duduk? Nasinya... mana?', 'Abang... lihat aku, kan?', 'Hmm... hmm... hmm...', 'Kamu LIHAT aku!'],
  pocong: ['Tolong... bukain... talinya, Bang...', 'Dingin... Bang. Dingin...', 'Jangan... pura-pura...', 'Lepasin TALINYA!'],
  tuyul: ['Hihihi... Abang ngumpet, ya? Uangnya aku ambil, lho!', 'Main, yuk, Bang!', 'Cilukba... cilukba...', 'Ketemu!'],
  sundel: ['Cu... nenek haus, Cu. Sini... nenek mandiin.', 'Cucu ngumpet di mana?', 'Nenek tahu... kamu di situ...', 'Sini KAMU!'],
  rata: ['Bang... lihat muka saya... nggak?', 'Muka saya... hilang, Bang...', 'Pinjam mukanya... boleh?', 'MUKA saya mana!']
};
export const MASK = { lila: ['kunti', 'rata'], bagas: ['pocong', 'rata'], ucup: ['tuyul'], ratna: ['sundel', 'kunti'], darmo: ['pocong', 'sundel'] };
export const NIGHTS = [
  { start: 'Kamu melanjutkan gerobak almarhum Pakde. Di lacinya ada kamera tua dan secarik kertas: "Yang datang lewat tengah malam tidak semuanya lapar."', end: 'Gerobak selamat, setoran cukup. Di kamera tersisa satu foto yang tidak pernah kamu ambil: Pakde, sedang duduk di bangku belakang.' },
  { start: 'Tetangga bilang jalan ini sepi sejak dulu. Aneh, karena semalam pembelimu banyak.', end: 'Pagi ini kamu menemukan jejak kaki basah dari kali sampai ke depan gerobak. Tidak ada jejak yang kembali.' },
  { start: 'Kertas kedua di laci: "Kalau dia tahu kamu tahu, dia tidak akan pulang. Duduk saja. Tunduk."', end: 'Bu Ratna mampir pagi-pagi, katanya baru pulang dari luar kota tadi subuh. Padahal semalam dia pesan dua kali.' },
  { start: 'Lampu jalan padam satu per satu. Bohlam gerobakmu yang tersisa.', end: 'Foto di kamera bertambah lagi. Kali ini kamu yang duduk di bangku belakang, dan ada yang berdiri di sampingmu.' },
  { start: 'Kertas terakhir: "Malam kelima mereka datang bergantian. Layani yang hidup. Setelah itu gerobaknya milikmu."', end: 'Azan subuh terdengar. Di bangku belakang ada uang pas untuk satu piring, dan tulisan tangan Pakde: "Enak. Lanjutkan."' }
];
const CFG = [   // sabar pembeli, lama aman menatap hantu, berapa kali hantu mendekat, porsi hantu, porsi target
  { n: 8, sabar: 48, tatap: 4, dekat: 1, hantu: .3, target: .7 }, { n: 9, sabar: 43, tatap: 3.4, dekat: 1, hantu: .36, target: .75 }, { n: 10, sabar: 38, tatap: 2.9, dekat: 2, hantu: .42, target: .8 },
  { n: 12, sabar: 34, tatap: 2.5, dekat: 2, hantu: .46, target: .84 }, { n: 14, sabar: 30, tatap: 2.2, dekat: 3, hantu: .5, target: .88 }];
const count = o => BAHAN.reduce((s, [k]) => s + (o[k] || 0), 0);
export const price = o => 11000 + 2000 * count(o);
export const wrong = (o, h) => BAHAN.reduce((s, [k]) => s + Math.abs((o[k] || 0) - (h[k] || 0)), 0);
export const NEAR = 1.1;   // jeda peringatan sebelum hantu benar-benar dekat

export class Night {
  constructor({ night = 0, endless = false, seed = 1, ready = () => true } = {}) {
    Object.assign(this, { night, endless, ready, s: seed >>> 0 || 1, t: 0, money: 0, nyali: 3, battery: 100, seat: false, duck: false, cam: false, focus: 0, camT: 0, wok: null, c: null, wait: 1.2, served: 0, spotted: 0, lost: 0, done: 0, over: false, freeze: 0, events: [], last: '', prev: '' });
    this.list = endless ? [] : this.plan(CFG[night]); const h = this.list.filter(c => !c.ghost); this.target = endless ? 0 : Math.round(h.reduce((s, c) => s + price(c.order), 0) * CFG[night].target / 1000) * 1000; this.total = this.list.length;
  }
  rnd() { let t = this.s = this.s + 0x6D2B79F5 | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  pick(a) { return a[Math.floor(this.rnd() * a.length)]; }
  get cfg() { return CFG[this.endless ? Math.min(4, Math.floor(this.done / 5)) : this.night]; }
  make(ghost) {
    const who = this.pick(Object.keys(LINES).filter(k => k !== this.last)), line = Math.floor(this.rnd() * 2); this.last = who;
    let g = null; if (ghost) { g = this.pick(MASK[who]); if (g === this.prev && MASK[who].length > 1) g = MASK[who].find(x => x !== g); this.prev = g; }
    return { who, line, order: LINES[who][line][1], ghost: g, clue: this.rnd() < (ghost ? .6 : .25), st: 'datang', t: 0, sadar: 0, sit: 0, seen: 0 };
  }
  plan(c) {   // pembeli pertama selalu orang biasa, hantu tidak pernah tiga kali berturut-turut
    const g = Math.max(1, Math.round(c.n * c.hantu)), f = Array.from({ length: c.n }, (_, i) => i < g); let ok = false;
    for (let k = 0; !ok && k < 400; k++) { for (let i = f.length - 1; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [f[i], f[j]] = [f[j], f[i]]; } ok = !f[0] && !f.some((x, i) => x && f[i + 1] && f[i + 2]); }
    return f.map(x => this.make(x));
  }
  emit(type, o) { this.events.push({ type, ...o }); }
  get clock() { const p = this.endless ? (this.t / 300) % 1 : Math.min(1, (this.done + (this.c ? Math.min(.9, this.c.t / 60) : 0)) / this.total); return (this.clk = this.endless ? 1380 + Math.floor(p * 300) : Math.max(this.clk || 0, 1380 + Math.floor(p * 300))); }

  /* ---- tindakan pemain ---- */
  add(k) {
    if (this.over || this.freeze > 0 || this.seat || this.cam) return false; if (!this.wok) { this.wok = { cook: 0, has: {}, burnt: false }; this.emit('nasi'); }
    const w = this.wok; if ((w.has[k] || 0) >= 3) return false; w.has[k] = (w.has[k] || 0) + 1; if (w.cook > .6) w.cook = .6; w.burnt = false; this.emit('bahan', { k }); return true;
  }
  stir(a) { const w = this.wok; if (!w || this.over || this.freeze > 0 || this.seat || this.cam || w.cook >= 1) return; w.cook = Math.min(1, w.cook + a); if (w.cook === 1) this.emit('matang'); }
  dump() { if (!this.wok || this.freeze > 0 || this.seat) return; this.wok = null; this.emit('buang'); }
  serve() {
    const w = this.wok, c = this.c; if (!w || w.cook < 1 || !c || c.st !== 'pesan' || this.over || this.freeze > 0 || this.seat || this.cam) return false; this.wok = null; c.t = 0;
    if (c.ghost) { c.st = 'makan'; this.emit('daun', { c }); return true; }
    const bad = wrong(c.order, w.has), full = price(c.order), tip = !bad && !w.burnt ? Math.round(5 * Math.max(0, c.sabar / this.cfg.sabar)) * 1000 : 0, pay = Math.round(full * (bad === 0 ? 1 : bad === 1 ? .6 : .3) * (w.burnt ? .5 : 1) / 1000) * 1000 + tip;
    this.money += pay; this.served++; c.st = 'terima'; this.emit('bayar', { c, pay, tip, bad, burnt: w.burnt }); return true;
  }
  camera(on) { if (on === this.cam || this.over || this.freeze > 0 || (on && (this.seat || this.battery < 6))) return false; this.cam = on; this.focus = 0; this.camT = 0; this.emit(on ? 'kamera' : 'tutup'); return true; }
  sit() { if (this.seat || this.over || this.freeze > 0) return false; this.camera(false); this.seat = true; this.duck = false; this.emit('duduk'); const c = this.c; if (c && c.ghost && (c.st === 'pesan' || c.st === 'datang')) this.stalk(c); return true; }
  stand() { if (!this.seat || this.over || this.freeze > 0) return false; const c = this.c; this.seat = this.duck = false; this.emit('berdiri'); if (c && c.st === 'intai') this.caught('berdiri'); return true; }

  /* ---- hantu ---- */
  stalk(c) { c.st = 'intai'; c.t = 0; c.near = 0; c.say = 0; c.left = this.cfg.dekat; c.phase = 'jauh'; c.pt = 3.2 + this.rnd() * 1.2; this.emit('intai', { c }); this.emit('panggil', { c, i: 0 }); }
  haunt(c, dt) {
    c.pt -= dt; if (c.phase === 'dekat' && !this.duck) { c.sadar += dt / 1.5; if (c.sadar >= 1) return this.caught('tatap'); } else c.sadar = Math.max(0, c.sadar - dt * .12);
    if (c.pt > 0) return;
    if (c.phase === 'jauh') { c.phase = 'siap'; c.pt = NEAR; this.emit('mendekat', { c }); }
    else if (c.phase === 'siap') { c.phase = 'dekat'; c.left--; c.near++; c.pt = 3.2 + this.rnd() * 1.8; this.emit('dekat', { c }); c.say = 1 + (c.near - 1) % 2; this.emit('panggil', { c, i: c.say }); }
    else if (c.left > 0) { c.phase = 'jauh'; c.pt = 1.8 + this.rnd() * 1.6; this.emit('mundur', { c }); }
    else { c.st = 'pergi'; c.t = 0; this.spotted++; this.emit('hilang', { c }); }
  }
  caught(why) { const c = this.c; this.nyali--; this.cam = this.seat = this.duck = false; this.freeze = 3; c.st = 'pergi'; c.t = 0; this.emit('kaget', { c, why }); if (this.nyali <= 0) { this.over = true; this.emit('kalah'); } }

  /* aim: apakah pembeli ada di dalam bingkai kamera */
  step(dt, aim = false) {
    if (this.over) return; if (this.freeze > 0) { this.freeze -= dt; if (this.freeze <= 0) this.emit('sadar'); return; }
    this.t += dt; const g = this.cfg, w = this.wok, c = this.c;
    if (w) { if (w.cook < 1) { w.cook = Math.min(1, w.cook + dt * .025); if (w.cook === 1) this.emit('matang'); } else if (!w.burnt) { w.cook += dt * .055; if (w.cook >= 2) { w.burnt = true; this.emit('gosong'); } } }
    if (this.cam) { this.battery -= dt * 8; this.camT += dt; this.focus = Math.min(1, this.focus + dt / .7); if (this.battery <= 0) { this.battery = 0; this.camera(false); this.emit('habis'); } } else this.battery = Math.min(100, this.battery + dt * .8);
    if (!c) {
      this.wait -= dt; if (this.wait > 0) return; if (!this.endless && this.done >= this.total) { this.over = true; this.emit(this.money >= this.target ? 'pagi' : 'kurang'); return; }
      if (this.endless && !this.list.length) this.list.push(this.make(this.done > 0 && this.rnd() < g.hantu)); if (!this.ready(this.list[0])) return;
      this.c = this.list.shift(); this.c.sabar = g.sabar; this.emit('datang', { c: this.c }); return;
    }
    c.t += dt;
    if (c.st === 'datang') { if (c.t > 2.8) { c.st = 'pesan'; c.t = 0; this.emit('pesan', { c }); } }
    else if (c.st === 'pesan') {
      c.sabar -= dt;
      if (this.cam && aim && this.focus >= 1) { c.seen += dt; if (c.ghost) { c.sadar += dt / g.tatap; if (c.sadar >= 1) return this.caught('kamera'); } else if (c.seen > 2.4 && !c.foto) { c.foto = true; c.sabar -= 4; this.emit('foto', { c }); } } else c.sadar = Math.max(0, c.sadar - dt * .05);
      if (this.seat && !c.ghost && (c.sit += dt) > 5) { c.st = 'pergi'; c.t = 0; this.lost++; this.emit('kesal', { c, why: 'duduk' }); }
      else if (c.sabar <= 0) { if (c.ghost) return this.caught('lama'); c.st = 'pergi'; c.t = 0; this.lost++; this.emit('kesal', { c, why: 'lama' }); }
    }
    else if (c.st === 'intai') this.haunt(c, dt);
    else if (c.st === 'terima') { if (c.t > 2.6) { c.st = 'pergi'; c.t = 0; this.emit('pulang', { c }); } }
    else if (c.st === 'makan') { if (c.t > 1.8) this.caught('makan'); }
    else if (c.t > 2.8) { this.c = null; this.done++; this.wait = 1 + this.rnd() * 1.6; }
  }
}
