# Refinish the game's existing detailed fleet meshes in the Breakwater V5 finish.
import bpy, math, json, os, random
from mathutils import Vector
random.seed(520)

OUT=os.path.dirname(os.path.abspath(__file__))
DATA=os.path.join(OUT,"breakwater-v5-fleet-meshes.json")
with open(DATA,encoding="utf-8") as f: ships=json.load(f)
for o in list(bpy.data.objects): bpy.data.objects.remove(o,do_unlink=True)

def mat(name,color,metal=.75,rough=.43,emission=None,strength=0):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
    p=m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value=(*color,1); p.inputs["Metallic"].default_value=metal; p.inputs["Roughness"].default_value=rough
    if emission:
        p.inputs["Emission Color"].default_value=(*emission,1); p.inputs["Emission Strength"].default_value=strength
    n=m.node_tree.nodes; links=m.node_tree.links
    noise=n.new("ShaderNodeTexNoise"); noise.inputs["Scale"].default_value=58; noise.inputs["Detail"].default_value=3
    bump=n.new("ShaderNodeBump"); bump.inputs["Strength"].default_value=.18; bump.inputs["Distance"].default_value=.018
    links.new(noise.outputs["Fac"],bump.inputs["Height"]); links.new(bump.outputs["Normal"],p.inputs["Normal"])
    return m
M={
 "steel":mat("V5 / battered blue-grey hull armour",(.16,.205,.22),.82,.48),
 "edge":mat("V5 / worn bronze edges",(.34,.235,.13),.84,.4),
 "nacelle":mat("V5 / oxidised gunmetal",(.055,.072,.077),.9,.4),
 "dark":mat("V5 / deep mechanical recess",(.009,.016,.019),.55,.68),
 "vent":mat("V5 / faded olive service panels",(.17,.19,.15),.7,.58),
 "amber":mat("V5 / amber warning enamel",(.46,.22,.055),.55,.38,(.72,.16,.018),.45),
 "glass":mat("V5 / restrained cyan glass",(.012,.13,.15),.48,.23,(.01,.35,.4),1.0),
 "glassDark":mat("V5 / dark blue optical glass",(.018,.045,.065),.62,.28),
 "seam":mat("V5 / exposed seam metal",(.29,.31,.29),.85,.48),
 "emitter":mat("V5 / low-output cyan and amber emitter",(.06,.22,.22),.4,.26,(.04,.38,.42),1.1),
 "cipher-metal":mat("V5 / dark blue-grey armour",(.13,.16,.19),.84,.47),
 "cipher-gunmetal":mat("V5 / blackened gunmetal",(.035,.045,.055),.9,.44),
 "cipher-chrome":mat("V5 / scuffed steel highlights",(.34,.36,.35),.88,.35),
 "cipher-dark":mat("V5 / shadow recess",(.012,.015,.024),.5,.7),
 "cipher-lit":mat("V5 / muted cyan optical glow",(.035,.17,.18),.4,.25,(.025,.32,.36),.9),
 "cipher-prism":mat("V5 / oxidised blue accent",(.16,.20,.25),.78,.4),
 "relay-glass":mat("V5 / smoked blue glass",(.045,.08,.11),.58,.25),
 "relay-collar":mat("V5 / aged bronze collar",(.32,.22,.14),.82,.42),
 "relay-inlay":mat("V5 / amber status inlay",(.45,.20,.06),.5,.35,(.6,.13,.01),.6),
}
def material_for(name):
    if name in M:return M[name]
    low=name.lower()
    if "glass" in low or "lit" in low or "prism" in low:return M["glass"]
    if "amber" in low or "collar" in low or "inlay" in low:return M["edge"]
    if "chrome" in low or "seam" in low:return M["seam"]
    if "dark" in low or "vent" in low:return M["dark"] if "dark" in low else M["vent"]
    if "metal" in low:return M["cipher-metal"]
    return M["steel"]

