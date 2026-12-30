"""Follow the visible stride and reveal obscured work on the verified RC27."""
from pathlib import Path
from hashlib import sha256
import json,subprocess,sys
base=Path(__file__).resolve().parent
root=base.parents[2]
builds=root/'Builds'
run=builds/'Production/Canopy'
prev=base.parent/'Annals'
prior=builds/'神明的桌面-空碟-RC27.html'
fresh=builds/'神明的桌面-空碟-RC28.html'
h=lambda f:sha256(f.read_bytes()).hexdigest()
if not prior.exists():subprocess.run([sys.executable,'build.py'],cwd=prev,check=True)
assert h(prior)=='2bf6f33157fcbda3665d68d2c59ba044f78e013c762fd3de87986925b5e4e4fe'
src=prior.read_bytes().decode('utf8')
changes=[]
def swap(a,b):
    global src
    assert src.count(a)==1 and not src.count(b),a[:55]
    src=src.replace(a,b)
    changes.append((a,b))
swap('Af="RC27 ','Af="RC28 ')
swap('DeskboundGods-RC27-','DeskboundGods-RC28-')
def load(name):
    return (base/name).read_text('utf8').strip()


swap('</head>', '<style>'+load('watch.css')+'</style></head>')
swap('let y=null;function M(I){!r()&&!e.active',load('watch.inc')+'\nlet y=null;function M(I){!r()&&!e.active')
swap(r'title="\u4E0A\u4E00\u4F4D" aria-label="\u4E0A\u4E00\u4F4D"','title="上一位（←）" aria-label="上一位" aria-keyshortcuts="ArrowLeft"')
swap(r'title="\u4E0B\u4E00\u4F4D" aria-label="\u4E0B\u4E00\u4F4D"','title="下一位（→）" aria-label="下一位" aria-keyshortcuts="ArrowRight"')
swap(r'ce=T1[y]+(Me.job?" \xB7 "+_1(Me):"");Q.textContent!==ce&&(Q.textContent=ce)', '''ce=duty(I,Me);if(Q.dataset.atWork!==ce){
 Q.textContent=T1[y]
 if(ce){let line=document.createElement("small");line.textContent=ce;Q.append(line)}
 Q.dataset.atWork=ce
}''')
# Preserve pose/animation and the ordering of the downstream lighting updates.
swap('function l(u,f){let h=Ee.clamp(f.time/Sn-u.tick,0,1),d=mc(u,f);','let passenger,cartHeight;function stage(u,f){let h=Ee.clamp(f.time/Sn-u.tick,0,1),d=passenger=mc(u,f);')
swap('let m=gi(u,c);nt(r.model','let m=cartHeight=gi(u,c);nt(r.model')
swap('g.pose(u,f,y.distance,y.moving,m-M,d,o)}}return{update:l}', '''g.gait=y;g.visibleAt={x:y.pose.x,z:y.pose.z,h:M}
 }}
 function l(u,f){for(const g of a){const y=g.gait;g.pose(u,f,y.distance,y.moving,cartHeight-g.visibleAt.h,passenger,o)}}
 return{stage,subject:id=>a.find(g=>g.id===id)?.visibleAt,update:l}''')
