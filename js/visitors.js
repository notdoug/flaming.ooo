// View counter and feedback box. API is the Cloudflare Worker (source: homelab repo, flaming-api/).
(()=>{
 const API='https://flamingo-api.flamingooo.workers.dev';
 if(!API)return;
 const $=s=>document.querySelector(s);
 const post=(path,body)=>fetch(API+path,{method:'POST',body:JSON.stringify(body)}).then(async r=>{const j=await r.json();if(!r.ok)throw new Error(j.error);return j});
 let fresh=true;try{fresh=!sessionStorage.getItem('seen');sessionStorage.setItem('seen','1')}catch{}
 post('/view',{fresh}).then(j=>{const v=$('#views');v.textContent=j.views.toLocaleString('en-US')+(j.views===1?' view':' views');v.hidden=false}).catch(()=>{});
 const open=$('#fbopen'),dlg=$('#fb'),form=dlg.querySelector('form'),note=$('#fbnote'),send=$('#fbsend');
 open.hidden=false;
 open.addEventListener('click',()=>{note.textContent='';dlg.showModal()});
 $('#fbclose').addEventListener('click',()=>dlg.close());
 form.addEventListener('submit',e=>{
  e.preventDefault();send.disabled=true;note.textContent='sending...';
  post('/feedback',{...Object.fromEntries(new FormData(form)),page:location.pathname+location.search})
   .then(()=>{form.reset();note.textContent='Sent. Thank you!'})
   .catch(err=>{note.textContent=err instanceof TypeError?'Could not send, try again.':err.message})
   .finally(()=>send.disabled=false);
 });
})();
