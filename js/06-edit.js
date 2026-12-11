// ===== وضع التعديل وفورم المشروع ووضع العرض =====
// ملف من ملفات أطلس مشاريع العبور – بيتحمل بالترتيب من index.html (كل الملفات بتشارك نفس المتغيرات)
// ---------- edit ----------
$('#bEdit').onclick=()=>{if(!edit&&!confirm('⚠️ تحذير: انت داخل على وضع التعديل\n\nفي الوضع ده أي تغيير (أسعار، وحدات، أماكن، صور، حذف مشاريع) بيتسجل في قاعدة البيانات، وممكن يتحفظ في ملف البيانات نفسه.\nوكمان هتظهر البيانات الداخلية (العمولات والملاحظات) – متدخلوش قدام عميل.\n\nتكمل وتدخل وضع التعديل؟'))return;edit=!edit;if(edit&&present){present=false;applyPresent()}else if(!edit&&!present){present=true;applyPresent()}$('#bEdit').textContent=edit?'✓ خروج من وضع التعديل':'✎ وضع التعديل';if(edit&&typeof rootDir==='function')rootDir('soft').then(r=>{if(r)toast('فولدر الأطلس مربوط – الصور والحفظ بيروحوا للملفات على طول')});$('#bEdit').classList.toggle('on',edit);document.body.classList.toggle('edit-on',edit);$('#bAdd').style.display=edit?'':'none';$('#mode').style.display=edit?'block':'none';refresh();if(sel)openProject(sel,null)};
$('#bAdd').onclick=()=>{const id='p'+Date.now().toString(36);const p={id,num:nums()+1,name_ar:'مشروع جديد',name_en:'',developer:'',area:'new',district:'',location:null,type:'سكني',status:'تحت الإنشاء',brief:'',highlights:[],units:[],payment:[],examples:[],offers:[],images:[],files:[],warnings:[],sources:[],updated:today};DB.projects.push(p);save();openProject(id,null);editForm(p)};
let picking=null;
map.on('click',e=>{if(!picking)return;const p=DB.projects.find(x=>x.id===picking);picking=null;$('#mode').textContent='⚠️ وضع التعديل – أي تغيير بيتسجل في قاعدة البيانات · اسحب الدبوس لتصحيح مكانه';p.location={lat:+e.latlng.lat.toFixed(6),lng:+e.latlng.lng.toFixed(6),approx:false,desc:(p.location||{}).desc||''};p.updated=today;p._localEdit=1;save();refresh();openProject(p.id,null)});
const lines=a=>(a||[]).join('\n'),unlines=s=>s.split('\n').map(x=>x.trim()).filter(Boolean);
function editForm(p){
 const devOpts=DB.developers.map(d=>`<option value="${esc(d.id)}" ${d.id===p.developer?'selected':''}>${esc(d.name)}</option>`).join('');
 $('#detail').innerHTML=`<div class="dhead"><button class="light" id="fCancel">→ إلغاء</button> <button class="on" id="fSave">✓ حفظ</button> <button class="danger" id="fDel">حذف المشروع</button><h2>تعديل: ${esc(p.name_ar)}</h2></div>
 <div class="dbody form"><div class="sec">
 <div class="row"><div><label>الاسم بالعربي</label><input id="e_name_ar" value="${esc(p.name_ar)}"></div><div><label>الاسم بالإنجليزي</label><input id="e_name_en" value="${esc(p.name_en)}"></div></div>
 <div class="row"><div><label>المطور</label><select id="e_developer"><option value="">—</option>${devOpts}<option value="__new">+ مطور جديد…</option></select></div><div><label>الرقم على الخريطة</label><input id="e_num" type="number" value="${esc(p.num||'')}"></div></div>
 <div class="row"><div><label>المنطقة</label><select id="e_area">${AREAS.map(a=>`<option value="${a.id}" ${p.area===a.id?'selected':''}>${a.name}</option>`).join('')}</select></div><div><label>النوع</label><input id="e_type" value="${esc(p.type)}"></div></div>
 <label>الحي / الموقع</label><input id="e_district" value="${esc(p.district)}">
 <div class="row"><div><label>الحالة</label><input id="e_status" value="${esc(p.status)}"></div><div><label>التسليم</label><input id="e_delivery" value="${esc(p.delivery)}"></div></div>
 <div class="row"><div><label>الأرض</label><input id="e_land" value="${esc(p.land)}"></div><div><label>الصيانة</label><input id="e_maintenance" value="${esc(p.maintenance)}"></div></div>
 <label>النبذة</label><textarea id="e_brief">${esc(p.brief)}</textarea>
 </div><div class="sec"><h3>المكان</h3>
 <p style="font-size:13px;margin:0">${p.location?`${p.location.lat}, ${p.location.lng}`:'مفيش مكان'} — تقدر تسحب الدبوس على الخريطة، أو:</p>
 <button type="button" id="fPick">📍 تحديد المكان بالضغط على الخريطة</button>
 <label><input type="checkbox" id="e_approx" style="width:auto" ${p.location&&p.location.approx?'checked':''}> الموقع تقريبي</label>
 <label>وصف الموقع</label><input id="e_ldesc" value="${esc(p.location&&p.location.desc)}">
 </div><div class="sec"><h3>قوايم (كل سطر = بند)</h3>
 <label>المميزات والخدمات</label><textarea id="e_highlights">${esc(lines(p.highlights))}</textarea>
 <label>أنظمة السداد</label><textarea id="e_payment">${esc(lines(p.payment))}</textarea>
 <label>ملفات متاحة</label><textarea id="e_files">${esc(lines(p.files))}</textarea>
 <label>ملاحظات للتأكد</label><textarea id="e_warnings">${esc(lines(p.warnings))}</textarea>
 <label>المصادر</label><textarea id="e_sources">${esc(lines(p.sources))}</textarea>
 </div><div class="sec"><h3>الوحدات (كل سطر: النوع | المساحة | السعر | ملاحظة)</h3>
 <textarea id="e_units">${esc((p.units||[]).map(u=>[u.type,u.area,u.price,u.notes].join(' | ')).join('\n'))}</textarea>
 <h3>وحدات معروضة (الوحدة | المساحة | التشطيب | السعر | المقدم | القسط)</h3>
 <textarea id="e_examples">${esc((p.examples||[]).map(u=>[u.unit,u.area,u.finish,u.price,u.down,u.installment].join(' | ')).join('\n'))}</textarea>
 <h3>العروض (النص | تاريخ الانتهاء YYYY-MM-DD)</h3>
 <textarea id="e_offers">${esc((p.offers||[]).map(o=>[o.text,o.until||''].join(' | ')).join('\n'))}</textarea>
 </div><div class="sec"><h3>الصور والماستر بلان</h3>
 <p style="font-size:12.5px;color:#64748b;margin:0">كل سطر: المسار | الوصف. مثال: assets/${esc(p.id)}/masterplan.jpg | الماستر بلان</p>
 <textarea id="e_images">${esc((p.images||[]).map(i=>[i.src,i.caption||''].join(' | ')).join('\n'))}</textarea>
 <label>أو ارفع صور من الجهاز (بتتحفظ جوه المتصفح ده)</label><input type="file" id="e_upload" accept="image/*" multiple>
 </div></div>`;
 const split=(s,n)=>unlines(s).map(l=>{const a=l.split('|').map(x=>x.trim());while(a.length<n)a.push('');return a});
 $('#fPick').onclick=()=>{picking=p.id;$('#mode').textContent='دوس على مكان المشروع على الخريطة';$('#mode').style.display='block';toast('دوس على الخريطة')};
 $('#fCancel').onclick=()=>openProject(p.id,null);
 $('#fDel').onclick=()=>{if(confirm('تحذف '+p.name_ar+' نهائيًا من قاعدة البيانات؟')){DB.projects=DB.projects.filter(x=>x!==p);save();$('#detail').style.display='none';sel=null;refresh()}};
 $('#e_upload').onchange=async e=>{let c=0,ff=0;for(const f of e.target.files){const src=await storeImage(p.id,f,f.name);if(!src){toast('المتصفح مش سامح بحفظ الصور');return}if(src.startsWith('assets/'))ff++;$('#e_images').value+=(($('#e_images').value.trim())?'\n':'')+src+' | '+f.name.replace(/\.[^.]+$/,'');c++}toast(c+' صورة اترفعت'+(ff?' (اتحفظت ملفات في assets)':' (جوه المتصفح)')+' – دوس حفظ')};
 $('#e_developer').onchange=e=>{if(e.target.value==='__new'){const n=prompt('اسم المطور الجديد:');if(n){const id='d'+Date.now().toString(36);DB.developers.push({id,name:n});fillDevSelect();e.target.insertAdjacentHTML('afterbegin',`<option value="${id}" selected>${esc(n)}</option>`)}else e.target.value=p.developer||''}};
 $('#fSave').onclick=()=>{
  const v=id=>$('#e_'+id).value;
  Object.assign(p,{name_ar:v('name_ar'),name_en:v('name_en'),developer:v('developer'),num:+v('num')||null,area:v('area'),type:v('type'),district:v('district'),status:v('status'),delivery:v('delivery'),land:v('land'),maintenance:v('maintenance'),brief:v('brief'),
   highlights:unlines(v('highlights')),payment:unlines(v('payment')),files:unlines(v('files')),warnings:unlines(v('warnings')),sources:unlines(v('sources')),
   units:split(v('units'),4).map(a=>({type:a[0],area:a[1],price:a[2],notes:a[3]})),
   examples:split(v('examples'),6).map(a=>({unit:a[0],area:a[1],finish:a[2],price:a[3],down:a[4],installment:a[5]})),
   offers:split(v('offers'),2).map(a=>({text:a[0],until:a[1]})),
   images:split(v('images'),2).map(a=>({src:a[0],caption:a[1]})),updated:today});
  if(p.location){p.location.approx=$('#e_approx').checked;p.location.desc=v('ldesc')}
  save();refresh();openProject(p.id,null)};
}
