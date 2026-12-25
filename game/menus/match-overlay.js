'use strict';
function matchHints(){
 const hints=padOn?[['Stick','Move'],['A','Jump'],['X','Light'],['Y','Heavy'],['B','Special'],['LB','Shield'],['RB','Grab'],['RT','Revelation']]:[['left','Move'],['jump','Jump'],['light','Light'],['heavy','Heavy'],['special','Special'],['guard','Shield'],['grab','Grab'],['ult','Revelation']];
 if(game.rules.items)hints.push([padOn?'LT':'item','Item'],[padOn?'R3':'dropItem','Drop']);
 return hints.map(([k,n])=>'<span class="keyhint">'+(padOn?'<kbd>'+k+'</kbd>':kb(k)+(k==='left'?kb('right'):''))+n+'</span>').join('')
}
function showSoloMatch(){
 show('play',`<div class="topstrip">The Last Covenant</div><div class="helpstrip">${matchHints()}</div><div class="pauseBtn">${iconBtn('pause','pause','Pause game')}</div>`);
}
function showOnlineMatch(r){
 show('play',`<div class="topstrip">The Last Covenant · Online</div><div id="netstatus" class="netmatch">Room ${r.code} · ${Net.host?'Host':'Connecting…'}</div><div id="netbanner" class="netbanner" ${Net.host?'hidden':''}>Waiting for host…</div><div class="helpstrip">${matchHints()}</div><div class="pauseBtn">${iconBtn('pause','pause','Online match options')}</div>`);
}
