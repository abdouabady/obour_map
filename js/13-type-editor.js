// ===== الإضافة السريعة ومراحل إضافة التايب والصور كملفات =====
// ملف من ملفات أطلس مشاريع العبور – بيتحمل بالترتيب من index.html (كل الملفات بتشارك نفس المتغيرات)
// ---------- quick edit inside project (edit mode) ----------
function qeHtml(p){const types=[...new Set([...(p.units||[]).map(u=>u.type),...(p.inventory||[]).map(u=>u.type)].filter(Boolean))];
 const plans=(p.plans||[]);
 return `<div class="sec internal" style="border:2px dashed var(--gold)"><h3>✎ إضافة سريعة</h3>
 <b>➕ التايبز</b> <button class="on use" id="qeStart">➕ تايب جديد (خطوة بخطوة)</button>${(p.types||[]).length?` <small class="muted">أو دوس «✎ كمّل / عدّل» جنب أي تايب تحت</small>`:''}
 <div id="qeWiz" style="margin-top:6px"></div>
 <hr style="border:none;border-top:1px solid var(--line);margin:12px 0">
 <b>📷 صور وماستر بلان</b><div><input type="file" id="qe_img" accept="image/*" multiple> <small class="muted">بتتضاف للمشروع على طول</small></div><div id="imgLinkBox" style="margin-top:6px"></div>
 ${plans.length?`<hr style="border:none;border-top:1px solid var(--line);margin:12px 0"><b>🗓 أنظمة السداد المحسوبة (${plans.length})</b><ul>${plans.map((x,i)=>`<li>${esc(x.label||'')}${x.note?` <small class="muted">${esc(x.note)}</small>`:''} <button class="light use" data-qpd="${i}">🗑</button></li>`).join('')}</ul>`:''}
 </div>`}
function qePlanRow(){const d=document.createElement('div');d.className='qeg qepl';d.innerHTML=`<div><label>مقدم %</label><input type="number" step="any" class="pd" value="10"></div><div><label>سنين</label><input type="number" step="any" class="py" value="5"></div><div><label>الأقساط</label><select class="pf"><option value="q">ربع سنوي</option><option value="m">شهري</option><option value="s">نصف سنوي</option><option value="y">سنوي</option><option value="cash">كاش</option></select></div><div><label>خصم %</label><input type="number" step="any" class="pc" value="0"></div><div style="align-self:end"><button class="light use qerm">✕</button></div>`;d.querySelector('.qerm').onclick=()=>d.remove();$('#qe_plans').appendChild(d)}
function qeTouch(p,msg){p._localEdit=1;p.updated=today;save();openProject(p.id,null);if(msg)toast(msg)}
function qeBind(p){if(!edit||!$('#qeStart'))return;
 $('#qeStart').onclick=()=>qeStart(p,'');if(qeW&&qeW.pid===p.id)qeRender();
 $('#qe_img').onchange=async e=>{p.images=p.images||[];let c=0,ff=0;
  for(const f of e.target.files){const src=await storeImage(p.id,f,f.name);if(!src){toast('المتصفح مش سامح بحفظ الصور');return}if(src.startsWith('assets/'))ff++;p.images.push({src,caption:f.name.replace(/\.[^.]+$/,'')});c++}
  qeTouch(p,'اتضاف '+c+' صورة'+(ff?' كملفات في assets':' جوه المتصفح')+' ✓')};
 imgLinkUI();
 $('#detail').querySelectorAll('[data-qpd]').forEach(b=>b.onclick=()=>{const x=p.plans[+b.dataset.qpd];if(x&&confirm('تمسح نظام «'+x.label+'»؟')){p.plans.splice(+b.dataset.qpd,1);qeTouch(p,'اتمسح النظام')}});
 $('#detail').querySelectorAll('[data-iedit]').forEach(b=>b.onclick=()=>{const u=p.inventory[+b.dataset.iedit];const v=prompt('السعر الإجمالي الجديد لـ '+[u.code,u.type,u.area+' م²'].filter(Boolean).join(' · ')+'\n(أو اكتب سعر المتر وبعده م، مثال: 24000م)',u.price||'');if(v==null)return;const t=v.trim();let pr=/م$/.test(t)?Math.round(parseFloat(t)*(+u.area||0)):parseFloat(t.replace(/,/g,''));if(!(pr>0)){toast('رقم مش مفهوم');return}u.price=pr;u.date=today;qeTouch(p,'اتعدل السعر ✓')});
 $('#detail').querySelectorAll('[data-idel]').forEach(b=>b.onclick=()=>{const u=p.inventory[+b.dataset.idel];if(confirm('تمسح الوحدة '+[u.code,u.type,u.area+' م²'].filter(Boolean).join(' · ')+'؟')){p.inventory.splice(+b.dataset.idel,1);qeTouch(p,'اتمسحت الوحدة')}});
}
function newProjectFor(devId){const id='p'+Date.now().toString(36);const p={id,num:nums()+1,name_ar:'مشروع جديد',name_en:'',developer:devId||'',area:'new',district:'',location:null,type:'سكني',status:'تحت الإنشاء',brief:'',highlights:[],units:[],payment:[],examples:[],offers:[],images:[],files:[],warnings:[],sources:[],inventory:[],plans:[],updated:today,_localEdit:1};DB.projects.push(p);save();openProject(id,null);editForm(p)}

