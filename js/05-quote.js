// ===== حاسبة عرض السعر والطباعة =====
// ملف من ملفات أطلس مشاريع العبور – بيتحمل بالترتيب من index.html (كل الملفات بتشارك نفس المتغيرات)
// ---------- quote ----------
const fmt=n=>isFinite(n)?Math.round(n).toLocaleString('en-US'):'—';
const FREQ={m:[1,'شهري'],q:[3,'ربع سنوي'],s:[6,'نصف سنوي'],y:[12,'سنوي']};
let qShowSched=false;
const qNorm=t=>(t||'').toString().toLowerCase().replace(/[أإآ]/g,'ا').replace(/[ةه](?=[\s\-–.,()]|$)/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[\u064B-\u0652ـ]/g,'');
let qAllProj=[];
function qProjOpts(pid){const q=qNorm($('#qProjQ').value).trim();const ps=q?qAllProj.filter(p=>qNorm([p.name_ar,p.name_en,devName(p.developer),p.district].join(' ')).includes(q)):qAllProj;
 $('#qProj').innerHTML=ps.length?ps.map(p=>`<option value="${esc(p.id)}" ${p.id===pid?'selected':''}>${esc(p.name_ar)} – ${esc(devName(p.developer))}</option>`).join(''):'<option value="">مفيش مشروع بالاسم ده</option>';return ps}
function qFill(pid){qAllProj=DB.projects.slice().sort((a,b)=>(a.name_ar||'').localeCompare(b.name_ar||'','ar'));$('#qProjQ').value='';qProjOpts(pid);qProjChange()}
function qProjSearch(){const cur=$('#qProj').value;const ps=qProjOpts(cur);if(!ps.some(p=>p.id===cur)&&ps.length){$('#qProj').value=ps[0].id;qProjChange()}}
function qAreas(p){const out=[],seen=new Set();const add=(a,lbl)=>{a=+a;if(!(a>0)||seen.has(a))return;seen.add(a);out.push({a,lbl})};
 (p.inventory||[]).forEach(u=>add(u.area,[u.type,u.code].filter(Boolean).join(' · ')));
 (p.units||[]).forEach(u=>{const t=(u.area||'').toString();if(/ألف|\/م/.test(t))return;(t.replace(/,/g,'').match(/\d+(?:\.\d+)?/g)||[]).forEach(n=>add(n,u.type||''))});
 return out.sort((x,y)=>x.a-y.a)}
function qAreaFill(p){const L=qAreas(p);$('#qArea').innerHTML=(L.length?'<option value="">— اختار المساحة —</option>'+L.map(x=>`<option value="${x.a}">${x.a} م²${x.lbl?(' – '+esc(x.lbl)):''}</option>`).join(''):'<option value="">مفيش مساحات مسجلة للمشروع ده</option>')+(edit?'<option value="__m">✎ مساحة أخرى (يدوي)</option>':'');$('#qAreaM').style.display='none';$('#qAreaM').value=''}
const qAreaVal=()=>$('#qArea').value==='__m'?parseFloat($('#qAreaM').value):parseFloat($('#qArea').value);
function qAreaChange(){const p=DB.projects.find(x=>x.id===$('#qProj').value)||{};const man=$('#qArea').value==='__m';$('#qAreaM').style.display=man?'block':'none';if(man){$('#qUnit').value='';$('#qType').value='';$('#qPpm').value=(p.ppm&&p.ppm.min)?p.ppm.min:'';$('#qAreaM').focus();qAreaManual();return}const a=parseFloat($('#qArea').value);if(!(a>0)){qCalc();return}
 const i=(p.inventory||[]).findIndex(u=>+u.area===a);if(i>=0){$('#qUnit').value=String(i);qUnitChange();return}
 $('#qUnit').value='';const x=qAreas(p).find(z=>z.a===a);$('#qType').value=x&&x.lbl?x.lbl:'';
 if(!(parseFloat($('#qPpm').value)>0)&&p.ppm&&p.ppm.min)$('#qPpm').value=p.ppm.min;
 const m=parseFloat($('#qPpm').value);$('#qPrice').value=m>0?Math.round(a*m):'';qCalc()}
