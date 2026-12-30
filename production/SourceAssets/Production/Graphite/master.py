"""Conform the actual 48 kHz capture to the first video frame. Preserve original H.264."""
from pathlib import Path
from hashlib import sha256
import subprocess,json,sys,re,math
from array import array
base=Path(__file__).resolve().parent
out=base.parents[2]/'Builds/Production/Graphite'
tmp=base/'test-output'
sha=lambda file:sha256(file.read_bytes()).hexdigest()
if '--existing' not in sys.argv:subprocess.run(['node','journey.mjs'],cwd=base,check=True)
meta=out/'Starbridge.json'
movie=out/'Starbridge.mp4'
pcm=tmp/'Starbridge.f32'
t=json.loads(meta.read_text('utf8'))
assert t['complete'] and t['sha256']==sha(out/'game.html') and t['script']==sha(base/'journey.mjs')
assert t['video']==sha(movie) and t['sampleRate']==48000
a=t['audio']
length=t['capture']['ms']
assert pcm.stat().st_size==t['capture']['trackBytes']==a['counter']['checked']*8
samples=array('f',pcm.read_bytes())
assert math.isclose(max(map(abs,samples)),a['stereo']['loudest'],abs_tol=1e-7)
for start,end in a['counter']['silent']:assert not any(samples[2*start:2*end])
offset=t['capture']['offset']
skip=max(0,-offset)*48
delay=max(0,offset)
assert skip+48*(length-delay)<=len(samples)//2
dry=['-f','f32le','-ac','2','-ar','48000','-i',str(pcm)]
duration=length*.001
cut=f'atrim=start_sample={skip},asetpts=PTS-STARTPTS,adelay={delay}:all=1,atrim=duration={duration},afade=t=out:st={duration-.64}:d=.60'.replace('d=.60','d=0.60')
def ff(args):
    return subprocess.run(['ffmpeg','-hide_banner','-nostats','-xerror',*map(str,args)],capture_output=True,check=True,encoding='utf8',errors='replace').stderr
def probe(inputs,filters=''):
    msg=ff([*inputs,'-vn','-af',filters+'silencedetect=n=-85dB:d=0.08,ebur128=peak=true:framelog=verbose','-f','null','-'])
    def last(pattern):return float(re.findall(pattern,msg)[-1])
    return dict(integrated=last(r'I:\s*([-\d.]+) LUFS'),truePeak=last(r'Peak:\s*([-\d.]+) dBFS'),
                quiet=[float(v) for v in re.findall(r'silence_(?:start|end):\s*([\d.]+)',msg)])
before=probe(dry,cut+',')
gain=round(min(-23.8-before['integrated'],-2.6-before['truePeak']),2)
def packet(path):
    return json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams','a','-show_entries','packet=pts,duration','-of','json',path]))['packets']
def original(path):
    return subprocess.check_output(['ffmpeg','-v','error','-i',path,'-map','0:v','-c:v','copy','-f','hash','-hash','sha256','-']).strip().decode()
work=tmp/'sound-check.mp4'
ff(['-y','-i',movie,*dry,'-map','0:v','-map','1:a','-c:v','copy','-af',cut+f',volume={gain}dB','-c:a','aac','-b:a','192k','-movflags','+faststart',work])
frames=original(movie)
assert original(work)==frames
ff(['-i',work,'-f','null','-'])
packets=packet(work)
assert len(packets)>1000 and all(x['pts']+x['duration']==y['pts'] for x,y in zip(packets,packets[1:]))
after=probe(['-i',work])
assert after['truePeak']<=-1 and abs(after['integrated']-before['integrated']-gain)<.5
expected=[e['ms'] for e in t['timeline'] if e['name'] in ('pause','resume')]
delta=[round(s*1000-ms,3) for s,ms in zip(after['quiet'],expected)]
assert len(after['quiet'])==2 and len(delta)==2 and max(map(abs,delta))<70
streams=json.loads(subprocess.check_output(['ffprobe','-v','error','-of','json','-show_entries','stream=codec_name,width,height,nb_frames,duration',work]))['streams']
assert streams[0]==t['streams'][0] and abs(float(streams[1]['duration'])-float(streams[0]['duration']))<.03
m=dict(sha256=t['sha256'],script=sha(base/'master.py'),raw=sha(pcm),skippedSamples=skip,delayMs=delay,videoStream=frames,
       before=before,after=after,gainDB=gain,menuTimesMs=expected,offsetMs=delta,continuousAACPackets=len(packets),output=sha(work))
t['video']=m['output'];t['streams']=streams
movie.write_bytes(work.read_bytes())
meta.write_text(json.dumps(t,indent=2,ensure_ascii=False),'utf8')
(out/'sync.json').write_text(json.dumps(m,indent=2),'utf8')
print(m['before'],m['gainDB'],m['after'],delta,len(packets))
