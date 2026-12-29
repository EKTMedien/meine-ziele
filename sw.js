/* Offline: alles einmal laden, danach aus dem Cache. Bei Änderungen V hier und VER in index.html erhöhen. */
const V='ziele-26';
const FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-512.png','juz-amma.js','abgleich.js','amiri-quran.woff2','figur.jpg','figur-loop.mp4','figur-jubel.mp4',...['deen','fitness','geld','business','fokus'].flatMap(a=>[`figur-${a}.jpg`,`figur-${a}.mp4`])];
/* Bilder, Videos und Schrift aus der alten Version übernehmen, damit Updates klein bleiben. Ändert sich so eine Datei, braucht sie einen neuen Namen. */
addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(V),neu=[],alt=(await caches.keys()).filter(k=>k.startsWith('ziele-')&&k!==V);
  await Promise.all(FILES.map(async f=>{if(/\.(jpg|png|mp4|woff2)$/.test(f))for(const k of alt){const h=await(await caches.open(k)).match(f);if(h&&h.status===200)return c.put(f,h)}neu.push(f)}));
  await c.addAll(neu.map(f=>new Request(f,{cache:'reload'})))})()));
/* Neue Version wartet, bis in der App auf den Update-Knopf getippt wird */
addEventListener('message',e=>{if(e.data==='update')skipWaiting()});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('ziele-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
/* Safari fragt Videos in Teilstücken ab, deshalb die 206-Antwort */
async function part(res,range){const b=await res.arrayBuffer(),m=/bytes=(\d+)-(\d*)/.exec(range);if(!m)return new Response(b,{headers:{'Content-Type':'video/mp4'}});const a=+m[1],z=m[2]?Math.min(+m[2],b.byteLength-1):b.byteLength-1;return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':'video/mp4','Content-Range':`bytes ${a}-${z}/${b.byteLength}`,'Content-Length':String(z-a+1),'Accept-Ranges':'bytes'}})}
addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;const own=u.origin===location.origin,font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(!own&&!font)return;
  e.respondWith((async()=>{const c=await caches.open(V);
    if(own&&r.mode==='navigate')return await c.match('index.html')||fetch(r);
    const hit=await c.match(r.url);if(hit)return r.headers.get('range')?part(hit,r.headers.get('range')):hit;
    const n=await fetch(r);if(n.status===200||(font&&n.type==='opaque'))c.put(r.url,n.clone());return n})())});
