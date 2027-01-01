'use strict';
const tracks=arenas.map(a=>a.music);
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
// Preserve the order of quick taps, including press/release pairs between
// frames. The regular button state is still used for movement and attacks.
const itemTaps=[];
function queueItemTap(key){
 const player=game?.p[game.localIndex??0];
 if(!game?.rules.items||game.intro||game.finish||player?.spawn||player?.out)return;
 itemTaps.push(key)
}
function clearInput(){kstate={};queued={};itemTaps.length=0;acc=0;if(game)game.buffer={}}
function begin(){
 clearInput();fromPause=false;
 let a=[...ids],l=[...lv],r={...rules},b=-1,s=stage;
 if(mode>0&&mode<4){
  r={...baseRules,items:0,time:0,lives:mode===1?2:3,team:2};
  a=[ids[0]];l=[0];
  if(mode===3||mode===1&&round===6||mode===2&&round%5===0){
   b=mode===3?boss:mode===1?2:(round/5-1)%4;s=bossArena[b];a.push(bossKit[b]);l.push(mode===2?Math.min(10,3+round/5):6)
  }else {
   s=mode===1?[1,8,0,2,5][round-1]:(round*3+1)%10;
   let count=mode===1?1:Math.min(3,1+Math.floor((round-1)/4));
   for(let i=1;i<=count;i++){a.push((a[0]+round*5+i)%16);l.push(mode===1?round+2:Math.min(9,1+Math.ceil(round/5)))}
  }
 }else if(mode===4)r={...baseRules,lives:0,time:0,hazards:rules.hazards,items:rules.items,rate:1};
 let g=game=makeMatch(mode,s,a,l,r,b,round);
 if(b>=0){const def=bossDefinitions[b];g.p[1].lives=def.lives;g.p[1].hp=mode===2?def.health.survival:def.health.battle}
 if(mode===2){
  for(const f of g.p.slice(1))f.lives=1;
  if(carry)Object.assign(g.p[0],carry)
 }
 music(tracks[s]);
 showSoloMatch();
 draw(g)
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
 showMatchResult({g,p,won,next,xp,rec,w,title,cap});
 music('victory');if(won)sound('voice-victory')
}
bindMenuNavigation();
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
 else if(!e.repeat){
   kstate[code]=true;queued[code]=true;
   if(code===prefs.bindings.item)queueItemTap('item');
   if(code===prefs.bindings.dropItem)queueItemTap('dropItem')
 }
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
 pad={left:p.axes[0]<-.46||b(14),right:p.axes[0]>.46||b(15),up:p.axes[1]<-.55||b(12),down:p.axes[1]>.55||b(13),jump:b(0),light:b(2),heavy:b(3),special:b(1),guard:b(4),grab:b(5),ult:b(7),item:b(6),dropItem:b(11),start:b(9)};
 let hit=k=>pad[k]&&!oldPad[k];
 if(screen==='play'&&!dialog)for(const key of ['item','dropItem'])if(hit(key))queueItemTap(key);
 if(screen==='review'){oldPad=pad;return}
 if(hit('start'))nav('Escape',true);
 else if(dialog||screen!=='play'){
 for(let [a,k] of Object.entries({up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight',jump:'Enter',special:'Escape'}))if(hit(a)){wake();nav(k,true)}
 }
 oldPad=pad;
}
function canTakeItemInput(g){
 return !g.stop&&!g.cin&&!g.intro&&!g.impact&&!(g.slow>0&&(g.slow-1)%3)
}
function applyItemInput(c,queue,player){
 if(queue&&(player.out||player.spawn||player.pendingKO))queue.length=0;
 const key=canTakeItemInput(game)?queue?.shift():null;
 c.itemTap=key==='item';c.dropTap=key==='dropItem';
 return c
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
 queued={};return applyItemInput(c,itemTaps,f)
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

