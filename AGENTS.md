# The Last Covenant
- For character balance or ability edits, start with the single matching `game/fighters/<fighter>.js`. Open `game/fighters/README.md` only if helper or unit details are needed.
- For arena edits, start with the single matching `game/arenas/<arena>.js`. Open `game/arenas/README.md` only if geometry or hazard details are needed.
- Keep stable arena IDs (0–9) for artwork, saves, boss encounters and room compatibility.
- Keep stable fighter IDs (0–15), asset names and save/room formats. Do not rebalance other fighters unless asked.
- `game/combat.js` is the shared simulation. Change it only for shared mechanics or a new helper. Avoid scanning art/audio assets for tuning tasks.
- Run `node test.cjs` after combat edits; `npm test` also checks rooms. Run `npm run build` for packaging changes.
- Keep changes scoped, report changed values and actual checks. Use the develop branch for active development.
