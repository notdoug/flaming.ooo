// The flamingos. Each bird does one thing at a time and walking birds never step into each other.
'use strict';
const Flock=(()=>{
 const flock=$('#flock'),birds=[];
 const small=innerWidth<=600;
 const BASE=small?56:96,UNIT=BASE/96;
 const W=()=>document.documentElement.clientWidth,H=()=>document.body.clientHeight;
 // the lowest a flamingo's feet may go: on phones, the top of the weather board
 const FLOOR=()=>small?H()-(innerHeight-$('#board').getBoundingClientRect().top):H();
 const L1=44,L2=46,GY=300,HY=214,S=20,STANCE=.62,CYCLE=2*S/STANCE;
 // neck: two bezier segments from the body to the head: awake, asleep (folded back) and feeding (head upside down at the ground)
 const NA=[96,150,60,110,70,30,112,38,130,40,128,56,118,58],
       NS=[96,150,64,110,66,62,100,66,128,70,146,108,134,136],
       NF=[96,150,66,100,150,60,172,130,188,180,182,240,166,264],
       NH=[96,150,66,96,104,8,150,22,186,34,190,72,170,100];
 let line=null,nextEvent=performance.now()+(calm?1e12:HOL.main&&HOL.main.line?5000:14000),mouse={x:-999,y:-999,t:0};

 const COSTUME={
  shades:['','<g fill="#111" stroke="#6ff" stroke-width="2"><rect x="108" y="41" width="15" height="11" rx="4"/><rect x="125" y="43" width="12" height="10" rx="4"/><path d="M123 46h3M108 45l-10-3" fill="none"/></g>'],
  showgirl:['','<g stroke="#ffd54a" stroke-width="1.5">'+[-70,-45,-20,5,30].map((a,i)=>'<ellipse cx="110" cy="14" rx="7" ry="24" fill="'+['#6ff','#ff4fa0','#ffd54a','#ff4fa0','#6ff'][i]+'" transform="rotate('+a+' 114 40)"/>').join('')+'<path d="M102 41q12-9 24-2" fill="none" stroke-width="5"/></g>'],
  crooner:['<path d="M60 166Q66 214 118 216Q170 214 173 176Q140 184 118 168L104 196L86 144Q66 148 60 166Z" fill="#fff" stroke="#ffd54a" stroke-width="2"/><path d="M63 190Q116 208 170 188" fill="none" stroke="#ffc23a" stroke-width="7"/><circle cx="104" cy="200" r="7" fill="#ffd54a" stroke="#d81e3a" stroke-width="2"/><g fill="#d81e3a"><circle cx="76" cy="170" r="2.5"/><circle cx="130" cy="184" r="2.5"/><circle cx="150" cy="184" r="2.5"/></g><path d="M88 148L62 116L98 132L108 112L112 142Z" fill="#fff" stroke="#ffd54a" stroke-width="2.5" stroke-linejoin="round"/>','<path d="M98 46q-6-26 22-26q22 0 20 18q-8-10-18-4q-10 6-14 4l-4 14z" fill="#17121f"/><path d="M106 52l3 12" stroke="#17121f" stroke-width="5"/>']
 };
 const HTML='<div class=puddle><i></i><i></i></div><div class=bob><svg viewBox="0 0 200 320" overflow="visible"><path class="wing far" d="M112 160C80 90 40 70 6 84C40 96 46 112 40 120C62 118 66 134 62 142C86 140 100 168 112 172Z" fill="#e8557f"/><path class=lb fill=none stroke="#c9446b" stroke-width=7 stroke-linecap=round stroke-linejoin=round /><g class=top><path class=neck fill=none stroke="#ff7aa2" stroke-width=16 stroke-linecap=round /><use href="#f"/><g class=suit></g><g class=head><ellipse class=eye cx=118 cy=48 rx=3.5 ry=3.5 fill="#222"/><path d="M114 40l30 12-16 14z" fill="#ffd2c4" stroke="#222" stroke-width=2.5 stroke-linejoin=round /><path d="M130 48l14 4-8 6z" fill="#222"/><g class=hat></g></g><g class=over></g><path class="wing near" d="M128 166C96 96 62 80 24 94C58 104 66 120 60 128C82 126 86 142 82 150C104 148 116 174 128 178Z" fill="#ff98b6"/></g><path class=lf fill=none stroke="#e8557f" stroke-width=7 stroke-linecap=round stroke-linejoin=round /></svg></div><div class=zz><b>z</b><b>z</b><b>Z</b></div>';

 const M=HOL.main,QUIET=!!(M&&M.quiet);
 // who wears what: the lead holiday dresses most of the flock, any other holiday showing takes a bird or two
 function outfit(n){const x=HOL.extras.filter(t=>t.costumes.length);
  if(x.length&&n>=7-2*x.length){const t=x[(n-7+2*x.length)>>1];return t.costumes[n%t.costumes.length]}
  return M&&M.costumes.length&&Math.random()<M.share?M.costumes[n%M.costumes.length]:null}
 function dress(b){let suit='',hat='',ghost=false;
  // one of them goes all out; a full costume sits over everything, so that bird keeps its head up
  const o=b.hero?{suit:RIDES.hero[b.hero],hat:'',ghost:true}:outfit(b.n);
  if(o){suit=o.suit;hat=o.hat.replace('YEAR',String(HOL.today.getUTCMonth()?HOL.today.getUTCFullYear()+1:HOL.today.getUTCFullYear()));ghost=!!o.ghost}
  else if(!M&&Math.random()<.22){const k=pickOne(Object.keys(COSTUME));suit=COSTUME[k][0];hat=COSTUME[k][1]}
  b.costume=hat||suit;b.ghost=ghost;
  b.el.querySelector('.suit').innerHTML=suit;b.el.querySelector('.hat').innerHTML=hat;
  // a ghost sheet covers the head, so it goes over everything
  if(ghost){b.el.querySelector('.over').innerHTML=suit;b.el.querySelector('.suit').innerHTML=''}else b.el.querySelector('.over').innerHTML=''}

 // ---- space ----------------------------------------------------------------
 const scaleAt=(b,y)=>clamp(.72+.5*((y-H()*.45)/(H()*.55)),.72,1.22)*b.sz;
 const box=(b,x,y)=>{const s=scaleAt(b,y)*UNIT;return{x,y,w:30*s,h:125*s}};
 const hits=(a,c)=>Math.abs(a.x-c.x)<a.w+c.w&&a.y-a.h<c.y&&c.y-c.h<a.y;
 const onGround=b=>b.mode!=='fly'&&b.mode!=='away';
 const crowded=(b,x,y)=>birds.some(o=>o!==b&&onGround(o)&&(hits(box(b,x,y),box(o,o.x,o.y))||(o.mode==='walk'&&hits(box(b,x,y),box(o,o.tx,o.ty)))));
 function blockers(){return ['.sign','#slot','#board'].map(s=>{const r=$(s).getBoundingClientRect();return{l:r.left,r:r.right,t:r.top+scrollY,b:r.bottom+scrollY}})}
 const covered=(b,x,y,rs)=>{const c=box(b,x,y);return rs.some(r=>x+c.w*.6>r.l&&x-c.w*.6<r.r&&y-c.h*.75<r.b&&y-c.h*.2>r.t)};
 const skyBottom=()=>$('.sky').getBoundingClientRect().bottom+scrollY;
 function freeSpot(b){const rs=blockers(),top=small?Math.min(FLOOR()-40,rs[1].b+50):Math.max(H()*.46,skyBottom()+60);let fallback=null;
  for(let i=0;i<(small?250:90);i++){const x=rnd(22,W()-22),y=rnd(top,FLOOR()-(small?0:8));
   if(crowded(b,x,y))continue;
   if(!covered(b,x,y,rs))return{x,y};
   fallback=fallback||{x,y}}
  return small?{x:b.x,y:b.y}:fallback||{x:rnd(30,W()-40),y:H()-10}}

 // ---- behaviours -----------------------------------------------------------
 function wander(b){const p=freeSpot(b);b.tx=p.x;b.ty=p.y;b.mode='walk';b.blocked=0}
 function rest(b,mode,time){b.mode=mode;b.timer=time}
 function arrive(b){const r=Math.random()-(M&&M.lounge?.2:0)+(M&&M.key==='easter'?-.06:0);
  if(M&&M.key==='easter'&&r<.4)return rest(b,'feed',rnd(3,6));   // egg hunting
  if(r<.2)rest(b,'sleep',rnd(8,13));
  else if(r<.36)rest(b,'feed',rnd(4,7));
  else if(r<.5)rest(b,'drink',rnd(5,8));
  else rest(b,'idle',rnd(1.2,4))}
 function flyTo(b,x,y,dur,then,arc){b.mode='fly';b.f={x0:b.x,y0:b.y,x1:x,y1:y,t:0,dur,arc:arc===undefined?90:arc,then};b.dir=x>b.x?1:-1}
 function startle(b){if(b.mode==='fly'||b.mode==='away')return;
  const s=scaleAt(b,b.y)*UNIT;FX.feathers(b.x,b.y-75*s-scrollY,11);Sound.squawk();
  b.role=null;b.slT=0;
  const side=b.x<W()/2?1:-1;
  flyTo(b,side>0?W()+90:-90,rnd(H()*.15,H()*.45),rnd(1.3,1.9),()=>{b.mode='away';b.timer=rnd(3,6)},60)}
 function comeBack(b){dress(b);const p=freeSpot(b);b.x=p.x<W()/2?-90:W()+90;b.y=rnd(H()*.2,H()*.5);flyTo(b,p.x,p.y,2,()=>b.fixed?b.mode=b.fixed===true&&b.el.classList.contains('nest')?'nest':'ornament':rest(b,'idle',rnd(1,2)),30)}

 const CALL={conga:'♪ CONGA! ♪',kick:'♪ SHOWGIRL KICK LINE ♪',dragon:'🐉 DRAGON DANCE 🐉',parade:'♪ PARADE! ♪',jig:'♪ IRISH JIG ♪',heart:'♥ LOVEBIRDS ♥'};
 function startLine(kind){
  if(M&&M.line&&kind!=='kick'&&kind!=='conga')kind=M.line;
  if(M&&M.line&&(M.line==='jig'?kind==='kick':kind==='conga'))kind=M.line;
  if(kind==='heart')return startHearts();
  const crew=birds.filter(b=>onGround(b)&&!b.role&&!b.fixed).sort((a,c)=>a.x-c.x);if(crew.length<3)return;
  const gap=Math.min(W()/(crew.length+.5),small?74:118),y=small?FLOOR():H()-22;
  let xs=crew.map((b,i)=>W()/2+gap*(i-(crew.length-1)/2));
  // a kick line that would stand behind the slot machine splits to either side of it
  const r=Slot.el.getBoundingClientRect(),half=Math.ceil(crew.length/2),g=Math.min(gap,(r.left-20)/half);
  if((kind==='kick'||kind==='jig')&&y-60>0&&r.bottom>y-130&&g>=80)xs=crew.map((b,i)=>i<half?r.left-20-g*(half-i-.5):r.right+20+g*(i-half+.5));
  line={kind,t:0,crew,gap};
  crew.forEach((b,i)=>{b.role='line';b.slot=xs[i];b.szWas=b.sz;b.sz=small?.95:.9;flyTo(b,b.slot,y,1.5,()=>{b.mode='line';b.dir=1},70)});
  $('#call').style.translate='';$('#call').textContent=CALL[kind]}
 // two birds face each other and make a heart with their necks
 function startHearts(){
  const free=birds.filter(b=>onGround(b)&&!b.role&&!b.fixed).sort((a,c)=>a.x-c.x);if(free.length<2)return;
  const i=Math.floor(Math.random()*(free.length-1)),pair=[free[i],free[i+1]];
  const y=small?FLOOR()-2:H()-30,sep=80*UNIT*1.05,cx=small?clamp(W()*rnd(.25,.75),70,W()-70):pickOne([W()*.18,W()*.8]);
  if(birds.some(o=>!pair.includes(o)&&onGround(o)&&Math.abs(o.x-cx)<sep+30*UNIT&&Math.abs(o.y-y)<90*UNIT))return;
  line={kind:'heart',t:0,crew:pair};
  pair.forEach((b,k)=>{b.role='line';b.szWas=b.sz;b.sz=1;b.slot=cx+(k?sep/2:-sep/2);flyTo(b,b.slot,y,1.5,()=>{b.mode='heart';b.dir=k?-1:1},60)});
  $('#call').style.translate=(cx-W()/2)+'px';$('#call').textContent=CALL.heart}
 function endLine(){if(!line)return;for(const b of line.crew){b.sz=b.szWas||b.sz;if(b.role==='line'){b.role=null;if(b.mode==='line'||b.mode==='heart')wander(b)}}line=null;$('#call').style.translate='';$('#call').textContent=''}

 function startGamble(){
  if(Slot.busy||Slot.idleFor()<12000)return;
  const free=birds.filter(b=>onGround(b)&&!b.role&&!b.fixed);if(!free.length)return;
  const b=pickOne(free),r=Slot.el.getBoundingClientRect();
  const x=Math.min(W()-34,r.right+34),y=Math.min(FLOOR()-(small?0:8),r.bottom+scrollY+(small?54:24));
  if(birds.some(o=>o!==b&&onGround(o)&&hits(box(b,x,y),box(o,o.x,o.y))))return;
  b.role='gamble';
  flyTo(b,x,y,1.4,()=>{b.mode='gamble';b.dir=-1;b.timer=1.6;b.spun=false},50)}

 // ---- drawing --------------------------------------------------------------
 function leg(el,hx,q,m,up,shift,kick){
  let fx,fy;
  if(q<STANCE){fx=S-2*S*(q/STANCE);fy=0}else{const u=(q-STANCE)/(1-STANCE);fx=-S+2*S*sm(u);fy=-22*Math.sin(Math.PI*u)}
  fx*=m;fy*=m;let toe=fy<0?-5*Math.sin(Math.PI*(q-STANCE)/(1-STANCE)):0;
  const hip=hx+shift;let X=hx+fx,Y=GY+fy;
  if(up>0){X=lerp(X,hip+4-14*Math.sin(Math.PI*up),up);Y=lerp(Y,HY+24,up);toe=lerp(toe,18,up)}
  if(kick>0){X=lerp(X,hip+82,kick);Y=lerp(Y,HY+14,kick);toe=lerp(toe,-8,kick)}
  const dx=X-hip,dy=Y-HY,d=Math.min(Math.hypot(dx,dy),L1+L2-.01);
  const a=Math.atan2(dy,dx),A=Math.acos(clamp((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1));
  const kx=hip+L1*Math.cos(a+A),ky=HY+L1*Math.sin(a+A);
  el.setAttribute('d','M'+hip.toFixed(1)+' '+HY+' L'+kx.toFixed(1)+' '+ky.toFixed(1)+' L'+(hip+d*Math.cos(a)).toFixed(1)+' '+(HY+d*Math.sin(a)).toFixed(1)+' l13 '+toe.toFixed(1))}
  function neck(b,e,f,h){const p=NA.map((v,i)=>lerp(lerp(lerp(v,NS[i],e),NF[i],f),NH[i],h));
  b.neck.setAttribute('d','M'+p[0]+' '+p[1]+' C'+p.slice(2,8).join(' ')+' C'+p.slice(8).join(' '));
  b.head.setAttribute('transform','translate('+p[12]+' '+p[13]+') rotate('+(e*160+f*145+h*55).toFixed(1)+') translate(-118 -58)');
  b.eye.setAttribute('ry',(3.5*(1-clamp(e*1.6,0,1))+.7).toFixed(2))}

 function update(b,dt,now){
  let speed=0,flying=0,kick=[0,0],hop=0;
  if(b.mode==='walk'){
   const dx=b.tx-b.x,dy=b.ty-b.y,d=Math.hypot(dx,dy);
   if(d<6)arrive(b);
   else{const k=Math.min(1,d/40,b.mv*3+.15),v=b.v*Math.max(.35,k)*UNIT;
    const nx=b.x+dx/d*v*dt,ny=b.y+dy/d*v*dt,me=box(b,nx,ny);
    const bump=birds.find(o=>o!==b&&onGround(o)&&hits(me,box(o,o.x,o.y))&&Math.hypot(nx-o.x,ny-o.y)<Math.hypot(b.x-o.x,b.y-o.y));
    if(bump){b.blocked+=dt;if(b.blocked>.6){rest(b,'idle',rnd(.4,1.5));b.blocked=0}}
    else{b.x=nx;b.y=ny;speed=v;if(Math.abs(dx)>4)b.dir=dx>0?1:-1}}}
  else if(b.mode==='fly'){const f=b.f;f.t+=dt/f.dur;const k=sm(Math.min(1,f.t));flying=1;
   b.x=lerp(f.x0,f.x1,k);b.y=lerp(f.y0,f.y1,k)-f.arc*Math.sin(Math.PI*k);
   if(f.t>=1){flying=0;f.then()}}
  else if(b.mode==='away'){if((b.timer-=dt)<=0)comeBack(b)}
  else if(b.mode==='line'){const t=line?line.t:0,i=line?line.crew.indexOf(b):0;
   if(line&&['conga','dragon','parade'].includes(line.kind)){const span=W()+line.crew.length*line.gap;
    // step together to the right, leave the edge and come back in from the left
    b.x=((b.slot+t*70*UNIT+60)%span+span)%span-60;speed=70*UNIT;b.dir=1;hop=Math.abs(Math.sin(t*5.2))*8*UNIT}
   else{const beat=t*2.6,n=Math.floor(beat)%2,up=Math.pow(Math.max(0,Math.sin(Math.PI*(beat%1))),.7);
    kick=n?[up,0]:[0,up];b.x=b.slot+Math.sin(t*1.3)*14;b.dir=1;hop=up*4*UNIT}}
  else if(b.mode==='heart'){if(line&&Math.random()<dt*1.6)FX.heart((b.x+(b.dir>0?40:-40)*UNIT),b.y-135*UNIT-scrollY)}
  else if(b.mode==='nest'||b.mode==='ornament'){}
  else if(b.mode==='gamble'){b.timer-=dt;
   if(!b.spun&&b.timer<.6){b.spun=true;if(!Slot.spin(true))b.timer=0}
   if(b.timer<=-3){b.role=null;rest(b,'sleep',rnd(12,18))}}
  else{ // idle, sleep, feed, drink
   b.timer-=dt;
   if(b.mode==='idle'&&mouse.x>-900&&Math.hypot(mouse.x-b.x,mouse.y-b.y)<320)b.dir=mouse.x>b.x?1:-1;
   if(b.timer<=0&&b.lgp<=0&&b.hdp<=0&&b.fdp<=0)wander(b)}

  const resting=b.mode==='sleep',waking=resting&&b.timer<2.4;
  const legT=(resting&&!waking)||b.hdp>.35?1:0,headT=resting&&!waking&&b.lgp>.7?1:0;
  const dipping=(b.mode==='feed'||b.mode==='drink')&&b.timer>1||(b.mode==='gamble'&&b.timer<1.1&&b.timer>.3);
  b.lgp+=clamp(legT-b.lgp,-dt/1.2,dt/1.2);b.hdp+=clamp(headT-b.hdp,-dt/1.6,dt/1.6);
  b.fdp+=clamp((dipping?1:0)-b.fdp,-dt/.8,dt/.8);
  const el=sm(b.lgp),eh=sm(b.hdp);
  let ef=sm(b.fdp);
  if(b.mode==='gamble')ef*=.45;                                   // just a peck at the lever
  else if(b.mode==='feed'&&b.fdp>=1)ef-=.05*Math.abs(Math.sin(now/130));  // sweeping the beak
  else if(b.mode==='drink'&&b.fdp>=1)ef-=Math.max(0,Math.sin(now/600))*.35; // sip, then lift

  const depth=scaleAt(b,flying?Math.max(b.y,b.f.y1):b.y);
  b.mv+=((speed?1:0)-b.mv)*Math.min(1,dt*7);
  b.ph=(b.ph+speed*dt/(.48*depth*UNIT)/CYCLE)%1;
  const stand=b.tl?118:104,shift=(stand-111)*.9*el;
  if(flying){for(const[l,hx,o] of[[b.lf,118,0],[b.lb,104,9]])l.setAttribute('d','M'+hx+' 214 L'+(hx-34)+' '+(226+o)+' L'+(hx-78)+' '+(232+o)+' l-12 4')}
  else{leg(b.lf,118,b.ph,b.mv,b.tl?0:el,shift,kick[0]);leg(b.lb,104,(b.ph+.5)%1,b.mv,b.tl?el:0,shift,kick[1])}
  b.hh+=clamp((b.mode==='heart'?1:0)-b.hh,-dt/.6,dt/.6);
  neck(b,b.ghost?0:eh,b.ghost?0:ef,sm(b.hh));
  if(flying){const a=Math.sin(now/70+b.sway)*34;b.wn.setAttribute('transform','rotate('+a.toFixed(1)+' 120 170)');b.wf.setAttribute('transform','rotate('+(a*.8+12).toFixed(1)+' 112 166)')}
  b.sway+=dt;
  const rise=-3*Math.abs(Math.sin(Math.PI*b.ph*2))*b.mv,breath=1+.02*Math.sin(now/590+b.sway)*eh,
   lean=Math.sin(2*Math.PI*b.ph)*2.5*b.mv+Math.sin(b.sway*.9)*1.5*(1-b.mv)*(1-.8*eh)+(stand<111?-1:1)*-1.5*el+(kick[0]||kick[1])*-6;
  b.bob.style.transform='rotate('+lean.toFixed(2)+'deg)';
  b.top.setAttribute('transform','translate('+shift.toFixed(2)+' '+rise.toFixed(2)+') translate(116 216) scale(1 '+breath.toFixed(4)+') translate(-116 -216)');
  const c=b.el.classList;c.toggle('sleep',eh>.9);c.toggle('fly',!!flying);c.toggle('drink',b.mode==='drink'&&b.fdp>.6);
  b.zz.style.left=b.dir>0?'62%':'6%';b.pd.style.left=b.dir>0?'48%':'-8%';
  b.svg.style.transform=b.flip?'scale('+b.dir+',-1)':'scaleX('+b.dir+')';
  const txt=b.head.querySelector('.txt');if(txt)txt.setAttribute('transform',b.dir<0?'translate(240 0) scale(-1 1)':'');
  if(b.sleigh){b.sleigh.style.transform='translateX('+(b.dir>0?0:0)+'px) scaleX('+b.dir+')';b.sleigh.style.display=flying?'none':''}
  b.el.style.visibility=b.mode==='away'?'hidden':'';
  b.el.style.transform='translate('+(b.x-BASE/2)+'px,'+(b.y-hop-BASE*1.5)+'px) scale('+depth+')';
  b.el.style.zIndex=Math.round(b.y)}

 // ---- setup ----------------------------------------------------------------
 const count=7;
 const kinds=M&&RIDES.HEROES[M.key],heroKind=kinds?pickOne(kinds):null,heroBird=kinds?pickOne([4,6]):-1;
 for(let n=0;n<count;n++){
  const el=document.createElement('div');el.className='walker';el.innerHTML=HTML;flock.appendChild(el);
  const q=s=>el.querySelector(s);
  const b={el,svg:q('svg'),bob:q('.bob'),top:q('.top'),neck:q('.neck'),head:q('.head'),eye:q('.eye'),zz:q('.zz'),pd:q('.puddle'),lf:q('.lf'),lb:q('.lb'),wn:q('.near'),wf:q('.far'),
   n,hh:0,lgp:0,hdp:0,fdp:0,tl:Math.random()<.5?0:1,ph:Math.random(),mv:0,sway:Math.random()*6,dir:1,v:45+Math.random()*40,sz:rnd(.9,1.12),x:-999,y:-999,mode:'idle',timer:rnd(.2,3),role:null,blocked:0};
  if(n===heroBird){b.hero=heroKind;b.sz*=1.18;el.dataset.hero=heroKind}
  birds.push(b);const p=small?{x:W()*(n+.6)/(count+.2),y:FLOOR()-(n%2?0:28)}:freeSpot(b);b.x=b.tx=p.x;b.y=b.ty=p.y;dress(b);
  q('svg').addEventListener('pointerdown',()=>{if(b.role==='line')endLine();startle(b);
   for(const o of birds)if(o!==b&&onGround(o)&&!o.role&&Math.hypot(o.x-b.x,o.y-b.y)<130)setTimeout(()=>startle(o),rnd(80,300))});
 }
 if(!M&&!birds.some(b=>b.costume)){const b=pickOne(birds);b.el.querySelector('.hat').innerHTML=COSTUME.shades[1];b.costume='shades'}

 const art=(cls,vb,inner)=>'<svg class="'+cls+'" viewBox="'+vb+'" overflow="visible">'+inner+'</svg>';
 if(M&&M.special==='sleigh'){const b=birds[0];b.el.insertAdjacentHTML('beforeend','<div class=sleigh>'+art('','0 0 100 60','<path d="M14 14q0 28 24 28h34q16 0 18-18l-10 0q-4 10-14 8V14Z" fill="#d81e3a" stroke="#ffd54a" stroke-width="3"/><path d="M8 52h70q14 0 16-12M28 42v10M66 42v10" stroke="#ffd54a" stroke-width="4" fill="none"/><path d="M24 2h20v16H24Z" fill="#1a8a4a"/><path d="M46 6h16v12H46Z" fill="#1f4fa8"/><path d="M33 2v16M24 9h20" stroke="#ffd54a" stroke-width="3"/><path d="M90 24L126 8" stroke="#ffd54a" stroke-width="2"/>')+'</div>');b.sleigh=b.el.querySelector('.sleigh')}
 if(M&&M.special==='nest'){const b=birds[1];b.fixed=true;b.mode='nest';b.el.classList.add('nest');
  b.el.querySelector('.bob').insertAdjacentHTML('afterend','<div class=nestart>'+art('','0 0 120 50','<ellipse cx="60" cy="28" rx="56" ry="20" fill="#8a5a2a"/><path d="M8 26q50 22 104 0M14 36q46 14 92 0M20 18q40 12 80 0" stroke="#d8a860" stroke-width="3" fill="none"/><ellipse cx="34" cy="16" rx="9" ry="12" fill="#ff9fc4"/><ellipse cx="86" cy="16" rx="9" ry="12" fill="#9fe8ff"/>')+'</div>')}
 if(M&&M.special==='fools'){birds[2].flip=birds[5].flip=true;birds[2].el.classList.add('flipped');birds[5].el.classList.add('flipped');
  const b=birds[3];b.fixed=true;b.mode='ornament';b.el.classList.add('ornament');b.el.title='Just a lawn ornament'}
 if(M&&M.ornaments){ // plus enough lawn ornaments to make 23 flamingos
  const holder=document.createElement('div');holder.className='decor';document.body.appendChild(holder);
  for(let i=0;i<M.ornaments;i++){const o=document.createElement('div');o.className='prop';const x=(i+.5)/M.ornaments*100,y=(i%3)*(small?14:22)+8;
   o.style.cssText='left:calc('+x+'% - '+(small?10:18)+'px);bottom:'+y+'px;width:'+(small?20:36)+'px';
   o.innerHTML=art('','0 0 200 320','<path d="M106 200V316M128 200V316" stroke="#999" stroke-width="7"/><path d="M96 150C60 110 70 30 112 38C130 40 128 56 118 58" fill="none" stroke="#ff4f9a" stroke-width="20" stroke-linecap="round"/><ellipse cx="116" cy="170" rx="58" ry="46" fill="#ff4f9a"/><path d="M112 40l34 14-18 14z" fill="#222"/>');
   if(i%2)o.firstChild.style.transform='scaleX(-1)';holder.appendChild(o)}}
 // lounging, fixed and line-dancing birds aside, a dragon drapes itself over the dancers
 const dragon=svgEl('svg',{class:'dragon','aria-hidden':'true'});flock.appendChild(dragon);
 function drawDragon(){const on=line&&line.kind==='dragon'&&line.crew.every(b=>b.mode==='line');if(!on){if(dragon.firstChild)dragon.textContent='';return}
  const pts=line.crew.map(b=>[b.x,b.y-78*UNIT]).sort((a,c)=>a[0]-c[0]);
  let d='M'+pts[0][0]+' '+pts[0][1];for(let i=1;i<pts.length;i++){const[a,c]=[pts[i-1],pts[i]];d+=c[0]-a[0]>line.gap*1.6?'M'+c[0]+' '+c[1]:'Q'+(a[0]+c[0])/2+' '+((a[1]+c[1])/2+Math.sin(line.t*6+i)*22)+' '+c[0]+' '+c[1]}
  const[hx,hy]=pts[pts.length-1],k=UNIT;
  dragon.innerHTML='<path d="'+d+'" fill="none" stroke="#d81e3a" stroke-width="'+44*k+'" stroke-linecap="round" stroke-linejoin="round"/><path d="'+d+'" fill="none" stroke="#ffd54a" stroke-width="'+26*k+'" stroke-dasharray="3 '+13*k+'" stroke-linecap="round"/><g transform="translate('+hx+' '+hy+') scale('+k+')"><path d="M-6-34Q40-46 66-14L52-6L68 6Q40 30-4 24Z" fill="#d81e3a" stroke="#ffd54a" stroke-width="4"/><path d="M8-34L2-58L22-40L30-62L38-36" fill="#ffd54a"/><circle cx="34" cy="-18" r="9" fill="#fff"/><circle cx="37" cy="-18" r="4" fill="#111"/><path d="M26 6L58 2M30 4l5 8 5-9 5 8 5-9" stroke="#fff" stroke-width="3" fill="none"/></g>'}

 addEventListener('pointermove',e=>{mouse={x:e.pageX,y:e.pageY,t:performance.now()}},{passive:true});
 document.addEventListener('pointerleave',()=>mouse.x=-999);

 let t0=performance.now(),followed=0;
 function step(t){const dt=Math.min(.05,(t-t0)/1000);t0=t;
  if(line){line.t+=line.crew.every(b=>b.mode!=='fly')?dt:0;if(line.t>11||line.crew.filter(b=>b.role==='line').length<Math.min(3,line.crew.length))endLine()}
  else if(t>nextEvent&&!QUIET){nextEvent=t+rnd(22000,36000);const r=Math.random();if(M&&M.line&&r<.6)startLine(M.line);else if(r<.34)startLine('conga');else if(r<.67)startLine('kick');else startGamble()}
  // a cursor that holds still draws one curious bird over
  if(mouse.x>-900&&t-mouse.t>2500&&followed!==mouse.t&&mouse.y>skyBottom()){followed=mouse.t;
   const free=birds.filter(b=>onGround(b)&&!b.role&&!b.fixed&&b.mode!=='sleep'&&b.lgp<=0&&b.fdp<=0).sort((a,c)=>Math.hypot(a.x-mouse.x,a.y-mouse.y)-Math.hypot(c.x-mouse.x,c.y-mouse.y));
   const b=free[0];if(b){const x=clamp(mouse.x+(b.x<mouse.x?-55:55),30,W()-30),y=clamp(mouse.y+60,H()*.5,FLOOR()-(small?0:8));if(!crowded(b,x,y)){b.tx=x;b.ty=y;b.mode='walk';b.blocked=0}}}
  for(const b of birds)update(b,dt,t);
  drawDragon();
  requestAnimationFrame(step)}
 requestAnimationFrame(step);

 return{birds,box,startLine,startGamble,startleAll:()=>{endLine();birds.forEach((b,i)=>setTimeout(()=>startle(b),i*120))}}
})();
window.Flock=Flock;
