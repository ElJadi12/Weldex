// Local development adapter for the same /auth and /board handlers as the live app.
import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { createHash, randomBytes } from 'node:crypto';
import { readFileSync, readdirSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('.', import.meta.url)));
mkdirSync('.weldex-local',{recursive:true});
const sql = new DatabaseSync('.weldex-local/weldex.sqlite');
sql.exec('PRAGMA foreign_keys=ON; CREATE TABLE IF NOT EXISTS local_migrations(name TEXT PRIMARY KEY)');
function transaction(fn) {
  sql.exec('BEGIN IMMEDIATE');
  try { const result=fn(); sql.exec('COMMIT'); return result }
  catch(e) { sql.exec('ROLLBACK'); throw e }
}
for (const name of readdirSync('drizzle').filter(n=>n.endsWith('.sql')).sort()) {
  if (!sql.prepare('SELECT name FROM local_migrations WHERE name=?').get(name)) transaction(()=>{
    sql.exec(readFileSync('drizzle/'+name,'utf8'));
    sql.prepare('INSERT INTO local_migrations VALUES(?)').run(name);
  });
}
const db = {
  prepare(text) {
    const statement=sql.prepare(text);
    let params=[];
    return {
      bind(...args){ params=args; return this },
      first(){ return statement.get(...params) },
      all(){ return {results:statement.all(...params)} },
      run(){ return {meta:statement.run(...params)} }
    };
  },
  async batch(items){ return transaction(()=>items.map(item=>item.run())) }
};
const {handle}=await import('./worker/storage.js');
const keys={};
for(const [role,query] of [['OWNER',"SELECT id FROM accounts WHERE login='jadiel'"],['PRESIDENT','SELECT slot FROM class_president WHERE slot=1']]) {
  if(sql.prepare(query).get())continue;
  const code=randomBytes(10).toString('hex').toUpperCase();
  keys[role+'_DIGEST']=createHash('sha256').update(code).digest('hex');
  console.log('Activación local de '+(role==='OWNER'?'Jadiel':'presidente')+' — '+code);
}
const files=new Map(readdirSync('public',{withFileTypes:true}).filter(f=>f.isFile()).map(f=>['/'+f.name,'public/'+f.name]));
const types={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',svg:'image/svg+xml',txt:'text/plain',xml:'application/xml'};
const origin='http://127.0.0.1:4178';
createServer(async(req,res)=>{
  try{
    if(req.headers.host!=='127.0.0.1:4178'||(req.headers.origin&&req.headers.origin!==origin))return res.writeHead(403).end();
    const path=new URL(req.url,origin).pathname;
    if(path==='/auth'||path==='/board'){
      if(req.method!=='POST')return res.writeHead(405).end();
      const chunks=[];let size=0;
      for await(const part of req){size+=part.length;if(size>220000)return res.writeHead(413).end();chunks.push(part)}
      const request=new Request(origin+path,{method:'POST',headers:req.headers,body:Buffer.concat(chunks)});
      const response=await handle(request,db,keys);
      return res.writeHead(response.status,Object.fromEntries(response.headers)).end(await response.text());
    }
    if(path==='/analyze')return res.writeHead(503,{'Content-Type':'application/json'}).end(JSON.stringify({error:'Photo analysis unavailable'}));
    const file=['/','/aula'].includes(path)?'app/home.html':files.get(path);
    if(!file)return res.writeHead(404).end();
    res.writeHead(200,{'Content-Type':types[file.split('.').pop()]||'application/octet-stream','Cache-Control':'no-store'});
    res.end(readFileSync(file));
  }catch{res.writeHead(500).end()}
}).listen(4178,'127.0.0.1',()=>console.log('Weldex — '+origin));