swap('Nt.subframe=Ji.rest/50,Nt.visit?.update(I),Nt.update(qe,I,','Nt.subframe=Ji.rest/50,Nt.visit?.update(I),d.stage(qe,yn),Nt.subject=d.subject,Nt.update(qe,I,')
swap('subframe=0;arrival=null;','subframe=0;arrival=null;\n'+load('tracking.inc')+'\n')
swap('if(i||this.arrivalFrame(e,t))return;','if(i)return;this.track(e,t);if(this.arrivalFrame(e,t))return;')
swap('let r=e.people[this.follow],o=i.from','let r=this.sight,o=i.from')
swap('this.y=u(o.y,.52),this.camera.fov','this.y=u(o.y,r.y),this.camera.fov')
swap('this.yaw=u(o.yaw,i.yaw),','this.yaw=qg(o.yaw+qg(i.yaw-o.yaw)*a),')
swap('if(this.follow){let s=e.people[this.follow];this.target={x:s.x,z:s.z}}','if(this.follow){let s=this.sight;this.target={x:s.x,z:s.z}}')
swap('this.focus.x+=(this.target.x-this.focus.x)*o,this.focus.z+=(this.target.z-this.focus.z)*o,this.zoom+=','let k=this.follow?1-Math.exp(-t*21):o;this.focus.x+=(this.target.x-this.focus.x)*k,this.focus.z+=(this.target.z-this.focus.z)*k,this.zoom+=')
swap('this.y+=((this.follow?.52:.35)-this.y)*o','this.y+=((this.follow?this.sight.y:.35)-this.y)*o')
swap('restore(e){this.take(e.frame),this.framed','restore(e){this.stride=this.sight=null;this.take(e.frame),this.framed')
swap('this.home=!1,this.follow=e,this.wanted=t?7.1','this.home=!1,this.stride=this.sight=null,this.follow=e,this.wanted=t?7.1')
swap(' uniform sampler2D soft;\n uniform float focus,day,screenScale,aperture;', ' uniform sampler2D soft,reveal;\n uniform vec4 windowAt;\n uniform vec2 windowSize;\n uniform float focus,day,screenScale,aperture;')
swap('   vec2 q=at*2.-1.;\n   float vig=dot(q,q);',load('through.glsl')+'\n   vec2 q=at*2.-1.;\n   float vig=dot(q,q);')
swap('u.add(h);function d(p,x,m){if(p.getDrawingBufferSize(o)','u.add(h);\n'+load('through.inc')+'\nfunction d(p,x,m){if(p.getDrawingBufferSize(o)')
swap('d.ready=!0),p.render(x,m),p.setRenderTarget(i)','d.ready=!0),p.render(x,m),windowPass(p,x,m,v,g,b),p.setRenderTarget(i)')
# An opening for the bowl carrier on the west seam of the turf. Keep the contour
# and seed sequence intact, so adjacent flowers and shadows remain registered.
swap('if(M*=On((w-.16)*1.45),b>3','if(m<-7.3&&m>-9.68&&Math.abs(g-.7)<.96){let q=Ee.smoothstep(Math.abs(g-.7),.26,.87);return .008+q*(.04+.18*M)}if(M*=On((w-.16)*1.45),b>3')
swap('[-8.24,.668,.33]','[-8.856,.043,.255]')
swap('xE(a);for(let[y,M,w]of[[-2.51,','''xE(a);
 // Each rounded ceramic fragment has an ochre biscuit edge and a glazed face.
 const crocks=new wt(17)
 for(const [px,pz,radius,glaze,yaw] of [
   [-7.81,.743,.211,0xffdfa2,.1],[-8.245,.638,.234,0xd09964,-.23],
   [-8.71,.743,.264,0xf6d596,.17],[-9.182,.66,.233,0x6eb4aa,-.37],
   [-9.637,.74,.199,0xf3d197,.226],[-10.023,.658,.154,0xe6b67f,.07],
   [-10.465,.614,.134,0xffdfa8,.17],[-10.863,.681,.118,0x6cb8ae,.24]
 ]){
   crocks.pebble(0x9c643e,px,.017,pz,radius*.94,.027,radius*1.13,yaw,9,.083)
   crocks.pebble(glaze,px,.036,pz,radius*.897,.021,radius*1.066,yaw,9,.052)
   o(px,pz,radius*1.2,radius*1.32,.388)
 }
 Yo(n,"Footpath · crockery",crocks.geo(),e,false)
 for(let[y,M,w]of[[-2.51,''')
swap('return l.position.set(-.8+(c%2?1:-1)*.496,.029+Math.floor(c/4)*.362,-1.59+', 'l.userData.stock=true;return l.position.set(-.8+(c%2?1:-1)*.496,.029+Math.floor(c/4)*.362,-1.79+')
swap('u("Red cotton",-10.438,1.552,.268','u("Red cotton",-10.152,2.46,.268')
swap('[-10.039,.588,1.757],[-9.679,.032,2.047]','[-9.745,.588,2.69],[-9.555,.034,2.931]')
swap('[-10.358,1.77,1.014,.824,.014,m]', '[-10.104,2.553,1.014,.824,.014,m]')
swap('[-9.795,.037,2.795],[-11.352,.042,2.986]','[-10.085,.037,3.26],[-11.352,.042,2.986]')
# In a portrait the compositor looks past the spool. Keep the full prop unless
# displaced by an actual object. Preserve view checks in the direct renderer.
swap('function oE(n,e,t,i){let{m:r,r:o,h:s}', 'function oE(n,e,t,i,portrait=false){let{m:r,r:o,h:s}')
swap('if(u>3.9&&s>3.2)return!0;', 'if(portrait||u>3.9&&s>3.2)return!0;')
swap('oE(W,P,N.preview,i?.camera?.position);E(P,N,k,R)', 'oE(W,P,N.preview,i?.camera?.position,W.m===m&&!t&&!!i?.follow);E(P,N,k,R)')
back=src
for a,b in changes[::-1]:back=back.replace(b,a)
assert back.encode()==prior.read_bytes() and len(src.encode())<8388608
run.mkdir(exist_ok=True,parents=True)
fresh.write_bytes(src.encode())
(run/'game.html').write_bytes(src.encode())
report=dict(id='RC28',sha256=h(fresh),bytes=fresh.stat().st_size,source=h(prior),recipe=h(base/'build.py'),story={f:h(base/f) for f in ('tracking.inc','through.inc','through.glsl','watch.inc','watch.css')},changes=changes)
(run/'build.json').write_text(json.dumps(report,indent=2)+'\n','utf8')
print(h(fresh))

