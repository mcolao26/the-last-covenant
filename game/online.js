'use strict';
// The host runs the original 60 Hz engine; every browser sends its own controls.
// Same-origin D1 relay handles snapshots and inputs, including across networks.
const Net={room:null,self:null,token:null,host:false,seq:0,last:-1,mid:null,timer:0,busy:false,epoch:0,remote:{},press:0,pulse:0,mask:0,oldMask:0,sounds:[],soundSeq:0,lastSound:0,visual:null,received:0,signature:'',result:false,error:'',lag:0,failedAt:0};
const nk=Object.keys(buttons);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const myPlayer=()=>Net.room?.players.find(p=>p.id===Net.self);
function netCode(){return String(new URLSearchParams(location.search).get('room')||'').toUpperCase().replace(/[^A-Z2-9]/g,'').slice(0,6)}
function netStatus(s,warn=false){let el=$('#netstatus');if(el){el.textContent=s;el.classList.toggle('warn',warn)}}
function netError(s){Net.error=s;let el=$('#neterror');if(el)el.textContent=s;else toast(s)}
async function requestRoom(action,extra={}){
 const response=await fetch('/api/room',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',credentials:'same-origin',body:JSON.stringify({action,code:Net.room?.code,token:Net.token,...extra}),signal:AbortSignal.timeout(8000)});
 let data;try{data=await response.json()}catch{throw Object.assign(new Error('Sign in to ChatGPT and open the shared game to play online.'),{status:response.status})}
 if(!response.ok)throw Object.assign(new Error(data.error||'Room request failed.'),{status:response.status});
 return data
}
function onlineHome(message=''){
 music('select');game=null;Net.error=message;
 let savedName='Champion';try{savedName=localStorage.getItem('covenant-online-name')||savedName}catch{}
 show('online',`<div class="content netwrap">${header('Multiplayer','The Last Covenant · Online')}
 <div class="netcard"><h3>Enter the covenant</h3><label class="netfield">Your display name<input id="netname" maxlength="18" autocomplete="nickname" value="${esc(savedName)}" placeholder="Champion"></label><p class="note">Play live with up to four people on different devices. Each player needs permission to open this shared Site.</p></div>
 <div class="netentry"><section class="netcard"><h3>Host a room</h3><p>Choose the arena and rules. Share your room code with friends.</p>${btn('net:create','Create room','primary','id="netcreate"')}</section>
 <section class="netcard"><h3>Join a room</h3><label class="netfield">Room code<input id="netcode" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(netCode())}" placeholder="AB12CD" style="text-transform:uppercase;letter-spacing:.12em"></label>${btn('net:join','Join room','primary','id="netjoin"')}</section></div><div class="neterror" id="neterror" role="status">${esc(message)}</div><p class="note">Host: keep the game tab open and visible during the match. Keyboard and gamepad controls use your existing settings.</p></div>`)
}
function netSelect(k,values,selected,disabled){return `<select data-net="${k}" aria-label="${k}" ${disabled?'disabled':''}>${values.map(([v,l])=>`<option value="${v}" ${v===selected?'selected':''}>${l}</option>`).join('')}</select>`}
function lobby(){
 const r=Net.room,me=myPlayer();if(!r||!me)return;
 const s=r.settings,disabled=!Net.host;
 const opts=(n,label)=>Array.from({length:n},(_,i)=>[i+1,label(i+1)]);
 const seat=(p,i)=>`<div class="netseat" style="--c:${colors[i]}">${p?face(p.fighter):'<span class="mini">＋</span>'}<div style="min-width:0"><strong>${p?esc(p.name)+(p.id===Net.self?' (you)':''):'Open seat'}</strong><div class="mini">${p?(p.host?'Host · ':'')+(!p.connected?'Disconnected':p.ready?'Ready':'Choosing'):'Waiting for player'}</div>${p?'<div class="mini">'+esc(roster[p.fighter].name)+'</div>':''}</div></div>`;
 let allReady=r.players.length>=2&&r.players.every(p=>p.ready&&p.connected);
 show('lobby',`<div class="content netwrap">${header('Online lobby','Multiplayer · '+(Net.host?'Hosting':'Joined'),'net:leave')}
 <div class="nethead"><div><div class="eyebrow">Room code</div><span class="netcode">${r.code}</span></div><div class="inline wrap">${btn('net:copy','Copy code')}${btn('net:invite','Copy invite link')}<span id="netstatus" class="netstatus" role="status">Connected</span></div></div>
 <div class="netplayers">${Array.from({length:4},(_,i)=>seat(r.players[i],i)).join('')}</div>
 <div class="netlayout"><div class="netcard"><h3>Choose your champion</h3><div class="grid">${roster.map((f,i)=>btn('net:pick'+i,face(i)+'<em>'+f.name+'</em>','fighter'+(me.fighter===i?' sel':''), 'aria-label="'+esc(f.full)+'"')).join('')}</div><div class="spread wrap" style="margin-top:.6rem"><span class="note">${roster[me.fighter].title}</span>${btn('net:skin','Costume · '+skins[me.skin])}</div></div>
 <div class="netcard"><h3>Match rules</h3><div class="stageart" style="min-height:110px;height:120px;background-image:linear-gradient(transparent,#050b15dd),url(art/${arenas[s.stage].background}.webp)"><span class="eyebrow">${arenas[s.stage].ref}</span><h3>${arenas[s.stage].name}</h3></div>
 <div class="netsettings"><label>Arena${netSelect('stage',arenas.map(a=>[a.id,a.name]),s.stage,disabled)}</label><label>Lives${netSelect('lives',opts(5,x=>x),s.lives,disabled)}</label><label>Minutes${netSelect('time',opts(10,x=>x+' min'),s.time,disabled)}</label><label>CPU opponents${netSelect('cpus',[[0,'None'],[1,'1'],[2,'2'],[3,'3']],s.cpus,disabled)}</label><label>CPU difficulty${netSelect('difficulty',opts(10,x=>'Lv. '+x),s.difficulty,disabled)}</label><label>Hazards${netSelect('hazards',[[0,'Off'],[1,'On']],s.hazards,disabled)}</label><label>Items${netSelect('items',[[0,'Off'],[1,'On']],s.items,disabled)}</label><label>Revelation${netSelect('rate',[[0,'Off'],[.5,'½×'],[1,'1×'],[1.5,'1.5×'],[2,'2×']],s.rate,disabled)}</label></div>
 <p class="note">${Net.host?'Changes reset readiness. Empty seats can be filled by CPUs (up to four fighters total).':'Only the host can change match rules.'}</p></div></div>
 <div class="netactions">${btn('how','Controls')}${btn('net:leave',Net.host?'Close room':'Leave room','ghost')}${btn('net:ready',me.ready?'Cancel ready':'Ready',me.ready?'tiny':'primary')}${Net.host?btn('net:start','Start battle','primary',allReady?'':'disabled'):''}</div>
 <p class="note">${allReady?(Net.host?'All players are ready. Start the battle!':'All players ready. Waiting for host…'):'At least two connected players must ready up.'} Share the Site itself before sending the code.</p><div id="neterror" class="neterror" role="status">${esc(Net.error)}</div></div>`)
}
function syncLobby(){
 const r=Net.room;if(!r||dialog)return;
 const sig=JSON.stringify([r.phase,r.settings,r.players,r.lineup]);
 if(screen!=='lobby'||sig!==Net.signature){Net.signature=sig;lobby()}
 netStatus(Net.failedAt?'Reconnecting…':'Connected',!!Net.failedAt)
}
function matchRules(r){return {...baseRules,time:r.settings.time,lives:r.settings.lives,hazards:r.settings.hazards,items:r.settings.items,rate:r.settings.rate,team:0}}
function onlineBegin(r){
 Net.mid=r.match;Net.result=false;Net.signature='';Net.last=-1;Net.lastSound=0;Net.soundSeq=0;Net.sounds=[];Net.remote={};Net.visual=null;Net.received=0;Net.press=0;Net.pulse=0;Net.oldMask=0;Net.mask=0;
 clearInput();mode=0;fromPause=false;
 let g=game=makeMatch(0,r.settings.stage,r.lineup.map(p=>p.fighter),r.lineup.map(p=>p.level),matchRules(r));
 g.localIndex=r.lineup.findIndex(p=>p.id===Net.self);
 g.p.forEach((f,i)=>{f.playerName=r.lineup[i].id===Net.self?'YOU':r.lineup[i].name;f.skin=r.lineup[i].skin});
 music(tracks[r.settings.stage]);
 show('play',`<div class="topstrip">The Last Covenant · Online</div><div id="netstatus" class="netmatch">Room ${r.code} · ${Net.host?'Host':'Connecting…'}</div><div id="netbanner" class="netbanner" ${Net.host?'hidden':''}>Waiting for host…</div><div class="helpstrip">${[['left','Move'],['jump','Jump'],['light','Light'],['heavy','Heavy'],['special','Special'],['guard','Shield'],['grab','Grab'],['ult','Revelation']].map(([k,n])=>'<span class="keyhint">'+kb(k)+(k==='left'?kb('right'):'')+n+'</span>').join('')}</div><div class="pauseBtn">${iconBtn('pause','pause','Online match options')}</div>`);
 draw(g)
}
function onlineSound(k){if(Net.room&&Net.host&&screen==='play'&&!Net.result){Net.sounds.push([++Net.soundSeq,k]);if(Net.sounds.length>32)Net.sounds.shift()}}
const renderF=['id','i','lv','team','boss','size','x','y','face','vx','vy','meter','dmg','lives','score','kos','falls','total','peak','shield','stun','ifr','blink','dodge','guard','parry','reflect','burn','boost','barrier','ultTime','out','spawn','ground','walk','hold','pose','dash','badge','specialName','hp','skin','comboT','combo','best'];
function take(o,fields){return Object.fromEntries(fields.filter(k=>o[k]!==undefined).map(k=>[k,o[k]]))}
function pack(g){
 return {hostHidden:document.hidden,...take(g,['mode','stage','boss','wave','train','rules','t','intro','stop','shake','flash','slow','focus','over','finish','clock','callout','callT','finalMusic','boxes','sudden']),p:g.p.map(f=>({...take(f,renderF),attack:f.attack?take(f.attack,['age','start','y','reach','air']):null})),plats:g.plats,loot:g.loot,warn:g.warn,shots:g.shots.slice(-100).map(o=>({...take(o,['kind','x','y','vx','vy','size','life','age','col','ult','spin']),owner:o.f?.i??0})),fx:g.fx.slice(-100),cin:g.cin?{t:g.cin.t,i:g.cin.f.i}:null,acks:Object.fromEntries(Object.entries(Net.remote).map(([k,v])=>[k,v.pulse]))}
}
function unpack(s){
 if(!s||!Array.isArray(s.p)||s.p.length!==Net.room.lineup.length||!Array.isArray(s.plats)||!Array.isArray(s.shots)||!Array.isArray(s.fx))return null;
 s.localIndex=Net.room.lineup.findIndex(p=>p.id===Net.self);s.clock=s.clock??Infinity;
 s.p.forEach((f,i)=>{f.r=roster[f.id];f.lives=f.lives??Infinity;f.playerName=i===s.localIndex?'YOU':Net.room.lineup[i].name;f.skin=Net.room.lineup[i].skin});
 s.shots.forEach(o=>o.f=s.p[o.owner]||s.p[0]);if(s.cin)s.cin.f=s.p[s.cin.i];
 return s
}
function localMask(){
 let mask=0,press=0;if(!dialog&&!document.hidden){nk.forEach((k,i)=>{let key=prefs.bindings[k];if(kstate[key]||pad[k])mask|=1<<i;if(queued[key]||pad[k]&&!(Net.oldMask&(1<<i)))press|=1<<i})}
 queued={};Net.oldMask=mask;return {mask,press}
}
function controlsFrom(mask){let c={};nk.forEach((k,i)=>c[k]=!!(mask&(1<<i)));c.x=+c.right- +c.left;c.y=+c.down- +c.up;return c}
function guestSample(){const {mask,press}=localMask();Net.mask=mask;if(press){Net.press|=press;Net.pulse++}}
function processInputs(inputs){
 for(const p of inputs||[]){if(!p.input)continue;let old=Net.remote[p.id]??{pulse:0,pending:0};old.mask=p.input.mask;old.last=performance.now()-p.seen; if(p.input.pulse!==old.pulse){old.pulse=p.input.pulse;old.pending|=p.input.press}Net.remote[p.id]=old}
}
function hostControls(){
 let own=dialog||document.hidden?controlsFrom(0):sample();
 return Net.room.lineup.map((p,i)=>{
  if(i===0)return own;if(p.level)return null;
  let member=Net.room.players.find(q=>q.id===p.id),remote=Net.remote[p.id],age=remote?performance.now()-remote.last:Infinity;
  if(!member||age>12000&&game.t>720)return null; // CPU fills a departed seat
  if(!remote||age>1200)return controlsFrom(0);
  const mask=remote.mask|remote.pending;if(!game.stop&&!game.cin&&!game.intro)remote.pending=0;return controlsFrom(mask)
 })
}
function receiveSnapshot(d){
 if(!d.snapshot||d.snapshotSeq===Net.last)return;
 const s=unpack(d.snapshot);if(!s)return;
 Net.last=d.snapshotSeq;Net.received=performance.now();
 if(s.acks?.[Net.self]===Net.pulse)Net.press=0;
 const old=Net.visual;
 if(old)for(let i=0;i<s.p.length;i++){const f=s.p[i],p=old.p[i];if(!f.out&&!f.spawn&&!p.out&&!p.spawn&&Math.hypot(f.x-p.x,f.y-p.y)<180){f.netX=p.netX??p.x;f.netY=p.netY??p.y}}
 Net.visual=game=s;
 if(d.track&&[...tracks,'final','victory','menu','select'].includes(d.track))music(d.track);
 for(const [seq,k] of d.sounds||[])if(seq>Net.lastSound){Net.lastSound=seq;if(/^[a-z0-9-]{1,32}$/.test(k))sound(k)}
 if(game.finish&&!game.over&&!Net.result)onlineResult()
}
function onlineFrame(now,dt){
 if(!Net.room||Net.room.phase!=='match'||screen!=='play'||!game)return false;
 if(Net.host){
   if(!Net.result){acc+=dt*game.rules.speed;while(acc>=1000/60){acc-=1000/60;step(game,hostControls());if(game.finish&&!game.over){onlineResult();break}}}draw(game)
 }else{
   if(!Net.result)guestSample();
   if(Net.visual){const s=Net.visual,alpha=1-Math.exp(-dt/42),orig=s.p.map(f=>[f.x,f.y]);for(const f of s.p){f.netX=f.netX===undefined?f.x:f.netX+(f.x-f.netX)*alpha;f.netY=f.netY===undefined?f.y:f.netY+(f.y-f.netY)*alpha;f.x=f.netX;f.y=f.netY}draw(s);s.p.forEach((f,i)=>{[f.x,f.y]=orig[i]})}
 }
 const age=Net.host?0:now-Net.received,waiting=!Net.host&&(!Net.received||age>1800||Net.visual?.hostHidden);
 const banner=$('#netbanner');if(banner){banner.hidden=!waiting||Net.result;banner.textContent=Net.visual?.hostHidden?'Host tab is inactive. Waiting for host…':Net.received?'Waiting for host to reconnect…':'Waiting for host…'}
 netStatus('Room '+Net.room.code+' · '+(Net.failedAt?'Reconnecting…':Net.host?'Host':waiting?'Waiting…':Math.round(Net.lag)+' ms'),!!Net.failedAt||waiting);
 return true
}
function onlineResult(){
 if(Net.result)return;Net.result=true;clearInput();
 const g=game,local=g.p[g.localIndex],won=g.finish.winner===local.team,drawn=g.finish.draw;
 let win=g.p.find(f=>f.team===g.finish.winner&&!f.out)||g.p.find(f=>f.team===g.finish.winner);
 if(won)prefs.wins++;prefs.plays++;prefs.xp[local.id]+=won?55:20;save();
 popup('netresult',drawn?'Draw':won?'Victory':'Defeat',`<div class="center winhead"><div class="eyebrow">Online · ${arenas[g.stage].name}</div>${win&&!drawn?model(win.id,1)+'<h3>'+esc(Net.room.lineup[win.i].name)+' wins</h3>':''}</div><table class="results"><thead><tr><th>Fighter</th><th>KOs</th><th>Falls</th><th>Damage dealt</th></tr></thead><tbody>${g.p.map((f,i)=>`<tr style="color:${colors[i]}"><td>${esc(Net.room.lineup[i].name)} · ${f.r.name}</td><td>${f.kos}</td><td>${f.falls}</td><td>${Math.round(f.total)}%</td></tr>`).join('')}</tbody></table><div class="actions">${Net.host?btn('net:lobby','Return to lobby','primary'):'<span class="note">Waiting for host to return to lobby…</span>'}${btn('net:leave','Leave room')}</div>`);
 music('victory');if(won)sound('voice-victory')
}
function onlinePause(){
 if(Net.result||!game)return;clearInput();
 const f=game.p[game.localIndex??0];
 popup('netpause','Match options',`<p>The online match continues while this menu is open.</p><h3>${f.r.full} · ${f.r.title}</h3><p>${f.r.moves.join(' · ')}</p><div class="actions">${btn('resume','Resume','primary')}${btn('how','Controls')}${btn('net:leave','Leave room')}</div>`)
}
function onlineBack(){
 if(screen==='online'){if(Net.busy){toast('Please wait for the room request.');return true}home();return true}
 if(dialog==='netresult')return true;
 if(dialog==='netpause'||dialog==='netleave'){resume();return true}
 if(dialog)return false;
 if(screen==='play'){onlinePause();return true}
 if(screen==='lobby'){onlineAction('leave');return true}return false
}
function applyRoom(d){
 Net.room=d.room;Net.self=d.self||Net.self;if(d.token)Net.token=d.token;Net.host=!!myPlayer()?.host;
 if(Net.room.phase==='closed'){dropRoom('The host closed this room.');return}
 if(Net.room.phase==='lobby'){
   if(Net.mid){Net.mid=null;game=null;Net.visual=null;Net.result=false;music('select');dialog='';layer.hidden=true;Net.signature=''}
   syncLobby()
 }else if(Net.room.phase==='match'){
   if(Net.mid!==Net.room.match)onlineBegin(Net.room);
   if(Net.host)processInputs(d.inputs);else receiveSnapshot(d)
 }
}
function dropRoom(message='',goHome=false){
 clearTimeout(Net.timer);Net.epoch++;Net.busy=false;Net.room=null;Net.token=null;Net.self=null;Net.mid=null;Net.visual=null;Net.signature='';Net.failedAt=0;Net.result=false;game=null;clearInput();
 try{const u=new URL(location.href);u.searchParams.delete('room');history.replaceState(null,'',u)}catch{}
 if(goHome)home();else onlineHome(message)
}
function scheduleNet(delay){clearTimeout(Net.timer);if(Net.room)Net.timer=setTimeout(netPoll,delay)}
async function netPoll(){
 if(!Net.room)return;if(Net.busy){scheduleNet(75);return}
 Net.busy=true;const epoch=Net.epoch,start=performance.now(),match=Net.room.phase==='match';
 const extra={seq:++Net.seq,mid:Net.mid,last:Net.last};
 if(match&&game){if(Net.host){extra.snapshot=pack(game);extra.sounds=Net.sounds;extra.track=track}else extra.input={mask:Net.mask,press:Net.press,pulse:Net.pulse}}
 try{const d=await requestRoom('poll',extra);if(epoch!==Net.epoch)return;Net.lag=performance.now()-start;Net.failedAt=0;Net.error='';applyRoom(d)}
 catch(e){if(epoch!==Net.epoch)return;if([403,404,410].includes(e.status)){dropRoom(e.message);return}Net.failedAt||=Date.now();netStatus('Reconnecting…',true);if(Date.now()-Net.failedAt>90000){dropRoom('Room connection lost. Please rejoin.');return}}
 finally{if(epoch===Net.epoch){Net.busy=false;scheduleNet(Net.room?.phase==='match'?Math.max(15,95-(performance.now()-start)):500)}}
}
async function mutate(action,extra={}){
 if(Net.busy){ // wait for the current poll, never race a lobby mutation
   await new Promise(r=>setTimeout(r,40));if(Net.busy)return mutate(action,extra)
 }
 if(!Net.room)return;clearTimeout(Net.timer);Net.busy=true;const epoch=Net.epoch;
 try{const d=await requestRoom(action,extra);if(epoch!==Net.epoch)return;Net.error='';if(action==='leave'){dropRoom();return}applyRoom(d);sound('click')}
 catch(e){if(epoch!==Net.epoch)return;if([403,404,410].includes(e.status)&&action!=='settings'){dropRoom(e.message);return}netError(e.message)}
 finally{if(epoch===Net.epoch){Net.busy=false;scheduleNet(20)}}
}
async function joinCreate(a){
 if(Net.busy)return;Net.busy=true;const epoch=++Net.epoch;Net.error='';
 const name=$('#netname')?.value?.trim()||'Champion',code=$('#netcode')?.value?.trim().toUpperCase();if(a==='join'&&!/^[A-Z2-9]{6}$/.test(code)){Net.busy=false;netError('Enter a valid six-character room code.');return}
 try{localStorage.setItem('covenant-online-name',name)}catch{}
 $('#netcreate').disabled=$('#netjoin').disabled=true;netError('Connecting…');
 try{const d=await requestRoom(a,{name,code,fighter:prefs.favorite,skin:prefs.skins[prefs.favorite]});if(epoch!==Net.epoch)return;Net.seq=0;Net.error='';Net.signature='';applyRoom(d);sound('confirm');scheduleNet(20)}
 catch(e){if(epoch===Net.epoch){netError(e.message);if($('#netcreate'))$('#netcreate').disabled=$('#netjoin').disabled=false}}
 finally{if(epoch===Net.epoch)Net.busy=false}
}
async function copyRoom(link){
 const u=new URL(location.href);u.searchParams.set('room',Net.room.code);
 const val=link?u.href:Net.room.code;
 try{await navigator.clipboard.writeText(val);toast(link?'Invite link copied':'Room code copied')}catch{popup('netcopy',link?'Invite link':'Room code',`<p>Copy this text and send it to your friends. They need access to the shared Site.</p><input readonly value="${esc(val)}" style="width:100%;padding:.7rem" onclick="this.select()"><div class="actions">${btn('close','Done','primary')}</div>`)}
}
function onlineAction(a){
 if(a==='create'||a==='join'){joinCreate(a);return}
 if(!Net.room)return;
 if(a==='copy'||a==='invite'){copyRoom(a==='invite');return}
 if(a==='leave'){if(screen==='play'&&!Net.result){popup('netleave','Leave match?',`<p>${Net.host?'Closing the room ends the match for everyone.':'A CPU can take over your fighter.'}</p><div class="actions">${btn('resume','Keep playing')}${btn('net:confirmleave','Leave room','primary')}</div>`);return}mutate('leave');return}
 if(a==='confirmleave'){mutate('leave');return}
 if(a.startsWith('pick')){const f=+a.slice(4);mutate('pick',{fighter:f,skin:prefs.skins[f]||0});return}
 if(a==='skin'){const p=myPlayer();mutate('pick',{fighter:p.fighter,skin:(p.skin+1)%(prefs.xp[p.fighter]>=100?4:3)});return}
 if(a==='ready'){mutate('ready',{ready:!myPlayer().ready});return}
 if(a==='start'||a==='lobby')mutate(a)
}
document.addEventListener('change',e=>{if(e.target.dataset.net&&Net.host&&Net.room?.phase==='lobby')mutate('settings',{settings:{...Net.room.settings,[e.target.dataset.net]:+e.target.value}})});
document.addEventListener('keydown',e=>{if(screen==='online'&&e.code==='Enter'&&e.target.id==='netcode'){e.preventDefault();joinCreate('join')}});
