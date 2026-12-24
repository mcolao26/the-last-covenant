'use strict';
// Peter — distances in game units, speed per tick, time in 60 Hz simulation ticks.
defineFighter({
  id: 11, // Stable ID: used by art, saves and multiplayer.
  name: "Peter",
  full: "Peter",
  title: "The Fisherman",
  role: "Brawler",
  ratings: { power: 7, speed: 7, weight: 6, range: 6, recovery: 7, difficulty: 4 },
  size: 117,
  col: "#58d2fc",
  ref: "Mark 1 • John 18",
  bio: "A fisherman leaves his nets to follow Jesus. Hooks and nets let him close the distance.",
  passive: "Hook Line",
  perk: "Your grabs have extra reach.",
  traits: { grabReach: 140 },
  ai: { ranged: true, counterSpecial: false, grabProbability: 0.12 },
  meleeSound: "slash",
  recovery: { baseLift: 17.3, liftPerRating: 0.81, horizontalSpeed: 8, burstRadius: 89, burstDamage: 10 },
  specials: {
    neutral: {
      name: "Cast Net",
      cooldown: 34,
      execute({ projectile }) {
        projectile({kind: 10, speed: 8, damage: 9, size: 48, verticalSpeed: 0, lifetime: 48, options: {pull:true}});
      }
    },
    side: {
      name: "Grappling Hook",
      cooldown: 34,
      execute({ projectile }) {
        projectile({kind: 'hook', speed: 14, damage: 9, size: 26, verticalSpeed: 0, lifetime: 31, options: {pull:true}});
      }
    },
    up: {
      name: "Breaker",
      cooldown: 34
    },
    down: {
      name: "Cutlass",
      cooldown: 34,
      execute({ burst }) {
        burst({radius: 110, damage: 14, force: 1});
      }
    }
  },
  ultimate: {
    name: "Fisher of Men",
    description: "Draw fighters into a wide net and cast them skyward.",
    duration: 74,
    cooldown: 76,
    poseFrames: 70,
    cinematicFrames: 56,
    sound: "water",
    execute({ g, f, x, y, c, targets, ultimateBurst, fx, after, near }) {
      fx(g,x,y,'net',c,405,49);for(const b of targets)if(near(b,f)<460&&!b.ifr&&b.boss<0){b.stun=31;b.vx=(x-b.x)*.068;b.vy=-6}
      after(g,27,()=>ultimateBurst({x: x, y: y, radius: 280, damage: 35, force: 1.33, lift: 0.83}));
    }
  }
});
