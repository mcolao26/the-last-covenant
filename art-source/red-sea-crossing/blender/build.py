"""Blender background build. Projection, modeled relief, lit rock, and camera use game pixels."""
import os
import tempfile
import bpy
import bmesh
import json
import random
import subprocess
import sys
from math import sin, cos, exp, radians
from pathlib import Path
from mathutils import Vector, noise

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
GAME = ROOT / 'game'
OUT = GAME / 'art' / 'red-sea-crossing'
ARGS = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
DRAFT = '--draft' in ARGS
EXISTING = '--from-blend' in ARGS
if DRAFT:
    OUT = HERE / 'draft'
OUT.mkdir(exist_ok=True)
rng = random.Random(14)
os.environ['OPTIX_CACHE_PATH'] = str(Path(tempfile.gettempdir()) / 'covenant-optix')
Path(os.environ['OPTIX_CACHE_PATH']).mkdir(exist_ok=True)
R = rng.uniform
arena = json.loads(subprocess.check_output([
    'node', '-e', "global.defineArena=a=>console.log(JSON.stringify(a));require('./game/arenas/red-sea-crossing.js')"
], cwd=ROOT, encoding='utf8'))

if EXISTING:
    bpy.ops.wm.open_mainfile(filepath=str(HERE/'Crossing.blend'))
else:
    bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 4 if DRAFT else 32
scene.cycles.use_denoising = not DRAFT
scene.cycles.max_bounces = 2
scene.cycles.diffuse_bounces = 1
scene.cycles.glossy_bounces = 1
scene.render.film_transparent = True
scene.render.image_settings.file_format = 'WEBP'
scene.render.image_settings.color_mode = 'RGBA'
scene.render.image_settings.quality = 93
scene.view_settings.view_transform = 'Standard'
scene.render.resolution_percentage = 100
scene.render.filter_size = 1.15
bpy.context.preferences.filepaths.save_version = 0
scene.cycles.device = 'CPU'
if '--cpu' not in ARGS:
    cycles = bpy.context.preferences.addons['cycles'].preferences
    try:
        cycles.compute_device_type = 'OPTIX'
        cycles.refresh_devices()
        if any(d.type == 'OPTIX' for d in cycles.devices):
            for device in cycles.devices:
                device.use = device.type == 'OPTIX'
            scene.cycles.device = 'GPU'
    except TypeError:
        pass

def group(name):
    if EXISTING:
        return bpy.data.collections[name]
    c = bpy.data.collections.new(name)
    scene.collection.children.link(c)
    return c

def obj(c, name, data):
    ob = bpy.data.objects.new(name, data)
    c.objects.link(ob)
    return ob

def mesh(c, name, vertices, faces, mat):
    data = bpy.data.meshes.new(name)
    data.from_pydata(vertices, [], faces)
    data.update()
    data.materials.append(mat)
    return obj(c, name, data)

def shader(name):
    m = bpy.data.materials.new(name)
    if not m.node_tree:
        m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()
    def node(kind, x, y, **params):
        n = t.nodes.new('ShaderNode'+kind)
        n.location = (x,y)
        for key, val in params.items():
            n.inputs[key].default_value = val
        return n
    return m, node, t.links.new, node('OutputMaterial', 1000,0)

def emissive(name, color):
    mat, node, link, out = shader(name)
    link(node('Emission',700,0,Color=(*color,1)).outputs[0],out.inputs[0])
    return mat

def sun(name, direction, strength, color, size):
    light = bpy.data.lights.new(name, 'SUN')
    light.energy, light.color, light.angle = strength, color, radians(size)
    lamp = obj(rig,name,light)
    lamp.rotation_euler = Vector(direction).to_track_quat('Z','Y').to_euler()
    lamp.location = Vector((720,-400,0))+Vector(direction)*700

