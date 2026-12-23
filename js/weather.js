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
// the plain reading, so the joke has a number to go with it
function report(){const s=now.sky.toUpperCase(),full=now.temp+'° '+(s||'IN VEGAS');
 return full.length<=20?full:now.temp+'° AT THE AIRPORT'}
let n=0,turn=0;
// next board line, or null until there is a fresh reading
function next(hour){if(!now||Date.now()-at>3*3600e3)return null;
 if(n++%4===0)return report();
 const m=moods(hour);return draw(m[turn++%m.length])}
return{next,report:()=>now&&report(),BANK}
})();
