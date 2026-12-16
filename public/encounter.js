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
  const art=movingPartner(family,level,true);
  art.setAttribute('aria-hidden','true');
  if(!art.classList.contains('owlBack'))art.addEventListener('sprite-ready',()=>positionFighter(art,name,level),{once:true});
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
 if(!overlay)c.clearRect(0,0,320,112);
 const clamp=n=>Math.max(0,Math.min(1,n));
 const p=clamp((time-160)/580),hit=clamp((time-740)/490);
 const x=73+167*p,y=68-17*p;
 const turn=2*Math.PI,phase=time/100;
 const {sin,cos}=Math;
 const tint=elementsFX[type][0];
 const white='#fffced';
 c.save();
 c.globalAlpha=(time<160 ? .35+.65*time/160:1)*(1-hit**3);
 c.lineJoin='round';
 c.lineCap='round';
 function path(points,color,width=0){
  c.beginPath();
  for(const [u,v] of points)c.lineTo(u,v);
  if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
  else{c.closePath();c.fillStyle=color;c.fill()}
 }
 function oval(u,v,w,h,color,width=0,angle=0){
  c.beginPath();
  c.ellipse(u,v,Math.abs(w),Math.abs(h),angle,0,turn);
  if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
  else{c.fillStyle=color;c.fill()}
 }
 function radial(count,fn){
  for(let i=0;i<count;i++)fn(turn*i/count,i)
 }
 function star(u,v,r,color,points=4,rotation=0){
  const vertices=[];
  radial(points*2,(a,i)=>{
   const size=i%2?r*.32:r;
   vertices.push([u+cos(a+rotation)*size,v+sin(a+rotation)*size])
  });
  path(vertices,color)
 }
 function streak(u,v,angle,length,color,width){
  path([[u,v],[u+cos(angle)*length,v+sin(angle)*length]],color,width)
 }
 function ribbon(color,width,offset){
  const trail=[];
  for(let i=0;i<=36;i++){
   const t=p*i/36;
   trail.push([73+t*167,68-t*17+offset(t)])
  }
  path(trail,color,width)
 }
 function around(u,v,r,fn,count=10){
  radial(count,(a,i)=>fn(u+r*cos(a),v+r*sin(a),a,i))
 }
 if(time<160){
  around(73,68,23*(1-time/160), (u,v)=>star(u,v,3,tint),6);
  c.restore();
  return
 }
 const burst=1-(1-hit)**3;
 const spread=12+32*burst;
 switch(type){
  case 'Dragon': {
   // Twin streams coil around the same axis, crossing in alternating colors.
   for(let i=26;i>=0;i--){
    const t=p-i*.014;
    if(t<0)continue;
    const twist=t*turn*3-phase,dy=sin(twist)*sin(t*Math.PI)*15;
    const r=4-i*.13;
    oval(73+t*167,68-t*17+dy,r,r,'#55cfff');
    oval(73+t*167,68-t*17-dy,r,r,'#ffbf4a')
   }
   star(x,y,16+14*burst,'#6ebaff',6,phase);
   star(x,y,11+8*burst,white,6,-phase);
   if(hit)around(x,y,spread,(u,v,a,i)=>star(u,v,5,i%2?'#ffe08a':'#91ecff',4,a),12);
   break
  }
  case 'Fire': {
   // Rising tongues with a hot core and embers that break off at the tip.
   for(let i=0;i<23;i++){
    const t=p*i/22,u=73+167*t,v=68-17*t+sin(phase*2+i)*3;
    const r=3+9*t+burst*8;
    const top=v-r*(1.4+.65*cos(i*2-phase*3));
    path([[u-r,v],[u+4,top],[u+r,v],[u,v+r]],'#e73e20');
    oval(u,v,r*.82,r*.83,'#ff8d1e')
   }
   ribbon('#fff291',4,t=>sin(t*32-phase*4)*3);
   for(let i=0;i<12;i++){
    const age=(time/450+i*.37)%1;
    streak(x-22*age+sin(i*19)*13,y-40*age,-1.1,5,'#ffda4e',2)
   }
   break
  }
  case 'Water': {
   const wave=t=>sin(t*13-phase*2)*4;
   ribbon('#1474d6',15,wave);ribbon('#44dafa',10,wave);
   ribbon('#ddffff',3,t=>wave(t)-3);
   for(let i=0;i<7;i++){
    const t=(i/7+time/530)%1*p;
    oval(73+167*t,68-17*t+wave(t),3,9,'#dcfbff',1.5,.24)
   }
   radial(15,(a,i)=>{
    const r=(6+burst*37)*(1+.22*sin(i*13));
    oval(x+r*cos(a),y+r*sin(a)+hit*hit*28,5,2.6,i%2?'#67d9ff':white,0,a)
   });
   break
  }
  case 'Grass': {
   for(let i=0;i<7;i++){
    const t=clamp(p*1.32-i*.052);
    if(!t)continue;
    const a=turn*i/7;
    const u=73+167*t+spread*burst*cos(a);
    const v=68-t*17+sin(t*Math.PI)*(i-3)*10+spread*burst*sin(a);
    c.save();c.translate(u,v);c.rotate(phase*2+a);
    path([[-11,0],[-2,-6],[6,-5],[12,0],[0,6]],'#218638');
    path([[-11,0],[-2,-6],[6,-5],[12,0]],'#b4fb4c');
    path([[-10,0],[9,0]],'#ecffae',1.5);c.restore()
   }
   if(hit)for(let i=-1;i<=1;i++)path([[x-24+i*11,y+26],[x+17+i*11,y-25],[x-4+i*11,y+6]],'#e4ff92');
   break
  }
  case 'Electric': {
   const points=[[73,68]];
   for(let i=1;i<=16;i++){
    const t=p*i/16,u=73+t*167,v=68-t*17+(i===16?0:sin(45*i+Math.floor(time/75))*15);
    points.push([u,v]);
    if(i%3===0){
     const sign=i%2?1:-1;
     path([[u,v],[u+8,v+13*sign],[u+3,v+13*sign],[u+16,v+26*sign]],'#ffdf2a',2)
    }
   }
   path(points,'#eb8b05',8);path(points,'#ffed31',5);path(points,white,2);
   if(hit)path([[x+13,0],[x-14,36],[x,33],[x-12,72],[x+24,22],[x+5,26]],'#fffb97');
   star(x,y,12+17*burst,white,8,phase);
   break
  }
  case 'Ghost': {
   for(let i=7;i>=0;i--){
    const r=15-i*1.5+burst*11;
    oval(x-i*6,y+sin(i)*i,r,r,'#582c96')
   }
   oval(x,y,14+burst*10,14+burst*10,'#180c39');
   radial(3,a=>{
    const angle=phase*2+a;
    oval(x+cos(angle)*11,y+sin(angle)*11,10+burst*12,4,'#cf93ff',2,angle+1.5)
   });
   if(hit)oval(x,y,spread,spread*.7,'#9b5af0',3);
   break
  }
  case 'Fighting': {
   const fistX=73+167*p*p;
   for(let i=-2;i<=2;i++)streak(fistX-16,y+i*6,3.04,20+7*(i+2),'#ff9960',2);
   if(hit){star(x,y,spread,'#e84526',11);star(x,y,spread*.78,'#ffdf68',11)}
   c.save();c.translate(fistX,y);c.rotate(-.16);
   path([[-23,-9],[3,-13],[10,-7],[9,10],[-19,11]],'#832337');
   for(let i=0;i<4;i++){
    const v=-11+i*6;
    oval(3,v,9,4,'#8d2231');oval(4,v-1,7,3,'#ff7351');
    streak(6,v-2,0,3,white,1)
   }
   oval(-6,5,5,10,'#ffab68',0,-.7);
   c.restore();break
  }
  case 'Psychic': {
   for(let i=0;i<6;i++){
    const t=p*(i+1)/6;
    oval(73+167*t,68-17*t,6+sin(phase+i)*3,13+6*t,['#fe87db','#a58cff','#83efff'][i%3],2,phase*.55+i*.36)
   }
   const r=17+18*burst;
   path([[x-r,y],[x,y-r*.72],[x+r,y],[x,y+r*.72]],'#ffb9f6');
   oval(x,y,7,9,'#6020a9');oval(x,y,3,6,white);
   if(hit)radial(3,a=>oval(x,y,spread,13,'#f47fdc',2,a+phase));
   break
  }
  case 'Ice': {
   ribbon('#499dec',8,t=>0);ribbon('#e5ffff',3,t=>0);
   for(let i=0;i<5;i++){
    const u=73+167*((i+time/280)%5)/5*p;
    radial(6,a=>streak(u,68-(u-73)*.1,a+phase,7,'#c6ffff',1.5))
   }
   radial(7,(a,i)=>{
    const length=10+burst*(24+8*sin(i));
    c.save();c.translate(x,y);c.rotate(a);
    path([[0,-5],[length*.7,-6],[length,0],[length*.7,6],[0,5]],'#63d6ff');
    path([[0,-5],[length*.7,-6],[length,0],[5,0]],'#edffff');
    c.restore()
   });
   break
  }
  case 'Rock': {
   function stone(u,v,r,a){
    c.save();c.translate(u,v);c.rotate(a);
    path([[-r,0],[-r*.6,-r],[r*.45,-r],[r,-2],[r*.6,r],[-r*.6,r*.7]],'#684331');
    path([[-r,0],[-r*.6,-r],[r*.45,-r],[r,-2],[0,r*.45]],'#b58156');
    path([[-r,0],[-r*.6,-r],[r*.45,-r],[-1,-r*.36]],'#f2cc91');c.restore()
   }
   if(!hit){
    stone(x,y-139*p*(1-p),16,phase);
    for(let i=1;i<4;i++)stone(x-i*11,y-100*p*(1-p)+sin(i*9)*8,6-i,phase+i)
   }else radial(10,(a,i)=>stone(x+cos(a)*spread,y+sin(a)*spread*.8+hit**2*34,4+i%5,a+phase));
   break
  }
  case 'Ground': {
   const crack=[[73,98]];
   for(let i=1;i<=16;i++){
    const u=73+167*i/16;
    if(u>x+1)break;
    const v=98-i+sin(i*14)*5;
    crack.push([u,v]);
    if(i%3===0)path([[u,v],[u+6,v+4],[u-2,v+12]],'#311d1c',3)
   }
   path(crack,'#301919',8);path(crack,'#ffb63e',2);
   for(let i=-2;i<=2;i++){
    const u=x+i*11,base=98-p*15;
    const height=(1-Math.abs(i)*.23)*(18+19*p+burst*28);
    path([[u-8,base],[u-4,base-height],[u+6,base-height*.72],[u+9,base]],'#904723');
    path([[u-8,base],[u-4,base-height],[u+1,base-height*.87],[u,base]],'#ffc266')
   }
   break
  }
  case 'Steel': {
   radial(6,a=>{
    const angle=phase+a;
    streak(73+cos(angle)*17,68+sin(angle)*17,angle,8,'#c9e2ff',4)
   });
   ribbon('#536d91',17,()=>0);ribbon('#c6dbed',12,()=>0);ribbon(white,5,()=>0);
   for(let i=0;i<4;i++){
    const t=p*((i+time/220)%4)/4;
    oval(73+167*t,68-17*t,5,15,'#7897ba',4,.13);
    oval(73+167*t,68-17*t,4,14,white,1,.13)
   }
   star(x,y,20+burst*21,white,4,.4);
   if(hit)around(x,y,spread,(u,v,a)=>streak(u,v,a,13,'#e9ffff',2));
   break
  }
  case 'Dark': {
   for(let i=0;i<6;i++){
    const u=x-18*i,v=y+sin(phase+i)*5,r=18-i*2+burst*12;
    if(u<66)continue;
    const arc=[];
    for(let j=-8;j<=8;j++)arc.push([u+r*cos(j*.18),v+r*sin(j*.18)]);
    path(arc,'#e4519b',8);path(arc,'#1c0c2d',5)
   }
   if(hit)radial(8,a=>{
    c.save();c.translate(x,y);c.rotate(a+phase*.3);
    path([[6,0],[spread,-7],[spread+11,-3],[spread*-0.1,4]],'#2a103e');c.restore()
   });
   break
  }
  case 'Fairy': {
   for(let i=0;i<24;i++){
    const t=p*i/23;
    const u=73+t*167,v=68-t*17+sin(t*10-phase)*14;
    star(u,v,2+i%4,i%2?'#ffabe8':'#fff4a4',4,phase+t);
    oval(u,v+cos(t*12-phase)*12,4,2,'#ffd9ef',0,t*9)
   }
   const r=5+burst*8;
   oval(x-r*.55,y-r*.4,r*.75,r*.75,'#ff94ca');
   oval(x+r*.55,y-r*.4,r*.75,r*.75,'#ff94ca');
   path([[x-r*1.25,y],[x+r*1.25,y],[x,y+r*1.35]],'#ff94ca');
   if(hit)around(x,y,spread,(u,v,a)=>star(u,v,6,white,4,a+phase),7);
   break
  }
  case 'Bug': {
   const buzz=[];
   for(let i=0;i<=92;i++){
    const t=p*i/92;
    buzz.push([73+t*167,68-t*17+sin(i*1.4-phase*4)*(5+6*cos(i*.19))])
   }
   path(buzz,'#31482c',5);path(buzz,'#d1ff52',2);
   for(let i=0;i<4;i++){
    const t=p*(i+1)/4;
    for(const sign of [-1,1])oval(73+167*t,68-17*t+sign*12,11,4+sin(phase*6+i)*2,'#e3ff94',2,sign*.6)
   }
   if(hit)oval(x,y,spread,spread,'#b0ef56',2);
   break
  }
  case 'Poison': {
   const v=y-94*p*(1-p);
   for(let i=0;i<11;i++){
    const r=(11-i)*1.35,u=x-i*5;
    oval(u,v+sin(i+phase)*4,r,r,'#8626ac');
    oval(u-r*.2,v-r*.5,2,2,'#f6aeff')
   }
   if(hit){
    oval(x,86,burst*34,6,'#8324a5');
    radial(13,(a,i)=>{
     const u=x+cos(a)*spread,h=y+sin(a)*spread*.65+hit**2*34;
     oval(u,h,3+i%4,5+i%4,'#bd51cc');oval(u-1,h-2,2,2,'#fcd1ff')
    })
   }
   break
  }
  case 'Flying': {
   for(let i=0;i<10;i++){
    const t=i/9,r=5+23*t+burst*11;
    const u=x+sin(t*6-phase*2)*7,v=y+29-58*t;
    oval(u,v,r,4,i%2?'#9cdfee':white,2,-.12);
    streak(u+cos(phase*4+t)*r,v,-.2,8,'#cbf8fd',2)
   }
   break
  }
  case 'Normal': {
   const lead=73+167*p*p;
   for(let i=-3;i<=3;i++){
    const length=Math.min(lead-45,84-12*Math.abs(i));
    streak(lead-3,y+i*6,3.04,length,i%2?'#ebe7dd':white,2)
   }
   for(let i=0;i<3;i++){
    const u=lead-i*22;
    path([[u-14,y-14],[u,y],[u-14,y+14]],white,3)
   }
   if(hit){
    star(x,y,spread,'#ffd485',9,.22);star(x,y,spread*.74,white,9,.22);
    around(x,y,spread,(u,v,a)=>streak(u,v,a,9,white,2),8)
   }
   break
  }
 }
 c.restore()
}
// Draw the last hit on the same 320 x 112 grid as the attack.
// Ground the defeat at the same 118 x 100 bounds as the living boss.
function defeatFrame(ctx,enemy,elapsed){
 const x=243,y=85,t=elapsed,tau=2*Math.PI;
 const ramp=(a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
 const ease=v=>v*v*(3-2*v);
 const recoil=Math.sin(Math.PI*ramp(0,510));
 const sink=ease(ramp(690,1530)),seal=ease(ramp(1500,1840));
 const open=ease(ramp(180,700))*(1-seal),radius=54*open;
 const image=enemy.querySelector('img');
 ctx.save();ctx.imageSmoothingEnabled=false;
 function line(points,color,width=1){
  ctx.beginPath();for(const [a,b] of points)ctx.lineTo(Math.round(a),Math.round(b));
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()
 }
 function rim(r,color,front=false){
  ctx.beginPath();ctx.ellipse(x,y,r,open*9,0,front?0:Math.PI,front?Math.PI:tau);
  ctx.strokeStyle=color;ctx.lineWidth=2;ctx.stroke()
 }
 // The last impact pushes a wave out from the chest.
 if(t<460){
  const p=ramp(0,460);
  ctx.globalAlpha=1-p;
  for(let i=0;i<16;i++){
   const a=i*tau/16,r=16+p*55;
   line([r,r+13*(1-p)].map(d=>[x+d*Math.cos(a),46+d*Math.sin(a)]),i%2?'#fff1a0':'#e3c9ff',2)
  }
  ctx.globalAlpha=1
 }
 if(open>0){
  const pool=ctx.createRadialGradient(x,y,0,x,y,Math.max(1,radius));
  pool.addColorStop(0,'#07041b');pool.addColorStop(.8,'#351558');pool.addColorStop(1,'#be68ff');
  ctx.fillStyle=pool;ctx.beginPath();ctx.ellipse(x,y,radius,open*9,0,0,tau);ctx.fill();
  ctx.shadowBlur=5;ctx.shadowColor='#bf5eff';rim(radius,'#a560fa');ctx.shadowBlur=0;
  for(let i=0;i<18;i++){
   const a=i*2.4+t*.006,r=(1-(i*.618+t*.0016)%1)*radius;
   ctx.fillStyle=i%2?'#e0a3ff':'#925cfc';
   ctx.fillRect(Math.round(x+r*Math.cos(a)),Math.round(y+.16*r*Math.sin(a)),2,1)
  }
 }
 if(sink<1&&image.complete&&image.naturalWidth){
  ctx.save();ctx.beginPath();ctx.rect(0,0,320,y+1);ctx.clip();
  ctx.translate(Math.round(x+10*recoil+2*Math.sin(t*.047)*(1-sink)),Math.round(y-6*recoil+99*sink));
  ctx.rotate(.1*recoil-.14*sink);
  ctx.filter='brightness('+(1+1.25*(1-ramp(0,290))-.78*sink)+')';
  ctx.drawImage(image,-59,-95,118,100);
  ctx.restore()
 }
 if(open>0){
  // Draw the nearer half of the vortex over the descending sprite.
  for(let i=0;i<3;i++){
   const p=(t*.0016+i/3)%1;
   const z=43*(1-p)*open;
   ctx.globalAlpha=Math.sin(p*Math.PI)*open;
   const pts=[];
   for(let j=0;j<=24;j++){
    const a=j*Math.PI/24;
    pts.push([x+radius*(.75+.18*p)*Math.cos(a),y-z+6*Math.sin(a)+5*Math.cos(a+t*.006)])
   }
   line(pts,i===1?'#ffe39c':'#ddadff',2)
  }
  ctx.globalAlpha=1;rim(radius,'#f0caff',true)
 }
 for(let i=0;i<38;i++){
  const p=ramp(450+i*23,1090+i*23);
  if(!p||p===1)continue;
  const a=i*2.4+5*p,r=(47+i%8)*(1-p);
  const u=Math.round(x+r*Math.cos(a)),v=Math.round(y-(1-p)*(26+i%7*8)+7*Math.sin(a));
  ctx.globalAlpha=Math.sin(p*Math.PI);ctx.fillStyle=['#bd83ff','#ffe79c','#f0ceff'][i%3];
  ctx.fillRect(u,v,2+i%3,3+i%2)
 }
 // The closing portal releases a single shower of gold stars.
 if(t>=1730){
  const p=ramp(1730,2530);
  ctx.globalAlpha=1-p;ctx.shadowColor='#ffca50';ctx.shadowBlur=3;
  for(let i=0;i<30;i++){
   const a=i*2.4,d=(1-(1-p)**3)*(20+i%9*6);
   const u=Math.round(x+Math.cos(a)*d),v=Math.round(y-Math.abs(Math.sin(a))*d-20*p+24*p*p);
   ctx.fillStyle=i%2?'#fff6bb':'#ffc544';
   ctx.fillRect(u-2,v,5,1);ctx.fillRect(u,v-2,1,5)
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
 return 'translate('+direction*x+'%,'+y+'%) rotate('+direction*angle+'deg)'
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
 const impact=740,duration=finalHit?impact+2530:1240;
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
     if(!victoryShown&&elapsed>=1730){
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
