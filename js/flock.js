// The flamingos come in sevens. On most screens they stand and dance in one vertical line down the left side, under the
// sign; big screens let them roam the column there, and very big ones get fourteen. ?layout= tries other places. Each does one
// thing at a time; now and then the flock does something together, or music starts.
'use strict';
const Flock=(()=>{
 const flock=$('#flock'),birds=[],canvas=document.createElement('canvas'),g=canvas.getContext('2d');
 canvas.className='birds';flock.appendChild(canvas);
 const small=innerWidth<=600;
 const BASE=small?66:96,UNIT=BASE/96,PX=.48,LAY=document.body.dataset.layout||'',roomy=innerWidth>=1600&&innerHeight>=850,lineup=!roomy&&!LAY,count=!lineup&&!LAY&&innerWidth>=2200&&innerHeight>=1200?14:7;   // PX: page pixels to one bird unit at full size
 const W=()=>document.documentElement.clientWidth,H=()=>pageH;
 let pageH=document.body.clientHeight;   // asked once a second: asking makes the browser lay the page out
 // the lowest a flamingo's feet may go: on phones, the top of the weather board
 const FLOOR=()=>small?H()-44:H();
 let line=null,nextEvent=performance.now()+(calm?1e12:HOL.main&&HOL.main.line?5000:9000),nextSwap=performance.now()+(calm?1e12:7000),mouse={x:-999,y:-999,t:0};

 const STRIDE=33,STANCE=.62,CYCLE=2*STRIDE/STANCE,FEET=Bird.GROUND-5,HX=[121,106];
 const TINTS=[[],['#ffe2ea'],['#fff1e8'],['#ffd6e2']];
 // the birds take on some of the light of the hour
 const LIGHT={day:'#ffffff',dawn:'#ffe9e6',sunset:'#ffe6d8'};
 const light=()=>LIGHT[document.body.dataset.time]||'#eee2ff';
 const M=HOL.main,QUIET=!!(M&&M.quiet);
 // who wears what: the lead holiday dresses most of the flock, any other holiday showing takes a bird or two
 function outfit(n){const x=HOL.extras.filter(t=>t.costumes.length);
  if(x.length&&n>=count-2*x.length){const t=x[(n-count+2*x.length)>>1];return t.costumes[n%t.costumes.length]}
  return M&&M.costumes.length&&Math.random()<M.share?M.costumes[n%M.costumes.length]:null}
 function dress(b){const o=b.hero?Wardrobe.hero(b.hero):outfit(b.n)||(!M&&Math.random()<.3?pickOne(['shades','showgirl','crooner']):null);
  b.costume=o;if(!o){b.outfit=null;b.lit='';return}
  Wardrobe.wear(o,HOL.today.getUTCMonth()?HOL.today.getUTCFullYear()+1:HOL.today.getUTCFullYear()).then(x=>{if(b.costume===o){b.outfit=x;b.lit=''}}).catch(()=>{})}
 // the plumage for this bird, in this light; made once for each combination
 function plumage(b){const now=light();if(b.lit===now||!Bird.ready())return;b.lit=now;
  const o=b.outfit||{},p=b.plastic?[['#ff2f86',.9,'color']]:o.paint,tag=b.plastic?'plastic':p?o.key:'t'+b.tint,shades=[...(p?[]:TINTS[b.tint]),now];
  b.skin=Bird.skin(tag+now,p,shades);b.far=Bird.skin(tag+now+'far',p,[...shades,'#b98fae']);
  if(b.outfit)b.wearing=o.face?Object.assign({},o,{face:Bird.skin(o.key+now+'face',o.face,shades)}):Object.assign({},o,{face:null})}

 // ---- who they are -----------------------------------------------------------
 // name, what is said of them, how often they do each thing (1 is like everybody else) and the small habits they favour
 const WHO=[
  ['FIFI','starts every dance',{},['flag','salute']],
  ['FLOYD','asleep by ten, any ten',{sleep:3.2},['look']],
  ['FABIO','the show-off',{sleep:.3},['salute','salute','flag']],
  ['FERN','lives in the pool',{drink:1.5,bathe:4},['shake','preen']],
  ['FESTUS','always half a beat late',{},['look','back']],
  ['FLORA','never a feather out of place',{},['preen','preen','preen','back']],
  ['FRED','is it dinner yet?',{feed:3},['look']],
  ['FLO','has to know everything',{sleep:.4},['look','look','back']],
  ['FLIP','down to his last shrimp',{feed:1.8},['back','shake']],
  ['FANNY','kicks the highest',{sleep:.6},['salute','flag']],
  ['FIZZ','three coffees in',{sleep:0},['shake','shake','flag']],
  ['FAYE','ready for her close-up',{},['preen','salute','back']],
  ['FERGUS','works nights',{sleep:2},['back','look']],
  ['FELICITY','finds coins in the sand',{feed:2.4},['preen','look']]];
 const label=document.createElement('div');label.className='tag2';flock.appendChild(label);let named=null,nameEnds=0;
 function name(b){if(b.fixed)return;label.innerHTML='<b>'+(b.who[0])+'</b><i>'+b.who[1]+'</i>';named=b;nameEnds=performance.now()+3200;label.classList.add('on')}
 // the label goes where the bird goes, but stays on the screen when the bird does not
 function follow(t){if(!named)return;if(t>nameEnds||named.mode==='away'&&t>nameEnds-900){named=null;return label.classList.remove('on')}
  const w=label.offsetWidth,b=named;if(b.mode==='away')return;label.style.transform='translate('+clamp(b.x-w/2,6,W()-w-6).toFixed(1)+'px,'+Math.max(scrollY+6,b.y-(b.hop||0)-330*(b.unit||.4)-label.offsetHeight).toFixed(1)+'px)'}

 // what it is like out: set by js/outside.js from the real weather over Las Vegas
 const air={wind:0,wet:false,hot:false};

 // ---- space ----------------------------------------------------------------
 // Side 0 is left of the sign and game, side 1 is right. With no room beside them (phones), the sides are the two
 // halves of the space under the game.
 let Z=null;
 const skyBottom=()=>$('.sky').getBoundingClientRect().bottom+scrollY;
 function measure(){pageH=document.body.clientHeight;
  const col=['.sign','#skybox'].map(s=>$(s).getBoundingClientRect()),l=Math.min(col[0].left,col[1].left),r=Math.max(col[0].right,col[1].right);
  const beside=Math.min(l,W()-r)>=170,ground=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ground'))||54;
  const top=beside?Math.max(H()*.46,skyBottom()+60):Math.min(FLOOR()-40,col[1].bottom+scrollY+50);
  if(LAY){   // the layouts on trial: one flock of seven, along the bottom or in the half beside the map
   const m=$('#skybox').getBoundingClientRect(),s=$('.sign').getBoundingClientRect(),h=H(),half=LAY==='split',x0=40,x1=half?m.left-40:W()-40;
   const top=half?Math.min(h-120,Math.max(s.bottom+scrollY+180,h*.62)):h-105,z={x0,x1,w:x1-x0,cx:(x0+x1)/2,top,bottom:h-30,base:h-48,fit:half?.68:.78};
   Z={beside:true,sides:[z,z]};return}
  if(lineup){   // one bird to a slot, top to bottom; on narrow screens in the lane the page leaves beside the map
   const s=$('.sign').getBoundingClientRect(),m=$('#skybox').getBoundingClientRect(),wide=W()>=900,y=s.bottom+scrollY,end=Math.min(H()-(wide?40:96),Math.max(innerHeight-(wide?40:56),y+count*48)),gap=(end-y)/count,cx=wide?(s.left+s.right)/2:m.left/2;
   const z={x0:cx-5,x1:cx+5,w:10,cx,top:y+gap,bottom:end,base:end,fit:clamp(gap*1.25/(300*PX*UNIT),.3,.9),slot:i=>y+gap*(i+1)};
   Z={beside:wide,sides:[z,z]};return}
  // big screens: the map fills the right, so both flocks live in the column under the sign
  if(W()>=900){const s=$('.sign').getBoundingClientRect(),m=$('#skybox').getBoundingClientRect(),y0=s.bottom+scrollY+115,y1=Math.min(H(),innerHeight)-120,mid=(y0+y1)/2,x1=Math.max(190,m.left-44);
   Z={beside:true,sides:[0,1].map(i=>({x0:44,x1,w:x1-44,cx:(44+x1)/2,top:i?mid+20:y0,bottom:i?y1:mid,base:i?y1-34:mid-6,fit:.76}))};return}
  Z={beside,sides:[0,1].map(i=>{
   const x0=beside?(i?r+24:24):small?22:(i?W()/2+8:18),x1=beside?(i?W()-24:l-24):small?W()-22:(i?W()-18:W()/2-8);
   // base: where a dance line stands, leaving room below for the words
   return{x0,x1,w:x1-x0,cx:(x0+x1)/2,top,bottom:beside?H()-8:FLOOR(),base:beside?H()-ground-72:FLOOR()-34,fit:small?1:clamp((x1-x0)/440,.72,1)}})}}
 measure();
 const zone=b=>Z.sides[b.side];
 const scaleAt=(b,y)=>lineup?b.sz*zone(b).fit:clamp(.72+.5*((y-H()*.45)/(H()*.55)),.72,1.22)*b.sz*zone(b).fit;
 const box=(b,x,y)=>{const s=scaleAt(b,y)*UNIT;return{x,y,w:31*s,h:15*s}};
 const hits=(a,c)=>Math.abs(a.x-c.x)<a.w+c.w&&a.y-a.h<c.y&&c.y-c.h<a.y;
 const onGround=b=>b.mode!=='fly'&&b.mode!=='away';
 const crowded=(b,x,y)=>!lineup&&birds.some(o=>o!==b&&onGround(o)&&(hits(box(b,x,y),box(o,o.x,o.y))||(o.mode==='walk'&&hits(box(b,x,y),box(o,o.tx,o.ty)))));
 function freeSpot(b){const z=zone(b);let p;
  if(lineup)return{x:z.cx+rnd(-4,4),y:z.slot(b.n)};
  for(let i=0;i<120;i++){p={x:rnd(z.x0,z.x1),y:rnd(z.top,z.bottom)};if(!crowded(b,p.x,p.y))return p}
  return p}

 // ---- behaviours -----------------------------------------------------------
 function wander(b){const p=freeSpot(b);b.tx=p.x;b.ty=p.y;b.mode='walk';b.march=b.run=false;b.blocked=0}
 function rest(b,mode,time){b.mode=mode;b.timer=time;b.act=null;b.march=b.run=false;if(b.role==='leaving')b.role=null}
 function arrive(b){const r=Math.random()-(M&&M.lounge?.2:0)+(M&&M.key==='easter'?-.06:0);
  if(M&&M.key==='easter'&&r<.4)return rest(b,'feed',rnd(3,6));   // egg hunting
  // one draw from what this one likes, and what the day is like
  const w=b.who[2],s=.2*(w.sleep===undefined?1:w.sleep)*(air.wet?.4:1),f=s+.16*(w.feed||1),d=f+.14*(w.drink||1)*(air.hot?2.2:1),p=d+(cold||air.wet?0:.03*(w.bathe||1)*(air.hot?2.5:1));
  if(r<s)rest(b,'sleep',rnd(8,13));
  else if(r<f)rest(b,'feed',rnd(4,7));
  else if(r<d)rest(b,'drink',rnd(5,8));
  else if(r<p)rest(b,'bathe',rnd(6,8));
  else{rest(b,'idle',rnd(2,5));if(Math.random()<.62)act(b)}}
 // small things a bird does while it stands about
 const HABITS={look:[1.4,2.8],back:[1.6,3],preen:[2.6,4.6],salute:[1.6,2.4],shake:[.9,1.1],flag:[2.4,3.4]};
 function act(b,k){k=k||pickOne(Math.random()<.5?b.who[3]:['look','look','back','preen','preen','salute','shake','flag']);b.act=k;b.actFor=rnd(...HABITS[k]);b.timer=Math.max(b.timer,b.actFor+.6)}
 function flyTo(b,x,y,dur,then,arc){b.mode='fly';b.f={x0:b.x,y0:b.y,x1:x,y1:y,t:0,dur,arc:arc===undefined?90:arc,then};b.dir=x>b.x?1:-1}
 function startle(b){if(b.mode==='fly'||b.mode==='away')return;
  const s=scaleAt(b,b.y)*UNIT;FX.feathers(b.x,b.y-85*s-scrollY,11);Sound.squawk();
  b.role=null;b.slT=0;
  const side=b.x<W()/2?1:-1;
  flyTo(b,side>0?W()+90:-90,small?b.y-rnd(60,190):rnd(H()*.15,H()*.45),rnd(1.3,1.9),()=>{b.mode='away';b.timer=rnd(3,6)},60)}
 function comeBack(b){dress(b);const p=freeSpot(b);b.x=p.x<W()/2?-90:W()+90;b.y=small?p.y-rnd(60,190):rnd(H()*.2,H()*.5);flyTo(b,p.x,p.y,2,()=>b.fixed?b.mode=b.nest?'nest':'ornament':rest(b,'idle',rnd(1,2)),30)}

 // ---- music ------------------------------------------------------------------
 // where bird i of n stands in its side's line; narrow sides use two rows
 function place(z,i,n){
  if(lineup)return{x:z.cx,y:z.slot(i)};
  if(z.w>=330)return{x:z.x0+(i+.5)*z.w/n,y:z.base};
  const front=Math.ceil(n/2);return i<front?{x:z.x0+(i+.5)*z.w/front,y:z.base}:{x:z.x0+(i-front+1)*z.w/front,y:z.base-(small?30:54)}}
 const pulse=v=>Math.pow(Math.max(0,Math.sin(Math.PI*(v%1))),.7);
 const kicks=(beat,up)=>Math.floor(beat)%2?[up,0]:[0,up];
 // a follow-the-leader loop inside one side, mirrored on the other
 function loop(c){
  if(lineup){const a=c.t*2.4-c.i*.8;return{x:c.p.x+Math.sin(a)*9,y:c.p.y,dir:Math.cos(a)>0?1:-1,speed:70*UNIT,hop:Math.abs(Math.sin(c.t*5.2+c.i))*8}}
  const a=(c.t*.13+c.i/c.n)*Math.PI*2*c.m,rx=Math.max(20,c.z.w/2-30),ry=small?22:44;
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
  dragon:['♪ DRAGON DANCE ♪',loop],
  parade:['♪ PARADE! ♪',c=>Object.assign(loop(c),{flap:Math.floor(c.t*2+c.i)%4===0})],
  heart:['♥ LOVEBIRDS ♥',c=>{const pairs=Math.ceil(c.n/2),k=c.i>>1,at=place(c.z,k,pairs),alone=c.i===c.n-1&&c.n%2,sep=Math.min(84*UNIT,c.z.w/pairs*.7);
   return{x:lineup?c.p.x:at.x+(alone?0:c.i%2?sep/2:-sep/2),y:lineup?c.p.y:at.y,dir:c.i%2?-1:1,heart:!alone}}],
 };
 const call=text=>{const c=$('#call');c.textContent=text;c.classList.toggle('on',!!text)};
 function startLine(kind){
  if(line||!DANCES[kind]||birds.some(b=>b.role==='leaving'||(!b.fixed&&!onGround(b))))return false;
  measure();
  const sides=[0,1].map(side=>birds.filter(b=>b.side===side&&!b.fixed).sort((a,c)=>lineup?a.n-c.n:a.x-c.x));
  line={kind,t:0,crew:sides.flat(),sides};
  sides.forEach((crew,side)=>crew.forEach((b,i)=>{b.role='line';b.i=i;b.n2=crew.length;b.szWas=b.szWas||b.sz;b.sz=lineup?1:.88;
   const p=pose(b,0);flyTo(b,p.x,p.y,1.5,()=>{b.mode='line';b.dir=1},70)}));
  call(DANCES[kind][0]);return true}
 function pose(b,t){const z=zone(b),n=b.n2,i=b.i,p=place(z,i,n);return Object.assign({x:p.x,y:p.y},DANCES[line.kind][1]({t:b.who[0]==='FESTUS'?Math.max(0,t-.19):t,i,n,z,p,m:b.side?-1:1}))}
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
  if(lineup||LAY)return startle(a);
  const other=birds.filter(b=>b.side!==a.side&&movable(b));if(!other.length)return;
  const b=pickOne(other);a.side^=1;b.side^=1;
  if(clicked){FX.feathers(a.x,a.y-75*scaleAt(a,a.y)*UNIT-scrollY,9);Sound.squawk()}
  cross(a);b.role='leaving';setTimeout(()=>cross(b),rnd(150,450))}

 // ---- what goes on around them -------------------------------------------------
 // the fountains start: a few find a pool of their own to splash in
 const cold=!!(M&&M.weather==='snow');
 function bathe(){if(cold||calm||line)return;birds.filter(b=>movable(b)&&b.mode!=='sleep').sort(()=>Math.random()-.5).slice(0,small?3:4).forEach((b,i)=>setTimeout(()=>{if(movable(b))rest(b,'bathe',rnd(6,8))},i*350))}
 // something drives by up on the Strip: now and then two or three run along with it
 function ride(dir){if(calm||QUIET||line||Math.random()<.4)return;const side=Math.random()<.5?0:1;
  birds.filter(b=>(lineup||LAY||b.side===side)&&movable(b)&&b.mode==='idle'&&b.nap<.1).sort((a,c)=>dir*(c.x-a.x)).slice(0,3).forEach((b,i)=>setTimeout(()=>{if(!movable(b))return;const z=zone(b);b.tx=clamp(b.x+dir*z.w*.75,z.x0,z.x1);b.ty=b.y;if(Math.abs(b.tx-b.x)<70*UNIT)return act(b,'salute');b.mode='walk';b.march=b.run=true;b.act=null;b.blocked=0},i*260))}
 // how high on the screen the heads are, for a helicopter that wants to buzz them; nothing if they are out of view
 function heads(){const s=Math.random()<.5?0:1,up=birds.filter(b=>onGround(b)&&b.unit&&(lineup||LAY||b.side===s));if(!up.length)return null;const y=Math.min(...up.map(b=>b.y-300*b.unit))-scrollY;return y>innerHeight*.2&&y<innerHeight*.9?y:null}
 // heads down when one is right on top of them
 let looked=0;
 function mindHead(t){if(t-looked<180)return;looked=t;const air=document.querySelectorAll('.hl-one');if(!air.length)return;
  for(const e of air){const r=e.getBoundingClientRect(),x=r.left+r.width/2;
   for(const b of birds){if(!b.unit||!onGround(b)||b.fixed)continue;const gap=b.y-300*b.unit-scrollY-r.bottom;if(Math.abs(x-b.x)<r.width*.5+50*UNIT&&gap<55&&gap>-90){if(!(b.duck>t)){b.sv+=60;if(Math.random()<.3)FX.feathers(b.x,b.y-150*b.unit-scrollY,2);if(b.mode==='sleep')rest(b,'idle',3)}b.duck=t+420;b.wary=true}}}}

 // ---- things they do together, no music -----------------------------------------
 const together=(mode,a,c)=>free=>free.forEach(b=>setTimeout(()=>{if(movable(b))rest(b,mode,rnd(a,c))},rnd(0,900)));
 const ACTS={
  nap:together('sleep',9,13),
  drink:together('drink',6,9),
  bathe:()=>{if(window.fountains)fountains();bathe()},
  snack:together('feed',5,8),
  lookout:free=>{const d=Math.random()<.5?1:-1;free.forEach(b=>{rest(b,'idle',rnd(5,5.5));b.dir=d});setTimeout(()=>free.forEach(b=>{if(b.mode==='idle'&&!b.role)b.dir=-d}),2500)},
  takeoff:free=>free.forEach((b,i)=>setTimeout(()=>{if(!movable(b))return;const p=freeSpot(b);flyTo(b,p.x,p.y,rnd(2.2,2.8),()=>rest(b,'idle',rnd(.5,2)),H()*.28)},i*110)),
  huddle:free=>free.forEach(b=>{const z=zone(b);b.tx=clamp(z.cx+rnd(-60,60)*UNIT,z.x0,z.x1);b.ty=rnd(z.bottom-40,z.bottom);b.mode='walk';b.blocked=0}),
  switcheroo:free=>{const l=free.filter(b=>b.side===0),r=free.filter(b=>b.side===1),n=Math.min(l.length,r.length);
   for(let i=0;i<n;i++){const pair=[l[i],r[i]];pair.forEach(b=>{b.side^=1;b.role='leaving'});setTimeout(()=>pair.forEach(cross),i*180)}},
 };
 // three things real flocks do: march back and forth, flag their heads, and salute with the wings
 Object.assign(ACTS,{
  march:free=>{const d=Math.random()<.5?1:-1,go=(dir)=>free.forEach(b=>{if(!movable(b))return;const z=zone(b);b.tx=clamp(b.x+dir*z.w*.55,z.x0,z.x1);b.ty=b.y;b.mode='walk';b.march=true;b.act=null;b.blocked=0});go(d);setTimeout(()=>go(-d),3600)},
  flag:free=>free.forEach(b=>{rest(b,'idle',rnd(5,6));b.act='flag';b.actFor=4.6}),
  salute:free=>free.slice().sort((a,c)=>a.x-c.x).forEach((b,i)=>setTimeout(()=>{if(movable(b)){rest(b,'idle',4);act(b,'salute')}},i*190))});
 // a shuffled deck, so nothing repeats until everything has had a turn
 const deck=list=>{let d=[];return()=>{if(!d.length)d=list.slice().sort(()=>Math.random()-.5);return d.pop()}};
 const nextDance=deck(Object.keys(DANCES).filter(k=>!['dragon','parade','heart'].includes(k))),nextAct=deck(Object.keys(ACTS).filter(k=>!(lineup&&['march','huddle','switcheroo'].includes(k))));
 let music=true;
 function event(t){
  nextEvent=t+rnd(12000,22000);
  if(music){const k=M&&M.line&&Math.random()<.4?M.line:nextDance();
   // Fifi has the idea first; the others join in
   const fifi=birds[0];if(movable(fifi)&&!fifi.role&&!birds.some(b=>b.role)){music=false;rest(fifi,'idle',4);act(fifi,'flag');if(!fifi.met){fifi.met=true;name(fifi)}nextEvent=t+2400;return setTimeout(()=>startLine(k)||(music=true),1500)}
   nextEvent=t+2000;return}
  music=true;const k=nextAct();
  ACTS[k](birds.filter(movable))}

 // ---- moving and drawing --------------------------------------------------------------
 // where a foot goes: q is the place in the step, up folds the leg away for a nap, kick swings it out in front
 function foot(b,i,q,m,up,kick){const hx=HX[i],home=i?hx-3:hx+4;let fx,fy=0,toe=0;
  if(q<STANCE)fx=STRIDE-2*STRIDE*(q/STANCE);else{const u=(q-STANCE)/(1-STANCE);fx=-STRIDE+2*STRIDE*sm(u);fy=-34*Math.sin(Math.PI*u);toe=62*Math.sin(Math.PI*Math.min(1,u*1.25))*m}
  let X=home+fx*m,Y=FEET+fy*m;
  if(up>0){X=lerp(X,hx+1-20*Math.sin(Math.PI*up),up);Y=lerp(Y,Bird.HIP+38,up);toe=lerp(toe,64,up)}
  if(kick>0){X=lerp(X,hx+112,kick);Y=lerp(Y,Bird.HIP+44,kick);toe=lerp(toe,-28,kick)}
  if(b.fl>0){X=lerp(X,-16+i*-5,b.fl);Y=lerp(Y,226+i*4,b.fl);toe=lerp(toe,168,b.fl)}
  return[X,Y,toe]}
 const near=(v,to,step)=>v+clamp(to-v,-step,step);

 function update(b,dt,now){
  let speed=0,flying=0,kick=[0,0],hop=0,dip=0,lean2=0,flap=false,hearts=false,flare=false;const x0=b.x;
  if(b.mode==='walk'){
   const dx=b.tx-b.x,dy=b.ty-b.y,d=Math.hypot(dx,dy);
   if(d<6){if(b.run){rest(b,'idle',3);act(b,pickOne(['salute','look','shake']))}else if(b.march)rest(b,'idle',3);else arrive(b)}
   else{const k=Math.min(1,d/40,b.mv*3+.15),v=(b.run?210:b.march?70:b.v)*Math.max(.35,k)*UNIT;
    const nx=b.x+dx/d*v*dt,ny=b.y+dy/d*v*dt,me=box(b,nx,ny);
    const bump=!lineup&&(!b.march||b.run)&&birds.find(o=>o!==b&&onGround(o)&&hits(me,box(o,o.x,o.y))&&Math.hypot(nx-o.x,ny-o.y)<Math.hypot(b.x-o.x,b.y-o.y));
    if(bump){b.blocked+=dt;if(b.blocked>(b.run?.05:.6)){rest(b,'idle',rnd(.4,1.5));b.blocked=0}}
    else{if(b.run){lean2=7;flap=Math.sin(now/260+b.n)>.2}b.x=nx;b.y=ny;speed=v;if(Math.abs(dx)>4)b.dir=dx>0?1:-1}}}
  else if(b.mode==='fly'){const f=b.f;f.t+=dt/f.dur;const k=sm(Math.min(1,f.t));flying=1;flare=f.t>.8;
   b.x=lerp(f.x0,f.x1,k);b.y=lerp(f.y0,f.y1,k)-f.arc*Math.sin(Math.PI*k);
   if(f.t>=1){flying=0;f.then()}}
  else if(b.mode==='away'){if((b.timer-=dt)<=0)comeBack(b)}
  else if(b.mode==='line'){if(line){const p=pose(b,line.t);
    b.x=p.x;b.y=p.y;if(p.dir)b.dir=p.dir;speed=p.speed||0;kick=p.kick||kick;hop=(p.hop||0)*UNIT;dip=p.dip||0;lean2=p.lean||0;flap=!!p.flap;hearts=!!p.heart;
    if(hearts&&Math.random()<dt*.6)FX.heart((b.x+(b.dir>0?40:-40)*UNIT),b.y-150*UNIT-scrollY)}}
  else if(b.mode==='nest'||b.mode==='ornament'){}
  else{ // idle, sleep, feed, drink, bathe
   if(b.mode==='bathe'&&b.timer>.8){const c=(now/1000+b.n*.37)%2.3;if(c<1)dip=.85*Math.sin(Math.PI*c);else if(c>1.15){flap=true;hop=Math.abs(Math.sin(now/90))*3*UNIT}
    const wet=Math.floor((now/1000+b.n*.37)*7);if(wet!==b.wet){b.wet=wet;if(c>1.1||c<.25)FX.splash(b.x+rnd(-30,40)*UNIT*b.dir,b.y-scrollY-4,c>1.1?5:2);if(c<.15)Sound.splash()}}
   b.timer-=dt;
   if(b.act&&(b.actFor-=dt)<=0)b.act=null;
   if(b.mode==='idle'&&!b.act&&mouse.x>-900&&Math.hypot(mouse.x-b.x,mouse.y-b.y)<320)b.dir=mouse.x>b.x?1:-1;
   if(b.timer<=0&&b.lgp<=0&&b.nap<.2)wander(b)}
  if(b.mode==='away')return;
  // the page can grow under them: whoever is standing drifts back to their place in the line
  if(lineup&&!b.fixed&&b.role!=='line'&&b.mode!=='fly'&&b.mode!=='walk')b.y+=(zone(b).slot(b.n)-b.y)*Math.min(1,dt*4);
  // a helicopter overhead: down, and a look round once it has gone
  if(b.duck>now&&!flying){dip=Math.max(dip,.62);lean2+=5}else if(b.wary){b.wary=false;if(b.mode==='idle'&&!b.act)act(b,'look')}
  // snow settles on whoever stands still, until it gets shaken off
  if(cold&&!calm){if(flying&&b.snow>.2){FX.flurry(b.x,b.y-140*b.unit-scrollY,8);b.snow=0}
   else if(!flying)b.snow=Math.min(1,(b.snow||0)+dt/(b.mode==='sleep'?20:34)*(b.mv>.4?.3:1));
   if(b.snow>=1&&b.mode==='idle'&&!b.act&&b.nap<.1)act(b,'shake');
   if(b.act==='shake'&&b.actFor<.75&&b.snow>.15){FX.flurry(b.x,b.y-140*b.unit-scrollY,Math.round(16*b.snow));b.snow=0}}

  // rain soaks whoever has no umbrella; a good shake gets rid of it. Umbrellas and parasols fold away for flying, dancing and baths
  const roof=(air.wet&&b.n%5<3||air.hot&&b.n%3===0)&&!b.fixed&&!b.extra&&!flying&&b.mode!=='line'&&b.mode!=='bathe';b.roof=near(b.roof||0,roof?1:0,dt*2.6);
  if(air.wet&&!calm){if(!roof&&!flying)b.soak=(b.soak||0)+dt/11;if(b.soak>=1&&b.mode==='idle'&&!b.act&&b.nap<.1)act(b,'shake');if(b.act==='shake'&&b.actFor<.75&&b.soak>.4){for(let i=0;i<4;i++)FX.splash(b.x+rnd(-40,40)*b.unit,b.y-rnd(150,210)*b.unit-scrollY,4);b.soak=0}}

  const depth=scaleAt(b,flying?Math.max(b.y,b.f.y1):b.y),unit=PX*depth*UNIT;
  const resting=b.mode==='sleep',waking=resting&&b.timer<2.4,down=(b.mode==='feed'||b.mode==='drink')&&b.timer>1,nap=resting&&!waking||b.mode==='nest'&&Math.sin(now/5200)>-.2;
  b.nap=near(b.nap,nap?1:0,dt/1.1);b.lgp=near(b.lgp,resting&&!waking?1:0,dt/1.2);b.down=near(b.down,down?1:0,dt/.8);b.pool=near(b.pool||0,down&&b.mode==='drink'||b.mode==='bathe'&&b.timer>.5?1:0,dt/.7);
  b.mv+=((speed?1:0)-b.mv)*Math.min(1,dt*7);b.fl+=((flying&&!flare?1:0)-b.fl)*Math.min(1,dt*6);
  b.ph=(b.ph+speed*dt/unit/CYCLE)%1;b.sway+=dt;

  // the neck chases the shape it wants on springs, so it whips, settles and overshoots like a real one
  const A=b.act,P=Bird.POSE;let want=P.awake,roll=1,stiff=48,mix=null,part=0,ox=Math.sin(b.sway*.8)*3+Math.sin(b.sway*1.9)*1.2,oy=Math.sin(b.sway*1.15)*2.4,tilt=Math.sin(b.sway*.63)*5;
  if(flying&&!flare){want=P.fly;stiff=70;oy=Math.sin(b.beat)*4;ox=0}
  else if(hearts){want=P.heart;ox=0}
  else if(nap&&(b.lgp>.5||b.mode==='nest')){want=P.sleep;roll=-1;stiff=20;ox*=.3;oy*=.3;tilt=0}
  else if(down){want=P.feed;stiff=34;const sip=b.mode==='drink'?Math.max(0,Math.sin(now/600)):0;mix=P.awake;part=sip*.32;ox=Math.sin(now/(b.mode==='feed'?210:900))*11*(1-sip);oy=b.mode==='feed'?Math.abs(Math.sin(now/130))*-5:0;tilt=0}
  else if(A==='look'){want=P.tall;tilt=Math.sin(b.sway*2.1)*12}
  else if(A==='back'){want=P.back;roll=-1}
  else if(A==='preen'){want=P.preen;roll=-1;ox=Math.sin(now/95)*3.2;oy=Math.sin(now/310)*9;tilt=Math.sin(now/120)*9}
  else if(A==='salute')want=P.tall;
  else if(A==='flag'){const l=Math.sin(b.sway*5.2)>0;want=l?P.tall:P.back;roll=l?1:-1;stiff=95}
  else if(b.march){want=P.tall;tilt=Math.sin(4*Math.PI*b.ph)*9}
  if(dip){mix=P.feed;part=dip;stiff=130}
  if(b.mv>.3&&!flying){ox+=Math.sin(4*Math.PI*b.ph)*6*b.mv;oy+=Math.cos(4*Math.PI*b.ph)*2.5*b.mv}
  if(A==='shake'){ox+=Math.sin(now/28)*7;tilt+=Math.sin(now/31)*22}
  const damp=1.5*Math.sqrt(stiff),n=Math.max(1,Math.ceil(dt/.012)),h=dt/n;
  for(let i=2;i<14;i++){let t=want[i];if(mix)t=lerp(t,mix[i],part);const w=i>=12?1:i>=8?.8:i>=6?.35:0;t+=(i%2?oy:ox)*w;
   for(let j=0;j<n;j++){b.nv[i]+=(stiff*(t-b.neck[i])-damp*b.nv[i])*h;b.neck[i]+=b.nv[i]*h}}
  for(let i=0;i<2;i++)b.neck[i]=want[i];
  b.rl=near(b.rl,roll,dt*(A==='flag'?11:4.5));b.tilt+=(tilt-b.tilt)*Math.min(1,dt*12);

  // wings
  const open=flying||flap||A==='salute'||A==='shake'&&b.actFor>.45?1:0;b.op=near(b.op,open,dt*(open?5:3.4));
  if(flying)b.beat+=dt*(flare?17:11.5);else if(flap)b.beat+=dt*17;else if(b.op>0){const a=1.05+Math.sin(now/170)*.13;b.beat+=(a-b.beat%6.283)*Math.min(1,dt*9)}
  // hats, scarves and bells swing with every change of pace
  const vx=dt?(b.x-x0)/dt/unit*b.dir:0,trail=clamp(vx*.16,-12,24)+b.fl*26;const gust=air.wind&&!calm?air.wind*(.55+.45*Math.sin(now/900+b.x*.006)*Math.sin(now/370+b.n)):0;b.sv+=((trail-gust*b.dir*1.1-b.sw)*70-5.5*b.sv-(vx-b.vx)*5)*Math.min(dt,.03);b.sw=clamp(b.sw+b.sv*Math.min(dt,.03),-75,95);b.vx=vx;
  if((b.next-=dt)<0)b.next=rnd(1.6,6);
  // turning round is quick but not instant
  b.face=near(b.face,b.dir,dt*10);

  const el=sm(b.lgp),lean=Math.sin(2*Math.PI*b.ph)*2*b.mv+Math.sin(b.sway*.9)*1.1*(1-b.mv)+(kick[0]||kick[1])*-9+lean2+b.down*8+(A==='salute'?-7:0)+(A==='shake'?Math.sin(now/26)*3.5:0)+b.fl*-3+(flare?-22:0)+(flying?0:gust*b.dir*.13);
  b.lean+=(lean-b.lean)*Math.min(1,dt*(lean2?20:11));
  const rise=-4*Math.abs(Math.sin(2*Math.PI*b.ph))*b.mv+(b.mv+b.fl<.2?Math.sin(b.sway*1.5)*.8:0)+b.fl*Math.sin(b.beat+2.6)*7;
  Object.assign(b.look,{neck:b.neck,roll:Math.abs(b.rl)<.18?(roll<0?-.18:.18):b.rl,tilt:b.tilt,blink:b.nap>.6?1:b.next<.16?Math.sin(b.next/.16*Math.PI):0,pitch:b.lean,rise,
   breath:1+.012*Math.sin(now/620+b.n),snow:b.snow,sleek:b.fl,lag:flying||flap?1.25:.3,open:gust>9&&b.op<.05&&!flying?.1+.06*Math.sin(now/47+b.n):b.op,beat:gust>9&&b.op<.05&&!flying?.5+.35*Math.sin(now/61+b.n*2):b.beat,swing:b.sw,sit:b.nest||b.plastic,flip:b.dir<0,skin:b.skin,far:b.far,outfit:b.outfit&&b.wearing,
   legs:[foot(b,0,b.ph,b.mv,b.tl?0:el,kick[0]),foot(b,1,(b.ph+.5)%1,b.mv,b.tl?el:0,kick[1])]});
  b.unit=unit;b.hop=hop;b.flying=flying}

 // umbrellas in the rain, paper parasols in the heat; held behind the bird, made the first time one is wanted
 const roofs={};
 function canopy(wet,n){const[a,c]=(wet?[['#ff4fa0','#ff7dbb'],['#ffd54a','#ffe58a'],['#1fb5c8','#58d3e0']]:[['#ff6f91','#fff3df'],['#22b5a8','#fff3df'],['#ffb02e','#fff3df']])[n%3],X=[4,52,101,149,198,246],curve=x=>(125+(x-125)*.86)+' '+(-26+Math.abs(x-125)*.12);
  return '<path d="M125 -46V214" stroke="#5a6068" stroke-width="7" stroke-linecap="round"/><path d="M124 -46V214" stroke="#dfe4ea" stroke-width="3" stroke-linecap="round"/>'+mat(wet?'gloss':'cloth')(X.slice(1).map((x,i)=>'<path d="M125 -38Q'+curve(X[i])+' '+X[i]+' 58Q'+(X[i]+x)/2+' '+(wet?40:50)+' '+x+' 58Q'+curve(x)+' 125 -38Z" fill="'+(i%2?c:a)+'"/>').join('')+(wet?'':'<path d="M4 60H246" stroke="'+a+'" stroke-width="7" stroke-dasharray="3 5"/>'))}
 function shelter(b){const wet=air.wet||!air.hot,k=(wet?'w':'h')+b.n%3;if(!roofs[k]){roofs[k]={};picture(canopy(wet,b.n),-4,-52,258,272).then(p=>roofs[k]=p).catch(()=>{})}
  const p=roofs[k];if(!p.c)return;g.save();g.translate(125,214);g.rotate((air.wind*.1+Math.sin(b.sway*1.3)*2)*Math.PI/180*(air.wind?b.dir:1));g.scale(.12+.88*sm(b.roof),1);g.translate(-125,-214);g.globalAlpha=Math.min(1,b.roof*3);g.drawImage(p.c,p.x,p.y,p.w,p.h);g.restore()}

 // one canvas for the whole flock, redrawn only where birds are and were
 let ratio=1,CW=0,CH=0,CT=0,dirty=[];   // CT: where the canvas starts. Phones keep it to the part of the page the flock lives in
 function fit(){const w=W(),top=small?Math.max(0,Math.round(Z.sides[0].top-330)):0,h=H()-top;if(w===CW&&h===CH&&top===CT)return;CW=w;CH=h;CT=top;ratio=Math.min(devicePixelRatio||1,small?1.5:2,Math.sqrt(9e6/(w*h)));canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);canvas.style.width=w+'px';canvas.style.height=h+'px';canvas.style.top=top+'px';dirty=[]}
 function paint(now){
  g.setTransform(ratio,0,0,ratio,0,-CT*ratio);for(const d of dirty)g.clearRect(...d);dirty=[];
  if(!Bird.ready())return;
  const list=birds.filter(b=>b.mode!=='away'&&b.unit).sort((a,c)=>a.y-c.y);
  for(const b of list){plumage(b);if(!b.skin)continue;b.look.skin=b.skin;b.look.far=b.far;const u=b.unit,ground=b.flying?Math.max(b.y,b.f.y1):b.y,high=clamp((ground-b.y+b.hop)/140,0,1);
   const e=330,box=[b.x-e*u,b.y-b.hop-400*u,2*e*u,(400+70)*u+b.hop+(ground-b.y)];if(box[0]>CW||box[0]+box[2]<0)continue;dirty.push(box);
   g.setTransform(ratio,0,0,ratio,0,-CT*ratio);g.fillStyle='rgba(8,0,26,'+(.42*(1-high)).toFixed(2)+')';g.beginPath();g.ellipse(b.x-6*u*b.dir,ground,(62-20*high)*u,(11-4*high)*u,0,0,7);g.fill();
   if(b.pool>.05){const bath=b.mode==='bathe',px=b.x+(bath?0:92)*u*b.dir,z=u;{const u=z*(bath?1.7:1);g.globalAlpha=b.pool*.9;const w=g.createRadialGradient(px,ground,2*u,px,ground,60*u);w.addColorStop(0,HOL.main&&HOL.main.water||'#bfefff');w.addColorStop(.5,'#3aa0ffaa');w.addColorStop(1,'#7b2ff700');g.fillStyle=w;g.beginPath();g.ellipse(px,ground,58*u,14*u,0,0,7);g.fill();
    g.strokeStyle='#fff';g.lineWidth=1.2*u;for(const o of[0,.5]){const k=(now/1700+o)%1;g.globalAlpha=(1-k)*b.pool*.8;g.beginPath();g.ellipse(px,ground,(8+44*k)*u,(2+11*k)*u,0,0,7);g.stroke()}g.globalAlpha=1}}
   const f=Math.abs(b.face)<.34?.34*b.dir:b.face,up=b.flip;
   g.setTransform(ratio*u*f,0,0,ratio*u*(up?-1:1),ratio*(b.x-113*u*f),ratio*(b.y-b.hop+(up?8-32*0:-Bird.GROUND)*u+(b.nest?96*u:0)-CT));
   if(b.extra)g.drawImage(b.extra.c,b.extra.x,b.extra.y,b.extra.w,b.extra.h);
   if(b.plastic){g.strokeStyle='#a9adb5';g.lineWidth=4;g.beginPath();g.moveTo(106,205);g.lineTo(106,350);g.moveTo(124,205);g.lineTo(124,350);g.stroke()}
   if(b.roof>.02)shelter(b);
   Bird.draw(g,b.look);
   if(b.front)g.drawImage(b.front.c,b.front.x,b.front.y,b.front.w,b.front.h);
   if(b.nap>.9){g.setTransform(ratio,0,0,ratio,0,-CT*ratio);g.fillStyle='#dff';g.shadowColor='#0ff';g.shadowBlur=6;for(const o of[0,.33,.67]){const k=(now/3200+o+b.n*.13)%1;g.globalAlpha=Math.sin(Math.PI*k)*.9;g.font='700 '+(12+18*k)*u*2+'px Georgia,serif';g.fillText('z',b.x+(8+30*k)*u*b.dir,b.y-(236+70*k)*u+(b.nest?96*u:0))}g.globalAlpha=1;g.shadowBlur=0}}
  drawDragon();g.setTransform(1,0,0,1,0,0)}

 // ---- setup ----------------------------------------------------------------
 const kinds=M&&RIDES.HEROES[M.key],heroKind=kinds?pickOne(kinds):null,heroBird=kinds?pickOne(count>7?[4,6,11,13]:[2,6]):-1;
