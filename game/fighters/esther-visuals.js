'use strict';
const estherVisuals=fighterCombatVisuals({
 ink:'#ffbce8',grab:[-12,-0.7],angles:[.86,-.43,.20,-.59],
 weapon(x,y,d,a,h,col){
  const [xx,yy]=weaponLine(x,y,d,a,h*.70,'#e7bb74',5);
  gem(xx,yy,10,col);circle(xx,yy,14,null,'#f8d18a',2);
 },
 emblem(x,y,r,d,t){
  gem(x,y,r*.51,'#ffc6ed');
  for(const sign of [-1,1])circle(x+sign*r*.52,y-r*.12,r*.11,'#fff1b6');
  line(x-r*.62,y+r*.29,x+r*.62,y+r*.29,'#fdd385',3);
 },
 detail(g,f,x,y,h,d,t){
  if(f.stance>0){
   poly([x+d*h*.15,y-14,x+d*h*.46,y-22,x+d*h*.51,y+6,x+d*h*.47,y+22],
    '#ffc1e654','#ffe3f4',3);
   circle(x,y,h*.63,'#ffc6ed17','#ffe3f4',2);
  }
  if(f.favor>0)gem(x,y-h*.59,8+Math.sin(t*.25)*1.6,'#ffdb95');
 },
 projectile(o){
  const d=Math.sign(o.vx);
  prop(12,o.x,o.y,o.size*2,o.size*1.65,d);
  line(o.x-d*o.size*.8,o.y-o.size*.55,o.x+d*o.size*.77,o.y-o.size*.55,'#ffd9f1',3);
  return true;
 }
});
