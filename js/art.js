// Turns drawings into things with light on them, puts photo flamingos in them, and makes the sprites for the weather.
// In a drawing:  §x,y,scale,outfit[,clip x:y:w:h]§  seats a flamingo (hips at x,y);  ¤x,y,scale,outfit,phase¤  is one in flight.
// outfit 'auto' is something from today's theme, '-' is plain. Parts with a LIVE class keep moving on top; the rest becomes a picture.
'use strict';
const Art=(()=>{
 const NS='http://www.w3.org/2000/svg',D=devicePixelRatio||1,PHONE=innerWidth<=600,RES=PHONE?Math.min(2,D*1.3+.5):Math.min(3,D*1.3+.5),LIVE='.whl,.live,.twinkle,.flame';
 const pick=a=>a[Math.floor(Math.random()*a.length)], el=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e};
 // encoding happens off the main thread; a data: address froze the page while it was made
 const url=c=>new Promise(ok=>c.toBlob(b=>ok(URL.createObjectURL(b))));
 const cache=new Map(), once=(k,f)=>{if(!cache.has(k))cache.set(k,f());return cache.get(k)};
 const ready=()=>new Promise(ok=>{(function t(){Bird.ready()?ok():setTimeout(t,60)})()});
 const cast=()=>{const M=window.HOL&&HOL.main;return M?(M.quiet?['-']:M.costumes.length?M.costumes:['-']):['shades','showgirl','crooner','-']};
 async function dressed(name){await ready();if(name==='auto')name=pick(cast());const o=name&&name!=='-'?await Wardrobe.wear(name,window.HOL?HOL.today.getUTCFullYear()+(HOL.today.getUTCMonth()?1:0):new Date().getFullYear()+(new Date().getMonth()?1:0)):{},k='art'+(o.paint?o.key:'');
  return{outfit:Object.assign({},o,{face:o.face?Bird.skin('art'+o.key+'face',o.face,[]):null}),skin:Bird.skin(k,o.paint,[]),far:Bird.skin(k+'far',o.paint,['#c79ab5']),name}}
 // someone sitting: x -30..290, y -70..270 in bird units, hips at 113,214
 const BOX=[-40,-70,340,340];
 const seated=(name,flip)=>{if(name==='auto')name=pick(cast());return once('sit'+name+!!flip,async()=>{const b=await dressed(name),c=document.createElement('canvas'),k=.42*Math.min(2,D);c.width=BOX[2]*k;c.height=BOX[3]*k;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.setTransform(k,0,0,k,-BOX[0]*k,-BOX[1]*k);
  Bird.draw(g,{neck:Bird.POSE.awake,roll:1,tilt:0,blink:0,pitch:0,rise:0,breath:1,sleek:0,lag:.3,open:0,beat:0,swing:0,sit:true,flip:!!flip,skin:b.skin,far:b.far,outfit:b.outfit,legs:[]});return url(c)})};
 async function rider(spec,flip){const[x,y,s,name,clip]=spec.split(','),url=await seated(name||'auto',flip),g=el('g',{});let host=g;
  if(clip){const[cx,cy,cw,ch]=clip.split(':');host=el('svg',{x:cx,y:cy,width:cw,height:ch,viewBox:[cx,cy,cw,ch].join(' ')},g)}
  const a=el('g',{class:'nod',style:'transform-origin:'+x+'px '+y+'px;animation-delay:-'+(Math.random()*3).toFixed(2)+'s'},host);
  el('image',{href:url,x:+x+(BOX[0]-113)*s,y:+y+(BOX[1]-214)*s,width:BOX[2]*s,height:BOX[3]*s},a);return[g]}
 // the light outside: a holiday brings its own sky, so that goes first. No tint by day, or where nobody says (the kitchen TV)
 const hour=()=>document.body.dataset.skyline||document.body.dataset.time||'', TONE={sunset:['#fff3dd','#ffd2b2'],dawn:['#fff6f5','#ffe0d9'],night:['#f6f3ff','#dad4f4']};
 const windows=a=>/night|sunset/.test(hour())?a.replace(/#17122a|#120d26/g,'#b8782c'):a;   // lamps on inside
 function tinted(p){const t=TONE[hour()];if(!t)return p;const c=document.createElement('canvas'),W=c.width=p.c.width,H=c.height=p.c.height,g=c.getContext('2d'),l=g.createLinearGradient(0,0,W*.25,H);l.addColorStop(.15,t[0]);l.addColorStop(.85,t[1]);g.drawImage(p.c,0,0);g.globalCompositeOperation='multiply';g.fillStyle=l;g.fillRect(0,0,W,H);g.globalCompositeOperation='destination-in';g.drawImage(p.c,0,0);p.c=c;return p}
 // emoji become drawings with their own materials, and what stands between them keeps the material of the whole
 const lit=(art,mat)=>{if(/filter="url/.test(art))return window.Icons?Icons.fill(art):art;const drawn=window.Icons?Icons.fill(art):art;if(drawn===art)return Wardrobe.mat(mat)(art);
  const t=el('svg',{});t.innerHTML=drawn;let out='',run='';for(const e of t.childNodes){const h=e.outerHTML||'';if(/filter="url/.test(h)){out+=(run&&Wardrobe.mat(mat)(run))+h;run=''}else run+=h}return out+(run&&Wardrobe.mat(mat)(run))};
 // one stretch of drawing, lit and flattened; its moving parts come back live
 async function layer(vb,art,mat,flip){if(!art)return[];const t=el('svg',{});t.innerHTML=art;const live=[...t.querySelectorAll(LIVE)].filter(e=>!e.parentNode.closest(LIVE));live.forEach((e,i)=>{let n=e;for(let q=e.parentNode;q&&q!==t;q=q.parentNode)if(q.getAttribute('transform')&&q.tagName==='g'){const w=el('g',{transform:q.getAttribute('transform')});w.appendChild(n===e?e.cloneNode(true):n);n=w}live[i]=n;e.remove()});   // keeps its place when it leaves a moved group
  let still=t.innerHTML;const out=[];
  if(still){const[x,y,w,h]=vb.split(' ').map(Number),m=Math.max(14,h*.35);if(flip)still=Wardrobe.mirror(still);
   const p=await once(mat+vb+hour()+still,()=>Wardrobe.picture(windows(lit(still,mat)),x-m,y-m,w+2*m,h+2*m,RES).then(tinted).then(async p=>Object.assign(p,{url:await url(p.c)})));
   out.push(el('image',{href:p.url,x:p.x,y:p.y,width:p.w,height:p.h}))}
  return out.concat(live)}
 // birds in flight are drawn afresh every frame, for as long as the host is on the page
 async function flyers(host,vb,specs){const[x,y,w,h]=vb.split(' ').map(Number),px=30,py=h*.6,c=document.createElement('canvas');
  const birds=await Promise.all(specs.map(async s=>{const[bx,by,k,name,ph]=s.split(',');return Object.assign(await dressed(name),{x:+bx,y:+by,k:+k,ph:+ph||0,neck:Bird.POSE.fly.slice()})}));
  c.style.cssText='position:absolute;pointer-events:none;left:'+-px/w*100+'%;top:'+-py/h*100+'%;width:'+(1+2*px/w)*100+'%;height:'+(1+2*py/h)*100+'%';host.appendChild(c);const g=c.getContext('2d');let last=0;
  const draw=now=>{if(!host.isConnected&&last)return false;if(now-last>(PHONE?60:28)&&host.clientWidth){last=now;const k=host.clientWidth/w*Math.min(D,PHONE?1.5:2),W=Math.round((w+2*px)*k),H=Math.round((h+2*py)*k);if(c.width!==W||c.height!==H){c.width=W;c.height=H}
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);
    for(const b of birds){const beat=now/1000*8.5+b.ph,bob=Math.sin(beat+2.6),n=b.neck,P=Bird.POSE.fly;for(let i=2;i<14;i++)n[i]=P[i]+(i%2?bob*4*(i/13):0);
     g.setTransform(k*b.k,0,0,k*b.k,k*(b.x-x+px-113*b.k),k*(b.y-y+py-214*b.k+bob*2));
     Bird.draw(g,{neck:n,roll:1,tilt:Math.sin(now/900+b.ph)*4,blink:(now/1000+b.ph)%4<.12?1:0,pitch:-3,rise:bob*6,breath:1,sleek:1,lag:1.25,open:1,beat,swing:24+bob*7,sit:false,flip:false,skin:b.skin,far:b.far,outfit:b.outfit,legs:[[-16,226+bob*2,168],[-21,230+bob*2,168]]})}}
  };
  if(typeof calm!=='undefined'&&calm){host.isConnected||setTimeout(()=>draw(1e4),50);return}Frame(draw)}
 // fill an element with a drawing. Resolves when it is ready to be seen.
 async function mount(host,vb,art,{mat='enamel',flip=false}={}){const birds=[];
  const parts=art.replace(/¤([^¤]*)¤/g,(m,s)=>{birds.push(s);return''}).split('§'),svg=el('svg',{viewBox:vb,overflow:'visible',style:'display:block;width:100%;overflow:visible'});
  for(const l of await Promise.all(parts.map((p,i)=>i%2?rider(p,flip):layer(vb,p,mat,flip))))for(const e of l)svg.appendChild(e);
  if(getComputedStyle(host).position==='static')host.style.position='relative';host.appendChild(svg);if(birds.length)await flyers(host,vb,birds);return host}

 // ---- weather: small pictures, 64 px square, centred ----------------------------------------------
 const P=(d,f,x)=>'<path d="'+d+'" fill="'+f+'" '+(x||'')+'/>', L=(d,s,w,x)=>'<path d="'+d+'" fill="none" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+(x||'')+'/>', C=(x,y,r,f,e)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" '+(e||'')+'/>';
 const turn=(n,f)=>Array.from({length:n},(_,i)=>'<g transform="rotate('+i*360/n+')">'+f+'</g>').join('');
 const DRAW={
  flake:c=>turn(6,L('M0 0V-26M0-9L-6-15M0-9L6-15M0-17L-5-22M0-17L5-22',c,2.4)),
  petals:c=>['satin',P('M0 26C-20 14-22-10-8-24C-4-20 4-20 8-25C22-10 20 14 0 26Z',c)+L('M0 22C-2 6-2-6 0-18M-4 14C-10 4-10-6-8-14M4 14C10 4 10-6 8-14','#fff',1,'opacity=".45"')],
  leaves:c=>['felt',P('M0-28L5-17L12-21L11-10L25-13L20-4L27 2L13 9L15 16L2 13L0 14L-2 13L-15 16L-13 9L-27 2L-20-4L-25-13L-11-10L-12-21L-5-17Z',c)+L('M0 28V-20M0 8L18-6M0 8L-18-6','#0006',1.5)],
  hearts:c=>['gloss',P('M0 25C-34 2-26-24-10-22C-4-21-1-16 0-12C1-16 4-21 10-22C26-24 34 2 0 25Z',c)],
  clovers:c=>['satin',[0,120,240].map(a=>P('M0 0C-15-5-15-24-5-22Q0-21 0-16Q0-21 5-22C15-24 15-5 0 0Z',c,'transform="rotate('+a+')"')).join('')+L('M0 3Q2 16 9 24',c,3)],
  beads:c=>['metal',C(0,0,19,c)],
  confetti:c=>['satin',P('M-13-22H13V22H-13Z',c)],
  bats:c=>['',P('M0-6C4-12 6-14 7-18L10-11C16-20 26-18 31-8C24-10 21-6 20 1C15-3 11-1 8 6C5 3 3 6 0 14C-3 6-5 3-8 6C-11-1-15-3-20 1C-21-6-24-10-31-8C-26-18-16-20-10-11L-7-18C-6-14-4-12 0-6Z',c,'stroke="#b88cff" stroke-width="1.300"')+C(-3,-5,1.4,'#ff6a3a')+C(3,-5,1.4,'#ff6a3a')]
 };
 DRAW.feather=c=>['cloth',P('M-30 1C-20-11 8-13 29-3C31 0 30 3 27 4C8 13-18 10-30 1Z',c)+P('M-30 1C-24-6-14-9-6-10L-10-3L-2-10M-30 1C-22 8-14 9-6 9L-11 3Z','#fff','opacity=".5"')+L('M-31 1Q0-3 27 0','#fff',1.6)+Array.from({length:9},(_,i)=>L('M'+(-20+i*5)+' 0l5-7M'+(-20+i*5)+' 0l5 7','#0002',.8)).join('')];
 DRAW.chip=c=>['enamel',C(0,0,29,c)+Array.from({length:8},(_,i)=>P('M-5-29H5L4-21H-4Z','#fff','transform="rotate('+i*45+')"')).join('')+C(0,0,19,c,'stroke="#fff" stroke-width="1.6" stroke-dasharray="3 3"')+T0('OOO')];
 const T0=t=>'<text x="0" y="5" font-size="13" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" fill="#fff">'+t+'</text>';
 function soft(c,sharp){const e=document.createElement('canvas');e.width=e.height=64;const g=e.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,30);r.addColorStop(0,c);r.addColorStop(sharp||.35,c+(c.length===7?'e0':''));r.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=r;g.fillRect(0,0,64,64);return e}
 function star(c){const e=soft(c,.02),g=e.getContext('2d');g.translate(32,32);g.fillStyle='#fff';for(const[a,l]of[[0,30],[Math.PI/2,30],[Math.PI/4,13],[-Math.PI/4,13]]){g.save();g.rotate(a);g.beginPath();g.moveTo(-l,0);g.quadraticCurveTo(0,1.4,l,0);g.quadraticCurveTo(0,-1.4,-l,0);g.fill();g.restore()}return e}
 function bubble(c){const e=document.createElement('canvas');e.width=e.height=64;const g=e.getContext('2d'),r=g.createRadialGradient(32,32,16,32,32,27);r.addColorStop(0,'#ffffff08');r.addColorStop(.7,c+'38');r.addColorStop(.9,'#ff9fe066');r.addColorStop(.96,'#9ff0ffcc');r.addColorStop(1,'#ffffff00');g.fillStyle=r;g.beginPath();g.arc(32,32,28,0,7);g.fill();
  g.fillStyle='#fffd';g.beginPath();g.ellipse(22,20,6,3.4,-.7,0,7);g.fill();g.fillStyle='#fff7';g.beginPath();g.ellipse(43,45,4,2,-.7,0,7);g.fill();return e}
 // a canvas, straight away; art that needs an SVG arrives in it a moment later
 const hex=c=>c.length===4?'#'+[1,2,3].map(i=>c[i]+c[i]).join(''):c;
 const sprite=(kind,c)=>{c=hex(c);return once('sprite'+kind+c,()=>{if(kind==='snow')return soft(c,.3);if(kind==='glow')return soft(c,.12);if(kind==='sparkle')return star(c);if(kind==='bubbles')return bubble(c);
  const e=document.createElement('canvas');e.width=e.height=64;const d=DRAW[kind](c),[m,a]=Array.isArray(d)?d:['',d];Wardrobe.picture(m?Wardrobe.mat(m)(a):a,-32,-32,64,64,1).then(p=>e.getContext('2d').drawImage(p.c,0,0,64,64)).catch(()=>{});return e})};
 const defs=el('svg',{width:0,height:0,style:'position:absolute'});defs.innerHTML='<defs><linearGradient id="hlamp"><stop offset="0" stop-color="#fff3b8" stop-opacity=".75"/><stop offset="1" stop-color="#fff3b8" stop-opacity="0"/></linearGradient><radialGradient id="puff"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".5" stop-color="#f2f6ff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>';document.body.appendChild(defs);
 return{mount,lit,url,sprite,layer,seated,dressed}
})();
window.Art=Art;
