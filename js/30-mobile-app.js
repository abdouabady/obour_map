// ===== أطلس المشاريع – طبقة أبلكيشن الموبايل (PWA) =====
// بتتحمّل قبل 99-boot.js في نسخة الموبايل بس. بتعيد ترتيب الواجهة للموبايل وبتستخدم نفس دوال الأطلس من غير ما تغيّرها.
(function(){
if(window.BOUSLA_WIDE)return; // شاشة عريضة = شكل الويب (29-web-app.js)
const B=document.body;B.classList.add('mob');
const vis=id=>{const el=document.getElementById(id);return !!el&&getComputedStyle(el).display!=='none'};
const H=(tag,attrs,html)=>{const e=document.createElement(tag);for(const k in attrs||{})e.setAttribute(k,attrs[k]);if(html!=null)e.innerHTML=html;return e};
const vib=()=>{try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}};

// ---------- 1) وضع التعديل مقفول في الموبايل ----------
try{edit=false}catch(e){}
['bEdit','bAdd','bExport','bBackup','fImport'].forEach(id=>{const e=document.getElementById(id);if(e)e.disabled=true});

// ---------- 2) الشريط اللي فوق: زرار الفلاتر جنب البحث ----------
const hdr=document.querySelector('#side header');
const fBtn=H('button',{type:'button',class:'mfbtn',id:'mFiltBtn','aria-label':'الفلاتر'},'⚙<i id="mFn"></i>');
hdr.appendChild(fBtn);

// صف المناطق يطلع برّه الفلاتر (سطر واحد بيتسحب)
const chips=document.getElementById('areaChips');
if(chips){const box=H('div',{id:'mChips'});const vbar=document.getElementById('vbar')||document.getElementById('list');vbar.parentNode.insertBefore(box,vbar);box.appendChild(chips);chips.style.display='contents'}

// ---------- 3) الشيتات ----------
function sheet(id,title){const s=H('div',{class:'mSheet',id},`<div class="bd"></div><div class="pn"><div class="grab"></div><h3><span>${title}</span><button type="button" class="light use" data-sx>✕</button></h3><div class="body"></div></div>`);
 document.body.appendChild(s);s.querySelector('.bd').onclick=()=>closeSheet(s);s.querySelector('[data-sx]').onclick=()=>closeSheet(s);
 // سحب الشيت لتحت يقفله
 const pn=s.querySelector('.pn');let y0=null,dy=0;
 pn.addEventListener('touchstart',e=>{if(pn.scrollTop>0){y0=null;return}y0=e.touches[0].clientY;dy=0;pn.style.transition='none'},{passive:true});
 pn.addEventListener('touchmove',e=>{if(y0==null)return;dy=Math.max(0,e.touches[0].clientY-y0);if(dy>0)pn.style.transform=`translateY(${dy}px)`},{passive:true});
 pn.addEventListener('touchend',()=>{pn.style.transition='';pn.style.transform='';if(y0!=null&&dy>90)closeSheet(s);y0=null});
 return s}
function openSheet(s){vib();s.classList.add('open');requestAnimationFrame(()=>requestAnimationFrame(()=>s.classList.add('show')));navSync()}
function closeSheet(s){if(!s.classList.contains('open'))return;s.classList.remove('show');setTimeout(()=>{s.classList.remove('open');if(s.id==='mThSheet'){const p=document.getElementById('thPop');if(p){p.classList.remove('inSheet');p.style.display='none';document.body.appendChild(p)}}navSync()},230)}
const openSheets=()=>[...document.querySelectorAll('.mSheet.open')];

// شيت الفلاتر: نفس خانات الفلاتر الأصلية بتتنقل جوه (الأحداث بتفضل شغالة)
const fS=sheet('fSheet','⚙ الفلاتر والترتيب');
const filters=document.querySelector('#side .filters');if(filters)fS.querySelector('.body').appendChild(filters);
fS.querySelector('.pn').insertAdjacentHTML('beforeend','<div class="sbtns"><button type="button" class="light" id="mFClr">مسح الكل</button><button type="button" class="on" id="mFOk">اعرض النتايج</button></div>');
fBtn.onclick=()=>{goList();openSheet(fS)};
fS.querySelector('#mFOk').onclick=()=>{closeSheet(fS);try{refresh()}catch(e){}};
fS.querySelector('#mFClr').onclick=()=>{const keep=document.getElementById('landing');try{goHome()}catch(e){}if(keep)keep.style.display='none';closeSheet(fS);refresh()};
// عدد الفلاتر الشغالة على الزرار
setInterval(()=>{const n=(document.getElementById('vFn')||{}).textContent||'';const m=document.getElementById('mFn');if(m&&m.textContent!==n)m.textContent=n},700);

// شيت «المزيد»
const mS=sheet('mMore','المزيد');
function lockLbl(){try{const w=JSON.parse(localStorage.getItem('bousla_who')||'null');return w&&w.name?'تسجيل خروج ('+esc(w.name)+')':'اقفل الأطلس على الموبايل ده'}catch(e){return 'اقفل الأطلس على الموبايل ده'}}
function moreDraw(){const nf=(typeof favAll==='function')?favAll().length:0;const nc=typeof cmpSet!=='undefined'?cmpSet.size:0;
 const v=window.DATA_VERSION||'';const vt=v.replace(/^(\d{4})-(\d\d)-(\d\d)_?(\d\d)?(\d\d)?.*/,(m,y,mo,d,h,mi)=>`${d}/${mo}/${y}`+(h?` – ${h}:${mi}`:''));
 mS.querySelector('.body').innerHTML=`
 <button type="button" class="mrow" data-m="quote"><span class="ic">💰</span><span>عرض سعر<small>حاسبة المقدم والأقساط ورسالة الواتساب</small></span></button>
 <button type="button" class="mrow" data-m="fav"><span class="ic">⭐</span><span>المفضلة<small>${nf?nf+' وحدة محفوظة':'دوس ☆ جنب أي شقة علشان تحفظها'}</small></span></button>
 <button type="button" class="mrow" data-m="cmp"><span class="ic">⚖️</span><span>المقارنة<small>${nc>=2?'اعرض مقارنة '+nc+' مشاريع':nc?'مشروع واحد في المقارنة – ضيف كمان واحد':'دوس «+ أضف للمقارنة» في صفحة أي مشروع'}</small></span></button>
 <button type="button" class="mrow" data-m="dev"><span class="ic">🏢</span><span>المطورين<small>كل المطورين ومشاريعهم</small></span></button>
 <button type="button" class="mrow" data-m="me"><span class="ic">👤</span><span>بياناتي في الرسايل<small>${esc(profLine()||'اسمك ورقمك اللي بيظهروا في عرض السعر والواتساب')}</small></span></button>
 <button type="button" class="mrow" data-m="push"><span class="ic">🔔</span><span>الإشعارات<small>يوصلك أي عرض أو رسالة مهمة</small></span></button>
 <button type="button" class="mrow" data-m="vis"><span class="ic">👁</span><span>المشاريع على الخريطة<small>اختار اللي يظهر على الخريطة</small></span></button>
 <button type="button" class="mrow${(typeof present!=='undefined'&&!present)?' on':''}" data-m="int"><span class="ic">🔒</span><span>البيانات الداخلية<small>العمولات والملاحظات – اقفلها قدام العميل</small></span><span class="sw"></span></button>
 <button type="button" class="mrow" data-m="theme"><span class="ic">🎨</span><span>الشكل والألوان<small>مودرن · داكن · كلاسيك</small></span></button>
 <button type="button" class="mrow" data-m="off"><span class="ic">⬇️</span><span>نزّل كل الصور للاستخدام من غير نت<small id="mOffTxt">مرة واحدة على الواي فاي</small></span></button>
 ${window.ATLAS_ENC?'<button type="button" class="mrow" data-m="lock"><span class="ic">🔐</span><span>'+lockLbl()+'<small>هيطلب الرقم السري تاني – لو هتسلّم الموبايل لحد</small></span></button>':''}
 <button type="button" class="mrow" data-m="upd"><span class="ic">🔄</span><span>تحديث البيانات دلوقتي<small>آخر بيانات عندك: ${vt||'—'}</small></span></button>
 ${userCode()?`<div class="mfoot" style="margin-bottom:-4px">كود المستخدم بتاعك: <b style="direction:ltr;display:inline-block">#${userCode()}</b></div>`:''}<div class="mfoot">${esc(window.APP_NAME||'أطلس المشاريع')} · ${esc((document.getElementById('qBroker')||{}).value||'')}<br>الأسعار تقديرية وبتتأكد مع المطور قبل التعاقد</div>`}
mS.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;const k=b.dataset.m;vib();
 if(k==='int'){const t=document.getElementById('bPresent');if(t)t.click();b.classList.toggle('on',typeof present!=='undefined'&&!present);toast(present?'البيانات الداخلية مستخبية ✓':'البيانات الداخلية ظاهرة – متورهاش للعميل');return}
 if(k==='off'){downloadAll(b);return}
 if(k==='lock'){if(!confirm('تسجّل خروج من الموبايل ده؟ هتحتاج الرقم السري علشان تدخل تاني'))return;(async()=>{if(window.BouslaAuth)await BouslaAuth.wipe();location.replace('index.html?lock=1')})();return}
 closeSheet(mS);
 setTimeout(()=>{
 if(k==='fav'){if(typeof favTabOpen==='function')favTabOpen();else if(typeof favOpen==='function')favOpen()}
 else if(k==='best'){bestOpenTab()}
 else if(k==='cmp'){if(cmpSet.size>=2)openCmp();else{goList();toast('افتح أي مشروع ودوس «+ أضف للمقارنة» (2 أو 3 مشاريع)')}}
 else if(k==='quote'){openQuote()}
 else if(k==='dev'){if(typeof landingOpen==='function'){landingOpen();setTimeout(()=>{const L=document.getElementById('landing');const b2=L&&L.querySelector('[data-st="dev"]');if(b2){b2.click()}},120)}}
 else if(k==='vis'){const v=document.getElementById('bVis');if(v)v.click()}
 else if(k==='theme'){openTheme()}
 else if(k==='me'){openMe()}
 else if(k==='upd'){checkUpdate(true)}
 navSync()},240)});

