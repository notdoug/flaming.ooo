// The door to /sky/ (live 3D air traffic), with a live count on it. Data: the Cloudflare Worker (homelab repo, flaming-api/).
(()=>{
 const API='https://flamingo-api.flamingooo.workers.dev/sky', a=document.getElementById('skylink');
 const look=()=>{if(document.hidden)return;fetch(API).then(r=>r.json()).then(j=>{
  const f=j.frames[j.frames.length-1],n=f&&j.now-f[0]<120?f[1].filter(p=>p[3]>0).length:0;
  a.textContent=n?'✈ '+n+' OVER VEGAS':'✈ LOOK UP'}).catch(()=>{})};
 look();setInterval(look,60000);
})();
