'use strict';
let prefs=structuredClone(defaults);try{Object.assign(prefs,JSON.parse(localStorage.getItem('covenant1')||'{}'))}catch{}
// Retain custom controls in existing covenant1 saves. Only the old default
// Grab moves for U. If a preferred key is taken, use the first free one.
function withItemBindings(saved){
 const keys={...saved};
 if(!keys.item&&keys.grab==='KeyU')delete keys.grab;
 for(const [action,key] of Object.entries(buttons)){
  if(!keys[action])keys[action]=[key,'KeyP','KeyH','KeyN','KeyM',...Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ',c=>'Key'+c)]
   .find(code=>!Object.values(keys).includes(code))
 }
 return keys
}
prefs.bindings=withItemBindings(prefs.bindings);
function save(){try{localStorage.setItem('covenant1',JSON.stringify(prefs))}catch{}}
let screen='home',dialog='',mode=0,menuIdx=0,slot=0,ids=[prefs.favorite,1],lv=[0,4,4,4],stage=0,rules={...baseRules},boss=0,round=1,carry=null,archive=0,entry=0,game=null,binding='',fromPause=false,timeout,padOn=false;
