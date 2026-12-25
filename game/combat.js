'use strict';
// Simulation units are 1/60 second. All damage and collision decisions live here.
const clamp=(n,min,max)=>Math.max(min,Math.min(n,max)),pick=a=>a[Math.floor(Math.random()*a.length)],rand=(a,b)=>a+(b-a)*Math.random();
const blastBounds={left:-160,right:1600,top:-190,bottom:990};
const outsideBlast=(x,y)=>x<blastBounds.left||x>blastBounds.right||y<blastBounds.top||y>blastBounds.bottom;
const healthKO=(g,f)=>((g.rules.type===2&&!g.sudden)||f.boss>=0)&&f.dmg>=f.hp;
const surfaceY=(p,x)=>p.y+(p.rise??0)*clamp((x-p.x)/p.w,0,1);
const onSpan=(p,x)=>x>=p.x-6&&x<=p.x+p.w+6;
const solid=(p,i)=>p.solid??i===0;
function recoverySurfaces(g){return g.plats.filter((p,i)=>solid(p,i)||p.ledge)}
function stageBounds(g){
 const floor=g.plats[0],ground=g.plats.filter(solid);
 return {floorY:floor.y,edge:Math.min(...ground.map(p=>p.x)),endX:Math.max(...ground.map(p=>p.x+p.w))}
}
const near=(a,b)=>Math.hypot(a.x-b.x,(a.y-b.y)*.8);
function fighter(id,i,lv,team,g,boss=-1) {
 const r=roster[id],size=boss>=0?bossDefinitions[boss].size:r.size;
 const f={id,r,i,lv,team,boss,size,x:0,y:0,face:1,vx:0,vy:0,meter:0,dmg:g.rules.start,lives:g.rules.lives||Infinity,score:0,kos:0,falls:0,total:0,peak:0,combo:0,best:0,comboT:0,shield:100,stun:0,ifr:0,cool:0,blink:0,drop:0,dodge:0,guard:0,parry:0,reflect:0,burn:0,builds:0,shots:0,charges:0,counter:0,fly:0,boost:0,barrier:0,ultTime:0,hitCount:0,ready:false,out:false,spawn:0,lastHit:0,last:null,brain:0,jumps:0,wall:0,recover:false,walk:false,coyote:0,ledge:0,hold:0,pose:0,prev:{},hp:boss>=0?bossDefinitions[boss].health.battle:180};
 return f
}
function place(g,f,x,first=false){
 if(f.cast)f.cast=null;
 f.r.traits.onArenaRecovery?.(f);
 if(f.r.specials.down.canCast){f.barrierTime=0;f.intercessionCooldown=0}
 if(f.r.traits.earnedBarrier){f.hitCount=0;f.barrierTime=0}
 const floor=g.plats[0],floorY=floor.y,edge=floor.x,endX=edge+floor.w;
 const surface=first&&f.boss<0?g.plats.findIndex((p,i)=>i>0&&solid(p,i)&&onSpan(p,x)):-1;
 if(first&&surface<0)x=clamp(x,edge+18,endX-18);
 else if(!g.plats.some(p=>onSpan(p,x)))x=clamp(x,edge+24,endX-24);
 Object.assign(f,{x,y:first?floorY:208,vx:0,vy:0,face:x<720?1:-1,stun:0,ifr:first?0:112,blink:0,cool:0,shield:100,guard:0,drop:0,wall:0,ledge:0,recover:false,jumps:0,walk:false,attack:null,grabbed:null,hold:0,boost:0,parry:0,reflect:0,dodge:0,ultTime:0,burn:0,barrier:0,last:null,lastHit:0,ground:first?0:-1,airDodge:false,flying:0,prev:{},counter:0,charge:0,specialName:'',badge:0,water:0})
 if(first){f.ground=Math.max(0,surface);f.y=surfaceY(g.plats[f.ground],x)}
 f.ledgeKey=null;f.rope=false;f.heldItem=null;f.finishHit=null;
}
function makeMatch(mode,stage,ids,levels,rules,boss=-1,wave=1){
 const train=mode===4;
 const g={mode,stage,boss,wave,train,rules:{...rules},cpuMode:0,boxes:false,freeMeter:train,p:[],t:0,intro:train?54:159,stop:0,shake:0,flash:0,shots:[],fx:[],events:[],extra:[],loot:[],warn:null,plats:[],cin:null,slow:0,over:0,finish:null,sudden:false,clock:rules.time*3600||Infinity,callout:'',callT:0,finalMusic:false};
 const spots=[[420,1020],[330,1110,720],[330,1110,590,850]];
 terrain(g);
 ids.forEach((id,i)=>{let f=fighter(id,i,levels[i],rules.team===1?i%2:rules.team===2?Number(i!==0):i,g,i?boss:-1);place(g,f,arenas[stage].spawns?.[i]??spots[ids.length-2][i],true);if(train)f.meter=100;g.p.push(f)});
 return g
}
// A linked platform and its defensive projectile share one authoritative expiry.
function removeLinkedPlatform(g,p){
 const index=g.plats.indexOf(p);
 if(index>=0){
  g.plats.splice(index,1);
  for(const f of g.p){
   if(f.ground===index){f.ground=-1;f.coyote=6;f.jumps=1}
   else if(f.ground>index)f.ground--;
  }
 }
 g.extra=g.extra.filter(q=>q!==p);
 g.shots=g.shots.filter(o=>!(o.structure===p.structure&&o.f?.i===p.owner&&o.expiresAt===p.expiresAt));
 if(p.expireEffect)fx(g,p.x+p.w/2,p.y,p.expireEffect,p.col,p.w/2,24);
}
function terrain(g){
 for(const p of [...g.extra])if(p.expiresAt!=null&&
  (g.t>=p.expiresAt||(p.requiresWall!==false&&!g.shots.some(o=>o.life>0&&o.structure===p.structure&&o.f?.i===p.owner&&o.expiresAt===p.expiresAt))))removeLinkedPlatform(g,p);
 const arena=arenas[g.stage],t=g.t,h=g.rules.hazards,shift=h&&arena.shift;
 const shifted=shift&&t>=shift.at;
 const phaseProgress=(delay=0)=>arenaEase((t-shift.at-delay)/Math.max(1,(shift.duration??120)-delay));
 const progress=shifted?phaseProgress():0;
 const weather=g.weather=stageWeather(g);
 const prior=g.plats;
 const platform=(p,key,arrival=progress)=>{
  const motion=h&&p.motion;
  const phase=motion?Math.sin(t*motion.frequency+(motion.phase??0)):0;
  const scale=shifted?(motion?.after??0)+(1-(motion?.after??0))*(1-progress):1;
  const gust=p.gustOffset&&weather?.active?weather.dir*p.gustOffset*weather.swell:0;
  return {key,x:p.x+phase*(motion?.horizontal??0)*scale+(p.arrival?.x??0)*(1-arrival)+gust,
   y:p.y+phase*(motion?.amplitude??0)*scale+(p.arrival?.y??0)*(1-arrival),w:p.width,
   tile:p.tile??arena.tile,rise:p.rise,solid:p.solid,ledge:p.ledge,style:p.style};
 };
 const redSea=arena.id===0;
 g.plats=[platform(arena.floor,'floor')];
 if(redSea&&shifted){
  g.plats=redSeaTerrain(arena,t,platform);
 }else{
 arena.platforms.forEach((p,i)=>{
  if(shifted&&p.before&&t>=shift.at+(p.removeAfter??0)||h&&p.visibility&&t%p.visibility.cycle<p.visibility.visibleFrom)return;
  if(shifted&&p.settle){
   const {x=p.x,y=p.y,delay,style=p.style}=p.settle;
   const travel=phaseProgress(delay);
   p={...p,x:p.x+(x-p.x)*travel,y:p.y+(y-p.y)*travel,style:travel>=1?style:p.style};
  }
  g.plats.push(platform(p,i));
 });
 if(shifted)shift.add?.forEach((p,i)=>{
  if(t>=shift.at+(p.delay??0))g.plats.push(platform(p,'shift-'+i,phaseProgress(p.delay)));
 });
 }
 g.extra=g.extra.filter(p=>p.expiresAt!=null?(p.ttl=p.expiresAt-g.t)>0:--p.ttl>0);g.plats.push(...g.extra);
 const crossing=arena.collision;
 if(crossing){
  g.previousTerrain=t===g.terrainTick+1?new Map(prior.filter(p=>p.key!=null).map(p=>[p.key,p])):null;
  g.terrainTick=t;
  if(redSea&&shifted)for(const item of [...g.loot,...(g.slicks??[])]){
   if(item.key==null||g.plats.some(p=>p.key===item.key))continue;
   const next=g.plats.find(p=>p.key===redSeaSuccessor(item.key,item.x));
   if(next){item.key=next.key;item.offset=item.x-next.x}
  }
 }
 for(const f of g.p){
  if(!alive(f))continue;
  const previous=f.ledge?prior.find(p=>p.key===f.ledgeKey):prior[f.ground];
  if(!previous)continue;
  let next=g.plats.findIndex(p=>previous.key==null?p===previous:p.key===previous.key);
  if(next<0&&redSea&&shifted){
   const x=f.ledge?previous.x+(f.ledgeDir===-1?previous.w:0):f.x;
   const key=redSeaSuccessor(previous.key,x);
   next=g.plats.findIndex(p=>p.key===key);
  }
  if(next<0){f.ground=-1;f.ledge=0;f.coyote=6;f.jumps=1;continue}
  const current=g.plats[next];
  if(crossing&&previous.key!=null){
   const side=f.ledgeDir===-1?1:0;
   const oldFoot=f.ledge?previous.x+side*previous.w:f.x;
   const dx=previous.key===current.key?current.x-previous.x:0;
   const newFoot=f.ledge?current.x+side*current.w:oldFoot+dx;
   f.x+=newFoot-oldFoot;
   f.y+=surfaceY(current,newFoot)-surfaceY(previous,oldFoot);
   if(f.ledge)f.ledgeKey=current.key;
  }else{f.x+=current.x-previous.x;f.y+=current.y-previous.y}
  if(!f.ledge)f.ground=next;
 }
}
const alive=f=>!f.out&&!f.spawn&&!f.pendingKO;
function stageWeather(g){
 const a=arenas[g.stage],w=g.rules.hazards&&a.weather;
 if(!w)return null;
 const afterShift=g.t>=a.shift.at;
 if(w.kind==='runoff')return afterShift?{...w,active:true}:null;
 if(afterShift&&w.kind==='squall')return null;
 const phase=g.t%w.cycle;
 if(g.t<w.cycle||phase>=w.lead+w.duration)return null;
 return {...w,active:phase>=w.lead,dir:Math.floor(g.t/w.cycle)%2?1:-1,
  swell:Math.sin(Math.PI*clamp((phase-w.lead)/w.duration,0,1))};
}
// Only preview a blast KO while the launched fighter is still rising through every
// checked tick, even with downward steering and maximum steering against the hit.
// Other trajectories get the impact on actual exit.
function launchReachesBlast(g,f){
 let {x,y,vx,vy}=f;
 const direction=Math.sign(vx);
 for(let tick=1;tick<=Math.min(12,f.stun-1);tick++){
  vx=vx*.977-direction*.092;
  vy+=.695*g.rules.gravity+.059;
  if(vy>=0)return false;
  x+=vx;y+=vy;
  if(y<blastBounds.top||direction>0&&x>blastBounds.right||direction<0&&x<blastBounds.left)return true;
 }
 return false
}
function showKOImpact(g,hit,x,y){
 if(!g.impact)g.lastImpact=g.impact={x,y,dir:hit.dir,col:hit.col,at:g.t,
  victim:hit.victim,size:hit.size,face:hit.face,skin:hit.skin,contact:x===hit.x&&y===hit.y};
 g.stop=Math.max(g.stop,8);hit.played=true;
}
const enemies=(g,f)=>g.p.filter(b=>alive(b)&&b!==f&&(b.team!==f.team||g.rules.friendly));
function fx(g,x,y,kind,col,size=60,life=18,d=1,extra=null){g.fx.push({x,y,kind,col,size,life,d,extra,age:0})}
function msg(g,s,t=90){g.callout=s;g.callT=t}
function charge(g,f,n){
 if(!g.rules.rate||f.boss>=0||f.ultTime>0)return;
 f.meter=Math.min(100,f.meter+n*g.rules.rate);
 if(f.meter===100&&!f.ready){f.ready=true;fx(g,f.x,f.y-50,'nova','#ffdb72',110,32);if(!f.i&&!g.train)sound('voice-revelation')}
}
function shoot(g,f,kind,x,y,vx,vy,power,size,life,opts={}){
 const o={f,kind,x,y,vx,vy,power,size,life,age:0,col:f?.r.col||'#ffb64e',hit:new Set(),...opts};g.shots.push(o);return o
}
function replaceNativeShots(g,f,tag){
 g.shots=g.shots.filter(o=>o.f!==f||o.native!==tag||o.reflected);
}
function after(g,delay,fn){g.events.push({delay,fn})}
// Restricted reflections exclude hazards, allies (even with friendly fire), ultimates and structures.
function canReflectProjectile(f,o){
 return !f.r.traits.restrictedReflection||!!(o.f&&o.f!==f&&o.f.team!==f.team&&!o.ult&&!o.wall&&!o.structure&&!o.protected);
}
const hitGroup=(limit=1)=>({limit,hits:new Map()});
const withinRange=(f,b,range)=>Math.hypot(f.x-b.x,f.y-f.size*.5-b.y+b.size*.5)<=range;
function consumeStance(g,f){
 f.stance=0;
 const stance=f.r.traits.stance;
 f.favor=stance.rewardFrames;
 charge(g,f,3);
 fx(g,f.x,f.y-f.size*.5,stance.visual,f.r.col,63,20);
 return stance;
}
function harm(g,f,b,power,dir,up=.58,force=1,kind='normal',projectile=null,options={}){
 if(!alive(b)||b.ifr>0||b.dodge>0||b.ultTime>0||f===b)return false;
 const grab=kind==='grab',ultimate=kind==='ult',riposte=kind==='riposte',c=f?.r.col||'#ffdb88';
 const group=options.group;
 if(group&&(group.hits.get(b)??0)>=group.limit)return false;
 const hostile=!!f&&f.team!==b.team;
 const stance=b.stance>0&&b.r.traits.stance;
 if(stance&&hostile&&!grab&&!riposte&&!ultimate&&!projectile&&withinRange(f,b,stance.range)){
  consumeStance(g,b);
  if(stance.ifr)b.ifr=stance.ifr;
  if(stance.stun)f.stun=Math.max(f.stun,stance.stun);
  if(stance.damage)harm(g,b,f,stance.damage,-dir,stance.lift,stance.force,'riposte');
  return false;
 }
 const reflect=!riposte&&b.reflect>0&&(!b.r.traits.restrictedReflection||(!ultimate&&(!projectile||canReflectProjectile(b,projectile))));
 const parry=!riposte&&b.parry>0;
 const barrier=b.barrier&&!(ultimate&&b.barrierTime>0);
 if(!grab&&(parry||reflect||!riposte&&b.guard||barrier)){
  sound('parry');fx(g,b.x,b.y-57,'ring','#aff7ff',92);
  if(parry||reflect){
   charge(g,b,3);b.ifr=12;
   if(f){f.stun=19;if(b.r.traits.counter&&reflect){const counter=b.r.traits.counter;b.boost=counter.boostFrames;harm(g,b,f,power+counter.bonusDamage,-dir,counter.lift,counter.force,'grab')}}
  }else if(barrier){
    b.barrier=0;
    if(b.barrierTime>0){b.barrierTime=0;fx(g,b.x,b.y-b.size*.5,(b.r.traits.earnedBarrier?.visual??"mary")+"-shield-break",b.r.col,b.size*.68,24)}
   }
  else{b.shield-=power*2.3;b.vx+=dir*3;if(b.shield<=0){b.guard=0;b.stun=75;b.shield=25;fx(g,b.x,b.y-70,'nova','#ffe7b8',96)}}
  return false
 }
 if(group)group.hits.set(b,(group.hits.get(b)??0)+1);
 const reward=hostile&&f.favor>0&&options.reward&&f.r.traits.stance;
 const hitPower=power+(reward?.bonusDamage??0);
 if(reward){f.favor=0;force=reward.rewardForce??force}
 let damage=hitPower*g.rules.damage*(f?(.81+f.r.stats[0]*.032)*(f.boost>0?1.26:1):1)*(reward?.rewardMultiplier??1);
 const wasStunned=b.stun>0;
 if(hostile&&kind==='spell'&&f.r.traits.burn){
  const burn=f.r.traits.burn;
  b.burn=burn.frames;b.burnStart=g.t;b.burnDamage=burn.damage;
 }
 b.dmg+=damage;b.peak=Math.max(b.peak,b.dmg);
 if(f){b.last=f;b.lastHit=420;f.total+=damage;f.combo=f.comboT?f.combo+1:1;f.best=Math.max(f.best,f.combo);f.comboT=50;
 if(!riposte)charge(g,f,damage*.30);
 const earned=f.r.traits.earnedBarrier;
 if(earned){
  if(alive(f)&&damage>0&&f.team!==b.team&&!f.barrier&&++f.hitCount>=earned.hits){
   f.hitCount=0;f.barrier=1;f.barrierTime=earned.duration;
   fx(g,f.x,f.y-f.size*.5,earned.visual+"-shield-gain",f.r.col,f.size*.68,24)
  }
 }else if(f.r.traits.barrierEveryHits&&++f.hitCount%f.r.traits.barrierEveryHits===0)f.barrier=1}
 const strength=(3.7+hitPower*.32+(b.dmg**1.1)*(.038+hitPower*.0016))*g.rules.launch*force*(1.21-b.r.stats[2]*.036)*(b.ground>=0?(b.r.traits.groundedKnockback??1):1);
 const armorFrames=b.r.traits.armorDamageThreshold&&(b.hold||b.dashMove&&b.dashMove.age<b.dashMove.armor);
 const armored=armorFrames&&!grab&&!ultimate&&power<b.r.traits.armorDamageThreshold;
 if(b.boss<0&&!armored){
 if(b.cast)b.cast=null;
 if(b.dashMove){b.dashMove=null;b.dash=0}
 if(b.landingMove)b.landingMove=null;
 b.vx=(dir||1)*strength*(up>.94?.34:1);b.vy=-strength*up;
 b.stun=Math.round(clamp(strength*1.53+power*.44,9,57));b.ground=-1;b.ledge=0;b.hold=0;b.attack=null;b.cool=0;b.guard=0;
 if(b.vy>0)b.drop=7
 }else if(b.boss>=0){const s=bossDefinitions[b.boss].stagger;b.stun=power>s.damageThreshold?s.duration:0};
 b.blink=6;b.ifr=grab?12:4;
 fx(g,b.x,b.y-b.size*.49,'impact',c,clamp(power*5,46,150),13,dir);
 g.shake=Math.max(g.shake,Math.min(14,power*.54));g.stop=Math.max(g.stop,power>15?6:3);
 sound(power>=14?'heavy':'hit');
 b.finishHit=hostile&&damage>0&&(ultimate||strength>23||healthKO(g,b))
  ?{x:b.x,y:b.y-b.size*.49,dir:dir||1,col:c,at:g.t,victim:b.boss<0?b.id:null,
   size:b.size,face:b.face,skin:b.skin}:null;
 if(ultimate)b.ultHit=f;
 else b.ultHit=null;
 if(hostile)options.onHit?.(g,f,b,{armored,kind,projectile,wasStunned});
 if(b.finishHit&&!projectile?.pull&&(healthKO(g,b)||!armored&&b.boss<0&&launchReachesBlast(g,b)))
  showKOImpact(g,b.finishHit,b.finishHit.x,b.finishHit.y);
 return true
}
function blast(g,f,x,y,r,p,force=1,up=.7,kind='spell',options={}){
 fx(g,x,y,'nova',f?.r.col||'#ffb458',r,24);
 for(const b of f?enemies(g,f):g.p.filter(alive))if(Math.hypot(b.x-x,b.y-b.size*.5-y)<r+b.size*.25)harm(g,f,b,p,Math.sign(b.x-x)||1,up,force,kind,null,options)
}
function attack(g,f,type,x,y,amount=0){
 let heavy=type==='heavy',grab=type==='grab',air=f.ground===-1;
 const n=f.r.stats[3],reach=(grab?(f.r.traits.grabReach??75):heavy?97+n*4:76+n*3)+(f.boss>=0?bossDefinitions[f.boss].meleeReachBonus:0);
 if(f.ifr>28)f.ifr=0;
 if(x)f.face=x;
 const d=f.face;
 const start=heavy?9:grab?5:3;
 const step=type==='light'&&f.chainT?(f.step+1)%3:0;
 f.step=step;f.chainT=type==='light'?35:0;
 let power=heavy?14+amount*.14:grab?11:6+step*2;
 f.attack={age:0,type,start,span:heavy?9:6,reach,d,y,air,power,hit:new Set(),force:heavy?1.17+amount*.003:grab?1.16:step===2?1.08:.84};
 f.cool=heavy?34:grab?29:step===2?23:15;f.vx+=d*(heavy?3:2);
 sound(heavy?'strike':f.r.meleeSound)
}
function melee(g,f){
 const m=f.attack;if(!m)return;
 m.age++;const {reach,d,y,air,power,type,start,span,force}=m;
 if(m.age>start+span){f.attack=null;return}
 if(m.age<start)return;
 const x1=f.x+d*reach*(y===-1?.15:.52),y1=f.y-f.size*.49+(y===-1?-67:y===1?air?63:30:0);
 if(m.age===start)fx(g,x1,y1,'slash',f.r.col,reach,11,d,y);
 for(const b of enemies(g,f)){
 if(m.hit.has(b)||Math.abs(b.x-x1)>reach*.58+b.size*.21||Math.abs(b.y-b.size*.5-y1)>(y?55:37)+b.size*.38)continue;
 m.hit.add(b);
 let up=y===-1?1.15:y===1?air?-.96:.32:.61;
 if(type==='grab'&&!b.ifr&&!b.dodge&&!b.ultTime&&b.boss<0){b.x=f.x+45*d;b.y=f.y-15;fx(g,b.x,b.y-40,'ring','#ffde95',55)}
 const throwForce=type==='grab'&&f.r.traits.throwForce;
 const multiplier=throwForce?Math.min(throwForce.max??Infinity,throwForce.base+f.dmg/throwForce.damageDivisor):1;
 harm(g,f,b,power,d,up,force*multiplier,type,null,{onHit:f.r.traits.normalHit})
 }
}
function platform(g,f,tile,w=154){
 const {baseLifetime,maxBonus,bonusPerBuild}=f.r.traits.platformGrowth??{baseLifetime:160,maxBonus:180,bonusPerBuild:35};
 // Item platforms do not advance Craftsmanship.
 const count=f.r.traits.craftsmanship?1:++f.builds;
 g.extra.push({x:f.x-w/2,y:f.y+2,w,tile,ttl:baseLifetime+Math.min(maxBonus,count*bonusPerBuild)})
}
function special(g,f,x,y){
 const m=y<0?2:y>0?3:x?1:0;
 if(m===2&&f.recover)return;
 const move=f.r.specials[specialKeys[m]];
 if(move.grounded&&f.ground<0||move.canCast&&!move.canCast(f,g))return;
 if(f.ifr>28)f.ifr=0;
 if(x)f.face=x;
 const d=f.face;
 f.cool=move.cooldown;f.pose=move.poseFrames??17;f.specialName=move.name;f.badge=40;
 const origin={x:f.x,y:f.y-55};
 move.begin?.({g,f,d,x,y,origin,fx});

 const execute=()=>{
  if(move.grounded&&f.ground<0)return;
  // Use the release position for delayed casts; normal moves still execute immediately.
  const a=f.x,b=f.y-55;
  const projectile=({kind,speed,damage,size=31,verticalSpeed=0,lifetime=68,options={}})=>
   shoot(g,f,kind,a+d*40,b,speed*d,verticalSpeed,damage,size,lifetime,options);
  const group=move.groupRecovery?hitGroup():undefined;
  const burst=({radius,damage,force=1})=>blast(g,f,a,b,radius,damage,force,.7,'spell',{group});
  const spawnProjectile=({kind,x,y,vx,vy,damage,size,lifetime,options={}})=>
   shoot(g,f,kind,x,y,vx,vy,damage,size,lifetime,options);
  const areaAttack=({x,y,radius,damage,force=1,lift=.7,kind='spell',...options})=>
   blast(g,f,x,y,radius,damage,force,lift,kind,options);
  const dash=({speed,duration, ...config})=>{
   f.vx=d*speed;f.dash=duration;f.dashMove={...config,age:0,d};
  };
  sound(m===2?'jump':'shot');
  if(m===2){
   const r=f.r.recovery;
   f.recover=true;f.ground=-1;f.vy=(-r.baseLift-f.r.stats[4]*r.liftPerRating)*Math.sqrt(g.rules.gravity);
   f.vx=x*r.horizontalSpeed;f.coyote=0;
  }
  move.execute?.({g,f,x,y,d,a,b,origin,projectile,burst,spawnProjectile,areaAttack,fx,after,alive,rand,platform,group,dash});
  if(m===2){
   burst({radius:f.r.recovery.burstRadius,damage:f.r.recovery.burstDamage,force:f.r.recovery.burstForce??1});
   fx(g,a,b,'rise',f.r.col,90,25);
  }
 };
 if(move.startup>0){
  const cast=f.cast={name:move.name,start:g.t,duration:move.startup,...(move.visual?{d,x:origin.x,y:origin.y}:null)};
  after(g,move.startup,()=>{
   if(f.cast!==cast)return;
   f.cast=null;
   if(alive(f)&&!f.stun&&!f.dodge&&!f.ultTime)execute();
  });
 }else execute();
}
function ultimate(g,f){
 const u=f.r.ultimate;
 f.meter=0;f.ready=false;f.ultTime=u.duration;f.cool=u.cooldown;f.pose=u.poseFrames;f.ultKOs=0;f.vx=f.vy=0;
 g.cin={f,t:u.cinematicFrames};sound('ult'+f.id);
}
function unleash(g,f){
 const {edge,endX}=stageBounds(g);
 const d=f.face,x=f.x,y=f.y-f.size*.5,c=f.r.col;
 const ultimateProjectile=({kind,x,y,vx,vy,size,damage=33,lifetime=95,force=1.37,...options})=>
  shoot(g,f,kind,x,y,vx,vy,damage,size,lifetime,{ult:true,pierce:true,force,...options});
 const ultimateBurst=({x,y,radius,damage=35,force=1.33,lift=.83,...options})=>{
  blast(g,f,x,y,radius,damage,force,lift,'ult',options);g.shake=14;g.flash=8;sound('blast')
 };
 const areaAttack=({x,y,radius,damage,force=1,lift=.7,kind='spell'})=>
  blast(g,f,x,y,radius,damage,force,lift,kind);
 sound(f.r.ultimate.sound);
 const targets=enemies(g,f);
 const schedule=f.r.ultimate.cancelOnKO?(g,delay,fn)=>{
  after(g,delay,()=>{if(alive(f)&&f.ultTime>0)fn()});
 }:after;
 f.r.ultimate.execute({g,f,d,x,y,c,targets,ultimateProjectile,ultimateBurst,areaAttack,fx,after:schedule,near,clamp,edge,endX});
}
function reflectShot(g,b,o){
 const stance=alive(b)&&!b.ultTime&&b.stance>0&&canReflectProjectile(b,o);
 if(o.ult||!o.vx||!(stance||b.parry>0||(b.reflect>0&&canReflectProjectile(b,o))))return false;
 if(b.r.traits.restrictedReflection&&b.reflect>0&&canReflectProjectile(b,o))fx(g,o.x,o.y,'mary-reflect',b.r.col,75,20);
 o.vx*=-1.3;o.vy*=-1;o.f=b;o.hit.clear();o.life+=28;o.reflected=true;
 if(stance)consumeStance(g,b);else charge(g,b,3);
 sound('parry');
 if(b.r.traits.counter)b.boost=b.r.traits.counter.boostFrames;
 return true
}
function projectileTouches(o,b){
 return !o.hit.has(b)&&!b.ifr&&!b.dodge&&Math.abs(o.x-b.x)<=o.size+b.size*.19&&Math.abs(o.y-b.y+b.size*.48)<=o.size+b.size*.4
}
function shots(g){
 const {floorY}=stageBounds(g);
 const collapsed=[];
 const blockers=g.shots.filter(o=>o.life>0&&o.wall&&o.blockRadius&&(o.expiresAt==null||g.t<o.expiresAt));
 const blocks=(wall,o)=>wall.f!==o.f&&(!wall.blockHostileOnly||!!(o.f&&wall.f&&o.f.team!==wall.f.team&&!o.structure&&!o.protected));
 // Test the projectile's swept path before fighter contact. This makes a wall work
 // regardless of shot creation order and prevents a fast shot tunneling through it.
 const intersects=(wall,x0,y0,x1,y1)=>{
  const dx=x1-x0,dy=(y1-y0)*.8,px=wall.x-x0,py=(wall.y-y0)*.8;
  const t=clamp((px*dx+py*dy)/(dx*dx+dy*dy||1),0,1);
  return Math.hypot(px-t*dx,py-t*dy)<wall.blockRadius;
 };
 for(const o of g.shots){
  if(o.life<=0)continue;
  const oldX=o.x,oldY=o.y;
  o.age++;if(o.expiresAt!=null)o.life=o.expiresAt-g.t;else o.life--;
  if(o.expiresAt!=null&&o.life<=0)continue;
  o.vy+=o.gravity||0;o.x+=o.vx;o.y+=o.vy;
  if(o.kind==='water-jar'){
   const wet=g.plats.find(p=>onSpan(p,o.x)&&o.vy>=0&&oldY<=surfaceY(p,oldX)&&o.y>=surfaceY(p,o.x));
   if(wet){
    (g.slicks??=[]).push({x:o.x,y:surfaceY(wet,o.x),key:wet.key,offset:o.x-wet.x,width:78,until:g.t+330});
    fx(g,o.x,surfaceY(wet,o.x),'water','#7cf4ff',82,24);o.life=0;
   }
   continue
  }
  if(o.trap&&o.age>37)o.vx=0;
  if(o.bounce&&o.y>floorY-18){o.vy=-Math.max(5,Math.abs(o.vy));o.y=floorY-21}
  const blocker=!o.ult&&!o.wall&&blockers.find(w=>w.life>0&&blocks(w,o)&&intersects(w,oldX,oldY,o.x,o.y));
  if(blocker){
   if(o.impactEffect)fx(g,o.x,o.y,o.impactEffect,o.col,o.size,24);
   if(blocker.durability!=null){
    const p=g.extra.find(p=>p.structure===blocker.structure&&p.owner===blocker.f.i&&p.expiresAt===blocker.expiresAt);
    blocker.durability--;
    if(p)p.durability=blocker.durability;
    if(blocker.blockEffect)fx(g,blocker.x,blocker.y,blocker.blockEffect,blocker.col,blocker.blockRadius,20);
    if(blocker.durability<=0){blocker.life=0;if(p)collapsed.push(p)}
   }
   o.life=0;continue
  }
  if(o.trapArmFrames){
   // Deployment is harmless. Once armed, only an enemy within the
   // circular trigger can consume it, and each enemy receives one burst.
   if(o.age<o.trapArmFrames){
    // Harmless while deploying, but still reflectable by an eligible counter.
    for(const b of enemies(g,o.f))if(projectileTouches(o,b)&&reflectShot(g,b,o))break;
    continue
   }
   o.vx=o.vy=0;
   const targets=g.p.filter(b=>alive(b)&&o.f&&b.team!==o.f.team);
   const distance=b=>Math.hypot(b.x-o.x,b.y-b.size*.5-o.y);
   if(targets.some(b=>!b.ifr&&!b.dodge&&!b.ultTime&&distance(b)<=o.triggerRadius)){
    o.life=0;fx(g,o.x,o.y,o.detonationEffect,o.col,o.explosionRadius,24);
    sound('blast');
    for(const b of targets)if(distance(b)<=o.explosionRadius)harm(g,o.f,b,o.power,Math.sign(b.x-o.x)||1,.7,o.force??1,'spell',o);
   }
   continue;
  }
  if(o.wall&&!o.blockRadius)for(const s of g.shots)if(s.f!==o.f&&!s.ult&&!s.wall&&near(o,s)<55)s.life=0;
  for(const b of o.f?enemies(g,o.f):g.p.filter(alive)){
   if(o.noContact||!projectileTouches(o,b)||(o.platformTop!=null&&b.y<=o.platformTop+2)||(o.contactHostileOnly&&o.f.team===b.team))continue;
   if(reflectShot(g,b,o))break;
   o.hit.add(b);
   let got=harm(g,o.f,b,o.power,Math.sign(o.vx)||Math.sign(b.x-o.x)||1,o.ult?.78:.59,o.force||1,o.ult?'ult':o.grab?'grab':'spell',o,o);
   if(o.impactEffect)fx(g,o.x,o.y,o.impactEffect,o.col,o.size,24);
   if(got&&o.pull&&b.boss<0){b.vx=(o.f.x-b.x)*.065;b.vy=-5;b.stun=30}
   if(!o.pierce&&!o.wall){o.life=0;break}
  }
 }
 for(const p of collapsed)removeLinkedPlatform(g,p);
 g.shots=g.shots.filter(o=>o.life>0&&o.x>-465&&o.x<1905)
}
function cpu(g,f){
 const surfaces=recoverySurfaces(g);
 const nearest=surfaces.reduce((best,p)=>Math.abs(clamp(f.x,p.x,p.x+p.w)-f.x)<Math.abs(clamp(f.x,best.x,best.x+best.w)-f.x)?p:best);
 const edge=nearest.x,endX=edge+nearest.w,floorY=surfaceY(nearest,f.x);
 const n=f.lv,off=f.x<edge||f.x>endX;
 if(off||f.ledge){
  let c={x:f.x<(edge+endX)/2?1:-1,y:0};
  if(f.ledge)c.jump=true;
  else if(f.vy>-3&&f.y>floorY-68+n*-6&&f.stun<3){
   if(f.jumps<(f.r.traits.maxJumps??2)&&!f.prev.jump)c.jump=true;
   else if(!f.recover&&f.vy>0){c.special=true;c.y=-1}
  }
  return c
 }
 if(g.train&&g.cpuMode!==3)return g.cpuMode===1?{guard:true}:g.cpuMode===2?{jump:f.ground>=0}:{};
 if(--f.brain>0)return {x:f.brainX||0,y:f.brainY||0,guard:f.brainGuard,heavy:f.brainCharge&&f.hold>0};
 let foes=g.p.filter(b=>b.team!==f.team&&alive(b));
 const b=foes.sort((u,v)=>near(f,u)-near(f,v))[0];if(!b)return {};
 const dx=b.x-f.x,dy=b.y-f.y,ax=Math.abs(dx),s=Math.sign(dx)||1;
 f.brain=Math.floor(rand(5,12)+(10-n)*2.55);
 const ranged=f.r.ai.ranged,will=Math.random()<.49+n*.048;
 let c={x:ax>63?s:0,y:0};
 if(f.meter>=100&&ax<(ranged?550:280)&&will)c.ult=true;
 else if(dy<-98&&ax<390&&f.vy>=0){c.jump=true;c.x=s}
 else if(dy>77&&f.ground>0)c.y=1;
 else if(will&&Math.abs(dy)<112&&ax<(f.boss>=0?bossDefinitions[f.boss].cpuAttackDistance:126)){
   let v=Math.random();c.x=s;
   if((b.attack||b.hold||b.pose)&&v<n*.065){c.guard=true;c.x=0;if(f.r.ai.counterSpecial){c.guard=false;c.special=true;c.y=1}}
   else if(v<.12||b.guard||v<f.r.ai.grabProbability)c.grab=true;
   else if(v<.35){c.special=true;c.y=pick([0,1]);c.x=0;f.face=s}
   else if(v<.66||b.dmg>104)c.heavy=true;
   else {c.light=true;c.y=dy<-40?-1:0}
 }else if(ax<(ranged?590:300)&&will&&Math.abs(dy)<102&&Math.random()<(ranged?.78:.31)){
   f.face=s;c.special=true;c.x=ranged&&Math.random()<.74?0:s;
 }else if(Math.random()<.095)c.jump=true;
 if(g.shots.some(o=>o.f&&o.f.team!==f.team&&near(o,f)<126)&&Math.random()<n*.076){c.guard=true;c.x=0}
 if(!will&&Math.random()<.52)c.x=0;
 if(ranged&&ax<140&&f.x>365&&f.x<1075&&!c.light&&!c.special&&Math.random()<.3)c.x=-s;
 f.brainX=c.x;f.brainY=c.y;f.brainGuard=c.guard;f.brainCharge=c.heavy&&Math.random()<.34;
 return c
}
function bossAI(g,f){
 const b=g.p[0],attack=bossDefinitions[f.boss].attack;
 const phase=Math.floor(f.dmg/(f.hp/attack.phases)),period=Math.max(1,attack.baseInterval-phase*attack.intervalReductionPerPhase);
 f.face=b.x<f.x?-1:1;
 if(g.t%period===0&&alive(b)){
  const projectile=({kind,x,y,vx,vy,damage,size,lifetime,options={}})=>shoot(g,f,kind,x,y,vx,vy,damage,size,lifetime,options);
  const areaAttack=({x,y,radius,damage,force=1,lift=.7})=>blast(g,f,x,y,radius,damage,force,lift);
  attack.execute({g,f,x:b.x,dir:f.face,phase,attack,projectile,areaAttack,fx,after});
  sound(attack.sound)
 }
 return cpu(g,f)
}
function act(g,f,c){
 let x=c.x||0,y=c.y||0;
 const ground=f.ground>=0;
 const dropThrough=ground&&!solid(g.plats[f.ground]??{},f.ground);
 const tap=k=>c[k]&&!f.prev[k];
 if(f.ledge){
  if(--f.ledge===0||c.jump||x||c.light){f.vy=-15;f.ground=-1;f.vx=(f.ledgeDir??(f.x<720?1:-1))*6;f.ledge=0;f.jumps=1;f.wall=55}
  else {f.prev=c;return}
 }
 const free=!f.stun&&!f.ultTime&&!f.dodge;
 if(free&&f.cool<=0&&!f.hold&&c.guard&&!f.guard&&!f.prev.guard&&x&&!f.airDodge){
 f.dodge=15;f.vx=x*14;f.cool=f.r.traits.dodgeCooldown??27;if(!ground){f.airDodge=true;f.vy=-2}
 f.r.traits.onDodge?.(g,f);
 }
 if(!c.guard||!ground||f.stun)f.guard=0;
 if(free&&!f.dodge){
 if(f.hold){
   if(!c.heavy||f.hold>=56){attack(g,f,'heavy',x,f.aim,f.hold);f.hold=0}
   else f.hold++;
 }else if(f.cool<=0){
 if(c.ult&&f.meter>=100&&!g.cin){ultimate(g,f);return}
 if(c.guard&&ground){if(!f.guard&&tap('guard'))f.parry=6;f.guard++;f.shield-=.28;if(f.shield<=0){f.stun=64;f.guard=0;f.shield=25}}
 else if(c.special)special(g,f,x,y);
 else if(c.grab)attack(g,f,'grab',x,y);
 else if(c.light){
  if(f.heldItem===8){
   shoot(g,f,6,f.x+26*(x||f.face),f.y-53,18*(x||f.face),y*8,13,22,65,{gravity:.14});
   f.heldItem=null;f.cool=24;sound('swing');
  }else if(f.heldItem===10){
   shoot(g,f,'water-jar',f.x+24*(x||f.face),f.y-52,9*(x||f.face),-4+y*4,0,15,90,{gravity:.5});
   f.heldItem=null;f.cool=24;sound('swing');
  }else attack(g,f,'light',x,y)
 }
 else if(c.heavy){f.hold=1;f.aim=y;if(x)f.face=x}
 }
 if(tap('jump')&&!f.guard&&!f.hold&&!f.ultTime&&f.cool<23){
   if(y>0&&dropThrough){f.drop=14;f.ground=-1;f.vy=3}
   else if(ground||f.coyote||f.jumps<(f.r.traits.maxJumps??2)){
   if(ground||f.coyote)f.jumps=0;
   f.jumps++;f.ground=-1;f.coyote=0;
   f.vy=-(f.jumps===1?17.8:16.3)*Math.sqrt(g.rules.gravity);fx(g,f.x,f.y,'dust','#ffecca',54,13);sound('jump')}
 }
 if(y>0&&dropThrough&&!c.special&&!c.light&&!c.heavy&&!f.hold&&!f.attack){f.drop=12;f.ground=-1;f.vy=3}
 if(x&&!f.hold&&!f.attack&&!f.pose)f.face=x
 }
 if(f.stun&&f.dashMove){f.dashMove=null;f.dash=0}
 const committed=!!f.dashMove;
 if(committed){
  const m=f.dashMove;
  if(m.age===m.pulse)blast(g,f,f.x+m.offsetX*m.d,f.y+m.offsetY,m.radius,m.damage,m.force,.7,'spell',m);
  m.age++;
  if(--f.dash===0)f.dashMove=null;
 }else if(f.dash>0){f.dash--;const h=f.r.dashHit??{interval:4,offsetX:34,offsetY:-54,radius:63,damage:9,force:.94};if(f.dash%h.interval===0)blast(g,f,f.x+h.offsetX*f.face,f.y+h.offsetY,h.radius,h.damage,h.force)}
 let max=4.6+f.r.stats[1]*.54;
 if(!f.dodge&&!f.dash&&!committed&&!f.stun&&!f.ledge){
 const slick=g.slicks?.some(p=>Math.abs(f.x-p.x)<p.width&&Math.abs(f.y-p.y)<23);
 const accel=ground?(slick?.085:.27):(f.r.traits.airAcceleration??.105);
 if(!f.ultTime||f.r.traits.moveDuringUltimate)f.vx+=((f.guard||f.hold?0:x)*max-f.vx)*accel;
 else f.vx*=.91;
 if(y>0&&f.vy>0)f.vy+=.94
 }else if(f.stun){f.vx=f.vx*.977+x*.092;f.vy+=y*.059}
 const weather=g.weather;
 if(weather?.active&&!f.stun&&f.boss<0){
  if(weather.kind==='squall'&&!ground)f.vx+=weather.dir*weather.force*weather.swell;
  if(weather.kind==='runoff'&&ground){
   const zone=weather.zones.find(z=>onSpan(z,f.x)&&Math.abs(f.y-surfaceY(z,f.x))<20);
   if(zone)f.vx+=zone.dir*weather.force;
  }
 }
 f.prev=c;
}
function connectedSurface(g,rules,index,x,direction){
 const p=g.plats[index];
 const level=surfaceY(p,x);
 return g.plats.findIndex((q,i)=>{
  if(i===index||!rules.connections.some(([a,b])=>a===p.key&&b===q.key||b===p.key&&a===q.key))return false;
  if(x<q.x-rules.seam||x>q.x+q.w+rules.seam)return false;
  const farEdge=direction>0?q.x+q.w:q.x;
  if((farEdge-x)*direction<=rules.epsilon)return false;
  if(Math.abs(q.rise??0)>rules.maxSlope*q.w)return false;
  const step=surfaceY(q,x)-level;
  return step>=-rules.stepUp&&step<=rules.stepDown;
 });
}

