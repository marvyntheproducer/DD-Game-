"""Standalone blueprint approval models. No game assets are overwritten.
Run: blender -b --python build_models.py -- fd  (or r32)
Coordinates: X rearward, Y across the car, Z up; metres inferred from drawings.
"""
import sys, os, json, hashlib
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mesh_tools import *
kind=sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else 'fd'
FD=kind=='fd';label='RX7_FD' if FD else 'Skyline_R32'
OUT=os.path.join(OUT,label);os.makedirs(OUT,exist_ok=True)
CAR.name=label+' — AWAITING APPROVAL'
red.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.15,.002,.004,1)
front,rear,axles=(-2.18,2.10,[-1.34,1.095]) if FD else (-2.30,2.24,[-1.34,1.275])
radius=.321 if FD else .328;wheelz=radius
if FD:
 W=[(-2.18,.66),(-2.10,.78),(-1.83,.855),(-1.34,.88),(-.90,.848),(-.40,.828),(.15,.837),(.70,.865),(1.095,.88),(1.55,.858),(1.96,.825),(2.10,.80)]
 H=[(-2.18,.48),(-2.02,.61),(-1.70,.704),(-1.34,.746),(-.85,.762),(-.3,.760),(.6,.774),(1.1,.781),(1.65,.788),(1.95,.775),(2.10,.745)]
 paint.diffuse_color=(.32,.012,.020,1)
 paint.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.32,.012,.020,1)
else:
 W=[(-2.30,.72),(-2.23,.81),(-1.95,.844),(-1.34,.875),(-.75,.852),(0,.846),(.75,.851),(1.275,.875),(1.85,.855),(2.24,.80)]
 H=[(-2.30,.775),(-2.16,.794),(-1.70,.805),(-1.05,.818),(-.70,.826),(.6,.825),(1.36,.844),(1.95,.846),(2.24,.81)]
 paint.diffuse_color=(.36,.43,.48,1)
 paint.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.36,.43,.48,1)
def width(x):return interp(W,x)
def height(x):return interp(H,x)
def hole(o,loc,dim,r=.008):
 c=cube('temporary aperture',loc,dim,black,r)
 bpy.context.view_layer.objects.active=c
 for m in list(c.modifiers):bpy.ops.object.modifier_apply(modifier=m.name)
 bpy.context.view_layer.objects.active=o;m=o.modifiers.new('Actual opening','BOOLEAN');m.object=c;m.operation='DIFFERENCE';m.solver='EXACT';bpy.ops.object.modifier_apply(modifier=m.name);bpy.data.objects.remove(c,do_unlink=True)
def patch(name,points,material=glass,roundness=.008):
 # Fan subdivision with a lightly convex centre, preserving the supplied outline.
 if FD and material in [glass,paint]:
  original=[Vector(p) for p in points];points=[]
  for i,p in enumerate(original):
   prev=original[i-1];nxt=original[(i+1)%len(original)];a=p+(prev-p)*.12;b=p+(nxt-p)*.12
   for j in range(7):
    t=j/6;points.append(tuple((1-t)**2*a+2*(1-t)*t*p+t*t*b))
 pts=[Vector(p) for p in points];centre=sum(pts,Vector())/len(pts)
 if abs(centre.y)>.3:centre.y+=math.copysign(roundness,centre.y)
 v=[tuple(centre)]+[tuple(p) for p in pts]
 o=mesh(name,v,[(0,i+1,(i+1)%len(pts)+1) for i in range(len(pts))],material)
 tube(name+' seal',points,.006,trim,True,2);return o
def ellipse(name,x,y,z,ry,rz,material,depth=.008):
 o=uv(name,(x,y,z),(depth,ry,rz),material);return o
def grille(name,x,y,z,w,h):
 cube(name+' cavity',(x,y,z),(.014,w,h),black,.012)
 for j in range(1,7):cube(name+' horizontal fin',(x-.009,y,z-h/2+j*h/7),(.007,w*.93,.003),disc,.0005)
 for j in range(1,12):cube(name+' mesh',(x-.014,y-w/2+j*w/12,z),(.005,.002,h*.9),trim,.0003)
