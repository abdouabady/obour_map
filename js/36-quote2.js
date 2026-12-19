// 36-quote2.js — بوصلة 2.2: «عرض السعر» بشكل جديد
// 1) اختار المشروع  2) اختار الشقة من كروت مرتبة بالنوع (آخر سعر بس)  3) اختار نظام السداد من جدول فيه كل الأنظمة محسوبة على الشقة
// الحساب بيتعمل لوحده مع أي تغيير. الخانات اليدوية والجراج والكلوب وبيانات العميل اتجمعت تحت «تفاصيل».
// نفس دوال 05-quote.js زي ما هي – الملف ده بيرتب الشاشة بس.
(function(){
const M=document.getElementById('qModal');if(!M||typeof qCalc!=='function')return;
const $$=s=>M.querySelector(s);const wrap=id=>{const e=document.getElementById(id);return e?e.closest('.qgrid>div')||e.parentNode:null};
const money=v=>typeof aptMoney==='function'?aptMoney(v):Math.round(v).toLocaleString('en-US');
M.classList.add('q2');
const fs=[...M.querySelectorAll('.qform fieldset')];if(fs.length<4)return;
// ---- 1) الوحدة ----
const g0=fs[0].querySelector('.qgrid');
const unitRow=wrap('qUnit');if(unitRow)unitRow.style.display='none';
g0.insertAdjacentHTML('afterend','<div id="qPick"></div><details class="qman" id="qManU"><summary>✎ تعديل يدوي (الوصف · المساحة · السعر)</summary><div class="qgrid" id="qManUG"></div></details>');
['qType','qArea','qPpm','qPrice'].forEach(id=>{const w=wrap(id);if(w)document.getElementById('qManUG').appendChild(w)});
fs[0].querySelector('legend').innerHTML='<b>1</b> المشروع والشقة';
// ---- 2) نظام السداد ----
const g1=fs[1].querySelector('.qgrid');const planRow=wrap('qPlan');if(planRow)planRow.style.display='none';
g1.insertAdjacentHTML('beforebegin','<div id="qPlans"></div>');
const det1=document.createElement('details');det1.className='qman';det1.innerHTML='<summary>✎ نظام يدوي / تعديل النظام (المقدم · السنين · الخصم · دفعات)</summary>';g1.parentNode.insertBefore(det1,g1);det1.appendChild(g1);
// ---- 3+4) الإضافات وبيانات العميل تحت «تفاصيل» ----
const more=document.createElement('details');more.className='qman qmore';more.innerHTML='<summary>➕ الجراج والكلوب والصيانة وبيانات العميل</summary>';fs[2].parentNode.insertBefore(more,fs[2]);more.appendChild(fs[2]);more.appendChild(fs[3]);
// ---- الأزرار: الحساب أوتوماتيك ----
const bc=document.getElementById('qCalc');if(bc)bc.style.display='none';

let curA=null;
function pickDraw(){const p=DB.projects.find(x=>x.id===$('#qProj').value);const box=document.getElementById('qPick');if(!p){box.innerHTML='';return}
 const L=(typeof aptList==='function'?aptList(p):[]).filter(a=>a.price>0);
 if(!L.length){box.innerHTML='<p class="muted qpk-no">مفيش شقق بسعر متسجلة للمشروع ده – استخدم «تعديل يدوي» تحت.</p>';return}
 const G=(window.APT_GROUPS||[]).map(g=>[g[0],g[1],L.filter(a=>a.br===g[0]).sort((a,b)=>a.price-b.price)]).filter(g=>g[2].length);
 box.innerHTML=`<div class="qpk-h">اختار الشقة <small>(${L.length} · آخر سعر لكل وحدة)</small></div>`+G.map(([k,n,A])=>`<div class="qpk-g"><div class="qpk-gn">${esc(n)}</div><div class="qpk-row">${A.map(a=>`<button type="button" class="qpk${curA&&curA.k===a.k?' on':''}" data-k="${esc(a.k)}"><b>${a.area?(+a.area)+' م²':'—'}</b><span>${money(a.price)}</span>${a.priceAfter?`<em>بعد الخصم ${money(a.priceAfter)}</em>`:''}<small>${esc([a.code,a.floor&&('د '+a.floor),a.garden&&('جاردن '+a.garden)].filter(Boolean).join(' · '))}</small>${typeof pdTag==='function'?pdTag(a.date):''}</button>`).join('')}</div></div>`).join('')}
function pickSet(a){curA=a;if(a.src==='inv'){$('#qUnit').value=String(a.inv);qUnitChange()}else{$('#qUnit').value='';$('#qType').value=a.lbl+(a.code?' – كود '+a.code:'');$('#qArea').value=a.area?String(a.area):'';$('#qPrice').value=String(Math.round(a.price));$('#qPpm').value=a.ppm?String(Math.round(a.ppm)):''}
 M.querySelectorAll('.qpk').forEach(b=>b.classList.toggle('on',b.dataset.k===a.k));plansDraw();qCalc()}
document.getElementById('qPick').addEventListener('click',e=>{const b=e.target.closest('.qpk');if(!b)return;const p=DB.projects.find(x=>x.id===$('#qProj').value);const a=(aptList(p)||[]).find(x=>x.k===b.dataset.k);if(a)pickSet(a)});

function plansDraw(){const p=DB.projects.find(x=>x.id===$('#qProj').value)||{};const box=document.getElementById('qPlans');const PL=p.plans||[];
 const price=parseFloat($('#qPrice').value)||0;const cur=$('#qPlan').value;
 if(!PL.length){box.innerHTML='<p class="muted">مفيش أنظمة سداد متسجلة – اكتب النظام يدوي تحت.</p>';return}
 box.innerHTML=`<div class="qpl-h">اختار نظام السداد ${price?`<small>(محسوب على ${money(price)})</small>`:''}</div><div class="qpl-t">${PL.map((x,i)=>{const c=price&&typeof plCalc==='function'?plCalc(x,price):null;
  const tag=x.freq==='cash'?'كاش':`${+(x.down*100).toFixed(1)}% · ${x.years} سنين`;
  return `<button type="button" class="qpl${String(i)===cur?' on':''}" data-i="${i}"><b>${esc(tag)}</b>${x.discount?`<em>خصم ${+(x.discount*100).toFixed(1)}%</em>`:''}${c?(c.cash?`<span>${money(c.net)}</span>`:`<span>مقدم ${money(c.down)}</span><span class="qpl-m">${money(c.inst)} <small>شهري</small></span>`):''}${c&&c.paid?`<small class="qpl-p">بيتحصّل ${c.paid[1]}: ${money(c.paidAmt)}</small>`:''}<small class="qpl-l">${esc(x.label||'')}</small></button>`}).join('')}<button type="button" class="qpl${cur===''?' on':''}" data-i=""><b>يدوي</b><small class="qpl-l">اكتب النظام بنفسك</small></button></div>`}
document.getElementById('qPlans').addEventListener('click',e=>{const b=e.target.closest('.qpl');if(!b)return;$('#qPlan').value=b.dataset.i;if(b.dataset.i!=='')qPlanChange();else{det1.open=true;qCalc()}plansDraw()});

// لما المشروع يتغير
const oPC=qProjChange;qProjChange=window.qProjChange=function(){curA=null;oPC.apply(this,arguments);pickDraw();
 const p=DB.projects.find(x=>x.id===$('#qProj').value);const L=p&&typeof aptList==='function'?aptList(p).filter(a=>a.price>0):[];
 if(L.length){const a=L.find(x=>x.src==='inv')||L[0];pickSet(a)}else plansDraw()};
$('#qProj').onchange=qProjChange;
// أي تغيير في الخانات = حساب على طول
M.addEventListener('input',e=>{if(e.target.closest('.qform')&&!e.target.matches('#qProjQ')){qCalc();if(e.target.id==='qPrice')plansDraw()}});
M.addEventListener('change',e=>{if(e.target.closest('.qform')&&!e.target.matches('#qProj,#qProjQ')){qCalc()}});
const oOpen=openQuote;openQuote=window.openQuote=function(){const r=oOpen.apply(this,arguments);setTimeout(()=>{pickDraw();plansDraw()},20);return r};
const bq=document.getElementById('bQuote');if(bq)bq.onclick=()=>openQuote();

const css=document.createElement('style');css.textContent=`
#qModal.q2 fieldset{border:1px solid var(--ln,#e5e7eb);border-radius:14px;padding:10px 12px;margin:0 0 10px}
#qModal.q2 legend{font-weight:800;padding:0 6px}
#qModal.q2 legend b{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;background:var(--ac,#0f766e);color:#fff;font-size:12px;margin-inline-end:4px}
#qPick{margin:6px 0}.qpk-h,.qpl-h{font-weight:700;font-size:13px;margin:4px 0 6px}.qpk-h small,.qpl-h small{font-weight:400;color:var(--mt,#64748b)}
.qpk-g{margin-bottom:8px}.qpk-gn{font-size:12px;color:var(--mt,#64748b);margin-bottom:4px;font-weight:700}
.qpk-row{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px;scrollbar-width:thin}
.qpk{flex:0 0 auto;min-width:132px;text-align:start;display:flex;flex-direction:column;gap:2px;padding:8px 10px!important;border-radius:12px!important;border:1px solid var(--ln,#e2e8f0)!important;background:var(--s2,#fff)!important;color:inherit!important;cursor:pointer}
.qpk b{font-size:15px}.qpk span{font-weight:700;color:var(--ac2,#0f766e)}.qpk em{font-style:normal;font-size:11px;color:#15803d}.qpk small{font-size:11px;color:var(--mt,#64748b);min-height:14px}
.qpk.on{border-color:var(--ac,#0f766e)!important;box-shadow:0 0 0 2px var(--ac,#0f766e) inset;background:rgba(15,118,110,.06)!important}
.qpl-t{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
.qpl{text-align:start;display:flex;flex-direction:column;gap:2px;padding:9px 10px!important;border-radius:12px!important;border:1px solid var(--ln,#e2e8f0)!important;background:var(--s2,#fff)!important;color:inherit!important;cursor:pointer}
.qpl b{font-size:14px}.qpl em{font-style:normal;font-size:11.5px;color:#b45309;font-weight:700}.qpl span{font-size:12.5px}.qpl .qpl-m{font-size:15px;font-weight:800;color:var(--ac2,#0f766e)}
.qpl .qpl-l{font-size:11px;color:var(--mt,#64748b)}.qpl .qpl-p{font-size:11px;color:#b45309}
.qpl.on{border-color:var(--ac,#0f766e)!important;box-shadow:0 0 0 2px var(--ac,#0f766e) inset;background:rgba(15,118,110,.06)!important}
#qModal .qman{margin:8px 0;border:1px dashed var(--ln,#e2e8f0);border-radius:12px;padding:4px 10px}
#qModal .qman>summary{cursor:pointer;font-size:12.5px;color:var(--mt,#64748b);font-weight:700;padding:6px 0}
#qModal .qmore fieldset{border:0;padding:0;margin:6px 0}
.qpk-no{margin:6px 0}`;document.head.appendChild(css);
})();
