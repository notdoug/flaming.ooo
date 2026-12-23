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

 // ---- the flamingo dressed head to toe. Its neck holds still so the costume fits. ----
 const NECK='M96 150C60 110 70 30 112 38C130 40 128 56 118 58';
 const coat=(c,trim)=>L(NECK,c,23)+E(116,170,62,49,c,trim?'stroke="'+trim+'" stroke-width="4"':'');
 const eyes=()=>C(114,45,3.6,'#111')+C(128,47,3.2,'#111');
 const beak=()=>P('M130 50l22 9-16 9Z','#ffd2c4','stroke="#222" stroke-width="2.5"');
 const face=(c)=>C(118,50,17,c)+eyes()+beak();
 const hero={
  santa:coat('#d81e3a')+L('M62 176Q116 196 172 172','#111',11)+'<rect x="104" y="178" width="18" height="15" fill="none" stroke="#ffd54a" stroke-width="4"/>'+L('M70 140Q104 160 150 138M66 208Q116 230 166 204','#fff',12)+P('M106 56Q96 96 118 108Q146 100 140 58Q124 74 106 56Z','#fff')+C(117,45,3.6,'#111')+P('M100 40Q100 4 142 10Q156 16 150 34Q138 20 130 24L136 40Z','#d81e3a')+L('M98 40Q116 32 138 40','#fff',10)+C(151,35,9,'#fff'),
  snowman:L(NECK,'#f4f8ff',20)+E(116,180,70,56,'#fff','stroke="#bcd4f0" stroke-width="3"')+C(92,126,34,'#fff','stroke="#bcd4f0" stroke-width="3"')+C(116,48,27,'#fff','stroke="#bcd4f0" stroke-width="3"')+C(110,40,4,'#111')+C(128,42,4,'#111')+P('M126 50L176 60L126 64Z','#ff8a1f')+[62,66,73,81].map((y,i)=>C(108+i*7,y-1,2.4,'#111')).join('')+[[108,160],[110,184],[112,208],[86,120],[84,140]].map(p=>C(p[0],p[1],5,'#111')).join('')+L('M66 172L18 130M36 146L18 148M58 118L22 92','#6a4020',6)+L('M94 78Q118 92 140 74M98 82L88 124','#d81e3a',11)+'<rect x="96" y="-8" width="38" height="32" fill="#17101f"/>'+L('M84 24H148','#17101f',9)+L('M97 17H133','#d81e3a',7),
  reindeer:coat('#a8682a')+E(122,190,36,22,'#e8c090')+face('#a8682a')+E(100,30,7,14,'#a8682a','transform="rotate(-35 100 30)"')+L('M108 32Q96 6 70 2M92 12L90-12M82 5L66-10M126 32Q136 4 162 0M142 12L144-12M150 5L168-10','#6a4020',8)+C(153,60,10,'#ff2a2a','stroke="#fff" stroke-width="2" class="twinkle"')+L('M74 118Q94 138 116 122','#d81e3a',9)+[80,96,110].map((x,i)=>C(x,i===1?136:131,6,'#ffd54a')).join(''),
  disco:coat('#cfd6e6')+[140,156,172,188,204].map(y=>L('M62 '+y+'H170','#7a86a8',2)).join('')+[76,94,112,130,148].map(x=>L('M'+x+' 126Q'+(x+8)+' 170 '+x+' 214','#7a86a8',2)).join('')+[[88,150],[140,164],[112,196],[154,188]].map(p=>T(p[0],p[1],20,'✨')).join('')+face('#cfd6e6')+T(118,32,38,'🥳'),
  gentleman:coat('#17101f','#fff')+P('M84 134L112 176L140 134Z','#fff')+P('M110 138L94 130V148ZM110 138L126 130V148Z','#d81e3a')+[158,172,186].map(y=>C(112,y,4,'#ffd54a')).join('')+face('#ff7aa2')+'<rect x="100" y="-4" width="34" height="34" fill="#17101f"/>'+L('M88 32H146','#17101f',9)+C(128,47,11,'none','stroke="#ffd54a" stroke-width="3"'),
  lion:coat('#ffc400','#d81e3a')+[0,1,2,3,4,5].map(i=>L('M'+(66+i*20)+' 196l-4 24','#d81e3a',9)).join('')+C(118,48,42,'#d81e3a','stroke="#ffd54a" stroke-width="6" stroke-dasharray="6 5"')+C(104,38,11,'#fff')+C(136,38,11,'#fff')+C(106,40,5,'#111')+C(134,40,5,'#111')+E(122,66,24,13,'#ffd54a')+L('M102 68Q122 80 142 66','#111',4)+L('M96 14L84-6M140 14L156-6','#ffd54a',8),
  fortune:coat('#d81e3a','#ffd54a')+L('M112 130L118 216','#ffd54a',5)+T(116,190,46,'💰')+face('#ffd2c4')+P('M108 58Q118 96 134 58Z','#17101f')+P('M92 30Q118-4 146 30Z','#d81e3a','stroke="#ffd54a" stroke-width="4"')+L('M94 30L70 24M144 30L168 24','#ffd54a',7),
  jester:coat('#8a2be2')+P('M116 122Q180 132 176 180Q150 224 116 218Z','#1aa35a')+L('M82 130L96 146L108 128L120 148L134 130','#ffc400',8)+face('#ff7aa2')+P('M98 36Q62 30 52 62Q80 40 100 48Z','#1aa35a')+P('M104 34Q112-14 146-4Q124 6 130 34Z','#ffc400')+P('M132 36Q170 22 182 54Q156 38 132 48Z','#8a2be2')+[[52,64],[148,-4],[182,56]].map(p=>C(p[0],p[1],8,'#ffd54a')).join(''),
  king:P('M84 120Q30 160 18 238Q80 224 120 220L150 130Z','#8a2be2','stroke="#fff" stroke-width="7"')+L(NECK,'#8a2be2',20)+L('M70 132Q100 154 140 130','#fff',14)+[82,100,118].map(x=>C(x,142,3,'#111')).join('')+face('#ff7aa2')+P('M96 34L92-4L108 14L118-12L130 14L146-4L140 34Z','#ffd54a','stroke="#a8740a" stroke-width="3"')+C(118,20,6,'#d81e3a'),
  cupid:P('M96 160Q20 130 8 70Q40 96 56 90Q50 108 70 112Q64 128 92 132Z','#fff','stroke="#ff9fc4" stroke-width="3"')+P('M74 196Q116 236 164 192L150 186Q116 206 84 186Z','#fff')+L('M150 110Q196 150 150 214','#ffd54a',6)+L('M150 110L150 214','#fff',2)+L('M104 162H192','#8a5a2a',5)+P('M188 152l18 10-18 10Z','#ff2e83')+L('M96 16Q118 6 140 16Q118 26 96 16','#ffd54a',5),
  heart:P('M116 224C20 170 36 108 82 116Q104 120 116 142Q128 120 150 116C196 108 212 170 116 224Z','#ff2e83','stroke="#fff" stroke-width="5"')+T(116,178,20,'BE MINE','#fff')+T(118,28,34,'💘'),
  leprechaun:coat('#128a3f','#ffd54a')+L('M116 132V218','#ffd54a',4)+L('M62 180Q116 200 172 176','#111',11)+'<rect x="106" y="182" width="18" height="15" fill="none" stroke="#ffd54a" stroke-width="4"/>'+P('M100 52Q90 92 110 92Q112 112 130 96Q154 98 146 58Q124 76 100 52Z','#ff7a1f')+C(117,45,3.6,'#111')+'<rect x="100" y="-8" width="36" height="42" fill="#128a3f" stroke="#ffd54a" stroke-width="2"/>'+L('M86 36H150','#128a3f',10)+L('M101 26H135','#111',9)+T(118,16,22,'🍀'),
  goldpot:coat('#22222c','#888')+L('M58 140H174','#44445a',16)+[[76,128],[98,118],[122,122],[146,118],[160,130],[110,104]].map(p=>C(p[0],p[1],13,'#ffd54a','stroke="#a8740a" stroke-width="3"')).join('')+T(116,196,42,'🍀')+T(118,28,36,'🌈'),
  bunnysuit:coat('#fff','#ff9fc4')+E(122,188,32,24,'#ffd6e6')+C(52,184,20,'#fff','stroke="#ff9fc4" stroke-width="3"')+face('#fff')+E(100,0,11,36,'#fff','stroke="#ff9fc4" stroke-width="3" transform="rotate(-14 100 34)"')+E(134,0,11,36,'#fff','stroke="#ff9fc4" stroke-width="3" transform="rotate(14 134 34)"')+L('M140 62l22-4M140 68l22 6M108 62l-22-4M108 68l-22 6','#888',2),
  chick:coat('#ffe04a','#e8a020')+E(100,176,34,22,'#ffd01f','stroke="#e8a020" stroke-width="3"')+face('#ffe04a')+P('M132 50l30 10-28 12Z','#ff8a1f')+L('M112 24l-6-20M118 22l2-22M124 24l10-18','#ffd01f',6),
  clown:coat('#ff8a1f')+[[88,154,'#4a8fff'],[136,160,'#7dff4a'],[112,190,'#ff2e83'],[154,188,'#8a2be2']].map(p=>C(p[0],p[1],12,p[2])).join('')+L('M68 122Q80 140 92 126Q102 148 114 128Q122 146 134 124','#fff',11)+face('#fff')+['#ff2e83','#ff8a1f','#ffd54a','#7dff4a','#4a8fff','#8a2be2'].map((c,i)=>C(92+i*11,[36,18,10,10,18,36][i],14,c)).join('')+C(154,60,10,'#ff2a2a'),
  penguin:coat('#17101f')+E(132,178,38,38,'#fff')+face('#17101f')+C(114,45,5,'#fff')+C(128,47,5,'#fff')+C(115,45,2.5,'#111')+C(129,47,2.5,'#111')+P('M132 50l26 9-22 10Z','#ff8a1f')+P('M90 160Q50 180 40 224Q80 210 104 186Z','#17101f'),
  mariachi:coat('#17101f','#cfd6e6')+[84,100,116,132,148].map(x=>C(x,206,4,'#cfd6e6')).join('')+P('M110 138L86 128V152ZM110 138L134 128V152Z','#d81e3a')+L('M140 150L188 196','#8a5a2a',9)+E(140,152,20,26,'#d8a860','transform="rotate(-42 140 152)"')+face('#ff7aa2')+L('M128 62q14-8 26 2','#17101f',6)+E(118,30,62,12,'#17101f','stroke="#cfd6e6" stroke-width="3"')+P('M96 30Q100-14 118-14Q136-14 140 30Z','#17101f','stroke="#cfd6e6" stroke-width="3"'),
  pinatabird:L(NECK,'#ff2e83',23,'stroke-dasharray="14 2"')+E(116,170,62,49,'#ffd54a')+['#ff2e83','#1aa35a','#4a8fff','#ff8a1f','#8a2be2'].map((c,i)=>L('M'+(62+i*3)+' '+(140+i*17)+'q10 10 20 0t20 0t20 0t20 0t20 0',c,11)).join('')+face('#4a8fff')+L('M104 28l-12-26M118 26V-2M130 28l14-24','#ff2e83',8),
  golden:coat('#ffc400','#fff3a0')+P('M92 150C120 130 160 150 172 186C140 176 112 180 92 150Z','#ffe36a')+face('#ffc400')+P('M98 36L94 6L108 20L118-2L128 20L142 6L138 36Z','#fff3a0','stroke="#a8740a" stroke-width="3"')+[[74,130],[168,146],[96,30],[160,210]].map(p=>T(p[0],p[1],26,'✨')).join(''),
  sam:coat('#1f3a8a')+P('M90 132L116 214L142 132Z','#fff')+L('M108 140L102 206M126 140L132 206','#d81e3a',7)+P('M116 140L96 130V152ZM116 140L136 130V152Z','#d81e3a')+P('M110 60Q112 96 128 96Q140 88 136 60Z','#fff')+C(117,45,3.6,'#111')+'<rect x="102" y="-16" width="36" height="46" fill="#fff" stroke="#d81e3a" stroke-width="2"/>'+L('M112-14V28M128-14V28','#d81e3a',7)+'<rect x="101" y="16" width="38" height="15" fill="#1f4fa8"/>'+T(120,28,13,'★★★')+L('M86 34H152','#fff',9),
  liberty:coat('#5fc8a8','#2a8a70')+[80,104,128,150].map(x=>L('M'+x+' 140Q'+(x-10)+' 180 '+x+' 214','#2a8a70',4)).join('')+L('M150 140L182 60','#5fc8a8',12)+'<rect x="172" y="50" width="22" height="10" fill="#ffd54a"/>'+T(183,48,28,'🔥')+face('#5fc8a8')+[-60,-35,-10,15,40,65].map(a=>P('M112 30L117-8L123 30Z','#5fc8a8','stroke="#2a8a70" stroke-width="2" transform="rotate('+a+' 118 46)"')).join('')+L('M98 36Q118 26 140 36','#2a8a70',6),
  lifeguard:coat('#d81e3a','#fff')+T(116,176,26,'✚')+T(116,202,17,'LIFEGUARD')+face('#ff7aa2')+'<g fill="#111" stroke="#6ff" stroke-width="2"><rect x="105" y="39" width="17" height="12" rx="4"/><rect x="125" y="41" width="13" height="11" rx="4"/></g>'+P('M94 34Q118 4 142 34Z','#d81e3a','stroke="#fff" stroke-width="3"')+L('M136 33H166','#d81e3a',7)+C(44,146,28,'none','stroke="#fff" stroke-width="13"')+C(44,146,28,'none','stroke="#d81e3a" stroke-width="13" stroke-dasharray="22 22"'),
  builder:coat('#ff8a1f')+L('M80 132L96 214M150 130L140 214M62 186Q116 204 172 182','#e8ff3a',11)+face('#ff7aa2')+P('M92 34Q94-2 118-2Q142-2 146 34Z','#ffd54a','stroke="#a8740a" stroke-width="3"')+L('M84 36H158','#ffd54a',8)+T(48,190,44,'🛠️'),
  frank:coat('#3a3448','#17101f')+P('M96 130L116 160L136 130Z','#8ae06a')+face('#8ae06a')+P('M96 38V16H144V36L136 30L128 38L118 28L108 38Z','#17101f')+L('M102 60h-16M150 66h10','#cfd6e6',9)+L('M100 26l26 6M106 22v10M118 25v10','#2a6a1a',3),
  mummy:L(NECK,'#e8dfc4',23)+E(116,170,62,49,'#e8dfc4')+[132,150,168,186,204].map((y,i)=>L('M58 '+(y+(i%2?6:-2))+'L174 '+(y+(i%2?-6:8)),'#a89a70',4)).join('')+L('M86 96L70 108M84 70L102 72M96 40L84 50','#a89a70',4)+C(118,50,18,'#e8dfc4')+L('M100 40L136 46M101 58L134 62','#a89a70',4)+C(116,49,5,'#d8ff3a','class="twinkle"')+C(130,50,4.5,'#d8ff3a','class="twinkle"')+beak()+L('M60 190Q30 210 34 232','#e8dfc4',9),
  turkeysuit:[-96,-74,-52,-30,-8,14].map((a,i)=>E(62,104,15,58,['#8a4a1f','#d8701f','#e8b02a','#b83a1f','#7a3a14','#d8701f'][i],'transform="rotate('+a+' 70 170)"')).join('')+coat('#7a3a14')+E(104,172,34,26,'#8a4a1f')+face('#8a4a1f')+P('M130 50l26 9-22 10Z','#ffc400')+P('M138 68q-6 26 6 24q9-4 3-24Z','#d81e3a'),
  pilgrimsuit:coat('#2a2018')+P('M80 126L112 168L144 126L112 138Z','#fff')+L('M62 186Q116 204 172 182','#8a5a2a',11)+'<rect x="106" y="188" width="18" height="15" fill="none" stroke="#ffd54a" stroke-width="4"/>'+face('#ff7aa2')+'<rect x="100" y="-6" width="36" height="38" fill="#1d1710"/>'+L('M84 34H154','#1d1710',9)+'<rect x="111" y="16" width="14" height="12" fill="none" stroke="#ffd54a" stroke-width="4"/>'+T(190,200,34,'🥧'),
  dreidelsuit:L(NECK,'#1f4fa8',21)+P('M52 128H180V188L116 240L52 188Z','#4a8fff','stroke="#fff" stroke-width="5"')+T(116,192,62,'נ')+face('#ff7aa2')+L('M118 30V2','#cfe9ff',11),
  menorahsuit:coat('#1f4fa8','#ffd54a')+L('M78 150Q78 196 116 196Q154 196 154 150M96 150Q96 178 116 178Q136 178 136 150M116 132V212M96 212H136','#ffd54a',7)+[78,96,116,136,154].map(x=>T(x,x===116?132:150,20,'🕯️')).join('')+T(118,28,34,'✡️')
 };
 const HEROES={christmas:['santa','snowman','reindeer'],newyear:['disco','gentleman'],lunar:['lion','fortune'],mardigras:['jester','king'],valentine:['cupid','heart'],stpatrick:['leprechaun','goldpot'],easter:['bunnysuit','chick'],aprilfools:['clown','penguin'],cinco:['mariachi','pinatabird'],flamingoday:['golden','king'],july4:['sam','liberty'],laborday:['lifeguard','builder'],halloween:['frank','mummy'],thanksgiving:['turkeysuit','pilgrimsuit'],hanukkah:['dreidelsuit','menorahsuit']};

 Object.assign(STREET,MOVIES.STREET);Object.assign(SKY,MOVIES.SKY);Object.assign(hero,MOVIES.hero);Object.assign(HEROES,MOVIES.HEROES);
 return{STREET,SKY,hero,HEROES}
})();
window.RIDES=RIDES;
