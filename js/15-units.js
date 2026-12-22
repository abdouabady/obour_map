// ===== البحث بنوع الوحدة، عرض الوحدات والأسعار وأنظمة السداد =====
// ملف من ملفات أطلس مشاريع العبور – بيتحمل بالترتيب من index.html (كل الملفات بتشارك نفس المتغيرات)
// ---------- search by unit type (with synonyms) ----------
var SRCH_SYN=[['عيادة','عيادات','طبي','clinic','medical'],['شقة','شقق','غرفة','غرفتين','3 غرف','4 غرف','نوم','apartment','استوديو','studio'],['استاند ألون','ستاند ألون','ستاند الون','استاند الون','standalone','stand alone','فيلا مستقلة'],['تاون هاوس','تاون','town house','townhouse','town'],['توين هاوس','توين','twin'],['فيلا','فيلات','villa','villas'],['دوبلكس','duplex'],['بنتهاوس','penthouse'],['محل','محلات','تجاري','retail','shop'],['مكتب','مكاتب','إداري','اداري','office','admin'],['صيدلية','pharmacy'],['كافيه','مطعم','cafe','restaurant'],['جاردن','حديقة','garden'],['روف','roof'],['سكاي فيلا','sky villa']];
var SRCH_N=null;
function srchAlts(s){if(!s)return[];if(!SRCH_N)SRCH_N=SRCH_SYN.map(g=>g.map(x=>qNorm(x)));const out=new Set([s]);SRCH_N.forEach(g=>{if(g.some(x=>x.includes(s)||(s.length>=3&&s.includes(x))))g.forEach(x=>out.add(x))});return [...out]}
function unitTexts(p){return [p.type,...(p.units||[]).map(u=>u.type),...(p.inventory||[]).map(u=>[u.type,u.note].filter(Boolean).join(' ')),...(p.types||[]).map(t=>[t.name,t.desc].filter(Boolean).join(' ')),...(p.examples||[]).map(x=>x.unit),...(p.highlights||[])].filter(Boolean)}
function unitHay(p){return qNorm(unitTexts(p).join(' | '))}
function unitHits(p,alts){if(!alts.length)return[];const seen=new Set();return [...(p.units||[]).map(u=>u.type),...(p.inventory||[]).map(u=>u.type),...(p.types||[]).map(t=>t.name),...(p.examples||[]).map(x=>x.unit)].filter(Boolean).filter(t=>{const n=qNorm(t);if(seen.has(n))return false;if(alts.some(a=>n.includes(a))){seen.add(n);return true}return false}).slice(0,4)}


// ---------- residential / commercial split (projects that have both) ----------
var SEC_COM=/محل|تجاري|إداري|اداري|طبي|عياد|صيدلي|كافيه|مطعم|مكتب|retail|office|clinic|pharm|commercial/i;
var SEC_RES=/سكني|شقة|شقق|غرف|فيلا|تاون|توين|دوبلكس|بنتهاوس|استاند|ستاند|apartment|villa|residen/i;
var secSel={};
function secOf(o,txt){if(o&&(o.cat==='r'||o.cat==='c'))return o.cat;txt=String(txt||'');const c=SEC_COM.test(txt),r=SEC_RES.test(txt);return c&&!r?'c':r&&!c?'r':''}
function secCount(p){const n={r:0,c:0};const k=(o,t)=>{const s=secOf(o,t);if(s)n[s]++};(p.units||[]).forEach(u=>k(u,u.type));(p.inventory||[]).forEach(u=>k(u,u.type));(p.examples||[]).forEach(x=>k(x,x.unit));(p.types||[]).forEach(t=>k(t,t.name));return n}
function secBoth(p){const n=secCount(p);return n.r>0&&n.c>0}
function secAuto(p){return (typeof fType!=='undefined'&&fType==='تجاري')?'c':(typeof fType!=='undefined'&&fType==='سكني')?'r':null}
function secCur(p){if(!secBoth(p))return '';const v=secSel[p.id]!=null?secSel[p.id]:secAuto(p);return v==null?'':v}
function secNeedPick(p){return secBoth(p)&&secSel[p.id]==null&&secAuto(p)==null}
function inSec(p,o,txt){const s=secCur(p);if(!s)return true;const k=secOf(o,txt);return !k||k===s}
function secTag(p,o,txt){if(!secBoth(p)||secCur(p))return '';const k=secOf(o,txt);return k?`<i class="sectag ${k}">${k==='r'?'🏠 سكني':'🏬 تجاري'}</i>`:''}
function secHtml(p){if(!secBoth(p))return '';const cur=secCur(p);if(!cur)return '';const o=cur==='r'?'c':'r';
 return `<div class="secbar2"><span class="bc">${p.developer?`<a href="#" class="devlink" data-dev="${esc(p.developer)}">${esc(devName(p.developer))}</a> › `:''}${esc(p.name_ar)} › <b>${cur==='r'?'🏠 السكني':'🏬 التجاري والإداري والطبي'}</b></span><span class="sbtn"><button class="light" data-sec="${o}">${o==='r'?'🏠 روح للسكني':'🏬 روح للتجاري'}</button><button class="light" data-sec="">↩ الاختيار</button></span></div>`}
