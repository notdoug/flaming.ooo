// Which holiday is on, and what each one puts on the birds, the reels, the board and the plane.
// Dates run on Nevada time. Preview with ?holiday=christmas (keys below), ?date=2027-02-01, or ?nye for the last seconds of the year.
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

 // ---- the themes. costumes: names from js/wardrobe.js, handed to the birds in turn. share: how many birds dress up.
 const T={
  christmas:{name:'Christmas', sky:'linear-gradient(#040a24 0,#0b1f4a 38%,#1f4a7a 70%,#7fa8c8 100%)',costumes:['santa','antlers','santa','scarf','santa'],share:1,weather:'snow',colors:['#ff3b4f','#34e07a','#fff'],
   ads:['MERRY CHRISTMAS FROM FLAMING.OOO','HO HO NOTHING'],board:['MERRY NOTHING','HO HO NOTHING','NOTHING, GIFT WRAPPED'],symbols:['present','tree'],special:'sleigh',plane:'santa',bulbs:['#ff2a2a','#34e07a','#fff']},
  newyear:{name:'New Year', sky:'linear-gradient(#05030f 0,#1a1046 45%,#4a1f7a 78%,#c9962e 100%)',ground:'#6a5a8a',costumes:['party','year','party','blower','year'],share:1,weather:'confetti',ads:['HAPPY NEW YEAR','NEW YEAR, SAME NOTHING'],board:['HAPPY NEW NOTHING','COUNTDOWN'],symbols:['clock','glass'],bulbs:['#ffd54a','#fff','#6ff'],sparks:true},
  lunar:{name:'Lunar New Year', sky:'linear-gradient(#1a0208 0,#4a0a16 45%,#8f1a1f 76%,#e08a2e 100%)',ground:'#8a4a2a',costumes:[],share:0,weather:'petals',line:'dragon',colors:['#ff2a2a','#ffd54a'],ads:['HAPPY LUNAR NEW YEAR'],board:['FORTUNE AND NOTHING','LUCKY NOTHING'],symbols:['envelope','lantern'],bulbs:['#ff2a2a','#ffd54a','#ff2a2a'],sparks:true},
  mardigras:{name:'Mardi Gras', sky:'linear-gradient(#12032a 0,#3a0f66 45%,#6d1fb0 74%,#1a9c56 100%)',ground:'#5a4a86',costumes:['mask','beads','mask','beads'],share:1,weather:'beads',line:'parade',colors:['#8a2be2','#1aa35a','#ffc400'],ads:['LAISSEZ LES BONS TEMPS ROULER'],board:['THROW ME NOTHING','BONS TEMPS, RIEN'],symbols:['mask','crown'],bulbs:['#8a2be2','#1aa35a','#ffc400']},
  valentine:{name:'Valentine’s Day', sky:'linear-gradient(#2a0620 0,#7a1648 45%,#d8487a 76%,#ffc0cc 100%)',ground:'#f0a8b8',costumes:['bowtie'],share:.15,weather:'hearts',line:'heart',ads:['BE MINE (CIRCLE NOTHING)','I LOVE NOTHING MORE THAN YOU'],board:['LOVE AND NOTHING','U R MY NOTHING','BE MINE'],symbols:['heart','ring'],bulbs:['#ff2e83','#ff9fc4','#fff']},
  stpatrick:{name:'St. Patrick’s Day', sky:'linear-gradient(#041a1a 0,#0c4a3a 45%,#2a8a4a 76%,#d8e08a 100%)',ground:'#3f8f3a',costumes:['tophat'],share:1,weather:'clovers',line:'jig',water:'#4dff8a',ads:['KISS ME, I’M NOTHING'],board:['LUCKY NOTHING','POT OF NOTHING'],symbols:['clover','pot'],bulbs:['#34e07a','#ffd54a','#34e07a']},
  easter:{name:'Easter',ground:'#8fc46a',costumes:['bunny'],share:.85,weather:'petals',special:'nest',sky:'linear-gradient(#8fb8ff 0,#c9a8f5 40%,#ffc4dd 70%,#fff0c2 100%)',ads:['HAPPY EASTER','FIND THE EGGS'],board:['EGG-STRA NOTHING','HOPPY NOTHING'],symbols:['egg','bunny'],bulbs:['#ffb3d1','#b3f0c9','#fff2a8']},
  aprilfools:{name:'April Fools',costumes:['mustache'],share:.6,special:'fools',ads:['FREE MONEY (NOT)','THIS BANNER IS UPSIDE DOWN'],board:['EVERYTHING','NOTHING... OR IS IT?','SOMETHING!'],symbols:['mustache']},
  cinco:{name:'Cinco de Mayo', sky:'linear-gradient(#1a0838 0,#7a1a5a 42%,#e0562a 74%,#ffc84a 100%)',ground:'#d08a4a',costumes:['sombrero','maracas','sombrero'],share:1,weather:'confetti',colors:['#1aa35a','#fff','#d81e3a'],ads:['FELIZ CINCO DE MAYO'],board:['NADA DE NADA','FIESTA OF NOTHING'],symbols:['pinata','pepper'],bulbs:['#1aa35a','#fff','#d81e3a']},
  memorial:{name:'Memorial Day',costumes:[],share:0,quiet:true,ads:['REMEMBERING THOSE WHO SERVED'],board:['WE REMEMBER','IN THEIR HONOR'],symbols:['flag'],bulbs:['#d81e3a','#fff','#4a7fe0']},
  flamingoday:{name:'Pink Flamingo Day',ground:'#e88ab0',costumes:['crown'],share:.6,weather:'petals',ornaments:16,sky:'linear-gradient(#3a0630 0,#8a1466 40%,#e0398f 72%,#ff8fc4 100%)',ads:['HAPPY PINK FLAMINGO DAY','23 FLAMINGOS ON JUNE 23'],board:['PINK NOTHING','MAXIMUM FLAMINGO'],symbols:['flamingo','crown'],bulbs:['#ff2e83','#ff9fc4','#ff2e83']},
  july4:{name:'Independence Day', sky:'linear-gradient(#030818 0,#0c1f52 48%,#2a3f8a 74%,#a83a52 100%)',ground:'#4a7a3a',costumes:['uncle','sparkler','uncle'],share:1,colors:['#ff3b4f','#fff','#4a8fff'],ads:['HAPPY FOURTH OF JULY','LAND OF THE FREE SLOTS'],board:['FREEDOM FROM STUFF','STARS AND NOTHING'],symbols:['flag','rocket'],bulbs:['#ff3b4f','#fff','#4a8fff'],sparks:true},
  laborday:{name:'Labor Day', sky:'linear-gradient(#1a6fc0 0,#4aa8e0 45%,#8fd4ea 74%,#ffe2a8 100%)',ground:'#e6c48a',costumes:['float','shades','float'],share:1,lounge:true,ads:['HAPPY LABOR DAY','NOBODY WORKS HERE'],board:['DOING NOTHING','OFF DUTY'],symbols:['umbrella','sun']},
  halloween:{name:'Halloween',ground:'#4a3a2a',costumes:['witch','pumpkin','ghost','vampire','witch','ghost','skeleton'],share:1,weather:'bats',plane:'witch',iris:'#ff2a2a',colors:['#ff8a1f','#c9a0ff','#7dff4a'],sky:'linear-gradient(#05010d 0,#1d0a33 40%,#4a1650 70%,#d8621a 100%)',ads:['HAPPY HALLOWEEN','TRICK OR NOTHING','I\u2019LL GET YOU, MY FLAMINGO'],board:['BOO. NOTHING.','TRICK OR NOTHING','NOTHING TO FEAR'],symbols:['pumpkin','ghost','bat','candy'],bulbs:['#ff8a1f','#c9a0ff','#7dff4a']},
  veterans:{name:'Veterans Day',costumes:[],share:0,quiet:true,ads:['THANK YOU, VETERANS'],board:['THANK YOU','HONORING VETERANS'],symbols:['flag'],bulbs:['#d81e3a','#fff','#4a7fe0']},
  thanksgiving:{name:'Thanksgiving', sky:'linear-gradient(#2a0f1a 0,#6a2a1f 45%,#c8602a 74%,#ffc46a 100%)',ground:'#a8682e',costumes:['pilgrim','pilgrim','turkey','pilgrim'],share:.75,weather:'leaves',colors:['#ff8a1f','#e8b02a','#b83a1f'],ads:['HAPPY THANKSGIVING','GOBBLE NOTHING'],board:['THANKFUL FOR NOTHING','SECOND HELPINGS'],symbols:['pumpkin','pie'],bulbs:['#ff8a1f','#e8b02a','#b83a1f']},
  hanukkah:{name:'Hanukkah', sky:'linear-gradient(#030a26 0,#0c2460 48%,#2a56a8 76%,#a8c8f0 100%)',ground:'#7f9cc8',costumes:['bluescarf'],share:.9,weather:'sparkle',ads:['HAPPY HANUKKAH'],board:['A GREAT MIRACLE','EIGHT NIGHTS OF IT'],symbols:['dreidel','menorah'],bulbs:['#4a8fff','#fff','#4a8fff']}
 };

 // movie themes have no dates of their own; /sky/ loads this file without them
 const MV=window.MOVIES?MOVIES.T:{};
 Object.assign(T,MV);for(const k in MV)WHEN[k]=()=>null;

 // ---- choose ----------------------------------------------------------------------
 const q=new URLSearchParams(location.search);
 // ?nye moves this page's clock to New Year's Eve in Nevada (eight hours behind UTC), 20 seconds before midnight or as many as it says
 const shift=q.has('nye')?Date.UTC(new Date().getUTCFullYear()+1,0,1,8)-1000*(+q.get('nye')||20)-Date.now():0,time=()=>Date.now()+shift;
 function nevada(){const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric',hourCycle:'h23'}).formatToParts(new Date(time())).map(x=>[x.type,+x.value]));return p}
 const now=nevada(), today=q.get('date')?new Date(q.get('date')+'T00:00:00Z'):D(now.year,now.month,now.day);
 const year=today.getUTCFullYear();
 // One holiday a day. In date order: a holiday keeps its day after, and the next one starts when it is over, but every holiday
 // has its own day (Christmas: the 24th and 25th), so a long one before it ends the day before. Two on the same day: the first in
 // WHEN has the day; the other has the week before it, or carries on afterwards if it lasts longer (Hanukkah).
 function seasons(year){const all=[],keys=Object.keys(WHEN);
  for(const y of[year-1,year,year+1])for(const key of keys){const w=WHEN[key](y);if(w)all.push({key,from:w[0],own:key==='christmas'?add(w[1],-1):w[1],day:w[1],to:w[2]})}
  all.sort((a,b)=>a.own-b.own||a.to-b.to||keys.indexOf(a.key)-keys.indexOf(b.key));
  const out=[];
  for(const b of all){const a=out[out.length-1];
   if(a&&b.own>a.day){if(a.to>=b.own)a.to=add(b.own,-1)}
   else if(a&&b.to<=a.to){if(a.from<a.own){out.splice(-1,0,Object.assign({},b,{from:a.from,to:add(a.own,-1)}));a.from=a.own}continue}
   if(a&&b.from<=a.to)b.from=add(a.to,1);
   if(b.from<=b.to)out.push(b)}
  return out}
 const activeOn=day=>seasons(day.getUTCFullYear()).filter(h=>day>=h.from&&day<=h.to);
 // the control panel's choice (index.html fetched it): a pick beats the calendar until it runs out, its dates fill the gaps
 const TH=window.THEME||{}, pin=TH.pin&&(!TH.pin.until||Date.now()<TH.pin.until)?TH.pin.key:null;
 const forced=q.get('holiday')||pin;
 let list;
 if(forced==='none')list=[];
 else if(forced&&!T[forced]&&!window.MOVIES)list=[];
 else if(MV[forced])list=[{key:forced,from:today,day:today,to:today}];
 else if(T[forced]){let w;for(const y of[year-1,year,year+1,year+2]){w=WHEN[forced](y);if(w&&today<=w[2])break}list=[{key:forced,from:w[0],day:w[1],to:w[2]}]}
 else list=activeOn(today);
 if(!list.length&&forced!=='none'){const d=today.toISOString().slice(5,10),x=(TH.dates||[]).find(x=>MV[x.key]&&(x.from<=x.to?d>=x.from&&d<=x.to:d>=x.from||d<=x.to));
  if(x)list=[{key:x.key,from:today,day:today,to:today}]}
 const main=list[0]?Object.assign({key:list[0].key,date:list[0].day},T[list[0].key]):null;
 const extras=list.slice(1).map(x=>Object.assign({key:x.key,date:x.day},T[x.key]));
 if(main){document.documentElement.dataset.holiday=main.key}
 const all=main?[main,...extras]:[];
 return{main,extras,seasons,forced:!!(forced&&T[forced]),today,nevada,time,T,WHEN,activeOn,has:k=>all.some(t=>t.key===k),get:k=>all.find(t=>t.key===k)}
})();
window.HOL=HOL;
