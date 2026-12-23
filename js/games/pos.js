/* Pos Satpam 03: tampilan CCTV, laporan, interkom, suara. Aturan di pos-sim.js, ruangan di pos-room.js. */
import * as T from '../vendor/three.module.min.js';
import { Shift, HOUR, TYPES, PEOPLE, SHIRT, TRAIT, NIGHTS } from './pos-sim.js?v=1';
import { ROOMS, POST, oddList, buildRoom, dress, boxes, person, figure } from './pos-room.js?v=1';

const $ = id => document.getElementById(id);
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* mode privat */ } };
const RULES = ROOMS.map(r => ({ key: r.key, name: r.name, odd: oddList(r), spots: r.spots.length, stands: r.stands.length }));
const plain = new T.MeshLambertMaterial({ vertexColors: true });

let renderer, scene, camera, lens, target, screenScene, screenCam, light, fill, extraLight, ghost, rooms = [], post;
let mode = 'menu', sim, view = 0, W = 0, H = 0, raf = 0, last = 0, time = 0, glitch = 0, night = 0, mark = null, near = [], flicker = 0, lostT = 0, scared = false, demoT = 0, resumeTo = 'play';

/* ---------- Gambar CCTV ---------- */
const LENS = `
uniform sampler2D map; uniform float time, glitch, dead, dim; uniform vec2 size; varying vec2 vUv;
float rnd(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec2 uv = vUv; float line = floor(uv.y * size.y);
  uv.x += (rnd(vec2(floor(uv.y * 26.), floor(time * 14.))) - .5) * glitch * .16 + (rnd(vec2(line, time)) - .5) * .0016;
  vec3 c = vec3(texture2D(map, uv + vec2(.0014, 0.)).r, texture2D(map, uv).g, texture2D(map, uv - vec2(.0014, 0.)).b) * dim;
  float g = dot(c, vec3(.3, .59, .11)); c = mix(vec3(g), c, .62) * vec3(.9, 1.06, .95);
  float n = rnd(floor(vUv * size) + floor(time * 20.)); c += (n - .5) * (.03 + glitch * .5);
  c = mix(c, vec3(n * .34), clamp(dead + glitch * .75, 0., 1.));
  c *= .9 + .1 * sin(line * 3.1416); c += .025 * smoothstep(.06, 0., abs(fract(time * .09) - vUv.y));
  vec2 v = vUv - .5; c *= 1. - dot(v, v) * 1.15; gl_FragColor = vec4(max(c, 0.), 1.);
  #include <colorspace_fragment>
}`;
function build() {
  renderer = new T.WebGLRenderer({ canvas: $('pos-canvas'), antialias: false, powerPreference: 'high-performance' }); renderer.setPixelRatio(1);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  scene = new T.Scene(); scene.background = new T.Color('#050606'); camera = new T.PerspectiveCamera(62, 2, .1, 40);
  fill = new T.HemisphereLight('#cfe0dc', '#4a4438', .55); scene.add(fill);
  light = new T.SpotLight('#fff', 30, 24, 1.42, .55, 1.25); light.castShadow = true; light.shadow.mapSize.set(1024, 1024); light.shadow.camera.near = .3; light.shadow.bias = -.002; light.shadow.normalBias = .03; scene.add(light, light.target);
  extraLight = new T.PointLight('#cfe8d8', 0, 12, 1.4); scene.add(extraLight);
  target = new T.WebGLRenderTarget(640, 300, { type: T.HalfFloatType, samples: 2 });
  lens = new T.ShaderMaterial({ uniforms: { map: { value: target.texture }, time: { value: 0 }, glitch: { value: 0 }, dead: { value: 0 }, dim: { value: 1 }, size: { value: new T.Vector2(640, 300) } }, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: LENS, depthTest: false });
  screenScene = new T.Scene(); screenScene.add(new T.Mesh(new T.PlaneGeometry(2, 2), lens)); screenCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  rooms = ROOMS.map(buildRoom); post = buildRoom(POST); for (const r of [...rooms, post]) { r.root.visible = false; scene.add(r.root); }
  const guard = person('biru', 'topi', '#2b3a4e').clone(); guard.position.set(-.4, -.32, -1.12); guard.rotation.y = Math.PI; post.root.add(guard);
  ghost = figure(); ghost.root.visible = false; scene.add(ghost.root);
}
let shown = null;
function enter(room) {   // pindahkan kamera dan lampu ke ruangan ini
  if (shown) shown.root.visible = false; shown = room; room.root.visible = true; const r = room.base, l = r.lamp;
  camera.position.set(...r.cam[0]); camera.lookAt(...r.cam[1]); light.position.set(l[0], l[1] - .08, l[2]); light.target.position.set(l[0], 0, l[2] - .01); light.color.set(l[4]); light.intensity = l[3];
  extraLight.intensity = r.more ? r.more[3] : l[3] * .16; if (r.more) extraLight.position.set(...r.more.slice(0, 3)); else extraLight.position.set(l[0], l[1] * .55, r.d[2] * .28); fov();
}
let guests = [];
function stage() {   // samakan isi ruangan dengan keadaan di aturan main
  const room = rooms[view], act = sim ? sim.active.filter(a => a.room === view) : []; dress(room, act); guests.forEach(g => scene.remove(g)); guests = []; ghost.root.visible = false;
  const stand = (p, spot) => { const m = person(p.shirt, p.trait, SHIRT[p.shirt]), at = room.base.stands[spot], c = room.base.cam[0]; m.position.set(...at); m.rotation.y = Math.atan2(c[0] - at[0], c[2] - at[2]) + (spot ? .5 : -.4); scene.add(m); guests.push(m); };
  for (const a of act) if (a.type === 'sosok') { if (a.id === 'tamu') stand(a, a.spot); else haunt(room.base, room.base.spots[+a.id.slice(5)]); }
  if (sim) sim.people.filter(p => p.room === view).forEach(p => stand(p, p.spot));
  renderer.shadowMap.needsUpdate = true;
}
function haunt(r, at) { ghost.root.visible = true; ghost.root.position.set(...at); ghost.root.rotation.y = Math.atan2(r.cam[0][0] - at[0], r.cam[0][2] - at[2]); }
function fov() { camera.aspect = W && H ? W / H : 2; const f = (shown ? shown.base.fov : 0) || 62; camera.fov = 2 * Math.atan(Math.tan(f * Math.PI / 360) * Math.max(1, 1.9 / camera.aspect)) * 180 / Math.PI; camera.updateProjectionMatrix(); }
function draw() { renderer.setRenderTarget(target); renderer.render(scene, camera); renderer.setRenderTarget(null); renderer.render(screenScene, screenCam); }
function size(w = W, h = H) {
  W = w; H = h; if (!renderer || !w) return; const k = Math.min(1.5, 460 / h), rw = Math.round(w * k), rh = Math.round(h * k);
  renderer.setSize(rw, rh, false); target.setSize(rw, rh); lens.uniforms.size.value.set(rw, rh); fov();
}

