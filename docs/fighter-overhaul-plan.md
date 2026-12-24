# The Last Covenant fighter overhaul proposal

Phase 1 · Awaiting consolidated approval · Current branch `main`

## Reading the numbers

- **Current** values come from the browser-loaded registry and fighter files, with behavior resolved through `combat.js`, `paint.js` and `online.js`. **Proposed** values are design targets awaiting approval. All times are simulation ticks at 60 Hz. Cinematics and hitstop pause those ticks.
- **S/C/R** means startup, shared action cooldown from input, and nominal post-release lockout, calculated as C − S. A hit can clear the recipient's shared cooldown. Walking, drift, jumping and other engine actions can have separate gates. Use the existing interruptible cast path for proposed startup, including its movement rules. **D/F/L** means base damage, knockback multiplier and vertical launch coefficient. Areas are active for one check per listed pulse and default to F 1, L .70. Current areas check distance against the stated radius plus 25% of target size. **P(vx,vy; size; life; travel)** reports projectile speed, collision size parameter, maximum lifetime and calculated center travel before clipping, contact, reflection or replacement. Travel is horizontal unless labeled vertical. A frontal helper spawns at (caster x + 40 facing, caster feet − 55). Projectiles are live from their first shot update until expiry and default to F 1, L .59. Collision half-extents are size + .19 × target size horizontally and size + .40 × target size vertically. Ultimate projectiles pierce with default F 1.37, L .78. Ultimate bursts default to F 1.33, L .83. Offsets are in facing direction unless otherwise indicated.
- Special startup is currently 0 for all 44 moves. Default pose/badge are 17/40 ticks from input. A proposed delayed move should show release at S, with its pose extending at least through release; FX only use authoritative timing. Unless stated, standard specials work on ground and in air, projectiles have no bespoke owner cap or durability, and specials grant no defense. Listed current entity counts give spawns per cast or simultaneous lifetime-based limits where relevant. Hit interruptions can permit early recasts, so current cooldown alone is no hard cap. Proposed ordinary projectiles keep current engine guard, parry, dodge, reflection and team rules unless the row specifies an exception.
- **U(x,y)** uses the caster's position and body center at cinematic release. Timings in ultimate rows are relative to that release; direct calls are at 0 and queued delay 0 executes at 1. All 11 current ultimate settings are **duration/cooldown/pose/cinematic 74/76/70/56**. All proposals retain **74/76/70/56** and require 100 meter. Duration is caster immunity and prevents ordinary actions. Cinematics freeze combat. Proposed delayed spawns stop if the caster is out, respawning or has lost the ultimate state; already spawned attacks finish their listed lifetime. An ultimate **group** shares a successful-hit limit of one per target across its components. Shielded, parried or otherwise rejected hits consume no successful-hit slot. Separate groups can connect individually with ordinary hit i-frames still applied. Damage ceilings below are the sum of group maxima before scaling.
- Actual direct damage is base × (.81 + .032 × attacker power rating) × match damage, with Pilate's current boost adding ×1.26. Launch also depends on target damage, weight, ground traits and rules. Horizontal ground speed cap is 4.6 + .54 × speed. Range rating changes normal reach. Difficulty is descriptive. Values for velocities are units/tick. Up launches below are at gravity 1. All Up specials consume one recovery until a platform landing or ledge. Noah's own Floodgate is excluded from resets in the proposal, with real arena landings and ledges still resetting. Proposed recovery movement other than dash and teleport integrates through physics and player input, so launch values are specified without promising an exact endpoint.

## Registry, base stats and normal attacks

Ratings are power / speed / weight / range / recovery / difficulty. Every rating and sprite-size value is retained. Reach is calculated light / heavy / grab.

| ID | Fighter | Current ratings | Proposed ratings | Size current → proposed | Normal reach current → proposed |
|---|---|---|---|---|---|
| 5 | Pontius Pilate | 7/6/7/5/5/5 | 7/6/7/5/5/5 | 120 → 120 | 91/117/75 → 91/117/75 |
| 6 | David | 5/10/3/9/7/6 | 5/10/3/9/7/6 | 98 → 98 | 103/133/75 → 103/133/75 |
| 7 | Goliath | 10/2/10/8/3/3 | 10/2/10/8/3/3 | 159 → 159 | 100/129/75 → 100/129/75 |
| 8 | Samson | 10/6/9/3/5/4 | 10/6/9/3/5/4 | 139 → 139 | 85/109/75 → 85/109/75 |
| 9 | Noah | 6/4/7/9/6/7 | 6/4/7/9/6/7 | 119 → 119 | 103/133/75 → 103/133/75 |
| 10 | Elijah | 8/6/4/9/8/6 | 8/6/4/9/8/6 | 116 → 116 | 103/133/75 → 103/133/75 |
| 11 | Peter | 7/7/6/6/7/4 | 7/7/6/6/7/4 | 117 → 117 | 94/121/140 → 94/121/120 |
| 12 | Joseph the Dreamer | 5/8/4/8/8/10 | 5/8/4/8/8/10 | 107 → 107 | 100/129/75 → 100/129/75 |
| 13 | Esther | 6/9/4/6/7/7 | 6/9/4/6/7/7 | 112 → 112 | 94/121/75 → 94/121/75 |
| 14 | Michael the Archangel | 8/8/5/6/10/6 | 8/8/5/6/10/6 | 129 → 129 | 94/121/75 → 94/121/75 |
| 15 | Satan | 8/9/5/7/8/8 | 8/9/5/7/8/8 | 124 → 124 | 97/125/75 → 97/125/75 |

| Normal | Current D/F and input | Current startup / active ages / cooldown / remaining ticks after last active age | Proposed |
|---|---|---|---|
| Light chain | 6/.84, 8/.84, 10/1.08, with 35-tick chain window | 3 / 3–9 (7 checks) / 15,15,23 / 6,6,14 | Same, with distinct visual beats |
| Charged heavy | 14 + .14 × charge / 1.17 + .003 × charge, charge 1–56, 14.14–21.84 base damage, F 1.173–1.338 | 9 after release / 9–18 (10 checks) / 34 / 16 | Same, including charge and release |
| Grab | 11/1.16, bypasses shield, parry and counter in harm; eligible non-boss targets reposition to +45 facing, feet −15 | 5 / 5–11 (7 checks) / 29 / 18 | Same except Peter reach and Samson's passive multiplier |

