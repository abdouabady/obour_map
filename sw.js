// ===== أطلس المشاريع – Service Worker (اتعمل أوتوماتيك من build-pwa.py – متعدلش هنا) =====
const VERSION='20261220-1843-894e2a53';
const ENC=true;               // البيانات والصور متشفرة على السيرفر، وبتتفك هنا على الموبايل بس
const CORE='atlas-core-'+VERSION, DATA='atlas-data', IMG='atlas-img-v1', TILE='atlas-tiles-v1', FONT='atlas-font-v1';
const PRECACHE=["index.html", "app.html", "manifest.webmanifest", "auth-lib.js", "css/01-base.css", "css/02-theme.css", "css/03-landing.css", "css/04-units.css", "css/05-quote.css", "css/06-polish.css", "css/07-mobile-app.css", "css/08-web.css", "css/09-cpdf.css", "css/10-desktop.css", "css/11-design.css", "css/12-alternatives.css", "js/01-core.js", "js/02-map.js", "js/03-list.js", "js/04-project.js", "js/05-quote.js", "js/06-edit.js", "js/07-backup.js", "js/08-visibility.js", "js/09-quote-ref.js", "js/10-navigation.js", "js/11-developer.js", "js/12-edits-save.js", "js/13-type-editor.js", "js/14-theme-landing.js", "js/15-units.js", "js/16-layout-whatsapp.js", "js/17-resizer.js", "js/18-budget.js", "js/19-script.js", "js/20-gsearch.js", "js/21-compare.js", "js/22-price-editor.js", "js/23-views.js", "js/24-plan-unit.js", "js/25-legal.js", "js/26-favorites.js", "js/27-apartments.js", "js/28-masterplan-study.js", "js/29-fav-best.js", "js/29-web-app.js", "js/30-fresh.js", "js/30-mobile-app.js", "js/31-media.js", "js/31-messages.js", "js/32-mobile-v22.js", "js/32-tabs-best.js", "js/33-unit-card.js", "js/34-price-dates.js", "js/35-v22.js", "js/36-quote2.js", "js/37-notify.js", "js/38-client-pdf.js", "js/39-desktop-ui.js", "js/40-alternatives.js", "js/41-client-offer.js", "js/99-boot.js", "lib/leaflet/images/layers-2x.png", "lib/leaflet/images/layers.png", "lib/leaflet/images/marker-icon-2x.png", "lib/leaflet/images/marker-icon.png", "lib/leaflet/images/marker-shadow.png", "lib/leaflet/leaflet.css", "lib/leaflet/leaflet.js", "data/favorites.js", "data/map-layers.js", "data/projects.js", "icons/apple-touch-180.png", "icons/favicon-64.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "fonts/alexandria-arabic-wght-normal.woff2", "fonts/alexandria-latin-wght-normal.woff2", "api.js"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CORE).then(c=>c.addAll(PRECACHE)).then(()=>{if(!self.registration.active)return self.skipWaiting()}))});
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting();if(e.data==='lock')KEY=null});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{const keep=[CORE,DATA,IMG,TILE,FONT];
 for(const k of await caches.keys())if(!keep.includes(k))await caches.delete(k);await self.clients.claim()})())});
const trim=async(name,max)=>{const c=await caches.open(name);const k=await c.keys();for(let i=0;i<k.length-max;i++)await c.delete(k[i])};

