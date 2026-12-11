// ===== لوحة التعديلات والحفظ في ملف البيانات =====
// ملف من ملفات أطلس مشاريع العبور – بيتحمل بالترتيب من index.html (كل الملفات بتشارك نفس المتغيرات)
// ---------- local edits viewer ----------
var ED_LBL={name_ar:'الاسم بالعربي',name_en:'الاسم بالإنجليزي',developer:'المطور',area:'المنطقة',district:'الموقع',location:'المكان على الخريطة',type:'النوع',status:'الحالة',brief:'الوصف',highlights:'المميزات',units:'الوحدات',payment:'أنظمة السداد',plans:'أنظمة السداد (المحسوبة)',examples:'عروض الأسعار الجاهزة',offers:'العروض',images:'الصور',files:'الملفات',warnings:'ملاحظات للتأكد',sources:'المصادر',land:'الأرض',delivery:'التسليم',maintenance:'الصيانة',ppm:'سعر المتر',inventory:'الوحدات المتاحة',num:'الرقم',name:'الاسم',history:'سابقة الأعمال',notes:'ملاحظات',companies:'الشركات',hotline:'الخط الساخن',contacts:'جهات الاتصال',commission:'العمولة',whatsapp:'واتساب',websites:'المواقع',group:'الجروب'};
var ED_SKIP=new Set(['_localEdit','updated','_v']);
function edVal(k,v){if(v==null||v==='')return '—';if(k==='location')return v?`${(+v.lat).toFixed(5)}, ${(+v.lng).toFixed(5)}${v.approx?' (تقريبي)':''}`:'—';if(k==='developer')return devName(v);if(k==='area')return v==='old'?'العبور القديمة':'العبور الجديدة';
 if(k==='ppm')return v.min===v.max?fmt(v.min):fmt(v.min)+' – '+fmt(v.max);if(Array.isArray(v))return v.length+' عنصر';if(typeof v==='object')return JSON.stringify(v).slice(0,120);return String(v).slice(0,200)}
function edArr(a,b){const J=x=>JSON.stringify(x);const A=new Set((a||[]).map(J)),B=new Set((b||[]).map(J));const add=(b||[]).filter(x=>!A.has(J(x))),rem=(a||[]).filter(x=>!B.has(J(x)));const t=x=>typeof x==='string'?x:(x.type||x.unit||x.text||x.label||x.caption||x.code||x.src||J(x)).toString();
 return (add.length?`<div class="new">+ ${add.map(x=>esc(t(x)).slice(0,120)).join('<br>+ ')}</div>`:'')+(rem.length?`<div class="old">− ${rem.map(x=>esc(t(x)).slice(0,120)).join('<br>− ')}</div>`:'')||'اتغير الترتيب'}
function edDiff(){const FP=window.PROJECTS||[],FD=window.DEVELOPERS||[];const out={proj:[],added:[],deleted:[],devs:[],count:0};
 const cmpObj=(a,b)=>{const ch=[];new Set([...Object.keys(a||{}),...Object.keys(b||{})]).forEach(k=>{if(ED_SKIP.has(k))return;const x=(a||{})[k],y=(b||{})[k];const e=v=>v==null||v===''||(Array.isArray(v)&&!v.length);if(e(x)&&e(y))return;if(JSON.stringify(x)!==JSON.stringify(y))ch.push(k)});return ch};
 DB.projects.forEach(p=>{const f=FP.find(x=>x.id===p.id);if(!f){out.added.push(p);return}const ch=cmpObj(f,p);if(ch.length)out.proj.push({p,f,ch})});
 FP.forEach(f=>{if(!DB.projects.some(p=>p.id===f.id))out.deleted.push(f)});
 DB.developers.forEach(d=>{const f=FD.find(x=>x.id===d.id);const ch=f?cmpObj(f,d):['جديد'];if(ch.length)out.devs.push({d,f,ch})});
 out.count=out.proj.length+out.added.length+out.deleted.length+out.devs.length;return out}
