# BREAKWATER // QUANTUM CORE — VERSION 5 DESIGN STUDY
# Blender 4.3+ | Run: blender --background --python breakwater-v5-quantum-core.py
# Outputs beside this script: breakwater-v5-quantum-core.blend + .png
# First-pass reconstruction from the recovered V5 design brief:
# faceted gunmetal hexagonal cage, suspended cyan crystal, orbital rings,
# tarnished bronze hardware, restrained amber service indicators.
import bpy, math, random, os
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

# VERSION 5 REFERENCE REBUILD
# Compact six-sided plinth, four articulated retaining arms, single steel collar,
# tall pointed blue crystal. The large orbital cage/rings from the earlier draft
# are deliberately removed: they are not present in the uploaded V5 reference.

# Low, broad hexagonal armoured plinth
cyl('Foundation | lower hex foot',(0,0,-1.72),1.62,.34,steel,6)
cyl('Foundation | bronze gasket',(0,0,-1.51),1.54,.10,bronze,6)
cyl('Foundation | recessed shoulder',(0,0,-1.34),1.43,.25,dark,6)
cyl('Foundation | upper mounting deck',(0,0,-1.18),1.32,.12,steel,12)
for i in range(6):
    a=2*math.pi*i/6+math.pi/6
    x,y=1.47*math.cos(a),1.47*math.sin(a)
    cube('Base | battered blue-grey armour facet',(x,y,-1.49),(.78,.19,.43),armour,.065,rot=(0,0,a+math.pi/2))
    cube('Base | inset service hatch',(x*1.075,y*1.075,-1.48),(.32,.035,.19),dark,.02,rot=(0,0,a+math.pi/2))
    for s in (-1,1):
        px=x+s*.25*math.cos(a+math.pi/2); py=y+s*.25*math.sin(a+math.pi/2)
        cyl('Base | captive bronze fastener',(px*1.08,py*1.08,-1.34),.043,.07,bronze,6,rot=(math.pi/2,0,a))
    if i in (0,2,4):
        cube('Base | worn ochre paint mark',(x*1.08,y*1.08,-1.66),(.29,.035,.055),bronze,.01,rot=(0,0,a+math.pi/2))
    if i in (0,2):
        cube('Base | cyan status window',(x*1.09,y*1.09,-1.49),(.23,.045,.08),cyan,.015,rot=(0,0,a+math.pi/2))

# Central socket and tall, sharply pointed six-facet crystal.
cyl('Crystal socket | recessed well',(0,0,-.99),.82,.20,dark,48)
cyl('Crystal socket | machined bronze lip',(0,0,-.84),.76,.09,bronze,48)
torus('Crystal socket | lower seal',.68,.05,(0,0,-.76),(0,0,0),steel,64)
crystal_verts=[]
crystal_rings=[(-.70,.34),(-.43,.46),(.65,.39),(1.10,.20),(1.43,.018)]
for z,rad in crystal_rings:
    for j in range(6):
        a=2*math.pi*j/6+math.pi/6
        crystal_verts.append((rad*math.cos(a),rad*math.sin(a),z))
crystal_faces=[]
for ri in range(len(crystal_rings)-1):
    for j in range(6):
        a=ri*6+j; b=ri*6+(j+1)%6
        crystal_faces.append((a,b,b+6,a+6))
crystal_faces.append(tuple(range((len(crystal_rings)-1)*6,len(crystal_rings)*6)))
mesh=bpy.data.meshes.new('V5 crystal | tapered six-sided cut')
mesh.from_pydata(crystal_verts,[],crystal_faces); mesh.materials.append(crystal)
core=bpy.data.objects.new('Quantum crystal | pointed V5',mesh); bpy.context.collection.objects.link(core)
bevel(core,.012,1)
cyl('Crystal | restrained internal cyan filament',(0,0,.02),.045,1.42,cyan,20)
for z in (-.54,-.35):
    torus('Crystal | subtle levitation trace',.48,.022,(0,0,z),(0,0,0),cyan,64)

# Single heavy horizontal retaining collar, crossing the lower crystal.
torus('Main retaining collar | brushed steel',.91,.105,(0,0,-.10),(0,0,0),steel,96)
torus('Main retaining collar | bronze inner lip',.83,.032,(0,0,-.10),(0,0,0),bronze,96)
for i in range(12):
    a=2*math.pi*i/12
    x,y=.91*math.cos(a),.91*math.sin(a)
    cube('Collar | individual clamp segment',(x,y,-.10),(.22,.15,.17),armour,.03,rot=(0,0,a+math.pi/2))
    if i%2==0:
        cyl('Collar | exposed hex bolt',(x*1.08,y*1.08,-.10),.043,.06,bronze,6,rot=(math.pi/2,0,a))

