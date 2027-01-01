'use strict';
// Opt-in local mirror matches only. No fields are added to normal room fighters.
const mosesLab={
 shake:.32,flash:true,particles:1,sound(){},
 reset(f){
  f.step=f.chainT=0;
  f.swing=f.hitPose=f.nextLight=f.touchdown=null;
  f.lightHeld=false;
 },
 reaction(g,f,power,dir,up){
  this.reset(f);
  f.hitPose={at:g.t,air:f.ground<0,power,dir,up};
 },
 input(g,f,c){
  const pressed=c.lightTap||c.light&&!f.lightHeld;
  f.lightHeld=!!c.light;
  const blocked=f.stun||f.dodge||f.ultTime||f.hold||f.ledge||c.guard||c.grab||c.special||c.heavy||c.ult;
  if(blocked){
   f.nextLight=null;
   if(!f.cool||f.stun)f.chainT=0;
  }else if(pressed&&f.cool<=14){
   const x=c.x||0,y=c.y||0;
   if(x||y||!f.nextLight)f.nextLight={x,y};
  }
  // The engine decrements cooldown before this hook. Never cancel recovery.
  if(!f.cool&&f.nextLight){
   const q=f.nextLight;f.nextLight=null;
   if(q.y||q.x||f.ground<0)f.chainT=0;
   return {...c,...q,light:true};
  }
  return {...c,light:false};
 },
 strike(g,f,x,amount){
  const a=f.attack;
  if(a.type==='grab')sound(f.r.meleeSound);
  const neutral=a.type==='light'&&!x&&!a.y&&!a.air;
  if(!neutral||f.step===2)f.chainT=0;
  if(neutral)a.start+=f.step;
  f.swing={...a,at:g.t,duration:f.cool,step:f.step,side:!!x,amount};
 },
 usesRig(f){return f.id===1&&f.boss<0},
 channeling(f){
  const {side,up,down}=f.r.specials;
  if(f.ultTime)return true;
  if(!f.cool||!f.badge||f.stun||f.attack||f.hold||f.dodge)return false;
  // Both counters start together. A different cooldown after an interruption
  // must never revive the previous cast.
  const elapsed=40-f.badge;
  const active=(move,length)=>f.specialName===move.name&&elapsed<length&&move.cooldown-f.cool===elapsed;
  return active(side,32)||active(up,21)||active(down,23);
 }
};
