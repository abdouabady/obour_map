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
window.BouslaAuth=A;
})();
