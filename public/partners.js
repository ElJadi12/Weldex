// Each landmark belongs to a specific part of the supplied 96px sprite.
// [center x, center y, horizontal radius, vertical radius, travel x, travel y, phase]
// Effects use these reference points independently from the pose.
const partnerJoints = {
 // Giratina: left and right wings, armored head, tail tip and collar.
 Giratina:[[16,23,17,25,-4,6,0],[77,23,18,25,4,6,0],[44,19,17,18,1,2,1.5],[77,51,12,15,3,-3,2.1],[41,40,15,22,0,1.5,1.4]],
 // Fire: flame, muzzle, then both wing tips.
 Charmander:[[64,49,10,15,3,-4,0],[39,36,14,13,-1,2,1]],
 Charmeleon:[[73,45,15,17,4,-5,0],[36,32,19,20,-2,2,1],[51,57,9,10,1,2,2]],
 Charizard:[[18,28,16,20,-3,6,0],[74,35,20,25,4,8,.1],[41,17,11,17,3,-4,1],[26,44,17,18,-2,2,2]],
 // Water: jaw and tail.
 Totodile:[[36,45,13,8,-1,2,0],[56,58,11,11,2,-3,2]],
 Croconaw:[[35,41,15,12,-1,3,0],[63,59,12,12,2,-3,2],[44,26,12,16,-2,1,0]],
 Feraligatr:[[35,47,21,12,-3,3,0],[76,64,13,14,2,-4,2],[65,38,13,16,-2,2,1]],
 // Grass: nod, feather fan, cloak.
 Rowlet:[[46,35,24,21,2,2,0],[31,47,9,11,-2,-2,1],[59,47,9,11,2,-2,1]],
 Dartrix:[[22,46,23,20,-2,-6,0],[57,35,18,18,-2,2,1],[72,56,10,17,2,2,2]],
 Decidueye:[[53,13,13,12,-3,1,0],[24,66,20,26,-4,-3,1],[75,72,17,23,4,-3,2],[58,31,17,16,-2,1,1]],
 // Electric: independently twitching ears and tails.
 Pichu:[[37,32,9,12,-3,2,0],[54,36,10,11,3,-2,1.7],[50,53,9,10,2,1,3]],
 Pikachu:[[35,30,10,12,-3,1,0],[57,31,10,13,3,2,1.8],[66,44,12,14,2,-4,3]],
 Raichu:[[17,38,14,23,4,-5,0],[45,25,13,15,-3,1,.6],[63,23,13,15,3,2,1.6],[66,56,12,12,1,-2,3]],
 // Ghost: drifting gas, floating hands, pointed ears.
 Gastly:[[31,40,17,21,-3,4,0],[67,51,18,22,3,-4,1.6],[51,27,23,13,4,-3,3],[47,67,23,12,-3,3,4]],
 Haunter:[[28,57,16,14,-3,-5,0],[67,51,16,15,3,-5,3.14],[49,33,22,19,1,-2,1.4]],
 Gengar:[[31,44,11,15,-3,-4,0],[67,41,12,16,3,-4,3],[54,28,17,14,2,-2,1]],
 // Fighting: balance the carried load on each shoulder.
 Timburr:[[30,54,12,10,0,-3,0],[62,53,13,11,0,3,0],[44,38,14,14,-1,2,1]],
 Gurdurr:[[70,12,17,14,1,-4,0],[23,38,15,14,0,3,0],[51,32,15,14,1,2,1.2]],
 Conkeldurr:[[21,42,18,21,1,-3,0],[74,42,17,22,-1,-3,3.14],[50,39,15,15,-2,2,1]],
 // Psychic: ears, spoon tips, whiskers.
 Abra:[[46,34,16,17,-2,2,0],[67,44,10,17,2,-4,1],[31,53,10,9,-1,2,2]],
 Kadabra:[[22,42,12,16,-2,-4,0],[75,48,16,18,3,4,1.8],[42,31,15,16,1,2,1]],
 Alakazam:[[14,28,12,20,-3,-5,0],[77,24,12,19,3,-5,3.14],[39,37,16,19,1,2,1]],
 // Ice: snouts, fringe and tusks.
 Swinub:[[40,51,11,9,-2,2,0],[53,45,13,10,1,-2,2]],
 Piloswine:[[40,58,13,14,-2,3,0],[53,34,21,18,2,1,1],[61,61,12,13,3,1,2]],
 Mamoswine:[[26,57,14,22,-2,-4,0],[55,57,15,22,2,-4,0],[41,37,21,18,-2,2,1]],
 // Rock: raised fists and shoulders.
 Geodude:[[30,47,12,13,-1,-5,0],[69,49,12,13,1,-5,3.14],[50,46,13,12,0,-2,1]],
 Graveler:[[23,42,11,14,-2,-4,0],[70,41,12,15,2,-4,3.14],[46,35,18,14,1,2,2]],
 Golem:[[24,56,14,18,-2,-3,0],[65,36,14,17,3,-4,3.14],[46,49,15,15,-2,2,2]],
 // Ground: dorsal fin, claws and tail fins.
 Gible:[[47,29,11,15,3,1,0],[43,53,16,11,-2,3,1.5],[62,50,11,12,2,-2,2]],
 Gabite:[[25,48,14,16,-2,-4,0],[67,52,14,15,1,4,0],[51,28,17,14,2,2,1]],
 Garchomp:[[18,48,15,18,-2,-5,0],[71,55,15,17,3,5,0],[49,26,22,14,-3,2,1.3],[68,70,12,12,2,-2,2]],
 // Steel: rotate the claw ends and lift the front legs.
 Beldum:[[39,43,12,13,-1,3,0],[61,57,11,12,3,-3,1]],
 Metang:[[23,57,12,17,-2,-5,0],[75,59,12,18,2,-5,3.14],[53,35,17,13,0,-2,1]],
 Metagross:[[18,55,13,24,-2,-4,0],[76,60,15,23,2,-4,3.14],[48,41,22,16,0,3,1.4]],
 // Dark: each head tracks a different point.
 Deino:[[38,37,16,18,-3,3,0],[59,58,10,13,2,-3,2]],
 Zweilous:[[30,40,17,20,-3,3,0],[54,39,16,18,3,3,2.8],[71,48,13,13,2,-3,1]],
 Hydreigon:[[31,29,21,21,-3,3,0],[20,58,14,14,-3,-5,1.9],[69,46,16,16,3,5,4],[75,24,18,20,3,-5,1],[56,76,15,18,4,0,2]],
 // Fairy: small nods, dancing arms and trailing gown.
 Ralts:[[48,42,15,14,-3,2,0],[54,59,12,10,2,-1,1.8]],
 Kirlia:[[45,36,18,18,2,2,0],[37,54,12,12,-3,-3,1],[56,55,11,12,3,3,1]],
 Gardevoir:[[24,44,14,12,-2,-4,0],[57,44,15,13,2,4,0],[75,68,21,19,4,-5,1],[38,27,16,16,-2,1,2]],
 // Bug: antennae, cocoon rocking and paired wing beats.
 Caterpie:[[42,38,12,13,3,-2,0],[53,58,10,12,-2,2,1.7],[60,50,10,11,1,-2,3]],
 Metapod:[[51,40,12,15,-3,1,0],[58,59,12,11,2,-1,1.5]],
 Butterfree:[[28,34,20,22,7,-4,0],[66,34,20,22,-7,-4,0],[33,56,14,15,4,3,0],[64,56,15,14,-4,3,0]],
 // Poison: ears, horns and tail.
 'Nidoran♂':[[34,42,10,15,-3,2,0],[55,38,11,15,3,1,2],[38,56,11,9,-1,2,3]],
 Nidorino:[[34,39,12,19,-3,2,0],[53,38,13,17,3,-2,1],[38,57,15,11,-2,2,2]],
 Nidoking:[[38,27,15,21,-3,2,0],[20,49,13,14,-2,-4,1],[77,58,14,21,3,-4,2.5]],
 // Flying: flick the crest and beat both wings.
 Pidgey:[[41,38,13,14,-2,2,0],[63,51,11,10,1,-4,2]],
 Pidgeotto:[[22,32,20,29,-4,9,0],[64,25,19,27,5,9,0],[51,73,14,14,-3,1,2]],
 Pidgeot:[[64,43,16,19,3,-5,0],[48,32,19,18,-2,2,1],[64,60,15,13,2,-3,1.7]],
 // Normal: breathing while asleep, swinging arms, then a slow yawn.
 Slakoth:[[38,47,15,14,0,2,0],[58,52,15,10,1,-2,2]],
 Vigoroth:[[19,56,13,18,-3,-6,0],[70,57,13,17,3,-6,2.7],[40,36,15,16,-2,2,1.4]],
 Slaking:[[57,37,19,19,-2,3,0],[41,61,24,16,0,-3,1],[69,57,14,16,2,-2,2]]
};

