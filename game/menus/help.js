'use strict';
function how(){
 popup('how','How to play',`<p>Build damage to launch your enemies farther. Knock them beyond the arena to take a life. The last champion standing wins.</p>
 <div class="grid2">${labels.map ((s,i)=>'<div class="pair"><span>'+s+'</span>'+kb(Object.keys(buttons)[i])+'</div>').join('')}</div>
 <h3>Recover and counter</h3><p>Jump again in midair. Hold ${kb('up')} and press ${kb('special')} to recover. Hold down to fall through a ledge. Steer while attacking to aim. Shield just before impact to parry, or press shield while moving to dodge.</p>
 <h3>Arenas and items</h3><p>Follow your numbered marker when you leave the camera view. Watch for arena warnings before paths shift. With Items enabled, press ${kb('light')} to throw a held stone or jar. A collected rope pulls you toward a nearby ledge once you fall after using your recovery move.</p>
 <h3>Revelation</h3><p>Time and damage dealt fill the gold meter. At 100%, press ${kb('ult')} to use your ultimate.</p>
 <h3>Gamepad</h3><p>Use a standard controller. Left stick or D-pad moves, A jumps, X attacks, Y charges a heavy strike, B uses a special, LB guards, RB grabs, RT activates Revelation. Start or Escape pauses.</p>
 <div class="actions">${btn('close','Got it','primary')}</div>`)
}
