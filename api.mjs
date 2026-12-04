const tables=[
 {name:'Make Twenty-One',suit:'♠',rule:'Add the three card values. Choose the missing value that brings their total to 21.'},
 {name:'Sequence Club',suit:'♦',rule:'Read the four numbers and choose the next number in the pattern.'},
 {name:'Suit Counter',suit:'♣',rule:'Count the hearts in the row and choose the matching number.'}
];
export const schema="CREATE TABLE IF NOT EXISTS players (token TEXT PRIMARY KEY,name TEXT UNIQUE COLLATE NOCASE,chips INTEGER DEFAULT 500,seat INTEGER,expires INTEGER,answer INTEGER,round TEXT)";
const json=(data,status=200,headers={})=>Response.json(data,{status,headers:{'Cache-Control':'no-store',...headers}});
export async function api(request,db){
const path=new URL(request.url).pathname.slice(5),token=request.headers.get('cookie')?.match(/(?:^|; )player=([\w-]+)/)?.[1]||'',now=Date.now();
const query=(sql,...args)=>db.prepare(sql).bind(...args);
const me=await query('SELECT name,chips,seat,expires FROM players WHERE token=?',token).first();
if(path==='state') {
const counts=(await query('SELECT seat,count(*) n FROM players WHERE expires>? GROUP BY seat',now).all()).results;
return json({me:me?{...me,seat:me.expires>now?me.seat:null}:null,tables:tables.map((t,i)=>({...t,open:6-(counts.find(c=>c.seat===i)?.n||0)})),leaders:(await query('SELECT name,chips FROM players ORDER BY chips DESC,name LIMIT 10').all()).results});
}
if(request.method!=='POST')return json({error:'Use POST.'},405);
const b=await request.json();
if(path==='signup'){
if(me)return json({ok:true});
if(typeof b.name!=='string'||!/^[-\p{L}\p{N} _]{2,24}$/u.test(b.name.trim()))return json({error:'Use 2–24 letters, numbers, spaces or dashes.'},400);
const key=crypto.randomUUID();const res=await query('INSERT OR IGNORE INTO players(token,name) VALUES(?,?)',key,b.name.trim()).run();
if(!res.meta.changes)return json({error:'That player name is taken.'},409);
return json({ok:true},200,{'Set-Cookie':'player='+key+'; HttpOnly; SameSite=Strict; Path=/; Max-Age=86400'+(request.url.startsWith('https:')?'; Secure':'')});
}
if(!me)return json({error:'Get a player pass first.'},401);
if(path==='leave'){await query('UPDATE players SET seat=NULL,expires=NULL,round=NULL WHERE token=?',token).run();return json({ok:true})}
if(path==='join'){
if(!Number.isInteger(b.seat)||!tables[b.seat])return json({error:'Unknown table.'},400);
const res=await query('UPDATE players SET seat=?,expires=?,round=NULL WHERE token=? AND (SELECT count(*) FROM players WHERE seat=? AND expires>? AND token<>?)<6',b.seat,now+600000,token,b.seat,now,token).run();
return res.meta.changes?json({ok:true}):json({error:'All six seats are taken.'},409)
}
if(me.seat===null||me.expires<=now)return json({error:'Join a table to play.'},409);
if(path==='round'){
const rand=n=>1+Math.floor(Math.random()*n);let prompt,answer;
if(me.seat===0){let a=rand(6),b=rand(6),c=rand(6);prompt=a+' + '+b+' + '+c+' + ? = 21';answer=21-a-b-c}
else if(me.seat===1){const start=rand(12),step=rand(7);prompt=[0,1,2,3].map(i=>start+i*step).join(' · ')+' · ?';answer=start+4*step}
else{const suits=Array.from({length:9},()=>['♥','♠','♦','♣'][rand(4)-1]);prompt=suits.join(' ');answer=suits.filter(s=>s==='♥').length}
const round=crypto.randomUUID();await query('UPDATE players SET answer=?,round=?,expires=? WHERE token=?',answer,round,now+600000,token).run();
const choices=[answer,answer+1,answer+2];for(let i=2;i>0;i--){const j=rand(i+1)-1;[choices[i],choices[j]]=[choices[j],choices[i]]}return json({prompt,choices,round})
}
if(path==='answer'){const r=await query('UPDATE players SET chips=chips+CASE WHEN answer=? THEN 25 ELSE 0 END,round=NULL WHERE token=? AND round=? RETURNING answer,chips',b.value,token,String(b.round)).first();return r?json({message:r.answer===b.value?'Correct! +25 chips.':'The answer was '+r.answer+'.',chips:r.chips}):json({error:'This round has already closed.'},409)}
return json({error:'Unknown action.'},404)
}