function qProjChange(){const p=DB.projects.find(x=>x.id===$('#qProj').value)||{};const inv=p.inventory||[];qAreaFill(p);qRefDraw();
 $('#qUnit').innerHTML='<option value="">— إدخال يدوي —</option>'+inv.map((u,i)=>`<option value="${i}">${esc([u.code,u.type,u.area+' م²',u.garden?('+ جاردن '+u.garden):'',u.phase,fmt(u.price)].filter(Boolean).join(' · '))}</option>`).join('');
 const plans=p.plans||[];$('#qPlan').innerHTML='<option value="">— يدوي —</option>'+plans.map((x,i)=>`<option value="${i}">${esc(x.label)}</option>`).join('');
 $('#qMaint').value=parseFloat(p.maintenance)||0;if(plans.length){$('#qPlan').value='0';qPlanChange()}
 if(inv.length){$('#qUnit').value='0';qUnitChange()}else{$('#qType').value='';$('#qArea').value='';$('#qPrice').value='';$('#qPpm').value=''}
 qCalc()}
function qUnitChange(){const p=DB.projects.find(x=>x.id===$('#qProj').value)||{};const u=(p.inventory||[])[+$('#qUnit').value];if(!u)return;
 $('#qType').value=[u.type,u.floor?('الدور '+u.floor):'',u.view,u.garden?('جاردن '+u.garden+' م²'):'',u.code?('كود '+u.code):''].filter(Boolean).join(' – ');$('#qArea').value=u.area?String(+u.area):'';$('#qPrice').value=u.price||'';qApplyType(p,u);$('#qPpm').value=u.area?Math.round(u.price/u.area):'';qCalc()}
function qPlanChange(){const p=DB.projects.find(x=>x.id===$('#qProj').value)||{};const x=(p.plans||[])[+$('#qPlan').value];if(!x)return;
 $('#qDisc').value=+(x.discount*100).toFixed(2);$('#qDown').value=+(x.down*100).toFixed(2);$('#qYears').value=+x.years.toFixed(3);$('#qFreq').value='m';$('#qFreq').dataset.paid=(x.freq&&x.freq!=='m'&&x.freq!=='cash'&&FREQ[x.freq])?x.freq:'';$('#qExtra').value=(x.extra||[]).map(e=>`${+(e.pct*100).toFixed(2)}@${e.month}`).join(', ');qCalc()}
function qRead(){const v=id=>parseFloat($('#'+id).value);let price=v('qPrice');const area=qAreaVal(),ppm=v('qPpm');if(!(price>0)&&area>0&&ppm>0)price=area*ppm;
 const extras=($('#qExtra').value||'').split(',').map(t=>t.trim()).filter(Boolean).map(t=>{const[a,b]=t.split('@');return{pct:parseFloat(a)/100,month:parseInt(b)||0}}).filter(e=>e.pct>0);
 return{price,area,disc:(v('qDisc')||0)/100,down:(v('qDown')||0)/100,years:v('qYears')||0,freq:$('#qFreq').value,extras,garage:v('qGarage')||0,items:[['الجراج','qGarage'],['الكلوب هاوس','qClub']].map(([n,id])=>({name:n,amt:v(id)||0,pay:$('#'+id+'P').value,month:parseInt($('#'+id+'M').value)||0})).filter(x=>x.amt>0),maint:(v('qMaint')||0)/100,date:$('#qDate').value}}
// القسط في عرض السعر شهري؛ لو نظام المطور ربع سنوي (أو غيره) بتظهر ملاحظة بالمبلغ الفعلي
function qPaidTxt(q,r){const f=$('#qFreq').dataset.paid;if(!f||q.freq!=='m'||r.cash||!FREQ[f])return '';const P=FREQ[f];return `المطور بيحصّل الأقساط ${P[1]}: ${fmt(r.inst*P[0])} كل ${P[0]} شهور`}
function qCompute(q){const net=q.price*(1-q.disc);const items=q.items||[];const itSum=items.reduce((a,x)=>a+x.amt,0);const total=net+itSum;const cash=q.down>=0.999||q.years===0;
 const instIt=cash?0:items.filter(x=>x.pay==='inst').reduce((a,x)=>a+x.amt,0),cashIt=cash?itSum:items.filter(x=>x.pay==='cash').reduce((a,x)=>a+x.amt,0),atIt=cash?[]:items.filter(x=>x.pay==='at');
 const downBase=cash?net:net*q.down;const down=downBase+cashIt;const ex=q.extras.map(e=>({...e,amt:net*e.pct}));const exSum=ex.reduce((a,e)=>a+e.amt,0);
 const per=FREQ[q.freq]||FREQ.q;const n=cash?0:Math.round(q.years*12/per[0]);const rest=net-downBase-exSum+instIt;const inst=n?rest/n:0;
 return{net,total,cash,down,downBase,cashIt,instIt,atIt,items,ex,n,inst,per,rest,maint:net*q.maint}}

