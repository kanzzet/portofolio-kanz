/* Warnet 24 Jam: tampilan, orang-orang, suara, alur. Aturan di warnet-sim.js, ruangan di warnet-room.js,
   karakter di warnet-cast.js. Suara orang: ElevenLabs. */
import * as T from '../vendor/three.module.min.js';
import { Hari, HARI, LINES, MENU, TOKO, BAJU, KABUR, JALAN, biaya } from './warnet-sim.js?v=1';
import { PARTS, carve, store, have, siap, rakit, buildPerson, buang, animate } from './warnet-cast.js?v=1';
import { buildRoom, PC, SLOT, TAMU, PINTU, lantai, jalur, keluar } from './warnet-room.js?v=1';

const $ = id => document.getElementById(id), { sin, cos, min, max, abs, PI, hypot, atan2 } = Math;
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* mode privat */ } };
const rp = v => 'Rp' + Math.round(v).toLocaleString('id-ID'), VOICE = '../../assets/audio/warnet/', AKHIR = HARI.length;
let renderer, scene, camera, room, guard = null, W = 0, H = 0, scale = 1, raf = 0, last = 0, time = 0, frames = 0, slow = 0, tik = 0;
let mode = 'menu', sim, hari = 0, talk = null, after, tapT = 0, back;
const actors = new Map();

/* ---------- Bagian badan: dipahat di worker ---------- */
const queue = Object.keys(PARTS);
function hire() {
  const n = (navigator.hardwareConcurrency || 2) >= 4 ? 2 : 1;
  for (let i = 0; i < n; i++) {
    let w, job; const next = () => { job = queue.shift(); if (job) w.postMessage(job); else w.terminate(); }, broken = () => { if (w) w.terminate(); if (job && !have(job)) queue.unshift(job); manual(); };
    try { w = new Worker(new URL('./warnet-worker.js?v=1', import.meta.url), { type: 'module' }); w.onmessage = e => { store(e.data.k, e.data.p); next(); }; w.onerror = broken; next(); } catch { broken(); }
  }
}
function manual() { const k = queue.shift(); if (!k) return; setTimeout(() => { if (!have(k)) store(k, carve(k)); manual(); }, 30); }   // browser tanpa module worker

