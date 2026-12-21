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
const TILES=[['map','🗺','الخريطة وكل المشاريع'],['quote','💰','عرض سعر'],['notify','🔔','التنبيهات'],['fav','⭐','المفضلة'],['cmp','⚖️','قارن مشاريع'],['devs','🏗','المطورين'],['vis','👁','المشاريع على الخريطة'],['present','🖥','وضع العرض'],['theme','🎨','الثيم']];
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
  const hero=L.querySelector('.lhero'),cp2=L.querySelector('.lcopy');if(hero&&cp2&&!L.querySelector('.ltiles'))cp2.insertAdjacentHTML('afterend',tilesHtml());
  const ls=L.querySelector('#lShow');if(ls){const lb=ls.closest('label');if(lb)lb.style.display='none'}
  if(!L.querySelector('.lrecent2')){const rs=recSection();const fs=[...L.querySelectorAll('.lsec')].find(x=>{const h=x.querySelector('h2');return h&&/مشاريع مختارة/.test(h.textContent)});if(rs){if(fs)fs.remove();const h=L.querySelector('.lhero');if(h)h.insertAdjacentHTML('afterend',rs)}}
  L.querySelectorAll('[data-ru]').forEach(b=>b.onclick=e=>{e.stopPropagation();recOpenUnit(b.dataset.ru)});
  L.querySelectorAll('[data-tile]').forEach(b=>b.onclick=e=>{e.stopPropagation();tileGo(b.dataset.tile)})}catch(e){}}
(function(){const L=document.getElementById('landing');if(!L)return;let t=0;new MutationObserver(()=>{if(L.querySelector('.ltiles')&&!L.querySelector('.lcta')&&(L.querySelector('.lrecent2')||!recGet().length))return;clearTimeout(t);t=setTimeout(tilesFix,20)}).observe(L,{childList:true,subtree:true});tilesFix()})();

// ---------- 3) شريط أزرار ثابت في صفحة المشروع ----------
function actBar(p){const D=document.getElementById('detail');if(!D||D.querySelector('.pbar'))return;const h=D.querySelector('.dhead');if(!h)return;
 const cm=typeof cmpSet!=='undefined'&&cmpSet.has(p.id);const hasLoc=p.location&&isFinite(p.location.lat);
 h.insertAdjacentHTML('afterend',`<div class="pbar"><b class="pbar-n">${esc(p.name_ar)}</b><button class="light" data-da="back">→ رجوع للقايمة</button><button class="on" data-da="quote">💰 عرض سعر</button><button class="light" data-da="wa">📲 اسكربت واتساب</button>${hasLoc?'<button class="light" data-da="map">🗺 المكان</button>':''}<button class="light" data-da="cmp">${cm?'✓ في المقارنة':'+ قارن'}</button></div>`);
 D.querySelector('.pbar').onclick=e=>{const b=e.target.closest('[data-da]');if(!b)return;const k=b.dataset.da;
  if(k==='back')click('dBack');else if(k==='quote')click('dQuote');
  else if(k==='pdf'){click('dQuote');toast('اختار الوحدة ونظام السداد، وبعدين «📄 PDF للعميل»')}
  else if(k==='wa'){const w=D.querySelector('.scrsec [data-scr="wa"]');if(w)w.click();else toast('مفيش اسكربت للمشروع ده')}
  else if(k==='map'){if(typeof setMap==='function')setMap(true);setTimeout(()=>{try{map.invalidateSize();map.flyTo([p.location.lat,p.location.lng],16,{duration:.8})}catch(e){}},250)}
  else if(k==='cmp'){click('dCmp');setTimeout(()=>{const on=typeof cmpSet!=='undefined'&&cmpSet.has(p.id);b.textContent=on?'✓ في المقارنة':'+ قارن'},50)}}}
