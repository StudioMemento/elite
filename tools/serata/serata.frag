#version 330 core
uniform sampler2D sala, gesto;
uniform float time;
uniform float size;
out vec4 outPixel;
const float tau=6.28318530718;
const vec3 light=vec3(1.,.823,.568);
const vec3 flame=vec3(1.,.525,.184);
float pulse(float x){return exp(-x*x);}
float s(float a,float b,float t){return smoothstep(a,b,t);}
float sat(float v){return clamp(v,0.,1.);}
float sq(float v){return v*v;}
float rand(vec2 v){return fract(sin(dot(v,vec2(34.254,73.562)))*1531.128);}
float clock1=time*tau/5.;
float beat=2.16;
float dt=time-beat;
float rise=s(.15,beat,time)*(1.-s(beat,4.78,time));
float focus=s(.24,1.60,time)*(1.-s(3.43,4.92,time));
vec3 exposure(vec3 c){
 float x=max(c.r,max(c.g,c.b));
 return c*(x>.84?(.84+.157*(1.-exp((.84-x)/.22)))/x:1.);
}
vec3 environment(vec2 uv,float lod){
 vec3 color=textureLod(sala,uv,lod).rgb;
 return color;
}
float candle(vec2 uv,vec2 pos,float id){
 vec2 p=uv-pos;
 float f=clock1+id;
 float flicker=.8+.23*sin(13.*f)+.10*cos(21.*f+id)+.11*sin(6.*f);
 return flicker*(.74*pulse(length(p)*135.)+.121*pulse(length(p)*12.)+.12*pulse(length(p*vec2(63.,12.))));
}
vec3 room(vec2 uv){
 float fog=.0;
 fog+=candle(uv,vec2(.73,.503),.7);
 fog+=candle(uv,vec2(.415,.481),.14);
 fog+=candle(uv,vec2(.5,.457),1.2);
 fog+=candle(uv,vec2(.96,.65),.98);
 fog+=candle(uv,vec2(.034,.573),.56);
 // Circle of confusion grows as the plane of focus is pulled onto the flutes.
 vec3 c=vec3(0.);
 float radius=.00034+focus*.0154;
 for(int i=0;i<18;i++){
   float k=float(i);
   vec2 offset=vec2(cos(2.4*k),sin(2.4*k))*sqrt(k/18.);
   vec3 col=environment(uv+offset*radius,focus*2.7);
   c+=col*col;
 }
 return sqrt(c/18.)*(1.+.014*sin(clock1*5.)+.007*cos(clock1*8.+uv.x*10.))+flame*fog;
}
// Axisymmetric crystal shell, in the coordinates of the grip. The rim is
// the origin. Its wall blends tangentially into the foot at the pole.
float shell(float y){
 return y<201.?75.6-12.5*sq(max(0.,201.-y)/201.):75.6*sqrt(max(.0,1.-sq((y-201.)/174.)));
}
float micro(vec2 p,float seed){
 // Columns nucleate near the bottom and accelerate upward. Different
 // z slices give slightly displaced reflections through the wine.
 float dx=12.4+seed;
 float col=floor(p.x/dx);
 float phase=rand(vec2(col,seed));
 float h=max(.05,(363.-p.y)*.0028);
 vec2 grid=vec2(p.x/dx,13.*sqrt(h+.04)-time*(1.9+phase*1.35+seed*.07));
 vec2 cell=floor(grid)+vec2(71.*seed,0.);
 float r=rand(cell+.4);
 vec2 p1=(fract(grid)-vec2(.5+.235*cos(col*14.+5.*h+seed*3.)+.23*(r-.5),.2+.55*rand(cell.yx)))*vec2(dx,25.);
 float size=(.26+.89*h)*(.36+.83*r);
 float dist=length(p1);
 return (pulse(dist/size)*.82+pulse((dist-size)*2.)*.41-.23*pulse(length(p1+.88)*1.3))*s(.2,.62,r);
}
// Travel converges to a shared rim point, with distinct start and release
// times. After collision a shorter impulse rocks the wrists and liquid.
vec3 flute(vec2 pt,vec3 under,float side,float t){
 float d=t-beat,cl=t*tau/5.;
 float lift=s(.12+side*.12,1.99+side*.10,t)*(1.-s(2.56+side*.16,4.86-side*.13,t));
 float converge=s(.54+side*.145,beat,t)*(1.-s(beat,3.98+side*.14,t));
 float recoil=d<0.?0.:exp(-4.3*d)*sin(d*14.);
 float slosh=d<0.?0.:exp(-2.54*d)*sin(d*13.4);
 float k=1.-converge;
 float slope=.156+.014*side+k*(.048*sin(2.*cl+side)-.089)+.021*recoil;
 float sn=sin(slope),cs=cos(slope);
 float mag=1.054-.045*side+.044*lift+.014*sin(2.*cl+.4*side);
 float touch=(62.85*cs-.58)*mag;
 float x0=500.+5.*sin(cl+.36)+side*(touch+k*(178.+17.*side+14.*cos(cl*2.+side))+25.*abs(recoil));
 float y0=170.+(1.-lift)*(379.+side*45.)+24.*k*sin(2.*cl-.7*side)+8.*sin(cl*2.0)+1.4*side+5.5*recoil;
 vec2 offset=(pt-vec2(x0,y0))/mag;
 vec2 g=vec2(cs*offset.x-side*sn*offset.y,side*sn*offset.x+cs*offset.y);
 float x=g.x,y=g.y;
 if(y< -13.||y>960.||side*x< -118.)return under;
 if(y<404.&&abs(x)>80.)return under;
 // Register the stem and the cuff at the grip. The fractional
 // change in distance between knuckles, rim and camera sets the focus.
 float anchor=side<0.?442.:1083.;
 float top=side<0.?55.:58.;
 vec2 st=(vec2(anchor,top)+g)/vec2(1536.,1024.);
 float blur=1.-focus;
 float lod=.035+1.59*blur+.48*s(416.,784.,y);
 vec4 plate=textureLod(gesto,st,lod);
 vec3 incident=plate.rgb;
 vec3 rimLight=vec3(1.,.884,.745);
 if(y>364.){
   if(plate.a<.002)return under;
   float ao=1.-s(457.,789.,y)*.38;
   float lambert=(.87+.081*lift+.012*sin(6.*cl+.3*side))*(ao+.03*sin(x*.024+cl*3.));
   vec3 fingers=incident*lambert*vec3(.964,.887,.835);
   float rim=pulse((y-372.)*.03);
   vec3 support=mix(fingers,under,.09*rim);
   if(y>374.)return mix(under,support,plate.a);
 }
 // Intersect a circular section at the local ray height and compute
 // Fresnel reflection and transmission for air, glass and wine.
 float rad=max(.14,shell(y));
 float nx=clamp(x/rad,-.999,.999),nz=sqrt(max(.0,1.-nx*nx));
 float ny=(shell(y-.38)-shell(y+.38))/.76;
 vec3 n=normalize(vec3(nx,ny,nz));
 vec3 eye=vec3(0.,0.,-1.);
 vec3 inGlass=refract(eye,n,1./1.519);
 vec3 inWine=refract(eye,n,1./1.345);
 vec3 outDir=reflect(eye,n);
 float fr=.042+.958*pow(max(0.,1.-n.z),4.8);
 vec2 proj=pt/1000.;
 vec3 bounce=environment(vec2(.514+.46*outDir.x,.45+.37*outDir.y),2.25);
 vec3 behind=environment(proj+inGlass.xy*.045,2.25);
 vec3 air=mix(under,behind,.11+.5*abs(nx));
 air=mix(air,bounce,fr*.73);
 float lip=length(vec2(x/62.8,y/8.35));
 float wall=abs(x)-rad;
 float dist=min(max(wall,-y),(lip-1.)*mix(8.,45.,s(.72,1.,abs(x)/62.8)));
 float coverage=1.-s(-.77,.77,dist);
 if(coverage<=0.)return under;
 // Keep the free surface level in the gravity frame. A damped mode of
 // the vessel is excited differently by the approach and the impact.
 float tangent=side*(.142*slosh+.057*sin(2.*cl+.33*side)*k+.024*sin(cl*4.+side)*lift);
 float wave=tangent*x+.92*slosh*sin(x*.22-17.*d)+.27*sin(x*.21+cl*3.);
 float sy=offset.y-(143.+9.*side)-wave;
 float rx=shell((143.+9.*side)+x*side*sn)-2.35;
 float topRing=length(vec2(x/rx,sy/9.3));
 float water=max(wall+2.35,min((topRing-1.)*9.,-sy));
 float filled=1.-s(-.62,.62,water);
 float bubbles=micro(g,1.)+.71*micro(g+vec2(4.5,4.),2.)+.54*micro(g-vec2(14.,21.),3.);
 float thick=nz*rad/74.;
 vec3 key=vec3(1.,.738,.351);
 vec3 transmittance=exp(-vec3(.092,.293,.928)*thick);
 vec2 back=vec2(.50+.055*side+inWine.x*1.05,.453+inWine.y*.332-.19*sy/256.);
 vec3 env=environment(back,2.4)*.68+environment(back,4.4)*.32;
 vec3 wine=(.06+env*.76+key*.23)*transmittance;
 wine+=key*(.26*sq(nx)+.35*pulse((wall+6.)*.29)+.17*pulse((wall+11.)*.23));
 wine*=1.-.33*pulse((nx-.22*side)*5.5);
 float glow=s(0.,22.,sy)*s(0.,22.,365.-y);
 wine+=rimLight*bubbles*glow*(.60+.49*nz);
 vec3 surface=mix(environment(vec2(.5+.4*nx,.46-sy*.024),2.),key,.32)*transmittance;
 surface+=key*(.24+.17*cos(x*.23+8.*cl))*pulse((topRing-.91)*12.);
 float foam=rand(floor(g*1.52+vec2(0.,5.*t)));
 surface+=rimLight*(.34+.44*foam)*pulse((topRing-.988)*39.);
 surface+=key*(foam-.45)*.34*s(.45,.94,topRing);
 wine=mix(wine,surface,1.-s(.93,1.09,topRing));
 vec3 c=mix(air,wine,filled);
 // Reuse high-frequency defects of the actual crystal as a specular
 // texture. Avoid the photographed meniscus and the original wine line.

 float sparkle=pulse((abs(nx)-.822)*60.)+.32*pulse((abs(nx)-.691)*53.);
 c+=light*(sparkle*(.12+.18*sin(y*.021+cl*2.)+.16*lift)+fr*.27);
 float defects=plate.a*max(.0,incident.r-.58)*(1.-pulse((y-131.)*.043));
 c+=light*defects*(.17+.63*s(.73,.97,abs(nx)));
 c=mix(c,incident*.92,plate.a*max(s(.947,.999,abs(nx))*.6,(1.-s(3.,11.,y))*s(.68,.97,lip)));
 c*=1.-.31*pulse((wall+1.1)*1.35);
 c+=light*(.34*pulse(wall*1.55)+.23*pulse((wall+3.)*1.95))*s(.0,7.,y);
 float ring=(lip-1.)*mix(8.,48.,s(.68,1.,abs(x)/62.8));
 c+=light*pulse(ring*1.6)*(.54+.25*sin(.32*x+.7*cl));
 for(int i=0;i<8;i++){
   float j=float(i);
   vec2 at=vec2(rad*(.71-.203*j+.064*sin(j*4.+cl)),92.+98.*sin(j*3.4+side)+62.*converge);
   float l=length(g-at);
   c+=light*(pulse(l*.5)+.14*pulse(l*.072))*s(.0,24.,y);
 }
 float base=s(323.,371.,y)*plate.a;
 c=mix(c,incident*vec3(.96,.88,.84),base);
 return mix(under,c,mix(coverage,plate.a,s(346.,364.,y)));
}
void main(){
 vec2 uv=vec2(gl_FragCoord.x,size-gl_FragCoord.y)/size;
 vec2 shift=vec2(sin(clock1),.59*cos(clock1))*.007;
 vec2 bg=(uv-.5)*(.965-.043*rise)+.50+shift;
 vec3 c=room(bg);
 vec2 point=uv*1000.;
 vec3 sum=vec3(0.);
 // An 98 degree shutter softens the passing rim. Stationary areas stay
 // crisp. Both independently timed trajectories meet at one point.
 for(int i=0;i<3;i++){
   float u=(float(i)-1.)*.00455;
   vec3 col=flute(point,c,1.,time+u);
   col=flute(point,col,-1.,time+u);
   sum+=col;
 }
 c=sum/3.;
 vec2 hit=point-vec2(500.+5.*sin(clock1+.36),180.+8.*sin(2.*clock1));
 c+=light*.51*pulse(dt*17.)*(pulse(length(hit)*.143)+.197*pulse(length(hit*vec2(.014,.54))));
 outPixel=vec4(exposure(c)+.008*(rand(point+time)-.5),1.);
}
