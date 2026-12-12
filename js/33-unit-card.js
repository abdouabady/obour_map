// ===== 🪪 كارت الوحدة: رسمة الشقة + مكانها في الماستر بلان + السعر والأنظمة + اسمك ورقمك =====
// ملف من ملفات بوصلة – بيتحمل بعد 32-tabs-best.js
// زرار «🪪 كارت» في كل كارت شقة في «الشقق والأسعار». الكارت بيفتح فوق الصفحة:
//  - رسمة الشقة (نفس اللي في الكارت)
//  - مكانها: الصورة المربوطة بالوحدة (site) لو المطور بعت مكانها، وإلا صورة متعلم عليها كودها، وإلا الماستر بلان العام للمشروع
//  - السعر وسعر المتر وأهم 3 أنظمة محسوبة على سعر الشقة دي
//  - «📥 حفظ صورة» بيعمل صورة واحدة جاهزة للواتساب · «📋 نسخ الكلام» بينسخ ملخص نصي
var ucP=null,ucL=null;
function ucWho(){const n=typeof BROKER_NAME!=='undefined'?BROKER_NAME:'',t=typeof BROKER_TEL!=='undefined'?BROKER_TEL:'';return [n,t].filter(Boolean).join(' · ')}
function ucSite(p,a){const IM=(p.images||[]).filter(i=>i&&i.src&&!/location\.(jpg|png)$/i.test(i.src));const u=a.ref||{};
 if(u.site){const h=IM.find(i=>i.src===u.site);return h?{im:h,exact:true}:{im:{src:u.site,caption:''},exact:true}}
 const t=i=>(String(i.src)+' '+(i.caption||'')).toLowerCase();const code=String(a.code||'').toLowerCase().replace(/\s+/g,'');
 if(code.length>=3){const h=IM.find(i=>/site|موقع|مكان/.test(t(i))&&t(i).replace(/\s+/g,'').includes(code));if(h)return{im:h,exact:true}}
 const mp=IM.find(i=>i.main&&/masterplan|ماستر|مخطط/.test(t(i)))||IM.find(i=>/masterplan|master ?plan|ماستر|المخطط العام/.test(t(i))&&!/مسقط/.test(t(i)));
 return mp?{im:mp,exact:false}:null}
function ucPlans(p,a){let R=[];try{R=aptRows(p,a).filter(r=>r.c&&!r.c.cash&&r.c.inst>0)}catch(e){}
 const ut=String(a.lbl||'')+' '+String(a.note||'');if(/فوري|RTM/i.test(ut))R=R.filter(r=>!/استلام خلال|خلال سنة/.test(r.x.label||''));else if(/استلام خلال|خلال 12|خلال سنة/.test(ut))R=R.filter(r=>!/فوري/.test(r.x.label||''));
 R.sort((x,y)=>(x.c.down||0)-(y.c.down||0));const pick=[];const seen=new Set();for(const r of R){const k=Math.round((r.c.down||0)/1000);if(seen.has(k))continue;seen.add(k);pick.push(r);if(pick.length>=3)break}
 return pick.map(r=>({lbl:r.x.label||'',down:r.c.down,inst:r.c.inst,q:/ربع|quarter/i.test((r.x.note||'')+(r.x.label||''))||r.x.freq==='q'}))}
function ucMoney(n){return n?Math.round(n).toLocaleString('en-US'):'—'}
function ucData(p,a){const dev=(DB.developers||[]).find(d=>d.id===p.developer);
 return{p,a,proj:p.name_ar,dev:dev?dev.name:'',place:[typeof areaName==='function'?areaName(p.area):'',p.district].filter(Boolean).join(' – ').slice(0,70),
  title:a.lbl,meta:[a.code&&('كود '+a.code),a.floor&&('الدور '+a.floor),a.view&&('فيو '+a.view),a.garden&&('جاردن '+a.garden+' م²')].filter(Boolean).join(' · '),
  area:a.area,price:a.priceAfter||a.price,priceNote:a.priceAfter?'بعد الخصم':'',ppm:a.area?(a.priceAfter||a.price)/a.area:null,plans:ucPlans(p,a),
  plan:typeof unitPlanImg==='function'?unitPlanImg(p,a):null,site:ucSite(p,a),delivery:p.delivery||''}}
