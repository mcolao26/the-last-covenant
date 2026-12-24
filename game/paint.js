'use strict';
const canvas=document.querySelector('#field'),ct=canvas.getContext('2d',{alpha:false});
const TAU=Math.PI*2,art={};
const fighterVisuals={moses:mosesVisuals,jesus:jesusVisuals,mary:maryVisuals,abraham:abrahamVisuals,joseph:josephVisuals,pilate:pilateVisuals,satan:satanVisuals,michael:michaelVisuals,esther:estherVisuals,dreamer:dreamerVisuals,peter:peterVisuals,elijah:elijahVisuals,noah:noahVisuals,samson:samsonVisuals,goliath:goliathVisuals,david:davidVisuals};
function loadImage(k){if(!art[k]){let a=art[k]=new Image();a.src='art/'+k+'.webp'}return art[k]}
function img(k,...args){let a=loadImage(k);if(a.tagName==='CANVAS'||a.complete&&a.naturalWidth)ct.drawImage(a,...args)}
function prime(){['faces','prop','boss','platform',...roster.map(r=>'f'+r.id),...arenas.map(a=>a.background)].forEach(loadImage)}
function textAt(s,x,y,n=20,c='#ffffff',font='700 '+n+'px Jost',align='center'){
 ct.textAlign=align;ct.textBaseline='middle';ct.font=font;ct.fillStyle=c;ct.fillText(s,x,y)
}
function title(s,x,y,n,c='#ffebbe'){textAt(s,x,y,n,c,n+'px Display,serif')}
function box(x,y,w,h,c){ct.fillStyle=c;ct.fillRect(x,y,w,h)}
function line(x,y,X,Y,c,w=2){ct.strokeStyle=c;ct.lineWidth=w;ct.beginPath();ct.moveTo(x,y);ct.lineTo(X,Y);ct.stroke()}
function poly(arr,c,stroke,w=1){
 ct.beginPath();ct.moveTo(arr[0],arr[1]);for(let i=2;i<arr.length;i+=2)ct.lineTo(arr[i],arr[i+1]);ct.closePath();
 ct.fillStyle=c;ct.fill();if(stroke){ct.lineWidth=w;ct.strokeStyle=stroke;ct.stroke()}
}
function circle(x,y,r,c,edge,w=1){ct.beginPath();ct.arc(x,y,Math.max(0,r),0,TAU);if(c){ct.fillStyle=c;ct.fill()}if(edge){ct.strokeStyle=edge;ct.lineWidth=w;ct.stroke()}}
function glow(x,y,r,c,alpha=.6){
 ct.save();ct.globalAlpha*=alpha;ct.globalCompositeOperation='lighter';
 let b=ct.createRadialGradient(x,y,0,x,y,r);b.addColorStop(0,c);b.addColorStop(1,c+'00');box(x-r,y-r,r*2,r*2,b);ct.restore()
}
function band(x,y,w,h,fill='#051425df',stroke='#e7bd73ac',tip=13){
 poly([x-tip,y+h*.5,x,y,x+w,y,x+w+tip,y+h*.5,x+w,y+h,x,y+h],fill,stroke)
}
function gem(x,y,r,c){poly([x,y-r,x+r,y,x,y+r,x-r,y],c,'#fff1ce8f')}
function star(x,y,r,c,points=4,rot=0){
 let arr=[];for(let i=0;i<points*2;i++){let u=rot+Math.PI*i/points,k=i%2?r*.27:r;arr.push(x+Math.sin(u)*k,y+Math.cos(u)*k)}poly(arr,c)
}
function bossSprite(id,x,y,w,h,d=-1,phase=0){
 ct.save();ct.translate(x,y);ct.scale(-d,1);
 const {visual:v}=bossDefinitions[id];
 if(phase)ct.filter='hue-rotate('+phase*(v.phaseHueStep??83)+'deg)';
 img('boss',v.atlasX,v.atlasY,v.atlasWidth,v.atlasHeight,-w/2,-h,w,h);ct.restore()
}
function portrait(k,x,y,s){
 img('faces',(k%4)*313.5+1,Math.floor(k/4)*313.5+1,311,311,x,y,s,s)
}
function prop(k,x,y,w,h,d=1,angle=0){
 ct.save();ct.translate(x,y);ct.rotate(angle);ct.scale(d,1);
 const rect=[[0,50,313,246],[322,41,300,256],[630,48,280,248],[919,42,331,245],[15,405,289,162],[307,322,371,259],[677,393,237,155],[910,366,339,220],[0,659,317,201],[311,632,355,237],[655,620,313,257],[962,619,292,257],[6,904,313,335],[341,884,255,365],[650,883,221,347],[888,879,364,350]][k];
 img('prop',...rect,-w/2,-h/2,w,h);ct.restore()
}
const platY=[127,365,605,849,1080,1340];
function stagePaint(g){
 const arena=arenas[g.stage],ambient=arena.ambience;
 let t=prefs.motion?g.t:0; 
 let gap=8+Math.cos(t*.004)*5;
 box(-100,-100,1640,1010,'#233349');
 img(arena.background,-gap,-gap*.5625,1440+gap*2,810+gap*1.125);
 let grad=ct.createLinearGradient(0,0,0,810);
 grad.addColorStop(0,'#02091371');grad.addColorStop(.28,'#04122504');grad.addColorStop(.64,'#07132520');grad.addColorStop(1,'#020814e8');box(0,0,1440,810,grad);
 if(prefs.motion){
 const r=ambient.rain,phase=r?g.t%r.cycle:0;
 const rain=r&&phase>=r.from&&phase<r.to;
 for(let i=0;i<(rain?100:49);i++){
 let x=(i*239.8+t*(.13+i%5*.23))%1460-8,y=792-((i*80.32+t*(.315+i%4*.23))%800);
 if(rain){y=(i*151+t*11)%810;line(x,y,x-7,y+19,'#d7f4ff55',1.6)}
 else circle(x,y,i%3+.55,ambient.particleColor)
 }
 if(ambient.clearTint&&!rain)box(0,0,1440,810,ambient.clearTint);
 }
 for(let i=0;i<g.plats.length;i++){
 const p=g.plats[i],k=p.tile,h=i===0?170:Math.min(p.w*.211,57),w=p.w;
 if(p.visual&&fighterVisuals[p.visual.split('-')[0]]?.platform?.(g,p))continue;
 if(p.ttl<30&&p.ttl%6>3)continue;
 ct.save();ct.translate(p.x,p.y);

 img('platform',12,platY[k]-5,1000,187,-3,-h*.025,w+6,h);
 line(5,0,w-5,0,i?'#ffdfafcc':'#fff4bd',i?2:3);
 ct.restore()
 }
 if(g.warn){
 let x=g.warn.x;box(x-71,105,142,480,'#ff532f29');star(x,171,34,'#ffce60');textAt('!',x,170,23,'#530000');
 line(x-72,586,x+72,586,'#ff4316',6)
 }
 for(const o of g.loot){
 let y=o.y+6*Math.sin(t*.05);
 glow(o.x,y,51,'#fabe44');gem(o.x,y,21,'#d49134');star(o.x,y,16,'#fffddd');band(o.x-76,y-53,152,23);textAt(items[o.k],o.x,y-41,14,'#ffdf87')
 }
}
function shotPaint(o){
 if(o.visual&&fighterVisuals[o.visual.split('-')[0]]?.projectile?.(o))return;
 const {x,y,size:r,col:c,kind:k}=o,d=Math.sign(o.vx)||1;
 if(o.ult||k==='star'||k==='fire')glow(x,y,r*1.65,c);
 if(typeof k==='number'){let ratio=k===14?2:k===4?.51:k===13?1.27:k===6?.62:.94;
 prop(k,x,y,r*2,r*2*ratio,d,o.spin?o.age*.15:0);return}
 if(k==='clone'){ct.save();ct.globalAlpha=.6;sprite(o.f.id,1,x,y+51,114,d);ct.restore();return}
 if(k==='star'){star(x,y,r*1.33,c,5,o.age*.075);star(x,y,r*.85,'#ffffea',5,o.age*.075);return}
 if(k==='swarm'){for(let i=0;i<6;i++)circle(x+Math.sin(o.age*.31+i*2)*r,y+Math.cos(o.age*.34+i*3)*r,5,'#291711','#dc9e36');return}
 if(k==='spear'){prop(13,x,y,r,r*3.1,1,-d*1.57);return}
 if(k==='wave'){ct.save();ct.translate(x,y);ct.scale(d,1);ct.strokeStyle='#ffea91';ct.lineWidth=9;ct.beginPath();ct.arc(-r*.55,0,r,-1.4,1.4);ct.stroke();ct.restore();glow(x,y,r*1.2,c);return}
 if(k==='hook'||k==='grip')line(o.f.x,o.f.y-52,x,y,'#f9e0af',4);
 for(let i=7;i>=0;i--){let rr=r*(1-i*.082);circle(x-o.vx*i*.54,y-o.vy*i*.54+Math.sin(o.age+i)*rr*.19,rr*.72,c+'93')}
 star(x,y,r*.77,'#fff1c9',7,o.age*.23)
}
// Cache a palette per character. Keep the warm skin and leather midtones intact.
function costume(id,skin) {
 const variant=skin??prefs.skins[id],base='f'+id,key=base+'-'+variant;
 const a=loadImage(base);if(!variant||!a.naturalWidth)return base;
 if(art[key])return key;
 const sheet=document.createElement('canvas');sheet.width=a.width;sheet.height=a.height;
 const c=sheet.getContext('2d');c.drawImage(a,0,0);
 const pixels=c.getImageData(0,0,a.width,a.height),p=pixels.data;
 for(let i=0;i<p.length;i+=4) {
   if(!p[i+3])continue;
   let r=p[i],g=p[i+1],b=p[i+2],light=.32*r+.51*g+.17*b;
   if(light<17||light>248)continue;
   if(r>g&&g>b&&g-b>(r-b)*.26&&g-b<(r-b)*.65&&(r-b)>20)continue;
   const rgb=variant===1?[.28*light,.88*light,1.42*light+32]:variant===2?[1.56*light+16,.51*light,.44*light]:[1.45*light+16,1.05*light,.4*light];
   let mix=light>185?.52:.82;
   for(let j=0;j<3;j++)p[i+j]=p[i+j]*(1-mix)+mix*rgb[j]
 }
 c.putImageData(pixels,0,0);art[key]=sheet;return key
}
function sprite(id,frame,x,y,height,face,skin){
 let z=height*1.267;ct.save();ct.translate(x,y);ct.scale(face,1);img(costume(id,skin),frame*256,0,256,256,-z*.5,-z*.992,z,z);ct.restore()
}
function color(f){return prefs.contrast?['#00e6ff','#ffb32a','#c9f9ff','#ff94f9'][f.i]:colors[f.i]}
// Draw nameplates last and stack nearby labels without covering the fighters.
let nameplates=[];
function bossPhaseName(f){const def=bossDefinitions[f.boss],names=def.visual.phaseNames;return names?names[Math.min(names.length-1,Math.floor(f.dmg*def.attack.phases/f.hp))]:def.name}
function renderFighter(g,f){
 if(!alive(f))return;
 let {x,y,size:h,face:d}=f,c=color(f),t=g.t+f.i*11;
 let airborne=f.ground<0,moving=Math.abs(f.vx)>2.9;
 const visual=fighterVisuals[f.r.visualStyle];
 let a=f.attack;let pose=f.stun?2:f.pose||f.hold||a&&a.age>=a.start-1||f.dash?1:airborne?2:moving?3:0;
 let yoff=!prefs.motion?0:pose===3?0:pose===0?1.65*Math.cos(t*.07):0;
 if(!airborne){
 ct.save();ct.translate(x,y);ct.scale(1,.19);circle(0,0,h*.44,'#061020aa',c,2.3);ct.restore()
 }
 visual?.ground?.(g,f);
 if(f.meter>=100||f.ultTime||f.boost||f.burn)glow(x,y-h*.49,h*.83,f.burn?'#ff5229':'#ffad2f',.77);
 if(f.ultTime&&[0,3,14,15].includes(f.id)){
 for(let j=0;j<10;j++)star(x+Math.sin(j*4+t*.07)*98,y-42+Math.cos(j*4+t*.07)*88,8,f.r.col)
 }
 if(moving&&f.dodge){ct.save();ct.globalAlpha=.25;sprite(f.id,3,x-f.vx*2.3,y,h,d,f.skin);ct.restore()}
 ct.save();
 if(f.ifr>6&&t%7<3||f.dodge>0)ct.globalAlpha=.59;
 if(f.boss>=0){
 const def=bossDefinitions[f.boss],phase=def.visual.phaseNames?Math.min(def.visual.phaseNames.length-1,Math.floor(f.dmg*def.attack.phases/f.hp)):0;
 bossSprite(f.boss,x,y+yoff,h*1.16,h,d,phase)
 }else{
 if(f.blink>0)ct.filter='brightness(2.6)';
 let angle=f.dodge?t*.43:f.stun?-.33*Math.sign(f.vx):a&&a.age>=a.start?d*(a.y*.39+.09):f.hold?-.18*d:0;
 ct.translate(x,y-h*.47+yoff);ct.rotate(angle);
 if(pose===3&&prefs.motion&&!f.guard&&!f.dodge&&!f.ultTime&&!f.attack&&!f.cast)runSprite(g,f,0,h*.47);
 else sprite(f.id,pose,0,h*.47,h,d,f.skin)
 }
 ct.restore();
 visual?.fighter?.(g,f);
 if(f.guard||f.reflect&&!f.r.traits.restrictedReflection||f.barrier&&!f.barrierTime){
 const radius=h*.68*(f.guard?.72+.28*f.shield/100:1);
 circle(x,y-h*.48,radius,c+'2b',f.parry||f.reflect?'#fffabc':c,4);circle(x,y-h*.48,radius-5,null,'#fff7d399',1.7)
 }
 if(f.hold){glow(x+35*d,y-h*.5,f.hold+22,'#ffab38');star(x+33*d,y-44,14+f.hold*.39,'#fff5c5',5,t*.07)}
 if(g.finish&&g.finish.winner===f.team){ 
  glow(x,y-h*.57,h,'#ffef89',.4);for(let j=0;j<7;j++)star(x+Math.sin(j*3+g.over*.033)*85,y-h*.67+Math.cos(j*3+g.over*.033)*78,9,'#ffde80')
 }
 let tag=f.boss>=0?(bossPhaseName(f)):f.playerName??(f.i?'CPU '+f.i:'P1');
 if(g.rules.team===1)tag+=' · '+(f.team===0?'A':'B');
 let tx=clamp(x,62,1378),ty=clamp(y-h-36,31,654),w=Math.max(58,tag.length*10+17);
 nameplates.push({tx,ty,w,c,tag,f});
 if(g.boxes){
  ct.lineWidth=2;ct.strokeStyle='#40ffdb';ct.strokeRect(x-h*.21,y-h*.87,h*.42,h*.83);
  if(a&&a.age>=a.start){let w=a.reach*.58,v=(a.y?55:37);box(x+d*a.reach*(a.y===-1?.15:.52)-w,y-h*.49+(a.y===-1?-67:a.y===1?a.air?63:30:0)-v,w*2,v*2,'#fd393c77')}
 }
}
function paintNames(){
 let occupied=[];
 for(const plate of nameplates.sort((a,b)=>b.ty-a.ty)){
 const {tx,w,c,tag,f}=plate;
 let ty=plate.ty;
 for(let t=0;t<5;t++){
 const other=occupied.find(o=>Math.abs(o.tx-tx)<(o.w+w)/2+12&&Math.abs(o.ty-ty)<37);
 if(!other)break;
 ty=other.ty-39;
 }
 if(ty<19)ty=plate.ty+40;
 occupied.push({tx,ty,w});
 if(Math.abs(ty-plate.ty)>15)line(tx,ty+18,tx,plate.ty+20,c+'9e',1.5);
 band(tx-w/2,ty-13,w,26,'#051323f7',c,6);textAt(tag,tx,ty+1,16,c);
 poly([tx-7,ty+17,tx+7,ty+17,tx,ty+25],c);
 if(f.badge>0&&f.specialName&&!nameplates.some(o=>o.f!==f&&Math.abs(o.tx-tx)<162&&Math.abs(o.ty-plate.ty)<92)){let z=f.specialName.length*8+18;band(tx-z/2,ty-45,z,25,'#071523cb','#d9ac5994',6);textAt(f.specialName,tx,ty-32,15,'#ffebbc')}
 }
}
function vfx(o){
 if(typeof o.kind==='string'&&fighterVisuals[o.kind.split('-')[0]]?.effect?.(o))return;
 const {kind:k,x,y,col:c,size:r,age:t,life:n,d,extra}=o,p=t/n,q=1-p;
 ct.save();ct.translate(x,y);ct.globalAlpha=Math.min(1,q*2);
 if(k==='slash'){
 ct.scale(d,1);ct.rotate((extra||0)*.76+p*2-1.6);ct.beginPath();ct.arc(-r*.62,0,r,-1,1);ct.quadraticCurveTo(r*.88,0,-r*.08,-r*.841);ct.fillStyle=c+'a3';ct.fill();
 ct.strokeStyle='#fff8ce';ct.lineWidth=q*6;ct.stroke()
 }else if(k==='impact'||k==='nova'||k==='ko'){
 let s=k==='impact'?r*(.54+p*.46):r*(.27+.73*p);
 glow(0,0,s*1.3,c,.66);circle(0,0,s,null,c,6*q);
 star(0,0,s*.97,c+'b5',9,t*.035);star(0,0,s*.8*q,'#fffce3',7,t*.045);
 for(let j=0;j<14;j++){
 let a=Math.sin(j*53)*s,b=Math.cos(j*53)*s;
 line(a,b,a*(1+q*.75),b*(1+q*.75),'#fff5d9',q*3)
 }
 }else if(k==='ring'||k==='target'){circle(0,0,r*(k==='ring'?p:1-p*.45),c+'22',c,5)}
 else if(k==='dragon')bossSprite(2,0,r*.4,r,r,d);
 else if(k==='echo')sprite(extra,0,0,r*.5,r,d);
 else if(k==='water')prop(15,0,0,166,76);
 else if(k==='net')prop(10,0,0,r*2*q,r*1.5*q);
 else if(k==='aim'){line(0,0,d*r,0,c,5);line(0,0,d*r,0,'#fff',1)}
 else if(k==='bolt'||k==='beam'){
 let w=k==='beam'?r*.36:22;
 let grad=ct.createLinearGradient(-w,0,w,0);grad.addColorStop(0,c+'00');grad.addColorStop(.5,'#fffacb');grad.addColorStop(1,c+'00');
 box(-w,-410,w*2,1060,grad);
 if(k==='bolt')for(let i=0;i<14;i++)line(Math.sin(i*3+t)*22,i*42,Math.sin((i+1)*3+t)*22,i*42+42,'#fff6d8',5)
 }
 else if(k==='rise'){for(let i=0;i<9;i++){let X=Math.sin(i*9)*r*.51;line(X,50,X,-p*r*1.8,c,6*q)}}
 else {ct.globalAlpha*=.42*q;for(let i=0;i<6;i++)circle(Math.cos(i*4)*p*r,-p*Math.abs(Math.sin(i*7))*r*.4,Math.min(r*.23,r*.38*q),c)}
 ct.restore()
}
function hud(g){
 const shade=ct.createLinearGradient(0,657,0,810);shade.addColorStop(0,'#030b1800');shade.addColorStop(1,'#020710f5');box(0,657,1440,153,shade);
 let gap=Math.min(427,1400/g.p.length);
 for(const f of g.p){
 let x=720+gap*(f.i-(g.p.length-1)/2),y=741,c=color(f);
 ct.save();ct.translate(x,y);if(f.out)ct.globalAlpha=.48;
 band(-137,-43,284,87,'#061323eb',c,12);
 box(-57,-41,201,3,c);let ready=f.meter>=100;
 ct.save();ct.beginPath();ct.arc(-109,-2,50,0,TAU);ct.clip();box(-162,-55,105,105,'#151c28');
 if(f.boss>=0)bossSprite(f.boss,-108,49,98,97);else portrait(f.id,-160,-53,102);
 if(f.blink>0)box(-162,-55,105,105,'#ff684388');ct.restore();
 circle(-109,-2,50,null,ready?'#ffe69c':c,3);circle(-109,-2,53,null,'#061526',2);
 let name=f.boss>=0?bosses[f.boss]:f.r.name;
 textAt(name,-46,-21,name.length>11?15:19,c,undefined,'left');
 if(g.rules.type===1)textAt('Score '+f.score,135,-21,16,'#ffebbb',undefined,'right');
 else if(g.train||f.lives===Infinity)textAt('∞',130,-19,24,'#ffebbb');
 else if(f.lives>5)textAt('× '+f.lives,133,-20,19,'#ffebbb',undefined,'right');
 else for(let j=0;j<f.lives;j++)gem(129-j*17,-21,6.6,c);
 let dmg=Math.floor(f.dmg),health=f.boss>=0||g.rules.type===2;
 let amount=f.out?'OUT':health?Math.max(0,Math.ceil(f.hp-f.dmg))+' HP':dmg+'%';
 textAt(amount,-46,9,34,dmg<65?'#fff9e4':dmg<125?'#ffb34d':'#ff6956',undefined,'left');
 let str=f.boss>=0?'BOSS':ready?(f.i!==(g.localIndex??0)?'READY':(padOn?'RT':keyName(prefs.bindings.ult))+' · READY'):Math.floor(f.meter)+'%';
 if(!g.rules.rate)str=f.playerName??(f.i?'CPU '+f.i:'P1');
 textAt(str,135,12,16,ready?'#fff095':'#e9c887',undefined,'right');
 box(-47,30,183,7,'#394151');box(-47,30,183*(f.boss>=0?1-clamp(f.dmg/f.hp,0,1):f.meter/100),7,ready?'#fffac7':f.boss>=0?'#ff6956':'#f3c45f');
 if(ready){glow(69,32,51,'#ffb433',.53);star(132,32,10+Math.sin(g.t*.12)*3,'#ffdf70')}
 ct.restore()
 }
 let sec=Math.ceil(g.clock/60),timer=Number.isFinite(sec)?Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'):'∞';
 band(645,13,150,53,'#040e1de8','#e3bc77',20);
 textAt(timer,720,40,32,sec<30?'#ff8563':'#fff1cf');
 let head=mode===1?'Arcade · '+g.wave+' / 6':mode===2?'Wave '+g.wave+' / 40':g.train?'Training':arenas[g.stage].name;
 band(35,20,215,34,'#040e1dce','#dab47684',9);textAt(head,142.5,37,18,'#ffda96');
 if(g.train){band(35,60,215,34);textAt('Combo  '+(g.p[0].comboT?g.p[0].combo:0)+'   ·   Best  '+g.p[0].best,142,77,17)}
 if(g.p[g.localIndex??0].out&&!g.finish){band(493,90,454,36);textAt('Spectating   ·   Esc for match options',720,108,18)}
 else if(g.callT>0){band(572,90,296,36);textAt(g.callout,720,108,19,'#ffe3a4')}
}
function splash(g){
 if(g.cin){
 let f=g.cin.f,c=f.r.col,duration=f.r.ultimate.cinematicFrames,p=clamp((duration-g.cin.t)/duration,0,1);
 box(0,0,1440,810,'#01051077');fighterVisuals[f.r.visualStyle]?.cinematic?.(g,f,p);ct.save();ct.translate(720,394);
 ct.scale(1,prefs.motion?Math.min(1,p*9,(1-p)*9):1);ct.rotate(-.035);
 box(-800,-117,1600,234,'#06111bfd');box(-800,-119,1600,3,c);box(-800,116,1600,3,c);
 glow(-404,0,319,c,.6);
 ct.save();ct.beginPath();ct.moveTo(-565,-116);ct.lineTo(-238,-116);ct.lineTo(-340,116);ct.lineTo(-667,116);ct.clip();
 portrait(f.id,-673+(prefs.motion?32*p:15),-166,444);ct.restore();
 textAt('R E V E L A T I O N    /    '+f.r.name.toUpperCase(),159,-45,20,c);
 title(f.r.ult,159,22,Math.min(69,1430/f.r.ult.length));ct.restore()
 }else if(g.intro||g.t<39||g.finish){
 const main=g.finish?'FINISH':g.intro?(g.intro>114?arenas[g.stage].name:String(Math.ceil(g.intro/38))):'FIGHT';
 ct.save();ct.shadowColor='#030910';ct.shadowBlur=20;
 if(g.intro>114){band(416,271,608,124,'#071326e8');title(main,720,319,56);textAt(arenas[g.stage].ref,720,365,19,'#ffda88')}
 else {ct.strokeStyle='#281702';ct.lineWidth=6;ct.textAlign='center';ct.textBaseline='middle';ct.font='106px Display,serif';ct.strokeText(main,720,315);title(main,720,315,106)}
 ct.restore()
 }
}
function draw(g){
 ct.save();if(prefs.shake&&prefs.motion&&g.shake>.7)ct.translate(rand(-1,1)*g.shake,rand(-1,1)*g.shake);
 if(g.slow>0&&prefs.motion){ct.translate(720,405);ct.scale(1.15,1.15);ct.translate(-clamp(g.focus[0],636,805),-clamp(g.focus[1],356,453))}
 stagePaint(g);
 nameplates=[];
 for(const f of [...g.p].reverse())renderFighter(g,f);
 for(const o of g.shots)shotPaint(o);
 for(const o of g.fx)vfx(o);
 paintNames();
 if(g.flash&&prefs.motion&&!g.finish){ct.globalAlpha=.023*g.flash;box(0,0,1440,810,'#fff8db')}
 ct.restore();hud(g);splash(g)
}
window.addEventListener('load',prime)