rig = group('01 | Orthographic stage and dawn rig')
distance = group('02 | Parted water and distant causeway')
fringe = group('03 | Near reef')
supports = group('04 | Eroded crossing')
guides = group('05 | Collision guides - never export')
foam = group('06 | Spindrift and falling threads')
ledges = group('07 | Rock shelf atlas')
preview = group('08 | Painted cuts for composition preview')
preview.hide_render = True
formations = group('09 | Fractured formations atlas')
aftermath = group('10 | Flooded horizon')
passes = [distance, fringe, supports, foam, ledges, formations, aftermath]
guides.hide_render = True
if EXISTING:
    cam = scene.camera
    for c in [ledges,formations,aftermath]:
        c.hide_viewport = False
else:
    cam = obj(rig,'Side elevation',bpy.data.cameras.new('Arena camera'))
    cam.data.type = 'ORTHO'
    cam.data.clip_end = 6000
    scene.camera = cam
    scene.world = bpy.data.worlds.new('Blue hour')
    scene.world.color = (.12,.21,.36)
    sun('Low sun',(.32,1,.08),4.9,(1,.59,.25),8)
    sun('Return from sea',(-.75,.16,.5),2.3,(.16,.68,1),19)
    sun('Surf bounce',(.26,-1,.3),1.05,(.13,.48,.75),28)

def frame(x,y,w,h,scale):
    cam.location = (x+w/2,-y-h/2,2400)
    cam.data.ortho_scale = w
    scene.render.resolution_x = round(w*scale)
    scene.render.resolution_y = round(h*scale)

def ramp(v):
    return min(1,max(v,0))

def plate_material():
    # Direct the painted light through a second, specular, normal-driven layer.
    m, node, link, out = shader('Sun through green water | projected illustration')
    ink = node('TexImage',-970,360)
    ink.image = bpy.data.images.load(str(GAME/'art/a0.webp'))
    ink.extension = 'EXTEND'
    ink.interpolation = 'Cubic'
    mask = node('Attribute',-920,40)
    mask.attribute_name = 'Water'
    color = node('MixRGB',-520,400)
    color.blend_type = 'MULTIPLY'
    color.inputs[2].default_value = (.49,1.23,1.38,1)
    link(mask.outputs['Fac'],color.inputs[0])
    link(ink.outputs['Color'],color.inputs[1])
    lit = node('Emission',260,400,Strength=.97)
    link(color.outputs[0],lit.inputs[0])
    pos = node('NewGeometry',-1420,-440)
    stretch = node('VectorMath',-1200,-440)
    stretch.operation = 'MULTIPLY'
    stretch.inputs[1].default_value = (.067,.022,.03)
    link(pos.outputs['Position'],stretch.inputs[0])
    ripples = node('TexNoise',-960,-440,Scale=1,Detail=5,Roughness=.63,Distortion=.47)
    link(stretch.outputs[0],ripples.inputs[0])
    bump = node('Bump',-550,-340,Strength=.68,Distance=3.8)
    link(ripples.outputs['Fac'],bump.inputs['Height'])
    water = node('BsdfAnisotropic',-130,-280,Color=(.19,.52,.64,1),Roughness=.31)
    link(bump.outputs[0],water.inputs['Normal'])
    add = node('AddShader',490,80)
    link(lit.outputs[0],add.inputs[0])
    link(water.outputs[0],add.inputs[1])
    mix = node('MixShader',740,0)
    link(mask.outputs['Fac'],mix.inputs[0])
    link(lit.outputs[0],mix.inputs[1])
    link(add.outputs[0],mix.inputs[2])
    link(mix.outputs[0],out.inputs[0])
    return m