/* ---------- Gambar ---------- */
function build() {
  renderer = new T.WebGLRenderer({ canvas: $('warnet-canvas'), antialias: true, powerPreference: 'high-performance' }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
  scene = new T.Scene(); camera = new T.PerspectiveCamera(42, 2, .1, 30); room = buildRoom(scene); hire();
}
function size(w = W, h = H) { W = w; H = h; if (!renderer || !w) return; renderer.setPixelRatio(min(window.devicePixelRatio || 1, max(1, 720 / h)) * scale); renderer.setSize(w, h, false); camera.aspect = W / H; camera.updateProjectionMatrix(); }
const POSE = { play: [[.62, 2.68, 3.6], [.72, .78, -4.4], 41], menu: [[3.6, 2.0, 1.3], [-.6, .85, -2.9], 46], end: [[2.6, 2.5, 2.6], [.6, .8, -3.4], 46] }, eye = new T.Vector3(...POSE.menu[0]), aim = new T.Vector3(...POSE.menu[1]), v1 = new T.Vector3(); let fov = 46;
function gaze(name, k) { const p = POSE[name]; eye.lerp(v1.set(...p[0]), k); aim.lerp(v1.set(...p[1]), k); fov += (p[2] - fov) * k; camera.position.copy(eye); camera.position.y += sin(time * 1.1) * .003; camera.lookAt(aim); const want = name === 'play' && W / H < 2 ? 2 * Math.atan(Math.tan(fov * PI / 360) * 2 / (W / H)) * 180 / PI : fov; if (abs(camera.fov - want) > .01) { camera.fov = want; camera.updateProjectionMatrix(); } camera.updateMatrixWorld(); }
const layar = (x, y, z) => { v1.set(x, y, z).project(camera); return [(v1.x / 2 + .5) * W, (.5 - v1.y / 2) * H]; };

/* ---------- Orang ---------- */
const turn = (a, b, k) => { let d = (b - a) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return a + d * k; }, len = (from, path) => { let l = 0, p = from; for (const q of path) { l += hypot(q[0] - p[0], q[1] - p[1]); p = q; } return l; };
function muncul(key, who, seed, o = {}) { const a = buildPerson(rakit(who, seed, o)); a.key = key; a.root.position.set(PINTU[0], 0, PINTU[1]); a.path = []; a.speed = 2.4; a.root.rotation.y = 0; scene.add(a.root); actors.set(key, a); return a; }
const at = a => [a.root.position.x, a.root.position.z];
function pergi(a, path, dur) { a.path = path; a.speed = dur ? max(.8, len(at(a), path) / dur) : 2.3; }
function duduk(a, i) { const [x, y, z] = PC[i], s = a.o.scale; a.duduk(true); a.path = []; a.root.position.set(x, y + .47 - .86 * s, z); a.root.rotation.set(0, PI, 0); a.seat = i; }
function berdiri(a) { if (!a.sitting) return; a.duduk(false); a.seat = undefined; a.root.position.y = lantai(...at(a)); }
function hilang(a) { actors.delete(a.key); buang(a); }
function kosongkan() { for (const a of [...actors.values()]) hilang(a); }
function gerak(a, dt) {
  const r = a.root; let jauh = 0;
  if (!a.sitting) {
    let step = a.speed * dt; while (a.path.length && step > 0) { const [x, z] = a.path[0], dx = x - r.position.x, dz = z - r.position.z, d = hypot(dx, dz); if (d <= step) { r.position.x = x; r.position.z = z; step -= d; a.path.shift(); } else { r.position.x += dx / d * step; r.position.z += dz / d * step; r.rotation.y = turn(r.rotation.y, atan2(dx, dz), min(1, dt * 11)); step = 0; } } jauh = a.path.length ? 1 : 0;
    r.position.y += (lantai(r.position.x, r.position.z) + abs(sin(time * (a.lari ? 13 : 7.2) + a.seed * 20)) * .02 * jauh - r.position.y) * min(1, dt * 14); if (!jauh) { const [x, z] = at(a); r.rotation.y = turn(r.rotation.y, a.hadap ?? atan2(eye.x - x, eye.z - z) * .85, min(1, dt * 7)); }
  }
  a.walk += (jauh - a.walk) * min(1, dt * 10); return jauh;
}
function orang(dt) {
  const front = sim && sim.antre[0];
  for (const a of [...actors.values()]) {
    const c = a.key, r = a.root; let look = [0, .1]; a.wave = 0; a.lari = false; a.tilt = 0;
    if (sim && c.st) {
      if (c.st === 'antre' || c.st === 'bayar') { const i = sim.antre.indexOf(c); if (i >= 0 && a.slot !== i) { const s = SLOT[i]; a.path = a.slot === undefined ? [[-1.7, -4], s] : [s]; if (a.slot === undefined) pergi(a, a.path, JALAN - .25); else a.speed = 2; a.slot = i; } const k = c.sabar / sim.sabar; a.mood = k > .6 ? .6 : k > .3 ? 0 : -.9; a.hadap = i > 0 ? .25 : undefined; if (k < .35) a.tilt = sin(time * 1.6) * .06; look = i ? [sin(time * .5 + a.seed * 9) * .6, 0] : [.1, .75]; }
      else if (c.st === 'kabur') a.lari = true;
      else if (c.st === 'main') { a.wave = c.rusuh ? 1 : sim.pc[c.pc].hang || c.mau ? .22 + sin(time * 5) * .12 : 0; a.tilt = c.rusuh ? sin(time * 14) * .1 : 0; }
      if (a.tamu) { const g = c; a.mood = g.kata === 'oke' ? .7 : -.9; look = [.05, .75]; if (g.st === 'tanya' && a.o.sapu) a.wave = .55; if (g.kata === 'bohong' || g.kata === 'kosong') a.wave = g.t < 1.6 ? 1 : 0; }
    }
    const jauh = gerak(a, dt); if (a.keluar && !jauh) { hilang(a); continue; }
    const view = sin(r.rotation.y) * (eye.x - r.position.x) + cos(r.rotation.y) * (eye.z - r.position.z); a.belakang(view < 0); a.lod(!(a.tamu || c === front) || a.sitting || a.keluar || mode !== 'play');
    animate(a, time, talk && talk.key === c ? 1 : 0, jauh ? [0, 0] : look);
  }
}
const app = c => { const k = { bocah: [0, 1, 0, 1], cewek: [2], gamer: [0, 1], mas: [5, 5, 3], mbak: [3, 5, 2], bapak: [4, 3] }[c.who]; return k[c.seed % k.length]; };
function layarPC() {
  for (const p of sim ? sim.pc : demoPC) { if (!sim || p.ada) { const c = p.c; room.layar(p.i, sim && sim.padam || p.rusak ? { mode: 'mati' } : !c || c.st === 'jalan' || c.st === 'kabur' ? { mode: 'kosong' } : p.hang ? { mode: 'hang' } : c.rusuh ? { mode: 'kalah' } : c.st === 'tagih' ? { mode: 'habis' } : { mode: 'main', app: app(c), sisa: c.lama ? max(0, c.sisa / c.lama) : .7 }, time); } }
}
const demoPC = PC.map((_, i) => ({ i, c: null }));
function demo() {   // orang-orang di layar menu
  if (sim) return; const l = [['bocah', 5, 0], ['gamer', 12, 1], ['cewek', 4, 2], ['mbak', 21, 3], ['mas', 9, 4], ['bapak', 3, 5]]; const up = read('warnet-up', {}); 
  for (const [who, seed, i] of l) { const ada = i < 4 + (up.pc || 0); if (ada && !demoPC[i].c && siap(who)) { const c = { who, seed, baju: i, sisa: 1 }; demoPC[i].c = c; duduk(muncul(c, who, seed, { baju: who === 'bocah' ? 2 : 0 }), i); return; } }
  if (!demo.emak && siap('emak')) { const c = { who: 'emak' }; demo.emak = c; const a = muncul(c, 'emak', 1); a.root.position.set(1.62, 0, -2.75); a.root.rotation.y = a.hadap = .42; a.mood = -.9; }
}

/* ---------- Suara ---------- */
const sound = (() => {
  let ac, bus, noise, air, on = read('warnet-sound', true) !== false, asked = false, seq = 0; const raw = {}, clip = {}, live = new Set();
  function fetchAll() { if (asked) return; asked = true; const l = []; for (const w in LINES) for (const k in LINES[w]) l.push(w + '-' + k); const one = async () => { for (let f; (f = l.shift());) try { const r = await fetch(new URL(VOICE + f + '.mp3?v=1', import.meta.url)); if (r.ok) raw[f] = await r.arrayBuffer(); decode(f); } catch { /* teks tetap tampil */ } }; one(); one(); one(); one(); }
  function decode(f) { if (!ac || !raw[f] || clip[f]) return; const b = raw[f]; raw[f] = null; ac.decodeAudioData(b, d => { clip[f] = d; }, () => {}); }
  function init() {
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)(); const out = ac.createDynamicsCompressor(); out.threshold.value = -12; out.ratio.value = 5; out.connect(ac.destination); bus = ac.createGain(); bus.connect(out); noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        air = ac.createGain(); air.gain.value = 0; air.connect(bus); for (const [f, q, v] of [[170, .6, .2], [520, .8, .035]]) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), m = ac.createOscillator(), mg = ac.createGain(); s.buffer = noise; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.value = v; m.frequency.value = 5.5; mg.gain.value = v * .3; m.connect(mg).connect(g.gain); m.start(); s.connect(b).connect(g).connect(air); s.start(); } const hum = ac.createOscillator(), hg = ac.createGain(); hum.frequency.value = 100; hg.gain.value = .012; hum.connect(hg).connect(air); hum.start();   // kipas dan dengung listrik
      }
      ac.resume(); for (const f in raw) decode(f);
    } catch { ac = null; }
  }
  function tone(a, b, l, type, vol, w = 0) { if (!ac || !on) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + w; o.type = type; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + l); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + l); o.connect(g).connect(bus); o.start(t); o.stop(t + l); }
  function hiss(f, l, vol, w = 0, q = 1) { if (!ac || !on) return; const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + w; s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + l); s.connect(b).connect(g).connect(bus); s.start(t, Math.random()); s.stop(t + l); }
  function say(f, { vol = 1, pan = 0 } = {}) { const b = clip[f]; if (!b) return 0; if (!ac || !on) return b.duration; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = vol; let n = s; if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; n = n.connect(p); } n.connect(g).connect(bus); s.start(); live.add(s); s.onended = () => live.delete(s); return b.duration; }
  const quiet = () => { seq++; for (const s of live) try { s.stop(); } catch { /* sudah selesai */ } live.clear(); };
  return {
    init, fetchAll, say, quiet, get seq() { return seq; }, get on() { return on; }, get clips() { return Object.keys(clip).length; }, toggle() { on = !on; write('warnet-sound', on); init(); if (!on) quiet(); this.ambient(.6); if (on) this.click(); },
    ambient(v) { if (ac) air.gain.setTargetAtTime(on ? v : 0, ac.currentTime, .3); }, sleep() { if (ac) ac.suspend(); }, wake() { if (ac) ac.resume(); },
    keys() { hiss(2600 + Math.random() * 1600, .03, .035 + Math.random() * .03, 0, 2); }, click() { tone(1300, 900, .05, 'triangle', .12); }, coin() { [1560, 2080, 2600].forEach((f, i) => tone(f, f, .2, 'triangle', .11, i * .06)); }, bad() { tone(220, 130, .35, 'sawtooth', .08); }, good() { tone(660, 660, .1, 'sine', .13); tone(990, 990, .24, 'sine', .13, .09); },
    bell() { tone(1180, 1180, .5, 'sine', .07); tone(1570, 1570, .5, 'sine', .05, .02); }, thump() { tone(130, 55, .16, 'sine', .5); hiss(420, .12, .4); hiss(2400, .05, .16); }, chime() { [523, 659, 784].forEach((f, i) => tone(f, f, .3, 'triangle', .1, i * .08)); }, error() { tone(440, 440, .13, 'square', .06); tone(330, 330, .25, 'square', .06, .14); }, crash() { for (let i = 0; i < 9; i++) hiss(1200 + Math.random() * 3600, .08, .3, i * .035, 3); tone(90, 50, .3, 'sine', .4); },
    off() { tone(700, 50, .6, 'sawtooth', .09); hiss(300, .2, .4); }, snap() { hiss(1900, .04, .5); tone(300, 150, .06, 'square', .08); }, stove() { hiss(5200, .7, .1); tone(380, 420, .1, 'sine', .08); }, ready() { tone(880, 880, .1, 'sine', .14); tone(1320, 1320, .28, 'sine', .14, .1); },
    modem() { tone(425, 425, .5, 'sine', .035); [697, 1209, 852, 1336, 941].forEach((f, i) => tone(f, f, .08, 'sine', .045, .6 + i * .11)); tone(2100, 2100, .4, 'sine', .035, 1.3); for (let i = 0; i < 6; i++) hiss(1500 + (i % 2) * 900, .22, .07, 1.7 + i * .16, 2); }, horn() { [392, 523, 659, 784, 659, 784].forEach((f, i) => tone(f, f, i > 3 ? .4 : .16, 'square', .06, i * .15)); }
  };
})();
function speak(key, who, lines, opt = {}) {   // satu atau dua kalimat berurutan
  sound.quiet(); const id = sound.seq, l = [].concat(lines), text = l.map(k => LINES[who][k]).join(' '); let i = 0; talk = { key, text, t: 9, opt }; const next = () => { if (id !== sound.seq || mode !== 'play') return; if (i >= l.length) { if (talk && talk.key === key) talk.t = 0; return; } const k = l[i++], d = sound.say(who + '-' + k, opt) || max(1.2, LINES[who][k].length * .06); setTimeout(next, d * 1000 + 120); }; next();
}
const dekat = c => ({ pan: max(-.8, min(.8, (PC[c.pc] ? PC[c.pc][0] - .6 : -1.2) / 3.2)), vol: .85 }), sibuk = () => talk && (talk.key === (sim && sim.antre[0]) || talk.key === (sim && sim.tamu));

