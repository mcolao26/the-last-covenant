"""Create an original stylized, skinned Moses for the Crossing presentation.
Run through Blender with --background --factory-startup. Coordinates are
hundredths of a character height, with the front looking down -Y.
"""
from pathlib import Path
from math import sin, cos, pi, sqrt
import bpy
from mathutils import Vector

OUT = Path(__file__).resolve().parents[1] / "Assets" / "Resources"
bpy.ops.wm.read_factory_settings(use_empty=True)

# A palette map keeps both costumes on a single draw surface. Slots 0–7
# have authored ink/eye colours and receive no directional shadow.
colors = {
    "ink":"17142b", "lash":"351b2a", "white":"fffdf2", "pool":"087880",
    "glint":"49fff8", "fold":"822328", "shadow":"434261", "eye":"ffefc4",
    "face":"d47b43", "skin":"f49f57", "cheek":"b75332", "nose":"ffb66c",
    "silver":"ccddf1", "snow":"fff8e9", "ice":"9db6d9", "pearl":"eef5ff",
    "night":"13274b", "deep":"104477", "sea":"048a9d", "surf":"27d8cd",
    "sun":"ffbf31", "gold":"e8811e", "shine":"fff49c", "flame":"ed5020",
    "wine":"892536", "linen":"ffedb4", "sand":"eca249", "wrap":"fff8da",
    "suede":"73392f", "leather":"472336", "mahogany":"a4542c", "steel":"364569"
}
alternate = dict(colors, pool="b42d10", glint="ffaf43", night="321844",
                 deep="781541", sea="c82b3c", surf="ff6844", flame="722054",
                 wine="431334", steel="51214a")
palette = bpy.data.images.new("DelivererPalette",width=256,height=64,alpha=False)
pixels = []
for scheme in (colors,alternate):
    row = []
    for code in scheme.values():
        rgb = [int(code[i:i+2],16)/255 for i in (0,2,4)]
        row.extend((rgb+[1])*8)
    pixels.extend(row*32)
palette.pixels[:] = pixels
palette.filepath_raw = str(OUT/"DelivererPalette.png")
palette.file_format = "PNG"
palette.save()

verts, faces, slots, weights = [], [], [], {}
def vertex(p):
    i = len(verts)
    verts.append(tuple(v*.018 for v in p))
    weights.setdefault(bone,[]).append(i)
    return i

def poly(ids, color):
    faces.append(ids)
    slots.append(list(colors).index(color))

def stitch(rings, color):
    n = len(rings[0])
    for k,(a,b) in enumerate(zip(rings,rings[1:])):
        for j in range(n):
            i = (j+1)%n
            poly((a[j],a[i],b[i],b[j]),color if isinstance(color,str) else color[k])
    poly(tuple(reversed(rings[0])),color if isinstance(color,str) else color[0])
    poly(tuple(rings[-1]),color if isinstance(color,str) else color[-1])

def layers(color, rows, n=16, bevel=1, warp=None):
    """Rows give the centre and lateral/depth radii of each cross section."""
    def signed(v):
        return (1 if v>=0 else -1)*abs(v)**bevel
    rings = []
    for k,(x,y,z,w,d) in enumerate(rows):
        ring = []
        for j in range(n):
            a = 2*pi*j/n
            p = (x+w*signed(sin(a)),y-d*signed(cos(a)),z)
            ring.append(vertex(warp(p,a,k) if warp else p))
        rings.append(ring)
    stitch(rings,color)

def oval(color,p,size,n=16):
    x,y,z = p
    w,d,h = size
    layers(color,[(x,y,z+sin(t)*h,w*cos(t),d*cos(t))
                  for t in [-1.56,-1.25,-.89,-.48,0,.48,.89,1.25,1.56]],n)

