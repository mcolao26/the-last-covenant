// Optional desktop art tooling. Run from this directory with playwright-core on NODE_PATH.
const {chromium}=require('playwright-core');
const {readFileSync,writeFileSync,mkdirSync}=require('node:fs');
const {createServer}=require('node:http');
const {readFile}=require('node:fs/promises');
const path=require('node:path');
const assert=require('node:assert/strict');
const gameDir=path.resolve(__dirname,'../..',process.argv.includes('--built')?'dist/client':'game');
const reviewDir=path.resolve(__dirname,'../../docs/red-sea-crossing/refinement');

async function exportSheets(page){
  for(const name of ['terrain','sea','bluff']){
    const source=readFileSync(path.join(__dirname,name+'.png'));
    const url=await page.evaluate(async data=>{
      const sheet=new Image();
      sheet.src='data:image/png;base64,'+data.png;
      await sheet.decode();
      const c=document.createElement('canvas');
      c.width=sheet.naturalWidth;
      c.height=sheet.naturalHeight;
      if(c.width!==1536||c.height!==1024)throw Error('Check atlas coordinates');
      const scale=data.scale;
      c.width*=scale;
      c.height*=scale;
      const ctx=c.getContext('2d');
      ctx.imageSmoothingQuality='high';
      ctx.drawImage(sheet,0,0,c.width,c.height);
      return c.toDataURL('image/webp',.91);
    },{png:source.toString('base64'),scale:name==='bluff'?.5:.75});
    assert(url.startsWith('data:image/webp;base64,'));
    const bytes=Buffer.from(url.split(',')[1],'base64');
    writeFileSync(path.join(gameDir,'art/red-sea-crossing',name+'.webp'),bytes);
    console.log(name,bytes.length);
  }
}

async function review(page){
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  // Serve the real game locally without requiring a running backend.
  await page.route('**/*',route=>{
    const url=new URL(route.request().url());
    const file=path.resolve(gameDir,'.'+(url.pathname==='/'?'/index.html':url.pathname));
    if(url.origin!=='https://game.test'||!file.startsWith(gameDir+path.sep))return route.abort();
    return route.fulfill({path:file});
  });
  // Drive the 60 Hz simulation explicitly so the screenshot never races the next frame.
  await page.addInitScript(()=>{
    const raf=window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn);
  });
  await page.goto('https://game.test/');
  await page.evaluate(async()=>{
    prefs.sound=false;
    ids=[1,8];
    begin();
    await Promise.all(Object.values(art).map(a=>a.decode()));
    await document.fonts.ready;
  });
  const capture=name=>process.argv.includes('--check')?null:
    page.screenshot({path:path.join(reviewDir,name+'.png')});
  for(const [name,tick] of Object.entries({crossing:120,warning:1500,fracture:1560,breakers:1732,crest:1800,dawn:1920})){
    const result=await page.evaluate(tick=>{
      while(game.t<tick&&!game.finish){
        step(game,[{},{}]);
        matchZoom(game);
      }
      draw(game);
      return [game.t,game.plats.map(p=>p.key),game.p.map(f=>[f.x,f.y]),cameraZoom];
    },tick);
    assert.equal(result[0],tick);
    const keys=tick<1560?['floor',0,1,2]:['floor','pinnacle','channel',tick<1620?1:'remnant',2];
    assert.deepEqual(result[1],keys);
    console.log(name,...result);
    await capture(name);
  }
  await page.evaluate(()=>{
    begin();
    while(game.t<109){
      const t=game.t;
      step(game,[{x:t>56&&t<85?1:0,jump:t===80,special:t===91},
        {x:t>56&&t<98?-1:0,jump:t===91,light:t===103}]);
    }
    draw(game);
  });
  assert(await page.evaluate(()=>game.p.every(f=>Number.isFinite(f.y))));
  await capture('combat');
  const guest=await page.evaluate(()=>{
    const g=makeMatch(0,0,[1,8,6,14],[0,0,0,0],baseRules);
    g.intro=0;g.t=1820;terrain(g);world(g);
    for(const [i,index] of [1,0,4,3].entries()){
      const p=g.plats[index];
      Object.assign(g.p[i],{x:p.x+p.w/2,y:surfaceY(p,p.x+p.w/2),ground:index});
    }
    Net.room={lineup:g.p.map((f,i)=>({id:'seat-'+i,name:'P'+(i+1),skin:0}))};
    Net.self='seat-0';
    const packet=JSON.parse(JSON.stringify(pack(g)));
    const snapshot=unpack(packet);
    draw(snapshot);
    Net.room=null;
    return [snapshot.p.length,snapshot.plats.map(p=>p.key)];
  });
  assert.deepEqual(guest,[4,['floor','pinnacle','channel','remnant',2]]);
  await capture('four-player');
  await checkFrames(page);
  assert.deepEqual(errors,[]);
}

