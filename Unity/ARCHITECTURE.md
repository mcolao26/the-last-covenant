# Crossing benchmark architecture

## Baseline and scope

The source is Git commit `30067a2b59b585c2eef77675255b6f52f3cfe34d` on the starting `migration/unity` worktree. Its subject is “Merge origin main and reconcile the project handoff”. The baseline uses the original held-light chain. Later experimental Moses animation timings and proposed balance changes are excluded. No JavaScript source, save, room packet, fighter ID or arena ID changes are required.

The untracked Unity 6.3 LTS template was named `The Last Convenant/` on this workstation. The independent `Unity/` project uses its package versions, settings and URP renderer assets. The benchmark starts immediately with three stocks, normal damage, launch, gravity, speed and meter rate, hazards on, no items, no clock and one level-five mirror opponent. This isolates Moses (1) on Red Sea Crossing (0). Restart, stationary practice, meter fill and collision outlines are local review tools.

## Audit and migration boundary

| Source inspected | Decision |
|---|---|
| `game/main.js`, `game/combat.js`, `game/data.js` | Port the 85 ms frame clamp, 60 Hz accumulator, held actions, eight-tick tap buffer, 1440 × 810 world, positive-down Y, per-tick velocities, timer order, hitstop and cinematic freezes. Unity renders one world unit per 100 game units. No dynamic rigid bodies, root motion, animation events or PhysX contacts control combat. |
| Fighter registry, fighter guide, Moses definition, visuals and balance docs | Preserve ratings, base attacks, trait and special parameters. The JS callbacks and closures require C# implementations. A serialized fighter asset holds the kit, prefab and atlas. No other movesets were ported. Shared running, painted frames and extra staff overlays are replaced by bone poses and one weapon. |
| Arena guide, Red Sea definition, renderer, Blender production notes and regression captures | Keep authored linear spans, keys, ceiling-free one-way landings, slope seams, swept landings, rider transfers and recovery. Reuse original render passes on depth-separated scenery and mesh relief. The sea telegraphs moving support and has no additional damage volume. Other stages have distinct weather, phase signals, shifts and moving surfaces. |
| `game/art`, `game/sound`, `art-source` | Reuse the Blender-produced passage, reef, shelf, formations and aftermath, painted terrain, bluff and surf, and 12 local effects/voice cues. WebPs require transcoding. The ten arena Blender files are production sources. No portable skeletal character is checked into the JS baseline. Canvas atlases, menus, CSS, browser fonts and Web Audio playback need different presentation in Unity. No music is included. |
| `cpu` and device sampling | Use Unity Input System polling and queued edges. Preserve stick thresholds, recovery priorities, ranged decisions and level-dependent cadence. Seeded System.Random gives repeatable runs locally. JS Math.random and the .NET stream differ. CPU and swarm trajectories are not bit-identical. |
| `test.cjs`, `scripts/*test*`, `simulate.cjs`, balance and handoff docs | Keep the JS suite as the broad regression oracle. Export a focused two-player trace against the exact script order in index.html. Use independent Unity tests for collision, kit, skin, presentation, input and scene loading. CPU win rates, the economy, online play, bosses and remaining content are outside this benchmark. |

## Runtime boundaries

- `Assets/Benchmark/Simulation` is an assembly with no Unity references. `Match.Step` accepts two commands or asks the CPU for the second. It handles freezes, terrain, scheduled actions, fighter timers, actions, melee, movement, blast bounds, shots and a second bounds check in source order. Only simulated ticks age attacks. A cue has no authority to deal damage.
- `Motor` integrates acceleration, gravity, jump and launch movement. `Crossing` supplies surfaces and seam queries. Landings use previous/current surface equations and reject intersections beyond the spans. Ledge recovery ignores temporary tablets. A successful landing or ledge resets Pillar use. `Hitboxes` exposes the distinct melee and shot hurtboxes, radial tests and swept wall blocking.
- `Assets/Moses.asset` contains the ScriptableObject. `Definitions.cs` supplies defaults for new assets and standalone tests. `Combat.cs` handles strikes, scaled damage, percentage launch, guard, parry, hitstop and KO prediction. `Abilities.cs` handles cast interruption, delayed swarm release, tablet replacement, projectile reflection and Revelation.
- `Benchmark` samples input and advances time. `MosesView` evaluates the weighted FBX, body turns, step cycle, staff grip, windup, follow-through and trail. `CameraRig` follows combat, pulls back for the shift and focuses on Revelation. `SeaView` generates relief geometry with a walkable lip. `Effects` pools projectiles and impact rings. `Display` owns HUD, prompts and optional collision outlines. Rendering never supplies positions to the simulation.
- `Assets/Editor/BuildCrossing.cs` creates the scene and asset links, preserves existing serialized tuning and builds a named target. `Tools/verify.ps1` runs the two suites and desktop build, optionally captures the player, or evaluates WebGL in a disposable copy. Regeneration replaces the generated scene. Keep manual scene edits elsewhere.

