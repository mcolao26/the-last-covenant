'use strict';
const elijahVisuals=fighterCombatVisuals({
 ink:'#ffb37f',grab:[-7,0.5],angles:[.63,-.42,-.11,.48],
 weapon(x,y,d,a,h,col){
  const [xx,yy]=weaponLine(x,y,d,a,h*.89,col,5);
  star(xx,yy,10,'#ffda8b',5,a);
 },
 emblem(x,y,r,d,t){
  for(let i=0;i<4;i++){
   const q=i*r*.22;
   circle(x+Math.sin(t*.17+i)*r*.31,y-q,r*.27-i*r*.036,i%2?'#f9814c':'#ffe293');
  }
 },
 detail(g,f,x,y,h,d,t){
  if(Math.abs(f.vx)>3)circle(x-d*h*.32,f.y-10,6+Math.sin(t*.27)*2,'#ffbd65');
 },
 cast(g,f,p,index){
  if(index===1)fighterWarning({x:f.cast.x+f.cast.d*220,y:f.cast.y,size:95,col:'#fff5b8',age:p,life:1});
 },
 cues(o){
  if(o.kind!=='elijah-bolt')return false;
  for(let i=0;i<8;i++)line(o.x+(i%2)*16,o.y-i*75,o.x+((i+1)%2)*16,o.y-(i+1)*75,'#fff3ba',6);
  circle(o.x,o.y,o.size,null,'#ffdd9b',3);
  return true;
 },
 projectile(o){
  if(o.ult){prop(9,o.x,o.y,o.size*2,o.size*1.66,Math.sign(o.vx));return true}
  const d=Math.sign(o.vx)||1;
  glow(o.x,o.y,o.size*1.46,'#ff914b',.58);
  for(let i=4;i>=0;i--)circle(o.x-i*6*d,o.y+Math.sin(o.age+i)*i*3,o.size*(.56-i*.076),
    i%2?'#ffb469':'#ffdf8e');
  return true;
 }
});
