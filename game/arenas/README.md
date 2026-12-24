# Arena editing guide
Each of the ten arenas has one file. Values are used directly by the game.

- `id`: permanent index, used for saves, multiplayer rooms and boss encounters.
- `background`: existing art asset key (e.g. a0 resolves to art/a0.webp).
- `music`: existing sound asset key, without .mp3.
- `tile`: platform sprite index (0–5, see art/platform.webp).
- `floor` and `platforms`: x = left edge, y = top, width = horizontal length. Coordinates are game units on the 1440 × 810 canvas. The base floor also controls edge recovery and bounce heights. Shared spawn positions and global blast boundaries remain in combat.js.
- `motion`: optional vertical movement, offset = sin(tick × frequency + phase) × amplitude.
- `visibility`: repeating window; hidden before `visibleFrom` within each `cycle`.
- `hazards.collapse`: upper platforms disappear at `at`, with warnings every `interval`; `count` is the displayed horn count.
- `hazards.warning`: recurring hazard scheduled at tick % cycle === trigger; fires after duration warning ticks. Target is fixed x or a random living fighter clamped to minX/maxX. Projectiles use absolute starting coordinates, signed velocity per tick, base damage, hitbox size, lifetime and optional projectile flags. Burst is a circular attack at target x and configured y. Effect is visual only. Sound uses an existing effect key.
- `ambience`: particle color, optional rain cycle/from/to (inclusive start, exclusive end), optional clear tint.

60 simulation ticks = one in-game second. Turning hazards off disables stage motion, collapse, visibility cycling and damaging stage events. Ambient rain and particles are cosmetic.

Example: Red Sea Crossing's tide repeats every 685 ticks; trigger 598, warning 87 ticks. Both waves have damage 10. Adjust damage, vx, lifetime or platform geometry in red-sea-crossing.js. Use node test.cjs, then playtest in Training. Shared simulation stays in combat.js; shared rendering stays in paint.js.
