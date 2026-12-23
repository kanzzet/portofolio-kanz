/* Oren vs Geng Kampung: jurus, lawan, dan aturan bertarung. Tanpa grafik, jadi bisa dites terpisah.
   Arena satu garis: x dari -WALL sampai WALL. Gerak: cakar, tendang, jurus, dan tangkis. */
import { random } from './drift-sim.js';

export const WALL = 5.6;
export const KICK_WAIT = 2.5;   // jeda tendangan pemain (detik)
export const FORM = { time: 1.15, burst: .65, heal: 12, dmg: 1.2, speed: 1.12 };   // berubah wujud, sekali per lawan
export const SNACK = { heal: 22, every: 4, chance: .28, low: .5, max: 2, stay: 7 };   // Whiskas jatuh
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* start = ancang-ancang, hit = saat kena, end = pemulihan (detik) */
export const MOVES = {
  cakar1: { start: .08, hit: .07, end: .15, dmg: 5, reach: 1.55, push: 1.6, stun: .3, step: 2.2, next: 'cakar2' },
  cakar2: { start: .08, hit: .07, end: .16, dmg: 5, reach: 1.6, push: 1.8, stun: .32, step: 2.4, next: 'cakar3' },
  cakar3: { start: .12, hit: .08, end: .3, dmg: 9, reach: 1.7, push: 6, stun: .45, step: 3.2 },
  tendang: { start: .2, hit: .09, end: .3, dmg: 14, reach: 1.95, push: 7.5, stun: .5, step: 3, heavy: true },
  jurus: { start: .4, hit: .8, end: .35, dmg: 4.5, reach: 2.1, push: 1, stun: .35, step: 5.5, multi: .1, heavy: true, skill: true },
  sandal: { start: .3, hit: .66, end: .3, dmg: 12, push: 3, stun: .45, count: 3, gap: .22, skill: true, heavy: true },
  raung: { start: .5, hit: .35, end: .4, dmg: 24, reach: 4.4, push: 7, stun: .5, daze: 1.5, step: 0, skill: true, heavy: true },
  seribu: { start: .3, hit: 1.05, end: .4, dmg: 2.8, reach: 2.2, push: .7, stun: .3, step: 5, multi: .075, skill: true, finish: 7 },
  meteor: { start: 1, hit: .12, end: .5, dmg: 40, reach: 1.9, push: 8, stun: .7, step: 0, skill: true, heavy: true, leap: true },
  bola: { start: .75, hit: .1, end: .45, dmg: 48, push: 9, stun: .7, count: 1, gap: 1, skill: true, heavy: true },
  ikan: { start: .4, hit: 1.1, end: .3, dmg: 5, push: .8, stun: .4, count: 12, gap: .09, skill: true },
  naga: { start: .7, hit: .9, end: .4, dmg: 6, push: .9, stun: .5, count: 1, gap: 1, skill: true, heavy: true },
  seruduk: { start: .62, hit: .4, end: .55, dmg: 19, reach: 1.35, push: 9, stun: .6, step: 11, heavy: true },
  banting: { start: .72, hit: .14, end: .6, dmg: 22, reach: 2.3, push: 8, stun: .65, step: 1.5, heavy: true }
};

/* jurus yang bisa dibeli; key mengacu ke MOVES */
export const SKILLS = [
  { key: 'jurus', name: 'Pusaran Cakar', note: 'Berputar sambil mencakar ke depan.', price: 0 },
  { key: 'sandal', name: 'Lempar Sandal', note: 'Tiga sandal jepit melayang dari jauh.', price: 100 },
  { key: 'raung', name: 'Meong Maung', note: 'Raungan keras, lawan di sekitar langsung pusing.', price: 200 },
  { key: 'seribu', name: 'Seribu Cakar', note: 'Cakaran secepat kilat, ditutup hantaman.', price: 300 },
  { key: 'ikan', name: 'Hujan Ikan Asin', note: 'Ikan asin berjatuhan tepat di atas lawan.', price: 400 },
  { key: 'meteor', name: 'Meteor Oyen', note: 'Melompat tinggi lalu menghantam dari langit.', price: 550 },
  { key: 'bola', name: 'Bola Bulu Api', note: 'Bola bulu raksasa yang menyala.', price: 700 },
  { key: 'naga', name: 'Naga Oyen', note: 'Memanggil naga oren yang menerjang seisi gang.', price: 900 }
];

