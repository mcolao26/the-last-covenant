'use strict';
const davidVisuals=fighterCombatVisuals({
 ink:'#d9fb92',grab:[8,0],angles:[.68,-.42,.24,-.81],
 weapon(x,y,d,a,h){
  const xx=x+Math.cos(a)*d*h*.56,yy=y+Math.sin(a)*h*.56;
  const curl=h*.21;
  line(x,y,xx+d*curl,yy-curl,'#e0b783',3);
  line(x,y,xx-d*curl,yy+curl,'#e0b783',3);
  poly([xx+d*curl,yy-curl,xx+8,yy+6,xx-d*curl,yy+curl,xx-8,yy-5],'#685637','#e7cf91',2);
 },
 emblem(x,y,r,d,t){
  circle(x,y,r*.26,'#f3ffcc','#abd373',2);
  line(x-r*.85,y+t%5,x-r*.32,y,'#d5ffad',3);
 },
 detail(g,f,x,y,h){
  for(let i=0;i<(f.shots??0);i++)circle(x+(i-1.5)*12,y-h*.60,3,i===3?'#fff1ac':'#bbe989');
  if(f.shots===4)star(x,y-h*.70,9,'#fff1ac');
 },
 projectile(o){
  const color=o.visual==='david-aimed'||o.ult?'#fff3ab':'#d4eeab';
  line(o.x-o.vx*2.6,o.y-o.vy*2.6,o.x,o.y,color+'90',o.size*.37);
  prop(6,o.x,o.y,o.size*2,o.size*1.24,Math.sign(o.vx),o.age*.27);
  return true;
 }
});