// ---------- type wizard (step by step) ----------
var qeW=null;
const QE_STEPS=['التايب','المساحات وأسعارها','أنظمة السداد','الجراج والكلوب هاوس','الفيو والصور','مراجعة وحفظ'];
const xtraTxt=x=>!x||x.mode==='na'?'مش متاح':x.mode==='free'?'مجاني':x.mode==='incl'?'شامل في السعر':`${fmt(x.price)} – ${x.pay==='inst'?'بيتقسط مع الأقساط':x.pay==='cash'?'بيتدفع مع التعاقد':'بيتدفع بعد '+(x.month||0)+' شهر'}`;
const planTxt=x=>x.freq==='cash'?`كاش${x.discount?' خصم '+Math.round(x.discount*100)+'%':''}`:`${Math.round(x.down*100)}% مقدم – ${x.years} سنين ${(FREQ[x.freq]||FREQ.q)[1]}${x.discount?' – خصم '+Math.round(x.discount*100)+'%':''}${(x.extra||[]).length?' + '+x.extra.map(e=>Math.round(e.pct*100)+'% بعد '+e.month+' شهر').join(' + '):''}`;
function qeStart(p,name){const t=(p.types||[]).find(x=>x.name===name);qeW={pid:p.id,step:0,orig:t?t.name:null,name:t?t.name:(name||''),desc:t?t.desc||'':'',areas:[{area:'',price:'',det:''}],plans:t?JSON.parse(JSON.stringify(t.plans||[])):[],garage:t?{...t.garage}:{mode:'free'},club:t?{...t.club}:{mode:'free'},view:t?t.view||'':'',imgs:[]};qeRender()}
function qeRender(){const box=$('#qeWiz');if(!box)return;if(!qeW){box.innerHTML='';return}const w=qeW,p=DB.projects.find(x=>x.id===w.pid);
 const bar=`<div class="qesteps">${QE_STEPS.map((s,i)=>`<span class="${i===w.step?'on':i<w.step?'done':''}">${i+1}. ${s}</span>`).join('')}</div>`;
 let b='';
 if(w.step===0){const types=[...new Set([...(p.types||[]).map(t=>t.name),...(p.units||[]).map(u=>u.type),...(p.inventory||[]).map(u=>u.type)].filter(Boolean))];
  b=`<div class="qeg"><div><label>اسم التايب</label><input id="w_name" list="w_types" value="${esc(w.name)}" placeholder="مثلًا: 3 غرف / تاون هاوس / محل أرضي"><datalist id="w_types">${types.map(t=>`<option value="${esc(t)}">`).join('')}</datalist></div><div><label>وصف قصير (اختياري)</label><input id="w_desc" value="${esc(w.desc)}" placeholder="مثلًا: 3 نوم + 2 حمام + ريسبشن"></div></div>${w.orig?'<p class="muted" style="margin:0">التايب ده موجود – المساحات اللي هتضيفها هتتضاف عليه، والأنظمة والجراج والفيو هيتحدثوا.</p>':''}`}
 if(w.step===1){b=`<p class="muted" style="margin:0 0 4px">اكتب كل مساحة وسعرها الإجمالي وسعر المتر بيتحسب لوحده – أو اكتب سعر المتر والإجمالي بيتحسب.</p><div id="w_areas">${w.areas.map((a,i)=>`<div class="qeg wa"><div><label>المساحة م²</label><input type="number" step="any" class="wa_a" value="${esc(a.area)}"></div><div><label>السعر الإجمالي</label><input type="number" step="any" class="wa_p" value="${esc(a.price)}"></div><div><label>سعر المتر (بيتحسب لوحده، أو اكتبه)</label><input type="number" step="any" class="wa_m" value="${a.area>0&&a.price>0?Math.round(a.price/a.area):''}"></div><div><label>تفاصيل (كود/دور) اختياري</label><input class="wa_d" value="${esc(a.det)}"></div><div style="align-self:end">${w.areas.length>1?`<button class="light use wa_x" data-i="${i}">✕</button>`:''}</div></div>`).join('')}</div><button class="light use" id="w_addA">+ مساحة تانية</button>`}
 if(w.step===2){b=`<p class="muted" style="margin:0 0 4px">ضيف أنظمة السداد الخاصة بالتايب ده (ممكن تسيبها فاضية لو نفس أنظمة المشروع).</p><div id="w_plans">${w.plans.map((x,i)=>`<div class="qeg wp"><div><label>مقدم %</label><input type="number" step="any" class="wp_d" value="${x.freq==='cash'?100:Math.round(x.down*1000)/10}"></div><div><label>سنين</label><input type="number" step="any" class="wp_y" value="${x.years||0}"></div><div><label>الأقساط</label><select class="wp_f">${[['q','ربع سنوي'],['m','شهري'],['s','نصف سنوي'],['y','سنوي'],['cash','كاش']].map(o=>`<option value="${o[0]}" ${x.freq===o[0]?'selected':''}>${o[1]}</option>`).join('')}</select></div><div><label>خصم %</label><input type="number" step="any" class="wp_c" value="${Math.round((x.discount||0)*1000)/10}"></div><div><label>دفعات إضافية (10@18)</label><input class="wp_e" value="${esc((x.extra||[]).map(e=>Math.round(e.pct*1000)/10+'@'+e.month).join(', '))}"></div><div style="align-self:end"><button class="light use wp_x" data-i="${i}">✕</button></div></div>`).join('')||'<p class="muted">لسه مفيش أنظمة.</p>'}</div><button class="light use" id="w_addP">+ نظام سداد</button>`}
 if(w.step===3){const blk=(k,lbl)=>{const x=w[k]||{mode:'free'};return `<div class="sec" style="margin:6px 0;padding:8px 10px"><b>${lbl}</b><div class="vrow" style="margin:4px 0">${[['free','مجاني'],['incl','شامل في السعر'],['paid','ليه سعر'],['na','مش متاح']].map(o=>`<label class="chip ${x.mode===o[0]?'on':''}"><input type="radio" name="w_${k}" value="${o[0]}" ${x.mode===o[0]?'checked':''} hidden>${o[1]}</label>`).join('')}</div>
   ${x.mode==='paid'?`<div class="qeg"><div><label>السعر</label><input type="number" step="any" id="w_${k}_p" value="${esc(x.price||'')}"></div><div><label>بيتدفع إزاي</label><select id="w_${k}_y">${[['inst','بيتقسط مع الأقساط'],['cash','مع التعاقد'],['at','في شهر معين']].map(o=>`<option value="${o[0]}" ${x.pay===o[0]?'selected':''}>${o[1]}</option>`).join('')}</select></div>${x.pay==='at'?`<div><label>بعد كام شهر من التعاقد</label><input type="number" id="w_${k}_m" value="${esc(x.month||'')}"></div>`:''}</div>`:''}</div>`};b=blk('garage','🚗 الجراج')+blk('club','🏊 الكلوب هاوس')}
 if(w.step===4){b=`<div class="qeg"><div><label>الفيو</label><input id="w_view" list="w_views" value="${esc(w.view)}" placeholder="مثلًا: لاندسكيب / لاجون / شارع رئيسي"><datalist id="w_views">${['لاندسكيب','لاجون','كلوب هاوس','حديقة مركزية','شارع رئيسي','بحيرة','جولف','مفتوح','داخلي'].map(v=>`<option value="${v}">`).join('')}</datalist></div></div>
  <label>صور ورسومات التايب (رندر، مسقط أفقي، فيو)</label><input type="file" id="w_imgs" accept="image/*" multiple>
  <div class="gal" style="margin-top:6px">${w.imgs.map((m,i)=>`<div><img loading="lazy" decoding="async" src="${m.url}"><div class="cap"><input class="w_cap" data-i="${i}" value="${esc(m.caption)}" style="width:100%;font-size:12px"></div></div>`).join('')}</div>`}
 if(w.step===5){const ar=w.areas.filter(a=>a.area>0&&a.price>0);b=`<table><tr><th>التايب</th><td>${esc(w.name)}${w.desc?' – '+esc(w.desc):''}</td></tr>
  <tr><th>المساحات</th><td>${ar.map(a=>`${a.area} م² بـ ${fmt(a.price)} <span class="muted">(${fmt(a.price/a.area)}/م²)</span>${a.det?' · '+esc(a.det):''}`).join('<br>')||'—'}</td></tr>
  <tr><th>أنظمة السداد</th><td>${w.plans.map(planTxt).join('<br>')||'نفس أنظمة المشروع'}</td></tr>
  <tr><th>الجراج</th><td>${xtraTxt(w.garage)}</td></tr><tr><th>الكلوب هاوس</th><td>${xtraTxt(w.club)}</td></tr>
  <tr><th>الفيو</th><td>${esc(w.view||'—')}</td></tr><tr><th>صور</th><td>${w.imgs.length}</td></tr></table>`}
 box.innerHTML=`${bar}<div class="qebody">${b}</div><div class="qenav"><button class="light" id="w_cancel">إلغاء</button>${w.step?'<button class="light" id="w_prev">→ السابق</button>':''}${w.step<5?'<button class="on" id="w_next">التالي ←</button>':'<button class="on" id="w_save">💾 حفظ التايب</button>'}</div>`;
 qeWireStep()}