// ---------- «آخر حاجات فتحتها»: مشاريع ووحدات ----------
const RK='bousla_recent2';
function recGet(){try{return JSON.parse(localStorage.getItem(RK)||'[]')}catch(e){return []}}
function recPut(it){try{let a=recGet().filter(x=>!(x.t===it.t&&x.id===it.id));a.unshift(it);localStorage.setItem(RK,JSON.stringify(a.slice(0,10)))}catch(e){}try{window.bouslaRecHook&&bouslaRecHook(it)}catch(e){}/* الهيستوري على الحساب (31-messages.js) */}
function recAdd(id){recPut({t:'p',id,ts:Date.now()})}
function recUnit(p,a){recPut({t:'u',id:p.id+'|'+a.k,pid:p.id,k:a.k,lbl:a.lbl,area:a.area||0,price:Math.round(a.price||0),ts:Date.now()})}
function cov(p){const im=(p.images||[]).find(i=>!/location\./.test(i.src)&&!String(i.src).startsWith('idb:'));return im?String(im.src).replace(/'/g,'%27'):''}
function recSection(){const P=id=>DB.projects.find(p=>p.id===id);const L=recGet().map(x=>({...x,p:P(x.t==='p'?x.id:x.pid)})).filter(x=>x.p).slice(0,8);if(!L.length)return '';
 const money=n=>n>=1e6?(n/1e6).toFixed(2).replace(/\.?0+$/,'')+' مليون':Math.round(n).toLocaleString('en-US');
 return `<div class="lsec lrecent2"><h2>🕘 آخر اللي فتحته</h2><div class="lgrid">${L.map(x=>{const p=x.p;
  if(x.t==='u'){let im='';try{const a=(aptList(p)||[]).find(z=>z.k===x.k);const i=a&&typeof aptImg==='function'?aptImg(p,a):null;if(i&&!String(i.src).startsWith('idb:'))im=String(i.src).replace(/'/g,'%27')}catch(e){}
   return `<div class="lcard lru" data-ru="${esc(x.id)}"><div class="limg" style="background-image:url('${im||cov(p)}')"><span>🏠 وحدة</span></div><div class="lbody"><b>${esc(x.lbl||'وحدة')}${x.area?` · ${x.area} م²`:''}</b><small>${esc(p.name_ar)}</small><div class="lmeta">${x.price?`<span>${money(x.price)}</span>`:''}</div></div></div>`}
  return `<div class="lcard" data-p="${esc(p.id)}"><div class="limg" style="background-image:url('${cov(p)}')"><span>${esc(typeof areaName==='function'?areaName(p.area):'')}</span></div><div class="lbody"><b>${esc(p.name_ar)}</b><small>${esc(typeof devName==='function'?devName(p.developer):'')}</small><div class="lmeta">${p.ppm&&p.ppm.min?`<span>${p.ppm.min.toLocaleString('en-US')}${p.ppm.max!==p.ppm.min?' – '+p.ppm.max.toLocaleString('en-US'):''} /م²</span>`:''}</div></div></div>`}).join('')}</div></div>`}
function recOpenUnit(id){const it=recGet().find(x=>x.id===id);if(!it)return;const L=document.getElementById('landing');if(L)L.style.display='none';openProject(it.pid,true);
 setTimeout(()=>{const c=document.querySelector(`#detail .apt[data-ak="${CSS.escape(it.k)}"]`);if(c){c.scrollIntoView({block:'center'});c.classList.add('rec-hl');setTimeout(()=>c.classList.remove('rec-hl'),2200)}else toast('الوحدة دي مبقتش في آخر الأسعار – شوف المشروع')},500)}
document.getElementById('detail').addEventListener('click',e=>{const c=e.target.closest('.apt');if(!c||!c.dataset.ak)return;const p=DB.projects.find(x=>x.id===sel)||document.getElementById('detail')._upP;if(!p)return;try{const a=(aptList(p)||[]).find(z=>z.k===c.dataset.ak);if(a)recUnit(p,a)}catch(err){}},true);
if(typeof openProject==='function'){const o=openProject;window.openProject=openProject=function(id){const r=o.apply(this,arguments);try{recAdd(id);if(!isMob()){const p=DB.projects.find(x=>x.id===id);if(p)actBar(p)}}catch(e){}return r}}

// ---------- 4) أزرار على كارت الوحدة: PDF + واتساب ----------
function unitMsg(p,a){const pl=(p.plans||[]).filter(x=>x.freq!=='cash')[0];const F=n=>Math.round(n).toLocaleString('en-US');
 const L=[`🏠 ${p.name_ar}${p.name_en?' – '+p.name_en:''}`,p.district?`📍 ${p.district}`:'',`🔑 ${a.lbl}${a.code?' · كود '+a.code:''}`,a.area?`📐 ${F(a.area)} م²${a.garden?' + جاردن '+a.garden:''}`:'',`💰 السعر: ${F(a.price)} جنيه${a.date?` (حسب المطور ${a.date})`:''}`,a.ppm?`📊 سعر المتر: ${F(a.ppm)}`:'',pl?`🗓 السداد: ${Math.round(pl.down*100)}% مقدم على ${pl.years} سنين`:'',p.delivery?`⏳ الاستلام: ${p.delivery}`:'',typeof devName==='function'&&p.developer?`🏗 ${devName(p.developer)}`:''];
 return L.filter(Boolean).join('\n')+'\n\nالأسعار قابلة للتغيير – بتتأكد مع المطور قبل التعاقد.'}
window.bouslaUnitMsg=(p,a)=>unitMsg(p,a);
if(typeof aptCard==='function'){const o=aptCard;aptCard=window.aptCard=function(p,a){let h=o(p,a);
 if(a.priceAfter&&a.priceAfter<a.price)h=h.replace('<small class="apt-af">بعد الخصم','<button type="button" class="apt-sw" title="بدّل السعر المعروض بين قبل وبعد الخصم">⇄ بعد الخصم</button><small class="apt-af">بعد الخصم');
 return h.replace('title="اعمل عرض سعر للشقة دي">💰 عرض سعر</button>','title="اعمل عرض سعر للشقة دي">💰 عرض سعر</button><button class="light apt-pdf" title="عرض سعر PDF للعميل للشقة دي">📄 PDF</button><button class="light apt-wa" title="ابعت بيانات الشقة على واتساب">📲 واتساب</button>'+(a.src==='inv'&&a.price&&a.area?'<button class="light apt-alt" title="وحدات بديلة من مشاريع تانية">🔁 بدائل</button>':''))}}
document.getElementById('detail').addEventListener('click',e=>{const sw=e.target.closest('.apt-sw');if(!sw)return;e.stopPropagation();const sp=sw.parentNode,b=sp.querySelector('b'),sm=sp.querySelector('.apt-af'),lb=sp.querySelector('small');if(!b||!sm)return;
 if(!sp.dataset.orig){sp.dataset.orig=b.textContent;sp.dataset.after=sm.textContent.replace(/^بعد الخصم\s*/,'');sp.dataset.lbl=lb?lb.textContent:''}
 const on=!sp.classList.contains('show-after');sp.classList.toggle('show-after',on);
 b.textContent=on?sp.dataset.after:sp.dataset.orig;sm.textContent=on?'قبل الخصم '+sp.dataset.orig:'بعد الخصم '+sp.dataset.after;if(lb&&lb!==sm)lb.textContent=on?'السعر بعد الخصم':sp.dataset.lbl;sw.textContent=on?'⇄ قبل الخصم':'⇄ بعد الخصم'},true);
document.getElementById('detail').addEventListener('click',e=>{const pd=e.target.closest('.apt-pdf'),wa=e.target.closest('.apt-wa');if(!pd&&!wa)return;e.stopPropagation();
 const card=e.target.closest('.apt');const p=DB.projects.find(x=>x.id===sel)||document.getElementById('detail')._upP;if(!p||!card)return;
 if(pd){const q=card.querySelector('.apt-q');if(q)q.click();setTimeout(()=>{if(window.bouslaClientPdf)bouslaClientPdf()},700);return}
 const a=(aptList(p)||[]).find(x=>x.k===card.dataset.ak);if(!a)return;window.open('https://wa.me/?text='+encodeURIComponent(unitMsg(p,a)),'_blank')},true);

function startHome(){try{localStorage.setItem('atlas_landing','1')}catch(e){}if(location.hash)return;setTimeout(()=>{const L=document.getElementById('landing');if(L&&L.style.display!=='block'&&typeof landingOpen==='function')landingOpen()},400)}
function boot(){header();startHome()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else setTimeout(boot,0);
})();

// ---------- ملخص الأنواع (بيتبني من الوحدات الحقيقية) + «💰 أرخص وحدة» ----------
(function(){
function utHtml(p){const R=(p.units||[]).filter(u=>u.type);if(!R.some(u=>u.auto))return '';
 return `<div class="utypes"><div class="ut-h">📊 ملخص الأنواع <small>من آخر أسعار الوحدات اللي المطور بعتها</small></div><div class="scroll"><table><tr><th>النوع</th><th>المساحة</th><th>السعر</th><th>آخر تحديث</th><th></th></tr>${R.map(u=>`<tr class="${u.auto?'':'ut-man'}"><td><b>${esc(u.type)}</b></td><td>${esc(u.area||'')}</td><td class="ut-p">${esc(u.price||'—')}</td><td class="muted">${esc(u.notes||'')}</td><td>${u.auto&&u.cheap?`<button type="button" class="light ut-ch" data-ca="${u.cheap.area}" data-cp="${Math.round(u.cheap.price)}" title="افتح عرض سعر على أرخص وحدة في النوع ده">💰 أرخص وحدة</button>`:''}</td></tr>`).join('')}</table></div></div>`}
if(typeof aptHtml==='function'){const o=aptHtml;aptHtml=window.aptHtml=function(p){let h=o(p);if(!h)return h;const t=utHtml(p);if(!t)return h;const i=h.indexOf('</h3>');return i>0?h.slice(0,i+5)+t+h.slice(i+5):t+h}}
document.getElementById('detail').addEventListener('click',e=>{const b=e.target.closest('.ut-ch');if(!b)return;e.stopPropagation();
 const find=()=>[...document.querySelectorAll('#detail .apt')].find(c=>Math.abs((+c.dataset.aa||0)-(+b.dataset.ca))<0.6&&Math.abs((+c.dataset.ap||0)-(+b.dataset.cp))<3);
 let c=find();if(!c){const all=document.querySelector('#detail .aptsec [data-ag=""]')||document.querySelector('#detail .aptsec [data-ag]');if(all){all.click();c=find()}}
 if(c){c.scrollIntoView({block:'center'});const q=c.querySelector('.apt-q');if(q)setTimeout(()=>q.click(),250)}else toast('مش لاقي الوحدة دي في الكروت – افتح «الكل»')},true);
})();

// ---------- الاستلام والتشطيب: ظاهرين تحت اسم المشروع ----------
(function(){
function metaHtml(p){const del=p.delivery?String(p.delivery):'',fin=p.finishing?String(p.finishing):'';
 return `<div class="dmeta"><span class="dm ${del?'':'dm-no'}"><i>⏳</i><small>الاستلام</small><b>${esc(del||'مش متسجل')}</b></span><span class="dm ${fin?'':'dm-no'}"><i>🎨</i><small>التشطيب</small><b>${esc(fin||'مش متسجل')}</b></span></div>`}
if(typeof openProject==='function'){const o=openProject;window.openProject=openProject=function(id){const r=o.apply(this,arguments);try{const p=DB.projects.find(x=>x.id===id);const h=document.querySelector('#detail .dhead');if(p&&h&&!h.querySelector('.dmeta')){const en=h.querySelector('.en');(en||h.lastElementChild).insertAdjacentHTML('afterend',metaHtml(p))}}catch(e){}return r}}
})();
