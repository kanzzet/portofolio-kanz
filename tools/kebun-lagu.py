"""Membuat tiga lagu latar Kebun Diary: pagi, sawah, dan malam. Semua bunyi dihitung di sini, lalu
dimampatkan jadi assets/audio/kebun/*.mp3. Butuh numpy dan ffmpeg.   python3 tools/kebun-lagu.py"""
import os, re, subprocess, wave
import numpy as np
SR, PI = 44100, np.pi
R = np.random.default_rng(7)
ASAL = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'audio', 'kebun')
NADA = dict(c=0, d=2, e=4, f=5, g=7, a=9, b=11)
def midi(s):
    m = re.fullmatch(r'([a-g])([#b]?)(\d)', s); return 12 * (int(m[3]) + 1) + NADA[m[1]] + {'#': 1, 'b': -1, '': 0}[m[2]]
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
waktu = lambda l: np.arange(int(l * SR)) / SR
def halus(s, akhir=.03):
    n = int(akhir * SR); s[-n:] *= np.linspace(1, 0, n); return s
def saring(s, f, tinggi=False):
    k = np.fft.rfftfreq(len(s), 1 / SR); a = 1 / np.sqrt(1 + (k / f) ** 4)
    return np.fft.irfft(np.fft.rfft(s) * (np.sqrt(1 - a * a) if tinggi else a), len(s))

# ---------- alat musik ----------
def gitar(m, l=1.6, terang=.5):
    """senar nilon dipetik (Karplus-Strong, dihitung per putaran), dilaras ulang supaya nadanya pas"""
    f = hz(m); d = int(SR / f - .5); n = int(l * SR); s = R.uniform(-1, 1, d); s = np.convolve(np.r_[s, s, s], np.ones(5) / 5, 'same')[d:2 * d] * (1 - terang * .5) + s * terang * .5
    s -= s.mean(); k = int(d * .19); s = s - np.roll(s, k); isi = []; u = 0
    while u < n + d * 2:
        isi.append(s); s = (s * .5 + np.roll(s, 1) * .5) * .5 ** (d / SR / .55) ** .5 * .998; u += d
    s = np.concatenate(isi); asli = SR / (d + .5); s = np.interp(np.arange(n) * f / asli, np.arange(len(s)), s)
    t = np.arange(n) / SR; return halus(s / np.abs(s).max() * (1 - np.exp(-t * 900)) * np.exp(-t * 1.2), .08)
def kalimba(m, l=1.5):
    t, f = waktu(l), hz(m); s = np.sin(2 * PI * f * t) * np.exp(-t * 3.4) + .22 * np.sin(2 * PI * f * 2 * t) * np.exp(-t * 6) + .1 * np.sin(2 * PI * f * 5.4 * t) * np.exp(-t * 28)
    s[:900] += saring(R.uniform(-1, 1, 900), 2500) * np.exp(-np.arange(900) / 130) * .12; return halus(s * (1 - np.exp(-t * 700)))
def piano(m, l=2.8):
    t, f = waktu(l), hz(m); s = sum(a * np.sin(2 * PI * f * k * (1 + .0003 * k * k) * t) * np.exp(-t * (1.1 + k * .85)) for k, a in enumerate([1, .42, .2, .09, .05], 1)); return halus(s * (1 - np.exp(-t * 260)), .2)
def bas(m, l):
    t, f = waktu(l + .12), hz(m); s = np.sin(2 * PI * f * t) + .32 * np.sin(4 * PI * f * t) * np.exp(-t * 5) + .1 * np.sin(6 * PI * f * t) * np.exp(-t * 9); return halus(s * (1 - np.exp(-t * 160)) * np.exp(-t * 1.1), .1)
def bantal(m, l):
    t, f = waktu(l + 1.2), hz(m); s = sum(np.sin(2 * PI * f * k * d * t + R.uniform(0, 6)) / k ** 1.8 for k in (1, 2, 3) for d in (.9975, 1, 1.0026)); n = int(.9 * SR); a = np.ones(len(t)); a[:n] = np.linspace(0, 1, n) ** 1.5; b = int(1.3 * SR); a[-b:] *= np.linspace(1, 0, b) ** 1.5; return s * a / 3
