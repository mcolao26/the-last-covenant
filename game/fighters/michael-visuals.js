'use strict';
const michaelVisuals=fighterCombatVisuals({
 ink:'#ffe2a3',grab:[-21,1.2],angles:[.52,-.55,.32,-.88],
 weapon(x,y,d,a,h,col){
  const [xx,yy]=weaponLine(x,y,d,a,h*.90,'#fff3c4',8);
  const guardX=x+Math.cos(a)*h*.10*d,guardY=y+Math.sin(a)*h*.10;
  line(guardX-Math.sin(a)*9,guardY+Math.cos(a)*9,guardX+Math.sin(a)*9,guardY-Math.cos(a)*9,col,5);
  gem(xx,yy,5,'#ffffff');
 },
 emblem(x,y,r,d,t){
  for(const sign of [-1,1]){
   for(let i=0;i<5;i++)line(x,y+i*r*.06,x+sign*(r*.75-i*r*.12),y-r*.6+i*r*.27,'#fff0b9',4);
  }
 },
 detail(g,f,x,y,h,d,t){
  if(f.dash||f.ground<0&&f.jumps===3){
   for(let i=0;i<5;i++)line(x-d*h*.20,y+i*7,x-d*(h*.34+i*5),y-i*6,'#fff0bca0',3);
  }
  if(f.landingMove){
   const floor=g.plats.filter(p=>p.y>=f.y-2&&p.x-6<=x&&x<=p.x+p.w+6).sort((a,b)=>a.y-b.y)[0];
   if(floor)fighterWarning({x,y:floor.y-50,size:105,col:'#ffe0a0',age:18-(f.landingMove.until-g.t),life:18});
  }
 },
 projectile(o){
  prop(13,o.x,o.y,o.size*1.63,o.size*2.37,1);
  line(o.x,o.y-o.size*1.9,o.x,o.y-o.size*.49,'#ffecb3a0',5);
  return true;
 }
});
