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
 // the stainless wedge. Road at y=56, 150 wide, facing right
 const wedge=(fly)=>P('M4 45L7 30L36 26L58 12L90 11L116 27L143 35L147 46L138 49H10Z','#c3cad3','stroke="#f4f7fa" stroke-width="1.500"')+P('M4 45L6 38H144L147 46L138 49H10Z','#7f8892')+P('M62 15L88 14L108 27H46Z','#1a2433')+L('M78 14V46','#7f8892',1.500)+L('M7 37H144','#22272e',2.500)
  +P('M6 30L10 16L30 15L36 26Z','#3a4048','stroke="#9aa3ad"')+L('M12 20H30M11 25H32','#ff8a1f',2)+L('M34 27L56 13L90 12L115 28L142 36','#5fdcff',2.500,'class="twinkle"')+R(139,37,6,4,'#fff6c4')+R(4,37,4,5,'#ff2a2a')
  +(fly?[34,116].map(x=>E(x,53,17,5,'#2a3038','stroke="#9aa3ad" stroke-width="2"')+E(x,58,14,3,'#5fdcff','class="twinkle"')).join(''):[34,116].map(x=>C(x,47,9,'#14171c','stroke="#9aa3ad" stroke-width="2"')+C(x,47,4,'#c3cad3')).join(''));
 const timecar=[190,G('translate(38 0)',wedge()+C(82,21,5,PINK)+P('M86 20l7 3-7 2Z','#222'))+[0,1,2,3,4].map(i=>flame(38-i*11,57,.62-i*.07)+flame(33-i*10,54,.42-i*.05)).join('')];
 const sedan=[160,P('M4 44L6 32L38 29L52 15H98L114 29L152 33L156 45Z','#7f8a4a','stroke="#d8d9a8" stroke-width="1.500"')+P('M56 18H74V29H44ZM78 18H96L107 29H78Z','#1a2433')+P('M20 36l16-2 6 8-14 3ZM112 38l18-1-4 7Z','#8a4a24')+R(150,35,5,5,'#fff6c4')+R(4,35,4,5,'#d8321f')+L('M8 41H154','#d8d9a8',1.500)+[36,122].map(x=>C(x,47,9,'#14171c','stroke="#b9b9a0" stroke-width="2"')+C(x,47,4,'#b9b9a0')).join('')+C(88,23,5,PINK)+P('M92 22l7 3-7 2Z','#222')];
 const roller=[120,ball(96,40,16,'#e2572b')+[0,1,2].map(i=>pin(58-i*20,40+(i%2)*3,.3,-20+i*26)).join('')];

 // paper-cutout town: flat shapes, each with a hard offset shadow
 const cut=(d,f)=>P(d,'#0003','transform="translate(3 4)"')+P(d,f);
 const pine=cut('M44 128H56V148H44Z','#6b4526')+cut('M50 60L92 130H8Z','#1f6b3f')+cut('M50 30L82 88H18Z','#26804b')+cut('M50 0L72 48H28Z','#2f9558')+P('M50 0L60 22L54 18L49 25L44 18L39 24Z','#fff')+P('M26 74L18 88H36L30 80ZM74 74L82 88H64L70 80Z','#fff');
 const paperHouse=(wall,roof,door)=>cut('M14 60H146V140H14Z',wall)+cut('M4 64L80 14L156 64Z',roof)+P('M80 14L118 39L104 36L92 42L80 32L66 42L56 36L42 39Z','#fff')+P('M66 92H94V140H66Z',door)+C(88,118,2.500,'#ffd54a')+[[26,82],[108,82]].map(([x,y])=>R(x,y,28,26,'#ffe9a0','stroke="#5a3a22" stroke-width="4"')+L('M'+(x+14)+' '+y+'v26M'+x+' '+(y+13)+'h28','#5a3a22',2.500)).join('');
 const busStop=cut('M26 40H34V150H26Z','#8a8f96')+cut('M4 4H56V44H4Z','#f4c430')+T(30,22,13,'BUS','#1d1d1d')+T(30,37,13,'STOP','#1d1d1d');
 const peaks=cut('M0 200L120 40L210 150L330 10L470 170L560 80L700 200Z','#8fa7c4')+P('M120 40L156 84L134 76L118 92L104 76L88 83ZM330 10L382 70L352 58L332 78L310 56L284 65ZM560 80L596 112L574 106L558 118L544 104L532 108Z','#fff');
 const schoolBus=[170,P('M4 48V14Q4 8 10 8H124L132 24L160 28Q166 30 166 38V48Z','#f4b81f','stroke="#1d1d1d" stroke-width="2"')+[12,38,64,90].map(x=>R(x,14,21,14,'#cfe9ff','stroke="#1d1d1d" stroke-width="1.500"')+C(x+10,22,5,PINK)).join('')+P('M116 14H123L129 27H116Z','#cfe9ff')+L('M6 34H162M6 40H162','#1d1d1d',2)+[34,132].map(x=>C(x,48,8,'#1d1d1d')+C(x,48,3,'#b9b9b9')).join('')];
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
 const can=k=>{const[c,m,d,t,t2]=COLA[k];return P('M8 12L14 4H56L62 12V104L56 112H14L8 104Z',c)+E(35,5,21,4,'#dfe5ec','stroke="#9aa3ad" stroke-width="1.500"')+R(28,3,10,3,'#9aa3ad','rx="1.500"')+P('M8 34L62 22V74L8 86Z',m)+G('rotate(-12 35 56)','<g class="txt" data-x="35">'+T(35,53,15.500,t,d)+T(35,69,15.500,t2,d)+'</g>')+[[18,96,4],[30,100,2.500],[46,92,5],[54,101,2.500],[20,22,3],[48,14,2]].map(([x,y,r])=>C(x,y,r,m,'opacity=".75"')).join('')+R(12,12,5,92,'#fff','opacity=".35"')+R(54,12,7,92,'#000','opacity=".14"')};
 // a stubby straight-sided bottle, 60x170
 const bottle=k=>{const[c,m,d,t,t2]=COLA[k];return R(20,0,20,9,c,'rx="2" stroke="#0003"')+P('M22 9H38V44L54 66V162Q54 168 48 168H12Q6 168 6 162V66L22 44Z',k==='diet'?'#8a5a6a':'#3a1710')+P('M22 30H38V44L54 66V76H6V66L22 44Z','#ffffff22')+R(6,84,48,50,c)+R(6,88,48,42,m)+T(30,107,12.500,t,d)+T(30,123,12.500,t2,d)+L('M12 72V158','#fff',4,'opacity=".4"')+[[22,60,2],[36,72,3],[24,148,3],[40,154,2],[34,144,2]].map(([x,y,r])=>C(x,y,r,'#fff','opacity=".5"')).join('')};
 const glass=k=>{const[c,m,d]=COLA[k];return L('M62-22L52 20L40 84',c,7)+L('M62-22L78-26',c,7)+P('M6 14H70L60 122H16Z','#ffffff40','stroke="#fff" stroke-width="3"')+P('M8.500 32H67.500L59 119H17Z',k==='diet'?'#7a4454':'#43190f')+P('M8 34Q12 20 24 26Q32 16 42 26Q56 18 68 34Z','#f3dcb8')+[[20,42,12],[42,48,-14],[28,64,20]].map(([x,y,a])=>R(x,y,15,15,'#ffffff66','rx="3" transform="rotate('+a+' '+x+' '+y+')"')).join('')+[[26,98],[38,88],[46,104],[34,110],[52,78]].map(([x,y])=>C(x,y,2.500,'#ffffffa0')).join('')+R(18,122,40,6,'#ffffff90','rx="3"')};
 const cap2=(x,y,r,k)=>G('translate('+x+' '+y+')',Array.from({length:14},(_,i)=>C((Math.cos(i*.4488)*r).toFixed(1),(Math.sin(i*.4488)*r).toFixed(1),(r*.2).toFixed(1),COLA[k][0])).join('')+C(0,0,r,COLA[k][0])+C(0,0,r*.72,COLA[k][1])+T(0,r*.36,r,'F',COLA[k][2]));
 const taps=R(0,96,300,126,'#5a2a1c')+Array.from({length:10},(_,i)=>R(i*30+4,108,22,106,'#6e3624','rx="3"')).join('')+R(-8,86,316,14,'#fff1d6','rx="4" stroke="#4a1f14" stroke-width="2"')+['reg','diet'].map((k,i)=>G('translate('+(24+i*138)+' 0)',R(0,-22,114,72,COLA[k][0],'rx="16" stroke="#dfe5ec" stroke-width="5"')+T(57,6,20,COLA[k][3],COLA[k][2])+T(57,30,20,COLA[k][4],COLA[k][2])+[30,84].map(x=>R(x-5,50,10,16,'#c3cad3')+C(x,50,7,'#dfe5ec')).join('')+R(6,70,102,16,'#dfe5ec','rx="4"'))).join('');
 const sodaSign=R(140,96,20,250,'#8f979f')+P('M20 20H280L300 58L280 96H20L0 58Z','#4a1f14','stroke="#ff7a1f" stroke-width="5"')+T(150,54,34,'FLOCK COLA','#fff1d6')+T(150,82,18,'REGULAR OR DIET','#7fe0c8')+C(28,58,6,'#ff7a1f','class="twinkle"')+C(272,58,6,'#7fe0c8','class="twinkle"');
 const sodaTruck=[170,P('M4 46V10H112V46Z','#ff7a1f','stroke="#fff1d6" stroke-width="2"')+P('M58 10H112V46H46Z','#7fe0c8')+T(31,33,13,'FLOCK','#4a1f14')+T(84,33,13,'DIET','#6a3fa0')+P('M114 46V18H138L152 32H162V46Z','#fff1d6','stroke="#4a1f14" stroke-width="1.500"')+P('M120 22H136L146 33H120Z','#1a2433')+C(130,28,4.500,PINK)+[30,92,142].map(x=>C(x,47,9,'#14171c','stroke="#c3cad3" stroke-width="2"')+C(x,47,3,'#c3cad3')).join('')];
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
 const paperHat=G('rotate(-6 119 34)',P('M82 36L88 -2Q119 -16 150 -2L156 36Q119 28 82 36Z','#fff','stroke="#c3cad3" stroke-width="3"')+P('M85 8H153L156 34Q119 26 82 34Z','#1a1a1a')+'<g class="txt" data-x="118.900">'+mini(87.500,8.500,'WAFFLE')+mini(92.800,19,'HOUSE')+'</g>');
 const capHat=P('M94 38Q92 4 120 3Q147 4 145 36Z','#1a1a1a')+P('M140 27Q172 26 177 39Q158 36 142 39Z','#1a1a1a','stroke="#ffd400" stroke-width="2"')+C(119,3,3,'#ffd400')+tile(108,11,21,'W');
 const serverSuit=E(116,170,62,49,'#ffd400','stroke="#1a1a1a" stroke-width="4"')+P('M92 150H146V206Q118 214 92 204Z','#fff')+L('M92 150H146','#1a1a1a',4);
 const diner=R(6,70,388,150,'#8a3a26')+Array.from({length:7},(_,i)=>L('M6 '+(178+i*7)+'H394','#6e2b1b',1.500)).join('')+R(0,56,400,18,'#ffd400','stroke="#1a1a1a" stroke-width="2"')+R(20,84,250,82,'#fff3c4','stroke="#c3cad3" stroke-width="5"')+[82,145,207].map(x=>L('M'+x+' 84V166','#c3cad3',5)).join('')+[50,113,176,238].map(x=>L('M'+x+' 84V98','#1a1a1a',2)+C(x,105,9,'#ffb52e')).join('')+[60,140,220].map(x=>C(x+6,138,8,PINK)+E(x,158,16,10,PINK)+P('M'+(x+12)+' 135l10 4-10 4Z','#222')).join('')+R(292,88,74,132,'#fff3c4','stroke="#c3cad3" stroke-width="6"')+L('M329 88V220','#c3cad3',4)+T(329,80,0,'')+L('M120 56V30M280 56V30','#8f979f',6)+house(30,2,26);
 const pickup=[150,P('M4 46V28H70V46Z','#d8222f','stroke="#fff" stroke-width="1.500"')+P('M72 46V12H102L116 27L144 31V46Z','#d8222f','stroke="#fff" stroke-width="1.500"')+P('M80 17H100L111 28H80Z','#1a2433')+C(92,24,5,PINK)+G('translate(12 2) scale(.42)',waffle)+[30,118].map(x=>C(x,47,9,'#14171c','stroke="#c3cad3" stroke-width="2"')+C(x,47,3,'#c3cad3')).join('')];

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
 const hero={
  marty:L(NECK,'#6f93bd',23)+vest('#e2502b','#a8331a')+P('M92 124L112 150L138 122L128 112L112 126L98 112Z','#6f93bd','stroke="#48688f" stroke-width="3"')+face+P('M98 46Q92 18 118 16Q146 16 140 38Q128 28 116 34Q106 34 98 46Z','#6b4022')+L('M150 150L178 176','#17171c',9)+R(158,166,34,20,'#17171c','rx="4" transform="rotate(20 175 176)"')+C(190,182,7,'#5fdcff'),
  doc:coat('#f6f8fb','#c3ccdd')+P('M98 128L116 170L138 128Z','#e2502b')+L('M116 170V216','#c3ccdd',4)+trefoil(84,178,17)+R(136,176,26,20,'#e3e8f0','stroke="#c3ccdd" stroke-width="2.500"')+L('M142 180V170M149 180V166','#d8321f',4)+C(118,50,17,PINK)+beak+wildHair+goggles,
  future:L(NECK,'#c9343d',23)+E(116,170,62,49,'#c9343d')+P('M60 158Q116 180 172 158V186Q116 208 60 186Z','#3b4252')+L('M126 122V218','#e8eaf0',5)+face+P('M94 36Q96 6 120 6Q146 8 144 36Z','#e24fb0')+P('M106 9Q120 4 128 8L122 36H98Z','#5fdcff','opacity=".8"')+P('M130 8Q144 14 144 36H128Z','#ffb52e','opacity=".85"')+P('M140 28Q168 26 172 38L142 40Z','#8a4fe0')+board(108,306,1.050),
  dude:cardigan+C(118,50,17,PINK)+longHair+beak+goatee+shades('#7a4a1acc')+L('M150 156L172 150','#cbb592',15)+G('translate(162 112) scale(.62)',drink),
  walter:L(NECK,'#6a4a86',23)+E(116,170,62,49,'#6a4a86')+P('M60 150Q74 124 104 124L112 216Q70 214 58 184ZM136 126Q170 134 176 166Q174 204 124 218Z','#b8a878','stroke="#7a6c44" stroke-width="3"')+R(70,166,26,22,'#a39363','stroke="#7a6c44" stroke-width="2.500"')+R(140,166,26,22,'#a39363','stroke="#7a6c44" stroke-width="2.500"')+C(118,50,17,PINK)+P('M104 58Q106 86 128 86Q148 82 142 64Q130 72 104 58Z','#7a5a3c')+beak+P('M98 40V20H140V40Q120 30 98 40Z','#6b4c30')+shades('#ffd54acc')+ball(48,190,28,'#24407a'),
  purple:coat('#8a3fb0','#e7c6ff')+L('M126 122V218','#e7c6ff',5)+L('M64 146Q92 166 120 158','#e7c6ff',5)+T(150,180,24,'★','#ffe08a')+face+P('M96 42Q96 14 120 12Q144 14 142 38Q120 30 96 42Z','#2a1c16')+L('M98 34Q120 22 142 32M102 24Q120 14 138 22M108 40L114 14M124 34L126 13','#ffffffa0',1.800)+ball(44,196,28,'#d8321f'),
  valkyrie:L(NECK,'#d9a53a',21)+E(116,170,62,49,'#d9a53a')+ball(94,166,25,'#2a2a34','#ffffff88')+ball(142,166,25,'#2a2a34','#ffffff88')+L('M60 200Q116 224 172 200','#8a5f14',8)+face+braids+horns+L('M176 236L192 34','#8a5a2a',6)+P('M192 40L182 26L196-8L206 28Z','#d5dcea','stroke="#8b96ad" stroke-width="2"'),
  pinsuit:P('M96 26Q118 4 142 26Q150 62 132 88Q182 130 178 184Q170 232 116 234Q62 232 54 184Q54 130 92 92Q78 60 96 26Z','#fffaf0','stroke="#cfc4b0" stroke-width="4"')+L('M94 84Q114 96 132 82M88 98Q112 110 140 96','#d8321f',8)+C(114,48,4.500,'#111')+C(130,49,4,'#111')+beak,
  slicker:L(NECK,'#e0a030',25)+E(116,172,64,52,'#e0a030')+L('M126 124V222','#a87418',5)+[146,170,194].map(y=>C(138,y,4.500,'#fff1c4')).join('')+face+slickerHat,
  plaidcoat:coat('#2f8f8a','#1d5f5c')+L('M66 140V200M92 126V216M144 128V212M64 158H170M58 186H174','#f3e2b0',4)+face+trapper,
  scarf:coat('#c2568a','#8a3560')+face+muffs+L('M88 116Q108 132 132 112','#ffe9a0',15)+L('M92 122L82 168','#ffe9a0',14)+L('M100 118L98 128M114 119L114 130M88 138L78 136M86 152L76 150','#6a3fa0',5),
  cook:coat('#ffffff','#c3cad3')+P('M82 140H152V220Q116 232 82 218Z','#1a1a1a')+L('M88 142L100 118M146 142L132 118','#1a1a1a',6)+tile(104,160,26,'W')+face+paperHat+G('translate(160 116) rotate(20)',L('M0 0V44','#8f979f',5)+R(-11,-28,22,30,'#c3cad3','rx="3"')),
  wafflesuit:L(NECK,'#eeb04e',21)+G('translate(38 94) scale(1.300 1.420)',waffle)+face+paperHat,
  server:serverSuit+face+capHat,
  colasuit:strapCan('reg')+face+straw('#ff7a1f'),
  dietsuit:strapCan('diet')+face+straw('#6a3fa0'),
  jerk:coat('#ffffff','#d9c7a8')+P('M86 146H148V218Q116 230 86 216Z','#ff7a1f')+P('M92 118L112 128L92 138ZM132 116L112 128L134 138Z','#6a3fa0')+face+jerkHat+G('translate(148 92) scale(.6)',glass('diet'))
 };
 const HEROES={soda:['colasuit','dietsuit','jerk'],park:['slicker','plaidcoat','scarf'],waffle:['cook','wafflesuit','server'],tower:['doc','marty'],hover:['future','doc'],lanes:['dude','walter','purple'],dream:['valkyrie','pinsuit']};
 // light costume pieces: hat moves with the head, suit sits on the body
 const K={
  vest:{suit:vest('#e2502b','#a8331a')+P('M84 128L112 156L142 126L130 114L112 128L94 114Z','#6f93bd','stroke="#48688f" stroke-width="3"')+P('M58 150Q40 176 52 206L72 200Q62 178 74 158Z','#6f93bd','stroke="#48688f" stroke-width="3"'),hat:P('M98 46Q92 18 118 16Q146 16 140 38Q128 28 116 34Q106 34 98 46Z','#6b4022')},
  doc:{suit:E(116,170,62,49,'#f6f8fb')+trefoil(92,172,16)+L('M126 122V218','#c3ccdd',4),hat:wildHair+goggles},
  cap:{hat:P('M96 38Q98 8 120 8Q144 10 142 38Z','#e24fb0')+P('M106 11Q118 6 127 10L122 38H100Z','#5fdcff','opacity=".8"')+P('M139 30Q164 28 168 40L141 42Z','#8a4fe0')},
  board:{suit:board(108,306,1.050),hat:P('M96 38Q98 8 120 8Q144 10 142 38Z','#2ad0e0')+P('M139 30Q164 28 168 40L141 42Z','#ffb52e')},
  dude:{suit:cardigan.replace(L(NECK,'#cbb592',23),''),hat:longHair+goatee+shades('#7a4a1acc')},
  shades:{hat:shades('#ffd54acc')+P('M98 40V22H140V40Q120 30 98 40Z','#6b4c30')},
  bowlshirt:{suit:E(116,170,62,49,'#1f9a94')+P('M88 124Q112 118 128 122L120 219Q100 218 88 212Z','#fff1d6')+burst(150,166,20,'#ff8a3c','#fff1d6')},
  net:{suit:E(116,170,62,49,'#8a3fb0')+L('M126 122V218','#e7c6ff',5),hat:P('M96 42Q96 14 120 12Q144 14 142 38Q120 30 96 42Z','#2a1c16')+L('M98 34Q120 22 142 32M102 24Q120 14 138 22','#ffffffa0',1.800)},
  slicker:{suit:E(116,170,62,49,'#e0a030')+L('M126 122V218','#a87418',5),hat:slickerHat},
  scarf:{suit:E(116,170,62,49,'#c2568a')+L('M72 134Q100 152 130 128','#ffe9a0',13)+L('M88 142L82 184','#ffe9a0',12),hat:muffs},
  plaid:{suit:E(116,170,62,49,'#2f8f8a')+L('M66 140V200M92 126V216M144 128V212M64 158H170M58 186H174','#f3e2b0',4),hat:trapper},
  mayor:{suit:E(116,170,62,49,'#8a5f3c')+L('M78 132L160 206','#6a3fa0',14)+C(154,200,7,'#ffd54a'),hat:P('M98 32V8Q120-2 142 8V32Z','#2b3040')+R(88,30,64,7,'#2b3040','rx="3"')+R(98,23,44,6,'#e0a030')},
  cola:{suit:strapCan('reg'),hat:straw('#ff7a1f')},
  diet:{suit:strapCan('diet'),hat:straw('#6a3fa0')},
  jerk:{suit:E(116,170,62,49,'#fff')+P('M86 146H148V214Q116 224 86 212Z','#ff7a1f')+P('M92 118L112 128L92 138ZM132 116L112 128L134 138Z','#6a3fa0'),hat:jerkHat},
  cook:{suit:E(116,170,62,49,'#fff')+P('M84 138H152V216Q116 226 84 212Z','#1a1a1a')+tile(106,162,24,'W'),hat:paperHat},
  server:{suit:serverSuit,hat:capHat},
  waffle:{suit:G('translate(44 98) scale(1.200 1.340)',waffle),hat:paperHat},
  horns:{hat:horns},
  ball:{suit:ball(116,176,52,'#24407a')}
 };
 const kit=(...n)=>n.map(k=>({hat:K[k].hat||'',suit:K[k].suit||''}));

 // ---- slot symbols (62x62) ----
 const symbols={mpine:G('translate(10 2) scale(.4)',pine),mmoose:G('translate(4 1) scale(.54)',TOWN.moose.replace(/^.*?(?=<path d="M30 40L8)/,'')),mcola:G('translate(13 1) scale(.53)',can('reg')),mdiet:G('translate(13 1) scale(.53)',can('diet')),mcap:cap2(31,31,24,'reg'),mbus:G('translate(9 1) scale(.72)',R(26,40,8,44,'#8a8f96')+R(4,4,52,40,'#f4c430','stroke="#1d1d1d" stroke-width="3"')+T(30,22,13,'BUS','#1d1d1d')+T(30,37,13,'STOP','#1d1d1d')),mwaffle:G('translate(3 5) scale(.47)',waffle),mmug:G('translate(8 20) scale(.5)',mug),mtile:tile(7,7,48,'W'),mclock:C(31,31,24,'#fff3cf','stroke="#2c3447" stroke-width="5"')+L('M31 31L20 24M31 31L38 15','#1b2130',4),mbolt:P('M36 4L12 34H27L22 58L50 25H34Z','#ffd54a','stroke="#1f6fd0" stroke-width="3" stroke-linejoin="round"'),mboard:G('translate(31 32) rotate(-14) scale(.46)',board(0,0,1)),mflux:G('translate(5 0) scale(.52)',flux),mpin:pin(31,31,.52),mball:ball(31,31,24,'#24407a'),mdrink:G('translate(4 2) scale(.72)',drink),mhelm:G('translate(-55 12) scale(.72)',horns)};

 const T4={
  tower:{name:'Clock tower night',greeting:'Great Scott!',costumes:kit('doc','vest','vest','doc'),share:1,colors:['#5fdcff','#ffffff','#ff8a1f'],iris:'#5fdcff',bulbs:['#ff4a2f','#4dff6a','#ffb52e'],strings:false,
   sky:'linear-gradient(#050a16 0,#0d1b33 38%,#1c3550 70%,#2c4a5e 100%)',sign:'10:04 PM',ads:['SAVE THE FLAMINGO TOWER','YOU’RE LATE. OR EARLY.'],symbols:['mclock','mbolt','mflux'],top:'hill',bolts:true},
  hover:{name:'Hoverboard sunset',greeting:'Where we’re going...',costumes:kit('board','cap','board','cap'),share:1,colors:['#ff4fb0','#5ff6ff','#ffe14a'],iris:'#ff4fb0',bulbs:['#ff4fb0','#5ff6ff','#ffe14a'],strings:false,
   sky:'linear-gradient(#123a5c 0,#2a7a94 30%,#f08a5a 66%,#ffc66a 100%)',sign:'THE FUTURE',ads:['NO ROADS. ALSO NOTHING.','HOVER CONVERSIONS: $0'],symbols:['mboard','mflux','mclock'],top:'neon'},
  lanes:{name:'Bowling alley',greeting:'The flock abides',costumes:kit('dude','bowlshirt','shades','net','bowlshirt'),share:1,colors:['#ff8a3c','#fff1d6','#1fb5ad'],iris:'#ff8a3c',bulbs:['#ff8a3c','#fff1d6','#1fb5ad'],strings:false,
   sky:'linear-gradient(#0b3b41 0,#12636a 42%,#1b7f82 62%,#5a3419 62.200%,#7a4a24 100%)',sign:'LANES',ads:['THE FLOCK ABIDES','THAT RUG REALLY TIED THE STRIP TOGETHER'],symbols:['mpin','mball','mdrink'],top:'googie'},
  dream:{name:'Dream sequence',greeting:'Just dropped in',costumes:kit('horns','ball','horns','net'),share:1,colors:['#ffd54a','#ffffff','#d8321f'],iris:'#d8321f',bulbs:['#ffd54a','#ffffff','#ffd54a'],strings:false,
   sky:'linear-gradient(#020208 0,#0a0a1e 60%,#1a1030 100%)',sign:'IS DREAMING',ads:['JUST DROPPED IN','WHAT CONDITION? NOTHING CONDITION'],symbols:['mhelm','mpin','mball'],weather:'sparkle',top:'pins'},
  park:{name:'Paper mountain town',greeting:'Snow day!',costumes:kit('scarf','plaid','slicker','mayor','scarf'),share:1,colors:['#c2568a','#2f8f8a','#e0a030'],iris:'#2f8f8a',bulbs:['#c2568a','#e0a030','#6a3fa0'],strings:false,weather:'snow',
   sky:'linear-gradient(#5f9fd8 0,#8fc4ea 45%,#cfe6f5 75%,#eef6fb 100%)',sign:'SNOW DAY',ads:['RE-ELECT MAYOR MOOSE. OR DON’T.','POPULATION: MOSTLY FLAMINGOS'],symbols:['mmoose','mpine','mbus'],top:'poms'},
  soda:{name:'Soda fountain',greeting:'Regular or diet?',costumes:kit('cola','diet','jerk','cola','diet'),share:1,colors:['#ff7a1f','#fff1d6','#7fe0c8'],iris:'#ff7a1f',bulbs:['#ff7a1f','#fff1d6','#7fe0c8'],strings:false,weather:'bubbles',
   sky:'linear-gradient(#2a0f1e 0,#5a1f2a 40%,#b8502a 72%,#ffb066 100%)',sign:'ICE COLD',ads:['FLOCK COLA: NOW WITH NOTHING','DIET FLOCK: EVEN LESS'],symbols:['mcola','mdiet','mcap'],top:'caps'},
  waffle:{name:'All-night diner',greeting:'Order up!',costumes:kit('cook','server','waffle','cook','server'),share:1,colors:['#ffd400','#ffffff','#d8222f'],iris:'#ffb52e',bulbs:['#ffd400','#fff3c4','#ffd400'],strings:false,
   sky:'linear-gradient(#0d1430 0,#1c2550 45%,#5a3a2a 75%,#a8642a 100%)',sign:'OPEN 24 HRS',ads:['SCATTERED, SMOTHERED AND PINK','OPEN ALL NIGHT. SERVING NOTHING.'],symbols:['mwaffle','mmug','mtile'],top:'waffles'}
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
   css(cab('#dfe5ec','#8f979f','#4c535b','#5fdcff','#5fdcffaa')+'.cab h2{color:#8a1414;text-shadow:none}.sun{display:none}.floor{height:30vh;background:linear-gradient(90deg,transparent 45%,#ff6a1f 45.100%,#ffd54a 46%,#ff6a1f 46.900%,transparent 47% 53%,#ff6a1f 53.100%,#ffd54a 54%,#ff6a1f 54.900%,transparent 55%),repeating-linear-gradient(90deg,#5fdcff33 0 2px,transparent 2px 70px)}html #ground{fill:#1b2430}#flaps b{background:#0b0c0e;color:#ff4a2f;text-shadow:0 0 5px #ff4a2f}.stars{opacity:.12}.walker svg{filter:drop-shadow(0 0 7px #5fdcff88)}');
   put(back,'-10 -150 320 460',tower(true),400,'left:1.500%;bottom:50px');
   clock(put(ground,'0 0 310 160',present(circuits()),310,'right:2%;bottom:52px'));
   put(ground,'0 0 120 150',flyer,92,'left:29%;bottom:54px');
   for(const x of[230,640,1120,1560])skyArt('<g opacity=".85">'+bolt('M'+x+' -8l-16 30 14 5-26 42 10 4-16 34')+'</g>');
   for(const[x,s]of[[37.500,1],[39.500,.7],[59,.7],[61,1]])put(ground,'-20 -45 40 46',flame(0,0,1),54*s,'left:'+x+'%;bottom:'+(60-s*14)+'px')},
  hover({put,back,ground,skyArt}){
   css(cab('#ff8ad0','#d0358f','#5a2a8a','#5ff6ff','#5ff6ffaa')+'.sun{opacity:.95!important;background:repeating-linear-gradient(#fff0a8 0 14px,#ff7a4a 14px 24px)}.stars{opacity:.08}html #ground{fill:#5a2a6a}.floor{filter:hue-rotate(-20deg) brightness(1.300)}.walker svg{filter:drop-shadow(0 0 6px #7a1f5a88)}');
   put(back,'40 20 270 340',holo,320,'right:1%;top:27vh');
   const lane=(y,n,s,o)=>Array.from({length:n},(_,i)=>'<g transform="translate('+(60+i*1780/n+y)+' '+y+') scale('+s+')" opacity="'+o+'">'+wedge(true)+'</g>').join('');
   skyArt(lane(14,6,.42,.95)+lane(52,8,.3,.8)+L('M0 40H1780M0 72H1780','#5ff6ff',2,'stroke-dasharray="2 26" opacity=".8"'));
   put(ground,'0 0 150 64',wedge(true),260,'left:3%;bottom:74px','swing');
   put(ground,'-64 -12 128 34',board(0,0,1),150,'right:22%;bottom:62px');clock(put(ground,'0 0 310 160',present(circuits()),230,'right:2%;bottom:52px'))},
  lanes({put,back,ground,skyArt}){
   const planks='repeating-linear-gradient(90deg,#d99a55 0 38px,#c98743 38px 40px,#e0a663 40px 78px,#c98743 78px 80px)';
   css(cab('#ffb45e','#e2702b','#8a3512','#fff1d6','#ff8a3caa')+'.stars{opacity:0}.sun{display:none}.floor{height:52vh;-webkit-mask:none;mask:none;left:-10%;right:-10%;background:linear-gradient(90deg,#4a2712 0 24%,#2a160b 24% 26%,transparent 26% 74%,#2a160b 74% 76%,#4a2712 76%),linear-gradient(#0004,transparent 30%),'+planks+'}html #ground{fill:#5a3419}.sky{filter:drop-shadow(0 0 4px #ff8a3c) drop-shadow(0 0 12px #ff8a3c66)!important}.walker svg{filter:drop-shadow(0 3px 5px #0006)}#flaps b{background:#fff1d6;color:#5a3419}');
   for(const[x,y,r,c]of[[5,31,120,'#ff8a3c'],[18,38,70,'#fff1d6'],[27,28,96,'#ffd07a'],[70,30,84,'#fff1d6'],[80,40,120,'#ff8a3c'],[93,29,80,'#ffd07a']])put(back,'-52 -52 104 104',burst(0,0,50,c,'#0b3b41'),r,'left:'+x+'%;top:'+y+'%');
   const pins=[[-54,0],[-18,0],[18,0],[54,0],[-36,12],[0,12],[36,12],[-18,24],[18,24],[0,36]].map(([x,y])=>pin(x*1.500,y,.8+y*.006)).join('');
   put(back,'-110 -50 220 140',pins,250,'left:26%;bottom:15vh');put(back,'-110 -50 220 140',pins,250,'right:26%;bottom:15vh');
   put(ground,'-24 -4 228 76',rug,300,'left:2%;bottom:46px');put(ground,'0 -4 72 86',drink,84,'left:23%;bottom:54px');
   put(ground,'0 0 170 70',ball(32,36,30,'#24407a')+ball(136,36,30,'#d8321f')+ball(84,36,30,'#8a3fb0'),230,'right:2%;bottom:50px')},
  dream({put,back,ground,skyArt}){
   css(cab('#d8321f','#7a1414','#2a0808','#ffd54a','#ffd54aaa')+'.sun{display:none}.stars{opacity:.75}.floor{height:44vh;-webkit-mask:linear-gradient(transparent,#000 22%);mask:linear-gradient(transparent,#000 22%);background:repeating-conic-gradient(#f4f1ea 0 25%,#101018 0 50%) 50% 0/130px 90px}html #ground{fill:#101018}.sky{opacity:.55;filter:drop-shadow(0 0 4px #ffd54a) drop-shadow(0 0 12px #ffd54a55)!important}.walker svg{filter:drop-shadow(0 0 9px #ffd54a88)}#flaps b{background:#17171c;color:#ffd54a}');
   put(back,'0 0 200 200',moon,300,'left:50%;top:15vh;translate:-50% 0','moon');
   put(back,'-4 -4 156 264',rack(),180,'left:1.500%;bottom:15vh');put(back,'-4 -4 156 264',rack(),180,'right:1.500%;bottom:15vh');
   for(const[x,w,b,a]of[[20,120,17,-6],[31,84,24,8],[65,84,24,-8],[73,120,17,6]])put(back,'-30 -56 60 112',pin(0,0,1,a),w,'left:'+x+'%;bottom:'+b+'vh');
   put(ground,'0 0 72 72',ball(36,36,34,'#24407a'),120,'left:15%;bottom:44px');put(ground,'0 0 72 72',ball(36,36,34,'#8a3fb0'),92,'right:17%;bottom:46px')},
  park({put,back,ground}){
   css(cab('#7fc4ea','#2f6fc4','#1f3f8a','#ffffff','#ffffffaa')+'.stars,.sun{display:none}.floor{height:38vh;background:linear-gradient(#ffffff,#dfeaf4);-webkit-mask:none;mask:none;clip-path:ellipse(75% 100% at 50% 100%)}html #ground{fill:#fff}.walker svg{filter:drop-shadow(3px 4px 0 #0003)}.sky{filter:drop-shadow(0 3px 0 #0003)!important}.prop>svg{filter:none}#call{color:#fff}');
   put(back,'0 0 700 200',peaks,820,'left:-6%;bottom:33vh');put(back,'0 0 700 200',peaks,820,'right:-6%;bottom:33vh').firstChild.style.transform='scaleX(-1)';
   put(back,'0 8 164 138',paperHouse('#3f8f5a','#6b3a22','#8a2a22'),230,'left:3%;bottom:24vh');put(back,'0 8 164 138',paperHouse('#c98a4a','#4a5a7a','#2f5f8a'),210,'right:3%;bottom:25vh');
   put(back,'0 8 164 138',paperHouse('#d8a0b4','#5a3a4a','#4a7a5a'),150,'left:22%;bottom:29vh');put(back,'0 8 164 138',paperHouse('#e0c86a','#7a3a2a','#6a3a5a'),150,'right:21%;bottom:29vh');
   for(const[s,x,w,b]of[['left',0,130,46],['left',18,86,90],['left',30,66,120],['right',0,140,46],['right',19,92,84],['right',29,66,124]])put(ground,'0 -2 100 154',pine,w,s+':'+x+'%;bottom:'+b+'px');
   put(ground,'0 0 62 154',busStop,72,'left:12%;bottom:50px');
   css('.sway svg{animation:townsway 3.200s ease-in-out infinite alternate;transform-origin:50% 100%}@keyframes townsway{from{transform:rotate(-2.500deg)}to{transform:rotate(2.500deg)}}@media(prefers-reduced-motion:reduce){.sway svg{animation:none}}');
   // the locals, rocking to keep warm: two by the stop, two across the street
   for(const[k,at]of[['moose','left:18%;bottom:44px'],['raccoon','left:26%;bottom:36px'],['goat','right:21%;bottom:40px'],['owl','right:11%;bottom:46px']])put(ground,'-2 0 116 162',TOWN[k],innerWidth<=600?78:138,innerWidth<=600?at.replace(/bottom:(\d+)/,(_,b)=>'bottom:'+(+b+48)):at,'sway')},
  soda({put,back,ground}){
   css(cab('#ff9a4a','#e2601a','#7a2a10','#fff1d6','#ff7a1faa')+'.stars{opacity:.2}.sun{display:none}.floor{height:34vh;-webkit-mask:none;mask:none;background:repeating-conic-gradient(#fff1d6 0 25%,#7fc9b8 0 50%) 50% 0/110px 80px}html #ground{fill:#4a1f14}.walker svg{filter:drop-shadow(0 0 7px #ff7a1f66)}#flaps b{background:#fff1d6;color:#4a1f14}');
   put(back,'-10 -28 320 252',taps,430,'left:1.500%;bottom:25vh');
   put(back,'-6 14 312 334',sodaSign,340,'right:4%;bottom:20vh');
   put(ground,'0 -2 60 174',bottle('reg'),86,'left:3%;bottom:48px');put(ground,'0 -2 60 174',bottle('diet'),86,'left:10%;bottom:44px');put(ground,'0 -30 84 160',glass('reg'),86,'left:20%;bottom:46px');
   put(ground,'0 0 70 114',can('diet'),96,'right:17%;bottom:46px');put(ground,'0 0 70 114',can('reg'),96,'right:9%;bottom:42px');put(ground,'0 -30 84 160',glass('diet'),82,'right:2%;bottom:46px');
   // bottle caps across the top
   const row=put(back,'0 0 100 44','',100,'left:0;top:0').firstChild,hang=()=>{const w=innerWidth,n=Math.max(5,Math.round(w/64));let h=L('M0 4H'+w,'#fff1d6',2);
    for(let i=0;i<n;i++){const x=(i+.5)*w/n;h+=L('M'+x+' 4V12','#fff1d6',2)+cap2(x,25,13,i%2?'diet':'reg')}row.setAttribute('viewBox','0 0 '+w+' 44');row.parentNode.style.width=w+'px';row.style.height='44px';row.innerHTML=h};
   hang();addEventListener('resize',hang);document.documentElement.classList.add('strung')},
  waffle({put,back,ground}){
   css(cab('#ffe14a','#f0b400','#a86a00','#1a1a1a','#ffd400aa')+'.cab h2{color:#1a1a1a;text-shadow:none}.stars{opacity:.3}.sun{display:none}.floor{height:36vh;-webkit-mask:none;mask:none;background:repeating-conic-gradient(#c9a27a 0 25%,#8a3a26 0 50%) 50% 0/110px 80px}html #ground{fill:#3a1a12}.sky{filter:drop-shadow(0 0 4px #ffd400) drop-shadow(0 0 12px #ffd40055)!important}.walker svg{filter:drop-shadow(0 0 7px #ffd40066)}#flaps b{background:#ffd400;color:#1a1a1a}');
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
 const carpet=[190,'-24 -52 230 128',rug+G('translate(48 -38) scale(.36)',hero.dude)];
 // kitchen TV: a prop for each bottom corner, [viewBox, art]
 const PROPS={soda:[['-4 -4 134 180',bottle('reg')+G('translate(66 0)',bottle('diet'))],['0 -32 170 164',G('translate(0 14)',can('reg'))+G('translate(84 0)',glass('diet'))]],park:[['-2 -2 212 166',crowd('moose','raccoon')],['-2 -2 280 166',crowd('goat','owl')+G('translate(212 4)',busStop)]],waffle:[['0 0 120 92',waffle],['0 -40 96 122',mug]],tower:[['0 -10 300 320',tower()],['0 0 310 160',circuits()]],hover:[['0 0 150 64',wedge(true)],['-66 -14 132 36',board(0,0,1)]],lanes:[['-34 -56 150 112',pin(0,0,1,-8)+pin(40,0,1,4)+ball(86,22,28,'#24407a')],['0 -4 72 86',drink]],dream:[['-34 -56 150 112',pin(0,0,1,-6)+ball(66,14,36,'#24407a')],['60 -20 118 66',horns]]};
 return{T:T4,hero,HEROES,symbols,scene,PROPS,bolt,
  STREET:{soda:[sodaTruck],park:[schoolBus],waffle:[pickup],tower:[timecar],hover:[timecar],lanes:[sedan,roller],dream:[roller,sedan]},SKY:{soda:rocket,park:tram,waffle:flyWaffle,tower:flyWedge,hover:flyWedge,lanes:carpet,dream:carpet}}
})();
if(typeof window!=='undefined')window.MOVIES=MOVIES;else globalThis.MOVIES=MOVIES;