Attack age 1 is evaluated on the input/release tick. Each normal can attempt each target once. Normal startup adds horizontal velocity +2 facing (heavy +3). All three types use the same directional geometry in air or on ground. The normal center is +.52 × reach forward or +.15 × reach on up attacks, and vertically starts at feet − .49 × own size, with offsets of 0 neutral/side, −67 up, +30 grounded down or +63 aerial down. Collision half-extents are .58 × reach + .21 × target size, and 37 neutral or 55 directional + .38 × target size. L is .61 neutral/side, 1.15 up, .32 grounded down and −.96 aerial down. Basic dodges use vx 14 with input, 15 dodge ticks, C 27 (Esther 17 currently), and once per airborne sequence with vy −2 in air.

Currently these 11 use the shared idle bob, run gait, attack/airborne atlas frames and directional attack tilt, slash FX on the first active tick for 11 ticks, generic charge glow, grab ring, impact, dodge afterimage, guard/counter rings and standard ultimate splash. None has a dedicated visuals module. The current ability FX listed below are in addition to those defaults. For Phase 2 each fighter gets a dedicated visuals module. Each fighter's light chain, up/down, heavy, aerial, grab, idle and run details below follow the existing authoritative attack/pose states. Shorten or suppress duplicate generic effects where the dedicated effect already shows the hit clearly.

## 5 · Pontius Pilate

**Current** counterattacker with strong close-range defense, moderate weight and average mobility. **Proposed** formation commander who holds a lane with spear spacing and earns one riposte reward by reading an approach. Normalized command damage and a committed, vulnerable bash leave him open after a baited counter or a vertical approach.

| Move | Current | Proposed |
|---|---|---|
| Neutral · Legionary Thrust | 0/34/34, vx +13, area x +77 radius 80, D/F 15/1. Slash +70, size 125, life 17. | **7/36/29**, vx +8, x +84 radius **71**, **16/1.06**. |
| Side · Shield Bash | 0/34/34, vx +17; dodge 10, dash 13. 4 area checks at elapsed 0/4/8/12, x +34, y feet −54, radius 63, 9/.94 each. | **8/44/36**, vx +15 for **12** ticks of committed dash, then normal acceleration; **no dodge**. One area check **6** after release at x +48/feet −54, radius **68**, **13/1.12**. End dash on hitstun or KO. |
| Up · Imperial Leap | 0/34/34, vy −21.35, vx 8 × input; radius 89, 10/1. | **0/38/38**, vy **−21.35**, vx **8 × input**, radius **84**, **9/1**. |
| Down · Wash My Hands | 0/45/45; 30 reflect/counter ticks. Blocks non-grab harm including direct ultimate areas, and reverses moving non-ultimate shots. A generic blocked hit grants 12 i-frames, 3 meter and 19 attacker stun. | **4/54/50**, one trigger in a **14**-tick stance. Counter hostile non-grab direct hits within **135** center units, or reflect one eligible hostile moving projectile using existing vx × −1.3, vy × −1, life +28. Exclude ultimates, allied hits, hazards, structures, protected shots and grabs. Direct riposte **14/1.10/.62** through normal defensive eligibility except guard/parry, with **no** extra 12 i-frames or 19 stun; meter **3** once. |
| Passive · Roman Authority | Direct counter returns incoming D +4 at F 1.10/L .62; successful counter or eligible parry/reflect grants **360** ticks of ×1.26 damage on all subsequent direct hits, including the riposte/reflected shot itself. | Successful stance trigger primes **one** damaging neutral/side special hit at ×**1.18** for **150** ticks. Applies to first eligible opposing fighter hit, expires on consumption, timeout or KO. Exclude riposte, reflected shots, ultimates and friendly fire. |
| Ultimate · By Order of Rome | At 0, two primary rows P(±13,0;124;64;832) D30 from x 720∓810, y 471; two secondary rows P(±13,0;96;78;1014) D13 another 160 outward, y 488. At 61, burst x 720/y460, radius 192 D19. Up to 4 live projectiles. | Keep **2** primary rows only, one group, launch at **18** from arena edges **120** outward at floorY **−90**. P(**±14,0;90;62;868**) D **26**, F **1.25**. At **62**, separate burst at arena midpoint/floorY **−75**, radius **165**, D **17**, F **1.28**. Ceiling **43**. |

Animate shield jab → shield rim → spear follow-through, upward spear, low shield sweep, planted heavy thrust, tucked aerial thrust and a wrist catch. Add measured idle/stride shield movement, hand-wash anticipation, brace break/authority crest, and marching silhouettes with lane and center warnings. The shared row hit gate prevents overlapping formations from collecting multiple spear hits.

## 6 · David

**Current** sharpshooter with exceptional speed, range and light normals, but very low weight. **Proposed** precision marksman with one fast straight shot, one arcing bank shot and one short low lane. Close space during the sling wind-up or vary jump height to force a bad projectile choice.

| Move | Current | Proposed |
|---|---|---|
| Neutral · Sling Stone | 0/23/23; P(17,0;19;68;1156), D9 or 19 on every fifth neutral cast, F1. | **4/24/20**; P(**18,0;16;44;792**), **8/.90** or **15/1.12** on fifth. |
| Side · Ricochet | 0/34/34; P(14,+4;24;99;1386), 11/1, gravity +.25; repeated floor-plane bounce, engine tests y > floorY −18, resets y to floorY −21 and vy to −max(5, abs(vy)). | **8/40/32**; P(**13,+3;22;62;806**), **11/1**, gravity **+.23**; same bounce behavior. |
| Up · Shepherd’s Vault | 0/34/34, vy −22.97, vx 8 × input; radius 89, 10/1. | **0/38/38**, vy **−22.97**, vx **9 × input**; radius **75**, **7/.88**. |
| Down · Low Sling | 0/34/34; P(15,+3;22;52;780), 13/1, same floor-plane bounce, zero gravity. | **7/34/27**; spawn x +40, feet **−23**; P(**16,0;17;31;496**), **10/.94**; zero gravity and zero bounces. |
| Passive · Sure Aim | Counter increments at release, including misses; fifth stone is 19 vs 9, same F1. Counter survives a stock loss. | Count **5** completed neutral releases, misses count, interruptions before release do not. Reset to **0** on KO; HUD reads **0–4** and flags the next release at 4. Fifth stone **15/1.12**, regular **8/.90**. |
| Ultimate · Giant Slayer | Aim line size 1470 for 29; at 25, P(39,0;68;41;1599), D51. | At **30**, from locked U(x,y)/facing P(**40,0;53;38;1520**), **46/1.40**. One projectile and a warning band aligned to that lane from release through tick 30. Ceiling **46**. |

