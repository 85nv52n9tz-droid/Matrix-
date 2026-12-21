import bpy, math, os, random
from mathutils import Vector
random.seed(505)

OUT = os.path.dirname(os.path.abspath(__file__))
for obj in list(bpy.data.objects):
    bpy.data.objects.remove(obj, do_unlink=True)

def mat(name, color, metallic=.7, rough=.42, emission=None, strength=0):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
    p=m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value=(*color,1)
    p.inputs["Metallic"].default_value=metallic
    p.inputs["Roughness"].default_value=rough
    if emission:
        p.inputs["Emission Color"].default_value=(*emission,1)
        p.inputs["Emission Strength"].default_value=strength
    noise=m.node_tree.nodes.new("ShaderNodeTexNoise"); noise.inputs["Scale"].default_value=38
    noise.inputs["Detail"].default_value=3
    bump=m.node_tree.nodes.new("ShaderNodeBump"); bump.inputs["Strength"].default_value=.24
    bump.inputs["Distance"].default_value=.018
    m.node_tree.links.new(noise.outputs["Fac"],bump.inputs["Height"])
    m.node_tree.links.new(bump.outputs["Normal"],p.inputs["Normal"])
    return m

STEEL=mat("V5 | oxidised gunmetal",(.045,.058,.061),.92,.4)
ARMOUR=mat("V5 | battered blue grey",(.16,.19,.195),.8,.48)
OLIVE=mat("V5 | faded field paint",(.17,.18,.145),.72,.55)
BRONZE=mat("V5 | tarnished bronze",(.34,.235,.125),.84,.42)
DARK=mat("V5 | recessed black",(.008,.014,.016),.5,.7)
CYAN=mat("V5 | restrained cyan glass",(.008,.12,.14),.4,.22,(.01,.28,.32),1.2)
AMBER=mat("V5 | amber indicator",(.35,.12,.025),.35,.3,(.7,.16,.01),1)
FLOOR=mat("Studio | charcoal",(.012,.018,.019),.2,.85)

def cube(name, loc, scale, material, bevel=.035, rot=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o=bpy.context.object; o.name=name; o.dimensions=scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.rotation_euler[2]=rot; o.data.materials.append(material)
    if bevel:
        b=o.modifiers.new("Machined worn edges","BEVEL"); b.width=bevel; b.segments=3
        o.modifiers.new("Weighted corner normals","WEIGHTED_NORMAL")
    return o

def cyl(name, loc, radius, depth, material, vertices=12):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=loc)
    o=bpy.context.object; o.name=name; o.data.materials.append(material)
    b=o.modifiers.new("Turned metal edge","BEVEL"); b.width=.012; b.segments=2
    o.modifiers.new("Weighted normals","WEIGHTED_NORMAL")
    return o

def text_obj(body, loc, size, material, name=None):
    bpy.ops.object.text_add(location=loc, rotation=(math.radians(90),0,0))
    o=bpy.context.object; o.name=name or body; o.data.body=body
    o.data.size=size; o.data.extrude=.0015; o.data.bevel_depth=.0008
    o.data.materials.append(material)
    return o

def plate(name, x, z, w, h, label, sub=None, accent=CYAN):
    # Faces point toward the camera at negative Y.
    cube(name+" / carrier",(x,0,z),(w,h,.22),STEEL,.055)
    cube(name+" / bronze gasket",(x,-.125,z),(w-.12,h-.12,.055),BRONZE,.025)
    cube(name+" / armour face",(x,-.17,z),(w-.22,h-.22,.055),ARMOUR,.025)
    cube(name+" / inset",(x,-.207,z),(w-.42,h-.38,.025),DARK,.015)
    cube(name+" / indicator",(x-w*.39,-.23,z),(w*.025,h*.48,.025),accent,.008)
    text_obj(label,(x-w*.34,-.25,z+.035),min(.18,h*.25),BRONZE,name+" / engraved title")
    if sub:
        text_obj(sub,(x-w*.34,-.25,z-h*.16),min(.095,h*.13),ARMOUR,name+" / sublabel")
    for sx in (-1,1):
        for sz in (-1,1):
            cyl(name+" / fastener",(x+sx*(w/2-.09),-.235,z+sz*(h/2-.09)),.035,.025,BRONZE,8)
    # small paint chips along the exposed rim
    for i in range(5):
        xx=x-w*.34+i*w*.17
        cube(name+" / chipped paint",(xx,-.235,z-h*.47),(.045,.012,.018),OLIVE,.004)

def nav_key(name,x,z,icon_kind,label):
    plate(name,x,z,1.12,.86,label,None,AMBER if icon_kind==3 else CYAN)
    # raised, distinct physical insignia
    if icon_kind==0:
        cyl(name+" / shield boss",(x,-.28,z+.02),.19,.08,BRONZE,6)
        cube(name+" / shield spine",(x,-.34,z-.01),(.09,.035,.27),DARK,.01)
    elif icon_kind==1:
        cyl(name+" / dial",(x,-.29,z),.2,.07,BRONZE,16)
        cyl(name+" / dial hub",(x,-.34,z),.07,.04,CYAN,12)
        cube(name+" / dial needle",(x,-.36,z+.06),(.035,.02,.18),ARMOUR,.008,rot=.4)
    elif icon_kind==2:
        cyl(name+" / identity plate",(x,-.29,z),.2,.07,BRONZE,8)
        cyl(name+" / identity inset",(x,-.34,z+.025),.12,.035,DARK,8)
    elif icon_kind==3:
        cyl(name+" / signal beacon",(x,-.3,z),.17,.08,AMBER,12)
        for rr in (.25,.31):
            bpy.ops.mesh.primitive_torus_add(major_radius=rr,minor_radius=.018,major_segments=24,minor_segments=6,location=(x,-.29,z))
            bpy.context.object.data.materials.append(BRONZE)
    else:
        cube(name+" / event chevron",(x,-.3,z),(.32,.045,.28),BRONZE,.02,rot=.785)

