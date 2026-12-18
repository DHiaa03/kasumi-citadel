"""Add the white dove to the first-floor tea hall. Y up, in metres."""
import bpy, json, math, pathlib
from math import sin,cos,pi,exp
from mathutils import Vector
assert bpy.app.background
root=pathlib.Path(__file__).resolve().parent
bpy.ops.wm.open_mainfile(filepath=str(root/'Kasumi.blend'))
sc=bpy.context.scene
col=bpy.data.collections.new('COL_AmberDove')
sc.collection.children.link(col)
pal={'Snow':'fffdf2','Pearl':'b9c3d5','Rose':'cd6e56','Beak':'f9a947','Ink':'161322'}
mats={}
for key,h in pal.items():
 m=bpy.data.materials.new('Amber_'+key)
 m.diffuse_color=[(int(h[i:i+2],16)/255)**2.2 for i in (0,2,4)]+[1]
 mats[key]=m
parts={}
def mesh(c,V,F,U=None):
 v,f,u=parts.setdefault((part,c),([],[],[]));n=len(v)
 v.extend(V);f.extend([[i+n for i in row] for row in F]);u.extend(U or [])
def surface(c,rows,wrap=True,uv=None,cap=False):
 n=len(rows[0]);l=len(rows)
 F=[[i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j] for i in range(l-1) for j in range(n if wrap else n-1)]
 if cap:F.extend([list(range(n))[::-1],list(range(n*(l-1),n*l))])
 mesh(c,sum(rows,[]),F,uv)
def ring(c,steps,n=20,fold=0):
 rows=[]
 for y,x,z,rx,rz in steps:
  row=[]
  for i in range(n):
   a=i*pi*2/n;k=1+fold*cos(a*n/2)
   row.append((x+rx*sin(a)*k,y,z+rz*cos(a)*k))
  rows.append(row)
 surface(c,rows,cap=True)
def orb(c,x,y,z,w,h,d,n=12):
 ring(c,[(y+h*sin(t),x,z,w*cos(t),d*cos(t)) for t in [-1.53,-1.15,-.65,0,.65,1.15,1.53]],n)
def line(c,a,b,r,q=None,n=8):
 a,b=Vector(a),Vector(b);v=(b-a).normalized()
 s=v.orthogonal().normalized();t=v.cross(s)
 surface(c,[[tuple(p+(s*cos(i*pi*2/n)+t*sin(i*pi*2/n))*h) for i in range(n)] for p,h in [(a,r),(b,q if q!=None else r)]],cap=True)
# Folded wings and a fanned tail
part='Dove'
def bird(x,y,z):return (-.702+x,y,.226+z)
for side in [-1,1]:
 line('Rose',bird(0,.11,.033*side),bird(0,.016,.04*side),.009,.006)
 for j in [-1,0,1]:line('Rose',bird(0,.016,.04*side),bird(.055,.009,.04*side+j*.02),.006,.002)
 line('Rose',bird(0,.016,.04*side),bird(-.032,.008,.04*side),.006,.002)
for i in range(-3,4):
 line('Pearl' if i%2 else 'Snow',bird(-.078,.14,i*.009),bird(-.279,.083,i*.026),.026,.014,12)
orb('Snow',*bird(-.012,.16,0),.157,.101,.092,24)
orb('Snow',*bird(.072,.212,0),.086,.101,.073,20)
for side in [-1,1]:
 orb('Pearl',*bird(-.033,.176,.067*side),.124,.074,.036,20)
 for i in range(5):
  line('Snow',bird(-.028,.204-i*.015,.09*side),bird(-.203+i*.022,.146-i*.011,.061*side),.021,.009,12)
 orb('Snow',*bird(.002,.184,side*.087),.075,.052,.025,20)
part='DoveHead'
orb('Snow',*bird(.097,.298,0),.071,.07,.063,24)
line('Beak',bird(.149,.29,0),bird(.218,.274,0),.02,.002,12)
line('Rose',bird(.149,.28,0),bird(.211,.272,0),.013,.001,10)
for side in [-1,1]:
 orb('Beak',*bird(.124,.311,side*.057),.016,.016,.005)
 orb('Ink',*bird(.125,.312,side*.061),.012,.013,.005)
 orb('Snow',*bird(.13,.316,side*.066),.004,.004,.002)
# Bake the mesh buffers for the self-contained viewer
origin=(-65,4.028,-62.68)
parent=bpy.data.objects.new('Amber dove',None);col.objects.link(parent)
parent.location=(origin[0],-origin[2],origin[1]);parent.rotation_euler.z=.22
export=[]
for (segment,key),(v,f,u) in parts.items():
 name='SM_Amber_'+segment+'_'+key
 me=bpy.data.meshes.new(name);me.from_pydata([(x,-z,y) for x,y,z in v],[],f)
 me.materials.append(mats[key]);me.update()
 assert not me.validate(),name
 obj=bpy.data.objects.new(name,me);col.objects.link(obj);obj.parent=parent
 me.calc_loop_triangles()
 export.append(dict(group=segment,color=pal[key],key=key,vertices=[round(k,6) for p in v for k in p],indices=[j for t in me.loop_triangles for j in t.vertices],uv=[round(k,7) for p in u for k in p]))
print('Triangles',sum(len(i['indices'])//3 for i in export))
(root/'dove.json').write_text(json.dumps(dict(origin=origin,meshes=export),separators=(',',':')))
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'Kasumi-Amber.blend'),compress=True)

