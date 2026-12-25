"""Build orthographic terrain and scenery atlases with Blender 5.3."""
import json
import math
import os
import random
import subprocess
import sys
import tempfile
from pathlib import Path

import bpy
from mathutils import Vector

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
OUT = ROOT / "game" / "art" / "arena-overhaul"
OUT.mkdir(exist_ok=True)
ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
cache = Path(tempfile.gettempdir()) / "covenant-optix"
cache.mkdir(exist_ok=True)
os.environ.setdefault("OPTIX_CACHE_PATH", str(cache))
definitions = subprocess.check_output([
    "node", "-e",
    "global.defineArena=a=>console.log(JSON.stringify(a));"
    "for(const f of require('fs').readdirSync('game/arenas').sort())"
    "if(/^(valley|tower|sea-of|walls|mount|noahs|garden|lions).*\\.js$/.test(f))"
    "require('./game/arenas/'+f)"
], cwd=ROOT, encoding="utf8")
DEFINITIONS = [json.loads(line) for line in definitions.splitlines()]

PALETTES = {
    1: ("#a57448", "#d6ae76", "#504b41"),
    2: ("#97634c", "#ce946d", "#4f3936"),
    3: ("#775446", "#b79062", "#3a3039"),
    4: ("#9a7455", "#d9a975", "#534240"),
    5: ("#625b69", "#a1949d", "#373440"),
    6: ("#8c6447", "#c59668", "#4f4b3d"),
    7: ("#795238", "#bc8953", "#402e2a"),
    8: ("#564e36", "#91965d", "#333a27"),
    9: ("#675b55", "#998573", "#332d36"),
}
DEPTH = {"bank": 107, "stream": 87, "rock": 76, "rubble": 57, "brick": 100,
         "wall": 190, "hull": 161, "boat": 117, "lift": 31, "deck": 37,
         "rigging": 25, "altar": 87, "root": 70}
WIDTH = 1536
PAD = 5


def color(value):
    channels = [int(value[i:i+2], 16)/255 for i in (1, 3, 5)]
    return tuple(v/12.92 if v < .04045 else ((v+.055)/1.055)**2.4 for v in channels)


def material(name, value, grain):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color(value), 1)
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    shader = nodes.get("Principled BSDF")
    shader.inputs["Roughness"].default_value = .82
    coord = nodes.new("ShaderNodeTexCoord")
    mapping = nodes.new("ShaderNodeVectorMath")
    mapping.operation = "MULTIPLY"
    mapping.inputs[1].default_value = grain
    noise = nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 1
    noise.inputs["Detail"].default_value = 4
    ramp = nodes.new("ShaderNodeValToRGB")
    for point, scale in zip(ramp.color_ramp.elements, (.42, 1.56)):
        point.color = (*(min(.95, v*scale) for v in color(value)), 1)
    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = .42
    bump.inputs["Distance"].default_value = 2.4
    links.new(coord.outputs["Object"], mapping.inputs[0])
    links.new(mapping.outputs[0], noise.inputs["Vector"])
    links.new(noise.outputs["Fac"], ramp.inputs[0])
    links.new(ramp.outputs["Color"], shader.inputs["Base Color"])
    links.new(noise.outputs["Fac"], bump.inputs["Height"])
    links.new(bump.outputs[0], shader.inputs["Normal"])
    return mat


def relief(collection, name, points, z, depth, mat, bevel):
    """Extrude a polygon from the side elevation, with XY in game units."""
    length = len(points)
    vertices = [(x, -y, height) for height in (z, z-depth) for x, y in points]
    area = sum(x * next_y - next_x * y
               for (x, y), (next_x, next_y) in zip(points, points[1:] + points[:1]))
    faces = [tuple(reversed(range(length))), tuple(range(length, length*2))]
    faces += [(i, (i+1) % length, (i+1) % length+length, i+length) for i in range(length)]
    if area < 0:
        faces = [tuple(reversed(face)) for face in faces]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    ob = bpy.data.objects.new(name, mesh)
    collection.objects.link(ob)
    ob.data.materials.append(mat)
    if bevel:
        modifier = ob.modifiers.new("Worn corners", "BEVEL")
        modifier.width = bevel
        modifier.segments = 2
        normal = ob.modifiers.new("Face normals", "WEIGHTED_NORMAL")
        normal.keep_sharp = True
    return ob


