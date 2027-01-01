'use strict';
(()=>{
 function serpent(o,count){
  const t=prefs.motion?o.age:0;
  ct.save();ct.translate(o.x,o.y);ct.scale(Math.sign(o.vx),1);
  glow(0,0,46,'#55efcd',.38);
  const wave=i=>Math.sin(i*.44-t*.43)*Math.min(12,i*2);
  // Let the tail emerge from the hand instead of passing through the caster.
  const segments=Math.min(24,3*o.age+1);
  for(let i=segments;i>0;i--){
   const x=-i*4,y=wave(i),r=2+7*Math.sin(Math.PI*(i+5)/31)*Math.min(1,(segments-i+1)/4);
   circle(x,y,r+1.3,'#102629');
   circle(x,y,r,'#d4aa48');
   circle(x,y-2,r*.86,i%3?'#177467':'#0b514e');
   line(x-1,y-r*.7,x+2,y-r*.6,'#92e391',1.6);
  }
  ct.lineJoin='round';
  poly([-16,0,-19,-15,-13,-25,1,-22,9,-14,17,-11,20,-5,15,-2,6,0,13,6,2,8,-10,3,-13,13,-20,9],'#197060','#0b272f',2);
  poly([-13,-20,0,-18,14,-10,3,-11,-5,-8],'#a4db77');
  poly([-10,1,4,1,13,6,2,7],'#ffc96c');
  circle(3,-10,3.6,'#ffcf54','#0a2324',1.4);line(4,-12,4,-8,'#08161a',1.6);
  poly([11,-3,15,-4,12,2],'#fff9cd');
  for(const v of [-1,1])line(15,0,26+3*Math.sin(t),v*2,'#ff8870',1.3);
  for(let j=0;j<count;j++)gem(-((t*3+j*31)%(4*segments)),23*Math.sin(j*7+t*.15),1.8,'#b7ffe5');
  ct.restore();
 }
 function locust(o,density){
  const t=prefs.motion?o.age:0;
  const n=1+Math.round(3*density);
  ct.save();ct.translate(o.x,o.y);ct.scale(Math.sign(o.vx)||1,1);
  glow(0,0,30,'#e6aa39',.28);
  for(let i=n-1;i>=0;i--){
   const a=t*.18+i*2.4;
   ct.save();
   if(i){ct.translate(19*Math.cos(a),18*Math.sin(a));ct.scale(.55,.55)}
   ct.rotate(Math.sin(a)*.25);
   const flap=5+10*Math.abs(Math.sin(t*.72+i));
   line(-3,1,-9,-3,'#452717',2);line(-9,-3,-15,6,'#452717',2);
   poly([-13,0,-2,-4,7,-3,9,2,-1,4],'#54381a','#ffdf7d',1.5);
   poly([3,-1,-15,-flap,-10,-2],'#fff3abb8','#deb967',1);
   circle(7,-2,3,'#34210c','#ffcc50',1);
   line(8,-4,14,-8,'#e6be69',1.2);
   ct.restore();
  }
  ct.restore();
 }
 function flame(x,y,r,t,density){
  ct.save();ct.translate(x,y);
  glow(0,0,r*1.6,'#ff8629',.63);
  for(let i=-2;i<=2;i++){
   const a=t*.26+i*3,wave=Math.sin(a)*r*.23;
   const h=r*(1.5-.28*Math.abs(i)+.16*Math.sin(a));
   ct.save();ct.translate(i*r*.23,0);
   ct.beginPath();ct.moveTo(-r*.28,r*.62);
   ct.bezierCurveTo(-r*.54,0,wave,-h*.43,wave,-h);
   ct.bezierCurveTo(wave+r*.3,-h*.25,r*.4,0,r*.21,r*.65);
   ct.quadraticCurveTo(0,r*1.25,-r*.28,r*.62);
   ct.fillStyle=i===0?'#ffef9a':Math.abs(i)===1?'#ffb427d9':'#f3571cc7';ct.fill();ct.restore();
  }
  for(let i=0;i<9*density;i++)gem(Math.sin(i*17)*r,(.6-((t*3+i*13)%100)/48)*r,2.4,'#ffe5a0');
  ct.restore();
 }
 function wave(x,y,d,t,density,height=1){
  ct.save();ct.translate(x,y);ct.scale(d,height);
  const water=ct.createLinearGradient(-182,0,146,0);
  water.addColorStop(0,'#13508100');water.addColorStop(.45,'#075785dc');
  water.addColorStop(.82,'#269db8ed');water.addColorStop(1,'#baffffeb');
  const foam=ct.createLinearGradient(-120,0,146,0);
  foam.addColorStop(0,'#8cfcff00');foam.addColorStop(1,'#d9ffff');
  const swell=Math.sin(t*.17)*10;
  // The lip breaks toward the center. Fade the back of the wave into spray.
  ct.beginPath();ct.moveTo(-183,176);
  ct.bezierCurveTo(-87,90,-184,-133,14,-173+swell);
  ct.bezierCurveTo(93,-197+swell,160,-168,163,-108);
  ct.bezierCurveTo(126,-145,86,-121,98,-55);
  ct.bezierCurveTo(132,25,63,98,186,169);
  ct.quadraticCurveTo(43,200,-183,176);
  ct.fillStyle=water;ct.fill();ct.strokeStyle=foam;ct.lineWidth=5;ct.stroke();
  for(let i=0;i<6;i++){
   const v=-122+i*52+Math.sin(t*.2+i)*9;
   ct.beginPath();ct.moveTo(-132,v+70);
   ct.bezierCurveTo(-73,v+25,4,v-39,77,v-6);
   ct.quadraticCurveTo(101,v+1,111,v+21);
   ct.bezierCurveTo(49,v-14,-35,v+19,-132,v+70);
   ct.fillStyle='#93ffff33';ct.fill();ct.strokeStyle=foam;ct.lineWidth=1.7;ct.stroke();
  }
  // Keep the leading edge visible even with all spray switched off.
  ct.beginPath();ct.moveTo(163,-108);
  ct.bezierCurveTo(194,-63,169,53,186,169);
  ct.strokeStyle='#c5ffffb0';ct.lineWidth=2;ct.stroke();
  for(let i=0;i<24*density;i++){
   const p=(i*.397+t*.024)%1;
   circle(90+91*p,-157+swell-44*Math.sin(p*Math.PI)+p*p*88+i%6*3,1+i%5,'#eaffffcb');
   circle(80+p*105,164-31*Math.sin(p*Math.PI)+12*Math.cos(i),1+i%6,'#cefaffae');
  }
  ct.restore();
 }

 // Large spells are behind the fighter. Collision cues stay at the true centers.
 mosesLab.behind=g=>{
  const density=particleDensity(g);
  if(g.cin){
   const p=1-g.cin.t/g.cin.f.r.ultimate.cinematicFrames;
   for(const d of [-1,1])wave(720-720*d,574-182*p,d,prefs.motion?p*60:0,density,.25+p);
  }
  for(const o of g.shots){
   const t=prefs.motion?o.age:0;
   if(o.visual==='moses-pillar')flame(o.x,o.y,o.size,t,density);
   if(o.visual==='moses-tide')wave(o.x,o.y,Math.sign(o.vx),t,density);
   if(o.visual==='moses-tablets'){
    shotPaint(o);
    const y=o.y-22;
    line(o.x-75,y,o.x+75,y,'#ffe3a3',3);
    for(const d of [-1,1])gem(o.x+d*75,y,4,'#fff1ba');
    if(o.age<22)circle(o.x,o.y,30+o.age*2,null,'#fff3b3b0',3-o.age*.12);
   }
  }
  for(const f of g.p)if(!f.out&&!f.spawn&&f.recover&&f.specialName===f.r.specials.up.name&&f.badge>9&&!f.stun){
   flame(f.x,f.y+19,Math.min(32,f.badge),prefs.motion?g.t:0,density);
  }
 };
 mosesLab.presentation=g=>{
  if(g.cin){
   const f=g.cin.f;
   band(442,94,556,85,'#04162cdb','#83cacc',22);
   textAt('R E V E L A T I O N    /    '+(f.i?'CPU':'P1'),720,116,15,'#a2f8fa');
   title(f.r.ult,720,149,35);
   return;
  }
  const age=91-g.over;
  ct.save();ct.globalAlpha=prefs.motion?Math.min(1,age/14):1;
  box(0,0,1440,810,'#03101bd9');
  const winner=g.finish.winner;
  title(g.finish.draw?'Draw':winner===0?'Player wins':'CPU wins',720,187,64);
  for(const f of g.p){
   const won=winner===f.team,x=f.i?947:493;
   const c=won?'#ffda87':'#9abacb';
   glow(x,427,218,c,won?.24:.1);
   line(x-150,541,x+150,541,c,2);
   ct.save();ct.translate(x,540);ct.scale(1.95,1.95);
   g.lab.salute({...f,face:f.i?-1:1},won,age);ct.restore();
   textAt((f.i?'CPU':'P1')+'  ·  '+f.r.name.toUpperCase(),x,579,21,c);
  }
  ct.restore();
 };

 mosesLab.effects=g=>{
  const density=particleDensity(g);
  for(const o of g.shots)if(g.lab.projectile?.(o,density))continue;
  else if(o.visual==='moses-serpent'){
   serpent(o,Math.round(7*density));
  }else if(o.visual==='moses-locust')locust(o,density);
  else if(!['moses-tablets','moses-pillar','moses-tide'].includes(o.visual))shotPaint(o);
  if(g.boxes)for(const o of g.shots){
   ct.strokeStyle='#ff8276';ct.lineWidth=2;ct.strokeRect(o.x-o.size,o.y-o.size,o.size*2,o.size*2)
  }
  for(const o of g.fx){
   if(o.kind==='slash'||g.lab.effect?.(o,density))continue; // Grab already has a contact ring.
   if(o.kind==='impact'){
    const q=1-o.age/o.life,r=Math.min(80,o.size)*(.42+o.age/o.life);
    ct.save();ct.globalAlpha=q;
    circle(o.x,o.y,r,null,o.col,2*q);
    star(o.x,o.y,r*.69*q,'#ffe9b7',5,.35);
    const n=Math.round(10*density);
    for(let i=0;i<n;i++){
     const a=i*2.4,x=r*Math.cos(a),y=r*Math.sin(a);
     line(o.x+x*.65,o.y+y*.65,o.x+x*1.5,o.y+y*1.5,'#fbd688',2);
    }
    ct.restore();
   }else if(o.kind==='smoke'){
    if(density>0){ct.save();ct.globalAlpha=.28;circle(o.x,o.y,4+o.age*.35,o.col);ct.restore()}
   }else if(o.kind!=='dust'||density>=1||density>0&&o.age<6)vfx(o);
  }
 };
 function particleDensity(g){return g.lab.particles*Math.min(1,5/(g.fx.length+g.shots.length+1))}

 // Original filtered noise. No samples, music or simulation RNG.
 let context,noise;
 mosesLab.unlock=()=>{
  if(!window.AudioContext)return;
  context??=new AudioContext();context.resume();
 };
 mosesLab.sound=(kind,power=0)=>{
  if(!context||!prefs.sound)return;
  const ctx=context,t=ctx.currentTime,hiss=kind==='hiss',hit=kind==='impact';
  const duration=hiss?.43:hit?.1:power>=14?.21:.125;
  if(!noise){
   noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
   const data=noise.getChannelData(0);
   let seed=83;
   for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=seed/2147483648-1}
  }
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),env=ctx.createGain();
  src.buffer=noise;filter.type='bandpass';filter.Q.value=hiss?2.6:1.1;
  filter.frequency.setValueAtTime(hiss?3200:hit?780:1800,t);
  filter.frequency.exponentialRampToValueAtTime(hiss?6700:hit?120:power>=14?190:430,t+duration);
  env.gain.setValueAtTime(0,t);
  env.gain.linearRampToValueAtTime((hiss?.24:hit?.76:.51)*prefs.fx/100,t+(hit?.003:.019));
  env.gain.exponentialRampToValueAtTime(.0001,t+duration);
  src.connect(filter).connect(env).connect(ctx.destination);src.start(t);src.stop(t+duration);
 };
})();
