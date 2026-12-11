// ===== بحث الخريطة، الرئيسية، زرار الرجوع =====
// ملف من ملفات أطلس مشاريع العبور – بيتحمل بالترتيب من index.html (كل الملفات بتشارك نفس المتغيرات)
// ---------- map search (projects / developers) ----------
(function(){const box=$('#msearch'),inp=$('#msQ'),res=$('#msRes');let mode='',act=0,items=[];
 if(window.L){L.DomEvent.disableClickPropagation(box);L.DomEvent.disableScrollPropagation(box)}
 const draw=()=>{const t=qNorm(inp.value).trim();if(!t){res.style.display='none';items=[];return}
  const al=srchAlts(t);const P=mode==='d'?[]:DB.projects.filter(p=>qNorm([p.name_ar,p.name_en].join(' ')).includes(t)||(mode===''&&al.some(a=>unitHay(p).includes(a)))).map(p=>({k:'p',id:p.id,h:`📍 ${esc(p.name_ar)}${p.name_en?' <span style="color:#64748b">'+esc(p.name_en)+'</span>':''}<small>${(()=>{const h=unitHits(p,al);return h.length&&!qNorm(p.name_ar+' '+(p.name_en||'')).includes(t)?'فيه: '+esc(h.slice(0,2).join(' · '))+' · ':''})()}${esc(devName(p.developer))}${p.location?'':' · بدون موقع'}${hidPins.has(p.id)?' · مخفي من الخريطة':''}</small>`}));
  const D=mode==='p'?[]:DB.developers.filter(d=>qNorm(d.name).includes(t)).map(d=>{const n=DB.projects.filter(p=>p.developer===d.id).length;return{k:'d',id:d.id,h:`🏢 ${esc(d.name)}<small>${n} مشروع – اضغط لعرض مشاريعه بس</small>`}});
  items=(mode==='d'?D:mode==='p'?P:[...D,...P]).slice(0,15);act=0;
  res.innerHTML=items.length?items.map((x,i)=>`<div data-i="${i}" class="${i===act?'act':''}">${x.h}</div>`).join(''):'<div style="cursor:default;color:#64748b">مفيش نتايج</div>';res.style.display='block'};
 const pick=i=>{const x=items[i];if(!x)return;res.style.display='none';
  if(x.k==='p'){inp.value=(DB.projects.find(p=>p.id===x.id)||{}).name_ar||'';openProject(x.id,true)}
  else{inp.value=devName(x.id);openDev(x.id)}};
 inp.addEventListener('input',draw);inp.addEventListener('focus',draw);
 inp.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){if(!items.length)return;act=(act+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;res.querySelectorAll('div[data-i]').forEach((d,i)=>d.classList.toggle('act',i===act));e.preventDefault()}else if(e.key==='Enter'){pick(act)}else if(e.key==='Escape'){inp.value='';res.style.display='none'}});
 res.addEventListener('click',e=>{const d=e.target.closest('div[data-i]');if(d)pick(+d.dataset.i)});
 $('#msMode').addEventListener('click',e=>{const c=e.target.closest('span[data-m]');if(!c)return;mode=c.dataset.m;$('#msMode').querySelectorAll('span').forEach(x=>x.classList.toggle('on',x===c));draw();inp.focus()});
 document.addEventListener('click',e=>{if(!box.contains(e.target))res.style.display='none'});
})();
$('#sMode').onchange=refresh;