function numIn(t,pref){t=String(t==null?'':t);const R=[];const re=/(\d[\d,]*(?:\.\d+)?)/g;let m;while((m=re.exec(t))){const v=parseFloat(m[1].replace(/,/g,''));R.push({v,af:t.slice(m.index+m[0].length,m.index+m[0].length+14),bf:t.slice(Math.max(0,m.index-6),m.index)})}
 if(pref==='price'){const C=R.filter(x=>x.v>=10000);if(!C.length)return null;const a=C.find(x=>/بعد/.test(x.af));if(a)return a.v;const b=C.filter(x=>!/قبل/.test(x.af)&&!/قبل/.test(x.bf));return (b[0]||C[0]).v}
 if(pref==='area'){const C=R.filter(x=>x.v>=10&&x.v<5000);return C.length?C[0].v:null}
 const C=R.filter(x=>x.v>=500);return C.length?C[0].v:null}
// القسط الشهري من نص القسط: «≈ 42,573 شهري» أو «127,719 ربع سنوي» (÷3) أو «نص سنوي» (÷6) أو «سنوي» (÷12)
function moIn(t){t=String(t==null?'':t);const m=t.replace(/,/g,'').match(/(\d+(?:\.\d+)?)\s*(?:جنيه\s*)?(?:شهري|شهريا|شهريًا|في الشهر|\/\s*شهر)/);if(m&&+m[1]>=500)return +m[1];const n=numIn(t,'n');if(!n)return null;if(/ربع\s*سنوي|ربع سنويه|كل 3 شهور/.test(t))return n/3;if(/نص\s*سنوي|نصف\s*سنوي|كل 6 شهور/.test(t))return n/6;if(/سنوي/.test(t))return n/12;return n}
const EX_PER=/ربع\s*سنوي|نص\s*سنوي|نصف\s*سنوي|كل\s*[36]\s*شهور|سنوي/;
// القسط في أمثلة الأسعار: الشهري الأول، وطريقة الدفع الأصلية تحته لو مش شهري
function exInst(x){const t=x.installment;if(!t||t==='—')return [];const mo=x._n&&x._n.mo;if(mo&&EX_PER.test(String(t))&&!/^\s*[\d,.]+\s*(?:جنيه\s*)?(?:شهري|في الشهر)/.test(String(t)))return [['القسط الشهري','≈ '+fmt(mo)],['بيتدفع',t]];return [['القسط',t]]}
function exNums(x){const pr=numIn(x.price,'price'),ar=numIn(x.area,'area');return {pr,ar,ppm:pr&&ar?pr/ar:null,dn:numIn(x.down,'n'),mo:moIn(x.installment)}}
function secSummary(p,s){const ok=(o,t)=>{const k=secOf(o,t);return !k||k===s};const ex=(p.examples||[]).filter(x=>ok(x,x.unit)&&secOf(x,x.unit)===s),inv=(p.inventory||[]).filter(u=>secOf(u,u.type)===s);
 const pp=[],pr=[];ex.forEach(x=>{const n=exNums(x);if(n.ppm)pp.push(n.ppm);if(n.pr)pr.push(n.pr)});inv.forEach(u=>{if(+u.price>0){pr.push(+u.price);if(+u.area>0)pp.push(u.price/u.area)}});
 const types=new Set();(p.units||[]).forEach(u=>{if(secOf(u,u.type)===s)types.add(u.type)});
 return {n:ex.length+inv.length,types:[...types],pp:pp.length?[Math.min(...pp),Math.max(...pp)]:null,pr:pr.length?Math.min(...pr):null,offers:(p.offers||[]).filter(o=>ok(o,o.text)&&(!o.until||o.until>=today)).length}}
