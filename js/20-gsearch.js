// ===== شريط البحث الثابت في الهيدر (موجود في كل الصفحات) =====
// ملف من ملفات أطلس مشاريع العبور – بيتحمل بالترتيب من index.html (كل الملفات بتشارك نفس المتغيرات)

// ---------- smart query: "تاون هاوس تحت 8 مليون" / "عيادة مقدم 300 ألف" ----------
function gsParse(raw){let s=' '+String(raw||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/٫/g,'.').replace(/(\d),(\d{3})/g,'$1$2')+' ';
 const N='(\\d+(?:\\.\\d+)?)\\s*(مليون|ملايين|م(?![\\u0600-\\u06FF])|million|m(?![a-z])|ألف|الف|آلاف|الاف|ك(?![\\u0600-\\u06FF])|k(?![a-z]))?';
 const val=(n,u,kind)=>{n=parseFloat(n);if(!(n>0))return null;if(u){if(/مليون|ملايين|^م$|million|^m$/i.test(u))return n*1e6;return n*1000}
  if(kind==='pr')return n<100?n*1e6:n<100000?n*1000:n;if(kind==='down')return n<10?n*1e6:n<10000?n*1000:n;return n<1000?n*1000:n};
 const out={ppm:[null,null],pr:[null,null],down:null,month:null,downMin:null,monthMin:null,apx:{}};let hit=false;
 const take=(re,fn)=>{s=s.replace(re,(...m)=>{fn(m);hit=true;return ' '})};
 const APX='(?:في حدود|فى حدود|في حدوده|بحدود|حدود|حوالي|حوالى|تقريبا|تقريبًا|around|~)';const ax=q=>!!q&&new RegExp('^'+APX+'$','i').test(q.trim());
 const LT='(?:تحت|اقل من|أقل من|اقل|أقل|لحد|لغاية|حتى|بحد اقصى|بحد أقصى|ماكس|max|<)',GT='(?:فوق|اكتر من|أكتر من|اكثر من|أكثر من|من اول|من أول|>)',BT='(?:بين|من)',AND='(?:و|ل|لـ|لحد|الى|إلى|-|–)';
 // down payment
 take(new RegExp('(?:بمقدم|مقدم|المقدم|داون|down)\\s*(?:يكون\\s*)?('+LT+'|'+APX+')?\\s*'+N,'i'),m=>{const v=val(m[2],m[3],'down');if(ax(m[1])){out.down=Math.round(v*1.2);out.downMin=Math.round(v*0.8);out.apx.down=v}else out.down=v});
 // monthly
 take(new RegExp('(?:قسط|القسط|اقساط|أقساط|بقسط)\\s*(?:شهري|الشهري)?\\s*(?:يكون\\s*)?('+LT+'|'+APX+')?\\s*'+N+'(?:\\s*(?:في الشهر|بالشهر|شهري|شهريا|شهريًا))?','i'),m=>{const v=val(m[2],m[3],'month');if(ax(m[1])){const w=Math.max(1000,Math.round(v/3/1000)*1000);out.month=v+w;out.monthMin=Math.max(0,v-w);out.apx.month=v}else out.month=v});
 take(new RegExp('('+APX+')?\\s*'+N+'\\s*(?:في الشهر|بالشهر|شهري|شهريا|شهريًا)','i'),m=>{const v=val(m[2],m[3],'month');if(ax(m[1])){const w=Math.max(1000,Math.round(v/3/1000)*1000);out.month=v+w;out.monthMin=Math.max(0,v-w);out.apx.month=v}else out.month=v});
 // price per m²
 take(new RegExp('(?:سعر المتر|المتر|متر|م²|م2)\\s*'+BT+'\\s*'+N+'\\s*'+AND+'\\s*'+N,'i'),m=>{out.ppm=[val(m[1],m[2],'ppm'),val(m[3],m[4],'ppm')]});
 take(new RegExp('(?:سعر المتر|المتر|متر|م²|م2)\\s*'+APX+'\\s*'+N,'i'),m=>{const v=val(m[1],m[2],'ppm');out.ppm=[Math.round(v*0.9),Math.round(v*1.1)];out.apx.ppm=v});
 take(new RegExp('(?:سعر المتر|المتر|متر|م²|م2)\\s*'+LT+'\\s*'+N,'i'),m=>{out.ppm[1]=val(m[1],m[2],'ppm')});
 take(new RegExp('(?:سعر المتر|المتر|متر|م²|م2)\\s*'+GT+'\\s*'+N,'i'),m=>{out.ppm[0]=val(m[1],m[2],'ppm')});
 // unit price / or auto: the number's size decides (≥1.2M price · 100k–1.2M down payment · less = monthly installment)
 const PW='(بسعر|سعر الوحدة|سعرها|سعره|السعر|سعر|الوحدة)?';
 const cls=(n,u,pw)=>{n=parseFloat(n);let v;if(u)v=/مليون|ملايين|^م$|million|^m$/i.test(u)?n*1e6:n*1000;else v=n<10?n*1e6:n<100000?n*1000:n;return {v,k:pw?'pr':v>=1.2e6?'pr':v>=100000?'down':'month'}};
 const setR=(k,lo,hi)=>{if(k==='pr'){if(lo!=null)out.pr[0]=lo;if(hi!=null)out.pr[1]=hi}else if(k==='down'){if(hi!=null)out.down=hi;if(lo!=null)out.downMin=lo}else{if(hi!=null)out.month=hi;if(lo!=null)out.monthMin=lo}};
 const apxR=(k,v)=>{if(k==='month'){const w=Math.max(1000,Math.round(v/3/1000)*1000);return [Math.max(0,v-w),v+w]}return [Math.round(v*0.8),Math.round(v*1.2)]};
 const SEP='\\s*(?:و|،|,|\\+|-)\\s*';
 take(new RegExp(PW+'\\s*'+BT+'\\s*'+N+'\\s*'+AND+'\\s*'+N,'i'),m=>{const b=cls(m[4],m[5],m[1]),a=cls(m[2],m[3]||m[5],m[1]);setR(b.k,a.v,b.v)});
 const apx1=(n,u,pw)=>{const c=cls(n,u,pw);const r=apxR(c.k,c.v);setR(c.k,r[0],r[1]);out.apx[c.k]=c.v};
 take(new RegExp(PW+'\\s*'+APX+'\\s*'+N+'(?:'+SEP+N+')?','i'),m=>{apx1(m[2],m[3],m[1]);if(m[4])apx1(m[4],m[5],'')});
 take(new RegExp(PW+'\\s*'+LT+'\\s*'+N+'(?:'+SEP+N+')?','i'),m=>{const c=cls(m[2],m[3],m[1]);setR(c.k,null,c.v);if(m[4]){const d=cls(m[4],m[5],'');setR(d.k,null,d.v)}});
 take(new RegExp(PW+'\\s*'+GT+'\\s*'+N,'i'),m=>{const c=cls(m[2],m[3],m[1]);setR(c.k,c.v,null)});
 // the query is only numbers ("500 و 15") → treat as "في حدود"
 if(!hit&&new RegExp('^\\s*'+N+'(?:(?:'+SEP+'|\\s+)'+N+')*\\s*$','i').test(s)){const re=new RegExp(N,'gi');let m;while((m=re.exec(s)))apx1(m[1],m[2],'');s=' ';hit=true}
 if(!hit)return null;
 out.text=s.replace(/\s+(?:بسعر|سعره|السعر|ب|و|في|عايز|عاوز|محتاج)\s+/g,' ').replace(/\s+(?:بسعر|سعره|السعر|ب|و)\s*$/,' ').replace(/\s{2,}/g,' ').trim();return out}


