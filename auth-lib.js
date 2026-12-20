// ===== بوصلة – تسجيل الدخول والتواصل مع السيرفر (Supabase) =====
// window.BOUSLA_API بيتكتب في api.js وقت البناء. لو مش موجود، الأبلكيشن بيشتغل بالرقم السري القديم.
(function(){
const A={};
A.on=()=>!!(window.BOUSLA_API&&BOUSLA_API.url&&BOUSLA_API.anon);
A.rpc=async(fn,args,ms)=>{const ac=new AbortController();const t=setTimeout(()=>ac.abort(),ms||12000);
 try{const r=await fetch(BOUSLA_API.url.replace(/\/$/,'')+'/rest/v1/rpc/'+fn,{method:'POST',signal:ac.signal,cache:'no-store',
   headers:{'Content-Type':'application/json','apikey':BOUSLA_API.anon,'Authorization':'Bearer '+BOUSLA_API.anon},body:JSON.stringify(args||{})});
  const j=await r.json().catch(()=>null);if(!r.ok)throw new Error((j&&(j.message||j.hint))||('HTTP '+r.status));return j}
 finally{clearTimeout(t)}};
// نوع الموبايل وطريقة الفتح
A.info=async()=>{const ua=navigator.userAgent||'';let model='',os='';
 try{if(navigator.userAgentData&&navigator.userAgentData.getHighEntropyValues){const h=await navigator.userAgentData.getHighEntropyValues(['model','platform','platformVersion']);model=h.model||'';os=(h.platform||'')+(h.platformVersion?' '+h.platformVersion.split('.')[0]:'')}}catch(e){}
 if(!model){const m=ua.match(/Android [\d.]+; ([^;)]+?)(?: Build|\))/);if(m&&m[1]!=='K')model=m[1].trim()}
 if(!os){const m=ua.match(/Android ([\d.]+)/)||ua.match(/iPhone OS (\d+)/);os=m?(/iPhone/.test(ua)?'iOS ':'Android ')+m[1].split(/[._]/)[0]:(/Windows/.test(ua)?'Windows':/Mac/.test(ua)?'Mac':'')}
 if(!model&&/iPhone/.test(ua))model='iPhone';
 const st=window.matchMedia&&matchMedia('(display-mode: standalone)').matches;
 const kind=/; wv\)/.test(ua)?'APK':st?'متسطب من المتصفح':'متصفح';
 const br=(ua.match(/(SamsungBrowser|Edg|OPR|Chrome|Firefox|Version)\/[\d.]+/)||[''])[0].replace('Version','Safari');
 return {model,os,kind,browser:br,app:window.APP_BUILD||'',data:window.DATA_VERSION||''}};
// التخزين: المفتاح في IndexedDB والتوكن جنبه
const idb=()=>new Promise((res,rej)=>{const r=indexedDB.open('atlas-sec',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
A.get=async k=>{const db=await idb();return new Promise(res=>{const q=db.transaction('k').objectStore('k').get(k);q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null)})};
A.put=async(k,v)=>{const db=await idb();return new Promise(res=>{const t=db.transaction('k','readwrite');t.objectStore('k').put(v,k);t.oncomplete=res})};
A.del=async k=>{const db=await idb();return new Promise(res=>{const t=db.transaction('k','readwrite');t.objectStore('k').delete(k);t.oncomplete=res})};
// قفل الأبلكيشن على الموبايل ده: يمسح المفتاح والبيانات المحفوظة
A.wipe=async(blocked)=>{if(blocked)try{localStorage.setItem('bousla_blocked','1')}catch(e){}
 try{await A.del('key');await A.del('token');await A.del('who')}catch(e){}
 try{localStorage.removeItem('bousla_who')}catch(e){}
 try{for(const k of await caches.keys())if(/atlas-(data|img)/.test(k))await caches.delete(k)}catch(e){}
 try{navigator.serviceWorker&&navigator.serviceWorker.controller&&navigator.serviceWorker.controller.postMessage('lock')}catch(e){}};
// ---------- 🩺 تقرير الأعطال: أي حاجة تقع عند زميل بتوصل للوحة الأدمن (مع منع التكرار) ----------
const EQ='bousla_errq';let flushT=0;const seen={};
const qGet=()=>{try{return JSON.parse(localStorage.getItem(EQ)||'[]')}catch(e){return []}};
const qSet=q=>{try{localStorage.setItem(EQ,JSON.stringify(q.slice(-40)))}catch(e){}};
A.report=(kind,msg,detail)=>{try{msg=String(msg||'').slice(0,300);const sig=kind+'|'+msg;const now=Date.now();
 if(seen[sig]&&now-seen[sig]<60000)return;seen[sig]=now;   // نفس العطل في نفس الدقيقة مرة واحدة
 const q=qGet();const ex=q.find(x=>x.kind===kind&&x.msg===msg);if(ex){ex.n=(ex.n||1)+1;ex.detail=detail||ex.detail}else q.push({kind,msg,detail:detail||null,at:new Date().toISOString(),page:location.pathname.split('/').pop()||'index.html'});
 qSet(q);clearTimeout(flushT);flushT=setTimeout(A.flushErrors,3000)}catch(e){}};
// الأعطال اللي الـ Service Worker سجّلها (ملفات منزلتش، فك تشفير فشل) بتتقري من الكاش وتتبعت
async function swDiag(){const out=[];try{if(!window.caches)return out;const c=await caches.open('atlas-diag');for(const k of await c.keys()){try{const r=await c.match(k);out.push(await r.json())}catch(e){}await c.delete(k)}}catch(e){}return out}
let flushing=false;
A.flushErrors=async()=>{if(flushing||!A.on()||!navigator.onLine)return;flushing=true;
 try{const q=qGet().concat(await swDiag());if(!q.length)return;
  const tok=await A.get('token').catch(()=>null);const info=await A.info().catch(()=>({}));
  const r=await A.rpc('app_error_report',{p_token:tok||'',p_items:q.slice(0,20),p_info:info},10000);
  if(r&&r.ok)qSet(qGet().filter(x=>!q.slice(0,20).some(y=>y.kind===x.kind&&y.msg===x.msg)));else qSet(q)}catch(e){}finally{flushing=false}};
window.addEventListener('error',e=>{if(!e||!e.message)return;if(/ResizeObserver loop|Script error\.?$/.test(e.message))return;
 A.report('js',e.message,{src:String(e.filename||'').split('/').pop()+':'+(e.lineno||0)+':'+(e.colno||0),stack:String(e.error&&e.error.stack||'').slice(0,600)})});
window.addEventListener('unhandledrejection',e=>{const r=e&&e.reason;const m=r&&(r.message||String(r))||'';if(!m||/AbortError|aborted|Failed to fetch|NetworkError|Load failed/.test(m))return;
 A.report('js','Promise: '+m,{stack:String(r&&r.stack||'').slice(0,600)})});
window.addEventListener('online',()=>A.flushErrors());setTimeout(()=>A.flushErrors(),8000);
window.BouslaAuth=A;
})();
