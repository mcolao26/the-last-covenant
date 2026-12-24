'use strict';
function showMatchResult({g,p,won,next,xp,rec,w,title,cap}){
 popup('result',title,`<div class="center winhead"><div class="eyebrow">${cap}</div>
 ${mode===1&&won&&!next?`<div class="epilogue" style="--x:${.4+(p.id%4)*99.2/3}%;--y:${.4+Math.floor(p.id/4)*99.2/3}%"></div><p>${endings[p.id]}</p>`:g.finish.draw?'':(w.boss>=0?'<div style="width:8em;margin:auto">'+bossFace(w.boss)+'</div>':model(w.id,1))+ '<h3>'+(w.boss>=0?bosses[w.boss]:w.r.full)+'</h3>'}</div>
 <table class="results"><thead><tr><th>Fighter</th><th>KOs</th><th>Falls</th><th>Damage dealt</th></tr></thead><tbody>${g.p.map(f=>`<tr style="color:${colors[f.i]}"><td>${f.boss>=0?bosses[f.boss]:f.r.name} ${f.i?'· C'+f.i:'· P1'}</td><td>${f.kos}</td><td>${f.falls}</td><td>${Math.round(f.total)}%</td></tr>`).join('')}</tbody></table>
 <div class="center">${prefs.xp[p.id]>=100&&prefs.xp[p.id]-xp<100?'<div class="ribbon">Gilded costume unlocked</div><br>':''}${p.r.name} gained ${xp} XP · Mastery ${1+Math.floor(prefs.xp[p.id]/100)}${rec.length?'<p class="eyebrow">'+rec.join(' · ')+'</p>':''}</div>
 <div class="actions">${btn(next?'next':mode===2?'newrun':'again',next?'Continue':mode===2?'New run':'Rematch','primary')+btn('edit','Fighters')+btn('home','Main menu')}</div>`);
}
function onlineResult(){
 if(Net.result)return;Net.result=true;clearInput();
 const g=game,local=g.p[g.localIndex],won=g.finish.winner===local.team,drawn=g.finish.draw;
 let win=g.p.find(f=>f.team===g.finish.winner&&!f.out)||g.p.find(f=>f.team===g.finish.winner);
 if(won)prefs.wins++;prefs.plays++;prefs.xp[local.id]+=won?55:20;save();
 popup('netresult',drawn?'Draw':won?'Victory':'Defeat',`<div class="center winhead"><div class="eyebrow">Online · ${arenas[g.stage].name}</div>${win&&!drawn?model(win.id,1)+'<h3>'+esc(Net.room.lineup[win.i].name)+' wins</h3>':''}</div><table class="results"><thead><tr><th>Fighter</th><th>KOs</th><th>Falls</th><th>Damage dealt</th></tr></thead><tbody>${g.p.map((f,i)=>`<tr style="color:${colors[i]}"><td>${esc(Net.room.lineup[i].name)} · ${f.r.name}</td><td>${f.kos}</td><td>${f.falls}</td><td>${Math.round(f.total)}%</td></tr>`).join('')}</tbody></table><div class="actions">${Net.host?btn('net:lobby','Return to lobby','primary'):'<span class="note">Waiting for host to return to lobby…</span>'}${btn('net:leave','Leave room')}</div>`);
 music('victory');if(won)sound('voice-victory')
}
