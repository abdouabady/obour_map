// ===== 🏠 الشقق: كل شقة بكارت فيه صورتها وسعرها وأنظمة السداد محسوبة بأرقامها =====
// ملف من ملفات أطلس المشاريع – بيتحمل بعد 26-favorites.js
// بيجمع في مكان واحد: الوحدات المتاحة (inventory) + أمثلة الأسعار (examples) + أسعار التايبات (types) + أسعار الوحدات المكتوبة (units)
// ومن غير تكرار: نفس الشقة اللي جاية من أكتر من مكان بتبقى كارت واحد.
// قسم «أنظمة السداد» المنفصل وقسم «عروض وأسعار جاهزة» اتجمعوا هنا – البيانات نفسها زي ما هي ماتغيرتش.

// ---------- نوع الشقة (عدد الغرف) ----------
var APT_GROUPS=[['studio','استوديو'],['1','غرفة'],['2','غرفتين'],['3','3 غرف'],['4','4 غرف'],['5','5 غرف+'],['duplex','دوبلكس'],['pent','بنتهاوس'],['villa','فيلات وتاون'],['shop','محلات'],['office','إداري'],['clinic','طبي'],['pharm','صيدليات'],['other','شقق (عدد الغرف مش مكتوب)']];
function aptBr(t){t=String(t||'').toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي');
 if(/صيدلي|pharm/i.test(t))return 'pharm';if(/عياده|طبي|clinic|medical/i.test(t))return 'clinic';if(/اداري|مكتب|office|admin/i.test(t))return 'office';if(/محل|retail|ريتيل|shop|تجاري|f&b|كافيه|مطعم/i.test(t))return 'shop';
 if(/بنتهاوس|penthouse/i.test(t))return 'pent';if(/دوبلكس|duplex/i.test(t))return 'duplex';if(/فيلا|villa|تاون|town|توين|twin|stand ?alone|شاليه/i.test(t))return 'villa';
 if(/ا?ستوديو|studio/i.test(t))return 'studio';
 const m=t.match(/(\d)\s*(?:غرف|غرفه|نوم|bed|br\b)/i);if(m){const n=+m[1];return n>=5?'5':String(n)}
 if(/غرفتين|2\s*bed/i.test(t))return '2';if(/غرفه\s*(?:نوم)?(?!\s*\d)|غرفة|1\s*bed/i.test(t))return '1';return ''}
const aptGName=k=>(APT_GROUPS.find(g=>g[0]===k)||[,''])[1];
// خريطة مساحة ← نوع من «أسعار الوحدات» المكتوبة (مثلاً غرفتين: 102 · 110 · 125 م²)
function aptAreaMap(p){const M=[];(p.units||[]).forEach(u=>{const g=aptBr(u.type);if(!g)return;const ns=(String(u.area||'').replace(/,/g,'').match(/\d+(?:\.\d+)?/g)||[]).map(Number).filter(n=>n>=25&&n<2000);
 if(!ns.length)return;const range=/[–-]/.test(String(u.area))&&ns.length===2;M.push({g,ns,range})});return M}
function aptGuess(M,a){if(!a)return '';let best='',d=1e9;M.forEach(m=>{if(m.range&&a>=m.ns[0]-2&&a<=m.ns[1]+2){if(0<d){d=0;best=m.g}}m.ns.forEach(n=>{const x=Math.abs(n-a);if(x<=3&&x<d){d=x;best=m.g}})});return best}

