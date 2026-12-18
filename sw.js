/* Kill-switch Service Worker（2026.12.18-11）：清除快取、自我註銷。
   不攔截 fetch、不 navigate、不重載任何頁面（舊版 navigate 曾造成重載白屏）。 */
self.addEventListener("install",function(e){self.skipWaiting();});
self.addEventListener("activate",function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){return caches.delete(k);}));
    }).then(function(){return self.registration.unregister();})
     .catch(function(){})
  );});
