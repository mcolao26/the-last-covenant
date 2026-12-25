// Dependency-free UI smoke test. Uses the same script ordering as index.html.
// DOM rendering/layout and media playback require a real browser.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
function runMenus(root){
 const dir=path.join(root,'game'),html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
 const elements=new Map(),events=[];
 // Canvas stub exercises real render functions without browser or image assets.
 const gradient=()=>({addColorStop(){}}),noop=()=>{};
 const canvasContext=new Proxy({globalAlpha:1,createRadialGradient:gradient,createLinearGradient:gradient,measureText(s){return {width:String(s).length*10}}},{get(target,key){return key in target?target[key]:noop}});
 function el(q){
  if(!elements.has(q))elements.set(q,{innerHTML:'',textContent:'',hidden:true,style:{},classList:{toggle(){},add(){},contains(){return false}},querySelector:el,querySelectorAll(){return []},contains(){return true},getContext(){return canvasContext},focus(){},offsetWidth:1});
  return elements.get(q)
 }
 const document={querySelector:el,querySelectorAll(){return []},body:el('body'),addEventListener(k,fn){events.push([k,fn])}};
 const ctx=vm.createContext({console,assert,document,performance,Path2D:class{},window:{addEventListener(){}},localStorage:{getItem(){return null},setItem(){}},structuredClone,URLSearchParams,location:{search:''},navigator:{},setTimeout(){return 1},clearTimeout(){},requestAnimationFrame(){},Image:class{tagName='IMG'},Audio:class{paused=true;ended=false;play(){return Promise.resolve()}pause(){this.paused=true}}});
 for(const m of html.matchAll(/<script defer src="([^"]+)"><\/script>/g))vm.runInContext(fs.readFileSync(path.join(dir,m[1]),'utf8'),ctx,{filename:m[1]});
 return vm.runInContext(`
 {
  Net.self='guest';Net.room={lineup:[{id:'host',name:'Host',skin:0},{id:'guest',name:'Guest',skin:0}]};
  const roundtrip=g=>unpack(JSON.parse(JSON.stringify(pack(g))));
  for(const arena of arenas){
   const g=makeMatch(0,arena.id,[0,1],[0,0],baseRules);
   g.intro=0;g.t=arena.shift?.at??600;terrain(g);world(g);
   const frame=roundtrip(g);
   assert.equal(frame.plats.length,g.plats.length);assert.equal(frame.weather?.kind,g.weather?.kind);
   draw(frame);
  }
  const g=makeMatch(0,3,[0,1],[0,0],baseRules);
  const f=g.p[1];f.x=1435;f.y=355;f.dmg=150;f.heldItem=10;f.uses=1;f.faithUntil=600;f.seedUntil=300;f.slowUntil=123;f.fireUntil=120;
  harm(g,g.p[0],f,70,1,.76,1,'ult');
  const frame=roundtrip(g);
  assert.equal(frame.p[1].heldItem,10);assert.equal(frame.p[1].uses,1);
  for(const field of ['faithUntil','seedUntil','slowUntil','fireUntil'])assert.equal(frame.p[1][field],f[field]);
  assert.equal(frame.impact.victim,f.id);draw(frame);
  g.loot=itemDefs.map((_,k)=>looseItem(k,100+90*k,300));
  for(let k=0;k<itemDefs.length;k++){
   const user=g.p[0];clearItems(user);user.cool=0;user.heldItem=k;user.uses=itemDefs[k].uses??1;
   draw(roundtrip(g));itemAction(g,user,false,1,0);
   const guest=roundtrip(g);draw(guest);
   assert.equal(guest.p[0].uses,user.uses);assert.equal(guest.p[0].attack?.item,user.attack?.item);
   assert.deepEqual(guest.loot,g.loot)
  }
  Net.room=null;
  console.log('Arena phases, weather, item state and KO impact rendered from guest snapshots.');
 }
 // Check the new visual paths and their host-to-guest snapshots before stubbing match drawing.
 {
  const players=[{id:'host',name:'Host',skin:0},{id:'guest',name:'Guest',skin:1}];
  Net.self='guest';Net.room={lineup:players};
  const roundtrip=g=>{
   const packet=JSON.parse(JSON.stringify(pack(g)));
   const frame=unpack(packet);
   assert(frame);
   draw(frame);
   return frame;
  };
  const match=id=>{const g=makeMatch(0,1,[id,0],[0,0],{...baseRules,hazards:0});g.intro=0;return g};
  for(let id=5;id<16;id++){
   assert(fighterVisuals[roster[id].visualStyle]);
   for(const [x,y,index] of [[0,0,0],[1,0,1],[0,-1,2],[0,1,3]]){
    const g=match(id),f=g.p[0],move=Object.values(f.r.specials)[index];
    special(g,f,x,y);
    let guest=roundtrip(g);
    if(move.startup>0){
     assert.equal(guest.p[0].cast.duration,move.startup);
     g.events.shift().fn();
     guest=roundtrip(g);
     assert.equal(guest.p[0].cast,null);
    }
    assert.deepEqual(guest.shots.map(o=>o.visual),g.shots.map(o=>o.visual));
    assert.equal(guest.p[0].stance,f.stance);
    if(id===9&&y===1)assert.equal(guest.plats.find(p=>p.structure==='noah-gate').durability,2);
   }
   const g=match(id),f=g.p[0];
   for(const [type,y,air] of [['light',0,false],['light',-1,false],['light',1,true],['heavy',0,false],['grab',0,false]]){
    f.ground=air?-1:0;attack(g,f,type,0,y,32);
    for(const age of [1,f.attack.start,f.attack.start+f.attack.span]){
     f.attack.age=age;
     assert.equal(roundtrip(g).p[0].attack.age,age);
    }
   }
   ultimate(g,f);assert.equal(roundtrip(g).cin.t,56);
   g.cin=null;unleash(g,f);roundtrip(g);
   for(let tick=0;tick<80;tick++){
    step(g,[{},{}]);
    if(tick%3===0)roundtrip(g);
   }
  }
  Net.room=null;Net.self=null;
  console.log('All 11 updated fighters rendered guest snapshots for specials, directional normals and ultimates.');
 }
 {
  const mk=()=>{const g=makeMatch(0,1,[1,7],[0,0],{...baseRules,hazards:0});g.intro=0;return g};
  let g=mk(),f=g.p[0];
  special(g,f,0,0);draw(g);assert(f.cast);
  Net.self='a';Net.room={lineup:[{id:'a',name:'Moses',skin:0},{id:'b',name:'Guest',skin:0}]};
  const roundtrip=g=>unpack(JSON.parse(JSON.stringify(pack(g))));
  let guest=roundtrip(g);assert.equal(guest.p[0].cast.duration,6);draw(guest);
  g.events[0].fn();assert.equal(g.shots[0].visual,'moses-serpent');guest=roundtrip(g);
  assert.equal(guest.shots[0].visual,'moses-serpent');draw(guest);
  g=mk();f=g.p[0];special(g,f,1,0);g.events.forEach(e=>e.fn());draw(roundtrip(g));
  g=mk();f=g.p[0];special(g,f,0,-1);draw(roundtrip(g));
  g=mk();f=g.p[0];special(g,f,0,1);g.shots[0].life=30;terrain(g);draw(roundtrip(g));
  g=mk();f=g.p[0];for(let j=0;j<3;j++){attack(g,f,'light',0,0);f.attack.age=4;guest=roundtrip(g);assert.equal(guest.p[0].attack.type,'light');assert.equal(guest.p[0].step,j);draw(guest)}
  for(const type of ['heavy','grab']){attack(g,f,type,0,0,56);f.attack.age=10;draw(roundtrip(g))}
  g=mk();f=g.p[0];ultimate(g,f);g.cin.t=45;guest=roundtrip(g);assert.equal(guest.cin.t,45);draw(guest);
  g.cin=null;unleash(g,f);draw(roundtrip(g));g.events[0].fn();draw(roundtrip(g));
  Net.room=null;Net.self=null;
  console.log('Moses render hooks and online visual snapshot round-trip passed.');
 }

 {
  const mk=()=>{const g=makeMatch(0,1,[0,7],[0,0],{...baseRules,hazards:0});g.intro=0;return g};
  Net.self='b';Net.room={lineup:[{id:'a',name:'Jesus',skin:0},{id:'b',name:'Guest',skin:0}]};
  const roundtrip=g=>unpack(JSON.parse(JSON.stringify(pack(g))));
  for(const [direction,name,duration] of [[0,'jesus-palm',4],[1,'jesus-table',8]]){
   const g=mk(),f=g.p[0];special(g,f,direction,0);
   let guest=roundtrip(g);assert.equal(guest.p[0].cast.duration,duration);draw(g);draw(guest);
   g.events[0].fn();guest=roundtrip(g);assert.equal(guest.shots[0].visual,name);draw(guest);
  }
  let g=mk(),f=g.p[0];special(g,f,0,-1);draw(roundtrip(g));
  g=mk();f=g.p[0];shoot(g,g.p[1],'wave',f.x,f.y-55,0,0,5,12,40);special(g,f,0,1);
  let guest=roundtrip(g);assert(guest.fx.some(o=>o.kind==='jesus-peace'));assert(guest.fx.some(o=>o.kind==='jesus-extinguish'));draw(guest);
  g=mk();f=g.p[0];const {edge,floorY}=stageBounds(g);Object.assign(f,{x:edge-100,y:floorY+81,ground:-1,vy:1});
  physics(g,f);guest=roundtrip(g);assert(guest.fx.some(o=>o.kind==='jesus-water'));draw(guest);
  g=mk();f=g.p[0];for(let j=0;j<3;j++){attack(g,f,'light',0,j-1);f.attack.age=4;guest=roundtrip(g);assert.equal(guest.p[0].step,j);draw(guest)}
  for(const type of ['heavy','grab']){attack(g,f,type,0,0,56);f.attack.age=10;draw(roundtrip(g))}
  g=mk();f=g.p[0];ultimate(g,f);g.cin.t=45;guest=roundtrip(g);assert.equal(guest.cin.t,45);draw(guest);
  g.cin=null;unleash(g,f);guest=roundtrip(g);assert(guest.fx.some(o=>o.kind==='jesus-landing'));draw(guest);
  g.events[0].fn();guest=roundtrip(g);assert(guest.fx.some(o=>o.kind==='jesus-descent'));draw(guest);
  Net.room=null;Net.self=null;
  console.log('Jesus render hooks and online host-to-guest snapshot round-trip passed.');
 }

 {
  const mk=(id=2)=>{const g=makeMatch(0,1,[id,7],[0,0],{...baseRules,hazards:0});g.intro=0;return g};
  Net.self='b';Net.room={lineup:[{id:'a',name:'Mary',skin:0},{id:'b',name:'Guest',skin:0}]};
  const roundtrip=g=>unpack(JSON.parse(JSON.stringify(pack(g))));
  let g=mk(),f=g.p[0];special(g,f,0,0);let guest=roundtrip(g);assert.equal(guest.p[0].cast.duration,5);draw(guest);
  g.events[0].fn();guest=roundtrip(g);assert.equal(guest.shots[0].visual,'mary-star');draw(guest);
  g=mk();f=g.p[0];special(g,f,1,0);draw(roundtrip(g));shoot(g,g.p[1],'wave',f.x+10,f.y-f.size*.48,-10,0,5,12,40);shots(g);guest=roundtrip(g);assert(guest.fx.some(o=>o.kind==='mary-reflect'));draw(guest);
  g=mk();f=g.p[0];special(g,f,0,-1);draw(roundtrip(g));f.vy=10;draw(roundtrip(g));
  g=mk();f=g.p[0];special(g,f,0,1);draw(roundtrip(g));g.events[0].fn();guest=roundtrip(g);assert.equal(guest.p[0].barrierTime,180);assert.equal(guest.p[0].intercessionCooldown,90);draw(guest);
  harm(g,g.p[1],f,10,1);guest=roundtrip(g);assert.equal(guest.p[0].barrierTime,0);assert(guest.fx.some(o=>o.kind==='mary-shield-break'));draw(guest);
  g=mk();f=g.p[0];for(let j=0;j<3;j++){attack(g,f,'light',0,j-1);f.attack.age=4;draw(roundtrip(g))}
  for(const type of ['heavy','grab']){attack(g,f,type,0,0,56);f.attack.age=10;draw(roundtrip(g))}
  g=mk();f=g.p[0];ultimate(g,f);g.cin.t=45;draw(roundtrip(g));g.cin=null;unleash(g,f);guest=roundtrip(g);assert.equal(guest.shots.length,6);draw(guest);g.events[0].fn();guest=roundtrip(g);assert.equal(guest.shots.length,12);draw(guest);g.events[1].fn();guest=roundtrip(g);assert(guest.fx.some(o=>o.kind==='mary-heal'));draw(guest);
  // Capture actual sprite source rectangles and destination geometry, not only bobbing.
  const oldImg=img,oldRun=runSprite,oldMotion=prefs.motion;
  try{
   prefs.motion=true;
   let calls=0,rects=[];
   img=(key,...args)=>{rects.push([key,...args])};
   runSprite=(...args)=>{calls++;oldRun(...args)};
   for(const r of roster){
    g=mk(r.id);f=g.p[0];Object.assign(f,{vx:7,face:1,ground:0});g.t=5;
    rects=[];renderFighter(g,f);const first=rects.filter(r=>r[0]==='f'+f.id);
    assert(first.length>10);assert(first.every(r=>r.slice(1).every(Number.isFinite)));
    g.t=12;rects=[];renderFighter(roundtrip(g),roundtrip(g).p[0]);const second=rects.filter(r=>r[0]==='f'+f.id);
    assert(second.length>10);assert.notDeepEqual(first,second);
    let count=calls;f.ground=-1;renderFighter(g,f);assert.equal(calls,count);
    f.ground=0;f.stun=1;renderFighter(g,f);assert.equal(calls,count);
    f.stun=0;attack(g,f,'light',0,0);renderFighter(g,f);assert.equal(calls,count);
    f.attack=null;f.cool=0;f.pose=0;f.face=-1;renderFighter(g,f);assert.equal(calls,count+1);
    prefs.motion=false;renderFighter(g,f);assert.equal(calls,count+1);prefs.motion=true;
   }
  }finally{img=oldImg;runSprite=oldRun;prefs.motion=oldMotion}
  Net.room=null;Net.self=null;
  console.log('Mary effects and 16 alternating running sprite paths passed host-to-guest rendering checks.');
 }

 {
  const mk=()=>{const g=makeMatch(0,1,[3,7],[0,0],{...baseRules,hazards:0});g.intro=0;return g};
  Net.self='b';Net.room={lineup:[{id:'a',name:'Abraham',skin:0},{id:'b',name:'Guest',skin:0}]};
  const roundtrip=g=>unpack(JSON.parse(JSON.stringify(pack(g))));
  for(const [x,y,visual,duration] of [[0,0,'abraham-ram',7],[1,0,'abraham-trap',6],[0,1,'abraham-altar-wall',9]]){
   const g=mk(),f=g.p[0];special(g,f,x,y);let guest=roundtrip(g);assert.equal(guest.p[0].cast.duration,duration);draw(guest);
   g.events[0].fn();guest=roundtrip(g);assert.equal(guest.shots[0].visual,visual);draw(guest);
   if(x){g.shots[0].age=40;guest=roundtrip(g);assert.equal(guest.shots[0].trapArmFrames,40);assert.equal(guest.shots[0].triggerRadius,55);draw(guest)}
   if(y){assert(guest.plats.some(p=>p.visual==='abraham-altar'&&p.ttl===180));draw(guest);removeLinkedPlatform(g,g.extra[0]);draw(roundtrip(g))}
  }
  let g=mk(),f=g.p[0],b=g.p[1];special(g,f,0,-1);draw(roundtrip(g));
  g=mk();[f,b]=g.p;
  harm(g,f,b,6,1);let guest=roundtrip(g);assert.equal(guest.p[0].hitCount,1);draw(guest);
  for(let i=0;i<2;i++){b.ifr=0;harm(g,f,b,6,1)}
  guest=roundtrip(g);assert.equal(guest.p[0].barrierTime,240);draw(guest);
  harm(g,b,f,6,-1);guest=roundtrip(g);assert(guest.fx.some(e=>e.kind==='abraham-shield-break'));draw(guest);
  g=mk();f=g.p[0];for(let j=0;j<3;j++){attack(g,f,'light',0,j-1);f.attack.age=4;draw(roundtrip(g))}
  for(const type of ['heavy','grab']){attack(g,f,type,0,0,56);f.attack.age=10;draw(roundtrip(g))}
  g=mk();f=g.p[0];ultimate(g,f);g.cin.t=45;draw(roundtrip(g));g.cin=null;unleash(g,f);
  guest=roundtrip(g);assert.equal(guest.fx.filter(o=>o.kind.startsWith('abraham-warning')).length,12);draw(guest);
  g.events[0].fn();g.events[1].fn();guest=roundtrip(g);assert.equal(guest.shots.length,12);assert(guest.shots.every(o=>o.visual==='abraham-rain-star'));draw(guest);
  Net.room=null;Net.self=null;
  console.log('Abraham cast, trap, altar, passive and ultimate render snapshots passed.');
 }
 {
  const mk=()=>{const g=makeMatch(0,1,[4,7],[0,0],{...baseRules,hazards:0});g.intro=0;return g};
  Net.self='b';Net.room={lineup:[{id:'a',name:'Joseph',skin:0},{id:'b',name:'Guest',skin:0}]};
  const roundtrip=g=>unpack(JSON.parse(JSON.stringify(pack(g))));
  for(const [x,y,duration] of [[0,0,15],[1,0,8],[0,1,12]]){
   const g=mk(),f=g.p[0];special(g,f,x,y);let guest=roundtrip(g);assert.equal(guest.p[0].cast.duration,duration);draw(guest);
   g.events[0].fn();guest=roundtrip(g);draw(guest);
   if(!x&&!y)assert(guest.fx.some(e=>e.kind==='joseph-hammer-impact'));
   if(x)assert.equal(guest.shots[0].visual,'joseph-timber');
   if(y){
    const p=g.extra[0],wall=g.shots[0];assert.equal(guest.p[0].builds,1);
    assert(guest.plats.some(p=>p.visual==='joseph-barricade'&&p.durability===3&&p.level===0));
    g.p[1].x=1200;g.p[1].y=100;shoot(g,g.p[1],'fire',wall.x+180,wall.y,-360,0,8,15,10);shots(g);
    guest=roundtrip(g);assert(guest.plats.some(p=>p.visual==='joseph-barricade'&&p.durability===2));draw(guest);
    for(let i=0;i<2;i++){shoot(g,g.p[1],'fire',wall.x+180,wall.y,-360,0,8,15,10);shots(g)}
    guest=roundtrip(g);assert(!guest.plats.some(p=>p.visual==='joseph-barricade'));assert(guest.fx.some(e=>e.kind==='joseph-crumble'));draw(guest);
   }
  }
  let g=mk(),f=g.p[0];special(g,f,0,-1);let guest=roundtrip(g);assert(guest.plats.some(p=>p.visual==='joseph-scaffold'&&p.w===180));assert.equal(guest.p[0].builds,1);draw(guest);
  g=mk();f=g.p[0];f.builds=5;for(const y of [-1,0,1]){attack(g,f,'light',0,y);f.attack.age=4;draw(roundtrip(g))}
  for(const type of ['heavy','grab']){attack(g,f,type,0,0,56);f.attack.age=10;draw(roundtrip(g))}
  f.attack=null;f.hold=0;f.pose=0;f.vx=6;draw(roundtrip(g));
  g=mk();f=g.p[0];ultimate(g,f);g.cin.t=50;draw(roundtrip(g));g.cin=null;unleash(g,f);
  guest=roundtrip(g);assert(guest.fx.some(e=>e.kind==='joseph-enclosure-warning'));draw(guest);
  g.events[0].fn();g.events[1].fn();guest=roundtrip(g);assert.equal(guest.shots.filter(o=>o.visual==='joseph-wall-beam').length,2);assert(guest.shots.some(o=>o.visual==='joseph-roof'));draw(guest);
  g.events[2].fn();guest=roundtrip(g);assert(guest.fx.some(e=>e.kind==='joseph-collapse'));draw(guest);
  Net.room=null;Net.self=null;
  console.log('Joseph cast, construction durability, level, normal attacks and cinematic guest render snapshots passed.');
 }
 {
  const old={...buttons,grab:'KeyU',light:'KeyO'};
  delete old.item;delete old.dropItem;
  const keys=withItemBindings(old);
  assert.equal(keys.item,'KeyU');assert.equal(keys.light,'KeyO');
  assert.equal(new Set(Object.values(keys)).size,Object.keys(buttons).length);
  game=makeMatch(0,1,[1,2],[0,0],baseRules);game.intro=0;
  const [f,b]=game.p;
  game.loot=[looseItem(1,f.x,f.y-46),looseItem(1,b.x,b.y-46)];
  kstate.KeyU=true;queueItemTap('item');
  for(let i=0;i<8;i++)step(game,[sample(),{}]);
  assert.equal(f.uses,5);queueItemTap('item');step(game,[sample(),{}]);assert.equal(f.uses,4);
  kstate={};
  const controller={connected:true,buttons:[],axes:[0,0]};
  navigator.getGamepads=()=>[controller];screen='play';
  controller.buttons[6]={pressed:true};
  for(let i=0;i<3;i++){padRead();step(game,[sample(),{}])}
  assert.equal(f.uses,3);
  controller.buttons[11]={pressed:true};padRead();step(game,[sample(),{}]);
  assert.equal(f.heldItem,null);assert.equal(game.loot.pop().uses,3);
  delete navigator.getGamepads;padRead();screen='home';
  Net.itemSeq=Net.itemHistory=0;
  const players=[{id:'host',level:0},{id:'guest',level:0}];
  Net.room={lineup:players,players};Net.self='host';Net.remote={};
  // Three distinct presses in one poll, a duplicate packet and an unrelated button.
  for(let i=0;i<3;i++){queueItemTap('item');guestSample()}
  const receive=()=>processInputs([{id:'guest',seen:0,input:{mask:Net.mask,pulse:Net.pulse,press:Net.press,items:Net.itemSeq*256+Net.itemHistory}}]);
  receive();receive();queued.KeyJ=true;guestSample();receive();
  for(let i=0;i<4;i++)step(game,hostControls());
  assert.equal(b.heldItem,1);assert.equal(b.uses,3);
  queueItemTap('dropItem');guestSample();receive();b.cool=0;
  step(game,hostControls());assert.equal(b.heldItem,null);assert.equal(game.loot[0].uses,3);
  const remote={itemSeq:15};
  receiveItems(remote,31*256+2);
  assert.deepEqual(remote.items,['item','item','item','item','item','item','dropItem','item']);
  receiveItems(remote,31*256+2);receiveItems(remote,30*256);
  assert.equal(remote.items.length,8);
  game.stop=1;b.spawn=3;
  assert.equal(applyItemInput({},remote.items,b).itemTap,false);
  assert.equal(remote.items.length,0);
  Net.room=null;Net.remote={};game=null;
  console.log('Binding migration, held input, rapid guest item taps, retransmission and drop passed.');
 }
 draw=()=>{};
 const samples=[];
 const snap=(label,expected)=>{
  assert(ui.innerHTML.includes(expected)||(!layer.hidden&&layer.innerHTML.includes(expected)),label);
  samples.push({label,screen,dialog,ui:ui.innerHTML,layer:layer.hidden?'':layer.innerHTML,tools:tools.innerHTML});
 };
 snap('home','Multiplayer');action('mode:0');snap('fighter-select','Choose your champion');
 action('pick:1');snap('moses','Serpent Staff');action('rules');snap('rules','Battle rules');action('close');action('continue');snap('arena-select','Choose an arena');action('stage:3');snap('galilee','Sea of Galilee');action('start');snap('match-overlay','Pause game');pause();snap('pause','Paused');resume();
 game.finish={winner:0,won:true,draw:false};finish();snap('result','Victory');
 home();action('mode:4');action('continue');action('start');pause();snap('training-pause','Training dummy');resume();
 home();action('mode:3');action('continue');snap('boss-select','Leviathan');action('boss:3');snap('horsemen','Face four riders');action('start');snap('boss-match','Pause game');
 home();action('mode:5');snap('archives-fighters','The Archives');action('archive:1');snap('archives-arenas','Red Sea Crossing');action('archive:2');snap('archives-records','victories');
 action('settings');snap('settings','Keyboard');closePopup();action('how');snap('help','How to play');closePopup();
 onlineHome();snap('online-entry','Create room');
 Net.room={code:'ABC234',settings:{stage:0,lives:3,time:5,cpus:0,difficulty:4,hazards:1,items:0,rate:1},players:[{id:'a',name:'Host',fighter:0,skin:0,ready:true,connected:true,host:true},{id:'b',name:'Guest',fighter:1,skin:0,ready:true,connected:true}],lineup:[{id:'a',name:'Host',fighter:0,level:0,skin:0},{id:'b',name:'Guest',fighter:1,level:0,skin:0}],match:1};Net.self='a';Net.host=true;
 lobby();snap('online-lobby','ABC234');onlineBegin(Net.room);snap('online-match','Online match options');onlinePause();snap('online-pause','Match options');resume();onlineAction('leave');snap('online-leave','Leave match?');resume();game.finish={winner:0,won:true,draw:false};onlineResult();snap('online-result','Return to lobby');
 samples
 `,ctx)
}
module.exports=runMenus;
if(require.main===module){
 const root=path.join(__dirname,'..'),samples=runMenus(root);
 const css=fs.readFileSync(path.join(root,'game/style.css'),'utf8');
 for(const m of css.matchAll(/@import url\("([^"]+)"\);/g))assert(fs.existsSync(path.join(root,'game',m[1])),m[1]);
 console.log('Menu script loading and '+samples.length+' screen/dialog smoke checks passed.');
}
