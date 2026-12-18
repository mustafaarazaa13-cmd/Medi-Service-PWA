const SHELL='medi-shell-v3',INBOX='medi-share-inbox';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(SHELL).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(self.clients.claim());});
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);
 if(e.request.method==='POST'&&url.origin===location.origin){
  e.respondWith((async()=>{
   const form=await e.request.formData();const inbox=await caches.open(INBOX);let i=0;
   for(const key of await inbox.keys())await inbox.delete(key);
   for(const f of form.getAll('files')){
    if(!(f instanceof File))continue;
    await inbox.put(new Request(new URL('__shared_file_'+(i++),self.registration.scope).href),
     new Response(f,{headers:{'Content-Type':f.type||'application/octet-stream','X-Filename':encodeURIComponent(f.name)}}));
   }
   const text=[form.get('title'),form.get('text'),form.get('url')].filter(Boolean).join('\n');
   if(text)await inbox.put(new Request(new URL('__shared_text',self.registration.scope).href),new Response(text));
   return Response.redirect('./?shared=1',303);
  })());
  return;
 }
 if(e.request.method==='GET'){
  e.respondWith(fetch(e.request).then(r=>{if(url.origin===location.origin){const c=r.clone();caches.open(SHELL).then(x=>x.put(e.request,c));}return r;}).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))));
 }
});
