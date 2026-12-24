'use strict';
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

function bindMenuNavigation(){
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
}
