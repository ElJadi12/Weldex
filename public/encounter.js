// One encounter shared by the class board, the task log and the owner's preview.
const bossMoves = {
 Dragon:['Dragon Pulse','Pulso Dragón','pulse'],
 Fire:['Flamethrower','Lanzallamas','jet'],
 Water:['Water Gun','Pistola Agua','jet'],
 Grass:['Razor Leaf','Hoja Afilada','volley'],
 Electric:['Thunderbolt','Rayo','bolt'],
 Ghost:['Shadow Ball','Bola Sombra','orb'],
 Fighting:['Mach Punch','Ultrapuño','rush'],
 Psychic:['Psybeam','Psicorrayo','pulse'],
 Ice:['Ice Beam','Rayo Hielo','beam'],
 Rock:['Rock Throw','Lanzarrocas','lob'],
 Ground:['Earth Power','Tierra Viva','quake'],
 Steel:['Flash Cannon','Foco Resplandor','beam'],
 Dark:['Dark Pulse','Pulso Umbrío','pulse'],
 Fairy:['Fairy Wind','Viento Feérico','volley'],
 Bug:['Bug Buzz','Zumbido','pulse'],
 Poison:['Sludge Bomb','Bomba Lodo','lob'],
 Flying:['Gust','Tornado','gust'],
 Normal:['Quick Attack','Ataque Rápido','rush']
};

// Keep the HP readout inside the arena so it travels with the floating battle.
function showBossHP(panel,hp){
 const meter=panel.querySelector('.hpGauge');
 const max=Number(meter.getAttribute('aria-valuemax'));
 const current=Math.max(0,Math.min(hp,max));
 const text=current+' / '+max+' HP';
 panel.querySelector('.hpCount').textContent=text;
 meter.setAttribute('aria-valuenow',current);
 meter.setAttribute('aria-valuetext',text);
 meter.dataset.health=current===1||current/max<=.25?'low':current/max<=.5?'mid':'high';
 Array.from(meter.children).forEach((cell,i)=>cell.classList.toggle('filled',i<current));
 panel.classList.toggle('fallen',current===0)
}
function encounter(host,hp,max){
 const panel=node('div','',host);
 panel.className='encounter';
 const hud=node('div','',panel);hud.className='bossHealth';
 const title=node('div','',hud);title.className='hpTitle';
 node('span','Giratina',title);
 const count=node('span','',title);count.className='hpCount';count.setAttribute('aria-live','polite');
 const meter=node('div','',hud);meter.className='hpGauge';
 meter.setAttribute('role','meter');meter.setAttribute('aria-label','Giratina HP');
 meter.setAttribute('aria-valuemin','0');meter.setAttribute('aria-valuemax',max);
 for(let i=0;i<max;i++)node('span','',meter);
 showBossHP(panel,hp);
 const field=node('div','',panel);field.className='duel';
 const ally=node('div','',field);ally.className='duelAlly';
 field.append(giratinaSprite());
 const fx=node('canvas','',field);fx.className='duelFX';
 fx.width=320;fx.height=112;fx.setAttribute('aria-hidden','true');
 const caption=node('div','',panel);caption.className='duelText';caption.setAttribute('role','status');
 setFighter(panel);
 return panel
}
// The original sprites have different amounts of padding. Anchor the visible
// feet to the platform while keeping the full-resolution sprite intact.
const spriteFit=new Map();
function positionFighter(art,name,level){
 if(!spriteFit.has(name)){
  const probe=document.createElement('canvas');
  const w=probe.width=art.naturalWidth||art.width,h=probe.height=art.naturalHeight||art.height;
  const ctx=probe.getContext('2d');ctx.drawImage(art,0,0);
  const pixels=ctx.getImageData(0,0,w,h).data;
  let l=w,r=0,t=h,b=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   if(pixels[(y*w+x)*4+3]<85)continue;
   l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)
  }
  if(b<=t||r<=l)return;
  const scale=Math.max(w,h)/(Math.max(r-l+1,b-t+1))*[.72,.85,.98][level];
  const x=100*scale*((l+r+1)/2-w/2)/Math.max(w,h);
  const y=100*scale*(h-1-b)/Math.max(w,h);
  spriteFit.set(name,'translate('+x+'%,'+y+'%) scale('+-scale+','+scale+')')
 }
 art.style.transform=spriteFit.get(name)
}
function setFighter(panel){
 const level=stage(Number($('total').textContent)),r=roster[family];
 const name=r.names[level],move=bossMoves[r.type][language==='es'?1:0];
 if(panel.dataset.name!==name){
  const art=movingPartner(family,level);
  art.setAttribute('aria-hidden','true');
  art.addEventListener('sprite-ready',()=>positionFighter(art,name,level),{once:true});
  panel.querySelector('.duelAlly').replaceChildren(art)
 }
 Object.assign(panel.dataset,{name,move,type:r.type});
 panel.querySelector('.duelText').textContent=panel.classList.contains('fallen')?
  (language==='es'?'¡Giratina derrotado!':'Giratina defeated!'):name+'  ·  '+move;
}
// Animate only visible cards. Closed dialogs and scrolled-off bosses stay idle.
let lastBattlePaint=-100;
function animateBattles(time,active){
 if(active&&time-lastBattlePaint<75)return;
 lastBattlePaint=time;
 const modal=document.querySelector('dialog[open]');
 for(const panel of document.querySelectorAll('.encounter')){
  if(active){
   if(modal&&!modal.contains(panel))continue;
   const rect=panel.getBoundingClientRect();
   if(!rect.height||rect.top>=innerHeight||rect.bottom<=0)continue
  }
  const ally=panel.querySelector('.duelAlly').firstElementChild;
  ally.pose(time,active,panel.classList.contains('attacking'));
  if(panel.classList.contains('fallen'))continue;
  const critical=panel.querySelector('.hpGauge').dataset.health==='low';
  const enemy=panel.querySelector('.duelEnemy');
  enemy.pose(critical?time*1.45:time,active,critical)
 }
}
function syncFighters(){
 for(const panel of document.querySelectorAll('.encounter:not(.attacking)'))setFighter(panel)
}

