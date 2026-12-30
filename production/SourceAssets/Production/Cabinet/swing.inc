if(bone==30.){
 vec2 p=world.xy-vec2(-20.76,1.18);
 float c=cos(swing),s=sin(swing);
 world.xy+=mat2(c,s,-s,c)*p-p;
}else if(bone==31.){
   vec3 p=world-vec3(-20.76,3.14,-25.63);
   float u=cos(.51),v=sin(.51);
   mat2 rot=mat2(u,v,-v,u);
   p.yz=rot*p.yz;
   float t=-hour*.104719755;
   p.xy=mat2(cos(t),sin(t),-sin(t),cos(t))*p.xy;
   p.yz=mat2(u,-v,v,u)*p.yz;
   world=p+vec3(-20.76,3.14,-25.63);
 }else if(bone>=32.){
   float drop=fract(hour*1.71+(bone-32.)*.25);
   world.y-=.674*drop*drop;
 }