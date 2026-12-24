'use strict';
// Jesus-only presentation. No randomness or damage/collision changes in these hooks.
const jesusVisuals={
  hand(x,y,d,angle,scale=1){
    ct.save();ct.translate(x,y);ct.scale(d*scale,scale);ct.rotate(angle);
    // Open fingers, thumb and palm, with the cream sleeve behind them.
    line(-31,0,-8,0,'#b8a780',14);line(-31,-2,-8,-2,'#fff1d2',9);
    poly([-10,-8,1,-10,18,-9,22,-6,20,-3,11,-2,23,0,22,4,12,5,19,8,16,11,5,9,0,6,-5,14,-10,12,-7,3], '#dca777','#78513c',1.2);
    ct.restore();
  },
  fighter(g,f){
    if(f.stun||f.dodge||f.boss>=0)return;
    const h=f.size,d=f.attack?.d??f.face,x=f.x+d*h*.19,y=f.y-h*.54,a=f.attack;
    const progress=f.cast?clamp((g.t-f.cast.start)/f.cast.duration,0,1):1;
    if(f.cast?.name==='Divine Palm'||(!a&&f.specialName==='Divine Palm'&&f.pose>0&&f.badge>0)){
      const reach=18+progress*36;
      this.hand(x+d*reach,y,d,-.08,.92);
      glow(x+d*(reach+13),y,32,'#ffdf78',.66);
    }else if(f.cast?.name==='Turning Tables'){
      this.hand(x+d*20,y+14-progress*32,d,-.8*progress,.9);
      prop(0,x+d*(43+progress*18),y+26-progress*52,85,61,d,-progress*1.4*d);
      glow(x+d*40,y,35,'#ffdf78',.25);
    }
    if(f.hold&&!a){
      this.hand(x+d*21,y+8,d,-.45);this.hand(x-d*10,y-11,-d,.4,.85);
    }
    if(a){
      const p=clamp(a.age/Math.max(1,a.start+(a.span??6)),0,1);
      const hit=a.age>=a.start,aim=a.y<0?-Math.PI*.43:a.y>0?Math.PI*.40:0;
      const combo=f.step??0;
      let angle=aim,reach=h*.42,trail=.45;
      if(a.type==='light'){
        if(combo===0){reach*=hit?1.12:.45;angle-=.13}
        else if(combo===1){angle+=-1.15+2.3*p;trail=.95}
        else {reach*=hit?1.33:.35;angle+=.03;trail=.65}
      }else if(a.type==='heavy'){angle+=-1.25+2.5*p;reach*=1.38;trail=1.05}
      else if(a.type==='grab'){reach*=hit?.95:.5;angle+=.12}
      const hx=x+d*Math.cos(angle)*reach,hy=y+Math.sin(angle)*reach;
      if(hit&&a.type!=='grab'){
        ct.save();ct.translate(x,y);ct.scale(d,1);ct.strokeStyle='#ffe8a7b0';ct.lineWidth=a.type==='heavy'?7:4;
        ct.beginPath();ct.arc(0,0,reach,angle-trail,angle+.18);ct.stroke();ct.restore();
        glow(hx,hy,28,'#ffdf78',.43);
      }
      this.hand(hx,hy,d,angle,.88);
      if(a.type==='grab'||combo===2&&a.type==='light')this.hand(hx-d*15,hy+20,d,angle,.78);
    }
    if(f.specialName==='Ascension'&&f.recover&&f.badge>0){
      const phase=prefs.motion?g.t*.18:0;
      glow(f.x,f.y+14,73,'#ffd66f',.5);
      for(let i=0;i<5;i++){
        const xx=f.x+Math.sin(phase+i*1.4)*28,yy=f.y+24+i*10;
        glow(xx,yy,25,'#fff2b5',.42);
        star(xx,yy,5+i,'#fff2c4');
      }
    }
  },
  projectile(o){
    const {x,y,size:r,age,visual}=o,d=Math.sign(o.vx)||1;
    if(visual==='jesus-palm'){
      glow(x,y,r*1.25,'#ffc94d',.8);
      ct.save();ct.translate(x,y);ct.scale(d,1);
      for(let i=0;i<3;i++){
        ct.strokeStyle=['#fff7cf','#ffe39a','#e6ad3c88'][i];ct.lineWidth=6-i;
        ct.beginPath();ct.ellipse(-i*10,0,r*.27,r*.72-i*5,0,-Math.PI*.55,Math.PI*.55);ct.stroke();
      }
      line(-r*1.3,-r*.26,-r*.25,-r*.15,'#ffe4a57c',3);line(-r*1.3,r*.26,-r*.25,r*.15,'#ffe4a57c',3);
      ct.restore();
    }else if(visual==='jesus-table'){
      const angle=prefs.motion?age*.19*d:0;
      prop(0,x,y,r*1.95,r*1.55,d,angle);
      for(let i=0;i<3;i++)circle(x-d*(r*.7+i*10),y+Math.sin(age*.2+i)*12,3,'#f7d06a');
    }else return false;
    return true;
  },
  cinematic(g,f,p){
    const phase=prefs.motion?p:.5;
    const cx=f.x,cy=105,fade=Math.min(1,.2+phase*3);
    ct.save();ct.globalAlpha*=fade;
    glow(cx,cy,330,'#ffd36b',.6);
    for(let i=0;i<9;i++){
      const xx=cx+(i-4)*156;
      poly([cx-15,cy,xx-46,810,xx+46,810,cx+15,cy],'#ffe6a022');
    }
    for(let i=0;i<11;i++){
      const x=80+i*132,y=110+Math.sin(i*1.7+phase*4)*24;
      glow(x,y,96,'#fff3cf',.48);glow(x+30,y+15,62,'#fff9df',.38);
    }
    circle(cx,cy,52+phase*36,null,'#fff5bacc',3);
    ct.restore();
  },
  effect(o){
    const {x,y,size:r,kind}=o,p=clamp(o.age/o.life,0,1),fade=1-p;
    ct.save();
    if(kind==='jesus-peace'){
      ct.globalAlpha*=fade;circle(x,y,r,null,'#ffe4a8',3);
      circle(x,y,r*(.35+.65*p),null,'#fff9dc',5);
      glow(x,y,r*.45,'#ffe8a3',.3);
    }else if(kind==='jesus-extinguish'){
      ct.globalAlpha*=fade;
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4,rr=r*(.2+p*.9);
        star(x+Math.cos(a)*rr,y+Math.sin(a)*rr,5*fade,'#fff5c3');
      }
    }else if(kind==='jesus-table-impact'){
      ct.globalAlpha*=fade;
      for(let i=0;i<9;i++){
        const a=i*2.4,rr=r*(.28+p*1.2),xx=x+Math.cos(a)*rr,yy=y+Math.sin(a)*rr+p*p*34;
        if(i%2)circle(xx,yy,5,'#e0af38','#fff0a5',1);
        else {ct.save();ct.translate(xx,yy);ct.rotate(a+p*3);box(-8,-3,16,6,'#a66e37');ct.restore()}
      }
    }else if(kind==='jesus-ascension'){
      ct.globalAlpha*=fade;
      const grad=ct.createLinearGradient(x-r,0,x+r,0);
      grad.addColorStop(0,'#ffdd7100');grad.addColorStop(.5,'#ffe8abbb');grad.addColorStop(1,'#ffdd7100');
      box(x-r,y-300*p-65,r*2,300*p+100,grad);
      for(let i=0;i<6;i++)glow(x+Math.sin(i*2)*r*.7,y-i*9,37,'#fff1d3',.42);
    }else if(kind==='jesus-water'){
      ct.globalAlpha*=fade;
      ct.translate(x,y);ct.scale(1,.24);
      circle(0,0,r*.53,'#70e5ff38','#defaff',3);
      circle(0,0,r*(.48+p*.5),null,'#71dffa',4);
      circle(0,0,r*(.23+p*.45),null,'#e8fdff',3);
      for(let i=0;i<6;i++)circle(Math.cos(i*1.05)*r*.65,Math.sin(i*1.05)*r*.65,4,'#e4fcff');
    }else if(kind==='jesus-landing'){
      // Full radius is shown even with reduced motion. A second ring marks the impact.
      circle(x,y,r,'#ffca4820','#ffe3a6bb',3);
      glow(x,y,r*.5,'#ffcc5b',.32);
      const grad=ct.createLinearGradient(x-r*.24,0,x+r*.24,0);
      grad.addColorStop(0,'#ffdb7600');grad.addColorStop(.5,'#fff2b45e');grad.addColorStop(1,'#ffdb7600');
      box(x-r*.24,y-640,r*.48,765,grad);
      ct.translate(x,y+125);ct.scale(1,.23);
      circle(0,0,r,null,'#ffe39a',4);circle(0,0,r*(prefs.motion?1-p*.8:.5),null,'#fff6d5',5);
    }else if(kind==='jesus-descent'){
      ct.globalAlpha*=fade;
      glow(x,y-80,r*.75,'#ffd76a',.75);
      for(let i=0;i<7;i++){
        const xx=x+(i-3)*r*.22;
        poly([x,y,xx-14,y-270*fade,xx+14,y-270*fade],'#fff0b980');
      }
      ct.translate(x,y);ct.scale(1,.24);circle(0,0,r*(.5+p*.5),null,'#fff4c7',12*fade);
    }else {ct.restore();return false}
    ct.restore();return true;
  }
};
