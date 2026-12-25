// The weather over the real Las Vegas, on the page: rain with puddles and umbrellas, thunder, wind, heat, dust and the rare snow.
// Readings come from js/weather.js; the birds look at Flock.air. Preview: ?temp=60&sky=rain&wind=30, ?temp=112, ?temp=60&sky=thunder, ?temp=60&wind=35
'use strict';
(()=>{
 const QUIET=!!(HOL.main&&HOL.main.quiet),themed=!!(HOL.main&&HOL.main.weather),snowy=HOL.main&&HOL.main.weather==='snow',holder=document.createElement('div'),
  over=document.createElement('div');
 holder.id='outside';holder.className='decor';over.id='rain';for(const e of[holder,over]){e.setAttribute('aria-hidden','true');document.body.appendChild(e)}
 let was='',flash=0,weed=0,loose=0,air={};
 const add=(cls,css)=>{const e=document.createElement('div');e.className=cls;if(css)e.style.cssText=css;holder.appendChild(e);return e};
 // streaks on a tile that repeats; near ones are longer, brighter and faster
 const streaks=(n,len,width,alpha)=>(g,w,h)=>{g.lineCap='round';g.lineWidth=width;for(let i=0;i<n;i++){const x=(i+Math.random())*w/n,y=Math.random()*h,l=len*rnd(.7,1.2);for(const o of[0,-h]){const e=g.createLinearGradient(x,y+o,x,y+o+l);e.addColorStop(0,'#cfe6ff00');e.addColorStop(1,'rgba(214,234,255,'+alpha+')');g.strokeStyle=e;g.beginPath();g.moveTo(x,y+o);g.lineTo(x,y+o+l);g.stroke()}}};
 function rain(heavy,wind){const tilt=clamp(wind*.75,3,26);
  add('gloom','opacity:'+(heavy?.8:.5));
  if(!calm&&!themed){Fall(over,{w:420,h:520,speed:heavy?1050:850,tilt,draw:streaks(heavy?26:15,38,1.1,.4)});Fall(over,{w:560,h:640,speed:heavy?1500:1250,tilt,draw:streaks(heavy?18:9,74,1.9,.5)})}
  const n=PHONE?3:7;for(let i=0;i<n;i++){const w=rnd(70,150)*(PHONE?.7:1);add('puddle','left:'+((i+rnd(.15,.75))/n*100)+'%;bottom:'+rnd(6,PHONE?60:44)+'px;width:'+w+'px;height:'+w*.2+'px;--d:'+rnd(-2,0).toFixed(2)+'s')}}
 function bolt(){flash=Date.now()+rnd(14000,30000);if(document.hidden||calm)return;const e=add('bolt');over.appendChild(e);e.addEventListener('animationend',()=>e.remove());Sound.thunder()}
 // a ball of dry twigs, blown along the street at the foot of the page
 const TWIGS='<svg viewBox="-52 -52 104 104">'+Array.from({length:34},(_,i)=>{const a=i*2.4,r=46-(i%5)*5,q=a+1.9+(i%3)*.5,p=(a,r)=>(Math.cos(a)*r).toFixed(1)+' '+(Math.sin(a)*r).toFixed(1);return'<path d="M'+p(a,r)+'Q'+p(a+.9,r*1.15)+' '+p(q,r*.8)+'T'+p(q+1.6,r*.5)+'" fill="none" stroke="'+['#8a6236','#b98a4e','#6b4926','#d1a566'][i%4]+'" stroke-width="'+(1.3+i%3*.6)+'" stroke-linecap="round"/>'}).join('')+'</svg>';
 function tumble(){weed=Date.now()+rnd(11000,21000);if(document.hidden||holder.querySelector('.weed'))return;const s=rnd(34,58)*(PHONE?.75:1),e=add('weed','width:'+s+'px;bottom:'+rnd(8,30)+'px;animation-duration:'+rnd(6,9)+'s');e.innerHTML='<div>'+TWIGS+'</div>';e.addEventListener('animationend',v=>{if(v.target===e)e.remove()})}
 function set(){const w=Weather.outside();if(!w)return;
  const key=[w.kind,w.wind>=18,w.temp>=100].join();air={wind:w.wind>=18?Math.min(w.wind,50):0,wet:w.kind==='rain'||w.kind==='storm',hot:w.temp>=100,kind:w.kind};
  if(calm)air.wind=0;Object.assign(Flock.air,air);FX.wind=air.wind;
  if(key===was)return;was=key;holder.replaceChildren();over.replaceChildren();if(snowy)return;
  if(air.wet)rain(w.kind==='storm'||/heavy/i.test(w.sky),w.wind);
  if(w.kind==='dust')add('dust');
  if(w.kind==='snow'&&!themed&&!calm)Snowfall(over);
  if(air.hot&&!calm)add('shimmer heat');
  flash=Date.now()+4000;weed=Date.now()+2500}
 set();setInterval(()=>{set();if(document.hidden||calm||snowy)return;const t=Date.now();
  if(air.kind==='storm'&&t>flash)bolt();
  if(air.wind&&!QUIET&&t>weed)tumble();
  if(air.wind&&t>loose){loose=t+rnd(2500,6000);const b=pickOne(Flock.birds.filter(b=>b.unit&&b.mode!=='away'));if(b)FX.feathers(b.x,b.y-120*b.unit-scrollY,1)}},1000);
})();
