// ===== تعديل الأسعار وسعر المتر (وضع التعديل) =====
// ملف من ملفات أطلس المشاريع – بيتحمل بعد 21-compare.js
// بيجمع كل الأسعار اللي في المشروع (الوحدات المتاحة، أمثلة الأسعار، أسعار الوحدات المكتوبة) في جدول واحد.
// تغيّر السعر ← سعر المتر يتحسب، تغيّر سعر المتر ← السعر يتحسب. وعند الحفظ:
//  - المقدم والقسط في أمثلة الأسعار بيتعدلوا بنفس النسبة
//  - نطاق سعر المتر بتاع المشروع (ppm) بيتحدث
//  - الأرقام القديمة في الاسكربت المحفوظ بتتبدل بالجديدة
// والباقي (الملخص، العروض، عرض السعر، المقارنة، البحث بالميزانية) بيتحسب لوحده من البيانات دي.

// ---------- قراءة وكتابة الأرقام جوه النصوص ----------
// كل رقم في النص: قيمته الحقيقية (9.5M = 9,500,000 – 130 ألف = 130,000) ومكانه عشان نبدله
function peToks(t){t=String(t==null?'':t);const R=[];const re=/(\d[\d,]*(?:\.\d+)?)(\s*(?:M\b|m\b|مليون|ألف|الف|K\b|k\b))?/g;let m;
 while((m=re.exec(t))){const n=parseFloat(m[1].replace(/,/g,''));if(!isFinite(n))continue;const sx=(m[2]||'').trim();
  const mul=/M|m|مليون/.test(sx)?1e6:/ألف|الف|K|k/.test(sx)?1e3:1;
  R.push({v:n*mul,i:m.index,len:m[0].length,sx,af:t.slice(m.index+m[0].length,m.index+m[0].length+16),bf:t.slice(Math.max(0,m.index-8),m.index)})}
 return R}
function peFmtLike(tok,v){v=Math.round(v);if(tok&&/M|m|مليون/.test(tok.sx)){const s=+(v/1e6).toFixed(2);return s+(tok.sx==='مليون'?' مليون':tok.sx)}
 if(tok&&/ألف|الف|K|k/.test(tok.sx)){const s=+(v/1e3).toFixed(1);return s+(/K|k/.test(tok.sx)?tok.sx:' '+tok.sx)}return v.toLocaleString('en-US')}
// السعر الأساسي في النص (نفس منطق numIn: اللي بعد «بعد» أو اللي مش «قبل»)
function pePriceTok(t,min){const C=peToks(t).filter(x=>x.v>=(min||10000));if(!C.length)return null;const a=C.find(x=>/بعد/.test(x.af));if(a)return a;
 const b=C.filter(x=>!/قبل/.test(x.af)&&!/قبل/.test(x.bf));return b[0]||C[0]}
function peAreaOf(t){if(typeof t==='number')return t>0?t:null;const C=peToks(t).filter(x=>x.v>=10&&x.v<5000&&!x.sx);return C.length?C[0].v:null}
// يبدل رقم واحد في النص
function peSetTok(t,tok,v){t=String(t);return t.slice(0,tok.i)+peFmtLike(tok,v)+t.slice(tok.i+tok.len)}
// يضرب كل الفلوس في النص (أرقام ≥ حد معين) في نسبة – للمقدم والقسط و«قبله»
function peScale(t,r,min){if(t==null||t===''||!isFinite(r)||r===1)return t;t=String(t);const T=peToks(t).filter(x=>x.v>=(min||1000)&&!/%/.test(x.af.slice(0,2)));
 for(let k=T.length-1;k>=0;k--)t=peSetTok(t,T[k],T[k].v*r);return t}
const peIsPpmTxt=t=>/\/\s*م²|\/\s*م2|للمتر|المتر|\/م/.test(String(t||''));

