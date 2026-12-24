'use strict';
const dreamerVisuals=fighterCombatVisuals({
 ink:'#e1b7ff',grab:[17,-1.2],angles:[.25,-.71,.33,-.29],
 weapon(x,y,d,a,h,col){
  const xx=x+Math.cos(a)*d*h*.49,yy=y+Math.sin(a)*h*.49;
  poly([x,y-6,xx-d*11,yy-11,xx,yy-2,xx-d*3,yy+9,x-d*9,y+18],'#975dca','#e1b7ff',2);
  gem(xx,yy,6,col);
 },
 emblem(x,y,r,d,t){
  for(let i=0;i<3;i++)star(x+(i-1)*r*.55,y+Math.sin(t*.25+i)*r*.24,r*.24,'#f1dcff',4,t*.08);
 },
 cast(g,f,p,index){
  if(index!==1)return;
  const x=clamp(f.cast.x+f.cast.d*144,-32,1472);
  circle(x,f.y-55,77,'#c990ff15','#ddaaff',2+p*2);
  ct.save();ct.globalAlpha*=.33;sprite(f.id,1,x,f.y,f.size,f.cast.d,f.skin);ct.restore();
 },
 cues(o){
  if(o.kind!=='dreamer-decoy')return false;
  ct.save();ct.globalAlpha*=.36*(1-o.age/o.life);
  sprite(o.extra,0,o.x,o.y+55,o.size,o.d);ct.restore();return true;
 },
 projectile(o){
  if(o.kind==='clone'){
   ct.save();ct.globalAlpha*=o.visual==='dreamer-echo'?.42:.68;
   sprite(12,1,o.x,o.y+49,o.size*2.52,Math.sign(o.vx)||o.f.face,o.f.skin);
   ct.restore();
   circle(o.x,o.y,o.size*.78,null,'#c789ff77',2);
  }else{
   prop(11,o.x,o.y,o.size*2,o.size*1.84,Math.sign(o.vx)||1,o.age*.11);
   glow(o.x,o.y,o.size*.85,'#e1beff',.47);
  }
  return true;
 }
});
