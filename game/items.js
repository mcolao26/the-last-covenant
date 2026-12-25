'use strict';
// Only the host advances the item stream. Rendering, CPUs and stage hazards
// cannot change the sequence of rolls for a given seed and set of item uses.
function itemRandom(g){
 g.itemSeed=(Math.imul(g.itemSeed,1664525)+1013904223)>>>0;
 return g.itemSeed/4294967296
}
function rollItem(g,exclude=-1){
 const tiers=[];
 let total=0;
 for(const [tier,weight] of Object.entries(itemRules.weights)){
  const pool=[];
  itemDefs.forEach((def,k)=>{
   if(k===exclude||def.tier!==tier)return;
   if(k===11&&(g.train||!g.rules.lives||g.rules.type===1&&!g.sudden))return;
   if(k===12&&!g.rules.rate)return;
   pool.push(k)
  });
  if(pool.length&&weight>0){total+=weight;tiers.push({pool,limit:total})}
 }
 const roll=itemRandom(g)*total;
 const {pool}=tiers.find(t=>roll<t.limit);
 return pool[Math.floor(itemRandom(g)*pool.length)]
}
function looseItem(k,x,y,vx=0,vy=0,uses=itemDefs[k].uses??1){
 return {k,x,y,vx,vy,uses,t:itemRules.lifetime,angle:0}
}
function spawnItem(g){
 const spots=arenas[g.stage].itemSpots??[390,720,1050];
 const valid=spots.filter(x=>g.plats.some(p=>x>=p.x+20&&x<=p.x+p.w-20));
 const x=valid.length?valid[Math.floor(itemRandom(g)*valid.length)]:g.plats[0].x+g.plats[0].w/2;
 const top=Math.min(...g.plats.map(p=>Math.min(p.y,p.y+(p.rise??0))));
 const k=rollItem(g);
 g.loot.push(looseItem(k,x,k===12?Math.min(155,top-55):Math.min(-40,top-80),itemRandom(g)*4-2))
}
function floatStar(g,o){
 const {edge,endX,floorY}=stageBounds(g),def=itemDefs[12];
 const t=(g.t+o.t*.37)*.018;
 let dx=Math.sin(t)*.17,dy=Math.cos(1.6*t)*.14;
 for(const f of g.p){
  if(!alive(f))continue;
  const x=o.x-f.x,y=o.y-f.y+f.size*.5,r=Math.hypot(x,y);
  if(r<def.evade){dx+=x*.003;dy+=y*.003}
 }
 // Turn back towards reachable space before the outer ledges.
 const steer=(n,min,max)=>clamp(n,min,max)-n;
 dx+=steer(o.x,edge+60,endX-60)*.024;
 dy+=steer(o.y,Math.min(245,floorY-170),floorY-80)*.026;
 o.vx=clamp(o.vx*.97+dx,-def.speed,def.speed);
 o.vy=clamp(o.vy*.97+dy,-def.speed,def.speed);
 o.x+=o.vx;o.y+=o.vy
}
// Summoned platforms have no stage key. Their local object identity must
// stay out of the JSON sent to guests.
function bindItemSupport(o,p){
 o.key=p.key;
 if(p.key==null)Object.defineProperty(o,'support',{value:p,writable:true,configurable:true,enumerable:false})
}
function itemSupport(g,o){
 return o.key!=null?g.plats.find(p=>p.key===o.key):o.support&&g.plats.includes(o.support)?o.support:null
}
function moveItem(g,o){
 if(o.k===12){floatStar(g,o);return}
 const r=itemRules,h=39;
 const p=itemSupport(g,o);
 let departed;
 if(p){
  o.x=clamp(p.x+o.offset,p.x,p.x+p.w);o.y=surfaceY(p,o.x)-h;
  o.offset=o.x-p.x;
  if(!o.vx&&!p.rise)return;
  o.vx=(o.vx+(p.rise??0)/p.w*r.gravity)*r.friction;
  if(Math.abs(o.vx)<.08)o.vx=0;
  const next=o.x+o.vx;
  if(next>=p.x&&next<=p.x+p.w){
   o.x=next;o.offset=next-p.x;o.y=surfaceY(p,next)-h;
   o.angle=o.vx?o.angle+o.vx/22:0;return
  }
  departed=g.plats.indexOf(p)
 }
 o.key=null;if(o.support)o.support=null;
 const x=o.x,y=o.y+h;
 o.vy=Math.min(22,(o.vy??0)+r.gravity*g.rules.gravity);
 o.x+=o.vx??0;o.y+=o.vy;
 o.angle=(o.angle??0)+(o.vx??0)*.035;
 const hit=sweepArenaLanding(g,{x:o.x,y:o.y+h},{landing:.5,seam:0},x,y,departed);
 if(!hit)return;
 const q=g.plats[hit.index];
 // A sweep can contact the surface before passing its edge in the same tick.
 o.x=clamp(o.x,q.x,q.x+q.w);
 o.y=surfaceY(q,o.x)-h;o.vx*=.72;
 if(o.vy>r.restSpeed)fx(g,o.x,o.y+h,'dust',itemDefs[o.k].color,32,10);
 o.vy=-Math.abs(o.vy)*r.restitution;
 if(Math.abs(o.vy)<r.restSpeed){
  o.vy=0;bindItemSupport(o,q);o.offset=o.x-q.x
 }
}
function updateItems(g){
 if(!g.rules.items)return;
 if(g.t>0&&g.t%itemRules.interval===0&&g.lastRoll!==g.t){
  g.lastRoll=g.t;
  if(itemRandom(g)<itemRules.chance)spawnItem(g)
 }
 if(!g.loot.length)return;
 g.loot=g.loot.filter(o=>{
  moveItem(g,o);
  return --o.t>0&&o.y<blastBounds.bottom&&o.x>blastBounds.left&&o.x<blastBounds.right
 })
}
function clearItems(f){
 f.heldItem=null;f.uses=0;f.itemPose=null;f.rope=null;
 f.faithUntil=f.seedUntil=f.slowUntil=f.fireUntil=f.seedNext=0;
 f.fireStart=null;f.seedTarget=null;f.seedScale=1;
 if(f.attack?.item!=null)f.attack=null
}
function itemDamageScale(g,f,b){
 let scale=b.faithUntil>g.t?itemDefs[3].damageScale:1;
 b.seedNext=0;
 if(f?.seedUntil>g.t&&f.team!==b.team){
  const def=itemDefs[5];
  f.seedScale=f.seedTarget===b.i&&g.t<f.seedNext?Math.min(def.cap,f.seedScale*def.growth):1;
  f.seedTarget=b.i;f.seedNext=g.t+def.window;
  scale*=f.seedScale
 }
 return scale
}
function nearestItem(g,f){
 let best=null,range=itemRules.pickup;
 for(const o of g.loot){
  const d=Math.hypot(o.x-f.x,o.y-f.y+f.size*.43);
  if(d<range){range=d;best=o}
 }
 return best
}
function ropePoint(g,f,p){
 if(!p||p.w<28)return null;
 const x=clamp(f.x,p.x+14,p.x+p.w-14),y=surfaceY(p,x)-12;
 const dist=Math.hypot(x-f.x,y-f.y);
 if(dist>itemDefs[9].range)return null;
 // Reject any intervening solid segment or a landing with no headroom.
 for(const [i,q] of g.plats.entries()){
  if(p===q||!solid(q,i))continue;
  if(onSpan(q,x)&&surfaceY(q,x)<=y&&surfaceY(q,x)>y-f.size*.8)return null;
  const dx=x-f.x;
  if(Math.max(f.x,x)<q.x||Math.min(f.x,x)>q.x+q.w)continue;
  const gap=t=>f.y+(y-f.y)*t-surfaceY(q,f.x+dx*t);
  const a=dx?clamp((q.x-f.x)/dx,0,1):0,b=dx?clamp((q.x+q.w-f.x)/dx,0,1):1;
  if(gap(a)*gap(b)<=0&&Math.abs(gap(0))>1)return null
 }
 return {x,y,dist}
}
function fireRope(g,f){
 let target=null;
 for(const [i,p] of g.plats.entries()){
  if(i===f.ground)continue;
  const point=ropePoint(g,f,p);
  if(!point||point.y>=f.y-24||target&&point.dist>=target.dist)continue;
  target=point;bindItemSupport(target,p)
 }
 if(!target)return false;
 f.rope=target;target.at=g.t;f.ground=-1;f.ledge=0;f.vx=f.vy=0;
 return true
}
function pullRope(g,f){
 const rope=f.rope,def=itemDefs[9];
 const target=ropePoint(g,f,itemSupport(g,rope));
 if(!target||f.stun||g.t-rope.at>def.timeout){f.rope=null;return false}
 Object.assign(rope,target);
 if(g.t-rope.at<def.cast)return true;
 const step=Math.min(1,def.speed/(target.dist||1));
 f.x+=(target.x-f.x)*step;f.y+=(target.y-f.y)*step;
 if(step===1){
  f.rope=null;f.jumps=Math.min(f.jumps,1);f.vy=-3;
  fx(g,f.x,f.y,'dust',def.color,50,14)
 }
 return true
}
function itemAction(g,f,drop,x,y){
 const k=f.heldItem,d=x||f.face;
 if(drop){
  if(k!=null){
   g.loot.push(looseItem(k,f.x+d*32,f.y-f.size*.5,d*4+f.vx*.35,-4,f.uses));
   f.heldItem=null;f.uses=0;f.itemPose=null
  }
  return
 }
 if(k==null){
  const o=nearestItem(g,f);if(!o)return;
  g.loot.splice(g.loot.indexOf(o),1);
  f.heldItem=o.k;f.uses=o.uses??itemDefs[o.k].uses??1;
  fx(g,o.x,o.y,'ring',itemDefs[o.k].color,42,13);sound('magic');return
 }
 const def=itemDefs[k],cy=f.y-f.size*.5;
 f.face=d;
 switch(k){
 case 0:f.dmg=Math.max(0,f.dmg-def.heal);break;
 case 1:case 8:case 10:{
  const sling=k===1,jar=k===10;
  shoot(g,f,sling?6:jar?'water-jar':'pouch',f.x+(sling?0:d*26),f.y-48,d*def.speed,
   sling?0:jar?-4+y*5:y*8,def.damage,def.size,def.life,
   {force:def.force,gravity:def.gravity,col:def.color,impactEffect:jar?'water':'impact',item:k});
  if(!sling)f.cool=def.cool;
  f.itemPose={k,at:g.t,d};break
 }
 case 2:case 7:{
  const {reach,start,span,damage,force,cool}=def;
  f.attack={type:k===2?'bite':'sword',item:k,age:0,d,y:0,air:f.ground<0,reach,start,span,power:damage,force,hit:new Set()};
  f.cool=cool;break
 }
 case 3:f.faithUntil=g.t+def.duration;break;
 case 4:
  for(const b of g.p)if(b!==f&&alive(b))b.slowUntil=g.t+def.duration;
  f.itemPose={k,at:g.t,d};f.cool=def.cool;g.shake=def.shake;
  fx(g,f.x+50*d,cy,'ring',def.color,360,32);break;
 case 5:f.seedUntil=g.t+def.duration;f.seedNext=0;break;
 case 6:{
  const gift=rollItem(g,k);
  f.heldItem=gift;f.uses=itemDefs[gift].uses??1;break
 }
 case 9:if(!fireRope(g,f))return;break;
 case 11:
  if(!Number.isFinite(f.lives)||g.train||g.rules.type===1&&!g.sudden)return;
  f.lives++;break;
 case 12:
  if(f.meter>=100||!g.rules.rate)return;
  charge(g,f,100/g.rules.rate);break
 }
 if(k!==6&&--f.uses<=0)f.heldItem=null;
 if(f.ifr>28)f.ifr=0;
 fx(g,f.x,cy,'ring',def.color,k===1?28:69,16);
 sound(k===4?'earth':k===2?'strike':[1,7,8,10].includes(k)?'swing':'magic')
}