// ---------- كل الأسعار اللي في المشروع ----------
function peRows(p){const R=[];const sec=(o,t)=>typeof inSec==='function'?inSec(p,o,t):true;
 (p.inventory||[]).forEach((u,i)=>{if(!sec(u,u.type))return;const ar=+u.area>0?+u.area:null,pr=+u.price>0?+u.price:null;if(!pr)return;
  R.push({k:'inventory',i,lbl:[u.type,u.code,u.floor].filter(Boolean).join(' · ')||'وحدة',area:ar,price:pr,src:'متاح'})});
 (p.examples||[]).forEach((x,i)=>{if(!sec(x,x.unit))return;const tk=pePriceTok(x.price);if(!tk)return;
  R.push({k:'examples',i,lbl:x.unit||'مثال',area:peAreaOf(x.area),price:tk.v,src:'مثال سعر'})});
 (p.units||[]).forEach((u,i)=>{if(!sec(u,u.type))return;const ppmRow=peIsPpmTxt(u.price);
  if(ppmRow){const tk=peToks(u.price).filter(x=>x.v>=1000)[0];if(!tk)return;R.push({k:'units',i,lbl:u.type||'سعر متر',area:null,price:null,ppmOnly:tk.v,src:'سعر متر مكتوب'});return}
  const tk=pePriceTok(u.price,100000);if(!tk)return;R.push({k:'units',i,lbl:u.type||'وحدة',area:peAreaOf(u.area),price:tk.v,src:'أسعار الوحدات'})});
 // نفس الوحدة متسجلة في أكتر من مكان (متاح + مثال سعر + أسعار الوحدات) = صف واحد، وتعديله بيعدل الكل
 const G=[],idx={};for(const r of R){const key=r.ppmOnly?'m|'+Math.round(r.ppmOnly)+'|'+r.k+r.i:(r.area||'x')+'|'+Math.round(r.price);
  if(idx[key]!=null){const g=G[idx[key]];g.mem.push({k:r.k,i:r.i});if(!g.srcs.includes(r.src))g.srcs.push(r.src);if(r.k==='inventory'&&!g.inv){g.lbl=r.lbl;g.inv=1}continue}
  idx[key]=G.length;G.push(Object.assign({},r,{mem:[{k:r.k,i:r.i}],srcs:[r.src],inv:r.k==='inventory'}))}
 G.forEach(g=>g.src=g.srcs.join(' · ')+(g.mem.length>1?' ('+g.mem.length+' أماكن)':''));
 G.sort((a,b)=>(a.ppmOnly?1:0)-(b.ppmOnly?1:0)||(a.price||0)-(b.price||0));
 return G}

const peN=v=>{const n=parseFloat(String(v==null?'':v).replace(/[,\s]/g,''));return isFinite(n)&&n>0?n:null};
const peF=n=>n?Math.round(n).toLocaleString('en-US'):'';

function peHtml(p){const R=peRows(p);
 const s=typeof secCur==='function'?secCur(p):'';const tag=s?(s==='r'?' – السكني':' – التجاري'):'';
 if(!R.length)return `<div class="sec pe"><h3>💰 تعديل الأسعار وسعر المتر${tag}</h3><p class="muted" style="margin:0;font-size:13px">مفيش أسعار متسجلة للمشروع ده لسه.</p></div>`;
 const rows=R.map((r,n)=>`<tr data-pe="${n}"><td><b>${esc(r.lbl)}</b><small class="muted">${esc(r.src)}</small></td><td>${r.area?fmt(r.area)+' م²':'—'}</td>
  <td>${r.ppmOnly?'<span class="muted">—</span>':`<input class="pePr" inputmode="numeric" value="${peF(r.price)}">`}</td>
  <td>${r.area||r.ppmOnly?`<input class="pePm" inputmode="numeric" value="${peF(r.ppmOnly||r.price/r.area)}">`:'<span class="muted" title="مفيش مساحة">—</span>'}</td>
  <td class="peD"></td></tr>`).join('');
 return `<div class="sec pe"><h3>💰 تعديل الأسعار وسعر المتر${tag}</h3>
 <p class="muted" style="margin:0 0 8px;font-size:12.5px">غيّر السعر وسعر المتر يتحسب لوحده، أو غيّر سعر المتر والسعر يتحسب. لما تحفظ: المقدم والقسط في أمثلة الأسعار بيتعدلوا بنفس النسبة، ونطاق سعر المتر والملخص والعروض وعرض السعر والمقارنة بيتحدثوا.</p>
 <div class="pebulk"><label>زوّد كل الأسعار</label><input id="pePct" inputmode="decimal" placeholder="مثلاً 10 أو -5"><span>%</span><button class="light" id="peApplyPct">طبّق على الجدول</button><button class="light" id="peReset">↺ رجّع</button></div>
 <div class="petw"><table class="petab"><thead><tr><th>الوحدة</th><th>المساحة</th><th>السعر</th><th>سعر المتر</th><th>التغيير</th></tr></thead><tbody>${rows}</tbody></table></div>
 <div class="pebar"><span id="peCnt" class="muted">مفيش تغيير</span><button class="on" id="peSave" disabled>💾 احفظ الأسعار</button></div></div>`}

