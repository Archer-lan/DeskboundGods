"""Cut game cues from the three original, privately saved Sound renders."""
import wave,hashlib,json,subprocess
from pathlib import Path
src=Path(__file__).parent
data={}
for f in src.glob('*.wav'):
    with wave.open(str(f)) as wav:
        duration=wav.getnframes()/wav.getframerate()
        data[duration]=f
def render(label,source,length,graph):
    out=src/(label+'.mp3')
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(data[source]),'-filter_complex',graph,'-map','[out]','-codec:a','libmp3lame','-b:a','80k','-ar','32000','-ac','1',str(out)],check=True)
    audio=subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(out),'-f','s16le','-ar','32000','-ac','1','-'])
    assert abs(len(audio)/64000-length)<.003
    return dict(file=out.name,duration=len(audio)/64000,input=hashlib.sha256(data[source].read_bytes()).hexdigest(),output=hashlib.sha256(out.read_bytes()).hexdigest())
items=[render('garden',27,25.5,'[0:a]asplit=3[a][b][c];[a]atrim=1.5:25.5,asetpts=PTS-STARTPTS[m];[b]atrim=25.5:27,asetpts=PTS-STARTPTS[tail];[c]atrim=0:1.5,asetpts=PTS-STARTPTS[head];[tail][head]acrossfade=d=1.5:c1=qsin:c2=qsin[join];[m][join]concat=n=2:v=0:a=1,highpass=f=105,volume=23dB[out]')]
for name,n,start,span,gain in [('porcelain',11,.602,.471,8),('knock',11,3.576,.39,1),('place',11,6.478,.43,1),('wood',11,9.005,.48,0),('flow',5.5,.235,2.74,2),('drop',5.5,3.05,.62,2)]:
    items.append(render(name,n,span,f'[0:a]atrim={start}:{start+span},asetpts=PTS-STARTPTS,highpass=f=68,volume={gain}dB,afade=t=in:st=0:d=.003,afade=t=out:st={span-.069}:d=.065[out]'.replace('=.0','=0.0')))
(src/'mix.json').write_text(json.dumps(dict(source='Sound · original Foley and ambience for Deskbound Gods. No music.',clips=items),indent=2)+'\n')
print('OK',len(items))
