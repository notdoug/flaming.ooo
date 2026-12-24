// Which holiday is on, and what each one puts on the birds, the reels, the board and the plane.
// Dates run on Nevada time. Preview with ?holiday=christmas (keys below) or ?date=2027-02-01.
'use strict';
const HOL=(()=>{
 const D=(y,m,d)=>new Date(Date.UTC(y,m-1,d)), add=(d,n)=>new Date(+d+n*864e5);
 const nth=(y,m,dow,n)=>{const f=D(y,m,1);return add(f,(dow-f.getUTCDay()+7)%7+7*(n-1))};
 const last=(y,m,dow)=>{const l=add(D(y,m+1,1),-1);return add(l,-((l.getUTCDay()-dow+7)%7))};
 function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114;return D(y,Math.floor(n/31),n%31+1)}
 // lunar calendar dates, listed by year
 const LUNAR={2027:[2,6],2028:[1,26],2029:[2,13],2030:[2,3],2031:[1,23],2032:[2,11],2033:[1,31],2034:[2,19],2035:[2,8]};
 const HANUKKAH={2026:[12,4],2027:[12,24],2028:[12,12],2029:[12,1],2030:[12,20],2031:[12,9],2032:[11,27],2033:[12,16],2034:[12,6],2035:[12,25]};   // first candle
 const listed=(t,y)=>t[y]?D(y,...t[y]):null;
 // [from, day, to] for the holiday that falls in year y
 const week=(day,after)=>day&&[add(day,-7),day,add(day,after===undefined?1:after)];
 const WHEN={
  christmas:y=>week(D(y,12,25)),
  newyear:y=>week(D(y,12,31),2),
  lunar:y=>week(listed(LUNAR,y)),
  mardigras:y=>week(add(easter(y),-47)),
  valentine:y=>week(D(y,2,14)),
  stpatrick:y=>week(D(y,3,17)),
  easter:y=>week(easter(y)),
  aprilfools:y=>week(D(y,4,1)),
  cinco:y=>week(D(y,5,5)),
  memorial:y=>week(last(y,5,1)),
  flamingoday:y=>week(D(y,6,23)),
  july4:y=>week(D(y,7,4)),
  laborday:y=>week(nth(y,9,1,1)),
  halloween:y=>[D(y,10,22),D(y,10,31),D(y,11,1)],
  veterans:y=>week(D(y,11,11)),
  thanksgiving:y=>week(nth(y,11,4,4)),
  hanukkah:y=>week(listed(HANUKKAH,y),8)
 };

 // ---- costume pieces. hat moves with the head, suit sits on the body. viewBox 200x320, bird faces right.
 const P=(d,fill,extra)=>'<path d="'+d+'" fill="'+fill+'" '+(extra||'')+'/>';
 const C=(x,y,r,fill,extra)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" '+(extra||'')+'/>';
 const LINE=(d,stroke,w,extra)=>'<path d="'+d+'" fill="none" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" '+(extra||'')+'/>';
 const scarf=(a,b)=>({suit:LINE('M64 108Q80 126 98 112','#fff',0)+LINE('M64 108Q80 126 98 112',a,13)+LINE('M86 118L96 156',a,12)+LINE('M64 108Q80 126 98 112',b,13,'stroke-dasharray="6 9"')+LINE('M86 118L96 156',b,12,'stroke-dasharray="6 9"')});
 const stars=(pts)=>pts.map(p=>C(p[0],p[1],2,'#fff')).join('');
 const beads=['#8a2be2','#1aa35a','#ffc400'];
 const H={
  santa:{hat:P('M101 42Q100 6 140 12Q150 16 146 30Q136 20 130 24L134 42Z','#d81e3a')+LINE('M99 42Q116 34 136 42','#fff',9)+C(147,30,7,'#fff')},
  antlers:{hat:LINE('M112 40Q104 24 90 18M104 27L102 10M97 21L86 8M124 39Q130 22 146 16M132 25L130 8M140 18L152 8','#8a5a2a',5)+C(145,52,6,'#ff2a2a','stroke="#fff" stroke-width="1.5"')},
  scarf:scarf('#1a8a4a','#d81e3a'),
  party:{hat:P('M103 42L117 -2L133 40Z','#6ff','stroke="#fff" stroke-width="2"')+LINE('M108 28L127 30M112 16L122 18','#ff4fa0',5)+C(117,-2,6,'#ffd54a')},
  year:{hat:'<g class="txt"><text x="120" y="55" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="21" fill="#ffd54a" stroke="#3a1070" stroke-width="3" paint-order="stroke">YEAR</text></g>'},
  blower:{hat:LINE('M144 54Q166 58 178 46','#7dffc4',8)+LINE('M178 46q8-8 1-12q-8-2-6 6','#ff4fa0',5)},
  mask:{hat:P('M102 40Q120 34 138 44Q134 58 124 52Q116 60 104 52Z','#8a2be2','stroke="#ffc400" stroke-width="2.5"')+C(117,47,3.5,'#111')+P('M104 40Q88 10 100 4Q112 14 110 38Z','#1aa35a')+P('M110 37Q112 8 126 6Q128 24 116 38Z','#ffc400')},
  beads:{suit:beads.map((c,i)=>LINE('M'+(66-i*3)+' '+(104+i*9)+'Q'+(82-i*2)+' '+(142+i*14)+' '+(100+i*6)+' '+(108+i*6),c,7,'stroke-dasharray="0.1 9"')).join('')},
  bowtie:{suit:P('M82 112L62 102V126ZM82 112L104 106L100 128Z','#111','stroke="#fff" stroke-width="2"')+C(83,113,5,'#d81e3a'),hat:LINE('M140 54L170 70','#1a8a4a',4)+C(172,71,9,'#d81e3a','stroke="#ff9fc4" stroke-width="2"')},
  tophat:{hat:P('M101 40h38v-6h-6V4h-26v30h-6Z','#128a3f','stroke="#ffd54a" stroke-width="2"')+P('M107 26h26v8h-26Z','#111')+C(116,18,5,'#7dff9a')+C(124,18,5,'#7dff9a')+C(120,11,5,'#7dff9a')},
  uncle:{hat:P('M101 40h38v-6h-6V4h-26v30h-6Z','#fff','stroke="#d81e3a" stroke-width="2"')+LINE('M113 6v20M126 6v20','#d81e3a',6)+P('M107 24h26v10h-26Z','#1f4fa8')+stars([[112,29],[120,29],[128,29]])},
  bunny:{hat:'<ellipse cx="106" cy="14" rx="9" ry="30" fill="#fff" transform="rotate(-16 106 40)"/><ellipse cx="106" cy="14" rx="4" ry="22" fill="#ff9fc4" transform="rotate(-16 106 40)"/><ellipse cx="128" cy="14" rx="9" ry="30" fill="#fff" transform="rotate(14 128 40)"/><ellipse cx="128" cy="14" rx="4" ry="22" fill="#ff9fc4" transform="rotate(14 128 40)"/>'},
  mustache:{hat:P('M134 58Q146 48 152 60Q164 66 170 54Q168 74 152 70Q146 68 146 62Q142 72 130 72Q116 72 114 60Q122 68 134 58Z','#1a0f08','stroke="#fff" stroke-width="1"')},
  sombrero:{hat:'<ellipse cx="118" cy="36" rx="46" ry="9" fill="#e8b84a" stroke="#d81e3a" stroke-width="3"/>'+P('M102 36Q104 2 118 2Q132 2 136 36Z','#e8b84a','stroke="#8a5a14" stroke-width="2"')+LINE('M104 28Q119 34 134 28','#1aa35a',5)},
  maracas:{hat:LINE('M142 54L160 78M142 54L172 64','#8a5a2a',5)+C(163,82,11,'#d81e3a','stroke="#ffd54a" stroke-width="3"')+C(176,66,11,'#1aa35a','stroke="#ffd54a" stroke-width="3"')},
  crown:{hat:P('M102 40L100 12L111 26L119 6L128 26L139 12L136 40Z','#ffd54a','stroke="#a8740a" stroke-width="2" stroke-linejoin="round"')+C(119,32,4,'#d81e3a')},
  sparkler:{hat:LINE('M144 54L178 30','#aaa',3)+'<g class="spark">'+LINE('M178 30l14-10M178 30l16 2M178 30l4-17M178 30l-8-13M178 30l10 12','#ffe9a8',3)+C(178,30,5,'#fff')+'</g>'},
  float:{suit:'<ellipse cx="116" cy="192" rx="74" ry="24" fill="none" stroke="#fff" stroke-width="20"/><ellipse cx="116" cy="192" rx="74" ry="24" fill="none" stroke="#1fc8d8" stroke-width="20" stroke-dasharray="28 28"/>'},
  shades:{hat:'<g fill="#111" stroke="#6ff" stroke-width="2"><rect x="108" y="41" width="15" height="11" rx="4"/><rect x="125" y="43" width="12" height="10" rx="4"/><path d="M123 46h3M108 45l-10-3" fill="none"/></g>'},
  witch:{suit:P('M92 130Q56 150 40 206Q70 196 92 206Q96 164 112 140Z','#3a1070','stroke="#c9a0ff" stroke-width="3"'),hat:'<ellipse cx="119" cy="38" rx="34" ry="7" fill="#17101f" stroke="#c9a0ff" stroke-width="2"/>'+P('M104 36Q116 14 108 -10Q132 2 134 36Z','#17101f','stroke="#c9a0ff" stroke-width="2"')+LINE('M106 30Q120 36 133 30','#ff8a1f',6)},
  vampire:{suit:P('M84 126Q150 108 182 170Q120 160 84 196Q60 224 24 236Q48 196 52 164Q64 134 84 126Z','#15081c','stroke="#d81e3a" stroke-width="4"'),hat:P('M140 56l3 9 4-8Z','#fff')},
  ghost:{suit:P('M56 236Q48 130 90 100Q64 66 92 36Q118 8 142 34Q158 56 132 66Q112 64 112 84Q116 112 152 130Q186 150 182 236L164 222L146 238L128 222L108 238L92 222L74 238Z','#f4f2ff','opacity=".96"')+C(108,46,7,'#15081c')+C(132,44,7,'#15081c'),ghost:true},
  pumpkin:{suit:'<ellipse cx="114" cy="174" rx="66" ry="54" fill="#ff8a1f" stroke="#b85400" stroke-width="4"/><ellipse cx="114" cy="174" rx="30" ry="54" fill="none" stroke="#b85400" stroke-width="3"/>'+P('M108 122q0-16 14-18l4 8q-8 2-8 12Z','#3a7a2a')+P('M84 154h20l-10-16ZM126 154h20l-10-16ZM78 184q36 34 74 0l-14 7-9-6-12 10-13-10-10 6Z','#2a1000')},
  skeleton:{suit:'<ellipse cx="116" cy="170" rx="58" ry="46" fill="#17101f"/>'+LINE('M70 160Q116 148 166 168','#fff',7)+[84,102,120,138].map((x,i)=>LINE('M'+x+' '+(156+i)+'q-10 22 6 44','#fff',6)).join(''),hat:C(116,46,9,'#fff')+C(116,46,4,'#15081c')},
  pilgrim:{hat:'<ellipse cx="119" cy="38" rx="30" ry="6" fill="#1d1710"/>'+P('M106 38L109 8H129L133 38Z','#1d1710')+P('M107 24h25v10h-25Z','#8a5a2a')+P('M114 25h11v8h-11Z','none','stroke="#ffd54a" stroke-width="3"')},
  turkey:{suit:[-88,-66,-44,-22,0].map((a,i)=>'<ellipse cx="62" cy="128" rx="11" ry="40" fill="'+['#8a4a1f','#d8701f','#e8b02a','#b83a1f','#7a3a14'][i]+'" transform="rotate('+a+' 70 170)"/>').join(''),hat:P('M136 62q-4 22 6 20q8-4 2-22Z','#d81e3a')},
  bluescarf:scarf('#1f4fa8','#fff')
 };
 const kit=(...names)=>names.map(n=>({hat:names&&H[n].hat||'',suit:H[n].suit||'',ghost:H[n].ghost}));

 // ---- the themes. costumes: one is handed to each bird in turn. share: how many birds dress up.
 const T={
  christmas:{name:'Christmas',costumes:kit('santa','antlers','santa','scarf','santa'),share:1,weather:'snow',colors:['#ff3b4f','#34e07a','#fff'],
   ads:['MERRY CHRISTMAS FROM FLAMING.OOO','HO HO NOTHING'],board:['MERRY NOTHING','HO HO NOTHING','NOTHING, GIFT WRAPPED'],symbols:['present','tree'],special:'sleigh',plane:'santa',bulbs:['#ff2a2a','#34e07a','#fff']},
  newyear:{name:'New Year',costumes:kit('party','year','party','blower','year'),share:1,weather:'confetti',ads:['HAPPY NEW YEAR','NEW YEAR, SAME NOTHING'],board:['HAPPY NEW NOTHING','COUNTDOWN'],symbols:['clock','glass'],bulbs:['#ffd54a','#fff','#6ff'],sparks:true},
  lunar:{name:'Lunar New Year',costumes:[],share:0,weather:'petals',line:'dragon',colors:['#ff2a2a','#ffd54a'],ads:['HAPPY LUNAR NEW YEAR'],board:['FORTUNE AND NOTHING','LUCKY NOTHING'],symbols:['envelope','lantern'],bulbs:['#ff2a2a','#ffd54a','#ff2a2a'],sparks:true},
  mardigras:{name:'Mardi Gras',costumes:kit('mask','beads','mask','beads'),share:1,weather:'beads',line:'parade',colors:beads,ads:['LAISSEZ LES BONS TEMPS ROULER'],board:['THROW ME NOTHING','BONS TEMPS, RIEN'],symbols:['mask','crown'],bulbs:beads},
  valentine:{name:'Valentine’s Day',costumes:kit('bowtie'),share:.15,weather:'hearts',line:'heart',ads:['BE MINE (CIRCLE NOTHING)','I LOVE NOTHING MORE THAN YOU'],board:['LOVE AND NOTHING','U R MY NOTHING','BE MINE'],symbols:['heart','ring'],bulbs:['#ff2e83','#ff9fc4','#fff']},
  stpatrick:{name:'St. Patrick’s Day',costumes:kit('tophat'),share:1,weather:'clovers',line:'jig',water:'#4dff8a',ads:['KISS ME, I’M NOTHING'],board:['LUCKY NOTHING','POT OF NOTHING'],symbols:['clover','pot'],bulbs:['#34e07a','#ffd54a','#34e07a']},
  easter:{name:'Easter',costumes:kit('bunny'),share:.85,weather:'petals',special:'nest',sky:'linear-gradient(#8fb8ff 0,#c9a8f5 40%,#ffc4dd 70%,#fff0c2 100%)',ads:['HAPPY EASTER','FIND THE EGGS'],board:['EGG-STRA NOTHING','HOPPY NOTHING'],symbols:['egg','bunny'],bulbs:['#ffb3d1','#b3f0c9','#fff2a8']},
  aprilfools:{name:'April Fools',costumes:kit('mustache'),share:.6,special:'fools',ads:['FREE MONEY (NOT)','THIS BANNER IS UPSIDE DOWN'],board:['EVERYTHING','NOTHING... OR IS IT?','SOMETHING!'],symbols:['mustache']},
  cinco:{name:'Cinco de Mayo',costumes:kit('sombrero','maracas','sombrero'),share:1,weather:'confetti',colors:['#1aa35a','#fff','#d81e3a'],ads:['FELIZ CINCO DE MAYO'],board:['NADA DE NADA','FIESTA OF NOTHING'],symbols:['pinata','pepper'],bulbs:['#1aa35a','#fff','#d81e3a']},
  memorial:{name:'Memorial Day',costumes:[],share:0,quiet:true,ads:['REMEMBERING THOSE WHO SERVED'],board:['WE REMEMBER','IN THEIR HONOR'],symbols:['flag'],bulbs:['#d81e3a','#fff','#4a7fe0']},
  flamingoday:{name:'Pink Flamingo Day',costumes:kit('crown'),share:.6,weather:'petals',ornaments:16,sky:'linear-gradient(#3a0630 0,#8a1466 40%,#e0398f 72%,#ff8fc4 100%)',ads:['HAPPY PINK FLAMINGO DAY','23 FLAMINGOS ON JUNE 23'],board:['PINK NOTHING','MAXIMUM FLAMINGO'],symbols:['flamingo','crown'],bulbs:['#ff2e83','#ff9fc4','#ff2e83']},
  july4:{name:'Independence Day',costumes:kit('uncle','sparkler','uncle'),share:1,colors:['#ff3b4f','#fff','#4a8fff'],ads:['HAPPY FOURTH OF JULY','LAND OF THE FREE SLOTS'],board:['FREEDOM FROM STUFF','STARS AND NOTHING'],symbols:['flag','rocket'],bulbs:['#ff3b4f','#fff','#4a8fff'],sparks:true},
  laborday:{name:'Labor Day',costumes:kit('float','shades','float'),share:1,lounge:true,ads:['HAPPY LABOR DAY','NOBODY WORKS HERE'],board:['DOING NOTHING','OFF DUTY'],symbols:['umbrella','sun']},
  halloween:{name:'Halloween',costumes:kit('witch','pumpkin','ghost','vampire','witch','ghost','skeleton'),share:1,weather:'bats',plane:'witch',iris:'#ff2a2a',colors:['#ff8a1f','#c9a0ff','#7dff4a'],sky:'linear-gradient(#05010d 0,#1d0a33 40%,#4a1650 70%,#d8621a 100%)',ads:['HAPPY HALLOWEEN','TRICK OR NOTHING','I\u2019LL GET YOU, MY FLAMINGO'],board:['BOO. NOTHING.','TRICK OR NOTHING','NOTHING TO FEAR'],symbols:['pumpkin','ghost','bat','candy'],bulbs:['#ff8a1f','#c9a0ff','#7dff4a']},
  veterans:{name:'Veterans Day',costumes:[],share:0,quiet:true,ads:['THANK YOU, VETERANS'],board:['THANK YOU','HONORING VETERANS'],symbols:['flag'],bulbs:['#d81e3a','#fff','#4a7fe0']},
  thanksgiving:{name:'Thanksgiving',costumes:kit('pilgrim','pilgrim','turkey','pilgrim'),share:.75,weather:'leaves',colors:['#ff8a1f','#e8b02a','#b83a1f'],ads:['HAPPY THANKSGIVING','GOBBLE NOTHING'],board:['THANKFUL FOR NOTHING','SECOND HELPINGS'],symbols:['pumpkin','pie'],bulbs:['#ff8a1f','#e8b02a','#b83a1f']},
  hanukkah:{name:'Hanukkah',costumes:kit('bluescarf'),share:.9,weather:'sparkle',ads:['HAPPY HANUKKAH'],board:['A GREAT MIRACLE','EIGHT NIGHTS OF IT'],symbols:['dreidel','menorah'],bulbs:['#4a8fff','#fff','#4a8fff']}
 };

 Object.assign(T,MOVIES.T);   // movie themes: preview only, no dates
 for(const k in MOVIES.T)WHEN[k]=()=>null;

 // ---- choose ----------------------------------------------------------------------
 const q=new URLSearchParams(location.search);
 function nevada(){const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,+x.value]));return p}
 const now=nevada(), today=q.get('date')?new Date(q.get('date')+'T00:00:00Z'):D(now.year,now.month,now.day);
 const year=today.getUTCFullYear();
 function activeOn(day){const out=[];
  Object.keys(T).forEach((key,i)=>{for(const y of[day.getUTCFullYear()-1,day.getUTCFullYear()]){const w=WHEN[key](y);if(w&&day>=w[0]&&day<=w[2]){out.push({key,from:w[0],day:w[1],to:w[2],i});break}}});
  // the holiday that finishes soonest leads; the others add a banner and a few costumed birds
  return out.sort((a,b)=>a.to-b.to||a.i-b.i)}
 // the control panel's choice (index.html fetched it): a pin beats the calendar until it runs out, its dates fill the gaps
 const TH=window.THEME||{}, pin=TH.pin&&(!TH.pin.until||Date.now()<TH.pin.until)?TH.pin.key:null;
 const forced=q.get('holiday')||pin;
 let list;
 if(forced==='none')list=[];
 else if(MOVIES.T[forced])list=[{key:forced,from:today,day:today,to:today}];
 else if(T[forced]){let w;for(const y of[year-1,year,year+1,year+2]){w=WHEN[forced](y);if(w&&today<=w[2])break}list=[{key:forced,from:w[0],day:w[1],to:w[2]}]}
 else list=activeOn(today);
 if(!list.length&&forced!=='none'){const d=today.toISOString().slice(5,10),x=(TH.dates||[]).find(x=>MOVIES.T[x.key]&&(x.from<=x.to?d>=x.from&&d<=x.to:d>=x.from||d<=x.to));
  if(x)list=[{key:x.key,from:today,day:today,to:today}]}
 const main=list[0]?Object.assign({key:list[0].key,date:list[0].day},T[list[0].key]):null;
 const extras=list.slice(1).map(x=>Object.assign({key:x.key,date:x.day},T[x.key]));
 if(main){document.documentElement.dataset.holiday=main.key}
 const all=main?[main,...extras]:[];
 return{main,extras,forced:!!forced,today,nevada,T,WHEN,activeOn,PIECES:H,has:k=>all.some(t=>t.key===k),get:k=>all.find(t=>t.key===k)}
})();
window.HOL=HOL;
