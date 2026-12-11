// ===== 🕒 حداثة الأسعار: اللي أقدم من أسبوع بيتلم تحت كل نوع شقة =====
// ملف من ملفات أطلس المشاريع – بيتحمل بعد 27-apartments.js و29-fav-best.js
// مابيغيرش أي بيانات: بس بيرتب كروت «الشقق والأسعار» وقت العرض.
// - الكارت اللي تاريخ سعره في آخر 7 أيام بيفضل ظاهر عادي، وتاريخه بيتكتب كلمة (النهارده / امبارح / الأسبوع ده).
// - الكارت اللي تاريخه أقدم من 7 أيام بيتنقل لصندوق مقفول في آخر المجموعة «أسعار أقدم من أسبوع».
// - لو المجموعة كلها قديمة: الكروت بتفضل ظاهرة بس باهتة، ومعاها سطر صغير إن مفيش سعر أحدث.
// - الكارت اللي مالوش تاريخ (أسعار التايبات والأمثلة المكتوبة) مابيتلمسش.
var FRESH_DAYS=7;
function freshAge(d){if(!d||!/^\d{4}-\d{2}-\d{2}/.test(d))return null;const t=(typeof today==='string'&&today)||new Date().toISOString().slice(0,10);
 const ms=Date.parse(t.slice(0,10))-Date.parse(String(d).slice(0,10));return isFinite(ms)?Math.round(ms/864e5):null}
function freshWord(n){return n<=0?'النهارده':n===1?'امبارح':'الأسبوع ده'}
(function(){
 if(typeof aptHtml!=='function')return;
 const st=document.createElement('style');
 st.textContent='.apt.apt-stale{opacity:.6}.apt.apt-stale:hover{opacity:1}.apt-oldbox{margin:6px 0 2px;border:1px dashed #cbd5e1;border-radius:10px;padding:4px 10px}.apt-oldbox>summary{cursor:pointer;color:#64748b;font-size:13px;padding:4px 0}.apt-oldhint{color:#94a3b8;font-size:12.5px;margin:2px 0 6px}.apt-t.dt.fresh{background:#dcfce7;color:#166534}';
 document.head.appendChild(st);
 const orig=aptHtml;
 aptHtml=function(p){const h=orig.apply(this,arguments);if(!h)return h;
  let L;try{L=aptList(p)}catch(e){return h}
  const age={};L.forEach(a=>{age[a.k]=freshAge(a.date)});
  const box=document.createElement('div');box.innerHTML=h;
  box.querySelectorAll('.apt-grp').forEach(g=>{const cards=[...g.querySelectorAll(':scope > .apt')];const old=[];
   cards.forEach(c=>{const n=age[c.dataset.ak];const tag=c.querySelector('.apt-t.dt');
    if(n==null)return;
    if(n<=FRESH_DAYS){if(tag){tag.textContent=freshWord(n);tag.classList.add('fresh');tag.title=a_date(L,c.dataset.ak)}}
    else old.push(c)});
   if(!old.length)return;
   if(old.length===cards.filter(c=>age[c.dataset.ak]!=null).length&&old.length===cards.length){
    old.forEach(c=>c.classList.add('apt-stale'));
    const hint=document.createElement('div');hint.className='apt-oldhint';hint.textContent='⏳ مفيش سعر أحدث من أسبوع في النوع ده – اسأل على السعر الحالي قبل ما تبعته';
    const h4=g.querySelector('h4');if(h4)h4.after(hint);return}
   const d=document.createElement('details');d.className='apt-oldbox';
   d.innerHTML='<summary>أسعار أقدم من أسبوع ('+old.length+')</summary>';
   old.forEach(c=>{c.classList.add('apt-stale');d.appendChild(c)});g.appendChild(d)});
  return box.innerHTML};
 function a_date(L,k){const a=L.find(x=>x.k===k);return a&&a.date?a.date:''}
})();
