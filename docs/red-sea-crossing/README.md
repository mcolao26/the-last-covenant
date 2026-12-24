# Red Sea Crossing | Blender reference

## Seam and sea-return refinement

The lower bank and ramp now meet at (652, 638), and the ramp and far bank meet at (825, 538). The drop-through shelf sits above the lower crossing. The ground resolver follows authored connections at exact edges and uses a swept landing check against platform spans. Red Sea uses a 10-unit up step, 12-unit down step, 3-unit contact tolerance and 2-unit seam and landing tolerances.

| Tick | Change |
| --- | --- |
| 1260 | Five-second warning and camera pullback begin. |
| 1560 | The lower bank splits under its riders. Both pieces rise with the foot of the ramp as it flattens. |
| 1620 | The ramp hands off to its remnant. The remnant and channel move apart and open gaps. |
| 1680–1800 | Opposing breakers cross the lower arena and reveal open water behind the five platforms. Scripted zoom reaches 0.80×. |
| 1920 | All formations settle. The highest shelf is at Y 305 and the lowest channel is at Y 558. |
| 2040 | The scripted zoom returns control to normal fighter tracking. |

[Opening](refinement/crossing.png) · [Warning](refinement/warning.png) · [Fracture](refinement/fracture.png) · [Breakers](refinement/breakers.png) · [Crest](refinement/crest.png) · [Settled arena](refinement/dawn.png) · [Four-player guest view](refinement/four-player.png) · [Live four-player return](refinement/live-return.png)

The tests exercise both joins in each direction, all fighter running speeds, Wing Dash, high-velocity landing, rider and ledge handoffs, pickups, and hazards-off behavior. The browser review renders a serialized four-player guest snapshot with the same platform keys. The two additional WebP passes add about 340 KiB. See the [art source guide](../../art-source/red-sea-crossing/README.md) for export and review commands.

---

## Prior Blender pass

![Moses and Samson during the live desktop match](blender/live.png)

## Current game captures

These 1440 × 810 captures show the packaged JavaScript game. The [live match](blender/live.png) uses the normal game loop and a CPU opponent. The remaining captures use scripted inputs for repeatable comparisons.

| Shot | Painted pass | Blender pass |
| --- | --- | --- |
| Dry crossing | [Opening](crossing.png) | [Opening](blender/crossing.png) |
| Serpent Staff | [Combat](combat.png) | [Combat](blender/combat.png) |
| Returning sea | [Warning](warning.png) | [Warning](blender/warning.png) |
| Rising ledges | [Surge](surge.png) | [Surge](blender/surge.png) |
| Far bank | [Dawn](dawn.png) | [Dawn](blender/dawn.png) |

## Review findings

The first painted pass left a narrow unsupported ramp, repeated wet shelves and identical spray cutouts. Blender now projects the existing illustration over curved relief and adds a lit foreground reef, a rock foundation, separate shelf profiles, crest spray and fine runoff. In the game, cool reflected light and mist give way to the original warm dawn. The permanent bank retains its painted face. The renderer follows the live platform list and the original warning, shift and removal times.

The other nine arenas still use the shared polygon treatment over their painted backgrounds. The mismatch is especially clear on the uniform brick shelves in Babel, rock slabs on Sinai and in the Lions’ Den, and the decks of Galilee and Noah’s Ark. These are observations from the definitions and shared renderer. No changes were made to those arenas.

## Blender pass checks

- Blender 5.3.1 ran in background mode, built [the packed scene](../../art-source/red-sea-crossing/blender/Crossing.blend), then reopened it and rendered the five WebPs again. The [production guide](../../art-source/red-sea-crossing/README.md) covers regeneration, artist edits and exports.
- The five additional files total 787,502 bytes. The full Red Sea subdirectory totals 1,705,914 bytes. The original background remains available for menus and as a loading fallback. The game has no Blender runtime dependency.
- Combat, guest snapshots, menus, rooms and the packaged build passed. Chrome and Edge checked the platform keys, both removal ticks, minimum camera zoom, reduced motion, hazards off and the 1280 × 720 display size. A transient pixel mismatch in the reduced-motion check prompted a change from polygon clipping to source cropping. Repeat checks passed.
- The local Chrome match sampled 828 frame intervals over 4.6 seconds, with 5.6 ms median and 5.7 ms at the 95th percentile. This measures browser frame scheduling on one Windows PC. A public multiplayer session and lower-end hardware remain untested.

**Review gate** · Arena 0 is ready for visual review. Expansion to the remaining arenas is on hold.

---

## Earlier production plan and painted pass

**Review scope** · One playable reference at native 1440 × 810. Keep the other nine arenas on their current renderer until art direction, readability, motion and desktop frame cost have been reviewed.

![Moses lands a midair hit on Samson above the dry crossing](combat.png)

## Game captures

These are full 1440 × 810 browser screenshots with the game HUD intact. The review script drives the actual match simulation with scripted inputs and pauses between ticks for capture. The four phase shots use neutral inputs to isolate the environmental change. The combat shot uses movement, jumps and attacks in a separate bout.

| Frame | What to look for |
| --- | --- |
| [Original](before.png) and [reference](crossing.png) · tick 120 | Compare the ramp, depth of the banks and separation of fighters from the horizon. |
| [Combat](combat.png) · tick 109 | Check the airborne silhouettes, staff impact, nameplates and damage readout. |
| [Warning](warning.png) · tick 1500 | The water moves in from the left and warm light marks the surfaces that will go away. |
| [Surge](surge.png) · tick 1640 | At 0.84× zoom, the two wet shelves rise above the wash and the ramp remains in play. |
| [Dawn](dawn.png) · tick 1810 | The ramp is gone. Check the gaps between the three thin shelves and the solid far bank. |

