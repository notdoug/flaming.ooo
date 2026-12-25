// sound.mjs : silent until asked; then plays each sound and measures it. Silence or clipping is BAD.
import {open,say,done} from './lib.mjs';const p=await open('?holiday=memorial&_',{w:1300,h:800,name:'sound'});
await p.addInitScript(()=>{const c=AudioNode.prototype.connect;AudioNode.prototype.connect=function(d,...r){if(d instanceof AudioDestinationNode){const a=d.context.createAnalyser();a.fftSize=8192;c.call(this,a);window.__an=a}return c.call(this,d,...r)}});await p.reload();await p.waitForTimeout(1500);
say(!await p.evaluate(()=>!!window.__an),'nothing plays before it is switched on');await p.click('#snd');await p.waitForTimeout(1000);
const r=await p.evaluate(async()=>{const out={},buf=new Float32Array(8192),peak=async ms=>{let m=0;const e=performance.now()+ms;while(performance.now()<e){__an.getFloatTimeDomainData(buf);for(const v of buf)m=Math.max(m,Math.abs(v));await new Promise(r=>setTimeout(r,60))}return+m.toFixed(3)};
 out.street=await peak(1200);for(const[k,...a]of[['squawk'],['chatter'],['honk'],['boom'],['splash'],['fountain',3],['pass',3,1],['rotor',3,-1],['whee']]){Sound[k](...a);out[k]=await peak(a.length?2300:1400);await new Promise(r=>setTimeout(r,400))}return out});
for(const k in r)say(r[k]>.01&&r[k]<.98,k,'peak',r[k]);await p.click('#snd');await p.waitForTimeout(400);say(await p.evaluate(()=>__an.context.state)==='suspended','off again');await done();
