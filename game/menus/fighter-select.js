'use strict';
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
