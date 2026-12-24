// ===== v2.8: «عرض للعميل» – كارت الوحدة + الـPDF في مخرج واحد، والخصم ميتطبقش مرتين =====
// ملف من ملفات بوصلة – بيتحمل بعد 40-alternatives.js
// 1) سعرين الوحدة: price (قبل الخصم) · price_after (بعد الخصم) · price_net (السعر نفسه بعد الخصم) · disc_unit (نسبة الخصم اللي جوه السعر)
//    كل الحسابات (كروت الشقق + عرض السعر + عرض العميل) بتمشي على السعر بعد الخصم اللي المطور كاتبه، فالخصم مبيتطبقش مرتين.
// 2) «🪪 للعميل»: زرار واحد بدل (كارت · PDF · واتساب) في كارت الشقة، وبدل (رسالة واتساب · PDF للعميل · طباعة) في عرض السعر.
//    منه: PDF شيك · صورة للواتساب · نص للواتساب. كل اللي بيطلع للعميل من غير تواريخ ولا «حسب المطور» ولا «قابل للتغيير».
(function(){
const $=s=>document.querySelector(s);
const F=n=>isFinite(n)&&n?Math.round(n).toLocaleString('en-US'):'—';
const DUR=m=>{m=Math.round(m||0);if(!m)return '';const y=Math.floor(m/12),r=m%12;const Y=y===1?'سنة':y===2?'سنتين':y>2&&y<11?y+' سنين':y?y+' سنة':'';const R=r===6&&y?'ونص':r?(r===1?'شهر':r===2?'شهرين':r+' شهور'):'';return y&&r&&r!==6?Y+' و'+R:[Y,R].filter(Boolean).join(' ')};
const PCT=d=>'\u2066'+(+(d*100).toFixed(1))+'%\u2069';
const E=s=>typeof esc==='function'?esc(s):String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// ---------- 1) السعر الأساسي للوحدة ----------
function upx(u){u=u||{};const pr=+u.price||0,pa=+u.price_after||0,d0=u.disc_unit!=null&&u.disc_unit!==''?+u.disc_unit:null;
 if(+u.garage_add&&pa)return{net:pa,d:d0!=null?d0:0,list:pr,listReal:!u.list_derived,ga:+u.garage_add};
 if(u.price_net)return{net:pr,d:d0,list:d0!=null&&d0<1?pr/(1-d0):null,listReal:false};
 if(pa&&pa<pr)return{net:pa,d:d0!=null?d0:1-pa/pr,list:pr,listReal:!u.list_derived};
 return{net:null,d:null,list:pr,listReal:true}}
// السعر بعد خصم نظام معيّن (d) – متثبت على رقم المطور
function upNetFor(u,d){const x=upx(u);d=+d||0;if(x.net!=null&&x.d!=null&&Math.abs(d-x.d)<1e-4)return x.net;if(x.ga)return x.list*(1-d)+x.ga;if(x.net==null)return x.list*(1-d);if(x.d==null)return x.net;
 // لو الليستة حقيقية: الفرق بين رقم المطور والليستة بعد خصمها (زي الجراج المضاف) بيفضل ثابت مع أي نظام
 if(x.listReal&&x.list){const ex=x.net-x.list*(1-x.d);if(Math.abs(ex)<=x.list*0.06)return x.list*(1-d)+ex}
 return x.net*(1-d)/(1-x.d)}
window.upx=upx;window.upNetFor=upNetFor;

// كروت الشقق: كل نظام محسوب على السعر المثبت
if(typeof aptRows==='function'&&typeof aptPlans==='function'&&typeof plCalc==='function'){
 const P0=plCalc;
 aptRows=window.aptRows=function(p,a){return aptPlans(p,a).map(o=>{const x=o.x;let c;
  if(a.src==='inv'&&a.ref&&+a.ref.price>0){c=P0(Object.assign({},x,{discount:0}),upNetFor(a.ref,x.discount||0))}
  else{const skip=a.afterOnly&&x.discount;c=P0(skip?Object.assign({},x,{discount:0}):x,a.price)}
  return{o,x,c,skipDisc:false}})}}

// ===== ⚠️ أنظمة محتاجة تأكيد: نظام خصمه مختلف عن العرض الساري («خصم 15% على كل الأنظمة» / «خصم كاش 30%») =====
// بيرجع {رقم النظام: السبب}. العرض الساري = عرض ملوش تاريخ انتهاء أو تاريخه لسه مجاش.
function planFlags(p){const out={};if(!p)return out;const td=new Date().toISOString().slice(0,10);
 const N=v=>Math.round((+v||0)*1000)/10;
 (p.offers||[]).filter(o=>o&&o.text&&!(o.until&&o.until<td)).forEach(o=>{const t=String(o.text).replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c));
  const all=t.match(/خصم\s*(\d+(?:\.\d+)?)\s*%\s*(?:على|ل)\s*(?:كل|جميع)\s*(?:ال)?(?:أنظمة|انظمة|الأنظمة)/);
  const cash=t.match(/خصم\s*(?:ال)?كاش\s*(\d+(?:\.\d+)?)\s*%|كاش\s*(?:ب)?خصم\s*(\d+(?:\.\d+)?)\s*%/);
  const cv=cash?+(cash[1]||cash[2]):null;
  (p.plans||[]).forEach((x,i)=>{if(out[i])return;if(o.cat&&x.cat&&o.cat!==x.cat)return;const isC=x.freq==='cash'||(+x.down>=0.999);const d=N(x.discount);
   if(isC){if(cv!=null&&Math.abs(d-cv)>0.05)out[i]=`خصم الكاش ${d}% – العرض الساري بيقول خصم كاش ${cv}%`}
   else if(all&&Math.abs(d-(+all[1]))>0.05)out[i]=`خصمه ${d}% – العرض الساري بيقول خصم ${+all[1]}% على كل الأنظمة`})});
 return out}
window.planFlags=planFlags;
// صفحة المشروع: علامة على كارت النظام
if(typeof plHtml==='function'){const PH0=plHtml;plHtml=window.plHtml=function(p){let h=PH0(p);const F=planFlags(p);if(!h||!Object.keys(F).length)return h;
 const t=document.createElement('div');t.innerHTML=h;Object.entries(F).forEach(([i,why])=>{const b=t.querySelector(`[data-pq="${i}"]`),c=b&&b.closest('.plc');if(!c)return;c.classList.add('plflag');
  c.insertAdjacentHTML('afterbegin',`<div class="plfl" title="${esc(why)}">⚠️ محتاج تأكيد<small>${esc(why)} · مش هيظهر في «عرض للعميل» لحد ما يتأكد</small></div>`)});return t.innerHTML}}

// عرض السعر: لما تختار وحدة ليها سعر بعد خصم، الحساب بيتثبت عليه
let QA=null;
const qVis=()=>{const m=document.getElementById('qModal');return m&&m.style.display!=='none'};
if(typeof qUnitChange==='function'){const o=qUnitChange;qUnitChange=window.qUnitChange=function(){QA=null;const r=o.apply(this,arguments);
 try{const p=DB.projects.find(x=>x.id===$('#qProj').value)||{};const u=(p.inventory||[])[+$('#qUnit').value];if(u){const x=upx(u);
  if(x.net!=null){const shown=x.listReal&&x.list?x.list:x.net;$('#qPrice').value=String(Math.round(shown));QA={u,shown:Math.round(shown)};if(u.area)$('#qPpm').value=String(Math.round(x.net/u.area));if(typeof qCalc==='function')qCalc()}}}catch(e){}
 return r}}
['qProj'].forEach(id=>{const e=document.getElementById(id);if(e)e.addEventListener('change',()=>{QA=null})});
if(typeof qRead==='function'){const o=qRead;qRead=window.qRead=function(){const q=o.apply(this,arguments);
 if(QA&&q&&Math.abs(q.price-QA.shown)<1&&q.disc<0.999){const net=upNetFor(QA.u,q.disc);q.planDisc=q.disc;q.price=QA.shown;q.disc=Math.max(0,1-net/QA.shown);q.anchored=true}
 return q}}
if(typeof plCalc==='function'){const o=plCalc;plCalc=window.plCalc=function(x,price){
 if(QA&&qVis()&&Math.abs(price-QA.shown)<1)return o(Object.assign({},x,{discount:0}),upNetFor(QA.u,x.discount||0));
 return o(x,price)}}

// ---------- 2) تنضيف أي كلام طالع للعميل ----------
const BAD=[/\(\s*(?:حسب|على حسب|من)\s+(?:كلام\s+)?(?:المطور|السيلز|الرسالة|الجروب)[^)]*\)/g,/(?:حسب|على حسب)\s+(?:كلام\s+)?(?:المطور|السيلز|الرسالة)/g,/من كلام المطور/g,
 /\(?\s*(?:محتاج(?:ة)?|مستني)\s+تأكيد[^)·]*\)?/g,/بتتأكد[^·\n]*/g,/(?:الأسعار\s+)?قابل(?:ة)?\s+للتغيير/g,/ممكن\s+تتغير/g,/تقديري|تقريبي(?:ة)?|تقريبًا|تقريبا|≈/g,
 /\(?\s*(?:رسالة|جروب|واتساب|صورة|بروكر|شيت|قايمة|ليستة)\s[^)·]*?\d{1,2}\/\d{1,2}[^)·]*\)?/g,/\b\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\b/g,/\d{4}-\d{2}-\d{2}/g,/⚠️|❓|❔/g,/\(\s*\)/g];
