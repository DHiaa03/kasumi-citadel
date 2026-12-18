"""Build the linked kit and level. Run in a separate blank Blender background process."""
import bpy, math, json, random, pathlib
from mathutils import Vector
from math import pi, cos, sin
assert bpy.app.background
out=pathlib.Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.unit_settings.system='METRIC'
sc.world=bpy.data.worlds.new('Dusk')
sc.world.color=(.34,.16,.09)
def group(name):
 c=bpy.data.collections.new('COL_'+name);sc.collection.children.link(c);return c
env=group('Citadel');sky=group('Horizon');rig=group('Cameras')
def obj(name,data,loc,col):
 o=bpy.data.objects.new(name,data);col.objects.link(o);o.location=loc;return o
cam=obj('CAM_South',bpy.data.cameras.new('South'),(-15,-55,6.6),rig)
target=obj('EMPTY_CamTarget',None,(1,0,11),rig)
cam.rotation_euler=(target.location-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.lens=23;cam.data.clip_end=500;sc.camera=cam
sun=obj('LGT_Sunset',bpy.data.lights.new('Sun','SUN'),(10,0,40),rig);sun.rotation_euler=(1,.4,.5);sun.data.energy=4
pal=['53261b','24151a','a33217','d99348','efab57','ffd786','301f24','7b4229','ffc775','efb765','ffd993','381b1b','88382d','653e2b','c1713a','ad834e','682331','393540','252a30','f16121']
mats=[]
for i,s in enumerate(pal):
 m=bpy.data.materials.new('MAT_%02d_'%i+s);m.diffuse_color=[(int(s[j:j+2],16)/255)**2.2 for j in (0,2,4)]+[1];mats.append(m)
 if i in (4,5,8,9,10,19):
  m.use_nodes=True;bs=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
  bs.inputs['Emission Color'].default_value=m.diffuse_color;bs.inputs['Emission Strength'].default_value=1.35
V=[];F=[];M=[];L=[];angle=0
def add(v,f,m):
 n=len(V)
 for x,y,z in v:
  X=x*cos(angle)+z*sin(angle);Z=z*cos(angle)-x*sin(angle)
  V.append((X,-Z,y))
 for a in f:F.append([n+j for j in a]);M.append(m)
faces=[[0,3,2,1],[4,5,6,7],[0,1,5,4],[2,3,7,6],[0,4,7,3],[1,2,6,5]]
def box(m,x,y,z,w,h,d,tilt=0):
 pts=[]
 for k in [-1,1]:
  for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]:
   a=w*i/2;b=h*j/2;pts.append((x+a*cos(tilt)-b*sin(tilt),y+b*cos(tilt)+a*sin(tilt),z+d*k/2))
 add(pts,faces,m)
def lathe(m,x,y,z,profile,n=10):
 v=[(x+r*cos(2*pi*j/n),y+h,z+r*sin(2*pi*j/n)) for h,r in profile for j in range(n)]
 f=[[i*n+j,(i+1)*n+j,(i+1)*n+(j+1)%n,i*n+(j+1)%n] for i in range(len(profile)-1) for j in range(n)]
 f.extend([list(range(n)),list(reversed(range(len(v)-n,len(v))))]);add(v,f,m)
def lantern(x,y,z,size=.32):
 L.append([x*cos(angle)+z*sin(angle),y,z*cos(angle)-x*sin(angle),size])
 lathe(5,x,y,z,[(h*size,r*size) for h,r in [(-1.42,.62),(-1,.98),(.95,.98),(1.42,.62)]])
 for j in [-1,1]:
  box(1,x,y+1.44*j*size,z,1.65*size,.23*size,1.65*size)
  box(3,x,y+1.58*j*size,z,1.4*size,.065*size,1.4*size)
 box(2,x,y-1.93*size,z,.05,.65*size,.05)
def rail(a,b,z,y=.0,n=3,lamp=False):
 for h,w,m in [(.23,.1,1),(.74,.075,0),(.99,.13,2)]:box(m,(a+b)/2,h+y,z,b-a,w,.15)
 for j in range(n+1):
  x=a+(b-a)*j/n;box(1,x,.58+y,z,.16,1.16,.16);box(3,x,1.14+y,z,.2,.08,.2)
  if lamp and j in (0,n):
   box(0,x,y+1.42,z,.09,.5,.09);lantern(x,y+1.86,z,.22)
