// ===== v2.7: 🔁 بدائل – لوحة جانبية (الكمبيوتر) / شيت من تحت (الموبايل) =====
// بتعتمد على الوحدات الحقيقية بس (آخر سعر)، من نفس النوع، في مشاريع تانية.
(function(){
const F=n=>Math.round(n).toLocaleString('en-US');
const M=n=>n>=1e6?(n/1e6).toFixed(2).replace(/\.?0+$/,'')+' مليون':F(n);
const isMob=()=>document.body.classList.contains('mob')||window.BOUSLA_WIDE===false;
const BR={'1':'غرفة','2':'غرفتين','3':'3 غرف','4':'4 غرف'};
let POOL=null,POOLV='';
function pool(){const v=(window.DATA_VERSION||'')+DB.projects.length;if(POOL&&POOLV===v)return POOL;POOL=[];POOLV=v;
 DB.projects.forEach(p=>{let L=[];try{L=aptList(p)||[]}catch(e){}L.forEach(a=>{if(a.src==='inv'&&a.price>0&&a.area>0)POOL.push({p,a})})});return POOL}
function dist(p,q){const A=p.location,B=q.location;if(!A||!B||!isFinite(A.lat)||!isFinite(B.lat))return 1e9;const R=6371,dl=(B.lat-A.lat)*Math.PI/180,dn=(B.lng-A.lng)*Math.PI/180;const x=Math.sin(dl/2)**2+Math.cos(A.lat*Math.PI/180)*Math.cos(B.lat*Math.PI/180)*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(x))}
function lists(p,a){const P=pool().filter(x=>x.p.id!==p.id&&x.a.br===a.br&&!!(x.a.garden)===!!(a.garden));
 const near10=P.filter(x=>Math.abs(x.a.price-a.price)<=a.price*0.15);const price=(near10.length>=3?near10:P.filter(x=>Math.abs(x.a.price-a.price)<=a.price*0.25)).sort((x,y)=>Math.abs(x.a.price-a.price)-Math.abs(y.a.price-a.price)).slice(0,5);
 const area=P.filter(x=>Math.abs(x.a.area-a.area)<=10).sort((x,y)=>x.a.price-y.a.price).slice(0,5);
 const near=P.filter(x=>Math.abs(x.a.price-a.price)<=a.price*0.15).map(x=>({...x,d:dist(p,x.p)})).filter(x=>x.d<1e8).sort((x,y)=>x.d-y.d).slice(0,5);
 return {price,area,near}}
function diffTxt(a,b){const out=[];const dp=b.price-a.price;if(Math.abs(dp)>=10000)out.push(dp<0?`<span class="al-dn">أرخص بـ${M(-dp)}</span>`:`<span class="al-up">أغلى بـ${M(dp)}</span>`);else out.push('نفس السعر تقريبًا');
 const da=Math.round(b.area-a.area);if(Math.abs(da)>=1)out.push(da>0?`أكبر بـ${da} م²`:`أصغر بـ${-da} م²`);return out.join(' · ')}
function rowHtml(base,x,i,tab){const a=x.a,p=x.p;const dt=a.date?String(a.date).slice(5).split('-').reverse().join('/'):'';
 return `<div class="al-row"><div class="al-i"><b>${esc(p.name_ar)}</b><small>${esc(typeof areaName==='function'?areaName(p.area):'')}${x.d!=null&&x.d<1e8?` · ${x.d<1?'أقل من 1':Math.round(x.d)} كم`:''}</small>
  <div class="al-u">${esc((a.lbl||'').split('–')[0].replace(/\d+(?:\.\d+)?\s*م²?/g,'').trim())} · ${F(a.area)} م²${a.garden?' + جاردن':''}</div>
  <div class="al-p"><b>${F(a.price)}</b>${a.priceAfter?`<small> · بعد الخصم ${F(a.priceAfter)}</small>`:''}${dt?`<small class="al-dt">📅 ${dt}</small>`:''}</div>
  <div class="al-d">${diffTxt(base,a)}</div></div>
  <div class="al-b"><button type="button" class="light" data-al="open" data-t="${tab}" data-i="${i}">فتح</button><button type="button" class="on" data-al="quote" data-t="${tab}" data-i="${i}">💰 عرض سعر</button><button type="button" class="light" data-al="wa" data-t="${tab}" data-i="${i}">📲 واتساب</button></div></div>`}
let CUR=null;
function panel(){let P=document.getElementById('altPanel');if(P)return P;P=document.createElement('div');P.id='altPanel';P.innerHTML='<div class="al-bg"></div><div class="al-box" role="dialog" aria-label="وحدات بديلة"><div class="al-top"><b>🔁 بدائل</b><button type="button" class="light al-x" aria-label="قفل">✕</button></div><div class="al-base"></div><div class="al-tabs"></div><div class="al-list"></div></div>';document.body.appendChild(P);
 P.querySelector('.al-bg').onclick=close;P.querySelector('.al-x').onclick=close;
 P.querySelector('.al-tabs').onclick=e=>{const t=e.target.closest('[data-tab]');if(t)draw(t.dataset.tab)};
 P.querySelector('.al-list').onclick=e=>{const b=e.target.closest('[data-al]');if(!b||!CUR)return;const x=CUR.L[b.dataset.t][+b.dataset.i];if(!x)return;
  if(b.dataset.al==='wa'){window.open('https://wa.me/?text='+encodeURIComponent(window.bouslaUnitMsg?bouslaUnitMsg(x.p,x.a):x.p.name_ar),'_blank');return}
  close();openProject(x.p.id,true);setTimeout(()=>{const c=document.querySelector(`#detail .apt[data-ak="${CSS.escape(x.a.k)}"]`);if(!c)return;c.scrollIntoView({block:'center'});c.classList.add('rec-hl');setTimeout(()=>c.classList.remove('rec-hl'),2200);if(b.dataset.al==='quote'){const q=c.querySelector('.apt-q');if(q)setTimeout(()=>q.click(),250)}},500)};
 return P}
const TABS=[['price','💰 نفس السعر'],['area','📐 نفس المساحة'],['near','📍 الأقرب']];
function draw(tab){const P=panel();CUR.tab=tab;P.querySelector('.al-tabs').innerHTML=TABS.map(([k,n])=>`<button type="button" class="${k===tab?'on':'light'}" data-tab="${k}">${n} <small>${CUR.L[k].length}</small></button>`).join('');
 const L=CUR.L[tab];P.querySelector('.al-list').innerHTML=L.length?L.map((x,i)=>rowHtml(CUR.a,x,i,tab)).join(''):'<p class="muted al-empty">مفيش بدائل قريبة متسجلة في التاب ده – جرّب تاب تاني.</p>'}
function open(p,a){CUR={p,a,L:lists(p,a)};const P=panel();
 P.querySelector('.al-base').innerHTML=`بدائل لـ <b>${esc(BR[a.br]||(a.lbl||'').split('–')[0].trim())} ${F(a.area)} م²${a.garden?' + جاردن':''}</b> – ${F(a.price)} <small>(${esc(p.name_ar)})</small>`;
 const first=TABS.find(t=>CUR.L[t[0]].length);draw(first?first[0]:'price');P.classList.add('open');document.body.classList.add('al-on');
 if(isMob()){try{history.pushState({alt:1},'')}catch(e){}}}
function close(){const P=document.getElementById('altPanel');if(!P||!P.classList.contains('open'))return;P.classList.remove('open');document.body.classList.remove('al-on');if(isMob()&&history.state&&history.state.alt){try{history.back()}catch(e){}}}
window.addEventListener('popstate',()=>{const P=document.getElementById('altPanel');if(P&&P.classList.contains('open')){P.classList.remove('open');document.body.classList.remove('al-on')}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
document.getElementById('detail').addEventListener('click',e=>{const b=e.target.closest('.apt-alt');if(!b)return;e.stopPropagation();const c=b.closest('.apt');const p=DB.projects.find(x=>x.id===sel)||document.getElementById('detail')._upP;if(!p||!c)return;
 const a=(aptList(p)||[]).find(z=>z.k===c.dataset.ak);if(a)open(p,a)},true);
window.bouslaAlt=open;

// ---------- الموبايل: الكيبورد مايفتحش لوحده ----------
(function(){const coarse=()=>window.matchMedia&&matchMedia('(pointer:coarse)').matches;let tapT=null,tapAt=0;
 document.addEventListener('pointerdown',e=>{tapT=e.target;tapAt=Date.now()},true);
 const orig=HTMLElement.prototype.focus;
 HTMLElement.prototype.focus=function(){if(coarse()&&/^(INPUT|TEXTAREA)$/.test(this.tagName)){const t=tapT,ok=t&&Date.now()-tapAt<800&&(t===this||(t.closest&&(t.closest('label')===this.closest('label')&&this.closest('label'))||t.closest&&t.closest('[data-focus-ok],.gs-btn,[aria-label*="بحث"]')));if(!ok)return}return orig.apply(this,arguments)};
})();
})();

// ===== v2.7.1: مفيش «وحدات وهمية» =====
// الكروت وعرض السعر والبدائل بيعرضوا الوحدات الحقيقية بس (اللي المطور بعتها بالسعر والمساحة).
// الأمثلة (examples) وسطور الأنواع والتايبات مش بتتحول لوحدات في أي مشروع فيه وحدات حقيقية،
// وأسعار الكاش/بعد الخصم من الأمثلة مش بتبقى كارت لوحدها أبدًا.
(function(){if(typeof aptList!=='function')return;const o=aptList;
 aptList=window.aptList=function(p){const R=o.apply(this,arguments)||[];const hasInv=R.some(a=>a.src==='inv');
  if(hasInv)return R.filter(a=>a.src==='inv');
  return R.filter(a=>!(a.src==='ex'&&/كاش|cash|بعد\s*(?:ال)?خصم|خصم\s*\d+/i.test(String((a.ref&&(a.ref.price+' '+a.ref.unit))||'')+' '+(a.lbl||'')))).map(a=>{if(!a._tagged){a._tagged=1;a.from=true;a.lbl='سعر بداية من رسالة المطور – '+(a.lbl||'')}return a})}})();