/* react = jeda berpikir, slow = ancang-ancang tambahan (makin besar makin gampang dibaca) */
export const RIVALS = [
  { key: 'abu', name: 'Si Abu', note: 'Preman kelas teri. Gerakannya pelan dan gampang dibaca.', hp: 110, dmg: .8, patience: 6, rage: .45, speed: 2, react: .85, slow: .3, guard: .1, heavy: .25, special: null, combo: .25 },
  { key: 'belang', name: 'Belang', note: 'Cepat, suka mencakar bertubi-tubi.', hp: 135, dmg: 1.05, patience: 5, rage: .6, speed: 3.6, react: .52, slow: .2, guard: .18, heavy: .12, special: null, combo: .8 },
  { key: 'item', name: 'Si Item', note: 'Jago menangkis. Tembus pertahanannya dengan tendangan.', hp: 150, dmg: 1.15, patience: 4, rage: .7, speed: 3, react: .48, slow: .19, guard: .55, heavy: .35, special: null, combo: .55 },
  { key: 'gembul', name: 'Gembul', note: 'Badannya besar, bantingannya sakit. Menjauh saat dia mengangkat tangan.', hp: 210, dmg: 1.2, patience: 4, rage: .95, speed: 1.9, react: .62, slow: .2, guard: .15, heavy: .3, special: 'banting', combo: .35, tough: true },
  { key: 'garong', name: 'Bos Garong', note: 'Penguasa gang. Awas serudukannya.', hp: 240, dmg: 1.3, patience: 3, rage: .9, speed: 3.4, react: .4, slow: .15, guard: .38, heavy: .3, special: 'seruduk', combo: .75, boss: true }
];

class Fighter {
  constructor(x, face, spec) {
    Object.assign(this, { x, face, vx: 0, hp: spec.hp, max: spec.hp, dmg: spec.dmg, speed: spec.speed, spec,
      state: 'diam', t: 0, move: null, slow: 0, landed: false, tick: 0, power: 0, guardAge: 0, guard: 1, walk: 0, queue: null, queueT: 0, hits: 0, row: 0, armor: 0, air: 0, shot: 0 });
  }
  get free() { return this.state === 'diam' || this.state === 'tangkis'; }
  set(state, t = 0) { this.state = state; this.t = t; if (state !== 'serang') this.move = null; }
  attack(name, slow = 0) { this.set('serang'); this.move = name; this.slow = slow; this.landed = false; this.tick = 0; this.shot = 0; }
}

export class Fight {
  constructor(level = 0, hp = 100, power = 0, seed = 1, skill = 'jurus') {
    this.skill = skill; this.shots = []; this.canForm = false; this.formed = false;
    this.rnd = random(seed);
    this.level = level;
    const loop = Math.floor(level / RIVALS.length), base = RIVALS[level % RIVALS.length];
    // setelah bos kalah, geng balik lagi dan makin kuat
    this.spec = { ...base, hp: base.hp * (1 + loop * .25), dmg: base.dmg * (1 + loop * .2), react: base.react * Math.pow(.88, loop), slow: base.slow * Math.pow(.85, loop) };
    this.me = new Fighter(-2.2, 1, { hp: 100, dmg: 1, speed: 4.6 });
    this.me.hp = hp; this.me.power = power;
    this.foe = new Fighter(2.2, -1, this.spec);
    this.events = []; this.combo = 0; this.comboT = 0; this.best = 0; this.time = 0; this.think = 1; this.plan = 'maju'; this.planT = 0; this.over = null;
    this.kick = 0; this.drop = null; this.dropT = SNACK.every; this.dropped = 0;
  }
  emit(type, data = {}) { this.events.push({ type, ...data }); }

