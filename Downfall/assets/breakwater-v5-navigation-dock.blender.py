# Breakwater V5 Navigation Dock — Blender scene generator
# Run in Blender 4.x: blender --background --python breakwater-v5-navigation-dock.blender.py
import bpy, math
from mathutils import Vector
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
for datablocks in (bpy.data.materials, bpy.data.meshes, bpy.data.curves, bpy.data.cameras, bpy.data.lights):
    pass
def material(name, color, metallic, roughness):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
    bs=m.node_tree.nodes.get('Principled BSDF'); bs.inputs['Base Color'].default_value=(*color,1); bs.inputs['Metallic'].default_value=metallic; bs.inputs['Roughness'].default_value=roughness
    return m
gun=material('V5 / cast gunmetal',(.105,.135,.125),.88,.38)
olive=material('V5 / worn olive armour',(.19,.215,.16),.72,.49)
bronze=material('V5 / tarnished bronze',(.34,.245,.13),.82,.4)
dark=material('V5 / recessed black steel',(.035,.048,.042),.7,.52)
glass=material('V5 / restrained cyan instrument glass',(.025,.25,.26),.45,.18)
glass.node_tree.nodes.get('Principled BSDF').inputs['Emission Color'].default_value=(.01,.12,.13,1)
glass.node_tree.nodes.get('Principled BSDF').inputs['Emission Strength'].default_value=.45
def cube(name, loc, scale, mat, bevel=.045):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o=bpy.context.object; o.name=name; o.dimensions=scale; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); o.data.materials.append(mat)
    if bevel:
        mod=o.modifiers.new('Machined edge radii','BEVEL'); mod.width=bevel; mod.segments=3
        o.modifiers.new('Weighted corner normals','WEIGHTED_NORMAL')
    return o
def cyl(name, loc, radius, depth, mat):
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=radius, depth=depth, location=loc); o=bpy.context.object; o.name=name; o.data.materials.append(mat)
    mod=o.modifiers.new('Turned edge bevel','BEVEL'); mod.width=.012; mod.segments=2; o.modifiers.new('Weighted normals','WEIGHTED_NORMAL'); return o
def text_obj(body, loc, size=.17):
    cu=bpy.data.curves.new('Engraved marking / '+body,'FONT'); cu.body=body; cu.align_x='CENTER'; cu.size=size; cu.extrude=.001
    ob=bpy.data.objects.new('Engraved label / '+body,cu); bpy.context.collection.objects.link(ob); ob.location=loc; ob.rotation_euler[0]=math.radians(90); cu.materials.append(bronze); return ob
# Main cast chassis
cube('Primary cast chassis',(0,0,0),(10.8,.62,2.65),gun,.13)
cube('Recessed inner tray',(0,.38,0),(10.45,.18,2.36),dark,.07)
cube('Bronze gasket frame',(0,.49,0),(10.15,.12,2.16),bronze,.055)
cube('Olive armour insert',(0,.57,0),(9.98,.17,1.99),olive,.065)
for z in (-1.12,1.12):
    cube('Bronze perimeter rail',(0,.68,z),(10.3,.12,.13),bronze,.035)
    for x in [i*.42 for i in range(-11,12)]: cyl('Rail countersunk fastener',(x,.76,z),.035,.08,dark)
for x in (-5.18,5.18):
    cube('End armour bracket',(x,.2,0),(.18,.3,2.35),bronze,.035)
    for z in (-.85,.85): cyl('End bracket bolt',(x,.39,z),.09,.08,dark)
names=['HQ','OPS','CREW','ALLIANCE','EVENTS','MORE']; widths=[1.43,1.43,1.43,1.72,1.43,1.43]; cursor=-4.72
for i,(name,w) in enumerate(zip(names,widths)):
    cx=cursor+w/2; cursor+=w+.12
    cube(name+' / lower key housing',(cx,.78,0),(w,.2,1.67),dark,.08)
    cube(name+' / bronze gasket',(cx,.90,0),(w-.1,.18,1.56),bronze,.06)
    cube(name+' / gunmetal face',(cx,1.03,0),(w-.18,.22,1.46),gun,.065)
    cube(name+' / olive inset',(cx,1.15,0),(w-.3,.12,1.27),olive,.045)
    cube(name+' / recessed cyan window',(cx,1.20,-.18),(.5,.045,.44),dark,.035)
    cube(name+' / instrument glass',(cx,1.222,-.18),(.42,.028,.34),glass,.025)
    cube(name+' / engraved bronze legend plate',(cx,1.20,.43),(w-.38,.035,.34),bronze,.025)
    text_obj(name,(cx,1.225,.37),.17 if len(name)<6 else .13)
    for sx in (-w/2+.13,w/2-.13):
        for sz in (-.63,.63): cyl(name+' / captive screw',(cx+sx,1.26,sz),.055,.075,bronze)
    for n in range((i%3)+1): cyl(name+' / indicator stud',(cx-.15+n*.15,1.27,-.18),.045,.035,bronze if i==4 else glass)
# Underside structural feet and mounting lugs
for x in (-3.8,-1.3,1.3,3.8):
    cube('Underside mounting foot',(x,-.48,-.92),(.42,.5,.38),gun,.055)
    cube('Foot bronze wear plate',(x,-.73,-.92),(.52,.12,.5),bronze,.035)
# Ground and studio lighting
ground=material('Studio floor',(.035,.045,.038),.18,.82)
cube('Ground',(0,-1.06,0),(200,.08,200),ground,.01)
def area(name, loc, power, color, size):
    bpy.ops.object.light_add(type='AREA', location=loc); l=bpy.context.object; l.name=name; l.data.energy=power; l.data.color=color; l.data.shape='DISK'; l.data.size=size; l.rotation_euler=(Vector((0,.1,0))-l.location).to_track_quat('-Z','Y').to_euler()
area('Warm overhead softbox',(-5,8,6),1800,(1,.82,.62),7)
area('Cool steel rim',(6,5,-6),1500,(.48,.68,.72),6)
area('Front fill',(2,3,8),900,(.78,.84,.78),5)
bpy.ops.object.camera_add(location=(0,5.5,12.8)); cam=bpy.context.object; cam.name='V5 product camera'; cam.rotation_euler=(Vector((0,.1,0))-cam.location).to_track_quat('-Z','Y').to_euler(); cam.data.lens=52; bpy.context.scene.camera=cam
scene=bpy.context.scene; scene.render.engine='BLENDER_EEVEE_NEXT'; scene.eevee.taa_render_samples=96
scene.render.resolution_x=1800; scene.render.resolution_y=1100; scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'; scene.render.filepath='//breakwater-v5-navigation-dock-render.png'
scene.world.color=(.055,.07,.06)
scene.view_settings.view_transform='AgX'
# Set viewport to material preview and select the complete dock
bpy.ops.object.select_all(action='DESELECT')
bpy.context.view_layer.objects.active=None
# Save native project and render when executed inside Blender
bpy.ops.wm.save_as_mainfile(filepath='//breakwater-v5-navigation-dock.blend')
bpy.ops.render.render(write_still=True)