meshes={};kit={}
def finish(name):
 global angle
 angle=0
 me=bpy.data.meshes.new(name);me.from_pydata(V,[],F)
 for m in mats:me.materials.append(m)
 me.polygons.foreach_set('material_index',M);me.update()
 assert not me.validate(verbose=True),name
 meshes[name]=me
 me.calc_loop_triangles()
 indices=[];colors=[-1]*len(V)
 for t in me.loop_triangles:
  for i in t.vertices:
   colors[i]=t.material_index;indices.append(i)
 kit[name]=dict(v=[round(v,4) for p in me.vertices for v in (p.co.x,p.co.z,-p.co.y)],m=colors,f=indices,l=[list(map(lambda x:round(x,3),l)) for l in L])
 V.clear();F.clear();M.clear();L.clear()
# main gallery, each face has a clear central opening
box(1,0,-.42,0,16,.74,16);box(0,0,-2,0,9,3.12,9);box(7,0,-.04,0,16,.08,16);box(15,0,.012,0,10,.025,10)
box(6,0,4.54,0,11,.22,11)
for side in range(4):
 angle=side*pi/2
 rail(-7.86,-2.05,7.84);rail(2.05,7.86,7.84)
 box(0,0,-.34,7.96,16,.42,.25);box(3,0,-.27,8.1,16,.045,.02)
 for sign in (-1,1):
  box(9,sign*3.25,2,5,3.5,3.45,.12)
  box(0,sign*3.25,.32,5,3.5,.64,.24)
  for i in [1.5,3.25,5]:
   box(1,sign*i,2.23,5,.21,4.52,.32);box(3,sign*i,.42,5,.235,.15,.35)
  for i in [1.1,3.21]:box(0,sign*3.25,i,5,3.36,.085,.18)
  x=sign*4.27
  box(1,x,3.97,5.92,.038,.88,.038);lantern(x,3.15,5.92,.355)
  for z in (6,6.45,6.85):box(0,sign*4.95,4.28,z,.38,.28,.57)
  box(0,sign*4.95,3.94,5.98,.23,.24,1.9)
  box(1,sign*5.8,-1.5,5.5,.5,2,.5)
  box(0,sign*5.65,-1.98,5.37,5.36,.29,.33,sign*.61)
  box(1,sign*6.76,2.07,6.76,.29,4.42,.29)
  for y in [.36,3.66,3.84]:box(3,sign*6.76,y,6.76,.32,.09,.32)
  box(2,sign*6.76,4.1,6.76,1.06,.28,.38)
  for q in [-1,1]:box(0,sign*6.76+q*.36,3.89,6.76,1.2,.09,.16,q*.72)
  box(0,sign*5.82,3.67,5.72,.13,1.22,.12)
  box(16,sign*5.82,2.71,5.72,.82,2.17,.04)
  for y in [1.7,1.83,3.64]:box(3,sign*5.82,y,5.72,.83,.04,.065)
  box(3,sign*5.82,2.95,5.72,.4,.4,.072,pi/4)
  box(16,sign*5.82,2.95,5.72,.29,.29,.081,pi/4)
 box(0,0,4.05,5,10.2,.9,.35);box(3,0,3.65,5,10.4,.07,.39)
 box(2,0,4.21,6.7,14,.17,.27)
 for x in [-3,-1,1,3]:box(0,x,4.32,0,.13,.19,10)
angle=0
lantern(0,3.53,0,.5);box(1,0,4.27,0,.06,.5,.06)
finish('Hall')
box(8,0,1.79,0,1.52,3.58,.13)
for x in (-.72,.72):box(1,x,1.8,0,.085,3.6,.19)
box(0,0,.3,0,1.5,.6,.18)
box(1,0,1.36,0,1.5,.06,.2);finish('Screen')

