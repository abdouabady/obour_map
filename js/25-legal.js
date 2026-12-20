// 25-legal.js — علامة «ورق الأرض» جنب اسم كل مشروع (في القايمة وصفحة المشروع)
// البيانات في p.legal = {status, note, date}
// status: decree_lic (قرار وزاري + رخصة) | decree (قرار وزاري) | owned_reg (الأرض ملك المطور بعقد مسجل) | minutes (محضر استلام/عقد ابتدائي) | none (لسه مفيش قرار) | asked (اتسأل ومفيش رد مكتوب)
(function(){
 const LG={
  decree_lic:{t:'قرار وزاري + رخصة ✓',c:'lg-ok',i:'📜'},
  decree:{t:'قرار وزاري ✓',c:'lg-ok',i:'📜'},
  owned_reg:{t:'أرض ملك – عقد مسجل',c:'lg-ok',i:'🏷️'},
  minutes:{t:'محضر استلام',c:'lg-mid',i:'📄'},
  excavation:{t:'تصريح حفر',c:'lg-mid',i:'🚜'},
  none:{t:'قرار وزاري: لسه',c:'lg-no',i:'⛔'},
  asked:{t:'ورق الأرض: مستني رد',c:'lg-unk',i:'❔'}
 };
 window.LEGAL_STATES=LG;
 window.legalBadge=function(p,full){
  const L=p&&p.legal;if(!L||!LG[L.status])return full?'<span class="tag lg lg-unk" title="حالة ورق الأرض مش متسجلة">ورق الأرض ؟</span>':'';
  const s=LG[L.status];const tip=[s.t,L.note,L.date?('آخر تأكيد '+L.date):''].filter(Boolean).join(' · ');
  return `<span class="tag lg ${s.c}" title="${esc(tip)}">${s.i} ${esc(s.t)}</span>`;
 };
 const css=document.createElement('style');
 css.textContent='.tag.lg{font-size:10.5px;white-space:nowrap}.lg-ok{background:#dcfce7;color:#166534}.lg-mid{background:#fef3c7;color:#92400e}.lg-no{background:#fee2e2;color:#b91c1c}.lg-unk{background:#f1f5f9;color:#64748b}.lgline{margin:6px 0 0;font-size:13px;color:#475569}';
 document.head.appendChild(css);
 // القايمة: نضيف العلامة بعد اسم المشروع في كل كارت
 const _dl=window.drawList;
 if(typeof _dl==='function'){window.drawList=function(){const r=_dl.apply(this,arguments);try{document.querySelectorAll('#list .card[data-id]').forEach(c=>{const p=DB.projects.find(x=>x.id===c.dataset.id);const b=c.querySelector('b');if(p&&b&&!b.querySelector('.lg'))b.insertAdjacentHTML('beforeend',legalBadge(p))})}catch(e){}return r}}
 // صفحة المشروع: العلامة جنب الاسم + سطر التفاصيل تحته (التفاصيل داخلية بس)
 const _op=window.openProject;
 if(typeof _op==='function'){window.openProject=function(id){const r=_op.apply(this,arguments);try{const p=DB.projects.find(x=>x.id===id);const h=document.querySelector('#detail .dhead h2');if(p&&h&&!h.querySelector('.lg')){h.insertAdjacentHTML('beforeend',legalBadge(p,true));const L=p.legal;if(L&&L.note&&!(typeof present!=='undefined'&&present)){const en=document.querySelector('#detail .dhead .en');if(en)en.insertAdjacentHTML('afterend',`<div class="lgline">📜 ورق الأرض: ${esc(L.note)}${L.date?` <small>(${esc(L.date)})</small>`:''}</div>`)}}}catch(e){}return r}}
})();
