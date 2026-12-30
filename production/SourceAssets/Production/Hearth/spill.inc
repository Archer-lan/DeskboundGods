  if(roadFire.w>0.){
    vec3 toWick=roadFire.xyz-streamP;
    float rr=dot(toWick,toWick);
    float lift=clamp(dot(streamN,toWick)*inversesqrt(.009+rr),0.,1.);
    float fade=1.-smoothstep(.08,2.06,rr);
    vec3 amberLight=vec3(1.,.485,.098)*(.076+.79*diffuseColor.rgb);
    outgoingLight+=amberLight*roadFire.w*lift*fade*fade;
  }