## Audit

| System | Existing behavior | Production implication |
| --- | --- | --- |
| Artwork | The ten a0–a9 WebPs are single 1104 × 621 paintings. a0 has a strong vanishing point, a pillar of fire, fish, a distant procession and a bright reflected path. | Preserve the illustration and menu key. Suppress the high-contrast ground behind fighters. Separate nearer elements for depth. |
| Rendering | paint.js stretches and pulses the picture in screen space, then adds a common vignette and particles. Styled surfaces use flat polygons and regular cuts. | Use a locked horizon, painted cutouts and localized motion. Keep fighter effects, nameplates, HUD and recovery markers in their existing passes. |
| Collision | combat.js builds g.plats at 60 Hz. Solidity, slope, drop-through and ledge rules are independent of art. Guests receive the same platform keys and coordinates. | Anchor each sprite at the top left, scale to live width and shear by rise / width. Leave collision tolerances, keys, spawns and packets alone. |
| Camera | The world scales about (720, 405), down to 0.77 for separation, targeting 0.84 during the shift. Shake applies only to the world. | Give near scenery a fraction of the zoom. Cover the wider view. Paint platform edges and incoming water in world space. |
| Hazard | A blue rectangle starts at the warning and retreats at the shift before refilling. Ground removal and rising rocks change traversal. Water has no damage volume. | Telegraph the lost footing, carry the crest forward continuously and keep the entry edges of the new rocks visible. Never imply an instant kill. |

## Art direction · First light

Frame a deep, quiet crossing between violent walls of water. The fire and sunrise share one warm backlight. Turquoise reflected light catches wet stone, with indigo in the crevices. Reserve the sharpest warm highlights for the thin walkable lips. Use thick fractured banks for solid ground and slender, weed-fringed shelves for one-way surfaces. Keep the central lane clear of foreground dressing. Use irregular rhythms in foam, spray and drifting embers. Leave the HUD and fighter silhouettes unobstructed.

## Shot and gameplay schedule

| Tick | Direction | Collision checkpoint |
| --- | --- | --- |
| 0–1379 | Cool shadow, glints of fire, peripheral surf | Lower bank x 177–657 at y 638. Ramp x 652–857 climbs 100. Rock x 630–834 at y 547 meets the right bank x 825–1275 at y 538. |
| 1380–1559 | Daybreak grows. Send foam towards the exposed left edge on the existing warning. | All starting surfaces still live. |
| 1560–1709 | Break across the vacated bank. Let runoff and spray mark the rising shelves. | Lower bank disappears immediately. Two ledge-enabled shelves start at y 658 and 659 and rise to 579 and 550 over 165 ticks. Ramp stays solid. |
| 1710–1725 | Wash out the ramp and settle the surge. | Ramp removed at 1710. Retain middle rock and right bank. |
| 1726 onward | Hold warm light and rolling tide. | Four surfaces. No extra damage or collision. |

## Production and review

1. Keep layered sources in [art-source](../../art-source/red-sea-crossing/). Where Blender is available, use an orthographic camera with a 16:9 guide, one world unit per pixel, a separate non-rendering collection for the live collision guides, and separate terrain, surf and foreground collections. Key from behind and use cyan fill. Render straight-alpha PNG passes with transparent film. Match the atlas guides before export. The current workstation uses painted PNG masters.
2. Ship only local WebPs under game/art/red-sea-crossing. Target under 1 MiB of incremental compressed art. Reuse the existing image cache, avoid per-frame raster filters and pixel reads, and fall back gracefully while assets decode.
3. Check unscaled desktop captures at opening, warning, surge and settled tide, then look at full zoom-out and reduced motion. Verify no false footholds, cracks at joins, clipped world edges or lost HUD contrast. Test hazards off past the shift and online snapshot rendering. Compare frame time against the 16.7 ms budget on target hardware before expanding.
4. Review this arena in motion with players before scheduling further arenas. Collect feedback on whether players can predict which footing vanishes and distinguish the ramp, ledges and background at a glance.

## Earlier painted build results

The [arena renderer](../../game/arenas/red-sea-crossing-visuals.js) reads the unchanged [arena definition](../../game/arenas/red-sea-crossing.js) and live platform list. The three [WebP exports](../../game/art/red-sea-crossing/) total 918,412 bytes (897 KiB). The cache creates one additional small canvas for the feathered wave tip. Source masters, review tooling and screenshots remain outside the packaged game.

- `npm test` passed combat, menu, room and guest snapshot checks. `npm run build` passed.
- Headless Chrome 159 and Edge 159 ran the packaged client. Checks covered the warning, both removal boundaries, rising platforms, 0.77× zoom limit, reduced motion, unchanged terrain with hazards off, a recorded hit and a 1280 × 720 canvas layout. A separate four-fighter inspection at minimum zoom showed the surf covering the full frame.
- Over 150 animation-frame intervals during the surge, the local median was 5.6 ms in both browsers. The 95th percentile was 5.7 ms in Chrome and 5.6 ms in Edge. These describe headless browser scheduling on one PC. GPU frame cost and sustained play on lower-end desktops still need hands-on review.
- The [source guide](../../art-source/red-sea-crossing/README.md) includes the original prompts and atlas coordinates. The first pass preceded the Blender installation.

**Decision pending** · Play the full shift at desktop size and check the warning, recovery route and effect contrast before approving this direction for another arena.