function clean(t){t=String(t||'');BAD.forEach(r=>{t=t.replace(r,' ')});
 return t.replace(/\s*[·،,–-]\s*(?=[·،,–-])/g,'').replace(/\s{2,}/g,' ').replace(/^[\s·،,–:-]+|[\s·،,–:(-]+$/g,'').trim()}
function byCat(t,cat){t=String(t||'');if(!/السكني|التجاري|سكني:|تجاري:/.test(t))return t;const want=cat==='c'?/التجاري|تجاري|الإداري|الطبي/:/السكني|سكني/;
 const seg=t.split(/\s*[·|]\s*/).find(s=>want.test(s));return seg?seg.replace(/^(?:ال)?(?:سكني|تجاري)\s*:\s*/,''):t}
window.coClean=clean;

// ---------- 3) بيانات العرض ----------
function planName(x){if(x.freq==='cash'||(x.down>=0.999))return 'كاش';
 const ex=(x.extra||[]).map(e=>` + ${PCT(e.pct)} بعد ${e.month} شهر`).join('');
 const y=+x.years;return `${PCT(x.down||0)} مقدم${ex} · ${y===1?'سنة':y===2?'سنتين':(+y.toFixed(2))+' سنين'}`}
function rowOf(x,net,sel){const c=plCalc(Object.assign({},x,{discount:0}),net);
 if(c.cash)return{name:'كاش',disc:x.discount||0,net,cash:true,sel};
 const k=(x.freq&&x.freq!=='m'&&FREQ[x.freq])?FREQ[x.freq]:FREQ.m;
 return{name:planName(x),disc:x.discount||0,net,down:c.down,ex:(x.extra||[]).map(e=>({pct:e.pct,month:e.month,amt:net*e.pct})),inst:c.inst*k[0],per:k[1],n:Math.round((c.n||0)/k[0]),months:Math.round(c.n||0),sel}}
function plansFor(p,a,u){let R=[];try{R=aptPlans(p,a)}catch(e){R=(p.plans||[]).map((x,i)=>({x,i}))}
 const ut=String(a.lbl||'')+' '+String((u&&u.note)||'');
 if(/فوري|RTM/i.test(ut))R=R.filter(o=>!/استلام خلال|خلال سنة/.test(o.x.label||''));else if(/استلام خلال|خلال 12|خلال سنة/.test(ut))R=R.filter(o=>!/فوري/.test(o.x.label||''));
 const base=d=>u&&+u.price>0?upNetFor(u,d):a.price*(1-d);
 const seen=new Set(),out=[];
 R.forEach(o=>{const x=o.x;const r=rowOf(x,base(x.discount||0),false);r.i=o.i;const key=[r.name,Math.round(r.net/1000)].join('|');if(seen.has(key))return;seen.add(key);out.push(r)});
 out.sort((A,B)=>(A.cash?1:0)-(B.cash?1:0)||((A.n||0)-(B.n||0))||((A.down||0)-(B.down||0)));return out}
function coData(p,a,opt){opt=opt||{};const u=a.src==='inv'?a.ref:null;const x=u?upx(u):{net:null,d:null,list:a.price,listReal:true};
 const cat=(u&&u.cat)||(typeof secOf==='function'?secOf(u,a.lbl):'')||'r';
 const plans=plansFor(p,a,u);let sel=null;const FL=planFlags(p);plans.forEach(r=>{if(r.i!=null&&FL[r.i])r.flag=FL[r.i]});
 if(opt.sel){if(opt.sel.i!=null){const r=plans.find(r=>r.i===opt.sel.i);if(r){r.sel=true;sel=r}}
  if(!sel&&opt.sel.row){sel=Object.assign(opt.sel.row,{sel:true,name:opt.sel.row.name||'النظام المختار'});plans.unshift(sel)}}
 // لوحة السعر
 let list=null,disc=null,net=null;
 if(sel){net=sel.net;if(x.listReal&&x.list){list=x.list;disc=sel.disc!=null&&Math.abs(x.list*(1-sel.disc)-net)<x.list*0.004?sel.disc:1-net/x.list}else if(!u&&a.price){list=a.price;disc=sel.disc}}
 else if(x.net!=null){net=x.net;if(x.listReal&&x.list){list=x.list;disc=x.d}else disc=x.d}
 else{net=x.list}
 if(list&&disc!=null&&disc<0.0005){list=null;disc=null}
 const note=String((u&&u.note)||a.note||'');
 const ga=x.ga||0;const garage=!ga&&/شامل\s*(?:ال)?جراج/.test(note)?'شامل الجراج':'';const sub=ga&&net?net-ga:null;
 if(ga&&!x.listReal){list=null}if(ga&&list)disc=sel&&sel.disc!=null?sel.disc:x.d;
 const area=+a.area||(u&&+u.area)||0;
 // ملاحظة الخصم بتتحسب وقت العرض (dnoteOf) على الأنظمة اللي ظاهرة فعلاً
 const chips=[a.code&&('كود '+a.code),a.floor&&('الدور '+String(a.floor).replace(/^الدور\s*/,'')),a.view&&('فيو '+a.view),a.phase&&String(a.phase)].filter(Boolean).map(clean).filter(Boolean);
 const del=clean(byCat(p.delivery,cat));let mt=clean(byCat(p.maintenance,cat));
 const mp=mt.match(/(\d+(?:\.\d+)?)\s*%/);if(mp&&net&&!(x.ga))mt=mt.replace(mp[0],`${mp[1]}% (${F(net*mp[1]/100)} جنيه)`);  // الجراج: المطور مش كاتب الصيانة على أنهي رقم – منحسبش مبلغ
 const fac=(p.highlights||[]).map(clean).filter(h=>h&&h.length>2&&!/عمولة|بروكر|سيلز|EOI|إي أو آي/i.test(h)).slice(0,10);
 const plan=typeof unitPlanImg==='function'?unitPlanImg(p,a):null;let site=null;try{site=typeof ucSite==='function'?ucSite(p,a):null}catch(e){}
 let hero=null;if(!plan){const m=typeof mainImg==='function'?mainImg(p):null;hero=m?(typeof m==='string'?{src:m}:m):null}
 const ok=i=>i&&i.src&&!String(i.src).startsWith('idb:');
 const dev=typeof devName==='function'?devName(p.developer):'';
 return{p,a,u,proj:p.name_ar||'',en:p.name_en||'',dev,place:clean([typeof areaName==='function'?areaName(p.area):'',p.district].filter(Boolean).join(' – ')),
  pid:p.id,title:clean(a.lbl||'وحدة'),chips,area,gd:+(a.garden||(u&&u.garden)||0)||0,list,disc,net,garage,ppm:area&&net?(sub||net)/area:null,ga,sub,plans,sel,del,mt,fin:clean(p.finishing||''),fac,
  plan:ok(plan)?plan:null,site:site&&ok(site.im)?site.im:null,hero:ok(hero)?hero:null,client:opt.client||'',
  who:{n:(typeof BROKER_NAME!=='undefined'&&BROKER_NAME)||'',t:(typeof BROKER_TEL!=='undefined'&&BROKER_TEL)||''}}}

// الأنظمة اللي هتطلع للعميل: الأنظمة اللي «محتاجة تأكيد» مستخبية إلا لو اخترتها أو علّمت «اعرضها برضه»
function rowsOf(d,o){let R=o.all?d.plans:d.plans.filter(r=>r.sel||!d.sel);if(!o.unv)R=R.filter(r=>!r.flag||r.sel);return R}
// الإجمالي اللي فوق محسوب على خصم واحد (خصم الوحدة) – لو فيه أنظمة ظاهرة بخصم تاني لازم العميل يعرف إن إجماليها مختلف
function dnoteOf(d,o){if(d.sel||d.disc==null)return '';const R=rowsOf(d,o);const od=R.filter(r=>Math.abs((r.disc||0)-d.disc)>1e-4);if(!od.length)return '';const same=R.length-od.length;
 return `الإجمالي ده على ${same>1?'الأنظمة اللي':'النظام اللي'} خصمها ${PCT(d.disc)}. فيه أنظمة خصمها مختلف فإجماليها مختلف: `+od.map(r=>`${r.cash?'كاش':r.name} (خصم ${r.disc?PCT(r.disc):'0%'})`).join(' · ')}

// ---------- 4) الشكل (HTML) ----------
function sheet(d,o){const img=(i,cls,cap)=>i?`<figure class="${cls}"><img loading="lazy" decoding="async" src="${E(i.src)}" alt="" onerror="const f=this.closest('figure'),w=f&&f.parentNode;if(f)f.remove();if(w)w.classList.remove('two')"><figcaption>${cap}</figcaption></figure>`:'';
 const rows=rowsOf(d,o).slice(0,10);
 return `<div class="co-sheet">
 <div class="co-hd"><div class="co-t"><h1>${E(d.proj)}</h1><p>${E([d.en,d.dev].filter(Boolean).join(' · '))}</p>${d.place?`<p class="co-pl">${E(d.place)}</p>`:''}</div>
  <div class="co-who">${d.who.n?`<b>${E(d.who.n)}</b>`:`<b>${E(typeof APP_NAME!=='undefined'?APP_NAME:'')}</b>`}${d.who.t?`<span dir="ltr">${E(d.who.t)}</span>`:''}</div></div>
 ${d.client?`<p class="co-cl">عرض مخصوص لـ <b>${E(d.client)}</b></p>`:''}
 <section class="co-unit"><h2>${E(d.title)}</h2><div class="co-ch">${d.area?`<span class="ar">${fmt(d.area)} م²</span>`:''}${d.gd?`<span class="ar" style="background:#15803d">🌳 جاردن ${(+d.gd).toLocaleString('en',{maximumFractionDigits:2})} م²</span>`:''}${d.chips.map(c=>`<span>${E(c)}</span>`).join('')}</div></section>
 <section class="co-mid${(d.plan||d.hero)?'':' noimg'}">
  <div class="co-price">${d.list?`<div class="ln"><small>${d.ga?'سعر الشقة قبل الخصم':'السعر قبل الخصم'}</small><s>${F(d.list)}</s></div><div class="ln dc"><small>الخصم</small><b>${PCT(d.disc)}</b></div>`:''}
   ${d.ga?`<div class="ln"><small>سعر الشقة بعد الخصم</small><b>${F(d.sub)}</b></div><div class="ln"><small>+ الجراج (من غير خصم)</small><b>${F(d.ga)}</b></div>`:''}
   <div class="net"><small>${d.ga?'الإجمالي شامل الجراج':d.list?'السعر بعد الخصم':'سعر الوحدة'}</small><b>${F(d.net)}</b><em>جنيه</em>${d.garage?`<i>${d.garage}</i>`:''}</div>
   ${dnoteOf(d,o)?`<p class="co-dn">${E(dnoteOf(d,o))}</p>`:''}
   ${d.ppm?`<div class="ln"><small>سعر المتر</small><b>${F(d.ppm)}</b></div>`:''}
   ${d.del?`<div class="ln"><small>الاستلام</small><b class="t">${E(d.del)}</b></div>`:''}
   ${d.fin?`<div class="ln"><small>التشطيب</small><b class="t">${E(d.fin)}</b></div>`:''}
   ${d.mt?`<div class="ln"><small>الصيانة</small><b class="t">${E(d.mt)}</b></div>`:''}</div>
  <div class="co-imgs${o.mp&&d.site?' two':''}">${img(d.plan||d.hero,'main',d.plan?'مسقط الوحدة':'المشروع')}${o.mp&&d.site?img(d.site,'mp','الماستر بلان'):''}</div></section>
 ${rows.length?`<section class="co-plans"><h3>أنظمة السداد</h3><table><thead><tr><th>النظام</th><th>الخصم</th><th>الإجمالي</th><th>المقدم</th><th>القسط</th><th>عدد الأقساط</th></tr></thead><tbody>
  ${rows.map(r=>r.cash?`<tr class="${r.sel?'sel':''}"><td>كاش</td><td>${r.disc?PCT(r.disc):'—'}</td><td class="n">${F(r.net)}</td><td colspan="3" class="cs">دفعة واحدة مع التعاقد</td></tr>`
   :`<tr class="${r.sel?'sel':''}"><td>${E(r.name)}${r.ex&&r.ex.length?`<small>${r.ex.map(e=>`${PCT(e.pct)} بعد ${e.month} شهر = ${F(e.amt)}`).join(' · ')}</small>`:''}</td><td>${r.disc?PCT(r.disc):'—'}</td><td class="n">${F(r.net)}</td><td class="n">${F(r.down)}</td><td class="n">${F(r.inst)} <small class="per">${E(r.per)}</small></td><td class="n">${r.n?`${r.n} قسط<small>${r.months?r.months+' شهر · '+DUR(r.months):''}</small>`:'—'}</td></tr>`).join('')}
 </tbody></table></section>`:''}
 ${d.fac.length?`<section class="co-fac"><h3>مميزات المشروع</h3><ul>${d.fac.map(h=>`<li>${E(h)}</li>`).join('')}</ul></section>`:''}
 <div class="co-ft"><span>${E(d.who.n||'')}</span>${d.who.t?`<span dir="ltr">${E(d.who.t)}</span>`:''}</div></div>`}

// ---------- 5) النص (واتساب) ----------
function text(d,o){const SEP='┈┈┈┈┈┈┈┈┈┈┈┈';const J=n=>F(n)+' جنيه';
 const L=[`🏡 *${d.proj}*${d.dev?' – '+d.dev:''}`];if(d.place)L.push(`📍 ${d.place}`);
 L.push('',`🔑 *${d.title}*`);const ch=[d.area?fmt(d.area)+' م²':'',d.gd?'🌳 جاردن '+(+d.gd).toLocaleString('en',{maximumFractionDigits:2})+' م²':'',...d.chips].filter(Boolean);if(ch.length)L.push(ch.join(' · '));
 // السعر – كل رقم في سطر لوحده
 L.push('',SEP,'💰 *السعر*');
 if(d.list){L.push(`${d.ga?'سعر الشقة قبل الخصم':'قبل الخصم'}: ~${F(d.list)}~ جنيه`,`الخصم: ${PCT(d.disc)}`)}
 if(d.ga){L.push(`سعر الشقة بعد الخصم: ${J(d.sub)}`,`الجراج: ${J(d.ga)} (من غير خصم)`,'',`✅ *الإجمالي شامل الجراج: ${J(d.net)}*`)}
 else L.push('',`✅ *${d.list?'السعر بعد الخصم':'السعر'}: ${J(d.net)}*${d.garage?' ('+d.garage+')':''}`);
 if(d.ppm)L.push(`سعر المتر: ${J(d.ppm)}`);
 {const dn=dnoteOf(d,o);if(dn)L.push('',`ℹ️ ${dn}`)}
 // الأنظمة – كل نظام بلوك لوحده
 const rows=rowsOf(d,o);
 if(rows.length){L.push('',SEP,'🗓 *أنظمة السداد*');let k=0;
  rows.forEach(r=>{L.push('');
   if(r.cash){L.push(`*كاش*${r.disc?' – خصم '+PCT(r.disc):''}`,`▪️ المطلوب: ${J(r.net)} دفعة واحدة`);return}
   k++;L.push(`*${k}) ${r.name}*${r.disc?' – خصم '+PCT(r.disc):''}`,`▪️ المقدم: ${J(r.down)}`);
   (r.ex||[]).forEach(e=>L.push(`▪️ ${PCT(e.pct)} بعد ${e.month} شهر: ${J(e.amt)}`));
   L.push(`▪️ القسط: ${J(r.inst)} ${r.per}`,`▪️ عدد الأقساط: ${r.n} قسط (${DUR(r.months)})`,`▪️ الإجمالي: ${J(r.net)}`)})}
 // التفاصيل
 const inf=[d.del&&`⏳ الاستلام: ${d.del}`,d.fin&&`🧱 التشطيب: ${d.fin}`,d.mt&&`🛠 الصيانة: ${d.mt}`].filter(Boolean);
 if(inf.length)L.push('',SEP,...inf);
 if(d.fac.length){L.push('',SEP,'✨ *مميزات المشروع*');d.fac.slice(0,8).forEach(h=>L.push('▪️ '+h))}
 if(d.who.n||d.who.t)L.push('',SEP,'📲 '+[d.who.n,d.who.t].filter(Boolean).join(' · '));
 return L.join('\n').replace(/\n{3,}/g,'\n\n').trim()}

// ---------- 6) الصورة (Canvas) ----------
function loadImg(src){return new Promise(r=>{if(!src){r(null);return}const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src})}
async function toImage(d,o,mode,how){try{if(document.fonts&&document.fonts.load){await Promise.all(['800 40px Alexandria','400 20px Alexandria','400 20px Cairo','700 20px Cairo'].map(f=>document.fonts.load(f).catch(()=>0)))}}catch(e){}
 const W=1080,P=48,IN='#14213d',BR='#a8763e',ST='#f4f2ed',LN='#e6e1d6',GR='#1f7a4d',MU='#6b7280';
 const im1=await loadImg((d.plan||d.hero||{}).src),im2=o.mp&&d.site?await loadImg(d.site.src):null;
 const rows=rowsOf(d,o).slice(0,10);
 const c=document.createElement('canvas'),x=c.getContext('2d');const FT=(s,w,f)=>`${w||400} ${s}px ${f||'Alexandria'}, Cairo, Tahoma, Arial`;
 // قياس الارتفاع
 const imgW=im2?(W-P*2-20)/2:W-P*2;const ih=im=>im?Math.min(im2?520:640,imgW*im.height/im.width):0;const IH=Math.max(ih(im1),ih(im2));
 const wrap=(t,w,font)=>{x.font=font;const out=[];let cur='';String(t||'').split(' ').forEach(wd=>{const tt=cur?cur+' '+wd:wd;if(x.measureText(tt).width>w&&cur){out.push(cur);cur=wd}else cur=tt});if(cur)out.push(cur);return out};
 const DNF=FT(19,400,'Cairo'),dnL=dnoteOf(d,o)?wrap(dnoteOf(d,o),W-P*2-24,DNF):[];
 const priceLines=1+(d.list?2:0)+(d.ga?2:0)+(d.ppm?1:0);const infoLines=[d.del,d.fin,d.mt].filter(Boolean).length;
 const one=d.fac.some(h=>h.length>38);const facRows=one?Math.min(d.fac.length,10):Math.ceil(Math.min(d.fac.length,10)/2);
 const H=P+176+(d.client?44:0)+120+priceLines*58+60+(dnL.length?dnL.length*30+26:0)+(infoLines?infoLines*48+20:0)+(IH?IH+40:0)+(rows.length?80+rows.length*62:0)+(facRows?70+facRows*44:0)+110;
 c.width=W;c.height=H;x.direction='rtl';x.textAlign='right';x.textBaseline='alphabetic';
 x.fillStyle='#fff';x.fillRect(0,0,W,H);
 // الهيدر
 x.fillStyle=IN;x.fillRect(0,0,W,196);x.fillStyle=BR;x.fillRect(0,196,W,6);
 x.fillStyle='#fff';x.font=FT(50,800);x.fillText(d.proj,W-P,P+52,W*0.62);
 x.font=FT(22,400,'Cairo');x.fillStyle='#cfd6e4';x.fillText([d.en,d.dev].filter(Boolean).join(' · '),W-P,P+92,W*0.62);
 if(d.place){x.fillText(d.place,W-P,P+124,W*0.62)}
 x.textAlign='left';x.fillStyle='#fff';x.font=FT(26,700);x.fillText(d.who.n||(typeof APP_NAME!=='undefined'?APP_NAME:''),P,P+52,W*0.34);
 if(d.who.t){x.direction='ltr';x.font=FT(24,400);x.fillStyle='#e8d3b4';x.fillText(d.who.t,P,P+90);x.direction='rtl'}x.textAlign='right';
 let y=202+50;
 if(d.client){x.font=FT(22,400,'Cairo');x.fillStyle=MU;x.fillText('عرض مخصوص لـ '+d.client,W-P,y);y+=44}
 // الوحدة
 x.fillStyle=IN;x.font=FT(32,700);x.fillText(d.title,W-P,y+8,W-P*2);y+=40;
 let cx=W-P;x.font=FT(20,400,'Cairo');[d.area?fmt(d.area)+' م²':'',d.gd?'🌳 جاردن '+(+d.gd).toLocaleString('en',{maximumFractionDigits:2})+' م²':'',...d.chips].filter(Boolean).forEach((t,i)=>{if(d.gd&&d.area&&i===1)i=0;const w=x.measureText(t).width+28;if(cx-w<P)return;x.fillStyle=i===0?IN:ST;x.beginPath();x.roundRect?x.roundRect(cx-w,y,w,38,19):x.rect(cx-w,y,w,38);x.fill();x.fillStyle=i===0?'#fff':IN;x.fillText(t,cx-14,y+26);cx-=w+10});
 y+=72;
 // السعر
 const box=(lbl,val,opt)=>{opt=opt||{};x.fillStyle=opt.bg||ST;x.fillRect(P,y,W-P*2,opt.h||50);x.fillStyle=MU;x.font=FT(21,400,'Cairo');x.fillText(lbl,W-P-18,y+(opt.h||50)/2+8);
  x.textAlign='left';x.fillStyle=opt.c||IN;x.font=FT(opt.s||26,opt.w||700);x.fillText(val,P+18,y+(opt.h||50)/2+(opt.s?opt.s/3:9));
  if(opt.strike){const w=x.measureText(val).width;x.strokeStyle=MU;x.lineWidth=2;x.beginPath();x.moveTo(P+16,y+25);x.lineTo(P+20+w,y+25);x.stroke()}x.textAlign='right';y+=(opt.h||50)+8};
 if(d.list){box(d.ga?'سعر الشقة قبل الخصم':'السعر قبل الخصم',F(d.list),{c:MU,w:400,strike:true});box('الخصم',PCT(d.disc),{c:GR})}
 if(d.ga){box('سعر الشقة بعد الخصم',F(d.sub));box('+ الجراج (من غير خصم)',F(d.ga))}
 box(d.ga?'الإجمالي شامل الجراج':d.list?'السعر بعد الخصم'+(d.garage?' · '+d.garage:''):'سعر الوحدة'+(d.garage?' · '+d.garage:''),F(d.net)+' جنيه',{bg:IN,c:'#fff',s:38,w:800,h:76});
 if(dnL.length){x.fillStyle='#fdf6ea';x.fillRect(P,y,W-P*2,dnL.length*30+16);x.fillStyle=BR;x.fillRect(W-P-5,y,5,dnL.length*30+16);x.fillStyle='#7a5a2e';x.font=DNF;dnL.forEach((l,i)=>x.fillText(l,W-P-18,y+30+i*30));y+=dnL.length*30+26}
 x.fillStyle='#e8d3b4';
 if(d.ppm)box('سعر المتر',F(d.ppm)+' جنيه');
 [['الاستلام',d.del],['التشطيب',d.fin],['الصيانة',d.mt]].filter(r=>r[1]).forEach(r=>{x.fillStyle=MU;x.font=FT(20,400,'Cairo');x.fillText(r[0],W-P,y+30);x.fillStyle=IN;x.font=FT(21,600,'Cairo');x.fillText(r[1],W-P-130,y+30,W-P*2-140);y+=48});
 y+=20;
 // الصور
 if(IH){[[im1,W-P-imgW],[im2,P]].forEach(([im,ox])=>{if(!im)return;const h=ih(im),w=h*im.width/im.height;x.fillStyle=ST;x.fillRect(ox,y,imgW,IH);x.drawImage(im,ox+(imgW-w)/2,y+(IH-h)/2,w,h)});y+=IH+40}
 // الأنظمة
 if(rows.length){x.fillStyle=IN;x.font=FT(28,700);x.fillText('أنظمة السداد',W-P,y+30);x.fillStyle=BR;x.fillRect(W-P-170,y+44,170,4);y+=66;
  const cols=[['النظام',W-P-12],['الخصم',W-P-372],['الإجمالي',W-P-478],['المقدم',W-P-640],['القسط',W-P-790],['الأقساط',P+120]];
  x.fillStyle=ST;x.fillRect(P,y,W-P*2,44);x.fillStyle=MU;x.font=FT(19,600,'Cairo');cols.forEach(cl=>x.fillText(cl[0],cl[1],y+29));y+=48;
  rows.forEach(r=>{x.fillStyle=r.sel?'#f6ecdd':'#fff';x.fillRect(P,y,W-P*2,58);x.fillStyle=LN;x.fillRect(P,y+57,W-P*2,1);
   if(r.sel){x.fillStyle=BR;x.fillRect(W-P-6,y,6,58)}
   x.fillStyle=IN;x.font=FT(20,600,'Cairo');x.fillText(r.name,cols[0][1],y+28,340);
   if(r.ex&&r.ex.length){x.fillStyle=MU;x.font=FT(15,400,'Cairo');x.fillText(r.ex.map(e=>`${PCT(e.pct)} بعد ${e.month} شهر = ${F(e.amt)}`).join(' · '),cols[0][1],y+50,340)}
   x.font=FT(20,600);x.fillStyle=GR;x.fillText(r.disc?PCT(r.disc):'—',cols[1][1],y+36);x.fillStyle=IN;x.fillText(F(r.net),cols[2][1],y+36);
   if(r.cash){x.fillStyle=MU;x.font=FT(18,400,'Cairo');x.fillText('دفعة واحدة مع التعاقد',cols[3][1],y+36)}
   else{x.fillText(F(r.down),cols[3][1],y+36);x.fillText(F(r.inst),cols[4][1],y+32);x.fillStyle=MU;x.font=FT(14,400,'Cairo');x.fillText(r.per,cols[4][1],y+52);x.fillStyle=IN;x.font=FT(19,600);x.fillText(r.n?r.n+' قسط':'—',cols[5][1],y+30);if(r.months){x.fillStyle=MU;x.font=FT(14,400,'Cairo');x.fillText(r.months+' شهر · '+DUR(r.months),cols[5][1],y+50)}}
   y+=62});y+=20}
 // المميزات
 if(facRows){x.fillStyle=IN;x.font=FT(28,700);x.fillText('مميزات المشروع',W-P,y+30);x.fillStyle=BR;x.fillRect(W-P-190,y+44,190,4);y+=70;
  const half=one?(W-P*2):(W-P*2)/2;d.fac.slice(0,10).forEach((h,i)=>{const col=one?0:i%2,ox=W-P-col*half;if(col===0&&i)y+=44;x.fillStyle=BR;x.beginPath();x.arc(ox-8,y-7,5,0,7);x.fill();x.fillStyle=IN;x.font=FT(19,400,'Cairo');x.fillText(h,ox-24,y,half-40)});y+=50}
 // الفوتر
 x.fillStyle=IN;x.fillRect(0,H-80,W,80);x.fillStyle='#fff';x.font=FT(26,700);x.textAlign='center';x.fillText([d.who.n,d.who.t].filter(Boolean).join('   ·   ')||(typeof APP_NAME!=='undefined'?APP_NAME:''),W/2,H-30);
 const name=(d.proj+' '+(d.a.code||d.area||'')).replace(/[\\/:*?"<>|]/g,'').trim();
 const b64ToFile=(b64,type,fn)=>{const bin=atob(b64),a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);try{return new File([a],fn,{type})}catch(e){return null}};
 let url,fn,type;
 try{const u=c.toDataURL('image/jpeg',0.93);
  if(mode==='pdf'){url='data:application/pdf;base64,'+jpgToPdf(u,W,H);fn=name+'.pdf';type='application/pdf'}else{url=u;fn=name+'.jpg';type='image/jpeg'}}
 catch(e){toast(mode==='pdf'?'مقدرتش أعمل الـ PDF – جرّب «🖼 صورة»':'المتصفح منع حفظ الصورة – خد سكرين شوت');return}
 const what=mode==='pdf'?'الـ PDF':'الصورة';
 // الموبايل: قايمة المشاركة على طول (واتساب وغيره). لو اتقفلت أو مش متاحة ← بيتحفظ في التنزيلات
 const file=b64ToFile(url.split(',')[1],type,fn);
 if(how===true)return {url,fn,file};
 if(how==='both'){try{const pb=mode==='pdf'?url.split(',')[1]:jpgToPdf(url,W,H),ju=mode==='pdf'?c.toDataURL('image/jpeg',0.93):url;
   return {pdf:{url:'data:application/pdf;base64,'+pb,fn:name+'.pdf',file:b64ToFile(pb,'application/pdf',name+'.pdf')},img:{url:ju,fn:name+'.jpg',file:b64ToFile(ju.split(',')[1],'image/jpeg',name+'.jpg')}}}catch(e){return null}}
 if(how==='save'){saveUrl(url,fn);toast(what+(mode==='pdf'?' اتحفظ':' اتحفظت')+' في التنزيلات');return}
 if(file&&PDF_FILE()&&navigator.canShare&&navigator.share){let ok=false;try{ok=navigator.canShare({files:[file]})}catch(e){}
  if(ok){try{await navigator.share({files:[file],title:fn.replace(/\.\w+$/,'')});toast(what+' اتبعت ✓');return}
   catch(e){saveUrl(url,fn);toast(e&&e.name==='AbortError'?'قفلت المشاركة – '+what+' اتحفظ في التنزيلات':what+' اتحفظ في التنزيلات – ابعته للعميل');return}}}
 saveUrl(url,fn);toast(what+(mode==='pdf'?' اتحفظ':' اتحفظت')+' في التنزيلات – ابعته للعميل')}
function saveUrl(u,fn){const l=document.createElement('a');l.href=u;l.download=fn;document.body.appendChild(l);l.click();l.remove()}
// PDF صفحة واحدة فيها صورة العرض (JPEG) – من غير أي مكتبة. بيرجع base64
function jpgToPdf(dataUrl,w,h){const b64=dataUrl.split(',')[1],bin=atob(b64),img=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)img[i]=bin.charCodeAt(i);
 const PW=595.28,PH=+(PW*h/w).toFixed(2),enc=new TextEncoder(),parts=[],offs=[];let off=0;
 const add=v=>{const b=typeof v==='string'?enc.encode(v):v;parts.push(b);off+=b.length};const obj=(n,body)=>{offs[n]=off;add(n+' 0 obj\n');(Array.isArray(body)?body:[body]).forEach(add);add('\nendobj\n')};
 add(new Uint8Array([37,80,68,70,45,49,46,52,10,37,226,227,207,211,10]));
 obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,'<</Type/Pages/Kids[3 0 R]/Count 1>>');
 obj(3,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${PW} ${PH}]/Resources<</XObject<</Im0 4 0 R>>>>/Contents 5 0 R>>`);
 obj(4,[`<</Type/XObject/Subtype/Image/Width ${w}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${img.length}>>\nstream\n`,img,'\nendstream']);
 const cs=`q ${PW} 0 0 ${PH} 0 0 cm /Im0 Do Q`;obj(5,`<</Length ${cs.length}>>\nstream\n${cs}\nendstream`);
 const xr=off;add('xref\n0 6\n0000000000 65535 f \n'+[1,2,3,4,5].map(n=>String(offs[n]).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${xr}\n%%EOF\n`);
 const all=new Uint8Array(off);let p=0;parts.forEach(b=>{all.set(b,p);p+=b.length});let out='';for(let i=0;i<all.length;i+=0x8000)out+=String.fromCharCode.apply(null,all.subarray(i,i+0x8000));return btoa(out)}
