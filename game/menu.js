'use strict';
const $=q=>document.querySelector(q),ui=$('#ui'),layer=$('#layer'),tools=$('#tools');
const icons={
 Battle:'M3 3l4 1 12 12-3 3L4 7z M14 19l5-5m-1 4 3 3M4 21l5-5M3 15l6 6m4-13 4-4 4-1-1 4-4 4',
 Arcade:'M3 21h18M5 21V6h2V3h3v3h4V3h3v3h2v15M5 10h14m-9 11v-5a2 2 0 014 0v5',
 Survival:'M12 2c3 2 6 3 9 3v6c0 5-4 9-9 11-5-2-9-6-9-11V5c3 0 6-1 9-3zM12 5v14M7 10h10',
 'Boss Battles':'M5 10C1 9 2 4 2 3c2 2 4 2 6 3m11 4c4-1 3-6 3-7-2 2-4 2-6 3M9 19v2h6v-2l4-3V9l-3-4H8L5 9v7zM8 11l2 2H8zm8 0-2 2h2zm-4 4-1 2h2z',
 Training:'M21 12a9 9 0 11-9-9M17 12a5 5 0 11-5-5M12 12l7-7m-3 3V5l4-4v3h3l-4 4z',
 Archives:'M12 6C8 3 4 4 2 4v15c3 0 6-1 10 2 4-3 7-2 10-2V4c-3 0-6-1-10 2v15M5 8l4 1M5 12l4 1m6-4 4-1m-4 5 4-1',
 Settings:'M10 2h4l.7 2.5 2.2 1.2 2.6-.6 2 3.6-1.9 1.9v2.8l1.9 1.9-2 3.6-2.6-.6-2.2 1.2L14 22h-4l-.7-2.5-2.2-1.2-2.6.6-2-3.6 1.9-1.9v-2.8L2.5 8.7l2-3.6 2.6.6 2.2-1.2zM16 12a4 4 0 11-8 0 4 4 0 018 0',
 sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
 mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6',
 full:'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6',
 exit:'M9 3v6H3m18 0h-6V3m0 18v-6h6M3 15h6v6',
 pad:'M8 6h8c4 0 5 4 6 11 0 3-3 3-5 1l-2-2H9l-2 2c-2 2-5 2-5-1C3 10 4 6 8 6zM6 11h4M8 9v4m7-1h.2M18 10h.2',
 close:'M5 5l14 14M19 5 5 19',plus:'M12 4v16M4 12h16',pause:'M8 5v14M16 5v14',
 back:'M9 5l-6 7 6 7M3 12h12a5 5 0 010 10h-2',
 star:'M12 1l2.7 8L23 12l-8.3 2.5L12 23l-2.5-8.5L1 12l8.5-3z',
 random:'M3 6h4l10 12h4m-4-4 4 4-4 4M3 18h4l3-4m4-5 3-3h4m-4-4 4 4-4 4',
 heart:'M12 21L3 12C-2 5 7 0 12 7c5-7 14-2 9 5z'
}
const ico=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${k==='pause'?3:1.65}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
const btn=(a,t,c='tiny',attrs='')=>`<button class="${c}" data-a="${a}" ${attrs}>${t}</button>`;
const iconBtn=(a,k,t)=>btn(a,ico(k),'circle',`aria-label="${t}" title="${t}"`);
const face=(id,c='')=>`<span class="face ${c}" style="--x:${.4+(id%4)*99.2/3}%;--y:${.4+Math.floor(id/4)*99.2/3}%"></span>`;
const bossFace=k=>`<span class="bossart row${Math.floor(k/2)}" style="--x:${k%2*100}%;--y:${k>1?99:0}%"></span>`;
const keyName=k=>k.startsWith('Arrow')?k.slice(5):k.replace('Key','').replace('Digit','').replace('Left',' L').replace('Right',' R').replace('Control','Ctrl');
const kb=k=>`<kbd>${prefs.bindings[k]?keyName(prefs.bindings[k]):k}</kbd>`;
const opts=(list,n)=>list.map((s,i)=>`<option value="${i}" ${i===n?'selected':''}>${s}</option>`).join('');
const sel=(key,list,n,title)=>`<select data-s="${key}" aria-label="${title}">${opts(list,n)}</select>`;
const header=(title,sub,back='back')=>`<header>${iconBtn(back,'back','Back')}<div><div class="eyebrow">${sub}</div><h2>${title}</h2></div></header>`;
let prefs=structuredClone(defaults);try{Object.assign(prefs,JSON.parse(localStorage.getItem('covenant1')||'{}'))}catch{}
function save(){try{localStorage.setItem('covenant1',JSON.stringify(prefs))}catch{}}
let screen='home',dialog='',mode=0,menuIdx=0,slot=0,ids=[prefs.favorite,1],lv=[0,4,4,4],stage=0,rules={...baseRules},boss=0,round=1,carry=null,archive=0,entry=0,game=null,binding='',fromPause=false,timeout,padOn=false;
function toast(s){$('#toast').textContent=s;$('#toast').style.opacity=1;clearTimeout(timeout);timeout=setTimeout(()=>$('#toast').style.opacity=0,2100)}
function toolbar(){
 tools.innerHTML=screen==='play'?'':iconBtn('audio',prefs.sound?'sound':'mute',prefs.sound?'Mute audio':'Enable audio')+iconBtn('settings','Settings','Settings')+iconBtn('full',document.fullscreenElement?'exit':'full','Toggle fullscreen')
}
function show(name,html){
 screen=name;layer.hidden=true;dialog='';binding='';document.body.className=(name==='play'?'play':name==='home'?'':'sub')+(!prefs.motion?' reduced':'');
 ui.innerHTML=html;toolbar();ui.scrollTop=0;
}
function popup(name,title,html){
 dialog=name;layer.hidden=false;binding='';
 layer.innerHTML=`<section role="dialog" aria-modal="true" aria-label="${title}" class="window"><div class="close">${iconBtn('close','close','Close')}</div><h2>${title}</h2>${html}</section>`;
 layer.querySelector('.window').scrollTop=0
}
function closePopup(){
 if(dialog==='pause'){resume();return}
 if(dialog==='how'&&fromPause||dialog==='config'&&fromPause){pause();return}
 binding='';dialog='';layer.hidden=true;layer.innerHTML=''
}
function chooseMenu(i){
 menuIdx=(i+7)%7;document.querySelectorAll('.menuitem').forEach((x,k)=>x.classList.toggle('on',k===menuIdx));
}
function home(){
 game=null;fromPause=false;music('menu');
 show('home',`<section id="titlemenu"><img id="crest" alt="" src="emblem.svg"><h1><span class="small">THE LAST</span><strong>COVENANT</strong></h1><div class="rule"><i></i></div>
 <nav class="navlist">${[...modes.slice(0,6),'Multiplayer'].map((n,i)=>btn('mode:'+i,'<b></b>'+ico(i===6?'pad':n)+n,'menuitem'+(i===menuIdx?' on':''))).join('')}</nav></section>
 <div class="footer"><div class="hints"><div class="hint">${padOn?'<kbd>D-pad</kbd>':'<kbd>↑</kbd><kbd>↓</kbd>'} Navigate</div><div class="hint"><kbd>${padOn?'A':'Enter'}</kbd> Select</div></div>
 ${btn('how',ico('pad')+' How to Play','hint how')}</div>`)
}
function grid(n,canSet=true){
 return '<div class="grid">'+roster.map((r,i)=>btn('pick:'+i,face(i)+'<em>'+r.name+'</em>'+(canSet?ids.map((v,j)=>v===i?`<span class="marker" style="--c:${colors[j]};left:${ids.slice(0,j).filter(id=>id===i).length*26}%">${j?'C'+j:'P1'}</span>`:'').join(''):''),'fighter'+(i===n?' sel':''),'aria-label="'+r.full+' '+r.title+'"')).join('')+'</div>'
}
const skins=['Original','Azure','Sunset','Gilded'];
function model(n,pose=0){
 const k=costume(n),a=art[k];
 const src=a.tagName==='CANVAS'?(a.dataSrc??=a.toDataURL('image/webp',.92)):'art/f'+n+'.webp';
 return `<span class="model" aria-hidden="true" style="--tint:none;--hue:${roster[n].col}"><span style="background-image:url(${src});background-position:${pose*100/3}% center"></span></span>`
}
function bio(n,book=false){
 let r=roster[n],xp=prefs.xp[n];
 return `<div class="panel"><div class="biohead">${face(n,'portrait')}<div><span class="eyebrow">${r.title}</span><h2>${r.full}</h2><span class="note">${r.role}</span>
 <div class="mini">${book?r.ref:'Mastery '+Math.floor(xp/100+1)+' · '+xp+' XP'}</div>
 </div>${model(n)}</div>${book?'<p class="note">'+r.bio+'</p><div class="mini">'+xp+' XP · '+(xp>=100?'Gilded costume earned':'Gilded costume at 100 XP')+'</div>':''}
 <div class="stats">${['Power','Speed','Weight','Range','Recovery','Difficulty'].map((s,i)=>`<div><span>${s}<b>${r.stats[i]}</b></span><i style="--w:${10*r.stats[i]}%"></i></div>`).join('')}</div>
 <p class="passive"><b>${r.passive}</b> · ${r.perk}</p>
 <div class="grid2">${r.moves.map((m,i)=>`<span class="move"><kbd>${['','Side + ','Up + ','Down + '][i]}${keyName(prefs.bindings.special)}</kbd>${m}</span>`).join('')}</div>
 <div class="ult"><h3>${ico('star')} ${r.ult}</h3>${r.desc}</div>
 ${book?`<div class="actions">${btn('favorite',ico('heart')+(prefs.favorite===n?'Favorite':'Set favorite'))}${btn('skin','Costume · '+skins[prefs.skins[n]])}</div>`:''}</div>`
}
function setup(){
 let n=ids[slot],cpu=mode===0||mode===4;
 const slots=ids.slice(0,cpu?4:1);
 const lineup=slots.map((v,i)=>`<div class="slot ${i===slot?'sel':''}" style="--c:${colors[i]}" data-a="slot:${i}">${face(v)}${btn('slot:'+i,`<span class="mini">${i?'CPU '+i:'Player 1'}${rules.team===1&&mode===0?' · '+(i%2?'B':'A'):''}</span><strong>${roster[v].name}</strong>`,'')}${i?sel('lv:'+i,Array.from({length:10},(_,j)=>'Lv. '+(j+1)),lv[i]-1,'CPU '+i+' difficulty')+((ids.length>2)?btn('remove:'+i,ico('close'),'remove','aria-label="Remove CPU '+i+'"'):''):''}</div>`).join('');
 const add=mode===0&&ids.length<4?btn('add',ico('plus')+' Add CPU','slot add'):'';
 const copy=['','Win five duels and a final boss battle.','Survive 40 waves with three lives. Recover 30% between waves.','Choose a challenger, then pick your boss.','Practice with a customizable CPU. Pause to set its behavior.'][mode];
 show('setup',`<div class="content">${header('Choose your champion',modes[mode]+'  /  '+(slot?'CPU '+slot:'Player 1'))}
 <div class="picklayout">${grid(n)}${bio(n)}</div>
 <div class="lineup">${lineup}${add}${copy?'<p class="note" style="flex:1.6;align-self:center">'+copy+'</p>':''}</div>
 <div class="spread wrap below"><div class="inline wrap">${btn('random',ico('random')+' Random')}${btn('skin','Costume · '+skins[prefs.skins[n]])}${btn('how',ico('pad')+' Controls')}</div><div class="inline wrap">${mode===0?btn('rules',ico('Settings')+' Rules','ghost'):''}${btn('continue',mode===1?'Start arcade':mode===2?'Start survival':mode===3?'Choose boss':'Choose arena','primary')}</div></div></div>`)
}
function stageCard(n,book=false){
 const a=arenas[n];return `<div class="stageart" style="background-image:linear-gradient(transparent 20%,#030810ed),url(art/${a.background}.webp)"><span class="eyebrow">${a.ref}</span><h2>${a.name}</h2><p>${book?a.bio:a.hazard}</p></div>
 <div class="stages">${arenas.map((v,i)=>btn('stage:'+i,'<em>'+v.name+'</em>','stage'+(n===i?' sel':''),`style="background-image:url(art/${v.background}.webp)"`)).join('')}</div>`
}
function stageScreen(){
 show('stage',`<div class="content">${header('Choose an arena',modes[mode]+'  /  '+ids.length+' fighters')}${stageCard(stage)}<div class="spread wrap below"><div class="inline wrap">${btn('random',ico('random')+' Random')+btn('hazards','Stage hazards · '+(rules.hazards?'On':'Off'))}</div><span class="note">${mode===4?'Unlimited lives':(rules.type===1?'Timed':(rules.lives||'Unlimited')+(rules.lives===1?' life':' lives'))+'   ·   '+(rules.time?rules.time+' min':'No timer')}</span>${btn('start',ico('Battle')+(mode===4?'Start training':'Start battle'),'primary')}</div></div>`)
}
function bossScreen(){
 show('boss',`<div class="content">${header('Choose your opponent','Boss battles')}<div class="bossgrid">${bosses.map((b,i)=>btn('boss:'+i,bossFace(i)+'<h3>'+b+'</h3><p class="note">'+['Watch for a surge from below.','Jump over his armored charges.','Weave through volleys of fire.','Face four riders in succession.'][i]+'</p>','bossbutton'+(i===boss?' sel':''))).join('')}</div><div class="spread below"><p class="note">Your champion · ${roster[ids[0]].name}</p>${btn('start','Start battle','primary')}</div></div>`)
}
function archives(){
 show('book',`<div class="content">${header('The Archives','The Last Covenant')}<div>${['Champions','Arenas','Records'].map((v,i)=>btn('archive:'+i,v,'tab'+(i===archive?' sel':''))).join('')}</div>
 ${archive===0?'<div class="archive"> '+grid(entry,false)+bio(entry,true)+'</div>':archive===1?stageCard(entry,true):`<h3>${prefs.wins} victories   ·   ${prefs.plays} matches   ·   Best survival wave ${prefs.best}</h3>
 <div class="grid2">${awards.map(([a,b],i)=>`<div class="record ${prefs.badges.includes(i)?'':'lock'}"><span class="mini">${prefs.badges.includes(i)?'Earned':'Locked'}</span><h3>${a}</h3><p class="note">${b}</p></div>`).join('')}</div>`}
 <p class="note">The battles and abilities are fictional. Arena notes identify the passages that inspired them.</p></div>`)
}
const rulefields=[
 ['type','Victory',['Last standing','Timed score','Health (180 HP)']],['team','Teams',['Free-for-all','2 vs 2','You vs all']],
 ['lives','Lives · 0 unlimited',99],['time','Minutes · 0 unlimited',15],
 ['start','Starting damage',300],['damage','Damage',[.5,.75,1,1.25,1.5,2,3]],['launch','Knockback',[.5,.75,1,1.25,1.5,2,3]],['gravity','Gravity',[.75,1,1.23]],['speed','Game speed',[.5,.75,1,1.25,1.5]],['rate','Ultimate charge',[0,.5,1,1.5,2,10000]],
 ['hazards','Stage hazards'],['items','Items'],['friendly','Friendly fire'],['dupes','Duplicate picks'],['sudden','Sudden death']
];
function ruleDialog(){
 popup('rules','Battle rules',`<div class="rulebox">${rulefields.map(([key,label,a])=>{
 let n=rules[key],numeric=Array.isArray(a)&&typeof a[0]==='number';
 let input=typeof a==='number'?`<input aria-label="${label}" type="number" data-s="rule:${key}" min="0" max="${a}" value="${n}">`:sel('rule:'+key,numeric?a.map(v=>v===10000?'Instant':v===0?'Off':v+'×'):a||['Off','On'],numeric?a.indexOf(n):n,label);
 return '<label class="pair">'+label+input+'</label>'
 }).join('')}</div><div class="actions">${btn('resetRules','Defaults')+btn('saveRules','Save preset')+btn('loadRules','Load preset','tiny',prefs.saved?'':'disabled')+btn('applyRules','Done','primary')}</div>`)
}
function validate(){
 if(rules.type===1&&!rules.time)rules.time=5; 
 if(rules.type===2&&rules.start>=180)rules.start=0;
 if(!rules.lives&&!rules.time)rules.time=5;
 if(!rules.dupes)ids.forEach((v,i)=>{if(ids.indexOf(v)!==i)ids[i]=roster.find(r=>!ids.includes(r.id)).id});
 if(rules.team===1)while(ids.length<4)ids.push(roster.find(r=>!ids.includes(r.id)).id)
}
function controls(){
 return Object.keys(buttons).map((k,i)=>`<div class="pair"><span>${labels[i]}</span>${btn('bind:'+k,keyName(prefs.bindings[k]),'key','aria-label="Change '+labels[i]+'"')}</div>`).join('')
}
function settings(){
 popup('config','Settings',`<div class="grid2">${['music','fx','voice'].map((k,i)=>`<label class="pair">${['Music','Effects','Announcer'][i]}<input data-s="vol:${k}" type="range" min="0" max="100" value="${prefs[k]}"></label>`).join('')}${['motion','shake','contrast'].map((k,i)=>`<label class="pair">${['Motion','Screen shake','Colorblind cues'][i]}${sel('option:'+k,['Off','On'],prefs[k],k)}</label>`).join('')}</div>
 <h3>Keyboard</h3><p>Choose a key, then press a new one. Escape cancels.</p><div class="grid2">${controls()}</div><div class="actions">${btn('resetKeys','Reset keys')+btn('audio',prefs.sound?'Mute audio':'Enable audio')+btn('close','Done','primary')}</div>`)
}
function how(){
 popup('how','How to play',`<p>Build damage to launch your enemies farther. Knock them beyond the arena to take a life. The last champion standing wins.</p>
 <div class="grid2">${labels.map ((s,i)=>'<div class="pair"><span>'+s+'</span>'+kb(Object.keys(buttons)[i])+'</div>').join('')}</div>
 <h3>Recover and counter</h3><p>Jump again in midair. Hold ${kb('up')} and press ${kb('special')} to recover. Hold down to fall through a ledge. Steer while attacking to aim. Shield just before impact to parry, or press shield while moving to dodge.</p>
 <h3>Revelation</h3><p>Time and damage dealt fill the gold meter. At 100%, press ${kb('ult')} to use your ultimate.</p>
 <h3>Gamepad</h3><p>Use a standard controller. Left stick or D-pad moves, A jumps, X attacks, Y charges a heavy strike, B uses a special, LB guards, RB grabs, RT activates Revelation. Start or Escape pauses.</p>
 <div class="actions">${btn('close','Got it','primary')}</div>`)
}


