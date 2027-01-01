'use strict';
{
 const query=new URLSearchParams(location.search);
 const jesus=location.pathname==='/jesus/'||query.has('jesus');
 if((jesus||location.pathname==='/moses/'||query.has('moses'))&&!query.has('room')){
 const lab=jesus?jesusLab:mosesLab, fighterId=jesus?0:1;
 const hero=roster[fighterId],moves=hero.specials;
 document.title=hero.name+' · Animation study · The Last Covenant';
 const css=document.createElement('link');
 css.rel='stylesheet';css.href='styles/moses-review.css';document.head.append(css);
 show('play','');screen='review';
 const panel=document.createElement('section');
 panel.id='moses';document.body.append(panel);
 const clips=[
  ['chain','Three strikes',82],['rest','Idle',112],['run','Run',80],['jump','Jump & land',82],
  ['side','Side strike',46],['up','Rising strike',46],['down','Low strike',46],
  ['air','Air · neutral',68],['forward','Air · forward',68],['rise','Air · up',68],['dive','Air · down',68],
  ['heavy','Heavy · full charge',116],['guard','Block',64],['roll','Dodge',54],
  ['ground','Hit · grounded',54],['tumble','Hit · airborne',72],['cast',moves.neutral.name,68],
  ['sideCast',moves.side.name,jesus?68:108],['upCast',moves.up.name,102],
  ['downCast',moves.down.name,jesus?76:262],['revelation',hero.ultimate.name,196],
  ['grab','Grab',53],['victory','Victory',108],['defeat','Defeat',108]
 ];
 if(jesus)clips.push(['water','Walking on Water',54]);
 const keys=prefs.bindings;
 panel.innerHTML=`<header><h1>${hero.name} <small>Animation study</small></h1>
 <nav><button id="compare">Compare</button><button id="practice">Training</button><button id="battle">CPU match</button></nav>
 <button id="options">Effects</button></header>
 <aside hidden><label>Quality <select id="quality"><option>Balanced</option><option>Quiet</option><option>High</option></select></label>
 <label>Particles <select id="particles"><option value="0">Off</option><option value=".5">Low</option><option selected value="1">Normal</option><option value="1.6">High</option></select></label>
 <label><input id="shake" type="checkbox"> Screen shake</label>
 <label><input id="flashes" type="checkbox"> Hit flashes</label>
 <label><input id="soundToggle" type="checkbox"> Sound</label></aside>
 <footer><div id="sequence"><select id="clip" aria-label="Animation">${clips.map(([id,name])=>'<option value="'+id+'">'+name+'</option>').join('')}</select>
 <input type="range" id="scrub" min="0" aria-label="Review frame"><output></output></div>
 <div id="hints"></div>
 <div><button id="restart">Restart</button><button id="pauseLab">Pause</button><button id="next">Step +1</button>
 <select id="speed" aria-label="Speed"><option value=".25">¼ speed</option><option value=".5">½ speed</option><option selected value="1">1× speed</option></select>
 <label><input id="boxes" type="checkbox"> Hitboxes</label></div></footer>`;
 const el=s=>panel.querySelector(s);
 let scene='compare',worlds=[],frameNo=0,playingLab=true,last=0,elapsed=0,held={},taps={},padPrev={};
 el('#clip').value=jesus?'chain':'sideCast';
 const clip=()=>clips[el('#clip').selectedIndex];
 function start(kind=scene){
  document.body.classList.toggle('lab-match',kind!=='compare');
  scene=kind;frameNo=elapsed=0;held={};taps={};
  const compare=scene==='compare',training=scene==='practice';
  worlds=(compare?[false,true]:[true]).map(active=>{
   const g=makeMatch(scene==='battle'?0:4,1,[fighterId,fighterId],[0,5],{...baseRules,items:0,hazards:0,time:0});
   if(active)g.lab=lab;
   g.freeMeter=training;g.intro=0;g.boxes=el('#boxes').checked;
   if(compare){
    g.p[1].out=true;g.p[0].x=520;g.p[0].meter=clip()[0]==='revelation'?100:0;g.p[0].ready=true;
    if(clip()[0]==='water')Object.assign(g.p[0],{x:stageBounds(g).edge-72,y:594,ground:-1,vy:2,jumps:2});
   }else if(training){for(const f of g.p)f.ready=true;g.p[0].x=575;g.p[1].x=750}
   return g;
  });
  for(const b of panel.querySelectorAll('nav button'))b.classList.toggle('active',b.id===scene);
  el('#sequence').hidden=!compare;
  el('#hints').hidden=compare;
  el('#hints').textContent=['left','right','up','down','jump','light','heavy','special','guard','grab','ult'].map(k=>keyName(keys[k])+' '+k).join('   ·   ');
  el('#scrub').max=clip()[2]-1;
  if(!compare)music(tracks[1]);else bgm.pause();
 }
 function demo(g){
  const [id]=clip(),n=frameNo-10,f=g.p[0],c={};
  if(id==='run'&&n>=0&&n<54)c.x=1;
  const aerial=['air','forward','rise','dive'].includes(id);
  if((aerial||id==='jump'||id==='tumble')&&n===0)c.jump=true;
  if(id==='chain'&&[0,15,30].includes(n))c.light=true;
  if(aerial&&n===14||['up','down','side'].includes(id)&&n===0){
   c.light=true;c.y=['rise','up'].includes(id)?-1:['down','dive'].includes(id)?1:0;
   if(['forward','side'].includes(id))c.x=1;
  }
  if(id==='heavy'&&n>=0&&n<56)c.heavy=true;
  if(n===0){
   if(id==='cast')c.special=true;
   if(id==='sideCast'){c.special=true;c.x=1}
   if(id==='upCast'){c.special=true;c.y=-1}
   if(id==='downCast'){c.special=true;c.y=1}
   if(id==='revelation')c.ult=true;
   if(id==='grab')c.grab=true;
  }
  if(id==='guard'&&n>=0&&n<32)c.guard=true;
  if(id==='roll'&&n===0){c.guard=true;c.x=1}
  if(id==='ground'&&n===0||id==='tumble'&&n===12)harm(g,null,f,id==='ground'?7:19,-1,id==='ground'?.38:-.66);
  if(jesus&&id==='downCast'&&n===-9){
   const caster=g.p[1];
   shoot(g,caster,'wave',f.x+287,f.y-58,-10,0,13,46,26,{visual:'jesus-palm'});
  }
  step(g,[c,{}]);
  // A repeatable sample of legal swarm directions for the two isolated
  // previews. Playable matches retain their normal random launch angles.
  if(!jesus&&id==='sideCast')for(const o of g.shots)if(o.age===1){
   o.y-=o.vy;o.vy=1.1*Math.sin(g.t*1.9);o.y+=o.vy;
  }
 }
 function tick(){
  if(scene==='compare'){
   if(frameNo>=clip()[2]-1){start();return}
   const mute=prefs.sound;
   try{prefs.sound=false;demo(worlds[0])}finally{prefs.sound=mute}
   demo(worlds[1]);frameNo++;
  }else{
   const g=worlds[0],c={};
   if(g.finish&&!g.over){el('#hints').textContent=g.finish.draw?'Draw':g.finish.won?'Player wins':'CPU wins';pauseLab(true);return}
   for(const [k,v] of Object.entries(keys))c[k]=!!(held[v]||taps[v]||pad[k]);
   c.lightTap=!!(taps[keys.light]||pad.light&&!padPrev.light);
   c.x=+c.right- +c.left;c.y=+c.down- +c.up;
   if(!g.stop&&!g.cin&&!g.impact&&!(g.slow>0&&(g.slow-1)%3)){taps={};padPrev=pad}
   step(g,c);
  }
 }
 function compareView(){
  const [id]=clip();
  nameplates=[];
  for(const [i,g] of worlds.entries()){
   const f=g.p[0],center=360+i*720;
   const aerial=['jump','air','rise','dive','forward','tumble'].includes(id);
   const arena=id==='revelation',ending=id==='victory'||id==='defeat';
   const wide=id==='sideCast'||id==='cast';
   const scale=id==='water'?1.34:jesus&&id==='downCast'?1.06:arena?.48:id==='upCast'?.91:id==='sideCast'?1.15:id==='cast'?1.24:id==='jump'?1.29:aerial?1.92:2.29;
   const base=id==='water'?463:id==='upCast'?611:arena?502:aerial?600:554;
   const offset=aerial&&id!=='jump'?Math.max(0,594-f.y-51)*scale:0;
   ct.save();ct.beginPath();ct.rect(i*720,0,720,810);ct.clip();
   const wash=ct.createRadialGradient(center,400,20,center,380,475);
   wash.addColorStop(0,i?'#194355':'#293749');wash.addColorStop(1,'#050d19');
   box(i*720,0,720,810,wash);
   for(let j=-5;j<=5;j++)line(center+j*100,150,center+j*100,base,'#b4e4fc0c');
   if(base+offset<634)line(center-337,base+offset,center+337,base+offset,'#b6dfe841');
   if(id==='water')line(center-192,base+80*scale,center+192,base+80*scale,'#7bd8ff66',2);
   if(id==='run')for(let j=0;j<9;j++)box(center-340+j*83-f.x*scale%83,base+5,33,2,'#a4deeb66');
   textAt(i?'02    /    BENCHMARK':'01    /    ORIGINAL',center,125,19,i?'#88ede6':'#f1cf94');
   ct.save();ct.translate(center-(wide?211:arena||id==='water'||id==='downCast'&&jesus?0:42),base+offset);
   ct.scale(scale,scale);ct.translate(arena?-720:-f.x,-594);
   if(arena){ct.beginPath();ct.rect(0,0,1440,810);ct.clip();stagePaint(g,1);paintGround(g)}
   if(!jesus&&id==='downCast')for(const p of g.extra)paintSurface(p,1);
   if(i)g.lab.behind(g);
   const blink=f.blink;
   if(!lab.flash)f.blink=0;
   if(ending&&i){
    ct.save();ct.translate(f.x,f.y);g.lab.salute(f,id==='victory',frameNo);ct.restore();
   }else renderFighter(g,f);
   f.blink=blink;
   if(i)g.lab.effects(g);else {g.shots.forEach(shotPaint);g.fx.forEach(vfx)}
   if(arena&&g.cin)splash(g);
   ct.restore();
   const a=f.attack;
   const state=ending?i?clip()[1]:'Idle reference':g.cin?'Revelation  ·  '+g.cin.t:
    f.ultTime?hero.ult:f.pose&&!f.cast?f.specialName:f.cast?'Channel':f.stun?'Hit stun  '+f.stun:f.hold?'Charge  '+f.hold+' / 56':a&&a.age<a.start?'Wind-up':a?'Active  ·  '+a.power.toFixed(1)+' power':f.cool?'Recovery  '+f.cool:f.ground<0?f.vy<0?'Rising':'Falling':'Ready';
   textAt(state,center,651,19,'#cee7ed');ct.restore();
  }
  line(720,100,720,670,'#d6bb8144');
  el('#scrub').value=frameNo;el('output').textContent=frameNo+' / '+el('#scrub').max;
 }
 function pauseLab(on){
  playingLab=!on;el('#pauseLab').textContent=on?'Play':'Pause';taps={};held={};
 }
 function reviewLoop(now){
  if(scene==='compare'&&!bgm.paused)bgm.pause();
  elapsed+=Math.min(85,now-last)*Number(el('#speed').value);last=now;
  if(playingLab)while(elapsed>=1000/60){elapsed-=1000/60;tick()}
  else elapsed=0;
  if(scene==='compare')compareView();else draw(worlds[0]);
  requestAnimationFrame(reviewLoop);
 }
 function settingsLab(){
  lab.shake=el('#shake').checked?.32:0;
  lab.flash=el('#flashes').checked;
  lab.particles=Number(el('#particles').value);
  prefs.sound=el('#soundToggle').checked;volume();
 }
 el('#shake').checked=!!(prefs.shake&&prefs.motion);el('#flashes').checked=!!prefs.motion;
 el('#soundToggle').checked=prefs.sound;settingsLab();
 el('#options').onclick=()=>el('aside').hidden=!el('aside').hidden;
 el('#quality').onchange=e=>{
  const q=e.target.selectedIndex;
  el('#particles').selectedIndex=[2,1,3][q];
  el('#flashes').checked=el('#shake').checked=q!==1;
 };
 el('aside').onchange=settingsLab;
 el('#boxes').onchange=e=>worlds.forEach(g=>g.boxes=e.target.checked);
 el('#pauseLab').onclick=()=>pauseLab(playingLab);
 el('#next').onclick=()=>{if(playingLab)pauseLab(true);tick()};
 el('#scrub').oninput=e=>{
  const target=+e.target.value,enabled=prefs.sound;
  pauseLab(true);start();
  try{prefs.sound=false;while(frameNo<target)tick()}finally{prefs.sound=enabled}
 };
 el('#clip').onchange=()=>{start();pauseLab(false)};
 for(const id of ['practice','battle','compare','restart'])el('#'+id).onclick=()=>{
  start(id==='restart'?scene:id);pauseLab(false);el('aside').hidden=true;
 };
 window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  e.stopImmediatePropagation();
  if(e.code==='Escape'){if(!e.repeat)pauseLab(playingLab);return}
  if(scene==='compare'||!Object.values(keys).includes(e.code))return;
  e.preventDefault();lab.unlock();wake();
  if(!e.repeat)taps[e.code]=held[e.code]=true;
 },true);
 window.addEventListener('keyup',e=>held[e.code]=false);
 window.addEventListener('blur',()=>pauseLab(true));
 panel.addEventListener('pointerdown',()=>{lab.unlock();if(scene==='compare')bgm.pause()});
 start();requestAnimationFrame(reviewLoop);
 }
}
