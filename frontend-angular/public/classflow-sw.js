const SHELL_CACHE = 'classflow-shell-v1';
const DATA_CACHE = 'classflow-opened-student-data-v1';
self.addEventListener('install', event => event.waitUntil(caches.open(SHELL_CACHE).then(cache => cache.addAll(['/','/manifest.webmanifest']))));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('message', event => { if (event.data === 'CLEAR_OFFLINE_DATA') event.waitUntil(caches.delete(DATA_CACHE)); });
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  const url = new URL(request.url);
  const cacheableStudentData = url.pathname === '/api/student/courses' || /^\/api\/student\/courses\/\d+(?:\/resources)?$/.test(url.pathname) || url.pathname === '/api/student/timetable/range';
  if (cacheableStudentData) {
    event.respondWith((async () => {
      const cache = await caches.open(DATA_CACHE);
      try { const response = await fetch(request); if (response.ok) await cache.put(request, response.clone()); return response; }
      catch { return (await cache.match(request)) || new Response(JSON.stringify({offline:true,message:'Ce contenu sera disponible après consultation en ligne.'}), {status:200,headers:{'Content-Type':'application/json'}}); }
    })());
    return;
  }
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(async () => (await caches.match('/')) || Response.error()));
    return;
  }
  if (url.pathname.startsWith('/api/')) return;
  event.respondWith((async () => { const cache=await caches.open(SHELL_CACHE); try { const response=await fetch(request); if(response.ok) await cache.put(request,response.clone()); return response; } catch { return (await cache.match(request)) || Response.error(); } })());
});