// ---------- كل شقق المشروع (في القسم المفتوح) ----------
function aptList(p){const R=[];const M=aptAreaMap(p);
 const codes=t=>(String(t||'').match(/[A-Z]{1,3}\d{1,3}[-–]?[A-Z]?\d{1,4}|[A-Z]\d{1,2}-[A-Z]?\d{1,4}|\d{1,2}[A-Z]-\d{1,3}/gi)||[]).map(s=>s.toUpperCase().replace('–','-'));
 const mk=o=>{o.br=aptBr(o.lbl)||aptBr(o.note)||aptGuess(M,o.area)||(secOf(o.ref||{},o.lbl)==='c'?'shop':'other');o.ppm=o.area&&o.price?o.price/o.area:null;return o};
 // 1) الوحدات المتاحة
 (p.inventory||[]).forEach((u,i)=>{if(!inSec(p,u,u.type))return;const pr=+u.price,ar=+u.area;if(!(pr>0))return;
  const disc=(+u.price_after)||numIn(String(u.note||'').match(/بعد (?:ال)?خصم[^:\d]*:?\s*([\d,]+)/)?.[1]||'','price');
  const twin=R.find(r=>r.src==='inv'&&r.lbl===(u.type||'وحدة')&&r.area===(ar>0?ar:null)&&Math.abs(r.price-pr)<2&&(r.note||'')===(u.note||''));
  if(twin){twin.alts=twin.alts||[[twin.code,twin.floor,twin.phase]];twin.alts.push([u.code||'',u.floor||'',u.phase||'']);return}
  R.push(mk({k:'inv:'+i,src:'inv',inv:i,ref:u,lbl:u.type||'وحدة',code:u.code||'',floor:u.floor||'',view:u.view||'',garden:u.garden||'',phase:u.phase||'',area:ar>0?ar:null,price:pr,priceAfter:disc&&disc<pr?disc:null,note:u.note||'',date:u.date||'',dev:[]}))});
 // 2) أمثلة الأسعار: لو هي نفس وحدة متاحة (نفس الكود، أو نفس المساحة والسعر) بتتربط بيها كأرقام المطور
 (p.examples||[]).forEach((x,i)=>{if(!inSec(p,x,x.unit))return;const n=exNums(x);if(!n.pr)return;const cs=codes(x.unit);
  const t=String(x.price||'');const before=(t.match(/(?:قبل(?:\s*الخصم|ه)?\s*:?\s*)([\d,]{6,})/)||t.match(/([\d,]{6,})\s*قبل/)||[])[1];const listP=before?+before.replace(/,/g,''):null;
  const near=(x,y)=>x&&y&&Math.abs(x-y)<=Math.max(3,y*0.003);const noteNums=r=>(String(r.note||'').replace(/,/g,'').match(/\d{6,}/g)||[]).map(Number);
  const hit=R.find(r=>r.src==='inv'&&((r.code&&cs.some(c=>String(r.code).toUpperCase().includes(c)))||(n.ar&&r.area&&Math.abs(r.area-n.ar)<0.6&&(near(r.price,n.pr)||near(r.priceAfter,n.pr)||near(r.price,listP)||noteNums(r).some(v=>near(v,n.pr))))));
  const dev={lbl:x.unit,down:x.down,inst:x.installment,price:x.price,mo:n.mo};
  if(hit){hit.dev.push(dev);if(!hit.priceAfter&&/خصم/.test(t)&&n.pr<hit.price)hit.priceAfter=n.pr;return}
  const est=/تقديري/.test(x.unit+t);const same=R.find(r=>r.src==='ex'&&r.area===n.ar&&Math.abs(r.price-(listP||n.pr))<2);if(same){same.dev.push(dev);return}
  R.push(mk({k:'ex:'+i,src:'ex',ex:i,ref:x,lbl:x.unit||'مثال سعر',code:cs[0]||'',area:n.ar||null,price:listP||n.pr,priceAfter:listP&&n.pr<listP?n.pr:null,afterOnly:!listP&&/خصم/.test(t),est,note:x.finish||'',dev:[dev]}))});
 // 3) أسعار التايبات
 (p.types||[]).forEach((T,ti)=>{if(!inSec(p,T,T.name))return;(T.areas||[]).forEach((a,ai)=>{const ar=+a.area,pr=+a.price;if(!(ar>0&&pr>0))return;if(R.some(r=>r.area===ar&&Math.abs(r.price-pr)<2))return;
  R.push(mk({k:'ty:'+ti+':'+ai,src:'type',type:ti,ref:T,lbl:T.name+(a.det?' – '+a.det:''),area:ar,price:pr,note:T.desc||'',dev:[]}))})});
 // 4) «أسعار الوحدات» المكتوبة اللي فيها سعر ومساحة ومش متغطية
 if(typeof pePriceTok==='function')(p.units||[]).forEach((u,i)=>{if(!inSec(p,u,u.type)||peIsPpmTxt(u.price))return;const tk=pePriceTok(u.price,100000),a=peAreaOf(u.area);if(!tk||!a)return;
  if(R.some(r=>Math.abs(r.price-tk.v)<2||(r.priceAfter&&Math.abs(r.priceAfter-tk.v)<2)))return;/* نفس السعر متسجل في شقة فعلًا */const from=/من|تبدأ|يبدأ|متوسط/.test(String(u.price));
  R.push(mk({k:'un:'+i,src:'unit',un:i,ref:u,lbl:u.type||'وحدة',area:a,price:tk.v,from,avg:/متوسط/.test(String(u.price)),est:/تقديري/.test(u.type+u.price),note:u.notes||'',dev:[]}))});
 return R}

// ---------- صورة الشقة: مسقط فيه نفس المساحة أو الكود ----------
function aptImg(p,a){const IM=(p.images||[]).filter(i=>i&&i.src&&!/location\.(jpg|png)$/i.test(i.src));if(!IM.length)return null;
 const txt=i=>(String(i.src)+' '+(i.caption||'')).toLowerCase();const isPlan=i=>/plan|مسقط|layout|floor/.test(txt(i));
 const ar=a.area?Math.round(a.area):0;const hasN=(i,n)=>new RegExp('(^|[^\\d])'+n+'([^\\d]|$)').test(txt(i));
 const ck=(String(a.code||'').match(/[A-Za-z0-9]+[-–]?[A-Za-z0-9]*\d[A-Za-z0-9-]*/)||[''])[0].toLowerCase();let c=ck.length>=4?IM.filter(i=>txt(i).includes(ck)):[];
 if(!c.length&&ar)c=IM.filter(i=>hasN(i,ar)&&(isPlan(i)||/م²|sqm|m2|flyer|unit|type/.test(txt(i))));
 return c.sort((x,y)=>(isPlan(y)?1:0)-(isPlan(x)?1:0))[0]||null}

