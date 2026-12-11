// ===== أنظمة السداد: اختار الوحدة والأنظمة تتحسب عليها على طول + الشهور بالسنين =====
// ملف من ملفات أطلس المشاريع – بيتحمل بعد 23-views.js
// بيغيّر plRef (الوحدة اللي الكروت بتتحسب عليها) وبيزوّد قايمة اختيار الوحدة في قسم «🗓 أنظمة السداد».
// زرار «💰 استخدمه في عرض سعر» بيستخدم plRef، فبياخد الوحدة المختارة كمان.

var plUnit={};// id المشروع ← مفتاح الوحدة المختارة

// عدد الشهور بالسنين: 84 ← 7 سنين · 30 ← سنتين ونص · 18 ← سنة و6 شهور
function mYears(n){n=Math.round(+n||0);if(!n)return '';const y=Math.floor(n/12),m=n%12;
 const yt=y===1?'سنة':y===2?'سنتين':y>=3&&y<=10?y+' سنين':y+' سنة';const mt=m===1?'شهر':m===2?'شهرين':m+' شهور';
 if(!y)return mt;if(!m)return yt;if(m===6)return yt+' ونص';return yt+' و'+mt}
const mFull=n=>{n=Math.round(+n||0);return n?`${n} شهر = ${mYears(n)}`:''};

// كل الوحدات اللي ليها مساحة وسعر في القسم المفتوح (المتاح بالكود + التايبات + أمثلة الأسعار + أسعار الوحدات)
function plUnits(p){const R=[],seen=new Set();const add=(o)=>{if(!(o.area>0&&o.price>0))return;const k=Math.round(o.area)+'|'+Math.round(o.price);if(seen.has(k))return;seen.add(k);o.key=k;R.push(o)};
 upGroups(p).forEach(G=>upNums(G).forEach(r=>add({area:r.area,price:r.price,u:r.u,lbl:(r.u&&(r.u.sub||r.u.type))||G.name,code:r.u&&r.u.code,src:r.u?'متاح':'أسعار التايب'})));
 (p.examples||[]).forEach(x=>{if(!inSec(p,x,x.unit))return;const n=exNums(x);if(n.pr&&n.ar)add({area:n.ar,price:n.pr,lbl:x.unit||'مثال سعر',src:'مثال سعر',disc:/خصم/.test(String(x.price||''))})});
 if(typeof pePriceTok==='function')(p.units||[]).forEach(u=>{if(!inSec(p,u,u.type)||peIsPpmTxt(u.price))return;const tk=pePriceTok(u.price,100000),a=peAreaOf(u.area);if(tk&&a)add({area:a,price:tk.v,lbl:u.type||'وحدة',src:'أسعار الوحدات'})});
 return R.sort((a,b)=>a.price-b.price||a.area-b.area)}

// الوحدة اللي الأنظمة بتتحسب عليها: المختارة، وإلا أرخص وحدة في التايب المفتوح، وإلا أرخص وحدة خالص
(function(){const _ref=plRef;plRef=function(p){const k=plUnit[p.id];if(k){const o=plUnits(p).find(x=>x.key===k);if(o)return {r:{area:o.area,price:o.price,u:o.u},type:'',pick:o}}
 const r=_ref(p);if(r)return r;const L=plUnits(p);return L.length?{r:{area:L[0].area,price:L[0].price,u:L[0].u},type:''}:null}})();

(function(){const _pl=plHtml;plHtml=function(p){let h=_pl(p);if(!h)return h;const L=plUnits(p);
 // عدد الأشهر = كام سنة، والدفعات الإضافية بالسنين
 h=h.replace(/<span>عدد الأشهر<\/span><b>(\d+)<\/b>/g,(m,n)=>`<span>عدد الأشهر</span><b>${mFull(n)}</b>`);
 h=h.replace(/(\d+(?:\.\d+)?)% بعد (\d+) شهر/g,(m,pc,mo)=>`${pc}% بعد ${mo} شهر (${mYears(mo)})`);
 if(L.length){const ref=plRef(p),cur=ref&&ref.pick?ref.pick.key:'';
  const opts=`<option value="">${ref&&!ref.pick?'تلقائي – أرخص وحدة ('+ref.r.area+' م² · '+fmt(ref.r.price)+')':'تلقائي – أرخص وحدة'}</option>`+L.map(o=>`<option value="${o.key}" ${o.key===cur?'selected':''}>${esc(o.lbl)} · ${fmt(o.area)} م² · ${fmt(o.price)}${o.code?' · '+esc(o.code):''}${o.disc?' (بعد خصم)':''}</option>`).join('');
  const pick=`<div class="plpick"><label for="plUnitSel">🏠 احسب الأنظمة على وحدة:</label><select id="plUnitSel">${opts}</select></div>`+(ref&&ref.pick&&ref.pick.disc?`<p class="plwarn">⚠️ السعر ده بعد خصم، فالأنظمة اللي فيها خصم هتتحسب بخصم تاني وتطلع أقل من الحقيقي. اختار نفس الوحدة بسعرها قبل الخصم لو موجودة.</p>`:'');
  h=h.replace(/(<h3>🗓 أنظمة السداد<\/h3>)(<p class="muted"[^>]*>[\s\S]*?<\/p>)?/,(m,h3,pp)=>h3+pick+(pp?pp.replace(/المثال في كل كارت محسوب على [^:]*:/,ref&&ref.pick?'الأنظمة محسوبة على الوحدة دي:':'$&'):''))}
 return h}})();

// تغيير الوحدة ← الكروت تتحسب تاني على طول
$('#detail').addEventListener('change',e=>{const s=e.target.closest('#plUnitSel');if(!s)return;const D=$('#detail'),p=D._upP;if(!p)return;plUnit[p.id]=s.value||'';
 const ps=D.querySelector('.plsec');if(ps){const n=document.createElement('div');n.innerHTML=plHtml(p);const nw=n.firstElementChild;ps.replaceWith(nw);if(typeof colApply==='function')colApply(D,p);const ns=nw.querySelector('#plUnitSel');if(ns)ns.focus()}});

// «💰 استخدمه في عرض سعر»: لو الوحدة المختارة مش وحدة متاحة بالكود، نحط سعرها ومساحتها بالظبط في عرض السعر
$('#detail').addEventListener('click',e=>{if(!e.target.closest('.plsec [data-pq]'))return;const p=$('#detail')._upP;if(!p)return;const ref=plRef(p);if(!ref||!ref.pick||ref.pick.u)return;const o=ref.pick;
 setTimeout(()=>{const set=(id,v)=>{const el=$('#'+id);if(el)el.value=v};set('qType',o.lbl);set('qArea',String(o.area));set('qPrice',String(Math.round(o.price)));set('qPpm',String(Math.round(o.price/o.area)));if(typeof qCalc==='function')qCalc()},80)});