def surface(scene, rng, cell, mats):
    key, w, h, style, ox, oy = cell
    group = bpy.data.collections.new(f"{key} — {style}")
    scene.collection.children.link(group)
    base, lip, dark, wood, dull_wood, moss, iron = mats
    pick = rng.choice

    def piece(name, points, z, mat, bevel=1.2):
        return relief(group, name, [(ox+x, oy+y) for x, y in points], z, 10, mat, bevel)

    def board(x, y, end, height, z, mat):
        return piece("Timber", [(x,y), (end,y+.5), (end-1,y+height), (x+1,y+height)], z, mat)

    if style == "seal":
        rim = [(w/2 + (w/2-1)*math.cos(i*math.tau/27),
                h/2 + (h/2-1)*math.sin(i*math.tau/27)) for i in range(27)]
        piece("Rolled limestone seal", rim, 0, dark, 4)
        piece("Dressed face", [(w/2+(x-w/2)*.91,h/2+(y-h/2)*.91) for x,y in rim], 8, base, 3)
        for y in range(35,h-25,8):
            x = w/2 + rng.uniform(-39,17)
            piece("Chisel mark", [(x,y),(x+23,y-2),(x+32,y),(x+7,y+3)], 9, dark, .3)
        return
    if style == "sail":
        piece("Linen sail", [(15,7),(w-17,26),(w-8,h-24),(w*.46,h-8),(8,h-23),(5,h*.51)], 0, lip, 2)
        for i in range(1,6):
            x = i*w/7
            piece("Linen folds", [(x,7+i*3),(x+4,9+i*3),(x-4,h-14),(x-10,h-16)], 1, base, .3)
        return

    wood_style = style in {"boat", "hull", "deck", "lift", "rigging"}
    deep = style in {"boat", "hull", "wall", "brick", "bank", "stream", "rock"}
    taper = min(w*.18, 68 if wood_style and deep else 28)
    under = [(w, h*.38 if wood_style and deep else h*.23)]
    for i in range(8,-1,-1):
        x = taper+(w-taper*2)*i/8
        y = h*(.70 + .22*math.sin(i*math.pi/8) + rng.uniform(-.08,.06))
        under.append((x,y))
    piece("Continuous collision lip and cross-section", [(0,0),(w,0)] + under + [(0,h*.27)],
          0, dull_wood if wood_style else dark, 2)
    if wood_style:
        for row,y in enumerate(range(3,int(h*.74),15 if deep else 10)):
            inset = max(1, taper*y/h*(1.45 if deep else .7))
            x = inset
            while x < w-inset-3:
                end = min(w-inset, x+rng.uniform(65,139))
                board(x,y,end,11 if deep else 7,5,pick([wood, wood, dull_wood]))
                if end-x>13:
                    for peg in (x+4,end-6):
                        board(peg,y+3,peg+3,3,6,iron)
                x = end+2
        if deep:
            for x in range(30,int(w)-16,46):
                height = min(h*.68, h*(.44+.24*math.sin(x/w*math.pi)))
                piece("Hull rib", [(x,6),(x+6,6),(x+11,height),(x+6,height+5)], 7, wood)
        if style in {"deck","rigging","lift"}:
            for x in range(13,int(w)-16,33):
                piece("Lashing", [(x,0),(x+3,0),(x+7,17),(x+2,18)], 8, lip, .4)
    elif style in {"brick","wall","altar"}:
        for row,y in enumerate(range(3,int(h*.83),21)):
            inset = max(2, taper*y/h*1.3)
            x = inset
            while x < w-inset-4:
                end = min(w-inset, x+rng.uniform(28,81))
                piece("Dressed masonry", [(x,y+2),(end-3,y),(end,y+13),(end-4,y+18),(x,y+19)],
                      rng.uniform(4,9),pick([base,base,lip]),2.3)
                x = end+2
        for x in range(16,int(w)-10,41 if style=="wall" else 58):
            piece("Buttress", [(x,10),(x+8,10),(x+10,h*.67),(x-3,h*.72)],10,base,1.8)
    elif style == "root":
        for i in range(11):
            x = (w-12)*i/11
            end = min(w-1,x+rng.uniform(w*.15,w*.42))
            y = rng.uniform(h*.41,h*.84)
            bend = rng.uniform(8,y*.65)
            piece("Tangled root",[(x,1),(min(x+13,end),2),(end,bend),(end,y),(end-12,bend+5),(x,y*.33)],
                  rng.uniform(3,11),pick([base,base,dark]),2.6)
        for i in range(int(w//8)):
            x = rng.uniform(2,w-5)
            y = rng.uniform(3,24)
            piece("Moss and leaves",[(x,y),(x+5,y-2),(min(w,x+10),y+3),(x+1,y+8)],12,moss,.7)
    else:
        for row in range(4):
            x = 0 if row < 2 else taper*.5
            while x < w-taper*row/5-5:
                end = min(w-taper*row/6,x+rng.uniform(27,91))
                y = row*h*.17
                top = [(x,y+rng.uniform(1,h*.11)),(end-5,y+rng.uniform(2,h*.08)),(end,y+h*.16)]
                bottom = [(end-8,y+h*rng.uniform(.19,.29)), (x+6,y+h*rng.uniform(.17,.26))]
                piece("Fractured strata",top+bottom,rng.uniform(3,10),pick([base,base,lip,dark]),2.3)
                x = end-2
        for i in range(int(w//7)):
            x = rng.uniform(3,w-4)
            y = rng.uniform(3,h*.16)
            end = min(w-1,x+rng.uniform(3,11))
            piece("Weathered chips",[(x,y),(end,y-2),(end-2,y+4),(x+1,y+6)],11,pick([base,lip,dark]),.5)
    board(0,0,w,4 if style in {"rigging","deck","root"} else 6,13, wood if wood_style else lip)


def build(arena):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    stage = arena["id"]
    rng = random.Random(stage*881)
    src = [("floor",arena["floor"]), *enumerate(arena["platforms"]),
           *((f"shift-{i}",p) for i,p in enumerate(arena["shift"].get("add", [])))]
    entries = []
    for key,p in src:
        style = p["style"]
        entries.append((f"{key}-{style}",p["width"],DEPTH[style],style))
        settled = p.get("settle",{}).get("style")
        if settled and settled != style:
            entries.append((f"{key}-{settled}",p["width"],DEPTH[settled],settled))
    if stage == 3:
        entries.append(("sail",174,128,"sail"))
    if stage == 9:
        entries.append(("seal",177,177,"seal"))
    coords = {}
    x, y, row = PAD, PAD, 0
    palette = PALETTES[stage]
    mats = [material(name,c,grain) for name,c,grain in zip(
        ["Stone", "Lit edge", "Crevice", "Wood", "End grain", "Moss", "Iron"],
        [*palette,palette[1],palette[0],"#6f8746","#564b40"],
        [(.12,.15,.12),(.17,.18,.18),(.10,.19,.1),(.025,.42,.25),(.038,.30,.25),(.69,.43,.61),(.22,.22,.22)])]
    for key,w,h,style in entries:
        if x+w+PAD>WIDTH:
            x, y, row = PAD, y+row+PAD*2, 0
        surface(scene,rng,(key,w,h,style,x,y),mats)
        coords[key] = [x-PAD,y-PAD,w+PAD*2,h+PAD*2,PAD]
        x += w+PAD*2
        row = max(row,h)
    height = y+row+PAD
    camera_data = bpy.data.cameras.new("Atlas orthographic")
    camera_data.type = "ORTHO"
    camera_data.ortho_scale = WIDTH
    camera_data.clip_end = 4000
    camera = bpy.data.objects.new(camera_data.name,camera_data)
    scene.collection.objects.link(camera)
    camera.location = (WIDTH/2,-height/2,750)
    scene.camera = camera

    for name,direction,energy,tint in [
        ("Warm high key",(-.35,-.76,-.55),2.85,(1,.83,.66)),
        ("Cool reflected fill",(.48,.78,-.58),1.15,(.66,.77,1)),
    ]:
        data = bpy.data.lights.new(name,"SUN")
        data.energy, data.angle, data.color = energy, .38, tint
        lamp = bpy.data.objects.new(name,data)
        scene.collection.objects.link(lamp)
        lamp.rotation_euler = Vector(direction).to_track_quat("-Z","Y").to_euler()
    scene.world = bpy.data.worlds.new("Ambient")
    scene.world.color = (.25,.25,.25)
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 12
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 2
    if "--cpu" not in ARGS:
        devices = bpy.context.preferences.addons["cycles"].preferences
        try:
            devices.compute_device_type = "OPTIX"
            devices.refresh_devices()
            for device in devices.devices:
                device.use = device.type == "OPTIX"
            if any(device.use for device in devices.devices):
                scene.cycles.device = "GPU"
        except TypeError:
            pass
    scene.render.resolution_x,scene.render.resolution_y = WIDTH,height
    scene.render.resolution_percentage = 100
    scene.render.film_transparent = True
    scene.view_settings.view_transform = "AgX"
    scene.render.image_settings.file_format = "WEBP"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.quality = 89
    scene.render.filepath = str(OUT / f"a{stage}.webp")
    if "--save-scenes" in ARGS:
        sources = HERE / "scenes"
        sources.mkdir(exist_ok=True)
        bpy.context.preferences.filepaths.save_version = 0
        scene.render.filepath = f"//../../../game/art/arena-overhaul/a{stage}.webp"
        bpy.ops.wm.save_as_mainfile(filepath=str(sources / f"a{stage}.blend"), compress=True)
    bpy.ops.render.render(write_still=True)
    return coords


manifest = ["'use strict';", "// Generated by art-source/arena-overhaul/build.py.", "const terrainAtlases = {"]
for arena in sorted(DEFINITIONS,key=lambda arena: arena["id"]):
    entries = build(arena)
    manifest.append(f"  {arena['id']}: {{")
    manifest.extend(f"    {json.dumps(key)}: {value}," for key,value in entries.items())
    manifest.append("  },")
manifest.append("};")
(ROOT / "game" / "arenas" / "terrain-atlases.js").write_text("\n".join(manifest)+"\n", encoding="utf8")
