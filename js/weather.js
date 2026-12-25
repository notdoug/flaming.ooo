// Snarky Las Vegas weather for the flip board. Readings: National Weather Service, station KLAS (free, no key).
// Lines must be 20 characters or fewer. Preview: ?temp=112&sky=rain&wind=35&hum=6
const Weather=(()=>{
const L=s=>s.trim().split('\n');
const BANK={
 inferno:L(`THE FLAMINGOS POACH
SURFACE OF THE SUN
SATAN WANTS A FAN
YOUR SHOES MELTED
EGGS FRY THEMSELVES
BUT IT'S A DRY HEAT
SO IS AN OVEN
SEATBELT BRAND YOU
ICE IS A RUMOR
LIZARDS WANT AC
DO NOT LICK THE CAR
SWEAT? WHAT SWEAT?
HELL CALLED. JEALOUS
YOU ARE NOW SOUP
SIDEWALK SAYS NO
SHADE $40 AN HOUR
POOL IS NOW BROTH
WHO CHOSE THIS CITY`),
 hot:L(`HOT. SHOCKING NEWS
PANTS ARE A MISTAKE
HYDRATE, YOU RAISIN
SUNSCREEN. YES, YOU
AC BILL SENDS LOVE
TOO HOT TO GAMBLE
JUST KIDDING, GAMBLE
YOUR CAR IS A KILN
TOURISTS TURNING RED
SPF 9000 ADVISED
MELTING, BUT CHIC
THIGHS MEET LEATHER
STAY IN THE CASINO
WARM. LIKE, RUDE
DEODORANT RESIGNS
ICED EVERYTHING`),
 nice:L(`SUSPICIOUSLY NICE
ENJOY IT. BOTH DAYS
GO OUTSIDE, GOBLIN
NO NOTES. WEIRD
PATIO OR NOTHING
CALIFORNIA IS MAD
EVEN LOCALS SMILE
PERFECT. YOU'RE IN
WINDOWS OPEN. WILD
TOUCH SOME GRAVEL
IT WON'T LAST
NATURE IS BRAGGING
NO EXCUSES TODAY
FLAMINGO APPROVED
QUIT WHILE AHEAD
SKIP WORK. ALLEGEDLY`),
 cool:L(`LOCALS FOUND PARKAS
BASICALLY ARCTIC
SWEATER, DRAMATIC
TOURISTS IN SHORTS
POOL PARTY CANCELLED
HOODIE SEASON, BABY
UGG BOOTS ACTIVATED
NIPPY. EMOTIONALLY
BRING A JACKET, HERO
DESERTS GET COLD TOO
WHO LEFT AC ON
FLAMINGO ON ONE LEG
SOUP AS A LIFESTYLE
MINNESOTA LAUGHS
SCARF? IN THIS TOWN?
HEATER SMELLS WEIRD`),
 cold:L(`VEGAS HAS FROSTBITE
COVER YOUR CACTUS
ICE. ON PURPOSE?
FLAMINGO WANTS SOCKS
THIS WASN'T PROMISED
SIN CITY, SNOW GLOBE
PIPES FILE COMPLAINT
BRR. SUE SOMEONE
SCRAPE ICE WITH ACE
YOUR ROOM KEY WORKS
STAY INSIDE AND LOSE
LAWN CHAIR REGRETS`),
 wind:L(`HOLD YOUR TOUPEE
FREE DIRT FACIAL
TRASH CANS MIGRATING
PALM TREES PANICKING
HAIR BY HURRICANE
YOUR HAT'S IN UTAH
EAT SAND, IT'S FREE
TRAMPOLINE AIRBORNE
LITERALLY BLOWN AWAY
SKIRTS BEWARE
DUST: THE OTHER RAIN
CHIHUAHUA ADVISORY`),
 rain:L(`SKY IS LEAKING
DRIVERS: BAFFLED
FLASH FLOOD, BABY
WHAT IS THIS WET
CACTI ARE THRILLED
UMBRELLA? NEVER MET
ROADS NOW RIVERS
COMPED CAR WASH
EVERYBODY PANIC
SEVEN DROPS. CHAOS
SMELLS LIKE CREOSOTE
DON'T DRIVE INTO IT`),
 storm:L(`SKY HAS OPINIONS
ZEUS IS ON A HEATER
THUNDER. VERY EXTRA
UNPLUG THE FLAMINGO
GOLFERS, RECONSIDER
MONSOON DRAMA QUEEN`),
 snow:L(`SNOW?! CALL SOMEONE
PIGS ALSO FLYING
SCHOOL IS CANCELLED
ONE FLAKE. MAYHEM
FLAMINGO SAYS NOPE`),
 dust:L(`CHEWY AIR TODAY
MARS CALLED, TWINS
BREATHE LATER
VISIBILITY: LOL`),
 cloud:L(`CLOUDS. EXOTIC
SUN CALLED IN SICK
GRAY. VERY SEATTLE
LOCALS CONFUSED
SKY ON ENERGY SAVER
MOODY. LIKE YOU`),
 clear:L(`SUN: STILL EMPLOYED
BLUE SKY AGAIN. YAWN
NOT A CLOUD. NOT ONE
SQUINT RESPONSIBLY`),
 dry:L(`LIPS SOLD SEPARATELY
SKIN NOW PARCHMENT
MOISTURE NOT FOUND
YOU ARE JERKY
NOSEBLEED SEASON
LOTION OR CRUMBLE
STATIC SHOCK CITY
HUMIDITY: LOL NO`),
 humid:L(`IS THIS FLORIDA?
HAIR HAS GIVEN UP
MOIST. SORRY
SOUP FOR AIR`),
 night:L(`DARK OUT. BET ANYWAY
MOON IS COMPED
BEDTIME IS A MYTH
COYOTES SAY HI
NEON IS OUR SUNSHINE
GO TO BED. OR DON'T`),
 morning:L(`UP EARLY? OR LATE?
SUNRISE, NO REFUNDS
BUFFET O'CLOCK
COFFEE BEFORE CARDS`),
};
// shuffled decks: every line in a pile shows once before any repeats
const decks={};
function draw(k){let d=decks[k];if(!d||!d.length){d=decks[k]=BANK[k].slice();for(let i=d.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[d[i],d[j]]=[d[j],d[i]]}}return d.pop()}

let now=null,at=0;
const q=new URLSearchParams(location.search),preview=q.has('temp');
const c2f=c=>c*9/5+32,kmh2mph=k=>k*.621371;
function read(p){const t=p.temperature&&p.temperature.value;
 if(t==null||Date.now()-Date.parse(p.timestamp)>3*3600e3)return null;
 return{temp:Math.round(c2f(t)),sky:p.textDescription||'',wind:Math.round(kmh2mph(Math.max(p.windSpeed?.value||0,p.windGust?.value||0))),hum:p.relativeHumidity?.value}}
function load(){
 if(preview){now={temp:+q.get('temp'),sky:q.get('sky')||'clear',wind:+q.get('wind')||0,hum:q.has('hum')?+q.get('hum'):null};at=Date.now();return}
 if(document.hidden&&now)return;
 fetch('https://api.weather.gov/stations/KLAS/observations/latest').then(r=>r.json()).then(j=>{const w=read(j.properties);if(w){now=w;at=Date.now()}}).catch(()=>{})}
load();setInterval(load,10*60e3);document.addEventListener('visibilitychange',()=>!document.hidden&&Date.now()-at>10*60e3&&load());

function moods(hour){const s=now.sky.toLowerCase(),t=now.temp,m=[t>=105?'inferno':t>=90?'hot':t>=68?'nice':t>=45?'cool':'cold'];
 const sky=/thunder/.test(s)?'storm':/snow|sleet|ice/.test(s)?'snow':/rain|drizzle|shower/.test(s)?'rain':/dust|sand|haze|smoke/.test(s)?'dust':/overcast|mostly cloudy|fog/.test(s)?'cloud':/clear|fair|sunny/.test(s)&&hour>=8&&hour<17?'clear':null;
 if(sky)m.push(sky);
 if(now.wind>=18)m.push('wind');
 if(now.hum!=null){if(now.hum<=12)m.push('dry');else if(now.hum>=55)m.push('humid')}
 if(hour>=22||hour<5)m.push('night');else if(hour<9)m.push('morning');
 return m}
// the icon beside the temperature
const svg=d=>'<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
const CLOUD=(y,c)=>'<path d="M7 '+y+'h10a4 4 0 0 0 0-8a6 6 0 0 0-11.5 1.5A3.3 3.3 0 0 0 7 '+y+'Z" stroke="'+c+'"/>';
const ICON={sun:'<circle cx="12" cy="12" r="4.5" fill="#ffd54a" stroke="#ffd54a"/><path stroke="#ffd54a" d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M5 5l1.8 1.8M17.2 17.2L19 19M5 19l1.8-1.8M17.2 6.8L19 5"/>',
 moon:'<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z" fill="#cfd8ff" stroke="#cfd8ff"/>',
 cloud:CLOUD(18,'#dfe8ff'),
 rain:CLOUD(15,'#dfe8ff')+'<path stroke="#6fd0ff" d="M8 18l-1 3M12.5 18l-1 3M17 18l-1 3"/>',
 storm:CLOUD(14,'#dfe8ff')+'<path stroke="#ffd54a" d="M13 14l-3 4.5h4L11 23"/>',
 snow:CLOUD(15,'#dfe8ff')+'<path stroke="#fff" stroke-width="3" d="M8 19.5h.01M12 21.5h.01M16 19.5h.01"/>',
 wind:'<path stroke="#9ff" d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7"/>',
 dust:'<path stroke="#e0a870" d="M4 7h12M8 11h12M3 15h13M7 19h11"/>'};
const sky=()=>{const s=now.sky.toLowerCase();return/thunder/.test(s)?'storm':/snow|sleet|ice/.test(s)?'snow':/rain|drizzle|shower/.test(s)?'rain':/dust|sand|haze|smoke/.test(s)?'dust':/overcast|mostly cloudy|fog|^cloudy/.test(s)?'cloud':null};
// temperature and icon for the label, or null until there is a fresh reading
function reading(hour){if(!now||Date.now()-at>3*3600e3)return null;
 const k=sky()||(now.wind>=18?'wind':hour>=19||hour<6?'moon':'sun');
 return{temp:now.temp+'°',icon:svg(ICON[k]),sky:now.sky.toUpperCase()}}
let turn=0;
// next joke, or null until there is a fresh reading
function next(hour){if(!reading(hour))return null;const m=moods(hour);return draw(m[turn++%m.length])}
// what it is like out there, for js/outside.js
function outside(){return!now||Date.now()-at>3*3600e3?null:{kind:sky(),sky:now.sky,temp:now.temp,wind:now.wind}}
return{next,reading,outside,BANK}
})();