// ---------- أنظمة السداد اللي تنفع للشقة ----------
function aptPlans(p,a){let PL=(p.plans||[]).map((x,i)=>({x,i})).filter(o=>inSec(p,o.x,[o.x.label,o.x.note].join(' ')));
 const ac=a.ref?secOf(a.ref,a.lbl):'';if(ac)PL=PL.filter(o=>!o.x.cat||o.x.cat===ac);
 if(a.src==='type'&&a.ref&&(a.ref.plans||[]).length)PL=a.ref.plans.map((x,j)=>({x,i:null,tj:j}));
 return PL}
function aptRows(p,a){const base=a.price;return aptPlans(p,a).map(o=>{const x=o.x;const skipDisc=a.afterOnly&&x.discount;const xx=skipDisc?Object.assign({},x,{discount:0}):x;const c=plCalc(xx,base);return {o,x,c,skipDisc}})}

// ---------- الرسم ----------
var aptSel={},aptSort={},aptFocus={};
const aptMoney=v=>v?fmt(Math.round(v)):'—';
function aptPlanTable(p,a){const R=aptRows(p,a);if(!R.length)return '<p class="muted apt-np">مفيش أنظمة سداد متسجلة للمشروع ده لسه.</p>';
 const best=Math.min(...R.filter(r=>!r.c.cash&&r.c.inst>0).map(r=>r.c.inst));
 return `<div class="apt-pt"><table><tr><th>النظام</th><th>المقدم</th><th>دفعات تانية</th><th>القسط الشهري</th><th>المدة</th><th></th></tr>${R.map(({o,x,c,skipDisc})=>{
  if(c.cash)return `<tr><td><b>كاش</b>${x.discount?` <em class="apt-d">خصم ${+(x.discount*100).toFixed(1)}%</em>`:''}</td><td colspan="4" data-l="الإجمالي"><b>${aptMoney(c.net)}</b> دفعة واحدة</td><td>${o.i!=null?`<button class="light apt-q" data-aq="${o.i}" title="عرض سعر بالنظام ده">💰</button>`:''}</td></tr>`;
  const ex=(x.extra||[]).map(e=>`${aptMoney(c.net*e.pct)} <small>(${+(e.pct*100).toFixed(1)}% بعد ${typeof mYears==='function'?mYears(e.month):e.month+' شهر'})</small>`).join('<br>');
  return `<tr class="${c.inst===best?'apt-best':''}"><td>${esc(x.label||'')}${x.discount&&!skipDisc?` <em class="apt-d">خصم ${+(x.discount*100).toFixed(1)}% ← ${aptMoney(c.net)}</em>`:''}${skipDisc?' <em class="apt-w">السعر بعد خصم أصلًا – الخصم مش متحسب تاني</em>':''}</td>
   <td data-l="المقدم"><b>${aptMoney(c.down)}</b> <small>${+((x.down||0)*100).toFixed(1)}%</small></td><td data-l="دفعات تانية">${ex||'—'}</td><td data-l="القسط الشهري"><b>${aptMoney(c.inst)}</b>${c.paid?`<small class="apt-paid">بيتدفع ${c.paid[1]}: ${aptMoney(c.paidAmt)}</small>`:''}</td>
   <td data-l="المدة">${typeof mFull==='function'?mFull(c.n):c.n+' شهر'}</td><td>${o.i!=null?`<button class="light apt-q" data-aq="${o.i}" title="عرض سعر بالنظام ده">💰</button>`:''}</td></tr>`}).join('')}</table></div>`}
