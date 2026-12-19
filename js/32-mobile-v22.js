// 32-mobile-v22.js — بوصلة 2.2 على الموبايل بس: تبويبات جوه صفحة المشروع · جرس التنبيهات · رقم النسخة
(function(){
if(window.BOUSLA_WIDE||!document.body.classList.contains('mob'))return;
const $1=s=>document.querySelector(s);
// ---------- 1) جرس التنبيهات جنب البحث ----------
const hdr=$1('#side header');
if(hdr&&typeof ntOpen==='function'){const b=document.createElement('button');b.type='button';b.className='mfbtn';b.id='mBell';b.setAttribute('aria-label','التنبيهات');b.innerHTML='🔔<i class="ntBadge"></i>';
 const f=document.getElementById('mFiltBtn');if(f)hdr.insertBefore(b,f);else hdr.appendChild(b);
 b.onclick=()=>{ntOpen();try{history.pushState({nt:1},'')}catch(e){}};
 setTimeout(()=>{if(typeof ntBadge==='function')ntBadge()},600)}
window.addEventListener('popstate',()=>{const m=document.getElementById('ntPanel');if(m&&m.style.display==='block'&&typeof ntClose==='function')ntClose()});
// زرار التنبيهات اللي في اللوحة الجانبية مش لازم هنا
const bn=document.getElementById('bNotify');if(bn)bn.style.display='none';

// ---------- 2) صفحة المشروع: تبويبات «نظرة عامة · الوحدات · السداد · الصور» ----------
const TABS=[['ov','نظرة عامة'],['un','الوحدات والأسعار'],['pay','السداد والعروض'],['img','الصور والماستر بلان']];
const which=sc=>{const c=sc.className,h=((sc.querySelector(':scope>h3')||{}).textContent||'');
 if(/aptsec|upsec|exsec/.test(c)||/الوحدات|الشقق|عروض وأسعار/.test(h))return 'un';
 if(/plsec/.test(c)||/أنظمة السداد|السداد/.test(h))return 'pay';
 if(/mpsec/.test(c)||/الصور|الماستر|ماستر/.test(h))return 'img';
 return 'ov'};
let curTab={};
function tabify(){const D=document.getElementById('detail');if(!D||D.style.display==='none')return;const body=D.querySelector('.dbody');if(!body||body.dataset.tabs)return;
 const secs=[...body.querySelectorAll(':scope>.sec')];if(secs.length<3)return;body.dataset.tabs=1;
 const has={};secs.forEach(sc=>{const w=which(sc);sc.dataset.tab=w;has[w]=1});
 // الصور اللي فوق (الجاليري) تتحسب في «الصور»
 body.querySelectorAll(':scope>.gal,:scope>.media').forEach(g=>{g.dataset.tab='img';has.img=1});
 const bar=document.createElement('div');bar.className='mtabs';bar.innerHTML=TABS.filter(t=>has[t[0]]).map(t=>`<button type="button" data-mt="${t[0]}">${t[1]}</button>`).join('');
 const first=body.querySelector(':scope>[data-tab]');body.insertBefore(bar,first);
 const pid=D._upP?D._upP.id:(typeof sel!=='undefined'?sel:'');
 const go=k=>{curTab[pid]=k;bar.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.mt===k));
  body.querySelectorAll(':scope>[data-tab]').forEach(sc=>{const on=sc.dataset.tab===k;sc.style.display=on?'':'none';if(on&&sc.classList.contains('col'))sc.classList.add('open')})};
 bar.onclick=e=>{const b=e.target.closest('[data-mt]');if(!b)return;go(b.dataset.mt);bar.scrollIntoView({block:'start',behavior:'smooth'})};
 go(curTab[pid]&&has[curTab[pid]]?curTab[pid]:'ov')}
const D=document.getElementById('detail');
if(D)new MutationObserver(()=>{clearTimeout(window._mtT);window._mtT=setTimeout(tabify,60)}).observe(D,{childList:true,subtree:false});
if(typeof openProject==='function'){const o=openProject;openProject=window.openProject=function(){const r=o.apply(this,arguments);setTimeout(tabify,80);return r}}

// ---------- 3) رقم النسخة في «المزيد» ----------
const mm=document.getElementById('mMore');
if(mm)new MutationObserver(()=>{const b=mm.querySelector('.body');if(b&&!b.querySelector('.mver')&&typeof verLine==='function')b.insertAdjacentHTML('beforeend',`<div class="mfoot mver">${verLine()}</div>`)}).observe(mm,{childList:true,subtree:true});

const st=document.createElement('style');st.textContent=`
body.mob #ntPanel{padding:0}body.mob #ntPanel .box{max-width:none;min-height:100dvh;border-radius:0;padding:calc(12px + env(safe-area-inset-top,0px)) 14px calc(90px + env(safe-area-inset-bottom,0px))}
body.mob .nt-i{padding:12px}
body.mob .mtabs{position:sticky;top:0;z-index:5;display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding:8px 2px;margin:4px 0 8px;background:var(--s1,#fff)}
body.mob .mtabs::-webkit-scrollbar{display:none}
body.mob .mtabs button{flex:0 0 auto;border-radius:999px!important;padding:6px 14px!important;min-height:36px!important;font-weight:700;font-size:13px;background:var(--s2,#f1f5f9)!important;color:var(--tx,#0f172a)!important;border:1px solid var(--ln,#e2e8f0)!important}
body.mob .mtabs button.on{background:var(--ac,#0f766e)!important;color:#fff!important;border-color:transparent!important}`;document.head.appendChild(st);
})();
