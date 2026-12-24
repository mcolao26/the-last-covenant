'use strict';
const tracks=['battle','elah','babel','galilee','jericho','sinai','carmel','ark','eden','lions'];
const bgm=new Audio(),pool={},playing=new Set();
let awake=false,track='',kstate={},queued={},pad={},oldPad={},acc=0,prevTime=0;
function volume(){
 bgm.volume=prefs.sound?prefs.music*(dialog==='pause'?.002:.005):0;
 playing.forEach(a=>a.volume=prefs.sound?(a.voice?prefs.voice*.01:prefs.fx*.008):0)
}
function music(k){
 if(k!==track){track=k;bgm.src='sound/'+k+'.mp3';bgm.loop=k!=='victory'}
 volume();if(awake&&prefs.sound&&bgm.paused)bgm.play().catch(()=>{})
}
function wake(){if(!awake){awake=true;music(track)}}
function sound(k){
 onlineSound(k);
 if(!prefs.sound||!awake||playing.size>18)return;
 let list=pool[k]??=[],a=list.find(q=>q.paused||q.ended);
 if(!a){if(list.length>=4)return;a=new Audio('sound/'+k+'.mp3');a.voice=k.startsWith('voice');list.push(a);a.onended=()=>playing.delete(a)}
 if(a.voice)playing.forEach(b=>{if(b.voice&&b!==a){b.pause();playing.delete(b)}});
 playing.add(a);volume();a.currentTime=0;a.play().catch(()=>playing.delete(a))
}
function clearInput(){kstate={};queued={};acc=0;if(game)game.buffer={}}
function begin(){
 clearInput();fromPause=false;
 let a=[...ids],l=[...lv],r={...rules},b=-1,s=stage;
 if(mode>0&&mode<4){
  r={...baseRules,time:0,lives:mode===1?2:3,team:2};
  a=[ids[0]];l=[0];
  if(mode===3||mode===1&&round===6||mode===2&&round%5===0){
   b=mode===3?boss:mode===1?2:(round/5-1)%4;s=bossArena[b];a.push(bossKit[b]);l.push(mode===2?Math.min(10,3+round/5):6)
  }else {
   s=mode===1?[1,8,0,2,5][round-1]:(round*3+1)%10;
   let count=mode===1?1:Math.min(3,1+Math.floor((round-1)/4));
   for(let i=1;i<=count;i++){a.push((a[0]+round*5+i)%16);l.push(mode===1?round+2:Math.min(9,1+Math.ceil(round/5)))}
  }
 }else if(mode===4)r={...baseRules,lives:0,time:0,hazards:rules.hazards,rate:1};
 let g=game=makeMatch(mode,s,a,l,r,b,round);
 if(b>=0){g.p[1].lives=1;g.p[1].hp=mode===2?190:340}
 if(mode===2){
  for(const f of g.p.slice(1))f.lives=1;
  if(carry)Object.assign(g.p[0],carry)
 }
 music(tracks[s]);
 show('play',`<div class="topstrip">The Last Covenant</div><div class="helpstrip">${(padOn?[['Stick','Move'],['A','Jump'],['X','Light'],['Y','Heavy'],['B','Special'],['LB','Shield'],['RB','Grab'],['RT','Revelation']]:[['left','Move'],['jump','Jump'],['light','Light'],['heavy','Heavy'],['special','Special'],['guard','Shield'],['grab','Grab'],['ult','Revelation']]).map(([k,n])=>'<span class="keyhint">'+(padOn?'<kbd>'+k+'</kbd>':kb(k)+(k==='left'?kb('right'):''))+n+'</span>').join('')}</div><div class="pauseBtn">${iconBtn('pause','pause','Pause game')}</div>`);
 draw(g)
}
function pause(){
 if(Net.room&&screen==='play'){onlinePause();return}
 if(!game||game.finish)return;
 fromPause=true;clearInput();
 let f=game.p[0],r=f.r;
 popup('pause','Paused',`<div class="center"><div class="eyebrow">${modes[mode]} · ${arenas[game.stage].name}</div><h3>${r.full} · ${r.title}</h3></div>
 <div class="grid2">${r.moves.map((s,i)=>'<div class="pair">'+s+kb(['','Side + ','Up + ','Down + '][i]+keyName(prefs.bindings.special))+'</div>').join('')}</div>
 <p style="margin-top:.8em"><b>${r.ult}</b> · ${r.desc}</p>
 ${game.train?`<div class="grid2"><div class="pair">CPU ${sel('train',['Idle','Guard','Jump','Fight'],game.cpuMode,'Training dummy')}</div><div class="pair">Speed ${sel('speed',['½×','¾×','1×'],[.5,.75,1].indexOf(game.rules.speed),'Speed')}</div>${btn('box','Hitboxes · '+(game.boxes?'On':'Off'))}${btn('meter','Free meter · '+(game.freeMeter?'On':'Off'))}${btn('reset','Reset damage')}</div>`:''}
 <div class="actions">${btn('resume','Resume','primary')+btn('how','Controls')+btn('settings','Settings')+btn('again','Restart')+btn('edit','Fighters')+btn('home','Main menu')}</div>`);volume()
}
function resume(){fromPause=false;layer.hidden=true;dialog='';layer.innerHTML='';clearInput();volume()}
function finish(){
 let g=game,p=g.p[0],won=g.finish.won,next=won&&(mode===1&&round<6||mode===2&&round<40),xp=won?55:20,rec=[];
 if(won){prefs.wins++;prefs.streak++}else prefs.streak=0;
 prefs.plays++;prefs.xp[p.id]+=xp;
 if(mode===2)prefs.best=Math.max(prefs.best,round);
 let alone=g.rules.team===2&&g.p.length===4;
 const newAwards=[won&&alone,won&&p.id===6&&g.p.some(f=>f.id===7&&f.team!==p.team),won&&p.id===1&&g.stage===0,p.triple,won&&p.peak>=250,prefs.streak>=7,won&&alone&&g.p.slice(1).every(f=>f.lv===10),won&&!p.falls];
 newAwards.forEach((yes,i)=>{if(yes&&!prefs.badges.includes(i)){prefs.badges.push(i);rec.push(awards[i][0])}});
 save();
 let w=g.p.find(f=>f.team===g.finish.winner&&!f.out)||g.p.find(f=>f.team===g.finish.winner)||p;
 let title=g.finish.draw?'Draw':won?next?(mode===1?'Chapter ':'Wave ')+round+' cleared':'Victory':'Defeat';
 let cap=mode===1&&won&&!next?'Arcade complete · '+p.r.title:mode===2?'The Forty Trials · Wave '+round:arenas[g.stage].name;
 popup('result',title,`<div class="center winhead"><div class="eyebrow">${cap}</div>
 ${mode===1&&won&&!next?`<div class="epilogue" style="--x:${.4+(p.id%4)*99.2/3}%;--y:${.4+Math.floor(p.id/4)*99.2/3}%"></div><p>${endings[p.id]}</p>`:g.finish.draw?'':(w.boss>=0?'<div style="width:8em;margin:auto">'+bossFace(w.boss)+'</div>':model(w.id,1))+ '<h3>'+(w.boss>=0?bosses[w.boss]:w.r.full)+'</h3>'}</div>
 <table class="results"><thead><tr><th>Fighter</th><th>KOs</th><th>Falls</th><th>Damage dealt</th></tr></thead><tbody>${g.p.map(f=>`<tr style="color:${colors[f.i]}"><td>${f.boss>=0?bosses[f.boss]:f.r.name} ${f.i?'· C'+f.i:'· P1'}</td><td>${f.kos}</td><td>${f.falls}</td><td>${Math.round(f.total)}%</td></tr>`).join('')}</tbody></table>
 <div class="center">${prefs.xp[p.id]>=100&&prefs.xp[p.id]-xp<100?'<div class="ribbon">Gilded costume unlocked</div><br>':''}${p.r.name} gained ${xp} XP · Mastery ${1+Math.floor(prefs.xp[p.id]/100)}${rec.length?'<p class="eyebrow">'+rec.join(' · ')+'</p>':''}</div>
 <div class="actions">${btn(next?'next':mode===2?'newrun':'again',next?'Continue':mode===2?'New run':'Rematch','primary')+btn('edit','Fighters')+btn('home','Main menu')}</div>`);
 music('victory');if(won)sound('voice-victory')
}
function back(){
 if(Net.room||screen==='online'){if(onlineBack())return}
 if(dialog==='rules'){validate();setup();return}
 if(dialog==='result'){home();return}
 if(dialog){closePopup();return}
 if(screen==='play')pause();else if(screen==='stage'||screen==='boss')setup();else home()
}
function action(command,el){
 const [k,arg]=command.split(':'),i=Number(arg);
 if(k==='net'){onlineAction(arg,el);return}
 if(k==='mode'&&i===6){menuIdx=6;onlineHome();return}
 if(k!=='audio')sound(k==='start'||k==='continue'?'confirm':'click');
 switch(k){
 case 'home':home();break;
 case 'mode':menuIdx=i;mode=i;slot=0;round=1;carry=null;
 if(i===5){archive=0;entry=0;archives()}else{if(i===4)ids=ids.slice(0,2);music('select');sound('voice-choose');setup()}break;
 case 'pick':if(screen==='book'){entry=i;archives();return}
 if(!rules.dupes&&ids.includes(i)&&ids[slot]!==i){toast('Enable duplicate fighters in Rules');return}
 ids[slot]=i;setup();break;
 case 'slot':slot=i;setup();break;
 case 'add':if(ids.length<4){slot=ids.length;ids.push(pick(roster.filter(r=>!ids.includes(r.id))).id);setup()}break;
 case 'remove':ids.splice(i,1);lv.splice(i,1);lv.push(4);slot=0;if(rules.team===1)rules.team=0;setup();break;
 case 'random':if(screen==='setup'){ids[slot]=pick(roster.filter(r=>!ids.includes(r.id))).id;setup()}else{stage=pick(arenas.filter(a=>a.id!==stage)).id;stageScreen()}break;
 case 'rules':ruleDialog();break;
 case 'resetRules':rules={...baseRules};ruleDialog();break;
 case 'saveRules':validate();prefs.saved={...rules};save();ruleDialog();toast('Preset saved');break;
 case 'loadRules':rules={...prefs.saved};ruleDialog();toast('Preset loaded');break;
 case 'applyRules':validate();setup();break;
 case 'continue':if(mode===3)bossScreen();else if(mode===0||mode===4){if(!mode)validate();stageScreen()}else begin();break;
 case 'hazards':rules.hazards=1-rules.hazards;stageScreen();break;
 case 'stage':if(screen==='book'){entry=i;archives()}else{stage=i;stageScreen()}break;
 case 'boss':boss=i;bossScreen();break;
 case 'start':case 'again':begin();break;
 case 'newrun':round=1;carry=null;begin();break;
 case 'next':round++;carry={dmg:Math.max(0,game.p[0].dmg-30),lives:game.p[0].lives,meter:game.p[0].meter};begin();break;
 case 'edit':game=null;fromPause=false;slot=0;round=1;carry=null;music('select');setup();break;
 case 'pause':pause();break;
 case 'resume':resume();break;
 case 'reset':for(let f of game.p){f.dmg=0;f.comboT=0}resume();break;
 case 'box':game.boxes=!game.boxes;pause();break;
 case 'meter':game.freeMeter=!game.freeMeter;game.p[0].meter=game.freeMeter?100:0;pause();break;
 case 'archive':archive=i;entry=0;archives();break;
 case 'favorite':prefs.favorite=entry;ids[0]=entry;save();archives();break;
 case 'skin':{let n=screen==='book'?entry:ids[slot];prefs.skins[n]=(prefs.skins[n]+1)%(prefs.xp[n]>=100?4:3);save();screen==='book'?archives():setup();break}
 case 'settings':settings();break;
 case 'resetKeys':prefs.bindings={...buttons};settings();save();break;
 case 'bind':settings();binding=arg;let key=layer.querySelector('[data-a="bind:'+arg+'"]');key.textContent='Press key';key.classList.add('listen');key.focus();break;
 case 'audio':prefs.sound=!prefs.sound;save();toolbar();music(track);if(dialog==='config')settings();break;
 case 'full':(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('Fullscreen is unavailable here'));break;
 case 'how':how();break;
 case 'close':if(dialog==='rules'){validate();setup()}else back();break;
 case 'back':back();break
 }
}
document.addEventListener('fullscreenchange',toolbar);
document.addEventListener('pointerdown',wake,{once:true});
document.addEventListener('click',e=>{
 if(e.target.tagName==='SELECT')return;
 const item=e.target.closest('[data-a]');
 if(item&&(!dialog||layer.contains(item)))action(item.dataset.a,item);
 else if(e.target===layer&&dialog!=='result')action('close')
});
document.addEventListener('pointerover',e=>{
 const item=e.target.closest('.menuitem');if(item&&screen==='home'&&!dialog&&Number(item.dataset.a.split(':')[1])!==menuIdx){sound('click');chooseMenu(+item.dataset.a.split(':')[1])}
});
document.addEventListener('input',e=>{
 if(!e.target.dataset.s)return;
 const [k,id]=e.target.dataset.s.split(':'),n=+e.target.value;
 if(k==='lv')lv[id]=n+1;
 if(k==='rule'){let a= rulefields.find(f=>f[0]===id)[2];rules[id]=typeof a==='number'?clamp(Math.round(n),0,a):a&&typeof a[0]==='number'?a[n]:n}
 if(k==='vol'){prefs[id]=n;if(!prefs.sound){prefs.sound=true;music(track);toolbar();let muteButton=layer.querySelector('[data-a="audio"]');if(muteButton)muteButton.textContent='Mute audio'}volume()}
 if(k==='option'){prefs[id]=n; document.body.classList.toggle('reduced',!prefs.motion)}
 if(k==='train')game.cpuMode=n;
 if(k==='speed')game.rules.speed=[.5,.75,1][n];
 save()
});
function nav(code,padInput=false){
 if(code==='Escape'){back();return}
 let active=document.activeElement,root=dialog?layer:ui;
 if(!padInput&&active.tagName==='SELECT'&&code!=='Escape')return; 
 if(screen==='home'&&!dialog){
 if(code==='Enter'||code==='Space')action('mode:'+menuIdx);
 if(code.startsWith('Arrow')){chooseMenu(menuIdx+(['ArrowUp','ArrowLeft'].includes(code)?-1:1));sound('click')}
 return
 }
 let list=Array.from(root.querySelectorAll('button:not(:disabled),select,input')).filter(el=>el.offsetWidth);
 let sel=list.indexOf(active);
 if(code==='Enter'||code==='Space'){
 let target=sel<0?root.querySelector('.primary')||root.querySelector('.sel')||list[0]:active;
 if(target?.tagName==='SELECT'){target.selectedIndex=(target.selectedIndex+1)%target.length;target.dispatchEvent(new Event('input',{bubbles:true}))}
 else target?.click();
 return
 }
 if(!code.startsWith('Arrow'))return;
 if(padInput&&active.tagName==='SELECT'&&['ArrowLeft','ArrowRight'].includes(code)){
 active.selectedIndex=clamp(active.selectedIndex+(code==='ArrowLeft'?-1:1),0,active.length-1);active.dispatchEvent(new Event('input',{bubbles:true}));return
 }
 let dir=['ArrowLeft','ArrowUp'].includes(code)?-1:1;
 const cols=active.classList.contains('fighter')?4:active.classList.contains('stage')?5:1;
 let stride=['ArrowDown','ArrowUp'].includes(code)?cols:1;
 (sel<0?root.querySelector('.sel')||root.querySelector('.primary')||list[0]:list[(sel+stride*dir+list.length)%list.length])?.focus();
}
document.addEventListener('keydown',e=>{
 wake();if(e.ctrlKey||e.metaKey||e.altKey)return;
 let code=e.code;
 if(binding){
 e.preventDefault();if(code!=='Escape'&&!e.repeat){
 let found=Object.keys(prefs.bindings).find(k=>prefs.bindings[k]===code);
 if(found)prefs.bindings[found]=prefs.bindings[binding];prefs.bindings[binding]=code;save()
 }settings();return
 }
 if(screen==='play'&&!dialog){
 e.preventDefault();if(code==='Escape'&&!e.repeat)pause();
 else if(!e.repeat){kstate[code]=true;queued[code]=true}
 }else if(code==='Escape'||['Enter','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(code)){
 if(code!=='Escape'&&['SELECT','INPUT'].includes(e.target.tagName))return;
 if((code==='Enter'||code==='Space')&&e.target.tagName==='BUTTON'&&(!dialog||layer.contains(e.target)))return;
 e.preventDefault();if(!e.repeat||code.startsWith('Arrow'))nav(code)
 }
});
document.addEventListener('keyup',e=>kstate[e.code]=false);
function padRead(){
 let p;try{p=Array.from(navigator.getGamepads?.()||[]).find(x=>x&&x.connected)}catch{}
 if(!p){pad={};padOn=false;return}
 padOn=true;
 let b=i=>!!p.buttons[i]?.pressed;
 pad={left:p.axes[0]<-.46||b(14),right:p.axes[0]>.46||b(15),up:p.axes[1]<-.55||b(12),down:p.axes[1]>.55||b(13),jump:b(0),light:b(2),heavy:b(3),special:b(1),guard:b(4),grab:b(5),ult:b(7),start:b(9)};
 let hit=k=>pad[k]&&!oldPad[k];
 if(hit('start'))nav('Escape',true);
 else if(dialog||screen!=='play'){
 for(let [a,k] of Object.entries({up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight',jump:'Enter',special:'Escape'}))if(hit(a)){wake();nav(k,true)}
 }
 oldPad=pad;
}
function sample(){
 // Buffer quick taps during hitstop and the last frames of recovery.
 let c={};for(const [k,v] of Object.entries(prefs.bindings))c[k]=!!(kstate[v]||queued[v]||pad[k]);
 c.x=+c.right- +c.left;c.y=+c.down- +c.up;
 const f=game.p[0],pending=game.buffer??={};
 for(const k of ['jump','light','heavy','grab','special','ult']){
  if(queued[prefs.bindings[k]]&&game.intro<10)pending[k]={t:8,x:c.x,y:c.y};
  if(pending[k]&&!game.stop&&!game.cin){
    const q=pending[k];
    if(!game.intro&&!f.stun&&(f.cool===0||k==='jump'&&f.cool<23)&&!f.hold&&!f.dodge&&!f.ultTime){
      c[k]=true;if(k!=='jump'){c.x=q.x;c.y=q.y}delete pending[k]
    }else if(--q.t<=0)delete pending[k]
  }
 }
 queued={};return c
}
function frame(now){
 let dt=Math.min(85,now-prevTime);prevTime=now;padRead();
 if(onlineFrame(now,dt)){requestAnimationFrame(frame);return}
 if(screen==='play'&&!dialog&&game){ 
 acc+=dt*game.rules.speed;
 while(acc>=1000/60){acc-=1000/60;step(game,sample());if(game.finish&&!game.over){finish();break}}
 draw(game)
 }
 requestAnimationFrame(frame)
}
window.addEventListener('blur',()=>{clearInput();if(!Net.room&&!dialog&&screen==='play')pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){bgm.pause();clearInput();if(!Net.room&&screen==='play'&&!dialog)pause()}else music(track)});
$('#embers').innerHTML=Array.from({length:78},()=>`<i style="left:${rand(2,98)}%;bottom:${rand(-10,74)}%;width:${rand(1.3,3.5)}px;aspect-ratio:1;animation-delay:-${rand(0,14)}s;animation-duration:${rand(6,16)}s"></i>`).join('');
home();if(new URLSearchParams(location.search).has('room'))onlineHome();requestAnimationFrame(frame);