Animate hand feint → sling backhand → stone pouch strike, overhead sling, low sweep, broad heavy sling wind-up, compact aerial flick and collar grab. Add loose sling idle/stride movement, true low-lane and bank trails, fifth-stone glint and a clear shot corridor. Neutral has less reach and a smaller hurt test, so top foot speed buys positioning instead of near-full-stage pressure from safety.

## 7 · Goliath

**Current** heavyweight with excellent natural reach and launch power, the slowest walk/run cap and the weakest nominal Up lift. **Proposed** armored line breaker who commits to one large swing at a time. Use grabs, committed hits or offstage pressure to defeat his armor.

| Move | Current | Proposed |
|---|---|---|
| Neutral · Great Spear | 0/34/34; P(14,0;46;26;364), 18/1. Rotated spear prop. | **11/45/34**; P(**15,0;37;25;375**), **19/1.16**. |
| Side · Armored Charge | 0/34/34, same dodge 10/dash 13 and four 9/.94 pulses, positions and timing as Pilate. | **10/50/40**, vx **13** for **13** ticks; armor on elapsed **0–9** from release; **no dodge**. One area check **8** after release at x +58/feet −60, radius **73**, **17/1.23**. Ends on interrupt or KO. |
| Up · Titan Leap | 0/34/34, vy −19.73, vx 8 × input; radius 89, 10/1. | **0/40/40**, vy **−19.73**, vx **7 × input**; radius **100**, **11/1.05**. |
| Down · Earth Stomp | 0/34/34; radius 156, 17/1.20. | Grounded at input and release, **13/50/37**; radius **140** centered x/feet −30, **18/1.22/.58**. Leaving ground before release cancels the damage. |
| Passive · Bronze Armor | While heavy is charging, incoming base damage **<12** still deals damage and causes hitstop and i-frames, but does not launch, stun or clear the charge. Applies broadly inside the non-boss harm path, even to low-power grabs; separate post-hit control can still move him. | Same **<12** threshold during heavy hold and the **10** active armor ticks on Side. Non-grab, non-ultimate hits only. Damage still applies. Suppress subsequent pull/stun on armored contact; ordinary grabs and ultimates launch normally. |
| Ultimate · Champion of Gath | Two rifts at x ±98i, y534, i=0…7; delays 4i (first at 1); i=0 doubles center. Each radius 105, **25/1.18/1.18**; 16 area checks, generic rise at y522, size144, life23 each. | **7** marked rifts total, all one group. Center at **16**, three symmetric pairs at **22/28/34**, x offsets **±115/230/345**, y **floorY −68**. Radius **89**, **32/1.32/1.05**. Ceiling **32** with broad coverage. |

Animate pommel check → forearm → long sweep, overhead spear, boot sweep, braced heavy, descending spear and one-handed grab. Add armor plate weight in stride, threshold hit sparks, shoulder feint, stomping footprint and rift-by-rift floor cracks. Visible armor and removal of dodge give heavy commitment a predictable answer.

## 8 · Samson

**Current** close grappler with very high damage, weight and throw scaling, short normal reach and average recovery. **Proposed** shield punisher whose jawbone creates space to take a committed grip. Spacing and spot dodges beat the short-grab route. Jump away from the planted pillar wind-up.

| Move | Current | Proposed |
|---|---|---|
| Neutral · Jawbone | 0/34/34, vx +9, x +77 radius 80, 15/1. Generic slash +70, size125, life17. | **6/34/28**, vx **+7**, x **+68** radius **70**, **15/1.08**. |
| Side · Lion’s Grip | 0/34/34, vx +8; P(9,0;49;12;108), 19/1. Grab damage, bypasses guard/parry in harm but the projectile reversal check can still parry a moving grip. Does not move target to grab origin or apply Strength Unbound. Generic tether. | **11/47/36**, vx **+7**; P(**8,0;39;10;80**), **16/1.10**. Same shield bypass and dodge/i-frame/eligible projectile-parry interaction, no teleport and no passive multiplier. **1** grip active per caster. |
| Up · Rising Fist | 0/34/34, vy −21.35, vx 8 × input; radius 89, 10/1. | **0/39/39**, vy **−21.35**, vx **8 × input**; radius **82**, **10/1.04**. |
| Down · Pillar Break | 0/34/34; radius 124, 17/1.20. | **12/48/36**, grounded at input and release; **radius 110** centered x/feet −48, **19/1.27/.70**. Leaving ground before release cancels it. |
| Passive · Strength Unbound | Normal throw F = 1.16 × (1.30 + own damage/320), no cap. | F = **1.16 × min(1.70, 1.25 + own damage/360)**, so cap at **162** own damage and F **1.972**. Applies to normal throw only. |
| Ultimate · Final Strength | Two pillars at 0 from U(x ±345,y−72), P(∓6,0;137;44;264) D17 each; at 24 roof from (x,0), P(0,+19;178;36;684 vertical) D23; at 48 U burst radius381 D35. Up to 3 live shots. | At **14** two inward pillars from U(x **±300**, y **−58**), P(**∓9,0;102;31;279**) **14/1.22**; at **32** roof from U(x,y **−288**), P(**0,+18;120;16;288 vertical**) **19/1.28**. Pillars and roof share a group. Separate burst at **48**, radius **275**, **32/1.37**. Ceiling **51**. |

Animate elbow → jawbone hook → shoulder, rising fist, low heel sweep, two-hand heavy, tucked aerial elbow and two-hand throw. Add jawbone sway, forearm tension as own damage rises, a visible grip head, and ground-marked pillar and roof warnings. Samson keeps a more threatening grab than Peter while paying for it with reach and startup.

## 9 · Noah

**Current** slow summoner with layered animal and water shots, a temporary platform and adequate air escape. **Proposed** defensive summoner who alternates an animal pair with a fast wash and a fragile floodgate. Flank the gate, break it with ranged pressure, or contest Noah during deployment.

