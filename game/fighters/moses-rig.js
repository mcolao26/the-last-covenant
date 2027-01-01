'use strict';
// Moses review only. Coordinates are pixels in the four painted atlas frames.
(()=>{
 const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*ease(t));
 // Angles at preparation, first active tick and last active tick, in radians
 // relative to the painted thrust. The wrist never moves relative to the shaft.
 const arcs={
  jab:[.11,.03,.08],lift:[.52,.34,-.36],sweep:[-.57,-.31,.50],
  side:[-.21,.04,.32],up:[-.42,-.84,-1.06],down:[.04,.49,.64],
  air:[-.53,-.26,.47],forward:[.23,.04,.11],rise:[-.54,-.88,-1.16],
  dive:[.32,.93,1.12],heavy:[-.52,-.11,.21],grab:[.18,.1,.18]
 };
 function attackArc(s){
  if(s.y<0)return s.air?arcs.rise:arcs.up;
  if(s.y>0)return s.air?arcs.dive:arcs.down;
  if(s.type!=='light')return arcs[s.type];
  if(s.air)return s.side?arcs.forward:arcs.air;
  return s.side?arcs.side:[arcs.jab,arcs.lift,arcs.sweep][s.step];
 }
 function thrust(f,s,age,drawFrame){
  const arc=attackArc(s),[prep,hit,end]=arc;
  const extend=ease((age-s.start+2)/2);
  // Lift early on the return stroke, then drive the third cut down
  // through the target before the longer recovery.
  const phase=clamp((age-s.start)/s.span,0,1);
  const swing=ease(arc===arcs.lift?Math.sqrt(phase):arc===arcs.sweep?1-(1-phase)**2:phase);
  const recover=ease((age-s.start-s.span)/(s.duration-s.start-s.span));
  const angle=(prep+(hit-prep)*extend+(end-hit)*swing)*(1-recover)-.14*recover;
  // Shift the shoulders over the hips without stretching the arm or moving
  // the feet. Keep the hand and staff inside a single source rectangle.
  const reach=s.type==='heavy'?9:s.side?7:4;
  ct.translate((reach*extend-6*(1-extend))*(1-recover),s.y<0?-4*extend:0);
  ct.rotate(angle);ct.translate(-116,-166);
  ct.save();
  pathClip('M0 0H256V166H141L117 171Q60 171 0 221Z');
  // Gather only the trailing cloth on high strikes. The split is behind
  // the shoulder, clear of the painted hand, arm and staff.
  const gather=f.ground>=0?ease((-angle-.35)/.55):0;
  if(gather){
   const seam=82;
   ct.save();ct.translate(seam,0);ct.scale(1-.39*gather,1);ct.translate(-seam,0);
   drawFrame(1,0,seam+1);ct.restore();
   drawFrame(1,seam,256-seam);
  }else drawFrame(1);
  ct.restore();
  if(f.attack&&age>=s.start&&s.type!=='grab'){
   const heavy=s.type==='heavy';
   glow(239,127,heavy?30:20,'#89ffff',.66);
   ct.translate(239,127);ct.scale(heavy?1:.72,(end<hit?-1:1)*(heavy?1:.72));
   const edge=new Path2D('M1 -36 Q35 -15 12 23 Q25 -9 1 -36');
   ct.fillStyle='#a2fcff99';ct.fill(edge);
   ct.strokeStyle='#e3fff9';ct.lineWidth=2;ct.stroke(edge);
  }
 }

 function pathClip(d){ct.clip(new Path2D(d))}
 // Keep the original grip, wrist, sleeve and crook on one painted layer.
 // Coordinates below are pixels within the original 256px run frame.
 const tunic='M0 0H256V194H196L190 197Q182 194 170 209L166 221Q151 223 140 234L105 231L100 218Q96 195 90 198L78 194L69 194L60 190H0Z';
 const calf='M173 203Q181 195 184 201L196 229L202 233L188 243Q183 229 169 218Z';
 const sandal='M183 236L195 227Q203 231 212 228L227 221L231 235L185 258Z';
 function paintedRun(f,cycle){
  const key=costume(1,f.skin);
  const part=d=>{ct.save();pathClip(d);img(key,768,0,256,256,0,0,256,256);ct.restore()};
  // One step from heel contact through compression, push-off and flight.
  // Exchange near and far legs each step. Both feet use the same arc.
  const u=cycle%1;
  const bob=4*Math.sin(TAU*(u-.03));
  function leg(phase){
   let x,y,angle;
   if(phase<.69){
    x=178-126*phase;y=239;
    angle=.22+.29*ease(phase/.13)+.39*ease((phase-.46)/.23);
    y+=2*ease(phase/.13)-13*ease((phase-.46)/.23);
   }else{
    const keys=[[.69,91,228,.9],[.93,65,211,1.3],[1.22,89,208,1.18],
     [1.53,143,218,.84],[1.82,188,226,.08],[2,178,239,.22]];
    const i=keys.findIndex((k,j)=>j>0&&k[0]>=phase);
    const a=keys[i-1],b=keys[i];
    [x,y,angle]=mix(a,b,(phase-a[0])/(b[0]-a[0])).slice(1);
   }
   // Solve the knee forward. Rotate the painted calf and sandal independently.
   const dx=x-132,dy=y-159-bob,d=Math.hypot(dx,dy);
   const bend=Math.sqrt(Math.max(0,46*46-d*d/4));
   const kx=132+dx/2+dy*bend/d,ky=Math.max(187+bob,159+bob+dy/2-dx*bend/d);
   ct.save();ct.translate(x,y);
   ct.save();ct.rotate(Math.atan2(ky-y,kx-x)-Math.atan2(-29,-15));
   ct.scale(1,Math.hypot(kx-x,ky-y)/32.65);
   ct.translate(-193,-236);part(calf);ct.restore();
   ct.rotate(angle);ct.translate(-193,-236);part(sandal);ct.restore();
  }
  leg((cycle+1)%2);leg(cycle);
  ct.save();ct.translate(0,bob);part(tunic);ct.restore();
 }
 function travel(g,f){
  const unit=f.size*1.267/256;
  ct.save();ct.scale(unit,unit);
  if(f.ground<0){
   // Keep the tucked knees and raised staff intact through the apex.
   const fall=ease((f.vy+12)/26);
   ct.translate(0,-94);ct.rotate(prefs.motion?-.11+.23*fall:0);ct.translate(0,94);
   ct.translate(-128,-254);
   const key=costume(1,f.skin);
   const layer=(clip,x,y,angle)=>{
    ct.save();ct.translate(x,y);ct.rotate(angle);ct.translate(-x,-y);
    pathClip(clip);img(key,512,0,256,256,0,0,256,256);ct.restore();
   };
   // Unfold the sandals below the hem as gravity takes over.
   const extend=prefs.motion?ease((f.vy+3)/19):0;
   layer('M76 216L97 213L103 206L119 218L107 256H76Z',107,214,-.34*extend);
   layer('M131 201L149 191L162 191L162 207L149 236H127Z',154,193,-.68*extend);
   layer('M0 0H256V198H166Q152 181 146 198L137 201L121 225L99 207L92 214H0Z',0,0,0);
  }else if(prefs.motion&&Math.abs(f.vx)>2.9){
   ct.translate(-128,-254);paintedRun(f,f.stridePhase||0);
  }else{
   const land=f.touchdown==null?0:1-ease((g.t-f.touchdown)/8);
   // The crook and both sandals stay planted as the chest rises.
   if(prefs.motion)ct.scale(1,1+.008*Math.sin(g.t*.069)-.073*land);
   img(costume(1,f.skin),0,0,256,256,-128,-254,256,256);
  }
  ct.restore();
 }
 // Reuse whole painted grips. Special timelines are derived from simulation
 // counters so a stopped, stepped or interrupted move cannot keep animating.
 function stance(drawFrame,air){
  ct.save();
  pathClip(air?'M76 207Q97 174 123 154L153 153L181 157L192 162L203 256H76Z':'M24 220Q56 204 75 173L111 161L128 166L138 172H256V256H0Z');
  drawFrame(air?2:1);ct.restore();
  ct.translate(air?141:116,air?148:166);
 }
 function raised(drawFrame,angle){
  ct.rotate(angle);ct.translate(-140,-144);
  pathClip('M0 0H256V159L180 157Q168 151 146 152L126 154L85 176L56 208H0Z');
  drawFrame(2);
 }
 function braced(drawFrame,angle){
  ct.rotate(angle);ct.translate(-147,-166);
  pathClip('M0 0H256V173H183L162 167L136 173L88 182L39 188L0 190Z');
  drawFrame(3);
 }
 function command(drawFrame,angle,color,power){
  ct.rotate(angle);ct.translate(-116,-166);
  ct.save();pathClip('M0 0H256V166H141L117 171Q60 171 0 221Z');drawFrame(1);ct.restore();
  glow(239,127,18+power*28,color,.72);
  star(239,127,6+power*6,'#fff4d5',4,angle);
 }
 function specialPose(g,f,air,drawFrame){
  if(f.ultTime){
   const u=f.r.ultimate;
   const intro=g.cin?.f===f,elapsed=u.duration-f.ultTime;
   stance(drawFrame,air);
   if(intro||elapsed<9){
    const p=intro?1-g.cin.t/u.cinematicFrames:1;
    raised(drawFrame,.18-.46*ease(p*1.6)+.45*ease(elapsed/9));
    glow(181,66,28+34*p,'#62edff',.8);
    star(181,66,10+12*p,'#fff4d8',6,p);
   }else if(elapsed<64){
    const close=ease((elapsed-40)/20);
    command(drawFrame,-.24+.55*close,'#82edff',1-close*.4);
   }else braced(drawFrame,-.16-.21*ease((elapsed-64)/10));
   return;
  }
  const {side,up,down}=f.r.specials;
  if(f.specialName===side.name){
   const t=side.cooldown-f.cool;
   stance(drawFrame,air);
   if(t<25)command(drawFrame,.23-.52*ease(t/24),'#ffc754',1-(t%4)/6);
   else braced(drawFrame,-.05-.28*ease((t-25)/7));
  }else if(f.specialName===up.name){
   const t=up.cooldown-f.cool;
   ct.translate(128,157);ct.rotate(-.22+.31*ease(t/18));ct.translate(-128,-157);
   drawFrame(2);
   glow(181,66,28,'#ffaf32',.75);
   star(181,66,11,'#fff3b0',4);
  }else if(f.specialName===down.name){
   const t=down.cooldown-f.cool;
   stance(drawFrame,air);
   if(t<13)command(drawFrame,.16+.52*ease(t/5)-.18*ease((t-5)/8),'#ffe3a3',1-ease(t/14));
   else braced(drawFrame,.09-.35*ease((t-13)/10));
  }
 }
 // A separate results stage also shows eliminated fighters after leaving the arena.
 mosesLab.salute=(f,won,age)=>{
  const t=prefs.motion?age:75;
  const p=ease((t-5)/25),key=costume(1,f.skin);
  const frame=i=>img(key,i*256,0,256,256,0,0,256,256);
  ct.save();ct.scale(f.face*f.size*1.267/256,f.size*1.267/256);ct.translate(-128,-254);
  if(won&&t<10)frame(0);
  else{
   stance(frame,false);
   if(won){
    raised(frame,.26-.54*p+.12*ease((t-36)/25));
    glow(181,66,50,'#ffcd6c',.7);
    star(181,66,9+11*p,'#fff0b7',6,p*.6);
   }else{
    ct.translate(0,9*p);
    braced(frame,-.18+.55*p-.1*ease((t-36)/20));
   }
  }
  ct.restore();
 };

 // Atlas-space waist pivots. Keep the fingers, wrist, elbow and weapon in
 // the same painted layer throughout each pose, including recovery.
 function paintedActions(g,f){
  const s=f.swing,age=s?g.t-s.at+1:0;
  const striking=s&&f.cool&&age<=s.duration;
  const heavy=striking&&s.type==='heavy';
  const special=mosesLab.channeling(f);
  const casting=f.pose&&f.specialName==='Serpent Staff';
  if(!f.stun&&!f.guard&&!f.hold&&!casting&&!special&&!striking)return false;
  const unit=f.size*1.267/256,key=costume(1,f.skin),air=f.ground<0;
  const drawFrame=(i,x=0,w=256)=>img(key,i*256+x,0,w,256,x,0,w,256);
  const pulse=prefs.motion?Math.sin(g.t*.26):0;
  ct.save();ct.scale(unit,unit);ct.translate(-128,-254);
  if(f.stun){
   const h=f.hitPose,aloft=h?.air??air;
   const strength=clamp((h?.power??8)/16,.38,1.25);
   const direction=(h?.dir||1)*f.face;
   const elapsed=h?g.t-h.at:0;
   const recoil=strength*ease(f.stun/8);
   const pivot=aloft?156:218;
   ct.translate(128,pivot);
   const tumble=aloft&&strength>=.875&&prefs.motion;
   const spin=tumble?TAU*ease(elapsed/Math.max(1,elapsed+f.stun-1)):0;
   ct.rotate(direction*(spin+recoil*(aloft?.47:.34)));
   ct.scale(1,1-.08*recoil);
   ct.translate(-128,-pivot);
   drawFrame(aloft?2:0);
  }else if(special){
   specialPose(g,f,air,drawFrame);
  }else if(casting){
   // Channel through the free hand. The other hand holds the crook.
   const power=f.cast?ease((g.t-f.cast.start+1)/6):ease(f.pose/17);
   const x=air?197:184,y=air?145:137;
   ct.transform(1,0,-.055*power,1,14*power,0);
   drawFrame(air?2:0);
   glow(air?182:97,air?65:63,17+power*22,'#6fffea',.65);
   glow(x+10,y,18+power*28,'#4bdffd',.65);
   circle(x+10,y,9+power*9+pulse,null,'#adfff5',2);
  }else{
   stance(drawFrame,air);
   const overhead=heavy||s?.type==='light'&&!s.air&&!s.side&&!s.y&&s.step===2;
   const settle=heavy?6:3;
   const ready=striking&&(age>s.duration-settle||!overhead&&age<s.start-1);
   if(f.guard||ready){
    const brace=f.guard?ease(f.guard/4):age<s.start?1:ease((s.duration-age)/settle);
    ct.translate(3,4*brace);
    braced(drawFrame,-.16-.18*brace+.012*pulse);
   }else if(f.hold||overhead&&age<s.start-2){
    const charge=(f.hold||s.amount)/56;
    const release=f.hold?0:ease(age/(s.start-2));
    raised(drawFrame,-.08-.21*charge+.49*release+.012*pulse);
    if(charge){
     const x=181,y=66;
     glow(x,y,25+charge*38,'#ffb535',.75);
     circle(x,y,22-charge*11,null,'#ffe29c',2.5);
     if(charge===1){circle(x,y,26,null,'#ffe7a0',2);star(x,y,23,'#fff8c9',6)}
     else if(charge>.8)star(x,y,charge*16,'#ffe7a0',4);
    }
   }else thrust(f,s,age,drawFrame);
  }
  ct.restore();return true;
 }

 function locomotion(g,f){
  const s=f.swing;
  return !f.stun&&!f.dodge&&!f.guard&&!f.hold&&!f.pose&&!f.attack&&
   !(s&&f.cool&&g.t-s.at<s.duration);
 }


 mosesLab.updatePose=(g,f)=>{
  const unit=f.size*1.267/256;
  const distance=Math.abs(f.x-(f.strideX??f.x));
  f.strideX=f.x;
  f.stridePhase=f.ground>=0&&Math.abs(f.vx)>2.9&&locomotion(g,f)
   ?((f.stridePhase||0)+Math.min(distance,12)/(126*unit))%2:0;
 };
 mosesLab.draw=(g,f)=>{
  ct.save();ct.translate(f.x,f.y);ct.scale(f.attack?.d??f.face,1);
  if(f.dodge){
   const spin=prefs.motion?TAU*(1-f.dodge/15):0;
   ct.translate(0,-55);ct.rotate(spin);ct.translate(0,55);
   sprite(1,2,0,0,f.size,1,f.skin);
  }else if(!paintedActions(g,f))travel(g,f);
  ct.restore();
 };
})();
