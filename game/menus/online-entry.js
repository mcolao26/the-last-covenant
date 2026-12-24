'use strict';
function onlineHome(message=''){
 music('select');game=null;Net.error=message;
 let savedName='Champion';try{savedName=localStorage.getItem('covenant-online-name')||savedName}catch{}
 show('online',`<div class="content netwrap">${header('Multiplayer','The Last Covenant · Online')}
 <div class="netcard"><h3>Enter the covenant</h3><label class="netfield">Your display name<input id="netname" maxlength="18" autocomplete="nickname" value="${esc(savedName)}" placeholder="Champion"></label><p class="note">Play live with up to four people on different devices. Each player needs permission to open this shared Site.</p></div>
 <div class="netentry"><section class="netcard"><h3>Host a room</h3><p>Choose the arena and rules. Share your room code with friends.</p>${btn('net:create','Create room','primary','id="netcreate"')}</section>
 <section class="netcard"><h3>Join a room</h3><label class="netfield">Room code<input id="netcode" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(netCode())}" placeholder="AB12CD" style="text-transform:uppercase;letter-spacing:.12em"></label>${btn('net:join','Join room','primary','id="netjoin"')}</section></div><div class="neterror" id="neterror" role="status">${esc(message)}</div><p class="note">Host: keep the game tab open and visible during the match. Keyboard and gamepad controls use your existing settings.</p></div>`)
}