| Move | Current | Proposed |
|---|---|---|
| Neutral · Stampede | 0/34/34; P(10,0;46;68;680) D12; every second release schedules partner at +12, P(10,0;40;68;680) D10. Both F1. No owner cap; the queued partner keeps original spawn coordinates. | **7/39/32**; P(**10,0;42;52;520**) **12/.96**; on second release, partner at **+12**, P(**10,0;36;44;440**) **8/.80**, same locked launch origin and facing. Up to **2** active native animals per owner; new release replaces the previous native wave and cancels its pending partner. Reflected animals leave the original active wave and retain standard collision. |
| Side · Water Burst | 0/34/34; P(8,0;60;68;544), 14/1. | **6/39/33**; P(**11,0;51;42;462**), **13/1.08**. |
| Up · Rising Tide | 0/34/34, vy −22.16, vx 8 × input; radius 89, 10/1. | **0/40/40**, vy **−22.16**, vx **8 × input**; radius **100**, **8/.91**. Recovery cannot reset on Noah's own Floodgate. |
| Down · Floodgate | 0/34/34; platform center +72 at b−22, width122, life 150 + min(170, 28 × pre-increment builds), max320. Independently places a wall shot at +40, size53, life120, 14/1. Blocks opposing-owner non-ult non-wall shots at weighted near <55, even allied shots. Wall contacts each target once. No replacement or durability; items can share the builds counter. | **12/74/62**, grounded at input and release, with caster over the main floor footprint at release. Platform width **128**, center +**72** clamped to fit inside that footprint, y b−**22**, life **150**. Linked blocker centered on platform, at b, radius **54**, **2** hostile ordinary projectile blocks before both collapse. **0** contact damage, **1** gate per Noah, replace on release, both parts expire/remove on KO. Exclude ally, neutral hazard, ultimate, structure and protected shots. |
| Passive · Two by Two | Every second neutral release adds one partner. Counter survives stock loss. | Every **2nd** completed neutral release adds **1** partner; reset to **0** on KO. Cancel pending partner on KO. Show one icon when a single is armed and two when a pair is next. |
| Ultimate · The Great Flood | At 0 wave from (x−100d,435), P(15d,0;166;95;1425) D25, Ark from (x−290d,380), P(15d,0;174;95;1425) D31. | At **16** wave from (x−**100**d, floorY −**88**), P(**15d,0;115;74;1110**) **18/1.15**. At **30** Ark from (x−**210**d, floorY−**135**), P(**17d,0;120;73;1241**) **28/1.30**. Separate groups, ceiling **46**, at most **2** shots. |

Animate stave tap → butt end → overhead shove, tall staff lift, low oar sweep, two-handed heavy, tucked staff aerial and forearm catch. Add gait weight from the staff, distinct animal silhouettes and arrival cues, water crest, gate durability marks and a chase warning for the Ark. A fixed 150-tick gate and limited pair reserve Carpenter's durable construction and Abraham's trap game for those fighters.

## 10 · Elijah

**Current** lightweight elementalist with high range, a fast remote burst and a strong recovery plus rising fire. **Proposed** ranged pressure built around a clearly marked lightning strike and short crossfire. Fast approaches interrupt his casts. A late jump or dodge beats a telegraphed strike, and his light weight makes trades costly.

| Move | Current | Proposed |
|---|---|---|
| Neutral · Fireball | 0/34/34; P(10,0;37;68;680), 13/1. Generic fire trail. | **6/36/30**; P(**11,0;33;50;550**), **12/.96**. |
| Side · Lightning | 0/34/34; area x +217, radius114, 16/1. Generic bolt at x +217/y0, size610, life25. | **15/49/34**; lock center at **+220** and caster feet −55 at input, radius **95**, **17/1.12**. Warn over the exact circle through release. |
| Up · Flame Pillar | 0/34/34, vy −23.78, vx 8 × input; radius89, 10/1; P(0,−3;54;24;72 vertical) at (a,b), D14. Independently can connect after the burst if i-frames expire while still in range. | **0/42/42**, vy **−23.00**, vx **8 × input**; radius **79**, **7/.85**; P(**0,−4;43;20;80 vertical**) at (a,b), **10/.92**. One hit group shared by burst and pillar (first valid hit in the existing execution order wins). |
| Down · Embers | 0/34/34; two shots at (a,b+16), P(±6,0;40;42;252), 12/1 each. | **8/42/34**; two shots at (a,b+**16**), P(**±7,0;34;32;224**), **9/.88**, one group. |
| Passive · Burning Coals | Successful spell-kind damage refreshes one victim timer at 80; 0.05 damage per burn tick, no stacking. Timer decrements before ticking, typically 79 ticks/3.95 damage from a projectile application with up to one same-tick application depending on order. Guarded or missed attacks do not apply it. Burn resets on victim respawn. | Qualifying opposing spell damage refreshes **one** burn for **60** subsequent ticks at **.05** each, maximum **3.00** from one application, with no tick on the application frame. No stacking, extra meter, or reapplication from burn ticks. Clear on victim KO. |
| Ultimate · Chariot of Fire | Three passes at 1/24/47, facing/against/facing, spawn x 720∓822, y clamp(current feet −77,130,535); P(±30,0;110;58;1740), D22 each. Elijah can move during ultimate. | Three warned passes at **14/36/58**, same directions and spawn x. Sample clamp(feet −**77**, **130**, **535**) **10** ticks before each pass. P(**±28,0;88;58;1624**), **19/1.24**; shared limit **2** successful hits per target per cast, ceiling **38**. Preserve steering between lane samples. |

Animate spark jab → forearm flame → staff swipe, vertical flick, low staff rake, two-hand heavy, falling flame-tipped swing and sleeve grab. Add idle ember and running sparks, a narrow lightning strike, pillar trail, readable burn ring and sequential chariot lane lines. The shared Up group and two-hit ultimate cap curb double-hit bursts on top of burn.

## 11 · Peter

**Current** brawler with two projectile pulls, an especially long grab and a reliable close burst. **Proposed** displacement controller. Net controls a broad near lane and hook reaches a narrow distant lane. Changing elevation, blocking the pull or baiting the cutlass leaves Peter short of a follow-up.

