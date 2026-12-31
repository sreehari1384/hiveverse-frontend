"""Original Blender honeybee model and turntable renderer for HiveVerse."""
import bpy, math, random, os
from mathutils import Vector
from math import sin,cos,pi,sqrt
random.seed(41)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def material(name,color,rough=.4,metal=0,alpha=1):
    m=bpy.data.materials.new(name);m.diffuse_color=(*color,alpha);m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal;p.inputs['Alpha'].default_value=alpha
    return m
violet=material('Satin violet chitin',(.26,.10,.43),.36,.12)
band=material('Deep plum abdominal stripes',(.045,.018,.085),.47,.06)
thorax=material('Velvet violet thorax',(.20,.075,.32),.55)
head=material('Purple head cuticle',(.105,.042,.17),.38)
eye=material('Dark compound eye',(.025,.012,.047),.23,.10)
# Subtle compound eye cell texture, with a real bump surface instead of cartoon pupils.
nodes=eye.node_tree.nodes;links=eye.node_tree.links
v=nodes.new('ShaderNodeTexVoronoi');v.inputs['Scale'].default_value=105
b=nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=.2;b.inputs['Distance'].default_value=.012
links.new(v.outputs['Distance'],b.inputs['Height']);links.new(b.outputs['Normal'],nodes.get('Principled BSDF').inputs['Normal'])
joint=material('Legs and antennae',(.082,.026,.13),.35)
tip=material('Fine violet joints',(.15,.045,.21),.42)
fur=[material('Setae '+str(i),c,.65) for i,c in enumerate([(.44,.28,.55),(.31,.16,.40),(.55,.40,.62),(.18,.09,.25)])]
vein=material('Dark lilac wing veins',(.36,.29,.46),.55,0,.85)
wing=material('Thin translucent wing membrane',(.72,.65,.84),.26,0,.26)
p=wing.node_tree.nodes.get('Principled BSDF');p.inputs['Coat Weight'].default_value=.25;p.inputs['Coat Roughness'].default_value=.15
# Mesh tools
def ellipsoid(name,loc,scale,mat):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=24,location=loc)
    o=bpy.context.object;o.name=name;o.scale=scale;o.data.materials.append(mat)
    for poly in o.data.polygons:poly.use_smooth=True
    return o
def tube(name,points,r,mat,cyc=False):
    cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='3D';cu.resolution_u=14;cu.bevel_depth=r;cu.bevel_resolution=3
    s=cu.splines.new('BEZIER');s.bezier_points.add(len(points)-1)
    for i,(bp,p) in enumerate(zip(s.bezier_points,points)):
        bp.co=p;bp.handle_left_type=bp.handle_right_type='AUTO'
    s.use_cyclic_u=cyc
    o=bpy.data.objects.new(name,cu);bpy.context.collection.objects.link(o);o.data.materials.append(mat);return o
def taper(name,a,b,r1,r2,mat):
    a,b=Vector(a),Vector(b);d=b-a
    bpy.ops.mesh.primitive_cone_add(vertices=14,radius1=r1,radius2=r2,depth=d.length,location=(a+b)/2)
    o=bpy.context.object;o.name=name;o.rotation_euler=d.to_track_quat('Z','Y').to_euler();o.data.materials.append(mat)
    for poly in o.data.polygons:poly.use_smooth=True
    return o
ellipsoid('Thorax',(0,0,.04),(.47,.57,.43),thorax)
ellipsoid('Head',(0,-.62,.07),(.38,.32,.34),head)
ellipsoid('Petiole',(0,.42,-.02),(.24,.25,.25),joint)
# Shaped abdomen with tapered tip and smoothly modelled segment borders.
N=64;M=56;verts=[];faces=[]
def abd(t,a):
    # head is toward -Y, tip toward +Y. A rounded front and tapered rear.
    radius=(sin(pi*t)**.62)*(.59-.16*t)*(1+.032*cos(t*2*pi*5))
    return (radius*cos(a),.34+1.55*t,-.07+radius*.82*sin(a)-.10*t)
for i in range(M+1):
    t=.001+.998*i/M
    for j in range(N):verts.append(abd(t,2*pi*j/N))
