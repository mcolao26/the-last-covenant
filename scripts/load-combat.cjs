// Load the exact same fighter scripts and engine as the browser.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
module.exports=function loadCombat(ctx){
 const game=path.join(__dirname,'..','game');
 const html=fs.readFileSync(path.join(game,'index.html'),'utf8');
 const scripts=Array.from(html.matchAll(/<script defer src="([^"]+)"><\/script>/g),m=>m[1]);
 const end=scripts.indexOf('combat.js');
 if(end<0)throw Error('Missing combat.js in game/index.html');
 for(const src of scripts.slice(0,end+1))vm.runInContext(fs.readFileSync(path.join(game,src),'utf8'),ctx,{filename:src});
};
