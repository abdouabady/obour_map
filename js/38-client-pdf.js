// ===== v2.2.1: عرض سعر PDF للعميل + سجل التعديلات (داخلي) =====
// ملف من ملفات أطلس المشاريع – بيتحمل بعد 37-notify.js
(function(){
const $$=s=>document.querySelector(s);
const F=n=>isFinite(n)?Math.round(n).toLocaleString('en-US'):'—';
const dd=s=>{const m=String(s||'').match(/(\d{4})-(\d{2})-(\d{2})/);return m?`${+m[3]}/${+m[2]}/${m[1]}`:''};

// ---------- 1) PDF للعميل ----------
function mainImg(p){const im=p.images||[];const m=im.find(i=>i.main)||im.find(i=>/رندر|render|واجهة|cover/i.test((i.caption||'')+i.src))||im[0];return m?m.src:''}
function curUnit(p){const i=$$('#qUnit')?$$('#qUnit').value:'';return i!==''?(p.inventory||[])[+i]:null}
function build(){if(typeof qCalc==='function')qCalc();
 const p=DB.projects.find(x=>x.id===$$('#qProj').value);if(!p){toast('اختار مشروع ووحدة الأول');return null}
 const q=qRead();if(!(q.price>0)){toast('اختار وحدة أو اكتب السعر الأول');return null}
 const r=qCompute(q),u=curUnit(p);const plOpt=$$('#qPlan');const plan=plOpt&&plOpt.value!==''?(p.plans||[])[+plOpt.value]:null;
 const paidF=($$('#qFreq')&&$$('#qFreq').dataset.paid)||'';const pf=paidF||(plan&&plan.freq&&plan.freq!=='m'&&plan.freq!=='cash'?plan.freq:'');const P=FREQ[pf]||null;
 const broker=($$('#qBroker')&&$$('#qBroker').value)||'';const client=($$('#qClient')&&$$('#qClient').value)||'';
 const cover=mainImg(p),planImg=u&&u.plan?u.plan:'';
 const k=[];if(q.area)k.push(['المساحة',q.area+' م²'+(u&&u.garden?` + جاردن ${u.garden}`:'')]);
 if(u&&u.type)k.push(['النوع',u.type.split('–')[0].trim()]);if(u&&u.code)k.push(['الكود',u.code]);
 if(q.area)k.push(['سعر المتر',F(r.net/q.area)]);if(p.delivery)k.push(['الاستلام',String(p.delivery).replace(' (من كلام المطور)','').slice(0,40)]);if(p.finishing)k.push(['التشطيب',String(p.finishing).slice(0,40)]);
 if(q.maint)k.push(['الصيانة',Math.round(q.maint*100)+'%']);
 const rows=[];
 if(r.cash){rows.push(['كاش'+(q.disc?` (خصم ${Math.round(q.disc*100)}%)`:''),F(r.net),'مع التعاقد'])}
 else{rows.push([`المقدم ${Math.round(q.down*100)}%`,F(r.down),'مع التعاقد']);
  r.ex.forEach(e=>rows.push([`دفعة ${+(e.pct*100).toFixed(1)}%`,F(e.amt),`بعد ${e.month} شهر`]));
  if(P&&q.freq==='m'){rows.push([`القسط ${P[1]}`,F(r.inst*P[0]),`كل ${P[0]} شهور × ${Math.round(r.n/P[0])}`]);rows.push(['يعني شهريًا حوالي',F(r.inst),'—'])}
  else rows.push([`القسط ${r.per[1]}`,F(r.inst),`× ${r.n} قسط`]);
  (r.atIt||[]).forEach(x=>rows.push([x.name,F(x.amt),'عند الاستلام']))}
 if(r.maint)rows.push([`وديعة الصيانة ${Math.round(q.maint*100)}%`,F(r.maint),'قبل الاستلام']);
 const why=(p.highlights||[]).slice(0,5);
 const pdate=u&&u.date?dd(u.date):dd(p.updated);
 const html=`<div class="cp-pg"><div class="cp-hero"${cover?` style="background-image:url('${esc(cover)}')"`:''}>
 ${broker?`<div class="cp-brand">🧭 ${esc(broker.split(' – ')[0])}</div>`:''}${/فوري/.test(p.delivery||p.status||'')?'<div class="cp-badge">استلام فوري</div>':''}
 <div class="cp-ht"><h1>${esc(p.name_ar||'')}</h1><div class="cp-en">${esc([p.name_en,devName(p.developer)].filter(Boolean).join(' · '))}</div>${p.district?`<div class="cp-loc">📍 ${esc(p.district)}</div>`:''}</div></div>
 <div class="cp-body"><div>${client?`<p class="cp-cl">مقدَّم لـ: <b>${esc(client)}</b></p>`:''}
 <h2>الوحدة</h2><div class="cp-k"><div class="pr"><small>إجمالي السعر${q.disc&&!r.cash?` (بعد خصم ${Math.round(q.disc*100)}%)`:''}</small><b>${F(r.net)} جنيه</b></div>${k.map(x=>`<div><small>${x[0]}</small><b>${esc(String(x[1]))}</b></div>`).join('')}</div>
 <h2>نظام السداد${plan?' – '+esc(plan.label):''}</h2><table><tr><th>البند</th><th>المبلغ</th><th>الميعاد</th></tr>${rows.map(x=>`<tr><td>${x[0]}</td><td class="n">${x[1]}</td><td>${x[2]}</td></tr>`).join('')}</table>
 ${why.length?`<h2>ليه ${esc(p.name_ar||'')}؟</h2><ul>${why.map(h=>`<li>${esc(h)}</li>`).join('')}</ul>`:''}</div>
 <div>${planImg?`<h2>مسقط الوحدة</h2><div class="cp-plan"><img loading="lazy" decoding="async" src="${esc(planImg)}"><small>${esc([u.code,q.area+' م²',u.floor?'الدور '+u.floor:''].filter(Boolean).join(' · '))}</small></div>`:''}</div></div>
 <p class="cp-note">الأسعار حسب آخر تحديث من المطور${pdate?` (${pdate})`:''} وممكن تتغير – بتتأكد مع المطور وتوافر الوحدة قبل التعاقد. الحساب تقديري بأقساط متساوية.</p>
 ${broker?`<div class="cp-foot"><div><b>${esc(broker.split(' – ')[0])}</b> · مستشار عقاري</div><div style="direction:ltr">${esc(broker.split(' – ').slice(1).join(' · '))}</div></div>`:''}</div>`;
 return html}
function doPdf(){const h=build();if(!h)return;let c=document.getElementById('cpdf');if(!c){c=document.createElement('div');c.id='cpdf';document.body.appendChild(c)}c.innerHTML=h;
 document.body.classList.add('cpdf-print');const imgs=[...c.querySelectorAll('img')];let bg=null;const hero=c.querySelector('.cp-hero');const m=hero&&hero.style.backgroundImage.match(/url\(["']?(.*?)["']?\)/);
 const waits=imgs.map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r}));if(m){bg=new Image();bg.src=m[1];waits.push(new Promise(r=>{bg.onload=bg.onerror=r}))}
 Promise.race([Promise.all(waits),new Promise(r=>setTimeout(r,3000))]).then(()=>{const t=document.title;document.title=('عرض سعر - '+(DB.projects.find(x=>x.id===$$('#qProj').value)||{}).name_ar).slice(0,80);window.print();document.title=t})}
window.addEventListener('afterprint',()=>document.body.classList.remove('cpdf-print'));
function addBtn(){const pr=document.getElementById('qPrint');if(!pr||document.getElementById('qPdf'))return;const b=document.createElement('button');b.type='button';b.id='qPdf';b.className=pr.className||'';b.textContent='📄 PDF للعميل';b.title='صفحة عرض سعر شيك للعميل – اختار «حفظ كـ PDF» من نافذة الطباعة';b.onclick=doPdf;pr.parentNode.insertBefore(b,pr)}
addBtn();window.bouslaClientPdf=doPdf;

// ---------- 2) سجل التعديلات (داخلي – مش بيطلع في نسخة الموبايل) ----------
function histHtml(p){const H=(p.history||[]).slice().sort((a,b)=>(b.d||'').localeCompare(a.d||''));if(!H.length)return '';
 return `<details class="sec phist"><summary><h3>🗂 سجل التعديلات <small class="muted">(${H.length} · مرجع داخلي)</small></h3></summary><div class="scroll"><table><tr><th>التاريخ</th><th>اتعدل إيه</th><th>بناءً على</th><th>كان</th></tr>${H.map(h=>`<tr><td>${esc(dd(h.d)||h.d||'')}</td><td>${esc(h.what||'')}</td><td>${esc(h.why||'')}</td><td class="muted">${esc(h.before||'')}</td></tr>`).join('')}</table></div></details>`}
if(typeof openProject==='function'){const o=openProject;window.openProject=openProject=function(id,fly){const r=o.apply(this,arguments);try{const p=DB.projects.find(x=>x.id===id);const b=document.querySelector('#detail .dbody');if(p&&b&&p.history&&p.history.length&&!b.querySelector('.phist'))b.insertAdjacentHTML('beforeend',histHtml(p))}catch(e){}return r}}

// ---------- 3) ملخص الصبح: أول فتحة في اليوم ----------
function morning(){try{const td=new Date().toISOString().slice(0,10);if(localStorage.getItem('bousla_morning')===td)return;localStorage.setItem('bousla_morning',td);
 const C=window.CHANGES||[];if(!C.length)return;const y=new Date(Date.now()-86400000).toISOString().slice(0,10);
 const fv=new Set((typeof favAll==='function'?favAll():[]).map(f=>f.pid));const rec=C.filter(c=>(c.d||'')>=y);if(!rec.length)return;
 const mine=rec.filter(c=>fv.has(c.pid));const L=mine.length?mine:rec;const cnt=k=>L.filter(c=>c.k===k).length;
 const parts=[[cnt('down'),'نزل سعرها'],[cnt('up'),'طلع'],[cnt('unit'),'وحدات جديدة'],[cnt('offer'),'عروض'],[cnt('proj'),'مشاريع جديدة']].filter(x=>x[0]).map(x=>x[0]+' '+x[1]);
 if(!parts.length)return;let b=document.getElementById('mornBar');if(!b){b=document.createElement('div');b.id='mornBar';document.body.appendChild(b)}
 b.innerHTML=`<span>☀️ ${mine.length?'في مفضلتك':'من امبارح'}: ${parts.join(' · ')}</span><button type="button" data-a="o">شوف</button><button type="button" data-a="x" aria-label="قفل">✕</button>`;
 b.onclick=e=>{const a=e.target.dataset.a;if(a==='o'&&window.ntOpen)ntOpen();if(a)b.remove()};setTimeout(()=>b&&b.remove(),15000)}catch(e){}}
setTimeout(morning,2500);
})();
