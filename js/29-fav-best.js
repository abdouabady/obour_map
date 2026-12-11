// ===== ⭐ المفضلة: «الأحسن في العبور» – غرفتين و3 غرف =====
// ملف من ملفات أطلس المشاريع – بيتحمل بعد 28-masterplan-study.js
// بيتحسب لوحده كل مرة من بيانات المشاريع (مش متخزن)، فأي سعر جديد يدخل الأطلس يظهر هنا على طول.
// لكل نوع (غرفتين / 3 غرف): أقل قسط شهري · أقل مقدم · أقل سعر متر · أقل سعر وحدة – من كل مشاريع العبور (الجديدة والقديمة).

var BEST_TOP=5,bestTab='2',bestSort={};
const BEST_KINDS=[['inst','💳 أقل قسط شهري'],['down','💵 أقل مقدم'],['ppm','📐 أقل سعر متر'],['price','🏷 أقل سعر وحدة']];
function bestCollect(br){const out=[];const keep={};
 for(const p of DB.projects){if(!/^(new|old)$/.test(String(p.area||'')))continue;// مشاريع العبور بس
  const mixed=typeof secBoth==='function'&&secBoth(p);const prev=secSel[p.id];if(mixed)secSel[p.id]='r';
  try{aptList(p).filter(a=>a.br===br&&a.price>0).forEach(a=>{let best={inst:null,down:null};
    aptRows(p,a).forEach(r=>{const c=r.c;if(!c||c.cash)return;if(c.inst>0&&(!best.inst||c.inst<best.inst.c.inst))best.inst=r;if(c.down>0&&(!best.down||c.down<best.down.c.down))best.down=r});
    out.push({p,a,bi:best.inst,bd:best.down})})}catch(e){}
  if(mixed)secSel[p.id]=prev}
 return out}
function bestVal(k,o){return k==='inst'?(o.bi?o.bi.c.inst:null):k==='down'?(o.bd?o.bd.c.down:null):k==='ppm'?o.a.ppm:o.a.price}
function bestList(br,k){// أحسن وحدة في كل مشروع، وبعدين ترتيب المشاريع – عشان القايمة ماتتملاش بمشروع واحد
 const per={};bestCollect(br).forEach(o=>{const v=bestVal(k,o);if(!(v>0))return;const cur=per[o.p.id];if(!cur||v<bestVal(k,cur))per[o.p.id]=o});
 return Object.values(per).sort((x,y)=>bestVal(k,x)-bestVal(k,y))}
function bestCard(o,k,i){const {p,a}=o;const f=x=>x?fmt(Math.round(x)):'—';const r=k==='down'?o.bd:o.bi;
 const tags=[a.from?'<i class="bt-w">«يبدأ من»</i>':'',a.est?'<i class="bt-w">تقديري</i>':'',a.src==='inv'?'<i class="bt-ok">متاح</i>':''].join('');
 const plan=(k==='inst'||k==='down')&&r?`<div class="bc-pl">${esc(r.x.label||'')} · مقدم ${f(r.c.down)} · قسط ${f(r.c.inst)} · ${typeof mFull==='function'?mFull(r.c.n):r.c.n+' شهر'}</div>`:'';
 const big=k==='inst'?`${f(bestVal(k,o))} <small>شهري</small>`:k==='down'?`${f(bestVal(k,o))} <small>مقدم</small>`:k==='ppm'?`${f(a.ppm)} <small>ج/م²</small>`:`${f(a.price)} <small>ج</small>`;
 return `<div class="bc" data-bpid="${esc(p.id)}" data-bar="${a.area||''}" data-bpr="${Math.round(a.price)}"><span class="bc-n">${i+1}</span>
  <div class="bc-b"><small>${esc(p.name_ar)} · ${esc(areaName(p.area))}</small><b>${esc(a.lbl)}${a.code?` <i class="bc-c">${esc(a.code)}</i>`:''} ${tags}</b>
  <div class="bc-big">${big}</div><div class="bc-k">${a.area?fmt(a.area)+' م² · ':''}${f(a.price)} ج · ${a.ppm?f(a.ppm)+' ج/م²':''}${a.date?' · '+esc(a.date):''}</div>${plan}</div></div>`}
function bestHtml(){const has=br=>bestCollect(br).length;const n2=has('2'),n3=has('3');if(!n2&&!n3)return '';
 const tab=bestTab==='3'&&n3?'3':(n2?'2':'3');
 const blocks=BEST_KINDS.map(([k,t])=>{const L=bestList(tab,k);if(!L.length)return '';const all=bestSort[tab+k];
  return `<div class="bk"><h4>${t} <small>${L.length} مشروع</small></h4>${L.slice(0,all?99:BEST_TOP).map((o,i)=>bestCard(o,k,i)).join('')}${L.length>BEST_TOP?`<button type="button" class="light bk-more" data-bmore="${tab+k}">${all?'اعرض أقل':'اعرض الكل ('+L.length+')'}</button>`:''}</div>`}).join('');
 return `<div class="lsec lbest"><h2>⭐ الأحسن في العبور</h2><p class="lb-sub">محسوبة لوحدها من آخر أسعار في الأطلس – أحسن وحدة في كل مشروع، والأنظمة محسوبة على سعرها.</p>
  <div class="lb-tabs"><button type="button" class="${tab==='2'?'on':''}" data-btab="2">🛏 غرفتين <i>${n2}</i></button><button type="button" class="${tab==='3'?'on':''}" data-btab="3">🛏🛏 3 غرف <i>${n3}</i></button></div>
  <div class="lb-grid">${blocks}</div></div>`}

