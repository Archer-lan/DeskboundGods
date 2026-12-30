// The post train and its two customers. Everything here is scenery, in
// render coordinates. Use the desk's visibility / shadow ownership rules.
import {Clay,cos,sin,tau,clamp} from '../Stream/Garden/clay.js'
import {here,polygon,ribbon,line,star,disk,ring,leaf,lathe,block,stem,bloom} from './desk.js'
const red=0xbc3535,bright=0xed5741,ink=0x29384a,gold=0xe19c3d,light=0xffd67a,
 cream=0xffe2b3,sea=0x2a746c,brown=0x763c2d,wheat=0xd79751,sage=0x70954f
function letter(g,x,y,z,a,w,c){
 here(g,x,y,z,a,()=>{
   const h=w*.305,l=w*.5
   block(g,0,0,0,w,.046,h*2,c,.028)
   polygon(g,wheat,[[-l,.047,-h],[0,.069,.12*w],[l,.047,-h]])
   polygon(g,cream,[[-l,.052,-h],[0,.081,.087*w],[l,.052,-h]])
   disk(g,0,.084,.065*w,.083*w,red,9)
 })
}
function parcel(g,x,z,a,w,colour){
 here(g,x,0,z,a,()=>{
   const h=w*.58,d=w*.77
   block(g,0,0,0,w,h,d,colour,.055)
   block(g,0,.82*h,0,w+.026,.18*h,d+.026,colour,.026)
   block(g,0,0,0,w+.039,h+.018,.081,cream,.012)
   block(g,0,0,0,.11,h+.022,d+.048,cream,.014)
   for(const s of [-1,1])line(g,light,[[0,h+.03,0],[s*.123,h+.142,.054],[s*.181,h+.084,.044],[0,h+.042,0]],.027,7)
   g.bud(red,0,h+.064,0,.065,.055,.058)
 })
}
function postbox(g){
 lathe(g,0,0,0,[[0,.516,brown],[.096,.553,brown],[.173,.528,sea],[.194,.44,sea],[.28,.411,ink],[.31,.401,red],[1.382,.406,red],[1.407,.47,bright],[1.476,.488,gold],[1.513,.534,red],[1.582,.508,bright],[1.771,.315,red],[1.822,.161,bright]],18)
 g.puff(gold,0,1.869,0,.124,.125,.124)
 for(const k of [1,-1])here(g,0,0,0,k>0?0:Math.PI,()=>{
    block(g,0,1.032,.374,.597,.221,.12,brown,.065)
    block(g,0,1.07,.421,.482,.119,.042,ink,.02)
    block(g,0,1.227,.392,.631,.073,.261,gold,.024)
    if(k>0)block(g,0,1.093,.507,.406,.031,.272,cream,.006)
    block(g,0,.491,.387,.484,.358,.078,0x842e31)
    star(g,0,.683,.44,.168,light,true,5)
 })
 for(let j=0;j<8;j++){
   const a=tau*j/8
   leaf(g,.313*cos(a),.061,.313*sin(a),.434*cos(a),.119,.406*sin(a),.126,j%2?sage:sea,.054)
 }
 bloom(g,-.381,.195,.375,.151,cream)
 bloom(g,-.55,.193,.113,.13,gold)
}
function mouse(g,coat,trim){
 const peach=0xf28677,tip=0x4a3030
 // Little felt ears, a stitched tail and a bow. Nose points along +z.
 line(g,0xc87e67,[[0,.22,-.214],[.178,.078,-.506],[.445,.061,-.591],[.59,.046,-.461],[.481,.041,-.311]],.035,11)
 g.puff(coat,0,.292,-.068,.324,.304,.423,0,0,11,.018)
 g.puff(trim,0,.461,.129,.315,.087,.29,0,0,10,.014)
 g.puff(coat,0,.605,.209,.327,.301,.348,0,0,12,.022)
 g.puff(cream,0,.505,.419,.22,.138,.245)
 g.puff(tip,0,.566,.643,.072,.062,.064)
 for(const k of [1,-1]){
    g.puff(cream,k*.201,.079,.16,.1,.084,.162)
    g.puff(coat,k*.261,.828,.102,.183,.197,.087,-k*.44,0,9,.02)
    g.puff(peach,k*.281,.835,.151,.132,.144,.049,-k*.44,0,10,.025)
    g.puff(ink,k*.186,.667,.497,.044,.059,.046)
    g.bud(cream,k*.183,.685,.534,.015,.019,.015)
    g.puff(trim,-.304,.45,.014+k*.079,.06,.092,.097)
    g.rod(cream,[k*.207,.311,.163],[k*.108,.337,.431],.07,.083,6)
 }
 g.puff(gold,-.334,.446,.013,.054,.049,.058)
}
function nest(g){
 lathe(g,0,0,0,[[0,.508,brown],[.136,.642,0xb8733c],[.271,.713,0xa76334],[.299,.569,0xdb9a54],[.102,.411,brown]],17,.85)
 for(let i=0;i<21;i++){
   const a=i*tau/21
   const strand=q=>[.669*cos(q),.245+.061*sin(q*5),.562*sin(q)]
   stem(g,[wheat,0xb87a3e,0x915034][i%3],strand(a),strand(a+.655),.054,.042,5)
 }
 for(let i=0;i<3;i++){
   const a=i*tau/3
   g.puff([0x8fc7bd,0xc9dcca,0x7bbeb5][i],.224*cos(a),.334,.206*sin(a),.193,.258,.196,0,.034,10,.015)
 }
 for(const k of [1,-1])leaf(g,.419,.155,.061,.359,.226,k*.268,.168,sage)
}
function steps(g,points,c){
 for(let i=0;i<points.length;i++){
   const [x,z]=points[i],a=points[i+1]||points[i-1],dir=i===points.length-1?-1:1
   here(g,x,.024,z,Math.atan2((a[0]-x)*dir,(a[1]-z)*dir),()=>{
     disk(g,0,.006,0,.072,c,7)
     disk(g,-.062,.007,.092,.032,c,5);disk(g,.054,.007,.103,.033,c,5)
   })
 }
}
export function post({g,group,add,shadows}){
 const prop=(name,x,z,a,r,h,fn)=>{
   const m=group(name,x,z,a,r,h,fn)
   shadows.push([x,z,1.66*r,1.49*r,.012,m]);return m
 }
 const pillar=prop('Last post',-7.167,9.751,.41,.634,2,postbox)
 prop('Two parcels',-6.07,10.139,-.032,.729,.862,p=>{
   parcel(p,-.119,-.037,.227,.738,sea);parcel(p,.442,.036,-.181,.433,wheat)
 })
 const flag=new Clay(1047)
 stem(flag,0x75432d,[0,0,0],[0,.895,0],.036,.027)
 block(flag,.214,.524,0,.463,.349,.058,sea)
 star(flag,.228,.71,.037,.131,light,true,5)
 star(flag,.228,.71,-.037,.131,light,true,5)
 flag.bud(light,0,.922,0,.071,.076,.07)
 flag.puff(gold,0,0,0,.102,.093,.089)
 const mail=add('Postal pennant',flag,-6.739,1.146,9.617,0)
 const nestBox=group('Robin eggs',-5.975,-10.651,.26,.717,3.12,p=>here(p,0,2.462,0,0,()=>nest(p)))
 const painter=prop('Paint paws',-14.604,-1.633,1.235,.566,1.044,p=>{
    mouse(p,0x976849,0x27998d)
    p.puff(0x368e86,0,.306,.483,.136,.086,.13)
 })
 const reader=prop('Crumb catcher',17.234,2.081,-1.083,.577,1.048,p=>{
    mouse(p,0xcd9560,red)
    p.puff(0xe5a557,0,.322,.471,.127,.133,.126)
    p.bud(red,.058,.464,.508,.092,.087,.083)
 })
 steps(g,[[-14.89,-.693],[-14.511,-.315],[-14.691,.086],[-14.337,.321],[-13.933,.447],[-13.639,.818]],0x327b76)
 steps(g,[[18.106,4.025],[18.256,3.673],[18.021,3.44],[18.082,3.102],[17.759,2.849],[17.703,2.519]],0xb94036)
 for(const [x,z,a,w] of [[-.987,9.754,.23,1.187],[-.149,9.785,-.128,.872],[.158,9.534,-.489,.803]]){
   letter(g,x,x<-.5?.011:x<0?.081:.147,z,a,w,0xf1bf72)
 }
 // Ink at the very tip of the feather trails into a constellation on the wood.
 const points=[[1.383,9.769],[1.017,9.404],[1.489,8.838],[2.383,8.64],[2.908,8.26],[3.634,8.417],[4.176,8.096]]
 for(let i=0;i<points.length;i++){
    const [x,z]=points[i],r=i%3===0?.119:.06
    if(i)ribbon(g,0x855533,.028,.016,[points[i-1],points[i]],2)
    disk(g,x,.03,z,r,ink,9)
    star(g,x,.039,z,r*.89,light)
 }
 for(let i=0;i<2;i++)here(g,5.841+i*.566,.023+i*.056,9.723+i*.158,.289-.581*i,()=>{
   block(g,0,0,0,.781,.037,.938,cream)
   block(g,0,.038,0,.646,.012,.791,i?sea:red)
   ring(g,0,.054,0,.263,.016,cream,12)
   star(g,0,.059,0,.19,gold,false,5)
   for(let k=0;k<6;k++)for(const s of [-1,1])disk(g,s*.377,.041,k*.154-.387,.025,0x975738,5)
 })
 for(const [x,z] of [[13.108,-4.972],[-8.728,-10.988],[-13.855,-8.952],[17.319,-4.277],[8.206,9.33]]){
    for(let k=0;k<2;k++){
      const u=x+k*.334,v=z+k*.145
      g.puff(k?wheat:0xb97439,u,.161,v,.16,.144,.205,k*.418)
      g.puff(brown,u,.187,v-.102,.177,.155,.122)
      stem(g,brown,[u,.239,v-.15],[u+.061,.286,v-.321],.038,.027,5)
    }
    leaf(g,x,.138,z-.224,-.515,.017,-.414,.159,sage)
 }
 return (engine,t,stack)=>{
    nestBox.visible=stack.visible&&nestBox.visible
    mail.visible=pillar.visible
    const near=clamp(1-Math.abs(engine+7.167)/3.8)
    mail.rotation.z=-1.08+near*near*(3-2*near)*1.171
    painter.rotation.y=1.235+.127*sin(t*1.345)
    reader.rotation.y=-1.083+.142*sin(t*1.846)
 }
}
