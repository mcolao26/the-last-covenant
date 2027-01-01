"""Run with Blender in background mode on the limb-refined Moses scene."""
import bpy
from pathlib import Path
import shutil

out = Path(__file__).resolve().parents[1] / "Assets" / "Resources"
hero = bpy.data.objects['Moses']
bpy.ops.object.select_all(action='DESELECT')
hero.select_set(True)
bpy.context.view_layer.objects.active = hero
print("Source", len(hero.data.vertices), len(hero.data.polygons), list(hero.bound_box[0]))
simplify = hero.modifiers.new('Game resolution', 'DECIMATE')
simplify.ratio = 0.075
bpy.ops.object.modifier_apply(modifier=simplify.name)
hero.data.materials.clear()
for face in hero.data.polygons:
    face.use_smooth = True
print("Output", len(hero.data.vertices), len(hero.data.polygons))

# Author joints in fractions of standing height. Front is Blender -Y.
arm = bpy.data.armatures.new("Crossing")
rig = bpy.data.objects.new("Skeleton", arm)
bpy.context.collection.objects.link(rig)
rig.select_set(True)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode='EDIT')
def joint(name, parent, head, tail):
    b = arm.edit_bones.new(name)
    b.head = [a * 1.8 for a in head]
    b.tail = [a * 1.8 for a in tail]
    if parent:
        b.parent = arm.edit_bones[parent]
    hero.vertex_groups.new(name=name)

joint("Hips", None, (0,0,.41), (0,0,.54))
joint("Chest","Hips",(0,0,.54),(0,0,.84))
joint("Head","Chest",(0,0,.84),(0,0,.97))
joint("Mantle","Chest",(0,.08,.69),(0,.12,.15))
for s, tag in [(-1,"A"),(1,"B")]:
    joint("Arm"+tag,"Chest",(s*.131,0,.77),(s*.19,0,.626))
    joint("Elbow"+tag,"Arm"+tag,(s*.19,0,.626),(s*.247,-.037,.529))
    joint("Palm"+tag,"Elbow"+tag,(s*.247,-.037,.529),(s*.26,-.06,.443))
    joint("Leg"+tag,"Hips",(s*.07,0,.44),(s*.087,0,.24))
    joint("Knee"+tag,"Leg"+tag,(s*.087,0,.24),(s*.09,0,.06))
bpy.ops.object.mode_set(mode='OBJECT')

def ease(a, b, v):
    u = min(1, max(0, (v-a)/(b-a)))
    return u*u*(3-2*u)

# Trace the two disconnected forearms below the armpits along mesh edges.
# A pure X threshold also weights nearby cloak vertices, stretching the hem.
adjacency = [[] for _ in hero.data.vertices]
for e in hero.data.edges:
    i, j = e.vertices
    adjacency[i].append(j)
    adjacency[j].append(i)
below = {v.index for v in hero.data.vertices if v.co.z < .59*1.8}
pending = [i for i in below if abs(hero.data.vertices[i].co.x) > .25*1.8]
hands = set(pending)
while pending:
    for i in adjacency[pending.pop()]:
        if i in below and i not in hands:
            hands.add(i)
            pending.append(i)
print("Hand and forearm vertices",len(hands))
assert 300 < len(hands) < len(below)*.4
for v in hero.data.vertices:
    x, depth, h = v.co / 1.8
    tag = "A" if x < 0 else "B"
    x = abs(x)
    # Isolate sleeves from the back of the cloak despite the merged topology.
    sleeve = ease(.106, .178, x + (h-.76)*.24) * (1-ease(.736,.815,h))
    sleeve *= 1-ease(.021,.066,depth)
    if v.index in below:
        blend = ease(.556,.59,h)
        sleeve = sleeve*blend + (1-blend)*float(v.index in hands)
    elbow = 1-ease(.59,.684,h)
    wrist = 1-ease(.492,.547,h)
    cape = ease(.039,.109,depth)*(1-ease(.50,.76,h))
    leg = (1-ease(.225,.46,h))*ease(0,.055,x)
    knee = 1-ease(.18,.30,h)
    chest = ease(.466,.669,h)
    head = ease(.808,.88,h)
    weights = {
        "Arm"+tag:sleeve*(1-elbow), "Elbow"+tag:sleeve*(elbow-wrist), "Palm"+tag:sleeve*wrist,
        "Mantle":(1-sleeve)*cape,
        "Knee"+tag:(1-sleeve)*(1-cape)*leg*knee, "Leg"+tag:(1-sleeve)*(1-cape)*leg*(1-knee),
        "Hips":(1-sleeve)*(1-cape)*(1-leg)*(1-chest),
        "Chest":(1-sleeve)*(1-cape)*(chest-head), "Head":head
    }
    top = sorted(weights.items(),key=lambda kv:-kv[1])[:4]
    total = sum(w for _,w in top)
    for name, w in top:
        if w > .00001:
            hero.vertex_groups[name].add([v.index],w/total,'REPLACE')
hero.modifiers.new("Skin","ARMATURE").object = rig
hero.parent = rig
bpy.ops.export_scene.fbx(filepath=str(out/"Deliverer.fbx"), use_selection=True,
    object_types={'MESH','ARMATURE'}, add_leaf_bones=False, bake_anim=False,
    apply_scale_options='FBX_SCALE_ALL', axis_forward='-Z', axis_up='Y')
shutil.copyfile(Path(bpy.data.filepath).with_name("moses_base_color.png"),out/"Mantle.png")
