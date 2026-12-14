import fragment from "./crystal.frag?raw";
import {HEIGHT, WIDTH, parameters, type Pour} from "./service";

const vertex=`#version 300 es
void main(){
  vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
  gl_Position=vec4(p,0.,1.);
}`;

export function crystal(surface:HTMLCanvasElement) {
  const gl=surface.getContext("webgl2",{alpha:true,antialias:false,premultipliedAlpha:true,
    powerPreference:"low-power",preserveDrawingBuffer:true,depth:false,failIfMajorPerformanceCaveat:true});
  if(!gl)return null;
  const program=gl.createProgram()!;
  for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const){
    const shader=gl.createShader(type)!;
    gl.shaderSource(shader,src);gl.compileShader(shader);
    gl.attachShader(program,shader);gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
    gl.deleteProgram(program);return null;
  }
  gl.useProgram(program);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  const loc=(s:string)=>gl.getUniformLocation(program,s);
  const controls=["bottle","spec","action","stream","wine"] as const;
  const points=controls.map(loc);
  const size=loc("size"),view=loc("view"),kind=loc("kind");
  const slots=["vineyard","label"].map((name,i)=>{
    const tex=gl.createTexture();
    gl.activeTexture(gl.TEXTURE0+i);
    gl.bindTexture(gl.TEXTURE_2D,tex);
    for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
    for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR);
    gl.uniform1i(loc(name),i);
    return {tex,src:""};
  });
  const bind=(img:HTMLImageElement,i:number)=>{
    const slot=slots[i];
    if(!img.naturalWidth||!img.complete||img.currentSrc===slot.src)return;
    gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,slot.tex);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
    slot.src=img.currentSrc;
  };
  return {
    // Reading layout after changing --lift forced a style flush on every
    // animation frame. Geometry only changes at resize and texture setup.
    calibrate(art:HTMLImageElement){
      if(gl.isContextLost()||!art.offsetWidth||!art.offsetHeight)return;
      const rw=surface.offsetWidth/art.offsetWidth,rh=surface.offsetHeight/art.offsetHeight;
      gl.viewport(0,0,surface.width,surface.height);
      gl.uniform2f(size,surface.width,surface.height);
      gl.uniform4f(view,rw/WIDTH,rh/HEIGHT,(1-rw)/2,(surface.offsetTop-art.offsetTop)/art.offsetHeight);
    },
    draw(f:Pour,art:HTMLImageElement,bottle:HTMLImageElement){
      if(gl.isContextLost())return;
      bind(art,0);bind(bottle,1);
      const v=parameters(f);
      gl.uniform1i(kind,v.kind);
      controls.forEach((name,i)=>gl.uniform4fv(points[i],v[name]));
      gl.drawArrays(gl.TRIANGLES,0,3);
    },
    dispose(){for(const s of slots)gl.deleteTexture(s.tex);gl.deleteProgram(program)}
  };
}
