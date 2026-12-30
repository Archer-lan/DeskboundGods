// The closest 58 cm stay solid, including the tracked person's tools.
// Fade the foreground into the view behind it at the depth of the work.
if(windowAt.w>0. && z<windowAt.z-.58){
  vec2 offset=(at-windowAt.xy)*windowSize;
  float mask=1.-smoothstep(.258,.489,length(offset*vec2(1.06,1.)));
  float revealAmount=windowAt.w*mask*smoothstep(.58,.90,windowAt.z-z);
  if(revealAmount>0.){
    vec3 through=texture2D(reveal,offset+.5).rgb;
    color=mix(color,through,.97*revealAmount);
  }
}
