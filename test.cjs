// Headless tests. Run with node test.cjs from the repository.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let seed=7689047;
const ctx=vm.createContext({assert,console,sound(){},music(){},rnd:()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)});
for(const src of ['data','combat'])vm.runInContext(fs.readFileSync(__dirname+'/game/'+src+'.js','utf8'),ctx);
vm.runInContext(`
Math.random=rnd;
const test=(id=0,opts={})=>{const g=makeMatch(0,1,[id,7],[0,5],{...baseRules,...opts});g.intro=0;return g};
const once=(g,c={})=>{step(g,c);for(const f of g.p)assert(Number.isFinite(f.x+f.y+f.meter+f.dmg+f.vx+f.vy))};
{
 let g=test(),[f,b]=g.p;
 once(g,{jump:true});assert(f.vy<0);once(g);once(g,{jump:true});assert.equal(f.jumps,2);
 once(g);once(g,{jump:true});assert.equal(f.jumps,2);
 g=test();[f,b]=g.p;
 charge(g,f,.01);assert.equal(f.meter,.01);
 assert(harm(g,f,b,10,1));assert(b.dmg>0);assert(f.meter>3);
 assert.equal(b.meter,0);assert.equal(f.total,b.dmg);
 b.ifr=0;b.parry=4;assert(!harm(g,f,b,10,1));assert.equal(b.meter,3);
 charge(g,f,100);assert.equal(f.meter,100);
 knockout(g,f);assert.equal(f.lives,2);assert.equal(f.meter,75);assert.equal(f.score,-1)
 g=test(4,{rate:0});charge(g,g.p[0],100);assert.equal(g.p[0].meter,0);
 g=test(1,{type:1});[f,b]=g.p;harm(g,f,b,9,1);knockout(g,b);assert.equal(f.score,1);assert.equal(b.score,0);assert.equal(b.lives,3);
 g.clock=1;once(g);g.stop=0;once(g);assert(g.finish.won);
 g=test(1,{type:2});g.clock=1;once(g);assert(g.sudden);once(g);assert(!g.finish);assert.equal(g.p[0].dmg,300);
 g=makeMatch(0,2,[0,1,2,3],[0,4,4,4],{...baseRules,team:1});assert.equal(enemies(g,g.p[0]).length,2);g.rules.friendly=1;assert.equal(enemies(g,g.p[0]).length,3);
 console.log('Controls, damage, parry, charge, KO, timed score, sudden death and teams passed.');
}
for(const r of roster){
 for(let m=0;m<4;m++){
  let g=test(r.id),f=g.p[0];
  once(g,{special:true,x:m===1?1:0,y:[0,0,-1,1][m]});assert.equal(f.specialName,r.moves[m]);
  if(m===2)assert(f.vy<0);
  for(let j=0;j<132;j++)once(g)
 }
 let g=test(r.id);g.p[0].meter=100;once(g,{ult:true});assert(g.cin);assert.equal(g.p[0].meter,0);
 for(let j=0;j<215;j++)once(g);assert(!g.cin)
}
console.log('All 64 directional specials and 16 ultimates executed.');
for(let i=0;i<4;i++){
 let g=makeMatch(3,bossArena[i],[i,bossKit[i]],[0,6],{...baseRules},i);
 for(let t=0;t<650&&!g.finish;t++)once(g,cpu(g,g.p[0]));
 let b=g.p[1];b.dmg=345;b.lives=1;g.stop=0;g.cin=null;g.slow=0;once(g);assert(g.finish&&g.finish.won,'boss '+i);
}
console.log('All four boss encounters and boss HP win condition passed.');
for(let i=0;i<10;i++){
 let g=makeMatch(0,i,[i,i+1,(i+9)%16,(i+4)%16],[3,5,7,4],{...baseRules,items:1,time:2,team:i%3});
 for(let j=0;j<18000&&!g.finish;j++)once(g,cpu(g,g.p[0]));
 assert(g.finish);assert(g.p.some(f=>f.total>0));console.log(arenas[i].name,'finished after',Math.floor(g.t/60),'in-game seconds.');
}
`,ctx);
