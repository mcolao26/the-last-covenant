'use strict';
// Simulation units are 1/60 second. All damage and collision decisions live here.
const clamp=(n,min,max)=>Math.max(min,Math.min(n,max)),pick=a=>a[Math.floor(Math.random()*a.length)],rand=(a,b)=>a+(b-a)*Math.random();
// Recovery and ledge logic uses the arena's base floor geometry (before motion).
function stageBounds(g){const p=arenas[g.stage].floor;return {floorY:p.y,edge:p.x,endX:p.x+p.width}}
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
 const {floorY,edge,endX}=stageBounds(g);
 if(first)x=clamp(x,edge,endX);
 Object.assign(f,{x,y:first?floorY:208,vx:0,vy:0,face:x<720?1:-1,stun:0,ifr:first?0:112,blink:0,cool:0,shield:100,guard:0,drop:0,wall:0,ledge:0,recover:false,jumps:0,walk:false,attack:null,grabbed:null,hold:0,boost:0,parry:0,reflect:0,dodge:0,ultTime:0,burn:0,barrier:0,last:null,lastHit:0,ground:first?0:-1,airDodge:false,flying:0,prev:{},counter:0,charge:0,specialName:'',badge:0,water:0})
}
function makeMatch(mode,stage,ids,levels,rules,boss=-1,wave=1){
 const train=mode===4;
 const g={mode,stage,boss,wave,train,rules:{...rules},cpuMode:0,boxes:false,freeMeter:train,p:[],t:0,intro:train?54:159,stop:0,shake:0,flash:0,shots:[],fx:[],events:[],extra:[],loot:[],warn:null,plats:[],cin:null,slow:0,over:0,finish:null,sudden:false,clock:rules.time*3600||Infinity,callout:'',callT:0,finalMusic:false};
 const spots=[[420,1020],[330,1110,720],[330,1110,590,850]];
 ids.forEach((id,i)=>{let f=fighter(id,i,levels[i],rules.team===1?i%2:rules.team===2?Number(i!==0):i,g,i?boss:-1);place(g,f,spots[ids.length-2][i],true);if(train)f.meter=100;g.p.push(f)});
 terrain(g);return g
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
 const arena=arenas[g.stage],t=g.t,h=g.rules.hazards;
 const offset=p=>h&&p.motion?Math.sin(t*p.motion.frequency+p.motion.phase)*p.motion.amplitude:0;
 const platform=p=>({x:p.x,y:p.y+offset(p),w:p.width,tile:p.tile??arena.tile});
 g.plats=[platform(arena.floor)];
 if(!(h&&arena.hazards.collapse&&t>=arena.hazards.collapse.at)){
  for(const p of arena.platforms){
   if(h&&p.visibility&&t%p.visibility.cycle<p.visibility.visibleFrom)continue;
   g.plats.push(platform(p));
  }
 }
 g.extra=g.extra.filter(p=>p.expiresAt!=null?(p.ttl=p.expiresAt-g.t)>0:--p.ttl>0);g.plats.push(...g.extra)
}
const alive=f=>!f.out&&!f.spawn;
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
const riposteKind=kind=>kind==='riposte';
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
 const grab=kind==='grab',ultimate=kind==='ult',c=f?.r.col||'#ffdb88';
 const group=options.group;
 if(group&&(group.hits.get(b)??0)>=group.limit)return false;
 const hostile=!!f&&f.team!==b.team;
 const stance=b.stance>0&&b.r.traits.stance;
 if(stance&&hostile&&!grab&&!riposteKind(kind)&&!ultimate&&!projectile&&withinRange(f,b,stance.range)){
  consumeStance(g,b);
  if(stance.ifr)b.ifr=stance.ifr;
  if(stance.stun)f.stun=Math.max(f.stun,stance.stun);
  if(stance.damage)harm(g,b,f,stance.damage,-dir,stance.lift,stance.force,'riposte');
  return false;
 }
 const riposte=riposteKind(kind);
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
 if(f?.r.traits.stunnedHitCharge&&b.stun>0)charge(g,f,f.r.traits.stunnedHitCharge);
 if(hostile&&kind==='spell'&&f.r.traits.burn){
  const burn=f.r.traits.burn;
  b.burn=burn.frames;b.burnStart=g.t;b.burnDamage=burn.damage;
 }
 b.dmg+=damage;b.peak=Math.max(b.peak,b.dmg);
 if(f){b.last=f;b.lastHit=420;f.total+=damage;f.combo=f.comboT?f.combo+1:1;f.best=Math.max(f.best,f.combo);f.comboT=50;
 charge(g,f,damage*.30);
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
 if(strength>23&&b.lives===1&&b.boss<0){g.slow=16;g.focus=[b.x,b.y-60];g.flash=6}
 if(ultimate)b.ultHit=f;
 else b.ultHit=null;
 if(hostile)options.onHit?.(g,f,b,{armored,kind,projectile});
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
 const {floorY,edge,endX}=stageBounds(g);
 const n=f.lv,off=f.x<edge||f.x>endX;
 if(off||f.ledge){
  let c={x:f.x<720?1:-1,y:0};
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
 const tap=k=>c[k]&&!f.prev[k];
 if(f.ledge){
  if(--f.ledge===0||c.jump||x||c.light){f.vy=-15;f.ground=-1;f.vx=f.x<720?6:-6;f.ledge=0;f.jumps=1;f.wall=55}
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
 else if(c.light)attack(g,f,'light',x,y);
 else if(c.heavy){f.hold=1;f.aim=y;if(x)f.face=x}
 }
 if(tap('jump')&&!f.guard&&!f.hold&&!f.ultTime&&f.cool<23){
   if(y>0&&f.ground>0){f.drop=14;f.ground=-1;f.vy=3}
   else if(ground||f.coyote||f.jumps<(f.r.traits.maxJumps??2)){
   if(ground||f.coyote)f.jumps=0;
   f.jumps++;f.ground=-1;f.coyote=0;
   f.vy=-(f.jumps===1?17.8:16.3)*Math.sqrt(g.rules.gravity);fx(g,f.x,f.y,'dust','#ffecca',54,13);sound('jump')}
 }
 if(y>0&&f.ground>0&&!c.special&&!c.light&&!c.heavy&&!f.hold&&!f.attack){f.drop=12;f.ground=-1;f.vy=3}
 if(x&&!f.hold&&!f.attack&&!f.pose)f.face=x
 }
 const committed=!!f.dashMove;
 if(committed){
  const m=f.dashMove;
  if(m.age===m.pulse)blast(g,f,f.x+m.offsetX*m.d,f.y+m.offsetY,m.radius,m.damage,m.force,.7,'spell',m);
  m.age++;
  if(--f.dash===0)f.dashMove=null;
 }else if(f.dash>0){f.dash--;const h=f.r.dashHit??{interval:4,offsetX:34,offsetY:-54,radius:63,damage:9,force:.94};if(f.dash%h.interval===0)blast(g,f,f.x+h.offsetX*f.face,f.y+h.offsetY,h.radius,h.damage,h.force)}
 let max=4.6+f.r.stats[1]*.54;
 if(!f.dodge&&!f.dash&&!committed&&!f.stun&&!f.ledge){
 const accel=ground?.27:(f.r.traits.airAcceleration??.105);
 if(!f.ultTime||f.r.traits.moveDuringUltimate)f.vx+=((f.guard||f.hold?0:x)*max-f.vx)*accel;
 else f.vx*=.91;
 if(y>0&&f.vy>0)f.vy+=.94
 }else if(f.stun){f.vx=f.vx*.977+x*.092;f.vy+=y*.059}
 f.prev=c;
}
function physics(g,f){
 const {floorY,edge,endX}=stageBounds(g);
 if(f.ledge)return;
 let old=f.y;
 f.x+=f.vx;
 if(f.boss>=0){const p=bossDefinitions[f.boss].edgePadding;f.x=clamp(f.x,edge+p,endX-p)}
 const fallCap=!f.stun&&f.prev.y!==1?(f.r.traits.fallingSpeedCap??23):23;
 f.vy=Math.min(fallCap,f.vy+(f.vy>0&&!f.stun?(f.r.traits.fallingGravity??.695):.695)*g.rules.gravity);f.y+=f.vy;
 const plat=g.plats[f.ground];
 if(plat&&Math.abs(old-plat.y)<6&&f.x>=plat.x-6&&f.x<=plat.x+plat.w+6&&f.vy>=0){f.y=plat.y;f.vy=0;return}
 if(f.ground>=0){f.coyote=6;f.jumps=1}f.ground=-1;
 if(f.vy>=0){
 let landing=-1;
 g.plats.forEach((p,i)=>{
 if((f.drop&&i)||f.x<p.x-6||f.x>p.x+p.w+6||old>p.y+2||f.y<p.y)return;
 if(landing<0||g.plats[landing].y>p.y)landing=i
 });
 if(landing>=0){
 f.y=g.plats[landing].y;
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
 if(f.y>floorY&&f.y<floorY+102&&!f.stun&&f.ground<0&&!f.wall&&(Math.abs(f.x-edge)<29||Math.abs(f.x-endX)<29)&&f.prev.y!==1){
 f.ledge=39;f.ifr=29;f.vy=f.vx=0;f.y=floorY+59;f.x=f.x<720?edge-19:endX+19;f.recover=false;f.airDodge=false;f.r.traits.onArenaRecovery?.(f)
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
 if(g.rules.hazards){
  const collapse=arena.hazards.collapse;
  if(collapse&&t%collapse.interval===0&&t<=collapse.at){
   msg(g,t===collapse.at?collapse.message:collapse.warningPrefix+t/collapse.interval+' of '+collapse.count);
   sound(collapse.sound);g.shake=collapse.shake;
   if(t===collapse.at)for(const p of arena.platforms){
    const e=collapse.effect;fx(g,p.x+e.offsetX,p.y,e.kind,e.color,e.size,e.lifetime)
   }
  }
  const warning=arena.hazards.warning;
  if(warning&&t%warning.cycle===warning.trigger){
   const target=warning.target;
   const x=target.randomFighter?clamp(pick(g.p.filter(alive))?.x||target.fallbackX,target.minX,target.maxX):target.x;
   g.warn={x,until:t+warning.duration};msg(g,warning.message,warning.duration)
  }
  if(warning&&g.warn?.until===t){
   const {x}=g.warn;g.warn=null;
   if(warning.effect){const e=warning.effect;fx(g,x,e.y,e.kind,e.color,e.size,e.lifetime)}
   if(warning.burst){const b=warning.burst;blast(g,null,x,b.y,b.radius,b.damage,b.force??1,b.lift??.7)}
   for(const p of warning.projectiles??[])shoot(g,null,p.kind,p.x,p.y,p.vx,p.vy,p.damage,p.size,p.lifetime,p.options??{});
   sound(warning.sound)
  }
 }
 if(g.rules.items&&t%568===255){let p=pick(g.plats);g.loot.push({x:p.x+rand(45,p.w-45),y:p.y-39,k:Math.floor(rand(0,8)),t:780})}
 let drops=[];g.loot=g.loot.filter(o=>{
 for(const b of g.p)if(alive(b)&&Math.hypot(o.x-b.x,o.y-b.y+43)<57){
 sound('magic');msg(g,items[o.k],48);
 switch(o.k){
 case 0:b.dmg=Math.max(0,b.dmg-30);break;
 case 1:for(let i=0;i<5;i++)after(g,1+i*12,()=>shoot(g,b,6,b.x,b.y-48,b.face*16,0,9,25,72));break;
 case 2:shoot(g,b,4,b.x,b.y-60,16*b.face,0,23,37,75,{spin:true});break;
 case 3:b.barrier=1;break;
 case 4:blast(g,b,b.x,b.y-40,333,17);break;
 case 5:platform(g,b,4,261);break;
 case 6:for(let i of [-1,0,1])drops.push({x:o.x+92*i,y:o.y,k:0,t:330});break;
 case 7:b.boost=540;break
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
 f.meter*=.75;f.ready=false;f.dmg=g.sudden?300:g.rules.start;f.ultHit=null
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
 if(f.x<-64||f.x>1504||f.y>880||f.y<-130||(((g.rules.type===2&&!g.sudden)||f.boss>=0)&&f.dmg>=f.hp))knockout(g,f)
 }
 shots(g);check(g)
}

