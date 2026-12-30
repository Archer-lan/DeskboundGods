// Reproduce the original furnishing batch from the archived components.
export function furnishing(read,replace){
const cut='// Partition the one mesh by anatomy.'
const base=replace(read('../Parlor/room.inc'),cut,read('../Stillwater/shelves.inc')+'\n'+cut)
let s=base
function patch(a,b){s=replace(s,a,b)}
// Keep the world space, the cat's original joints, the textile, wall and floor renderers.
patch('const from=clay.parts.length','const from=clay.parts.length,flat=prints.length')
patch('   draw()','   draw()\n   for(let i=flat;i<prints.length;i++){if(a)prints[i].rotateY(a);prints[i].translate(x,y,z)}')
patch('function post(x,z,h,r){',read('../Cabinet/prints.inc')+'\n function post(x,z,h,r){')
patch('const floorTex=new Ur(ink)','hangPictures();\n const floorTex=new Ur(ink)')
patch(cut,read('../Cabinet/craft.inc')+'\n'+cut)
patch('joint(7)', 'joint(7)\n installPendulum()')
patch('const pose={value:new Float32Array(4)}','const pose={value:new Float32Array(4)},swing={value:0},hour={value:0}')
patch('vertexColors:true,uniforms:{day,pose,shimmer}','vertexColors:true,uniforms:{day,pose,shimmer,swing,hour}')
patch('uniform vec4 pose;', 'uniform vec4 pose;uniform float swing,hour;')
patch('if(bone==1.){',read('../Cabinet/swing.inc')+' else if(bone==1.){')
patch('clock=time','clock=time; swing.value=still?0:.274*sin(time*3.64); hour.value=still?0:time')
for(const line of ['plant(-21,-2,-25,1.62)','plant(3.64,-2,-25,1.37,3)','plant(34.9,-2.65,-8.7,1.52,5)','plant(-34.8,-2.64,9,1.82)'])patch(line,'')
patch('[[-3,-25,.21],[20,-25,-.2],[-34,-7,.12],[9,30,.13],[35,6,-.1]]','[[20,-25,-.2]]')
patch('function shelf(x,z,a,width,height){', 'function shelf(x,z,a,width,height){\n'+read('../Cabinet/joinery.inc'))
patch('box(walnut,0,height*.5,-1.76,width,height,.68)','box(back,0,height*.5,-1.76,width,height,.68)')
patch('box(oak,0,y,0,width+.54,.68,5.58,.21)','box(stain,0,y,0,width+.54,.68,5.58,.21)')
patch('box(oak,s*(width/2-.25),height/2,0,.63,height,5)','box(stain,s*(width/2-.25),height/2,0,.63,height,5)')
patch('box(oak,i*w,height*.5,-2.23','box(stain,i*w,height*.5,-2.23')
patch('box(cherry,i*w,height*.25,2.21','if(custom(i,w))continue;box(cherry,i*w,height*.25,2.21')
patch('box(palette[rnd()*8|0],u+w/2,v+h/2,.5,w,h,3.47,.096)','const tone=palette[rnd()*8|0];if(skip(u,w)){u+=w+.054;continue}box(tone,u+w/2,v+h/2,.5,w,h,3.47,.096)')
patch('return exp(-dot(a,a)*.039)', 'return .78*pool(p-vec2(-20.76,-25.28))+.46*pool(p-vec2(35.,6.))+.56*pool(p-vec2(9.4,30.))+.42*pool(p-vec2(-35.,9.))+exp(-dot(a,a)*.039)')
return s
}
