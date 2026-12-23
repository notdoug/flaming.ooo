// The city: Nevada time of day, clickable skyline, Sphere eye, sky traffic, street traffic, flip board, sign bulbs.
'use strict';
const City=(()=>{
 const sky=$('.sky');
 const inSky=(x,y)=>{const m=sky.getScreenCTM(),p=new DOMPoint(x,y).matrixTransform(m);return{x:p.x,y:p.y}};

 // ---- time of day in Nevada -------------------------------------------------
 const RISE=[6.8,6.5,6.8,6.1,5.6,5.4,5.6,6,6.4,6.8,6.3,6.7],SET=[16.9,17.4,18.8,19.3,19.7,20,20,19.6,18.8,18.1,16.6,16.5];
 let phase='';
 function clock(){
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',hour:'numeric',minute:'2-digit',month:'numeric',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
  const q=new URLSearchParams(location.search).get('hour');   // ?hour=12 previews another time
  const h=q!==null?+q:+p.hour+p.minute/60,m=p.month-1;
  phase=Math.abs(h-RISE[m])<.7?'dawn':Math.abs(h-SET[m])<.8?'sunset':h>RISE[m]&&h<SET[m]?'day':'night';
  document.body.dataset.time=phase;
  const hh=Math.floor(h),mm=String(Math.floor((h-hh)*60)).padStart(2,'0');
  $('#clock').textContent=((hh+11)%12+1)+':'+mm+(hh<12?' AM':' PM')+' in Nevada'}
 clock();setInterval(clock,30000);

 // ---- Sphere eye -------------------------------------------------------------
 const DOME='M1186 234A50 62 0 0 1 1286 234Z';
 const cp=svgEl('clipPath',{id:'dome'},sky);svgEl('path',{d:DOME},cp);
 const eye=svgEl('g',{'clip-path':'url(#dome)'},sky);
 svgEl('path',{d:DOME,fill:'#1a0a40'},eye);
 const open=svgEl('g',{},eye);
 svgEl('ellipse',{cx:1236,cy:205,rx:43,ry:25,fill:'#f4f8ff'},open);
 const iris=svgEl('g',{},open);
 const ic=svgEl('circle',{cx:1236,cy:205,r:17,fill:'#2aa8ff',stroke:'#0b3f8a','stroke-width':3},iris);
 svgEl('circle',{cx:1236,cy:205,r:8,fill:'#05010f'},iris);
 svgEl('circle',{cx:1241,cy:199,r:3.5,fill:'#fff'},iris);
 const lid=svgEl('path',{d:'M1193 205Q1236 222 1279 205',fill:'none',stroke:'#c9a0ff','stroke-width':3,opacity:0},eye);
 svgEl('path',{d:DOME,fill:'none',stroke:'#9cf','stroke-opacity':.6,'stroke-width':2},eye);
 let shut=false,colors=['#2aa8ff','#ff4fa0','#7dffc4','#ffd54a'],ci=0;
 function wink(ms){if(shut)return;shut=true;open.style.transform='scaleY(.04)';lid.setAttribute('opacity',1);
  setTimeout(()=>{open.style.transform='';lid.setAttribute('opacity',0);shut=false},ms||220)}
 open.style.cssText='transform-origin:1236px 205px;transition:transform .12s';
 let looked=0;
 function look(x,y){const c=inSky(1236,205),dx=x-c.x,dy=y-c.y,d=Math.hypot(dx,dy)||1,k=Math.min(1,d/220);
  iris.style.transform='translate('+(dx/d*20*k).toFixed(1)+'px,'+(dy/d*9*k).toFixed(1)+'px)';looked=Date.now()}
 iris.style.transition='transform .15s';
 addEventListener('pointermove',e=>look(e.clientX,e.clientY),{passive:true});
 addEventListener('pointerdown',e=>look(e.clientX,e.clientY),{passive:true});
 setInterval(()=>{if(Date.now()-looked>4000){iris.style.transform='translate('+rnd(-16,16)+'px,'+rnd(-5,5)+'px)'}if(Math.random()<.35)wink(160)},2600);

 // ---- clickable landmarks ----------------------------------------------------
 function hit(x,y,w,h,label,fn){const r=svgEl('rect',{x,y,width:w,height:h,fill:'transparent',class:'hit',tabindex:0,role:'button','aria-label':label},sky);
  svgEl('title',{},r).textContent=label;
  r.addEventListener('click',fn);r.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn()}})}
 const tween=(ms,fn,done)=>{const t0=performance.now();(function f(t){const k=clamp((t-t0)/ms,0,1);fn(k);if(k<1)requestAnimationFrame(f);else done&&done()})(t0)};

 // observation wheel: move rim, spokes and cabins into one group that turns
 const wheel=svgEl('g',{},sky);
 const rim=sky.querySelector('circle[cx="1600"][r="50"]'),spokes=rim.parentNode,legs=spokes.lastElementChild;
 const cabins=[...sky.querySelectorAll(':scope>rect[width="4"][height="4"]')];
 spokes.parentNode.insertBefore(wheel,spokes);
 const turn=svgEl('g',{fill:'none',stroke:'#ffd54a','stroke-width':1.5},wheel);
 [...spokes.children].filter(c=>c!==legs).forEach(c=>turn.appendChild(c));
 cabins.forEach((c,i)=>{c.setAttribute('fill',['#ffe9a8','#ff4fa0','#6ff','#ffe9a8'][i%4]);turn.appendChild(c)});
 let angle=0,boost=0,wt=performance.now();
 (function spin(t){const dt=Math.min(.05,(t-wt)/1000);wt=t;boost*=Math.pow(.6,dt);angle=(angle+dt*((calm?0:6)+boost))%360;
  turn.setAttribute('transform','rotate('+angle.toFixed(2)+' 1600 188)');requestAnimationFrame(spin)})(wt);
 hit(1545,132,110,108,'Spin the wheel',()=>{boost=320});

 // drop ride on the tower
 const car=svgEl('rect',{x:1702,y:98,width:20,height:8,rx:3,fill:'#ff4fa0',stroke:'#fff','stroke-width':1},sky);
 let dropping=false;
 hit(1680,28,64,212,'Ride the tower drop',()=>{if(dropping)return;dropping=true;Sound.whee();
  tween(3600,k=>{const y=k<.45?98:k<.62?98+Math.pow((k-.45)/.17,2)*122:k<.75?220-Math.sin((k-.62)/.13*Math.PI)*26:lerp(220,98,sm((k-.75)/.25));
   car.setAttribute('y',y)},()=>dropping=false)});

 // fountains
 const jets=Array.from({length:17},(_,i)=>svgEl('path',{fill:'none',stroke:'#cfefff','stroke-width':2,'stroke-linecap':'round',opacity:.75},sky));
 let dance=0;
 if(HOL.main&&HOL.main.water)jets.forEach(j=>j.setAttribute('stroke',HOL.main.water));
 function water(now){const on=now<dance;
  jets.forEach((j,i)=>{const x=784+i*7.6,h=on?14+44*Math.abs(Math.sin(now/300+i*.55))*(1-.35*Math.abs(Math.sin(now/900))):5+2*Math.sin(now/500+i),
   sway=on?Math.sin(now/420+i*.3)*14:0;
   j.setAttribute('d','M'+x+' 240Q'+(x+sway*.3)+' '+(240-h)+' '+(x+sway)+' '+(240-h*.82))});
  if(on||!calm)requestAnimationFrame(water)}
 requestAnimationFrame(water);
 hit(780,182,124,58,'Start the fountain show',()=>{dance=performance.now()+9000;if(calm)requestAnimationFrame(water)});

 // searchlights from the pyramid
 const beams=svgEl('g',{opacity:0,style:'transition:opacity .5s;pointer-events:none'},sky);
 const bl=[0,1,2].map(i=>svgEl('path',{d:'M241 168L215 -60H271L245 168Z',fill:['#fff','#6ff','#ff9fd0'][i],opacity:.28},beams));
 let sweep=0;
 function swing(now){bl.forEach((b,i)=>b.setAttribute('transform','rotate('+(Math.sin(now/(700+i*230)+i*2)*55).toFixed(1)+' 243 168)'));
  if(now<sweep)requestAnimationFrame(swing);else beams.setAttribute('opacity',0)}
 hit(180,150,130,90,'Sweep the searchlights',()=>{const running=performance.now()<sweep;sweep=performance.now()+8000;beams.setAttribute('opacity',1);if(!running)requestAnimationFrame(swing)});

 hit(1186,170,100,68,'Poke the Sphere',()=>{ci=(ci+1)%colors.length;ic.setAttribute('fill',colors[ci]);wink(500)});

 // ---- phones: the skyline is wider than the screen, so it drifts and can be swiped
 let pan=0,panDir=1,hold=0,drag=null,maxPan=0,vw=1780;
 function fit(){const r=sky.getBoundingClientRect();
  if(r.width/r.height<1780/244*.75){vw=244*r.width/r.height;maxPan=1780-vw;if(!pan)pan=maxPan*.45;sky.setAttribute('preserveAspectRatio','xMidYMax slice')}
  else{vw=1780;maxPan=0;sky.setAttribute('viewBox','0 0 1780 244');sky.setAttribute('preserveAspectRatio','xMidYMax meet')}}
 addEventListener('resize',fit);fit();
 let pt=performance.now();
 (function drift(t){const dt=Math.min(.05,(t-pt)/1000);pt=t;
  if(maxPan){if(!drag&&Date.now()>hold&&!calm){pan+=panDir*14*dt;if(pan>=maxPan){panDir=-1}if(pan<=0)panDir=1}
   pan=clamp(pan,0,maxPan);sky.setAttribute('viewBox',pan.toFixed(1)+' 0 '+vw.toFixed(1)+' 244')}
  requestAnimationFrame(drift)})(pt);
 sky.addEventListener('pointerdown',e=>{if(maxPan)drag={x:e.clientX,p:pan,moved:false}});
 addEventListener('pointermove',e=>{if(!drag)return;const d=e.clientX-drag.x;if(Math.abs(d)>6)drag.moved=true;pan=drag.p-d*244/sky.getBoundingClientRect().height;hold=Date.now()+8000});
 addEventListener('pointerup',()=>setTimeout(()=>drag=null,0));addEventListener('pointercancel',()=>drag=null);
 sky.addEventListener('click',e=>{if(drag&&drag.moved){e.stopPropagation();return}
  if(!e.target.classList.contains('hit'))FX.firework(e.clientX,e.clientY)},true);

 // ---- sky traffic --------------------------------------------------------------
 function fireworks(n){const h=sky.getBoundingClientRect().height;for(let i=0;i<n;i++)setTimeout(()=>FX.firework(rnd(.1,.9)*innerWidth,rnd(.12,.55)*h),i*320)}
 function shootingStar(){const s=document.createElement('div');s.className='shoot';s.style.left=rnd(10,70)+'vw';s.style.top=rnd(1,8)+'vh';document.body.appendChild(s);setTimeout(()=>s.remove(),1400)}
 const ADS=['NOTHING YOU CAN EAT','FREE PARKING FOR FLAMINGOS','NOTHING: NOW 20% OFF','YOU ARE HERE. WHY?','WHAT HAPPENS HERE IS NOTHING','NOW HIRING: NOBODY','VISIT OUR WORLD-FAMOUS NOTHING','FLAMINGOS DRINK FREE'];
 const SEASON=[HOL.main,...HOL.extras].filter(Boolean),QUIET=!!(HOL.main&&HOL.main.quiet);
 if(SEASON.length){const theirs=SEASON.flatMap(t=>t.ads);if(!QUIET&&!SEASON.some(t=>t.key==='aprilfools'))theirs.push(ADS[0]);ADS.length=0;ADS.push(...theirs)}
 let ad=0;
 const SLEIGH='<svg viewBox="0 0 190 50" width="170"><path d="M6 14q0 20 18 20h30q14 0 16-14l-6 0q-4 8-14 6V14Z" fill="#d81e3a" stroke="#ffd54a" stroke-width="2"/><path d="M4 40h60q10 0 10-9" stroke="#ffd54a" stroke-width="3" fill="none"/><circle cx="32" cy="10" r="8" fill="#ffd2c4"/><path d="M24 8q6-14 20-2Z" fill="#d81e3a"/><circle cx="44" cy="6" r="3" fill="#fff"/><path d="M26 13q6 12 14 0Z" fill="#fff"/><path d="M22 18h20v12H22Z" fill="#d81e3a"/><path d="M66 24L96 22M126 24L140 22" stroke="#ffd54a" stroke-width="1.5"/>'+[96,140].map(x=>'<g transform="translate('+x+' 0)" stroke="#a8682a" stroke-linecap="round" fill="none"><ellipse cx="14" cy="27" rx="15" ry="8" fill="#a8682a"/><path d="M26 24L34 13" stroke-width="7"/><path d="M33 11l-4-9M31 6l-6-2M36 11l4-9M38 6l6-2" stroke="#e8c090" stroke-width="2"/><path d="M5 32l-6 12M12 34l-2 12M22 34l6 11M27 31l11 8" stroke-width="3"/><circle cx="39" cy="15" r="2.5" fill="#ff2a2a" stroke="none"/></g>').join('')+'</svg>';
 const WITCH='<svg viewBox="0 0 120 70" width="110" overflow="visible"><path d="M8 46L104 40" stroke="#a8682a" stroke-width="5" stroke-linecap="round"/><path d="M22 46L-4 32L2 46L-6 58L22 50Z" fill="#e8b02a"/><path d="M52 44Q40 20 66 20L78 42Z" fill="#3a1070" stroke="#c9a0ff" stroke-width="2"/><path d="M54 28Q30 24 16 34Q36 32 50 40Z" fill="#3a1070" stroke="#c9a0ff" stroke-width="1.5"/><circle cx="70" cy="17" r="8" fill="#8ae06a"/><path d="M76 18l9 4-9 2Z" fill="#8ae06a"/><ellipse cx="68" cy="11" rx="16" ry="3.5" fill="#17101f" stroke="#c9a0ff"/><path d="M59 10Q62-2 54-12Q76-6 78 10Z" fill="#17101f" stroke="#c9a0ff"/><path d="M68 40L86 52" stroke="#17101f" stroke-width="6" stroke-linecap="round"/></svg>';
 function plane(){const p=document.createElement('div');p.className='plane';
  p.innerHTML='<span>'+ADS[ad++%ADS.length]+'</span><i></i><svg viewBox="0 0 64 28" width="52"><path d="M4 14Q10 8 40 9Q60 10 62 15Q56 20 36 20L12 19Z" fill="#eee"/><path d="M8 13L2 2H10L20 12Z" fill="#d81e3a"/><path d="M28 16L18 27H28L44 17Z" fill="#1f4fa8"/><circle cx="50" cy="13" r="2" fill="#1f4fa8"/></svg>';
  if(HOL.has('christmas')&&HOL.main.plane==='santa')p.querySelector('svg').outerHTML=SLEIGH;
  if(HOL.main&&HOL.main.plane==='witch')p.querySelector('svg').outerHTML=WITCH;
  document.body.appendChild(p);p.addEventListener('animationend',e=>{if(e.target===p)p.remove()})}
 if(!calm){setTimeout(plane,5000);setInterval(plane,47000);setInterval(()=>phase==='night'&&Math.random()<.8&&shootingStar(),9000);
  setInterval(()=>!QUIET&&phase!=='day'&&!document.hidden&&Math.random()<.6&&fireworks(3),31000);
  if(HOL.has('newyear'))setInterval(()=>!document.hidden&&fireworks(1),HOL.main.key==='newyear'?1400:5000);
  else if(HOL.main&&HOL.main.sparks)setInterval(()=>!document.hidden&&fireworks(2),7000)}

 if(HOL.has('newyear')&&!calm)setInterval(()=>{const n=HOL.nevada();if(n.month===1&&n.day===1&&n.hour===0&&n.minute<10&&!document.hidden){fireworks(5);FX.chips()}},2500);

 // ---- street traffic -------------------------------------------------------------
 const wheels=(a,b)=>[a,b].map(x=>'<circle cx="'+x+'" cy="34" r="7" fill="#0b0420" stroke="#6ff" stroke-width="2"/><circle cx="'+x+'" cy="34" r="2" fill="#fff"/>').join('');
 const bird='<path d="M46 20C38 14 42 3 50 5c5 1 5 7 0 8" stroke="#ff7aa2" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M49 9l6 5-7 1z" fill="#222"/><ellipse cx="44" cy="22" rx="10" ry="7" fill="#ff7aa2"/>';
 const CARS=[
  [110,bird+'<path d="M2 24L12 20H38L40 24H60L68 13L71 14L65 24L104 26L108 33H2Z" fill="#ff4fa0" stroke="#ffd9ea" stroke-width="1.5"/><path d="M2 24L0 16L12 24" fill="#ff4fa0"/>'+wheels(24,86)],
  [170,'<path d="M2 32V18L14 10H138L152 20L166 23L168 32Z" fill="#f4f0ff" stroke="#6ff" stroke-width="1.5"/>'+[18,42,66,90,114].map(x=>'<rect x="'+x+'" y="14" width="19" height="8" rx="2" fill="#2a1b55"/>').join('')+wheels(28,142)],
  [100,'<path d="M2 32V22L18 20L30 9H66L80 20L97 23V32Z" fill="#ffd54a" stroke="#fff" stroke-width="1.5"/><path d="M33 13H47V20H25ZM51 13H64L74 20H51Z" fill="#2a1b55"/><rect x="40" y="3" width="18" height="6" fill="#fff"/>'+wheels(23,77)]];
 let ci2=0;
 function drive(){const st=$('#street');if(st.children.length||document.hidden)return;
  const[w,art]=CARS[ci2++%CARS.length],back=Math.random()<.5,c=document.createElement('div');
  c.className='car'+(back?' back':'');c.style.setProperty('--w',w);
  c.innerHTML='<svg viewBox="0 0 '+w+' 42">'+art+'</svg>';c.querySelector('svg').addEventListener('pointerdown',()=>{Sound.honk();c.classList.add('honk')});
  st.appendChild(c);c.addEventListener('animationend',e=>{if(e.target===c)c.remove()})}
 function placeStreet(){$('#street').style.top=(sky.getBoundingClientRect().bottom+scrollY-4)+'px'}
 addEventListener('resize',placeStreet);placeStreet();
 if(!calm){setTimeout(drive,2500);setInterval(drive,13000)}

 // ---- flip board ------------------------------------------------------------------
 const LINES=['ABSOLUTELY NOTHING','STILL NOTHING','NOTHING, BUT LOUDER','FRESH HOT NOTHING','NOTHING (NO REFUNDS)','PREMIUM NOTHING','NOTHING SINCE 2026','ASK ABOUT NOTHING'];
 const seasonal=SEASON.flatMap(t=>t.board);
 if(seasonal.length){const base=QUIET?[]:LINES.slice(0,2);LINES.length=0;LINES.push(...seasonal,...base)}
 // time left until the new year, on Nevada time
 function countdown(){const n=HOL.nevada();if(n.month===1)return'HAPPY '+n.year;
  let s=Math.max(0,(Date.UTC(n.year+1,0,1)-Date.UTC(n.year,n.month-1,n.day,n.hour,n.minute,n.second))/1000);
  const d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60);return d?d+'D '+h+'H '+m+'M TO '+(n.year+1):h+'H '+m+'M '+Math.floor(s%60)+'S LEFT'}
 const text=l=>l==='COUNTDOWN'?countdown():l;
 const N=Math.max(20,...LINES.map(l=>l.length)),flaps=$('#flaps'),cells=Array.from({length:N},()=>flaps.appendChild(document.createElement('b')));
 const CH='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
 let li=0;
 function show(text,animate){const s=text.padStart(text.length+Math.floor((N-text.length)/2)).padEnd(N);flaps.setAttribute('aria-label',text);
  cells.forEach((c,i)=>{const end=s[i]===' '?'':s[i];if(c.textContent===end)return;
   let n=animate?4+Math.floor(i/2)+Math.floor(Math.random()*4):0;
   (function flip(){if(n-->0){c.textContent=CH[Math.floor(Math.random()*CH.length)];c.classList.toggle('f');setTimeout(flip,55)}else c.textContent=end})()})}
 show(text(LINES[0]),false);
 const next=()=>show(text(LINES[li=(li+1)%LINES.length]),!calm);
 setInterval(()=>{if(LINES[li]==='COUNTDOWN')show(countdown(),false)},1000);
 setInterval(next,6500);$('#board').addEventListener('click',next);

 // ---- sign: one dead bulb, one that can't make up its mind --------------------------
 const bulbs=document.querySelectorAll('.sign .bb circle');
 bulbs[7].classList.add('dead');bulbs[31].classList.add('flick');

 const M=HOL.main;
 if(M&&M.iris){ic.setAttribute('fill',M.iris);colors=[M.iris,'#ff8a1f','#7dff4a','#c9a0ff']}
 if(M&&M.bulbs)bulbs.forEach((b,i)=>{if(!b.classList.contains('dead'))b.style.fill=M.bulbs[i%M.bulbs.length]});
 if(M&&M.sky)document.body.style.background=M.sky;
 // April Fools: the sign cannot spell its own name
 if(HOL.has('aprilfools')){const name=[...document.querySelectorAll('.sign text')].find(t=>t.textContent==='FLAMING.OOO');
  name.setAttribute('textLength',Math.round(name.getComputedTextLength()));name.setAttribute('lengthAdjust','spacingAndGlyphs');
  const wrong=['FLAMNIGO.OOO','FLAMINGO.OOO','FLAMING.OOPS','GNIMALF.OOO'];let k=0;
  setInterval(()=>{name.textContent=wrong[k++%wrong.length];setTimeout(()=>name.textContent='FLAMING.OOO',1800)},6000)}

 return{fireworks,plane}
})();
window.City=City;
