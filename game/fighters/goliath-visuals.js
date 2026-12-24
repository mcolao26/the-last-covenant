'use strict';
const goliathVisuals=fighterCombatVisuals({
 ink:'#ffc178',grab:[-18,0],angles:[.42,-.63,.28,-1.03],
 weapon(x,y,d,a,h,col){
  const [xx,yy]=weaponLine(x,y,d,a,h*1.18,col,7);
  poly([xx+d*22,yy,xx+d*2,yy-9,xx-d*12,yy,xx+d*2,yy+10],'#ffe7b2','#624432',2);
 },
 emblem(x,y,r){
  poly([x-r*.94,y+r*.37,x-r*.48,y-r*.06,x-r*.20,y+r*.10,x+r*.14,y-r*.59,
    x+r*.32,y-r*.10,x+r*.82,y-r*.30,x+r*.50,y+r*.47],'#a85b3c','#ffc178',3);
 },
 detail(g,f,x,y,h,d){
  if(f.hold||f.dash>3&&f.specialName==='Armored Charge'){
   line(x+d*h*.25,y-h*.40,x+d*h*.43,y+h*.29,'#ffcf8a',6);
   circle(x,y,h*.62,'#d88b351a','#ffdc8b',3);
  }
 },
 cast(g,f,p,index){
  if(index===3)circle(f.x,f.y-30,140,'#af693212','#ffbd7788',2+p*2);
 },
 projectile(o){
  prop(13,o.x,o.y,o.size,o.size*3.1,1,-Math.sign(o.vx)*1.57);
  return true;
 }
});
