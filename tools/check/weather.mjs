// weather.mjs out.png [phone] : rain, storm, wind, heat, snow and dust, each seen for a few seconds
import {open,sheet,each,say,done} from './lib.mjs';const[out='weather.png',phone]=process.argv.slice(2),w=phone?390:1500,h=phone?844:900;
const W=[['rain','?temp=58&sky=rain&wind=12&hour=14'],['storm','?temp=61&sky=heavy thunderstorm&wind=30&hour=21'],['wind','?temp=70&wind=38&hour=12'],['heat','?temp=113&hour=15'],['snow','?temp=33&sky=snow&hour=20'],['dust','?temp=88&sky=blowing dust&wind=32&hour=17']];
const shots=await each(W,3,async([k,q])=>{const p=await open(q+'&holiday=none',{w,h,name:k});await p.waitForTimeout(6500);if(phone)await p.evaluate(()=>scrollTo(0,9e4));
 const r=await p.evaluate(()=>({fall:document.querySelectorAll('#rain .fall').length,puddles:document.querySelectorAll('.puddle').length,roof:Flock.birds.filter(b=>b.roof>.9).length,weed:!!document.querySelector('.weed'),air:Flock.air}));
 say({rain:r.fall===2&&r.puddles&&r.roof,storm:r.fall===2&&r.roof,wind:r.air.wind&&r.weed,heat:r.roof,snow:r.fall===3,dust:r.air.kind==='dust'}[k],k,JSON.stringify(r));await p.waitForTimeout(400);const s=await p.screenshot();await p.context().close();return s});
await sheet(out,shots,3,h/w);await done();
