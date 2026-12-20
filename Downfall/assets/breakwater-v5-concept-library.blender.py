# BREAKWATER V5 // CONCEPT LIBRARY
# 20 standalone, named Blender concept assets: 5 hangars, 5 districts,
# 5 ships and 5 navigation hardware concepts. Built to match the uploaded
# Quantum Core V5 finish: worn gunmetal, blue-grey armour, tarnished bronze,
# scratched paint, dark recesses and restrained cyan/amber indicators.
import bpy, math, os, random
from mathutils import Vector
random.seed(505)

OUT=os.path.dirname(os.path.abspath(__file__))
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)

def material(name, color, metal=.7, rough=.42, emission=None, strength=0):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
    p=m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value=(*color,1); p.inputs["Metallic"].default_value=metal; p.inputs["Roughness"].default_value=rough
    if emission:
        p.inputs["Emission Color"].default_value=(*emission,1); p.inputs["Emission Strength"].default_value=strength
    n=m.node_tree.nodes; links=m.node_tree.links
    noise=n.new("ShaderNodeTexNoise"); noise.inputs["Scale"].default_value=42; noise.inputs["Detail"].default_value=3
    bump=n.new("ShaderNodeBump"); bump.inputs["Strength"].default_value=.22; bump.inputs["Distance"].default_value=.025
    links.new(noise.outputs["Fac"],bump.inputs["Height"]); links.new(bump.outputs["Normal"],p.inputs["Normal"])
    return m
STEEL=material("V5 / oxidised gunmetal",(.065,.082,.083),.9,.38)
ARMOUR=material("V5 / battered blue-grey armour",(.17,.21,.215),.78,.48)
OLIVE=material("V5 / faded field paint",(.19,.205,.17),.68,.57)
BRONZE=material("V5 / tarnished bronze",(.36,.245,.13),.83,.4)
DARK=material("V5 / deep recess",(.012,.02,.021),.55,.64)
CYAN=material("V5 / restrained cyan glass",(.012,.17,.19),.38,.22,(.015,.48,.55),1.5)
AMBER=material("V5 / amber warning lamps",(.38,.13,.025),.35,.25,(.9,.19,.018),1.2)
FLOOR=material("Studio / charcoal",(.018,.024,.023),.15,.85)

def bevel(o,w=.04):
    if w:
        b=o.modifiers.new("Worn machined edges","BEVEL"); b.width=w; b.segments=3
        o.modifiers.new("Weighted corner normals","WEIGHTED_NORMAL")
    return o
def box(name,loc,scale,mat,rot=0,b=.04):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc); o=bpy.context.object; o.name=name; o.dimensions=scale
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); o.rotation_euler[2]=rot; o.data.materials.append(mat); return bevel(o,b)
def cyl(name,loc,r,depth,mat,verts=12,axis="Z"):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts,radius=r,depth=depth,location=loc); o=bpy.context.object; o.name=name; o.data.materials.append(mat)
    if axis=="Y": o.rotation_euler[0]=math.pi/2
    if axis=="X": o.rotation_euler[1]=math.pi/2
    return bevel(o,.018)
def rod(name,a,b,r,mat,verts=10):
    mid=(Vector(a)+Vector(b))/2; v=Vector(b)-Vector(a)
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts,radius=r,depth=v.length,location=mid); o=bpy.context.object; o.name=name; o.data.materials.append(mat); o.rotation_euler=v.to_track_quat("Z","Y").to_euler(); return bevel(o,.014)
def torus(name,loc,major,minor,mat,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_segments=48,minor_segments=8,major_radius=major,minor_radius=minor,location=loc); o=bpy.context.object; o.name=name; o.rotation_euler=rot; o.data.materials.append(mat); return o
def ico(name,loc,r,mat,scale=None):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=r,location=loc); o=bpy.context.object; o.name=name; o.data.materials.append(mat)
    if scale:o.scale=scale
    return o
