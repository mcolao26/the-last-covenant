# The Last Covenant
- For character balance or ability edits, start with the single matching `game/fighters/<fighter>.js`. Open `game/fighters/README.md` only if helper or unit details are needed. For fighter-specific animations and effects, inspect the matching `game/fighters/<fighter>-visuals.js` (currently Moses, Jesus, Mary, Abraham and Joseph the Carpenter); leave unrelated visuals untouched. Shared running animation lives in `game/fighters/run-visuals.js`.
- For arena edits, start with the single matching `game/arenas/<arena>.js`. Open `game/arenas/README.md` only if geometry or hazard details are needed.
- For boss edits, start with `game/bosses/<boss>.js`; the boss guide explains shared kit behavior. Keep stable boss IDs (0–3).
- For UI edits, use the matching screen in `game/menus/` and its style file in `game/styles/`. Consult `game/menus/README.md` for the file map. `navigation.js` owns menu action routing; `main.js` owns match flow; `online.js` owns room networking.
- Keep stable arena IDs (0–9) for artwork, saves, boss encounters and room compatibility.
- Keep stable fighter IDs (0–15), asset names and save/room formats. Do not rebalance other fighters unless asked.
- `game/combat.js` is the shared simulation. Change it only for shared mechanics or a new helper. Avoid scanning art/audio assets for tuning tasks.
- Run `node test.cjs` after combat edits; `npm test` also checks menus and rooms. Run `npm run build` for packaging changes.
- Keep changes scoped, report changed values and actual checks. Use the develop branch for active development.