| Move | Current | Proposed |
|---|---|---|
| Neutral · Cast Net | 0/34/34; P(8,0;48;48;384), 9/1. A hit on a non-boss sets vx .065 × (owner x−target x), vy −5, stun30. | **8/41/33**; P(**8,0;43;43;344**), **8/.86**. On eligible hit set vx clamp(**.032** × Δx, **−8,+8**), vy **−4**, stun **16**. |
| Side · Grappling Hook | 0/34/34; P(14,0;26;31;434), 9/1. Same pull as neutral; generic tether. | **9/42/33**; P(**15,0;20;29;435**), **9/.92**. On eligible hit set vx clamp(**.042** × Δx, **−11,+11**), vy **−4**, stun **18**. |
| Up · Breaker | 0/34/34, vy −22.97, vx 8 × input; radius 89, 10/1. | **0/39/39**, vy **−22.97**, vx **8 × input**; radius **89**, **9/.96**. |
| Down · Cutlass | 0/34/34; radius 110, 14/1. | **7/37/30**; radius **100**, **14/1.10**. |
| Passive · Hook Line | Normal grab reach **140** (vs default 75), identical timing, damage and F. | Reach **120** with the same grab timing, D and F. Net, Hook and the initial ultimate pull share a **45**-tick displacement lockout on each target, shared across all Peters. Damage and ordinary knockback can still land during lockout. Only successful hostile, non-boss, non-armored hits can pull. For reflected Net/Hook, use ordinary damage and knockback without displacement. Reset the lockout on the target's KO. |
| Ultimate · Fisher of Men | At 0, near(f,b) <460 (vertical distance weighted .8) directly stuns 31 then sets vx .068 × Δx and vy −6 on non-boss targets without i-frames. This initial pull bypasses guard, parry, dodge and ultimate immunity. Net FX size405/life49. At +27 U burst radius280, D35. | Warn immediately. At **14**, U cast radius **315**, **6/.82**; only successful, eligible hits pull (same 45-tick rule), setting vx clamp(**.040** × Δx, **−11,+11**), vy **−4**, stun **13**. At **38**, a separate U burst at radius **245**, **32/1.32**. Ceiling **38**. |

Animate hook knuckle → cutlass backhand → shoulder, overhead haul, ankle sweep, broad heavy cut, compact aerial cut and line-assisted grab. Add coil motion during idle and stride, visible winding/flight tension, net spread, resistance cue on displacement lockout and two distinct ultimate rings. Shorter pull stun and a gap between ultimate beats give targets time to act before the big hit.

## 12 · Joseph the Dreamer

**Current** illusionist with high mobility, dodge echoes, twin clones and a long invulnerable blink. **Proposed** spatial misdirection based on readable decoys and a two-sided threat. Block the blink arrival, expend a small attack to clear the shot lane, or attack during its startup.

| Move | Current | Proposed |
|---|---|---|
| Neutral · Phantom Grain | 0/34/34; P(7,0;39;52;364), 11/1. | **5/34/29**; P(**9,0;31;46;414**), **11/.96**. |
| Side · Mirage Step | 0/34/34; x +163, 14 i-frames, area x at endpoint/y b, radius94, 13/1. Generic origin echo size own sprite size, life38. | **10/46/36**; lock destination x at input x **+144** clamped to **[−32,1472]**. Area at destination x and release b, radius **77**, **13/1.04**; **0** added i-frames. Preserve inherited velocity. The marker shows the locked x and tracks caster y. |
| Up · Dream Flight | 0/34/34; base vy −23.78 overwritten with **−15** independent of match gravity; y −88 instantly, vx 8 × input, 12 i-frames; radius89, 10/1 plus generic origin nova size88. | **0/43/43**; y **−62**, then vy **−17 × √gravity**, vx **8 × input**, **0** added i-frames. Origin radius **76**, **7/.88**. |
| Down · Double Vision | 0/34/34; two clones from (a,b), P(±6,0;50;53;318), 11/1 each. Generic translucent attack sprites. | **9/47/38**; two clones from (a,b), P(**±6.5,0;43;44;286**), **10/.91**. One group. Replace previous native pair when a new pair releases, max **2** native clones. |
| Passive · Dream Echo | A basic directional dodge spawns one stationary clone at (x,feet−53), size47, life40, 10/1; standard dodge C27, no independent echo cap/rearm. | Stationary clone at same origin, **size 37**, life **27**, **7/.83**. Separate **50**-tick rearm, max **1** native echo. Dodges retain their existing cooldown and defense. Remove active native decoys and clear rearm on KO. |
| Ultimate · Seven Years of Famine | For each eligible enemy at release, lock (enemy x, feet−40), draw target size111/life37, immediately force stun ≥20 regardless of defensive state. Per mark: P(0,−4;90;31;124 vertical) from (mark x, mark y+100), D9; at +33 burst radius165 D29. Marks can overlap; up to enemy count shots. | Mark up to **2** nearest enemies with U-center weighted distance (ties by slot); lock positions at release, no forced stun. At **12**, per mark from (mark x, mark y+**84**), P(**0,−5;62;24;120 vertical**), **8/.95**, one shared group. At **36**, per-mark radius **134** bursts **28/1.28**, a separate shared group. Ceiling **36**. |

Animate sleeve feint → palm → cloak sweep, rising palm, low hem cut, two-hand dream seal, suspended aerial palm and sleeve catch. Add distinct harmless and damaging echo silhouettes, visible blink endpoints, grain dissolution and countdown marks. Removing forced stun and blink immunity preserves deception while making correct reads matter.

## 13 · Esther

**Current** quick, light duelist with repeated evasions, a large escort projectile and a long-duration generic counter. **Proposed** timing-based strategist, rewarding one successful counter with a better scepter strike. Throws and delayed hits beat her brief stance, and its cooldown gives a clear punish window.

