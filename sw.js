// ===== أطلس المشاريع – Service Worker (اتعمل أوتوماتيك من build-pwa.py – متعدلش هنا) =====
const VERSION='20261221-0021-fd51cdf5';
const ENC=true;               // البيانات والصور متشفرة على السيرفر، وبتتفك هنا على الموبايل بس
const CORE='atlas-core-'+VERSION, DATA='atlas-data', IMG='atlas-img-v1', TILE='atlas-tiles-v1', FONT='atlas-font-v1';
const PRECACHE=["index.html", "app.html", "manifest.webmanifest", "auth-lib.js", "css/01-base.css", "css/02-theme.css", "css/03-landing.css", "css/04-units.css", "css/05-quote.css", "css/06-polish.css", "css/07-mobile-app.css", "css/08-web.css", "css/09-cpdf.css", "css/10-desktop.css", "css/11-design.css", "css/12-alternatives.css", "js/01-core.js", "js/02-map.js", "js/03-list.js", "js/04-project.js", "js/05-quote.js", "js/06-edit.js", "js/07-backup.js", "js/08-visibility.js", "js/09-quote-ref.js", "js/10-navigation.js", "js/11-developer.js", "js/12-edits-save.js", "js/13-type-editor.js", "js/14-theme-landing.js", "js/15-units.js", "js/16-layout-whatsapp.js", "js/17-resizer.js", "js/18-budget.js", "js/19-script.js", "js/20-gsearch.js", "js/21-compare.js", "js/22-price-editor.js", "js/23-views.js", "js/24-plan-unit.js", "js/25-legal.js", "js/26-favorites.js", "js/27-apartments.js", "js/28-masterplan-study.js", "js/29-fav-best.js", "js/29-web-app.js", "js/30-fresh.js", "js/30-mobile-app.js", "js/31-media.js", "js/31-messages.js", "js/32-mobile-v22.js", "js/32-tabs-best.js", "js/33-unit-card.js", "js/34-price-dates.js", "js/35-v22.js", "js/36-quote2.js", "js/37-notify.js", "js/38-client-pdf.js", "js/39-desktop-ui.js", "js/40-alternatives.js", "js/41-client-offer.js", "js/99-boot.js", "lib/leaflet/images/layers-2x.png", "lib/leaflet/images/layers.png", "lib/leaflet/images/marker-icon-2x.png", "lib/leaflet/images/marker-icon.png", "lib/leaflet/images/marker-shadow.png", "lib/leaflet/leaflet.css", "lib/leaflet/leaflet.js", "data/favorites.js", "data/map-layers.js", "data/projects.js", "icons/apple-touch-180.png", "icons/favicon-64.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "fonts/alexandria-arabic-wght-normal.woff2", "fonts/alexandria-latin-wght-normal.woff2", "api.js"];
const HASH={"index.html": "10bb405516ba", "app.html": "d49b3968d3ab", "manifest.webmanifest": "bbd265219b12", "auth-lib.js": "eef2f319dfef", "css/01-base.css": "0cc008c6299d", "css/02-theme.css": "3c07c6b978f5", "css/03-landing.css": "e1a676b83ad1", "css/04-units.css": "0abba066d537", "css/05-quote.css": "5f5690be2623", "css/06-polish.css": "5cdd6b58b203", "css/07-mobile-app.css": "b3b75753170c", "css/08-web.css": "bf00cef3d8e1", "css/09-cpdf.css": "ae8c24fabf03", "css/10-desktop.css": "b2098ca529a6", "css/11-design.css": "71c84cfed198", "css/12-alternatives.css": "da3493ad31c5", "js/01-core.js": "3323b7aa8422", "js/02-map.js": "8dd561ebd365", "js/03-list.js": "989212cf12c4", "js/04-project.js": "02c643c2e489", "js/05-quote.js": "05fba2548ec1", "js/06-edit.js": "e385e25629aa", "js/07-backup.js": "561873e9dcfd", "js/08-visibility.js": "c8bed8e260df", "js/09-quote-ref.js": "e43b7d59989e", "js/10-navigation.js": "49e4f7c0b786", "js/11-developer.js": "2f9af3674851", "js/12-edits-save.js": "d2389893143f", "js/13-type-editor.js": "a4d345ccc644", "js/14-theme-landing.js": "9b3d100586f6", "js/15-units.js": "6f026487a7f1", "js/16-layout-whatsapp.js": "873d79928740", "js/17-resizer.js": "2188980529c1", "js/18-budget.js": "adee1625e310", "js/19-script.js": "7e918d157cdb", "js/20-gsearch.js": "55cc46aeb95c", "js/21-compare.js": "37f934bab047", "js/22-price-editor.js": "2d8eeb2c84be", "js/23-views.js": "5219f1265c0c", "js/24-plan-unit.js": "56f88ef9ad3b", "js/25-legal.js": "c46674f70df2", "js/26-favorites.js": "984022d3303c", "js/27-apartments.js": "113b8d026018", "js/28-masterplan-study.js": "3002a3318354", "js/29-fav-best.js": "4f45d5a0cb59", "js/29-web-app.js": "9d40a32e1a3e", "js/30-fresh.js": "7b8ef4e0aeb6", "js/30-mobile-app.js": "a774ebaa00c6", "js/31-media.js": "c087206899fd", "js/31-messages.js": "736e155340b3", "js/32-mobile-v22.js": "6a2c29038c2d", "js/32-tabs-best.js": "3d3834b63c09", "js/33-unit-card.js": "3015d0b41df0", "js/34-price-dates.js": "a0093e7e788c", "js/35-v22.js": "8251fdb431b0", "js/36-quote2.js": "476c444a11de", "js/37-notify.js": "fcc396df79aa", "js/38-client-pdf.js": "e10be0251f08", "js/39-desktop-ui.js": "fa64a0063fae", "js/40-alternatives.js": "c6a137297d5a", "js/41-client-offer.js": "89e7b4cffa6f", "js/99-boot.js": "e9df9f0d9e32", "lib/leaflet/images/layers-2x.png": "d0bde5761239", "lib/leaflet/images/layers.png": "1c7090f1ff7c", "lib/leaflet/images/marker-icon-2x.png": "203cb95ae742", "lib/leaflet/images/marker-icon.png": "8ad082175f4b", "lib/leaflet/images/marker-shadow.png": "5d146e22617a", "lib/leaflet/leaflet.css": "ec929f1100c6", "lib/leaflet/leaflet.js": "5a640ff863e7", "data/favorites.js": "6ab4e023b7d0", "data/map-layers.js": "da0ddca6fb3d", "data/projects.js": "310e03eee1a2", "icons/apple-touch-180.png": "62978c33edd0", "icons/favicon-64.png": "1e76bec3c652", "icons/icon-192.png": "1b423f5d233f", "icons/icon-512.png": "9dcc8dc6fc46", "icons/icon-maskable-512.png": "05ed7c3199b6", "fonts/alexandria-arabic-wght-normal.woff2": "fbc8a2cf57fb", "fonts/alexandria-latin-wght-normal.woff2": "a5d4f37ad717", "api.js": "177acd35cd77"};
// التحديث: الملفات اللي ما اتغيرتش بتتنسخ من النسخة القديمة اللي على الموبايل، والمتغير بس هو اللي بينزل من النت
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(CORE);let old=null,oh={};
 for(const k of await caches.keys())if(k.startsWith('atlas-core-')&&k!==CORE){try{const oc=await caches.open(k);const m=await oc.match('__hashes__');if(m){old=oc;oh=await m.json()}}catch(x){}}
 // كل ملف لوحده وبيتجرب 3 مرات – ملف واحد بايظ أو النت قطع ثانية ميوقّعش تجهيز الأبلكيشن كله
 // (الملف اللي مانزلش بيتجاب من النت وقت ما يتطلب، وبيتجرب تاني مع التحديث الجاي)
 const got={};const get1=async f=>{for(let i=0;i<3;i++){try{const r=await fetch(f,{cache:'no-store'});if(r.ok){await c.put(f,r);return true}}catch(x){}await new Promise(z=>setTimeout(z,600*(i+1)))}return false};
 const q=PRECACHE.slice();await Promise.all(Array.from({length:6},async()=>{while(q.length){const f=q.shift();
  if(old&&HASH[f]&&oh[f]===HASH[f]){const m=await old.match(f);if(m){await c.put(f,m);got[f]=HASH[f];continue}}
  if(await get1(f))got[f]=HASH[f]}}));
 const miss=PRECACHE.filter(f=>!(f in got));if(miss.length)await diag('precache','ملفات منزلتش وقت تجهيز الأبلكيشن ('+miss.length+')',{files:miss.slice(0,15)});
 await c.put('__hashes__',new Response(JSON.stringify(got)));
 // النسخة الجديدة بتشتغل على طول (من غير ما تستنى زرار «حدّث») – الصفحة المفتوحة بتعمل reload لوحدها مع controllerchange
 await self.skipWaiting()})())});
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting();if(e.data==='lock')KEY=null});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{const keep=[CORE,DATA,IMG,TILE,FONT,'atlas-diag'];
 for(const k of await caches.keys())if(!keep.includes(k))await caches.delete(k);await self.clients.claim()})())});