function qeCollect(){const w=qeW;if(!w)return;const v=id=>{const e=$('#'+id);return e?e.value:''};
 if(w.step===0){w.name=v('w_name').trim();w.desc=v('w_desc').trim()}
 if(w.step===1){w.areas=[...document.querySelectorAll('#w_areas .wa')].map(r=>({area:parseFloat(r.querySelector('.wa_a').value)||'',price:parseFloat(r.querySelector('.wa_p').value)||'',det:r.querySelector('.wa_d').value.trim()}))}
 if(w.step===2){w.plans=[...document.querySelectorAll('#w_plans .wp')].map(r=>{const f=r.querySelector('.wp_f').value,d=parseFloat(r.querySelector('.wp_d').value)||0,y=parseFloat(r.querySelector('.wp_y').value)||0,c=parseFloat(r.querySelector('.wp_c').value)||0;
   const extra=(r.querySelector('.wp_e').value||'').split(',').map(t=>t.trim()).filter(Boolean).map(t=>{const[a,b]=t.split('@');return{pct:parseFloat(a)/100,month:parseInt(b)||0}}).filter(e=>e.pct>0);
   const x={down:f==='cash'?1:d/100,years:f==='cash'?0:y,freq:f,extra,discount:c/100};x.label=planTxt(x);x.note='للتايب: '+w.name;return x}).filter(x=>x.freq==='cash'||x.years>0)}
 if(w.step===3){['garage','club'].forEach(k=>{const r=document.querySelector(`input[name="w_${k}"]:checked`);const x={mode:r?r.value:'free'};if(x.mode==='paid'){x.price=parseFloat(v(`w_${k}_p`))||0;x.pay=v(`w_${k}_y`)||(w[k]||{}).pay||'inst';if(x.pay==='at')x.month=parseInt(v(`w_${k}_m`))||((w[k]||{}).month||0)}w[k]=x})}
 if(w.step===4){w.view=v('w_view').trim();document.querySelectorAll('.w_cap').forEach(i=>{w.imgs[+i.dataset.i].caption=i.value})}}
