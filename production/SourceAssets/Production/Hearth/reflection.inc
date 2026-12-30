 // Water glints follow the mirror image of the real lantern. The water
 // surface supplies the distortion, and the beam breaks at the deck edges.
 if(roadFire.w>0.){
   vec3 ray=normalize(tablePos-cameraPosition);
   vec3 mirror=vec3(roadFire.x,2.*tablePos.y-roadFire.y,roadFire.z);
   vec3 reachLamp=mirror-tablePos;
   vec3 off=reachLamp-ray*dot(reachLamp,ray);
   float d=length(off+vec3(.35*(layer-.5),.17*(soft-.5),.29*(fine-.5)));
   float lightPath=1.-smoothstep(.06,.82,d);
   outgoingLight+=roadFire.w*vec3(1.,.51,.084)*(.17+.74*shimmer+.83*line)*lightPath*lightPath;
 }
