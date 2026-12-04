const CACHE='hunan-travel-pwa-v12';
const FILES=['./','./index.html','./zhangjiajie.html','./hunan.html','./manifest.webmanifest','./icon.svg','./images/yuan.jpg','./images/tianzi.jpg','./images/yang.jpg','./images/huang.jpg','./images/jinbian.jpg','./images/bailong.jpg','./images/tenmile.jpg'];
const PHOTO_FILES=['./images/yuan.jpg','./images/tianzi.jpg','./images/yang.jpg','./images/huang.jpg','./images/jinbian.jpg','./images/bailong.jpg','./images/tenmile.jpg'];
async function downloadPhotos(){
  const cache=await caches.open(CACHE);
  const results=await Promise.all(PHOTO_FILES.map(async path=>{
    const key=new Request(new URL(path,self.registration.scope));
    try{
      if(await cache.match(key))return {path,ok:true};
      const response=await fetch(key,{cache:'reload'});
      if(!response.ok)return {path,ok:false};
      await cache.put(key,response.clone());
      return {path,ok:!!(await cache.match(key))};
    }catch(error){return {path,ok:false};}
  }));
  return {total:results.length,cached:results.filter(x=>x.ok).length,failed:results.filter(x=>!x.ok).map(x=>x.path)};
}
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await cache.addAll(FILES.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})));
    await downloadPhotos();
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(keys.filter(key=>key.startsWith('hunan-travel-pwa-')&&key!==CACHE).map(key=>caches.delete(key))))
      .then(()=>self.clients.claim())
  );
});
self.addEventListener('message',event=>{
  if(event.data?.type!=='DOWNLOAD_PHOTOS')return;
  event.waitUntil(downloadPhotos().then(result=>{
    const payload={type:'PHOTOS_CACHED',...result};
    if(event.ports&&event.ports[0])event.ports[0].postMessage(payload);
    else event.source?.postMessage(payload);
  }).catch(()=>{
    const payload={type:'PHOTOS_CACHED',total:PHOTO_FILES.length,cached:0,failed:PHOTO_FILES};
    if(event.ports&&event.ports[0])event.ports[0].postMessage(payload);
    else event.source?.postMessage(payload);
  }));
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin||request.method!=='GET')return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    if(request.mode==='navigate'){
      const canonical=new URL(request.url);canonical.search='';canonical.hash='';
      const controller=new AbortController();
      const timeout=setTimeout(()=>controller.abort(),1600);
      try{
        const fresh=await fetch(request,{cache:'reload',signal:controller.signal});
        if(fresh.ok){await cache.put(canonical.href,fresh.clone());return fresh;}
      }catch(error){}finally{clearTimeout(timeout);}
      const saved=await cache.match(canonical.href);
      if(saved)return saved;
    }
    const cached=await cache.match(request);
    if(cached)return cached;
    try{
      const response=await fetch(request);
      if(response&&response.ok){
        const cache=await caches.open(CACHE);
        cache.put(request,response.clone());
      }
      return response;
    }catch(error){
      if(request.mode==='navigate'){
        const fallback=await caches.match('./index.html');
        if(fallback)return fallback;
      }
      return new Response('当前内容尚未缓存，请联网打开一次后再试。',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}});
    }
  })());
});