// Stance, beat length in frames, vertical motion, weight shift.
// The silhouette moves on whole pixels. Grounded feet stay on the platform.
const idleCycles={
 Fire:     [['spring',22,3,1],['guard',26,3,2],['wing',23,5,2]],
 Water:    [['spring',19,3,2],['guard',24,3,1],['guard',32,4,2]],
 Grass:    [['spring',28,3,1],['guard',27,3,2],['guard',38,3,2]],
 Electric: [['spring',16,3,2],['spring',20,3,2],['guard',22,3,2]],
 Ghost:    [['float',32,5,3],['float',28,6,4],['spring',23,3,2]],
 Fighting: [['guard',22,3,2],['guard',26,3,2],['guard',33,3,1]],
 Psychic:  [['float',40,4,2],['guard',32,3,2],['guard',31,4,2]],
 Ice:      [['guard',22,2,2],['guard',34,3,2],['guard',40,4,2]],
 Rock:     [['float',32,4,2],['guard',35,3,2],['guard',34,3,1]],
 Ground:   [['spring',19,3,2],['guard',24,3,2],['guard',28,4,3]],
 Steel:    [['float',28,4,3],['float',34,4,2],['guard',36,3,2]],
 Dark:     [['guard',23,3,2],['guard',28,3,2],['wing',30,5,2]],
 Fairy:    [['guard',30,3,2],['spring',27,3,2],['float',40,4,2]],
 Bug:      [['guard',24,3,2],['guard',31,2,2],['wing',14,5,2]],
 Poison:   [['spring',19,2,1],['guard',23,3,2],['guard',30,4,2]],
 Flying:   [['spring',20,3,1],['wing',17,5,2],['guard',26,3,2]],
 Normal:   [['sleep',43,2,0],['spring',16,4,2],['sleep',46,3,1]]
};

