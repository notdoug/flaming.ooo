// New Year's Eve: the last minute counts down on Nevada time, the last ten seconds large, and at midnight the flock kicks,
// the sky fills with fireworks and the words stay a while. The 3D map keeps its own clock from ten to twelve. Preview: ?nye (20 seconds to go) or ?nye=70.
'use strict';
(()=>{
 if(HOL.main&&HOL.main.quiet)return;
 const LAST=600,WORDS=14;let el=null,shown='',danced=false,burst=0;
 // seconds to midnight; after it, how many have gone, as a negative number; null on every other day
 const left=()=>{const n=HOL.nevada(),s=n.hour*3600+n.minute*60+n.second;return n.month===12&&n.day===31?86400-s:n.month===1&&n.day===1?-s:null};
 function say(text,cls){if(text===shown)return;shown=text;if(!el){el=document.createElement('div');el.id='nye';document.body.appendChild(el)}
  el.className='';void el.offsetWidth;el.className=cls;el.innerHTML=text;el.hidden=!text}
 function party(gone){if(calm||document.hidden)return;
  if(!danced&&gone<20)danced=Flock.startLine('kick');
  const t=Date.now();if(t>burst){burst=t+2500;City.fireworks(PHONE?3:5);if(!PHONE||Math.random()<.5)FX.chips()}}
 function tick(){const s=left();
  if(s===null||s>62||s<-LAST){say('','');return setTimeout(tick,s!==null&&s>62?Math.min(6e5,(s-61)*1000):6e5)}
  if(s>0){const now=s<=60;say(now?String(s):'',s<=10?'last':'near');
   if(s<=10&&now&&!calm){if(s===3&&!danced)danced=Flock.startLine('kick');Sound.tick(s)}}
  else{say(-s<WORDS?'<b>HAPPY NEW YEAR</b><i>'+HOL.nevada().year+'</i>':'','done');if(s===0)Sound.chatter();party(-s)}
  setTimeout(tick,1000-(HOL.time()%1000)+15)}
 tick();
 // while the New Year theme is up: days, hours, minutes and seconds to go, over the foot of the map. The big count above takes over for the last minute.
 if(!HOL.main||HOL.main.key!=='newyear')return;
 const box=document.createElement('div');box.id='countdown';box.setAttribute('role','timer');box.innerHTML='<span></span><b></b>';document.getElementById('skybox').appendChild(box);
 const two=v=>String(v).padStart(2,'0');
 function count(){const n=HOL.nevada(),after=n.month===1&&n.day<=2,year=n.year+(after?0:1);
  // Nevada's clock read as if it had no time zone: no clocks change between now and midnight on the 31st
  const s=Math.max(0,Math.round((Date.UTC(year,0,1)-Date.UTC(n.year,n.month-1,n.day,n.hour,n.minute,n.second))/1000)),d=Math.floor(s/86400);
  box.hidden=!after&&s<=60;box.firstChild.textContent=after?'HAPPY NEW YEAR':'COUNTDOWN TO '+year;
  box.lastChild.textContent=after?year:(d?d+'d ':'')+two(Math.floor(s/3600)%24)+':'+two(Math.floor(s/60)%60)+':'+two(s%60);
  setTimeout(count,1000-(HOL.time()%1000)+15)}
 count();
})();
