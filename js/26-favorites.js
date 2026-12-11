// ===== ⭐ المفضلة: تحفظ شقة من صفحة المشروع وتلاقيها في الصفحة الرئيسية =====
// ملف من ملفات أطلس المشاريع – بيتحمل بعد 25-legal.js
// النجمة بتظهر جنب: الوحدات المتاحة بالكود، المساحات وأسعارها، كروت «عروض وأسعار جاهزة»، واختيار الوحدة في «أنظمة السداد».
// المفضلة محفوظة في المتصفح (localStorage «atlas_favs») – مش جوه ملف البيانات، فمش بتروح لزميلك ولا بتتمسح مع تحديث البيانات.

var FAV_KEY='atlas_favs';
function favAll(){try{const a=JSON.parse(localStorage.getItem(FAV_KEY)||'[]');return Array.isArray(a)?a:[]}catch(e){return []}}
function favSave(a){try{localStorage.setItem(FAV_KEY,JSON.stringify(a))}catch(e){toast('مقدرتش أحفظ المفضلة في المتصفح ده')}}
// المفضلة الجاهزة من data/favorites.js: كل وحدة بتتضاف مرة واحدة بس (لو شلتها مش بترجع)
(function(){const S=window.FAV_SEED;if(!Array.isArray(S)||!S.length)return;let seen=[];try{seen=JSON.parse(localStorage.getItem('atlas_favs_seen')||'[]')}catch(e){}
 let a=favAll();(window.FAV_DROP||[]).forEach(id=>{const k='drop:'+id;if(seen.includes(k))return;seen.push(k);const n0=a.length;a=a.filter(f=>f.id!==id);if(a.length!==n0)favSave(a)});
 const have=new Set(a.map(f=>f.id));let n=0;S.forEach(f=>{if(!f||!f.id||seen.includes(f.id))return;seen.push(f.id);if(!have.has(f.id)){a.push(f);n++}});
 if(n)favSave(a);try{localStorage.setItem('atlas_favs_seen',JSON.stringify(seen))}catch(e){}if(n)setTimeout(()=>toast(`⭐ اتضاف ${n} وحدة للمفضلة`),1500)})();
const favId=o=>[o.pid,o.code||'',Math.round(+o.area||0),Math.round(+o.price||0)].join('|');
const favHas=o=>favAll().some(f=>f.id===favId(o));
function favToggle(o){const a=favAll(),id=favId(o),i=a.findIndex(f=>f.id===id);
 if(i>=0){a.splice(i,1);favSave(a);toast('اتشالت من المفضلة');return false}
 const p=DB.projects.find(x=>x.id===o.pid);a.unshift(Object.assign({},o,{id,added:today,pname:p?p.name_ar:'',cat:typeof secCur==='function'&&p?(secCur(p)||''):''}));favSave(a);toast('⭐ اتحفظت في المفضلة – هتلاقيها في الصفحة الرئيسية');return true}
const favBtn=o=>`<button type="button" class="favb${favHas(o)?' on':''}" title="${favHas(o)?'شيلها من المفضلة':'احفظها في المفضلة'}" data-fv='${esc(JSON.stringify(o))}'>${favHas(o)?'★':'☆'}</button>`;

