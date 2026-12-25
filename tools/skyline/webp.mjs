// node webp.mjs <folder with the rendered PNGs> <img/skyline> : full size and half size ("-s") WebP. Needs Playwright + Chromium.
import {createRequire} from 'module';import fs from 'fs';const {chromium}=createRequire(process.env.PW||'/home/claude/.cache/pwtool/')('playwright')
const [,,from,to]=process.argv,b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']}),p=await b.newPage();fs.mkdirSync(to,{recursive:true})
for(const k of['night','sunset','dawn','day'])for(const[s,n]of[[1,''],[.5,'-s']]){
 const d=await p.evaluate(async([u,s])=>{const i=new Image();i.src=u;await i.decode();const c=document.createElement('canvas');c.width=i.width*s;c.height=i.height*s;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/webp',s===1?.6:.74).split(',')[1]},['data:image/png;base64,'+fs.readFileSync(from+'/'+k+'.png').toString('base64'),s])
 fs.writeFileSync(`${to}/${k}${n}.webp`,Buffer.from(d,'base64'))}
await b.close()
