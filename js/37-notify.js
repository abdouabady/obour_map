// 37-notify.js — بوصلة 2.2: «🔔 التنبيهات» – كل اللي اتغير في الداتا في مكان واحد
// المصدر: window.CHANGES (بيتعمل مع كل تحديث داتا: سعر نزل/طلع · وحدة جديدة · مشروع جديد · عرض جديد)
// + تنبيهات حية من الداتا نفسها: عروض بتخلص خلال 7 أيام (27/12).
// «جديد» = من آخر مرة فتحت التنبيهات على الجهاز ده.
(function(){
const SEEN='bousla_nt_seen';
const K={down:['📉','سعر نزل'],up:['📈','سعر طلع'],unit:['🏠','وحدة جديدة'],proj:['🆕','مشروع جديد'],offer:['🎁','عرض جديد'],ending:['⏳','عرض بيخلص'],info:['ℹ️','تحديث'],fix:['🔧','اتصلح']};
const pname=id=>{const p=(DB.projects||[]).find(x=>x.id===id);return p?p.name_ar:id};
const fmtD=d=>typeof pdFmt==='function'?pdFmt(d):d;
function live(){const out=[];const t0=new Date();t0.setHours(0,0,0,0);
 (DB.projects||[]).forEach(p=>(p.offers||[]).forEach(o=>{if(!o.until)return;const m=String(o.until).match(/^(\d{4})-(\d{2})-(\d{2})/);if(!m)return;const d=Math.round((new Date(+m[1],+m[2]-1,+m[3])-t0)/864e5);
  if(d>=0&&d<=7)out.push({k:'ending',pid:p.id,d:o.until,t:(d===0?'⏳ بيخلص النهارده: ':d===1?'⏳ بيخلص بكره: ':'⏳ فاضل له '+d+(d<=10&&d>2?' أيام':' يوم')+': ')+o.text,live:1})}));return out}
function all(){const C=(window.CHANGES||[]).slice().sort((a,b)=>(b.seq||0)-(a.seq||0)||String(b.d||'').localeCompare(String(a.d||'')));return live().concat(C)}
function seen(){try{const v=localStorage.getItem(SEEN);if(v==null){const mx=Math.max(0,...(window.CHANGES||[]).map(c=>c.seq||0));const f=String(Math.max(0,mx-1));localStorage.setItem(SEEN,f);return +f}return +v||0}catch(e){return 0}}
function unread(){const s=seen();return all().filter(c=>c.live||(c.seq||0)>s).length}
window.ntUnread=unread;
let F='';
function favIds(){try{return new Set((typeof favAll==='function'?favAll():[]).map(f=>f.pid))}catch(e){return new Set()}}
function render(){const box=document.getElementById('ntBody');if(!box)return;const s=seen();const fv=favIds();
 let L=all();if(F==='fav')L=L.filter(c=>fv.has(c.pid));else if(F)L=L.filter(c=>c.k===F||(F==='offer'&&c.k==='ending'));
 const cnt=k=>all().filter(c=>k==='fav'?fv.has(c.pid):(c.k===k||(k==='offer'&&c.k==='ending'))).length;
 const chips=[['','الكل',all().length],['down','📉 نزل',cnt('down')],['up','📈 طلع',cnt('up')],['unit','🏠 وحدات',cnt('unit')],['proj','🆕 مشاريع',cnt('proj')],['offer','🎁 عروض',cnt('offer')],['fix','🔧 اتصلح',cnt('fix')],['fav','⭐ المفضلة',cnt('fav')]].filter(c=>c[0]===''||c[2]);
 let lastG='';
 box.innerHTML=`<div class="nt-ch">${chips.map(c=>`<span class="${F===c[0]?'on':''}" data-nf="${c[0]}">${c[1]} <i>${c[2]}</i></span>`).join('')}</div>`+
  (L.length?L.slice(0,250).map(c=>{const g=c.live?'دلوقتي':('تحديث الداتا #'+(c.seq||'—')+(c.d?' · '+fmtD(c.d):''));const head=g!==lastG?`<div class="nt-g">${esc(g)}</div>`:'';lastG=g;
   const nw=c.live||(c.seq||0)>s;const kk=K[c.k]||K.info;
   return head+`<div class="nt-i${nw?' new':''}${fv.has(c.pid)?' fav':''}" data-np="${esc(c.pid||'')}"><span class="nt-ic">${kk[0]}</span><div><b>${esc(pname(c.pid))}</b>${fv.has(c.pid)?' <small>⭐</small>':''}<div>${esc(c.t||kk[1])}</div></div>${nw?'<i class="nt-dot"></i>':''}</div>`}).join(''):'<p class="muted" style="padding:16px">مفيش تنبيهات هنا.</p>')}
function open(){let m=document.getElementById('ntPanel');if(!m){m=document.createElement('div');m.id='ntPanel';m.innerHTML=`<div class="box"><div class="nt-hd"><h2>🔔 التنبيهات</h2><button type="button" id="ntRead" class="light">علّم الكل مقروء</button><button type="button" id="ntX">✕</button></div><div id="ntBody"></div></div>`;document.body.appendChild(m);
  m.addEventListener('click',e=>{if(e.target===m||e.target.id==='ntX'){close();return}
   if(e.target.id==='ntRead'){mark();render();badge();return}
   const f=e.target.closest('[data-nf]');if(f){F=f.dataset.nf;render();return}
   const i=e.target.closest('[data-np]');if(i&&i.dataset.np){close();try{const L=document.getElementById('landing');if(L)L.style.display='none';openProject(i.dataset.np,true)}catch(err){}}})}
 render();m.style.display='block';window._ntOpenAt=Date.now()}
function mark(){const mx=Math.max(0,...(window.CHANGES||[]).map(c=>c.seq||0));try{localStorage.setItem(SEEN,String(mx))}catch(e){}}
function close(){const m=document.getElementById('ntPanel');if(m)m.style.display='none';mark();badge()}
window.ntOpen=open;window.ntClose=close;
function badge(){const n=unread();document.querySelectorAll('.ntBadge').forEach(b=>b.textContent=n?String(n>99?'99+':n):'')}
window.ntBadge=badge;
// زرار في اللوحة الجانبية (ويب ولابتوب)
(function(){const t=document.querySelector('#side header .tools');if(!t)return;const b=document.createElement('button');b.id='bNotify';b.className='light';b.innerHTML='🔔 التنبيهات <i class="ntBadge"></i>';b.onclick=open;t.insertBefore(b,t.firstChild)})();
setTimeout(badge,500);
const css=document.createElement('style');css.textContent=`
#ntPanel{position:fixed;inset:0;background:rgba(2,6,23,.55);z-index:6000;display:none;overflow:auto;padding:24px}
#ntPanel .box{max-width:640px;margin:auto;background:var(--s1,#fff);color:var(--tx,#0f172a);border-radius:20px;padding:16px 18px;box-shadow:0 30px 80px rgba(0,0,0,.3)}
.nt-hd{display:flex;align-items:center;gap:8px}.nt-hd h2{margin:0;flex:1;font-size:18px}
.nt-ch{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}.nt-ch span{cursor:pointer;padding:5px 11px;border-radius:999px;border:1px solid var(--ln,#e2e8f0);font-size:12.5px;font-weight:600}.nt-ch span.on{background:var(--ac,#0f766e);color:#fff;border-color:transparent}.nt-ch i{font-style:normal;opacity:.7}
.nt-g{font-size:12px;color:var(--mt,#64748b);font-weight:700;margin:12px 2px 4px}
.nt-i{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border-radius:12px;cursor:pointer;position:relative;border:1px solid transparent}
.nt-i:hover{background:var(--s2,#f8fafc)}.nt-i.new{background:rgba(14,165,233,.07);border-color:rgba(14,165,233,.2)}
.nt-i .nt-ic{font-size:18px;line-height:1.4}.nt-i b{font-size:14px}.nt-i div div{font-size:13px;color:var(--mt,#475569);margin-top:2px}
.nt-dot{position:absolute;top:12px;left:12px;width:8px;height:8px;border-radius:50%;background:#0ea5e9}
.ntBadge{font-style:normal;background:#ef4444;color:#fff;border-radius:9px;font-size:11px;font-weight:800;padding:0 6px;margin-inline-start:4px}.ntBadge:empty{display:none}`;document.head.appendChild(css);
})();
