// The etched rim is broken at the same shadows as the lamp. Never draw it across tall objects.
if(picking>0. && tablePos.y<.52 && d>9.3 && d<10.54){
float coverage=texture2D(coverageMask,uvBoard).r*(1.-smoothstep(.25,.52,tablePos.y));
vec2 ray=p-beam.xy;
float arc=atan(ray.y,ray.x)*12.;
float line=1.-smoothstep(.025,.086,abs(d-10.));
float stitch=1.-smoothstep(.06,.108,abs(d-9.71));
float fade=smoothstep(.1,.6,cos(arc*5.));
float gold=line*(.45+.55*fade)+.65*stitch*smoothstep(.94,.998,cos(arc));
outgoingLight+=vec3(1.,.66,.18)*picking*coverage*(gold+.102*(1.-smoothstep(.0,.54,abs(d-10.))));
}