// Shared helpers, particle canvas (fireworks, feathers, chips) and the optional sound.
'use strict';
const $=s=>document.querySelector(s);
const rnd=(a,b)=>a+Math.random()*(b-a), pickOne=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), lerp=(a,b,t)=>a+(b-a)*t, sm=x=>x*x*(3-2*x);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const svgEl=(tag,attrs,parent)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e};

const FXCOLORS=()=>(window.HOL&&HOL.main&&HOL.main.colors)||['#ff4fa0','#6ff','#ffd54a','#7dffc4','#c9a0ff'];
const FX=(()=>{
 const c=$('#fx'),g=c.getContext('2d');let parts=[],running=false,t0=0;
 function size(){const r=devicePixelRatio||1;c.width=innerWidth*r;c.height=innerHeight*r;g.setTransform(r,0,0,r,0,0)}
 addEventListener('resize',size);size();
 function run(t){const dt=Math.min(.05,(t-t0)/1000);t0=t;g.clearRect(0,0,innerWidth,innerHeight);
  parts=parts.filter(p=>(p.life-=dt)>0&&p.y<innerHeight+30);
  for(const p of parts){p.vy+=p.g*dt;p.vx*=1-p.drag*dt;p.vy*=1-p.drag*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.spin*dt;
   g.save();g.globalAlpha=Math.min(1,p.life*1.6);g.translate(p.x,p.y);g.rotate(p.a);
   if(p.kind==='spark'){g.fillStyle=p.color;g.shadowColor=p.color;g.shadowBlur=8;g.beginPath();g.arc(0,0,p.r,0,7);g.fill()}
   else if(p.kind==='feather'){g.translate(Math.sin(p.life*7)*7,0);g.fillStyle=p.color;g.beginPath();g.ellipse(0,0,p.r*2.6,p.r*.8,0,0,7);g.fill();g.strokeStyle='#fff8';g.beginPath();g.moveTo(-p.r*2.6,0);g.lineTo(p.r*2.6,0);g.stroke()}
   else if(p.kind==='heart'){const r=p.r;g.fillStyle=p.color;g.beginPath();g.moveTo(0,r);g.bezierCurveTo(-r*1.8,-r*.3,-r*.6,-r*1.5,0,-r*.4);g.bezierCurveTo(r*.6,-r*1.5,r*1.8,-r*.3,0,r);g.fill()}
   else{g.scale(1,Math.abs(Math.cos(p.a*2))*.8+.2);g.fillStyle=p.color;g.beginPath();g.arc(0,0,p.r,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=2.5;g.setLineDash([3,4]);g.beginPath();g.arc(0,0,p.r*.72,0,7);g.stroke()}
   g.restore()}
  if(parts.length)requestAnimationFrame(run);else{running=false;g.clearRect(0,0,innerWidth,innerHeight)}}
 function add(p){if(parts.length>700)return;parts.push(Object.assign({vx:0,vy:0,g:0,drag:0,a:0,spin:0,r:3,life:2},p));
  if(!running){running=true;t0=performance.now();requestAnimationFrame(run)}}
 return{
  firework(x,y){const color=pickOne(FXCOLORS());
   for(let i=0;i<60;i++){const a=rnd(0,6.283),v=rnd(40,190);add({kind:'spark',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:80,drag:1.4,r:rnd(1,2.4),life:rnd(.8,1.7),color})}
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
