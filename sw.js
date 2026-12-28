// 인터넷이 되면 새 파일을, 안 되면 저장해 둔 파일을 쓴다.
// cal/alarm.ics는 이 기기에서 만든 일정 파일로, 서버에 보내지 않고 캐시에서만 읽는다.
const C='note-v4',F=['./','index.html','gongsi-frame.html','parse.js','manifest.json','icon.png']
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>/^note-v/.test(n)&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return
 if(u.pathname.endsWith('/cal/alarm.ics'))return e.respondWith(caches.open('cal').then(c=>c.match(u.href)).then(r=>r||Response.redirect(new URL('../',u).href)))
 e.respondWith(fetch(u.href,{cache:'no-cache'}).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(u.origin+u.pathname,k))}return r}).catch(()=>caches.match(u.origin+u.pathname)))})