const gsM=n=>n>=1e6?(+(n/1e6).toFixed(2))+' مليون':(+(n/1000).toFixed(1))+' ألف';
function gsDesc(f){const o=[];const A0=f.apx||{};const rg=(r,lbl)=>{if(r[0]!=null&&r[1]!=null)o.push(`${lbl} من ${gsM(r[0])} لـ ${gsM(r[1])}`);else if(r[1]!=null)o.push(`${lbl} تحت ${gsM(r[1])}`);else if(r[0]!=null)o.push(`${lbl} فوق ${gsM(r[0])}`)};
 rg(f.pr,'سعر الوحدة');rg(f.ppm,'سعر المتر');if(f.down!=null)o.push(f.downMin!=null?`مقدم من ${gsM(f.downMin)} لـ ${gsM(f.down)}`:`مقدم لحد ${gsM(f.down)}`);if(f.month!=null)o.push(f.monthMin!=null?`قسط من ${gsM(f.monthMin)} لـ ${gsM(f.month)} في الشهر`:`قسط لحد ${gsM(f.month)} في الشهر`);return o.join(' · ')}
function gsWith(f,fn){const sv={q,fArea,fDev,fType,fPpm:fPpm.slice(),fPr:fPr.slice(),fSort,bd:BUD.down,bm:BUD.month,bdn:BUD.downMin,bmn:BUD.monthMin,sm:$('#sMode').value};
 try{q=f.text;fArea='';fDev='';fType='';fPpm=f.ppm.slice();fPr=f.pr.slice();fSort=(f.pr[0]!=null||f.pr[1]!=null)?'pr-asc':(f.ppm[0]!=null||f.ppm[1]!=null)?'ppm-asc':'';BUD.down=f.down;BUD.month=f.month;BUD.downMin=f.downMin;BUD.monthMin=f.monthMin;$('#sMode').value='';return fn()}
 finally{q=sv.q;fArea=sv.fArea;fDev=sv.fDev;fType=sv.fType;fPpm=sv.fPpm;fPr=sv.fPr;fSort=sv.fSort;BUD.down=sv.bd;BUD.month=sv.bm;BUD.downMin=sv.bdn;BUD.monthMin=sv.bmn;$('#sMode').value=sv.sm}}
