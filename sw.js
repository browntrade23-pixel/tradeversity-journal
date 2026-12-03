/* TRADEVERSITY service worker v2 (3 Dec 2026).
   FAST: files with ?v= in their address never change, so they open straight from the phone.
   FRESH: pages and other files are asked from the server first, skipping the browser's 10-minute cache
          (the server answers "not changed" in a few bytes when nothing is new).
   SLOW OR NO NETWORK: after 3 s the newest copy saved on the device opens; the server's answer
          still replaces it in the background, so the next open is up to date.
   NEVER LOSES AN UPDATE: one saved copy per file. A newer copy always replaces the older one,
          and old ?v= versions are deleted, so an old version can't come back.
   Never saved here: version.json (the update check), other sites (Supabase, fonts), downloads and videos. */
const CACHE="tv-app-v2",WAIT=3000,INDEX="/index.html";
const SKIP=/^\/(download|dl)\/|\.(apk|aab|exe|msi|zip|mp4|webm|mov|mp3|wav)$/i;

/* one key per file: drop the refresh/time markers (r, t) and treat "/" as /index.html;
   pages are the same file whatever follows "?" (home-screen start, ?app=android, links), so they keep no "?" part */
function keyOf(url,page){const u=new URL(url);u.hash="";if(page)u.search="";u.searchParams.delete("r");u.searchParams.delete("t");u.searchParams.sort();
  if(u.pathname==="/")u.pathname=INDEX;return u.href}
async function save(k,res){const c=await caches.open(CACHE);await c.put(k,res);
  const p=new URL(k).pathname;/* only the newest version of a file stays */
  for(const q of await c.keys()){const u=new URL(q.url);if(u.pathname===p&&u.href!==k)await c.delete(q)}}

self.addEventListener("install",e=>{self.skipWaiting();
  e.waitUntil(fetch(INDEX,{cache:"no-cache"}).then(r=>r.ok?save(keyOf(new URL(INDEX,location.origin).href,true),r):0).catch(()=>{}))});
/* taking over from an older helper: delete all its saved copies, so an old page can never come back */
self.addEventListener("activate",e=>{e.waitUntil((async()=>{const old=(await caches.keys()).filter(k=>k!==CACHE);await Promise.all(old.map(k=>caches.delete(k)));await self.clients.claim()})())});

self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
  if(u.origin!==location.origin||SKIP.test(u.pathname)||u.pathname==="/version.json"||u.pathname==="/sw.js")return;
  const nav=r.mode==="navigate",k=keyOf(r.url,nav);
  /* versioned files: saved copy first, network only the first time */
  if(!nav&&u.searchParams.has("v")){e.respondWith(caches.match(k).then(m=>m||fetch(r).then(res=>{if(res.ok&&res.type==="basic")e.waitUntil(save(k,res.clone()));return res})));return}
  /* pages and the rest: server first (no 10-minute browser cache), saved copy if slow or offline */
  const net=(nav?fetch(new Request(r.url,{cache:"no-cache",credentials:"same-origin",redirect:"manual"})):fetch(r.url,{cache:"no-cache",credentials:"same-origin"}))
    .then(res=>{if(res.ok&&res.type==="basic")e.waitUntil(save(k,res.clone()));return res});
  e.waitUntil(net.then(()=>{},()=>{}));
  const saved=()=>caches.match(k).then(m=>m||(nav?caches.match(keyOf(new URL(INDEX,location.origin).href,true)):undefined));
  e.respondWith(new Promise(done=>{let over=false;const end=x=>{if(!over&&x){over=true;done(x)}};
    net.then(end,()=>saved().then(m=>{if(!over){over=true;done(m||Response.error())}}));
    setTimeout(()=>saved().then(end),WAIT)}))});