// ---------- market comparison of price per m² (same zone, same kind of unit) ----------
var MKT_K=[['عيادة','العيادات'],['صيدلية','الصيدليات'],['إداري','الإداري'],['محل','المحلات']];
function mktCmp(p,ty,ppm){if(!(ppm>0)||!p||!p.id)return null;
 const COMR=/محل|تجاري|إداري|اداري|طبي|عياد|صيدلي|مكتب/;let alts=null,kind='السكني';
 if(COMR.test(ty||'')){const t=qNorm(ty);const k=MKT_K.find(([w])=>srchAlts(qNorm(w)).some(a=>t.includes(a)));if(!k)return null;alts=srchAlts(qNorm(k[0]));kind=k[1]}
 const zone=areaName(p.area);
 const mids=DB.projects.filter(x=>x.id!==p.id&&x.area===p.area).filter(x=>alts||!(x.type==='تجاري'||(secCount(x).r===0&&secCount(x).c>0))).map(x=>{const pi=priceInfo(x,alts);return pi&&pi.ppm?(pi.ppm[0]+pi.ppm[1])/2:0}).filter(v=>v>3000&&(alts||v<80000)).sort((a,b)=>a-b);
 if(mids.length<4)return null;const m=mids.length%2?mids[(mids.length-1)/2]:(mids[mids.length/2-1]+mids[mids.length/2])/2;
 return {med:m,n:mids.length,diff:(ppm-m)/m,kind,zone}}
