/* Mesin Capit: canvas + fisika bola (Verlet).
   Lebar dunia selalu 320 unit, tingginya mengikuti kotak kaca di layar.
   Urutan capit: idle > down > close > up > carry > release > back > idle */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);

  const QUOTES = [
    ['Balas dendam terbaik adalah menjadikan dirimu jauh lebih baik.', 'Ali bin Abi Thalib'],
    ['Kita lebih sering menderita dalam imajinasi daripada dalam kenyataan.', 'Seneca'],
    ['Imajinasi lebih penting daripada sekadar pengetahuan.', 'Albert Einstein'],
    ['Hanya dalam kegelapan pekat kamu bisa melihat bintang-bintang bersinar.', 'Martin Luther King Jr.'],
    ['Pendidikan adalah senjata paling ampuh untuk mengubah dunia.', 'Nelson Mandela'],
    ['Waktu adalah koin hidupmu. Jangan biarkan orang lain menghabiskannya untukmu.', 'Carl Sandburg'],
    ['Kemarin saya pintar, maka saya ingin mengubah dunia. Hari ini saya bijak, maka saya mengubah diri saya sendiri.', 'Jalaluddin Rumi'],
    ['Satu-satunya kebijaksanaan sejati adalah menyadari bahwa kamu tidak mengetahui apa-apa.', 'Socrates'],
    ['Bukan kemewahan yang membuat kita bahagia, melainkan ketenangan jiwa.', 'Epictetus'],
    ['Hidup yang tidak pernah diuji adalah hidup yang tidak layak dijalani.', 'Plato'],
    ['Kesabaran itu pahit pada awalnya, namun sangat manis pada akhirnya.', 'Aristoteles'],
    ['Sebuah perjalanan ribuan mil selalu diawali dengan satu langkah kecil.', 'Lao Tzu'],
    ['Jatuh tujuh kali, bangun delapan kali.', 'Pepatah Jepang'],
    ['Monyet pun bisa jatuh dari pohon.', 'Pepatah Jepang'],
    ['Setetes demi setetes, air bisa melubangi batu.', 'Pepatah Jepang'],
    ['Katak di dalam sumur tidak mengenal lautan luas.', 'Pepatah Jepang'],
    ['Bertanya itu malu sesaat, tidak bertanya itu malu seumur hidup.', 'Pepatah Jepang'],
    ['Berakit-rakit ke hulu, berenang-renang ke tepian. Bersakit-sakit dahulu, bersenang-senang kemudian.', 'Peribahasa Indonesia'],
    ['Sedikit demi sedikit, lama-lama menjadi bukit.', 'Peribahasa Indonesia'],
    ['Di mana ada kemauan, di situ ada jalan.', 'Peribahasa Indonesia'],
    ['Tak ada gading yang tak retak.', 'Peribahasa Indonesia'],
    ['Sambil menyelam minum air.', 'Peribahasa Indonesia'],
    ['Haram manyarah, waja sampai kaputing.', 'Semboyan Banjar'],
    ['Siapa yang bersungguh-sungguh, dia akan berhasil.', 'Pepatah Arab']
  ];
  const COLORS = ['#e0452b', '#f2b51d', '#6fae3a', '#3b9ad0', '#ee7fa5'];

  const W = 320, R = 18, COUNT = 13, REFILL_AT = 5;
  const WALL_X = 68, WALL_W = 6, WALL_H = 92, CHUTE_X = 34;
  const MIN_X = WALL_X + WALL_W + R, MAX_X = W - R;
  const REST_Y = 62, GRAB = 36;      // jarak badan capit ke titik genggam
  const REACH = 18, SURE = 8;        // selisih <= SURE pasti kuat, sampai REACH bisa lepas
  const STEP = 1 / 120;

  const cv = $('claw-canvas'), ctx = cv.getContext('2d');
  let H = 400, scale = 1, sprites = [], back = null;
  let balls = [], sparks = [];
  let claw = { x: 200, y: REST_Y, v: 0, open: 1, ang: 0, spin: 0 };
  let state = 'idle', clock = 0, held = null, slipAt = Infinity, carried = 0;
  let dir = 0, dragX = null, running = false, raf = 0, last = 0, spare = 0;

  /* ---------- Simpanan ---------- */
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* mode privat */ } };
  const saved = read('claw-owned', []);
  let owned = Array.isArray(saved) ? saved.filter(i => QUOTES[i]) : [];
  let soundOn = read('claw-sound', true) !== false;

  /* ---------- Suara ---------- */
  let ac = null;
  function tone(freq, len, at = 0, type = 'triangle', vol = .12) {
    if (!soundOn) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(.001, t + len);
      o.connect(g).connect(ac.destination);
      o.start(t); o.stop(t + len);
    } catch { /* tanpa suara pun tetap bisa main */ }
  }
  const buzz = p => { if (navigator.vibrate) navigator.vibrate(p); };
  const say = t => { $('claw-msg').textContent = t; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- Bola ---------- */
  function addBall(i) {
    const x = MIN_X + Math.random() * (MAX_X - MIN_X), y = -R - i * (R * 2 + 4);
    balls.push({ x, y, px: x, py: y, a: Math.random() * 6, c: Math.floor(Math.random() * COLORS.length) });
  }
  const fill = () => { for (let i = 0; balls.length < COUNT; i++) addBall(i); };

  function push(b, nx, ny, depth) {
    b.x += nx * depth; b.y += ny * depth;
    // gesekan: kurangi kecepatan sejajar permukaan
    const vx = b.x - b.px, vy = b.y - b.py, t = -vx * ny + vy * nx;
    b.px += -ny * t * .06; b.py += nx * t * .06;
  }

  function hitWall(b) {
    const top = H - WALL_H;
    const qx = clamp(b.x, WALL_X, WALL_X + WALL_W), qy = Math.max(b.y, top);
    const dx = b.x - qx, dy = b.y - qy, d = Math.hypot(dx, dy);
    if (d >= R) return;
    if (d > .001) push(b, dx / d, dy / d, R - d);
    else push(b, b.px < WALL_X + WALL_W / 2 ? -1 : 1, 0, R);
    if (b.y < top && Math.abs(b.x - WALL_X - WALL_W / 2) < 3) b.x += .3;
  }

  function physics() {
    for (const b of balls) {
      if (b === held) continue;
      let vx = (b.x - b.px) * .998, vy = (b.y - b.py) * .998;
      if (Math.abs(vx) < .004) vx = 0;
      b.px = b.x; b.py = b.y;
      b.x += vx; b.y += Math.min(vy + 1000 * STEP * STEP, 6);
      b.a += vx / R;
    }
    for (let k = 0; k < 6; k++) {
      for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
        const a = balls[i], b = balls[j];
        let dx = b.x - a.x, dy = b.y - a.y;
        const d2 = dx * dx + dy * dy;
        if (d2 >= 4 * R * R) continue;
        const d = Math.sqrt(d2) || .01, over = 2 * R - d;
        dx /= d; dy /= d;
        if (a === held) push(b, dx, dy, over);
        else if (b === held) push(a, -dx, -dy, over);
        else { push(a, -dx, -dy, over / 2); push(b, dx, dy, over / 2); }
      }
      for (const b of balls) {
        if (b === held) continue;
        if (b.x < R) push(b, 1, 0, R - b.x);
        if (b.x > W - R) push(b, -1, 0, b.x - W + R);
        if (b.x > WALL_X && b.y > H - R) push(b, 0, -1, b.y - H + R);
        if (b.free) hitWall(b);
        else if (b.x < MIN_X) push(b, 1, 0, MIN_X - b.x);   // hanya kapsul yang pernah dicapit bisa lewat sekat
      }
    }
  }

  /* ---------- Capit ---------- */
  const grip = () => ({ x: claw.x + Math.sin(claw.ang) * GRAB, y: claw.y + Math.cos(claw.ang) * GRAB });
  function go(s) { state = s; clock = 0; $('claw-drop').disabled = s !== 'idle'; }

  function letGo() {
    const b = held;
    held = null;
    if (b) { b.px = b.x - claw.v * STEP; b.py = b.y; }
  }

  function moveTo(x, speed) {
    claw.v += (clamp((x - claw.x) * 7, -speed, speed) - claw.v) * .08;
    return Math.abs(x - claw.x) < 1.5;
  }

  function drop() {
    if (state !== 'idle') return;
    dir = 0; dragX = null;
    go('down');
    say('Turun...');
    tone(330, .12); buzz(12);
  }

  function machine() {
    clock += STEP;
    if (state === 'idle') {
      const want = dragX !== null ? clamp((dragX - claw.x) * 9, -260, 260) : dir * 150;
      claw.v += (want - claw.v) * .12;
    } else if (state === 'down') {
      claw.v *= .8;
      claw.y += 190 * STEP;
      const y = claw.y + GRAB;
      const hit = balls.find(b => Math.abs(b.x - claw.x) <= REACH && y >= b.y - 1 && y <= b.y + R);
      if (hit || y >= H - R) {
        const off = hit ? Math.abs(hit.x - claw.x) : 0;
        held = hit || null;
        if (hit) hit.free = true;
        slipAt = hit && Math.random() < clamp((off - SURE) / (REACH - SURE), 0, 1) * .85 ? .25 + Math.random() * .9 : Infinity;
        carried = 0;
        go('close');
        tone(hit ? 520 : 200, .1, 0, 'square', .05);
      }
    } else if (state === 'close') {
      claw.open = Math.max(held ? .3 : 0, claw.open - STEP * 3.2);
      if (clock > .4) { go('up'); if (held) say('Kena! Semoga nggak lepas...'); }
    } else if (state === 'up') {
      claw.y = Math.max(REST_Y, claw.y - 170 * STEP);
      if (claw.y === REST_Y) {
        if (held) go('carry');
        else { say(slipAt === -1 ? 'Yah, lepas! Coba lebih ke tengah.' : 'Zonk! Belum kena kapsul.'); tone(170, .3); go('back'); }
      }
    } else if (state === 'carry') {
      if (!held) { say('Yah, lepas! Coba lebih ke tengah.'); go('back'); }
      else if (moveTo(CHUTE_X, 150) && Math.abs(claw.ang) < .05) { letGo(); go('release'); }
    } else if (state === 'release') {
      claw.v *= .8;
      claw.open = Math.min(1, claw.open + STEP * 5);
      if (clock > .8) go('back');
    } else if (state === 'back') {
      claw.open = Math.min(1, claw.open + STEP * 3);
      if (moveTo(200, 210)) {
        if (balls.length <= REFILL_AT) { fill(); say('Kapsul diisi ulang!'); }
        for (const b of balls) if (b.x >= MIN_X - 1) b.free = false;
        go('idle'); }
    }

    if (held && (state === 'up' || state === 'carry')) {
      carried += STEP;
      if (carried > slipAt) { letGo(); slipAt = -1; tone(240, .25, 0, 'sawtooth', .05); buzz(40); }
    }

    const before = claw.v;
    claw.x += claw.v * STEP;
    const x = clamp(claw.x, state === 'idle' ? MIN_X : CHUTE_X, MAX_X);
    if (x !== claw.x) { claw.x = x; claw.v = 0; }
    // ayunan kabel
    claw.spin += (-claw.ang * 70 - claw.spin * 7 - before * .035) * STEP;
    claw.ang += claw.spin * STEP;

    if (held) {
      const g = grip();
      held.x += (g.x - held.x) * .12; held.y += (g.y - held.y) * .12;
      held.px = held.x; held.py = held.y;
    }
  }

  function collect() {
    for (const b of balls) if (b !== held && b.y > H + R * 1.6) {
      balls.splice(balls.indexOf(b), 1);
      win(b);
      return;
    }
  }

  function win(b) {
    const fresh = QUOTES.map((_, i) => i).filter(i => !owned.includes(i));
    const pool = fresh.length ? fresh : QUOTES.map((_, i) => i);
    const id = pool[Math.floor(Math.random() * pool.length)];
    if (fresh.length) { owned.push(id); write('claw-owned', owned); }
    count();
    [523, 659, 784, 1047].forEach((f, i) => tone(f, .22, i * .09));
    buzz([30, 40, 60]);
    for (let i = 0; i < 26; i++) sparks.push({ x: CHUTE_X, y: H - 20, vx: (Math.random() - .5) * 190, vy: -170 - Math.random() * 230, t: 1, c: COLORS[i % COLORS.length] });
    say('Dapat!');
    $('prize-tag').textContent = !fresh.length ? 'Koleksimu sudah lengkap' : fresh.length === 1 ? 'Quote terakhir, koleksi lengkap!' : 'Quote baru';
    $('prize-text').textContent = QUOTES[id][0];
    $('prize-by').textContent = QUOTES[id][1];
    $('claw-prize').style.setProperty('--cap', COLORS[b.c]);
    setTimeout(() => {
      if (!running || $('claw-prize').open) return;
      $('claw-book').close();
      $('claw-prize').showModal();
    }, 450);
  }

  /* ---------- Gambar ---------- */
  function shade(hex, k) {
    const n = parseInt(hex.slice(1), 16);
    return 'rgb(' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)).join() + ')';
  }

  function sprite(color) {
    const c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = c.height = Math.ceil((R * 2 + 4) * scale);
    g.scale(scale, scale); g.translate(R + 2, R + 2);
    // tutup bening dengan gulungan kertas di dalamnya
    g.fillStyle = '#d5ebe3'; g.beginPath(); g.arc(0, 0, R, Math.PI, 0); g.fill();
    g.fillStyle = '#fbf8ec'; g.fillRect(-9, -9, 18, 9);
    g.fillStyle = '#d93a20'; g.fillRect(-2, -9, 4, 9);
    g.fillStyle = '#ffffff55'; g.beginPath(); g.arc(0, 0, R, Math.PI, 0); g.fill();
    // mangkuk berwarna
    const f = g.createLinearGradient(0, 0, 0, R);
    f.addColorStop(0, shade(color, .12)); f.addColorStop(1, shade(color, -.3));
    g.fillStyle = f; g.beginPath(); g.arc(0, 0, R, 0, Math.PI); g.fill();
    g.fillStyle = shade(color, -.35); g.fillRect(-R, -1.5, R * 2, 3);
    g.strokeStyle = '#06151155'; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, R - .5, 0, 7); g.stroke();
    return c;
  }

  function backdrop() {
    const c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = cv.width; c.height = cv.height; g.scale(scale, scale);
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#0f3b38'); sky.addColorStop(1, '#4f8f78');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    g.fillStyle = '#f4f1c9'; g.beginPath(); g.arc(238, H * .36, 34, 0, 7); g.fill();
    const hill = (col, y, a, b) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); g.lineTo(0, y); g.bezierCurveTo(90, y - a, 190, y + b, W, y - a * .6); g.lineTo(W, H); g.fill(); };
    hill('#3c7a67', H * .58, 60, 40);
    hill('#28604f', H * .72, 20, -50);
    hill('#184438', H * .86, 40, 20);
    // lubang hadiah
    g.fillStyle = '#071411'; g.fillRect(0, H - WALL_H + 14, WALL_X, WALL_H);
    g.fillStyle = '#d9f07f'; g.textAlign = 'center'; g.font = '700 13px "Plus Jakarta Sans", sans-serif';
    g.fillText('Hadiah', WALL_X / 2, H - WALL_H + 36);
    g.strokeStyle = '#d9f07f'; g.lineWidth = 3; g.lineCap = g.lineJoin = 'round';
    g.beginPath(); g.moveTo(WALL_X / 2 - 8, H - 34); g.lineTo(WALL_X / 2, H - 26); g.lineTo(WALL_X / 2 + 8, H - 34); g.stroke();
    return c;
  }

  function arm(side) {
    ctx.save();
    ctx.translate(side * 9, 9);
    ctx.rotate(side * (.1 - claw.open * .5));
    ctx.scale(side, 1);
    const path = () => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(19, 8, 17, 27); ctx.quadraticCurveTo(15, 39, 3, 45); };
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.strokeStyle = '#5b6b68'; ctx.lineWidth = 7; path(); ctx.stroke();
    ctx.strokeStyle = '#e9f0ed'; ctx.lineWidth = 3.6; path(); ctx.stroke();
    ctx.restore();
  }

  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(back, 0, 0);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);

    if (state === 'idle') {   // garis bantu bidikan
      ctx.strokeStyle = '#ffffff80'; ctx.lineWidth = 2; ctx.setLineDash([3, 8]);
      ctx.beginPath(); ctx.moveTo(claw.x, REST_Y + GRAB + 18); ctx.lineTo(claw.x, H - 4); ctx.stroke();
      ctx.setLineDash([]);
    }

    const size = R * 2 + 4;
    for (const b of balls) {
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a);
      ctx.drawImage(sprites[b.c], -size / 2, -size / 2, size, size);
      ctx.restore();
      ctx.fillStyle = '#ffffffb0';   // kilau tetap dari kiri atas
      ctx.beginPath(); ctx.ellipse(b.x - 7, b.y - 9, 4.5, 2.6, -.7, 0, 7); ctx.fill();
    }

    // sekat kaca
    ctx.fillStyle = '#dff3ea40'; ctx.fillRect(0, H - WALL_H, WALL_X, WALL_H);
    ctx.fillStyle = '#e6f4ee'; ctx.fillRect(WALL_X, H - WALL_H, WALL_W, WALL_H);
    ctx.fillStyle = '#9dbfb2'; ctx.fillRect(WALL_X + WALL_W - 2, H - WALL_H, 2, WALL_H);

    // rel, kereta, kabel
    ctx.fillStyle = '#17211f'; ctx.fillRect(0, 12, W, 9);
    ctx.fillStyle = '#7f918c'; ctx.fillRect(0, 12, W, 2.5);
    ctx.fillStyle = '#d93a20'; ctx.beginPath(); ctx.roundRect(claw.x - 19, 7, 38, 18, 5); ctx.fill();
    ctx.fillStyle = '#ffffff40'; ctx.fillRect(claw.x - 14, 10, 28, 3);
    ctx.strokeStyle = '#17211f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(claw.x, 25); ctx.lineTo(claw.x, claw.y - 8); ctx.stroke();

    // badan capit
    ctx.save(); ctx.translate(claw.x, claw.y); ctx.rotate(-claw.ang);
    arm(-1); arm(1);
    ctx.fillStyle = '#a82a16'; ctx.beginPath(); ctx.roundRect(-16, -10, 32, 23, 7); ctx.fill();
    ctx.fillStyle = '#e8482d'; ctx.beginPath(); ctx.roundRect(-16, -10, 32, 16, 7); ctx.fill();
    ctx.fillStyle = '#fbf8ec'; ctx.beginPath(); ctx.arc(0, 1, 4.500, 0, 7); ctx.fill();
    ctx.restore();

    for (const s of sparks) { ctx.globalAlpha = clamp(s.t * 1.5, 0, 1); ctx.fillStyle = s.c; ctx.fillRect(s.x - 3, s.y - 3, 6, 6); }
    ctx.globalAlpha = 1;

    // pantulan kaca
    ctx.fillStyle = '#ffffff12';
    ctx.beginPath(); ctx.moveTo(210, 0); ctx.lineTo(262, 0); ctx.lineTo(132, H); ctx.lineTo(80, H); ctx.fill();
    ctx.beginPath(); ctx.moveTo(276, 0); ctx.lineTo(290, 0); ctx.lineTo(160, H); ctx.lineTo(146, H); ctx.fill();
  }

  /* ---------- Putaran utama ---------- */
  function tick(now) {
    if (!running) return;
    spare += Math.min((now - last) / 1000, .05);
    last = now;
    while (spare >= STEP) {
      machine(); physics(); collect();
      for (const s of sparks) { s.vy += 520 * STEP; s.x += s.vx * STEP; s.y += s.vy * STEP; s.t -= STEP; }
      spare -= STEP;
    }
    sparks = sparks.filter(s => s.t > 0);
    draw();
    raf = requestAnimationFrame(tick);
  }

  function resize() {
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 3), old = H;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    scale = cv.width / W; H = cv.height / scale;
    for (const b of balls) { b.y += H - old; b.py += H - old; }
    sprites = COLORS.map(sprite);
    back = backdrop();
    if (running) draw();
  }

  function start() {
    if (running) return;
    resize();
    if (!balls.length) fill();
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }
  function stop() {
    running = false; dir = 0; dragX = null;
    cancelAnimationFrame(raf);
    document.querySelectorAll('.pad .down').forEach(b => b.classList.remove('down'));
  }

  /* ---------- Koleksi ---------- */
  function count() { $('claw-count').textContent = owned.length + '/' + QUOTES.length; }
  function album() {
    const items = owned.slice().reverse().map(i => {
      const li = document.createElement('li'), by = document.createElement('cite');
      by.textContent = QUOTES[i][1];
      li.append(QUOTES[i][0], by);
      return li;
    });
    if (!items.length) {
      const li = document.createElement('li');
      li.className = 'none';
      li.textContent = 'Masih kosong. Capit satu kapsul untuk dapat quote pertamamu.';
      items.push(li);
    }
    $('book-list').replaceChildren(...items);
    $('claw-book').showModal();
  }

  async function copy() {
    const text = '“' + $('prize-text').textContent + '” — ' + $('prize-by').textContent;
    let ok = true;
    try { await navigator.clipboard.writeText(text); } catch { ok = false; }
    $('prize-copy').textContent = ok ? 'Tersalin' : 'Gagal';
    setTimeout(() => { $('prize-copy').textContent = 'Salin'; }, 1500);
  }

  /* ---------- Kontrol ---------- */
  function hold(id, d) {
    const b = $(id);
    b.addEventListener('pointerdown', e => { b.setPointerCapture(e.pointerId); dir = d; b.classList.add('down'); buzz(8); });
    const end = () => { if (dir === d) dir = 0; b.classList.remove('down'); };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => b.addEventListener(t, end));
    b.addEventListener('contextmenu', e => e.preventDefault());
  }
  hold('claw-left', -1);
  hold('claw-right', 1);
  $('claw-drop').addEventListener('click', drop);

  const worldX = e => clamp((e.clientX - cv.getBoundingClientRect().left) / cv.clientWidth * W, MIN_X, MAX_X);
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); dragX = worldX(e); });
  cv.addEventListener('pointermove', e => { if (dragX !== null) dragX = worldX(e); });
  ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { dragX = null; }));

  window.addEventListener('keydown', e => {
    if (!running || document.querySelector('dialog[open]')) return;
    if (e.key === 'ArrowLeft') dir = -1;
    else if (e.key === 'ArrowRight') dir = 1;
    else if (e.key === 'ArrowDown') { e.preventDefault(); drop(); }
  });
  window.addEventListener('keyup', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') dir = 0; });

  const mark = () => $('claw-sound').setAttribute('aria-pressed', soundOn);
  $('claw-sound').addEventListener('click', () => { soundOn = !soundOn; write('claw-sound', soundOn); mark(); tone(600, .1); });
  $('claw-album').addEventListener('click', album);
  $('book-close').addEventListener('click', () => $('claw-book').close());
  $('prize-close').addEventListener('click', () => $('claw-prize').close());
  $('prize-copy').addEventListener('click', copy);
  $('claw-prize').addEventListener('close', () => say('Lanjut! Bidik kapsul berikutnya.'));

  new ResizeObserver(() => { if (running) resize(); }).observe(cv);
  document.addEventListener('visibilitychange', () => { last = performance.now(); });

  mark(); count();
  window.clawGame = { start, stop, debug: () => ({ state, x: claw.x, H, held: !!held, balls: balls.map(b => ({ x: b.x, y: b.y })) }) };
})();
