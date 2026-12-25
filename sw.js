/* APP BYD · service worker: avisos no celular + abertura rápida e sem internet do PAINEL (versão nova).
   Links de clientes (com ? no endereço), imagens e banco nunca passam por aqui. */
const CX='byd-painel';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const url=(e.notification.data&&e.notification.data.url)||self.registration.scope;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{
    for(const c of l){ if(c.url.startsWith(self.registration.scope)&&'focus' in c) return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
const marca=r=>r?(r.headers.get('etag')||r.headers.get('last-modified')||''):'';
async function baixa(avisa){
  const url=self.registration.scope, c=await caches.open(CX), a=await c.match(url), r=await fetch(url,{cache:'no-cache'});
  if(!r.ok||r.redirected) return; if(a&&marca(a)&&marca(a)===marca(r)) return;
  if(!await caches.has(CX)) return; await c.put(url,r);
  if(avisa&&a) (await self.clients.matchAll({type:'window',includeUncontrolled:true})).forEach(x=>{ if(!new URL(x.url).search) x.postMessage({nxNova:1}); });
}
self.addEventListener('message',e=>{ const d=e.data||{}; if(d.nx===1) e.waitUntil(baixa(false).catch(()=>{})); if(d.nx===0) e.waitUntil(caches.delete(CX)); });
self.addEventListener('fetch',e=>{
  if(e.request.mode!=='navigate') return; const u=new URL(e.request.url), s=self.registration.scope;
  if(u.search||(u.origin+u.pathname!==s&&u.origin+u.pathname!==s+'index.html')) return;
  e.respondWith((async()=>{ if(!await caches.has(CX)) return fetch(e.request); const a=await (await caches.open(CX)).match(s); if(!a) return fetch(e.request);
    e.waitUntil(new Promise(r=>setTimeout(r,2500)).then(()=>baixa(true)).catch(()=>{})); return a; })());
});
