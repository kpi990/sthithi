"""Makes the app's sounds from scratch, so no recording or licence is needed. Usage: python3 scripts/sound.py assets/sound
Needs numpy and ffmpeg. Every track fades in and out, so it can repeat without a click."""
import subprocess, sys
import numpy as np

SR, SA = 44100, 130.81  # the tonic, Sa, is C3
rng = np.random.default_rng(108)
out = sys.argv[1] if len(sys.argv) > 1 else 'assets/sound'
tt = lambda s: np.arange(int(s * SR)) / SR


def conv(x, w):  # the same as np.convolve(x, w, 'same'), but fast
    m = len(x) + len(w) - 1; k = (len(w) - 1) // 2; n = 2 ** int(np.ceil(np.log2(m)))
    return np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(w, n), n)[k:k + len(x)]


def smooth(x, ms):
    n = max(3, int(SR * ms / 1000)); w = np.hanning(n); w /= w.sum()
    return conv(np.pad(x, (n, n), 'edge'), w)[n:-n]


def drift(n, rate, seed):  # slow random movement between -1 and 1, so that nothing sounds like a machine
    r = np.random.default_rng(seed); k = int(n / SR * rate) + 4
    return np.interp(np.arange(n) / SR * rate, np.arange(k), r.uniform(-1, 1, k))


def add(track, sig, at, pan=0.0, gain=1.0):
    i = int(at * SR)
    if i >= track.shape[1]: return
    sig = sig[: track.shape[1] - i] * gain
    track[0, i:i + len(sig)] += sig * np.cos((pan + 1) * np.pi / 4); track[1, i:i + len(sig)] += sig * np.sin((pan + 1) * np.pi / 4)


def hall(track, secs, wet):  # a stone hall: noise that dies away, duller with time
    n = int(secs * SR); t = np.arange(n) / SR; res = np.zeros_like(track)
    for c in (0, 1):
        r = np.random.default_rng(7 + c).normal(size=n) * np.exp(-6.2 * t / secs)
        dull = conv(r, np.ones(24) / 24); k = np.minimum(1, t / (secs * 0.4)); r = r * (1 - k) * 0.35 + dull * 2.2
        r[: int(0.018 * SR)] = 0; r /= np.sqrt((r ** 2).sum())
        m = 2 ** int(np.ceil(np.log2(track.shape[1] + n))); f = np.fft.rfft(track[c], m) * np.fft.rfft(r, m); res[c] = np.fft.irfft(f, m)[: track.shape[1]]
    return track + res * wet


# --- Aum: several voices, each moving through a, u and m
A, U, M = [(700, 110, 1.0), (1120, 130, .5), (2500, 220, .10)], [(360, 90, 1.0), (760, 110, .32), (2300, 220, .03)], [(240, 80, 1.0), (1000, 200, .035), (2100, 260, .012)]
gain = lambda f, fs: sum(g * np.exp(-0.5 * ((f - c) / w) ** 2) + g * .12 / (1 + ((f - c) / (w * 2.2)) ** 2) for c, w, g in fs)


def voice(f0, secs, seed):
    t = tt(secs); n = len(t); p = t / secs
    a = np.interp(p, [0, .2, .36, 1], [1, 1, 0, 0]); m = np.interp(p, [0, .5, .66, 1], [0, 0, 1, 1]); a, m = smooth(a, 500), smooth(m, 500); u = np.clip(1 - a - m, 0, 1)
    cents = 7 * drift(n, 1.3, seed) + 9 * np.sin(2 * np.pi * (4.6 + .2 * (seed % 3)) * t + seed) * np.clip((p - .15) * 3, 0, 1) - 45 * np.exp(-t / .22)
    f = f0 * 2 ** (cents / 1200); ph = 2 * np.pi * np.cumsum(f) / SR; s = np.zeros(n)
    for h in range(1, int(3400 / f0)):
        s += (a * gain(h * f0, A) + u * gain(h * f0, U) * 1.15 + m * gain(h * f0, M) * .95) * h ** -.55 * np.sin(h * ph + seed * h) * (1 + .08 * drift(n, 3, seed * 50 + h))
    air = conv(np.random.default_rng(seed).normal(size=n), np.hanning(40) / 20) * .012 * (a + .4 * u)
    env = np.interp(t, [0, 1.3, secs * .55, secs - 3.2, secs], [0, 1, .92, .6, 0])
    return (s + air) * smooth(env, 300)


# --- Tanpura: a plucked string whose upper harmonics bloom after the pluck
def string(f0, secs):
    t = tt(secs); s = np.zeros(len(t))
    for h in range(1, min(34, int(5200 / f0))):
        bloom = np.exp(-0.5 * ((h - (4 + 15 * np.exp(-t / 1.5))) / 4.5) ** 2)
        s += (h ** -1.0 * .75 + bloom * .30 * h ** -.25) * np.exp(-t * (.42 + .035 * h)) * np.sin(2 * np.pi * f0 * h * (1 + 2e-5 * h * h) * t + rng.uniform(0, 6))
    return s * np.minimum(1, t / .012) * np.minimum(1, (secs - t) / .4)


def tanpura(secs, cycle=5.2):
    x = np.zeros((2, int(secs * SR))); low = {k: string(f, 7.5) for k, f in (('p', SA * .75), ('s', SA), ('l', SA / 2))}
    at = 0.0
    while at < secs - 1:
        for i, (k, g) in enumerate((('p', .8), ('s', .9), ('s', .85), ('l', 1.0))): add(x, low[k], min(secs - .1, at + i * cycle / 4 + rng.uniform(-.02, .02)), (-.35, .2, .35, 0)[i], g)
        at += cycle
    return x


