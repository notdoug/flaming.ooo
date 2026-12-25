// The skyline as a picture: rendered in 3D (tools/skyline), one for each time of day, laid under the live parts that js/city.js adds.
// The neon wire drawing in index.html stays: it shows until the picture has loaded, or for good with LOOK='wire' or ?skyline=wire.
'use strict';
(()=>{
 const LOOK='photo',V='1',sky=$('.sky'),ask=new URLSearchParams(location.search).get('skyline');
 if((ask||LOOK)==='wire')return;
 // what the picture replaces. The wheel and its cabins stay: city.js turns them
 for(const e of[...sky.children])if(e.tagName!=='defs'&&!e.matches('rect[width="4"]'))e.classList.add('wire');
 const st=document.createElement('style');st.textContent='.sky.photo{filter:none!important;overflow:visible}.sky.photo>.wire{display:none}.sky .shot{opacity:0;transition:opacity 1.5s;pointer-events:none}.sky .shot.on{opacity:1}'+
  '.sky.photo>rect[width="4"][height="168"]{opacity:.75}body[data-skyline=day] .sky.photo>rect[width="4"][height="168"]{opacity:0}';document.head.appendChild(st);
 // a holiday brings its own sky, so the light has to match that and not the clock
 const own=HOL.main&&HOL.main.sky;
 function light(){if(!own)return document.body.dataset.time;
  // the first two colours are the part of the sky behind the buildings
  const c=[...own.matchAll(/#([0-9a-f]{6})/g)].slice(0,2).map(m=>[0,2,4].map(i=>parseInt(m[1].slice(i,i+2),16))),lum=c.reduce((s,[r,g,b])=>s+(.3*r+.59*g+.11*b)/255,0)/c.length;
  return lum>.42?'day':'night'}
 const have={},first=sky.querySelector(':scope>:not(defs)');let now='';
 function set(){const k=light();if(!k||k===now)return; // no k: city.js has not looked at the clock yet
  now=k;
  const show=()=>{if(now!==k)return;for(const j in have)have[j].classList.toggle('on',j===k);document.body.dataset.skyline=k;sky.classList.add('photo')};
  if(have[k])return show();
  const small=sky.getBoundingClientRect().height*(window.devicePixelRatio||1)<=300,src='img/skyline/'+k+(small?'-s':'')+'.webp?v='+V,im=new Image();
  im.onload=()=>{have[k]=svgEl('image',{x:-260,y:0,width:2300,height:244,href:src,class:'shot',preserveAspectRatio:'none'});sky.insertBefore(have[k],first);have[k].getBoundingClientRect();show()};
  im.onerror=()=>{if(now===k)now=''};im.src=src}
 set();new MutationObserver(set).observe(document.body,{attributes:true,attributeFilter:['data-time']});
})();
