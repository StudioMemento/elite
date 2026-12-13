import moderngl,subprocess,sys
from pathlib import Path
src=Path(__file__).parent
gl=moderngl.create_standalone_context(backend="egl")
fp=(src/'serata.frag').read_text()
vert="""#version 330 core
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}"""
prog=gl.program(vertex_shader=vert,fragment_shader=fp)
preview="--proof" in sys.argv
w=640 if preview else 1440
fb=gl.simple_framebuffer((w,w),components=4)
fb.use()
quad=gl.vertex_array(prog,[])
prog['size'].value=w
source=src/'sala.webp'
raw=subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(source),'-pix_fmt','rgba','-f','rawvideo','-'])
t=gl.texture((1254,1254),4,raw)
t.repeat_x=t.repeat_y=False
t.build_mipmaps()
t.filter=(moderngl.LINEAR_MIPMAP_LINEAR,moderngl.LINEAR)
t.use(location=0)
prog['sala'].value=0
raw=subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(src/'gesto.webp'),'-pix_fmt','rgba','-f','rawvideo','-'])
grip=gl.texture((1536,1024),4,raw)
grip.repeat_x=grip.repeat_y=False
grip.build_mipmaps()
grip.filter=(moderngl.LINEAR_MIPMAP_LINEAR,moderngl.LINEAR)
grip.use(location=1)
prog['gesto'].value=1
if preview:
    for frame in [0,20,37,48,54,57,65,87,104,124]:
        prog['time'].value=frame/25
        quad.render(vertices=3)
        subprocess.run(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pixel_format','rgb24',
             '-video_size',f'{w}x{w}','-i','-','-vf','vflip','-frames:v','1','-q:v','1',f'frame-{frame}.jpg'],
             input=fb.read(components=3,alignment=1),check=True)
    sys.exit(0)
media=src.parents[1]/"public"/"media"
dest=media/"serata.mp4"
encoder=['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pixel_format','rgb24',
         '-video_size',f'{w}x{w}','-framerate','30','-i','-','-an','-vf','vflip,scale=1080:1080:flags=lanczos',
         '-pix_fmt','yuv420p','-c:v','libx264','-preset','fast','-crf','16',
         '-movflags','+faststart','-threads','5',str(dest)]
with subprocess.Popen(encoder,stdin=subprocess.PIPE) as pipe:
    for frame in range(150):
        prog['time'].value=frame/30
        quad.render(vertices=3)
        pipe.stdin.write(fb.read(components=3,alignment=1))
if pipe.returncode:
    raise RuntimeError("H.264 encoding failed")
subprocess.run(['ffmpeg','-loglevel','error','-y','-ss','2.16','-i',str(dest),
                '-frames:v','1','-c:v','libwebp','-quality','91',str(media/'serata.webp')],check=True)