// ---------- المفتاح (محفوظ على الموبايل بعد ما تكتب الرقم السري مرة) ----------
let KEY=null;
function idb(){return new Promise((res,rej)=>{const r=indexedDB.open('atlas-sec',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function getKey(){if(KEY)return KEY;try{const db=await idb();KEY=await new Promise(res=>{const q=db.transaction('k').objectStore('k').get('key');q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null)})}catch(e){KEY=null}return KEY}
async function dropKey(){KEY=null;try{const db=await idb();db.transaction('k','readwrite').objectStore('k').delete('key')}catch(e){}}
const TYPES={js:'application/javascript; charset=utf-8',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',json:'application/json'};
async function dec(resp,url){if(!ENC||!resp||!resp.ok)return resp;const ext=(url.split('?')[0].split('.').pop()||'').toLowerCase();
 const key=await getKey();const isJs=ext==='js';
 const relock=()=>isJs?new Response('location.replace("index.html")',{headers:{'Content-Type':TYPES.js}}):new Response('',{status:403});
 if(!key)return relock();
 try{const b=await resp.arrayBuffer();const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(b,0,12)},key,new Uint8Array(b,12));
  return new Response(pt,{headers:{'Content-Type':TYPES[ext]||'application/octet-stream'}})}
 catch(e){if(!isJs){try{(await caches.open(IMG)).delete(url)}catch(e2){}return new Response('',{status:403})}await dropKey();return relock()}}

// البيانات: من النت الأول (علشان الأسعار تبقى آخر حاجة)، ولو مفيش نت من آخر نسخة محفوظة
async function networkFirst(req,cacheName,timeoutMs){const c=await caches.open(cacheName);const key=req.url.split('?')[0];
 try{const r=await Promise.race([fetch(req,{cache:'no-store'}),new Promise((_,rej)=>setTimeout(()=>rej('t'),timeoutMs))]);if(r&&r.ok){c.put(key,r.clone());return r}throw 0}
 catch(e){const m=await c.match(key)||await caches.match(key,{ignoreSearch:true});if(m)return m;return fetch(req)}}
// يفتح فورًا من المحفوظ، ويحدّث في الخلفية
async function swr(req,cacheName,ev){const c=await caches.open(cacheName);const key=req.url.split('?')[0];
 const m=await c.match(key)||await caches.match(key,{ignoreSearch:true});
 const net=fetch(req,{cache:'no-store'}).then(r=>{if(r&&r.ok)c.put(key,r.clone());return r}).catch(()=>null);
 if(m){ev.waitUntil(net);return m}
 const r=await net;return r||new Response('',{status:504})}
async function cacheFirst(req,cacheName,max){const c=await caches.open(cacheName);const m=await c.match(req,{ignoreSearch:cacheName===IMG});if(m)return m;
 const r=await fetch(req);if(r&&(r.ok||r.type==='opaque')){c.put(req,r.clone());if(max)trim(cacheName,max)}return r}
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const u=new URL(req.url);
 if(u.origin===location.origin){
  if(req.mode==='navigate'&&/admin\.html$/.test(u.pathname)){e.respondWith(fetch(req).catch(()=>caches.match('admin.html')));return}
  if(req.mode==='navigate'){const pg=(u.pathname.match(/([\w-]+\.html)$/)||[0,'index.html'])[1];e.respondWith(swr(new Request(pg),CORE,e));return}
  if(u.pathname.includes('/data/')){e.respondWith((u.search?networkFirst(req,DATA,8000):swr(req,DATA,e)).then(r=>dec(r,u.pathname)));return}
  if(u.pathname.includes('/assets/')){e.respondWith(cacheFirst(req,IMG,0).then(r=>dec(r,u.pathname)));return}
  if(/asset-list\.json$|sw\.js$|crypt\.json$/.test(u.pathname))return;
  e.respondWith(caches.match(req,{ignoreSearch:true}).then(m=>m||fetch(req)));return}
 if(/basemaps\.cartocdn\.com|arcgisonline\.com|tile\.openstreetmap|tiles\./.test(u.host)){e.respondWith(cacheFirst(req,TILE,1500).catch(()=>new Response('',{status:504})));return}
 if(/fonts\.(googleapis|gstatic)\.com/.test(u.host)){e.respondWith(cacheFirst(req,FONT,40).catch(()=>new Response('',{status:504})));return}
});

// ---------- 🔔 الإشعارات (Web Push): رسالة من لوحة الأدمن بتظهر حتى والأبلكيشن مقفول ----------
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){d={title:'بوصلة',body:e.data?e.data.text():''}}
 e.waitUntil(self.registration.showNotification(d.title||'بوصلة',{body:d.body||'',icon:'icons/icon-192.png',dir:'rtl',lang:'ar',tag:'bm-'+(d.id||Date.now()),renotify:true,data:{url:d.url||'',id:d.id||''}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const d=e.notification.data||{};
 const q=[];if(d.url)q.push('open='+encodeURIComponent(d.url));if(d.id)q.push('msg='+d.id);
 const target=new URL('app.html'+(q.length?'?'+q.join('&'):''),self.registration.scope).href;
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{
  for(const c of cs){if(c.url.startsWith(self.registration.scope)&&/app\.html/.test(c.url)){c.postMessage({type:'bm-open',url:d.url,id:d.id});return c.focus()}}
  return self.clients.openWindow(target)}))});