# swept hip roofs: sloping quadrilateral strips with lifted corners
def roof(size,base,high,detail):
 global angle
 def point(u,t):
  r=size*(1-t*.92)
  return (u*r,base+high*(t**1.75+.31*abs(u)**4*(1-t)**3),r)
 for s in range(4):
  angle=s*pi/2
  n=16 if detail else 6
  for j in range(n):
   u=j*2/n-1;b=(j+1)*2/n-1
   for t,k in [(0,.24),(.24,.61),(.61,1)]:
    add([point(u,t),point(b,t),point(b,k),point(u,k)],[[0,1,2,3]],18)
    if detail or j==0:
     add([(x,y+.05,z) for x,y,z in (point(u,t),point(u+.016,t),point(u+.016,k),point(u,k))],[[0,1,2,3]],17 if j else 3)
   for h,o,m in [(0,-.18,1),(-.18,-.24,3),(-.24,-.38,0)]:
    add([(x,y+dy,z) for (x,y,z),dy in [(point(u,0),h),(point(b,0),h),(point(b,0),o),(point(u,0),o)]],[[0,1,2,3]],m)
  if detail:
   for j in range(17):
    x,y,z=point(j/8-1,0);box(1,x,y-.29,z-.63,.13,.16,1.28)
 angle=0
 box(1,0,base+high-.06,0,size*.17,.18,size*.17)
roof(8.12,4.82,2.31,True);finish('Eaves')
roof(8.12,4.82,3,True);lathe(3,0,7.6,0,[(0,.31),(.65,.14),(1,.35),(1.4,.13),(3.6,.018)]);finish('Crown')
for dh in (-4,0,4):
 n=24 if dh else 18
 for i in range(n):box(7,0,dh*(i+.5)/n-.13,(i+.5)*16/n-8,4,.26,16/n-.008)
 for side in [-1,1]:
  angle=side*pi/2
  for h,m in [(-.36,1),(.23,0),(.78,0),(1,2)]:
   box(m,0,dh/2+h,1.91,math.hypot(16,dh),.14 if h>0 else .49,.19,math.atan2(-side*dh,16))
  for i in range(9):
   x=side*(8-i*2);y=dh*i/8
   box(1,x,y+.4,1.91,.19,1.68,.19);box(3,x,y+1.23,1.91,.21,.11,.21)
   if i in (0,4,8):
    box(1,x,y+1.42,1.91,.11,.5,.11);lantern(x,y+1.97,1.91,.26)
 finish('Span'+str(dh))
# furnishings are off the main cross-shaped route
for mode in range(4):
 for side in range(4):
  angle=side*pi/2
  if mode==0:
   box(1,2.9,.5,2.9,2.34,.15,1.14);box(3,2.9,.44,2.9,2.37,.04,1.17)
   for s in (-1,1):
    box(0,2.9+s*.89,.22,2.9,.22,.45,.82);box(16,2.9,.105,2.9+s*1.15,.93,.2,.79)
    lathe(10,2.9+s*.55,.57,2.9,[(0,.08),(.16,.12),(.16,.09),(.11,.08)])
   lathe(6,2.9,.56,2.9,[(0,.17),(.2,.27),(.34,.16),(.4,.07)])
  elif mode==1:
   box(0,3,1.42,4.54,3,2.84,.68)
   for h in range(4):
    for i in range(9):box([16,7,17,15,11,3][(i+h)%6],1.79+i*.3,h*.68+.46,4.13,.24,.45+.09*cos(i),.28)
    box(1,3,h*.68+.15,4.1,3.1,.09,.4)
   box(2,3,1.4,3,1.4,.19,1.36);box(1,3,.69,3,.35,1.36,.35)
   lantern(3,1.92,3,.3)
  elif mode==2:
   box(1,3,.32,3,2.6,.64,1);box(3,3,.63,3,2.66,.07,1.06)
   for x in (2.26,3.72):box(0,x,1.13,3,.115,1.04,.26)
   for j in [1,1.5]:
    box(3,2.49,j,3,.055,.34,.26);box(1,2.09,j,3,.8,.1,.1)
    for i in range(12):box(10,2.57+i*.15,j+.001*i*i,3,.154,.072,.05,i*.012)
  else:
   lathe(16,3,0,3,[(0,.36),(.54,.66),(1.04,.38),(1.18,.47)])
   for i in range(7):
    ang=(i-3)*.23;box(0,3+sin(ang),1+cos(ang),3,.048,2,.07,-ang)
    for j in range(5):
     lathe(12 if j%2 else 19,3+sin(ang)*2+.2*cos(j),1+2*cos(ang)+.22*sin(j),3+.36*sin(i+j),[(-.14,.03),(0,.25),(.15,.08)],5)
 finish('Furnish'+str(mode))