/* ---------- HUD ---------- */
const seen = {}, show = (id, on) => { if ($(id).hidden === !!on) $(id).hidden = !on; }, put = (id, v) => { if (seen[id] !== v) { seen[id] = v; $(id).textContent = v; } }, css = (id, k, v) => { const q = id + k; if (seen[q] !== v) { seen[q] = v; $(id).style.setProperty(k, v); } }, flag = (id, c, on) => { const q = id + '.' + c; if (seen[q] !== !!on) { seen[q] = !!on; $(id).classList.toggle(c, !!on); } };
let popT = 0; function pop(msg, kind = '', ms = 1900) { const e = $('warnet-pop'); e.textContent = msg; e.className = kind; void e.offsetWidth; e.classList.add('go'); e.style.animationDuration = ms + 'ms'; clearTimeout(popT); popT = setTimeout(() => { e.className = ''; }, ms); }
const icon = k => `<svg class="food" aria-hidden="true"><use href="#f-${k}"/></svg>`, buzz = p => { if (navigator.vibrate) navigator.vibrate(p); };
function chip(p) {   // apa yang tertulis di atas satu komputer: [kelas, isi html, batang 0..100]
  const c = p.c; if (p.rusak) return ['mati', 'Rusak', -1]; if (!c) { const d = sim.depan; return d && d.st === 'antre' ? ['pilih', 'Kosong', -1] : ['', '', -1]; } if (c.st === 'kabur') return ['awas', 'Tangkap!', -1]; if (c.st === 'tagih') return ['awas', 'Belum bayar', -1]; if (p.hang) return ['awas', 'Gebrak!', max(0, 100 - c.tunggu / 11 * 100)]; if (c.rusuh) return ['awas', 'Tegur!', -1]; if (c.mau) return [sim.nampan.includes(c.mau) ? 'antar' : 'mau', icon(c.mau), max(0, 100 - c.tunggu / 17 * 100)]; return ['', '', -1];
}
function hudPC() {
  const lift = 1.32; for (const p of sim.pc) {
    const id = 'warnet-pc' + p.i; show(id, p.ada && !sim.padam); if (!p.ada || sim.padam) continue; const [k, html, bar] = chip(p); let x, y, w, h; const a = p.c && p.c.st === 'kabur' && actors.get(p.c);
    if (a) { [x, y] = layar(a.root.position.x, a.root.position.y + .75, a.root.position.z); w = h = 92; } else { const [sx, sy, sz] = PC[p.i], q = layar(sx - .56, sy + lift, sz - .6), z = layar(sx + .56, sy + .42, sz + .1); w = max(56, z[0] - q[0]); h = max(52, z[1] - q[1]); x = (q[0] + z[0]) / 2; y = (q[1] + z[1]) / 2; }
    css(id, 'transform', `translate(${Math.round(x - w / 2)}px,${Math.round(y - h / 2)}px)`); css(id, 'width', Math.round(w) + 'px'); css(id, 'height', Math.round(h) + 'px'); css(id, 'z-index', a ? '3' : p.i < 4 ? '2' : '1'); const kk = id + 'k'; if (seen[kk] !== k + html) { seen[kk] = k + html; const b = $(id); b.className = k; b.firstChild.innerHTML = html; b.setAttribute('aria-label', `PC ${p.i + 1}` + (k ? ': ' + ({ pilih: 'kosong', mati: 'rusak', mau: 'pesan ' + (p.c && p.c.mau && MENU[p.c.mau][0]), antar: 'antar ' + (p.c && p.c.mau && MENU[p.c.mau][0]) }[k] || html) : '')); } flag(id, 'ukur', bar >= 0); if (bar >= 0) css(id, '--v', Math.round(bar) + '%');
  }
}
let panel = '';
function hud() {
  const m = sim.jam; put('warnet-clock', String(m / 60 | 0).padStart(2, '0') + '.' + String(m % 60).padStart(2, '0')); put('warnet-money', rp(sim.money) + (sim.endless ? '' : ' / ' + sim.target / 1000 + 'rb')); flag('warnet-money', 'ok', !sim.endless && sim.money >= sim.target);
  if (seen.bintang !== sim.bintang) { seen.bintang = sim.bintang; $('warnet-bintang').setAttribute('aria-label', 'Bintang ' + sim.bintang + ' dari 5'); $('warnet-bintang').querySelectorAll('svg').forEach((e, i) => e.classList.toggle('mati', i >= sim.bintang)); }
  hudPC(); const g = sim.tamu, d = sim.depan, tanya = g && g.st === 'tanya', c = tanya ? g : d, key = sim.padam || !c ? '' : tanya ? 'tamu' + g.seed : d.st + d.id + (d.pilihan ? d.pilihan.length : '');
  if (panel !== key) {
    panel = key; tapT = performance.now(); show('warnet-panel', !!key); if (key) {
      const a = actors.get(c); $('warnet-name').textContent = a ? a.o.name : ''; const acts = $('warnet-acts'); acts.textContent = ''; const btn = (t, f, cl = '') => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.className = cl; b.onclick = () => { if (mode === 'play' && performance.now() - tapT > 250) f(); }; acts.append(b); }; let text = '', ask = '';
      if (tanya) { text = LINES[g.who][g.who === 'emak' ? 'cari' + g.ciri : 'cari']; ask = g.who === 'emak' ? `Cek siapa yang berbaju ${BAJU[g.ciri]}` : 'Cek siapa yang pakai seragam'; btn('Ada', () => sim.jawab(true), 'ya'); btn('Nggak ada', () => sim.jawab(false)); }
      else if (d.st === 'antre') { text = LINES[d.who]['jam' + (d.jam + 1)] + (d.bolos ? ' ' + LINES.bocah.bolos : d.nanti ? ' ' + LINES.bocah.nanti : ''); ask = sim.pc.some(p => p.ada && !p.c && !p.rusak) ? 'Ketuk PC yang kosong' : 'Penuh, tunggu ada yang selesai'; btn('Tolak', () => sim.tolak()); }
      else { text = `${d.jam + 1} jam ${rp(d.harga)}, uangnya ${rp(d.uang)}.`; ask = 'Kembaliannya?'; for (const k of d.pilihan) btn(rp(k).slice(2), () => sim.kembali(k), 'uang'); }
      $('warnet-text').textContent = text; $('warnet-ask').textContent = ask;
    }
  }
  if (key) { const v = tanya ? 1 - g.t / 9 : d.sabar / sim.sabar; css('warnet-sabar', '--v', Math.round(max(0, v) * 100) + '%'); flag('warnet-sabar', 'habis', v < .3); if (!tanya && d.st === 'antre') put('warnet-ask', sim.pc.some(p => p.ada && !p.c && !p.rusak) ? 'Ketuk PC yang kosong' : 'Penuh, tunggu ada yang selesai'); else seen['warnet-ask'] = null; }
  show('warnet-dapur', !sim.padam && (hari > 0 || sim.endless)); if (!sim.padam) for (let i = 0; i < 3; i++) { const id = 'warnet-n' + i, k = sim.nampan[i], q = sim.masak[i - sim.nampan.length], v = k || (q && q.k) || ''; if (seen[id] !== v + !!k) { seen[id] = v + !!k; const b = $(id); b.firstChild.innerHTML = v ? icon(v) : ''; b.classList.toggle('jadi', !!k); b.disabled = !k; b.setAttribute('aria-label', k ? 'Buang ' + MENU[k][0] : v ? 'Sedang dibuat: ' + MENU[v][0] : 'Nampan kosong'); } css(id, '--v', q && !k ? Math.round((1 - q.t / q.full) * 100) + '%' : '0%'); }
  show('warnet-listrik', !!sim.padam); if (sim.padam) sim.padam.sekring.forEach((v, i) => { const id = 'warnet-s' + i; flag(id, 'on', v); if (seen[id] !== v) { seen[id] = v; $(id).setAttribute('aria-pressed', !!v); } });
  const s = talk && talk.t > 0 && !(key && c === talk.key) ? talk.text : ''; put('warnet-sub', s); show('warnet-sub', !!s && !sim.padam);
}