| Move | Current | Proposed |
|---|---|---|
| Neutral · Scepter | 0/34/34, vx +9; x +77 radius80, 15/1; slash +70, size125, life17. | **5/32/27**, vx **+7**, x +**72** radius **71**, **14/1.02**. With Favor **17/1.08**, once. |
| Side · Royal Escort | 0/34/34; P(10,0;64;68;680), 15/1. | **8/42/34**; P(**11,0;49;46;506**), **13/.97**, max **1** native escort shot, replace on release. |
| Up · Regal Ascent | 0/34/34, vy −22.97, vx 8 × input; radius89, 10/1. | **0/39/39**, vy **−22.97**, vx **8 × input**; radius **82**, **8/.93**. |
| Down · Queen’s Gambit | 0/45/45; 30 generic reflect ticks, no character-specific riposte damage. Generic direct block grants 12 i-frames, 3 meter and 19 attacker stun. | **3/53/50**; **12** stance ticks, one trigger. Hostile direct non-grab contact within **135** center units grants **4** i-frames and gives attacker **12** stun, with **0** riposte damage. Eligible projectile reflect grants neither i-frames nor stun; existing reversal vx × −1.3, vy × −1, life +28. Either success gives **3** meter once and Favor; exclude grabs, allies, protected shots, hazards, structures and ultimates. |
| Passive · Royal Favor | Dodge C **17** vs 27 default; same 15 dodge ticks. No earned marker. | Dodge C **22**, same **15** dodge ticks. Successful Gambit gives **1** Favor for **180** ticks, consumed by first successful neutral strike on an opposing fighter; expiry/KO clears it. Guarded strikes and allies do not consume Favor. |
| Ultimate · Royal Decree | One mark per enemy at (enemy x, feet−40), size111/life37. Two guards per mark at 0 from x ±327, P(∓8,0;85;43;344) D18 each; separate radius165 D29 burst per mark at 33. Up to twice enemy count projectiles. | **1** locked mark at nearest opposing fighter within **440** U-center weighted units, ties by slot; fallback x **+185**, y at U, x clamped to the main floor span. Guards at **14** from mark x **±230**, y mark, P(**∓12,0;59;20;240**) **15/1.14**, one group. At **36**, separate mark burst radius **151**, **28/1.33**. Ceiling **43**. |

Animate scepter tap → wrist turn → forward lunge, high scepter lift, skirt-level sweep, poised heavy thrust, aerial pivot and wrist catch. Add restrained idle/stride motion, open-hand stance, a Favor gem and crossing guard lanes around the decree. Her payoff is an improved punish while Pilate's payoff is formation pressure.

## 14 · Michael the Archangel

**Current** aerial swordsman with third jump, strongest basic Up lift and an invulnerable dash that also supplies repeated hit checks. **Proposed** aerial duelist with one horizontal burst, one deliberate dive and a reliable launch. Intercept the dash or step out of the landing circle. He keeps the best sustained aerial route while committing to visible approach angles.

| Move | Current | Proposed |
|---|---|---|
| Neutral · Flaming Sword | 0/34/34, vx +9; x +77 radius80, 15/1; slash +70 size125 life17. | **6/34/28**, vx **+8**, x +**80**, radius **76**, **15/1.09**. |
| Side · Wing Dash | 0/34/34, same dodge 10/dash 13, four 9/.94 pulses as Pilate. | **7/43/36**; vx **16** for **11** ticks of dash, no dodge; in air set vy **−2** at release, then ordinary vertical physics. One pulse at **+5** from release, x +**49**, feet −**62**, radius **67**, **12/1.06**. One airborne Wing Dash per recovery sequence, resetting only on arena landing, ledge or respawn. Ground casts remain repeatable. Ends on hitstun or KO. |
| Up · Heavenward | 0/34/34, vy −25.4, vx (input or facing) ×9; radius89, 10/1. | **0/42/42**, vy **−24.50**, vx **9 × (input or facing)**; radius **88**, **9/1**. |
| Down · Diving Blade | 0/34/34, set vy +19 and dash19. Grounded casts burst radius108, 14/1 immediately. Both versions also emit dash pulses at elapsed 2/6/10/14/18 at x +34, feet−54, radius63, 9/.94, regardless of landing. No added dodge. | **9/47/38**. Ground release is a single radius **99**, **13/1.08** burst. In air set vy **+20** and arm a landing splash for **18** ticks including the release tick. First valid downward landing while armed consumes it, area centered at feet **−50**, radius **105**, **16/1.16**. No travelling hitbox or added dodge. Hitstun, KO or expiry disarms. |
| Passive · Wings of Heaven | Max **3** jumps; first vy −17.8, subsequent vy −16.3, each scales with √gravity; ordinary landing resets. | Same **3** jumps and velocities. Wing Dash's separate air limit does not spend a jump. |
| Ultimate · War in Heaven | **11** vertical blades x=110+129i, y−50, delays 4i (first at 1), each P(0,+16;80;58;928 vertical), D24. All 11 can coexist. | **8** stage-relative lanes x = edge + width × (i+**.5**)/ **8**, i=**0–7**, at y **−50**. Four even lanes launch at **16**; four odd at **32**. P(**0,+17;48;52;884 vertical**), **26/1.28**, one group per wave, ceiling **52**. Warnings for both waves, with the later four visibly dimmed until their turn. |

Animate hilt strike → backhand → forward cut, overhead arc, low blade, wing-braced heavy, distinct air sweep/down slash and arm catch. Add feather wake, third-jump flourish, a ground-tracked dive landing cue and separate rain lanes. Clear lanes and weaker dash defense offset his unusually strong recovery.

## 15 · Satan

**Current** mobile trickster with a short lunge, an invulnerable teleport identical to Dreamer's, twin flames and strong charge gain on stunned targets. **Proposed** rushdown fighter who earns meter by staying close and risking flanks. Jump over ground flame, reverse when the shadow marker appears, or punish an early lunge.