# outline towers, framed window galleries
box(1,0,.62,0,10.99,8.01,10.99)
for s in range(4):
 angle=s*pi/2
 box(4,0,2.31,5.54,10.2,2.32,.1)
 for i in range(-3,4):box(1,1.67*i,2.38,5.69,.22,3.7,.25)
 box(2,0,1.45,5.89,11,.16,.35)
roof(7.4,4.55,2.4,False);finish('Distant')
box(6,0,-33,0,10,66,10)
for x in [-5,5]:
 for z in [-5,5]:box(0,x,-33,z,.46,66,.46)
finish('Base')
world=[];nodes=[];random.seed(125)
def place(key,x,y,z,a=0,far=False):
 o=obj('SM_'+key,meshes[key],(x,-z,y),sky if far else env);o.rotation_euler.z=a
 world.append([key,x,y,z,a])
heights=[[4,8,12,8,4],[0,4,8,4,0],[-4,0,4,0,-4],[0,4,0,4,0],[4,0,0,0,4]]
for j in range(5):
 for i in range(5):
  x,z=(i-2)*32,(j-2)*32;y=heights[j][i];h=7 if (i,j)==(2,2) else (1 if (i,j)==(2,3) else random.randint(1,4))
  nodes.append([x,y,z,h])
  place('Base',x,y-16,z)
  for l in [-2,-1]:place('Distant',x,y+l*8,z)
  for l in range(h):
   Y=y+l*8
   place('Hall',x,Y,z);place('Eaves' if l<h-1 else 'Crown',x,Y,z)
   place('Furnish'+str((i+2*j+l)%4),x,Y,z)
   for s in range(4):
    a=s*pi/2
    for sign in [-1,1]:
     place('Screen',x+5*sin(a)+sign*.75*cos(a),Y,z+5*cos(a)-sign*.75*sin(a),a)
  if i<4:place('Span'+str(heights[j][i+1]-y),x+16,y,z,pi/2)
  if j<4:place('Span'+str(heights[j+1][i]-y),x,y,z+16)
# upper links between neighboring terraces
for idx,(x,y,z,h) in enumerate(nodes):
 for off in (1,5):
  if (off==1 and idx%5==4) or idx+off>=25:continue
  X,Y,Z,H=nodes[idx+off]
  for j in range(1,min(h,H)):
   if (idx+j+off)%3:place('Span'+str(Y-y),(x+X)/2,y+8*j,(z+Z)/2,pi/2 if off==1 else 0)
for r in [3,4]:
 for i in range(-r,r+1):
  for j in range(-r,r+1):
   if max(abs(i),abs(j))!=r:continue
   x=i*29+random.randrange(-5,6);z=j*29+random.randrange(-5,6)
   place('Base',x,-24,z,0,True)
   count=random.randrange(2,10)
   for f in range(-3,count):place('Distant',x,8*f,z,0,True)
   place('Crown',x,8*(count-1)+.32,z,0,True)
for dx in [-1,1]:
 for dz in [-1,1]:
  for k in range(4):
   place('Base',dx*48,65*k-35,dz*48,0,True)
   if k<3:place('Distant',dx*48,52*k-12,dz*48,0,True)
# store compact mesh buffers directly from Blender's triangulation
data=dict(kit=kit,world=world,nodes=nodes,pal=pal)
(out/'city.json').write_text(json.dumps(data,separators=(',',':')))
print('instances',len(world),'triangles',sum(len(kit[w[0]]['f'])//3 for w in world),'halls',sum(n[3] for n in nodes))
for area in bpy.context.screen.areas:
 if area.type=='VIEW_3D':
  area.spaces.active.region_3d.view_perspective='CAMERA'
  area.spaces.active.shading.color_type='MATERIAL'
  area.spaces.active.overlay.show_overlays=False
# Keep the file browser relative to the project when sharing a .blend.
for screen in bpy.data.screens:
 for area in screen.areas:
  for space in area.spaces:
   if space.type=='FILE_BROWSER' and space.params:
    # Clear bytes left after the path terminator in Blender's fixed-size buffer.
    space.params.directory=b'/'*1023
    space.params.directory=b'//'
sc.render.resolution_x=1600;sc.render.resolution_y=900;sc.render.resolution_percentage=100
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Kasumi.blend'),compress=True)
