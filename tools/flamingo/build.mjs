// Cuts the flamingo photos into the parts js/bird.js bends and joints. Run: node build.mjs <dir with full030.jpg, full075.jpg> <out dir>
import {page} from './lib.mjs';import fs from 'fs';import path from 'path';
const [dir,out]=process.argv.slice(2);const [b,p]=await page(900,900);
fs.writeFileSync(path.join(dir,'_b.html'),'<body>');await p.goto('file://'+path.resolve(dir,'_b.html'));
const res=await p.evaluate(async()=>{
 const A=1.25; // atlas pixels per view unit
 const load=async(src,x,y,w,h,W,H,flip)=>{const i=new Image();i.src=src;await i.decode();const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';if(flip){g.translate(W,0);g.scale(-1,1)}g.drawImage(i,x,y,w,h,0,0,W,H);return{d:g.getImageData(0,0,W,H).data,W,H}};
 const Z=2, walk=await load('full030.jpg',1900,200,2000,2200,700*Z,770*Z,true), fly=await load('full075.jpg',560,460,480,280,480*Z,280*Z,false);
 const ss=(x,a,b)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
 const px=(s,x,y)=>{x=x*Z-.5;y=y*Z-.5;const x0=Math.max(0,Math.min(s.W-2,Math.floor(x))),y0=Math.max(0,Math.min(s.H-2,Math.floor(y))),u=Math.max(0,Math.min(1,x-x0)),v=Math.max(0,Math.min(1,y-y0)),o=[0,0,0];
  for(const[i,j,w]of[[0,0,(1-u)*(1-v)],[1,0,u*(1-v)],[0,1,(1-u)*v],[1,1,u*v]]){const k=((y0+j)*s.W+x0+i)*4;for(let c=0;c<3;c++)o[c]+=s.d[k+c]*w}return o};
 const pinkness=([r,g,b])=>Math.max(ss(r,168,205),ss(r-.5*g-.5*b,34,62)*ss(r,95,130));
 const inPoly=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[d,e]=P[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
 const distPoly=(P,x,y)=>{let m=1e9;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[j],[d,e]=P[i],l=(d-a)**2+(e-b)**2,t=Math.max(0,Math.min(1,((x-a)*(d-a)+(y-b)*(e-b))/l));m=Math.min(m,Math.hypot(x-a-t*(d-a),y-b-t*(e-b)))}return m};
 const soft=(P,x,y,w)=>{const d=distPoly(P,x,y)*(inPoly(P,x,y)?1:-1);return ss(d,-w,w)};
 // salmon to flamingo pink: turn the hue a little and lift the colour; pale and black stay as they are
 const grade=([r,g,b])=>{const l=.3*r+.59*g+.11*b,s=(Math.max(r,g,b)-Math.min(r,g,b))/255,k=Math.min(1,s*1.8);
  let R=r,G=g-(r-g)*.2*k,B=b+(g-b)*.75*k+(r-b)*.13*k;const n=.3*R+.59*G+.11*B,f=(l/n)**.55;return[R*f,G*f,B*f]};
 const raster=(w,h,fn)=>{const c=document.createElement('canvas');c.width=Math.ceil(w*A);c.height=Math.ceil(h*A);const g=c.getContext('2d'),im=g.createImageData(c.width,c.height),W=c.width,H=c.height;
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const r=fn((i+.5)/A,(j+.5)/A),k=(j*W+i)*4;if(!r)continue;const q=grade(r[0]);im.data[k]=q[0];im.data[k+1]=q[1];im.data[k+2]=q[2];im.data[k+3]=r[1]*255}
  // the edge pixels hold some water: give them the colour of the plumage next to them
  const D=im.data,ok=new Uint8Array(W*H);for(let i=0;i<W*H;i++)ok[i]=D[i*4+3]>236;
  for(let n=0;n<7;n++){const add=[];for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const k=y*W+x;if(ok[k])continue;let s=[0,0,0],m=0;for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){const q=k+dy*W+dx;if(ok[q]===1){m++;for(let c=0;c<3;c++)s[c]+=D[q*4+c]}}if(m)add.push([k,s[0]/m,s[1]/m,s[2]/m])}
   for(const[k,r,gg,bb]of add){const t=D[k*4+3]?.75:1;D[k*4]+= (r-D[k*4])*t;D[k*4+1]+=(gg-D[k*4+1])*t;D[k*4+2]+=(bb-D[k*4+2])*t;ok[k]=1}}
  g.putImageData(im,0,0);return c};
 const spline=pts=>{// Catmull-Rom through [x,y,halfwidth], resampled evenly
  const o=[];for(let i=0;i<pts.length-1;i++){const P=[pts[Math.max(0,i-1)],pts[i],pts[i+1],pts[Math.min(pts.length-1,i+2)]];for(let k=0;k<24;k++){const t=k/24;o.push([0,1,2].map(c=>.5*(2*P[1][c]+(P[2][c]-P[0][c])*t+(2*P[0][c]-5*P[1][c]+4*P[2][c]-P[3][c])*t*t+(3*P[1][c]-P[0][c]-3*P[2][c]+P[3][c])*t**3)))}}o.push(pts[pts.length-1]);
  const L=[0];for(let i=1;i<o.length;i++)L.push(L[i-1]+Math.hypot(o[i][0]-o[i-1][0],o[i][1]-o[i-1][1]));const len=L[L.length-1];
  return{len,at(s){s=Math.max(0,Math.min(len,s));let i=1;while(i<L.length-1&&L[i]<s)i++;const u=(s-L[i-1])/(L[i]-L[i-1]||1),a=o[i-1],b=o[i];const w=6,g=q=>{q=Math.max(0,Math.min(len,q));let i=1;while(i<L.length-1&&L[i]<q)i++;const u=(q-L[i-1])/(L[i]-L[i-1]||1);return[o[i-1][0]+(o[i][0]-o[i-1][0])*u,o[i-1][1]+(o[i][1]-o[i-1][1])*u]},p0=g(s-w),p1=g(s+w),d=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]);
   return{x:a[0]+(b[0]-a[0])*u,y:a[1]+(b[1]-a[1])*u,h:a[2]+(b[2]-a[2])*u,dx:(p1[0]-p0[0])/d,dy:(p1[1]-p0[1])/d}}}};
 const strip=(src,pts,H,key,edge,cut)=>{const S=spline(pts);const c=raster(S.len,H*2,(s,v)=>{v-=H;const q=S.at(s),x=q.x-q.dy*v,y=q.y+q.dx*v,rgb=px(src,x,y);let a=ss(q.h-Math.abs(v),-edge,edge);if(key)a*=key(rgb,s/S.len,v,q.h);if(cut)a*=cut(x,y);return a>.004?[rgb,a]:null});return{c,len:S.len}};
 const M=P=>P.map(([x,y,...r])=>[700-x,y,...r]);
 const parts={};
 // neck, chest to skull
 const neck=strip(walk,M([[262,352,33],[240,350,32],[215,351,31],[193,347,28],[174,337,25],[162,321,22],[156,301,20],[156,280,19],[161,260,20],[169,240,20],[180,222,20],[192,206,20],[204,192,20],[214,177,20],[223,161,19],[229,145,18],[230.5,130,17],[229.5,113,19],[221,98,25],[207,87,31],[190,83,34],[178,82,34]]),36,c=>pinkness(c),1.5);
 parts.neck=neck;
 // head: skull and beak outline, fading into the neck
 const HP=M([[240,60],[212,56],[200,54.5],[186,52],[174,53],[164,58],[157,65],[154,73],[152,79],[146,82],[136,88],[124,95],[113,104],[106,112],[104.5,124],[104.5,145],[105,162],[107,169],[110,172],[114,169],[118,160],[121,150],[126,142],[130,136],[134,128],[141,122],[147,116],[154,114],[166,115.5],[180,116],[196,113],[210,111],[240,111]]);
 const hx0=700-232,hy0=46;parts.head={c:raster(134,132,(x,y)=>{x+=hx0;y+=hy0;const a=soft(HP,x,y,1.1)*ss(700-x,226,196)**1*1+0,k=1-ss(700-x,196,226);const al=soft(HP,x,y,1.1)*k;return al>.004?[px(walk,x,y),al]:null}),x:hx0,y:hy0};
 // body
 const BP=M([[232,300],[230,280],[236,255],[250,236],[275,215],[320,203],[352,188],[390,183],[424,186],[440,204],[470,214],[492,244],[500,290],[540,310],[600,385],[600,410],[580,418],[540,412],[480,396],[458,390],[424,392],[404,398],[380,402],[366,416],[352,404],[330,402],[300,396],[270,382],[250,370],[238,352],[230,330]]);
 const IN=M([[262,250],[300,222],[352,200],[400,215],[440,250],[478,290],[540,330],[566,372],[560,392],[500,392],[470,382],[440,380],[416,384],[380,396],[340,396],[300,386],[272,366],[250,325],[238,300],[240,276]]);
 const bx0=700-604,by0=180;parts.body={c:raster(384,240,(x,y)=>{x+=bx0;y+=by0;const ox=700-x,m=soft(BP,x,y,1.2);if(m<=0)return null;const rgb=px(walk,x,y);let a=m*Math.max(pinkness(rgb),soft(IN,x,y,5));
  a*=1-ss(y,314,334)*(1-ss(ox,243,274));if(y>400)a*=ss(pinkness(rgb),.2,.9)*(ox>352&&ox<384?1-ss(y,404,414):1);return a>.004?[rgb,a]:null}),x:bx0,y:by0};
 // legs
 parts.thigh=strip(walk,M([[364,396,10],[371,424,10],[380,462,10],[389,500,10],[398,540,11],[404,560,13],[409,580,15],[408,592,14]]),18,(c)=>Math.max(ss(c[0]-c[2],2,28),0),1);
 parts.shin=strip(walk,M([[409.500,572,14],[408,590,13],[405,606,10],[402,630,9],[398,670,8],[394,710,8],[391,742,8]]),16,(c)=>ss(c[0]-c[2],2,28),1);
 const FP=M([[320,660],[309,664],[294,667],[284,674],[276,686],[263,703],[258,715],[250,730],[249,738],[256,739],[264,733],[270,735],[277,731],[290,715],[300,700],[304,695],[309,694],[312,682],[320,672]]);
 const fx0=700-324,fy0=656;parts.foot={c:raster(80,88,(x,y)=>{x+=fx0;y+=fy0;let a=soft(FP,x,y,1)*(1-ss(700-x,309,315)),c=px(walk,x,y);a*=Math.max(ss(c[0]-c[2],2,26),1-ss(c[0]+c[1]+c[2],190,270));return a>.004?[c,a]:null}),x:fx0,y:fy0};
 // open wing, shoulder to tip
 const F=P=>P.map(([x,y,h])=>[x-560,y-460,h]);
 parts.wing=strip(fly,F([[768,506,12],[750,526,30],[732,552,46],[720,582,52],[708,612,54],[696,642,52],[684,674,44],[673,704,30],[665,730,12]]),58,c=>1-ss(c[2]-c[0],12,30)*ss(c[0]+c[1]+c[2],230,330),1.5,(x,y)=>{x+=560;y+=460;return x<728?ss(y,522+(728-x)*.42,526+(728-x)*.42):1});
 // pack
 const pad=3,names=['body','head','foot','neck','wing','thigh','shin'],W=640;let x=0,y=0,rh=0;const rect={};
 for(const n of names){const c=parts[n].c;if(x+c.width+pad>W){x=0;y+=rh+pad;rh=0}rect[n]=[x,y,c.width,c.height];x+=c.width+pad;rh=Math.max(rh,c.height)}
 const atlas=document.createElement('canvas');atlas.width=W;atlas.height=y+rh;const g=atlas.getContext('2d');for(const n of names)g.drawImage(parts[n].c,rect[n][0],rect[n][1]);
 const meta={A,rect,org:Object.fromEntries(['body','head','foot'].map(n=>[n,[parts[n].x,parts[n].y]])),len:Object.fromEntries(['neck','wing','thigh','shin'].map(n=>[n,+parts[n].len.toFixed(1)]))};
 return{meta,webp:atlas.toDataURL('image/webp',.9),png:atlas.toDataURL('image/png')}});
await b.close();fs.unlinkSync(path.join(dir,'_b.html'));
for(const k of['webp','png'])fs.writeFileSync(path.join(out,'flamingo.'+k),Buffer.from(res[k].split(',')[1],'base64'));
console.log(JSON.stringify(res.meta));
