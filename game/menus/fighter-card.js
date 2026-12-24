'use strict';
function grid(n,canSet=true){
 return '<div class="grid">'+roster.map((r,i)=>btn('pick:'+i,face(i)+'<em>'+r.name+'</em>'+(canSet?ids.map((v,j)=>v===i?`<span class="marker" style="--c:${colors[j]};left:${ids.slice(0,j).filter(id=>id===i).length*26}%">${j?'C'+j:'P1'}</span>`:'').join(''):''),'fighter'+(i===n?' sel':''),'aria-label="'+r.full+' '+r.title+'"')).join('')+'</div>'
}
const skins=['Original','Azure','Sunset','Gilded'];
function model(n,pose=0){
 const k=costume(n),a=art[k];
 const src=a.tagName==='CANVAS'?(a.dataSrc??=a.toDataURL('image/webp',.92)):'art/f'+n+'.webp';
 return `<span class="model" aria-hidden="true" style="--tint:none;--hue:${roster[n].col}"><span style="background-image:url(${src});background-position:${pose*100/3}% center"></span></span>`
}
function bio(n,book=false){
 let r=roster[n],xp=prefs.xp[n];
 return `<div class="panel"><div class="biohead">${face(n,'portrait')}<div><span class="eyebrow">${r.title}</span><h2>${r.full}</h2><span class="note">${r.role}</span>
 <div class="mini">${book?r.ref:'Mastery '+Math.floor(xp/100+1)+' · '+xp+' XP'}</div>
 </div>${model(n)}</div>${book?'<p class="note">'+r.bio+'</p><div class="mini">'+xp+' XP · '+(xp>=100?'Gilded costume earned':'Gilded costume at 100 XP')+'</div>':''}
 <div class="stats">${['Power','Speed','Weight','Range','Recovery','Difficulty'].map((s,i)=>`<div><span>${s}<b>${r.stats[i]}</b></span><i style="--w:${10*r.stats[i]}%"></i></div>`).join('')}</div>
 <p class="passive"><b>${r.passive}</b> · ${r.perk}</p>
 <div class="grid2">${r.moves.map((m,i)=>`<span class="move"><kbd>${['','Side + ','Up + ','Down + '][i]}${keyName(prefs.bindings.special)}</kbd>${m}</span>`).join('')}</div>
 <div class="ult"><h3>${ico('star')} ${r.ult}</h3>${r.desc}</div>
 ${book?`<div class="actions">${btn('favorite',ico('heart')+(prefs.favorite===n?'Favorite':'Set favorite'))}${btn('skin','Costume · '+skins[prefs.skins[n]])}</div>`:''}</div>`
}
