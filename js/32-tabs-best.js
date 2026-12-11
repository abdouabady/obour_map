// ===== ⭐ تاب المفضلة + 🏆 «الأحسن في …» لكل منطقة + 📱 قايمة تحت في الموبايل =====
// ملف من ملفات أطلس المشاريع – بيتحمل بعد 31-media.js
// - المفضلة (الوحدات اللي عليها ☆ في صفحة المشروع) بقت تاب لوحده، مش جوه الصفحة الرئيسية.
// - «الأحسن في العبور» بقت «الأحسن في X»: تختار المنطقة وتظهر أحسن وحداتها. التصنيفات جواها مقفولة لحد ما تدوس عليها.
// - في الموبايل: قايمة ثابتة تحت (الرئيسية · الخريطة · المفضلة · الأحسن · عرض سعر).
// - اسم ورقم البروكر فوق في الصفحة الرئيسية.
var APP_NAME='بوصلة',APP_NAME_EN='Bousla',BROKER_NAME='Abdou Abady',BROKER_TEL='01099991976';
(function(){const b=document.getElementById('qBroker');if(b&&/i ?vision|عبده عبادي/i.test(b.value))b.value=BROKER_NAME})();

// ---------- 🏆 الأحسن في منطقة ----------
var bestReg='obour',bestOpen={};
function bestRegs(){const R=[{id:'obour',name:'العبور',test:p=>/^(new|old)$/.test(String(p.area||''))}];
 if(typeof regionsList==='function')regionsList().forEach(r=>{if(r.areas.some(a=>a.id==='new'||a.id==='old'))return;R.push({id:'r:'+r.id,name:r.name,test:p=>areaOf(p.area).region===r.id})});
 return R}
function bestRegCur(){return bestRegs().find(r=>r.id===bestReg)||bestRegs()[0]}
if(typeof bestCollect==='function'){bestCollect=function(br){const out=[];const R=bestRegCur();
 for(const p of DB.projects){if(!R.test(p))continue;const mixed=typeof secBoth==='function'&&secBoth(p);const prev=secSel[p.id];if(mixed)secSel[p.id]='r';
  try{aptList(p).filter(a=>a.br===br&&a.price>0).forEach(a=>{let best={inst:null,down:null};
   aptRows(p,a).forEach(r=>{const c=r.c;if(!c||c.cash)return;if(c.inst>0&&(!best.inst||c.inst<best.inst.c.inst))best.inst=r;if(c.down>0&&(!best.down||c.down<best.down.c.down))best.down=r});
   out.push({p,a,bi:best.inst,bd:best.down})})}catch(e){}
  if(mixed)secSel[p.id]=prev}
 return out}}
if(typeof bestHtml==='function'){const _bh=bestHtml;bestHtml=function(){let h=_bh();const R=bestRegCur();
 const chips=`<div class="lb-regs">${bestRegs().map(r=>`<button type="button" class="${r.id===R.id?'on':''}" data-breg="${esc(r.id)}">${esc(r.name)}</button>`).join('')}</div>`;
 if(!h)h=`<div class="lsec lbest"><h2>🏆 الأحسن في ${esc(R.name)}</h2>${chips}<p class="lb-sub">مفيش وحدات غرفتين أو 3 غرف بأسعار متسجلة في المنطقة دي لسه.</p></div>`;
 else{h=h.replace(/<h2>⭐ الأحسن في العبور<\/h2>/,`<h2>🏆 الأحسن في ${esc(R.name)}</h2>${chips}`);
  // كل تصنيف مقفول لحد ما تدوس عليه
  const box=document.createElement('div');box.innerHTML=h;box.querySelectorAll('.bk').forEach((bk,i)=>{const h4=bk.querySelector(':scope>h4');if(!h4)return;
   const key=bestReg+(typeof bestTab!=='undefined'?bestTab:'')+i;const d=document.createElement('details');d.className='bk bk-d';d.dataset.bkey=key;if(bestOpen[key])d.open=true;
   const s=document.createElement('summary');s.innerHTML=h4.innerHTML;d.appendChild(s);h4.remove();while(bk.firstChild)d.appendChild(bk.firstChild);bk.replaceWith(d)});
  h=box.innerHTML}
 return h};
 const L=document.getElementById('landing');if(L){L.addEventListener('click',e=>{const r=e.target.closest('[data-breg]');if(!r)return;e.stopPropagation();bestReg=r.dataset.breg;if(typeof bestInject==='function')bestInject(true)},true);
  L.addEventListener('toggle',e=>{const d=e.target;if(d&&d.dataset&&d.dataset.bkey)bestOpen[d.dataset.bkey]=d.open},true)}}

