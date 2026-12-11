// ===== ميزانية العميل: المقدم المتاح والقسط الشهري المناسب =====
// ملف من ملفات أطلس مشاريع العبور – بيتحمل بالترتيب من index.html (كل الملفات بتشارك نفس المتغيرات)
var BUD={down:null,month:null,downMin:null,monthMin:null,sort:'area'};
function budgetActive(){return BUD.down!=null||BUD.month!=null}
// كل وحدة ليها سعر في المشروع (لو في بحث بنوع وحدة: الوحدات المطابقة بس)
function budgetRows(p,alts){const rows=[];const num=x=>{const m=String(x==null?'':x).replace(/,/g,'').match(/\d+(?:\.\d+)?/g);return m?m.map(Number):[]};
 const COM=/محل|تجاري|إداري|اداري|طبي|عياد|صيدلي|كافيه|مطعم|مكتب|retail|office|clinic|pharm/i;
 (p.inventory||[]).forEach((u,i)=>{if(u.price>0)rows.push({t:u.type||'وحدة',a:+u.area||0,pr:+u.price,inv:i,code:u.code||''})});
 (p.types||[]).forEach(t=>(t.areas||[]).forEach(a=>{if(a.price>0&&!rows.some(r=>r.a===+a.area&&r.pr===+a.price))rows.push({t:t.name,a:+a.area||0,pr:+a.price})}));
 (p.units||[]).forEach(u=>{const pr=num(u.price).filter(n=>n>=100000)[0];if(pr&&!rows.some(r=>r.t===u.type))rows.push({t:u.type||'وحدة',a:num(u.area).filter(n=>n>=15&&n<2000)[0]||0,pr,from:1})});
 if(alts&&alts.length)return rows.filter(r=>alts.some(x=>qNorm(r.t).includes(x)));
 // من غير بحث: الوحدات السكنية بس (اكتب «محل» أو «عيادة» في البحث عشان التجاري)
 return rows.filter(r=>!COM.test(r.t))}
function budgetFit(p,alts){if(!budgetActive())return null;const plans=(p.plans||[]);if(!plans.length)return null;const R=budgetRows(p,alts);if(!R.length)return null;
 const fits=[];R.forEach(r=>plans.forEach((x,pi)=>{const c=plCalc(x,r.pr);if(c.cash){if(BUD.down!=null&&c.net<=BUD.down&&BUD.monthMin==null&&(BUD.downMin==null||c.net>=BUD.downMin))fits.push({r,x,pi,c,down:c.net,month:0,extras:0});return}
  const month=c.inst/c.per[0];if(BUD.down!=null&&c.down>BUD.down)return;if(BUD.month!=null&&month>BUD.month)return;if(BUD.downMin!=null&&c.down<BUD.downMin)return;if(BUD.monthMin!=null&&month<BUD.monthMin)return;fits.push({r,x,pi,c,down:c.down,month,extras:c.ex})}));
 if(!fits.length)return null;
 // لكل وحدة: النظام الأنسب (أقل قسط شهري)، وبعدين أكبر وحدة تناسب الميزانية
 const best=new Map();fits.forEach(f=>{const k=f.r.t+'|'+f.r.a+'|'+f.r.pr;const b=best.get(k);if(!b||f.month<b.month)best.set(k,f)});
 const all=[...best.values()].sort((a,b)=>(b.r.a-a.r.a)||(b.r.pr-a.r.pr));return {top:all[0],n:all.length,all}}
function budgetLine(p){const f=p._bf;if(!f)return '';const t=f.top,r=t.r,x=t.x;
 return `<div class="bline"><b>✓ يناسبه${f.n>1?` (${f.n} اختيار)`:''}:</b> ${esc(r.t)}${r.a?` ${r.a} م²`:''} – ${r.from?'يبدأ من ':''}${fmtM(r.pr)}<br><span>${x.freq==='cash'?'كاش':`${Math.round(x.down*1000)/10}% / ${Math.round(x.years*10)/10} سنين`}</span> · <span>مقدم ${fmtM(Math.round(t.down))}</span>${t.month?` · <span>≈ ${fmt(Math.round(t.month))} شهريًا</span>`:''}${t.extras?` · <span class="bx">+ دفعات ${fmtM(Math.round(t.extras))}</span>`:''} <button class="light use bq" data-bq="${esc(p.id)}">💰 عرض سعر</button></div>`}
(function(){const row=document.getElementById('priceRow');if(!row)return;const box=document.createElement('div');box.className='brow';box.id='budRow';
 box.innerHTML='<span class="plbl2">💳 ميزانية العميل</span><input id="bDown" inputmode="decimal" placeholder="المقدم المتاح (مثلًا 300 أو 1.2)"><input id="bMonth" inputmode="decimal" placeholder="القسط الشهري (مثلًا 40)"><select id="bSort"><option value="area">الأكبر مساحة الأول</option><option value="month">الأقل قسط الأول</option><option value="down">الأقل مقدم الأول</option></select><button class="light use" id="bClear" title="امسح الميزانية">✕</button>';
 row.insertAdjacentElement('afterend',box);
 const rd=(id,kind)=>{const v=parseFloat(String($('#'+id).value).replace(/,/g,''));if(!(v>0))return null;if(kind==='down')return v<10?v*1e6:v<10000?v*1000:v;return v<1000?v*1000:v};
 let t=0;const upd=()=>{clearTimeout(t);t=setTimeout(()=>{BUD.down=rd('bDown','down');BUD.month=rd('bMonth','month');BUD.downMin=null;BUD.monthMin=null;BUD.sort=$('#bSort').value;box.classList.toggle('act',budgetActive());refresh();
  if(budgetActive()){const n=filtered().length;toast(n?`${n} مشروع فيه وحدات تناسب الميزانية`:'مفيش وحدات مسجلة تناسب الميزانية دي')}},450)};
 ['bDown','bMonth'].forEach(id=>$('#'+id).addEventListener('input',upd));$('#bSort').addEventListener('change',upd);
 $('#bClear').onclick=()=>{$('#bDown').value='';$('#bMonth').value='';upd()};
 window.budgetClear=()=>{$('#bDown').value='';$('#bMonth').value='';BUD.down=null;BUD.month=null;BUD.downMin=null;BUD.monthMin=null;box.classList.remove('act')};
 $('#list').addEventListener('click',e=>{const b=e.target.closest('[data-bq]');if(!b)return;e.stopPropagation();const p=DB.projects.find(x=>x.id===b.dataset.bq);if(!p||!p._bf)return;const f=p._bf.top;openQuote(p.id);
  if(f.r.inv!=null){$('#qUnit').value=String(f.r.inv);qUnitChange()}else if(f.r.a){$('#qArea').value=String(f.r.a);qAreaChange();if(!(parseFloat($('#qPrice').value)>0)){$('#qPrice').value=f.r.pr;qCalc()}}else{$('#qPrice').value=f.r.pr;$('#qType').value=f.r.t;qCalc()}
  setTimeout(()=>{$('#qPlan').value=String(f.pi);qPlanChange()},20)},true)})();