for i in range(M):
    for j in range(N):faces.append((i*N+j,i*N+(j+1)%N,(i+1)*N+(j+1)%N,(i+1)*N+j))
me=bpy.data.meshes.new('Segmented abdomen mesh');me.from_pydata(verts,[],faces);me.update()
o=bpy.data.objects.new('Striped tapered abdomen',me);bpy.context.collection.objects.link(o);me.materials.append(violet);me.materials.append(band)
for poly in me.polygons:
    t=(poly.index//N+.5)/M;poly.material_index=int((.04<t<.88) and ((t*5.6)%1>.59));poly.use_smooth=True
# Compound eyes: wrap around sides without human pupils.
for s in (-1,1):
    ob=ellipsoid('Compound eye',(s*.275,-.72,.13),(.15,.235,.245),eye)
    ob.rotation_euler[2]=-s*.25;ob.rotation_euler[1]=s*.21
    ellipsoid('Mandible',(s*.12,-.88,-.11),(.095,.12,.10),joint)
    pts=[(s*.14,-.81,.23),(s*.22,-1.03,.38),(s*.36,-1.36,.48),(s*.48,-1.55,.40)]
    tube('Bent antenna',pts,.026,joint);taper('Antennal terminal',pts[-2],pts[-1],.027,.015,tip)
# Two small ocellar structures.
for x,y,z in [(-.09,-.57,.367),(.09,-.57,.367),(0,-.69,.366)]:ellipsoid('Ocellus',(x,y,z),(.043,.043,.03),eye)
# Six articulated insect legs, each with coxa, femur, tibia and tarsal segments.
for s in (-1,1):
    for i,y in enumerate([-.34,-.01,.30]):
        reach=[.78,.91,.98][i];off=[-.43,.06,.52][i]
        a=(s*.28,y,-.19);b=(s*.51,y+off*.34,-.36);c=(s*reach,y+off*.57,-.21);d=(s*(reach+.12),y+off,-.55);e=(s*(reach+.17),y+off+.14,-.66)
        for j,(p,q,r1,r2) in enumerate([(a,b,.082,.065),(b,c,.072,.052),(c,d,.052,.028),(d,e,.023,.010)]):taper('Leg segment',p,q,r1,r2,joint if j<3 else tip)
        for p,r in [(b,.07),(c,.055),(d,.031)]:ellipsoid('Leg joint',p,(r,r,r),joint)
        taper('Tarsal claw',e,(e[0]-s*.05,e[1]+.07,e[2]-.035),.013,.003,joint)
# Make wings with bowed surfaces and distinct branching vein networks.
# coordinates are local (outward distance, distance along body); mirrored pairs.
def make_wing(s,hind=False):
    if hind:
        root=(s*.25,.20,.24);outline=[(0,0),(.50,.11),(.92,.41),(1.10,.71),(.97,.93),(.63,.79),(.22,.35)]
        lift=.13
    else:
        root=(s*.25,-.20,.36);outline=[(0,0),(.47,-.16),(1.02,-.04),(1.56,.30),(1.81,.65),(1.69,.88),(1.22,.85),(.75,.61),(.29,.25)]
        lift=.32
    def pos(u,v):return (root[0]+s*u,root[1]+v,root[2]+lift*u+.045*sin(pi*u/2)-.07*v)
    # Create filled shape, with curved border and slight membrane thickness.
    points=[pos(*p) for p in outline];center=tuple(sum(p[k] for p in points)/len(points) for k in range(3))
    vs=[center]+points;fs=[(0,1+i,1+(i+1)%len(points)) for i in range(len(points))]
    m=bpy.data.meshes.new('Membrane');m.from_pydata(vs,[],fs);m.update();ob=bpy.data.objects.new('Hindwing' if hind else 'Forewing',m);bpy.context.collection.objects.link(ob);m.materials.append(wing)
    solid=ob.modifiers.new('Membrane thickness','SOLIDIFY');solid.thickness=.005
    tube('Wing outline',points,.012 if not hind else .008,vein,True)
    if hind:
        paths=[[(0,0),(.45,.33),(.97,.93)],[(.45,.33),(.92,.41)],[(.67,.54),(.63,.79)]]
    else:
        paths=[[(0,0),(.43,.1),(.92,.29),(1.4,.58),(1.69,.88)],[(0,0),(.54,.34),(.75,.61)],[(.43,.1),(.47,-.16)],[(.92,.29),(1.02,-.04)],[(1.4,.58),(1.56,.30)],[(.92,.29),(1.22,.85)],[(.54,.34),(.92,.29)],[(1.4,.58),(1.81,.65)]]
    for path in paths:tube('Wing vein',[pos(*p) for p in path],.008 if not hind else .006,vein)
for s in (-1,1):make_wing(s,True);make_wing(s)
# Hundreds of fine tapered hairs modelled as a single mesh for each material.
# Fur follows the surface normals, with varied length and swept growth.
def hair_mesh(name,locations):
    vs=[];fs=[];cols=[]
    for p,n,length,col in locations:
        p=Vector(p);n=Vector(n).normalized();z=n;u=z.cross(Vector((0,0,1)))
        if u.length<.01:u=z.cross(Vector((1,0,0)))
        u.normalize();v=z.cross(u);r=random.uniform(.003,.006);j=len(vs)
        for a in (0,2*pi/3,4*pi/3):vs.append(p+r*(cos(a)*u+sin(a)*v))
        end=p+n*length+Vector((0,.33*length,-.10*length));vs.append(end)
        fs.extend([(j,j+1,j+3),(j+1,j+2,j+3),(j+2,j,j+3)]);cols.extend([col]*3)
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(vs,[],fs);mesh.update()
    o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o)
    for m in fur:mesh.materials.append(m)
    for poly,c in zip(mesh.polygons,cols):poly.material_index=c