// ---------- ⭐ تاب المفضلة ----------
if(typeof favInject==='function')favInject=function(){const L=document.getElementById('landing');const o=L&&L.querySelector('.lfav');if(o)o.remove()};
function favTabHtml(){const A=favAll();
 if(!A.length)return `<div class="ft-empty"><b>⭐ لسه مفيش مفضلة</b><p>افتح أي مشروع ودوس ☆ جنب الشقة اللي عايز تحفظها، وهتلاقيها هنا.</p></div>`;
 const by={};A.forEach(f=>{(by[f.pid]=by[f.pid]||[]).push(f)});
 const h=typeof favHtml==='function'?favHtml():'';const box=document.createElement('div');box.innerHTML=h;const cards={};box.querySelectorAll('.fvc').forEach(c=>{cards[c.dataset.fvo]=c.outerHTML});
 return Object.keys(by).map(pid=>{const p=DB.projects.find(x=>x.id===pid);const F=by[pid];
  return `<div class="ft-grp"><h3>${esc(p?p.name_ar:(F[0].pname||'مشروع اتشال'))} <small>${p?esc(areaName(p.area))+' · ':''}${F.length} وحدة</small></h3><div class="fvgrid">${F.map(f=>cards[f.id]||'').join('')}</div></div>`}).join('')}
function favTabOpen(){let T=document.getElementById('favTab');
 if(!T){T=document.createElement('div');T.id='favTab';document.body.appendChild(T);
  T.addEventListener('click',e=>{if(e.target.closest('[data-ftclose]')){T.style.display='none';navMark('');return}
   const x=e.target.closest('[data-fvx]');if(x){e.stopPropagation();favSave(favAll().filter(f=>f.id!==x.dataset.fvx));favTabRender();if(typeof favBtnCount==='function')favBtnCount();toast('اتشالت من المفضلة');return}
   const c=e.target.closest('[data-fvo]');if(!c)return;const f=favAll().find(z=>z.id===c.dataset.fvo);if(!f)return;const p=DB.projects.find(z=>z.id===f.pid);if(!p){toast('المشروع ده مش موجود في البيانات دلوقتي');return}
   T.style.display='none';navMark('');const L=document.getElementById('landing');if(L)L.style.display='none';if(f.cat&&typeof secSel!=='undefined')secSel[p.id]=f.cat;goHome();openProject(p.id,null);if(typeof aptFocusOn==='function')aptFocusOn(p,f.area,f.price)})}
 favTabRender();T.style.display='block';T.scrollTop=0;navMark('fav')}
function favTabRender(){const T=document.getElementById('favTab');if(!T)return;const n=favAll().length;
 T.innerHTML=`<div class="ft-head"><h2>⭐ المفضلة ${n?`<small>(${n})</small>`:''}</h2><button type="button" class="light" data-ftclose="1">✕ قفل</button></div><div class="ft-body">${favTabHtml()}</div>`}
if(typeof favOpen==='function')favOpen=favTabOpen;
(function(){const b=document.getElementById('bFav');if(b)b.onclick=favTabOpen})();