function idleMotion(cycle,tick){
 const [stance,frames,height,width]=cycle;
 const beat=tick*2*Math.PI/frames;
 const lift=(1-Math.cos(beat))/2;
 const sway=Math.sin(beat);
 switch(stance){
  case 'wing':return {dx:width*sway,dy:-height*lift,breath:0,beat};
  case 'float':return {dx:width*Math.sin(beat*.5),dy:height*sway,breath:0,beat};
  case 'spring':return {dx:width*sway,dy:-height*Math.max(0,sway),breath:height*Math.max(0,-sway),beat};
  case 'sleep':return {dx:0,dy:0,breath:height*lift,beat};
  default:return {dx:width*sway,dy:0,breath:height*(lift-.5),beat}
 }
}

// Per-view measurements from the visible bounds across the full animation.
// Front and rear triples: fitted square size, horizontal correction and
// transparent space beneath the resting feet, in percent of the stage.
const spriteFitData={
 147:[69.55, 5.45, 5.45, 74.04, -3.83, 12.77],
 148:[80.96, -1.6, 0.0, 84.64, 1.11, 4.45],
 149:[95.7, 0.27, 2.17, 96.79, 0.27, 2.17],
 4:[61.46, -2.2, 0.0, 175.61, -1.46, 58.54],
 5:[85.9, 7.05, 0.0, 85.19, -8.64, 1.23],
 6:[100.0, 1.0, 11.0, 100.0, -2.68, 5.36],
 158:[194.59, 1.62, 68.11, 184.62, 0.0, 63.08],
 159:[76.08, 0.64, 1.29, 77.37, 0.0, 1.29],
 160:[94.51, 2.75, 2.2, 94.91, -2.82, 1.13],
 722:[116.0, 2.42, 38.67, 81.88, 0.0, 16.21],
 723:[105.31, 0.0, 17.55, 100.8, -7.35, 12.6],
 724:[97.12, 0.0, 5.06, 92.8, 0.97, 4.83],
 172:[111.67, -1.67, 10.0, 98.92, 7.3, 9.73],
 25:[100.66, -3.2, 7.99, 107.05, 0.0, 4.79],
 26:[98.86, -1.98, 2.64, 95.96, 1.28, 1.28],
 92:[85.31, 4.22, 7.5, 82.0, -0.5, 5.0],
 93:[108.05, -0.57, 26.44, 102.26, -0.53, 21.3],
 94:[103.75, 0.62, 1.25, 102.74, 0.0, 5.48],
 532:[89.36, 0.0, 0.0, 93.96, -7.36, 0.0],
 533:[86.28, 1.07, 0.0, 76.61, -0.52, 0.0],
 534:[106.73, -0.48, 11.54, 153.66, 1.22, 17.07],
 63:[92.48, 8.26, 9.91, 81.29, -2.42, 6.77],
 64:[99.38, -1.55, 7.25, 107.73, 0.56, 7.85],
 65:[105.43, 0.54, 2.17, 118.94, 0.55, 6.61],
 220:[63.64, -1.36, 0.0, 63.75, 0.47, 1.88],
 221:[76.22, 0.0, 1.36, 102.38, -17.06, 0.0],
 473:[94.61, -0.54, 2.17, 91.52, 0.0, 0.0],
 74:[62.03, 0.0, 2.03, 68.08, 0.0, 2.31],
 75:[75.63, 1.07, 0.0, 80.73, 2.41, 2.41],
 76:[104.67, 1.36, 6.8, 92.27, -1.32, 3.95],
 443:[67.06, -0.59, 0.0, 63.75, 0.62, 0.0],
 444:[101.77, 0.57, 6.78, 101.77, 1.7, 6.78],
 445:[93.87, 2.86, 0.0, 117.78, -1.11, 11.11],
 374:[71.71, 4.39, 10.24, 68.78, -2.93, 8.78],
 375:[83.43, -0.99, 5.96, 78.06, -0.51, 9.12],
 376:[133.32, 1.69, 14.69, 97.3, 1.72, 3.43],
 633:[61.22, -4.29, 0.0, 61.22, 3.06, 0.0],
 634:[109.06, 0.59, 5.93, 109.06, 1.19, 4.74],
 635:[106.93, 4.95, 9.9, 134.9, -1.05, 23.19],
 280:[65.6, 0.0, 1.6, 88.89, -2.22, 13.33],
 281:[95.28, -0.68, 2.72, 91.19, 0.0, 2.72],
 282:[96.53, 0.6, 5.96, 91.64, 1.16, 2.32],
 10:[86.67, 2.5, 8.33, 70.59, -0.88, 1.76],
 11:[79.46, 0.0, 3.97, 78.75, 5.25, 1.75],
 12:[98.41, -0.79, 9.52, 101.54, 0.77, 9.23],
 32:[63.43, 0.0, 1.71, 67.5, 0.0, 1.5],
 33:[80.85, -1.47, 0.0, 80.31, -0.68, 1.36],
 34:[104.26, 3.19, 3.19, 127.66, 0.0, 30.85],
 16:[74.63, 0.0, 2.93, 73.17, 2.2, 1.46],
 17:[111.65, -0.47, 23.26, 93.04, 1.86, 2.79],
 18:[88.3, 1.62, 0.0, 98.86, -1.98, 0.0],
 287:[62.35, 0.0, 1.18, 62.35, 0.0, 1.18],
 288:[131.64, 0.55, 36.2, 154.74, 0.64, 39.97],
 289:[145.0, 0.0, 38.67, 135.58, 0.56, 37.29]
};
function movingPartner(line,form,back=false){
 const row=roster[line],name=row.names[form],number=row.numbers[form];
 const rear=back;
 const box=document.createElement('span');
 box.className='sprite nativeLoop stage'+form;
 const [extent,offset,padding]=spriteFitData[number].slice(back?3:0);
 box.style.setProperty('--extent',extent+'%');
 box.style.setProperty('--center',50+offset+'%');
 box.style.setProperty('--padding',padding+'%');
 if(row.type==='Grass'){
  const canvas=back?owlBack(form):articulatedSprite(partner(line,form),name,row.type,form);
  canvas.classList.remove('sprite');
  box.append(canvas);
  box.pose=(...args)=>canvas.pose(...args);
  return box
 }
 return spriteLoop(box,name,number,rear,row.src[form])
}
function spriteLoop(box,name,number,rear,fallback){
 const gif=new Image(),still=document.createElement('canvas');
 box.setAttribute('role','img');box.setAttribute('aria-label',name);
 gif.alt='';
 box.append(gif,still);
 box.pose=(_,active)=>{
  if(gif.hidden===!active&&still.hidden===active)return;
  gif.hidden=!active;still.hidden=active
 };
 box.pose(0,!document.documentElement.classList.contains('still'));
 gif.onload=()=>{
  still.width=gif.naturalWidth;still.height=gif.naturalHeight;
  still.getContext('2d').drawImage(gif,0,0)
 };
 gif.onerror=()=>{
  gif.onerror=null;
  if(rear)box.classList.add('reflected');
  gif.src=fallback
 };
 gif.src='/sprites/'+number+(rear?'-back':'')+'.gif';
 return box
}

