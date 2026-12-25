import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createServer} from 'node:http';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {createWriteStream} from 'node:fs';
import path from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';

const [rootArg='dist/client',browserArg,outputArg='dist/arena-review',...options]=process.argv.slice(2);
const desktop=options.includes('--desktop');
const root=path.resolve(rootArg);
const output=path.resolve(outputArg);
const browser=browserArg||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp',
 '.woff2':'font/woff2','.ttf':'font/ttf','.png':'image/png','.svg':'image/svg+xml'};
const server=createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost');
 const file=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname)));
 try {
  if(!file.startsWith(root+path.sep))throw new Error('Outside client');
  const data=await readFile(file);
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]??'application/octet-stream'});
  res.end(data);
 }catch{
  res.writeHead(404);
  res.end();
 }
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
await mkdir(output,{recursive:true});
const profile=path.join(output,'profile-'+process.pid);
const browserLog=createWriteStream(path.join(output,'browser.log'));
const browserEnv={...process.env};
if(desktop)delete browserEnv.ELECTRON_RUN_AS_NODE;
const proc=spawn(browser,[
 '--headless','--no-first-run','--no-default-browser-check','--remote-debugging-port=0',
 '--disable-background-networking','--disable-background-timer-throttling',
 '--user-data-dir='+profile,'about:blank'
],{windowsHide:true,env:browserEnv,stdio:['ignore','ignore','pipe']});
proc.stderr.pipe(browserLog);
let socket;
try{
 let port;
 for(let i=0;i<100&&!port;i++){
  if(proc.exitCode!==null)throw new Error('Browser exited before opening DevTools');
  try{[port]=(await readFile(path.join(profile,'DevToolsActivePort'),'utf8')).split(/\r?\n/)}
  catch{await delay(150)}
 }
 assert(port,'DevTools port');
 const devtools='http://127.0.0.1:'+port;
 const timeout=AbortSignal.timeout(5000);
 let tab;
 if(desktop){
  const tabs=await fetch(devtools+'/json/list',{signal:timeout}).then(r=>r.json());
  tab=tabs.find(t=>t.url.startsWith('covenant:'))??tabs.find(t=>t.type==='page');
 }else{
  tab=await fetch(devtools+'/json/new?about:blank',{method:'PUT',signal:timeout}).then(r=>r.json());
 }
 assert(tab?.webSocketDebuggerUrl,'Review tab opened');
 socket=new WebSocket(tab.webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{
  socket.addEventListener('open',resolve,{once:true});
  socket.addEventListener('error',reject,{once:true});
 });
 let id=0;
 const pending=new Map(),errors=[];
 socket.addEventListener('message',event=>{
  const reply=JSON.parse(event.data);
  if(reply.method==='Runtime.exceptionThrown')errors.push(reply.params.exceptionDetails.text);
  const replyHandler=pending.get(reply.id);
  if(replyHandler){pending.delete(reply.id);replyHandler(reply)}
 });
 const send=(method,params={})=>new Promise((resolve,reject)=>{
  const command=++id;
  const timeout=setTimeout(()=>reject(new Error('Browser command timed out: '+method)),15000);
  pending.set(command,reply=>{
   clearTimeout(timeout);
   if(reply.error)reject(new Error(reply.error.message));
   else resolve(reply.result);
  });
  socket.send(JSON.stringify({id,method,params}));
 });
 async function evaluate(fn,arg){
  const result=await send('Runtime.evaluate',{expression:'('+fn.toString()+')('+JSON.stringify(arg)+')',
   awaitPromise:true,returnByValue:true});
  if(result.exceptionDetails)throw new Error(result.exceptionDetails.exception?.description??result.exceptionDetails.text);
  return result.result.value;
 }
 await send('Runtime.enable');
 await send('Page.enable');
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:810,deviceScaleFactor:1,mobile:false});
 async function waitForClient(){
  for(let i=0;i<100;i++){
   const result=await send('Runtime.evaluate',{expression:"document.readyState==='complete'&&typeof makeMatch==='function'"});
   if(result.result.value)return;
   await delay(100);
  }
  const status=await send('Runtime.evaluate',{expression:"[location.origin,document.readyState,document.title]",returnByValue:true});
  assert.fail('Packaged client failed to load '+JSON.stringify(status.result.value)+' '+errors.join(', '));
 }
 // Let Electron finish the shell's initial navigation before refreshing it.
 if(desktop)await waitForClient();
 await send('Page.addScriptToEvaluateOnNewDocument',{source:
  "const nativeRaf=window.requestAnimationFrame.bind(window);"+
  "window.requestAnimationFrame=fn=>fn.name==='frame'?0:nativeRaf(fn);"
 });
 if(desktop)await send('Page.reload');
 else await send('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/'});
 await waitForClient();
 const benchmark=[];
 for(let stageId=0;stageId<10;stageId++){
  const frameResult=await evaluate(async stageId=>{
   prefs.sound=false;prefs.motion=1;prefs.shake=0;
   stage=stageId;mode=0;ids=[1,8,4,14];lv=[0,0,0,0];
   rules={...baseRules,hazards:1,items:0,team:1,time:0,lives:0};
   begin();
   window.reviewMatch=game;
   draw(game);
   await Promise.all(Object.values(art).map(a=>a.decode()));
   await document.fonts.ready;
   return {stage:game.stage,team:game.p.map(f=>f.team)};
  },stageId);
  assert.equal(frameResult.stage,stageId);
  assert.deepEqual(frameResult.team,[0,1,0,1]);
  for(const phase of ['opening','warning','transition','settled']){
   const frame=await evaluate(phase=>{
    const g=window.reviewMatch,s=arenas[g.stage].shift;
    const time=phase==='opening'?120:!s?1600:phase==='warning'?s.at-70:
     phase==='transition'?s.at+Math.floor((s.duration??120)*.52):s.at+(s.duration??120)+120;
    for(let i=0;i<time+500&&g.t<time;i++)step(g,[{},{},{},{}]);
    const active=g.plats.flatMap((p,i)=>p.key!=null?[i]:[]);
    const targets=[0,active.length-1,Math.floor(active.length/2),1];
    for(const [i,f] of g.p.entries()){
     const ground=active[targets[i]],p=g.plats[ground];
     const x=p.x+p.w*(i%2?.62:.37);
     Object.assign(f,{x,y:surfaceY(p,x),ground,vx:0,vy:0,ledge:0,face:i%2?-1:1,ifr:0});
    }
    for(let i=0;i<50;i++)matchZoom(g);
    Net.self='seat-0';
    Net.room={lineup:g.p.map(f=>({id:'seat-'+f.i,name:'Player '+(f.i+1),skin:0}))};
    const guest=unpack(JSON.parse(JSON.stringify(pack(g))));
    const matching=['plats','callout','callT','weather','warn'].every(key=>
     JSON.stringify(guest[key])===JSON.stringify(g[key]));
    Net.room=null;
    draw(guest);
    return {tick:g.t,target:time,matching,zoom:cameraZoom,surfaces:active.length};
   },phase);
   assert.equal(frame.tick,frame.target,'Simulation advanced to the capture tick');
   assert(frame.matching,'Authoritative guest geometry and warning');
   if(!options.includes('--benchmark-only')){
    const shot=await send('Page.captureScreenshot',{format:'png',fromSurface:true});
    await writeFile(path.join(output,'a'+stageId+'-'+phase+'.png'),Buffer.from(shot.data,'base64'));
   }
  }
  const result=await evaluate(async()=>{
   const g=window.reviewMatch,s=arenas[g.stage].shift;
   g.t=s?.at??1620;terrain(g);
   const costs=[],intervals=[];
   let previous;
   for(let i=0;i<90;i++){
    const now=await new Promise(resolve=>nativeRaf(resolve));
    g.t++;terrain(g);world(g);
    const start=performance.now();
    draw(g);
    if(i>=15){costs.push(performance.now()-start);intervals.push(now-previous)}
    previous=now;
   }
   const percentile=(sample,p)=>[...sample].sort((a,b)=>a-b)[Math.ceil(sample.length*p)-1];
   return {arena:arenas[g.stage].name,drawMedian:percentile(costs,.5),drawP95:percentile(costs,.95),
    frameMedian:percentile(intervals,.5),frameP95:percentile(intervals,.95)};
  });
  console.log(result);
  benchmark.push(result);
 }
 const access=await evaluate(()=>{
  mode=4;stage=4;ids=[3,9];lv=[0,0];
  rules={...baseRules,hazards:0,items:0};
  begin();
  const g=game;
  g.intro=0;
  const x=g.p[0].x;
  const before=JSON.stringify(g.plats);
  for(let i=0;i<12;i++)step(g,[{x:1},{}]);
  g.t=2700;terrain(g);world(g);
  prefs.motion=0;
  draw(g);
  return {same:JSON.stringify(g.plats)===before,zoom:matchZoom(g),
   training:g.train&&g.p[0].x>x,warning:g.warn};
 });
 assert.deepEqual(access,{same:true,zoom:1,training:true,warning:null});
 await send('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
 const size=await evaluate(()=>[innerWidth,innerHeight,canvas.getBoundingClientRect().width]);
 assert.deepEqual(size,[1280,720,1280]);
 assert.deepEqual(errors,[]);
 await writeFile(path.join(output,'performance.json'),JSON.stringify(benchmark,null,2));
}finally{
 socket?.close();
 proc.kill();
 server.closeAllConnections();
 server.close();
}