// شيت الثيم بيستخدم نفس نافذة الثيم بتاعة الأطلس
const thS=sheet('mThSheet','🎨 الشكل والألوان');
function openTheme(){const p=document.getElementById('thPop');if(!p)return;p.classList.add('inSheet');thS.querySelector('.body').appendChild(p);openSheet(thS)}
thS.addEventListener('click',e=>e.stopPropagation());

// ---------- 4) الشريط اللي تحت ----------
const TABS=[['home','🏠','الرئيسية'],['list','🏘','المشاريع'],['map','🗺','الخريطة'],['fav','⭐','المفضلة'],['best','🏆','الأحسن'],['more','☰','المزيد']];
let bestMode=false;
const favT=()=>document.getElementById('favTab');
const nav=H('nav',{id:'mNav'},TABS.map(([k,ic,t])=>`<button type="button" data-tab="${k}"><span class="ic">${ic}</span>${t}${k==='more'?'<i id="mMoreN"></i>':k==='fav'?'<i id="mFavN"></i>':''}</button>`).join(''));
document.body.appendChild(nav);
function closeAll(keepLanding){openSheets().forEach(closeSheet);
 if(vis('qModal')){if((($('#qPrice').value||'').trim()||($('#qClient').value||'').trim())&&!confirm('تقفل عرض السعر؟ اللي كتبته هيضيع'))return false;$('#qModal').style.display='none';$('#qWa').classList.remove('open')}
 ['cmpModal','visModal','lb','favTab'].forEach(id=>{const e=document.getElementById(id);if(e)e.style.display='none'});
 if(B.classList.contains('mapOpen'))setMap(false);
 if(!keepLanding){const L=document.getElementById('landing');if(L)L.style.display='none'}
 return true}
