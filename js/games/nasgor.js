/* Nasi Goreng Tengah Malam: tampilan, kamera paranormal, suara, alur. Aturan di nasgor-sim.js,
   pemandangan di nasgor-room.js, karakter di nasgor-cast.js. Suara orang dan hantu: ElevenLabs. */
import * as T from '../vendor/three.module.min.js';
import { Night, BAHAN, LINES, SAY, NIGHTS, NEAR } from './nasgor-sim.js?v=1';
import { CAST, GHOST, build as sculptCast, animate } from './nasgor-cast.js?v=1';
import { replay } from './nasgor-clay.js?v=1';
import { buildWorld, buildPhone, WOK } from './nasgor-room.js?v=1';

const $ = id => document.getElementById(id), { sin, cos, min, max, abs, PI } = Math;
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* mode privat */ } };
const rp = v => 'Rp' + v.toLocaleString('id-ID'), VOICE = '../../assets/audio/nasgor/';
const WHY = { kamera: 'Dia sadar sedang dilihat lewat kamera', tatap: 'Dia melihat matamu', berdiri: 'Kamu berdiri, padahal dia belum pergi', makan: 'Uangnya berubah jadi daun', lama: 'Dia bosan menunggu' };

let renderer, scene, camera, world, phone, finderRT, finderCam, lensScene, lensCam, lens, W = 0, H = 0, scale = 1, raf = 0, last = 0, time = 0;
let mode = 'menu', sim, night = 0, flick = 0, dark = 0, shock = null, talk = null, visitor = null, near = 0, box = { x: .5, y: .4 }, slow = 0, frames = 0, beat = 0, demo = null, after;

/* ---------- Karakter: dipahat di worker, disusun di sini ---------- */
const people = {}, waiting = Object.keys({ ...CAST, ...GHOST }).sort((a, b) => ORDER(a) - ORDER(b)); function ORDER(k) { return ['lila', 'bagas', 'tuyul', 'ucup', 'kunti', 'ratna', 'pocong', 'darmo', 'sundel', 'rata'].indexOf(k); }
function adopt(name, parts) {
  if (people[name]) return; if (parts) replay(parts); let a; try { a = sculptCast(CAST[name] || GHOST[name]); } finally { replay(null); }
  a.seed = waiting.length * .17; a.name = name; a.child = name === 'ucup' || name === 'tuyul'; a.root.visible = false; scene.add(a.root); people[name] = a; if (renderer) renderer.compile(scene, camera);
}
function hire() {
  const n = (navigator.hardwareConcurrency || 2) >= 6 ? 2 : 1;
  for (let i = 0; i < n; i++) {
    let w, job; const next = () => { job = waiting.shift(); if (job) w.postMessage(job); else w.terminate(); }, broken = () => { if (w) w.terminate(); if (job && !people[job]) waiting.unshift(job); manual(); };
    try { w = new Worker(new URL('./nasgor-worker.js?v=1', import.meta.url), { type: 'module' }); w.onmessage = e => { adopt(e.data.name, e.data.parts); next(); }; w.onerror = broken; next(); } catch { broken(); }
  }
}
function manual() { const k = waiting.shift(); if (!k) return; setTimeout(() => { adopt(k); manual(); }, 60); }   // browser tanpa module worker

/* ---------- Gambar ---------- */
const LENS = `
uniform sampler2D map; uniform float time, focus, alarm; uniform vec2 size; varying vec2 vUv;
float rnd(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec2 uv = vUv; float bad = 1. - focus; uv.x += (rnd(vec2(floor(uv.y * 34.), floor(time * 18.))) - .5) * (bad * .22 + alarm * .05 + .002);
  float s = .002 + bad * .02; vec3 c = texture2D(map, uv).rgb * .4 + (texture2D(map, uv + vec2(s, 0.)).rgb + texture2D(map, uv - vec2(s, 0.)).rgb) * .3;
  float l = dot(c, vec3(.34, .52, .14)), g = pow(l / (l + .55), .8) * 1.25, n = rnd(floor(vUv * size * .7) + floor(time * 24.)); vec3 o = mix(vec3(.02, .07, .07), vec3(.62, 1., .86), g); o = mix(o, c / (c + .5), .2);
  o += (n - .5) * (.1 + bad * .75 + alarm * .18); o *= .9 + .1 * sin(vUv.y * size.y * 1.6); o = mix(o, o * vec3(1.5, .45, .4), alarm * .75); vec2 v = vUv - .5; o *= 1.08 - dot(v, v) * 1.3;
  gl_FragColor = vec4(max(o, 0.), 1.);
  #include <colorspace_fragment>
}`;
function build() {
  renderer = new T.WebGLRenderer({ canvas: $('nasgor-canvas'), antialias: true, powerPreference: 'high-performance' }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
  scene = new T.Scene(); camera = new T.PerspectiveCamera(56, 2, .05, 40); scene.add(camera); world = buildWorld(scene); phone = buildPhone(); phone.visible = false; phone.position.set(.015, -.1, -.33); phone.rotation.x = -.12; camera.add(phone);
  finderRT = new T.WebGLRenderTarget(256, 256, { type: T.HalfFloatType, samples: 2 }); finderCam = new T.PerspectiveCamera(); lens = new T.ShaderMaterial({ uniforms: { map: { value: finderRT.texture }, time: { value: 0 }, focus: { value: 0 }, alarm: { value: 0 }, size: { value: new T.Vector2(256, 256) } }, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: LENS, depthTest: false });
  lensScene = new T.Scene(); lensScene.add(new T.Mesh(new T.PlaneGeometry(2, 2), lens)); lensCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); hire();
}
const finder = () => { const h = H * .62, w = min(h * .92, W * .5); return { w, h, x: box.x * W - w / 2, y: box.y * H - h / 2 }; };
function size(w = W, h = H) { W = w; H = h; if (!renderer || !w) return; renderer.setPixelRatio(min(window.devicePixelRatio || 1, max(1, 720 / h)) * scale); renderer.setSize(w, h, false); fit(); }
function fit() { camera.aspect = W / H; camera.updateProjectionMatrix(); const f = finder(), k = renderer.getPixelRatio(), a = Math.round(f.w * k), b = Math.round(f.h * k); if (finderRT.width !== a || finderRT.height !== b) { finderRT.setSize(a, b); lens.uniforms.size.value.set(f.w, f.h); } }
function draw() {
  const real = visitor && visitor.ghost && people[visitor.ghost], fake = visitor && people[visitor.who], look = sim && sim.cam && mode === 'play';
  if (look) {   // bidikan kamera: pemandangan yang sama, tetapi wujudnya yang asli
    const f = finder(); if (real) { copyPose(fake, real); fake.root.visible = false; real.root.visible = true; }
    finderCam.copy(camera, false); finderCam.setViewOffset(W, H, f.x, f.y, f.w, f.h); finderCam.updateMatrixWorld(); renderer.setRenderTarget(finderRT); renderer.render(scene, finderCam); renderer.setRenderTarget(null); if (real) { real.root.visible = false; fake.root.visible = true; }
    renderer.render(scene, camera); renderer.autoClear = false; renderer.setViewport(f.x, H - f.y - f.h, f.w, f.h); renderer.setScissor(f.x, H - f.y - f.h, f.w, f.h); renderer.setScissorTest(true); renderer.render(lensScene, lensCam); renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H); renderer.autoClear = true;
  } else renderer.render(scene, camera);
}
function copyPose(a, b) { b.root.position.copy(a.root.position); b.root.rotation.copy(a.root.rotation); if (b.p.wrap) b.root.position.y += abs(sin(time * 5)) * .05 * a.walk; }

