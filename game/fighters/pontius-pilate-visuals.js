'use strict';
const pilateVisuals=fighterCombatVisuals({
 key:'pilate',ink:'#ffb072',angles:[.28,-.28,.17,-.49],
 weapon(x,y,d,angle,length,col){
  const [tipX,tipY]=weaponLine(x,y,d,angle,length,col,5);
  poly([tipX+d*14,tipY,tipX-d*6,tipY-6,tipX-d*6,tipY+6],'#fff0bf');
 },
 emblem(x,y,r,d){
  poly([x-r*.64,y-r*.72,x+r*.64,y-r*.72,x+r*.53,y+r*.34,x,y+r*.84,x-r*.53,y+r*.34],'#9b3026','#ffcc8c',3);
  gem(x,y,r*.25,'#ffd190');
  line(x-d*r*.38,y-r*.35,x+d*r*.38,y-r*.35,'#ffcc8c',2);
 },
 detail(g,f,x,y,h,d){
  if(f.stance>0)circle(x,y,h*.66,'#ffe2b320','#fff2bc',3);
  if(f.favor>0)gem(x,y-h*.58,9,'#ffcc8c');
  if(f.dash>0)prop(5,x+d*h*.42,y,h*.65,h*.72,d);
 },
 projectile(o){
  if(o.visual!=='pilate-formation')return false;
  for(let i=0;i<3;i++)prop(5,o.x+(i-1)*o.size*.52,o.y+(i%2)*10,o.size*.95,o.size*1.32,Math.sign(o.vx));
  return true;
 }
});