function bestInject(force){const L=document.getElementById('landing');if(!L||!L.querySelector('.lhero'))return;const old=L.querySelector('.lbest');if(old&&!force)return;
 const h=bestHtml();if(old)old.remove();if(!h)return;const fav=L.querySelector('.lfav'),first=L.querySelector('.lsec');
 (fav||first)?(fav||first).insertAdjacentHTML('beforebegin',h):L.insertAdjacentHTML('beforeend',h);
 if(!L._bestBound){L._bestBound=true;L.addEventListener('click',e=>{const t=e.target.closest('[data-btab]');if(t){e.stopPropagation();bestTab=t.dataset.btab;bestInject(true);return}
  const m=e.target.closest('[data-bmore]');if(m){e.stopPropagation();bestSort[m.dataset.bmore]=!bestSort[m.dataset.bmore];bestInject(true);return}
  const c=e.target.closest('[data-bpid]');if(!c)return;e.stopPropagation();const p=DB.projects.find(x=>x.id===c.dataset.bpid);if(!p)return;
  L.style.display='none';if(typeof secBoth==='function'&&secBoth(p))secSel[p.id]='r';goHome();openProject(p.id,null);if(typeof aptFocusOn==='function')aptFocusOn(p,+c.dataset.bar,+c.dataset.bpr)},true)}}
(function(){const L=document.getElementById('landing');if(L){let t=0;new MutationObserver(()=>{clearTimeout(t);t=setTimeout(()=>bestInject(false),40)}).observe(L,{childList:true})}})();
// زرار «⭐ المفضلة» فوق ينزل على «الأحسن في العبور» الأول
if(typeof favOpen==='function'){favOpen=function(){landingOpen();setTimeout(()=>{bestInject(false);if(typeof favInject==='function')favInject();const L=document.getElementById('landing'),s=L&&(L.querySelector('.lbest')||L.querySelector('.lfav'));if(!s)return;const i=L.querySelector('#lQ');if(i&&document.activeElement===i)i.blur();L.scrollTo({top:s.offsetTop-10,behavior:'smooth'});setTimeout(()=>{if(Math.abs(s.getBoundingClientRect().top)>40)s.scrollIntoView({behavior:'smooth',block:'start'})},350)},250)};const b=$('#bFav');if(b)b.onclick=favOpen}

