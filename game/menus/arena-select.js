'use strict';
function stageCard(n,book=false){
 const a=arenas[n];return `<div class="stageart" style="background-image:linear-gradient(transparent 20%,#030810ed),url(art/${a.background}.webp)"><span class="eyebrow">${a.ref}</span><h2>${a.name}</h2><p>${book?a.bio:a.hazard}</p></div>
 <div class="stages">${arenas.map((v,i)=>btn('stage:'+i,'<em>'+v.name+'</em>','stage'+(n===i?' sel':''),`style="background-image:url(art/${v.background}.webp)"`)).join('')}</div>`
}
function stageScreen(){
 show('stage',`<div class="content">${header('Choose an arena',modes[mode]+'  /  '+ids.length+' fighters')}${stageCard(stage)}<div class="spread wrap below"><div class="inline wrap">${btn('random',ico('random')+' Random')+btn('hazards','Stage hazards · '+(rules.hazards?'On':'Off'))}</div><span class="note">${mode===4?'Unlimited lives':(rules.type===1?'Timed':(rules.lives||'Unlimited')+(rules.lives===1?' life':' lives'))+'   ·   '+(rules.time?rules.time+' min':'No timer')}</span>${btn('start',ico('Battle')+(mode===4?'Start training':'Start battle'),'primary')}</div></div>`)
}
