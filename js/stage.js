// The stage under the map, dressed for whatever is showing: a holiday or a film (HOL.main, js/holidays.js). Curtains, a
// valance hung with emblems, boards (snow when it snows) and footlights in the theme's bulb colours. Ordinary days keep
// the page's own floor. Laptops and desktops only: elsewhere there is no stage.
'use strict';
(()=>{
 const M=HOL.main;if(!M||document.body.dataset.layout!=='stage')return;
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
 const L=LOOKS[M.key];if(!L)return;
 const[dark,light,trim,far,near,wall,marks]=L,snow=M.weather==='snow',bulbs=M.bulbs||[trim,'#fff'];
 const P=(d,f,x='')=>'<path d="'+d+'" fill="'+f+'" '+x+'/>',E=(x,y,rx,ry,f,o=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" opacity="'+o+'"/>';
 const grad=(id,a,b,x2,y2,c)=>'<linearGradient id="'+id+'" x1="0" y1="0" x2="'+x2+'" y2="'+y2+'"><stop offset="0" stop-color="'+a+'"/><stop offset="'+(c?.5:1)+'" stop-color="'+b+'"/>'+(c?'<stop offset="1" stop-color="'+c+'"/>':'')+'</linearGradient>';
 const box=document.createElement('div');box.id='stage';box.setAttribute('aria-hidden','true');document.querySelector('.floor').after(box);
 document.documentElement.classList.add('onstage');
 function draw(){
  const W=document.documentElement.clientWidth,at=$('#skybox').getBoundingClientRect().bottom+scrollY-4,T=Math.max(120,document.body.clientHeight-at),top=34;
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
  d+='<rect y="'+(T-16)+'" width="'+W+'" height="16" fill="#140a08"/>';
  for(let x=20,i=0;x<W;x+=44,i++){const col=bulbs[i%bulbs.length];d+=E(x,T-8,9,7,col,.3)+E(x,T-8,4,3.500,col)+E(x-1,T-9,1.300,1,'#fff')}
  box.style.cssText='position:absolute;left:0;top:'+at+'px;width:'+W+'px;height:'+T+'px;z-index:0;pointer-events:none';
  box.innerHTML='<svg width="'+W+'" height="'+T+'" style="display:block">'+d+'</svg>'}
 draw();addEventListener('resize',draw);
})();
