const CACHE='mboa-insider-v1';
const ASSETS=['./','./index.html','./offline.html','./css/styles.css','./js/main.js','./manifest.webmanifest','./assets/icon.svg','./components/header.html','./components/home.html','./components/destinations.html','./components/booking.html','./components/about.html','./components/contact.html','./components/footer.html'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)));self.skipWaiting();});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim();});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request).then(res=>{const copy=res.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy));return res;}).catch(()=>caches.match('./offline.html'))));
});
