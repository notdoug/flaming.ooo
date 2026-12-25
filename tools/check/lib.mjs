// What the checks share: a small web server for this checkout, a browser, and stand-ins for the 3D map and the counter,
// so nothing here loads the live map or counts as a visit.
import {createRequire} from 'module';import http from 'http';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const root=fileURLToPath(new URL('../../',import.meta.url)),{chromium}=createRequire(process.env.PLAYWRIGHT||import.meta.url)('playwright');
const TYPE={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml',png:'image/png',webp:'image/webp',woff2:'font/woff2',json:'application/json',jpg:'image/jpeg'};
export const site=process.env.SITE||await new Promise(ok=>{const s=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(root))return r.writeHead(403).end();if(f.endsWith('/'))f+='index.html';
 fs.readFile(f,(e,d)=>e?r.writeHead(404).end():r.writeHead(200,{'content-type':TYPE[f.split('.').pop()]||'application/octet-stream'}).end(d))});s.listen(0,'127.0.0.1',()=>{s.unref();ok('http://127.0.0.1:'+s.address().port+'/')})});
export const browser=await chromium.launch({args:['--no-sandbox','--autoplay-policy=no-user-gesture-required'],...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{})});
export let problems=0;export const say=(good,...t)=>{if(!good)problems++;console.log(good?'ok  ':'BAD ',...t)};
export const done=async()=>{await browser.close();process.exit(problems?1:0)};
// worker: what the counter answers to /theme; 'slow' and 'down' are what they say
export async function open(url,{w=1400,h=860,name=url,worker='{}',map=true,...ctx}={}){const p=await(await browser.newContext({viewport:{width:w,height:h},...ctx})).newPage();
 p.on('pageerror',e=>say(false,name,'script error:',e.message));p.on('response',r=>r.status()>=400&&say(false,name,r.status(),r.url()));
 if(map)await p.route('**/sky/**',r=>r.fulfill({status:200,contentType:'text/html',body:'<body style="background:#223">'}));
 await p.route('**workers.dev/**',async r=>{if(worker==='slow')await new Promise(x=>setTimeout(x,4000));if(worker==='down')return r.abort();const theme=r.request().url().endsWith('/theme')&&worker!=='slow';await r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:theme?worker:'{}'}).catch(()=>{})});
 await p.goto(site+url);return p}
// put pictures side by side into one file
export async function sheet(out,shots,cols,ratio){const W=Math.floor(1700/cols),s=await browser.newPage({viewport:{width:W*cols,height:Math.ceil(Math.ceil(shots.length/cols)*W*ratio)}});await s.setContent('<body style="margin:0;display:flex;flex-wrap:wrap;background:#000">'+shots.map(d=>'<img width='+W+' src="data:image/png;base64,'+d.toString('base64')+'">').join(''));await s.waitForTimeout(300);await s.screenshot({path:out});console.log('wrote',out)}
export const each=async(list,n,f)=>{const q=[...list.keys()],out=[];await Promise.all(Array.from({length:n},async()=>{for(let i;(i=q.shift())!==undefined;)out[i]=await f(list[i],i)}));return out};
