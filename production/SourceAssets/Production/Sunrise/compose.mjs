// Stage additions only in the new candidate. The first downward look is
// driven by the cover clock. No animation changes the village simulation.
export function bind(api,{resolve,text,edit,additions}){
 const path=k=>resolve('../Sunrise',k)
 for(const file of ['build.py','compose.mjs','eyes.inc','lens.inc','glaze.js','opening.css'])additions.push(path(file))
 api.onLoad({filter:/[\\/]Stream[\\/]Director[\\/]opening\.js$/},()=>({loader:'js',contents:text(path('eyes.inc'))}))
 api.onLoad({filter:/[\\/]Stage[\\/]props\.js$/},({path:f})=>({
   loader:'js',
   contents:"import {gild} from '../Sunrise/glaze.js'\n"+edit(text(f),"     mat.metalness=0","     mat.metalness=0\n     if(id==='RT01')gild(mat)")
 }))
}
export function stage(s,edit,text){
 const i=s.indexOf('  const hero=()=>{'),j=s.indexOf('  function start(story)',i)
 if(i<0||j<i)throw Error('expected opening shot')
 s=s.slice(0,i)+text('../Sunrise/lens.inc')+'\n'+s.slice(j)
 s=edit(s,"breathe(mode==='title'?time:timeAtStart,mode==='title'&&motion()?1:mode==='intro'?1-ease(ui.time,0,1.55):0)",
   "breathe(mode==='title'?(motion()?time:0):timeAtStart,mode==='title'?1:mode==='intro'?1-ease(ui.time,.04,1.53):0)")
 // Use an arc with continuous acceleration when leaving the title.
 s=edit(s,'view=mix(mix(origin,track,ease(t,0,3.12)),wide,ease(t,3.76,6.3))',[
    'const u=Math.min(1,Math.max(0,t/3.12))',
    '      const a=u*u*u*(10+u*(-15+6*u))',
    '      const carry=mix(origin,track,a)',
    '      const drift=Math.sin(Math.PI*u)**2',
    '      carry.pitch+=drift*2.85',
    '      carry.zoom+=drift*.165',
    '      if(t<3.12)followDish(carry,origin,track,t)',
    '      view=mix(carry,wide,ease(t,3.76,6.3))'
  ].join('\n'))
 return s
}