  /* Tombol serang disimpan sebentar supaya kombo terasa responsif */
  press(name) { this.me.queue = name; this.me.queueT = .22; }

  get ready() { const m = this.me; return this.canForm && !this.formed && !this.over && m.hp > 0 && m.hp <= m.max / 2 && m.air < .1; }
  change() {
    if (!this.ready) return false;
    this.formed = true; this.burst = false; this.me.set('berubah'); this.me.vx = 0; this.me.queue = null; this.emit('ubah');
    return true;
  }
  changing() {   // kebal selama berubah, lalu ledakan mendorong lawan
    const m = this.me, o = this.foe;
    if (m.t >= FORM.burst && !this.burst) {
      this.burst = true; m.hp = Math.min(m.max, m.hp + FORM.heal); m.dmg *= FORM.dmg; m.speed *= FORM.speed; this.emit('wujud');
      if (o.state !== 'ko' && !this.over && Math.abs(o.x - m.x) < 4) { o.set('kena'); o.wait = .6; o.vx = (Math.sign(o.x - m.x) || m.face) * 9; }
    }
    if (m.t >= FORM.time) m.set('diam');
  }

  start(f, name) {
    if (f === this.me && name === 'tendang') { if (this.kick > 0) return false; this.kick = KICK_WAIT; }
    if (name === 'jurus') {
      if (f.power < 1) return false;
      f.power = 0;
      if (f === this.me) { name = this.skill; const m = MOVES[name]; f.armor = m.start + m.hit + .1; }   // tidak goyah selama jurus
      this.emit('jurus', { f, name });
    }
    const slow = f === this.foe ? this.spec.slow * (MOVES[name].heavy ? 1 : .75) : 0;
    f.attack(name, slow);
    if (f === this.foe && (MOVES[name].heavy || slow > .12)) this.emit('awas', { f, heavy: !!MOVES[name].heavy });
    return true;
  }

  step(input, dt) {
    const { me, foe } = this;
    this.time += dt;
    this.kick = Math.max(0, this.kick - dt);
    this.snack(dt);
    if (this.combo && (this.comboT -= dt) <= 0) this.combo = 0;
    if (!this.over) { this.player(input, dt); if (!this.dummy) this.brain(dt); }
    this.update(me, foe, dt); this.update(foe, me, dt); this.fly(dt);
    if (me.state === 'berubah') this.changing();

    /* badan tidak boleh saling tembus */
    const gap = 1.05, d = foe.x - me.x;
    if (Math.abs(d) < gap && me.air < .6 && me.state !== 'ko' && foe.state !== 'ko') {
      const s = Math.sign(d) || 1, o = (gap - Math.abs(d)) / 2;
      me.x -= s * o; foe.x += s * o;
    }
    for (const f of [me, foe]) f.x = clamp(f.x, -WALL, WALL);
    if (Math.abs(foe.x - me.x) < gap - .01 && me.air < .6 && !this.over) { if (Math.abs(me.x) >= WALL) foe.x = me.x - Math.sign(me.x) * gap; else if (Math.abs(foe.x) >= WALL) me.x = foe.x - Math.sign(foe.x) * gap; }
    for (const [a, b] of [[me, foe], [foe, me]]) if (a.free) a.face = b.x > a.x ? 1 : -1;
  }