function giratinaSprite(back=false,gallery=false){
 const box=document.createElement('span');
 box.className=gallery?'sprite nativeLoop bossView':'duelEnemy';
 if(gallery){
  box.style.setProperty('--extent','111%');
  box.style.setProperty('--center',back?'57%':'49%');
  box.style.setProperty('--padding',back?'5.65%':'4.7%')
 }
 return spriteLoop(box,'Giratina',487,back,'/giratina.webp')
}

// Twelve frames per arm, with a short hold at the top and both pillars
// grounded between repetitions. Coordinates match the 96px upload.
function pillarPose(input,out,tick){
 const lift=[0,1,3,6,9,11,11,10,8,5,2,0];
 const step=tick%24;
 const left=step<12?lift[step]:0,right=step>=12?lift[step-12]:0;
 out.set(input);
 if(!left&&!right)return;
 for(let x=0;x<96;x++){
  const rigid=x<=20||x>=59;
  const weight=left?Math.min(1,(34-x)/12):Math.min(1,(x-50)/9);
  if(weight<=0)continue;
  const rise=Math.round((left||right)*weight);
  // The grip travels with the concrete. Blend the upper arms toward
  // their shoulders while keeping the torso and legs stationary.
  for(let y=0;y<(rigid?96:51);y++){
   const offset=rigid?rise:Math.round(rise*Math.min(1,(51-y)/15));
   out[y*96+x]=y+offset<96?input[(y+offset)*96+x]:0
  }
 }
}

