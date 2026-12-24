'use strict';
const rulefields=[
 ['type','Victory',['Last standing','Timed score','Health (180 HP)']],['team','Teams',['Free-for-all','2 vs 2','You vs all']],
 ['lives','Lives · 0 unlimited',99],['time','Minutes · 0 unlimited',15],
 ['start','Starting damage',300],['damage','Damage',[.5,.75,1,1.25,1.5,2,3]],['launch','Knockback',[.5,.75,1,1.25,1.5,2,3]],['gravity','Gravity',[.75,1,1.23]],['speed','Game speed',[.5,.75,1,1.25,1.5]],['rate','Ultimate charge',[0,.5,1,1.5,2,10000]],
 ['hazards','Stage hazards'],['items','Items'],['friendly','Friendly fire'],['dupes','Duplicate picks'],['sudden','Sudden death']
];
function ruleDialog(){
 popup('rules','Battle rules',`<div class="rulebox">${rulefields.map(([key,label,a])=>{
 let n=rules[key],numeric=Array.isArray(a)&&typeof a[0]==='number';
 let input=typeof a==='number'?`<input aria-label="${label}" type="number" data-s="rule:${key}" min="0" max="${a}" value="${n}">`:sel('rule:'+key,numeric?a.map(v=>v===10000?'Instant':v===0?'Off':v+'×'):a||['Off','On'],numeric?a.indexOf(n):n,label);
 return '<label class="pair">'+label+input+'</label>'
 }).join('')}</div><div class="actions">${btn('resetRules','Defaults')+btn('saveRules','Save preset')+btn('loadRules','Load preset','tiny',prefs.saved?'':'disabled')+btn('applyRules','Done','primary')}</div>`)
}
function validate(){
 if(rules.type===1&&!rules.time)rules.time=5; 
 if(rules.type===2&&rules.start>=180)rules.start=0;
 if(!rules.lives&&!rules.time)rules.time=5;
 if(!rules.dupes)ids.forEach((v,i)=>{if(ids.indexOf(v)!==i)ids[i]=roster.find(r=>!ids.includes(r.id)).id});
 if(rules.team===1)while(ids.length<4)ids.push(roster.find(r=>!ids.includes(r.id)).id)
}
