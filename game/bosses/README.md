# Boss editing guide
Four boss definitions are loaded from this directory. Their IDs and atlas cells are permanent. Each definition controls its name, arena ID, standard fighter kit ID, menu tip, battle/survival HP, lives, size and boss-specific combat values.

## Dedicated attacks
- `attack.baseInterval`: ticks between boss attacks at zero damage.
- `attack.intervalReductionPerPhase`: interval reduction per phase. The engine selects phase = floor(damage / (HP / phases)); the effective interval is at least one tick.
- `attack.phases`: number of phase divisions. Four Horsemen uses the phase to select projectile kind and visual label.
- Each boss has its own attack parameters (damage, size, speed, lifetime, warning timing, etc.) and execute function.
- `projectile({kind,x,y,vx,vy,damage,size,lifetime,options})` spawns a projectile with absolute position and signed velocity.
- `areaAttack({x,y,radius,damage,force=1,lift=.7})` creates an area attack.
- `after(g,ticks,callback)` schedules attacks. `fx` only renders visual feedback.

Time is measured in 60 Hz ticks; distance is measured in game units. The shared fighter kit supplies normal attacks, movement, dodge behavior and specials, so edits to the kit fighter also affect that boss. Dedicated boss attacks are independent. Battle and arcade HP use health.battle; the Survival UI uses health.survival. Use node test.cjs after editing and playtest Boss Battles.