  /* Whiskas kadang jatuh di tengah arena; siapa cepat dia dapat */
  snack(dt) {
    const d = this.drop, m = this.me;
    if (!d) {
      if (this.dummy || this.over || this.dropped >= SNACK.max || (this.dropT -= dt) > 0) return;
      this.dropT = SNACK.every;
      if ((m.hp >= 95 && this.foe.hp >= this.foe.max * .95) || this.rnd() > (m.hp < 40 ? SNACK.low : SNACK.chance)) return;
      this.drop = { x: (this.rnd() - .5) * 1.2, y: 5, chase: this.rnd() < .85, vy: 0, t: SNACK.stay };
      this.dropped++; this.emit('jatuh', { x: this.drop.x });
      return;
    }
    d.vy -= 16 * dt; d.y += d.vy * dt;
    if (d.y < 0) { d.y = 0; d.vy = d.vy < -2 ? d.vy * -.4 : 0; }
    d.t -= dt;
    const near = [m, this.foe].filter(f => Math.abs(d.x - f.x) < .75).sort((a, b) => Math.abs(d.x - a.x) - Math.abs(d.x - b.x));
    if (!this.over && d.y < 1.6 && near.length) {
      const f = near[0], add = Math.min(SNACK.heal, f.max - f.hp);
      f.hp += add; this.drop = null; this.emit('makan', { f, add: Math.round(add) });
    } else if (d.t <= 0) this.drop = null;
  }

  player(input, dt) {
    const f = this.me;
    f.queueT -= dt; if (f.queueT <= 0) f.queue = null;
    if (f.state === 'serang') {
      const m = MOVES[f.move];
      if (f.queue === 'cakar' && m.next && f.t > m.start + m.hit) { f.queue = null; f.face = this.foe.x > f.x ? 1 : -1; this.start(f, m.next); }
      return;
    }
    if (!f.free) return;
    if (f.queue) {
      const q = f.queue; f.queue = null;
      if (this.start(f, q === 'cakar' ? 'cakar1' : q)) return;
    }
    if (input.guard) { if (f.state !== 'tangkis') { f.set('tangkis'); f.guardAge = 0; } f.walk = 0; }
    else { if (f.state === 'tangkis') f.set('diam'); f.walk = input.move; }
  }

  brain(dt) {
    const f = this.foe, p = this.me, r = this.rnd, s = this.spec, d = Math.abs(p.x - f.x);
    if (f.state === 'serang') {
      const m = MOVES[f.move];
      if (m.next && f.landed && f.t > f.slow + m.start + m.hit + .04 && r() < s.combo * dt * 14) { this.start(f, m.next); f.slow *= .5; }
      return;
    }
    if (this.think > 5) this.think = s.react;
    if (!f.free) { this.think = Math.min(this.think, s.react * .4); return; }
    /* menangkis saat melihat serangan datang */
    if (p.state === 'serang' && p.t < .07 && d < 2.3 && !p.seen) { p.seen = true; if (r() < s.guard * (p.move === 'tendang' ? .55 : 1)) { this.plan = 'tangkis'; this.planT = .45; } }
    if (p.state !== 'serang' || p.t > .07) p.seen = false;

    this.think -= dt; this.planT -= dt;
    if (this.plan === 'tangkis' && this.planT > 0) { if (f.state !== 'tangkis') { f.set('tangkis'); f.guardAge = .3; } f.walk = 0; return; }
    if (f.state === 'tangkis') f.set('diam');
    const dir = p.x > f.x ? 1 : -1;
    /* rebutan Whiskas, kecuali jalannya terhalang pemain */
    const w = this.drop;
    if (w && w.chase && f.hp < f.max * .95) {
      const to = Math.sign(w.x - f.x), blocked = to === dir && Math.abs(w.x - f.x) > d;
      if (!blocked) { f.walk = to; return; }
    }
    if (this.think <= 0) {
      this.think = s.react * (.6 + r() * .8);
      const q = r();
      if (f.power >= 1 && d < 2.4 && s.boss) { this.start(f, 'jurus'); return; }
      if (s.special === 'seruduk' && d > 2.2 && d < 6 && q < .4) { this.start(f, 'seruduk'); return; }
      if (d < 1.9) {
        if (s.special === 'banting' && q < .35) { this.start(f, 'banting'); return; }
        if (q < .8) { this.start(f, r() < s.heavy ? 'tendang' : 'cakar1'); return; }
        this.plan = 'mundur';
      } else this.plan = q < .82 ? 'maju' : q < .92 ? 'mundur' : 'diam';
    }
    if (d < 1.45 && this.plan === 'maju') f.walk = 0;
    else f.walk = this.plan === 'maju' ? dir : this.plan === 'mundur' ? -dir * .8 : 0;
  }

