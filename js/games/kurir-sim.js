/* Aturan Kurir Paket Kampung: motor, paket, lalu lintas, ayam, dan waktu. Tanpa Three.js. */
import { HALF, SEA, areaName, clamp, random } from './kurir-map.js?v=1';

export const MOTORS = [
  { key: 'bebek', name: 'Bebek Tua', note: 'Warisan bapak. Pelan tapi setia.', price: 0, max: 19, acc: 8.5, turn: 1, armor: 1, off: 0 },
  { key: 'matic', name: 'Matic Lincah', note: 'Belok enteng, cocok buat gang sempit.', price: 60000, max: 20.5, acc: 11, turn: 1.2, armor: 1, off: 0 },
  { key: 'trail', name: 'Trail Lumpur', note: 'Sawah dan pantai dilibas tanpa melambat.', price: 120000, max: 22, acc: 11, turn: 1.06, armor: .9, off: .86 },
  { key: 'klasik', name: 'Skuter Klasik', note: 'Empuk. Paket jauh lebih aman.', price: 180000, max: 21.5, acc: 10, turn: 1.12, armor: .55, off: 0 },
  { key: 'sport', name: 'Sport Ngebut', note: 'Paling kencang sekampung. Awas ayam.', price: 320000, max: 28, acc: 14, turn: 1.05, armor: 1.05, off: 0 }
];
/* frag = gampang rusak, pay = kali upah, time = kali tambahan waktu */
export const GOODS = [
  { key: 'biasa', tag: 'Biasa', color: '#ffd23f', frag: 1, pay: 1, time: 1, list: ['Paket baju', 'Sandal baru', 'Buku tulis', 'Panci gosong'] },
  { key: 'pecah', tag: 'Pecah belah', color: '#5cc7f2', frag: 1.9, pay: 1.7, time: 1.08, list: ['Piring cantik', 'Toples kaca', 'Guci warisan'] },
  { key: 'kilat', tag: 'Kilat', color: '#ff6a4a', frag: .8, pay: 1.6, time: .8, list: ['Obat pusing', 'Skripsi telat', 'Popok darurat'] },
  { key: 'kuah', tag: 'Berkuah', color: '#ff9f43', frag: 1, pay: 1.55, time: 1, spill: true, list: ['Bakso kuah', 'Soto panas', 'Es campur'] },
  { key: 'telur', tag: 'Rapuh banget', color: '#c79bff', frag: 2.8, pay: 2.3, time: 1.15, list: ['Telur sekilo', 'Kue ulang tahun'] }
];
const NAMES = ['Bu Tini', 'Pak RT', 'Mbak Sari', 'Mas Bejo', 'Bu Haji', 'Pak Slamet', 'Dek Putri', 'Bang Jaka', 'Nenek Ijah', 'Pak Kumis', 'Bu Lurah', 'Mas Gondrong'];
export const RULE = { start: 60, near: 5, slow: 7.5, cat: 5000, offers: 3 };
const CARS = { emak: { r: .62, v: 7.5 }, angkot: { r: 1.25, v: 9 }, gerobak: { r: .8, v: 1.6 } };

export class Kurir {
  constructor(map, { motor = 'bebek', free = false, seed = 1, cats = [] } = {}) {
    this.map = map; this.motor = MOTORS.find(m => m.key === motor); this.free = free; this.rnd = random(seed);
    const d = map.depot, p = map.at(map.edges[d.e], d.s);
    this.me = { x: d.x, z: d.z, h: Math.atan2(p.dx, p.dz), v: 0, st: 0, lean: 0, y: 0, vy: 0, fall: 0, safe: 0, ground: 'aspal' };
    this.time = RULE.start; this.clock = 0; this.money = 0; this.done = 0; this.streak = 0; this.best = 0; this.over = false;
    this.job = null; this.offers = []; this.events = []; this.area = ''; this.hitT = 0; this.cloth = 0; this.clothT = 0; this.hornT = 0; this.found = new Set(cats);
    this.cars = []; this.hens = []; this.path = null; this.pathT = 0;
    while (this.offers.length < RULE.offers) this.offer();
    for (let i = 0; i < 18; i++) this.cars.push(this.car({}, 25));
    for (let i = 0; i < 9; i++) { const at = this.spot(20, 120, e => e.kind !== 'raya'); for (let k = 0; k < 4; k++) this.hens.push(this.hen({ flock: i }, at)); }
    this.guide();
  }
  emit(type, data = {}) { this.events.push({ type, ...data }); }
  pick(a) { return a[Math.floor(this.rnd() * a.length)]; }
  far(o) { return Math.hypot(o.x - this.me.x, o.z - this.me.z); }