function secPickHtml(p){const card=(s,ic,t)=>{const m=secSummary(p,s);return `<div class="pickc ${s}" data-pick="${s}"><div class="pki">${ic}</div><h3>${t}</h3>
  <div class="pkm">${m.types.length?`<span>${esc(m.types.slice(0,5).join(' · '))}</span>`:''}${m.pp?`<span>📐 المتر ${fmt(m.pp[0])}${m.pp[1]-m.pp[0]>500?' – '+fmt(m.pp[1]):''}</span>`:''}${m.pr?`<span>💰 من ${fmtM(m.pr)}</span>`:''}<span>📋 ${m.n} وحدة وعرض جاهز</span>${m.offers?`<span>🎁 ${m.offers} عرض ساري</span>`:''}</div><b class="pkgo">افتح التفاصيل ←</b></div>`};
 return `<div class="pickwrap"><p class="muted" style="margin:0 0 10px">المشروع ده فيه سكني وتجاري. اختار القسم اللي عايز تشوف تفاصيله:</p><div class="pickgrid">${card('r','🏠','السكني')}${card('c','🏬','التجاري والإداري والطبي')}</div></div>`}

// ---------- organized units / prices / plans (view) ----------
var upSel={};
function upGroups(p){const G=new Map();const g=n=>{n=(n||'وحدة').trim();if(!G.has(n))G.set(n,{name:n,units:[],inv:[],t:null});return G.get(n)};
 (p.types||[]).forEach(t=>{if(inSec(p,t,t.name))g(t.name).t=t});(p.units||[]).forEach(u=>{if(inSec(p,u,u.type))g(u.type).units.push(u)});
 const rngOf=G=>{const ns=G.units.flatMap(u=>(String(u.area||'').replace(/,/g,'').match(/\d+(?:\.\d+)?/g)||[]).map(Number)).filter(n=>n>=20);return ns.length?[Math.min(...ns),Math.max(...ns)]:null};
 const unitGs=[...G.values()].filter(G=>G.units.length&&!G.t&&!/محل|تجاري|إداري|طبي|صيدلية|مكتب/.test(G.name)).map(G=>({G,r:rngOf(G)})).filter(x=>x.r);
 (p.inventory||[]).forEach((u,i)=>{if(!inSec(p,u,u.type))return;const item={...u,_i:i};const own=G.get((u.type||'').trim());if(own&&(own.units.length||own.t)){own.inv.push(item);return}
  const ty=qNorm(u.type||'');const pre=[...G.values()].filter(x=>(x.units.length||x.t)&&x.name.length>=4&&ty.startsWith(qNorm(x.name))).sort((a,b)=>b.name.length-a.name.length)[0];if(pre){item.sub=u.type;pre.inv.push(item);return}
  const a=+u.area;const hit=a>0&&!/محل|تجاري|إداري|طبي|صيدلية|مكتب/.test(u.type||'')?unitGs.filter(x=>a>=x.r[0]-3&&a<=x.r[1]+3).sort((x,y)=>(x.r[1]-x.r[0])-(y.r[1]-y.r[0]))[0]:null;
  if(hit){item.sub=u.type;hit.G.inv.push(item)}else g(u.type).inv.push(item)});
 return [...G.values()].filter(G=>G.t||G.units.length||G.inv.length)}
