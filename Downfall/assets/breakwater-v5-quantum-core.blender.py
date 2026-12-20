# BREAKWATER // QUANTUM CORE — VERSION 5 DESIGN STUDY
# Blender 4.3+ | Run: blender --background --python breakwater-v5-quantum-core.py
# Outputs beside this script: breakwater-v5-quantum-core.blend + .png
# First-pass reconstruction from the recovered V5 design brief:
# faceted gunmetal hexagonal cage, suspended cyan crystal, orbital rings,
# tarnished bronze hardware, restrained amber service indicators.
import bpy, math, random
from mathutils import Vector
random.seed(27)

# Clean scene
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
for datablocks in (bpy.data.materials, bpy.data.curves, bpy.data.meshes):
    pass

def mat(name, color, metal=0.0, rough=.45, emission=None, strength=0):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*color,1); p.inputs['Metallic'].default_value=metal; p.inputs['Roughness'].default_value=rough
    if emission:
        p.inputs['Emission Color'].default_value=(*emission,1); p.inputs['Emission Strength'].default_value=strength
    # fine procedural surface variation for cast, handled metal
    if metal > .55:
        n=m.node_tree.nodes; l=m.node_tree.links
        tex=n.new('ShaderNodeTexNoise'); tex.inputs['Scale'].default_value=34; tex.inputs['Detail'].default_value=3
        bump=n.new('ShaderNodeBump'); bump.inputs['Strength'].default_value=.19; bump.inputs['Distance'].default_value=.035
        l.new(tex.outputs['Fac'],bump.inputs['Height']); l.new(bump.outputs['Normal'],p.inputs['Normal'])
    return m
steel=mat('V5 | oxidised gunmetal',(.075,.095,.096),.88,.36)
armour=mat('V5 | weathered blue-grey armour',(.16,.205,.21),.78,.48)
bronze=mat('V5 | tarnished bronze',(.34,.225,.115),.82,.4)
dark=mat('V5 | deep recess black',(.018,.026,.028),.66,.58)
copper=mat('V5 | exposed copper',(.42,.19,.075),.8,.38)
cyan=mat('V5 | contained cyan energy',(.012,.19,.22),.35,.2,(.015,.62,.72),2.4)
amber=mat('V5 | amber service lamps',(.45,.17,.025),.35,.25,(1,.22,.025),1.6)
crystal=mat('V5 | translucent cyan crystal',(.025,.34,.4),.32,.16,(.02,.22,.28),.55)
floor=mat('Studio | charcoal',(.018,.025,.027),.18,.8)

def bevel(o, amount=.04, seg=3):
    if amount:
        b=o.modifiers.new('Hand-finished bevels','BEVEL'); b.width=amount; b.segments=seg
        o.modifiers.new('Weighted corner normals','WEIGHTED_NORMAL')
    return o
def cube(name, loc, scale, material, b=.04, rot=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o=bpy.context.object; o.name=name; o.dimensions=scale
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); o.data.materials.append(material)
    if rot: o.rotation_euler=rot
    return bevel(o,b)
def cyl(name, loc, radius, depth, material, vertices=32, rot=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=loc)
    o=bpy.context.object; o.name=name; o.data.materials.append(material)
    if rot: o.rotation_euler=rot
    return bevel(o,.018,2)
def ico(name, loc, radius, material, subdivisions=2, scale=None):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=subdivisions,radius=radius,location=loc)
    o=bpy.context.object; o.name=name; o.data.materials.append(material)
    if scale: o.scale=scale
    return o
def rod(name,a,b,r,material,vertices=12):
    mid=(Vector(a)+Vector(b))/2; vec=Vector(b)-Vector(a)
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices,radius=r,depth=vec.length,location=mid)
    o=bpy.context.object; o.name=name; o.data.materials.append(material)
    o.rotation_euler=vec.to_track_quat('Z','Y').to_euler(); return bevel(o,.012,2)
def torus(name, major, minor, loc, rot, material, major_segments=96):
    bpy.ops.mesh.primitive_torus_add(major_segments=major_segments,minor_segments=12,location=loc,major_radius=major,minor_radius=minor)
    o=bpy.context.object; o.name=name; o.rotation_euler=rot; o.data.materials.append(material); return o
def text(body, loc, size, material, rot=(math.pi/2,0,0)):
    c=bpy.data.curves.new('Stamped lettering','FONT'); c.body=body; c.size=size; c.extrude=.001; c.align_x='CENTER'
    o=bpy.data.objects.new('Marking | '+body,c); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=rot; c.materials.append(material); return o