function qeWireStep(){const w=qeW;const g=id=>$('#'+id);
 g('w_cancel').onclick=()=>{qeW=null;qeRender()};
 if(g('w_prev'))g('w_prev').onclick=()=>{qeCollect();w.step--;qeRender()};
 if(g('w_next'))g('w_next').onclick=()=>{qeCollect();
  if(w.step===0&&!w.name){toast('اكتب اسم التايب');return}
  if(w.step===0){const p=DB.projects.find(x=>x.id===w.pid);const t=(p.types||[]).find(x=>x.name===w.name);if(t&&w.orig!==t.name){const keep=w.desc;qeStart(p,t.name);qeW.desc=keep||qeW.desc;qeW.step=1;qeRender();return}}
  if(w.step===1&&!w.areas.some(a=>a.area>0&&a.price>0)){toast('ضيف مساحة واحدة على الأقل بسعرها');return}
  w.step++;qeRender()};
 if(w.step===1){const upd=e=>{const r=e.target.closest('.wa');if(!r)return;const A=r.querySelector('.wa_a'),Pp=r.querySelector('.wa_p'),M=r.querySelector('.wa_m');const a=parseFloat(A.value),p=parseFloat(Pp.value),m=parseFloat(M.value);
   if(e.target===M){if(a>0&&m>0)Pp.value=Math.round(a*m)}else if(e.target===A&&!(p>0)&&m>0&&a>0){Pp.value=Math.round(a*m)}else{M.value=a>0&&p>0?Math.round(p/a):''}};
  $('#w_areas').addEventListener('input',upd);g('w_addA').onclick=()=>{qeCollect();w.areas.push({area:'',price:'',det:''});qeRender()};
  document.querySelectorAll('.wa_x').forEach(b=>b.onclick=()=>{qeCollect();w.areas.splice(+b.dataset.i,1);qeRender()})}
 if(w.step===2){g('w_addP').onclick=()=>{qeCollect();w.plans.push({down:.1,years:5,freq:'q',extra:[],discount:0});qeRender()};document.querySelectorAll('.wp_x').forEach(b=>b.onclick=()=>{qeCollect();w.plans.splice(+b.dataset.i,1);qeRender()})}
 if(w.step===3){$('#qeWiz').querySelectorAll('input[type=radio],select').forEach(e=>e.onchange=()=>{qeCollect();qeRender()})}
 if(w.step===4){g('w_imgs').onchange=async e=>{qeCollect();for(const f of e.target.files){const url=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(f)});w.imgs.push({url,name:f.name,caption:w.name+' – '+f.name.replace(/\.[^.]+$/,'')})}qeRender()}}
 if(g('w_save'))g('w_save').onclick=qeSave}
