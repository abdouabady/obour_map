// ===== صفحة المطور =====
// ملف من ملفات أطلس مشاريع العبور – بيتحمل بالترتيب من index.html (كل الملفات بتشارك نفس المتغيرات)
// ---------- developer projects ----------
function showDev(id){fDev=id;$('#fDev').value=id;q='';$('#search').value='';fArea='';document.querySelectorAll('#areaChips .chip').forEach(x=>x.classList.toggle('on',x.dataset.a===''));
 $('#detail').style.display='none';sel=null;refresh();$('#list').scrollTop=0;
 const pts=DB.projects.filter(p=>p.developer===id&&p.location&&!hidPins.has(p.id)).map(p=>[p.location.lat,p.location.lng]);
 if(pts.length===1)map.flyTo(pts[0],16);else if(pts.length)map.flyToBounds(pts,{padding:[60,60],maxZoom:16,duration:1});
 const n=DB.projects.filter(p=>p.developer===id).length;toast(`${n} مشروع لـ ${devName(id)}${pts.length<n?` (${n-pts.length} مش ظاهرين على الخريطة)`:''} – ↩ رجوع يرجعك للمشروع`)}

// ---------- developer page ----------
var selDev=null;
function openDev(id,noFit){const d=DB.developers.find(x=>x.id===id)||{id,name:devName(id)};const ps=DB.projects.filter(p=>p.developer===id).sort((a,b)=>(a.area||'').localeCompare(b.area||'')||(a.name_ar||'').localeCompare(b.name_ar||'','ar'));
 selDev=id;fDev=id;$('#fDev').value=id;q='';$('#search').value='';fArea='';document.querySelectorAll('#areaChips .chip').forEach(x=>x.classList.toggle('on',x.dataset.a===''));sel=null;refresh();
 const pts=ps.filter(p=>p.location&&!hidPins.has(p.id)).map(p=>[p.location.lat,p.location.lng]);
 if(!noFit){if(pts.length===1)map.flyTo(pts[0],16);else if(pts.length)map.flyToBounds(pts,{padding:[60,60],maxZoom:16,duration:1})}
 const ppmTxt=p=>p.ppm?(p.ppm.min===p.ppm.max?fmt(p.ppm.min):fmt(p.ppm.min)+' – '+fmt(p.ppm.max)):'—';
 const minDown=p=>{const pl=(p.plans||[]).filter(x=>x.freq!=='cash'&&x.down>=0);if(pl.length){const m=Math.min(...pl.map(x=>x.down));const y=Math.max(...pl.filter(x=>x.down===m).map(x=>x.years||0));return Math.round(m*100)+'%'+(y?(' / '+y+' سنين'):'')}
  const t=(p.payment||[]).join(' ');const m=(t.match(/(\d+)\s*%/g)||[]).map(x=>parseInt(x));return m.length?Math.min(...m)+'% (من الرسايل)':'—'};
 const minPrice=p=>{const v=(p.inventory||[]).map(u=>+u.price).filter(x=>x>0);return v.length?fmt(Math.min(...v)):'—'};
 const byA=AREAS.map(a=>[a.name,ps.filter(p=>p.area===a.id).length]).filter(x=>x[1]);
 const rows=ps.map(p=>`<tr><td><a href="#" data-op="${esc(p.id)}">${esc(p.name_ar)}</a>${p.location?'':' <span class="tag nl">بدون موقع</span>'}${hidPins.has(p.id)?' <span class="tag ap">مخفي</span>':''}<br><small class="muted">${esc(p.name_en||'')}</small></td><td>${esc(areaName(p.area))}<br><small class="muted">${esc((p.district||'').slice(0,40))}</small></td><td>${esc(p.type||'')}</td><td>${esc(p.status||'—')}</td><td>${esc(p.delivery||'—')}</td><td>${ppmTxt(p)}</td><td>${minDown(p)}</td><td>${minPrice(p)}</td><td><button class="light use" data-oq="${esc(p.id)}">💰</button></td></tr>`).join('');
 const kv=(arr,cls)=>{const a=arr.filter(x=>x[1]);return a.length?`<div class="kv ${cls||''}">${a.map(x=>`<span>${x[0]}</span><span>${esc(x[1])}</span>`).join('')}</div>`:''};
 const contacts='';
 $('#detail').innerHTML=`<div class="dhead"><button class="light" id="dvBack">→ رجوع للقايمة</button> <button class="light" id="dvList">📋 مشاريعه في القايمة</button>${edit?' <button class="on internal" id="dvAdd">➕ مشروع جديد للمطور ده</button>':''}
  <h2>🏢 ${esc(d.name||id)}</h2><div class="dvstats"><span>${ps.length} مشروع</span>${byA.map(x=>`<span>${x[1]} في ${esc(x[0])}</span>`).join('')}${ps.length-pts.length?`<span>${ps.length-pts.length} مش ظاهرين على الخريطة</span>`:''}</div></div>
  <div class="dbody">
  <div class="sec"><h3>سابقة الأعمال</h3>${d.history?`<p style="margin:0;font-size:14px;line-height:1.8">${esc(d.history)}</p>`:'<p class="muted" style="margin:0">لسه معندناش معلومات موثوقة عن سابقة أعمال المطور ده.</p>'}</div>
  <div class="sec"><h3>مشاريعه</h3><div class="scroll"><table class="dvt"><tr><th>المشروع</th><th>المنطقة</th><th>النوع</th><th>الحالة</th><th>التسليم</th><th>سعر المتر</th><th>أقل مقدم</th><th>أقل وحدة متاحة</th><th></th></tr>${rows}</table></div><p class="muted" style="font-size:12px;margin:6px 0 0">دوس على اسم المشروع يفتحه، و💰 يفتح عرض سعر عليه. الأسعار من آخر بيانات اتجمعت – اتأكد قبل ما تبعت.</p></div>
  ${kv([['الشركات',d.companies],['الخط الساخن',d.hotline],['المواقع',(d.websites||[]).join(' · ')]])?`<div class="sec"><h3>التواصل</h3>${kv([['الشركات',d.companies],['الخط الساخن',d.hotline],['المواقع',(d.websites||[]).join(' · ')]])}</div>`:''}
  ${(d.commission||d.group||d.notes)?`<div class="sec internal"><h3>داخلي (مش بيظهر في وضع العرض)</h3>${kv([['العمولة',d.commission],['الجروب',d.group]])}${contacts?`<b>جهات اتصال السيلز</b>${contacts}`:''}${d.notes?`<p style="font-size:13px;margin:6px 0 0">${esc(d.notes)}</p>`:''}</div>`:''}
  </div>`;
 $('#detail').style.display='block';$('#detail').scrollTop=0;
 $('#dvBack').onclick=()=>{$('#detail').style.display='none';selDev=null;refresh()};
 if($('#dvAdd'))$('#dvAdd').onclick=()=>newProjectFor(id);
 $('#dvList').onclick=()=>{$('#detail').style.display='none';selDev=null;refresh();$('#list').scrollTop=0};
 $('#detail').querySelectorAll('[data-op]').forEach(a=>a.onclick=e=>{e.preventDefault();openProject(a.dataset.op,true)});
 $('#detail').querySelectorAll('[data-oq]').forEach(b=>b.onclick=()=>openQuote(b.dataset.oq));
 histTick()}
