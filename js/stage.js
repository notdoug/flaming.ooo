// What the flamingos dance in front of, under the map: a rendered street (tools/street/), one by day and one by night,
// for ordinary days and for every holiday and film (HOL.main, js/holidays.js). Laptops and desktops only.
'use strict';
(()=>{
 if(document.body.dataset.layout!=='stage')return;
 const V='1225w',key=HOL.main?HOL.main.key:'everyday';
 const box=document.createElement('div');box.id='stage';box.setAttribute('aria-hidden','true');document.querySelector('.floor').after(box);
 const img=new Image();img.alt='';img.style.cssText='display:block;width:100%;height:100%;object-fit:cover;object-position:50% 70%';
 // a day with no picture of its own gets the ordinary street; with none at all the plain floor stays
 let name=key,phase='';
 img.onload=()=>{if(!img.isConnected)box.append(img);document.documentElement.classList.add('onstage')};
 img.onerror=()=>{if(name!=='everyday'){name='everyday';load()}};
 const load=()=>img.src='img/street/'+name+'-'+phase+'.webp?v='+V;
 const light=()=>{const p=document.body.dataset.time==='day'?'day':'night';if(p!==phase){phase=p;load()}};
 light();new MutationObserver(light).observe(document.body,{attributes:true,attributeFilter:['data-time']});
 // from just behind the map to the foot of the page
 function draw(){const at=$('#skybox').getBoundingClientRect().bottom+scrollY-4,T=Math.max(120,document.body.clientHeight-at);
  box.style.cssText='position:absolute;left:0;top:'+at+'px;width:'+document.documentElement.clientWidth+'px;height:'+T+'px;z-index:0;pointer-events:none'}
 draw();addEventListener('resize',draw);
})();