function aptCard(p,a){const im=aptImg(p,a);const fo={pid:p.id,lbl:a.lbl,area:a.area||0,price:a.price,code:a.code||''};
 const tags=[a.src==='inv'?'<i class="apt-t ok">متاح</i>':'',a.est?'<i class="apt-t est">تقديري</i>':'',a.from?`<i class="apt-t from">${a.avg?'متوسط':'سعر «يبدأ من»'}</i>`:'',a.date?`<i class="apt-t dt">${esc(a.date)}</i>`:''].join('');
 const meta=[a.code&&('كود '+a.code),a.floor&&('الدور '+a.floor),a.view,a.phase].filter(Boolean).map(esc).join(' · ');
 const altTxt=a.alts?`<div class="apt-alt">🔁 ${a.alts.length} وحدات بنفس السعر: ${a.alts.map(x=>esc([x[0],x[1]&&('الدور '+x[1]),x[2]].filter(Boolean).join(' · ')||'—')).join(' | ')}</div>`:'';
 const dev=a.dev.length?`<div class="apt-dev"><b>📩 أرقام المطور في الرسالة:</b>${a.dev.map(d=>`<div>${d.lbl&&d.lbl!==a.lbl?`<small>${esc(d.lbl)}</small> `:''}${d.price?`السعر: ${esc(d.price)} · `:''}${d.down&&d.down!=='—'?`المقدم: ${esc(d.down)}`:''}${d.inst&&d.inst!=='—'?` · القسط: ${esc(d.inst)}`:''}</div>`).join('')}</div>`:'';
 const fav=typeof favBtn==='function'&&a.area?favBtn(fo):'';
 return `<div class="apt" data-ak="${esc(a.k)}" data-aa="${a.area||''}" data-ap="${Math.round(a.price)}">
  <div class="apt-h">${im?`<div class="apt-img" data-aimg="${esc(im.src)}" title="${esc(im.caption||'')}"><img loading="lazy" decoding="async" ${String(im.src).startsWith('idb:')?`data-idb="${esc(im.src.slice(4))}"`:`src="${esc(im.src)}"`} alt="" loading="lazy" onerror="this.parentNode.classList.add('noimg')"><span>🔍</span></div>`:`<div class="apt-img noimg"><span>${esc(aptGName(a.br)||'')}</span></div>`}
   <div class="apt-i"><div class="apt-n">${esc(a.lbl)} ${tags}</div>${+a.garden>0?`<div class="apt-gdbar">🌳 بجاردن خاص <b>${(+a.garden).toLocaleString('en',{maximumFractionDigits:2})} م²</b>${a.area?`<span>· الشقة ${(+a.area).toLocaleString('en',{maximumFractionDigits:2})} م² + الجاردن = ${(+a.area+ +a.garden).toLocaleString('en',{maximumFractionDigits:2})} م²</span>`:''}</div>`:''}${a.alts?altTxt:(meta?`<div class="apt-m">${meta}</div>`:'')}
    <div class="apt-k"><span><small>${+a.garden>0?'مساحة الشقة':'المساحة'}</small><b>${a.area?(+a.area).toLocaleString('en',{maximumFractionDigits:2})+' م²':'—'}</b></span>${+a.garden>0?`<span class="apt-gd"><small>🌳 الجاردن</small><b style="color:#15803d">${(+a.garden).toLocaleString('en',{maximumFractionDigits:2})} م²</b></span>`:''}<span><small>${a.from?(a.avg?'متوسط السعر':'يبدأ من'):'السعر'}</small><b>${aptMoney(a.price)}</b>${a.priceAfter?`<small class="apt-af">بعد الخصم ${aptMoney(a.priceAfter)}</small>`:''}${a.afterOnly?'<small class="apt-af">ده السعر بعد الخصم</small>':''}</span><span><small>سعر المتر</small><b>${a.ppm?aptMoney(a.ppm):'—'}</b></span></div>
    ${a.note?`<div class="apt-note">${esc(a.note)}</div>`:''}</div>
   <div class="apt-act">${fav}<button class="light apt-q" data-aq="" title="اعمل عرض سعر للشقة دي">💰 عرض سعر</button></div></div>
  ${dev}<details class="apt-pl" ${aptFocus[p.id]===a.k?'open':''}><summary>🗓 أنظمة السداد على الشقة دي (${aptRows(p,a).length})</summary>${aptPlanTable(p,a)}</details></div>`}
