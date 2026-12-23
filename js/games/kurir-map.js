/* Peta Kurir Paket Kampung: jaringan jalan, bangunan, dan rintangan.
   Hanya data dan hitungan, tanpa Three.js, jadi bisa dites di node.
   Arah: heading h menghadap (sin h, cos h). x ke timur, z ke selatan (pantai). */
export const HALF = 390, SAND = 346, SEA = 374;
const GRID = [-325, -195, -65, 65, 195, 325], CELL = 20;
/* S sawah, K kebun, E empang, G gang, P perumahan, L lapangan, A alun-alun, T pasar */
export const KIND = ['SSKEK', 'SGLGP', 'GPATG', 'PGTGP', 'GPGPL'];
export const AREA = [
  ['Sawah Lor', 'Sawah Tengah', 'Kebun Pisang', 'Empang Pakde', 'Kebun Kelapa'],
  ['Sawah Kulon', 'Gang Belimbing', 'Lapangan Bola', 'Gang Melati', 'Griya Asri'],
  ['Gang Mangga', 'Griya Damai', 'Alun-alun', 'Pasar Pagi', 'Gang Kenanga'],
  ['Griya Permai', 'Gang Buntu', 'Pasar Ikan', 'Gang Rambutan', 'Griya Indah'],
  ['Gang Nelayan', 'Griya Pantai', 'Gang Pasir', 'Griya Samudra', 'Lapangan Voli']
];
export const random = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const slot = v => { let i = 0; while (i < 4 && v > GRID[i + 1]) i++; return i; };
export const blockAt = (x, z) => ({ i: slot(x), j: slot(z), kind: z > 331 ? 'B' : KIND[slot(z)][slot(x)] });
export const areaName = (x, z) => z > 336 ? 'Pantai Kanzz' : AREA[slot(z)][slot(x)];