window.coJpgToPdf=jpgToPdf;
// الموبايل (والأبلكيشن المتسطب): الطباعة مش شغالة هناك ← PDF ملف. الكمبيوتر: طباعة عادية (A4 وجودة أعلى)
const PDF_FILE=()=>{try{return matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)||!!window.Capacitor}catch(e){return true}};

// ---------- 7) الشاشة ----------
let CUR=null;const OPT={mp:true,all:true,unv:false};
function render(){const M=document.getElementById('coM');if(!M||!CUR)return;M.querySelector('.co-wrap').innerHTML=sheet(CUR,OPT);prepSoon()}
// ===== 📤 ابعت للعميل: الـ PDF بيتجهّز في الخلفية أول ما العرض يفتح، فالدوسة بتفتح قايمة المشاركة على طول =====
// (الموبايل بيسمح بفتح قايمة المشاركة ثواني بس بعد الدوسة – والتجهيز ممكن ياخد أكتر، فلازم يكون جاهز قبلها)
let PREP={k:'',job:null,out:null},prepT=0;
const pkey=()=>CUR?[CUR.proj,CUR.a&&CUR.a.code,CUR.area,CUR.title,CUR.net,JSON.stringify(OPT)].join('|'):'';
const CHN={pdf:'PDF',img:'صورة',wa:'واتساب','pdf-save':'PDF محفوظ','img-save':'صورة محفوظة',txt:'نص',print:'طباعة'};
function prevLine(){const el=document.querySelector('#coM .co-prev');if(!el||!CUR)return;const L=window.bouslaSentOf?bouslaSentOf(sentId(CUR)):[];
 if(!L.length){el.innerHTML='';el.style.display='none';return}const x=L[0],d=new Date(x.ts);const dd=d.toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'})+' '+d.toLocaleTimeString('ar-EG',{hour:'numeric',minute:'2-digit'});
 el.style.display='block';el.innerHTML=`📤 بعتّ عرض الوحدة دي قبل كده: <b>${E(dd)}</b>${x.ch?' ('+E(CHN[x.ch]||x.ch)+')':''}${L.length>1?` · ${L.length} مرات`:''}`}
