// The house changes games on every visit: slots (slot.js), blackjack, roulette or craps, in the same cabinet.
// All free, all pay nothing. Preview one with ?game=slots|blackjack|roulette|craps.
'use strict';
(()=>{
 const NAMES=['slots','blackjack','roulette','craps'];
 let last=null;try{last=localStorage.getItem('game')}catch{}
 const asked=new URLSearchParams(location.search).get('game');
 const game=NAMES.includes(asked)?asked:pickOne(NAMES.filter(n=>n!==last));
 try{localStorage.setItem('game',game)}catch{}
 if(game==='slots')return;

 const box=$('#slot'),stage=box.querySelector('.reels'),msg=$('#msg'),old=$('#pull');
 box.querySelector('h2').textContent=game.toUpperCase();
 $('#lever').remove();
 stage.className='reels felt '+game;stage.innerHTML='';
 const bar=document.createElement('div');bar.className='bar2';old.replaceWith(bar);
 let busy=false,bird=false,lastUser=0;
 const el=(cls,text,parent)=>{const e=document.createElement('div');e.className=cls;if(text!=null)e.textContent=text;if(parent)parent.appendChild(e);return e};
 const button=(label,cls,fn)=>{const b=document.createElement('button');b.type='button';b.className='go '+cls;b.textContent=label;b.addEventListener('click',()=>{lastUser=performance.now();fn()});bar.appendChild(b);return b};
 const later=(ms,fn)=>setTimeout(fn,calm?Math.min(ms,120):ms);
 const lock=on=>bar.querySelectorAll('button').forEach(b=>b.disabled=on);
 function win(text){box.classList.add('win');msg.textContent=text||'YOU WIN: ABSOLUTELY NOTHING';Sound.win();FX.chips();setTimeout(()=>box.classList.remove('win'),3200)}
 function lose(text){msg.textContent=bird?'THE FLAMINGO LOST. NAP TIME.':text;Sound.lose()}

 let play; // what a flamingo does when it walks up
 const GAMES={
  blackjack(){
   const house=el('hand',null,stage),me=el('hand',null,stage);
   let deck=[],mine=[],theirs=[],live=false;
   const draw=()=>{if(!deck.length){for(const s of'♠♥♦♣')for(const r of['A','2','3','4','5','6','7','8','9','10','J','Q','K'])deck.push({r,s});deck.sort(()=>Math.random()-.5)}return deck.pop()};
   const total=h=>{let t=0,a=false;for(const c of h){const v=c.r==='A'?1:+c.r||10;t+=v;a=a||v===1}return a&&t<12?t+10:t};
   const card=(c,hide)=>{const e=el('card'+(hide?' back':'♥♦'.includes(c.s)?' red':''),hide?'':c.r+c.s);return e};
   const show=()=>{house.replaceChildren(...theirs.map((c,i)=>card(c,live&&i===1)));me.replaceChildren(...mine.map(c=>card(c)));
    deal.hidden=live;hit.hidden=stand.hidden=!live;
    if(live)msg.textContent=(bird?'FLAMINGO HAS ':'YOU HAVE ')+total(mine)+' · DEALER SHOWS '+total([theirs[0]])};
   const end=()=>{live=false;busy=false;show();lock(false);bird=false};
   const finish=()=>{const p=total(mine);
    if(p<=21)while(total(theirs)<17)theirs.push(draw());
    const d=total(theirs),mineIs=bird?'FLAMINGO':'YOU';
    live=false;show();
    if(p>21)lose('BUST! '+p+'. YOU LOSE NOTHING');
    else if(d>21||p>d)win(mineIs+' '+p+', DEALER '+d+': WINNER OF NOTHING');
    else if(p===d){msg.textContent='PUSH AT '+p+'. NOTHING CHANGES HANDS';Sound.clunk()}
    else lose('DEALER '+d+' BEATS '+p+'. THAT COSTS NOTHING');
    end()};
   const start=()=>{box.classList.remove('win');live=true;mine=[draw(),draw()];theirs=[draw(),draw()];Sound.clunk();show();
    if(total(mine)===21){live=false;show();win('BLACKJACK! NOTHING, PAID 3 TO 2');end()}
    else if(total(theirs)===21){live=false;show();lose('DEALER HAS BLACKJACK. YOU LOSE NOTHING');end()}};
   const take=()=>{mine.push(draw());Sound.tick();show();if(total(mine)>=21)finish()};
   const deal=button('DEAL','',start),hit=button('HIT','',()=>{if(live)take()}),stand=button('STAND','alt',()=>{if(live)finish()});
   theirs=[draw(),draw()];mine=[draw(),draw()];live=true;show();live=false;deal.hidden=false;hit.hidden=stand.hidden=true;
   house.replaceChildren(card(theirs[0]),card(theirs[1],true));msg.textContent='FREE TO PLAY · PAYS NOTHING';
   play=()=>{lock(true);busy=true;start();const think=()=>{if(!live)return;total(mine)<17?(take(),live&&later(900,think)):finish()};later(900,think)};
  },

  roulette(){
   const ORDER=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
   const RED=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36],color=n=>n===0?'green':RED.includes(n)?'red':'black';
   const FILL={red:'#ff2e63',black:'#3b1f7a',green:'#12b886'},step=360/37;
   const pt=a=>(98*Math.sin(a*Math.PI/180)).toFixed(2)+' '+(-98*Math.cos(a*Math.PI/180)).toFixed(2);
   const wrap=el('wheel',null,stage),svg=svgEl('svg',{viewBox:'-100 -100 200 200'},wrap);
   ORDER.forEach((n,i)=>{svgEl('path',{d:'M0 0L'+pt((i-.5)*step)+'A98 98 0 0 1 '+pt((i+.5)*step)+'Z',fill:FILL[color(n)],stroke:'#ffd54a','stroke-width':1},svg);
    svgEl('text',{transform:'rotate('+i*step+') translate(0 -83)',fill:'#fff','font-size':10,'font-weight':700,'text-anchor':'middle'},svg).textContent=n});
   svgEl('circle',{r:58,fill:'#ffc23a',stroke:'#fff6e3','stroke-width':5},svg);
   el('ball',null,wrap);const hub=el('hub','?',wrap);
   let turn=0;
   const go=pick=>{if(busy)return;busy=true;lock(true);box.classList.remove('win');
    const i=Math.floor(Math.random()*37),n=ORDER[i];
    turn+=1440+((360-i*step-turn%360)+360)%360;svg.style.transform='rotate('+turn+'deg)';hub.textContent='…';hub.className='hub';
    msg.textContent=(bird?'THE FLAMINGO BETS ':'YOU BET ')+pick.toUpperCase();Sound.clunk();const ticker=setInterval(Sound.tick,110);
    later(3100,()=>{clearInterval(ticker);hub.textContent=n;hub.className='hub '+color(n);
     const what=n+' '+color(n).toUpperCase();
     color(n)===pick?win(what+'! YOU WIN NOTHING'+(pick==='green'?', 35 TIMES':'')):lose(what+'. YOU LOSE NOTHING');
     busy=false;bird=false;lock(false)})};
   for(const c of['red','green','black'])button(c.toUpperCase(),c,()=>go(c));
   msg.textContent='PICK A COLOR · PAYS NOTHING';
   play=()=>go(pickOne(['red','red','black','black','green']));
  },

  craps(){
   const puck=el('puck','COME OUT ROLL',stage),dice=el('dice',null,stage);
   const PIPS=[[4],[2,6],[2,4,6],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
   const die=()=>{const d=el('die',null,dice);for(let i=0;i<9;i++)el('',null,d);d.set=v=>[...d.children].forEach((p,i)=>p.className=PIPS[v-1].includes(i)?'on':'');return d};
   const a=die(),b=die(),six=()=>1+Math.floor(Math.random()*6);a.set(3);b.set(4);
   let point=0;
   const roll=()=>{if(busy)return;busy=true;lock(true);box.classList.remove('win');msg.textContent=bird?'THE FLAMINGO IS ROLLING…':'ROLLING…';
    dice.classList.add('rolling');Sound.clunk();const shake=setInterval(()=>{a.set(six());b.set(six());Sound.tick()},90);
    later(900,()=>{clearInterval(shake);dice.classList.remove('rolling');const x=six(),y=six(),n=x+y;a.set(x);b.set(y);
     if(!point){
      if(n===7||n===11)win(n+'! WINNER OF NOTHING');
      else if(n===2||n===3||n===12)lose('CRAPS '+n+'. YOU LOSE NOTHING');
      else{point=n;msg.textContent='ROLL ANOTHER '+n+' BEFORE A 7';Sound.clunk()}}
     else if(n===point){point=0;win(n+'! POINT MADE: NOTHING FOR ALL')}
     else if(n===7){point=0;lose('SEVEN OUT. NOTHING IS LOST')}
     else{msg.textContent=n+'. STILL LOOKING FOR '+point;Sound.clunk()}
     puck.textContent=point?'POINT IS '+point:'COME OUT ROLL';puck.classList.toggle('on',!!point);
     busy=false;bird=false;lock(false)})};
   button('ROLL','',roll);
   msg.textContent='FREE TO PLAY · PAYS NOTHING';
   play=roll;
  }
 };
 GAMES[game]();

 // same shape as the slot machine, so the flamingos can play whatever is on the floor
 Slot=window.Slot={spin(byBird){if(busy)return false;bird=!!byBird;if(!byBird)lastUser=performance.now();play();return true},
  get busy(){return busy},idleFor:()=>performance.now()-lastUser,el:box};
})();
