// ===== اسكربت المشروع (رسالة تسويقية جاهزة للعميل) =====
// ملف من ملفات أطلس مشاريع العبور – بيتحمل بالترتيب من index.html (كل الملفات بتشارك نفس المتغيرات)
// p.script = الاسكربت المحفوظ (بيتحدث من رسايل الجروبات). لو مش موجود بيتعمل تلقائي من بيانات المشروع.
var SCR_BAD=/عمول|كوميشن|commission|سيلز|بروكر|broker|بحث السوق|يتأكد|محتاج تأكيد|غلط|⚠|تضارب|internal/i;
function scrClean(t){return String(t==null?'':t).replace(/\((?:[^()]*?)(?:بحث السوق|من بروكر|بروكر|تقريبي|رسالة|جروب|يتأكد)[^()]*\)/g,'').replace(/\s{2,}/g,' ').trim()}
function scrSent(t){return scrClean(t).split(/(?<=[.!؟])\s+/).filter(x=>x&&!SCR_BAD.test(x)&&!/جروب|رسالة|مثال من|واتساب/.test(x)).join(' ')}
function scrOk(t){t=scrClean(t);return t&&!SCR_BAD.test(t)?t:''}
function scrNum(n){return Math.round(n).toLocaleString('en-US')}
function scrEmoji(t){const R=[[/بيسين|pool|حمام سباحة|لاجون|lagoon/i,'🏊'],[/جيم|gym|نادي|club|كلوب/i,'🏋️'],[/بادل|padel|ملاعب|تنس|كورة/i,'🎾'],[/أطفال|اطفال|kids/i,'👶'],[/مول|mall|تجاري|محلات|strip/i,'🛍️'],[/أمن|امن|security|كاميرات|بوابات/i,'🛡️'],[/سمارت|smart|ذكي/i,'🤖'],[/جاردن|حدائق|خضر|green|landscape|لاندسكيب/i,'🌿'],[/مسجد|mosque/i,'🕌'],[/طبي|عياد|مستشفى|clinic/i,'🏥'],[/مدرس|school|حضانة|nursery/i,'🎓'],[/استشاري|consult|تصميم|مهندس/i,'🏗️'],[/إدارة|ادارة|تشغيل|management|facility/i,'🛠️'],[/شواحن|كهرب|charger/i,'⚡'],[/جراج|garage|باركينج|parking/i,'🚗'],[/فندق|hotel/i,'🏨'],[/كافيه|مطاعم|cafe|restaurant|food/i,'☕'],[/مشي|جري|jogging|bike|دراج/i,'🚶']];const h=R.find(([r])=>r.test(t));return h?h[1]:'✅'}
function scrPlans(p){const okS=x=>typeof inSec!=='function'||inSec(p,x,[x.label,x.note].join(' '));const PL=(p.plans||[]).filter(x=>x.freq!=='cash'&&x.years>0&&okS(x));if(!PL.length)return [];
 const minD=Math.min(...PL.map(x=>x.down||0)),maxY=Math.max(...PL.map(x=>x.years||0)),maxDisc=Math.max(0,...PL.map(x=>x.discount||0)),cashD=Math.max(0,...(p.plans||[]).filter(x=>x.freq==='cash'&&okS(x)).map(x=>x.discount||0));
 const o=[`💳 مقدم يبدأ من ${Math.round(minD*1000)/10}% وتقسيط لحد ${maxY} ${maxY>2&&maxY<11?'سنين':'سنة'}`];if(maxDisc>0)o.push(`🎯 خصومات تصل لحد ${Math.round(maxDisc*1000)/10}% على أنظمة التقسيط`);if(cashD>0)o.push(`💵 خصم الكاش لحد ${Math.round(cashD*1000)/10}%`);return o}