function ucOpen(k){if(!ucP)return;const a=(ucL||aptList(ucP)).find(x=>x.k===k);if(!a)return;const d=ucData(ucP,a);let M=document.getElementById('ucard');
 if(!M){M=document.createElement('div');M.id='ucard';document.body.appendChild(M);
  M.addEventListener('click',e=>{if(e.target===M||e.target.closest('[data-ucx]')){M.style.display='none';return}
   if(e.target.closest('[data-ucsave]'))ucSave(M._d);if(e.target.closest('[data-uccopy]'))ucCopy(M._d)})}
 M._d=d;const img=(i,cls)=>i?`<figure class="${cls}"><img loading="lazy" decoding="async" src="${esc(i.src)}" alt="" onerror="this.closest('figure').classList.add('noimg')"><figcaption>${esc(i.caption||'')}</figcaption></figure>`:'';
 M.innerHTML=`<div class="uc-box"><div class="uc-top"><button type="button" class="light" data-ucx="1">✕</button><b>🪪 كارت الوحدة</b><span><button type="button" class="light" data-uccopy="1">📋 نسخ الكلام</button> <button type="button" data-ucsave="1">📥 حفظ صورة</button></span></div>
 <div class="uc-card"><div class="uc-h"><div><h2>${esc(d.proj)}</h2><small>${esc([d.dev,d.place].filter(Boolean).join(' · '))}</small></div><div class="uc-brand">🧭 ${esc(typeof APP_NAME!=='undefined'?APP_NAME:'بوصلة')}</div></div>
  <div class="uc-u"><b>${esc(d.title)}</b>${d.meta?`<small>${esc(d.meta)}</small>`:''}</div>
  <div class="uc-k"><span><small>المساحة</small><b>${d.area?fmt(d.area)+' م²':'—'}</b></span><span><small>السعر ${esc(d.priceNote)}</small><b>${ucMoney(d.price)}</b></span><span><small>سعر المتر</small><b>${ucMoney(d.ppm)}</b></span>${d.delivery?`<span><small>الاستلام</small><b class="sm">${esc(String(d.delivery).slice(0,28))}</b></span>`:''}</div>
  <div class="uc-imgs">${img(d.plan,'uc-plan')}${d.site?img(d.site.im,'uc-site'+(d.site.exact?' exact':'')):''}</div>
  ${d.site&&!d.site.exact?'<div class="uc-hint">📍 المطور مابعتش مكان الوحدة بالظبط – ده الماستر بلان العام</div>':''}
  ${d.plans.length?`<table class="uc-pl"><tr><th>النظام</th><th>المقدم</th><th>القسط الشهري</th></tr>${d.plans.map(r=>`<tr><td>${esc(r.lbl)}</td><td>${ucMoney(r.down)}</td><td>${ucMoney(r.inst)}</td></tr>`).join('')}</table>${d.plans.some(r=>r.q)?'<div class="uc-hint">القسط معروض شهري · المطور بيحصّله ربع سنوي</div>':''}`:''}
  ${ucWho()?`<div class="uc-f">${esc(ucWho())}</div>`:''}</div></div>`;
 M.style.display='flex'}
function ucText(d){const L=[`🏡 ${d.proj}${d.dev?' – '+d.dev:''}`,d.place&&`📍 ${d.place}`,`🔑 ${d.title}${d.meta?' ('+d.meta+')':''}`,d.area&&`📐 المساحة: ${fmt(d.area)} م²`,`💰 السعر${d.priceNote?' '+d.priceNote:''}: ${ucMoney(d.price)} جنيه${d.ppm?` (المتر ${ucMoney(d.ppm)})`:''}`];
 d.plans.forEach(r=>L.push(`🗓 ${r.lbl}: مقدم ${ucMoney(r.down)} · قسط شهري ${ucMoney(r.inst)}`));if(d.delivery)L.push('⏳ الاستلام: '+d.delivery);
 if(ucWho())L.push('','📲 '+ucWho());return L.filter(x=>x!==false&&x!=null&&x!=='').join('\n')}
