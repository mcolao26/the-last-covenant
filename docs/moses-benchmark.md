# Moses animation review

Open [the development review](https://the-last-covenant-dev.nicewillow64.chatgpt.site/moses/) with the owner account. Locally run `npm run dev` and append `/?moses` to the server origin. The comparison uses the local develop baseline at 30067a2. The previous hosted development root was Sites v4 (dev-build.json identifies 275bec2), while the separate production Site was v3 (Sites source 2faed53). Keep the root hosting manifest away from development deployment because it targets production. Only the isolated development Site checkout receives game/moses/. Its existing root, Worker and database are retained.

## Review

- Compare runs 24 clips with the same input schedule and camera rule. Use the animation selector, timeline, Pause, Step +1, speed and Hitboxes. Displayed frames include hitstop. The active label shows raw power before fighter and rules modifiers. Original audio is muted to avoid double playback.
- Training uses the training simulation with a stationary Moses, unlimited lives and meter. CPU match uses level 5 Moses, three stocks, no clock, items or hazards in Valley of Elah. Restart resets either. These local sessions do not write progression or enter rooms.
- Use the saved bindings. Defaults are A/D movement, W/S aim, Space jump, J light, K hold/release heavy, L special, Shift block or Shift + direction dodge. Escape pauses. Effects controls are session-only. Quiet disables shake and hit flashes and reduces decoration. The projectile body, active staff accent, hitboxes, guard and stage cues remain independent of particle count. The control does not globally disable legacy special effects.
- The red rectangle shows the attack region, extended by target dimensions during collision. The serpent tail is decorative. A broad swept region stays active across multiple ticks. The shaft is not a per-pixel collider.

## Implementation and tradeoffs

The existing Canvas renderer picks one of four painted frames and adds gait strips, transforms and an extra staff. Retiming those alone leaves two staffs and limited grip control. A hand-painted sequence could improve foreshortening but requires redrawing many poses per costume and fighter. Offline Blender renders could provide consistent rotations once an artist builds and skins a suitable model. No new 3D model or Blender render was attempted. A playable comparison tests the existing approach against a procedural 2D rig with painted parts.

The rig reuses f1.webp regions for the head, tunic, robe, sandals, forearms and fingers. Curves supply the crook, trailing cape, sleeves and serpent. Pose keys describe root shift, compression, pitch, grip, angle, spacing and step. Elbows follow grip positions. Recovery interpolates over remaining cooldown. Motion is evaluated at simulation ticks and does not delay attack or defense. The lighting and outlines on the vector parts differ from the painting, especially at high magnification. The grip and elbow solver is approximate at extreme angles and the cape is procedural. The subsequent revisions below describe how the remaining moves use the painted atlas. Original filtered noise adds a swing, impact transient and hiss alongside existing hit sounds. No new music, external art or sound downloads.

## Gameplay deltas at 60 Hz

| Action | Original | Review |
|---|---|---|
| Neutral light first active age | 3 / 3 / 3 | 3 / 4 / 5 for clearer accents |
| Last active age inclusive | 9 / 9 / 9 | 9 / 10 / 11 |
| Next action interval | 15 / 15 / 23 | unchanged |
| Light inputs | held repeat and generic 8-tick keyboard buffer | edge-triggered, one queued press in final 14 cooldown ticks |
| Chain | any light within 35 ticks | grounded neutral only, 35 ticks, resets on finisher, interruption or directional/air light |

A directional tap replaces a pending neutral. Neither interrupts recovery. Inputs during stun do not queue a new light. This is a sequence, not guaranteed hitstun. Directional and aerial lights use opening power 6 and force 0.84 even after a neutral. The neutral sequence retains power 6/8/10, force 0.84/0.84/1.08 and reach 106. Heavy retains 56 charge ticks, age 9–18, interval 34, reach 137 and power 14 + 0.14 per charge tick. Serpent retains startup 6, speed 12, vertical speed 0, power 15, size 48 and lifetime 30. No new knockdowns, travel impulses or recovery rules.

## Validation

Run `node scripts/moses-lab-test.cjs`, `node test.cjs`, `npm test`, `npm run build` and `git diff --check`. The targeted test exercises held and buffered input, priority, resets, contact and misses, reactions, charge, exact projectile traces and a seeded CPU match. Existing room checks exercise standard host snapshots and relay behavior. Lab state is intentionally absent from network matches. The game normally uses host authority, including random CPU decisions. Replay tests use controlled inputs or seeded randomness.

Local Windows headless Chrome 159.0.8154.113 on Ryzen 5 9600X, 1440 × 810 Canvas, two Moses fighters in Valley of Elah, no sound, shake, items or hazards. Four runs in original, rig, rig, original order, each 30 warm-up and 180 measured animation callbacks. One simulation tick and draw per callback, resetting every 60 ticks. P1 light at 0 and 16 then special from 36, P2 moves right after 10 and holds heavy at 18–30. Each run saw 12 callbacks with hitstop and 64 with projectiles including warm-up. Median combined simulation and draw submission was 0.2–0.3 ms original and 0.4–0.5 ms rig. P95 was 0.4–0.5 and 0.7–0.8 ms respectively. Callback spacing p95 was 5.7 ms for both. One rig interval exceeded 20 ms. These are submission timings, not GPU completion, input latency or a guarantee for other machines.

## Before scaling

Commission consistent painted limb and fabric layers. Review full-speed turning, planted feet, grip overlap, cloth depth and tip alignment. Test controllers, lower-end GPUs and real online sessions before considering a rollout. Share key sampling and joint solving only after approval. Give each fighter individual posture, footwork, defenses, weapon, special, victory and defeat poses. Keep ordinary KOs directional. Reserve the zoom and slowdown for the final deciding hit and restore speed on launch. Use brief shared arena-visible slowdown for Revelation introductions. These remain future work.

## Movement revision

[Rendered movement frames](moses-movement.jpg) show the restored original one-handed grip. At rest and in locomotion the hand, staff and upper body stay together. The run uses two independently articulated painted calves and sandals with a 126 atlas-pixel step driven by actual travel. The jump unfolds the painted lower legs as vertical speed increases. Its comparison now starts clear of the ledge and uses a fixed camera. Both sides reached y = 374.875 and returned to the floor on tick 61. Attack and defense poses still use the earlier articulated approach. The performance figures above describe the first benchmark.

## Grip revision

[Rendered action frames](moses-grips.jpg) show the overhead heavy wind-up, forward release, braced block, both hit reactions and Serpent Staff. These actions now use the painted hands, arms and crook together. The serpent tail emerges from the free hand as the projectile advances. Smoke is translucent to keep the grip visible during recoil. The waist pivots and transitions between painted frames remain approximate. Light attacks and dodge retain the earlier articulated poses. Combat timing and collision rules are unchanged.

## Mid-attack revision

[Contact frames](moses-strikes.jpg) cover the combo, directional lights, aerials and heavy. The benchmark now keeps the original painted arm, hand and staff together throughout attacks. Shoulder turns and different swing arcs distinguish the thrust, lift and finishing sweep. Grab uses the painted grip too. Removing the old joint solver also leaves dodge using the tucked painted pose. Because the atlas has a single fully extended arm drawing, some attacks share a silhouette at contact. The targeted test checks that 412 active attack frames across both facings include the intact hand and crook. Use the visual inspector to judge the motion.

## Specials and match endings

[Rendered comparisons and results](moses-specials.jpg) show the additional Moses presentation. The inspector opens on Plague of Locusts. New clips include the three directional specials, Revelation, grab and both outcomes. The ending clips use idle as a labeled reference because the original game has no individual ending animations. The lab CPU match shows both reactions for the existing 91-tick finish window. A win raises the crook and a loss lowers it across the body. Ordinary KO rules, camera and timings remain unchanged.

In Training use A or D + L for locusts, W + L for fire, S + L for tablets, and I for Revelation at full meter with default bindings. In Compare alone, the two volleys use a reproducible set of vertical speeds within the normal range for synchronized scrubbing. The real Training and CPU launches retain their existing randomness. The Revelation introduction retains the 90-tick simulation pause while replacing the central banner with a small title and rising waves at the edges. It does not implement the future shared slow-motion system.

The targeted test compares trajectories, timers, damage, resources, platform count and stun against the reference for all four specials and Revelation. Headless Chrome exercised both result screens by moving each side beyond the blast boundary on its last stock. These checks cover local play. Online matches and the production Site do not use the review pipeline.
