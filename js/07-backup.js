// ===== التصدير والاستيراد والنسخة الاحتياطية =====
// ملف من ملفات أطلس مشاريع العبور – بيتحمل بالترتيب من index.html (كل الملفات بتشارك نفس المتغيرات)
// ---------- export / import ----------
function download(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
$('#bExport').onclick=()=>{download('projects.js','// قاعدة بيانات أطلس المشاريع — اتصدّرت '+today+'\n// استبدل بيها الملف data/projects.js\nwindow.DATA_VERSION="'+(DB._v||FILEV)+'";\nwindow.DEVELOPERS = '+JSON.stringify(DB.developers,null,1)+';\n\nwindow.PROJECTS = '+JSON.stringify(DB.projects,null,1)+';\n','text/javascript');
 download('map-layers.js','window.MAP_LAYERS = '+JSON.stringify(DB.layers,null,1)+';\n','text/javascript');toast('نزّلت projects.js و map-layers.js')};
$('#bBackup').onclick=async()=>{await idbReady;const imgs={};for(const p of DB.projects)for(const i of p.images||[])if(String(i.src).startsWith('idb:')){const k=i.src.slice(4);imgs[k]=await idbGet(k)}download('obour-atlas-backup-'+today+'.json',JSON.stringify({version:1,date:today,db:DB,imgs}),'application/json');try{localStorage.setItem('atlas_last_backup',Date.now());localStorage.setItem('atlas_edits','0')}catch(e){}checkBackup();toast('النسخة الاحتياطية نزلت')};
$('#fImport').onchange=async e=>{const f=e.target.files[0];if(!f)return;const t=await f.text();try{let data;
 if(f.name.endsWith('.json')){data=JSON.parse(t);await idbReady;for(const k in (data.imgs||{}))await idbPut(k,data.imgs[k]);DB=data.db}
 else{const w={};new Function('window',t)(w);if(w.PROJECTS){DB.projects=w.PROJECTS;DB.developers=w.DEVELOPERS||DB.developers}if(w.MAP_LAYERS)DB.layers=w.MAP_LAYERS}
 save();fillDevSelect();drawLayers();refresh();toast('اتستورد ✓')}catch(err){toast('الملف مش مظبوط: '+err.message)}};

// reset to file data if the file is newer than local copy? keep a button-less safety: Shift+R
document.addEventListener('keydown',e=>{if(e.shiftKey&&e.key==='R'&&confirm('ترجع للبيانات اللي في ملف projects.js وتمسح تعديلات المتصفح؟')){localStorage.removeItem(LS);location.reload()}});

$('#bPresent').onclick=()=>{present=!present;try{localStorage.setItem('atlas_present',present?'1':'0')}catch(e){}applyPresent();if(sel)openProject(sel,null)};
$('#bCmp').onclick=()=>openCmp();$('#bCmpClear').onclick=()=>{cmpSet.clear();drawTray();drawList();drawPins()};$('#cmpClose').onclick=()=>$('#cmpModal').style.display='none';
/* (اتنقلت لـ js/99-boot.js) */
/* (اتنقلت لـ js/99-boot.js) */
const h=decodeURIComponent(location.hash.slice(1));if(h&&DB.projects.some(p=>p.id===h))openProject(h,true);