function mktTxt(c){const d=Math.round(Math.abs(c.diff)*100);return c.diff<=-0.03?`أقل من متوسط سعر متر ${c.kind} في ${c.zone} بحوالي ${d}%`:c.diff>=0.03?`أعلى من متوسط سعر متر ${c.kind} في ${c.zone} بحوالي ${d}%`:`في حدود متوسط سعر متر ${c.kind} في ${c.zone}`}
function addMonths(d,m){const x=new Date(d);x.setMonth(x.getMonth()+m);return x.toISOString().slice(0,10)}
function qCalc(){const p=DB.projects.find(x=>x.id===$('#qProj').value)||{};const q=qRead();if(!(q.price>0)){$('#qSheet').innerHTML='<p class="muted">اختار وحدة أو اكتب المساحة والسعر.</p>';return}
 const r=qCompute(q);const start=q.date||today;
 let sched='';if(qShowSched&&!r.cash){const rows=[[start,r.cashIt?'المقدم + '+r.items.filter(x=>x.pay==='cash').map(x=>x.name).join(' + '):'المقدم',r.down]];r.ex.forEach(e=>rows.push([addMonths(start,e.month),'دفعة إضافية '+(e.pct*100)+'%',e.amt]));r.atIt.forEach(x=>rows.push([addMonths(start,x.month),x.name,x.amt]));for(let i=1;i<=r.n;i++)rows.push([addMonths(start,i*r.per[0]),'قسط '+i,r.inst]);rows.sort((a,b)=>a[0].localeCompare(b[0]));
  sched=`<h3 style="margin:14px 0 4px">جدول السداد التقديري</h3><div id="qSched" class="scroll" style="max-height:340px"><table><tr><th>التاريخ</th><th>البند</th><th>المبلغ</th></tr>${rows.map(x=>`<tr><td>${x[0]}</td><td>${x[1]}</td><td>${fmt(x[2])}</td></tr>`).join('')}</table></div>`}
 $('#qSheet').innerHTML=`<h2>${esc(p.name_ar||'')} <small style="font-weight:400;color:#64748b">${esc(p.name_en||'')}</small></h2>
 <div class="muted">${esc(devName(p.developer))} · ${esc(p.district||'')} · التاريخ: ${today}${$('#qClient').value?' · العميل: '+esc($('#qClient').value):''}</div>
 <table>
 <tr><th>الوحدة</th><td>${esc($('#qType').value)}${q.area?' · '+q.area+' م²':''}</td></tr>
 ${p.delivery?`<tr><th>التسليم</th><td>${esc(p.delivery)}</td></tr>`:''}
 <tr><th>${q.disc?'السعر قبل الخصم':'سعر الوحدة'}</th><td>${fmt(q.price)}</td></tr>
 ${q.disc?`<tr><th>الخصم ${+(((q.planDisc!=null?q.planDisc:q.disc))*100).toFixed(2)}%${q.anchored&&q.planDisc!=null&&Math.abs(q.planDisc-q.disc)>0.002?' <small class="muted">(سعر المطور بعد الخصم شامل الجراج/الإضافات)</small>':''}</th><td>− ${fmt(q.price*q.disc)}</td></tr><tr><th>السعر بعد الخصم</th><td>${fmt(r.net)}</td></tr>`:''}
 ${q.area?`<tr class="qppm"><th>سعر المتر${q.disc?' بعد الخصم':''}</th><td class="big">${fmt(r.net/q.area)} <span style="font-size:13px;font-weight:400">جنيه / م²</span>${q.disc?` <span class="muted" style="font-size:13px;font-weight:400">(قبل الخصم ${fmt(q.price/q.area)})</span>`:''}</td></tr>`:''}
 ${(()=>{const c=q.area?mktCmp(p,$('#qType').value,r.net/q.area):null;if(!c)return '';return `<tr class="qmkt${c.diff>=0.03?' qint':''}"><th>📊 مقارنة بالسوق</th><td>${mktTxt(c)} <span class="muted" style="font-size:12.5px">(المتوسط ≈ ${fmt(c.med)}/م² على ${c.n} مشروع – تقريبي)</span>${c.diff>=0.03?' <small class="muted">· السطر ده مش بيظهر في الطباعة ولا الواتساب</small>':''}</td></tr>`})()}
 ${r.items.map(x=>`<tr><th>${x.name}</th><td>${fmt(x.amt)} <span class="muted">(${r.cash||x.pay==='cash'?'مع التعاقد':x.pay==='inst'?'مقسط مع الأقساط':'بعد '+x.month+' شهر'})</span></td></tr>`).join('')}${$('#qType').dataset.free?`<tr><th>مجاني</th><td>${esc($('#qType').dataset.free)}</td></tr>`:''}
 <tr><th>الإجمالي</th><td class="big">${fmt(r.total)}${r.total!==r.net?` <span class="muted" style="font-size:13px">(شامل ${r.items.map(x=>x.name).join(' + ')})</span>`:''}</td></tr>
 ${r.cash?`<tr><th>نظام السداد</th><td>كاش</td></tr>`:`
 <tr><th>المقدم ${+(q.down*100).toFixed(2)}%${r.cashIt?' + '+r.items.filter(x=>x.pay==='cash').map(x=>x.name).join(' + '):''}</th><td>${fmt(r.down)}</td></tr>
 ${r.atIt.map(x=>`<tr><th>${x.name} بعد ${x.month} شهر</th><td>${fmt(x.amt)}</td></tr>`).join('')}
 ${r.ex.map(e=>`<tr><th>دفعة ${+(e.pct*100).toFixed(2)}% بعد ${e.month} شهر</th><td>${fmt(e.amt)}</td></tr>`).join('')}
 <tr><th>القسط ${r.per[1]}</th><td class="big">${fmt(r.inst)}</td></tr>
 <tr><th>عدد الأقساط</th><td>${r.n} قسط على ${+q.years.toFixed(2)} سنة</td></tr>${qPaidTxt(q,r)?`<tr><th>ملاحظة</th><td>${qPaidTxt(q,r)}</td></tr>`:''}`}
 ${q.maint?`<tr><th>وديعة الصيانة ${+(q.maint*100).toFixed(2)}%</th><td>${fmt(r.maint)} <span class="muted">(بتتدفع غالبًا قبل الاستلام)</span></td></tr>`:''}
 </table>${sched}
 <p class="muted" style="margin-top:10px">الحساب تقديري بأقساط متساوية من غير فوايد. الأرقام النهائية حسب عقد المطور وتوافر الوحدة.${$('#qBroker').value?' · '+esc($('#qBroker').value):''}</p>`}