// Each hinge selects an outer silhouette. Only the named appendage turns.
// x, y, left, top, right, bottom, swing in degrees, phase, optional tempo.
const hinges={
 Charmander:[[60,55,58,38,78,55,10,0,2]],
 Charmeleon:[[66,54,64,28,85,53,8,0]],
 Charizard:[[64,32,64,10,89,51,7,0],[25,29,6,10,25,40,-7,0]],
 Totodile:[[57,56,57,42,70,62,12,0]],
 Croconaw:[[61,58,61,46,75,66,10,0]],
 Feraligatr:[[72,63,72,45,90,76,7,0]],
 Dartrix:[[39,49,5,22,39,66,12,0]],
 Decidueye:[[31,62,7,35,31,79,-5,0],[70,67,70,42,90,87,6,.3]],
 Pichu:[[39,37,29,20,42,37,9,0,2],[53,39,51,24,66,39,-10,.6,2]],
 Pikachu:[[59,50,60,28,77,53,10,0],[38,37,29,20,42,37,8,.3,2]],
 Raichu:[[21,48,6,21,21,52,7,0]],
 Haunter:[[28,56,12,49,30,72,12,0],[66,50,65,40,80,62,-12,3.14]],
 Gengar:[[65,48,65,39,79,55,11,0]],
 Abra:[[60,59,60,44,76,62,11,0]],
 Kadabra:[[26,48,11,25,26,51,9,0]],
 Alakazam:[[20,39,6,8,20,42,7,0],[72,39,72,10,86,43,-7,3.14]],
 Geodude:[[35,48,17,30,35,60,13,0],[63,49,63,30,82,60,-13,0]],
 Graveler:[[26,42,10,28,26,55,9,0],[67,43,67,24,84,54,-9,3.14]],
 Gible:[[47,31,38,15,61,31,7,0]],
 Gabite:[[29,49,10,41,29,61,8,0],[65,51,65,39,84,62,-8,3.14]],
 Garchomp:[[26,48,6,33,26,64,9,0],[67,57,67,40,89,67,-9,0]],
 Metang:[[29,52,6,45,29,79,7,0],[68,50,68,43,89,77,-7,3.14]],
 Hydreigon:[[64,28,64,4,93,36,7,0],[23,48,4,42,23,66,8,.7]],
 Kirlia:[[41,47,29,40,41,57,10,0],[55,47,55,38,67,56,-10,0]],
 Gardevoir:[[29,43,9,35,29,52,10,0],[62,68,62,54,89,85,6,.7]],
 Caterpie:[[44,41,37,26,51,41,11,0]],
 Butterfree:[[41,45,13,14,41,69,10,0],[55,45,55,14,83,69,-10,0]],
 'Nidoran♂':[[39,43,26,23,43,43,7,0],[51,42,49,22,67,42,-9,1]],
 Nidorino:[[47,36,37,14,63,36,6,0]],
 Nidoking:[[69,59,69,41,91,74,9,0]],
 Pidgey:[[55,52,55,40,73,62,9,0,2]],
 Pidgeotto:[[35,44,4,2,35,45,-10,0],[55,40,55,1,84,44,10,0]],
 Pidgeot:[[59,40,59,20,82,48,6,0]],
 Vigoroth:[[25,51,6,32,25,69,10,0],[63,45,63,25,83,63,-10,0]],
 Giratina:[[30,30,3,3,30,44,-6,0],[60,30,60,3,93,44,6,0]]
};

// Turn around a fixed joint using nearest-neighbour source samples.
// Keep a small overlap at the pivot, never stretch a face or torso.
function turnParts(source,out,parts,beat){
 out.set(source);
 for(const [cx,cy,l,t,r,b,arc,delay,freq=1] of parts){
  const a=arc*Math.sin(beat*freq+delay)*Math.PI/180;
  const cos=Math.cos(a),sin=Math.sin(a);
  const pad=Math.ceil(Math.abs(a)*Math.hypot(r-l,b-t))+1;
  for(let y=Math.max(0,t-pad);y<Math.min(96,b+pad);y++){
   for(let x=Math.max(0,l-pad);x<Math.min(96,r+pad);x++){
    const dx=x-cx,dy=y-cy,i=y*96+x;
    const u=Math.round(cx+cos*dx+sin*dy),v=Math.round(cy-sin*dx+cos*dy);
    const inside=x>=l&&x<r&&y>=t&&y<b;
    if(!inside&&source[i]>>>24)continue;
    if(u>=l&&u<r&&v>=t&&v<b){
     const pixel=source[v*96+u];
     if(pixel>>>24||dx*dx+dy*dy>64)out[i]=pixel
    }
   }
  }
 }
}

