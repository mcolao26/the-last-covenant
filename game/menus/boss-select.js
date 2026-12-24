'use strict';
function bossScreen(){
 show('boss',`<div class="content">${header('Choose your opponent','Boss battles')}<div class="bossgrid">${bosses.map((b,i)=>btn('boss:'+i,bossFace(i)+'<h3>'+b+'</h3><p class="note">'+bossDefinitions[i].tip+'</p>','bossbutton'+(i===boss?' sel':''))).join('')}</div><div class="spread below"><p class="note">Your champion · ${roster[ids[0]].name}</p>${btn('start','Start battle','primary')}</div></div>`)
}
