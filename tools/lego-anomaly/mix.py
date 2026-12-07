# Original soundtrack for the brick anomaly shorts: music box -> tonal rise -> phonk drop + synced foley.
# RULE (07.12): no noise at all — every layer is tonal (no hiss, no noise risers/swooshes/hats).
# usage: python3 mix.py events.json out.wav seed
import json, sys, numpy as np
from scipy.signal import butter, sosfilt

SR = 48000
ev = json.load(open(sys.argv[1])); out = sys.argv[2]; seed = int(sys.argv[3]) if len(sys.argv) > 3 else 1
DUR = ev['dur']; EV = ev['ev']; rng = np.random.default_rng(seed)
N = int(SR * (DUR + .05)); L = np.zeros(N); Rr = np.zeros(N)
def tvec(d): return np.arange(int(SR * d)) / SR
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
def hp(x, f): return sosfilt(butter(2, f, 'high', fs=SR, output='sos'), x)
def lp(x, f): return sosfilt(butter(2, f, 'low', fs=SR, output='sos'), x)
def add(sig, t, g=1., pan=0.):
    i = int(t * SR)
    if i >= N or i + len(sig) <= 0: return
    if i < 0: sig = sig[-i:]; i = 0
    s = sig[:N - i]; L[i:i + len(s)] += s * g * (1 - max(0, pan)); Rr[i:i + len(s)] += s * g * (1 + min(0, pan))
ET = {e['type']: e['t'] for e in EV}
DROP = ET.get('drop', 4.3); ON = ET.get('on', 3.7); OUT = ET.get('out', 8.25); CARD = ET.get('card', 8.6); BEAT = 60 / 140
def nf(n): return 440 * 2 ** ((n - 69) / 12)
KEYS = [57, 55, 53, 56][seed % 4]   # root midi per film (A3, G3, F3, G#3)

# —— music box intro ——
mel = [0, 3, 7, 12, 10, 7, 3, 5, 7, 3, 0, -2]
for k, n in enumerate(mel):
    t0 = .15 + k * .33
    if t0 > DROP - .45: break
    f = nf(KEYS + 12 + n); d = tvec(1.6)
    detune = 1 - .025 * np.clip((t0 - ON + .3) / .6, 0, 1)   # warps after the "switch on"
    s = sum(a * np.sin(2 * np.pi * f * detune * m * d) * np.exp(-d * (3 + 2 * m)) for m, a in [(1, 1), (2.76, .35), (5.4, .12)])
    add(s * .18, t0, pan=.3 * np.sin(k))
# low pad drone (sine, no noise)
d = tvec(DROP); pad = (np.sin(2 * np.pi * nf(KEYS - 12) * d) + .5 * np.sin(2 * np.pi * nf(KEYS - 5) * d)) * np.clip(d / 1.5, 0, 1) * .05
add(pad, 0)
# tonal rise into the drop (pitched sweep, no noise), then 60 ms of silence before the drop
d = tvec(DROP - .06 - (ON - .4)); fr = 200 * 2 ** (d / d[-1] * 3.5); ph = 2 * np.cumsum(np.pi * fr / SR)
rs = (np.sin(ph) * .5 + np.sign(np.sin(ph)) * .08) * (d / d[-1]) ** 2 * .22
add(rs, ON - .4)

# —— phonk from the drop ——
def kick808(f0, dur=.55):
    d = tvec(dur); f = f0 * (1 + 2.5 * np.exp(-d * 40)); s = np.sin(2 * np.pi * np.cumsum(f) / SR)
    return np.tanh(3 * s * np.exp(-d * 4.5)) * .6
def cowbell(f, dur=.28):
    d = tvec(dur); s = np.sign(np.sin(2 * np.pi * f * d)) + np.sign(np.sin(2 * np.pi * f * 1.48 * d))
    return bp(s, f * .8, f * 3.2) * np.exp(-d * 13) * .35
def hat(dur=.05):
    d = tvec(dur); s = sum(np.sign(np.sin(2 * np.pi * f * d)) for f in (205.3, 304.4, 369.6, 522.7, 540, 800))  # 808-style metallic hat, tonal
    return hp(s, 7000) * np.exp(-d * 90) * .12
def clap():
    d = tvec(.22); env = np.exp(-d * 22) + .6 * np.exp(-np.maximum(d - .012, 0) * 30) * (d > .012)
    body = np.sin(2 * np.pi * 190 * d) + .6 * np.sin(2 * np.pi * 330 * d) + .3 * np.sin(2 * np.pi * 512 * d)
    return body * env * .35