// Two short steps, then a pause with both feet planted.
function rowletSteps(tick){
 const phase=tick%28,heights=[0,1,2,3,3,2,1,0];
 return [heights[phase]||0,heights[phase-9]||0]
}
function rowletPose(source,out,tick){
 const lift=rowletSteps(tick),lean=Math.sign(lift[0]-lift[1]);
 out.fill(0);
 for(let y=0;y<96;y++)for(let x=0;x<96;x++){
  const pixel=source[y*96+x];
  if(!(pixel>>>24))continue;
  const foot=x>=32&&x<=44&&y>=56?0:x>=47&&x<=56&&y>=57?1:-1;
  if(foot<0)out[(y+2)*96+x+lean]=pixel;
  else{
   const step=lift[foot];
   const dx=step>1?(foot===0?-2:2):0;
   out[(y+2+(1-foot)-step)*96+x+dx]=pixel
  }
 }
}

function articulatedSprite(source,name,type,form){
 const boss=name==='Giratina';
 const sprite=dragonLayer();
 sprite.className='sprite keyed';
 sprite.setAttribute('role','img');
 sprite.setAttribute('aria-label',name);
 const brush=sprite.getContext('2d');
 const joints=partnerJoints[name];
 const cycle=boss?['guard',34,4,1]:idleCycles[type][form];
 let original,pixels,frame,output,previous;
 const speed={Electric:1.36,Bug:1.38,Flying:1.2,Rock:.8,Normal:.65,Ice:.78}[type]||1;
 function ready(){
  const width=source.naturalWidth||source.width,height=source.naturalHeight||source.height;
  brush.drawImage(source,(96-width)>>1,(96-height)>>1);
  original=brush.getImageData(0,0,96,96);
  pixels=new Uint32Array(original.data.buffer);
  frame=brush.createImageData(96,96);
  output=new Uint32Array(frame.data.buffer);
  sprite.dispatchEvent(new Event('sprite-ready'))
 }
 sprite.pose=(time,active=true,charging=false)=>{
  if(!pixels)return;
  const tick=active?Math.floor(time/80):-1;
  if(previous===tick)return;
  previous=tick;
  if(!active){brush.putImageData(original,0,0);return}
  if(name==='Rowlet'){
   rowletPose(pixels,output,tick);
   brush.putImageData(frame,0,0);
   return
  }
  if(name==='Conkeldurr'){
   pillarPose(pixels,output,tick);
   brush.putImageData(frame,0,0);
   return
  }
  const {dx,dy,beat}=idleMotion(cycle,tick);
  let x=Math.round(dx),y=Math.round(dy);
  const sway=Math.sin(beat),up=(1-Math.cos(beat))/2;
  // Poses move the whole body in pixel steps. Distinct beats keep heavy
  // stances, quick hops and flight from sharing a single bounce.
  if(cycle[0]==='guard')y=-Math.round(up);
  if(cycle[0]==='sleep')y=-Math.round(up);
  switch(name){
   case 'Dartrix':x=Math.round(2*up);y=-Math.round(2*Math.max(0,sway));break;
   case 'Decidueye':x=-Math.round(3*up**3);y=Math.round(up**3);break;
   case 'Pidgeotto':y=Math.max(y,-1);break;
   case 'Gurdurr':x=Math.round(sway);y=Math.round(2*up);break;
   case 'Slakoth':case 'Slaking':x=0;y=-Math.round(up**2);break;
   case 'Swinub':x=-Math.round(3*Math.max(0,Math.sin(beat*2)));break;
   case 'Metapod':x=Math.round(sway);y=-Math.round(2*up**4);break;
   case 'Giratina':x=0;y=-Math.round(2*up);break;
  }
  if(hinges[name])turnParts(pixels,output,hinges[name],beat);
  else output.set(pixels);
  brush.clearRect(0,0,96,96);
  brush.putImageData(frame,x,y);
  const phase=tick*.21*speed;
  const offsets=joints.map(()=>[x,y]);
  if(boss)giratinaAura(brush,phase,offsets,charging);
  else companionAccents(brush,type,form,phase,joints,offsets,charging)
 };
 if(source.tagName==='IMG')source.onload=ready;
 else source.addEventListener('sprite-ready',ready,{once:true});
 return sprite
}