  update(f, o, dt) {
    f.t += dt; f.guardAge += dt; f.armor = Math.max(0, f.armor - dt);
    if (f.free && f.t > .5) f.row = 0;
    f.guard = Math.min(1, f.guard + dt * (f.state === 'tangkis' ? .08 : .3));
    f.vx *= Math.exp(-dt * 7);
    f.x += f.vx * dt;
    if (f.state === 'diam' && f.walk && !this.over) f.x += f.walk * f.speed * (f.walk * f.face < 0 ? .8 : 1) * dt;
    if ((f.state === 'kena' || f.state === 'pusing') && f.t >= f.wait) f.set('diam');
    if (f.state !== 'serang') { f.air = Math.max(0, f.air - dt * 14); return; }

    const m = MOVES[f.move], a = f.slow + m.start, b = a + m.hit;
    if (f.t < a && f.move === 'seruduk') f.face = o.x > f.x ? 1 : -1;
    if (f.t >= a && f.t < b) {
      if (m.count) while (f.shot < m.count && f.t >= a + f.shot * m.gap) this.cast(f, o, m, f.shot++);
      else if (Math.abs(o.x - f.x) > 1.1) f.x += f.face * m.step * dt;
      if (m.count) { /* proyektil dihitung di fly() */ }
      else if (m.multi) { f.tick -= dt; if (f.tick <= 0) { f.tick = m.multi; this.contact(f, o, m); } }
      else if (!f.landed && this.contact(f, o, m)) f.landed = true;
    }
    if (m.leap) {   // naik, melayang mengikuti lawan, lalu menghantam
      const k = f.t / a;
      f.air = k < .3 ? 0 : k < .55 ? (k - .3) / .25 * 6 : k < .88 ? 6 : Math.max(0, 6 * (1 - (k - .88) / .12));
      if (k > .5 && k < .9) f.x += (o.x - f.x) * Math.min(1, dt * 12);
    }
    if (m.finish && f.t >= b && !f.landed) { f.landed = true; this.contact(f, o, { ...m, dmg: m.finish, push: 9, stun: .55, heavy: true }); }
    if (f.state === 'serang' && f.t >= b + m.end) f.set('diam');
  }

  cast(f, o, m, i) {
    const s = { kind: f.move, from: f, m, dir: f.face, x: f.x + f.face * .8, y: 1.1, vx: 0, vy: 0, r: .75, t: 0, tick: 0 };
    if (f.move === 'sandal') { s.vx = f.face * 12; s.y = 1.35 - i * .2; }
    else if (f.move === 'bola') { s.vx = f.face * 8.5; s.r = 1; s.x = f.x + f.face * 1.1; }
    else if (f.move === 'naga') { s.vx = f.face * 9; s.r = 1.3; s.x = f.x - f.face * 4; s.multi = .1; s.y = 1.6; }
    else { s.x = o.x + (i % 4 ? (this.rnd() - .5) * 1.5 : 0); s.y = 5.5; s.vy = -9 - this.rnd() * 3; s.fall = true; }
    this.shots.push(s); this.emit('tembak', { s });
  }
  fly(dt) {
    for (const s of this.shots) {
      const o = s.from === this.me ? this.foe : this.me;
      s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.tick -= dt;
      const lag = (s.x - o.x) * s.dir;   // badan naga yang panjang ikut menghantam
      const near = (Math.abs(lag) < s.r || (s.kind === 'naga' && lag > 0 && lag < 6.5)) && (!s.fall || s.y < 1.7);
      if (near && s.tick <= 0) {
        if (s.multi) s.tick = s.multi; else s.dead = true;
        this.contact(s.from, o, { ...s.m, shot: s }); if (!s.multi) this.emit('pecah', { s });
      } else if (s.fall && s.y < .15) { s.dead = true; this.emit('pecah', { s }); }
      if (Math.abs(s.x) > 13) s.dead = true;
    }
    this.shots = this.shots.filter(s => !s.dead);
  }