async function qeSave(){const w=qeW;const p=DB.projects.find(x=>x.id===w.pid);if(!p)return;
 const ar=w.areas.filter(a=>a.area>0&&a.price>0);
 const imgs=[];for(const m of w.imgs){const blob=await (await fetch(m.url)).blob();const src=await storeImage(p.id,blob,m.name||'');if(src)imgs.push({src,caption:m.caption})}if(w.imgs.length&&!imgs.length)toast('ماقدرتش أحفظ الصور – اتحفظ التايب من غيرها')
 p.types=p.types||[];let t=p.types.find(x=>x.name===(w.orig||w.name));
 if(!t){t={name:w.name,areas:[],images:[]};p.types.push(t)}
 t.name=w.name;t.desc=w.desc;t.areas=(t.areas||[]).concat(ar);if(w.plans.length)t.plans=w.plans;t.garage=w.garage;t.club=w.club;t.view=w.view;t.images=(t.images||[]).concat(imgs);t.updated=today;
 p.inventory=p.inventory||[];ar.forEach(a=>p.inventory.push({code:a.det,type:w.name,area:a.area,price:a.price,view:w.view,note:'مضاف من مراحل التايب',date:today,typeRef:w.name}));
 p.units=p.units||[];let u=p.units.find(x=>x.type===w.name);const areasTxt=[...new Set(t.areas.map(a=>a.area))].sort((a,b)=>a-b);const minP=Math.min(...t.areas.map(a=>a.price));
 const uNew={type:w.name,area:areasTxt.length>1?areasTxt[0]+' – '+areasTxt[areasTxt.length-1]+' م²':areasTxt[0]+' م²',price:'من '+fmt(minP),notes:[w.desc,w.view&&('فيو '+w.view),w.garage&&w.garage.mode!=='na'&&('جراج: '+xtraTxt(w.garage))].filter(Boolean).join(' · ')};
 if(u)Object.assign(u,uNew);else p.units.push(uNew);
 p.plans=(p.plans||[]).filter(x=>x.note!=='للتايب: '+(w.orig||w.name)&&x.note!=='للتايب: '+w.name).concat(w.plans);
 p.images=(p.images||[]).concat(imgs);
 const pp=ar.map(a=>Math.round(a.price/a.area));if(pp.length){if(p.ppm&&p.ppm.min){p.ppm.min=Math.min(p.ppm.min,...pp);p.ppm.max=Math.max(p.ppm.max,...pp)}else p.ppm={min:Math.min(...pp),max:Math.max(...pp),note:'محسوب من التايبز المضافة',date:today}}
 qeW=null;qeTouch(p,`اتحفظ التايب «${w.name}»${ar.length?' بـ '+ar.length+' مساحة':''} ✓`)}