function companionAccents(ctx,type,form,phase,joints,offsets,charging){
 const [color,kind]=elementsFX[type];
 const pulse=(Math.sin(phase*.67)+1)/2;
 const sparkle=charging||pulse>.78;
 ctx.save();
 ctx.fillStyle=color;
 function mark(shape,x,y){
  shapes[shape].forEach((line,j)=>{
   for(let i=0;i<line.length;i++)if(line[i]==='#')ctx.fillRect(Math.round(x)+i,Math.round(y)+j,1,1)
  })
 }
 if(type==='Fire'||type==='Ghost'||type==='Poison'||type==='Water'){
  const anchor=type==='Water'?1:0;
  for(let i=0;i<3;i++){
   const p=(phase*.34+i/3)%1;
   const x=joints[anchor][0]+offsets[anchor][0]+Math.sin(phase+i*3)*5;
   const y=joints[anchor][1]+offsets[anchor][1]-5-p*15;
   ctx.globalAlpha=(1-p)*.9;
   mark(type==='Fire'?'ember':type==='Water'?'ring':kind,x,y)
  }
 }else if(type==='Psychic'||type==='Fairy'){
  for(let i=0;i<3;i++){
   const angle=phase*.68+i*2.094;
   ctx.globalAlpha=.65+.3*Math.cos(angle);
   mark(type==='Psychic'?'metal':'star',46+30*Math.cos(angle),45+15*Math.sin(angle))
  }
 }else if(type==='Normal'&&form!==1&&!charging){
  const p=(phase*.25)%1;
  ctx.globalAlpha=1-p;
  const x=29+Math.sin(phase)*4,y=29-p*14;
  ctx.fillStyle='#edf8ff';
  ctx.fillRect(Math.round(x),Math.round(y),5,1);
  ctx.fillRect(Math.round(x),Math.round(y)+4,5,1);
  for(let i=1;i<4;i++)ctx.fillRect(Math.round(x)+4-i,Math.round(y)+i,1,1)
 }else if(sparkle){
  ctx.globalAlpha=charging?1:pulse;
  const index=form%joints.length;
  const [x,y]=joints[index];
  mark(kind==='orbit'?'ring':kind,x-7+offsets[index][0],y-9+offsets[index][1])
 }
 ctx.restore()
}

function giratinaAura(ctx,phase,offsets,critical){
 const ember=critical?'#ff475e':'#c997ff';
 ctx.save();
 ctx.shadowColor=ember;
 ctx.shadowBlur=4;
 for(let i=0;i<10;i++){
  const t=(phase*.18+i*.37)%1;
  const side=i%2===0?1:-1;
  const x=48+side*(37+Math.sin(phase+i)*6);
  const y=81-t*59;
  ctx.fillStyle=i%3===0?'#ffe9a4':ember;
  ctx.globalAlpha=Math.sin(t*Math.PI)*.88;
  ctx.fillRect(Math.round(x),Math.round(y),2,2)
 }
 ctx.globalAlpha=.55+.4*Math.sin(phase*2);
 ctx.fillStyle=critical?'#ffe68d':'#ff3d65';
 ctx.shadowColor='#ff2344';
 const [dx,dy]=offsets[2];
 ctx.fillRect(Math.round(41+dx),Math.round(24+dy),3,1);
 ctx.restore()
}

