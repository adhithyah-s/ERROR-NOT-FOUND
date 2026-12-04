import fs from 'node:fs';
const assets={};for(const [name,mime] of [['index.html','text/html'],['era.js','text/javascript'],['ledger.js','text/javascript'],['takeover.js','text/javascript'],['bouncer.js','text/javascript'],['app.js','text/javascript'],['commentator.js','text/javascript'],['interview.js','text/javascript'],['style.css','text/css']])assets[name]=[fs.readFileSync(name,'utf8'),mime];
const profileSeeds = ['owl', 'mom', 'boss', 'spin', 'enemy'];
const bundledPhotos = {};
for (const [index, seed] of profileSeeds.entries()) {
  const file = new URL(`../review-input/${index + 1}.webp`, import.meta.url);
  if (fs.existsSync(file)) {
    bundledPhotos[`https://picsum.photos/seed/sns-${seed}/120`] =
      'data:image/webp;base64,' + fs.readFileSync(file).toString('base64');
  }
}
assets['ledger.js'][0] = assets['ledger.js'][0].replace(
  'const bundledReviewPhotos = {};',
  'const bundledReviewPhotos = ' + JSON.stringify(bundledPhotos) + ';'
);
const source=fs.readFileSync('api.mjs','utf8');
fs.mkdirSync('dist/server',{recursive:true});
fs.writeFileSync('dist/server/index.js',source+'\nconst assets='+JSON.stringify(assets)+`;
let ready;
export default {async fetch(req,env){
const path=new URL(req.url).pathname;
if(path.startsWith('/api/')){ready??=env.DB.prepare(schema).run().catch(e=>{ready=null;throw e});await ready;return api(req,env.DB)}
const asset=assets[path==='/'?'index.html':path.slice(1)];
return asset?new Response(asset[0],{headers:{'Content-Type':asset[1]+'; charset=utf-8'}}):new Response('Unknown page',{status:404})
}};
`);

