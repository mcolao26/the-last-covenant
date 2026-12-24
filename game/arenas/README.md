# Arena editing guide

Each arena has one definition. Keep its ID, background, and music keys stable for saves, rooms, and boss encounters.

- `floor` is the persistent base surface. `platforms` lists the remaining starting surfaces. Each surface uses a left `x`, top `y`, and `width` in world units on a 1440 × 810 canvas. A positive `rise` puts the right edge lower. The base surface and any surface with `solid: true` support ledge recovery and prevent dropping through. An optional `ledge: true` adds recovery to a drop-through platform. `style` selects its silhouette and materials.
- `spawns` overrides starting x positions by player slot. `itemSpots` supplies preferred pickup x positions on currently usable surfaces. The shared simulation owns the blast boundaries and item cadence.
- `motion` can set `amplitude` for vertical travel and `horizontal` for side-to-side travel. The displacement follows a sine wave using `frequency` and optional `phase`. `after` sets the fraction of this motion that remains after the shift.
- `shift` runs once at `at`, warns `warning` ticks beforehand, and moves surfaces over `duration` ticks. A surface can move to a new `settle` position or disappear with `before: true`. `removeAfter` delays that removal. Surfaces in `shift.add` appear at the shift and may use an `arrival` offset that eases to zero. `signals` spaces numbered horn cues before and through the shift.
- `weather` defines Galilee's periodic gusts, Sinai's thunder, and Carmel's post-shift runoff. `hazards.warning` schedules a marked hazard one time at `at` or periodically at a `trigger` within a `cycle`. The hazard fires after `duration` warning ticks. `ambience` controls cosmetic particles, rain, and tint.

Sixty simulation ticks equal one in-game second. For example, Jericho starts its shift at tick 2100, or 35 seconds. Its battlements move for 144 ticks while the breach gains a rubble path. Turning Stage Hazards off disables motion, shifts, and gameplay weather. Items follow the separate Items setting.

Run `node test.cjs` after gameplay changes and check the layout in Training. Shared simulation lives in `combat.js` and shared rendering lives in `paint.js`.
