// ===== طرق عرض المشاريع + الفلاتر اللي بتستخبى مع الاسكرول =====
// ملف من ملفات أطلس المشاريع – بيتحمل بعد 22-price-editor.js وقبل 99-boot.js
// طرق العرض: ▦ شبكة (الافتراضي) · ☰ قايمة مختصرة · 🖼 كروت بالصور · 📊 جدول بأعمدة تترتب
// كل صف/كارت بيفضل «.card» وعليه data-id، فالضغط على المشروع و«+ قارن» و👁 شغالين زي ما هم.

var VIEW_KEY='atlas_view',VIEWS=[['grid','▦','شبكة'],['list','☰','قايمة'],['gallery','🖼','صور'],['table','📊','جدول']];
var vMode='grid';try{const v=localStorage.getItem(VIEW_KEY);if(VIEWS.some(x=>x[0]===v))vMode=v}catch(e){}
var vSort={k:'',dir:1};

// أحسن صورة للمشروع (رندر أو صورة جوية الأول، والماستر بلان والفلايرز آخر حاجة)
function vImg(p){const ok=(p.images||[]).filter(i=>i&&i.src&&!/location\.(jpg|png)$/i.test(i.src)&&!String(i.src).startsWith('idb:'));
 const sc=i=>{const t=(i.src+' '+(i.caption||'')).toLowerCase();return /render|aerial|رندر|منظور|lagoon|day|night|front|corner/.test(t)?0:/masterplan|ماستر/.test(t)?1:/plan|flyer|offer|logo|hotline|مسقط|عرض|بوستر|unit/.test(t)?4:2};
 const im=ok.slice().sort((a,b)=>sc(a)-sc(b))[0];return im?String(im.src).replace(/"/g,'%22'):''}
function vPI(p){return p._pi||(typeof priceInfo==='function'?priceInfo(p):{pr:null,ppm:null})}

// ---------- الشريط اللي فوق القايمة ----------
(function(){const list=$('#list');if(!list||$('#vbar'))return;const bar=document.createElement('div');bar.id='vbar';
 bar.innerHTML=`<span id="vCount" class="vcount"></span><button type="button" class="light" id="vFilt" title="اظهر/اخفي الفلاتر">⚙ الفلاتر <i id="vFn"></i></button><span class="vseg">${VIEWS.map(([k,ic,t])=>`<button type="button" data-v="${k}" title="عرض ${t}">${ic}<span> ${t}</span></button>`).join('')}</span>`;
 list.parentNode.insertBefore(bar,list);
 bar.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b){vMode=b.dataset.v;try{localStorage.setItem(VIEW_KEY,vMode)}catch(err){}refresh();return}
  if(e.target.closest('#vFilt')){const comp=document.body.classList.contains('fcomp');if(comp){document.body.classList.remove('fcomp');fPin=true}else{document.body.classList.add('fcomp');fPin=false}}});
})();

// كام فلتر شغال دلوقتي (عشان يبان على زرار الفلاتر وهي مستخبية)
function vActive(){let n=0;if(typeof q==='string'&&q.trim())n++;if(fArea)n++;if(fDev)n++;if(fType)n++;
 if(typeof fPpm!=='undefined'&&fPpm.some(x=>x!=null))n++;if(typeof fPr!=='undefined'&&fPr.some(x=>x!=null))n++;if(typeof fSort!=='undefined'&&fSort)n++;
 if(typeof BUD!=='undefined'&&(BUD.down||BUD.month))n++;return n}

// ---------- الجدول ----------
var V_COLS=[['num','#'],['name','المشروع'],['dev','المطور'],['area','المنطقة'],['type','النوع'],['ppm','سعر المتر'],['pr','أقل سعر'],['del','التسليم'],['act','']];
function vKey(p,k){const pi=vPI(p);switch(k){case 'num':return +p.num||9999;case 'name':return p.name_ar||'';case 'dev':return devName(p.developer)||'';case 'area':return (typeof areaName==='function'?areaName(p.area):p.area)||'';
 case 'type':return p.type||'';case 'ppm':return pi.ppm?pi.ppm[0]:Infinity;case 'pr':return pi.pr?pi.pr[0]:Infinity;case 'del':{const m=String(p.delivery||'').match(/20\d\d/);const y=String(p.delivery||'').match(/(\d+(?:\.\d+)?)\s*(?:سن|سنة|سنين)/);return m?+m[0]:y?2026+ +y[1]:/فوري|استلام|جاهز/.test(p.delivery||'')?2026:9999}}return ''}