def oval_cut(x,y,z,ry,rz):
 count=64;v=[(xx,y+ry*cos(2*pi*i/count),z+rz*sin(2*pi*i/count)) for xx in [x-.5,x+.5] for i in range(count)]
 f=[tuple(range(count-1,-1,-1)),tuple(range(count,2*count))]+[(i,(i+1)%count,(i+1)%count+count,i+count) for i in range(count)]
 c=mesh('temporary oval aperture',v,f,black,False)
 bpy.context.view_layer.objects.active=body;m=body.modifiers.new('Open oval bumper aperture','BOOLEAN');m.object=c;m.operation='DIFFERENCE';bpy.ops.object.modifier_apply(modifier=m.name);bpy.data.objects.remove(c,do_unlink=True)

# Rounded, genuinely open body shell. Wheel wells go through the body, not over it.
profile=([(0,1),(.36,.996),(.65,.985),(.83,.965),(.93,.91),(.985,.80),(1,.64),(.996,.45),(.97,.27),(.91,.16),(0,.16)] if FD else
 [(0,1),(.35,1),(.68,.998),(.85,.982),(.95,.94),(.995,.84),(1,.69),(1,.51),(.99,.32),(.95,.18),(0,.18)])
ring=profile+[(-y,z) for y,z in profile[-2:0:-1]]
verts=[];steps=160
for i in range(steps+1):
 x=front+(rear-front)*i/steps
 for y,q in ring:
  z=.15+(height(x)-.15)*q if q>.2 else q
  z+=.012*(1-y*y) if q>.96 else 0
  # The FD has a pronounced bonnet centre drop between its raised round wings.
  if FD and x<-.65 and q>.95:z-=.035*(1-y*y)*math.sin(pi*max(0,min(1,(x-front)/1.6)))
  verts.append((x,y*width(x),z))
n=len(ring);faces=[]
for i in range(steps):
 for j in range(n):a=i*n+j;b=i*n+(j+1)%n;faces.append((a,b,b+n,a+n))
faces.extend([tuple(range(n-1,-1,-1)),tuple(steps*n+j for j in range(n))])
body=mesh('Continuous sculpted '+label+' shell',verts,faces)
if FD:
 bpy.context.view_layer.objects.active=body;m=body.modifiers.new('Smooth stamped bodywork','SUBSURF');m.levels=1;bpy.ops.object.modifier_apply(modifier=m.name)
for x in axles:
 cut=cyl('Arch cutter',(x,0,wheelz),radius+.047,3,black,vertices=96)
 for m in list(cut.modifiers):cut.modifiers.remove(m)
 bpy.context.view_layer.objects.active=body;m=body.modifiers.new('Open wheel well','BOOLEAN');m.object=cut;m.operation='DIFFERENCE';bpy.ops.object.modifier_apply(modifier=m.name);bpy.data.objects.remove(cut,do_unlink=True)
hole(body,((-.72+1.42)/2,0,1.03),(2.14,1.21,.61),.015)
bevel(body,.003,2)
for x in axles:
 for side in [-1,1]:
  def arch(u,v):
   a=pi*u;r=radius+.047+.034*v;xx=x+r*cos(a);return(xx,side*(width(xx)+.004-.027*v*v),wheelz+r*sin(a))
  surface('Rolled fender lip',arch,64,5)
  tube('Inner wheel-well shadow',[(x+(radius+.044)*cos(pi*i/64),side*(width(x)-.035),wheelz+(radius+.044)*sin(pi*i/64)) for i in range(65)],.012,black)

# Greenhouse: different roof, glass and pillar landmarks for each blueprint.
if FD:
 xb,xt,rt,rb=-.80,-.17,.57,1.57;zb,zroof,zrear=.775,1.225,.786;wb,wt,wr=.70,.583,.69
else:
 xb,xt,rt,rb=-.91,-.31,.73,1.54;zb,zroof,zrear=.838,1.357,.857;wb,wt,wr=.704,.604,.707
def ws(u,v):
 q=2*v-1;return((xb+.050*q*q)*(1-u)+(xt-.036*q*q)*u,(wb*(1-u)+wt*u)*q,zb*(1-u)+(zroof-.041*q*q)*u+.006*sin(pi*u))
def roof(u,v):
 q=2*v-1;return((xt-.036*q*q)*(1-u)+(rt-.035*q*q)*u,(wt-.005*u)*q,zroof-.041*q*q+(.035 if FD else .011)*sin(pi*u))
