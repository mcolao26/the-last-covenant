import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,relative,isAbsolute} from 'node:path';
import worker from '../worker/index.js';
import {localDB} from './db.mjs';
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.mp3':'audio/mpeg','.woff':'font/woff','.svg':'image/svg+xml'};
const root=resolve('game'),DB=localDB(),ASSETS={async fetch(req){try{let path=decodeURIComponent(new URL(req.url).pathname);if(path==='/')path='/index.html';const file=resolve(root,'.'+path);const rel=relative(root,file);if(rel.startsWith('..')||isAbsolute(rel))return new Response('Not found',{status:404});const data=await readFile(file);return new Response(data,{headers:{'Content-Type':mime[extname(file)]||'application/octet-stream','Cache-Control':'no-store'}})}catch{return new Response('Not found',{status:404})}}};
const port=Number(process.env.PORT||process.argv.find((p,i,a)=>a[i-1]==='--port')||5173);
createServer(async(req,res)=>{try{const chunks=[];for await(const c of req)chunks.push(c);const body=Buffer.concat(chunks);const request=new Request('http://'+req.headers.host+req.url,{method:req.method,headers:req.headers,...(body.length?{body}: {})});const response=await worker.fetch(request,{DB,ASSETS});res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()))}catch(e){res.writeHead(500);res.end('Preview error')}}).listen(port,'0.0.0.0',()=>console.log('Covenant listening on '+port));