  contact(f, o, m) {
    const d = (o.x - f.x) * f.face;
    if (o.state === 'ko' || o.state === 'berubah' || this.over || (!m.shot && !m.leap && (d < -.3 || d > m.reach)) || (m.leap && Math.abs(d) > m.reach) || o.air > 1) return false;
    const push = (m.leap ? Math.sign(o.x - f.x) || f.face : m.shot ? m.shot.dir : f.face) * m.push;
    const mine = f === this.me;
    let dmg = m.dmg * f.dmg;
    if (o.state === 'tangkis' && !m.skill) {
      if (o.guardAge < .2 && !mine) {          // tangkis pas waktunya: lawan pusing
        f.set('pusing'); f.wait = 1; f.vx = -f.face * 4;
        o.power = Math.min(1, o.power + .22); o.guard = 1;
        this.emit('sempurna', { f: o, o: f });
        return true;
      }
      o.guard -= dmg * (m.heavy ? .034 : .016); o.vx = f.face * m.push * .55;
      if (o.guard <= 0) { o.guard = 1; o.set('pusing'); o.wait = .9; this.plan = 'diam'; this.emit('jebol', { f: o }); return true; }
      o.hp = Math.max(1, o.hp - dmg * .12);
      this.emit('tahan', { f: o, o: f });
      return true;
    }
    if (o.state === 'pusing') dmg *= 1.25;
    if (o.armor > 0) dmg *= .5;
    o.hp -= dmg; f.power = Math.min(1, f.power + (m.skill ? 0 : dmg * (mine ? .0125 : .008))); o.power = Math.min(1, o.power + dmg * .007);
    f.hits++;
    if (mine) { this.combo++; this.comboT = 1.3; this.best = Math.max(this.best, this.combo); } else this.combo = 0;
    /* lawan bertubuh besar tidak goyah kena cakaran ringan saat sedang membanting */
    const tank = (o.spec.tough && o.state === 'serang' && !m.heavy) || (o.armor > 0 && !m.skill);
    if (o.hp <= 0) {
      o.hp = 0; o.set('ko'); o.vx = f.face * 9; this.over = mine ? 'menang' : 'kalah'; f.walk = 0;
      this.emit('ko', { f: o, o: f, dmg, heavy: true, move: m.shot ? m.shot.kind : f.move });
      return true;
    }
    if (!tank) { o.set('kena'); o.wait = m.stun; o.vx = push * (o.spec.tough ? .6 : 1); if (m.daze) { o.set('pusing'); o.wait = m.daze; } }
    this.emit('kena', { f: o, o: f, dmg, heavy: !!m.heavy || f.move === 'cakar3', move: m.shot ? m.shot.kind : f.move, multi: !!(m.multi || (m.shot && m.shot.multi)) });
    /* lawan yang dihajar terus akan melepaskan diri lalu membalas */
    if (mine && !m.skill && !tank && ++o.row >= this.spec.patience && o.hp > 0) {
      o.row = 0; o.armor = this.spec.rage; o.set('diam'); this.think = 9;
      this.start(o, this.spec.special && this.rnd() < .6 ? this.spec.special : this.rnd() < .45 ? 'tendang' : 'cakar1');
      this.emit('lepas', { f: o });
    }
    return true;
  }
}
/* point untuk beli outfit: makin kuat lawannya makin besar, plus bonus sisa darah */
export const reward = (level, hp) => Math.round([20, 30, 45, 70, 120][level % 5] * (1 + Math.floor(level / 5) * .5) + hp / 5);
/* darah dan tenaga yang dibawa ke lawan berikutnya */
export const carry = f => ({ hp: Math.min(100, f.me.hp + 45), power: f.me.power });