function goList(){if(!closeAll())return;}
nav.addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(!b)return;vib();const k=b.dataset.tab,cur=activeTab();
 if(k!=='more')bestMode=false;
 if(k==='best'){if(!closeAll(true))return;bestMode=true;if(typeof bestOpenTab==='function')bestOpenTab();else if(typeof landingOpen==='function')landingOpen()}
 else if(k==='home'){if(!closeAll(true))return;if(typeof landingOpen==='function')landingOpen();const L=document.getElementById('landing');if(L)L.scrollTo({top:0,behavior:'smooth'})}
 else if(k==='list'){if(!closeAll())return;if(cur==='list'&&vis('detail')){$('#detail').style.display='none';sel=null;try{selDev=null}catch(e2){}refresh()}else if(cur==='list'){const l=$('#list');l.scrollTo({top:0,behavior:'smooth'})}}
 else if(k==='map'){if(cur==='map'){setMap(false);navSync();return}if(!closeAll())return;setMap(true)}
 else if(k==='fav'){if(cur==='fav')return;if(!closeAll())return;if(typeof favTabOpen==='function')favTabOpen();else if(typeof favOpen==='function')favOpen()}
 else if(k==='quote'){if(cur==='quote')return;if(!closeAll())return;openQuote(sel||undefined)}
 else if(k==='more'){if(mS.classList.contains('open')){closeSheet(mS);return}moreDraw();openSheet(mS)}
 setTimeout(navSync,60)});
function activeTab(){if(mS.classList.contains('open'))return 'more';if(vis('qModal'))return 'quote';if(vis('favTab'))return 'fav';if(vis('landing')&&bestMode)return 'best';if(B.classList.contains('mapOpen'))return 'map';if(vis('landing'))return 'home';return 'list'}
function navSync(){const t=activeTab();nav.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('on',b.dataset.tab===t));
 const fn=document.getElementById('mFavN');if(fn&&typeof favAll==='function'){const c=favAll().length;fn.textContent=c?String(c):''}
 const n=document.getElementById('mMoreN');if(n){const c=typeof cmpSet!=='undefined'?cmpSet.size:0;n.textContent=c?String(c):''}
 histSync()}
window.mobNavSync=()=>navSync();