  /* ---------- Pesanan ---------- */
  offer() {
    const { homes, route } = this.map, taken = this.offers.map(o => o.from);
    let from, to, len;
    for (let q = 0; q < 200; q++) { from = this.pick(homes); const d = this.far(from); if (!taken.includes(from) && d > 28 + this.offers.length * 25 && d < 120 + this.offers.length * 60 + q) break; }
    for (let q = 0; q < 200; q++) { to = this.pick(homes); const d = Math.hypot(to.x - from.x, to.z - from.z); if (d > 110 && d < 330 + this.done * 18) break; }
    len = route(from, to).len;
    const n = this.done + this.offers.length, good = n < 1 ? GOODS[0] : this.pick(GOODS.slice(0, clamp(2 + this.done, 2, GOODS.length)));
    this.offers.push({ from, to, len, good, item: this.pick(good.list), who: this.pick(NAMES), pay: Math.round((3000 + len * 24) * good.pay / 500) * 500, hp: 100 });
  }
  take(o) {
    this.job = o; this.offers = [];
    const add = this.free ? 0 : Math.round((5 + o.len / 10.5) * o.good.time * Math.max(.5, 1 - this.done * .055));
    this.time += add; this.pathT = 0; this.emit('ambil', { o, add });
  }
  finish() {
    const o = this.job, neat = o.hp >= 85;
    this.streak = neat ? this.streak + 1 : 0; this.done++; this.job = null;
    const bonus = Math.min(.5, Math.max(0, this.streak - 1) * .1), pay = Math.round(o.pay * (.4 + .6 * o.hp / 100) * (1 + bonus) * (this.free ? .5 : 1) / 500) * 500, add = this.free ? 0 : Math.round(14 * Math.max(.5, 1 - this.done * .055));
    this.money += pay; this.time += add; this.best = Math.max(this.best, this.streak);
    while (this.offers.length < RULE.offers) this.offer();
    this.pathT = 0; this.emit('antar', { o, pay, add, neat });
  }
  damage(k) {
    const o = this.job; if (!o || k <= 0) return;
    o.hp = Math.max(0, o.hp - k * o.good.frag * this.motor.armor);
    if (o.hp <= 0) { this.job = null; this.streak = 0; while (this.offers.length < RULE.offers) this.offer(); this.pathT = 0; this.emit('ancur', { o }); }
  }
  /* rute ke tujuan, atau ke pesanan terdekat */
  guide() {
    const here = this.map.nearest(this.me.x, this.me.z);
    const goal = this.job ? this.job.to : [...this.offers].sort((a, b) => this.far(a.from) - this.far(b.from))[0].from;
    this.goal = goal; this.path = this.map.route(here, goal); this.pathT = .45;
  }

