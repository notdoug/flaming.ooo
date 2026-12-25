// Per holiday: what flies the banner (instead of the plane), what drives the street, and the one flamingo dressed head to toe.
'use strict';
const RIDES=(()=>{
 const P=(d,f,x)=>'<path d="'+d+'" fill="'+f+'" '+(x||'')+'/>', C=(x,y,r,f,e)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" '+(e||'')+'/>';
 const E=(x,y,rx,ry,f,e)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" '+(e||'')+'/>';
 const L=(d,s,w,x)=>'<path d="'+d+'" fill="none" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+(x||'')+'/>';
 const T=(x,y,s,t,f,x2)=>'<text x="'+x+'" y="'+y+'" font-size="'+s+'" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" fill="'+(f||'#fff')+'" '+(x2||'')+'>'+t+'</text>';

 // ---- street: viewBox is w x 60, road at y=56 --------------------------------
 const wheel=(x,r)=>C(x,56-(r||8),r||8,'#0b0420','stroke="#6ff" stroke-width="2"')+C(x,56-(r||8),2.5,'#fff');
 const rider=(x,y,hat)=>L('M'+x+' '+y+'C'+(x-9)+' '+(y-6)+' '+(x-4)+' '+(y-20)+' '+(x+5)+' '+(y-18),'#ff7aa2',5)+C(x+6,y-17,4,'#ff7aa2')+P('M'+(x+8)+' '+(y-19)+'l8 5-8 1Z','#222')+E(x-3,y+3,12,8,'#ff7aa2')+(hat?T(x+4,y-19,14,hat):'');
 const conv=(color,hat,extra)=>[120,rider(50,32,hat)+P('M4 36L14 32H42L44 36H66L76 23L80 24L73 36L114 39L118 48H4Z',color,'stroke="#fff" stroke-width="1.5"')+(extra||'')+wheel(28)+wheel(96)];
 const truck=(color,cargo,hat)=>[130,T(36,30,28,cargo)+P('M4 30H74V48H4Z',color,'stroke="#fff" stroke-width="1.5"')+P('M76 48V14H104L120 30L126 34V48Z',color,'stroke="#fff" stroke-width="1.5"')+P('M82 19H101L113 31H82Z','#2a1b55')+rider(90,30,hat)+wheel(24)+wheel(56)+wheel(106)];
 const floater=(color,trim,top,words)=>[150,T(40,32,28,top)+T(112,32,28,top)+rider(76,26)+P('M6 30H144L134 50H16Z',color,'stroke="'+trim+'" stroke-width="2.5"')+T(75,45,11,words,'#fff')+[26,50,100,124].map(x=>C(x,51,5,'#0b0420','stroke="'+trim+'" stroke-width="2"')).join('')];
 const limo=(color,top,words)=>[190,[26,62,128,164].map(x=>T(x,18,17,top)).join('')+P('M2 50V34L16 22H156L172 34L188 38V50Z',color,'stroke="#fff" stroke-width="1.5"')+[22,50,78,106,134].map(x=>'<rect x="'+x+'" y="27" width="22" height="9" rx="2" fill="#2a1b55"/>').join('')+T(92,47,10,words,'#fff','stroke="#0008" stroke-width="2" paint-order="stroke"')+wheel(34)+wheel(156)];
 const track=(x,w)=>'<rect x="'+x+'" y="42" width="'+w+'" height="14" rx="7" fill="#0b0420" stroke="#9ff" stroke-width="2"/>'+Array.from({length:Math.floor(w/14)},(_,i)=>C(x+9+i*14,49,3,'#9ff')).join('');
 const snowmobile=[120,rider(52,24,'🎅')+P('M24 44Q30 28 52 30L70 24Q92 26 106 44Z','#d81e3a','stroke="#fff" stroke-width="2"')+L('M74 25L82 12H90','#ccc',3)+P('M80 24L94 16L98 30Z','#9fe8ff','opacity=".8"')+track(16,52)+L('M80 46L90 52M74 55H110Q120 55 118 46','#ffd54a',4)+[0,1,2,3].map(i=>C(12-i*6,50-i*5,4-i*.6,'#fff')).join('')];
 const plow=[140,P('M4 16H62V44H4Z','#1a8a4a','stroke="#fff" stroke-width="1.5"')+T(33,36,20,'🎁🎄')+P('M64 46V12H92L104 26V46Z','#ff8a1f','stroke="#fff" stroke-width="1.5"')+P('M70 17H89L99 28H70Z','#2a1b55')+rider(78,27,'🎅')+E(78,9,5,4,'#ffd54a','class="twinkle"')+L('M104 40H116','#ccc',5)+P('M116 20Q134 34 122 56L114 52Q122 36 110 26Z','#ffd54a','stroke="#b85400" stroke-width="2"')+C(130,52,8,'#fff')+C(137,54,5,'#fff')+wheel(24,9)+wheel(52,9)+wheel(90,9)];
 const snowcat=[130,P('M18 42V14Q20 6 30 6H86Q96 8 100 16L108 30L120 32V42Z','#1f4fa8','stroke="#fff" stroke-width="1.5"')+P('M30 12H54V28H30ZM60 12H86L96 28H60Z','#cfe9ff')+rider(70,28,'🧣')+L('M28 6Q58-4 88 6','#fff',6)+track(10,116)];

 const STREET={
  christmas:[snowmobile,plow,snowcat],
  newyear:[limo('#14102a','🎉','HAPPY NEW YEAR'),conv('#ffd54a','🥳'),truck('#8a2be2','🍾🥂','🥳')],
  lunar:[floater('#d81e3a','#ffd54a','🏮','FORTUNE'),truck('#d81e3a','🧧🍊','🧧'),conv('#ffc400','🏮')],
  mardigras:[floater('#8a2be2','#ffc400','🎭','BONS TEMPS'),floater('#1aa35a','#ffc400','👑','THROW BEADS'),conv('#ffc400','🎭')],
  valentine:[limo('#ff2e83','💗','JUST MARRIED'),conv('#d81e3a','🌹'),truck('#ff7aa2','💝💐','💘')],
  stpatrick:[floater('#128a3f','#ffd54a','🍀','LUCKY'),truck('#128a3f','🪙🍯','🎩'),conv('#2fd06a','🍀')],
  easter:[truck('#b794ff','🥚🐣','🐰'),floater('#ff9fc4','#fff','🐰','HOP ALONG'),conv('#9fe8ff','🐣')],
  aprilfools:[[120,'<g transform="translate(0 56) scale(1 -1)">'+conv('#7dff4a','🙃')[1]+'</g>'],[120,'<g transform="translate(120 0) scale(-1 1)">'+conv('#ff8a1f','🥸')[1]+'</g>'],truck('#c9a0ff','🛁','🤡')],
  cinco:[floater('#1aa35a','#d81e3a','🌵','FIESTA'),truck('#d81e3a','🌮🌶️','🎺'),conv('#ff8a1f','🪇')],
  memorial:[conv('#1f3a8a','',T(58,46,14,'🇺🇸')),[110,P('M8 46V30H40L48 16H74V30H100L104 46Z','#56683a','stroke="#fff" stroke-width="1.5"')+T(24,28,18,'🇺🇸')+wheel(28,10)+wheel(84,10)]],
  flamingoday:[limo('#ff4f9a','🦩','FLAMINGO'),conv('#ff2e83','👑'),floater('#ff7aa2','#fff','🌴','PINK PRIDE')],
  july4:[floater('#1f3a8a','#fff','🌟','LIBERTY'),truck('#d81e3a','🌭🌟','🇺🇸'),conv('#2a5bd7','🎩')],
  laborday:[truck('#1fc8d8','🏄⛱️','🕶️'),conv('#ffd54a','👒'),[160,P('M30 30H140L156 34L140 48H44Z','#f4f0ff','stroke="#1fc8d8" stroke-width="3"')+P('M60 30V14H112L122 30Z','#9fe8ff')+rider(90,28,'🕶️')+T(92,45,11,'DAY OFF','#1f4fa8')+L('M14 50H146','#888',4)+wheel(60,7)+wheel(116,7)]],
  halloween:[[150,P('M6 46V20Q10 8 30 10H100L118 26L140 30V46Z','#141018','stroke="#c9a0ff" stroke-width="2"')+P('M18 18H44V30H18ZM50 18H76V30H50ZM82 18H98L110 30H82Z','#4a1a6a')+T(46,44,14,'⚰️')+rider(90,29,'👻')+wheel(30)+wheel(118)],truck('#ff8a1f','🎃🎃','🧙'),conv('#8a2be2','🧛')],
  veterans:[conv('#1f3a8a','',T(58,46,14,'🇺🇸')),[110,P('M8 46V30H40L48 16H74V30H100L104 46Z','#56683a','stroke="#fff" stroke-width="1.5"')+T(24,28,18,'🇺🇸')+wheel(28,10)+wheel(84,10)]],
  thanksgiving:[truck('#8a5a2a','🌽🎃','🦃'),floater('#b85a1f','#ffd54a','🦃','GOBBLE'),conv('#d8701f','🥧')],
  hanukkah:[truck('#1f4fa8','🕎🍩','🧣'),conv('#4a8fff','🔯'),floater('#1f4fa8','#fff','🕎','EIGHT NIGHTS')]
 };
 // ---- sky: what tows the banner, nose to the right: [width in px, viewBox, art] --
 const deer=(x,nose)=>'<g transform="translate('+x+' 0)">'+E(22,44,19,11,'#a8682a')+L('M38 40L50 24','#a8682a',10)+C(52,22,8,'#a8682a')+L('M50 15l-6-13M47 9l-9-2M55 15l6-13M58 9l9-2','#f0d0a0',3)+L('M8 51l-9 14M17 54l-3 14M30 54l9 13M37 49l15 9','#a8682a',4.5)+C(60,23,nose?5:2.5,nose?'#ff2a2a':'#222',nose?'class="twinkle"':'')+L('M26 36l14 10','#d81e3a',3)+C(33,42,3,'#ffd54a')+'</g>';
 const sleigh=[330,'0 0 380 80',P('M10 26Q4 62 36 62H80Q108 62 108 40L98 40Q92 56 70 50V30Q56 22 40 30V44Q22 44 24 26Z','#d81e3a','stroke="#ffd54a" stroke-width="3"')+L('M8 72H96Q114 72 114 56M30 62V72M76 62V72','#ffd54a',4)+C(30,22,15,'#8a5a2a')+T(30,28,14,'🎁')+E(58,36,13,15,'#d81e3a')+C(60,17,9,'#ffd2c4')+P('M50 14Q58-4 74 8L66 14Z','#d81e3a')+C(75,9,4,'#fff')+L('M50 13H69','#fff',4)+P('M52 20Q60 38 70 20Q62 26 52 20Z','#fff')+L('M68 34L120 42Q200 26 300 40','#ffd54a',2)+deer(108)+deer(176)+deer(244)+deer(312,true)+[0,1,2,3,4].map(i=>T(2+i*3,30+i*11,11,'✨')).join('')];
 const balloon=(a,b,icon)=>[110,'0 0 90 110',E(45,42,36,40,a,'stroke="#fff" stroke-width="2"')+E(45,42,16,40,b)+L('M22 72L36 92M68 72L54 92','#fff',1.5)+'<rect x="34" y="90" width="22" height="16" rx="3" fill="#8a5a2a"/>'+T(45,52,26,icon)];
 const dragonFly=[260,'0 0 260 70',L('M6 46Q34 6 66 40T128 40T196 36','#d81e3a',20)+L('M6 46Q34 6 66 40T128 40T196 36','#ffd54a',8,'stroke-dasharray="3 10"')+P('M188 14Q228 6 250 32L236 38L252 46Q228 66 190 56Z','#d81e3a','stroke="#ffd54a" stroke-width="3"')+P('M200 14L196-2L214 10L220-4L228 14Z','#ffd54a')+C(222,28,6,'#fff')+C(224,28,3,'#111')+L('M214 48L244 46','#fff',3)];
 const jets=[190,'0 0 190 70',[[120,26],[70,6],[70,46]].map(([x,y])=>L('M'+(x-66)+' '+(y+9)+'H'+x,'#fff6',4)+P('M'+x+' '+y+'L'+(x+56)+' '+(y+9)+'L'+x+' '+(y+18)+'L'+(x+10)+' '+(y+9)+'Z','#cfd6e6','stroke="#fff"')).join('')];
 const big=(icon,w)=>[w||90,'0 0 80 70',T(40,56,58,icon)];
 const SKY={
  christmas:sleigh,
  newyear:[150,'0 0 150 50',L('M4 25H50','#ffd54a',8,'class="twinkle"')+L('M16 14H46M16 36H46','#ff4fa0',3)+P('M50 12H112Q142 25 112 38H50Z','#f4f0ff','stroke="#ff4fa0" stroke-width="2"')+P('M50 12L38 0H62L72 12ZM50 38L38 50H62L72 38Z','#8a2be2')+T(90,31,17,'NEW','#8a2be2')],
  lunar:dragonFly,
  mardigras:balloon('#8a2be2','#1aa35a','🎭'),
  valentine:balloon('#ff2e83','#ff9fc4','💘'),
  stpatrick:balloon('#128a3f','#2fd06a','🍀'),
  easter:balloon('#ff9fc4','#9fe8ff','🐰'),
  aprilfools:[80,'0 0 80 50','<g transform="translate(80 50) scale(-1 -1)">'+P('M4 26Q10 20 50 21Q72 22 76 28Q70 33 44 33L14 31Z','#7dff4a')+P('M10 24L4 8H14L26 23Z','#ff8a1f')+P('M34 28L20 46H32L54 29Z','#c9a0ff')+'</g>'+T(40,48,16,'🙃')],
  cinco:balloon('#1aa35a','#d81e3a','🌮'),
  memorial:jets,veterans:jets,
  flamingoday:big('🦩',100),
  july4:[150,'0 0 150 80',P('M62 38Q40 6 2 10Q26 26 34 42Q48 52 66 48ZM88 38Q100 4 140 4Q122 26 116 42Q104 52 86 48Z','#5a3418','stroke="#ffd54a" stroke-width="2"')+E(76,46,26,15,'#5a3418')+C(104,38,12,'#fff')+P('M113 36Q132 38 122 50L114 44Z','#ffc400')+C(107,35,2.5,'#111')+P('M52 46L28 62L54 58Z','#fff')+T(76,76,18,'🌟')],
  laborday:[170,'0 0 170 70',E(88,28,76,26,'#cfd6e6','stroke="#1fc8d8" stroke-width="3"')+P('M18 26L0 6H24L40 18ZM18 30L0 54H24L40 40Z','#ff4fa0')+'<rect x="70" y="52" width="36" height="14" rx="6" fill="#1f4fa8"/>'+T(90,35,17,'DAY OFF','#1f4fa8')],
  halloween:[150,'0 0 120 70',L('M8 46L104 40','#a8682a',5)+P('M22 46L-4 32L2 46L-6 58L22 50Z','#e8b02a')+P('M52 44Q40 20 66 20L78 42Z','#3a1070','stroke="#c9a0ff" stroke-width="2"')+P('M54 28Q30 24 16 34Q36 32 50 40Z','#3a1070','stroke="#c9a0ff"')+C(70,17,8,'#8ae06a')+P('M76 18l9 4-9 2Z','#8ae06a')+E(68,11,16,3.5,'#17101f','stroke="#c9a0ff"')+P('M59 10Q62-2 54-12Q76-6 78 10Z','#17101f','stroke="#c9a0ff"')+L('M68 40L86 52','#17101f',6)+T(104,38,18,'🐈‍⬛')],
  thanksgiving:big('🦃',100),
  hanukkah:[90,'0 0 70 80',L('M35 2V16','#cfe9ff',8)+P('M12 16H58V48L35 76L12 48Z','#4a8fff','stroke="#fff" stroke-width="3"')+T(35,44,26,'נ')+L('M2 30H8M0 42H8','#fff',2)]
 };

 // ---- the one flamingo dressed head to toe: names from js/wardrobe.js
 const HEROES={christmas:['santa','snowman','reindeer'],newyear:['disco','gentleman'],lunar:['lion','fortune'],mardigras:['jester','king'],valentine:['cupid','heart'],stpatrick:['leprechaun','goldpot'],easter:['bunnysuit','chick'],aprilfools:['clown','penguin'],cinco:['mariachi','pinatabird'],flamingoday:['golden','king'],july4:['sam','liberty'],laborday:['lifeguard','builder'],halloween:['frank','mummy'],thanksgiving:['turkeysuit','pilgrimsuit'],hanukkah:['dreidelsuit','menorahsuit']};

 Object.assign(STREET,MOVIES.STREET);Object.assign(SKY,MOVIES.SKY);for(const k in MOVIES.HEROES)HEROES[k]=MOVIES.HEROES[k].map(h=>'mv-'+h);
 return{STREET,SKY,HEROES}
})();
window.RIDES=RIDES;