function vTable(L_){let R=L_.slice();if(vSort.k&&vSort.k!=='act'){const k=vSort.k;R.sort((a,b)=>{const x=vKey(a,k),y=vKey(b,k);return (typeof x==='number'&&typeof y==='number'?x-y:String(x).localeCompare(String(y),'ar'))*vSort.dir})}
 const th=V_COLS.map(([k,t])=>`<th${k!=='act'?` data-vs="${k}" class="${vSort.k===k?'on':''}"`:''}>${t}${vSort.k===k?(vSort.dir>0?' ▲':' ▼'):''}</th>`).join('');
 const rows=R.map(p=>{const pi=vPI(p);return `<tr class="card ${sel===p.id?'sel':''} ${hidPins.has(p.id)?'hid':''}" data-id="${esc(p.id)}">
  <td><span class="num" style="background:${col(p)}">${esc(p.num||'•')}</span></td><td><b>${esc(p.name_ar)}</b>${!p.location?'<span class="tag nl">بدون موقع</span>':''}</td>
  <td style="color:${col(p)}">${esc(devName(p.developer))}</td><td>${esc(typeof areaName==='function'?areaName(p.area):p.area)}</td><td>${esc(p.type||'')}</td>
  <td class="n">${pi.ppm?rgTxt(pi.ppm,fmt):'—'}</td><td class="n">${pi.pr?fmtM(pi.pr[0]):'—'}</td><td>${esc(String(p.delivery||'—').slice(0,40))}</td>
  <td class="act"><button class="cmp ${cmpSet.has(p.id)?'on':''}" data-c="${esc(p.id)}">${cmpSet.has(p.id)?'✓':'+ قارن'}</button></td></tr>`}).join('');
 return R.length?`<div class="vtw"><table class="vtab"><thead><tr>${th}</tr></thead><tbody>${rows}</tbody></table></div>`:'<p style="padding:20px;color:#64748b">مفيش نتايج</p>'}

// ---------- لف drawList ----------
(function(){const _dl=drawList;drawList=function(){const list=$('#list');
 VIEWS.forEach(([k])=>list.classList.toggle('v-'+k,k===vMode));
 let L_=null;
 if(vMode==='table'){L_=filtered();$('#stats').textContent=`${DB.projects.length} مشروع · ${DB.developers.length} مطور · ${DB.projects.filter(p=>!p.location).length} بدون موقع`;list.innerHTML=vTable(L_)}
 else{_dl.apply(this,arguments);
  if(vMode==='gallery'){const byId={};DB.projects.forEach(p=>byId[p.id]=p);list.querySelectorAll('.card[data-id]').forEach(c=>{const p=byId[c.dataset.id];if(!p)return;const src=vImg(p);
   const d=document.createElement('div');d.className='cimg'+(src?'':' noimg');if(src)d.style.backgroundImage=`url("${src}")`;else d.innerHTML=`<span>${esc(p.name_ar)}</span>`;
   const a=document.createElement('span');a.className='carea';a.textContent=typeof areaName==='function'?areaName(p.area):'';if(a.textContent)d.appendChild(a);c.insertBefore(d,c.firstChild)})}}
 const n=list.querySelectorAll('.card[data-id]').length;const c=$('#vCount');if(c)c.textContent=n+' مشروع';
 const fn=$('#vFn');if(fn){const a=vActive();fn.textContent=a?a:'';fn.style.display=a?'':'none'}
 document.querySelectorAll('#vbar [data-v]').forEach(b=>b.classList.toggle('on',b.dataset.v===vMode))}})();

$('#list').addEventListener('click',e=>{const h=e.target.closest('[data-vs]');if(!h)return;e.stopPropagation();const k=h.dataset.vs;if(vSort.k===k)vSort.dir=-vSort.dir;else{vSort.k=k;vSort.dir=1}refresh()},true);

// ---------- الفلاتر بتستخبى أول ما تعمل اسكرول، وترجع لما توصل لأول القايمة ----------
var fPin=false;
(function(){const list=$('#list');let raf=0;
 list.addEventListener('scroll',()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;const B=document.body,top=list.scrollTop;
  if(top<=8){if(B.classList.contains('fcomp')||fPin){B.classList.remove('fcomp');fPin=false}return}
  if(fPin||B.classList.contains('fcomp'))return;
  const fl=document.querySelector('#side .filters');const fh=fl?fl.offsetHeight:0;
  // نخبيها بس لو القايمة طويلة كفاية، عشان ماتفضلش تظهر وتختفي
  if(top>40&&list.scrollHeight-list.clientHeight>fh+80)B.classList.add('fcomp')})},{passive:true});
 // لو اتغيرت النتايج ورجعنا لأول القايمة، الفلاتر ترجع
 const _r=refresh;refresh=function(){const r=_r.apply(this,arguments);if(list.scrollTop<=8&&document.body.classList.contains('fcomp')&&!fPin)document.body.classList.remove('fcomp');return r};
})();
