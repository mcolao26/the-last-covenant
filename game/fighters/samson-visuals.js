'use strict';
const samsonVisuals=fighterCombatVisuals({
 ink:'#ffb08b',grab:[-14,1.4],angles:[.32,-.70,.48,-.26],
 weapon(x,y,d,a,h,col){
  const [xx,yy]=weaponLine(x,y,d,a,h*.77,col,9);
  poly([xx-d*13,yy-10,xx+d*14,yy-8,xx+d*25,yy+3,xx+d*8,yy+13,xx-d*15,yy+7],
    '#f6dbad','#61473d',2);
  for(let i=0;i<3;i++)line(xx+d*i*7,yy+2,xx+d*i*7,yy+9,'#997251',2);
 },
 emblem(x,y,r,d){
  for(let i=0;i<5;i++)line(x,y+r*.44,x+d*(i-2)*r*.40,y-r*(i%2?.3:.58),'#ffd19c',4);
 },
 detail(g,f,x,y,h,d){
  if(f.dmg>=90)glow(x+d*h*.28,y+10,18+Math.min(f.dmg,162)*.13,'#ffac72',.44);
 },
 cast(g,f,p,index){
  if(index===3)circle(f.x,f.y-48,110,'#e39a7422','#ffbc8d',2+p*2);
 },
 projectile(o){
  if(o.visual==='samson-grip'){
   line(o.f.x,o.f.y-55,o.x,o.y,'#f1b38b',4);
   circle(o.x,o.y,o.size*.7,'#cc735155','#ffe2a0',3);
  }else prop(o.kind,o.x,o.y,o.size*2,o.size*(o.kind===14?3.3:1.02),1);
  return true;
 }
});
