"""Export the phase paintings from their 16:9 PNG masters."""
import sys
from pathlib import Path

import bpy

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "game" / "art" / "arena-overhaul"
SOURCE = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
NAMES = ("galilee-calm", "carmel-dry", "ark-storm", "ark-grounded")

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.view_settings.view_transform = "Standard"
scene.render.image_settings.file_format = "WEBP"
scene.render.image_settings.color_mode = "RGB"
scene.render.image_settings.quality = 87
for name in NAMES:
    image = bpy.data.images.load(str(SOURCE / f"{name}.png"))
    if abs(image.size[0] / image.size[1] - 16 / 9) > .02:
        raise ValueError(f"Expected a widescreen master for {name}")
    image.scale(1440, 810)
    image.save_render(str(OUT / f"{name}.webp"), scene=scene)
