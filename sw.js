importScripts('./voice.js');
const PREFIX = 'mentor:' + self.registration.scope + ':';
const CACHE = PREFIX + 'voice-banner-v4';
const pieces = ['w','b'].flatMap(side => [...'kqrbnp'].map(type => './pieces/'+side+type+'.png'));
const files = ['./','./index.html','./styles.css','./engine.js','./lessons.js','./plans.js','./plan-menu.js','./plan-guides.js','./plan-voice.js','./app.js','./voice.js','./manifest.webmanifest','./icon-192.png','./icon-512.png',...pieces,...MentorVoice.files];
self.addEventListener('install', e => e.waitUntil((async()=>{
  const cache = await caches.open(CACHE);
  // A broken optional audio resource must not prevent a new version from installing.
  const essential=['./','./index.html','./styles.css','./engine.js','./lessons.js',
    './plans.js','./plan-menu.js','./plan-guides.js','./plan-voice.js','./app.js','./voice.js',
    './manifest.webmanifest','./icon-192.png','./icon-512.png'];
  await cache.addAll(essential.map(path=>new Request(path,{cache:'reload'})));
  // Continue filling cache in small batches to avoid dozens of simultaneous MP3 requests on Android.
  for(let i=0;i<files.length;i+=8){
    const chunk=files.slice(i,i+8).filter(path=>!essential.includes(path));
    await Promise.allSettled(chunk.map(async path=>{
      const response=await fetch(new Request(path,{cache:'reload'}));
      if(response.ok)await cache.put(path,response);
    }));
  }
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async()=>{
  for(const key of await caches.keys()) if(key.startsWith(PREFIX)&&key!==CACHE) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const requestUrl = new URL(e.request.url);
    const isAppAsset = e.request.mode==='navigate' ||
      /\.(?:html|js|css)$/.test(requestUrl.pathname);
    if (isAppAsset) {
      try {
        const response=await fetch(new Request(e.request,{cache:'no-store'}));
        if(response.ok) {
          await cache.put(e.request,response.clone());
          return response;
        }
      } catch (error) {}
    }
    // Cached offline assets are stored without the version query suffix.
    let hit=await cache.match(e.request.url);
    if(!hit && requestUrl.search) hit=await cache.match(requestUrl.origin+requestUrl.pathname);
    if(!hit)return fetch(e.request);
    const range=e.request.headers.get('range');
    if(!range)return hit;
    const bytes=await hit.arrayBuffer();
    const match=/^bytes=(\d+)-(\d*)$/.exec(range);
    if(!match)return hit;
    const start=Number(match[1]),end=match[2]?Math.min(Number(match[2]),bytes.byteLength-1):bytes.byteLength-1;
    if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+bytes.byteLength}});
    return new Response(bytes.slice(start,end+1),{status:206,headers:{'Accept-Ranges':'bytes','Content-Range':`bytes ${start}-${end}/${bytes.byteLength}`,'Content-Type':hit.headers.get('Content-Type')||'audio/mpeg','Content-Length':String(end-start+1)}});
  })());
});