def build_walls():
    # The folded crests, canyon and dry bed share UVs across their seams.
    nx,ny = 400,240
    verts, faces, uvs, weight = [],[],[],[]
    for j in range(ny+1):
        y = -90+j*838/ny
        for i in range(nx+1):
            x = -20+i*1480/nx
            left = x<780
            side = 1 if left else -1
            u = x if left else 1440-x
            ridge = (u-177)*.85 if left else (u-94)*.98
            h = y-ridge
            wall = ramp((h+5)/70)*ramp((510-y)/124)*ramp((676-u)/188)
            fold = exp(-((h-42)/83)**2)
            strength = ramp(((715 if left else 574)-u)/210)*ramp((480-y)/150)
            n = noise.fractal((x*.009,y*.004,.43),.85,2,5)
            swell = sin(.026*u+.011*y)*6 + 8*n
            lip = (62+33*fold+swell+8*sin(u*.02))*strength
            xx = x+side*ramp(u/230)*(lip+wall*9*sin(y*.022+u*.014))
            yy = y-(24+15*fold+5*n)*strength+max(y-530,0)*.36
            z = -550+strength*(192+155*fold+55*n+26*sin(u*.046+y*.018))
            z += max(y-510,0)*1.2
            verts.append((xx,-yy,z))
            uvs.append(((x+16)/1472,1-(y+82)/828))
            weight.append(.29*wall)
            if i and j:
                k=j*(nx+1)+i
                faces.append((k,k-1,k-nx-2,k-nx-1))
    ob=mesh(distance,'Curling walls | painted sky and path',verts,faces,plate_material())
    data = ob.data
    uv = data.uv_layers.new()
    for loop in data.loops:
        uv.data[loop.index].uv = uvs[loop.vertex_index]
    data.attributes.new('Water','FLOAT','POINT').data.foreach_set('value',weight)
    for f in data.polygons:
        f.use_smooth=True

def render(label, collection, bounds, scale):
    for c in passes:
        c.hide_render = c!=collection
    frame(*bounds,scale)
    scene.render.filepath = str(OUT/(label+'.webp'))
    bpy.ops.render.render(write_still=True)


def sandstone(name, base, high, gloss):
    mat, node, link, out = shader(name)
    position = node('NewGeometry',-1280,0)
    bands = node('VectorMath',-1080,0)
    bands.operation='MULTIPLY'
    bands.inputs[1].default_value=(.06,.16,.084)
    link(position.outputs['Position'],bands.inputs[0])
    grit = node('TexNoise',-850,0,Scale=1,Detail=6,Roughness=.67,Distortion=.36)
    link(bands.outputs[0],grit.inputs[0])
    palette = node('ValToRGB',-440,120)
    colors = palette.color_ramp.elements
    colors[0].position=.32
    colors[0].color=(*base,1)
    colors[1].position=.68
    colors[1].color=(*high,1)
    colors.new(.54).color=tuple(a*.65+b*.35 for a,b in zip(base,high))+(1,)
    link(grit.outputs[0],palette.inputs[0])
    bump = node('Bump',-180,-240,Distance=.88,Strength=.53)
    link(grit.outputs[0],bump.inputs['Height'])
    bsdf = node('BsdfPrincipled',400,0,Roughness=gloss)
    link(bump.outputs[0],bsdf.inputs['Normal'])
    link(palette.outputs[0],bsdf.inputs['Base Color'])
    link(bsdf.outputs[0],out.inputs[0])
    return mat

def outcrop(c,name,slabs):
    # Each weathered fragment starts from its own joint planes. Batch the hulls
    # into one mesh per outcrop so artists can move whole formations easily.
    verts, faces, ids = [], [], []
    for x,y,z,w,h,d,tilt,material in slabs:
        bm = bmesh.new()
        for i in range(42):
            a = R(-1,1)
            b = R(-1,1)
            e = R(-1,1)
            if abs(a)+abs(b)+abs(e) > 2.52:
                continue
            bm.verts.new(((a+.23*b)*w/2,b*h/2,e*d/2))
        bmesh.ops.convex_hull(bm,input=list(bm.verts))
        offset=len(verts)
        bm.verts.index_update()
        for v in bm.verts:
            a,b,e = v.co
            verts.append((x+a*cos(tilt)-b*sin(tilt),-y+a*sin(tilt)+b*cos(tilt),z+e))
        for face in bm.faces:
            faces.append(tuple(v.index+offset for v in face.verts))
            ids.append(material)
        bm.free()
    ob=mesh(c,name,verts,faces,slate)
    ob.data.materials.append(ochre)
    ob.data.materials.append(pearl)
    for f,idx in zip(ob.data.polygons,ids):
        f.material_index=idx
    bevel=ob.modifiers.new('Chipped rim','BEVEL')
    bevel.width=.58
    bevel.use_clamp_overlap=False
    bevel.segments=2
    bevel.angle_limit=.62
    return ob

