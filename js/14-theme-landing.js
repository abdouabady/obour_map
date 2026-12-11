// ===== الثيم، قايمة الأدوات، صفحة الواجهة =====
// ملف من ملفات أطلس مشاريع العبور – بيتحمل بالترتيب من index.html (كل الملفات بتشارك نفس المتغيرات)
// ---------- theme ----------
var TH_ACC={gold:['#e0a800','#111'],teal:['#0ea5a4','#fff'],blue:['#2563eb','#fff'],violet:['#7c3aed','#fff'],rose:['#e11d48','#fff'],green:['#16a34a','#fff']};
function thApply(){let t='modern',a='gold';try{t=localStorage.getItem('atlas_theme')||'modern';a=localStorage.getItem('atlas_accent')||'gold'}catch(e){}
 document.body.classList.toggle('t-m',t!=='classic');document.body.classList.toggle('t-dark',t==='dark');
 const c=TH_ACC[a]||TH_ACC.gold;document.body.style.setProperty('--ac',t==='classic'?'':c[0]);document.body.style.setProperty('--acx',t==='classic'?'':c[1]);if(t==='classic'){document.body.style.removeProperty('--ac');document.body.style.removeProperty('--acx')}
 const pop=document.getElementById('thPop');if(pop){pop.querySelectorAll('[data-t]').forEach(x=>x.classList.toggle('on',x.dataset.t===t));pop.querySelectorAll('[data-a]').forEach(x=>x.classList.toggle('on',x.dataset.a===a))}
 if(sel&&$('#detail').style.display==='block')heroize(DB.projects.find(p=>p.id===sel))}
function heroize(p){const h=document.querySelector('#detail .dhead');if(!h||!p)return;h.classList.remove('hero');h.style.backgroundImage='';if(!document.body.classList.contains('t-m'))return;
 const ok=(p.images||[]).filter(i=>!/location\.(jpg|png)$/i.test(i.src)&&!String(i.src).startsWith('idb:'));const score=i=>{const t=(i.src+' '+(i.caption||'')).toLowerCase();return /render|aerial|رندر|منظور|lagoon|day|night|front|corner/.test(t)?0:/masterplan|ماستر/.test(t)?1:/aq-|img-/.test(t)&&!/plan|flyer|offer|logo|hotline|مسقط|عرض|بوستر/.test(t)?2:/plan|flyer|offer|logo|hotline|مسقط|عرض|بوستر|unit/.test(t)?4:3};const im=ok.sort((a,b)=>score(a)-score(b))[0];if(!im)return;
 h.classList.add('hero');h.style.backgroundImage=`linear-gradient(180deg,rgba(7,13,26,.55) 0%,rgba(7,13,26,.25) 45%,rgba(7,13,26,.85) 100%),url("${String(im.src).replace(/"/g,'%22')}")`}
(function(){const pop=document.createElement('div');pop.id='thPop';
 pop.innerHTML=`<h4>🎨 شكل الأطلس</h4><div class="th"><div data-t="modern"><i style="background:linear-gradient(135deg,#0f2a4a,#eef2f7)"></i>مودرن</div><div data-t="dark"><i style="background:linear-gradient(135deg,#070d1a,#17223b)"></i>داكن</div><div data-t="classic"><i style="background:linear-gradient(135deg,#0b1220,#f6f4ef)"></i>الكلاسيك</div></div><h4>اللون الأساسي</h4><div class="acs">${Object.entries(TH_ACC).map(([k,v])=>`<span data-a="${k}" style="background:${v[0]}"></span>`).join('')}</div>`;
 document.body.appendChild(pop);
 const b=document.createElement('button');b.id='bTheme';b.className='light';b.title='غيّر شكل الأطلس';b.textContent='🎨 الثيم';const tools=document.querySelector('header .tools');tools.insertBefore(b,document.getElementById('bEdit'));
 b.onclick=e=>{e.stopPropagation();if(pop.style.display==='block'){pop.style.display='none';return}const r=b.getBoundingClientRect();pop.style.display='block';pop.style.top=(r.bottom+8+window.scrollY)+'px';pop.style.left=Math.max(8,Math.min(window.innerWidth-280,r.left))+'px'};
 pop.addEventListener('click',e=>{e.stopPropagation();const t=e.target.closest('[data-t]'),a=e.target.closest('[data-a]');try{if(t)localStorage.setItem('atlas_theme',t.dataset.t);if(a)localStorage.setItem('atlas_accent',a.dataset.a)}catch(err){}thApply()});
 document.addEventListener('click',()=>pop.style.display='none');
 thApply()})();

