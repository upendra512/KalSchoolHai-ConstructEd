// No cloud inference, telemetry or user data in the service worker.
// The cache contains only versioned, public core source files for this scope.
// Bump VERSION whenever a core file changes so an atomic precache can update.
const VERSION='3.0.0';
const PREFIX='skillback-core:'+self.registration.scope+':';
const CACHE=PREFIX+VERSION;
const CORE=['./','index.html','skillback/style.css','skillback/app.mjs','skillback/content.mjs','skillback/engine.mjs','skillback/reasoning-content.mjs','skillback/reasoning-engine.mjs','skillback/reasoning-ui.mjs','skillback/extension/model.mjs','skillback/extension/local-llm.mjs'];
const urls=CORE.map(p=>new URL(p,self.registration.scope).href);
const allowed=new Set(urls);
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(urls))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET')return;
 const target=new URL(req.url);target.hash='';
 // Ignore other origins, unrelated repo pages, query parameters and APIs.
 if(!allowed.has(target.href))return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE),cached=await cache.match(target.href);if(cached)return cached;return fetch(req)})());
});
