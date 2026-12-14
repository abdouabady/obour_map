// 34-price-dates.js — جنب كل سعر: الرسالة اتبعتت على واتساب بتاريخ كام (عشان تعرف السعر جديد ولا قديم)
// التاريخ من u.date (تاريخ رسالة الجروب). أخضر ≤ 7 أيام · أصفر ≤ 30 يوم · أحمر أقدم من شهر
(function(){
 const Y=String(new Date().getFullYear());
 window.pdAge=function(d){const m=String(d||'').match(/^(\d{4})-(\d{2})-(\d{2})/);if(!m)return null;const t=new Date(+m[1],+m[2]-1,+m[3]);const n=new Date();n.setHours(0,0,0,0);return Math.round((n-t)/864e5)};
 window.pdFmt=function(d){const m=String(d||'').match(/^(\d{4})-(\d{2})-(\d{2})/);return m?(+m[3])+'/'+(+m[2])+(m[1]!==Y?'/'+m[1]:''):String(d||'')};
 window.pdRel=function(a){return a==null?'':a<=0?'النهارده':a===1?'امبارح':a===2?'من يومين':a<=10?'من '+a+' أيام':'من '+a+' يوم'};
 window.pdTag=function(d,none){
  if(!d)return none?'<small class="pdt pd-none" title="الرسالة اللي فيها السعر ده ملهاش تاريخ متسجل">📅 تاريخ السعر مش متسجل</small>':'';
  const a=pdAge(d);const c=a==null?'pd-none':a<=7?'pd-new':a<=30?'pd-mid':'pd-old';
  return `<small class="pdt ${c}" title="تاريخ رسالة السعر على واتساب">📅 واتساب ${esc(pdFmt(d))}${a!=null?' · '+pdRel(a):''}</small>`};
 const dateOf=a=>a?(a.date||(a.ref&&a.ref.date)||''):'';

 // 1) كروت الشقق: التاريخ تحت السعر على طول (بدل التاج الصغير اللي فوق)
 if(typeof aptCard==='function'){const o=aptCard;aptCard=window.aptCard=function(p,a){let h=o(p,a);
  h=h.replace(/<i class="apt-t dt">[^<]*<\/i>/,'');
  return h.replace(/(<small>(?:السعر|يبدأ من|متوسط السعر)<\/small><b>[^<]*<\/b>)/,'$1'+pdTag(dateOf(a),true))}}

 // 2) جدول «الوحدات المتاحة بالكود» و«الأحسن»: التاريخ يبقى مقروء وملوّن
 function fixTables(root){(root||document).querySelectorAll('.uptbl td').forEach(td=>{if(td.dataset.pd)return;const t=td.textContent.trim();if(/^\d{4}-\d{2}-\d{2}$/.test(t)){td.dataset.pd=1;td.innerHTML=pdTag(t)}});
  (root||document).querySelectorAll('.bc-k').forEach(el=>{if(el.dataset.pd)return;el.dataset.pd=1;const m=el.innerHTML.match(/ · (\d{4}-\d{2}-\d{2})(?=<|$)/);if(m)el.innerHTML=el.innerHTML.replace(m[0],' '+pdTag(m[1]))})}
 new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1&&(n.querySelector&&(n.querySelector('.uptbl td,.bc-k')||n.matches('.uptbl,.bc,.bc-k'))))fixTables(n.matches&&n.matches('td,.bc-k')?n.parentNode:n)}).observe(document.body,{childList:true,subtree:true});
 setTimeout(()=>fixTables(),500);

 // 3) كارت الوحدة: التاريخ على الشاشة + سطر «السعر بتاريخ» في الكلام المنسوخ
 if(typeof ucOpen==='function'){const o=ucOpen;ucOpen=window.ucOpen=function(k){o(k);const M=document.getElementById('ucard');if(!M||!M._d)return;const s=M.querySelector('.uc-k span:nth-child(2)');if(s&&!s.querySelector('.pdt'))s.insertAdjacentHTML('beforeend',pdTag(dateOf(M._d.a),true))}}
 if(typeof ucText==='function'){const o=ucText;ucText=window.ucText=function(d){const t=o(d);const dt=dateOf(d&&d.a);if(!dt||/السعر بتاريخ/.test(t))return t;const L=t.split('\n');const i=L.findIndex(l=>l.startsWith('💰'));L.splice(i>=0?i+1:L.length,0,'🗓 السعر بتاريخ '+pdFmt(dt));return L.join('\n')}}

 // 4) عرض السعر: تاريخ السعر جنب خانة السعر (على الشاشة بس – مش في الكلام اللي بيتبعت للعميل)
 let QD={d:'',p:''};
 function qBadge(){const el=document.getElementById('qPrice');if(!el)return;let b=document.getElementById('qPd');if(!b){b=document.createElement('div');b.id='qPd';el.insertAdjacentElement('afterend',b)}
  b.innerHTML=QD.d&&String(el.value).replace(/\D/g,'')===String(QD.p).replace(/\D/g,'')?pdTag(QD.d):''}
 if(typeof qUnitChange==='function'){const o=qUnitChange;qUnitChange=window.qUnitChange=function(){const p=DB.projects.find(x=>x.id===$('#qProj').value)||{};const u=(p.inventory||[])[+$('#qUnit').value];QD=u?{d:u.date||'',p:String(u.price||'')}:{d:'',p:''};o.apply(this,arguments);qBadge()}
  const s=document.getElementById('qUnit');if(s)s.onchange=qUnitChange}
 if(typeof qCalc==='function'){const o=qCalc;qCalc=window.qCalc=function(){const r=o.apply(this,arguments);qBadge();return r};const b=document.getElementById('qCalc');if(b)b.onclick=qCalc}
 document.addEventListener('input',e=>{if(e.target&&e.target.id==='qPrice')qBadge()});

 const css=document.createElement('style');
 css.textContent='.pdt{display:inline-block;margin:3px 0 0;font-size:11px;font-weight:600;padding:1px 7px;border-radius:9px;white-space:nowrap;line-height:1.6}.apt-k .pdt,.uc-k .pdt{display:block;width:max-content;max-width:100%}.pd-new{background:#dcfce7;color:#166534}.pd-mid{background:#fef3c7;color:#92400e}.pd-old{background:#fee2e2;color:#b91c1c}.pd-none{background:#f1f5f9;color:#64748b}#qPd{margin-top:3px}.bc-k .pdt{margin-inline-start:4px}';
 document.head.appendChild(css);
})();
