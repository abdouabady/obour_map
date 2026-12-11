// ===== المساحة اليدوية، المقارنة على الخريطة، إظهار وإخفاء المشاريع =====
// ملف من ملفات أطلس مشاريع العبور – بيتحمل بالترتيب من index.html (كل الملفات بتشارك نفس المتغيرات)
// ---------- manual area (edit mode) ----------
function qAreaManual(){const a=parseFloat($('#qAreaM').value),m=parseFloat($('#qPpm').value);$('#qPrice').value=(a>0&&m>0)?Math.round(a*m):'';qCalc()}
// ---------- compare: show only compared on map ----------
function cmpFit(){if(!cmpSet.size||cmpMapAll)return;const pts=[...cmpSet].map(id=>DB.projects.find(p=>p.id===id)).filter(p=>p&&p.location).map(p=>[p.location.lat,p.location.lng]);if(pts.length===1)map.setView(pts[0],Math.max(map.getZoom(),15));else if(pts.length>1)map.fitBounds(pts,{padding:[60,60],maxZoom:16})}
$('#cmpShowAll').onclick=()=>{cmpMapAll=true;drawPins()};
// ---------- visibility manager ----------
function visDraw(){const P=DB.projects;const st=ids=>{const h=ids.filter(id=>hidPins.has(id)).length;return h===0?'all':h===ids.length?'none':'some'};
 const chip=(key,lbl,ids)=>{const s=st(ids);return `<label class="chip ${s==='all'?'on':''}" style="${s==='some'?'border-style:dashed':''}"><input type="checkbox" data-g="${esc(key)}" ${s!=='none'?'checked':''} hidden>${esc(lbl)} (${ids.length-ids.filter(i=>hidPins.has(i)).length}/${ids.length})</label>`};
 const grp={};P.forEach(p=>{(grp['a:'+p.area]=grp['a:'+p.area]||[]).push(p.id);(grp['t:'+(p.type||'—')]=grp['t:'+(p.type||'—')]||[]).push(p.id);(grp['d:'+p.developer]=grp['d:'+p.developer]||[]).push(p.id)});
 visDraw.grp=grp;
 $('#visArea').innerHTML=AREAS.filter(a=>grp['a:'+a.id]).map(a=>chip('a:'+a.id,a.name,grp['a:'+a.id])).join('');
 $('#visType').innerHTML=Object.keys(grp).filter(k=>k.startsWith('t:')).map(k=>chip(k,k.slice(2),grp[k])).join('');
 const devs=Object.keys(grp).filter(k=>k.startsWith('d:')).sort((a,b)=>grp[b].length-grp[a].length);
 $('#visDev').innerHTML=devs.map(k=>{const ids=grp[k];const s=st(ids);return `<div class="vgrp"><label><input type="checkbox" data-g="${esc(k)}" ${s!=='none'?'checked':''} ${s==='some'?'data-ind="1"':''}> ${esc(devName(k.slice(2)))} (${ids.length})</label><div class="vprj">${ids.map(id=>{const p=P.find(x=>x.id===id);return `<label><input type="checkbox" data-p="${esc(id)}" ${hidPins.has(id)?'':'checked'}> ${esc(p.name_ar)}${p.location?'':' <small class="muted">(بدون موقع)</small>'}</label>`}).join('')}</div></div>`}).join('');
 document.querySelectorAll('#visDev input[data-ind]').forEach(i=>i.indeterminate=true)}
function visSet(ids,show){ids.forEach(id=>show?hidPins.delete(id):hidPins.add(id));saveHid();visDraw();refresh()}
$('#bVis').onclick=()=>{visDraw();$('#visModal').style.display='block'};
$('#visClose').onclick=()=>$('#visModal').style.display='none';
$('#visModal').addEventListener('click',e=>{if(e.target.id==='visModal')$('#visModal').style.display='none'});
$('#visModal').addEventListener('change',e=>{const t=e.target;if(t.dataset.p){visSet([t.dataset.p],t.checked);return}if(t.dataset.g){visSet(visDraw.grp[t.dataset.g]||[],t.checked)}});
$('#visAll').onclick=()=>visSet(DB.projects.map(p=>p.id),true);
$('#visNone').onclick=()=>visSet(DB.projects.map(p=>p.id),false);
$('#visInv').onclick=()=>{DB.projects.forEach(p=>hidPins.has(p.id)?hidPins.delete(p.id):hidPins.add(p.id));saveHid();visDraw();refresh()};
$('#visFilt').onclick=()=>{const f=new Set(filtered().map(p=>p.id));hidPins=new Set(DB.projects.filter(p=>!f.has(p.id)).map(p=>p.id));saveHid();visDraw();refresh();toast('ظاهر على الخريطة '+f.size+' مشروع')};