def rs(u,v):
 q=2*v-1;return((rt-.035*q*q)*(1-u)+(rb-.075*q*q)*u,((wt-.005)*(1-u)+wr*u)*q,(zroof-.041*q*q)*(1-u)+zrear*u+.014*sin(pi*u))
surface('Curved windscreen',ws,24,40,glass);surface('Crowned roof',roof,32,40)
surface('Large curved hatch glass' if FD else 'Rear windscreen',rs,30,40,glass)
for name,fn in [('Windscreen',ws),('Rear screen',rs)]:
 for edge in [0,1]:tube(name+' top/bottom seal',[fn(edge,i/60) for i in range(61)],.006,trim)
 for edge in [0,1]:tube(name+' pillar',[fn(i/50,edge) for i in range(51)],.015 if FD else .020,paint)
for side in [-1,1]:
 def p(x,y,z):return(x,side*y,z)
 if FD:
  main=[p(-.69,.744,.792),p(-.17,.607,1.177),p(-.08,.606,1.198),p(.18,.604,1.213),p(.39,.604,1.203),p(.53,.628,1.153),p(.54,.754,.795)]
  quarter=[p(.65,.752,.803),p(.63,.633,1.115),p(.73,.648,1.072),p(.92,.724,.856),p(.94,.744,.806)]
  cpanel=[p(.60,.611,1.181),p(.77,.633,1.12),p(1.52,.698,.789),p(.94,.764,.79),p(.92,.740,.86),p(.73,.66,1.074)]
  doors=[p(-.73,.84,.752),p(-.76,.851,.57),p(-.73,.85,.31),p(-.54,.846,.25),p(.23,.857,.245),p(.50,.87,.35),p(.63,.87,.55),p(.63,.852,.77)]
 else:
  main=[p(-.79,.738,.857),p(-.28,.628,1.302),p(.35,.625,1.303),p(.39,.755,.855)]
  quarter=[p(.48,.754,.856),p(.43,.625,1.302),p(.65,.624,1.295),p(1.12,.735,.857)]
  cpanel=[p(.70,.609,1.313),p(1.48,.719,.852),p(1.12,.755,.853),p(.65,.641,1.293)]
  doors=[p(-.82,.854,.82),p(-.85,.863,.56),p(-.77,.859,.28),p(.29,.858,.28),p(.48,.86,.38),p(.48,.856,.83)]
 patch('Main door glass',main);patch('Fixed rear quarter glass',quarter)
 mesh('Painted rear pillar',cpanel,[tuple(range(len(cpanel)))],paint)
 tube('Roof side rail',[roof(i/50,0 if side<0 else 1) for i in range(51)],.011,paint)
 tube('B pillar',[main[-1],main[-2]],.019 if FD else .022,trim)
 tube('Door shut line',doors,.0018,trim)
 # Short, high door handle, sculpted lower sill and waist moulding.
 hx=.53 if FD else .30;hz=.74 if FD else .758
 cube('Recessed handle',(hx,side*(width(hx)+.004),hz),(.14,.009,.040),trim,.010)
 cube('Handle grip',(hx,side*(width(hx)+.014),hz+.007),(.115,.013,.018),paint,.005)
 for start,end in [(front+.13,axles[0]-.34),(axles[0]+.37,axles[1]-.37),(axles[1]+.36,rear-.04)]:
  tube('Belt line moulding',[(x,side*(width(x)+.003),.53 if FD else .587) for x in [start+(end-start)*i/40 for i in range(41)]],.0018 if FD else .004,trim)
 def sill(u,v):
  x=axles[0]+.35+(axles[1]-axles[0]-.70)*u
  return(x,side*(width(x)-.027+.023*sin(pi*v)),(.255 if FD else .28)*(1-v)+(.139 if FD else .147)*v+.020*abs(2*u-1)**5)
 surface('Contoured rocker skirt',sill,50,8)
 # Mirrors use flattened aerodynamic shells, not large boxes.
 mx=-.67 if FD else -.69;my=.91
 tube('Mirror stalk',[p(mx-.03,.738,.84),p(mx,.89,.87)],.013,trim)
 uv('Mirror outer shell',p(mx,.947,.878),(.117,.081,.046),paint)
 uv('Mirror reflective insert',p(mx+.083,.95,.875),(.006,.058,.031),chrome)
 # Fuel cap on the right rear quarter.
 if side==1:
  fx=1.67;fy=side*(width(fx)+.004);fz=.64
  tube('Fuel filler door',[(fx+.080*cos(2*pi*i/64),fy,fz+.080*sin(2*pi*i/64)) for i in range(64)],.0018,trim,True)