// ---------- 📱 القايمة اللي تحت في الموبايل ----------
function navMark(k){document.querySelectorAll('#mnav [data-mn]').forEach(b=>b.classList.toggle('on',b.dataset.mn===k))}
function bestOpenTab(){const T=document.getElementById('favTab');if(T)T.style.display='none';landingOpen();setTimeout(()=>{if(typeof bestInject==='function')bestInject(true);const L=document.getElementById('landing'),s=L&&L.querySelector('.lbest');if(s){const i=L.querySelector('#lQ');if(i)i.blur();L.scrollTo({top:s.offsetTop-10,behavior:'smooth'})}navMark('best')},80)}
(function(){
 const st=document.createElement('style');st.textContent=`
#favTab{display:none;position:fixed;inset:0;z-index:3000;background:#f6f4ef;overflow:auto;direction:rtl}
#favTab .ft-head{position:sticky;top:0;background:#f6f4ef;display:flex;justify-content:space-between;align-items:center;padding:12px 16px;border-bottom:1px solid #e3ddd0;z-index:2}
#favTab .ft-head h2{margin:0;font-size:20px}#favTab .ft-body{padding:12px 16px 90px}
#favTab .ft-grp{margin-bottom:18px}#favTab .ft-grp h3{margin:6px 0 8px;font-size:16px}#favTab .ft-grp h3 small{color:#64748b;font-weight:400}
#favTab .ft-empty{text-align:center;padding:60px 10px;color:#475569}
.lb-regs{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 10px}.lb-regs button{border-radius:999px;padding:5px 12px;border:1px solid #d6d0c2;background:#fff;color:#111;cursor:pointer}.lb-regs button.on{background:#0f172a;color:#fff;border-color:#0f172a}
details.bk-d{border:1px solid #e3ddd0;border-radius:12px;padding:4px 10px;margin-bottom:8px;background:rgba(255,255,255,.6)}details.bk-d>summary{cursor:pointer;font-weight:700;padding:8px 2px;list-style-position:inside}details.bk-d>summary small{color:#64748b;font-weight:400}
.lby2{display:block;font-size:12px;opacity:.85;letter-spacing:.5px}
#mnav{display:none}
#favTab .fvgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px}
#favTab .fvc{background:var(--s1,#fff);border-radius:16px;overflow:hidden;box-shadow:0 4px 18px rgba(15,23,42,.08);cursor:pointer;border:2px solid rgba(251,191,36,.6);transition:transform .15s}
#favTab .fvc:hover{transform:translateY(-3px)}
#favTab .fvimg{height:120px;background:#1e293b center/cover no-repeat;position:relative}
#favTab .fvimg span{position:absolute;bottom:8px;right:10px;background:rgba(15,23,42,.75);color:#fff;font-size:12px;padding:2px 9px;border-radius:999px}
#favTab .fvx{position:absolute;top:8px;left:8px;background:rgba(15,23,42,.7);color:#fff;border:0;border-radius:999px;width:28px;height:28px;cursor:pointer;font-size:13px}
#favTab .fvb{padding:10px 14px 12px;display:flex;flex-direction:column;gap:4px}
#favTab .fvb>small{color:var(--mt,#64748b)}
#favTab .fvb>b{font-size:15px}
#favTab .fvb>b i{font-style:normal;font-size:12px;color:#b7860b}
#favTab .fvk{display:flex;flex-wrap:wrap;gap:6px 12px;font-size:13px}
#favTab .fvch{font-style:normal;font-size:12px;color:#b45309;background:rgba(245,158,11,.12);border-radius:6px;padding:2px 6px;align-self:flex-start}
#favTab .fvd{font-size:11px;color:#94a3b8}
#favTab .fvx{padding:0;line-height:28px;text-align:center;min-width:28px}
@media(max-width:800px){#mnav{display:flex;position:fixed;bottom:0;left:0;right:0;z-index:3500;background:#0f172a;direction:rtl;padding:4px 2px calc(4px + env(safe-area-inset-bottom))}
 #mnav button{flex:1;background:none;border:0;color:#cbd5e1;font:inherit;font-size:11px;padding:6px 2px;display:flex;flex-direction:column;align-items:center;gap:2px;cursor:pointer}
 #mnav button b{font-size:19px;line-height:1}#mnav button.on{color:#fff}#mnav button i{font-style:normal;background:#f59e0b;color:#111;border-radius:999px;font-size:10px;padding:0 5px;margin-top:-2px}
 body{padding-bottom:58px}#side{padding-bottom:58px}#landing,#favTab{padding-bottom:62px}}`;document.head.appendChild(st);
 const N=document.createElement('nav');N.id='mnav';
 N.innerHTML=`<button type="button" data-mn="home"><b>🏠</b>الرئيسية</button><button type="button" data-mn="map"><b>🗺</b>الخريطة</button><button type="button" data-mn="fav"><b>⭐</b>المفضلة</button><button type="button" data-mn="best"><b>🏆</b>الأحسن</button><button type="button" data-mn="quote"><b>💰</b>عرض سعر</button>`;
 document.body.appendChild(N);
 N.addEventListener('click',e=>{const b=e.target.closest('[data-mn]');if(!b)return;const k=b.dataset.mn;const T=document.getElementById('favTab'),L=document.getElementById('landing');
  if(k==='fav'){favTabOpen();return}if(T)T.style.display='none';
  if(k==='home'){landingOpen();navMark('home');return}
  if(k==='best'){bestOpenTab();return}
  if(L)L.style.display='none';
  if(k==='map'){goHome();navMark('map');const m=document.getElementById('map');if(m)m.scrollIntoView({behavior:'smooth'});return}
  if(k==='quote'){openQuote();navMark('quote')}});
 const cnt=()=>{const b=N.querySelector('[data-mn="fav"]');if(!b)return;const n=favAll().length;b.innerHTML='<b>⭐</b>المفضلة'+(n?`<i>${n}</i>`:'')};cnt();
 if(typeof favSave==='function'){const _fs=favSave;favSave=function(a){_fs(a);cnt()}}
 // اسم البروكر ورقمه فوق في الصفحة الرئيسية
 const L=document.getElementById('landing');if(L){new MutationObserver(()=>{const y=L.querySelector('.lnav .lby');if(y&&!y.dataset.tel){y.dataset.tel='1';y.innerHTML=`${esc(BROKER_NAME)}<small class="lby2">${esc(BROKER_TEL)}</small>`}const br=L.querySelector('.lnav .lbrand');if(br&&!br.dataset.nm){br.dataset.nm='1';br.innerHTML=`<b>🧭</b> ${esc(APP_NAME)} <small style="opacity:.7;font-weight:400">${esc(APP_NAME_EN)}</small>`}}).observe(L,{childList:true})}
 (function(){document.title=APP_NAME+' · '+APP_NAME_EN;const h=document.querySelector('#side header h1');if(h)h.textContent='🧭 '+APP_NAME})();
 const y=document.querySelector('#landing .lnav .lby');if(y&&!y.dataset.tel){y.dataset.tel='1';y.innerHTML=`${esc(BROKER_NAME)}<small class="lby2">${esc(BROKER_TEL)}</small>`}
})();
