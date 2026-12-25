'use strict';
const vm=require('node:vm'),assert=require('node:assert/strict');
const ctx=vm.createContext({assert,console,sound(){},music(){}});
require('./load-combat.cjs')(ctx);
vm.runInContext(`
{
 const match=(rules={},seed=1,stage=1)=>{
  const g=makeMatch(0,stage,[1,6],[0,0],{...baseRules,hazards:0,time:0,...rules},-1,1,seed);
  g.intro=0;return g
 };
 const close=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' vs '+b);
 const tick=(g,c={})=>step(g,[c,{}]);
 const give=(f,k)=>{f.heldItem=k;f.uses=itemDefs[k].uses??1};
 const use=(g,k)=>{const f=g.p[0];give(f,k);act(g,f,{item:true});act(g,f,{})};
 let g=match(),[f,b]=g.p;
 assert.equal(baseRules.items,1);
 g.loot=[looseItem(1,f.x,f.y-45)];
 tick(g);assert.equal(f.heldItem,null);
 for(let i=0;i<20;i++)tick(g,{item:true});
 assert.equal(f.heldItem,1);assert.equal(f.uses,5);assert.equal(g.shots.length,0);
 g.loot.push(looseItem(0,f.x,f.y-48));
 for(let i=0;i<3;i++){tick(g);tick(g,{item:true})}
 assert.equal(g.shots.length,3);assert.equal(f.uses,2);assert.equal(g.loot[0].k,0);
 for(const o of g.shots){assert.equal(o.power,9);assert.equal(o.vx,16);assert.equal(o.age+o.life,72)}
 tick(g,{dropItem:true});assert.equal(f.heldItem,null);
 const dropped=g.loot[1];assert.equal(dropped.uses,2);g.loot=[dropped];
 tick(g,{item:true});assert.equal(f.uses,2);
 for(let i=0;i<2;i++){tick(g);tick(g,{item:true})}
 assert.equal(g.shots.length,5);assert.equal(f.heldItem,null);
 g=match({items:0});g.t=1799;tick(g);assert.equal(g.loot.length,0);assert.equal(g.itemSeed,1);
 g.loot=[looseItem(0,g.p[0].x,g.p[0].y-40)];tick(g,{item:true});assert.equal(g.p[0].heldItem,null);

 const counts=itemDefs.map(()=>0);g=match();
 for(let i=0;i<100000;i++)counts[rollItem(g)]++;
 for(const [tier,weight] of Object.entries(itemRules.weights)){
  const pool=counts.filter((_,i)=>itemDefs[i].tier===tier);
  assert(Math.abs(pool.reduce((s,n)=>s+n,0)/1000-weight)<.6);
  for(const n of pool)assert(Math.abs(n-weight*1000/pool.length)<weight*100/pool.length)
 }
 let spawned=0;
 for(let i=1;i<=5000;i++){
  g.t=i*1800;g.loot=[];world(g);spawned+=g.loot.length;
  const seed=g.itemSeed;world(g);assert.equal(seed,g.itemSeed)
 }
 assert(spawned>2400&&spawned<2600);
 for(const stage of [0,1,3,6]){
  const a=match({hazards:1},1,stage),b=match({hazards:1},1,stage);
  for(let t=1799;t<1960;t++){
   for(const sim of [a,b]){sim.t=t;terrain(sim);world(sim)}
   assert.deepEqual(a.loot,b.loot);
   if(t===1799)assert.equal(a.loot.length,0);
   if(t===1800){assert.equal(a.loot.length,1);assert(a.loot[0].y<0)}
  }
 }
 // Ineligible legendaries never take a roll in modes with no stocks or meter.
 const unlimited=match({lives:0,rate:0});
 for(let i=0;i<500;i++)assert(rollItem(unlimited)<11);
 g=match({},1000);g.t=1800;world(g);assert.equal(g.loot.length,0);
 g=match();g.plats=[{x:300,w:300,y:600,key:'test'}];
 const o=looseItem(0,450,-40);g.loot=[o];
 let bounces=0;
 for(let t=1;t<200;t++){
  const v=o.vy;g.t=t;world(g);
  if(v>0&&o.vy<0){assert(-o.vy<v);bounces++}
 }
 assert(bounces>=3);assert.equal(o.key,'test');assert.equal(o.y,561);
 g.plats[0].x+=10;g.plats[0].y-=12;world(g);assert.equal(o.x,460);assert.equal(o.y,549);
 o.offset=299;o.vx=4;world(g);assert.equal(o.key,null);
 for(let i=0;i<70;i++)world(g);
 assert.equal(g.loot.length,0);
 // The floor now ends at 610 and the item crosses its edge during impact.
 const edgeLanding=looseItem(0,609,548.9,4,0);
 moveItem(g,edgeLanding);
 assert.equal(edgeLanding.key,'test');assert.equal(edgeLanding.x,610);
 moveItem(g,edgeLanding);assert.equal(edgeLanding.key,null);
 const temp={x:200,w:200,y:400};
 const riding=looseItem(0,300,361);
 g.plats.push(temp);bindItemSupport(riding,temp);riding.offset=100;
 temp.x+=20;moveItem(g,riding);assert.equal(riding.x,320);
 assert(!JSON.stringify(riding).includes('support'));g.plats.pop();moveItem(g,riding);assert(riding.vy>0);
 const star=looseItem(12,450,300);g.loot=[star];
 for(let i=0;i<330;i++){g.t++;world(g)}
 assert(star.y<550&&star.x!==450&&star.key==null);

 // Proximity alone cannot collect the floating Star.
 g=match();[f,b]=g.p;g.loot=[looseItem(12,f.x,f.y-48)];
 tick(g);assert.equal(f.heldItem,null);
 tick(g,{item:true});assert.equal(f.heldItem,12);assert(f.meter<100);
 tick(g);tick(g,{item:true});assert.equal(f.meter,100);assert.equal(f.heldItem,null);
 g=match();[f,b]=g.p;f.dmg=51;use(g,0);assert.equal(f.dmg,21);
 use(g,3);assert.equal(f.heldItem,null);
 harm(g,null,f,20,1);close(f.dmg,31);
 g.t=600;f.ifr=0;harm(g,null,f,20,1);close(f.dmg,51);
 g=match();[f,b]=g.p;use(g,4);assert.equal(f.slowUntil,0);assert.equal(b.slowUntil,300);assert(g.shake>=20);
 act(g,b,{jump:true,x:1});assert(Math.abs(b.vy)<14);assert(b.vx<2);
 g=match();[f,b]=g.p;use(g,5);
 const hit=()=>{
  b.ifr=0;const before=b.dmg;
  harm(g,f,b,10/(.81+f.r.stats[0]*.032),1);
  return b.dmg-before
 };
 for(const damage of [10,11,12.1,13.31])close(hit(),damage);
 for(let i=0;i<20;i++)hit();
 close(hit(),30);g.t+=50;close(hit(),10);
 harm(g,null,f,2,1);close(hit(),10);
 f.fireUntil=g.t+2;g.stop=0;g.impact=null;tick(g);close(hit(),10);
 const other=fighter(6,2,0,2,g);place(g,other,800,true);
 harm(g,f,other,10,1);close(hit(),10);
 g.t=600;close(hit(),10);close(hit(),10);
 g=match();[f,b]=g.p;
 for(let i=0;i<100;i++){use(g,6);assert.notEqual(f.heldItem,6);assert.equal(f.uses,itemDefs[f.heldItem].uses??1)}
 give(f,2);
 for(let i=0;i<5;i++){
  act(g,f,{item:true});assert.equal(f.attack.power,22);assert.equal(f.uses,4-i);
  for(let t=0;t<32;t++)tick(g)
 }
 assert.equal(f.heldItem,null);assert.equal(b.dmg,0);
 g=match();[f,b]=g.p;b.x=f.x+120;use(g,2);
 for(let i=0;i<8;i++)tick(g);
 close(b.dmg,22*(.81+f.r.stats[0]*.032));assert.equal(f.uses,4);
 g=match();[f,b]=g.p;b.x=f.x+70;use(g,7);
 for(let i=0;i<4;i++)tick(g);
 assert.equal(f.uses,7);assert.equal(b.fireUntil,g.t+120);
 // Pin the target for a second sword hit and check one burn tick per frame.
 for(let i=0;i<20;i++)tick(g);
 b.ifr=0;harm(g,f,b,16,1,.61,1,'sword');
 const prior=b.dmg,until=g.t+120;assert.equal(b.fireUntil,until);
 Object.assign(b,{x:720,y:594,ground:0,stun:0,vx:0,vy:0});
 while(g.t<=until)tick(g);
 close(b.dmg-prior,8);
 give(f,7);f.uses=1;act(g,f,{item:true});assert.equal(f.heldItem,null);
 for(const k of [8,10]){
  g=match();[f,b]=g.p;b.x=f.x+92;use(g,k);assert.equal(f.heldItem,null);
  for(let i=0;i<8;i++)shots(g);
  assert(k===8?b.dmg<6&&Math.abs(b.vx)>14:b.dmg>35&&Math.abs(b.vx)<9)
 }
 g=match();[f,b]=g.p;give(f,11);
 for(let i=0;i<5;i++)tick(g,{item:true});
 assert.equal(f.heldItem,null);
 assert.equal(f.lives,4);knockout(g,f);assert.equal(f.lives,3);
 place(g,f,720,true);f.spawn=0;f.meter=100;use(g,12);assert.equal(f.heldItem,12);
 f.meter=25;act(g,f,{item:true});assert.equal(f.meter,100);assert(f.ready);assert.equal(f.heldItem,null);
 g=match();[f,b]=g.p;
 Object.assign(f,{x:720,y:80,ground:-1});use(g,9);assert.equal(f.heldItem,9);
 Object.assign(f,{x:65,y:677,vy:8,recover:true});act(g,f,{item:true});assert(f.rope);
 for(let i=0;i<18;i++)tick(g);
 assert(!f.rope&&f.y<540&&f.x>=148);
 g=match();[f]=g.p;
 g.plats=[{key:'floor',x:100,w:400,y:600},{key:'ledge',x:300,w:90,y:350}];
 Object.assign(f,{ground:-1,x:340,y:640});
 assert.equal(ropePoint(g,f,g.plats[1]),null);
 give(f,9);act(g,f,{item:true});assert(f.rope);
 g.plats.shift();physics(g,f);assert(!f.rope&&f.vy>=0);
 act(g,f,{});use(g,3);use(g,5);give(f,1);knockout(g,f);
 assert(!f.seedUntil&&!f.faithUntil&&!f.heldItem);
 place(g,f,340);assert.equal(f.uses,0);
 give(f,7);f.fireUntil=40;end(g,0);assert.equal(f.heldItem,null);assert.equal(f.fireUntil,0);
 console.log('Item controls, weighted rolls, deterministic physics, durability, effects, recovery, stocks and meter passed.');
}
`,ctx);
