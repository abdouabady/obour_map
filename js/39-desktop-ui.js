// ===== v2.3.0: شكل الكمبيوتر الجديد =====
// شريط فوق فاضي + قايمة ⋯ + «الرئيسية» فيها كل الأزرار + شريط أزرار ثابت في صفحة المشروع + أزرار على كارت الوحدة
// وضع التعديل اتشال (طلب عبده 19/12)
(function(){
const $1=s=>document.querySelector(s);
const isMob=()=>document.body.classList.contains('mob')||window.BOUSLA_WIDE===false;
const click=id=>{const b=document.getElementById(id);if(b)b.click()};

// ---------- وضع التعديل: اتشال ----------
const be=document.getElementById('bEdit');if(be){be.remove()}

// ---------- 1) الشريط فوق + قايمة ⋯ (الكمبيوتر بس) ----------
function header(){if(isMob())return;const tools=$1('header .tools');if(!tools||document.getElementById('bDots'))return;
 const L=document.getElementById('bLanding');if(L){L.textContent='🏠 الرئيسية';L.title='الصفحة الرئيسية – فيها كل الأزرار'}
 const H=document.getElementById('bHome');if(H){H.textContent='🗂 كل المشاريع';H.title='القايمة والخريطة من غير فلاتر'}
 const w=document.createElement('span');w.id='dotsWrap';w.innerHTML='<button class="light" id="bDots" title="باقي الأدوات">⋯</button><div id="dotsMenu"></div>';
 const m=w.querySelector('#dotsMenu');
 ['bHome','bVis','bPresent','bTheme'].forEach(id=>{const b=document.getElementById(id);if(b)m.appendChild(b)});
 const mw=document.getElementById('moreWrap');if(mw){[...mw.querySelectorAll('#moreMenu > *')].forEach(x=>m.appendChild(x));mw.remove()}
 const order=['bLanding','bBack','bQuote','bNotify','bFav'];order.forEach(id=>{const b=document.getElementById(id);if(b)tools.appendChild(b)});tools.appendChild(w);
 tools.classList.add('dtools');
 w.querySelector('#bDots').onclick=e=>{e.stopPropagation();const r=e.currentTarget.getBoundingClientRect();m.style.top=(r.bottom+8)+'px';m.style.left=Math.max(8,r.left)+'px';m.classList.toggle('open')};document.body.appendChild(m);
 m.addEventListener('click',e=>{if(e.target.closest('button,label'))setTimeout(()=>m.classList.remove('open'),50)});
 document.addEventListener('click',e=>{if(!w.contains(e.target)&&!m.contains(e.target))m.classList.remove('open')})}

// ---------- 2) «الرئيسية» = الواجهة + كل الأزرار ----------
const TILES=[['map','🗺','الخريطة وكل المشاريع'],['quote','💰','عرض سعر'],['pdf','📄','عرض سعر PDF للعميل'],['notify','🔔','التنبيهات'],['fav','⭐','المفضلة'],['cmp','⚖️','قارن مشاريع'],['devs','🏗','المطورين'],['vis','👁','المشاريع على الخريطة'],['present','🖥','وضع العرض'],['theme','🎨','الثيم']];
function tilesHtml(){return `<div class="ltiles-w"><div class="ltiles">${TILES.map(t=>`<button type="button" class="ltile" data-tile="${t[0]}"><i>${t[1]}</i><span>${t[2]}</span></button>`).join('')}</div></div>`}
function tileGo(k){const L=document.getElementById('landing');if(L)L.style.display='none';
 if(k==='map'){if(typeof goHome==='function')goHome();if(typeof setMap==='function')setMap(true)}
 else if(k==='quote')openQuote();
 else if(k==='pdf'){openQuote();toast('اختار المشروع والوحدة ونظام السداد، وبعدين «📄 PDF للعميل»')}
 else if(k==='notify'){if(window.ntOpen)ntOpen()}
 else if(k==='fav')click('bFav');
 else if(k==='cmp'){if(typeof goHome==='function')goHome();toast('دوس «+ قارن» جنب مشروعين أو تلاتة، وبعدين «قارن» تحت')}
 else if(k==='devs'){const b=document.querySelector('#landing [data-st="dev"]');if(typeof lStat==='function'&&L){L.style.display='block';lStat('dev',L)}else if(b)b.click()}
 else if(k==='vis')click('bVis');else if(k==='present')click('bPresent');
 else if(k==='theme')setTimeout(()=>click('bTheme'),60)}
function tilesFix(){try{const L=document.getElementById('landing');if(!L)return;
  const brand=L.querySelector('.lbrand');if(brand)brand.innerHTML='<b>🧭</b> بوصلة · الرئيسية';
  const lbl=L.querySelector('#lShow');if(lbl&&lbl.parentNode)lbl.parentNode.lastChild.textContent=' افتح بوصلة على الرئيسية كل مرة';
  const cp=L.querySelector('.lcopy .lcta');if(cp)cp.remove();
  const hero=L.querySelector('.lhero'),cp2=L.querySelector('.lcopy');if(hero&&cp2&&!L.querySelector('.ltiles'))cp2.insertAdjacentHTML('afterend',tilesHtml()+recHtml());
  const ls=L.querySelector('#lShow');if(ls){const lb=ls.closest('label');if(lb)lb.style.display='none'}
  L.querySelectorAll('[data-rec]').forEach(b=>b.onclick=e=>{e.stopPropagation();L.style.display='none';openProject(b.dataset.rec,true)});
  L.querySelectorAll('[data-tile]').forEach(b=>b.onclick=e=>{e.stopPropagation();tileGo(b.dataset.tile)})}catch(e){}}
(function(){const L=document.getElementById('landing');if(!L)return;let t=0;new MutationObserver(()=>{if(L.querySelector('.ltiles')&&!L.querySelector('.lcta'))return;clearTimeout(t);t=setTimeout(tilesFix,20)}).observe(L,{childList:true,subtree:true});tilesFix()})();

// ---------- 3) شريط أزرار ثابت في صفحة المشروع ----------
function actBar(p){const D=document.getElementById('detail');if(!D||D.querySelector('.pbar'))return;const h=D.querySelector('.dhead');if(!h)return;
 const cm=typeof cmpSet!=='undefined'&&cmpSet.has(p.id);const hasLoc=p.location&&isFinite(p.location.lat);
 h.insertAdjacentHTML('afterend',`<div class="pbar"><b class="pbar-n">${esc(p.name_ar)}</b><button class="light" data-da="back">→ رجوع للقايمة</button><button class="on" data-da="quote">💰 عرض سعر</button><button class="light" data-da="wa">📲 اسكربت واتساب</button><button class="light" data-da="pdf">📄 PDF</button>${hasLoc?'<button class="light" data-da="map">🗺 المكان</button>':''}<button class="light" data-da="cmp">${cm?'✓ في المقارنة':'+ قارن'}</button></div>`);
 D.querySelector('.pbar').onclick=e=>{const b=e.target.closest('[data-da]');if(!b)return;const k=b.dataset.da;
  if(k==='back')click('dBack');else if(k==='quote')click('dQuote');
  else if(k==='pdf'){click('dQuote');toast('اختار الوحدة ونظام السداد، وبعدين «📄 PDF للعميل»')}
  else if(k==='wa'){const w=D.querySelector('.scrsec [data-scr="wa"]');if(w)w.click();else toast('مفيش اسكربت للمشروع ده')}
  else if(k==='map'){if(typeof setMap==='function')setMap(true);setTimeout(()=>{try{map.invalidateSize();map.flyTo([p.location.lat,p.location.lng],16,{duration:.8})}catch(e){}},250)}
  else if(k==='cmp'){click('dCmp');setTimeout(()=>{const on=typeof cmpSet!=='undefined'&&cmpSet.has(p.id);b.textContent=on?'✓ في المقارنة':'+ قارن'},50)}}}
function recAdd(id){try{let a=JSON.parse(localStorage.getItem('bousla_recent')||'[]');a=[id,...a.filter(x=>x!==id)].slice(0,5);localStorage.setItem('bousla_recent',JSON.stringify(a))}catch(e){}}
function recHtml(){let a=[];try{a=JSON.parse(localStorage.getItem('bousla_recent')||'[]')}catch(e){}const P=a.map(id=>DB.projects.find(p=>p.id===id)).filter(Boolean);if(!P.length)return '';
 return `<div class="lrecent"><span class="lrec-h">🕘 آخر اللي فتحته:</span>${P.map(p=>`<button type="button" class="lrec" data-rec="${esc(p.id)}">${esc(p.name_ar)}<small>${esc(typeof areaName==='function'?areaName(p.area):'')}</small></button>`).join('')}</div>`}
if(typeof openProject==='function'){const o=openProject;window.openProject=openProject=function(id){const r=o.apply(this,arguments);try{recAdd(id);if(!isMob()){const p=DB.projects.find(x=>x.id===id);if(p)actBar(p)}}catch(e){}return r}}

// ---------- 4) أزرار على كارت الوحدة: PDF + واتساب ----------
function unitMsg(p,a){const pl=(p.plans||[]).filter(x=>x.freq!=='cash')[0];const F=n=>Math.round(n).toLocaleString('en-US');
 const L=[`🏠 ${p.name_ar}${p.name_en?' – '+p.name_en:''}`,p.district?`📍 ${p.district}`:'',`🔑 ${a.lbl}${a.code?' · كود '+a.code:''}`,a.area?`📐 ${F(a.area)} م²${a.garden?' + جاردن '+a.garden:''}`:'',`💰 السعر: ${F(a.price)} جنيه${a.date?` (حسب المطور ${a.date})`:''}`,a.ppm?`📊 سعر المتر: ${F(a.ppm)}`:'',pl?`🗓 السداد: ${Math.round(pl.down*100)}% مقدم على ${pl.years} سنين`:'',p.delivery?`⏳ الاستلام: ${p.delivery}`:'',typeof devName==='function'&&p.developer?`🏗 ${devName(p.developer)}`:''];
 return L.filter(Boolean).join('\n')+'\n\nالأسعار قابلة للتغيير – بتتأكد مع المطور قبل التعاقد.'}
if(typeof aptCard==='function'){const o=aptCard;aptCard=window.aptCard=function(p,a){let h=o(p,a);
 return h.replace('title="اعمل عرض سعر للشقة دي">💰 عرض سعر</button>','title="اعمل عرض سعر للشقة دي">💰 عرض سعر</button><button class="light apt-pdf" title="عرض سعر PDF للعميل للشقة دي">📄 PDF</button><button class="light apt-wa" title="ابعت بيانات الشقة على واتساب">📲 واتساب</button>')}}
document.getElementById('detail').addEventListener('click',e=>{const pd=e.target.closest('.apt-pdf'),wa=e.target.closest('.apt-wa');if(!pd&&!wa)return;e.stopPropagation();
 const card=e.target.closest('.apt');const p=DB.projects.find(x=>x.id===sel)||document.getElementById('detail')._upP;if(!p||!card)return;
 if(pd){const q=card.querySelector('.apt-q');if(q)q.click();setTimeout(()=>{if(window.bouslaClientPdf)bouslaClientPdf()},700);return}
 const a=(aptList(p)||[]).find(x=>x.k===card.dataset.ak);if(!a)return;window.open('https://wa.me/?text='+encodeURIComponent(unitMsg(p,a)),'_blank')},true);

function startHome(){try{localStorage.setItem('atlas_landing','1')}catch(e){}if(location.hash)return;setTimeout(()=>{const L=document.getElementById('landing');if(L&&L.style.display!=='block'&&typeof landingOpen==='function')landingOpen()},400)}
function boot(){header();startHome()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else setTimeout(boot,0);
})();