function gsApply(f){goHome();q=f.text;$('#search').value=f.text;const srt=(f.pr[0]!=null||f.pr[1]!=null)?'pr-asc':(f.ppm[0]!=null||f.ppm[1]!=null)?'ppm-asc':'';
 priceFiltersSet({ppm:f.ppm.slice(),pr:f.pr.slice(),sort:srt});
 if(f.down!=null||f.month!=null){$('#bDown').value=f.down!=null?f.down:'';$('#bMonth').value=f.month!=null?f.month:'';BUD.down=f.down;BUD.month=f.month;BUD.downMin=f.downMin;BUD.monthMin=f.monthMin;const br=document.getElementById('budRow');if(br)br.classList.add('act')}
 refresh();const n=filtered().length;toast(n?`${n} مشروع: ${gsDesc(f)}`:`مفيش نتايج: ${gsDesc(f)}`)}
// ---------- recently opened projects ----------
var GS_REC='atlas_recent';

// ---------- بحث بالوحدة: بالمساحة (أقرب مساحات) · بجاردن · أرضي · غرفتين/3 غرف بجاردن (22/12) ----------
function gsUnitQ(raw){let t=String(raw||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').trim();
 const gd=/جاردن|جنين[هة]|حديق[هة]|garden/i.test(t);const ground=/ارضي|ground/i.test(t);
 let br='';const m=t.match(/(\d)\s*(?:غرف|غرفه|نوم|bed)/i);if(m)br=+m[1]>=5?'5':m[1];else if(/غرفتين/.test(t))br='2';else if(/(?:^|\s)غرفه(?:\s|$)|غرفه نوم واحده|غرفه واحده/.test(t))br='1';else if(/ستوديو|studio/i.test(t))br='studio';
 let area=null;const a1=t.match(/(?:مساحه|مساحة|بمساحه)\s*(\d{2,4}(?:\.\d+)?)/)||t.match(/(?:^|\s)(\d{2,4}(?:\.\d+)?)\s*(?:م²|م2|متر|م(?:\s|$)|m2|sqm)/i)||(/^\d{2,3}(?:\.\d+)?$/.test(t)?[0,t]:null);
 if(a1){const v=parseFloat(a1[1]);if(v>=25&&v<=1500)area=v}
 if(!gd&&!ground&&area==null)return null;
 const R=[];DB.projects.forEach(p=>{let L;try{L=aptList(p)}catch(e){return}L.forEach(a=>{if(!a.area||!(a.price>0)||a.est)return;
  const isG=+a.garden>0;const isGr=isG||/ارضي|أرضي|ground/i.test([a.floor,a.lbl].join(' '));
  if(gd&&!isG)return;if(ground&&(!isGr||/روف|roof|اخير|أخير/i.test(String(a.floor||'')+' '+a.lbl)))return;if(br&&a.br!==br)return;if(!br&&(gd||ground)&&/shop|office|clinic|pharm/.test(a.br))return;
  R.push({p,a,d:area!=null?Math.abs(a.area-area):0})})});
 R.sort((x,y)=>x.d-y.d||(gd&&area==null?(+y.a.garden)-(+x.a.garden):0)||x.a.price-y.a.price);
 const lbl=[br?aptGName(br):'',ground?'أرضي':'',gd?'بجاردن':'',area!=null?`أقرب مساحة لـ ${area} م²`:''].filter(Boolean).join(' · ');
 return {lbl,R,area}}
function gsRecent(){try{return JSON.parse(localStorage.getItem(GS_REC)||'[]').filter(id=>DB.projects.some(p=>p.id===id))}catch(e){return []}}
(function(){const _op=openProject;openProject=function(id){const r=_op.apply(this,arguments);try{if(DB.projects.some(p=>p.id===id)){const a=gsRecent().filter(x=>x!==id);a.unshift(id);localStorage.setItem(GS_REC,JSON.stringify(a.slice(0,6)))}}catch(e){}return r}})();

(function(){const hdr=document.querySelector('header');if(!hdr)return;
 const box=document.createElement('div');box.id='gsearch';
 box.innerHTML='<input id="gsQ" type="search" autocomplete="off" placeholder="🔎 ابحث: مشروع، مطور، أو نوع وحدة (عيادة، تاون هاوس…)  ⌨ /"><div id="gsRes"></div>';
 const sub=hdr.querySelector('.sub');hdr.insertBefore(box,sub?sub.nextSibling:hdr.firstChild);
 const inp=box.querySelector('#gsQ'),res=box.querySelector('#gsRes');let act=0,items=[];
 const place=()=>{const r=inp.getBoundingClientRect();res.style.top=(r.bottom+6)+'px';res.style.width=Math.max(r.width,320)+'px';res.style.left=Math.max(8,Math.min(r.left,innerWidth-Math.max(r.width,320)-8))+'px'};
 const pItem=p=>({k:'p',id:p.id,h:`📍 ${esc(p.name_ar)}${p.name_en?' <span class="gsen">'+esc(p.name_en)+'</span>':''}<small>${esc(devName(p.developer))} · ${areaName(p.area)}</small>`});
 const show=()=>{act=Math.max(0,items.findIndex(x=>x.k!=='h'));res.innerHTML=items.map((x,i)=>x.k==='h'?`<div class="gsh">${x.h}</div>`:`<div data-i="${i}"${x.k==='p'?` data-href="${encodeURIComponent(x.id)}"`:x.k==='u'?` data-href="${encodeURIComponent(x.id)}/u/${x.area}/${Math.round(x.price)}"`:''} class="${i===act?'act':''}${x.k==='all'||x.k==='f'?' gsall':''}">${x.h}</div>`).join('');place();res.style.display='block'};
 const draw=()=>{const raw=inp.value.trim(),t=qNorm(raw).trim();
  if(!t){const R=gsRecent();items=[];if(R.length){items.push({k:'h',h:'🕘 آخر مشاريع فتحتها'});R.forEach(id=>items.push(pItem(DB.projects.find(p=>p.id===id))))}
   items.push({k:'h',h:'💡 جرّب: «تاون هاوس تحت 8 مليون» · «غرفتين بجاردن» · «120 متر» · «عيادة مقدم 300 ألف» · «شقة قسط 25 ألف في الشهر» · «متر تحت 20 ألف»'});show();return}
  const U=gsUnitQ(raw);if(U){items=[{k:'h',h:`🏠 وحدات: ${esc(U.lbl)} · ${U.R.length} وحدة${U.R.length>15?' (أقرب 15)':''}`}];
   U.R.slice(0,15).forEach(({p,a})=>items.push({k:'u',id:p.id,area:a.area,price:a.price,h:`🏠 ${esc(a.lbl)} · <b>${(+a.area).toLocaleString('en',{maximumFractionDigits:2})} م²</b>${+a.garden>0?` <b style="color:#15803d">+ 🌳 ${(+a.garden).toLocaleString('en',{maximumFractionDigits:2})} م² جاردن</b>`:''} · ${fmtM(a.price)}<small>${esc(p.name_ar)} · ${esc(areaName(p.area))}${a.floor?' · الدور '+esc(a.floor):''}${a.code?' · '+esc(a.code):''}</small>`}));
   if(!U.R.length)items.push({k:'h',h:'مفيش وحدات مسجلة بالشكل ده.'});show();return}
  const f=gsParse(raw);
  if(f){const L_=gsWith(f,()=>filtered());const d=gsDesc(f);items=[{k:'f',f,h:`🔍 ${f.text?'«'+esc(f.text)+'» · ':''}${esc(d)}<small>اعرض النتايج في القايمة · ${L_.length} مشروع</small>`}];
   L_.slice(0,10).forEach(p=>{const it=pItem(p);const bf=p._bf&&p._bf.top;const pi=p._pi||{};const extra=bf?`${bf.r.a?bf.r.a+' م² · ':''}${fmt(bf.r.pr)} · مقدم ${fmt(bf.down)}${bf.month?' · '+fmt(bf.month)+' شهري':''}`:pi.pr?('من '+fmtM(pi.pr[0])+(pi.ppm?' · المتر من '+fmt(pi.ppm[0]):'')):'';if(extra)it.h=it.h.replace('</small>',' · '+esc(extra)+'</small>');items.push(it)});
   if(!L_.length){const f2=JSON.parse(JSON.stringify(f));let near=[];
    if(f.down!=null||f.month!=null){const A=f.apx||{};if(f.down!=null){f2.down=Math.round(f.down*1.25);if(f.downMin!=null)f2.downMin=Math.round(f.downMin*0.75)}if(f.month!=null){f2.month=Math.round(f.month*1.25);if(f.monthMin!=null)f2.monthMin=Math.round(f.monthMin*0.75)}near=gsWith(f2,()=>filtered())}
    else if(f.pr[1]!=null||f.ppm[1]!=null){if(f.pr[1]!=null)f2.pr[1]=Math.round(f.pr[1]*1.2);if(f.ppm[1]!=null)f2.ppm[1]=Math.round(f.ppm[1]*1.2);near=gsWith(f2,()=>filtered())}
    if(near.length){items.push({k:'h',h:'مفيش وحدة مسجلة جوه الشروط بالظبط. أقرب حاجات (بعد توسيع المدى شوية):'});items.push({k:'f',f:f2,h:`🔍 ${f2.text?'«'+esc(f2.text)+'» · ':''}${esc(gsDesc(f2))}<small>اعرض الأقرب في القايمة · ${near.length} مشروع</small>`});
     const A1=f.apx||{},d0=A1.down||f.down,m0=A1.month||f.month,over=t=>Math.max(d0?Math.abs(t.down/d0-1):0,m0&&t.month?Math.abs(t.month/m0-1):0);near.slice(0,8).forEach(p=>{const it=pItem(p);const bf=p._bf&&(p._bf.all||[p._bf.top]).slice().sort((a,b)=>over(a)-over(b))[0];const pi=p._pi||{};const extra=bf?`${bf.r.a?bf.r.a+' م² · ':''}${fmt(bf.r.pr)} · مقدم ${fmt(bf.down)}${bf.month?' · '+fmt(bf.month)+' شهري':''}${bf.x&&bf.x.label?' · '+bf.x.label:''}`:pi.pr?('من '+fmtM(pi.pr[0])):'';if(extra)it.h=it.h.replace('</small>',' · '+esc(extra)+'</small>');items.push(it)})}
    else items.push({k:'h',h:'مفيش وحدات مسجلة بالشروط دي ولا قريب منها.'})}
   show();return}
  const al=srchAlts(t);
  const D=DB.developers.filter(d=>qNorm(d.name).includes(t)).map(d=>{const n=DB.projects.filter(p=>p.developer===d.id).length;return{k:'d',id:d.id,h:`🏢 ${esc(d.name)}<small>مطور · ${n} مشروع</small>`}});
  const byName=[],byUnit=[];DB.projects.forEach(p=>{const nm=qNorm([p.name_ar,p.name_en].join(' ')).includes(t);const ds=!nm&&qNorm([p.district,areaName(p.area),areaOf(p.area).rname].join(' ')).includes(t);const un=!nm&&!ds&&al.some(a=>unitHay(p).includes(a));if(!nm&&!ds&&!un)return;
   const hits=un?unitHits(p,al):[];const it={k:'p',id:p.id,h:`📍 ${esc(p.name_ar)}${p.name_en?' <span class="gsen">'+esc(p.name_en)+'</span>':''}<small>${hits.length?'فيه: '+esc(hits.slice(0,2).join(' · '))+' · ':ds?esc(p.district)+' · ':''}${esc(devName(p.developer))} · ${areaName(p.area)}</small>`};(nm?byName:byUnit).push(it)});
  const P=[...byName,...byUnit];
  items=[...D.slice(0,5),...P.slice(0,12)];
  items.push({k:'all',v:raw,h:`🔍 اعرض كل النتايج لـ «${esc(raw)}» في القايمة <small>${P.length} مشروع${D.length?' · '+D.length+' مطور':''}</small>`});
  show()};
 const pick=i=>{const x=items[i];if(!x||x.k==='h')return;res.style.display='none';inp.blur();
  const qm=document.getElementById('qModal');if(qm&&getComputedStyle(qm).display!=='none'){const has=(($('#qPrice').value||'').trim()||($('#qClient').value||'').trim()||$('#qArea').value);if(has&&!confirm('عرض السعر مفتوح وفيه بيانات. تقفله وتروح للنتيجة؟'))return;qm.style.display='none'}
  const lp=document.getElementById('landing');if(lp)lp.style.display='none';
  if(x.k==='p'){inp.value='';openProject(x.id,true)}
  else if(x.k==='u'){inp.value='';const p=DB.projects.find(z=>z.id===x.id);openProject(x.id,true);if(p&&typeof aptFocusOn==='function')setTimeout(()=>aptFocusOn(p,x.area,x.price),450)}
  else if(x.k==='d'){inp.value='';openDev(x.id)}
  else if(x.k==='f'){inp.value='';gsApply(x.f)}
  else{goHome();q=x.v;$('#search').value=x.v;refresh();const n=filtered().length;toast(n?`${n} نتيجة لـ «${x.v}»`:`مفيش نتايج لـ «${x.v}»`);inp.value=''}};
 inp.addEventListener('input',draw);inp.addEventListener('focus',draw);
 inp.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){if(!items.length)return;{const st=e.key==='ArrowDown'?1:-1;let k=act;for(let j=0;j<items.length;j++){k=(k+st+items.length)%items.length;if(items[k].k!=='h')break}act=k}res.querySelectorAll('div[data-i]').forEach((d,i)=>d.classList.toggle('act',i===act));const a=res.querySelector('.act');if(a)a.scrollIntoView({block:'nearest'});e.preventDefault()}
  else if(e.key==='Enter'){e.preventDefault();if(!items.length)return;pick(act)}
  else if(e.key==='Escape'){e.stopPropagation();if(inp.value){inp.value='';res.style.display='none'}else inp.blur()}});
 res.addEventListener('mousedown',e=>{const d=e.target.closest('div[data-i]');if(d){e.preventDefault();if(e.button!==0||e.ctrlKey||e.metaKey)return;pick(+d.dataset.i)}});
 document.addEventListener('mousedown',e=>{if(!box.contains(e.target))res.style.display='none'});
 addEventListener('resize',()=>{if(res.style.display==='block')place()});addEventListener('scroll',()=>{if(res.style.display==='block')place()},true);
 // "/" or Ctrl+K focuses the search from anywhere
 document.addEventListener('keydown',e=>{const tg=e.target,typing=tg&&(/INPUT|TEXTAREA|SELECT/.test(tg.tagName)||tg.isContentEditable);
  if((e.key==='/'&&!typing)||((e.ctrlKey||e.metaKey)&&(e.key==='k'||e.key==='K'))){e.preventDefault();inp.focus();inp.select()}});
})();
// ---------- make every search box smart (landing, list search, history) ----------
(function(){const core=filtered;let busy=false;
 const hint=t=>{let h=document.getElementById('qHint');if(!h){const sr=$('#search')&&$('#search').closest('.srow');if(!sr)return;h=document.createElement('div');h.id='qHint';sr.insertAdjacentElement('afterend',h);
   h.addEventListener('click',e=>{if(e.target.closest('[data-qclr]')){q='';$('#search').value='';priceFiltersClear();if(window.budgetClear)budgetClear();refresh()}})}
  if(!t){const st={text:'',ppm:fPpm.slice(),pr:fPr.slice(),down:BUD.down,month:BUD.month,downMin:BUD.downMin,monthMin:BUD.monthMin};const d=gsDesc(st);const qq=(typeof q==='string'&&q.trim())?'«'+q.trim()+'»':'';t=[qq,d].filter(Boolean).join(' · ');if(t)t='البحث: '+t}else t='فهمت: '+t;
  h.innerHTML=t?'🔎 '+esc(t)+' <button class="light" data-qclr title="امسح البحث">✕ امسح البحث</button>':'';h.style.display=t?'flex':'none'};
 filtered=function(){if(busy)return core();const f=(typeof q==='string'&&q.trim())?gsParse(q):null;if(!f){hint('');return core()}
  busy=true;const sv={q,fPpm:fPpm.slice(),fPr:fPr.slice(),bd:BUD.down,bm:BUD.month,bdn:BUD.downMin,bmn:BUD.monthMin};
  try{q=f.text;fPpm=[f.ppm[0]!=null?f.ppm[0]:fPpm[0],f.ppm[1]!=null?f.ppm[1]:fPpm[1]];fPr=[f.pr[0]!=null?f.pr[0]:fPr[0],f.pr[1]!=null?f.pr[1]:fPr[1]];
   if(f.down!=null){BUD.down=f.down;BUD.downMin=f.downMin}if(f.month!=null){BUD.month=f.month;BUD.monthMin=f.monthMin}
   hint((f.text?'«'+f.text+'» · ':'')+gsDesc(f));return core()}
  finally{q=sv.q;fPpm=sv.fPpm;fPr=sv.fPr;BUD.down=sv.bd;BUD.month=sv.bm;BUD.downMin=sv.bdn;BUD.monthMin=sv.bmn;busy=false}}})();

// ---------- one search box: the header bar (landing box hands over to it) ----------
document.addEventListener('input',e=>{if(!e.target||e.target.id!=='lQ')return;const v=e.target.value;const L=document.getElementById('landing');if(L)L.style.display='none';e.target.value='';const g=$('#gsQ');if(!g)return;g.value=v;g.focus();g.dispatchEvent(new Event('input'))},true);