# --- Bansuri: glides between the notes of a five-note scale (sa re ga pa dha)
NOTE = {'s': 0, 'r': 2, 'g': 4, 'p': 7, 'd': 9, 'S': 12, 'R': 14, 'G': 16, '.d': -3, '.p': -5}


def flute(phrase, seed):  # phrase: (note, seconds) pairs in one breath
    secs = sum(d for _, d in phrase); t = tt(secs); n = len(t); edge = np.cumsum([0] + [d for _, d in phrase]); st = np.zeros(n)
    for i, (k, _) in enumerate(phrase): st[int(edge[i] * SR):int(edge[i + 1] * SR) + 1] = NOTE[k]
    st = smooth(st, 210); since = np.concatenate([np.arange(int(d * SR) + 2) / SR for _, d in phrase])[:n]
    f = SA * 2 * 2 ** ((st + .16 * np.sin(2 * np.pi * 5 * t) * np.clip((since - .5) / .9, 0, 1) + .05 * drift(n, 2, seed)) / 12)
    ph = 2 * np.pi * np.cumsum(f) / SR; amp = smooth(np.interp(t, [0, .35, secs - .9, secs], [0, 1, .8, 0]), 160) * (1 + .1 * drift(n, 2.5, seed + 9))
    noise = conv(np.random.default_rng(seed).normal(size=n), np.hanning(18) / 9)
    return (np.sin(ph) + .22 * np.sin(2 * ph + .4) + .09 * np.sin(3 * ph) + .02 * np.sin(4 * ph) + noise * .028) * amp


def bell(f0, secs, parts=((.5, .5, .5), (1, 1, .8), (1.19, .45, 1.1), (1.5, .3, 1.3), (2.0, .5, 1.2), (2.74, .28, 2), (3.76, .16, 3), (5.1, .08, 4.5))):
    t = tt(secs); return sum(g * np.exp(-t * d * 5 / secs) * (np.sin(2 * np.pi * f0 * r * t) + .6 * np.sin(2 * np.pi * f0 * r * 1.0022 * t + 1)) for r, g, d in parts) * np.minimum(1, t / .004) * np.minimum(1, (secs - t) / .5)


def save(name, x, lufs, fade=3.0, rate='96k'):
    n = x.shape[1]; e = np.ones(n); k = int(fade * SR)
    if k: w = np.sin(np.linspace(0, np.pi / 2, k)) ** 2; e[:k] = w; e[-k:] = w[::-1]
    x = x * e; x = x / np.abs(x).max() * .8
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', f'highpass=f=45,loudnorm=I={lufs}:TP=-3:LRA=9', '-ar', str(SR), '-c:a', 'libmp3lame', '-b:a', rate, f'{out}/{name}.mp3'], input=x.T.astype('<f4').tobytes(), check=True)


def aum():
    x = np.zeros((2, 62 * SR)); 
    for i in range(4):
        for j, (f, pan, g) in enumerate(((SA, -.1, 1), (SA * 1.003, .45, .7), (SA * .997, -.5, .7), (SA / 2, .1, .8), (SA * 1.5, .3, .16))): add(x, voice(f, 12.6, 11 + i * 10 + j), 1.2 + i * 15 + j * .05, pan, g)
    x /= np.abs(x).max(); d = tanpura(62); save('aum', hall(x, 3.8, .55) + hall(d / np.abs(d).max(), 2.5, .3) * .16, -21)


def drone(): save('drone', hall(tanpura(62.4), 2.8, .35), -24)


def music():
    x = tanpura(104); x = x / np.abs(x).max() * .42
    lines = [(6, [('s', 2.2), ('r', 1.1), ('g', 3.4)]), (16, [('g', 1.2), ('p', 2.6), ('g', 1.0), ('r', 1.0), ('s', 2.8)]), (28.5, [('g', .9), ('p', 1.1), ('d', 3.6)]), (37, [('d', 1.2), ('S', 3.8), ('d', 1.0), ('p', 2.6)]), (50, [('S', 1.4), ('R', 1.2), ('G', 2.8), ('R', 1.0), ('S', 2.8)]), (63.5, [('d', 1.4), ('p', 1.2), ('g', 3.4)]), (73, [('g', 1.0), ('p', 1.0), ('g', 1.0), ('r', 2.6)]), (82, [('r', 1.0), ('.d', 1.8), ('s', 4.6)])]
    v = np.zeros_like(x)
    for i, (at, ph) in enumerate(lines): add(v, flute(ph, 40 + i), at, .08)
    for at, k in ((2, 12), (14, 19), (26, 16), (47, 24), (61, 19), (71, 16), (92, 12)): add(v, bell(SA * 2 * 2 ** (k / 12), 6), at, rng.uniform(-.6, .6), .07)
    save('music', x + hall(v * .34, 3.6, .5), -22)


def gong():
    x = np.zeros((2, int(7.5 * SR))); add(x, bell(SA * 2, 7), 0); save('bell', hall(x, 3, .3), -20, 0, '80k')


for name, f in {'aum': aum, 'drone': drone, 'music': music, 'bell': gong}.items():
    if len(sys.argv) < 3 or name in sys.argv[2:]: f(); print(name, 'done')
