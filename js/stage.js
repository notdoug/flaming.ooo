// What the flamingos stand on, under the map. On a holiday or a film day (HOL.main, js/holidays.js) it is a stage: curtains,
// a valance hung with emblems, boards (snow when it snows) and footlights in the theme's bulb colours. On ordinary days it
// is the desert at dusk. Laptops and desktops only: elsewhere there is no stage.
'use strict';
(()=>{
 const M=HOL.main;if(document.body.dataset.layout!=='stage')return;
 // curtain (dark, light), trim, boards (far, near), back wall, emblems
 const LOOKS={
  christmas:['#06402a','#0f8a52','#ffd54a','#8a2a24','#c4483a','#0a1c3a','🎄 🎁 🌟'],
  newyear:['#10102a','#3a3a7a','#ffd54a','#2a2038','#6a5080','#08061a','🍾 🌟 🎉'],
  lunar:['#7a0a10','#e0262e','#ffd54a','#4a1a12','#a04a22','#2a0408','🏮 🧧 🍊'],
  mardigras:['#3a0f66','#8a2be2','#ffc400','#0c4a2a','#1a8a50','#1a0630','🎭 👑 ⚜'],
  valentine:['#8a0c40','#ff3d80','#ffd0e0','#7a2a48','#d8688a','#3a0820','💗 💘 🌹'],
  stpatrick:['#064a22','#1aa35a','#ffd54a','#3a2a10','#8a6a2a','#04200f','🍀 🌈 🪙'],
  easter:['#8a5ac0','#c9a8f5','#fff2a8','#5a9a48','#a8d878','#5a6ab0','🐰 🥚 🌷'],
  aprilfools:['#1a5ac0','#3fa0ff','#ffd54a','#8a2a6a','#e06aa8','#20104a','🤡 🙃 ❓'],
  cinco:['#0a6a3a','#1fb060','#fff','#8a3a1a','#d8702a','#3a0a2a','🪅 🌵 🌮'],
  memorial:['#0a1a4a','#24408a','#e8e8f0','#3a2418','#7a4a2a','#060c20','🇺🇸'],
  veterans:['#0a1a4a','#24408a','#e8c86a','#3a2418','#7a4a2a','#060c20','🇺🇸 🎖'],
  flamingoday:['#b0186a','#ff5fa8','#fff','#8a2a6a','#f088b8','#4a0a38','🦩 🌴'],
  july4:['#8a0c1a','#e0243a','#fff','#10245a','#2a4a9a','#040a20','🇺🇸 🌟 🗽'],
  laborday:['#0a6a9a','#1fb5d8','#ffe2a8','#b08a5a','#e8c890','#12507a','⛱ 🌴 🏄'],
  halloween:['#2a0a40','#5a1a80','#ff8a1f','#1a1018','#4a2a20','#0a0414','🎃 🪦 🎃'],
  thanksgiving:['#6a1a10','#b83a1f','#e8b02a','#4a2410','#a8682e','#24100a','🦃 🌽 🍁'],
  hanukkah:['#0a2a7a','#2a5ae0','#e8f0ff','#22345a','#5a7ab0','#040c28','🕎 ✡ 🔯'],
  tower:['#1a1a2a','#3a3a52','#ff8a1f','#1a2030','#46586a','#08101c','🕛'],
  hover:['#8a1a6a','#ff4fb0','#5ff6ff','#1a1040','#4a2a8a','#10042a','🌟'],
  lanes:['#0c4a48','#1fb5ad','#ff8a3c','#8a5a2a','#e0b070','#1a100a','🌟 👑'],
  dream:['#5a0a12','#d8321f','#ffd54a','#141018','#3a3048','#060410','🌟'],
  park:['#6a3a6a','#c2568a','#e0a030','#2f6a66','#5ab0a8','#8ab8d8','🎄'],
  soda:['#b0401a','#ff7a1f','#fff1d6','#1a5a50','#7fe0c8','#3a1408','🍹'],
  waffle:['#8a1018','#d8222f','#ffd400','#1a1a1a','#8a3a26','#2a2008','🥧']};
 const P=(d,f,x='')=>'<path d="'+d+'" fill="'+f+'" '+x+'/>',E=(x,y,rx,ry,f,o=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" opacity="'+o+'"/>';
 const grad=(id,a,b,x2,y2,c)=>'<linearGradient id="'+id+'" x1="0" y1="0" x2="'+x2+'" y2="'+y2+'"><stop offset="0" stop-color="'+a+'"/><stop offset="'+(c?.5:1)+'" stop-color="'+b+'"/>'+(c?'<stop offset="1" stop-color="'+c+'"/>':'')+'</linearGradient>';
 const box=document.createElement('div');box.id='stage';box.setAttribute('aria-hidden','true');document.querySelector('.floor').after(box);
 document.documentElement.classList.add('onstage');

 // mountains, a low sun, saguaros, stones and dry grass; the same every time it is drawn
 function desert(W,T){
  let n=7;const R=(a,b)=>{n=n*16807%2147483647;return a+n%1000/1000*(b-a)};
  const line=(d,s,w)=>'<path d="'+d+'" fill="none" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
  let d='<defs>'+grad('st-dusk','#3a1250','#c2456a',0,1,'#ff9a5c')+grad('st-sand','#d99a62','#9a5a3a',0,1)+'</defs>';
  d+='<rect width="'+W+'" height="'+T*.5+'" fill="url(#st-dusk)"/>'+E(W*.7,T*.42,44,44,'#ffd27a',.95);
  for(const[c,base,amp]of[['#6a2a58',T*.44,46],['#4a1c46',T*.5,30]]){let p='M0 '+T*.6+'L0 '+base;for(let x=0;x<=W+80;x+=80)p+='L'+(x+R(-20,20))+' '+(base-R(0,amp));d+=P(p+'L'+W+' '+T*.6+'Z',c)}
  d+='<rect y="'+T*.48+'" width="'+W+'" height="'+T*.52+'" fill="url(#st-sand)"/>'+P('M0 '+T*.7+'Q'+W*.25+' '+T*.56+' '+W*.5+' '+T*.72+'T'+W+' '+T*.66+'V'+T+'H0Z','#c4824e')+P('M0 '+T*.86+'Q'+W*.3+' '+T*.74+' '+W*.62+' '+T*.88+'T'+W+' '+T*.82+'V'+T+'H0Z','#b0704a');
  for(const[x,y,s]of[[.04,.82,1.2],[.11,.62,.6],[.9,.86,1.35],[.82,.6,.55],[.36,.56,.4],[.6,.55,.34]]){const X=W*x,Y=T*y;d+=line('M'+X+' '+Y+'v'+-92*s+'M'+X+' '+(Y-38*s)+'h'+-22*s+'v'+-30*s+'M'+X+' '+(Y-52*s)+'h'+22*s+'v'+-26*s,'#1f5a3c',15*s)+line('M'+(X-3*s)+' '+(Y-6*s)+'v'+-82*s,'#3f8a5c',2*s)}
  for(let i=0;i<34;i++)d+=E(R(0,W),R(T*.6,T-8),R(3,11),R(2,5),'#7a4a38',.8);
  for(let i=0;i<24;i++){const x=R(0,W),y=R(T*.62,T-4);d+=line('M'+x+' '+y+'l-5-10M'+x+' '+y+'v-13M'+x+' '+y+'l6-9','#8a8a4a',1.6)}
  return d}

 const L=M&&LOOKS[M.key];
 let dark,light,trim,far,near,wall,marks,snow,bulbs;
 if(L){[dark,light,trim,far,near,wall,marks]=L;snow=M.weather==='snow';bulbs=M.bulbs||[trim,'#fff']}
 function curtains(W,T){
  const top=34;
  let d='<defs>'+grad('st-floor',far,near,0,1)+grad('st-wall',wall,dark,0,1)+grad('st-vel',dark,light,1,0,dark)+'<radialGradient id="st-spot"><stop offset="0" stop-color="#fff2c0" stop-opacity=".45"/><stop offset="1" stop-color="#fff2c0" stop-opacity="0"/></radialGradient></defs>';
  d+='<rect width="'+W+'" height="'+(top+2)+'" fill="url(#st-wall)"/><rect y="'+top+'" width="'+W+'" height="'+(T-top)+'" fill="'+(snow?'#dfeaff':'url(#st-floor)')+'"/>';
  let boards='';for(let i=-14;i<=14;i++)boards+='M'+(W/2+i*W/22)+' '+top+'L'+(W/2+i*W/11)+' '+T;
  for(let y=top+14,g=14;y<T;y+=g,g*=1.3)boards+='M0 '+y+'H'+W;
  d+=P(boards,'none','stroke="'+(snow?'#9ab4d8':'#000')+'" stroke-width="1.2" opacity=".35"');
  for(const x of[.27,.5,.73])d+=E(W*x,T-48,W*.13,34,'url(#st-spot)');
  // a curtain tied back on each side
  const cw=Math.round(W*.11);let c='';for(let i=0;i<5;i++){const x=i*cw/5;c+=P('M'+x+' 0h'+(cw/5+2)+'q-6 '+T*.5+' '+(8-i*3)+' '+(T-26)+'q'+(-cw/10)+' 12 '+(-cw/5-2)+' 0q10 '+(-T*.5)+' '+(-8+i*3)+' '+(26-T)+'Z','url(#st-vel)')}
  c+=P('M0 '+T*.55+'q'+cw*.6+' 14 '+cw*1.02+' -4l2 12q'+(-cw*.5)+' 22 '+(-cw)+' 6Z',trim);
  d+=c+'<g transform="translate('+W+' 0) scale(-1 1)">'+c+'</g>';
  const n=Math.max(6,Math.round(W/92)),step=W/n;let edge='';for(let i=n;i>0;i--)edge+='Q'+(i-.5)*step+' 46 '+(i-1)*step+' 14';
  d+=P('M0 0H'+W+'V14'+edge+'Z','url(#st-vel)')+P('M'+W+' 14'+edge,'none','stroke="'+trim+'" stroke-width="3"');
  const list=marks.split(' ');for(let i=1;i<n;i++)d+='<svg x="'+(i*step-17)+'" y="8" width="34" height="34" viewBox="0 0 100 100" overflow="visible">'+Icons.icon(list[(i-1)%list.length])+'</svg>';
  d+='<rect y="'+(T-23)+'" width="'+W+'" height="23" fill="#140a08"/>';
  for(let x=26,i=0;x<W;x+=54,i++){const col=bulbs[i%bulbs.length];d+=E(x,T-12,15,11,col,.32)+E(x,T-12,7,6,col)+E(x-2,T-14,2.2,1.7,'#fff')}
  return d}

 // from just behind the map to the foot of the page
 function draw(){const W=document.documentElement.clientWidth,at=$('#skybox').getBoundingClientRect().bottom+scrollY-4,T=Math.max(120,document.body.clientHeight-at);
  box.style.cssText='position:absolute;left:0;top:'+at+'px;width:'+W+'px;height:'+T+'px;z-index:0;pointer-events:none';
  box.innerHTML='<svg width="'+W+'" height="'+T+'" style="display:block">'+(L?curtains:desert)(W,T)+'</svg>'}
 draw();addEventListener('resize',draw);
})();