// ---------- النجوم جوه صفحة المشروع ----------
function favDecorate(){const D=$('#detail');if(!D||D.style.display==='none')return;const p=D._upP||DB.projects.find(x=>x.id===sel);if(!p)return;
 // الوحدات المتاحة بالكود + المساحات وأسعارها
 D.querySelectorAll('button.use[data-uq],button.use[data-ua]').forEach(b=>{if(b.parentNode.querySelector('.favb'))return;let o=null;
  if(b.dataset.uq!==''&&b.dataset.uq!=null&&p.inventory&&p.inventory[+b.dataset.uq]){const u=p.inventory[+b.dataset.uq];o={pid:p.id,lbl:[u.type,u.floor&&('الدور '+u.floor),u.view].filter(Boolean).join(' · ')||'وحدة',area:+u.area,price:+u.price,code:u.code||''}}
  else if(b.dataset.ua){o={pid:p.id,lbl:(upSel&&upSel[p.id])||'وحدة',area:+b.dataset.ua,price:+b.dataset.up,code:''}}
  if(o&&o.area>0&&o.price>0)b.insertAdjacentHTML('beforebegin',favBtn(o))});
 // كروت عروض وأسعار جاهزة
 D.querySelectorAll('.exsec .exc').forEach(c=>{if(c.querySelector('.favb'))return;const k={};const sp=[...c.querySelectorAll('.exk>span')];for(let i=0;i+1<sp.length;i+=2)k[sp[i].textContent.trim()]=sp[i+1].textContent.trim();
  const pr=numIn(k['السعر'],'price'),ar=numIn(k['المساحة'],'area');if(!(pr&&ar))return;const lb=c.querySelector(':scope>b');
  c.insertAdjacentHTML('afterbegin',favBtn({pid:p.id,lbl:lb?lb.textContent.trim():'وحدة',area:ar,price:pr,code:'',note:[k['المقدم']&&('مقدم '+k['المقدم']),k['القسط الشهري']||k['القسط']].filter(Boolean).join(' · ')}))});
 // اختيار الوحدة في أنظمة السداد
 const pk=D.querySelector('.plsec .plpick');if(pk&&!pk.querySelector('.favb')&&typeof plRef==='function'){const ref=plRef(p);if(ref&&ref.r){const r=ref.r,u=r.u;
  const o={pid:p.id,lbl:(ref.pick&&ref.pick.lbl)||(u&&u.type)||'أرخص وحدة',area:+r.area,price:+r.price,code:(u&&u.code)||''};pk.insertAdjacentHTML('beforeend',favBtn(o).replace('class="favb','class="favb wide').replace(/>(★|☆)<\/button>$/,m=>m.startsWith('>★')?'>★ في المفضلة</button>':'>☆ احفظ الوحدة دي</button>'))}}}

(function(){const D=$('#detail');if(!D)return;let t=0;new MutationObserver(()=>{clearTimeout(t);t=setTimeout(favDecorate,60)}).observe(D,{childList:true,subtree:true});
 D.addEventListener('click',e=>{const b=e.target.closest('.favb');if(!b)return;e.preventDefault();e.stopPropagation();let o;try{o=JSON.parse(b.dataset.fv)}catch(err){return}const on=favToggle(o);favBtnCount();
  // نحدّث كل نجوم نفس الوحدة في الصفحة من غير ما نشيل حاجة
  const id=favId(o);D.querySelectorAll('.favb').forEach(x=>{let q;try{q=JSON.parse(x.dataset.fv)}catch(err){return}if(favId(q)!==id)return;x.classList.toggle('on',on);x.title=on?'شيلها من المفضلة':'احفظها في المفضلة';x.textContent=x.classList.contains('wide')?(on?'★ في المفضلة':'☆ احفظ الوحدة دي'):(on?'★':'☆')})},true)})();

// ---------- المفضلة في الصفحة الرئيسية ----------
function favHtml(){const A=favAll();if(!A.length)return '';
 const card=f=>{const p=DB.projects.find(x=>x.id===f.pid);let now='';
  if(p&&f.code){const u=(p.inventory||[]).find(x=>x.code===f.code);if(u&&+u.price&&Math.round(+u.price)!==Math.round(f.price))now=`<em class="fvch">السعر دلوقتي ${fmt(+u.price)} (${+u.price>f.price?'زاد':'نزل'} ${Math.abs(Math.round((+u.price/f.price-1)*1000)/10)}%)</em>`;else if(!u)now='<em class="fvch">الكود ده مش ظاهر في المتاح دلوقتي</em>'}
  const img=p&&typeof vImg==='function'?vImg(p):'';
  return `<div class="fvc" data-fvo="${esc(f.id)}"><div class="fvimg" ${img?`style="background-image:url('${img}')"`:''}><span>${esc(p?areaName(p.area):'')}</span><button type="button" class="fvx" data-fvx="${esc(f.id)}" title="شيلها من المفضلة">✕</button></div>
   <div class="fvb"><small>${esc(p?p.name_ar:(f.pname||'مشروع اتشال'))}${f.cat?` · ${f.cat==='c'?'تجاري':'سكني'}`:''}</small><b>${esc(f.lbl||'وحدة')}${f.code?` <i>${esc(f.code)}</i>`:''}</b>
   <div class="fvk"><span>${fmt(f.area)} م²</span><span><b>${fmt(f.price)}</b> ج</span><span>${fmt(Math.round(f.price/f.area))} ج/م²</span></div>${f.note?`<small class="muted">${esc(f.note)}</small>`:''}${now}<small class="fvd">اتحفظت ${esc(f.added||'')}</small></div></div>`};
 return `<div class="lsec lfav"><h2>⭐ المفضلة <small>(${A.length})</small></h2><div class="fvgrid">${A.map(card).join('')}</div></div>`}

