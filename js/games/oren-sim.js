/* Oren vs Geng Kampung: jurus, lawan, dan aturan bertarung. Tanpa grafik, jadi bisa dites terpisah.
   Arena satu garis: x dari -WALL sampai WALL. Gerak: cakar, tendang, jurus, dan tangkis. */
import { random } from './drift-sim.js';

export const WALL = 5.6;
export const KICK_WAIT = 2.5;   // jeda tendangan pemain (detik)
export const SNACK = { heal: 22, every: 4, chance: .28, low: .5, max: 2, stay: 7 };   // Whiskas jatuh
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* start = ancang-ancang, hit = saat kena, end = pemulihan (detik) */
export const MOVES = {
  cakar1: { start: .08, hit: .07, end: .15, dmg: 5, reach: 1.55, push: 1.6, stun: .3, step: 2.2, next: 'cakar2' },
  cakar2: { start: .08, hit: .07, end: .16, dmg: 5, reach: 1.6, push: 1.8, stun: .32, step: 2.4, next: 'cakar3' },
  cakar3: { start: .12, hit: .08, end: .3, dmg: 9, reach: 1.7, push: 6, stun: .45, step: 3.2 },
  tendang: { start: .2, hit: .09, end: .3, dmg: 14, reach: 1.95, push: 7.5, stun: .5, step: 3, heavy: true },
  jurus: { start: .4, hit: .8, end: .35, dmg: 4.5, reach: 2.1, push: 1, stun: .35, step: 5.5, multi: .1, heavy: true },
  seruduk: { start: .62, hit: .4, end: .55, dmg: 19, reach: 1.35, push: 9, stun: .6, step: 11, heavy: true },
  banting: { start: .72, hit: .14, end: .6, dmg: 22, reach: 2.3, push: 8, stun: .65, step: 1.5, heavy: true }
};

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
      state: 'diam', t: 0, move: null, slow: 0, landed: false, tick: 0, power: 0, guardAge: 0, guard: 1, walk: 0, queue: null, queueT: 0, hits: 0, row: 0, armor: 0 });
  }
  get free() { return this.state === 'diam' || this.state === 'tangkis'; }
  set(state, t = 0) { this.state = state; this.t = t; if (state !== 'serang') this.move = null; }
  attack(name, slow = 0) { this.set('serang'); this.move = name; this.slow = slow; this.landed = false; this.tick = 0; }
}

export class Fight {
  constructor(level = 0, hp = 100, power = 0, seed = 1) {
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

  start(f, name) {
    if (f === this.me && name === 'tendang') { if (this.kick > 0) return false; this.kick = KICK_WAIT; }
    if (name === 'jurus') { if (f.power < 1) return false; f.power = 0; this.emit('jurus', { f }); }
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
    if (!this.over) { this.player(input, dt); this.brain(dt); }
    this.update(me, foe, dt); this.update(foe, me, dt);

    /* badan tidak boleh saling tembus */
    const gap = 1.05, d = foe.x - me.x;
    if (Math.abs(d) < gap && me.state !== 'ko' && foe.state !== 'ko') {
      const s = Math.sign(d) || 1, o = (gap - Math.abs(d)) / 2;
      me.x -= s * o; foe.x += s * o;
    }
    for (const f of [me, foe]) f.x = clamp(f.x, -WALL, WALL);
    if (Math.abs(foe.x - me.x) < gap - .01 && !this.over) { if (Math.abs(me.x) >= WALL) foe.x = me.x - Math.sign(me.x) * gap; else if (Math.abs(foe.x) >= WALL) me.x = foe.x - Math.sign(foe.x) * gap; }
    for (const [a, b] of [[me, foe], [foe, me]]) if (a.free) a.face = b.x > a.x ? 1 : -1;
  }

  /* Whiskas kadang jatuh di kiri, tengah, atau kanan; siapa cepat dia dapat */
  snack(dt) {
    const d = this.drop, m = this.me;
    if (!d) {
      if (this.over || this.dropped >= SNACK.max || (this.dropT -= dt) > 0) return;
      this.dropT = SNACK.every;
      if ((m.hp >= 95 && this.foe.hp >= this.foe.max * .95) || this.rnd() > (m.hp < 40 ? SNACK.low : SNACK.chance)) return;
      this.drop = { x: (Math.floor(this.rnd() * 3) - 1) * 3.6 + (this.rnd() - .5) * 1.6, y: 5, chase: this.rnd() < .85, vy: 0, t: SNACK.stay };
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
    if (f.state !== 'serang') return;

    const m = MOVES[f.move], a = f.slow + m.start, b = a + m.hit;
    if (f.t < a && f.move === 'seruduk') f.face = o.x > f.x ? 1 : -1;
    if (f.t >= a && f.t < b) {
      if (Math.abs(o.x - f.x) > 1.1) f.x += f.face * m.step * dt;
      if (m.multi) { f.tick -= dt; if (f.tick <= 0) { f.tick = m.multi; this.contact(f, o, m); } }
      else if (!f.landed && this.contact(f, o, m)) f.landed = true;
    }
    if (f.state === 'serang' && f.t >= b + m.end) f.set('diam');
  }

  contact(f, o, m) {
    const d = (o.x - f.x) * f.face;
    if (o.state === 'ko' || this.over || d < -.3 || d > m.reach) return false;
    const mine = f === this.me;
    let dmg = m.dmg * f.dmg;
    if (o.state === 'tangkis' && f.move !== 'jurus') {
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
    o.hp -= dmg; f.power = Math.min(1, f.power + (f.move === 'jurus' ? 0 : dmg * (mine ? .0125 : .008))); o.power = Math.min(1, o.power + dmg * .007);
    f.hits++;
    if (mine) { this.combo++; this.comboT = 1.3; this.best = Math.max(this.best, this.combo); } else this.combo = 0;
    /* lawan bertubuh besar tidak goyah kena cakaran ringan saat sedang membanting */
    const tank = (o.spec.tough && o.state === 'serang' && !m.heavy) || (o.armor > 0 && f.move !== 'jurus');
    if (o.hp <= 0) {
      o.hp = 0; o.set('ko'); o.vx = f.face * 9; this.over = mine ? 'menang' : 'kalah'; f.walk = 0;
      this.emit('ko', { f: o, o: f, dmg, heavy: true });
      return true;
    }
    if (!tank) { o.set('kena'); o.wait = m.stun; o.vx = f.face * m.push * (o.spec.tough ? .6 : 1); }
    this.emit('kena', { f: o, o: f, dmg, heavy: !!m.heavy || f.move === 'cakar3', move: f.move });
    /* lawan yang dihajar terus akan melepaskan diri lalu membalas */
    if (mine && f.move !== 'jurus' && !tank && ++o.row >= this.spec.patience && o.hp > 0) {
      o.row = 0; o.armor = this.spec.rage; o.set('diam'); this.think = 9;
      this.start(o, this.spec.special && this.rnd() < .6 ? this.spec.special : this.rnd() < .45 ? 'tendang' : 'cakar1');
      this.emit('lepas', { f: o });
    }
    return true;
  }
}
/* darah dan tenaga yang dibawa ke lawan berikutnya */
export const carry = f => ({ hp: Math.min(100, f.me.hp + 45), power: f.me.power });
