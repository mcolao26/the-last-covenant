// Run from any directory. There is no JS dependency in the player.
const vm = require('node:vm'), fs = require('node:fs'), path = require('node:path');
const ctx = vm.createContext({sound(){}, music(){}});
require('../../scripts/load-combat.cjs')(ctx);
const result = vm.runInContext(`(() => {
  const traces=[];
  for (const test of ['run','jump','light','heavy','throw','serpent','recovery','ledge','shift','revelation','tablet','parry','dodge']) {
    const g=makeMatch(0,0,[1,1],[0,0],{...baseRules,items:0,time:0});
    g.intro=0;
    const [a,b]=g.p;
    if (['light','heavy','throw','parry','revelation'].includes(test)) place(g,b,492,true);
    if (test==='serpent') place(g,b,628,true);
    if (test==='ledge') Object.assign(a,{x:160,y:650,ground:-1,recover:true,jumps:2});
    if (test==='revelation') a.meter=100;
    const end=test==='shift'?1920:test==='revelation'?180:test==='tablet'?245:110;
    for(let i=0;i<end;i++){
      let c={},q={};
      if (test==='run') c.x=i<85?1:0;
      if (test==='jump') {c.jump=i===0||i===29; c.x=i<45?1:0;}
      if (test==='light'||test==='parry') c.light=i<48;
      if (test==='parry') q.guard=i<14;
      if (test==='heavy') {c.heavy=i<24;c.y=-1;}
      if (test==='throw') c.grab=i===0;
      if (test==='serpent') c.special=i===0;
      if (test==='recovery') {c.special=i===0||i===42;c.y=-1;c.x=1;}
      if (test==='ledge') c.jump=i===3;
      if (test==='revelation') c.ult=i===0;
      if (test==='tablet'&&i===0) c={special:true,y:1};
      if (test==='dodge'&&i===0) c={guard:true,x:1};
      step(g,[c,q]);
      if (test==='shift' && ![1559,1560,1590,1620,1680,1800,1920].includes(i+1))continue;
      if (test!=='shift' && i>10 && i%5 && i!==end-1)continue;
      traces.push([test,i,g.t,g.stop,g.cin?.t||0,g.shots.length,g.plats.length,
        ...g.p.flatMap(f=>[f.x,f.y,f.vx,f.vy,f.dmg,f.meter,f.shield,f.stun,f.ifr,f.cool,f.ledge,f.jumps,+f.recover,f.ground])].join(','));
    }
  }
  return traces.join('\\n')+'\\n';
})()`,ctx);
fs.writeFileSync(path.join(__dirname,'../Assets/Tests/EditMode/baseline.csv'), result);
console.log(result.trim().split('\n').length,'JS snapshots');
