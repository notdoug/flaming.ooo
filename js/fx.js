// Shared helpers, particle canvas (fireworks, feathers, chips) and the optional sound.
'use strict';
const $=s=>document.querySelector(s);
const rnd=(a,b)=>a+Math.random()*(b-a), pickOne=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), lerp=(a,b,t)=>a+(b-a)*t, sm=x=>x*x*(3-2*x);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const svgEl=(tag,attrs,parent)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e};

// One clock for everything drawn by script: on phones all of it moves in the same frame, 30 times a second, and the frames
// between are free. A function that returns false is dropped.
const PHONE=innerWidth<=600;
const Frame=(()=>{const fns=new Set(),gap=PHONE?31:0;let last=0;
 function run(t){requestAnimationFrame(run);if(t-last<gap)return;last=t;for(const f of fns)try{if(f(t)===false)fns.delete(f)}catch(e){fns.delete(f);setTimeout(()=>{throw e})}}
 requestAnimationFrame(run);return f=>fns.add(f)})();

const FXCOLORS=()=>(window.HOL&&HOL.main&&HOL.main.colors)||['#ff4fa0','#6ff','#ffd54a','#7dffc4','#c9a0ff'];
const FX=(()=>{
 const c=$('#fx'),g=c.getContext('2d');let parts=[],running=false,t0=0;
 function size(){const r=Math.min(devicePixelRatio||1,innerWidth<=600?1.5:2);c.width=innerWidth*r;c.height=innerHeight*r;g.setTransform(r,0,0,r,0,0)}
 addEventListener('resize',size);size();
 function run(t){const dt=Math.min(.05,(t-t0)/1000);t0=t;g.clearRect(0,0,innerWidth,innerHeight);
  parts=parts.filter(p=>(p.life-=dt)>0&&p.y<innerHeight+30);
  for(const p of parts){p.vy+=p.g*dt;p.vx*=1-p.drag*dt;p.vy*=1-p.drag*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.spin*dt;
   const k=Math.min(1,p.life*1.6),spr=(kind,r,w,h)=>g.drawImage(Art.sprite(kind,p.color),-r*(w||1),-r*(h||1),2*r*(w||1),2*r*(h||1));if(!window.Art)continue;
   g.save();g.globalAlpha=k;
   if(p.kind==='spark'||p.kind==='flash'){g.globalCompositeOperation='lighter';
    if(p.kind==='spark'){const T=p.tail||.09;g.globalAlpha=k*(p.crackle&&p.life<.5?Math.random():1);g.lineCap='round';g.lineWidth=p.r*.9;const e=g.createLinearGradient(p.x-p.vx*T,p.y-p.vy*T,p.x,p.y);e.addColorStop(0,p.color+'00');e.addColorStop(1,p.color);g.strokeStyle=e;g.beginPath();g.moveTo(p.x-p.vx*T,p.y-p.vy*T);g.lineTo(p.x,p.y);g.stroke()}
    g.translate(p.x,p.y);const r=p.kind==='flash'?p.r*(1.3-k*.5):p.r*3.2;spr('glow',r);if(p.kind==='spark'){g.fillStyle='#fff';g.globalAlpha*=.8;g.beginPath();g.arc(0,0,p.r*.45,0,7);g.fill()}}
   else{g.translate(p.x,p.y);
    if(p.kind==='feather'){g.translate(Math.sin(p.life*4+p.r*9)*14,0);g.rotate(p.a+Math.sin(p.life*4+p.r*9)*.7);g.scale(1,.45+.55*Math.abs(Math.cos(p.life*3+p.r)));spr('feather',p.r*3.2)}
    else if(p.kind==='heart'){g.rotate(Math.sin(p.life*5)*.2);spr('hearts',p.r*1.5)}
    else{g.rotate(p.a);const f=Math.cos(p.a*2);g.fillStyle='#fff';g.scale(1,Math.max(.12,Math.abs(f)));if(Math.abs(f)<.7){g.fillStyle=p.color;g.beginPath();g.ellipse(0,p.r*.22,p.r*.92,p.r*.92,0,0,7);g.fill()}spr('chip',p.r*1.1)}}
   g.restore()}
  if(!parts.length){running=false;g.clearRect(0,0,innerWidth,innerHeight);return false}}
 function add(p){if(parts.length>700)return;parts.push(Object.assign({vx:0,vy:0,g:0,drag:0,a:0,spin:0,r:3,life:2},p));
  if(!running){running=true;t0=performance.now();Frame(run)}}
 return{
  // four shells: peony (round), willow (gold, long trails), ring (tilted, with a core) and crackle
  firework(x,y){const hex=c=>c.length===4?'#'+[1,2,3].map(i=>c[i]+c[i]).join(''):c,color=hex(pickOne(FXCOLORS())),second=hex(pickOne(FXCOLORS())),type=pickOne(['peony','peony','willow','ring','crackle']),n=type==='willow'?46:type==='ring'?54:64,tip=rnd(0,3.14),flat=rnd(.3,.7);
   add({kind:'flash',x,y,r:90,life:.3,color});
   for(let i=0;i<n;i++){const a=type==='ring'?i/34*6.283:rnd(0,6.283),core=type==='ring'&&i>=34;let v=type==='ring'?core?rnd(10,60):170:Math.sqrt(Math.random())*190+10,vx=Math.cos(a)*v,vy=Math.sin(a)*v;
    if(type==='ring'&&!core){vy*=flat;[vx,vy]=[vx*Math.cos(tip)-vy*Math.sin(tip),vx*Math.sin(tip)+vy*Math.cos(tip)]}
    add({kind:'spark',x,y,vx,vy,g:type==='willow'?95:70,drag:type==='willow'?1.1:1.5,r:rnd(1.2,2.4),life:type==='willow'?rnd(1.4,2.5):rnd(.8,1.7),tail:type==='willow'?.26:.1,crackle:type==='crackle',color:type==='willow'?'#ffcf70':core||(type==='peony'&&v<95)?second:color})}
   Sound.boom()},
  feathers(x,y,n){for(let i=0;i<n;i++)add({kind:'feather',x:x+rnd(-25,25),y:y+rnd(-30,20),vx:rnd(-90,90),vy:rnd(-120,20),g:70,drag:1.8,a:rnd(0,6),spin:rnd(-2,2),r:rnd(2.5,4),life:rnd(2,3.6),color:pickOne(['#ff7aa2','#ff98b6','#ffc0d4'])})},
  heart(x,y){add({kind:'heart',x,y,vx:rnd(-12,12),vy:-45,life:1.6,r:rnd(5,8),color:pickOne(['#ff2e83','#ff9fc4'])})},
  chips(){const n=calm?20:110;for(let i=0;i<n;i++)add({kind:'chip',x:rnd(0,innerWidth),y:rnd(-innerHeight*.6,-20),vx:rnd(-20,20),vy:rnd(40,160),g:260,drag:.25,a:rnd(0,6),spin:rnd(-5,5),r:rnd(8,13),life:4.5,color:pickOne(['#d81e3a','#1f4fa8','#1a8a5a','#222','#7b2ff7'])})}
 }
})();