function upNums(G){const rows=[];G.inv.forEach(u=>{if(u.area>0&&u.price>0)rows.push({area:+u.area,price:+u.price,u})});if(G.t)(G.t.areas||[]).forEach(a=>{if(a.area>0&&a.price>0&&!rows.some(r=>r.area===+a.area&&r.price===+a.price))rows.push({area:+a.area,price:+a.price})});return rows}
const rng=(a,f=fmt)=>{a=a.filter(x=>x>0);if(!a.length)return'—';const mn=Math.min(...a),mx=Math.max(...a);return mn===mx?f(mn):f(mn)+' – '+f(mx)};
function upHtml(p){const GS=upGroups(p);if(!GS.length)return '';const cur=upSel[p.id]||'';
 return `<div class="sec upsec"><h3>📐 الوحدات والأسعار</h3><div class="upchips"><span class="${cur?'':'on'}" data-ut="">كل التايبز</span>${GS.map(G=>{const n=upNums(G).length||G.units.length;return `<span class="${cur===G.name?'on':''}" data-ut="${esc(G.name)}">${esc(G.name)}${n?` <i>${n}</i>`:''}</span>`}).join('')}</div><div id="upBody">${upBody(p,cur)}</div></div>`}
function upBody(p,cur){const GS=upGroups(p);
 if(!cur){return `<div class="scroll"><table class="uptbl"><tr><th>التايب</th><th>المساحات</th><th>الأسعار</th><th>سعر المتر</th><th>المتاح</th><th></th></tr>${GS.map(G=>{const R=upNums(G);const u0=G.units[0]||{};
   return `<tr class="uprow" data-ut="${esc(G.name)}"><td><b>${esc(G.name)}</b> ${secTag(p,G.t||G.units[0]||G.inv[0],G.name)}${G.t&&G.t.desc?`<br><small class="muted">${esc(G.t.desc)}</small>`:''}</td><td>${R.length?rng(R.map(r=>r.area),x=>x+' م²'):esc(u0.area||'—')}</td><td>${R.length?rng(R.map(r=>r.price)):esc(u0.price||'—')}</td><td>${R.length?rng(R.map(r=>Math.round(r.price/r.area))):'—'}</td><td>${G.inv.length?G.inv.length+' وحدة':'—'}</td><td><span class="uplink">التفاصيل ←</span></td></tr>`}).join('')}</table></div><p class="muted" style="font-size:12.5px;margin:6px 0 0">دوس على أي تايب يوريك مساحاته وأسعاره بالتفصيل.</p>`}
 const G=GS.find(x=>x.name===cur);if(!G)return '';const R=upNums(G);
 const byA=new Map();R.forEach(r=>{const k=r.area;if(!byA.has(k))byA.set(k,[]);byA.get(k).push(r)});const areas=[...byA.entries()].sort((a,b)=>a[0]-b[0]);
 const t=G.t;const extra=t?[['الجراج',xtraTxt(t.garage)],['الكلوب هاوس',xtraTxt(t.club)],t.view&&['الفيو',t.view]].filter(Boolean):[];
 let h=`<div class="ustats"><div><span>المساحات</span><b>${R.length?rng(R.map(r=>r.area),x=>x+' م²'):esc((G.units[0]||{}).area||'—')}</b></div><div><span>الأسعار</span><b>${R.length?rng(R.map(r=>r.price)):esc((G.units[0]||{}).price||'—')}</b></div><div><span>سعر المتر</span><b>${R.length?rng(R.map(r=>Math.round(r.price/r.area))):'—'}</b></div><div><span>المتاح المسجل</span><b>${G.inv.length||'—'}</b></div></div>`;
 if(t&&t.desc||G.units.some(u=>u.notes))h+=`<p class="muted" style="margin:6px 0">${esc([t&&t.desc,...G.units.map(u=>u.notes)].filter(Boolean).join(' · '))}</p>`;
 if(extra.length)h+=`<div class="upx">${extra.map(x=>`<span><b>${x[0]}:</b> ${esc(x[1])}</span>`).join('')}</div>`;
 if(areas.length)h+=`<h4 class="uph">المساحات وأسعارها</h4><div class="scroll"><table class="uptbl"><tr><th>المساحة</th><th>السعر</th><th>سعر المتر</th><th>متاح</th><th></th></tr>${areas.map(([a,rs])=>{const ps=rs.map(r=>r.price);const iv=rs.find(r=>r.u);return `<tr><td><b>${a} م²</b></td><td>${rng(ps)}</td><td>${rng(ps.map(x=>Math.round(x/a)))}</td><td>${rs.filter(r=>r.u).length||'—'}</td><td><button class="on use" data-uq="${iv?iv.u._i:''}" data-ua="${a}" data-up="${Math.min(...ps)}">💰 عرض سعر</button></td></tr>`}).join('')}</table></div>`;
 else if(G.units.length)h+=`<h4 class="uph">من بيانات المطور</h4><div class="scroll"><table class="uptbl"><tr><th>المساحة</th><th>السعر</th><th>ملاحظة</th></tr>${G.units.map(u=>`<tr><td>${esc(u.area||'—')}</td><td>${esc(u.price||'—')}</td><td>${esc(u.notes||'')}</td></tr>`).join('')}</table></div>`;
 if(G.inv.length)h+=`<details class="updet"><summary>الوحدات المتاحة بالكود (${G.inv.length})</summary><div class="scroll"><table class="uptbl"><tr><th>الكود</th><th>الدور / الفيو</th><th>المساحة</th><th>🌳 الجاردن</th><th>السعر</th><th>تاريخ السعر</th><th></th></tr>${G.inv.map(u=>`<tr><td>${esc(u.code||'—')}</td><td>${esc([u.sub,u.floor&&('الدور '+u.floor),u.view,u.phase].filter(Boolean).join(' · ')||'—')}</td><td>${u.area} م²</td><td>${+u.garden>0?`<b style="color:#15803d">${u.garden} م²</b>`:'—'}</td><td>${fmt(u.price)}</td><td>${esc(u.date||'')}</td><td><button class="light use" data-uq="${u._i}">💰</button></td></tr>`).join('')}</table></div></details>`;
 if(t&&(t.images||[]).length)h+=`<div class="gal" style="margin-top:8px">${t.images.map(imgTag).join('')}</div>`;
 return h}