/* ---------- Pandangan ---------- */
const POSE = { stand: [[.02, 1.55, 1.05], [.03, 1.24, -.7], 51], cam: [[0, 1.5, 1.0], [0, 1.37, -.7], 46], seat: [[1.02, 1.17, 2.78], [.36, 1.2, -.2], 56], face: [[1.0, 1.15, 2.84], [.62, 1.42, 1.75], 56], faceChild: [[1.0, 1.15, 2.84], [.62, 1.08, 1.75], 54], duck: [[1.0, 1.1, 2.72], [.9, .52, 2.02], 56], menu: [[-.75, 1.42, -3.35], [.98, 1.12, .1], 44], end: [[-2.6, 1.9, -4.6], [.6, 1.2, 0], 42] };
const eye = new T.Vector3(...POSE.menu[0]), aim = new T.Vector3(...POSE.menu[1]), v1 = new T.Vector3(), v2 = new T.Vector3(); let fov = 44;
function gaze(name, k) { const p = POSE[name]; eye.lerp(v1.set(...p[0]), k); aim.lerp(v1.set(...p[1]), k); fov += (p[2] - fov) * k; camera.position.copy(eye); camera.position.y += sin(time * 1.3) * .004; const shake = near * .006; camera.position.x += (Math.random() - .5) * shake; camera.lookAt(aim); const f = fov * (W / H < 1.6 ? 1.12 : 1); if (abs(camera.fov - f) > .01) { camera.fov = f; camera.updateProjectionMatrix(); } }

/* ---------- Gerak pembeli ---------- */
const smooth = x => { x = min(1, max(0, x)); return x * x * (3 - 2 * x); }, turn = (a, b, k) => { let d = (b - a) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return a + d * k; };
function spot(a) { return a.child ? -.6 : -.68; }
function walkers(dt) {
  for (const k in people) people[k].root.visible = false; if (!visitor || shock) return;
  const c = visitor, a = people[c.who], g = c.ghost && people[c.ghost], r = a.root; let sp = 0, face = 0;
  if (c.st === 'intai' || (c.st === 'pergi' && c.fled)) { if (c.st === 'intai') lurk(g, c); return; }
  a.root.visible = true; const side = c.side;
  if (c.st === 'datang') { const k = smooth(c.t / 2.7); r.position.set(side * 4.2 * (1 - k), 0, -1.45 + (spot(a) + 1.45) * smooth((k - .55) / .45)); sp = 1 - smooth((c.t - 1.9) / .8); face = -side * PI / 2 * (1 - smooth((k - .7) / .3)); }
  else if (c.st === 'pergi') { const k = smooth(c.t / 3.2); r.position.set(-side * 5.2 * k * k, 0, spot(a) - .6 * smooth(k * 2)); sp = smooth(c.t * 2); face = -side * PI / 2; }
  else r.position.set(0, 0, spot(a));
  r.rotation.y = turn(r.rotation.y, face, min(1, dt * 8)); a.walk = sp; r.position.y = abs(sin(time * 7.2)) * .022 * sp + (a.child ? .34 * smooth((r.position.z + 1.05) / .4) : 0); if (g) { g.walk = sp; g.mood = 0; }
  const calm = c.st === 'pesan' ? c.sabar / sim.cfg.sabar : 1; a.mood = c.st === 'terima' ? 1 : c.angry ? -1 : c.st === 'pesan' ? (calm > .6 ? .55 : calm > .3 ? 0 : -.8) : .2; a.wave = c.st === 'terima' ? 1 : 0; a.tilt = c.st === 'pesan' && calm < .35 ? sin(time * 1.6) * .07 : 0;
  const saying = talk && talk.who === c.who && talk.t > 0 ? 1 : 0, eyeX = c.st === 'pesan' && !saying && sin(time * .6 + a.seed) > .5 ? .5 : .05; animate(a, time, saying, [sp > .3 ? 0 : eyeX, sp > .3 ? 0 : saying ? .1 : -.25]);
  if (g) { const s = c.sadar; g.tilt = s > .35 ? sin(time * 20) * .03 + s * .4 : 0; animate(g, time, 0, [0, .15 + s * .2]); }
}
function lurk(g, c) {   // wujud asli berpindah saat lampu berkedip
  if (!g) return; g.root.visible = !(flick > .28 && c.phase !== 'jauh'); const close = c.phase === 'dekat'; g.walk = 0; g.tilt = close ? .22 + sin(time * 1.4) * .1 : sin(time * .5) * .12;
  if (close) { g.root.position.set(.62, 0, 1.75 + (g.child ? .12 : 0)); g.root.rotation.set(g.child ? .04 : .1, Math.atan2(.38, 1.05), 0); } else { g.root.position.set(c.near ? 1.25 : -.05, g.child && !c.near ? .34 : 0, c.near ? .1 : spot(g)); g.root.rotation.set(0, c.near ? .1 : .3, 0); }
  animate(g, time, talk && talk.who === c.ghost && talk.t > 0 ? 1 : 0, [close ? 0 : .1, close ? -.5 : 0]);
}

