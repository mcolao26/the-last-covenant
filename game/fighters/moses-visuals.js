'use strict';
// Visual-only hooks for Moses. All positions/timing come from the simulation;
// these drawings do not change collision, damage, or random state.
const mosesVisuals={
  ground(g,f){
    if(f.ground<0)return;
    const h=f.size;
    ct.save();ct.translate(f.x,f.y-2);ct.scale(1,.24);
    circle(0,0,h*.48,'#64e8ff18','#64e8ff85',3);
    circle(0,0,h*.38,null,'#d2fcff60',1.5);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3+(prefs.motion?g.t*.01:0);
      gem(Math.cos(a)*h*.45,Math.sin(a)*h*.45,4,'#e4fdff');
    }
    ct.restore();
  },
  staff(x,y,d,angle,length,charged=false){
    const dx=Math.cos(angle)*length,dy=Math.sin(angle)*length;
    const ax=x-d*dx*.24,ay=y-dy*.24,bx=x+d*dx*.76,by=y+dy*.76;
    if(charged)glow(bx,by,36,'#64e8ff',.68);
    ct.save();ct.lineCap='round';
    line(ax,ay,bx,by,'#39271b',10);
    line(ax,ay,bx,by,'#b88648',6);
    line(ax,ay-1,bx,by-1,'#f4d69c',2);
    circle(bx,by,5,charged?'#ccfaff':'#e9c578','#674628',2);
    ct.restore();
  },
  fighter(g,f){
    // The sprite atlas remains intact. Staff motion is layered over the existing attack pose.
    const h=f.size,d=f.attack?.d??f.face,x=f.x+d*h*.15,y=f.y-h*.52,a=f.attack;
    if(f.stun||f.dodge||f.boss>=0)return;
    if(f.cast?.name==='Serpent Staff'){
      const p=clamp((g.t-f.cast.start)/f.cast.duration,0,1);
      this.staff(x,y,d,-1.2+p*1.2,h*.87,true);
      glow(x+d*(18+36*p),y,24+p*10,'#64e8ff',.55);
      return;
    }
    if(f.specialName==='Serpent Staff'&&f.pose>0&&f.badge>0&&!a){
      this.staff(x,y,d,0,h*.88,true);return;
    }
    if(f.hold){
      this.staff(x,y,d,-1.15,h*.96,true);return;
    }
    if(a){
      const p=clamp(a.age/Math.max(1,a.start+(a.span??6)),0,1);
      const hit=a.age>=a.start;
      const aim=a.y<0?-Math.PI*.35:a.y>0?Math.PI*.3:0;
      let angle=aim,len=h*.91,offset=0;
      if(a.type==='light'){
        if((f.step??0)===0){angle+=-.10;offset=hit?Math.sin(p*Math.PI)*28:-14;}
        else if(f.step===1){angle+=-1.3+2.6*p;len=h*1.02;}
        else {angle+=.06;offset=hit?Math.sin(p*Math.PI)*43:-18;len=h*1.12;}
      }else if(a.type==='heavy'){angle=aim-1.85+3.5*p;len=h*1.16}
      else if(a.type==='grab'){angle=aim+.15;offset=hit?19:-10;len=h*.76}
      if(hit&&a.type!=='grab'){
        ct.save();ct.translate(x,y);ct.scale(d,1);ct.strokeStyle='#e4fcff80';ct.lineWidth=4;
        ct.beginPath();ct.arc(0,0,len*.77,angle-.48,angle+.18);ct.stroke();ct.restore();
      }
      this.staff(x+d*offset,y,d,angle,len,a.type==='heavy');
    }
    if(f.specialName==='Pillar of Fire'&&f.recover&&f.badge>0){
      const phase=g.t*.22;
      ct.save();ct.globalAlpha=.68;
      glow(f.x,f.y+24,72,'#ff922e',.75);
      for(let i=0;i<5;i++){
        const off=Math.sin(phase+i*1.6)*22;
        poly([f.x+off-13,f.y+65,f.x+off+14,f.y+65,f.x+off*.5,f.y-22-i*5],
          i%2?'#ffcf65b0':'#ff793eb0');
      }
      ct.restore();
    }
  },
  curtain(x,y,w,h,phase,d,alpha=1){
    ct.save();ct.translate(x,y);ct.scale(d,1);ct.globalAlpha*=alpha;
    const grad=ct.createLinearGradient(-w/2,0,w/2,0);
    grad.addColorStop(0,'#073e67de');grad.addColorStop(.5,'#1595c9ed');grad.addColorStop(.8,'#76e5f8e8');grad.addColorStop(1,'#e4fbffdc');
    ct.beginPath();ct.moveTo(-w*.48,h*.5);ct.lineTo(-w*.48,-h*.5);
    ct.quadraticCurveTo(w*.25,-h*.65,w*.42,-h*.28);
    for(let i=0;i<=12;i++){
      const yy=-h*.28+i*h*.78/12;
      ct.lineTo(w*.42+Math.sin(i*.9+phase)*w*.07,yy);
    }
    ct.closePath();ct.fillStyle=grad;ct.fill();
    ct.strokeStyle='#c9f7ffb5';ct.lineWidth=3;ct.stroke();
    for(let i=0;i<8;i++){
      const yy=((i*h*.19+phase*15)%h)-h*.5,xx=w*(.08+.23*Math.sin(i*2.1));
      line(xx-w*.2,yy,xx+w*.14,yy+h*.035,'#d8fbff88',2.5);
      circle(w*.45+Math.sin(i*2+phase)*w*.09,yy,3+i%3,'#effdffb8');
    }
    ct.restore();
  },
  projectile(o){
    const {x,y,size:r,age:t,life,visual}=o,d=Math.sign(o.vx)||1;
    const phase=prefs.motion?t:0;
    if(visual==='moses-serpent'){
      ct.save();ct.translate(x,y);ct.scale(d,1);
      ct.strokeStyle='#4b8e58a0';ct.lineWidth=10;ct.lineCap='round';ct.beginPath();
      for(let j=0;j<=12;j++){
        const xx=-r*1.8+j*r*1.8/12,yy=Math.sin(j*.8-phase*.36)*r*.17;
        if(j===0)ct.moveTo(xx,yy);else ct.lineTo(xx,yy);
      }
      ct.stroke();ct.restore();
      prop(1,x,y+Math.sin(phase*.36)*r*.12,r*2,r*1.88,d,Math.sin(phase*.27)*.15);
    }else if(visual==='moses-locust'){
      for(let i=0;i<6;i++){
        const xx=x+Math.sin(phase*.25+i*2.1)*r,yy=y+Math.cos(phase*.31+i*3)*r;
        const wing=3+Math.abs(Math.sin(phase*.8+i))*5;
        line(xx-4,yy-wing,xx+3,yy,'#dfc995a8',3);
        line(xx-4,yy+wing,xx+3,yy,'#dfc995a8',3);
        circle(xx,yy,4,'#472e17','#d6a652',1);
      }
    }else if(visual==='moses-pillar'){
      glow(x,y,r*1.45,'#ff7833',.7);
      for(let i=0;i<7;i++){
        const xx=x+Math.sin(i*2+phase*.3)*r*.30,yy=y+i*r*.22;
        poly([xx-16,yy+27,xx+16,yy+27,xx+Math.sin(i)*8,yy-44],
          i%2?'#ffbd51d9':'#ff713dc0');
      }
      glow(x,y,r*.75,'#ffe5a1',.7);
    }else if(visual==='moses-tablets'){
      ct.save();
      if(life<60)ct.globalAlpha*=.45+.55*life/60;
      glow(x,y,r*1.25,'#64e8ff',.4);
      prop(2,x,y,r*2,r*2,1);
      if(life<60){
        poly([x-12,y-r*.6,x+4,y-8,x-11,y+8,x+5,y+r*.7],'#03152699','#cdf9ff82',2);
      }
      ct.restore();
    }else if(visual==='moses-tide'){
      this.curtain(x,y,r*1.6,r*2,phase*.23,d);
    }else return false;
    return true;
  },
  cinematic(g,f,p){
    const phase=prefs.motion?p:.7,rise=clamp(phase*2.5,0,1);
    const h=100+rise*580;
    // Rising water remains behind the existing Revelation banner.
    this.curtain(165,640-h/2,265,h,phase*15,1,.85);
    this.curtain(1275,640-h/2,265,h,phase*15,-1,.85);
    glow(720,565,165,'#64e8ff',.23+rise*.2);
    this.staff(f.x+f.face*f.size*.15,f.y-f.size*.6,f.face,-1.38,f.size*1.15,true);
  },
  effect(o){
    if(o.kind!=='moses-aftermath')return false;
    const fade=clamp(1-o.age/o.life,0,1);
    ct.save();ct.globalAlpha=fade*.42;
    for(let i=0;i<8;i++){
      const t=prefs.motion?o.age*.06:0,yy=o.y-9+i*5;
      line(o.x-o.size+i*18,yy,o.x+o.size-i*18,yy+Math.sin(t+i)*5,'#a3efff',2);
    }
    const grad=ct.createLinearGradient(0,o.y-62,0,o.y+18);
    grad.addColorStop(0,'#a3efff00');grad.addColorStop(1,'#64e8ff70');
    box(o.x-o.size,o.y-62,o.size*2,80,grad);ct.restore();
    return true;
  }
};
