# The Last Covenant — Chat Handoff

## Start here
Read AGENTS.md and this file. Open relevant files only as needed. Ask the user for their next task; no implementation is currently authorized.

## Project
Original Biblical platform fighting game in JavaScript with browser and Electron desktop builds. Stable fighter IDs (16), arena IDs (10), multiplayer snapshots and save formats matter.

## Latest known state (2026-12-25)
- main and develop were reported merged at 21353191bd20dd8717fb6d618542d2498174b1f3. Verify current branch heads before changes. This handoff adds a documentation commit to main.
- Red Sea Crossing received Blender artwork and seam fixes (2c615c0, fe2dca6).
- Nine other arenas received distinct routes, timed transformations and Blender terrain (aa950c5, 8fd2b2e).
- 2135319 preserves outward momentum on ledge exit and permits ledge grabs on return.
- Reported npm test and npm run build passed. Earlier report included 882 bidirectional seam traversals and Chrome, Edge and Electron checks. Public multiplayer and lower-end hardware remain unverified.
- Fighter overhauls already completed for Jesus, Moses, Mary, Abraham and Joseph the Carpenter. Joseph the Dreamer is a separate fighter.
- Item definitions live in game/data.js; pickup effects in game/combat.js. Items default off in base rules.
- Generated release/ artifacts were left untracked due to size. Preserve local work; inspect git status before switching branches.

## Useful files
- game/arenas/README.md and individual arena definitions
- docs/arena-overhaul-plan.md for arena timings and screenshots
- game/combat.js for shared physics and transitions
- game/fighters/README.md and individual fighter definitions
- game/paint.js and game/online.js for rendering and networking

## Workflow
Check git status and branch first. Preserve user changes. Run npm test and npm run build for relevant changes. Launch with npm run dev and open the printed localhost URL. Obtain authorization before pushing or deploying. Keep future handoffs concise and update this file when useful.
