# The Last Covenant

A solo platform fighter. The complete browser game lives in `dist` and needs no package installation or build step. Serve the directory with any static server. Use a desktop browser with a keyboard or a standard gamepad. The first keyboard or pointer interaction enables audio.

## Playing

- Battle supports 1–3 individually configurable CPU opponents. Choose a player slot, then its fighter. Set rules before choosing the arena.
- Arcade has five bouts followed by the Great Dragon. Every character has a short illustrated epilogue.
- In Survival, lives and charge carry over. Every fifth wave is a boss encounter. The last wave is 40.
- Boss Battles lets you practice against a single boss. Deplete its health before losing your last life.
- Training offers unlimited lives. The pause menu controls the CPU, speed, meter, damage reset and hitbox display.

Use A and D to move, W and S to aim, Space to jump, J to attack, K to charge a heavy strike, L to use a directional special, U to throw, left Shift to guard or dodge, and I to use Revelation at full charge. Press Escape to pause. After being launched, steer toward the stage, jump and use W + L to recover.

The game saves settings, mastery, records, favorite fighter, costumes and the custom rules preset in local browser storage under `covenant1`. Clearing site data removes them. All combat and story endings are fictional. The Archives include chapter and verse references.

## Source guide

- `game/fighters/` contains one editable file per fighter, including named stats, passive parameters, specials and ultimate. See [fighter editing guide](game/fighters/README.md).
- `game/arenas/` contains one editable file per arena, with platform geometry, hazards, visuals, music selection and biblical references. See [arena editing guide](game/arenas/README.md).
- `data.js` exposes the fighter and arena registries and defines endings and settings.
- `combat.js` runs the shared fixed 60 Hz simulation. Fighter IDs remain stable. All timed attacks are scheduled in simulation ticks so pausing freezes them.
- `game/bosses/` contains one editable file for each boss, including health, phase timing, dedicated attacks and arena/fighter kit. See [boss editing guide](game/bosses/README.md).
- `paint.js` draws the world, sprite frames, overlays and visual effects on a 1440 × 810 canvas.
- `game/menus/` contains individual screens, dialogs, reusable components and navigation. `game/styles/` separates ordered CSS by purpose. See [menu editing guide](game/menus/README.md). `main.js` owns input, sound and match flow; `online.js` owns room networking.
- `art` includes the character atlases, illustrations, props, arenas and two locally hosted fonts with their licenses. `sound` contains the original score, effects and announcer.
- Run `node test.cjs` for deterministic combat checks. Run `node simulate.cjs` for a sample of CPU match outcomes across the roster.



## Online multiplayer

Use Multiplayer to create a private six-character room or join a shared room code. Up to four humans, with optional CPU opponents in empty seats. The host selects the arena and rules, and all humans ready up. The original engine runs in the host browser; guests receive same-origin snapshots and send inputs through the D1 relay. Keep the host browser visible. Site sharing permissions remain independent of room membership. After a match, the host returns everyone to the lobby; closing the room ends the session.

Development: npm run dev (in-memory SQLite preview), npm test (combat and relay tests), npm run build (Worker plus static assets). Production uses the DB binding and committed SQL migration.
