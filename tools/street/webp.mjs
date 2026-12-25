// node webp.mjs <folder with the rendered PNGs> <img/street> : to the site's WebP files, a shade quieter than the render so the
// flamingos in front stand out. Needs Playwright + Chromium.
import {createRequire} from 'module';import fs from 'fs';const {chromium}=createRequire(process.env.PW||'/home/claude/.cache/pwtool/')('playwright')
const [,,from,to]=process.argv,b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']}),p=await b.newPage();fs.mkdirSync(to,{recursive:true})
for(const f of fs.readdirSync(from).filter(f=>f.endsWith('.png'))){
 const d=await p.evaluate(async([u,q])=>{const i=new Image();i.src=u;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d');g.filter=q;g.drawImage(i,0,0);return c.toDataURL('image/webp',.72).split(',')[1]},
  ['data:image/png;base64,'+fs.readFileSync(from+'/'+f).toString('base64'),f.endsWith('-day.png')?'brightness(.93) saturate(.95)':'brightness(.86)'])
 fs.writeFileSync(to+'/'+f.replace('.png','.webp'),Buffer.from(d,'base64'))}
await b.close()
