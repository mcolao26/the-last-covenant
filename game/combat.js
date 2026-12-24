'use strict';
// Simulation units are 1/60 second. All damage and collision decisions live here.
const clamp=(n,min,max)=>Math.max(min,Math.min(n,max)),pick=a=>a[Math.floor(Math.random()*a.length)],rand=(a,b)=>a+(b-a)*Math.random();
const floorY=588,edge=213,endX=1440-edge;
const near=(a,b)=>Math.hypot(a.x-b.x,(a.y-b.y)*.8);
function fighter(id,i,lv,team,g,boss=-1) {
 const r=roster[id],size=boss>=0?200:[119,121,111,118,122,120,98,159,139,119,116,117,107,112,129,124][id];
 const f={id,r,i,lv,team,boss,size,x:0,y:0,face:1,vx:0,vy:0,meter:0,dmg:g.rules.start,lives:g.rules.lives||Infinity,score:0,kos:0,falls:0,total:0,peak:0,combo:0,best:0,comboT:0,shield:100,stun:0,ifr:0,cool:0,blink:0,drop:0,dodge:0,guard:0,parry:0,reflect:0,burn:0,builds:0,shots:0,charges:0,counter:0,fly:0,boost:0,barrier:0,ultTime:0,hitCount:0,ready:false,out:false,spawn:0,lastHit:0,last:null,brain:0,jumps:0,wall:0,recover:false,walk:false,coyote:0,ledge:0,hold:0,pose:0,prev:{},hp:boss>=0?340:180};
 return f
}
function place(f,x,first=false){
 Object.assign(f,{x,y:first?floorY:208,vx:0,vy:0,face:x<720?1:-1,stun:0,ifr:first?0:112,blink:0,cool:0,shield:100,guard:0,drop:0,wall:0,ledge:0,recover:false,jumps:0,walk:false,attack:null,grabbed:null,hold:0,boost:0,parry:0,reflect:0,dodge:0,ultTime:0,burn:0,barrier:0,last:null,lastHit:0,ground:first?0:-1,airDodge:false,flying:0,prev:{},counter:0,charge:0,specialName:'',badge:0,water:0})
}
function makeMatch(mode,stage,ids,levels,rules,boss=-1,wave=1){
 const train=mode===4;
 const g={mode,stage,boss,wave,train,rules:{...rules},cpuMode:0,boxes:false,freeMeter:train,p:[],t:0,intro:train?54:159,stop:0,shake:0,flash:0,shots:[],fx:[],events:[],extra:[],loot:[],warn:null,plats:[],cin:null,slow:0,over:0,finish:null,sudden:false,clock:rules.time*3600||Infinity,callout:'',callT:0,finalMusic:false};
 const spots=[[420,1020],[330,1110,720],[330,1110,590,850]];
 ids.forEach((id,i)=>{let f=fighter(id,i,levels[i],rules.team===1?i%2:rules.team===2?Number(i!==0):i,g,i?boss:-1);place(f,spots[ids.length-2][i],true);if(train)f.meter=100;g.p.push(f)});
 terrain(g);return g
}
function terrain(g){
 const t=g.t,n=g.stage,h=g.rules.hazards,boat=h&&n===3?Math.sin(t*.034)*18:0;
 g.plats=[{x:edge,y:floorY+boat,w:endX-edge,tile:arenas[n].tile}];
 arenas[n].ledges.forEach(([x,y,w],i)=>{
 if(h&&n===4&&t>=2520)return;
 if(h&&n===8&&i===2&&t%780<330)return;
 if(h&&n===2&&i!==1)y+=Math.sin(t*.03+i*1.57)*65;
 if(h&&n===3)y+=Math.sin(t*.045+i*3)*38;
 g.plats.push({x,y,w,tile:arenas[n].tile})
 });
 g.extra=g.extra.filter(p=>--p.ttl>0);g.plats.push(...g.extra)
}
const alive=f=>!f.out&&!f.spawn;
const enemies=(g,f)=>g.p.filter(b=>alive(b)&&b!==f&&(b.team!==f.team||g.rules.friendly));
function fx(g,x,y,kind,col,size=60,life=18,d=1,extra=null){g.fx.push({x,y,kind,col,size,life,d,extra,age:0})}
function msg(g,s,t=90){g.callout=s;g.callT=t}
function charge(g,f,n){
 if(!g.rules.rate||f.boss>=0||f.ultTime>0)return;
 f.meter=Math.min(100,f.meter+n*g.rules.rate);
 if(f.meter===100&&!f.ready){f.ready=true;fx(g,f.x,f.y-50,'nova','#ffdb72',110,32);if(!f.i&&!g.train)sound('voice-revelation')}
}
function shoot(g,f,kind,x,y,vx,vy,power,size,life,opts={}){
 const o={f,kind,x,y,vx,vy,power,size,life,age:0,col:f?.r.col||'#ffb64e',hit:new Set(),...opts};g.shots.push(o);return o
}
function after(g,delay,fn){g.events.push({delay,fn})}
function harm(g,f,b,power,dir,up=.58,force=1,kind='normal'){
 if(!alive(b)||b.ifr>0||b.dodge>0||b.ultTime>0||f===b)return false;
 const grab=kind==='grab',ultimate=kind==='ult',c=f?.r.col||'#ffdb88';
 if(!grab&&(b.parry>0||b.reflect>0||b.barrier||b.guard)){
  sound('parry');fx(g,b.x,b.y-57,'ring','#aff7ff',92);
  if(b.parry>0||b.reflect>0){
   charge(g,b,3);b.ifr=12;
   if(f){f.stun=19;if(b.id===5&&b.reflect>0){b.boost=360;harm(g,b,f,power+4,-dir,.62,1.1,'grab')}}
  }else if(b.barrier)b.barrier=0;
  else{b.shield-=power*2.3;b.vx+=dir*3;if(b.shield<=0){b.guard=0;b.stun=75;b.shield=25;fx(g,b.x,b.y-70,'nova','#ffe7b8',96)}}
  return false
 }
 let damage=power*g.rules.damage*(f?(.81+f.r.stats[0]*.032)*(f.boost>0?1.26:1):1);
 if(f?.id===15&&b.stun>0)charge(g,f,4);
 if(f?.id===10&&kind==='spell')b.burn=80;
 b.dmg+=damage;b.peak=Math.max(b.peak,b.dmg);
 if(f){b.last=f;b.lastHit=420;f.total+=damage;f.combo=f.comboT?f.combo+1:1;f.best=Math.max(f.best,f.combo);f.comboT=50;
 charge(g,f,damage*.30);if(f.id===3&&++f.hitCount%3===0)f.barrier=1}
 const strength=(3.7+power*.32+(b.dmg**1.1)*(.038+power*.0016))*g.rules.launch*force*(1.21-b.r.stats[2]*.036)*(b.id===1&&b.ground>=0?.86:1);
 if(b.boss<0&&!(b.id===7&&b.hold&&power<12)){
 b.vx=(dir||1)*strength*(up>.94?.34:1);b.vy=-strength*up;
 b.stun=Math.round(clamp(strength*1.53+power*.44,9,57));b.ground=-1;b.ledge=0;b.hold=0;b.attack=null;b.cool=0;b.guard=0;
 if(b.vy>0)b.drop=7
 }else if(b.boss>=0)b.stun=power>19?8:0;
 b.blink=6;b.ifr=grab?12:4;
 fx(g,b.x,b.y-b.size*.49,'impact',c,clamp(power*5,46,150),13,dir);
 g.shake=Math.max(g.shake,Math.min(14,power*.54));g.stop=Math.max(g.stop,power>15?6:3);
 sound(power>=14?'heavy':'hit');
 if(strength>23&&b.lives===1&&b.boss<0){g.slow=16;g.focus=[b.x,b.y-60];g.flash=6}
 if(ultimate)b.ultHit=f;
 else b.ultHit=null;
 return true
}
function blast(g,f,x,y,r,p,force=1,up=.7,kind='spell'){
 fx(g,x,y,'nova',f?.r.col||'#ffb458',r,24);
 for(const b of f?enemies(g,f):g.p.filter(alive))if(Math.hypot(b.x-x,b.y-b.size*.5-y)<r+b.size*.25)harm(g,f,b,p,Math.sign(b.x-x)||1,up,force,kind)
}
function attack(g,f,type,x,y,amount=0){
 let heavy=type==='heavy',grab=type==='grab',air=f.ground===-1;
 const n=f.r.stats[3],reach=(grab?(f.id===11?140:75):heavy?97+n*4:76+n*3)+(f.boss>=0?64:0);
 if(f.ifr>28)f.ifr=0;
 if(x)f.face=x;
 const d=f.face;
 const start=heavy?9:grab?5:3;
 const step=type==='light'&&f.chainT?(f.step+1)%3:0;
 f.step=step;f.chainT=type==='light'?35:0;
 let power=heavy?14+amount*.14:grab?11:6+step*2;
 f.attack={age:0,type,start,span:heavy?9:6,reach,d,y,air,power,hit:new Set(),force:heavy?1.17+amount*.003:grab?1.16:step===2?1.08:.84};
 f.cool=heavy?34:grab?29:step===2?23:15;f.vx+=d*(heavy?3:2);
 sound(heavy?'strike':[5,11,14].includes(f.id)?'slash':'swing')
}
function melee(g,f){
 const m=f.attack;if(!m)return;
 m.age++;const {reach,d,y,air,power,type,start,span,force}=m;
 if(m.age>start+span){f.attack=null;return}
 if(m.age<start)return;
 const x1=f.x+d*reach*(y===-1?.15:.52),y1=f.y-f.size*.49+(y===-1?-67:y===1?air?63:30:0);
 if(m.age===start)fx(g,x1,y1,'slash',f.r.col,reach,11,d,y);
 for(const b of enemies(g,f)){
 if(m.hit.has(b)||Math.abs(b.x-x1)>reach*.58+b.size*.21||Math.abs(b.y-b.size*.5-y1)>(y?55:37)+b.size*.38)continue;
 m.hit.add(b);
 let up=y===-1?1.15:y===1?air?-.96:.32:.61;
 if(type==='grab'&&!b.ifr&&!b.dodge&&!b.ultTime&&b.boss<0){b.x=f.x+45*d;b.y=f.y-15;fx(g,b.x,b.y-40,'ring','#ffde95',55)}
 harm(g,f,b,power,d,up,force*(type==='grab'&&f.id===8?1.3+f.dmg/320:1),type)
 }
}
function platform(g,f,tile,w=154){
 g.extra.push({x:f.x-w/2,y:f.y+2,w,tile,ttl:160+Math.min(180,++f.builds*35)})
}
function special(g,f,x,y){
 let m=y<0?2:y>0?3:x?1:0;
 if(m===2&&f.recover)return;
 if(f.ifr>28)f.ifr=0;
 if(x)f.face=x;
 let d=f.face,a=f.x,b=f.y-55,id=f.id;
 f.cool=34;f.pose=17;f.specialName=f.r.moves[m];f.badge=40;
 const ball=(k,speed,p,r=31,v=0,life=68,opts={})=>shoot(g,f,k,a+d*40,b,speed*d,v,p,r,life,opts);
 const pulse=(r,p,force=1)=>blast(g,f,a,b,r,p,force);
 sound(m===2?'jump':'shot');
 if(m===2){
 f.recover=true;f.ground=-1;f.vy=(-17.3-f.r.stats[4]*.81)*Math.sqrt(g.rules.gravity);f.vx=x*8;f.coyote=0;
 if(id===4)platform(g,f,3);
 if(id===12||id===15){fx(g,a,b,'nova',f.r.col,88);f.y-=88;f.vy=-15;f.ifr=12}
 if(id===1||id===10)shoot(g,f,'fire',a,b,0,-3,14,54,24);
 if(id===14||id===2)f.vx=(x||d)*9;
 pulse(89,10);fx(g,a,b,'rise',f.r.col,90,25);
 return
 }
 if(m===0)switch(id){
 case 0:ball('wave',10,13,52,0,34);break;
 case 1:case 15:ball(1,12,id===1?15:12,53,0,id===1?24:17);if(id===15)f.vx=d*12;break;
 case 2:for(let i=-1;i<=1;i++)ball('star',9,7,21,i*3);break;
 case 3:ball(3,11,16,50);break;
 case 4:f.vx=6*d;after(g,12,()=>{if(alive(f))blast(g,f,f.x+d*74,f.y-20,108,20,1.26)});f.cool=49;break;
 case 5:case 8:case 13:case 14:f.vx=d*(id===5?13:9);blast(g,f,a+d*77,b,80,15);fx(g,a+d*70,b,'slash',f.r.col,125,17,d);break;
 case 6:ball(6,17,++f.shots%5?9:19,19);f.cool=23;break;
 case 7:ball('spear',14,18,46,0,26);break;
 case 9:ball(7,10,12,46);if(++f.charges%2===0)after(g,12,()=>ball(7,10,10,40));break;
 case 10:ball('fire',10,13,37);break;
 case 11:ball(10,8,9,48,0,48,{pull:true});break;
 case 12:ball(11,7,11,39,0,52);break;
 }
 if(m===1)switch(id){
 case 0:ball(0,10,17,54,-3.4,58,{gravity:.15});break;
 case 1:for(let i=0;i<7;i++)after(g,i*4,()=>ball('swarm',7,3,24,rand(-1.2,1.2)));break;
 case 2:f.reflect=28;f.vx=9*d;pulse(95,10);break;
 case 3:ball('star',3.8,13,39,0,150,{trap:1});break;
 case 4:ball(4,12,16,45,-1.4,60,{spin:1,gravity:.055});break;
 case 5:case 7:case 14:f.vx=17*d;f.dodge=10;f.dash=13;break;
 case 6:ball(6,14,11,24,4,99,{bounce:1,gravity:.25});break;
 case 8:ball('grip',9,19,49,0,12,{grab:1});f.vx=d*8;break;
 case 9:ball(15,8,14,60);break;
 case 10:{const q=a+d*217;fx(g,q,0,'bolt','#fbeea2',610,25);blast(g,f,q,b,114,16);break}
 case 11:ball('hook',14,9,26,0,31,{pull:true});break;
 case 12:case 15:fx(g,a,b,'echo',f.r.col,f.size,38,d,id);f.x+=d*163;f.ifr=14;blast(g,f,f.x,b,94,13);break;
 case 13:ball(12,10,15,64);break
 }
 if(m===3)switch(id){
 case 0:for(const o of g.shots)if(o.f!==f&&Math.abs(o.x-a)<430)o.life=0;pulse(173,6,1.67);break;
 case 1:case 3:case 4:case 9:{const tile=[2,2,3,2,3,3,3,3,3,0][id];g.extra.push({x:a+d*72-61,y:b-22,w:122,tile,ttl:150+Math.min(170,f.builds++*28)});ball(id===1?2:id===4?4:id===9?15:'stone',0,14,53,0,120,{wall:true});break}
 case 2:f.barrier=1;f.cool=60;break;
 case 5:case 13:f.reflect=30;f.cool=45;break;
 case 6:ball(6,15,13,22,3,52,{bounce:1});break;
 case 7:case 8:pulse(id===7?156:124,17,1.2);break;
 case 10:case 15:for(let j of [-1,1])shoot(g,f,'fire',a,b+16,6*j,0,12,40,42);break;
 case 11:pulse(110,14);break;
 case 12:for(let j of [-1,1])shoot(g,f,'clone',a,b,6*j,0,11,50,53);break;
 case 14:f.vy=19;f.dash=19;if(f.ground!==-1)pulse(108,14);break
 }
}
function ultimate(g,f){
 f.meter=0;f.ready=false;f.ultTime=74;f.cool=76;f.pose=70;f.ultKOs=0;f.vx=f.vy=0;
 g.cin={f,t:56};sound('ult'+f.id);
}
function unleash(g,f){
 const id=f.id,d=f.face,x=f.x,y=f.y-f.size*.5,c=f.r.col;
 const line=(kind,x1,y1,vx,vy,size,p=33,life=95)=>shoot(g,f,kind,x1,y1,vx,vy,p,size,life,{ult:true,pierce:true,force:1.37});
 const boom=(a,b,r,p=35)=>{blast(g,f,a,b,r,p,1.33,.83,'ult');g.shake=14;g.flash=8;sound('blast')};
 sound(['magic','water','magic','magic','earth','strike','shot','earth','earth','water','fire','water','magic','strike','magic','fire'][id]);
 const targets=enemies(g,f);
 switch(id){
 case 0:f.vy=-Math.min(19,Math.sqrt(Math.max(0,f.y+20)*1.36*g.rules.gravity));f.ground=-1;fx(g,x,280,'beam',c,270,54);after(g,34,()=>{f.vy=25;f.y=g.plats[0].y-18;f.x=clamp(f.x,edge,endX);boom(f.x,463,437,39)});break;
 case 1:case 5:for(let j of [-1,1]){let a=720-810*j;
 line(id===1?15:5,a,id===1?415:471,j*13,0,id===1?188:124,30,64);
 if(id===5)line(5,a-160*j,488,13*j,0,96,13,78)}
 after(g,61,()=>boom(720,460,192,19));break;
 case 2:for(let i=0;i<12;i++){let u=i*Math.PI/6;line('star',x,y,Math.cos(u)*10,Math.sin(u)*10,42,14,80)}
 after(g,28,()=>{boom(x,y,253,26);f.dmg=Math.max(0,f.dmg-35)});break;
 case 3:case 14:for(let i=0;i<11;i++)after(g,i*4,()=>line(id===3?'star':13,110+i*129,-50,id===3?-3:0,16,id===3?61:80,24,58));break;
 case 4:case 8:for(let j of [-1,1]){line(id===4?4:14,x+345*j,y-72,-j*6,0,137,17,44)}
 after(g,24,()=>{line(4,x,0,0,19,178,23,36);after(g,24,()=>boom(x,y,381))});break;
 case 6:fx(g,x,y,'aim',c,1470,29,d);after(g,25,()=>line(6,x,y,39*d,0,68,51,41));break;
 case 7:for(let i=0;i<8;i++)after(g,i*4,()=>{for(let j of [-1,1]){let a=x+98*i*j;fx(g,a,522,'rise',c,144,23);blast(g,f,a,534,105,25,1.18,1.18,'ult')}});break;
 case 9:line(15,x-d*100,435,d*15,0,166,25);line(8,x-290*d,380,d*15,0,174,31);break;
 case 10:for(let i=0;i<3;i++)after(g,i*23+1,()=>{let dir=i%2?-d:d;line(9,720-822*dir,clamp(f.y-77,130,535),dir*30,0,110,22,58)});break;
 case 11:fx(g,x,y,'net',c,405,49);for(const b of targets)if(near(b,f)<460&&!b.ifr&&b.boss<0){b.stun=31;b.vx=(x-b.x)*.068;b.vy=-6}
 after(g,27,()=>boom(x,y,280));break;
 case 12:case 13:for(const b of targets){const a=b.x,h=b.y-40;fx(g,a,h,'target',c,111,37);
 if(id===12){line(11,a,h+100,0,-4,90,9,31);b.stun=Math.max(b.stun,20)}
 else for(let j of [-1,1])line(12,a-j*327,h,j*8,0,85,18,43);
 after(g,33,()=>boom(a,h,165,29))}break;
 case 15:fx(g,x,y-50,'dragon',c,395,67,d);for(let i=0;i<9;i++)after(g,i*6+1,()=>line('fire',x+76*d,y-75,d*16,Math.sin(i*1.7)*4+1,75,13,55));break
 }
}
function shots(g){
 for(const o of g.shots){
  if(o.life<=0)continue;
  o.age++;o.life--;
  o.vy+=o.gravity||0;o.x+=o.vx;o.y+=o.vy;
  if(o.trap&&o.age>37)o.vx=0;
  if(o.bounce&&o.y>floorY-18){o.vy=-Math.max(5,Math.abs(o.vy));o.y=floorY-21}
  if(o.wall)for(const s of g.shots)if(s.f!==o.f&&!s.ult&&!s.wall&&near(o,s)<55)s.life=0;
  for(const b of o.f?enemies(g,o.f):g.p.filter(alive)){
   if(o.hit.has(b)||b.ifr||b.dodge||Math.abs(o.x-b.x)>o.size+b.size*.19||Math.abs(o.y-b.y+b.size*.48)>o.size+b.size*.4)continue;
   if(!o.ult&&(b.reflect>0||b.parry>0)&&o.vx){o.vx*=-1.3;o.vy*=-1;o.f=b;o.hit.clear();o.life+=28;charge(g,b,3);sound('parry');if(b.id===5)b.boost=360;break}
   o.hit.add(b);
   let got=harm(g,o.f,b,o.power,Math.sign(o.vx)||Math.sign(b.x-o.x)||1,o.ult?.78:.59,o.force||1,o.ult?'ult':o.grab?'grab':'spell');
   if(got&&o.pull&&b.boss<0){b.vx=(o.f.x-b.x)*.065;b.vy=-5;b.stun=30}
   if(!o.pierce&&!o.wall){o.life=0;break}
  }
 }
 g.shots=g.shots.filter(o=>o.life>0&&o.x>-465&&o.x<1905)
}
function cpu(g,f){
 const n=f.lv,off=f.x<edge||f.x>endX;
 if(off||f.ledge){
  let c={x:f.x<720?1:-1,y:0};
  if(f.ledge)c.jump=true;
  else if(f.vy>-3&&f.y>floorY-68+n*-6&&f.stun<3){
   if(f.jumps<(f.id===14?3:2)&&!f.prev.jump)c.jump=true;
   else if(!f.recover&&f.vy>0){c.special=true;c.y=-1}
  }
  return c
 }
 if(g.train&&g.cpuMode!==3)return g.cpuMode===1?{guard:true}:g.cpuMode===2?{jump:f.ground>=0}:{};
 if(--f.brain>0)return {x:f.brainX||0,y:f.brainY||0,guard:f.brainGuard,heavy:f.brainCharge&&f.hold>0};
 let foes=g.p.filter(b=>b.team!==f.team&&alive(b));
 const b=foes.sort((u,v)=>near(f,u)-near(f,v))[0];if(!b)return {};
 const dx=b.x-f.x,dy=b.y-f.y,ax=Math.abs(dx),s=Math.sign(dx)||1;
 f.brain=Math.floor(rand(5,12)+(10-n)*2.55);
 const ranged=[1,2,3,6,9,10,11,12].includes(f.id),will=Math.random()<.49+n*.048;
 let c={x:ax>63?s:0,y:0};
 if(f.meter>=100&&ax<(ranged?550:280)&&will)c.ult=true;
 else if(dy<-98&&ax<390&&f.vy>=0){c.jump=true;c.x=s}
 else if(dy>77&&f.ground>0)c.y=1;
 else if(will&&Math.abs(dy)<112&&ax<(f.boss>=0?198:126)){
   let v=Math.random();c.x=s;
   if((b.attack||b.hold||b.pose)&&v<n*.065){c.guard=true;c.x=0;if(f.id===5){c.guard=false;c.special=true;c.y=1}}
   else if(v<.12||b.guard||f.id===8&&v<.29)c.grab=true;
   else if(v<.35){c.special=true;c.y=pick([0,1]);c.x=0;f.face=s}
   else if(v<.66||b.dmg>104)c.heavy=true;
   else {c.light=true;c.y=dy<-40?-1:0}
 }else if(ax<(ranged?590:300)&&will&&Math.abs(dy)<102&&Math.random()<(ranged?.78:.31)){
   f.face=s;c.special=true;c.x=ranged&&Math.random()<.74?0:s;
 }else if(Math.random()<.095)c.jump=true;
 if(g.shots.some(o=>o.f&&o.f.team!==f.team&&near(o,f)<126)&&Math.random()<n*.076){c.guard=true;c.x=0}
 if(!will&&Math.random()<.52)c.x=0;
 if(ranged&&ax<140&&f.x>365&&f.x<1075&&!c.light&&!c.special&&Math.random()<.3)c.x=-s;
 f.brainX=c.x;f.brainY=c.y;f.brainGuard=c.guard;f.brainCharge=c.heavy&&Math.random()<.34;
 return c
}
function bossAI(g,f){
 const b=g.p[0],i=f.boss,phase=Math.floor(f.dmg/(f.hp/4)),period=118-phase*12;
 f.face=b.x<f.x?-1:1;
 if(g.t%period===0&&alive(b)){
 const x=b.x,dir=f.face;
 if(i===0){fx(g,x,496,'target','#73fbff',135,40);after(g,37,()=>shoot(g,f,15,x,685,0,-14,18,94,60,{pierce:true}))}
 if(i===1){f.dash=30;f.vx=dir*22;after(g,30,()=>blast(g,f,f.x,522,175,18))}
 if(i===2)for(let j=0;j<5;j++)shoot(g,f,'fire',f.x,f.y-147,dir*9,3*j-4,12,39,110);
 if(i===3){let k=[13,6,'fire','spear'][phase%4];for(let j=-2;j<=2;j++)shoot(g,f,k,x+j*130,-140-80*Math.abs(j),0,12,16,44,100)}
 sound('earth')
 }
 return cpu(g,f)
}
function act(g,f,c){
 let x=c.x||0,y=c.y||0;
 const ground=f.ground>=0;
 const tap=k=>c[k]&&!f.prev[k];
 if(f.ledge){
  if(--f.ledge===0||c.jump||x||c.light){f.vy=-15;f.ground=-1;f.vx=f.x<720?6:-6;f.ledge=0;f.jumps=1;f.wall=55}
  else {f.prev=c;return}
 }
 const free=!f.stun&&!f.ultTime&&!f.dodge;
 if(free&&f.cool<=0&&!f.hold&&c.guard&&!f.guard&&!f.prev.guard&&x&&!f.airDodge){
 f.dodge=15;f.vx=x*14;f.cool=f.id===13?17:27;if(!ground){f.airDodge=true;f.vy=-2}
 if(f.id===12)shoot(g,f,'clone',f.x,f.y-53,0,0,10,47,40)
 }
 if(!c.guard||!ground||f.stun)f.guard=0;
 if(free&&!f.dodge){
 if(f.hold){
   if(!c.heavy||f.hold>=56){attack(g,f,'heavy',x,f.aim,f.hold);f.hold=0}
   else f.hold++;
 }else if(f.cool<=0){
 if(c.ult&&f.meter>=100&&!g.cin){ultimate(g,f);return}
 if(c.guard&&ground){if(!f.guard&&tap('guard'))f.parry=6;f.guard++;f.shield-=.28;if(f.shield<=0){f.stun=64;f.guard=0;f.shield=25}}
 else if(c.special)special(g,f,x,y);
 else if(c.grab)attack(g,f,'grab',x,y);
 else if(c.light)attack(g,f,'light',x,y);
 else if(c.heavy){f.hold=1;f.aim=y;if(x)f.face=x}
 }
 if(tap('jump')&&!f.guard&&!f.hold&&!f.ultTime&&f.cool<23){
   if(y>0&&f.ground>0){f.drop=14;f.ground=-1;f.vy=3}
   else if(ground||f.coyote||f.jumps<(f.id===14?3:2)){
   if(ground||f.coyote)f.jumps=0;
   f.jumps++;f.ground=-1;f.coyote=0;
   f.vy=-(f.jumps===1?17.8:16.3)*Math.sqrt(g.rules.gravity);fx(g,f.x,f.y,'dust','#ffecca',54,13);sound('jump')}
 }
 if(y>0&&f.ground>0&&!c.special&&!c.light&&!c.heavy&&!f.hold&&!f.attack){f.drop=12;f.ground=-1;f.vy=3}
 if(x&&!f.hold&&!f.attack&&!f.pose)f.face=x
 }
 if(f.dash>0){f.dash--;if(f.dash%4===0)blast(g,f,f.x+34*f.face,f.y-54,63,9,.94)}
 let max=4.6+f.r.stats[1]*.54;
 if(!f.dodge&&!f.dash&&!f.stun&&!f.ledge){
 const accel=ground?.27:f.id===2?.152:.105;
 if(!f.ultTime||f.id===10)f.vx+=((f.guard||f.hold?0:x)*max-f.vx)*accel;
 else f.vx*=.91;
 if(y>0&&f.vy>0)f.vy+=.94
 }else if(f.stun){f.vx=f.vx*.977+x*.092;f.vy+=y*.059}
 f.prev=c;
}
function physics(g,f){
 if(f.ledge)return;
 let old=f.y;
 f.x+=f.vx;
 if(f.boss>=0)f.x=clamp(f.x,edge+40,endX-40);
 f.vy=Math.min(23,f.vy+(f.id===2&&f.vy>0&&!f.stun?.39:.695)*g.rules.gravity);f.y+=f.vy;
 const plat=g.plats[f.ground];
 if(plat&&Math.abs(old-plat.y)<6&&f.x>=plat.x-6&&f.x<=plat.x+plat.w+6&&f.vy>=0){f.y=plat.y;f.vy=0;return}
 if(f.ground>=0){f.coyote=6;f.jumps=1}f.ground=-1;
 if(f.vy>=0){
 let landing=-1;
 g.plats.forEach((p,i)=>{
 if((f.drop&&i)||f.x<p.x-6||f.x>p.x+p.w+6||old>p.y+2||f.y<p.y)return;
 if(landing<0||g.plats[landing].y>p.y)landing=i
 });
 if(landing>=0){
 f.y=g.plats[landing].y;
 if(f.stun>6&&f.vy>13){f.vy*=-.6;f.vx*=.86;f.stun=9;fx(g,f.x,f.y,'impact','#ffe7bb',65);return}
 if(f.vy>6)fx(g,f.x,f.y,'dust','#ffe4b6',65,12);
 f.vy=0;f.ground=landing;f.jumps=0;f.recover=false;f.walk=false;f.airDodge=false;f.coyote=0;f.wall=0
 }
 }
 if(f.y>floorY&&f.y<floorY+102&&!f.stun&&f.ground<0&&!f.wall&&(Math.abs(f.x-edge)<29||Math.abs(f.x-endX)<29)&&f.prev.y!==1){
 f.ledge=39;f.ifr=29;f.vy=f.vx=0;f.y=floorY+59;f.x=f.x<720?edge-19:endX+19;f.recover=false;f.airDodge=false
 }
 if(f.id===0&&!f.walk&&f.y>floorY+80&&f.vy>0&&!f.stun){
 f.walk=true;f.vy=-11;f.jumps=1;f.recover=false;fx(g,f.x,f.y,'water','#7cf4ff',126,23)
 }
 if(f.y>floorY+80&&f.y<floorY+156&&f.stun&&((f.x<edge&&f.x>edge-20&&f.vx>0)||(f.x>endX&&f.x<endX+20&&f.vx<0))){f.vx*=-.75;f.vy=-12}
}
function world(g){
 const n=g.stage,t=g.t;
 if(g.rules.hazards){
 if(n===4&&t%360===0&&t<=2520){msg(g,t===2520?'The walls fall!':'Horn '+t/360+' of 7');sound('earth');g.shake=7;
 if(t===2520)for(const [x,y] of arenas[n].ledges)fx(g,x+130,y,'impact','#ffde98',242,36)}
 if(t%685===598&&[0,5,6,7,9].includes(n)){
 const x=n===5?clamp(pick(g.p.filter(alive))?.x||720,246,1190):n===6?344:720;
 g.warn={x,until:t+87};msg(g,({0:'Rising tide',5:'Lightning',6:'Altar fire',7:'Breaking wave',9:'Lion’s charge'})[n],87)
 }
 if(g.warn?.until===t){
 let {x}=g.warn;g.warn=null;
 if(n===6||n===5){fx(g,x,0,n===5?'bolt':'beam','#ffdb73',620,37);blast(g,null,x,430,168,14);sound('earth')}
 else {if(n===0)shoot(g,null,15,1490,540,-10,0,10,70,80);shoot(g,null,n===9?7:15,-60,531,10,0,10,67,n===0?80:159);sound(n===9?'swing':'water')}
 }
 }
 if(g.rules.items&&t%568===255){let p=pick(g.plats);g.loot.push({x:p.x+rand(45,p.w-45),y:p.y-39,k:Math.floor(rand(0,8)),t:780})}
 let drops=[];g.loot=g.loot.filter(o=>{
 for(const b of g.p)if(alive(b)&&Math.hypot(o.x-b.x,o.y-b.y+43)<57){
 sound('magic');msg(g,items[o.k],48);
 switch(o.k){
 case 0:b.dmg=Math.max(0,b.dmg-30);break;
 case 1:for(let i=0;i<5;i++)after(g,1+i*12,()=>shoot(g,b,6,b.x,b.y-48,b.face*16,0,9,25,72));break;
 case 2:shoot(g,b,4,b.x,b.y-60,16*b.face,0,23,37,75,{spin:true});break;
 case 3:b.barrier=1;break;
 case 4:blast(g,b,b.x,b.y-40,333,17);break;
 case 5:platform(g,b,4,261);break;
 case 6:for(let i of [-1,0,1])drops.push({x:o.x+92*i,y:o.y,k:0,t:330});break;
 case 7:b.boost=540;break
 }
 return false
 }
 return --o.t>0
 });
 g.loot.push(...drops)
}
function knockout(g,f){
 let a=f.lastHit>0?f.last:null;
 f.falls++;if(a&&a.team!==f.team){a.kos++;a.score+=1;charge(g,a,8);if(f.ultHit===a&&++a.ultKOs>=3)a.triple=true}else f.score--;
 sound('ko');g.shake=13;g.flash=9;
 fx(g,clamp(f.x,58,1382),clamp(f.y,110,686),'ko',colors[f.i],480,46);
 if(!g.train&&(g.rules.type!==1||g.sudden))f.lives--;
 f.out=f.lives<=0;f.spawn=f.out?0:76;
 f.meter*=.75;f.ready=false;f.dmg=g.sudden?300:g.rules.start;f.ultHit=null
}
function end(g,winner){g.finish={winner,won:winner===0,draw:winner===-1};g.over=91;g.stop=0;g.cin=null;g.slow=0;sound('confirm')}
function check(g){
 if(g.train)return;
 let teams=[...new Set(g.p.filter(f=>!f.out).map(f=>f.team))];
 if(teams.length<=1){end(g,teams[0]??-1);return}
 if(--g.clock<=0){
 const score=t=>g.p.filter(f=>f.team===t).reduce((v,f)=>v+(g.rules.type===1?f.score:(Number.isFinite(f.lives)?f.lives:-f.falls)*10000-f.dmg),0);
 const top=Math.max(...teams.map(score)),ties=teams.filter(i=>score(i)===top);
 if(ties.length===1||!g.rules.sudden||g.sudden){end(g,ties.length===1?ties[0]:-1);return}
 g.sudden=true;g.clock=3600;g.shots=[];g.events=[];msg(g,'Sudden death',112);sound('voice-sudden');
 for(let f of g.p)if(ties.includes(f.team)&&!f.out){place(f,320+f.i*250,true);f.spawn=0;f.dmg=300;f.lives=1}else f.out=true
 }
 if(!g.finalMusic&&(g.clock<=1800||g.p.every(f=>f.lives<=1)&&g.t>560)){g.finalMusic=true;music('final')}
}
function step(g,input){
 if(g.over){g.over--;g.fx=g.fx.filter(o=>++o.age<o.life);return}
 if(g.intro){if(--g.intro===8)sound('voice-begin');return}
 if(g.stop){g.stop--;return}
 if(g.cin){if(--g.cin.t<=0){unleash(g,g.cin.f);g.cin=null}return}
 if(g.slow>0&&--g.slow%3)return;
 g.t++;g.shake*=.84;if(g.flash>0)g.flash--;if(g.callT>0)g.callT--;
 terrain(g);world(g);
 const due=g.events.filter(e=>--e.delay<=0);g.events=g.events.filter(e=>e.delay>0);
 for(const e of due)e.fn();
 g.fx=g.fx.filter(o=>++o.age<o.life);
 for(const f of g.p){
 if(f.out)continue;
 if(f.spawn){if(--f.spawn===0)place(f,620+f.i*62);continue}
 for(let k of ['stun','ifr','drop','parry','blink','burn','cool','pose','badge','reflect','dodge','boost','wall','ultTime','lastHit','comboT','chainT','coyote'])if(f[k]>0)f[k]--;
 if(f.burn>0)f.dmg+=.05;
 if(!f.guard)f.shield=Math.min(100,f.shield+.36);
 charge(g,f,g.train&&g.freeMeter&&!f.i&&!f.cool?100:.01);
 let c=Array.isArray(input)?(input[f.i]??(f.boss>=0?bossAI(g,f):cpu(g,f))):f.i===0?input:f.boss>=0?bossAI(g,f):cpu(g,f);
 act(g,f,c);if(g.cin)return;
 melee(g,f);physics(g,f);
 if(f.stun&&g.t%3===0)fx(g,f.x,f.y-55,'smoke',colors[f.i],40,21);
 if(f.x<-64||f.x>1504||f.y>880||f.y<-130||(((g.rules.type===2&&!g.sudden)||f.boss>=0)&&f.dmg>=f.hp))knockout(g,f)
 }
 shots(g);check(g)
}