# Dark studio plinth
cube("Presentation ground",(0,0,-.16),(15.8,8.8,.22),FLOOR,.12)

# Header nameplate
plate("COMMAND NAMEPLATE",0,3.05,7.6,.95,"VICE CITY  /  FLEET COMMAND","REDWING  //  FIELD OPERATIONS  //  V5 MATERIAL STUDY",BRONZE)

# Resource rail: five compact hardware counters
for i,(lab,val) in enumerate([("ALLOY","28.4K"),("ENERGY","9.2K"),("CREDITS","640"),("DATA","12.8K"),("INTEL","084")]):
    x=-5.55+i*2.25
    plate("RESOURCE "+lab,x,1.85,2.05,.68,lab,val,CYAN if i%2==0 else AMBER)

# Bottom navigation dock
cube("Navigation dock / lower chassis",(0,-.02,.22),(12.2,1.35,.28),STEEL,.08)
cube("Navigation dock / bronze rail",(0,-.19,.34),(11.95,1.15,.07),BRONZE,.035)
for i,(lab,kind) in enumerate([("HQ",0),("OPS",1),("CREW",2),("ALLIANCE",3),("EVENTS",4)]):
    nav_key("NAV "+lab,-4.8+i*2.4,.62,kind,lab)

# Main UI cards: action buttons and menu modules
plate("OPERATIONS PANEL",-3.55,-1.0,4.55,1.35,"OPERATIONS","DEPLOYMENT  /  RECON  /  FLEET STATUS",CYAN)
plate("TACTICAL PANEL",1.35,-1.0,4.55,1.35,"TACTICAL NETWORK","DISTRICT CONTROL  /  SIGNAL STRENGTH",AMBER)

# Action buttons, stacked as physical switches
for i,(lab,accent) in enumerate([("DEPLOY FLEET",CYAN),("REPAIR HULL",AMBER),("VIEW INTEL",CYAN)]):
    x=-4.5+i*1.55
    cube("Action "+lab+" / switch",(x,-.42,-1.78),(1.38,.36,.32),STEEL,.045)
    cube("Action "+lab+" / face",(x,-.63,-1.78),(1.25,.12,.21),ARMOUR,.025)
    cube("Action "+lab+" / lamp",(x-.48,-.71,-1.78),(.055,.025,.09),accent,.008)
    text_obj(lab,(x-.37,-.72,-1.75),.105,BRONZE,"Action label "+lab)

# Popup / alert module
plate("ALERT WINDOW",4.5,-1.72,3.1,1.15,"SIGNAL DETECTED","SECTOR 04  /  PRIORITY AMBER",AMBER)
cube("Alert confirm switch",(4.5,-.43,-2.52),(1.45,.3,.22),STEEL,.035)
cube("Alert confirm face",(4.5,-.6,-2.52),(1.28,.08,.13),OLIVE,.02)
text_obj("ACKNOWLEDGE",(4.02,-.67,-2.49),.12,BRONZE,"Alert acknowledgement")

# Camera and lighting
bpy.ops.object.camera_add(location=(0,-17,5.5))
cam=bpy.context.object; cam.name="V5 UI board camera"
target=Vector((0,0,.55)); cam.rotation_euler=(target-cam.location).to_track_quat("-Z","Y").to_euler()
cam.data.type="ORTHO"; cam.data.ortho_scale=16.5; bpy.context.scene.camera=cam

def area(name,loc,power,size,color):
    bpy.ops.object.light_add(type="AREA",location=loc)
    o=bpy.context.object; o.name=name; o.data.energy=power; o.data.shape="DISK"; o.data.size=size; o.data.color=color
    o.rotation_euler=(Vector((0,0,.5))-o.location).to_track_quat("-Z","Y").to_euler()
area("Key / warm workshop",(-6,-8,9),1700,7,(1,.78,.55))
area("Fill / cold steel",(7,-5,5),1100,6,(.48,.68,.78))
area("Rim / overhead",(0,3,8),2100,5,(.78,.83,.8))

scene=bpy.context.scene
scene.render.engine="BLENDER_EEVEE_NEXT"
scene.eevee.taa_render_samples=64
scene.render.resolution_x=2400; scene.render.resolution_y=1600; scene.render.resolution_percentage=100
scene.render.image_settings.file_format="PNG"; scene.render.image_settings.color_mode="RGBA"
scene.render.filepath=os.path.join(OUT,"vice-v5-interface-board.png")
scene.world.color=(.018,.022,.025)
scene.view_settings.view_transform="AgX"
scene.camera.data.lens=50
bpy.ops.render.render(write_still=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,"vice-v5-interface-board.blend"))
print("Rendered VICE V5 interface board")
