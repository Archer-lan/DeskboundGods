"""Build the two short scores and tactile sounds from local original WAVs."""
import hashlib,json,re,subprocess as sp
from pathlib import Path
here=Path(__file__).resolve().parent
def ff(*args):
 return sp.run(['ffmpeg','-nostdin','-hide_banner','-loglevel','info',*args],check=True,capture_output=True).stderr.decode(errors='replace')
def peak(path,*args):
 stats=ff(*args,'-i',str(path),'-af','aformat=channel_layouts=mono,volumedetect','-f','null','-')
 return float(re.search(r'max_volume: ([-.0-9]+)',stats)[1])
clips=[]
for key,sec,offset,dur,db in [
 ('day',32,0,31.5,-1),('gift',26,0,25,6),
 ('snap',24,1.196,.68,-8),('fold',24,5.24,.76,-10),('seed',24,9.61,.82,-9),
 ('splash',24,13.47,1.06,-7),('axle',24,17.06,1.35,-11),('clip',24,21.19,.83,-9)]:
 raw,=[f for f in here.glob('*.wav') if f.stat().st_size==sec*192000+44]
 assert raw.with_suffix('.dat').is_file()
 music=sec>24
 dest=here/(key+'.mp3')
 args=['-ss',str(offset),'-t',str(dur)]
 gain=db if music else round(db-peak(raw,*args),2)
 fade=.95 if music else .085
 ff('-y',*args,'-i',str(raw),'-map_metadata','-1','-af',f'aformat=channel_layouts=mono,volume={gain}dB,afade=t=in:d=0.008,afade=t=out:st={dur-fade}:d={fade}',
    '-ac','1','-ar','44100' if music else '32000','-c:a','libmp3lame','-b:a','88k' if music else '64k',str(dest))
 b=dest.read_bytes()
 pk=peak(dest)
 assert pk<-.2
 clips.append(dict(file=dest.name,originalSeconds=sec,fromSecond=offset,duration=dur,gain=gain,peak=pk,bytes=len(b),sha256=hashlib.sha256(b).hexdigest()))
 print(key,pk,len(b))
(here/'mix.json').write_text(json.dumps(dict(clips=clips),indent=2)+'\n',encoding='utf8')
