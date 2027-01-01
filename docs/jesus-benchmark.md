# Jesus animation review

[Private development build](https://the-last-covenant-dev.nicewillow64.chatgpt.site/jesus/) · [Side by side](jesus-comparison.jpg) · [Active frames](jesus-strikes.jpg) · [Specials and results](jesus-specials.jpg)

Run `npm run dev` and open `/?jesus` locally. The hosted review shares assets with the Moses study. Keep both directories together when updating the development site.

## What to inspect

- Compare opens on Three strikes. Pause, scrub and step at frames 16, 32 and 48 to compare the painted palm, rising return and descending finish. Check Down air at 30 and Heavy at 66 and 79 for waist continuity and hand placement. Use quarter speed for transitions.
- Walking on Water starts offstage. Peace, Be Still starts with an opposing Divine Palm. Turn particles off to see the counter and damage rings independently. The setting affects the new decoration. Some original spell effects still include particles.
- Training supplies meter and a stationary target. CPU match starts a level 5 mirror match with three stocks. Both use saved controls. Defaults include A/D to move, W/S to aim, Space to jump, J for light, K to charge and release, L for specials and Shift to guard. Escape pauses.

## Approach and limits

The original four drawings provide complete shoulders, sleeves, hands and fingers. Pivoting the upper body at the sash preserves their connections without overlaying extra hands. The run uses alternating foot placements driven by travel distance. The jump keeps a single tucked drawing through most of the arc. Extreme bends can expose the sash boundary. The palm and heavy share the same extended drawing. A separate passing pose for the legs and a new heavy anticipation drawing would make the biggest difference before applying this approach to other fighters.

Only the study uses the Moses input buffer and neutral light sequence. Tap to chain, with startup at attack ages 3, 4 and 5 instead of 3 throughout. Holding light does not repeat. Directional or airborne attacks break the chain. Base powers remain 6, 8 and 10. Recovery, reach, movement, special and ultimate values are unchanged. Hitboxes remain the simulation's regions, independent of the luminous arcs.

## Checks

`node scripts/moses-lab-test.cjs` checks both fighters, including 412 active source-frame selections each, seeded CPU play, input timing and matching traces for all specials and ultimates. Jesus also has water step and counter checks. The seeded Jesus match finished at tick 5231. The source checks complement visual review and cannot detect every masking defect. Combat, menu and room suites, build and whitespace checks passed.

Local headless Chrome exercised the packaged routes, training inputs, quiet effects, CPU play and forced win/loss states. At 1440 × 810, two 180-frame samples per renderer measured median simulation and Canvas submission time of 0.3–0.4 ms original and 0.3 ms benchmark. The 95th percentiles were 0.5–0.7 and 0.5 ms respectively. One benchmark frame interval exceeded 20 ms. This short melee and projectile sample excludes GPU completion and does not establish sustained performance on other machines.
