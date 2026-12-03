/* TRADEVERSITY: the offline helper is switched OFF (3 Dec 2026).
   A phone showed a black screen after the helper update, so the app now always loads straight
   from the website, like a normal page. This file only cleans up phones that still have a helper:
   it deletes every saved copy, removes itself and reloads open app windows once.
   It has no "fetch" handler, so it never answers any request. */
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>{e.waitUntil((async()=>{
  try{for(const k of await caches.keys())await caches.delete(k)}catch(x){}
  try{await self.registration.unregister()}catch(x){}
  try{for(const c of await self.clients.matchAll({type:"window"}))c.navigate(c.url)}catch(x){}
})())});
