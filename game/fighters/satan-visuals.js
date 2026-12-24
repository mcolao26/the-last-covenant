'use strict';
const satanVisuals=fighterCombatVisuals({
 ink:'#ff8c9e',grab:[7,1.6],angles:[.36,-.79,.32,-.52],
 weapon(x,y,d,a,h,col){
  const xx=x+d*Math.cos(a)*h*.50,yy=y+Math.sin(a)*h*.50;
  for(let i=0;i<3;i++)line(x,y+i*7,xx+d*i*3,yy+i*8,col,4);
  circle(x,y+8,10,'#64182b','#ff879e',2);
 },
 emblem(x,y,r,d,t){
  poly([x-r*.80,y+r*.12,x-r*.34,y-r*.58,x-r*.12,y-r*.23,x+r*.12,y-r*.23,
    x+r*.34,y-r*.58,x+r*.80,y+r*.12,x,y+r*.55],'#751737','#ff97ab',3);
 },
 detail(g,f,x,y,h,d,t){
  if(Math.abs(f.vx)>4)line(x-d*h*.25,y+h*.27,x-d*h*.69,y+h*.38+Math.sin(t*.2)*8,'#ff638a90',3);
 },
 cast(g,f,p,index){
  if(index===1)circle(clamp(f.x+f.cast.d*116,-32,1472),f.y-55,71,'#ff52631a','#ff8aa2',2+p*2);
 },
 cues(o){
  if(o.kind!=='satan-dragon')return false;
  ct.save();ct.globalAlpha*=Math.min(1,(1-o.age/o.life)*2);
  bossSprite(2,o.x,o.y+o.size*.40,o.size,o.size,o.d);
  ct.restore();return true;
 },
 projectile(o){
  const d=Math.sign(o.vx);
  if(o.visual==='satan-fang')prop(1,o.x,o.y,o.size*2,o.size*1.45,d);
  else for(let i=5;i>=0;i--)circle(o.x-d*i*o.size*.23,o.y+Math.sin(i+o.age*.4)*i*2,
    o.size*(.75-i*.069),i%2?'#e24c5599':'#ff5877b0');
  return true;
 }
});
