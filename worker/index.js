// Private room membership and authoritative host relay. The Site controls access;
// the room's unguessable per-player token controls every room operation.
const ALPH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const codeGen=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>ALPH[b%32]).join('');
const tokenGen=()=>crypto.randomUUID().replaceAll('-','');
const reply=(x,status=200)=>Response.json(x,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const fail=(s,status=400)=>reply({error:s},status);
const bounded=(x,a,b,def)=>Number.isFinite(+x)?Math.max(a,Math.min(b,Math.round(+x))):def;
const nameClean=x=>String(x||'Champion').replace(/[\x00-\x1f\x7f<>]/g,'').trim().slice(0,18)||'Champion';
const settings=x=>({stage:bounded(x?.stage,0,9,0),lives:bounded(x?.lives,1,5,3),time:bounded(x?.time,1,10,5),cpus:bounded(x?.cpus,0,3,0),difficulty:bounded(x?.difficulty,1,10,5),hazards:x?.hazards===0?0:1,items:x?.items===0?0:1,rate:[0,.5,1,1.5,2].includes(x?.rate)?x.rate:1});
const player=(b,host=false)=>({id:tokenGen().slice(0,12),token:tokenGen(),name:nameClean(b.name),fighter:bounded(b.fighter,0,15,0),skin:bounded(b.skin,0,3,0),ready:false,host});
const publicRoom=(r,seen,now)=>({code:r.code,phase:r.phase,match:r.match,settings:r.settings,players:r.players.map(({token,...p})=>({...p,connected:now-(seen[p.id]||0)<15000})),lineup:r.lineup});
const access=(r,t)=>r.players.find(p=>p.token===t);
const response=(r,p,peers,now,extra={})=>reply({room:publicRoom(r,Object.fromEntries(peers.map(q=>[q.player,q.seen])),now),self:p.id,token:extra.token,...extra});
async function getRow(db,code){return db.prepare('SELECT * FROM covenant_rooms WHERE code=?').bind(code).first()}
async function peersOf(db,code){return (await db.prepare('SELECT * FROM covenant_relay WHERE code=?').bind(code).all()).results}
async function pulse(db,code,id,mid,seq,data,now){
 return db.prepare('INSERT INTO covenant_relay(code,player,mid,seq,data,seen) VALUES(?,?,?,?,?,?) ON CONFLICT(code,player) DO UPDATE SET mid=excluded.mid,seq=excluded.seq,data=excluded.data,seen=excluded.seen WHERE excluded.mid!=covenant_relay.mid OR excluded.seq>=covenant_relay.seq').bind(code,id,mid,seq,data,now).run()
}
function makeLineup(r){const l=r.players.map(p=>({id:p.id,name:p.name,fighter:p.fighter,skin:p.skin,level:0}));let count=Math.min(r.settings.cpus,4-l.length);for(let i=0;i<count;i++){let f=(l[0].fighter+5+i*3)%16;while(l.some(p=>p.fighter===f))f=(f+1)%16;l.push({id:'cpu'+i,name:'CPU '+(i+1),fighter:f,skin:0,level:r.settings.difficulty})}return l}
async function api(req,db){
 if(req.method!=='POST')return fail('POST required',405);
 if(req.headers.get('sec-fetch-site')==='cross-site')return fail('Same-site request required',403);
 if(!req.headers.get('content-type')?.includes('application/json'))return fail('JSON required',415);
 const raw=await req.text();if(raw.length>220000)return fail('Packet too large',413);
 let b;try{b=JSON.parse(raw)}catch{return fail('Invalid packet')}
 if(!b||typeof b!=='object')return fail('Invalid packet');
 const now=Date.now(),a=b.action;
 if(a==='create'){
   const p=player(b,true);
   // Remove expired rooms and their relay packets opportunistically.
   await db.batch([db.prepare('DELETE FROM covenant_relay WHERE code IN (SELECT code FROM covenant_rooms WHERE expires<?)').bind(now),db.prepare('DELETE FROM covenant_rooms WHERE expires<?').bind(now)]);
   for(let n=0;n<7;n++){
     const code=codeGen(),r={code,phase:'lobby',match:'',settings:settings(b.settings),players:[p],lineup:[]};
     const result=await db.prepare('INSERT OR IGNORE INTO covenant_rooms VALUES(?,0,?,?,?)').bind(code,JSON.stringify(r),now,now+7200000).run();
     if(result.meta.changes){await pulse(db,code,p.id,'',0,'{}',now);return response(r,p,[{player:p.id,seen:now}],now,{token:p.token})}
   }
   return fail('Could not create a room. Try again.',503)
 }
 const code=String(b.code||'').toUpperCase();
 if(!/^[A-Z2-9]{6}$/.test(code))return fail('Enter a six-character room code.');
 // Room mutations retry on revisions, so two visitors cannot claim the final seat.
 for(let attempt=0;attempt<8;attempt++){
   const row=await getRow(db,code);
   if(!row||row.expires<now)return fail('Room not found or expired.',404);
   const r=JSON.parse(row.data),host=r.players[0],p=access(r,b.token);
   if(r.phase==='closed')return fail('The host closed this room.',410);
   const peers=await peersOf(db,code);
   const hostSeen=peers.find(q=>q.player===host.id)?.seen||row.created;
   if(now-hostSeen>90000&&p?.id!==host.id)return fail('The host disconnected. Create a new room.',410);
   if(a==='poll'){
     if(!p)return fail('Room membership expired. Join again.',403);
     const mid=r.match,seq=bounded(b.seq,0,2147483647,0);
     // Only host packets may contain snapshots. Guests can publish only their own input.
     const prev=peers.find(q=>q.player===p.id);
     let data=prev?.mid===mid?prev.data:'{}';
     if(r.phase==='match'&&b.mid===mid){
       if(p.host&&b.snapshot&&typeof b.snapshot==='object')data=JSON.stringify({snapshot:b.snapshot,sounds:Array.isArray(b.sounds)?b.sounds.slice(-32):[],track:String(b.track||'').slice(0,20)});
       else if(!p.host&&b.input&&typeof b.input==='object')data=JSON.stringify({input:{mask:bounded(b.input.mask,0,2047,0),press:bounded(b.input.press,0,2047,0),pulse:bounded(b.input.pulse,0,2147483647,0),...(b.input.items==null?{}:{items:bounded(b.input.items,0,Number.MAX_SAFE_INTEGER,0)})}});
     }
     await pulse(db,code,p.id,mid,seq,data,now);
     const live=peers.map(q=>q.player===p.id?{...q,seen:now}:q);
     if(!live.some(q=>q.player===p.id))live.push({player:p.id,seen:now});
     const extra={};
     if(r.phase==='match'){
       if(p.host)extra.inputs=peers.filter(q=>q.player!==p.id&&q.mid===mid&&r.players.some(m=>m.id===q.player)).map(q=>({id:q.player,seen:now-q.seen,seq:q.seq,...JSON.parse(q.data)}));
       else{const h=peers.find(q=>q.player===host.id&&q.mid===mid);if(h){extra.hostAge=now-h.seen;if(h.seq!==b.last)Object.assign(extra,{snapshotSeq:h.seq,...JSON.parse(h.data)})}}
     }
     return response(r,p,live,now,extra)
   }
   let member=p,extra={};
   if(a==='join'){
     if(r.phase!=='lobby')return fail('This match is already in progress. Wait for the lobby.',409);
     if(p)return response(r,p,peers,now,{token:p.token});
     r.players=r.players.filter(q=>q.host||now-(peers.find(s=>s.player===q.id)?.seen||0)<90000);
     if(r.players.length>=4)return fail('Room is full (4 players).',409);
     member=player(b);r.players.push(member);extra.token=member.token;
   }else{
     if(!p)return fail('Room membership expired. Join again.',403);
     if(a==='leave'){
       if(p.host)r.phase='closed';
       else r.players=r.players.filter(q=>q.id!==p.id);
     }else if(a==='pick'||a==='ready'){
       if(r.phase!=='lobby')return fail('Wait for the lobby.',409);
       if(a==='pick'){p.fighter=bounded(b.fighter,0,15,p.fighter);p.skin=bounded(b.skin,0,3,p.skin);p.ready=false}
       else p.ready=!!b.ready;
     }else if(a==='settings'){
       if(!p.host)return fail('Only the host can change match rules.',403);
       if(r.phase!=='lobby')return fail('Wait for the lobby.',409);
       r.settings=settings(b.settings);r.players.forEach(q=>q.ready=false)
     }else if(a==='start'){
       if(!p.host)return fail('Only the host can start.',403);
       if(r.phase!=='lobby'||r.players.length<2||r.players.some(q=>!q.ready||(!q.host&&now-(peers.find(s=>s.player===q.id)?.seen||0)>15000)))return fail('At least two connected players must be ready.',409);
       r.phase='match';r.match=tokenGen();r.lineup=makeLineup(r);
     }else if(a==='lobby'){
       if(!p.host)return fail('Only the host can return to the lobby.',403);
       r.phase='lobby';r.match='';r.lineup=[];r.players.forEach(q=>q.ready=false);
     }else return fail('Unknown room action');
   }
   const update=await db.prepare('UPDATE covenant_rooms SET data=?,rev=rev+1,expires=? WHERE code=? AND rev=?').bind(JSON.stringify(r),now+7200000,code,row.rev).run();
   if(!update.meta.changes)continue;
   if(a==='join')await pulse(db,code,member.id,'',0,'{}',now);
   if(a==='leave')await db.prepare('DELETE FROM covenant_relay WHERE code=? AND player=?').bind(code,member.id).run();
   return response(r,member,[...peers,{player:member.id,seen:now}],now,extra);
 }
 return fail('Room changed. Try again.',409)
}
export default {async fetch(request,env){
 const url=new URL(request.url);
 if(url.pathname==='/api/room'){
  try{return await api(request,env.DB)}catch(e){console.error('Room operation failed',e?.message);return fail('Online service is temporarily unavailable. Try again.',503)}
 }
 if(env.ASSETS)return env.ASSETS.fetch(request);
 return new Response('Not found',{status:404})
}};