function plRef(p){const cur=upSel[p.id]||'';let R=[];if(cur){const G=upGroups(p).find(x=>x.name===cur);if(G)R=upNums(G)}if(!R.length)upGroups(p).forEach(G=>R=R.concat(upNums(G)));if(!R.length)return null;R.sort((a,b)=>a.price-b.price);return {r:R[0],type:cur}}
function plCalc(x,price){const net=price*(1-(x.discount||0));if(x.freq==='cash')return{net,cash:true};const down=net*(x.down||0);const ex=(x.extra||[]).reduce((s,e)=>s+net*e.pct,0);const per=FREQ.m;const n=Math.round((x.years||0)*12);const inst=n?(net-down-ex)/n:0;const paid=(x.freq&&x.freq!=='m'&&FREQ[x.freq])?FREQ[x.freq]:null;return{net,down,ex,n,inst,per,paid,paidAmt:paid?inst*paid[0]:0}}
// القسط في الأطلس دايمًا شهري؛ لو المطور بيحصّل ربع سنوي/نص سنوي/سنوي بتظهر ملاحظة تحته
function paidNote(c){return c&&c.paid?`<small class="paidnote" style="display:block;color:#b45309;font-size:12px;margin-top:4px">ⓘ المطور بيحصّله ${c.paid[1]}: ${fmt(c.paidAmt)} كل ${c.paid[0]} شهور</small>`:''}
function plHtml(p){const PL=(p.plans||[]).map((x,i)=>({x,i})).filter(o=>inSec(p,o.x,[o.x.label,o.x.note].join(' '))),TX=(p.payment||[]).filter(t=>inSec(p,null,t));if(!PL.length&&!TX.length)return '';const ref=plRef(p);
 return `<div class="sec plsec"><h3>🗓 أنظمة السداد</h3>${ref?`<p class="muted" style="margin:0 0 8px;font-size:13px">المثال في كل كارت محسوب على ${ref.type?'أرخص وحدة في «'+esc(ref.type)+'»':'أرخص وحدة متاحة'}: ${ref.r.area} م² بـ ${fmt(ref.r.price)}</p>`:''}
 ${PL.length?`<div class="plgrid">${PL.map(({x,i})=>{const c=ref?plCalc(x,ref.r.price):null;return `<div class="plc${x.freq==='cash'?' cash':''}">${secTag(p,x,[x.label,x.note].join(' '))}<div class="pltop">${x.freq==='cash'?'<b>كاش</b>':`<b>${Math.round((x.down||0)*1000)/10}%</b><span>مقدم</span>`}</div>
   <div class="plmid">${x.freq==='cash'?'دفعة واحدة':`على <b>${x.years}</b> سنين · قسط شهري${x.freq&&x.freq!=='m'&&FREQ[x.freq]?` <small>(بيتدفع ${FREQ[x.freq][1]})</small>`:''}`}${x.discount?`<em>خصم ${Math.round(x.discount*1000)/10}%</em>`:''}${(x.extra||[]).length?`<small>+ ${x.extra.map(e=>Math.round(e.pct*1000)/10+'% بعد '+e.month+' شهر').join(' + ')}</small>`:''}</div>
   ${c?`<div class="plex">${c.cash?`<span>الإجمالي</span><b>${fmt(c.net)}</b>`:`<span>مقدم</span><b>${fmt(c.down)}</b><span>القسط الشهري</span><b>${fmt(c.inst)}</b><span>عدد الأشهر</span><b>${c.n}</b>`}</div>${paidNote(c)}`:''}
   ${x.note?`<small class="muted">${esc(x.note)}</small>`:''}<button class="light use" data-pq="${i}">💰 استخدمه في عرض سعر</button></div>`}).join('')}</div>`:''}
 ${TX.length?`<details class="updet" ${PL.length?'':'open'}><summary>الشروط زي ما المطور كاتبها (${TX.length})</summary><ul>${TX.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></details>`:''}</div>`}
var exSort='pr',exAll={};
function exHtml(p){const k=exSort,big=1e15;const EX=(p.examples||[]).filter(x=>inSec(p,x,x.unit)).map(x=>({x,n:exNums(x)})).sort((a,b)=>((a.n[k]??big)-(b.n[k]??big))||((a.n.pr??big)-(b.n.pr??big))).map(o=>Object.assign({},o.x,{_n:o.n})),OF=(p.offers||[]).filter(o=>inSec(p,o,o.text));if(!EX.length&&!OF.length)return '';
 return `<div class="sec exsec"><h3>💵 عروض وأسعار جاهزة${EX.length?` <small class="muted">(${EX.length})</small>`:''}</h3>${EX.length>1?`<div class="exsort">رتّب بالأرخص: ${[['pr','السعر'],['ppm','سعر المتر'],['dn','المقدم'],['mo','القسط']].map(([v,l])=>`<span class="${exSort===v?'on':''}" data-exs="${v}">${l}</span>`).join('')}</div>`:''}${(()=>{const act=OF.filter(o=>!(o.until&&o.until<today)),old=OF.filter(o=>o.until&&o.until<today);const sp=(o,x)=>`<span class="${x?'exp':''}">🎁 ${esc(o.text)}${o.until?` <small>(${x?'انتهى':'لحد'} ${esc(o.until)})</small>`:''}</span>`;return (act.length?`<div class="ofrow">${act.map(o=>sp(o,0)).join('')}</div>`:'')+(old.length?`<details class="ofold"><summary>عروض منتهية (${old.length})</summary><div class="ofrow">${old.map(o=>sp(o,1)).join('')}</div></details>`:'')})()}
 ${EX.length?`<div class="exgrid">${(exAll[p.id]?EX:EX.slice(0,4)).map(x=>`<div class="exc">${secTag(p,x,x.unit)}<b>${esc(x.unit||'')}</b><div class="exk">${[['المساحة',x.area],['التشطيب',x.finish],['السعر',x.price],['سعر المتر',x._n&&x._n.ppm?'≈ '+fmt(x._n.ppm)+' ج/م²':''],['المقدم',x.down],...exInst(x)].filter(k=>k[1]&&k[1]!=='—').map(k=>`<span>${k[0]}</span><span>${esc(k[1])}</span>`).join('')}</div></div>`).join('')}</div>${EX.length>4?`<button class="light exmore" data-exall="1">${exAll[p.id]?'اعرض أقل ▴':'اعرض الكل ('+EX.length+') ▾'}</button>`:''}`:''}</div>`}
function upBind(p){const D=$('#detail');D._upP=p;if(D._upBound)return;D._upBound=true;
 const rer=p=>{const b=$('#upBody');if(b)b.innerHTML=upBody(p,upSel[p.id]||'');D.querySelectorAll('.upchips span').forEach(s=>s.classList.toggle('on',s.dataset.ut===(upSel[p.id]||'')));const ps=D.querySelector('.plsec');if(ps){const n=document.createElement('div');n.innerHTML=plHtml(p);ps.replaceWith(n.firstElementChild)}resolveImgs(D)};
 D.addEventListener('click',e=>{const p=D._upP;if(!p)return;const sb=e.target.closest('.secbar2 [data-sec],[data-pick]');if(sb&&D.contains(sb)){const v=sb.dataset.pick||sb.dataset.sec;secSel[p.id]=v?v:null;upSel[p.id]='';openProject(p.id,null);return}
  const xa=e.target.closest('[data-exall]');if(xa&&D.contains(xa)){exAll[p.id]=!exAll[p.id];const xw=$('#exWrap');if(xw){xw.innerHTML=exHtml(p);colApply(D,p)}return}
  const xs=e.target.closest('[data-exs]');if(xs&&D.contains(xs)){exSort=xs.dataset.exs;const xw=$('#exWrap');if(xw){xw.innerHTML=exHtml(p);colApply(D,p)}return}
  const c=e.target.closest('.upchips span,.uprow');if(c&&D.contains(c)){upSel[p.id]=c.dataset.ut;rer(p);return}
  const q=e.target.closest('[data-uq]');if(q){openQuote(p.id);if(q.dataset.uq!==''){$('#qUnit').value=q.dataset.uq;qUnitChange()}else{$('#qArea').value=q.dataset.ua;qAreaChange()}return}
  const pq=e.target.closest('[data-pq]');if(pq){const ref=plRef(p);openQuote(p.id);if(ref&&ref.r.u){$('#qUnit').value=String(ref.r.u._i);qUnitChange()}else if(ref){$('#qArea').value=String(ref.r.area);qAreaChange()}setTimeout(()=>{$('#qPlan').value=pq.dataset.pq;qPlanChange()},20)}})}

// ---------- أقسام صفحة المشروع: مضمومة، بتفتح بدوسة، والاختيار محفوظ لكل المشاريع ----------
var COL_DEF_OPEN=new Set(['💵 عروض وأسعار جاهزة']);
function colGet(){try{return JSON.parse(localStorage.getItem('atlas_open')||'{}')}catch(e){return {}}}
function colSet(k,v){const o=colGet();o[k]=v?1:0;try{localStorage.setItem('atlas_open',JSON.stringify(o))}catch(e){}}
function colIs(k){const o=colGet();return k in o?!!o[k]:COL_DEF_OPEN.has(k)}
function colApply(D,p){D.querySelectorAll('.dbody .sec').forEach(sc=>{const h=sc.querySelector(':scope>h3');if(!h)return;sc.classList.add('col');const k=h.textContent.replace(/\(\d+\)/g,'').trim();sc.dataset.colk=k;sc.classList.toggle('open',colIs(k))});
 D.querySelectorAll('.dbody details.scrsec').forEach(d=>{d.open=colIs('__script')})}
(function(){const D=$('#detail');D.addEventListener('click',e=>{
  const w=e.target.closest('[data-goto-warn]');if(w&&D.contains(w)){const sc=[...D.querySelectorAll('.sec.col')].find(x=>x.dataset.colk.startsWith('⚠'));if(sc){sc.classList.add('open');colSet(sc.dataset.colk,1);sc.scrollIntoView({behavior:'smooth',block:'start'})}return}
  const h=e.target.closest('.dbody .sec.col>h3');if(!h||!D.contains(h)||e.target.closest('[data-exs],a,button'))return;const sc=h.parentElement;sc.classList.toggle('open');colSet(sc.dataset.colk,sc.classList.contains('open'))});
 D.addEventListener('toggle',e=>{const d=e.target;if(!d.classList||!d.classList.contains('scrsec'))return;colSet('__script',d.open)},true)})();
// ---------- شريط ملخص سريع أول الصفحة ----------
function sumBar(p){const s=secCur(p);const ok=(o,t)=>{if(!s)return true;const k=secOf(o,t);return !k||k===s};
 const ex=(p.examples||[]).filter(x=>ok(x,x.unit)).map(exNums),inv=(p.inventory||[]).filter(u=>ok(u,u.type)&&+u.price>0);
 const prs=[...ex.map(n=>n.pr),...inv.map(u=>+u.price)].filter(v=>v>0),dns=ex.map(n=>n.dn).filter(v=>v>0),mos=ex.map(n=>n.mo).filter(v=>v>0);
 let pp=null;if(s){const m=secSummary(p,s);pp=m.pp}else if(p.ppm&&p.ppm.min>0)pp=[p.ppm.min,p.ppm.max||p.ppm.min];else{const a=[...ex.map(n=>n.ppm),...inv.filter(u=>+u.area>0).map(u=>u.price/u.area)].filter(v=>v>0);if(a.length)pp=[Math.min(...a),Math.max(...a)]}
 const PL=(p.plans||[]).filter(x=>x.freq!=='cash'&&x.years>0&&ok(x,[x.label,x.note].join(' ')));const dpct=PL.length?Math.min(...PL.map(x=>x.down||0)):null,yrs=PL.length?Math.max(...PL.map(x=>x.years||0)):null;
 const dl=(typeof scrPart==='function'?scrPart(p.delivery,s):p.delivery)||'';
 const it=(l,v,c='')=>v?`<span class="${c}"><i>${l}</i><b>${v}</b></span>`:'';
 const wn=(p.warnings||[]).length;
 return `<div class="sumbar">${it('📐 سعر المتر',pp?fmt(pp[0])+(pp[1]-pp[0]>500?' – '+fmt(pp[1]):''):'')}${it('💰 أقل سعر',prs.length?fmtM(Math.min(...prs)):'')}${it('💳 أقل مقدم',dns.length?fmt(Math.min(...dns)):dpct!=null?'من '+Math.round(dpct*1000)/10+'%':'')}${it('📅 أقل قسط',mos.length?fmt(Math.min(...mos))+' شهري':'')}${it('⏳ التقسيط',yrs?'لحد '+yrs+' سنين':'')}${it('🔑 التسليم',esc(String(dl).slice(0,40)))}${it('📍 المنطقة',esc(areaName(p.area)))}${it('🏗 الحالة',esc(String(p.status||'').slice(0,30)))}${wn?`<span class="warnchip internal" data-goto-warn="1"><i>⚠ ملاحظات</i><b>${wn} للتأكد</b></span>`:''}</div>`}
