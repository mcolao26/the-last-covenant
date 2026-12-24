'use strict';
function showSoloMatch(){
 show('play',`<div class="topstrip">The Last Covenant</div><div class="helpstrip">${(padOn?[['Stick','Move'],['A','Jump'],['X','Light'],['Y','Heavy'],['B','Special'],['LB','Shield'],['RB','Grab'],['RT','Revelation']]:[['left','Move'],['jump','Jump'],['light','Light'],['heavy','Heavy'],['special','Special'],['guard','Shield'],['grab','Grab'],['ult','Revelation']]).map(([k,n])=>'<span class="keyhint">'+(padOn?'<kbd>'+k+'</kbd>':kb(k)+(k==='left'?kb('right'):''))+n+'</span>').join('')}</div><div class="pauseBtn">${iconBtn('pause','pause','Pause game')}</div>`);
}
function showOnlineMatch(r){
 show('play',`<div class="topstrip">The Last Covenant · Online</div><div id="netstatus" class="netmatch">Room ${r.code} · ${Net.host?'Host':'Connecting…'}</div><div id="netbanner" class="netbanner" ${Net.host?'hidden':''}>Waiting for host…</div><div class="helpstrip">${[['left','Move'],['jump','Jump'],['light','Light'],['heavy','Heavy'],['special','Special'],['guard','Shield'],['grab','Grab'],['ult','Revelation']].map(([k,n])=>'<span class="keyhint">'+kb(k)+(k==='left'?kb('right'):'')+n+'</span>').join('')}</div><div class="pauseBtn">${iconBtn('pause','pause','Online match options')}</div>`);
}