function typesHtml(p){const T=p.types||[];if(!T.length)return '';
 return `<div class="sec"><h3>التايبز بالتفصيل (${T.length})</h3>${T.map((t,i)=>`<div class="vgrp" style="border:1px solid var(--line);border-radius:12px;padding:8px 10px;margin:6px 0"><b style="font-size:15px">${esc(t.name)}</b>${t.desc?` <span class="muted">– ${esc(t.desc)}</span>`:''}${edit?` <button class="light use internal" data-tedit="${i}">✎ كمّل / عدّل</button><button class="light use internal" data-tdel="${i}">🗑</button>`:''}
  ${(t.areas||[]).length?`<table style="margin-top:4px"><tr><th>المساحة</th><th>السعر</th><th>سعر المتر</th><th></th></tr>${t.areas.map(a=>`<tr><td>${a.area} م²${a.det?' · '+esc(a.det):''}</td><td>${fmt(a.price)}</td><td>${fmt(a.price/a.area)}</td><td><button class="light use" data-tq="${esc(t.name)}|${a.area}|${a.price}">💰</button></td></tr>`).join('')}</table>`:''}
  <div class="kv" style="margin-top:4px">${(t.plans||[]).length?`<span>أنظمة السداد</span><span>${t.plans.map(x=>esc(x.label||planTxt(x))).join('<br>')}</span>`:''}<span>الجراج</span><span>${esc(xtraTxt(t.garage))}</span><span>الكلوب هاوس</span><span>${esc(xtraTxt(t.club))}</span>${t.view?`<span>الفيو</span><span>${esc(t.view)}</span>`:''}</div>
  ${(t.images||[]).length?`<div class="gal">${t.images.map(imgTag).join('')}</div>`:''}</div>`).join('')}</div>`}
