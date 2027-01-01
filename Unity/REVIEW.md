# Moses benchmark review Â· 1 January 2027

[Play and controls](README.md) Â· [Architecture, baseline and migration order](ARCHITECTURE.md)

## Stylized Moses

![Stylized Moses close-up](Review/Moses-stylized.png)

The Windows benchmark opens with an original cel-shaded 3D Moses. Swept white hair, expressive eyes, a pointed beard and oversized boots strengthen the silhouette at match distance. The player wears teal and gold. The mirror CPU wears crimson. Both use the existing 14-joint animation layout. The mesh has 12,472 triangles, a palette texture and a URP outline pass. The original model is available through the Stylized field on the Moses asset.

| Opening | Staff contact |
|---|---|
| ![Stylized mirror match](Review/Moses-stylized-match.png) | ![Stylized staff strike](Review/Moses-stylized-strike.png) |

The model uses a fixed expression and closed-grip hands. The Windows smoke run exercised the new rig during staff strikes, hit reactions, Revelation and CPU play. Unity passed all 25 Edit Mode and 2 Play Mode tests with the stylized model selected.

## Phase 1 visual comparison

The left column uses the existing browser review captures from the repository. The right column uses the Windows x64 player rendered through URP at 1440 Ã— 810. These are similar situations with different opponents and framing. The desktop review reads the scene camera into a render texture, which excludes the on-screen HUD. The original reference uses Samson as the opponent. Both Unity characters use Moses.

| Original Canvas | Windows player |
|---|---|
| ![Original dry crossing](../docs/red-sea-crossing/refinement/crossing.png) | ![Moses mirror at tick 31](Review/30.png) |
| ![Original airborne Serpent Staff](../docs/red-sea-crossing/blender/combat.png) | ![Grounded light contact with staff trail](Review/120.png) |
| ![Original settled crossing](../docs/red-sea-crossing/refinement/dawn.png) | ![Unity during the last rise at tick 1840](Review/399.png) |

The original sprite has a wider stance and a stronger silhouette against the bright horizon. The Unity model has distinct cloak folds and a continuous staff arc. The original has richer foam, sunlight, particles and illustrated impact accents. In Unity the banks have textured depth, the feet track the ramp and the camera moves closer during combat. The water, distant rocks and sky use layered imagery. The seam below the ramp, cut edges on the pillars and angular trail remain visible.

| Revelation windup | Converging tides |
|---|---|
| ![Raised staff and weighted sleeve](Review/255.png) | ![Moses visible in front of his tidal wall](Review/304.png) |

The first improvement pass corrected orphaned scenery after a restart, isolated the forearms using mesh connectivity, adjusted the grip and textured the platform tops. The second aligned the rock support, brought the staff forward sooner, put tidal walls behind fighters and added multi-rate clock checks. The close-up still shows the open hand and stretching at the sleeve. The automatic skin and procedural poses are suitable for a gameplay review. A production rig needs new joint topology and hand weighting.

## Gameplay comparison

The JavaScript oracle loads the same scripts as `game/index.html`. The Edit Mode suite replays 13 input scenarios and checks 420 snapshots of both fighters, terrain count, freezes and shot count within 0.0000001. The initial countdown is skipped on both sides. These are sample outcomes, not exhaustive parity or a CPU win-rate study.

| Scenario | JavaScript | Unity |
|---|---:|---:|
| 71 ticks running right from X 390, final X / Y | 851.683 / 538 | 851.683 / 538 |
| First light after three ticks, damage / hitstop | 6.204 / 3 | 6.204 / 3 |
| First light victim velocity after same-tick integration | 4.19137 / âˆ’1.92193 | 4.19137 / âˆ’1.92193 |
| Up heavy after 24 charge ticks, damage | 17.95024 | 17.95024 |
| Serpent Staff damage | 15.51 | 15.51 |
| Up-right Pillar first tick VX / VY | 7.6652 / âˆ’21.465 | 7.6652 / âˆ’21.465 |
| Left ledge catch X / Y / hold | 158 / 697 / 39 | 158 / 697 / 39 |
| Left bank rider Y at tick 1920 | 402 | 402 |

## Checks performed

- `npm.cmd test` and `npm.cmd run build` passed. This includes the original combat, item, Red Sea, other arena terrain, guest, menu and room checks. The tracked JavaScript implementation is unchanged.
- Unity 6000.3.31f1 compiled and passed **25 Edit Mode and 2 Play Mode tests**, with no failures or skips. The five clock cases supply 30, 60, 90, 144 and 240 artificial render intervals per second. Each reaches 120 ticks and the same location over two seconds. This checks timing logic without measuring device performance.
- Play Mode loaded the scene, matched serialized tuning to the tested kit, checked rigs, trails and sound asset availability, fired abilities and checked renderer ownership after restart. A separate Input System fixture drove the adapter and motor with a virtual keyboard and gamepad. It covered move, jump and up special.
- The Windows build succeeded. Its automated 581-frame smoke run launched the actual executable on Direct3D 12, recorded seven world frames, exercised multiple restarts, connected a light and Serpent Staff for 21.714 total damage, triggered Revelation, advanced the terrain and ran the level-five CPU. The process logged completion and exited with code zero. The final seven frames were inspected. The local logs are in `Unity/Logs` and all seven captures are in `Unity/Builds/Windows/Review`.
- Unity's WebGL module successfully built a separate compatibility snapshot before the desktop visual and clock refinements. The four loader and Brotli build files total 21,250,069 bytes. Browser execution, load time, audio unlock, controller mappings, server compression headers and sustained performance remain unverified. The scratch build predates the restart fix. Rebuild it using `-WebOnly` before considering distribution.
- No hands-on match, physical gamepad test, audio listening pass, real-time animation or HUD review, input-latency measurement or lower-spec GPU profile was performed. The smoke path uses scripted commands and camera readback. Check grip, parry cues, crowding at the shelf and offstage framing in live play before approving more content.

## Scope at the review gate

Three-stock local mirror battles with hazards enabled are the only migrated mode. The game omits items, timer, progression, rooms, menus beyond pause, music, other fighters and other arenas. The CPU and swarm use a seeded random stream. Their random sequences differ from the browser. The clock and collision results above use controlled inputs. No roster or arena expansion has been started.