/* ---------- Suara ---------- */
const sound = (() => {
  let ac, out, bus, noise, air, fry, pulse, on = read('nasgor-sound', true) !== false; let asked = false; const raw = {}, clip = {}, live = new Set();
  function fetchAll() { if (asked) return; asked = true; const l = ['kaget']; for (const k in LINES) l.push(...['pesan1', 'pesan2', 'makasih', 'kesal', 'foto'].map(x => k + '-' + x)); for (const k in GHOST) l.push(...['1', '2', '3', 'marah'].map(x => k + '-' + x)); (async () => { const one = async () => { for (let f; (f = l.shift());) try { const r = await fetch(new URL(VOICE + f + '.mp3?v=1', import.meta.url)); if (r.ok) raw[f] = await r.arrayBuffer(); decode(f); } catch { /* teks tetap tampil */ } }; await Promise.all([one(), one(), one(), one()]); })(); }
  function decode(f) { if (!ac || !raw[f] || clip[f]) return; const b = raw[f]; raw[f] = null; ac.decodeAudioData(b, d => { clip[f] = d; }, () => {}); }
  function init() {
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createDynamicsCompressor(); out.threshold.value = -12; out.ratio.value = 5; out.connect(ac.destination); bus = ac.createGain(); bus.gain.value = 1; bus.connect(out); noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        air = ac.createGain(); air.gain.value = 0; air.connect(bus); const loop = (type, f, q, v, to) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = v; s.connect(b).connect(g).connect(to); s.start(0, Math.random()); return g; }; loop('lowpass', 240, .5, .1, air);
        for (const [f, r, v] of [[4300, 17, .011], [3900, 13.3, .008], [5200, 21, .005]]) { const o = ac.createOscillator(), g = ac.createGain(), m = ac.createOscillator(), mg = ac.createGain(), s = ac.createOscillator(), sg = ac.createGain(), q = ac.createGain(); o.frequency.value = f; g.gain.value = v * .5; m.type = 'square'; m.frequency.value = r; mg.gain.value = v * .5; m.connect(mg).connect(g.gain); s.frequency.value = .11 + r * .004; sg.gain.value = .5; q.gain.value = .5; s.connect(sg).connect(q.gain); o.connect(g).connect(q).connect(air); o.start(); m.start(); s.start(); }   // jangkrik
        fry = ac.createGain(); fry.gain.value = 0; fry.connect(bus); loop('bandpass', 5200, .6, .22, fry); loop('bandpass', 2100, .8, .08, fry); pulse = 0;
      }
      ac.resume(); for (const f in raw) decode(f);
    } catch { ac = null; }
  }
  function tone(a, b, len, type, vol, at = 0) { if (!ac || !on) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(bus); o.start(t); o.stop(t + len); }
  function hiss(f, len, vol, at = 0, q = 1) { if (!ac || !on) return; const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + at; s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(b).connect(g).connect(bus); s.start(t, Math.random()); s.stop(t + len); }
  function say(f, { vol = 1, pan = 0, dull = 0 } = {}) { const b = clip[f]; if (!b) return 0; if (!ac || !on) return b.duration; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = vol; let n = s; if (dull) { const l = ac.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = dull; n = n.connect(l); } if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; n = n.connect(p); } n.connect(g).connect(bus); s.start(); live.add(s); s.onended = () => live.delete(s); return b.duration; }
  const quiet = () => { for (const s of live) try { s.stop(); } catch { /* sudah selesai */ } live.clear(); };
  return {
    init, fetchAll, say, quiet, get on() { return on; }, get clips() { return Object.keys(clip).length; }, toggle() { on = !on; write('nasgor-sound', on); init(); if (!on) quiet(); this.ambient(mode === 'play' ? 1 : .6); if (on) this.tick(); },
    ambient(v) { if (ac) { air.gain.setTargetAtTime(on ? v : 0, ac.currentTime, .4); if (!v) fry.gain.setTargetAtTime(0, ac.currentTime, .1); } }, sizzle(v) { if (ac && abs(v - pulse) > .02) { pulse = v; fry.gain.setTargetAtTime(on ? v : 0, ac.currentTime, .12); } }, sleep() { if (ac) ac.suspend(); }, wake() { if (ac) ac.resume(); },
    tick() { tone(1200, 900, .05, 'triangle', .12); }, plop(k) { hiss(k === 'kecap' ? 900 : 3400, .3, .3); tone(k === 'telur' ? 420 : 260, 130, .12, 'sine', .22); }, clank() { tone(2300 + Math.random() * 900, 1700, .07, 'triangle', .07); hiss(5200, .09, .12); }, ready() { tone(880, 880, .12, 'sine', .16); tone(1320, 1320, .3, 'sine', .16, .1); }, coin() { [1560, 2080, 2600].forEach((f, i) => tone(f, f, .22, 'triangle', .13, i * .07)); }, bad() { tone(210, 130, .4, 'sawtooth', .1); },
    shutter() { hiss(3200, .06, .4); tone(1900, 2500, .12, 'sine', .07, .05); hiss(1800, .5, .1, .06); }, off() { tone(1700, 700, .12, 'sine', .07); }, zap() { for (let i = 0; i < 5; i++) hiss(2600, .05, .22, i * .07 + Math.random() * .03, 3); tone(100, 96, .4, 'sawtooth', .06); }, steps(v = .4, n = 5) { for (let i = 0; i < n; i++) { hiss(210, .15, v * (1 - i / n * .7), i * .5); tone(74, 46, .1, 'sine', v * .5 * (1 - i / n * .7), i * .5); } }, heart(v) { tone(58, 40, .15, 'sine', v); tone(52, 36, .17, 'sine', v * .75, .19); }, low() { tone(66, 40, 2.4, 'sawtooth', .1); tone(69.5, 41, 2.4, 'sawtooth', .09); }, creak() { tone(180, 260, .35, 'sawtooth', .025); hiss(400, .3, .12); }, dawn() { [262, 330, 392, 523].forEach((f, i) => tone(f, f, .9, 'sine', .13, i * .26)); }
  };
})();
function speak(file, who, text, opt) { sound.quiet(); const d = sound.say(file, opt) || max(1.4, text.length * .062); talk = { who, t: d, text }; return d; }