function sendBtn(t){const b=document.querySelector('#coM [data-cosend]');if(b)b.innerHTML=t}
function prep(){if(!CUR||!PDF_FILE())return;const k=pkey();if(PREP.k===k&&(PREP.job||PREP.out))return;const my={k,job:null,out:null};PREP=my;sendBtn('⏳ بيجهّز…');
 my.job=toImage(CUR,OPT,'pdf','both').then(o=>{my.job=null;if(PREP!==my)return;my.out=o||null;sendBtn(o?'📤 ابعت للعميل':'📤 ابعت للعميل')}).catch(()=>{my.job=null;if(PREP===my)sendBtn('📤 ابعت للعميل')});return my}
function prepSoon(){clearTimeout(prepT);prepT=setTimeout(prep,350)}
// 📤 سجل العروض اللي اتبعتت (بيتحفظ على الحساب – 31-messages.js)
function sentId(d){return (d.pid||d.proj)+'|'+(d.a&&d.a.code||((d.area||'')+'م'))}
function logSent(ch){try{if(!window.bouslaSent||!CUR)return;const R=rowsOf(CUR,OPT);
 bouslaSent({id:sentId(CUR),pid:CUR.pid,proj:CUR.proj,code:CUR.a&&CUR.a.code||'',lbl:CUR.title,area:CUR.area||0,net:Math.round(CUR.net||0),ch,
  plan:(CUR.sel?R.filter(r=>r.sel):R).map(r=>r.cash?'كاش':r.name).slice(0,6).join(' · ')})}catch(e){}}
