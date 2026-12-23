// The slot machine. Always free, pays out absolutely nothing.
'use strict';
const Slot=(()=>{
 const ART={
  flamingo:'<path d="M30 52V42M36 50l-6-8" stroke="#c9446b" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="34" cy="36" rx="16" ry="11" fill="#ff6f9c"/><path d="M24 34C8 26 14 8 28 10c8 1 9 10 2 12" stroke="#ff6f9c" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M28 17l8 8-9 1z" fill="#222"/>',
  seven:'<path d="M14 10H48V19L32 54H19L34 21H14Z" fill="#d81e3a" stroke="#ffc23a" stroke-width="3" stroke-linejoin="round"/>',
  cherry:'<path d="M20 40C22 24 32 16 46 10M42 42C40 28 42 18 46 10" stroke="#1a8a5a" stroke-width="3" fill="none"/><circle cx="20" cy="43" r="10" fill="#d81e3a"/><circle cx="42" cy="45" r="10" fill="#d81e3a"/><circle cx="17" cy="40" r="3" fill="#fff9"/><circle cx="39" cy="42" r="3" fill="#fff9"/>',
  die:'<rect x="11" y="11" width="40" height="40" rx="9" fill="#fff" stroke="#c4005a" stroke-width="3"/><g fill="#ff2e83"><circle cx="21" cy="21" r="4"/><circle cx="41" cy="21" r="4"/><circle cx="31" cy="31" r="4"/><circle cx="21" cy="41" r="4"/><circle cx="41" cy="41" r="4"/></g>',
  star:'<path d="M31 6l6 17 18 1-14 11 5 18-15-10-15 10 5-18L7 24l18-1z" fill="#ffc23a" stroke="#d81e3a" stroke-width="3" stroke-linejoin="round"/>',
  zero:'<ellipse cx="31" cy="31" rx="17" ry="22" fill="none" stroke="#1f4fa8" stroke-width="9"/>'
 };
 const KEYS=Object.keys(ART),sym=k=>'<b><svg viewBox="0 0 62 62">'+ART[k]+'</svg></b>';
 const box=$('#slot'),reels=[...box.querySelectorAll('.reel>div')],msg=$('#msg'),btn=$('#pull'),lever=$('#lever');
 let shown=['seven','flamingo','die'],busy=false,lastUser=0,sinceWin=0;
 const nb=()=>sym(pickOne(KEYS));
 reels.forEach((r,i)=>r.innerHTML=nb()+sym(shown[i])+nb());

 function result(forceLoss){
  if(!forceLoss&&(Math.random()<.22||++sinceWin>=5)){sinceWin=0;const k=pickOne(['flamingo','seven','seven','cherry','die','star','zero']);return[k,k,k]}
  let r;do{r=[pickOne(KEYS),pickOne(KEYS),pickOne(KEYS)];if(Math.random()<.45)r[1]=r[0]}while(r[0]===r[1]&&r[1]===r[2]);return r}

 function spin(byBird){
  if(busy)return false;busy=true;btn.disabled=true;
  if(!byBird)lastUser=performance.now();
  const out=result(byBird);
  box.classList.remove('win');box.classList.add('spinning','pulled');setTimeout(()=>box.classList.remove('pulled'),380);
  msg.textContent=byBird?'A FLAMINGO IS PLAYING…':'ROLLING…';Sound.clunk();
  const ticker=setInterval(Sound.tick,90);
  let done=0;
  reels.forEach((r,i)=>{
   const n=16+i*7,cur=r.children[1].outerHTML;
   // strip runs upward: [above, result, filler..., current]
   r.innerHTML=nb()+sym(out[i])+Array.from({length:n},nb).join('')+cur+nb();
   const h=r.children[0].getBoundingClientRect().height,peek=(r.parentNode.clientHeight-h)/2;
   const from=-(h*(n+2)-peek),to=-(h-peek);
   const a=r.animate([{transform:'translateY('+from+'px)'},{transform:'translateY('+(to+h*.18)+'px)',offset:.9},{transform:'translateY('+to+'px)'}],{duration:1100+i*520,easing:'cubic-bezier(.25,.6,.35,1)',fill:'forwards'});
   a.onfinish=()=>{r.innerHTML=r.children[0].outerHTML+r.children[1].outerHTML+nb();a.cancel();Sound.clunk();shown[i]=out[i];if(++done===3){clearInterval(ticker);settle(out,byBird)}};
  });
  return true}

 function settle(o,byBird){
  busy=false;btn.disabled=false;box.classList.remove('spinning');
  if(o[0]===o[1]&&o[1]===o[2]){
   box.classList.add('win');msg.textContent='JACKPOT! YOU WIN: ABSOLUTELY NOTHING';Sound.win();FX.chips();
   if(o[0]==='seven'&&window.City)City.fireworks(6);
   if(o[0]==='flamingo'&&window.Flock)Flock.startleAll();
   setTimeout(()=>box.classList.remove('win'),4200);
  }else{
   msg.textContent=byBird?'THE FLAMINGO LOST. NAP TIME.':pickOne(o[0]===o[1]?['SO CLOSE TO NOTHING','ALMOST NOTHING!']:['NOTHING. AS PROMISED.','YOU LOST NOTHING','THE HOUSE KEEPS NOTHING','TRY AGAIN FOR NOTHING']);
   Sound.lose()}}

 btn.addEventListener('click',()=>spin(false));
 // lever: click it, or grab the knob and drag it down
 let drag=null;
 lever.addEventListener('pointerdown',e=>{if(busy)return;drag={y:e.clientY};lever.setPointerCapture(e.pointerId)});
 lever.addEventListener('pointermove',e=>{if(drag){const k=clamp((e.clientY-drag.y)/50,0,1);lever.style.setProperty('--pull',k);if(k===1){drag=null;lever.style.removeProperty('--pull');spin(false)}}});
 lever.addEventListener('pointerup',()=>{if(drag){drag=null;lever.style.removeProperty('--pull');spin(false)}});
 lever.addEventListener('pointercancel',()=>{drag=null;lever.style.removeProperty('--pull')});

 return{spin,get busy(){return busy},idleFor:()=>performance.now()-lastUser,el:box}
})();
window.Slot=Slot;
