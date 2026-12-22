// ===== الأساس: تحميل قاعدة البيانات، الدمج مع ملف البيانات، الحفظ، الصور في IndexedDB =====
// ملف من ملفات أطلس مشاريع العبور – بيتحمل بالترتيب من index.html (كل الملفات بتشارك نفس المتغيرات)
const LS='obour_atlas_db_v1';
const $=s=>document.querySelector(s);
const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=new Date().toISOString().slice(0,10);
let DB;
try{const s=localStorage.getItem(LS);DB=s?JSON.parse(s):null}catch(e){DB=null}
const FILEV=window.DATA_VERSION||'0';
const fresh=()=>({projects:JSON.parse(JSON.stringify(window.PROJECTS||[])),developers:JSON.parse(JSON.stringify(window.DEVELOPERS||[])),layers:window.MAP_LAYERS||{},_v:FILEV});
let mergedMsg='';
if(!DB) DB=fresh();
else if((DB._v||'0')!==FILEV){
 try{localStorage.setItem(LS+'_prev',JSON.stringify(DB))}catch(e){}
 const old=DB, nw=fresh(), fileIds=new Set(nw.projects.map(p=>p.id));let kept=0,added=0,over=0;
 nw.projects=nw.projects.map(fp=>{const lp=old.projects.find(x=>x.id===fp.id);if(lp&&lp._localEdit&&String(fp.updated||'')>String(lp.updated||'')){over++;return fp}if(lp&&lp._localEdit){kept++;for(const k in fp)if(!(k in lp))lp[k]=fp[k];return lp}return fp});
 for(const lp of old.projects)if(!fileIds.has(lp.id)&&(lp._localEdit||String(lp.id).startsWith('p'))){nw.projects.push(lp);added++}
 for(const ld of old.developers||[]){if(!nw.developers.find(d=>d.id===ld.id))nw.developers.push(ld)}
 DB=nw;try{localStorage.setItem(LS,JSON.stringify(DB))}catch(e){}
 mergedMsg='اتحدثت البيانات لنسخة '+FILEV+(over?(' · '+over+' مشروع كان عندك عليه تعديل اتحدث بالبيانات الأحدث'):'')+(kept?(' · احتفظت بتعديلاتك على '+kept+' مشروع'):'')+(added?(' · و'+added+' مشروع ضفته إنت'):'');
}
const save=()=>{try{localStorage.setItem(LS,JSON.stringify(DB));localStorage.setItem('atlas_edits',(+localStorage.getItem('atlas_edits')||0)+1);toast('اتحفظ ✓');setTimeout(()=>typeof checkBackup==='function'&&checkBackup(),0)}catch(e){toast('مقدرتش أحفظ: المساحة مليانة')}};
function toast(t){const e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(e._t);e._t=setTimeout(()=>e.style.display='none',2200)}
const devName=id=>(DB.developers.find(d=>d.id===id)||{name:id||'—'}).name;
// ---------- المناطق (العبور + العاصمة + المقطم + زهراء المعادي + المعادي + القاهرة الجديدة + الشروق + أكتوبر + مناطق تانية) ----------
// p.area = واحدة من دول. region بيجمع المناطق الفرعية (العبور = الجديدة + القديمة)
var AREAS=[
 {id:'new',name:'العبور الجديدة',region:'obour',rname:'العبور',col:'#00a88c',b:[[30.165,31.44],[30.30,31.595]]},
 {id:'old',name:'العبور القديمة',region:'obour',rname:'العبور',col:'#7c4dff',b:[[30.165,31.44],[30.30,31.595]]},
 {id:'capital',name:'العاصمة الإدارية',region:'capital',rname:'العاصمة الإدارية',col:'#e67e22',b:[[29.96,31.62],[30.09,31.86]]},
 {id:'mokattam',name:'المقطم',region:'mokattam',rname:'المقطم',col:'#d6336c',b:[[29.985,31.27],[30.045,31.345]]},
 {id:'zahraa',name:'زهراء المعادي',region:'zahraa',rname:'زهراء المعادي',col:'#1c7ed6',b:[[29.935,31.285],[29.985,31.345]]},
 {id:'maadi',name:'المعادي',region:'maadi',rname:'المعادي',col:'#0ca678',b:[[29.94,31.23],[29.99,31.30]]},
 {id:'newcairo',name:'القاهرة الجديدة / التجمع',region:'newcairo',rname:'القاهرة الجديدة',col:'#f59f00',b:[[29.95,31.38],[30.10,31.62]]},
 {id:'shorouk',name:'الشروق',region:'shorouk',rname:'الشروق',col:'#ae3ec9',b:[[30.10,31.58],[30.17,31.68]]},
 {id:'nasr',name:'مدينة نصر',region:'nasr',rname:'مدينة نصر',col:'#2f9e44',b:[[30.02,31.30],[30.08,31.40]]},
 {id:'sheraton',name:'شيراتون / مصر الجديدة',region:'sheraton',rname:'شيراتون',col:'#c2255c',b:[[30.08,31.34],[30.13,31.40]]},
 {id:'october',name:'6 أكتوبر / الشيخ زايد',region:'october',rname:'6 أكتوبر وزايد',col:'#5c7cfa',b:[[29.90,30.85],[30.10,31.10]]},
 {id:'other',name:'مناطق تانية',region:'other',rname:'مناطق تانية',col:'#868e96',b:[[29.8,30.8],[30.4,31.9]]}];
function areaOf(id){return AREAS.find(a=>a.id===id)||AREAS[0]}
function areaName(id){return areaOf(id).name}
function regionsList(){const m=new Map();AREAS.forEach(a=>{if(!m.has(a.region))m.set(a.region,{id:a.region,name:a.rname,areas:[]});m.get(a.region).areas.push(a)});return [...m.values()]}
const col=p=>areaOf(p.area).col;

// ---------- images in IndexedDB (للصور اللي بتترفع من جوه البرنامج) ----------
let idb;const idbReady=new Promise(res=>{try{const r=indexedDB.open('obour_atlas_imgs',1);r.onupgradeneeded=()=>r.result.createObjectStore('imgs');r.onsuccess=()=>{idb=r.result;res()};r.onerror=()=>res()}catch(e){res()}});
const idbPut=(k,v)=>new Promise(res=>{const t=idb.transaction('imgs','readwrite');t.objectStore('imgs').put(v,k);t.oncomplete=res});
const idbGet=k=>new Promise(res=>{try{const r=idb.transaction('imgs').objectStore('imgs').get(k);r.onsuccess=()=>res(r.result);r.onerror=()=>res(null)}catch(e){res(null)}});
async function resolveImgs(root){await idbReady;for(const im of root.querySelectorAll('img[data-idb]')){const v=await idbGet(im.dataset.idb);if(v)im.src=v}}