def roof(name,x,y,z,w,d,h,mat,kind=0):
    if kind==0: # pitched military roof
        box(name+" / roof spine",(x,y,z+h*.72),(w*.82,d*.45,.18),STEEL)
        for s in (-1,1):
            rod(name+" / roof slope",(x,y+s*d*.42,z+h*.55),(x,y,z+h*.82),.11,mat)
    elif kind==1:
        for i in range(4):
            box(name+" / roof armour rib",(x-w*.36+i*w*.24,y,z+h),(w*.09,d*.9,.13),BRONZE,.0)
    else:
        box(name+" / roof deck",(x,y,z+h),(w*.96,d*.94,.16),mat)
        for i in range(3):
            box(name+" / vent",(x-w*.25+i*w*.25,y,z+h+.11),(w*.1,d*.55,.07),DARK)
def details(name,x,y,z,w,d):
    for sx in (-1,1):
        for sy in (-1,1):
            cyl(name+" / anchor bolt",(x+sx*w*.43,y+sy*d*.43,z),.055,.08,BRONZE,8)
    for i in range(5):
        box(name+" / cyan status slit",(x-w*.34+i*w*.17,y-d*.505,z+.15),(w*.065,.025,.055),CYAN,.0)

def hangar(kind,x):
    n=["H01 Bastion shutter bay","H02 Arched repair shed","H03 Split-wing carrier","H04 Heavy deck hangar","H05 Modular fortress hangar"][kind]
    w=2.65; d=2.0; h=[1.8,2.25,1.65,2.0,2.35][kind]
    box(n+" / foundation",(x,0,.18),(w+.35,d+.35,.36),STEEL)
    box(n+" / bronze gasket",(x,0,.39),(w+.2,d+.2,.09),BRONZE)
    box(n+" / main shell",(x,0,.39+h/2),(w,d,h),ARMOUR if kind%2==0 else OLIVE)
    # deep, oversized entrance and segmented shutter
    box(n+" / black shutter recess",(x,-d/2-.015,.42+h*.34),(w*.63,.07,h*.62),DARK)
    if kind==0:
        for i in range(8): box(n+" / shutter slat",(x,-d/2-.07,.48+i*h*.075),(w*.58,.07,.065),STEEL)
        for sx in (-1,1): box(n+" / reinforced jamb",(x+sx*w*.37,-d/2-.1,.45+h*.33),(.16,.18,h*.72),BRONZE)
    elif kind==1:
        torus(n+" / arch frame",(x,-d/2,.53+h*.35),.78,.12,BRONZE,(math.pi/2,0,0))
        box(n+" / lower gate",(x,-d/2-.08,.72),(1.55,.08,.55),STEEL)
    elif kind==2:
        for sx in (-1,1):
            box(n+" / wing buttress",(x+sx*w*.42,0,.55),(.42,d*1.02,.8),STEEL)
            rod(n+" / wing brace",(x+sx*.9,-.7,.95),(x+sx*1.25,.55,1.7),.1,BRONZE)
        box(n+" / central shutter",(x,-d/2-.08,.95),(1.1,.08,1.1),DARK)
    elif kind==3:
        for sx in (-1,1):
            box(n+" / engine-side pod",(x+sx*1.12,.05,.95),(.48,1.35,1.3),STEEL)
            for j in range(3): cyl(n+" / exhaust",(x+sx*1.12,-.2+j*.25,.7),.09,.08,CYAN,12,"Y")
        box(n+" / armoured door",(x,-d/2-.08,.95),(1.3,.08,1.1),OLIVE)
    else:
        for sx in (-1,1):
            box(n+" / tower",(x+sx*1.08,0,1.15),(.48,1.55,2.0),STEEL)
            box(n+" / tower cap",(x+sx*1.08,0,2.2),(.62,1.7,.16),BRONZE)
        box(n+" / blast gate",(x,-d/2-.08,1.05),(1.35,.08,1.35),DARK)
    roof(n,x,0,.39+h,w,d,h*.0,ARMOUR,kind%3)
    for sx in (-1,1):
        box(n+" / corner armour",(x+sx*1.23,-.82,.72),(.22,.2,.7),BRONZE)
        for j in range(3): cyl(n+" / warning lamp",(x+sx*1.23,-.94,1.3+j*.16),.045,.04,AMBER,10,"Y")
    details(n,x,0,.27,w,d)
    # exposed conduit
    rod(n+" / service conduit",(x-w*.4,d*.51,.7),(x+w*.4,d*.51,.7),.035,BRONZE)

