// 29-web-app.js — بوصلة 2.2: نسخة الويب (لابتوب/كمبيوتر)
// لو الشاشة عريضة ومش لمس: الأبلكيشن بيفتح بشكل الويب (لوحة جانبية + خريطة كبيرة) بدل شكل الموبايل.
// طبقة الموبايل (30-mobile-app.js) بتقف لوحدها لما تلاقي BOUSLA_WIDE.
(function(){
let force='';try{force=new URLSearchParams(location.search).get('view')||localStorage.getItem('bousla_view')||''}catch(e){}
const wide=force==='web'?true:force==='mob'?false:(window.innerWidth>=1024&&!(window.matchMedia&&matchMedia('(pointer:coarse)').matches));
window.BOUSLA_WIDE=wide;if(!wide)return;
const B=document.body;B.classList.add('web');
const esc2=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// 1) مفيش تعديل في الويب
try{edit=false}catch(e){}
['bEdit','bAdd','bExport','bBackup','fImport'].forEach(id=>{const e=document.getElementById(id);if(e){e.disabled=true;const l=e.closest('label')||e;l.style.display='none'}});
// 2) اسم ورقم المستخدم في عرض السعر والواتساب
function profGet(){let p=null;try{p=JSON.parse(localStorage.getItem('bousla_profile')||'null')}catch(e){}
 if(!p){let w={};try{w=JSON.parse(localStorage.getItem('bousla_who')||'{}')}catch(e){}p={name:w.name||w.n||'',phone:w.p||w.phone||'',company:''}}return p}
function profApply(){const p=profGet();try{window.BROKER_NAME=p.name||'';window.BROKER_TEL=p.phone||''}catch(e){}const b=document.getElementById('qBroker');if(b)b.value=[p.name,p.company,p.phone].filter(Boolean).join(' – ')}
profApply();
// 3) الحساب: لو اتقفل يقفل الأبلكيشن · المفتاح اتغير · المفضلة على السيرفر
(function(){const A=window.BouslaAuth;if(!A||!A.on())return;let last=0;
 async function ping(){if(!navigator.onLine||Date.now()-last<5*60*1000)return;last=Date.now();
  try{const tok=await A.get('token');if(!tok){location.replace('index.html?lock=1');return}
   const r=await A.rpc('app_ping',{p_token:tok,p_info:await A.info()},10000);
   if(r&&r.ok===false&&(r.err==='blocked'||r.err==='unknown')){if((await A.get('token'))!==tok)return;/* اتبعت طلب دخول جديد في النص – متمسحوش */if(r.err==='blocked'){await A.wipe(true);location.replace('index.html?lock=1&blocked=1')}else{try{A.report&&A.report('auth','السيرفر مش لاقي الموبايل ده وهو فاتح الأبلكيشن',{})}catch(e){}await A.wipe(false);location.replace('index.html?lock=1&gone=1')}return}
   if(r&&r.ok){try{if(r.code)localStorage.setItem('bousla_code',String(r.code));const w=JSON.parse(localStorage.getItem('bousla_who')||'{}');w.name=r.name||w.name;w.phone=r.phone||w.p;localStorage.setItem('bousla_who',JSON.stringify(w))}catch(e){}profApply();if(window.bouslaFavSync)bouslaFavSync()}}catch(e){}}
 setTimeout(ping,1500);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')ping()});
 if(typeof favSave==='function'&&typeof favAll==='function'){let pulling=false,pushT=0;const DIRTY='bousla_fav_dirty';
  async function push(){clearTimeout(pushT);if(!navigator.onLine)return;try{const tok=await A.get('token');if(!tok)return;const r=window.bouslaFavMerge?await bouslaFavMerge(tok):await A.rpc('app_fav_set',{p_token:tok,p_favs:favAll()},10000);if(r&&r.ok)localStorage.removeItem(DIRTY)}catch(e){}}
  const _fs=favSave;favSave=function(a){_fs(a);if(pulling)return;try{localStorage.setItem(DIRTY,'1')}catch(e){}clearTimeout(pushT);pushT=setTimeout(push,1500)};
  window.bouslaFavSync=async function(){if(!navigator.onLine)return;try{const tok=await A.get('token');if(!tok)return;if(localStorage.getItem(DIRTY)==='1'){await push();return}
   const r=await A.rpc('app_fav_get',{p_token:tok},10000);if(!r||!r.ok)return;try{localStorage.setItem('bousla_fav_base',JSON.stringify(r.favs||[]))}catch(e){}if(r.favs==null){if(favAll().length)await push();return}
   if(JSON.stringify(r.favs)!==JSON.stringify(favAll())){pulling=true;try{favSave(r.favs)}finally{pulling=false}try{if(typeof favBtnCount==='function')favBtnCount()}catch(e){}}}catch(e){}}}
 if(window.crypto&&crypto.subtle){const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  async function chk(){if(!navigator.onLine)return;try{const key=await A.get('key');if(!key||!(await A.get('token')))return;const C=await (await fetch('crypt.json?t='+Date.now(),{cache:'no-store'})).json();if(!C||!C.check)return;
   try{const c=b64(C.check);const pt=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:c.slice(0,12)},key,c.slice(12)));if(pt==='atlas-ok')return}catch(e){}
   await A.del('key');location.replace('index.html')}catch(e){}}
  setTimeout(chk,2500)}})();
