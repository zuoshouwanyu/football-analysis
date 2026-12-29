const scope=self.registration.scope;
const prefix='qiutan:'+encodeURIComponent(scope)+':';
const name=prefix+'d53fd5ebc6d';
const home=new URL('index.html',scope).href;
const assets=['index.html','icon.svg','manifest.webmanifest','d53fd5ebc6d.js','d53fd5ebc6d.css','stadium-night.jpg','crests/0.webp'].map(path=>new URL(path,scope).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const store=await caches.open(name);
  await store.addAll(assets.map(url=>new Request(url,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys()){
    if(key.startsWith(prefix)&&key!==name)await caches.delete(key);
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||!request.url.startsWith(scope))return;
  const url=new URL(request.url);
  url.search='';url.hash='';
  const key=url.href===scope?home:url.href;
  if(!assets.includes(key)&&!/^((results|type|crests)\/|backtest\.json$|credits\.txt$)/.test(key.slice(scope.length)))return;
  event.respondWith((async()=>{
    const store=await caches.open(name);
    const cached=await store.match(key);
    if(key!==home&&cached)return cached;
    try{
      const res=await fetch(request,{cache:key===home?'no-cache':'default'});
      if(res.ok&&!res.redirected)await store.put(key,res.clone()).catch(()=>{});
      return !res.ok&&cached?cached:res;
    }catch(err){if(cached)return cached;throw err;}
  })());
});
