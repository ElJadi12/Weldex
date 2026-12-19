// Existing StudyQuest logins are separate from the hosting platform's audience gate.
const encoder=new TextEncoder()
const hex=bytes=>Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('')
const token=()=>hex(crypto.getRandomValues(new Uint8Array(32)))
const hash=async text=>hex(await crypto.subtle.digest('SHA-256',encoder.encode(text)))
async function derive(password,salt){
 let bytes=encoder.encode(password);
 for(let i=0;i<6;i++){
  const key=await crypto.subtle.importKey('raw',bytes,'PBKDF2',false,['deriveBits']);
  bytes=await crypto.subtle.deriveBits({name:'PBKDF2',iterations:100000,hash:'SHA-256',salt:encoder.encode(salt+':'+i)},key,256)
 }
 return hex(bytes)
}
function equal(a,b){let diff=a.length^b.length;for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);return diff===0}
const fail=(error,status=400)=>reply({error},status);
const reply=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'private, no-store'}});
const WEEK=7*86400000, SIGNUP_TTL=300000;
const SESSION_TTL=30*86400000;
const SESSION_COOKIE='__Host-weldex';
function sessionReply(data,key){
 const res=reply(data);
 res.headers.set('Set-Cookie',SESSION_COOKIE+'='+key+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+(key?SESSION_TTL/1000:0));
 return res
}
const BOSS_XP=350;
const xp={Easy:25,Medium:50,Hard:100};
const valid=(x,n)=>typeof x==='string'&&x.trim()&&x.length<=n;
const asDay=t=>new Date(t-14400000).toISOString().slice(0,10);
// Freeze previously earned bonuses before any checks or edits. The unique
// progress key makes this a one-time credit, including for offline classmates.
const freezeEarnedXP=`
 INSERT OR IGNORE INTO progress(account_id,field,value)
 WITH pending AS (
  SELECT id,login FROM accounts a WHERE NOT EXISTS (
   SELECT 1 FROM progress WHERE account_id=a.id AND field='sq-earned-xp'
  )
 ), done(uid,day) AS (
  SELECT c.account_id,c.day FROM completions c
  JOIN pending a ON a.id=c.account_id JOIN assignments t ON t.id=c.task_id
  WHERE t.steps IS NULL AND a.login<>'jadiel'
  UNION ALL
  SELECT b.account_id,date(max(b.stamp)/1000,'unixepoch','-4 hours') FROM boss_steps b
  JOIN pending a ON a.id=b.account_id JOIN assignments t ON t.id=b.task_id
  WHERE t.steps IS NOT NULL AND a.login<>'jadiel'
  GROUP BY b.account_id,b.task_id HAVING count(*)=json_array_length(t.steps)
  UNION ALL
  SELECT p.account_id,max(json_extract(j.value,'$.finished'))
  FROM progress p JOIN pending a ON a.id=p.account_id,
   json_each(CASE WHEN p.field='studyquest-v1' AND json_valid(p.value) THEN p.value ELSE '[]' END) j
  WHERE a.login='jadiel' AND p.field='studyquest-v1' AND j.type='object'
  GROUP BY p.account_id,coalesce(nullif(json_extract(j.value,'$.batch'),''),
   nullif(json_extract(j.value,'$.group'),''),j.key)
  HAVING min(coalesce(json_extract(j.value,'$.done'),0))=1
 ), bonuses AS (
  SELECT uid,day,CASE count(*) WHEN 1 THEN 10 WHEN 2 THEN 30 ELSE 60 END AS xp
  FROM done WHERE day IS NOT NULL AND day<>'' GROUP BY uid,day
 )
 SELECT p.id,'sq-earned-xp',CAST(coalesce(sum(b.xp),0) AS TEXT)
 FROM pending p LEFT JOIN bonuses b ON b.uid=p.id GROUP BY p.id`;