def sweep(color, knots, n=12, guide=(1,0,0)):
    """Curved tubes with a varying elliptical profile, also used for hair locks."""
    pts = [Vector(k[:3]) for k in knots]
    rings = []
    for i,(_,_,_,w,d) in enumerate(knots):
        axis = (pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized()
        v = axis.cross(Vector(guide)).normalized()
        u = v.cross(axis)
        rings.append([vertex(pts[i]+u*(w*cos(j*2*pi/n))+v*(d*sin(j*2*pi/n)))
                      for j in range(n)])
    stitch(rings,color)

def patch(color, points, project):
    """Curved closed applique on the face or tunic. Coordinates are X and Z."""
    x = sum(p[0] for p in points)/len(points)
    z = sum(p[1] for p in points)/len(points)
    def at(a,b,offset):
        return vertex((a,project(a,b)+offset,b))
    center = at(x,z,0)
    front = [at(a,b,0) for a,b in points]
    back = [at(a,b,.24) for a,b in points]
    for i in range(len(front)):
        poly((center,front[i-1],front[i]),color)
        poly((front[i-1],back[i-1],back[i],front[i]),color)
    poly(tuple(reversed(back)),color)

def jewel(x,y,z,r):
    for color,scale,offset in [('ink',1.16,0),('sun',1,-.45),('night',.72,-.88),('glint',.49,-1.16)]:
        w = r*scale
        patch(color,[(x-w,z),(x,z+w*1.18),(x+w,z),(x,z-w*1.18)],lambda a,b:y+offset)

# A split, flared mantle. The back fans out when the mantle joint swings.
bone = "Mantle"
def hem(p,a,k):
    x,y,z = p
    return (x,y,z+(abs(sin(2*a))*4+cos(4*a)*2)*max(0,1-k*.2))
layers(["night","sun","deep","sea","deep","night"],[
    (0,24,10,27,7),(0,24,11.4,27,7),(0,23,13.6,26,7),
    (0,22,17,26,7),(0,15,36,21,7),(0,10,55,19,6),(0,6,65,13,4)],24,warp=hem)
for s in (-1,1):
    layers(["sun","deep","sea"],[
        (s*29,28,11,.2,.2),(s*25,23,16,4.8,3),(s*18,15,39,5.5,5),(s*13,8,60,4,4)])
    sweep("surf",[(s*15,11,51,.3,.3),(s*21,14,32,1.4,1),(s*27,20,16,.1,.1)])
    # Sash ends blow back from the waist.
    sweep("flame",[(s*9,4,42,3,2),(s*15,18,36,4.2,1.3),(s*19,30,38,3.4,1),
                   (s*24,39,43,.1,.1)],guide=(0,0,1))

# Stout articulated legs, folded trousers, ankle wraps and oversized strapped boots.
for s,tag in [(-1,"A"),(1,"B")]:
    bone = "Leg"+tag
    sweep("night",[(s*7,0,36,7,7),(s*10,0,28,7.7,7.6),(s*13,0,19,5,5.3)])
    bone = "Knee"+tag
    x = s*14
    layers(["ink","mahogany","suede","leather","suede","sun","leather","sand","wrap","night"],[
        (x,-3,.25,8.2,10),(x,-3,2.2,8.6,10.6),(x,-3,3.4,8.55,10.6),
        (x,-3,6.7,8.3,10.1),(x,-.8,9,6.9,7.4),(x,0,11,6.6,6),
        (x,0,12.6,6.7,6.2),(x,0,14.6,6.3,5.8),(x,0,16,5.6,5.4),
        (s*13,0,19.4,5.3,5.5),(s*13,0,23,4.6,4.6)],16,.67)
    sweep("sun",[(x-5.8,-7,7,.6,.6),(x,-9.6,7.8,1,1),(x+5.8,-7,7,.6,.6)],guide=(0,1,0))

bone = "Hips"
def skirt(p,a,k):
    x,y,z = p
    return x,y,z+(abs(sin(a))*6.4+sin(a*4)*1.1)*max(0,1-k*.27)
layers(["wine","gold","sun","linen","sand"],[
    (0,0,18,18,12),(0,0,19.8,18,12),(0,0,21,17.8,12),
    (0,0,22.8,17.5,12),(0,0,36,13.4,10),(0,0,42,12,9)],24,warp=skirt)
for s in (-1,1):
    patch("sand",[(s*4,23),(s*7,34),(s*8,25)],lambda x,z:-12.35+abs(x)*.19)
layers(["wine","flame","wine","flame"],[(0,0,34,14.3,11.8),(0,0,36,14.8,12),
    (0,0,39,14.4,12),(0,0,40.5,14,12),(0,0,43,13.7,11.8)])
jewel(0,-12.6,38.6,4.6)

bone = "Chest"
layers(["sand","sun","linen","wrap"],[(0,0,39,12,9),(0,0,43,14,11),
    (0,0,51,17,12),(0,0,59,19,12),(0,0,66,11,8)])
patch("gold",[(-13,43),(6,62),(14,60),(-5,42)],lambda x,z:-12.8+abs(x)*.13)
patch("sun",[(-10,43),(8,62),(12,60),(-6,43)],lambda x,z:-13.5+abs(x)*.13)
# Turquoise mantle with a swept double gold edge and a central brooch.
def collar(p,a,k):
    x,y,z = p
    return x,y,z+abs(sin(a))*5-(max(cos(a),0)**6)*3
layers(["night","sun","deep","sea","surf"],[(0,0,53,21,14.2),(0,0,54,22,15.2),
    (0,0,56,22.4,15.6),(0,0,57,22,15.5),(0,0,62,19,14),(0,0,65,11,10)],28,warp=collar)
jewel(0,-15.5,52,4)

# Hands are modelled in a closed grip. Each wrist is separate from the cloak.
for s,tag in [(-1,"A"),(1,"B")]:
    bone = "Arm"+tag
    sweep(["sea","deep","sun","linen","sand"],[
        (s*14,0,62,6,6),(s*17,0,58,9.1,9.1),(s*19,0,55,8.7,8.7),
        (s*20,0,53.5,8.6,8.6),(s*22,0,49,7.6,7.6),(s*23,0,46,6.8,6.8)])
    bone = "Elbow"+tag
    sweep(["skin","wrap","gold","sun","night","deep","sun"],[
        (s*22,0,51,6,6),(s*24,-1,46,6.7,6.7),(s*25,-2,44,6.8,6.8),
        (s*25.5,-2.6,43,7.5,7.5),(s*26,-3,41,7.8,7.8),(s*27,-4,38,7,7),
        (s*28,-4.6,36,6.6,6.6),(s*28.5,-5,34,6.8,6.8)])
    bone = "Palm"+tag
    oval("face",(s*29.5,-6,30),(6.7,6.4,7.1))
    for j in range(3):
        oval("skin",(s*29.7,-10.8,26.8+2.9*j),(5.3,2.85,2.25),12)
    oval("skin",(s*25.3,-10.7,32.6),(3.2,3.6,4.5),12)

# The face is a full volume. Features are fitted to its curvature so the
# far eye and brows foreshorten correctly as the fighter turns.
bone = "Head"
oval("ice",(0,3,80),(21,17,19),28)
for s in (-1,1):
    oval("face",(s*17.7,-2.8,76.7),(3.8,3,4.4))
    oval("cheek",(s*19,-5.1,76.5),(1.6,1.1,2.6))
oval("skin",(0,-3,79),(18.3,15.6,17.4),48)

def face(x,z):
    return -3-15.6*sqrt(max(.02,1-(x/18.3)**2-((z-79)/17.4)**2))

for s in (-1,1):
    def mark(color,coords,offset):
        patch(color,[(s*x,z) for x,z in coords],lambda x,z:face(x,z)-offset)
    mark("cheek",[(1.6,80),(13.9,85.5),(15,79.5),(11,75),(5.5,74.6)],.44)
    mark("ink",[(1.65,80.6),(6.5,81.7),(14.6,85),(13,78),(10.6,75.5),(5,75.65),(3,77)],.82)
    mark("white",[(3,79.9),(7,80.9),(13.1,83.2),(12,78.4),(10.1,76.5),(5.1,76.6),(3.6,77.5)],1.19)
    def lens(color,cx,z,w,h,offset):
        mark(color,[(cx+w*cos(pi*i/9),z+h*sin(pi*i/9)) for i in range(18)],offset)
    lens("ink",7.45,79.1,2.89,3.31,1.46)
    lens("pool",7.45,78.9,2.28,2.75,1.73)
    lens("glint",7.45,77.55,1.88,1.04,1.97)
    lens("ink",7.45,79.4,1.35,2.02,2.16)
    lens("white",8.47,80.22,.79,.85,2.48)
    # Blade-like brows and angular temple creases.
    mark("lash",[(.4,81.2),(1.4,85),(11.5,88.4),(16,87),(11.7,83.9),(4.8,81)],1.32)
    mark("snow",[(.95,82.1),(1.8,85.3),(11.4,88.35),(15.15,87.4),(11,85),(5.6,82.6)],1.75)
    mark("cheek",[(11.8,74.1),(15,76.2),(14.7,75.1)],.6)

layers(["face","nose","skin"],[(0,-19,72.3,.3,.2),(0,-20,74.8,3.2,3.8),
    (0,-18.6,76.3,2.4,3),(0,-17,81,.9,.9)],8)
# Sculpt the beard in pointed overlapping clumps, with a dark mouth recess.
layers(["ice","silver","pearl"],[(0,-16,51,.25,.2),(0,-15,60,11,7),
    (0,-11,68,16,10),(0,-6,73.8,16.4,11)],20)
for s in (-1,1):
    layers("silver",[(s*12,-14,55,.1,.1),(s*12,-11,64,5.5,7),
        (s*13,-8,71,6,6.5),(s*16,-6,78,2.3,2.5)])
    layers("pearl",[(s*8,-19,53,.1,.1),(s*8.6,-18,62,4.8,4),
        (s*9,-17,69,5.4,4.2),(s*8,-13,72,4,3)])
layers("snow",[(0,-20,49,.15,.1),(0,-20,58,5.9,4.3),(0,-19.5,64,8,4.5),
               (0,-18,68,7,3.7),(0,-15,70,3,2)])
oval("lash",(0,-21.6,68),(5.7,1.7,2.55))
oval("white",(0,-22.85,68.5),(4.6,.65,.81))
for s in (-1,1):
    sweep("snow",[(s*.2,-21.2,72.2,2,1.6),(s*4,-22.2,72.1,3.3,2.8),
        (s*9,-20.1,70,3.2,2.4),(s*12,-17.4,68.7,2.3,1.6),(s*16,-15.8,70.1,.12,.1)],guide=(0,0,1))

# Wind-swept white silhouette, tapered sideburns and a long central crest.
for s in (-1,1):
    layers("ice",[(s*20,11,57,.15,.1),(s*17,9,68,7,8),(s*16,7,79,7,9),(s*12,4,90,4,5)])
    layers("pearl",[(s*25,6,65,.1,.1),(s*19,3,74,5.8,8),(s*17,1,85,6.3,9),(s*14,0,94,3,4)])
    layers("silver",[(s*18,-10,69,.1,.1),(s*17.5,-8,78,3,4),(s*16,-7,87,4.5,5),(s*12,-6,94,3,3)])
    sweep("pearl",[(s*9,-10,91,5,5),(s*15,-7,93,6.9,5.6),
        (s*19,2,91,5.5,5),(s*22,11,88,3.2,3.1),(s*26,17,90,.1,.1)])
    sweep("snow",[(s*4,-13.9,88.6,2.6,2.4),(s*8,-11.8,94,6,5.1),
        (s*11,-3,97,6,5.6),(s*13,8,96,4.7,4.4),(s*17,18,98,.1,.1)])
    sweep("silver",[(s*15,6,81,5,5),(s*20,12,78,5,4.3),(s*24,21,77,.1,.1)])
sweep("snow",[(0,-17.6,85,.1,.1),(-1,-15.8,90,4.5,3.6),(-2,-11,95,7.6,6),
    (-3,-3,99,8.5,6.1),(-3,7,100,7,5.6),(-4,21,106,.1,.1)])

mesh = bpy.data.meshes.new("Moses_Ink")
mesh.from_pydata(verts,[],faces)
mesh.update()
# Correct winding for the mirrored closed accent pieces.
import bmesh
bm = bmesh.new()
bm.from_mesh(mesh)
bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
bm.to_mesh(mesh)
bm.free()
uv = mesh.uv_layers.new(name="Palette")
for face_poly,slot in zip(mesh.polygons,slots):
    face_poly.use_smooth = True
    for i in face_poly.loop_indices:
        uv.data[i].uv = ((slot+.5)/32,.25)
hero = bpy.data.objects.new("Moses",mesh)
bpy.context.collection.objects.link(hero)
arm = bpy.data.armatures.new("Deliverer")
rig = bpy.data.objects.new("Skeleton",arm)
bpy.context.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig
rig.select_set(True)
hero.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')

def joint(name,parent,head,tail):
    b = arm.edit_bones.new(name)
    b.head = Vector(head)*.018
    b.tail = Vector(tail)*.018
    if parent:
        b.parent = arm.edit_bones[parent]

joint("Hips",None,(0,0,34),(0,0,41))
joint("Chest","Hips",(0,0,41),(0,0,65))
joint("Head","Chest",(0,0,65),(0,0,94))
joint("Mantle","Chest",(0,7,59),(0,17,22))
for s,tag in [(-1,"A"),(1,"B")]:
    joint("Arm"+tag,"Chest",(s*15,0,60),(s*23,0,48))
    joint("Elbow"+tag,"Arm"+tag,(s*23,0,48),(s*28.5,-5,34))
    joint("Palm"+tag,"Elbow"+tag,(s*28.5,-5,34),(s*29,-6,27))
    joint("Leg"+tag,"Hips",(s*8,0,34),(s*13,0,20))
    joint("Knee"+tag,"Leg"+tag,(s*13,0,20),(s*14,0,6))
bpy.ops.object.mode_set(mode='OBJECT')
for name,indices in weights.items():
    hero.vertex_groups.new(name=name).add(indices,1.0,'REPLACE')
hero.modifiers.new("Skin","ARMATURE").object = rig
hero.parent = rig
mesh.calc_loop_triangles()
print("Stylized Moses",len(mesh.vertices),"vertices",len(mesh.loop_triangles),"triangles",len(weights),"groups")
bpy.ops.export_scene.fbx(filepath=str(OUT/"MosesInk.fbx"),use_selection=True,
    object_types={'MESH','ARMATURE'},add_leaf_bones=False,bake_anim=False,
    apply_scale_options='FBX_SCALE_ALL',axis_forward='-Z',axis_up='Y')
