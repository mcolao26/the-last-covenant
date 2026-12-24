'use strict';
const peterVisuals=fighterCombatVisuals({
 ink:'#91ddff',grab:[1,1.1],angles:[.51,-.58,.20,-.81],
 weapon(x,y,d,a,h,col){
  const [xx,yy]=weaponLine(x,y,d,a,h*.70,col,5);
  poly([xx-d*8,yy+8,xx+d*18,yy-3,xx+d*23,yy-13,xx+d*3,yy-12,xx-d*10,yy-3],'#d5f2ff','#345282',2);
 },
 emblem(x,y,r,d,t){
  prop(10,x,y,r*1.8,r*1.30,d,t*.023);
 },
 detail(g,f,x,y,h,d,t){
  if(f.hold||f.cast)circle(x-d*h*.23,y+h*.21,13+Math.sin(t*.2)*2,null,'#c9ebfa',3);
 },
 cues(o){
  if(o.kind!=='peter-resist'&&o.kind!=='peter-cut')return false;
  const fade=1-o.age/o.life;
  ct.save();ct.globalAlpha*=fade;
  if(o.kind==='peter-resist')circle(o.x,o.y,o.size,null,'#e2f4ff',3);
  else{ct.beginPath();ct.arc(o.x,o.y,o.size,-2,.55);ct.strokeStyle='#a7e7ff';ct.lineWidth=4;ct.stroke()}
  ct.restore();return true;
 },
 projectile(o){
  const d=Math.sign(o.vx)||1;
  if(o.kind===10)prop(10,o.x,o.y,o.size*2,o.size*1.38,d,o.age*.04);
  else{
   line(o.f.x,o.f.y-54,o.x,o.y,'#d8ffff',3);
   ct.beginPath();ct.arc(o.x,o.y,o.size*.7,-.8,3.6);
   ct.strokeStyle='#e0f9ff';ct.lineWidth=5;ct.stroke();
  }
  return true;
 }
});
