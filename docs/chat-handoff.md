# The Last Covenant — Chat Handoff

## Start here
Read AGENTS.md and this file. Open relevant files only as needed.

## Project
Original Biblical platform fighting game in JavaScript with browser and Electron desktop builds. Stable fighter IDs (16), arena IDs (10), multiplayer snapshots and save formats matter.

## Prior development
- Red Sea Crossing received Blender artwork and seam fixes (2c615c0, fe2dca6).
- Nine other arenas received distinct routes, timed transformations and Blender terrain (aa950c5, 8fd2b2e).
- 2135319 preserves outward momentum on ledge exit and permits ledge grabs on return.
- Reported npm test and npm run build passed. Earlier report included 882 bidirectional seam traversals and Chrome, Edge and Electron checks. Public multiplayer and lower-end hardware remain unverified.
- Fighter overhauls already completed for Jesus, Moses, Mary, Abraham and Joseph the Carpenter. Joseph the Dreamer is a separate fighter.
- Generated release/ artifacts were left untracked due to size. Preserve local work; inspect git status before switching branches.

## Item overhaul

- Standard battles and online rooms default to items on. A seeded host simulation rolls a 50% chance every 30 in-game seconds. Rarity weights are 60% Common, 25% Rare, 12% Epic and 3% Legendary. Selection is uniform within the eligible tier.
- Use U or LT to pick up and activate, Y or right stick click to drop, and O or RB to grab. The HUD shows remaining uses and timed effects. Item tuning lives in `game/data.js`.
- The final audit fixed pickups settling past ledges, dropped guest input on counter wrap, taps queued through KO, damage-over-time combo resets and rendering of legacy rope snapshots. The room relay accepts an optional item input value alongside the original mask, press and pulse fields.
- The browser audit used packaged Chrome at 1440×810. It covered all thirteen silhouettes, held items and HUD effects, moving platform pickup physics, the North Star and a two-client local Sling pickup, three shots and drop. Physical controllers, mixed-version browser sessions and play across the internet remain unverified.

## Balance

Balance values stayed at the implemented settings. Per scheduled roll, each Legendary has a 0.75% chance when both are eligible. A five-minute match has nine rolls with time to collect an item, giving roughly a 6.6% chance of a natural Blood of Christ spawn before basket draws. Prioritize measuring stock swings and whether the Horn unfairly denies recovery. Track Seed chains that reach the 3× cap, Sword damage over its eight swings, Water Jar hits in health matches and Pouch KOs at low damage.

## Useful files
- game/arenas/README.md and individual arena definitions
- docs/arena-overhaul-plan.md for arena timings and screenshots
- game/combat.js for shared physics and transitions
- game/fighters/README.md and individual fighter definitions
- game/paint.js and game/online.js for rendering and networking

## Workflow
Check git status and branch first. Preserve user changes. Run `node test.cjs`, `npm test`, `npm run build` and `git diff --check` for item integration. Launch with npm run dev and open the printed localhost URL. Obtain authorization before pushing or deploying. Keep future handoffs concise and update this file when useful.
