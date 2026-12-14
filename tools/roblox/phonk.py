# tonal-only phonk loop (no noise): 808 + cowbell melody + tonal hats + clap body
import sys, numpy as np, soundfile as sf
SR=48000; bpm=float(sys.argv[3]) if len(sys.argv)>3 else 140
dur=float(sys.argv[1]); out=sys.argv[2]; seed=int(sys.argv[4]) if len(sys.argv)>4 else 0
rng=np.random.default_rng(seed); n=int(dur*SR); mix=np.zeros(n)
beat=60/bpm; step=beat/4
def add(x,t,g=1.0):
    i=int(t*SR); k=min(len(x),n-i)
    if k>0 and i>=0: mix[i:i+k]+=x[:k]*g
def tv(d): return np.arange(int(d*SR))/SR
def kick808(f0):
    d=tv(0.9); f=f0*(1+2.5*np.exp(-d*30)); ph=2*np.pi*np.cumsum(f)/SR
    return np.tanh(np.sin(ph)*np.exp(-d*3.2)*2.2)*0.9
def cowbell(f):
    d=tv(0.35); s=np.sign(np.sin(2*np.pi*f*d))*0.5+np.sign(np.sin(2*np.pi*f*1.48*d))*0.5
    return s*np.exp(-d*9)*0.22
def hat():
    d=tv(0.05); s=sum(np.sign(np.sin(2*np.pi*f*d)) for f in (2050,3040,3690,5230,5400,8000))
    return s/6*np.exp(-d*120)*0.10
def clap():
    d=tv(0.2); return (np.sin(2*np.pi*200*d)+.6*np.sin(2*np.pi*335*d)+.3*np.sin(2*np.pi*520*d))*np.exp(-d*22)*0.3
roots=[[49,49,58.3,55],[46.2,46.2,51.9,55],[49,43.7,46.2,51.9]][seed%3]
scale=[1,1.189,1.335,1.498,1.782,2]
mel=[rng.choice(scale) for _ in range(16)]
t=0; bar=0
while t<dur:
    for s in range(16):
        ts=t+s*step
        if ts>=dur: break
        if s in (0,6,10) or (s==14 and bar%2): add(kick808(roots[bar%4]),ts)
        if s%2==0 or rng.random()<0.25: add(hat(),ts)
        if s in (4,12): add(clap(),ts)
        if s%2==0: add(cowbell(392*mel[s]*(1 if bar%2==0 else 1.122)),ts)
    t+=16*step; bar+=1
mix=np.tanh(mix*1.3)/np.tanh(1.3)
fade=int(0.01*SR); mix[:fade]*=np.linspace(0,1,fade)
sf.write(out,np.stack([mix,mix],1).astype(np.float32),SR)
