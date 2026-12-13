#version 300 es
precision highp float;
uniform vec2 size;
uniform sampler2D vineyard;
uniform sampler2D label;
uniform vec4 view;
uniform vec4 bottle, spec, action, stream, wine;
uniform int kind;
out vec4 colour;

// Local coordinates are shared with the CPU projection and the drawing fallback.
const float cx=465., foot=713., top=302., floorY=515.;
const vec3 sun=vec3(1.,.952,.806), ink=vec3(.149,.079,.047);
float aa=.8;
// Warm shoulder in display space. Compress all channels together to hold
// colour in reflected light. Coverage is never passed through this curve.
vec3 shoulder(vec3 v){
  float m=max(v.r,max(v.g,v.b));
  return v*(m>.79?(.79+.183*(1.-exp(-5.45*(m-.79))))/m:1.);
}
float sat(float v){return clamp(v,0.,1.);}
float sq(float v){return v*v;}
float gauss(float v){return exp(-v*v);}
float edge(float d){return 1.-smoothstep(-aa,aa,d);}
float line(float d,float w){return edge(abs(d)-w);}
vec3 room(vec2 p){
  vec2 uv=p*view.xy+view.zw;
  float linework=1.-texture(vineyard,uv).g;
  vec3 page=kind==0?vec3(.99,.93,.821):vec3(.998,.941,.831);
  float shade=smoothstep(.04,.54,abs(uv.x-.5))*.16;
  return page-vec3(.48,.78,1.)*(linework*.31+shade);
}
vec3 metal(float u){
  return mix(vec3(.20,.083,.013),vec3(1.,.8,.46),
    .15+.57*gauss((u-.61)*5.)+.67*gauss((u+.58)*8.)+.22*gauss(u*3.));
}
// The wall of the tulip is a surface of revolution. The section under the
// equator is an ellipsoid with a closed pole. No rectangular fill or mirror.
float radius(float y){
  float n=max(0.,(439.-y)/137.);
  return 107.*sqrt(max(.0,1.-sq(max(0.,(y-439.)/76.))))-37.*n*n*(1.63-.63*n);
}
// A signed distance, including at the horizontal tangent of the bowl.
// The rim really is an ellipse. There is no straight seam across its centre.
float bowl(float x,float y){
  if(y>439.){
    vec2 uv=vec2(x/107.,(y-439.)/76.);
    float k=length(uv);
    return (k-1.)*mix(107.,76.,abs(uv.y)/max(k,.001));
  }
  float d=abs(x)-radius(max(y,top));
  float e=(length(vec2(x/70.,(y-top)/8.5))-1.)*mix(9.,42.,smoothstep(.75,1.,abs(x)/70.));
  return min(max(d,top-y),e);
}
vec3 absorbtion(){
  if(kind==0)return vec3(.87,3.98,2.54);
  if(kind==1)return vec3(.064,.231,.735);
  if(kind==2)return vec3(.136,.589,1.428);
  if(kind==3)return vec3(.117,.394,1.223);
  return vec3(.051,.167,.493);
}
vec3 through(float path){
  return exp(-absorbtion()*max(path,0.));
}
vec3 glass(vec2 p,vec3 under){
  float x=p.x-cx,y=p.y,level=wine.x,t=action.x;
  vec3 col=under;
  float f=length(vec2(x/82.,(y-foot)/11.));
  if(f<1.09){
    vec3 plate=mix(room(vec2(cx-x*.65,foot-12.+5.*f)),vec3(.94,.78,.62),.18);
    float s=sin(atan((y-foot)*7.,x)*4.2+1.57);
    plate=mix(plate,ink,.12+.5*gauss((f-.91)*21.));
    plate+=sun*(.57*gauss((f-.80)*32.)+.48*gauss((f-.985)*43.)+.36*gauss((s+.4)*6.));
    col=mix(col,plate,edge((f-1.)*22.));
  }
  if(y>502.&&y<718.){
    float width=4.5+10.*exp(-max(0.,y-510.)*.135)+49.*exp(-max(0.,713.-y)*.198);
    float shape=max(abs(x)-width,max(y-715.+sq(x/38.),510.-y));
    float u=x/width;
    vec3 stem=mix(ink,room(vec2(430.-u*74.,y)),.48+.38*sin(7.*u));
    stem+=sun*(.9*gauss((u+.52)*7.)+.64*gauss((u-.8)*14.)+.5*gauss(u*13.));
    col=mix(col,stem,edge(shape));
  }
  float lip=length(vec2(x/70.,(y-top)/8.5));
  if(lip<1.19)col=mix(col,mix(ink,under,.4),.13*edge((lip-1.)*16.));
  float r=radius(clamp(y,top,floorY));
  float country=bowl(x,y);
  if(country<aa+1.){
    float u=clamp(x/max(.01,r),-.999,.999);
    float depth=sqrt(max(0.,1.-u*u));
    float slope=(radius(min(y+1.,floorY))-radius(max(top,y-1.)))*.5;
    vec3 n=normalize(vec3(u,-slope,depth));
    vec3 ray=refract(vec3(0.,0.,-1.),n,.658);
    float fr=.041+.959*pow(max(.0,1.-n.z),4.4);
    vec2 sampleAt=p+ray.xy*(.42+.4*abs(n.y))*vec2(217.,132.);
    vec3 world=mix(room(sampleAt),room(vec2(cx-1.42*x,588.-.6*(y-418.)+n.y*50.)),.24+.32*smoothstep(324.,491.,y));
    vec3 reflected=room(vec2(490.,342.)-n.xy*vec2(800.,605.));
    float bend=sq(1.-depth);
    vec3 crystal=mix(under,world,.31+.66*bend);
    crystal=mix(crystal,reflected,fr*.8);
    crystal=mix(crystal,ink,.044+.36*pow(abs(u),3.7)+.33*gauss((abs(u)-.954)*48.));
    crystal*=1.-.093*gauss((u+.26)*6.)-.106*gauss((u-.56)*13.)-.042*gauss((y-top)*.09);
    crystal+=vec3(.055,.042,.029)*gauss((u+.07)*4.);
    float k=(y-top)/213.;
    float stripe=u+.69+.12*sin(2.7*k);
    float band=gauss(stripe*21.)*.45+gauss((stripe+.075)*63.)*.68+gauss((stripe-.085)*11.)*.125;
    float left=band*(.8+.2*sin(y*.15))*smoothstep(301.,329.,y);
    float right=gauss((u-.846+.031*sin(4.5*k))*38.)*.69+gauss((u-.665)*9.)*.13;
    float pillar=gauss((abs(u)-.94)*68.)*.24+gauss((u+.36)*14.)*.053;
    float base=gauss((y-502.+.0022*x*x)*.28);
    float reflecting=(left+right+pillar)*(.43+.56*gauss((y-410.)*.009))+base*.26;
    float inside=country+3.7;
    if(wine.y>0.&&inside<2.){
      // A propagating surface wave, small asymmetrical tilt and a curved
      // meniscus. Its line of contact stays within the wall of the glass.
      float wake=action.w, dx=x-(wine.z-cx);
      float surface=level+wake*(1.86*sin(t*9.1+x*.017)+.78*cos(t*13.48-x*.085)+
                   2.2*sin(17.2*t-abs(dx)*.24)*exp(-abs(dx)*.034));
      float a=max(2.,radius(level)-3.4);
      float sy=y-surface;
      float ell=length(vec2(x,max(.01,a)*sy/max(1.,a*.119)))-a;
      float water=max(inside,min(ell*.25,-sy));
      float path=depth*radius(y)/106.;
      vec3 hue=through(path*2.35);
      vec3 window=room(vec2(cx-x*(1.3+1.7*n.z),610.-(y-level)*2.));
      // The thicker central column absorbs more light. Near the wall,
      // grazing rays bend back through the wine instead of turning white.
      vec3 juice=(.10+window*.69)*mix(through(.68),hue,.88);
      vec3 edgeColour=through(kind==0?.79:1.04)*vec3(1.,.88,.75);
      juice+=edgeColour*(.20*gauss((u+.81)*7.)+.26*gauss((u-.78)*5.)+
                  .285*gauss((y-500.+.0044*x*x)*.13)*(.68+.32*u));
      juice*=1.-.32*gauss((inside+4.)*.18)-.19*gauss((u+.55)*9.);
      juice+=vec3(.047,.012,.014)+through(1.82)*.077*gauss((u-.31)*7.);
      juice*=.89+.10*gauss((u-.57)*4.);
      float rr=length(vec2(dx,sy*6.9));
      vec3 pool=mix(through(2.14),through(.64),.4+.22*u+.19*cos(sy*.31+x*.017));
      pool*=.67+.17*gauss((sy+2.7)*.4);
      pool+=sun*(.16+.14*gauss((u+.6)*7.))*(.5+.5*cos(sy*1.14+.005*x))*smoothstep(.0,.54,abs(u));
      pool+=sun*(.16+.30*gauss((x+60.)*.05))*gauss((ell+1.5)/7.);
      pool+=sun*wake*(.07+.13*cos(.55*rr-22.*t))*exp(-.027*rr);
      pool*=1.-wake*.63*exp(-rr*.167);
      juice=mix(juice,pool,edge(ell*.25));
      juice+=sun*.136*gauss((inside+1.35)*.79);
      if(kind==4){
        vec2 uv=vec2(x*.12,y*.094+t*2.1);
        vec2 id=floor(uv);
        float salt=fract(sin(dot(id,vec2(37.1,14.2)))*1437.114);
        float bubbles=length(fract(uv)-vec2(.5+sin(id.y*.5+salt)*.26,.5));
        juice+=sun*.54*gauss(bubbles*(13.+9.*salt))*step(.69,salt);
      }
      crystal=mix(crystal,juice,edge(water));
      reflecting*=1.-.64*edge(water);
    }
    crystal+=sun*reflecting*(.76-.49*base);
    crystal*=1.-.26*gauss((country+3.9)*.74);
    float wall=smoothstep(top+1.,top+15.,y);
    crystal=mix(crystal,ink,.48*line(country+1.1,.64)*wall);
    crystal+=sun*wall*(.49*line(country+2.7,.58)+.18*line(country+5.4,.51));
    col=mix(col,crystal,edge(country));
  }
  if(lip<1.26){
    float ring=(lip-1.)*mix(9.,42.,smoothstep(.75,1.,abs(x)/70.));
    col=mix(col,ink,.72*line(ring,.94));
    col+=sun*line(ring+.54,.47)*(.52+.3*sin(x*.172));
    col+=sun*.5*line(ring-1.,.28);
  }
  return shoulder(col);
}
vec4 jet(vec2 p){
  float t=action.x,h=wine.x-stream.y;
  if(stream.z<=stream.w||h<=.0||p.y<stream.y-5.||p.y>wine.x+6.)return vec4(0.);
  // Inverse of the vertical ballistic displacement, with a non-zero launch
  // velocity and gravitational acceleration. The final tail detaches in time.
  float u=sat((sqrt(max(.0,.0484+3.12*(p.y-stream.y)/h))-.22)/1.56);
  float x=mix(stream.x,wine.z,u)+.69*u*sin(27.*t-20.*u);
  float r=(5.65-2.37*u)*wine.w*(1.+.037*sin(42.*t-32.*u));
  float first=stream.y+h*(.22*stream.w+.78*sq(stream.w));
  float last=stream.y+h*(.22*stream.z+.78*sq(stream.z));
  float d=length(vec2((p.x-x)/(1.+.43*exp(-7.*u)),max(0.,max(first-p.y,p.y-last))))-r;
  float a=clamp((p.x-x)/max(.4,r),-1.,1.);
  vec3 c=through(1.46-.61*a+.32*sin(u*13.-t*9.));
  c+=sun*(.68*gauss((a+.59)*4.5)*.51+.16*gauss((a-.82)*4.)+.27*pow(abs(a),7.));
  float incoming=1.-smoothstep(top-6.,top+14.,p.y);
  c=mix(c,c*.78+sun*.16,1.-incoming);
  return vec4(shoulder(c*.88),edge(d)*(.73+.27*incoming)*smoothstep(0.,.04,wine.w));
}
vec4 bottleAt(vec2 p){
  vec2 rel=p-bottle.xy;
  vec2 q=vec2(dot(rel,bottle.zw),dot(rel,vec2(-bottle.w,bottle.z)));
  float r=spec.y;
  float u=q.x/r;
  if(q.y< -11.||q.y>568.||abs(q.x)>94.)return vec4(0.);
  float z=q.y-14.;
  float ax=q.x/(spec.z-.001);
  float twist=action.z;
  // Across a cylinder, a small roll of the label displaces the centre
  // farther than the sides. The opening and the heel remain registered.
  float x=q.x+sin(twist)*spec.z*max(0.,1.-ax*ax)*smoothstep(130.,210.,q.y);
  vec2 uv=vec2((270.+x/spec.w)/540.,(spec.x+z/spec.w)/1400.);
  vec4 body=texture(label,uv);
  body.a*=smoothstep(.026,.97,body.a);
  if(uv.y>=1.||z< -2.)body=vec4(0.);
  float sheen=ax+.46-.18*sin(action.y*2.+.2)-twist;
  float dark=(1.-smoothstep(.14,.55,body.r));
  body.rgb=body.rgb*vec3(1.,.977,.936)*(.96+.06*cos(action.y*3.+ax*1.3))+
    vec3(.34,.17,.061)*dark*(.11+.53*gauss((abs(ax)-.93)*18.))+
    sun*dark*(.11*gauss(sheen*14.)+.07*gauss((sheen+.09)*38.)+.08*gauss((ax-.84)*20.));
  body.rgb*=1.-.31*smoothstep(.937,.98,uv.y);
  if(q.y<16.){
    float curve=5.9;
    float m=length(vec2(q.x,q.y*r/curve));
    float dist=max(abs(q.x)-(r+2.*(1.-smoothstep(6.,13.,q.y))),max(-q.y,q.y-15.5));
    vec3 collar=mix(ink*.32,metal(u),.42+.18*cos(q.y*.39));
    collar+=sun*.66*gauss((q.y-6.7+.49*u*u)*1.23);
    collar*=1.-.36*gauss((q.y-12.5)*.81);
    body=mix(body,vec4(collar,1.),edge(dist));
    float ring=(m-r)*.32;
    vec3 lip=mix(ink*.19,metal(u),.36+.2*cos(ring*2.1));
    lip=mix(lip,through(2.65)*.55,smoothstep(.04,.67,action.y)*edge(ring+2.45));
    lip+=sun*(.70*line(ring+1.,.42)+.53*line(ring+.02,.25));
    body=mix(body,vec4(lip,1.),edge(ring-.4));
  }
  body.rgb=shoulder(body.rgb);
  return body;
}
void main(){
  vec2 p=vec2(gl_FragCoord.x/size.x,1.-gl_FragCoord.y/size.y)*vec2(1200.,800.);
  aa=clamp(947./size.x,.54,1.61);
  vec3 col=vec3(.20,.098,.047); float alpha=0.;
  float shadow=gauss((p.x-cx-28.)/122.)*gauss((p.y-foot-5.)/12.)*(1.-smoothstep(127.,188.,abs(p.x-cx)));
  float base=gauss((p.x-728.-action.y*47.)/(spec.z*1.14))*gauss((p.y-foot+1.)/(9.+action.y*24.));
  alpha=.35*shadow+.78*base*(1.-smoothstep(.0,.26,action.y));
  alpha+=.59*gauss((p.x-728.)/(spec.z*.9))*gauss((p.y-foot+3.)/5.)*(1.-smoothstep(0.,.071,action.y));
  if(abs(p.x-cx)<116.&&p.y>foot-1.){
    float ray=gauss((p.y-foot-14.+.00034*sq(p.x-cx))*.32)*gauss((p.x-cx+6.)*.017);
    col=mix(col,through(.34)*sun,.86*ray);
    alpha+=ray*wine.y*.34;
  }
  alpha=sat(alpha);
  if(abs(p.x-cx)<110.&&p.y>top-14.&&p.y<foot+15.){
    vec3 bg=room(p);
    vec3 surface=glass(p,mix(bg,col,alpha));
    float bound=bowl(p.x-cx,p.y);
    float rim=(length(vec2((p.x-cx)/70.,(p.y-top)/8.5))-1.)*mix(9.,42.,smoothstep(.75,1.,abs(p.x-cx)/70.));
    float stand=max(abs(p.x-cx)-6.-14.*gauss((p.y-floorY)/13.)-55.*gauss((p.y-foot)/6.),max(p.y-foot,floorY-p.y-6.));
    float plate=(length(vec2((p.x-cx)/82.,(p.y-foot)/11.))-1.)*11.;
    float coverage=edge(min(min(bound,rim-.91),min(stand,plate))-.4*aa);
    if(coverage>0.){
      float a=coverage+alpha*(1.-coverage);
      col=mix(col*alpha,surface,coverage)/a; alpha=a;
    }
  }
  vec4 neck=bottleAt(p);
  // Composite in premultiplied space all the way to the browser. At zero
  // coverage the three light channels have to vanish as well.
  col=col*alpha*(1.-neck.a)+neck.rgb*neck.a;
  alpha=alpha*(1.-neck.a)+neck.a;
  if(stream.z>stream.w&&abs(p.x-cx)<105.){
    vec4 liquid=jet(p);
    if(liquid.a>0.){
      col=mix(col,liquid.rgb,liquid.a);
      alpha+=liquid.a*(1.-alpha);
    }
  }
  colour=alpha<.5/255.?vec4(0.):vec4(clamp(col,vec3(0.),vec3(alpha)),alpha);
}
