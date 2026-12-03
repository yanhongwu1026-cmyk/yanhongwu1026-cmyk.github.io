const CACHE='hunan-travel-pwa-v5';
const FILES=['./','./index.html','./zhangjiajie.html','./hunan.html','./manifest.webmanifest','./icon.svg'];
const IMAGE_MAP={
  './images/yuan.jpg':'https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Stunning_rock_formations_in_Bailong_%28%E7%99%BD%E9%BE%99%EF%BC%89Yuanjiajie_%EF%BC%88%E8%A2%81%E5%AE%B6%E7%95%8C%EF%BC%89scenic_area.jpg/1280px-Stunning_rock_formations_in_Bailong_%28%E7%99%BD%E9%BE%99%EF%BC%89Yuanjiajie_%EF%BC%88%E8%A2%81%E5%AE%B6%E7%95%8C%EF%BC%89scenic_area.jpg',
  './images/tianzi.jpg':'https://upload.wikimedia.org/wikipedia/commons/thumb/9/97/Monts_Tianzi_et_t%C3%A9l%C3%A9ph%C3%A9rique%2C_Zhangjiajie_%282026%29.jpg/960px-Monts_Tianzi_et_t%C3%A9l%C3%A9ph%C3%A9rique%2C_Zhangjiajie_%282026%29.jpg',
  './images/yang.jpg':'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ac/Yangjiajie.jpg/960px-Yangjiajie.jpg',
  './images/huang.jpg':'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Yellow_Stone_Village_38071-Zhangjiajie_%2849047322291%29.jpg/960px-Yellow_Stone_Village_38071-Zhangjiajie_%2849047322291%29.jpg',
  './images/jinbian.jpg':'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/%E5%BC%A0%E5%AE%B6%E7%95%8C%E9%87%91%E9%9E%AD%E6%BA%AA.jpg/960px-%E5%BC%A0%E5%AE%B6%E7%95%8C%E9%87%91%E9%9E%AD%E6%BA%AA.jpg',
  './images/bailong.jpg':'https://upload.wikimedia.org/wikipedia/commons/thumb/4/49/The_Bailong_Elevator.jpg/960px-The_Bailong_Elevator.jpg',
  './images/tenmile.jpg':'https://upload.wikimedia.org/wikipedia/commons/thumb/e/eb/%E6%AD%A6%E9%99%B5%E6%BA%90%E6%99%AF%E5%8C%BA%E5%8D%81%E9%87%8C%E7%94%BB%E5%BB%8A%E9%A3%8E%E5%85%89_-_panoramio_%282%29.jpg/960px-%E6%AD%A6%E9%99%B5%E6%BA%90%E6%99%AF%E5%8C%BA%E5%8D%81%E9%87%8C%E7%94%BB%E5%BB%8A%E9%A3%8E%E5%85%89_-_panoramio_%282%29.jpg'
};
async function cacheImage(cache,path,url){
  const key=new Request(new URL(path,self.registration.scope));
  try{if(await cache.match(key))return true;}catch(error){}
  let response=null;
  try{
    response=await fetch(url,{mode:'cors',cache:'reload'});
    if(!response.ok)throw new Error('Photo request failed');
  }catch(error){
    try{response=await fetch(url,{mode:'no-cors',cache:'reload'});}catch(fallbackError){return false;}
  }
  if(!response||(response.type!=='opaque'&&!response.ok))return false;
  try{await cache.put(key,response.clone());return !!(await cache.match(key));}catch(error){return false;}
}
async function downloadPhotos(){
  const cache=await caches.open(CACHE);
  const results=await Promise.all(Object.entries(IMAGE_MAP).map(async([path,url])=>({path,ok:await cacheImage(cache,path,url)})));
  return {total:results.length,cached:results.filter(x=>x.ok).length,failed:results.filter(x=>!x.ok).map(x=>x.path)};
}
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await cache.addAll(FILES);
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
    const payload={type:'PHOTOS_CACHED',total:Object.keys(IMAGE_MAP).length,cached:0,failed:Object.keys(IMAGE_MAP)};
    if(event.ports&&event.ports[0])event.ports[0].postMessage(payload);
    else event.source?.postMessage(payload);
  }));
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin||request.method!=='GET')return;
  event.respondWith((async()=>{
    const cached=await caches.match(request);
    if(cached)return cached;
    const relative='./'+url.pathname.split('/travel/').pop();
    if(IMAGE_MAP[relative]){
      const cache=await caches.open(CACHE);
      await cacheImage(cache,relative,IMAGE_MAP[relative]);
      const saved=await cache.match(request);
      if(saved)return saved;
    }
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