# Four substantial articulated arms around the crystal. Each has a bolted
# foot on the plinth, an angled link, a chunky knuckle and a hooked upper jaw.
for i in range(4):
    a=2*math.pi*i/4+math.pi/4
    ux,uy=math.cos(a),math.sin(a)
    px,py=1.08*ux,1.08*uy
    # Heavy foot block mounted to the plinth shoulder
    cube('Retaining arm %02d | foot casting'%i,(px,py,-.98),(.48,.42,.42),steel,.065,rot=(0,0,a))
    cube('Retaining arm %02d | bronze foot plate'%i,(px*1.06,py*1.06,-.91),(.34,.07,.25),bronze,.025,rot=(0,0,a))
    for s in (-1,1):
        cyl('Retaining arm %02d | foot bolt'%i,(px+s*.13*math.cos(a+math.pi/2),py+s*.13*math.sin(a+math.pi/2),-.78),.052,.075,dark,12)
    # Angled arm rising outwards then leaning back toward the crystal
    lower=(1.28*ux,1.28*uy,-.77)
    upper=(1.16*ux,1.16*uy,.72)
    rod('Retaining arm %02d | main forged strut'%i,lower,upper,.145,armour,8)
    rod('Retaining arm %02d | bronze edge rail'%i,(1.39*ux,1.39*uy,-.66),(1.27*ux,1.27*uy,.66),.045,bronze,8)
    # articulated mid-joint and top knuckle
    ico('Retaining arm %02d | lower pivot'%i,lower,.20,bronze,1)
    cube('Retaining arm %02d | upper knuckle'%i,(1.16*ux,1.16*uy,.69),(.38,.34,.36),steel,.055,rot=(0,0,a))
    cyl('Retaining arm %02d | pivot pin'%i,(1.16*ux*1.09,1.16*uy*1.09,.69),.09,.10,bronze,16,rot=(math.pi/2,0,a))
    # inward-curving jaw terminates above the collar
    rod('Retaining arm %02d | inward gripping jaw'%i,(1.16*ux,1.16*uy,.70),(.79*ux,.79*uy,.48),.115,steel,8)
    cube('Retaining arm %02d | jaw contact shoe'%i,(.78*ux,.78*uy,.47),(.28,.22,.18),bronze,.035,rot=(0,0,a))
    cube('Retaining arm %02d | cyan inspection insert'%i,(1.29*ux,1.29*uy,.12),(.055,.045,.28),cyan,.012,rot=(0,0,a))
    for z in (-.48,.18):
        cyl('Retaining arm %02d | locking pin'%i,(1.31*ux,1.31*uy,z),.052,.08,dark,12,rot=(math.pi/2,0,a))

# Small exposed service hardware around the base: vents, anchors and access plate.
for i in range(12):
    a=2*math.pi*i/12
    x,y=1.56*math.cos(a),1.56*math.sin(a)
    cube('Plinth | radial cooling slot',(x,y,-1.70),(.17,.04,.035),dark,.008,rot=(0,0,a))
for i in range(6):
    a=2*math.pi*i/6
    x,y=1.60*math.cos(a),1.60*math.sin(a)
    cyl('Plinth | anchor bolt',(x,y,-1.52),.075,.10,bronze,12)
cube('Serial plate',(0,-1.64,-1.31),(.92,.07,.26),dark,.025)
text('Q-05  /  QUANTUM CORE',(0,-1.68,-1.27),.082,bronze)
text('CONTAINMENT  //  V5',(0,-1.68,-1.36),.062,armour)

# Irregular small exposed-metal nicks on the armoured feet and support struts.
for i in range(26):
    a=random.uniform(0,2*math.pi); z=random.uniform(-1.62,-1.22)
    x,y=1.49*math.cos(a),1.49*math.sin(a)
    ico('Paint loss | exposed bronze nick',(x,y,z),random.uniform(.012,.026),bronze,1,scale=(1,.35,.55))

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
scene.render.engine='CYCLES'; scene.cycles.samples=32
scene.render.resolution_x=1600; scene.render.resolution_y=1600; scene.render.resolution_percentage=100
OUT_DIR = os.path.dirname(os.path.abspath(__file__))
scene.render.image_settings.file_format='PNG'; scene.render.filepath=os.path.join(OUT_DIR, 'breakwater-v5-quantum-core.png')
scene.world.color=(.025,.035,.04); scene.view_settings.view_transform='AgX'
scene.render.image_settings.color_mode='RGBA'
# Select the assembly and save native Blender project before rendering.
bpy.ops.object.select_all(action='DESELECT')
for o in bpy.context.scene.objects:
    if 'Studio' not in o.name: o.select_set(True)
bpy.context.view_layer.objects.active=bpy.context.selected_objects[0]
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT_DIR, 'breakwater-v5-quantum-core.blend'))
bpy.ops.render.render(write_still=True)

# Render pipeline trigger: source aligned to uploaded Version 5 reference sheet.
