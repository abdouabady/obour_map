// ===== مقارنة المشاريع (منظمة: خلاصة + أرقام + نفس المساحة + مميزات) =====
// ملف من ملفات أطلس المشاريع – بيتحمل بالترتيب من index.html (كل الملفات بتشارك نفس المتغيرات)
var CMP={sec:null,area:''};
var CMP_COM=/محل|تجاري|إداري|اداري|طبي|عياد|صيدلي|كافيه|مطعم|مكتب|retail|office|clinic|pharm/i;
function cmpRows(p,s){const rows=[];const num=x=>{const m=String(x==null?'':x).replace(/,/g,'').match(/\d+(?:\.\d+)?/g);return m?m.map(Number):[]};
 (p.inventory||[]).forEach(u=>{if(+u.price>0)rows.push({t:u.type||'وحدة',a:+u.area||0,pr:+u.price,code:u.code||''})});
 (p.types||[]).forEach(t=>(t.areas||[]).forEach(a=>{if(+a.price>0&&!rows.some(r=>r.a===+a.area&&r.pr===+a.price))rows.push({t:t.name,a:+a.area||0,pr:+a.price})}));
 (p.examples||[]).forEach(x=>{const n=exNums(x);if(n.pr&&!rows.some(r=>r.a===n.ar&&Math.abs(r.pr-n.pr)<2))rows.push({t:x.unit||'وحدة',a:n.ar||0,pr:n.pr,ex:x,dn:n.dn,mo:n.mo})});
 (p.units||[]).forEach(u=>{const pr=num(u.price).filter(n=>n>=100000)[0];if(pr&&!rows.some(r=>r.t===u.type))rows.push({t:u.type||'وحدة',a:num(u.area).filter(n=>n>=15&&n<2000)[0]||0,pr,from:1})});
 if(!s)return rows;return rows.filter(r=>s==='c'?CMP_COM.test(r.t):!CMP_COM.test(r.t))}
