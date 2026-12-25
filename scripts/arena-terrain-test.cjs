'use strict';
const vm=require('node:vm');
const assert=require('node:assert/strict');
const ctx=vm.createContext({assert,console,sound(){},music(){}});
require('./load-combat.cjs')(ctx);
vm.runInContext('('+function(){
 const make=(id,hazards=true,mode=0)=>makeMatch(mode,id,[1,4,8,14],[0,0,0,0],
  {...baseRules,hazards,items:0,team:1,lives:0,time:0});
 const sample=(g,t)=>{g.t=t;terrain(g);world(g)};
 const index=(g,key)=>g.plats.findIndex(p=>p.key===key);
 const point=(g,f,key,x)=>{
  const ground=index(g,key),p=g.plats[ground];
  Object.assign(f,{ground,x,y:surfaceY(p,x),vx:0,vy:0,stun:0,ledge:0,coyote:0,
   wall:0,drop:0,prev:{},recover:false});
  return p;
 };
 const snapshot=g=>JSON.stringify(g.plats);
 const close=(x,y)=>assert(Math.abs(x-y)<.0001,x+' differs from '+y);
 const checkpoints=[
  [],
  [[0,'floor'],['floor',1],['shift-0','shift-1']],
  [[0,1],[1,5],[5,2]],
  [[1,2],['floor','shift-0'],['shift-0',0]],
  [[0,'shift-0'],['shift-0',1]],
  [['floor',0],[0,1],[1,'shift-0'],['shift-0',2]],
  [[0,'shift-0'],['shift-0','floor'],['floor','shift-1'],['shift-1',2]],
  [[2,3],[0,'shift-2'],['shift-2',1],['floor','shift-0'],['shift-0','shift-1']],
  [['floor','shift-0'],['shift-0','shift-1'],['shift-1',0]],
  [['floor','shift-1'],['shift-1','shift-2']]
 ];
 let testedJoins=0;
 for(const a of arenas.slice(1)){
  const {at,warning,duration,add=[]}=a.shift;
  const end=at+duration;
  const tags=[0,at-warning-1,at-warning,at-1,at,at+1,
   ...add.flatMap(p=>[at+(p.delay??0)-1,at+(p.delay??0)]),end-1,end,end+180];
  const ticks=[...new Set(tags)].sort((a,b)=>a-b);
  const disabled=make(a.id,false,4),initial=snapshot(disabled);
  const host=make(a.id),replay=make(a.id);
  const f=host.p[0];
  let settledJoins=0;
  for(const tick of ticks){
   sample(disabled,tick);
   assert.equal(snapshot(disabled),initial,a.name+' hazards off');
   assert.equal(disabled.callT,0);
   assert.equal(disabled.weather,null);
   assert.equal(disabled.warn,null);
   sample(host,tick);sample(replay,tick);
   assert.equal(snapshot(host),snapshot(replay),a.name+' repeatable geometry');
   if(tick===at-warning)assert.equal(host.callout,a.shift.cue);
   if(tick===at)assert.equal(host.callout,a.shift.message);
   for(const [i,p] of add.entries())assert.equal(index(host,'shift-'+i)>=0,tick>=at+(p.delay??0));
   assert.equal(new Set(host.plats.map(p=>p.key)).size,host.plats.length);
   assert(host.plats.every(p=>[p.x,p.y,p.w,p.rise??0].every(Number.isFinite)));

   for(const [left,right] of checkpoints[a.id]){
    const A=host.plats[index(host,left)],B=host.plats[index(host,right)];
    if(!A||!B||Math.abs(A.x+A.w-B.x)>a.collision.seam+4||
       Math.abs(surfaceY(A,B.x)-B.y)>a.collision.stepUp)continue;
    if(tick===end)settledJoins++;
    for(const [from,to,dir] of [[A,B,1],[B,A,-1]])for(const speed of [3,9,37]){
     const edge=dir===1?from.x+from.w:from.x;
     point(host,f,from.key,edge-dir*14);
     for(let n=0;n<Math.ceil(39/speed);n++){
      f.vx=dir*speed;
      physics(host,f);
      assert(f.ground>=0,a.name+' seam '+from.key+'→'+to.key+' at '+tick);
      close(f.y,surfaceY(host.plats[f.ground],f.x));
     }
     assert.equal(host.plats[f.ground].key,to.key);
     testedJoins++;
    }
   }

   // Land fast at a point selected for this phase's actual, possibly overlapping, geometry.
   const top=host.plats.reduce((a,b)=>surfaceY(a,a.x+a.w/2)<=surfaceY(b,b.x+b.w/2)?a:b);
   for(const dir of [-1,1]){
    const x=top.x+top.w*.5;
    point(host,f,top.key,x);
    Object.assign(f,{ground:-1,x:x-dir*18,y:surfaceY(top,x)-14,vx:dir*18,vy:22,stun:1});
    physics(host,f);
    assert.equal(host.plats[f.ground]?.key,top.key,a.name+' swept knockback landing');
    close(f.y,surfaceY(top,f.x));
   }
   const oneWay=host.plats.find((p,i)=>!solid(p,i));
   const x=oneWay.x+oneWay.w/2;
   point(host,f,oneWay.key,x);
   act(host,f,{y:1});physics(host,f);
   assert(f.drop>0&&host.plats[f.ground]?.key!==oneWay.key,a.name+' drop-through');
   point(host,f,oneWay.key,x);
   act(host,f,{jump:true});physics(host,f);
   assert(f.ground<0&&f.vy<0,a.name+' jump from one-way at '+tick+' ('+f.ground+', '+f.vy+')');
  }
  assert.equal(settledJoins,checkpoints[a.id].length,a.name+' final route joins');
  assert.notEqual(snapshot(host),initial,a.name+' substantial layout change');

  // Ride each starting or newly exposed surface across consecutive shift ticks.
  for(const start of [at-1,...add.map(p=>at+(p.delay??0))]){
   const g=make(a.id);
   sample(g,start);
   g.p.forEach((f,i)=>{
    const p=g.plats[g.plats.length-1-i%g.plats.length];
    point(g,f,p.key,p.x+p.w*.5);
   });
   for(let tick=start+1;tick<=Math.min(end+28,start+80);tick++){
    const riders=g.p.map(f=>g.plats[f.ground]);
    sample(g,tick);
    g.p.forEach((f,i)=>{
     const former=riders[i];
     if(!former)return;
     const current=g.plats[f.ground];
     if(!current){
      assert.equal(f.coyote,6);
      assert.equal(f.ledge,0);
      return;
     }
     assert.equal(current.key,former.key);
     close(f.x,current.x+current.w*.5);
     close(f.y,surfaceY(current,f.x));
    });
    const positions=g.p.map(f=>[f.x,f.y]);
    terrain(g);
    assert.deepEqual(g.p.map(f=>[f.x,f.y]),positions,a.name+' duplicate carry');
   }
  }
  const g=make(a.id);
  const [fighter]=g.p;
  sample(g,end+1);
  for(const dir of [-1,1]){
   const {edge,endX}=stageBounds(g);
   const lip=dir===1?endX:edge;
   const ledge=g.plats.find((p,i)=>solid(p,i)&&(dir===1?p.x+p.w:p.x)===lip);
   point(g,fighter,ledge.key,lip-dir*5);
   fighter.vx=dir*37;
   physics(g,fighter);
   assert.equal(fighter.ground,-1,a.name+' intentional gap');
   assert.equal(fighter.ledge,0,a.name+' outward ledge');
   Object.assign(fighter,{x:lip+dir*18,y:surfaceY(ledge,lip)+26,vx:-dir*4,vy:2});
   physics(g,fighter);
   assert.equal(fighter.ledgeKey,ledge.key,a.name+' ledge recovery');
   act(g,fighter,{jump:true});physics(g,fighter);
   assert(fighter.vy<0,a.name+' ledge jump');
  }
  console.log(a.name+' phase boundaries, seams, movement, riders, hazards off and recovery passed.');
 }
 assert(testedJoins>200);
 const eden=make(8);
 eden.intro=0;
 const [f]=eden.p,{at}=arenas[8].shift;
 sample(eden,at-1);
 point(eden,f,4,984);
 for(let i=0;i<45;i++)step(eden,[{},{},{},{}]);
 assert.equal(eden.plats[f.ground]?.key,0,'Eden canopy rider can fall to the east bank');
 assert.equal(f.falls,0);
 console.log(testedJoins+' two-way seam passes at 3, 9 and 37 units/tick.');
}.toString()+')()',ctx);