export function makeMap(seed = 11) {
  const rnd = random(seed), jit = k => (rnd() - .5) * 2 * k, pick = a => a[Math.floor(rnd() * a.length)];
  const nodes = [], edges = [], roadHash = new Map(), solidHash = new Map();
  const key = (x, z) => Math.floor(x / CELL) * 1000 + Math.floor(z / CELL);
  const put = (hash, x0, z0, x1, z1, v) => { for (let a = Math.floor(x0 / CELL); a <= Math.floor(x1 / CELL); a++) for (let b = Math.floor(z0 / CELL); b <= Math.floor(z1 / CELL); b++) { const k = a * 1000 + b; if (!hash.has(k)) hash.set(k, []); hash.get(k).push(v); } };

  /* ---------- Jalan ---------- */
  const node = (x, z) => { nodes.push({ x, z, out: [], w: 0 }); return nodes.length - 1; };
  function edge(a, b, pts, w, kind) {
    const cum = [0], id = edges.length;
    for (let i = 1; i < pts.length; i++) {
      const [p, q] = [pts[i - 1], pts[i]], l = Math.hypot(q[0] - p[0], q[1] - p[1]); cum.push(cum[i - 1] + l);
      put(roadHash, Math.min(p[0], q[0]) - 14, Math.min(p[1], q[1]) - 14, Math.max(p[0], q[0]) + 14, Math.max(p[1], q[1]) + 14, { e: id, i: i - 1, ax: p[0], az: p[1], dx: (q[0] - p[0]) / l, dz: (q[1] - p[1]) / l, l, w });
    }
    edges.push({ id, a, b, pts, cum, len: cum[cum.length - 1], w, kind });
    nodes[a].out.push(id); nodes[b].out.push(id); for (const n of [a, b]) nodes[n].w = Math.max(nodes[n].w, w);
  }
  /* sambungan melengkung; selalu punya titik tengah supaya bisa jadi simpang */
  function connect(a, b, w, kind, bow) {
    const A = nodes[a], B = nodes[b], l = Math.hypot(B.x - A.x, B.z - A.z), cx = (A.x + B.x) / 2 - (B.z - A.z) / l * bow, cz = (A.z + B.z) / 2 + (B.x - A.x) / l * bow;
    const at = t => [(1 - t) ** 2 * A.x + 2 * t * (1 - t) * cx + t * t * B.x, (1 - t) ** 2 * A.z + 2 * t * (1 - t) * cz + t * t * B.z];
    const m = node(...at(.5)), half = o => Array.from({ length: 6 }, (_, i) => at(o + i / 10));
    edge(a, m, half(0), w, kind); edge(m, b, half(.5), w, kind);
    return m;
  }
  const corner = GRID.map((x, i) => GRID.map((z, j) => node(x + jit(i % 5 ? 17 : 5), z + jit(j % 5 ? 17 : 4))));
  const gone = new Set(['v10', 'h01', 'v24']), H = {}, V = {};   // beberapa ruas dibuang supaya bloknya tidak seragam
  for (let j = 0; j < 6; j++) for (let i = 0; i < 5; i++) if (!gone.has('h' + i + j)) H[i + ',' + j] = connect(corner[i][j], corner[i + 1][j], 9, 'raya', jit(j % 5 ? 13 : 5));
  for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) if (!gone.has('v' + i + j)) V[i + ',' + j] = connect(corner[i][j], corner[i][j + 1], 9, 'raya', jit(i % 5 ? 13 : 5));
  const LINK = { G: [4, 5, 'gang', 12], P: [4, 6.4, 'komplek', 5], T: [4, 7, 'pasar', 6], S: [4, 4.2, 'tanah', 24], K: [4, 4.2, 'tanah', 20], E: [1, 4.2, 'tanah', 10] };
  for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) {
    const k = KIND[j][i], L = LINK[k]; if (!L) continue;
    const c = node((GRID[i] + GRID[i + 1]) / 2 + jit(11), (GRID[j] + GRID[j + 1]) / 2 + jit(11) + (k === 'E' ? 44 : 0));
    const ends = [H[i + ',' + (j + 1)], V[(i + 1) + ',' + j], H[i + ',' + j], V[i + ',' + j]].slice(0, L[0]);
    const mids = ends.map(n => n === undefined ? n : connect(c, n, L[1], L[2], jit(L[3])));
    if (k === 'G' || k === 'P') for (const [a, b] of [[0, 1], [2, 3]]) if (mids[a] !== undefined && mids[b] !== undefined) connect(mids[a], mids[b], L[1], L[2], k === 'G' ? 14 : 8);
  }

  const at = (e, s) => {
    let i = 1; while (i < e.cum.length - 1 && s > e.cum[i]) i++;
    const p = e.pts[i - 1], q = e.pts[i], l = e.cum[i] - e.cum[i - 1], t = clamp((s - e.cum[i - 1]) / l, 0, 1);
    return { x: p[0] + (q[0] - p[0]) * t, z: p[1] + (q[1] - p[1]) * t, dx: (q[0] - p[0]) / l, dz: (q[1] - p[1]) / l };
  };
  /* jarak ke tepi jalan terdekat (minus = di atas jalan); pasti benar sampai 14 m */
  function road(x, z) {
    let best = null, d = 99;
    for (const g of roadHash.get(key(x, z)) || []) {
      const t = clamp((x - g.ax) * g.dx + (z - g.az) * g.dz, 0, g.l), q = Math.hypot(x - g.ax - g.dx * t, z - g.az - g.dz * t) - g.w / 2;
      if (q < d) { d = q; best = { e: g.e, s: edges[g.e].cum[g.i] + t }; }
    }
    return { d, ...best };
  }
  function nearest(x, z) {
    const r = road(x, z); if (r.d < 14) return r;
    let d = 1e9, out = null;
    for (const e of edges) for (let s = 0; s <= e.len; s += 6) { const p = at(e, s), q = (p.x - x) ** 2 + (p.z - z) ** 2; if (q < d) { d = q; out = { e: e.id, s, d: Math.sqrt(q) }; } }
    return out;
  }

  /* ---------- Benda padat ---------- */
  const solids = [], items = [], homes = [], cables = [];
  function solid(o) { o.r = o.r || Math.hypot(o.hw, o.hd); o.c = Math.cos(o.a || 0); o.s = Math.sin(o.a || 0); solids.push(o); put(solidHash, o.x - o.r - 2, o.z - o.r - 2, o.x + o.r + 2, o.z + o.r + 2, o); return o; }
  const near = (x, z) => solidHash.get(key(x, z)) || [];
  /* titik terdekat: { d, nx, nz } dari permukaan benda */
  function touch(o, x, z) {
    const dx = x - o.x, dz = z - o.z;
    if (o.hw === undefined) { const l = Math.hypot(dx, dz) || .01; return { d: l - o.r, nx: dx / l, nz: dz / l }; }
    const lx = dx * o.c - dz * o.s, lz = dx * o.s + dz * o.c, ox = Math.abs(lx) - o.hw, oz = Math.abs(lz) - o.hd;
    let nx, nz, d;
    if (ox > 0 && oz > 0) { d = Math.hypot(ox, oz); nx = Math.sign(lx) * ox / d; nz = Math.sign(lz) * oz / d; }
    else if (ox > oz) { d = ox; nx = Math.sign(lx) || 1; nz = 0; } else { d = oz; nx = 0; nz = Math.sign(lz) || 1; }
    return { d, nx: nx * o.c + nz * o.s, nz: -nx * o.s + nz * o.c };
  }
  const empty = (x, z, r) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const o of near(x + a * CELL, z + b * CELL)) if (touch(o, x, z).d < r) return false; return true; };
  const SIZE = { rumah: [4.6, 4, 5], joglo: [5.2, 4.4, 5.5], tingkat: [5, 4.8, 8], warung: [3, 2.4, 3.4], kios: [2.3, 1.9, 3], saung: [1.9, 1.9, 3], tenda: [2.4, 2, 3], pos: [6.5, 4.5, 5.5] };
  function build(t, e, s, side, gap) {
    const [hw, hd, h] = SIZE[t], p = at(e, s), nx = -p.dz * side, nz = p.dx * side, off = e.w / 2 + gap + hd;
    const x = p.x + nx * off, z = p.z + nz * off, a = Math.atan2(-nx, -nz), c = Math.cos(a), q = Math.sin(a);
    if (Math.abs(x) > HALF - 12 || z < -HALF + 12) return null;
    for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1], [0, 0], [1, 0], [-1, 0]]) { const wx = x + c * u * hw + q * v * hd, wz = z - q * u * hw + c * v * hd; if (road(wx, wz).d < .55 || !empty(wx, wz, .5)) return null; }
    solid({ x, z, hw, hd, a, h, t });
    const it = { t, x, z, a, k: rnd(), k2: rnd() }; items.push(it);
    homes.push({ t, e: e.id, s, x: p.x + nx * e.w * .22, z: p.z + nz * e.w * .22, a, hx: x, hz: z, area: areaName(x, z) });
    return it;
  }
  const TREE = { mangga: .5, kelapa: .3, pisang: .35, semak: 0, beringin: 1.6 };
  function tree(t, x, z, room = 2) {
    if (Math.abs(x) > HALF + 6 || road(x, z).d < room || !empty(x, z, room)) return false;
    if (TREE[t]) solid({ x, z, r: TREE[t], h: 6, t }); items.push({ t, x, z, a: rnd() * 6.3, k: rnd(), k2: rnd() }); return true;
  }

  /* bangunan khusus dulu, supaya dapat tempat */
  const mid = i => (GRID[i] + GRID[i + 1]) / 2, special = [];
  const start = edges.find(e => e.kind === 'raya' && e.a === corner[2][3] && e.b === H['2,3']);
  build('pos', start, start.len * .6, -1, 1.8) || build('pos', start, start.len * .6, 1, 1.8);
  const depot = homes[0];
  solid({ x: mid(2), z: mid(2) - 14, hw: 12, hd: 11, a: 0, h: 14, t: 'masjid' }); items.push({ t: 'masjid', x: mid(2), z: mid(2) - 14, a: 0, k: 0, k2: 0 });
  tree('beringin', mid(2) - 26, mid(2) + 24, 4); tree('beringin', mid(2) + 28, mid(2) + 20, 4);
  const pond = { x: mid(3), z: mid(0) - 8, r: 30 }; special.push(pond);
  for (const [i, j, w, d] of [[2, 1, 22, 34], [4, 4, 14, 24]]) { items.push({ t: 'lapangan', x: mid(i), z: mid(j), a: 0, w, d, k: 0, k2: 0 }); for (const q of [-1, 1]) { solid({ x: mid(i), z: mid(j) + q * d, hw: 3.6, hd: .4, a: 0, h: 2.4, t: 'gawang' }); items.push({ t: 'gawang', x: mid(i), z: mid(j) + q * d, a: q > 0 ? Math.PI : 0, k: 0, k2: 0 }); } }

  /* bangunan di sepanjang jalan */
  for (const e of [...edges].sort((a, b) => b.w - a.w)) for (const side of [-1, 1]) {
    let s = 5 + rnd() * 3;
    while (s < e.len - 3) {
      const p = at(e, s), k = blockAt(p.x - p.dz * side * 9, p.z + p.dx * side * 9).kind, gap = e.kind === 'gang' ? .8 + rnd() * .5 : e.kind === 'raya' ? 2.2 + rnd() : 1.6;
      let t = null, step = 9;
      if (k === 'G') { t = rnd() < .16 ? 'warung' : rnd() < .3 ? 'joglo' : 'rumah'; step = 10.4 + rnd() * 2; }
      else if (k === 'P') { t = rnd() < .08 ? 'warung' : 'tingkat'; step = 11.2 + rnd(); }
      else if (k === 'T') { t = rnd() < .8 ? 'kios' : 'warung'; step = 5.4 + rnd(); }
      else if (k === 'B') { t = rnd() < .4 ? 'tenda' : null; step = 11; }
      else if (k === 'A' || k === 'L') { t = rnd() < .22 ? 'kios' : null; step = 12; }
      else { t = rnd() < .13 ? 'joglo' : rnd() < .12 ? 'saung' : null; step = 13; }
      if (t) build(t, e, s, side, gap);
      s += step;
    }
  }
  /* tiang listrik dan kabelnya di jalan raya */
  for (const e of edges) if (e.kind === 'raya') {
    let last = null;
    for (let s = 9; s < e.len; s += 23) { const p = at(e, s), x = p.x - p.dz * (e.w / 2 + 1), z = p.z + p.dx * (e.w / 2 + 1); if (road(x, z).d < .7 || !empty(x, z, .3)) { last = null; continue; } solid({ x, z, r: .18, h: 7, t: 'tiang' }); const it = { t: 'tiang', x, z, a: Math.atan2(p.dx, p.dz), k: 0, k2: 0 }; items.push(it); if (last) cables.push([last, it]); last = it; }
  }
  /* sawah dan pepohonan */
  const paddies = [];
  for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) {
    const k = KIND[j][i], x0 = GRID[i], z0 = GRID[j];
    if (k === 'S') for (let x = x0 + 8; x < x0 + 130; x += 15) for (let z = z0 + 8; z < z0 + 130; z += 15) { if ([[-7, -7], [7, -7], [-7, 7], [7, 7], [0, 0], [0, 7], [0, -7], [7, 0], [-7, 0]].every(([a, b]) => road(x + a, z + b).d > 1.4 && empty(x + a, z + b, .8))) paddies.push({ x, z, k: rnd() }); else if (rnd() < .5) tree(pick(['pisang', 'semak', 'kelapa']), x + jit(6), z + jit(6)); }
    const D = { K: [7.5, .85], G: [10, .5], P: [11, .5], E: [10, .5], A: [15, .5], L: [11, .4], T: [13, .3] }[k];
    if (D) for (let x = x0 + 4; x < x0 + 130; x += D[0]) for (let z = z0 + 4; z < z0 + 130; z += D[0]) {
      if (rnd() > D[1]) continue;
      const px = x + jit(2.4), pz = z + jit(2.4);
      if (Math.hypot(px - pond.x, pz - pond.z) < pond.r + 3 || (k === 'L' && Math.abs(px - mid(i)) < 25 && Math.abs(pz - mid(j)) < 38)) continue;
      tree(k === 'K' ? (i === 2 ? pick(['pisang', 'pisang', 'mangga']) : pick(['kelapa', 'kelapa', 'semak'])) : pick(['mangga', 'mangga', 'pisang', 'semak', 'kelapa']), px, pz);
    }
  }
  for (let x = -380; x < 385; x += 9) { if (rnd() < .6) tree('kelapa', x + jit(3), 352 + jit(9), 2.5); if (rnd() < .06) items.push({ t: 'perahu', x, z: 368 + jit(2), a: jit(1), k: rnd(), k2: 0 }); }
  for (let v = -386; v < 340; v += 8) for (const [x, z] of [[-386, v], [386, v]]) tree(pick(['mangga', 'semak', 'kelapa']), x + jit(3), z, 1);
  for (let v = -386; v < 386; v += 8) tree(pick(['mangga', 'mangga', 'semak']), v, -386 + jit(3), 1);

  /* ---------- Rintangan tetap ---------- */
  const bumps = [], holes = [], cloths = [];
  const mark = (e, s) => { const p = at(e, s); return { x: p.x, z: p.z, a: Math.atan2(p.dx, p.dz), w: e.w }; };
  for (const e of edges) {
    if ((e.kind === 'gang' || e.kind === 'komplek') && e.len > 24 && rnd() < .34) bumps.push(mark(e, e.len * (.4 + rnd() * .3)));
    if (e.kind === 'gang' && e.len > 20 && rnd() < .26) cloths.push(mark(e, e.len * (.25 + rnd() * .15)));
    if ((e.kind === 'raya' && rnd() < .5) || (e.kind === 'tanah' && rnd() < .5)) { const m = mark(e, e.len * (.2 + rnd() * .6)), o = jit(e.w * .3); holes.push({ x: m.x + Math.cos(m.a) * o, z: m.z - Math.sin(m.a) * o, r: .75 + rnd() * .35 }); }
  }
  /* Oren suka ngumpet di sepuluh tempat */
  const cats = [[mid(2) + 17, mid(2) + 3], [mid(3) + 33, mid(0) - 8], [mid(0), mid(0) + 14], [mid(2) - 27, mid(1)], [mid(4) + 20, mid(0) + 24], [-352, 360], [230, 362], [mid(1) + 22, mid(1) + 28], [mid(0) + 24, mid(3) - 26], [mid(4) - 24, mid(3) + 28]].map(([x, z]) => {
    for (let q = 0; q < 60; q++) { const X = x + (q ? jit(3 + q * .3) : 0), Z = z + (q ? jit(3 + q * .3) : 0); if (empty(X, Z, 1.4) && road(X, Z).d > .6) return { x: X, z: Z }; }
    return { x, z };
  });

  /* permukaan: seberapa cepat motor bisa melaju */
  function ground(x, z) {
    const r = road(x, z);
    if (r.d < 0) return edges[r.e].kind === 'tanah' ? { t: 'tanah', k: .84 } : { t: 'aspal', k: 1 };
    if (z > SEA || Math.hypot(x - pond.x, z - pond.z) < pond.r) return { t: 'air', k: .2 };
    if (z > SAND) return { t: 'pasir', k: .5 };
    if (r.d < 1.6) return { t: 'bahu', k: .85 };
    const k = blockAt(x, z).kind;
    return k === 'S' ? { t: 'lumpur', k: .34 } : k === 'A' || k === 'T' ? { t: 'aspal', k: .9 } : { t: 'rumput', k: .55 };
  }

  /* ---------- Rute terpendek lewat jalan ---------- */
  function route(from, to) {
    if (from.e === to.e) return { len: Math.abs(from.s - to.s), pts: cut(edges[from.e], from.s, to.s) };
    const dist = new Float64Array(nodes.length).fill(1e9), via = new Int32Array(nodes.length).fill(-1), done = new Uint8Array(nodes.length), F = edges[from.e], G = edges[to.e];
    dist[F.a] = from.s; dist[F.b] = F.len - from.s;
    for (;;) {
      let u = -1; for (let i = 0; i < nodes.length; i++) if (!done[i] && dist[i] < 1e9 && (u < 0 || dist[i] < dist[u])) u = i;
      if (u < 0) break; done[u] = 1;
      for (const id of nodes[u].out) { const e = edges[id], v = e.a === u ? e.b : e.a, d = dist[u] + e.len; if (d < dist[v]) { dist[v] = d; via[v] = id; } }
    }
    const da = dist[G.a] + to.s, db = dist[G.b] + G.len - to.s; let n = da < db ? G.a : G.b;
    const parts = [cut(G, n === G.a ? 0 : G.len, to.s)];
    while (via[n] >= 0) { const e = edges[via[n]], back = e.b === n; parts.unshift(cut(e, back ? 0 : e.len, back ? e.len : 0)); n = back ? e.a : e.b; }
    parts.unshift(cut(F, from.s, n === F.a ? 0 : F.len));
    return { len: Math.min(da, db), pts: parts.flat() };
  }
  function cut(e, s0, s1) {
    const p = at(e, s0), q = at(e, s1), mid = e.pts.filter((_, i) => e.cum[i] > Math.min(s0, s1) + .5 && e.cum[i] < Math.max(s0, s1) - .5);
    return [[p.x, p.z], ...(s0 > s1 ? mid.reverse() : mid), [q.x, q.z]];
  }
  const names = AREA.flatMap((r, j) => r.map((name, i) => ({ name, x: mid(i), z: mid(j) }))); names.push({ name: 'Pantai Kanzz', x: 0, z: 362 });
  return { names, nodes, edges, solids, items, homes, cables, paddies, bumps, holes, cloths, cats, pond, depot, at, road, nearest, near, touch, empty, ground, route };
}
