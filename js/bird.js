// Draws one flamingo from photo cut-outs (img/flamingo.webp): the neck and wings are strips bent along a live curve, the legs are jointed.
// Units: hips at y 214, feet at y GROUND, the bird faces right; about 200 wide and 310 tall. Photos and how the parts are cut: tools/flamingo/.
'use strict';
const Bird=(()=>{
 const PHONE=innerWidth<=600&&!window.BIRD_FULL;   // small birds: smaller pictures, fewer strips
 const Q=((devicePixelRatio||1)<1.5||PHONE)&&!window.BIRD_FULL?.5:1,K=.44,A=1.25*Q,GROUND=346,HIP=214,L1=74,L2=62,D=Math.PI/180;
 const R={body:[0,0,480,300],head:[0,303,168,165],foot:[171,303,100,110],neck:[0,471,508,90],wing:[0,566,318,141],thigh:[326,564,252,45],shin:[0,712,214,40]};
 for(const k in R)R[k]=R[k].map(v=>v*Q);   // ordinary screens and phones get half-size plumage, which also stays free of speckle
 const NECKLEN=178;
 // ---- plumage: the photo, tinted --------------------------------------------------
 let ready=false;const skins={};
 const file=new Image();let photo=null;
 file.onload=()=>{const c=document.createElement('canvas');c.width=file.width*Q;c.height=file.height*Q;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(file,0,0,c.width,c.height);photo=c;ready=true};file.src=window.BIRD_PHOTO||'img/flamingo.webp?v=1225a';
 // paint: steps of [colour, strength, blend]; shades: multiplied over everything (light of the hour, the far side)
 function skin(key,paint,shades){if(skins[key])return skins[key];const c=document.createElement('canvas');c.width=photo.width;c.height=photo.height;const g=c.getContext('2d');
  g.drawImage(photo,0,0);
  for(const p of paint||[]){g.globalCompositeOperation=p[2];g.globalAlpha=p[1];g.fillStyle=p[0];g.fillRect(0,0,c.width,c.height);g.globalAlpha=1}
  g.globalCompositeOperation='multiply';for(const s of shades)if(s){g.fillStyle=s;g.fillRect(0,0,c.width,c.height)}
  g.globalCompositeOperation='destination-in';g.drawImage(photo,0,0);return skins[key]=c}

 // the light and shade of the body on its own, softened, for clothes to borrow
 let shade=null;
 function shading(){if(shade||!ready)return shade;const r=R.body,w=r[2],h=r[3],mk=(a,b)=>{const c=document.createElement('canvas');c.width=a;c.height=b;return c},a=mk(w,h),g=a.getContext('2d');
  g.fillStyle='#e9c4cc';g.fillRect(0,0,w,h);g.drawImage(photo,r[0],r[1],w,h,0,0,w,h);g.globalCompositeOperation='saturation';g.fillStyle='#888';g.fillRect(0,0,w,h);
  const t=mk(w/9/Q,h/9/Q);t.getContext('2d').drawImage(a,0,0,t.width,t.height);const o=mk(w,h),q=o.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(t,0,0,w,h);q.globalAlpha=.3;q.drawImage(a,0,0);q.globalAlpha=1;q.globalCompositeOperation='color-dodge';q.fillStyle='#303030';q.fillRect(0,0,w,h);
  return shade={c:o,x:111+(96-315)*K,y:214+(180-400)*K,w:w/A*K,h:h/A*K}}

 // ---- the neck: two bezier segments, chest to skull ----------------------------------
 const POSE={
  awake:[165,193, 207,199, 212,184, 212,162, 212,136, 150,72, 199,74],
  tall: [165,193, 200,197, 206,172, 201,142, 194,100, 156,40, 206,42],
  sleep:[165,193, 216,199, 222,150, 186,128, 162,113, 138,112, 112,122],
  feed: [165,193, 205,199, 236,232, 238,274, 239,304, 232,332, 204,331],
  heart:[165,193, 196,197, 168,92, 200,62, 222,42, 246,64, 238,96],
  fly:  [165,188, 198,190, 226,183, 250,180, 284,176, 312,172, 335,173],
  preen:[165,193, 214,197, 224,152, 196,126, 180,110, 158,112, 150,136],
  back: [165,193, 206,199, 208,176, 204,150, 199,112, 238,60, 188,62]};
 const N=PHONE?18:30,PX=new Float32Array(N+1),PY=new Float32Array(N+1),PA=new Float32Array(N+1),tx=new Float32Array(65),ty=new Float32Array(65),tl=new Float32Array(65);
 function spine(p){ // evenly spaced points and directions along the neck
  for(let i=0;i<=64;i++){const s=i<=32?0:6,t=(i-(i<=32?0:32))/32,u=1-t,a=u*u*u,b=3*u*u*t,c=3*u*t*t,d=t*t*t;
   tx[i]=a*p[s]+b*p[s+2]+c*p[s+4]+d*p[s+6];ty[i]=a*p[s+1]+b*p[s+3]+c*p[s+5]+d*p[s+7];tl[i]=i?tl[i-1]+Math.hypot(tx[i]-tx[i-1],ty[i]-ty[i-1]):0}
  const len=tl[64];for(let i=0,j=1;i<=N;i++){const s=len*i/N;while(j<64&&tl[j]<s)j++;const u=(s-tl[j-1])/(tl[j]-tl[j-1]||1);PX[i]=tx[j-1]+(tx[j]-tx[j-1])*u;PY[i]=ty[j-1]+(ty[j]-ty[j-1])*u}
  for(let i=0;i<=N;i++){const a=Math.max(0,i-1),b=Math.min(N,i+1);PA[i]=Math.atan2(PY[b]-PY[a],PX[b]-PX[a])}
  return len/N}
 const at=t=>{const f=Math.max(0,Math.min(N-.001,t*N)),i=Math.floor(f),u=f-i;return{x:PX[i]+(PX[i+1]-PX[i])*u,y:PY[i]+(PY[i+1]-PY[i])*u,a:PA[i]}};
 // half the neck's width along its length
 const WIDTH=[[0,14],[.1,13.4],[.2,11],[.3,8.6],[.45,8.2],[.6,8.4],[.75,8],[.86,7],[.93,11],[1,14]];
 const width=t=>{let i=1;while(i<WIDTH.length-1&&WIDTH[i][0]<t)i++;const[a,b]=[WIDTH[i-1],WIDTH[i]];return a[1]+(b[1]-a[1])*Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0])))};
 function bend(g,m,img,sx,sy,sw,sh,a,b,half,step){ // an image strip laid along the neck from a to b
  const i0=Math.floor(a*N),i1=Math.ceil(b*N);
  for(let i=i0;i<i1;i++){const j=i+.5,x=(PX[i]+PX[i+1])/2,y=(PY[i]+PY[i+1])/2,an=Math.atan2(PY[i+1]-PY[i],PX[i+1]-PX[i]),c=Math.cos(an),s=Math.sin(an),ov=.42,
    u0=Math.max(0,(i-ov-i0)/(i1-i0)),u1=Math.min(1,(i+1+ov-i0)/(i1-i0)),h=typeof half==='number'?half:half(j/N);
   g.setTransform(m.a*c+m.c*s,m.b*c+m.d*s,m.c*c-m.a*s,m.d*c-m.b*s,m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f);
   g.drawImage(img,sx+u0*sw,sy,(u1-u0)*sw,sh,(u0*(i1-i0)+i0-j)*step,-h,(u1-u0)*(i1-i0)*step,2*h)}
  g.setTransform(m)}

 // ---- parts ------------------------------------------------------------------------
 const part=(g,s,n,ox,oy)=>{const r=R[n];g.drawImage(s,r[0],r[1],r[2],r[3],ox*K,oy*K,r[2]/A*K,r[3]/A*K)};
 function limb(g,s,n,x0,y0,x1,y1,lead,span,wide){const r=R[n],d=Math.hypot(x1-x0,y1-y0),k=d/span;g.save();g.translate(x0,y0);g.rotate(Math.atan2(y1-y0,x1-x0));
  g.drawImage(s,r[0],r[1],r[2],r[3],-lead*k,-r[3]/A*K*wide/2,r[2]/A*k,r[3]/A*K*wide);g.restore()}
 // hip, foot (ankle) and toe angle; the joint folds backwards
 function leg(g,s,hx,hy,fx,fy,toe,sock){
  const dx=fx-hx,dy=fy-hy,d=Math.min(Math.hypot(dx,dy),L1+L2-.05),a=Math.atan2(dy,dx),b=Math.acos(Math.max(-1,Math.min(1,(L1*L1+d*d-L2*L2)/(2*L1*d)))),
   kx=hx+L1*Math.cos(a+b),ky=hy+L1*Math.sin(a+b),ex=hx+d*Math.cos(a),ey=hy+d*Math.sin(a);
  g.save();g.translate(ex,ey);g.rotate(toe*D);g.scale(.8,.62);g.rotate(-50*D);g.translate(-388*K,-664*K);part(g,s,'foot',376,656);g.restore();
  limb(g,s,'shin',kx,ky,ex,ey,10,160,1.05);
  if(sock){g.strokeStyle=sock;g.lineWidth=7.5;g.lineCap='butt';g.beginPath();g.moveTo(kx+(ex-kx)*.38,ky+(ey-ky)*.38);g.lineTo(ex,ey);g.stroke()}
  limb(g,s,'thigh',hx,hy,kx,ky,0,189,1.05)}
 // an open wing: the spine sweeps up and down with the tip trailing; the feathers stay in line with the body
 const WN=PHONE?10:16;
 function wing(g,s,x,y,beat,near,open,lag){const m=g.getTransform(),r=R.wing,len=208*open,ds=len/WN,al=g.globalAlpha,src=Math.min(1,.4+.65*open);let px=x,py=y;
  g.globalAlpha=al*Math.min(1,open*2.4); // a folding wing hides its black tip and melts into the back
  for(let i=0;i<WN;i++){const u=i/WN,f=(Math.sin(beat-u*lag)*1.02+.12)*(1-.12*u),up=Math.sin(f),out=Math.cos(f),
    vx=-(.3+.45*u)*out*ds,vy=(-up+(near?.2:-.16)*out)*ds,n=Math.hypot(vx,vy)||1,ch=(.72+.12*out);
   g.setTransform(m.a*vx/ds+m.c*vy/ds,m.b*vx/ds+m.d*vy/ds,-m.a*ch-m.c*.06,-m.b*ch-m.d*.06,m.a*px+m.c*py+m.e,m.b*px+m.d*py+m.f);
   const ov=Math.min(.9,.35+.25*ds/n),w=r[2]*src/WN,i0=Math.max(0,i-ov),i1=Math.min(WN-.4,i+1+ov);g.drawImage(s,r[0]+i0*w,r[1],(i1-i0)*w,r[3],(i0-i)*ds,-r[3]/A*K*.59,(i1-i0)*ds,r[3]/A*K*1.18);
   px+=vx;py+=vy}
  g.globalAlpha=al;g.setTransform(m)}

 const put=(g,a)=>{if(a&&a.c)g.drawImage(a.c,a.x,a.y,a.w,a.h)};
 // where head art sits: hats are drawn for a skull centred on (117,48)
 const HAT=.98;
 /* b: neck (pose array), roll (1, or -1 when the head is turned to face the tail), blink 0..1, pitch, rise,
    legs [[foot x,foot y,toe],[..]] near then far, fly 0..1, beat, open (wings), skin, far, outfit, sit, swing (loose things, degrees) */
 // snow lying along the back; k 0..1 is how much has gathered
 const RIDGE=[[30,190],[42,178],[58,170],[74,141],[90,131],[106,120],[122,122],[134,127]];
 function cap(g,k){const n=RIDGE.length,h=RIDGE.map((p,i)=>k*(7+5*Math.sin(i*2.3+1))*Math.sin(Math.PI*(i+.6)/(n+.2)));
  const line=(o,c)=>{g.beginPath();g.moveTo(RIDGE[0][0]-4,RIDGE[0][1]+3);for(let i=0;i<n;i++){const[x,y]=RIDGE[i],q=RIDGE[i+1]||[x+6,y+4];g.quadraticCurveTo(x,y-h[i]*1.7+o,(x+q[0])/2,(y+q[1])/2-(h[i]+(h[i+1]||0))*.6+o)}
   for(let i=n-1;i>=0;i--){const[x,y]=RIDGE[i],q=RIDGE[i-1]||[x-4,y+3];g.quadraticCurveTo(x+3,y+4+5*k*(i%2)+o,(x+q[0])/2,(y+q[1])/2+3+o)}g.closePath();g.fillStyle=c;g.fill()};
  g.globalAlpha=Math.min(1,k*3);line(2.5,'#9db4d8');line(0,'#f4f9ff');g.globalAlpha=1}
 function draw(g,b){if(!ready)return false;
  g.imageSmoothingQuality='high';const s=b.skin,far=b.far,o=b.outfit||{},base=g.getTransform();
  // hips move with the body, the feet stay where they are
  const pc=Math.cos(b.pitch*D),ps=Math.sin(b.pitch*D),px=112,py=196,hip=(x,y)=>[px+(x-px)*pc-(y-py)*ps,py+(x-px)*ps+(y-py)*pc+b.rise];
  if(!b.sit){const[f,n]=[hip(106,204),hip(121,206)];leg(g,far,f[0],f[1],...b.legs[1],o.sock);leg(g,s,n[0],n[1],...b.legs[0],o.sock)}
  g.translate(px,py+b.rise);g.rotate(b.pitch*D);g.scale(1,(b.breath||1)*(1-.16*(b.sleek||0)));g.translate(-px,-py);
  if(b.open>.02)wing(g,far,146,142,b.beat+.12,false,b.open,b.lag);
  put(g,o.behind);
  const up=g.getTransform(),step=spine(b.neck),r=R.neck,ns=o.face||s;
  bend(g,up,ns,r[0],r[1],r[2],r[3],0,1,r[3]/A*K/2,step);
  const early=(o.neck||[]).filter(n=>!n.top),late=(o.neck||[]).filter(n=>n.top);
  for(const n of early)bend(g,up,n.c,0,0,n.c.width,n.c.height,n.a,n.b,t=>width(t)+n.r,step);
  // body, in the photo's own place
  g.translate(111-315*K,214-400*K);part(g,s,'body',96,180);g.setTransform(up);
  put(g,b.flip&&o.bodyFlip||o.body);
  for(const n of late)bend(g,up,n.c,0,0,n.c.width,n.c.height,n.a,n.b,t=>width(t)+n.r,step);
  for(const d of o.dangle||[])if(d.on==='neck'){const q=at(d.t);g.save();g.translate(q.x+(d.dx||0),q.y+(d.dy||0));g.rotate((b.swing*(d.k||1)-b.pitch)*D);put(g,d.art);g.restore()}
  if(b.snow>.04)cap(g,b.snow);
  // head
  const e=at(1);g.save();g.translate(e.x,e.y);g.rotate(e.a+(b.tilt||0)*D);g.translate(-5,0);g.scale(1.06,b.roll*1.06);
  if(o.headBehind){g.save();g.scale(HAT,HAT);g.translate(-117,-48);put(g,o.headBehind);g.restore()}
  g.save();g.translate(-510*K,-83*K);part(g,ns,'head',468,46);g.restore();
  g.fillStyle='#160a10';g.beginPath();g.arc(8.6,-1.8,1.15,0,7);g.fill();g.fillStyle='#fff';g.fillRect(8.7,-2.8,.8,.8);
  if(b.blink>.02){g.fillStyle=o.lid||'#e8809c';g.beginPath();g.ellipse(8.5,-3.9+2.3*b.blink,3,2.4*b.blink,0,0,7);g.fill()}
  g.scale(HAT,HAT);g.translate(-117,-48);
  put(g,b.flip&&o.headFlip||o.head);
  for(const d of o.dangle||[])if(d.on==='head'){g.save();g.translate(d.x,d.y);g.rotate(b.swing*(d.k||1)*D);put(g,d.art);g.restore()}
  g.restore();
  put(g,o.over);
  if(b.open>.02)wing(g,s,150,150,b.beat,true,b.open,b.lag);
  g.setTransform(base);return true}
 return{draw,skin,shading,POSE,GROUND,HIP,reach:L1+L2,at,ready:()=>ready}
})();
window.Bird=Bird;