function ucCopy(d){const t=ucText(d);(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('اتنسخ – الزقه في الواتساب')).catch(()=>{prompt('انسخ الكلام ده:',t)})}
function ucLoad(src){return new Promise(r=>{if(!src){r(null);return}const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src})}
async function ucSave(d){const W=1080,P=40;const pl=await ucLoad(d.plan&&d.plan.src),st=await ucLoad(d.site&&d.site.im.src);
 const colW=(W-P*3)/2;const ih=im=>im?Math.min(620,colW*im.height/im.width):0;const IH=Math.max(ih(pl),ih(st),0);
 const H=P+90+70+110+(IH?IH+30:0)+(d.plans.length?50+d.plans.length*46:0)+(d.meta?36:0)+120;
 const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.direction='rtl';x.textAlign='right';
 x.fillStyle='#fbfaf7';x.fillRect(0,0,W,H);x.fillStyle='#0f172a';x.fillRect(0,0,W,8);
 const F=(s,w)=>`${w||400} ${s}px Cairo, Tahoma, Arial`;let y=P+40;
 x.fillStyle='#0f172a';x.font=F(40,800);x.fillText(d.proj,W-P,y);x.textAlign='left';x.font=F(26,700);x.fillStyle='#b45309';x.fillText('🧭 '+(typeof APP_NAME!=='undefined'?APP_NAME:''),P,y);x.textAlign='right';
 y+=40;x.font=F(22);x.fillStyle='#64748b';x.fillText([d.dev,d.place].filter(Boolean).join(' · ').slice(0,80),W-P,y,W-P*2);
 y+=60;x.font=F(30,700);x.fillStyle='#111827';x.fillText(d.title,W-P,y);if(d.meta){y+=36;x.font=F(22);x.fillStyle='#475569';x.fillText(d.meta,W-P,y)}
 y+=30;const K=[['المساحة',d.area?fmt(d.area)+' م²':'—'],['السعر'+(d.priceNote?' '+d.priceNote:''),ucMoney(d.price)],['سعر المتر',ucMoney(d.ppm)]];const kw=(W-P*2)/K.length;
 K.forEach((k,i)=>{const cx=W-P-i*kw;x.fillStyle='#fff';x.strokeStyle='#e5e0d4';x.lineWidth=2;x.beginPath();x.rect(cx-kw+8,y,kw-8,84);x.fill();x.stroke();x.fillStyle='#64748b';x.font=F(20);x.fillText(k[0],cx-16,y+30);x.fillStyle='#0f172a';x.font=F(30,800);x.fillText(k[1],cx-16,y+68)});
 y+=110;if(IH){[[pl,W-P-colW],[st,P]].forEach(([im,ox])=>{if(!im)return;const h=ih(im),w=h*im.width/im.height;x.fillStyle='#fff';x.fillRect(ox,y,colW,IH);x.drawImage(im,ox+(colW-w)/2,y+(IH-h)/2,w,h)});y+=IH+30}
 if(d.plans.length){x.font=F(22,700);x.fillStyle='#0f172a';x.fillText('النظام',W-P,y+30);x.fillText('المقدم',W-P-520,y+30);x.fillText('القسط الشهري',W-P-760,y+30);y+=50;
  d.plans.forEach((r,i)=>{x.fillStyle=i%2?'#fff':'#f3efe6';x.fillRect(P,y,W-P*2,46);x.fillStyle='#111827';x.font=F(22);x.fillText(r.lbl.slice(0,34),W-P-10,y+31);x.fillText(ucMoney(r.down),W-P-520,y+31);x.fillText(ucMoney(r.inst),W-P-760,y+31);y+=46})}
 x.fillStyle='#0f172a';x.fillRect(0,H-70,W,70);x.fillStyle='#fff';x.font=F(28,700);x.textAlign='center';x.fillText(ucWho()||('🧭 '+(typeof APP_NAME!=='undefined'?APP_NAME:'')),W/2,H-25);
 try{const u=c.toDataURL('image/jpeg',0.92);const l=document.createElement('a');l.href=u;l.download=(d.proj+' '+(d.a.code||d.area||'')).replace(/[\\/:*?"<>|]/g,'')+'.jpg';document.body.appendChild(l);l.click();l.remove();toast('الصورة اتحفظت في التنزيلات')}
 catch(e){toast('المتصفح مش سامح يحفظ الصورة من الملف المحلي – خد سكرين شوت للكارت، أو افتح بوصلة من اللينك');}}
(function(){
 if(typeof aptHtml!=='function')return;const st=document.createElement('style');st.textContent=`
.apt-act .apt-uc{white-space:nowrap}
#ucard{display:none;position:fixed;inset:0;z-index:4000;background:rgba(15,23,42,.6);align-items:flex-start;justify-content:center;overflow:auto;padding:20px 10px 80px;direction:rtl}
#ucard .uc-box{background:#fbfaf7;border-radius:16px;max-width:860px;width:100%;box-shadow:0 20px 60px rgba(0,0,0,.35)}
#ucard .uc-top{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 14px;border-bottom:1px solid #e5e0d4;position:sticky;top:0;background:#fbfaf7;border-radius:16px 16px 0 0;z-index:2}
#ucard .uc-card{padding:16px 18px}#ucard .uc-h{display:flex;justify-content:space-between;align-items:flex-start}#ucard .uc-h h2{margin:0;font-size:24px}#ucard .uc-h small{color:#64748b}
#ucard .uc-brand{font-weight:800;color:#b45309}#ucard .uc-u{margin:10px 0}#ucard .uc-u b{font-size:18px;display:block}#ucard .uc-u small{color:#475569}
#ucard .uc-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin:8px 0 12px}#ucard .uc-k span{background:#fff;border:1px solid #e5e0d4;border-radius:12px;padding:8px 10px}
#ucard .uc-k small{display:block;color:#64748b;font-size:12px}#ucard .uc-k b{font-size:19px}#ucard .uc-k b.sm{font-size:14px}
#ucard .uc-imgs{display:grid;grid-template-columns:1fr 1fr;gap:10px}#ucard figure{margin:0;background:#fff;border:1px solid #e5e0d4;border-radius:12px;padding:6px}
#ucard figure img{width:100%;max-height:420px;object-fit:contain;cursor:zoom-in}#ucard figure.noimg{display:none}#ucard figcaption{font-size:11.5px;color:#64748b;margin-top:4px}
#ucard figure.uc-site.exact{border-color:#16a34a}#ucard .uc-hint{font-size:12.5px;color:#92400e;margin:6px 0}
#ucard .uc-pl{width:100%;border-collapse:collapse;margin-top:10px;font-size:14px}#ucard .uc-pl th,#ucard .uc-pl td{padding:7px 8px;text-align:right;border-bottom:1px solid #eee7d8}#ucard .uc-pl th{background:#f3efe6}
#ucard .uc-f{margin-top:12px;background:#0f172a;color:#fff;text-align:center;border-radius:10px;padding:10px;font-weight:700}
@media(max-width:640px){#ucard .uc-imgs{grid-template-columns:1fr}#ucard .uc-top b{display:none}}`;document.head.appendChild(st);
 const _ah=aptHtml;aptHtml=function(p){const h=_ah.apply(this,arguments);if(!h)return h;ucP=p;try{ucL=aptList(p)}catch(e){ucL=null}
  const box=document.createElement('div');box.innerHTML=h;box.querySelectorAll('.apt[data-ak] .apt-act').forEach(ac=>{const k=ac.closest('.apt').dataset.ak;if(ac.querySelector('.apt-uc'))return;
   const b=document.createElement('button');b.type='button';b.className='light apt-uc';b.dataset.ucard=k;b.title='كارت الوحدة: الرسمة ومكانها والسعر – جاهز للواتساب';b.textContent='🪪 كارت';ac.appendChild(b)});
  return box.innerHTML};
 document.addEventListener('click',e=>{const b=e.target.closest('[data-ucard]');if(!b)return;e.preventDefault();e.stopPropagation();ucOpen(b.dataset.ucard)},true);
 document.addEventListener('click',e=>{const i=e.target.closest('#ucard figure img');if(i)window.open(i.src,'_blank')});
})();