if FD:
 # Closed pop-up covers follow the bonnet surface; no fixed exposed headlights.
 for side in [-1,1]:
  pts=[]
  for x,y in [(-2.035,.37),(-2.01,.66),(-1.70,.72),(-1.66,.47)]:pts.append((x,side*y,height(x)+.012-.018*(1-y*y)))
  def bodyz(x,y):
   yn=abs(y)/width(x);q=interp(profile[:7],yn);z=.15+(height(x)-.15)*q
   if q>.96:z+=.012*(1-yn*yn)
   if x<-.65 and q>.95:z-=.035*(1-yn*yn)*sin(pi*max(0,min(1,(x-front)/1.6)))
   return z
  corners=[Vector((x,y)) for x,y,z in pts]
  def cover(u,v):
   a,b,c,d=corners;xy=a*(1-u)*(1-v)+b*u*(1-v)+c*u*v+d*(1-u)*v
   return(xy.x,xy.y,bodyz(xy.x,xy.y)+.002)
  surface('Flush pop-up headlamp lid',cover,14,14,paint)
  outline=[]
  for edge in range(4):
   for j in range(20):
    t=j/20;xy=corners[edge]*(1-t)+corners[(edge+1)%4]*t;outline.append((xy.x,xy.y,bodyz(xy.x,xy.y)+.003))
  tube('Pop-up lid panel gap',outline,.0015,trim,True)
  # Low, elongated corner lamps and inset front bumper foglights.
  x=-2.191
  oval_cut(-2.18,side*.591,.426,.160,.040)
  ellipse('Front corner lamp gasket',x,side*.591,.426,.160,.040,trim)
  ellipse('Front clear corner lens',x-.007,side*.591,.427,.146,.031,clear)
  for j in range(9):tube('Lamp optic rib',[(x-.014,side*.59-.13+j*.032,.411),(x-.014,side*.59-.13+j*.032,.442)],.001,chrome)
  oval_cut(-2.18,side*.643,.247,.10,.042)
  ellipse('Outer brake duct',-2.193,side*.643,.247,.10,.042,black)
  oval_cut(-2.18,side*.285,.249,.077,.049)
  ellipse('Front foglight recess',-2.191,side*.285,.249,.077,.049,trim)
  ellipse('Front foglight lens',-2.20,side*.285,.25,.057,.037,clear)
  # Distinctive vent immediately behind each front wheel.
  pts=[(-.946,side*.859,.288),(-.787,side*.86,.287),(-.714,side*.855,.474),(-.775,side*.85,.506),(-.886,side*.855,.467)]
  mesh('Front fender cooling scallop',pts,[tuple(range(5))],black)
  tube('Vent painted lip',pts,.006,paint,True)
  ellipse('Side indicator',-.82,side*.861,.606,.038,.012,amber) if False else None
 # Soft chin follows the rounded bumper plan, deliberately no square brick bumper.
 def chin(u,v):
  q=2*v-1;return(-2.185+.16*abs(q)**3+.095*u,.76*q,.135+.045*u+.009*q*q)
 surface('Rounded front chin',chin,10,56)
 oval_cut(-2.18,0,.252,.225,.061)
 grille('Centre oval intake',-2.192,0,.252,.40,.095)
 for side in [-1,1]:
  # Rear lamp lenses sit in one rounded dark panel with four red optics.
  ellipse('Rear lamp black surround',2.103,side*.486,.663,.311,.080,trim,.004)
  for y in [.357,.619]:ellipse('Round rear red optic',2.108,side*y,.667,.100,.061,red,.003)
  ellipse('Reverse light',2.109,side*.203,.651,.029,.026,clear,.003)
  ellipse('Rear bumper reflector',2.101,side*.621,.371,.077,.023,red)
  for y in [.67]:ellipse('Rear side marker',1.96,side*.818,.473,.032,.017,red)
 # Spoiler has curved pedestal supports and a shallow cambered wing as drawn.
 for side in [-1,1]:
  pts=[(1.70,side*.61,.773),(1.85,side*.65,.756),(2.015,side*.68,.939),(1.89,side*.66,.933)]
  o=mesh('Rear wing pedestal',pts,[(0,1,2,3)],paint);m=o.modifiers.new('Pedestal thickness','SOLIDIFY');m.thickness=.035;bevel(o,.015,3)
 def wing(u,v):
  y=(2*v-1)*.79;return(1.79+.278*u+.027*(y/.79)**2,y,.957+.028*u+.017*sin(pi*u)-.021*(y/.79)**2)
