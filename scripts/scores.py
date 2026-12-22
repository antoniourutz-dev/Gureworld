"""Render the eight original looping scores. Optional tool, requires numpy and ffmpeg."""
import subprocess
from pathlib import Path
import numpy as np

destination=Path(__file__).resolve().parents[1]/'src/voyage/tracks'
destination.mkdir(parents=True,exist_ok=True)
# Dorian, pentatonic and major motifs. Steps index the scales below.
scores = {
 'ku':(60,0.43,[0,4,5,3],[0,2,4,7,9],[5,7,6,9,7,6,4,2]),
 'natura':(62,0.58,[0,3,4,0],[0,2,3,5,7,9,10],[4,7,8,7,5,3,2,0]),
 'bira':(59,0.51,[0,2,3,4],[0,2,4,5,7,9,11],[4,5,7,8,9,7,6,4]),
 'historia':(57,0.60,[0,3,5,4],[0,2,3,5,7,8,10],[7,4,3,1,0,2,3,4]),
 'arte':(63,0.45,[0,1,3,0],[0,2,4,7,9],[0,4,5,8,9,6,5,4]),
 'doinu':(62,0.39,[0,5,3,4],[0,2,4,5,7,9,11],[0,3,4,3,7,5,4,2]),
 'zientzia':(58,0.55,[0,3,4,1],[0,2,4,6,7,9,11],[7,11,8,9,6,4,3,4]),
 'english':(60,0.49,[0,4,3,0],[0,2,4,5,7,9,10],[4,7,9,11,9,7,5,3])
}
rate=24000
for j,(name,(key,beat,roots,scale,motif)) in enumerate(scores.items()):
    size=round(32*beat*rate)
    out=np.zeros(size)
    def note(at,step,amp,decay,harmonic):
        pitch=key+12*(step//len(scale))+scale[step%len(scale)]
        t=np.arange(int(rate*decay*5))/rate
        a=t*2*np.pi*440*2**((pitch-69)/12)
        bell=np.sin(a)+.21*np.sin(a*2.002)+.085*np.sin(a*harmonic)
        y=amp*bell*np.exp(-t/decay)*(1-np.exp(-t*100))*np.minimum(1, (t[-1]-t)*15)
        out[(round(at*beat*rate)+np.arange(len(t)))%size]+=y
    for bar,root in enumerate(roots):
        for k in (0,4):
            note(bar*8+k,root-len(scale),.17,.77,3)
            note(bar*8+k+1.5,root+2,.072,.46,3.98)
        for k in (0,1,2.5,4,5,6.5):
            step=motif[(int(k)+bar*2)%8]+(2 if bar==2 else 0)
            note(bar*8+k,step,.16 if k%4==0 else .115,.31+j*.018,[3,4,5,2.99][j%4])
            note(bar*8+k+.75,step,.026,.29,3)
        if bar%2==0:note(bar*8+3.5,root+len(scale),.049,.60,5)
    y=out+np.roll(out,2853)*.10+np.roll(out,6557)*.055
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(rate),'-ac','1','-i','pipe:0','-b:a','48k',str(destination/(name+'.mp3'))],input=y.astype('<f4').tobytes(),check=True)