// القسم بيتحط في الصفحة الرئيسية أيًا كانت الطريقة اللي اتفتحت بيها (زرار «✨ الواجهة»، أول فتحة، أو زرار ⭐)
function favInject(){const L=document.getElementById('landing');if(!L||!L.querySelector('.lhero'))return;const old=L.querySelector('.lfav');
 const h=favHtml();if(old){if(old.dataset.n===String(favAll().length))return;old.remove()}if(!h)return;const first=L.querySelector('.lsec');if(first)first.insertAdjacentHTML('beforebegin',h);else L.insertAdjacentHTML('beforeend',h);
 const nw=L.querySelector('.lfav');if(nw)nw.dataset.n=String(favAll().length);favBindL(L)}
function favBindL(L){if(L._favBound)return;L._favBound=true;L.addEventListener('click',e=>{const x=e.target.closest('[data-fvx]');if(x){e.stopPropagation();const a=favAll().filter(f=>f.id!==x.dataset.fvx);favSave(a);const c=x.closest('.fvc'),sec=x.closest('.lfav');if(c)c.remove();if(sec){const n=a.length;sec.dataset.n=String(n);if(!n)sec.remove();else{const s=sec.querySelector('h2 small');if(s)s.textContent='('+n+')'}}favBtnCount();toast('اتشالت من المفضلة');return}
  const c=e.target.closest('[data-fvo]');if(!c)return;e.stopPropagation();const f=favAll().find(z=>z.id===c.dataset.fvo);if(!f)return;const p=DB.projects.find(z=>z.id===f.pid);if(!p){toast('المشروع ده مش موجود في البيانات دلوقتي');return}
  L.style.display='none';if(f.cat&&typeof secSel!=='undefined')secSel[p.id]=f.cat;if(typeof plUnit!=='undefined')plUnit[p.id]=Math.round(f.area)+'|'+Math.round(f.price);goHome();openProject(p.id,null);if(typeof aptFocusOn==='function')aptFocusOn(p,f.area,f.price);
  toast(`⭐ ${f.lbl} · ${fmt(f.area)} م² · ${fmt(f.price)} – أنظمة السداد محسوبة عليها`)},true)}
(function(){const L=document.getElementById('landing');if(L){let t=0;new MutationObserver(()=>{clearTimeout(t);t=setTimeout(favInject,30)}).observe(L,{childList:true})}})();

// زرار «⭐ المفضلة» فوق جنب «✨ الواجهة»: يفتح الصفحة الرئيسية وينزل على المفضلة على طول
function favOpen(){if(!favAll().length){toast('لسه مفيش مفضلة – دوس ☆ جنب أي شقة في صفحة المشروع');return}landingOpen();setTimeout(()=>{favInject();const L=document.getElementById('landing'),s=L&&L.querySelector('.lfav');if(!s)return;const i=L.querySelector('#lQ');if(i&&document.activeElement===i)i.blur();L.scrollTo({top:s.offsetTop-10,behavior:'smooth'})},250)}
function favBtnCount(){const b=$('#bFav');if(b){const n=favAll().length;b.innerHTML='⭐ المفضلة'+(n?` <i>${n}</i>`:'')}}
(function(){const t=document.querySelector('header .tools');if(!t||$('#bFav'))return;const b=document.createElement('button');b.className='light';b.id='bFav';b.title='الشقق اللي حفظتها';b.onclick=favOpen;
 const after=$('#bLanding');if(after&&after.parentNode===t)after.insertAdjacentElement('afterend',b);else t.insertBefore(b,t.firstChild);favBtnCount()})();
