// ===== الصفحة الكاملة وزرار الخريطة، رسالة الواتساب، زرار Esc =====
// ملف من ملفات أطلس مشاريع العبور – بيتحمل بالترتيب من index.html (كل الملفات بتشارك نفس المتغيرات)
// ---------- full page + map toggle ----------
document.body.classList.add('pageMode');
function mapContext(){try{map.invalidateSize()}catch(e){}
 const ptsOf=ps=>ps.filter(p=>p.location).map(p=>[p.location.lat,p.location.lng]);
 if(sel&&$('#detail').style.display==='block'){const p=DB.projects.find(x=>x.id===sel);if(p&&p.location){map.setView([p.location.lat,p.location.lng],16);return}toast('المشروع ده لسه ملوش مكان على الخريطة')}
 if(selDev&&$('#detail').style.display==='block'){const pts=ptsOf(DB.projects.filter(p=>p.developer===selDev));if(pts.length===1){map.setView(pts[0],16);return}if(pts.length){map.fitBounds(pts,{padding:[60,60],maxZoom:16});return}}
 if(q.trim()||fArea||fDev||fType||fPpm.some(x=>x!=null)||fPr.some(x=>x!=null)||(typeof budgetActive==='function'&&budgetActive())){const pts=ptsOf(filtered());if(pts.length>1){map.fitBounds(pts,{padding:[50,50],maxZoom:16});return}if(pts.length){map.setView(pts[0],16);return}if(fArea&&fArea!=='nl'){const as=AREAS.filter(a=>fArea.startsWith('r:')?a.region===fArea.slice(2):a.id===fArea);if(as.length){map.fitBounds(as[0].b,{padding:[10,10]});return}}}
 map.fitBounds(homeBounds(),{padding:[10,10]})}
function setMap(open){document.body.classList.toggle('mapOpen',open);const f=$('#mapFab');f.textContent=open?'✕ اقفل الخريطة':'🗺 اعرض على الخريطة';
 const side=$('#side');if(open&&!side.style.width)side.style.width=Math.round(Math.min(Math.max(window.innerWidth*0.5,420),window.innerWidth-320))+'px';
 setTimeout(()=>{if(open)mapContext()},60)}
(function(){const f=document.createElement('button');f.id='mapFab';f.textContent='🗺 اعرض على الخريطة';document.body.appendChild(f);f.onclick=()=>setMap(!document.body.classList.contains('mapOpen'))})();

