"""Menyiapkan lima teman di Sepedaan Sore dari model contoh VRoid (CC0). Langkah pertama: gabung gambar dan rapikan titik.
Sumber: https://github.com/madjin/vrm-samples (vroid/beta), lisensi CC0 tertulis di dalam tiap file .vrm.
  python3 -I tools/sepeda-cewek.py FOLDER_VRM FOLDER_SEMENTARA assets/sepeda
  MODUL=/folder/node_modules node tools/sepeda-cewek.mjs FOLDER_SEMENTARA"""
import io, json, struct, sys, re
import numpy as np
from PIL import Image

DAFTAR = {'shino': 'Sendagaya_Shino', 'rubi': 'Victoria_Rubin', 'vivi': 'Vivi', 'neko': 'HairSample_Female', 'akane': 'Darkness_Shibu'}
LEBAR = {'Body': 340, 'Tops': 500, 'Bottoms': 250, 'Accessory': 90, 'Shoes': 150, 'Face_00_SKIN': 372, 'FaceMouth': 130, 'EyeWhite': 72, 'FaceEyeline': 170, 'FaceEyelash': 120, 'FaceBrow': 120, 'EyeIris': 176, 'EyeHighlight': 88, 'HairBack': 190, 'Hair': 150}
STOKING = {'shino': 1.4} # panjang kain gelap di kaki (1 = sampai lutut); yang lain cukup celana pendek
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
SIMPAN = re.compile(r'J_Bip_(C_(Hips|Spine|Chest|UpperChest|Neck|Head)|[LR]_(Shoulder|UpperArm|LowerArm|Hand|UpperLeg|LowerLeg|Foot|ToeBase|(Thumb|Index|Middle|Ring|Little)[12]))$|J_Sec_[LR]_Skirt')

