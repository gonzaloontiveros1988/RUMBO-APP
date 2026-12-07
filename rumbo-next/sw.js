const CACHE="rumbo-next-shell-v83";
const CORE=[
 "./","./index.html","./app.css","./app.js","./app.css?v=nutrition-day-contrast-v1","./app.js?v=school-calendar-import-v3",
 "./roster-import.js","./qatar-pdf-import.js","./monthly-planner.js","./flight-intelligence.js","./wader-import.js","./reminders.js",
 "./training-intelligence.js","./fitness-engine.js","./personal-fitness.js","./nutrition-engine.js","./health-import.js","./local-assistant.js",
 "./crew-bidding.js","./cloud-sync.js","./flight-map.js","./life-intelligence.js","./city-scenes.js","./manifest.webmanifest"
];
const isStaticAsset=url=>/\\.(?:html|js|css|webmanifest)$/.test(url.pathname);
async function cachedByPath(cache,requestUrl){
 const exact=await cache.match(requestUrl);
 if(exact)return exact;
 const wanted=new URL(requestUrl).pathname;
 const keys=await cache.keys();
 for(const key of keys){if(new URL(key.url).pathname===wanted)return cache.match(key)}
 return null;
}
self.addEventListener("install",event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 for(const path of CORE){
  try{const request=new Request(path,{cache:"reload"});const response=await fetch(request);if(response.ok){await cache.put(request,response.clone());const clean=new URL(request.url);clean.search="";await cache.put(new Request(clean.href),response.clone())}}
  catch(error){console.warn("RUMBO offline precache skipped",path,error)}
 }
 await self.skipWaiting();
})()));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("rumbo-next-shell-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("message",event=>{if(event.data==="RUMBO_SKIP_WAITING")self.skipWaiting()});
self.addEventListener("fetch",event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=="GET"||url.origin!==self.location.origin)return;
 if(request.mode==="navigate"){
  event.respondWith(fetch(request).then(response=>response).catch(async()=>await caches.match(request)||await caches.match("./index.html")||new Response("RUMBO no está disponible sin conexión. Abre la app una vez con Internet.",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}})));
  return;
 }
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  try{
   const response=await fetch(new Request(request,{cache:"no-store"}));
   if(response.ok){
    await cache.put(request,response.clone());
    if(isStaticAsset(url)){const clean=new URL(request.url);clean.search="";await cache.put(new Request(clean.href),response.clone())}
   }
   return response;
  }catch(error){
   const cached=await cachedByPath(cache,request.url);
   if(cached)return cached;
   return new Response("Recurso no disponible sin conexión: "+url.pathname,{status:503,headers:{"Content-Type":isStaticAsset(url)?"text/javascript; charset=utf-8":"text/plain; charset=utf-8","Cache-Control":"no-store"}});
  }
 })());
});