function shareOut(o,kind){kind=kind||'pdf';sendBtn('📤 ابعت للعميل');const what=kind==='img'?'الصورة':'الـ PDF';const ok=(()=>{try{return !!(o.file&&navigator.share&&navigator.canShare&&navigator.canShare({files:[o.file]}))}catch(e){return false}})();
 if(!ok){saveUrl(o.url,o.fn);logSent(kind+'-save');toast(what+' اتحفظ في التنزيلات – ابعته للعميل');return}
 navigator.share({files:[o.file],title:o.fn.replace(/\.\w+$/,'')}).then(()=>{logSent(kind);toast('اتبعت ✓');prevLine()}).catch(e=>{if(e&&e.name==='AbortError'){toast('قفلت المشاركة – دوس تاني لو عايز');return}saveUrl(o.url,o.fn);logSent(kind+'-save');toast('مقدرتش أفتح المشاركة – '+what+' اتحفظ في التنزيلات')})}
function sendNow(kind){kind=kind||'pdf';const k=pkey();if(PREP.k===k&&PREP.out){shareOut(PREP.out[kind],kind);return}   // جاهز ← على طول (جوه نفس الدوسة)
 const my=PREP.k===k&&PREP.job?PREP:prep();if(!my)return;toast('⏳ ثانية وبيبقى جاهز…');
 (my.job||Promise.resolve()).then(()=>{if(PREP===my&&my.out){if(kind==='img'){toast('الصورة جاهزة – دوس «🖼 صورة» تاني');return}sendBtn('📤 جاهز – دوس تاني للإرسال');const b=document.querySelector('#coM [data-cosend]');if(b){b.classList.add('pulse');setTimeout(()=>b.classList.remove('pulse'),2500)}}})}