  /* ---------- Langkah ---------- */
  step(input, dt) {
    const me = this.me, M = this.motor, map = this.map;
    if (this.over) return;
    this.clock += dt; for (const k of ['hitT', 'cloth', 'clothT', 'hornT']) this[k] = Math.max(0, this[k] - dt);
    me.safe = Math.max(0, me.safe - dt);
    if (!this.free && (this.time -= dt) <= 0) { this.time = 0; this.over = true; this.emit('habis'); return; }
    if ((this.pathT -= dt) <= 0) this.guide();

    if (me.fall > 0) { me.fall -= dt; me.v *= Math.exp(-dt * 3.2); if (me.fall <= 0) { me.fall = 0; me.v = 0; me.safe = 1.6; this.emit('bangun'); } }
    else {
      const g = map.ground(me.x, me.z), k = g.t === 'air' ? g.k : Math.max(g.k, M.off), max = M.max * k;
      if (g.t === 'air') { this.damage(dt * 9); if (me.ground !== 'air') this.emit('byur'); }
      me.ground = g.t;
      me.st += (clamp(input.steer || 0, -1, 1) - me.st) * Math.min(1, dt * 7.5);
      if (input.brake) me.v = me.v > .4 ? me.v - 21 * dt : Math.max(-3.5, me.v - 7 * dt);
      else if (input.gas) me.v += me.v < 0 ? 16 * dt : M.acc * Math.max(0, 1 - (me.v / max) ** 2) * dt;
      else me.v -= Math.sign(me.v) * Math.min(Math.abs(me.v), (1.2 + Math.abs(me.v) * .35) * dt);
      if (me.v > max) me.v -= (me.v - max) * Math.min(1, dt * 2.6);
      const s = Math.abs(me.v), turn = me.st * 2.45 * M.turn * Math.min(1, s / 3.5) / (1 + s / 21);
      me.h -= turn * Math.sign(me.v) * dt * (me.y > .1 ? .3 : 1);
      if (this.job && this.job.good.spill && s > 11 && Math.abs(me.st) > .8) this.damage((s - 11) * .55 * dt);
    }
    const want = me.fall > 0 ? 1.35 * (me.side || 1) : me.st * Math.min(1, Math.abs(me.v) / 13) * .58;
    me.lean += (want - me.lean) * Math.min(1, dt * 9);
    me.x += Math.sin(me.h) * me.v * dt; me.z += Math.cos(me.h) * me.v * dt;
    me.vy -= 17 * dt; me.y += me.vy * dt; if (me.y <= 0) { if (me.vy < -3) this.emit('mendarat'); me.y = 0; me.vy = 0; }
    me.x = clamp(me.x, -HALF + 2, HALF - 2); me.z = clamp(me.z, -HALF + 2, SEA + 5);

    this.walls(); this.road(dt); this.traffic(dt); this.flock(dt);
    if (input.horn && this.hornT <= 0) { this.hornT = .5; this.emit('klakson'); }

    const spot = this.job ? this.job.to : null;
    if (me.fall <= 0 && Math.abs(me.v) < RULE.slow) {
      if (spot) { if (this.far(spot) < RULE.near) this.finish(); }
      else { const o = this.offers.find(q => this.far(q.from) < RULE.near); if (o) this.take(o); }
    }
    map.cats.forEach((c, i) => { if (!this.found.has(i) && this.far(c) < 3.2) { this.found.add(i); this.money += RULE.cat; this.emit('oren', { i }); } });
    const a = areaName(me.x, me.z); if (a !== this.area) { this.area = a; this.emit('daerah', { name: a }); }
  }
  crash(hit, soft) {
    const me = this.me;
    if (hit > (soft ? 8 : 11) && me.safe <= 0) { me.fall = 1.35; me.side = me.st < 0 ? -1 : 1; me.v *= .35; this.damage(16 + hit * .8); this.streak = 0; this.emit('jatuh', { hit }); }
    else if (hit > 3 && this.hitT <= 0) { this.hitT = .5; this.damage(hit * .9); this.emit('gesek', { hit }); }
  }
  walls() {
    const me = this.me, R = .5;
    for (const o of this.map.near(me.x, me.z)) {
      const t = this.map.touch(o, me.x, me.z); if (t.d >= R) continue;
      const vx = Math.sin(me.h) * me.v, vz = Math.cos(me.h) * me.v, into = -(vx * t.nx + vz * t.nz);
      me.x += t.nx * (R - t.d); me.z += t.nz * (R - t.d);
      if (into <= 0) continue;
      const share = into / (Math.abs(me.v) || 1); this.crash(into, false);
      me.v *= 1 - share * .85;
      if (me.v > 1 && share < .85) { const s = Math.sin(me.h) * t.nz - Math.cos(me.h) * t.nx; me.h -= Math.sign(s) * share * .12 * -1; }   // meluncur di sepanjang tembok
      else if (share > .85 && me.v >= 0 && me.fall <= 0) me.v = -1.2;
    }
  }
  road() {
    const me = this.me, v = Math.abs(me.v); if (me.y > .05) return;
    const over = (o, half) => { const dx = me.x - o.x, dz = me.z - o.z; return Math.abs(dx * Math.sin(o.a) + dz * Math.cos(o.a)) < half && Math.abs(dx * Math.cos(o.a) - dz * Math.sin(o.a)) < o.w / 2 + .6; };
    if (this.lastBump && !over(this.lastBump, 1.2)) this.lastBump = null;
    if (!this.lastBump) for (const b of this.map.bumps) if (over(b, .55)) { this.lastBump = b; if (v > 7) { me.vy = Math.min(4.6, v * .23); this.damage((v - 7) * 1.25); this.emit('poldur', { v }); } break; }
    if (this.hitT <= 0) for (const h of this.map.holes) if (Math.abs(h.x - me.x) < 1.3 && Math.hypot(h.x - me.x, h.z - me.z) < h.r + .15 && v > 5) { this.hitT = .6; me.vy = 1.6; me.v *= .82; this.damage(4 + v * .25); this.emit('lubang'); break; }
    if (this.clothT <= 0 && v > 3) for (const c of this.map.cloths) if (over(c, .6)) { this.cloth = 1.5; this.clothT = 5; this.emit('jemuran'); break; }
  }

