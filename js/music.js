// What plays when sound is on: a tune for each dance, and the quiet evening music between them.
// Every tune is written against the dance's own clock (t, seconds since the line formed), the same one DANCES in
// js/flock.js moves the birds by. Change a move's speed there and change its pulse here.
'use strict';
const Music=(()=>{
 // notes by name, '.' is a rest, '-' holds the one before
 const hz=n=>{const m=/^([A-G])(#|b)?(\d)$/.exec(n);return 440*2**(({C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]]+(m[2]==='#'?1:m[2]?-1:0)+(+m[3]+1)*12-69)/12)};
 const tune=s=>{const out=[];for(const w of s.trim().split(/\s+/))if(w==='-'&&out.length)out[out.length-1].len++;else out.push({f:w==='.'||w==='-'?0:hz(w),len:1,at:0});let at=0;for(const n of out){n.at=at;at+=n.len}out.size=at;return out};
 // every step of a pulse that falls inside this slice of the dance
 const every=(a,b,step,off,fn)=>{for(let k=Math.max(0,Math.ceil((a-off)/step-1e-9));off+k*step<b;k++){const t=off+k*step;if(t>=a)fn(k,t)}};
 const play=(a,b,notes,step,off,fn)=>every(a,b,step,off,(k,t)=>{const i=k%notes.size,n=notes.find(n=>n.at===i);if(n&&n.f)fn(n.f,n.len*step,t)});

 const SHOW=tune('G4 A4 B4 D5 E5 - D5 . C5 D5 E5 G5 F#5 - D5 . G4 A4 B4 D5 G5 - E5 . F#5 E5 D5 B4 G4 - G5 .');
 const CANCAN=tune('D4 - - - E4 G4 F#4 E4 A4 - A4 - A4 B4 F#4 G4 E4 - E4 - E4 G4 F#4 E4 D4 D5 C#5 B4 A4 G4 F#4 E4');
 const JIG=tune('B4 G4 G4 D4 G4 G4 B4 G4 B4 D5 C5 B4 C5 A4 A4 E4 A4 A4 C5 A4 C5 E5 D5 C5 B4 G4 G4 D4 G4 G4 B4 G4 B4 D5 C5 B4 C5 B4 C5 A4 D5 C5 B4 - G4 G4 - .');
 const CLUCK=tune('C5 C5 D5 D5 A4 A4 G4 . C5 C5 D5 D5 E5 - C5 .');
 const BOOGIE=tune('C3 E3 G3 A3 A#3 A3 G3 E3 C3 E3 G3 A3 A#3 A3 G3 E3 F3 A3 C4 D4 D#4 D4 C4 A3 C3 E3 G3 A3 A#3 A3 G3 E3');
 const RIFF=tune('E2 E2 G2 E2 E2 A2 E2 A#2 E2 E2 G2 E2 D3 - C3 -');
 const CONGA=tune('C5 . E5 . G5 . A5 - . . G5 . E5 . C5 - D5 . F5 . A5 . B5 - . . A5 . F5 . G5 -');
 const PARADE=tune('C5 - E5 G5 C6 - G5 - A5 - F5 A5 G5 - - . F5 - D5 F5 E5 - G5 - D5 E5 F5 D5 C5 - - .');
 const DRAGON=tune('A4 - C5 D5 E5 - G5 E5 D5 - E5 D5 C5 - A4 - G4 - A4 C5 D5 - E5 D5 C5 D5 C5 A4 A4 - - .');
 const WALTZ=tune('E5 - G5 - - F5 E5 - - C5 - - D5 - F5 - - E5 D5 - - - - .');

 // v is the band: v.note(freq, t, length, wave, volume, extra) and v.hit(t, filter, freq, length, volume, q)
 const lead=(v,f,d,t,w,vol,x)=>v.note(f,t,d*.95,w||'square',vol||.045,x);
 const kick=(v,t,vol)=>v.note(120,t,.16,'sine',vol||.3,{to:45});
 const snare=(v,t,vol)=>v.hit(t,'bandpass',1900,.11,vol||.11,.8);
 const hat=(v,t,vol)=>v.hit(t,'highpass',7000,.035,vol||.035);
 const clap=(v,t)=>{for(const s of[0,.012,.026])v.hit(t+s,'bandpass',1300,.07,.09,1.4)};
 const brass={kind:'lowpass',cut:2400},soft={kind:'lowpass',cut:1100};
 const oompah=(v,k,t,root,fifth)=>{if(k%2===0){v.note(hz(k%4?fifth:root),t,.17,'triangle',.14);kick(v,t,.16)}else{snare(v,t,.05);v.note(hz(root)*4,t,.08,'square',.018,soft)}};

 const DANCE={
  // a leg is at its highest half way through each beat: that is where the band lands
  kick(v,a,b){const s=1/2.6;play(a,b,SHOW,s/2,s/2,(f,d,t)=>lead(v,f,d,t,'sawtooth',.05,brass));
   every(a,b,s,s/2,(k,t)=>{kick(v,t,.22);v.note(hz(k%4<2?'G2':'D3'),t,.2,'triangle',.13);if(k%2)v.hit(t,'highpass',5200,.3,.06)});every(a,b,s,s,(k,t)=>hat(v,t))},
  cancan(v,a,b){const s=1/3.2;play(a,b,CANCAN,s/2,s/2,(f,d,t)=>{lead(v,f,d,t,'sawtooth',.045,brass);lead(v,f*2,d,t,'triangle',.02)});
   every(a,b,s,s/2,(k,t)=>oompah(v,k,t,'D3','A2'))},
  // the Irish Washerwoman: three notes to every two steps of the jig
  jig(v,a,b){const s=1/4.4;play(a,b,JIG,s*2/3,s/2,(f,d,t)=>lead(v,f*2,d,t,'square',.028,{kind:'lowpass',cut:3200}));
   every(a,b,s,s/2,(k,t)=>{if(k%2)hat(v,t,.05);else{kick(v,t,.18);v.note(hz(k%8<4?'G2':'D3'),t,.2,'triangle',.12)}})},
  // one bell to each bird as it leaves the ground, so the notes climb along the line
  wave(v,a,b,n){const up=['C5','D5','E5','G5','A5','C6','D6','E6'];for(const side of[0,1])for(let i=0;i<n[side];i++)every(a,b,1.9,(.5+(i-(side?n[side]:0))*.09+1.9)%1.9,(k,t)=>v.note(hz(up[(side?i+2:i)%8]),t,.45,'sine',.06));
   every(a,b,1.9,.5,(k,t)=>{v.hit(t,'bandpass',700,.9,.07,.6,2600);v.note(hz(k%2?'F2':'C3'),t,1.5,'triangle',.1)});every(a,b,.475,.025,(k,t)=>hat(v,t,.02))},
  // the birds come down every PI/6.9 seconds
  twist(v,a,b){const s=Math.PI/6.9;play(a,b,BOOGIE,s/2,0,(f,d,t)=>lead(v,f*2,d,t,'sawtooth',.05,soft));
   every(a,b,s,0,(k,t)=>{if(k%2){snare(v,t,.13);for(const n of['E4','G4','A#4'])v.note(hz(n),t,.12,'square',.014,soft)}else kick(v,t,.24)});every(a,b,s,s*.66,(k,t)=>hat(v,t,.045))},
  jump(v,a,b){const s=1/1.6;every(a,b,s,0,(k,t)=>{kick(v,t,.4);v.note(hz(k%4<2?'A1':'C2'),t,.3,'sawtooth',.12,soft);clap(v,t+s/2);
     if(k%2===0)for(const n of['A3','C4','E4'])v.note(hz(n),t+s*.5,.14,'sawtooth',.03,brass)});
   every(a,b,s/4,0,(k,t)=>hat(v,t,k%2?.02:.035))},
  // heads go down every PI/7 seconds
  bang(v,a,b){const s=Math.PI/7;play(a,b,RIFF,s,s/2,(f,d,t)=>{for(const[m,x]of[[1,.07],[1.5,.05],[2.01,.04]])v.note(f*m,t,d*.85,'sawtooth',x,{kind:'lowpass',cut:1500})});
   every(a,b,s,s/2,(k,t)=>{if(k%2)snare(v,t,.16);else kick(v,t,.36);if(k%8===0)v.hit(t,'highpass',4200,.7,.07)});every(a,b,s/2,0,(k,t)=>hat(v,t,.025))},
  // three figures of 1.3 seconds: beaks, wings, tails
  chicken(v,a,b){const part=t=>Math.floor(t/1.3+1e-9)%3;
   play(a,b,CLUCK,Math.PI/12,Math.PI/24,(f,d,t)=>{if(part(t)===0)lead(v,f,d*.6,t,'square',.035,{kind:'lowpass',cut:2600})});
   every(a,b,Math.PI/9,0,(k,t)=>{if(part(t)!==1)return;v.note(hz(['C5','E5','G5'][k%3]),t,.2,'triangle',.08,{to:hz('C6')});v.hit(t,'bandpass',900,.16,.1,1)});
   every(a,b,Math.PI/28,0,(k,t)=>{if(part(t)===2)v.note(hz(k%2?'G5':'A5'),t,.09,'square',.022,soft)});
   every(a,b,.325,0,(k,t)=>oompah(v,k,t,'C3','G2'))},
  // the line hops every PI/5.2 seconds; the fourth is the big one
  conga(v,a,b){const s=Math.PI/5.2;play(a,b,CONGA,s/2,0,(f,d,t)=>lead(v,f,d,t,'triangle',.08));
   every(a,b,s,0,(k,t)=>{v.note(hz(['C3','G2','C3','G3'][k%4]),t,.22,'triangle',.13);if(k%4===3){kick(v,t,.36);clap(v,t)}else kick(v,t,.14)});
   every(a,b,s/2,0,(k,t)=>{v.hit(t,'highpass',6000,.05,k%2?.05:.025);if(k%8===3||k%8===6)v.note(k%8===3?330:260,t,.12,'sine',.14,{to:k%8===3?300:230})})},
  dragon(v,a,b){const s=Math.PI/5.2;play(a,b,DRAGON,s/2,0,(f,d,t)=>v.note(f,t,d*1.3,'triangle',.08,{from:f*1.06}));
   every(a,b,s,0,(k,t)=>{v.note(k%2?95:75,t,.28,'sine',.34,{to:48});if(k%8===0){v.hit(t,'bandpass',420,1.6,.14,2);v.note(146,t,1.8,'sine',.1,{to:139})}});
   every(a,b,s/4,0,(k,t)=>{if(k%16>11)v.note(78,t,.1,'sine',.16,{to:52})})},
  parade(v,a,b){const s=Math.PI/5.2;play(a,b,PARADE,s/2,0,(f,d,t)=>{lead(v,f,d,t,'sawtooth',.04,brass)});
   every(a,b,s,0,(k,t)=>{if(k%2===0){kick(v,t,.26);v.note(hz(k%4?'G2':'C3'),t,.3,'triangle',.14)}else snare(v,t,.1)});
   every(a,b,s/4,0,(k,t)=>{if(k%8>5)snare(v,t,.035)})},
  // lovebirds stand still: a slow waltz
  heart(v,a,b){const s=.3;play(a,b,WALTZ,s,0,(f,d,t)=>v.note(f,t,d*1.3,'sine',.07));
   every(a,b,s,0,(k,t)=>{const bar=Math.floor(k/3)%4,r=[['C3','E4','G4'],['A2','C4','E4'],['F2','A3','C4'],['G2','B3','D4']][bar];if(k%3===0)v.note(hz(r[0]),t,.8,'triangle',.1);else for(const n of r.slice(1))v.note(hz(n),t,.25,'sine',.022)})}
 };

 // Between dances: slow chords, a vibraphone that wanders over them, now and then wind chimes, and crickets after dark.
 const CHORDS=[['C3','G3','B3','E4'],['A2','G3','C4','E4'],['F2','A3','C4','E4'],['G2','F3','B3','D4']];
 const SCALE=['G4','A4','C5','D5','E5','G5','A5','C6'].map(hz),BAR=7.5;
 let bar=0,at=0,step=3;
 function lounge(v,now,night){if(at<now)at=now+.1;if(at>now+1.5)return;const t=at;at+=BAR;const c=CHORDS[bar++%4];
  c.forEach((n,i)=>v.note(hz(n),t+i*.09,BAR+1.5,i?'sine':'triangle',i?.022:.035,{attack:2.2}));
  // a short phrase: mostly small steps, so it sounds like someone noodling and not dice
  let s=t+rnd(.6,2);for(let i=pickOne([0,2,3,3,4,5]);i>0;i--){step=clamp(step+pickOne([-2,-1,-1,1,1,2]),0,SCALE.length-1);const f=SCALE[step];v.note(f,s,2.2,'sine',.05,{echo:true});v.note(f*4,s,.25,'sine',.007);s+=pickOne([.45,.45,.9,1.35])}
  if(bar%5===3){const from=t+rnd(4,6);for(let i=0;i<7;i++)v.note(SCALE[7-i%8]*2,from+i*rnd(.09,.16),1.4,'sine',.012,{echo:true})}
  if(night)for(let q=0;q<3;q++){const from=t+rnd(0,BAR),f=rnd(4100,4600),n=pickOne([3,4,5]);for(let i=0;i<n;i++)v.note(f,from+i*.055,.035,'sine',.006)}}
 return{DANCE,lounge};
})();
