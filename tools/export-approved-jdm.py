"""Derive game LODs from the owner-approved GLBs, without redesigning them."""
import bpy,sys,pathlib,json,hashlib,base64,gzip,tempfile
from mathutils import Vector
root=pathlib.Path(sys.argv[sys.argv.index('--')+1]);source=root/'design/approved-jdm';out=root/'Drift Drive/models';stats={}
for key,label,expected in [('fd','RX7_FD','4cc0b28c7050d543ee7249b5cb9d2543fca138195b2ace36358479de8031f5a0'),('r32','Skyline_R32_V2','559f251d2416f9a28a34cf1969fe7fe407326506c34f75ff2712d2ed01ff77ab')]:
 data=gzip.decompress((source/(label+'.glb.gz')).read_bytes());assert hashlib.sha256(data).hexdigest()==expected
 temp=tempfile.NamedTemporaryFile(suffix='.glb');temp.write(data);temp.flush();file=pathlib.Path(temp.name)
 stats[key]={'approved_source_sha256':expected,'levels':{}}
 for level,ratio in [('detail',.46),('laptop',.19)]:
  bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False);bpy.data.orphans_purge(do_recursive=True);bpy.ops.import_scene.gltf(filepath=str(file))
  # Separate paint components only so the approved wing remains a functional option.
  for o in list(bpy.context.scene.objects):
   if o.type=='MESH' and o.data.materials and 'Pearl silver' in o.data.materials[0].name:
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.separate(type='LOOSE');bpy.ops.object.mode_set(mode='OBJECT')
  groups={}
  for o in list(bpy.context.scene.objects):
   if o.type!='MESH':continue
   name=o.name;assembly=name.split(' / ')[0];assembly=assembly.split('_/_')[0];kind='body';material=o.data.materials[0].name
   if any(s in assembly for s in ['Front left','Front right','Rear left','Rear right']):
    if 'caliper' in assembly:kind='caliper';assembly=assembly.replace(' caliper','')
    else:kind='spokes' if 'Machined silver' in material else 'wheel'
   elif 'Cloth interior' in material:kind='interior'
   elif 'Pearl silver' in material:
    points=[o.matrix_world@Vector(c) for c in o.bound_box]
    if min(p.x for p in points)>1.55 and max(p.z for p in points)>.90 and min(p.z for p in points)>.74:kind='spoiler'
   groups.setdefault((assembly,kind,material),[]).append(o)
  for (assembly,kind,material),objects in groups.items():
   bpy.ops.object.select_all(action='DESELECT')
   for o in objects:o.select_set(True)
   bpy.context.view_layer.objects.active=objects[0]
   if len(objects)>1:bpy.ops.object.join()
   o=bpy.context.object;o.name=assembly+' | '+kind+' | '+material
   if len(o.data.polygons)>120:
    m=o.modifiers.new('Game LOD','DECIMATE');m.ratio=ratio;m.use_collapse_triangulate=True;bpy.ops.object.modifier_apply(modifier=m.name)
  bpy.ops.object.select_all(action='DESELECT');meshes=[o for o in bpy.context.scene.objects if o.type=='MESH']
  for o in meshes:o.select_set(True)
  bpy.ops.export_scene.gltf(filepath=str(out/(key+'-'+level+'.glb')),export_format='GLB',use_selection=True,export_apply=True,export_yup=True)
  stats[key]['levels'][level]={'meshes':len(meshes),'triangles':sum(len(p.vertices)-2 for o in meshes for p in o.data.polygons)}
(out/'approved-jdm-runtime.json').write_text(json.dumps(stats,indent=2)+'\n')
(out/'approved-jdm-file.js').write_text('window.DD_APPROVED_JDM_FILE='+json.dumps({k:base64.b64encode((out/(v+'-laptop.glb')).read_bytes()).decode() for k,v in [('fd','fd'),('r34','r32')]})+';\n')
print(stats)
