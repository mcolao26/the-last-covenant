'use strict';
// The host runs the original 60 Hz engine; every browser sends its own controls.
// Same-origin D1 relay handles snapshots and inputs, including across networks.
const Net={room:null,self:null,token:null,host:false,seq:0,last:-1,mid:null,timer:0,busy:false,epoch:0,remote:{},press:0,pulse:0,mask:0,oldMask:0,sounds:[],soundSeq:0,lastSound:0,visual:null,received:0,signature:'',result:false,error:'',lag:0,failedAt:0};
// The optional item input carries a sequence and eight recent taps.
const nk=Object.keys(buttons).slice(0,11);
const itemHistorySize=8;
function collectItemInput(){
 if(!dialog&&!document.hidden)for(const key of itemTaps){
  Net.itemSeq++;
  Net.itemHistory=((Net.itemHistory<<1)|Number(key==='dropItem'))&255
 }
 itemTaps.length=0
}
function receiveItems(remote,input){
 const seq=Math.floor(input/256);
 const previous=remote.itemSeq??0;
 if(seq<=previous)return;
 const count=Math.min(itemHistorySize,seq-previous);
 remote.itemSeq=seq;
 const taps=remote.items??=[];
 for(let i=count-1;i>=0;i--)taps.push(input&(1<<i)?'dropItem':'item');
 if(taps.length>itemHistorySize)taps.splice(0,taps.length-itemHistorySize)
}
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
function syncLobby(){
 const r=Net.room;if(!r||dialog)return;
 const sig=JSON.stringify([r.phase,r.settings,r.players,r.lineup]);
 if(screen!=='lobby'||sig!==Net.signature){Net.signature=sig;lobby()}
 netStatus(Net.failedAt?'Reconnecting…':'Connected',!!Net.failedAt)
}
function matchRules(r){return {...baseRules,time:r.settings.time,lives:r.settings.lives,hazards:r.settings.hazards,items:r.settings.items,rate:r.settings.rate,team:0}}
function onlineBegin(r){
 Net.itemSeq=0;Net.itemHistory=0;Net.mid=r.match;Net.result=false;Net.signature='';Net.last=-1;Net.lastSound=0;Net.soundSeq=0;Net.sounds=[];Net.remote={};Net.visual=null;Net.received=0;Net.press=0;Net.pulse=0;Net.oldMask=0;Net.mask=0;Net.impactTick=-1;Net.impactUntil=0;Net.impact=null;
 clearInput();mode=0;fromPause=false;
 let g=game=makeMatch(0,r.settings.stage,r.lineup.map(p=>p.fighter),r.lineup.map(p=>p.level),matchRules(r));
 g.localIndex=r.lineup.findIndex(p=>p.id===Net.self);
 g.p.forEach((f,i)=>{f.playerName=r.lineup[i].id===Net.self?'YOU':r.lineup[i].name;f.skin=r.lineup[i].skin});
 music(tracks[r.settings.stage]);
 showOnlineMatch(r);
 draw(g)
}
function onlineSound(k){if(Net.room&&Net.host&&screen==='play'&&!Net.result){Net.sounds.push([++Net.soundSeq,k]);if(Net.sounds.length>32)Net.sounds.shift()}}
const renderF=['id','i','lv','team','boss','size','x','y','face','vx','vy','meter','dmg','lives','score','kos','falls','total','peak','shield','stun','ifr','blink','dodge','guard','parry','reflect','burn','boost','stance','favor','shots','charges','pullUntil','barrier','barrierTime','hitCount','builds','intercessionCooldown','ultTime','out','spawn','ground','walk','recover','jumps','landingMove','cast','step','hold','pose','dash','badge','specialName','hp','skin','comboT','combo','best','pendingKO','heldItem','rope','uses','faithUntil','seedUntil','slowUntil','fireUntil','itemPose'];
function take(o,fields){return Object.fromEntries(fields.filter(k=>o[k]!==undefined).map(k=>[k,o[k]]))}
function pack(g){
 const recent=g.lastImpact&&g.t-g.lastImpact.at<=30?g.lastImpact:null;
 return {hostHidden:document.hidden,...take(g,['mode','stage','boss','wave','train','rules','t','intro','stop','shake','flash','slow','focus','over','finish','clock','callout','callT','finalMusic','boxes','sudden','weather']),impact:recent,
  p:g.p.map(f=>({...take(f,renderF),attack:f.attack?take(f.attack,['age','start','span','type','d','y','reach','air','item']):null})),plats:g.plats,loot:g.loot,warn:g.warn,shots:g.shots.slice(-100).map(o=>({...take(o,['kind','x','y','vx','vy','size','life','age','col','ult','spin','visual','trapArmFrames','triggerRadius','explosionRadius']),owner:o.f?.i??0})),fx:g.fx.slice(-100),cin:g.cin?{t:g.cin.t,i:g.cin.f.i}:null,acks:Object.fromEntries(Object.entries(Net.remote).map(([k,v])=>[k,v.pulse]))}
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
function guestSample(){collectItemInput();const {mask,press}=localMask();Net.mask=mask;if(press){Net.press|=press;Net.pulse++}}
function processInputs(inputs){
 for(const p of inputs||[]){
  if(!p.input)continue;
  const old=Net.remote[p.id]??={pulse:0,pending:0};
  if(p.seq<old.seq)continue;
  old.seq=p.seq;
  if(p.input.items!=null)receiveItems(old,p.input.items);
  old.mask=p.input.mask&2047;old.last=performance.now()-p.seen;
  if(p.input.pulse!==old.pulse){old.pulse=p.input.pulse;old.pending|=p.input.press}
 }
}
function hostControls(){
 let own=dialog||document.hidden?controlsFrom(0):sample();
 return Net.room.lineup.map((p,i)=>{
  if(i===0)return own;if(p.level)return null;
  let member=Net.room.players.find(q=>q.id===p.id),remote=Net.remote[p.id],age=remote?performance.now()-remote.last:Infinity;
  if(!member||age>12000&&game.t>720)return null; // CPU fills a departed seat
  if(!remote||age>1200)return controlsFrom(0);
  const mask=remote.mask|remote.pending;if(!game.stop&&!game.cin&&!game.intro)remote.pending=0;return applyItemInput(controlsFrom(mask),remote.items,game.p[i])
 })
}
function receiveSnapshot(d){
 if(!d.snapshot||d.snapshotSeq===Net.last)return;
 const s=unpack(d.snapshot);if(!s)return;
 Net.last=d.snapshotSeq;Net.received=performance.now();
 if(s.impact&&s.impact.at>Net.impactTick){
  Net.impact=s.impact;Net.impactTick=s.impact.at;Net.impactUntil=Net.received+1000*8/60;
 }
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
   if(Net.visual){const s=Net.visual,alpha=1-Math.exp(-dt/42),orig=s.p.map(f=>[f.x,f.y]);for(const f of s.p){f.netX=f.netX===undefined?f.x:f.netX+(f.x-f.netX)*alpha;f.netY=f.netY===undefined?f.y:f.netY+(f.y-f.netY)*alpha;f.x=f.netX;f.y=f.netY}
    s.impact=now<Net.impactUntil?Net.impact:null;draw(s);s.p.forEach((f,i)=>{[f.x,f.y]=orig[i]})
   }
 }
 const age=Net.host?0:now-Net.received,waiting=!Net.host&&(!Net.received||age>1800||Net.visual?.hostHidden);
 const banner=$('#netbanner');if(banner){banner.hidden=!waiting||Net.result;banner.textContent=Net.visual?.hostHidden?'Host tab is inactive. Waiting for host…':Net.received?'Waiting for host to reconnect…':'Waiting for host…'}
 netStatus('Room '+Net.room.code+' · '+(Net.failedAt?'Reconnecting…':Net.host?'Host':waiting?'Waiting…':Math.round(Net.lag)+' ms'),!!Net.failedAt||waiting);
 return true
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
 if(match&&game){if(Net.host){extra.snapshot=pack(game);extra.sounds=Net.sounds;extra.track=track}else extra.input={mask:Net.mask,press:Net.press,pulse:Net.pulse,items:Net.itemSeq*256+Net.itemHistory}}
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
 if(a==='leave'){if(screen==='play'&&!Net.result){confirmOnlineLeave();return}mutate('leave');return}
 if(a==='confirmleave'){mutate('leave');return}
 if(a.startsWith('pick')){const f=+a.slice(4);mutate('pick',{fighter:f,skin:prefs.skins[f]||0});return}
 if(a==='skin'){const p=myPlayer();mutate('pick',{fighter:p.fighter,skin:(p.skin+1)%(prefs.xp[p.fighter]>=100?4:3)});return}
 if(a==='ready'){mutate('ready',{ready:!myPlayer().ready});return}
 if(a==='start'||a==='lobby')mutate(a)
}
document.addEventListener('change',e=>{if(e.target.dataset.net&&Net.host&&Net.room?.phase==='lobby')mutate('settings',{settings:{...Net.room.settings,[e.target.dataset.net]:+e.target.value}})});
document.addEventListener('keydown',e=>{if(screen==='online'&&e.code==='Enter'&&e.target.id==='netcode'){e.preventDefault();joinCreate('join')}});