/* ---------- Kejadian ---------- */
function react(e) {
  const c = e.c, t = e.type, a = c && actors.get(c), g = e.g; const out = (dur) => { if (a) { berdiri(a); a.keluar = true; a.hadap = undefined; pergi(a, keluar(at(a)), dur); } };
  if (t === 'datang') { muncul(c, c.who, c.seed, { baju: c.baju, bolos: c.bolos }); sound.bell(); if (sim.antre[0] === c) c.sapa = false; }
  else if (t === 'main') { if (a) { a.hadap = undefined; pergi(a, jalur(at(a), c.pc), JALAN - .15); } sound.click(); }
  else if (t === 'duduk') { if (a) duduk(a, c.pc); sound.chime(); if (Math.random() < .3) sound.modem(); }
  else if (t === 'uang') { sound.coin(); pop('+' + rp(e.n), 'good', 1300); } else if (t === 'bayar') sound.click(); else if (t === 'kurangi') { sound.bad(); pop('Kembaliannya kurang!', 'bad'); } else if (t === 'rugi') pop(`Kelebihan ${rp(e.n)}`, 'bad');
  else if (t === 'mau') { if (!sibuk()) speak(c, c.who, 'pesan', dekat(c)); else sound.click(); } else if (t === 'antar') { sound.coin(); pop(`+${rp(e.n)}` + (e.tip ? ' plus tip' : ''), 'good', 1300); } else if (t === 'batal') { sound.bad(); pop('Pesanannya kelamaan', 'bad'); }
  else if (t === 'buat') e.k === 'gorengan' ? sound.click() : sound.stove(); else if (t === 'matang') { sound.ready(); buzz(20); } else if (t === 'buang') sound.bad();
  else if (t === 'hang') { sound.error(); if (!sibuk()) speak(c, c.who, 'hang', dekat(c)); } else if (t === 'gebrak') { sound.thump(); buzz(30); } else if (t === 'nyala') { sound.thump(); sound.chime(); buzz(30); }
  else if (t === 'rusuh') { speak(c, 'gamer', 'rusuh', dekat(c)); buzz([40, 40, 40]); } else if (t === 'tegur') { sound.good(); speak(c, 'gamer', 'maaf', dekat(c)); } else if (t === 'banting') { sound.crash(); pop('Keyboardnya dibanting!', 'bad'); buzz(200); }
  else if (t === 'kabur') { if (a) { berdiri(a); pergi(a, keluar(at(a)), KABUR); } speak(c, 'bocah', 'kabur', dekat(c)); buzz([60, 40, 60]); } else if (t === 'tangkap') { sound.coin(); speak(c, 'bocah', 'ampun', dekat(c)); pop('Tertangkap! +' + rp(e.n), 'good'); } else if (t === 'lunas') { sound.coin(); pop('+' + rp(e.n), 'good', 1300); } else if (t === 'lolos') { if (a) hilang(a); sound.bad(); pop('Dia lolos tanpa bayar', 'bad'); } else if (t === 'tagih') sound.error();
  else if (t === 'selesai') { if (!sibuk()) speak(c, c.who, 'makasih', dekat(c)); } else if (t === 'pulang') { if (a) a.mood = e.how === 'puas' ? .9 : -1; out(e.how === 'seret' ? 2.6 : 0); }
  else if (t === 'kesal') { if (a) a.mood = -1; speak(c, c.who, 'kesal', { pan: -.4 }); out(); } else if (t === 'tolak') { if (a) a.mood = -.8; sound.click(); out(); if (e.baik) pop('Betul, sekolah dulu', 'good'); }
  else if (t === 'tamu') { const x = muncul(sim.tamu, e.who, sim.tamu.seed); x.tamu = true; pergi(x, [[-1.7, -4], [-1.15, -.9], TAMU], JALAN - .2); sound.bell(); } else if (t === 'tanya') speak(g, g.who, g.who === 'emak' ? 'cari' + g.ciri : 'cari', { pan: -.15 });
  else if (['jujur', 'salah', 'aman', 'lolosBohong', 'ketahuan'].includes(t)) { speak(g, g.who, g.kata, { pan: -.15 }); const x = actors.get(g); if (x) setTimeout(() => { if (actors.get(g) === x) { x.keluar = true; pergi(x, keluar(at(x)), 3); } }, 1500); if (t === 'jujur') sound.good(); else if (t === 'salah') { sound.bad(); pop('Padahal tidak ada', 'bad'); } else if (t === 'aman') { sound.good(); if (e.n) pop('+' + rp(e.n), 'good', 1300); } else if (t === 'lolosBohong') { sound.coin(); pop('Dia percaya. +' + rp(e.n) + ' dari anaknya', 'good', 2400); } else { sound.bad(); pop('Ketahuan bohong! -Rp10.000', 'bad', 2400); } }
  else if (t === 'bintang') { if (e.n < 0) { flag('warnet-bintang', 'goyang', false); void $('warnet-bintang').offsetWidth; flag('warnet-bintang', 'goyang', true); buzz(60); } } else if (t === 'padam') { talk = null; sound.quiet(); sound.off(); sound.ambient(0); buzz([80, 40, 80]); } else if (t === 'klik') sound.snap(); else if (t === 'terang') { sound.chime(); sound.ambient(1); } else if (t === 'gelap') { sound.bad(); }
  else if (t === 'turnamen') { sound.horn(); pop('Turnamen dimulai!', 'good', 3000); } else if (['menang', 'kurang', 'tutup'].includes(t)) finish(t);
}
function sapa() {   // pelanggan terdepan mulai bicara saat gilirannya
  const d = sim.depan; if (!d || d.sapa || d.st !== 'antre') return; d.sapa = true; speak(d, d.who, ['jam' + (d.jam + 1), ...(d.bolos ? ['bolos'] : d.nanti ? ['nanti'] : [])], { pan: -.3 });
}