// ---------- 5) زرار الرجوع بتاع الأندرويد ----------
// كل طبقة مفتوحة (شيت، صورة، عرض سعر، خريطة، صفحة مشروع، القايمة) = خطوة في الـ history، فزرار الرجوع بيقفل اللي فوق بس.
function depth(){let d=0;if(!vis('landing'))d++;if(vis('detail'))d++;if(B.classList.contains('mapOpen'))d++;
 for(const id of ['qModal','cmpModal','visModal','lb','favTab'])if(vis(id))d++;d+=openSheets().length;return d}
let hd=0,ignorePop=0;
function histSync(){if(ignorePop)return;const d=depth();
 if(d>hd){while(hd<d){hd++;history.pushState({m:hd},'')}}
 else if(d<hd){const n=hd-d;hd=d;ignorePop++;history.go(-n)}}
function closeTop(){const sh=openSheets();if(sh.length){closeSheet(sh[sh.length-1]);return}
 if(vis('lb')){$('#lb').style.display='none';return}
 const tp=document.getElementById('thPop');if(tp&&tp.style.display==='block'&&!tp.classList.contains('inSheet')){tp.style.display='none';return}
 if(vis('qModal')){if((($('#qPrice').value||'').trim()||($('#qClient').value||'').trim())&&!confirm('تقفل عرض السعر؟ اللي كتبته هيضيع'))return;$('#qModal').style.display='none';$('#qWa').classList.remove('open');return}
 for(const id of ['cmpModal','visModal','favTab'])if(vis(id)){$('#'+id).style.display='none';return}
 if(B.classList.contains('mapOpen')){setMap(false);return}
 if(vis('detail')){$('#detail').style.display='none';sel=null;try{selDev=null}catch(e){}refresh();return}
 if(!vis('landing')&&typeof landingOpen==='function'){landingOpen();return}}
window.addEventListener('popstate',e=>{if(ignorePop){ignorePop--;return}hd=(e.state&&e.state.m)||0;
 if(depth()>hd){closeTop()}setTimeout(()=>{navSync()},120)});
history.replaceState({m:0},'');
document.addEventListener('click',()=>setTimeout(navSync,80),true);
setInterval(()=>{if(document.visibilityState==='visible'&&!ignorePop)navSync()},600);

// ---------- 6) الواتساب من الموبايل: يفتح الأبلكيشن نفسه (واتساب أو بيزنس) ----------
if(typeof waOpen==='function'){waOpen=function(text,phone){const ph=waPhone(phone);if(ph===null){toast('رقم العميل مش مظبوط – اكتبه كده: 01xxxxxxxxx');return}
 location.href='https://wa.me/'+(ph||'')+'?text='+encodeURIComponent(text||'')}}
const wo=document.getElementById('qWaOpen');if(wo)wo.textContent='🟢 ابعت على واتساب';
if(navigator.share&&wo){const sb=H('button',{type:'button',class:'light',id:'qWaShare'},'📤 مشاركة');wo.insertAdjacentElement('afterend',sb);
 sb.onclick=async()=>{try{await navigator.share({text:$('#qWaTxt').value})}catch(e){}}}

// ---------- 7) عارض الصور: سحب يمين وشمال + العدد ----------
const lb=document.getElementById('lb'),lbImg=document.getElementById('lbImg');
lb.insertAdjacentHTML('beforeend','<button type="button" class="lbArr" id="lbPrev">›</button><button type="button" class="lbArr" id="lbNext">‹</button><div id="lbN"></div>');
let lbList=[],lbI=0;
function lbCollect(){const src=lbImg.getAttribute('src');const roots=[document.querySelector('#detail'),document.getElementById('landing')].filter(Boolean);
 let L=[];for(const r of roots){const imgs=[...r.querySelectorAll('.gal img, .mpsec img, [data-aimg] img')].map(i=>i.getAttribute('src')).filter(Boolean);if(imgs.includes(src)){L=imgs;break}}
 lbList=[...new Set(L)];lbI=Math.max(0,lbList.indexOf(src));lbDraw()}