function scriptGen(p){if(!p)return '';const L=[];const dev=String((typeof devName==='function'?devName(p.developer):p.developer)||'').replace(/\s*\([^)]*\)/g,'').trim();const T=String(p.type||'');
 const isCom=/تجاري|مول|إداري|اداري|طبي/.test(T)&&!/سكني|فيلا|شقق/.test(T);
 L.push(`✨ ${p.name_en?String(p.name_en).toUpperCase():p.name_ar}${p.name_en?' | '+p.name_ar:''}${dev?' – من '+dev:''}`,'');
 const sc=scrSec(p);const kind=sc==='c'?'مشروع تجاري إداري طبي':sc==='r'?(/فيلا|فيلات/.test(T)?'كمبوند فيلات':'كمبوند سكني متكامل'):isCom?'مشروع تجاري إداري طبي':/فيلا|فيلات/.test(T)?'كمبوند فيلات':/سكني/.test(T)&&/تجاري/.test(T)?'مشروع سكني وتجاري متكامل':'كمبوند سكني متكامل';
 L.push(`${kind} في ${areaName(p.area)}`);
 const ds=scrOk(p.district)||scrOk(p.location&&p.location.desc);if(ds)L.push(`📍 ${ds}`);
 const st=scrOk(p.status);if(/استلام|جاهز|فوري|متسلم/.test(st))L.push('🔑 '+st);
 const br=scrSent(scrPart(p.brief,sc));if(br){L.push('');L.push(br)}
 const land=scrOk(scrPart(p.land,sc));if(land){L.push('');L.push(`🏡 ${land}`)}
 const HL=(p.highlights||[]).map(h=>scrPart(h,sc)).map(scrOk).filter(Boolean);if(HL.length){L.push('');HL.slice(0,10).forEach(h=>L.push(`${scrEmoji(h)} ${h}`))}
 const U=(p.units||[]).filter(u=>typeof inSec!=='function'||inSec(p,u,u.type)).map(u=>{const t=scrOk(u.type);if(!t)return '';const a=scrOk(u.area),pr=scrOk(u.price);if(!a&&!pr)return '';return `▪️ ${t}${a?' – '+a:''}${pr?' – '+pr:''}`}).filter(Boolean);
 if(U.length){L.push('');L.push('🏠 الوحدات المتاحة');U.slice(0,8).forEach(u=>L.push(u))}
 const dl=scrOk(scrPart(p.delivery,sc));if(dl)L.push(`⏳ الاستلام: ${dl}`);
 const money=[];const smm=(sc&&typeof secSummary==='function')?secSummary(p,sc):null;if(smm&&smm.pp)money.push(`💰 سعر المتر يبدأ من حوالي ${scrNum(Math.round(smm.pp[0]/100)*100)} جنيه`);else if(!sc&&p.ppm&&p.ppm.min>0)money.push(`💰 سعر المتر يبدأ من ${scrNum(p.ppm.min)} جنيه`);money.push(...scrPlans(p));
 const today_=(typeof today!=='undefined'?today:new Date().toISOString().slice(0,10));
 (p.offers||[]).filter(o=>(!o.until||o.until>=today_)&&(typeof inSec!=='function'||inSec(p,o,o.text))).map(o=>scrOk(o.text)).filter(Boolean).slice(0,2).forEach(o=>money.push(`🎁 ${o}`));
 const mt=scrOk(scrPart(p.maintenance,sc));if(mt)money.push(`🛠️ الصيانة: ${mt}`);
 if(money.length){L.push('');money.forEach(m=>L.push(m))}
 L.push('','📲 القرار بدري = سعر أقل + اختيار أحسن');if(dev)L.push(dev.toUpperCase());
 return L.join('\n').replace(/\n{3,}/g,'\n\n')}
