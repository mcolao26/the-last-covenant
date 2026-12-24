'use strict';
const noahVisuals=Object.assign(fighterCombatVisuals({
 ink:'#a4f9ed',grab:[12,0.7],angles:[.86,-.36,.55,-.52],
 weapon(x,y,d,a,h,col){
  const [xx,yy]=weaponLine(x,y,d,a,h,col,6);
  poly([xx,yy-10,xx+d*15,yy-7,xx+d*18,yy+5,xx,yy+11,xx-d*7,yy],'#875d43','#abe5c9',2);
 },
 emblem(x,y,r,d,t){
  prop(15,x,y,r*2,r*.80,d);
  for(let i=0;i<5;i++)circle(x+(i-2)*r*.28,y-Math.sin(i+t*.2)*r*.22,r*.06,'#dffff4');
 },
 detail(g,f,x,y,h){
  for(let i=0;i<1+(f.charges??0);i++)circle(x+(i-.5)*14,y-h*.58,5,'#adfee8','#3d8b8a',2);
 },
 projectile(o){
  if(o.visual==='noah-blocker')return true;
  const d=Math.sign(o.vx)||1;
  const ratio=o.kind===7?.73:o.kind===8?.91:.78;
  prop(o.kind,o.x,o.y+(prefs.motion?Math.sin(o.age*.35)*4:0),o.size*2,o.size*2*ratio,d);
  if(o.visual==='noah-partner')circle(o.x,o.y-o.size*.57,7,'#fff2ad');
  return true;
 }
}),{
 platform(g,p){
  const {x,y,w,durability}=p;
  box(x,y,w,20,'#284f55');
  for(let i=0;i<6;i++)box(x+i*w/6+2,y+3,w/6-4,16,'#58938d');
  line(x,y,x+w,y,'#affff0',3);
  for(let i=0;i<durability;i++)gem(x+w/2+(i-.5)*22,y+24,7,'#adfff4');
  return true;
 }
});