else:
 # Straight rectangular projector units, thin centre grille and stepped GT-R bumper.
 hole(body,(-2.30,0,.705),(.42,1.60,.140),.008)
 cube('Painted headlamp brow',(-2.308,0,.783),(.028,1.59,.016),paint,.006)
 cube('Painted lower headlight edge',(-2.308,0,.625),(.028,1.59,.018),paint,.005)
 for side in [-1,1]:
  pts=[(-2.31,side*.765,.629),(-2.31,side*.765,.778),(-2.19,side*.818,.790),(-2.16,side*.842,.635)]
  o=mesh('Blended nose corner',pts,[(0,1,2,3)],paint);m=o.modifiers.new('Nose corner thickness','SOLIDIFY');m.thickness=.012;bevel(o,.006)
 for side in [-1,1]:
  cube('Headlight seal',(-2.285,side*.508,.704),(.028,.508,.131),trim,.018)
  cube('Headlight housing',(-2.304,side*.508,.704),(.012,.482,.112),chrome,.014)
  for y in [.378,.543]:
   cyl('Projector reflector',(-2.316,side*y,.705),.046,.008,chrome,'X',40)
   cyl('Projector glass',(-2.322,side*y,.705),.035,.009,clear,'X',40)
  cube('Headlamp fluted corner',(-2.319,side*.694,.704),(.008,.101,.105),clear,.009)
  # Open optical chambers preserve the projector details in the review views.
  cube('Bumper clear indicator',(-2.307,side*.576,.389),(.008,.194,.055),clear,.010)
  grille('Side bumper brake duct',-2.307,side*.613,.270,.230,.113)
  # Sill ends and flat lower bumper corners from the front projection.
  cube('Front lower corner',(-2.19,side*.76,.22),(.25,.15,.13),paint,.016)
 grille('Thin centre grille',-2.315,0,.700,.44,.090)
 bumper=cube('Stepped front bumper',(-2.20,0,.351),(.23,1.62,.302),paint,.025)
 hole(bumper,(-2.23,0,.31),(.5,.67,.17),.015)
 grille('Deep centre intercooler',-2.323,0,.31,.65,.157)
 for side in [-1,1]:
  hole(bumper,(-2.21,side*.612,.27),(.5,.24,.12),.012)
  grille('Lower duct',-2.332,side*.612,.27,.223,.104)
 cube('Front chin spoiler',(-2.27,0,.16),(.17,1.65,.034),paint,.007)
 cube('Front black lip',(-2.339,0,.181),(.015,1.62,.014),trim,.003)
 # The R32's defining four circular lamps are inset, with unequal diameters.
 for side in [-1,1]:
  for y,r in [(.510,.100),(.715,.080)]:
   cyl('Recessed tail-light gasket',(2.244,side*y,.719),r+.004,.004,trim,'X',64)
   cyl('Inset red tail-light lens',(2.248,side*y,.719),r,.004,red,'X',64)
   for rr in [r*.4,r*.69,r*.88]:tube('Tail lens concentric optic',[(2.251,side*y+rr*cos(2*pi*i/64),.719+rr*sin(2*pi*i/64)) for i in range(64)],.00065,red,True,1)
  cube('Rear reverse light',(2.267,side*.405,.707),(.011,.039,.071),clear,.004)
  cube('Rear bumper marker',(2.27,side*.67,.36),(.008,.13,.035),red,.006)
 hole(body,(2.19,-.57,.19),(.5,.24,.16),.025)
 tube('Rear bumper rub strip',[(2.247,-.78,.465),(2.249,0,.465),(2.247,.78,.465)],.005,trim)
 for side in [-1,1]:
  pts=[(1.83,side*.59,.852),(1.97,side*.60,.848),(2.07,side*.61,1.027),(1.95,side*.60,1.023)]
  o=mesh('Factory rear spoiler support',pts,[(0,1,2,3)],paint);m=o.modifiers.new('Support thickness','SOLIDIFY');m.thickness=.028;bevel(o,.008)
 def wing(u,v):
  y=(2*v-1)*.80;return(1.86+.28*u,y,1.026+.025*u+.012*sin(pi*u)-.006*(y/.8)**2)
