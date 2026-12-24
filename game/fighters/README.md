# Fighter editing guide
Each fighter has one JS file. Adjust its ratings, named move parameters or passive traits there. The engine dispatches to these definitions directly; there is no separate generated stat sheet.

## Units and inputs
- Ratings: power, speed, weight, range, recovery, difficulty (1–10).
- Coordinates/distances/size: game units on a 1440 × 810 canvas; main platform is 1014 units wide.
- Velocity: units per simulation tick. 60 ticks = one second of simulated time.
- Projectile travel without collisions = speed × lifetime. Spawn offset and hitbox size affect practical reach.
- Damage values are base percentage points; the engine applies power and match multipliers.
- Neutral = special alone; side = special + left/right; up = special + up; down = special + down.

## Helpers
`projectile({kind, speed, damage, size=31, verticalSpeed=0, lifetime=68, options={}})` starts 40 units ahead, moves in facing direction. `size` is the collision size parameter. `options` supports wall, bounce, gravity, trap, pull and spin.
`burst({radius, damage, force=1})` is an area attack centered at the caster's start position.
`spawnProjectile({kind,x,y,vx,vy,damage,size,lifetime,options})` uses absolute coordinates and signed velocity.
`areaAttack({x,y,radius,damage,force=1,lift=.7,kind='spell'})` is an area attack at a specified position.
`ultimateProjectile({kind,x,y,vx,vy,size,damage=33,lifetime=95,force=1.37})` pierces targets.
`ultimateBurst({x,y,radius,damage=35,force=1.33,lift=.83})` adds screen feedback.
`after(g,ticks,callback)` schedules actions in simulation time. `fx` produces visual effects; it does not damage opponents.
`f` is the active fighter, `g` the match, `d` facing direction, `a,b` the special's initial x/y; ultimate `x,y` are the fighter center. `traits` controls passive behavior supported by combat.js. Abraham’s trap options (trapArmFrames, triggerRadius, explosionRadius) and linked platform expiresAt keep timing and radius in his definition; earnedBarrier defines hit requirement and duration. Joseph the Carpenter uses craftsmanship (lifetime and level), arenaRecoveryOnly and durability on linked defensive structures; standalone scaffolds set requiresWall:false. Shared rules (global damage, charge, hitstun, normal attacks and universal physics) stay in combat.js.

## Example
In moses.js, Serpent Staff has speed 12, damage 15 and lifetime 30 (360 units). To increase its travel distance to 420 units at the same speed, change lifetime to 35. The optional move startup is an interruptible simulation delay before release. Moses-specific rendering is in moses-visuals.js. Jesus uses jesus-visuals.js for palms, table flips, counters, recovery, water steps and the ultimate. Mary uses mary-visuals.js for stars, mantle, Intercession, Grace, normal attacks and Magnificat. Abraham uses abraham-visuals.js for ram, traps, altar, Covenant and ultimate. Joseph the Carpenter uses joseph-carpenter-visuals.js for his hammer, timber, construction, progression and ultimate. The shared run-visuals.js animates the existing running pose for every playable fighter without changing simulation. Visual tags, cast timing, effects and timed barrier state are sent in online snapshots. Run `node test.cjs`. Use Training to playtest.
Do not reorder IDs or edit index.html for normal tuning. The browser script list is also used by headless tests. Adding a fighter requires registration, artwork, saves and multiplayer compatibility changes.