function edOpen(){const D=edDiff();let h='';
 if(!D.count)h='<p class="muted">مفيش أي تعديل – كل البيانات زي ملف البيانات الأصلي.</p>';
 else h=`<p class="muted" style="margin:4px 0">دي الحاجات اللي مختلفة بين المتصفح وملف البيانات الأصلي (projects.js). <span class="old">الأحمر</span> القديم و<span class="new">الأخضر</span> الجديد.</p>`;
 D.proj.forEach(({p,f,ch})=>{h+=`<div class="eg"><h4>✎ ${esc(p.name_ar)} <small class="muted">${esc(devName(p.developer))}${p.updated?' · آخر تعديل '+esc(p.updated):''}</small> <button class="light use" data-eo="${esc(p.id)}">افتح</button><button class="on use" data-es="p:${esc(p.id)}">💾 احفظ</button><button class="light use internal" data-er="${esc(p.id)}">↺ رجّع الأصلي</button></h4><table><tr><th>الخانة</th><th>كان</th><th>بقى</th></tr>${ch.map(k=>{const a=f[k],b=p[k];const arr=Array.isArray(a)||Array.isArray(b);return `<tr><td><b>${esc(ED_LBL[k]||k)}</b></td>${arr?`<td colspan="2">${edArr(a,b)}</td>`:`<td class="old">${esc(edVal(k,a))}</td><td class="new">${esc(edVal(k,b))}</td>`}</tr>`}).join('')}</table></div>`});
 D.added.forEach(p=>{h+=`<div class="eg"><h4>➕ مشروع جديد ضفته: ${esc(p.name_ar)} <small class="muted">${esc(devName(p.developer))}</small> <button class="light use" data-eo="${esc(p.id)}">افتح</button><button class="on use" data-es="p:${esc(p.id)}">💾 احفظ</button></h4></div>`});
 D.deleted.forEach(f=>{h+=`<div class="eg"><h4>🗑 مشروع اتحذف: ${esc(f.name_ar)} <small class="muted">${esc(devName(f.developer))}</small> <button class="on use" data-es="x:${esc(f.id)}">💾 احفظ الحذف</button><button class="light use internal" data-eu="${esc(f.id)}">↺ رجّعه</button></h4></div>`});
 D.devs.forEach(({d,f,ch})=>{h+=`<div class="eg"><h4>🏢 ${f?'تعديل مطور':'مطور جديد'}: ${esc(d.name||d.id)} <button class="on use" data-es="d:${esc(d.id)}">💾 احفظ</button></h4>${f?`<table>${ch.map(k=>`<tr><td><b>${esc(ED_LBL[k]||k)}</b></td><td class="old">${esc(edVal(k,f[k]))}</td><td class="new">${esc(edVal(k,d[k]))}</td></tr>`).join('')}</table>`:''}</div>`});
 $('#edBody').innerHTML=h;$('#edModal').style.display='block'}
$('#edClose').onclick=()=>$('#edModal').style.display='none';
$('#edModal').addEventListener('click',e=>{if(e.target.id==='edModal'){$('#edModal').style.display='none';return}
 const o=e.target.closest('[data-eo]');if(o){$('#edModal').style.display='none';openProject(o.dataset.eo,true);return}
 const r=e.target.closest('[data-er]');if(r){const f=(window.PROJECTS||[]).find(x=>x.id===r.dataset.er);const i=DB.projects.findIndex(x=>x.id===r.dataset.er);if(f&&i>=0&&confirm('ترجّع «'+f.name_ar+'» لبيانات الملف الأصلي؟ تعديلاتك عليه هتتمسح.')){DB.projects[i]=JSON.parse(JSON.stringify(f));save();refresh();edOpen();checkBackup()}return}
 const u=e.target.closest('[data-eu]');if(u){const f=(window.PROJECTS||[]).find(x=>x.id===u.dataset.eu);if(f&&confirm('ترجّع مشروع «'+f.name_ar+'» اللي اتحذف؟')){DB.projects.push(JSON.parse(JSON.stringify(f)));save();refresh();edOpen();checkBackup()}}});
/* checkBackup() بيتنده في js/99-boot.js */

// ---------- save edits straight into data/projects.js ----------
var curFileV=FILEV;
const fileText=(devs,projs,v)=>'// ===== قاعدة بيانات أطلس المشاريع (العبور + العاصمة + المقطم + زهراء المعادي) =====\n// آخر حفظ من جوه البرنامج: '+new Date().toLocaleString('en-GB')+'\n// تقدر تعدّل هنا مباشرة، أو من جوه البرنامج (زرار "تعديل") وبعدين "حفظ" من لوحة التعديلات.\n// الصور: حطها في assets/<id المشروع>/ واكتب مسارها في images.\nwindow.DATA_VERSION="'+v+'";\nwindow.DEVELOPERS = '+JSON.stringify(devs,null,1)+';\nwindow.PROJECTS = '+JSON.stringify(projs,null,1)+';\n';
const clean=o=>{const c=JSON.parse(JSON.stringify(o));delete c._localEdit;return c};
async function dataDir(force){if(!window.showDirectoryPicker)return null;await idbReady;if(!force){const r=await rootDir('soft');if(r){try{return await r.getDirectoryHandle('data')}catch(e){}}}let h=force?null:await idbGet('__dataDir');
 if(h){try{let p=await h.queryPermission({mode:'readwrite'});if(p!=='granted')p=await h.requestPermission({mode:'readwrite'});if(p!=='granted')h=null}catch(e){h=null}}
 if(!h){alert('هيفتحلك اختيار فولدر: اختار فولدر «data» اللي جوه فولدر الأطلس\n(E:\\obour\\أطلس مشاريع العبور\\data)\nووافق على «تعديل الملفات». ده بيتعمل أول مرة بس.');
  try{h=await showDirectoryPicker({id:'obourAtlasData',mode:'readwrite'})}catch(e){return null}
  try{await h.getFileHandle('projects.js')}catch(e){alert('الفولدر ده مفيهوش projects.js – اختار فولدر data اللي جوه فولدر الأطلس.');return null}
  try{await idbPut('__dataDir',h)}catch(e){}}
 return h}