// Linear ground segments only need collision checks at their actual boundaries.
function followConnectedGround(g,rules,index,fromX,toX){
 const direction=Math.sign(toX-fromX);
 for(let i=0;i<g.plats.length;i++){
  const p=g.plats[index];
  if(toX>=p.x-rules.epsilon&&toX<=p.x+p.w+rules.epsilon)return {index,y:surfaceY(p,toX)};
  const edge=direction>0?p.x+p.w:p.x;
  if(!direction||(edge-fromX)*direction<-rules.seam)return null;
  const next=connectedSurface(g,rules,index,edge,direction);
  if(next<0){
   if((toX-edge)*direction<=rules.seam)return {index,y:surfaceY(p,edge)};
   return {index:-1,y:surfaceY(p,edge),edge,departed:index};
  }
  index=next;
  fromX=edge;
 }
 return null;
}

function sweepArenaLanding(g,f,rules,oldX,oldY,departed){
 let hit=null;
 g.plats.forEach((p,index)=>{
  if(index===departed||f.drop&&!solid(p,index))return;
  const before=g.previousTerrain?.get(p.key)??p;
  // Unclamped lines let us solve for the crossing, then reject points beyond the ledge.
  const height=(q,x)=>q.y+(q.rise??0)*(x-q.x)/q.w;
  const start=oldY-height(before,oldX),end=f.y-height(p,f.x);
  if(start>rules.landing||end<0||end<=start)return;
  const at=clamp(-start/(end-start),0,1);
  const x=oldX+(f.x-oldX)*at;
  const left=before.x+(p.x-before.x)*at,right=before.x+before.w+(p.x+p.w-before.x-before.w)*at;
  if(x<left-rules.seam||x>right+rules.seam)return;
  if(!hit||at<hit.at-1e-7||(Math.abs(at-hit.at)<=1e-7&&surfaceY(p,x)<hit.y)){
   hit={index,at,x,y:surfaceY(p,x)};
  }
 });
 return hit;
}

