// Per holiday: what flies the banner (instead of the plane), what drives the street, and the one flamingo dressed head to toe.
'use strict';
const RIDES=(()=>{
 const P=(d,f,x)=>'<path d="'+d+'" fill="'+f+'" '+(x||'')+'/>', C=(x,y,r,f,e)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" '+(e||'')+'/>';
 const E=(x,y,rx,ry,f,e)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" '+(e||'')+'/>';
 const L=(d,s,w,x)=>'<path d="'+d+'" fill="none" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+(x||'')+'/>';
 const T=(x,y,s,t,f,x2)=>'<text x="'+x+'" y="'+y+'" font-size="'+s+'" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" fill="'+(f||'#fff')+'" '+(x2||'')+'>'+t+'</text>';

 // §..§ and ¤..¤ are flamingos: see js/art.js
 const wheel=(x,r)=>{r=r||8;const y=56-r;return C(x,y,r+2.2,'#0e0a18')+'<g class="whl" style="transform-origin:'+x+'px '+y+'px">'+C(x,y,r,'#1a1722','stroke="#39343f" stroke-width="1"')+C(x,y,r*.64,'#dfe4ec')+[0,72,144,216,288].map(a=>L('M'+x+' '+y+'v-'+r*.56,'#667086',r*.2,'transform="rotate('+a+' '+x+' '+y+')"')).join('')+C(x,y,r*.2,'#f6f8fb')+'</g>'};
 const CHROME='#d7dce6', seat=(x,y,s,o,clip)=>'§'+[x,y,s,o||'auto'].concat(clip||[]).join(',')+'§';
 const beam=(x,y)=>'<path class="live beam" d="M'+x+' '+y+'L'+(x+64)+' '+(y-9)+'V'+(y+17)+'Z" fill="url(#hlamp)"/>';
 // a pane: dark inside, whoever is behind it, then the glass
 const pane=(d,x,y,w,h,who,s)=>P(d,'#17122a')+(who?seat(x+w*.42,y+h+14*(s||.1)*3,s||.1,who,x+':'+y+':'+w+':'+h):'')+P(d,'url(#glass)');
 const lamp=(x,y)=>E(x,y,2.6,3.4,'#fff7cf','stroke="'+CHROME+'" stroke-width="1"'), tail=(x,y)=>E(x,y,1.8,3,'#ff2a2a');
 const conv=(color,who,extra)=>[132,P('M30 31Q34 24 44 25L48 33H28Z','#7a1420')+seat(60,35,.17,who)+P('M78 32L87 16Q89 15 90 17L84 32Z','url(#glass)')+L('M78 32L87.500 15.500',CHROME,1.7)
  +P('M4 47C3 41 4 34 9 31.500L3 21C11 22 18 26 23 30L46 31C52 33.500 68 33.500 75 31L112 33C122 34 128 37 128 43L127 47Q126 50 121 50H9Q4 50 4 47Z',color)+P('M24 35C50 41 84 40 112 37L111 41C84 45 50 45 28 41Z','#fff','opacity=".8"')
  +L('M75 33L73 48M46 33L48 48','#0005',1)+L('M8 45H126',CHROME,1.6)+L('M1 48H12M116 48.500H130',CHROME,3)+L('M66 38h5',CHROME,1.6)+lamp(125,39)+tail(6,36)+(extra||'')+wheel(28)+wheel(100)+beam(128,39)];
 const truck=(color,cargo,who)=>[136,T(38,31,29,cargo)+P('M4 30Q4 28 6 28H74V49H6Q4 49 4 47Z',color)+[35,42].map(y=>L('M7 '+y+'H72','#0004',1.2)).join('')+[18,38,58].map(x=>L('M'+x+' 29V48','#fff5',1.4)).join('')
  +P('M76 50V19Q76 12 83 12H101Q107 12 110 17L116 28L127 30Q132 32 132 38V46Q132 50 127 50Z',color)+pane('M81 28V20Q81 16.500 84 16.500H100Q104 16.500 106 20L111 28Z',81,16.5,30,11.5,who,.11)
  +L('M94 30V47','#0005',1)+L('M97 34h4',CHROME,1.8)+L('M78 44H130M122 49H134M2 49H10',CHROME,2.4)+lamp(129,37)+tail(5,34)+wheel(24)+wheel(54)+wheel(110)+beam(132,37)];
 const floater=(color,trim,top,words)=>[160,T(30,24,24,top)+T(130,24,24,top)+seat(66,27,.18)+seat(101,27,.18)
  +P('M26 32Q30 22 80 22T134 32Z',trim)+P('M5 29H155L147 50H13Z',color)+Array.from({length:15},(_,i)=>E(10+i*10,29.5,6,5,i%2?'#fff':trim)).join('')+Array.from({length:14},(_,i)=>P('M'+(12+i*9.8)+' 46h9.800l-4.900 9Z',i%2?trim:color)).join('')
  +T(80,45,11.5,words,'#fff','stroke="#0007" stroke-width="2" paint-order="stroke"')+Array.from({length:16},(_,i)=>'<g class="twinkle" style="animation-delay:-'+i*.13+'s">'+C(9+i*9.500,36,1.4,'#fff6c0')+'</g>').join('')];
 const limo=(color,trim,words,ink)=>[196,seat(74,20,.14)+seat(108,20,.14)+P('M3 47V37C4 31 10 29 21 28L31 16C34 12.500 37 11.500 43 11.500H134C142 11.500 147 14 152 20L160 28C176 29 188 32 191 38L192 47Q191 50 187 50H7Q3 50 3 47Z',color)
  +P('M58 11.500H124','none')+L('M58 11H124','#0008',2)+pane('M34 27L40 18Q42 15.500 46 15.500H58V27Z',34,15.5,24,11.5)+[62,84,106].map(x=>pane('M'+x+' 15.500h19v11.500h-19Z',x,15.5,19,11.5)).join('')+pane('M129 27V15.500H136Q141 15.500 144 19L151 27Z',129,15.5,22,11.5,'auto',.1)
  +[60,82,104,127].map(x=>L('M'+x+' 14V48','#0004',1)).join('')+L('M6 33H188',trim,1.5)+L('M5 45H190M1 48.500H12M180 48.500H195',CHROME,2.2)+T(94,42,9.5,words,ink||'#fff',ink?'':'stroke="#0009" stroke-width="1.800" paint-order="stroke"')+lamp(188,38)+tail(5,38)+wheel(34)+wheel(160)+beam(191,38)];
 const track=(x,w)=>'<rect x="'+x+'" y="41" width="'+w+'" height="15" rx="7.500" fill="#1a1722" stroke="#4a4654" stroke-width="2"/>'+Array.from({length:Math.floor(w/14)},(_,i)=>{const cx=x+9+i*14;return'<g class="whl" style="transform-origin:'+cx+'px 48.500px">'+C(cx,48.5,4.4,'#aab2c0')+L('M'+cx+' 45.500V51.500M'+(cx-3)+' 48.500H'+(cx+3),'#4a5264',1.2)+'</g>'}).join('');
 const spray=(x,y,n)=>Array.from({length:n},(_,i)=>'<g class="live puff" style="animation-delay:-'+(i*.19).toFixed(2)+'s">'+C(x-(i%3)*3,y-(i%4)*3,7+i%3*2,'url(#puff)')+'</g>').join('');
 const snowmobile=[124,seat(50,32,.19,'santa')+P('M22 45Q26 31 50 31Q60 31 66 27L76 23Q98 25 110 44Q110 47 104 47H26Q22 47 22 45Z','#c4152a')+P('M30 33Q46 29 62 32L58 37H34Z','#1b1626')+L('M34 41Q70 34 104 43','#fff',2.2)+L('M78 24L84 13H92','#8a93a4',3)+P('M82 24L92 11Q97 18 99 29Z','url(#glass)')+track(16,54)+L('M80 46L90 53M74 55H112Q122 55 120 46','#e2ab35',3.6)+lamp(104,37)+spray(14,52,7)+beam(108,37)];
 const plow=[146,T(35,24,21,'🎁🎄')+P('M4 20H64V46H4Z','#167a40')+[14,26,38,50].map(x=>L('M'+x+' 21V45','#0003',2)).join('')+P('M66 49V17Q66 11 72 11H93Q97 11 99 14L107 27V49Z','#ee7a14')+pane('M71 28V19Q71 15.500 74 15.500H91Q94 15.500 96 18L102 28Z',71,15.5,31,12.5,'santa',.11)+E(78,9,6,3,'#7a4a00')+E(78,7,4.500,3.500,'#ffd54a','class="twinkle"')+L('M106 41H120','#8a93a4',5)+P('M118 19Q137 34 125 56L116 52Q124 36 111 26Z','#f2c21a')+L('M120 24Q133 38 122 53','#1b1626',2,'stroke-dasharray="6 5"')+lamp(105,36)+wheel(22,9)+wheel(48,9)+wheel(90,9)+spray(134,52,6)+beam(108,34)];
 const snowcat=[132,P('M18 43V15Q20 6 30 6H86Q96 7 100 15L109 30L121 32V43Z','#1f4fa8')+pane('M30 12H54V28H30Z',30,12,24,16)+pane('M60 12H86L96 28H60Z',60,12,36,16,'scarf',.12)+P('M24 8Q34-1 58 1T94 9Q86 5 58 7T24 8Z','#fbfdff')+L('M18 37H120','#e2ab35',2)+lamp(118,36)+track(10,116)+spray(8,50,5)+beam(121,36)];
 const jeep=[118,T(24,28,18,'🇺🇸')+P('M44 31L50 17Q51 15 54 15H76Q78 15 78 18V31Z','#46552f')+pane('M50 30L55 19H64V30ZM67 19H75V30H67Z',50,19,25,11,'-',.1)+P('M6 47V33Q6 30 9 30H100Q110 31 112 38V47Q112 49 109 49H9Q6 49 6 47Z','#5b6d3c')+[104,107].map(x=>L('M'+x+' 35V44','#2c3620',1.4)).join('')+T(62,45,11,'★','#f4f1e4')+L('M2 48H12M106 48H116','#2c3620',4)+lamp(109,37)+tail(8,36)+wheel(28,10)+wheel(88,10)+beam(112,37)];

 const STREET={
  christmas:[snowmobile,plow,snowcat],
  newyear:[limo('#17132e','#ffd54a','HAPPY NEW YEAR'),conv('#e6b52c','party'),truck('#7a28c8','🍾🥂','blower')],
  lunar:[floater('#c8182c','#ffd54a','🏮','FORTUNE'),truck('#c8182c','🧧🍊','lion'),conv('#eab414','fortune')],
  mardigras:[floater('#7a28c8','#ffc400','🎭','BONS TEMPS'),floater('#168a4c','#ffc400','👑','THROW BEADS'),conv('#eab414','jester')],
  valentine:[limo('#e8287a','#fff','JUST MARRIED'),conv('#c8182c','bowtie'),truck('#f0709a','💝💐','cupid')],
  stpatrick:[floater('#117a38','#ffd54a','🍀','LUCKY'),truck('#117a38','🪙🍯','leprechaun'),conv('#28b862','tophat')],
  easter:[truck('#a586f0','🥚🐣','bunny'),floater('#f58ab4','#fff','🐰','HOP ALONG'),conv('#7fcdf0','chick')],
  aprilfools:[[...conv('#6fe040','mustache'),'upside'],[...conv('#f07a14','mustache'),'reverse'],truck('#b48af0','🛁','clown')],
  cinco:[floater('#168a4c','#d81e3a','🌵','FIESTA'),truck('#c8182c','🌮🌶️','mariachi'),conv('#f07a14','maracas')],
  memorial:[conv('#1f3a8a','-',T(58,46,12,'🇺🇸')),jeep],
  flamingoday:[limo('#f0448e','#fff','FLAMINGO'),conv('#e8287a','crown'),floater('#f58ab4','#fff','🌴','PINK PRIDE')],
  july4:[floater('#1f3a8a','#fff','🌟','LIBERTY'),truck('#c8182c','🌭🌟','uncle'),conv('#2a5bd7','sam')],
  laborday:[truck('#18b4c4','🏄⛱️','shades'),conv('#eab414','float'),[166,seat(92,31,.18,'shades')+P('M62 30L70 14Q71 12 74 12H112L124 30Z','url(#glass)')+L('M62 30L70 13H112',CHROME,2)+P('M28 30H144Q156 31 162 35Q154 48 142 49H46Q34 46 28 30Z','#f6f3fb')+P('M32 38Q90 44 156 38L150 44Q90 49 37 44Z','#18b4c4')+T(92,43,9,'DAY OFF','#1f4fa8')+P('M14 40H28V46H18Z','#33363f')+L('M12 51H152','#8a93a4',3.5)+wheel(60,7)+wheel(118,7)]],
  halloween:[[154,P('M6 47V21Q9 9 30 9H100Q106 9 110 14L120 26L141 30Q146 33 146 40V47Q146 50 142 50H10Q6 50 6 47Z','#191424')+pane('M16 28V18Q18 14 24 14H46V28Z',16,14,30,14)+T(63,27,13,'⚰️')+pane('M50 14H78V28H50Z',50,14,28,14)+pane('M83 14H98Q103 14 106 18L113 28H83Z',83,14,30,14,'ghost',.12)+L('M18 34Q50 28 80 34T140 36','#8a5ad8',2)+L('M4 47H146',CHROME,2)+lamp(143,38)+tail(8,37)+wheel(32)+wheel(120)+beam(146,38)],truck('#f07a14','🎃🎃','witch'),conv('#6d28c0','vampire')],
  veterans:[conv('#1f3a8a','-',T(58,46,12,'🇺🇸')),jeep],
  thanksgiving:[truck('#84551f','🌽🎃','turkey'),floater('#b85a1f','#ffd54a','🦃','GOBBLE'),conv('#cc661a','pilgrim')],
  hanukkah:[truck('#1f4fa8','🕎🍩','bluescarf'),conv('#3f80ee','bluescarf'),floater('#1f4fa8','#fff','🕎','EIGHT NIGHTS')]
 };
 // the everyday cars
 const CARS=[conv('#f0448e','shades'),limo('#ece6fa','#ff4fa0','VIP: VERY IDLE PINK','#c4186e'),[128,'<rect x="50" y="5" width="26" height="8" rx="2" fill="#fff"/>'+T(63,11.5,6.5,'TAXI','#17131f')+P('M4 47V37Q5 32 12 31L26 29L38 15Q40 13 44 13H82Q86 13 89 16L100 28L116 31Q124 33 124 40V47Q124 50 120 50H8Q4 50 4 47Z','#f2bd12')+pane('M32 28L41 18H61V28Z',32,18,29,10,'showgirl',.1)+pane('M65 18H82L93 28H65Z',65,18,28,10,'-',.1)+Array.from({length:22},(_,i)=>'<rect x="'+(8+i*5)+'" y="'+(i%2?37:34.5)+'" width="5" height="2.500" fill="#17131f"/>').join('')+L('M63 30V48','#0005',1)+L('M2 48H12M114 48H127',CHROME,3)+lamp(121,38)+tail(6,37)+wheel(28)+wheel(98)+beam(124,38)]];

 // ---- sky: what tows the banner, nose to the right: [width in px, viewBox, art, class] --
 const box=(x,y,w,h,a,b)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="2" fill="'+a+'"/>'+L('M'+(x+w/2)+' '+y+'v'+h+'M'+x+' '+(y+h/2)+'h'+w,b,3)+C(x+w/2-3,y-2,3,b)+C(x+w/2+3,y-2,3,b);
 const sparkles=(x,y,n)=>Array.from({length:n},(_,i)=>'<g class="twinkle" style="animation-delay:-'+i*.21+'s">'+P('M0-5L1.200-1.200 5 0 1.200 1.200 0 5-1.200 1.200-5 0-1.200-1.200Z','#ffe9a0','transform="translate('+(x-i*5)+' '+(y+(i*17)%42)+')"')+'</g>').join('');
 const sleigh=[430,'0 0 480 100',box(24,24,22,24,'#1f8a4a','#ffd54a')+box(42,14,18,30,'#2a5bd7','#fff')+E(34,46,20,14,'#7a4a24')+seat(84,56,.26,'heroSanta')
  +P('M12 44C8 68 20 78 44 78H96C122 78 134 62 131 44C124 58 110 60 98 54C86 48 66 50 50 53C34 53 28 46 26 38C23 30 13 33 12 44Z','#c4152a')+L('M12 44C8 68 20 78 44 78H96C122 78 134 62 131 44','#e2ab35',2.6)+L('M30 62Q60 72 108 64','#e2ab35',2)+C(70,67,3,'#ffe08a')+L('M8 92H118Q140 92 140 74M40 78V92M94 78V92','#e2ab35',3.6)
  +'<g class="live">'+L('M126 56Q210 38 440 52','#e9c46a',1.6)+L('M126 60Q210 56 440 56','#8a5a1a',1.2)+'</g>'+sparkles(8,40,7)+[196,268,340,412].map((x,i)=>'¤'+[x,58+(i%2)*4,.2,'reindeer',i*1.3]+'¤').join('')];
 const balloon=(a,b,c,icon)=>[118,'0 0 100 138',P('M50 2C80 2 95 24 92 48C89 70 68 86 62 100H38C32 86 11 70 8 48C5 24 20 2 50 2Z',a)+P('M50 2C66 8 74 28 73 48C72 70 58 86 56 100H44C42 86 28 70 27 48C26 28 34 8 50 2Z',b)+P('M50 2C56 10 58 28 58 48C58 70 53 86 52 100H48C47 86 42 70 42 48C42 28 44 10 50 2Z',c)+P('M8 45Q50 62 92 45L91 54Q50 71 9 54Z','#fff','opacity=".85"')+T(50,50,26,icon)+P('M37 99H63L60 105H40Z','#3a2618')
  +'<g class="flame">'+P('M50 104C44 108 45 114 50 117C55 114 56 108 50 104Z','#ffb02e')+'</g>'+L('M39 105L38 122M61 105L62 122M46 105L45 122M54 105L55 122','#d8c8a8',1)+seat(50,128,.12)+P('M36 121H64L61 135Q50 138 39 135Z','#9a6a34')+[124.5,128,131.5].map(y=>L('M38 '+y+'H62','#6b4420',1,'stroke-dasharray="3 2"')).join('')+L('M35 121H65','#c48a48',2.6)];
 // the New Year dragon. Its head joins the neck at 0,0 and looks right; js/flock.js carries the same head over the dancers
 const mt=k=>a=>window.Wardrobe?Wardrobe.mat(k)(a):a, tuft=(x,y,l,a,c)=>P('M0 6Q'+-l*.5+' '+4+' '+-l+' '+-l*.18+'Q'+-l*.45+' '+-l*.16+' 0-6Z',c,'transform="translate('+x+' '+y+') rotate('+a+')"');
 const DRAGON={head:()=>mt('plume')([[-2,-12,40,28,'#f58a1f'],[-4,2,44,6,'#ffb52e'],[0,14,40,-18,'#f58a1f'],[4,-22,36,52,'#ffb52e'],[6,20,32,-44,'#ffb52e'],[2,-6,30,18,'#ffd96a'],[4,8,30,-10,'#ffd96a']].map(a=>tuft(...a)).join(''))
   +mt('metal')(L('M14-30Q2-42-10-60M6-42Q-6-42-14-46M28-34Q22-48 14-66M22-50Q12-54 6-56','#e2ab35',5))
   +mt('plume')(P('M10 26Q16 44 6 56Q26 50 30 34ZM30 30Q40 46 34 58Q50 48 48 30Z','#ffb52e'))
   +mt('gloss')(P('M8 12Q24 12 36 15Q54 20 70 11Q73 21 60 28Q38 37 8 28Z','#c8182c'))+P('M22 4L78 1Q70 14 52 18Q36 20 24 14Z','#4a0610')+P('M36 13Q52 6 68 11Q60 18 46 18Z','#ff6a8a')
   +mt('gloss')(P('M-8-14Q4-38 30-36Q46-34 52-22Q68-28 80-17Q88-6 78 2L42 6Q22 8 4 20Q-10 6-8-14Z','#e0263a'))+mt('gloss')(C(16,8,9,'#f58a1f')+P('M58-20Q74-26 80-14Q84-6 76-4Q64-6 58-20Z','#f04a50'))
   +P('M44 5l3 8 4-8ZM56 4l3 9 4-9.500ZM68 3l3 8 4-9ZM44 18l3-7 4 6ZM58 16l3-7 4 4Z','#fff')+mt('metal')(L('M20-32Q36-38 46-26M46-18Q56-12 78 0M-4 14Q-8 0 0-14','#ffc93a',4)+C(74,-15,3.500,'#ffc93a'))+C(74,-14,1.700,'#3a0610')
   +mt('gloss')(C(32,-19,10,'#fff'))+C(35,-19,5,'#1a1020')+C(36.800,-21,1.700,'#fff')+mt('plume')(P('M20-28Q32-40 46-28Q34-32 22-22Z','#ffd96a'))+L('M78-8Q96-14 94-34M74 2Q98 2 104 20','#ffc93a',2.200),
  // one hoop of the body, centred, 40 long: overlapping scales, a gold ridge on top and a fringe below
  hoop:()=>mt('plume')(P('M-18-18Q-14-40 4-40Q-2-30 8-20ZM2-18Q8-36 22-36Q16-28 22-18Z','#ffb52e'))+mt('silk')(P('M-24-20Q0-26 24-20V22Q0 28-24 22Z','#d81e34'))+[[-14,-9],[2,-9],[18,-9],[-22,2],[-6,2],[10,2]].map(([x,y])=>L('M'+(x-8)+' '+y+'Q'+x+' '+(y+13)+' '+(x+8)+' '+y,'#ffb52e',2.200)).join('')+mt('metal')(L('M-24 17Q0 23 24 17','#ffc93a',5))+L([-20,-14,-8,-2,4,10,16,22].map(x=>'M'+x+' 23V33').join(''),'#ffd96a',2.600)};
 const dragonFly=(()=>{const n=40,pt=i=>{const u=i/n;return[8+u*186,42+Math.sin(u*10.200+.3)*(8+9*u)-u*4,1.500+10.500*Math.pow(Math.sin(Math.min(1,u*1.25)*Math.PI/2),.8)]},at=[...Array(n+1)].map((_,i)=>pt(i)),nor=i=>{const a=at[Math.max(0,i-1)],b=at[Math.min(n,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[(b[1]-a[1])/l,-(b[0]-a[0])/l]};
  const off=(i,k)=>{const[x,y,r]=at[i],[nx,ny]=nor(i);return[(x+nx*r*k).toFixed(1),(y+ny*r*k).toFixed(1)]},run=(k,rev)=>{const a=at.map((_,i)=>off(i,k).join(' '));return(rev?a.reverse():a).join('L')};
  const deg=i=>{const[nx,ny]=nor(i);return(Math.atan2(nx,-ny)*180/Math.PI).toFixed(0)},limb=(i,d)=>{const[x,y]=off(i,-.6);return P('M'+(+x-5)+' '+y+'Q'+(+x-9*d)+' '+(+y+10)+' '+(+x+2)+' '+(+y+14)+'L'+(+x+5)+' '+(+y+10)+'Q'+(+x-1)+' '+(+y+7)+' '+(+x+5)+' '+y+'Z','#c8182c')+L('M'+(+x+3)+' '+(+y+12)+'l8-1M'+(+x+3)+' '+(+y+13)+'l7 3M'+(+x+2)+' '+(+y+14)+'l3 5','#ffc93a',2)};
  return[300,'0 0 268 88',mt('plume')(at.map((p,i)=>i%2&&i<n-1?'<g transform="translate('+off(i,.85).join(' ')+') rotate('+deg(i)+')">'+P('M-4 2Q-6-7 '+(-9-p[2]*.2)+' '+(-6-p[2]*.7)+'Q3-8 4 2Z',i%4===1?'#ffb52e':'#f58a1f')+'</g>':'').join('')+P('M12 46Q-4 40-6 26Q4 34 14 40ZM10 48Q-6 52-10 64Q4 58 14 50Z','#ffb52e'))+mt('gloss')(limb(14,1)+limb(30,1))+mt('gloss')(P('M'+run(1)+'L'+run(-1,1)+'Z','#dd2438'))
   +at.map((p,i)=>i>3&&i<n?[.55,.05].map((k,q)=>(i+q)%2?'':'<g transform="translate('+off(i,k).join(' ')+') rotate('+deg(i)+')">'+L('M'+-p[2]*.42+' '+-p[2]*.2+'Q0 '+p[2]*.42+' '+p[2]*.42+' '+-p[2]*.2,'#ffb52e',.9)+'</g>').join(''):'').join('')+P('M'+run(-.38)+'L'+run(-.98,1)+'Z','#ffdf9a')+at.map((_,i)=>i%2&&i>2?L('M'+off(i,-.4).join(' ')+'L'+off(i,-.95).join(' '),'#c88a2a',1):'').join('')
   +'<g transform="translate('+(at[n][0]-3)+' '+(at[n][1]+1).toFixed(1)+') scale(.56) rotate(-4)">'+DRAGON.head()+'</g><g class="twinkle">'+C(258,34,9,'#fff3c4','opacity=".4"')+C(258,34,5.500,'#fffbe8')+C(256.500,32.500,1.800,'#fff')+'</g>']})();
 const jet=(x,y,c)=>'<g class="live">'+L('M'+(x-84)+' '+(y+9)+'H'+(x+2),c,6,'opacity=".28"')+L('M'+(x-56)+' '+(y+9)+'H'+(x+2),c,3,'opacity=".8"')+'</g>'+P('M'+(x+6)+' '+(y+6)+'L'+(x-6)+' '+(y-7)+'H'+(x+5)+'L'+(x+30)+' '+(y+6)+'ZM'+(x+6)+' '+(y+12)+'L'+(x-6)+' '+(y+25)+'H'+(x+5)+'L'+(x+30)+' '+(y+12)+'Z','#9aa6b8')+P('M'+x+' '+(y+4)+'Q'+(x+40)+' '+(y+1)+' '+(x+68)+' '+(y+9)+'Q'+(x+40)+' '+(y+17)+' '+x+' '+(y+14)+'Z','#d9dfe9')+P('M'+(x+2)+' '+(y+7)+'L'+(x-7)+' '+(y-4)+'H'+(x+2)+'L'+(x+15)+' '+(y+6)+'Z','#1f3a8a')+E(x+44,y+6.500,8,2.400,'#16233f');
 const formation=[220,'0 0 220 74',jet(84,8,'#e23a4e')+jet(84,46,'#4a7af0')+jet(142,27,'#ffffff')];
 const bird=(name,extra,k)=>[170,'0 0 150 84',(extra||'')+'¤'+[70,48,k||.36,name,0]+'¤'];
 const prop=(x,y,h)=>'<g class="live"><ellipse cx="'+x+'" cy="'+y+'" rx="2.600" ry="'+h+'" fill="#fff" opacity=".22"/><g class="prop-spin" style="transform-origin:'+x+'px '+y+'px">'+L('M'+x+' '+(y-h)+'V'+(y+h),'#e8d8b8',2.6)+'</g></g>';
 const biplane=(a,b,who)=>[132,'0 0 132 72',P('M30 50L44 62H92L84 50Z',b)+L('M68 20L62 52M98 20L90 52M74 20L70 52','#c9a06a',1.6)+seat(38,37,.17,who)+P('M57 32Q60 22 64 22L66 31Z','url(#glass)','stroke="#d7dce6" stroke-width=".8"')+P('M8 32Q14 28 30 28L96 25Q114 26 118 36Q116 47 98 49L40 48Q14 44 8 32Z',a)+P('M10 34L2 13Q8 10 16 14L30 31Z',b)+P('M4 32H26L22 38H8Z',b)+P('M34 38Q70 44 114 38L110 43Q72 49 40 44Z','#fff','opacity=".85"')
  +P('M60 15Q62 10 68 10H108Q112 11 110 16L106 20H64Q58 20 60 15Z',b)+P('M104 26Q118 28 119 36Q118 45 105 48Z','#c9ced8')+C(120,36,4,'#e2ab35')+L('M84 49L80 60M94 49L98 60','#8a93a4',2)+C(80,62,5,'#1a1722')+C(98,62,5,'#1a1722')+C(80,62,2,'#d8dce4')+C(98,62,2,'#d8dce4')+prop(124,36,19)];
 const PLANE=biplane('#d8283c','#f4efe4','shades');
 const SKY={
  christmas:sleigh,
  newyear:[172,'0 0 170 54','<g class="flame">'+P('M42 27L4 18L14 27L2 36Z','#ffb02e')+P('M42 27L20 22L26 27L20 32Z','#fff6c8')+'</g>'+P('M54 13L38-2H66L80 13ZM54 41L38 56H66L80 41Z','#7a28c8')+P('M44 13H122Q152 18 166 27Q152 36 122 41H44Q40 27 44 13Z','#f6f3fb')+P('M130 14.500Q152 19 166 27Q152 35 130 39.500Z','#e8287a')+P('M40 16H48V38H40Z','#8a93a4')+C(116,27,7,'#17122a')+C(116,27,7,'url(#glass)','stroke="#d7dce6" stroke-width="2"')+T(80,33,16,'2 0 2 7'.replace(/ /g,''),'#7a28c8')+sparkles(30,8,6)],
  lunar:dragonFly,
  mardigras:balloon('#6d1fb0','#168a4c','#f0b010','🎭'),
  valentine:balloon('#e8287a','#ffb4cf','#e8287a','💘'),
  stpatrick:balloon('#117a38','#2fc466','#f4efe4','🍀'),
  easter:balloon('#f58ab4','#8fd8f5','#fff2a8','🐰'),
  aprilfools:[...biplane('#6fe040','#f07a14','mustache'),'upside'],
  cinco:balloon('#168a4c','#c8182c','#f4efe4','🌮'),
  memorial:formation,veterans:formation,
  flamingoday:bird('golden',sparkles(30,20,7)),
  july4:bird('liberty',sparkles(30,20,7)),
  laborday:[190,'0 0 180 76',P('M22 30L2 6H28L48 20ZM22 36L2 60H28L48 46Z','#e8287a')+E(98,33,80,29,'#d9dfe9')+[-16,0,16].map(y=>L('M22 '+(33+y*.6)+'Q98 '+(33+y*2)+' 176 '+(33+y*.2),'#0002',1.2)).join('')+P('M20 27Q98 20 177 30V37Q98 47 20 40Z','#18b4c4')+T(100,39,16,'DAY OFF','#fff')+'<rect x="78" y="60" width="42" height="14" rx="6" fill="#1f4fa8"/>'+[84,95,106].map(x=>'<rect x="'+x+'" y="63" width="8" height="5" rx="1.500" fill="#fff6c4"/>').join('')+prop(74,67,7)],
  halloween:[190,'0 0 160 92',L('M14 66L138 58','#8a5a2a',4.5)+P('M34 63L-4 46L4 62L-8 66L4 70L0 84L34 69Z','#d8a22a')+L('M30 61L31 71','#7a1f1f',4)+seat(70,60,.27,'witch')+L('M44 64.500L100 60.500','#a06a34',4.5)+T(120,58,22,'🐈‍⬛')+sparkles(4,30,5)],
  thanksgiving:bird('turkeysuit','',.36),
  hanukkah:[100,'0 0 80 96','<g data-turn="40">'+P('M36 2H44V20H36Z','#c98f4a')+P('M12 20H58V58L35 88L12 58Z','#3f80ee')+P('M58 20L70 26V60L58 58Z','#1f4fa8')+P('M58 58L70 60L35 88Z','#173c80')+'</g>'+T(35,53,30,'נ','#ffe08a')+sparkles(14,20,5)]
 };

 // ---- the one flamingo dressed head to toe: names from js/wardrobe.js
 const HEROES={christmas:['santa','snowman','reindeer'],newyear:['disco','gentleman'],lunar:['lion','fortune'],mardigras:['jester','king'],valentine:['cupid','heart'],stpatrick:['leprechaun','goldpot'],easter:['bunnysuit','chick'],aprilfools:['clown','penguin'],cinco:['mariachi','pinatabird'],flamingoday:['golden','king'],july4:['sam','liberty'],laborday:['lifeguard','builder'],halloween:['frank','mummy'],thanksgiving:['turkeysuit','pilgrimsuit'],hanukkah:['dreidelsuit','menorahsuit']};

 Object.assign(STREET,MOVIES.STREET);Object.assign(SKY,MOVIES.SKY);for(const k in MOVIES.HEROES)HEROES[k]=MOVIES.HEROES[k].map(h=>'mv-'+h);
 return{DRAGON,STREET,SKY,HEROES,CARS,PLANE}
})();
window.RIDES=RIDES;
