import {DatabaseSync} from 'node:sqlite';
import {readFileSync,mkdtempSync,readdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
import {createHash,randomUUID} from 'node:crypto';
import {handle} from '../worker/storage.js';
const file=mkdtempSync(tmpdir()+'/studyquest-test-')+'/test.sqlite';
let sql=new DatabaseSync(file);
for(const file of readdirSync('drizzle').filter(x=>x.endsWith('.sql')).sort())sql.exec(readFileSync('drizzle/'+file,'utf8'));
const db={prepare(query){let params=[];const q=sql.prepare(query);return {bind(...p){params=p;return this},first(){return q.get(...params)},all(){return {results:q.all(...params)}},run(){return {meta:q.run(...params)}}}},async batch(array){return array.map(s=>s.run())}};
const adminCode=randomUUID().toUpperCase(),studentCode=randomUUID().toUpperCase(),password=randomUUID();
const digest=c=>createHash('sha256').update(c).digest('hex');
const presidentCode=randomUUID().toUpperCase();
const env={PRESIDENT_DIGEST:digest(presidentCode),OWNER_DIGEST:digest(adminCode),INVITE_DIGEST:digest(studentCode)};
const jadiel={},friend={},other={};
async function req(who,op,args={},status=200){
 const path=['ranking','history','arrivals','setPresident','read','add','edit','remove','check'].includes(op)?'board':'auth';
 const r=await handle(new Request('https://test.local/'+path,{method:'POST',headers:{'content-type':'application/json','x-account':who.id||'',cookie:who.cookie||'','x-sq-session':who.legacy||''},body:JSON.stringify({op,...args})}),db,env);
 const res=await r.json();assert.equal(r.status,status,op+' '+res.error);
 assert.equal(res.session,undefined);
 const set=r.headers.get('set-cookie');
 if(set){
  assert.match(set,/; Path=\/; Secure; HttpOnly; SameSite=Lax; Max-Age=/);
  assert(set.endsWith(op==='logout'?'Max-Age=0':'Max-Age=2592000'));
  who.cookie=op==='logout'?'':set.split(';')[0]
 }
 if(op==='me'&&r.ok)who.id=res.id;
 return res
}
assert((await req(jadiel,'status')).setup);
await req(friend,'activate',{name:'Jadiel',password,activation:studentCode},403);
await req(friend,'register',{name:'Tester',password},403);
await req(jadiel,'activate',{name:'Jadiel',password,activation:adminCode});await req(jadiel,'me');
await req(other,'activate',{name:'Jadiel',password,activation:adminCode},409);
const task={title:'Task',subject:'English',due:'2027-01-10',rank:'Medium'};
const {createdId:id}=await req(jadiel,'add',task);
for(const [who,name] of [[friend,'Tester'],[other,'Other']]){
 const {ticket,code}=await req(who,'begin',{name});
 assert.match(code,/^\d{6}$/);
 await req(who,'register',{name,password,ticket,code});await req(who,'me');
 assert.equal((await req(who,'read')).tasks[0].id,id);
 for(const op of ['add','edit','remove'])await req(who,op,{...task,id,version:1},403)
}
await req(friend,'arrivals',{},403);
assert.equal((await req(jadiel,'arrivals')).events.length,2);
await req(friend,'save',{account:friend.id,field:'sq-starter',value:'Dratini'});
for(let i=0;i<2;i++)await req(friend,'check',{id,checked:true,version:1});
assert.equal((await req(friend,'read')).me.points,50);assert.equal((await req(other,'read')).me.points,0);
await req(friend,'logout');await req(friend,'read',{},401);
sql.close();sql=new DatabaseSync(file);
await req(friend,'login',{name:'tester',password});assert.equal((await req(friend,'me')).profile['sq-starter'],'Dratini');
assert.equal((await req(friend,'read')).me.points,50);
await req(jadiel,'edit',{...task,rank:'Hard',id,version:1});
assert.equal((await req(friend,'read')).me.points,100);
await req(friend,'history',{},403);
await req(jadiel,'remove',{id,version:1},409);
await req(jadiel,'remove',{id,version:2});
const audit=(await req(jadiel,'history')).events;
assert.deepEqual(audit.map(e=>e.action),['remove','edit','add']);
assert.equal(audit[1].previous.rank,'Medium');
assert.equal(audit[1].next.rank,'Hard');
assert.deepEqual(audit[0].previous,audit[1].next);
assert.equal((await req(jadiel,'history',{before:audit[1].id})).events.length,1);
assert.equal((await req(friend,'read')).me.points,0);
console.log('OK · 3 accounts, permissions, sync, persistence, XP');

await req(other,'president',{name:'Jadiel',password,activation:presidentCode},403);
await req(other,'president',{name:'Other',password,activation:studentCode},403);
await req(friend,'president',{name:'Tester',password:'wrong-password',activation:presidentCode},401);
await req(friend,'president',{name:'Tester',password,activation:presidentCode});
const promoted=await req(friend,'me');assert(promoted.admin&&!promoted.owner);assert.equal(promoted.profile['sq-starter'],'Dratini');
assert.equal((await req(jadiel,'status')).canClaim,false);
const {events}=await req(friend,'arrivals');
assert.equal(events.length,3);assert.equal(events[0].name,'Tester');assert.equal(events[0].kind,'login');
assert.deepEqual(Object.keys(events[0]).sort(),['id','kind','name','stamp']);
assert.deepEqual((await req(jadiel,'arrivals')).events,events);
await req(friend,'save',{account:friend.id,field:'sq-last-arrival',value:String(events[0].id)});

await req(other,'president',{name:'Other',password,activation:presidentCode},409);
const {createdId:pid}=await req(friend,'add',task);
await req(friend,'edit',{...task,id:pid,version:1,rank:'Hard'});
assert.equal((await req(other,'read')).tasks[0].xp,100);
await req(friend,'check',{id:pid,version:2,checked:true});
assert.equal((await req(friend,'read')).me.points,100);
assert.equal((await req(friend,'read')).members,undefined);
assert.equal((await req(jadiel,'read')).president.name,'Tester');
const revoke={member:friend.id,enabled:false};
await req(other,'setPresident',revoke,403);
await req(friend,'setPresident',revoke,403);
await req(jadiel,'setPresident',revoke);await req(friend,'arrivals',{},403);
await req(friend,'history',{},403);await req(friend,'remove',{id:pid,version:2},403);
await req(jadiel,'setPresident',{...revoke,enabled:true});
await req(friend,'remove',{id:pid,version:2});
assert.equal((await req(friend,'history')).events[0].actor,'Tester');
console.log('OK · history permissions, changes, pagination and attribution');
await req(friend,'logout');
await req(friend,'login',{name:'Tester',password});assert((await req(friend,'me')).admin);
const project={subject:'Art',title:'Museum project',due:'',steps:['Research','Build','Present'],xp:999};
for(const u of [friend,other])await req(u,'add',project,403);
await req(jadiel,'add',{...project,steps:['One']},400);
const {createdId:boss}=await req(jadiel,'add',project);
const editBoss={...project,version:1,id:boss,rank:'Hard'};
for(const u of [friend,other]){
 const q=(await req(u,'read')).tasks.find(t=>t.id===boss);
 assert.equal(q.xp,350);assert.deepEqual(q.steps,project.steps);
 await req(u,'edit',editBoss,403);await req(u,'remove',editBoss,403)
}
const hit={id:boss,version:1,checked:true};
// The publisher plays independently and never counts as a student in the report.
for(const step of [0,1,2])assert.equal((await req(jadiel,'check',{...hit,step})).hit,true);
assert.equal((await req(jadiel,'check',{...hit,step:2})).hit,false);
const ownBoard=await req(jadiel,'read');
assert.equal(ownBoard.me.points,350);
assert.equal((await req(other,'ranking')).entries[0].points,350);
assert.deepEqual(ownBoard.me.steps[boss],[0,1,2]);
assert.equal(ownBoard.members.length,2);
assert(ownBoard.members.every(m=>!m.marks[boss]));
assert.equal((await req(friend,'read')).me.steps[boss],undefined);
await req(jadiel,'check',{...hit,step:1,checked:false});
assert.equal((await req(jadiel,'read')).me.points,0);
assert.deepEqual((await req(jadiel,'read')).me.steps[boss],[0,2]);
assert.deepEqual((await req(friend,'ranking')).entries,[]);
console.log('OK · publisher checklist, independent hits, 350 XP, duplicate and undo');
await req(friend,'check',hit,400);await req(friend,'check',{...hit,step:3},400);
await req(friend,'check',{...hit,step:0});
await req(other,'check',{...hit,step:2});
assert.deepEqual((await req(friend,'read')).me.steps[boss],[0]);
assert.deepEqual((await req(other,'read')).me.steps[boss],[2]);
await req(friend,'check',{...hit,step:1});
assert.equal((await req(friend,'read')).me.points,0);
for(let i=0;i<2;i++)assert.equal((await req(friend,'check',{...hit,step:2})).hit,i===0);
assert.equal((await req(friend,'read')).me.points,350);
assert.equal((await req(other,'read')).me.points,0);
assert.equal((await req(jadiel,'read')).members.filter(m=>m.marks[boss]).length,1);
// Simulate existing accounts at the point when the old bonuses were retired.
const finished='2026-12-14',done=true;
const oldQuests=[{done,finished},{done,finished,batch:'project'},{done,finished,batch:'project'},
 {done,finished:'2026-12-13'},{done:false,finished,batch:'pending'},{done,finished,batch:'pending'}];
await req(jadiel,'save',{account:jadiel.id,field:'studyquest-v1',value:JSON.stringify(oldQuests)});
const {createdId:normal}=await req(jadiel,'add',task);
const ownerTask={id:normal,version:1,checked:true};
await req(jadiel,'check',ownerTask);
await req(jadiel,'check',ownerTask);
const ownerDone=await req(jadiel,'read');
assert.equal(ownerDone.me.points,50);
assert.equal(ownerDone.me.marks[normal],true);
assert(ownerDone.members.every(m=>!m.marks[normal]));
assert.equal((await req(other,'read')).me.marks[normal],undefined);
assert.equal((await req(jadiel,'ranking')).entries.find(e=>e.self).points,50);
await req(jadiel,'check',{...ownerTask,checked:false});
assert.equal((await req(jadiel,'read')).me.points,0);
console.log('OK · owner task, duplicate, independent report, ranking and undo');
await req(friend,'check',{id:normal,version:1,checked:true});
const week=await req(friend,'ranking');
assert.deepEqual(week.entries,[{nick:'Tester',self:true,points:400,rank:1}]);
assert.equal(new Date(week.start).getUTCDay(),1);
assert.equal(new Date(week.start).getUTCHours(),4);
const realNow=Date.now;
try{
 Date.now=()=>week.start+7*86400000;
 assert.deepEqual((await req(other,'ranking')).entries,[]);
}finally{Date.now=realNow}
await req(jadiel,'check',{...hit,step:1});
await req(friend,'check',{id:normal,version:1,checked:false});
assert.deepEqual((await req(other,'ranking')).entries.map(e=>e.rank),[1,1]);
await req(jadiel,'check',{...hit,step:1,checked:false});
await req(friend,'check',{id:normal,version:1,checked:true});
console.log('OK · weekly ranking, ties, reset and undo');
assert.equal((await req(friend,'me')).profile['sq-earned-xp'],'0');
sql.exec("DELETE FROM progress WHERE field='sq-earned-xp'");
assert.equal((await req(jadiel,'me')).profile['sq-earned-xp'],'40');
assert.equal((await req(other,'me')).profile['sq-earned-xp'],'0');
assert.equal((await req(friend,'me')).profile['sq-earned-xp'],'30');
await req(friend,'save',{account:friend.id,field:'sq-earned-xp',value:'999'},400);
await req(jadiel,'remove',{id:normal,version:1});
assert.equal((await req(friend,'me')).profile['sq-earned-xp'],'30');
console.log('OK · existing credit frozen once, incomplete projects excluded, new bonuses disabled');
await req(friend,'check',{...hit,step:0,checked:false});
assert.equal((await req(friend,'read')).me.points,0);
await req(friend,'check',{...hit,step:0});
await req(jadiel,'edit',{...editBoss,title:'Art exhibition'});
sql.close();sql=new DatabaseSync(file);
assert.equal((await req(friend,'read')).me.points,350);
assert.deepEqual((await req(other,'read')).me.steps[boss],[2]);
assert.deepEqual((await req(jadiel,'read')).me.steps[boss],[0,2]);
await req(jadiel,'remove',{id:boss,version:2});
assert.equal((await req(friend,'read')).me.points,0);
assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM boss_steps').get().n,0);
console.log('OK · independent HP, 350 XP exactly once, persistence, undo and owner permissions');
sql.close();sql=new DatabaseSync(':memory:');
for(const file of readdirSync('drizzle').filter(x=>x.endsWith('.sql')).sort())sql.exec(readFileSync('drizzle/'+file,'utf8'));
const newcomer={};await req(newcomer,'president',{name:'ClassLead',password,activation:presidentCode});
assert((await req(newcomer,'me')).admin);await req(newcomer,'add',task);
assert.equal((await req(newcomer,'status')).setup,true);
console.log('OK · new & existing president, one-time activation, regular login, permissions, revoke/restore');

const tester={};
await req(tester,'begin',{name:'Jadiel'},409);
const nick='Nube27',a=await req(tester,'begin',{name:nick});
await req(tester,'register',{name:'Otro',password,...a},403);
await req(tester,'register',{name:nick,password,...a,code:'000000'},403);
sql.prepare('UPDATE signup_tickets SET expires=0').run();
await req(tester,'register',{name:nick,password,...a},403);
const b=await req(tester,'begin',{name:nick});
await req(tester,'register',{name:nick,password,...b});
await req(tester,'register',{name:nick,password,...b},403);
await req(tester,'login',{name:nick,password:randomUUID()},401);
assert.equal((await req(newcomer,'arrivals')).events.length,1);
await req(tester,'login',{name:nick,password});
assert.equal((await req(newcomer,'arrivals')).events.length,2);
sql.prepare('UPDATE class_arrivals SET stamp=0').run();
assert.equal((await req(newcomer,'arrivals')).events.length,0);
console.log('OK · one-time signup, expiry, login history, admin revocation and privacy');

const savedTime=Date.now,dayMs=86400000,base=savedTime();
try{
 const reopened={cookie:tester.cookie};
 assert((await req(reopened,'status')).hasSession);
 Date.now=()=>base+29*dayMs;
 assert.equal((await req(reopened,'me')).name,nick);
 Date.now=()=>base+40*dayMs;
 await req(reopened,'read');
 const previous={cookie:reopened.cookie};
 await req(reopened,'logout',{account:reopened.id});
 assert(!reopened.cookie);
 await req(previous,'me',{},401);
 const oldTab={legacy:newcomer.cookie.split('=')[1]};
 Date.now=()=>base+dayMs;
 assert((await req(oldTab,'me')).admin);
 assert(oldTab.cookie);
 Date.now=()=>base+32*dayMs;
 await req(oldTab,'me',{},401);
}finally{Date.now=savedTime}
console.log('OK · reopen, renewal, revocation, migration and expiration');
