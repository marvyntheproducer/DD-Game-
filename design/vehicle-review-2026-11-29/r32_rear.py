# R32 review revision 2: replace the blank rear cap with separate manufactured panels.
# Executed in build_models.py's geometry namespace; X rearward / Z up.
hole(body,(2.40,0,.49),(.48,2.4,1.02),0)
# Complete boot-lid return to the new rear fascia, including the rolled rear lip.
def deck(u,v):
 q=2*v-1;return(2.15+.095*u,(.821-.015*u)*q,.845-.009*u+.007*(1-q*q))
surface('Boot lid rear return',deck,12,48)
fascia=cube('Recessed rear lamp and boot fascia',(2.218,0,.690),(.056,1.626,.288),paint,.016)
bpy.context.view_layer.objects.active=fascia
for m in list(fascia.modifiers):bpy.ops.object.modifier_apply(modifier=m.name)
def lamp_opening(target,y,z,r):
 n=64;vs=[(x,y+r*cos(2*pi*i/n),z+r*sin(2*pi*i/n)) for x in [2.10,2.35] for i in range(n)]
 fs=[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
 cut=mesh('temporary lamp opening',vs,fs,black,False)
 bpy.context.view_layer.objects.active=target;m=target.modifiers.new('True lamp recess','BOOLEAN');m.object=cut;m.operation='DIFFERENCE';bpy.ops.object.modifier_apply(modifier=m.name);bpy.data.objects.remove(cut,do_unlink=True)
for side in [-1,1]:
 for y,r in [(.505,.096),(.714,.078)]:
  y*=side;lamp_opening(fascia,y,.713,r+.006)
  cyl('Dark recessed tail-light cup',(2.205,y,.713),r+.004,.025,black,'X',64)
  cyl('Tail-light rubber gasket',(2.234,y,.713),r+.004,.008,trim,'X',64)
  cyl('Inset red Fresnel lens',(2.240,y,.713),r,.006,red,'X',96)
  for rr in [.26*r,.48*r,.69*r,.88*r]:tube('Tail lens circular prism',[(2.244,y+rr*cos(2*pi*i/96),.713+rr*sin(2*pi*i/96)) for i in range(96)],.0009,red,True,1)
  cyl('Tail-lamp centre optic',(2.244,y,.713),r*.18,.002,red,'X',48)
 y=side*.365;hole(fascia,(2.24,y,.710),(.18,.030,.068),.004)
 cube('Reverse lamp gasket',(2.232,y,.710),(.010,.029,.065),trim,.004)
 cube('Reverse lamp optical insert',(2.242,y,.710),(.004,.020,.055),clear,.003)
for side in [-1,1]:
 pts=[(2.145,side*.819,.548),(2.145,side*.819,.838),(2.244,side*.813,.833),(2.244,side*.813,.548)]
 o=mesh('Rear fascia corner return',pts,[(0,1,2,3)],paint);m=o.modifiers.new('Fascia return thickness','SOLIDIFY');m.thickness=.012;bevel(o,.005)
# Rear bumper: a closed loft with a swept plan and several stamped depth changes.
rows=[(.180,2.183,.782),(.205,2.225,.805),(.264,2.267,.831),(.345,2.279,.836),(.445,2.277,.833),(.508,2.256,.819),(.539,2.240,.810)]
vs=[];n=65
for back in [False,True]:
 for z,x,w in rows:
  for i in range(n):
   q=2*i/(n-1)-1;vs.append((2.145 if back else x-.047*abs(q)**6,w*q,z))
count=len(rows)*n;fs=[]
for j in range(len(rows)-1):
 for i in range(n-1):
  a=j*n+i;fs.append((a,a+1,a+n+1,a+n));fs.append((count+a,count+a+n,count+a+n+1,count+a+1))
boundary=list(range(n))+[j*n+n-1 for j in range(1,len(rows))]+list(range(count-2,count-n-1,-1))+[j*n for j in range(len(rows)-2,0,-1)]
for j,a in enumerate(boundary):b=boundary[(j+1)%len(boundary)];fs.append((a,count+a,count+b,b))
cover=mesh('Sculpted wraparound rear bumper',vs,fs,paint)
hole(cover,(2.29,0,.403),(.18,.405,.192),.018)
cube('Recessed registration well',(2.201,0,.403),(.009,.383,.170),trim,.014)
cube('Recessed Japanese registration plate',(2.217,0,.403),(.006,.292,.149),white,.004)
cube('Plate light housing',(2.239,0,.501),(.024,.184,.022),trim,.005)
for y in [-.055,.055]:cube('Plate illumination lens',(2.232,y,.491),(.010,.046,.008),clear,.002)
hole(cover,(2.25,-.58,.192),(.42,.20,.17),.027)
# Panel junctions / bumper mouldings are separate from the boot face.
tube('Boot fascia lower shut line',[(2.248,-.792,.545),(2.251,0,.545),(2.248,.792,.545)],.0025,trim)
for z,x in [(.510,2.260),(.293,2.282)]:
 tube('Rear bumper horizontal crease',[(x-.047*abs(q)**6,.817*q,z) for q in [2*i/80-1 for i in range(81)]],.0022,trim)
for side in [-1,1]:
 y=side*.614;x=2.281-.047*abs(y/.836)**6
 # Small vertical access covers in the blueprint, rather than generic red reflectors.
 outline=[(x,y-.012,.346),(x,y-.012,.390),(x,y+.012,.390),(x,y+.012,.346)]
 tube('Bumper tow-access cover seam',outline,.0015,trim,True)
 cube('Bumper tow-access cover',(x-.001,y,.368),(.002,.019,.039),paint,.004)
 # Moulded rear-quarter bumper return and lower skirt behind the wheel opening.
 def quarter(u,v):
  x=1.67+.56*u;y=side*(width(x)+.003-.025*v);z=.489*(1-v)+.209*v+.015*u
  return(x,y,z)
 surface('Rear quarter bumper return',quarter,30,10)
 tube('Quarter bumper upper joint',[(x,side*(width(x)+.005),.493) for x in [1.67+.55*i/40 for i in range(41)]],.0022,trim)
 tube('Rear lower sill return',[(1.68,side*.842,.209),(1.92,side*.838,.202),(2.21,side*.809,.207)],.006,paint)
 tube('Boot lid side shut line',[(1.57,side*.711,.858),(1.84,side*.739,.855),(2.17,side*.750,.847),(2.244,side*.747,.837)],.0017,trim)
tube('Boot lid rear shut line',[(2.247,q*.747,.837+.005*(1-q*q)) for q in [2*i/64-1 for i in range(65)]],.0017,trim)
cyl('Boot lock bezel',(2.251,0,.786),.010,.005,chrome,'X',32)
cube('Boot lock key slot',(2.255,0,.786),(.002,.002,.009),trim,.0005)
cube('Lower rear undertray',(2.105,0,.169),(.26,1.33,.022),black,.009)
for y in [-.36,.36]:
 tube('Rear valance mounting tab',[(2.19,y-.025,.187),(2.21,y,.151),(2.19,y+.025,.187)],.006,disc)
