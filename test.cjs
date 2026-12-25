// Headless tests. Run with node test.cjs from the repository.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let seed=7689047;
const ctx=vm.createContext({assert,console,sound(){},music(){},rnd:()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)});
require('./scripts/load-combat.cjs')(ctx);
vm.runInContext(`
{
 // Exercise the approved cooldowns and recovery values over the menu's gravity choices.
 const timing=[
  [5,[[7,36],[8,44],[0,38],[4,54]],21.35],
  [6,[[4,24],[8,40],[0,38],[7,34]],22.97],
  [7,[[11,45],[10,50],[0,40],[13,50]],19.73],
  [8,[[6,34],[11,47],[0,39],[12,48]],21.35],
  [9,[[7,39],[6,39],[0,40],[12,74]],22.16],
  [10,[[6,36],[15,49],[0,42],[8,42]],23],
  [11,[[8,41],[9,42],[0,39],[7,37]],22.97],
  [12,[[5,34],[10,46],[0,43],[9,47]],17],
  [13,[[5,32],[8,42],[0,39],[3,53]],22.97],
  [14,[[6,34],[7,43],[0,42],[9,47]],24.5],
  [15,[[5,32],[9,46],[0,44],[10,42]],18]
 ];
 for(const [id,moves,lift] of timing){
  const def=roster[id];
  assert.deepEqual(Object.values(def.specials).map(m=>[m.startup??0,m.cooldown]),moves);
  assert.deepEqual([def.ultimate.duration,def.ultimate.cooldown,def.ultimate.poseFrames,def.ultimate.cinematicFrames],[74,76,70,56]);
  for(const gravity of [.75,1,1.23]){
   const g=makeMatch(0,1,[id,0],[0,0],{...baseRules,gravity,hazards:0});
   const f=g.p[0];
   special(g,f,1,-1);assert(Math.abs(f.vy+lift*Math.sqrt(gravity))<1e-9);
   const previousY=f.y;
   special(g,f,1,-1);assert.equal(f.y,previousY);assert.equal(f.recover,true);
  }
 }
}
{
 // Hostile-only defenses and accepted-hit budgets across kits.
 const g=makeMatch(0,1,[9,11,8,13],[0,0,0,0],{...baseRules,team:1,friendly:1,hazards:0});
 const [noah,peter,samson,esther]=g.p;
 special(g,noah,0,1);g.events.shift().fn();
 const gate=g.shots.find(o=>o.structure==='noah-gate');
 for(const [owner,opts] of [[samson,{}],[peter,{protected:true}],[null,{}],[peter,{ult:true}]]){
  shoot(g,owner,'wave',gate.x+60,gate.y,-24,0,12,7,10,opts);
  shots(g);assert.equal(gate.durability,2);
 }
 const net=peterPull(.042,11,18);
 samson.ifr=0;samson.guard=1;
 assert.equal(harm(g,peter,samson,9,1,.59,.92,'spell',null,{onHit:net}),false);
 assert.equal(samson.pullUntil??0,0);
 samson.guard=0;samson.ifr=0;
 assert(harm(g,peter,samson,9,1,.59,.92,'spell',{reflected:true},{onHit:net}));
 assert.equal(samson.pullUntil??0,0);
 const group=hitGroup();
 noah.ifr=0;noah.guard=1;
 assert.equal(harm(g,esther,noah,15,1,.78,1,'ult',null,{group}),false);
 noah.guard=0;noah.ifr=0;
 assert(harm(g,esther,noah,15,1,.78,1,'ult',null,{group}));
 noah.ifr=0;
 assert.equal(harm(g,esther,noah,15,1,.78,1,'ult',null,{group}),false);
}
console.log('Approved fighter timing, gravity, team defenses and shared ultimate hit limits passed.');
`,ctx);
vm.runInContext(`
{
 const g=makeMatch(0,1,[15,7],[0,0],{...baseRules,hazards:0});
 const [f,b]=g.p;
 assert.deepEqual([...f.r.stats],[8,9,5,7,8,8]);
 f.x=600;b.x=712;b.stun=10;
 harm(g,f,b,6,1,.61,.84,'light',null,{onHit:f.r.traits.normalHit});
 assert(Math.abs(f.meter-(5+b.dmg*.30))<1e-9);assert.equal(f.pursuitUntil,60);
 b.ifr=0;harm(g,f,b,6,1,.61,.84,'light',null,{onHit:f.r.traits.normalHit});
 assert(Math.abs(f.meter-(5+b.dmg*.30))<1e-9);
 special(g,f,1,0);f.x=660;g.events.shift().fn();assert.equal(f.x,776);assert.equal(f.ifr,0);
 const y=f.y;special(g,f,0,-1);assert.equal(f.y,y-48);assert.equal(f.vy,-18);assert.equal(f.vx,10);
 for(let i=0;i<2;i++){special(g,f,0,1);g.events.shift().fn()}
 assert.equal(g.shots.length,1);assert.equal(g.shots[0].vx*g.shots[0].life,324);
 ultimate(g,f);g.cin=null;unleash(g,f);
 assert.deepEqual(g.events.map(e=>e.delay),[14,22,30,38,46]);
 for(const e of g.events)e.fn();
 assert.equal(g.shots.filter(o=>o.ult).length,5);
 assert.equal(g.shots.at(-1).group.limit,3);
 knockout(g,f);assert.equal(f.pursuitUntil,0);
}
`,ctx);
vm.runInContext(`
{
 const g=makeMatch(0,1,[14,7],[0,0],{...baseRules,hazards:0});
 const [f,b]=g.p;
 assert.deepEqual([...f.r.stats],[8,8,5,6,10,6]);assert.equal(f.r.traits.maxJumps,3);
 f.ground=-1;f.y-=100;special(g,f,1,0);g.events.shift().fn();
 assert.equal(f.vy,-2);assert.equal(f.dash,11);assert.equal(f.dodge,0);
 special(g,f,1,0);assert.equal(g.events.length,0);
 f.x=600;b.x=630;f.y=g.plats[0].y-6;
 special(g,f,0,1);g.events.shift().fn();
 assert.equal(f.landingMove.until,18);assert.equal(f.vy,20);
 physics(g,f);
 assert.equal(f.landingMove,null);assert.equal(f.wingDashSpent,false);
 assert.equal(b.dmg,16*(.81+8*.032));
 special(g,f,0,-1);assert(Math.abs(f.vy+24.5)<1e-9);
 ultimate(g,f);g.cin=null;unleash(g,f);
 assert.deepEqual(g.events.map(e=>e.delay),[16,32]);g.events[0].fn();g.events[1].fn();
 assert.equal(g.shots.length,8);assert.notEqual(g.shots[0].group,g.shots[4].group);
}
`,ctx);
vm.runInContext(`
{
 const g=makeMatch(0,1,[13,7],[0,0],{...baseRules,hazards:0});
 const [f,b]=g.p;
 assert.deepEqual([...f.r.stats],[6,9,4,6,7,7]);assert.equal(f.r.traits.dodgeCooldown,22);
 f.x=600;b.x=675;
 special(g,f,0,1);assert.equal(f.cast.duration,3);g.events.shift().fn();assert.equal(f.stance,12);
 harm(g,b,f,10,-1);
 assert.equal(f.stance,0);assert.equal(f.favor,180);assert.equal(f.ifr,4);assert.equal(b.stun,12);assert.equal(b.dmg,0);
 b.guard=1;special(g,f,0,0);g.events.shift().fn();assert.equal(f.favor,180);
 b.guard=0;special(g,f,0,0);g.events.shift().fn();assert.equal(f.favor,0);
 assert.equal(b.dmg,17*(.81+6*.032));
 for(let i=0;i<2;i++){special(g,f,1,0);g.events.shift().fn()}
 assert.equal(g.shots.length,1);
 ultimate(g,f);g.cin=null;unleash(g,f);
 assert.deepEqual(g.events.map(e=>e.delay),[14,36]);g.events[0].fn();
 assert.equal(g.shots.at(-1).group,g.shots.at(-2).group);
}
`,ctx);
vm.runInContext(`
{
 const g=makeMatch(0,1,[12,7,6,10],[0,0,0,0],{...baseRules,hazards:0});
 const [f,...targets]=g.p;
 assert.deepEqual([...f.r.stats],[5,8,4,8,8,10]);
 f.x=520;special(g,f,1,0);f.x=560;g.events.shift().fn();
 assert.equal(f.x,664);assert.equal(f.ifr,0);
 const y=f.y;special(g,f,0,-1);assert.equal(f.y,y-62);assert.equal(f.vy,-17);assert.equal(f.ifr,0);
 f.r.traits.onDodge(g,f);f.r.traits.onDodge(g,f);
 assert.equal(g.shots.length,1);assert.equal(f.echoUntil,50);
 special(g,f,0,1);g.events.shift().fn();
 special(g,f,0,1);g.events.shift().fn();
 assert.equal(g.shots.length,3);
 const stuns=targets.map(b=>b.stun);
 ultimate(g,f);g.cin=null;unleash(g,f);
 assert.equal(g.events.length,4);assert.deepEqual(targets.map(b=>b.stun),stuns);
 knockout(g,f);assert.equal(g.shots.length,0);assert.equal(f.echoUntil,0);
 const count=g.shots.length;for(const e of g.events)e.fn();assert.equal(g.shots.length,count);
}
`,ctx);
vm.runInContext(`
{
 const g=makeMatch(0,1,[11,7,11],[0,0,0],{...baseRules,hazards:0});
 const [f,b,other]=g.p;
 assert.deepEqual([...f.r.stats],[7,7,6,6,7,4]);assert.equal(f.r.traits.grabReach,120);
 f.x=600;b.x=700;other.x=780;
 special(g,f,0,0);assert.equal(f.cast.duration,8);g.events.shift().fn();
 const net=g.shots.at(-1);
 assert.equal(net.vx*net.life,344);
 harm(g,f,b,net.power,1,.59,net.force,'spell',net,net);
 assert.equal(b.vx,-3.2);assert.equal(b.stun,16);assert.equal(b.pullUntil,45);
 b.ifr=0;
 assert(harm(g,other,b,9,-1,.59,.92,'spell',null,{onHit:peterPull(.042,11,18)}));
 assert.notEqual(b.stun,18);assert.equal(b.pullUntil,45);
 g.t=45;b.ifr=0;b.hold=2;b.pullUntil=0;
 harm(g,f,b,9,1,.59,.92,'spell',null,{onHit:peterPull(.042,11,18)});
 assert.equal(b.hold,2);assert.equal(b.pullUntil,0);
 ultimate(g,f);g.cin=null;unleash(g,f);
 assert.deepEqual(g.events.map(e=>e.delay),[14,38]);
}
`,ctx);
vm.runInContext(`
{
 const g=makeMatch(0,1,[10,7],[0,0],{...baseRules,hazards:0});
 const [f,b]=g.p;
 assert.deepEqual([...f.r.stats],[8,6,4,9,8,6]);
 f.x=500;b.x=720;
 special(g,f,1,0);assert.equal(f.cast.duration,15);f.x=430;g.events.shift().fn();
 assert.equal(b.dmg,17*(.81+8*.032));assert.equal(b.burn,60);
 const damage=b.dmg;
 g.intro=0;g.stop=0;g.slow=0;g.clock=Infinity;
 for(let i=0;i<60;i++)step(g,[{},{}]);
 assert(Math.abs(b.dmg-damage-3)<1e-9);assert.equal(b.burn,0);
 f.recover=false;special(g,f,0,-1);assert.equal(f.vy,-23);
 assert.equal(g.shots.at(-1).group.limit,1);
 ultimate(g,f);g.cin=null;unleash(g,f);
 assert.deepEqual(g.events.map(e=>e.delay),[4,26,48]);
 g.events[0].fn();assert.equal(g.events.at(-1).delay,10);g.events.at(-1).fn();
 assert.equal(g.shots.at(-1).group.limit,2);
}
`,ctx);
vm.runInContext(`
{
 const g=makeMatch(0,1,[9,7],[0,0],{...baseRules,hazards:0});
 const [f,b]=g.p;
 assert.deepEqual([...f.r.stats],[6,4,7,9,6,7]);
 for(let i=0;i<2;i++){special(g,f,0,0);g.events.shift().fn()}
 assert.equal(g.shots.length,1);assert.equal(g.events[0].delay,12);
 g.events.shift().fn();assert.equal(g.shots.length,2);assert.equal(g.shots[1].power,8);
 special(g,f,0,1);g.events.shift().fn();
 const gate=g.extra[0],blocker=g.shots.at(-1);
 assert.equal(gate.w,128);assert.equal(gate.ttl,150);assert.equal(blocker.noContact,true);
 for(let i=0;i<2;i++){
  shoot(g,b,'wave',blocker.x+59,blocker.y,-30,0,12,10,10);
  shots(g);
 }
 assert.equal(g.extra.length,0);assert.equal(g.shots.some(o=>o.structure==='noah-gate'),false);
 ultimate(g,f);g.cin=null;unleash(g,f);
 assert.deepEqual(g.events.map(e=>e.delay),[16,30]);g.events[0].fn();g.events[1].fn();
 assert.deepEqual(g.shots.filter(o=>o.ult).map(o=>o.power),[18,28]);
 knockout(g,f);assert.equal(f.charges,0);
}
`,ctx);
vm.runInContext(`
{
 const g=makeMatch(0,1,[8,7],[0,0],{...baseRules,hazards:0});
 const [f,b]=g.p;
 assert.deepEqual([...f.r.stats],[10,6,9,3,5,4]);
 assert.equal(f.r.traits.throwForce.max,1.70);
 f.x=600;b.x=660;
 special(g,f,1,0);assert.equal(f.cast.duration,11);g.events.shift().fn();
 assert.equal(g.shots[0].power,16);assert.equal(g.shots[0].vx*g.shots[0].life,80);
 assert.equal(g.shots[0].grab,1);
 special(g,f,1,0);g.events.shift().fn();assert.equal(g.shots.length,1);
 b.guard=1;shots(g);
 assert(b.dmg>0);assert.equal(b.shield,100);
 ultimate(g,f);g.cin=null;unleash(g,f);
 assert.deepEqual(g.events.map(e=>e.delay),[14,32,48]);
 g.events[0].fn();g.events[1].fn();
 assert(g.shots.slice(-3).every(o=>o.group===g.shots.at(-1).group));
}
`,ctx);
vm.runInContext(`
{
 const g=makeMatch(0,1,[7,6],[0,0],{...baseRules,hazards:0});
 let [f,b]=g.p;
 assert.deepEqual([...f.r.stats],[10,2,10,8,3,3]);
 f.hold=2;
 assert(harm(g,b,f,11,1));assert.equal(f.stun,0);assert.equal(f.hold,2);
 f.ifr=0;assert(harm(g,b,f,11,1,.61,1,'grab'));assert(f.stun>0);assert.equal(f.hold,0);
 f.ground=-1;special(g,f,0,1);assert.equal(g.events.length,0);
 f.ground=0;f.stun=0;special(g,f,0,1);assert.equal(f.cast.duration,13);
 f.ground=-1;g.events.shift().fn();assert.equal(g.fx.filter(o=>o.kind==='goliath-impact').length,0);
 special(g,f,1,0);g.events.shift().fn();
 assert.equal(f.dashMove.armor,10);assert.equal(f.dashMove.pulse,8);
 f.ifr=0;harm(g,b,f,12,1);assert.equal(f.dash,0);
 ultimate(g,f);g.cin=null;unleash(g,f);
 assert.deepEqual(g.events.map(e=>e.delay).sort((a,b)=>a-b),[16,22,22,28,28,34,34]);
}
`,ctx);
vm.runInContext(`
{
 const g=makeMatch(0,1,[6,7],[0,0],{...baseRules,hazards:0});
 const [f]=g.p;
 assert.deepEqual([...f.r.stats],[5,10,3,9,7,6]);
 for(let i=1;i<=5;i++){
  special(g,f,0,0);assert.equal(f.cast.duration,4);
  g.events.shift().fn();
  const o=g.shots.at(-1);
  assert.equal(o.power,i===5?15:8);
  assert.equal(o.force,i===5?1.12:.90);
  assert.equal(o.vx*o.life,792);
 }
 special(g,f,1,0);g.events.shift().fn();
 assert.equal(g.shots.at(-1).gravity,.23);
 special(g,f,0,1);g.events.shift().fn();
 assert.equal(g.shots.at(-1).y,f.y-23);assert.equal(g.shots.at(-1).vx,16);
 special(g,f,1,-1);assert.equal(f.vx,9);assert.equal(f.vy,-22.97);
 ultimate(g,f);g.cin=null;unleash(g,f);
 assert.equal(g.events[0].delay,30);g.events.shift().fn();
 assert.equal(g.shots.at(-1).power,46);
 f.shots=4;knockout(g,f);assert.equal(f.shots,0);
}
`,ctx);
vm.runInContext(`
{
 const g=makeMatch(0,1,[5,7],[0,0],{...baseRules,hazards:0});
 const [f,b]=g.p;
 assert.deepEqual([...f.r.stats],[7,6,7,5,5,5]);
 f.x=600;b.x=675;
 special(g,f,0,0);
 assert.equal(f.cast.duration,7);
 assert.equal(f.cool,36);
 assert.equal(b.dmg,0);
 g.events.shift().fn();
 assert.equal(f.vx,8);
 assert.equal(b.dmg,16*1.034);
 b.ifr=0;f.stance=14;
 harm(g,b,f,10,-1);
 assert.equal(f.dmg,0);
 assert.equal(f.stance,0);
 assert.equal(f.favor,150);
 assert.equal(f.ifr,0);
 assert.equal(b.dmg,16*1.034+14*1.034);
 b.ifr=0;b.x=675;
 harm(g,f,b,16,1,.7,1,'spell',null,{reward:true});
 assert.equal(f.favor,0);
 assert.equal(b.dmg,16*1.034+14*1.034+16*1.034*1.18);
 f.stance=14;
 const protectedShot=shoot(g,b,'wave',620,f.y-55,-10,0,12,30,10,{protected:true});
 assert.equal(reflectShot(g,f,protectedShot),false);
 const eligible=shoot(g,b,'wave',620,f.y-55,-10,0,12,30,10);
 assert.equal(reflectShot(g,f,eligible),true);
 assert.equal(eligible.vx,13);
 assert.equal(f.stance,0);
 special(g,f,1,0);g.events.shift().fn();
 assert.equal(f.dash,12);assert.equal(f.dodge,0);
 ultimate(g,f);g.cin=null;unleash(g,f);
 assert.deepEqual(g.events.map(e=>e.delay),[18,62]);
 g.events[0].fn();
 const rows=g.shots.filter(o=>o.ult);
 assert.equal(rows.length,2);assert.equal(rows[0].group,rows[1].group);
}
`,ctx);
vm.runInContext(`
Math.random=rnd;
const test=(id=0,opts={})=>{const g=makeMatch(0,1,[id,7],[0,5],{...baseRules,...opts});g.intro=0;return g};
const once=(g,c={})=>{step(g,c);for(const f of g.p)assert(Number.isFinite(f.x+f.y+f.meter+f.dmg+f.vx+f.vy))};
{
 let g=test(),[f,b]=g.p;
 once(g,{jump:true});assert(f.vy<0);once(g);once(g,{jump:true});assert.equal(f.jumps,2);
 once(g);once(g,{jump:true});assert.equal(f.jumps,2);
 g=test();[f,b]=g.p;
 charge(g,f,.01);assert.equal(f.meter,.01);
 assert(harm(g,f,b,10,1));assert(b.dmg>0);assert(f.meter>3);
 assert.equal(b.meter,0);assert.equal(f.total,b.dmg);
 b.ifr=0;b.parry=4;assert(!harm(g,f,b,10,1));assert.equal(b.meter,3);
 charge(g,f,100);assert.equal(f.meter,100);
 knockout(g,f);assert.equal(f.lives,2);assert.equal(f.meter,75);assert.equal(f.score,-1)
 g=test(4,{rate:0});charge(g,g.p[0],100);assert.equal(g.p[0].meter,0);
 g=test(1,{type:1});[f,b]=g.p;harm(g,f,b,9,1);knockout(g,b);assert.equal(f.score,1);assert.equal(b.score,0);assert.equal(b.lives,3);
 g.clock=1;once(g);g.stop=0;once(g);assert(g.finish.won);
 g=test(1,{type:2});g.clock=1;once(g);assert(g.sudden);once(g);assert(!g.finish);assert.equal(g.p[0].dmg,300);
 g=makeMatch(0,2,[0,1,2,3],[0,4,4,4],{...baseRules,team:1});assert.equal(enemies(g,g.p[0]).length,2);g.rules.friendly=1;assert.equal(enemies(g,g.p[0]).length,3);
 console.log('Controls, damage, parry, charge, KO, timed score, sudden death and teams passed.');
}
// The fighter definitions are the actual source of truth for both UI and combat.
assert.equal(roster.length,16);
for(const [i,r] of roster.entries()){
 assert.equal(r.id,i);
 assert.deepEqual(r.stats,statKeys.map(k=>r.ratings[k]));
 assert.deepEqual(r.moves,specialKeys.map(k=>r.specials[k].name));
 assert.equal(r.ult,r.ultimate.name);
}
{
 const mk=()=>{const g=makeMatch(0,1,[1,7],[0,0],{...baseRules,hazards:0});g.intro=0;return g};
 const tick=g=>step(g,[{},{}]);
 let g=mk(),f=g.p[0],b=g.p[1];
 assert.deepEqual(f.r.stats,[7,4,6,10,6,6]);assert.equal(f.r.traits.groundedKnockback,.86);
 // Serpent Staff: six simulation ticks of interruptible startup, then a 360-unit projectile.
 special(g,f,0,0);assert.equal(f.cool,38);assert(f.cast);assert.equal(g.shots.length,0);
 for(let i=0;i<5;i++)tick(g);assert.equal(g.shots.length,0);
 tick(g);assert.equal(g.shots.length,1);assert.equal(f.cast,null);
 let o=g.shots[0];assert.equal(o.power,15);assert.equal(o.vx,12);assert.equal(o.size,48);assert.equal(o.age+o.life,30);assert.equal(o.vx*(o.age+o.life),360);
 g=mk();f=g.p[0];b=g.p[1];special(g,f,0,0);harm(g,b,f,10,-1);g.stop=0;
 for(let i=0;i<7;i++)tick(g);assert.equal(g.shots.length,0);assert.equal(f.cast,null);
 g=mk();f=g.p[0];special(g,f,0,0);knockout(g,f);for(let i=0;i<7;i++)tick(g);assert.equal(g.shots.length,0);
 // Editing the definition continues to change the actual attack.
 const move=roster[1].specials.neutral,original=move.execute;
 try {
  move.execute=({projectile})=>projectile({kind:1,speed:12,damage:20,size:48,lifetime:30});
  const changed=mk();special(changed,changed.p[0],0,0);
  for(let i=0;i<6;i++)tick(changed);
  assert.equal(changed.shots[0].power,20);assert.equal(changed.shots[0].age+changed.shots[0].life,30);
 }finally{move.execute=original}
 // Seven locusts retain damage and travel while lowering individual knockback.
 g=mk();f=g.p[0];special(g,f,1,0);assert.equal(f.cool,50);assert.deepEqual(g.events.map(e=>e.delay),[0,4,8,12,16,20,24]);
 for(const e of g.events)e.fn();assert.equal(g.shots.length,7);for(const o of g.shots){assert.equal(o.power,3);assert.equal(o.force,.55);assert.equal(o.vx,7);assert.equal(o.life,68)}
 // Pillar: recovery lift stays the same, fire rises farther, and both damage components change.
 g=mk();f=g.p[0];b=g.p[1];b.x=f.x+50;b.y=f.y;special(g,f,0,-1);
 assert.equal(f.cool,40);assert.equal(f.vy,-22.16);assert(f.recover);assert.equal(g.shots[0].power,12);assert.equal(g.shots[0].vy,-6);assert.equal(g.shots[0].life,30);assert(Math.abs(b.dmg-8*1.034)<1e-9);
 // Tablet replacement, per-player ownership, blocking, immunity for ultimate projectiles.
 g=mk();f=g.p[0];b=g.p[1];special(g,f,0,1);assert.equal(f.cool,90);assert.equal(g.extra[0].w,150);assert.equal(g.extra[0].ttl,240);assert.equal(g.shots[0].power,10);assert.equal(g.shots[0].life,240);
 f.x+=100;special(g,f,0,1);assert.equal(g.extra.length,1);assert.equal(g.shots.length,1);
 const wall=g.shots[0];b.x=1200;f.x=wall.x-160;
 const incoming=shoot(g,b,'fire',wall.x+120,wall.y,-240,0,12,12,10);
 const ultimateShot=shoot(g,b,'star',wall.x+120,wall.y,-240,0,12,12,10,{ult:true,pierce:true});
 shots(g);assert(!g.shots.includes(incoming));assert(g.shots.includes(ultimateShot));assert.equal(f.dmg,0);
 // A projectile created first is blocked as well, independent of update order.
 g=mk();f=g.p[0];b=g.p[1];f.x=400;b.x=1100;
 const early=shoot(g,b,'fire',600,f.y-55,-240,0,12,12,10);
 special(g,f,0,1);shots(g);assert(!g.shots.includes(early));assert.equal(f.dmg,0);
 g=makeMatch(0,1,[1,1],[0,0],{...baseRules});special(g,g.p[0],0,1);special(g,g.p[1],0,1);
 assert.equal(g.extra.length,2);assert.equal(g.shots.length,2);
 g=mk();f=g.p[0];special(g,f,0,1);
 for(let i=0;i<239;i++){terrain(g);shots(g)}assert.equal(g.extra[0].ttl,1);assert.equal(g.shots[0].life,1);
 terrain(g);shots(g);assert.equal(g.extra.length,0);assert.equal(g.shots.length,0);
 // A grounded target gets exactly the documented 14% knockback reduction.
 let ground=mk(),air=mk();air.p[0].ground=-1;
 harm(ground,ground.p[1],ground.p[0],10,-1);harm(air,air.p[1],air.p[0],10,-1);
 assert(Math.abs(ground.p[0].vx/air.p[0].vx-.86)<1e-9);
 // Ultimate activation, wave stats and strengthened central burst.
 g=mk();f=g.p[0];b=g.p[1];ultimate(g,f);assert.equal(g.cin.t,90);
 for(let i=0;i<89;i++)tick(g);assert.equal(g.cin.t,1);assert.equal(g.shots.length,0);
 tick(g);assert.equal(g.cin,null);assert.equal(g.shots.length,2);
 for(const o of g.shots){assert.equal(o.power,30);assert.equal(Math.abs(o.vx),13);assert.equal(o.life,64);assert.equal(o.force,1.37)}
 b.x=720;b.y=520;b.ifr=0;b.dodge=0;b.guard=0;b.ultTime=0;
 g.events[0].fn();assert(Math.abs(b.dmg-24*1.034)<1e-9);assert(g.fx.some(o=>o.kind==='moses-aftermath'));assert(g.fx.some(o=>o.kind==='nova'&&o.size===220));
 // Standard melee behavior remains unchanged.
 g=mk();f=g.p[0];attack(g,f,'light',0,0);assert.equal(f.attack.power,6);
 attack(g,f,'light',0,0);assert.equal(f.attack.power,8);
 attack(g,f,'light',0,0);assert.equal(f.attack.power,10);
 attack(g,f,'heavy',0,0,56);assert(Math.abs(f.attack.power-21.84)<1e-9);
 attack(g,f,'grab',0,0);assert.equal(f.attack.power,11);
}
console.log('Moses: startup and interruption, locust knockback, recovery, tablet limit and projectile blocking, passive, ultimate, and normal attack stats passed.');

{
 const mk=(opts={})=>{const g=makeMatch(0,1,[0,7],[0,0],{...baseRules,hazards:0,...opts});g.intro=0;return g};
 const tick=g=>step(g,[{},{}]);
 let g=mk(),[f,b]=g.p;
 assert.deepEqual(f.r.stats,[8,7,6,7,9,4]);
 special(g,f,0,0);assert.equal(f.cool,30);assert.equal(f.cast.duration,4);
 for(let i=0;i<3;i++)tick(g);assert.equal(g.shots.length,0);
 tick(g);let o=g.shots[0];assert.equal(o.power,13);assert.equal(o.size,46);assert.equal(o.vx*(o.age+o.life),260);
 g=mk();[f,b]=g.p;special(g,f,1,0);assert.equal(f.cool,44);assert.equal(f.cast.duration,8);
 for(let i=0;i<7;i++)tick(g);assert.equal(g.shots.length,0);
 tick(g);o=g.shots[0];assert.equal(o.power,16);assert.equal(o.size,52);assert.equal(o.vx*(o.age+o.life),400);assert.equal(o.gravity,.22);assert(Math.abs(o.vy+4.4-o.age*.22)<1e-9);
 b.x=o.x+o.vx;b.y=o.y+b.size*.48;shots(g);assert(g.fx.some(e=>e.kind==='jesus-table-impact'));
 for(const [x,y] of [[0,0],[1,0]]){
  g=mk();[f,b]=g.p;special(g,f,x,y);harm(g,b,f,10,-1);g.stop=0;
  for(let i=0;i<9;i++)tick(g);assert.equal(g.shots.length,0);
 }
 g=mk();[f,b]=g.p;b.x=f.x+50;b.y=f.y;special(g,f,1,-1);
 assert(Math.abs(f.vy+24.59)<1e-9);assert.equal(f.vx,8);assert.equal(f.cool,40);
 assert(Math.abs(b.dmg-8*1.066)<1e-9);assert(g.fx.some(e=>e.kind==='jesus-ascension'));
 for(const friendly of [0,1]){
  g=makeMatch(0,1,[0,7,1,3],[0,0,0,0],{...baseRules,team:1,friendly,hazards:0});
  const [caster,enemy,ally]=g.p;const x=caster.x,y=caster.y-55;
  const add=(owner,dx,dy,opts={})=>shoot(g,owner,'wave',x+dx,y+dy,0,0,5,10,40,opts);
  const erased=[add(enemy,280,0),add(enemy,0,-280),add(enemy,190,190)];
  const protectedShots=[add(enemy,281,0),add(enemy,0,281),add(enemy,200,200),add(ally,10,0),add(caster,10,0),add(null,10,0),add(enemy,10,0,{ult:true}),add(enemy,10,0,{wall:true}),add(enemy,10,0,{structure:'test'})];
  special(g,caster,0,1);assert.equal(caster.cool,60);
  assert(erased.every(o=>o.life===0));assert(protectedShots.every(o=>o.life===40));
  assert(g.fx.some(o=>o.kind==='jesus-peace'&&o.size===280));assert(g.fx.some(o=>o.kind==='nova'&&o.size===165));
 }
 for(const [offset,activates] of [[-180,true],[-100,true],[-181,false],[100,false]]){
  g=mk();f=g.p[0];const {floorY,edge}=stageBounds(g);
  Object.assign(f,{x:edge+offset,y:floorY+81,ground:-1,vx:0,vy:1,jumps:2,recover:true});
  physics(g,f);assert.equal(f.walk,activates);
  if(activates){assert.equal(f.vy,-11);assert.equal(f.jumps,1);assert.equal(f.recover,false);assert(g.fx.some(o=>o.kind==='jesus-water'));f.vy=1;f.y=floorY+81;physics(g,f);assert(f.vy>0)}
 }
 for(const offset of [180,181]){
  g=mk();f=g.p[0];const {floorY,endX}=stageBounds(g);
  Object.assign(f,{x:endX+offset,y:floorY+81,ground:-1,vx:0,vy:1,jumps:2,recover:true});
  physics(g,f);assert.equal(f.walk,offset===180);
 }
 g=mk();[f,b]=g.p;ultimate(g,f);assert.equal(g.cin.t,90);assert.equal(f.ultTime,60);
 for(let i=0;i<89;i++)tick(g);assert.equal(g.cin.t,1);
 tick(g);assert.equal(g.cin,null);assert.equal(g.events[0].delay,40);
 const marker=g.fx.find(o=>o.kind==='jesus-landing');assert.equal(marker.size,380);assert.equal(marker.life,40);
 b.x=marker.x;b.y=marker.y+b.size*.5;f.x+=70;
 for(let i=0;i<39;i++)tick(g);assert.equal(g.events[0].delay,1);assert(!g.fx.some(o=>o.kind==='jesus-descent'));
 b.x=marker.x;b.y=marker.y+b.size*.5;b.vx=b.vy=0;b.ifr=b.guard=b.dodge=b.ultTime=0;tick(g);assert(Math.abs(f.x-marker.x)<10);assert(Math.abs(b.dmg-42*1.066)<1e-9);assert(g.fx.some(o=>o.kind==='nova'&&o.size===380));assert(g.fx.some(o=>o.kind==='jesus-descent'));
 g=mk();f=g.p[0];for(const power of [6,8,10]){attack(g,f,'light',0,0);assert.equal(f.attack.power,power);assert.equal(f.attack.start,3);assert.equal(f.attack.span,6)}
 attack(g,f,'heavy',0,0,56);assert(Math.abs(f.attack.power-21.84)<1e-9);assert.equal(f.attack.start,9);
 attack(g,f,'grab',0,0);assert.equal(f.attack.power,11);assert.equal(f.attack.start,5);
}
console.log('Jesus: ratings, startup, travel, animation effects, counter protection, recovery, edge limit, ultimate and melee passed.');

{
 const mk=(opts={})=>{const g=makeMatch(0,1,[2,7],[0,0],{...baseRules,hazards:0,items:0,...opts});g.intro=0;return g};
 const tick=(g,c={})=>step(g,[c,{}]);
 const advance=(g,n)=>{for(let i=0;i<n;i++)tick(g)};
 const close=(a,b)=>assert(Math.abs(a-b)<1e-8,a+' != '+b);
 let g=mk(),[f,b]=g.p;
 assert.deepEqual(f.r.stats,[5,8,3,8,10,7]);assert.equal(f.size,111);
 special(g,f,0,0);assert.equal(f.cool,36);assert.equal(f.cast.duration,5);
 advance(g,4);assert.equal(g.shots.length,0);tick(g);assert.equal(g.shots.length,3);
 for(const [i,o] of g.shots.entries()){
  assert.equal(o.power,7);assert.equal(o.size,23);assert.equal(o.vx,10);assert.equal(o.vy,(i-1)*3);
  assert.equal(o.age+o.life,48);assert.equal(o.vx*(o.age+o.life),480);assert.equal(o.force,.85);
 }
 g=mk();[f,b]=g.p;special(g,f,0,0);harm(g,b,f,10,-1);g.stop=0;advance(g,7);assert.equal(g.shots.length,0);
 // Mantle's immediate attack and reflection window.
 g=mk();[f,b]=g.p;b.x=f.x+80;special(g,f,1,0);
 assert.equal(f.cool,48);assert.equal(f.reflect,22);assert.equal(f.vx,9);close(b.dmg,9*.97);
 assert(g.fx.some(o=>o.kind==='nova'&&o.size===110));
 g=mk();[f,b]=g.p;special(g,f,1,0);
 advance(g,21);assert.equal(f.reflect,1);tick(g);assert.equal(f.reflect,0);
 g=mk();[f,b]=g.p;special(g,f,1,0);
 const incoming=shoot(g,b,'fire',f.x+10,f.y-f.size*.48,-10,2,10,20,40);
 shots(g);assert.equal(incoming.f,f);close(incoming.vx,13);assert.equal(incoming.vy,-2);assert.equal(incoming.life,67);assert.equal(f.dmg,0);assert(g.fx.some(o=>o.kind==='mary-reflect'));
 assert(!harm(g,b,f,12,1));assert.equal(f.dmg,0);f.ifr=0;assert(harm(g,b,f,12,1,.58,1,'ult'));
 for(const opts of [{ult:true},{wall:true},{structure:'tablet'},{protected:true},{}]){
  g=mk();[f,b]=g.p;special(g,f,1,0);
  const owner=Object.keys(opts).length?b:null;
  const o=shoot(g,owner,'star',f.x+10,f.y-f.size*.48,-10,0,10,20,40,opts);
  shots(g);assert.equal(o.f,owner);assert(f.dmg>0);
 }
 for(const friendly of [0,1]){
  g=makeMatch(0,1,[2,7,1,3],[0,0,0,0],{...baseRules,hazards:0,team:1,friendly});
  f=g.p[0];const ally=g.p[2];special(g,f,1,0);
  const o=shoot(g,ally,'star',f.x+10,f.y-f.size*.48,-10,0,10,20,40);
  shots(g);assert.equal(o.f,ally);assert.equal(f.dmg>0,!!friendly);
 }
 // Grace and ascent preserve lift while using the approved radius and force.
 g=mk();[f,b]=g.p;b.x=f.x+65;special(g,f,0,-1);
 close(f.vy,-25.4);assert.equal(Math.abs(f.vx),9);assert.equal(f.cool,36);assert(f.recover);
 close(b.dmg,8*.97);assert.equal(f.r.recovery.burstForce,.85);assert(g.fx.some(o=>o.kind==='nova'&&o.size===105));
 const recoveryV=f.vy;special(g,f,0,-1);assert.equal(f.vy,recoveryV);
 for(const [stun,down,cap] of [[0,0,18],[1,0,23],[0,1,23]]){
  g=mk();f=g.p[0];Object.assign(f,{x:700,y:100,ground:-1,vx:0,vy:23,stun,prev:{y:down}});
  physics(g,f);assert.equal(f.vy,cap);
 }
 g=mk();f=g.p[0];Object.assign(f,{y:100,ground:-1,vy:1,vx:0});physics(g,f);close(f.vy,1.39);
 // Intercession starts after six ticks, is one hit only and can't be refreshed.
 const shield=()=>{const g=mk(),f=g.p[0];special(g,f,0,1);assert.equal(f.cool,90);advance(g,5);assert.equal(f.barrier,0);tick(g);assert.equal(f.barrier,1);assert.equal(f.barrierTime,179);assert.equal(f.intercessionCooldown,89);return g};
 g=shield();[f,b]=g.p;assert(!harm(g,b,f,12,1));assert.equal(f.dmg,0);assert.equal(f.barrier,0);assert.equal(f.barrierTime,0);assert(g.fx.some(o=>o.kind==='mary-shield-break'));
 assert(harm(g,b,f,12,1));assert.equal(f.cool,0);const old=f.intercessionCooldown;special(g,f,0,1);assert.equal(f.cast,null);assert.equal(f.intercessionCooldown,old);
 g=shield();[f,b]=g.p;assert(harm(g,b,f,12,1,.58,1,'grab'));assert.equal(f.barrier,1);
 g=shield();[f,b]=g.p;assert(harm(g,b,f,12,1,.58,1,'ult'));assert.equal(f.barrier,1);
 g=shield();f=g.p[0];advance(g,89);assert.equal(f.intercessionCooldown,0);assert.equal(f.barrierTime,90);special(g,f,0,1);assert.equal(f.cast,null);advance(g,89);assert.equal(f.barrierTime,1);tick(g);assert.equal(f.barrierTime,0);assert.equal(f.barrier,0);assert(g.fx.some(o=>o.kind==='mary-shield-fade'));special(g,f,0,1);assert.equal(f.cast.duration,6);
 g=mk();[f,b]=g.p;special(g,f,0,1);knockout(g,f);advance(g,7);assert.equal(f.barrier,0);assert.equal(f.cast,null);
 // Two staggered radial rings, exact projectile settings, burst and capped heal.
 g=mk();[f,b]=g.p;f.dmg=40;b.ifr=1000;b.x=1020;ultimate(g,f);assert.equal(g.cin.t,90);assert.equal(f.ultTime,62);
 advance(g,89);assert.equal(g.shots.length,0);tick(g);assert.equal(g.shots.length,6);assert.equal(g.events[0].delay,10);assert.equal(g.events[1].delay,36);
 for(const o of g.shots){close(Math.hypot(o.vx,o.vy),11);assert.equal(o.power,12);assert.equal(o.size,36);assert.equal(o.life,60);assert.equal(o.force,1.18);assert(o.ult&&o.pierce)}
 advance(g,9);assert.equal(g.shots.length,6);tick(g);assert.equal(g.shots.length,12);const second=g.shots[6];close(second.vx,11*Math.cos(Math.PI/6));close(second.vy,5.5);
 advance(g,25);assert.equal(f.dmg,40);b.ifr=0;b.x=f.x+80;b.y=f.y;b.vx=b.vy=0;tick(g);close(f.dmg,15);assert(g.fx.some(o=>o.kind==='nova'&&o.size===275));assert(g.fx.some(o=>o.kind==='mary-heal'));assert(b.dmg>=28*.97-1e-8);
 g=mk();f=g.p[0];f.dmg=10;ultimate(g,f);advance(g,90);g.events[1].fn();assert.equal(f.dmg,0);
 // No normal-attack gameplay stats changed.
 g=mk();f=g.p[0];for(const power of [6,8,10]){attack(g,f,'light',0,0);assert.equal(f.attack.power,power);assert.equal(f.attack.reach,100);assert.equal(f.attack.start,3)}
 attack(g,f,'heavy',0,0,56);close(f.attack.power,21.84);assert.equal(f.attack.reach,129);assert.equal(f.attack.start,9);
 attack(g,f,'grab',0,0);assert.equal(f.attack.power,11);assert.equal(f.attack.reach,75);assert.equal(f.attack.start,5);
}
console.log('Mary: ratings, stars, mantle reflection and exclusions, Grace, ascent, Intercession, Magnificat, and melee passed.');

{
 const mk=(ids=[3,7],opts={})=>{const g=makeMatch(0,1,ids,ids.map(()=>0),{...baseRules,hazards:0,items:0,...opts});g.intro=0;return g};
 const tick=g=>step(g,g.p.map(()=>({})));
 const advance=(g,n)=>{for(let i=0;i<n;i++)tick(g)};
 const close=(a,b)=>assert(Math.abs(a-b)<1e-8,a+' != '+b);
 const release=(g,f,x,y)=>{special(g,f,x,y);const e=g.events.pop();assert(e);e.fn()};
 let g=mk(),[f,b]=g.p;
 assert.deepEqual(f.r.stats,[6,4,7,8,5,8]);assert.equal(f.size,118);
 special(g,f,0,0);assert.equal(f.cool,42);assert.equal(f.cast.duration,7);
 advance(g,6);assert.equal(g.shots.length,0);tick(g);let o=g.shots[0];
 assert.equal(o.power,15);assert.equal(o.size,46);assert.equal(o.vx,12);assert.equal(o.age+o.life,40);assert.equal(o.vx*(o.age+o.life),480);assert.equal(o.force,1.12);
 for(const [x,y] of [[0,0],[1,0],[0,1]]){
  g=mk();[f,b]=g.p;special(g,f,x,y);harm(g,b,f,10,-1);g.stop=0;advance(g,10);assert.equal(g.shots.length,0);assert.equal(g.extra.length,0);
 }
 // Trap travel, arming, exact circular trigger and explosion boundaries.
 g=mk([3,7,0,1]);[f,b]=g.p;special(g,f,1,0);assert.equal(f.cool,48);assert.equal(f.cast.duration,6);
 advance(g,5);assert.equal(g.shots.length,0);tick(g);o=g.shots[0];const launchX=o.x-o.vx;
 for(const q of g.p.slice(1)){q.x=launchX+179;q.y=o.y+q.size*.5}
 for(let i=1;i<39;i++)shots(g);
 assert.equal(o.age,39);close(o.x-launchX,175.5);assert(g.p.slice(1).every(q=>q.dmg===0));
 for(const q of g.p.slice(1))q.x=launchX+180+56;
 shots(g);assert.equal(o.age,40);assert.equal(o.vx,0);close(o.x-launchX,180);assert.equal(o.life,140);assert.equal(o.triggerRadius,55);assert.equal(o.explosionRadius,90);
 b.x=o.x+55;g.p[2].x=o.x+90;g.p[3].x=o.x+90.01;
 shots(g);assert(!g.shots.includes(o));close(b.dmg,12*1.002);close(g.p[2].dmg,12*1.002);assert.equal(g.p[3].dmg,0);assert.equal(f.hitCount,2);assert(g.fx.some(e=>e.kind==='abraham-trap-burst'&&e.size===90));
 g=mk([3,7,0,1],{team:1,friendly:1});f=g.p[0];release(g,f,1,0);o=g.shots[0];
 for(const q of g.p.slice(1)){q.x=1200;q.y=o.y+q.size*.5}
 for(let i=0;i<40;i++)shots(g);
 g.p[2].x=o.x;shots(g);assert(g.shots.includes(o));g.p[1].x=o.x+54;shots(g);assert.equal(g.p[2].dmg,0);assert(g.p[1].dmg>0);
 g=mk([3,3]);[f,b]=g.p;release(g,f,1,0);const oldest=g.shots[0];release(g,f,1,0);const second=g.shots[1];release(g,b,-1,0);release(g,f,1,0);
 assert.equal(g.shots.filter(o=>o.f===f).length,2);assert.equal(g.shots.filter(o=>o.f===b).length,1);assert(!g.shots.includes(oldest));assert(g.shots.includes(second));
 g=mk();f=g.p[0];release(g,f,1,0);o=g.shots[0];for(let i=0;i<179;i++)shots(g);assert.equal(o.life,1);shots(g);assert.equal(g.shots.length,0);
 // Recovery preserves speed and height.
 g=mk();[f,b]=g.p;b.x=f.x+60;special(g,f,1,-1);close(f.vy,-21.35);assert.equal(f.vx,8);assert.equal(f.cool,38);assert(f.recover);close(b.dmg,9*1.002);assert.equal(f.r.recovery.burstForce,.9);assert(g.fx.some(e=>e.kind==='nova'&&e.size===105));
 // Altar startup, alignment, synchronized expiry and replacement.
 g=mk();[f,b]=g.p;special(g,f,0,1);assert.equal(f.cool,84);assert.equal(f.cast.duration,9);
 advance(g,8);assert.equal(g.extra.length,0);tick(g);let p=g.extra[0],wall=g.shots[0];
 assert.equal(p.w,136);assert.equal(p.ttl,180);assert.equal(wall.life,180);close(p.y,f.y-77);close(p.x+p.w/2,wall.x);assert.equal(wall.power,8);assert.equal(wall.force,.75);assert.equal(wall.blockRadius,60);
 b.x=wall.x;b.y=p.y;b.ground=g.plats.indexOf(p);shots(g);assert.equal(b.dmg,0);
 f.x+=120;release(g,f,0,1);assert.equal(g.extra.length,1);assert.equal(g.shots.length,1);assert(!g.plats.includes(p));assert.equal(b.ground,-1);assert(g.fx.some(e=>e.kind==='abraham-altar-crumble'));
 p=g.extra[0];wall=g.shots[0];b.x=wall.x;b.y=wall.y+b.size*.5;shots(g);close(b.dmg,8*1.002);
 g=mk([3,3]);release(g,g.p[0],0,1);release(g,g.p[1],0,1);assert.equal(g.extra.length,2);assert.equal(g.shots.length,2);
 g=mk();f=g.p[0];release(g,f,0,1);p=g.extra[0];wall=g.shots[0];
 for(let i=0;i<179;i++){g.t++;terrain(g);shots(g);assert.equal(p.ttl,wall.life)}
 assert.equal(p.ttl,1);g.t++;terrain(g);shots(g);assert.equal(g.extra.length,0);assert.equal(g.shots.length,0);assert(!g.plats.includes(p));
 // Swept blocking before fighter contact; hostile ordinary projectiles only.
 g=mk([3,7,0,1],{team:1,friendly:1});f=g.p[0];release(g,f,0,1);wall=g.shots[0];
 for(const q of g.p){q.x=1250;q.y=100}
 const add=(owner,opts={})=>shoot(g,owner,'fire',wall.x+180,wall.y,-360,0,8,15,10,opts);
 const hostile=add(g.p[1]),friendly=add(g.p[2]),neutral=add(null),ult=add(g.p[1],{ult:true,pierce:true}),protectedShot=add(g.p[1],{protected:true});
 shots(g);assert(!g.shots.includes(hostile));for(const shot of [friendly,neutral,ult,protectedShot])assert(g.shots.includes(shot));
 // Covenant counts enemy damage only, never stacks, and expires or resets.
 const earn=g=>{const [f,b]=g.p;for(let i=0;i<3;i++){b.ifr=0;harm(g,f,b,6,1)}assert.equal(f.hitCount,0);assert.equal(f.barrier,1);assert.equal(f.barrierTime,240)};
 g=mk();[f,b]=g.p;harm(g,f,b,6,1);assert.equal(f.hitCount,1);assert(!harm(g,f,b,6,1));assert.equal(f.hitCount,1);b.ifr=0;b.guard=1;assert(!harm(g,f,b,6,1));assert.equal(f.hitCount,1);
 g=mk([3,7,0,1],{team:1,friendly:1});f=g.p[0];harm(g,f,g.p[2],6,1);assert.equal(f.hitCount,0);
 g=mk();[f,b]=g.p;earn(g);assert(g.fx.some(e=>e.kind==='abraham-shield-gain'));b.ifr=0;harm(g,f,b,6,1);assert.equal(f.hitCount,0);assert.equal(f.barrierTime,240);
 assert(!harm(g,b,f,12,-1));assert.equal(f.dmg,0);assert.equal(f.barrier,0);assert.equal(f.barrierTime,0);assert(g.fx.some(e=>e.kind==='abraham-shield-break'));
 for(const kind of ['grab','ult']){g=mk();[f,b]=g.p;earn(g);assert(harm(g,b,f,12,-1,.58,1,kind));assert.equal(f.barrier,1)}
 g=mk();[f,b]=g.p;earn(g);const {floorY}=stageBounds(g);Object.assign(b,{x:1020,y:floorY,ground:0,stun:0,vx:0,vy:0});g.stop=0;advance(g,239);assert.equal(f.barrierTime,1);tick(g);assert.equal(f.barrier,0);assert.equal(f.barrierTime,0);assert(g.fx.some(e=>e.kind==='abraham-shield-fade'));
 g=mk();[f,b]=g.p;harm(g,f,b,6,1);assert.equal(f.hitCount,1);knockout(g,f);assert.equal(f.hitCount,0);assert.equal(f.barrier,0);
 // Ultimate cinematic, lane warning and staggered projectile timing.
 for(const stage of [0,3,8]){
  g=makeMatch(0,stage,[3,7],[0,0],{...baseRules,hazards:0});g.intro=0;[f,b]=g.p;b.ifr=1000;
  ultimate(g,f);assert.equal(g.cin.t,90);assert.equal(f.ultTime,62);advance(g,89);assert.equal(g.shots.length,0);tick(g);
  assert.equal(g.cin,null);const markers=g.fx.filter(e=>e.kind.startsWith('abraham-warning'));assert.equal(markers.length,12);
  const bounds=stageBounds(g);assert(markers.every(e=>e.x>bounds.edge&&e.x<bounds.endX&&e.size===50));assert.equal(new Set(markers.map(e=>e.x)).size,12);
  assert.deepEqual(g.events.map(e=>e.delay),[20,36]);advance(g,19);assert.equal(g.shots.length,0);tick(g);assert.equal(g.shots.length,6);
  for(const o of g.shots){assert.equal(o.power,20);assert.equal(o.vx,0);assert.equal(o.vy,18);assert.equal(o.size,50);assert.equal(o.age+o.life,48);assert.equal(o.force,1.24);assert(o.ult&&o.pierce)}
  advance(g,15);assert.equal(g.shots.length,6);tick(g);assert.equal(g.shots.length,12);assert.deepEqual(g.shots.map(o=>o.x),markers.map(e=>e.x));
 }
 g=mk();f=g.p[0];for(const power of [6,8,10]){attack(g,f,'light',0,0);assert.equal(f.attack.power,power);assert.equal(f.attack.reach,100);assert.equal(f.attack.start,3)}
 attack(g,f,'heavy',0,0,56);close(f.attack.power,21.84);assert.equal(f.attack.reach,129);assert.equal(f.attack.start,9);
 attack(g,f,'grab',0,0);assert.equal(f.attack.power,11);assert.equal(f.attack.reach,75);assert.equal(f.attack.start,5);
}
console.log('Abraham: ram, trap arming and limits, recovery, linked altar, Covenant, ultimate lanes and melee passed.');
{
 const mk=(ids=[4,7],opts={})=>{const g=makeMatch(0,1,ids,ids.map(()=>0),{...baseRules,hazards:0,...opts});g.intro=0;return g};
 const tick=g=>step(g,g.p.map(()=>({})));
 const advance=(g,n)=>{for(let i=0;i<n;i++)tick(g)};
 const close=(a,b)=>assert(Math.abs(a-b)<1e-8,a+' != '+b);
 const release=(g,f,x,y)=>{special(g,f,x,y);const e=g.events.pop();assert(e);e.fn()};
 const scale=.81+9*.032;
 let g=mk(),[f,b]=g.p;
 assert.deepEqual(f.r.stats,[9,4,8,5,6,6]);assert.equal(f.size,122);
 special(g,f,0,0);assert.equal(f.cast.duration,15);assert.equal(f.vx,6);assert.equal(f.cool,54);
 advance(g,14);assert(!g.fx.some(e=>e.kind==='joseph-hammer-impact'));
 b.x=f.x+80;b.y=f.y-20+b.size*.5;tick(g);close(b.dmg,23*scale);
 assert(g.fx.some(e=>e.kind==='joseph-hammer-impact'&&e.size===100));
 for(const [x,y] of [[0,0],[1,0],[0,1]]){
  g=mk();[f,b]=g.p;special(g,f,x,y);harm(g,b,f,10,-1);g.stop=0;advance(g,16);
  assert.equal(f.builds,0);assert.equal(g.extra.length,0);assert.equal(g.shots.length,0);assert(!g.fx.some(e=>e.kind==='joseph-hammer-impact'));
 }
 g=mk();[f,b]=g.p;special(g,f,1,0);assert.equal(f.cast.duration,8);assert.equal(f.cool,46);
 advance(g,7);assert.equal(g.shots.length,0);tick(g);let o=g.shots[0];
 assert.equal(o.power,18);assert.equal(o.vx,10);assert.equal(o.size,50);close(o.vy,-3+.14);
 assert.equal(o.age+o.life,48);assert.equal(o.vx*(o.age+o.life),480);assert.equal(o.gravity,.14);assert.equal(o.force,1.18);
 b.x=1300;b.y=100;const spawnX=o.x-o.vx;for(let i=1;i<48;i++)shots(g);close(o.x-spawnX,480);assert(!g.shots.includes(o));
 // Recovery and one independent scaffold; no offstage ladder or out-of-range construction.
 g=mk();[f,b]=g.p;const {edge,endX,floorY}=stageBounds(g);
 f.x=edge-180;f.y=floorY-120;f.ground=-1;b.x=f.x+45;b.y=f.y-55+b.size*.5;
 special(g,f,1,-1);close(f.vy,-22.16);assert.equal(f.vx,8);assert.equal(f.cool,42);close(b.dmg,10*scale);
 let p=g.extra[0];assert.equal(p.w,180);assert.equal(p.ttl,180);assert.equal(p.level,0);assert.equal(f.builds,1);
 f.x=p.x+p.w/2;f.y=p.y-3;f.vy=5;f.vx=0;f.ground=-1;physics(g,f);
 assert.equal(f.ground,g.plats.indexOf(p));assert(f.recover);special(g,f,0,-1);assert.equal(g.extra.length,1);assert.equal(f.builds,1);
 f.x=(edge+endX)/2;f.y=floorY-3;f.vy=5;f.vx=0;f.ground=-1;physics(g,f);assert.equal(f.ground,0);assert(!f.recover);
 special(g,f,0,-1);assert(!g.extra.includes(p));assert.equal(g.extra.length,1);assert.equal(g.extra[0].ttl,204);
 g=mk();f=g.p[0];f.x=edge-221;special(g,f,0,-1);close(f.vy,-22.16);assert.equal(g.extra.length,0);assert.equal(f.builds,0);
 g=mk();f=g.p[0];f.x=endX+220;special(g,f,0,-1);assert.equal(g.extra.length,1);
 g=mk();f=g.p[0];f.x=edge-220;special(g,f,0,-1);assert.equal(g.extra.length,1);
 g=mk();f=g.p[0];special(g,f,0,-1);p=g.extra[0];for(let i=0;i<179;i++){g.t++;terrain(g);assert(g.extra.includes(p))}
 assert.equal(p.ttl,1);g.t++;terrain(g);assert(!g.extra.includes(p));
 // Build level, linked durations, platform and barricade limits, replacement and stock reset.
 g=mk([4,4]);[f,b]=g.p;special(g,f,0,1);assert.equal(f.cast.duration,12);assert.equal(f.cool,80);
 advance(g,11);assert.equal(g.extra.length,0);tick(g);p=g.extra[0];let wall=g.shots[0];
 assert.equal(p.w,150);assert.equal(p.ttl,180);assert.equal(wall.life,180);assert.equal(p.level,0);
 assert.equal(wall.power,10);assert.equal(wall.force,.8);assert.equal(wall.blockRadius,70);assert.equal(wall.durability,3);
 b.x=wall.x;b.y=p.y;b.ground=g.plats.indexOf(p);shots(g);assert.equal(b.dmg,0);
 b.ground=-1;b.y=wall.y+b.size*.48;shots(g);close(b.dmg,10*scale);b.ifr=0;shots(g);close(b.dmg,10*scale);
 const first=p;special(g,f,0,-1);assert.equal(g.extra.length,2);assert.equal(g.extra.find(p=>p.structure==='joseph-scaffold').ttl,204);
 b.x=1100;b.y=100;for(let i=2;i<7;i++){release(g,f,0,1);p=g.extra.find(p=>p.structure==='joseph-barricade');assert.equal(p.ttl,180+24*Math.min(i,5));assert.equal(p.level,Math.min(i,5))}
 assert(!g.extra.includes(first));assert.equal(g.extra.filter(p=>p.owner===f.i).length,2);assert.equal(g.shots.filter(o=>o.f===f).length,1);
 assert.equal(f.builds,5);b.stun=0;release(g,b,0,1);assert.equal(g.extra.length,3);assert.equal(b.builds,1);
 knockout(g,f);assert.equal(f.builds,0);place(g,f,420,true);f.spawn=0;release(g,f,0,1);assert.equal(g.extra.find(p=>p.structure==='joseph-barricade'&&p.owner===f.i).ttl,180);
 g=mk();f=g.p[0];platform(g,f,4,261);assert.equal(f.builds,0);
 // Durability consumes exactly three enemy projectiles; exemptions and immediate paired collapse.
 g=mk([4,7,0,1],{team:1,friendly:1});f=g.p[0];release(g,f,0,1);p=g.extra[0];wall=g.shots[0];
 for(const q of g.p){q.x=1250;q.y=100}
 const add=(owner,opts={})=>shoot(g,owner,'fire',wall.x+180,wall.y,-360,0,8,15,10,opts);
 const friendly=add(g.p[2]),hazard=add(null),ult=add(g.p[1],{ult:true,pierce:true}),protectedShot=add(g.p[1],{protected:true});
 shots(g);for(const o of [friendly,hazard,ult,protectedShot])assert(g.shots.includes(o));assert.equal(p.durability,3);
 for(let i=2;i>=0;i--){const hit=add(g.p[1]);shots(g);assert(!g.shots.includes(hit));assert.equal(p.durability,i)}
 assert(!g.extra.includes(p));assert(!g.plats.includes(p));assert(!g.shots.includes(wall));assert(g.fx.some(e=>e.kind==='joseph-crumble'));
 g=mk();f=g.p[0];release(g,f,0,1);p=g.extra[0];wall=g.shots[0];
 for(let i=0;i<179;i++){g.t++;terrain(g);shots(g);assert.equal(p.ttl,wall.life)}
 g.t++;terrain(g);shots(g);assert.equal(g.extra.length,0);assert.equal(g.shots.length,0);
 // Ultimate timing, travel, shared side-hit set, roof hit and collapse.
 g=mk();[f,b]=g.p;b.ifr=1000;ultimate(g,f);assert.equal(g.cin.t,90);advance(g,89);assert.equal(g.events.length,0);tick(g);
 assert.deepEqual(g.events.map(e=>e.delay),[12,30,48]);assert(g.fx.some(e=>e.kind==='joseph-enclosure-warning'&&e.size===330));
 advance(g,11);assert.equal(g.shots.length,0);tick(g);assert.equal(g.shots.length,2);
 const [left,right]=g.shots;assert.equal(left.hit,right.hit);assert.equal(left.power,14);assert.equal(left.vx,10);assert.equal(left.age+left.life,33);assert.equal(right.vx,-10);
 const cx=f.x,cy=f.y-f.size*.5;
 b.ifr=0;b.x=cx;b.y=cy-72+b.size*.48;
 for(let i=0;i<30;i++){b.ifr=0;shots(g)}close(b.dmg,14*scale);
 g.events.find(e=>e.delay===18).fn();o=g.shots.find(o=>o.visual==='joseph-roof');
 assert(o);assert.equal(o.power,21);assert.equal(o.vy,20);assert.equal(o.life,16);close(o.y,cy-320);
 b.x=cx;b.y=cy+b.size*.48;b.ifr=0;for(let i=0;i<16;i++){b.ifr=0;shots(g)}close(b.dmg,35*scale);
 b.x=cx;b.y=cy+b.size*.5;b.ifr=0;g.events.find(e=>e.delay===36).fn();close(b.dmg,73*scale);assert(g.fx.some(e=>e.kind==='joseph-collapse'&&e.size===330));
 // Normal attack gameplay remains identical.
 g=mk();f=g.p[0];for(const power of [6,8,10]){attack(g,f,'light',0,0);assert.equal(f.attack.power,power);assert.equal(f.attack.reach,91);assert.equal(f.attack.start,3)}
 attack(g,f,'heavy',0,0,56);close(f.attack.power,21.84);assert.equal(f.attack.reach,117);assert.equal(f.attack.start,9);
 attack(g,f,'grab',0,0);assert.equal(f.attack.power,11);assert.equal(f.attack.reach,75);assert.equal(f.attack.start,5);
}
console.log('Joseph: hammer, timber, scaffold recovery, durability, Craftsmanship, ultimate timing and melee passed.');
console.log('Fighter registry and editable projectile values passed.');
for(const r of roster){
 for(let m=0;m<4;m++){
  let g=test(r.id),f=g.p[0];
  once(g,{special:true,x:m===1?1:0,y:[0,0,-1,1][m]});assert.equal(f.specialName,r.moves[m]);
  if(m===2)assert(f.vy<0);
  for(let j=0;j<132;j++)once(g)
 }
 let g=test(r.id);g.p[0].meter=100;once(g,{ult:true});assert(g.cin);assert.equal(g.p[0].meter,0);
 for(let j=0;j<215;j++)once(g);assert(!g.cin)
}
console.log('All 64 directional specials and 16 ultimates executed.');
assert.equal(bossDefinitions.length,4);
for(const [i,def] of bossDefinitions.entries()){
 assert.equal(def.id,i);assert.equal(bosses[i],def.name);assert.equal(bossArena[i],def.arenaId);assert.equal(bossKit[i],def.fighterId);
 const g=makeMatch(3,def.arenaId,[0,def.fighterId],[0,6],{...baseRules},i);
 assert.equal(g.p[1].hp,def.health.battle);assert.equal(g.p[1].size,def.size);
 g.t=def.attack.baseInterval;bossAI(g,g.p[1]);
 assert(g.shots.length||g.events.length||g.p[1].dash);
}
{
 const def=bossDefinitions[0],old=def.attack.projectile.damage;
 try {
  def.attack.projectile.damage=24;
  const g=makeMatch(3,def.arenaId,[0,def.fighterId],[0,6],{...baseRules},0);
  g.t=def.attack.baseInterval;bossAI(g,g.p[1]);g.events[0].fn();
  assert.equal(g.shots[0].power,24);
 } finally {def.attack.projectile.damage=old}
}
console.log('Boss registry, dedicated attacks and editable damage passed.');
for(let i=0;i<4;i++){
 let g=makeMatch(3,bossArena[i],[i,bossKit[i]],[0,6],{...baseRules},i);
 for(let t=0;t<650&&!g.finish;t++)once(g,cpu(g,g.p[0]));
 let b=g.p[1];b.dmg=345;b.lives=1;g.stop=0;g.cin=null;g.slow=0;once(g);assert(g.finish&&g.finish.won,'boss '+i);
}
console.log('All four boss encounters and boss HP win condition passed.');
assert.equal(arenas.length,10);
for(const [i,a] of arenas.entries()){
 assert.equal(a.id,i);
 const g=makeMatch(0,i,[0,1],[0,0],{...baseRules,hazards:0});
 assert.equal(g.plats[0].w,a.floor.width);
 assert.equal(g.plats.length,1+a.platforms.length);
 g.t=3000;terrain(g);world(g);
 assert.equal(g.plats.length,1+a.platforms.length);assert.equal(g.warn,null);assert.equal(g.shots.length,0);
}
{
 const mk=(id,rules={})=>{const g=makeMatch(0,id,[0,1],[0,0],{...baseRules,...rules});g.intro=0;return g};
 const advance=(g,t)=>{g.t=t;terrain(g);world(g)};
 assert.equal(new Set(arenas.map(a=>a.floor.width)).size,10);
 for(const a of arenas){
  if(!a.shift)continue;
  const g=mk(a.id),s=a.shift;
  const geometry=()=>g.plats.map(p=>[p.key,p.x,p.y,p.w]);
  advance(g,s.at-s.warning);assert.equal(g.callout,s.cue);const before=geometry();
  advance(g,s.at);assert.equal(g.callout,s.message);
  advance(g,s.at+(s.duration??120)+180);
  if(s.effect==='rain')assert.equal(g.weather.kind,'runoff');
  else assert.notDeepEqual(geometry(),before,a.name);
 }
 let g=mk(1),[f]=g.p;
 Object.assign(f,{ground:1,x:260,y:surfaceY(g.plats[1],260),vx:5,vy:0});physics(g,f);
 assert.equal(f.ground,1);assert.equal(f.y,surfaceY(g.plats[1],f.x));
 Object.assign(f,{ground:0,x:412,y:g.plats[0].y,vx:-5,vy:0});
 for(let i=0;i<6;i++)physics(g,f);
 assert.equal(f.ground,1);assert(f.y<g.plats[0].y);
 g=mk(4);[f]=g.p;
 Object.assign(f,{ground:1,x:425,y:g.plats[1].y,vx:0,vy:0});
 advance(g,arenas[4].shift.at+72);
 assert.equal(f.ground,1);assert.equal(f.y,g.plats[1].y);assert.equal(f.x,400);
 g=mk(8);[f]=g.p;f.ground=g.plats.findIndex(p=>p.key===4);
 advance(g,arenas[8].shift.at);assert.equal(f.ground,-1);assert.equal(f.coyote,6);
 g=mk(3);const y=g.plats[0].y;
 advance(g,30);assert.notEqual(y,g.plats[0].y);
 advance(g,390);assert.equal(g.weather.active,false);
 advance(g,520);assert.equal(g.weather.active,true);
 advance(g,arenas[3].shift.at);assert.equal(g.weather,null);
 g=mk(6);const h=arenas[6].hazards.warning;
 advance(g,h.at);
 assert.equal(g.warn.until,h.at+h.duration);
 const b=g.p[1];b.x=720;b.y=447;
 advance(g,h.at+h.duration);assert(b.dmg>0);
 advance(g,arenas[6].shift.at+1);assert.equal(g.weather.kind,'runoff');

 g=mk(1,{items:1});[f]=g.p;
 advance(g,390);assert.equal(g.loot.length,1);assert(g.nextItem>=870&&g.nextItem<=1110);
 for(const id of [8,9,10]){
  g.loot=[{x:f.x,y:f.y-39,k:id,t:30}];world(g);
  if(id===9){assert(f.rope);continue}
  assert.equal(f.heldItem,id);f.cool=0;
  act(g,f,{light:true,x:1,y:0});assert.equal(f.heldItem,null);
 }
 for(let i=0;i<40;i++)shots(g);
 assert(g.slicks.some(s=>s.width===78));
 Object.assign(f,{x:65,y:677,vx:0,vy:8,ground:-1,stun:0,recover:true});
 physics(g,f);assert(!f.rope&&f.vy<0);

 g=mk(1);[f]=g.p;
 Object.assign(f,{x:-90,y:870,vx:0,vy:0,ground:-1});step(g,[{},{}]);
 assert.equal(f.falls,0);
 f.x=-164;step(g,[{},{}]);assert.equal(f.falls,1);
 g=mk(1);let [a,target]=g.p;
 Object.assign(target,{x:720,dmg:150});
 assert(harm(g,a,target,30,1,.65,.35,'ult'));assert(!g.impact);
 g=mk(1);[a,target]=g.p;
 Object.assign(target,{x:1390,y:380,dmg:150,ground:-1});
 assert(harm(g,a,target,65,1,.72,1,'ult'));assert(g.impact);assert.equal(g.stop,8);
 for(let i=0;i<45;i++)step(g,[{},{}]);
 assert.equal(a.kos,1);assert.equal(target.falls,1);
 g=mk(1,{type:2});[a,target]=g.p;
 target.dmg=target.hp-1;harm(g,a,target,15,1);assert(g.impact);
 for(let i=0;i<12;i++)step(g,[{},{}]);
 assert.equal(a.kos,1);
}
console.log('Arena shifts, different layouts, moving platforms, weather, pickups, expanded blast bounds and KO impact frames passed.');
for(const stage of [0,1])for(const direction of [-1,1]){
 const g=makeMatch(0,stage,[1,0],[0,0],{...baseRules,hazards:0});
 g.intro=0;
 const [f]=g.p,{edge,endX}=stageBounds(g),ledgeX=direction<0?edge:endX;
 const ground=g.plats.findIndex(p=>direction<0?p.x===edge:p.x+p.w===endX);
 const ledgeY=surfaceY(g.plats[ground],ledgeX);
 f.x=ledgeX-direction*16;
 f.ground=ground;
 f.y=surfaceY(g.plats[ground],f.x);
 for(let t=0;t<12&&f.ground>=0;t++)step(g,[{x:direction},{}]);
 assert.equal(f.ground,-1,'running off an edge leaves the fighter airborne');
 assert.equal(f.ledge,0,'leaving the ground does not grab the ledge');
 for(const input of [{x:direction},{},{}]){
  step(g,[input,{}]);
  assert.equal(f.ledge,0,'outward movement does not grab the ledge');
  assert(f.vy>=0,'the fighter does not rise after leaving the edge');
 }
 assert(f.vy>0&&f.y>ledgeY,'the fighter falls below the edge');
 Object.assign(f,{x:ledgeX+direction*18,y:ledgeY+20,vx:-direction*4,vy:1});
 step(g,[{x:-direction},{}]);
 assert(f.ledge>0,'moving back toward the edge can still grab it');
 step(g,[{jump:true},{}]);
 assert(f.vy<0,'jumping from a grabbed ledge still works');
}
for(let i=0;i<10;i++){
 let g=makeMatch(0,i,[i,i+1,(i+9)%16,(i+4)%16],[3,5,7,4],{...baseRules,items:1,time:2,team:i%3});
 for(let j=0;j<18000&&!g.finish;j++)once(g,cpu(g,g.p[0]));
 assert(g.finish);assert(g.p.some(f=>f.total>0));console.log(arenas[i].name,'finished after',Math.floor(g.t/60),'in-game seconds.');
}
`,ctx);