/* ---------- Kamera dan laporan ---------- */
function look(i, quiet) {
  view = (i + ROOMS.length) % ROOMS.length; enter(rooms[view]); stage(); cancel(); if (!quiet) { glitch = .55; sound.click(); }
  $('pos-cam').textContent = `KAM ${view + 1}  ${ROOMS[view].name}`; document.querySelectorAll('#pos-cams button').forEach((b, k) => b.setAttribute('aria-pressed', k === view)); dead();
}
function dead() { const d = sim && sim.dead[view] > 0; show('pos-dead', d); return d; }
function cancel() { mark = null; near = []; show('pos-mark', false); show('pos-types', false); }
const v3 = new T.Vector3();
function spot(b) {   // kotak 3D jadi kotak di layar (0..1)
  let x0 = 9, y0 = 9, x1 = -9, y1 = -9;
  for (let i = 0; i < 8; i++) { v3.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).project(camera); if (v3.z > 1) continue; const x = v3.x / 2 + .5, y = .5 - v3.y / 2; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return [x0, y0, x1, y1];
}
function areas(a) { if (a.type !== 'sosok') return boxes(rooms[view], a).map(spot); const r = rooms[view].base, at = a.id === 'tamu' ? r.stands[a.spot] : r.spots[+a.id.slice(5)], h = a.id === 'tamu' ? 1.8 : 2.5; return [spot({ min: { x: at[0] - .35, y: at[1], z: at[2] - .35 }, max: { x: at[0] + .35, y: at[1] + h, z: at[2] + .35 } })]; }
function tap(x, y) {   // x, y = 0..1 di layar
  if (mode !== 'play' || dead() || sim.check) return;
  const px = .035 * H / W, py = .035; near = sim.active.filter(a => a.room === view && areas(a).some(([a0, b0, a1, b1]) => x > a0 - px && x < a1 + px && y > b0 - py && y < b1 + py));
  mark = [x, y]; const m = $('pos-mark'); m.style.left = x * 100 + '%'; m.style.top = y * 100 + '%'; show('pos-mark', true); $('pos-types').classList.toggle('up', y > .5); show('pos-types', true); opened = performance.now(); sound.tick();
}
let opened = 0;
function send(type) { if (performance.now() - opened < 250 || !mark || !sim.report(view, near, type)) return; show('pos-types', false); $('pos-mark').classList.add('scan'); }

