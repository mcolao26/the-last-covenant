'use strict';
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
function onlinePause(){
 if(Net.result||!game)return;clearInput();
 const f=game.p[game.localIndex??0];
 popup('netpause','Match options',`<p>The online match continues while this menu is open.</p><h3>${f.r.full} · ${f.r.title}</h3><p>${f.r.moves.join(' · ')}</p><div class="actions">${btn('resume','Resume','primary')}${btn('how','Controls')}${btn('net:leave','Leave room')}</div>`)
}

function confirmOnlineLeave(){popup('netleave','Leave match?',`<p>${Net.host?'Closing the room ends the match for everyone.':'A CPU can take over your fighter.'}</p><div class="actions">${btn('resume','Keep playing')}${btn('net:confirmleave','Leave room','primary')}</div>`)}