const trim=async(name,max)=>{const c=await caches.open(name);const k=await c.keys();for(let i=0;i<k.length-max;i++)await c.delete(k[i])};

// ---------- المفتاح (محفوظ على الموبايل بعد ما تكتب الرقم السري مرة) ----------
let KEY=null;
// 🩺 أعطال الـ Service Worker بتتسجل هنا، والأبلكيشن بيبعتها للوحة الأدمن أول ما يتفتح على نت
async function diag(kind,msg,detail){try{const c=await caches.open('atlas-diag');const ks=await c.keys();if(ks.length>30)return;
 await c.put('d-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),new Response(JSON.stringify({kind,msg,detail:detail||null,at:new Date().toISOString(),sw:VERSION})))}catch(e){}}
function idb(){return new Promise((res,rej)=>{const r=indexedDB.open('atlas-sec',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function getKey(){if(KEY)return KEY;try{const db=await idb();KEY=await new Promise(res=>{const q=db.transaction('k').objectStore('k').get('key');q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null)})}catch(e){KEY=null}return KEY}
async function dropKey(){KEY=null;try{const db=await idb();db.transaction('k','readwrite').objectStore('k').delete('key')}catch(e){}}
const TYPES={js:'application/javascript; charset=utf-8',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',json:'application/json'};
async function dec(resp,url,retried){if(!ENC||!resp||!resp.ok)return resp;const ext=(url.split('?')[0].split('.').pop()||'').toLowerCase();
 const key=await getKey();const isJs=ext==='js';
 const relock=()=>isJs?new Response('location.replace("index.html")',{headers:{'Content-Type':TYPES.js}}):new Response('',{status:403});
 if(!key)return relock();
 try{const b=await resp.arrayBuffer();const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(b,0,12)},key,new Uint8Array(b,12));
  return new Response(pt,{headers:{'Content-Type':TYPES[ext]||'application/octet-stream'}})}
 catch(e){if(!isJs){try{(await caches.open(IMG)).delete(url)}catch(e2){}return new Response('',{status:403})}
  // ملف بيانات بايظ (نزل نص نص أو نسخة قديمة): ننزله من جديد مرة قبل ما نعتبر المفتاح غلط
  if(!retried){try{for(const n of await caches.keys())if(/^atlas-(data|core)/.test(n))await (await caches.open(n)).delete(url.split('?')[0],{ignoreSearch:true});
   const r2=await fetch(url.split('?')[0]+'?r='+Date.now(),{cache:'no-store'});if(r2&&r2.ok)return dec(r2,url,true)}catch(e3){}}
  await diag('relock','فك تشفير ملف بيانات فشل – الأبلكيشن طلب الدخول تاني',{file:url.split('?')[0].split('/').pop()});await dropKey();return relock()}}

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
