"""Score the 28.8 second tour using the notes in Kasumi/music.js and synthesis."""
import numpy as np
from scipy import signal as sig
from scipy.io import wavfile
from pathlib import Path
sr=48000
rng=np.random.default_rng(24)
pi=np.pi
track=np.zeros((sr*32,2))
def timeline(l):return np.arange(round(sr*l))/sr
def env(t,a,b):return np.interp(t,[0,a,t[-1]-b,t[-1]],[0,1,1,0])
def filtered(n,lo,hi):
 x=sig.sosfilt(sig.butter(2,[lo,hi],fs=sr,output='sos',btype='bandpass'),rng.normal(size=n))
 return x/(np.std(x)+1e-8)
def mix(start,x,amp=1,pan=0):
 i=round(sr*start);j=min(len(track),i+len(x))
 if j<=i:return
 track[i:j]+=x[:j-i,None]*np.array([np.sqrt(1-pan),np.sqrt(1+pan)])*amp
def freq(m):return 440*2**((m-69)/12)
def string(start,m,amp,pan=0):
 t=timeline(3.7);f=freq(m)
 r=t+.00061*(1-np.exp(-65*t))
 y=sum(w*np.sin(2*pi*f*r*(n+.00023*n**2)+.3)*np.exp(-t*(1.62+.46*n)) for n,w in enumerate([0,1,.53,.20,.13,.10,.076,.05,.023,.011]) if n)
 y+=.1*filtered(len(t),1000,4600)*np.exp(-70*t)
 y*=env(t,.003,.1)
 mix(start,y,amp,pan);mix(start+.337,y,amp*.16,-pan*.97);mix(start+.675,y,amp*.05,pan)
def hit(start,a,pan=0,base=49):
 t=timeline(2.9);v=t*base+2.18*(1-np.exp(-37*t))
 y=np.sin(2*pi*v)*np.exp(-4.4*t)+.37*np.sin(2*pi*1.51*v)*np.exp(-6.3*t)
 y+=.23*filtered(len(t),75,770)*np.exp(-32*t)+.14*filtered(len(t),400,2300)*np.exp(-106*t)
 mix(start,y*env(t,.005,.08),a,pan)
def pad(start,m,d,a):
 t=timeline(d)
 for k in [-1,1]:
  f=freq(m)
  y=sum(np.sin(2*pi*(f*n+k*(.21+.0008*f)*n)*t+.23*n+(.43*np.sin(t*2.1)))/n**1.7 for n in range(1,6))
  mix(start,y*env(t,.86,1.26),a,k*.7)
def air(start,d,a,lo,hi):
 t=timeline(d)
 for k in [-1,1]:
  mix(start,filtered(len(t),lo,hi)*np.sin(pi*t/d)**2.5,a,k*.91)
def flute(start,m,d,amp):
 t=timeline(d);f=freq(m)
 vib=.004*np.sin(t*31)*np.clip(t/.28,0,1)
 y=np.cumsum(2*pi*f*(1+vib-.035*np.exp(-t*25))/sr)
 voice=np.sin(y)+.18*np.sin(2*y+.4)+.07*np.sin(3*y+.75)+.044*filtered(len(t),900,4300)
 mix(start,voice*env(t,.12,.21),amp,.18)
def bell(start,m,a):
 t=timeline(4.8)
 for i,w in enumerate([1,2.019,2.73,4.09,5.91]):
  v=np.sin(2*pi*freq(m)*w*t)*np.exp(-t*(.91+i*.78))
  mix(start,v*env(t,.004,.3),a/(1+i),.4*(-1)**i)
# Texture of wind between the towers
for i in [0,6,13,19,24]:
 air(i,8,.016,110,520);air(i,8,.005,760,2300)
for s,d,a in [(0,3.3,.036),(2.9,1.4,.049),(6.9,.65,.034),(9.1,.65,.038),(13.5,1.63,.052),(15.62,2.4,.031),(17.24,2.3,.064),(19.9,2.7,.039),(24.03,1.98,.054)]:
 air(s,d,a,77,490);air(s,d,.26*a,620,1950)
# Original Kasumi theme
notes=[[62,0,69,70,0,65,0,0],[64,65,64,0,0,57,0,0],[58,0,65,0,70,69,0,65],[64,0,0,0,57,58,57,0],[62,0,74,0,76,77,0,0],[76,0,69,70,0,0,65,64],[65,0,58,0,57,0,53,0],[50,0,0,0,0,0,0,0]]
for i,row in enumerate(notes):
 start=i*3.6+.055;m=[38,33,34,33,38,41,34,38][i]
 pad(start,m,4.8,.091);pad(start+.07,m+7,4.55,.048);pad(start+.25,m+24,4.1,.032)
 hit(start,.51 if i in (0,4,5,7) else .29)
 if i in (0,1,4,5,6):hit(start+1.8,.205)
 string(start+.015,m,.178,-.18);string(start+.094,m+7,.123,.28)
 for j,n in enumerate(row):
  if n:string(start+.45*j+.031,n,.19 if j%2==0 else .145,-.21+.052*j)
for t,m,d,a in [(1.8,69,1.55,.086),(3.63,64,1.1,.069),(5.52,62,1.42,.079),(14.45,62,1.6,.102),(16.2,69,.86,.078),(17.0,70,.93,.098),(18.05,76,1.77,.091),(19.83,74,1.38,.092),(21.6,70,1.59,.076),(23.22,69,1.72,.087),(25.22,62,2.42,.071)]:flute(t,m,d,a)
for t,m,a in [(.085,74,.065),(7.25,81,.059),(8.26,86,.048),(9.22,81,.053),(12.62,74,.047),(16.24,65,.046),(21.62,69,.071),(25.27,74,.09)]:bell(t,m,a)
# Footfalls, screens sliding open and two quiet wooden taps
for i in range(8):
 t=3.71+i*.436
 hit(t,.128+.022*(i%2),.22*(-1)**i,98)
 air(t-.042,.14,.025,320,2100)
for t in [5.8,9.47]:
 air(t,.47,.069,340,1530);air(t+.02,.44,.026,1900,3800);hit(t+.41,.107,.16,152)
for t in [8.235,9.17]:hit(t,.135,.16,340)
for t in [17.51,18.9,19.37,20.7,21.14,22.95,23.42,24.32,24.74]:hit(t,.212,-.25,68)
for t in (25.32,25.44,25.56):string(t,[57,62,69][round((t-25.32)/.12)],.13,-.19)
# stereo reflections
for k in range(2):
 t=timeline(2.9)
 ir=filtered(len(t),90,5400)*np.exp(-t*2.3);ir[:int(.04*sr)]=0;ir/=np.linalg.norm(ir)
 track[:,k]+=sig.fftconvolve(track[:,k],ir)[:len(track)]*.26
track=track[:round(sr*28.8)]
track=np.tanh(track*.89)*env(timeline(28.8),.045,1.58)[:,None]
wavfile.write(Path(__file__).with_name('kasumi.wav'),sr,(track*.96).astype('float32'))