async function checkFrames(page){
  const results=await page.evaluate(async()=>{
    // Check the exact changes of footing and the reduced-motion render independently.
    const g=makeMatch(0,0,[1,8],[0,0],baseRules);
    g.intro=0;
    function render(t){
      g.t=t;
      terrain(g);
      world(g);
      draw(g);
      return g.plats.map(p=>p.key);
    }
    const frames=[1259,1260,1559,1560,1619,1620,1920].map(render);
    g.p[0].x=-150;
    g.p[0].y=-130;
    g.p[0].ground=-1;
    render(1799);
    for(let i=0;i<60;i++)matchZoom(g);
    const wide=cameraZoom;
    const still=makeMatch(0,0,[1,8],[0,0],{...baseRules,hazards:0});
    prefs.motion=0;
    function scenery(t){
      still.t=t;
      terrain(still);
      stagePaint(still,matchZoom(still));
      paintGround(still);
      return canvas.toDataURL();
    }
    const frozen=scenery(120)===scenery(1820);
    const unchanged=still.plats.map(p=>p.key);
    render(1600);
    const reduced=matchZoom(g);
    prefs.motion=1;
    // Measure delivered frame intervals including the browser's presentation cadence.
    const intervals=[];
    g.p[0].x=390;
    g.p[0].y=550;
    let last;
    for(let i=0;i<165;i++){
      const now=await new Promise(resolve=>requestAnimationFrame(resolve));
      if(i>=15)intervals.push(now-last);
      last=now;
      render(1680+i);
    }
    intervals.sort((a,b)=>a-b);
    return {frames,wide,frozen,unchanged,reduced,median:intervals[75],p95:intervals[142]};
  });
  console.log(results);
  assert.deepEqual(results.frames.map(keys=>keys.length),[4,4,4,5,5,5,5]);
  assert.equal(results.frames[4][3],1);
  assert.equal(results.frames[5][3],'remnant');
  assert(results.wide>=.77&&results.wide<.771);
  assert(results.frozen);
  assert.deepEqual(results.unchanged,['floor',0,1,2]);
  assert.equal(results.reduced,1);
  await page.setViewportSize({width:1280,height:720});
  const size=await page.locator('#field').boundingBox();
  assert.equal(size.width,1280);
  assert.equal(size.height,720);
}

async function live(page){
  // The regular game loop and CPU remain active for this test.
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.webp':'image/webp',
              '.woff':'font/woff','.mp3':'audio/mpeg','.svg':'image/svg+xml'};
  const server=createServer(async(req,res)=>{
    const url=new URL(req.url,'http://localhost');
    const file=path.resolve(gameDir,'.'+(url.pathname==='/'?'/index.html':url.pathname));
    try{
      if(!file.startsWith(gameDir+path.sep))throw Error('Invalid path');
      const data=await readFile(file);
      res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});
      res.end(data);
    }catch{res.writeHead(404);res.end()}
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  try{
    const url='http://127.0.0.1:'+server.address().port+'/';
    console.log('Playing',url);
    await page.goto(url);
    await page.evaluate(async()=>{
      prefs.sound=false;
      ids=[1,8];
      await Promise.all(Object.values(art).map(a=>a.decode()));
      begin();
    });
    await page.waitForFunction(()=>game.t>=45);
    await page.keyboard.down('KeyD');
    await page.waitForFunction(()=>game.t>=68);
    await page.keyboard.press('Space');
    await page.waitForFunction(()=>game.t>=82);
    await page.keyboard.up('KeyD');
    await page.keyboard.press('KeyL');
    await page.waitForFunction(()=>game.t>=85);
    if(!process.argv.includes('--check'))await page.screenshot({path:path.join(reviewDir,'live.png')});
    const timing=await page.evaluate(async()=>{
      const ticks=game.t, intervals=[];
      const start=performance.now();
      let last=await new Promise(r=>requestAnimationFrame(r));
      while(last-start<4600){
        const now=await new Promise(r=>requestAnimationFrame(r));
        intervals.push(now-last);
        last=now;
      }
      intervals.sort((a,b)=>a-b);
      return {ticks:game.t-ticks,frames:intervals.length,
        median:intervals[Math.floor(intervals.length*.5)],p95:intervals[Math.floor(intervals.length*.95)],
        overBudget:intervals.filter(n=>n>16.8).length};
    });
    console.log('Live gameplay',timing);
    assert(timing.ticks>0);
    await page.evaluate(()=>{
      const g=game=makeMatch(0,0,[1,8,6,14],[0,4,4,4],baseRules);
      g.intro=0;
      g.t=1259;
      g.clock-=g.t;
    });
    await page.waitForFunction(()=>game.t>=1560);
    await page.keyboard.down('KeyD');
    await page.waitForFunction(()=>game.t>=1610);
    await page.keyboard.up('KeyD');
    await page.keyboard.press('Space');
    await page.waitForFunction(()=>game.t>=1732);
    if(!process.argv.includes('--check'))await page.screenshot({path:path.join(reviewDir,'live-return.png')});
    await page.waitForFunction(()=>game.t>=1920);
    assert(await page.evaluate(()=>game.plats.some(p=>p.key==='remnant')));
    console.log('Live four-player match reached the settled flood.');
    assert.deepEqual(errors,[]);
  }finally{server.close()}
}

(async()=>{
  mkdirSync(reviewDir,{recursive:true});
  const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':'chrome',headless:true});
  console.log(browser.version());
  try{
    const page=await browser.newPage({viewport:{width:1440,height:810},deviceScaleFactor:1});
    if(process.argv.includes('--export'))await exportSheets(page);
    else if(process.argv.includes('--live'))await live(page);
    else await review(page);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