for(let n=0;n<count;n++){
  const b={n,who:WHO[n%WHO.length],side:lineup||LAY||n<count/2?0:1,tint:n%TINTS.length,lgp:0,nap:0,down:0,fl:0,op:0,beat:0,neck:Bird.POSE.awake.slice(),nv:new Array(14).fill(0),rl:1,tilt:0,lean:0,sw:0,sv:0,vx:0,next:rnd(1,5),face:1,look:{},act:null,
   tl:Math.random()<.5?0:1,ph:Math.random(),mv:0,sway:Math.random()*6,dir:1,v:45+Math.random()*40,sz:rnd(.9,1.12),x:-999,y:-999,mode:'idle',timer:rnd(.2,3),role:null,blocked:0};
  if(n===heroBird){b.hero=heroKind;b.sz*=1.12}
  birds.push(b);const p=freeSpot(b);b.x=b.tx=p.x;b.y=b.ty=p.y;b.dir=b.face=Math.random()<.5?1:-1;dress(b)}
 if(!M&&!birds.some(b=>b.costume)){const b=pickOne(birds);b.costume='shades';Wardrobe.wear('shades').then(o=>{b.outfit=o;b.lit=''})}

 // a tap on a bird; links, buttons and things that can be clicked keep theirs
 const under=e=>{if(e.target.closest&&e.target.closest('a,button,dialog,input,textarea,select,.click,.hit,.sky,.sign,.car,#board,#skybox'))return null;
  return birds.filter(b=>b.mode!=='away'&&b.unit&&Math.abs(e.pageX-b.x)<78*b.unit&&e.pageY<b.y+8&&e.pageY>b.y-b.hop-320*b.unit).sort((a,c)=>c.y-a.y)[0]};
 document.addEventListener('pointerdown',e=>{const b=under(e);if(b){name(b);swap(b,true)}});
 document.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')document.body.style.cursor=under(e)?'pointer':''},{passive:true});

 const {picture,mat}=Wardrobe;
 if(M&&M.special==='sleigh')picture(mat('gloss')('<path d="M-176 262C-196 296-184 330-150 332H-62C-34 332-24 312-28 284L-46 284C-50 304-66 306-92 300V262C-120 254-140 262-142 284C-164 284-166 272-160 262Z" fill="#c5122a"/>')+mat('metal')('<path d="M-184 348H-44C-20 348-10 336-14 322M-150 332V346M-64 332V346" fill="none" stroke="url(#gold)" stroke-width="6" stroke-linecap="round"/>')+mat('gloss')('<path d="M-136 232h40v36h-40Z" fill="#1f7a48"/><path d="M-98 244h30v34h-30Z" fill="#24509e"/><path d="M-119 232v36M-136 249h40" stroke="#ffd54a" stroke-width="6"/><path d="M-83 244v34" stroke="#fff" stroke-width="5"/>')+'<path d="M-28 292Q50 250 160 206" fill="none" stroke="#7a4a20" stroke-width="3"/>',-205,215,380,145).then(p=>birds[0].extra=p).catch(()=>{});
 if(M&&M.special==='nest'){const b=birds[1];b.fixed=b.nest=true;b.mode='nest';
  picture(mat('straw')('<path d="M22 214Q30 258 116 260Q202 258 212 214Q170 232 116 232T22 214Z" fill="#a8783c"/>'+Array.from({length:46},(_,i)=>'<path d="M'+(28+i*4)+' '+(222+Math.sin(i*2.1)*7)+'l'+(24*Math.cos(i*1.7))+' '+(22+8*Math.sin(i))+'" stroke="'+['#d8a860','#8a5a2a','#c08a44'][i%3]+'" stroke-width="3"/>').join(''))+mat('gloss')('<ellipse cx="48" cy="218" rx="12" ry="16" fill="#ff9fc4"/><ellipse cx="190" cy="218" rx="12" ry="16" fill="#9fe8ff"/>'),10,190,215,80).then(p=>b.front=p).catch(()=>{})}
 if(M&&M.special==='fools'){birds[2].flip=birds[5].flip=true;const b=birds[3];b.fixed=b.plastic=true;b.mode='ornament'}
 if(M&&M.ornaments){ // plus enough lawn ornaments to make 23 flamingos with the fourteen
  const holder=document.createElement('div');holder.className='decor';document.body.appendChild(holder);
  for(let i=0,extra=Math.max(0,M.ornaments-(count-7));i<extra;i++){const o=document.createElement('div');o.className='prop';const x=(i+.5)/extra*100,y=(i%3)*(small?14:22)+8;
   o.style.cssText='left:calc('+x+'% - '+(small?10:18)+'px);bottom:'+y+'px;width:'+(small?20:36)+'px';
   o.innerHTML='<svg viewBox="0 0 200 320" overflow="visible"><path d="M106 200V316M128 200V316" stroke="#999" stroke-width="7"/><path d="M160 170C196 130 120 76 158 44C176 32 192 48 182 62" fill="none" stroke="#ff4f9a" stroke-width="20" stroke-linecap="round"/><path d="M20 190Q60 118 130 126Q184 134 172 186Q150 222 96 216Q60 212 20 190Z" fill="#ff4f9a"/><path d="M60 178Q100 140 146 168Q110 196 60 178Z" fill="#ff8abd"/><path d="M180 44l22 22-14 6z" fill="#222"/></svg>';
   if(i%2)o.firstChild.style.transform='scaleX(-1)';holder.appendChild(o)}}
 // the New Year dragon: a head and hoops of silk carried over the dancers, drawn on the same canvas as they are
 let silk=null;
 function drawDragon(){if(!line||line.kind!=='dragon'||!line.crew.every(b=>b.mode==='line'))return;
  if(!silk){silk={};Wardrobe.picture(RIDES.DRAGON.head(),-64,-74,178,140,2).then(p=>silk.head=p);Wardrobe.picture(RIDES.DRAGON.hoop(),-34,-48,68,90,2).then(p=>silk.hoop=p)}
  if(!silk.head||!silk.hoop)return;const k=UNIT*.8,put=(p,x,y,a,flip,s)=>{g.setTransform(ratio,0,0,ratio,0,-CT*ratio);g.translate(x,y);g.rotate(a);g.scale(s*(flip?-1:1),s);g.drawImage(p.c,p.x,p.y,p.w,p.h)};
  for(const crew of line.sides){if(crew.length<2)continue;const lead=crew[0].side?0:crew.length-1,run=(lead?crew.slice():crew.slice().reverse()).map(b=>[b.x,b.y-b.hop*.6-285*b.unit]);
   // from tail to head, an even walk along the curve through the carriers
   const path=[];for(let i=0;i<run.length-1;i++)for(let q=0;q<12;q++){const t=q/12,[a,b,c,d]=[run[Math.max(0,i-1)],run[i],run[i+1],run[Math.min(run.length-1,i+2)]],f=n=>.5*(2*b[n]+(c[n]-a[n])*t+(2*a[n]-5*b[n]+4*c[n]-d[n])*t*t+(3*b[n]-a[n]-3*c[n]+d[n])*t*t*t);path.push([f(0),f(1)+Math.sin(line.t*5-(i+t)*1.9)*9*UNIT])}path.push(run[run.length-1]);
   let left=0,xs=[],ys=[];const step=25*k,hoops=[];for(let i=1;i<path.length;i++){const[a,b]=[path[i-1],path[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let q=left;q<l;q+=step)hoops.push([a[0]+(b[0]-a[0])*q/l,a[1]+(b[1]-a[1])*q/l,Math.atan2(b[1]-a[1],b[0]-a[0])]);left=l?(left>=l?left-l:(step-(l-left)%step)%step):left}
   hoops.forEach(([x,y,a],i)=>{const back=Math.cos(a)<0,s=k*(.55+.45*Math.min(1,i/5));put(silk.hoop,x,y,back?a+Math.PI:a,back,s);xs.push(x);ys.push(y)});
   const[hx,hy]=run[run.length-1],dir=crew[lead].dir;put(silk.head,hx+14*k*dir,hy-6*k,Math.sin(line.t*4)*.12,dir<0,k*1.25);xs.push(hx);ys.push(hy);
   const m=170*k;dirty.push([Math.min(...xs)-m,Math.min(...ys)-m,Math.max(...xs)-Math.min(...xs)+2*m,Math.max(...ys)-Math.min(...ys)+2*m])}}

 addEventListener('pointermove',e=>{mouse={x:e.pageX,y:e.pageY,t:performance.now()}},{passive:true});
 document.addEventListener('pointerleave',()=>mouse.x=-999);

 // a new window size moves the sides, so anyone left outside walks or flies back
 addEventListener('resize',()=>{endLine();measure();for(const b of birds)if(!b.fixed&&onGround(b))cross(b)});
 fit();
 let t0=performance.now(),followed=0,measured=0;
 function step(t){const dt=Math.min(.05,(t-t0)/1000);t0=t;if(t-measured>1000){measured=t;measure();fit()}
  if(line){line.t+=line.crew.every(b=>b.mode!=='fly')?dt:0;if(line.t>12)endLine()}
  else{
   if(!lineup&&!LAY&&t>nextSwap){nextSwap=t+rnd(8000,16000);const free=birds.filter(b=>movable(b)&&!b.role);if(free.length)swap(pickOne(free))}
   if(t>nextEvent&&!QUIET)event(t)}
 // a cursor that holds still draws one curious bird over
  if(!lineup&&mouse.x>-900&&t-mouse.t>2500&&followed!==mouse.t&&mouse.y>skyBottom()){followed=mouse.t;
   const side=LAY||mouse.x<W()/2?0:1,free=birds.filter(b=>b.side===side&&onGround(b)&&!b.role&&!b.fixed&&b.mode!=='sleep'&&b.lgp<=0&&!b.act).sort((a,c)=>Math.hypot(a.x-mouse.x,a.y-mouse.y)-Math.hypot(c.x-mouse.x,c.y-mouse.y));
   const b=free[0];if(b){const z=zone(b),x=clamp(mouse.x+(b.x<mouse.x?-55:55),z.x0,z.x1),y=clamp(mouse.y+60,z.top,z.bottom);if(!crowded(b,x,y)){b.tx=x;b.ty=y;b.mode='walk';b.blocked=0}}}
  for(const b of birds)update(b,dt,t);
  mindHead(t);paint(t);follow(t)}
 Frame(step);

 return{air,name,birds,box,startLine,swap,act,acts:ACTS,bathe,ride,heads,dances:Object.keys(DANCES),startleAll:()=>{endLine();birds.forEach((b,i)=>setTimeout(()=>startle(b),i*120))}}
})();
window.Flock=Flock;
