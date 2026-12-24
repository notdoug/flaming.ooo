// Movie themes: two time-travel ones, two bowling ones, a paper-cutout mountain town and an all-night diner.
// Preview with ?holiday=tower|hover|lanes|dream|park|waffle. When they show is set in the control panel (js/holidays.js reads it).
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
 const hero={
  marty:L(NECK,'#6f93bd',23)+vest('#e2502b','#a8331a')+P('M92 124L112 150L138 122L128 112L112 126L98 112Z','#6f93bd','stroke="#48688f" stroke-width="3"')+face+P('M98 46Q92 18 118 16Q146 16 140 38Q128 28 116 34Q106 34 98 46Z','#6b4022')+L('M150 150L178 176','#17171c',9)+R(158,166,34,20,'#17171c','rx="4" transform="rotate(20 175 176)"')+C(190,182,7,'#5fdcff'),
  doc:coat('#f6f8fb','#c3ccdd')+P('M98 128L116 170L138 128Z','#e2502b')+L('M116 170V216','#c3ccdd',4)+trefoil(84,178,17)+R(136,176,26,20,'#e3e8f0','stroke="#c3ccdd" stroke-width="2.500"')+L('M142 180V170M149 180V166','#d8321f',4)+C(118,50,17,PINK)+beak+wildHair+goggles,
  future:L(NECK,'#c9343d',23)+E(116,170,62,49,'#c9343d')+P('M60 158Q116 180 172 158V186Q116 208 60 186Z','#3b4252')+L('M126 122V218','#e8eaf0',5)+face+P('M94 36Q96 6 120 6Q146 8 144 36Z','#e24fb0')+P('M106 9Q120 4 128 8L122 36H98Z','#5fdcff','opacity=".8"')+P('M130 8Q144 14 144 36H128Z','#ffb52e','opacity=".85"')+P('M140 28Q168 26 172 38L142 40Z','#8a4fe0')+board(108,306,1.050),
  dude:cardigan+C(118,50,17,PINK)+longHair+beak+goatee+shades('#7a4a1acc')+L('M150 156L172 150','#cbb592',15)+G('translate(162 112) scale(.62)',drink),
  walter:L(NECK,'#6a4a86',23)+E(116,170,62,49,'#6a4a86')+P('M60 150Q74 124 104 124L112 216Q70 214 58 184ZM136 126Q170 134 176 166Q174 204 124 218Z','#b8a878','stroke="#7a6c44" stroke-width="3"')+R(70,166,26,22,'#a39363','stroke="#7a6c44" stroke-width="2.500"')+R(140,166,26,22,'#a39363','stroke="#7a6c44" stroke-width="2.500"')+C(118,50,17,PINK)+P('M104 58Q106 86 128 86Q148 82 142 64Q130 72 104 58Z','#7a5a3c')+beak+P('M98 40V20H140V40Q120 30 98 40Z','#6b4c30')+shades('#ffd54acc')+ball(48,190,28,'#24407a'),
  purple:coat('#8a3fb0','#e7c6ff')+L('M126 122V218','#e7c6ff',5)+L('M64 146Q92 166 120 158','#e7c6ff',5)+T(150,180,24,'★','#ffe08a')+face+P('M96 42Q96 14 120 12Q144 14 142 38Q120 30 96 42Z','#2a1c16')+L('M98 34Q120 22 142 32M102 24Q120 14 138 22M108 40L114 14M124 34L126 13','#ffffffa0',1.800)+ball(44,196,28,'#d8321f'),
  valkyrie:L(NECK,'#d9a53a',21)+E(116,170,62,49,'#d9a53a')+ball(94,166,25,'#2a2a34','#ffffff88')+ball(142,166,25,'#2a2a34','#ffffff88')+L('M60 200Q116 224 172 200','#8a5f14',8)+face+braids+horns+L('M176 236L192 34','#8a5a2a',6)+P('M192 40L182 26L196-8L206 28Z','#d5dcea','stroke="#8b96ad" stroke-width="2"'),
  pinsuit:P('M96 26Q118 4 142 26Q150 62 132 88Q182 130 178 184Q170 232 116 234Q62 232 54 184Q54 130 92 92Q78 60 96 26Z','#fffaf0','stroke="#cfc4b0" stroke-width="4"')+L('M94 84Q114 96 132 82M88 98Q112 110 140 96','#d8321f',8)+C(114,48,4.500,'#111')+C(130,49,4,'#111')+beak,
  parka:L(NECK,'#e8751a',25)+E(116,172,64,52,'#e8751a')+L('M126 124V222','#b85208',5)+C(118,48,33,'#e8751a','stroke="#b85208" stroke-width="3"')+C(122,50,20,'#a8682a')+C(122,50,16,PINK)+C(116,46,6,'#fff')+C(129,47,6,'#fff')+C(117,46,2.500,'#111')+C(130,47,2.500,'#111')+E(60,190,14,11,'#5a3a22'),
  redcoat:coat('#d8222f')+L('M126 122V218','#8a1018',5)+[142,164,186].map(y=>C(134,y,4,'#1d1d1d')).join('')+E(60,188,15,12,'#ffd400')+face+P('M94 40Q94 6 119 6Q144 6 144 40Z','#23b5b0')+L('M92 40H146','#ffd400',10)+C(119,4,9,'#ffd400'),
  cook:coat('#ffffff','#c3cad3')+P('M82 140H152V220Q116 232 82 218Z','#1a1a1a')+L('M88 142L100 118M146 142L132 118','#1a1a1a',6)+tile(104,160,26,'W')+face+paperHat+G('translate(160 116) rotate(20)',L('M0 0V44','#8f979f',5)+R(-11,-28,22,30,'#c3cad3','rx="3"')),
  wafflesuit:L(NECK,'#eeb04e',21)+G('translate(38 94) scale(1.300 1.420)',waffle)+face+paperHat,
  server:serverSuit+face+capHat
 };
 const HEROES={park:['parka','redcoat'],waffle:['cook','wafflesuit','server'],tower:['doc','marty'],hover:['future','doc'],lanes:['dude','walter','purple'],dream:['valkyrie','pinsuit']};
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
  parka:{suit:E(116,170,62,49,'#e8751a')+L('M126 122V218','#b85208',5),hat:P('M118 14Q152 16 152 50Q150 82 118 82Q86 80 86 48Q88 14 118 14ZM121 32A18 18 0 1 0 121 68A18 18 0 1 0 121 32Z','#e8751a','fill-rule="evenodd" stroke="#b85208" stroke-width="3"')},
  pom:{suit:E(116,170,62,49,'#8a5a3a')+L('M126 122V218','#5a3a22',5)+L('M72 134Q100 152 130 128','#d8222f',11),hat:P('M96 40Q96 10 119 10Q142 10 142 40Z','#2f5fc4')+L('M94 40H144','#d8222f',9)+C(119,8,9,'#d8222f')},
  flaps:{suit:E(116,170,62,49,'#f08a1f')+P('M82 128Q112 146 140 124L132 114Q112 128 92 116Z','#1f7a3a'),hat:P('M94 40Q94 10 119 10Q144 10 144 40Z','#2fa84f')+P('M92 34H146V46H92Z','#1f7a3a')+P('M92 40H106V72Q96 74 92 64Z','#2fa84f')},
  teal:{suit:E(116,170,62,49,'#d8222f')+L('M126 122V218','#8a1018',5),hat:P('M96 40Q96 10 119 10Q142 10 142 40Z','#23b5b0')+L('M94 40H144','#ffd400',9)+C(119,8,8,'#ffd400')},
  cook:{suit:E(116,170,62,49,'#fff')+P('M84 138H152V216Q116 226 84 212Z','#1a1a1a')+tile(106,162,24,'W'),hat:paperHat},
  server:{suit:serverSuit,hat:capHat},
  waffle:{suit:G('translate(44 98) scale(1.200 1.340)',waffle),hat:paperHat},
  horns:{hat:horns},
  ball:{suit:ball(116,176,52,'#24407a')}
 };
 const kit=(...n)=>n.map(k=>({hat:K[k].hat||'',suit:K[k].suit||''}));

 // ---- slot symbols (62x62) ----
 const symbols={mpine:G('translate(10 2) scale(.4)',pine),mpom:G('translate(-62 4) scale(.78)',P('M96 48Q96 14 119 14Q142 14 142 48Z','#2f5fc4')+L('M94 50H144','#d8222f',10)+C(119,12,10,'#d8222f')),mbus:G('translate(9 1) scale(.72)',R(26,40,8,44,'#8a8f96')+R(4,4,52,40,'#f4c430','stroke="#1d1d1d" stroke-width="3"')+T(30,22,13,'BUS','#1d1d1d')+T(30,37,13,'STOP','#1d1d1d')),mwaffle:G('translate(3 5) scale(.47)',waffle),mmug:G('translate(8 20) scale(.5)',mug),mtile:tile(7,7,48,'W'),mclock:C(31,31,24,'#fff3cf','stroke="#2c3447" stroke-width="5"')+L('M31 31L20 24M31 31L38 15','#1b2130',4),mbolt:P('M36 4L12 34H27L22 58L50 25H34Z','#ffd54a','stroke="#1f6fd0" stroke-width="3" stroke-linejoin="round"'),mboard:G('translate(31 32) rotate(-14) scale(.46)',board(0,0,1)),mflux:G('translate(5 0) scale(.52)',flux),mpin:pin(31,31,.52),mball:ball(31,31,24,'#24407a'),mdrink:G('translate(4 2) scale(.72)',drink),mhelm:G('translate(-55 12) scale(.72)',horns)};

 const T4={
  tower:{name:'Clock tower night',greeting:'Great Scott!',costumes:kit('doc','vest','vest','doc'),share:1,colors:['#5fdcff','#ffffff','#ff8a1f'],iris:'#5fdcff',bulbs:['#ff4a2f','#4dff6a','#ffb52e'],strings:false,
   sky:'linear-gradient(#050a16 0,#0d1b33 38%,#1c3550 70%,#2c4a5e 100%)',sign:'10:04 PM',ads:['SAVE THE FLAMINGO TOWER','YOU’RE LATE. OR EARLY.'],symbols:['mclock','mbolt','mflux'],top:'hill',bolts:true},
  hover:{name:'Hoverboard sunset',greeting:'Where we’re going...',costumes:kit('board','cap','board','cap'),share:1,colors:['#ff4fb0','#5ff6ff','#ffe14a'],iris:'#ff4fb0',bulbs:['#ff4fb0','#5ff6ff','#ffe14a'],strings:false,
   sky:'linear-gradient(#123a5c 0,#2a7a94 30%,#f08a5a 66%,#ffc66a 100%)',sign:'THE FUTURE',ads:['NO ROADS. ALSO NOTHING.','HOVER CONVERSIONS: $0'],symbols:['mboard','mflux','mclock'],top:'neon'},
  lanes:{name:'Bowling alley',greeting:'The flock abides',costumes:kit('dude','bowlshirt','shades','net','bowlshirt'),share:1,colors:['#ff8a3c','#fff1d6','#1fb5ad'],iris:'#ff8a3c',bulbs:['#ff8a3c','#fff1d6','#1fb5ad'],strings:false,
   sky:'linear-gradient(#0b3b41 0,#12636a 42%,#1b7f82 62%,#5a3419 62.200%,#7a4a24 100%)',sign:'LANES',ads:['THE FLOCK ABIDES','THAT RUG REALLY TIED THE STRIP TOGETHER'],symbols:['mpin','mball','mdrink'],top:'googie'},
  dream:{name:'Dream sequence',greeting:'Just dropped in',costumes:kit('horns','ball','horns','net'),share:1,colors:['#ffd54a','#ffffff','#d8321f'],iris:'#d8321f',bulbs:['#ffd54a','#ffffff','#ffd54a'],strings:false,
   sky:'linear-gradient(#020208 0,#0a0a1e 60%,#1a1030 100%)',sign:'IS DREAMING',ads:['JUST DROPPED IN','WHAT CONDITION? NOTHING CONDITION'],symbols:['mhelm','mpin','mball'],weather:'sparkle',top:'pins'},
  park:{name:'Paper mountain town',greeting:'Howdy, neighbor!',costumes:kit('pom','flaps','teal','parka','pom'),share:1,colors:['#d8222f','#2fa84f','#ffd400'],iris:'#2fa84f',bulbs:['#d8222f','#ffd400','#2f5fc4'],strings:false,weather:'snow',
   sky:'linear-gradient(#5f9fd8 0,#8fc4ea 45%,#cfe6f5 75%,#eef6fb 100%)',sign:'PARK',ads:['GOIN’ DOWN TO NOTHING TOWN','OH NO! THEY TOOK THE NOTHING!'],symbols:['mpom','mpine','mbus'],top:'poms'},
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
   put(ground,'0 0 62 154',busStop,72,'left:12%;bottom:50px')},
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
 const PROPS={park:[['-2 -4 170 160',G('translate(0 6)',paperHouse('#3f8f5a','#6b3a22','#8a2a22'))+G('translate(112 40) scale(.7)',pine)],['-4 -2 70 160',busStop]],waffle:[['0 0 120 92',waffle],['0 -40 96 122',mug]],tower:[['0 -10 300 320',tower()],['0 0 310 160',circuits()]],hover:[['0 0 150 64',wedge(true)],['-66 -14 132 36',board(0,0,1)]],lanes:[['-34 -56 150 112',pin(0,0,1,-8)+pin(40,0,1,4)+ball(86,22,28,'#24407a')],['0 -4 72 86',drink]],dream:[['-34 -56 150 112',pin(0,0,1,-6)+ball(66,14,36,'#24407a')],['60 -20 118 66',horns]]};
 return{T:T4,hero,HEROES,symbols,scene,PROPS,bolt,
  STREET:{park:[schoolBus],waffle:[pickup],tower:[timecar],hover:[timecar],lanes:[sedan,roller],dream:[roller,sedan]},SKY:{park:tram,waffle:flyWaffle,tower:flyWedge,hover:flyWedge,lanes:carpet,dream:carpet}}
})();
if(typeof window!=='undefined')window.MOVIES=MOVIES;else globalThis.MOVIES=MOVIES;