async function saveToFile(what){
 if(!window.showDirectoryPicker){$('#bExport').click();alert('المتصفح ده مش بيسمح بالحفظ المباشر. نزلتلك projects.js – حطه مكان data\\projects.js. (Chrome أو Edge بيحفظوا على طول)');return}
 const dir=await dataDir(false);if(!dir){toast('ماتحفظش – ماتختارش فولدر');return}
 try{
  const fh=await dir.getFileHandle('projects.js');const oldTxt=await (await fh.getFile()).text();
  const W={};try{new Function('window',oldTxt)(W)}catch(e){alert('ملف projects.js الحالي فيه مشكلة ومش بيتقري – ماحفظتش حاجة.');return}
  if((W.DATA_VERSION||'0')!==curFileV&&!confirm('ملف البيانات اتغير بعد ما فتحت الأطلس (نسخة '+W.DATA_VERSION+'). الأفضل تعمل Refresh الأول.\nتكمل الحفظ برضه؟'))return;
  let P=(W.PROJECTS||[]).slice(),D=(W.DEVELOPERS||[]).slice();
  if(what==='all'){P=DB.projects.map(clean);D=DB.developers.map(clean)}
  else{const k=what.slice(0,1),id=what.slice(2);
   if(k==='p'){const lp=DB.projects.find(x=>x.id===id);if(!lp)return;const i=P.findIndex(x=>x.id===id);if(i>=0)P[i]=clean(lp);else P.push(clean(lp))}
   if(k==='x'){P=P.filter(x=>x.id!==id)}
   if(k==='d'){const ld=DB.developers.find(x=>x.id===id);if(!ld)return;const i=D.findIndex(x=>x.id===id);if(i>=0)D[i]=clean(ld);else D.push(clean(ld))}}
  const n=new Date(),pad=x=>String(x).padStart(2,'0');const stamp=`${n.getFullYear()}-${pad(n.getMonth()+1)}-${pad(n.getDate())}_${pad(n.getHours())}${pad(n.getMinutes())}${pad(n.getSeconds())}`;
  const bdir=await dir.getDirectoryHandle('backups',{create:true});const bf=await bdir.getFileHandle('projects_'+stamp+'.js',{create:true});let w=await bf.createWritable();await w.write(oldTxt);await w.close();
  const v=stamp;w=await fh.createWritable();await w.write(fileText(D,P,v));await w.close();
  window.PROJECTS=JSON.parse(JSON.stringify(P));window.DEVELOPERS=JSON.parse(JSON.stringify(D));window.DATA_VERSION=v;curFileV=v;DB._v=v;
  if(what==='all')DB.projects.forEach(p=>delete p._localEdit);else if(what.startsWith('p:')){const lp=DB.projects.find(x=>x.id===what.slice(2));if(lp)delete lp._localEdit}
  try{localStorage.setItem(LS,JSON.stringify(DB));localStorage.setItem('atlas_edits',String(edDiff().count));localStorage.setItem('atlas_last_backup',String(Date.now()))}catch(e){}
  toast('اتحفظ في data\\projects.js ✓ (والنسخة القديمة في data\\backups)');if($('#edModal').style.display==='block')edOpen();checkBackup();
 }catch(e){alert('حصلت مشكلة في الحفظ: '+e.message+'\nتعديلاتك لسه محفوظة في المتصفح.')}}
$('#edSaveAll').onclick=()=>{const n=edDiff().count;if(!n){toast('مفيش تعديلات تتحفظ');return}if(confirm('تحفظ كل التعديلات ('+n+') في ملف البيانات؟\nهتتعمل نسخة من الملف القديم في data\\backups.'))saveToFile('all')};
$('#edMig').onclick=()=>migrateImgs();
$('#edDir').onclick=async()=>{const h=await dataDir(true);if(h)toast('اتحدد فولدر الحفظ: '+h.name)};
$('#edModal').addEventListener('click',e=>{const b=e.target.closest('[data-es]');if(b)saveToFile(b.dataset.es)});
