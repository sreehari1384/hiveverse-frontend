"""Render the animated fallback directly from HiveVerse's editable Blender model.
Run: blender -b HiveVerse-Honeybee.blend --python render-bee-flight.py
"""
import bpy, math, os
from mathutils import Matrix, Vector
scene=bpy.context.scene
scene.cycles.samples=24
scene.cycles.use_denoising=False
scene.render.resolution_x=320;scene.render.resolution_y=264
scene.camera.data.ortho_scale=5.35
wings=[]
for ob in scene.objects:
    if ob.type not in ('MESH','CURVE') or not ob.name.startswith(('Forewing','Hindwing','Wing outline','Wing vein')):continue
    # Mesh/curve geometry is located in world coordinates. Use a world-space
    # bounding-box centre to identify left/right wing parts.
    coords=[ob.matrix_world@Vector(v) for v in ob.bound_box]
    side=1 if sum(v.x for v in coords)>0 else -1
    wings.append((ob,ob.matrix_world.copy(),side))
assert len(wings)>20
out=os.environ.get('BEE_FLIGHT_OUTPUT','/tmp/hive-flight-frames')
os.makedirs(out,exist_ok=True)
for phase,angle in enumerate([0,.49,-.49]):
    for ob,original,side in wings:
        pivot=Vector((side*.25,0,.30))
        ob.matrix_world=Matrix.Translation(pivot)@Matrix.Rotation(-side*angle,4,'Y')@Matrix.Translation(-pivot)@original
    for i in range(1 if os.environ.get('BEE_ODD_ONLY') else 0,32,2 if os.environ.get('BEE_ODD_ONLY') else 1):
        a=math.radians(40+11.25*i);cam=scene.camera
        cam.location=(7*math.sin(a),-7*math.cos(a)+.17,4.93)
        cam.rotation_euler=(Vector((0,.24,.21))-cam.location).to_track_quat('-Z','Y').to_euler()
        scene.render.filepath=os.path.join(out,f'bee-{phase}-{i:02}.png')
        bpy.ops.render.render(write_still=True)