# Orientation: central vertical axis Z. Broad hexagonal reactor base.
cyl('Lower isolation plinth',(0,0,-1.78),2.28,.42,steel,64)
cyl('Bronze plinth gasket',(0,0,-1.53),2.17,.12,bronze,64)
cyl('Armoured lower drum',(0,0,-1.25),1.98,.55,armour,12)
cyl('Upper drum lip',(0,0,-.94),2.08,.12,steel,12)
# Segmented armour panels around the drum
for i in range(12):
    a=2*math.pi*i/12
    x,y=1.94*math.cos(a),1.94*math.sin(a)
    p=cube('Lower drum | replaceable armour tile',(x,y,-1.26),(.72,.17,.48),armour,.055,rot=(0,0,a+math.pi/2))
    cyl('Tile captive bolt',(x*1.055,y*1.055,-1.12),.052,.08,bronze,16,rot=(math.pi/2,0,a))
    cube('Tile amber status slit',(x*1.055,y*1.055,-1.39),(.19,.035,.035),amber,.01,rot=(0,0,a+math.pi/2))

# Hexagonal upper cage: six heavy uprights and cross braces.
R=1.78; z0=-.78; z1=1.72
verts=[]
for i in range(6):
    a=2*math.pi*i/6+math.pi/6
    verts.append((R*math.cos(a),R*math.sin(a)))
for i,(x,y) in enumerate(verts):
    # faceted corner stanchions
    rod('Hex cage | corner stanchion',(x,y,z0),(x,y,z1),.135,steel,8)
    ico('Hex cage | bronze corner cap',(x,y,z1),.19,bronze,1)
    # vertical inset armour strip
    rod('Hex cage | armour seam',(x*1.025,y*1.025,z0+.18),(x*1.025,y*1.025,z1-.2),.035,bronze,8)
    for z in (-.48,.05,.62,1.18):
        cyl('Corner stanchion | locking pin',(x*1.075,y*1.075,z),.045,.11,dark,16,rot=(math.pi/2,0,0))
for i in range(6):
    a=verts[i]; b=verts[(i+1)%6]
    rod('Hex cage | upper perimeter beam',(a[0],a[1],z1),(b[0],b[1],z1),.105,bronze,8)
    rod('Hex cage | lower perimeter beam',(a[0],a[1],z0),(b[0],b[1],z0),.09,steel,8)
    # angled side braces create engineered truss faces
    j=(i+1)%6
    rod('Hex cage | diagonal truss',(a[0],a[1],-.28),(b[0],b[1],1.15),.055,armour,8)

# Suspended faceted crystal core and its containment collar
cyl('Core lower magnetic socket',(0,0,-.69),.82,.22,dark,48)
torus('Lower containment coil',.73,.075,(0,0,-.49),(0,0,0),copper)
# elongated faceted crystal
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=1,location=(0,0,.48))
core=bpy.context.object; core.name='Suspended faceted quantum crystal'; core.scale=(.68,.68,1.13); core.data.materials.append(crystal)
# crystal internal luminous spine
cyl('Core | central energy spine',(0,0,.47),.12,1.78,cyan,32)
for z in (-.18,.12,.42,.72,1.02):
    torus('Core | magnetic levitation band',.54,.035,(0,0,z),(0,0,0),cyan,64)
cyl('Core upper magnetic socket',(0,0,1.48),.79,.2,dark,48)
torus('Upper containment coil',.72,.07,(0,0,1.35),(0,0,0),bronze)

# Two offset orbital rings around the cage, deliberately mechanical not neon tubes.
ring1=torus('Primary orbital race | segmented steel',2.42,.105,(0,0,.25),(math.radians(68),math.radians(14),math.radians(-12)),steel)
ring2=torus('Secondary orbital race | bronze',2.58,.055,(0,0,.22),(math.radians(68),math.radians(14),math.radians(-12)),bronze)
# Ring clamps and small cyan tracer inserts distributed around the primary ring.
for i in range(24):
    a=2*math.pi*i/24
    x=2.42*math.cos(a); y=2.42*math.sin(a)
    # small metallic blocks on a ring-like horizontal approximation, visible hardware detail
    cube('Orbital race | segmented clamp',(x,y,.24),(.16,.16,.12),bronze,.025,rot=(0,0,a))
    if i%3==0:
        ico('Orbital race | cyan locator',(x*1.045,y*1.045,.24),.045,cyan,1)

