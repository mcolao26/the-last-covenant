'use strict';
// Local mirror match. Reuse the approved input buffer, sound pool and review
// controls, with Jesus's own atlas masks, movement and action timelines.
const jesusLab=(()=>{
 const lab={...mosesLab,usesRig:f=>f.id===0&&f.boss<0};
 const ease=n=>{n=clamp(n,0,1);return n*n*(3-2*n)};
 const blend=(a,b,t)=>a+(b-a)*ease(t);
 const unit=f=>f.size*1.267/256;
 const gold='#ffc65b',ivory='#fff5c7';
 const masks={
  planted:'M0 156L74 161L94 159L137 163L164 167H256V256H0Z',
  tucked:'M51 149L118 146L159 137H206V256H0Z',
  relaxed:'M0 0H256V154H150L130 148L87 149L69 162H0Z',
  open:'M0 0H256V164H154L130 165L99 157L94 159L65 155H0Z',
  raised:'M0 0H256V126L152 135L121 149L95 150H0Z',

  running:'M0 0H256V191H195Q183 184 166 206L139 234L91 229L80 194L55 202L0 195Z',
  shin:'M162 202L178 189L200 232L186 244L161 215Z',
  shoe:'M183 235L194 225L221 222L235 237L185 256Z'
 };
 const clips={};
 function atlas(f,i,mask){
  ct.save();
  if(mask)ct.clip(clips[mask]??=new Path2D(masks[mask]));
  img(costume(0,f.skin),i*256,0,256,256,0,0,256,256);ct.restore();
 }
 // The palm, fingers, sleeve and shoulders remain one painting even at
 // full extension. Each pivot is measured at the sash on that drawing.
 const upper={relaxed:[0,124,143],open:[1,128,161],raised:[2,130,144]};
 function pose(f,air,style,angle=0,x=0,y=0,accent){
  const [i,px,py]=upper[style];
  atlas(f,air?2:1,air?'tucked':'planted');
  ct.save();ct.translate((air?130:128)+x,(air?144:160)+y);ct.rotate(angle);ct.translate(-px,-py);
  atlas(f,i,style);
  if(accent)accent(style==='open'?217:style==='raised'?179:183,style==='open'?108:style==='raised'?65:133);
  ct.restore();
 }
 function light(x,y,r,c=gold){
  glow(x,y,r,c,.64);
  star(x,y,r*.22,ivory,4,.18);
 }
 function arc(x,y,r,angle,span,width,color){
  ct.beginPath();ct.arc(x,y,r,angle-span,angle+span);ct.strokeStyle=color;ct.lineWidth=width;ct.stroke();
 }
 // Longer, lighter steps than Moses. Ground contact travels backwards at
 // world speed. The swinging foot folds upward before passing the other leg.
 lab.updatePose=(g,f)=>{
  const distance=Math.abs(f.x-(f.lastStrideX??f.x));
  f.lastStrideX=f.x;
  f.stride=f.ground>=0&&Math.abs(f.vx)>2.9&&!f.stun&&!f.dodge&&!f.attack
   ?((f.stride||0)+Math.min(distance,12)/(139*unit(f)))%2:0;
  if(g.fx.some(o=>o.kind==='jesus-water'&&!o.age&&o.x===f.x&&o.y===f.y))f.waterAt=g.t;
 };
 const footfalls=[[0,180,239,.17],[.14,160.54,241,.5],[.44,118.84,241,.5],
  [.64,91.04,228,.94],[.92,62,202,1.42],[1.18,87,197,1.24],
  [1.52,147,211,.74],[1.84,189,226,.04],[2,180,239,.17]];
 function run(f){
  const phase=f.stride||0,bob=Math.sin(TAU*phase)*3;
  function leg(u){
   const i=footfalls.findIndex((k,j)=>j&&k[0]>=u);
   const [t,x0,y0,a0]=footfalls[i-1],[end,x1,y1,a1]=footfalls[i],p=(u-t)/(end-t);
   const x=u<.64?180-139*u:blend(x0,x1,p),y=blend(y0,y1,p);
   const dx=x-135,dy=y-158-bob,d=Math.hypot(dx,dy);
   const bend=Math.sqrt(Math.max(0,47*47-d*d/4));
   const kneeX=135+dx/2+dy*bend/d,kneeY=Math.max(185+bob,158+bob+dy/2-dx*bend/d);
   ct.save();ct.translate(x,y);
   ct.save();ct.rotate(Math.atan2(kneeY-y,kneeX-x)-Math.atan2(-34,-20));
   ct.scale(1,Math.hypot(kneeX-x,kneeY-y)/39.45);
   ct.translate(-193,-237);atlas(f,3,'shin');ct.restore();
   ct.rotate(blend(a0,a1,p));ct.translate(-193,-237);atlas(f,3,'shoe');ct.restore();
  }
  leg((phase+1)%2);leg(phase);
  ct.translate(0,bob);atlas(f,3,'running');
 }
 // Palm thrust, rising return, descending finish. Angles follow the active
 // interval. The luminous pressure front reaches beyond the painted fingers.
 const attacks={
  palm:[.25,.12,.18],return:[.58,.12,-.41],finish:[-.52,.14,.68],
  side:[.42,.08,.28],up:[.26,-.08,-.36],down:[.15,.62,.85],
  air:[-.55,-.34,.22],forward:[.37,.2,.04],rise:[.12,-.24,-.57],
  dive:[.5,1.04,1.32],heavy:[-.46,.03,.4],grab:[.3,.16,.33]
 };
 function strike(g,f,s,age,air){
  const heavy=s.type==='heavy',grab=s.type==='grab',high=s.y<0;
  const key=high?s.air?'rise':'up':s.y?s.air?'dive':'down':
   grab?'grab':heavy?'heavy':s.air?s.side?'forward':'air':s.side?'side':['palm','return','finish'][s.step];
  const [prep,contact,finish]=attacks[key];
  const active=clamp((age-s.start)/s.span,0,1);
  const back=ease((age-s.start-s.span)/(s.duration-s.start-s.span));
  const reach=ease((age-s.start+2)/2)*(1-back);
  if(age<s.start-1||back>.76){
   pose(f,air,'relaxed',-.21+reach*.18,-5,3);
   return;
  }
  const angle=blend(blend(prep,contact,reach),finish,active)*(1-back);
  const power=heavy?1.4:key==='finish'?1.18:.87;
  pose(f,air,high?'raised':'open',angle,reach*(high?0:8)-3,high?-5*reach:3*reach,(x,y)=>{
   if(!f.attack||age<s.start||grab)return;
   const a=high?-1.1:-.17;
   light(x,y,26*power);
   arc(x,y,30*power,a,.92,3.6,ivory);
   arc(x,y,40*power,a,.64,2,gold);
   if(heavy)arc(x,y,61,a,.48,3,'#fff7c696');
  });
 }
 lab.channeling=f=>f.ultTime||f.pose&&f.badge&&!f.attack&&Object.values(f.r.specials).some(m=>m.name===f.specialName&&m.cooldown-f.cool===40-f.badge);
 function channel(g,f,air,t){
  const moves=f.r.specials;
  if(f.ultTime){
   const u=f.r.ultimate,elapsed=u.duration-f.ultTime;
   const p=g.cin?1-g.cin.t/u.cinematicFrames:1;
   if(elapsed>=40)pose(f,false,'open',blend(.68,.09,(elapsed-40)/19),5,4,(x,y)=>light(x,y,33));
   else pose(f,air,'raised',.27-.49*ease(p*1.7),0,-3,(x,y)=>light(x,y,42+p*24));
  }else if(f.specialName===moves.neutral.name){
   if(f.cast)pose(f,air,'relaxed',-.12,-3,1,(x,y)=>light(x,y,18+5*t));
   else pose(f,air,'open',blend(.12,.31,(t-4)/12),6,0,(x,y)=>light(x,y,28));
  }else if(f.specialName===moves.side.name){
   if(f.cast){
    const p=ease(t/8);
    pose(f,air,'open',.64-.74*p,0,5);
    prop(0,215,196-43*p,141,102,1,-.28*p);
   }else pose(f,air,'raised',blend(-.17,.22,(t-8)/10));
  }else if(f.specialName===moves.up.name){
   ct.translate(128,151);ct.rotate(blend(-.2,.09,t/19));ct.translate(-128,-151);
   atlas(f,2);light(179,65,32);
  }else if(f.specialName===moves.down.name){
   pose(f,air,'raised',blend(.22,-.16,t/9),0,1,(x,y)=>light(x,y,31));
  }
 }
 function animate(g,f){
  const air=f.ground<0,s=f.swing,age=s?g.t-s.at+1:0;
  if(f.stun){
   const h=f.hitPose,d=(h?.dir||1)*f.face;
   const amount=clamp((h?.power??9)/16,.3,1.2)*ease(f.stun/7);
   const elapsed=h?g.t-h.at:0;
   const spin=h?.air&&h.power>=14&&prefs.motion?TAU*ease(elapsed/Math.max(1,elapsed+f.stun-1)):0;
   ct.translate(128,157);ct.rotate(d*(spin+amount*(h?.air?.59:.27)));ct.translate(-128,-157);
   atlas(f,h?.air?2:0);
  }else if(f.dodge){
   const p=Math.sin(Math.PI*(15-f.dodge)/15);
   ct.translate(0,254);ct.scale(1,1-.18*p);ct.translate(0,-254);atlas(f,air?2:3);
  }else if(f.guard){
   pose(f,false,'relaxed',-.12*ease(f.guard/3),-6,4);
   arc(182,136,39,-.19,.95,3,'#fff0b5b0');
  }else if(f.hold){
   const q=f.hold/56,pulse=prefs.motion?Math.sin(g.t*.35):0;
   pose(f,air,'relaxed',-.08-.19*q+.014*pulse,-7*q,5*q,(x,y)=>{
    light(x,y,21+36*q);light(106,125,17+q*26);
    arc(x,y,32-14*q,0,Math.PI,2.5,ivory);
    if(q===1)star(x,y,30,'#fff8c5',6);
   });
  }else if(lab.channeling(f)){
   channel(g,f,air,40-f.badge);
  }else if(s&&f.cool&&age<=s.duration){
   strike(g,f,s,age,air);
  }else if(air){
   if(f.walk&&g.t-f.waterAt<10)pose(f,true,'relaxed',-.06);
   else{
    ct.translate(128,152);ct.rotate(prefs.motion?blend(-.14,.16,(f.vy+11)/23):0);ct.translate(-128,-152);
    atlas(f,2);
   }
  }else if(prefs.motion&&Math.abs(f.vx)>2.9)run(f);
  else{
   const land=f.touchdown==null?0:1-ease((g.t-f.touchdown)/9);
   ct.translate(0,254);ct.scale(1,prefs.motion?1+.009*Math.sin(g.t*.067)-.085*land:1);ct.translate(0,-254);
   atlas(f,0);
  }
 }
 function local(f,draw){
  ct.save();ct.scale((f.attack?.d??f.face)*unit(f),unit(f));ct.translate(-128,-254);
  draw();ct.restore();
 }
 lab.draw=(g,f)=>{
  ct.save();ct.translate(f.x,f.y);local(f,()=>animate(g,f));ct.restore();
 };
 lab.salute=(f,won,age)=>local(f,()=>{
  const t=prefs.motion?age:70;
  if(won){
   const p=ease((t-5)/30);
   if(t<9)atlas(f,0);
   else pose(f,false,'raised',.4-.53*p,0,-2,(x,y)=>light(x,y,20+26*p));
  }else{
   const p=ease(t/35);
   pose(f,false,'relaxed',.35*p,3,12*p);
  }
 });
 // Keep the center of a burst clear so the casting arm stays legible.
 const backdrop=new Set(['jesus-ascension','jesus-landing','jesus-descent','jesus-peace','jesus-water']);
 lab.effect=o=>backdrop.has(o.kind)||o.kind==='rise'||o.kind==='nova'&&o.life===24;
 lab.behind=g=>{
  for(const o of g.fx){
   if(backdrop.has(o.kind))jesusVisuals.effect(o);
   if(o.kind==='nova'&&o.life===24){
    const p=o.age/o.life;
    ct.save();ct.globalAlpha=1-p;
    circle(o.x,o.y,o.size,null,gold,2);
    circle(o.x,o.y,o.size*(.25+.75*p),null,ivory,5);
    ct.restore();
   }
  }
  if(g.cin){
   const f=g.cin.f;
   jesusVisuals.cinematic(g,f,1-g.cin.t/f.r.ultimate.cinematicFrames);
  }
  for(const f of g.p){
   if(f.out||f.spawn||f.stun||!(f.recover&&f.specialName===f.r.specials.up.name&&f.badge>9))continue;
   const t=prefs.motion?g.t:0;
   ct.save();ct.translate(f.x,f.y+4);
   glow(0,0,63,gold,.5);
   for(let i=0;i<9*lab.particles;i++){
    const p=((t*3+i*37)%100)/100;
    star(Math.sin(i*17)*(19+p*24),90*p,6*(1-p),ivory);
   }
   ct.scale(1,.22);circle(0,0,35,null,ivory,4);ct.restore();
  }
 };
 lab.projectile=(o,density)=>{
  const palm=o.visual==='jesus-palm';
  if(!palm&&o.visual!=='jesus-table')return false;
  const r=o.size,t=prefs.motion?o.age:0;
  ct.save();ct.translate(o.x,o.y);ct.scale(Math.sign(o.vx)||1,1);
  glow(0,0,r*1.35,gold,palm?.64:.25);
  for(let j=0;j<10*density;j++){
   const p=(j*.31+t*.052)%1,y=r*.78*Math.sin(j*13);
   line(-r*p,y,-r*1.6*p,y+o.vy*p,'#ffecab99',2*(1-p));
  }
  if(palm){
   for(let i=0;i<3;i++)arc(-r*.68-i*12,0,r*1.1-i*4,0,.93,6-i,[ivory,gold,'#fff4c594'][i]);
   star(r*.38,0,10,ivory);
  }else{
   arc(0,0,r,t*.19,1,3,'#ffe594ab');
   prop(0,0,0,r*1.95,r*1.55,1,t*.19);
  }
  ct.restore();return true;
 };
 return lab;
})();