function qText(){const p=DB.projects.find(x=>x.id===$('#qProj').value)||{};const q=qRead();const r=qCompute(q);
 const L=[`🏢 ${p.name_ar||''} – ${devName(p.developer)}`,`📍 ${p.district||''}`,`🏠 ${$('#qType').value}${q.area?' – '+q.area+' م²':''}`,`💰 السعر: ${fmt(q.price)}`];
 if(q.disc)L.push(`🔻 خصم ${+(q.disc*100).toFixed(2)}% ← ${fmt(r.net)}`);if(q.area)L.push(`📐 سعر المتر: ${fmt(r.net/q.area)}${q.disc?` (قبل الخصم ${fmt(q.price/q.area)})`:''}`);{const c=q.area?mktCmp(p,$('#qType').value,r.net/q.area):null;if(c&&c.diff<=-0.03)L.push('📊 '+mktTxt(c))}r.items.forEach(x=>L.push(`${x.name==='الجراج'?'🚗':'🏊'} ${x.name}: ${fmt(x.amt)} (${r.cash||x.pay==='cash'?'مع التعاقد':x.pay==='inst'?'مقسط':'بعد '+x.month+' شهر'})`));if($('#qType').dataset.free)L.push('🎁 مجاني: '+$('#qType').dataset.free);L.push(`✅ الإجمالي: ${fmt(r.total)}`);
 if(r.cash)L.push('💵 كاش');else{L.push(`💳 مقدم ${+(q.down*100).toFixed(2)}%${r.cashIt?' + '+r.items.filter(x=>x.pay==='cash').map(x=>x.name).join(' + '):''}: ${fmt(r.down)}`);r.atIt.forEach(x=>L.push(`🗓 ${x.name} بعد ${x.month} شهر: ${fmt(x.amt)}`));r.ex.forEach(e=>L.push(`➕ ${+(e.pct*100).toFixed(2)}% بعد ${e.month} شهر: ${fmt(e.amt)}`));L.push(`📆 قسط ${r.per[1]}: ${fmt(r.inst)} × ${r.n} (${+q.years.toFixed(2)} سنة)`);if(qPaidTxt(q,r))L.push('ⓘ '+qPaidTxt(q,r))}
 if(q.maint)L.push(`🛠 صيانة ${+(q.maint*100).toFixed(2)}%: ${fmt(r.maint)}`);if(p.delivery)L.push(`🗝 التسليم: ${p.delivery}`);if($('#qBroker').value)L.push('— '+$('#qBroker').value);return L.join('\n')}
function openQuote(pid){qShowSched=false;$('#qDate').value=today;qFill(pid||sel||(DB.projects[0]||{}).id);$('#qModal').style.display='block'}
$('#bQuote').onclick=()=>openQuote();$('#qClose').onclick=()=>$('#qModal').style.display='none';
$('#qProj').onchange=qProjChange;$('#qUnit').onchange=qUnitChange;$('#qPlan').onchange=qPlanChange;$('#qCalc').onclick=qCalc;
$('#qArea').onchange=qAreaChange;$('#qProjQ').oninput=qProjSearch;
$('#qAreaM').oninput=()=>qAreaManual();
['qGarage','qClub'].forEach(id=>{$('#'+id+'P').onchange=()=>{$('#'+id+'M').style.display=$('#'+id+'P').value==='at'?'block':'none';qCalc()};$('#'+id+'M').oninput=qCalc;$('#'+id).oninput=qCalc});
$('#qPpm').oninput=()=>{const a=qAreaVal(),m=parseFloat($('#qPpm').value);if(a>0&&m>0)$('#qPrice').value=Math.round(a*m);qCalc()};
['qPrice','qDisc','qDown','qYears','qFreq','qExtra','qGarage','qMaint','qDate','qClient','qType','qBroker'].forEach(id=>{$('#'+id).addEventListener('input',qCalc);$('#'+id).addEventListener('change',qCalc)});
$('#qPrint').onclick=()=>{qCalc();window.print()};$('#qSchedT').onclick=()=>{qShowSched=!qShowSched;qCalc()};
$('#qCopy').onclick=()=>qWaShow();
/* (اتنقلت لـ js/99-boot.js) */
