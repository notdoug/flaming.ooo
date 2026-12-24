// The flamingos: seven on each side of the sign and game, always (phones have one flock of seven under the game). Each does one thing at a time and walking birds
// never step into each other. Now and then two trade places, the flock does something together, or music starts.
'use strict';
const Flock=(()=>{
 const flock=$('#flock'),birds=[];
 const small=innerWidth<=600;
 const BASE=small?56:96,UNIT=BASE/96,count=small?7:14;
 const W=()=>document.documentElement.clientWidth,H=()=>document.body.clientHeight;
 // the lowest a flamingo's feet may go: on phones, the top of the weather board
 const FLOOR=()=>small?H()-(innerHeight-$('#board').getBoundingClientRect().top):H();
 const L1=44,L2=46,GY=300,HY=214,S=20,STANCE=.62,CYCLE=2*S/STANCE;
 // neck: two bezier segments from the body to the head: awake, asleep (folded back) and feeding (head upside down at the ground)
 const NA=[96,150,60,110,70,30,112,38,130,40,128,56,118,58],
       NS=[96,150,64,110,66,62,100,66,128,70,146,108,134,136],
       NF=[96,150,66,100,150,60,172,130,188,180,182,240,166,264],
       NH=[96,150,66,96,104,8,150,22,186,34,190,72,170,100];
 let line=null,nextEvent=performance.now()+(calm?1e12:HOL.main&&HOL.main.line?5000:9000),nextSwap=performance.now()+(calm?1e12:7000),mouse={x:-999,y:-999,t:0};

 const COSTUME={
  shades:['','<g fill="#111" stroke="#6ff" stroke-width="2"><rect x="108" y="41" width="15" height="11" rx="4"/><rect x="125" y="43" width="12" height="10" rx="4"/><path d="M123 46h3M108 45l-10-3" fill="none"/></g>'],
  showgirl:['','<g stroke="#ffd54a" stroke-width="1.5">'+[-70,-45,-20,5,30].map((a,i)=>'<ellipse cx="110" cy="14" rx="7" ry="24" fill="'+['#6ff','#ff4fa0','#ffd54a','#ff4fa0','#6ff'][i]+'" transform="rotate('+a+' 114 40)"/>').join('')+'<path d="M102 41q12-9 24-2" fill="none" stroke-width="5"/></g>'],
  crooner:['<path d="M60 166Q66 214 118 216Q170 214 173 176Q140 184 118 168L104 196L86 144Q66 148 60 166Z" fill="#fff" stroke="#ffd54a" stroke-width="2"/><path d="M63 190Q116 208 170 188" fill="none" stroke="#ffc23a" stroke-width="7"/><circle cx="104" cy="200" r="7" fill="#ffd54a" stroke="#d81e3a" stroke-width="2"/><g fill="#d81e3a"><circle cx="76" cy="170" r="2.5"/><circle cx="130" cy="184" r="2.5"/><circle cx="150" cy="184" r="2.5"/></g><path d="M88 148L62 116L98 132L108 112L112 142Z" fill="#fff" stroke="#ffd54a" stroke-width="2.5" stroke-linejoin="round"/>','<path d="M98 46q-6-26 22-26q22 0 20 18q-8-10-18-4q-10 6-14 4l-4 14z" fill="#17121f"/><path d="M106 52l3 12" stroke="#17121f" stroke-width="5"/>']
 };
 const HTML='<div class=puddle><i></i><i></i></div><div class=bob><svg viewBox="0 0 200 320" overflow="visible"><path class="wing far" d="M112 160C80 90 40 70 6 84C40 96 46 112 40 120C62 118 66 134 62 142C86 140 100 168 112 172Z" fill="#e8557f"/><path class=lb fill=none stroke="#c9446b" stroke-width=7 stroke-linecap=round stroke-linejoin=round /><g class=top><path class=neck fill=none stroke="#ff7aa2" stroke-width=16 stroke-linecap=round /><use href="#f"/><g class=suit></g><g class=head><ellipse class=eye cx=118 cy=48 rx=3.5 ry=3.5 fill="#222"/><path d="M114 40l30 12-16 14z" fill="#ffd2c4" stroke="#222" stroke-width=2.5 stroke-linejoin=round /><path d="M130 48l14 4-8 6z" fill="#222"/><g class=hat></g></g><g class=over></g><path class="wing near" d="M128 166C96 96 62 80 24 94C58 104 66 120 60 128C82 126 86 142 82 150C104 148 116 174 128 178Z" fill="#ff98b6"/></g><path class=lf fill=none stroke="#e8557f" stroke-width=7 stroke-linecap=round stroke-linejoin=round /></svg></div><div class=zz><b>z</b><b>z</b><b>Z</b></div>';

 const M=HOL.main,QUIET=!!(M&&M.quiet);
 // who wears what: the lead holiday dresses most of the flock, any other holiday showing takes a bird or two
 function outfit(n){const x=HOL.extras.filter(t=>t.costumes.length);
  if(x.length&&n>=count-2*x.length){const t=x[(n-count+2*x.length)>>1];return t.costumes[n%t.costumes.length]}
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
 // Side 0 is left of the sign and game, side 1 is right. With no room beside them (phones), the sides are the two
 // halves of the space under the game.
 let Z=null;
 const skyBottom=()=>$('.sky').getBoundingClientRect().bottom+scrollY;
 function measure(){
  const col=['.sign','#slot'].map(s=>$(s).getBoundingClientRect()),l=Math.min(col[0].left,col[1].left),r=Math.max(col[0].right,col[1].right);
  const beside=Math.min(l,W()-r)>=170,ground=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ground'))||54;
  const top=beside?Math.max(H()*.46,skyBottom()+60):Math.min(FLOOR()-40,col[1].bottom+scrollY+50);
  Z={beside,sides:[0,1].map(i=>{
   const x0=beside?(i?r+24:24):small?22:(i?W()/2+8:18),x1=beside?(i?W()-24:l-24):small?W()-22:(i?W()-18:W()/2-8);
   // base: where a dance line stands, leaving room below for the words
   return{x0,x1,w:x1-x0,cx:(x0+x1)/2,top,bottom:beside?H()-8:FLOOR(),base:beside?H()-ground-72:FLOOR()-34,fit:small?1:clamp((x1-x0)/440,.72,1)}})}}
 measure();
 const zone=b=>Z.sides[b.side];
 const scaleAt=(b,y)=>clamp(.72+.5*((y-H()*.45)/(H()*.55)),.72,1.22)*b.sz*zone(b).fit;
 const box=(b,x,y)=>{const s=scaleAt(b,y)*UNIT;return{x,y,w:30*s,h:125*s}};
 const hits=(a,c)=>Math.abs(a.x-c.x)<a.w+c.w&&a.y-a.h<c.y&&c.y-c.h<a.y;
 const onGround=b=>b.mode!=='fly'&&b.mode!=='away';
 const crowded=(b,x,y)=>birds.some(o=>o!==b&&onGround(o)&&(hits(box(b,x,y),box(o,o.x,o.y))||(o.mode==='walk'&&hits(box(b,x,y),box(o,o.tx,o.ty)))));
 function freeSpot(b){const z=zone(b);let p;
  for(let i=0;i<120;i++){p={x:rnd(z.x0,z.x1),y:rnd(z.top,z.bottom)};if(!crowded(b,p.x,p.y))return p}
  return p}

 // ---- behaviours -----------------------------------------------------------
 function wander(b){const p=freeSpot(b);b.tx=p.x;b.ty=p.y;b.mode='walk';b.blocked=0}
 function rest(b,mode,time){b.mode=mode;b.timer=time;if(b.role==='leaving')b.role=null}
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

 // ---- music ------------------------------------------------------------------
 // where bird i of n stands in its side's line; narrow sides use two rows
 function place(z,i,n){
  if(z.w>=330)return{x:z.x0+(i+.5)*z.w/n,y:z.base};
  const front=Math.ceil(n/2);return i<front?{x:z.x0+(i+.5)*z.w/front,y:z.base}:{x:z.x0+(i-front+1)*z.w/front,y:z.base-(small?30:54)}}
 const pulse=v=>Math.pow(Math.max(0,Math.sin(Math.PI*(v%1))),.7);
 const kicks=(beat,up)=>Math.floor(beat)%2?[up,0]:[0,up];
 // a follow-the-leader loop inside one side, mirrored on the other
 function loop(c){const a=(c.t*.13+c.i/c.n)*Math.PI*2*c.m,rx=Math.max(20,c.z.w/2-30),ry=small?22:44;
  return{x:c.z.cx+rx*Math.cos(a),y:c.z.base-ry+ry*Math.sin(a),dir:-Math.sin(a)*c.m>0?1:-1,speed:70*UNIT,hop:Math.abs(Math.sin(c.t*5.2+c.i))*8}}
 // each move gets the time, the bird's place in line (i of n), its side (m: 1 left, -1 right) and returns what changes
 const DANCES={
  kick:['♪ SHOWGIRL KICK LINE ♪',c=>{const beat=c.t*2.6,up=pulse(beat);return{kick:kicks(beat,up),x:c.p.x+Math.sin(c.t*1.3)*14*c.m,hop:up*4}}],
  jig:['♪ IRISH JIG ♪',c=>{const beat=c.t*4.4,up=pulse(beat);return{kick:kicks(beat+c.i,up),hop:up*16,dir:Math.floor(c.t/1.6)%2?-c.m:c.m}}],
  wave:['♪ THE WAVE ♪',c=>{const ph=(c.t-(c.i+(c.m>0?0:c.n))*.09+9)%1.9,up=ph<.5?Math.sin(Math.PI*ph/.5):0;return{hop:up*52,flap:up>.2,dir:c.m}}],
  twist:['♪ THE TWIST ♪',c=>({dir:Math.floor(c.t*2.2+c.i)%2?1:-1,hop:Math.abs(Math.sin(c.t*6.9))*6,lean:Math.sin(c.t*6.9+c.i)*9})],
  jump:['♪ JUMP AROUND ♪',c=>{const up=pulse(c.t*1.6);return{hop:up*46,flap:up>.5,dir:c.m}}],
  bang:['♪ HEADBANGERS ♪',c=>{const v=(Math.sin(c.t*7+(c.i%2)*Math.PI)+1)/2;return{dip:v*.6,lean:v*7,dir:c.m}}],
  chicken:['♪ CHICKEN DANCE ♪',c=>{const part=Math.floor(c.t/1.3)%3;return{dir:c.m,flap:part===1,dip:part===0?.25*Math.abs(Math.sin(c.t*12)):0,
   lean:part===2?Math.sin(c.t*14)*8:0,hop:part===1?Math.abs(Math.sin(c.t*9))*10:0}}],
  cancan:['♪ CAN-CAN ♪',c=>{const beat=c.t*3.2,up=(Math.floor(beat)+c.i)%2?0:pulse(beat);return{kick:[up,0],hop:up*10,dir:c.m,lean:-up*5}}],
  conga:['♪ CONGA! ♪',loop],
  dragon:['🐉 DRAGON DANCE 🐉',loop],
  parade:['♪ PARADE! ♪',c=>Object.assign(loop(c),{flap:Math.floor(c.t*2+c.i)%4===0})],
  heart:['♥ LOVEBIRDS ♥',c=>{const pairs=Math.ceil(c.n/2),k=c.i>>1,at=place(c.z,k,pairs),alone=c.i===c.n-1&&c.n%2,sep=Math.min(84*UNIT,c.z.w/pairs*.7);
   return{x:at.x+(alone?0:c.i%2?sep/2:-sep/2),y:at.y,dir:c.i%2?-1:1,heart:!alone}}],
 };
 const call=text=>{const c=$('#call');c.textContent=text;c.classList.toggle('on',!!text)};
 function startLine(kind){
  if(line||!DANCES[kind]||birds.some(b=>b.role==='leaving'||(!b.fixed&&!onGround(b))))return false;
  measure();
  const sides=[0,1].map(side=>birds.filter(b=>b.side===side&&!b.fixed).sort((a,c)=>a.x-c.x));
  line={kind,t:0,crew:sides.flat(),sides};
  sides.forEach((crew,side)=>crew.forEach((b,i)=>{b.role='line';b.i=i;b.n2=crew.length;b.szWas=b.szWas||b.sz;b.sz=small?.9:.88;
   const p=pose(b,0);flyTo(b,p.x,p.y,1.5,()=>{b.mode='line';b.dir=1},70)}));
  call(DANCES[kind][0]);return true}
 function pose(b,t){const z=zone(b),n=b.n2,i=b.i,p=place(z,i,n);return Object.assign({x:p.x,y:p.y},DANCES[line.kind][1]({t,i,n,z,p,m:b.side?-1:1}))}
 function endLine(){if(!line)return;const crew=line.crew;line=null;call('');
  for(const b of crew){b.sz=b.szWas||b.sz;b.szWas=0;if(b.role==='line'){b.role=null;const p=freeSpot(b);
   if(b.mode==='line'){b.tx=p.x;b.ty=p.y;b.mode='walk';b.blocked=0}else if(b.mode==='fly')flyTo(b,p.x,p.y,1.2,()=>rest(b,'idle',1),40)}}
  nextEvent=performance.now()+rnd(9000,17000)}

 // ---- trading places ----------------------------------------------------------
 const movable=b=>!b.fixed&&onGround(b)&&b.role!=='line';
 function cross(b){const p=freeSpot(b);b.role=null;b.slT=0;flyTo(b,p.x,p.y,rnd(1.6,2.1),()=>rest(b,'idle',rnd(.5,2)),Z.beside?H()*.3:70)}
 // one goes over and one comes back, so it stays seven and seven
 function swap(a,clicked){
  if(a.fixed||!onGround(a)){if(clicked)Sound.squawk();return}
  endLine();
  if(small)return startle(a);
  const other=birds.filter(b=>b.side!==a.side&&movable(b));if(!other.length)return;
  const b=pickOne(other);a.side^=1;b.side^=1;
  if(clicked){FX.feathers(a.x,a.y-75*scaleAt(a,a.y)*UNIT-scrollY,9);Sound.squawk()}
  cross(a);b.role='leaving';setTimeout(()=>cross(b),rnd(150,450))}

 // ---- things they do together, no music -----------------------------------------
 const together=(mode,a,c)=>free=>free.forEach(b=>setTimeout(()=>{if(movable(b))rest(b,mode,rnd(a,c))},rnd(0,900)));
 const ACTS={
  nap:together('sleep',9,13),
  drink:together('drink',6,9),
  snack:together('feed',5,8),
  lookout:free=>{const d=Math.random()<.5?1:-1;free.forEach(b=>{rest(b,'idle',rnd(5,5.5));b.dir=d});setTimeout(()=>free.forEach(b=>{if(b.mode==='idle'&&!b.role)b.dir=-d}),2500)},
  takeoff:free=>free.forEach((b,i)=>setTimeout(()=>{if(!movable(b))return;const p=freeSpot(b);flyTo(b,p.x,p.y,rnd(2.2,2.8),()=>rest(b,'idle',rnd(.5,2)),H()*.28)},i*110)),
  huddle:free=>free.forEach(b=>{const z=zone(b);b.tx=clamp(z.cx+rnd(-60,60)*UNIT,z.x0,z.x1);b.ty=rnd(z.bottom-40,z.bottom);b.mode='walk';b.blocked=0}),
  switcheroo:free=>{const l=free.filter(b=>b.side===0),r=free.filter(b=>b.side===1),n=Math.min(l.length,r.length);
   for(let i=0;i<n;i++){const pair=[l[i],r[i]];pair.forEach(b=>{b.side^=1;b.role='leaving'});setTimeout(()=>pair.forEach(cross),i*180)}},
 };
 // a shuffled deck, so nothing repeats until everything has had a turn
 const deck=list=>{let d=[];return()=>{if(!d.length)d=list.slice().sort(()=>Math.random()-.5);return d.pop()}};
 const nextDance=deck(Object.keys(DANCES).filter(k=>!['dragon','parade','heart'].includes(k))),nextAct=deck(Object.keys(ACTS).filter(k=>!(small&&k==='switcheroo')).concat('gamble'));
 let music=true;
 function event(t){
  nextEvent=t+rnd(12000,22000);
  if(music){const k=M&&M.line&&Math.random()<.4?M.line:nextDance();if(startLine(k))music=false;else nextEvent=t+2000;return}
  music=true;const k=nextAct();
  if(k==='gamble')startGamble();else ACTS[k](birds.filter(movable))}

 function startGamble(){
  if(Slot.busy||Slot.idleFor()<12000)return;
  const free=birds.filter(b=>(small||b.side===1)&&onGround(b)&&!b.role&&!b.fixed);if(!free.length)return;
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
  let speed=0,flying=0,kick=[0,0],hop=0,dip=0,lean2=0,flap=false,hearts=false;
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
  else if(b.mode==='line'){if(line){const p=pose(b,line.t);
    b.x=p.x;b.y=p.y;if(p.dir)b.dir=p.dir;speed=p.speed||0;kick=p.kick||kick;hop=(p.hop||0)*UNIT;dip=p.dip||0;lean2=p.lean||0;flap=!!p.flap;hearts=!!p.heart;
    if(hearts&&Math.random()<dt*.6)FX.heart((b.x+(b.dir>0?40:-40)*UNIT),b.y-135*UNIT-scrollY)}}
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
  b.hh+=clamp((hearts?1:0)-b.hh,-dt/.6,dt/.6);
  if(dip)ef=dip;
  neck(b,b.ghost?0:eh,b.ghost?0:ef,sm(b.hh));
  if(flying||flap){const a=Math.sin(now/70+b.sway)*34;b.wn.setAttribute('transform','rotate('+a.toFixed(1)+' 120 170)');b.wf.setAttribute('transform','rotate('+(a*.8+12).toFixed(1)+' 112 166)')}
  b.sway+=dt;
  const rise=-3*Math.abs(Math.sin(Math.PI*b.ph*2))*b.mv,breath=1+.02*Math.sin(now/590+b.sway)*eh,
   lean=Math.sin(2*Math.PI*b.ph)*2.5*b.mv+Math.sin(b.sway*.9)*1.5*(1-b.mv)*(1-.8*eh)+(stand<111?-1:1)*-1.5*el+(kick[0]||kick[1])*-6+lean2;
  b.bob.style.transform='rotate('+lean.toFixed(2)+'deg)';
  b.top.setAttribute('transform','translate('+shift.toFixed(2)+' '+rise.toFixed(2)+') translate(116 216) scale(1 '+breath.toFixed(4)+') translate(-116 -216)');
  const c=b.el.classList;c.toggle('sleep',eh>.9);c.toggle('fly',!!flying||flap);c.toggle('drink',b.mode==='drink'&&b.fdp>.6);
  b.zz.style.left=b.dir>0?'62%':'6%';b.pd.style.left=b.dir>0?'48%':'-8%';
  b.svg.style.transform=b.flip?'scale('+b.dir+',-1)':'scaleX('+b.dir+')';
  for(const txt of b.svg.querySelectorAll('.txt'))txt.setAttribute('transform',b.dir<0?'translate('+(txt.dataset.x||120)*2+' 0) scale(-1 1)':'');
  if(b.sleigh){b.sleigh.style.transform='translateX('+(b.dir>0?0:0)+'px) scaleX('+b.dir+')';b.sleigh.style.display=flying?'none':''}
  b.el.style.visibility=b.mode==='away'?'hidden':'';
  b.el.style.transform='translate('+(b.x-BASE/2)+'px,'+(b.y-hop-BASE*1.5)+'px) scale('+depth+')';
  b.el.style.zIndex=Math.round(b.y)}

 // ---- setup ----------------------------------------------------------------
 const kinds=M&&RIDES.HEROES[M.key],heroKind=kinds?pickOne(kinds):null,heroBird=kinds?pickOne(small?[4,6]:[4,6,11,13]):-1;
 for(let n=0;n<count;n++){
  const el=document.createElement('div');el.className='walker';el.innerHTML=HTML;flock.appendChild(el);
  const q=s=>el.querySelector(s);
  const b={el,svg:q('svg'),bob:q('.bob'),top:q('.top'),neck:q('.neck'),head:q('.head'),eye:q('.eye'),zz:q('.zz'),pd:q('.puddle'),lf:q('.lf'),lb:q('.lb'),wn:q('.near'),wf:q('.far'),
   n,side:small||n<7?0:1,hh:0,lgp:0,hdp:0,fdp:0,tl:Math.random()<.5?0:1,ph:Math.random(),mv:0,sway:Math.random()*6,dir:1,v:45+Math.random()*40,sz:rnd(.9,1.12),x:-999,y:-999,mode:'idle',timer:rnd(.2,3),role:null,blocked:0};
  if(n===heroBird){b.hero=heroKind;b.sz*=1.18;el.dataset.hero=heroKind}
  birds.push(b);const p=freeSpot(b);b.x=b.tx=p.x;b.y=b.ty=p.y;dress(b);
  q('svg').addEventListener('pointerdown',()=>swap(b,true));
 }
 if(!M&&!birds.some(b=>b.costume)){const b=pickOne(birds);b.el.querySelector('.hat').innerHTML=COSTUME.shades[1];b.costume='shades'}

 const art=(cls,vb,inner)=>'<svg class="'+cls+'" viewBox="'+vb+'" overflow="visible">'+inner+'</svg>';
 if(M&&M.special==='sleigh'){const b=birds[0];b.el.insertAdjacentHTML('beforeend','<div class=sleigh>'+art('','0 0 100 60','<path d="M14 14q0 28 24 28h34q16 0 18-18l-10 0q-4 10-14 8V14Z" fill="#d81e3a" stroke="#ffd54a" stroke-width="3"/><path d="M8 52h70q14 0 16-12M28 42v10M66 42v10" stroke="#ffd54a" stroke-width="4" fill="none"/><path d="M24 2h20v16H24Z" fill="#1a8a4a"/><path d="M46 6h16v12H46Z" fill="#1f4fa8"/><path d="M33 2v16M24 9h20" stroke="#ffd54a" stroke-width="3"/><path d="M90 24L126 8" stroke="#ffd54a" stroke-width="2"/>')+'</div>');b.sleigh=b.el.querySelector('.sleigh')}
 if(M&&M.special==='nest'){const b=birds[1];b.fixed=true;b.mode='nest';b.el.classList.add('nest');
  b.el.querySelector('.bob').insertAdjacentHTML('afterend','<div class=nestart>'+art('','0 0 120 50','<ellipse cx="60" cy="28" rx="56" ry="20" fill="#8a5a2a"/><path d="M8 26q50 22 104 0M14 36q46 14 92 0M20 18q40 12 80 0" stroke="#d8a860" stroke-width="3" fill="none"/><ellipse cx="34" cy="16" rx="9" ry="12" fill="#ff9fc4"/><ellipse cx="86" cy="16" rx="9" ry="12" fill="#9fe8ff"/>')+'</div>')}
 if(M&&M.special==='fools'){birds[2].flip=birds[5].flip=true;birds[2].el.classList.add('flipped');birds[5].el.classList.add('flipped');
  const b=birds[3];b.fixed=true;b.mode='ornament';b.el.classList.add('ornament');b.el.title='Just a lawn ornament'}
 if(M&&M.ornaments){ // plus enough lawn ornaments to make 23 flamingos with the fourteen
  const holder=document.createElement('div');holder.className='decor';document.body.appendChild(holder);
  for(let i=0,extra=Math.max(0,M.ornaments-(count-7));i<extra;i++){const o=document.createElement('div');o.className='prop';const x=(i+.5)/extra*100,y=(i%3)*(small?14:22)+8;
   o.style.cssText='left:calc('+x+'% - '+(small?10:18)+'px);bottom:'+y+'px;width:'+(small?20:36)+'px';
   o.innerHTML=art('','0 0 200 320','<path d="M106 200V316M128 200V316" stroke="#999" stroke-width="7"/><path d="M96 150C60 110 70 30 112 38C130 40 128 56 118 58" fill="none" stroke="#ff4f9a" stroke-width="20" stroke-linecap="round"/><ellipse cx="116" cy="170" rx="58" ry="46" fill="#ff4f9a"/><path d="M112 40l34 14-18 14z" fill="#222"/>');
   if(i%2)o.firstChild.style.transform='scaleX(-1)';holder.appendChild(o)}}
 // lounging, fixed and line-dancing birds aside, a dragon drapes itself over the dancers
 const dragon=svgEl('svg',{class:'dragon','aria-hidden':'true'});flock.appendChild(dragon);
 function drawDragon(){const on=line&&line.kind==='dragon'&&line.crew.every(b=>b.mode==='line');if(!on){if(dragon.firstChild)dragon.textContent='';return}
  dragon.innerHTML=line.sides.map(crew=>{
   const pts=crew.map(b=>[b.x,b.y-78*UNIT]);if(pts.length<2)return'';
   let d='M'+pts[0][0]+' '+pts[0][1];for(let i=1;i<pts.length;i++){const[a,c]=[pts[i-1],pts[i]];d+='Q'+(a[0]+c[0])/2+' '+((a[1]+c[1])/2+Math.sin(line.t*6+i)*22)+' '+c[0]+' '+c[1]}
   // the head rides whichever end is leading
   const lead=crew[0].side?0:pts.length-1,[hx,hy]=pts[lead],k=UNIT*.8;
   return'<path d="'+d+'" fill="none" stroke="#d81e3a" stroke-width="'+36*k+'" stroke-linecap="round" stroke-linejoin="round"/><path d="'+d+'" fill="none" stroke="#ffd54a" stroke-width="'+22*k+'" stroke-dasharray="3 '+13*k+'" stroke-linecap="round"/><g transform="translate('+hx+' '+hy+') scale('+(crew[lead].dir*k)+' '+k+')"><path d="M-6-34Q40-46 66-14L52-6L68 6Q40 30-4 24Z" fill="#d81e3a" stroke="#ffd54a" stroke-width="4"/><path d="M8-34L2-58L22-40L30-62L38-36" fill="#ffd54a"/><circle cx="34" cy="-18" r="9" fill="#fff"/><circle cx="37" cy="-18" r="4" fill="#111"/><path d="M26 6L58 2M30 4l5 8 5-9 5 8 5-9" stroke="#fff" stroke-width="3" fill="none"/></g>'}).join('')}

 addEventListener('pointermove',e=>{mouse={x:e.pageX,y:e.pageY,t:performance.now()}},{passive:true});
 document.addEventListener('pointerleave',()=>mouse.x=-999);

 // a new window size moves the sides, so anyone left outside walks or flies back
 addEventListener('resize',()=>{endLine();measure();for(const b of birds)if(!b.fixed&&onGround(b))cross(b)});
 let t0=performance.now(),followed=0,measured=0;
 function step(t){const dt=Math.min(.05,(t-t0)/1000);t0=t;if(t-measured>1000){measured=t;measure()}
  if(line){line.t+=line.crew.every(b=>b.mode!=='fly')?dt:0;if(line.t>12)endLine()}
  else{
   if(!small&&t>nextSwap){nextSwap=t+rnd(8000,16000);const free=birds.filter(b=>movable(b)&&!b.role);if(free.length)swap(pickOne(free))}
   if(t>nextEvent&&!QUIET)event(t)}
 // a cursor that holds still draws one curious bird over
  if(mouse.x>-900&&t-mouse.t>2500&&followed!==mouse.t&&mouse.y>skyBottom()){followed=mouse.t;
   const side=small||mouse.x<W()/2?0:1,free=birds.filter(b=>b.side===side&&onGround(b)&&!b.role&&!b.fixed&&b.mode!=='sleep'&&b.lgp<=0&&b.fdp<=0).sort((a,c)=>Math.hypot(a.x-mouse.x,a.y-mouse.y)-Math.hypot(c.x-mouse.x,c.y-mouse.y));
   const b=free[0];if(b){const z=zone(b),x=clamp(mouse.x+(b.x<mouse.x?-55:55),z.x0,z.x1),y=clamp(mouse.y+60,z.top,z.bottom);if(!crowded(b,x,y)){b.tx=x;b.ty=y;b.mode='walk';b.blocked=0}}}
  for(const b of birds)update(b,dt,t);
  drawDragon();
  requestAnimationFrame(step)}
 requestAnimationFrame(step);

 return{birds,box,startLine,startGamble,swap,acts:ACTS,dances:Object.keys(DANCES),startleAll:()=>{endLine();birds.forEach((b,i)=>setTimeout(()=>startle(b),i*120))}}
})();
window.Flock=Flock;
