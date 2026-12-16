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
 252:[108.0, -4.0, 20.0, 105.65, -7.83, 13.04],
 253:[94.33, -0.61, 8.58, 112.55, 9.19, 10.34],
 254:[94.35, -0.61, 1.23, 112.99, -5.08, 6.78],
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