// Motion follows a 320 x 112 pixel battlefield. Launch at 160 ms, impact at 740 ms.
function moveFrame(c,type,time,overlay=false){
 const [color,glyph]=elementsFX[type],kind=bossMoves[type][2];
 const stamp=shapes[glyph]||shapes.metal;
 const p=Math.max(0,Math.min(1,(time-160)/580));
 if(!overlay)c.clearRect(0,0,320,112);
 function dot(x,y,size,tint){
  c.fillStyle=tint;c.fillRect(Math.round(x),Math.round(y),size,size)
 }
 function mark(x,y,k=1,tint=color){
  stamp.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]==='#')dot(x+(i-row.length/2)*k,y+(j-stamp.length/2)*k,k,tint)})
 }
 function line(pts,tint,size){
  c.beginPath();c.strokeStyle=tint;c.lineWidth=size;
  pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()
 }
 const x=73+167*p,y=68-17*p;
 c.save();
 c.shadowColor=color;c.shadowBlur=5;
 if(time<160){
  for(let i=0;i<6;i++){const a=i*Math.PI/3+time/160,r=28-time/7;mark(73+Math.cos(a)*r,68+Math.sin(a)*r)}
 }else if(time<740){
  if(type==='Dragon'){
   // Two interwoven streams converge at the point of impact.
   for(let i=24;i>=0;i--){
    const u=p-i*.013;
    if(u<0)continue;
    const twist=u*Math.PI*6-time*.009;
    const spread=Math.sin(Math.PI*u)*13;
    const size=1+Math.floor((24-i)/6);
    const px=73+167*u,py=68-17*u;
    dot(px,py+Math.sin(twist)*spread,size,'#65dfff');
    dot(px,py-Math.sin(twist)*spread,size,'#ffd37d')
   }
   c.shadowBlur=9;
   mark(x,y,4,'#80b5ff');
   mark(x,y,2,'#fffbea')
  }else if(kind==='bolt'||kind==='beam'){
   const path=[[73,68]];
   for(let i=1;i<=18;i++){
    const a=p*i/18;
    path.push([73+167*a,68-17*a+(kind==='bolt'?Math.sin(i*46+Math.floor(time/65))*12:0)])
   }
   line(path,color,8);line(path,'white',3);
   for(let i=0;i<7;i++)mark(x-i*4,y+Math.sin(i*7+time/50)*10)
  }else if(kind==='quake'){
   for(let i=0;i<=Math.floor(p*13);i++){
    const h=8+30*Math.max(0,1-(p*13-i)/3),u=75+i*13,v=99-1.6*i;
    line([[u-6,v],[u,v-h],[u+4,v]],color,4);mark(u,v-h-5,2)
   }
  }else if(kind==='rush'){
   for(let i=0;i<6;i++)line([[x-53,y+i*6-16],[x-6,y+i*6-19]],color,2);
   mark(x,y,4)
  }else if(kind==='pulse'||kind==='gust'){
   for(let i=0;i<5;i++){
    const u=p-i*.08;if(u<0)continue;
    const r=7+u*16;
    c.beginPath();c.strokeStyle=color;c.lineWidth=3;
    c.ellipse(73+167*u,68-17*u,kind==='gust'?r:6,kind==='gust'?5:r,kind==='gust' ? .15 : .1,0,Math.PI*2);c.stroke();
    mark(73+167*u,68-17*u+Math.sin(time/66+i)*r,2)
   }
  }else{
   const n=kind==='volley'?8:kind==='lob'?4:22;
   for(let i=n-1;i>=0;i--){
    const a=p-i*(kind==='lob'?.08:.022);if(a<0)continue;
    const height=kind==='lob'?-145*a*(1-a):kind==='volley'?Math.sin(a*5+i*2)*18:Math.sin(i*7+time/60)*(i*.55);
    const u=73+a*167,v=68-17*a+height;
    mark(u,v,kind==='lob'?4:kind==='volley'?2:i<5?3:2,i%4===0&&kind==='jet'?'#fff9dc':color);
   }
   if(kind==='orb'){dot(x-12,y-12,24,color);dot(x-9,y-9,18,'#492879');mark(x,y,2)}
  }
 }else{
  const f=Math.min(1,(time-740)/490);
  c.globalAlpha=1-f*f;
  for(let i=0;i<16;i++){
   const a=i*Math.PI/8,r=(1-(1-f)**3)*(i%2?37:57);
   mark(240+Math.cos(a)*r,51+Math.sin(a)*r+f*f*13,i%2?1:2,i%3?color:'#fffbe3')
  }
 }
 c.restore()
}
// Draw the last hit on the same 320 x 112 grid as the attack.
// The platform stays fixed as the sprite falls through its surface.
function defeatFrame(ctx,enemy,elapsed){
 const clamp=n=>Math.min(1,Math.max(0,n));
 const ease=n=>n*n*(3-2*n);
 const x=243,y=85;
 const open=ease(clamp((elapsed-100)/380))*(1-ease(clamp((elapsed-1110)/390)));
 const drop=clamp((elapsed-425)/720);
 const recoil=Math.sin(Math.PI*clamp(elapsed/420));
 const radius=51*open;
 ctx.save();
 ctx.imageSmoothingEnabled=false;
 function ring(rx,ry,tint,front=false){
  ctx.beginPath();
  ctx.ellipse(x,y,rx,ry,0,0,front?Math.PI:2*Math.PI);
  ctx.strokeStyle=tint;ctx.lineWidth=2;ctx.stroke()
 }
 if(open>0){
  ctx.shadowColor='#d68aff';ctx.shadowBlur=6;
  ring(radius,8*open,'#a666ff');
  ctx.fillStyle='#160d27';ctx.fill();
  ctx.shadowBlur=0;
  ring(radius*.83,5*open,'#5c398e')
 }
 if(drop<1&&enemy.width){
  ctx.save();
  ctx.beginPath();ctx.rect(0,0,320,y+1);ctx.clip();
  const dx=12*recoil+Math.sin(elapsed*.042)*2*(1-drop);
  const dy=89*drop*drop;
  ctx.translate(Math.round(x+dx),Math.round(y+dy));
  ctx.rotate(.12*recoil-.14*drop);
  ctx.filter='brightness('+(1+1.1*(1-clamp(elapsed/200))-.69*drop)+')';
  ctx.drawImage(enemy,-48,-88,96,96);
  ctx.restore()
 }
 if(open>0){
  ring(radius,8*open,'#e6bbff',true);
  for(let i=0;i<4;i++){
   const a=elapsed/120+i*Math.PI/2;
   ctx.fillStyle='#fff2cc';
   ctx.fillRect(Math.round(x+Math.cos(a)*radius),Math.round(y+Math.sin(a)*open*8),3,2)
  }
 }
 // A staggered burst of gold and violet pixels rises from the closing rift.
 for(let i=0;i<52;i++){
  const birth=270+(i*139)%920;
  const age=(elapsed-birth)/(425+(i*79)%220);
  if(age<=0||age>=1)continue;
  const angle=2.4*i,spread=14+(i*23)%31;
  const px=x+Math.sin(angle)*spread*(.7+age)+Math.sin(age*5+angle)*4;
  const py=y-(50+(i*37)%76)*age+51*age*age;
  const size=age>.72?1:2+i%2;
  ctx.globalAlpha=1-age*age;
  ctx.fillStyle=['#f9d575','#efadff','#aec7ff','#b579ff'][i%4];
  ctx.fillRect(Math.round(px),Math.round(py),size,size);
  if(i%5===0&&age<.66){
   ctx.fillRect(Math.round(px)-2,Math.round(py)+1,7,1);
   ctx.fillRect(Math.round(px)+1,Math.round(py)-2,1,7)
  }
 }
 ctx.restore()
}