// Synthesised beeps. Silent until the visitor turns sound on.
const Sound=(()=>{
 let ctx=null,on=false;
 function tone(f,dur,type,vol,when,to){if(!on)return;const t=ctx.currentTime+(when||0),o=ctx.createOscillator(),v=ctx.createGain();
  o.type=type||'square';o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);
  v.gain.setValueAtTime(vol||.05,t);v.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(v).connect(ctx.destination);o.start(t);o.stop(t+dur)}
 const b=$('#snd');
 b.addEventListener('click',()=>{on=!on;if(on){ctx=ctx||new AudioContext();ctx.resume()}b.textContent=on?'sound: on':'sound: off';b.setAttribute('aria-pressed',on);tone(660,.12)});
 return{
  tick:()=>tone(rnd(500,700),.03,'square',.02),
  clunk:()=>tone(160,.12,'triangle',.12,0,60),
  win:()=>[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,.18,'square',.05,i*.11)),
  lose:()=>{tone(300,.25,'sawtooth',.04,0,200);tone(220,.4,'sawtooth',.04,.22,110)},
  squawk:()=>tone(900,.18,'sawtooth',.05,0,420),
  honk:()=>{tone(330,.16,'square',.06);tone(330,.3,'square',.06,.22)},
  boom:()=>tone(120,.35,'triangle',.07,0,40),
  whee:()=>tone(900,.8,'sine',.06,0,180)
 }
})();
