# Arena terrain and scenery

The nine Blender scenes in `scenes/` contain an orthographic camera and a named collection per playable surface or scenery element. The terrain passes use one atlas pixel per game unit. The top of each cell is its collision lip. `arena-visuals.js` follows the host's live position and shears the pass using the authored slope. Atlas padding separates neighboring cells. Existing distance paintings supply the far scenery. The browser draws interim haze, water, rigging and weather between those layers.

## Build and export

Run these commands from the repository root in PowerShell.

```powershell
$arenaBlender = 'C:/Program Files/Blender Foundation/Blender 5.3/blender.exe'
& $arenaBlender --background --factory-startup --python-exit-code 1 --python art-source/arena-overhaul/build.py --
```

This regenerates the nine shipping WebPs and their coordinate manifest from the arena definitions. Add `--save-scenes` after the trailing `--` to replace the editable scenes as well. Add `--cpu` after `--` to render on the CPU. For hand edits, open the corresponding scene and render its existing camera without changing the resolution or moving the collision lip inside its cell. The render output points to the corresponding runtime WebP.

## Phase paintings

The built-in image generation tool produced these edits from the existing distance paintings. The WebPs are the versioned painting masters. The optional `export-paintings.py` script takes the folder of replacement 16:9 PNG masters after `--` and exports matching 1440 × 810 WebPs. Use the filenames below with a `.png` extension for source files.

| Runtime master | Image direction supplied to the built-in tool |
| --- | --- |
| `galilee-calm.webp` | With `a3.webp` as the input, keep the camera, horizon at 58%, ancient Galilee hills, three boats and painterly brushwork. Replace the storm with layered lavender and navy clouds clearing to warm light from the left. Show dark blue water, low ripples, gold reflections and limp sails. Keep the central fight lane subdued and preserve the original widescreen crop. |
| `carmel-dry.webp` | With `a6.webp` as the input, preserve the coast, horizon, mountains, left-hand altar and right-hand observers. Remove the column of fire, orange glow, rain shaft and pool reflection. Show unlit wood on the altar, a dry stone channel, warm hazy afternoon and dry vegetation. Keep the angle and landmarks aligned. |
| `ark-storm.webp` | With `a7.webp` as the input, keep the rectangular ark profile, tilt, windows, position and wood grain. Remove the rainbow and birds. Paint an earlier storm phase with pewter clouds, cool rain, subdued blue-gray light and deep teal floodwater. Keep the ship silhouette readable. |
| `ark-grounded.webp` | With `a7.webp` as the input, preserve the ark silhouette, angle, crop and windows. Ground the hull on dark layered rock at Ararat, with shallow settled floodwater beyond the rock. Keep the rainbow and gentle light rays high in frame. Align the camera for a gradual transition. |

## Browser review

Run `npm run build` and `node scripts/arena-review.mjs` with desktop Chrome installed. The review draws opening, warning, transformation and settled snapshots from four-fighter team matches and saves browser captures and timing measurements in `dist/arena-review`. Pass the client directory, browser executable, and output directory in that order to use another build or browser. Append `--benchmark-only` to skip capture files. The benchmark reports CPU time for Canvas draw calls and the browser's delivered frame intervals separately.