def district(kind,x):
    n=["D01 Command Heart","D02 Foundry Bastion","D03 Signal Citadel","D04 Siege Keep","D05 Blackwater Relay Fort"][kind]
    w=2.35; d=2.1
    box(n+" / fortified plinth",(x,0,.2),(3.0,2.75,.4),STEEL)
    box(n+" / bronze perimeter",(x,0,.43),(2.8,2.55,.09),BRONZE)
    # central heart tower with variant silhouettes
    heights=[2.35,1.85,2.7,2.15,2.45]; h=heights[kind]
    box(n+" / command mass",(x,0,.48+h/2),(w,d,h),ARMOUR)
    if kind==0:
        box(n+" / crown deck",(x,0,2.75),(2.15,1.9,.24),STEEL)
        for sx in (-1,1): box(n+" / guard tower",(x+sx*1.12,0,1.15),(.48,1.65,1.7),OLIVE)
        box(n+" / command slit",(x,-1.08,1.5),(1.25,.04,.18),CYAN,.0)
    elif kind==1:
        for i in range(3):
            cyl(n+" / foundry stack",(x-0.7+i*.7,.15,2.2),.19,.95,STEEL,12)
            torus(n+" / stack collar",(x-.7+i*.7,.15,2.55),.2,.035,BRONZE)
        box(n+" / furnace mouth",(x,-1.08,1.0),(1.05,.05,.62),AMBER,.0)
    elif kind==2:
        cyl(n+" / radar drum",(x,0,2.45),.72,.3,STEEL,12)
        rod(n+" / mast",(x,0,2.5),(x,0,3.7),.055,BRONZE)
        for z in (3.05,3.42): torus(n+" / signal ring",(x,0,z),.48,.035,CYAN)
        for sx in (-1,1): box(n+" / buttress",(x+sx*1.1,0,1.0),(.35,2.0,1.55),STEEL)
    elif kind==3:
        for sx in (-1,1):
            box(n+" / siege tower",(x+sx*1.0,0,1.35),(.55,2.0,2.25),STEEL)
            rod(n+" / gun barrel",(x+sx*1.0,-.95,1.3),(x+sx*1.0,-1.65,1.3),.11,DARK)
        box(n+" / command bridge",(x,0,2.0),(1.5,1.4,.45),BRONZE)
    else:
        for sx in (-1,1):
            box(n+" / relay wing",(x+sx*1.18,0,1.15),(.55,2.0,1.65),OLIVE)
            torus(n+" / dish mount",(x+sx*1.18,0,2.15),.38,.06,BRONZE,(math.pi/3,0,0))
        rod(n+" / aerial",(x,0,2.4),(x,0,3.55),.045,CYAN)
    box(n+" / access gate",(x,-1.12,.85),(1.0,.08,.72),DARK)
    for sx in (-1,1):
        box(n+" / outer bastion",(x+sx*1.38,-.15,.72),(.3,1.8,.9),STEEL)
        cyl(n+" / beacon",(x+sx*1.38,-.15,1.25),.07,.12,AMBER)
    details(n,x,0,.25,2.7,2.4)