// Rear battle poses based on the supplied owl family. Each feather is
// drawn on the same integer grid as the other 96px fighters.
function owlBack(form){
 const art=dragonLayer(),c=art.getContext('2d');
 art.className='sprite owlBack';
 art.setAttribute('role','img');art.setAttribute('aria-label',roster[3].names[form]);
 const ink='#322536',tan='#e1af7c',gold='#ffda9d',shade='#ab704e',cream='#fffae7',white='#f6f7e8',gray='#a3b8b6',green='#75bc55',lime='#b5df71',leaf='#258459',teal='#105849',brown='#674437',orange='#e88232';
 const dot=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 function oval(x,y,w,h,col){
  for(let i=-h;i<=h;i++){
   const r=Math.round(w*Math.sqrt(1-i*i/(h*h+.4)));
   dot(x-r,y+i,2*r+1,1,col)
  }
 }
 function disc(x,y,w,h,col){oval(x,y,w,h,ink);oval(x,y,w-1,h-1,col)}
 function poly(col,...p){
  const pts=[];for(let i=0;i<p.length;i+=2)pts.push([p[i],p[i+1]]);
  const ys=pts.map(v=>v[1]);
  for(let y=Math.min(...ys);y<=Math.max(...ys);y++){
   const xs=[];
   pts.forEach(([x0,y0],i)=>{
    const [x1,y1]=pts[(i+1)%pts.length];
    if((y0<=y&&y1>y)||(y1<=y&&y0>y))xs.push(Math.round(x0+(x1-x0)*(y-y0)/(y1-y0)))
   });
   xs.sort((a,b)=>a-b);
   for(let j=0;j+1<xs.length;j+=2)dot(xs[j],y,xs[j+1]-xs[j]+1,1,col)
  }
  pts.forEach(([x,y],i)=>{
   const [a,b]=pts[(i+1)%pts.length],n=Math.max(1,Math.abs(x-a),Math.abs(y-b));
   for(let j=0;j<=n;j++)dot(Math.round(x+(a-x)*j/n),Math.round(y+(b-y)*j/n),1,1,ink)
  })
 }
 function feet(y,space,lifts=[0,0]){
  for(const [side,x] of [46-space,46+space].entries()){
   c.save();
   c.translate((side?1:-1)*lifts[side],-lifts[side]);
   disc(x,y-2,3,5,orange);disc(x+2,y,6,2,orange);
   dot(x+1,y-1,4,1,gold);dot(x+3,y,1,2,ink);c.restore()
  }
 }
 let last;
 art.pose=(ms,active=true,charge=false)=>{
  const f=active?Math.floor(ms/(form===0?80:90)):-1;
  if(f===last)return;
  last=f;c.clearRect(0,0,96,96);
  const wave=active?Math.sin(f*2*Math.PI/[22,28,34][form]):0;
  const beat=Math.round(wave*(charge?5:3));
  c.save();
  if(form===0){
   const steps=active?rowletSteps(Math.floor(ms/80)):[0,0];
   feet(75,9,steps);
   c.translate(Math.sign(steps[0]-steps[1]),0);
   disc(47,50,24,24,shade);oval(48,47,22,20,tan);
   oval(50,42,18,14,gold);oval(45,44,18,15,tan);
   poly(orange,69,43,74,46,69,48);
   poly(leaf,35,65,53,64,48,76,43,73,38,76);
   poly(green,38,65,49,65,43,72);
   for(const side of [-1,1]){
    c.save();c.translate(47,0);c.scale(side,1);
    poly(shade,9,48,19,45,24+beat,54,21+beat,64,16,69,15,65,11,66,8,61);
    oval(15,54,5,6,tan);dot(14,50,4,2,gold);c.restore()
   }
   dot(35,36,5,2,gold);dot(41,34,4,2,gold)
  }else if(form===1){
   feet(82,12);
   poly(leaf,32,65,54,64,47,82,42,77,35,81);
   disc(46,55,20,23,gray);oval(47,54,18,20,white);
   const h=40+beat*2;
   poly(white,57,45,73,h,89,h-10,85,h,91,h-2,85,h+6,90,h+6,80,h+13,82,h+15,63,61);
   poly(gray,59,51,73,h+5,83,h+3,73,h+11,64,59);
   poly(green,59,47,70,h+4,71,h+12,64,60,57,56);
   poly(brown,25,38,40,30,62,37,65,50,54,68,48,63,40,70,28,60);
   poly(white,27,42,37,49,35,68,30,74,28,70,25,72,21,57);
   poly(gray,25,59,30,64,28,69);
   c.translate(beat,0);disc(47,34,19,16,brown);
   oval(47,30,16,11,'#895c42');
   poly(orange,65,33,70,36,65,38);
   poly(leaf,28,34,28,23,36,14,50,12,60,17,67,15,63,24,50,30,40,28,35,38);
   poly(green,29,29,34,19,45,14,57,17,62,16,54,23,40,24,34,32);
   dot(39,17,7,2,lime)
  }else{
   feet(89,11);
   poly(cream,33,47,62,42,60,74,55,86,49,79,42,88,32,70);
   poly(teal,28,56,55,58,45,84,39,80,33,88,27,85);
   poly(leaf,36,64,45,63,34,81);
   for(const side of [1,-1]){
    c.save();c.translate(46,0);c.scale(side,1);
    for(let n=4;n>=0;n--){
     const x=n*6+1,y=79-n*2+Math.round(beat*n/5);
     poly(n%2?shade:tan,x-6,41,x+5,36,x+13,y-4,x+9,y+2,x+4,y,x-2,y-10);
     dot(x+4,y-13,2,6,brown)
    }
    poly(tan,-2,38,17,33,28,41,35,60,27,57,24,62,15,58,11,64,0,58);
    for(const [x,y] of [[8,51],[19,47],[27,53]]){
     dot(x,y-2,2,6,cream);dot(x-1,y,4,2,cream)
    }
    c.restore()
   }
   c.translate(beat,0);
   poly(teal,24,35,28,20,43,12,57,13,70,22,67,36,59,44,46,49,32,43,22,46);
   poly(leaf,27,33,32,19,45,14,56,16,65,24,57,33,46,42,44,35,35,40);
   poly(green,32,23,41,19,47,22,39,27);
   poly(cream,47,16,39,10,39,5,45,7,48,2,53,4,52,12);
   poly(orange,47,13,54,12,54,22,50,27);
   poly(teal,58,39,70,37,82,45,70,43,64,47)
  }
  c.restore()
 };
 art.pose(0,false);
 queueMicrotask(()=>art.dispatchEvent(new Event('sprite-ready')));
 return art
}
