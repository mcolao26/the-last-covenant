'use strict';
// Carpenter-specific canvas art. All animation uses the same simulation data on host and guest.
const josephVisuals={
 timber(x,y,w,h,angle=0,metal=false){
  ct.save();ct.translate(x,y);ct.rotate(angle);
  poly([-w/2,-h/2,w/2-h*.14,-h/2,w/2,-h*.28,w/2,h/2,-w/2+h*.1,h/2,-w/2,h*.28],'#9d6032','#44291c',2);
  box(-w/2+3,-h/2+3,w-6,h*.18,'#dca368');
  for(let i=0;i<3;i++){const yy=-h*.26+i*h*.24;line(-w*.42,yy,w*.37,yy+Math.sin(i+1)*h*.1,'#623b258e',1.6)}
  circle(w*.34,0,h*.14,null,'#57341f',1.7);
  if(metal)for(const k of [-.34,.34]){box(w*k-h*.13,-h/2,h*.26,h,'#86918b');circle(w*k,-h*.22,2.3,'#ffe8b3');circle(w*k,h*.22,2.3,'#3e403b')}
  ct.restore();
 },
 hammer(x,y,d,angle,len,charged=false){
  ct.save();ct.translate(x,y);ct.scale(d,1);ct.rotate(angle);
  line(-len*.32,0,len*.76,0,'#42271a',11);
  line(-len*.32,0,len*.76,0,'#bb8046',7);
  for(let i=0;i<4;i++)line(-len*.28+i*6,-3,-len*.25+i*6,3,'#e5bd87',2);
  if(charged)glow(len*.72,0,42,'#ffc974',.65);
  this.timber(len*.76,0,len*.48,len*.24,Math.PI/2,true);
  ct.restore();
 },
 platform(g,p){
  if(!['joseph-scaffold','joseph-barricade'].includes(p.visual))return false;
  const {x,y,w,ttl}=p,barricade=p.visual==='joseph-barricade',level=p.level??0;
  const damage=barricade?(p.maxDurability??3)-(p.durability??3):0;
  const t=prefs.motion?clamp((g.t-p.builtAt+1)/9,0,1):1;
  ct.save();ct.globalAlpha*=clamp(ttl/24,0,1);
  // Platform cap always matches its collision surface; framing assembles below it.
  const h=barricade?72:48,cy=y+h*.5;
  this.timber(x+w*.5,y+5,w,12,0,level>=3);
  ct.save();ct.globalAlpha*=t;
  for(let i=0;i<(barricade?5:3);i++){
    const px=x+w*(i+.5)/(barricade?5:3);
    this.timber(px,cy,w*.12,h,0,level>=4);
    if(barricade&&damage&&i%2===0){line(px-7,cy-12,px+3,cy-1,'#2e1a12',3);line(px+3,cy-1,px-5,cy+15,'#2e1a12',3)}
  }
  this.timber(x+w*.5,y+h*.49,Math.hypot(w*.88,h*.8),10,Math.atan2(h*.8,w*.88),level>=2);
  if(barricade||level>=1)this.timber(x+w*.5,y+h*.49,Math.hypot(w*.88,h*.8),10,-Math.atan2(h*.8,w*.88),level>=4);
  this.timber(x+w*.5,y+h-5,w*.94,10,0,level>=3);
  ct.restore();line(x,y,x+w,y,ttl<45?'#f3a96a':'#ffe1a6',2.5);
  if(barricade)for(let k=0;k<3;k++)circle(x+w*.5+(k-1)*15,y+h+9,4,k<(p.durability??3)?'#ffe2a1':'#554037','#302317',1);
  ct.restore();return true;
 },
 fighter(g,f){
  if(f.boss>=0)return;
  const h=f.size,x=f.x,y=f.y-h*.53,d=f.attack?.d??f.face,a=f.attack,t=prefs.motion?g.t:0;
  // Five little brass fasteners show construction skill without affecting combat.
  for(let i=0;i<5;i++)circle(x+(i-2)*11,f.y-h-11,3.4,i<(f.builds??0)?'#ffcf84':'#493929','#d4a56c',.8);
  if(f.stun||f.dodge)return;
  if(f.cast){
    const p=clamp((g.t-f.cast.start)/f.cast.duration,0,1);
    if(f.cast.name==='Hammerfall')this.hammer(x+d*13,y-5,d,-.8-1.15*p,h*.95,true);
    else if(f.cast.name==='Timber!'){
      this.timber(x+d*(10+30*p),y-31,h*.85,h*.22,-.55+.65*p,true);
      this.hammer(x-d*20,y+10,d,1.1,h*.58);
    }else if(f.cast.name==='Reinforcement'){
      this.hammer(x+d*12,y+20,d,.35+Math.sin(p*Math.PI*2)*.8,h*.7);
      for(let i=0;i<3;i++)this.timber(x+d*72+(i-1)*34,f.y-35+(1-p)*(18+i*5),17,46,0);
    }
    return;
  }
  if(f.pose&&f.specialName==='Hammerfall'&&f.badge>0){this.hammer(x+d*25,y+15,d,.95,h*1.0,true);return}
  if(f.pose&&f.specialName==='Timber!'&&f.badge>0){this.hammer(x-d*12,y,d,1.1,h*.68);return}
  if(f.recover&&f.specialName==='Scaffolding'&&f.badge>0){
    this.hammer(x+d*19,y,d,-1.4,h*.82);return;
  }
  if(f.hold&&!a){this.hammer(x+d*12,y,d,-1.75,h*1.05,true);return}
  if(a){
    const p=clamp(a.age/(a.start+(a.span??6)),0,1),hit=a.age>=a.start;
    const aim=a.y<0?-Math.PI*.45:a.y>0?Math.PI*.38:0;
    let angle=aim,off=8,len=h*.88;
    if(a.type==='heavy'){angle+=-1.85+3.05*p;off=20;len*=1.2}
    else if(a.type==='grab'){angle+=1.1;off=hit?24:0;len*=.65}
    else if(f.step===2){angle+=-1.6+2.7*p;off=18;len*=1.08}
    else if(f.step===1)angle+=1.05-2*p;
    else angle+=-1+2*p;
    if(a.air&&a.type!=='grab')angle+=Math.sin(p*Math.PI)*.55;
    this.hammer(x+d*off,y,d,angle,len,a.type==='heavy'||f.step===2);
    if(hit){
      ct.save();ct.translate(x+d*off,y);ct.scale(d,1);ct.strokeStyle='#ffdaa480';ct.lineWidth=a.type==='heavy'?8:4;
      ct.beginPath();ct.arc(0,0,len*.83,angle-.7,angle+.3);ct.stroke();ct.restore();
    }
    return;
  }
  const running=f.ground>=0&&Math.abs(f.vx)>2.9&&!f.guard;
  this.hammer(x-d*9,y+(running?Math.sin(t*.24)*4:0),d,f.guard?-.15:-1.05+(running?Math.sin(t*.24)*.14:0),h*.68);
 },
 projectile(o){
  const {x,y,size:r,visual}=o;
  if(visual==='joseph-barricade-wall')return true;
  if(visual==='joseph-timber'){
    const angle=prefs.motion?o.age*.24*Math.sign(o.vx||1):0;
    for(let i=1;i<=4;i++)circle(x-o.vx*i,y-o.vy*i,3+i,'#c69a6355');
    this.timber(x,y,r*2,r*.56,angle,true);return true;
  }
  if(visual==='joseph-wall-beam'){this.timber(x,y,r*.45,r*1.9,0,true);this.timber(x,y,r*1.5,15,.7,true);return true}
  if(visual==='joseph-roof'){for(let i=0;i<4;i++)this.timber(x,y+(i-1.5)*15,r*1.9,17,0,true);return true}
  return false;
 },
 cinematic(g,f,p){
  ct.save();box(0,0,1440,810,'#2f160d55');glow(720,190,360,'#f6b866',.36);
  const q=prefs.motion?p:.7;
  for(let i=0;i<7;i++)this.timber(100+i*205,110+Math.sin(i*2.4+q)*35,165,18,i%2?.19:-.19,true);
  this.hammer(f.x+f.face*16,f.y-f.size*.66,f.face,-1.7,f.size*1.15,true);
  ct.restore();
 },
 effect(o){
  const {kind,x,y,size:r}=o;
  if(!kind.startsWith('joseph-'))return false;
  const p=clamp(o.age/o.life,0,1);
  ct.save();
  if(kind==='joseph-enclosure-warning'){
    const floor=o.extra?.floorY??y+55;
    ct.globalAlpha*=.65;
    box(x-r,floor-12,r*2,12,'#f1a95c70');
    line(x-r,floor,x+r,floor,'#ffc778',4);
    circle(x,y,r,null,'#ffbf658c',3);
    for(const j of [-1,1])line(x+j*r,y-160,x+j*r,floor,'#ffcc80',3);
    ct.restore();return true;
  }
  ct.globalAlpha*=1-p;
  if(kind==='joseph-rise'||kind==='joseph-build'){
    for(let i=0;i<5;i++){const u=i-2;circle(x+u*r*.22,y+28-p*75,8+i*2,'#e9be9870');this.timber(x+u*r*.3,y+10-p*25,15,6,u*.2)}
  }else{
    const big=kind==='joseph-collapse',n=big?18:8;
    if(big||kind==='joseph-hammer-impact'){circle(x,y,r*(.35+p*.65),null,'#f7bd76',big?9:5);glow(x,y,r*.8,'#f6ba74',.55)}
    for(let i=0;i<n;i++){
      const a=i*2.4,rr=r*(.18+p*.8);
      this.timber(x+Math.cos(a)*rr,y+Math.sin(a)*rr+p*p*40,big?36:16,big?12:6,a+p*3);
      circle(x+Math.cos(a)*rr*.8,y+Math.sin(a)*rr*.8+10,big?18:9,'#d7b58c77');
    }
  }
  ct.restore();return true;
 }
};
