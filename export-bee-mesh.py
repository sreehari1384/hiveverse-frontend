"""Export the original Blender honeybee as a small indexed mesh for the WebGL viewer."""
import bpy, math, struct, json, gzip, os
from collections import defaultdict
from mathutils import Vector
# Convert evaluated geometry to one indexed primitive per opaque material. Wings are kept
# separate for back-to-front transparency sorting. Coordinates are quantized integers.
deps=bpy.context.evaluated_depsgraph_get()
groups={}
for ob in bpy.context.scene.objects:
    if ob.type not in ('MESH','CURVE'):continue
    ev=ob.evaluated_get(deps);mesh=ev.to_mesh();mesh.calc_loop_triangles()
    mat3=ob.matrix_world.to_3x3();normalmat=mat3.inverted().transposed()
    cs=mesh.corner_normals
    wing_side='right' if sum((ob.matrix_world@Vector(v)).x for v in ob.bound_box)>0 else 'left'
    for tri in mesh.loop_triangles:
        poly=mesh.polygons[tri.polygon_index]
        mat=mesh.materials[poly.material_index] if len(mesh.materials) else None
        if not mat:continue
        rgba=list(mat.diffuse_color)
        key=(mat.name,wing_side if 'wing' in mat.name.lower() else ob.name if rgba[3]<.99 else '')
        if key not in groups:groups[key]={'mat':mat,'vertices':[],'keys':{},'indices':[]}
        group=groups[key]
        for loop in tri.loops:
            v=mesh.vertices[mesh.loops[loop].vertex_index]
            p=ob.matrix_world@v.co; n=(normalmat@cs[loop].vector).normalized()
            q=tuple(round(float(x)*10000) for x in p)+tuple(round(float(x)*127) for x in n)
            if q not in group['keys']:
                group['keys'][q]=len(group['vertices']);group['vertices'].append(q)
            group['indices'].append(group['keys'][q])
    ev.to_mesh_clear()
header=[];payload=bytearray()
for (name,part),group in groups.items():
    vs=group['vertices'];ix=group['indices'];mat=group['mat'];p=mat.node_tree.nodes.get('Principled BSDF')
    if len(vs)>65535:raise ValueError((name,len(vs)))
    center=[sum(v[j] for v in vs)/len(vs)/10000 for j in range(3)]
    off=len(payload)
    for v in vs:payload+=struct.pack('<hhhbbbB',*v,0)
    io=len(payload)
    payload+=struct.pack('<'+'H'*len(ix),*ix)
    # groups always end on a 2-byte offset for typed-array alignment.
    header.append({'name':name,'rgba':list(mat.diffuse_color),'rough':float(p.inputs['Roughness'].default_value),'metal':float(p.inputs['Metallic'].default_value),'center':center,'vertexOffset':off,'vertexCount':len(vs),'indexOffset':io,'indexCount':len(ix)})
    print(name,part,len(vs),len(ix)//3)
raw=json.dumps(header,separators=(',',':')).encode()
pad=(-len(raw))%4
data=struct.pack('<I',len(raw)+pad)+raw+b' '*pad+payload
with gzip.open(os.path.join(os.getcwd(),'bee-mesh.bin.gz'),'wb',compresslevel=9) as f:f.write(data)
print('Model mesh:',len(data),'bytes, compressed:',os.path.getsize('bee-mesh.bin.gz'))
