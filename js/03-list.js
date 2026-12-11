// ===== الحالة والفلاتر والقايمة والمقارنة =====
// ملف من ملفات أطلس مشاريع العبور – بيتحمل بالترتيب من index.html (كل الملفات بتشارك نفس المتغيرات)
// ---------- state ----------
let fArea='',fDev='',fType='',q='',sel=null,edit=false;const markers={};
let fPpm=[null,null],fPr=[null,null],fSort='';
let present=true;
const cmpSet=new Set();
let hidPins=new Set();try{hidPins=new Set(JSON.parse(localStorage.getItem('atlas_hidden')||'[]'))}catch(e){}
let cmpMapAll=false;
const saveHid=()=>{try{localStorage.setItem('atlas_hidden',JSON.stringify([...hidPins]))}catch(e){}};
const devPublic=d=>d&&d.name?`<div class="kv"><span>المطور</span><span>${esc(d.name)}</span>${d.history?`<span>سابقة الأعمال</span><span>${esc(d.history)}</span>`:''}${d.companies?`<span>الشركات</span><span>${esc(d.companies)}</span>`:''}${d.hotline?`<span>الخط الساخن</span><span>${esc(d.hotline)}</span>`:''}${(d.websites||[]).length?`<span>المواقع</span><span>${esc(d.websites.join(' · '))}</span>`:''}</div>`:'';
function applyPresent(){document.body.classList.toggle('present',present);$('#bPresent').classList.toggle('on',present);$('#bPresent').textContent=present?'🖥 خروج من وضع العرض':'🖥 وضع العرض';if(present&&edit)$('#bEdit').click();setTimeout(()=>map.invalidateSize(),50)}
function km(a,b){const R=6371,t=x=>x*Math.PI/180,dl=t(b.lat-a.lat),dn=t(b.lng-a.lng);const h=Math.sin(dl/2)**2+Math.cos(t(a.lat))*Math.cos(t(b.lat))*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h))}
function nearest(p){if(!p.location)return null;let best=null;for(const e of (DB.layers.entrances||[])){const d=km(p.location,e);if(!best||d<best.d)best={n:e.name,d}}return best}
function toggleCmp(id){if(cmpSet.has(id))cmpSet.delete(id);else{if(cmpSet.size>=3){toast('أقصى حاجة 3 مشاريع في المقارنة');return}cmpSet.add(id)}cmpMapAll=false;drawTray();drawList();drawPins();cmpFit()}
function drawTray(){$('#tray').style.display=cmpSet.size?'flex':'none';$('#trayTxt').textContent='في المقارنة: '+[...cmpSet].map(id=>(DB.projects.find(p=>p.id===id)||{}).name_ar).join(' · ')}
// openCmp: شاشة المقارنة اتنقلت لملف js/21-compare.js
function checkBackup(){let last=null,edits=0;try{last=localStorage.getItem('atlas_last_backup');edits=+localStorage.getItem('atlas_edits')||0}catch(e){}
 const days=last?Math.floor((Date.now()-+last)/864e5):null;const need=edits>0&&(days===null||days>=7);
 const nd=(typeof ED_SKIP!=='undefined'&&ED_SKIP)?edDiff().count:0;$('#bkBanner').style.display=(need||nd)?'block':'none';$('#bkBanner').innerHTML=(need?`عندك ${edits} تعديل محفوظين في المتصفح بس${days!==null?' من '+days+' يوم':''} — دوس "نسخة احتياطية كاملة" علشان ما تضيعش.`:`في ${nd} تغيير محفوظ في المتصفح ومش في ملف البيانات.`)+(nd?` <a id="edLink">📝 اعرف التعديلات (${nd})</a>`:'');const l=document.getElementById('edLink');if(l)l.onclick=edOpen}
