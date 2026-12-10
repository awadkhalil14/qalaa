/* القلعة: كاش كامل، تشتغل أوفلاين بعد أول تحميل — والصفحة بتجيب آخر نسخة من النت لو موجودة */
var C = 'qalaa-v5';
var ASSETS = ['./', './index.html', './manifest.json', '8-icon-192.png'];
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(C).then(function(c){ return c.addAll(ASSETS); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(ks){
    /* نمسح كاشات اللعبة القديمة بس — أي كاش تاني على نفس الـorigin يفضل في حاله */
    return Promise.all(ks.filter(function(k){ return k.indexOf('qalaa-') === 0 && k !== C; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  if(e.request.method !== 'GET') return;
  var isPage = e.request.mode === 'navigate' ||
    (e.request.headers.get('accept') || '').indexOf('text/html') >= 0;
  if(isPage){
    e.respondWith(fetch(e.request).then(function(res){
      var cp = res.clone();
      caches.open(C).then(function(c){ c.put('./index.html', cp); });
      return res;
    }).catch(function(){ return caches.match('./index.html', { ignoreSearch: true }); }));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function(r){
    if(r) return r;
    return fetch(e.request).then(function(res){
      var cp = res.clone();
      caches.open(C).then(function(c){ c.put(e.request, cp); });
      return res;
    }).catch(function(){ return caches.match('./index.html'); });
  }));
});
