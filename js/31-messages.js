// 31-messages.js — بوصلة: «📢 رسايل الأدمن» + «🔔 إشعارات على الموبايل» (Web Push)
// شغال في شكل الموبايل وشكل الويب. الرسالة بتظهر جوه الأبلكيشن لأي حد مشافهاش،
// واللي فاعل الإشعارات بيوصله إشعار حتى والأبلكيشن مقفول.
(function(){
const A=window.BouslaAuth;if(!A||!A.on())return;
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const T=(m)=>{try{if(typeof toast==='function')return toast(m)}catch(e){}};
const UA=navigator.userAgent||'';
const IOS=/iPhone|iPad|iPod/.test(UA)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const STANDALONE=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
const APK=/; wv\)/.test(UA)||!!window.Capacitor;
const CAN=('serviceWorker' in navigator)&&('PushManager' in window)&&('Notification' in window)&&!APK&&(!IOS||STANDALONE);

const nz=s=>String(s||'').toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[\s\-_.]+/g,'');
function findP(q){const P=((typeof DB!=='undefined'?DB:window.DB)||{}).projects||[];if(P.some(p=>p.id===q))return q;const n=nz(q);if(!n)return null;
 const ex=P.find(p=>nz(p.name_ar)===n||nz(p.name_en)===n);if(ex)return ex.id;const inc=P.find(p=>nz(p.name_ar).includes(n)||nz(p.name_en).includes(n)||(nz(p.name_ar)&&n.includes(nz(p.name_ar))));return inc?inc.id:null}
