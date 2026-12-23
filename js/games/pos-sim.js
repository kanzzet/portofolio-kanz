/* Aturan Pos Satpam 03: jam jaga, anomali, tamu, interkom, laporan. Tanpa Three.js. */
export const HOUR = 60, LIMIT = 4;
export const TYPES = [['pindah', 'Pindah'], ['hilang', 'Hilang'], ['nambah', 'Nambah'], ['berubah', 'Berubah'], ['sosok', 'Ada sosok']];
/* penghuni sah di buku tamu */
export const PEOPLE = [
  { name: 'Bu Ratna', unit: '101', shirt: 'merah', trait: 'rambut' }, { name: 'Pak Yusuf', unit: '104', shirt: 'biru', trait: 'topi' },
  { name: 'Dimas', unit: '202', shirt: 'kuning', trait: 'tas' }, { name: 'Mbak Lila', unit: '205', shirt: 'hijau', trait: 'rambut' },
  { name: 'Pak Gino', unit: '302', shirt: 'putih', trait: 'topi' }
];
export const SHIRT = { merah: '#c23a30', biru: '#2f62b8', kuning: '#dcae2c', hijau: '#2f8a52', putih: '#dedbd0', ungu: '#7a45a8' };
export const TRAIT = { rambut: 'rambut panjang', topi: 'pakai topi', tas: 'bawa ransel' };
export const NIGHTS = [
  { gap: 47, fake: .25, start: 'Malam pertama. Satpam sebelum kamu, Pak Darto, berhenti tanpa pamit. Catatannya cuma satu baris: "Hafalkan isinya. Kalau ada yang beda, lapor."', end: 'Jam enam. Rusunnya sama seperti kemarin. Hampir sama.' },
  { gap: 41, fake: .4, start: 'Malam kedua. Pengelola bilang kamar 303 kosong sejak lama. Kameranya tetap menyala. Tidak ada yang ingat siapa yang memasangnya.', end: 'Pagi ini ada bekas kaki basah di depan pos. Arahnya masuk, tidak ada yang keluar.' },
  { gap: 36.5, fake: .45, start: 'Malam ketiga. Di laci pos ada foto seragam satpam. Orangnya membelakangi kamera. Tulisan di baliknya: "303 bukan nomor kamar."', end: 'Kamu periksa jadwal lama. Pak Darto tidak pernah berhenti. Dia masih tercatat jaga malam ini.' },
  { gap: 33, fake: .5, start: 'Malam keempat. Interkom sudah berbunyi sebelum kamu duduk. Suaranya mirip suaramu.', end: 'Rekaman semalam menunjukkan pos ini. Kursinya kosong dari jam dua belas sampai jam enam.' },
  { gap: 30, fake: .55, start: 'Malam kelima. Ada nama baru di buku tamu, ditulis dengan tulisan tanganmu. Unit 303.', end: 'Jam enam lewat. Satpam baru sudah datang dan duduk di kursimu. Dia membaca catatan di meja: "Hafalkan isinya. Kalau ada yang beda, lapor."' }
];
const random = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* rooms: [{ key, name, odd: [{ id, type }], spots: jumlah tempat sosok, stands: jumlah tempat orang }] */
export class Shift {
  constructor(rooms, { night = 0, endless = false, seed = 1 } = {}) {
    this.rooms = rooms; this.night = night; this.endless = endless; this.rnd = random(seed); this.rule = NIGHTS[Math.min(night, 4)];
    this.t = 0; this.next = 24; this.visitT = 34; this.callT = 58; this.active = []; this.people = []; this.dead = {}; this.used = []; this.check = null; this.call = null; this.danger = 0; this.over = null;
    this.fixed = 0; this.wrong = 0; this.events = []; this.hour = 0; this.uid = 0;
  }
  emit(type, data = {}) { this.events.push({ type, ...data }); }
  pick(a) { return a[Math.floor(this.rnd() * a.length)]; }
  get gap() { return this.endless ? Math.max(12, 40 - this.t / 26) : this.rule.gap * (1 - .12 * this.t / (HOUR * 6)); }

