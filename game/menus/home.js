'use strict';
function chooseMenu(i){
 menuIdx=(i+7)%7;document.querySelectorAll('.menuitem').forEach((x,k)=>x.classList.toggle('on',k===menuIdx));
}
function home(){
 game=null;fromPause=false;music('menu');
 show('home',`<section id="titlemenu"><img id="crest" alt="" src="emblem.svg"><h1><span class="small">THE LAST</span><strong>COVENANT</strong></h1><div class="rule"><i></i></div>
 <nav class="navlist">${[...modes.slice(0,6),'Multiplayer'].map((n,i)=>btn('mode:'+i,'<b></b>'+ico(i===6?'pad':n)+n,'menuitem'+(i===menuIdx?' on':''))).join('')}</nav></section>
 <div class="footer"><div class="hints"><div class="hint">${padOn?'<kbd>D-pad</kbd>':'<kbd>↑</kbd><kbd>↓</kbd>'} Navigate</div><div class="hint"><kbd>${padOn?'A':'Enter'}</kbd> Select</div></div>
 ${btn('how',ico('pad')+' How to Play','hint how')}</div>`)
}