// ---------- فتح لينك الرسالة: p:<مشروع> · go:map|fav|quote|best · https://… ----------
function openUrl(u){if(!u)return;u=String(u).trim();
 try{const L=document.getElementById('landing');
  if(/^p:/.test(u)){const id=findP(u.slice(2));if(!id){T('المشروع ده مش لاقيه في الأبلكيشن');return}if(L)L.style.display='none';if(typeof openProject==='function')openProject(id,true);return}
  if(/^go:/.test(u)){const g=u.slice(3);if(L)L.style.display='none';
   if(g==='quote'&&typeof openQuote==='function')openQuote();else if(g==='map'&&typeof setMap==='function')setMap(true);
   else if(g==='fav'&&typeof favOpen==='function')favOpen();else if(g==='best'&&typeof bestOpenTab==='function')bestOpenTab();
   else if(g==='alerts'&&typeof ntOpen==='function')ntOpen();return}
  if(/^https:\/\//.test(u))window.open(u,'_blank','noopener')}catch(e){}}

// ---------- الرسايل جوه الأبلكيشن ----------
let Q=[],busy=false,last=0;
const css=document.createElement('style');css.textContent=`
#bmMsg{position:fixed;inset:0;z-index:7000;background:rgba(2,6,23,.55);display:none;align-items:center;justify-content:center;padding:20px}
#bmMsg .bx{width:100%;max-width:420px;background:var(--s1,#fff);color:var(--tx,#0f172a);border-radius:22px;padding:22px 20px 18px;box-shadow:0 30px 80px rgba(0,0,0,.35);text-align:right;animation:bmIn .25s ease}
@keyframes bmIn{from{transform:translateY(18px);opacity:0}to{transform:none;opacity:1}}
#bmMsg .hd{display:flex;align-items:center;gap:10px;margin-bottom:10px}#bmMsg .hd i{font-style:normal;font-size:26px}
#bmMsg h3{margin:0;font-size:19px;line-height:1.4;flex:1}#bmMsg .n{font-size:12px;color:var(--mt,#64748b);white-space:nowrap}
#bmMsg .bd{font-size:15.5px;line-height:1.8;white-space:pre-wrap;color:var(--tx2,#334155);max-height:50vh;overflow:auto}
#bmMsg .ft{display:flex;gap:8px;margin-top:16px}#bmMsg .ft button{flex:1;height:46px;border-radius:14px;border:1px solid var(--ln,#cbd5e1);background:transparent;font:inherit;font-weight:800;font-size:15px;color:inherit;cursor:pointer}
#bmMsg .ft .go{background:#0f2a4a;color:#fff;border-color:#0f2a4a}
#bmPush{position:fixed;left:12px;right:12px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:6500;max-width:440px;margin:auto;background:#0f2a4a;color:#fff;border-radius:18px;padding:14px 16px;box-shadow:0 14px 40px rgba(0,0,0,.3);display:none;font-size:14.5px;line-height:1.6}
#bmPush b{display:block;font-size:16px;margin-bottom:2px}#bmPush .r{display:flex;gap:8px;margin-top:10px}
#bmPush button{flex:1;height:40px;border-radius:12px;border:0;font:inherit;font-weight:800;cursor:pointer}#bmPush .y{background:#fbbf24;color:#0f172a}#bmPush .n{background:rgba(255,255,255,.14);color:#fff}
body.wide #bmPush{bottom:20px;left:auto;right:20px}`;document.head.appendChild(css);
const box=document.createElement('div');box.id='bmMsg';box.innerHTML='<div class="bx"><div class="hd"><i>📢</i><h3></h3><span class="n"></span></div><div class="bd"></div><div class="ft"></div></div>';document.body.appendChild(box);
function show(){if(!Q.length){box.style.display='none';busy=false;return}busy=true;const m=Q[0];
 box.querySelector('h3').textContent=m.title||'رسالة';box.querySelector('.bd').textContent=m.body||'';box.querySelector('.bd').style.display=m.body?'':'none';
 box.querySelector('.n').textContent=Q.length>1?('1 من '+Q.length):'';
 box.querySelector('.ft').innerHTML=(m.url?'<button type="button" class="go">افتح</button>':'')+'<button type="button" class="ok">'+(Q.length>1?'التالية':'تمام')+'</button>';
 box.style.display='flex'}
async function seen(id){try{const tok=await A.get('token');if(tok)await A.rpc('app_msg_seen',{p_token:tok,p_id:+id},8000)}catch(e){}}
box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const m=Q.shift();if(!m)return;seen(m.id);
 if(b.classList.contains('go')){Q=[];box.style.display='none';busy=false;openUrl(m.url);return}show()});
async function inbox(force){if(!navigator.onLine||busy)return;if(!force&&Date.now()-last<90000)return;last=Date.now();
 try{const tok=await A.get('token');if(!tok)return;const r=await A.rpc('app_inbox',{p_token:tok},10000);if(!r||!r.ok)return;
  const have=new Set(Q.map(x=>x.id));(r.msgs||[]).forEach(m=>{if(!have.has(m.id)&&!DONE.has(String(m.id)))Q.push(m)});if(Q.length)show()}catch(e){}}
const DONE=new Set();

// فتح من الإشعار: app.html?open=…&msg=…  أو رسالة من الـ Service Worker والأبلكيشن مفتوح
(function(){let p;try{p=new URLSearchParams(location.search)}catch(e){return}const u=p.get('open'),id=p.get('msg');
 if(id){DONE.add(id);seen(id)}if(u)setTimeout(()=>openUrl(u),900);
 if(u||id)try{history.replaceState(history.state,'',location.pathname)}catch(e){}})();
if(navigator.serviceWorker)navigator.serviceWorker.addEventListener('message',e=>{const d=e.data||{};if(d.type!=='bm-open')return;
 if(d.id){DONE.add(String(d.id));Q=Q.filter(x=>String(x.id)!==String(d.id));seen(d.id);if(!Q.length){box.style.display='none';busy=false}}openUrl(d.url)});

// ---------- الإشعارات (Web Push) ----------
const b64u=s=>{const p='='.repeat((4-s.length%4)%4);const r=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(r,c=>c.charCodeAt(0))};
async function reg(){return navigator.serviceWorker.ready}
async function curSub(){try{return await (await reg()).pushManager.getSubscription()}catch(e){return null}}
async function serverKey(){try{const r=await A.rpc('app_push_key',{},8000);return r&&r.ok?r.key:null}catch(e){return null}}
async function send(sub){const tok=await A.get('token');if(!tok)return false;const r=await A.rpc('app_push_sub',{p_token:tok,p_sub:sub.toJSON(),p_ua:UA.slice(0,200)},10000);return !!(r&&r.ok)}
async function enable(){
 if(!CAN){T(IOS&&!STANDALONE?'على الآيفون: ضيف الأبلكيشن للشاشة الرئيسية من Safari الأول':'الجهاز ده مش بيدعم الإشعارات');return false}
 if(!navigator.onLine){T('محتاج نت');return false}
 const key=await serverKey();if(!key){T('الإشعارات لسه بتتجهز – جرب كمان شوية');return false}
 let perm=Notification.permission;if(perm==='default')perm=await Notification.requestPermission();
 if(perm!=='granted'){T(perm==='denied'?'الإشعارات مقفولة من إعدادات المتصفح/الموبايل':'اتلغت');return false}
 try{const r=await reg();let s=await r.pushManager.getSubscription();
  if(s){const k=s.options&&s.options.applicationServerKey;const same=k&&btoa(String.fromCharCode(...new Uint8Array(k))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')===key;if(!same){await s.unsubscribe();s=null}}
  if(!s)s=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(key)});
  if(await send(s)){try{localStorage.setItem('bousla_push','on')}catch(e){}hidePrompt();T('الإشعارات اتفعلت 🔔');refreshRow();return true}
 }catch(e){T('مقدرتش أفعّل الإشعارات')}return false}
async function disable(){try{const s=await curSub();if(s){const tok=await A.get('token');try{if(tok)await A.rpc('app_push_unsub',{p_token:tok,p_endpoint:s.endpoint},8000)}catch(e){}await s.unsubscribe()}
 localStorage.setItem('bousla_push','off');T('الإشعارات اتقفلت');refreshRow()}catch(e){}}
async function state(){if(!CAN)return IOS&&!STANDALONE?'ios-browser':'no';if(Notification.permission==='denied')return 'denied';return (await curSub())?'on':'off'}
window.bouslaPush={state,enable,disable,toggle:async()=>((await state())==='on'?disable():enable())};

// صف «🔔 الإشعارات» في «المزيد» (شكل الموبايل) + زرار في شكل الويب
const LBL={on:['🔔','الإشعارات شغالة','دوس عشان تقفلها'],off:['🔕','فعّل الإشعارات','يوصلك أي عرض أو رسالة مهمة حتى والأبلكيشن مقفول'],
 denied:['🔕','الإشعارات مقفولة','افتحها من إعدادات المتصفح أو الموبايل'],'ios-browser':['🔕','الإشعارات','على الآيفون: ضيف الأبلكيشن للشاشة الرئيسية من Safari الأول'],no:['🔕','الإشعارات','الجهاز ده مش بيدعمها']};
async function refreshRow(){const st=await state();const l=LBL[st]||LBL.no;
 document.querySelectorAll('[data-m="push"]').forEach(r=>{r.innerHTML=`<span class="ic">${l[0]}</span><span>${l[1]}<small>${l[2]}</small></span>`});
 const w=document.getElementById('bPush');if(w)w.textContent=l[0]+' '+(st==='on'?'الإشعارات شغالة':'فعّل الإشعارات')}
window.bouslaPushRow=refreshRow;
document.addEventListener('click',e=>{const r=e.target.closest('[data-m="push"],#bPush');if(!r)return;e.preventDefault();e.stopPropagation();window.bouslaPush.toggle()},true);
(function(){const t=document.querySelector('#side header .tools');if(!t||!CAN)return;const b=document.createElement('button');b.id='bPush';b.className='light';b.type='button';t.appendChild(b);refreshRow()})();
new MutationObserver(()=>{const r=document.querySelector('[data-m="push"]:not([data-ok])');if(r){r.dataset.ok=1;refreshRow()}}).observe(document.body,{childList:true,subtree:true});

// كارت صغير مرة كل أسبوع لحد ما الزميل يفعّل أو يرفض
const pr=document.createElement('div');pr.id='bmPush';pr.innerHTML='<b>🔔 فعّل الإشعارات</b>يوصلك أي عرض جديد أو رسالة مهمة أول بأول، حتى والأبلكيشن مقفول.<div class="r"><button type="button" class="y">فعّل</button><button type="button" class="n">بعدين</button></div>';document.body.appendChild(pr);
function hidePrompt(){pr.style.display='none'}
pr.querySelector('.y').onclick=()=>{hidePrompt();enable()};
pr.querySelector('.n').onclick=()=>{hidePrompt();try{localStorage.setItem('bousla_push_later',String(Date.now()))}catch(e){}};
async function maybePrompt(){if(!CAN||busy||Notification.permission!=='default')return;let t=0;try{t=+localStorage.getItem('bousla_push_later')||0}catch(e){}
 if(Date.now()-t<7*864e5)return;if(localStorage.getItem('bousla_push')==='off')return;pr.style.display='block'}

// اشتراك موجود؟ نجدده على السيرفر (لو الموبايل غيّر العنوان أو المفتاح اتغير)
async function keepAlive(){if(!CAN||Notification.permission!=='granted'||!navigator.onLine)return;try{const s=await curSub();
 if(s){const key=await serverKey();const k=s.options&&s.options.applicationServerKey;const kk=k&&btoa(String.fromCharCode(...new Uint8Array(k))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  if(key&&kk&&kk!==key){await enable();return}await send(s)}else if(localStorage.getItem('bousla_push')==='on')await enable()}catch(e){}}

// ---------- 🤖 ملخص أوتوماتيك لكل تحديث داتا ← مسودة عند الأدمن (هو اللي بيوافق قبل ما تتبعت) ----------
function autoCompose(list){const nm=id=>{const P=((typeof DB!=='undefined'?DB:window.DB)||{}).projects||[];const p=P.find(x=>x.id===id);return p?p.name_ar:''};
 const G={};list.forEach(c=>{if(!c||c.k==='fix'||c.k==='info'||!c.pid)return;(G[c.k]=G[c.k]||[]).push(c)});
 const names=a=>{const u=[...new Set(a.map(c=>nm(c.pid)).filter(Boolean))];return u.length>3?u.slice(0,3).join('، ')+' و'+(u.length-3)+' غيرهم':u.join(' و')};
 const L=[];let title='';
 if(G.proj){L.push('🆕 مشاريع جديدة: '+names(G.proj));if(!title)title=G.proj.length===1?'🆕 مشروع جديد: '+names(G.proj):'🆕 '+new Set(G.proj.map(c=>c.pid)).size+' مشاريع جديدة'}
 if(G.down){L.push('📉 أسعار نزلت: '+names(G.down));if(!title)title='📉 أسعار نزلت في '+names(G.down)}
 if(G.offer){L.push('🎁 عروض جديدة: '+names(G.offer));if(!title)title='🎁 عرض جديد في '+names(G.offer)}
 if(G.unit){const np=new Set(G.unit.map(c=>c.pid)).size;L.push('🏠 '+G.unit.length+' وحدة جديدة في '+(np===1?names(G.unit):np+' مشاريع'));if(!title)title='🏠 '+G.unit.length+' وحدة جديدة في بوصلة'}
 if(G.up){L.push('📈 أسعار زادت: '+names(G.up));if(!title)title='📈 تحديث أسعار في '+names(G.up)}
 if(!L.length)return null;return {title:title.slice(0,120),body:L.join('\n')+'\n\nافتح «التنبيهات» للتفاصيل 👇'}}
async function autoDraft(){try{const C=window.CHANGES||[];if(!C.length||!navigator.onLine)return;const mx=Math.max(0,...C.map(c=>+c.seq||0));if(!mx)return;
 if((+localStorage.getItem('bousla_auto_seq')||0)>=mx)return;
 const r=await A.rpc('app_auto_seq',{},8000);if(!r||!r.ok)return;const from=r.seq==null?mx-1:+r.seq;
 if(from>=mx){localStorage.setItem('bousla_auto_seq',String(mx));return}
 const msg=autoCompose(C.filter(c=>(+c.seq||0)>Math.max(from,mx-3)));   // آخر 3 تحديثات بالكتير
 const tok=await A.get('token');if(!tok)return;
 if(msg){const x=await A.rpc('app_auto_draft',{p_token:tok,p_seq:mx,p_title:msg.title,p_body:msg.body,p_url:'go:alerts'},10000);if(!x||!x.ok)return}
 localStorage.setItem('bousla_auto_seq',String(mx))}catch(e){}}
setTimeout(autoDraft,12000);
setTimeout(()=>inbox(true),2500);setTimeout(keepAlive,6000);setTimeout(maybePrompt,9000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')setTimeout(()=>inbox(false),700)});
window.addEventListener('online',()=>inbox(true));
})();

// ===== 🕘 الهيستوري + 📤 العروض اللي اتبعتت + ⭐ دمج المفضلة – كله على الحساب =====
// آخر اللي اتفتح بيتسجل على السيرفر لكل رقم وبيرجع على أي موبايل/كمبيوتر بنفس الرقم، وعبده بيشوفه في لوحة الأدمن.
(function(){const A=window.BouslaAuth;if(!A||!A.on||!A.on())return;
 const QK='bousla_histq',RK='bousla_recent2',SK='bousla_sent',BK='bousla_fav_base';
 const J=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch(e){return d}};
 const S=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
 let fT=0,busy=false;
 function add(it){const a=J(QK,[]);a.push(it);S(QK,a.slice(-200));clearTimeout(fT);fT=setTimeout(flush,15000)}
 async function flush(){clearTimeout(fT);if(busy){fT=setTimeout(flush,1500);return}if(!navigator.onLine)return;const a=J(QK,[]);if(!a.length)return;busy=true;
  try{const tok=await A.get('token');if(!tok)return;const part=a.slice(0,50);const r=await A.rpc('app_hist_push',{p_token:tok,p_items:part},10000);
   if(r&&r.ok){const rest=J(QK,[]).slice(part.length);S(QK,rest);if(rest.length)fT=setTimeout(flush,1000)}}catch(e){}finally{busy=false}}
 // من «آخر اللي فتحته» (39-desktop-ui.js)
 window.bouslaRecHook=it=>{if(it&&it.id)add(Object.assign({},it,{ts:it.ts||Date.now()}))};
 // عرض اتبعت لعميل (41-client-offer.js)
 window.bouslaSent=function(info){if(!info||!info.id)return;const it=Object.assign({t:'send',ts:Date.now()},info);
  const s=J(SK,[]);s.unshift({id:it.id,ts:it.ts,ch:it.ch||'',plan:it.plan||''});S(SK,s.slice(0,150));add(it);flush()};
 window.bouslaSentOf=id=>J(SK,[]).filter(x=>x.id===id);
 // من السيرفر: ندمج اللي اتفتح من أجهزة تانية
 async function pull(){if(!navigator.onLine)return;try{const tok=await A.get('token');if(!tok)return;const r=await A.rpc('app_hist_get',{p_token:tok},10000);if(!r||!r.ok)return;
   const M=new Map();const put=x=>{const k=x.t+'|'+x.id,o=M.get(k);if(!o||(+x.ts||0)>(+o.ts||0))M.set(k,x)};
   J(RK,[]).forEach(put);(r.views||[]).forEach(v=>put(Object.assign({},v.item||{},{t:v.t,id:v.id,ts:+v.ts})));
   S(RK,[...M.values()].sort((a,b)=>(+b.ts||0)-(+a.ts||0)).slice(0,10));
   const SM=new Map();J(SK,[]).forEach(x=>SM.set(x.id+'|'+x.ts,x));(r.sends||[]).forEach(v=>{const it=v.item||{};const k=v.id+'|'+v.ts;if(!SM.has(k))SM.set(k,{id:v.id,ts:+v.ts,ch:it.ch||'',plan:it.plan||''})});
   S(SK,[...SM.values()].sort((a,b)=>b.ts-a.ts).slice(0,150))}catch(e){}}
 // ⭐ المفضلة: نبعت اللي اتضاف واللي اتشال بس، والسيرفر يدمج (موبايلين مع بعض مبيمسحوش بعض)
 window.bouslaFavMerge=async function(tok){if(typeof favAll!=='function')return null;const base=J(BK,null),loc=favAll();
  const bm=new Map((base||[]).map(f=>[f.id,JSON.stringify(f)])),lids=new Set(loc.map(f=>f.id));
  const add=loc.filter(f=>bm.get(f.id)!==JSON.stringify(f)),del=base?base.filter(f=>!lids.has(f.id)).map(f=>f.id):[];
  const r=await A.rpc('app_fav_merge',{p_token:tok,p_add:add,p_del:del},10000);if(!r||!r.ok)return r;
  S(BK,r.favs);if(JSON.stringify(favAll())!==JSON.stringify(loc))return {ok:false};   // اتغيرت تاني وهي بتتبعت ← تتبعت الجاية
  try{localStorage.setItem(typeof FAV_KEY!=='undefined'?FAV_KEY:'atlas_favs',JSON.stringify(r.favs))}catch(e){}
  try{if(typeof favBtnCount==='function')favBtnCount()}catch(e){}try{const t=document.getElementById('favTab');if(t&&t.offsetParent&&typeof favTabRender==='function')favTabRender()}catch(e){}
  return {ok:true}};
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flush();else pull()});
 window.addEventListener('online',()=>{flush();pull()});window.addEventListener('pagehide',()=>flush());
 setTimeout(()=>{flush();pull()},4000)})();
