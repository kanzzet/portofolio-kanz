/* Drift Touge: jalan, fisika, dan aturan main. Tanpa grafik, jadi bisa dites terpisah.
   Mobil dihitung relatif terhadap jalan: s = jarak tempuh, x = geser ke kanan (meter),
   phi = arah laju terhadap jalan, beta = sudut badan mobil saat drift. */
export const SEG = 4, HALF = 5.6, LIMIT = HALF - 1, GATE = 600;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

export class Track {
  constructor(seed) {
    this.rnd = random(seed);
    this.pts = [{ x: 0, y: 0, z: 0, h: 0, k: 0 }];
    this.target = 0;
    this.left = 90;       // sisa panjang bagian ini
    this.wasCurve = false;
    this.count = 0;
  }
  next(h) {
    const r = this.rnd;
    if (this.wasCurve && r() < .55) {
      this.target = 0; this.left = 30 + r() * 70; this.wasCurve = false;
      return;
    }
    const kind = r(), hard = Math.min(1, this.count / 12);
    const radius = kind < .3 - hard * .12 ? 125 : kind < .7 - hard * .15 ? 78 : 50;
    // arah dipilih supaya jalan selalu maju dan tidak pernah memotong dirinya sendiri
    let dir = r() < .5 ? -1 : 1;
    if (Math.abs(h) > .35) dir = -Math.sign(h);
    const room = 1.15 - h * dir;
    const angle = Math.min(room, (radius === 50 ? 1.15 : .6) + r() * .8);
    this.target = dir / radius; this.left = angle * radius; this.wasCurve = true;
    this.count++;
  }
  ensure(i) {
    while (this.pts.length <= i) {
      const p = this.pts[this.pts.length - 1], n = this.pts.length;
      if (this.left <= 0) this.next(p.h);
      this.left -= SEG;
      const k = p.k + clamp(this.target - p.k, -.0042, .0042);
      const h = p.h + (p.k + k) / 2 * SEG, m = (p.h + h) / 2;
      const slope = .055 + Math.sin(n * .021) * .03 + Math.sin(n * .057) * .012;
      this.pts.push({ x: p.x + Math.sin(m) * SEG, y: p.y - slope * SEG, z: p.z - Math.cos(m) * SEG, h, k });
    }
    return this.pts[Math.max(0, i)];
  }
  at(s, off = 0, out = {}) {
    const f = Math.max(0, s) / SEG, i = Math.floor(f), t = f - i;
    const a = this.ensure(i), b = this.ensure(i + 1);
    const back = Math.min(0, s);   // sebelum garis start jalan dianggap lurus
    out.h = a.h + (b.h - a.h) * t;
    out.k = a.k + (b.k - a.k) * t;
    out.slope = (b.y - a.y) / SEG;
    out.x = a.x + (b.x - a.x) * t + Math.cos(out.h) * off;
    out.y = a.y + (b.y - a.y) * t + back * out.slope;
    out.z = a.z + (b.z - a.z) * t + Math.sin(out.h) * off - back;
    return out;
  }
}

export class Sim {
  constructor(seed = 1) {
    this.track = new Track(seed);
    this.rnd = random(seed + 99);
    Object.assign(this, {
      s: 10, x: -1.5, phi: 0, beta: 0, v: 0, st: 0, dir: 0,
      time: 30, gates: 0, score: 0, chain: 0, chainTime: 0, grace: 0, mult: 1,
      nitro: .35, boosting: false, close: false, cool: 0, over: false, best: 0, top: 0,
      cars: [], nextCar: 420, events: [], here: {}
    });
  }
  emit(type, value) { this.events.push({ type, value }); }

  bank() {
    if (this.chain >= 120) {
      const v = Math.round(this.chain);
      this.score += v; this.best = Math.max(this.best, v);
      this.emit('bank', v);
    }
    this.chain = this.chainTime = this.grace = 0; this.mult = 1;
  }

  crash(loss) {
    this.v *= 1 - loss;
    if (this.chain >= 120) this.emit('lost');
    this.chain = this.chainTime = this.grace = 0; this.mult = 1; this.dir = 0;
    this.cool = .7;
    this.emit('hit', loss);
  }

