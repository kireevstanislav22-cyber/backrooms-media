"""Clean tonal soundtrack for a horror clip: no noise at all (only sine/harmonic tones).
Usage: python clean_snd.py <dur> <out.wav> <seed>"""
import sys
import numpy as np, soundfile as sf

SR = 48000
dur, out, seed = float(sys.argv[1]), sys.argv[2], int(sys.argv[3])
rng = np.random.default_rng(seed)
n = int(dur * SR); t = np.arange(n) / SR
root = [41.2, 43.65, 46.25, 38.9][seed % 4]                    # E1 / F1 / F#1 / D#1
# deep drone: root + fifth + octave, slow breathing
drone = (np.sin(2 * np.pi * root * t) + .55 * np.sin(2 * np.pi * root * 1.5 * t + .7) + .35 * np.sin(2 * np.pi * root * 2 * t + 1.3))
drone *= .55 + .45 * np.sin(2 * np.pi * .23 * t - 1.2) ** 2
# dissonant high pad (minor second), fades in
pad = np.sin(2 * np.pi * root * 8 * t) + .8 * np.sin(2 * np.pi * root * 8 * 1.0595 * t)
pad *= np.clip(t / max(dur * .7, .1), 0, 1) ** 2 * .12
# slow heartbeat: two soft sub thumps per beat, speeding up toward the end
beat = np.zeros(n)
bt, period = .4, 1.1
while bt < dur - .2:
    for off, g in ((0, 1), (.22, .6)):
        i = int((bt + off) * SR); m = int(.35 * SR); x = np.arange(m) / SR
        thump = np.sin(2 * np.pi * (50 + 30 * np.exp(-x * 25)) * x) * np.exp(-x * 11) * g
        k = min(m, n - i)
        if k > 0: beat[i:i + k] += thump[:k]
    bt += period; period = max(.55, period * .9)
# music-box style bell notes (pure sines), sparse
bells = np.zeros(n)
notes = [root * 16 * r for r in (1, 1.189, 1.335, 1.122, 1.059)]
tb = .8
while tb < dur - 1.0:
    f = notes[rng.integers(len(notes))]; i = int(tb * SR); m = int(1.6 * SR); x = np.arange(m) / SR
    b = (np.sin(2 * np.pi * f * x) + .25 * np.sin(2 * np.pi * f * 2.76 * x) * np.exp(-x * 6)) * np.exp(-x * 2.5)
    k = min(m, n - i); bells[i:i + k] += b[:k] * .18
    tb += rng.uniform(1.1, 1.8)
# tonal rise into the cut (sine glide, no noise)
rise = np.zeros(n); rl = min(2.2, dur * .4); i0 = int((dur - rl) * SR); x = np.arange(n - i0) / SR
fr = root * 4 * (1 + 1.5 * (x / rl) ** 2)
rise[i0:] = np.sin(2 * np.pi * np.cumsum(fr) / SR) * (x / rl) ** 2 * .35
mix = .5 * drone + pad + .9 * beat + bells + rise
mix = np.tanh(mix / np.max(np.abs(mix)) * 1.2)
fade = int(.02 * SR); mix[:fade] *= np.linspace(0, 1, fade)   # no click at start; the end stays an abrupt cut
st = np.stack([mix, np.roll(mix, 24)], 1) * .9
sf.write(out, st.astype(np.float32), SR)