function lbDraw(){const n=lbList.length;$('#lbN').textContent=n>1?(lbI+1)+' / '+n:'';$('#lbPrev').style.display=$('#lbNext').style.display=n>1?'':'none'}
function lbGo(d){if(lbList.length<2)return;lbI=(lbI+d+lbList.length)%lbList.length;lbImg.classList.remove('big');lbImg.src=lbList[lbI];lbDraw()}
$('#lbPrev').onclick=e=>{e.stopPropagation();lbGo(-1)};$('#lbNext').onclick=e=>{e.stopPropagation();lbGo(1)};
new MutationObserver(()=>{if(vis('lb'))lbCollect()}).observe(lb,{attributes:true,attributeFilter:['style']});
let tx=null,ty=null;
lb.addEventListener('touchstart',e=>{if(e.touches.length!==1||lbImg.classList.contains('big')){tx=null;return}tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
lb.addEventListener('touchend',e=>{if(tx==null)return;const dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;tx=null;
 if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5)lbGo(dx<0?1:-1);else if(dy>110&&Math.abs(dy)>Math.abs(dx)*1.5)lb.style.display='none'},{passive:true});

// ---------- 8) زرار «مكاني» على الخريطة ----------
const loc=H('button',{type:'button',id:'mLocate','aria-label':'مكاني'},'◎');document.body.appendChild(loc);
let meMk=null;
loc.onclick=()=>{if(!navigator.geolocation){toast('الموبايل مش بيدعم تحديد المكان');return}toast('بحدد مكانك…');
 navigator.geolocation.getCurrentPosition(p=>{const ll=[p.coords.latitude,p.coords.longitude];try{if(meMk)meMk.remove();meMk=L.circleMarker(ll,{radius:9,color:'#fff',weight:3,fillColor:'#2563eb',fillOpacity:1}).addTo(map);map.setView(ll,14)}catch(e){}},
 ()=>toast('مقدرتش أحدد مكانك – افتح الـ Location'),{enableHighAccuracy:true,timeout:10000})};

// ---------- 9) نت / من غير نت ----------
const off=H('div',{id:'mOff'},'من غير نت – بتشتغل على آخر بيانات اتحملت');document.body.appendChild(off);
const netSync=()=>B.classList.toggle('offline',!navigator.onLine);window.addEventListener('online',()=>{netSync();checkUpdate(false)});window.addEventListener('offline',netSync);netSync();

// ---------- 10) التحديث التلقائي (Service Worker) ----------
const upd=H('div',{id:'mUpd'},'<span id="mUpdT">في نسخة جديدة من الأطلس</span><button type="button" id="mUpdB">حدّث</button>');document.body.appendChild(upd);
let swReg=null;
function showUpd(t){$('#mUpdT').textContent=t;upd.classList.add('open')}
$('#mUpdB').onclick=()=>{upd.classList.remove('open');if(swReg&&swReg.waiting){swReg.waiting.postMessage('skip')}else location.reload()};
async function dataVersionOnline(){try{const r=await fetch('data/projects.js?v='+Date.now(),{cache:'no-store'});if(!r.ok)return null;const t=await r.text();const m=t.match(/DATA_VERSION\s*=\s*["']([^"']+)/);return m?m[1]:null}catch(e){return null}}
async function checkUpdate(manual){if(!navigator.onLine){if(manual)toast('مفيش نت دلوقتي');return}
 if(manual)toast('بدوّر على تحديث…');try{if(swReg)await swReg.update()}catch(e){}
 const v=await dataVersionOnline();
 if(v&&v!==(window.DATA_VERSION||'')){showUpd('في بيانات جديدة (أسعار/مشاريع) – حدّث علشان تظهر');return}
 if(manual&&!(swReg&&swReg.waiting))toast('عندك آخر نسخة ✓')}
if('serviceWorker' in navigator&&location.protocol!=='file:'){
 navigator.serviceWorker.register('sw.js').then(r=>{swReg=r;
  // التحديث بيتطبق لوحده: لو لسه فاتح الأبلكيشن (أول 20 ثانية) أو لما تخرج منه – من غير ما تدوس «حدّث»
  const early=()=>performance.now()<20000;const apply=w=>{try{w.postMessage('skip')}catch(e){}};
  const watch=w=>{if(!w)return;w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller){if(early())apply(w);else showUpd('في نسخة جديدة من الأطلس')}})};
  if(r.waiting&&navigator.serviceWorker.controller){if(early())apply(r.waiting);else showUpd('في نسخة جديدة من الأطلس')}
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&r.waiting&&navigator.serviceWorker.controller)apply(r.waiting)});
  r.addEventListener('updatefound',()=>watch(r.installing));
  setTimeout(()=>checkUpdate(false),4000)}).catch(()=>{});
 let reloaded=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reloaded)return;reloaded=true;location.reload()})}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')checkUpdate(false)});

// تنزيل كل الصور مرة واحدة للأوفلاين
async function downloadAll(btn){if(!navigator.onLine){toast('محتاج نت للتنزيل');return}const t=document.getElementById('mOffTxt');
 let list=[];try{list=await (await fetch('asset-list.json',{cache:'no-store'})).json()}catch(e){toast('مقدرتش أجيب قايمة الصور');return}
 let done=0,bad=0;const N=list.length;const step=async()=>{while(list.length){const u=list.shift();try{const r=await fetch(u);if(!r.ok)bad++}catch(e){bad++}done++;if(t)t.textContent=`بنزّل… ${done} / ${N}`}};
 await Promise.all([step(),step(),step(),step()]);if(t)t.textContent=bad?`خلص – ${N-bad} صورة (${bad} مانزلتش)`:`خلص ✓ – ${N} صورة متاحة من غير نت`;toast('الصور اتنزلت ✓')}

