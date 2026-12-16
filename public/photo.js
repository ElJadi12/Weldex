const rewards={Easy:25,Medium:50,Hard:100};
function splitXP(rank,n){
 const total=rewards[rank];
 return Array.from({length:n},(_,i)=>Math.floor(total/n)+(i<total%n?1:0))
}
let url,plan;
$('photo').onchange=()=>{
 if(url)URL.revokeObjectURL(url);
 $('plan').hidden=true;$('notice').textContent='';
 const file=$('photo').files[0];$('preview').hidden=!file;
 if(file){url=URL.createObjectURL(file);$('preview').src=url}
};
function updateXP(){
 const rank=$('rank').value;
 $('rankIcon').replaceChildren(orb(rank),tr('Difficulty'));
 splitXP(rank,plan.steps.length).forEach((xp,i)=>$('label'+i).textContent=tr('Step')+' '+(i+1)+'  ·  +'+xp+' XP');
 $('accept').textContent=tr('Add missions')+' · '+rewards[rank]+' '+tr('XP available');
}
$('rank').onchange=updateXP;
function review(p,demo=false){
 plan=p;$('plan').hidden=false;
 $('notice').textContent=demo?tr('Example only · No photo analyzed'):tr('GPT estimate · Review before saving');
 $('title').value=p.title;$('rank').value=p.difficulty;
 $('summary').textContent=p.subject+' · '+tr('About')+' '+p.minutes+' min';
 $('why').textContent=p.reason;$('steps').replaceChildren();
 p.steps.forEach((step,i)=>{
 const label=document.createElement('label'),span=document.createElement('span'),input=document.createElement('input');
 span.id='label'+i;input.required=true;input.value=step;input.id='step'+i;
 label.append(span,input);$('steps').append(label)
 });updateXP()
}
$('demo').onclick=()=>review({subject:tr('Literature'),title:tr('Baroque poetry essay'),minutes:90,difficulty:'Hard',reason:tr('You need to interpret two poems and support a claim with evidence.'),steps:[tr('Choose two poems and mark key lines'),tr('Write a thesis about Baroque imagery'),tr('Draft the essay using both poems'),tr('Check citations and proofread')]},true);
$('scan').onclick=async()=>{
 if(!$('photo').files.length){$('notice').textContent=tr('Choose a photo first.');return}
 if(!/^https?:$/.test(location.protocol)){$('notice').textContent=tr('Open the server version to analyze photos. Try example works here.');return}
 $('plan').hidden=true;$('notice').textContent=tr('Reading your assignment…');
 const busy=v=>['scan','demo','photo'].forEach(id=>$(id).disabled=v);busy(true);
 try{
 const img=$('preview');await img.decode();
 const c=document.createElement('canvas'),scale=Math.min(1,1800/Math.max(img.naturalWidth,img.naturalHeight));
 c.width=img.naturalWidth*scale;c.height=img.naturalHeight*scale;
 const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);
 const body=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',0.88));
 const r=await fetch('/analyze',{method:'POST',headers:{'Content-Type':'image/jpeg','X-Study-Language':language,'X-Quest-Code':$('code').value.trim()},body});
 const result=await r.json();
 if(!r.ok)$('notice').textContent=tr(result.error);else review(result)
 }catch{$('notice').textContent=tr('Check your photo format and server connection.')}finally{busy(false)}
};
$('plan').onsubmit=e=>{
 e.preventDefault();
 const rank=$('rank').value,title=$('title').value.trim(),names=plan.steps.map((_,i)=>$('step'+i).value.trim());
 if(!title||names.includes(''))return;
 const group=title+' · '+plan.subject+' · '+rank+' · ~'+plan.minutes+' min total';
 const batch=Date.now().toString();
 splitXP(rank,names.length).forEach((xp,i)=>quests.push({batch,subject:plan.subject,created:localDay(),name:names[i],group,rank,xp,due:$('date').value,done:false}));
 save();render();$('plan').reset();$('photo').value='';$('photo').onchange();$('notice').textContent=tr('Missions added. Complete each one to earn XP.');$('camera').close();$('quests').scrollIntoView()
};
$('bossForm').onsubmit=async e=>{
 e.preventDefault();
 const button=$('postBoss'),error=$('bossError'),form=e.currentTarget;
 if(button.disabled||!account.owner)return;
 const subject=chosenSubject($('bossSubject')),title=$('bossName').value.trim(),steps=$('bossSteps').value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
 if(!subject||!title||steps.length<2||steps.length>12||steps.some(step=>step.length>320)){
  error.textContent=langPair('Select a subject and enter a title and 2–12 steps (320 characters each).','Elige una materia y escribe el título y entre 2 y 12 pasos de hasta 320 caracteres cada uno.');return
 }
 button.disabled=true;error.textContent=langPair('Publishing…','Publicando…');
 try{
  const result=await api({op:'add',subject,title,steps,due:$('bossDue').value});
  form.reset();error.textContent='';$('battle').close();
  if(!$('classRoom').open)$('classRoom').showModal();
  await refreshBoard(true);
  const card=Array.from($('boardList').children).find(c=>c.dataset.taskId===result.createdId);
  if(card){
   const ok=node('strong',langPair('✓ Published to the class','✓ Publicado para todo el curso'),card);
   ok.className='savedNote';ok.setAttribute('role','status');card.prepend(ok);
   card.scrollIntoView({block:'start'})
  }
 }catch(e){error.textContent=langPair('Could not publish. Check your connection and try again.','No se pudo publicar. Revisa la conexión y vuelve a intentarlo.')}
 finally{button.disabled=false}
};
