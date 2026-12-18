/* 瘟疫危機快取策略：
   - index / version.json / sw.js：一律 network-first + no-store，絕不寫入快取，
     避免主畫面 webclip 或舊 SW 把頁面鎖在舊版；離線才退回快取副本。
   - assets 圖片：cache-first，第二次開啟即時載入。
   - 版本檢查帶 sw-bypass 參數，SW 直接放行不攔截。 */
var CACHE="pandemic-v2026.12.18-8";
self.addEventListener("install",function(e){self.skipWaiting();});
self.addEventListener("activate",function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));
  }).then(function(){return self.clients.claim();}));});
self.addEventListener("fetch",function(e){
  var url=new URL(e.request.url);
  if(e.request.method!=="GET"||url.origin!==location.origin)return;
  if(url.searchParams.has("sw-bypass"))return; /* 版本檢查繞過 SW */
  var isAsset=/\/(assets-b64|assets)\//.test(url.pathname);
  if(isAsset){
    e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(function(hit){
      if(hit)return hit;
      return fetch(e.request).then(function(res){
        if(res.ok){var copy=res.clone();
          caches.open(CACHE).then(function(c){c.put(e.request,copy);});}
        return res;});}));
  }else{
    /* 導覽/index/version.json/sw.js：強制 no-store 抓最新，不寫入快取 */
    e.respondWith(fetch(e.request.url,{cache:"no-store",credentials:"same-origin"})
      .catch(function(){return caches.match(e.request,{ignoreSearch:true});}));
  }});