function typesBind(p){$('#detail').querySelectorAll('[data-tedit]').forEach(b=>b.onclick=()=>{qeStart(p,p.types[+b.dataset.tedit].name);$('#qeWiz').scrollIntoView({behavior:'smooth'})});
 $('#detail').querySelectorAll('[data-tdel]').forEach(b=>b.onclick=()=>{const t=p.types[+b.dataset.tdel];if(!confirm('تمسح التايب «'+t.name+'»؟ (الوحدات المضافة منه في جدول المتاح هتتمسح كمان)'))return;p.types.splice(+b.dataset.tdel,1);p.inventory=(p.inventory||[]).filter(u=>u.typeRef!==t.name);p.plans=(p.plans||[]).filter(x=>x.note!=='للتايب: '+t.name);qeTouch(p,'اتمسح التايب')});
 $('#detail').querySelectorAll('[data-tq]').forEach(b=>b.onclick=()=>{const [n,a,pr]=b.dataset.tq.split('|');openQuote(p.id);const i=(p.inventory||[]).findIndex(u=>u.typeRef===n&&+u.area===+a&&+u.price===+pr);if(i>=0){$('#qUnit').value=String(i);qUnitChange()}})}

function qApplyType(p,u){const t=u&&u.typeRef?(p.types||[]).find(x=>x.name===u.typeRef):null;const fr=[];
 [['garage','qGarage','الجراج'],['club','qClub','الكلوب هاوس']].forEach(([k,id,n])=>{const x=t&&t[k];if(x&&x.mode==='paid'){$('#'+id).value=x.price||0;$('#'+id+'P').value=x.pay||'inst';$('#'+id+'M').value=x.month||'';$('#'+id+'M').style.display=x.pay==='at'?'block':'none'}else{$('#'+id).value=0;if(x&&(x.mode==='free'||x.mode==='incl'))fr.push(n+(x.mode==='incl'?' (شامل في السعر)':''))}});
 $('#qType').dataset.free=fr.join(' + ');if(t&&t.view&&!$('#qType').value.includes(t.view))$('#qType').value+=' – فيو '+t.view;
 if(t&&(t.plans||[]).length){const i=(p.plans||[]).findIndex(x=>x.note==='للتايب: '+t.name);if(i>=0){$('#qPlan').value=String(i);setTimeout(()=>{qPlanChange()},0)}}}

// ---------- images as real files in assets/<project>/ ----------
var rootLinked=false;
async function rootDir(mode){/* mode: 'quiet' = no prompts, 'soft' = ask permission if linked, 'pick' = may open picker */
 if(!window.showDirectoryPicker)return null;await idbReady;let h=null;try{h=await idbGet('__rootDir')}catch(e){}
 if(h){try{let p=await h.queryPermission({mode:'readwrite'});if(p!=='granted'&&mode!=='quiet')p=await h.requestPermission({mode:'readwrite'});if(p==='granted'){rootLinked=true;return h}}catch(e){}if(mode!=='pick')return null}
 if(mode!=='pick')return null;
 alert('هيفتحلك اختيار فولدر: اختار فولدر الأطلس نفسه\n(E:\\obour\\أطلس مشاريع العبور)\nووافق على «تعديل الملفات». ده بيتعمل مرة واحدة.');
 try{h=await showDirectoryPicker({id:'obourAtlasRoot',mode:'readwrite'})}catch(e){return null}
 try{await h.getFileHandle('index.html');await h.getDirectoryHandle('data')}catch(e){alert('ده مش فولدر الأطلس (لازم يكون فيه index.html وفولدر data). جرب تاني.');return null}
 try{await idbPut('__rootDir',h)}catch(e){}rootLinked=true;return h}
