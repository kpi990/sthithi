"""Makes the sound behind the practices from sampled singers and instruments.
Usage: python3 scripts/sound.py assets/sound
Needs: apt install fluidsynth fluid-soundfont-gm ffmpeg; pip install numpy scipy mido. The licence is in assets/sound/CREDITS.txt.
"""
import os, sys, tempfile
OUT=os.path.abspath(sys.argv[1]); os.chdir(tempfile.mkdtemp())
import numpy as np, subprocess, wave, mido, concurrent.futures as cf
from scipy.signal import butter, sosfilt, fftconvolve
SR=44100
def render(name, parts):  # parts: (program, pan, [(t, dur, note, vel)], [(t, expression)])
    m=mido.MidiFile(ticks_per_beat=1000)
    for ch,(prog,pan,notes,exp) in enumerate(parts):
        ev=[(0,0,mido.Message('program_change',channel=ch,program=prog)),(0,0,mido.Message('control_change',channel=ch,control=10,value=pan)),(0,0,mido.Message('control_change',channel=ch,control=7,value=100))]
        starts=sorted((q[0],q[2]) for q in notes)
        for t,d,n,v in notes:
            d=min([d]+[a-t-.02 for a,b in starts if b==n and a>t])
            ev+=[(t,2,mido.Message('note_on',channel=ch,note=n,velocity=v)),(t+d,1,mido.Message('note_off',channel=ch,note=n))]
        for (t0,a),(t1,b) in zip(exp,exp[1:]):
            for k in range(max(2,int((t1-t0)/.04))):
                x=k/max(1,int((t1-t0)/.04)); s=.5-.5*np.cos(np.pi*x); ev.append((t0+(t1-t0)*x,0,mido.Message('control_change',channel=ch,control=11,value=int(a+(b-a)*s))))
        tr=mido.MidiTrack(); m.tracks.append(tr); last=0
        for t,_,e in sorted(ev,key=lambda q:q[:2]): k=int(t*2000); tr.append(e.copy(time=k-last)); last=k   # 120 bpm, 1000 per beat
    m.save(name+'.mid')
    subprocess.run(['fluidsynth','-ni','-q','-R','0','-C','0','-g','0.6','-r',str(SR),'-F',name+'.wav','/usr/share/sounds/sf2/FluidR3_GM.sf2',name+'.mid'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    w=wave.open(name+'.wav'); return np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,2)/32768
def lp(x,f,o=2): return sosfilt(butter(o,f,fs=SR,output='sos'),x,axis=0)
def hp(x,f): return sosfilt(butter(2,f,'high',fs=SR,output='sos'),x,axis=0)
def hall(x,secs,wet):
    n=int(secs*SR); r=np.random.default_rng(4); t=np.arange(n)/SR; out=x.copy()
    for c in (0,1):
        h=r.standard_normal(n)*np.exp(-6.9*t/secs)*np.minimum(1,t/.05)
        h=.35*lp(h,3000)+.65*lp(h*np.exp(-2*t),1200); h/=np.sqrt((h**2).sum()); out[:,c]=x[:,c]+wet*fftconvolve(x[:,c],h)[:len(x)]
    return out
def fit(x,s): n=int(s*SR); return np.pad(x,((0,max(0,n-len(x))),(0,0)))[:n]
def save(name,x,fade=5,start=None):
    n=int(fade*SR); m=int((fade if start is None else start)*SR); e=np.ones(len(x)); e[:m]=np.sin(np.linspace(0,np.pi/2,m)); e[-n:]=np.cos(np.linspace(0,np.pi/2,n)); x=hp(x,55)*e[:,None]; x=x/abs(x).max()*.7
    subprocess.run(['ffmpeg','-y','-v','error','-f','f64le','-ar',str(SR),'-ac','2','-i','-','-af',f'volume={GAIN.get(name,0)}dB','-b:a','128k',f'{OUT}/{name}.mp3'],input=x.astype('<f8').tobytes(),check=True)
GAIN={'aum':-6,'music':-6,'drone':-8,'bell':-6}
def chant():
    L=84; aah=[];ooh=[];ea=[(0,0)];eo=[(0,0)];hum=[];eh=[(0,0)]
    for i in range(6):
        t=2+i*13.5
        for n,v in ((48,58),(43,30),(36,24)):  # men's register, a fifth held very quietly
            aah.append((t,5,n,v)); ooh.append((t+2.2,6.6,n,v)); hum.append((t+5.6,5.6,n,v))
        ea+=[(t,0),(t+1.8,78),(t+2.6,78),(t+4.8,0)]; eo+=[(t+2.2,0),(t+4.8,96),(t+6,96),(t+8.6,0)]; eh+=[(t+5.6,0),(t+8.4,120),(t+9.2,120),(t+11.2,0)]
    v=fit(render('c1',[(52,52,aah,ea),(53,76,ooh,eo)]),L); h=fit(render('c2',[(53,64,hum,eh)]),L)
    pad=[(0,L,36,48),(0,L,43,40),(0,L,48,34)]
    d=fit(render('c3',[(48,50,pad,[(0,0),(6,80),(L,80)]),(89,80,pad,[(0,0),(6,70),(L,70)])]),L)
    save('aum',hall(lp(v,1300)+1.1*lp(h,480,4)+.6*lp(d,700),4.5,.75))
def music():
    L=112; cyc=8.0
    pad=[];harp=[];chords=[(36,43,48,55),(36,45,48,57),(36,43,50,55),(36,43,48,52)]
    for i in range(7):
        for n in chords[i%4]: pad.append((i*16,18.5,n,44))
    for i in range(int(L/cyc)):
        for k,n in enumerate((43,48,48,36)): harp.append((i*cyc+k*1.7+.6,7,n,34-3*k))
    # Raga Bhupali, low in the flute: Sa Re Ga Pa Dha. Long notes and long rests.
    S,R,G,P,D,s,lD,lP=60,62,64,67,69,72,57,55
    ph=[[(G,3.4),(R,1.6),(S,5)],[(lD,2),(S,2),(R,2),(G,5)],[(G,2),(P,4),(G,1.6),(R,1.6),(S,4.5)],[(P,2.4),(D,3.2),(P,5)],[(G,1.8),(R,1.8),(lD,2.2),(S,6)],[(lP,2.2),(lD,2.2),(S,6)]]
    fl=[];e=[(0,0)];t=9
    for p in ph:
        t0=t
        for n,d in p: fl.append((t,d+.12,n+12 if n<60 else n+0,46)); t+=d
        e+=[(t0,0),(t0+1.3,92),(t-2.2,86),(t+.1,0)]; t+=6.2
    f=fit(render('m1',[(73,60,fl,e)]),L); up=[(0,0),(8,84),(L,84)]; odd=[[q for q in pad if int(q[0]/16)%2==k] for k in (0,1)]
    p=sum(fit(render(f'm2{k}',[(48,46,o,up),(89,84,o,up),(53,64,[(a,b,c,30) for a,b,c,_ in o if c>47],[(0,0),(20,0),(40,70),(L,70)])]),L) for k,o in enumerate(odd)); h=fit(render('m3',[(46,72,harp,[(0,110),(L,110)])]),L)
    save('music',hall(.75*lp(f,2400)+.55*lp(p,1000)+.8*lp(h,1500),5,.8))
def drone():  # the bed of the music without the flute: a steady fifth and a slow harp
    L=64; up=[(0,0),(6,84),(L,84)]; pad=[(0,L,n,v) for n,v in ((36,48),(43,42),(48,40),(55,26))]
    p=fit(render('d1',[(48,46,pad,up),(89,84,pad,up),(53,64,pad[2:],[(0,0),(8,60),(L,60)])]),L)
    h=fit(render('d2',[(46,72,[(i*8+k*1.7+.6,7,n,34-3*k) for i in range(8) for k,n in enumerate((43,48,48,36))],[(0,110),(L,110)])]),L)
    save('drone',hall(.55*lp(p,1000)+.8*lp(h,1500),5,.8))
def bell():  # the close of a practice: three soft harp notes, rising
    h=fit(render('b',[(46,64,[(k*.55+.05,6,n,44) for k,n in enumerate((48,55,60))],[(0,110),(8,110)])]),8)
    save('bell',hall(lp(h,2000),4,.7),fade=3,start=.02)
if __name__=='__main__':
    with cf.ProcessPoolExecutor(4) as x: [q.result() for q in [x.submit(f) for f in (chant,music,drone,bell)]]
