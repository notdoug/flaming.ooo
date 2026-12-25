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

// Rain and snow as a few sheets that slide past. The browser moves them by itself, so they cost the page nothing, however slow the phone.
function Fall(holder,{w,h,speed,tilt,sway,draw,alpha}){const c=document.createElement('canvas'),r=Math.min(devicePixelRatio||1,1.5),e=document.createElement('div');c.width=w*r;c.height=h*r;const g=c.getContext('2d');g.scale(r,r);draw(g,w,h);
 e.className='fall';e.style.cssText='--h:'+h+'px;--tilt:'+(tilt||0)+'deg;background-size:'+w+'px '+h+'px;animation-duration:'+(h/speed).toFixed(2)+'s;opacity:'+(alpha||1);let top=e;
 if(sway){top=document.createElement('div');top.className='swayer';top.style.cssText='--sway:'+sway+'px;animation-duration:'+rnd(7,11).toFixed(1)+'s';top.appendChild(e)}
 c.toBlob(b=>{const u=URL.createObjectURL(b);e.style.backgroundImage='url('+u+')';holder.appendChild(top)});return top}
// three depths of snow; the nearest is big, soft and quick
function Snowfall(holder){const k=PHONE?1:2.3;for(const[n0,size,speed,sway,alpha,w0,h]of[[26,2.2,34,14,.75,410,520],[15,4.2,52,24,.95,470,610],[5,8.5,84,40,.5,560,700]]){const n=n0*k,w=w0*k;
 Fall(holder,{w,h,speed,sway,alpha,draw:g=>{for(let i=0;i<n;i++){const r=size*rnd(.7,1.35),x=rnd(r,w-r),y=rnd(0,h),s=Art.sprite(size>3&&size<6&&i%3===0?'flake':'snow','#fff');for(const o of[-h,0,h])g.drawImage(s,x-r,y+o-r,2*r,2*r)}}})}}