// المشاريع المختلطة: script_r للسكني و script_c للتجاري (كل قسم كأنه مشروع لوحده)
function scrPart(t,sc){t=String(t||'');if(!sc||typeof secOf!=='function')return t;const oth=sc==='r'?/تجاري|District|مول|محل|إداري|طبي|عياد|صيدل/i:/سكني|Residence|كمبوند|شقق|غرف/i;return t.split(/\s*(?:·|—|؛|(?<![\s(]\S)\.\s)\s*/).filter(x=>x&&!(oth.test(x)&&!(sc==='r'?/سكني|Residence/i:/تجاري|District/i).test(x))).join(' · ')}
function scrSec(p){return (typeof secCur==='function')?secCur(p):''}
function scrKey(p){const s=scrSec(p);return s?'script_'+s:'script'}
function scrOwn(p){const s=scrSec(p);const v=s?(p['script_'+s]||(s==='r'&&!p.script_c?p.script:'')):p.script;return v&&String(v).trim()?String(v):''}
function scrDate(p){const s=scrSec(p);return s?(p['script_'+s+'_date']||(s==='r'?p.script_date:'')):p.script_date}
function scriptOf(p){return scrOwn(p)||scriptGen(p)}
function scriptHtml(p){const own=!!scrOwn(p);const sc=scrSec(p);const txt=scriptOf(p);if(!txt)return '';
 return `<details class="sec scrsec"><summary><h3>📜 اسكربت ${sc==='r'?'السكني':sc==='c'?'التجاري':'المشروع'}</h3><small class="muted">${own?'محفوظ'+(scrDate(p)?' · آخر تحديث '+esc(scrDate(p)):''):'تلقائي من بيانات '+(sc?'القسم ده':'المشروع')}</small><span class="scrq"><button class="light" data-scr="copy">📋 نسخ</button><button class="light" data-scr="wa">📲 واتساب</button></span></summary>
 <div class="scrtxt" id="scrTxt">${esc(txt)}</div>
 <div class="scrbtns">${own?'<button class="light" data-scr="auto">🔄 شوف النسخة التلقائية</button>':''}${edit?'<button class="light internal" data-scr="edit">✎ تعديل الاسكربت</button>':''}</div>
 <div id="scrEd" style="display:none"><textarea id="scrTa" rows="18" style="width:100%;font:inherit;direction:rtl"></textarea><div class="scrbtns"><button class="on" data-scr="save">💾 حفظ الاسكربت</button><button class="light" data-scr="gen">🔄 املاه من البيانات</button><button class="light" data-scr="clear">🗑 امسح (يرجع تلقائي)</button><button class="light" data-scr="cancel">إلغاء</button></div></div></details>`}
function scriptBind(p){const D=$('#detail');D._scrP=p;if(D._scrBound)return;D._scrBound=true;
 D.addEventListener('click',e=>{const b=e.target.closest('[data-scr]');if(!b||!D.contains(b))return;if(b.closest('summary'))e.preventDefault();const p=D._scrP;const a=b.dataset.scr;const box=$('#scrTxt');
  if(a==='copy'){const t=box.textContent;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('اتنسخ الاسكربت')).catch(()=>{const ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();toast('اتنسخ الاسكربت')})}
  else if(a==='wa'){waOpen(box.textContent,'')}
  else if(a==='auto'){const sh=b.dataset.on!=='1';b.dataset.on=sh?'1':'';box.textContent=sh?scriptGen(p):scriptOf(p);b.textContent=sh?'↩ رجّع المحفوظ':'🔄 شوف النسخة التلقائية'}
  else if(a==='edit'){$('#scrTa').value=scriptOf(p);$('#scrEd').style.display='block'}
  else if(a==='gen'){$('#scrTa').value=scriptGen(p)}
  else if(a==='cancel'){$('#scrEd').style.display='none'}
  else if(a==='save'||a==='clear'){if(a==='clear'&&!confirm('تمسح الاسكربت المحفوظ ويرجع يتعمل تلقائي من البيانات؟'))return;const v=a==='save'?$('#scrTa').value.trim():'';const k=scrKey(p);if(k==='script_r'&&p.script&&!p.script_r){delete p.script;delete p.script_date}if(v){p[k]=v;p[k+'_date']=today}else{delete p[k];delete p[k+'_date'];if(k==='script_r'){delete p.script;delete p.script_date}}p._localEdit=1;p.updated=today;save();openProject(p.id,null);toast(v?'اتحفظ الاسكربت':'رجع تلقائي')}})}