// 4) التحديث التلقائي
(function(){const bar=document.createElement('div');bar.id='wUpd';bar.innerHTML='<span id="wUpdT">في نسخة جديدة</span><button type="button" id="wUpdB">حدّث</button>';document.body.appendChild(bar);
 let reg=null;const show=t=>{document.getElementById('wUpdT').textContent=t;bar.classList.add('open')};
 document.getElementById('wUpdB').onclick=()=>{bar.classList.remove('open');if(reg&&reg.waiting)reg.waiting.postMessage('skip');else location.reload()};
 async function chk(){if(!navigator.onLine)return;try{if(reg)await reg.update()}catch(e){}try{const t=await (await fetch('data/projects.js?v='+Date.now(),{cache:'no-store'})).text();const m=t.match(/DATA_VERSION\s*=\s*["']([^"']+)/);if(m&&m[1]!==(window.DATA_VERSION||''))show('في بيانات جديدة – حدّث علشان تظهر')}catch(e){}}
 if('serviceWorker' in navigator&&location.protocol!=='file:'){navigator.serviceWorker.register('sw.js').then(r=>{reg=r;if(r.waiting&&navigator.serviceWorker.controller)show('في نسخة جديدة من الأبلكيشن');r.addEventListener('updatefound',()=>{const w=r.installing;if(w)w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)show('في نسخة جديدة من الأبلكيشن')})});setTimeout(chk,4000)}).catch(()=>{});
  let rl=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(rl)return;rl=true;location.reload()})}
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')chk()})})();
// 5) زرار «شكل الموبايل» للي عايز يجرب
(function(){const t=document.querySelector('#side header .tools');if(!t)return;const b=document.createElement('button');b.className='light';b.textContent='📱 شكل الموبايل';b.title='افتح الأبلكيشن بشكل الموبايل على الجهاز ده';
 b.onclick=()=>{try{localStorage.setItem('bousla_view','mob')}catch(e){}location.reload()};t.appendChild(b)})();
window.bouslaWebView=()=>{try{localStorage.setItem('bousla_view','web')}catch(e){}location.reload()};
const st=document.createElement('style');st.textContent=`#wUpd{position:fixed;bottom:18px;left:18px;z-index:3000;background:#0f172a;color:#fff;border-radius:14px;padding:10px 14px;display:none;gap:10px;align-items:center;box-shadow:0 10px 30px rgba(0,0,0,.3)}#wUpd.open{display:flex}#wUpd button{background:#22c55e;color:#04210f;border:0;border-radius:10px;padding:6px 12px;font:inherit;font-weight:700;cursor:pointer}`;document.head.appendChild(st);
})();
