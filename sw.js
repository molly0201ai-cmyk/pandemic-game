/* 瘟疫危機：圖片與靜態資源快取，第二次開啟即時載入。
   index/version.json 走 network-first 確保拿到新版；assets-b64 與 three 走 cache-first。 */
var CACHE="pandemic-v2026.12.18-6";
self.addEventListener("install",function(e){self.skipWaiting();});
self.addEventListener("activate",function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));
  }).then(function(){return self.clients.claim();}));});
self.addEventListener("fetch",function(e){
  var url=new URL(e.request.url);
  if(e.request.method!=="GET"||url.origin!==location.origin)return;
  var isAsset=/\/(assets-b64|assets)\//.test(url.pathname);
  if(isAsset){
    e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(function(hit){
      if(hit)return hit;
      return fetch(e.request).then(function(res){
        var copy=res.clone();
        caches.open(CACHE).then(function(c){c.put(e.request,copy);});
        return res;});}));
  }else{
    e.respondWith(fetch(e.request).then(function(res){
      var copy=res.clone();
      caches.open(CACHE).then(function(c){c.put(e.request,copy);});
      return res;
    }).catch(function(){return caches.match(e.request,{ignoreSearch:true});}));
  }});