function cmpPlans(p,s){return (p.plans||[]).filter(x=>{if(!s)return true;const k=secOf(x,[x.label,x.note].join(' '));return !k||k===s})}
function cmpDelivM(t){t=String(t||'');if(/فوري|جاهز|متسلم|استلام فوري/.test(t))return 0;const C=[];if(/سنتين/.test(t))C.push(24);let m;const ry=/(20\d\d)/g;while((m=ry.exec(t)))C.push(Math.max(0,(+m[1]-2026)*12+6));const rn=/(\d+(?:\.\d+)?)\s*(?:سنين|سنوات|سنة|سنه)(\s*ونص)?/g;while((m=rn.exec(t)))C.push(+m[1]*12+(m[2]?6:0));const rm=/(\d+)\s*شهر/g;while((m=rm.exec(t)))C.push(+m[1]);return C.length?Math.min(...C):null}
function cmpSecOf(ps){const k=ps.map(p=>{const n=secCount(p);return {r:n.r>0||!/تجاري|مول/.test(p.type||''),c:n.c>0||/تجاري|مول/.test(p.type||'')}});if(CMP.sec&&k.some(x=>x[CMP.sec==='r'?'r':'c']))return CMP.sec;return k.every(x=>x.c&&!x.r)?'c':'r'}
function cmpKind(p){const n=secCount(p);if(n.r>0&&n.c===0)return 'r';if(n.c>0&&n.r===0)return 'c';if(n.r&&n.c)return 'b';return /تجاري|مول|إداري|طبي/.test(p.type||'')&&!/سكني|فيلا/.test(p.type||'')?'c':'r'}
function cmpData(p,s){const mixed=secBoth(p),kind=cmpKind(p),off=!mixed&&kind!=='b'&&kind!==s,ss=mixed?s:(secCount(p).c>0&&secCount(p).r===0?'c':(secCount(p).r>0&&secCount(p).c===0?'r':s));
 const rows=off?[]:cmpRows(p,mixed?s:''),PL=off?[]:cmpPlans(p,mixed?s:''),PLi=PL.filter(x=>x.freq!=='cash'&&x.years>0);
 const calc=[];rows.forEach(r=>{if(r.dn){calc.push({r,down:r.dn,month:r.mo||null,lbl:'عرض جاهز'})}PLi.forEach(x=>{const c=plCalc(x,r.pr);calc.push({r,x,down:c.down,month:c.inst/c.per[0],lbl:x.label||(Math.round(x.down*100)+'%/'+x.years)})})});
 const pp=rows.filter(r=>r.a>0).map(r=>r.pr/r.a);let ppm=pp.length?[Math.min(...pp),Math.max(...pp)]:null;if(!ppm&&!mixed&&!off&&p.ppm&&p.ppm.min>0)ppm=[p.ppm.min,p.ppm.max||p.ppm.min];
 const dl=(typeof scrPart==='function'&&mixed)?scrPart(p.delivery,s):p.delivery;
 const hay=[p.brief,(p.highlights||[]).join(' '),(p.units||[]).map(u=>u.type+' '+(u.notes||'')).join(' '),(p.types||[]).map(t=>t.name+' '+(t.desc||'')).join(' '),(p.payment||[]).join(' ')].join(' ');
 const ne=typeof nearest==='function'?nearest(p):null;
 return {p,off,rows,PL,calc,ppm,minPr:rows.length?Math.min(...rows.map(r=>r.pr)):null,minDown:calc.length?Math.min(...calc.map(c=>c.down).filter(v=>v>0)):null,minMonth:calc.filter(c=>c.month>0).length?Math.min(...calc.filter(c=>c.month>0).map(c=>c.month)):null,
  minPct:PLi.length?Math.min(...PLi.map(x=>x.down||0)):null,years:PLi.length?Math.max(...PLi.map(x=>x.years||0)):null,deliv:off?'':(dl||''),delM:off?null:cmpDelivM(dl),areas:rows.filter(r=>r.a>0).map(r=>r.a),near:ne,imgs:(p.images||[]).filter(i=>!/location\./.test(i.src)).length,hay,
  bud:(typeof budgetActive==='function'&&budgetActive())?(()=>{const c=calc.filter(c=>(BUD.down==null||c.down<=BUD.down)&&(BUD.month==null||(c.month||0)<=BUD.month)&&(BUD.downMin==null||c.down>=BUD.downMin)&&(BUD.monthMin==null||(c.month||0)>=BUD.monthMin));return c.sort((a,b)=>(b.r.a-a.r.a)||(a.month-b.month))[0]||null})():undefined}}
