'use strict';
function toast(s){$('#toast').textContent=s;$('#toast').style.opacity=1;clearTimeout(timeout);timeout=setTimeout(()=>$('#toast').style.opacity=0,2100)}
function toolbar(){
 tools.innerHTML=screen==='play'?'':iconBtn('audio',prefs.sound?'sound':'mute',prefs.sound?'Mute audio':'Enable audio')+iconBtn('settings','Settings','Settings')+iconBtn('full',document.fullscreenElement?'exit':'full','Toggle fullscreen')
}
function show(name,html){
 screen=name;layer.hidden=true;dialog='';binding='';document.body.className=(name==='play'?'play':name==='home'?'':'sub')+(!prefs.motion?' reduced':'');
 ui.innerHTML=html;toolbar();ui.scrollTop=0;
}
function popup(name,title,html){
 dialog=name;layer.hidden=false;binding='';
 layer.innerHTML=`<section role="dialog" aria-modal="true" aria-label="${title}" class="window"><div class="close">${iconBtn('close','close','Close')}</div><h2>${title}</h2>${html}</section>`;
 layer.querySelector('.window').scrollTop=0
}
function closePopup(){
 if(dialog==='pause'){resume();return}
 if(dialog==='how'&&fromPause||dialog==='config'&&fromPause){pause();return}
 binding='';dialog='';layer.hidden=true;layer.innerHTML=''
}