function coOpen(p,a,opt){CUR=coData(p,a,opt);let M=document.getElementById('coM');
 if(!M){M=document.createElement('div');M.id='coM';document.body.appendChild(M);
  M.addEventListener('click',e=>{const t=e.target;if(t===M||t.closest('[data-cox]')){M.style.display='none';document.body.classList.remove('co-open');return}
   if(t.closest('[data-cosend]')){sendNow();return}
   if(t.closest('[data-copdf]')){if(PDF_FILE())toImage(CUR,OPT,'pdf','save');else coPrint();logSent(PDF_FILE()?'pdf-save':'print')}if(t.closest('[data-coimg]')){if(PDF_FILE())sendNow('img');else{toImage(CUR,OPT,'img','save');logSent('img-save')}}
   if(t.closest('[data-cocopy]')){const s=text(CUR,OPT);(navigator.clipboard?navigator.clipboard.writeText(s):Promise.reject()).then(()=>{toast('اتنسخ – الزقه في الواتساب');logSent('txt')}).catch(()=>prompt('انسخ الكلام ده:',s))}
   if(t.closest('[data-cowa]')){const ph=(M.querySelector('#coPh').value||'').replace(/\D/g,'');const n=ph?(ph.startsWith('0')?'2'+ph:ph):'';window.open('https://wa.me/'+n+'?text='+encodeURIComponent(text(CUR,OPT)),'_blank');logSent('wa')}});
  M.addEventListener('change',e=>{const k=e.target.dataset.coopt;if(k){OPT[k]=e.target.checked;render()}})}
 M.innerHTML=`<div class="co-box"><div class="co-bar"><button type="button" class="light" data-cox="1" aria-label="قفل">✕</button><b>عرض للعميل</b>
  ${CUR.site?`<label><input type="checkbox" data-coopt="mp" ${OPT.mp?'checked':''}> الماستر بلان</label>`:''}${CUR.sel?`<label><input type="checkbox" data-coopt="all" ${OPT.all?'checked':''}> كل الأنظمة</label>`:''}
  <span class="co-acts">${PDF_FILE()?'<button type="button" class="on co-send" data-cosend="1">📤 ابعت للعميل</button><button type="button" class="light" data-copdf="1">📄 حفظ PDF</button>':'<button type="button" class="on" data-copdf="1">📄 PDF</button>'}<button type="button" class="light" data-coimg="1">🖼 صورة</button><button type="button" class="light" data-cocopy="1">📋 نسخ النص</button><input id="coPh" inputmode="tel" placeholder="رقم العميل (اختياري)"><button type="button" class="wa" data-cowa="1">📲 واتساب</button></span></div>
  ${(()=>{const fl=CUR.plans.filter(r=>r.flag);return fl.length?`<div class="co-warn">⚠️ <b>${fl.length===1?'نظام محتاج تأكيد':fl.length+' أنظمة محتاجة تأكيد'}</b> – مستخبّي من العرض لحد ما تتأكد من المطور:${fl.map(r=>`<span>«${E(r.cash?'كاش':r.name)}»: ${E(r.flag)}</span>`).join('')}<label><input type="checkbox" data-coopt="unv" ${OPT.unv?'checked':''}> اعرضه للعميل برضه</label></div>`:''})()}
  <div class="co-prev"></div>
  <div class="co-wrap"></div></div>`;prevLine();
 render();M.style.display='flex';document.body.classList.add('co-open')}
function coPrint(){let c=document.getElementById('coPrint');if(!c){c=document.createElement('div');c.id='coPrint';document.body.appendChild(c)}c.innerHTML=sheet(CUR,OPT);
 document.body.classList.add('co-print');const imgs=[...c.querySelectorAll('img')];
 Promise.race([Promise.all(imgs.map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r}))),new Promise(r=>setTimeout(r,3000))]).then(()=>{const t=document.title;document.title=(CUR.proj+' '+(CUR.a.code||(CUR.area?CUR.area+' م²':''))).trim();window.print();document.title=t})}
window.addEventListener('afterprint',()=>document.body.classList.remove('co-print'));
window.coOpen=coOpen;window.coData=coData;window.coText=text;

// من كارت الشقة
function aptByKey(k){const p=DB.projects.find(x=>x.id===(typeof sel!=='undefined'?sel:''))||(document.getElementById('detail')||{})._upP;if(!p)return null;const a=(aptList(p)||[]).find(x=>x.k===k);return a?{p,a}:null}
document.addEventListener('click',e=>{const b=e.target.closest('[data-co]');if(!b)return;e.preventDefault();e.stopPropagation();const r=aptByKey(b.dataset.co);if(r)coOpen(r.p,r.a)},true);
if(typeof aptHtml==='function'){const o=aptHtml;aptHtml=window.aptHtml=function(p){const h=o.apply(this,arguments);if(!h)return h;const box=document.createElement('div');box.innerHTML=h;
 box.querySelectorAll('.apt[data-ak] .apt-act').forEach(ac=>{ac.querySelectorAll('.apt-pdf,.apt-wa,.apt-uc').forEach(b=>b.remove());if(ac.querySelector('.apt-co'))return;
  const b=document.createElement('button');b.type='button';b.className='light apt-co';b.dataset.co=ac.closest('.apt').dataset.ak;b.title='عرض للعميل: PDF · صورة · واتساب';b.textContent='🪪 للعميل';
  const q=ac.querySelector('.apt-q');if(q&&q.nextSibling)ac.insertBefore(b,q.nextSibling);else ac.appendChild(b)});
 // زراير الأنواع بقت هي الملخص: المساحة من–لـ + السعر يبدأ من (بعد الخصم لو معروف)
 try{const L=aptList(p)||[];const M=v=>v>=1e6?(+(v/1e6).toFixed(2))+' مليون':F(v);
  box.querySelectorAll('.apt-g [data-ag]').forEach(sp=>{const ag=sp.dataset.ag;const G=L.filter(a=>!ag||a.br===ag);if(!G.length||sp.querySelector('.agx'))return;
   const ar=G.map(a=>+a.area).filter(Boolean),pr=G.map(a=>{const x=a.src==='inv'&&a.ref?upx(a.ref):null;return x&&x.net!=null?x.net:(a.priceAfter||a.price)}).filter(Boolean);
   const mn=Math.min(...ar),mx=Math.max(...ar);const t=[ar.length?(mn===mx?fmt(mn):fmt(mn)+'–'+fmt(mx))+' م²':'',pr.length?'من '+M(Math.min(...pr)):''].filter(Boolean).join(' · ');
   if(t)sp.insertAdjacentHTML('beforeend',`<small class="agx">${t}</small>`)})}catch(e){}
 // كارت الوحدة: الجراج اللي برة الخصم يبان + «من» في عنوان كل نوع = أقل سعر بعد الخصم (زي زراير الأنواع)
 try{const K={};(aptList(p)||[]).forEach(a=>K[a.k]=a);const netOf=a=>{const x=a&&a.src==='inv'&&a.ref?upx(a.ref):null;return x&&x.net!=null?x.net:(a.priceAfter||a.price)};
  box.querySelectorAll('.apt[data-ak]').forEach(c=>{const a=K[c.dataset.ak];if(!a||!a.ref||!+a.ref.garage_add||c.querySelector('.apt-ga'))return;
   const af=c.querySelector('.apt-af')||c.querySelector('.apt-k');if(af)af.insertAdjacentHTML('afterend',`<small class="apt-ga">شامل جراج ${F(+a.ref.garage_add)} (من غير خصم)</small>`)});
  box.querySelectorAll('.apt-grp').forEach(g=>{const ns=[...g.querySelectorAll('.apt[data-ak]')].map(c=>netOf(K[c.dataset.ak])).filter(Boolean);const sm=g.querySelector('h4 small');
   if(ns.length&&sm)sm.textContent=sm.textContent.replace(/من .*$/,'من '+F(Math.min(...ns)))})}catch(e){}
 return box.innerHTML}}