function physics(g,f){
 const {floorY,edge,endX}=stageBounds(g);
 if(f.ledge)return;
 const old=f.y,oldX=f.x;
 f.x+=f.vx;
 if(f.boss>=0){const p=bossDefinitions[f.boss].edgePadding,floor=g.plats[0];f.x=clamp(f.x,floor.x+p,floor.x+floor.w-p)}
 const fallCap=!f.stun&&f.prev.y!==1?(f.r.traits.fallingSpeedCap??23):23;
 f.vy=Math.min(fallCap,f.vy+(f.vy>0&&!f.stun?(f.r.traits.fallingGravity??.695):.695)*g.rules.gravity);f.y+=f.vy;
 const plat=g.plats[f.ground];
 const crossing=arenas[g.stage].collision;
 let sweepX=oldX,sweepY=old,departed;
 if(crossing&&plat?.key!=null&&Math.abs(old-surfaceY(plat,oldX))<=crossing.contact&&f.vy>=0){
  const support=followConnectedGround(g,crossing,f.ground,oldX,f.x);
  if(support&&support.index>=0){
   f.ground=support.index;f.y=support.y;f.vy=0;return
  }
  if(support){
   sweepX=support.edge;
   sweepY=support.y;
   departed=support.departed;
   const remaining=clamp(Math.abs(f.x-sweepX)/Math.abs(f.x-oldX),0,1);
   f.y=sweepY+f.vy*remaining;
  }
 }else if(plat&&Math.abs(old-surfaceY(plat,oldX))<6&&f.vy>=0){
  let ground=onSpan(plat,f.x)?f.ground:-1,level=ground<0?Infinity:surfaceY(plat,f.x);
  if(solid(plat,f.ground)){
   const stepHeight=4+Math.abs(f.x-oldX)*.55;
   g.plats.forEach((p,i)=>{
    if(i===f.ground||!solid(p,i)||!onSpan(p,f.x))return;
    const y=surfaceY(p,f.x);
    if(y<level&&Math.abs(y-old)<=stepHeight&&Math.abs(surfaceY(p,oldX)-old)<=stepHeight){
     ground=i;level=y;
    }
   });
  }
  if(ground>=0){f.ground=ground;f.y=level;f.vy=0;return}
 }
 if(f.ground>=0){f.coyote=6;f.jumps=1}f.ground=-1;
 if(f.vy>=0||crossing&&g.stage!==0){
 let landing=-1;
 if(crossing){
  const hit=sweepArenaLanding(g,f,crossing,sweepX,sweepY,departed);
  if(hit){
   const support=followConnectedGround(g,crossing,hit.index,hit.x,f.x);
   if(support?.index>=0)landing=support.index;
   else if(support){
    f.y=support.y;
    f.vy=0;
    f.coyote=6;
   }
  }
 }else{
 g.plats.forEach((p,i)=>{
 if(f.drop&&!solid(p,i)||!onSpan(p,f.x)||old>surfaceY(p,oldX)+2||f.y<surfaceY(p,f.x))return;
 if(landing<0||surfaceY(g.plats[landing],f.x)>surfaceY(p,f.x))landing=i
 });
 }
 if(landing>=0){
 f.y=surfaceY(g.plats[landing],f.x);
 if(f.stun>6&&f.vy>13){f.vy*=-.6;f.vx*=.86;f.stun=9;fx(g,f.x,f.y,'impact','#ffe7bb',65);return}
 if(f.vy>6)fx(g,f.x,f.y,'dust','#ffe4b6',65,12);
 f.vy=0;f.ground=landing;f.jumps=0;
 // A Carpenter can stand on constructions, but only a real arena landing or ledge resets recovery.
  const landed=g.plats[landing];
 if(!g.extra.includes(landed))f.r.traits.onArenaRecovery?.(f);
 if(f.landingMove){
  const m=f.landingMove;
  f.landingMove=null;
  if(g.t<m.until&&!f.stun){
   blast(g,f,f.x,f.y+m.offsetY,m.radius,m.damage,m.force);
   fx(g,f.x,f.y+m.offsetY,m.visual,f.r.col,m.radius,19);
  }
 }
 if((!f.r.traits.arenaRecoveryOnly||!g.extra.includes(landed))&&
    !(landed.noOwnerRecovery&&landed.owner===f.i))f.recover=false;
 f.walk=false;f.airDodge=false;f.coyote=0;f.wall=0
 }
 }
 if(!f.stun&&f.ground<0&&!f.wall&&f.prev.y!==1){
  for(const p of recoverySurfaces(g)){
   const direction=f.x<p.x+p.w/2?1:-1;
   const ledgeX=direction===1?p.x:p.x+p.w,ledgeY=surfaceY(p,ledgeX);
   if(Math.abs(f.x-ledgeX)>=29||f.y<=ledgeY||f.y>=ledgeY+102)continue;
   if(crossing&&g.stage!==0&&f.vy<0&&f.vx*direction<=0)continue;
   // Let fighters run off the edge while their momentum carries them away.
   if((f.x-ledgeX)*direction<0&&f.vx*direction<0)continue;
   if(crossing&&connectedSurface(g,crossing,g.plats.indexOf(p),ledgeX,-direction)>=0)continue;
   if(g.plats.some(q=>q!==p&&onSpan(q,ledgeX-direction*19)&&Math.abs(surfaceY(q,ledgeX-direction*19)-ledgeY)<24))continue;
   f.ledge=39;f.ledgeKey=p.key;f.ledgeDir=direction;f.ifr=29;f.vy=f.vx=0;
   f.y=ledgeY+59;f.x=ledgeX-direction*19;f.recover=false;f.airDodge=false;f.r.traits.onArenaRecovery?.(f);
   return
  }
  if(f.rope&&f.vy>0&&f.recover){
   const anchor=recoverySurfaces(g).map(p=>({x:clamp(f.x,p.x+24,p.x+p.w-24),p}))
    .filter(({x,p})=>Math.abs(x-f.x)<220&&f.y-surfaceY(p,x)>40&&f.y-surfaceY(p,x)<235)
    .sort((a,b)=>Math.hypot(a.x-f.x,surfaceY(a.p,a.x)-f.y)-Math.hypot(b.x-f.x,surfaceY(b.p,b.x)-f.y))[0];
   if(anchor){f.rope=false;f.vx=clamp((anchor.x-f.x)*.1,-17,17);f.vy=-19;f.jumps=Math.min(f.jumps,1);
    fx(g,f.x,f.y-32,'rope', '#f1cd99',60,22,1,{x:anchor.x,y:surfaceY(anchor.p,anchor.x)});}
  }
 }
 const water=f.r.traits.waterStep;
 if(water&&!f.walk&&f.y>floorY+water.depth&&f.vy>0&&!f.stun&&
   (water.maxEdgeDistance==null||(f.x<edge&&f.x>=edge-water.maxEdgeDistance)||(f.x>endX&&f.x<=endX+water.maxEdgeDistance))){
 f.walk=true;f.vy=water.lift;f.jumps=water.jumps;f.recover=false;fx(g,f.x,f.y,water.effect??'water','#7cf4ff',126,23)
 }
 if(f.y>floorY+80&&f.y<floorY+156&&f.stun&&((f.x<edge&&f.x>edge-20&&f.vx>0)||(f.x>endX&&f.x<endX+20&&f.vx<0))){f.vx*=-.75;f.vy=-12}
}
function world(g){
 const arena=arenas[g.stage],t=g.t;
 if(g.weather?.cue&&t%g.weather.cycle===0)msg(g,g.weather.cue,g.weather.lead);
 g.slicks=g.slicks?.filter(s=>{
  const p=g.plats.find(p=>p.key===s.key);
  if(t>=s.until||s.key!=null&&!p)return false;
  if(p&&s.key!=null){s.x=p.x+s.offset;s.y=surfaceY(p,s.x)}
  return true
 });
 if(g.rules.hazards){
  const shift=arena.shift;
  if(shift){
   const lead=shift.at-shift.warning;
   if(shift.signals&&t>0&&t<=shift.at&&t%(shift.at/shift.signals)===0){
    msg(g,'Horn '+t/(shift.at/shift.signals)+' of '+shift.signals,90);sound('earth');
   }
   if(t===lead)msg(g,shift.cue,shift.warning);
   if(t===shift.at){
    msg(g,shift.message,shift.duration??120);
    if(shift.sound&&!shift.signals)sound(shift.sound);
    g.shake=['dust','ground','breach','cloud'].includes(shift.effect)?6:0;
   }
  }
  const warning=arena.hazards.warning;
  if(warning&&(warning.at===t||warning.cycle&&t%warning.cycle===warning.trigger)){
   const target=warning.target;
   const x=target.randomFighter?clamp(pick(g.p.filter(alive))?.x||target.fallbackX,target.minX,target.maxX):target.x;
   g.warn={x,until:t+warning.duration,area:warning.area};msg(g,warning.message,warning.duration)
  }
  if(warning&&g.warn?.until===t){
   const {x}=g.warn;g.warn=null;
   if(warning.effect){const e=warning.effect;fx(g,x,e.y,e.kind,e.color,e.size,e.lifetime)}
   if(warning.burst){const b=warning.burst;blast(g,null,x,b.y,b.radius,b.damage,b.force??1,b.lift??.7)}
   for(const p of warning.projectiles??[])shoot(g,null,p.kind,p.x,p.y,p.vx,p.vy,p.damage,p.size,p.lifetime,p.options??{});
   sound(warning.sound)
  }
 }
 if(g.rules.items&&t>=(g.nextItem??390)){
  const spots=arena.itemSpots??[390,720,1050],surfaces=recoverySurfaces(g);
  const valid=spots.filter(x=>surfaces.some(p=>onSpan(p,x)));
  const x=valid.length?pick(valid):g.plats[0].x+g.plats[0].w/2;
  const p=surfaces.filter(p=>onSpan(p,x)).sort((a,b)=>surfaceY(a,x)-surfaceY(b,x))[0];
  g.loot.push({x,y:surfaceY(p,x)-39,key:p.key,offset:x-p.x,k:Math.floor(rand(0,items.length)),t:620});
  g.nextItem=t+Math.floor(rand(480,721));
 }
 let drops=[];g.loot=g.loot.filter(o=>{
 if(o.key!=null){
  const p=g.plats.find(p=>p.key===o.key);
  if(!p)return false;
  o.x=p.x+o.offset;o.y=surfaceY(p,o.x)-39;
 }
 for(const b of g.p)if(alive(b)&&Math.hypot(o.x-b.x,o.y-b.y+43)<57){
 sound('magic');msg(g,items[o.k]+(o.k===8||o.k===10?' · Light to throw':''),90);
 switch(o.k){
 case 0:b.dmg=Math.max(0,b.dmg-30);break;
 case 1:for(let i=0;i<5;i++)after(g,1+i*12,()=>shoot(g,b,6,b.x,b.y-48,b.face*16,0,9,25,72));break;
 case 2:shoot(g,b,4,b.x,b.y-60,16*b.face,0,23,37,75,{spin:true});break;
 case 3:b.barrier=1;break;
 case 4:blast(g,b,b.x,b.y-40,333,17);break;
 case 5:platform(g,b,4,261);break;
 case 6:for(let i of [-1,0,1])drops.push({x:o.x+92*i,y:o.y,k:0,t:330});break;
 case 7:b.boost=540;break;
 case 8:case 10:b.heldItem=o.k;break;
 case 9:b.rope=true;break;
 }
 return false
 }
 return --o.t>0
 });
 g.loot.push(...drops)
}
function knockout(g,f){
 if(f.dashMove){f.dashMove=null;f.dash=0}
 f.landingMove=null;f.stance=0;f.favor=0;f.burn=0;f.pullUntil=0;
 f.r.traits.onKO?.(g,f);
 if(f.r.traits.craftsmanship)f.builds=0;
 if(f.cast)f.cast=null;
 if(f.r.traits.earnedBarrier){f.hitCount=0;f.barrier=0;f.barrierTime=0}
 let a=f.lastHit>0?f.last:null;
 f.falls++;if(a&&a.team!==f.team){a.kos++;a.score+=1;charge(g,a,8);if(f.ultHit===a&&++a.ultKOs>=3)a.triple=true}else f.score--;
 sound('ko');g.shake=13;g.flash=9;
 fx(g,clamp(f.x,58,1382),clamp(f.y,110,686),'ko',colors[f.i],480,46);
 if(!g.train&&(g.rules.type!==1||g.sudden))f.lives--;
 f.out=f.lives<=0;f.spawn=f.out?0:76;
 f.meter*=.75;f.ready=false;f.dmg=g.sudden?300:g.rules.start;f.ultHit=null;f.finishHit=null;f.heldItem=null;f.rope=false
}
function resolveKnockouts(g){
 const eliminated=g.p.filter(f=>alive(f)&&(outsideBlast(f.x,f.y)||healthKO(g,f)));
 for(const f of eliminated){
  const hit=f.finishHit;
  const confirmed=hit&&(healthKO(g,f)?hit.at===g.t:f.stun>0&&g.t-hit.at<=57);
  if(confirmed&&!hit.played){
   f.pendingKO=true;
   showKOImpact(g,hit,healthKO(g,f)?hit.x:f.x,healthKO(g,f)?hit.y:f.y);
  }else if(confirmed&&g.impact)f.pendingKO=true;
  else knockout(g,f);
 }
}
function end(g,winner){g.finish={winner,won:winner===0,draw:winner===-1};g.over=91;g.stop=0;g.cin=null;g.slow=0;sound('confirm')}
function check(g){
 if(g.train)return;
 let teams=[...new Set(g.p.filter(f=>!f.out).map(f=>f.team))];
 if(teams.length<=1){end(g,teams[0]??-1);return}
 if(--g.clock<=0){
 const score=t=>g.p.filter(f=>f.team===t).reduce((v,f)=>v+(g.rules.type===1?f.score:(Number.isFinite(f.lives)?f.lives:-f.falls)*10000-f.dmg),0);
 const top=Math.max(...teams.map(score)),ties=teams.filter(i=>score(i)===top);
 if(ties.length===1||!g.rules.sudden||g.sudden){end(g,ties.length===1?ties[0]:-1);return}
 g.sudden=true;g.clock=3600;g.shots=[];g.events=[];msg(g,'Sudden death',112);sound('voice-sudden');
 for(let f of g.p)if(ties.includes(f.team)&&!f.out){place(g,f,320+f.i*250,true);f.spawn=0;f.dmg=300;f.lives=1}else f.out=true
 }
 if(!g.finalMusic&&(g.clock<=1800||g.p.every(f=>f.lives<=1)&&g.t>560)){g.finalMusic=true;music('final')}
}
function step(g,input){
 if(g.over){g.over--;g.fx=g.fx.filter(o=>++o.age<o.life);return}
 if(g.intro){if(--g.intro===8)sound('voice-begin');return}
 if(g.stop){g.stop--;return}
 if(g.impact){
  g.impact=null;
  for(const f of g.p)if(f.pendingKO){f.pendingKO=false;knockout(g,f)}
  check(g);return
 }
 if(g.cin){if(--g.cin.t<=0){unleash(g,g.cin.f);g.cin=null}return}
 if(g.slow>0&&--g.slow%3)return;
 g.t++;g.shake*=.84;if(g.flash>0)g.flash--;if(g.callT>0)g.callT--;
 terrain(g);world(g);
 const due=g.events.filter(e=>--e.delay<=0);g.events=g.events.filter(e=>e.delay>0);
 for(const e of due)e.fn();
 g.fx=g.fx.filter(o=>++o.age<o.life);
 for(const f of g.p){
 if(f.out)continue;
 if(f.spawn){if(--f.spawn===0)place(g,f,620+f.i*62);continue}
 for(let k of ['stun','ifr','drop','parry','blink','cool','pose','badge','reflect','dodge','boost','wall','ultTime','lastHit','comboT','chainT','coyote'])if(f[k]>0)f[k]--;
 if(f.stance>0)f.stance--;
 if(f.favor>0)f.favor--;
 if(f.landingMove&&g.t>=f.landingMove.until)f.landingMove=null;
 f.r.traits.onTick?.(g,f);
 if(f.intercessionCooldown>0)f.intercessionCooldown--;
 if(f.barrierTime>0&&--f.barrierTime===0){
  if(f.barrier){f.barrier=0;fx(g,f.x,f.y-f.size*.5,(f.r.traits.earnedBarrier?.visual??"mary")+"-shield-fade",f.r.col,f.size*.68,18)}
 }
 if(f.burn>0&&f.burnStart<g.t){f.burn--;f.dmg+=f.burnDamage}
 if(!f.guard)f.shield=Math.min(100,f.shield+.36);
 charge(g,f,g.train&&g.freeMeter&&!f.i&&!f.cool?100:.01);
 let c=Array.isArray(input)?(input[f.i]??(f.boss>=0?bossAI(g,f):cpu(g,f))):f.i===0?input:f.boss>=0?bossAI(g,f):cpu(g,f);
 act(g,f,c);if(g.cin)return;
 melee(g,f);physics(g,f);
 if(f.stun&&g.t%3===0)fx(g,f.x,f.y-55,'smoke',colors[f.i],40,21);
 }
 resolveKnockouts(g);shots(g);resolveKnockouts(g);if(!g.impact)check(g)
}