  /* ---------- Pengguna jalan lain ---------- */
  spot(min, max, ok = () => true) {
    const { edges, at } = this.map; let e, s, p;
    for (let q = 0; q < 80; q++) { e = this.pick(edges); s = this.rnd() * e.len; p = at(e, s); const d = this.far(p); if (ok(e) && d > min && d < max + q * 2) break; }
    return { e, s, x: p.x, z: p.z };
  }
  car(c, min) {
    const r = this.rnd(), t = r < .55 ? 'emak' : r < .85 ? 'angkot' : 'gerobak', p = this.spot(min, 165, e => t === 'emak' || (t === 'angkot' ? e.kind === 'raya' : e.kind !== 'tanah'));
    const dir = this.rnd() < .5 ? 1 : -1, q = this.map.at(p.e, p.s), off = p.e.w * .24;
    return Object.assign(c, { t, r: CARS[t].r, e: p.e, s: p.s, dir, v: CARS[t].v, x: q.x + q.dz * off * dir, z: q.z - q.dx * off * dir, h: Math.atan2(q.dx * dir, q.dz * dir), next: null, sein: 0, stop: 0, tint: this.rnd(), close: 0, shock: 0 });
  }
  traffic(dt) {
    const me = this.me, { at, edges, nodes } = this.map;
    for (const c of this.cars) {
      const d = this.far(c); if (d > 185) { this.car(c, 95); continue; }
      const left = c.dir > 0 ? c.e.len - c.s : c.s, end = c.dir > 0 ? c.e.b : c.e.a;
      if (left < 17 && !c.next) {   // pilih belokan; emak-emak kadang salah sein
        const out = nodes[end].out.map(i => edges[i]).filter(e => e !== c.e && (c.t === 'emak' || (c.t === 'angkot' ? e.kind === 'raya' : e.kind !== 'tanah')));
        const n = c.next = out.length ? this.pick(out) : c.e, a = at(n, n.a === end ? 2 : n.len - 2), k = n.a === end ? 1 : -1, side = Math.cos(c.h) * a.dx * k - Math.sin(c.h) * a.dz * k;
        c.sein = Math.abs(side) > .5 ? Math.sign(side) * (c.t === 'emak' && this.rnd() < .45 ? -1 : 1) : 0;   // + = kiri
      }
      if (c.t === 'angkot' && !c.stop && this.rnd() < dt * .05) c.stop = 2.6;   // ngetem mendadak
      c.stop = Math.max(0, c.stop - dt); c.shock = Math.max(0, c.shock - dt);
      const ax = me.x - c.x, az = me.z - c.z, ahead = ax * Math.sin(c.h) + az * Math.cos(c.h), wide = Math.abs(ax * Math.cos(c.h) - az * Math.sin(c.h));
      const block = ahead > 0 && ahead < 5.5 && wide < 1.5, want = c.stop > .1 || c.shock > 0 || block ? 0 : CARS[c.t].v * (left < 8 ? .7 : 1);
      c.v += clamp(want - c.v, -12 * dt, 5 * dt); c.s += c.v * c.dir * dt;
      if (c.s > c.e.len || c.s < 0) { const n = c.next || c.e; if (n === c.e) c.dir *= -1; else { c.dir = n.a === end ? 1 : -1; c.e = n; } c.s = c.dir > 0 ? 0 : c.e.len; c.next = null; c.sein = 0; }
      const p = at(c.e, c.s), off = c.e.w * .24 * c.dir, tx = p.x + p.dz * off, tz = p.z - p.dx * off, ox = c.x, oz = c.z, f = Math.min(1, dt * 4.5);
      c.x += (tx - c.x) * f; c.z += (tz - c.z) * f;
      if (c.v > .5 && Math.hypot(c.x - ox, c.z - oz) > .002) { let a = Math.atan2(c.x - ox, c.z - oz) - c.h; a = Math.atan2(Math.sin(a), Math.cos(a)); c.h += a * Math.min(1, dt * 8); }
      const R = c.r + .5, fx = Math.sin(c.h), fz = Math.cos(c.h), len = c.t === 'angkot' ? 1.1 : c.t === 'emak' ? .5 : .4, u = clamp((me.x - c.x) * fx + (me.z - c.z) * fz, -len, len), qx = me.x - c.x - fx * u, qz = me.z - c.z - fz * u, q = Math.hypot(qx, qz) || .01;
      if (q < R) {
        const nx = qx / q, nz = qz / q, into = -((Math.sin(me.h) * me.v - fx * c.v) * nx + (Math.cos(me.h) * me.v - fz * c.v) * nz);
        me.x += nx * (R - q); me.z += nz * (R - q); c.shock = 1.6;
        if (into > 0) { if (me.fall <= 0) this.crash(into, true); me.v *= .6; c.close = 2; if (into > 3) this.emit('tabrak', { c }); }
      } else if (q < R + 1 && me.v > 12 && c.close <= 0 && me.fall <= 0) { c.close = 3; this.near = c; }
      else if (this.near === c && q > R + 2) { this.near = null; if (me.fall <= 0 && me.v > 9) { this.money += 500; this.emit('nyelip'); } }
      c.close = Math.max(0, c.close - dt);
    }
  }
  hen(h, p) { return Object.assign(h, { x: p.x + (this.rnd() - .5) * 5, z: p.z + (this.rnd() - .5) * 5, h: this.rnd() * 6.3, y: 0, vy: 0, v: 0, t: this.rnd() * 2, run: 0, tint: this.rnd() }); }
  flock(dt) {
    const me = this.me, s = Math.abs(me.v);
    for (let i = 0; i < this.hens.length; i += 4) if (this.far(this.hens[i]) > 135) { const p = this.spot(60, 115, e => e.kind !== 'raya'); for (let k = 0; k < 4; k++) this.hen(this.hens[i + k], p); }
    for (const h of this.hens) {
      const dx = h.x - me.x, dz = h.z - me.z, d = Math.hypot(dx, dz) || .01;
      if ((d < 2.5 + s * .22 || (this.hornT > .4 && d < 24)) && h.run <= 0) { h.run = 1.1 + this.rnd() * .6; h.h = Math.atan2(dx, dz) + (this.rnd() - .5) * 1.8; }
      if (h.run > 0) { h.run -= dt; h.v = 5.2; } else if ((h.t -= dt) <= 0) { h.t = 1 + this.rnd() * 2.5; h.v = this.rnd() < .5 ? .7 : 0; h.h += (this.rnd() - .5) * 2.4; }
      const nx = h.x + Math.sin(h.h) * h.v * dt, nz = h.z + Math.cos(h.h) * h.v * dt;
      if (this.map.near(nx, nz).some(o => this.map.touch(o, nx, nz).d < .3)) h.h += 2; else { h.x = nx; h.z = nz; }
      h.vy -= 13 * dt; h.y = Math.max(0, h.y + h.vy * dt); if (!h.y) h.vy = 0;
      if (d < .75 && h.y < .8 && s > 4 && me.y < .6 && !(h.hit > this.clock)) { h.hit = this.clock + 2; h.vy = 6; h.run = 2; me.v *= .86; this.damage(4); this.emit('ayam', { x: h.x, z: h.z }); }
    }
  }
}