function nums(){let n=0;DB.projects.forEach(p=>{if(p.num)n=Math.max(n,p.num)});return n}
function filtered(){
 const s=qNorm(q).trim();const sm=(document.getElementById('sMode')||{}).value||'';
 return DB.projects.filter(p=>{
  if(fArea==='nl'&&p.location)return false;
  if(fArea&&fArea!=='nl'&&(fArea.startsWith('r:')?areaOf(p.area).region!==fArea.slice(2):p.area!==fArea))return false;
  if(fDev&&p.developer!==fDev)return false;
  if(fType&&!typeMatch(p,fType))return false;
  if(s){const alts=srchAlts(s);const base=sm==='u'?'':qNorm((sm==='p'?[p.name_ar,p.name_en]:sm==='d'?[devName(p.developer)]:[p.name_ar,p.name_en,devName(p.developer),p.district,p.brief,areaName(p.area),areaOf(p.area).rname]).join(' '));const uh=(sm===''||sm==='u')?unitHay(p):'';if(!(base&&base.includes(s))&&!alts.some(a=>uh.includes(a)))return false}
  return true}).map(p=>{p._pi=priceInfo(p,s&&sm!=='p'&&sm!=='d'?srchAlts(s):null);return p}).filter(p=>{
  const ov=(r,f)=>!r?false:!((f[0]!=null&&r[1]<f[0])||(f[1]!=null&&r[0]>f[1]));
  if((fPpm[0]!=null||fPpm[1]!=null)&&!ov(p._pi.ppm,fPpm))return false;
  if((fPr[0]!=null||fPr[1]!=null)&&!ov(p._pi.pr,fPr))return false;
  if(typeof budgetActive==='function'&&budgetActive()){p._bf=budgetFit(p,s&&sm!=='p'&&sm!=='d'?srchAlts(s):null);if(!p._bf)return false}else p._bf=null;
  return true}).sort((a,b)=>{if(!fSort&&a._bf&&b._bf){const A=a._bf.top,B=b._bf.top;return BUD.sort==='month'?A.month-B.month:BUD.sort==='down'?A.down-B.down:(B.r.a-A.r.a)||(A.month-B.month)}if(fSort){const [k,d]=fSort.split('-');const va=a._pi[k],vb=b._pi[k];if(!va&&!vb)return (a.num||999)-(b.num||999);if(!va)return 1;if(!vb)return -1;return d==='asc'?va[0]-vb[0]||va[1]-vb[1]:vb[1]-va[1]||vb[0]-va[0]}return (a.num||999)-(b.num||999)});
}
// type filter: mixed projects show under both residential and commercial
function typeMatch(p,f){const T=String(p.type||'');const n=(typeof secCount==='function')?secCount(p):{r:0,c:0};
 const res=/سكني|فيلا/.test(T)||n.r>0,com=/تجاري|إداري|اداري|طبي/.test(T)||n.c>0;
 if(f==='سكني')return res;if(f==='تجاري')return com;if(f==='سكني + تجاري')return res&&com;
 if(f==='فيلات')return /فيلا/.test(T)||(p.units||[]).concat(p.inventory||[]).some(u=>/فيلا|villa|تاون|town|توين|twin|استاند|ستاند|standalone/i.test(u.type||''));
 return T===f}
// price range of a project (optionally only units matching a unit-type search)
function priceInfo(p,alts){const rows=[];const num=x=>{const m=String(x==null?'':x).replace(/,/g,'').match(/\d+(?:\.\d+)?/g);return m?m.map(Number):[]};
 const COM=/محل|تجاري|إداري|اداري|طبي|عياد|صيدلي|كافيه|مطعم|مكتب|retail|office|clinic|pharm/i;
 (p.inventory||[]).forEach(u=>{if(u.price>0)rows.push({t:[u.type,u.note].filter(Boolean).join(' '),a:+u.area||0,pr:+u.price})});
 (p.types||[]).forEach(t=>(t.areas||[]).forEach(a=>{if(a.price>0)rows.push({t:t.name,a:+a.area||0,pr:+a.price})}));
 (p.examples||[]).forEach(x=>{if(/كاش|cash/i.test([x.price,x.unit,x.down].join(' ')))return;const pr=num(x.price).filter(n=>n>=100000)[0];if(pr)rows.push({t:x.unit||'',a:num(x.area).filter(n=>n>=15&&n<2000)[0]||0,pr})});
 (p.units||[]).forEach(u=>{const tx=String(u.price||'');if(/ألف|الف/.test(tx)&&/\/\s*م|للمتر|م²|متر/.test(tx)){const n=num(tx)[0];if(n)rows.push({t:u.type||'',a:0,pr:0,ppm:n<1000?n*1000:n});return}
  const pr=num(tx).filter(n=>n>=100000)[0];if(pr)rows.push({t:u.type||'',a:num(u.area).filter(n=>n>=15&&n<2000)[0]||0,pr})});
 let R=rows,all=true;
 if(alts&&alts.length){R=rows.filter(r=>alts.some(x=>qNorm(r.t).includes(x)));all=false;if(!R.length)return {pr:null,ppm:null}}
 else{const res=rows.filter(r=>!COM.test(r.t));if(res.length&&res.length<rows.length){R=res}}
 const prs=R.filter(r=>r.pr>0).map(r=>r.pr),pps=R.map(r=>r.ppm||(r.a>0&&r.pr>0?Math.round(r.pr/r.a):0)).filter(x=>x>0);
 const rg=a=>a.length?[Math.min(...a),Math.max(...a)]:null;let ppm=rg(pps);
 if(all&&p.ppm&&p.ppm.min&&!(p.type==='تجاري'&&ppm)){const pm=[p.ppm.min,p.ppm.max||p.ppm.min];ppm=ppm?[Math.min(ppm[0],pm[0]),Math.max(ppm[1],pm[1])]:pm}
 return {pr:rg(prs),ppm}}