def suling(baris, ketuk):
    """satu kalimat sekali napas: nadanya sedikit meluncur dan baru bergetar kalau ditahan"""
    ujung = baris[-1][0] + baris[-1][1]; t0 = baris[0][0]; n = int((ujung - t0) * ketuk * SR + .3 * SR); f = np.zeros(n); a = np.zeros(n); g = np.zeros(n)
    for b, l, m in baris:
        i, j = int((b - t0) * ketuk * SR), min(n, int((b - t0 + l) * ketuk * SR)); f[i:] = hz(m); k = np.arange(j - i) / SR; a[i:j] = (1 - np.exp(-k * 26)) * (.82 + .18 * np.exp(-k * 3)); g[i:j] = np.clip((k - .28) / .4, 0, 1); a[max(i, j - 700):j] *= np.linspace(1, .55, j - max(i, j - 700))
    e = int((ujung - t0) * ketuk * SR); a[e:] = np.linspace(a[e - 1], 0, n - e) ** 1.4 if e < n else 0
    W = np.ones(900) / 900; f = np.convolve(np.pad(f, 900, 'edge'), W, 'same')[900:-900]; W = np.ones(400) / 400; a = np.convolve(a, W, 'same'); t = np.arange(n) / SR; f = f * (1 + .0055 * g * np.sin(2 * PI * 5.1 * t)); q = 2 * PI * np.cumsum(f) / SR
    return (np.sin(q) + .2 * np.sin(2 * q) + .07 * np.sin(3 * q) + saring(R.normal(0, 1, n), 3600) * .035) * a
def kocok(l=.07):
    t = waktu(l); return saring(R.uniform(-1, 1, len(t)), 5200, True) * np.sin(PI * t / l) ** 2
def ketipung(f=92):
    t = waktu(.3); return np.sin(2 * PI * (f * t + 38 * (1 - np.exp(-t * 34)) / 34)) * np.exp(-t * 13) * (1 - np.exp(-t * 900))
def tepuk():
    t = waktu(.1); return saring(R.uniform(-1, 1, len(t)), 2400) * np.exp(-t * 52)