// Use the same anticipation, release and recovery for training and real hits.
function attackPose(type,ms,practice=false){
 const kind=bossMoves[type][2];
 const direction=practice?-1:1;
 const clamp=n=>Math.max(0,Math.min(1,n));
 const charge=Math.sin(Math.PI*clamp(ms/320));
 const travel=clamp((ms-160)/580);
 const recovery=1-clamp((ms-740)/340);
 const thrust=Math.sin(Math.PI*travel);
 let x=-9*charge;
 let y=0;
 let angle=-9*charge;
 if(kind==='rush'){
  x+=(practice?24:171)*travel*travel*recovery;
  y=-14*thrust;
  angle+=17*travel*recovery
 }else if(kind==='quake'){
  y=-18*Math.sin(Math.PI*clamp(ms/390));
  x+=6*thrust;
  angle+=8*thrust
 }else if(kind==='lob'||kind==='volley'||kind==='gust'){
  x+=12*thrust;
  y=-20*thrust;
  angle+=15*Math.sin(2*Math.PI*travel)*thrust
 }else{
  const kick=Math.sin(Math.PI*clamp((ms-160)/300));
  x+=15*kick+4*thrust;
  y=-(kind==='pulse'||kind==='orb'?12:5)*thrust;
  angle+=12*kick+4*thrust
 }
 const squash=.13*charge+(kind==='quake' ? .16*Math.sin(Math.PI*clamp((ms-390)/200)):0);
 return 'translate('+direction*x+'%,'+y+'%) rotate('+direction*angle+'deg) scale('+(1+squash)+','+(1-squash)+')'
}

