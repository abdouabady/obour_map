// ===== 🗺 الماستر بلان (قسم واضح في كل مشروع) + 📊 دراسة السوق (يوليو 2026) =====
// ملف من ملفات أطلس المشاريع – بيتحمل بعد 27-apartments.js
// الماستر بلان: أي صورة اسمها أو وصفها فيه masterplan/ماستر. لو مفيش، القسم بيقول كده صراحة.
// دراسة السوق: البيانات في p.study (من دراسة 11Pillars – يوليو 2026) – مرجع قديم، مش بديل لأسعار الجروبات.

const mpIs=i=>i&&i.src&&/master|ماستر/i.test(String(i.src)+' '+(i.caption||''));
function mpHtml(p){const M=(p.images||[]).filter(mpIs);
 if(!M.length)return `<div class="sec mpsec"><h3>🗺 الماستر بلان</h3><p class="muted mp-none">مفيش ماستر بلان متسجل للمشروع ده لسه – لو جالك في الجروب ابعتهولي.</p></div>`;
 const img=i=>String(i.src).startsWith('idb:')?`<img loading="lazy" decoding="async" data-idb="${esc(i.src.slice(4))}" alt="">`:`<img loading="lazy" decoding="async" src="${esc(i.src)}" alt="" loading="lazy">`;
 return `<div class="sec mpsec"><h3>🗺 الماستر بلان${M.length>1?` <small class="muted">(${M.length})</small>`:''}</h3>
  <div class="mp-main" data-mpi="0">${img(M[0])}<span class="mp-zoom">🔍 كبّر</span></div><div class="mp-cap">${esc(M[0].caption||'')}</div>
  ${M.length>1?`<div class="mp-th">${M.map((i,k)=>`<div class="${k?'':'on'}" data-mpt="${k}" title="${esc(i.caption||'')}">${img(i)}</div>`).join('')}</div>`:''}</div>`}

function stHtml(p){const S=p.study;if(!S)return '';const row=(k,v)=>v?`<tr><th>${k}</th><td>${esc(Array.isArray(v)?v.join(' · '):v)}</td></tr>`:'';
 let ch='';if(S.ppm&&p.ppm&&p.ppm.date&&p.ppm.date>'2026-08'){const a=(p.ppm.min/S.ppm[0]-1)*100,b=(p.ppm.max/S.ppm[1]-1)*100;const f=x=>(x>0?'+':'')+x.toFixed(0)+'%';
  ch=`<div class="st-ch">📈 سعر المتر من يوليو لـ${esc(p.ppm.date)}: البداية ${fmt(S.ppm[0])} ← ${fmt(p.ppm.min)} (<b>${f(a)}</b>) · الأعلى ${fmt(S.ppm[1])} ← ${fmt(p.ppm.max)} (<b>${f(b)}</b>)</div>`}
 return `<div class="sec stsec"><h3>📊 دراسة السوق – يوليو 2026</h3><p class="muted st-src">من ${esc(S.src||'دراسة سوق')} – أرقامها عمرها شهور، استخدمها كمرجع ومتقولش أسعارها لعميل من غير ما تتأكد.</p>${ch}
 <div class="scroll"><table class="uptbl st-t">${row('الشركة في الدراسة',S.company)}${row('الاسم في الدراسة',S.name)}${row('مساحة الأرض',S.land)}${row('عدد العماير',S.buildings)}${row('نسبة المباني',S.ratio)}${row('الأدوار',S.floors)}${row('الشقق في الدور',S.perFloor)}${row('الخدمات',S.services)}${row('تفاصيل',S.extra)}${row('التشطيب',S.finish)}${row('الاستشاري',S.consult)}${row('الإدارة والتشغيل',S.fm)}${row('الاستلام',S.delivery)}${row('وديعة الصيانة',S.maint)}${row('الجراج',S.parking)}${row('المساحات',S.areas)}${S.ppm?row(S.ppmNote||'سعر المتر (يوليو)',fmt(S.ppm[0])+' – '+fmt(S.ppm[1])):''}${row('أنظمة السداد (يوليو)',S.plans)}${row('⚖️ الأوراق',S.papers)}${row('ملاحظات',S.notes)}${S.loc?`<tr><th>لوكيشن الدراسة</th><td><a href="${esc(S.loc)}" target="_blank" rel="noopener">افتح على جوجل ماب</a></td></tr>`:''}</table></div></div>`}

(function(){const D=$('#detail');D.addEventListener('click',e=>{const t=e.target.closest('.mpsec [data-mpt]');const p=DB.projects.find(x=>x.id===sel)||D._upP;
 if(t&&p){const M=(p.images||[]).filter(mpIs);const i=M[+t.dataset.mpt];if(!i)return;const box=t.closest('.mpsec');const mi=box.querySelector('.mp-main img');if(mi){if(String(i.src).startsWith('idb:')){mi.removeAttribute('src');mi.dataset.idb=i.src.slice(4);resolveImgs(box)}else mi.src=i.src}
  box.querySelector('.mp-cap').textContent=i.caption||'';box.querySelectorAll('[data-mpt]').forEach(x=>x.classList.toggle('on',x===t));return}
 const m=e.target.closest('.mpsec .mp-main');if(m){const img=m.querySelector('img');if(!img||!img.src)return;const lb=$('#lbImg');lb.src=img.src;lb.classList.remove('big');$('#lb').style.display='block'}})})();
if(typeof COL_DEF_OPEN!=='undefined')COL_DEF_OPEN.add('🗺 الماستر بلان');