function aptHtml(p){const L=aptList(p);const OF=(p.offers||[]).filter(o=>inSec(p,o,o.text));const act=OF.filter(o=>!(o.until&&o.until<today));
 const TX=(p.payment||[]).filter(t=>inSec(p,null,t)),UN=(p.units||[]).filter(u=>inSec(p,u,u.type));
 if(!L.length&&!act.length&&!TX.length&&!UN.length)return '';
 const groups=APT_GROUPS.map(g=>[g[0],g[1],L.filter(a=>a.br===g[0]).length]).filter(g=>g[2]);const nGd=L.filter(a=>+a.garden>0).length;const cur=aptSel[p.id]==='__gd'&&nGd?'__gd':aptSel[p.id]&&groups.some(g=>g[0]===aptSel[p.id])?aptSel[p.id]:'';
 const sk=aptSort[p.id]||'price';const sorter={price:(a,b)=>a.price-b.price,area:(a,b)=>(a.area||1e9)-(b.area||1e9),ppm:(a,b)=>(a.ppm||1e12)-(b.ppm||1e12),garden:(a,b)=>(+b.garden||0)-(+a.garden||0)||a.price-b.price}[sk]||((a,b)=>a.price-b.price);
 const show=L.filter(a=>!cur||(cur==='__gd'?+a.garden>0:a.br===cur)).sort((a,b)=>(a.est?1:0)-(b.est?1:0)||sorter(a,b));
 const grpOrder=cur?[[cur]]:groups;
 return `<div class="sec aptsec"><h3>🏠 الشقق والأسعار${L.length?` <small class="muted">(${L.length})</small>`:''}</h3>
 ${act.length?`<div class="apt-of">${act.map(o=>`<span>🎁 ${esc(o.text)}${o.until?` <small>(لحد ${esc(o.until)})</small>`:''}</span>`).join('')}</div>`:''}
 ${L.length?`<div class="apt-bar"><div class="apt-g"><span class="${cur?'':'on'}" data-ag="">الكل <i>${L.length}</i></span>${groups.map(g=>`<span class="${cur===g[0]?'on':''}" data-ag="${g[0]}">${g[1]} <i>${g[2]}</i></span>`).join('')}${nGd?`<span class="apt-ggd ${cur==='__gd'?'on':''}" data-ag="__gd">🌳 بجاردن <i>${nGd}</i></span>`:''}</div>
  <label class="apt-s">رتّب: <select data-as="1">${[['price','الأرخص'],['area','المساحة'],['ppm','سعر المتر']].concat(nGd?[['garden','الجاردن الأكبر']]:[]).map(([v,t])=>`<option value="${v}" ${sk===v?'selected':''}>${t}</option>`).join('')}</select></label></div>
 ${(cur==='__gd'?[['__gd','🌳 وحدات بجاردن']]:cur?[[cur,aptGName(cur)]]:groups).map(([g,name])=>{const A=g==='__gd'?show:show.filter(a=>a.br===g);if(!A.length)return '';const mn=Math.min(...A.map(a=>a.price));
  return `<div class="apt-grp"><h4>${esc(name)} <small>${A.length} · من ${aptMoney(mn)}</small></h4>${A.map(a=>aptCard(p,a)).join('')}</div>`}).join('')}`:'<p class="muted">مفيش شقق بسعر ومساحة متسجلة لسه.</p>'}
 ${TX.length||UN.length?`<details class="updet apt-raw"><summary>📄 زي ما المطور كاتبها (الأنظمة ${TX.length} · الأسعار ${UN.length})</summary>${UN.length?`<div class="scroll"><table class="uptbl"><tr><th>النوع</th><th>المساحات</th><th>السعر</th><th>ملاحظة</th></tr>${UN.map(u=>`<tr><td>${esc(u.type||'')}</td><td>${esc(u.area||'—')}</td><td>${esc(u.price||'—')}</td><td>${esc(u.notes||'')}</td></tr>`).join('')}</table></div>`:''}${TX.length?`<ul>${TX.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}</details>`:''}</div>`}

// ---------- التفاعل ----------
function aptRerender(p,keepOpen){const D=$('#detail'),s=D.querySelector('.aptsec');if(!s)return;const open=[...s.querySelectorAll('details.apt-pl[open]')].map(d=>d.closest('.apt').dataset.ak);
 const n=document.createElement('div');n.innerHTML=aptHtml(p);const nw=n.firstElementChild;if(!nw)return;s.replaceWith(nw);if(typeof colApply==='function')colApply(D,p);
 open.forEach(k=>{const c=nw.querySelector(`.apt[data-ak="${CSS.escape(k)}"] details.apt-pl`);if(c)c.open=true});resolveImgs(nw)}
(function(){const D=$('#detail');
 D.addEventListener('click',e=>{const s=e.target.closest('.aptsec');if(!s)return;const p=DB.projects.find(x=>x.id===sel)||D._upP;if(!p)return;
  const g=e.target.closest('[data-ag]');if(g){aptSel[p.id]=g.dataset.ag;aptRerender(p);return}
  const im=e.target.closest('[data-aimg]');if(im){const lb=$('#lbImg'),img=im.querySelector('img');lb.src=img?img.src:im.dataset.aimg;lb.classList.remove('big');$('#lb').style.display='block';return}
  const q=e.target.closest('.apt-q');if(q){const card=q.closest('.apt');const a=aptList(p).find(x=>x.k===card.dataset.ak);if(!a)return;openQuote(p.id);
   setTimeout(()=>{if(a.src==='inv'){$('#qUnit').value=String(a.inv);qUnitChange()}else{$('#qUnit').value='';$('#qType').value=a.lbl+(a.code?' – كود '+a.code:'');$('#qArea').value=a.area?String(a.area):'';$('#qPrice').value=String(Math.round(a.price));$('#qPpm').value=a.ppm?String(Math.round(a.ppm)):''}
    if(q.dataset.aq!==''){$('#qPlan').value=q.dataset.aq;qPlanChange()}if(typeof qCalc==='function')qCalc()},30);return}});
 D.addEventListener('change',e=>{const s=e.target.closest('.aptsec [data-as]');if(!s)return;const p=DB.projects.find(x=>x.id===sel)||D._upP;if(!p)return;aptSort[p.id]=s.value;aptRerender(p)});
})();
// القسم مفتوح افتراضيًا
if(typeof COL_DEF_OPEN!=='undefined')COL_DEF_OPEN.add('🏠 الشقق والأسعار');

// فتح شقة من المفضلة: نروح على كارتها ونفتح أنظمتها
function aptFocusOn(p,area,price){const L=aptList(p);const a=L.find(x=>x.area&&Math.abs(x.area-area)<0.6&&Math.abs(x.price-price)<3)||L.find(x=>x.area&&Math.abs(x.area-area)<0.6&&x.priceAfter&&Math.abs(x.priceAfter-price)<3);if(!a)return;
 aptFocus[p.id]=a.k;aptSel[p.id]=a.br;setTimeout(()=>{aptRerender(p);const c=$('#detail').querySelector(`.apt[data-ak="${CSS.escape(a.k)}"]`);if(c){c.classList.add('apt-focus');for(let d=c.parentElement.closest('details');d;d=d.parentElement&&d.parentElement.closest('details'))d.open=true;const det=c.querySelector('details.apt-pl');if(det)det.open=true;c.scrollIntoView({behavior:'smooth',block:'start'})}},120)}

// ---------- 🗗 افتح في تاب جديدة (كليك يمين «Open in new tab» · كليك الوسط · Ctrl+كليك) ----------
// اللينك: #<المشروع> أو #<المشروع>/u/<المساحة>/<السعر> أو #<المشروع>/k/<مفتاح الكارت>
function ntUrl(h){return location.pathname+location.search+'#'+h}
function ntHref(el){
 let h=el.closest('#gsRes [data-href]');if(h)return h.dataset.href;
 h=el.closest('#detail .apt[data-ak]');if(h&&sel){const a=h.dataset.aa,pr=h.dataset.ap;return encodeURIComponent(sel)+(a&&pr?`/u/${a}/${pr}`:'/k/'+encodeURIComponent(h.dataset.ak))+(typeof secSel!=='undefined'&&secSel[sel]?'/'+secSel[sel]:'')}
 h=el.closest('.bc[data-bpid]');if(h)return encodeURIComponent(h.dataset.bpid)+(h.dataset.bar&&h.dataset.bpr?`/u/${h.dataset.bar}/${h.dataset.bpr}`:'');
 h=el.closest('[data-fvo]');if(h&&typeof favAll==='function'){const f=favAll().find(z=>z.id===h.dataset.fvo);if(f)return encodeURIComponent(f.pid)+(f.area&&f.price?`/u/${f.area}/${Math.round(f.price)}`:'')+(f.cat?'/'+f.cat:'')}
 h=el.closest('[data-ru]');if(h&&typeof recGet==='function'){const it=recGet().find(z=>z.id===h.dataset.ru);if(it&&it.pid)return encodeURIComponent(it.pid)+(it.k?'/k/'+encodeURIComponent(it.k):'')}
 h=el.closest('#list .card[data-id]');if(h)return encodeURIComponent(h.dataset.id);
 return ''}
(function(){
 // الزرار والحاجات اللي جوه الكارت تفضل شغالة زي ما هي
 const skip=el=>el.closest('button,input,select,textarea,summary,label,.eye,.cmp,[data-aimg],details.apt-pl,a:not(.nt-a)');
 let ov=null;const drop=()=>{if(ov){ov.remove();ov=null}};
 // كليك يمين: بنحط لينك شفاف فوق الكارت لحظة الكليك، فالمتصفح يطلّع قايمة اللينك (Open link in new tab)
 document.addEventListener('pointerdown',e=>{if(e.target.classList&&e.target.classList.contains('nt-a'))return;drop();if(e.button!==2||e.pointerType==='touch')return;
  if(skip(e.target))return;const h=ntHref(e.target);if(!h)return;
  const host=e.target.closest('#gsRes [data-href],.apt-i,.bc,[data-fvo],[data-ru],#list .card')||e.target;const r=host.getBoundingClientRect();
  ov=document.createElement('a');ov.className='nt-a';ov.href=ntUrl(h);ov.target='_blank';ov.rel='noopener';
  ov.style.cssText=`position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;z-index:2147483000;background:transparent;display:block`;
  ov.addEventListener('click',ev=>{ev.preventDefault();drop();const u=document.elementFromPoint(ev.clientX,ev.clientY);if(u)u.click()});document.body.appendChild(ov);ov._x=e.clientX;ov._y=e.clientY},true);
 document.addEventListener('pointermove',e=>{if(ov&&Math.hypot(e.clientX-ov._x,e.clientY-ov._y)>6)drop()},true);
 ['scroll','keydown'].forEach(t=>addEventListener(t,drop,true));addEventListener('blur',e=>{if(e.target===window)drop()});
 document.addEventListener('contextmenu',e=>{if(ov&&e.target===ov)setTimeout(drop,400)},true);
 // كليك الوسط و Ctrl/⌘+كليك
 const open=(e,h)=>{e.preventDefault();e.stopPropagation();window.open(ntUrl(h),'_blank','noopener')};
 document.addEventListener('auxclick',e=>{if(e.button!==1||skip(e.target))return;const h=ntHref(e.target);if(h)open(e,h)},true);
 document.addEventListener('mousedown',e=>{if(e.button===1&&!skip(e.target)&&ntHref(e.target))e.preventDefault()},true);
 document.addEventListener('click',e=>{if(!(e.ctrlKey||e.metaKey)||e.button!==0||skip(e.target))return;const h=ntHref(e.target);if(h)open(e,h)},true);
 document.addEventListener('mousedown',e=>{if(e.button===0&&(e.ctrlKey||e.metaKey)&&!skip(e.target)&&e.target.closest('#gsRes [data-href]'))e.stopPropagation()},true);
})();
// فتح اللينك: المشروع + الوحدة نفسها
function ntRoute(){const h=decodeURIComponent(location.hash.slice(1));if(!h)return;const m=h.match(/^([^/]+)\/(u|k)\/([^/]+)(?:\/([^/]+))?(?:\/([rc]))?$/);if(!m){/* #مشروع بس: نعيد فتحه بعد ما كل الأجزاء تتحمل (07 بيفتحه بدري قبل قسم الشقق) */if(DB.projects.some(p=>p.id===h)){const L=document.getElementById('landing');if(L)L.style.display='none';openProject(h,true)}return}
 const p=DB.projects.find(x=>x.id===m[1]);if(!p)return;const L=document.getElementById('landing');if(L)L.style.display='none';
 let cat=m[2]==='u'?m[5]:m[4];if(cat&&typeof secSel!=='undefined')secSel[p.id]=cat;
 const find=()=>{const A=aptList(p);return m[2]==='k'?A.find(a=>a.k===m[3]):A.find(a=>a.area&&Math.abs(a.area-(+m[3]))<0.6&&(Math.abs(a.price-(+m[4]))<3||(a.priceAfter&&Math.abs(a.priceAfter-(+m[4]))<3)))};
 if(!cat&&typeof secBoth==='function'&&secBoth(p)){for(const c of ['r','c']){secSel[p.id]=c;if(find())break}}
 openProject(p.id,true);const a=find();if(!a){toast&&toast('الوحدة دي مبقتش في الأسعار – ده المشروع');return}
 setTimeout(()=>aptFocusOn(p,a.area,a.price),450)}
if(document.readyState==='complete')setTimeout(ntRoute,300);else addEventListener('load',()=>setTimeout(ntRoute,300));

// ---------- ⎋ Esc يقفل أعلى بوباب مفتوح (كارت الوحدة، عرض للعميل، الإشعارات، المفضلة، وأي شباك فوق الصفحة) ----------
(function(){const LEAVE=new Set(['qModal','edModal','visModal','cmpModal','landing','detail','lb','altPanel']);// دول ليهم قفل خاص في 16-layout
 const z=el=>{const v=parseInt(getComputedStyle(el).zIndex,10);return isNaN(v)?0:v};
 document.addEventListener('keydown',e=>{if(e.key!=='Escape'||e.defaultPrevented)return;
  if(document.activeElement&&document.activeElement.id==='gsQ'&&document.getElementById('gsRes').style.display==='block')return;
  const W=innerWidth,H=innerHeight;
  const cand=[...document.body.querySelectorAll('body > *')].filter(el=>{if(el.classList.contains('nt-a'))return false;const cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden'||cs.position!=='fixed')return false;
   const r=el.getBoundingClientRect();const vw=Math.min(r.right,W)-Math.max(r.left,0),vh=Math.min(r.bottom,H)-Math.max(r.top,0);return vw>=W*0.4&&vh>=H*0.5&&+cs.opacity>0.05}).sort((a,b)=>z(b)-z(a));
  const top=cand[0];if(!top||LEAVE.has(top.id))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(top.id==='ntPanel'&&typeof ntClose==='function'){ntClose();return}
  if(top.id==='coM')document.body.classList.remove('co-open');
  const x=top.querySelector('[data-ucx],[data-cox],[data-ftx],.close,.x,[aria-label="close"],[title="قفل"],[title="إغلاق"]')||[...top.querySelectorAll('button')].find(b=>/^\s*(✕|×|✖|❌|إغلاق|قفل|رجوع)\s*$/.test(b.textContent));
  if(x){x.click();if(getComputedStyle(top).display==='none')return}
  top.style.display='none'},true);
})();

// ---------- ⏳ عدّاد العروض اللي بتخلص (27/12) ----------
function offDays(o){if(!o||!o.until)return null;const m=String(o.until).match(/^(\d{4})-(\d{2})-(\d{2})/);if(!m)return null;const t0=new Date();t0.setHours(0,0,0,0);return Math.round((new Date(+m[1],+m[2]-1,+m[3])-t0)/864e5)}
function offLeftTxt(d){return d<0?'انتهى':d===0?'بيخلص النهارده':d===1?'بيخلص بكره':'فاضل '+d+(d<=10?' أيام':' يوم')}
function offLeftTag(o){const d=offDays(o);if(d==null||d>14)return '';return ` <span class="of-left ${d<0?'x':d<=2?'r':'o'}" title="العرض لحد ${esc(o.until)}">⏳ ${offLeftTxt(d)}</span>`}
window.offDays=offDays;window.offLeftTag=offLeftTag;
if(typeof aptHtml==='function'){const _ah=aptHtml;aptHtml=window.aptHtml=function(p){let h=_ah(p);(p.offers||[]).forEach(of=>{const t=offLeftTag(of);if(!t)return;const s='🎁 '+esc(of.text);const i=h.indexOf(s);if(i>=0&&h.slice(i+s.length,i+s.length+40).indexOf('of-left')<0)h=h.slice(0,i+s.length)+t+h.slice(i+s.length)});return h}}
// على كارت المشروع في القايمة
(function(){const L=document.getElementById('list');if(!L)return;
 const deco=()=>L.querySelectorAll('.card[data-id]').forEach(c=>{if(c.dataset.ofl)return;c.dataset.ofl=1;const p=DB.projects.find(x=>x.id===c.dataset.id);if(!p)return;
  let best=null;(p.offers||[]).forEach(o=>{const d=offDays(o);if(d!=null&&d>=0&&d<=7&&(best==null||d<best.d))best={d,o}});if(!best)return;
  const b=c.querySelector('b');if(b)b.insertAdjacentHTML('beforeend',`<span class="tag ofl ${best.d<=2?'r':''}" title="${esc(best.o.text)}">⏳ عرض ${offLeftTxt(best.d)}</span>`)});
 new MutationObserver(deco).observe(L,{childList:true});deco();
 const c=document.createElement('style');c.textContent=`.of-left{display:inline-block;font-size:11.5px;font-weight:700;border-radius:8px;padding:0 7px;margin-inline-start:6px;white-space:nowrap}.of-left.o{background:#ffedd5;color:#9a3412;border:1px solid #fdba74}.of-left.r{background:#fee2e2;color:#991b1b;border:1px solid #fca5a5}.of-left.x{background:#e5e7eb;color:#4b5563}
#list .tag.ofl{background:#ffedd5;color:#9a3412;border:1px solid #fdba74;border-radius:8px;padding:0 6px;font-size:11px;margin-inline-start:6px;font-weight:700;white-space:nowrap}#list .tag.ofl.r{background:#fee2e2;color:#991b1b;border-color:#fca5a5}
.apt-cmp{margin:6px 0 2px;padding:6px 8px;border-radius:8px;background:#fffbeb;border:1px dashed #f59e0b;font-size:12.5px;line-height:1.7}.apt-cmp b{font-size:12px}.apt-cmp .nw{color:#15803d;font-weight:700}.apt-cmp .od{color:#b45309;text-decoration:line-through;text-decoration-color:#d97706aa}`;document.head.appendChild(c)})();

// ---------- 🔀 مقارنة القوايم المتكررة: نفس الوحدة بأسعار مختلفة من رسايل مختلفة (27/12) ----------
const _cmpCache={};
function aptSibs(p,a){const k=p.id+'|'+((typeof secSel!=='undefined'&&secSel[p.id])||'')+'|'+(p.inventory||[]).length;let L=_cmpCache[k];if(!L){L=_cmpCache[k]=aptList(p)}
 if(a.code||!a.area)return [];const vw=String(a.view||'').trim(),g=+a.garden||0;
 return L.filter(s=>s.k!==a.k&&!s.code&&s.area&&Math.abs(s.area-a.area)<0.6&&Math.abs((+s.garden||0)-g)<1.5&&cmpLag(s)===cmpLag(a)&&s.br===a.br&&String(s.floor||'')===String(a.floor||'')&&String(s.phase||'')===String(a.phase||'')&&cmpDiffMsg(s,a)&&(cmpLbl(s.lbl)===cmpLbl(a.lbl))&&s.price!==a.price)}
function cmpDiffMsg(x,y){const i=r=>(r.ref&&r.ref.src_msg&&r.ref.src_msg.id)||'';if(i(x)&&i(y))return i(x)!==i(y);return (x.date||'')!==(y.date||'')}
function cmpLbl(t){return String(t||'').replace(/فيو\s*(lagoon|لاجون|اللاجون)/ig,'').replace(/(أقل سعر|سعر البداية|يبدأ من|من سعر)/g,'').replace(/\d+(\.\d+)?\s*(م²|م2|متر|م)?/g,'').replace(/[–\-()·,]/g,' ').replace(/\s+/g,' ').trim()}
function cmpLag(x){return /lagoon|لاجون/i.test((x.lbl||'')+' '+(x.view||''))?1:0}
if(typeof aptCard==='function'){const _ac=aptCard;aptCard=window.aptCard=function(p,a){let h=_ac(p,a);try{const S=aptSibs(p,a);if(!S.length)return h;
  const all=[a].concat(S).map(x=>({pr:x.priceAfter||x.price,d:x.date||'',me:x===a})).sort((x,y)=>String(y.d).localeCompare(String(x.d))||x.pr-y.pr);
  const fd=d=>d?(typeof pdFmt==='function'?pdFmt(d):d.slice(8)+'/'+d.slice(5,7)):'من غير تاريخ';
  const line=`<div class="apt-cmp">🔀 <b>نفس المساحة اتبعتت بأكتر من سعر:</b> ${all.map((x,i)=>`<span class="${i===0?'nw':'od'}">${aptMoney(x.pr)} (${fd(x.d)}${i===0?' – الأحدث':''})</span>`).join(' · ')}${all[0].me?'':' <small>← الكارت ده مش الأحدث</small>'}</div>`;
  const i=h.lastIndexOf('</div>');return i>0?h.slice(0,i)+line+h.slice(i):h+line}catch(e){return h}}}