# ---------- meja campur ----------
class Lagu:
    def __init__(s, tempo, bar): s.k = 60 / tempo; s.n = int((bar * 4 * s.k + 3.2) * SR); s.kering = np.zeros((2, s.n)); s.gaung = np.zeros((2, s.n))
    def taruh(s, x, b, v, pan=0, g=.2, goyang=.006):
        i = max(0, int((b * s.k + R.normal(0, goyang)) * SR)); x = x[:max(0, s.n - i)]; q = (pan + 1) * PI / 4
        for c, w in enumerate((np.cos(q), np.sin(q))): s.kering[c, i:i + len(x)] += x * v * w * 1.41; s.gaung[c, i:i + len(x)] += x * v * w * 1.41 * g
    def simpan(s, nama, ruang=1.8, puncak=.8):
        t = waktu(ruang * 1.4); hasil = []; m = s.n + len(t)
        for c in (0, 1):
            ir = saring(R.normal(0, 1, len(t)), 3800) * np.exp(-t * 6.2 / ruang) * (1 - np.exp(-t * 60)); ir /= np.sqrt((ir ** 2).sum()); hasil.append(s.kering[c] + np.fft.irfft(np.fft.rfft(s.gaung[c], m) * np.fft.rfft(ir, m), m)[:s.n])
        x = np.array(hasil); x = np.array([saring(c, 38, True) for c in x]); x /= np.percentile(np.abs(x), 99.9); x = np.tanh(x * .95) / np.tanh(1.3) * puncak; n = int(2.4 * SR); x[:, -n:] *= np.linspace(1, 0, n) ** 1.6; x[:, :300] *= np.linspace(0, 1, 300)
        os.makedirs(ASAL, exist_ok=True); w = os.path.join(ASAL, nama + '.wav')
        with wave.open(w, 'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(x, -1, 1).T * 32767).astype('<i2').tobytes())
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', w, '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', '96k', os.path.join(ASAL, nama + '.mp3')], check=True); os.remove(w); print(nama, round(s.n / SR, 1), 'detik')

AKOR = dict(G='g2 d3 g3 b3 d4', D='d2 a2 d3 f#3 a3', Df='f#2 a2 d3 f#3 a3', Em='e2 b2 g3 b3 d4', C='c3 g3 c4 e4 g4', Bm='b2 f#3 a3 b3 d4', Am='a2 e3 g3 c4 e4', G7='g2 d3 f3 b3 d4', F='f2 c3 f3 a3 c4', Dm='d2 a2 d3 f3 a3', Bb='bb2 f3 bb3 d4 f4', Gm='g2 d3 g3 bb3 d4', Am7='a2 e3 a3 c4 e4', CM='c3 g3 b3 d4 e4', FM='f2 c3 a3 c4 e4', Em7='e2 b2 g3 b3 d4', Gs='g2 d3 a3 b3 d4', C7='c3 g3 bb3 c4 e4')
AKOR = {k: [midi(n) for n in v.split()] for k, v in AKOR.items()}
def nada(teks, awal=0):
    """'b4:1 d5:.5 r:1' jadi [(ketukan, panjang, nada)]. garis | cuma penanda bar, tapi tiap bar harus pas 4 ketuk"""
    o, b = [], awal
    for no, bar in enumerate(teks.split('|')):
        u = b
        for x in bar.split():
            n, l = x.split(':'); l = float(l)
            if n != 'r': o.append((u, l, midi(n)))
            u += l
        assert abs(u - b - 4) < 1e-6, (no, bar); b += 4
    return o
def kalimat(d):
    """pisah jadi napas: berhenti di jeda, atau sesudah nada panjang"""
    o = [[]]
    for i, x in enumerate(d):
        if o[-1] and (abs(o[-1][-1][0] + o[-1][-1][1] - x[0]) > .01 or o[-1][-1][1] >= 2): o.append([])
        o[-1].append(x)
    return o
def petik(L, akor, awal, pola, v=.3, pan=-.25, terang=.45):
    for i, a in enumerate(akor.split()):
        for k, (b, s) in enumerate(pola): L.taruh(gitar(AKOR[a][s], 1.9 if s == 0 else 1.5, terang), awal + i * 4 + b, v * (1.1 if k == 0 else .72 + .16 * R.random()), pan + s * .07, .22)
def basan(L, akor, awal, pola, v=.34):
    for i, a in enumerate(akor.split()):
        r = AKOR[a][0]; r -= 12 if r > 45 else 0
        for b, l, d in pola: L.taruh(bas(r + d, l * L.k), awal + i * 4 + b, v, 0, .04)

def pagi():
    L = Lagu(88, 36); A = 'G Df Em C G Bm C D'; A2 = 'G Df Em C Am D G G'; B = 'C D Bm Em Am D G G7'
    MA = 'b4:1 d5:.5 e5:.5 d5:2 | a4:1 b4:.5 a4:.5 f#4:2 | g4:1 b4:.5 d5:.5 b4:2 | e5:1 d5:.5 c5:.5 g4:2 | b4:1 d5:.5 g5:.5 f#5:1 d5:1 | f#5:1 e5:.5 d5:.5 b4:2 | c5:1 e5:1 d5:.5 c5:.5 b4:.5 c5:.5 | a4:3 r:1'
    MA2 = 'b4:1 d5:.5 e5:.5 d5:2 | a4:1 b4:.5 a4:.5 f#4:2 | g4:1 b4:.5 d5:.5 b4:2 | e5:1 d5:.5 c5:.5 g4:2 | c5:1 b4:.5 c5:.5 e5:1 c5:1 | f#5:1 e5:.5 d5:.5 a4:2 | g4:3 r:1 | r:2 d5:.5 b4:.5 g4:1'
    MB = 'e5:1.5 g5:.5 e5:2 | f#5:1.5 a5:.5 f#5:2 | d5:1 f#5:1 b5:1 a5:1 | g5:3 r:1 | c5:.5 d5:.5 e5:1 a5:1 g5:1 | f#5:1 e5:.5 f#5:.5 d5:2 | b4:.5 d5:.5 g5:3 | r:4'
    pola = [(0, 0), (.5, 2), (1, 3), (1.5, 4), (2, 1), (2.5, 3), (3, 4), (3.5, 2)]; petik(L, 'G C G D', 0, pola, .27); petik(L, A + ' ' + A2 + ' ' + B + ' ' + A2, 16, pola)
    basan(L, A2 + ' ' + B + ' ' + A2, 48, [(0, 1.8, 0), (2.5, 1.2, 7)]); basan(L, A, 16, [(0, 3, 0)], .28)
    for b, l, m in nada(MA, 16): L.taruh(kalimba(m), b, .42, .18, .3)
    for d, v in ((nada(MA2, 48), .2), (nada(MB, 80), .22), (nada(MA2, 112), .2)):
        for q in kalimat(d): L.taruh(suling(q, L.k), q[0][0], v, .12, .42, .004)
    for b, l, m in nada(MA2, 112): L.taruh(kalimba(m), b, .24, -.3, .3)
    for i, a in enumerate(B.split()):
        for k, b in ((3, 1), (4, 1.5), (2, 3)): L.taruh(kalimba(AKOR[a][k] + 12), 80 + i * 4 + b, .13, .4, .35)
        for s in (2, 3, 4): L.taruh(bantal(AKOR[a][s], 4 * L.k), 80 + i * 4, .028, (s - 3) * .4, .3)
    for b in range(48, 140):
        L.taruh(kocok(), b + .5, .05, .35, .1); L.taruh(kocok(.05), b, .028, .35, .1)
        if b % 4 == 0: L.taruh(ketipung(), b, .22, 0, .08)
        if b % 4 == 2: L.taruh(tepuk(), b, .07, -.1, .2)
    L.taruh(kalimba(midi('g5')), 142, .3, .2, .4); L.simpan('pagi')

def sawah():
    L = Lagu(104, 40); A = 'F C Dm Bb F C Bb C'; A2 = 'F C Dm Bb Bb C F F'; B = 'Bb C Am7 Dm Gm C F C7'
    MA = 'a4:.5 c5:.5 f5:1 d5:.5 c5:.5 a4:1 | g4:.5 a4:.5 c5:1 g4:2 | a4:.5 d5:.5 f5:1 e5:.5 d5:.5 a4:1 | d5:.5 c5:.5 bb4:1 f4:2 | a4:.5 c5:.5 f5:1 d5:.5 c5:.5 a4:1 | g4:.5 a4:.5 c5:1 e5:2 | f5:.5 d5:.5 bb4:1 d5:1 f5:1 | g5:1 e5:.5 d5:.5 c5:2'
    MA2 = 'a4:.5 c5:.5 f5:1 d5:.5 c5:.5 a4:1 | g4:.5 a4:.5 c5:1 g4:2 | a4:.5 d5:.5 f5:1 e5:.5 d5:.5 a4:1 | d5:.5 c5:.5 bb4:1 f4:2 | d5:1 f5:.5 d5:.5 c5:1 bb4:1 | e5:1 g5:.5 e5:.5 c5:2 | f5:3 r:1 | r:1 c5:.5 d5:.5 f5:2'
    MB = 'd5:1.5 f5:.5 bb5:2 | g5:1.5 e5:.5 c5:2 | e5:1 c5:.5 e5:.5 a5:2 | f5:3 r:1 | bb4:.5 d5:.5 g5:1 f5:1 d5:1 | e5:1 f5:.5 g5:.5 e5:2 | a5:1 f5:.5 c5:.5 f5:2 | r:1 g4:.5 a4:.5 bb4:1 c5:1'
    pola = [(0, 0), (1, 2), (1.05, 3), (1.1, 4), (1.5, 3), (2, 1), (2.5, 4), (3, 2), (3.05, 3), (3.1, 4), (3.5, 3)]; semua = ' '.join([A, A2, B, A, A2]); petik(L, semua, 0, pola, .21, -.3, .6); basan(L, semua, 0, [(0, 1.3, 0), (1.5, .4, 7), (2, 1.3, 7), (3.5, .4, 0)], .3)
    for d, v in ((nada(MA, 0), .4), (nada(MA2, 32), .4), (nada(MA2, 128), .36)):
        for b, l, m in d: L.taruh(kalimba(m), b, v, .15, .26)
    for d in (nada(MB, 64), nada(MA, 96)):
        for q in kalimat(d): L.taruh(suling(q, L.k), q[0][0], .2, .1, .38, .004)
    for b, l, m in nada(MA2, 128): L.taruh(gitar(m - 12, 1.1, .6), b, .2, -.1, .25)
    for i, a in enumerate(B.split()):
        for k, b in ((4, .5), (3, 1.5), (4, 2.5), (2, 3.5)): L.taruh(kalimba(AKOR[a][k] + 12, .8), 64 + i * 4 + b, .14, .42, .3)
    for b in range(16, 158):
        for h, v in ((0, .03), (.5, .055)): L.taruh(kocok(.05), b + h, v, .4, .08)
        if b % 4 in (0, 2): L.taruh(ketipung(98 if b % 4 else 86), b, .24, 0, .06)
        if b % 4 == 3: L.taruh(ketipung(150), b + .5, .13, .15, .1)
        if b % 2: L.taruh(tepuk(), b, .08, -.15, .2)
    L.taruh(kalimba(midi('f5')), 160, .36, .1, .4); L.taruh(gitar(midi('f3'), 2.4), 160, .25, -.2, .3); L.simpan('sawah', 1.4)

def malam():
    L = Lagu(66, 28); A = 'CM Am FM Gs Em7 Am Dm G'; B = 'FM G Em7 Am Dm Gs C C'
    MA = 'e5:2 g5:1 e5:1 | c5:3 r:1 | a4:2 c5:1 e5:1 | d5:3 r:1 | g5:2 e5:1 d5:1 | c5:3 r:1 | f5:2 e5:1 d5:1 | b4:3 r:1'
    MB = 'a5:2 g5:1 f5:1 | d5:3 r:1 | g5:2 e5:1 b4:1 | c5:3 r:1 | f5:1 e5:1 d5:1 a4:1 | b4:1 d5:1 g5:2 | e5:4 | r:4'
    semua = 'CM FM CM FM ' + ' '.join([A, B, A]); akor = semua.split()
    for i, a in enumerate(akor):
        for s in (1, 2, 3, 4): L.taruh(bantal(AKOR[a][s], 4 * L.k), i * 4, .05, (s - 2.5) * .35, .4)
        for b, s in ((0, 0), (1, 2), (1.5, 3), (2.5, 4), (3, 3)): L.taruh(piano(AKOR[a][s]), i * 4 + b, .2 if s else .28, -.2 + s * .08, .32)
    for d, v in ((nada(MA, 16), .4), (nada(MA, 80), .3)):
        for b, l, m in d: L.taruh(kalimba(m, 2.2), b, v, .2, .5)
    for q in kalimat(nada(MB, 48)): L.taruh(suling([(b, l, m - 12) for b, l, m in q], L.k), q[0][0], .24, .1, .55, .004)
    for b, n in ((3, 'g5'), (7, 'e5'), (11, 'b5'), (15, 'c6'), (61, 'e6'), (77, 'g5'), (78, 'c6')): L.taruh(kalimba(midi(n), 2.4), b, .16, .45, .6)
    L.simpan('malam', 2.8, .7)

if __name__ == '__main__': pagi(); sawah(); malam()
