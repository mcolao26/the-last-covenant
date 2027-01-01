// Run from the repository root. Drive the real fixed-step simulation.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
for(const id of [1,0]){
const name=id?'Moses':'Jesus';
const ctx=vm.createContext({id,name,assert,console,sound(){},music(){}});
require('./load-combat.cjs')(ctx);
vm.runInContext(fs.readFileSync('game/fighters/moses-lab.js','utf8'),ctx);
if(!id)vm.runInContext(fs.readFileSync('game/fighters/jesus-lab.js','utf8'),ctx);
vm.runInContext('const labUnderTest=id?mosesLab:jesusLab',ctx);
vm.runInContext(`{
 function match(distance=400,lab=true){
  const g=makeMatch(0,1,[id,id],[0,5],{...baseRules,items:0,hazards:0});
  g.intro=0;g.p[0].x=500;g.p[1].x=500+distance;
  if(lab)g.lab=labUnderTest;
  return g
 }
 function play(g,n,c={}){while(n--)step(g,[c,{}])}
 const light={light:true};
 function trace(){
  const g=match(),f=g.p[0],rows=[];
  for(let i=0;i<90;i++){
   play(g,1,[0,3,18,70].includes(i)?light:{});
   if(f.attack?.age===1)rows.push([i,f.step,f.attack.start,f.attack.power,f.cool,f.attack.reach]);
  }
  return rows
 }
 assert.deepEqual(trace(),[[0,0,3,6,15,id?106:97],[15,1,4,8,15,id?106:97],[30,2,5,10,23,id?106:97],[70,0,3,6,15,id?106:97]]);
 assert.deepEqual(trace(),trace());
 let g=match(),f=g.p[0];
 play(g,60,light);assert(!f.attack&&!f.cool&&!f.chainT);
 for(const dir of [{y:-1},{y:1},{x:1}]){
  g=match();f=g.p[0];play(g,1,light);play(g,1);play(g,1,light);play(g,1);
  play(g,1,{...dir,...light});play(g,10);assert.equal(f.cool,1);
  play(g,1);assert.equal(f.attack.y,dir.y||0);assert.equal(f.chainT,0);assert.equal(f.step,0);
  play(g,15,light);assert.equal(f.step,0);
 }
 for(const gap of [90,150]){
  g=match(gap);f=g.p[0];const b=g.p[1];
  play(g,1,light);play(g,1);assert.equal(b.dmg,0);
  play(g,1);assert.equal(b.dmg,gap===90?6*(id?1.034:1.066):0);
  if(gap===90){
   assert(!b.hitPose.air);assert.equal(g.stop,3);
   play(g,3);play(g,1,light);play(g,12);assert.equal(f.step,1);
  }
 }
 g=match();f=g.p[0];play(g,1,{jump:true});play(g,1,{...light,y:1});
 assert(f.attack.air&&!f.chainT);harm(g,null,f,20,-1,-.5);assert(f.hitPose.air&&!f.nextLight&&!f.attack);
 for(const ticks of [1,30,56]){
  g=match();f=g.p[0];play(g,ticks,{heavy:true});assert.equal(f.hold,ticks);play(g,1);
  assert.deepEqual([f.attack.start,f.attack.reach,f.attack.power,f.cool],[9,id?137:125,14+ticks*.14,34]);
  play(g,17);assert(f.attack);play(g,1);assert(!f.attack);play(g,16);assert.equal(f.cool,0);
 }
 const path=lab=>{
  const g=match(450,lab),rows=[];
  play(g,1,{special:true});
  for(let i=0;i<40;i++){play(g,1);for(const o of g.shots)rows.push([g.t,o.x,o.y,o.power,o.size,o.vx,o.vy])}
  return rows
 };
 assert.deepEqual(path(true),path(false));assert.deepEqual(path(true)[0],id?[7,552,539,15,48,12,0]:[5,550,539,13,46,10,0]);
 if(!id){
  g=match();f=g.p[0];
  Object.assign(f,{x:stageBounds(g).edge-72,y:594,ground:-1,vy:2,jumps:2});
  for(let n=0;n<32&&!f.walk;n++)play(g,1);
  assert(f.walk&&f.waterAt===g.t&&f.vy===-11);
  g=match();f=g.p[0];
  shoot(g,g.p[1],'wave',f.x+287,f.y-58,-10,0,13,46,26,{visual:'jesus-palm'});
  play(g,9);assert.equal(g.shots.length,1);
  play(g,1,{special:true,y:1});
  assert(!g.shots.length&&g.fx.some(o=>o.kind==='jesus-extinguish'));
 }
 let seed=178;
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 g=match();for(let i=0;i<18000&&!g.finish;i++)step(g,[]);
 assert(g.p.every(p=>p.total>0));assert(g.finish);
 console.log(name+' review passed. Seeded CPU match ended at tick',g.t,'damage',g.p.map(p=>p.total.toFixed(1)));
}`,ctx);
// Check the painted grip or the complete palm/raised-hand source on
// every active tick. This complements visual review of the actual pixels.
const draws=[];
const noop=()=>{};
Object.assign(ctx,{
 prefs:{motion:true},ct:new Proxy({},{get:()=>noop}),Path2D:class{},
 img:(key,x,y,w,h)=>draws.push([x,y,w,h]),costume:()=>1,prop:noop,glow:noop,circle:noop,star:noop,
 hasArm:high=>!id?draws.at(-1)?.[0]===(high?512:256):draws.some(([x,y,w,h])=>x<=256+102&&x+w>=256+250&&y<=112&&y+h>=162),
 clearDraws:()=>{draws.length=0}
});
vm.runInContext(fs.readFileSync('game/fighters/moses-rig.js','utf8'),ctx);
vm.runInContext(`{
 let contacts=0;
 for(const air of [false,true])for(const dir of [-1,1]){
  for(const type of ['light','heavy','grab'])for(const [x,y] of [[0,0],[dir,0],[0,-1],[0,1]]){
   const g=makeMatch(4,1,[id,id],[0,5],{...baseRules,items:0,hazards:0});
   g.lab=labUnderTest;g.intro=0;
   const f=g.p[0];f.face=dir;f.x=520;
   if(air)step(g,[{jump:true},{}]);
   const combo=type==='light'&&!air&&!x&&!y;
   let count=0;
   for(let i=0;i<(combo?54:38);i++){
    const pressed=combo?[0,15,30].includes(i):i===0;
    step(g,[pressed?{[type]:true,x,y}:{},{}]);
    clearDraws();
    assert(labUnderTest.usesRig(f));labUnderTest.draw(g,f);
    if(f.attack&&f.attack.age>=f.attack.start){
     assert(hasArm(f.attack.y<0),[type,dir,x,y,air,i].join('/'));
     count++;
    }
   }
   assert.equal(count,combo?21:type==='heavy'?10:7);
   contacts+=count;
  }
 }
 console.log(name+' painted arm checked on',contacts,'active attack frames.');
}`,ctx);


// A visual pass must leave every special's trajectories, scheduled events,
// damage, duration, resources and recovery identical to the reference.
vm.runInContext(`{
 function record(input,lab,ticks){
  let seed=443;
  Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const g=makeMatch(0,1,[id,id],[0,5],{...baseRules,items:0,hazards:0});
  if(lab)g.lab=labUnderTest;
  const [a,b]=g.p;
  a.x=520;b.x=632;a.meter=100;a.ready=true;g.intro=0;
  const trace=[];
  for(let n=0;n<ticks;n++){
   step(g,[n?{}:input,{}]);
   if(lab){
    clearDraws();labUnderTest.draw(g,a);
    if(!n&&!input.ult)assert(labUnderTest.channeling(a)||a.cast);
   }
   trace.push([g.t,g.stop,g.cin?.t,a.x,a.y,a.cool,a.meter,a.ultTime,b.dmg,b.stun,g.extra.length,
    g.shots.map(o=>[o.visual,o.x,o.y,o.vx,o.vy,o.size,o.power,o.life])]);
  }
  return trace
 }
 for(const [action,ticks] of [[{special:true},52],[{special:true,x:1},100],
  [{special:true,y:-1},95],[{special:true,y:1},260],[{ult:true},205]]){
  assert.deepEqual(record(action,true,ticks),record(action,false,ticks));
 }
 console.log(name+' specials and ultimate matched reference combat traces.');
}`,ctx);
}