def curves(c,name,material,paths):
    geom=bpy.data.curves.new(name,'CURVE')
    geom.dimensions='3D'
    geom.bevel_depth=1
    geom.bevel_resolution=1
    geom.use_fill_caps=True
    geom.materials.append(material)
    for path in paths:
        spline=geom.splines.new('POLY')
        spline.points.add(len(path)-1)
        for p,(x,y,z,radius) in zip(spline.points,path):
            p.co=(x,-y,z,1)
            p.radius=radius
    return obj(c,name,geom)

def sea_fan(c,x,y,z,size):
    stems=[]
    def branch(x,y,z,theta,length,r,level):
        path=[]
        for i in range(6):
            path.append((x,y,z,r*(1-i*.094)))
            theta+=R(-.24,.24)
            x+=length*sin(theta)/5
            y-=length*cos(theta)/5
            z+=R(-1.3,1.3)
        stems.append(path)
        if level:
            for j in [-1,1]:
                branch(*path[-1][:3],.74*theta+j*R(.18,.85),length*R(.57,.88),r*.78,level-1)
    for theta in [-1.06,-.35,.34,1.09]:
        branch(x,y,z,theta,size*.31,size*.037,5)
    curves(c,'Gorgonian fan',fan,stems)

def sea_grass(c,x,y,z,size):
    leaves=[]
    for i in range(21):
        length=R(.36,1)*size
        angle=R(-.96,.96)
        phase=R(0,6)
        path=[]
        for j in range(13):
            t=j/12
            sway=7*sin(phase+t*6)
            path.append((x+length*t*sin(angle)+sway,y-t*length*cos(angle),
                         z+4*sin(phase),1.9*(1.01-t)**.58))
        leaves.append(path)
    curves(c,'Sea grass',kelp,leaves)

def reef():
    for side in [1,-1]:
        def at(a):
            return a if side==1 else 1440-a
        rocks=[]
        for i in range(46):
            a=R(-110,160)
            h=R(61,154)
            y=542+.82*a+(38 if side<0 else 0)+R(0,94)
            rocks.append((at(a),y,16-i*1.5,R(38,129),h*.64,90,
                         side*R(-.82,-.25),rng.choice([1,0,0,0])))
        for i in range(94):
            a=R(-82,194)
            y=635+a*.56+R(-30,80)
            w=R(5,53)
            rocks.append((at(a),y,70,w,w*R(.6,1.6),w,R(-1,1),rng.choice([0,0,1])))
        for i in range(64):
            a=R(60,128)
            y=631+.61*a+11*sin(.12*a)+R(-11,11)
            rocks.append((at(a),y,95,5,6,6,R(-1,1),2))
        outcrop(fringe,'Basalt and shell bed',rocks)
        sea_fan(fringe,at(73),633 if side>0 else 674,92,84 if side>0 else 113)
        sea_fan(fringe,at(152),685,88,47)
        sea_grass(fringe,at(29),658,96,114)
        sea_grass(fringe,at(118),696,99,68)

def foundations():
    ledge, incline = arena['platforms'][:2]
    rocks=[]
    # Interlock diagonal plates along the climb, keeping tips inside its collision profile.
    for i in range(86):
        t=R(.01,.99)
        y=incline['y']+incline['rise']*t
        width=R(28,83)
        rocks.append((incline['x']+t*incline['width'],y+width*.58+R(18,75),-75,
                      width,R(26,59),R(24,86),R(.18,1.13),rng.choice([0,0,1])))
    for i in range(37):
        w=R(35,96)
        x=ledge['x']+R(13,ledge['width'])
        rocks.append((x,ledge['y']+w*.5+R(13,48),-80,w,R(32,65),48,R(-.5,.5),rng.choice([0,1])))
    outcrop(supports,'Fault under the ramp',rocks)
    sea_fan(supports,785,667,6,46)
    sea_grass(supports,714,705,8,74)

