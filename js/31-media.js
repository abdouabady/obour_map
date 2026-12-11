// ===== 🗺 الماستر بلان صورة رئيسية + 📐 كل شقة برسمتها =====
// ملف من ملفات أطلس المشاريع – بيتحمل بعد 30-fresh.js
// 1) الصورة الرئيسية للمشروع (خلفية رأس الصفحة): الصورة اللي عليها main:true، وبعدين الماستر بلان، وبعدين منظور علوي، وبعدين أي رندر.
// 2) رسمة الشقة في كارت «الشقق والأسعار»: الرسمة المربوطة بالوحدة (plan) لو موجودة، وإلا بتختار بذكاء:
//    الكود ← نفس المساحة + نفس الجاردن/الأرضي ← نفس المساحة. مابتختارش ماستر بلان ولا فلاير عام كرسمة شقة.
function mainScore(i){const t=(String(i.src)+' '+(i.caption||'')).toLowerCase();
 if(i.main)return -1;if(/masterplan|master ?plan|ماستر/.test(t)&&!/مسقط|unit|plan-wr|img-plan-\d/.test(t))return 0;
 if(/aerial|منظور علوي|bird/.test(t))return 1;if(/render|رندر|منظور|lagoon|front|gate/.test(t))return 2;
 if(/plan|flyer|offer|logo|hotline|مسقط|عرض|بوستر|price|سعر/.test(t))return 5;return 3}
function mainImg(p){const ok=(p.images||[]).filter(i=>i&&i.src&&!/location\.(jpg|png)$/i.test(i.src)&&!String(i.src).startsWith('idb:'));
 return ok.slice().sort((a,b)=>mainScore(a)-mainScore(b))[0]||null}
if(typeof heroize==='function'){heroize=function(p){const h=document.querySelector('#detail .dhead');if(!h||!p)return;h.classList.remove('hero');h.style.backgroundImage='';
 if(!document.body.classList.contains('t-m'))return;const im=mainImg(p);if(!im)return;
 h.classList.add('hero');h.style.backgroundImage=`linear-gradient(180deg,rgba(7,13,26,.55) 0%,rgba(7,13,26,.25) 45%,rgba(7,13,26,.85) 100%),url("${String(im.src).replace(/"/g,'%22')}")`}}

// ---------- رسمة الشقة ----------
function unitPlanImg(p,a){const IM=(p.images||[]).filter(i=>i&&i.src&&!/location\.(jpg|png)$/i.test(i.src));if(!IM.length)return null;
 const u=a.ref||{};
 if(u.plan){const hit=IM.find(i=>i.src===u.plan);if(hit)return hit}
 const txt=i=>(String(i.src)+' '+(i.caption||'')).toLowerCase();
 const isMaster=i=>/masterplan|master ?plan|ماستر/.test(txt(i))&&!/مسقط|plan-wr/.test(txt(i));
 const isPlan=i=>!isMaster(i)&&/plan|مسقط|layout|floor|رسمة/.test(txt(i));
 const ar=a.area?Math.round(a.area):0;const hasN=(i,n)=>n&&new RegExp('(^|[^\\d])'+n+'([^\\d]|$)').test(txt(i));
 const code=String(a.code||u.code||'').toLowerCase().replace(/\s+/g,'');
 if(code.length>=3){const c=IM.filter(i=>!isMaster(i)&&txt(i).replace(/\s+/g,'').includes(code));if(c.length)return c.sort((x,y)=>(isPlan(y)?1:0)-(isPlan(x)?1:0))[0]}
 if(!ar)return null;
 const gard=+(a.garden||u.garden||0)||0;const ground=gard>0||/أرضي|ground|جاردن|garden/i.test(String(a.lbl||'')+' '+String(u.floor||''));
 const C=IM.filter(i=>!isMaster(i)&&hasN(i,ar)&&(isPlan(i)||/م²|sqm|m2|flyer|unit|type/.test(txt(i))));if(!C.length)return null;
 const sc=i=>{const t=txt(i);let s=0;if(isPlan(i))s+=4;const gi=/جاردن|garden|أرضي|ground|-g\d/.test(t);
  if(ground&&gi)s+=3;if(!ground&&!gi)s+=2;if(ground&&!gi)s-=2;if(!ground&&gi)s-=3;if(gard&&hasN(i,gard))s+=3;return s};
 return C.sort((x,y)=>sc(y)-sc(x))[0]}
if(typeof aptImg==='function'){aptImg=function(p,a){return unitPlanImg(p,a)}}