/* ---------- HUD ---------- */
const show = (id, on) => { if ($(id).hidden === !!on) $(id).hidden = !on; }, seen = {}, put = (id, v) => { if (seen[id] !== v) { seen[id] = v; $(id).textContent = v; } }, css = (id, k, v) => { const q = id + k; if (seen[q] !== v) { seen[q] = v; $(id).style.setProperty(k, v); } }, flag = (id, c, on) => { const q = id + '.' + c; if (seen[q] !== !!on) { seen[q] = !!on; $(id).classList.toggle(c, !!on); } };
let popT = 0; function pop(msg, kind = '', ms = 2200) { const e = $('nasgor-pop'); e.textContent = msg; e.className = kind; void e.offsetWidth; e.classList.add('go'); e.style.animationDuration = ms + 'ms'; clearTimeout(popT); popT = setTimeout(() => { e.className = ''; }, ms); }
const icon = k => `<svg class="food" aria-hidden="true"><use href="#f-${k}"/></svg>`;
function order(c) { $('nasgor-name').textContent = CAST[c.who].name; $('nasgor-text').textContent = LINES[c.who][c.line][0]; $('nasgor-want').innerHTML = BAHAN.filter(([k]) => c.order[k]).map(([k, n]) => `<li>${icon(k)}<span class="sr">${n}</span>${c.order[k]}</li>`).join(''); }
const buzz = p => { if (navigator.vibrate) navigator.vibrate(p); };
function hud() {
  const m = sim.clock, c = sim.c, w = sim.wok, play = !shock, wait = c && c.st === 'pesan'; put('nasgor-clock', String(Math.floor(m / 60) % 24).padStart(2, '0') + '.' + String(m % 60).padStart(2, '0')); put('nasgor-money', rp(sim.money) + (sim.endless ? '' : ' / ' + (sim.target / 1000) + 'rb')); flag('nasgor-money', 'ok', !sim.endless && sim.money >= sim.target);
  if (seen.nyali !== sim.nyali) { seen.nyali = sim.nyali; $('nasgor-nyali').setAttribute('aria-label', 'Nyali ' + sim.nyali + ' dari 3'); $('nasgor-nyali').querySelectorAll('i').forEach((e, i) => e.classList.toggle('mati', i >= sim.nyali)); }
  show('nasgor-order', play && wait && !sim.seat); if (wait) { css('nasgor-sabar', '--v', Math.round(c.sabar / sim.cfg.sabar * 100) + '%'); flag('nasgor-sabar', 'habis', c.sabar < sim.cfg.sabar * .3); }
  const cook = play && !sim.seat && !sim.cam; show('nasgor-bahan', cook); show('nasgor-right', play && !sim.seat); show('nasgor-seat', play && sim.seat);
  for (const [k] of BAHAN) { const n = w ? w.has[k] || 0 : 0, id = 'nasgor-b-' + k; if (seen[id] !== n) { seen[id] = n; const b = $(id); b.querySelector('b').textContent = n || ''; b.classList.toggle('ada', n > 0); } }
  show('nasgor-cook', cook && w); if (w) { const done = w.cook >= 1; put('nasgor-state', w.burnt ? 'Gosong!' : done ? 'Matang' : 'Usap untuk aduk'); css('nasgor-bar', '--v', Math.round(min(1, w.cook) * 100) + '%'); flag('nasgor-bar', 'gosong', w.cook > 1.45); show('nasgor-serve', done); $('nasgor-serve').disabled = !wait; }
  css('nasgor-batt', '--v', Math.round(sim.battery) + '%'); flag('nasgor-batt', 'habis', sim.battery < 25); flag('nasgor-cam', 'on', sim.cam); put('nasgor-cam-t', sim.cam ? 'Turunkan' : 'Kamera'); show('nasgor-finder', sim.cam && play); if (!sim.cam) flag('nasgor-hud', 'bidik', false);
  if (sim.cam) { const f = finder(); css('nasgor-finder', 'left', Math.round(f.x) + 'px'); css('nasgor-finder', 'top', Math.round(f.y) + 'px'); css('nasgor-finder', 'width', Math.round(f.w) + 'px'); css('nasgor-finder', 'height', Math.round(f.h) + 'px'); put('nasgor-lens', c && c.ghost && c.sadar > .45 && sim.focus >= 1 ? 'DIA MULAI SADAR' : sim.focus < 1 ? 'MENCARI SINYAL' : 'REC'); flag('nasgor-hud', 'bidik', true); flag('nasgor-finder', 'awas', c && c.ghost && c.sadar > .45); }
  const s = talk && talk.t > 0 && !(wait && talk.first) ? talk.text : ''; put('nasgor-sub', s); show('nasgor-sub', !!s && play); flag('nasgor-duck', 'on', sim.duck); const stalk = c && c.st === 'intai'; put('nasgor-tip', sim.seat && night < 2 && !sim.endless ? (sim.duck ? 'Lepas untuk mengintip' : stalk && c.phase !== 'jauh' ? 'Tunduk! Tahan tombolnya' : stalk ? 'Diam. Jangan berdiri dulu' : 'Sudah aman, silakan berdiri') : ''); css('nasgor-hud', '--takut', near.toFixed(2));
}

