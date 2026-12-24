'use strict';
function archives(){
 show('book',`<div class="content">${header('The Archives','The Last Covenant')}<div>${['Champions','Arenas','Records'].map((v,i)=>btn('archive:'+i,v,'tab'+(i===archive?' sel':''))).join('')}</div>
 ${archive===0?'<div class="archive"> '+grid(entry,false)+bio(entry,true)+'</div>':archive===1?stageCard(entry,true):`<h3>${prefs.wins} victories   ·   ${prefs.plays} matches   ·   Best survival wave ${prefs.best}</h3>
 <div class="grid2">${awards.map(([a,b],i)=>`<div class="record ${prefs.badges.includes(i)?'':'lock'}"><span class="mini">${prefs.badges.includes(i)?'Earned':'Locked'}</span><h3>${a}</h3><p class="note">${b}</p></div>`).join('')}</div>`}
 <p class="note">The battles and abilities are fictional. Arena notes identify the passages that inspired them.</p></div>`)
}
