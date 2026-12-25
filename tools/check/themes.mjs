// themes.mjs out.png [desktop|phone] [theme ...] : every theme on one sheet. Script errors and missing files count as BAD.
import {open,sheet,each,say,done} from './lib.mjs';const[out='themes.png',size='desktop',...ask]=process.argv.slice(2),[w,h,cols]=size==='phone'?[390,844,6]:[1400,860,4];
const all='none christmas newyear lunar mardigras valentine stpatrick easter aprilfools cinco memorial flamingoday july4 laborday halloween veterans thanksgiving hanukkah hover tower lanes dream park waffle soda'.split(' '),keys=ask.length?ask:all;
const shots=await each(keys,3,async k=>{const p=await open('?holiday='+k,{w,h,name:k});await p.waitForTimeout(5000);const n=await p.evaluate(()=>Flock.birds.filter(b=>b.skin).length);say(n===(w<=600?7:8),k,n+' flamingos drawn');const s=await p.screenshot();await p.context().close();return s});
await sheet(out,shots,cols,h/w);await done();
