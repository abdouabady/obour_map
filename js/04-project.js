// ===== صفحة المشروع =====
// ملف من ملفات أطلس مشاريع العبور – بيتحمل بالترتيب من index.html (كل الملفات بتشارك نفس المتغيرات)
// ---------- detail ----------
const list=a=>(a&&a.length)?'<ul>'+a.map(x=>`<li>${esc(x)}</li>`).join('')+'</ul>':'';
const sec=(t,h,cls='')=>h?`<div class="sec ${cls}"><h3>${t}</h3>${h}</div>`:'';
function imgTag(im){const idbk=String(im.src||'').startsWith('idb:')?im.src.slice(4):'';return `<div><img loading="lazy" decoding="async" ${idbk?`data-idb="${esc(idbk)}"`:`src="${esc(im.src)}"`} alt="${esc(im.caption||'')}" loading="lazy" onerror="this.style.opacity=.3"><div class="cap">${esc(im.caption||'')}</div></div>`}
function openProject(id,fly){
 const p=DB.projects.find(x=>x.id===id);if(!p)return;sel=id;if(typeof selDev!=='undefined')selDev=null;refresh();
 if(p.location&&fly!==null){map.flyTo([p.location.lat,p.location.lng],17,{duration:1.2})}else if(!p.location&&fly)toast('المشروع ده لسه ملوش مكان على الخريطة');
 setTimeout(()=>{const c=document.querySelector('#list .card[data-id="'+CSS.escape(id)+'"]');if(c)c.scrollIntoView({block:'nearest'})},0);
 const d=DB.developers.find(x=>x.id===p.developer)||{};
 const kv=[['المطور',devName(p.developer)],['المنطقة',areaName(p.area)],['الموقع',p.district],['وصف الموقع',p.location&&p.location.desc],['النوع',p.type],['الحالة',p.status],['الأرض',p.land],['التسليم',p.delivery],['سعر المتر',p.ppm&&(p.ppm.min===p.ppm.max?fmt(p.ppm.min):fmt(p.ppm.min)+' – '+fmt(p.ppm.max))+(p.ppm&&p.ppm.note?' · '+p.ppm.note:'')],['الصيانة',p.maintenance],['آخر تحديث',p.updated]].filter(x=>x[1]);
 const units=(p.units||[]).length?`<div class="scroll"><table><tr><th>النوع</th><th>المساحة</th><th>السعر</th></tr>${p.units.map(u=>`<tr><td>${esc(u.type)}</td><td>${esc(u.area)}</td><td>${esc(u.price)}${u.notes?' · '+esc(u.notes):''}</td></tr>`).join('')}</table></div>`:'';
 const ex=(p.examples||[]).length?`<div class="scroll"><table><tr><th>الوحدة</th><th>المساحة</th><th>التشطيب</th><th>السعر</th><th>المقدم</th><th>القسط</th></tr>${p.examples.map(u=>`<tr><td>${esc(u.unit)}</td><td>${esc(u.area)}</td><td>${esc(u.finish)}</td><td>${esc(u.price)}</td><td>${esc(u.down)}</td><td>${esc(u.installment)}</td></tr>`).join('')}</table></div>`:'';
 const offers=(p.offers||[]).length?'<ul>'+p.offers.map(o=>{const x=o.until&&o.until<today;return `<li class="${x?'exp':''}">${esc(o.text)}${o.until?` <small>(${x?'انتهى':'لحد'} ${esc(o.until)})</small>`:''}</li>`}).join('')+'</ul>':'';
 const dev=d.id?`<div class="kv">${[['سابقة الأعمال',d.history],['الشركات',d.companies],['الخط الساخن',d.hotline],['المواقع',(d.websites||[]).join(' · ')],['العمولة',d.commission],['الجروب',d.group]].filter(x=>x[1]).map(x=>`<span>${x[0]}</span><span>${esc(x[1])}</span>`).join('')}</div>${d.notes?`<p style="font-size:13px;color:#475569">${esc(d.notes)}</p>`:''}`:'';
 $('#detail').innerHTML=`<div class="dhead"><button class="light" id="dBack">→ رجوع للقايمة</button> ${edit?'<button id="dEdit" class="on internal">✎ تعديل المشروع</button>':''} <button class="light" id="dQuote">💰 عرض سعر</button> <button class="light" id="dCmp">${cmpSet.has(p.id)?'✓ في المقارنة':'+ أضف للمقارنة'}</button>
  <h2><span class="num" style="display:inline-flex;background:${col(p)};vertical-align:middle;margin-inline-end:6px">${esc(p.num||'•')}</span>${esc(p.name_ar)}</h2><div class="en">${esc(p.name_en||'')} · ${p.developer?`<a href="#" class="devlink" data-dev="${esc(p.developer)}" title="صفحة المطور ومشاريعه">${esc(devName(p.developer))} ←</a>`:''}</div></div>
  <div class="dbody">${secNeedPick(p)?secPickHtml(p)+'</div>':''}${secNeedPick(p)?'':`
  ${secHtml(p)}
  ${sumBar(p)}
  ${typeof mpHtml==='function'?mpHtml(p):''}
  ${typeof aptHtml==='function'?'':`<div id="exWrap">${exHtml(p)}</div>`}
  ${scriptHtml(p)}
  ${edit?qeHtml(p):''}
  ${edit&&typeof peHtml==='function'?peHtml(p):''}
  ${!p.location?'<div class="sec warn">المشروع ده لسه ملوش مكان على الخريطة. شغّل وضع التعديل ودوس "تحديد المكان".</div>':''}
  ${typeof aptHtml==='function'?aptHtml(p):`<div id="secWrap">${upHtml(p)}${plHtml(p)}</div>`}
  ${typeof stHtml==='function'?stHtml(p):''}
  ${sec('ℹ️ عن المشروع',(p.brief?`<p style="margin:0 0 10px;font-size:14.5px;line-height:1.7">${esc(p.brief)}</p>`:'')+(p.highlights&&p.highlights.length?'<b style="font-size:13.5px">المميزات والخدمات</b>'+list(p.highlights):'')+`<div class="kv" style="margin-top:8px">${kv.map(x=>`<span>${x[0]}</span><span>${esc(x[1])}</span>`).join('')}</div>`)}
  ${sec('🖼 الماستر بلان والصور'+((p.images||[]).length?` <span class="thumbs">${p.images.slice(0,3).map(im=>{const k=String(im.src||'').startsWith('idb:')?im.src.slice(4):'';return `<img loading="lazy" decoding="async" ${k?`data-idb="${esc(k)}"`:`src="${esc(im.src)}"`} alt="" loading="lazy" onerror="this.style.display='none'">`}).join('')}</span>`:''),(p.images||[]).length?`<div class="gal">${p.images.map(imgTag).join('')}</div>`:'<p style="font-size:13px;color:#64748b;margin:0">مفيش صور لسه. ضيفها من وضع التعديل أو حطها في فولدر assets/'+esc(p.id)+'/</p>')}
  ${sec('🏢 المطور',present?devPublic(d):dev)}
  ${sec('⚠ ملاحظات للتأكد',list(p.warnings),'warn internal')}
  ${edit?`<div class="sec internal" style="border:2px dashed #dc2626"><h3>✎ جداول التعديل (وضع التعديل بس)</h3><p class="muted" style="margin:0">هنا تقدر تعدّل أسعار الوحدات أو تمسحها، وتكمّل التايبز.</p></div>
  ${sec('الوحدات وأسعار البداية',units)}
  ${typesHtml(p)}
  ${sec('أنظمة السداد',list(p.payment))}
  ${sec('المتاح بالتفصيل ('+((p.inventory||[]).length)+')',(p.inventory||[]).length?`<div class="scroll"><table><tr><th>الوحدة</th><th>م²</th><th>السعر</th><th>م² بـ</th><th></th></tr>${p.inventory.map((u,i)=>`<tr><td>${esc([u.code,u.type,u.floor,u.view,u.garden?('جاردن '+u.garden):'',u.phase].filter(Boolean).join(' · '))}${u.note?`<br><small style="color:#64748b">${esc(u.note)}</small>`:''}</td><td>${esc(u.area)}</td><td>${fmt(u.price)}</td><td>${u.area?fmt(u.price/u.area):''}</td><td><button class="light qbtn" data-i="${i}" style="padding:3px 8px">عرض سعر</button>${edit?` <button class="light use internal" data-iedit="${i}" title="عدّل السعر">✎</button><button class="light use internal" data-idel="${i}" title="امسح">🗑</button>`:''}</td></tr>`).join('')}</table></div>`:'')}
  ${sec('وحدات معروضة',ex)}
  ${sec('العروض',offers)}
`:''}
  ${sec('ملفات متاحة عند المطور',list(p.files),'internal')}
  ${sec('المصادر',list(p.sources),'internal')}
  </div>`}`;
 $('#detail').style.display='block';$('#detail').scrollTop=0;
 $('#dBack').onclick=()=>{$('#detail').style.display='none';sel=null;refresh()};
 if(edit)$('#dEdit').onclick=()=>editForm(p);
 $('#dCmp').onclick=()=>{toggleCmp(p.id);openProject(p.id,null)};
 $('#dQuote').onclick=()=>openQuote(p.id);
 if(p.developer){$('#detail').querySelectorAll('.kv span').forEach(sp=>{if(sp.textContent.trim()==='المطور'&&sp.nextElementSibling&&!sp.nextElementSibling.querySelector('.devlink')){const v=sp.nextElementSibling;const n=DB.projects.filter(x=>x.developer===p.developer).length;v.innerHTML=`<a href="#" class="devlink" data-dev="${esc(p.developer)}" title="صفحة المطور ومشاريعه">${esc(v.textContent)}</a> <small class="muted">(${n} مشروع)</small>`}})}
 $('#detail').querySelectorAll('.devlink').forEach(a=>a.onclick=e=>{e.preventDefault();openDev(a.dataset.dev)});
 $('#detail').querySelectorAll('.qbtn').forEach(b=>b.onclick=()=>{openQuote(p.id);$('#qUnit').value=b.dataset.i;qUnitChange()});
 $('#detail').querySelectorAll('.gal img').forEach(im=>im.onclick=()=>{const lb=$('#lbImg');lb.src=im.src;lb.classList.remove('big');$('#lb').style.display='block'});
 resolveImgs($('#detail'));
 qeBind(p);if(edit&&typeof peBind==='function')peBind(p);typesBind(p);heroize(p);upBind(p);scriptBind(p);colApply($('#detail'),p);
}
$('#lbImg').onclick=e=>e.target.classList.toggle('big');
