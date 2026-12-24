# Red Sea Crossing masters

## Blender 5.3 production scene

[Crossing.blend](blender/Crossing.blend) contains the camera, dawn rig, textured water relief, reef, shell beds, rock supports, spray and a hidden shelf atlas. The four source paintings are packed. The camera looks down the Z axis. World X increases rightward and Y is the negative of the game Y coordinate. One Blender unit projects to one game unit at 1440 × 810. Switch to rendered camera view to inspect the arrangement. Use the game for final color, moving water, camera and gameplay review.

Run from the repository root in PowerShell. Use this command after editing and saving the scene. It reopens the packed scene and exports each collection through its own camera crop. The command leaves the saved scene intact.

```powershell
$blender = 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe'
$script = 'art-source/red-sea-crossing/blender/build.py'
& $blender --background --factory-startup --python-exit-code 1 --python $script -- --from-blend
```

The [builder](blender/build.py) uses Cycles, OptiX where available and a CPU fallback. Append `--cpu` to force CPU rendering. Append `--draft` for low-sample previews under `blender/draft/`. Drafts leave the shipping WebPs untouched. **Omitting --from-blend regenerates the scene from the script and source paintings. A production regeneration replaces Crossing.blend and the seven exports.** Preserve manual edits separately before regenerating. Keep collection names and pass bounds stable for re-export. Node loads the opening and settled arena definitions for the collision guides.

| Export | Game-space crop and usage |
| --- | --- |
| passage.webp | Full camera, 2160 × 1215. The original a0 painting wraps over a sculpted surface with a separate reflective water material. |
| reef.webp | Origin (−72, 324), size 1584 × 486. Separate camera response for near basalt and coral. |
| shoal.webp | Origin (128, 514), size 800 × 256. Split at world x 652 to follow the bank and ramp independently. |
| spray.webp | Origin (220, −36), size 1080 × 540. Left and right halves drift independently. |
| shelves.webp | Opening shelf sampled from the first 480 × 108 cell at (32, 8), using a 416 × 98 region. |
| formations.webp | Four 288 × 256 cells with a (16, 8) origin and a 256 × 248 sample. Order is left pinnacle, low channel, ramp remnant, high shelf. |
| aftermath.webp | Full camera at 1440 × 810. Procedural dawn clouds above layered open water. |

## Painted masters

The original distance painting remains at `game/art/a0.webp`. These three 1536 × 1024 straight-alpha PNG masters were made with built-in image generation. Preserve the origins below when replacing painted passes with Blender renders. Transparent padding is intentional. The client uses only the WebP exports. Geometry lives in [red-sea-crossing.js](../../game/arenas/red-sea-crossing.js).

| Sheet | Content, in source pixels from the top left |
| --- | --- |
| terrain.png | Top bank at (29, 90), second bank at (29, 441), one-way rock at (28, 810). Leave room for the irregular lower edges. |
| sea.png | Wave across the top, waterline around y 145. Coral outcrop below y 450 to the left of x 770. Spray to the right. |
| bluff.png | Far bank plateau from (54, 193) to (1478, 193). Preserve the side overhang and keep the base below the near surf. |

## Export and check

The optional [review script](review.cjs) uses installed desktop Chrome and Playwright Core. The game has no dependency on either. From the repository root in PowerShell, run the setup once, then set NODE_PATH for the current session.

```powershell
npm.cmd install --prefix node_modules/arena-tools --no-save --package-lock=false --ignore-scripts playwright-core@1.66.1
$env:NODE_PATH = (Resolve-Path node_modules/arena-tools/node_modules).Path
node art-source/red-sea-crossing/review.cjs --export
npm.cmd run build
node art-source/red-sea-crossing/review.cjs --built
node art-source/red-sea-crossing/review.cjs --built --edge --check
```

The optional `--export` step writes the three painted [WebPs](../../game/art/red-sea-crossing/) at quality 0.91, with 75% scale for terrain and sea and 50% for the bluff. Run without `--built` to test the working game folder. The review updates screenshots under docs/red-sea-crossing/refinement. Add `--live` for the local HTTP game with keyboard input and a four-player flood sequence. Use `--check` to suppress screenshot writes.

## Bluff prompt