/* ---------- Kejadian ---------- */
function react(e) {
  const c = e.c, t = e.type;
  if (t === 'datang') { visitor = c; c.side = Math.random() < .5 ? -1 : 1; const r = people[c.who].root; r.position.set(c.side * 4.2, 0, -1.45); r.rotation.set(0, -c.side * PI / 2, 0); sound.steps(.22, 5); if (c.clue) setTimeout(() => { if (mode === 'play' && visitor === c) { flick = .5; sound.zap(); } }, 1500); }
  else if (t === 'pesan') { order(c); speak(`${c.who}-pesan${c.line + 1}`, c.who, LINES[c.who][c.line][0]); talk.first = true; if (sim.night === 0 && !sim.endless && sim.done === 0) pop('Cek dulu pakai Kamera', '', 2800); }
  else if (t === 'foto') speak(c.who + '-foto', c.who, SAY[c.who].foto);
  else if (t === 'nasi') hintStir(); else if (t === 'bahan') { sound.plop(e.k); buzz(12); } else if (t === 'matang') { sound.ready(); buzz(25); } else if (t === 'gosong') { sound.bad(); pop('Nasinya gosong', 'bad'); } else if (t === 'buang') sound.bad();
  else if (t === 'bayar') { sound.coin(); world.plate.visible = true; speak(c.who + '-makasih', c.who, SAY[c.who].makasih); pop(e.bad ? `Pesanan kurang pas, +${rp(e.pay)}` : e.burnt ? `Gosong, +${rp(e.pay)}` : `+${rp(e.pay)}` + (e.tip ? `  (tip ${rp(e.tip)})` : ''), e.bad || e.burnt ? '' : 'good'); }
  else if (t === 'daun') { world.plate.visible = true; flick = .9; sound.zap(); } else if (t === 'pulang') world.plate.visible = false;
  else if (t === 'kesal') { c.angry = true; if (e.why === 'duduk') speak(c.who + '-kesal', c.who, SAY[c.who].kesal, sim.seat ? { vol: .8, pan: -.3 } : {}); pop(e.why === 'duduk' ? 'Ternyata orang biasa. Dia batal beli' : 'Kelamaan, dia pergi', 'bad'); }
  else if (t === 'kamera') { sound.shutter(); centre(); } else if (t === 'tutup') sound.off(); else if (t === 'habis') pop('Baterai habis, tunggu terisi', 'bad');
  else if (t === 'duduk') sound.creak(); else if (t === 'berdiri') sound.creak();
  else if (t === 'intai') { c.fled = true; talk = null; sound.quiet(); flick = .8; sound.zap(); sound.low(); }
  else if (t === 'panggil') { const s = SAY[c.ghost][e.i]; setTimeout(() => { if (mode === 'play' && visitor === c && c.st === 'intai') speak(`${c.ghost}-${e.i + 1}`, c.ghost, s, { pan: c.phase === 'dekat' ? .1 : -.35, vol: c.phase === 'dekat' ? 1.15 : .85 }); }, e.i ? 500 : 900); }
  else if (t === 'mendekat') { flick = NEAR; sound.zap(); sound.steps(.55, 3); } else if (t === 'dekat') { sound.low(); buzz([40, 60, 40]); } else if (t === 'mundur') { flick = .5; sound.zap(); } else if (t === 'hilang') { flick = .7; sound.zap(); sound.steps(.5, 6); if (night < 2 && !sim.endless) pop('Dia sudah pergi', 'good'); }
  else if (t === 'kaget') scare(e); else if (t === 'sadar') { show('nasgor-why', false); shock = null; dark = 0; visitor = null; world.plate.visible = false; near = 0; if (sim.nyali === 1) pop('Nyalimu tinggal satu', 'bad', 2600); }
  else if (t === 'kalah') { /* tunggu adegan kagetnya selesai */ } else if (t === 'pagi' || t === 'kurang') finish(t);
}
let toldStir = false; function hintStir() { sound.clank(); if (!toldStir && night === 0) { toldStir = true; pop('Usap layar untuk mengaduk', '', 2600); } }
function centre() { const a = visitor && people[visitor.who], y = a ? (a.child ? 1.36 : a.head.position.y * a.root.scale.x - .06) : 1.4; v1.set(0, y, -.68); const p = POSE.cam, q = camera.clone(false); q.position.set(...p[0]); q.lookAt(...p[1]); q.fov = p[2]; q.updateProjectionMatrix(); q.updateMatrixWorld(); v1.project(q); box = { x: .5 + v1.x / 2, y: max(.43, min(.52, .5 - v1.y / 2)) }; fit(); }
function aimed() { if (!sim.cam || !visitor) return false; const a = people[visitor.who]; v1.copy(a.root.position); v1.y += a.child ? 1.02 : 1.42; v1.project(camera); const f = finder(), x = (v1.x / 2 + .5) * W, y = (.5 - v1.y / 2) * H; return x > f.x - f.w * .1 && x < f.x + f.w * 1.1 && y > f.y - f.h * .1 && y < f.y + f.h * 1.1; }
function scare(e) { const kaget = read('nasgor-kaget', true); shock = { t: 0, c: e.c, why: e.why, kaget, last: sim.nyali <= 0 }; talk = null; sound.quiet(); show('nasgor-why', false); if (kaget) { sound.say('kaget', { vol: 1.2 }); setTimeout(() => sound.say(e.c.ghost + '-marah', { vol: 1.2 }), 350); buzz([200, 40, 200]); } else { sound.low(); setTimeout(() => sound.say(e.c.ghost + '-marah', { vol: .5, dull: 900 }), 400); } $('nasgor-why').textContent = WHY[e.why]; }
function shocked(dt) {
  const s = shock, g = people[s.c.ghost]; s.t += dt; for (const k in people) people[k].root.visible = false;
  if (s.kaget && s.t < 1.5) { dark = 0; g.root.visible = true; camera.getWorldDirection(v2); const k = max(.4, .95 - s.t * 2.2), sc = g.root.scale.x, hy = g.head.position.y * sc + .03; g.root.position.copy(camera.position).addScaledVector(v2, k); g.root.position.y = camera.position.y + v2.y * k - hy; g.root.position.x += (Math.random() - .5) * .02; g.root.rotation.set(0, Math.atan2(-v2.x, -v2.z), 0); g.tilt = sin(s.t * 40) * .09; g.walk = 0; animate(g, time, 1, [0, 0]); world.main.position.copy(camera.position).addScaledVector(v2, -.75).y += .55; world.main.target.position.copy(g.root.position).y += hy; }
  else { dark = 1; world.main.position.set(.06, 1.98, .34); world.main.target.position.set(0, .85, -.75); }
  if (s.t > (s.kaget ? 1.5 : .8)) show('nasgor-why', true); if (s.last && s.t > 3.4) { shock = null; dark = 0; finish('kalah'); }
}