| Move | Current | Proposed |
|---|---|---|
| Neutral · Serpent Fang | 0/34/34, vx +12; P(12,0;53;17;204), 12/1. | **5/32/27**, vx **+13**; P(**13,0;45;15;195**), **13/1.04**. |
| Side · Shadow Step | 0/34/34; x +163, 14 i-frames, area endpoint/y b, radius94, 13/1. Origin echo size own size, life38. | **9/46/37**; x **+116** from release position, clamped to **[−32,1472]**; endpoint area radius **71**, **14/1.13**. **0** added i-frames. Land-facing direction stays fixed through startup; project current endpoint marker up to release. |
| Up · Dark Flight | 0/34/34; base vy −23.78 overwritten with **−15** independent of gravity, y −88, 12 i-frames, vx 8 × input, radius89 10/1 and generic origin nova size88. | **0/44/44**; y **−48**; vy **−18 × √gravity**, vx **10 × (input or facing)**; radius **76**, **8/.95**, **0** added i-frames. |
| Down · Hellfire | 0/34/34; two shots at (a,b+16), P(±6,0;40;42;252), 12/1 each. | **10/42/32**; one forward ground-lane shot from x +**34**/feet −**22**, P(**9,0;37;36;324**), **13/1.07**. Max **1** native Hellfire, replace on release. Same launch offset in air. |
| Passive · Dark Pursuit | **+4** base meter on any accepted hit against a target already stunned, scaled by match rate, no rearm. Ordinary charge is .30 × actual damage. | **+5** base meter on a successful direct normal, normal grab or Serpent Fang hit against an already-stunned opposing non-boss fighter within **190** weighted center units. Rearm **60** ticks per Satan. Exclude reflected shots and ultimates; clear rearm on KO. Keep ordinary charge. |
| Ultimate · The Great Dragon | Dragon FX size395/life67 at U(x,y−50). **9** shots at 1+6i, P(16d,sin(1.7i)×4+1;75;55;880) from U(x+76d,y−75), D13 each. Up to 9 scheduled shots, all can coexist in bounds. | Lock origin and facing. **5** breath shots from U(x+**70**d,y−**52**) at **14/22/30/38/46**, P(**17d**, vy **[−2,0,+2,0,−2]** by shot; **61;43;731**), **15/1.18**. Shared limit **3** successful hits per target, ceiling **45**. Telegraph the fixed forward cone before first volley; no rear coverage. |

Animate rake → claw backhand → shoulder, upward hook, tail-like low slash, heavy cleave, diving rake and claw catch. Add tight idle and sprint trails, a sharp fang silhouette, short shadow marker, corruption flash on meter gain and a clearly bounded dragon breath cone. A per-fighter rearm prevents the existing kill-pressure loop from paying meter on each hit.

## Roster balance review

The following comparison uses proposed values for IDs 5–15 and current values for IDs 0–4. Speed is calculated maximum horizontal running velocity. Recovery is the Up-special initial vertical speed magnitude at standard gravity, plus exceptional movement. Neutral shows **base D / F / startup** and straight horizontal travel or attack shape; area values give center offset and radius. These are move properties, not measured match DPS or KO percentages. Ultimate figures for the five shipped fighters describe their main threats; figures for the proposals are hard per-cast group ceilings before scaling. Group ceilings assume clear hits and can be substantially higher than the usual one-hit outcome.

| ID · fighter | Speed / weight | Neutral D / F / S and space | Up recovery | Defense and control | Ultimate and difficulty |
|---|---|---|---|---|---|
| 0 · Jesus | 8.38 / 6 | 13/1/4, 260 shot | 24.59 plus water-step lift −11 within 180 of an edge | Projectile extinguish radius 280; 6 D/F1.55 close burst; versatile | One 42 D, R380 landing; difficulty 4, accessible all-rounder |
| 1 · Moses | 6.76 / 6 | 15/1/6, 360 shot | 22.16 plus fire pillar | .86 grounded knockback, two-lane pressure via shots/swarm and tablet wall | Two 30 D tides plus 24 center burst; difficulty 6, set spacing early |
| 2 · Mary | 8.92 / 3 | 7/.85/5 each, three 480-horizontal shots | 25.40 plus slower fall/good air steering | 22 reflect ticks; one-hit cast barrier for up to 180; aerial positioning | Two 12 D rings, 28 burst and 25 heal; difficulty 7, movement precision |
| 3 · Abraham | 6.76 / 7 | 15/1.12/7, 480 ram | 21.35 | 3-hit earnable barrier up to 240; arming trap and linked altar | Two waves of 20 D stars; difficulty 8, setup timing |
| 4 · Carpenter | 6.76 / 8 | 23/1.35/15, R100 hammer | 22.16 plus limited scaffold | Durability 3 wall; lifetime grows from 180 by 24 × level, up to level 5 | 14 D beams, 21 D roof, 38 D burst; difficulty 6, build placement |
| 5 · Pilate | 7.84 / 7 | 16/1.06/7, +84/R71 | 21.35 | 14-tick one-use counter, one ×1.18 follow-up; lane pressure, moderate launch | 26 row +17 burst; cap 43; difficulty 5, basic spacing plus read |
| 6 · David | 10.00 / 3 | 8/.90/4, 792 shot; fifth 15/1.12 | 22.97, vx9 input | No special protection; fastest foot speed, three aim lanes, low regular launch | 46 straight shot; cap 46; difficulty 6, precision and light-weight KO risk |
| 7 · Goliath | 5.68 / 10 | 19/1.16/11, 375 spear | 19.73, vx7 input | <12 light-hit armor while committed; strongest mass, slowest approach | One 32 rift hit; cap 32; difficulty 3, simple threat but poor offstage |
| 8 · Samson | 7.84 / 9 | 15/1.08/6, +68/R70 | 21.35 | Grip bypasses shield on damage path; throw F up to 1.972; vulnerable outside grab distance | 19 enclosure max +32 burst; cap 51; difficulty 4, short-range reads |
| 9 · Noah | 6.76 / 7 | 12/.96/7, 520 animal, alternating 8 D partner | 22.16 | One 2-block gate, two-animal max, layered lane control | 18 wave +28 Ark; cap 46; difficulty 7, deployment and lane sequencing |
| 10 · Elijah | 7.84 / 4 | 12/.96/6, 550 fireball | 23.00 | Up single hit, +3 max refreshable burn and slow remote strike; lightweight | Up to two 19 passes; cap 38; difficulty 6, lane prediction |
| 11 · Peter | 8.38 / 6 | 8/.86/8, 344 net | 22.97 | 120 grab reach, 16–18 tick pulls, per-target lockout; weaker launch on control hits | 6 pull +32 burst; cap 38; difficulty 4, graspable tools with spacing tradeoffs |
| 12 · Dreamer | 8.92 / 4 | 11/.96/5, 414 grain | y −62 then 17 | 27-tick dodge echo, 144 blink, two one-hit clones; ordinary dodge defense | 8 grain +28 warning burst; cap 36; difficulty 10, alternate angles and weak weight |
| 13 · Esther | 9.46 / 4 | 14/1.02/5, +72/R71; Favor 17/1.08 | 22.97 | C22 dodge and short reactive stance; fast punish, one ranged escort at a time | 15 guards +28 burst; cap 43; difficulty 7, precise defensive read |
| 14 · Michael | 8.92 / 5 | 15/1.09/6, +80/R76 | 24.50 plus third jump | No added dash dodge; one airborne dash, dive requires landing; strong air steering routes | Two 26 waves; cap 52; difficulty 6, landing prediction |
| 15 · Satan | 9.46 / 5 | 13/1.04/5, 195 shot | y −48 then 18, vx10 | No blink immunity; short lunge/warp, one meter proc per 60 | Up to three 15 breaths; cap 45; difficulty 8, close pressure and charge judgment |