def collision_guides():
    wire=emissive('Gameplay surface',(.05,1,.45))
    for label,items in [('Opening',[arena['floor'],*arena['platforms']]),('Arrival',arena['shift']['add'])]:
        for p in items:
            x,y=p['x'],p['y']
            curves(guides,label,wire,[[(x,y,220,1),(x+p['width'],y+p.get('rise',0),220,1)]])



def spindrift():
    # Hand-placed source points on the lip, followed by wind and ballistic descent.
    white=emissive('Churn | cool white',(.72,.96,1.1))
    ice=emissive('Veil | glacier',(.18,.6,.69))
    gold=emissive('Dawn | reflected',(1.18,.91,.56))
    paths=[[],[],[]]
    for side,anchors in [
        (1, [(337,0),(399,68),(466,115),(522,165),(572,220),(613,278),(663,322)]),
        (-1, [(1235,1),(1186,58),(1114,121),(1052,182),(996,225),(954,291)])
    ]:
        for i in range(3400):
            index=rng.randrange(len(anchors)-1)
            a,b=anchors[index:index+2]
            u=R(0,1)
            x=a[0]+u*(b[0]-a[0])
            y=a[1]+u*(b[1]-a[1])
            k=R(0,1)**2
            vx=side*R(7,74)
            vy=R(28,133)
            t=R(0,.76)
            x+=k*vx*t+R(-7,7)-side*10
            y+=k*t*(128*t-vy)+R(-6,6)+8
            r=R(.24,1.18)*(1-.46*k)
            paths[rng.choice([0,0,0,1,2])].append([(x,y,-12,r),
                (x+vx*.014,y+(256*t-vy)*.014,-12,r*.49)])
        # Let strands break up into beads before they reach the base.
        for x,y in anchors[:-1]:
            for i in range(13):
                drift=R(-8,15)
                a=x-side*R(12,86)
                b=y+R(7,48)
                length=R(55,204)
                start=R(0,.72)
                radius=R(.28,1.08)
                path=[]
                for j in range(20):
                    t=start+j*.014
                    if j in [4,10,15] and rng.random()<.59:
                        paths[1].append(path)
                        path=[]
                    dx=sin(5*t+1)*drift+1.35*sin(25*t)+R(-.5,.5)
                    path.append((a+dx,b+length*t,-15,radius*R(.18,1)*(1-.66*t)))
                paths[rng.choice([0,1,1,2])].append(path)
    for mat,lines in zip([white,ice,gold],paths):
        curves(foam,mat.name,mat,lines)

def cutout(c,name,source,rect,xy,width,height,rise=0,z=110):
    # Keep the painted face as a high-frequency layer over the modeled rock.
    mat,node,link,out=shader(name)
    tex=node('TexImage',-300,0)
    tex.image=bpy.data.images.load(str(HERE.parent/source),check_existing=True)
    emission=node('Emission',150,140)
    link(tex.outputs['Color'],emission.inputs[0])
    mix=node('MixShader',560,0)
    link(tex.outputs['Alpha'],mix.inputs[0])
    link(node('BsdfTransparent',160,-130).outputs[0],mix.inputs[1])
    link(emission.outputs[0],mix.inputs[2])
    link(mix.outputs[0],out.inputs[0])
    x,y=xy
    u,v,w,h=rect
    vertices=[(x,-y,z),(x,-y-height,z),(x+width,-y-height-rise,z),(x+width,-y-rise,z)]
    ob=mesh(c,name,vertices,[(0,1,2,3)],mat)
    uv=ob.data.uv_layers.new()
    for i,(a,b) in enumerate([(u,v),(u,v+h),(u+w,v+h),(u+w,v)]):
        uv.data[i].uv=(a/1536,1-b/1024)
    return ob