// ---------- 11) لمسات صغيرة ----------
// أول مرة: الأطلس يفتح على الرئيسية
try{if(localStorage.getItem('atlas_landing')==='0')localStorage.setItem('atlas_landing','1')}catch(e){}
// ---------- 👤 الحساب: كل مرة يفتح على نت بيتأكد إن الحساب شغال، ولو اتقفل بيقفل الأبلكيشن ----------
(function(){const A=window.BouslaAuth;if(!A||!A.on())return;let last=0;
 async function ping(){if(!navigator.onLine||Date.now()-last<5*60*1000)return;last=Date.now();
  try{const tok=await A.get('token');if(!tok){location.replace('index.html?lock=1');return}
   const r=await A.rpc('app_ping',{p_token:tok,p_info:await A.info()},10000);
   if(r&&r.ok===false&&(r.err==='blocked'||r.err==='unknown')){if((await A.get('token'))!==tok)return;/* اتبعت طلب دخول جديد في النص – متمسحوش */if(r.err==='blocked'){await A.wipe(true);location.replace('index.html?lock=1&blocked=1')}else{try{A.report&&A.report('auth','السيرفر مش لاقي الموبايل ده وهو فاتح الأبلكيشن',{})}catch(e){}await A.wipe(false);location.replace('index.html?lock=1&gone=1')}return}
   if(r&&r.ok){try{if(r.code)localStorage.setItem('bousla_code',String(r.code));const w=JSON.parse(localStorage.getItem('bousla_who')||'{}');w.name=r.name||w.name;w.phone=r.phone||w.p;localStorage.setItem('bousla_who',JSON.stringify(w))}catch(e){}
    if(!localStorage.getItem('bousla_profile'))profApply();if(window.bouslaFavSync)bouslaFavSync()}}catch(e){}}
 setTimeout(ping,1500);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')ping()});window.addEventListener('online',()=>{last=0;ping()})})();
// ---------- 👤 بياناتي: اسم ورقم كل مستخدم بيظهروا في عرض السعر ورسايل الواتساب (مش صاحب الأطلس) ----------
function profGet(){let p=null;try{p=JSON.parse(localStorage.getItem('bousla_profile')||'null')}catch(e){}
 if(!p){let w={};try{w=JSON.parse(localStorage.getItem('bousla_who')||'{}')}catch(e){}p={name:w.name||w.n||'',phone:w.p||w.phone||'',company:''}}return p}
function profLine(){const p=profGet();return [p.name,p.company,p.phone].filter(Boolean).join(' – ')}
function userCode(){try{return localStorage.getItem('bousla_code')||''}catch(e){return ''}}
function profApply(){const p=profGet();try{window.BROKER_NAME=p.name||'';window.BROKER_TEL=p.phone||''}catch(e){}
 const b=document.getElementById('qBroker');if(b)b.value=profLine();
 const y=document.querySelector('#landing .lnav .lby');if(y){y.dataset.tel='1';y.innerHTML=p.name?`${esc(p.name)}${p.phone?`<small class="lby2">${esc(p.phone)}</small>`:''}`:''}}
const meS=sheet('mMe','👤 بياناتي في الرسايل');
meS.querySelector('.body').innerHTML=`<p class="mfoot" style="text-align:right;margin:0 0 12px">الاسم والرقم دول بيتكتبوا في آخر عرض السعر ورسايل الواتساب اللي بتبعتها لعملائك.</p>
 <input id="meN" placeholder="اسمك" style="width:100%;height:48px;border-radius:12px;border:1px solid var(--ln,#cbd5e1);padding:0 12px;margin-bottom:8px;font:inherit">
 <input id="meP" type="tel" inputmode="tel" placeholder="رقم موبايلك" style="width:100%;height:48px;border-radius:12px;border:1px solid var(--ln,#cbd5e1);padding:0 12px;margin-bottom:8px;font:inherit;direction:ltr">
 <input id="meC" placeholder="اسم شركتك (اختياري)" style="width:100%;height:48px;border-radius:12px;border:1px solid var(--ln,#cbd5e1);padding:0 12px;font:inherit">
 <div class="sbtns"><button type="button" class="on" id="meOk">احفظ</button></div>`;
function openMe(){const p=profGet();$('#meN').value=p.name||'';$('#meP').value=p.phone||'';$('#meC').value=p.company||'';openSheet(meS)}
meS.querySelector('#meOk').onclick=()=>{const p={name:$('#meN').value.trim(),phone:$('#meP').value.trim(),company:$('#meC').value.trim()};try{localStorage.setItem('bousla_profile',JSON.stringify(p))}catch(e){}profApply();closeSheet(meS);toast('اتحفظ ✓')};
profApply();
(function(){const L=document.getElementById('landing');if(L)new MutationObserver(()=>{const y=L.querySelector('.lnav .lby');const p=profGet();if(y&&y.dataset.me!==p.name){y.dataset.me=p.name;profApply()}}).observe(L,{childList:true,subtree:true})})();
const _oq=window.openQuote;if(typeof _oq==='function'){openQuote=function(){const r=_oq.apply(this,arguments);const b=document.getElementById('qBroker');if(b&&!b.value)b.value=profLine();return r}}

// ---------- ⭐ المفضلة على السيرفر: بتتفتح مع المستخدم من أي موبايل ----------
(function(){const A=window.BouslaAuth;if(!A||!A.on()||typeof favSave!=='function'||typeof favAll!=='function')return;
 let pulling=false,pushT=0;const DIRTY='bousla_fav_dirty';
 const refreshUI=()=>{try{if(typeof favBtnCount==='function')favBtnCount()}catch(e){}try{if(document.getElementById('favTab')&&vis('favTab')&&typeof favTabRender==='function')favTabRender()}catch(e){}try{if(vis('detail')&&typeof favDecorate==='function')favDecorate()}catch(e){}navSync()};
 async function push(){clearTimeout(pushT);if(!navigator.onLine)return;try{const tok=await A.get('token');if(!tok)return;const r=window.bouslaFavMerge?await bouslaFavMerge(tok):await A.rpc('app_fav_set',{p_token:tok,p_favs:favAll()},10000);if(r&&r.ok)localStorage.removeItem(DIRTY)}catch(e){}}
 const _fs=favSave;favSave=function(a){_fs(a);if(pulling)return;try{localStorage.setItem(DIRTY,'1')}catch(e){}clearTimeout(pushT);pushT=setTimeout(push,1500)};
 window.bouslaFavSync=async function(){if(!navigator.onLine)return;try{const tok=await A.get('token');if(!tok)return;
  if(localStorage.getItem(DIRTY)==='1'){await push();return}
  const r=await A.rpc('app_fav_get',{p_token:tok},10000);if(!r||!r.ok)return;try{localStorage.setItem('bousla_fav_base',JSON.stringify(r.favs||[]))}catch(e){}
  if(r.favs==null){if(favAll().length)await push();return}
  if(JSON.stringify(r.favs)!==JSON.stringify(favAll())){pulling=true;try{favSave(r.favs)}finally{pulling=false}refreshUI()}}catch(e){}};
 window.addEventListener('online',()=>bouslaFavSync())})();
// ---------- 🔑 المفتاح اتغير (بعد قفل حد)؟ نجيب الجديد من السيرفر لوحدنا ----------
(function(){const A=window.BouslaAuth;if(!A||!A.on()||!window.crypto||!crypto.subtle)return;
 const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 async function chk(){if(!navigator.onLine)return;try{const key=await A.get('key');if(!key||!(await A.get('token')))return;
  const C=await (await fetch('crypt.json?t='+Date.now(),{cache:'no-store'})).json();if(!C||!C.check)return;
  try{const c=b64(C.check);const pt=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:c.slice(0,12)},key,c.slice(12)));if(pt==='atlas-ok'){try{localStorage.setItem('bousla_salt',C.salt)}catch(e){}return}}catch(e){}
  await A.del('key');try{navigator.serviceWorker.controller&&navigator.serviceWorker.controller.postMessage('lock')}catch(e){}location.replace('index.html')}catch(e){}}
 setTimeout(chk,2500);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')setTimeout(chk,800)})})();
// ---------- ⚠️ «السعر ده غلط» + سعر مقترح: بيوصل لصاحب الأبلكيشن في لوحة الأدمن ----------
(function(){const A=window.BouslaAuth;const D=document.getElementById('detail');if(!A||!A.on()||!D)return;
 const QK='bousla_rq';const fmtN=n=>Number(n).toLocaleString('en-US');
 const deco=()=>D.querySelectorAll('.favb:not(.wide)').forEach(b=>{const n=b.nextElementSibling;if(n&&n.classList.contains('rpb'))return;
  b.insertAdjacentHTML('afterend',`<button type="button" class="rpb" title="السعر ده غلط؟ ابعت السعر الصح" data-fv='${b.dataset.fv.replace(/'/g,'&#39;')}'>⚠️</button>`)});
 let t=0;new MutationObserver(()=>{clearTimeout(t);t=setTimeout(deco,150)}).observe(D,{childList:true,subtree:true});
 const S=sheet('mRep','⚠️ السعر ده غلط؟');let cur=null;
 S.querySelector('.body').innerHTML=`<div id="rpInfo" style="background:var(--bg2,#f1f5f9);border-radius:12px;padding:10px 12px;margin-bottom:12px;line-height:1.8"></div>
  <label style="display:block;font-weight:700;margin-bottom:6px">السعر الصح (بالجنيه)</label>
  <input id="rpP" inputmode="numeric" placeholder="مثلاً 2,650,000" style="width:100%;height:50px;border-radius:12px;border:1px solid var(--ln,#cbd5e1);padding:0 12px;font:inherit;font-size:18px;direction:ltr;text-align:left">
  <div id="rpD" class="mfoot" style="text-align:right;margin:6px 0 10px;min-height:1.2em"></div>
  <input id="rpN" maxlength="300" placeholder="عرفت منين؟ (مثلاً: شيت المطور 12/12) – اختياري" style="width:100%;height:48px;border-radius:12px;border:1px solid var(--ln,#cbd5e1);padding:0 12px;font:inherit">
  <div class="sbtns"><button type="button" class="on" id="rpOk">ابعت</button></div>
  <p class="mfoot" style="margin-top:8px">هيتراجع قبل ما يتعدل في الأبلكيشن عند الكل.</p>`;
 const P=S.querySelector('#rpP'),Dd=S.querySelector('#rpD');
 const val=()=>+String(P.value).replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[^0-9.]/g,'')||0;
 P.oninput=()=>{const v=val();const st=P.selectionEnd===P.value.length;if(v)P.value=fmtN(v);if(st)P.setSelectionRange(P.value.length,P.value.length);
  if(v&&cur&&cur.price){const d=Math.round((v/cur.price-1)*1000)/10;Dd.textContent=`${d>0?'أعلى':'أقل'} من اللي في الأبلكيشن بـ ${Math.abs(d)}%`+(cur.area?` · سعر المتر ${fmtN(Math.round(v/cur.area))}`:'')}else Dd.textContent=''};
 async function flush(){let q=[];try{q=JSON.parse(localStorage.getItem(QK)||'[]')}catch(e){}if(!q.length||!navigator.onLine)return;const tok=await A.get('token');if(!tok)return;
  const left=[];for(const r of q){try{const x=await A.rpc('app_report',{p_token:tok,p_r:r},10000);if(!x||(!x.ok&&x.err!=='price'&&x.err!=='data'&&x.err!=='auth'))left.push(r)}catch(e){left.push(r)}}
  try{localStorage.setItem(QK,JSON.stringify(left))}catch(e){}if(q.length>left.length&&!left.length)toast('بلاغ السعر اتبعت ✓')}
 window.addEventListener('online',flush);setTimeout(flush,4000);
 D.addEventListener('click',e=>{const b=e.target.closest('.rpb');if(!b)return;e.preventDefault();e.stopPropagation();try{cur=JSON.parse(b.dataset.fv)}catch(err){return}
  const p=((typeof DB!=='undefined'?DB:window.DB)||{projects:[]}).projects.find(x=>x.id===cur.pid);cur.pname=p?p.name_ar:'';
  S.querySelector('#rpInfo').innerHTML=`<b>${esc(cur.pname)}</b><br>${esc(cur.lbl||'وحدة')}${cur.code?` · كود <b style="direction:ltr;display:inline-block">${esc(cur.code)}</b>`:''}${cur.area?` · ${Math.round(cur.area)} م²`:''}<br>السعر في الأبلكيشن: <b>${fmtN(cur.price)}</b>`;
  P.value='';S.querySelector('#rpN').value='';Dd.textContent='';openSheet(S);setTimeout(()=>P.focus(),250)},true);
 S.querySelector('#rpOk').onclick=async()=>{const v=val();if(!v||v<1000){toast('اكتب السعر الصح بالجنيه');P.focus();return}
  if(cur.price&&(v>cur.price*5||v<cur.price/5)&&!confirm('الرقم ده بعيد قوي عن السعر الحالي – متأكد؟'))return;
  const r={pid:cur.pid,pname:cur.pname,lbl:cur.lbl||'',code:cur.code||'',area:cur.area||'',old_price:cur.price||'',new_price:v,note:S.querySelector('#rpN').value.trim()};
  let q=[];try{q=JSON.parse(localStorage.getItem(QK)||'[]')}catch(e){}q.push(r);try{localStorage.setItem(QK,JSON.stringify(q.slice(-30)))}catch(e){}
  closeSheet(S);if(navigator.onLine){toast('بيتبعت…');await flush()}else toast('اتحفظ – هيتبعت أول ما النت يرجع')};
})();
// اختصارات الأيقونة (دوسة طويلة على أيقونة الأبلكيشن): ?go=quote / map / fav
(function(){let go='';try{go=new URLSearchParams(location.search).get('go')||''}catch(e){}if(!go)return;
 setTimeout(()=>{const L=document.getElementById('landing');if(L)L.style.display='none';
  if(go==='quote')openQuote();else if(go==='map')setMap(true);else if(go==='fav'&&typeof favOpen==='function')favOpen();navSync()},700)})();
setTimeout(navSync,400);
})();
