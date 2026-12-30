const prelude="import {glide,seconds} from 'village-glide'\n"
export function pathDirector(s,edit){
 const i=s.indexOf('// Interpolate scale uniformly.')
 if(i<0||!s.slice(i).trimEnd().endsWith('return v\n}'))throw Error('camera tail')
 s=s.slice(0,i).replaceAll('dolly(','glide(')
 s=edit(s,'ease(age+=dt,0,ride?.96:.8)','ease(age+=dt,0,seconds(origin,dest,ride?.96:.8))')
 s=edit(s,'ease(age+=dt,0,.74)','ease(age+=dt,0,seconds(origin,desk.overview(),.74))')
 return prelude+s
}
export function pathView(s,edit){
 s=edit(s,'if(!immediate&&!this.calm&&Math.abs(this.yaw)<=60)','if(!immediate&&!this.calm)')
 s=edit(s,'this.take(cut(q.from,this.overview(),(q.elapsed+=dt)/.6))\n      if(q.elapsed>=.6)this.reset(true)',`const to=this.overview(),t=Math.min(1,(q.elapsed+=dt)/seconds(q.from,to,.6))
      if(t>=1)this.reset(true)
      else this.take(glide(q.from,to,t*t*(3-2*t)))`)
 return prelude+s
}