def shelves():
    # A common thin rim signals drop-through. Individual fracture patterns sit below it.
    for i,src in enumerate([(28,810,1480,184),(118,810,1148,184),(396,810,1112,184)]):
        x=240*i+16
        rocks=[]
        for j in range(30):
            t=R(.07,.93)
            w=R(9,37)
            y=19+R(0,8)+4*sin(5*t+i)
            rocks.append((x+208*t,900+y,-72,w,R(8,19),17,R(.09,.52),rng.choice([0,0,0,1])))
        outcrop(ledges,'Wet plates %d'%i,rocks)
        cutout(ledges,'Salt rim %d'%i,'terrain.png',src,(x,900),208,36 if i!=1 else 30)
        if i!=0:
            for a in [32+i*22,184-i*11]:
                leaves=[]
                for j in range(7):
                    length=R(9,24)
                    dx=R(-8,8)
                    leaves.append([(x+a+dx+1.4*sin(k+dx),918+length*k/9,119,
                                    R(.65,1.5)*(1-k/10)) for k in range(10)])
                curves(ledges,'Trailing seaweed',kelp,leaves)
        for j in range(21):
            a=R(16,190)
            rocks[j]=(x+a,914+3*sin(.12*a+i)+R(-3,3),121,3.4,3.9,3.2,R(-1,1),2)
        outcrop(ledges,'Shells %d'%i,rocks[:21])

def preview_banks():
    f=arena['floor']
    cutout(preview,'Far cliff','bluff.png',(0,193,1536,707),
        (f['x']-54*f['width']/1424,f['y']),1536*f['width']/1424,707*f['width']/1424)
    for p,rect,depth in zip(arena['platforms'],[(29,441,1476,274),(263,90,1076,280),
                                              (28,810,1480,184)],[112,64,38]):
        cutout(preview,p['style'],'terrain.png',rect,(p['x'],p['y']),p['width'],depth,p.get('rise',0),126)
    cutout(preview,'Lower wash','sea.png',(8,55,1518,286),(-370,619),2250,301,z=180)


def broken_crossing():
    # Atlas cells are 288 wide. Their playable rim begins at (16, 8).
    for i, height in enumerate([236, 148, 194, 68]):
        x, y = 16 + i*288, 1048
        rocks = []
        for j in range(108):
            depth = R(.09,.95)
            width = R(19,85)*(1-.48*depth)
            middle = x+128+(i-1.5)*17*depth
            rocks.append((middle+R(-1,1)*(105-52*depth), y+depth*218,
                          -81+R(-49,27), width, R(16,52), 57,
                          R(.16,1.05), rng.choice([0,0,1])))
        outcrop(formations,'Wave-cut stone %d'%i,rocks)
        rect = [(0,193,1536,707),(29,441,1476,274),(263,90,1076,280),(28,810,1480,184)][i]
        master = 'bluff.png' if i==0 else 'terrain.png'
        cutout(formations,'Fractured cap %d'%i,master,rect,(x,y),256,230 if i==0 else 124,z=109)
        if i<3:
            sea_grass(formations,x+48,y+182,117,50)
            sea_fan(formations,x+205,y+190,119,40)
        for j in range(4):
            px=x+R(42,216)
            length=R(30,94)
            paths=[[(px+sin(k*.6+j)*2,y+52+k*length/18,124,.7*(1-k/21))
                    for k in range(start,start+5)] for start in [0,7,13]]
            curves(formations,'Runoff',pearl,paths)