export async function handle(request,db,env){
 try{
 const path=new URL(request.url).pathname;
 if(request.method!=='POST'||request.headers.get('content-type')!=='application/json')return fail('invalid',405);
 if(request.headers.get('sec-fetch-site')==='cross-site')return fail('denied',403);
 if(Number(request.headers.get('content-length'))>220000)return fail('invalid',413);
 const raw=await request.text();if(raw.length>210000)return fail('invalid',413);
 const data=JSON.parse(raw),{op,name,password,field,value,account,id,version,subject,title,due,rank,checked}=data;
 const now=Date.now(),stmt=(sql,...params)=>params.length?db.prepare(sql).bind(...params):db.prepare(sql);
 const one=(...args)=>stmt(...args).first(),rows=async(...args)=>(await stmt(...args).all()).results;
 
 const cookie=(request.headers.get('cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(SESSION_COOKIE+'='));
 const sessionKey=cookie?.slice(SESSION_COOKIE.length+1)||request.headers.get('X-SQ-Session')||'';
 const sid=await hash(sessionKey);
 if(path==='/auth'){
 if(op==='status'){
 const pending=!(await one("SELECT id FROM accounts WHERE login='jadiel'"));
 return reply({hasSession:!!sessionKey,setup:pending,canClaim:!await one('SELECT slot FROM class_president WHERE slot=1')})
 }
 if(op==='logout'){
  if(account&&await one('SELECT id FROM sessions WHERE id=? AND account_id<>?',sid,account))return fail('expired',401);
  await stmt('DELETE FROM sessions WHERE id=?',sid).run();
  return sessionReply({ok:true},'')
 }
 if(op==='begin'){
 if(typeof name!=='string'||!/^[a-z0-9_]{3,24}$/i.test(name))return fail('invalid');
 const login=name.toLowerCase();
 if(login==='jadiel')return fail('taken',409);
 const bucket=await hash('signup/'+(request.headers.get('cf-connecting-ip')||'unknown'));
 const attempts=await one('INSERT INTO auth_limits(id,tries,until) VALUES(?,1,?) ON CONFLICT(id) DO UPDATE SET tries=CASE WHEN until<=? THEN 1 ELSE tries+1 END, until=CASE WHEN until<=? THEN ? ELSE until END RETURNING tries',bucket,now+60000,now,now,now+60000);
 if(attempts.tries>60)return fail('limit',429);
 if(await one('SELECT id FROM accounts WHERE login=?',login))return fail('taken',409);
 const ticket=token(),code=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000);
 const expires=now+SIGNUP_TTL;
 await db.batch([
  stmt('DELETE FROM signup_tickets WHERE expires<=?',now),
  stmt('INSERT INTO signup_tickets(id,login,proof,expires) VALUES(?,?,?,?)',ticket,login,await hash(ticket+':'+code),expires)
 ]);
 return reply({ticket,code,expires})
 }
 if(['activate','login','register','president'].includes(op)){
 if(typeof name!=='string'||!/^[a-z0-9_]{3,24}$/i.test(name)||typeof password!=='string'||password.length<8||password.length>128)return fail('invalid');
 const login=name.toLowerCase(),owner=login==='jadiel',claim=op==='president';
 if(claim&&owner)return fail('reserved',403);
 if(op==='activate'&&!owner)return fail('denied',403);
 if(op==='register'&&owner)return fail('taken',409);
 if(op==='activate'&&password.length<12)return fail('weak');

 const bucket=await hash((request.headers.get('cf-connecting-ip')||'local')+'/'+login);
 const attempts=await one('INSERT INTO auth_limits(id,tries,until) VALUES(?,1,?) ON CONFLICT(id) DO UPDATE SET tries=CASE WHEN until<=? THEN 1 ELSE tries+1 END, until=CASE WHEN until<=? THEN ? ELSE until END RETURNING tries',bucket,now+60000,now,now,now+60000);
 if(attempts.tries>8)return fail('limit',429);
 if(op==='register'){
 const {ticket,code}=data;
 if(typeof ticket!=='string'||ticket.length!==64||typeof code!=='string'||!/^\d{6}$/.test(code))return fail('ticket',403);
 const used=await stmt('DELETE FROM signup_tickets WHERE id=? AND login=? AND proof=? AND expires>?',ticket,login,await hash(ticket+':'+code),now).run();
 if(!used.meta.changes)return fail('ticket',403)
 }else if(op!=='login'){
 const code=typeof data.activation==='string'?data.activation.trim().toUpperCase():'';
 const expected=claim?env.PRESIDENT_DIGEST:env.OWNER_DIGEST;
 if(claim&&await one('SELECT slot FROM class_president WHERE slot=1'))return fail('redeemed',409);
 if(!expected||!equal(await hash(code),expected))return fail(claim?'badPresidentCode':'activation',403);
 }
 const user=await one('SELECT * FROM accounts WHERE login=?',login);
 if(user&&op!=='login'&&!claim)return fail(owner?'already':'taken',409);
 const uid=user?.id||crypto.randomUUID();
 const salt=user?.salt||token(),verifier=await derive(password,salt);
 if(claim){
  if(user&&!equal(verifier,user.verifier))return fail('denied',401);
  // D1 batch is atomic. A second simultaneous activation cannot leave an orphan account.
  const writes=[];
  if(!user)writes.push(stmt('INSERT INTO accounts(id,login,name,salt,verifier,created) VALUES(?,?,?,?,?,?)',uid,login,name,salt,verifier,now));
  writes.push(stmt('INSERT INTO class_president(slot,account_id,enabled) VALUES(1,?,1)',uid));
  try{await db.batch(writes)}catch(e){
   if(await one('SELECT slot FROM class_president WHERE slot=1'))return fail('redeemed',409);
   if(await one('SELECT id FROM accounts WHERE login=?',login))return fail('taken',409);
   throw e
  }
 }else if(op==='login'){
 if(!user||user.id!==uid||!equal(verifier,user.verifier))return fail('denied',401)
 }else{
 const inserted=await stmt('INSERT OR IGNORE INTO accounts(id,login,name,salt,verifier,created) VALUES(?,?,?,?,?,?)',uid,login,owner?'Jadiel':name,salt,verifier,now).run();
 if(!inserted.meta.changes)return fail('taken',409)
 }
 const session=token();
 const writes=[stmt('DELETE FROM auth_limits WHERE id=? OR until<?',bucket,now),stmt('DELETE FROM sessions WHERE expires<=? OR id=?',now,sid),stmt('INSERT INTO sessions(id,account_id,expires) VALUES(?,?,?)',await hash(session),uid,now+SESSION_TTL),
  stmt('DELETE FROM class_arrivals WHERE stamp<?',now-WEEK)];
 if(!owner&&!claim){
  writes.push(stmt("INSERT INTO class_arrivals(account_id,stamp,kind) SELECT ?,?,? WHERE NOT EXISTS (SELECT 1 FROM class_president WHERE account_id=? AND enabled=1)",uid,now,op,uid));
  writes.push(stmt('DELETE FROM class_arrivals WHERE id <= (SELECT id FROM class_arrivals ORDER BY id DESC LIMIT 1 OFFSET 50)'))
 }
 await db.batch(writes);
 return sessionReply({ok:true},session)
 }
 }
 const who=await one('SELECT a.id,a.name,a.login,p.enabled,credit.value AS carried FROM accounts a LEFT JOIN progress credit ON credit.account_id=a.id AND credit.field=\'sq-earned-xp\' JOIN sessions s ON s.account_id=a.id LEFT JOIN class_president p ON p.account_id=a.id AND p.slot=1 WHERE s.id=? AND s.expires>?',sid,now);
 if(!who)return fail('expired',401);
 // Both activated course administrators have the same classroom capabilities.
 // Authorization follows the account linked to the single enabled seat, never its display name.
 const uid=who.id,admin=who.login==='jadiel'||who.enabled===1;
 const owner=admin; // Existing clients use this flag for full classroom tools.
 if(who.carried==null)await stmt(freezeEarnedXP).run();

 if(path==='/auth'){
 if(op==='me'){
 const profile=Object.fromEntries((await rows('SELECT field,value FROM progress WHERE account_id=?',uid)).map(r=>[r.field,r.value]));
 // Renew only on app entry, never from the background board poll.
 const renewed=await stmt('UPDATE sessions SET expires=? WHERE id=? AND account_id=? AND expires>?',now+SESSION_TTL,sid,uid,now).run();
 if(!renewed.meta.changes)return fail('expired',401);
 return sessionReply({id:uid,name:who.name,admin,owner,profile},sessionKey)
 }
 if(op==='save'){
 // Separate keys prevent progress in one family from overwriting another.
 if(typeof field==='string'&&/^sq-evo-[1-9][0-9]{0,2}$/.test(field)){
  if(account!==uid||!['1','2'].includes(value))return fail('invalid');
  await stmt('INSERT INTO progress(account_id,field,value) VALUES(?,?,?) ON CONFLICT(account_id,field) DO UPDATE SET value=max(progress.value,excluded.value)',uid,field,value).run();
  return reply({ok:true})
 }
 const allowed=['sq-starter','sq-theme','sq-look','sq-layout','sq-language','sq-motion','sq-focus-xp','sq-focus-sessions','sq-focus-duration','sq-focus-minutes'];
 if(field==='sq-layout'&&!['hub','original'].includes(value))return fail('invalid');
 if(field==='sq-look'&&!['classic','arcade','aurora','zen'].includes(value))return fail('invalid');
 if(field==='sq-focus-duration'&&!(/^[1-9]\d{0,3}$/.test(value)&&Number(value)<=1440))return fail('invalid');
 if(field==='sq-focus-minutes'&&!/^\d{1,10}$/.test(value))return fail('invalid');
 if(owner)allowed.push('studyquest-v1');
 if(admin)allowed.push('sq-last-arrival');
 if(account!==uid||!allowed.includes(field)||typeof value!=='string'||value.length>(field==='studyquest-v1'?190000:80))return fail('invalid');
 if(field==='studyquest-v1'&&!Array.isArray(JSON.parse(value)))return fail('invalid');
 await stmt('INSERT INTO progress(account_id,field,value) VALUES(?,?,?) ON CONFLICT(account_id,field) DO UPDATE SET value=excluded.value',uid,field,value).run();
 return reply({ok:true})
 }
 return fail('invalid')
 }
 if(request.headers.get('x-account')!==uid)return fail('expired',401);
 if(op==='ranking'){
  // Monday midnight, Dominican time. Only aggregate classroom XP leaves the server.
  const today=Date.parse(asDay(now)+'T00:00:00-04:00');
  const start=today-((new Date(today).getUTCDay()+6)%7)*86400000;
  const scores=await rows(`WITH earned AS (
   SELECT c.account_id,CASE a.rank WHEN 'Easy' THEN ? WHEN 'Medium' THEN ? WHEN 'Hard' THEN ? ELSE 0 END AS points
   FROM completions c JOIN assignments a ON a.id=c.task_id
   WHERE a.steps IS NULL AND c.day>=? AND c.day<?
   UNION ALL
   SELECT b.account_id,? FROM boss_steps b JOIN assignments a ON a.id=b.task_id
   WHERE a.steps IS NOT NULL GROUP BY b.account_id,b.task_id
   HAVING count(*)=json_array_length(a.steps) AND max(b.stamp)>=? AND max(b.stamp)<?
  ) SELECT a.name AS nick,sum(e.points) AS points,a.id=? AS self
   FROM earned e JOIN accounts a ON a.id=e.account_id GROUP BY a.id
   ORDER BY points DESC,a.name COLLATE NOCASE`,
   xp.Easy,xp.Medium,xp.Hard,asDay(start),asDay(start+WEEK),BOSS_XP,start,start+WEEK,uid);
  let rank=0;
  const entries=scores.map(({nick,points,self},i)=>{
   if(!i||points!==scores[i-1].points)rank=i+1;
   return {nick,points,rank,self:!!self}
  });
  return reply({start,entries})
 }
 if(op==='history'){
  if(!admin)return fail('denied',403);
  const cursor=data.before??Number.MAX_SAFE_INTEGER;
  if(!Number.isSafeInteger(cursor)||cursor<1)return fail('invalid');
  const events=await rows('SELECT * FROM task_history WHERE id<? ORDER BY id DESC LIMIT 21',cursor);
  return reply({more:events.length>20,events:events.slice(0,20).map(e=>({...e,previous:JSON.parse(e.previous),next:JSON.parse(e.next)}))})
 }
 if(op==='arrivals'){
  if(!admin)return fail('denied',403);
  const events=await rows('SELECT e.id,a.name,e.stamp,e.kind FROM class_arrivals e JOIN accounts a ON a.id=e.account_id WHERE e.stamp>=? ORDER BY e.id DESC LIMIT 50',now-WEEK);
  return reply({events})
 }
 if(op==='setPresident'){
  if(!owner)return fail('denied',403);
  if(typeof data.enabled!=='boolean'||typeof data.member!=='string')return fail('invalid');
  const result=await stmt('UPDATE class_president SET enabled=? WHERE slot=1 AND account_id=?',data.enabled?1:0,data.member).run();
  return result.meta.changes?reply({ok:true}):fail('stale',409)
 }
 if(op==='read'){
 const tasks=await rows('SELECT * FROM assignments ORDER BY stamp DESC,id');
 const lookup=new Map();
 for(const q of tasks){
  q.steps=q.steps?JSON.parse(q.steps):null;
  q.xp=q.steps?BOSS_XP:xp[q.rank];lookup.set(q.id,q)
 }
 const roster=owner?await rows("SELECT id,name FROM accounts ORDER BY name"):[who];
 const members=new Map(roster.map(r=>[r.id,{id:r.id,nick:r.name,marks:{},dates:{},extras:{},steps:{},points:0}]));
 const done=owner?await rows('SELECT * FROM completions'):await rows('SELECT * FROM completions WHERE account_id=?',uid);
 for(const r of done){
 const m=members.get(r.account_id);if(!m||!lookup.has(r.task_id)||lookup.get(r.task_id).steps)continue;
 m.marks[r.task_id]=true;m.points+=lookup.get(r.task_id).xp;m.dates[r.task_id]=r.day;m.extras[r.task_id]={starter:r.starter,hour:r.hour}
 }
 // A boss earns XP just once, only when all distinct steps are checked.
 const hits=owner?await rows('SELECT * FROM boss_steps ORDER BY stamp,step_no'):await rows('SELECT * FROM boss_steps WHERE account_id=? ORDER BY stamp,step_no',uid);
 for(const hit of hits){
  const m=members.get(hit.account_id),q=lookup.get(hit.task_id);
  if(!m||!q?.steps)continue;
  const completed=m.steps[q.id]??=[];
  completed.push(hit.step_no);
  if(completed.length===q.steps.length){
   m.marks[q.id]=true;m.points+=q.xp;m.dates[q.id]=asDay(hit.stamp);
   m.extras[q.id]={hour:new Date(hit.stamp-14400000).getUTCHours(),starter:hit.starter}
  }
 }
 const president=owner?await one('SELECT p.account_id AS member,p.enabled,a.name FROM class_president p JOIN accounts a ON a.id=p.account_id WHERE p.slot=1'):undefined;
 return reply({tasks,admin,owner,president,me:members.get(uid),members:owner?[...members.values()].filter(m=>m.id!==uid).map(({nick,points,marks})=>({nick,points,marks})):undefined})
 }
 if(!admin&&op!=='check')return fail('denied',403);
 if(op!=='add'&&(!valid(id,50)||!Number.isSafeInteger(version)))return fail('invalid');

 const existing=op==='add'?null:await one('SELECT * FROM assignments WHERE id=? AND version=?',id,version);
 if(op!=='add'&&!existing)return fail('stale',409);
 const currentSteps=existing?.steps?JSON.parse(existing.steps):null;

 if(op==='check'){
 if(typeof checked!=='boolean')return fail('denied',403);
 if(currentSteps){
  const step=data.step;
  if(!Number.isInteger(step)||step<0||step>=currentSteps.length)return fail('invalid');
  if(checked){
   const result=await stmt("INSERT OR IGNORE INTO boss_steps(account_id,task_id,step_no,stamp,starter) SELECT ?,id,?,?,COALESCE((SELECT value FROM progress WHERE account_id=? AND field='sq-starter'),'Dratini') FROM assignments WHERE id=? AND version=?",uid,step,now,uid,id,version).run()
   return reply({ok:true,hit:result.meta.changes===1})
  }else{
   await stmt('DELETE FROM boss_steps WHERE account_id=? AND task_id=? AND step_no=? AND EXISTS (SELECT 1 FROM assignments WHERE id=? AND version=?)',uid,id,step,id,version).run()
  }
  return reply({ok:true})
 }
 if(data.step!==undefined)return fail('invalid');
 if(checked){
 await stmt("INSERT OR IGNORE INTO completions(account_id,task_id,day,hour,starter) SELECT ?,id,?,?,COALESCE((SELECT value FROM progress WHERE account_id=? AND field='sq-starter'),'Dratini') FROM assignments WHERE id=? AND version=?",uid,asDay(now),new Date(now-14400000).getUTCHours(),uid,id,version).run()
 }else await stmt('DELETE FROM completions WHERE account_id=? AND task_id=?',uid,id).run();
 return reply({ok:true})
 }
 // Record the exact version being replaced in the same transaction.
 const logChange=(task,next)=>{
  const insert='INSERT INTO task_history(task_id,actor,stamp,action,previous,next) ';
  const args=[task,who.name,now,op,existing?JSON.stringify({title:existing.title,subject:existing.subject,due:existing.due,rank:existing.rank,steps:currentSteps}):null,next];
  return existing?stmt(insert+'SELECT ?,?,?,?,?,? FROM assignments WHERE id=? AND version=?',...args,id,version)
                 :stmt(insert+'VALUES(?,?,?,?,?,?)',...args)
 };
 if(op==='remove'){
 const [,result]=await db.batch([logChange(id,null),stmt('DELETE FROM assignments WHERE id=? AND version=?',id,version)]);
 return result.meta.changes?reply({ok:true}):fail('stale',409)
 }
 const steps=data.steps===undefined?currentSteps:data.steps;
 if(op==='edit'&&data.steps!==undefined&&(!currentSteps||!Array.isArray(steps)||steps.length!==currentSteps.length))return fail('invalid');
 if(steps!==null&&(!Array.isArray(steps)||steps.length<2||steps.length>12||!steps.every(v=>valid(v,320))))return fail('invalid');
 const stepText=steps?JSON.stringify(steps.map(v=>v.trim())):null;
 const validDate=(steps&&due==='')||(typeof due==='string'&&/^\d{4}-\d\d-\d\d$/.test(due)&&!isNaN(Date.parse(due))&&new Date(due).toISOString().slice(0,10)===due);
 if(!['add','edit'].includes(op)||!valid(subject,48)||!valid(title,320)||!validDate||(!steps&&!Object.hasOwn(xp,rank)))return fail('invalid');
 const difficulty=steps?'Hard':rank;
 const next=JSON.stringify({title:title.trim(),subject:subject.trim(),due,rank:difficulty,steps:JSON.parse(stepText)});
 if(op==='add'){
 const createdId=crypto.randomUUID();
 await db.batch([stmt('INSERT INTO assignments(id,title,subject,rank,due,created,stamp,steps) VALUES(?,?,?,?,?,?,?,?)',createdId,title.trim(),subject.trim(),difficulty,due,asDay(now),now,stepText),logChange(createdId,next)]);
 return reply({createdId})
 }
 const [,result]=await db.batch([logChange(id,next),stmt('UPDATE assignments SET title=?,subject=?,rank=?,due=?,steps=?,version=version+1 WHERE id=? AND version=?',title.trim(),subject.trim(),difficulty,due,stepText,id,version)]);
 return result.meta.changes?reply({ok:true}):fail('stale',409)
 }catch(e){return fail(e instanceof SyntaxError?'invalid':'server',e instanceof SyntaxError?400:500)}
}