/* ---------- Putaran utama ---------- */
function frame(now) {
  raf = requestAnimationFrame(frame); const real = (now - last) / 1000; last = now; if (mode === 'pause') return; tick(min(real, .08)); draw();
  if (real < .25 && !document.hidden) { slow += real; if (++frames >= 50) { if (slow / frames > .034 && scale > .62) { scale *= .85; size(); } slow = frames = 0; } }   // HP lemah: kecilkan resolusi
}
function tick(dt) {
  time += dt; flick = max(0, flick - dt);
  if (talk && (talk.t -= dt) <= 0) talk = null;
  if (mode === 'play') {
    sim.step(dt, aimed()); const l = sim.events; sim.events = []; for (const e of l) react(e); if (mode !== 'play') return;
    if (!sim.c && visitor) { visitor = null; world.plate.visible = false; } if (visitor && visitor.st === 'pergi') world.plate.visible = false;
    const c = visitor, want = shock ? 0 : c && c.st === 'intai' ? (c.phase === 'dekat' ? .55 + c.sadar * .45 : c.phase === 'siap' ? .4 : .15) : c && c.ghost && sim.cam ? c.sadar * .8 : 0; near += (want - near) * min(1, dt * 4); if (near > .12 && (beat -= dt) <= 0) { beat = 1.15 - near * .65; sound.heart(.2 + near * .5); }
    if (!shock) { gaze(sim.seat ? (sim.duck ? 'duck' : c && c.st === 'intai' && c.phase === 'dekat' ? (people[c.ghost].child ? 'faceChild' : 'face') : 'seat') : sim.cam ? 'cam' : 'stand', min(1, dt * (sim.seat ? 5 : 6))); phone.visible = sim.duck; phone.position.y += ((sim.duck ? -.1 : -.4) - phone.position.y) * min(1, dt * 9); walkers(dt); } else shocked(dt);
    const w = sim.wok; sound.sizzle(w && !shock ? .3 + (w.burnt ? .25 : 0) : 0); lens.uniforms.focus.value = sim.focus; lens.uniforms.alarm.value = c && c.ghost ? smooth((c.sadar - .3) / .6) : 0; lens.uniforms.time.value = time % 300; hud();
  } else {
    gaze(mode === 'end' ? 'end' : 'menu', mode === 'menu' ? 1 : min(1, dt * 2)); phone.visible = false; for (const k in people) people[k].root.visible = false; if (Math.random() < dt * .12) flick = .5;
    demo = people.lila; if (demo) { const spook = flick > .15 && people.kunti, a = spook || demo; a.root.visible = true; a.root.position.set(-1.05, 0, -1.0); a.root.rotation.set(0, PI + .12, 0); a.mood = .5; a.walk = 0; a.wave = 0; a.tilt = 0; animate(a, time, 0, [.1, .05]); }
  }
  const close = visitor && visitor.st === 'intai' && visitor.phase === 'dekat' && !shock; world.near.position.copy(camera.position); world.near.position.y += .35; world.near.intensity = (mode === 'play' ? (close ? 1.5 : 0) : 5) * (flick > .15 ? .4 : 1);
  world.wok.spat.visible = !(sim && sim.cam); world.update(time, dt, mode === 'play' ? sim.wok : mode === 'menu' ? menuWok : null, flick, dark);
}
const menuWok = { cook: .7, has: { telur: 1, kecap: 1, cabe: 1 }, burnt: false };

