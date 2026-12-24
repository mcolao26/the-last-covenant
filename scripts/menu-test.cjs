// Dependency-free UI smoke test. Uses the same script ordering as index.html.
// DOM rendering/layout and media playback require a real browser.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
function runMenus(root){
 const dir=path.join(root,'game'),html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
 const elements=new Map(),events=[];
 function el(q){
  if(!elements.has(q))elements.set(q,{innerHTML:'',textContent:'',hidden:true,style:{},classList:{toggle(){},add(){},contains(){return false}},querySelector:el,querySelectorAll(){return []},contains(){return true},getContext(){return {}},focus(){},offsetWidth:1});
  return elements.get(q)
 }
 const document={querySelector:el,querySelectorAll(){return []},body:el('body'),addEventListener(k,fn){events.push([k,fn])}};
 const ctx=vm.createContext({console,assert,document,window:{addEventListener(){}},localStorage:{getItem(){return null},setItem(){}},structuredClone,URLSearchParams,location:{search:''},navigator:{},setTimeout(){return 1},clearTimeout(){},requestAnimationFrame(){},Image:class{tagName='IMG'},Audio:class{paused=true;ended=false;play(){return Promise.resolve()}pause(){this.paused=true}}});
 for(const m of html.matchAll(/<script defer src="([^"]+)"><\/script>/g))vm.runInContext(fs.readFileSync(path.join(dir,m[1]),'utf8'),ctx,{filename:m[1]});
 return vm.runInContext(`
 draw=()=>{};
 const samples=[];
 const snap=(label,expected)=>{
  assert(ui.innerHTML.includes(expected)||(!layer.hidden&&layer.innerHTML.includes(expected)),label);
  samples.push({label,screen,dialog,ui:ui.innerHTML,layer:layer.hidden?'':layer.innerHTML,tools:tools.innerHTML});
 };
 snap('home','Multiplayer');action('mode:0');snap('fighter-select','Choose your champion');
 action('pick:1');snap('moses','Serpent Staff');action('rules');snap('rules','Battle rules');action('close');action('continue');snap('arena-select','Choose an arena');action('stage:3');snap('galilee','Sea of Galilee');action('start');snap('match-overlay','Pause game');pause();snap('pause','Paused');resume();
 game.finish={winner:0,won:true,draw:false};finish();snap('result','Victory');
 home();action('mode:4');action('continue');action('start');pause();snap('training-pause','Training dummy');resume();
 home();action('mode:3');action('continue');snap('boss-select','Leviathan');action('boss:3');snap('horsemen','Face four riders');action('start');snap('boss-match','Pause game');
 home();action('mode:5');snap('archives-fighters','The Archives');action('archive:1');snap('archives-arenas','Red Sea Crossing');action('archive:2');snap('archives-records','victories');
 action('settings');snap('settings','Keyboard');closePopup();action('how');snap('help','How to play');closePopup();
 onlineHome();snap('online-entry','Create room');
 Net.room={code:'ABC234',settings:{stage:0,lives:3,time:5,cpus:0,difficulty:4,hazards:1,items:0,rate:1},players:[{id:'a',name:'Host',fighter:0,skin:0,ready:true,connected:true,host:true},{id:'b',name:'Guest',fighter:1,skin:0,ready:true,connected:true}],lineup:[{id:'a',name:'Host',fighter:0,level:0,skin:0},{id:'b',name:'Guest',fighter:1,level:0,skin:0}],match:1};Net.self='a';Net.host=true;
 lobby();snap('online-lobby','ABC234');onlineBegin(Net.room);snap('online-match','Online match options');onlinePause();snap('online-pause','Match options');resume();onlineAction('leave');snap('online-leave','Leave match?');resume();game.finish={winner:0,won:true,draw:false};onlineResult();snap('online-result','Return to lobby');
 samples
 `,ctx)
}
module.exports=runMenus;
if(require.main===module){
 const root=path.join(__dirname,'..'),samples=runMenus(root);
 const css=fs.readFileSync(path.join(root,'game/style.css'),'utf8');
 for(const m of css.matchAll(/@import url\("([^"]+)"\);/g))assert(fs.existsSync(path.join(root,'game',m[1])),m[1]);
 console.log('Menu script loading and '+samples.length+' screen/dialog smoke checks passed.');
}