/* ---------- HUD ---------- */
const show = (id, on) => { if ($(id).hidden === on) $(id).hidden = !on; }, seen = {};
const text = (id, v) => { if (seen[id] !== v) { seen[id] = v; $(id).textContent = v; } };
let popT = 0;
function pop(msg, kind = '', ms = 2200) { const e = $('pos-pop'); e.textContent = msg; e.className = kind; void e.offsetWidth; e.classList.add('go'); e.style.animationDuration = ms + 'ms'; clearTimeout(popT); popT = setTimeout(() => { e.className = ''; }, ms); }
function hud() {
  const m = Math.floor(sim.t / HOUR * 60), h = Math.floor(m / 60) % 24; text('pos-clock', String(h).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'));
  const c = sim.call; if (seen.call !== c) { seen.call = c; show('pos-ring', !!c && !c.open); if (!c) show('pos-voice', false); }
  const d = sim.danger > 0 ? Math.ceil(sim.danger) : 0; if (seen.danger !== d) { seen.danger = d; show('pos-danger', d > 0); if (d) $('pos-danger').textContent = `Ada yang naik ke pos. ${d}`; }
}
function answer() { const c = sim.call; if (!c || c.open) return; c.open = true; c.t = 7; show('pos-ring', false); $('pos-from').textContent = c.from; $('pos-say').textContent = '"' + c.text + '"'; show('pos-voice', true); sound.voice(c.real); if (!c.real) glitch = .4; }
function book() { mode = 'book'; cancel(); sound.page(); screens('book'); }
const buzz = p => { if (navigator.vibrate) navigator.vibrate(p); };

function react(e) {
  if (e.type === 'anomali') { if (e.a.room === view) { stage(); glitch = .8; } else if (Math.random() < .3) sound.far(); }
  else if (e.type === 'tamu' || e.type === 'pergi') { if (e.room === view) { stage(); glitch = .5; sound.click(); } }
  else if (e.type === 'lapor') sound.scan();
  else if (e.type === 'beres') { pop('Anomali dibereskan', 'good'); sound.good(); done(e.a.room); if (e.a.room === view) { glitch = 1; stage(); } }
  else if (e.type === 'salah') { pop('Salah lapor, kamera mati', 'bad'); sound.bad(); buzz(60); done(e.room); dead(); }
  else if (e.type === 'hidup') { if (e.room === view) { glitch = .7; dead(); } }
  else if (e.type === 'jam') { sound.bell(e.h); pop(`Jam ${e.h}`, '', 1600); flicker = .8; }
  else if (e.type === 'waspada') { pop('Terlalu banyak yang berubah', 'bad', 2600); sound.low(); }
  else if (e.type === 'bahaya') { sound.steps(); buzz([60, 80, 60]); flicker = 1.6; }
  else if (e.type === 'aman') pop('Langkahnya berhenti', 'good');
  else if (e.type === 'dering') sound.ring();
  else if (e.type === 'pagi') finish(true);
  else if (e.type === 'kalah') lost();
}
function done() { $('pos-mark').classList.remove('scan'); if (!mark || $('pos-types').hidden) cancel(); }

/* ---------- Putaran utama ---------- */
function frame(now) { raf = requestAnimationFrame(frame); const real = (now - last) / 1000; last = now; if (mode === 'pause' || (now - drawn < 30 && mode !== 'lost')) { if (mode !== 'pause') bank += Math.min(real, .1); return; } drawn = now; tick(Math.min(real + bank, .12)); bank = 0; draw(); }
let drawn = 0, bank = 0;
function tick(dt) {
  time += dt;
  if (mode === 'play' || mode === 'book') { sim.step(dt, view); const l = sim.events; sim.events = []; l.forEach(react); if (mode === 'play' || mode === 'book') hud(); }
  else if (mode === 'menu' && (demoT -= dt) <= 0) { demoT = 7; view = (view + 1 + Math.floor(Math.random() * 6)) % 8; enter(rooms[view]); stage(); if (Math.random() < .3) { haunt(rooms[view].base, rooms[view].base.spots[0]); renderer.shadowMap.needsUpdate = true; } glitch = .9; }
  else if (mode === 'lost') ending(dt);
  flicker = Math.max(0, flicker - dt); glitch = Math.max(0, glitch - dt * 2.4);
  const f = flicker > 0 && Math.sin(time * 47) * Math.sin(time * 31) > .1 ? .25 : 1, u = lens.uniforms; if (shown) light.intensity = shown.base.lamp[3] * (mode === 'lost' && scared ? .07 : f) * (Math.random() < .012 ? .7 : 1); shown.tube.material.color.set(shown.base.lamp[4]).multiplyScalar(f);
  u.time.value = time % 500; u.glitch.value = glitch; u.dead.value = sim && (mode === 'play' || mode === 'book') && sim.dead[view] > 0 ? .94 : 0; u.dim.value = 1.5;
  if (ghost.root.visible && mode !== 'lost') { ghost.head.rotation.z = Math.sin(time * .7) * .16 + (Math.sin(time * 1.9) > .97 ? .5 : 0); ghost.arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * .06 + Math.sin(time * 1.1 + i) * .02; }); }
}
/* akhir buruk: kamera kesembilan memperlihatkan pos ini sendiri */
function lost() { mode = 'lost'; lostT = 0; scared = false; cancel(); sound.stop(); screens(''); glitch = 1; enter(post); dress(post, []); guests.forEach(g => scene.remove(g)); guests = []; haunt(POST, POST.spots[0]); ghost.root.visible = false; ghost.root.rotation.y = Math.PI; renderer.shadowMap.needsUpdate = true; $('pos-last').textContent = 'KAM 9  Pos satpam'; show('pos-last', true); }
function ending(dt) {
  const t = lostT += dt, kaget = read('pos-kaget', true);
  if (t > 1.8 && !ghost.root.visible) { ghost.root.visible = true; glitch = .7; sound.low(); renderer.shadowMap.needsUpdate = true; }
  if (t > 3.6 && t < 4.4 && kaget) { ghost.root.rotation.y = Math.atan2(POST.cam[0][0] + .35, POST.cam[0][2] + .25); if (t - dt <= 3.6) glitch = .5; }
  if (t > 4.4 && kaget) {
    if (!scared) { scared = true; sound.scare(); buzz([200, 40, 200]); glitch = .9; $('pos-last').hidden = true; }
    const d = new T.Vector3(); camera.getWorldDirection(d); const k = Math.max(.52, .95 - (t - 4.4) * .9); ghost.root.position.copy(camera.position).addScaledVector(d, k); ghost.root.position.y -= 2.25; ghost.root.rotation.y = Math.atan2(-d.x, -d.z); ghost.root.position.x += (Math.random() - .5) * .025; ghost.head.rotation.set(-.42, 0, Math.sin(t * 38) * .07); light.position.copy(camera.position); light.target.position.copy(ghost.root.position).y += 2.2; if (t > 5.1) glitch = 1;
  } else if (t > 4.4) glitch = Math.min(1, (t - 4.4) * 1.4);
  if (t > 5.7) { ghost.head.rotation.set(0, 0, 0); finish(false); }
}