# Each source hull is retained as its original polygon mesh; only its physical finish changes.
def make_ship(data,index):
    verts=[]; faces=[]; mats=[]; lookup={}
    for f in data["faces"]:
        poly=[]
        for p in f["points"]:
            key=tuple(round(float(v),6) for v in p)
            if key not in lookup: lookup[key]=len(verts); verts.append(key)
            poly.append(lookup[key])
        if len(set(poly))>=3:
            faces.append(poly); mats.append(f.get("material","steel"))
    mesh=bpy.data.meshes.new(data["id"]+" / original hull geometry")
    mesh.from_pydata(verts,[],faces); mesh.update()
    obj=bpy.data.objects.new(data["id"]+" / V5 refinished hull",mesh); bpy.context.collection.objects.link(obj)
    used=[]
    for face_mat in mats:
        mm=material_for(face_mat)
        if mm not in used: used.append(mm)
    for mm in used: mesh.materials.append(mm)
    for poly,face_mat in zip(mesh.polygons,mats): poly.material_index=used.index(material_for(face_mat))
    # Tiny edge treatment and weighted normals retain the faceted ship silhouette.
    bevel=obj.modifiers.new("Micro bevels on existing armour edges","BEVEL"); bevel.width=.0035; bevel.segments=2
    bevel.limit_method="ANGLE"
    obj.modifiers.new("Weighted armour normals","WEIGHTED_NORMAL")
    obj.location=(0,0,0)
    return obj

# Present every existing fleet skin, rather than substituting the earlier generic ship studies.
cols=4; spacing=3.65
for i,data in enumerate(ships):
    obj=make_ship(data,i)
    row=i//cols; col=i%cols
    obj.location=(col*spacing-(min(cols,len(ships))*spacing-spacing)/2, -row*3.2, .25)
    # Raised nameplate and restrained underlighting.
    bpy.ops.mesh.primitive_cube_add(size=1,location=(obj.location.x,obj.location.y-1.48,-.02))
    plate=bpy.context.object; plate.name=data["id"]+" / display plinth"; plate.dimensions=(2.7,.72,.12)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); plate.data.materials.append(M["nacelle"])
    bevel=plate.modifiers.new("Machined plinth bevel","BEVEL"); bevel.width=.045; bevel.segments=3
    bpy.ops.object.text_add(location=(obj.location.x-1.15,obj.location.y-1.52,.055))
    label=bpy.context.object; label.name=data["id"]+" / engraved label"; label.data.body=data["id"].replace("-"," ").upper()
    label.data.size=.17; label.data.extrude=.001; label.data.materials.append(M["seam"])
# Studio floor and lighting
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.12)); floor=bpy.context.object; floor.name="V5 charcoal studio floor"; floor.data.materials.append(mat("Studio / charcoal",(.018,.023,.025),.18,.85))
def area(name,loc,power,color,size,target=(0,0,0)):
    bpy.ops.object.light_add(type="AREA",location=loc); l=bpy.context.object; l.name=name; l.data.energy=power; l.data.color=color; l.data.shape="DISK"; l.data.size=size
    l.rotation_euler=(Vector(target)-l.location).to_track_quat("-Z","Y").to_euler()
area("Warm key",(-7,-9,10),2600,(1,.77,.56),8)
area("Cool rim",(8,5,8),2900,(.48,.68,.78),7)
area("Top softbox",(0,0,12),1800,(.85,.9,1),8)
area("Bronze bounce",(-8,1,3),700,(1,.48,.22),5)
scene=bpy.context.scene; scene.render.engine="CYCLES"; scene.cycles.samples=24
scene.render.resolution_x=2600; scene.render.resolution_y=max(1100,math.ceil(len(ships)/cols)*780); scene.render.resolution_percentage=100
scene.render.image_settings.file_format="PNG"; scene.render.image_settings.color_mode="RGBA"
scene.world.color=(.025,.033,.034); scene.view_settings.view_transform="AgX"
bpy.ops.object.camera_add(location=(0,-13,13)); cam=bpy.context.object; cam.name="Fleet V5 studio camera"
cam.rotation_euler=(Vector((0,-(len(ships)//cols)*1.6,.1))-cam.location).to_track_quat("-Z","Y").to_euler()
cam.data.type="ORTHO"; cam.data.ortho_scale=max(14,cols*3.9); scene.camera=cam
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,"breakwater-v5-refinished-fleet.blend"))
scene.render.filepath=os.path.join(OUT,"breakwater-v5-refinished-fleet.png")
bpy.ops.render.render(write_still=True)
print("V5 REFINISHED EXISTING FLEET:",len(ships),"original meshes")