// ---------- WhatsApp message (CAPELLA style) ----------
const WA_F={3:'ربع السنوي',1:'الشهري',6:'النص سنوي',12:'السنوي'};
function qWaText(){const p=DB.projects.find(x=>x.id===$('#qProj').value)||{};const q=qRead();if(!(q.price>0))return 'اختار وحدة أو اكتب المساحة والسعر الأول.';
 const r=qCompute(q);const L=[],HR='━━━━━━━━━━━━━━',J=n=>fmt(n)+' جنيه';const all=$('#qWaAll').checked;
 const cl=($('#qClient').value||'').trim();if(cl)L.push(`أهلاً ${cl} 👋`,'');
 L.push(`${p.name_en?p.name_en+' | ':''}${p.name_ar||''} ⚜️`);if(p.district)L.push(`📍 ${p.district}`);if(p.developer)L.push(`🏗️ ${devName(p.developer)}`);L.push(HR);
 if(q.area)L.push(`${q.area} SQM 📐`);const ty=($('#qType').value||'').trim();if(ty)L.push(`🏠 ${ty}`);L.push(HR);
 L.push('💰 Total Price');if(q.disc)L.push(`  ~${fmt(q.price)}~ ← ${J(r.net)} (خصم ${+(q.disc*100).toFixed(2)}%)`);else L.push(`  ${J(q.price)}`);if(q.area)L.push(`📐 سعر المتر: ${q.disc?`~${fmt(q.price/q.area)}~ ← `:''}${fmt(r.net/q.area)} جنيه`);{const c=q.area?mktCmp(p,$('#qType').value,r.net/q.area):null;if(c&&c.diff<=-0.03)L.push('📊 '+mktTxt(c))}L.push(HR);
 const planLines=(x,price)=>{const c=plCalc(x,price);if(c.cash)return [`▪️ كاش${x.discount?' بخصم '+Math.round(x.discount*1000)/10+'%':''}`,`   ◽ الإجمالي: ${J(c.net)}`,...(q.area?[`   ◽ سعر المتر: ${J(c.net/q.area)}`]:[])];const o=[`▪️ ${Math.round(x.down*1000)/10}% مقدم | ${x.years} ${x.years>2&&x.years<11?'سنوات':'سنة'}${x.discount?' | خصم '+Math.round(x.discount*1000)/10+'%':''}`,...(q.area&&x.discount?[`   ◽ السعر بعد الخصم: ${J(c.net)} (${fmt(c.net/q.area)} للمتر)`]:[]),`   ◽ المقدم: ${J(c.down)}`];(x.extra||[]).forEach(e=>o.push(`   ◽ ${Math.round(e.pct*1000)/10}% بعد ${e.month} شهر: ${J(c.net*e.pct)}`));o.push(`   ◽ القسط ${WA_F[c.per[0]]||c.per[1]}: ${J(c.inst)}`);if(c.per[0]===3)o.push(`     (≈ ${fmt(c.inst/3)} في الشهر)`);return o};
 if(all&&(p.plans||[]).length>1){L.push('💎 Payment Plans','');(p.plans||[]).forEach((x,i)=>{L.push(...planLines(x,q.price));L.push('')});if(L[L.length-1]==='')L.pop()}
 else if(r.cash){L.push('💎 Payment','▪️ كاش',`   ◽ الإجمالي: ${J(r.total)}`)}
 else{L.push('💎 Payment Plan',`▪️ ${+(q.down*100).toFixed(2)}% مقدم | ${+q.years.toFixed(2)} ${q.years>2&&q.years<11?'سنوات':'سنة'}`,`   ◽ المقدم: ${J(r.down)}`);r.ex.forEach(e=>L.push(`   ◽ ${+(e.pct*100).toFixed(2)}% بعد ${e.month} شهر: ${J(e.amt)}`));r.atIt.forEach(x=>L.push(`   ◽ ${x.name} بعد ${x.month} شهر: ${J(x.amt)}`));L.push(`   ◽ القسط ${WA_F[r.per[0]]||r.per[1]}: ${J(r.inst)}`);if(r.per[0]===3)L.push(`     (≈ ${fmt(r.inst/3)} في الشهر)`);L.push(`   ◽ عدد الأقساط: ${r.n}`)}
 L.push(HR,'🏷️ Additional Benefits');
 const fr=($('#qType').dataset.free||'');
 r.items.forEach(x=>L.push(`▪️ ${x.name}: ${J(x.amt)} (${r.cash||x.pay==='cash'?'مع التعاقد':x.pay==='inst'?'مقسط مع الأقساط':'بعد '+x.month+' شهر'})`));
 if(fr)L.push(`▪️ ${fr}: مجانًا 🎁`);
 if(q.maint)L.push(`▪️ الصيانة: ${+(q.maint*100).toFixed(2)}%`);else if(p.maintenance)L.push(`▪️ الصيانة: ${p.maintenance}`);
 if(p.delivery)L.push(`▪️ الاستلام: ${p.delivery} 🗓️`);
 const live=(p.offers||[]).filter(o=>!o.until||o.until>=today);if(live.length)L.push(`▪️ عرض: ${live[0].text}`);
 if($('#qWaLtd').checked)L.push('','🔱 Limited Availability');
 const br=($('#qBroker').value||'').trim();L.push('');if(br)L.push(`📞 ${br}`);L.push('يناسبك نتقابل [اليوم] أو [اليوم] أوريك المخططات ونختار الأنسب؟');
 return L.join('\n')}