  spawn(view) {
    const rooms = this.rooms.filter((r, i) => i !== view && this.active.filter(a => a.room === i).length < 2);
    for (let q = 0; q < 40; q++) {
      const r = this.pick(rooms), i = this.rooms.indexOf(r), ghost = this.rnd() < .12 + this.night * .03;
      const o = ghost ? { id: 'sosok' + Math.floor(this.rnd() * r.spots), type: 'sosok' } : this.pick(r.odd), key = i + o.id + o.type;
      if (this.used.includes(key) || this.active.some(a => a.room === i && (a.id === o.id || (ghost && a.type === 'sosok')))) continue;
      this.used.push(key); if (this.used.length > 34) this.used.shift();
      const a = { uid: ++this.uid, room: i, id: o.id, type: o.type, t: this.t }; this.active.push(a); this.emit('anomali', { a }); return a;
    }
  }
  visit(view) {
    const free = this.rooms.map((r, i) => i).filter(i => i !== view && this.rooms[i].stands && !this.people.some(p => p.room === i) && !this.active.some(a => a.room === i && a.type === 'sosok')); if (!free.length) return;
    const room = this.pick(free), spot = Math.floor(this.rnd() * this.rooms[room].stands);
    if (this.rnd() < this.rule.fake) {   // bukan penghuni: baju dan cirinya tidak cocok dengan buku tamu
      let shirt, trait; do { shirt = this.pick(Object.keys(SHIRT)); trait = this.pick(Object.keys(TRAIT)); } while (PEOPLE.some(p => p.shirt === shirt && p.trait === trait));
      const a = { uid: ++this.uid, room, id: 'tamu', type: 'sosok', t: this.t, spot, shirt, trait }; this.active.push(a); this.emit('anomali', { a });
    } else this.people.push({ uid: ++this.uid, room, spot, ...this.pick(PEOPLE), leave: this.t + 24 + this.rnd() * 14 });
    this.emit('tamu', { room });
  }
  ring() {
    const old = this.active.filter(a => this.t - a.t > 12);
    if (old.length && this.rnd() < .72) { const a = this.pick(old), p = this.pick(PEOPLE); this.call = { t: 14, room: a.room, real: true, from: p.name + ', unit ' + p.unit, text: `Pak, saya barusan lewat ${this.rooms[a.room].name.toLowerCase()}. ` + this.pick(['Kok ada yang beda, ya?', 'Tolong dicek, perasaan saya nggak enak.', 'Tadi nggak begitu, deh.']) }; }
    else { const clean = this.rooms.map((r, i) => i).filter(i => !this.active.some(a => a.room === i)); if (!clean.length) return; const i = this.pick(clean); this.call = { t: 14, room: i, real: false, from: this.pick(['Unit 303', 'Unit 303', 'Pak Darto, pos satpam', 'Tidak dikenal']), text: this.pick([`Lihat ${this.rooms[i].name.toLowerCase()}. Yang lama.`, `Aku ada di ${this.rooms[i].name.toLowerCase()}. Kamu nggak lihat?`, `Jangan percaya jamnya. Cek ${this.rooms[i].name.toLowerCase()}.`]) }; }
    this.emit('dering');
  }
  /* near = anomali di sekitar titik yang diketuk */
  report(room, near, type) {
    if (this.over || this.check || this.dead[room] > 0) return false;
    const hit = near.find(a => a.type === type && this.active.includes(a));
    this.check = { t: 2.6, room, hit, type }; this.emit('lapor'); return true;
  }
  step(dt, view) {
    if (this.over) return;
    this.t += dt; const h = Math.floor(this.t / HOUR);
    if (h > this.hour) { this.hour = h; if (!this.endless && h >= 6) { this.over = 'selamat'; this.emit('pagi'); return; } this.emit('jam', { h }); }
    for (const k in this.dead) if (this.dead[k] > 0 && (this.dead[k] -= dt) <= 0) this.emit('hidup', { room: +k });
    if ((this.next -= dt) <= 0) { this.spawn(view); this.next = this.gap * (.75 + this.rnd() * .5); }
    if ((this.visitT -= dt) <= 0) { this.visit(view); this.visitT = 40 + this.rnd() * 22; }
    if (this.call) { if ((this.call.t -= dt) <= 0) this.call = null; } else if ((this.callT -= dt) <= 0) { this.ring(); this.callT = 46 + this.rnd() * 26; }
    const gone = this.people.filter(p => this.t > p.leave && (p.room !== view || this.t > p.leave + 12)); if (gone.length) { this.people = this.people.filter(p => !gone.includes(p)); gone.forEach(p => this.emit('pergi', { room: p.room })); }
    const c = this.check;
    if (c && (c.t -= dt) <= 0) {
      this.check = null;
      if (c.hit && this.active.includes(c.hit)) { this.active = this.active.filter(a => a !== c.hit); this.fixed++; this.emit('beres', { a: c.hit }); }
      else { this.wrong++; this.dead[c.room] = 9; this.emit('salah', { room: c.room }); }
    }
    const n = this.active.length;
    if (n >= LIMIT) { if (!this.danger) { this.danger = 20; this.emit('bahaya'); } else if ((this.danger -= dt) <= 0) { this.over = 'kalah'; this.emit('kalah'); } }
    else if (this.danger) { this.danger = 0; this.emit('aman'); }
    if (n === LIMIT - 1 && !this.warned) { this.warned = true; this.emit('waspada'); } else if (n < LIMIT - 1) this.warned = false;
  }
}