A single hero terrain asset for a premium 2D side-scrolling biblical Red Sea fantasy platform game. Transparent PNG landscape, one isolated rock island cutout, full width, 3:2 image. STRICT FLAT ORTHOGRAPHIC SIDE VIEW. A wide and deep, solid sandstone sea cliff mesa with a perfectly flat, horizontal straight unbroken walkable golden sandstone top lip across the entire plateau, squared sharp top ends. Top lip is about 85 percent of image width. Below it, a very dramatic deep overhang with fractured rust sandstone rock plates, long hanging dark kelp, white barnacles, diagonal layers and large jagged blue-black basalt buttresses, widening into natural broken boulder piles at the foot on both sides, trickles of water pouring off seams in the rock, little warm red branching sea coral fans and seaweed at the BASE. The bottom is widest and can continue down to the bottom of the canvas. Vivid golden sunlight kisses ONLY the very top dusted with sand, with rich warm orange facets just beneath the narrow rim, edges of rocks catch cool turquoise light reflected off seawater below, deep indigo shadows under overhang. Richly illustrated painterly fantasy game art with crisp graphic brush strokes, cinematic animated epic style. No objects sticking above the flat platform surface. Nothing around or behind it, no background or scene, no sky, no ocean or ground plane, no buildings, no characters, no text, no UI, no borders. PORTRAY ENTIRE MASS CENTERED IN FRAME.

## Terrain prompt

An art production sprite sheet of three separate isolated painted rocky terrain ledges for an epic biblical Red Sea fantasy platform fighting game. Landscape 3:2 transparent canvas. Three full long HORIZONTAL stone shelf cutouts stacked vertically, centered one above another, with TRANSPARENT GAPS. Each shelf fills about 92% canvas width and fits in its own THIRD of the image. Very wide and shallow. Completely isolated, NOTHING behind or around them. Strict orthographic SIDE ELEVATION. Each has a perfectly LEVEL FLAT unbroken horizontal sand-dusted upper walkable edge all the way end to end, with squared off corners at the tops. No perspective, only a very thin top visible. The top shelf is a dry seabed bank with rippled golden sand crust over enormous broken layered rust and umber sandstone slabs, deep dark slate blue fractured rock face below and a rugged tapered broken underside. Middle shelf is a DIFFERENT matching cliff of long oblique jagged basalt and sandstone plates, a few tiny seashells, hanging strands of wet marine plants below sides. Bottom shelf is a shallower detached outcrop: a long single flat slab of wet blue-gray rock with a slim warm sandstone top edge and dark faceted underside with barnacle clusters and a few hanging turquoise marine weeds. Dramatic painterly game art, refined brush shapes, graphic readable angular silhouettes and rich secondary details, strong depth and occlusion cracks, like a beautifully hand painted high-end 2D fantasy animation background. Low golden orange sun from above and behind catches the top centimeter, reflected turquoise water light from sides, navy blue shadow underneath. No objects standing on top, no grass sticking up, no buildings, no water, no light effects, no lettering, no UI, no border, no background, no shadows outside shapes.

## Sea prompt

Wide horizontal 3:2 professional environment effects sprite sheet on transparent background, for a side-view epic biblical Red Sea fantasy fighting game. THREE SEPARATE DISTANT ISOLATED ASSETS on transparent. TOP HALF shows one wide horizontal long churning turquoise sea cutaway in strict orthographic side view, like a long rectangular strip of ocean with a low crashing crest running along its entire upper edge, shallow lacy irregular whitecaps and seafoam, wave rushes towards RIGHT, small breaking curl at RIGHTMOST TIP, churning bands of rich teal and aquamarine under the surface, transitioning to deep dark inky navy at the flat bottom. Water spans 100% width, fills TOP HALF edge to edge with continuous water underneath. Keep wave profile LOW. NO sky, no beach. Leave a wide band of completely transparent blank space across the middle below it. In BOTTOM LEFT corner a separate triangular group of dramatic dark jagged layered sandstone boulders dripping with hanging seaweed and barnacles and branching red sea corals, highlighted by golden sun from upper right and turquoise reflections. In BOTTOM RIGHT corner a separate isolated explosion of translucent sea spray, white frothy foam splashing UP in a fan into the air, white-tipped turquoise spray. All three elements separated from one another by clear space. Striking painterly high-end 2D animated fantasy film style, beautiful hand painted brushwork, dynamic detailed highlights and broken shapes, lighting low golden backlight, saturated teal water reflections and navy blue shadows. No letters no frames no borders no people. Transparent PNG.