const FXCOLORS=()=>(window.HOL&&HOL.main&&HOL.main.colors)||['#ff4fa0','#6ff','#ffd54a','#7dffc4','#c9a0ff'];
const FX=(()=>{
 const c=$('#fx'),g=c.getContext('2d');let parts=[],running=false,t0=0;
 function size(){const r=Math.min(devicePixelRatio||1,innerWidth<=600?1.5:2);c.width=innerWidth*r;c.height=innerHeight*r;g.setTransform(r,0,0,r,0,0)}
 addEventListener('resize',size);size();
 function run(t){const dt=Math.min(.05,(t-t0)/1000);t0=t;g.clearRect(0,0,innerWidth,innerHeight);
  parts=parts.filter(p=>(p.life-=dt)>0&&p.y<innerHeight+30);
  for(const p of parts){if(fx.wind&&p.kind==='feather')p.vx+=(fx.wind*9-p.vx)*dt*1.5;p.vy+=p.g*dt;p.vx*=1-p.drag*dt;p.vy*=1-p.drag*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.spin*dt;
   const k=Math.min(1,p.life*1.6),spr=(kind,r,w,h)=>g.drawImage(Art.sprite(kind,p.color),-r*(w||1),-r*(h||1),2*r*(w||1),2*r*(h||1));if(!window.Art)continue;
   g.save();g.globalAlpha=k;
   if(p.kind==='spark'||p.kind==='flash'){g.globalCompositeOperation='lighter';
    if(p.kind==='spark'){const T=p.tail||.09;g.globalAlpha=k*(p.crackle&&p.life<.5?Math.random():1);g.lineCap='round';g.lineWidth=p.r*.9;const e=g.createLinearGradient(p.x-p.vx*T,p.y-p.vy*T,p.x,p.y);e.addColorStop(0,p.color+'00');e.addColorStop(1,p.color);g.strokeStyle=e;g.beginPath();g.moveTo(p.x-p.vx*T,p.y-p.vy*T);g.lineTo(p.x,p.y);g.stroke()}
    g.translate(p.x,p.y);const r=p.kind==='flash'?p.r*(1.3-k*.5):p.r*3.2;spr('glow',r);if(p.kind==='spark'){g.fillStyle='#fff';g.globalAlpha*=.8;g.beginPath();g.arc(0,0,p.r*.45,0,7);g.fill()}}
   else{g.translate(p.x,p.y);
    if(p.kind==='feather'){g.translate(Math.sin(p.life*4+p.r*9)*14,0);g.rotate(p.a+Math.sin(p.life*4+p.r*9)*.7);g.scale(1,.45+.55*Math.abs(Math.cos(p.life*3+p.r)));spr('feather',p.r*3.2)}
    else if(p.kind==='drop'){g.globalAlpha=k*.85;g.rotate(Math.atan2(p.vy,p.vx));g.fillStyle=p.color;g.beginPath();g.ellipse(0,0,p.r*(1+Math.hypot(p.vx,p.vy)/260),p.r*.7,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(p.r*.3,-p.r*.2,p.r*.3,0,7);g.fill()}
    else if(p.kind==='puff')spr('snow',p.r)
    else if(p.kind==='heart'){g.rotate(Math.sin(p.life*5)*.2);spr('hearts',p.r*1.5)}
    else{g.rotate(p.a);const f=Math.cos(p.a*2);g.fillStyle='#fff';g.scale(1,Math.max(.12,Math.abs(f)));if(Math.abs(f)<.7){g.fillStyle=p.color;g.beginPath();g.ellipse(0,p.r*.22,p.r*.92,p.r*.92,0,0,7);g.fill()}spr('chip',p.r*1.1)}}
   g.restore()}
  if(!parts.length){running=false;g.clearRect(0,0,innerWidth,innerHeight);return false}}
 function add(p){if(parts.length>700)return;parts.push(Object.assign({vx:0,vy:0,g:0,drag:0,a:0,spin:0,r:3,life:2},p));
  if(!running){running=true;t0=performance.now();Frame(run)}}
 const fx={wind:0,
  // four shells: peony (round), willow (gold, long trails), ring (tilted, with a core) and crackle
  firework(x,y){const hex=c=>c.length===4?'#'+[1,2,3].map(i=>c[i]+c[i]).join(''):c,color=hex(pickOne(FXCOLORS())),second=hex(pickOne(FXCOLORS())),type=pickOne(['peony','peony','willow','ring','crackle']),n=type==='willow'?46:type==='ring'?54:64,tip=rnd(0,3.14),flat=rnd(.3,.7);
   add({kind:'flash',x,y,r:90,life:.3,color});
   for(let i=0;i<n;i++){const a=type==='ring'?i/34*6.283:rnd(0,6.283),core=type==='ring'&&i>=34;let v=type==='ring'?core?rnd(10,60):170:Math.sqrt(Math.random())*190+10,vx=Math.cos(a)*v,vy=Math.sin(a)*v;
    if(type==='ring'&&!core){vy*=flat;[vx,vy]=[vx*Math.cos(tip)-vy*Math.sin(tip),vx*Math.sin(tip)+vy*Math.cos(tip)]}
    add({kind:'spark',x,y,vx,vy,g:type==='willow'?95:70,drag:type==='willow'?1.1:1.5,r:rnd(1.2,2.4),life:type==='willow'?rnd(1.4,2.5):rnd(.8,1.7),tail:type==='willow'?.26:.1,crackle:type==='crackle',color:type==='willow'?'#ffcf70':core||(type==='peony'&&v<95)?second:color})}
   Sound.boom()},
  feathers(x,y,n){for(let i=0;i<n;i++)add({kind:'feather',x:x+rnd(-25,25),y:y+rnd(-30,20),vx:rnd(-90,90),vy:rnd(-120,20),g:70,drag:1.8,a:rnd(0,6),spin:rnd(-2,2),r:rnd(2.5,4),life:rnd(2,3.6),color:pickOne(['#ff7aa2','#ff98b6','#ffc0d4'])})},
  splash(x,y,n){const c=/^#[0-9a-f]{6}/i.exec(window.HOL&&HOL.main&&HOL.main.water||'')||['#bfe9ff'];for(let i=0;i<n;i++)add({kind:'drop',x:x+rnd(-14,14),y,vx:rnd(-120,120),vy:rnd(-230,-70),g:520,drag:.3,r:rnd(1.4,3.2),life:rnd(.45,.85),color:c[0]})},
  flurry(x,y,n){for(let i=0;i<n;i++)add({kind:'puff',x:x+rnd(-26,26),y:y+rnd(-8,8),vx:rnd(-110,110),vy:rnd(-130,-10),g:210,drag:1.6,r:rnd(2,5.5),life:rnd(.7,1.4),color:'#ffffff'})},
  heart(x,y){add({kind:'heart',x,y,vx:rnd(-12,12),vy:-45,life:1.6,r:rnd(5,8),color:pickOne(['#ff2e83','#ff9fc4'])})},
  chips(){const n=calm?20:110;for(let i=0;i<n;i++)add({kind:'chip',x:rnd(0,innerWidth),y:rnd(-innerHeight*.6,-20),vx:rnd(-20,20),vy:rnd(40,160),g:260,drag:.25,a:rnd(0,6),spin:rnd(-5,5),r:rnd(8,13),life:4.5,color:pickOne(['#d81e3a','#1f4fa8','#1a8a5a','#222','#7b2ff7'])})}
 };
 return fx;
})();

// The flamingos are real: a flock recorded by Josue Amador at Real de Salinas, Mexico (public domain, archive.org/details/aporee_61683_70940).
// Everything else is made on the spot, from noise and oscillators. Silent until the visitor turns it on; the recording is only fetched then.
const Sound=(()=>{
 let ctx=null,on=false,out,hiss,next=0,tape=null;
 const quiet=()=>!!(window.HOL&&HOL.main&&HOL.main.quiet), live=()=>on&&ctx&&!document.hidden;
 function wake(){if(ctx)return ctx.resume();ctx=new AudioContext();const c=ctx.createDynamicsCompressor();out=ctx.createGain();out.gain.value=.8;out.connect(c).connect(ctx.destination);
  hiss=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);const d=hiss.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;street();
  fetch('snd/flamingos.mp3?v=1').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>ctx.decodeAudioData(b)).then(b=>{tape=b;if(!quiet())chorus()}).catch(()=>{})}
 // the tape: twelve seconds of the whole flock that loop without a seam, then eight single calls
 const CALLS=8,LOOP=12,EACH=.6;
 function chorus(){const n=ctx.createBufferSource(),v=ctx.createGain(),slow=ctx.createOscillator(),k=ctx.createGain();n.buffer=tape;n.loop=true;n.loopStart=.2;n.loopEnd=.2+LOOP;v.gain.value=.05;slow.frequency.value=.05;k.gain.value=.025;slow.connect(k).connect(v.gain);slow.start();n.connect(v).connect(out);n.start(0,rnd(.2,LOOP))}
 const pan=p=>{const n=ctx.createStereoPanner();n.pan.value=clamp(p||0,-1,1);n.connect(out);return n};
 // shape a gain over time: [[seconds, level], ...]
 const env=(t,pts)=>{const v=ctx.createGain();v.gain.setValueAtTime(.0001,t);for(const[s,l]of pts)v.gain.linearRampToValueAtTime(Math.max(.0001,l),t+s);return v};
 const noise=(t,dur,type,f,q)=>{const n=ctx.createBufferSource(),b=ctx.createBiquadFilter();n.buffer=hiss;n.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q||.7;n.connect(b);n.start(t,Math.random()*2);n.stop(t+dur);b.src=n;return b};
 const osc=(t,dur,type,f)=>{const o=ctx.createOscillator();o.type=type;o.frequency.value=f;o.start(t);o.stop(t+dur);return o};
 function tone(f,dur,type,vol,when,to){if(!live())return;const t=ctx.currentTime+(when||0),o=osc(t,dur,type||'square',f);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);o.connect(env(t,[[.004,vol||.05],[dur,0]])).connect(out)}
 // one bird has its say: off the tape, or drawn from the reed below until the tape is in
 function call(vol,p,pitch,n){if(!live())return;if(!tape)return reed(vol,p,pitch,n);const to=pan(p);let t=ctx.currentTime+.01;
  for(let i=0;i<n;i++){const s=ctx.createBufferSource(),v=ctx.createGain(),r=(pitch||1)*rnd(.92,1.12);s.buffer=tape;s.playbackRate.value=r;v.gain.value=vol*1.5;s.connect(v).connect(to);s.start(t,LOOP+.5+Math.floor(Math.random()*CALLS)*EACH,EACH-.05);t+=EACH/r*rnd(.45,.8)}}
 // a goose-like bray: a buzzing reed, roughened, through the resonances of a very long neck
 function reed(vol,p,pitch,n){const base=(pitch||1)*rnd(300,390),to=pan(p);let t=ctx.currentTime+.01;
  for(let i=0;i<n;i++){const d=rnd(.12,.2),o=osc(t,d+.05,'sawtooth',base),rough=osc(t,d+.05,'square',rnd(38,55)),depth=ctx.createGain(),am=ctx.createGain(),e=env(t,[[.018,vol],[d*.55,vol*.8],[d,0]]);
   o.frequency.setValueAtTime(base*.85,t);o.frequency.linearRampToValueAtTime(base*1.16,t+d*.35);o.frequency.linearRampToValueAtTime(base*.8,t+d);
   am.gain.value=.65;depth.gain.value=.35;rough.connect(depth).connect(am.gain);o.connect(am);
   for(const[f,q,g]of[[620,3,1],[1250,6,.8],[2500,8,.35]]){const b=ctx.createBiquadFilter(),v=ctx.createGain();b.type='bandpass';b.frequency.value=f*(pitch||1);b.Q.value=q;v.gain.value=g*3;am.connect(b).connect(v).connect(e)}
   noise(t,d,'bandpass',1700,2).connect(env(t,[[.02,vol*.12],[d,0]])).connect(to);e.connect(to);t+=d+rnd(.03,.1)}}
 // tyres and engines far off, and now and then a flamingo with something to say
 function street(){const t=ctx.currentTime,far=1e7,g=ctx.createGain(),slow=osc(t,far,'sine',.07),k=ctx.createGain();g.gain.value=.05;k.gain.value=.022;slow.connect(k).connect(g.gain);noise(t,far,'lowpass',240).connect(g).connect(out);
  const h=ctx.createGain();h.gain.value=.006;noise(t,far,'bandpass',1400,.5).connect(h).connect(out)}
 setInterval(()=>{if(live()&&!quiet()&&Date.now()>next){next=Date.now()+rnd(4000,11000);call(rnd(.03,.07),rnd(-.8,.8),rnd(.85,1.2),pickOne([1,2,2,3]))}},500);
 const b=$('#snd');
 b.addEventListener('click',()=>{on=!on;if(on){wake();next=Date.now()+900}else ctx.suspend();b.textContent=on?'sound: on':'sound: off';b.setAttribute('aria-pressed',on)});
 document.addEventListener('visibilitychange',()=>{if(ctx&&on)document.hidden?ctx.suspend():ctx.resume()});
 return{
  // a scare: several birds at once
  squawk:()=>{call(.16,rnd(-.4,.4),1.25,3);setTimeout(()=>call(.08,rnd(-.8,.8),1.05,2),160)},
  chatter:()=>{for(let i=0;i<5;i++)setTimeout(()=>call(.05,rnd(-.8,.8),rnd(.85,1.25),2),i*rnd(90,200))},
  honk:()=>{if(!live())return;const t=ctx.currentTime,lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1500;lp.connect(out);for(const f of[392,494])for(const s of[0,.22])osc(t+s,.4,'sawtooth',f).connect(env(t+s,[[.012,.07],[s?.3:.12,.06],[s?.36:.16,0]])).connect(lp)},
  // the thump arrives after the light, then the crackle
  boom:()=>{if(!live())return;const t=ctx.currentTime+rnd(.18,.4),to=pan(rnd(-.6,.6)),n=noise(t,1.1,'lowpass',420);n.frequency.exponentialRampToValueAtTime(70,t+.7);n.connect(env(t,[[.008,.42],[.12,.2],[1,0]])).connect(to);
   const o=osc(t,.4,'sine',95);o.frequency.exponentialRampToValueAtTime(34,t+.35);o.connect(env(t,[[.006,.35],[.38,0]])).connect(to);
   const c=noise(t+.3,1.2,'highpass',2600),v=ctx.createGain();v.gain.value=.0001;for(let i=0;i<22;i++){const s=t+.35+Math.random()*.95;v.gain.setValueAtTime(rnd(.02,.07)*(1.4-(s-t)),s);v.gain.setValueAtTime(.0001,s+.012)}c.connect(v).connect(to)},
  splash:()=>{if(!live())return;const t=ctx.currentTime,n=noise(t,.45,'bandpass',1900,.8);n.frequency.exponentialRampToValueAtTime(650,t+.4);n.connect(env(t,[[.02,.09],[.42,0]])).connect(pan(rnd(-.5,.5)))},
  fountain:s=>{if(!live())return;const t=ctx.currentTime;noise(t,s,'bandpass',1500,.4).connect(env(t,[[1,.07],[s-1.2,.06],[s,0]])).connect(out)},
  // something driving by, left to right or back
  pass:(s,dir)=>{if(!live())return;const t=ctx.currentTime,p=pan(-dir),n=noise(t,s,'lowpass',240);p.pan.linearRampToValueAtTime(dir,t+s);n.frequency.linearRampToValueAtTime(520,t+s*.5);n.frequency.linearRampToValueAtTime(200,t+s);n.connect(env(t,[[s*.5,.16],[s,0]])).connect(p)},
  rotor:(s,dir)=>{if(!live())return;const t=ctx.currentTime,p=pan(-dir),chop=ctx.createGain(),lfo=osc(t,s,'sawtooth',11.5),k=ctx.createGain();chop.gain.value=.5;k.gain.value=-.5;lfo.connect(k).connect(chop.gain);p.pan.linearRampToValueAtTime(dir,t+s);noise(t,s,'lowpass',330).connect(chop).connect(env(t,[[s*.5,.3],[s,0]])).connect(p)},
  thunder:()=>{if(!live())return;const t=ctx.currentTime+rnd(.5,1.6),n=noise(t,4,'lowpass',160),p=pan(rnd(-.5,.5));n.frequency.linearRampToValueAtTime(60,t+3.5);n.connect(env(t,[[.05,.5],[.35,.22],[.7,.42],[1.5,.18],[2.1,.26],[4,0]])).connect(p)},
  // the last ten seconds of the year
  tick:s=>tone(s<=3?880:660,.12,'sine',.09),
  whee:()=>tone(900,.8,'sine',.06,0,180)
 }
})();