function qWaShow(){qCalc();$('#qWaTxt').value=qWaText();$('#qWa').classList.add('open');$('#qWaTxt').focus();$('#qWaTxt').scrollTop=0}
$('#qWaAll').onchange=$('#qWaLtd').onchange=()=>{$('#qWaTxt').value=qWaText()};
$('#qWaX').onclick=()=>$('#qWa').classList.remove('open');
$('#qWaCopy').onclick=async()=>{const t=$('#qWaTxt').value;try{await navigator.clipboard.writeText(t);toast('اتنسخت الرسالة ✓ – الصقها في الواتساب')}catch(e){$('#qWaTxt').select();document.execCommand('copy');toast('اتنسخت ✓')}};
// all sending goes through WhatsApp Business on WhatsApp Web (Chrome), reusing one tab
function waPhone(v){let d=String(v||'').replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/\D/g,'');if(!d)return '';if(d.startsWith('00'))d=d.slice(2);if(/^01[0125]\d{8}$/.test(d))d='2'+d;else if(/^1[0125]\d{8}$/.test(d))d='20'+d;return /^\d{10,15}$/.test(d)?d:null}
function waOpen(text,phone){const ph=waPhone(phone);if(ph===null){toast('رقم العميل مش مظبوط – اكتبه كده: 01xxxxxxxxx');return}
 window.open('https://web.whatsapp.com/send?'+(ph?'phone='+ph+'&':'')+'text='+encodeURIComponent(text||''),'atlasWA')}
$('#qWaOpen').onclick=()=>waOpen($('#qWaTxt').value,$('#qWaPh').value);
// close WA preview when quote changes so it doesn't go stale
['qProj','qUnit','qArea','qPrice','qPlan','qDown','qYears','qFreq','qDisc','qExtra','qGarage','qClub','qMaint'].forEach(id=>{const e=$('#'+id);if(e)e.addEventListener('change',()=>{if($('#qWa').classList.contains('open'))$('#qWaTxt').value=qWaText()})});

// ---------- Escape closes the top window ----------
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;const vis=id=>{const el=document.getElementById(id);return el&&getComputedStyle(el).display!=='none'};
 const pop=document.getElementById('thPop');if(pop&&pop.style.display==='block'){pop.style.display='none';return}
 const mm=document.getElementById('moreMenu');if(mm&&mm.classList.contains('open')){mm.classList.remove('open');return}
 if(vis('msRes')){$('#msRes').style.display='none';return}
 if(vis('lb')){$('#lb').style.display='none';return}
 if($('#qWa').classList.contains('open')&&document.activeElement===$('#qWaTxt')){$('#qWa').classList.remove('open');return}
 if(vis('qModal')){if((($('#qPrice').value||'').trim()||($('#qClient').value||'').trim())&&!confirm('تقفل عرض السعر؟'))return;$('#qModal').style.display='none';$('#qWa').classList.remove('open');return}
 for(const id of ['edModal','visModal','cmpModal']){if(vis(id)){$('#'+id).style.display='none';return}}
 if(vis('landing')){$('#landing').style.display='none';return}
 if(qeW){qeW=null;qeRender();return}
 if(vis('detail')){$('#detail').style.display='none';sel=null;if(typeof selDev!=='undefined')selDev=null;refresh();return}
 if(document.body.classList.contains('mapOpen')){setMap(false);return}});

// ---------- keep the header (navbar) visible above project/developer pages ----------
(function(){const h=document.querySelector('#side header');if(!h)return;const set=()=>document.documentElement.style.setProperty('--hdrH',h.offsetHeight+'px');set();window.addEventListener('resize',set);if(window.ResizeObserver)new ResizeObserver(set).observe(h)})();