// ---------- home ----------
function goHome(){if($('#qModal').style.display==='block'&&(($('#qPrice').value||'').trim()||($('#qClient').value||'').trim()||$('#qArea').value)&&!confirm('عرض السعر مفتوح، ولو رجعت للرئيسية هيتقفل والبيانات اللي كتبتها هتضيع.\nترجع للرئيسية؟'))return;
 ['#qModal','#cmpModal','#visModal'].forEach(id=>{const e=$(id);if(e)e.style.display='none'});
 $('#detail').style.display='none';sel=null;selDev=null;q='';$('#search').value='';priceFiltersClear();if(window.budgetClear)budgetClear();$('#sMode').value='';fArea='';fDev='';fType='';$('#fDev').value='';$('#fType').value='';
 document.querySelectorAll('#areaChips .chip').forEach(x=>x.classList.toggle('on',x.dataset.a===''));
 $('#msQ').value='';$('#msRes').style.display='none';if(cmpSet.size)cmpMapAll=true;refresh();$('#list').scrollTop=0;
 map.flyToBounds(homeBounds(),{padding:[10,10],duration:1})}
$('#bHome').onclick=goHome;
(function(){const C=L.Control.extend({options:{position:'topleft'},onAdd(){const d=L.DomUtil.create('div','leaflet-bar');const a=L.DomUtil.create('a','homebtn',d);a.href='#';a.title='رجوع للرئيسية';a.innerHTML='🏠';L.DomEvent.on(a,'click',e=>{L.DomEvent.stop(e);goHome()});const b=L.DomUtil.create('a','homebtn',d);b.href='#';b.title='رجوع خطوة';b.innerHTML='↩';L.DomEvent.on(b,'click',e=>{L.DomEvent.stop(e);goBack()});return d}});new C().addTo(map)})();

// ---------- back history (last 10 steps) ----------
var hist=[],histRestoring=false,histT=0;
function histSnap(){return{sel,dv:selDev,q,sm:$('#sMode').value,fArea,fDev,fType,pf:{ppm:fPpm.slice(),pr:fPr.slice(),sort:fSort}}}
function histKey(st){return JSON.stringify([st.pf||null,st.sel,st.dv||null,st.q,st.sm,st.fArea,st.fDev,st.fType])}
function histPush(){const st=histSnap();const c=map.getCenter();st.c=[c.lat,c.lng];st.z=map.getZoom();if(hist.length&&histKey(hist[hist.length-1])===histKey(st))return;hist.push(st);while(hist.length>11)hist.shift();histBtn()}
function histTick(){if(histRestoring)return;clearTimeout(histT);histT=setTimeout(()=>{if(!histRestoring)histPush()},500)}
function histBtn(){const n=Math.max(0,hist.length-1);const b=$('#bBack');if(b){b.disabled=!n;b.style.opacity=n?1:.5;b.title=n?('رجوع خطوة – متاح '+n+' خطوة'):'مفيش خطوات ترجعلها'}}
map.on('moveend',()=>{if(!histRestoring&&hist.length){const c=map.getCenter();hist[hist.length-1].c=[c.lat,c.lng];hist[hist.length-1].z=map.getZoom()}});
function goBack(){clearTimeout(histT);if(histKey(histSnap())!==histKey(hist[hist.length-1]||{}))histPush();if(hist.length<2){toast('مفيش خطوات ترجعلها');return}
 hist.pop();const st=hist[hist.length-1];histRestoring=true;
 sel=null;q=st.q;$('#search').value=st.q;$('#sMode').value=st.sm;fArea=st.fArea;fDev=st.fDev;fType=st.fType;$('#fDev').value=st.fDev;$('#fType').value=st.fType;
 document.querySelectorAll('#areaChips .chip').forEach(x=>x.classList.toggle('on',x.dataset.a===st.fArea));
 if(st.pf)priceFiltersSet(st.pf);selDev=null;if(st.sel&&DB.projects.some(p=>p.id===st.sel))openProject(st.sel,null);else if(st.dv){openDev(st.dv,true);q=st.q;$('#search').value=st.q;fArea=st.fArea;refresh()}else{$('#detail').style.display='none';refresh()}
 if(st.c)map.flyTo(st.c,st.z,{duration:.8});
 setTimeout(()=>{histRestoring=false;histBtn()},900)}
$('#bBack').onclick=goBack;
/* (اتنقلت لـ js/99-boot.js) */
