'use strict';
// Paths use a common 64-unit drawing space. Cache the static contours across
// ground, hand, projectile and HUD views. Animation uses simulation time.
const itemPaths=new Map();
function itemArt(k,x,y,t,scale=1,angle=0,d=1,bite=null){
 ct.save();ct.translate(x,y);ct.scale(d*scale,scale);ct.rotate(angle);
 ct.lineJoin=ct.lineCap='round';
 const ink='#301d29',ivory='#fff4c9',gold='#ffcf68';
 const path=(svg,fill,edge=ink,w=2.5)=>{
  if(!itemPaths.has(svg))itemPaths.set(svg,new Path2D(svg));
  const p=itemPaths.get(svg);
  if(fill){ct.fillStyle=fill;ct.fill(p)}
  if(edge){ct.strokeStyle=edge;ct.lineWidth=w;ct.stroke(p)}
 };
 const shade=(a,b,c)=>{
  const g=ct.createLinearGradient(-23,-12,21,10);
  g.addColorStop(0,a);g.addColorStop(.45,b);g.addColorStop(1,c);return g
 };
 const oval=(x,y,w,h,r,fill,edge=ink,n=2)=>{
  ct.beginPath();ct.ellipse(x,y,w,h,r,0,TAU);
  if(fill){ct.fillStyle=fill;ct.fill()}
  if(edge){ct.strokeStyle=edge;ct.lineWidth=n;ct.stroke()}
 };
 function cord(svg){
  path(svg,null,ink,6);path(svg,null,'#d18b47',4);
  ct.setLineDash([1,4]);path(svg,null,'#fff3ab',2.5);ct.setLineDash([])
 }
 switch(k){
 case 0:{
  const g=ct.createRadialGradient(-7,-9,2,-3,-4,24);
  for(const [n,c] of [[0,'#ffffe5'],[.28,'#fff281'],[.7,'#eba32d'],[.91,'#91b934'],[1,'#485620']])g.addColorStop(n,c);
  circle(0,0,19,g,'#473114',2.5);circle(0,0,17,null,'#ffffae',1.3);
  path('M-11 7Q-3 15 10 8Q-3 20-11 7','#cfff83',null);
  star(-8,-9,6,'#fff');break
 }
 case 1:
  cord('M-18-22C-28-34-34-13-22-14C-8-15-19-30-18-22Q-5-9-12 12M13 13C27-2 5-18 22-24');
  circle(23,-24,3.4,gold,ink,1.8);
  oval(0,9,11,10,0,shade('#dce8de','#92a0a9','#394657'));
  path('M-18 6Q-4 17 17 6L12 20Q1 30-13 20Z',shade('#edaf69','#ad562b','#632b25'));
  path('M-14 12Q0 21 13 12',null,'#ffe6a2',2);
  for(const x of [-11,-6,0,6,11])line(x,17-Math.abs(x)*.3,x-1,20-Math.abs(x)*.3,ivory,1.4);
  break;
 case 2:{
  const jaw=()=>{
   path('M-32-10L-27-18L-21-14L-19-5Q-11 8 5 7L27 4L33 11Q11 24-10 18Q-24 16-27 0Z',shade('#fffdde','#d8bc88','#a67852'));
   path('M-26-13Q-20 20 29 9',null,ivory,3);
   for(let i=0;i<6;i++){
    const x=-9+i*6.4,y=6-Math.abs(i-2);
    poly([x,y+4,x-1,y-4,x+3,y-(i===5?13:7),x+6,y+3],ivory,'#674333',1.4)
   }
   circle(-25,-8,2.5,'#92734e')
  };
  if(bite!=null){
   ct.save();ct.translate(-25,0);ct.rotate(-bite);ct.scale(1,-1);ct.translate(25,0);jaw();ct.restore();
   ct.translate(-25,0);ct.rotate(bite);ct.translate(25,0)
  }
  jaw();break
 }
 case 3:
  path('M0-30L25-19L22 3Q19 21 0 31Q-19 21-22 3L-25-19Z',shade(ivory,gold,'#a96327'));
  path('M0-24L19-15L16 4Q13 16 0 25Q-13 16-16 4L-19-15Z',shade('#4fcdeb','#155184','#111c42'),'#785229',1.8);
  path('M0-23V23L-12 11L-17-14Z','#94ddff36',null);
  line(0,-17,0,-7,gold,5);circle(0,-17,3.4,ivory);
  poly([-4,-6,4,-6,3,12,0,20,-3,12],ivory,ink,1.5);poly([0,-6,4,-6,0,19],'#85cffa');
  path('M-13-3L-11-8H11L13-3L0-5Z',gold,'#69331b',1.5);gem(0,-6,4,'#5ff5ff');
  break;
 case 4:
  path('M-29-12C-32 15-16 29 6 24C24 19 30 0 28-24Q15-23 1-11C10 6-9 22-17 7Q-21-2-22-14Z',shade('#fff0ae','#c68845','#633728'));
  path('M-25-9Q-20 32 7 17Q21 10 22-15',null,'#ffe4a0',3);
  path('M-25 9L-16 6M-18 18L-11 11M-6 23L-5 12M8 22L2 10M20 12L6 5M25 1L8-2',null,'#774124',2.2);
  oval(15,-17,16,6,-.43,'#48212a',gold,4);line(-30,-11,-22,-14,gold,5);break;
 case 5:
  glow(0,0,35,'#ffd925',.8);
  ct.rotate(.58);
  oval(0,0,10,14,0,shade('#ffffb2','#ffda3e','#ad6015'),'#633c15',2.3);
  path('M-3-11Q-11 2 0 10',null,ivory,2.3);
  path('M2-10Q8-5 7 2',null,'#d38c13',1.6);break;
 case 6:
  path('M-22 2Q0-47 22 2',null,ink,6);path('M-22 2Q0-47 22 2',null,gold,3);
  for(const x of [-13,3]){
   ct.save();ct.translate(x,-6);ct.rotate(-.53);
   oval(0,0,9,18,0,shade('#fff6a3','#eda737','#923c14'));
   for(const j of [-10,-4,2])line(-5,j+2,4,j-2,ivory,2.8);ct.restore()
  }
  path('M-3 1Q7-18 23-9L31-18L30-1L23-5Q11 8-3 1',shade('#b3ffff','#61dce8','#15768e'));
  circle(5,-3,2,ink);
  path('M-28 2L28 2L20 22Q0 28-20 22Z',shade('#efb057','#b36527','#633129'));
  path('M-23 9Q0 16 23 9M-21 16Q0 23 21 16',null,gold,2);
  for(let i=-18;i<=18;i+=6)line(i,5,i*.78,21,'#743616',1.6);
  path('M-29 2Q0 7 29 2',null,gold,4);break;
 case 7:
  glow(6,-5,37,'#ff5517',.72);
  ct.rotate(-.83);
  for(let i=-12;i<33;i+=6){
   const u=i*.4+t*.21,h=14+Math.sin(u)*6,sway=Math.cos(u)*4;
   ct.beginPath();ct.moveTo(i-6,3);
   ct.bezierCurveTo(i-12,-10,i+sway,-6,i+sway-3,-h);
   ct.bezierCurveTo(i+sway+6,-h+3,i,-5,i+7,2);
   ct.fillStyle=i%12?'#ffb11c':'#ff4814';ct.fill();
   circle(i+sway-2,-h-4,1.5,'#ffc42c')
  }
  path('M-14-5L23-5L36 0L23 5L-14 5Z','#fff5b2','#78221c',2);
  poly([-13,0,34,0,22,4,-13,4],'#ff8c16');
  line(-30,0,-12,0,ink,9);line(-30,0,-12,0,'#ad4520',5);
  path('M-18-14L-9-10L-12 0L-9 10L-18 14L-15 3L-15-3Z',gold,ink,2);
  gem(-13,0,5,'#ff3821');circle(-31,0,4,gold,ink,1.6);break;
 case 8:
  path('M-10-11Q-33-5-19 14',null,ink,5);
  path('M-10-11Q-33-5-19 14',null,'#c5814c',2);
  path('M-9-12L-14-23L-5-20L0-25L6-20L15-23L10-12C25 3 25 21 7 23Q-23 28-20 8Q-18-4-9-12Z',shade('#e79e5a','#994529','#51232c'));
  path('M-9-7Q-16 0-14 11M-4-8L-6 1M4-7L10 4M-4-19L-2-13',null,'#f4b16c',2.3);
  path('M-18 11Q-7 25 15 15',null,'#57292a',2);
  ct.setLineDash([3,3]);path('M-16 10Q-6 22 14 13',null,'#ffce84',1.4);ct.setLineDash([]);
  cord('M-11-12Q0-8 11-12Q27-23 22-11Q20-6 10-11L16 4');
  circle(16,5,3,gold,ink);break;
 case 9:
  for(let r=23;r>=9;r-=7){
   circle(0,0,r,null,ink,8);circle(0,0,r,null,'#cf8734',5.6);
   ct.setLineDash([2,4]);circle(0,0,r,null,'#fff1a0',3.7);ct.setLineDash([])
  }
  cord('M13-15Q26-9 21 14Q20 24 29 24');
  for(let y=-6;y<=6;y+=4)line(-26,y,-7,y+2,'#853e22',3);
  break;
 case 10:
  path('M-9-15C-30-24-27 6-15 7M9-15C30-24 27 6 15 7',null,ink,8);
  path('M-9-15C-30-24-27 6-15 7M9-15C30-24 27 6 15 7',null,'#e89554',4);
  path('M-9-22L-8-14C-31 1-10 18-10 26H10C10 18 31 1 8-14L9-22Z',shade('#ffbe6e','#c96135','#67283a'));
  oval(0,-23,12,4,0,'#581c19','#ffbb71',3);
  path('M-17-3Q0 4 17-3L16 7Q0 14-16 7Z','#17859c','#ffe6a4',1.6);
  path('M-15 1L-9 6L-3 2L3 7L9 2L14 5',null,'#a6ffff',2);
  line(-10,25,10,25,gold,2);break;
 case 11:
  glow(0,0,43,'#ff1428',.8);
  path('M0-29C-2-15-20-4-18 10C-14 33 18 30 18 7C18-4 5-12 0-29Z',shade('#ff8792','#e6062e','#730922'),'#ffb49b',2);
  path('M-3-11Q-18 2-12 12Q-10 1-3-11',ivory,null);circle(-8,15,2.6,'#ffb09c');break;
 case 12:
  glow(0,0,57,'#9bedff',.64);
  circle(0,0,26,'#1657bc77','#6edaff',1.8);
  circle(0,0,22+Math.sin(t*.12)*2,null,'#faffffc4',1.6);
  star(0,0,38,'#1657ac');star(0,0,35,'#69caff');ct.scale(.86,1.04);star(0,0,32,'#ffffff');
  glow(0,0,21,'#ffffff',.9);break
 }
 ct.restore()
}
function drawLoot(g,o){
 const t=prefs.motion?g.t:0,c=itemDefs[o.k].color;
 const angle=o.k===12?.13*Math.sin(t*.06):prefs.motion?o.angle??0:0;
 const y=o.y+(o.vy?0:Math.sin(t*.07)*2);
 glow(o.x,y,49,c,.52);
 itemArt(o.k,o.x,y,t,1,angle);
 for(let i=0;i<3;i++){
  const q=(t+i*24)%72/72;
  star(o.x+Math.cos(i*4+q)*31,y+25-59*q,4*Math.sin(q*Math.PI),i===1?'#ffffff':c)
 }
}
function fighterItems(g,f){
 const {x,y,face:d,size:h,attack:a,itemPose:pose}=f,cy=y-h*.49,t=prefs.motion?g.t:0;
 if(f.faithUntil>g.t){
  circle(x,cy,h*.62,'#35bbff26','#81ebff',3);
  circle(x,cy,h*.58,null,'#ecfeffb0',1.5);
  for(let i=0;i<4;i++)star(x+Math.cos(i*1.57+t*.024)*h*.6,cy+Math.sin(i*1.57+t*.024)*h*.6,6,'#edffff')
 }
 if(f.seedUntil>g.t||f.heldItem===5)glow(x,cy,h*.71,'#ffe840',.38);
 if(f.slowUntil>g.t)for(let i=0;i<3;i++)star(x+Math.cos(t*.16+i*2)*26,y-h+7*Math.sin(t*.16+i*2),6,'#ffbe56');
 if(f.fireUntil>g.t)for(let i=0;i<6;i++){
  const u=(t+i*10)%60/60;
  const px=x+Math.cos(i*4+u)*27,py=y-10-u*h*.83;
  glow(px,py,19,'#ff490c',.6);star(px,py,10*(1-u),i%2?'#ff6515':'#ffcf51',5)
 }
 if(f.rope&&typeof f.rope==='object'){
  const q=clamp((g.t-f.rope.at+1)/itemDefs[9].cast,0,1);
  const X=x+(f.rope.x-x)*q,Y=cy+(f.rope.y+12-cy)*q;
  line(x,cy,X,Y,'#553023',6);line(x,cy,X,Y,'#ffdc86',3);circle(X,Y,6,'#ffebb7')
 }
 const k=a?.item??f.heldItem??pose?.k;
 if(k==null)return;
 const hand=x+d*h*.31;
 if(k===9){itemArt(k,x-d*h*.29,cy-3,t,.84,0,d);return}
 if(a?.item===2){
  const q=clamp(a.age/a.start,0,1),grip=h*.21+q*16;
  ct.save();ct.translate(x,cy);ct.scale(a.d,1);
  for(const i of [-1,1]){
   line(i*14,-13,grip+i*10,6,'#492a26',15);
   line(i*14,-13,grip+i*10,6,'#c48a55',10)
  }
  itemArt(2,grip+34,0,t,1.68,-.48*(1-q),1,.04+.53*Math.sin(q*Math.PI));
  for(const i of [-1,1]){
   circle(grip+i*10,6,8,'#e1a064','#53342d',2);
   line(grip+i*10-3,4,grip+i*10+4,4,'#ffda9d',2)
  }
  ct.restore();return
 }
 if(k===7){
  const phase=a?.item===7?clamp((a.age-1)/8,0,1):0,angle=-1.25+phase*2;
  itemArt(7,hand+34*Math.cos(angle)*d,cy+34*Math.sin(angle),t,1.45,angle+.83,d);return
 }
 if(pose?.k===k){
  const age=g.t-pose.at;
  if(k===4){
   const q=clamp(age/5,0,1);
   itemArt(k,hand+7*d*q,cy-24*q,t,1.24,-.1*q,d);
   for(let i=0;i<3;i++)circle(hand+d*22,cy-38,8+(age*4+i*27)%79,null,'#ffedace0',2);
   return
  }
  if(k===1){itemArt(k,hand,cy-10,t,.85,age*.54,d);return}
  if(k===8||k===10){
   const follow=Math.sin(age/11*Math.PI);
   const X=hand+d*(9+12*follow),Y=cy-21+age*2;
   line(x+d*10,cy-12,X,Y,'#513128',14);line(x+d*10,cy-12,X,Y,'#d89d69',10);
   circle(X,Y,7,'#f2bf89','#583427',1.5);return
  }
 }
 itemArt(k,hand,cy+6,t,k===3?1.12:k===2?1.04:.83,k===2?-.63:0,d)
}
function itemHud(g,f){
 if(f.heldItem==null&&!(f.faithUntil>g.t||f.seedUntil>g.t||f.slowUntil>g.t||f.fireUntil>g.t))return;
 let y=-60;
 const k=f.heldItem;
 if(k!=null){
  const def=itemDefs[k];
  band(-58,y-13,199,26,'#061323f5',def.color,7);
  itemArt(k,-42,y,0,.38);
  textAt(def.name,-23,y,15,'#fff4d1',undefined,'left');
  textAt('×'+(f.uses??1),135,y,16,def.color,undefined,'right');
  y-=26
 }
 const effects=[];
 for(const [name,until] of [['Faith',f.faithUntil],['Seed',f.seedUntil],['Slow',f.slowUntil],['Burn',f.fireUntil]]){
  if(until>g.t)effects.push(name+' '+Math.ceil((until-g.t)/60)+'s')
 }
 if(effects.length){
  band(-133,y-11,274,22);
  textAt(effects.join('  ·  '),4,y,effects.length>3?13:15,'#fff0bc')
 }
}