## Balance checkpoints

| Behavior | Values in ticks and original units |
|---|---|
| Moses | Power 7, speed 4, weight 6, range 10, recovery 6, size 121. Promised Land multiplies grounded launch by 0.86. |
| Movement | Top speed 6.76, steering 0.27 grounded and 0.105 airborne, gravity 0.695, fall cap 23, jumps 17.8 and 16.3, coyote 6, ledge hold 39, ledge immunity 29. |
| Normals | Light range 106, ages 3–9 inclusive, power 6/8/10, cooldown 15/15/23. Heavy range 137, ages 9–18, power 14 + 0.14 per charge tick up to 56, cooldown 34. Throw range 75, ages 5–11, power 11, cooldown 29. |
| Serpent / Locusts | Interruptible startup 6, speed 12, power 15, size 48, life 30, cooldown 38. Seven insects four ticks apart, speed 7, power 3, size 24, life 68, force 0.55, cooldown 50. |
| Pillar / Tablets | Lift 22.16 before integration, horizontal 8, burst 89/8, fire power 12, cooldown 40. One 150-wide shelf per caster with a 55-radius blocker, power 10, life 240, cooldown 90. |
| Revelation | 90 frozen frames, duration 74, cooldown 76. Opposing walls speed 13, power 30, size 188, life 64, force 1.37. Tick 61 burst radius 220, power 24, force 1.33. |
| Crossing | Warn 1260, split 1560, ramp handoff 1620, gaps open through 1680, shelf rises from 1740, settle 1920. Step up/down 10/12, contact 3, seam and landing tolerance 2. |

## Model provenance and limitations

The local Hunyuan3D review pipeline selected candidate B over A and the earlier TripoSR result. The limb-refined source used here is `C:\game\tools\Hunyuan3D\projects\moses-review\limb-review\final\moses.blend`, SHA-256 `BA0C8225B9CE89C0AC6BA2CD42BD9D2C8E596F7CB9924766F0AED1F1D05309D3`. It contains a single unrigged 1.8 m character with 376,907 vertices, 753,818 triangles and a companion 2048² base-color PNG. The source, camera, studio floor and alternate candidates stay outside Git.

Blender 5.3.1 simplifies the character to 28,266 vertices and 56,536 triangles before FBX export. Unity may split vertices at UV seams. The script assigns up to four smooth weights across 14 joints. The waist, cloak, sleeves, hands and beard share topology. Expect stretching at the hem and shoulders, partly joined fingers, an approximate grip and occasional clipping. The rig has no facial or finger articulation, authored clips, physical cloth or separate PBR maps. Production work should retopologize the joints, separate the cloak, paint weights, add explicit hand sockets and author clips against the existing tick windows.

## Proposed sequence after approval

1. Lock this benchmark and extend trace coverage before extracting shared fighter policies from Moses. Add Jesus and Mary to test water recovery, counters, ally support and barriers. Pair with Sea of Galilee and its gusts.
2. Add Abraham and Joseph the Carpenter to test armed traps, linked structures, durability and recovery restrictions. Add Jericho and Babel for layered moving terrain and scripted collapses.
3. Add Pontius Pilate, David, Goliath and Samson. Test stances, ranged precision, armor and throw scaling in Valley of Elah and Mount Sinai.
4. Add Noah, Elijah, Peter and Joseph the Dreamer alongside Noah’s Ark, Mount Carmel and Garden of Eden. Cover weather, fire, pull locks and timed attacks.
5. Finish with Esther, Michael and Satan, then the Lions’ Den. Validate all stable identifiers, costumes, AI matchups and stage transitions. Gate items, bosses, other modes, save migration and network compatibility separately.

Each wave needs recorded traces, motion review, input latency measurements and CPU matchup comparisons before further expansion.