/* ---------- Suara: dengung, statis, dering, langkah ---------- */
const sound = (() => {
  let ac, out, noise, hum, on = read('pos-sound', true) !== false;
  function init() {
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = .6; out.connect(ac.destination); noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        hum = ac.createGain(); hum.gain.value = 0; hum.connect(out); for (const [f, v] of [[50, .16], [100.6, .06], [37, .14]]) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.value = v; o.connect(g).connect(hum); o.start(); }
        const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; b.type = 'lowpass'; b.frequency.value = 420; g.gain.value = .05; s.connect(b).connect(g).connect(hum); s.start();
      }
      ac.resume();
    } catch { ac = null; }
  }
  function tone(a, b, len, type, vol, at = 0) { if (!ac || !on) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len); }
  function hiss(f, len, vol, at = 0, q = 1) { if (!ac || !on) return; const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + at; s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(b).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + len); }
  const drone = v => { if (ac) hum.gain.setTargetAtTime(on ? v : 0, ac.currentTime, .5); };
  return {
    init, get on() { return on; }, toggle() { on = !on; write('pos-sound', on); init(); drone(.7); if (on) this.click(); }, start() { init(); drone(1); }, stop() { drone(0); }, sleep() { if (ac) ac.suspend(); },
    click() { hiss(2600, .16, .3); tone(90, 60, .08, 'square', .1); }, tick() { tone(1400, 1200, .04, 'square', .07); }, page() { hiss(3800, .18, .16); }, scan() { for (let i = 0; i < 5; i++) tone(700, 700, .05, 'square', .05, i * .45); },
    good() { tone(440, 440, .14, 'triangle', .24); tone(660, 660, .3, 'triangle', .22, .13); }, bad() { tone(170, 120, .5, 'sawtooth', .16); hiss(1800, .6, .3); }, bell(n) { for (let i = 0; i < n; i++) { tone(392, 388, 1.5, 'sine', .16, i * .55); tone(1053, 1040, .6, 'sine', .04, i * .55); } },
    ring() { for (const t of [0, .5, 1.5, 2]) { tone(950, 950, .3, 'square', .05, t); tone(760, 760, .3, 'square', .05, t); } }, voice(real) { for (let i = 0; i < 9; i++) tone((real ? 210 : 95) + Math.random() * 60, (real ? 180 : 70) + Math.random() * 40, .1, 'sawtooth', .07, i * .13); if (!real) hiss(900, 1.4, .16); },
    far() { const k = Math.random(); if (k < .4) { hiss(180, .5, .5); tone(70, 40, .4, 'sine', .3); } else if (k < .7) tone(310, 190, 1.3, 'sine', .05); else for (const t of [0, .3, .6]) hiss(240, .1, .35, t); },
    low() { tone(62, 38, 2.6, 'sawtooth', .16); tone(65.5, 40, 2.6, 'sawtooth', .13); }, steps() { for (let i = 0; i < 22; i++) { hiss(150, .13, .3 + i * .035, i * .85); tone(72, 40, .12, 'sine', .25 + i * .02, i * .85); } }, scare() { for (const f of [310, 467, 622, 881]) tone(f, f * 1.9, 1.1, 'sawtooth', .16); hiss(1500, 1.1, .8); tone(55, 30, 1.2, 'square', .4); },
    dawn() { [262, 330, 392, 523].forEach((f, i) => tone(f, f, .9, 'sine', .15, i * .28)); }
  };
})();

