// The city: Nevada time of day, clickable skyline, Sphere eye, sky traffic, street traffic, weather board, sign bulbs.
'use strict';
const City=(()=>{
 const sky=$('.sky');
 const inSky=(x,y)=>{const m=sky.getScreenCTM(),p=new DOMPoint(x,y).matrixTransform(m);return{x:p.x,y:p.y}};

 // ---- time of day in Nevada -------------------------------------------------
 const RISE=[6.8,6.5,6.8,6.1,5.6,5.4,5.6,6,6.4,6.8,6.3,6.7],SET=[16.9,17.4,18.8,19.3,19.7,20,20,19.6,18.8,18.1,16.6,16.5];
 let phase='';
 function clock(){
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',hour:'numeric',minute:'2-digit',month:'numeric',hourCycle:'h23'}).formatToParts(new Date(HOL.time())).map(x=>[x.type,x.value]));
  const q=new URLSearchParams(location.search).get('hour');   // ?hour=12 previews another time
  const h=q!==null?+q:+p.hour+p.minute/60,m=p.month-1;
  phase=Math.abs(h-RISE[m])<.7?'dawn':Math.abs(h-SET[m])<.8?'sunset':h>RISE[m]&&h<SET[m]?'day':'night';
  document.body.dataset.time=phase;
  const hh=Math.floor(h),mm=String(Math.floor((h-hh)*60)).padStart(2,'0');
  const zone=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',timeZoneName:'short'}).formatToParts(new Date()).find(x=>x.type==='timeZoneName').value;
  $('#clock').textContent=String(hh).padStart(2,'0')+':'+mm+' '+zone}
 clock();setInterval(clock,5000);

 // ---- Sphere eye -------------------------------------------------------------
 const DOME='M1186 234A50 62 0 0 1 1286 234Z';
 const cp=svgEl('clipPath',{id:'dome'},sky);svgEl('path',{d:DOME},cp);
 const eye=svgEl('g',{'clip-path':'url(#dome)'},sky);
 svgEl('path',{d:DOME,fill:'#1a0a40'},eye);
 const open=svgEl('g',{},eye);
 const grad=(id,stops,o)=>{const e=svgEl('radialGradient',Object.assign({id},o),sky);stops.forEach(([a,c,k])=>svgEl('stop',{offset:a,'stop-color':c,'stop-opacity':k===undefined?1:k},e))};
 grad('eyeball',[[0,'#ffffff'],[.62,'#eaf1ff'],[.86,'#b9c3e6'],[1,'#6f6aa8']]);grad('irisShade',[[0,'#000',.0],[.45,'#fff',.35],[.7,'#fff',.0],[.88,'#000',.25],[1,'#000',.8]]);grad('lidShade',[[0,'#c79aff'],[.7,'#6d36b8'],[1,'#2a1060']],{cy:.75});
 svgEl('ellipse',{cx:1236,cy:205,rx:43,ry:25,fill:'url(#eyeball)'},open);
 for(const d of['M1194 204Q1203 200 1212 203M1202 201L1206 197','M1278 206Q1269 210 1261 206M1270 209L1266 213'])svgEl('path',{d,fill:'none',stroke:'#e0567a','stroke-width':.8,opacity:.5},open);
 const iris=svgEl('g',{},open);
 const ic=svgEl('circle',{cx:1236,cy:205,r:18,fill:'#2aa8ff'},iris);
 for(let i=0;i<44;i++){const a=i*.1428,r=15+(i%3);svgEl('path',{d:'M'+(1236+Math.cos(a)*8)+' '+(205+Math.sin(a)*8)+'L'+(1236+Math.cos(a+.05)*r)+' '+(205+Math.sin(a+.05)*r),stroke:i%2?'#fff':'#041a3a','stroke-width':.8,opacity:i%2?.4:.35},iris)}
 svgEl('circle',{cx:1236,cy:205,r:18,fill:'url(#irisShade)'},iris);
 svgEl('circle',{cx:1236,cy:205,r:8,fill:'#05010f'},iris);
 svgEl('ellipse',{cx:1241,cy:198,rx:4.4,ry:3.2,fill:'#fff'},iris);svgEl('circle',{cx:1230,cy:212,r:1.7,fill:'#fff',opacity:.7},iris);
 svgEl('path',{d:'M1193 205A43 25 0 0 1 1279 205Q1236 186 1193 205Z',fill:'#1a0a40',opacity:.35},open);
 const lid=svgEl('g',{opacity:0},eye);svgEl('ellipse',{cx:1236,cy:205,rx:44,ry:26,fill:'url(#lidShade)'},lid);svgEl('path',{d:'M1193 207Q1236 228 1279 207M1204 214l-4 6M1220 219l-2 7M1236 221v7M1252 219l2 7M1268 214l4 6',fill:'none',stroke:'#1a0a40','stroke-width':2.2,'stroke-linecap':'round'},lid);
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
 const tween=(ms,fn,done)=>{const t0=performance.now();Frame(t=>{const k=clamp((t-t0)/ms,0,1);fn(k);if(k===1){done&&done();return false}})};

 // observation wheel: move rim, spokes and cabins into one group that turns
 const wheel=svgEl('g',{},sky);
 const rim=sky.querySelector('circle[cx="1600"][r="50"]'),spokes=rim.parentNode,legs=spokes.lastElementChild;
 const cabins=[...sky.querySelectorAll(':scope>rect[width="4"][height="4"]')];
 spokes.parentNode.insertBefore(wheel,spokes);
 const turn=svgEl('g',{fill:'none',stroke:'#ffd54a','stroke-width':1.5},wheel);
 [...spokes.children].filter(c=>c!==legs).forEach(c=>turn.appendChild(c));
 cabins.forEach((c,i)=>{c.setAttribute('fill',['#ffe9a8','#ff4fa0','#6ff','#ffe9a8'][i%4]);turn.appendChild(c)});
 let angle=0,boost=0,wt=performance.now();
 Frame(function spin(t){if(calm&&boost<1)return;const dt=Math.min(.05,(t-wt)/1000);wt=t;boost*=Math.pow(.6,dt);angle=(angle+dt*((calm?0:6)+boost))%360;
  turn.setAttribute('transform','rotate('+angle.toFixed(2)+' 1600 188)')});
 hit(1545,132,110,108,'Spin the wheel',()=>{boost=320});

 // drop ride on the tower
 const car=svgEl('rect',{x:1702,y:98,width:20,height:8,rx:3,fill:'#ff4fa0',stroke:'#fff','stroke-width':1},sky);
 let dropping=false;
 hit(1680,28,64,212,'Ride the tower drop',()=>{if(dropping)return;dropping=true;Sound.whee();
  tween(3600,k=>{const y=k<.45?98:k<.62?98+Math.pow((k-.45)/.17,2)*122:k<.75?220-Math.sin((k-.62)/.13*Math.PI)*26:lerp(220,98,sm((k-.75)/.25));
   car.setAttribute('y',y)},()=>dropping=false)});

 // fountains
 const wet=(HOL.main&&HOL.main.water)||'#cfefff',wg=svgEl('linearGradient',{id:'water',gradientUnits:'userSpaceOnUse',x1:0,y1:180,x2:0,y2:240},sky);
 [[0,'#fff',.95],[.5,wet,.8],[1,wet,.35]].forEach(([o,c,k])=>svgEl('stop',{offset:o,'stop-color':c,'stop-opacity':k},wg));
 const mist=svgEl('radialGradient',{id:'mist'},sky);svgEl('stop',{offset:0,'stop-color':wet,'stop-opacity':.5},mist);svgEl('stop',{offset:1,'stop-color':wet,'stop-opacity':0},mist);
 const fog=svgEl('ellipse',{cx:845,cy:238,rx:76,ry:9,fill:'url(#mist)'},sky);
 const jets=Array.from({length:17},()=>svgEl('path',{fill:'url(#water)'},sky)),drops=svgEl('path',{fill:'none',stroke:'#fff','stroke-width':1.5,'stroke-linecap':'round',opacity:.8},sky);
 let dance=0,power=0,wl=0;
 // each jet is a sheet of water: thin at the nozzle, breaking into a plume at the top, with drops coming off it
 function water(now){const on=now<dance;power=clamp(power+(on?1:-1)*Math.min(.05,(now-wl)/1000)*1.6,0,1);wl=now;let d='';
  jets.forEach((j,i)=>{const x=784+i*7.6,big=14+46*Math.abs(Math.sin(now/300+i*.55))*(1-.35*Math.abs(Math.sin(now/900))),h=lerp(5+2*Math.sin(now/500+i),big,power),sway=power*Math.sin(now/420+i*.3)*14,
    X=x+sway,y=240-h,w=1.3+h*.055,f=(v=>v.toFixed(1));
   j.setAttribute('d','M'+f(x-.7)+' 240Q'+f(x+sway*.25-w*.5)+' '+f(240-h*.6)+' '+f(X-w)+' '+f(y+h*.16)+'Q'+f(X-w*.6)+' '+f(y-1)+' '+f(X)+' '+f(y)+'Q'+f(X+w*.9)+' '+f(y)+' '+f(X+w*1.5)+' '+f(y+h*.3)+'Q'+f(X+w*.4)+' '+f(y+h*.2)+' '+f(x+sway*.3+w*.4)+' '+f(240-h*.45)+'L'+f(x+.7)+' 240Z');
   for(let k=0;k<3&&h>12;k++){const u=(now/900+i*.37+k/3)%1;d+='M'+f(X+w+u*(5+k*3)*(i%2?1:-1))+' '+f(y+u*u*h*.9)+'v.1'}});
  drops.setAttribute('d',d);fog.setAttribute('ry',f1(7+power*15));fog.setAttribute('opacity',f1(.35+power*.6));
  return on||power>0||!calm}
 const f1=v=>v.toFixed(1);
 Frame(water);
 const jetsUp=()=>{dance=performance.now()+9000;Frame(water);Sound.fountain(9)};window.fountains=jetsUp;
 hit(780,182,124,58,'Start the fountain show',()=>{jetsUp();if(window.Flock)Flock.bathe()});

 // searchlights from the pyramid
 const beams=svgEl('g',{opacity:0,style:'transition:opacity .5s;pointer-events:none'},sky);
 const bl=[0,1,2].map(i=>{const c=['#ffffff','#7ff4ff','#ff9fd0'][i],lg=svgEl('linearGradient',{id:'ray'+i,x1:0,y1:1,x2:0,y2:0},beams);[[0,.85],[.3,.4],[1,0]].forEach(([o,k])=>svgEl('stop',{offset:o,'stop-color':c,'stop-opacity':k},lg));
  const r=svgEl('g',{},beams);[[34,.3],[22,.4],[9,.6]].forEach(([w,o])=>svgEl('path',{d:'M241.500 168L'+(243-w)+' -70H'+(243+w)+'L244.500 168Z',fill:'url(#ray'+i+')',opacity:o},r));return r});
 let sweep=0;
 function swing(now){bl.forEach((b,i)=>b.setAttribute('transform','rotate('+(Math.sin(now/(700+i*230)+i*2)*55).toFixed(1)+' 243 168)'));
  if(now>=sweep){beams.setAttribute('opacity',0);return false}}
 hit(180,150,130,90,'Sweep the searchlights',()=>{const running=performance.now()<sweep;sweep=performance.now()+8000;beams.setAttribute('opacity',1);if(!running)Frame(swing)});

 hit(1186,170,100,68,'Poke the Sphere',()=>{ci=(ci+1)%colors.length;ic.setAttribute('fill',colors[ci]);wink(500)});

 // ---- phones: the skyline is wider than the screen, so it drifts and can be swiped
 let pan=0,panDir=1,hold=0,drag=null,maxPan=0,vw=1780;
 function fit(){const r=sky.getBoundingClientRect();
  if(r.width/r.height<1780/244*.75){vw=244*r.width/r.height;maxPan=1780-vw;if(!pan)pan=maxPan*.45;sky.setAttribute('preserveAspectRatio','xMidYMax slice')}
  else{vw=1780;maxPan=0;sky.setAttribute('viewBox','0 0 1780 244');sky.setAttribute('preserveAspectRatio','xMidYMax meet')}}
 addEventListener('resize',fit);fit();
 let pt=performance.now();
 Frame(function drift(t){const dt=Math.min(.05,(t-pt)/1000);pt=t;
  if(maxPan){if(!drag&&Date.now()>hold&&!calm){pan+=panDir*14*dt;if(pan>=maxPan){panDir=-1}if(pan<=0)panDir=1}
   pan=clamp(pan,0,maxPan);sky.setAttribute('viewBox',pan.toFixed(1)+' 0 '+vw.toFixed(1)+' 244')}});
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
 // one flyer at a time, never with the helicopters, and none while the tab is hidden: flights don't move there, so they'd all set off stacked
 let held=0;
 function plane(){if(!window.Art)return setTimeout(plane,400);if(document.hidden||document.querySelector('.plane'))return;
  if(document.querySelector('.hl-pack')){clearTimeout(held);held=setTimeout(plane,2000);return}const p=document.createElement('div');p.className='plane';
  p.innerHTML='<span>'+ADS[ad++%ADS.length]+'</span><i></i><div class=flyer></div>';
  const[w,vb,art,odd]=(HOL.main&&RIDES.SKY[HOL.main.key])||RIDES.PLANE,f=p.querySelector('.flyer');if(HOL.main)p.classList.add('seasonal');if(odd)p.classList.add(odd);f.style.setProperty('--w',w+'px');
  p.style.animationPlayState='paused';p.style.visibility='hidden';Art.mount(f,vb,art).then(()=>{p.style.animationPlayState=p.style.visibility=''}).catch(()=>p.remove());
  document.body.appendChild(p);p.addEventListener('animationend',e=>{if(e.target===p)p.remove()})}
 if(!calm){setTimeout(plane,PHONE?6000:HOL.main?1500:5000);setInterval(plane,HOL.main?30000:47000);setInterval(()=>phase==='night'&&Math.random()<.8&&shootingStar(),9000);
  setInterval(()=>!QUIET&&phase!=='day'&&!document.hidden&&Math.random()<.6&&fireworks(3),31000);
  if(HOL.has('newyear'))setInterval(()=>!document.hidden&&fireworks(1),HOL.main.key==='newyear'?1400:5000);
  else if(HOL.main&&HOL.main.sparks)setInterval(()=>!document.hidden&&fireworks(2),7000)}

 // ---- street traffic -------------------------------------------------------------
 const rides=HOL.main&&RIDES.STREET[HOL.main.key];
 let ci2=0;
 function drive(){if(!window.Art)return setTimeout(drive,400);const st=$('#street');if(st.children.length||document.hidden)return;
  const list=rides||RIDES.CARS,[w,art,odd]=list[ci2++%list.length],back=Math.random()<.5,c=document.createElement('div');
  c.className='car'+(back?' back':'');c.style.setProperty('--w',w);
  c.classList.add('seasonal');if(odd)c.classList.add(odd);const b=c.appendChild(document.createElement('div'));b.className='body';b.addEventListener('pointerdown',()=>{Sound.honk();c.classList.add('honk')});
  c.style.animationPlayState='paused';c.style.visibility='hidden';Art.mount(b,'0 0 '+w+' 60',art,{flip:back!==(odd==='reverse')}).then(()=>{c.style.animationPlayState=c.style.visibility='';Sound.pass(15,back?-1:1);if(window.Flock)setTimeout(()=>Flock.ride(back?-1:1),1200)}).catch(()=>c.remove());
  st.appendChild(c);c.addEventListener('animationend',e=>{if(e.target===c)c.remove()})}
 function placeStreet(){$('#street').style.top=(sky.getBoundingClientRect().bottom+scrollY-4)+'px'}
 addEventListener('resize',placeStreet);placeStreet();
 if(!calm){setTimeout(drive,PHONE?3500:rides?600:2500);setInterval(drive,rides?9000:13000)}

 // ---- weather board ---------------------------------------------------------------
 const N=20,flaps=$('#flaps'),cells=Array.from({length:N},()=>flaps.appendChild(document.createElement('b')));
 const CH='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
 function show(text,animate){const s=text.padStart(text.length+Math.floor((N-text.length)/2)).padEnd(N);flaps.setAttribute('aria-label',text);
  cells.forEach((c,i)=>{const end=s[i]===' '?'':s[i];if(c.textContent===end)return;
   let n=animate?4+Math.floor(i/2)+Math.floor(Math.random()*4):0;
   (function flip(){if(n-->0){c.textContent=CH[Math.floor(Math.random()*CH.length)];c.classList.toggle('f');setTimeout(flip,55)}else c.textContent=end})()})}
 // temperature and icon sit by the label; the flaps carry the joke. Solemn holidays get the plain sky instead.
 const next=()=>{const h=HOL.nevada().hour,r=Weather.reading(h);
  if(r){$('#wxicon').innerHTML=r.icon;$('#wxtemp').textContent=r.temp}
  show((r&&(QUIET?r.sky.slice(0,N):Weather.next(h)))||'CHECKING THE SKY',!calm)};
 show('CHECKING THE SKY',false);
 setTimeout(next,1500);setInterval(next,6500);$('#board').addEventListener('click',next);

 // ---- sign: one dead bulb, one that can't make up its mind --------------------------
 const bulbs=document.querySelectorAll('.sign .bb circle');
 bulbs[7].classList.add('dead');bulbs[31].classList.add('flick');

 const M=HOL.main;
 if(M&&M.iris){ic.setAttribute('fill',M.iris);colors=[M.iris,'#ff8a1f','#7dff4a','#c9a0ff']}
 if(M&&M.bulbs)bulbs.forEach((b,i)=>{if(!b.classList.contains('dead'))b.style.fill=M.bulbs[i%M.bulbs.length]});
 if(M&&M.sign){const t=[...document.querySelectorAll('.sign text')].find(t=>t.textContent==='NEVADA'),b=t.getBBox();t.setAttribute('x',b.x+b.width/2);t.setAttribute('text-anchor','middle');t.style.letterSpacing='6px';t.textContent=M.sign}
 if(M&&M.sky)document.body.style.background=M.sky;
 if(M&&M.ground)$('#ground').style.fill=M.ground;
 // April Fools: the sign cannot spell its own name
 if(HOL.has('aprilfools')){const name=[...document.querySelectorAll('.sign text')].find(t=>t.textContent==='FLAMING.OOO');
  name.setAttribute('textLength',Math.round(name.getComputedTextLength()));name.setAttribute('lengthAdjust','spacingAndGlyphs');
  const wrong=['FLAMNIGO.OOO','FLAMINGO.OOO','FLAMING.OOPS','GNIMALF.OOO'];let k=0;
  setInterval(()=>{name.textContent=wrong[k++%wrong.length];setTimeout(()=>name.textContent='FLAMING.OOO',1800)},6000)}

 return{fireworks,plane}
})();
window.City=City;