// ===== 💰 ميزانية العميل: اكتب المقدم والقسط → أقرب شقق + نظام سداد بأرقامها =====
var budIn={down:'',month:'',br:'',reg:'obour'};
function budNum(v){v=String(v||'').replace(/[,\s]/g,'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));let n=parseFloat(v);if(!isFinite(n)||n<=0)return null;if(/(الف|ألف|k)/i.test(v))n*=1000;else if(/(مليون|m)/i.test(v))n*=1e6;else if(n<1000)n*=1000;return n}
function budFind(bd,bm,br,reg){const R=[];
 for(const p of DB.projects){if(reg==='obour'&&!/^(new|old)$/.test(String(p.area||'')))continue;const mixed=typeof secBoth==='function'&&secBoth(p);const prev=secSel[p.id];if(mixed)secSel[p.id]='r';
  try{aptList(p).filter(a=>a.price>0&&(!br||a.br===br)&&!/^(shop|office|clinic|pharm)$/.test(a.br)).forEach(a=>aptRows(p,a).forEach(r=>{const c=r.c;if(!c||c.cash||!(c.inst>0))return;
   const fd=bd?c.down/bd:1,fm=bm?c.inst/bm:1;const fit=fd<=1.03&&fm<=1.03;const over=Math.max(fd,fm);const score=fit?(bd?Math.abs(1-fd):0)+(bm?Math.abs(1-fm):0):over;
   R.push({p,a,r,fit,over,score})}))}catch(e){}if(mixed)secSel[p.id]=prev}
 const best={};R.forEach(o=>{const k=o.p.id+(o.fit?'f':'n');const cur=best[k];if(!cur||(o.fit?o.score<cur.score:o.over<cur.over))best[k]=o});
 const V=Object.values(best);const fit=V.filter(o=>o.fit).sort((x,y)=>x.score-y.score);const fitIds=new Set(fit.map(o=>o.p.id));
 const near=V.filter(o=>!o.fit&&!fitIds.has(o.p.id)).sort((x,y)=>x.over-y.over);return {fit,near}}
function budCard(o,bd,bm){const {p,a,r}=o;const c=r.c;const f=x=>fmt(Math.round(x));
 const ex=(r.x.extra||[]).map(e=>`${f(c.net*e.pct)} بعد ${typeof mYears==='function'?mYears(e.month):e.month+' شهر'}`).join(' · ');
 const need=!o.fit?[bd&&c.down>bd*1.03?`المقدم أعلى بـ${f(c.down-bd)}`:'',bm&&c.inst>bm*1.03?`القسط أعلى بـ${f(c.inst-bm)}`:''].filter(Boolean).join(' · '):'';
 return `<div class="bc bu" data-bpid="${esc(p.id)}" data-bar="${a.area||''}" data-bpr="${Math.round(a.price)}"><div class="bc-b"><small>${esc(p.name_ar)} · ${esc(areaName(p.area))}</small>
  <b>${esc(a.lbl)}${a.code?` <i class="bc-c">${esc(a.code)}</i>`:''}${a.from?' <i class="bt-w">«يبدأ من»</i>':''}${a.src==='inv'?' <i class="bt-ok">متاح</i>':''}</b>
  <div class="bu-k"><span>مقدم <b>${f(c.down)}</b></span><span>قسط <b>${f(c.inst)}</b></span><span>${typeof mFull==='function'?mFull(c.n):c.n+' شهر'}</span></div>
  <div class="bc-k">${a.area?fmt(a.area)+' م² · ':''}${f(a.price)} ج${c.net&&Math.round(c.net)!==Math.round(a.price)?` (بعد الخصم ${f(c.net)})`:''} · ${esc(r.x.label||'')}${ex?' · دفعات: '+ex:''}</div>${need?`<div class="bu-need">⚠️ ${need}</div>`:''}</div></div>`}
function budHtml(){const bd=budNum(budIn.down),bm=budNum(budIn.month);let res='';
 if(bd||bm){const {fit,near}=budFind(bd,bm,budIn.br,budIn.reg);
  res=`<div class="bu-res">${fit.length?`<h4>✅ تناسبه (${fit.length} مشروع) – الأقرب لميزانيته الأول</h4><div class="bu-list">${fit.slice(0,budIn.all?99:8).map(o=>budCard(o,bd,bm)).join('')}</div>${fit.length>8?`<button type="button" class="light bk-more" data-buall="1">${budIn.all?'اعرض أقل':'اعرض الكل ('+fit.length+')'}</button>`:''}`:'<h4>مفيش حاجة داخلة في الميزانية دي بالظبط</h4>'}
   ${near.length?`<h4>🔸 قريبة منها (محتاجة زيادة بسيطة)</h4><div class="bu-list">${near.slice(0,4).map(o=>budCard(o,bd,bm)).join('')}</div>`:''}</div>`}
 return `<div class="bu-box"><h3>💰 ميزانية العميل</h3><div class="bu-f">
  <label>المقدم<input id="buDown" inputmode="numeric" placeholder="مثلاً 300 ألف" value="${esc(budIn.down)}"></label>
  <label>القسط الشهري<input id="buMonth" inputmode="numeric" placeholder="مثلاً 20 ألف" value="${esc(budIn.month)}"></label>
  <label>النوع<select id="buBr"><option value="">أي نوع</option>${[['1','غرفة'],['2','غرفتين'],['3','3 غرف'],['4','4 غرف'],['duplex','دوبلكس'],['villa','فيلات وتاون']].map(([v,t])=>`<option value="${v}" ${budIn.br===v?'selected':''}>${t}</option>`).join('')}</select></label>
  <label>المنطقة<select id="buReg"><option value="obour" ${budIn.reg==='obour'?'selected':''}>العبور</option><option value="all" ${budIn.reg==='all'?'selected':''}>كل المناطق</option></select></label></div>
  <p class="lb-sub">اكتب الرقم عادي (300000) أو مختصر (300 = 300 ألف). ممكن تكتب المقدم بس أو القسط بس.</p>${res}</div>`}
function budRender(){const L=document.getElementById('landing');const box=L&&L.querySelector('.bu-box');if(!box)return;const f=document.activeElement&&document.activeElement.id;const n=document.createElement('div');n.innerHTML=budHtml();box.replaceWith(n.firstElementChild);if(f&&/^bu/.test(f)){const el=document.getElementById(f);if(el){el.focus();if(el.setSelectionRange&&el.value)el.setSelectionRange(el.value.length,el.value.length)}}}
(function(){const _bh=bestHtml;bestHtml=function(){const h=_bh();const b=budHtml();if(!h)return `<div class="lsec lbest">${b}</div>`;return h.replace('<div class="lb-tabs">',b+'<div class="lb-tabs">')}})();
(function(){const L=document.getElementById('landing');if(!L)return;let t=0;
 L.addEventListener('input',e=>{const el=e.target;if(el.id==='buDown'){budIn.down=el.value}else if(el.id==='buMonth'){budIn.month=el.value}else return;budIn.all=false;clearTimeout(t);t=setTimeout(budRender,350)});
 L.addEventListener('change',e=>{const el=e.target;if(el.id==='buBr'){budIn.br=el.value}else if(el.id==='buReg'){budIn.reg=el.value}else return;budRender()});
 L.addEventListener('click',e=>{if(e.target.closest('[data-buall]')){e.stopPropagation();budIn.all=!budIn.all;budRender()}},true)})();