def ship(kind,x):
    n=["S01 Breaker corvette","S02 Atlas heavy hauler","S03 Wraith interceptor","S04 Siege-line cruiser","S05 Ghostlight scout cutter"][kind]
    # Longitudinal axis is Y; bow points toward camera (-Y).
    lengths=[3.5,3.2,3.1,4.1,2.8]; widths=[1.35,1.8,1.5,2.0,1.05]
    L=lengths[kind]; W=widths[kind]
    box(n+" / keel",(x,0,.55),(W*.56,L,.34),STEEL)
    # tapered bow and stern hull wedges built from stacked armour sections
    for i in range(5):
        yy=-L*.38+i*L*.19
        ww=W*(.28+.72*math.sin((i+1)*math.pi/6))
        box(n+" / hull armour plate",(x,yy,.72),(ww,.68,.32),ARMOUR if i%2==0 else OLIVE)
        box(n+" / bronze seam",(x,yy-.34,.55),(ww*.82,.035,.045),BRONZE,.0)
    box(n+" / command bridge",(x,-.15,1.0),(W*.55,.8,.42),DARK)
    box(n+" / canopy glass",(x,-.2,1.23),(W*.38,.55,.07),CYAN,.015)
    if kind==0: # broad corvette fins
        for sx in (-1,1):
            rod(n+" / swept wing",(x+sx*.28,-.1,.62),(x+sx*W*.95,.85,.52),.12,STEEL)
            box(n+" / wing plate",(x+sx*W*.68,.6,.53),(W*.72,1.05,.16),ARMOUR,rot=sx*.15)
            cyl(n+" / engine bell",(x+sx*.36,L*.48,.63),.23,.48,DARK,16)
    elif kind==1:
        for sx in (-1,1):
            box(n+" / cargo pod",(x+sx*.62,.35,.75),(.65,1.75,.72),OLIVE)
            for j in range(3): box(n+" / cargo rib",(x+sx*.62,-.35+j*.55,1.13),(.69,.08,.08),BRONZE)
            cyl(n+" / thruster",(x+sx*.62,L*.48,.72),.22,.4,CYAN,16)
    elif kind==2:
        for sx in (-1,1):
            box(n+" / swept blade wing",(x+sx*.65,.05,.58),(.22,1.8,.12),STEEL,rot=sx*.22)
            rod(n+" / blade spar",(x+sx*.68,-.72,.61),(x+sx*1.18,.8,.53),.075,BRONZE)
        ico(n+" / nose sensor",(x,-L*.52,.65),.16,CYAN,(.6,.6,1.2))
    elif kind==3:
        for sx in (-1,1):
            box(n+" / broad armour wing",(x+sx*.75,.25,.57),(.82,2.3,.24),STEEL,rot=sx*.12)
            for j in range(2): rod(n+" / siege cannon",(x+sx*.8,-.5+j*.35,.76),(x+sx*.8,-1.55+j*.35,.76),.09,DARK)
            cyl(n+" / heavy drive",(x+sx*.42,L*.48,.67),.29,.52,BRONZE,16)
    else:
        for sx in (-1,1):
            box(n+" / stealth wing",(x+sx*.53,.28,.55),(.62,1.3,.1),OLIVE,rot=sx*.35)
            box(n+" / cyan running light",(x+sx*.7,.25,.62),(.055,.75,.035),CYAN,.0)
        rod(n+" / dorsal antenna",(x,0,1.0),(x,.55,1.55),.035,BRONZE)
    for sx in (-1,1):
        for yy in (-.55,.25): cyl(n+" / side thruster",(x+sx*W*.48,yy,.65),.11,.14,CYAN,12,"X")
    box(n+" / deck plate",(x,.5,.92),(W*.52,.55,.055),BRONZE,.015)

def nav(kind,x):
    n=["N01 Command shield key","N02 Operations dial","N03 Crew identity plate","N04 Alliance signal key","N05 Event beacon key"][kind]
    w=1.9
    # Compact piece of machined UI hardware, not a flat pictogram.
    box(n+" / lower carrier",(x,0,.2),(w,1.55,.4),STEEL)
    box(n+" / bronze gasket",(x,0,.43),(w-.12,1.42,.08),BRONZE)
    box(n+" / armour face",(x,0,.53),(w-.22,1.32,.18),ARMOUR if kind%2==0 else OLIVE)
    box(n+" / recessed display",(x,-.05,.65),(1.05,.78,.06),DARK)
    box(n+" / cyan instrument glass",(x,-.05,.69),(.86,.58,.035),CYAN,.01)
    # Five different physical insignia silhouettes above the glass
    if kind==0:
        ico(n+" / shield crest",(x,.48,.78),.34,BRONZE,(.85,.22,1.0))
        box(n+" / shield inset",(x,.48,.86),(.25,.04,.36),DARK,.01)
    elif kind==1:
        torus(n+" / rotary dial",(x,.48,.78),.28,.07,BRONZE)
        rod(n+" / dial pointer",(x,.48,.82),(x+.16,.63,.82),.035,CYAN)
        for a in range(8):
            ang=math.tau*a/8
            cyl(n+" / dial marker",(x+.39*math.cos(ang),.48+.39*math.sin(ang),.75),.035,.04,AMBER)
    elif kind==2:
        cyl(n+" / identity medallion",(x,.48,.79),.32,.11,BRONZE,8)
        ico(n+" / operator bust",(x,.48,.9),.18,ARMOUR,(.7,.55,1.1))
        box(n+" / lower name strip",(x,.48,.94),(.48,.08,.035),CYAN,.0)
    elif kind==3:
        for sx in (-1,1):
            torus(n+" / signal port",(x+sx*.2,.48,.79),.17,.04,CYAN)
        rod(n+" / bridge",(x-.2,.48,.8),(x+.2,.48,.8),.045,BRONZE)
        for yy in (.22,.74): cyl(n+" / connector pin",(x,yy,.78),.07,.09,BRONZE,8)
    else:
        ico(n+" / event beacon",(x,.48,.83),.33,BRONZE,(.8,.8,1.2))
        cyl(n+" / beacon lens",(x,.48,1.12),.12,.08,AMBER,12)
        for sx in (-1,1): rod(n+" / beacon guard",(x+sx*.35,.48,.65),(x+sx*.22,.48,1.08),.045,STEEL)
    for sx in (-1,1):
        for sy in (-1,1): cyl(n+" / captive fastener",(x+sx*.78,sy*.57,.66),.065,.07,BRONZE,8)
    for i in range(4): box(n+" / lower indicator",(x-.42+i*.28,-.61,.66),(.13,.035,.025),CYAN if i==kind%4 else DARK,.0)