def flooded_horizon():
    # Reframe the warm opening above a broad sea. Reserve the brightest area for the horizon.
    mat,node,link,out=shader('Morning sky | layered dawn clouds')
    uv=node('TexCoord',-1100,120)
    stretch=node('VectorMath',-850,-220)
    stretch.operation='MULTIPLY'
    stretch.inputs[1].default_value=(5,7,1)
    link(uv.outputs['UV'],stretch.inputs[0])
    cloud=node('TexNoise',-630,-220,Scale=1,Detail=6,Roughness=.65,Distortion=.42)
    link(stretch.outputs[0],cloud.inputs[0])
    cloud_color=node('ValToRGB',-355,-220)
    elements=cloud_color.color_ramp.elements
    elements[0].position=.36
    elements[0].color=(.92,.58,.22,1)
    elements[1].position=.64
    elements[1].color=(.095,.116,.217,1)
    elements.new(.47).color=(.43,.31,.32,1)
    link(cloud.outputs['Fac'],cloud_color.inputs[0])
    coord=node('SeparateXYZ',-835,230)
    link(uv.outputs['UV'],coord.inputs[0])
    gradient=node('ValToRGB',-530,230)
    colors=gradient.color_ramp.elements
    colors[0].color=(.88,.57,.28,1)
    colors[1].color=(.073,.131,.248,1)
    colors.new(.24).color=(.66,.38,.18,1)
    colors.new(.64).color=(.22,.21,.29,1)
    link(coord.outputs['Y'],gradient.inputs[0])
    clouds=node('MixRGB',250,80,Fac=.57)
    link(gradient.outputs[0],clouds.inputs[1])
    link(cloud_color.outputs[0],clouds.inputs[2])
    light=node('Emission',480,0,Strength=.9)
    link(clouds.outputs[0],light.inputs[0])
    link(light.outputs[0],out.inputs[0])
    vertices=[(0,0,-460),(0,-810,-460),(1440,-810,-460),(1440,0,-460)]
    sky=mesh(aftermath,'Sky beyond the collapsed walls',vertices,[(0,1,2,3)],mat)
    uv=sky.data.uv_layers.new()
    sky.data.vertices[1].co.y=sky.data.vertices[2].co.y=-440
    for v,coords in zip(uv.data,[(0,1),(0,0),(1,0),(1,1)]):
        v.uv=coords
    ocean=emissive('Deep water',(.018,.061,.105))
    mesh(aftermath,'Deep water underneath the foam',[(0,-440,-500),(0,-810,-500),
        (1440,-810,-500),(1440,-440,-500)],[(0,1,2,3)],ocean)
    for j,(y,height) in enumerate([(411,66),(445,119),(502,182),(596,280)]):
        cutout(aftermath,'Distant swell %d'%j,'sea.png',
               (30+j*71,86,1370-j*91,245),(-150,y),1740,height,z=-400+j*18)


if not EXISTING:
    slate = sandstone('Blue basalt',(.018,.031,.057),(.28,.27,.26),.36)
    ochre = sandstone('Iron in sandstone',(.05,.027,.032),(.62,.27,.08),.47)
    pearl = sandstone('Calcite',(.1,.08,.064),(.62,.51,.37),.45)
    fan = sandstone('Fire coral',(.29,.012,.009),(.98,.14,.039),.39)
    kelp = sandstone('Kelp',(.007,.047,.026),(.27,.34,.09),.29)
    reef()
    foundations()
    collision_guides()
    spindrift()
    shelves()
    preview_banks()
    build_walls()
    broken_crossing()
    flooded_horizon()

render('passage',distance,(0,0,1440,810),1 if DRAFT else 1.5)
render('reef',fringe,(-72,324,1584,486),1 if DRAFT else 1.5)
render('shoal',supports,(128,514,800,256),1 if DRAFT else 1.5)
render('spray',foam,(220,-36,1080,540),1 if DRAFT else 1.5)
render('shelves',ledges,(0,896,720,54),2)
render('formations',formations,(0,1040,1152,256),1)
render('aftermath',aftermath,(0,0,1440,810),1)

if not DRAFT and not EXISTING:
    frame(0,0,1440,810,1.5)
    ledges.hide_render = True
    ledges.hide_viewport = True
    for c in [formations,aftermath]:
        c.hide_render = True
        c.hide_viewport = True
    for c in [distance,fringe,supports,foam,preview]:
        c.hide_render = False
    scene.render.filepath = '//preview.webp'
    bpy.ops.file.pack_all()
    for area in bpy.context.screen.areas:
        if area.type == 'VIEW_3D':
            area.spaces.active.region_3d.view_perspective = 'CAMERA'
            area.spaces.active.overlay.show_overlays = False
            area.spaces.active.clip_end = 6000
    bpy.ops.wm.save_as_mainfile(filepath=str(HERE/'Crossing.blend'),compress=True)