/* ---------- Alur ---------- */
function screens(n) { for (const k of ['menu', 'how', 'note', 'book', 'paused', 'end']) show('pos-' + k, k === n); show('pos-hud', n === 'hud' || n === 'book' || n === 'paused'); if (n) show('pos-last', false); }
function menu() {
  mode = 'menu'; sim = null; demoT = 0; sound.stop(); const open = Math.min(5, read('pos-malam', 0)); night = Math.min(open, 5); $('pos-kaget').setAttribute('aria-pressed', read('pos-kaget', true)); $('pos-kaget').textContent = 'Kejutan: ' + (read('pos-kaget', true) ? 'nyala' : 'mati');
  choose(night, open); screens('menu');
}
function choose(n, open = Math.min(5, read('pos-malam', 0))) { night = n; document.querySelectorAll('#pos-nights button').forEach((b, i) => { b.disabled = i > open; b.setAttribute('aria-pressed', i === n); }); const best = read('pos-best', 0); $('pos-pick').textContent = n < 5 ? `Malam ${n + 1} dari 5. Bertahan sampai jam 6.` : `Tanpa akhir. ${best ? 'Rekor ' + Math.floor(best / 60) + ' menit ' + best % 60 + ' detik.' : 'Bertahan selama mungkin.'}`; }
let after;
function how(next) { sound.init(); mode = 'note'; after = next; screens('how'); }
function note() { sound.init(); mode = 'note'; $('pos-note-title').textContent = night < 5 ? 'Malam ' + (night + 1) : 'Tanpa akhir'; $('pos-note-text').textContent = night < 5 ? NIGHTS[night].start : 'Jamnya berhenti di 11.59. Kamu tetap harus jaga.'; screens('note'); }
function begin() {
  sim = new Shift(RULES, { night: Math.min(night, 4), endless: night > 4, seed: Math.floor(Math.random() * 1e9) }); for (const k in seen) delete seen[k]; flicker = 0; ghost.head.rotation.set(0, 0, 0);
  mode = 'play'; screens('hud'); for (const k of ['pos-ring', 'pos-voice', 'pos-danger']) show(k, false); $('pos-pop').className = ''; sound.start(); look(0); hud(); pop('Hafalkan isi tiap kamera', '', 3200);
}
function finish(won) {
  mode = 'end'; cancel(); sound.stop(); const endless = night > 4, t = Math.floor(sim.t);
  if (won) { sound.dawn(); write('pos-malam', Math.max(read('pos-malam', 0), night + 1)); }
  if (endless && t > read('pos-best', 0)) write('pos-best', t);
  $('pos-title').textContent = won ? 'Jam 6 pagi' : endless ? `Bertahan ${Math.floor(t / 60)} menit ${t % 60} detik` : 'Kursinya kosong'; $('pos-story').textContent = won ? NIGHTS[night].end : 'Pengelola menemukan pos ini kosong. Besok malam ada satpam baru.';
  $('pos-stats').textContent = `${sim.fixed} anomali dibereskan, ${sim.wrong} laporan salah.`; $('pos-next').textContent = won ? (night < 4 ? 'Malam berikutnya' : 'Tanpa akhir') : 'Coba lagi'; $('pos-next').onclick = () => { if (won) night++; note(); }; screens('end');
}
function pause() { if (mode !== 'play' && mode !== 'book') return; mode = 'pause'; sound.stop(); screens('paused'); }
function resume() { if (mode !== 'pause' && mode !== 'book') return; if (mode === 'pause') sound.start(); mode = 'play'; last = performance.now(); screens('hud'); }
function bind() {
  ROOMS.forEach((r, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = i + 1; b.setAttribute('aria-label', 'Kamera ' + (i + 1) + ', ' + r.name); b.onclick = () => look(i); $('pos-cams').append(b); });
  TYPES.forEach(([k, n]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.type = k; b.textContent = n; b.onclick = () => send(k); $('pos-types').append(b); });
  const no = document.createElement('button'); no.type = 'button'; no.dataset.batal = ''; no.textContent = 'Batal'; no.onclick = cancel; $('pos-types').append(no);
  for (let i = 0; i < 6; i++) { const b = document.createElement('button'); b.type = 'button'; b.textContent = i < 5 ? i + 1 : '∞'; b.setAttribute('aria-label', i < 5 ? 'Malam ' + (i + 1) : 'Tanpa akhir'); b.onclick = () => choose(i); $('pos-nights').append(b); }
  PEOPLE.forEach(p => { const li = document.createElement('li'), i = document.createElement('i'), s = document.createElement('span'), n = document.createElement('b'); i.style.background = SHIRT[p.shirt]; n.textContent = `${p.unit}  ${p.name}`; s.append(n, `baju ${p.shirt}, ${TRAIT[p.trait]}`); li.append(i, s); $('pos-people').append(li); });
  /* pakai click (jari sudah diangkat), supaya tombol yang baru muncul tidak ikut terpencet */
  $('pos-canvas').addEventListener('click', e => { const c = $('pos-canvas'); tap(e.offsetX / c.clientWidth, e.offsetY / c.clientHeight); });
  $('pos-prev').onclick = () => look(view - 1); $('pos-nextcam').onclick = () => look(view + 1); $('pos-ring').onclick = answer; $('pos-book-open').onclick = book; $('pos-book-close').onclick = $('pos-resume').onclick = resume; $('pos-pause').onclick = pause;
  $('pos-start').onclick = () => read('pos-tahu', false) ? note() : how(note); $('pos-how-open').onclick = () => how(menu); $('pos-how-ok').onclick = () => { write('pos-tahu', true); after(); }; $('pos-go').onclick = begin; $('pos-menu-back').onclick = $('pos-quit').onclick = menu; $('pos-kaget').onclick = () => { write('pos-kaget', !read('pos-kaget', true)); $('pos-kaget').setAttribute('aria-pressed', read('pos-kaget', true)); $('pos-kaget').textContent = 'Kejutan: ' + (read('pos-kaget', true) ? 'nyala' : 'mati'); };
  const m = $('pos-mute'); m.setAttribute('aria-pressed', sound.on); m.onclick = () => { sound.toggle(); if (mode === 'menu') sound.stop(); m.setAttribute('aria-pressed', sound.on); }; document.querySelectorAll('#box-pos [data-exit]').forEach(b => { b.onclick = () => history.back(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); sound.sleep(); } });
  window.addEventListener('keydown', e => { if ($('stage').hidden || $('box-pos').hidden) return; if (e.key === 'p' || e.key === 'Escape') { mode === 'pause' || mode === 'book' ? resume() : pause(); return; } if (mode !== 'play') return; if (e.key >= '1' && e.key <= '8') look(+e.key - 1); else if (e.key === 'ArrowLeft') look(view - 1); else if (e.key === 'ArrowRight') look(view + 1); else if (e.key === 'b') book(); });
}
export function open() { if (!renderer) { build(); bind(); } enter(rooms[0]); size(); menu(); cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(frame); }
export const handlers = { layout: size, leaveFull: pause, close() { cancelAnimationFrame(raf); mode = 'menu'; sound.stop(); sound.sleep(); window.dispatchEvent(new Event('gamescore')); } };
export const debug = { get sim() { return sim; }, get mode() { return mode; }, get view() { return view; }, get near() { return near; }, ROOMS, RULES, look, tap, areas, stage, tick, draw, begin, lost, choose, menu, ghost: () => ghost, renderer: () => renderer, target: () => target, pure() { renderer.setRenderTarget(target); renderer.render(scene, camera); const b = new Uint16Array(target.width * target.height * 4); renderer.readRenderTargetPixels(target, 0, 0, target.width, target.height, b); renderer.setRenderTarget(null); return b; } };