// من عرض السعر
function fromQuote(){if(typeof qCalc==='function')qCalc();const p=DB.projects.find(x=>x.id===$('#qProj').value);if(!p){toast('اختار مشروع ووحدة الأول');return}
 const q=qRead();if(!(q.price>0)){toast('اختار وحدة أو اكتب السعر الأول');return}const r=qCompute(q);
 const iu=$('#qUnit')?$('#qUnit').value:'';let a=null;
 if(iu!==''){try{a=(aptList(p)||[]).find(x=>x.src==='inv'&&(x.inv===+iu||(x.alts&&0)))}catch(e){}
  if(!a){const u=(p.inventory||[])[+iu];if(u)a={src:'inv',inv:+iu,ref:u,lbl:u.type||'وحدة',code:u.code||'',floor:u.floor||'',view:u.view||'',garden:u.garden||'',phase:u.phase||'',area:+u.area||null,price:+u.price,note:u.note||''}}}
 if(!a)a={src:'man',lbl:(($('#qType')&&$('#qType').value)||'وحدة').split(' – كود')[0],code:'',area:q.area||null,price:q.price,note:''};
 const pv=$('#qPlan')?$('#qPlan').value:'';const plan=pv!==''?(p.plans||[])[+pv]:null;
 const k=(q.freq&&FREQ[q.freq])||FREQ.m;const paid=($('#qFreq')&&$('#qFreq').dataset.paid)||'';const P2=paid&&FREQ[paid]?FREQ[paid]:k;
 const row=r.cash?{cash:true,name:'كاش',disc:q.planDisc!=null?q.planDisc:q.disc,net:r.net}:{name:planName({down:q.down,years:q.years,extra:q.extras}),disc:q.planDisc!=null?q.planDisc:q.disc,net:r.net,down:r.down,ex:(r.ex||[]).map(e=>({pct:e.pct,month:e.month,amt:e.amt})),inst:r.inst*(P2[0]/k[0]),per:P2[1],n:Math.round(r.n*k[0]/P2[0]),months:Math.round(r.n*k[0])};
 coOpen(p,a,{sel:{i:plan?+pv:null,row},client:($('#qClient')&&$('#qClient').value)||''})}
function quoteBtns(){const bar=document.querySelector('#qModal .qbtns');if(!bar||document.getElementById('qCo'))return;
 const b=document.createElement('button');b.type='button';b.id='qCo';b.className='wa';b.textContent='🪪 عرض للعميل';b.title='PDF · صورة · رسالة واتساب للعميل';b.onclick=fromQuote;
 const ref=document.getElementById('qCopy');bar.insertBefore(b,ref||bar.firstChild.nextSibling)}
quoteBtns();setTimeout(quoteBtns,1500);

