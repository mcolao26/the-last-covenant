'use strict';
// Pure presentation; timing comes from host snapshots, not local timers.
const maryVisuals={
  // A narrow blue mantle with a gold hem, curved around the pose.
  mantle(x,y,h,d,angle,alpha=1){
    ct.save();ct.translate(x,y);ct.scale(d,1);ct.rotate(angle);ct.globalAlpha*=alpha;
    const grad=ct.createLinearGradient(-h*.65,0,h*.26,0);
    grad.addColorStop(0,'#154a9a66');grad.addColorStop(.5,'#367bd5bd');grad.addColorStop(1,'#c3e2ff88');
    ct.beginPath();ct.moveTo(12,-h*.22);
    ct.quadraticCurveTo(-h*.38,-h*.31,-h*.79,h*.02);
    ct.quadraticCurveTo(-h*.64,h*.40,-h*.29,h*.48);
    ct.quadraticCurveTo(-h*.1,h*.13,12,-h*.22);ct.fillStyle=grad;ct.fill();
    ct.strokeStyle='#ffe0a4a0';ct.lineWidth=2.4;ct.stroke();ct.restore();
  },
  fighter(g,f){
    if(f.boss>=0)return;
    const h=f.size,d=f.attack?.d??f.face,x=f.x,y=f.y-h*.53,a=f.attack,t=prefs.motion?g.t:0;
    if(f.ground<0&&f.vy>0&&!f.stun&&f.vy<=18&&!f.ultTime){
      this.mantle(x-d*12,y,h,d,Math.sin(t*.18)*.16,.38);
      for(let i=0;i<3;i++)star(x-d*(20+i*12),f.y-18-i*13+Math.sin(t*.13+i)*7,4,'#d8f0ffb0');
    }
    if(f.reflect>0){
      const p=Math.min(1,f.reflect/22);
      this.mantle(x,y,h*1.35,d,-.22,.7);
      glow(x,y,h*.9,'#89caff',.45);
      ct.save();ct.translate(x,y);ct.scale(d,1);ct.strokeStyle='#d2ecffe0';ct.lineWidth=4;
      ct.beginPath();ct.ellipse(0,0,h*.71,h*.68,0,-1.5,1.5);ct.stroke();ct.restore();
      circle(x,y,h*.76,'#addaff0c','#a3cfff70',2*p);
    }
    if(f.barrier&&f.barrierTime>0){
      const fade=Math.min(1,f.barrierTime/40),r=h*.68;
      ct.save();ct.globalAlpha*=fade;
      circle(x,y,r,'#9bd6ff26','#c9eaffd9',3);circle(x,y,r-5,null,'#a6caff75',1.5);
      for(let i=0;i<5;i++){const u=t*.057+i*Math.PI*2/5;star(x+Math.cos(u)*r,y+Math.sin(u)*r,6,'#f5f4dd',5,u)}
      ct.restore();
    }
    if(f.stun||f.dodge)return;
    if(f.cast?.name==="Radiant Stars"){
      const p=clamp((g.t-f.cast.start)/f.cast.duration,0,1);
      glow(x+d*42,y,30,'#a8d7ff',.7);
      for(let i=-1;i<=1;i++)star(x+d*(29+p*21),y+i*(11+p*13),8+p*6,'#f7f5dc',5,t*.11);
    }else if(f.cast?.name==="Intercession"){
      const p=clamp((g.t-f.cast.start)/f.cast.duration,0,1);
      circle(x,y,35+p*40,null,'#e5f7ffbd',3);glow(x,y,35+p*25,'#c5e9ff',.5);
    }
    if(f.specialName==="Heavenly Ascent"&&f.recover&&f.badge>0){
      this.mantle(x,y+15,h,d,-.48,.66);
      for(let i=0;i<5;i++){const xx=x+Math.sin(t*.19+i*1.6)*27;glow(xx,f.y+i*13,27,'#c9eaff',.42);star(xx,f.y+i*13,5,'#fff8df',5,t*.12)}
    }
    if(f.hold){glow(x+d*33,y,25+f.hold*.55,'#c6e9ff',.7);star(x+d*33,y,9+f.hold*.23,'#ecf8ff',5,t*.1)}
    if(a){
      const p=clamp(a.age/Math.max(1,a.start+(a.span??6)),0,1),hit=a.age>=a.start;
      const aim=a.y<0?-Math.PI*.42:a.y>0?Math.PI*.40:0;
      const combo=f.step??0;
      let angle=aim,reach=h*.47;
      if(a.type==='heavy'){angle+=-1.3+2.6*p;reach*=1.35}
      else if(a.type==='light'&&combo===1)angle+=-.85+1.7*p;
      else if(a.type==='light'&&combo===2)reach*=1.3;
      else reach*=hit?1:.6;
      const hx=x+d*Math.cos(angle)*reach,hy=y+Math.sin(angle)*reach;
      if(a.type==='grab'){
        circle(hx,hy,20+(hit?12:0),null,'#d0eaffd9',3);star(hx,hy,9,'#ffedbb',5);
      }else if(hit){
        if(a.type==='heavy'||combo===1||a.air)this.mantle(x,y,h*1.12,d,angle,.85);
        ct.save();ct.translate(x,y);ct.scale(d,1);ct.strokeStyle='#d6f2ffe0';ct.lineWidth=a.type==='heavy'?7:4;
        ct.beginPath();ct.arc(0,0,reach,angle-.75,angle+.28);ct.stroke();ct.restore();
        glow(hx,hy,combo===2?38:24,'#9ed9ff',.72);star(hx,hy,combo===2?15:9,'#fff5cb',5,t*.1);
      }
    }
  },
  projectile(o){
    if(o.visual!=="mary-star"&&o.visual!=="mary-ultimate-star")return false;
    const {x,y,size:r,age}=o,t=prefs.motion?age:0;
    for(let i=5;i>=1;i--)circle(x-o.vx*i*.62,y-o.vy*i*.62,r*(.08+.04*(6-i)),'#a0d7ff'+['00','28','35','48','60','80'][6-i]);
    glow(x,y,r*1.65,'#9dcfff',.7);star(x,y,r*1.1,'#f5e8b6',5,t*.085);star(x,y,r*.76,'#e8f6ff',5,t*.085);
    return true;
  },
  cinematic(g,f,p){
    const t=prefs.motion?p:0.65,x=f.x,y=Math.max(110,f.y-f.size-105);
    glow(x,y,320,'#9bcaff',.62);
    for(let i=0;i<7;i++)poly([x,y,x+(i-3)*175-28,810,x+(i-3)*175+28,810],'#d6edff22');
    ct.save();ct.globalAlpha*=Math.min(1,.25+t*2);
    for(let i=0;i<12;i++){
      const u=i*Math.PI/6+t*.5,r=95+Math.sin(t*Math.PI)*30;
      glow(x+Math.cos(u)*r,y+Math.sin(u)*r*.64,37,'#b5dfff',.65);
      star(x+Math.cos(u)*r,y+Math.sin(u)*r*.64,13,'#fff1b7',5,u);
    }
    ct.restore();
  },
  effect(o){
    const {x,y,size:r,kind}=o,p=clamp(o.age/o.life,0,1),fade=1-p;
    if(!['mary-star-impact','mary-reflect','mary-ascent','mary-shield-break','mary-shield-fade','mary-ring','mary-heal'].includes(kind))return false;
    ct.save();ct.globalAlpha*=fade;
    if(kind==='mary-star-impact'||kind==='mary-shield-break'){
      for(let i=0;i<9;i++){const u=i*Math.PI*2/9;star(x+Math.cos(u)*r*(.35+p),y+Math.sin(u)*r*(.35+p),5+4*fade,'#e6f6ff',5,u)}
    }else if(kind==='mary-reflect'||kind==='mary-shield-fade'||kind==='mary-ring'){
      circle(x,y,r*(.6+p*.6),null,'#b4eaff',4);circle(x,y,r*(.4+p*.7),null,'#fff7d6',2);
    }else if(kind==='mary-ascent'){
      const grad=ct.createLinearGradient(x-r,0,x+r,0);grad.addColorStop(0,'#a4d6ff00');grad.addColorStop(.5,'#e8f5ffb0');grad.addColorStop(1,'#a4d6ff00');
      box(x-r,y-280*p-50,r*2,280*p+90,grad);
      for(let i=0;i<6;i++)glow(x+Math.sin(i*2)*r*.6,y-i*8,35,'#ecf7ff',.5);
    }else{
      glow(x,y,r*1.35,'#c6eeff',.62);
      for(let i=0;i<8;i++){const u=i*Math.PI/4;star(x+Math.cos(u)*r*.65,y+Math.sin(u)*r*.65-p*40,7,'#fff4ce',5,u)}
    }
    ct.restore();return true;
  }
};
