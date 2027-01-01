"""Transcode the shipped WebP passes to PNG for the Unity texture importer."""
import bpy
import sys
from pathlib import Path

source, target = map(Path, sys.argv[-2:])
scene = bpy.context.scene
scene.view_settings.view_transform = 'Standard'
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'
for name in ("passage","aftermath","reef","bluff","shelves","sea","formations","terrain","shoal"):
    img = bpy.data.images.load(str(source / (name + ".webp")))
    img.save_render(str(target / (name+".png")), scene=scene)