  step(input, dt) {
    const p = this.track.at(this.s, 0, this.here), go = !this.over;
    this.cool = Math.max(0, this.cool - dt);
    if (go && (this.time -= dt) <= 0) { this.time = 0; this.over = true; this.bank(); this.emit('over'); }

    const want = go ? input.steer : 0;
    this.st += (want - this.st) * Math.min(1, dt * 8);

    /* laju */
    this.boosting = go && input.nitro && this.nitro > 0 && this.v > 8;
    if (this.boosting) this.nitro = Math.max(0, this.nitro - dt * .4);
    const max = go ? (36 + Math.min(12, this.s / 500)) * (this.boosting ? 1.35 : 1) * (this.dir ? .92 : 1) : 0;
    this.v += (max - this.v) * dt * (this.boosting ? 1.1 : go ? .6 : .9);
    const v = Math.max(this.v, 1);
    this.top = Math.max(this.top, this.v);

    /* drift: tahan tombol sambil belok */
    if (go && input.drift && v > 16 && !this.cool) {
      if (!this.dir && Math.abs(this.st) > .25) { this.dir = Math.sign(this.st); this.emit('drift'); }
      else if (this.dir && this.st * this.dir < -.8 && p.k * this.dir < -.004) this.dir = -this.dir;   // tikungan S: banting ke arah lain
    } else this.dir = 0;

    let turn, lean;
    if (this.dir) {
      const into = this.st * this.dir;
      turn = this.dir * (.34 + .4 * into) * 34 / Math.max(v, 20) - this.phi * 1.5;
      lean = this.dir * (.46 + .26 * into);
    } else {
      turn = this.st * 16 / Math.max(v, 20);
      lean = this.st * .07;
    }
    turn += p.k * v * (this.dir ? .5 : .32);                              // sedikit bantuan ikut tikungan
    this.beta += (lean - this.beta) * Math.min(1, dt * (this.dir ? 5.5 : 4));
    this.phi += (turn - p.k * v) * dt;
    if (Math.abs(want) < .1 && !this.dir) this.phi -= this.phi * 1.6 * dt;
    this.phi = clamp(this.phi, -.8, .8);
    this.x += v * Math.sin(this.phi) * dt;
    this.s += this.v * Math.cos(this.phi) * dt / Math.max(.5, 1 - this.x * p.k);

    /* pagar */
    if (Math.abs(this.x) > LIMIT) {
      const side = Math.sign(this.x), into = Math.max(0, v * Math.sin(this.phi) * side);
      this.x = side * LIMIT;
      if (into > 4 && !this.cool) this.crash(clamp(.1 + into * .028, 0, .45));
      else this.v -= this.v * .35 * dt;
      this.phi = -side * Math.min(.1, into * .012);
    }

    /* skor drift */
    const sliding = this.dir && Math.abs(this.beta) > .24 && this.v > 15;
    this.close = !!sliding && LIMIT - Math.abs(this.x) < 1.2;
    if (sliding) {
      this.chainTime += dt; this.grace = 1.5;
      const m = Math.min(5, 1 + Math.floor(this.chainTime / 1.6));
      if (m > this.mult) { this.mult = m; this.emit('mult', m); }
      this.chain += this.v * Math.abs(this.beta) * 14 * dt * this.mult * (this.close ? 2 : 1);
      this.nitro = Math.min(1, this.nitro + dt * .15);
    } else if (this.grace > 0 && (this.grace -= dt) <= 0) this.bank();

    /* gerbang torii: tambah waktu */
    if (go && this.s >= (this.gates + 1) * GATE) {
      this.gates++;
      const add = Math.max(11, 16.5 - this.gates * .45);
      this.time += add;
      this.emit('gate', Math.round(add));
    }
    this.traffic(dt);
  }

  traffic(dt) {
    if (this.s + 230 > this.nextCar) {
      this.cars.push({ s: this.nextCar, x: this.rnd() < .5 ? -2.7 : 2.7, v: 13 + this.rnd() * 4, push: 0, done: false, id: this.nextCar });
      this.nextCar += Math.max(150, 330 - this.gates * 14) * (.7 + this.rnd() * .6);
    }
    for (const c of this.cars) {
      c.s += c.v * dt;
      if (c.push) c.x = clamp(c.x + c.push * dt, -LIMIT, LIMIT);
      const ds = c.s - this.s, dx = c.x - this.x;
      if (!c.done && Math.abs(ds) < 3.9 && Math.abs(dx) < 1.75) {
        c.done = true; c.push = (Math.sign(dx) || 1) * 2.5; c.v += 6;
        this.crash(.38);
        this.x = clamp(this.x - Math.sign(dx || 1) * .3, -LIMIT, LIMIT);
      } else if (!c.done && ds < -4) {
        c.done = true;
        if (!this.over && Math.abs(dx) < 3.1) { this.score += 500; this.nitro = Math.min(1, this.nitro + .15); this.emit('near', 500); }
      }
    }
    this.cars = this.cars.filter(c => c.s > this.s - 30);
  }
}