/* ---------- Putaran utama ---------- */
function frame(now) {
  raf = requestAnimationFrame(frame); const real = (now - last) / 1000; last = now; if (mode === 'pause') return; tick(min(real, .08)); draw();
  if (real < .25 && !document.hidden) { slow += real; if (++frames >= 50) { if (slow / frames > .034 && scale > .62) { scale *= .85; size(); } slow = frames = 0; } }   // HP lemah: kecilkan resolusi
}
function draw() { if (++tik % 3 === 0) renderer.shadowMap.needsUpdate = true; renderer.render(scene, camera); }
let ketik = 0;
function tick(dt) {
  time += dt; if (talk && (talk.t -= dt) <= 0) talk = null;
  if (mode === 'play') {
    sim.step(dt); const l = sim.events; sim.events = []; for (const e of l) { react(e); if (mode !== 'play') return; } 
    sapa(); gaze('play', min(1, dt * 5)); orang(dt); layarPC(); const n = sim.padam ? 0 : sim.pc.filter(p => p.c && p.c.st === 'main' && !p.hang).length; if ((ketik -= dt) <= 0) { ketik = .05 + Math.random() * .5 / (n || 1); if (n) sound.keys(); } room.update(time, dt, sim.jam, !sim.padam); hud();
  } else { gaze(mode === 'end' ? 'end' : 'menu', mode === 'menu' ? 1 : min(1, dt * 2)); demo(); orang(dt); layarPC(); room.update(time, dt, mode === 'end' ? 1300 : 870, true); }
  if (guard) animate(guard, time, 0, [sin(time * .4) * .7, 0]);
}

