'use strict';
// Drawing helpers for fighter-owned equipment, telegraphs and projectile skins.
function fighterWarning(o){
 const {x,y,size:r,col:c,life,age,extra,d}=o;
 const progress=clamp(age/life,0,1),stroke=2+progress*2;
 ct.save();
 if(age<(extra?.dimUntil??0))ct.globalAlpha*=.45;
 if(extra?.from!=null){
  box(extra.from,y-r,extra.to-extra.from,r*2,c+'18');
  line(extra.from,y-r,extra.to,y-r,c+'a0',stroke);
  line(extra.from,y+r,extra.to,y+r,c+'a0',stroke);
 }else if(extra?.height!=null){
  box(x-r,y-extra.height,r*2,extra.height,c+'23');
  line(x-r,y,x+r,y,c,stroke);
  line(x-r,y-extra.height,x-r,y,c+'88',2);
  line(x+r,y-extra.height,x+r,y,c+'88',2);
 }else if(extra?.length!=null){
  poly([x,y-r*.35,x+d*extra.length,y-r,x+d*extra.length,y+r,x,y+r*.35],c+'23',c+'bb',stroke);
 }else{
  circle(x,y,r,c+'18',c+'c0',stroke);
  circle(x,y,r*(1-progress),null,c+'64',2);
 }
 ct.restore();
}
function weaponLine(x,y,d,angle,length,col,width=5){
 const dx=Math.cos(angle)*length*d,dy=Math.sin(angle)*length;
 line(x-dx*.30,y-dy*.30,x+dx*.70,y+dy*.70,'#211828',width+3);
 line(x-dx*.30,y-dy*.30,x+dx*.70,y+dy*.70,col,width);
 return [x+dx*.70,y+dy*.70];
}
function fighterCombatVisuals(style){
 const {ink,weapon,detail,projectile,ground,cast,cues,emblem,angles,grab=[0,0]}=style;
 return {
  fighter(g,f){
   if(f.boss>=0)return;
   const motion=prefs.motion?g.t:0,attack=f.attack;
   const d=attack?.d??f.cast?.d??f.face;
   const h=f.size,x=f.x,y=f.y-h*.53;
   detail?.(g,f,x,y,h,d,motion);
   if(f.stun||f.dodge)return;
   if(attack?.type==='grab'){
    const reach=clamp(attack.age/attack.start,0,1)*attack.reach*.63;
    const yy=y+(attack.y===1?24:attack.y===-1?-28:grab[0]);
    const handX=x+d*reach,handY=yy+Math.max(0,attack.age-attack.start)*grab[1];
    line(x+d*h*.14,y+7,handX,handY,ink,7);
    if(grab[1]>0)line(x-d*h*.12,y+12,handX,handY,ink,5);
    ct.beginPath();ct.arc(handX,handY,8,-1.18,1.95);
    ct.strokeStyle=ink;ct.lineWidth=3;ct.stroke();
    return;
   }
   let angle=angles[0],extent=.75;
   if(attack){
    const active=attack.age>=attack.start;
    const progress=active?(attack.age-attack.start)/(attack.span+1):attack.age/attack.start;
    const aim=attack.y===-1?-1.2:attack.y===1?(attack.air?1.13:.63):angles[(f.step??0)+1];
    angle=aim+(active?1.05*progress:-.9*(1-progress));
    if(attack.type==='heavy'){angle-=.4;extent=1.05}
    else if(attack.air){angle+=.2;extent=.91}
   }else if(f.cast){
    const p=clamp((g.t-f.cast.start)/f.cast.duration,0,1);
    const index=Object.values(f.r.specials).findIndex(move=>move.name===f.cast.name);
    angle=angles[0]-(1-p)*1.2;
    if(index>=0)emblem?.(x+d*(24+p*15),y,h*(.17+p*.12),d,motion);
    cast?.(g,f,p,index);
   }else if(f.hold){
    angle=angles[0]-1.1;extent=1;
    glow(x+d*20,y,22+f.hold*.38,ink,.46);
   }else if(f.badge>0&&f.pose>0){
    const progress=1-f.pose/(Object.values(f.r.specials).find(move=>move.name===f.specialName)?.poseFrames??17);
    angle=angles[2]+clamp(progress,0,1)*.6;
    if(f.specialName===f.r.moves[2])emblem?.(x,y+h*.63,h*.30,d,motion);
   }else{
    angle+=Math.sin(motion*.12)*.08;
    if(Math.abs(f.vx)>2.9)angle+=Math.sin(motion*.22)*.16;
   }
   weapon(x+d*h*.13,y+5,d,angle,h*extent,ink);
  },
  ground,
  projectile(o){return projectile?.(o)??false},
  effect(o){
   if(o.kind.endsWith('-warning')||o.kind.endsWith('-lane')){
    fighterWarning(o);return true;
   }
   if(cues?.(o))return true;
   ct.save();ct.globalAlpha*=clamp(1-o.age/o.life,0,1);
   emblem?.(o.x,o.y,o.size*(.55+.45*o.age/o.life),o.d,o.age);
   ct.restore();return true;
  },
  cinematic(g,f,p){
   const r=68+p*85;
   circle(720,394,r,null,ink+'80',3);
   emblem?.(720,394,r,f.face,g.cin.t);
  }
 };
}