var CMP_AM=[['🏊 حمام سباحة / لاجون',/بيسين|pool|حمام سباحة|لاجون|lagoon/i],['🏋️ جيم / كلوب هاوس',/جيم|gym|كلوب|club|نادي/i],['👶 منطقة أطفال',/أطفال|اطفال|kids/i],['🎾 ملاعب',/ملاعب|بادل|padel|تنس/i],['🛍️ مول / محلات',/مول|mall|strip|محلات/i],['🛡️ أمن وبوابات',/أمن|امن |security|بوابات|كاميرات/i],['🚗 جراج',/جراج|garage|باركينج|parking/i],['🤖 سمارت',/سمارت|smart/i],['🌿 لاندسكيب ومساحات خضراء',/لاندسكيب|landscape|خضر|green|حدائق/i],['🕌 مسجد',/مسجد|mosque/i],['🏥 طبي / عيادات',/طبي|عياد|clinic|medical/i]];
function openCmp(){const ps=[...cmpSet].map(id=>DB.projects.find(p=>p.id===id)).filter(Boolean);if(ps.length<2){toast('اختار مشروعين على الأقل');return}
 const s=cmpSecOf(ps);CMP.sec=s;const D=ps.map(p=>cmpData(p,s));const anyMixed=ps.some(secBoth)||ps.some(p=>secCount(p).c>0)&&ps.some(p=>secCount(p).r>0);
 const best=(vals,low=true)=>{const v=vals.filter(x=>x!=null&&isFinite(x));if(v.length<2)return null;return low?Math.min(...v):Math.max(...v)};
 const cell=(v,b,txt)=>`<td class="${b!=null&&v===b?'win':''}">${txt||'<span class="muted">—</span>'}</td>`;
 const R=[['📐 سعر المتر',D.map(d=>d.ppm?d.ppm[0]:null),true,d=>d.ppm?fmt(d.ppm[0])+(d.ppm[1]-d.ppm[0]>500?' – '+fmt(d.ppm[1]):''):''],
  ['💰 أقل سعر وحدة',D.map(d=>d.minPr),true,d=>d.minPr?fmtM(d.minPr):''],
  ['💳 أقل مقدم',D.map(d=>d.minDown),true,d=>d.minDown?fmt(d.minDown)+(d.minPct!=null?` <small class="muted">(من ${Math.round(d.minPct*1000)/10}%)</small>`:''):(d.minPct!=null?'من '+Math.round(d.minPct*1000)/10+'%':'')],
  ['📅 أقل قسط شهري',D.map(d=>d.minMonth),true,d=>d.minMonth?fmt(d.minMonth):''],
  ['⏳ أطول تقسيط',D.map(d=>d.years),false,d=>d.years?d.years+' سنين':''],
  ['🔑 التسليم',D.map(d=>d.delM),true,d=>esc(String(d.deliv||'').slice(0,50))],
  ['📏 المساحات المتاحة',D.map(()=>null),true,d=>d.areas.length?Math.min(...d.areas)+(Math.max(...d.areas)>Math.min(...d.areas)?' – '+Math.max(...d.areas):'')+' م²':''],
  ['🚪 أقرب مدخل',D.map(d=>d.near?d.near.d:null),true,d=>d.near?esc(d.near.n)+' – '+d.near.d.toFixed(1)+' كم':''],
  ['🖼 صور وماستر بلان',D.map(()=>null),true,d=>d.imgs?d.imgs+' صورة':'']];
 // summary line
 const W=[['الأرخص في المتر',0],['أقل سعر',1],['أقل مقدم',2],['أقل قسط',3],['أطول تقسيط',4],['أسرع استلام',5]].map(([l,i])=>{const r=R[i];const b=best(r[1],r[2]);if(b==null)return '';const ix=r[1].indexOf(b);return `<span>🏆 ${l}: <b>${esc(ps[ix].name_ar)}</b></span>`}).filter(Boolean);
 // same-area
 const A=+CMP.area||0;const same=A?D.map(d=>{const rs=d.rows.filter(r=>r.a>0).sort((a,b)=>Math.abs(a.a-A)-Math.abs(b.a-A));const r=rs[0];if(!r)return null;const cs=d.calc.filter(c=>c.r===r).sort((a,b)=>a.down-b.down);return {r,c:cs[0]||null}}):null;
 const am=CMP_AM.map(([l,re])=>[l,D.map(d=>re.test(d.hay))]).filter(x=>x[1].some(Boolean));
 const miss=D.filter(d=>!d.off&&!d.minPr&&!d.minDown).map(d=>d.p.name_ar),offs=D.filter(d=>d.off).map(d=>d.p.name_ar);
 $('#cmpBody').innerHTML=`<div class="cmpw">
  ${anyMixed?`<div class="cmpsec"><span class="${s==='r'?'on':''}" data-cmps="r">🏠 قارن السكني</span><span class="${s==='c'?'on':''}" data-cmps="c">🏬 قارن التجاري</span></div>`:''}
  ${W.length?`<div class="cmpwin">${W.join('')}</div>`:''}
  ${offs.length?`<p class="muted cmpnote">ℹ️ ${esc(offs.join('، '))}: ${offs.length>1?'مفيهمش':'مفيهوش'} ${s==='c'?'تجاري':'سكني'}، ف${offs.length>1?'أرقامهم':'أرقامه'} مش داخلة في المقارنة دي.</p>`:''}${miss.length?`<p class="muted cmpnote">⚠ ${esc(miss.join('، '))}: مفيش أسعار أو أنظمة كفاية متسجلة، فالمقارنة ليه ناقصة.</p>`:''}
  <div class="scroll"><table class="cmpt"><tr><th></th>${ps.map(p=>{const c=String(((p.images||[]).find(i=>!/location\./.test(i.src)&&!String(i.src).startsWith('idb:'))||{}).src||'');return `<th class="cmph"><div class="cimg" style="${c?`background-image:url('${c.replace(/'/g,'%27')}')`:''};border-bottom:4px solid ${col(p)}"></div><b>${esc(p.name_ar)}</b><small>${esc(devName(p.developer))} · ${esc(areaName(p.area))}</small><div class="cbtn"><button class="light" data-cmpo="${esc(p.id)}">افتح</button><button class="light" data-cmpq="${esc(p.id)}">💰 عرض سعر</button><button class="light" data-cmpx="${esc(p.id)}" title="شيله من المقارنة">✕</button></div></th>`}).join('')}</tr>
  ${R.map(r=>{const b=best(r[1],r[2]);return `<tr><th>${r[0]}</th>${D.map((d,i)=>cell(r[1][i],b,r[3](d))).join('')}</tr>`}).join('')}
  ${D.some(d=>d.bud!==undefined)?`<tr class="bud"><th>🎯 على ميزانية العميل</th>${D.map(d=>`<td>${d.bud?`${esc(d.bud.r.t)}${d.bud.r.a?' '+d.bud.r.a+' م²':''}<br>مقدم ${fmt(d.bud.down)}${d.bud.month?' · '+fmt(d.bud.month)+' شهري':''}`:'<span class="muted">مفيش وحدة على الميزانية</span>'}</td>`).join('')}</tr>`:''}
  <tr class="same"><th>📏 قارن نفس المساحة<br><input id="cmpArea" inputmode="numeric" placeholder="مثلًا 130" value="${esc(CMP.area)}"> م²</th>${A?same.map(x=>`<td>${x?`<b>${esc(x.r.t)}</b> – ${x.r.a} م²<br>${fmtM(x.r.pr)} · المتر ${fmt(x.r.pr/x.r.a)}${x.c?`<br>مقدم ${fmt(x.c.down)}${x.c.month?' · '+fmt(x.c.month)+' شهري':''} <small class="muted">(${esc(String(x.c.lbl).slice(0,28))})</small>`:''}${Math.abs(x.r.a-A)>15?'<br><small class="muted">أقرب مساحة متاحة</small>':''}`:'<span class="muted">مفيش مساحات متسجلة</span>'}</td>`).join(''):`<td colspan="${ps.length}" class="muted">اكتب مساحة وشوف أقرب وحدة في كل مشروع بسعرها ومقدمها وقسطها – مقارنة عادلة بنفس المساحة.</td>`}</tr>
  ${am.length?`<tr class="grp"><th colspan="${ps.length+1}">المميزات <small class="muted">(✓ مذكور · — مش مذكور في بيانات المشروع)</small></th></tr>${am.map(([l,v])=>`<tr><th>${l}</th>${v.map(x=>`<td class="am">${x?'<b class="ok">✓</b>':'<span class="muted">—</span>'}</td>`).join('')}</tr>`).join('')}`:''}
  </table></div>
  <details class="cmpdet"><summary>📄 التفاصيل زي ما المطور كاتبها (الوحدات وأنظمة السداد)</summary><div class="scroll"><table class="cmpt"><tr><th></th>${ps.map(p=>`<th>${esc(p.name_ar)}</th>`).join('')}</tr>
   <tr><th>الوحدات</th>${ps.map(p=>`<td>${(p.units||[]).map(u=>esc([u.type,u.area,u.price].filter(Boolean).join(' – '))).join('<br>')||'—'}</td>`).join('')}</tr>
   <tr><th>أنظمة السداد</th>${ps.map(p=>`<td>${(p.payment||[]).slice(0,6).map(esc).join('<br>')||'—'}</td>`).join('')}</tr></table></div></details>
  <div class="cmpact"><button class="on" id="cmpWa">📲 ابعت المقارنة على واتساب</button><button class="light" id="cmpCopy">📋 انسخ المقارنة</button></div></div>`;
 const txt=()=>{const L=['⚖️ *مقارنة سريعة*','━━━━━━━━━━━━'];D.forEach(d=>{L.push(`⚜️ *${d.p.name_ar}*${d.p.name_en?' | '+d.p.name_en:''} – ${devName(d.p.developer)}`,`📍 ${areaName(d.p.area)}${d.p.district?' – '+String(d.p.district).slice(0,40):''}`);if(d.ppm)L.push(`📐 سعر المتر: من ${fmt(d.ppm[0])} جنيه`);if(d.minPr)L.push(`💰 أقل سعر: ${fmtM(d.minPr)}`);if(d.minDown)L.push(`💳 مقدم من ${fmt(d.minDown)}${d.minMonth?' · قسط من '+fmt(d.minMonth)+' شهري':''}`);else if(d.minPct!=null)L.push(`💳 مقدم من ${Math.round(d.minPct*1000)/10}%`);if(d.years)L.push(`⏳ تقسيط لحد ${d.years} سنين`);if(d.deliv)L.push(`🔑 الاستلام: ${String(d.deliv).slice(0,60)}`);if(A&&same){const x=same[D.indexOf(d)];if(x)L.push(`📏 أقرب وحدة لـ ${A} م²: ${x.r.a} م² بـ ${fmtM(x.r.pr)}${x.c?' · مقدم '+fmt(x.c.down)+(x.c.month?' · '+fmt(x.c.month)+' شهري':''):''}`)}L.push('━━━━━━━━━━━━')});
  if(W.length)L.push('🏆 '+W.map(w=>w.replace(/<[^>]+>/g,'').replace('🏆 ','')).join(' · '));L.push('','📲 للتفاصيل والحجز كلمني');const br=($('#qBroker')&&$('#qBroker').value)||'';if(br)L.push(br);return L.join('\n')};
 $('#cmpWa').onclick=()=>waOpen(txt(),'');
 $('#cmpCopy').onclick=()=>{const t=txt();(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('اتنسخت المقارنة')).catch(()=>{const ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();toast('اتنسخت المقارنة')})};
 const B=$('#cmpBody');B.onclick=e=>{const t=e.target;if(t.dataset.cmps){CMP.sec=t.dataset.cmps;openCmp();return}if(t.dataset.cmpo){$('#cmpModal').style.display='none';openProject(t.dataset.cmpo,true);return}if(t.dataset.cmpq){$('#cmpModal').style.display='none';openQuote(t.dataset.cmpq);return}if(t.dataset.cmpx){toggleCmp(t.dataset.cmpx);if(cmpSet.size>=2)openCmp();else{$('#cmpModal').style.display='none';toast('المقارنة محتاجة مشروعين على الأقل')}}};
 const ai=$('#cmpArea');if(ai){ai.onkeydown=e=>{if(e.key==='Enter'){CMP.area=ai.value.replace(/[^\d.]/g,'');openCmp();setTimeout(()=>{const n=$('#cmpArea');if(n)n.focus()},0)}}}
 $('#cmpModal').style.display='block';
 const b=ps.filter(p=>p.location).map(p=>[p.location.lat,p.location.lng]);if(b.length)try{map.fitBounds(b,{padding:[80,80],maxZoom:15})}catch(e){}}