function peBind(p){const box=$('#detail .pe');if(!box||!$('#peSave'))return;const R=peRows(p);
 const row=tr=>R[+tr.dataset.pe];
 const mark=tr=>{const r=row(tr),pr=tr.querySelector('.pePr'),pm=tr.querySelector('.pePm');let oldV=r.ppmOnly||r.price,newV=r.ppmOnly?peN(pm&&pm.value):peN(pr&&pr.value);
  const d=tr.querySelector('.peD');if(!newV||Math.round(newV)===Math.round(oldV)){d.textContent='';tr.classList.remove('ch');return}
  const pc=(newV/oldV-1)*100;d.textContent=(pc>0?'+':'')+pc.toFixed(1)+'%';d.className='peD '+(pc>0?'up':'dn');tr.classList.add('ch')};
 const count=()=>{const n=box.querySelectorAll('tr.ch').length;$('#peCnt').textContent=n?`اتغير ${n} سعر – لسه ماتحفظش`:'مفيش تغيير';$('#peSave').disabled=!n};
 box.querySelectorAll('tr[data-pe]').forEach(tr=>{const r=row(tr),pr=tr.querySelector('.pePr'),pm=tr.querySelector('.pePm');
  if(pr)pr.addEventListener('input',()=>{const v=peN(pr.value);if(pm&&r.area)pm.value=v?peF(v/r.area):'';mark(tr);count()});
  if(pm)pm.addEventListener('input',()=>{const v=peN(pm.value);if(pr&&r.area)pr.value=v?peF(v*r.area):'';mark(tr);count()});
  [pr,pm].forEach(x=>x&&x.addEventListener('blur',()=>{const v=peN(x.value);if(v)x.value=peF(v)}))});
 $('#peApplyPct').onclick=()=>{const pc=parseFloat(String($('#pePct').value).replace(',','.'));if(!isFinite(pc)||!pc){toast('اكتب النسبة الأول، مثلاً 10');return}
  box.querySelectorAll('tr[data-pe]').forEach(tr=>{const r=row(tr),pr=tr.querySelector('.pePr'),pm=tr.querySelector('.pePm');const f=1+pc/100;
   if(r.ppmOnly){if(pm)pm.value=peF(r.ppmOnly*f)}else{if(pr)pr.value=peF(r.price*f);if(pm&&r.area)pm.value=peF(r.price*f/r.area)}mark(tr)});count()};
 $('#peReset').onclick=()=>{openProject(p.id,null)};
 $('#peSave').onclick=()=>{const ch=[];box.querySelectorAll('tr.ch').forEach(tr=>{const r=row(tr),pr=tr.querySelector('.pePr'),pm=tr.querySelector('.pePm');
   const nv=r.ppmOnly?peN(pm.value):peN(pr.value);if(nv)ch.push({r,nv})});
  if(!ch.length)return;if(!confirm('تحفظ '+ch.length+' سعر جديد؟\nالمقدم والقسط في أمثلة الأسعار هيتعدلوا بنفس النسبة.'))return;
  peApply(p,ch)}}