/* ---------- Alur ---------- */
const PANEL = ['menu', 'how', 'note', 'paused', 'end'];
function screens(n) { for (const k of PANEL) show('nasgor-' + k, k === n); show('nasgor-hud', n === 'hud' || n === 'paused'); }
const kagetLabel = () => { const k = read('nasgor-kaget', true); $('nasgor-kaget').setAttribute('aria-pressed', k); $('nasgor-kaget').textContent = 'Kejutan: ' + (k ? 'nyala' : 'mati'); };
function menu() { mode = 'menu'; sim = null; shock = null; visitor = null; talk = null; dark = 0; near = 0; world.plate.visible = false; sound.quiet(); sound.sizzle(0); sound.ambient(.6); kagetLabel(); choose(min(5, read('nasgor-malam', 0))); screens('menu'); }
function choose(n) { const open = min(5, read('nasgor-malam', 0)), best = read('nasgor-best', 0); night = n; document.querySelectorAll('#nasgor-nights button').forEach((b, i) => { b.disabled = i > open; b.setAttribute('aria-pressed', i === n); }); $('nasgor-pick').textContent = n < 5 ? `Malam ${n + 1} dari 5. Kejar setoran sampai jam 4 pagi.` : best ? `Tanpa akhir. Rekor ${rp(best)}.` : 'Tanpa akhir. Kumpulkan uang sampai nyalimu habis.'; }
function how(next) { sound.init(); after = next; mode = 'note'; screens('how'); }
function note() { sound.init(); mode = 'note'; $('nasgor-note-title').textContent = night < 5 ? 'Malam ' + (night + 1) : 'Tanpa akhir'; $('nasgor-note-text').textContent = night < 5 ? NIGHTS[night].start : 'Subuh tidak datang malam ini. Pembeli terus berdatangan.'; screens('note'); }
function begin() {
  sim = new Night({ night: min(night, 4), endless: night > 4, seed: Math.floor(Math.random() * 1e9), ready: c => people[c.who] && (!c.ghost || people[c.ghost]) }); for (const k in seen) delete seen[k]; shock = visitor = talk = null; flick = dark = near = 0; world.main.position.set(.06, 1.98, .34); world.main.target.position.set(0, .85, -.75);
  mode = 'play'; eye.set(...POSE.stand[0]); aim.set(...POSE.stand[1]); fov = 55; $('nasgor-pop').className = ''; show('nasgor-why', false); sound.init(); sound.ambient(1); screens('hud'); hud(); pop(night < 5 ? `Setoran malam ini ${rp(sim.target)}` : 'Buka lapak', '', 2600);
}
function finish(how) {
  mode = 'end'; sound.quiet(); sound.sizzle(0); sound.ambient(.6); shock = null; visitor = null; show('nasgor-why', false); world.main.position.set(.06, 1.98, .34); world.main.target.position.set(0, .85, -.75); dark = 0; const won = how === 'pagi', endless = night > 4;
  if (won) { sound.dawn(); write('nasgor-malam', max(read('nasgor-malam', 0), night + 1)); } if (endless && sim.money > read('nasgor-best', 0)) write('nasgor-best', sim.money);
  $('nasgor-title').textContent = won ? 'Subuh datang' : endless ? 'Dapat ' + rp(sim.money) : how === 'kurang' ? 'Setoran kurang' : 'Gerobaknya kosong'; $('nasgor-story').textContent = won ? NIGHTS[night].end : how === 'kurang' ? `Kamu mengumpulkan ${rp(sim.money)} dari target ${rp(sim.target)}. Layani pembeli lebih cepat, dan jangan duduk kalau dia orang biasa.` : 'Warga menemukan wajan yang masih panas dan sebuah kamera. Penjualnya tidak ada.';
  $('nasgor-stats').textContent = `${sim.served} porsi terjual, ${sim.spotted} hantu dilewati, ${sim.lost} pembeli batal.`; $('nasgor-next').textContent = won ? (night < 4 ? 'Malam berikutnya' : 'Tanpa akhir') : 'Coba lagi'; $('nasgor-next').onclick = () => { if (won) night++; note(); }; screens('end');
}
function pause() { if (mode !== 'play') return; mode = 'pause'; if (sim) sim.duck = false; sound.quiet(); sound.ambient(0); sound.sizzle(0); screens('paused'); }
function resume() { if (mode !== 'pause') return; mode = 'play'; last = performance.now(); sound.wake(); sound.ambient(1); screens('hud'); }
const free = () => mode === 'play' && sim && !shock;
function shoot() { if (!free()) return; if (!sim.camera(!sim.cam) && !sim.cam && sim.battery < 6) pop('Baterai habis, tunggu terisi', 'bad'); }
function put1(k) { if (free()) sim.add(k); }
let clank = 0; function stir(d) { if (!free() || !sim.wok || sim.cam || sim.seat) return; sim.stir(d / (H * 5.2)); world.wok.stir(d / (H * 2)); clank += d; if (clank > H * .55) { clank = 0; sound.clank(); } }
function serve() { if (free()) sim.serve(); }
const duck = on => { if (!free() || !sim.seat || sim.duck === on) return; sim.duck = on; phone.position.y = on ? -.4 : phone.position.y; };
function bind() {
  for (const [k, n] of BAHAN) { const b = document.createElement('button'); b.type = 'button'; b.id = 'nasgor-b-' + k; b.setAttribute('aria-label', n); b.innerHTML = `${icon(k)}<span>${n}</span><b></b>`; b.onclick = () => put1(k); $('nasgor-bahan').append(b); }
  for (let i = 0; i < 6; i++) { const b = document.createElement('button'); b.type = 'button'; b.textContent = i < 5 ? i + 1 : '∞'; b.setAttribute('aria-label', i < 5 ? 'Malam ' + (i + 1) : 'Tanpa akhir'); b.onclick = () => choose(i); $('nasgor-nights').append(b); }
  const cv = $('nasgor-canvas'); let px = 0, py = 0, held = null; cv.addEventListener('pointerdown', e => { held = e.pointerId; px = e.offsetX; py = e.offsetY; try { cv.setPointerCapture(e.pointerId); } catch { /* opsional */ } });
  cv.addEventListener('pointermove', e => { if (held !== e.pointerId) return; const x = e.offsetX, y = e.offsetY, dx = x - px, dy = y - py; px = x; py = y; if (!free()) return; if (sim.cam) { box.x = min(.92, max(.08, box.x + dx / W)); box.y = min(.8, max(.2, box.y + dy / H)); } else stir(Math.hypot(dx, dy)); }); for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, e => { if (held === e.pointerId) held = null; });
  $('nasgor-cam').onclick = shoot; $('nasgor-sit').onclick = () => { if (free()) sim.sit(); }; $('nasgor-stand').onclick = () => { if (free()) sim.stand(); }; $('nasgor-serve').onclick = serve; $('nasgor-dump').onclick = () => { if (free()) sim.dump(); }; const d = $('nasgor-duck'); d.addEventListener('pointerdown', e => { try { d.setPointerCapture(e.pointerId); } catch { /* opsional */ } duck(true); }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) d.addEventListener(t, () => duck(false));
  $('nasgor-pause').onclick = pause; $('nasgor-resume').onclick = resume; $('nasgor-start').onclick = () => read('nasgor-tahu', false) ? note() : how(note); $('nasgor-how-open').onclick = () => how(menu); $('nasgor-how-ok').onclick = () => { write('nasgor-tahu', true); after(); }; $('nasgor-go').onclick = begin; $('nasgor-menu-back').onclick = $('nasgor-quit').onclick = menu; $('nasgor-kaget').onclick = () => { write('nasgor-kaget', !read('nasgor-kaget', true)); kagetLabel(); };
  const m = $('nasgor-mute'); m.setAttribute('aria-pressed', sound.on); m.onclick = () => { sound.toggle(); m.setAttribute('aria-pressed', sound.on); }; document.querySelectorAll('#box-nasgor [data-exit]').forEach(b => { b.onclick = () => history.back(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); sound.sleep(); } else if (!$('box-nasgor').hidden && !$('stage').hidden) sound.wake(); });
  const key = (e, down) => { if ($('stage').hidden || $('box-nasgor').hidden) return; const k = e.key.toLowerCase(); if (k === 't' || k === 'arrowdown') { duck(down); return; } if (!down || e.repeat && k !== ' ') return; if (k === 'p' || k === 'escape') { mode === 'pause' ? resume() : pause(); } else if (!free()) return; else if (k >= '1' && k <= '4') put1(BAHAN[+k - 1][0]); else if (k === ' ') { e.preventDefault(); stir(H * .3); } else if (k === 'k') shoot(); else if (k === 'd') sim.seat ? sim.stand() : sim.sit(); else if (k === 's') serve(); else if (k === 'x') sim.dump(); };
  window.addEventListener('keydown', e => key(e, true)); window.addEventListener('keyup', e => key(e, false));
}
export function open() { if (!renderer) { build(); bind(); } sound.fetchAll(); sound.init(); size(); menu(); cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(frame); }
export const handlers = { layout: size, leaveFull: pause, close() { cancelAnimationFrame(raf); mode = 'menu'; sim = null; shock = visitor = talk = null; sound.quiet(); sound.ambient(0); sound.sleep(); window.dispatchEvent(new Event('gamescore')); } };
export const debug = { get sim() { return sim; }, get mode() { return mode; }, get visitor() { return visitor; }, get shock() { return shock; }, get scale() { return scale; }, people, world: () => world, tick, draw, begin, choose, menu, aimed, finder, box: () => box, stir, sound, camera: () => camera, renderer: () => renderer, POSE };
