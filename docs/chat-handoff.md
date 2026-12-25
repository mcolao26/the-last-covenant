# The Last Covenant handoff

## Item overhaul

- Standard battles and online rooms default to items on. A seeded host simulation rolls a 50% chance every 30 in-game seconds. Rarity weights are 60% Common, 25% Rare, 12% Epic and 3% Legendary. Selection is uniform within the eligible tier.
- Use U or LT to pick up and activate, Y or right stick click to drop, and O or RB to grab. The HUD shows remaining uses and timed effects. Item tuning lives in `game/data.js`.
- The final audit fixed pickups settling past ledges, dropped guest input on counter wrap, taps queued through KO, damage-over-time combo resets and rendering of legacy rope snapshots. The room relay accepts an optional item input value alongside the original mask, press and pulse fields.
- The browser audit used packaged Chrome at 1440×810. It covered all thirteen silhouettes, held items and HUD effects, moving platform pickup physics, the North Star and a two-client local Sling pickup, three shots and drop. Physical controllers, mixed-version browser sessions and play across the internet remain unverified.

## Balance

Balance values stayed at the implemented settings. Per scheduled roll, each Legendary has a 0.75% chance when both are eligible. A five-minute match has nine rolls with time to collect an item, giving roughly a 6.6% chance of a natural Blood of Christ spawn before basket draws. Prioritize measuring stock swings and whether the Horn unfairly denies recovery. Track Seed chains that reach the 3× cap, Sword damage over its eight swings, Water Jar hits in health matches and Pouch KOs at low damage.

Run `node test.cjs`, `npm test`, `npm run build` and `git diff --check` for integration verification.