wingobj=surface('Blueprint rear spoiler airfoil',wing,20,40);m=wingobj.modifiers.new('Airfoil thickness','SOLIDIFY');m.thickness=.017

# Panel seams, plates and a real twin-outlet exhaust.
for side in [-1,1]:
 tube('Hood panel gap',[(x,side*(.52+.15*(x-front)/(xb-front)),height(x)+.007) for x in [front+.10+(xb-front-.12)*i/75 for i in range(76)]],.0018,trim)
 tube('Hood rear seam',[(xb-.03+.035*q*q,.68*q,zb-.003) for q in [i/35 for i in range(-35,36)]],.0018,trim)
 tube('Rear hatch seam' if FD else 'Boot side seam',[(rb,side*wr,zrear+.010),(rear-.14,side*.73,height(rear-.14)+.008)],.0017,trim)
for sign in [-1,1]:
 x=(front-.025 if sign<0 else rear+.031);z=.365 if FD else .405
 cube('Number plate plinth',(x,0,z),(.018,.322,.174),trim,.008)
 cube('Japanese number plate',(x+sign*.012,0,z),(.006,.292,.149),white,.003)
cyl('Exhaust silencer',(rear-.10,-.58,.207),.083,.29,disc,'X')
for y in [-.616,-.546]:
 cyl('Polished exhaust outlet',(rear+.010,y,.212),.033,.10,chrome,'X',48)
 cyl('Dark exhaust bore',(rear+.063,y,.212),.025,.004,black,'X',48)

# Concentric, separately tagged wheel assemblies; the calipers stay stationary.
def lathe(name,cx,cy,cz,profile,material,segments=72):
 v=[];f=[]
 for yo,r in profile:
  for i in range(segments):a=2*pi*i/segments;v.append((cx+r*cos(a),cy+yo,cz+r*sin(a)))
 for j in range(len(profile)-1):
  for i in range(segments):a=j*segments+i;b=j*segments+(i+1)%segments;f.append((a,b,b+segments,a+segments))
 return mesh(name,v,f,material)
for axle,x in zip(['Front','Rear'],axles):
 for side in [-1,1]:
  cy=side*(.754 if FD else .755);cz=wheelz;before=set(CAR.objects);r=radius
  lathe('Circular tyre',x,cy,cz,[(-.112,r-.079),(-.118,r-.052),(-.111,r-.017),(-.080,r),(0,r),(.080,r),(.111,r-.017),(.118,r-.052),(.112,r-.079)],rubber,96)
  for yy in [-.043,0,.043]:
   tube('Continuous tyre tread groove',[(x+(r+.0003)*cos(2*pi*i/96),cy+yy,cz+(r+.0003)*sin(2*pi*i/96)) for i in range(96)],.0016,groove,True,1)
  for k in range(48):
   a=2*pi*k/48
   for half in [-1,1]:tube('Tread shoulder cut',[(x+(r-.007*t*t)*cos(a+.04*t),cy+half*(.055+.047*t),cz+(r-.007*t*t)*sin(a+.04*t)) for t in [j/4 for j in range(5)]],.0012,groove,False,1)
  rr=.227 if FD else .232
  lathe('Machined wheel lip',x,cy,cz,[(-side*.09,rr),(side*.10,rr),(side*.122,rr+.006),(side*.126,rr),(side*.113,rr-.013),(side*.079,rr-.023)],chrome,96)
  cyl('Ventilated brake rotor',(x,cy+side*.035,cz),.183,.015,disc,'Y',64)
  for j in range(20):
   a=2*pi*j/20;cyl('Rotor drilling',(x+.151*cos(a),cy+side*.045,cz+.151*sin(a)),.003,.002,black,'Y',8)
  for k in range(5):
   a=2*pi*k/5+pi/2
   shape=([(.043,-.025),(.10,-.031),(.209,-.047),(.223,-.024),(.214,.014),(.12,.030),(.06,.027)] if FD else [(.045,-.025),(.104,-.034),(.218,-.045),(.229,-.021),(.214,.020),(.091,.027)])
   vs=[]
   for layer in [0,1]:
    for rad,tan in shape:vs.append((x+rad*cos(a)-tan*sin(a),cy+side*(.070+.028*rad/.23+layer*.018),cz+rad*sin(a)+tan*cos(a)))
   n=len(shape);fs=[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]+[(j,(j+1)%n,(j+1)%n+n,j+n) for j in range(n)]
   bevel(mesh('Five-spoke factory wheel',vs,fs,rim),.004,2)
  cyl('Wheel centre',(x,cy+side*.104,cz),.046,.024,rim,'Y',48)
  cyl('Centre emblem',(x,cy+side*.119,cz),.023,.003,trim,'Y',32)
  for j in range(5):
   a=2*pi*j/5;xx=x+.058*cos(a);zz=cz+.058*sin(a)
   cyl('Lug pocket',(xx,cy+side*.100,zz),.011,.005,black,'Y',16)
   cyl('Hex wheel nut',(xx,cy+side*.108,zz),.0075,.012,chrome,'Y',6)
  for o in set(CAR.objects)-before:o['assembly']=axle+(' left' if side<0 else ' right')
  o=cube('Stationary brake caliper',(x+.142,cy+side*.047,cz+.033),(.055,.047,.13),caliper,.012);o['assembly']=axle+(' left' if side<0 else ' right')+' caliper'