- **Damage and knockback.** The largest single proposed special hits are Goliath and Samson at 19 base, about 21.47 at default rules, below Carpenter's 23 base (25.25 after power scaling). Goliath's special kill pressure is slower; Samson's strongest launch is locked behind a real grab and his own damage. David's 46 base shot is about 44.62 scaled and requires a clear line; Jesus's 42 is about 44.77 scaled and has a wide landing area. Michael's 52 and Samson's 51 ceilings depend on two separate readable phases. In playtests prioritize common two-hit conversion rates, shield chip and high-percent edge KOs over theoretical ceilings.
- **Mobility and recovery.** David's 10.00 ground cap pairs with weight 3 and weaker repeatable launch. Michael keeps the third jump but only one aerial burst and no added dash immunity. Mary retains the strongest defensive aerial profile with slow fall and Intercession. Dreamer and Satan both have positional escape, with different startup, range and vertical movement; losing extra i-frames exposes both at their animation endpoints. Require a genuine reset before Michael reuses aerial dash or Noah refreshes recovery. Test roof and ledge behavior at minimum, default and maximum supported gravity as well as drop-through platforms.
- **Range, attack speed and crowd control.** Ratings keep David, Noah and Elijah competitive in light/heavy reach without eclipsing Moses's 10 range. Faster ranged pokes stay in the 4–8 tick startup band. Larger instant current threats gain time to respond. In teams, verify that a Peter pull into a Samson grip, Goliath heavy or Noah wave still allows defensive responses under ordinary stun/guard rules. Duplicate Peters share the per-target pull lockout so they cannot alternate pulls to bypass it. Noah's gate and projectile pair are limited, Abraham's trap has positional persistence, and Carpenter's wall is stronger and scales in lifetime.
- **Defense and passive value.** Prioritize baitable one-use windows for Pilate and Esther instead of chaining long stances. Pilate's one ×1.18 hit and Esther's +3/+0.06 scepter payoff avoid stacking passive damage with a free riposte. Mary and Abraham keep broader barriers. Satan gets at most 5 bonus base meter per 60 ticks and only from close eligible hits. Elijah's burn adds chip over time, Dreamer spends dodge to create temporary space, and Goliath's armor gives up ground speed and is vulnerable to grabs and ultimates.
- **Ultimate overlap and ease.** Shared hit limits prevent duplicated quake centers, overlapping falling grain and Esther guards, converging Pilate formations and repeated full damage from each dragon breath. Noah's sequential wave/Ark and Peter's net/finisher can both connect, so test adjacent launch routes, wall interactions, and the warning-to-first-hit gap with human defenders. Goliath, Samson, Peter and Jesus have clear core inputs. Dreamer, Satan and Abraham carry the higher positioning or setup burden. Training labels should explain rearming and visible progress in the existing move descriptions.

## Implementation and acceptance after approval

1. Work through IDs 5–15 on `main`, preserving existing untracked desktop output and lockfile. Each fighter's gameplay config stays in its existing definition. Add one visuals file each and register it in the existing browser/headless script and paint maps. Reuse existing atlas poses, prop artwork, FX helpers and shared gait. Parent code changes should be limited to opt-in simulation or rendering hooks where an approved behavior requires them.
2. Schedule warnings, release ticks and hit groups on the host. Resolve startup interruption, group hit eligibility, stance consumption, projectile owner and structure cleanup before rendering. Ground-only moves check again at release. New short-lived movement states end on hitstun/KO where specified. State needed only for authoritative checks remains on the host. For guest rendering, reuse cast, attack, position, existing visual tags, FX and platform payload fields; add optional fields for passive indicators, new defensive timers or durability only when necessary. Missing optional fields use neutral defaults.
3. For each fighter, compare implemented values with this revision. Add deterministic tests of normal preservation, startup/release, interrupt, damage/launch, movement and cooldown, plus move-specific success and failure cases. Cover replacement/expiry/KO, all indicated passive resets, shield/parry/dodge and reflection where applicable, armor/pull order, hostile-only filters, protected shots, team toggles, bosses and ultimate hit ceilings. Check affected render paths with serialized host-to-guest round trips. Use the five completed fighters as fixed regression fixtures for mechanic changes.
4. Run relevant tests and `node test.cjs` after each combat edit set. Create one scoped local commit per approved fighter after its tests pass, then record that SHA and verification details in the progress tracker. Commit the consolidated tracker separately so its rows can contain actual fighter SHAs. Continue immediately to the next approved fighter. No push or deployment is authorized.
5. Run `npm.cmd test` and `npm.cmd run build` on this PowerShell machine after integration. Confirm the 16 fighters / 64 specials / 16 ultimates / 4 bosses / 10 arenas, screen flows, solo and Training, room relay, pack/unpack render fixtures, and desktop entry point. Playtest browser or desktop when available, focusing on pull into grabs, armor vs control, gate vs reflected shots, supported gravity settings and ultimate escape routes. Report headless, render-fixture and hands-on results separately.

Phase 1 verification ran `node test.cjs` and `npm.cmd test` on the current implementation. Both passed. This phase produced design documentation only and did not exercise the proposed behavior or run a production build.

### Source map

- Registration and identity come from the [fighter registry](../game/fighters/registry.js) and [browser script list](../game/index.html). Current move values are in the matching [fighter definitions](../game/fighters).
- Startup, active timing, collision, launch, counters, structure handling and recovery resets come from the [shared simulation](../game/combat.js) and [default match rules](../game/data.js).
- Animation fallback and prop/effect rendering come from the [renderer](../game/paint.js) and [shared gait](../game/fighters/run-visuals.js). The [snapshot codec](../game/online.js) defines current host-to-guest visual state.