function peApply(p,chG){const ch=[];chG.forEach(({r,nv})=>r.mem.forEach(m=>ch.push({r:Object.assign({},r,{k:m.k,i:m.i}),nv})));const pairs=[],ppmCh=[];const mixed=typeof secBoth==='function'&&secBoth(p);
 for(const {r,nv} of ch){
  if(r.k==='inventory'){const u=p.inventory[r.i];const old=+u.price;u.price=Math.round(nv);u.date=today;pairs.push([old,nv]);if(r.area)ppmCh.push({o:old/r.area,n:nv/r.area,c:secOf(u,u.type)})}
  else if(r.k==='examples'){const x=p.examples[r.i];const tk=pePriceTok(x.price);if(!tk)continue;const ratio=nv/tk.v;
   // السعر الأساسي بالظبط، وباقي الأرقام الكبيرة في نفس الخانة («قبله X») بنفس النسبة
   let t=peSetTok(x.price,tk,nv);const rest=peToks(t).filter(z=>z.v>=10000&&z.i!==tk.i&&Math.abs(z.v-nv)>1);
   for(let k=rest.length-1;k>=0;k--)t=peSetTok(t,rest[k],rest[k].v*ratio);x.price=t;
   x.down=peScale(x.down,ratio,1000);x.installment=peScale(x.installment,ratio,1000);pairs.push([tk.v,nv]);if(r.area)ppmCh.push({o:tk.v/r.area,n:nv/r.area,c:secOf(x,x.unit)})}
  else if(r.k==='units'){const u=p.units[r.i];if(r.ppmOnly){const tk=peToks(u.price).filter(z=>z.v>=1000)[0];if(tk){u.price=peSetTok(u.price,tk,nv);ppmCh.push({o:tk.v,n:nv,c:secOf(u,u.type)})}}
   else{const tk=pePriceTok(u.price,100000);if(tk){u.price=peSetTok(u.price,tk,nv);pairs.push([tk.v,nv]);if(r.area)ppmCh.push({o:tk.v/r.area,n:nv/r.area,c:secOf(u,u.type)})}}}}
 // نطاق سعر المتر بتاع المشروع: الحد اللي كان جاي من وحدة اتغيرت يتغير معاها، والجديد يوسّع النطاق
 // (في المشاريع المختلطة النطاق ده للسكني – التجاري بيتحسب لوحده من وحداته)
 const use=ppmCh.filter(x=>!(mixed&&x.c==='c'));const oldPpm=p.ppm?{min:p.ppm.min,max:p.ppm.max}:null;
 if(use.length){if(p.ppm&&p.ppm.min>0){let mn=+p.ppm.min,mx=+(p.ppm.max||p.ppm.min);const near=(a,b)=>Math.abs(a-b)<=Math.max(50,b*0.01);
   const a=use.find(x=>near(x.o,mn)),b=use.find(x=>near(x.o,mx));if(a)mn=a.n;if(b)mx=b.n;
   // لو كل الأسعار اتزودت بنفس النسبة، النطاق كله يتحرك بيها
   const rs=use.map(x=>x.n/x.o);if(!a&&!b&&rs.every(v=>Math.abs(v-rs[0])<0.002)){mn*=rs[0];mx*=rs[0]}
   const ns=use.map(x=>x.n);p.ppm.min=Math.round(Math.min(mn,mx,...ns));p.ppm.max=Math.round(Math.max(mn,mx,...ns));p.ppm.date=today;if(!/اتعدل يدوي/.test(p.ppm.note||''))p.ppm.note=(p.ppm.note?p.ppm.note+' · ':'')+'اتعدل يدوي من الأطلس '+today}
  else{const ns=use.map(x=>x.n);p.ppm={min:Math.round(Math.min(...ns)),max:Math.round(Math.max(...ns)),note:'محسوب من الأسعار',date:today}}}
 // الاسكربت المحفوظ: نبدل الأرقام القديمة بالجديدة
 const vars=v=>[...new Set([fmt(v),fmt(Math.round(v/100)*100),fmt(Math.round(v/1000)*1000)])];
 const swaps=[];pairs.forEach(([o,n])=>swaps.push([fmt(o),fmt(n)]));
 if(oldPpm&&p.ppm){[['min'],['max']].forEach(([k])=>{if(oldPpm[k]&&p.ppm[k]&&oldPpm[k]!==p.ppm[k]){const ov=vars(oldPpm[k]),nv=vars(p.ppm[k]);ov.forEach((s,j)=>swaps.push([s,nv[j]]))}})}
 let sc=0;['script','script_r','script_c'].forEach(k=>{if(!p[k])return;let t=String(p[k]);for(const [a,b] of swaps){if(a&&a!==b&&t.includes(a)){t=t.split(a).join(b);sc++}}p[k]=t});
 p._localEdit=1;p.updated=today;save();if(typeof refresh==='function')refresh();openProject(p.id,null);
 toast(`اتحفظ ${chG.length} سعر`+(p.ppm?` · سعر المتر ${fmt(p.ppm.min)}${p.ppm.max!==p.ppm.min?' – '+fmt(p.ppm.max):''}`:'')+(sc?' · واتحدث الاسكربت':''))}
