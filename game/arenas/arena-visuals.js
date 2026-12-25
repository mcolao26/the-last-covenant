'use strict';
const arenaVisuals=(()=>{
 const colors={
  1:{sky:'#665044',edge:'#281e24',haze:'#d3a96c',tint:'#bd8248'},
  2:{sky:'#5b4340',edge:'#271f2a',haze:'#d6aa7e',tint:'#c18058'},
  3:{sky:'#132848',edge:'#071d31',haze:'#9ec5de',tint:'#b79f83'},
  4:{sky:'#694634',edge:'#34232a',haze:'#e5bd90',tint:'#d09c71'},
  5:{sky:'#282d44',edge:'#171624',haze:'#aba9c6',tint:'#7786b7'},
  6:{sky:'#65534b',edge:'#312835',haze:'#adbfcb',tint:'#728fa1'},
  7:{sky:'#2d3a49',edge:'#192631',haze:'#a2bfc2',tint:'#c5ad7a'},
  8:{sky:'#234137',edge:'#122d2b',haze:'#aed59c',tint:'#b4cf86'},
  9:{sky:'#393044',edge:'#1c1826',haze:'#dfc6a2',tint:'#d3a370'}
 };
 const paintings={
  3:{settled:'galilee-calm'},
  6:{opening:'carmel-dry'},
  7:{opening:'ark-storm',settled:'ark-grounded'}
 };
 function phase(g){
  const a=arenas[g.stage],s=g.rules.hazards&&a.shift;
  const time=s?g.t-s.at:-Infinity;
  return {s,time,t:prefs.motion?g.t:0,
   warning:!!s&&time>=-s.warning&&time<0,
   lead:s?arenaEase((time+s.warning)/s.warning):0,
   change:s?arenaEase(time/s.duration):0,
   burst:s?arenaEase(time/28)*(1-arenaEase((time-35)/s.duration)):0};
 }
 function wash(y,h,color,amount){
  const grad=ct.createLinearGradient(0,y,0,y+h);
  grad.addColorStop(0,color+'00');grad.addColorStop(.48,color);grad.addColorStop(1,color+'00');
  ct.save();ct.globalAlpha*=amount;box(0,y,1440,h,grad);ct.restore();
 }
 function backdrop(g,zoom){
  const color=colors[g.stage],p=phase(g);
  const margin=18+(1-zoom)*60,drift=Math.sin(p.t*.002)*7;
  const framing=[-margin+drift,-margin/2,1440+margin*2,810+margin];
  const painting=paintings[g.stage];
  const opening=painting?.opening&&'arena-overhaul/'+painting.opening;
  const settled=painting?.settled&&'arena-overhaul/'+painting.settled;
  box(0,0,1440,810,color.sky);
  if(!opening||!loadImage(opening).naturalWidth)img(arenas[g.stage].background,...framing);
  else img(opening,...framing);
  if(settled){
   loadImage(settled);
   if(p.change){
    ct.save();ct.globalAlpha=p.change;img(settled,...framing);ct.restore();
   }
  }
  const grad=ct.createLinearGradient(0,0,0,810);
  grad.addColorStop(0,'#09112082');grad.addColorStop(.34,'#09112018');
  grad.addColorStop(.66,color.edge+'38');grad.addColorStop(1,color.edge+'ed');
  box(0,0,1440,810,grad);
  if(p.change)wash(76,625,color.tint,p.change*.19);
 }
 function mist(x,y,rx,ry,color,alpha){
  ct.save();
  ct.translate(x,y);ct.scale(rx,ry);ct.globalAlpha*=alpha;
  const fill=ct.createRadialGradient(0,0,0,0,0,1);
  fill.addColorStop(0,color);fill.addColorStop(.4,color+'88');fill.addColorStop(1,color+'00');
  box(-1,-1,2,2,fill);ct.restore();
 }
 function drifts(g,p,y,alpha,size=220){
  if(!alpha)return;
  for(let i=0;i<5;i++){
   const x=(i*377+p.t*(1+i%3)*.36)%1830-195;
   mist(x,y+(i%3)*18,size+i*23,24+i%3*14,colors[g.stage].haze,alpha*(.8+i%3*.15));
  }
 }
 function stream(p,y,amplitude,width,center,color,strength){
  ct.save();ct.globalAlpha*=strength;
  const water=ct.createLinearGradient(0,y-10,0,y+155);
  water.addColorStop(0,color+'00');water.addColorStop(.17,color+'bd');water.addColorStop(1,'#091b2cf4');
  box(center-width/2,y-10,width,220,water);
  ct.lineWidth=1.6;
  for(let i=0;i<33;i++){
   const depth=i*4.6,wave=Math.sin(p.t*.045+i*.73),x=center-width/2+((i*239+p.t*.75)%(width-87));
   const Y=y+depth+wave*amplitude*(1-i/45);
   ct.strokeStyle=i%4===0?'#ccecf384':'#a5dcd449';
   ct.beginPath();
   ct.moveTo(x,Y);
   ct.quadraticCurveTo(x+22,Y+wave*5,x+34+i%5*12,Y+1);
   ct.stroke();
  }
  ct.restore();
 }
 function sparks(p,x,y,color,count,speed,spread,rise){
  if(!prefs.motion)return;
  ct.save();ct.globalAlpha*=p.burst;
  for(let i=0;i<count;i++){
   const travel=((p.time+17*i)%174)/174;
   const dx=Math.sin(i*233)*spread*travel;
   const dy=Math.cos(i*79)*rise*travel+travel*travel*45;
   circle(x+dx+travel*speed,y+dy,(i%4+1)*(1-travel),color);
  }
  ct.restore();
 }
 function rain(g,p,amount){
  if(!prefs.motion||amount<=0)return;
  ct.save();ct.globalAlpha*=amount;
  const wind=(g.weather?.dir??-1)*(g.weather?.active?24:9);
  for(let i=0;i<64;i++){
   const x=(i*238+p.t*(1+i%3)*.9)%1690-120,y=(i*149+p.t*(8+i%3))%950-70;
   line(x,y,x+wind,y+15+i%8,'#c3e0f16e',1+i%2*.35);
  }
  ct.restore();
 }
 function beam(x,y,X,Y,wood='#957455',width=9){
  line(x,y,X,Y,'#221b23',width+6);
  line(x,y,X,Y,wood,width);
  line(x-1,y-2,X-1,Y-2,'#d0a67a88',1.8);
 }
 function rope(x,y,X,Y){
  line(x,y,X,Y,'#382a27',5);
  line(x,y,X,Y,'#c1aa80',2.3);
 }
 function artCell(g,key,x,y){
  const cell=terrainAtlases[g.stage]?.[key];
  const texture=loadImage('arena-overhaul/a'+g.stage);
  if(!cell||!texture.complete||!texture.naturalWidth)return false;
  const [sx,sy,w,h,pad]=cell;
  ct.drawImage(texture,sx,sy,w,h,x-pad,y-pad,w,h);
  return true;
 }
 function groundScenery(g,p){
  const byKey=key=>g.plats.find(surface=>surface.key===key);
  const {t,change,burst,warning}=p;
  switch(g.stage){
   case 1:
    stream(p,606,2,670,720,'#527f7b',.48);
    drifts(g,p,536,.08+p.lead*.12+burst*.25,205);
    sparks(p,660,527,'#ddbf948e',35,80,320,98);
    break;
   case 2:{
    ct.save();ct.globalAlpha=.72;
    for(const [x,X] of [[385,495],[965,1015]]){
     beam(x,391,x,674,'#8e614a',13);
     beam(x,525,X,673,'#88604c',9);
     beam(x,659,X,516,'#88604c',9);
    }
    const lift=byKey(5);
    if(lift)for(const x of [lift.x+14,lift.x+lift.w-14])rope(x,99,x,lift.y+13);
    ct.restore();
    drifts(g,p,473,.055+burst*.14,180);
    break;
   }
   case 3:{
    const hulls=['floor',0].map(byKey);
    stream(p,601+change*23,9*(1-change)+2,1660,720,'#385a77',.92);
    for(const [i,surface] of hulls.entries()){
     if(!surface)continue;
     const x=surface.x+surface.w*(i?.47:.37),y=surface.y;
     beam(x,y-285,x,y+33,'#987358',12);
     rope(x,y-271,surface.x+surface.w-17,y+5);
     rope(x,y-230,surface.x+21,y+5);
     ct.save();ct.translate(x,y-254);ct.scale(i?-.63:1,i?.76:1);
     ct.rotate(.04*Math.sin(t*.025)*(1-change)+change*.13);
     ct.globalAlpha=.73;artCell(g,'sail',-7,0);ct.restore();
    }
    rain(g,p,(1-change)*(g.weather?.active ? .85 : .47));
    if(g.weather?.kind==='squall'){
     const {dir,active}=g.weather;
     for(let i=0;i<3;i++){
      const x=540+i*128,y=266+i%2*20,c=active?'#d4f5eea0':'#d4f5ee60';
      line(x-dir*27,y,x+dir*26,y,c,2);
      line(x+dir*26,y,x+dir*16,y-7,c,2);
      line(x+dir*26,y,x+dir*16,y+7,c,2);
     }
    }
    break;
   }
   case 4:
    drifts(g,p,612,.06+burst*.42,192);
    sparks(p,718,540,'#e3bb899b',57,4,430,147);
    break;
   case 5:
    drifts(g,p,322,.14+p.lead*.15+burst*.19,307);
    drifts(g,p,563,.12+change*.12,305);
    if(g.weather?.kind==='thunder'&&g.weather.active&&(!prefs.motion||g.weather.swell>.8)){
     poly([1020,132,1036,132,1016,179,1045,172,993,242,1012,193,994,197],'#efe2bb84');
    }
    break;
   case 6:{
    if(g.warn||p.warning)mist(720,368,270,116,'#d5a779',.13);
    const fire=arenas[6].hazards.warning;
    const embers=g.t-fire.at-fire.duration;
    if(g.rules.hazards&&embers>=0){
     drifts(g,p,358,.13*(1-change)+burst*.12,134);
     if(embers<170)mist(720,440,141,68,'#fcb061',.31*(1-arenaEase(embers/170)));
    }
    wash(110,638,'#4e6178',change*.37);
    rain(g,p,.66*change);
    drifts(g,p,612,.12*change);
    break;
   }
   case 7:{
    stream(p,646+change*74,5,1635,720,'#54707e',.83);
    ct.save();ct.globalAlpha=.75;
    for(const x of [306,497,854,1093]){
     beam(x,318,x,654,'#795437',16);
     beam(x,488,x+49,568,'#6f4c35',9);
    }
    beam(305,317,478,259,'#89613f',11);
    beam(478,259,1012,265,'#89613f',11);
    beam(1012,265,1100,313,'#89613f',11);
    ct.restore();
    rain(g,p,.67*(1-change));
    break;
   }
   case 8:{
    stream(p,631-change*15,3,409,720,'#487e71',.66);
    drifts(g,p,589,.12+change*.11,180);
    if(change)mist(1050,386,218,164,'#ffc97f',.12*change);
    if(t)for(let i=0;i<23;i++){
     const x=(i*101+t*(.18+i%3*.15))%1480,y=718-(i*97+t*.31)%595;
     circle(x,y,1+i%3*.58,i%4?'#e5e9a562':'#e7ffc7b6');
    }
    break;
   }
   case 9:{
    if(change||warning){
     ct.save();ct.globalAlpha=.54*change+.12*Number(warning);
     const light=ct.createLinearGradient(720,50,720,666);
     light.addColorStop(0,'#fff4c5bc');light.addColorStop(1,'#ffe9ae20');
     poly([650,49,793,49,1016,658,467,658],light);ct.restore();
    }
    ct.save();ct.translate(719+change*210,105+change*41);ct.rotate(change*2.1);
    artCell(g,'seal',-88,-88);ct.restore();
    const lift=byKey('shift-0');
    if(lift)for(const x of [lift.x+13,lift.x+lift.w-13])rope(x,87,x,lift.y+8);
    drifts(g,p,590,.11+.19*change,188);
    break;
   }
  }
 }
 function ground(g){
  const p=phase(g);
  groundScenery(g,p);
  // Paint deep faces first while retaining the exact slope from each host platform.
  const terrain=g.plats.filter(surface=>surface.key!=null).slice().sort((a,b)=>b.y-a.y);
  const painted=new Set();
  for(const surface of terrain){
   ct.save();ct.transform(1,(surface.rise??0)/surface.w,0,1,surface.x,surface.y);
   const key=surface.key;
   const settled=arenas[g.stage].platforms[key]?.settle?.style;
   const mix=settled&&settled!==surface.style?arenaEase((p.change-.36)/.64):0;
   ct.globalAlpha=1-mix;
   if(artCell(g,key+'-'+surface.style,0,0)){
    painted.add(surface);
    if(mix){
     ct.globalAlpha=mix;
     artCell(g,key+'-'+settled,0,0);
    }
   }
   ct.restore();
  }
  if(p.warning&&p.s.mark){
   const opacity=prefs.motion ? .72+Math.sin(p.t*.08)*.15 : .82;
   ct.save();ct.globalAlpha=opacity;ct.setLineDash([12,8]);
   for(const key of p.s.mark){
    const surface=terrain.find(p=>p.key===key);
    if(surface)line(surface.x,surface.y-5,surface.x+surface.w,surface.y+(surface.rise??0)-5,'#ffd092',2.3);
   }
   ct.restore();
  }
  return painted;
 }
 function zoom(t,s){
  const end=s.at+s.duration;
  const approach=arenaEase((t-(s.at-s.warning))/s.warning);
  const returnToPlay=1-arenaEase((t-end)/105);
  return 1-(1-s.zoom)*approach*returnToPlay;
 }
 return {backdrop,ground,zoom};
})();
