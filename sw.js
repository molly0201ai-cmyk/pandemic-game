/* Kill-switch Service Worker（止血版 2026.12.18-9）：
   舊 SW 在 iOS 主畫面 webclip 可能造成更新/重載迴圈卡死。
   本檔啟用後立即清除所有快取、自我註銷，並讓受控頁面重新載入一次
   （此時已無 SW 控制，不會迴圈）。不攔截任何 fetch。 */
self.addEventListener("install",function(e){self.skipWaiting();});
self.addEventListener("activate",function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){return caches.delete(k);}));
    }).then(function(){return self.registration.unregister();})
     .then(function(){return self.clients.matchAll({type:"window"});})
     .then(function(clients){
       clients.forEach(function(c){if("navigate" in c)c.navigate(c.url);});
     }).catch(function(){})
  );});
