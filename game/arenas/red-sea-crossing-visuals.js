'use strict';
// Red Sea Crossing only. stamp() uses painted master pixels. Blender passes use their own crops.
const redSeaVisuals=(()=>{
 const stone='red-sea-crossing/terrain',sea='red-sea-crossing/sea',bluff='red-sea-crossing/bluff';
 const passage='red-sea-crossing/passage',reef='red-sea-crossing/reef',shoal='red-sea-crossing/shoal';
 const sprayPass='red-sea-crossing/spray',shelves='red-sea-crossing/shelves';
 const formations='red-sea-crossing/formations',aftermath='red-sea-crossing/aftermath';
 const bank=[263,90,1076,280],cliff=[29,441,1476,274],shelf=[28,810,1480,184];
 const foam=[775,501,753,497],water=[8,55,1518,286];

 function stamp(sheet,[u,v,w,h],x,y,width,height){
  const scale=loadImage(sheet).naturalWidth/1536;
  if(!scale)return;
  img(sheet,u*scale,v*scale,w*scale,h*scale,x,y,width,height);
 }
 function phase(g){
  const shift=arenas[g.stage].shift;
  const age=g.rules.hazards?g.t-shift.at:-shift.warning;
  return {
   t:prefs.motion?g.t:0,
   age,
   collapse:redSeaEase(shift.beats.collapse,shift.beats.crest,age+shift.at),
   warning:clamp(1+age/shift.warning,0,1),
   flood:clamp(age/shift.duration,0,1)
  };
 }
 function zoom(t,shift){
  const {collapse,crest,cameraEnd}=shift.beats;
  const end=shift.at+shift.duration;
  return 1-.04*redSeaEase(shift.at-shift.warning,shift.at-180,t)
   -.08*redSeaEase(shift.at-180,shift.at-60,t)-.08*redSeaEase(shift.at-60,collapse,t)
   +.12*redSeaEase(crest,end,t)+.08*redSeaEase(end,cameraEnd,t);
 }
 function spray(x,y,width,height,alpha,flip=false,angle=0){
  ct.save();
  ct.translate(x,y);
  if(flip)ct.scale(-1,1);
  ct.rotate(angle);
  ct.globalAlpha*=alpha;
  stamp(sea,foam,-width/2,-height,width,height);
  ct.restore();
 }

 // Distance stays in screen space. The nearer reef recedes a little as the camera opens.
 function backdrop(g,zoom=1){
  const {t,warning,flood,collapse}=phase(g);
  const dawn=warning*.55+flood*.45;
  box(0,0,1440,810,'#081a2b');
  if(loadImage(passage).naturalWidth)img(passage,0,0,1440,810);
  else img(arenas[g.stage].background,-16,-82,1472,828);
  if(collapse){
   ct.save();
   ct.globalAlpha=collapse;
   img(aftermath,0,0,1440,810);
   ct.restore();
  }
  const shade=ct.createLinearGradient(0,0,0,810);
  shade.addColorStop(0,'#05112d82');
  shade.addColorStop(.22,'#08245009');
  shade.addColorStop(.47,'#09294238');
  shade.addColorStop(.63,'#061c3966');
  shade.addColorStop(.77,'#031733bb');
  shade.addColorStop(1,'#081a2b');
  box(0,0,1440,810,shade);
  ct.save();
  ct.globalAlpha=.21*(1-dawn);
  box(0,0,1440,810,'#072553');
  ct.restore();
  glow(785,394,238,'#ff922f',.07+.24*dawn+.02*Math.sin(t*.045));
  glow(855,182,143,'#ff8427',.08+.04*Math.cos(t*.081));
  if(collapse){
   glow(785,394,110,'#ffc976',collapse*.55);
   circle(785,394,8,'rgba(255,238,191,'+collapse*.86+')');
   ct.save();
   ct.translate(785,476);
   ct.scale(.45,1);
   glow(0,0,136,'#ffc57d',collapse*.32);
   ct.restore();
  }
  // Filtered sunlight and low sea fog stay behind the playable silhouettes.
  for(let side=0;side<2;side++){
   const phase=t*.017+side*2;
   const x=side?1270:235;
   glow(x+26*Math.sin(phase),140,166,'#35ffde',.1+.04*Math.sin(phase));
   ct.save();
   ct.translate(x+31*Math.sin(phase*.6),490+9*Math.cos(phase));
   ct.scale(1,.27);
   glow(0,0,405,'#a3efff',.17+.05*Math.cos(phase));
   ct.restore();
  }

  // Wind shears the sunlit mist inward. Keep sparks in the column of fire.
  if(prefs.motion){
   for(let i=0;i<38;i++){
    const k=(i*.618+t*(.002+i%4*.00056))%1;
    const x=842+Math.sin(i*32)*92+54*k+Math.sin(t*.033+i)*12;
    const y=371-379*k;
    line(x,y,x+1,y+2+i%5,'rgba(255,216,115,'+.72*Math.sin(k*Math.PI)+')',1+i%2);
   }
   for(let i=0;i<64;i++){
    const k=(i*.382+t*(.004+i%4*.0008))%1;
    const x=(i*107)%454+78*k;
    const y=471-x*.49-115*Math.sin(k*Math.PI)-(i*37)%236;
    circle(i%2?x:1440-x,y,.65+i%3*.48,arenas[g.stage].ambience.particleColor);
   }
  }
  // Independent, out-of-phase spray travels a short way down each curling face.
  ct.save();
  for(let i=0;i<2;i++){
   const wave=t*.041+i*2.8;
   ct.globalAlpha=(.48+.18*Math.cos(wave))*(1-collapse);
   img(sprayPass,i*810,0,810,810,220+i*540+3*Math.sin(wave),-36+5*Math.sin(wave),540,540);
  }
  ct.restore();
  ct.save();
  const pull=1-(1-zoom)*.32;
  ct.translate(720,405);
  ct.scale(pull,pull);
  img(reef,-792,-81,1584,486);
  ct.restore();
 }

 // Feather the advancing tip into the lower wash once when the sheet is decoded.
 let breaker;
 function drawBreaker(x,y,width=1550,height=316,flip=false){
  const sheet=loadImage(sea);
  if(!sheet.complete||!sheet.naturalWidth)return;
  if(!breaker){
   const scale=sheet.naturalWidth/1536;
   const [u,v,w,h]=water.map(n=>Math.round(n*scale));
   breaker=document.createElement('canvas');
   breaker.width=w;
   breaker.height=h;
   const ctx=breaker.getContext('2d');
   ctx.drawImage(sheet,u,v,w,h,0,0,w,h);
   ctx.globalCompositeOperation='destination-in';
   const fade=ctx.createLinearGradient(w-164*scale,0,w,0);
   fade.addColorStop(0,'#fff');
   fade.addColorStop(1,'#fff0');
   ctx.fillStyle=fade;
   ctx.fillRect(0,0,w,h);
  }
  ct.save();
  ct.translate(x,y);
  if(flip)ct.scale(-1,1);
  ct.drawImage(breaker,-width*.942,-height*.31,width,height);
  ct.restore();
 }

 // The water is scenery. It never creates a damage volume.
 function tide(g){
  const {t,warning,flood,age,collapse}=phase(g);
  const drift=Math.sin(t*.018);
  const swell=Math.sin(t*.049);
  const low=711+5*swell-22*warning-53*collapse;
  if(warning>0){
   const crest=low-47*warning-90*Math.sin(Math.PI*collapse);
   const reach=290*warning+660*collapse;
   for(const side of [-1,1]){
    const front=720+side*(832-reach)+drift*12;
    drawBreaker(front,crest,1100,245+190*Math.sin(Math.PI*collapse),side>0);
    spray(front,crest+35,275,132+120*Math.sin(Math.PI*collapse),.84*warning,side>0,.18);
   }
   if(prefs.motion)for(const [beat,x,y] of [[0,407,638],[60,669,538],[240,720,585]]){
    const burst=clamp(1-Math.abs(age-beat)/40,0,1);
    if(burst)spray(x,y+65,420,215*burst,.9*burst);
   }
  }
  return {low,drift,swell,t,warning,flood,age};
 }

 // Wrap the foot of the banks, below all standing surfaces even at peak swell.
 function wash({low,drift,swell}){
  const y=low+drift*5;
  box(-300,y+152,2040,330,'#031629');
  spray(895,y+20,185,70+29*swell,.8,true);
  spray(1240,y+29,235,92-31*swell,.72);
  stamp(sea,water,-370+drift*47,y-92,2250,301);
  ct.save();
  ct.globalAlpha=.46;
  stamp(sea,water,-460-swell*29,y-62,2410,264);
  ct.restore();
 }

 function surface({t,flood,warning,age},p,index){
  const far=p.key==='floor';
  const sheet=loadImage(far?bluff:stone);
  if(!sheet.complete||!sheet.naturalWidth)return paintSurface(p,index);
  const {x,y,w,rise=0}=p;
  const isRock=p.style==='rock';
  if(p.ledge&&flood<1&&prefs.motion){
   const splash=Math.sin(Math.PI*flood);
   spray(x+14,y+29,102,84*splash,.76*splash,true);
   spray(x+w-11,y+28,122,72*splash,.73*splash);
  }
  ct.save();
  ct.transform(1,rise/w,0,1,x,y);
  if(far){
   // The cap spans source x 54..1478. Let the wider talus reach into the wash.
   const scale=w/1424;
   stamp(bluff,[0,193,1536,707],-54*scale,0,1536*scale,707*scale);
   if(prefs.motion)for(let i=0;i<12;i++){
    const k=(i*.382+t*.021)%1;
    const dx=(i%2?481:1018)*scale+Math.sin(i*7)*4;
    const dy=(i%2?259:107)*scale+72*k*k;
    ct.globalAlpha=.51*Math.sin(k*Math.PI);
    line(dx,dy,dx,dy+3+k*8,'#cafbff',1);
   }
   ct.globalAlpha=1;
  }else if(age>=0&&loadImage(formations).naturalWidth&&p.key!==1){
   const slot=['pinnacle','channel','remnant',2].indexOf(p.key);
   const height=[236,148,194,68][slot];
   img(formations,16+288*slot,8,256,248,0,0,w,height);
   if(prefs.motion&&warning&&slot<3){
    for(let i=0;i<9;i++){
     const k=(t*.015+i*.382)%1;
     const x=w*(.17+(i%3)*.25)+Math.sin(i*8)*5;
     const y=height*(.15+.74*k*k);
     ct.globalAlpha=.42*Math.sin(k*Math.PI);
     const dx=Math.sin(k*8+i)*2;
     line(x,y,x+dx,y+2+7*k,'#c7f5ff',1.1);
    }
    ct.globalAlpha=1;
   }
  }else if(isRock&&loadImage(shelves).naturalWidth){
   img(shelves,32,8,416,98,0,0,w,49);
  }else{
   stamp(stone,isRock?shelf:rise?bank:cliff,0,0,w,isRock?38:rise?64:112);
  }
  line(0,1,w,1,isRock?'#a8faff':'#ffe7a2',2);
  if(!far&&!isRock&&warning&&(age<0||p.key===1)){
   ct.globalAlpha=warning*(.64+.23*Math.sin(t*.12));
   line(0,2,w,2,'#ff7836',4);
  }
  // Backlit droplets detach from the wet ledges, with no persistent particles.
  if(isRock&&prefs.motion){
   for(let i=0;i<3;i++){
    const k=(t*.012+i*.39+x*.01)%1;
    const dy=28+53*k*k,dx=w*[.12,.56,.86][i];
    ct.globalAlpha=.75*(1-k);
    line(dx,dy,dx,dy+2+5*k,'#c0fbff',1.6);
   }
  }
  ct.restore();
 }

 function ground(g){
  const state=tide(g);
  // Split the Blender support at the foot of the ramp to follow both removal ticks.
  // Both pieces share the export origin (128,514). Crop to the live horizontal span.
  const support=loadImage(shoal),scale=support.naturalWidth/800;
  if(scale){
   for(const p of g.plats){
    if(state.age>=0||p.key!==0&&p.key!==1)continue;
    const base=arenas[g.stage].platforms[p.key];
    const start=base.x-128,top=base.y+(base.rise??0)-514;
    const width=p.key===0?Math.min(p.w,524-start):p.w;
    img(shoal,start*scale,top*scale,width*scale,(256-top)*scale,
        p.x,p.y+(p.rise??0),width,256-top);
   }
  }
  let i=0;
  // Put the near surf over the cliff bases, but behind every rising rock and construction.
  while(g.plats[i]?.style==='bank'){
   surface(state,g.plats[i],i);
   i++;
  }
  wash(state);
  while(g.plats[i]?.style==='rock'){
   surface(state,g.plats[i],i);
   i++;
  }
  if(state.age<0&&state.warning>.38){
   ct.save();
   ct.globalAlpha=clamp((state.warning-.38)*2,0,.9);
   for(const [x,y] of [[407,638],[652,638],[825,538]]){
    poly([x-4,y,x+5,y,x+2,y+13,x+8,y+24,x+1,y+37,x+3,y+48,x-4,y+37,x-1,y+23,x-7,y+12],'#ffd38b');
   }
   ct.restore();
  }
  if(prefs.motion){
   for(const [beat,x,y] of [[0,407,638],[60,652,538]]){
    const elapsed=state.age-beat;
    if(elapsed<0||elapsed>=42)continue;
    const fade=1-elapsed/42;
    ct.save();
    ct.globalAlpha=fade*.9;
    for(let i=0;i<13;i++){
     const dx=Math.sin(i*13.9)*elapsed*2.3,dy=elapsed*(elapsed*.12-2-i%4);
     const size=5+i%6;
     ct.save();
     ct.translate(x+dx,y+dy);
     ct.rotate(i+elapsed*.11);
     stamp(stone,[320+i*28,135+i%3*32,40,37],-size/2,-size/2,size,size);
     ct.restore();
    }
    ct.restore();
   }
  }
  return i;
 }
 return {assets:[stone,sea,bluff,passage,reef,shoal,sprayPass,shelves,formations,aftermath],backdrop,ground,zoom};
})();
