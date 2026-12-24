'use strict';
function controls(){
 return Object.keys(buttons).map((k,i)=>`<div class="pair"><span>${labels[i]}</span>${btn('bind:'+k,keyName(prefs.bindings[k]),'key','aria-label="Change '+labels[i]+'"')}</div>`).join('')
}
function settings(){
 popup('config','Settings',`<div class="grid2">${['music','fx','voice'].map((k,i)=>`<label class="pair">${['Music','Effects','Announcer'][i]}<input data-s="vol:${k}" type="range" min="0" max="100" value="${prefs[k]}"></label>`).join('')}${['motion','shake','contrast'].map((k,i)=>`<label class="pair">${['Motion','Screen shake','Colorblind cues'][i]}${sel('option:'+k,['Off','On'],prefs[k],k)}</label>`).join('')}</div>
 <h3>Keyboard</h3><p>Choose a key, then press a new one. Escape cancels.</p><div class="grid2">${controls()}</div><div class="actions">${btn('resetKeys','Reset keys')+btn('audio',prefs.sound?'Mute audio':'Enable audio')+btn('close','Done','primary')}</div>`)
}