# External radial shock mounts and service modules
for i in range(6):
    a=2*math.pi*i/6+math.pi/6
    x,y=2.05*math.cos(a),2.05*math.sin(a)
    cube('Radial shock mount',(x,y,.08),(.55,.42,.7),steel,.06,rot=(0,0,a))
    cube('Shock mount | bronze face plate',(x*1.06,y*1.06,.1),(.32,.07,.42),bronze,.025,rot=(0,0,a))
    for z in (-.08,.26):
        cyl('Shock mount | bolt',(x*1.09,y*1.09,z),.055,.09,dark,16,rot=(math.pi/2,0,a))
    # amber inspection lamp
    ico('Service module | amber lamp',(x*1.12,y*1.12,.38),.065,amber,2)

# Visible cable conduits descending into the base
for i in range(6):
    a=2*math.pi*i/6
    x,y=1.34*math.cos(a),1.34*math.sin(a)
    rod('Power conduit | copper',(x,y,-.82),(x*.94,y*.94,-1.48),.065,copper,12)
    rod('Power conduit | protective sleeve',(x*1.035,y*1.035,-.9),(x*.97,y*.97,-1.42),.09,dark,12)

# Base service access, vent slots, stamped identifiers
for i in range(12):
    a=2*math.pi*i/12
    x,y=2.12*math.cos(a),2.12*math.sin(a)
    cube('Plinth | radial vent',(x,y,-1.77),(.18,.045,.045),dark,.012,rot=(0,0,a))
for i in range(6):
    a=2*math.pi*i/6
    x,y=2.29*math.cos(a),2.29*math.sin(a)
    cyl('Plinth | anchor bolt',(x,y,-1.55),.09,.12,bronze,20)
# Front-facing engraved serial plate
cube('Serial plate',(0,-2.08,-1.23),(1.05,.08,.32),dark,.035)
text('Q-05  /  QUANTUM CORE',(0,-2.13,-1.18),.105,bronze)
text('CONTAINMENT  //  V5',(0,-2.13,-1.29),.075,armour)

# Small physical wear marks: scattered dark chipped plates and exposed bronze nicks
for i in range(30):
    a=random.uniform(0,2*math.pi); z=random.uniform(-.65,1.55)
    x,y=1.79*math.cos(a),1.79*math.sin(a)
    ico('Surface wear | exposed metal nick',(x,y,z),random.uniform(.012,.028),bronze,1,scale=(1,.35,.55))

# Ground, camera and studio rig
cube('Studio ground',(0,0,-2.12),(200,200,.12),floor,.02)
def area(name, loc, power, color, size):
    bpy.ops.object.light_add(type='AREA',location=loc); l=bpy.context.object; l.name=name; l.data.energy=power; l.data.color=color; l.data.shape='DISK'; l.data.size=size
    l.rotation_euler=(Vector((0,0,0))-l.location).to_track_quat('-Z','Y').to_euler()
area('Large warm key',(-5,-7,7),1700,(1,.78,.56),6)
area('Cool steel rim',(5,3,5),2100,(.45,.72,.82),5)
area('Top softbox',(0,2,9),1300,(.82,.88,1),5)
area('Low bronze bounce',(-4,1,-.2),650,(1,.48,.2),3)
bpy.ops.object.camera_add(location=(7,-10,6.3)); cam=bpy.context.object; cam.name='Quantum Core | hero three-quarter camera'
cam.rotation_euler=(Vector((0,0,-.1))-cam.location).to_track_quat('-Z','Y').to_euler(); cam.data.lens=58; bpy.context.scene.camera=cam

scene=bpy.context.scene
scene.render.engine='BLENDER_EEVEE_NEXT'; scene.eevee.taa_render_samples=96
scene.render.resolution_x=1600; scene.render.resolution_y=1600; scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'; scene.render.filepath='//breakwater-v5-quantum-core.png'
scene.world.color=(.025,.035,.04); scene.view_settings.view_transform='AgX'
scene.render.image_settings.color_mode='RGBA'
# Select the assembly and save native Blender project before rendering.
bpy.ops.object.select_all(action='DESELECT')
for o in bpy.context.scene.objects:
    if 'Studio' not in o.name: o.select_set(True)
bpy.context.view_layer.objects.active=bpy.context.selected_objects[0]
bpy.ops.wm.save_as_mainfile(filepath='//breakwater-v5-quantum-core.blend')
bpy.ops.render.render(write_still=True)
