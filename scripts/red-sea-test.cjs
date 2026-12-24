'use strict';
const vm=require('node:vm');
const assert=require('node:assert/strict');
const ctx=vm.createContext({assert,console,sound(){},music(){}});
require('./load-combat.cjs')(ctx);
vm.runInContext(`
{
 const make=(t=120,hazards=1,ids=[1,8,6,14],gravity=1)=>{
   const g=makeMatch(0,0,ids,ids.map(()=>0),{...baseRules,hazards,gravity});
   g.intro=0;g.t=t;terrain(g);
   return g;
 };
 const ground=(g,f)=>g.plats[f.ground]?.key;
 function put(g,i,key,x){
   const f=g.p[i],ground=g.plats.findIndex(p=>p.key===key);
   Object.assign(f,{ground,x,y:surfaceY(g.plats[ground],x),vx:0,vy:0,ledge:0,wall:0,drop:0,prev:{}});
   return f;
 }
 function traverse(g,i,key,x,distance,speed){
   const f=put(g,i,key,x),direction=Math.sign(distance);
   while((x+distance-f.x)*direction>0){
     f.vx=direction*Math.min(speed,Math.abs(x+distance-f.x));
     physics(g,f);
     assert(f.ground>=0,JSON.stringify({key,t:g.t,x:f.x,y:f.y,speed}));
     assert(Math.abs(f.y-surfaceY(g.plats[f.ground],f.x))<.01);
   }
   return ground(g,f);
 }
 for(const h of [0,1])for(const gravity of [.75,1,1.23])for(const speed of [1,3,7,16,24,32,48,64,96,128]){
   const g=make(120,h,undefined,gravity);
   for(const [i,key,x,distance,end] of [[0,0,600,300,'floor'],[1,'floor',900,-300,0],
     [2,1,780,80,'floor'],[3,1,700,-80,0]]){
     assert.equal(traverse(g,i,key,x,distance,speed),end);
   }
 }
 // Run with actual fighter input, moving through both joins in both directions.
 for(const r of roster)for(const direction of [-1,1]){
   const g=make(140,1,[r.id,8]),f=put(g,0,direction>0?0:'floor',direction>0?590:885);
   for(let t=0;t<65;t++){
     step(g,[{x:direction},{}]);
     assert(f.ground>=0,r.name);
     if((f.x-(direction>0?885:590))*direction>=0)break;
   }
   assert.equal(ground(g,f),direction>0?'floor':0);
 }
 for(const [from,x,direction,to] of [[0,610,1,1],[1,694,-1,0],[1,783,1,'floor'],['floor',868,-1,1]]){
   const g=make(120,1,[14,8]),f=put(g,0,from,x);
   for(let t=0;t<17;t++){
     step(g,[{x:direction,special:t===0},{}]);
     assert(f.ground>=0);
   }
   assert.equal(ground(g,f),to);
 }
 for(const tick of [1560,1590,1619]){
   const g=make(tick);
   assert.equal(traverse(g,0,'pinnacle',375,492,128),'floor');
   assert.equal(traverse(g,0,'floor',867,-492,128),'pinnacle');
 }
 for(const gap of [0,8])for(const rise of [10,11]){
   const g=make(),f=put(g,0,0,649);
   Object.assign(g.plats[2],{x:652+gap,y:638-rise,rise:0});
   f.vx=24;
   physics(g,f);
   assert.equal(ground(g,f),!gap&&rise===10?1:undefined,'step height and genuine gap');
 }
 for(const stepDown of [12,13]){
   const g=make(),f=put(g,0,0,649);
   Object.assign(g.plats[2],{y:638+stepDown,rise:0});
   f.vx=24;
   physics(g,f);
   assert.equal(ground(g,f),stepDown===12?1:undefined,'downward step tolerance');
 }
 {
   const g=make(1559);
   put(g,0,0,177);put(g,1,0,407);put(g,2,1,692);put(g,3,2,530);
   g.loot.push({key:0,x:289,offset:112,y:599,k:0,t:500});
   const end=['pinnacle','channel','remnant',2];
   for(let t=1560;t<=1920;t++){
     g.t=t;terrain(g);world(g);
     for(const [i,f] of g.p.entries()){
       physics(g,f);
       assert.equal(ground(g,f),i===2&&t<1620?1:end[i]);
       assert(Math.abs(f.y-surfaceY(g.plats[f.ground],f.x))<.01);
     }
     assert.equal(g.loot[0].key,'pinnacle');
     assert.equal(g.loot[0].y,g.plats[1].y-39);
   }
 }
 {
   const g=make(1559),f=put(g,0,0,177);
   Object.assign(f,{ground:-1,x:158,y:697,ledge:39,ledgeKey:0,ledgeDir:1});
   g.t=1560;terrain(g);
   assert.equal(f.ledgeKey,'pinnacle');
   assert.equal(f.x,158);
   g.t=1619;terrain(g);
   assert.equal(f.y,g.plats[1].y+59);
 }
 {
   const g=make(1920),f=put(g,0,'pinnacle',400);
   f.vx=64;physics(g,f);
   assert.equal(f.ground,-1,'genuine gap');
   put(g,0,'floor',838);f.vx=-46;physics(g,f);
   assert.notEqual(ground(g,f),'remnant','no snap to overlapping high formation');
   put(g,0,2,540);step(g,[{y:1},{},{},{}]);assert.equal(f.ground,-1,'intentional drop');
   put(g,0,'channel',560);step(g,[{jump:true},{},{},{}]);assert(f.vy<0&&f.ground<0);
   Object.assign(f,{ground:-1,x:1260,y:535,vx:42,vy:20,stun:0});
   physics(g,f);
   assert.equal(f.y,538,'descending segment intersects bank before crossing outer edge');
   Object.assign(f,{ground:-1,x:1040,y:550,vx:0,vy:6});
   physics(g,f);
   assert.equal(f.ground,-1,'no landing from below');
 }
 for(const swap of [false,true]){
   const g=make(1920),f=g.p[0];
   if(swap)[g.plats[3],g.plats[4]]=[g.plats[4],g.plats[3]];
   Object.assign(f,{ground:-1,x:860,y:376,vx:6,vy:21});
   physics(g,f);
   assert.equal(ground(g,f),'remnant','land on first crossed surface');
 }
 {
   const g=make(1760),f=g.p[0];
   const p=g.plats[1];
   Object.assign(f,{ground:-1,x:300,y:p.y-1,vy:0,vx:0});
   g.t++;terrain(g);physics(g,f);
   assert.equal(ground(g,f),'pinnacle','rising rock intersects airborne feet');
   const jumpY=f.y;
   step(g,[{jump:true},{},{},{}]);
   assert(f.ground<0&&f.y<jumpY,'jump from a moving surface');
 }
 {
   const g=make(2000,0);
   assert.deepEqual(g.plats.map(p=>p.key),['floor',0,1,2]);
   assert.equal(g.plats[2].rise,-100);
 }
 {
   const g=make(1559),f=g.p[0];
   // Fighter platforms are ordered after arena terrain and persist by object identity.
   const scaffold={x:270,y:460,w:120,tile:3,ttl:90,visual:'joseph-scaffold'};
   g.extra.push(scaffold);
   terrain(g);
   Object.assign(f,{ground:g.plats.indexOf(scaffold),x:315,y:460,vx:0,vy:0});
   g.t++;terrain(g);physics(g,f);
   assert.equal(g.plats[f.ground],scaffold);
   assert.equal(f.y,460);
 }
 console.log('Red Sea seams, running and Wing Dash, swept landings, four riders, ledges, items, and hazards off passed.');
}
`,ctx);
