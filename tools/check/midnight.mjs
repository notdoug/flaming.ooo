// midnight.mjs out.png [phone] : New Year's Eve with the browser's own clock set to 23:59:50 in Las Vegas, so nothing is told that this is a rehearsal
import {open,sheet,say,done,browser,site} from './lib.mjs';const[out='midnight.png',phone]=process.argv.slice(2),w=phone?390:1500,h=phone?844:900;
const y=new Date().getUTCFullYear()+1,at=Date.UTC(y,0,1,8)-11000,p=await open('changelog/',{w,h,name:'midnight'});
await p.addInitScript(at=>{const N=Date,off=at-N.now();window.Date=class extends N{constructor(...a){a.length?super(...a):super(N.now()+off)}static now(){return N.now()+off}}},at);
await p.goto(site);const shots=[],read=()=>p.evaluate(()=>({text:document.querySelector('#nye')?.textContent||'',line:Flock.birds.some(b=>b.role==='line'),theme:document.documentElement.dataset.holiday,s:Math.round((Date.now()%6e4)/1000)}));
await p.waitForFunction(()=>window.HOL&&window.Flock&&document.querySelector('#nye')?.textContent);const seen=[];
// 4 s before midnight, then 2 and 8 s after it, by the page's own clock
for(const t of[-4,2,8]){await p.waitForFunction(T=>Date.now()>=T,at+11000+t*1000,{polling:50});seen.push(await read());shots.push(await p.screenshot())}
console.log(JSON.stringify(seen));say(/^\d$/.test(seen[0].text)||/^10$/.test(seen[0].text),'counting down');say(seen[0].theme==='newyear','the New Year theme leads');
say(seen.slice(1).every(r=>r.text==='HAPPY NEW YEAR'+y),'the right year at midnight');say(seen.slice(1).some(r=>r.line),'the flock dances');await sheet(out,shots,3,h/w);await done();
