/* PAKTAW offline service worker */
const CACHE='paktaw-v79';
const CORE=['./','./index.html'];
const LIBS=['https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js','https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js','https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js','https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'];
const FONTS=['https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Vazirmatn:wght@400;500&display=swap'];
async function putFonts(c){for(const F of FONTS){try{const r=await fetch(F,{mode:'cors'});if(!r.ok)continue;const css=await r.clone().text();await c.put(F,r);
  for(const m of css.matchAll(/url\((https:[^)]+)\)/g)){try{const f=await fetch(m[1],{mode:'cors'});if(f.ok)await c.put(m[1],f)}catch(x){}}}catch(x){}}}
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(CACHE);
  for(const u of CORE){try{const r=await fetch(u,{cache:'no-store'});if(r.ok)await c.put(u,r)}catch(x){}}
  for(const u of LIBS){try{const r=await fetch(u,{mode:'cors'});if(r.ok)await c.put(u,r)}catch(x){}}
  await putFonts(c);await self.skipWaiting()})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  // keep libraries and fonts from older caches so nothing is lost if a download fails
  const c=await caches.open(CACHE);
  for(const k of await caches.keys()){if(k===CACHE)continue;try{const old=await caches.open(k);for(const req of await old.keys()){if(new URL(req.url).origin!==location.origin&&!(await c.match(req)))await c.put(req,await old.match(req))}}catch(x){}await caches.delete(k)}
  await self.clients.claim()})())});
const shell=()=>caches.match('./index.html').then(r=>r||caches.match('./'));
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const u=new URL(req.url);
  if(u.origin===location.origin){
    // app page: try the network briefly, otherwise the saved copy, so the app always opens offline
    if(req.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('.html')){
      e.respondWith((async()=>{const c=await caches.open(CACHE);
        try{const ctl=new AbortController();const t=setTimeout(()=>ctl.abort(),4000);const r=await fetch(req,{cache:'no-store',signal:ctl.signal});clearTimeout(t);
          if(r.ok){await c.put('./index.html',r.clone());return r}return (await shell())||r}
        catch(x){return (await shell())||new Response('<h1>PAKTAW</h1><p>Open the app once with internet so it can be saved for offline use.</p>',{headers:{'Content-Type':'text/html'}})}})());return}
    e.respondWith(caches.match(req,{ignoreSearch:true}).then(r=>r||fetch(req)));return}
  // libraries and fonts: saved copy first
  e.respondWith(caches.match(req).then(r=>r||fetch(req).then(n=>{if(n.ok||n.type==='opaque'){const cp=n.clone();caches.open(CACHE).then(c=>c.put(req,cp))}return n})))});