/* ---------- Alur ---------- */
const PANEL = ['menu', 'how', 'note', 'paused', 'end', 'toko'];
function screens(n) { for (const k of PANEL) show('warnet-' + k, k === n); show('warnet-hud', n === 'hud' || n === 'paused'); }
function bersih() { sim = null; talk = null; panel = ''; kosongkan(); demo.emak = null; for (const p of demoPC) p.c = null; show('warnet-panel', false); }
function pasang() { const u = read('warnet-up', {}); room.up(u); if (guard) { buang(guard); guard = null; } if (u.jaga && siap('bapak')) { const o = rakit('bapak', 77); Object.assign(o, { shirt: '#22262e', kind: 'polos', hat: null, hair: 'cepak', hairC: '#1a1413', pants: '#17181c', scale: 1.06, collar: 1, glasses: false }); guard = buildPerson(o); guard.lod(true); guard.mood = -.3; guard.root.position.set(-2.5, 0, -4.2); guard.root.rotation.y = .5; scene.add(guard.root); } }
function menu() { mode = 'menu'; bersih(); pasang(); sound.quiet(); sound.ambient(.5); choose(min(AKHIR, read('warnet-hari', 0))); screens('menu'); }
function choose(n) { const open = min(AKHIR, read('warnet-hari', 0)), best = read('warnet-best', 0); hari = n; document.querySelectorAll('#warnet-days button').forEach((b, i) => { b.disabled = i > open; b.setAttribute('aria-pressed', i === n); }); $('warnet-pick').textContent = n < AKHIR ? (n === 6 ? 'Hari 7: turnamen warnet.' : `Hari ${n + 1} dari 7. Kejar setoran sampai jam 10 malam.`) : best ? `Tanpa akhir. Rekor ${rp(best)}.` : 'Tanpa akhir. Bertahan sampai bintangmu habis.'; $('warnet-tabungan').textContent = 'Tabungan ' + rp(read('warnet-uang', 0)); }
function how(next) { sound.init(); after = next; if (mode !== 'end') mode = 'note'; screens('how'); }
function note() { sound.init(); mode = 'note'; $('warnet-note-title').textContent = hari < AKHIR ? 'Hari ' + (hari + 1) : 'Tanpa akhir'; $('warnet-note-text').textContent = hari < AKHIR ? HARI[hari].baru : 'Warnet ini tidak pernah tutup, dan makin malam makin ramai.'; screens('note'); }
function begin() {
  bersih(); pasang(); sim = new Hari({ hari: min(hari, AKHIR - 1), endless: hari >= AKHIR, up: read('warnet-up', {}), seed: Math.floor(Math.random() * 1e9), ready: siap }); for (const k in seen) delete seen[k];
  mode = 'play'; eye.set(...POSE.play[0]); aim.set(...POSE.play[1]); fov = 45; $('warnet-pop').className = ''; sound.init(); sound.ambient(1); sound.modem(); screens('hud'); gaze('play', 1); hud(); pop(sim.endless ? 'Warnet buka' : `Setoran hari ini ${rp(sim.target)}`, '', 2600);
}
function finish(how) {
  mode = 'end'; talk = null; sound.quiet(); sound.ambient(.5); const won = how === 'menang', s = sim; if (won) { sound.good(); sound.horn(); write('warnet-hari', max(read('warnet-hari', 0), hari + 1)); } else sound.bad(); write('warnet-uang', read('warnet-uang', 0) + s.money); if (s.endless && s.money > read('warnet-best', 0)) write('warnet-best', s.money);
  $('warnet-title').textContent = won ? (hari === 6 ? 'Warnet ini milikmu' : 'Setoran tercapai') : s.endless ? 'Dapat ' + rp(s.money) : how === 'kurang' ? 'Setoran kurang' : 'Warnetnya sepi'; $('warnet-story').textContent = won ? HARI[hari].akhir : how === 'kurang' ? `Kamu mengumpulkan ${rp(s.money)} dari target ${rp(s.target)}. Belanja dulu di Toko, lalu coba lagi.` : 'Bintangnya habis, pelanggan pindah ke warnet sebelah. Uangnya tetap masuk tabungan.';
  $('warnet-stats').textContent = `${s.layan} pelanggan dilayani, ${s.hilang} pergi kesal. Tabungan ${rp(read('warnet-uang', 0))}.`; $('warnet-next').textContent = won ? (hari < 6 ? 'Hari berikutnya' : 'Tanpa akhir') : 'Coba lagi'; $('warnet-next').onclick = () => { if (won) hari++; note(); }; bersih(); screens('end');
}
function toko(to) {
  back = to; const uang = read('warnet-uang', 0), u = read('warnet-up', {}), l = $('warnet-list'); $('warnet-uang').textContent = 'Tabungan ' + rp(uang); l.textContent = '';
  for (const k in TOKO) { const [n, ket, h] = TOKO[k], lv = u[k] || 0, habis = lv >= h.length, li = document.createElement('li'), b = document.createElement('button'), t = document.createElement('b'), d = document.createElement('span'); t.textContent = n; d.textContent = k === 'pc' ? `Sekarang ${4 + lv} dari 8` : ket; b.type = 'button'; b.textContent = habis ? (k === 'pc' ? 'Penuh' : 'Terpasang') : rp(h[lv]); b.disabled = habis || uang < h[lv]; b.setAttribute('aria-label', habis ? n + ' sudah dibeli' : `Beli ${n}, ${rp(h[lv])}`); b.onclick = () => { const v = read('warnet-uang', 0), c = biaya(k, lv); if (v < c) return; write('warnet-uang', v - c); write('warnet-up', { ...u, [k]: lv + 1 }); sound.init(); sound.coin(); pasang(); toko(back); }; li.append(t, d, b); l.append(li); }
  screens('toko');
}
function pause() { if (mode !== 'play') return; mode = 'pause'; talk = null; sound.quiet(); sound.ambient(0); screens('paused'); }
function resume() { if (mode !== 'pause') return; mode = 'play'; last = performance.now(); sound.wake(); sound.ambient(sim.padam ? 0 : 1); screens('hud'); }
const free = () => mode === 'play' && sim && !sim.over;
function ketuk(i) { if (!free()) return; const r = sim.ketuk(i), p = sim.pc[i]; if (r === 'belum') pop('Buat dulu: ' + MENU[p.c.mau][0], '', 1400); else if (r === 'sepi' && !p.rusak) sound.click(); }
function buat(k) { if (free() && !sim.padam && !sim.buat(k)) { sound.bad(); pop('Nampannya penuh', 'bad', 1300); } }
function bind() {
  for (let i = 0; i < 8; i++) { const b = document.createElement('button'); b.type = 'button'; b.id = 'warnet-pc' + i; b.innerHTML = '<span></span><i></i>'; b.hidden = true; b.addEventListener('pointerdown', e => { e.preventDefault(); ketuk(i); }); b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) ketuk(i); } }); b.addEventListener('click', e => { if (!e.detail && !e.pointerType) ketuk(i); }); $('warnet-pcs').append(b); }
  for (const k in MENU) { const b = document.createElement('button'); b.type = 'button'; b.id = 'warnet-b-' + k; b.innerHTML = `${icon(k)}<span>${MENU[k][0]}</span>`; b.onclick = () => buat(k); $('warnet-menuan').append(b); }
  for (let i = 0; i < 3; i++) { const b = document.createElement('button'); b.type = 'button'; b.id = 'warnet-n' + i; b.innerHTML = '<span></span>'; b.onclick = () => { if (free()) sim.buang(i); }; $('warnet-nampan').append(b); const s = document.createElement('button'); s.type = 'button'; s.id = 'warnet-s' + i; s.setAttribute('aria-label', 'Sekring ' + (i + 1)); s.innerHTML = '<i></i>'; s.onclick = () => { if (free()) sim.sekring(i); }; $('warnet-sekring').append(s); }
  for (let i = 0; i <= AKHIR; i++) { const b = document.createElement('button'); b.type = 'button'; b.textContent = i < AKHIR ? i + 1 : '∞'; b.setAttribute('aria-label', i < AKHIR ? 'Hari ' + (i + 1) : 'Tanpa akhir'); b.onclick = () => choose(i); $('warnet-days').append(b); }
  $('warnet-pause').onclick = pause; $('warnet-resume').onclick = resume; $('warnet-start').onclick = () => read('warnet-tahu', false) ? note() : how(note); $('warnet-how-open').onclick = () => how(menu); $('warnet-how-ok').onclick = () => { write('warnet-tahu', true); after(); }; $('warnet-go').onclick = begin; $('warnet-menu-back').onclick = $('warnet-quit').onclick = menu;
  $('warnet-toko-open').onclick = () => toko('menu'); $('warnet-toko-end').onclick = () => toko('end'); $('warnet-toko-ok').onclick = () => { if (back === 'menu') menu(); else screens('end'); };
  const m = $('warnet-mute'); m.setAttribute('aria-pressed', sound.on); m.onclick = () => { sound.toggle(); m.setAttribute('aria-pressed', sound.on); }; document.querySelectorAll('#box-warnet [data-exit]').forEach(b => { b.onclick = () => history.back(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); sound.sleep(); } else if (!$('box-warnet').hidden && !$('stage').hidden) sound.wake(); });
  window.addEventListener('keydown', e => { if ($('stage').hidden || $('box-warnet').hidden || e.repeat) return; const k = e.key.toLowerCase(); if (k === 'p' || k === 'escape') { mode === 'pause' ? resume() : pause(); } else if (!free()) return; else if (k >= '1' && k <= '8') ketuk(+k - 1); else if (k === 'm') buat('mie'); else if (k === 't') buat('teh'); else if (k === 'g') buat('gorengan'); });
}
export function open() { if (!renderer) { build(); bind(); } sound.fetchAll(); sound.init(); size(); menu(); cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(frame); }
export const handlers = { layout: size, leaveFull: pause, close() { cancelAnimationFrame(raf); mode = 'menu'; bersih(); sound.quiet(); sound.ambient(0); sound.sleep(); window.dispatchEvent(new Event('gamescore')); } };
export const debug = { get sim() { return sim; }, get mode() { return mode; }, get scale() { return scale; }, get left() { return queue.length; }, actors, tick, draw, begin, choose, menu, ketuk, sound, toko, POSE, camera: () => camera, renderer: () => renderer, siap };
