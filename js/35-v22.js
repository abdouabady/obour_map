// 35-v22.js — بوصلة 2.2: آخر سعر + تاريخ السعر · سعر قديم للعلم · سعر المتر بعد الخصم · نشاط المطور · عروض من غير تاريخ · رقم النسخة
// ملف من ملفات الأطلس – بيتحمل بعد 34-price-dates.js. مبيغيرش في البيانات، بيغير طريقة العرض بس.
(function(){
window.APP_VER=window.APP_VER||'2.9.5';
const MS=864e5;
const age=d=>typeof pdAge==='function'?pdAge(d):null;
const money=v=>typeof aptMoney==='function'?aptMoney(v):Math.round(v).toLocaleString('en-US');

// ---------- 1) نفس الوحدة اتبعتت أكتر من مرة بأسعار مختلفة: الكارت بيعرض آخر سعر، والقديم يبقى «تاريخ السعر» ----------
const KW=[/لاجون|lagoon/i,/روف|roof/i,/جاردن|garden|حديق/i,/كورنر|corner|ناصي/i,/فوري|rtm|ready/i,/أرضي|ارضي|ground/i,/دوبلكس|duplex/i,/بنتهاوس|penthouse/i,/بحري/i];
const sig=a=>KW.map(r=>r.test((a.lbl||'')+' '+(a.view||''))?1:0).join('');
const normCode=c=>String(c||'').toUpperCase().replace(/[\s–—_]/g,'-').replace(/-+/g,'-').replace(/^-|-$/g,'');
function sameUnit(x,y){
 if(x.src!=='inv'||y.src!=='inv')return false;
 const cx=normCode(x.code),cy=normCode(y.code);
 if(cx&&cy)return cx===cy;
 if(cx||cy)return false;
 if(!x.area||!y.area||Math.abs(x.area-y.area)>0.6)return false;
 if((+x.garden||0)!==(+y.garden||0))return false;
 if(x.br!==y.br)return false;
 if(x.floor&&y.floor&&x.floor!==y.floor)return false;
 if(sig(x)!==sig(y))return false;
 if(!x.date||!y.date||x.date===y.date)return false; // نفس اليوم = غالبًا وحدتين مختلفين
 return true}
if(typeof aptList==='function'){const o=aptList;aptList=window.aptList=function(p){const R=o(p);const out=[];const gone=new Set();
 const inv=R.filter(a=>a.src==='inv').sort((a,b)=>(b.date||'').localeCompare(a.date||''));
 inv.forEach(a=>{if(gone.has(a))return;const old=inv.filter(b=>b!==a&&!gone.has(b)&&(b.date||'')<=(a.date||'')&&sameUnit(a,b));
  if(old.length){old.forEach(b=>gone.add(b));a.hist=old.map(b=>({price:b.price,priceAfter:b.priceAfter,date:b.date,note:b.note,k:b.k}))}});
 R.forEach(a=>{if(!gone.has(a))out.push(a)});return out}}
function histHtml(a){if(!a.hist||!a.hist.length)return '';const all=[{price:a.price,date:a.date,cur:1}].concat(a.hist);
 const rows=all.map((h,i)=>{const nx=all[i+1];let ch='';if(nx&&nx.price){const d=(h.price-nx.price)/nx.price;ch=Math.abs(d)<0.0005?'<i class="ph-eq">=</i>':d>0?`<i class="ph-up">▲ ${(d*100).toFixed(1)}%</i>`:`<i class="ph-dn">▼ ${(Math.abs(d)*100).toFixed(1)}%</i>`}
  return `<tr class="${h.cur?'ph-cur':''}"><td>${typeof pdTag==='function'?pdTag(h.date,true):esc(h.date||'')}</td><td><b>${money(h.price)}</b>${h.priceAfter?` <small>(بعد الخصم ${money(h.priceAfter)})</small>`:''}</td><td>${ch}${h.cur?' <small class="ph-now">الحالي</small>':''}</td></tr>`}).join('');
 return `<details class="ph"><summary>📈 تاريخ السعر (${a.hist.length} سعر أقدم)</summary><table>${rows}</table></details>`}

// ---------- 2) الكارت: تاريخ السعر + «سعر قديم – للعلم» + سعر المتر بعد الخصم ----------
if(typeof aptCard==='function'){const o=aptCard;aptCard=window.aptCard=function(p,a){let h=o(p,a);
 const ag=age(a.date);
 if(a.src==='inv'&&ag!=null&&ag>30)h=h.replace(/(<div class="apt-n">[^]*?)(<\/div>)/,`$1 <i class="apt-t old" title="آخر رسالة بالسعر ده من ${ag} يوم – السعر لسه محسوب ومعروض عادي، بس اتأكد من المطور قبل ما تبعته">سعر قديم – للعلم</i>$2`);
 if(a.priceAfter&&a.area){const pa=a.priceAfter/a.area;h=h.replace(/(<small>سعر المتر<\/small><b>[^<]*<\/b>)/,`$1<small class="apt-af">بعد الخصم ≈ ${money(pa)}</small>`)}
 const hh=histHtml(a);if(hh)h=h.replace(/(<details class="apt-pl")/,hh+'$1');
 return h}}

// ---------- 3) العروض اللي من غير تاريخ انتهاء: بعد 14 يوم تتعلّم «اتأكد» ----------
function offerTag(o){if(o.until)return '';const ad=o.added||'';const ag=age(ad);if(ag!=null&&ag<=14)return '';return ` <small class="of-chk" title="${ad?'العرض متسجل من '+ag+' يوم ومالوش تاريخ انتهاء':'العرض مالوش تاريخ انتهاء ولا تاريخ إضافة'}">⚠ من غير تاريخ – اتأكد</small>`}
window.offerTag=offerTag;
if(typeof aptHtml==='function'){const o=aptHtml;aptHtml=window.aptHtml=function(p){let h=o(p);const OF=(p.offers||[]);
 OF.forEach(of=>{const t=offerTag(of);if(!t)return;const s='🎁 '+esc(of.text);const i=h.indexOf(s);if(i>=0)h=h.slice(0,i+s.length)+t+h.slice(i+s.length)});return h}}

// ---------- 4) نشاط المطور: ليبل جنب اسمه ----------
window.devAct=function(id){const d=(DB.developers||[]).find(x=>x.id===id)||{};const ps=DB.projects.filter(p=>p.developer===id);
 let last=d.last_msg||'';ps.forEach(p=>(p.inventory||[]).forEach(u=>{if(u.date&&u.date>last)last=u.date}));
 const n=ps.reduce((s,p)=>s+(p.inventory||[]).length,0);const ag=age(last);
 const c=ag==null?'da-none':ag<=3?'da-hot':ag<=14?'da-ok':'da-cold';
 const t=ag==null?'مفيش نشاط متسجل':ag<=0?'نشط النهارده':ag===1?'نشط امبارح':'آخر نشاط من '+ag+' يوم';
 return {n,last,ag,c,t}};
window.devBadge=function(id,short){const a=devAct(id);return `<i class="dact ${a.c}" title="آخر رسالة أسعار في جروب المطور${a.last?' – '+(typeof pdFmt==='function'?pdFmt(a.last):a.last):''} · ${a.n} وحدة متاحة متسجلة">${short?'':'● '}${esc(a.t)}${a.n?' · '+a.n+' وحدة':''}</i>`};
if(typeof openProject==='function'){const o=openProject;openProject=window.openProject=function(id,fly){const r=o.apply(this,arguments);try{const p=DB.projects.find(x=>x.id===id);const D=document.getElementById('detail');
  if(p&&p.developer&&D){const l=D.querySelector('.en .devlink');if(l&&!l.parentNode.querySelector('.dact'))l.insertAdjacentHTML('afterend',' '+devBadge(p.developer))}}catch(e){}return r}}
// كروت القايمة
new MutationObserver(()=>{document.querySelectorAll('#list .card').forEach(c=>{if(c.dataset.da)return;c.dataset.da=1;const p=DB.projects.find(x=>x.id===c.dataset.id);const d=c.querySelector('.dev');if(p&&d&&p.developer){const a=devAct(p.developer);d.insertAdjacentHTML('beforeend',` <i class="dact sm ${a.c}" title="${esc(a.t)}"></i>`)}})}).observe(document.getElementById('list')||document.body,{childList:true,subtree:true});

// ---------- 5) رقم النسخة ----------
window.dataNo=function(){return window.DATA_SEQ?('#'+window.DATA_SEQ):''};
window.verLine=function(){const v=window.DATA_VERSION||'';const vt=v.replace(/^(\d{4})-(\d\d)-(\d\d)_?(\d\d)?(\d\d)?.*/,(m,y,mo,d,h,mi)=>`${+d}/${+mo}`+(h?` ${h}:${mi}`:''));
 return `الأبلكيشن v${window.APP_VER} · الداتا ${dataNo()} (${vt})`};
function stamp(){const s=document.getElementById('stats');if(s&&!document.getElementById('verTag')){s.insertAdjacentHTML('afterend',`<div id="verTag" class="vertag" title="رقم نسخة الأبلكيشن ورقم تحديث الداتا">${verLine()}</div>`)}}
setTimeout(stamp,300);
// رقم النسخة في آخر الصفحة من تحت (الويب على الكمبيوتر)
function footStamp(){if(document.getElementById('verFoot'))return;const f=document.createElement('div');f.id='verFoot';f.title='رقم نسخة الأبلكيشن ورقم تحديث الداتا';f.textContent='بوصلة · '+verLine();document.body.appendChild(f)}
setTimeout(footStamp,350);
(function(){const c=document.createElement('style');c.textContent=`#verFoot{position:fixed;bottom:6px;left:10px;z-index:3900;font-size:11.5px;color:#475569;background:rgba(255,255,255,.88);border:1px solid #e2e8f0;border-radius:999px;padding:2px 10px;direction:rtl;pointer-events:none;box-shadow:0 1px 4px rgba(0,0,0,.08)}
body.dark #verFoot,[data-theme=dark] #verFoot{background:rgba(15,23,42,.85);color:#cbd5e1;border-color:#334155}
body.mob #verFoot{display:none}@media (max-width:820px){#verFoot{display:none}}@media print{#verFoot{display:none}}`;document.head.appendChild(c)})();

const css=document.createElement('style');css.textContent=`
.ph{margin:6px 10px 0;border:1px dashed var(--ln,#e2e8f0);border-radius:10px;padding:2px 8px;font-size:12.5px}
.ph summary{cursor:pointer;color:var(--mt,#64748b);font-weight:600;padding:4px 0}
.ph table{width:100%;border-collapse:collapse;margin:4px 0}.ph td{padding:4px 4px;border-top:1px solid var(--ln,#eef2f7);vertical-align:middle}
.ph .ph-cur td{background:rgba(34,197,94,.07)}.ph-up{color:#b91c1c;font-style:normal;font-weight:700}.ph-dn{color:#15803d;font-style:normal;font-weight:700}.ph-eq{color:#64748b;font-style:normal}
.ph-now{background:#dcfce7;color:#166534;border-radius:8px;padding:0 6px}
.apt-t.old{background:#fff7ed;color:#c2410c;border:1px solid #fed7aa}
.of-chk{background:#fef3c7;color:#92400e;border-radius:8px;padding:0 6px;font-size:11px;white-space:nowrap}
.dact{font-style:normal;font-size:11px;font-weight:600;padding:1px 8px;border-radius:9px;white-space:nowrap;vertical-align:middle}
.dact.sm{display:inline-block;width:8px;height:8px;padding:0;border-radius:50%;margin-inline-start:4px}
.da-hot{background:#dcfce7;color:#166534}.da-ok{background:#e0f2fe;color:#075985}.da-cold{background:#f1f5f9;color:#64748b}.da-none{background:#f1f5f9;color:#94a3b8}
.dact.sm.da-hot{background:#22c55e}.dact.sm.da-ok{background:#38bdf8}.dact.sm.da-cold{background:#cbd5e1}.dact.sm.da-none{background:#e2e8f0}
.vertag{font-size:11px;opacity:.75;margin-top:2px}body.mob .vertag{display:none}`;document.head.appendChild(css);
})();
