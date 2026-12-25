// Movie themes: two time-travel ones, two bowling ones, a paper-cutout mountain town, an all-night diner and a soda fountain.
// Preview with ?holiday=tower|hover|lanes|dream|park|waffle|soda. When they show is set in the control panel (js/holidays.js reads it).
// Costumes, props, traffic and scenery as SVG strings, shared with the kitchen TV.
'use strict';
const MOVIES=(()=>{
 const P=(d,f,x)=>'<path d="'+d+'" fill="'+f+'" '+(x||'')+'/>', C=(x,y,r,f,e)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" '+(e||'')+'/>';
 const E=(x,y,rx,ry,f,e)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" '+(e||'')+'/>';
 const R=(x,y,w,h,f,e)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'" '+(e||'')+'/>';
 const L=(d,s,w,x)=>'<path d="'+d+'" fill="none" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+(x||'')+'/>';
 const T=(x,y,s,t,f,x2)=>'<text x="'+x+'" y="'+y+'" font-size="'+s+'" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" fill="'+(f||'#fff')+'" '+(x2||'')+'>'+t+'</text>';
 const G=(t,a)=>'<g transform="'+t+'">'+a+'</g>';
 const NECK='M96 150C60 110 70 30 112 38C130 40 128 56 118 58', PINK='#ff7aa2';
 const coat=(c,trim)=>L(NECK,c,23)+E(116,170,62,49,c,trim?'stroke="'+trim+'" stroke-width="4"':'');
 const beak=P('M130 50l22 9-16 9Z','#ffd2c4','stroke="#222" stroke-width="2.5"');
 const face=C(118,50,17,PINK)+C(114,45,3.6,'#111')+C(128,47,3.2,'#111')+beak;

 // ---- props ----
 const pin=(x,y,s,a)=>G('translate('+x+' '+y+') rotate('+(a||0)+') scale('+s+')',P('M0-50C11-50 14-40 11-30C9-22 9-18 13-6C20 14 18 34 11 50H-11C-18 34-20 14-13-6C-9-18-9-22-11-30C-14-40-11-50 0-50Z','#fffaf0','stroke="#cfc4b0" stroke-width="2"')+P('M4-48C12-44 13-37 10-30C8-22 8-18 12-6C19 14 17 34 10 50H4Q14 10 3-14Q1-30 4-48Z','#d9cdb8','opacity=".7"')+L('M-9.5-22Q0-18 9.5-22M-10.500-15Q0-11 10.500-15','#d8321f',4));
 const ball=(x,y,r,c,hi)=>C(x,y,r,c)+E(x-r*.35,y-r*.42,r*.34,r*.22,hi||'#ffffff66','transform="rotate(-30 '+(x-r*.35)+' '+(y-r*.42)+')"')+C(x+r*.2,y-r*.3,r*.11,'#0008')+C(x+r*.48,y-r*.12,r*.11,'#0008')+C(x+r*.14,y+r*.06,r*.13,'#0008');
 const burst=(x,y,r,c,mid)=>G('translate('+x+' '+y+')',Array.from({length:8},(_,i)=>P('M0 '+(-r*(i%2?.62:1))+'L'+r*.09+' 0L0 '+r*.1+'L'+-r*.09+' 0Z',c,'transform="rotate('+i*45+')"')).join('')+C(0,0,r*.13,mid||'#fff'));
 const board=(x,y,s)=>G('translate('+x+' '+y+') scale('+s+')',E(0,12,60,7,'#5ff6ff','opacity=".5"')+R(-60,-7,120,14,'#ff4fb0','rx="7" stroke="#ffd0ec" stroke-width="2"')+L('M-46-1H-14','#7dff4a',5)+L('M46-1H22','#ffe14a',5)+C(0,0,6,'#fff','stroke="#2ad0e0" stroke-width="3"'));
 const drink=P('M10 14H62L56 78H16Z','#e8d6bd','stroke="#fff" stroke-width="3"')+P('M13 46H59L56 78H16Z','#6b3d22')+P('M13 46Q24 58 34 48T59 46L58 38H12Z','#f7ead6')+R(18,24,15,14,'#ffffffb0','rx="3" transform="rotate(-12 25 31)"')+R(37,22,15,14,'#ffffffb0','rx="3" transform="rotate(14 44 29)"')+L('M50 34L62 0','#d8321f',4);
 const rug=P('M0 0H180L200 60H-20Z','#a3242b','stroke="#e9c27a" stroke-width="4"')+P('M14 9H166L178 51H2Z','none','stroke="#1f3a5f" stroke-width="5"')+P('M90 14L138 30L90 47L42 30Z','#e9c27a')+P('M90 20L120 30L90 41L60 30Z','#1f3a5f')+C(90,30,5,'#e9c27a')+Array.from({length:21},(_,i)=>L('M'+(-20+i*11)+' 62v7','#e9c27a',2)).join('');
 const lamp='<defs><linearGradient id="stn" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#76839c"/><stop offset=".6" stop-color="#a9b4c8"/><stop offset="1" stop-color="#5d6880"/></linearGradient></defs>';
 // the town clock, stopped at 10:04, with the bolt landing on its rod
 const bolt=(d)=>L(d,'#6fd0ff',15,'opacity=".35"')+L(d,'#bfeaff',7)+L(d,'#fff',3);
 const tower=(strike)=>lamp+(strike?bolt('M236-150L196-96L222-88L172-34L190-28L152 12'):'')+L('M150 12V44','#cfd6e6',4)
  +P('M112 62L150 38L188 62Z','#4a556d')+R(114,62,72,82,'url(#stn)')+R(108,140,84,9,'#c3ccdd')
  +C(150,102,31,'#2c3447')+C(150,102,27,'#fff3cf')+Array.from({length:12},(_,i)=>L('M150 79V82.500','#2c3447',i%3?2:4,'transform="rotate('+i*30+' 150 102)"')).join('')+L('M150 102V87','#1b2130',5,'transform="rotate(302 150 102)"')+L('M150 102V81','#1b2130',3.5,'transform="rotate(24 150 102)"')+C(150,102,3.500,'#1b2130')
  +P('M84 176L150 146L216 176Z','#c3ccdd')+P('M106 171L150 152L194 171Z','#76839c')+R(20,176,260,106,'url(#stn)')+R(14,172,272,10,'#c3ccdd')
  +[34,60,224,250].map(x=>R(x,194,16,30,'#ffd98a')+R(x,238,16,34,'#ffd98a')+L('M'+(x+8)+' 194v30M'+(x+8)+' 238v34','#5d6880',2)).join('')
  +R(92,182,116,100,'#39445b')+R(134,222,32,60,'#ffc861')+L('M150 222v60','#39445b',3)+[96,120,170,194].map(x=>R(x,182,11,100,'#d5dcea')+R(x+7,182,4,100,'#8b96ad')).join('')
  +R(76,282,148,8,'#c3ccdd')+R(64,290,172,8,'#a9b4c8')+R(52,298,196,9,'#8b96ad');
 const row=(y,label,c,cells)=>{let x=14,h='';for(const[w,t]of cells){h+=R(x,y,w,27,'#0b0c0e','rx="2" stroke="#3a3d42"')+'<text x="'+(x+w/2)+'" y="'+(y+21)+'" font-size="20" text-anchor="middle" font-family="DejaVu Sans Mono,Courier New,monospace" font-weight="700" fill="'+c+'" style="filter:drop-shadow(0 0 3px '+c+')">'+t+'</text>';x+=w+7}
  return h+R(92,y+30,126,12,'#7a1414')+'<text x="155" y="'+(y+39.500)+'" font-size="9" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" fill="#fff">'+label+'</text>'};
 // the present time is five @tokens; whoever draws the panel swaps in the clock with present()
 const present=(art,d=new Date())=>art.replace(/@(MON|DD|YYYY|HH|MI)/g,(_,k)=>({MON:['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'][d.getMonth()],DD:String(d.getDate()).padStart(2,'0'),YYYY:d.getFullYear(),HH:String(d.getHours()).padStart(2,'0'),MI:String(d.getMinutes()).padStart(2,'0')})[k]);
 const circuits=()=>R(0,0,310,160,'#8f979f','rx="6" stroke="#d5dbe0" stroke-width="3"')+R(5,5,300,150,'#5d646b','rx="4"')
  +row(12,'DESTINATION TIME','#ff4a2f',[[62,'NOV'],[44,'12'],[70,'1955'],[44,'10'],[34,'04']])
  +row(60,'PRESENT TIME','#4dff6a',[[62,'@MON'],[44,'@DD'],[70,'@YYYY'],[44,'@HH'],[34,'@MI']])
  +row(108,'LAST TIME DEPARTED','#ffb52e',[[62,'OCT'],[44,'26'],[70,'1985'],[44,'01'],[34,'20']]);
 const flux=R(4,4,92,112,'#5d646b','rx="8" stroke="#c3cad3" stroke-width="4"')+R(14,14,72,92,'#0e1216','rx="6"')+['M22 26L50 60','M78 26L50 60','M50 60V98'].map(d=>L(d,'#ffb52e',11,'opacity=".35"')+L(d,'#fff1c4',5,'stroke-dasharray="1 8"')).join('')+C(50,60,8,'#fff');
 const flyer=G('rotate(-5 60 75)',R(4,4,112,142,'#a9d4e6','stroke="#6a93a6" stroke-width="2"')+T(60,30,17,'SAVE THE','#17303d')+T(60,50,17,'FLAMINGO','#17303d')+G('translate(24 54) scale(.24)',tower())+L('M16 136H104','#17303d',2,'stroke-dasharray="5 4"'));
 const flame=(x,y,s)=>G('translate('+x+' '+y+') scale('+s+')',P('M0 0C-16-10-12-24-3-34C-2-26 4-26 3-42C18-28 18-8 0 0Z','#ff6a1f')+P('M0 0C-9-6-7-15 0-23C8-15 9-6 0 0Z','#ffd54a'));
 const whl=(x,r=9,y=47)=>C(x,y,r+1.8,'#0e0a18')+'<g class="whl" style="transform-origin:'+x+'px '+y+'px">'+C(x,y,r,'#1a1722','stroke="#39343f"')+C(x,y,r*.62,'#d9dfe8')+[0,72,144,216,288].map(a=>L('M'+x+' '+y+'v-'+r*.54,'#5a6478',r*.2,'transform="rotate('+a+' '+x+' '+y+')"')).join('')+C(x,y,r*.2,'#f6f8fb')+'</g>';
 // see-through panes, headlights and the light they throw, as on the everyday cars
 const glaze=d=>P(d,'url(#glass)'), beam=(x,y)=>P('M'+x+' '+y+'L'+(x+64)+' '+(y-9)+'V'+(y+17)+'Z','url(#hlamp)','class="live beam"'), lampF=(x,y)=>E(x,y,2.8,3.6,'#fff7cf','stroke="#e8edf5" stroke-width="1.2"'), CHR='#e3e8f0';
 // the stainless wedge. Road at y=56, 150 wide, facing right
 const WEDGEWIN='M47 26.500L61.500 14.500H74V26.500ZM77.500 14.500H88.500L107.500 26.500H77.500Z';
 const wedge=(fly)=>P('M8 32L13 13Q14 11 17 11H30Q33 11 34 14L39 28Z','#2b303a')+L('M14 17H33M13 21.500H35M12 26H37','#707b8c',1.6)+L('M18 11V6H28V11','#8d97a8',2.4)+C(23,5,2.600,'#5fdcff','class="twinkle"')+L('M8 30Q2 22 12 15','#e2ab35',1.4)+L('M37 25Q44 20 50 22','#e8462f',1.3)
  +P('M4 46L6 31L35 26.500L58 12.500Q60 11 63 11H88Q91 11 94 12.800L117 26.500L142 33Q147 35 147.500 40L148 46L139 49.500H10Z','#cbd2dc')+P('M5 39H147.500L148 46L139 49.500H10L4 46Z','#8e98a7')+L('M7 33.500H141M7 35.500H144M8 42.500H146M9 45.500H146','#ffffff',.5,'opacity=".6"')
  +P('M112 26.500L141 34L118 32.500Z','#eef2f7')+P(WEDGEWIN,'#17122a')+glaze(WEDGEWIN)+L('M75.800 11.500V46M45 27.500Q43 40 49 47M109 27.500Q113 38 106 47','#59616e',1)+L('M6 38H146.500','#191d25',2.6)+R(62,31.500,8,2,'#3a414d','rx="1"')+[30,34,38].map(x=>L('M'+x+' 29.500L'+(x-2)+' 35','#59616e',1.4)).join('')
  +L('M40 26.500L60 13.500M92 13L117 27.500L143 34.500','#5fdcff',2,'class="twinkle"')+R(138,35.500,4,4,'#fff7cf','stroke="#e8edf5" stroke-width=".8"')+R(143,36,3.500,3.500,'#fff7cf','stroke="#e8edf5" stroke-width=".8"')+[33,36.500,42].map(y=>R(4.500,y,4,2.800,'#ff2a2a')).join('')+R(136,45,10,2.600,'#ff9a2e')
  +(fly?[34,116].map(x=>E(x,53,18,5.500,'#2a3038','stroke="#c3cad3" stroke-width="2"')+E(x,53,9,2.400,'#8d97a8')+E(x,58.500,15,3.200,'#5fdcff','class="twinkle"')).join(''):whl(34)+whl(116));
 const timecar=[190,'<g class="flame" style="transform-origin:40px 56px">'+[0,1,2,3,4].map(i=>flame(38-i*11,57,.62-i*.07)+flame(33-i*10,54,.42-i*.05)).join('')+'</g>'+G('translate(38 0)',wedge())+'§122,31.500,.12,auto,116:14.500:30:12§'+G('translate(38 0)',glaze(WEDGEWIN))+beam(185,38)];
 const SEDWIN='M45 28.500L56 17.500H75V28.500ZM79 17.500H95Q97 17.500 98 19L106 28.500H79Z';
 const sedan=[160,P('M3 45V36Q3 31 9 30.500L38 28.500L52 15.500Q54 13.500 57 13.500H95Q98 13.500 100 15.500L112 28.500L150 31.500Q157 32.500 157 38V45Q157 49 152 49H8Q3 49 3 45Z','#86904a')+P('M40 28.500L53 15.500Q55 13.500 57 13.500H95Q98 13.500 100 15.500L111 28.500H106L97 17.500H56L45 28.500Z','#6b4a2a')+P(SEDWIN,'#17122a')+'§86,33.500,.12,auto,79:17:28:11.500§'+glaze(SEDWIN)
  +P('M14 34q12-3 20 2q-2 7-12 6q-9-1-8-8ZM120 36q8-4 15 0q2 6-7 6q-8 0-8-6ZM88 40q6-3 11 1l-3 5h-7Z','#8a4a24','opacity=".9"')+L('M77 29V48M113 30Q116 40 112 48M43 30Q40 40 46 48','#0006',1)+L('M8 40H40M46 40H110M118 40H152',CHR,1.4)+R(67,33.500,7,1.800,CHR)+L('M1 46H12M148 46H159',CHR,3.6)+L('M140 31.500L146 12','#aeb6c6',.9)
  +lampF(153,37)+C(146,37,2.500,'#fff7cf','stroke="#e8edf5"')+R(3,34,3.500,7,'#e0232f')+whl(34)+whl(124)+beam(156,37)];
 const roller=[120,ball(96,40,16,'#e2572b')+[0,1,2].map(i=>pin(58-i*20,40+(i%2)*3,.3,-20+i*26)).join('')];

 // paper-cutout town: flat shapes, each with a hard offset shadow
 const cut=(d,f)=>P(d,'#0003','transform="translate(3 4)"')+P(d,f);
 const pine=cut('M44 128H56V148H44Z','#6b4526')+cut('M50 60L92 130H8Z','#1f6b3f')+cut('M50 30L82 88H18Z','#26804b')+cut('M50 0L72 48H28Z','#2f9558')+P('M50 0L60 22L54 18L49 25L44 18L39 24Z','#fff')+P('M26 74L18 88H36L30 80ZM74 74L82 88H64L70 80Z','#fff');
 const paperHouse=(wall,roof,door)=>cut('M14 60H146V140H14Z',wall)+cut('M4 64L80 14L156 64Z',roof)+P('M80 14L118 39L104 36L92 42L80 32L66 42L56 36L42 39Z','#fff')+P('M66 92H94V140H66Z',door)+C(88,118,2.500,'#ffd54a')+[[26,82],[108,82]].map(([x,y])=>R(x,y,28,26,'#ffe9a0','stroke="#5a3a22" stroke-width="4"')+L('M'+(x+14)+' '+y+'v26M'+x+' '+(y+13)+'h28','#5a3a22',2.500)).join('');
 const busStop=cut('M26 40H34V150H26Z','#8a8f96')+cut('M4 4H56V44H4Z','#f4c430')+T(30,22,13,'BUS','#1d1d1d')+T(30,37,13,'STOP','#1d1d1d');
 const peaks=cut('M0 200L120 40L210 150L330 10L470 170L560 80L700 200Z','#8fa7c4')+P('M120 40L156 84L134 76L118 92L104 76L88 83ZM330 10L382 70L352 58L332 78L310 56L284 65ZM560 80L596 112L574 106L558 118L544 104L532 108Z','#fff');
 const BUSW=[10,34,58,82];
 const schoolBus=[170,P('M3 47V13Q3 6 10 6H118Q123 6 125 10L132 25L159 28.500Q166 30 166 37V47Q166 49.500 163 49.500H6Q3 49.500 3 47Z','#f6b81c')+P('M8 6Q10 3.500 14 3.500H114Q118 3.500 120 6Z','#fff4d8')+R(6,2.500,5,3,'#ff3b2f','rx="1" class="twinkle"')+R(115,2.500,5,3,'#ff9a2e','rx="1" class="twinkle"')
  +BUSW.map(x=>R(x,11.500,21,14,'#17122a','rx="2.500"')+'§'+[x+6,33,.115,'auto',(x+1)+':12.500:19:12']+'§'+R(x,11.500,21,14,'url(#glass)','rx="2.500" stroke="#1d1d1d" stroke-width="1.400"')).join('')+P('M108 11.500H119L126.500 26H108Z','#17122a')+glaze('M108 11.500H119L126.500 26H108Z')+L('M106 9V48','#1d1d1d',1.2)
  +R(4,29,124,2.200,'#1d1d1d')+R(4,41.500,160,2.200,'#1d1d1d')+T(76,39.500,8,'SCHOOL BUS','#1d1d1d')+L('M134 31V41M139 31.500V41M144 32V41','#0004',1.300)+R(160,33,6,12,'#c9d0da','rx="1.500"')+P('M112 30L115.500 28.500H120L123 31.500V36L120 39H115L112 36Z','#d8222f','stroke="#fff" stroke-width="1"')+T(117.500,35.800,4,'STOP')
  +L('M0 47.500H9M158 47.500H170','#1d1d1d',3.400)+lampF(161,31.500)+R(3,33,3,6,'#e0232f')+whl(32)+whl(136)+beam(165,33)];
 // townsfolk of the paper town, 100x160, feet at y=156
 const eyes=(x,y,g)=>C(x,y,4,'#1d1d1d')+C(x+g,y,4,'#1d1d1d');
 const TOWN={
  // Mayor Moose: antlers, bowler, sash
  moose:cut('M34 150V128H46V150ZM56 150V128H68V150Z','#4a2f1c')+cut('M24 134Q20 84 51 82Q82 84 78 134Z','#8a5f3c')+P('M30 92L40 84L76 124L72 134Z','#6a3fa0')+C(68,122,5,'#ffd54a')
   +cut('M30 40L8 34L4 14L14 24L16 8L24 24L32 14L38 36ZM72 40L94 34L98 14L88 24L86 8L78 24L70 14L64 36Z','#d9b98a')+cut('M34 36H68L66 66Q72 88 51 90Q30 88 36 66Z','#8a5f3c')+E(51,78,17,11,'#b98a62')+C(45,76,2.500,'#4a2f1c')+C(57,76,2.500,'#4a2f1c')+eyes(43,54,16)+cut('M36 36V20Q51 10 66 20V36Z','#2b3040')+R(28,33,46,6,'#2b3040','rx="3"')+R(36,27,30,5,'#e0a030'),
  // Nana Goat: shawl, round glasses, hot cocoa
  goat:cut('M36 152V132H46V152ZM56 152V132H66V152Z','#6d6a72')+cut('M20 138L38 86H64L82 138Z','#c2568a')+P('M24 126L78 126L82 138H20Z','#f3d9e6')+cut('M30 88Q51 112 72 88L66 80H36Z','#f0b84a')
   +cut('M38 48Q24 30 34 14Q36 30 48 44ZM64 48Q78 30 68 14Q66 30 54 44Z','#b8a894')+cut('M34 46L14 54L32 62ZM68 46L88 54L70 62Z','#e4ddd2')+cut('M34 42H68L64 74Q51 92 38 74Z','#f4efe6')+P('M44 82L51 104L58 82Z','#fff')+C(42,58,8,'#fff','stroke="#4a3f6a" stroke-width="3"')+C(60,58,8,'#fff','stroke="#4a3f6a" stroke-width="3"')+eyes(42,58,18)+L('M46 76Q51 80 56 76','#7a5a4a',2.500)+cut('M76 104H92V120H76Z','#3f8f8a')+L('M80 98q4-5 0-10M88 98q4-5 0-10','#ffffffcc',2),
  // Biscuit the raccoon: long striped scarf, sled
  raccoon:cut('M10 146H94Q100 146 98 138','#b5482f')+L('M8 154H92Q102 152 98 138','#5a3a22',4)+cut('M74 140Q100 128 90 98Q78 112 66 122Z','#7d8492')+L('M80 126L92 118M84 114L93 106','#3a3f4c',6)+cut('M30 142Q26 98 51 96Q76 98 72 142Z','#7d8492')+E(51,126,13,15,'#c9ced8')
   +cut('M24 52L22 30L40 42ZM78 52L80 30L62 42Z','#5c6270')+cut('M22 64Q24 40 51 40Q78 40 80 64Q72 92 51 94Q30 92 22 64Z','#9aa1ae')+P('M24 62Q40 50 51 64Q62 50 78 62Q72 78 58 74L51 70L44 74Q30 78 24 62Z','#3a3f4c')+C(40,64,6,'#fff')+C(62,64,6,'#fff')+eyes(41,65,20)+E(51,79,5,4,'#1d1d1d')+cut('M30 90H72V101H30Z','#2f8f8a')+cut('M30 98L42 99L38 128L26 126Z','#2f8f8a')+L('M38 90V100M50 90V100M62 90V100M30 112L40 113','#ffe9a0',4),
  // Officer Owl: crossing guard with a paddle
  owl:cut('M40 154L36 146H48V154ZM56 154V146H68L64 154Z','#e0a030')+cut('M22 146Q12 84 51 80Q90 84 80 146Z','#eef2f8')+cut('M30 104L51 112L72 104L76 140H26Z','#c6e03a')+L('M28 124H74','#fff',6)+cut('M76 108L96 88L90 82L70 98Z','#dfe5ee')+L('M92 88V50','#8a5f3c',5)+cut('M76 34L84 18H100L108 34L100 50H84Z','#f08a2a')+T(92,38,11,'SLOW','#1d1d1d')
   +cut('M22 58Q20 28 51 28Q82 28 80 58Q78 90 51 90Q24 90 22 58Z','#eef2f8')+[[30,42],[72,44],[34,78],[68,80]].map(([x,y])=>E(x,y,3,5,'#b9c3d2')).join('')+C(40,58,11,'#ffd54a','stroke="#5a6478" stroke-width="3"')+C(62,58,11,'#ffd54a','stroke="#5a6478" stroke-width="3"')+eyes(41,58,20)+P('M46 66H56L51 78Z','#e0a030')+cut('M24 38Q51 10 78 38L84 40H18Z','#33507a')+C(51,28,5,'#ffd54a')
 };
 const crowd=(...n)=>n.map((k,i)=>G('translate('+i*96+' 0)',TOWN[k])).join('');

 // soda fountain: two made-up colas, Flock Cola (orange, cream, brown) and Diet Flock (mint and plum)
 const COLA={reg:['#ff7a1f','#fff1d6','#4a1f14','FLOCK','COLA'],diet:['#7fe0c8','#ffffff','#6a3fa0','DIET','FLOCK']};
 const can=k=>{const[c,m,d,t,t2]=COLA[k];return P('M8 12L14 4H56L62 12V104L56 112H14L8 104Z',c)+E(35,5,21,4,'#dfe5ec','stroke="#9aa3ad" stroke-width="1.500"')+R(28,3,10,3,'#9aa3ad','rx="1.500"')+P('M8 34L62 22V74L8 86Z',m)+G('rotate(-12 35 56)','<g data-turn="35">'+T(35,53,15.500,t,d)+T(35,69,15.500,t2,d)+'</g>')+[[18,96,4],[30,100,2.500],[46,92,5],[54,101,2.500],[20,22,3],[48,14,2]].map(([x,y,r])=>C(x,y,r,m,'opacity=".75"')).join('')+R(12,12,5,92,'#fff','opacity=".35"')+R(54,12,7,92,'#000','opacity=".14"')};
 // a stubby straight-sided bottle, 60x170
 const bottle=k=>{const[c,m,d,t,t2]=COLA[k];return R(20,0,20,9,c,'rx="2" stroke="#0003"')+P('M22 9H38V44L54 66V162Q54 168 48 168H12Q6 168 6 162V66L22 44Z',k==='diet'?'#8a5a6a':'#3a1710')+P('M22 30H38V44L54 66V76H6V66L22 44Z','#ffffff22')+R(6,84,48,50,c)+R(6,88,48,42,m)+T(30,107,12.500,t,d)+T(30,123,12.500,t2,d)+L('M12 72V158','#fff',4,'opacity=".4"')+[[22,60,2],[36,72,3],[24,148,3],[40,154,2],[34,144,2]].map(([x,y,r])=>C(x,y,r,'#fff','opacity=".5"')).join('')};
 const glass=k=>{const[c,m,d]=COLA[k];return L('M62-22L52 20L40 84',c,7)+L('M62-22L78-26',c,7)+P('M6 14H70L60 122H16Z','#ffffff40','stroke="#fff" stroke-width="3"')+P('M8.500 32H67.500L59 119H17Z',k==='diet'?'#7a4454':'#43190f')+P('M8 34Q12 20 24 26Q32 16 42 26Q56 18 68 34Z','#f3dcb8')+[[20,42,12],[42,48,-14],[28,64,20]].map(([x,y,a])=>R(x,y,15,15,'#ffffff66','rx="3" transform="rotate('+a+' '+x+' '+y+')"')).join('')+[[26,98],[38,88],[46,104],[34,110],[52,78]].map(([x,y])=>C(x,y,2.500,'#ffffffa0')).join('')+R(18,122,40,6,'#ffffff90','rx="3"')};
 const cap2=(x,y,r,k)=>G('translate('+x+' '+y+')',Array.from({length:14},(_,i)=>C((Math.cos(i*.4488)*r).toFixed(1),(Math.sin(i*.4488)*r).toFixed(1),(r*.2).toFixed(1),COLA[k][0])).join('')+C(0,0,r,COLA[k][0])+C(0,0,r*.72,COLA[k][1])+T(0,r*.36,r,'F',COLA[k][2]));
 const taps=R(0,96,300,126,'#5a2a1c')+Array.from({length:10},(_,i)=>R(i*30+4,108,22,106,'#6e3624','rx="3"')).join('')+R(-8,86,316,14,'#fff1d6','rx="4" stroke="#4a1f14" stroke-width="2"')+['reg','diet'].map((k,i)=>G('translate('+(24+i*138)+' 0)',R(0,-22,114,72,COLA[k][0],'rx="16" stroke="#dfe5ec" stroke-width="5"')+T(57,6,20,COLA[k][3],COLA[k][2])+T(57,30,20,COLA[k][4],COLA[k][2])+[30,84].map(x=>R(x-5,50,10,16,'#c3cad3')+C(x,50,7,'#dfe5ec')).join('')+R(6,70,102,16,'#dfe5ec','rx="4"'))).join('');
 const sodaSign=R(140,96,20,250,'#8f979f')+P('M20 20H280L300 58L280 96H20L0 58Z','#4a1f14','stroke="#ff7a1f" stroke-width="5"')+T(150,54,34,'FLOCK COLA','#fff1d6')+T(150,82,18,'REGULAR OR DIET','#7fe0c8')+C(28,58,6,'#ff7a1f','class="twinkle"')+C(272,58,6,'#7fe0c8','class="twinkle"');
 const SODW='M121 34V21.500Q121 19.500 123 19.500H135Q137 19.500 138.500 21L149 34Z';
 const sodaTruck=[170,P('M4 47V8Q4 5 7 5H109Q112 5 112 8V47Z','#ff7a1f')+P('M62 5H109Q112 5 112 8V47H46Q60 28 62 5Z','#7fe0c8')+P('M62 5Q60 28 46 47H52Q66 28 68 5Z','#fff1d6')+[[14,14,2.500],[24,42,3],[40,12,2],[34,41,1.800],[78,12,2.400],[104,40,3],[96,13,1.800],[74,42,2.200]].map(([x,y,r])=>C(x,y,r,'#fff','opacity=".5"')+C(x-r*.3,y-r*.3,r*.35,'#fff')).join('')
  +T(30,31,13.500,'FLOCK','#fff','stroke="#8a2f0a" stroke-width="2" paint-order="stroke"')+T(88,31,13.500,'DIET','#fff','stroke="#1f6b5c" stroke-width="2" paint-order="stroke"')+L('M5 8H111M5 45H111',CHR,1.800)
  +P('M114 47V17Q114 13.500 118 13.500H136Q139.500 13.500 141.500 16L153 31L161 33Q165 34.500 165 39V47Q165 49.500 162 49.500H114Z','#fff1d6')+P('M114 38H165V47Q165 49.500 162 49.500H114Z','#ff7a1f')+P(SODW,'#17122a')+'§129,39,.12,auto,122:20:26:14§'+glaze(SODW)+L('M119 18V48M151 34V48','#0005',1)+R(122,37,6,1.800,CHR)+L('M110 49H118M156 48H169',CHR,3)
  +lampF(162,40)+R(4,38,3,6,'#e0232f')+whl(26)+whl(90)+whl(142)+beam(165,40)];
 const rocket=[170,'0 0 210 64',G('translate(206 2) rotate(90)',bottle('reg'))+[[24,30,12],[12,22,8],[10,40,9],[2,31,6]].map(([x,y,r])=>C(x,y,r,'#fff1d6','opacity=".9"')).join('')];
 const jerkHat=P('M90 38L98 10H142L150 38Z','#fff','stroke="#d9c7a8" stroke-width="3"')+P('M93 30H148L150 38H90Z','#ff7a1f')+C(120,20,7,'#7fe0c8');
 const straw=(c)=>L('M112 24L118-16L138-24',c,8)+L('M114 10L117-8','#fff',8);
 const strapCan=k=>G('translate(66 96) scale(1.440 1.200)',can(k));

 // diner: yellow tiles, red stools, a proper waffle
 const tile=(x,y,s,ch)=>R(x,y,s,s,'#ffd400','stroke="#1a1a1a" stroke-width="2.500"')+T(x+s/2,y+s*.79,s*.8,ch,'#1a1a1a');
 const tiles=(x,y,s,w)=>[...w].map((c,i)=>c===' '?'':tile(x+i*(s+2),y,s,c)).join('');
 const pie=C(60,54,50,'#c97f2a')+C(60,54,45,'#eeb04e')+[-30,-15,0,15,30].map(k=>{const h=Math.sqrt(43*43-k*k).toFixed(1);return L('M'+(60+k)+' '+(54-h)+'V'+(54+ +h)+'M'+(60-h)+' '+(54+k)+'H'+(60+ +h),'#b86f20',4)}).join('')+P('M26 40Q38 22 62 28Q92 24 94 48Q98 74 88 82Q80 78 82 66Q66 74 60 90Q50 92 50 72Q28 68 26 40Z','#7a3410','opacity=".78"')+P('M48 40L70 36L76 52L54 57Z','#fff2a8','stroke="#e8cf5a" stroke-width="2"');
 const mug=P('M66 24Q92 24 88 46Q84 62 62 58','none','stroke="#fff" stroke-width="9"')+P('M8 12H70L64 78H14Z','#fff','stroke="#cfc4b0" stroke-width="2"')+E(39,13,31,7,'#4a2410')+tile(28,34,22,'W')+['M26 0Q20-10 28-18T26-34','M48 0Q42-10 50-18T48-34'].map(d=>L(d,'#fff',4,'opacity=".6"')).join('');
 const stool=E(30,14,28,9,'#7a0f16')+R(2,6,56,9,'#d8222f')+E(30,7,28,8,'#ef3a45')+R(26,22,8,58,'#c3cad3')+E(30,82,22,6,'#8f979f');
 const waffle=E(60,66,58,22,'#0003')+pie;
 // WAFFLE (waffle) HOUSE in tiles of size s, 2 apart; the waffle is as wide as a tile with a wider gap each side
 const houseW=s=>12.400*s+18;
 const house=(x,y,s)=>tiles(x,y,s,'WAFFLE')+G('translate('+(x+6.700*s+10)+' '+(y+s/2)+') scale('+s/100+') translate(-60 -54)',pie)+tiles(x+7.400*s+10,y,s,'HOUSE');
 // the paper hat with the name on it, and the black cap
 const mini=(x,y,w)=>[...w].map((c,i)=>R(x+i*10.600,y,9.800,9.800,'#ffd400')+T(x+i*10.600+4.900,y+8.200,8.800,c,'#1a1a1a')).join('');
 const paperHat=G('rotate(-6 119 34)',P('M82 36L88 -2Q119 -16 150 -2L156 36Q119 28 82 36Z','#fff','stroke="#c3cad3" stroke-width="3"')+P('M85 8H153L156 34Q119 26 82 34Z','#1a1a1a')+'<g data-turn="118.900">'+mini(87.500,8.500,'WAFFLE')+mini(92.800,19,'HOUSE')+'</g>');
 const capHat=P('M94 38Q92 4 120 3Q147 4 145 36Z','#1a1a1a')+P('M140 27Q172 26 177 39Q158 36 142 39Z','#1a1a1a','stroke="#ffd400" stroke-width="2"')+C(119,3,3,'#ffd400')+tile(108,11,21,'W');
 const serverSuit=E(116,170,62,49,'#ffd400','stroke="#1a1a1a" stroke-width="4"')+P('M92 150H146V206Q118 214 92 204Z','#fff')+L('M92 150H146','#1a1a1a',4);
 const diner=R(6,70,388,150,'#8a3a26')+Array.from({length:7},(_,i)=>L('M6 '+(178+i*7)+'H394','#6e2b1b',1.500)).join('')+R(0,56,400,18,'#ffd400','stroke="#1a1a1a" stroke-width="2"')+R(20,84,250,82,'#fff3c4','stroke="#c3cad3" stroke-width="5"')+[82,145,207].map(x=>L('M'+x+' 84V166','#c3cad3',5)).join('')+[50,113,176,238].map(x=>L('M'+x+' 84V98','#1a1a1a',2)+C(x,105,9,'#ffb52e')).join('')+[60,140,220].map(x=>C(x+6,138,8,PINK)+E(x,158,16,10,PINK)+P('M'+(x+12)+' 135l10 4-10 4Z','#222')).join('')+R(292,88,74,132,'#fff3c4','stroke="#c3cad3" stroke-width="6"')+L('M329 88V220','#c3cad3',4)+T(329,80,0,'')+L('M120 56V30M280 56V30','#8f979f',6)+house(30,2,26);
 const PICW='M82 28V17.500Q82 15.500 84 15.500H97Q99.500 15.500 101 17.500L108 28Z';
 const pickup=[150,G('translate(8 -6) scale(.5)',waffle)+P('M3 46V31Q3 29 5 29H72V49H6Q3 49 3 46Z','#e0252f')+P('M12 49V44Q14 32 30 32Q46 32 48 44V49Z','#b8161f')+L('M4 30H72','#fff1d6',2.600)+L('M54 34H68','#fff1d6',1.200)
  +P('M74 49V17Q74 11.500 80 11.500H98Q102 11.500 104.500 15L113 28L134 29.500Q146 31 146 41V46Q146 49 143 49Z','#e0252f')+P('M100 49V44Q102 31 118 31Q135 31 137 44V49Z','#b8161f')+P(PICW,'#17122a')+'§90,33,.12,auto,83:16:25:12§'+glaze(PICW)+L('M78 28V48M110 29Q106 36 103 48','#0005',1)+R(80,32,6,1.800,CHR)+T(90,42,7,'GRITS','#fff1d6')
  +L('M116 29.500Q134 29 141 34',CHR,1.300)+[36,39,42].map(y=>L('M141 '+y+'H146',CHR,1.300)).join('')+L('M0 47.500H9M139 47.500H150',CHR,3.400)+lampF(141,34.500)+R(3,34,3,6,'#e0232f')+whl(30)+whl(118)+beam(144,35)];

 // ---- costumes ----
 const wildHair=['M98 44Q74 40 72 22Q86 28 90 22Q84 6 98-4Q102 8 108 4Q112-14 128-12Q124 0 130 2Q144-8 152 4Q142 10 142 18Q156 16 158 28Q146 30 138 36Q118 22 98 44Z'].map(d=>P(d,'#f4f6fa','stroke="#c3ccdd" stroke-width="2.500"')).join('');
 const goggles=L('M100 40L112 44M140 47L146 48','#3a3f47',5)+C(115,46,9,'#5fdcff','stroke="#8f979f" stroke-width="4"')+C(133,48,8,'#5fdcff','stroke="#8f979f" stroke-width="4"');
 const trefoil=(x,y,r)=>C(x,y,r,'#ffd54a')+[0,120,240].map(a=>P('M'+x+' '+y+'L'+(x-r*.42)+' '+(y-r*.78)+'A'+r*.88+' '+r*.88+' 0 0 1 '+(x+r*.42)+' '+(y-r*.78)+'Z','#17171c','transform="rotate('+a+' '+x+' '+y+')"')).join('')+C(x,y,r*.2,'#ffd54a');
 const vest=(c,d)=>E(116,170,62,49,c)+L('M60 152Q116 172 172 152M55 172Q116 194 177 172M64 194Q116 214 168 194',d,4)+L('M126 122V218','#5d2415',4);
 const longHair=P('M100 40Q92 62 84 96Q96 104 108 92Q104 74 112 62L134 34Q118 20 100 40Z','#a87c46')+P('M98 44Q100 22 122 26Q140 28 138 42Q120 34 98 44Z','#b98a50');
 const goatee=P('M122 60Q124 84 134 86Q146 80 142 66Q132 70 122 60Z','#a87c46');
 const shades=(c)=>'<g fill="'+c+'" stroke="#17171c" stroke-width="2.500"><rect x="105" y="39" width="17" height="12" rx="5"/><rect x="125" y="41" width="13" height="11" rx="5"/></g>';
 const horns=P('M94 36Q96 6 119 6Q142 6 144 36Z','#e9b94a','stroke="#8a5f14" stroke-width="3"')+L('M92 36H146','#8a5f14',7)+P('M96 26Q66 22 66-14Q80 6 102 10Z','#fff6e3','stroke="#cfc4b0" stroke-width="2.500"')+P('M142 26Q172 22 172-14Q158 6 136 10Z','#fff6e3','stroke="#cfc4b0" stroke-width="2.500"');
 const braids=['M100 50Q88 82 94 122','M136 58Q142 90 132 124'].map(d=>L(d,'#e8b84a',11)+L(d,'#a8740a',11,'stroke-dasharray="1 15"')).join('');
 const cardigan=L(NECK,'#cbb592',23)+E(116,170,62,49,'#cbb592')+L('M56 158l12-9 12 9 12-9 12 9 12-9 12 9 12-9 12 9 12-9 10 8','#6b4a2c',6)+L('M58 184l12-9 12 9 12-9 12 9 12-9 12 9 12-9 12 9 12-9 8 6','#6b4a2c',6)+L('M72 204Q116 220 160 204','#8a6a44',5)+P('M106 126L122 168L142 128Z','#f4f1ea');
 const slickerHat=P('M84 38Q78 44 74 54Q92 46 104 38Z','#c98c20')+P('M92 38Q92 6 120 6Q148 6 146 36Z','#e0a030')+P('M84 40Q120 24 158 38Q160 44 154 44Q120 34 88 46Z','#c98c20');
 const trapper=P('M94 38Q92 6 119 6Q146 6 144 38Z','#7a4a2c')+P('M94 14H144V34H94Z','#b98a62')+P('M92 34H106V74Q94 76 92 62Z','#7a4a2c')+P('M94 60H106V74Q96 76 94 66Z','#b98a62');
 const muffs=L('M98 48Q96 14 120 14Q138 16 140 34','#6a3fa0',6)+C(102,52,12,'#6a3fa0')+C(102,52,6,'#c9a8f0');

 // ---- costumes for the photo flamingo, in the shape js/wardrobe.js uses (body sits on the back, neck = sleeves, head = hat) ----
 const F=(k,a)=>'<g filter="url(#'+k+')">'+a+'</g>';
 const COAT='M181 156C180 139 163 128 140 122C118 117 97 117 80 127C66 135 59 150 57 166C54 182 57 199 66 210C88 218 106 217 126 221C148 220 166 214 176 205C186 194 187 174 181 156Z';
 const inCoat=a=>'<g clip-path="url(#coat)">'+a+'</g>', jacket=(c,over)=>F('cloth',P(COAT,c)+(over?inCoat(over):'')), front=(c,w)=>inCoat(L('M178 142Q152 178 156 218',c,w||3));
 const lens=(c,rim)=>F('satin',P('M119 41Q127 38 134.500 42Q135 52 128 53Q119.500 52 119 41Z',c,'stroke="'+(rim||'#17171c')+'" stroke-width="2"')+L('M119 43L101 41',rim||'#17171c',2.500));
 const peak=(c,bill)=>F('felt',P('M99 38Q97 12 118 11Q138 12 137 38Q118 43 99 38Z',c)+P('M133 33Q156 30 163 39Q148 41 135 40Z',bill));
 const chin=c=>F('fur',P('M120 58Q121 80 131 84Q141 78 138 63Q128 66 120 58Z',c));
 const strap=k=>F('gloss',G('translate(66 104) scale(1.460 1.080)',can(k)));
 const straws=(a,b)=>F('gloss',L('M112 30L117-10L138-18',a,8))+L('M113 20L114 12M116 2L117-5',b,7);
 const WEAR={
  marty:{body:jacket('#e2502b',L('M52 150Q116 172 190 152M50 172Q116 194 190 174M56 194Q116 214 188 196','#a8331a',4))+front('#5d2415',4),neck:[[.09,.24,4,['#6f93bd'],1]],head:F('fur',P('M98 46Q92 18 118 16Q144 17 139 37Q128 28 116 34Q106 34 98 46Z','#6b4022'))},
  doc:{body:jacket('#f6f8fb')+front('#aab4c6',3)+trefoil(104,170,18)+F('cloth',R(136,178,24,18,'#e3e8f0','stroke="#aab4c6" stroke-width="2"'))+L('M142 180V170M149 180V167','#d8321f',4),neck:[[.09,.2,4,['#e2502b'],1]],head:F('fur',wildHair)+F('metal',L('M100 40L119 45','#3a3f47',5)+C(127,47,8.500,'#5fdcff','stroke="#8f979f" stroke-width="4"'))},
  future:{body:jacket('#c9343d',P('M50 158Q116 182 190 158V188Q116 208 50 188Z','#3b4252'))+front('#e8eaf0',4),neck:[[.09,.24,4,['#c9343d','#3b4252',7],1]],head:F('satin',P('M98 38Q97 8 119 7Q141 8 138 38Q118 43 98 38Z','#e24fb0')+P('M108 9Q118 5 127 9L124 40H102Z','#5fdcff','opacity=".8"')+P('M128 9Q139 15 138 38L126 40Z','#ffb52e','opacity=".85"')+P('M134 32Q158 29 165 39L136 41Z','#8a4fe0'))},
  dude:{body:F('knit',P(COAT,'#cbb592')+inCoat([150,172,194].map((y,i)=>L('M50 '+y+Array.from({length:12},()=>'l6-8 6 8').join(''),['#6b4a2c','#8a6a44','#6b4a2c'][i],5)).join('')))+front('#6b4a2c',4),neck:[[.09,.26,5,['#cbb592','#a8906a',5],1]],head:F('fur',P('M100 36Q90 62 84 98Q96 106 108 94Q104 74 111 60L118 38Q112 28 100 36Z','#a87c46')+P('M98 44Q99 20 119 21Q138 23 137 40Q119 34 98 44Z','#b98a50'))+chin('#a87c46')+lens('#7a4a1a')},
  walter:{body:jacket('#6a4a86',P('M50 120H150Q152 178 156 224H50Z','#b8a878'))+F('felt',R(72,164,26,22,'#a39363','stroke="#7a6c44" stroke-width="2.500"')+R(112,166,26,22,'#a39363','stroke="#7a6c44" stroke-width="2.500"')),neck:[[.09,.22,4,['#6a4a86'],1]],head:chin('#7a5a3c')+F('fur',P('M98 40V20Q118 14 137 20V38Q118 32 98 40Z','#6b4c30'))+lens('#ffd54a')},
  purple:{body:F('satin',P(COAT,'#8a3fb0')+inCoat(L('M50 150Q92 172 190 152','#e7c6ff',5)))+front('#e7c6ff',4)+T(112,196,30,'★','#ffe08a'),neck:[[.09,.24,4,['#8a3fb0','#e7c6ff',9],1]],head:F('fur',P('M97 42Q96 15 118 13Q140 15 137 38Q118 32 97 42Z','#2a1c16'))+L('M98 34Q118 24 137 32M102 24Q118 15 134 22M106 40L112 14M122 34L124 14','#ffffffb0',1.600)},
  valkyrie:{body:F('metal',P(COAT,'#d9a53a')+inCoat(L('M54 200Q116 222 186 198','#8a5f14',8)))+F('gloss',ball(100,168,24,'#2a2a34','#ffffff88')+ball(148,170,24,'#2a2a34','#ffffff88')),neck:[[.12,.22,4,['#d9a53a','#8a5f14',5],1]],head:F('knit',L('M103 48Q90 80 96 122','#e8b84a',11))+L('M103 48Q90 80 96 122','#a8740a',11,'stroke-dasharray="1 15"')+F('metal',horns)},
  pinsuit:{body:F('gloss',P(COAT,'#fffaf0')),neck:[[.07,.86,3,['#fffaf0']],[.5,.555,4.500,['#d8321f']],[.61,.665,4.500,['#d8321f']]],head:F('gloss',P('M99 46Q92 14 118 12Q144 14 137 40Q118 36 99 46Z','#fffaf0'))},
  slicker:{body:F('gloss',P(COAT,'#e0a030'))+front('#a87418',4)+F('gloss',[[166,154],[161,174],[158,194]].map(p=>C(p[0],p[1],4.500,'#fff1c4')).join('')),neck:[[.09,.24,6,['#e0a030'],1]],head:F('gloss',slickerHat)},
  plaidcoat:{body:jacket('#2f8f8a',[66,96,126,156].map(x=>L('M'+x+' 110V226','#f3e2b0',4)).join('')+[144,170,196].map(y=>L('M48 '+y+'H192','#f3e2b0',4)).join('')+[81,111,141,171].map(x=>L('M'+x+' 110V226','#1d5f5c',3)).join('')),neck:[[.09,.24,5,['#1d5f5c'],1]],head:F('fur',trapper)},
  scarf:{body:jacket('#c2568a')+front('#8a3560',3),neck:[[.14,.32,6,['#ffe9a0','#6a3fa0',7],1]],dangle:[{on:'neck',t:.23,dy:6,k:1.200,art:{x:-14,y:-4,w:28,h:58,art:F('knit',L('M0 2V42','#ffe9a0',14)+L('M-6 12H6M-6 26H6M-6 40H6','#6a3fa0',5))}}],head:F('fur',muffs)},
  cook:{body:jacket('#ffffff')+F('felt',P('M76 128Q112 118 148 128L152 214Q112 226 78 212Z','#1a1a1a'))+tile(100,154,27,'W'),neck:[[.09,.2,4,['#ffffff'],1]],head:F('felt',paperHat)},
  wafflesuit:{body:F('straw',G('translate(36 100) scale(1.360 1.280)',pie)),head:F('felt',paperHat)},
  server:{body:F('cloth',P(COAT,'#ffd400'))+F('cloth',P('M86 144H150V206Q118 214 88 204Z','#fff'))+L('M86 144H150','#1a1a1a',4),neck:[[.09,.2,4,['#ffd400','#1a1a1a',6],1]],head:F('felt',capHat)},
  colasuit:{body:strap('reg'),neck:[[.12,.2,3,['#fff1d6','#ff7a1f',5],1]],head:straws('#ff7a1f','#fff')},
  dietsuit:{body:strap('diet'),neck:[[.12,.2,3,['#ffffff','#6a3fa0',5],1]],head:straws('#6a3fa0','#fff')},
  jerk:{body:jacket('#ffffff')+F('felt',P('M76 128Q112 118 148 128L152 214Q112 226 78 212Z','#ff7a1f')),neck:[[.09,.18,4,['#ffffff'],1]],dangle:[{on:'neck',t:.17,dx:9,k:.200,art:{x:-20,y:-16,w:40,h:32,art:F('satin',P('M0 0L-18-10V10ZM0 0L18-10V10Z','#6a3fa0')+C(0,0,4,'#6a3fa0'))}}],head:F('felt',jerkHat)}
 };
 Object.assign(WEAR,{
  cap:{head:WEAR.future.head}, net:{head:WEAR.purple.head,neck:WEAR.purple.neck}, horns:{head:WEAR.valkyrie.head}, specs:{head:lens('#ffd54a')}, muffs:{head:WEAR.scarf.head,neck:WEAR.scarf.neck,dangle:WEAR.scarf.dangle},
  bowlshirt:{body:jacket('#1f9a94',P('M86 110H132V226H86Z','#fff1d6'))+burst(154,166,18,'#ff8a3c','#fff1d6'),neck:[[.09,.2,4,['#1f9a94'],1]]},
  bowlball:{body:F('gloss',ball(118,170,50,'#24407a'))},
  mayor:{body:jacket('#8a5f3c',L('M66 128L166 214','#6a3fa0',14))+F('metal',C(150,200,7,'#ffd54a')),neck:[[.09,.2,4,['#8a5f3c'],1]],head:F('satin',P('M100 34V0Q118 -8 136 0V34Z','#2b3040')+R(86,31,64,7,'#2b3040','rx="3"')+R(100,24,36,6,'#e0a030'))},
  paperhat:{head:WEAR.cook.head}
 });
 const HEROES={soda:['colasuit','dietsuit','jerk'],park:['slicker','plaidcoat','scarf'],waffle:['cook','wafflesuit','server'],tower:['doc','marty'],hover:['future','doc'],lanes:['dude','walter','purple'],dream:['valkyrie','pinsuit']};
 const wear=names=>names.split(' ').map(n=>'mv-'+n);   // js/wardrobe.js files them under these names
 const T4={
  tower:{name:'Clock tower night',greeting:'Great Scott!',costumes:wear('doc marty marty doc'),share:1,colors:['#5fdcff','#ffffff','#ff8a1f'],iris:'#5fdcff',bulbs:['#ff4a2f','#4dff6a','#ffb52e'],strings:false,
   sky:'linear-gradient(#050a16 0,#0d1b33 38%,#1c3550 70%,#2c4a5e 100%)',sign:'10:04 PM',ads:['SAVE THE FLAMINGO TOWER','YOU’RE LATE. OR EARLY.'],top:'hill',bolts:true},
  hover:{name:'Hoverboard sunset',greeting:'Where we’re going...',costumes:wear('future cap doc cap'),share:1,colors:['#ff4fb0','#5ff6ff','#ffe14a'],iris:'#ff4fb0',bulbs:['#ff4fb0','#5ff6ff','#ffe14a'],strings:false,
   sky:'linear-gradient(#123a5c 0,#2a7a94 30%,#f08a5a 66%,#ffc66a 100%)',sign:'THE FUTURE',ads:['NO ROADS. ALSO NOTHING.','HOVER CONVERSIONS: $0'],top:'neon'},
  lanes:{name:'Bowling alley',greeting:'The flock abides',costumes:wear('dude bowlshirt specs net bowlshirt'),share:1,colors:['#ff8a3c','#fff1d6','#1fb5ad'],iris:'#ff8a3c',bulbs:['#ff8a3c','#fff1d6','#1fb5ad'],strings:false,
   sky:'linear-gradient(#0b3b41 0,#12636a 42%,#1b7f82 62%,#5a3419 62.200%,#7a4a24 100%)',sign:'LANES',ads:['THE FLOCK ABIDES','THAT RUG REALLY TIED THE STRIP TOGETHER'],top:'googie'},
  dream:{name:'Dream sequence',greeting:'Just dropped in',costumes:wear('horns bowlball horns net'),share:1,colors:['#ffd54a','#ffffff','#d8321f'],iris:'#d8321f',bulbs:['#ffd54a','#ffffff','#ffd54a'],strings:false,
   sky:'linear-gradient(#020208 0,#0a0a1e 60%,#1a1030 100%)',sign:'IS DREAMING',ads:['JUST DROPPED IN','WHAT CONDITION? NOTHING CONDITION'],weather:'sparkle',top:'pins'},
  park:{name:'Paper mountain town',greeting:'Snow day!',costumes:wear('scarf plaidcoat slicker mayor muffs'),share:1,colors:['#c2568a','#2f8f8a','#e0a030'],iris:'#2f8f8a',bulbs:['#c2568a','#e0a030','#6a3fa0'],strings:false,weather:'snow',
   sky:'linear-gradient(#5f9fd8 0,#8fc4ea 45%,#cfe6f5 75%,#eef6fb 100%)',sign:'SNOW DAY',ads:['RE-ELECT MAYOR MOOSE. OR DON’T.','POPULATION: MOSTLY FLAMINGOS'],top:'poms'},
  soda:{name:'Soda fountain',greeting:'Regular or diet?',costumes:wear('colasuit dietsuit jerk colasuit dietsuit'),share:1,colors:['#ff7a1f','#fff1d6','#7fe0c8'],iris:'#ff7a1f',bulbs:['#ff7a1f','#fff1d6','#7fe0c8'],strings:false,weather:'bubbles',
   sky:'linear-gradient(#2a0f1e 0,#5a1f2a 40%,#b8502a 72%,#ffb066 100%)',sign:'ICE COLD',ads:['FLOCK COLA: NOW WITH NOTHING','DIET FLOCK: EVEN LESS'],top:'caps'},
  waffle:{name:'All-night diner',greeting:'Order up!',costumes:wear('cook server wafflesuit paperhat server'),share:1,colors:['#ffd400','#ffffff','#d8222f'],iris:'#ffb52e',bulbs:['#ffd400','#fff3c4','#ffd400'],strings:false,
   sky:'linear-gradient(#0d1430 0,#1c2550 45%,#5a3a2a 75%,#a8642a 100%)',sign:'OPEN 24 HRS',ads:['SCATTERED, SMOTHERED AND PINK','OPEN ALL NIGHT. SERVING NOTHING.'],top:'waffles'}
 };

 // ---- scenery: runs in decor.js with its helpers. x positions stay clear of the game in the middle.
 const css=t=>{const s=document.createElement('style');s.textContent=t;document.head.appendChild(s)};
 const cab=(a,b,c,edge,glow)=>'.cab{background:linear-gradient(160deg,'+a+','+b+' 45%,'+c+');border-color:'+edge+';box-shadow:0 0 1.600em '+glow+',inset 0 0 1.200em #0006}';
 const moon=C(100,100,92,'#fff6dc')+C(70,72,16,'#e9dcb6')+C(132,120,22,'#e9dcb6')+C(126,58,10,'#e9dcb6')+C(74,138,12,'#e9dcb6');
 const shoe=(x,y,c)=>G('translate('+x+' '+y+')',P('M0 0H10L14 5Q26 6 26 13H0Z',c)+P('M0 13H26V16H0Z','#3a2414')+L('M11 3L15 7','#fff',1.500));
 const rack=()=>{let h='';for(let r=0;r<9;r++)for(let c=0;c<4;c++)h+=shoe(10+c*34,8+r*28,['#d8321f','#24407a','#e8b84a','#1f9a94'][(r*3+c)%4]);return R(0,0,148,256,'#2a1a12','stroke="#8a5f34" stroke-width="4"')+h+Array.from({length:9},(_,r)=>R(2,25+r*28,144,4,'#8a5f34')).join('')};
 const holo='<g opacity=".9">'+L('M150 350C60 300 40 190 96 120','#ff4fb0',58,'opacity=".45"')+L('M150 350C60 300 40 190 96 120','#ff9fd8',4)+C(150,100,66,'#ff4fb0','opacity=".5"')+C(150,100,66,'none','stroke="#ffd0ec" stroke-width="4"')+P('M204 62Q290 74 300 150Q268 126 208 128Z','#5ff6ff','opacity=".7" stroke="#fff" stroke-width="3"')+P('M206 134Q256 134 282 152Q246 166 200 146Z','#5ff6ff','opacity=".55" stroke="#fff" stroke-width="3"')+P('M276 96Q298 116 300 150Q286 134 270 130Z','#123a5c')+C(164,84,17,'#fff')+C(170,85,8,'#7a0040')+Array.from({length:19},(_,k)=>L('M50 '+(40+k*17)+'H300','#5ff6ff',1.500,'opacity=".4"')).join('')+'</g>';
 const clock=d=>setInterval(()=>{d.firstChild.innerHTML=present(circuits())},15000);
 const scene={
  tower({put,back,ground,skyArt}){
   css(cab('#dfe5ec','#8f979f','#4c535b','#5fdcff','#5fdcffaa')+'.cab h2{color:#8a1414;text-shadow:none}.sun{display:none}.floor{height:30vh;background:linear-gradient(90deg,transparent 45%,#ff6a1f 45.100%,#ffd54a 46%,#ff6a1f 46.900%,transparent 47% 53%,#ff6a1f 53.100%,#ffd54a 54%,#ff6a1f 54.900%,transparent 55%),repeating-linear-gradient(90deg,#5fdcff33 0 2px,transparent 2px 70px)}html #ground{fill:#1b2430}#flaps b{background:#0b0c0e;color:#ff4a2f;text-shadow:0 0 5px #ff4a2f}.stars{opacity:.12}');
   put(back,'-10 -150 320 460',tower(true),400,'left:1.500%;bottom:50px');
   clock(put(ground,'0 0 310 160',present(circuits()),310,'right:2%;bottom:52px','bare'));
   put(ground,'0 0 120 150',flyer,92,'left:29%;bottom:54px');
   for(const x of[230,640,1120,1560])skyArt('<g opacity=".85">'+bolt('M'+x+' -8l-16 30 14 5-26 42 10 4-16 34')+'</g>');
   for(const[x,s]of[[37.500,1],[39.500,.7],[59,.7],[61,1]])put(ground,'-20 -45 40 46',flame(0,0,1),54*s,'left:'+x+'%;bottom:'+(60-s*14)+'px')},
  hover({put,back,ground,skyArt}){
   css(cab('#ff8ad0','#d0358f','#5a2a8a','#5ff6ff','#5ff6ffaa')+'.sun{opacity:.95!important;background:repeating-linear-gradient(#fff0a8 0 14px,#ff7a4a 14px 24px)}.stars{opacity:.08}html #ground{fill:#5a2a6a}.floor{filter:hue-rotate(-20deg) brightness(1.300)}');
   put(back,'40 20 270 340',holo,320,'right:1%;top:27vh');
   const lane=(y,n,s,o)=>Array.from({length:n},(_,i)=>'<g transform="translate('+(60+i*1780/n+y)+' '+y+') scale('+s+')" opacity="'+o+'">'+wedge(true)+'</g>').join('');
   skyArt(lane(14,6,.42,.95)+lane(52,8,.3,.8)+L('M0 40H1780M0 72H1780','#5ff6ff',2,'stroke-dasharray="2 26" opacity=".8"'));
   put(ground,'0 0 150 64',wedge(true),260,'left:3%;bottom:74px','swing');
   put(ground,'-64 -12 128 34',board(0,0,1),150,'right:22%;bottom:62px');clock(put(ground,'0 0 310 160',present(circuits()),230,'right:2%;bottom:52px','bare'))},
  lanes({put,back,ground,skyArt}){
   const planks='repeating-linear-gradient(90deg,#d99a55 0 38px,#c98743 38px 40px,#e0a663 40px 78px,#c98743 78px 80px)';
   css(cab('#ffb45e','#e2702b','#8a3512','#fff1d6','#ff8a3caa')+'.stars{opacity:0}.sun{display:none}.floor{height:52vh;-webkit-mask:none;mask:none;left:-10%;right:-10%;background:linear-gradient(90deg,#4a2712 0 24%,#2a160b 24% 26%,transparent 26% 74%,#2a160b 74% 76%,#4a2712 76%),linear-gradient(#0004,transparent 30%),'+planks+'}html #ground{fill:#5a3419}.sky{filter:drop-shadow(0 0 4px #ff8a3c) drop-shadow(0 0 12px #ff8a3c66)!important}#flaps b{background:#fff1d6;color:#5a3419}');
   for(const[x,y,r,c]of[[5,31,120,'#ff8a3c'],[18,38,70,'#fff1d6'],[27,28,96,'#ffd07a'],[70,30,84,'#fff1d6'],[80,40,120,'#ff8a3c'],[93,29,80,'#ffd07a']])put(back,'-52 -52 104 104',burst(0,0,50,c,'#0b3b41'),r,'left:'+x+'%;top:'+y+'%');
   const pins=[[-54,0],[-18,0],[18,0],[54,0],[-36,12],[0,12],[36,12],[-18,24],[18,24],[0,36]].map(([x,y])=>pin(x*1.500,y,.8+y*.006)).join('');
   put(back,'-110 -50 220 140',pins,250,'left:26%;bottom:15vh');put(back,'-110 -50 220 140',pins,250,'right:26%;bottom:15vh');
   put(ground,'-24 -4 228 76',rug,300,'left:2%;bottom:46px');put(ground,'0 -4 72 86',drink,84,'left:23%;bottom:54px');
   put(ground,'0 0 170 70',ball(32,36,30,'#24407a')+ball(136,36,30,'#d8321f')+ball(84,36,30,'#8a3fb0'),230,'right:2%;bottom:50px')},
  dream({put,back,ground,skyArt}){
   css(cab('#d8321f','#7a1414','#2a0808','#ffd54a','#ffd54aaa')+'.sun{display:none}.stars{opacity:.75}.floor{height:44vh;-webkit-mask:linear-gradient(transparent,#000 22%);mask:linear-gradient(transparent,#000 22%);background:repeating-conic-gradient(#f4f1ea 0 25%,#101018 0 50%) 50% 0/130px 90px}html #ground{fill:#101018}.sky{opacity:.55;filter:drop-shadow(0 0 4px #ffd54a) drop-shadow(0 0 12px #ffd54a55)!important}#flaps b{background:#17171c;color:#ffd54a}');
   put(back,'0 0 200 200',moon,300,'left:50%;top:15vh;translate:-50% 0','moon');
   put(back,'-4 -4 156 264',rack(),180,'left:1.500%;bottom:15vh');put(back,'-4 -4 156 264',rack(),180,'right:1.500%;bottom:15vh');
   for(const[x,w,b,a]of[[20,120,17,-6],[31,84,24,8],[65,84,24,-8],[73,120,17,6]])put(back,'-30 -56 60 112',pin(0,0,1,a),w,'left:'+x+'%;bottom:'+b+'vh');
   put(ground,'0 0 72 72',ball(36,36,34,'#24407a'),120,'left:15%;bottom:44px');put(ground,'0 0 72 72',ball(36,36,34,'#8a3fb0'),92,'right:17%;bottom:46px')},
  park({put,back,ground}){
   css(cab('#7fc4ea','#2f6fc4','#1f3f8a','#ffffff','#ffffffaa')+'.stars,.sun{display:none}.floor{height:38vh;background:linear-gradient(#ffffff,#dfeaf4);-webkit-mask:none;mask:none;clip-path:ellipse(75% 100% at 50% 100%)}html #ground{fill:#fff}.sky{filter:drop-shadow(0 3px 0 #0003)!important}.prop>svg{filter:none}#call{color:#fff}');
   put(back,'0 0 700 200',peaks,820,'left:-6%;bottom:33vh');put(back,'0 0 700 200',peaks,820,'right:-6%;bottom:33vh').firstChild.style.transform='scaleX(-1)';
   put(back,'0 8 164 138',paperHouse('#3f8f5a','#6b3a22','#8a2a22'),230,'left:3%;bottom:24vh');put(back,'0 8 164 138',paperHouse('#c98a4a','#4a5a7a','#2f5f8a'),210,'right:3%;bottom:25vh');
   put(back,'0 8 164 138',paperHouse('#d8a0b4','#5a3a4a','#4a7a5a'),150,'left:22%;bottom:29vh');put(back,'0 8 164 138',paperHouse('#e0c86a','#7a3a2a','#6a3a5a'),150,'right:21%;bottom:29vh');
   for(const[s,x,w,b]of[['left',0,130,46],['left',18,86,90],['left',30,66,120],['right',0,140,46],['right',19,92,84],['right',29,66,124]])put(ground,'0 -2 100 154',pine,w,s+':'+x+'%;bottom:'+b+'px');
   put(ground,'0 0 62 154',busStop,72,'left:12%;bottom:50px');
   css('.sway svg{animation:townsway 3.200s ease-in-out infinite alternate;transform-origin:50% 100%}@keyframes townsway{from{transform:rotate(-2.500deg)}to{transform:rotate(2.500deg)}}@media(prefers-reduced-motion:reduce){.sway svg{animation:none}}');
   // the locals, rocking to keep warm: two by the stop, two across the street
   for(const[k,at]of[['moose','left:18%;bottom:44px'],['raccoon','left:26%;bottom:36px'],['goat','right:21%;bottom:40px'],['owl','right:11%;bottom:46px']])put(ground,'-2 0 116 162',TOWN[k],innerWidth<=600?78:138,innerWidth<=600?at.replace(/bottom:(\d+)/,(_,b)=>'bottom:'+(+b+48)):at,'sway')},
  soda({put,back,ground}){
   css(cab('#ff9a4a','#e2601a','#7a2a10','#fff1d6','#ff7a1faa')+'.stars{opacity:.2}.sun{display:none}.floor{height:34vh;-webkit-mask:none;mask:none;background:repeating-conic-gradient(#fff1d6 0 25%,#7fc9b8 0 50%) 50% 0/110px 80px}html #ground{fill:#4a1f14}#flaps b{background:#fff1d6;color:#4a1f14}');
   put(back,'-10 -28 320 252',taps,430,'left:1.500%;bottom:25vh');
   put(back,'-6 14 312 334',sodaSign,340,'right:4%;bottom:20vh');
   put(ground,'0 -2 60 174',bottle('reg'),86,'left:3%;bottom:48px');put(ground,'0 -2 60 174',bottle('diet'),86,'left:10%;bottom:44px');put(ground,'0 -30 84 160',glass('reg'),86,'left:20%;bottom:46px');
   put(ground,'0 0 70 114',can('diet'),96,'right:17%;bottom:46px');put(ground,'0 0 70 114',can('reg'),96,'right:9%;bottom:42px');put(ground,'0 -30 84 160',glass('diet'),82,'right:2%;bottom:46px');
   // bottle caps across the top
   const row=put(back,'0 0 100 44','',100,'left:0;top:0').firstChild,hang=()=>{const w=innerWidth,n=Math.max(5,Math.round(w/64));let h=L('M0 4H'+w,'#fff1d6',2);
    for(let i=0;i<n;i++){const x=(i+.5)*w/n;h+=L('M'+x+' 4V12','#fff1d6',2)+cap2(x,25,13,i%2?'diet':'reg')}row.setAttribute('viewBox','0 0 '+w+' 44');row.parentNode.style.width=w+'px';row.style.height='44px';row.innerHTML=h};
   hang();addEventListener('resize',hang);document.documentElement.classList.add('strung')},
  waffle({put,back,ground}){
   css(cab('#ffe14a','#f0b400','#a86a00','#1a1a1a','#ffd400aa')+'.cab h2{color:#1a1a1a;text-shadow:none}.stars{opacity:.3}.sun{display:none}.floor{height:36vh;-webkit-mask:none;mask:none;background:repeating-conic-gradient(#c9a27a 0 25%,#8a3a26 0 50%) 50% 0/110px 80px}html #ground{fill:#3a1a12}.sky{filter:drop-shadow(0 0 4px #ffd400) drop-shadow(0 0 12px #ffd40055)!important}#flaps b{background:#ffd400;color:#1a1a1a}');
   put(back,'0 0 400 222',diner,450,'left:1%;bottom:27vh');
   const sign=R(150,60,20,300,'#8f979f')+R(4,32,312,46,'#1a1a1a','rx="6"')+house(8.400,43,23)+R(74,84,172,36,'#d8222f','rx="5" stroke="#fff" stroke-width="3"')+T(160,109,19,'OPEN 24 HRS');
   put(back,'0 0 320 360',sign,370,'right:4%;bottom:20vh');
   // across the top: the name in the middle, waffles the rest of the way
   const row=put(back,'0 0 100 50','',100,'left:0;top:0').firstChild,hang=()=>{const w=innerWidth,s=w<=600?20:30,n=houseW(s),x0=(w-n)/2,k=Math.floor(x0/(s*1.600)),gap=(x0-k*s)/(k+.5);let h=L('M0 4H'+w,'#c9ced6',2);
    for(let i=0;i<k;i++){const d=gap+s/2+i*(s+gap);for(const x of[x0-d,x0+n+d])h+=L('M'+x+' 4V12','#c9ced6',2)+G('translate('+x+' '+(8+s/2)+') scale('+s/100+') translate(-60 -54)',pie)}
    row.setAttribute('viewBox','0 0 '+w+' 50');row.parentNode.style.width=w+'px';row.style.height='50px';row.innerHTML=h+house(x0,8,s)};
   hang();addEventListener('resize',hang);document.documentElement.classList.add('strung');
   for(const x of[4,12,20,28])put(ground,'0 -4 60 94',stool,76,'left:'+x+'%;bottom:56px');
   put(ground,'0 0 120 92',waffle,190,'right:15%;bottom:48px');put(ground,'0 -40 96 122',mug,100,'right:5%;bottom:52px')}
 };
 const flyWaffle=[130,'0 0 120 92',waffle], tram=[170,'0 0 170 60',schoolBus[1]];
 const flyWedge=[170,'0 0 150 64',wedge(true)];
 const carpet=[190,'-24 -52 230 128',rug+'§84,30,.36,auto§'+G('translate(120 -18) scale(.3)',drink)];
 // kitchen TV: a prop for each bottom corner, [viewBox, art]
 const PROPS={soda:[['-4 -4 134 180',bottle('reg')+G('translate(66 0)',bottle('diet'))],['0 -32 170 164',G('translate(0 14)',can('reg'))+G('translate(84 0)',glass('diet'))]],park:[['-2 -2 212 166',crowd('moose','raccoon')],['-2 -2 280 166',crowd('goat','owl')+G('translate(212 4)',busStop)]],waffle:[['0 0 120 92',waffle],['0 -40 96 122',mug]],tower:[['0 -10 300 320',tower()],['0 0 310 160',circuits()]],hover:[['0 0 150 64',wedge(true)],['-66 -14 132 36',board(0,0,1)]],lanes:[['-34 -56 150 112',pin(0,0,1,-8)+pin(40,0,1,4)+ball(86,22,28,'#24407a')],['0 -4 72 86',drink]],dream:[['-34 -56 150 112',pin(0,0,1,-6)+ball(66,14,36,'#24407a')],['60 -20 118 66',horns]]};
 return{T:T4,HEROES,WEAR,scene,PROPS,bolt,
  STREET:{soda:[sodaTruck],park:[schoolBus],waffle:[pickup],tower:[timecar],hover:[timecar],lanes:[sedan,roller],dream:[roller,sedan]},SKY:{soda:rocket,park:tram,waffle:flyWaffle,tower:flyWedge,hover:flyWedge,lanes:carpet,dream:carpet}}
})();
if(typeof window!=='undefined')window.MOVIES=MOVIES;else globalThis.MOVIES=MOVIES;
