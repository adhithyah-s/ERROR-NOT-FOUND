import http from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import worker from './dist/server/index.js';
const db=new DatabaseSync(process.env.FEST_DB||'campus.sqlite');
const DB={prepare(sql){const stmt=db.prepare(sql);function bind(...args){return {bind,run:()=>({meta:stmt.run(...args)}),first:()=>stmt.get(...args),all:()=>({results:stmt.all(...args)})}}return bind()}};
http.createServer(async(req,res)=>{try{const chunks=[];for await(const part of req)chunks.push(part);
const r=await worker.fetch(new Request('http://localhost'+req.url,{method:req.method,headers:req.headers,body:chunks.length?Buffer.concat(chunks):undefined}),{DB:{prepare(sql){const p=DB.prepare(sql);return {...p,run:async()=>p.run()}}}});
res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()))}catch{res.writeHead(500);res.end('Request failed')}}).listen(4173,()=>console.log('Campus Press: http://localhost:4173'));
