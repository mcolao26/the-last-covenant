'use strict';
// All visuals are driven by simulation/snapshot state; they never change combat.
const abrahamVisuals={
  staff(x,y,d,angle,len,charged=false){
    const dx=Math.cos(angle)*len,dy=Math.sin(angle)*len;
    const ax=x-d*dx*.25,ay=y-dy*.25,bx=x+d*dx*.75,by=y+dy*.75;
    ct.save();ct.lineCap='round';
    if(charged)glow(bx,by,38,'#efbaf9',.7);
    line(ax,ay,bx,by,'#4b281a',10);
    line(ax,ay,bx,by,'#bc8146',6);
    line(ax,ay-1,bx,by-1,'#ffe4a7',2);
    ct.translate(bx,by);ct.scale(d,1);ct.rotate(angle);
    ct.strokeStyle='#b78043';ct.lineWidth=6;ct.beginPath();ct.arc(-3,-9,10,Math.PI*.50,Math.PI*2.08);ct.stroke();
    ct.restore();
  },
  stone(x,y,w,h,i){
    const c=['#887e72','#ab9b82','#746a61'][i%3];
    poly([x,y+h*.12,x+w*.1,y,x+w*.89,y+h*.06,x+w,y+h*.32,x+w*.94,y+h*.94,x+w*.09,y+h,x,y+h*.7],c,'#44362e',1.8);
    line(x+w*.11,y+h*.15,x+w*.87,y+h*.14,'#e2cf9c88',2);
  },
  platform(g,p){
    if(p.visual!=='abraham-altar')return false;
    const {x,y,w,ttl}=p,t=prefs.motion?g.t*.15:0,fade=clamp(ttl/22,0,1);
    ct.save();ct.globalAlpha*=fade;
    // The visible cap is exactly as wide as the collision platform.
    for(let row=0;row<2;row++){
      const n=row?3:4,v=w/n;
      for(let i=0;i<n;i++)this.stone(x+i*v+(row?3:0),y+row*18+2,row?v-5:v-1,20,i+row);
    }
    line(x,y,x+w,y,'#ffe2ae',3);
    line(x+5,y+39,x+w-5,y+39,'#392b20',3);
    const cx=x+w/2;
    glow(cx,y-9,36,'#ffbb4b',.44);
    for(let i=0;i<3;i++){
      const z=Math.sin(t+i*1.4)*4;
      poly([cx-8-i*3,y,cx+8+i*3,y,cx+z,y-20-i*5],i===1?'#ffde77':'#e9944dba');
    }
    if(ttl<45){
      line(x+w*.2,y+3,x+w*.29,y+14,'#30251e',2);
      line(x+w*.29,y+14,x+w*.21,y+20,'#30251e',2);
      line(x+w*.72,y+20,x+w*.8,y+37,'#30251e',2);
    }
    ct.restore();return true;
  },
  fighter(g,f){
    if(f.boss>=0)return;
    const h=f.size,x=f.x,y=f.y-h*.53,d=f.attack?.d??f.face,a=f.attack,t=prefs.motion?g.t:0;
    const earned=f.r.traits.earnedBarrier;
    if(earned&&f.barrier&&f.barrierTime>0){
      const r=h*.67,fade=Math.min(1,f.barrierTime/35);
      ct.save();ct.globalAlpha*=fade;
      circle(x,y,r,'#dfb6ff20','#f3ceffcc',3);
      circle(x,y,r-6,null,'#ffdda387',1.5);
      for(let i=0;i<earned.hits;i++){
        const u=t*.035+i*TAU/earned.hits;
        star(x+Math.cos(u)*r,y+Math.sin(u)*r,8,'#ffe6a7',5,u);
      }
      ct.restore();
    }else if(earned){
      for(let i=0;i<Math.min(f.hitCount??0,earned.hits-1);i++){
        const u=-Math.PI/2+(i-.5)*.48;
        star(x+Math.cos(u)*h*.5,y+Math.sin(u)*h*.53,8,'#ffe3ae',5,t*.03);
      }
    }
    if(f.stun||f.dodge)return;
    if(f.cast){
      const p=clamp((g.t-f.cast.start)/f.cast.duration,0,1);
      if(f.cast.name==="Ram’s Charge"){
        this.staff(x+d*15,y,d,-1.3+1.3*p,h*.96,true);
        glow(x+d*(35+30*p),y,32,'#e6bdfe',.6);
        if(p>.3){ct.save();ct.globalAlpha*=p*.55;prop(3,x+d*66,y+16,74*p,55*p,d);ct.restore()}
      }else if(f.cast.name==="Stars of Promise"){
        this.staff(x+d*16,y,d,-.7+.45*p,h*.9,true);
        glow(x+d*46,y,35,'#c99bff',.5);star(x+d*46,y,8+16*p,'#ffdf93',5,t*.08);
        for(let i=0;i<3;i++){const u=t*.12+i*TAU/3;star(x+d*46+Math.cos(u)*26,y+Math.sin(u)*26,4,'#f0c4ff')}
      }else if(f.cast.name==="Altar of Stone"){
        this.staff(x+d*8,y+12,d,1.12,h*.85,true);
        for(let i=0;i<3;i++)this.stone(x+d*72-55+i*36,f.y-77+(1-p)*(28+i*8),33,18,i);
      }
    }
    if(f.specialName==="Desert Wind"&&f.recover&&f.badge>0){
      for(let i=0;i<5;i++){
        const u=t*.27+i*1.2;
        circle(x+Math.sin(u)*38,f.y+10+i*10,8,'#dbb68065');
        star(x+Math.cos(u)*32,f.y+i*10,4,'#fff0b8');
      }
    }
    if(f.hold&&!a){this.staff(x+d*16,y,d,-1.1,h*.94,true);return}
    if(a){
      const p=clamp(a.age/Math.max(1,a.start+(a.span??6)),0,1),hit=a.age>=a.start;
      const aim=a.y<0?-Math.PI*.42:a.y>0?Math.PI*.40:0;
      let angle=aim,len=h*.88,offset=0;
      if(a.type==='heavy'){angle+=-1.65+3*p;len*=1.22}
      else if(a.type==='grab'){angle+=.1;offset=hit?19:-9;len*=.8}
      else if((f.step??0)===1){angle+=-1.1+2.2*p;len*=1.1}
      else if(f.step===2){offset=hit?35:-16;len*=1.12}
      else offset=hit?20:-10;
      if(a.air&&a.type!=='grab')angle+=Math.sin(p*Math.PI)*.42;
      this.staff(x+d*(h*.15+offset),y,d,angle,len,a.type==='heavy'||f.step===2);
      if(hit){
        const hx=x+d*Math.cos(angle)*len*.75,hy=y+Math.sin(angle)*len*.75;
        if(a.type==='grab'){circle(hx,hy,24,null,'#e8bdff',3);star(hx,hy,10,'#ffe8a6')}
        else{ct.save();ct.translate(x,y);ct.scale(d,1);ct.strokeStyle='#f5cbff9e';ct.lineWidth=a.type==='heavy'?7:4;ct.beginPath();ct.arc(0,0,len*.76,angle-.65,angle+.32);ct.stroke();ct.restore();glow(hx,hy,25,'#e6c5ff',.5)}
      }
    }
  },
  ram(o){
    const {x,y,size:r}=o,d=Math.sign(o.vx)||1,t=prefs.motion?o.age*.48:0;
    const w=r*2.25,h=r*1.72,unitX=w/331,unitY=h/245,bob=prefs.motion?Math.abs(Math.sin(t))*5:0;
    for(let i=1;i<=5;i++)circle(x-d*(r*.7+i*11),y+r*.47+Math.sin(t+i)*4,5+i*2,'#d2aa7770');
    ct.save();ct.translate(x,y-bob);ct.scale(d,1);
    // Animate the two leg regions of the existing ram art while leaving its
    // face, horns and torso intact. Strips keep the legs connected to the body.
    const hip=142;
    img('prop',919,42,331,hip,-w/2,-h/2,w,hip*unitY);
    for(const side of [-1,1]){
      const sx=side<0?0:164,sw=side<0?165:167;
      const stride=prefs.motion?Math.sin(t)*side*22:0,lift=prefs.motion?Math.max(0,Math.cos(t)*side)*13:0;
      for(let row=hip;row<245;row+=10){
        const end=Math.min(row+10,245),p=(row-hip)/(245-hip),q=(end-hip)/(245-hip);
        img('prop',919+sx,42+row,sw,end-row,-w/2+(sx+stride*p*p)*unitX,-h/2+(row-lift*p*p)*unitY,sw*unitX,(end-row-lift*(q*q-p*p))*unitY+.25);
      }
    }
    ct.restore();
  },
  projectile(o){
    const {x,y,size:r,age,life,visual}=o,t=prefs.motion?age:0;
    if(visual==='abraham-ram'){this.ram(o);return true}
    if(visual==='abraham-altar-wall')return true; // Drawn with its platform, not over the fighters.
    if(visual==='abraham-trap'){
      const armed=age>=o.trapArmFrames,fade=clamp(life/20,0,1);
      ct.save();ct.globalAlpha*=fade;
      glow(x,y,r*1.4,'#c991fa',armed?.65:.35);
      if(armed){
        const rr=o.triggerRadius;
        circle(x,y,rr,'#d495ff15','#e8b8ff9c',2);
        for(let i=0;i<5;i++){const u=i*TAU/5+t*.022;const v=u+TAU*2/5;line(x+Math.cos(u)*rr,y+Math.sin(u)*rr,x+Math.cos(v)*rr,y+Math.sin(v)*rr,'#e1c2ff5c',1.4)}
        circle(x,y,rr*(.88+.08*Math.sin(t*.16)),null,'#ffdea77e',1.6);
      }else for(let i=1;i<=4;i++)circle(x-o.vx*i*1.4,y-o.vy*i*1.4,5,'#d6b4ff79');
      star(x,y,r*(armed?.66:.52),'#f2caff',5,t*.075);star(x,y,r*.37,'#fff0bb',5,t*.075);
      ct.restore();return true;
    }
    if(visual==='abraham-rain-star'){
      for(let i=6;i>0;i--)circle(x,y-o.vy*i*.85,r*(.06+.045*(7-i)),'#e7c1ff70');
      glow(x,y,r*1.6,'#d5a5ff',.76);star(x,y,r*.98,'#ffdda7',5,t*.075);star(x,y,r*.62,'#fff5db',5,t*.075);
      return true;
    }
    return false;
  },
  cinematic(g,f,p){
    const phase=prefs.motion?p:.6;
    ct.save();
    box(0,0,1440,810,'#190e3855');glow(720,120,400,'#9e6dde',.37);
    for(let i=0;i<16;i++){
      const x=60+i*88,y=55+Math.sin(i*2.4)*45;
      star(x,y,4+(i%4)*2,'#fff0c4',5,phase*.5);
    }
    for(let i=0;i<12;i++){
      const x=92+i*114,y=160+Math.sin(i*.78+phase)*50;
      if(i<11)line(x,y,x+114,160+Math.sin((i+1)*.78+phase)*50,'#d6b5ffa0',2);
      glow(x,y,30,'#d3a6ff',.6);star(x,y,10,'#ffe2a3',5,phase);
    }
    this.staff(f.x+f.face*20,f.y-f.size*.62,f.face,-1.24,f.size*1.1,true);
    ct.restore();
  },
  effect(o){
    const {x,y,kind,size:r}=o,p=clamp(o.age/o.life,0,1),fade=1-p;
    if(!kind.startsWith('abraham-'))return false;
    ct.save();
    if(kind==='abraham-warning'||kind==='abraham-warning-second'){
      const second=kind==='abraham-warning-second',color=second?'#d4a5ff':'#ffe1a0',waiting=o.age<(o.extra?.delay??0);
      ct.globalAlpha*=waiting?.62:.38;
      box(x-r*.8,0,r*1.6,y,color+'17');
      line(x-r,0,x-r,y,color+'75',2);line(x+r,0,x+r,y,color+'75',2);
      ct.translate(x,y);ct.scale(1,.21);circle(0,0,r,null,color,4);circle(0,0,r*.62,null,color,2);ct.restore();return true;
    }
    ct.globalAlpha*=fade;
    if(kind==='abraham-ram-impact'){
      glow(x,y,r*1.25,'#ffe4aa',.6);
      for(let i=0;i<5;i++){const u=i*TAU/5;line(x+Math.cos(u)*r*.2,y+Math.sin(u)*r*.2,x+Math.cos(u)*r*(.6+p),y+Math.sin(u)*r*(.6+p),'#ffe2b3',4)}
    }else if(kind==='abraham-trap-burst'||kind==='abraham-trap-fade'||kind.includes('shield')){
      circle(x,y,r*(.35+.65*p),null,'#e6b6ff',kind==='abraham-trap-burst'?6:3);
      glow(x,y,r*.9,'#bc87eb',.6);
      for(let i=0;i<9;i++){const u=i*TAU/9;star(x+Math.cos(u)*r*(.4+.65*p),y+Math.sin(u)*r*(.4+.65*p),6,'#fff0bd')}
    }else if(kind==='abraham-wind'){
      for(let i=0;i<6;i++){const u=i*1.47+p*6;circle(x+Math.cos(u)*r*.45,y+65-i*18-170*p,18,'#e8c79672');star(x+Math.sin(u)*r*.43,y-i*13-100*p,5,'#fff0b5')}
    }else if(kind==='abraham-altar-crumble'){
      for(let i=0;i<7;i++){const u=i-3;this.stone(x+u*r*.27*(1+p),y+Math.abs(u)*3+p*p*55,17,11,i);circle(x+u*r*.3,y+20,10,'#dfc5a070')}
    }else{ct.restore();return false}
    ct.restore();return true;
  }
};
