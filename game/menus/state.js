'use strict';
let prefs=structuredClone(defaults);try{Object.assign(prefs,JSON.parse(localStorage.getItem('covenant1')||'{}'))}catch{}
function save(){try{localStorage.setItem('covenant1',JSON.stringify(prefs))}catch{}}
let screen='home',dialog='',mode=0,menuIdx=0,slot=0,ids=[prefs.favorite,1],lv=[0,4,4,4],stage=0,rules={...baseRules},boss=0,round=1,carry=null,archive=0,entry=0,game=null,binding='',fromPause=false,timeout,padOn=false;