const fmtM=n=>n>=1e6?(+(n/1e6).toFixed(2))+' مليون':fmt(n);
const rgTxt=(r,f)=>!r?'':r[0]===r[1]?f(r[0]):f(r[0])+' – '+f(r[1]);
function pinIcon(p){return L.divIcon({className:'',iconSize:[34,34],iconAnchor:[17,17],html:`<div class="pin ${p.location&&p.location.approx?'ap':''} ${sel===p.id?'sel':''}" style="background:${col(p)}">${esc(p.num||'•')}</div>`})}
function drawPins(){
 gPins.clearLayers();for(const k in markers)delete markers[k];
 const cmpOn=cmpSet.size>0&&!cmpMapAll;
 const ids=cmpOn?new Set(cmpSet):new Set(filtered().filter(p=>!hidPins.has(p.id)).map(p=>p.id));
 if(sel)ids.add(sel);
 const cb=document.getElementById('cmpOnly');if(cb)cb.style.display=cmpOn?'block':'none';
 DB.projects.forEach(p=>{if(!p.location||!ids.has(p.id))return;
  const m=L.marker([p.location.lat,p.location.lng],{icon:pinIcon(p),draggable:edit,zIndexOffset:sel===p.id?1000:0});
  m.bindTooltip(`${esc(p.name_ar)}<small>${esc(devName(p.developer))}</small>`,{permanent:(map.getZoom()>=14||sel===p.id||(typeof cmpSet!=='undefined'&&cmpSet.has(p.id))),direction:'right',offset:[16,0],className:'plbl'});
  m.on('click',()=>openProject(p.id,false));
  m.on('dragend',e=>{const ll=e.target.getLatLng();p.location.lat=+ll.lat.toFixed(6);p.location.lng=+ll.lng.toFixed(6);p.location.approx=false;p.updated=today;p._localEdit=1;save();toast('اتحدد مكان '+p.name_ar)});
  m.addTo(gPins);markers[p.id]=m});
}
function drawList(){
 const L_=filtered();$('#stats').textContent=`${DB.projects.length} مشروع · ${DB.developers.length} مطور · ${DB.projects.filter(p=>!p.location).length} بدون موقع`;
 $('#list').innerHTML=L_.map(p=>`<div class="card ${sel===p.id?'sel':''} ${hidPins.has(p.id)?'hid':''}" data-id="${esc(p.id)}"><div class="num" style="background:${col(p)}">${esc(p.num||'•')}</div><div><b>${esc(p.name_ar)}${p.location&&p.location.approx?'<span class="tag ap">تقريبي</span>':''}${!p.location?'<span class="tag nl">بدون موقع</span>':''}</b><div class="dev" style="color:${col(p)}">${esc(devName(p.developer))}</div><div class="meta">${esc([p.district,p.type,p.status].filter(Boolean).join(' · '))}</div>${typeof budgetLine==='function'?budgetLine(p):''}${p._pi&&(p._pi.pr||p._pi.ppm)?`<div class="pline">${p._pi.pr?`<span>💰 ${rgTxt(p._pi.pr,fmtM)}</span>`:''}${p._pi.ppm?`<span>📐 ${rgTxt(p._pi.ppm,fmt)} ج/م²</span>`:''}</div>`:''}${(()=>{const h=q.trim()?unitHits(p,srchAlts(qNorm(q).trim())):[];return h.length?`<div class="uhit">🔎 فيه: ${esc(h.join(' · '))}</div>`:''})()}</div><button class="eye ${hidPins.has(p.id)?'off':''}" data-e="${esc(p.id)}" title="${hidPins.has(p.id)?'مخفي من الخريطة – اضغط لإظهاره':'ظاهر على الخريطة – اضغط لإخفائه'}">${hidPins.has(p.id)?'🙈':'👁'}</button><button class="cmp ${cmpSet.has(p.id)?'on':''}" data-c="${esc(p.id)}">${cmpSet.has(p.id)?'✓ مقارنة':'+ قارن'}</button></div>`).join('')||'<p style="padding:20px;color:#64748b">مفيش نتايج</p>';
}
function refresh(){drawList();drawPins();if(typeof histTick==='function')histTick()}
$('#list').addEventListener('click',e=>{const ey=e.target.closest('.eye');if(ey){e.stopPropagation();const id=ey.dataset.e;hidPins.has(id)?hidPins.delete(id):hidPins.add(id);saveHid();refresh();return}const b=e.target.closest('.cmp');if(b){e.stopPropagation();toggleCmp(b.dataset.c);return}const c=e.target.closest('.card');if(c)openProject(c.dataset.id,true)});
$('#search').addEventListener('input',e=>{q=e.target.value;refresh()});
function drawAreaChips(){const box=$('#areaChips');if(!box)return;const P=DB.projects,n=f=>P.filter(f).length;let h=`<span class="chip${fArea===''?' on':''}" data-a="">الكل <i>${P.length}</i></span>`;
 regionsList().forEach(r=>{const c=n(p=>areaOf(p.area).region===r.id);if(r.areas.length>1){h+=`<span class="chip rg${fArea==='r:'+r.id?' on':''}" data-a="r:${r.id}">${esc(r.name)} كله <i>${c}</i></span>`;r.areas.forEach(a=>{h+=`<span class="chip sub${fArea===a.id?' on':''}" data-a="${a.id}">${esc(a.name)} <i>${n(p=>p.area===a.id)}</i></span>`})}else{const a=r.areas[0];h+=`<span class="chip${fArea===a.id?' on':''}${c?'':' empty'}" data-a="${a.id}">${esc(a.name)} <i>${c}</i></span>`}});
 h+=`<span class="chip${fArea==='nl'?' on':''}" data-a="nl">بدون موقع <i>${n(p=>!p.location)}</i></span>`;box.innerHTML=h}