# category builders
builders=[hangar,district,ship,nav]
categories=["hangars","districts","ships","navigation"]
names=[
["01 Bastion Shutter","02 Arched Repair","03 Split-Wing Carrier","04 Heavy Deck","05 Modular Fortress"],
["01 Command Heart","02 Foundry Bastion","03 Signal Citadel","04 Siege Keep","05 Blackwater Relay"],
["01 Breaker Corvette","02 Atlas Hauler","03 Wraith Interceptor","04 Siege-Line Cruiser","05 Ghostlight Cutter"],
["01 Command Shield","02 Operations Dial","03 Crew Identity","04 Alliance Signal","05 Event Beacon"]
]
# Keep the entire 20-piece assembly in one native scene. Render four isolated boards.
collections={}
for ci,cat in enumerate(categories):
    col=bpy.data.collections.new("BREAKWATER V5 / "+cat.upper()); bpy.context.scene.collection.children.link(col); collections[cat]=col
    for i in range(5):
        before=set(bpy.data.objects)
        builders[ci](i,(-8+i*4))
        created=set(bpy.data.objects)-before
        for o in created:
            for c in list(o.users_collection): c.objects.unlink(o)
            col.objects.link(o)

# studio floor and lighting
floor=box("Studio floor",(0,0,-.08),(24,7,.12),FLOOR,.02)
def area(name,loc,power,color,size):
    bpy.ops.object.light_add(type="AREA",location=loc); l=bpy.context.object; l.name=name; l.data.energy=power; l.data.color=color; l.data.shape="DISK"; l.data.size=size
    l.rotation_euler=(Vector((0,0,.7))-l.location).to_track_quat("-Z","Y").to_euler()
area("Warm key",(-5,-7,9),2300,(1,.78,.57),7)
area("Cool rim",(6,4,7),2600,(.48,.7,.78),6)
area("Top softbox",(0,1,11),1600,(.85,.9,1),6)
area("Bronze bounce",(-7,0,2),650,(1,.48,.22),4)
scene=bpy.context.scene
scene.render.engine="CYCLES"; scene.cycles.samples=20
scene.render.resolution_x=2600; scene.render.resolution_y=1000; scene.render.resolution_percentage=100
scene.render.image_settings.file_format="PNG"; scene.render.image_settings.color_mode="RGBA"
scene.world.color=(.025,.033,.034); scene.view_settings.view_transform="AgX"
bpy.ops.object.camera_add(location=(0,-16,10.5)); cam=bpy.context.object; cam.name="V5 concept board camera"; cam.rotation_euler=(Vector((0,0,.7))-cam.location).to_track_quat("-Z","Y").to_euler(); cam.data.type="ORTHO"; cam.data.ortho_scale=23.5; scene.camera=cam
# save native scene before board renders
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,"breakwater-v5-concept-library.blend"))
for cat in categories:
    # Hide other asset collections; keep lights, floor and camera.
    for other,col in collections.items():
        for o in col.objects: o.hide_render=(other!=cat)
    scene.render.filepath=os.path.join(OUT,"breakwater-v5-"+cat+".png")
    bpy.ops.render.render(write_still=True)
print("BREAKWATER V5 CONCEPT LIBRARY COMPLETE: 20 named assets, 4 boards.")
