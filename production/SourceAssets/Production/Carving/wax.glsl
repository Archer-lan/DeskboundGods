// A honey-coloured rim picks out the silhouettes over the warm table.
// Keep the Tripo mesh, contact data, depth testing, and transparent wrist.
float waxFade = smoothstep(.02,.535,wristFade);
float waxFacing = max(0., dot(normalize(vViewPosition),normal));
float rim = pow(1.-waxFacing,2.6);
float distal = smoothstep(.90,1.6,wristFade);
outgoingLight *= mix(vec3(.98,.82,.72),vec3(1.06,1.,.96),waxFacing);
outgoingLight += vec3(1.,.58,.15) * rim * (.40+.53*distal);
diffuseColor.a *= waxFade;
if(diffuseColor.a<.015) discard;
