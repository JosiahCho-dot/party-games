/* Keeps a copy of Party Games on the phone so it opens without internet.
   With internet, the newest index.html is always used first. */
const CACHE='party-games-1';
const FONTS='https://fonts.googleapis.com/css2?family=Rubik:wght@400;600;800;900&family=Share+Tech+Mono&family=Oswald:wght@500;700&family=Cinzel:wght@700;900&display=swap';
const EXTRA=/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com|www\.gstatic\.com\/firebasejs)\//;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  const page=await fetch('./',{cache:'no-cache'});if(!page.ok)throw new Error('page not saved');await c.put('./',page);
  try{const r=await fetch(FONTS);await c.put(FONTS,r.clone());const css=await r.text();
    const urls=[...css.matchAll(/\/\* latin \*\/[^}]*?url\(([^)]+)\)/g)].map(m=>m[1]);await Promise.all([...new Set(urls)].map(async u=>c.put(u,await fetch(u))))}catch(err){}
})())});
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('party-games-')&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;
  if(q.mode==='navigate'){e.respondWith((async()=>{const c=await caches.open(CACHE);
    const net=fetch(q.url,{cache:'no-cache'}).then(async r=>{if(r.ok)await c.put('./',r.clone());return r});net.catch(()=>{});
    const slow=new Promise(ok=>setTimeout(ok,5000,null));
    try{const r=await Promise.race([net,slow]);if(r&&r.ok)return r}catch(err){}
    return await c.match('./')||net})());return}
  if(EXTRA.test(q.url))e.respondWith((async()=>{const c=await caches.open(CACHE),hit=await c.match(q.url);if(hit)return hit;const r=await fetch(q);if(r.ok||r.type==='opaque')c.put(q.url,r.clone()).catch(()=>{});return r})())});