loc=[]
for _ in range(2400):
    z=random.uniform(-1,1);a=random.random()*2*pi;r=sqrt(1-z*z);n=(r*cos(a),r*sin(a),z)
    p=(n[0]*.472,n[1]*.572,n[2]*.432+.04)
    loc.append((p,(n[0]/.47,n[1]/.57,n[2]/.43),random.uniform(.045,.105),random.randrange(4)))
for _ in range(1600):
    t=random.uniform(.055,.94);a=random.random()*2*pi
    p=abd(t,a);loc.append((p,(cos(a),(t-.5)*.55,sin(a)),random.uniform(.022,.061),random.randrange(4)))
hair_mesh('Fine thoracic and abdominal hairs',loc)
# Studio lighting and orthographic camera; transparent background.
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=64;scene.cycles.use_denoising=False
scene.render.resolution_x=360;scene.render.resolution_y=296;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA';scene.render.film_transparent=True
scene.world.color=(.45,.45,.45)
scene.view_settings.view_transform='AgX'
def area(name,loc,power,size,color):
    bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.name=name;o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.data.color=color;o.rotation_euler=(Vector((0,.2,0))-o.location).to_track_quat('-Z','Y').to_euler()
area('Large softbox',(-3,-4,6),700,5,(1,.93,1));area('Soft fill',(4,-2,3),440,4,(.82,.84,1));area('Wing rim light',(1,4,5),850,3,(.95,.88,1))
bpy.ops.object.camera_add();cam=bpy.context.object;cam.data.type='ORTHO';cam.data.ortho_scale=4.65;scene.camera=cam
def camera(deg):
    a=math.radians(deg);cam.location=(7*sin(a),-7*cos(a)+.17,4.93);cam.rotation_euler=(Vector((0,.24,.21))-cam.location).to_track_quat('-Z','Y').to_euler()
out=os.environ.get('BEE_OUTPUT','/tmp/hive-realbee-frames');os.makedirs(out,exist_ok=True)
camera(40);bpy.ops.wm.save_as_mainfile(filepath=os.path.join(out,'HiveVerse-Honeybee.blend'))
angles=[40+22.5*i for i in range(16)]
if os.getenv('BEE_SAMPLE'):angles=angles[:1]
for i,deg in enumerate(angles):
    camera(deg);scene.render.filepath=os.path.join(out,f'bee-{i:02}.png');bpy.ops.render.render(write_still=True)
