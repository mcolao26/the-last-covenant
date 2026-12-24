const fs=require('node:fs'),vm=require('node:vm');
const ctx=vm.createContext({console,sound(){},music(){}})
for(let src of ['data','combat'])vm.runInContext(fs.readFileSync(__dirname+'/game/'+src+'.js','utf8'),ctx)
vm.runInContext(`
for(let i=0;i<16;i++){
 const g=makeMatch(0,i%10,[i,(i+1)%16,(i+8)%16,(i+10)%16],[7,6,4,7],{...baseRules,time:3,items:1,rate:2});
 let count=0;for(let t=0;t<18000&&!g.finish;t++){
 step(g,cpu(g,g.p[0]));if(g.cin?.t===55)count++;
 if(g.p.some(f=>!Number.isFinite(f.x+f.y+f.dmg+f.meter)))throw Error('nan')
 }
 console.log(i,g.t/60,g.finish?.winner,count,g.p.map(f=>Math.round(f.total)),g.p.map(f=>f.lives))
}
`,ctx)