drawAreaChips();
$('#areaChips').addEventListener('click',e=>{const c=e.target.closest('.chip');if(!c)return;fArea=c.dataset.a;document.querySelectorAll('#areaChips .chip').forEach(x=>x.classList.toggle('on',x===c));refresh()});
function fillDevSelect(){$('#fDev').innerHTML='<option value="">كل المطورين</option>'+DB.developers.map(d=>`<option value="${esc(d.id)}">${esc(d.name)}</option>`).join('')}
$('#fDev').addEventListener('change',e=>{fDev=e.target.value;refresh()});
$('#fType').addEventListener('change',e=>{fType=e.target.value;refresh()});

// ---------- price filters & sorting ----------
(function(){const rd=(id,kind)=>{const v=parseFloat(String($('#'+id).value).replace(/,/g,''));if(!(v>0))return null;return kind==='pr'?(v<1000?v*1e6:v):(v<1000?v*1000:v)};
 let t=0;const upd=()=>{clearTimeout(t);t=setTimeout(()=>{fPpm=[rd('fPpmLo','ppm'),rd('fPpmHi','ppm')];fPr=[rd('fPrLo','pr'),rd('fPrHi','pr')];fSort=$('#fSort').value;$('#priceRow').classList.toggle('act',!!(fSort||fPpm.some(x=>x!=null)||fPr.some(x=>x!=null)));refresh()},350)};
 ['fPpmLo','fPpmHi','fPrLo','fPrHi'].forEach(id=>$('#'+id).addEventListener('input',upd));$('#fSort').addEventListener('change',upd);
 $('#fPClear').onclick=()=>{['fPpmLo','fPpmHi','fPrLo','fPrHi'].forEach(id=>$('#'+id).value='');$('#fSort').value='';upd()};
 window.priceFiltersClear=()=>{['fPpmLo','fPpmHi','fPrLo','fPrHi'].forEach(id=>$('#'+id).value='');$('#fSort').value='';fPpm=[null,null];fPr=[null,null];fSort='';$('#priceRow').classList.remove('act')};
 window.priceFiltersSet=st=>{const set=(id,v,k)=>{$('#'+id).value=v==null?'':(k==='pr'?+(v/1e6).toFixed(3):+(v/1000).toFixed(3))};set('fPpmLo',st.ppm[0],'ppm');set('fPpmHi',st.ppm[1],'ppm');set('fPrLo',st.pr[0],'pr');set('fPrHi',st.pr[1],'pr');$('#fSort').value=st.sort||'';fPpm=st.ppm.slice();fPr=st.pr.slice();fSort=st.sort||'';$('#priceRow').classList.toggle('act',!!(fSort||fPpm.some(x=>x!=null)||fPr.some(x=>x!=null)))};})();