const extOf=(type,name)=>{const m=/\.([a-z0-9]{2,5})$/i.exec(name||'');if(m)return m[1].toLowerCase();return ({'image/png':'png','image/webp':'webp','image/gif':'gif'})[type]||'jpg'};
async function storeImage(pid,blob,name){const r=await rootDir('soft');
 if(r){try{const ad=await (await r.getDirectoryHandle('assets',{create:true})).getDirectoryHandle(pid,{create:true});const fn='img-'+Date.now().toString(36)+Math.random().toString(36).slice(2,5)+'.'+extOf(blob.type,name);const fh=await ad.getFileHandle(fn,{create:true});const w=await fh.createWritable();await w.write(blob);await w.close();return 'assets/'+pid+'/'+fn}catch(e){console.log('file save failed',e)}}
 await idbReady;if(!idb)return null;const url=await new Promise(res=>{const fr=new FileReader();fr.onload=()=>res(fr.result);fr.readAsDataURL(blob)});const k=pid+'_'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);await idbPut(k,url);return 'idb:'+k}
async function migrateImgs(){const r=await rootDir('pick');if(!r){toast('لازم تربط فولدر الأطلس الأول');return}await idbReady;let c=0,f=0;
 const conv=async(p,list)=>{for(const im of list||[]){if(!String(im.src).startsWith('idb:'))continue;const url=await idbGet(im.src.slice(4));if(!url){f++;continue}const blob=await (await fetch(url)).blob();const src=await storeImage(p.id,blob,'');if(src&&!src.startsWith('idb:')){im.src=src;c++;p._localEdit=1;p.updated=today}else f++}};
 for(const p of DB.projects){await conv(p,p.images);for(const t of p.types||[])await conv(p,t.images)}
 if(c)save();refresh();if(sel)openProject(sel,null);imgLinkUI();toast(c?`اتنقلت ${c} صورة لفولدر assets ✓ – دوس «حفظ» في لوحة التعديلات عشان الملف يعرف أماكنها`:(f?'ماقدرتش أنقل الصور':'مفيش صور في المتصفح محتاجة تتنقل'));if(c)checkBackup()}
function idbImgCount(){let n=0;DB.projects.forEach(p=>{(p.images||[]).forEach(i=>{if(String(i.src).startsWith('idb:'))n++});(p.types||[]).forEach(t=>(t.images||[]).forEach(i=>{if(String(i.src).startsWith('idb:'))n++}))});return n}
async function imgLinkUI(){const b=$('#imgLinkBox');if(!b)return;const r=await rootDir('quiet');const n=idbImgCount();
 b.innerHTML=(r?'<span style="color:#15803d;font-weight:700">✓ الصور بتتحفظ كملفات في فولدر assets</span>':'<button class="light use" id="imgLinkBtn">📁 اربط فولدر الأطلس عشان الصور تتحفظ كملفات</button> <small class="muted">من غيره الصور بتتحفظ جوه المتصفح بس</small>')+(n?` <button class="light use" id="imgMigBtn">🖼 انقل ${n} صورة من المتصفح للفولدر</button>`:'');
 const lb=$('#imgLinkBtn');if(lb)lb.onclick=async()=>{if(await rootDir('pick')){toast('اتربط فولدر الأطلس ✓');imgLinkUI()}};const mb=$('#imgMigBtn');if(mb)mb.onclick=migrateImgs}