(function(){const tools=document.querySelector('header .tools');if(!tools)return;const w=document.createElement('span');w.id='moreWrap';w.className='internal';
 w.innerHTML='<button class="light" id="bMore" title="أدوات البيانات">⚙️ أدوات ▾</button><div id="moreMenu"></div>';tools.appendChild(w);const m=w.querySelector('#moreMenu');
 ['bExport','bBackup'].forEach(id=>{const b=document.getElementById(id);if(b)m.appendChild(b)});const imp=document.getElementById('fImport');if(imp&&imp.parentElement)m.appendChild(imp.parentElement);
 w.querySelector('#bMore').onclick=e=>{e.stopPropagation();m.classList.toggle('open')};m.addEventListener('click',e=>{if(e.target.closest('button'))m.classList.remove('open')});document.addEventListener('click',()=>m.classList.remove('open'))})();

// ---------- price <-> price per m2 both ways (quote) ----------
$('#qPrice').addEventListener('input',()=>{const a=qAreaVal(),t=parseFloat($('#qPrice').value);if(a>0&&t>0)$('#qPpm').value=Math.round(t/a)});

// ---------- landing page ----------
function landingOpen(){const P=DB.projects;const L=document.getElementById('landing');
 const res=P.filter(p=>p.ppm&&p.type!=='تجاري'&&p.ppm.max<60000);const mn=res.length?Math.min(...res.map(p=>p.ppm.min)):0,mx=res.length?Math.max(...res.map(p=>p.ppm.max)):0;
 const score=p=>(p.ppm?3:0)+((p.plans||[]).length?2:0)+((p.inventory||[]).length?2:0)+(p.location&&!p.location.approx?1:0)+((p.images||[]).filter(i=>!/location\./.test(i.src)).length?2:0);
 const feat=P.filter(p=>(p.images||[]).some(i=>!/location\./.test(i.src)&&!String(i.src).startsWith('idb:'))).sort((a,b)=>score(b)-score(a)).slice(0,6);
 const cover=im=>String(((im.images||[]).find(i=>!/location\./.test(i.src)&&!String(i.src).startsWith('idb:'))||{}).src||'').replace(/"/g,'%22');
 const devs=DB.developers.map(d=>({d,n:P.filter(p=>p.developer===d.id).length})).filter(x=>x.n).sort((a,b)=>b.n-a.n).slice(0,10);
 const heroImg=(P.find(p=>p.id==='viale')&&'assets/viale/render-aerial.jpg')||cover(feat[0]||{});
 L.innerHTML=`<div class="lhero" style="background-image:linear-gradient(180deg,rgba(7,13,26,.35),rgba(7,13,26,.88)),url('${heroImg}')">
  <div class="lnav"><span class="lbrand"><b>◆</b> أطلس المشاريع</span><span class="lby">${esc($('#qBroker').value||'')}</span></div>
  <div class="lcopy"><h1>كل المشاريع<br>في مكان واحد</h1><p>الخريطة والأسعار وأنظمة السداد وعروض الأسعار – ${regionsList().map(r=>r.name).join(' · ')}.</p>
   <form class="lsearch" id="lSearch"><input id="lQ" placeholder="🔎 ابحث عن مشروع، مطور، أو نوع وحدة (عيادة، تاون هاوس، شقة…)" autocomplete="off"><button class="on" type="submit">بحث</button></form>
   <div class="lcta"><button class="on" data-l="map">🗺 استكشف الخريطة</button><button class="light" data-l="cmp">⚖️ قارن مشاريع</button><button class="light" data-l="quote">💰 اعمل عرض سعر</button></div></div>
  <div class="lstats"><button type="button" data-st="all" title="اعرض كل المشاريع"><b>${P.length}</b><span>مشروع</span></button><button type="button" data-st="dev" title="اعرض المطورين"><b>${new Set(P.map(p=>p.developer).filter(Boolean)).size}</b><span>مطور</span></button>${regionsList().map(r=>[r,P.filter(p=>areaOf(p.area).region===r.id).length]).filter(x=>x[1]).map(([r,n])=>`<button type="button" data-st="r:${esc(r.id)}" title="اعرض مشاريع ${esc(r.name)}"><b>${n}</b><span>في ${esc(r.name)}</span></button>`).join('')}${mn?`<button type="button" data-st="ppm" title="المشاريع السكني من الأرخص في سعر المتر"><b>${fmt(mn)} – ${fmt(mx)}</b><span>سعر متر السكني (ج)</span></button>`:''}</div><div id="lDevs" class="ldevs" hidden></div></div>
 <div class="lsec"><h2>مشاريع مختارة</h2><div class="lgrid">${feat.map(p=>`<div class="lcard" data-p="${esc(p.id)}"><div class="limg" style="background-image:url('${cover(p)}')"><span>${esc(areaName(p.area))}</span></div><div class="lbody"><b>${esc(p.name_ar)}</b><small>${esc(devName(p.developer))}</small><div class="lmeta">${p.ppm?`<span>${p.ppm.min===p.ppm.max?fmt(p.ppm.min):fmt(p.ppm.min)+' – '+fmt(p.ppm.max)} ج/م²</span>`:''}${p.type?`<span>${esc(p.type)}</span>`:''}${p.delivery?`<span>🗝 ${esc(String(p.delivery).slice(0,22))}</span>`:''}</div></div></div>`).join('')}</div></div>
 <div class="lsec"><h2>المطورين</h2><div class="ldevs">${devs.map(x=>`<span data-d="${esc(x.d.id)}">${esc(x.d.name)} <i>${x.n}</i></span>`).join('')}</div></div>
 <div class="lfoot"><label><input type="checkbox" id="lShow" ${landingPref()?'checked':''}> افتح الأطلس على الصفحة دي كل مرة</label><span>الأسعار تقديرية وقابلة للتغيير – يتم التأكيد مع المطور قبل التعاقد</span></div>`;
 L.style.display='block';L.scrollTop=0;
 L.querySelector('#lSearch').onsubmit=e=>{e.preventDefault();const v=L.querySelector('#lQ').value.trim();L.style.display='none';goHome();if(v){q=v;$('#search').value=v;refresh();const n=filtered().length;toast(n?`${n} نتيجة لـ «${v}»`:`مفيش نتايج لـ «${v}»`)}$('#search').focus()};
 setTimeout(()=>{const i=L.querySelector('#lQ');if(i)i.focus()},100);
 L.querySelector('#lShow').onchange=e=>{try{localStorage.setItem('atlas_landing',e.target.checked?'1':'0')}catch(err){}};
 L.onclick=e=>{const st=e.target.closest('[data-st]');if(st){lStat(st.dataset.st,L);return}const b=e.target.closest('[data-l]'),c=e.target.closest('[data-p]'),d=e.target.closest('[data-d]');if(!b&&!c&&!d)return;L.style.display='none';
  if(b&&b.dataset.l==='quote')openQuote();if(b&&b.dataset.l==='cmp')toast('دوس «+ قارن» جنب مشروعين أو تلاتة في القايمة، وبعدين «قارن» تحت');if(b&&b.dataset.l==='map'){goHome();setMap(true)}
  if(c)openProject(c.dataset.p,true);if(d)openDev(d.dataset.d)}}
function landingPref(){try{return localStorage.getItem('atlas_landing')!=='0'}catch(e){return true}}
(function(){const L=document.createElement('div');L.id='landing';document.body.appendChild(L);
 const b=document.createElement('button');b.className='light';b.id='bLanding';b.textContent='✨ الواجهة';b.title='صفحة الواجهة';const t=document.querySelector('header .tools');t.insertBefore(b,t.firstChild);b.onclick=landingOpen;
 if(landingPref()&&!location.hash)setTimeout(landingOpen,50)})();

// ---------- مربعات الأرقام في الصفحة الرئيسية = زراير ----------
function lStat(k,L){
 if(k==='dev'){const box=L.querySelector('#lDevs');if(!box)return;if(!box.hidden){box.hidden=true;return}
  const cnt={};DB.projects.forEach(p=>{if(p.developer)cnt[p.developer]=(cnt[p.developer]||0)+1});
  const ds=Object.keys(cnt).map(id=>({id,n:cnt[id],name:devName(id)})).sort((a,b)=>b.n-a.n||String(a.name).localeCompare(String(b.name),'ar'));
  box.innerHTML=`<div class="ldh"><b>المطورين (${ds.length})</b><button type="button" class="light" data-ldx>✕</button></div><div class="ldg">${ds.map(d=>`<button type="button" data-ld="${esc(d.id)}">${esc(d.name)} <i>${d.n}</i></button>`).join('')}</div>`;
  box.hidden=false;box.onclick=ev=>{ev.stopPropagation();if(ev.target.closest('[data-ldx]')){box.hidden=true;return}const b=ev.target.closest('[data-ld]');if(!b)return;L.style.display='none';goHome();openDev(b.dataset.ld)};
  box.scrollIntoView({behavior:'smooth',block:'nearest'});return}
 L.style.display='none';goHome();
 if(k.startsWith('r:')){fArea=k;if(typeof drawAreaChips==='function')drawAreaChips();document.querySelectorAll('#areaChips .chip').forEach(x=>x.classList.toggle('on',x.dataset.a===k))}
 if(k==='ppm'){fType='سكني';$('#fType').value='سكني';if(window.priceFiltersSet)priceFiltersSet({ppm:[null,null],pr:[null,null],sort:'ppm-asc'});else{fSort='ppm-asc';$('#fSort').value='ppm-asc'}}
 refresh()}
