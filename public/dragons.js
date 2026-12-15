// Articulated layers for the three supplied 96 × 96 pixel sprites.
function dragonLayer(){
 const layer=document.createElement('canvas');
 layer.width=layer.height=96;
 return layer
}

function dragonParts(image,form){
 const body=dragonLayer();
 const ctx=body.getContext('2d');
 ctx.drawImage(image,0,0);
 function detach(points){
  const part=dragonLayer();
  const brush=part.getContext('2d');
  // Scan integer pixel centers so the edges of the parts stay crisp.
  for(let y=0;y<96;y++){
   const cuts=[];
   for(let i=0;i<points.length;i++){
    const [x1,y1]=points[i], [x2,y2]=points[(i+1)%points.length];
    if((y1>y)===(y2>y))continue;
    cuts.push(Math.round(x1+(x2-x1)*(y+.5-y1)/(y2-y1)))
   }
   cuts.sort((a,b)=>a-b);
   for(let i=0;i<cuts.length;i+=2){
    const x=cuts[i],width=cuts[i+1]-x;
    if(width<=0)continue;
    brush.drawImage(body,x,y,width,1,x,y,width,1);
    ctx.clearRect(x,y,width,1)
   }
  }
  return part
 }
 if(form===0)return {body,tail:detach([[0,49],[48,49],[53,63],[0,68]])};
 if(form===1)return {body,tail:detach([[0,37],[32,37],[35,70],[0,70]])};
 const far=detach([[16,20],[33,20],[31,29],[29,32],[16,32]]);
 const near=detach([[49,32],[54,18],[79,18],[79,28],[65,29],[61,36],[50,37]]);
 const tail=detach([[63,30],[89,30],[89,53],[63,53]]);
 return {body,far,near,tail}
}

function dragonSprite(form){
 const sprite=dragonLayer();
 sprite.className='sprite livingDragon';
 sprite.setAttribute('role','img');
 sprite.setAttribute('aria-label',families[0][form]);
 const ctx=sprite.getContext('2d');
 ctx.imageSmoothingEnabled=false;
 const image=new Image();
 let parts,previousFrame=null;
 image.onload=()=>{
  parts=dragonParts(image,form);
  sprite.pose(0,false);
  sprite.dispatchEvent(new Event("sprite-ready"))
 };

 function pivot(part,x,y,angle,stretch=1){
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(angle);
  ctx.scale(1,stretch);
  ctx.drawImage(part,-x,-y);
  ctx.restore()
 }
 function pearl(x,y,power){
  ctx.save();
  ctx.globalAlpha=power;
  ctx.fillStyle='#c3feff';
  ctx.shadowColor='#64bcff';
  ctx.shadowBlur=6;
  ctx.fillRect(x-2,y,5,1);
  ctx.fillRect(x,y-2,1,5);
  ctx.restore()
 }
 sprite.pose=(time,active=true,charging=false)=>{
  if(!parts)return;
  const frame=active?Math.floor(time/80):-1;
  if(frame===previousFrame)return;
  previousFrame=frame;
  ctx.clearRect(0,0,96,96);
  if(!active){ctx.drawImage(image,0,0);return}
  const seconds=frame*.08;
  const phase=seconds*Math.PI*2;
  const blink=seconds%4.4<.16;
  const power=charging?1:Math.max(0,Math.sin(phase/3))**5;
  const {body,tail,near,far}=parts;
  if(form===2){
   const flap=Math.sin(phase/1.45+.25*Math.sin(phase/3));
   const lift=Math.round(2*(1-Math.cos(phase/1.45)));
   ctx.save();
   ctx.translate(0,-lift);
   // Overlap the joint where the upper tail swings away from its base.
   ctx.drawImage(image,65,50,8,5,65,50,8,5);
   pivot(tail,66,53,Math.sin(phase/2.6)*.18);
   pivot(far,32,27,-flap*.35,.93+.12*flap);
   pivot(near,50,34,flap*.43,.94+.13*flap);
   ctx.drawImage(body,0,0);
   if(blink){
    ctx.fillStyle='#ef9b3e';ctx.fillRect(40,22,5,5);
    ctx.fillStyle='#47252a';ctx.fillRect(40,25,5,1)
   }
   ctx.restore();
   return
  }
  const long=form===1;
  const wave=phase/(long?3.2:2.15);
  const tailAngle=Math.sin(wave*1.7)*(long ? .22 : .38);
  if(long)ctx.drawImage(image,31,63,4,5,31,63,4,5);
  pivot(tail,long?34:51,long?66:59,tailAngle);
  const neck=long?40:47,base=long?65:60;
  const sway=Math.round((long?4:3)*Math.sin(wave));
  const rise=Math.round((long?2.5:2)*Math.cos(wave*2));
  // Keep the face rigid and taper the motion down to the grounded coil.
  for(let y=0;y<96;y++){
   const fraction=Math.max(0,Math.min(1,(base-y)/(base-neck)));
   const dx=Math.round(sway*fraction+(long?2:1)*Math.sin(fraction*Math.PI)*Math.cos(wave));
   const dy=Math.round(rise*fraction);
   const stretch=Math.round(rise*Math.max(0,Math.min(1,(base-y-1)/(base-neck))))-dy;
   ctx.drawImage(body,0,y,96,1,dx,y+dy,96,1+stretch)
  }
  if(blink){
   const x=(long?43:47)+sway,y=(long?27:37)+rise;
   ctx.fillStyle=long?'#5487db':'#808adf';ctx.fillRect(x,y,5,6);
   ctx.fillStyle='#24213f';ctx.fillRect(x,y+3,5,1)
  }
  if(long){
   pearl(42+sway,42+rise,power);
   ctx.save();
   ctx.translate(34,66);
   ctx.rotate(tailAngle);
   pearl(-13,-20,power*.85);
   pearl(-10,-23,power*.7);
   ctx.restore()
  }else pearl(43+sway,35+rise,power*.85)
 };
 image.src=roster[0].src[form];
 return sprite
}