def olah(nama, berkas, sementara, keluar):
    b = open(berkas, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); awal = 28 + n
    assert j['extensions']['VRM']['meta']['licenseName'] == 'CC0', nama
    def acc(i):
        a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]; t = np.dtype(CT[a['componentType']]); c = NC[a['type']]; o = np.ndarray((a['count'], c), t, b, awal + bv.get('byteOffset', 0) + a.get('byteOffset', 0), (bv.get('byteStride', t.itemsize * c), t.itemsize)).copy()
        assert 'sparse' not in a; return o
    N = j['nodes']; induk = {c: i for i, x in enumerate(N) for c in x.get('children', [])}
    def letak(i):
        p = np.zeros(3)
        while i is not None: p += N[i].get('translation', [0, 0, 0]); i = induk.get(i)
        return p * [-1, 1, -1]
    nm = lambda i: N[i].get('name', '')
    def tetap(i):
        while i is not None and not SIMPAN.match(nm(i)): i = induk.get(i)
        return T[0] if i is None else i
    # tulang yang dipakai, induk selalu lebih dulu
    T = []
    def jelajah(i):
        if SIMPAN.match(nm(i)): T.append(i)
        for c in N[i].get('children', []): jelajah(c)
    jelajah(j['scenes'][0]['nodes'][0]) if len(j['scenes'][0]['nodes']) == 1 else [jelajah(i) for i in j['scenes'][0]['nodes']]
    ke = {t: k for k, t in enumerate(T)}; tulang = []
    for t in T:
        q = induk.get(t)
        while q is not None and q not in ke: q = induk.get(q)
        tulang.append([nm(t).replace('J_Bip_', '').replace('J_Sec_', '').replace('C_', ''), ke[q] if q is not None else -1, *map(float, np.round(letak(t) - (letak(q) if q is not None else 0), 5))])
    kepala = next(t for t in T if nm(t) == 'J_Bip_C_Head'); PK = letak(kepala)

    # kumpulkan bagian per bahan
    mp = {m['name']: m for m in j['extensions']['VRM']['materialProperties']}; bagian = {}
    for nd in N:
        if 'mesh' not in nd: continue
        me = j['meshes'][nd['mesh']]; sk = j['skins'][nd['skin']]['joints']; peta = np.array([ke[tetap(s)] for s in sk]); rambut = np.array(['HairJoint' in nm(s) for s in sk]); wajah = me['name'].startswith('Face')
        nt = (me.get('extras') or me['primitives'][0].get('extras') or {}).get('targetNames', [])
        for p in me['primitives']:
            m = j['materials'][p['material']]['name']
            if 'EyeExtra' in m: continue
            a = p['attributes']; I = acc(p['indices']).ravel().astype(np.int64); u, inv = np.unique(I, return_inverse=True); P = acc(a['POSITION'])[u].astype(float) * [-1, 1, -1]; Nr = acc(a['NORMAL'])[u].astype(float) * [-1, 1, -1]; UV = acc(a['TEXCOORD_0'])[u].astype(float)
            J0 = acc(a['JOINTS_0'])[u].astype(int); W0 = acc(a['WEIGHTS_0'])[u].astype(float); go = (W0 * rambut[J0]).sum(1); W = np.zeros((len(u), len(T)))
            for k in range(4): np.add.at(W, (np.arange(len(u)), peta[J0[:, k]]), W0[:, k])
            D = np.zeros((len(u), 9))
            if wajah:
                for q, cari in enumerate(['Fcl_EYE_Close', 'Fcl_ALL_Fun', 'Fcl_ALL_Joy']):
                    t = next(i for i, x in enumerate(nt) if x.endswith(cari)); D[:, q * 3:q * 3 + 3] = acc(p['targets'][t]['POSITION'])[u] * [-1, 1, -1]
            jen = 'kepala' if wajah or 'HAIR' in m else 'badan'
            bagian.setdefault(m, []).append(dict(P=P, N=Nr, UV=UV, W=W, go=go, D=D, I=inv.reshape(-1, 3), jen=jen, kulit='Body' in m, rambut='HAIR' in m))
    # gambar: potong sesuai bagian yang terpakai, kecilkan, tempel ke satu lembar 1024
    im = {}
    def buka(m):
        t = mp[m]['textureProperties']['_MainTex']; s = j['images'][j['textures'][t]['source']]; bv = j['bufferViews'][s['bufferView']]; o = awal + bv.get('byteOffset', 0); g = np.asarray(Image.open(io.BytesIO(b[o:o + bv['byteLength']])).convert('RGBA')).astype(np.float32); g = g * np.array([*mp[m]['vectorProperties']['_Color'][:3], 1], np.float32); return g
    petak = []
    for m, L in bagian.items():
        g = buka(m); h, w = g.shape[:2]; al = g[..., 3] / 255
        for d in L: # buang kulit yang dibuat tembus karena tertutup baju
            t = d['UV'][d['I']]; ada = np.zeros(len(t))
            for bc in ([1, 0, 0], [0, 1, 0], [0, 0, 1], [.33, .33, .34], [.6, .2, .2], [.2, .6, .2], [.2, .2, .6]):
                q = (t * np.array(bc)[None, :, None]).sum(1); ada = np.maximum(ada, al[(q[:, 1] * h).astype(int) % h, (q[:, 0] * w).astype(int) % w])
            d['I'] = d['I'][ada > .3]
        A = np.concatenate([d['UV'][np.unique(d['I'])] for d in L if len(d['I'])]); u0, v0 = A.min(0); u1, v1 = A.max(0); x0, y0, x1, y1 = int(np.floor(u0 * w)), int(np.floor(v0 * h)), int(np.ceil(u1 * w)), int(np.ceil(v1 * h)); sk = next(v for k, v in LEBAR.items() if k in m); r = sk / max(x1 - x0, y1 - y0) if 'Hair' not in m else sk / 256 * 256 / max(x1 - x0, y1 - y0)
        c = g[np.arange(y0, y1) % h][:, np.arange(x0, x1) % w]; a = np.clip(c[..., 3:] / 255, 0, 1); W_, H_ = max(8, round((x1 - x0) * r)), max(8, round((y1 - y0) * r)); kec = lambda z, mode: np.asarray(Image.fromarray(np.clip(z, 0, 255).astype(np.uint8), mode).resize((W_, H_), Image.LANCZOS)).astype(np.float32)
        # warna di balik bagian tembus diisi tetangganya supaya tepinya tidak berpinggir gelap
        pr = kec(c[..., :3] * a, 'RGB'); pa = kec(a[..., 0] * 255, 'L')[..., None] / 255; rgb = np.where(pa > .02, pr / np.maximum(pa, .02), 0); isi = pa[..., 0] > .3
        if not isi.all() and isi.any():
            z = rgb * isi[..., None]; wq = isi.astype(np.float32)
            for _ in range(24):
                s = sum(np.roll(z, q, (0, 1)) for q in ((1, 0), (-1, 0), (0, 1), (0, -1))); t = sum(np.roll(wq, q, (0, 1)) for q in ((1, 0), (-1, 0), (0, 1), (0, -1))); k = (wq == 0) & (t > 0); z[k] = s[k] / t[k][:, None]; wq[k] = 1
            rgb = z
        petak.append([m, W_, H_, np.dstack([rgb, pa[..., 0] * 255]), (u0, v0, u1, v1, x0 / w, y0 / h, x1 / w, y1 / h)])
    S, G = 1024, 5
    def tata(k):
        L = sorted(range(len(petak)), key=lambda i: -petak[i][2]); langit = [(0, 0, S)]; out = {}
        for i in L:
            w, h = round(petak[i][1] * k) + 2 * G, round(petak[i][2] * k) + 2 * G; best = None
            for q in range(len(langit)):
                x = langit[q][0]
                if x + w > S: continue
                y = max(s[1] for s in langit if s[0] < x + w and s[0] + s[2] > x)
                if y + h <= S and (best is None or y + h < best[0]): best = (y + h, x, y)
            if not best: return None
            _, x, y = best; out[i] = (x + G, y + G, w - 2 * G, h - 2 * G); baru = []
            for s in langit:
                a, e = s[0], s[0] + s[2]
                if e <= x or a >= x + w: baru.append(s); continue
                if a < x: baru.append((a, s[1], x - a))
                if e > x + w: baru.append((x + w, s[1], e - x - w))
            langit = sorted(baru + [(x, y + h, w)])
        return out
    k = 1.25
    while not (o := tata(k)): k -= .02
    lembar = np.zeros((S, S, 4), np.float32); lembar[..., :3] = 128
    for i, (x, y, w, h) in o.items():
        q = petak[i][3]; f = np.dstack([np.asarray(Image.fromarray(np.clip(q[..., c], 0, 255).astype(np.uint8)).resize((w, h), Image.LANCZOS)) for c in range(4)]).astype(np.float32); f = np.pad(f, ((G, G), (G, G), (0, 0)), 'edge'); lembar[y - G:y + h + G, x - G:x + w + G] = f; petak[i].append((x, y, w, h))
    assert all(y + h < S - 26 or x + w < S - 26 for x, y, w, h in o.values()); lembar[S - 24:, S - 24:] = [38, 40, 54, 255] # kain gelap untuk celana pendek di balik rok
    Image.fromarray(np.clip(lembar, 0, 255).astype(np.uint8), 'RGBA').save(f'{keluar}/cewek-{nama}.webp', quality=84, alpha_quality=80, method=6, exact=True)
    hasil = {}
    for jen in ('kepala', 'badan'):
        V, I, o0 = [], [], 0; grup = []
        for (m, _, _, _, (_, _, _, _, x0, y0, x1, y1), (x, y, w, h)) in petak:
            for d in bagian[m]:
                if d['jen'] != jen or not len(d['I']): continue
                u, inv = np.unique(d['I'], return_inverse=True); uv = (d['UV'][u] - [x0, y0]) / [x1 - x0, y1 - y0] * [w, h] + [x, y]; P = d['P'][u] - (PK if jen == 'kepala' else 0); W = d['W'][u]; q = np.argsort(-W, 1)[:, :4]; ww = np.take_along_axis(W, q, 1); ww /= np.maximum(ww.sum(1, keepdims=True), 1e-6)
                V.append(np.hstack([P, d['N'][u], uv / S, q, ww, d['go'][u][:, None], np.full((len(u), 1), float(d['kulit'])), d['D'][u]])); I.append(inv.reshape(-1, 3) + o0); grup.append([m, len(d['I']) * 3, bool(d['rambut'])]); o0 += len(u)
        V = np.vstack(V).astype('<f4'); I = np.vstack(I).astype('<u4')
        if jen == 'badan':
            pinggul = letak(next(t for t in T if nm(t) == 'J_Bip_C_Hips'))[1]; paha = letak(next(t for t in T if nm(t) == 'J_Bip_L_UpperLeg'))[1]; lutut = letak(next(t for t in T if nm(t) == 'J_Bip_L_LowerLeg'))[1]
            y = V[:, 1]; kena = (V[:, 17] > .5) & (y < pinggul + .1) & (y > paha - (paha - lutut) * STOKING.get(nama, .42)) & (abs(V[:, 0]) < .24); t = kena[I].all(1); u, inv = np.unique(I[t], return_inverse=True); X = V[u].copy(); X[:, 6:8] = (S - 12) / S; X[:, :3] += X[:, 3:6] * .004; I[t] = inv.reshape(-1, 3) + len(V); V = np.vstack([V, X])
        V.tofile(f'{sementara}/{nama}-{jen}.v'); I.tofile(f'{sementara}/{nama}-{jen}.i'); hasil[jen] = dict(kolom=V.shape[1], titik=len(V), segitiga=len(I), grup=grup)
    json.dump(dict(tulang=tulang, leher=ke[kepala], tinggi=float((bagian[next(iter(bagian))][0]['P'][:, 1]).max()), **hasil), open(f'{sementara}/{nama}.json', 'w'))
    print(nama, 'skala', round(k, 2), 'tulang', len(T), {q: (hasil[q]['titik'], hasil[q]['segitiga']) for q in hasil}, 'morf maks', np.round([abs(d['D']).max() for L in bagian.values() for d in L if d['D'].any()][:3], 4))

if __name__ == '__main__':
    d, s, k = sys.argv[1:4]
    for a, f in DAFTAR.items():
        if len(sys.argv) < 5 or a in sys.argv[4:]: olah(a, f'{d}/{f}.vrm', s, k)