async function playMove(panel,preview=false){
 if(!panel||panel.classList.contains('attacking')||panel.classList.contains('fallen'))return;
 const {name,move,type}=panel.dataset;
 const caption=panel.querySelector('.duelText');
 const fx=panel.querySelector('.duelFX').getContext('2d');
 const dialog=panel.closest('dialog'),rect=panel.getBoundingClientRect();
 const bounds=dialog?.getBoundingClientRect();
 const outside=rect.top<(bounds?.top||0)||rect.bottom>(bounds?.bottom||innerHeight);
 const holder=panel.parentElement;
 const height=panel.offsetHeight;
 if(outside){
  holder.style.setProperty('--duel-space',height+'px');
  const spacer=document.createElement('div');spacer.className='duelSpacer';panel.before(spacer);
  panel.classList.add('floatingDuel')
 }
 panel.classList.add('attacking');
 caption.textContent=langPair(name+' used '+move+'!', '¡'+name+' usó '+move+'!')+(preview?'':'  ·  −1 HP');
 const hp=Number(panel.querySelector('.hpGauge').getAttribute('aria-valuenow'));
 const finalHit=!preview&&hp===1;
 const impact=740,duration=finalHit?impact+1840:1240;
 let landed=false;
 const hit=()=>{
  if(preview||landed)return;
  landed=true;
  showBossHP(panel,hp-1)
 };
 try{
  if(!motion){hit();await new Promise(r=>setTimeout(r,650));return}
  const ally=panel.querySelector('.duelAlly'),enemy=panel.querySelector('.duelEnemy');
  const start=performance.now();
  let victoryShown=false;
  await new Promise(resolve=>{
   let frameId;
   const timer=setTimeout(()=>{cancelAnimationFrame(frameId);resolve()},duration+150);
   function frame(now){
    const t=now-start;
    if(!panel.isConnected||!motion||t>duration||document.hidden){clearTimeout(timer);resolve();return}
    ally.style.transform=attackPose(type,t);
    ally.style.transformOrigin='50% 92%';
    if(t>=impact)hit();
    if(t<impact||!finalHit){
     if(t>=impact){
      const k=Math.max(0,1-(t-impact)/430);
      enemy.style.transform='translateX('+(Math.sin((t-impact)/26)*9*k)+'%)';
      enemy.style.filter='brightness('+(1+k*1.4)+')'
     }
     moveFrame(fx,type,t)
    }else{
     const elapsed=t-impact;
     fx.clearRect(0,0,320,112);
     defeatFrame(fx,enemy,elapsed);
     if(elapsed<490)moveFrame(fx,type,t,true);
     if(!victoryShown&&elapsed>=1145){
      victoryShown=true;
      caption.textContent=langPair('Giratina defeated!', '¡Giratina derrotado!')
     }
    }
    frameId=requestAnimationFrame(frame)
   }
   frameId=requestAnimationFrame(frame)
  })
 }finally{
  // Finish even if the tab was hidden or animations were switched off.
  hit();
  panel.classList.remove('attacking');
  if(outside){
   panel.previousElementSibling?.classList.contains('duelSpacer')&&panel.previousElementSibling.remove();
   panel.classList.remove('floatingDuel');holder.style.removeProperty('--duel-space')
  }
  fx.clearRect(0,0,320,112);
  for(const art of panel.querySelectorAll('.duelAlly,.duelEnemy'))art.removeAttribute('style');
  setFighter(panel)
 }
}
