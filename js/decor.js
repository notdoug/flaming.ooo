// Holiday scenery: things on the ground, things overhead, things on the skyline, and the weather.
'use strict';
(()=>{
 const M=HOL.main;if(!M)return;
 const small=innerWidth<=600, sky=$('.sky');
 const layer=(id)=>{const d=document.createElement('div');d.id=id;d.className='decor';document.body.appendChild(d);return d};
 const back=layer('decor-back'), ground=layer('decor');
 // put a piece of art on the page. pos is any CSS position; w is its width in px on a desktop.
 function put(parent,vb,art,w,pos,cls,label,fn){const d=document.createElement('div');d.className='prop '+(cls||'');
  d.style.cssText='width:'+Math.round(w*(small?.55:1))+'px;'+pos;d.innerHTML='<svg viewBox="'+vb+'" overflow="visible">'+art+'</svg>';if(!/bare/.test(cls||''))solid(d.firstChild,vb);
  if(fn){d.classList.add('click');d.setAttribute('role','button');d.tabIndex=0;d.setAttribute('aria-label',label);d.title=label;
   d.addEventListener('click',()=>fn(d));d.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn(d)}})}
  parent.appendChild(d);return d}
 // light a flat drawing like a real object. What moves (twinkling bulbs, flames, flags) stays live on top; the rest becomes a picture.
 const lit=new Map();
 const render=(vb,art)=>{const k=vb+art;if(!lit.has(k)){const[x,y,w,h]=vb.split(' ').map(Number),m=Math.max(w,h)*.12;lit.set(k,Wardrobe.picture(/filter="url/.test(art)?art:Wardrobe.mat('prop')(art),x-m,y-m,w+2*m,h+2*m,Math.min(small?2.5:4,(small?200:360)/Math.max(w,h))).then(async p=>Object.assign(p,{url:await Art.url(p.c)})))}return lit.get(k)};
 const LIVE='.twinkle,.flame,.wave,.swing';
 function solid(svg,vb){if(svg.querySelector('.wave'))return;const live=[...svg.querySelectorAll(LIVE)].filter(e=>!e.parentNode.closest(LIVE)),still=svg.cloneNode(true);still.querySelectorAll(LIVE).forEach(e=>e.remove());
  if(!still.innerHTML)return;render(vb,still.innerHTML).then(p=>{svg.textContent='';svgEl('image',{href:p.url,x:p.x,y:p.y,width:p.w,height:p.h},svg);live.forEach(e=>svg.appendChild(e))}).catch(()=>{})}
 const centre=el=>{const r=el.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]};
 const say=t=>{const c=$('#call');c.textContent=t;clearTimeout(say.t);say.t=setTimeout(()=>c.textContent='',2600)};
 const P=(d,f,x)=>'<path d="'+d+'" fill="'+f+'" '+(x||'')+'/>', C=(x,y,r,f,e)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" '+(e||'')+'/>';
 const E=(x,y,rx,ry,f)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"/>';
 const L=(d,s,w,x)=>'<path d="'+d+'" fill="none" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" '+(x||'')+'/>';

 // ---- art --------------------------------------------------------------------
 const mat=Wardrobe.mat;
 // boughs in ragged layers, dark inside and lighter at the tips
 const TREE=(()=>{let h=mat('bark')(P('M44 118h12v26H44Z','#5a3a20'));
  for(let i=0;i<7;i++){const y=122-i*17,w=47-i*6.2,n=9-i;let d='M50 '+(y-34);for(let k=0;k<=n;k++){const x=50+w-(2*w*k/n);d+='L'+x.toFixed(1)+' '+(y+(k%2?-5:3)-Math.abs(k/n-.5)*8).toFixed(1)}
   h+=mat('plume')(P(d+'Z',['#0c4a2a','#0f5631','#126338','#157040','#187c48','#1c8850','#229459'][i]))}
  return h})();
 const tree=()=>TREE+[[50,34,'#ff3b4f'],[38,58,'#ffd54a'],[63,66,'#6ff'],[50,88,'#ff4fa0'],[26,106,'#ffd54a'],[74,106,'#ff3b4f'],[52,116,'#6ff'],[36,82,'#ff3b4f'],[68,88,'#ffd54a']].map((p,i)=>'<g class="twinkle" style="animation-delay:-'+i*.3+'s">'+C(p[0],p[1],7,p[2],'opacity=".25"')+C(p[0],p[1],3.8,p[2])+C(p[0]-1.2,p[1]-1.3,1.1,'#fff')+'</g>').join('')+'<g class="twinkle">'+P('M50 -8l4 9 10 1-8 7 3 10-9-6-9 6 3-10-8-7 10-1Z','#ffd54a')+'</g>';
 const gift=(a,b)=>mat('prop')(P('M6 22h48v40H6Z',a)+P('M2 12h56v14H2Z',a))+mat('satin')(P('M25 12h10v50H25Z',b)+P('M30 13C22-4 4-4 9 6C12 12 22 13 30 13C38 13 48 12 51 6C56-4 38-4 30 13Z',b)+E(30,11,5,4.5,b))+P('M35 26h19v36H35Z','#000','opacity=".08"');
 const pumpkin=(face)=>mat('gloss')([-22,22,-12,12,0].map(k=>'<ellipse cx="'+(35+k)+'" cy="38" rx="'+(k?14:12)+'" ry="'+(26-Math.abs(k)*.18)+'" fill="'+(k?'#e06f17':'#f28a26')+'"/>').join(''))+mat('bark')(L('M35 14Q35 5 44 2','#55782c',7))+[-14,-5,5,14].map(k=>L('M'+(35+k*.6)+' 15Q'+(35+k*1.7)+' 38 '+(35+k*.7)+' 62','#8f3f08',1,'opacity=".45"')).join('')+(face?mat('glow')(P('M17 31l11-2-5-9ZM42 29l11 2-6-11ZM16 43q19 16 38 0l-6 5-5-3-6 7-6-4-6 4-4-7Z','#ffd640')):'');
 const snowman=mat('snow')(C(50,104,32,'#f7faff')+C(50,62,23,'#f7faff')+C(50,30,17,'#f7faff'))+mat('felt')(L('M28 62L4 44M12 50L8 38M72 62L96 46M88 51L94 38','#6b4524',3.5)+P('M34 46Q50 54 66 46L66 54Q50 62 34 54ZM60 52L68 78L58 80L54 56Z','#c5122a')+P('M36 16V-6H64V16Q74 16 74 20Q50 26 26 20Q26 16 36 16Z','#1b1820')+P('M36 8H64V15Q50 19 36 15Z','#c5122a'))+C(44,27,2.4,'#111')+C(57,27,2.4,'#111')+[60,70,98].map(y=>C(50,y,2.6,'#111')).join('')+mat('felt')(P('M49 31L76 36L49 37Z','#f28a24'));
 const flag=(solemn)=>L('M6 4V118','#ddd',4)+'<g class="'+(solemn?'':'wave')+'">'+[0,1,2,3,4,5,6].map(i=>P('M8 '+(8+i*7)+'h82v7H8Z',i%2?'#fff':'#c8102e')).join('')+P('M8 8h36v28H8Z','#1f3a8a')+[0,1,2].map(r=>[0,1,2,3].map(c=>C(13+c*8.5,14+r*8,1.6,'#fff')).join('')).join('')+'</g>';
 const lantern=()=>L('M30 0V20','#ffd54a',2)+P('M18 20h24v6H18Z','#ffd54a')+'<ellipse cx="30" cy="46" rx="26" ry="21" fill="#d81e3a" stroke="#ffd54a" stroke-width="2"/>'+L('M30 26v40M17 29q-8 17 0 34M43 29q8 17 0 34','#ffd54a',1.5)+P('M18 66h24v6H18Z','#ffd54a')+L('M24 72v14M30 72v18M36 72v14','#ffd54a',2);
 const clover=(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')" fill="#2fd06a">'+C(-6,-4,6,'#2fd06a')+C(6,-4,6,'#2fd06a')+C(0,-13,6,'#2fd06a')+L('M0 0q0 8 5 12','#1a8a4a',2.5)+'</g>';
 const egg=(a,b)=>P('M20 2C32 2 39 22 39 34C39 46 30 50 20 50S1 46 1 34C1 22 8 2 20 2Z',a)+L('M3 28l6-6 6 6 5-6 6 6 6-6 6 6',b,4)+L('M6 40h28',b,4);
 const flower=(c)=>L('M20 58V26','#2f9a4a',4)+[0,72,144,216,288].map(a=>'<ellipse cx="20" cy="12" rx="7" ry="11" fill="'+c+'" transform="rotate('+a+' 20 22)"/>').join('')+C(20,22,6,'#ffd54a');
 const umbrella=(a)=>L('M50 40L56 124','#eee',4)+P('M4 46Q10 4 52 4Q94 8 98 46Q84 36 72 46Q62 36 50 46Q38 36 28 46Q18 36 4 46Z',a,'stroke="#fff" stroke-width="2"')+P('M50 4Q30 16 28 46Q38 36 50 46Q62 36 72 46Q70 16 50 4Z','#fff','opacity=".8"');
 const leaf=()=>P('M20 2l6 12 10-4-4 12 8 6-12 4 2 10-10-6-10 6 2-10L0 28l8-6-4-12 10 4Z','#d8701f');
 const chapel=()=>P('M14 70L60 34L106 70V130H14Z','#fff6fb','stroke="#ff4fa0" stroke-width="3"')+P('M48 36h24V14H48Z','#fff6fb','stroke="#ff4fa0" stroke-width="3"')+P('M46 14L60 -8L74 14Z','#ff4fa0')+P('M48 130V98q12-18 24 0v32Z','#d81e3a')+P('M60 58c-14-10-8-22 0-13 8-9 14 3 0 13Z','#ff2e83')+'<text x="60" y="84" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="10" fill="#c4005a">WEDDINGS</text>';

 // ---- ground, overhead and skyline, by theme ----------------------------------
 const corners=(vb,art,w,extra)=>{put(ground,vb,art,w,'left:2%;bottom:'+(extra||34)+'px');put(ground,vb,art,w,'right:2%;bottom:'+(extra||34)+'px')};
 const scatter=(list,y)=>list.forEach(([vb,art,w,x,b])=>put(ground,vb,art,w,'left:'+x+'%;bottom:'+((b||0)+(y||30))+'px'));
 const skyG=()=>svgEl('g',{'pointer-events':'none'},sky);
 const skyArt=html=>{const g=skyG();g.innerHTML=html;return g};
 // the skyline glows, which redraws it often, so its props are pictures too
 const skyProp=(vb,art,x,y,s)=>{const g=skyG();g.setAttribute('transform','translate('+x+' '+y+') scale('+s+')');const t=document.createElementNS('http://www.w3.org/2000/svg','svg');t.innerHTML=art;const live=[...t.querySelectorAll('.twinkle')];live.forEach(e=>e.remove());render(vb,t.innerHTML).then(p=>{svgEl('image',{href:p.url,x:p.x,y:p.y,width:p.w,height:p.h},g);live.forEach(e=>g.appendChild(e))}).catch(()=>{});return g};
 // strings across the top of the page stay shallow, and the plane flies under them
 function strip(d){d.style.width='100%';const v=d.firstChild;v.setAttribute('preserveAspectRatio','none');v.style.height=(small?22:36)+'px';document.documentElement.classList.add('strung')}
 // one string of bulbs along the Strip and another along the foot of the page, by the snow
 function bulbs(g,colors,y0,sag,r,step,width){let d='M0 '+y0;for(let x=0;x<width;x+=step)d+='Q'+(x+step/2)+' '+(y0+sag)+' '+(x+step)+' '+y0;
  svgEl('path',{d,fill:'none',stroke:'#2a6a40','stroke-width':3},g);
  for(let x=15,i=0;x<width;x+=30,i++){const k=(x%step)/step,y=y0+2*sag*k*(1-k),c=colors[i%colors.length];
   svgEl('rect',{x:x-4,y:y-1,width:8,height:7,fill:'#2a4a36'},g);
   const b=svgEl('path',{d:'M'+x+' '+(y+4)+'c'+(r*1.3)+' '+(r*.3)+' '+r+' '+(r*1.7)+' 0 '+(r*2.4)+'c'+(-r)+' '+(-r*.7)+' '+(-r*1.3)+' '+(-r*2.1)+' 0 '+(-r*2.4)+'Z',fill:c,class:'twinkle'},g);
   b.style.animationDelay=-(i%5)*.25+'s';b.style.filter='drop-shadow(0 0 5px '+c+')'}}
 function stringLights(colors){
  // with the stage, they hang in their own band between the skyline and the map; elsewhere they are strung along the Strip
  if(document.body.dataset.layout==='stage'){const top=document.createElement('div');top.id='garland';back.appendChild(top);document.documentElement.classList.add('garland');
   const hang=()=>{const w=innerWidth;top.style.top=sky.getBoundingClientRect().bottom+scrollY+'px';top.textContent='';bulbs(svgEl('svg',{viewBox:'0 0 '+w+' 36',width:w,height:36,overflow:'visible'},top),colors,3,14,6,120,w)};
   hang();addEventListener('resize',hang);return}
  bulbs(skyG(),colors,118,34,7,small?150:120,1780);
  const foot=document.createElement('div');foot.id='footlights';back.appendChild(foot);
  const draw=()=>{foot.textContent='';const w=innerWidth,s=svgEl('svg',{viewBox:'0 0 '+w+' 44',width:w,height:44,overflow:'visible'},foot);
   bulbs(s,colors,4,16,w<=600?6:8,w<=600?90:120,w)};
  draw();addEventListener('resize',draw)}
 // large emblems standing along the Strip
 function emblems(icons){[150,430,640,1010,1300,1480,1690].forEach((x,i)=>{skyProp('0 0 100 100',Icons.icon(icons[i%icons.length].replace('\uFE0F','')),x-37,164,.76)})}
 function bunting(colors){let h='';const n=28;for(let i=0;i<n;i++){const x=i*1000/n,y=4+Math.abs(Math.sin(i*Math.PI/7))*14;h+=P('M'+x+' '+y+'h30l-15 30Z',colors[i%colors.length])}strip(put(back,'0 0 1000 60',h,innerWidth/(small?.55:1),'left:0;top:0',''))}
 const hangingRow=(art,vb,w,xs,drop)=>xs.forEach((x,i)=>put(back,vb,art,w,'left:'+x+'%;top:'+(drop||0)+'px','swing').style.animationDelay=-i*.7+'s');

 const SCENE={
  christmas(){stringLights(['#ff3b4f','#34e07a','#ffd54a','#6ff']);
   for(const x of[90,520,960,1420,1690])skyProp('0 -10 100 154',tree(),x,138,.72);
   for(const x of[330,1180])skyProp('0 -10 100 150',snowman,x-34,144,.68);
   put(ground,'0 -10 100 154',tree(),130,'left:1%;bottom:30px');put(ground,'0 -10 100 154',tree(),96,'right:2%;bottom:40px');put(ground,'0 -10 100 154',tree(),70,'left:12%;bottom:26px');
   put(ground,'0 -10 100 150',snowman,92,'right:9%;bottom:24px');
   scatter([['0 0 60 62',gift('#d81e3a','#ffd54a'),44,9,0],['0 0 60 62',gift('#1f4fa8','#fff'),34,6,-4],['0 0 60 62',gift('#1a8a4a','#ff4fa0'),40,88,0]],28)},
  newyear(){const g=skyG();const ball=svgEl('g',{},g);svgEl('circle',{cx:1712,cy:22,r:11,fill:'#fff',stroke:'#ffd54a','stroke-width':2,class:'twinkle'},ball);
   for(const a of[0,45,90,135])svgEl('path',{d:'M1701 22h22',stroke:'#6ff','stroke-width':1,transform:'rotate('+a+' 1712 22)'},ball);
   let demo=0;const hit=svgEl('circle',{cx:1712,cy:22,r:18,fill:'transparent',class:'hit'},sky);svgEl('title',{},hit).textContent='Drop the ball';
   hit.addEventListener('click',()=>demo=performance.now());
   // the ball comes down over the last minute of the year, or on a click
   setInterval(()=>{const n=HOL.nevada();const real=n.month===12&&n.day===31&&n.hour===23&&n.minute===59?n.second/60:n.month===1&&n.day===1?1:0;
    const t=demo?(performance.now()-demo)/6000:0;if(t>1.4){demo=0}ball.setAttribute('transform','translate(0 '+(Math.max(real,Math.min(1,t))*74).toFixed(1)+')')},100);
   bunting(['#ffd54a','#fff','#6ff','#ff4fa0'])},
  lunar(){hangingRow(lantern(),'0 0 60 92',52,[3,13,82,92]);
   for(let x=130;x<1780;x+=190)skyProp('0 0 60 92',lantern(),x,130,1.1);
   const cracker=d=>{const[x,y]=centre(d);for(let i=0;i<9;i++)setTimeout(()=>{FX.firework(x+rnd(-20,20),y-40+i*9)},i*130)};
   let s=L('M30 0V140','#8a5a2a',2);for(let i=0;i<8;i++)s+=P('M'+(i%2?31:11)+' '+(14+i*15)+'h18v11H'+(i%2?31:11)+'Z','#d81e3a','stroke="#ffd54a"');
   for(const x of[8,90])put(ground,'0 0 60 140',s,46,'left:'+x+'%;bottom:60px','','Light the firecrackers',cracker)},
  mardigras(){stringLights(['#8a2be2','#1aa35a','#ffc400']);bunting(['#8a2be2','#1aa35a','#ffc400']);
   const f=P('M10 60h200l-14 34H24Z','#8a2be2','stroke="#ffc400" stroke-width="3"')+P('M40 60q10-50 60-50t60 50Z','#1aa35a')+P('M76 34q24-16 48 0q-6 22-18 12q-6-8-12 0q-12 10-18-12Z','#ffc400')+C(88,36,4,'#111')+C(112,36,4,'#111')+[40,72,104,136,168].map(x=>C(x,98,9,'#111','stroke="#ffc400" stroke-width="3"')).join('');
   put(ground,'0 0 220 110',f,170,'left:0;bottom:24px','float-by')},
  valentine(){put(ground,'0 -10 120 142',chapel(),140,'left:2%;bottom:30px','','Say “I do”',d=>{say('♥ I DO ♥');const[x,y]=centre(d);for(let i=0;i<5;i++)setTimeout(()=>FX.firework(x+rnd(-60,60),y-rnd(40,120)),i*200)});
   hangingRow(P('M30 56C-10 30 6 0 30 18C54 0 70 30 30 56Z','#ff2e83','stroke="#fff" stroke-width="2"')+L('M30 -40V14','#ff9fc4',1.5),'0 -40 60 100',34,[5,16,80,91],0)},
  stpatrick(){const rb=['#ff3b4f','#ff8a1f','#ffd54a','#34e07a','#4a8fff','#8a2be2'].map((c,i)=>L('M'+(20+i*14)+' 260A'+(230-i*14)+' '+(230-i*14)+' 0 0 1 '+(480-i*14)+' 260',c,14)).join('');
   put(back,'0 0 500 270',rb,Math.min(innerWidth,900)/(small?.55:1),'left:50%;top:14vh;translate:-50% 0;opacity:.55','bare');
   put(ground,'0 0 100 90',P('M14 34Q6 84 50 84T86 34Z','#22222c','stroke="#777" stroke-width="3"')+P('M8 26h84v12H8Z','#33333f')+[24,40,56,72,32,50,66].map((x,i)=>C(x,i<4?24:17,9,'#ffd54a','stroke="#a8740a" stroke-width="2"')).join(''),110,'right:3%;bottom:30px','','Look in the pot',()=>say('THE POT IS FULL OF NOTHING'));
   for(const x of[4,11,18,82,93])put(ground,'-14 -22 28 36',clover(0,0,1),30,'left:'+x+'%;bottom:'+rnd(16,60)+'px')},
  easter(){const cols=[['#ff9fc4','#fff'],['#9fe8ff','#8a2be2'],['#fff2a8','#ff4fa0'],['#b3f0c9','#1f4fa8']];
   for(const[x,i]of[[3,0],[9,1],[16,2],[82,3],[90,0],[96,1]])put(ground,'0 0 40 60',flower(cols[i][0]),34,'left:'+x+'%;bottom:'+rnd(20,50)+'px');
   const spots=[[7,30],[24,14],[35,40],[63,16],[76,44],[94,12],[14,70],[86,80]];let found=0;
   spots.forEach(([x,b],i)=>put(ground,'0 0 40 52',egg(...cols[i%4]),26,'left:'+x+'%;bottom:'+b+'px','egg','Hidden egg',d=>{if(d.classList.contains('got'))return;d.classList.add('got');found++;FX.firework(...centre(d));say(found===spots.length?'ALL '+found+' EGGS! YOU WIN NOTHING':'EGGS: '+found+' OF '+spots.length)}))},
  aprilfools(){},
  cinco(){const colors=['#ff2e83','#1aa35a','#ffd54a','#4a8fff','#ff8a1f','#8a2be2'];let h=L('M0 2Q250 30 500 10T1000 4','#fff8',2);
   for(let i=0;i<20;i++){const x=i*50+4,y=8+Math.sin(i/19*Math.PI*2)*6;h+=P('M'+x+' '+y+'h40v34l-7-6-6 6-7-6-7 6-6-6-7 6Z',colors[i%6])+C(x+20,y+15,6,'#0004')}
   strip(put(back,'0 0 1000 60',h,innerWidth/(small?.55:1),'left:0;top:0'));
   let s=L('M60 0V30','#fff',2);const cone=(a)=>'<g transform="rotate('+a+' 60 66)">'+P('M50 46L60 14L70 46Z','#ffd54a','stroke="#ff2e83" stroke-width="3"')+'</g>';
   s+=[0,72,144,216,288].map(cone).join('')+C(60,66,24,'#ff2e83')+L('M40 58h40M37 70h46','#4a8fff',6)+L('M46 84h28','#1aa35a',6);
   let hits=0;put(ground,'0 0 120 116',s,100,'right:6%;bottom:120px','swing','Hit the piñata',d=>{hits++;d.animate([{rotate:'0deg'},{rotate:'22deg'},{rotate:'-16deg'},{rotate:'0deg'}],500);const[x,y]=centre(d);
    if(hits%3===0){FX.chips();say('THE PIÑATA WAS FULL OF NOTHING')}else FX.firework(x,y)})},
  memorial(){flags(true)},
  veterans(){flags(false)},
  flamingoday(){/* the ornaments come with the flock */},
  july4(){bunting(['#ff3b4f','#fff','#2a5bd7']);corners('0 0 96 124',flag(false),90)},
  laborday(){put(ground,'0 0 240 70','<ellipse cx="120" cy="36" rx="116" ry="30" fill="#1fc8d8" stroke="#fff" stroke-width="7"/>'+L('M50 30q14-8 28 0t28 0M130 46q14-8 28 0t28 0','#fff8',3),240,'left:3%;bottom:20px');
   put(ground,'0 0 100 126',umbrella('#ff4fa0'),120,'left:1%;bottom:50px');put(ground,'0 0 100 126',umbrella('#ffd54a'),100,'right:3%;bottom:36px');
   const shimmer=document.createElement('div');shimmer.className='shimmer';back.appendChild(shimmer)},
  halloween(){put(back,'0 0 100 100',C(50,50,46,'#fff3c4')+C(34,36,8,'#e6d69a')+C(64,62,11,'#e6d69a')+C(62,28,5,'#e6d69a'),110,'right:14%;top:3vh','moon');
   // cobwebs in the top corners, one with a spider on a thread
   const web=[0,22,45,68,90].map(a=>L('M0 0L'+(150*Math.cos(a*Math.PI/180)).toFixed(0)+' '+(150*Math.sin(a*Math.PI/180)).toFixed(0),'#fff9',1)).join('')+[40,75,110,142].map(r=>L([0,22,45,68,90].map((a,i)=>(i?'Q'+(r*.82*Math.cos((a-11)*Math.PI/180)).toFixed(0)+' '+(r*.82*Math.sin((a-11)*Math.PI/180)).toFixed(0)+' ':'M')+(r*Math.cos(a*Math.PI/180)).toFixed(0)+' '+(r*Math.sin(a*Math.PI/180)).toFixed(0)).join(''),'#fff7',1)).join('');
   put(back,'0 0 150 150',web,170,'left:0;top:0');put(back,'0 0 150 150',web,170,'right:0;top:0').firstChild.style.transform='scaleX(-1)';
   put(back,'0 0 40 130',L('M20 0V98','#fff8',1)+L('M12 104l-10-8M12 110L0 110M13 116L3 126M28 104l10-8M28 110h12M27 116l10 10','#111',3)+'<ellipse cx="20" cy="110" rx="11" ry="13" fill="#111" stroke="#c9a0ff" stroke-width="1.5"/>'+C(16,116,2.5,'#ff2a2a')+C(24,116,2.5,'#ff2a2a'),40,'left:7%;top:0','swing');
   // ghosts drifting at the sides; poke one and it vanishes for a while
   const ghost=P('M6 70V30Q6 2 30 2T54 30V70L46 62L38 72L30 62L22 72L14 62Z','#f4f2ff')+'<ellipse cx="21" cy="28" rx="5" ry="8" fill="#15081c"/><ellipse cx="39" cy="28" rx="5" ry="8" fill="#15081c"/><ellipse cx="30" cy="46" rx="6" ry="8" fill="#15081c"/>';
   [[7,36],[86,30],[17,52],[78,54]].forEach(([x,y],i)=>put(back,'0 0 60 74',ghost,i<2?66:46,'left:'+x+'%;top:'+y+'%','haunt','Boo',d=>{say('BOO!');Sound.squawk();d.classList.add('gone');setTimeout(()=>d.classList.remove('gone'),5000)}).style.animationDelay=-i*1.7+'s');
   const stone=(t)=>P('M8 90V30Q8 4 38 4T68 30V90Z','#6a6478','stroke="#2a2436" stroke-width="4"')+'<text x="38" y="38" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="17" fill="#1d1728">R.I.P.</text><text x="38" y="58" text-anchor="middle" font-family="Montserrat" font-weight="700" font-size="10" fill="#1d1728">'+t+'</text>';
   put(ground,'0 0 76 92',stone('NOTHING'),70,'left:15%;bottom:30px');put(ground,'0 0 76 92',stone('THE DICE'),58,'right:16%;bottom:44px');
   const cat=L('M62 66q26-2 16-34','#0b0710',7)+'<ellipse cx="44" cy="56" rx="22" ry="20" fill="#0b0710" stroke="#c9a0ff" stroke-width="1.5"/>'+C(30,28,17,'#0b0710','stroke="#c9a0ff" stroke-width="1.5"')+P('M15 20L14 0L28 12ZM34 12L48 0L45 22Z','#0b0710')+'<g class="twinkle"><ellipse cx="23" cy="27" rx="4" ry="5" fill="#d8ff3a"/><ellipse cx="38" cy="27" rx="4" ry="5" fill="#d8ff3a"/></g>';
   put(ground,'0 0 86 78',cat,76,'left:24%;bottom:22px','','Black cat',()=>{say('MEOW. NOTHING.');Sound.squawk()});
   // jack-o'-lanterns: a patch on each side, and a few along the skyline
   for(const[side,x,w,b]of[['left',1,96,26],['left',7,62,14],['left',10,44,48],['right',2,88,24],['right',9,58,16],['right',6,44,70]])put(ground,'0 0 70 66',pumpkin(true),w,side+':'+x+'%;bottom:'+b+'px','glowy');
   for(const x of[130,420,700,900,1090,1330,1520,1700])skyProp('0 0 70 66',pumpkin(true),x,182,.9);
   for(const c of['fog','fog two']){const f=document.createElement('div');f.className=c;ground.appendChild(f)}},
  thanksgiving(){for(const[x,w,b]of[[2,76,26],[8,48,16],[90,66,30]])put(ground,'0 0 70 66',pumpkin(false),w,'left:'+x+'%;bottom:'+b+'px');
   const feast=P('M10 50h180v14H10Z','#8a5a2a')+L('M26 64v34M174 64v34','#5a3418',9)+P('M18 44h164l8 10H10Z','#fff6e3')+'<ellipse cx="100" cy="36" rx="30" ry="18" fill="#b86a2a"/>'+L('M76 36l-14-12M124 36l14-12','#b86a2a',9)+C(61,22,5,'#fff')+C(139,22,5,'#fff')+P('M36 44q0-18 18-18t18 18Z','#d8701f')+P('M142 44v-16h20v16Z','#d81e3a');
   put(ground,'0 0 200 100',feast,190,'right:2%;bottom:70px')},
  hanukkah(){ // one more candle each night; a new night starts in the evening
   const n=HOL.nevada(),forced=new URLSearchParams(location.search);
   let night=Math.floor((HOL.today-M.date)/864e5)+(n.hour>=17?1:0);
   if(forced.get('night'))night=+forced.get('night');else if(HOL.forced)night=night<1?8:night;
   night=clamp(night,0,8);
   const xs=[174,156,138,120,80,62,44,26];
   let s=L('M26 66Q26 98 100 100Q174 98 174 66M44 66Q46 88 100 90Q154 88 156 66M62 66Q66 78 100 78Q134 78 138 66M80 66q0 4 20 4t20-4M100 52V122M68 124h64','#ffd54a',6);
   const candle=(x,y,lit,i)=>P('M'+(x-4)+' '+(y-28)+'h8v28h-8Z',i%2?'#4a8fff':'#fff')+(lit?'<g class="flame" style="animation-delay:-'+i*.13+'s">'+P('M'+x+' '+(y-48)+'q9 12 0 18q-9-6 0-18Z','#ffb020')+C(x,y-34,3,'#fff')+'</g>':'');
   xs.forEach((x,i)=>s+=candle(x,66,i<night,i));s+=candle(100,52,night>0,9);
   put(ground,'0 0 200 130',s,small?190:180,'left:2%;bottom:34px','glowy').dataset.night=night;
   put(ground,'0 0 60 80',L('M30 2v14','#8a5a2a',7)+P('M10 16h40v30L30 76L10 46Z','#4a8fff','stroke="#fff" stroke-width="3"')+'<text x="30" y="42" text-anchor="middle" font-size="24" fill="#fff" font-family="serif">נ</text>',46,'right:7%;bottom:34px','spin')}
 };
 function flags(solemn){corners('0 0 96 124',flag(solemn),88);for(const x of[12,84])put(ground,'0 0 96 124',flag(solemn),52,'left:'+x+'%;bottom:40px')}
 if(SCENE[M.key])SCENE[M.key]();
 // beside the map there is only the column under the sign, so the big movie sets shrink to fit it
 const fitPut=(par,vb,art,w,...r)=>put(par,vb,art,par===back&&innerWidth>=900?Math.min(w,250):w,...r);
 if(MOVIES.scene[M.key])MOVIES.scene[M.key]({put:fitPut,back,ground,skyArt});
 // with the stage, what stands on the ground keeps to the two sides of it, clear of the flamingos
 if(document.body.dataset.layout==='stage')for(const d of[...ground.children,...back.children]){
  if(!d.matches('.prop:not(.float-by)')||!d.style.bottom||d.offsetWidth>innerWidth*.6)continue;
  const half=d.offsetWidth/2,at=(d.offsetLeft+half)/innerWidth,to=at<.5?at*.3:1-(1-at)*.3;
  d.style.right='auto';d.style.translate='none';d.style.left='clamp(4px,calc('+(to*100).toFixed(1)+'% - '+half+'px),calc(100% - '+(half*2+4)+'px))'}
 // every holiday dresses the Strip: big lights where it is festive, big emblems too
 const EMBLEMS={newyear:['🌟','🍾','🎉'],mardigras:['🎭','⚜️','👑'],valentine:['💗','💘','🌹'],stpatrick:['🍀','🌈','🍀'],easter:['🥚','🐰','🌷','🐣'],aprilfools:['🤡','🙃','❓'],cinco:['🌵','🪅','🌮'],memorial:['🇺🇸'],veterans:['🇺🇸','🎖️'],flamingoday:['🦩','🌴'],july4:['🗽','🌟','🇺🇸'],laborday:['🌴','⛱️','🏄'],thanksgiving:['🦃','🌽','🍁'],hanukkah:['🕎','✡️','🔯']};
 if(!M.quiet&&!['christmas','lunar','mardigras','aprilfools','halloween'].includes(M.key)&&M.bulbs&&M.strings!==false)stringLights(M.bulbs);
 if(EMBLEMS[M.key])emblems(EMBLEMS[M.key]);

 // ---- weather ------------------------------------------------------------------
 if(M.weather==='snow')document.documentElement.classList.add('snowy');   // the ground turns white, motion or not
 const kind=M.weather;if(!kind||calm)return;
 if(kind==='snow'&&small){const e=document.createElement('div');e.id='weather';e.setAttribute('aria-hidden','true');document.body.appendChild(e);return Snowfall(e)}
 const c=document.createElement('canvas');c.id='weather';c.setAttribute('aria-hidden','true');document.body.appendChild(c);const g=c.getContext('2d');
 let W,Hh;const sharp=()=>Math.min(devicePixelRatio||1,small?1.5:2),size=()=>{const r=sharp();W=innerWidth;Hh=innerHeight;c.width=W*r;c.height=Hh*r;g.setTransform(r,0,0,r,0,0)};size();addEventListener('resize',size);
 const colors={confetti:M.colors||['#ffd54a','#ff4fa0','#6ff','#7dffc4'],hearts:['#ff2e83','#ff9fc4','#d81e3a'],beads:['#8a2be2','#1aa35a','#ffc400'],petals:M.key==='lunar'?['#ffb3c8','#ff5f8a']:['#ffc0d4','#ff7aa2','#fff'],leaves:['#d8701f','#b83a1f','#e8b02a'],clovers:['#2fd06a','#1a8a4a'],snow:['#fff'],sparkle:['#fff','#9fd4ff','#ffe9a8'],bats:['#0b0410'],bubbles:['#fff1d6','#ffffff','#bff3e6']}[kind];
 const count=Math.round({snow:190,confetti:90,hearts:28,beads:46,petals:50,leaves:34,clovers:28,sparkle:56,bats:10,bubbles:46}[kind]*(small?.5:1));
 const up=kind==='hearts'||kind==='bubbles';
 // z is how near it is: near things are bigger, faster and, for snow, out of focus
 const make=anywhere=>{const z=Math.pow(Math.random(),kind==='snow'?2.2:1.3),color=pickOne(colors),big=kind==='snow'&&z>.2&&z<.8&&Math.random()<.3;
  return{z,x:rnd(0,W),y:kind==='bats'?rnd(30,Hh*.45):anywhere?rnd(0,Hh):up?Hh+20:-20,v:(kind==='bats'?rnd(60,130)*(Math.random()<.5?-1:1):kind==='sparkle'?rnd(6,16):rnd(28,48))*(.6+z*1.1),p:rnd(0,6.3),q:rnd(.6,1.5),
   r:{snow:big?5+z*5:1.6+z*7,confetti:5+z*5,hearts:7+z*9,beads:4+z*5,petals:6+z*7,leaves:8+z*9,clovers:7+z*8,sparkle:5+z*9,bats:14+z*14,bubbles:5+z*14}[kind],
   a:kind==='snow'&&!big?z>.8?.5:.92:1,s:Art.sprite(big?'flake':kind,color)}};
 const parts=Array.from({length:count},()=>make(true)).sort((a,b)=>a.z-b.z),D=sharp;
 let t0=performance.now();
 // turn it by a around the view axis and tip it over by k (1 flat on, 0 edge on)
 function draw(p,t){let a=0,kx=1,ky=1,alpha=p.a;const w=t*p.q+p.p;
  if(kind==='confetti'){a=p.p+t*1.2;ky=Math.cos(w*3.4)}
  else if(kind==='petals'||kind==='leaves'){a=p.p+Math.sin(w*1.3)*1.1;ky=.3+.7*Math.abs(Math.cos(w*1.1));kx=.75+.25*Math.cos(w*.8)}
  else if(kind==='clovers'){a=w*.7;ky=.45+.55*Math.abs(Math.cos(w*1.2))}
  else if(kind==='hearts'){a=Math.sin(w*1.4)*.25;kx=.55+.45*Math.abs(Math.cos(w*.9))}
  else if(kind==='sparkle'){alpha=.15+.85*Math.pow(Math.abs(Math.sin(w*1.4)),2);kx=ky=.6+alpha*.5}
  else if(kind==='bats'){const f=Math.sin(t*(13-p.z*4)+p.p);a=(p.v>0?1:-1)*.12;kx=.72+.28*f;ky=1+.25*f}
  else if(kind==='bubbles'){kx=1+Math.sin(w*3)*.05;ky=2-kx;alpha=.9}
  else if(kind==='snow')a=w*.5;
  const c=Math.cos(a),s=Math.sin(a),d=D();g.setTransform(c*kx*d,s*kx*d,-s*ky*d,c*ky*d,p.x*d,p.y*d);g.globalAlpha=alpha;g.drawImage(p.s,-p.r,-p.r,p.r*2,p.r*2)}
 Frame(function frame(now){const dt=Math.min(.05,(now-t0)/1000);t0=now;const t=now/1000,wind=Math.sin(t*.23)*14+Math.sin(t*.61)*6;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);
  for(let i=0;i<parts.length;i++){let p=parts[i];
   if(kind==='bats'){p.x+=p.v*dt;p.y+=Math.sin(t*2+p.p)*30*dt;if(p.x<-30)p.x=W+30;if(p.x>W+30)p.x=-30}
   else{p.y+=(up?-p.v:p.v)*dt;p.x+=(Math.sin(t*1.2*p.q+p.p)*20+wind)*(.4+p.z)*dt;if(p.x<-20)p.x=W+20;if(p.x>W+20)p.x=-20;if(p.y>Hh+20||p.y<-25){const z=p.z;p=make(false);while(Math.abs(p.z-z)>.25)p=make(false);parts[i]=p}}
   draw(p,t)}
  });
})();