bass_roots = [0, 0, -4, -2]
cow = [12, 15, 12, 19, 17, 15, 12, 10, 12, 15, 19, 22, 19, 17, 15, 12]
end = CARD + 2.6
nb = int((end - DROP) / BEAT) + 1
for b in range(nb):
    t = DROP + b * BEAT
    if t > end: break
    gate = not (OUT <= t < CARD)
    bar = (b // 4) % 4; root = KEYS - 24 + bass_roots[bar]
    if gate:
        if b % 4 in (0,): add(kick808(nf(root), .9), t, .95)
        if b % 4 == 2: add(kick808(nf(root), .4), t + BEAT * .5, .8)
        if b % 2 == 1: add(clap(), t, .7)
        for h in range(4 if b % 2 else 2):
            add(hat(), t + h * BEAT / (4 if b % 2 else 2), .5, pan=.4 if h % 2 else -.4)
        for s in range(2):
            n = cow[(b * 2 + s) % 16]; add(cowbell(nf(KEYS + n)), t + s * BEAT / 2, .55, pan=-.2)
# final boom on the end card
d = tvec(2.5); boom = np.tanh(2.5 * np.sin(2 * np.pi * np.cumsum(45 * (1 + 3 * np.exp(-d * 25))) / SR) * np.exp(-d * 1.6)) * .8
add(boom, CARD, 1.)
d = tvec(1.8); add(sum(np.sin(2 * np.pi * nf(KEYS + 12 + n) * d) * np.exp(-d * 2.2) for n in (0, 3, 7)) * .15, CARD + .25)

# —— foley ——
def click(p=1.):
    d = tvec(.06)
    return (np.sin(2 * np.pi * 2900 * p * d) * np.exp(-d * 120) * .5 + np.sin(2 * np.pi * 4600 * p * d) * np.exp(-d * 160) * .35) * .55
def thump(v=1.):
    d = tvec(.35); return (np.sin(2 * np.pi * 85 * d * (1 + .6 * np.exp(-d * 30))) * np.exp(-d * 14) + .4 * np.sin(2 * np.pi * 55 * d) * np.exp(-d * 20)) * .7 * v
def swoosh(dur=.45):
    d = tvec(dur); env = np.sin(np.pi * d / dur) ** 2; f = 300 * 2 ** (d / dur * 2)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env * .15
def ding():
    d = tvec(1.4); return (np.sin(2 * np.pi * 1318 * d) + .5 * np.sin(2 * np.pi * 2637 * d) + .2 * np.sin(2 * np.pi * 3950 * d)) * np.exp(-d * 3) * .2
def creak(dur=.7):
    d = tvec(dur); f = 140 + 40 * np.sin(2 * np.pi * 3 * d) + 15 * np.sin(2 * np.pi * 7.3 * d)
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)); return bp(s, 300, 2500) * np.sin(np.pi * d / dur) * .18
def scrape():
    d = tvec(.25); s = np.sign(np.sin(2 * np.pi * (110 - 60 * d) * d)); return lp(s, 900) * np.exp(-d * 9) * .25 + thump(.4)[:len(d)]
def stinger():
    d = tvec(.9); s = sum(np.sign(np.sin(2 * np.pi * nf(KEYS - 12 + n) * d)) for n in (0, 1, 6))
    return np.tanh(lp(s, 1800) * 1.2) * np.exp(-d * 4) * .3
for e in EV:
    t, ty, v = e['t'], e['type'], e.get('v', 1.)
    if ty == 'click': add(click(1 + rng.uniform(-.08, .08)), t, .55 * v, pan=rng.uniform(-.5, .5))
    elif ty == 'thump' or ty == 'hop': add(thump(v), t, .9); add(click(.8), t, .3) if ty == 'hop' else None
    elif ty == 'step': add(click(1.6) * .5, t, .35 * v)
    elif ty == 'swoosh': add(swoosh(), t - .2, 1.)
    elif ty == 'ding' or ty == 'on': add(ding(), t, .9) if ty == 'ding' else add(thump(.5), t, .6)
    elif ty == 'creak': add(creak(), t, 1.)
    elif ty == 'scrape': add(scrape(), t, .8 * v)
    elif ty == 'run': add(stinger(), t, 1.)
    elif ty == 'fin': add(thump(1.2), t, 1.)
    elif ty == 'out': add(thump(.8), t, .8)
mix = np.stack([L, Rr], 1)
mix /= max(1e-9, np.abs(mix).max()) / .89
import wave
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
print('ok', out)