# Interior remains visible in the glass. JDM right-hand driving position.
cube('Interior floor',(.25,0,.35),(1.95,1.35,.055),black,.012)
cube('Dashboard',(-.65,0,.73),(.27,1.34,.16),seatmat,.045)
for side in [-1,1]:
 cube('Seat cushion',(.1,side*.34,.48),(.47,.40,.14),seatmat,.055)
 seat=cube('Bucket seat back',(.38,side*.34,.75),(.16,.40,.52),seatmat,.055);seat.rotation_euler.y=-.16
 cube('Head restraint',(.42,side*.34,1.025),(.13,.23,.14),seatmat,.04)
tube('Right-hand steering wheel',[(-.35,.34+.125*cos(2*pi*i/64),.82+.125*sin(2*pi*i/64)) for i in range(64)],.011,trim,True,2)
for a in [pi/2,7*pi/6,11*pi/6]:tube('Steering spoke',[(-.35,.34,.82),(-.35,.34+.115*cos(a),.82+.115*sin(a))],.008,trim)
cube('Centre tunnel',(.04,0,.48),(.68,.17,.19),black,.02)
cyl('Gear lever',(.02,0,.64),.010,.15,chrome,'Z',16);uv('Gear knob',(.02,0,.73),(.024,.024,.028),trim)
for dy in [-.30,.28]:tube('Windscreen wiper',[(xb+.013,dy-.16,zb+.014),(xb+.10,dy+.02,zb+.07),(xb+.15,dy+.18,zb+.10)],.003,trim)

def lettering(name,body,loc,size,sign,material=trim):
 cv=bpy.data.curves.new(name,'FONT');cv.body=body;cv.align_x='CENTER';cv.align_y='CENTER';cv.size=size;cv.extrude=.0002
 o=bpy.data.objects.new(name,cv);CAR.objects.link(o);o.location=loc;o.rotation_euler=(pi/2,0,sign*pi/2);o.data.materials.append(material)
for sign in [-1,1]:
 x=(front-.043 if sign<0 else rear+.049);z=.365 if FD else .405
 lettering('Plate main','07-07' if FD else '32-32',(x,0,z-.016),.043,sign)
 lettering('Plate header','RX-7' if FD else 'SKYLINE',(x,0,z+.039),.021,sign)
lettering('Rear model wordmark','RX-7' if FD else 'S K Y L I N E',(rear+.040,0,.69 if FD else .70),.030 if FD else .025,1,chrome if FD else trim)
if not FD:lettering('Rear GT-R emblem','GT-R',(rear+.043,.29,.79),.027,1,red)

