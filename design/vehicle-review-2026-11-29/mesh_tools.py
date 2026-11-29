import bpy, bmesh, math, os, json
from mathutils import Vector
from math import sin, cos, pi
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'output')
os.makedirs(OUT,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
for block in bpy.data.materials: bpy.data.materials.remove(block)
CAR=bpy.data.collections.new('BLUEPRINT_REVIEW');bpy.context.scene.collection.children.link(CAR)
def car(obj):
 for c in list(obj.users_collection):c.objects.unlink(obj)
 CAR.objects.link(obj);return obj

def mat(name,c,metal=0,rough=.3,trans=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough;p.inputs['Transmission Weight'].default_value=trans
 return m
paint=mat('Pearl silver — neutral review finish',(.48,.52,.55),.68,.24)
p=paint.node_tree.nodes.get('Principled BSDF');p.inputs['Coat Weight'].default_value=.38;p.inputs['Coat Roughness'].default_value=.19
trim=mat('Window seals / moulding',(.012,.016,.019),.05,.35)
rubber=mat('Tyre rubber',(.018,.021,.023),0,.68)
groove=mat('Tread recess',(.005,.006,.007),0,.8)
glass=mat('Smoked automotive glass',(.045,.075,.09),0,.09,.72)
chrome=mat('Polished aluminium',(.66,.7,.73),.94,.19)
rim=mat('Machined silver spokes',(.53,.57,.61),.86,.24)
disc=mat('Brake rotors',(.24,.27,.29),.82,.43)
black=mat('Recess / cabin',(.008,.011,.014),.08,.47)
seatmat=mat('Cloth interior',(.028,.034,.039),0,.8)
red=mat('Red tail-light lens',(.43,.011,.016),.27,.2)
clear=mat('Optical clear lens',(.70,.76,.78),0,.12,.75)
white=mat('Plate / lettering',(.8,.83,.78),.05,.42)
amber=mat('Corner reflector',(.55,.22,.035),.15,.22)
caliper=mat('Brake calipers',(.075,.084,.09),.6,.32)

def mesh(name,verts,faces,material=paint,smooth=True):
 me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update();bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();o=bpy.data.objects.new(name,me);CAR.objects.link(o);o.data.materials.append(material)
 if smooth:
  for p in me.polygons:p.use_smooth=True
 return o

def bevel(o,width=.01,segments=3):
 m=o.modifiers.new('Manufactured edge radii','BEVEL');m.width=width;m.segments=segments
 return o

def cube(name,loc,dim,material=paint,r=.01):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=car(bpy.context.object);o.name=name;o.dimensions=dim;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(material)
 if r:bevel(o,r,3)
 return o

def uv(name,loc,scale,material=paint):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,radius=1,location=loc);o=car(bpy.context.object);o.name=name;o.scale=scale;o.data.materials.append(material)
 for p in o.data.polygons:p.use_smooth=True
 return o

def cyl(name,loc,radius,depth,material=chrome,axis='Y',vertices=64):
 rot=(pi/2,0,0) if axis=='Y' else ((0,pi/2,0) if axis=='X' else (0,0,0));bpy.ops.mesh.primitive_cylinder_add(vertices=vertices,radius=radius,depth=depth,location=loc,rotation=rot);o=car(bpy.context.object);o.name=name;o.data.materials.append(material);bevel(o,.002,2)
 for p in o.data.polygons:p.use_smooth=True
 return o

def tube(name,points,r=.002,material=trim,cyclic=False,res=3):
 cv=bpy.data.curves.new(name,'CURVE');cv.dimensions='3D';cv.resolution_u=12;cv.bevel_depth=r;cv.bevel_resolution=res;s=cv.splines.new('POLY');s.points.add(len(points)-1)
 for p,co in zip(s.points,points):p.co=(*co,1)
 s.use_cyclic_u=cyclic;o=bpy.data.objects.new(name,cv);CAR.objects.link(o);o.data.materials.append(material);return o

def surface(name,fn,nu=32,nv=20,material=paint):
 v=[fn(i/nu,j/nv) for i in range(nu+1) for j in range(nv+1)];f=[]
 for i in range(nu):
  for j in range(nv):a=i*(nv+1)+j;f.append((a,a+nv+1,a+nv+2,a+1))
 return mesh(name,v,f,material)

def interp(points,x):
 for i in range(len(points)-1):
  if x<=points[i+1][0]:
   t=max(0,min(1,(x-points[i][0])/(points[i+1][0]-points[i][0])));t=t*t*(3-2*t);return points[i][1]*(1-t)+points[i+1][1]*t
 return points[-1][1]