// ---------- 8) الستايل ----------
const st=document.createElement('style');st.textContent=`
#qCopy,#qPrint,#qPdf,.apt-pdf,.apt-wa,.apt-uc{display:none!important}
#coM{display:none;position:fixed;inset:0;z-index:4100;background:rgba(20,33,61,.62);align-items:flex-start;justify-content:center;overflow:auto;padding:14px 8px 80px;direction:rtl}
#coM .co-box{width:100%;max-width:860px}
#coM .co-bar{position:sticky;top:0;z-index:3;display:flex;flex-wrap:wrap;align-items:center;gap:8px;background:#fff;border-radius:14px;padding:8px 12px;margin-bottom:10px;box-shadow:0 6px 24px rgba(0,0,0,.18)}
#coM .co-bar b{font-size:16px}#coM .co-bar label{font-size:13px;display:flex;gap:4px;align-items:center}
#coM .co-acts{display:flex;flex-wrap:wrap;gap:6px;margin-inline-start:auto;align-items:center}#coM #coPh{width:150px;font:inherit;padding:6px 10px;border-radius:10px;border:1px solid #e6e1d6}
.co-sheet{--in:#14213d;--br:#a8763e;--st:#f4f2ed;--ln:#e6e1d6;--gr:#1f7a4d;--mu:#6b7280;background:#fff;color:var(--in);font-family:Cairo,Tahoma,sans-serif;direction:rtl;border-radius:6px;overflow:hidden;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.co-sheet *{box-sizing:border-box}
.co-sheet h1,.co-sheet h2,.co-sheet h3,.co-sheet .net b,.co-sheet .n,.co-sheet .co-who b{font-family:Alexandria,Cairo,sans-serif}
.co-hd{background:var(--in);color:#fff;display:flex;justify-content:space-between;align-items:flex-start;gap:16px;padding:22px 26px 20px;border-bottom:4px solid var(--br)}
.co-hd h1{margin:0;font-size:30px;font-weight:800;line-height:1.25}.co-hd p{margin:4px 0 0;color:#cfd6e4;font-size:14px}.co-hd .co-pl{color:#e8d3b4}
.co-who{text-align:left;display:flex;flex-direction:column;gap:2px;flex-shrink:0}.co-who b{font-size:16px}.co-who span{color:#e8d3b4;font-size:14px}
.co-cl{margin:14px 26px 0;color:var(--mu);font-size:14px}
.co-unit{padding:16px 26px 4px}.co-unit h2{margin:0 0 10px;font-size:21px;font-weight:700;line-height:1.45}
.co-ch{display:flex;flex-wrap:wrap;gap:6px}.co-ch span{background:var(--st);border-radius:99px;padding:4px 12px;font-size:13px}.co-ch .ar{background:var(--in);color:#fff;font-weight:700}
.co-mid{display:grid;grid-template-columns:300px 1fr;gap:18px;padding:14px 26px}.co-mid.noimg{grid-template-columns:1fr}
.co-price .ln{display:flex;justify-content:space-between;align-items:baseline;gap:10px;padding:8px 0;border-bottom:1px solid var(--ln)}
.co-price small{color:var(--mu);font-size:13px;flex-shrink:0}.co-price .ln b{font-size:17px}.co-price .ln b.t{font-size:13.5px;font-weight:600;text-align:left;line-height:1.5}
.co-price s{color:var(--mu);font-size:16px}.co-price .dc b{color:var(--gr)}
.co-price .net{background:var(--in);color:#fff;border-radius:10px;padding:12px 14px;margin:8px 0}.co-price .net small{color:#cfd6e4;display:block}
.co-price .net b{font-size:30px;font-weight:800;letter-spacing:.3px}.co-price .net em{font-style:normal;color:#e8d3b4;font-size:13px;margin-inline-start:6px}.co-price .net i{display:block;font-style:normal;color:#e8d3b4;font-size:12.5px;margin-top:2px}
.co-imgs{display:grid;gap:10px;align-content:start}.co-imgs.two{grid-template-columns:1fr 1fr}
.co-imgs figure{margin:0;width:100%;background:var(--st);border-radius:10px;padding:8px;display:flex;flex-direction:column}
.co-imgs img{width:100%;max-height:360px;object-fit:contain;mix-blend-mode:multiply}.co-imgs figcaption{font-size:12px;color:var(--mu);text-align:center;margin-top:4px}
.co-plans,.co-fac{padding:6px 26px 10px}.co-sheet h3{font-size:17px;font-weight:700;margin:6px 0 8px;display:inline-block;border-bottom:3px solid var(--br);padding-bottom:3px}
.co-plans table{width:100%;border-collapse:collapse;font-size:13.5px}
.co-plans th{background:var(--st);color:var(--mu);font-weight:600;text-align:right;padding:7px 8px;font-size:12.5px}
.co-plans td{padding:8px;border-bottom:1px solid var(--ln);vertical-align:top}.co-plans td small{display:block;color:var(--mu);font-size:11.5px}
.co-plans td.n{white-space:nowrap;font-weight:600}.co-plans td small.per{display:inline;font-weight:400}.co-plans td:nth-child(2){color:var(--gr);font-weight:700}.co-plans td.cs{color:var(--mu)}
.co-plans tr.sel td{background:#f6ecdd}.co-plans tr.sel td:first-child{box-shadow:inset -4px 0 0 var(--br);font-weight:700}
.co-fac ul{list-style:none;margin:0;padding:0;columns:2;column-gap:24px}.co-fac li{break-inside:avoid;padding:3px 16px 3px 0;position:relative;font-size:13.5px}
.co-fac li:before{content:'';position:absolute;right:2px;top:12px;width:7px;height:7px;border-radius:50%;background:var(--br)}
.co-ft{background:var(--in);color:#fff;display:flex;justify-content:center;gap:18px;padding:12px;font-weight:700;margin-top:10px}.co-ft:empty{display:none}
/* أزرار كارت الشقة: اتنين أساسيين بكلام كامل + 3 صغيرين بأيقونة وكلمة – من غير «...» */
.aptsec .apt .apt-act{display:grid!important;grid-template-columns:1fr;gap:6px!important;align-items:stretch!important}
.aptsec .apt .apt-act>button{flex:none!important;width:auto!important;height:auto!important;min-width:0!important;aspect-ratio:auto!important;border-radius:10px!important;margin:0!important;white-space:nowrap!important;overflow:visible!important;text-overflow:clip!important;
 font-size:13px!important;line-height:1.3!important;padding:8px 6px!important;display:flex!important;align-items:center;justify-content:center;gap:4px;box-shadow:none!important;text-indent:0!important;max-width:none!important}
.aptsec .apt .apt-act .apt-q{order:1}
.aptsec .apt .apt-act .apt-co{order:2;background:#14213d!important;color:#fff!important;border:1px solid #14213d!important;font-weight:700}
.aptsec .apt .apt-act .favb,.aptsec .apt .apt-act .rpb,.aptsec .apt .apt-act .apt-alt{order:3;background:#fff!important;color:#374151!important;border:1px solid #e5e7eb!important;font-size:12px!important;font-weight:600}
.aptsec .apt .apt-act .favb.on{background:#fef3c7!important;border-color:#f59e0b!important;color:#92400e!important}
.aptsec .apt .apt-act .favb::after{content:'حفظ'}.aptsec .apt .apt-act .favb.on::after{content:'محفوظة'}
.aptsec .apt .apt-act .rpb::after{content:'السعر غلط؟'}
@media(max-width:600px){.aptsec .apt .apt-act{grid-template-columns:repeat(6,1fr)!important}
 .aptsec .apt .apt-act .apt-q,.aptsec .apt .apt-act .apt-co{grid-column:span 3}
 .aptsec .apt .apt-act .favb,.aptsec .apt .apt-act .rpb,.aptsec .apt .apt-act .apt-alt{grid-column:span 2}}
.utypes{display:none!important}
.aptsec .apt-g{display:flex;flex-wrap:wrap;gap:6px}.aptsec .apt-g [data-ag]{display:inline-block;line-height:1.35;padding:6px 12px!important;height:auto!important;border-radius:12px!important}
.aptsec .apt-g [data-ag] .agx{display:block;font-size:11.5px;font-weight:500;opacity:.8;white-space:nowrap}
.apt-ga{display:block;color:#92400e;font-size:12px;margin-top:2px}
#coPrint{display:none}
.co-prev{display:none;margin:8px 12px 0;padding:6px 12px;background:#eef6ff;border-radius:10px;font-size:13px;color:#1e3a5f}
.co-send{font-weight:800}.co-send.pulse{animation:coPulse .8s ease-in-out 3}@keyframes coPulse{50%{transform:scale(1.08);box-shadow:0 0 0 6px rgba(168,118,62,.25)}}
.co-warn{margin:8px 12px 0;padding:8px 12px;background:#fff7e6;border:1px solid #f0c36d;border-radius:10px;font-size:13px;line-height:1.8;color:#7a4b00}.co-warn span{display:block}.co-warn label{display:inline-flex;gap:6px;align-items:center;margin-top:4px;font-weight:700}
.plc.plflag{outline:2px dashed #e0a100;outline-offset:-2px}.plfl{background:#fff4d6;color:#7a4b00;font-weight:700;font-size:12px;padding:4px 8px;border-radius:8px;margin-bottom:6px}.plfl small{display:block;font-weight:400}
.co-dn{margin:6px 0 4px;padding:8px 12px;background:#fdf6ea;border-inline-start:4px solid #a8763e;border-radius:8px;color:#7a5a2e;font-size:13px;line-height:1.7}
@media (max-width:640px){.co-mid{grid-template-columns:1fr}.co-imgs.two{grid-template-columns:1fr}.co-hd{flex-direction:column}.co-who{text-align:right}.co-fac ul{columns:1}.co-plans{overflow-x:auto}.co-plans table{min-width:560px}}
@media print{body.co-print>*:not(#coPrint){display:none!important}body.co-print #coPrint{display:block!important;position:static!important}body.co-print #coPrint,body.co-print #coPrint *{visibility:visible!important}body.co-print{background:#fff!important;margin:0}
 #coPrint .co-sheet{border-radius:0;width:210mm;font-size:12px}#coPrint .co-mid{grid-template-columns:72mm 1fr}#coPrint .co-imgs img{max-height:58mm}#coPrint .co-plans table{font-size:12px}#coPrint .co-plans td{padding:4px 7px}#coPrint .co-plans td small{display:inline;margin-inline-start:4px}#coPrint .co-unit{padding-top:10px}#coPrint .co-unit h2{font-size:18px;margin-bottom:6px}#coPrint .co-hd{padding:16px 22px 14px}#coPrint .co-hd h1{font-size:26px}#coPrint .co-price .ln{padding:5px 0}#coPrint .co-price .net{padding:9px 12px;margin:6px 0}#coPrint .co-price .net b{font-size:26px}#coPrint .co-fac li{font-size:12px;padding:2px 16px 2px 0}#coPrint .co-fac li:before{top:9px}#coPrint .co-mid{padding:10px 22px}#coPrint .co-plans,#coPrint .co-fac{padding:4px 22px 6px}#coPrint .co-ft{padding:9px;margin-top:6px}
 #coPrint .co-hd,#coPrint .co-unit,#coPrint .co-mid,#coPrint .co-plans tr,#coPrint .co-fac li,#coPrint .co-price{break-inside:avoid}
 #coPrint .co-sheet h3{break-after:avoid}#coPrint .co-plans thead{display:table-header-group}#coPrint .co-ft{break-before:avoid}#coPrint .co-fac{break-inside:avoid-page}
 @page{size:A4;margin:10mm 0}@page :first{margin-top:0}}`;
document.head.appendChild(st);

// ===== ⏳ الاستلام و🧱 التشطيب على كارت الوحدة في «الأحسن» (سعر المتر · السعر · أقل قسط · أقل مقدم) وفي «على قد الميزانية» =====
// بيستخدم نفس كلام «عرض للعميل» (byCat: السكني لوحده والتجاري لوحده في المشاريع المختلطة)، من غير الملاحظات اللي بين قوسين.
function dfLine(p,a){if(!p)return '';const u=a&&(a.ref||a.u)||null;
 const cat=(u&&u.cat)||(a&&a.cat)||(typeof secOf==='function'?secOf(u,a&&a.lbl):'')||'r';
 const sh=t=>{t=clean(byCat(t,cat)).replace(/\s*[\(（][^)）]*[\)）]/g,'').replace(/\s+/g,' ').trim();return t.length>42?t.slice(0,40).replace(/\s+\S*$/,'')+'…':t};
 let del=sh(p.delivery),fin=sh(p.finishing);
 // الاستلام أحياناً مكتوب معاه التشطيب («3 سنين ونص – نص تشطيب») ← التشطيب يروح مكانه ومايتكررش
 if(del){const FN=/تشطيب|core|shell|سوبر لوكس|متشطب|فينيش/i;const parts=del.split(/\s+[–—-]\s+|\s*·\s*|،\s*/).filter(Boolean);const fp=parts.filter(x=>FN.test(x));
  if(fp.length&&fp.length<parts.length){del=parts.filter(x=>!FN.test(x)).join(' · ');if(!fin)fin=fp.join(' · ')}}
 if(!del&&!fin)return '';
 return `<div class="bc-df">${del?`<span>⏳ استلام <b>${E(del)}</b></span>`:''}${fin?`<span>🧱 <b>${E(fin)}</b></span>`:''}</div>`}
window.bouslaDfLine=dfLine;
const addDf=(h,o)=>{try{const ln=dfLine(o&&o.p,o&&o.a);if(!ln||!h)return h;const i=h.lastIndexOf('</div></div>');return i<0?h:h.slice(0,i)+ln+h.slice(i)}catch(e){return h}};
if(typeof bestCard==='function'){const B0=bestCard;bestCard=function(o){return addDf(B0.apply(this,arguments),o)}}
if(typeof budCard==='function'){const U0=budCard;budCard=function(o){return addDf(U0.apply(this,arguments),o)}}
{const st2=document.createElement('style');st2.textContent='.bc-df{display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:5px;font-size:12px;color:#475569}.bc-df b{font-weight:700;color:#1e293b}';document.head.appendChild(st2)}
})();