# Bake exact approval geometry; no game import, startup or runtime changes here.
bpy.ops.object.select_all(action='DESELECT')
for o in CAR.objects:o.select_set(True)
bpy.context.view_layer.objects.active=body;bpy.ops.object.convert(target='MESH')
for o in CAR.objects:
 bpy.context.view_layer.objects.active=o
 for mod in list(o.modifiers):bpy.ops.object.modifier_apply(modifier=mod.name)
 # Wrap all nose details together around the top-view plan, including lamps.
 inv=o.matrix_world.inverted()
 for v in o.data.vertices:
  p=o.matrix_world@v.co
  if p.x<front+.50:
   fade=max(0,min(1,(front+.50-p.x)/.50));p.x+=(.15 if FD else .085)*(min(1,abs(p.y)/.88)**3)*fade
  if FD and p.x>rear-.40:
   fade=max(0,min(1,(p.x-rear+.40)/.40));p.x-=.085*(min(1,abs(p.y)/.88)**4)*fade
  v.co=inv@p
 o.data.update()
groups={}
for o in list(CAR.objects):groups.setdefault((o.get('assembly','Body'),o.data.materials[0].name),[]).append(o)
for (assembly,material),objects in groups.items():
 bpy.ops.object.select_all(action='DESELECT')
 for o in objects:o.select_set(True)
 bpy.context.view_layer.objects.active=objects[0]
 if len(objects)>1:bpy.ops.object.join()
 bpy.context.object.name=assembly+' / '+material
bpy.ops.object.select_all(action='DESELECT')
for o in CAR.objects:o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT+'/'+label+'.glb',export_format='GLB',use_selection=True,export_apply=True,export_yup=True)
bpy.ops.wm.save_as_mainfile(filepath=OUT+'/'+label+'.blend')
triangles=0
for o in CAR.objects:o.data.calc_loop_triangles();triangles+=len(o.data.loop_triangles)
info={'model':label,'status':'AWAITING OWNER APPROVAL — NOT IN GAME','triangles':triangles,'meshes':len(CAR.objects),'body_length_m':rear-front,'wheelbase_m':axles[1]-axles[0],'wheel_radius_m':radius,'scale':'Inferred from undimensioned supplied blueprint; not an engineering scan.','sha256':hashlib.sha256(open(OUT+'/'+label+'.glb','rb').read()).hexdigest()}
open(OUT+'/model-info.json','w').write(json.dumps(info,indent=2))

# All screenshots come from the exported model geometry.
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=64;scene.cycles.use_denoising=False
scene.render.resolution_x=1400;scene.render.resolution_y=880;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
world=bpy.data.worlds.new('Neutral studio');world.use_nodes=True;world.node_tree.nodes['Background'].inputs[0].default_value=(.19,.22,.27,1);world.node_tree.nodes['Background'].inputs[1].default_value=.45;scene.world=world
floor=mat('Studio floor',(.065,.077,.09),.1,.40)
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.005));bpy.context.object.data.materials.append(floor)
def area(loc,power,size,sy):
 bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.data.energy=power;o.data.shape='RECTANGLE';o.data.size=size;o.data.size_y=sy;o.rotation_euler=(Vector((0,0,.6))-o.location).to_track_quat('-Z','Y').to_euler()
area((-3,-4,6),1600,5,3);area((0,1,6),1500,5,1.5);area((5,1,4),1800,4,2.5);area((-5,3,2),900,4,3)
bpy.ops.object.camera_add();cam=bpy.context.object;scene.camera=cam;scene.view_settings.view_transform='AgX'
views={'front_three_quarter':((-6.4,-5.5,2.8),(0,0,.59),58),'rear_three_quarter':((6.3,-5.5,2.5),(0,0,.59),58),'side':((0,-8,.66),(0,0,.66),'ORTHO'),'front':((-8,0,.67),(0,0,.67),'ORTHO'),'rear':((8,0,.67),(0,0,.67),'ORTHO'),'top':((0,0,8),(0,0,0),'ORTHO')}
for name,(pos,target,lens) in views.items():
 if os.environ.get('REVIEW_VIEWS') and name not in os.environ['REVIEW_VIEWS'].split(','):continue
 cam.location=pos;cam.rotation_euler=(Vector(target)-cam.location).to_track_quat('-Z','Y').to_euler()
 cam.data.type='ORTHO' if lens=='ORTHO' else 'PERSP'
 if lens=='ORTHO':cam.data.ortho_scale=4.95 if name in ['side','top'] else 2.48
 else:cam.data.lens=lens
 scene.render.filepath=OUT+'/'+name+'.png';bpy.ops.render.render(write_still=True)
print('APPROVAL MODEL',json.dumps(info))
